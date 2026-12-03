// Picks @usernames out of text copied straight from a social network page
// (X reposts or replies, YouTube comments, Threads, Bluesky…), so a giveaway
// host can paste the page as is instead of retyping hundreds of names.
//
// Only a username that stands on its own line counts: that is where these
// pages put the author of each entry. A mention inside a sentence (a bio, a
// reply that tags friends, "Replying to @host") is not an entry, so it is left
// out. Instagram shows authors without "@": its pages are read by their own
// layout (see instagramComments). Facebook and Discord pastes stay ordinary text.

import { igFromBookmarklet, instagramEntries, parseInstagramCopy, type IgPaste } from "@/lib/instagramComments";

/** 1 to 30 characters: letters, digits, "_", and "." or "-" inside (Instagram, TikTok, YouTube). */
const HANDLE = "[A-Za-z0-9_](?:[A-Za-z0-9_.-]{0,28}[A-Za-z0-9_])?";

// "@name", optionally followed by a separator and a short time or badge, the
// way these pages lay out the author line: "@name · 2h", "@name Follows you".
const AUTHOR_LINE = new RegExp(
  `^@(${HANDLE})(?:\\s*(?:[·•|]\\s*[^@]{0,40}|(?:Follows you|Te suit|Te sigue|Segue você|Ti segue|Folgt dir|Admin|Mod|Verified)))?$`,
  "i",
);

export interface PasteAnalysis {
  /** Unique usernames with "@", in the order they first appear. */
  handles: string[];
  /** Repeats of a username already counted (one person, several entries). */
  duplicates: number;
  /** The account that appears far more often than anyone else, left out: usually the host. */
  likelyHost: string | null;
  /** Lines that were not an author line (names, dates, texts, bios). */
  otherLines: number;
  /** Set when the text is an Instagram post page: its comments, for the giveaway rules. */
  instagram?: IgPaste;
}

/**
 * Returns null when the text is not a page copy worth cleaning: fewer than 3
 * author lines, or a list that is already clean (nothing but usernames).
 */
export function analyzePaste(text: string): PasteAnalysis | null {
  // An Instagram post page: authors come from the layout, not from "@". Or
  // the comments copied by the bookmark when it could not open the wheel.
  let ig: IgPaste | null = null;
  const trimmed = text.trim();
  if (trimmed.startsWith('{"rwp":"ig"')) {
    try {
      ig = igFromBookmarklet(JSON.parse(trimmed));
    } catch {
      ig = null;
    }
  }
  ig = ig ?? parseInstagramCopy(text);
  if (ig) {
    const entries = instagramEntries(ig, { minTags: 0, includePostAuthor: false });
    if (entries.names.length >= 2) {
      return {
        handles: entries.names,
        duplicates: entries.repeats,
        likelyHost: ig.postAuthor ? "@" + ig.postAuthor : null,
        otherLines: 0,
        instagram: ig,
      };
    }
  }

  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const counts = new Map<string, number>();
  const firstSpelling = new Map<string, string>();
  let authorLines = 0;

  for (const line of lines) {
    const m = AUTHOR_LINE.exec(line);
    if (!m) continue;
    authorLines++;
    const key = m[1].toLowerCase();
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (!firstSpelling.has(key)) firstSpelling.set(key, m[1]);
  }

  const otherLines = lines.length - authorLines;
  if (counts.size < 3) return null;
  // Already a clean list: the ordinary parser handles it (and removes repeats).
  if (otherLines === 0) return null;

  // The host shows up on every reply ("Replying to" laid out on its own line
  // on some pages). Detected only when unmistakable: at least 5 times, and 5
  // times more than anyone else.
  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  let likelyHost: string | null = null;
  if (sorted[0][1] >= 5 && sorted[0][1] >= 5 * Math.max(1, sorted[1]?.[1] ?? 0)) {
    likelyHost = sorted[0][0];
  }

  const handles: string[] = [];
  let duplicates = 0;
  for (const [key, n] of counts) {
    if (key === likelyHost) continue;
    handles.push("@" + firstSpelling.get(key)!);
    duplicates += n - 1;
  }
  if (handles.length < 2) return null;

  return {
    handles,
    duplicates,
    likelyHost: likelyHost ? "@" + firstSpelling.get(likelyHost)! : null,
    otherLines,
  };
}
