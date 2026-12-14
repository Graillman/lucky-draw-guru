import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2, X } from "lucide-react";
import { CARD_H, CARD_W, cardFile, drawVerdictCard } from "@/lib/yesNoCard";
import type { Answer } from "@/lib/yesNoDraw";
import type { YesNoWords } from "@/i18n/yesNoWords";

// The verdict card of the yes or no wheel: the answer as an image, to save or
// to share from the phone's own share sheet. The image is drawn here, in the
// browser; nothing is uploaded. The question is printed only when the visitor
// ticks the box: it can be personal, so the box starts empty at each opening.
//
// A native <dialog>, like the share window of the other wheels: focus kept
// inside, Escape closes it, the page behind is inert, and the focus goes back
// to the button that opened it.

const SITE = "realwheelpicker.com";
/** How each language writes a short date. */
const DATE_LOCALE: Record<string, string> = { en: "en", fr: "fr-FR", es: "es-ES", pt: "pt-BR", de: "de-DE", it: "it-IT" };

export interface VerdictOf { answer: Answer; question: string; at: number }

export default function YesNoVerdictDialog({ verdict, w, lang, onClose }: {
  verdict: VerdictOf;
  w: YesNoWords;
  lang: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [withQuestion, setWithQuestion] = useState(false);
  const [canShare, setCanShare] = useState(false);
  const [said, setSaid] = useState("");
  const word = w.words[verdict.answer];
  const hasQuestion = verdict.question !== "";

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);

  // The phone's share sheet takes files on most phones, not on most computers.
  useEffect(() => {
    try {
      const probe = new File([new Uint8Array(1)], "a.png", { type: "image/png" });
      setCanShare(typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [probe] }));
    } catch { setCanShare(false); }
  }, []);

  const date = (() => {
    const en = typeof navigator !== "undefined" && navigator.language?.startsWith("en") ? navigator.language : "en-US";
    try { return new Intl.DateTimeFormat(lang === "en" ? en : DATE_LOCALE[lang] ?? "en-US", { dateStyle: "medium" }).format(new Date(verdict.at)); } catch { return new Date(verdict.at).toLocaleDateString(); }
  })();
  const printed = withQuestion && hasQuestion ? verdict.question : undefined;

  // Drawn again whenever the box changes, once the wheel's typeface is there.
  useEffect(() => {
    let alive = true;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--wheel-font").trim() || "serif";
    const draw = () => {
      if (alive && canvasRef.current) drawVerdictCard(canvasRef.current, { answer: verdict.answer, word, kicker: w.cardKicker, question: printed, date, site: SITE }, font);
    };
    draw();
    try { void document.fonts.load(`800 100px ${font}`, word).then(draw, () => {}); } catch { /* drawn with what is there */ }
    return () => { alive = false; };
  }, [verdict.answer, word, w.cardKicker, printed, date]);

  // Closing goes through the dialog itself, so the focus goes back to the
  // button that opened it before the parent takes the window away.
  const close = useCallback(() => {
    const d = ref.current;
    if (d?.open) d.close();
    else onClose();
  }, [onClose]);

  const fileName = `${(typeof window !== "undefined" ? window.location.pathname.replace(/^\/|\/$/g, "") : "") || "yes-no-wheel"}-${verdict.answer}.png`;

  const save = useCallback(async () => {
    const canvas = canvasRef.current;
    const file = canvas && (await cardFile(canvas, fileName));
    if (!file) return;
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    // (inside the window: a click anywhere else on the page closes the answer card)
    (ref.current ?? document.body).appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    setSaid(w.cardSaved);
  }, [fileName, w.cardSaved]);

  const share = useCallback(async () => {
    const canvas = canvasRef.current;
    const file = canvas && (await cardFile(canvas, fileName));
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: `${w.cardKicker} ${word}`, text: `${w.cardKicker} ${word} · ${SITE}` });
    } catch { /* closed without sharing */ }
  }, [fileName, w.cardKicker, word]);

  const label = `${w.cardKicker} ${word}. ${printed ? `${printed} ` : ""}${date}, ${SITE}`;

  return (
    <dialog
      ref={ref}
      className="share-dlg ynw-dlg"
      aria-labelledby="yn-card-title"
      onClose={onClose}
      // A click on the backdrop (outside the window's box) closes it.
      onClick={(e) => { if (e.target === ref.current) close(); }}
    >
      <div className="share-dlg-body">
        <div className="share-dlg-head">
          <h2 id="yn-card-title">{w.cardTitle}</h2>
          <button type="button" className="share-dlg-x" onClick={close} aria-label={w.close} title={w.close}>
            <X aria-hidden="true" />
          </button>
        </div>

        <canvas ref={canvasRef} className="ynw-dlg-card" width={CARD_W} height={CARD_H} role="img" aria-label={label} data-question={printed ? "1" : "0"} />

        {hasQuestion && (
          <label className="ynw-dlg-check">
            <input type="checkbox" checked={withQuestion} onChange={(e) => { setWithQuestion(e.target.checked); setSaid(""); }} />
            <span>{w.cardWithQuestion}</span>
          </label>
        )}
        <p className="ynw-dlg-note">{w.cardNote}</p>

        <div className="ynw-dlg-acts">
          {canShare && (
            <button type="button" className="ynw-dlg-btn is-solid" onClick={share} autoFocus>
              <Share2 aria-hidden="true" />
              {w.cardShare}
            </button>
          )}
          <button type="button" className={`ynw-dlg-btn${canShare ? "" : " is-solid"}`} onClick={save} autoFocus={!canShare}>
            <Download aria-hidden="true" />
            {w.cardSave}
          </button>
        </div>
        <p className="ynw-dlg-said" role="status" aria-live="polite">{said}</p>
      </div>
    </dialog>
  );
}
