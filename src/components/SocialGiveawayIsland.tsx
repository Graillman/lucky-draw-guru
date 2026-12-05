import React, { useState, useMemo, useCallback, useRef, useEffect, useId } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { SpinningWheel } from '@/components/SpinningWheel';
import DrawButton from '@/components/DrawButton';
import { ConfettiEffect } from '@/components/ConfettiEffect';
import { cryptoRandomInts } from '@/lib/cryptoRandom';
import { ChevronDown, ChevronRight, Copy, Check, X, RotateCcw, ShieldCheck } from 'lucide-react';
import ImportListButton from '@/components/ImportListButton';

interface FilterConfig {
  removeDuplicates: boolean;
  requiredKeyword: string;
  minTags: number;
  excludeBots: boolean;
  allowMultipleEntries: boolean;
  maxEntriesPerUser: number;
  storyShareList: string;
  winnersCount: number;
}

interface ParsedEntry {
  username: string;
  comment: string;
}

type Entry = { pseudo: string; weight: number };

/** The list on the wheel, and what it came from (for the audit). */
interface Loaded {
  list: Entry[];
  /** Entries pasted, before the rules. */
  raw: number;
  /** Entries kept by the rules. */
  filtered: number;
  /** The example list shown on arrival. */
  sample: boolean;
}

/** What the audit footer prints about a draw: the counts it was made from. */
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

/** The draw the wheel is turning for. */
type PendingDraw =
  | { kind: 'full'; count: number; pool: Entry[]; audit: Omit<DrawAudit, 'at'> }
  | { kind: 'replace'; out: string; slot: number; keep: string[]; pool: Entry[] };

const SAMPLE: Entry[] = ['@alice', '@bruno', '@clara', '@david', '@emma', '@fatima', '@gabriel', '@hannah'].map(pseudo => ({ pseudo, weight: 1 }));

/** One account, whatever the case or the @. */
const keyOf = (name: string) => name.replace(/^@/, '').trim().toLowerCase();
const at = (name: string) => (name.startsWith('@') ? name : `@${name}`);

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

const PLATFORM_EXPORT_GUIDE: Record<string, { name: string; icon: string; steps: string[] }> = {
  instagram: {
    name: 'Instagram', icon: '📸',
    steps: [
      'Open your post on instagram.com in a desktop browser',
      'Scroll through all comments (click "Load more comments")',
      'Copy the commenters and paste them in the text area above, one per line',
      'Recognised format: "@username: comment text" or one username per line (any other line, such as "Reply" or "2h", counts as an entry: delete it)',
    ],
  },
  tiktok: {
    name: 'TikTok', icon: '🎵',
    steps: [
      'Open your video on tiktok.com',
      'Scroll through the comments and copy the commenters',
      'Paste them in the text area above, one per line',
      'Format: "@username: comment" or one @username per line',
    ],
  },
  youtube: {
    name: 'YouTube', icon: '▶️',
    steps: [
      'Go to YouTube Studio → Content → your video → Comments tab',
      'Copy the names of the people who commented',
      'Paste them above, one name per line: every line becomes an entry, so leave the comment text out',
      'Or export via YouTube Data API for large comment lists',
    ],
  },
  twitter: {
    name: 'Twitter / X', icon: '𝕏',
    steps: [
      'Open your tweet on x.com',
      'Scroll through the replies',
      'Copy the @usernames of participants, one per line, and paste above',
    ],
  },
  facebook: {
    name: 'Facebook', icon: '📘',
    steps: [
      'Open your Facebook post',
      'Scroll through the comments',
      'Copy commenter names and paste above, one per line',
    ],
  },
  twitch: {
    name: 'Twitch', icon: '🟣',
    steps: [
      'Export your chat log using a bot like Streamlabs or Nightbot',
      'Or copy usernames from the VOD replay chat panel',
      'Paste one username per line in the area above',
    ],
  },
  discord: {
    name: 'Discord', icon: '💬',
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
    winnersCount: 1,
  });
  // Accounts the host put back after the bot filter set them aside.
  const [botKept, setBotKept] = useState<string[]>([]);
  // The wheel is shown on arrival with 8 example accounts, so the visitor
  // sees the tool at once; "Load into wheel & spin" replaces them with the
  // entries kept by the rules and starts the draw.
  const [loaded, setLoaded] = useState<Loaded>({ list: SAMPLE, raw: SAMPLE.length, filtered: SAMPLE.length, sample: true });
  // The slices of the wheel: the entries of the draw being made or last made.
  const [wheelPool, setWheelPool] = useState<Entry[]>(SAMPLE);
  const [winners, setWinners] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const spinningRef = useRef(false);
  const pendingRef = useRef<PendingDraw | null>(null);
  // Audit of the last draw (a stamp the creator can screenshot), and the
  // winners replaced since.
  const [audit, setAudit] = useState<DrawAudit | null>(null);
  const [replacements, setReplacements] = useState<Replacement[]>([]);
  // Accounts disqualified (DM'd, no reply…): out of the following draws,
  // until "Spin again from full list" or a new list.
  const [disqualified, setDisqualified] = useState<string[]>([]);
  const [notice, setNotice] = useState('');
  // Read out by screen readers when a draw ends.
  const [announcement, setAnnouncement] = useState('');
  // Feedback of the announcement-text button.
  const [copied, setCopied] = useState<'ok' | 'error' | null>(null);
  const previewRef = useRef<HTMLDetailsElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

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

  // The entries kept by the rules, and the accounts the bot filter set aside.
  const { filteredEntries, botRemoved } = useMemo(() => {
    let entries = [...parsedEntries];
    const removedByBots: string[] = [];

    if (filters.requiredKeyword.trim()) {
      const kw = filters.requiredKeyword.toLowerCase();
      entries = entries.filter(e =>
        e.comment.toLowerCase().includes(kw) || e.username.toLowerCase().includes(kw)
      );
    }

    if (filters.minTags > 0) {
      entries = entries.filter(e => (e.comment.match(/@\w/g) || []).length >= filters.minTags);
    }

    if (filters.excludeBots) {
      const kept = new Set(botKept);
      const seen = new Set<string>();
      entries = entries.filter(e => {
        const key = keyOf(e.username);
        if (kept.has(key) || !looksLikeBot(e.username)) return true;
        if (!seen.has(key)) { seen.add(key); removedByBots.push(e.username); }
        return false;
      });
    }

    if (filters.storyShareList.trim()) {
      const storyUsers = new Set(
        filters.storyShareList.split('\n')
          .map(l => l.trim().replace(/^@/, '').toLowerCase())
          .filter(Boolean)
      );
      entries = entries.filter(e => storyUsers.has(e.username.toLowerCase()));
    }

    if (filters.removeDuplicates) {
      if (filters.allowMultipleEntries) {
        const countMap = new Map<string, number>();
        entries = entries.filter(e => {
          const key = e.username.toLowerCase();
          const count = countMap.get(key) || 0;
          if (count < filters.maxEntriesPerUser) { countMap.set(key, count + 1); return true; }
          return false;
        });
      } else {
        const seen = new Set<string>();
        entries = entries.filter(e => {
          const key = e.username.toLowerCase();
          if (seen.has(key)) return false;
          seen.add(key); return true;
        });
      }
    }

    // Sort alphabetically for easy review
    entries.sort((a, b) => a.username.localeCompare(b.username));
    return { filteredEntries: entries, botRemoved: removedByBots };
  }, [parsedEntries, filters, botKept]);

  const activeFiltersCount = useMemo(() => {
    let n = 0;
    if (filters.requiredKeyword.trim()) n++;
    if (filters.minTags > 0) n++;
    if (filters.allowMultipleEntries) n++;
    if (filters.storyShareList.trim()) n++;
    return n;
  }, [filters]);

  // ── The draw ──────────────────────────────────────────────────────────────
  // Every draw goes through here: the first one, "Spin again", a disqualified
  // winner's replacement. The wheel gets the entries of the draw and the
  // audit the counts it was really made from.

  const startSpin = (pending: PendingDraw) => {
    pendingRef.current = pending;
    spinningRef.current = true;
    setWheelPool(pending.pool);
    setNotice('');
    setAnnouncement('');
    setCopied(null);
    setIsSpinning(true);
  };

  /** A full draw from `source`, without the accounts in `left`. */
  const drawFrom = (source: Loaded, left: string[]) => {
    if (spinningRef.current) return;
    const out = new Set(left.map(keyOf));
    const pool = source.list.filter(p => !out.has(keyOf(p.pseudo)));
    if (pool.length < 2) {
      setNotice('Fewer than 2 entries are left on the wheel. Use "Spin again from full list" or load a new list.');
      return;
    }
    setWinners([]);
    setReplacements([]);
    startSpin({
      kind: 'full',
      count: filters.winnersCount,
      pool,
      audit: { raw: source.raw, filtered: source.filtered, onWheel: pool.length, left, sample: source.sample },
    });
  };

  // The entries kept by the rules go on the wheel, and the draw starts.
  const loadAndSpin = () => {
    if (spinningRef.current || filteredEntries.length < 2) return;
    const source: Loaded = {
      list: filteredEntries.map(e => ({ pseudo: e.username, weight: 1 })),
      raw: parsedEntries.length,
      filtered: filteredEntries.length,
      sample: false,
    };
    setLoaded(source);
    setDisqualified([]);
    drawFrom(source, []);
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => {
      wheelRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }, 50);
  };

  // The spin button and the wheel's hub: a draw from the list on the wheel,
  // without the accounts disqualified so far (the audit says so).
  const handleDraw = () => drawFrom(loaded, disqualified);

  // "Spin again from full list": the disqualified accounts come back, every
  // entry is on the wheel again, and the audit counts them all.
  const handleRelaunch = () => {
    if (spinningRef.current) return;
    setDisqualified([]);
    drawFrom(loaded, []);
  };

  // Disqualify a winner (typically: DM'd, no reply within X hours). The other
  // winners keep their prize; one replacement is drawn from the entries that
  // are neither a winner nor disqualified.
  const handleDisqualify = (username: string) => {
    if (spinningRef.current) return;
    const slot = winners.findIndex(w => keyOf(w) === keyOf(username));
    if (slot < 0) return;
    const outName = winners[slot];
    const keep = winners.filter((_, i) => i !== slot);
    const nextDisqualified = [...disqualified, outName];
    const out = new Set([...nextDisqualified, ...keep].map(keyOf));
    const pool = loaded.list.filter(p => !out.has(keyOf(p.pseudo)));
    setDisqualified(nextDisqualified);
    if (pool.length === 0) {
      setWinners(keep);
      setNotice(`${at(outName)} is disqualified. No eligible entry is left to replace them.`);
      setAnnouncement(`${at(outName)} disqualified. No eligible entry left.`);
      return;
    }
    startSpin({ kind: 'replace', out: outName, slot, keep, pool });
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
      setWinners(drawn);
      setAudit({ ...pending.audit, at: now });
      setReplacements([]);
      setAnnouncement(`${drawn.length > 1 ? 'Winners' : 'Winner'}: ${drawn.map(at).join(', ')}`);
    } else {
      const next = [...pending.keep];
      next.splice(pending.slot, 0, first);
      setWinners(next);
      setReplacements(r => [...r, { at: now, out: pending.out, in: first, pool: pending.pool.length }]);
      setAnnouncement(`${at(first)} replaces ${at(pending.out)}. ${next.length > 1 ? 'Winners' : 'Winner'}: ${next.map(at).join(', ')}`);
    }
    setConfetti(true);
  }, []);

  // Pair each winner username back to its original parsed comment so the
  // result panel can show what they wrote (lets the host quote it in the
  // announcement post, "@user said 'comment' — and just won!").
  const winnersWithComment = useMemo(() => {
    return winners.map(w => {
      const cleaned = keyOf(w);
      const entry = filteredEntries.find(e => e.username.toLowerCase() === cleaned);
      return { username: w, comment: entry?.comment || '' };
    });
  }, [winners, filteredEntries]);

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
      if (previewRef.current) previewRef.current.open = true;
    }
  }, [announcementText]);

  // Auto-dismiss the copy feedback.
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(null), copied === 'ok' ? 2000 : 6000);
    return () => window.clearTimeout(t);
  }, [copied]);

  const platformGuide = detectedPlatform ? PLATFORM_EXPORT_GUIDE[detectedPlatform] : null;
  const showWheel = loaded.list.length >= 2 && wheelPool.length >= 1;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <ConfettiEffect active={confetti} onComplete={() => setConfetti(false)} />

      {/* STEP 1 — Paste participants */}
      <section className="space-y-4">
        <div>
          <h2 id={id('step1')} className="text-xl font-bold mb-1 text-foreground">1. Add your participants</h2>
          <p id={id('step1-hint')} className="text-sm text-muted-foreground">
            Paste directly from <strong className="text-foreground">Google Sheets</strong>, Excel, Word, or copy-paste comments from any social network
          </p>
          <div className="mt-2">
            <ImportListButton
              onImport={(entries) => setRawInput(entries.map((e) => e.pseudo).join('\n'))}
              label="Import a file"
              title="Import a file (CSV, TXT, Excel)"
              className="ws-tool"
              iconClassName=""
            />
          </div>
        </div>

        <textarea
          id={id('entries')}
          aria-labelledby={id('step1')}
          aria-describedby={id('step1-hint')}
          value={rawInput}
          onChange={e => setRawInput(e.target.value)}
          placeholder={
            'Paste your participant list here...\n\nAccepted formats:\n• Google Sheets / Excel → paste directly (tab-separated, first column = username)\n• @username: comment @friend1 @friend2\n• One username per line\n• Mix of formats — all recognised automatically'
          }
          className="w-full h-48 p-4 rounded-xl border border-border bg-card font-mono text-sm resize-y focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-foreground placeholder:text-muted-foreground/50"
        />

        {rawInput.trim() && (
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              <span className="font-semibold text-primary">{parsedEntries.length}</span> participant{parsedEntries.length !== 1 ? 's' : ''} detected
            </span>
            <button type="button" onClick={() => setRawInput('')} className="text-xs text-muted-foreground hover:text-destructive transition-colors">
              Clear all
            </button>
          </div>
        )}

        {/* URL input — paste a post link to get platform-specific export instructions */}
        <div className="p-4 rounded-xl border border-dashed border-border bg-secondary/10 space-y-3">
          <div>
            <label htmlFor={id('link')} className="block text-sm font-medium text-foreground mb-0.5">
              Or paste the link to your post / live stream
            </label>
            <p id={id('link-hint')} className="text-xs text-muted-foreground mb-2">
              Instagram, TikTok, YouTube, Twitter/X, Facebook, Twitch, Discord…
            </p>
            <input
              id={id('link')}
              aria-describedby={id('link-hint')}
              type="url"
              value={linkInput}
              onChange={e => setLinkInput(e.target.value)}
              placeholder="https://www.instagram.com/p/... or https://www.tiktok.com/@..."
              className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {platformGuide && (
            <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
              <p className="text-sm font-semibold text-foreground mb-2">
                {platformGuide.icon} How to export comments from {platformGuide.name}:
              </p>
              <ol className="space-y-1.5">
                {platformGuide.steps.map((step, i) => (
                  <li key={i} className="text-xs text-muted-foreground flex gap-2">
                    <span className="text-primary font-bold shrink-0">{i + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
              <p className="text-xs text-muted-foreground mt-2 italic">
                Note: Automatic comment fetching from social networks requires official API access. Copy-paste is currently the most reliable method.
              </p>
            </div>
          )}

          {linkInput.trim() && !platformGuide && (
            <p className="text-xs text-muted-foreground">
              Platform not recognised. Copy-paste the comments manually into the area above.
            </p>
          )}
        </div>
      </section>

      {/* STEP 2 — Filters (collapsible, always accessible) */}
      <section className="rounded-xl border border-border overflow-hidden">
        <button
          type="button"
          onClick={() => setShowFilters(v => !v)}
          aria-expanded={showFilters}
          aria-controls={id('filters')}
          className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-secondary/20 transition-colors"
        >
          <div className="flex items-center gap-3">
            <span className="font-bold text-foreground">2. Entry rules &amp; filters</span>
            {activeFiltersCount > 0 ? (
              <span className="text-xs bg-primary text-primary-foreground px-2 py-0.5 rounded-full font-medium">
                {activeFiltersCount} active rule{activeFiltersCount > 1 ? 's' : ''}
              </span>
            ) : (
              <span className="text-sm text-muted-foreground">Optional</span>
            )}
          </div>
          {showFilters
            ? <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
            : <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" aria-hidden="true" />
          }
        </button>

        {showFilters && (
          <div id={id('filters')} className="p-4 border-t border-border">
            <div className="grid sm:grid-cols-2 gap-4">

              <div>
                <label htmlFor={id('keyword')} className="block text-sm font-medium mb-1 text-foreground">Required keyword in comment</label>
                <input
                  id={id('keyword')}
                  aria-describedby={id('keyword-hint')}
                  type="text"
                  value={filters.requiredKeyword}
                  onChange={e => setFilters(f => ({ ...f, requiredKeyword: e.target.value }))}
                  placeholder='e.g. "entered" or "#giveaway"'
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                />
                <p id={id('keyword-hint')} className="text-xs text-muted-foreground mt-1">Only entries containing this word are kept</p>
              </div>

              <div>
                <label htmlFor={id('tags')} className="block text-sm font-medium mb-1 text-foreground">Minimum friends tagged (@mentions)</label>
                <select
                  id={id('tags')}
                  value={filters.minTags}
                  onChange={e => setFilters(f => ({ ...f, minTags: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value={0}>No minimum</option>
                  <option value={1}>At least 1 friend tagged</option>
                  <option value={2}>At least 2 friends tagged</option>
                  <option value={3}>At least 3 friends tagged</option>
                  <option value={5}>At least 5 friends tagged</option>
                </select>
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={filters.removeDuplicates} onChange={e => setFilters(f => ({ ...f, removeDuplicates: e.target.checked }))} className="rounded border-border w-4 h-4 accent-primary" />
                <span className="text-sm text-foreground">Remove duplicate usernames</span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={filters.excludeBots} onChange={e => setFilters(f => ({ ...f, excludeBots: e.target.checked }))} className="rounded border-border w-4 h-4 accent-primary" />
                <span className="text-sm text-foreground">
                  Exclude suspected bot accounts
                  <span className="block text-xs text-muted-foreground">Names ending in 6 or more digits, e.g. user84736251</span>
                </span>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={filters.allowMultipleEntries} onChange={e => setFilters(f => ({ ...f, allowMultipleEntries: e.target.checked }))} className="rounded border-border w-4 h-4 accent-primary" />
                <span className="text-sm text-foreground">Allow multiple entries per user</span>
              </label>

              {filters.allowMultipleEntries && (
                <div>
                  <label htmlFor={id('max')} className="block text-sm font-medium mb-1 text-foreground">Max entries per user</label>
                  <select
                    id={id('max')}
                    value={filters.maxEntriesPerUser}
                    onChange={e => setFilters(f => ({ ...f, maxEntriesPerUser: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm text-foreground outline-none"
                  >
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={5}>5</option>
                    <option value={10}>10</option>
                    <option value={999}>Unlimited</option>
                  </select>
                </div>
              )}

              <div className="sm:col-span-2">
                <label htmlFor={id('story')} className="block text-sm font-medium mb-1 text-foreground">
                  Story share whitelist (optional)
                </label>
                <textarea
                  id={id('story')}
                  aria-describedby={id('story-hint')}
                  value={filters.storyShareList}
                  onChange={e => setFilters(f => ({ ...f, storyShareList: e.target.value }))}
                  placeholder={"Paste usernames of people who shared your story here (one per line).\nLeave empty to skip this filter."}
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-card font-mono text-sm resize-none focus:ring-2 focus:ring-primary focus:border-transparent outline-none text-foreground"
                />
                <p id={id('story-hint')} className="text-xs text-muted-foreground mt-1">Only participants who also appear in this list will be kept.</p>
              </div>

            </div>
          </div>
        )}
      </section>

      {/* STEP 3 — Load & spin */}
      {parsedEntries.length >= 2 && (
        <section className="p-4 rounded-xl bg-card border border-border">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-2xl font-bold text-primary">{filteredEntries.length}</span>
              <span className="text-sm text-muted-foreground ml-2">
                participant{filteredEntries.length !== 1 ? 's' : ''} after filtering
              </span>
              {parsedEntries.length !== filteredEntries.length && (
                <span className="text-xs text-muted-foreground ml-2">
                  ({parsedEntries.length - filteredEntries.length} removed)
                </span>
              )}
              {filteredEntries.length > 0 && filteredEntries.length <= 15 && (
                <p className="text-xs text-muted-foreground mt-1 font-mono">
                  {filteredEntries.map(e => e.username).join(', ')}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2">
                <label htmlFor={id('winners')} className="text-sm text-muted-foreground whitespace-nowrap">Winners:</label>
                <select
                  id={id('winners')}
                  value={filters.winnersCount}
                  onChange={e => setFilters(f => ({ ...f, winnersCount: Number(e.target.value) }))}
                  className="px-2 py-1.5 rounded-lg border border-border bg-card text-sm text-foreground outline-none focus:ring-2 focus:ring-primary"
                >
                  {[1, 2, 3, 4, 5, 10].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <button
                type="button"
                onClick={loadAndSpin}
                disabled={filteredEntries.length < 2 || isSpinning}
                className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 hover:shadow-lg transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                🎰 Load into wheel &amp; spin
              </button>
            </div>
          </div>

          {/* What the bot filter set aside, with a way to put an account back. */}
          {filters.excludeBots && botRemoved.length > 0 && (
            <details className="mt-3 rounded-lg border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
              <summary className="cursor-pointer select-none">
                <span className="font-semibold text-foreground">{botRemoved.length}</span> removed by the bot filter: see who
              </summary>
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Accounts removed by the bot filter">
                {botRemoved.map(name => (
                  <li key={keyOf(name)} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2 py-1">
                    <span className="font-mono text-foreground">{at(name)}</span>
                    <button
                      type="button"
                      onClick={() => setBotKept(k => [...k, keyOf(name)])}
                      aria-label={`Put ${at(name)} back in the draw`}
                      className="underline underline-offset-2 hover:text-foreground"
                    >
                      Put back
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => setFilters(f => ({ ...f, excludeBots: false }))}
                className="mt-2 underline underline-offset-2 hover:text-foreground"
              >
                Keep them all (turn the bot filter off)
              </button>
            </details>
          )}
        </section>
      )}

      {/* Read out by screen readers when a draw ends. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</p>

      {/* WHEEL */}
      {showWheel && (
        <section ref={wheelRef} className="space-y-4">
          <h2 className="text-xl font-bold text-foreground text-center">3. Spin to pick the winner!</h2>
          <p className="text-sm text-muted-foreground text-center">
            {wheelPool.length} {wheelPool.length === 1 ? 'entry' : 'entries'} on the wheel{loaded.sample ? ' (example list)' : ''}
          </p>
          <div className="flex flex-col items-center space-y-4">
            <SpinningWheel
              participants={wheelPool}
              isSpinning={isSpinning}
              onComplete={handleComplete}
              mode="simple"
              winnersCount={1}
              onSpin={handleDraw}
            />
            {notice && !isSpinning && (
              <p role="status" className="max-w-md text-center text-sm text-foreground rounded-lg border border-border bg-secondary/20 px-3 py-2">{notice}</p>
            )}
            {!isSpinning && winners.length === 0 && (
              <DrawButton onDraw={handleDraw} isSpinning={isSpinning} disabled={wheelPool.length < 2} participantCount={wheelPool.length} mode="simple" />
            )}
            {winners.length > 0 && !isSpinning && (
              <div className="w-full max-w-2xl space-y-4">
                {/* Winner cards — username + their comment + per-winner disqualify */}
                <div className="space-y-3">
                  {winnersWithComment.map((w, i) => (
                    <div key={w.username + i} className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-lg">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-mono uppercase tracking-wider text-muted-foreground">
                              {winners.length > 1 ? `Winner #${i + 1}` : 'Winner'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              <ShieldCheck className="w-3 h-3" aria-hidden="true" /> verified random
                            </span>
                          </div>
                          <p className="font-serif text-2xl md:text-3xl text-foreground leading-tight tracking-tight break-all">
                            {at(w.username)}
                          </p>
                          {w.comment && (
                            <p className="mt-2 text-sm text-muted-foreground italic">
                              "{w.comment.length > 220 ? w.comment.slice(0, 217) + '…' : w.comment}"
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDisqualify(w.username)}
                          title="Disqualify this winner and draw one replacement from the remaining entries (the other winners keep their prize)"
                          aria-label={`Disqualify ${at(w.username)} and draw a replacement`}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" /> Disqualify
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Action row — copy announcement + re-spin from scratch */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={copyAnnouncement}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-foreground text-background font-semibold text-sm hover:opacity-90 transition-opacity"
                  >
                    {copied === 'ok' ? <><Check className="w-4 h-4" aria-hidden="true" /> Copied to clipboard</>
                      : copied === 'error' ? <><X className="w-4 h-4" aria-hidden="true" /> Couldn't copy: select the text below</>
                      : <><Copy className="w-4 h-4" aria-hidden="true" /> Copy announcement post</>}
                  </button>
                  <button
                    type="button"
                    onClick={handleRelaunch}
                    title="Every entry goes back on the wheel, disqualified accounts included, for a new draw"
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-border bg-card text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" /> Spin again from full list
                  </button>
                </div>
                <p className="sr-only" aria-live="polite">{copied === 'ok' ? 'Announcement copied to the clipboard.' : copied === 'error' ? 'The browser blocked the clipboard. The announcement text is shown below: select it and copy it by hand.' : ''}</p>

                {/* Pre-baked announcement preview — collapsible */}
                <details ref={previewRef} className="rounded-xl border border-border bg-card overflow-hidden group">
                  <summary className="cursor-pointer list-none px-4 py-3 flex items-center justify-between text-sm font-medium text-foreground hover:bg-muted/30 transition-colors">
                    <span>Preview the announcement text</span>
                    <ChevronDown className="w-4 h-4 text-muted-foreground group-open:rotate-180 transition-transform" aria-hidden="true" />
                  </summary>
                  <pre className="px-4 pb-4 pt-1 text-xs text-muted-foreground whitespace-pre-wrap font-mono leading-relaxed border-t border-border bg-secondary/20">{announcementText}</pre>
                </details>

                {/* Audit footer — timestamp + the counts the draws were made from + RNG verification hint */}
                {audit && (
                  <div className="rounded-xl border border-dashed border-border bg-secondary/10 px-4 py-3 text-xs text-muted-foreground space-y-1 font-mono">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span><span className="text-foreground">Drawn at</span> {audit.at.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</span>
                      <span className="opacity-50">·</span>
                      <span>
                        <span className="text-foreground">{audit.onWheel}</span> entries on the wheel
                        {audit.sample ? <> (example list)</> : audit.raw !== audit.filtered && (
                          <> ({audit.raw} raw, {audit.raw - audit.filtered} filtered out)</>
                        )}
                      </span>
                      {audit.left.length > 0 && (
                        <>
                          <span className="opacity-50">·</span>
                          <span><span className="text-foreground">{audit.left.length}</span> disqualified before this draw, left out: {audit.left.map(at).join(', ')}</span>
                        </>
                      )}
                    </div>
                    {replacements.map((r, i) => (
                      <div key={`${r.out}-${i}`}>
                        <span className="text-foreground">Replaced at</span> {r.at.toLocaleTimeString(undefined, { timeStyle: 'short' })}: {at(r.out)} disqualified → {at(r.in)} drawn from <span className="text-foreground">{r.pool}</span> remaining {r.pool === 1 ? 'entry' : 'entries'} (other winners and disqualified accounts left out)
                      </div>
                    ))}
                    <div className="opacity-75">
                      RNG: <code>window.crypto.getRandomValues()</code> — open DevTools → Network during the next spin, you'll see zero outgoing requests for the draw itself.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      )}

    </div>
  );
};

const SocialGiveawayIsland = () => (
  <LanguageProvider>
    <SocialGiveawayInner />
  </LanguageProvider>
);

export default SocialGiveawayIsland;
