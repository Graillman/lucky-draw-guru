import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { SpinningWheel } from "@/components/SpinningWheel";
import NoelWheelFrame from "@/components/santa/NoelWheelFrame";
import { NOEL_COLORS, NOEL_SKIN } from "@/components/santa/noelSkin";
import GiftTag from "@/components/santa/GiftTag";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { useWheelSound } from "@/hooks/useWheelSound";
import { santaStrings, type SantaStrings } from "@/i18n/secretSanta";
import { homePath } from "@/i18n/nav";
import { ToolChip } from "@/components/ToolIcon";
import ImportListButton, { importWords } from "@/components/ImportListButton";
import type { ImportedEntry } from "@/lib/importList";
import {
  BUDGET_MAX, NOTE_MAX, SANTA_MAX, SANTA_MIN, TITLE_MAX, TICKET_PARAM, WISH_MAX,
  decodeTicket, drawSanta, duplicateNames, encodeTicket, nameKey, parseNames, sameName, ticketCodeFromHash, wheelFor,
  type Exclusion, type SantaTicket,
} from "@/lib/secretSanta";
import { fingerprint, mendDraw, renewal, ticketDiff } from "@/lib/santaUpdate";
import { COPY_PARAM, copyCodeFromHash, decodeCopy, encodeCopy, type SantaCopy } from "@/lib/santaCopy";
import { budgetPicks } from "@/data/santaBudgets";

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
//
// After the draw the group can still change (someone drops out or joins, a
// wish comes late): the draw is mended, not drawn again (lib/santaUpdate.ts).
// And since a browser can forget the group, the organiser can keep a copy of
// it, a private link of their own (lib/santaCopy.ts, "#o=…").

const STORE_KEY = "rwp_secret_santa_v1";
const DAY = 86_400_000;
/** A draw older than this belongs to an earlier season: it is drawn again, not updated. */
const SEASON = 120 * DAY;
const SOUND_PREF_KEY = "rwp:sound-on";

// The Christmas wheel: cranberry, cream, pine and gold velvet with gold
// ornaments (santa/noelSkin.ts), in a gold ring set with bulbs, on its stand
// in the snow (santa/NoelWheelFrame.tsx).
const XMAS_FRAME = <NoelWheelFrame />;
/** The organiser's wheel turns this long for the draw; a participant's, for the name, a little longer. */
const DRAW_SPIN_S = 3.2;
const REVEAL_SPIN_S = 6;

const reducedMotion = () => typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Before the browser paints (in the browser only: the server draws the organiser's first screen). */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The slices of a participant's wheel. A link holds the name drawn among
 * other names of the group; the wheel of a very small group (or a link that
 * holds the one name) is filled with ornament slices, which carry no name:
 * never a made-up name, never anything the link does not hold.
 */
function wheelSlices(names: string[]): string[] {
  const n = names.length;
  if (n >= 6 || n === 0) return names;
  const total = n <= 2 ? 6 : n * 2;
  const out = Array.from({ length: total }, () => "");
  names.forEach((name, k) => { out[Math.round((k * total) / n)] = name; });
  return out;
}

interface Rule { a: string; b: string; both: boolean }
interface Details { title: string; budget: string; date: string; note: string }
/** Wishes, by person (nameKey): what they would like to receive. */
type Wishes = Record<string, string>;
interface StoredDraw {
  names: string[];
  to: number[];
  /** One ticket per person, written once: a person's link changes only when the group does. */
  codes: string[];
  sent: boolean[];
  at: number;
  /** What the links were written with (names, rules and details), to notice later changes.
   *  A draw opened from a copy keeps only its fingerprint (lib/santaUpdate.ts). */
  stamp: string;
  /** When the group was last changed without a new draw. */
  updated?: number;
  /** Links written again after such a change, to be sent again. */
  renewed?: boolean[];
}
/** The pairs of the draw before this one, to keep anybody from drawing the same person again. */
interface Previous { at: number; pairs: [string, string][] }
interface Stored {
  names: string; rules: Rule[]; noSwaps: boolean; details: Details; draw: StoredDraw | null; wishes?: Wishes;
  previous?: Previous | null; avoidPrev?: boolean;
}

const EMPTY_DETAILS: Details = { title: "", budget: "", date: "", note: "" };
const trimDetails = (d: Details): Details => ({ title: d.title.trim(), budget: d.budget.trim(), date: d.date, note: d.note.trim() });

/** `avoidAt`: the date of the previous draw when nobody may draw the same person again (0 otherwise). */
const stampOf = (names: string[], rules: Rule[], noSwaps: boolean, d: Details, wishes: Wishes, avoidAt = 0) => {
  const w = names.map((n) => (wishes[nameKey(n)] ?? "").trim());
  // (without wishes, or without the previous draw, the stamp of a draw made before they existed)
  const base: unknown[] = [names, rules.map((r) => [r.a, r.b, r.both]), noSwaps, d.title.trim(), d.budget.trim(), d.date, d.note.trim()];
  if (w.some(Boolean)) base.push(w);
  if (avoidAt) base.push(["prev", avoidAt]);
  return JSON.stringify(base);
};
/** Whether a draw was made from this stamp (kept whole, or as its fingerprint). */
const madeFrom = (draw: StoredDraw, stamp: string) => draw.stamp === stamp || draw.stamp === fingerprint(stamp);

/** The pairs of a draw, by name. */
const pairsOf = (d: StoredDraw): [string, string][] => d.names.map((g, i) => [g, d.names[d.to[i]]]);
/** A draw some links of which went out (or old enough for that): it is the "previous draw" once replaced. */
const wasUsed = (d: StoredDraw) => d.sent.some(Boolean) || Date.now() - d.at > 2 * DAY;
/** The pairs of the previous draw whose two people are in `names`. */
const pairsAmong = (prev: Previous | null | undefined, names: string[]): [string, string][] =>
  prev ? prev.pairs.filter(([g, r]) => names.some((n) => sameName(n, g)) && names.some((n) => sameName(n, r))) : [];

/** What the links of a draw show (the details, each receiver's wishes), read back from the links themselves. */
function shownBy(d: StoredDraw): { details: Details; wishes: Wishes; byReceiver: string[] } {
  const tickets = d.codes.map((c) => decodeTicket(c));
  const first = tickets.find(Boolean);
  const details: Details = { title: first?.title ?? "", budget: first?.budget ?? "", date: first?.date ?? "", note: first?.note ?? "" };
  const byReceiver = d.names.map(() => "");
  const wishes: Wishes = {};
  tickets.forEach((tk, i) => {
    if (!tk) return;
    byReceiver[d.to[i]] = tk.wish ?? "";
    wishes[nameKey(d.names[d.to[i]])] = tk.wish ?? "";
  });
  return { details, wishes, byReceiver };
}

function readStore(): Stored | null {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<Stored>;
    if (typeof v !== "object" || v === null || typeof v.names !== "string") return null;
    const draw = v.draw && Array.isArray(v.draw.names) && Array.isArray(v.draw.to) && Array.isArray(v.draw.codes)
      && v.draw.names.length === v.draw.to.length && v.draw.names.length === v.draw.codes.length
      ? {
          ...v.draw,
          sent: Array.isArray(v.draw.sent) ? v.draw.names.map((_, i) => !!v.draw!.sent[i]) : v.draw.names.map(() => false),
          renewed: Array.isArray(v.draw.renewed) ? v.draw.names.map((_, i) => !!v.draw!.renewed![i]) : undefined,
          updated: typeof v.draw.updated === "number" ? v.draw.updated : undefined,
        }
      : null;
    const prev = v.previous;
    const previous = prev && typeof prev.at === "number" && Array.isArray(prev.pairs)
      ? { at: prev.at, pairs: prev.pairs.filter((p) => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string") }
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
      previous: previous && previous.pairs.length ? previous : null,
      avoidPrev: !!v.avoidPrev,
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

/** A moment written as a day in the page's language ("3 December 2026"). */
function dayOf(at: number, locale: string): string {
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(at));
  } catch {
    return new Date(at).toLocaleDateString();
  }
}

/** Names joined as the page's language lists them ("Ana, Ben and Léo"). */
function listOf(names: string[], locale: string): string {
  try {
    return new Intl.ListFormat(locale, { type: "conjunction" }).format(names);
  } catch {
    return names.join(", ");
  }
}

/** The first names of a copied group ("Ana, Ben, Chloé…"). */
function firstNames(c: SantaCopy, locale: string): string {
  const list = c.draw ? c.draw.names : parseNames(c.namesText);
  return list.length > 3 ? `${list.slice(0, 3).join(", ")}…` : listOf(list, locale);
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

/** The budget of the event, for the idea wheel of the page (santa/GiftIdeaWheel.tsx: it opens on that amount). */
function tellBudget(budget: string | undefined) {
  try {
    (window as Window & { __rwpSantaBudget?: string }).__rwpSantaBudget = budget || undefined;
    window.dispatchEvent(new CustomEvent("rwp:santa-budget", { detail: budget || "" }));
  } catch { /* an old browser: the wheel keeps its own amount */ }
}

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
  /** Lines for a printed gift tag (the page's card lines); no tag without them. */
  tagLines?: string[];
}

function Reveal({ ticket, t, code, onBack, onOrganize, tagLines }: RevealProps) {
  const { playTick, playMusicBox } = useWheelSound();
  const [spinning, setSpinning] = useState(false);
  const [shown, setShown] = useState(false);
  const [seen, setSeen] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [winColor, setWinColor] = useState<string | undefined>();
  // The slice the wheel stopped on: always the name of the ticket (checked by the tests).
  const [landed, setLanded] = useState("");
  const [afterSpin, setAfterSpin] = useState(false);
  // The gift tag to print, in place of the wheel.
  const [tagging, setTagging] = useState(false);
  const againRef = useRef<HTMLButtonElement>(null);

  useEffect(() => { tellBudget(ticket.budget); }, [ticket.budget]);
  const slices = useMemo(() => wheelSlices(ticket.wheel), [ticket.wheel]);
  const participants = useMemo(() => slices.map((pseudo) => ({ pseudo, weight: 1 })), [slices]);
  const target = useMemo(() => Math.max(0, slices.indexOf(ticket.to)), [slices, ticket.to]);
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

  const revealed = useRef(false);
  const land = useCallback((winners: string[], color?: string) => {
    setSpinning(false);
    if (winners[0]) setLanded(winners[0]);
    // "Skip" showed the name while the wheel was turning: the wheel stops behind it, nothing more.
    if (revealed.current) return;
    revealed.current = true;
    // After a spin the ticket waits for the winning slice to flash; otherwise it comes at once.
    setAfterSpin(!!winners[0]);
    setWinColor(color);
    setShown(true);
    setSeen(true);
    setConfetti(true);
    if (soundAllowed()) playMusicBox("jingle");
  }, [playMusicBox]);

  const spin = useCallback(() => {
    if (spinning) return;
    if (seen) setShown(true);
    // "Reduce motion": no spin, the name at once.
    else if (reducedMotion()) land([]);
    else setSpinning(true);
  }, [spinning, seen, land]);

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

  if (tagging && tagLines) {
    return (
      <div className="santa-rv">
        <GiftTag
          to={ticket.to}
          lines={tagLines}
          t={t}
          onClose={() => {
            setTagging(false);
            requestAnimationFrame(() => againRef.current?.focus({ preventScroll: true }));
          }}
        />
      </div>
    );
  }

  return (
    <>
      <div className={`santa-rv${shown ? " has-result" : ""}`}>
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
            spinDuration={REVEAL_SPIN_S}
            hubLabel={t.rvHub}
            colors={NOEL_COLORS}
            skin={NOEL_SKIN}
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
              {/* (before the spin, and while the wheel turns: straight to the name) */}
              <button type="button" className="santa-link" onClick={() => land([])}>
                {t.rvSkip}
              </button>
            </>
          ) : (
            <>
              <p className="santa-hidden" role="status">{shown ? "" : t.rvHidden}</p>
              <button ref={againRef} type="button" className="btn-launch" onClick={() => setShown(true)}>
                {t.rvAgain}
              </button>
              {/* (the name is known: what to give? the ideas of the page, lower down) */}
              {ideas && !shown && <button type="button" className="santa-link santa-ideas-foot" onClick={goIdeas}>{t.rvIdeas}</button>}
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
                {tagLines && !onBack && (
                  <button type="button" className="santa-link santa-tagopen" onClick={() => { setShown(false); setAfterSpin(false); setTagging(true); window.scrollTo(0, 0); }}>
                    {t.tagOpen}
                  </button>
                )}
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

const SecretSantaInner = ({ lang, tagLines }: { lang: string; tagLines?: string[] }) => {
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
  const [ask, setAsk] = useState<"" | "erase">("");
  const [spoiler, setSpoiler] = useState(false);
  const [copied, setCopied] = useState(-1);
  const [groupCopied, setGroupCopied] = useState(false);
  const { playMusicBox, playTick } = useWheelSound();
  // The wheel turns for the draw: what the draw gives is kept until it stops.
  const [spinning, setSpinning] = useState(false);
  const pending = useRef<(() => void) | null>(null);
  const spinTimer = useRef<number>();
  const stageRef = useRef<HTMLElement>(null);
  // The person whose wish is being written (the prompts show under that field), and the browser's country.
  const [wishFocus, setWishFocus] = useState("");
  const [region, setRegion] = useState<string | undefined>();
  useEffect(() => {
    try { setRegion(new Intl.Locale(navigator.language).region); } catch { /* an old browser: the page's own amounts */ }
  }, []);
  const [canShare, setCanShare] = useState(false);
  const [handover, setHandover] = useState(-1);
  const [ruleA, setRuleA] = useState("");
  const [ruleB, setRuleB] = useState("");
  const [ruleBoth, setRuleBoth] = useState(true);
  // The draw replaced by the current one, and whether nobody may draw the same person again.
  const [previous, setPrevious] = useState<Previous | null>(null);
  const [avoidPrev, setAvoidPrev] = useState(false);
  // "Draw again" for a draw whose links went out: avoid its pairs this time?
  // The draw a new draw replaced, for "Undo" (the wheel never asks before it turns).
  const [undoSlot, setUndoSlot] = useState<{ draw: StoredDraw; previous: Previous | null; avoidPrev: boolean } | null>(null);
  // What just happened (links updated, a copy opened), until the group is edited.
  const [notice, setNotice] = useState("");
  // A copy of a draw opened from its link, waiting for the organiser's yes.
  const [incoming, setIncoming] = useState<{ copy: SantaCopy } | { bad: true } | null>(null);
  const [keepCopied, setKeepCopied] = useState<"" | "this" | "local">("");

  const namesRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const askRef = useRef<HTMLDivElement>(null);
  const copyTimer = useRef<number>();
  const pageTitle = useRef<string | null>(null);

  // Opens a copy of a draw: the group, its rules and details, and the draw
  // with its links, written again (each shows the same name as before).
  const applyCopy = useCallback((c: SantaCopy) => {
    setNamesText(c.namesText);
    setRules(c.rules);
    setNoSwaps(c.noSwaps);
    setDetails({ ...EMPTY_DETAILS, ...c.details });
    setWishes(c.wishes);
    setPrevious(c.previous);
    setAvoidPrev(c.avoidPrev);
    if (c.draw) {
      const d = c.draw;
      const codes = d.names.map((from, i) => encodeTicket({
        from, to: d.names[d.to[i]], wheel: wheelFor(d.names, i, d.to[i]), ...d.shown, wish: d.wishes[d.to[i]],
      }));
      setDraw({ names: d.names, to: d.to, codes, sent: d.sent, renewed: d.renewed, at: d.at, updated: d.updated, stamp: d.stamp });
      setTab("links");
    } else {
      setDraw(null);
      setTab("group");
    }
    setIncoming(null);
    setAsk("");
    setError("");
    setNotice(t.restored);
  }, [t]);

  // A copy arrives: opened at once in an empty browser, not at all when the
  // same draw is already here, after a question when it would replace another group.
  const receiveCopy = useCallback((code: string, local: Stored | null) => {
    const copy = decodeCopy(code);
    if (!copy) {
      setIncoming({ bad: true });
      return;
    }
    if (!local || (!local.names.trim() && !local.draw)) {
      applyCopy(copy);
      return;
    }
    const a = local.draw;
    const b = copy.draw;
    if (a && b && a.at === b.at && a.names.length === b.names.length && a.names.every((n, i) => n === b.names[i])) {
      setNotice(t.restoreSame);
      setTab("links");
      return;
    }
    setIncoming({ copy });
  }, [applyCopy, t]);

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

  // A question asked at the end of the list (erase everything?) must be seen:
  // on a phone the list is long and the question sits at its end.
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
      setPrevious(saved.previous ?? null);
      setAvoidPrev(!!saved.avoidPrev);
      if (saved.draw) setTab("links");
    }
    // The organiser's copy of a draw ("#o=…"), taken from the address by the
    // page's <head> script too (never on a participant's page).
    const w2 = window as Window & { __rwpSantaCopy?: string };
    const copyCode = w2.__rwpSantaCopy ?? copyCodeFromHash(window.location.hash);
    delete w2.__rwpSantaCopy;
    if (copyCode && (code === undefined || code === null)) {
      try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
      receiveCopy(copyCode, saved);
    }
    setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    setLoaded(true);

    // A private link, or a copy, pasted in the address bar while the page is open.
    const onHash = () => {
      const kept = copyCodeFromHash(window.location.hash);
      if (kept && !document.documentElement.classList.contains("santa-reveal")) {
        try { history.replaceState(null, "", window.location.pathname + window.location.search); } catch { /* */ }
        receiveCopy(kept, readStore());
        return;
      }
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
    // (once: the copy and the saved group are read when the page opens)
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // The group is kept in this browser, and nowhere else.
  useEffect(() => {
    if (!loaded) return;
    try {
      const kept = Object.fromEntries(Object.entries(wishes).filter(([, w]) => w.trim())) as Wishes;
      const empty = !namesText.trim() && !rules.length && !draw && !noSwaps && !previous
        && !details.title && !details.budget && !details.date && !details.note && !Object.keys(kept).length;
      if (empty) localStorage.removeItem(STORE_KEY);
      else {
        const value: Stored = { names: namesText, rules, noSwaps, details, draw, wishes: kept, previous, avoidPrev };
        localStorage.setItem(STORE_KEY, JSON.stringify(value));
      }
    } catch { /* private browsing, storage full */ }
  }, [loaded, namesText, rules, noSwaps, details, draw, wishes, previous, avoidPrev]);

  // The organiser's budget sets the idea wheel under the tool.
  useEffect(() => {
    if (loaded && mode.kind === "organize") tellBudget(details.budget.trim());
  }, [loaded, mode.kind, details.budget]);

  const names = useMemo(() => parseNames(namesText), [namesText]);
  const dupes = useMemo(() => duplicateNames(names), [names]);
  // A file of names (Excel, CSV, text) replaces the list, one name per line.
  // A comma or a semicolon inside a name would cut it in two here: it becomes a space.
  const imp = importWords(lang);
  const importNames = useCallback((entries: ImportedEntry[]) => {
    setNamesText(entries.map((e) => e.pseudo.replace(/[,;]+/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).join("\n"));
    setError("");
    setNotice("");
  }, []);
  // Rules whose two people are still in the list.
  const liveRules = useMemo(
    () => rules.filter((r) => names.some((n) => sameName(n, r.a)) && names.some((n) => sameName(n, r.b))),
    [rules, names],
  );
  // The pairs of the previous draw whose two people are still in the list.
  const prevLive = useMemo(() => pairsAmong(previous, names), [previous, names]);
  const avoiding = avoidPrev && prevLive.length > 0;
  const stamp = useMemo(
    () => stampOf(names, liveRules, noSwaps, details, wishes, avoiding && previous ? previous.at : 0),
    [names, liveRules, noSwaps, details, wishes, avoiding, previous],
  );
  const stale = !!draw && !madeFrom(draw, stamp);
  // A draw of an earlier season is drawn again, not updated.
  const lastSeason = !!draw && Date.now() - draw.at > SEASON;

  // What changed since the draw, for the organiser to see before updating.
  const change = useMemo(() => {
    if (!draw || !stale) return null;
    const here = (n: string) => names.some((m) => sameName(m, n));
    const shown = shownBy(draw);
    const wishesChanged = draw.names.some((n) => here(n) && (shown.wishes[nameKey(n)] ?? "") !== (wishes[nameKey(n)] ?? "").trim());
    // The rules: the stamp the draw would have today with its own names, details and wishes.
    const ownRules = liveRules.filter((r) => draw.names.some((n) => sameName(n, r.a)) && draw.names.some((n) => sameName(n, r.b)));
    const ownAvoid = avoidPrev && previous && pairsAmong(previous, draw.names).length ? previous.at : 0;
    return {
      gone: draw.names.filter((n) => !here(n)),
      added: names.filter((n) => !draw.names.some((m) => sameName(m, n))),
      details: JSON.stringify(shown.details) !== JSON.stringify(trimDetails(details)),
      wishes: wishesChanged,
      rules: !madeFrom(draw, stampOf(draw.names, ownRules, noSwaps, shown.details, shown.wishes, ownAvoid)),
    };
  }, [draw, stale, names, liveRules, noSwaps, details, wishes, avoidPrev, previous]);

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

  // The rules as [giver, receiver] positions in `list`, with the pairs of the
  // previous draw that nobody may draw again.
  const exclusionsFor = useCallback((list: string[], prevPairs: [string, string][]) => {
    const index = (name: string) => list.findIndex((n) => sameName(n, name));
    const exclusions: Exclusion[] = [];
    for (const r of liveRules) {
      const a = index(r.a);
      const b = index(r.b);
      if (a < 0 || b < 0 || a === b) continue;
      exclusions.push([a, b]);
      if (r.both) exclusions.push([b, a]);
    }
    for (const [g, r] of prevPairs) {
      const a = index(g);
      const b = index(r);
      if (a >= 0 && b >= 0 && a !== b) exclusions.push([a, b]);
    }
    return exclusions;
  }, [liveRules]);

  // The draw is shown once the wheel has stopped (or was taken off the page meanwhile).
  const finish = useCallback(() => {
    window.clearTimeout(spinTimer.current);
    setSpinning(false);
    const commit = pending.current;
    pending.current = null;
    commit?.();
  }, []);
  useEffect(() => () => window.clearTimeout(spinTimer.current), []);

  // On a phone the wheel can be above what was just pressed: bring it into view for its spin.
  const showStage = useCallback(() => {
    requestAnimationFrame(() => {
      const stage = stageRef.current;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      if (r.top < 48 || r.bottom > window.innerHeight) stage.scrollIntoView({ block: "center", behavior: "smooth" });
    });
  }, []);

  // On a phone the list of links takes the place of the names, above the
  // wheel, and pushes it down the page: the wheel and its "draw done" ticket
  // stay in view (set before the browser paints the longer page).
  useBeforePaint(() => {
    if (!doneOpen) return;
    const stage = stageRef.current;
    if (!stage || typeof window.matchMedia !== "function" || !window.matchMedia("(max-width: 1023.98px)").matches) return;
    const r = stage.getBoundingClientRect();
    if (r.top < 48 || r.bottom > window.innerHeight) stage.scrollIntoView({ block: "center", behavior: "auto" });
  }, [doneOpen]);

  /** A new draw. `avoidChoice`: nobody draws the same person as in the draw it replaces.
   *  `undo`: the draw it replaces, offered back with "Undo" once the wheel has stopped. */
  const run = useCallback((avoidChoice?: boolean, undo?: { draw: StoredDraw; previous: Previous | null; avoidPrev: boolean }) => {
    if (pending.current) return;
    const issue = problem();
    if (issue) {
      setAsk("");
      setError(issue);
      setTab("group");
      requestAnimationFrame(() => namesRef.current?.focus());
      return;
    }
    // The draw being replaced becomes "the previous draw" once its links went out.
    const prev: Previous | null = draw && wasUsed(draw) ? { at: draw.at, pairs: pairsOf(draw) } : previous;
    let avoid = (avoidChoice ?? avoidPrev) && !!prev;
    let prevPairs = avoid ? pairsAmong(prev, names) : [];
    let result = drawSanta(names.length, { exclusions: exclusionsFor(names, prevPairs), noSwaps });
    // Only the pairs of the draw being replaced stand in the way (a small group
    // with rules): the draw goes on without that wish rather than stopping.
    if (result.ok === false && prevPairs.length) {
      const plain = drawSanta(names.length, { exclusions: exclusionsFor(names, []), noSwaps });
      if (plain.ok) { result = plain; prevPairs = []; avoid = false; }
    }
    // (compared with false: the type narrows without strict null checks too)
    if (result.ok === false) {
      setAsk("");
      setError(result.reason === "few" ? t.needThree : result.reason === "impossible" ? (prevPairs.length ? t.impossiblePrev : t.impossible) : t.hard);
      setTab("group");
      return;
    }
    const d = trimDetails(details);
    const codes = names.map((from, i) => {
      const to = names[result.to[i]];
      return encodeTicket({ from, to, wheel: wheelFor(names, i, result.to[i]), ...d, wish: (wishes[nameKey(to)] ?? "").trim() });
    });
    const next: StoredDraw = {
      names, to: result.to, codes, sent: names.map(() => false), at: Date.now(),
      stamp: stampOf(names, liveRules, noSwaps, details, wishes, prevPairs.length && prev ? prev.at : 0),
    };
    const commit = () => {
      setPrevious(prev);
      setAvoidPrev(avoid);
      setDraw(next);
      setUndoSlot(undo ?? null);
      setSpoiler(false);
      setTab("links");
      setDoneOpen(true);
      setConfetti(true);
      if (soundAllowed()) playMusicBox("chime");
    };
    setError("");
    setNotice("");
    setAsk("");
    setDoneOpen(false);
    // "Reduce motion": no spin, the links at once.
    if (reducedMotion()) {
      commit();
      showPanel();
      return;
    }
    // The wheel turns; the links come when it stops (and, should the wheel
    // never say so, a little after it was due to).
    pending.current = commit;
    setSpinning(true);
    showStage();
    window.clearTimeout(spinTimer.current);
    spinTimer.current = window.setTimeout(finish, DRAW_SPIN_S * 1000 + 1500);
  }, [problem, draw, previous, avoidPrev, names, exclusionsFor, liveRules, noSwaps, details, wishes, t, showPanel, showStage, finish, playMusicBox]);

  // The group changed after the draw: everyone keeps the name they drew,
  // except the people the change affects (lib/santaUpdate.ts).
  const update = useCallback(() => {
    if (!draw) return;
    const issue = problem();
    if (issue) {
      setError(issue);
      setTab("group");
      requestAnimationFrame(() => namesRef.current?.focus());
      return;
    }
    const res = mendDraw({ oldNames: draw.names, oldTo: draw.to, names, exclusions: exclusionsFor(names, avoiding ? prevLive : []), noSwaps });
    if (res.ok === false) {
      setError(res.reason === "few" ? t.needThree : res.reason === "impossible" ? t.impossible : t.hard);
      setTab("group");
      return;
    }
    const d = trimDetails(details);
    const ticketOf = (g: number): SantaTicket => {
      const to = names[res.to[g]];
      return { from: names[g], to, wheel: [], ...d, wish: (wishes[nameKey(to)] ?? "").trim() };
    };
    const before = names.map((n) => draw.names.findIndex((m) => sameName(m, n)));
    const diffs = names.map((_, g) => ticketDiff(before[g] >= 0 ? decodeTicket(draw.codes[before[g]]) : null, ticketOf(g)));
    const { quiet, renew } = renewal({
      oldNames: draw.names, oldTo: draw.to, names,
      changed: diffs.map((x) => x.any), changedBesidesReceiver: diffs.map((x) => x.besidesReceiver),
    });
    const fresh = new Set(renew);
    const keep = (g: number) => !fresh.has(g) && before[g] >= 0;
    const commit = () => {
    setUndoSlot(null);
    setDraw({
      names,
      to: res.to,
      codes: names.map((_, g) => (keep(g) ? draw.codes[before[g]] : encodeTicket({ ...ticketOf(g), wheel: wheelFor(names, g, res.to[g]) }))),
      sent: names.map((_, g) => (keep(g) ? draw.sent[before[g]] : false)),
      renewed: names.map((_, g) => (keep(g) ? !!draw.renewed?.[before[g]] : true)),
      at: draw.at,
      updated: renew.length ? Date.now() : draw.updated,
      stamp,
    });
    setError("");
    setAsk("");
    setSpoiler(false);
    setTab("links");
    setNotice(quiet ? t.updatedQuiet(renew.length) : t.updatedAll(names.length - res.moved.length, names.length));
    showPanel();
    };
    // The wheel turns for an update as for a draw (no spin when motion is reduced).
    if (reducedMotion()) { commit(); return; }
    setError("");
    setNotice("");
    pending.current = commit;
    setSpinning(true);
    showStage();
    window.clearTimeout(spinTimer.current);
    spinTimer.current = window.setTimeout(finish, DRAW_SPIN_S * 1000 + 1500);
  }, [draw, problem, names, exclusionsFor, avoiding, prevLive, noSwaps, details, wishes, stamp, t, showPanel, showStage, finish]);

  // A new draw at once: the wheel turns, every link changes, and "Undo" brings
  // the draw it replaced back. Once links of that draw went out, nobody draws
  // the person they had in it (when the group's rules allow it).
  const redraw = useCallback(() => {
    if (!draw || pending.current) return;
    setDoneOpen(false);
    setTab("links");
    run(wasUsed(draw) ? true : undefined, { draw, previous, avoidPrev });
  }, [draw, previous, avoidPrev, run]);

  const takeBack = useCallback(() => {
    if (!undoSlot || pending.current) return;
    setDraw(undoSlot.draw);
    setPrevious(undoSlot.previous);
    setAvoidPrev(undoSlot.avoidPrev);
    setUndoSlot(null);
    setNotice("");
    setDoneOpen(false);
    setTab("links");
  }, [undoSlot]);

  // The wheel pressed before the group is ready: it turns all the same (a
  // trial spin, nothing is drawn), then the names field says what it needs.
  const trySpin = useCallback(() => {
    if (pending.current) return;
    const after = () => {
      const issue = problem();
      setTab("group");
      if (names.length < SANTA_MIN) { setError(""); setNotice(t.trySpin); }
      else { setNotice(""); setError(issue); }
      requestAnimationFrame(() => {
        const field = namesRef.current;
        if (!field) return;
        field.focus({ preventScroll: true });
        const r = field.getBoundingClientRect();
        if (r.top < 56 || r.bottom > window.innerHeight) field.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
      });
    };
    setError("");
    setNotice("");
    setDoneOpen(false);
    if (reducedMotion()) { after(); return; }
    pending.current = after;
    setSpinning(true);
    // on a phone the wheel is under the form: it comes into view for its spin
    showStage();
    window.clearTimeout(spinTimer.current);
    spinTimer.current = window.setTimeout(finish, DRAW_SPIN_S * 1000 + 1500);
  }, [problem, names.length, t, finish, showStage]);

  // The wheel and the big button do the same thing, and never ask first: the
  // first draw (or a trial spin while the group is not ready), then the update
  // of a changed group, otherwise a new draw that "Undo" can take back.
  const launch = useCallback(() => {
    if (pending.current) return;
    if (!draw) {
      if (problem()) { trySpin(); return; }
      run();
      return;
    }
    setDoneOpen(false);
    setTab("links");
    if (stale && !lastSeason) update();
    else redraw();
  }, [draw, problem, trySpin, run, stale, lastSeason, update, redraw]);

  const eraseAll = useCallback(() => {
    setNamesText("");
    setRules([]);
    setNoSwaps(false);
    setDetails(EMPTY_DETAILS);
    setWishes({});
    setDraw(null);
    setPrevious(null);
    setAvoidPrev(false);
    setNotice("");
    setAsk("");
    setSpoiler(false);
    setError("");
    setDoneOpen(false);
    setTab("group");
    requestAnimationFrame(() => namesRef.current?.focus());
  }, []);

  // The organiser's copy: this browser's group and draw, as a private link.
  const copyOfGroup = useCallback((): SantaCopy => {
    const shown = draw ? shownBy(draw) : null;
    return {
      namesText, rules, noSwaps, details, wishes, previous, avoidPrev,
      draw: draw && shown ? {
        names: draw.names, to: draw.to, sent: draw.sent, renewed: draw.renewed ?? draw.names.map(() => false),
        at: draw.at, updated: draw.updated,
        stamp: draw.stamp.startsWith("#") ? draw.stamp : fingerprint(draw.stamp),
        shown: shown.details, wishes: shown.byReceiver,
      } : null,
    };
  }, [namesText, rules, noSwaps, details, wishes, previous, avoidPrev, draw]);
  const keepLink = useMemo(
    () => (draw && typeof window !== "undefined" ? `${window.location.origin}${window.location.pathname}#${COPY_PARAM}=${encodeCopy(copyOfGroup())}` : ""),
    [draw, copyOfGroup],
  );
  // For the day of the exchange: the wheel of the language's home page with the
  // group's first names on it and a title, in the fragment that wheel reads
  // (hooks/useShareableURL.ts: "#entries=a,b,c&title=…"; what follows "#" is
  // never sent to a server). The names alone, in the order the organiser wrote
  // them: nothing of the draw, so nothing of who gives to whom.
  const dayWheel = useMemo(() => {
    if (!draw) return "";
    const entries = draw.names.map((n) => n.replace(/,/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
    if (entries.length < 2) return "";
    const params = new URLSearchParams();
    params.set("entries", entries.join(","));
    params.set("title", t.dayTitle);
    return `${homePath(lang)}#${params.toString()}`;
  }, [draw, lang, t]);
  const keepTimer = useRef<number>();
  const keepCopy = useCallback(async (which: "this" | "local") => {
    if (!keepLink || !(await copyText(keepLink))) return;
    setKeepCopied(which);
    window.clearTimeout(keepTimer.current);
    keepTimer.current = window.setTimeout(() => setKeepCopied(""), 2200);
  }, [keepLink]);
  const keepShare = useCallback(async () => {
    if (!keepLink) return;
    try { await navigator.share({ text: t.keepMessage(details.title.trim(), keepLink) }); } catch { /* closed */ }
  }, [keepLink, details.title, t]);
  useEffect(() => () => window.clearTimeout(keepTimer.current), []);

  const linkOf = useCallback((i: number) => {
    if (!draw) return "";
    return `${window.location.origin}${window.location.pathname}#${TICKET_PARAM}=${draw.codes[i]}`;
  }, [draw]);

  const markSent = useCallback((i: number, value = true) => {
    setDraw((d) => (d ? { ...d, sent: d.sent.map((s, k) => (k === i ? value : s)) } : d));
  }, []);

  // The message that carries a link: the first name, what it is, the link,
  // then the budget and the date when they are set (on a line of their own,
  // after the link: a chat app ends the address at the line break).
  const messageOf = useCallback((i: number) => {
    if (!draw) return "";
    const sep = t.locale.startsWith("fr") ? "\u00a0: " : ": ";
    const when = longDate(details.date, t.locale);
    const budget = details.budget.trim();
    const facts = [budget && `${t.rvBudget}${sep}${budget}`, when && `${t.rvDate}${sep}${when}`].filter(Boolean).join(" · ");
    return t.message(draw.names[i], details.title.trim(), linkOf(i)) + (facts ? `\n${facts}` : "");
  }, [draw, details.title, details.budget, details.date, linkOf, t]);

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

  // One person's name on the organiser's device, or a copy waiting to be
  // opened: the page shows that alone, not the first screen of the tool
  // (styles/santa-noel.css reads the class on <html>, which React does not draw).
  const solo = mode.kind === "organize" && ((!!draw && handover >= 0 && handover < draw.names.length) || !!incoming);
  useBeforePaint(() => {
    document.documentElement.classList.toggle("santa-solo", solo);
    return () => document.documentElement.classList.remove("santa-solo");
  }, [solo]);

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
    setNotice("");
  }, [ruleA, ruleB, ruleBoth]);

  // A participant's page.
  if (mode.kind === "reveal") {
    return (
      <div className="santa santa-revealer">
        <Reveal ticket={mode.ticket} code={mode.code} t={t} onOrganize={organize} tagLines={tagLines?.length ? tagLines : undefined} />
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
  // The organiser's chore is to send the links one by one: the next person
  // whose link has not gone out has the main button of the list.
  const nextUp = draw ? draw.sent.findIndex((sent) => !sent) : -1;
  const when = (at: number, time: boolean) => {
    try { return new Intl.DateTimeFormat(t.locale, time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(new Date(at)); }
    catch { return new Date(at).toLocaleString(); }
  };
  const drawnWhen = draw ? when(draw.at, true) : "";
  // A changed group: the big button updates the links; a new draw is asked for in the list.
  const updating = !!draw && stale && !lastSeason;
  // The big button is always the next thing to do: the names first, then the draw.
  const launchLabel = !draw ? t.draw : updating ? t.update : t.redraw;
  const ruleChoices = names.filter((n, i) => names.findIndex((m) => sameName(m, n)) === i);
  const edited = () => { setError(""); setNotice(""); };
  // Where the organiser is: 1 the names, 2 the draw, 3 the links.
  const step = draw && !spinning ? 3 : spinning || names.length >= SANTA_MIN ? 2 : 1;
  const allSent = !!draw && draw.sent.every(Boolean);
  const picks = budgetPicks(lang, region);
  // A prompt adds its words to a wish ("Size: "), and the field keeps the caret.
  const addPrompt = (key: string, fieldId: string, words: string) => {
    setWishes((w) => {
      const cur = (w[key] ?? "").trimEnd();
      return { ...w, [key]: Array.from(`${cur}${cur ? " · " : ""}${words}`).slice(0, WISH_MAX).join("") };
    });
    edited();
    requestAnimationFrame(() => {
      const field = document.getElementById(fieldId) as HTMLInputElement | null;
      field?.focus();
      field?.setSelectionRange(field.value.length, field.value.length);
    });
  };
  const rulesCount = liveRules.length + (noSwaps ? 1 : 0) + (avoiding ? 1 : 0);
  const usedDraw = !!draw && wasUsed(draw);
  const title = details.title.trim();
  const keepMail = keepLink
    ? `mailto:?subject=${encodeURIComponent(t.keepSubject(title))}&body=${encodeURIComponent(t.keepMessage(title, keepLink))}`
    : "";

  // A copy of a draw opened from its link, before it replaces this browser's group.
  if (incoming) {
    const copyOf = "copy" in incoming ? incoming.copy : null;
    const count = copyOf ? (copyOf.draw ? copyOf.draw.names.length : parseNames(copyOf.namesText).length) : 0;
    return (
      <div className="ws-bleed santa santa-organizer">
        <div className="santa-restore" role="dialog" aria-labelledby="santa-restore-title">
          <p className="santa-kicker">{t.rvKicker}</p>
          <h2 id="santa-restore-title" className="santa-restore-title">{copyOf ? t.restoreTitle : t.restoreBadTitle}</h2>
          {copyOf ? (
            <>
              <div className="santa-restore-card">
                {/* (a group without a title is told by its first names) */}
                <p className="santa-restore-name">{copyOf.details.title.trim() || firstNames(copyOf, t.locale)}</p>
                <p className="santa-restore-meta">
                  {t.count(count)}{copyOf.draw ? ` · ${t.drawnAt(when(copyOf.draw.at, false))}` : ""}
                </p>
              </div>
              <p className="santa-restore-text">{t.restoreReplace(`${title || t.rvKicker} (${t.count(names.length)})`)}</p>
              <div className="santa-restore-acts">
                <button type="button" className="btn-launch" onClick={() => applyCopy(copyOf)} autoFocus>{t.restoreYes}</button>
                <button type="button" className="santa-btn" onClick={() => setIncoming(null)}>{t.restoreNo}</button>
              </div>
              {keepLink && (
                <button type="button" className="santa-link" onClick={() => keepCopy("local")}>
                  <span aria-live="polite">{keepCopied === "local" ? t.keepCopied : t.restoreSaveFirst}</span>
                </button>
              )}
            </>
          ) : (
            <>
              <p className="santa-restore-text">{t.restoreBad}</p>
              <div className="santa-restore-acts">
                <button type="button" className="santa-btn is-main" onClick={() => setIncoming(null)} autoFocus>{t.close}</button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="ws-bleed santa santa-organizer">
      <div className="ws">
        <section ref={stageRef} className={`ws-stage${spinning ? " is-spinning" : ""}${doneOpen && draw ? " has-result" : ""}`}>
          <SpinningWheel
            participants={participants}
            isSpinning={spinning}
            onComplete={finish}
            onSpin={launch}
            onTick={() => { if (soundAllowed()) playTick("click"); }}
            mode="simple"
            winnersCount={1}
            spinDuration={DRAW_SPIN_S}
            hubLabel={t.hub}
            colors={NOEL_COLORS}
            skin={NOEL_SKIN}
            borderStyle="gold"
            frame={XMAS_FRAME}
          />
          {spinning && <button type="button" className="santa-skip" onClick={finish}>{t.skip}</button>}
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
          {/* The head of the panel: the three steps of a draw (names, draw,
              links). The first and the third open their part of the panel;
              the second is the launch button's business. */}
          <div className="ws-panel-head santa-flow" role="tablist">
            <button type="button" role="tab" id="santa-tab-group" aria-controls="santa-pane-group" aria-selected={tab === "group"} onClick={() => setTab("group")} className={`santa-flow-step ${step > 1 ? "is-done" : "is-current"}`}>
              <span className="santa-flow-label">
                {t.namesLabel}
                {names.length > 0 && <span className="panel-tab-count">{names.length}</span>}
              </span>
            </button>
            <span className={`santa-flow-mark ${step > 2 ? "is-done" : step === 2 ? "is-current" : ""}`} aria-hidden="true">
              <span className="santa-flow-label">{t.flowDraw}</span>
            </span>
            <button type="button" role="tab" id="santa-tab-links" aria-controls="santa-pane-links" aria-selected={tab === "links"} onClick={() => setTab("links")} className={`santa-flow-step ${allSent ? "is-done" : step === 3 ? "is-current" : ""}`}>
              <span className="santa-flow-label">
                {t.tabLinks}
                {draw && <span className="panel-tab-count">{sentCount}/{draw.names.length}</span>}
              </span>
            </button>
          </div>

          {tab === "group" && (
            <div className="ws-panel-body" role="tabpanel" id="santa-pane-group" aria-labelledby="santa-tab-group">
              {notice && !draw && <p className="santa-notice" role="status">{notice}</p>}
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
                  onChange={(e) => { setNamesText(e.target.value); edited(); }}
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

              {/* what is optional: rules, wishes, the event (one block of three rows) */}
              <div className="santa-opts">
              <details className="santa-more">
                <summary>{t.rulesTitle}{rulesCount > 0 && <span className="panel-tab-count">{rulesCount}</span>}</summary>
                <div className="santa-more-body">
                  <p className="santa-sub">{t.exclTitle}</p>
                  <p className="santa-fine">{ruleChoices.length < 2 ? t.exclEmpty : t.exclHint}</p>
                  {liveRules.length > 0 && (
                    <ul className="santa-rules">
                      {liveRules.map((r) => (
                        <li key={`${r.a}|${r.b}`}>
                          <span>{r.a} <i aria-hidden="true">{r.both ? "⇄" : "→"}</i><span className="sr-only"> {t.exclMid} </span> {r.b}{r.both && <span className="sr-only"> ({t.exclBoth})</span>}</span>
                          <button type="button" onClick={() => { setRules((list) => list.filter((x) => x !== r)); edited(); }} aria-label={t.exclRemove(r.a, r.b)}>×</button>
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
                    <input type="checkbox" className="switch" role="switch" checked={noSwaps} onChange={(e) => { setNoSwaps(e.target.checked); edited(); }} />
                  </label>
                  {previous && prevLive.length > 0 && (
                    <label className="santa-switch-row">
                      <span>{t.avoidPrev(dayOf(previous.at, t.locale))}</span>
                      <input type="checkbox" className="switch" role="switch" checked={avoidPrev} onChange={(e) => { setAvoidPrev(e.target.checked); edited(); }} />
                    </label>
                  )}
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
                        <li
                          key={nameKey(n)}
                          onFocus={() => setWishFocus(nameKey(n))}
                          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setWishFocus(""); }}
                        >
                          <span className="santa-wish-name" aria-hidden="true">{n}</span>
                          <input
                            id={`santa-wish-${i}`}
                            className="santa-input"
                            value={wishes[nameKey(n)] ?? ""}
                            maxLength={WISH_MAX}
                            // (an example on the first line only: the same words on every line were noise)
                            placeholder={i === 0 ? t.wishPh : undefined}
                            aria-label={t.wishFor(n)}
                            autoComplete="off"
                            onChange={(e) => { setWishes((w) => ({ ...w, [nameKey(n)]: e.target.value })); edited(); }}
                          />
                          {/* what helps whoever draws this name: ideas, a size, what to avoid */}
                          {wishFocus === nameKey(n) && (
                            <span className="santa-chips">
                              {t.wishPrompts.map(([label, words]) => (
                                <button
                                  key={label}
                                  type="button"
                                  className="santa-chip"
                                  // (the field keeps the focus, and a phone its keyboard)
                                  onPointerDown={(e) => e.preventDefault()}
                                  onClick={() => addPrompt(nameKey(n), `santa-wish-${i}`, words)}
                                >
                                  {label}
                                </button>
                              ))}
                            </span>
                          )}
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
                      onChange={(e) => { setDetails((d) => ({ ...d, title: e.target.value })); edited(); }} />
                  </div>
                  <div className="santa-two">
                    <div className="santa-field">
                      <label htmlFor="santa-budget" className="santa-label">{t.fBudget}</label>
                      <input id="santa-budget" className="santa-input" value={details.budget} maxLength={BUDGET_MAX} placeholder={t.fBudgetPh} autoComplete="off"
                        onChange={(e) => { setDetails((d) => ({ ...d, budget: e.target.value })); edited(); }} />
                    </div>
                    <div className="santa-field">
                      <label htmlFor="santa-date" className="santa-label">{t.fDate}</label>
                      <input id="santa-date" type="date" className="santa-input" value={details.date}
                        onChange={(e) => { setDetails((d) => ({ ...d, date: e.target.value })); edited(); }} />
                    </div>
                  </div>
                  {/* the amounts people set most, one tap each */}
                  <div className="santa-chips" role="group" aria-label={t.fBudget}>
                    {picks.map((amount) => (
                      <button
                        key={amount}
                        type="button"
                        className="santa-chip"
                        aria-pressed={details.budget.trim() === amount}
                        onClick={() => { setDetails((d) => ({ ...d, budget: d.budget.trim() === amount ? "" : amount })); edited(); }}
                      >
                        {amount}
                      </button>
                    ))}
                  </div>
                  <div className="santa-field">
                    <label htmlFor="santa-note" className="santa-label">{t.fNote}</label>
                    <textarea id="santa-note" className="santa-input" rows={2} value={details.note} maxLength={NOTE_MAX} placeholder={t.fNotePh}
                      onChange={(e) => { setDetails((d) => ({ ...d, note: e.target.value })); edited(); }} />
                  </div>
                </div>
              </details>
              </div>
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
                    {draw.updated && <p className="santa-updated">{t.updatedOn(when(draw.updated, false))}</p>}
                    {/* how far the sending is (the count beside it says it in words) */}
                    <span className="santa-progress" aria-hidden="true"><i style={{ width: `${(sentCount / Math.max(1, draw.names.length)) * 100}%` }} /></span>
                  </div>
                  {notice && <p className="santa-notice" role="status">{notice}</p>}
                  {undoSlot && !spinning && (
                    <p className="santa-notice santa-undo" role="status">
                      <span>{t.redrawWarn}</span>
                      <button type="button" className="santa-link" onClick={takeBack}>{t.undo}</button>
                    </p>
                  )}
                  {lastSeason && <p className="santa-stale">{t.oldDraw(dayOf(draw.at, t.locale))}</p>}
                  {stale && change && !lastSeason ? (
                    <div className="santa-change">
                      <p className="santa-change-title" role="status">{t.changedTitle}</p>
                      <ul className="santa-change-list">
                        {change.gone.length > 0 && <li>{t.changedGone(listOf(change.gone, t.locale), change.gone.length)}</li>}
                        {change.added.length > 0 && <li>{t.changedAdded(listOf(change.added, t.locale), change.added.length)}</li>}
                        {change.details && <li>{t.changedDetails}</li>}
                        {change.wishes && <li>{t.changedWishes}</li>}
                        {change.rules && <li>{t.changedRules}</li>}
                      </ul>
                      <div className="santa-change-acts">
                        <button type="button" className="santa-btn is-main" onClick={update}>{t.update}</button>
                        <button type="button" className="santa-btn" onClick={redraw}>{t.redrawAll}</button>
                      </div>
                      <p className="santa-fine">{t.updateHint}</p>
                    </div>
                  ) : stale ? (
                    <p className="santa-stale" role="status">{t.stale}</p>
                  ) : null}
                  <p className="santa-fine">{t.linksIntro}</p>
                  {/* One link after the other: the main button always holds the
                      next person to send to (the share sheet of a phone; the
                      message copied elsewhere), and moves on once it is done. */}
                  {!stale && (nextUp >= 0 || copied >= 0) && (() => {
                    const who = copied >= 0 && copied < draw.names.length ? copied : nextUp;
                    const done = copied === who;
                    return (
                      <div className="santa-next">
                        <button type="button" className="btn-launch is-share" onClick={() => (canShare ? share(who) : copy(who))} disabled={done}>
                          <span aria-live="polite">{canShare ? t.send : done ? t.copied : t.copy}</span>
                          <span className="santa-next-name">{draw.names[who]}</span>
                        </button>
                      </div>
                    );
                  })()}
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
                              {draw.sent[i]
                                ? <span className="santa-sent">{t.sentTag}</span>
                                : draw.renewed?.[i] && <span className="santa-sent is-new">{t.newTag}</span>}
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

                  {/* The organiser's copy: the draw survives a browser that forgets it. */}
                  <div className="santa-keep">
                    <p className="santa-keep-title">{t.keepTitle}</p>
                    <p className="santa-fine">{t.keepText}</p>
                    <div className="santa-acts">
                      {canShare && <button type="button" className="santa-btn is-main" onClick={keepShare}>{t.send}</button>}
                      <button type="button" className={`santa-btn ${canShare ? "" : "is-main"}`} onClick={() => keepCopy("this")}>
                        <span aria-live="polite">{keepCopied === "this" ? t.keepCopied : t.keepCopy}</span>
                      </button>
                      {/* (a mail app cuts addresses that are too long) */}
                      {!canShare && keepMail && keepMail.length < 1900 && <a className="santa-btn" href={keepMail}>{t.keepMail}</a>}
                    </div>
                  </div>

                  {/* For the day itself, once the links are sent: who opens their present
                      first? One quiet line opens the wheel of the home page in another tab
                      (this page keeps its links), the first names already on it. */}
                  {dayWheel && (
                    <a className="santa-day" href={dayWheel} target="_blank" rel="noopener">
                      <ToolChip name="wheel" size="sm" />
                      <span>{t.dayLine}</span>
                    </a>
                  )}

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
                      <button type="button" className="santa-btn" onClick={redraw}>{t.redraw}</button>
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
                <button type="button" className="btn-launch" onClick={launch} disabled={spinning}>{launchLabel}</button>
              </div>
              {/* beside the tool: where the draw happens, who sees what, and the way to how it works */}
              <p className="santa-fine">{updating ? t.updateHint : t.drawFoot} <a className="santa-how" href="#how">{t.how}</a></p>
            </div>
          )}
        </aside>
      </div>
      <ConfettiEffect active={confetti} variant="snow" onComplete={() => setConfetti(false)} />
    </div>
  );
};

/** `tagLines`: the page's card lines, offered on a participant's printed gift tag. */
const SecretSantaIsland = ({ lang = "en", tagLines }: { lang?: string; tagLines?: string[] }) => (
  <LanguageProvider initial={lang}>
    <SecretSantaInner lang={lang} tagLines={tagLines} />
  </LanguageProvider>
);

export default SecretSantaIsland;
