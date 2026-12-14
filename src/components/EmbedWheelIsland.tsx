import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { EMBED_CREDIT, EMBED_HOME, EMBED_LAUNCH, EMBED_MAX_ENTRIES, EMBED_MAX_LENGTH, EMBED_ORIGIN, type EmbedLang, isEmbedLang, parseNames } from "@/lib/embedWheel";
import { worldNames } from "@/i18n/worldNames";

// The wheel other sites show in an iframe (/embed). Everything comes from the
// address, written by the builder on /spin-wheel-widget:
//   names  entries, separated by commas, or by new lines when a name has a comma
//   title  optional heading above the wheel
//   lang   en, fr, es, pt, de or it
//   theme  dark (light otherwise, whatever the visitor's system uses: the frame
//          sits in someone else's page)
// Nothing is stored and nothing is sent anywhere: the list lives in the link.
// The result sits on the wheel, so the frame never needs more height.
//
// The page that shows the frame can follow the wheel and steer it
// (window.postMessage, documented on /spin-wheel-widget):
//   the frame tells its parent  {source: "realwheelpicker", type: "rwp:ready" | "rwp:entries", entries}
//                               {source: "realwheelpicker", type: "rwp:spin"}
//                               {source: "realwheelpicker", type: "rwp:result", winner, entries}
//   and obeys its parent only   {type: "rwp:spin"}, {type: "rwp:setEntries", entries: [...]},
//                               {type: "rwp:removeWinner"}, {type: "rwp:reset"}
// Names sent in are cleaned as in the address (trimmed, at most 60 characters
// each and 200 names). Nothing else in a message is read.
// Rendered in the browser only (client:only), since the server cannot know the address.


const TEXT: Record<EmbedLang, { winner: string; again: string; remove: string; close: string; reset: string }> = {
  en: { winner: "Winner", again: "Spin again", remove: "Remove from the wheel", close: "Close", reset: "Put all names back" },
  fr: { winner: "Gagnant", again: "Relancer", remove: "Retirer de la roue", close: "Fermer", reset: "Remettre tous les noms" },
  es: { winner: "Ganador", again: "Girar de nuevo", remove: "Quitar de la ruleta", close: "Cerrar", reset: "Volver a poner todos los nombres" },
  pt: { winner: "Vencedor", again: "Girar de novo", remove: "Remover da roleta", close: "Fechar", reset: "Restaurar todos os nomes" },
  de: { winner: "Gewinner", again: "Noch einmal drehen", remove: "Vom Rad nehmen", close: "Schließen", reset: "Alle Namen wiederherstellen" },
  it: { winner: "Vincitore", again: "Gira di nuovo", remove: "Togli dalla ruota", close: "Chiudi", reset: "Rimetti tutti i nomi" },
};

function readAddress() {
  const params = new URLSearchParams(window.location.search);
  const names = parseNames(params.get("names") ?? "");
  const asked = params.get("lang");
  const lang: EmbedLang = isEmbedLang(asked) ? asked : "en";
  // The wheel's hub label follows <html lang>: set it before the first render.
  document.documentElement.lang = lang;
  return {
    // (none given: the site's example names, as the wheel's language writes them)
    names: names.length >= 2 ? names : worldNames(lang),
    title: (params.get("title") ?? "").trim().slice(0, EMBED_MAX_LENGTH),
    lang,
  };
}

/** A message to the page that shows the frame (none when the wheel is opened on its own). */
function tell(type: string, data: Record<string, unknown> = {}) {
  if (window.parent === window) return;
  try {
    window.parent.postMessage({ source: "realwheelpicker", type, ...data }, "*");
  } catch {
    /* a parent that cannot be reached */
  }
}

/** The names of an "rwp:setEntries" message, cleaned as the address's; null when unusable. */
function namesFrom(value: unknown): string[] | null {
  if (!Array.isArray(value)) return null;
  const names = value
    .filter((x): x is string => typeof x === "string")
    .map((n) => n.trim().slice(0, EMBED_MAX_LENGTH))
    .filter(Boolean)
    .slice(0, EMBED_MAX_ENTRIES);
  return names.length >= 2 ? names : null;
}

const EmbedWheelInner = ({ title, lang, initial }: { title: string; lang: EmbedLang; initial: string[] }) => {
  const tx = TEXT[lang];
  // The full list: the address's, or the last one sent by the parent page.
  const [base, setBase] = useState(initial);
  const [entries, setEntries] = useState(initial);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);
  const canSpin = !isSpinning && entries.length >= 2;
  // The same array until the list changes: the wheel is not handed a new list
  // on every render (the confetti ending, the ticket closing…).
  const participants = useMemo(() => entries.map((pseudo) => ({ pseudo, weight: 1 })), [entries]);
  const endConfetti = useCallback(() => setConfetti(false), []);

  const entriesRef = useRef(entries);
  entriesRef.current = entries;

  const spin = useCallback(() => {
    if (!canSpin) return;
    setWinner(null);
    setIsSpinning(true);
    tell("rwp:spin");
  }, [canSpin]);

  const handleComplete = useCallback((drawn: string[]) => {
    setIsSpinning(false);
    setWinner(drawn[0] ?? null); // the wheel itself plays the tap on phones
    setConfetti(true);
    tell("rwp:result", { winner: drawn[0] ?? null, entries: entriesRef.current });
  }, []);

  // One occurrence only: a name entered twice keeps its second chance.
  const removeWinner = () => {
    if (winner === null) return;
    setEntries((list) => {
      const i = list.indexOf(winner);
      return i < 0 ? list : [...list.slice(0, i), ...list.slice(i + 1)];
    });
    setWinner(null);
  };

  const putBack = () => {
    setEntries(base);
    setWinner(null);
  };

  // The parent page hears of the list at the start and after each change.
  const ready = useRef(false);
  useEffect(() => {
    tell(ready.current ? "rwp:entries" : "rwp:ready", { entries });
    ready.current = true;
  }, [entries]);

  // Orders from the parent page (and from no other window).
  const actions = useRef({ spin, removeWinner, putBack, spinning: isSpinning });
  actions.current = { spin, removeWinner, putBack, spinning: isSpinning };
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (window.parent === window || e.source !== window.parent) return;
      const d = e.data as { type?: unknown; entries?: unknown } | null;
      if (!d || typeof d !== "object" || typeof d.type !== "string") return;
      const a = actions.current;
      if (d.type === "rwp:spin") a.spin();
      else if (d.type === "rwp:removeWinner" && entriesRef.current.length > 2) a.removeWinner();
      else if (d.type === "rwp:reset") a.putBack();
      else if (d.type === "rwp:setEntries" && !a.spinning) {
        const names = namesFrom(d.entries);
        if (!names) return;
        setBase(names);
        setEntries(names);
        setWinner(null);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Space or Enter spins, Escape closes the result. Keys typed on a button or
  // a link keep their own meaning.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setWinner(null);
        return;
      }
      if (e.key !== " " && e.key !== "Enter") return;
      const el = e.target as HTMLElement | null;
      if (el?.closest?.("button, a, input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      spin();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [spin]);

  return (
    <main className="embed-wheel">
      {title && <h1 className="tool-title">{title}</h1>}
      {/* The stage takes the height left by the title, the button and the
          credit line, whatever the frame; the wheel fills it (cq units). */}
      <div className="embed-stage">
        <div className="wheel-stage">
          <SpinningWheel
            participants={participants}
            isSpinning={isSpinning}
            onComplete={handleComplete}
            onSpin={spin}
            mode="simple"
            winnersCount={1}
            displaySize="max(160px, min(100cqw, 100cqh - 16px, 560px))"
          />
          {winner !== null && (
            <div
              className="embed-result"
              onClick={(e) => {
                if (e.target === e.currentTarget) setWinner(null);
              }}
            >
              <div className="embed-ticket">
                <button type="button" className="embed-close" onClick={() => setWinner(null)} aria-label={tx.close}>
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
                <p className="ticket-kicker">{tx.winner}</p>
                <p className="embed-name">{winner}</p>
                <div className="embed-actions">
                  <button type="button" className="ticket-btn ticket-btn-solid" onClick={spin}>
                    {tx.again}
                  </button>
                  {entries.length > 2 && (
                    <button type="button" className="ticket-btn" onClick={removeWinner}>
                      {tx.remove}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {winner !== null ? `${tx.winner}: ${winner}` : ""}
      </p>
      <button type="button" className="btn-launch" onClick={spin} disabled={!canSpin}>
        {EMBED_LAUNCH[lang]}
      </button>
      <p className="embed-foot">
        {entries.length < base.length && (
          <button type="button" onClick={putBack}>{tx.reset}</button>
        )}
        <span>
          {EMBED_CREDIT[lang]}{" "}
          <a href={`${EMBED_ORIGIN}${EMBED_HOME[lang]}`} target="_blank" rel="noopener">
            Real Wheel Picker
          </a>
        </span>
      </p>
      <ConfettiEffect active={confetti} onComplete={endConfetti} />
    </main>
  );
};

const EmbedWheelIsland = () => {
  const [address] = useState(readAddress);
  return (
    <LanguageProvider initial={address.lang}>
      <EmbedWheelInner title={address.title} lang={address.lang} initial={address.names} />
    </LanguageProvider>
  );
};

export default EmbedWheelIsland;
