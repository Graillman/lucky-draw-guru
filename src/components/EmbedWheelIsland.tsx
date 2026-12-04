import { useCallback, useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { SpinningWheel } from "@/components/SpinningWheel";
import { ConfettiEffect } from "@/components/ConfettiEffect";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { EMBED_CREDIT, EMBED_HOME, EMBED_LAUNCH, EMBED_MAX_LENGTH, EMBED_ORIGIN, type EmbedLang, isEmbedLang, parseNames } from "@/lib/embedWheel";

// The wheel other sites show in an iframe (/embed). Everything comes from the
// address, written by the builder on /spin-wheel-widget:
//   names  entries, separated by commas, or by new lines when a name has a comma
//   title  optional heading above the wheel
//   lang   en, fr, es, pt, de or it
//   theme  dark (light otherwise, whatever the visitor's system uses: the frame
//          sits in someone else's page)
// Nothing is stored and nothing is sent anywhere: the list lives in the link.
// The result sits on the wheel, so the frame never needs more height.
// Rendered in the browser only (client:only), since the server cannot know the address.

const EXAMPLE = ["Alice", "Bruno", "Clara", "David", "Emma", "Fatima"];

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
    names: names.length >= 2 ? names : EXAMPLE,
    title: (params.get("title") ?? "").trim().slice(0, EMBED_MAX_LENGTH),
    lang,
  };
}

const EmbedWheelInner = ({ title, lang, initial }: { title: string; lang: EmbedLang; initial: string[] }) => {
  const tx = TEXT[lang];
  const [entries, setEntries] = useState(initial);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [confetti, setConfetti] = useState(false);
  const canSpin = !isSpinning && entries.length >= 2;
  // The same array until the list changes: the wheel is not handed a new list
  // on every render (the confetti ending, the ticket closing…).
  const participants = useMemo(() => entries.map((pseudo) => ({ pseudo, weight: 1 })), [entries]);
  const endConfetti = useCallback(() => setConfetti(false), []);

  const spin = useCallback(() => {
    if (!canSpin) return;
    setWinner(null);
    setIsSpinning(true);
  }, [canSpin]);

  const handleComplete = useCallback((drawn: string[]) => {
    setIsSpinning(false);
    setWinner(drawn[0] ?? null); // the wheel itself plays the tap on phones
    setConfetti(true);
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
    setEntries(initial);
    setWinner(null);
  };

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
        {entries.length < initial.length && (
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
