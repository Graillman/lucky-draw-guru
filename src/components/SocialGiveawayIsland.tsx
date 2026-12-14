import React, { useState, useMemo, useCallback, useRef, useEffect, useId, type RefObject } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { SpinningWheel } from '@/components/SpinningWheel';
import DrawButton from '@/components/DrawButton';
import { ConfettiEffect } from '@/components/ConfettiEffect';
import { cryptoRandomInts } from '@/lib/cryptoRandom';
import { useSpinShortcut } from '@/hooks/useSpinShortcut';
import { ChevronDown, Copy, Check, X, RotateCcw, ShieldCheck, Download, Trash2, Lock } from 'lucide-react';
import ImportListButton from '@/components/ImportListButton';

// The giveaway picker (/giveaway-picker), on the frame of the site's tool pages
// (styles/first-screen.css, styles/workspace.css): the wheel at the centre of
// the first screen; on its right the panel (the participants, the entry rules,
// the number of winners, the launch button); on its left the board, the
// panel's twin (how it works, then the results: the winners with their
// comment, the replacements, the stamp of the draw, Copy, CSV, Clear). On a
// phone: the wheel, the launch button, the results once there are some, then
// the panel. The page's own styles: styles/giveaway.css.

interface FilterConfig {
  removeDuplicates: boolean;
  requiredKeyword: string;
  minTags: number;
  excludeBots: boolean;
  allowMultipleEntries: boolean;
  maxEntriesPerUser: number;
  storyShareList: string;
}

interface ParsedEntry {
  username: string;
  comment: string;
}

type Entry = { pseudo: string; weight: number };

/** A list the wheel draws from, and what it came from (for the stamp). */
interface Source {
  list: Entry[];
  /** Entries pasted, before the rules. */
  raw: number;
  /** Entries kept by the rules. */
  filtered: number;
  /** The example list shown on arrival. */
  sample: boolean;
  /** What each account wrote (its first comment), to quote the winners. */
  comments: Record<string, string>;
}

/** What the stamp prints about a draw: the counts it was made from. */
interface DrawAudit {
  at: Date;
  raw: number;
  filtered: number;
  /** Entries on the wheel for this draw. */
  onWheel: number;
  /** Disqualified accounts left out of this draw. */
  left: string[];
  sample: boolean;
}

/** A winner disqualified and replaced, one entry per replacement. */
interface Replacement {
  at: Date;
  out: string;
  in: string;
  /** Entries the replacement was drawn from. */
  pool: number;
}

/** A draw (one spin for its winners, then one spin per replacement). */
interface Draw {
  /** Its number on the board: 1, 2, 3… */
  n: number;
  /** The winners now, in their order (a replacement takes the place of the one it replaces). */
  winners: string[];
  /** The winners as the spin drew them. */
  first: string[];
  /** Its winners disqualified since, in order. */
  out: string[];
  audit: DrawAudit;
  replacements: Replacement[];
  /** The list it was drawn from: its replacements are drawn from it too. */
  list: Entry[];
  comments: Record<string, string>;
}

/** The draw the wheel is turning for. */
type PendingDraw =
  | { kind: 'full'; count: number; pool: Entry[]; list: Entry[]; comments: Record<string, string>; audit: Omit<DrawAudit, 'at'> }
  | { kind: 'replace'; n: number; out: string; slot: number; keep: string[]; pool: Entry[] };

const SAMPLE: Entry[] = ['@alice', '@bruno', '@clara', '@david', '@emma', '@fatima', '@gabriel', '@hannah'].map(pseudo => ({ pseudo, weight: 1 }));
const SAMPLE_SOURCE: Source = { list: SAMPLE, raw: SAMPLE.length, filtered: SAMPLE.length, sample: true, comments: {} };

/** One account, whatever the case or the @. */
const keyOf = (name: string) => name.replace(/^@/, '').trim().toLowerCase();
const at = (name: string) => (name.startsWith('@') ? name : `@${name}`);
/** What the wheel shows, as one string: a new list is a new key. */
const keyOfSource = (s: Source) => (s.sample ? 's:' : 'l:') + s.list.map(p => p.pseudo).join('\n');
const SAMPLE_KEY = keyOfSource(SAMPLE_SOURCE);
/** A wheel with nothing to draw (the rules left no entry): one grey slice, no words. */
const EMPTY_WHEEL: Entry[] = [{ pseudo: ' ', weight: 1 }];
const EMPTY_COLORS = ['#9a9aa6'];

const timeOf = (d: Date) => d.toLocaleTimeString(undefined, { timeStyle: 'short' });
const nEntries = (n: number) => `${n} ${n === 1 ? 'entry' : 'entries'}`;

/**
 * Looks like an account made by a bot: Latin letters followed by a long run of
 * digits ("user84736251", "emma.smith_9384721"), or a long number alone. A
 * name with letters of another alphabet, a name without vowels or a year at
 * the end ("anna2001") is a person's.
 */
function looksLikeBot(username: string): boolean {
  const name = username.replace(/^@/, '').trim();
  if (/[^\p{Script=Latin}\P{L}]/u.test(name)) return false;
  return /^\d{6,}$/.test(name) || /^[a-z]+(?:[._-]?[a-z]+)*[._-]?\d{6,}$/i.test(name);
}

/**
 * The winners after the first one (the one the wheel landed on): drawn from
 * the entries still in the pool, with crypto.getRandomValues. Every entry of
 * a name already drawn leaves the pool first, so with several entries per
 * person nobody wins twice.
 */
function drawMore(pool: Entry[], drawn: string[], count: number): string[] {
  const taken = new Set(drawn.map(keyOf));
  const out: string[] = [];
  for (let i = 0; i < count; i++) {
    const left = pool.filter(p => !taken.has(keyOf(p.pseudo)));
    if (left.length === 0) break;
    const name = left[cryptoRandomInts(1, left.length)[0]].pseudo;
    out.push(name);
    taken.add(keyOf(name));
  }
  return out;
}

/**
 * The results as a spreadsheet file, oldest draw first: one line per account
 * drawn (a winner, a winner disqualified since, a replacement). Accounts are
 * written without their @ and a cell that starts like a formula gets a quote
 * first: a comment pasted from a social network never runs as a formula in
 * the host's spreadsheet.
 */
function resultsCsv(draws: Draw[]): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hour = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows: (string | number)[][] = [['Draw', 'Date', 'Time', 'Account', 'Comment', 'Note', 'Entries on the wheel']];
  for (const d of [...draws].reverse()) {
    const out = new Set(d.out.map(keyOf));
    const note = (name: string, base: string) => [base, out.has(keyOf(name)) ? 'disqualified' : ''].filter(Boolean).join('; ');
    for (const name of d.first) {
      rows.push([d.n, day(d.audit.at), hour(d.audit.at), keyOf(name), d.comments[keyOf(name)] ?? '', note(name, d.audit.sample ? 'example list' : ''), d.audit.onWheel]);
    }
    for (const r of d.replacements) {
      rows.push([d.n, day(r.at), hour(r.at), keyOf(r.in), d.comments[keyOf(r.in)] ?? '', note(r.in, `replaces ${keyOf(r.out)}`), r.pool]);
    }
  }
  return '﻿' + rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

const PLATFORM_EXPORT_GUIDE: Record<string, { name: string; steps: string[] }> = {
  instagram: {
    name: 'Instagram',
    steps: [
      'Open your post on instagram.com in a desktop browser',
      'Scroll through all comments (click "Load more comments")',
      'Copy the commenters and paste them in the text area above, one per line',
      'Recognised format: "@username: comment text" or one username per line (any other line, such as "Reply" or "2h", counts as an entry: delete it)',
    ],
  },
  tiktok: {
    name: 'TikTok',
    steps: [
      'Open your video on tiktok.com',
      'Scroll through the comments and copy the commenters',
      'Paste them in the text area above, one per line',
      'Format: "@username: comment" or one @username per line',
    ],
  },
  youtube: {
    name: 'YouTube',
    steps: [
      'Go to YouTube Studio → Content → your video → Comments tab',
      'Copy the names of the people who commented',
      'Paste them above, one name per line: every line becomes an entry, so leave the comment text out',
      'Or export via YouTube Data API for large comment lists',
    ],
  },
  twitter: {
    name: 'Twitter / X',
    steps: [
      'Open your tweet on x.com',
      'Scroll through the replies',
      'Copy the @usernames of participants, one per line, and paste above',
    ],
  },
  facebook: {
    name: 'Facebook',
    steps: [
      'Open your Facebook post',
      'Scroll through the comments',
      'Copy commenter names and paste above, one per line',
    ],
  },
  twitch: {
    name: 'Twitch',
    steps: [
      'Export your chat log using a bot like Streamlabs or Nightbot',
      'Or copy usernames from the VOD replay chat panel',
      'Paste one username per line in the area above',
    ],
  },
  discord: {
    name: 'Discord',
    steps: [
      'Copy the list of usernames from reactions, roles or messages',
      'Paste one username per line in the area above',
    ],
  },
};

function detectPlatform(url: string): string | null {
  const u = url.toLowerCase();
  if (u.includes('instagram.com')) return 'instagram';
  if (u.includes('tiktok.com')) return 'tiktok';
  if (u.includes('youtube.com') || u.includes('youtu.be')) return 'youtube';
  if (u.includes('twitter.com') || u.includes('x.com')) return 'twitter';
  if (u.includes('facebook.com') || u.includes('fb.com')) return 'facebook';
  if (u.includes('twitch.tv')) return 'twitch';
  if (u.includes('discord.com') || u.includes('discord.gg')) return 'discord';
  return null;
}

/** What each rule took out, in the order the rules run. */
interface Removed { keyword: number; tags: number; bots: number; story: number; dupes: number }

const STEPS = [
  'Paste your participants: comments, usernames or a spreadsheet column.',
  'Set entry rules if you want: a keyword, tagged friends, no duplicates or bots.',
  'Spin the wheel: the winners show up here, with their comment.',
] as const;

const SocialGiveawayInner = () => {
  const ids = useId();
  const id = (name: string) => `${ids}-${name}`;
  const [rawInput, setRawInput] = useState('');
  const [linkInput, setLinkInput] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterConfig>({
    removeDuplicates: true,
    requiredKeyword: '',
    minTags: 0,
    excludeBots: true,
    allowMultipleEntries: false,
    maxEntriesPerUser: 1,
    storyShareList: '',
  });
  const [winnersCount, setWinnersCount] = useState(1);
  // Accounts the host put back after the bot filter set them aside.
  const [botKept, setBotKept] = useState<string[]>([]);
  // The draws, newest first: the first one is the result shown with its
  // winners; the others are listed under it.
  const [draws, setDraws] = useState<Draw[]>([]);
  // What "Clear" took away, for a few seconds (Undo).
  const [cleared, setCleared] = useState<{ draws: Draw[]; disqualified: string[] } | null>(null);
  // The slices of the wheel during a spin and after it, and the list they
  // were taken from: until the list changes, the wheel keeps the slices of
  // the last spin (its winner under the pointer).
  const [shown, setShown] = useState<{ key: string; pool: Entry[] }>({ key: SAMPLE_KEY, pool: SAMPLE });
  const [isSpinning, setIsSpinning] = useState(false);
  const spinningRef = useRef(false);
  const pendingRef = useRef<PendingDraw | null>(null);
  // Accounts disqualified (DM'd, no reply…): out of the following draws,
  // until "Spin again from full list", a new list or Clear.
  const [disqualified, setDisqualified] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  // Read out by screen readers when a draw ends.
  const [announcement, setAnnouncement] = useState('');
  // Feedback of the announcement-text button.
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null);
  const previewRefs = useRef<Record<string, HTMLDetailsElement | null>>({});
  const stageRef = useRef<HTMLElement>(null);
  const launchDeskRef = useRef<HTMLButtonElement>(null);
  const launchMobileRef = useRef<HTMLButtonElement>(null);

  const detectedPlatform = useMemo(() => detectPlatform(linkInput.trim()), [linkInput]);

  const parsedEntries = useMemo((): ParsedEntry[] => {
    if (!rawInput.trim()) return [];
    return rawInput.split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .map(line => {
        // Tab-separated (Google Sheets / Excel paste) — first column is username
        if (line.includes('\t')) {
          const parts = line.split('\t');
          return { username: parts[0].trim().replace(/^@/, ''), comment: parts.slice(1).join(' ').trim() };
        }
        // "username: comment" format
        const colonIndex = line.indexOf(':');
        if (colonIndex > 0 && colonIndex < 40) {
          return {
            username: line.substring(0, colonIndex).trim().replace(/^@/, ''),
            comment: line.substring(colonIndex + 1).trim(),
          };
        }
        return { username: line.replace(/^@/, '').trim(), comment: '' };
      })
      .filter(e => e.username.length > 0 && e.username.length <= 50);
  }, [rawInput]);

  // The entries kept by the rules, the accounts the bot filter set aside, and
  // how many entries each rule took out.
  const { filteredEntries, botRemoved, removed } = useMemo(() => {
    let entries = [...parsedEntries];
    const removedByBots: string[] = [];
    const removed: Removed = { keyword: 0, tags: 0, bots: 0, story: 0, dupes: 0 };
    const count = (key: keyof Removed, next: ParsedEntry[]) => { removed[key] = entries.length - next.length; entries = next; };

    if (filters.requiredKeyword.trim()) {
      const kw = filters.requiredKeyword.toLowerCase();
      count('keyword', entries.filter(e =>
        e.comment.toLowerCase().includes(kw) || e.username.toLowerCase().includes(kw)
      ));
    }

    if (filters.minTags > 0) {
      count('tags', entries.filter(e => (e.comment.match(/@\w/g) || []).length >= filters.minTags));
    }

    if (filters.excludeBots) {
      const kept = new Set(botKept);
      const seen = new Set<string>();
      count('bots', entries.filter(e => {
        const key = keyOf(e.username);
        if (kept.has(key) || !looksLikeBot(e.username)) return true;
        if (!seen.has(key)) { seen.add(key); removedByBots.push(e.username); }
        return false;
      }));
    }

    if (filters.storyShareList.trim()) {
      const storyUsers = new Set(
        filters.storyShareList.split('\n')
          .map(l => l.trim().replace(/^@/, '').toLowerCase())
          .filter(Boolean)
      );
      count('story', entries.filter(e => storyUsers.has(e.username.toLowerCase())));
    }

    if (filters.removeDuplicates) {
      if (filters.allowMultipleEntries) {
        const countMap = new Map<string, number>();
        count('dupes', entries.filter(e => {
          const key = e.username.toLowerCase();
          const count = countMap.get(key) || 0;
          if (count < filters.maxEntriesPerUser) { countMap.set(key, count + 1); return true; }
          return false;
        }));
      } else {
        const seen = new Set<string>();
        count('dupes', entries.filter(e => {
          const key = e.username.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key); return true;
        }));
      }
    }

    // Sort alphabetically for easy review
    entries.sort((a, b) => a.username.localeCompare(b.username));
    return { filteredEntries: entries, botRemoved: removedByBots, removed };
  }, [parsedEntries, filters, botKept]);

  const activeFiltersCount = useMemo(() => {
    let n = 0;
    if (filters.requiredKeyword.trim()) n++;
    if (filters.minTags > 0) n++;
    if (filters.allowMultipleEntries) n++;
    if (filters.storyShareList.trim()) n++;
    return n;
  }, [filters]);

  // ── The list on the wheel ─────────────────────────────────────────────────
  // The example list until something is pasted; then the entries the rules
  // keep, as they are typed: the wheel shows who is in the draw.
  const hasInput = rawInput.trim().length > 0;
  const source = useMemo((): Source => {
    if (!hasInput) return SAMPLE_SOURCE;
    const comments: Record<string, string> = {};
    for (const e of filteredEntries) {
      const key = keyOf(e.username);
      if (!(key in comments)) comments[key] = e.comment;
    }
    return {
      list: filteredEntries.map(e => ({ pseudo: e.username, weight: 1 })),
      raw: parsedEntries.length,
      filtered: filteredEntries.length,
      sample: false,
      comments,
    };
  }, [hasInput, filteredEntries, parsedEntries.length]);
  const sourceKey = useMemo(() => keyOfSource(source), [source]);

  // A new list (pasted, edited, other rules) is a new draw: the accounts
  // disqualified from the old one come back.
  const lastKey = useRef(sourceKey);
  useEffect(() => {
    if (lastKey.current === sourceKey) return;
    lastKey.current = sourceKey;
    setDisqualified([]);
    setNotice('');
  }, [sourceKey]);

  // The next draw's entries: the list, without the accounts disqualified.
  const nextPool = useMemo(() => {
    const out = new Set(disqualified.map(keyOf));
    return source.list.filter(p => !out.has(keyOf(p.pseudo)));
  }, [source, disqualified]);
  const showLast = isSpinning || shown.key === sourceKey;
  const wheelList = showLast ? shown.pool : nextPool;
  const wheelIsSample = (showLast ? shown.key : sourceKey) === SAMPLE_KEY;

  // ── The draw ──────────────────────────────────────────────────────────────
  // Every draw goes through here: the launch button and the wheel's hub,
  // "Spin again from full list", a disqualified winner's replacement. The
  // wheel gets the entries of the draw and the stamp the counts it was
  // really made from.

  const startSpin = (pending: PendingDraw) => {
    pendingRef.current = pending;
    spinningRef.current = true;
    setShown({ key: sourceKey, pool: pending.pool });
    setNotice('');
    setAnnouncement('');
    setCopied(null);
    setCleared(null);
    setIsSpinning(true);
  };

  // The wheel partly off screen (a spin started from the end of the list, on
  // a phone): it comes into view, so the spin is watched.
  const showWheel = () => {
    const stage = stageRef.current;
    const box = stage?.querySelector('.wheel-box')?.getBoundingClientRect();
    if (!stage || !box || (box.top >= 0 && box.bottom <= window.innerHeight + 40)) return;
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fits = stage.getBoundingClientRect().height <= window.innerHeight - 72;
    window.setTimeout(() => stage.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: fits ? 'center' : 'start' }), 50);
  };

  /** A full draw from `src`, without the accounts in `left`. */
  const drawFrom = (src: Source, left: string[]) => {
    if (spinningRef.current) return;
    const out = new Set(left.map(keyOf));
    const pool = src.list.filter(p => !out.has(keyOf(p.pseudo)));
    if (pool.length < 2) {
      const text = src.list.length >= 2
        ? 'Fewer than 2 entries are left on the wheel. Use "Spin again from full list" or paste a new list.'
        : 'Add at least 2 participants to spin the wheel.';
      setNotice(text);
      setAnnouncement(text);
      return;
    }
    startSpin({
      kind: 'full',
      count: winnersCount,
      pool,
      list: src.list,
      comments: src.comments,
      audit: { raw: src.raw, filtered: src.filtered, onWheel: pool.length, left, sample: src.sample },
    });
    showWheel();
  };

  // The launch button, the wheel's hub and Ctrl+Enter: a draw from the list
  // on the wheel, without the accounts disqualified so far (the stamp says so).
  const handleDraw = () => drawFrom(source, disqualified);
  useSpinShortcut(handleDraw);

  // "Spin again from full list": the disqualified accounts come back, every
  // entry is on the wheel again, and the stamp counts them all.
  const handleRelaunch = () => {
    if (spinningRef.current) return;
    setDisqualified([]);
    drawFrom(source, []);
  };

  // Disqualify a winner (typically: DM'd, no reply within X hours). The other
  // winners keep their prize; one replacement is drawn from the entries of
  // that draw that are neither a winner nor disqualified.
  const handleDisqualify = (username: string) => {
    const d = draws[0];
    if (spinningRef.current || !d) return;
    const slot = d.winners.findIndex(w => keyOf(w) === keyOf(username));
    if (slot < 0) return;
    const outName = d.winners[slot];
    const keep = d.winners.filter((_, i) => i !== slot);
    const nextOut = [...d.out, outName];
    const out = new Set([...d.audit.left, ...nextOut, ...keep].map(keyOf));
    const pool = d.list.filter(p => !out.has(keyOf(p.pseudo)));
    setDisqualified(q => (q.some(x => keyOf(x) === keyOf(outName)) ? q : [...q, outName]));
    setDraws(ds => ds.map(x => (x.n === d.n ? { ...x, out: nextOut, ...(pool.length === 0 ? { winners: keep } : {}) } : x)));
    if (pool.length === 0) {
      setNotice(`${at(outName)} is disqualified. No eligible entry is left to replace them.`);
      setAnnouncement(`${at(outName)} disqualified. No eligible entry left.`);
      return;
    }
    startSpin({ kind: 'replace', n: d.n, out: outName, slot, keep, pool });
  };

  const [confetti, setConfetti] = useState(false);
  const handleComplete = useCallback((w: string[]) => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    spinningRef.current = false;
    setIsSpinning(false);
    const first = w[0];
    if (!pending || !first) return;
    const now = new Date();
    if (pending.kind === 'full') {
      const drawn = [first, ...drawMore(pending.pool, [first], pending.count - 1)];
      setDraws(ds => [{
        n: (ds[0]?.n ?? 0) + 1,
        winners: drawn,
        first: drawn,
        out: [],
        audit: { ...pending.audit, at: now },
        replacements: [],
        list: pending.list,
        comments: pending.comments,
      }, ...ds]);
      setAnnouncement(`${drawn.length > 1 ? 'Winners' : 'Winner'}: ${drawn.map(at).join(', ')}`);
    } else {
      const next = [...pending.keep];
      next.splice(pending.slot, 0, first);
      setDraws(ds => ds.map(d => (d.n === pending.n
        ? { ...d, winners: next, replacements: [...d.replacements, { at: now, out: pending.out, in: first, pool: pending.pool.length }] }
        : d)));
      setAnnouncement(`${at(first)} replaces ${at(pending.out)}. ${next.length > 1 ? 'Winners' : 'Winner'}: ${next.map(at).join(', ')}`);
    }
    setConfetti(true);
  }, []);

  // The launch button is turned off while the wheel turns, and a button turned
  // off loses the focus: once the spin is over, the keyboard finds it again
  // (not when the focus has gone somewhere else meanwhile).
  const wasSpinning = useRef(false);
  useEffect(() => {
    const was = wasSpinning.current;
    wasSpinning.current = isSpinning;
    if (!was || isSpinning) return;
    const active = document.activeElement;
    if (active && active !== document.body) return;
    for (const el of [launchDeskRef.current, launchMobileRef.current]) {
      if (!el || el.disabled || el.getClientRects().length === 0) continue;
      el.focus({ preventScroll: true });
      return;
    }
  }, [isSpinning]);

  const current = draws[0] ?? null;
  const winners = useMemo(() => current?.winners ?? [], [current]);

  // Each winner with the comment they wrote (lets the host quote it in the
  // announcement post, "@user said 'comment' — and just won!") and, for a
  // replacement, the account they replace.
  const winnersWithComment = useMemo(() => {
    if (!current) return [];
    return current.winners.map(w => ({
      username: w,
      comment: current.comments[keyOf(w)] || '',
      replaces: current.replacements.find(r => keyOf(r.in) === keyOf(w)) ?? null,
    }));
  }, [current]);

  // Generate a ready-to-paste announcement message. Variable per winners.
  const announcementText = useMemo(() => {
    if (winners.length === 0) return '';
    if (winners.length === 1) {
      return `🎉 We have a winner! Congrats ${at(winners[0])} — DM me to claim your prize.\n\nThanks to everyone who entered 💖`;
    }
    const lines = winners.map((w, i) => `${i + 1}. ${at(w)}`);
    return `🎉 ${winners.length} winners drawn — congrats to:\n\n${lines.join('\n')}\n\nDM me to claim your prize. Thanks to everyone who entered 💖`;
  }, [winners]);

  const copyAnnouncement = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(announcementText);
      setCopied('ok');
    } catch {
      // Clipboard blocked: say so, and open the text so it can be copied by hand.
      setCopied('error');
      for (const el of Object.values(previewRefs.current)) {
        if (!el) continue;
        el.open = true;
        if (el.getClientRects().length) el.scrollIntoView({ block: 'nearest' });
      }
    }
  }, [announcementText]);

  // Auto-dismiss the copy feedback.
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(null), copied === 'ok' ? 2000 : 6000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const downloadCsv = () => {
    if (draws.length === 0) return;
    const url = URL.createObjectURL(new Blob([resultsCsv(draws)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `giveaway-results-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  // Clear the results at once, with a few seconds to take it back (the
  // disqualified accounts go with them: nothing shown, nothing left out).
  const clearResults = () => {
    if (spinningRef.current || draws.length === 0) return;
    setCleared({ draws, disqualified });
    setDraws([]);
    setDisqualified([]);
    setNotice('');
    setCopied(null);
    setShown({ key: '', pool: [] });
  };
  const undoClear = () => {
    if (!cleared || spinningRef.current) return;
    setDraws(cleared.draws);
    setDisqualified(cleared.disqualified);
    setCleared(null);
  };
  useEffect(() => {
    if (!cleared) return;
    const t = window.setTimeout(() => setCleared(null), 7000);
    return () => window.clearTimeout(t);
  }, [cleared]);

  const platformGuide = detectedPlatform ? PLATFORM_EXPORT_GUIDE[detectedPlatform] : null;

  // Why the launch button cannot be pressed, under it and read with it.
  const launchHint = nextPool.length >= 2 ? null
    : source.list.length >= 2 ? 'Fewer than 2 entries are left on the wheel. Use "Spin again from full list" or paste a new list.'
    : parsedEntries.length >= 2 ? 'Your rules leave fewer than 2 entries: loosen them in Entry rules & filters.'
    : 'Add at least 2 participants to spin the wheel.';

  const launch = (ref: RefObject<HTMLButtonElement>) => (
    <DrawButton
      onDraw={handleDraw}
      isSpinning={isSpinning}
      disabled={nextPool.length < 2}
      participantCount={nextPool.length}
      mode="simple"
      hint={launchHint}
      buttonRef={ref}
    />
  );

  // The number of winners (rendered twice, one copy hidden, like the launch button).
  const winnersRow = (where: 'desk' | 'phone') => (
    <div className={`gw-opt is-${where}`}>
      <label htmlFor={id(`winners-${where}`)} className="gw-label">Winners</label>
      <select
        id={id(`winners-${where}`)}
        value={winnersCount}
        onChange={e => setWinnersCount(Number(e.target.value))}
        disabled={isSpinning}
        className="gw-input gw-select is-small"
      >
        {[1, 2, 3, 4, 5, 10].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
  );

  const removedTotal = parsedEntries.length - filteredEntries.length;
  const removedWhy = [
    removed.dupes > 0 && (filters.allowMultipleEntries
      ? `${removed.dupes} over the limit per person`
      : `${removed.dupes} duplicate${removed.dupes > 1 ? 's' : ''}`),
    removed.keyword > 0 && `${removed.keyword} without the keyword`,
    removed.tags > 0 && `${removed.tags} with too few tags`,
    removed.bots > 0 && `${removed.bots} suspected bot${removed.bots > 1 ? 's' : ''}`,
    removed.story > 0 && `${removed.story} not on the Story list`,
  ].filter(Boolean).join(', ');

  // ── The results: on the board on a computer, under the wheel on a phone
  // (rendered twice, one copy hidden; `where` keeps their ids apart). ───────
  const results = (where: 'board' | 'phone') => {
    const d = current;
    if (!d) {
      return (
        <div className="gw-cleared" role="status">
          <span>Results cleared.</span>
          <button type="button" onClick={undoClear} disabled={isSpinning}>
            <RotateCcw aria-hidden="true" />
            Undo
          </button>
        </div>
      );
    }
    const many = d.winners.length > 1;
    const audit = d.audit;
    return (
      <>
        <div className="gw-main">
          <section className="gw-now" aria-labelledby={id(`now-${where}`)}>
            <p className="gw-kicker" id={id(`now-${where}`)}>
              <span className="gw-kicker-what">
                <span>{many ? `${d.winners.length} winners` : d.winners.length === 1 ? 'Winner' : 'No winner left'}</span>
                <span className="gw-verified"><ShieldCheck aria-hidden="true" /> verified random</span>
              </span>
              <span className="gw-kicker-when">Draw {d.n} · <time dateTime={audit.at.toISOString()}>{timeOf(audit.at)}</time></span>
            </p>
            {/* Winner cards — username + their comment + per-winner disqualify */}
            <ol className={`gw-wins${many ? ' is-many' : ''}`} role="list">
              {winnersWithComment.map((w, i) => (
                <li key={w.username + i} className="gw-win">
                  {many && <span className="gw-win-n"><span className="sr-only">Winner #</span>{i + 1}</span>}
                  <p className="gw-win-name">{at(w.username)}</p>
                  <button
                    type="button"
                    onClick={() => handleDisqualify(w.username)}
                    disabled={isSpinning}
                    title="Disqualify this winner and draw one replacement from the remaining entries (the other winners keep their prize)"
                    aria-label={`Disqualify ${at(w.username)} and draw a replacement`}
                    className="gw-dq"
                  >
                    <X aria-hidden="true" /> Disqualify
                  </button>
                  {w.comment && (
                    <p className="gw-win-quote">
                      "{w.comment.length > 220 ? w.comment.slice(0, 217) + '…' : w.comment}"
                    </p>
                  )}
                  {w.replaces && (
                    <p className="gw-win-note">Replaces {at(w.replaces.out)} · {timeOf(w.replaces.at)}</p>
                  )}
                </li>
              ))}
            </ol>
            {notice && !isSpinning && <p role="status" className="gw-notice">{notice}</p>}
            {disqualified.length > 0 && (
              <button
                type="button"
                onClick={handleRelaunch}
                disabled={isSpinning}
                title="Every entry goes back on the wheel, disqualified accounts included, for a new draw"
                className="gw-again"
              >
                <RotateCcw aria-hidden="true" /> Spin again from full list
              </button>
            )}

            {/* The stamp — timestamp + the counts the draws were made from + RNG verification hint */}
            <div className="gw-stamp">
              <p>
                <span className="gw-stamp-k">Drawn at</span> {audit.at.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                <span className="gw-stamp-sep" aria-hidden="true"> · </span>
                <span className="gw-stamp-k">{audit.onWheel}</span> entries on the wheel
                {audit.sample ? <> (example list)</> : audit.raw !== audit.filtered && (
                  <> ({audit.raw} raw, {audit.raw - audit.filtered} filtered out)</>
                )}
                {audit.left.length > 0 && (
                  <>
                    <span className="gw-stamp-sep" aria-hidden="true"> · </span>
                    <span className="gw-stamp-k">{audit.left.length}</span> disqualified before this draw, left out: {audit.left.map(at).join(', ')}
                  </>
                )}
              </p>
              {d.replacements.map((r, i) => (
                <p key={`${r.out}-${i}`}>
                  <span className="gw-stamp-k">Replaced at</span> {timeOf(r.at)}: {at(r.out)} disqualified → {at(r.in)} drawn from <span className="gw-stamp-k">{r.pool}</span> remaining {r.pool === 1 ? 'entry' : 'entries'} (other winners and disqualified accounts left out)
                </p>
              ))}
              <p className="gw-stamp-rng">
                RNG: <code>window.<wbr />crypto.<wbr />getRandomValues()</code> — open DevTools → Network during the next spin, you'll see zero outgoing requests for the draw itself.
              </p>
            </div>

            {/* Pre-baked announcement preview — collapsible */}
            {d.winners.length > 0 && (
              <details ref={(el) => { previewRefs.current[where] = el; }} className="gw-preview">
                <summary>
                  <span>Preview the announcement</span>
                  <ChevronDown aria-hidden="true" />
                </summary>
                <pre>{announcementText}</pre>
              </details>
            )}
          </section>

          {draws.length > 1 && (
            <section className="gw-past" aria-labelledby={id(`past-${where}`)}>
              <h3 className="gw-past-title" id={id(`past-${where}`)}>Earlier draws</h3>
              <ol className="ws-draws" role="list">
                {draws.slice(1).map(p => (
                  <li key={p.n} className="ws-draw">
                    <span className="ws-draw-n">{p.n}</span>
                    <span className="ws-draw-name">{p.winners.length > 0 ? p.winners.map(at).join(', ') : '—'}</span>
                    <time className="ws-draw-meta" dateTime={p.audit.at.toISOString()}>{timeOf(p.audit.at)}</time>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* Copy the announcement post, the results as a file, clear them */}
        <div className="ws-board-tools gw-tools" role="group" aria-label="Results">
          <button
            type="button"
            onClick={copyAnnouncement}
            disabled={d.winners.length === 0}
            aria-label="Copy announcement post"
            title="Copy announcement post"
          >
            {copied === 'ok' ? <Check aria-hidden="true" /> : copied === 'error' ? <X aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {/* (as wide as "Copy announcement" or "Copy" and "Copied": its neighbours do not move when it says so) */}
            <span className="gw-swap">
              <span>{copied === 'ok' ? 'Copied' : copied === 'error' ? "Couldn't copy" : <><span className="gw-long">Copy announcement</span><span className="gw-short">Copy</span></>}</span>
              <i aria-hidden="true"><span className="gw-long">Copy announcement</span><span className="gw-short">Copy</span></i>
              <i aria-hidden="true">Copied</i>
            </span>
          </button>
          <button type="button" onClick={downloadCsv} aria-label="Download the results (.csv)" title="Download the results (.csv)">
            <Download aria-hidden="true" />
            <span>CSV</span>
          </button>
          <button type="button" onClick={clearResults} disabled={isSpinning} aria-label="Clear the results" title="Clear the results">
            <Trash2 aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </>
    );
  };
  const hasResults = draws.length > 0 || cleared !== null;

  return (
    <div className="ws-bleed gw">
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />
      {/* Read out by screen readers when a draw ends. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>
      <p className="sr-only" aria-live="polite">{copied === 'ok' ? 'Announcement copied to the clipboard.' : copied === 'error' ? 'The browser blocked the clipboard. The announcement text is shown with the results: select it and copy it by hand.' : ''}</p>

      <div className="ws is-fit has-board">
        {/* The wheel, as large as the screen allows */}
        <section ref={stageRef} className="ws-stage" aria-label="Wheel">
          <SpinningWheel
            participants={wheelList.length > 0 ? wheelList : EMPTY_WHEEL}
            isSpinning={isSpinning}
            onComplete={handleComplete}
            mode="simple"
            winnersCount={1}
            onSpin={handleDraw}
            colors={wheelList.length > 0 ? undefined : EMPTY_COLORS}
            invite={wheelList.length > 0 ? undefined : false}
            keysHint
          />
          <div className="ws-launch-mobile">{launch(launchMobileRef)}</div>
          {/* The band under the wheel: who is on it */}
          <div className="ws-under">
            <p className="gw-caption">
              {nEntries(wheelList.length)} on the wheel{wheelIsSample ? ' (example list)' : ''}
            </p>
          </div>
        </section>

        {/* Phones and tablets: the results under the wheel and its button (the board is not drawn there) */}
        {hasResults && (
          <section className="gw-phone" aria-labelledby={id('phone-title')}>
            <div className="ws-board-card gw-phone-card">
              <div className="ws-board-head">
                <h2 className="ws-board-title" id={id('phone-title')}>
                  Results
                  {draws.length > 0 && <span className="ws-count">{draws.length}</span>}
                </h2>
              </div>
              <div className="ws-board-body">{results('phone')}</div>
            </div>
          </section>
        )}

        {/* The participants, the rules, the number of winners, the launch button */}
        <aside className="ws-panel gw-panel" aria-labelledby={id('list-title')}>
          <div className="ws-panel-head gw-head">
            <h2 className="ws-board-title" id={id('list-title')}>
              Participants
              {hasInput && <span className="ws-count" aria-label={`${nEntries(filteredEntries.length)} after the rules`}>{filteredEntries.length}</span>}
            </h2>
            <ImportListButton
              onImport={(entries) => setRawInput(entries.map((e) => e.pseudo).join('\n'))}
              label="Import"
              title="Import a file (CSV, TXT, Excel)"
              disabled={isSpinning}
            />
          </div>

          <div className="ws-panel-body gw-body">
            {/* The list: it takes the room the panel has */}
            <div className="ws-fill gw-paste">
              <div className="gw-paste-top">
                <label htmlFor={id('entries')} className="gw-label">Paste your participants</label>
                {hasInput && <button type="button" onClick={() => setRawInput('')} disabled={isSpinning} className="gw-clear">Clear all</button>}
              </div>
              <p id={id('entries-hint')} className="gw-hint">
                From <strong>Google Sheets</strong>, Excel, Word, or comments copied from any social network
              </p>
              <textarea
                id={id('entries')}
                aria-describedby={id('entries-hint')}
                value={rawInput}
                onChange={e => setRawInput(e.target.value)}
                readOnly={isSpinning}
                spellCheck={false}
                placeholder={'@username: comment @friend1\n@username\nA Google Sheets or Excel column\n(first column = username)\n\nOne per line, formats can mix.'}
                className="gw-textarea"
              />
            </div>

            {/* What came in, what the rules took out, what is on the wheel */}
            {hasInput && (
              <div className="gw-count">
                <p className="gw-funnel">
                  <b>{parsedEntries.length}</b> participant{parsedEntries.length !== 1 ? 's' : ''} detected
                  {parsedEntries.length > 0 && <>, <b>{filteredEntries.length}</b> on the wheel after your rules</>}
                  {removedTotal > 0 && <span className="gw-funnel-why"> ({removedTotal} removed: {removedWhy})</span>}
                </p>
                {/* What the bot filter set aside, with a way to put an account back. */}
                {filters.excludeBots && botRemoved.length > 0 && (
                  <details className="gw-bots">
                    <summary>
                      <span className="font-semibold text-foreground">{botRemoved.length}</span> removed by the bot filter: see who
                    </summary>
                    <ul aria-label="Accounts removed by the bot filter">
                      {botRemoved.map(name => (
                        <li key={keyOf(name)}>
                          <span className="gw-bot-name">{at(name)}</span>
                          <button
                            type="button"
                            onClick={() => setBotKept(k => [...k, keyOf(name)])}
                            disabled={isSpinning}
                            aria-label={`Put ${at(name)} back in the draw`}
                          >
                            Put back
                          </button>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => setFilters(f => ({ ...f, excludeBots: false }))}
                      disabled={isSpinning}
                      className="gw-bots-all"
                    >
                      Keep them all (turn the bot filter off)
                    </button>
                  </details>
                )}
              </div>
            )}

            {/* URL input — paste a post link to get platform-specific export instructions */}
            <div className="gw-field">
              <label htmlFor={id('link')} className="gw-label">
                Link to your post or live stream <span className="gw-optional">(optional)</span>
              </label>
              <input
                id={id('link')}
                aria-describedby={id('link-hint')}
                type="url"
                value={linkInput}
                onChange={e => setLinkInput(e.target.value)}
                placeholder="https://www.instagram.com/p/..."
                className="gw-input"
              />
              <p id={id('link-hint')} className="gw-hint">
                Instagram, TikTok, YouTube, X, Facebook, Twitch or Discord: get the steps to copy its comments.
              </p>
              {platformGuide && (
                <div className="gw-guide">
                  <p className="gw-guide-title">How to export comments from {platformGuide.name}:</p>
                  <ol>
                    {platformGuide.steps.map((step, i) => <li key={i}>{step}</li>)}
                  </ol>
                  <p className="gw-guide-note">
                    Note: Automatic comment fetching from social networks requires official API access. Copy-paste is currently the most reliable method.
                  </p>
                </div>
              )}
              {linkInput.trim() && !platformGuide && (
                <p className="gw-hint">
                  Platform not recognised. Copy-paste the comments manually into the area above.
                </p>
              )}
            </div>

            {/* Filters (collapsible, always accessible) */}
            <div className="gw-rules-box">
              <button
                type="button"
                onClick={() => setShowFilters(v => !v)}
                aria-expanded={showFilters}
                aria-controls={id('filters')}
                className="gw-rules-toggle"
              >
                {/* (the name on one line; in a narrow panel the mark goes under it) */}
                <span className="gw-rules-name">
                  <span>Entry rules &amp; filters</span>
                  {activeFiltersCount > 0 ? (
                    <span className="gw-badge is-on">{activeFiltersCount} active rule{activeFiltersCount > 1 ? 's' : ''}</span>
                  ) : (
                    <span className="gw-badge">Optional</span>
                  )}
                </span>
                <ChevronDown aria-hidden="true" />
              </button>

              {showFilters && (
                <fieldset id={id('filters')} className="gw-rules" disabled={isSpinning}>
                  <div className="gw-field">
                    <label htmlFor={id('keyword')} className="gw-label">Required keyword in comment</label>
                    <input
                      id={id('keyword')}
                      aria-describedby={id('keyword-hint')}
                      type="text"
                      value={filters.requiredKeyword}
                      onChange={e => setFilters(f => ({ ...f, requiredKeyword: e.target.value }))}
                      placeholder='e.g. "entered" or "#giveaway"'
                      className="gw-input"
                    />
                    <p id={id('keyword-hint')} className="gw-hint">Only entries containing this word are kept</p>
                  </div>

                  <div className="gw-field">
                    <label htmlFor={id('tags')} className="gw-label">Minimum friends tagged (@mentions)</label>
                    <select
                      id={id('tags')}
                      value={filters.minTags}
                      onChange={e => setFilters(f => ({ ...f, minTags: Number(e.target.value) }))}
                      className="gw-input gw-select"
                    >
                      <option value={0}>No minimum</option>
                      <option value={1}>At least 1 friend tagged</option>
                      <option value={2}>At least 2 friends tagged</option>
                      <option value={3}>At least 3 friends tagged</option>
                      <option value={5}>At least 5 friends tagged</option>
                    </select>
                  </div>

                  <div className="gw-switches">
                    <label className="gw-switch">
                      <span className="gw-switch-text">Remove duplicate usernames</span>
                      <input type="checkbox" role="switch" className="switch" checked={filters.removeDuplicates} onChange={e => setFilters(f => ({ ...f, removeDuplicates: e.target.checked }))} />
                    </label>
                    <label className="gw-switch">
                      <span className="gw-switch-text">
                        Exclude suspected bot accounts
                        <small>Names ending in 6 or more digits, e.g. user84736251</small>
                      </span>
                      <input type="checkbox" role="switch" className="switch" checked={filters.excludeBots} onChange={e => setFilters(f => ({ ...f, excludeBots: e.target.checked }))} />
                    </label>
                    <label className="gw-switch">
                      <span className="gw-switch-text">Allow multiple entries per user</span>
                      <input type="checkbox" role="switch" className="switch" checked={filters.allowMultipleEntries} onChange={e => setFilters(f => ({ ...f, allowMultipleEntries: e.target.checked }))} />
                    </label>
                    {filters.allowMultipleEntries && (
                      <div className="gw-switch is-sub">
                        <label htmlFor={id('max')} className="gw-switch-text">Max entries per user</label>
                        <select
                          id={id('max')}
                          value={filters.maxEntriesPerUser}
                          onChange={e => setFilters(f => ({ ...f, maxEntriesPerUser: Number(e.target.value) }))}
                          className="gw-input gw-select is-small"
                        >
                          <option value={2}>2</option>
                          <option value={3}>3</option>
                          <option value={5}>5</option>
                          <option value={10}>10</option>
                          <option value={999}>Unlimited</option>
                        </select>
                      </div>
                    )}
                  </div>

                  <div className="gw-field">
                    <label htmlFor={id('story')} className="gw-label">
                      Story share whitelist (optional)
                    </label>
                    <textarea
                      id={id('story')}
                      aria-describedby={id('story-hint')}
                      value={filters.storyShareList}
                      onChange={e => setFilters(f => ({ ...f, storyShareList: e.target.value }))}
                      placeholder={"Paste usernames of people who shared your story here (one per line).\nLeave empty to skip this filter."}
                      rows={3}
                      spellCheck={false}
                      className="gw-textarea is-small"
                    />
                    <p id={id('story-hint')} className="gw-hint">Only participants who also appear in this list will be kept.</p>
                  </div>
                </fieldset>
              )}
            </div>

            {/* Phones and tablets: the number of winners, then back to the wheel to spin
                (the wheel is above the list; on a computer both are in the panel's foot) */}
            {winnersRow('phone')}
            <button type="button" className="gw-spin" onClick={handleDraw} disabled={isSpinning || nextPool.length < 2}>Spin the wheel</button>
          </div>

          {/* The number of winners, right above the launch button: always in view */}
          <div className="ws-panel-foot is-desk-only">
            {winnersRow('desk')}
            <div className="ws-launch-desk">{launch(launchDeskRef)}</div>
          </div>
        </aside>

        {/* The board: the column left of the wheel on a computer, the panel's twin (the same
            card, the same top and bottom, a head, a body and a foot on the panel's rows:
            styles/workspace.css). Before the first draw: how it works in three steps, and one
            quiet line where the results will come; from the first draw on: the results, the
            newest first, with Copy, CSV and Clear. Its foot: where the draw is made. Not drawn
            on a phone (the results follow the wheel there). */}
        <aside className="ws-board gw-board" aria-labelledby={id('board-title')}>
          <div className="ws-board-card">
            <div className="ws-board-head">
              <h2 className="ws-board-title" id={id('board-title')}>
                {hasResults ? 'Results' : 'How it works'}
                {draws.length > 0 && <span className="ws-count">{draws.length}</span>}
              </h2>
            </div>
            <div className="ws-board-body">
              {hasResults ? results('board') : (
                <>
                  <ol className="ws-steps" role="list">
                    {STEPS.map(step => <li key={step}><p>{step}</p></li>)}
                  </ol>
                  <div className="ws-board-wait">
                    <b>Results</b>
                    <i aria-hidden="true" />
                    <small>No draws yet</small>
                  </div>
                </>
              )}
            </div>
            <div className="ws-board-foot">
              <p className="gw-trust">
                <Lock aria-hidden="true" />
                <span>The draw runs in your browser, with its cryptographic random generator: your list is not sent anywhere. <a href="/how-the-wheel-works">How it works</a></span>
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const SocialGiveawayIsland = () => (
  <LanguageProvider>
    <SocialGiveawayInner />
  </LanguageProvider>
);

export default SocialGiveawayIsland;
