import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SpinningWheel, type SliceMotif } from "@/components/SpinningWheel";
import ChristmasWreath from "@/components/santa/ChristmasWreath";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useWheelSound } from "@/hooks/useWheelSound";
import { santaStrings, type SantaStrings } from "@/i18n/secretSanta";
import ImportListButton, { importWords } from "@/components/ImportListButton";
import type { ImportedEntry } from "@/lib/importList";
import {
  BUDGET_MAX, NOTE_MAX, SANTA_MAX, SANTA_MIN, TITLE_MAX, TICKET_PARAM, WISH_MAX,
  decodeTicket, drawSanta, duplicateNames, encodeTicket, nameKey, parseNames, sameName, ticketCodeFromHash, wheelFor,
  type Exclusion, type SantaTicket,
} from "@/lib/secretSanta";

// Secret Santa without a server.
//
// The organiser writes the names and draws. Each person then gets a private
// link that carries, after its "#", what their page shows: their name, the
// name they drew, other names of the group for the wheel and the event
// details. Opening the link shows a wheel that stops on the name drawn. The
// organiser sends the links without opening them, so nobody, organiser
// included, sees more than the one name they drew.
//
// The page has two faces:
//  - the organiser's (names, rules, the draw, the list of links);
//  - a participant's, when the address carries a ticket ("#s=…"). A small
//    script in the page's <head> (components/SecretSantaPage.astro) reads the
//    ticket before anything else loads, removes it from the address bar and
//    keeps it in the history entry, so reloading the page still works.
//
// Nothing is sent anywhere: the names stay in this browser (localStorage) and
// inside the links the organiser chooses to send.

const STORE_KEY = "rwp_secret_santa_v1";
const SOUND_PREF_KEY = "rwp:sound-on";

// A Christmas wheel: cranberry, snow, fir, gold, winter blue, clementine,
// gingerbread and sage, each slice printed like wrapping paper. Dark and light
// paints alternate, warm and cool too.
const XMAS_COLORS = ["#b8283e", "#f5ecd9", "#1e6a4b", "#e7b450", "#24426f", "#ec8c3f", "#8d5432", "#a9c7a0"];
const XMAS_MOTIFS: Record<string, SliceMotif> = {
  "#b8283e": "dots", "#f5ecd9": "stripes", "#1e6a4b": "stars", "#e7b450": "dots",
  "#24426f": "flakes", "#ec8c3f": "stripes", "#8d5432": "dots", "#a9c7a0": "stars",
};
const XMAS_FRAME = <ChristmasWreath />;

interface Rule { a: string; b: string; both: boolean }
interface Details { title: string; budget: string; date: string; note: string }
/** Wishes, by person (nameKey): what they would like to receive. */
type Wishes = Record<string, string>;
interface StoredDraw {
  names: string[];
  to: number[];
  /** One ticket per person, written once: a person's link never changes. */
  codes: string[];
  sent: boolean[];
  at: number;
  /** What the links were written with (names, rules and details), to notice later changes. */
  stamp: string;
}
interface Stored { names: string; rules: Rule[]; noSwaps: boolean; details: Details; draw: StoredDraw | null; wishes?: Wishes }

const EMPTY_DETAILS: Details = { title: "", budget: "", date: "", note: "" };

const stampOf = (names: string[], rules: Rule[], noSwaps: boolean, d: Details, wishes: Wishes) => {
  const w = names.map((n) => (wishes[nameKey(n)] ?? "").trim());
  // (without wishes, the stamp of a draw made before they existed)
  const base = [names, rules.map((r) => [r.a, r.b, r.both]), noSwaps, d.title.trim(), d.budget.trim(), d.date, d.note.trim()];
  return JSON.stringify(w.some(Boolean) ? [...base, w] : base);
};

function readStore(): Stored | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Stored>;
    if (typeof v !== "object" || v === null || typeof v.names !== "string") return null;
    const draw = v.draw && Array.isArray(v.draw.names) && Array.isArray(v.draw.to) && Array.isArray(v.draw.codes)
      && v.draw.names.length === v.draw.to.length && v.draw.names.length === v.draw.codes.length
      ? { ...v.draw, sent: Array.isArray(v.draw.sent) ? v.draw.names.map((_, i) => !!v.draw!.sent[i]) : v.draw.names.map(() => false) }
      : null;
    return {
      names: v.names,
      rules: Array.isArray(v.rules) ? v.rules.filter((r) => r && typeof r.a === "string" && typeof r.b === "string").map((r) => ({ a: r.a, b: r.b, both: !!r.both })) : [],
      noSwaps: !!v.noSwaps,
      details: { ...EMPTY_DETAILS, ...(v.details ?? {}) },
      draw,
      wishes: v.wishes && typeof v.wishes === "object"
        ? Object.fromEntries(Object.entries(v.wishes).filter(([, w]) => typeof w === "string")) as Wishes
        : {},
    };
  } catch {
    return null;
  }
}

/** A yyyy-mm-dd date written in full in the page's language (the day as typed: no time zone shift). */
function longDate(iso: string | undefined, locale: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!m) return "";
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(+m[1], +m[2] - 1, +m[3]));
  } catch {
    return iso ?? "";
  }
}

/** Whole days from today to a yyyy-mm-dd date (negative once it has passed). */
function daysUntil(iso: string | undefined): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!m) return null;
  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - today) / 86400000);
}

/** An all-day calendar event (RFC 5545), with a reminder two days before. */
function calendarFile(t: SantaStrings, ticket: SantaTicket, link: string): string {
  const esc = (v: string) => v.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
  // Lines longer than 75 octets are folded: a space at the start of the next line.
  const fold = (line: string) => {
    const bytes = new TextEncoder().encode(line);
    if (bytes.length <= 75) return line;
    const out: string[] = [];
    let cur = "";
    let size = 0;
    for (const ch of Array.from(line)) {
      const n = new TextEncoder().encode(ch).length;
      if (size + n > (out.length ? 74 : 75)) { out.push(cur); cur = ""; size = 0; }
      cur += ch;
      size += n;
    }
    out.push(cur);
    return out.join("\r\n ");
  };
  const day = (ticket.date ?? "").replace(/-/g, "");
  const next = (() => {
    const [y, mo, d] = (ticket.date ?? "").split("-").map(Number);
    const n = new Date(Date.UTC(y, mo - 1, d + 1));
    return `${n.getUTCFullYear()}${String(n.getUTCMonth() + 1).padStart(2, "0")}${String(n.getUTCDate()).padStart(2, "0")}`;
  })();
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  // (no colon after the labels: its spacing differs from language to language)
  const about = [
    ticket.budget ? `${t.rvBudget} – ${ticket.budget}` : "",
    ticket.note ?? "",
    `${t.icsLink}\n${link}`,
  ].filter(Boolean).join("\n\n");
  const uid = `${day}-${Math.random().toString(36).slice(2, 10)}@realwheelpicker.com`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Real Wheel Picker//Secret Santa//EN", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT", `UID:${uid}`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`,
    `SUMMARY:${esc(ticket.title || t.rvKicker)}`, `DESCRIPTION:${esc(about)}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", "TRIGGER:-P2D", `DESCRIPTION:${esc(t.icsAlarm)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR", "",
  ].map(fold).join("\r\n");
}

function downloadCalendar(text: string) {
  try {
    const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "secret-santa.ics";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  } catch { /* a browser that cannot save files */ }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and pages without clipboard permission.
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;left:-9999px;top:0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

const soundAllowed = () => {
  try { return localStorage.getItem(SOUND_PREF_KEY) !== "0"; } catch { return true; }
};

// ── A participant's side: one wheel, one name ───────────────────────────────

interface RevealProps {
  ticket: SantaTicket;
  t: SantaStrings;
  /** The code of the private link (for the calendar file); absent on the organiser's device. */
  code?: string;
  /** Shown on the organiser's device ("Show here"): the way back to the list; `seen` tells whether the name was shown. */
  onBack?: (seen: boolean) => void;
  /** For a participant who wants to organise a draw of their own: this page, without the ticket. */
  onOrganize?: () => void;
}

function Reveal({ ticket, t, code, onBack, onOrganize }: RevealProps) {
  const { playTick, playMusicBox } = useWheelSound();
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState(false);
  const [seen, setSeen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [winColor, setWinColor] = useState<string | undefined>();
  // The slice the wheel stopped on: always the name of the ticket (checked by the tests).
  const [landed, setLanded] = useState("");
  const [afterSpin, setAfterSpin] = useState(false);
  const againRef = useRef<HTMLButtonElement>(null);

  const participants = useMemo(() => ticket.wheel.map((pseudo) => ({ pseudo, weight: 1 })), [ticket.wheel]);
  const target = useMemo(() => Math.max(0, ticket.wheel.indexOf(ticket.to)), [ticket]);
  const when = longDate(ticket.date, t.locale);
  const days = daysUntil(ticket.date);
  // The gift ideas of the page, shown under a participant's wheel (system.css).
  const [ideas, setIdeas] = useState(false);
  useEffect(() => { setIdeas(!onBack && !!document.getElementById("ideas")); }, [onBack]);
  const goIdeas = useCallback(() => {
    setShown(false);
    setAfterSpin(false);
    // (a scroll, not a link to #ideas: the address keeps the ticket of this history entry)
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      document.getElementById("ideas")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    });
  }, []);

  const spin = useCallback(() => {
    if (spinning) return;
    if (seen) setShown(true);
    else setSpinning(true);
  }, [spinning, seen]);

  const land = useCallback((winners: string[], color?: string) => {
    setSpinning(false);
    if (winners[0]) setLanded(winners[0]);
    // After a spin the ticket waits for the winning slice to flash; otherwise it comes at once.
    setAfterSpin(!!winners[0]);
    setWinColor(color);
    setShown(true);
    setSeen(true);
    setConfetti(true);
    if (soundAllowed()) playMusicBox("jingle");
  }, [playMusicBox]);

  const hide = useCallback(() => {
    setShown(false);
    setAfterSpin(false);
    // The focus returns to the button that shows the name again.
    requestAnimationFrame(() => againRef.current?.focus({ preventScroll: true }));
  }, []);

  // Escape hides the name, like the result of every wheel of the site.
  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, hide]);

  const veilStyle = { ...(winColor ? { "--win": winColor } : {}), ...(afterSpin ? {} : { "--win-delay": "0s" }) } as CSSProperties;

  return (
    <>
      <div className="santa-rv">
        <header className="santa-rv-head">
          <p className="santa-kicker">{t.rvKicker}{ticket.title ? ` · ${ticket.title}` : ""}</p>
          <h1 className="santa-rv-title">{onBack ? t.hoTitle(ticket.from) : t.rvFor(ticket.from)}</h1>
          <p className="santa-rv-lead">{t.rvLead}</p>
        </header>

        <section className={`ws-stage santa-rv-stage${spinning ? " is-spinning" : ""}`} data-landed={landed || undefined}>
          <SpinningWheel
            participants={participants}
            isSpinning={spinning}
            onComplete={land}
            onSpin={spin}
            onTick={() => { if (soundAllowed()) playTick("click"); }}
            mode="simple"
            winnersCount={1}
            landOnIndex={target}
            hubLabel={t.rvHub}
            colors={XMAS_COLORS}
            slicePatterns={XMAS_MOTIFS}
            borderStyle="gold"
            frame={XMAS_FRAME}
          />
        </section>

        <div className="santa-rv-foot">
          {!seen ? (
            <>
              <button type="button" className="btn-launch" onClick={spin} disabled={spinning}>
                {t.rvSpin(ticket.from)}
              </button>
              <p className="santa-fine">{t.rvNotYou(ticket.from)}</p>
              <button type="button" className="santa-link" onClick={() => land([])} disabled={spinning}>
                {t.rvSkip}
              </button>
            </>
          ) : (
            <>
              <p className="santa-hidden" role="status">{shown ? "" : t.rvHidden}</p>
              <button ref={againRef} type="button" className="btn-launch" onClick={() => setShown(true)}>
                {t.rvAgain}
              </button>
            </>
          )}
          {onBack && (
            <button type="button" className="santa-link" onClick={() => onBack(seen)} disabled={spinning}>{t.hoBack}</button>
          )}
          {onOrganize && (
            <p className="santa-own">
              <a href="?" onClick={(e) => { e.preventDefault(); onOrganize(); }}>{t.rvOwn}</a>
              <span>{t.rvOwnText}</span>
            </p>
          )}
        </div>

        {/* The name covers the whole column (title, wheel and buttons): on a
            phone the wheel alone is smaller than the ticket. */}
        {shown && (
          <div className="ws-result santa-veil" style={veilStyle} onClick={hide}>
            <div className="win-rays" aria-hidden="true" />
            <div className="ticket win-ticket santa-ticket" onClick={(e) => e.stopPropagation()}>
              <div className="ticket-main" role="status" aria-live="polite">
                <p className="win-banner santa-banner"><span aria-hidden="true">★</span>{t.rvBanner}<span aria-hidden="true">★</span></p>
                {ticket.title && <p className="ticket-kicker">{ticket.title}</p>}
                <p className="ticket-name">{ticket.to}</p>
              </div>
              <div className="ticket-stub">
                {(ticket.budget || when) && (
                  <dl className="ticket-facts">
                    {ticket.budget && <div><dt>{t.rvBudget}</dt><dd>{ticket.budget}</dd></div>}
                    {when && (
                      <div>
                        <dt>{t.rvDate}</dt>
                        <dd>{when}</dd>
                        {days !== null && days >= 0 && days <= 400 && <dd className="santa-days">{t.rvDays(days)}</dd>}
                      </div>
                    )}
                  </dl>
                )}
                {ticket.wish && (
                  <p className="santa-note santa-wish"><span>{t.rvWish}</span>{ticket.wish}</p>
                )}
                {ticket.note && (
                  <p className="santa-note"><span>{t.rvNote}</span>{ticket.note}</p>
                )}
                {code && ticket.date && days !== null && days >= 0 && (
                  <button
                    type="button"
                    className="santa-link santa-ics"
                    onClick={() => downloadCalendar(calendarFile(t, ticket, `${window.location.origin}${window.location.pathname}#${TICKET_PARAM}=${code}`))}
                  >
                    {t.rvCalendar}
                  </button>
                )}
                <p className="santa-secret">{t.rvSecret}</p>
                {ideas && <button type="button" className="santa-link santa-ideas" onClick={goIdeas}>{t.rvIdeas}</button>}
                <div className="win-actions">
                  <button type="button" className="win-again santa-hide" onClick={onBack ? () => onBack(true) : hide} autoFocus>
                    {onBack ? t.hoDone : t.rvHide}
                  </button>
                </div>
                <p className="ticket-issuer">realwheelpicker.com</p>
              </div>
            </div>
          </div>
        )}
      </div>
      <ConfettiEffect active={confetti} variant="snow" onComplete={() => setConfetti(false)} />
    </>
  );
}

function BadLink({ t, onOrganize }: { t: SantaStrings; onOrganize: () => void }) {
  return (
    <div className="santa-bad">
      <p className="santa-kicker">{t.rvKicker}</p>
      <h1 className="santa-rv-title">{t.rvBadTitle}</h1>
      <p className="santa-rv-lead">{t.rvBadText}</p>
      <p className="santa-own">
        <a href="?" onClick={(e) => { e.preventDefault(); onOrganize(); }}>{t.rvOwn}</a>
        <span>{t.rvOwnText}</span>
      </p>
    </div>
  );
}

// ── The organiser's side ────────────────────────────────────────────────────

type Mode = { kind: "organize" } | { kind: "reveal"; ticket: SantaTicket; code: string } | { kind: "bad" };

const SecretSantaInner = ({ lang }: { lang: string }) => {
  const t = santaStrings(lang);

  const [mode, setMode] = useState<Mode>({ kind: "organize" });
  const [namesText, setNamesText] = useState("");
  const [rules, setRules] = useState<Rule[]>([]);
  const [noSwaps, setNoSwaps] = useState(false);
  const [details, setDetails] = useState<Details>(EMPTY_DETAILS);
  const [wishes, setWishes] = useState<Wishes>({});
  const [draw, setDraw] = useState<StoredDraw | null>(null);
  const [loaded, setLoaded] = useState(false);

  const [tab, setTab] = useState<"group" | "links">("group");
  const [error, setError] = useState("");
  const [doneOpen, setDoneOpen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [ask, setAsk] = useState<"" | "redraw" | "erase">("");
  const [spoiler, setSpoiler] = useState(false);
  const [copied, setCopied] = useState(-1);
  const [groupCopied, setGroupCopied] = useState(false);
  const { playMusicBox } = useWheelSound();
  const [canShare, setCanShare] = useState(false);
  const [handover, setHandover] = useState(-1);
  const [ruleA, setRuleA] = useState("");
  const [ruleB, setRuleB] = useState("");
  const [ruleBoth, setRuleBoth] = useState(true);

  const namesRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const askRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<number>();
  const pageTitle = useRef<string | null>(null);

  // A participant's tab is named after the draw, not after the generator.
  useEffect(() => {
    if (pageTitle.current === null) pageTitle.current = document.title;
    document.title = mode.kind === "organize" ? pageTitle.current : t.rvKicker;
  }, [mode.kind, t.rvKicker]);

  // Escape closes the "draw done" ticket, like the result of every wheel.
  useEffect(() => {
    if (!doneOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setDoneOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doneOpen]);

  // A question asked by the big button (draw again?) must be seen: on a phone
  // the list is long and the question sits at its end.
  useEffect(() => {
    if (!ask) return;
    const box = askRef.current;
    if (!box) return;
    const r = box.getBoundingClientRect();
    if (r.top < 60 || r.bottom > window.innerHeight - 8) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      box.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
    }
  }, [ask, tab]);

  // The ticket of a private link, taken from the address by the page's <head>
  // script; the saved group otherwise.
  useEffect(() => {
    const w = window as Window & { __rwpSanta?: string };
    let code: string | null | undefined = w.__rwpSanta;
    const fromHash = ticketCodeFromHash(window.location.hash);
    if (fromHash) code = fromHash;
    if (code !== undefined && code !== null) {
      const ticket = decodeTicket(code);
      setMode(ticket ? { kind: "reveal", ticket, code } : { kind: "bad" });
      document.documentElement.classList.add("santa-reveal");
    }
    const saved = readStore();
    if (saved) {
      setNamesText(saved.names);
      setRules(saved.rules);
      setNoSwaps(saved.noSwaps);
      setDetails(saved.details);
      setWishes(saved.wishes ?? {});
      setDraw(saved.draw);
      if (saved.draw) setTab("links");
    }
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setLoaded(true);

    // A private link pasted in the address bar while the page is open.
    const onHash = () => {
      const next = ticketCodeFromHash(window.location.hash);
      if (!next) return;
      try { history.replaceState({ rwpSanta: next }, "", window.location.pathname + window.location.search); } catch { /* */ }
      const ticket = decodeTicket(next);
      setMode(ticket ? { kind: "reveal", ticket, code: next } : { kind: "bad" });
      document.documentElement.classList.add("santa-reveal");
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // The group is kept in this browser, and nowhere else.
  useEffect(() => {
    if (!loaded) return;
    try {
      const kept = Object.fromEntries(Object.entries(wishes).filter(([, w]) => w.trim())) as Wishes;
      const empty = !namesText.trim() && !rules.length && !draw && !noSwaps
        && !details.title && !details.budget && !details.date && !details.note && !Object.keys(kept).length;
      if (empty) localStorage.removeItem(STORE_KEY);
      else localStorage.setItem(STORE_KEY, JSON.stringify({ names: namesText, rules, noSwaps, details, draw, wishes: kept } satisfies Stored));
    } catch { /* private browsing, storage full */ }
  }, [loaded, namesText, rules, noSwaps, details, draw, wishes]);

  const names = useMemo(() => parseNames(namesText), [namesText]);
  const dupes = useMemo(() => duplicateNames(names), [names]);
  // A file of names (Excel, CSV, text) replaces the list, one name per line.
  // A comma or a semicolon inside a name would cut it in two here: it becomes a space.
  const imp = importWords(lang);
  const importNames = useCallback((entries: ImportedEntry[]) => {
    setNamesText(entries.map((e) => e.pseudo.replace(/[,;]+/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"));
    setError("");
  }, []);
  // Rules whose two people are still in the list.
  const liveRules = useMemo(
    () => rules.filter((r) => names.some((n) => sameName(n, r.a)) && names.some((n) => sameName(n, r.b))),
    [rules, names],
  );
  const stamp = useMemo(() => stampOf(names, liveRules, noSwaps, details, wishes), [names, liveRules, noSwaps, details, wishes]);
  const stale = !!draw && draw.stamp !== stamp;

  const wheelNames = names.length > 0 ? names.slice(0, 60) : t.examples;
  const participants = useMemo(() => wheelNames.map((pseudo) => ({ pseudo, weight: 1 })), [wheelNames]);

  const problem = useCallback((): string => {
    if (names.length < SANTA_MIN) return t.needThree;
    if (names.length > SANTA_MAX) return t.tooMany(SANTA_MAX);
    if (dupes.length) return t.duplicate(dupes[0]);
    return "";
  }, [names, dupes, t]);

  // On a phone the panel can be far from what was just pressed: bring its top into view.
  const showPanel = useCallback(() => {
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const top = panel.getBoundingClientRect().top;
      if (top > window.innerHeight * 0.5 || top < 56) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: Math.max(0, window.scrollY + top - 64), behavior: reduce ? "auto" : "smooth" });
      }
    });
  }, []);

  const run = useCallback(() => {
    setAsk("");
    const issue = problem();
    if (issue) {
      setError(issue);
      setTab("group");
      requestAnimationFrame(() => namesRef.current?.focus());
      return;
    }
    const index = (name: string) => names.findIndex((n) => sameName(n, name));
    const exclusions: Exclusion[] = [];
    for (const r of liveRules) {
      const a = index(r.a);
      const b = index(r.b);
      if (a < 0 || b < 0 || a === b) continue;
      exclusions.push([a, b]);
      if (r.both) exclusions.push([b, a]);
    }
    const result = drawSanta(names.length, { exclusions, noSwaps });
    // (compared with false: the type narrows without strict null checks too)
    if (result.ok === false) {
      setError(result.reason === "few" ? t.needThree : result.reason === "impossible" ? t.impossible : t.hard);
      setTab("group");
      return;
    }
    const d = { title: details.title.trim(), budget: details.budget.trim(), date: details.date, note: details.note.trim() };
    const codes = names.map((from, i) => {
      const to = names[result.to[i]];
      return encodeTicket({ from, to, wheel: wheelFor(names, i, result.to[i]), ...d, wish: (wishes[nameKey(to)] ?? "").trim() });
    });
    setDraw({ names, to: result.to, codes, sent: names.map(() => false), at: Date.now(), stamp });
    setError("");
    setAsk("");
    setSpoiler(false);
    setTab("links");
    setDoneOpen(true);
    setConfetti(true);
    if (soundAllowed()) playMusicBox("chime");
    showPanel();
  }, [problem, names, liveRules, noSwaps, details, wishes, stamp, t, showPanel, playMusicBox]);

  // "Draw names": straight away the first time, after a confirmation once links exist.
  const launch = useCallback(() => {
    if (draw) {
      setTab("links");
      setAsk("redraw");
      setDoneOpen(false);
      return;
    }
    run();
  }, [draw, run]);

  const eraseAll = useCallback(() => {
    setNamesText("");
    setRules([]);
    setNoSwaps(false);
    setDetails(EMPTY_DETAILS);
    setWishes({});
    setDraw(null);
    setAsk("");
    setSpoiler(false);
    setError("");
    setDoneOpen(false);
    setTab("group");
    requestAnimationFrame(() => namesRef.current?.focus());
  }, []);

  const linkOf = useCallback((i: number) => {
    if (!draw) return "";
    return `${window.location.origin}${window.location.pathname}#${TICKET_PARAM}=${draw.codes[i]}`;
  }, [draw]);

  const markSent = useCallback((i: number, value = true) => {
    setDraw((d) => (d ? { ...d, sent: d.sent.map((s, k) => (k === i ? value : s)) } : d));
  }, []);

  const messageOf = useCallback((i: number) => {
    if (!draw) return "";
    return t.message(draw.names[i], details.title.trim(), linkOf(i));
  }, [draw, details.title, linkOf, t]);

  const share = useCallback(async (i: number) => {
    if (!draw) return;
    try {
      // The address goes inside the text: apps that drop the separate "url" field still get it.
      await navigator.share({ text: messageOf(i) });
      markSent(i);
    } catch { /* the visitor closed the share sheet */ }
  }, [draw, messageOf, markSent]);

  const copy = useCallback(async (i: number) => {
    if (!(await copyText(messageOf(i)))) return;
    markSent(i);
    setCopied(i);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(-1), 1800);
  }, [messageOf, markSent]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // One message for the group's chat, with the rules everyone shares.
  const copyGroup = useCallback(async () => {
    if (!draw) return;
    const when = longDate(details.date, t.locale);
    if (!(await copyText(t.groupMessage(details.title.trim(), details.budget.trim(), when, draw.names.length)))) return;
    setGroupCopied(true);
    window.setTimeout(() => setGroupCopied(false), 1800);
  }, [draw, details, t]);

  const goLinks = useCallback(() => {
    setDoneOpen(false);
    setTab("links");
    showPanel();
  }, [showPanel]);

  const organize = useCallback(() => {
    try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
    delete (window as Window & { __rwpSanta?: string }).__rwpSanta;
    document.documentElement.classList.remove("santa-reveal");
    setMode({ kind: "organize" });
    window.scrollTo(0, 0);
  }, []);

  const addRule = useCallback(() => {
    if (!ruleA || !ruleB || sameName(ruleA, ruleB)) return;
    setRules((list) => {
      const k = list.findIndex(
        (r) => (sameName(r.a, ruleA) && sameName(r.b, ruleB)) || (sameName(r.a, ruleB) && sameName(r.b, ruleA)),
      );
      if (k < 0) return [...list, { a: ruleA, b: ruleB, both: ruleBoth }];
      // The same two people again: the rule goes both ways as soon as either
      // entry says so, or when the two entries point in opposite directions.
      const both = list[k].both || ruleBoth || !sameName(list[k].a, ruleA);
      return list.map((r, i) => (i === k ? { ...r, both } : r));
    });
    setRuleB("");
    setError("");
  }, [ruleA, ruleB, ruleBoth]);

  // A participant's page.
  if (mode.kind === "reveal") {
    return (
      <div className="santa santa-revealer">
        <Reveal ticket={mode.ticket} code={mode.code} t={t} onOrganize={organize} />
      </div>
    );
  }
  if (mode.kind === "bad") {
    return (
      <div className="santa santa-revealer">
        <BadLink t={t} onOrganize={organize} />
      </div>
    );
  }

  // "Show here": one person looks at their name on the organiser's device.
  if (draw && handover >= 0 && handover < draw.names.length) {
    const ticket = decodeTicket(draw.codes[handover]);
    if (ticket) {
      const back = (seen: boolean) => {
        if (seen) markSent(handover);
        setHandover(-1);
      };
      return (
        <div className="santa santa-organizer">
          <Reveal key={handover} ticket={ticket} t={t} onBack={back} />
        </div>
      );
    }
  }

  const sentCount = draw ? draw.sent.filter(Boolean).length : 0;
  const drawnWhen = draw
    ? (() => {
        try { return new Intl.DateTimeFormat(t.locale, { dateStyle: "medium", timeStyle: "short" }).format(new Date(draw.at)); }
        catch { return new Date(draw.at).toLocaleString(); }
      })()
    : "";
  const launchLabel = draw ? t.redraw : t.draw;
  const ruleChoices = names.filter((n, i) => names.findIndex((m) => sameName(m, n)) === i);

  return (
    <div className="ws-bleed santa santa-organizer">
      <div className="ws">
        <section className="ws-stage">
          <SpinningWheel
            participants={participants}
            isSpinning={false}
            onComplete={() => {}}
            onSpin={launch}
            mode="simple"
            winnersCount={1}
            hubLabel={t.hub}
            colors={XMAS_COLORS}
            slicePatterns={XMAS_MOTIFS}
            borderStyle="gold"
            frame={XMAS_FRAME}
          />
          {doneOpen && draw && (
            <div className="ws-result santa-veil" style={{ "--win-delay": "0s" } as CSSProperties} onClick={() => setDoneOpen(false)}>
              <div className="win-rays" aria-hidden="true" />
              <div className="ticket win-ticket santa-ticket" onClick={(e) => e.stopPropagation()}>
                <div className="ticket-main" role="status" aria-live="polite">
                  <p className="win-banner santa-banner"><span aria-hidden="true">★</span>{t.doneBanner}<span aria-hidden="true">★</span></p>
                  {details.title.trim() && <p className="ticket-kicker">{details.title.trim()}</p>}
                  <p className="ticket-name santa-done-count">{t.doneCount(draw.names.length)}</p>
                </div>
                <div className="ticket-stub">
                  <p className="santa-secret">{t.doneText}</p>
                  <div className="win-actions">
                    <button type="button" className="win-again" onClick={goLinks} autoFocus>{t.goLinks}</button>
                  </div>
                  <p className="ticket-issuer">realwheelpicker.com</p>
                </div>
              </div>
            </div>
          )}
        </section>

        <aside className="ws-panel santa-panel" ref={panelRef}>
          <div className="ws-panel-head" role="tablist">
            <button type="button" role="tab" id="santa-tab-group" aria-controls="santa-pane-group" aria-selected={tab === "group"} onClick={() => setTab("group")} className={`panel-tab ${tab === "group" ? "is-active" : ""}`}>
              {t.tabGroup}
              {names.length > 0 && <span className="panel-tab-count">{names.length}</span>}
            </button>
            <button type="button" role="tab" id="santa-tab-links" aria-controls="santa-pane-links" aria-selected={tab === "links"} onClick={() => setTab("links")} className={`panel-tab ${tab === "links" ? "is-active" : ""}`}>
              {t.tabLinks}
              {draw && <span className="panel-tab-count">{sentCount}/{draw.names.length}</span>}
            </button>
          </div>

          {tab === "group" && (
            <div className="ws-panel-body" role="tabpanel" id="santa-pane-group" aria-labelledby="santa-tab-group">
              <div className="santa-field ws-fill">
                <div className="santa-label-row">
                  <label htmlFor="santa-names" className="santa-label">{t.namesLabel}</label>
                  <span className="santa-label-side">
                    <ImportListButton onImport={importNames} label={imp.label} title={imp.title} />
                    <span className="santa-count">{names.length > 0 ? t.count(names.length) : t.namesHint}</span>
                  </span>
                </div>
                <textarea
                  id="santa-names"
                  ref={namesRef}
                  className="santa-input santa-names"
                  value={namesText}
                  onChange={(e) => { setNamesText(e.target.value); setError(""); }}
                  placeholder={t.examples.slice(0, 4).join("\n") + "\n…"}
                  rows={8}
                  spellCheck={false}
                  autoComplete="off"
                  autoCapitalize="words"
                  aria-describedby={error ? "santa-error" : undefined}
                  aria-invalid={error ? true : undefined}
                />
              </div>
              {error && <p id="santa-error" className="santa-error" role="alert">{error}</p>}

              <details className="santa-more">
                <summary>{t.rulesTitle}{liveRules.length + (noSwaps ? 1 : 0) > 0 && <span className="panel-tab-count">{liveRules.length + (noSwaps ? 1 : 0)}</span>}</summary>
                <div className="santa-more-body">
                  <p className="santa-sub">{t.exclTitle}</p>
                  <p className="santa-fine">{ruleChoices.length < 2 ? t.exclEmpty : t.exclHint}</p>
                  {liveRules.length > 0 && (
                    <ul className="santa-rules">
                      {liveRules.map((r) => (
                        <li key={`${r.a}|${r.b}`}>
                          <span>{r.a} <i aria-hidden="true">{r.both ? "⇄" : "→"}</i><span className="sr-only"> {t.exclMid} </span> {r.b}{r.both && <span className="sr-only"> ({t.exclBoth})</span>}</span>
                          <button type="button" onClick={() => setRules((list) => list.filter((x) => x !== r))} aria-label={t.exclRemove(r.a, r.b)}>×</button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {ruleChoices.length >= 2 && (
                    <div className="santa-rule-add">
                      <select className="santa-input" value={ruleA} onChange={(e) => setRuleA(e.target.value)} aria-label={t.exclGiver}>
                        <option value="">—</option>
                        {ruleChoices.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                      <span className="santa-rule-mid">{t.exclMid}</span>
                      <select className="santa-input" value={ruleB} onChange={(e) => setRuleB(e.target.value)} aria-label={t.exclReceiver}>
                        <option value="">—</option>
                        {ruleChoices.filter((n) => !sameName(n, ruleA)).map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                      <label className="santa-check">
                        <input type="checkbox" checked={ruleBoth} onChange={(e) => setRuleBoth(e.target.checked)} />
                        <span>{t.exclBoth}</span>
                      </label>
                      <button type="button" className="santa-btn" onClick={addRule} disabled={!ruleA || !ruleB}>{t.exclAdd}</button>
                    </div>
                  )}
                  <label className="santa-switch-row">
                    <span>{t.noSwaps}</span>
                    <input type="checkbox" className="switch" role="switch" checked={noSwaps} onChange={(e) => { setNoSwaps(e.target.checked); setError(""); }} />
                  </label>
                </div>
              </details>

              <details className="santa-more">
                <summary>
                  {t.wishesTitle}
                  {ruleChoices.some((n) => (wishes[nameKey(n)] ?? "").trim()) && (
                    <span className="panel-tab-count">{ruleChoices.filter((n) => (wishes[nameKey(n)] ?? "").trim()).length}</span>
                  )}
                </summary>
                <div className="santa-more-body">
                  <p className="santa-fine">{ruleChoices.length < 1 ? t.exclEmpty : t.wishesHint}</p>
                  {ruleChoices.length > 0 && (
                    <ul className="santa-wishes">
                      {ruleChoices.map((n, i) => (
                        <li key={nameKey(n)}>
                          <span className="santa-wish-name" aria-hidden="true">{n}</span>
                          <input
                            className="santa-input"
                            value={wishes[nameKey(n)] ?? ""}
                            maxLength={WISH_MAX}
                            // (an example on the first line only: the same words on every line were noise)
                            placeholder={i === 0 ? t.wishPh : undefined}
                            aria-label={t.wishFor(n)}
                            autoComplete="off"
                            onChange={(e) => setWishes((w) => ({ ...w, [nameKey(n)]: e.target.value }))}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </details>

              <details className="santa-more">
                <summary>{t.detailsTitle}</summary>
                <div className="santa-more-body">
                  <p className="santa-fine">{t.detailsHint}</p>
                  <div className="santa-field">
                    <label htmlFor="santa-title" className="santa-label">{t.fTitle}</label>
                    <input id="santa-title" className="santa-input" value={details.title} maxLength={TITLE_MAX} placeholder={t.fTitlePh} autoComplete="off"
                      onChange={(e) => setDetails((d) => ({ ...d, title: e.target.value }))} />
                  </div>
                  <div className="santa-two">
                    <div className="santa-field">
                      <label htmlFor="santa-budget" className="santa-label">{t.fBudget}</label>
                      <input id="santa-budget" className="santa-input" value={details.budget} maxLength={BUDGET_MAX} placeholder={t.fBudgetPh} autoComplete="off"
                        onChange={(e) => setDetails((d) => ({ ...d, budget: e.target.value }))} />
                    </div>
                    <div className="santa-field">
                      <label htmlFor="santa-date" className="santa-label">{t.fDate}</label>
                      <input id="santa-date" type="date" className="santa-input" value={details.date}
                        onChange={(e) => setDetails((d) => ({ ...d, date: e.target.value }))} />
                    </div>
                  </div>
                  <div className="santa-field">
                    <label htmlFor="santa-note" className="santa-label">{t.fNote}</label>
                    <textarea id="santa-note" className="santa-input" rows={2} value={details.note} maxLength={NOTE_MAX} placeholder={t.fNotePh}
                      onChange={(e) => setDetails((d) => ({ ...d, note: e.target.value }))} />
                  </div>
                </div>
              </details>
            </div>
          )}

          {tab === "links" && (
            <div className="ws-panel-body" role="tabpanel" id="santa-pane-links" aria-labelledby="santa-tab-links">
              {!draw ? (
                <p className="santa-empty">{t.noLinksYet}</p>
              ) : (
                <>
                  <div className="santa-links-head">
                    <p className="santa-sub">{t.drawnAt(drawnWhen)}</p>
                    <p className="santa-count" role="status">{t.sentCount(sentCount, draw.names.length)}</p>
                  </div>
                  <p className="santa-fine">{t.linksIntro}</p>
                  {stale && <p className="santa-stale" role="status">{t.stale}</p>}
                  <button type="button" className="santa-btn santa-group" onClick={copyGroup}>
                    <span aria-live="polite">{groupCopied ? t.groupCopied : t.groupCopy}</span>
                  </button>

                  <ul className="santa-links">
                    {draw.names.map((name, i) => {
                      const message = messageOf(i);
                      return (
                        <li key={`${name}-${i}`} className={draw.sent[i] ? "is-sent" : undefined}>
                          <div className="santa-row-top">
                            <label className="santa-who">
                              <input type="checkbox" checked={draw.sent[i]} onChange={(e) => markSent(i, e.target.checked)} aria-label={t.markSent(name)} />
                              <span className="santa-who-name">{name}</span>
                              {draw.sent[i] && <span className="santa-sent">{t.sentTag}</span>}
                            </label>
                            <button type="button" className="santa-link santa-here" onClick={() => { setDoneOpen(false); setHandover(i); window.scrollTo(0, 0); }}>{t.showHere}</button>
                          </div>
                          <div className="santa-acts">
                            {canShare && <button type="button" className="santa-btn is-main" onClick={() => share(i)}>{t.send}</button>}
                            <button type="button" className={`santa-btn santa-copy ${canShare ? "" : "is-main"}`} onClick={() => copy(i)}>
                              <span aria-live="polite">{copied === i ? t.copied : t.copy}</span>
                            </button>
                            {!canShare && (
                              <>
                                <a className="santa-btn" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" onClick={() => markSent(i)}>{t.whatsapp}</a>
                                <a className="santa-btn" href={`mailto:?subject=${encodeURIComponent(t.mailSubject(details.title.trim()))}&body=${encodeURIComponent(message)}`} onClick={() => markSent(i)}>{t.email}</a>
                              </>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <details className="santa-more" onToggle={(e) => { if (!(e.currentTarget as HTMLDetailsElement).open) setSpoiler(false); }}>
                    <summary>{t.spoilerTitle}</summary>
                    <div className="santa-more-body">
                      <p className="santa-fine">{t.spoilerWarn}</p>
                      {!spoiler ? (
                        <button type="button" className="santa-btn" onClick={() => setSpoiler(true)}>{t.spoilerShow}</button>
                      ) : (
                        <ul className="santa-pairs">
                          {draw.names.map((name, i) => (
                            <li key={`${name}-${i}`}><b>{name}</b> <span>{t.arrow}</span> <b>{draw.names[draw.to[i]]}</b></li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </details>

                  {ask === "redraw" && (
                    <div ref={askRef} className="santa-ask" role="alertdialog" aria-label={t.redraw}>
                      <p>{t.redrawWarn}</p>
                      <div>
                        <button type="button" className="santa-btn is-main" onClick={run} autoFocus>{t.redrawYes}</button>
                        <button type="button" className="santa-btn" onClick={() => setAsk("")}>{t.cancel}</button>
                      </div>
                    </div>
                  )}
                  {ask === "erase" && (
                    <div ref={askRef} className="santa-ask" role="alertdialog" aria-label={t.startOver}>
                      <p>{t.startOverWarn}</p>
                      <div>
                        <button type="button" className="santa-btn is-main" onClick={eraseAll} autoFocus>{t.startOverYes}</button>
                        <button type="button" className="santa-btn" onClick={() => setAsk("")}>{t.cancel}</button>
                      </div>
                    </div>
                  )}
                  {ask === "" && (
                    <div className="santa-after">
                      <button type="button" className="santa-btn" onClick={() => setAsk("redraw")}>{t.redraw}</button>
                      <button type="button" className="santa-link" onClick={() => setAsk("erase")}>{t.startOver}</button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Once the names are drawn, the list of links is the job: the big
              button returns with the group, where a change calls for a new draw. */}
          {(tab === "group" || !draw) && (
            <div className="ws-panel-foot">
              <div className="ws-launch-desk">
                <button type="button" className="btn-launch" onClick={launch}>{launchLabel}</button>
              </div>
              <p className="santa-fine">{t.drawFoot}</p>
            </div>
          )}
        </aside>
      </div>
      <ConfettiEffect active={confetti} variant="snow" onComplete={() => setConfetti(false)} />
    </div>
  );
};

const SecretSantaIsland = ({ lang = "en" }: { lang?: string }) => (
  <LanguageProvider initial={lang}>
    <SecretSantaInner lang={lang} />
  </LanguageProvider>
);

export default SecretSantaIsland;
