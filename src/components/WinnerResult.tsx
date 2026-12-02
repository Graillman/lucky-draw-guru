import { useState } from "react";
import { Copy, Share2, Check, Twitter } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";

// Words and date format printed on the result ticket.
const TICKET_TEXT: Record<string, { date: string; time: string; locale: string }> = {
  en: { date: "Date", time: "Time", locale: "en-US" },
  fr: { date: "Date", time: "Heure", locale: "fr-FR" },
  es: { date: "Fecha", time: "Hora", locale: "es-ES" },
  de: { date: "Datum", time: "Uhrzeit", locale: "de-DE" },
  pt: { date: "Data", time: "Hora", locale: "pt-BR" },
  it: { date: "Data", time: "Ora", locale: "it-IT" },
};

interface WinnerResultProps {
  winners: string[];
  onRelaunch: () => void;
  onRemoveWinnersAndRespin?: () => void;
  canRemoveWinners?: boolean;
  drawTitle?: string;
  mode?: "simple" | "advanced";
}

const WinnerResult = ({ 
  winners, 
  onRelaunch, 
  onRemoveWinnersAndRespin,
  canRemoveWinners = false,
  drawTitle, 
  mode = "simple" 
}: WinnerResultProps) => {
  const { t, language } = useLanguage();
  const [copied, setCopied] = useState(false);
  // Moment the result appeared: printed on the ticket.
  const [stamp] = useState(() => new Date());

  const isMultipleWinners = winners.length > 1;

  const handleCopy = async () => {
    try {
      const winnersText = winners.map((w, i) => `${i + 1}. ${w}`).join('\n');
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
    const winnersText = winners.length === 1
      ? winners[0]
      : winners.map((w, i) => `${i + 1}. ${w}`).join(', ');
    const base = drawTitle
      ? `🎉 ${drawTitle} — Winner: ${winnersText}`
      : `🎉 Winner: ${winnersText}`;
    const tweet = `${base}\n\nPicked with cryptographic randomness on realwheelpicker.com — can't be rigged.`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(tweet)}`, '_blank', 'noopener');
  };

  const handleShare = async () => {
    const winnersText = winners.map((w, i) => `${i + 1}. ${w}`).join('\n');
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

  const facts = TICKET_TEXT[language] ?? TICKET_TEXT.en;

  return (
    <div className="w-full flex justify-center">
      <div className="ticket" role="status" aria-live="polite">
        <div className="ticket-main">
          <p className="ticket-kicker">{drawTitle || (isMultipleWinners ? t.drawWinners : t.drawWinner)}</p>
          {isMultipleWinners ? (
            <ol className="ticket-names ticket-list">
              {winners.map((winner, index) => (
                <li key={`${winner}-${index}`}>{winner}</li>
              ))}
            </ol>
          ) : (
            <p className="ticket-name">{winners[0]}</p>
          )}
        </div>
        <div className="ticket-stub">
          <dl className="ticket-facts">
            <div><dt>{facts.date}</dt><dd>{stamp.toLocaleDateString(facts.locale, { day: 'numeric', month: 'short', year: 'numeric' })}</dd></div>
            <div><dt>{facts.time}</dt><dd>{stamp.toLocaleTimeString(facts.locale, { hour: '2-digit', minute: '2-digit' })}</dd></div>
          </dl>
          <div className="ticket-actions">
            {canRemoveWinners && onRemoveWinnersAndRespin && (
              <button type="button" onClick={onRemoveWinnersAndRespin} className="ticket-btn">
                {isMultipleWinners ? t.removeWinnersAndRespin : t.removeWinnerAndRespin}
              </button>
            )}
            <button type="button" onClick={onRelaunch} className="ticket-btn ticket-btn-solid">
              {t.spinAgain}
            </button>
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
