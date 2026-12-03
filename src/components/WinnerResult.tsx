import { useEffect, useState, type CSSProperties } from "react";
import { Copy, Share2, Check, Twitter, X, RotateCw } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";

// Words and date format printed on the result ticket.
const TICKET_TEXT: Record<string, { date: string; time: string; entries: string; backups: string; locale: string }> = {
  en: { date: "Date", time: "Time", entries: "Entries", backups: "Backups, in order", locale: "en-US" },
  fr: { date: "Date", time: "Heure", entries: "Entrées", backups: "Suppléants, dans l'ordre", locale: "fr-FR" },
  es: { date: "Fecha", time: "Hora", entries: "Entradas", backups: "Suplentes, por orden", locale: "es-ES" },
  de: { date: "Datum", time: "Uhrzeit", entries: "Einträge", backups: "Nachrücker, der Reihe nach", locale: "de-DE" },
  pt: { date: "Data", time: "Hora", entries: "Entradas", backups: "Suplentes, por ordem", locale: "pt-BR" },
  it: { date: "Data", time: "Ora", entries: "Partecipanti", backups: "Riserve, in ordine", locale: "it-IT" },
};

// The banner of the winning ticket, and the draw number on its stub.
const WIN_TEXT: Record<string, { one: string; many: string; draw: string; key: string }> = {
  en: { one: "Winner!", many: "Winners!", draw: "Draw", key: "Space" },
  fr: { one: "Gagnant\u202f!", many: "Gagnants\u202f!", draw: "Tirage", key: "Espace" },
  es: { one: "¡Ganador!", many: "¡Ganadores!", draw: "Sorteo", key: "Espacio" },
  de: { one: "Gewinner!", many: "Gewinner!", draw: "Ziehung", key: "Leertaste" },
  pt: { one: "Vencedor!", many: "Vencedores!", draw: "Sorteio", key: "Espaço" },
  it: { one: "Vincitore!", many: "Vincitori!", draw: "Estrazione", key: "Spazio" },
};

// Text on the winner's colour: ink on light paints, cream on dark ones.
function inkFor(color: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(color.trim());
  if (!m) return "#fffdf8";
  const n = parseInt(m[1], 16);
  const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
  const L = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
  return 1.05 / (L + 0.05) < 3 ? "#1d1b22" : "#fffdf8";
}

// The name-tag sticker shown by the name wheels (see .name-badge).
const BADGE_TEXT: Record<string, [string, string]> = {
  en: ["HELLO", "my name is"], fr: ["BONJOUR", "je m'appelle"], es: ["HOLA", "me llamo"], de: ["HALLO", "ich heiße"],
  pt: ["OLÁ", "meu nome é"], it: ["CIAO", "mi chiamo"], pl: ["CZEŚĆ", "mam na imię"], nl: ["HALLO", "mijn naam is"],
  tr: ["MERHABA", "benim adım"], zh: ["你好", "我的名字是"],
};

interface WinnerResultProps {
  winners: string[];
  onRelaunch: () => void;
  onRemoveWinnersAndRespin?: () => void;
  canRemoveWinners?: boolean;
  drawTitle?: string;
  mode?: "simple" | "advanced";
  /** The last `backups` names are backup winners, used in that order if a winner does not answer. */
  backups?: number;
  /** Number of entries in the draw, printed on the ticket. */
  entries?: number;
  /** A single winner is shown on a name-tag sticker (name wheels). */
  badge?: boolean;
  /** Shown on top of the wheel, on a veil: a click on the veil, Escape or the cross closes it. */
  overlay?: boolean;
  onClose?: () => void;
  /** Colour of the winning slice: the ticket's banner and the rays take it. */
  accent?: string;
  /** Number of this draw in the session, printed on the stub. */
  drawNumber?: number;
  /** Text of the big button, when "spin again" does not fit (the roulette). */
  againLabel?: string;
}

const WinnerResult = ({ 
  winners, 
  onRelaunch, 
  onRemoveWinnersAndRespin,
  canRemoveWinners = false,
  drawTitle, 
  mode = "simple",
  backups = 0,
  entries,
  badge = false,
  overlay = false,
  onClose,
  accent,
  drawNumber,
  againLabel,
}: WinnerResultProps) => {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  // Moment the result appeared: printed on the ticket.
  const [stamp] = useState(() => new Date());

  const extra = EXTRA_UI[language];
  const facts = TICKET_TEXT[language]
    ?? (extra ? { date: extra.home.tDate, time: extra.home.tTime, entries: extra.home.tEntries, backups: extra.backups, locale: extra.home.locale } : undefined)
    ?? TICKET_TEXT.en;
  const badgeText = BADGE_TEXT[language] ?? extra?.badge ?? BADGE_TEXT.en;
  const win = WIN_TEXT[language] ?? WIN_TEXT.en;
  const paint = accent && /^#?[0-9a-f]{6}$/i.test(accent.trim()) ? accent.trim() : "#e0452f";
  const winStyle = { "--win": paint, "--win-ink": inkFor(paint) } as CSSProperties;
  const backupCount = Math.max(0, Math.min(backups, winners.length - 1));
  const main = backupCount > 0 ? winners.slice(0, winners.length - backupCount) : winners;
  const alts = backupCount > 0 ? winners.slice(winners.length - backupCount) : [];
  const isMultipleWinners = main.length > 1;
  // Text used by Copy, Share and X: winners, then backups in order.
  const listText = (sep: string) => {
    const head = main.map((w, i) => (main.length > 1 ? `${i + 1}. ${w}` : w)).join(sep);
    return alts.length ? `${head}${sep}${facts.backups}: ${alts.join(", ")}` : head;
  };

  const handleCopy = async () => {
    try {
      const winnersText = listText('\n');
      const text = drawTitle
        ? `🎉 ${drawTitle}\n${isMultipleWinners ? t.drawWinners : t.drawWinner}:\n${winnersText}\n\n🎲 Picked on realwheelpicker.com (cryptographically fair)`
        : `🎉 ${isMultipleWinners ? t.drawWinners : t.drawWinner}:\n${winnersText}\n\n🎲 Picked on realwheelpicker.com (cryptographically fair)`;
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: t.copySuccess,
        description: t.copySuccessDesc,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: t.copyError,
        description: t.copyErrorDesc,
        variant: "destructive",
      });
    }
  };

  const handleTweet = () => {
    const winnersText = listText(', ');
    const base = drawTitle
      ? `🎉 ${drawTitle} — Winner: ${winnersText}`
      : `🎉 Winner: ${winnersText}`;
    const tweet = `${base}\n\nPicked with cryptographic randomness on realwheelpicker.com — can't be rigged.`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank', 'noopener');
  };

  const handleShare = async () => {
    const winnersText = listText('\n');
    const text = drawTitle
      ? `🎉 ${drawTitle}\n${isMultipleWinners ? t.drawWinners : t.drawWinner}:\n${winnersText}\n\n🎲 Picked on realwheelpicker.com (cryptographically fair)`
      : `🎉 ${isMultipleWinners ? t.drawWinners : t.drawWinner}:\n${winnersText}\n\n🎲 Picked on realwheelpicker.com (cryptographically fair)`;

    const shareData = {
      title: drawTitle || "Real Wheel Picker — realwheelpicker.com",
      text,
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch {
        // User cancelled sharing
      }
    } else {
      handleCopy();
    }
  };

  useEffect(() => {
    if (!overlay || !onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay, onClose]);

  return (
    <div className={overlay ? "ws-result" : "w-full flex justify-center"} style={winStyle} onClick={overlay ? onClose : undefined}>
      {overlay && <div className="win-rays" aria-hidden="true" />}
      <div className="ticket win-ticket" role="status" aria-live="polite" onClick={overlay ? (e) => e.stopPropagation() : undefined}>
        {overlay && onClose && (
          <button type="button" className="ws-result-close" onClick={onClose} aria-label={t.winnerModalClose}>
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
        <div className="ticket-main">
          <p className="win-banner"><span aria-hidden="true">★</span>{isMultipleWinners ? win.many : win.one}<span aria-hidden="true">★</span></p>
          {drawTitle && <p className="ticket-kicker">{drawTitle}</p>}
          {isMultipleWinners ? (
            <ol className="ticket-names ticket-list">
              {main.map((winner, index) => (
                <li key={`${winner}-${index}`}>{winner}</li>
              ))}
            </ol>
          ) : badge ? (
            <div className="name-badge">
              <p className="name-badge-hello">{badgeText[0]}</p>
              <p className="name-badge-sub">{badgeText[1]}</p>
              <p className="name-badge-name">{main[0]}</p>
            </div>
          ) : (
            <p className="ticket-name">{main[0]}</p>
          )}
          {alts.length > 0 && (
            <div className="ticket-alts">
              <p className="ticket-alts-label">{facts.backups}</p>
              <ol start={main.length + 1}>
                {alts.map((name, index) => <li key={`${name}-${index}`}>{name}</li>)}
              </ol>
            </div>
          )}
        </div>
        <div className="ticket-stub">
          <dl className="ticket-facts">
            <div><dt>{facts.date}</dt><dd>{stamp.toLocaleDateString(facts.locale, { day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
            <div><dt>{facts.time}</dt><dd>{stamp.toLocaleTimeString(facts.locale, { hour: '2-digit', minute: '2-digit' })}</dd></div>
            {entries !== undefined && <div><dt>{facts.entries}</dt><dd>{entries}</dd></div>}
            {drawNumber !== undefined && drawNumber > 0 && <div><dt>{win.draw}</dt><dd>n°{drawNumber}</dd></div>}
          </dl>
          <div className="win-actions">
            {/* The way on is to spin again: the biggest button, focused, Space or Enter presses it. */}
            <button type="button" onClick={onRelaunch} className="win-again" autoFocus>
              <RotateCw className="win-again-icon" aria-hidden="true" />
              <span>{againLabel ?? t.spinAgain}</span>
              <kbd className="win-key">{win.key}</kbd>
            </button>
            {canRemoveWinners && onRemoveWinnersAndRespin && (
              <button type="button" onClick={onRemoveWinnersAndRespin} className="win-remove">
                {isMultipleWinners ? t.removeWinnersAndRespin : t.removeWinnerAndRespin}
              </button>
            )}
          </div>
          <div className="ticket-links">
            <button type="button" onClick={handleCopy}>
              {copied ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
              {copied ? t.copied : t.copy}
            </button>
            <button type="button" onClick={handleShare}>
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              {t.share}
            </button>
            <button type="button" onClick={handleTweet}>
              <Twitter className="w-3.5 h-3.5" aria-hidden="true" />
              X
            </button>
          </div>
          <p className="ticket-issuer">realwheelpicker.com</p>
        </div>
      </div>
    </div>
  );
};

export default WinnerResult;
