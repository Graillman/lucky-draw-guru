import { useCallback, useEffect, useRef, useState } from "react";
import { Download, Share2, Video, X } from "lucide-react";
import { videoWords } from "@/i18n/video";
import { WheelRecorder, canRecordVideo, videoFileName, type VideoResult } from "@/lib/videoExport";

// The "Video" tile of a wheel's action bar: it films the next spin as a
// vertical video (lib/videoExport.ts) and offers the file when the winner's
// card has shown. One press does it all: the recording starts, the wheel
// spins, the video ends on the winner.

export interface WheelVideoOptions {
  lang: string;
  /** The canvas the wheel (or the roulette) draws on, when the press comes. */
  getSource: () => HTMLCanvasElement | null;
  title: string;
  kind: "wheel" | "roulette";
  soundOn: boolean;
  /** Starts the spin, as the launch button does. */
  startSpin: () => void;
  /** False when the wheel cannot spin now (fewer than two entries, a spin running). */
  canSpin: boolean;
}

export function useWheelVideo({ lang, getSource, title, kind, soundOn, startSpin, canSpin }: WheelVideoOptions) {
  const w = videoWords(lang);
  const [state, setState] = useState<"idle" | "rec" | "ready" | "unsupported">("idle");
  const [result, setResult] = useState<VideoResult | null>(null);
  const recRef = useRef<WheelRecorder | null>(null);
  const guardRef = useRef(0);

  const stopRecording = useCallback(() => {
    window.clearTimeout(guardRef.current);
    recRef.current?.cancel();
    recRef.current = null;
  }, []);
  useEffect(() => stopRecording, [stopRecording]);

  const start = useCallback(() => {
    if (recRef.current || !canSpin) return;
    if (!canRecordVideo()) { setState("unsupported"); return; }
    const source = getSource();
    if (!source) return;
    const rec = new WheelRecorder({ source, title: title.trim(), winnerWord: w.winner, hook: w.hook, kind, withSound: soundOn });
    if (!rec.start()) { setState("unsupported"); return; }
    recRef.current = rec;
    setState("rec");
    // The video opens on the wheel at rest for a moment, then it spins.
    window.setTimeout(startSpin, 450);
    // Should the spin never end (the list emptied meanwhile…), nothing is kept.
    guardRef.current = window.setTimeout(() => { stopRecording(); setState("idle"); }, 60_000);
  }, [canSpin, getSource, title, w.winner, w.hook, kind, soundOn, startSpin, stopRecording]);

  /** Called by the page with the winner once the wheel has stopped. */
  const done = useCallback((winner: string, color?: string) => {
    const rec = recRef.current;
    if (!rec) return;
    recRef.current = null;
    window.clearTimeout(guardRef.current);
    rec.finish(winner, color).then((r) => {
      if (r) { setResult(r); setState("ready"); }
      else setState("idle");
    });
  }, []);

  const tile = (
    <button
      type="button"
      onClick={start}
      disabled={state === "rec" || !canSpin}
      className="ws-act"
      data-act="video"
      data-on={state === "rec" ? "" : undefined}
      title={w.hint}
    >
      {state === "rec" ? <span className="rec-dot" aria-hidden="true" /> : <Video aria-hidden="true" />}
      <span>{state === "rec" ? w.rec : w.act}</span>
    </button>
  );

  const dialog = state === "ready" && result ? (
    <VideoDialog w={w} result={result} title={title} onClose={() => { setResult(null); setState("idle"); }} />
  ) : state === "unsupported" ? (
    <VideoDialog w={w} result={null} title={title} onClose={() => setState("idle")} />
  ) : null;

  return { tile, dialog, done, start, ready: state !== "rec" && canSpin, recording: state === "rec" };
}

function VideoDialog({ w, result, title, onClose }: { w: ReturnType<typeof videoWords>; result: VideoResult | null; title: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [href, setHref] = useState<string | null>(null);
  const [canShareFile, setCanShareFile] = useState(false);
  const name = result ? videoFileName(title, result.ext) : "";

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  useEffect(() => {
    if (!result) return;
    const url = URL.createObjectURL(result.blob);
    setHref(url);
    try {
      const file = new File([result.blob], name, { type: result.blob.type });
      const touch = !!window.matchMedia?.("(pointer: coarse)").matches;
      setCanShareFile(touch && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] }));
    } catch { setCanShareFile(false); }
    return () => URL.revokeObjectURL(url);
  }, [result, name]);

  const close = () => { const d = ref.current; if (d?.open) d.close(); else onClose(); };
  const share = async () => {
    if (!result) return;
    try {
      await navigator.share({ files: [new File([result.blob], name, { type: result.blob.type })] });
    } catch { /* cancelled */ }
  };

  return (
    <dialog ref={ref} className="share-dlg is-video" aria-labelledby="video-dlg-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="share-dlg-body">
        <div className="share-dlg-head">
          <h2 id="video-dlg-title">{result ? w.ready : w.act}</h2>
          <button type="button" className="share-dlg-x" onClick={close} aria-label={w.close} title={w.close}>
            <X aria-hidden="true" />
          </button>
        </div>
        {result ? (
          <>
            <img className="video-still" src={result.still} alt="" width={1080} height={1920} />
            <p className="share-dlg-note">{w.readyHint}</p>
            {result.ext === "webm" && <p className="share-dlg-note">{w.webm}</p>}
            <div className="video-actions">
              {href && (
                <a className="share-dlg-copy" href={href} download={name}>
                  <Download aria-hidden="true" />
                  <span>{w.download}</span>
                </a>
              )}
              {canShareFile && (
                <button type="button" className="video-share" onClick={share}>
                  <Share2 aria-hidden="true" />
                  <span>{w.share}</span>
                </button>
              )}
            </div>
          </>
        ) : (
          <p className="share-dlg-note">{w.unsupported}</p>
        )}
      </div>
    </dialog>
  );
}
