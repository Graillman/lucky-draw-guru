// The giveaway pages' list (SEOPageIsland on /twitter-giveaway-picker… and
// /tirage-au-sort-instagram): what a paste brought, read by lib/giveawayEntries
// (the giveaway hub's engine), the host's entry rules, and the line under the
// list that says what came in and why some of it is not on the wheel:
//
//   30 comments → 24 on the wheel
//   3 duplicates merged · 2 suspected bots · 1 from @giftshop_fr, the account that posted
//   See who was set aside (3) · Undo
//
// The list box keeps the list (one entry per line, kept on the device); the
// paste behind it is kept in memory while the page is open, so changing a rule
// rebuilds the list from it. Names typed or removed by hand afterwards stay as
// the host left them, and the line counts them.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronDown, RotateCcw, X } from "lucide-react";
import type { ParticipantEntry } from "@/components/ParticipantInput";
import {
  accountKey, applyEntryRules, listOfEntries, readGiveawayPaste, NO_REMOVAL,
  type GwPlatform, type GwRemoved, type GwSource,
} from "@/lib/giveawayEntries";
import { giveawayWords, GW_PRESET, type GwPresetKey, type GwUnit } from "@/i18n/giveawayWords";

/** The counts of the paste a draw was made from, for its stamp. */
export interface GwFunnel {
  unit: GwUnit;
  comments: number;
  removed: GwRemoved;
  keyword: string;
  minTags: number;
  perPerson: number;
  host: string | null;
  excluded: number;
  byHand: number;
  own: number;
  onWheel: number;
  entries: number;
}

interface Src {
  source: GwSource;
  /** Names that are not from the paste: in the box before it, or typed since. */
  own: ParticipantEntry[];
  /** Accounts of the paste the host removed by hand. */
  handOut: string[];
  /** The list and the paste before this paste (Undo). */
  prev: { list: ParticipantEntry[]; src: Src | null };
  asPasted: string;
}

const PER_PERSON = [1, 2, 3, 5, 10, 999] as const;
const keysOf = (list: ParticipantEntry[]) => list.map((p) => accountKey(p.pseudo));
const sameSet = (a: string[], b: string[]) => a.length === b.length && [...a].sort().join("\n") === [...b].sort().join("\n");

export function useGiveawayEntries(o: {
  enabled: boolean;
  slug: string;
  lang: string;
  /** The list in the box. */
  list: ParticipantEntry[];
  /** The box shows the example names. */
  isExample: boolean;
  /** Writes the list (the page's own setter: it does not come back through onManualChange). */
  write: (list: ParticipantEntry[]) => void;
  /** Keys of the accounts under Exclude. */
  excluded: Set<string>;
  busy: boolean;
}) {
  const w = giveawayWords(o.lang);
  const preset = GW_PRESET[o.slug] ?? { key: "sweepstakes" as GwPresetKey, bots: false };
  const [src, setSrc] = useState<Src | null>(null);
  const [link, setLink] = useState<GwPlatform | "other" | null>(null);
  const [keyword, setKeyword] = useState("");
  const [minTags, setMinTags] = useState(0);
  const [perPerson, setPerPerson] = useState(1);
  const [excludeBots, setExcludeBots] = useState(preset.bots);
  const [botKept, setBotKept] = useState<string[]>([]);
  const [onlyList, setOnlyList] = useState("");
  const [keepHost, setKeepHost] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  // After a paste (or a link), its line is brought into view in the panel: on a
  // short window the list leaves it at the panel's edge, with Undo out of sight.
  const [shownSeq, setShownSeq] = useState(0);
  const noteRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (shownSeq === 0) return;
    const id = window.requestAnimationFrame(() => {
      const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      noteRef.current?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [shownSeq]);
  useEffect(() => {
    try { setRulesOpen(localStorage.getItem("rwp:gw-rules-open") === "1"); } catch { /* private mode */ }
  }, []);
  const toggleRules = () => setRulesOpen((v) => {
    try { localStorage.setItem("rwp:gw-rules-open", v ? "0" : "1"); } catch { /* private mode */ }
    return !v;
  });

  // The paste through the rules: the list it gives, and what each rule set aside.
  const hasText = !!src?.source.hasText;
  const ruled = useMemo(() => (src ? applyEntryRules(src.source.entries, {
    keyword: hasText ? keyword : "",
    minTags: hasText ? minTags : 0,
    excludeBots,
    botKept,
    onlyList,
    removeDuplicates: true,
    maxPerPerson: perPerson,
    host: src.source.host,
    keepHost,
  }) : null), [src, hasText, keyword, minTags, excludeBots, botKept, onlyList, perPerson, keepHost]);
  const pasted = useMemo(() => {
    if (!src || !ruled) return [];
    const own = new Set(keysOf(src.own));
    const out = new Set(src.handOut);
    return listOfEntries(ruled.kept).filter((p) => !own.has(accountKey(p.pseudo)) && !out.has(accountKey(p.pseudo)));
  }, [src, ruled]);
  const out = useMemo(() => (src ? [...src.own, ...pasted] : []), [src, pasted]);
  const outKey = out.map((p) => `${p.pseudo}\u0000${p.weight}`).join("\n");

  // The list follows the paste and the rules (not while a draw runs: the next change brings it up to date).
  const written = useRef<string[]>([]);
  const writtenKey = useRef("");
  const writeRef = useRef(o.write);
  writeRef.current = o.write;
  useEffect(() => {
    if (!src || o.busy || outKey === writtenKey.current) return;
    writtenKey.current = outKey;
    written.current = keysOf(out);
    writeRef.current(out);
  }, [src, outKey, o.busy]); // eslint-disable-line react-hooks/exhaustive-deps

  /** A paste read by lib/giveawayEntries, or comments brought by the Instagram bookmark, or a file. */
  const take = useCallback((source: GwSource, base: string[], asPasted: string) => {
    setLink(null);
    setShownSeq((n) => n + 1);
    const listNow = o.isExample ? [] : o.list;
    setSrc((cur) => {
      // Another copy of the same page, pasted after what the box holds (untouched since):
      // what is new joins the paste ("X shows a long list a part at a time").
      if (cur && base.length > 0 && cur.source.kind === source.kind && sameSet(base.map(accountKey), written.current)) {
        const key = (e: { username: string; comment: string }) => `${e.username.toLowerCase()}\n${e.comment}`;
        const known = new Set(cur.source.entries.map(key));
        const more = source.kind === "lines" ? source.entries : source.entries.filter((e) => !known.has(key(e)));
        return {
          ...cur,
          source: { ...cur.source, entries: [...cur.source.entries, ...more], host: cur.source.host ?? source.host, hasText: cur.source.hasText || source.hasText },
          asPasted: cur.asPasted && asPasted ? `${cur.asPasted}\n${asPasted}` : "",
        };
      }
      const kept = new Set(base.map(accountKey));
      return {
        source,
        own: listNow.filter((p) => kept.has(accountKey(p.pseudo))),
        handOut: [],
        prev: { list: o.isExample ? o.list : listNow, src: cur },
        asPasted,
      };
    });
    setBotKept([]);
    setKeepHost(false);
  }, [o.isExample, o.list]);

  const onSmartPaste = useCallback((raw: string, base: string[]): boolean => {
    if (!o.enabled || o.busy) return false;
    const r = readGiveawayPaste(raw, { splitCommas: true });
    if (!r) return false;
    if ("link" in r) {
      setLink(r.link);
      setShownSeq((n) => n + 1);
      return true;
    }
    // (the bookmark's data is not text anyone would keep)
    take(r.source, base, /^\s*\{/.test(raw) ? "" : raw);
    return true;
  }, [o.enabled, o.busy, take]);

  /**
   * The box changed by hand (typing, Clear, Shuffle…): names added are the
   * host's own, names removed are counted; an empty box ends the paste.
   */
  const onManualChange = useCallback((next: ParticipantEntry[]) => {
    if (!src) return;
    const nextKeys = keysOf(next);
    if (next.length === 0) { setSrc(null); return; }
    if (sameSet(nextKeys, written.current)) return;
    const was = new Set(written.current);
    const now = new Set(nextKeys);
    const pastedKeys = new Set(pasted.map((p) => accountKey(p.pseudo)));
    const added = next.filter((p) => !was.has(accountKey(p.pseudo)));
    const gone = written.current.filter((k) => !now.has(k));
    const own = [...src.own.filter((p) => now.has(accountKey(p.pseudo))), ...added];
    const handOut = [...src.handOut, ...gone.filter((k) => pastedKeys.has(k))];
    // The box keeps what the host typed, in their order: the list the paste and
    // the rules would now give is marked as written, so it is not written over
    // the box (a name typed at the end would jump to the top under the cursor).
    const ownKeys = new Set(own.map((p) => accountKey(p.pseudo)));
    const outKeys = new Set(handOut);
    const would = [...own, ...pasted.filter((p) => !ownKeys.has(accountKey(p.pseudo)) && !outKeys.has(accountKey(p.pseudo)))];
    written.current = nextKeys;
    writtenKey.current = would.map((p) => `${p.pseudo}\u0000${p.weight}`).join("\n");
    setSrc({ ...src, own, handOut });
  }, [src, pasted]);

  const undo = () => {
    if (!src || o.busy) return;
    const { prev } = src;
    setSrc(prev.src);
    if (prev.src) {
      // (the earlier paste writes its own list again)
      writtenKey.current = "";
    } else {
      written.current = [];
      writtenKey.current = "";
      o.write(prev.list);
    }
  };
  const keepAsPasted = () => {
    if (!src || o.busy) return;
    const lines = [...new Set(src.asPasted.split(/\r?\n/).map((l) => l.trim()).filter(Boolean))];
    setSrc(null);
    o.write(lines.map((pseudo) => ({ pseudo, weight: 1 })));
  };

  // ── What came in, and why some of it is not on the wheel ──
  const unit: GwUnit = !src ? "names" : src.source.hasText ? "comments" : src.source.kind === "page" ? "accounts" : "names";
  const removed = ruled?.removed ?? NO_REMOVAL;
  const excludedAcc = pasted.filter((p) => o.excluded.has(accountKey(p.pseudo)));
  const weightOf = (l: ParticipantEntry[]) => l.reduce((t, p) => t + p.weight, 0);
  const funnel: GwFunnel | null = src ? {
    unit,
    comments: src.source.entries.length,
    removed,
    keyword: hasText ? keyword.trim() : "",
    minTags: hasText ? minTags : 0,
    perPerson,
    host: src.source.host,
    excluded: perPerson > 1 ? weightOf(excludedAcc) : excludedAcc.length,
    byHand: src.handOut.length,
    own: src.own.length,
    onWheel: pasted.length - excludedAcc.length,
    entries: weightOf(pasted) - weightOf(excludedAcc),
  } : null;
  const hostName = src?.source.host ? `@${src.source.host}` : "";
  const reasons = funnel ? funnelReasons(funnel, w, hostName) : [];
  const botNames = ruled?.botNames ?? [];
  const setAside = botNames.length + (removed.host > 0 ? 1 : 0);

  const funnelBox: ReactNode = src && funnel ? (
    <div className="gwp-funnel" role="status" aria-live="polite" ref={noteRef}>
      <p className="gwp-funnel-line">
        <span>{w.unit(unit, funnel.comments)}</span>
        <span aria-hidden="true"> → </span>
        <span className="sr-only">: </span>
        <b>{perPerson > 1 ? w.entriesFor(funnel.entries, funnel.onWheel) : w.onWheel(funnel.onWheel)}</b>
        {funnel.own > 0 && <span className="gwp-funnel-own"> {w.plusOwn(funnel.own)}</span>}
      </p>
      {reasons.length > 0 && <p className="gwp-funnel-why">{reasons.join(" · ")}</p>}
      <div className="gwp-funnel-acts">
        {setAside > 0 && (
          <details className="gwp-aside">
            <summary>{w.seeWho(setAside)}</summary>
            <ul aria-label={w.setAsideList}>
              {removed.host > 0 && (
                <li>
                  <span className="gwp-aside-name">{hostName}</span>
                  <span className="gwp-aside-why">{w.hostRole}</span>
                  <button type="button" disabled={o.busy} onClick={() => setKeepHost(true)} aria-label={w.putBackName(hostName)}>{w.putBack}</button>
                </li>
              )}
              {botNames.map((name) => (
                <li key={accountKey(name)}>
                  <span className="gwp-aside-name">{name}</span>
                  <span className="gwp-aside-why">{w.likelyBot}</span>
                  <button type="button" disabled={o.busy} onClick={() => setBotKept((k) => [...k, accountKey(name)])} aria-label={w.putBackName(name)}>{w.putBack}</button>
                </li>
              ))}
            </ul>
            {botNames.length > 1 && (
              <button type="button" className="gwp-aside-all" disabled={o.busy} onClick={() => setExcludeBots(false)}>{w.keepBots}</button>
            )}
          </details>
        )}
        <button type="button" className="gwp-undo" disabled={o.busy} onClick={undo} title={w.undoTitle}>
          <RotateCcw aria-hidden="true" />
          {w.undo}
        </button>
        {src.asPasted && src.source.kind !== "lines" && (
          <button type="button" className="gwp-quiet" disabled={o.busy} onClick={keepAsPasted}>{w.asPasted}</button>
        )}
      </div>
    </div>
  ) : null;

  const linkNote: ReactNode = link ? (
    <div className="gwp-link" role="status" ref={noteRef}>
      <p><b>{w.linkTitle}</b> {w.linkText}</p>
      <p>{w.linkHow[link === "other" ? (preset.key === "sweepstakes" ? "sweepstakes" : "other") : link]}</p>
      <button type="button" className="gwp-link-close" onClick={() => setLink(null)} aria-label={w.close} title={w.close}>
        <X aria-hidden="true" />
      </button>
    </div>
  ) : null;

  // ── The entry rules: folded in the options, with a mark when one is on ──
  const active = (hasText && keyword.trim() ? 1 : 0) + (hasText && minTags > 0 ? 1 : 0) + (perPerson > 1 ? 1 : 0) + (onlyList.trim() ? 1 : 0) + (excludeBots !== preset.bots ? 1 : 0);
  const rulesRows: ReactNode = src ? (
    <>
      <button type="button" className="opt-row gwp-rules-toggle" aria-expanded={rulesOpen} aria-controls={`gwp-rules-${o.slug}`} onClick={toggleRules}>
        <span className="opt-label">{w.rules}</span>
        <span className="gwp-rules-mark">
          <span className={`gwp-badge${active > 0 ? " is-on" : ""}`}>{active > 0 ? w.rulesOn(active) : w.rulesOptional}</span>
          <ChevronDown aria-hidden="true" />
        </span>
      </button>
      {rulesOpen && (
        <div id={`gwp-rules-${o.slug}`} className="gwp-rules">
          {hasText && (
            <>
              <div className="opt-row">
                <span className="opt-label" id={`gwp-tags-${o.slug}`} title={w.tagsTitle}>{w.tags}</span>
                <div className="stepper" role="group" aria-labelledby={`gwp-tags-${o.slug}`}>
                  <button type="button" onClick={() => setMinTags(Math.max(0, minTags - 1))} disabled={minTags <= 0} aria-label="−1">−</button>
                  <output className="stepper-value" aria-live="polite">{minTags}</output>
                  <button type="button" onClick={() => setMinTags(Math.min(5, minTags + 1))} disabled={minTags >= 5} aria-label="+1">+</button>
                </div>
              </div>
              <div className="opt-row">
                <label htmlFor={`gwp-word-${o.slug}`} className="opt-label" title={w.wordTitle}>{w.word}</label>
                <input id={`gwp-word-${o.slug}`} value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder={w.wordPlaceholder} maxLength={40} className="opt-input" />
              </div>
            </>
          )}
          <div className="opt-row">
            <label htmlFor={`gwp-per-${o.slug}`} className="opt-label" title={w.perPersonTitle}>{w.perPerson}</label>
            <select id={`gwp-per-${o.slug}`} value={perPerson} onChange={(e) => setPerPerson(Number(e.target.value))} className="opt-input gwp-select">
              {PER_PERSON.map((n) => <option key={n} value={n}>{n === 999 ? w.everyComment : n}</option>)}
            </select>
          </div>
          <label className="opt-row gwp-switch-row">
            <span className="opt-label">
              {w.botsRule}
              <small>{w.botsRuleHint}</small>
            </span>
            <input type="checkbox" className="switch" checked={excludeBots} onChange={(e) => setExcludeBots(e.target.checked)} />
          </label>
          <div className="opt-row gwp-only">
            <label htmlFor={`gwp-only-${o.slug}`} className="opt-label">{w.onlyList}</label>
            <textarea id={`gwp-only-${o.slug}`} value={onlyList} onChange={(e) => setOnlyList(e.target.value)} placeholder={w.onlyListPh} rows={2} spellCheck={false} className="opt-input gwp-only-field" aria-describedby={`gwp-only-hint-${o.slug}`} />
            <p id={`gwp-only-hint-${o.slug}`} className="gwp-hint">{w.onlyListHint}</p>
          </div>
        </div>
      )}
    </>
  ) : null;

  /** What a quoted winner wrote: the first kept comment of each account. */
  const comments = useMemo(() => {
    const m: Record<string, string> = {};
    for (const e of ruled?.kept ?? []) {
      const k = accountKey(e.username);
      if (!(k in m) && e.comment) m[k] = e.comment;
    }
    return m;
  }, [ruled]);

  return {
    onSmartPaste,
    take,
    onManualChange,
    /** The paste and its rules made the list: every comment may count, the wheel weighs them. */
    weighted: !!src && perPerson > 1,
    funnel,
    comments,
    funnelBox,
    linkNote,
    rulesRows,
    hasSource: !!src,
  };
}

/** Why some of the paste is not on the wheel, in words, the most frequent reasons first. */
export function funnelReasons(f: GwFunnel, w: ReturnType<typeof giveawayWords>, hostName: string): string[] {
  const r = f.removed;
  return [
    r.dupes > 0 && (f.perPerson > 1 ? w.overLimit(r.dupes) : w.dupes(r.dupes)),
    r.tags > 0 && (f.minTags === 1 ? w.untagged(r.tags) : w.fewTags(r.tags, f.minTags)),
    r.keyword > 0 && w.noWord(r.keyword, f.keyword),
    r.bots > 0 && w.bots(r.bots),
    r.story > 0 && w.notListed(r.story),
    r.host > 0 && w.host(r.host, hostName || "@?"),
    f.excluded > 0 && w.excluded(f.excluded),
    f.byHand > 0 && w.byHand(f.byHand),
  ].filter((x): x is string => typeof x === "string");
}
