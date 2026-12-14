// The entries of a giveaway: read from what its host pastes, then sorted by the
// host's rules, with what each rule set aside (the "funnel": 312 comments → 281
// on the wheel: 17 duplicates, 9 tagged no one, 5 suspected bots). Shared by the
// giveaway hub (/giveaway-picker, SocialGiveawayIsland) and the platform pages
// (/twitter-giveaway-picker…, SEOPageIsland). Pure functions: nothing here
// fetches or sends anything.
//
// What a paste can be, tried in this order (readGiveawayPaste):
//  1. a lone link to a post: no entry (the site does not fetch comments; the
//     page says how to copy them on that platform);
//  2. what the Instagram bookmark copied, or an Instagram post page copied
//     while logged out (lib/instagramComments): comments, their text, their tags;
//  3. a page copied from X, YouTube, Bluesky… where each author stands on its
//     own line as "@name" (readPageCopy): replies with their text, or a list of
//     accounts (reposts, likes, followers) without one;
//  4. lines (readEntryLines): a spreadsheet column (tabs: the first column is
//     the entrant, the others its comment), "username: comment", one name per
//     line.

import { igFromBookmarklet, parseInstagramCopy, type IgPaste } from "@/lib/instagramComments";
import { cryptoRandomInts } from "@/lib/cryptoRandom";

/** One comment, or one name, as pasted. */
export interface GwEntry {
  /** The account, without "@". */
  username: string;
  /** How the list writes it: "@alice" for a social account, "Alice Martin" for a name typed as such. */
  display: string;
  /** What it wrote ("" when the paste holds names only). */
  comment: string;
  /** The other accounts it tags, when the paste says (Instagram): lowercase, without "@". */
  mentions?: string[];
}

export type GwKind = "instagram" | "page" | "lines";

/** A paste, read. */
export interface GwSource {
  kind: GwKind;
  entries: GwEntry[];
  /** The account that published the post, when the paste shows it (lowercase key). */
  host: string | null;
  /** The entries carry what each person wrote: rules on words and tags can apply. */
  hasText: boolean;
}

/** One account, whatever its case or its "@". */
export const accountKey = (name: string): string => name.replace(/^@+/, "").trim().toLowerCase();

/** Text compared without case or accents: "Table" matches "table", "été" matches "ete". */
const fold = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** "@bob" in a comment, not the "@" of an e-mail address. */
const MENTION = /(^|[^\w@])@([A-Za-z0-9_](?:[A-Za-z0-9_.]{0,29}))/g;

/** The other accounts a comment tags: itself and the host left out, each once. */
export function mentionsIn(comment: string, self: string, host?: string | null): string[] {
  const own = accountKey(self);
  const seen = new Set<string>();
  for (const m of comment.matchAll(MENTION)) {
    const name = m[2].replace(/\.+$/, "").toLowerCase();
    if (name && name !== own && name !== host) seen.add(name);
  }
  return [...seen];
}

/**
 * Looks like an account made by a bot: Latin letters followed by a long run of
 * digits ("user84736251", "emma.smith_9384721"), or a long number alone. A
 * name with letters of another alphabet, a name without vowels or a year at
 * the end ("anna2001") is a person's.
 */
export function looksLikeBot(username: string): boolean {
  const name = username.replace(/^@/, "").trim();
  if (/[^\p{Script=Latin}\P{L}]/u.test(name)) return false;
  return /^\d{6,}$/.test(name) || /^[a-z]+(?:[._-]?[a-z]+)*[._-]?\d{6,}$/i.test(name);
}

// ── Lines ───────────────────────────────────────────────────────────────────

/** A chat log's time before the name: "12:03 ", "[12:03:45] ". */
const CHAT_TIME = /^\[?\d{1,2}:\d{2}(?::\d{2})?\s?(?:[AaPp][Mm])?\]?\s+/;

/**
 * One entry per line: a spreadsheet row (tabs: the first column is the
 * entrant, the others its comment), "username: comment" (a chat log's time
 * before it is dropped), or a plain name. With `splitCommas`, a line without
 * a comment may also hold several names ("@ann, @bob; @cid").
 */
export function readEntryLines(text: string, opts: { splitCommas?: boolean } = {}): GwEntry[] {
  const out: GwEntry[] = [];
  const push = (raw: string, comment: string) => {
    const display = raw.trim();
    const username = display.replace(/^@/, "").trim();
    if (username.length === 0 || username.length > 50) return;
    out.push({ username, display, comment: comment.trim() });
  };
  for (const whole of text.split(/\r?\n/)) {
    const line = whole.trim().replace(CHAT_TIME, "");
    if (!line) continue;
    // Tab-separated (a Google Sheets or Excel copy): the first column is the entrant
    if (line.includes("\t")) {
      const parts = line.split("\t");
      push(parts[0], parts.slice(1).join(" "));
      continue;
    }
    // "username: comment"
    const colon = line.indexOf(":");
    if (colon > 0 && colon < 40) {
      push(line.slice(0, colon), line.slice(colon + 1));
      continue;
    }
    if (opts.splitCommas && /[,;]/.test(line)) {
      for (const part of line.split(/[,;]/)) push(part, "");
      continue;
    }
    push(line, "");
  }
  return out;
}

// ── A page copied from X, YouTube, Bluesky… ────────────────────────────────

/** 1 to 30 characters: letters, digits, "_", and "." or "-" inside. */
const HANDLE = "[A-Za-z0-9_](?:[A-Za-z0-9_.-]{0,28}[A-Za-z0-9_])?";
/**
 * An author on its own line: "@name", optionally followed by a separator and
 * a short time or a badge, the way these pages lay out the author line:
 * "@name · 2h", "@name Follows you".
 */
export const AUTHOR_LINE = new RegExp(
  `^@(${HANDLE})(?:\\s*(?:[·•|]\\s*[^@]{0,40}|(?:Follows you|Te suit|Te sigue|Segue você|Ti segue|Folgt dir|Admin|Mod|Verified)))?$`,
  "i",
);
const INLINE_TIME = /^@\S+\s*[·•|]\s*\S/;
const SEP = /^[·•|∙⋅]$/;
/** The time of a reply: "2h", "17 h", "5 min", "10 déc.", "Dec 10, 2025", "2 hours ago", "il y a 3 jours"… */
const TIMES = [
  /^\p{Nd}{1,3}\s?\p{L}{1,7}\.?$/u,
  /^\p{L}{3,9}\.?\s\p{Nd}{1,2}(?:,\s\p{Nd}{4})?$/u,
  /^\p{Nd}{1,2}\s\p{L}{3,9}\.?(?:\s\p{Nd}{4})?$/u,
  /^\p{Nd}{1,3}\s\p{L}+\sago(?:\s\(.+\))?$/iu,
  /^(?:il y a|hace|há|vor)\s\p{Nd}{1,3}\s\p{L}+(?:\s\(.+\))?$/iu,
  /^\p{Nd}{1,3}\s\p{L}+\sfa(?:\s\(.+\))?$/iu,
];
const isTime = (line: string | undefined): boolean => !!line && line.length <= 40 && TIMES.some((re) => re.test(line));
/** A count under a reply: "3", "1.2K", "4,321". */
const METRIC = /^\p{Nd}[\p{Nd}.,\s ]*\s?(?:[KkMm]|mil|tsd\.?|Mio\.?)?$/u;
const isMetric = (line: string): boolean => METRIC.test(line);
/** The button under each YouTube comment, in the languages of its interface. */
const CLOSERS = new Set([
  "reply", "répondre", "responder", "antworten", "rispondi", "odpowiedz", "yanıtla", "beantwoorden", "balas",
  "phản hồi", "ответить", "відповісти", "svara", "odpovědět", "răspunde", "返信", "답글", "回复", "回覆", "رد",
  "ตอบกลับ", "जवाब दें", "उत्तर दें",
]);

function mostFrequent(values: string[]): [string, number] | null {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: [string, number] | null = null;
  for (const e of counts) if (!best || e[1] > best[1]) best = e;
  return best;
}

/**
 * A page copied with each author on its own line as "@name". Two layouts:
 *  - replies (X, YouTube, Bluesky): the author line is followed by the time of
 *    the reply ("·", "2h"); each reply's text is kept (for the word and tag
 *    rules) without the counts under it, the "Reply" button and, on X, the
 *    next author's display name. An "@name" on its own line that no time
 *    follows is not an author: a mention, or the "Replying to" line;
 *  - a list of accounts (reposts, likes, followers): every "@name" is an
 *    entrant; the bios under them are not comments.
 * The host: the author of the post at the top of the copy, or the account
 * every reply answers; or, in a list, an account far more frequent than any
 * other. Returns null when fewer than 3 authors are found, or when the text
 * is already a clean list of "@names" (the lines reader takes it).
 */
export function readPageCopy(text: string): GwSource | null {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/[​⁣﻿]/g, "").trim()).filter(Boolean);
  const own: number[] = [];
  for (let i = 0; i < lines.length; i++) if (AUTHOR_LINE.test(lines[i])) own.push(i);
  if (own.length < 3) return null;
  const handleAt = (i: number) => AUTHOR_LINE.exec(lines[i])![1];
  const timedAt = (i: number) => INLINE_TIME.test(lines[i]) || isTime(lines[i + 1]) || (SEP.test(lines[i + 1] ?? "") && isTime(lines[i + 2]));
  const timed = own.filter(timedAt);
  const replies = timed.length >= Math.max(3, own.length * 0.25);
  const authors = replies ? timed : own;
  if (!replies && own.length === lines.length) return null;

  let host: string | null = null;
  if (replies) {
    // the post at the top of the copy: an author line before the first reply
    const top = own.find((i) => i < authors[0]);
    if (top !== undefined) host = handleAt(top).toLowerCase();
    // or the account every reply answers, "Replying to" laid out on its own lines
    const isAuthor = new Set(authors);
    const answered = mostFrequent(own.filter((i) => !isAuthor.has(i)).map((i) => handleAt(i).toLowerCase()));
    if (!host && answered && answered[1] >= Math.max(3, authors.length * 0.5)) host = answered[0];
  } else {
    // in a list, the host shows up on every line ("Replying to" laid out on its own
    // line): at least 5 times, and 5 times more than anyone else
    const counts = new Map<string, number>();
    for (const i of own) counts.set(handleAt(i).toLowerCase(), (counts.get(handleAt(i).toLowerCase()) ?? 0) + 1);
    const [first, second] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    if (first[1] >= 5 && first[1] >= 5 * Math.max(1, second?.[1] ?? 0)) host = first[0];
  }

  // Each reply's lines, from its author line to the next one.
  const bodies = authors.map((a, k) => lines.slice(a + 1, k + 1 < authors.length ? authors[k + 1] : lines.length));
  let texts: string[][] = authors.map(() => []);
  if (replies) {
    // YouTube closes every comment with its "Reply" button; X shows no word there
    // but the next author's display name. (Never guessed from frequency: when all
    // the comments say the same word, "ENTER", that word is the comment.)
    const closerAt = (b: string[]) => {
      for (let i = b.length - 1; i >= Math.max(0, b.length - 3); i--) if (CLOSERS.has(b[i].toLowerCase())) return i;
      return -1;
    };
    const closed = bodies.slice(0, -1).filter((b) => closerAt(b) >= 0).length;
    const withCloser = closed >= Math.max(1, (bodies.length - 1) * 0.5);
    texts = bodies.map((body, k) => {
      let b = body;
      if (!INLINE_TIME.test(lines[authors[k]])) {
        if (SEP.test(b[0] ?? "")) b = b.slice(1);
        if (isTime(b[0])) b = b.slice(1);
      }
      const last = k === bodies.length - 1;
      const c = closerAt(b);
      if (c >= 0) b = b.slice(0, c);
      else if (!withCloser && !last && b.length > 0) b = b.slice(0, -1); // the next author's display name
      if (last) {
        // after the last reply the page goes on (who to follow, links): its first "@name"
        // after the reply's own first lines ends it, with the name above it; and its
        // counts, when it has some
        const cut = b.findIndex((l, i) => i >= 2 && AUTHOR_LINE.test(l));
        if (cut > 0) b = b.slice(0, cut - 1);
        const count = b.findIndex((l) => isMetric(l));
        if (count >= 0) b = b.slice(0, count);
      }
      // the counts under the reply
      const firstCount = b.findIndex((l) => isMetric(l));
      if (firstCount >= 0 && b.slice(firstCount).every((l) => isMetric(l))) b = b.slice(0, firstCount);
      return b;
    });
    // and no longer than the longest of the others (what is left is the page's own text)
    if (texts.length > 1) {
      const longest = Math.max(1, ...texts.slice(0, -1).map((t) => t.length));
      texts[texts.length - 1] = texts[texts.length - 1].slice(0, longest);
    }
  }

  // The account every reply answers ("Replying to @host"), when the copy has no post at the top.
  const raw = authors.map((a, k) => mentionsIn(texts[k].join(" "), handleAt(a), host));
  if (replies) {
    const target = mostFrequent(raw.flat());
    if (target && target[1] >= Math.max(3, authors.length * 0.5)) {
      host = host ?? target[0];
      for (let k = 0; k < raw.length; k++) raw[k] = raw[k].filter((m) => m !== target[0]);
    }
  }
  const entries: GwEntry[] = authors.map((a, k) => {
    const name = handleAt(a);
    return { username: name, display: "@" + name, comment: texts[k].join(" ").trim(), mentions: replies ? raw[k] : [] };
  });
  return { kind: "page", entries, host, hasText: replies };
}

// ── What a paste is ─────────────────────────────────────────────────────────

/** The platform of a post's address. */
export type GwPlatform = "instagram" | "tiktok" | "youtube" | "x" | "facebook" | "twitch" | "discord" | "reddit" | "linkedin" | "snapchat";
export function platformOf(url: string): GwPlatform | null {
  let host: string;
  try { host = new URL(url).hostname.toLowerCase().replace(/^www\.|^m\.|^mobile\./, ""); } catch { return null; }
  const is = (d: string) => host === d || host.endsWith("." + d);
  if (is("instagram.com") || is("instagr.am")) return "instagram";
  if (is("tiktok.com")) return "tiktok";
  if (is("youtube.com") || is("youtu.be")) return "youtube";
  if (is("x.com") || is("twitter.com")) return "x";
  if (is("facebook.com") || is("fb.com") || is("fb.watch")) return "facebook";
  if (is("twitch.tv")) return "twitch";
  if (is("discord.com") || is("discord.gg")) return "discord";
  if (is("reddit.com") || is("redd.it")) return "reddit";
  if (is("linkedin.com") || is("lnkd.in")) return "linkedin";
  if (is("snapchat.com")) return "snapchat";
  return null;
}

function fromInstagram(ig: IgPaste): GwSource {
  return {
    kind: "instagram",
    entries: ig.comments.map((c) => ({ username: c.author, display: "@" + c.author, comment: c.text, mentions: c.mentions })),
    host: ig.postAuthor?.toLowerCase() ?? null,
    hasText: true,
  };
}

/** The comments sent by the Instagram bookmark (postMessage), read as a paste. */
export function sourceFromInstagram(ig: IgPaste): GwSource {
  return fromInstagram(ig);
}

/** Entries from a file or a list (one name each), read as a paste of lines. */
export function sourceFromNames(names: string[]): GwSource {
  const entries = readEntryLines(names.join("\n"));
  return { kind: "lines", entries, host: null, hasText: entries.some((e) => e.comment) };
}

export type GwRead = { link: GwPlatform | "other" } | { source: GwSource } | null;

/**
 * What a paste is: a post's link, or entries (at least `min` of them, 2 by
 * default: a single name typed or pasted stays the list box's business).
 */
export function readGiveawayPaste(text: string, opts: { splitCommas?: boolean; min?: number } = {}): GwRead {
  const t = text.trim();
  if (!t) return null;
  if (/^https?:\/\/\S+$/i.test(t)) return { link: platformOf(t) ?? "other" };
  let ig: IgPaste | null = null;
  if (t.startsWith('{"rwp":"ig"')) {
    try { ig = igFromBookmarklet(JSON.parse(t)); } catch { ig = null; }
  }
  ig = ig ?? parseInstagramCopy(text);
  const min = opts.min ?? 2;
  if (ig && ig.comments.length >= min) return { source: fromInstagram(ig) };
  const page = readPageCopy(text);
  if (page && page.entries.length >= min) return { source: page };
  const entries = readEntryLines(text, { splitCommas: opts.splitCommas });
  if (entries.length < min) return null;
  return { source: { kind: "lines", entries, host: null, hasText: entries.some((e) => e.comment) } };
}

// ── The rules ───────────────────────────────────────────────────────────────

export interface GwRules {
  /** Only comments that contain this word or hashtag (case and accents ignored). */
  keyword: string;
  /** Only comments that tag at least this many other accounts. */
  minTags: number;
  /** Accounts that look made by a bot are set aside, except those put back. */
  excludeBots: boolean;
  /** Account keys put back after the bot rule set them aside. */
  botKept: readonly string[];
  /** Only the accounts of this list (one per line: who shared the Story…); empty: no such rule. */
  onlyList: string;
  /** One entry per account, or up to `maxPerPerson` (a large number: every comment). */
  removeDuplicates: boolean;
  maxPerPerson: number;
  /** The account that published the post: its own comments are not entries, unless put back. */
  host?: string | null;
  keepHost?: boolean;
}

/** What each rule set aside, in the order the rules run. */
export interface GwRemoved { host: number; keyword: number; tags: number; bots: number; story: number; dupes: number }

export interface GwRuled {
  /** The entries kept, in the order of the paste (an account several times when it may enter several times). */
  kept: GwEntry[];
  removed: GwRemoved;
  /** The accounts the bot rule set aside, each once, as written. */
  botNames: string[];
}

export const NO_REMOVAL: GwRemoved = { host: 0, keyword: 0, tags: 0, bots: 0, story: 0, dupes: 0 };

export function applyEntryRules(input: readonly GwEntry[], r: GwRules): GwRuled {
  let entries = [...input];
  const removed: GwRemoved = { ...NO_REMOVAL };
  const botNames: string[] = [];
  const count = (key: keyof GwRemoved, next: GwEntry[]) => { removed[key] = entries.length - next.length; entries = next; };
  const host = r.host ? accountKey(r.host) : null;

  if (host && !r.keepHost) count("host", entries.filter((e) => accountKey(e.username) !== host));
  const word = fold(r.keyword.trim());
  if (word) count("keyword", entries.filter((e) => fold(e.comment).includes(word)));
  if (r.minTags > 0) {
    count("tags", entries.filter((e) => (e.mentions ?? mentionsIn(e.comment, e.username, host)).length >= r.minTags));
  }
  if (r.excludeBots) {
    const kept = new Set(r.botKept);
    const seen = new Set<string>();
    count("bots", entries.filter((e) => {
      const key = accountKey(e.username);
      if (kept.has(key) || !looksLikeBot(e.username)) return true;
      if (!seen.has(key)) { seen.add(key); botNames.push(e.display); }
      return false;
    }));
  }
  if (r.onlyList.trim()) {
    const only = new Set(r.onlyList.split("\n").map(accountKey).filter(Boolean));
    count("story", entries.filter((e) => only.has(accountKey(e.username))));
  }
  if (r.removeDuplicates) {
    const max = Math.max(1, r.maxPerPerson);
    const seen = new Map<string, number>();
    count("dupes", entries.filter((e) => {
      const key = accountKey(e.username);
      const n = seen.get(key) ?? 0;
      if (n >= max) return false;
      seen.set(key, n + 1);
      return true;
    }));
  }
  return { kept: entries, removed, botNames };
}

/** The kept entries as the wheel's list: one line per account (its first spelling), weighted by its entries. */
export function listOfEntries(kept: readonly GwEntry[]): { pseudo: string; weight: number }[] {
  const at = new Map<string, number>();
  const list: { pseudo: string; weight: number }[] = [];
  for (const e of kept) {
    const key = accountKey(e.username);
    const i = at.get(key);
    if (i === undefined) {
      at.set(key, list.length);
      list.push({ pseudo: e.display, weight: 1 });
    } else {
      list[i].weight++;
    }
  }
  return list;
}

/**
 * Winners after the first one (the one the wheel landed on): drawn from the
 * entries still in the pool, with crypto.getRandomValues. Every entry of a
 * name already drawn leaves the pool first, so with several entries per
 * person nobody wins twice.
 */
export function drawMore(pool: readonly { pseudo: string }[], drawn: string[], count: number): string[] {
  const taken = new Set(drawn.map(accountKey));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const left = pool.filter((p) => !taken.has(accountKey(p.pseudo)));
    if (left.length === 0) break;
    const name = left[cryptoRandomInts(1, left.length)[0]].pseudo;
    out.push(name);
    taken.add(accountKey(name));
  }
  return out;
}
