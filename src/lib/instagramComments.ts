// Reads the comments of an Instagram post out of the text you get by selecting
// the post page on instagram.com (Ctrl+A, Ctrl+C) and pasting it.
//
// What Instagram puts in that text, in every interface language (checked on
// the live site in December 2026, English and French interfaces):
//
//   instagram            <- author of the post (caption)
//                        <- a line holding a single space
//   17h                  <- relative time: "17h", "2m", "27 s", "2 min", "16 h"…
//   caption text…
//   maxx__kanna          <- author of a comment
//
//   17s
//   ❤️🙌                  <- the comment (one or more lines)
//   Like                 <- "Like", or a count such as "1 like"
//   Reply                <- the same word closes every comment
//
// So the parser does not depend on the interface language: an author is a
// username followed by a time, the word that closes every comment is found by
// counting, and the block without it before the first comment is the caption,
// whose author is the post's author.

export interface IgComment {
  /** Username without "@", as Instagram shows it. */
  author: string;
  /** Text of the comment, lines joined with spaces. */
  text: string;
  /** Other accounts tagged in the comment (lowercase, without "@", author and post author excluded). */
  mentions: string[];
}

export interface IgPaste {
  comments: IgComment[];
  /** Author of the caption: the account that published the post (the host). */
  postAuthor: string | null;
}

/** Instagram usernames: letters, digits, "." and "_", 30 characters at most. */
const USERNAME = /^(?=[A-Za-z0-9._]*[A-Za-z_])[A-Za-z0-9._]{1,30}$/;
/** "17s", "2m", "17h", "27 s", "2 min", "2 sem.", "17 Std.", "3日", "2시간"… */
const TIME = /^\p{Nd}{1,3}\s?\p{L}{1,7}\.?$/u;
/** Author and time on one line, when a copy joins them: "maxx__kanna 17s", "maxx__kanna • 17s". */
const INLINE_HEADER = /^([A-Za-z0-9._]{1,30})\s+[•·]?\s*(\p{Nd}{1,3}\s?\p{L}{1,7}\.?)$/u;
/** A space, a dot or nothing: what sits between an author and the time. */
const FILLER = /^[\s\u2022\u00b7\u00a0\u200b\u2063]*$/;
/** "1 like", "3 mentions J'aime", "12 Me gusta", "1 curtida": a like count. */
const LIKE_COUNT = /^\p{Nd}[\p{Nd}\s.,\u00a0]*\s?\p{L}/u;
const MENTION = /@([A-Za-z0-9._]{1,30})/g;

interface Header {
  authorIdx: number;
  timeIdx: number;
  author: string;
}

function findHeaders(lines: string[]): { headers: Header[]; times: number } {
  const headers: Header[] = [];
  let times = 0;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const inline = INLINE_HEADER.exec(line);
    if (inline && USERNAME.test(inline[1])) {
      times++;
      headers.push({ authorIdx: i, timeIdx: i, author: inline[1] });
      continue;
    }
    if (!TIME.test(line)) continue;
    times++;
    // Walk back over the filler line(s) to the author.
    let j = i - 1;
    let skipped = 0;
    while (j >= 0 && FILLER.test(lines[j]) && skipped < 2) {
      j--;
      skipped++;
    }
    if (j >= 0 && USERNAME.test(lines[j]) && !TIME.test(lines[j])) {
      headers.push({ authorIdx: j, timeIdx: i, author: lines[j] });
    }
  }
  return { headers, times };
}

function mostFrequent(values: string[]): [string, number] | null {
  const counts = new Map<string, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  let best: [string, number] | null = null;
  for (const entry of counts) if (!best || entry[1] > best[1]) best = entry;
  return best;
}

/**
 * Returns null when the text does not look like an Instagram post page: fewer
 * than 3 comments found, or most time lines without an author before them.
 */
export function parseInstagramCopy(text: string): IgPaste | null {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/[\u200b\u2063\ufeff]/g, "").trim());
  const { headers, times } = findHeaders(lines);
  if (headers.length < 3 || headers.length < times * 0.6) return null;

  // Lines of each block: after the time, up to the next author.
  const blocks = headers.map((h, k) => {
    const end = k + 1 < headers.length ? headers[k + 1].authorIdx : lines.length;
    return lines.slice(h.timeIdx + 1, end).filter((l) => !FILLER.test(l));
  });

  // The word that closes every comment ("Reply", "Répondre", "Responder"…):
  // the most frequent last line among all blocks but the last one.
  const closing = mostFrequent(blocks.slice(0, -1).map((b) => b[b.length - 1] ?? ""));
  const reply = closing && closing[1] >= 2 && closing[1] >= (blocks.length - 1) * 0.5 ? closing[0] : null;
  if (!reply) return null;
  // The like button left of it, when nobody liked the comment ("Like", "J'aime").
  const likeWord = mostFrequent(
    blocks.filter((b) => b[b.length - 1] === reply && b.length >= 2).map((b) => b[b.length - 2]),
  )?.[0];

  // The first block without the closing word, before any comment, is the caption.
  let postAuthor: string | null = null;
  const comments: IgComment[] = [];
  headers.forEach((h, k) => {
    let block = blocks[k];
    const closeAt = block.indexOf(reply);
    if (closeAt === -1) {
      if (k === 0 && comments.length === 0 && postAuthor === null) postAuthor = h.author;
      // A block cut short at the end of the copy is still a comment if it is not the caption.
      if (k === 0 || k < headers.length - 1) return;
    } else {
      block = block.slice(0, closeAt);
    }
    // Drop the like button or the like count just before "Reply".
    const last = block[block.length - 1];
    if (last !== undefined && (last === likeWord || (block.length > 1 && LIKE_COUNT.test(last) && !last.includes("@")))) {
      block = block.slice(0, -1);
    }
    comments.push({ author: h.author, text: block.join(" ").trim(), mentions: [] });
  });

  if (comments.length < 3) return null;
  const host = postAuthor ? (postAuthor as string).toLowerCase() : null;
  for (const c of comments) {
    const self = c.author.toLowerCase();
    const seen = new Set<string>();
    for (const m of c.text.matchAll(MENTION)) {
      const name = m[1].replace(/\.+$/, "").toLowerCase();
      if (name && name !== self && name !== host) seen.add(name);
    }
    c.mentions = [...seen];
  }
  return { comments, postAuthor };
}

/** Text compared without case or accents: "Table", "table" and "TABLE" match, "été" matches "ete". */
const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const isUsername = (x: unknown): x is string => typeof x === "string" && /^[A-Za-z0-9._]{1,30}$/.test(x);

/**
 * Comments sent by the "Get Instagram comments" bookmark (postMessage, or the
 * clipboard when the wheel could not be opened). Anything malformed is dropped:
 * the data comes from another site.
 */
export function igFromBookmarklet(data: unknown): IgPaste | null {
  if (!data || typeof data !== "object") return null;
  const d = data as { rwp?: unknown; v?: unknown; host?: unknown; c?: unknown };
  if (d.rwp !== "ig" || d.v !== 1 || !Array.isArray(d.c)) return null;
  const postAuthor = isUsername(d.host) ? d.host : null;
  const host = postAuthor?.toLowerCase() ?? null;
  const comments: IgComment[] = [];
  for (const row of d.c.slice(0, 20000)) {
    if (!Array.isArray(row) || !isUsername(row[0])) continue;
    const self = row[0].toLowerCase();
    const mentions = Array.isArray(row[1])
      ? [...new Set(row[1].filter(isUsername).map((m) => m.toLowerCase()))].filter((m) => m !== self && m !== host).slice(0, 50)
      : [];
    comments.push({ author: row[0], text: typeof row[2] === "string" ? row[2].slice(0, 300) : "", mentions });
  }
  return comments.length ? { comments, postAuthor } : null;
}

export interface IgEntries {
  /** One line per account, "@name", in the order of their first comment. */
  names: string[];
  /** Number of counted comments per account (lowercase key), for "each comment is an entry". */
  commentsPerAccount: Map<string, number>;
  /** Comments set aside because they tag fewer accounts than required. */
  tooFewTags: number;
  /** Comments set aside because they do not contain the required word. */
  withoutWord: number;
  /** Accounts that commented more than once (counted once unless each comment is an entry). */
  repeats: number;
  /** Comments written by the account that published the post (its replies, mostly). */
  hostComments: number;
}

/** Entries from parsed comments, with the giveaway's rules applied. */
export function instagramEntries(
  paste: IgPaste,
  opts: { minTags: number; includePostAuthor: boolean; requiredWord?: string },
): IgEntries {
  const host = paste.postAuthor?.toLowerCase() ?? null;
  const word = fold((opts.requiredWord ?? "").trim());
  const names: string[] = [];
  const perAccount = new Map<string, number>();
  let tooFewTags = 0;
  let withoutWord = 0;
  let hostComments = 0;
  for (const c of paste.comments) {
    const key = c.author.toLowerCase();
    if (key === host) hostComments++;
    if (!opts.includePostAuthor && key === host) continue;
    if (word && !fold(c.text).includes(word)) {
      withoutWord++;
      continue;
    }
    if (c.mentions.length < opts.minTags) {
      tooFewTags++;
      continue;
    }
    if (!perAccount.has(key)) names.push("@" + c.author);
    perAccount.set(key, (perAccount.get(key) ?? 0) + 1);
  }
  let repeats = 0;
  for (const n of perAccount.values()) repeats += n - 1;
  return { names, commentsPerAccount: perAccount, tooFewTags, withoutWord, repeats, hostComments };
}
