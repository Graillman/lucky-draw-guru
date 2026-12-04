import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Copy, Check, Link2, Upload, Trash2, Minus, Plus } from "lucide-react";
import {
  cryptoRng, parseNames, countDuplicates, withoutDuplicates, shuffled, teamSizes, dealTeams,
  checkNumbers, drawNumbers, encodeResult, decodeResult, resultCodeFromHash, resultAsText,
  RESULT_PARAM, LIST_MAX, NUMBERS_MAX,
  type SharedResult, type TeamsBy, type NumbersError,
} from "@/lib/groupDraw";
import { readListFile } from "@/lib/importList";

/**
 * Three draws that are not a wheel, one per page:
 *  - "teams": a list of names dealt into teams of equal size;
 *  - "order": a list of names in a random order of passage;
 *  - "numbers": whole numbers between two bounds.
 * The result is drawn first (lib/groupDraw.ts, Web Crypto), then shown name
 * by name: the animation reveals it, it does not decide it.
 *
 * The list is kept in this browser and follows the visitor from one of these
 * tools to the other. A result can be copied as text or as a link that holds
 * the result itself after the # sign.
 */
export type DrawTool = "teams" | "order" | "numbers";

interface Ui {
  names: string; count: (n: number) => string; placeholder: string; tooMany: string;
  importFile: string; dedupe: (n: number) => string; clear: string;
  byCount: string; bySize: string; settings: string; fewer: string; more: string;
  captains: string; team: (i: number) => string; captain: string;
  teamsSummary: (n: number, sizes: number[]) => string;
  orderSummary: (n: number) => string;
  numbersSummary: (count: number, min: number, max: number, unique: boolean) => string;
  launch: Record<DrawTool, string>; again: Record<DrawTool, string>;
  from: string; to: string; howMany: string; unique: string; sort: string;
  presets: string; span: (lo: number, hi: number) => string;
  errors: Record<NumbersError, string>;
  needTwo: string;
  copy: string; copied: string; link: string; linkCopied: string; linkTooLong: string; print: string;
  drawnAt: (d: string) => string; shared: string; ownDraw: string;
  orderHint: string; privacy: string; colon: string; locale: string;
  importFailed: string;
  examples: string[];
}

const UI: Record<string, Ui> = {
  en: {
    names: "Your names", count: (n) => `${n} ${n === 1 ? "name" : "names"}`, placeholder: "One name per line", tooMany: `The list stops at ${LIST_MAX} names.`,
    importFile: "Import", dedupe: (n) => `Remove ${n} ${n === 1 ? "duplicate" : "duplicates"}`, clear: "Clear",
    byCount: "Number of teams", bySize: "People per team", settings: "How to split the group", fewer: "One fewer", more: "One more",
    captains: "Name a captain for each team", team: (i) => `Team ${i + 1}`, captain: "captain",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} names · ${sizes.length} ${sizes.length === 1 ? "team" : "teams"} ${even ? `of ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "name" : "names"} to put in order`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "number" : "numbers"} between ${min} and ${max}${unique && count > 1 ? ", no repeats" : ""}`,
    launch: { teams: "Make the teams", order: "Shuffle the list", numbers: "Draw the numbers" },
    again: { teams: "Make new teams", order: "Shuffle again", numbers: "Draw again" },
    from: "From", to: "To", howMany: "How many", unique: "No repeats", sort: "Sort from lowest to highest",
    presets: "Common ranges", span: (lo, hi) => `${lo} to ${hi}`,
    errors: {
      range: "Enter two whole numbers, the first one lower than the second.",
      count: `Between 1 and ${NUMBERS_MAX} numbers per draw.`,
      unique: "This range does not hold enough numbers for a draw with no repeats.",
    },
    needTwo: "Add at least 2 names.",
    copy: "Copy", copied: "Copied", link: "Copy link", linkCopied: "Link copied", linkTooLong: "Too long for a link: copy the text instead.", print: "Print",
    drawnAt: (d) => `Drawn on ${d}`, shared: "Result opened from a link", ownDraw: "Make my own draw",
    orderHint: "The list as you typed it. Shuffle it to get the order of passage.",
    privacy: "Your names stay in this browser: nothing is sent.", colon: ": ", locale: "en",
    importFailed: "This file could not be read. Try a .txt, .csv or .xlsx file.",
    examples: ["Olivia", "Liam", "Emma", "Noah", "Ava", "Elijah", "Mia", "Lucas", "Sofia", "Mateo", "Zoe", "Leo"],
  },
  fr: {
    names: "Vos noms", count: (n) => `${n} ${n === 1 ? "nom" : "noms"}`, placeholder: "Un nom par ligne", tooMany: `La liste s'arrête à ${LIST_MAX} noms.`,
    importFile: "Importer", dedupe: (n) => `Retirer ${n} ${n === 1 ? "doublon" : "doublons"}`, clear: "Effacer",
    byCount: "Nombre d'équipes", bySize: "Personnes par équipe", settings: "Façon de répartir le groupe", fewer: "Un de moins", more: "Un de plus",
    captains: "Désigner un capitaine par équipe", team: (i) => `Équipe ${i + 1}`, captain: "capitaine",
    teamsSummary: (n, sizes) => {
      const even = sizes.every((s) => s === sizes[0]);
      return `${n} noms · ${sizes.length} ${sizes.length === 1 ? "équipe" : "équipes"} ${even ? `de ${sizes[0]}` : `(${sizes.join(", ")})`}`;
    },
    orderSummary: (n) => `${n} ${n === 1 ? "nom" : "noms"} à mettre dans l'ordre`,
    numbersSummary: (count, min, max, unique) => `${count} ${count === 1 ? "nombre" : "nombres"} entre ${min} et ${max}${unique && count > 1 ? ", sans doublon" : ""}`,
    launch: { teams: "Former les équipes", order: "Tirer l'ordre de passage", numbers: "Tirer les nombres" },
    again: { teams: "Refaire les équipes", order: "Tirer un nouvel ordre", numbers: "Tirer à nouveau" },
    from: "De", to: "À", howMany: "Combien", unique: "Sans doublon", sort: "Trier du plus petit au plus grand",
    presets: "Intervalles courants", span: (lo, hi) => `${lo} à ${hi}`,
    errors: {
      range: "Indiquez deux nombres entiers, le premier plus petit que le second.",
      count: `Entre 1 et ${NUMBERS_MAX} nombres par tirage.`,
      unique: "Cet intervalle ne contient pas assez de nombres pour un tirage sans doublon.",
    },
    needTwo: "Ajoutez au moins 2 noms.",
    copy: "Copier", copied: "Copié", link: "Copier le lien", linkCopied: "Lien copié", linkTooLong: "Liste trop longue pour un lien : copiez le texte.", print: "Imprimer",
    drawnAt: (d) => `Tirage du ${d}`, shared: "Résultat reçu par lien", ownDraw: "Faire mon tirage",
    orderHint: "La liste telle que vous l'avez saisie. Lancez le tirage pour obtenir l'ordre de passage.",
    privacy: "Vos noms restent dans ce navigateur : rien n'est envoyé.", colon: " : ", locale: "fr",
    importFailed: "Ce fichier n'a pas pu être lu. Essayez un fichier .txt, .csv ou .xlsx.",
    examples: ["Léa", "Hugo", "Inès", "Noah", "Chloé", "Louis", "Jade", "Adam", "Manon", "Lucas", "Zoé", "Nathan"],
  },
};

// The colours of the wheel, in turn; `ink` says which ones need dark text.
const PALETTE: { bg: string; ink: boolean }[] = [
  { bg: "var(--rose)", ink: false },
  { bg: "var(--sky)", ink: false },
  { bg: "var(--amber)", ink: true },
  { bg: "var(--emerald)", ink: false },
  { bg: "var(--violet)", ink: false },
  { bg: "var(--amber-2)", ink: true },
];
const tint = (i: number) => PALETTE[i % PALETTE.length];

/** Ranges one tap away: a die, a short list, a hundred, a thousand. */
const PRESETS: [number, number][] = [[1, 6], [1, 10], [1, 100], [1, 1000]];

const LIST_KEY = "rwp:list:draw-tools";
const PREFS_KEY = "rwp:prefs:draw-tools";
const REVEAL_MS = 2400;
/** Before the draw, a team shows at most this many empty places. */
const PREVIEW_ROWS = 6;
const STEP_MS = 70;

const clampInt = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(v) || lo));
const toInt = (s: string): number => (/^\s*-?\d+\s*$/.test(s) ? Number(s) : NaN);

interface Prefs { by?: TeamsBy; value?: number; captains?: boolean; min?: string; max?: string; count?: string; unique?: boolean; sort?: boolean }

function readPrefs(): Prefs {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(PREFS_KEY) || "{}");
    return data && typeof data === "object" ? (data as Prefs) : {};
  } catch { return {}; }
}

const DrawToolsIsland = ({ tool, lang = "en" }: { tool: DrawTool; lang?: string }) => {
  const ui = UI[lang] ?? UI.en;
  const [text, setText] = useState(() => ui.examples.join("\n"));
  const [by, setBy] = useState<TeamsBy>("count");
  const [value, setValue] = useState(tool === "teams" ? 3 : 2);
  const [captains, setCaptains] = useState(false);
  const [minText, setMinText] = useState("1");
  const [maxText, setMaxText] = useState("100");
  const [countText, setCountText] = useState("5");
  const [unique, setUnique] = useState(true);
  const [sort, setSort] = useState(false);
  const [result, setResult] = useState<SharedResult | null>(null);
  const [fromLink, setFromLink] = useState(false);
  const [run, setRun] = useState(0);
  const [flash, setFlash] = useState<"" | "copy" | "link" | "long">("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const rng = useMemo(() => (typeof crypto !== "undefined" ? cryptoRng() : null), []);

  const names = useMemo(() => parseNames(text), [text]);
  const duplicates = useMemo(() => countDuplicates(names), [names]);
  const sizes = useMemo(() => teamSizes(names.length, by, value), [names.length, by, value]);
  const ask = useMemo(() => ({ min: toInt(minText), max: toInt(maxText), count: toInt(countText), unique }), [minText, maxText, countText, unique]);
  const numbersError = tool === "numbers" ? checkNumbers(ask) : null;

  // A result carried by the address (after "#r="): shown as it is, with its names in the list.
  const showLinked = useCallback((): boolean => {
    const code = resultCodeFromHash(window.location.hash);
    const shared = code ? decodeResult(code) : null;
    if (!shared || shared.tool !== tool) return false;
    setResult(shared);
    setFromLink(true);
    setRun((n) => n + 1);
    if (shared.tool === "teams") { setText(shared.teams.flat().join("\n")); setCaptains(shared.captains); setBy("count"); setValue(shared.teams.length); }
    if (shared.tool === "order") setText(shared.order.join("\n"));
    if (shared.tool === "numbers") { setMinText(String(shared.min)); setMaxText(String(shared.max)); setCountText(String(shared.numbers.length)); }
    return true;
  }, [tool]);

  // After the first paint: the visitor's settings, then a linked result, else their own list.
  useEffect(() => {
    const prefs = readPrefs();
    if (prefs.by === "count" || prefs.by === "size") setBy(prefs.by);
    if (typeof prefs.value === "number") setValue(clampInt(prefs.value, 2, LIST_MAX));
    if (typeof prefs.captains === "boolean") setCaptains(prefs.captains);
    if (typeof prefs.min === "string") setMinText(prefs.min);
    if (typeof prefs.max === "string") setMaxText(prefs.max);
    if (typeof prefs.count === "string") setCountText(prefs.count);
    if (typeof prefs.unique === "boolean") setUnique(prefs.unique);
    if (typeof prefs.sort === "boolean") setSort(prefs.sort);
    if (!showLinked()) {
      try {
        const saved = localStorage.getItem(LIST_KEY);
        if (saved !== null && parseNames(saved).length > 0) setText(saved);
      } catch { /* private mode */ }
    }
    setReady(true);
    // another result link opened in the same tab
    const onHash = () => { showLinked(); };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [showLinked]);

  // The list and the settings are kept in this browser (never while showing someone else's result).
  useEffect(() => {
    if (!ready || fromLink) return;
    try {
      const prefs: Prefs = { by, value, captains, min: minText, max: maxText, count: countText, unique, sort };
      localStorage.setItem(LIST_KEY, text);
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch { /* private mode */ }
  }, [ready, fromLink, text, by, value, captains, minText, maxText, countText, unique, sort]);

  useEffect(() => {
    if (!flash) return;
    const id = window.setTimeout(() => setFlash(""), 2200);
    return () => window.clearTimeout(id);
  }, [flash]);

  const leaveLink = useCallback(() => {
    if (!fromLink) return;
    setFromLink(false);
    try { window.history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
  }, [fromLink]);

  const canDraw = tool === "numbers" ? numbersError === null : names.length >= 2;

  const draw = useCallback(() => {
    if (!rng || !canDraw) return;
    leaveLink();
    const at = Date.now();
    if (tool === "teams") setResult({ tool, at, teams: dealTeams(names, sizes, rng), captains });
    else if (tool === "order") setResult({ tool, at, order: shuffled(names, rng) });
    else {
      const numbers = drawNumbers(ask, rng);
      if (sort) numbers.sort((a, b) => a - b);
      setResult({ tool, at, numbers, min: ask.min, max: ask.max });
    }
    setRun((n) => n + 1);
    setFlash("");
    // on a phone the result is above the button that asked for it
    window.requestAnimationFrame(() => {
      const el = stageRef.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }, [rng, canDraw, leaveLink, tool, names, sizes, captains, ask, sort]);

  // A setting or the list changed: the result on screen no longer matches it.
  const stale = useCallback(() => { if (!fromLink) setResult(null); }, [fromLink]);

  const copyText = useCallback(async () => {
    if (!result) return;
    try { await navigator.clipboard.writeText(resultAsText(result, ui.team, ui.colon)); setFlash("copy"); } catch { /* clipboard refused */ }
  }, [result, ui]);

  const copyLink = useCallback(async () => {
    if (!result) return;
    const code = encodeResult(result);
    if (!code) { setFlash("long"); return; }
    const url = `${window.location.origin}${window.location.pathname}#${RESULT_PARAM}=${code}`;
    try { await navigator.clipboard.writeText(url); setFlash("link"); } catch { /* clipboard refused */ }
  }, [result]);

  const onFile = useCallback(async (file: File | undefined) => {
    if (!file) return;
    try {
      const entries = await readListFile(file);
      const list = entries.map((e) => e.pseudo).filter(Boolean);
      if (list.length === 0) { setNotice(ui.importFailed); return; }
      leaveLink();
      setText(list.slice(0, LIST_MAX).join("\n"));
      setResult(null);
      setNotice(list.length > LIST_MAX ? ui.tooMany : "");
    } catch {
      setNotice(ui.importFailed);
    }
  }, [leaveLink, ui]);

  const maxValue = Math.max(2, by === "count" ? Math.min(names.length, 100) : names.length);
  const setTeamValue = (v: number) => { setValue(clampInt(v, 2, maxValue)); stale(); };

  const shown = result && result.tool === tool ? result : null;
  const total = shown ? (shown.tool === "teams" ? shown.teams.flat().length : shown.tool === "order" ? shown.order.length : shown.numbers.length) : 0;
  const step = total > 0 ? Math.min(STEP_MS, REVEAL_MS / total) : STEP_MS;
  const when = shown ? new Intl.DateTimeFormat(ui.locale, { dateStyle: "long", timeStyle: "short" }).format(shown.at) : "";

  const orderRows = shown && shown.tool === "order" ? shown.order : names.slice(0, 60);

  const summary =
    tool === "teams" ? (names.length >= 2 ? ui.teamsSummary(names.length, sizes) : ui.needTwo)
    : tool === "order" ? (names.length >= 2 ? ui.orderSummary(names.length) : ui.needTwo)
    : numbersError ? ui.errors[numbersError] : ui.numbersSummary(ask.count, ask.min, ask.max, unique);

  const launch = (
    <button type="button" className="btn-launch" onClick={draw} disabled={!canDraw}>
      {shown && !fromLink ? ui.again[tool] : ui.launch[tool]}
    </button>
  );

  const live = shown ? `${ui.drawnAt(when)}. ${resultAsText(shown, ui.team, ui.colon).replace(/\n/g, ". ")}` : "";

  return (
    <div className="ws-bleed">
      <div className="ws gd" data-tool={tool}>
        <section className="ws-stage gd-stage" ref={stageRef} style={{ "--gd-step": `${step}ms` } as CSSProperties}>
          {fromLink && shown && (
            <div className="gd-shared">
              <span>{ui.shared}</span>
              <button type="button" className="gd-shared-btn" onClick={() => { leaveLink(); setResult(null); }}>{ui.ownDraw}</button>
            </div>
          )}
          <p className={`gd-summary ${!shown && !canDraw ? "is-warn" : ""}`}>{shown ? ui.drawnAt(when) : summary}</p>

          {tool === "teams" && (
            <div className="gd-teams" key={`t${run}`} data-drawn={shown ? "true" : "false"}>
              {(shown && shown.tool === "teams" ? shown.teams : sizes.map((n) => Array.from({ length: Math.min(n, PREVIEW_ROWS) }, () => ""))).map((team, t, all) => (
                <section key={t} className={`gd-team ${tint(t).ink ? "is-ink" : ""}`} style={{ "--gd-tint": tint(t).bg } as CSSProperties}>
                  <h3 className="gd-team-name">
                    <span>{ui.team(t)}</span>
                    <span className="gd-team-count">{shown ? team.length : sizes[t]}</span>
                  </h3>
                  <ol className="gd-members" role="list">
                    {team.map((name, p) => (
                      <li
                        key={p}
                        className={name ? "gd-member" : "gd-member is-empty"}
                        style={{ "--i": p * all.length + t } as CSSProperties}
                      >
                        {name && <span className="gd-member-name">{name}</span>}
                        {name && p === 0 && shown && shown.tool === "teams" && shown.captains && <span className="gd-captain">{ui.captain}</span>}
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}

          {tool === "order" && (
            <ol
              className={`gd-order ${orderRows.length > 12 ? "is-long" : ""}`}
              key={`o${run}`}
              role="list"
              data-drawn={shown ? "true" : "false"}
              style={{ "--gd-rows": Math.ceil(orderRows.length / 2) } as CSSProperties}
            >
              {orderRows.map((name, i) => (
                <li key={i} className="gd-rank" style={{ "--i": i, "--gd-tint": tint(i).bg } as CSSProperties}>
                  <span className={`gd-rank-n ${tint(i).ink ? "is-ink" : ""}`}>{shown ? i + 1 : ""}</span>
                  <span className="gd-rank-name">{name}</span>
                </li>
              ))}
            </ol>
          )}
          {tool === "order" && !shown && names.length >= 2 && <p className="gd-hint">{ui.orderHint}</p>}

          {tool === "numbers" && (
            <ol className="gd-balls" key={`n${run}`} role="list" data-drawn={shown ? "true" : "false"}>
              {(shown && shown.tool === "numbers"
                ? shown.numbers.map(String)
                : Array.from({ length: numbersError ? 5 : Math.min(ask.count, NUMBERS_MAX) }, () => "?")
              ).map((n, i) => (
                <li
                  key={i}
                  className={`gd-ball ${tint(i).ink ? "is-ink" : ""}`}
                  style={{ "--i": i, "--gd-tint": tint(i).bg, "--gd-digits": Math.max(2, n.length) } as CSSProperties}
                >
                  {n}
                </li>
              ))}
            </ol>
          )}

          {shown && (
            <div className="gd-actions">
              <button type="button" className="ws-tool" onClick={copyText}>
                {flash === "copy" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
                <span>{flash === "copy" ? ui.copied : ui.copy}</span>
              </button>
              <button type="button" className="ws-tool" onClick={copyLink}>
                {flash === "link" ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
                <span>{flash === "link" ? ui.linkCopied : ui.link}</span>
              </button>
              <button type="button" className="ws-tool" onClick={() => window.print()}><span>{ui.print}</span></button>
              {flash === "long" && <span className="gd-note" role="status">{ui.linkTooLong}</span>}
            </div>
          )}

          <div className="ws-launch-mobile">{launch}</div>
          <p className="sr-only" aria-live="polite">{live}</p>
        </section>

        <aside className="ws-panel">
          <div className="ws-panel-body">
            {tool !== "numbers" && (
              <div className="santa-field ws-fill">
                <div className="santa-label-row">
                  <label htmlFor="gd-names" className="santa-label">{ui.names}</label>
                  <span className="santa-count">{ui.count(names.length)}</span>
                </div>
                <textarea
                  id="gd-names"
                  className="santa-input gd-names"
                  value={text}
                  onChange={(e) => { leaveLink(); setText(e.target.value); setResult(null); setNotice(parseNames(e.target.value).length >= LIST_MAX ? ui.tooMany : ""); }}
                  placeholder={ui.placeholder}
                  rows={8}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="words"
                />
                <div className="ws-tools gd-list-tools">
                  <button type="button" className="ws-tool" onClick={() => fileRef.current?.click()}>
                    <Upload aria-hidden="true" /><span>{ui.importFile}</span>
                  </button>
                  {duplicates > 0 && (
                    <button type="button" className="ws-tool" onClick={() => { leaveLink(); setText(withoutDuplicates(names).join("\n")); setResult(null); }}>
                      <span>{ui.dedupe(duplicates)}</span>
                    </button>
                  )}
                  <button type="button" className="ws-tool" onClick={() => { leaveLink(); setText(""); setResult(null); setNotice(""); }} disabled={text === ""}>
                    <Trash2 aria-hidden="true" /><span>{ui.clear}</span>
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,.txt,.tsv,.xlsx"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) => { void onFile(e.target.files?.[0]); e.target.value = ""; }}
                  />
                </div>
                {notice && <p className="gd-note" role="status">{notice}</p>}
              </div>
            )}

            {tool === "teams" && (
              <div className="gd-settings">
                <div className="seg" role="radiogroup" aria-label={ui.settings}>
                  {([["count", ui.byCount], ["size", ui.bySize]] as [TeamsBy, string][]).map(([k, label]) => (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={by === k}
                      className={`seg-item ${by === k ? "is-active" : ""}`}
                      onClick={() => { setBy(k); stale(); }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="gd-stepper">
                  <button type="button" className="gd-step" onClick={() => setTeamValue(value - 1)} disabled={value <= 2} aria-label={ui.fewer}><Minus aria-hidden="true" /></button>
                  <input
                    className="santa-input gd-step-input"
                    type="number"
                    inputMode="numeric"
                    min={2}
                    max={maxValue}
                    value={value}
                    onChange={(e) => setTeamValue(Number(e.target.value))}
                    aria-label={by === "count" ? ui.byCount : ui.bySize}
                  />
                  <button type="button" className="gd-step" onClick={() => setTeamValue(value + 1)} disabled={value >= maxValue} aria-label={ui.more}><Plus aria-hidden="true" /></button>
                </div>
                <label className="santa-switch-row">
                  <span>{ui.captains}</span>
                  <input type="checkbox" className="switch" role="switch" checked={captains} onChange={(e) => { setCaptains(e.target.checked); stale(); }} />
                </label>
              </div>
            )}

            {tool === "numbers" && (
              <div className="gd-settings">
                <div className="gd-range">
                  <label className="santa-field">
                    <span className="santa-label">{ui.from}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} value={minText} onChange={(e) => { setMinText(e.target.value); stale(); }} />
                  </label>
                  <label className="santa-field">
                    <span className="santa-label">{ui.to}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} value={maxText} onChange={(e) => { setMaxText(e.target.value); stale(); }} />
                  </label>
                  <label className="santa-field">
                    <span className="santa-label">{ui.howMany}</span>
                    <input className="santa-input" type="number" inputMode="numeric" step={1} min={1} max={NUMBERS_MAX} value={countText} onChange={(e) => { setCountText(e.target.value); stale(); }} />
                  </label>
                </div>
                <div className="gd-presets" role="group" aria-label={ui.presets}>
                  {PRESETS.map(([lo, hi]) => (
                    <button
                      key={hi}
                      type="button"
                      className={`gd-preset ${ask.min === lo && ask.max === hi ? "is-active" : ""}`}
                      aria-pressed={ask.min === lo && ask.max === hi}
                      onClick={() => { setMinText(String(lo)); setMaxText(String(hi)); stale(); }}
                    >
                      {ui.span(lo, hi)}
                    </button>
                  ))}
                </div>
                <label className="santa-switch-row">
                  <span>{ui.unique}</span>
                  <input type="checkbox" className="switch" role="switch" checked={unique} onChange={(e) => { setUnique(e.target.checked); stale(); }} />
                </label>
                <label className="santa-switch-row">
                  <span>{ui.sort}</span>
                  <input type="checkbox" className="switch" role="switch" checked={sort} onChange={(e) => { setSort(e.target.checked); stale(); }} />
                </label>
              </div>
            )}

            {tool !== "numbers" && <p className="text-xs text-muted-foreground">{ui.privacy}</p>}
          </div>
          <div className="ws-panel-foot">
            <div className="ws-launch-desk">{launch}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DrawToolsIsland;
