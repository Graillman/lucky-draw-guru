import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Image as ImageIcon, Check, AlertCircle, Copy, Share2 } from "lucide-react";
import { CARD_FONTS, cardFile, cardFileName, drawShareCard, type ShareCard } from "@/lib/shareCard";
import { imageWords } from "@/i18n/imageWords";
import "@/styles/share-card.css";

// The result as an image (lib/shareCard.ts draws it): one button on the
// winner's ticket, beside Copy and Share.
//  - On a phone whose share sheet takes files: the picture goes to the share
//    sheet with the ticket's share text and the page's address (WhatsApp, a
//    story, a message…).
//  - Elsewhere: the picture is saved (resultat-2026-12-14.png), and where the
//    clipboard takes pictures, "Copy image" is offered under the links.
// The picture is drawn on the device; nothing is uploaded.

/** What the card prints, and the text sent with it: built by the ticket when the button is pressed. */
export interface ShareImageInput { card: ShareCard; text: string; at: Date }

type Made = { key: string; file: File; text: string };
/** Before the first paint in the browser (the row is measured before it is seen); a plain effect elsewhere. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
type Status = "idle" | "busy" | "saved" | "retry" | "failed";

/** A phone or a tablet: the share sheet is the way out. A computer saves the file. */
const onPhone = () => typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** The clipboard takes a PNG (Chrome, Edge, Safari, recent Firefox). */
function clipboardTakesImages(): boolean {
  try {
    const CI = (window as unknown as { ClipboardItem?: { supports?: (type: string) => boolean } }).ClipboardItem;
    if (!CI || typeof navigator.clipboard?.write !== "function") return false;
    return typeof CI.supports === "function" ? CI.supports("image/png") : true;
  } catch {
    return false;
  }
}

/** The fonts the card writes with, for its own words: the wheel's serif is self-hosted and usually there already. */
async function loadFonts(card: ShareCard): Promise<void> {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || typeof fonts.load !== "function") return;
  const words = [card.banner, card.title ?? "", ...card.winners, ...(card.backups?.names ?? []), ...(card.ranking?.names ?? [])].join(" ");
  const labels = card.wheel.slices.slice(0, 400).map((s) => s.pseudo).join(" ");
  await Promise.race([
    Promise.all([fonts.load(CARD_FONTS[0], words || "A"), fonts.load(CARD_FONTS[1], labels || "A")]).catch(() => undefined),
    new Promise((resolve) => window.setTimeout(resolve, 1500)),
  ]);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.style.display = "none";
  // (outside the ticket: the click must not reach the veil, which closes it)
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/**
 * The ticket's "Image" button (`button`, for the row of links) and what it
 * says afterwards (`offer`, the line under that row). Both null when `build`
 * is: the ticket then has no picture to make (the giveaway pages).
 */
export function useShareImage({ lang, build, copied, copyFailed, share }: {
  lang: string;
  build: (() => ShareImageInput) | null;
  /** The ticket's own words: "Copied!", "Couldn't copy", "Share". */
  copied: string;
  copyFailed: string;
  share: string;
}): { button: ReactNode; offer: ReactNode; rowRef: RefObject<HTMLDivElement>; rowClass: string } {
  const w = imageWords(lang);
  const [status, setStatus] = useState<Status>("idle");
  const [copy, setCopy] = useState<null | "ok" | "error">(null);
  const [said, setSaid] = useState("");
  const made = useRef<Made | null>(null);
  const busy = useRef(false);
  const copyTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  // The row of links (Copy, Share, Image, X): on one line when the four hold
  // on it, else two by two, never three and an orphan (a phone, a long language).
  const rowRef = useRef<HTMLDivElement>(null);
  const [pairs, setPairs] = useState(false);
  const enabled = !!build;
  useBeforePaint(() => {
    const row = rowRef.current;
    if (!row || !enabled) return;
    let measured = -1;
    let frame = 0;
    const fit = () => {
      // only a new width matters (two lines change the height alone: no loop)
      const room = row.clientWidth;
      if (room === measured) return;
      measured = room;
      const items = Array.from(row.children) as HTMLElement[];
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const need = items.reduce((sum, el) => sum + el.getBoundingClientRect().width, 0) + gap * (items.length - 1);
      setPairs(items.length === 4 && need > room + 0.5);
    };
    fit();
    // (a new width is measured at the next frame, not inside the observer's own delivery)
    const watch = typeof ResizeObserver === "function"
      ? new ResizeObserver(() => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); })
      : null;
    watch?.observe(row);
    return () => { watch?.disconnect(); cancelAnimationFrame(frame); };
  }, [enabled, lang]);
  const rowClass = pairs ? "ticket-links is-pairs" : "ticket-links";

  if (!build) return { button: null, offer: null, rowRef, rowClass };

  /** The picture, made once per result (the ticket does not change while it is open). */
  const make = async (): Promise<Made | null> => {
    const input = build();
    const key = JSON.stringify([lang, input.card.winners, input.card.title ?? "", input.card.note ?? "", input.at.getTime()]);
    if (made.current?.key === key) return made.current;
    await loadFonts(input.card);
    const canvas = document.createElement("canvas");
    const layout = drawShareCard(canvas, input.card);
    if (!layout) return null;
    const file = await cardFile(canvas, cardFileName(w.file, input.at));
    if (!file) return null;
    made.current = { key, file, text: input.text };
    // Where everything was drawn (the pointer, the words): read by the tests (scripts/check-share-card.mjs).
    window.dispatchEvent(new CustomEvent("rwp:sharecard", { detail: { layout, name: file.name, bytes: file.size, type: file.type } }));
    return made.current;
  };

  const save = (m: Made) => {
    download(m.file);
    setStatus("saved");
    setSaid(w.saved);
  };

  const shareFile = async (m: Made) => {
    const full: ShareData = { files: [m.file], text: m.text, url: window.location.href };
    let data: ShareData = { files: [m.file] };
    try { if (navigator.canShare(full)) data = full; } catch { /* the picture alone */ }
    try {
      await navigator.share(data);
      setStatus("idle");
    } catch (e) {
      const name = (e as DOMException)?.name;
      // Closed by the visitor: nothing to do.
      if (name === "AbortError") { setStatus("idle"); return; }
      // The tap's permission ran out while the picture was being made: one more tap shares it.
      if (name === "NotAllowedError") { setStatus("retry"); return; }
      // No way to share files after all: the picture is saved instead.
      save(m);
    }
  };

  const onImage = async () => {
    if (busy.current) return;
    const phone = onPhone();
    // A picture already made goes to the share sheet within the tap itself.
    const ready = made.current;
    if (ready && phone && canShareFile(ready.file)) { void shareFile(ready); return; }
    busy.current = true;
    setStatus("busy");
    setSaid("");
    try {
      const m = await make();
      if (!m) { setStatus("failed"); setSaid(w.failed); return; }
      if (phone && canShareFile(m.file)) await shareFile(m);
      else save(m);
    } catch {
      setStatus("failed");
      setSaid(w.failed);
    } finally {
      busy.current = false;
    }
  };

  const onCopy = async () => {
    const m = made.current;
    if (!m) return;
    let ok = false;
    try {
      const CI = (window as unknown as { ClipboardItem: new (items: Record<string, Blob>) => ClipboardItem }).ClipboardItem;
      await navigator.clipboard.write([new CI({ [m.file.type]: m.file })]);
      ok = true;
    } catch { /* refused */ }
    window.clearTimeout(copyTimer.current);
    setCopy(ok ? "ok" : "error");
    setSaid(ok ? copied : copyFailed);
    copyTimer.current = window.setTimeout(() => setCopy(null), ok ? 2000 : 6000);
  };

  const button = (
    <button type="button" className="ticket-img" onClick={onImage} aria-busy={status === "busy" || undefined}>
      <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
      {w.image}
    </button>
  );

  const CopyIcon = copy === "ok" ? Check : copy === "error" ? AlertCircle : Copy;
  const offer = (
    <>
      {status === "saved" && (
        <div className="ticket-img-offer">
          <span className="ticket-img-said"><Check aria-hidden="true" />{w.saved}</span>
          {clipboardTakesImages() && (
            <button type="button" onClick={onCopy} data-feedback={copy ?? undefined}>
              <CopyIcon aria-hidden="true" />
              {copy === "ok" ? copied : copy === "error" ? copyFailed : w.copy}
            </button>
          )}
        </div>
      )}
      {status === "retry" && made.current && (
        <div className="ticket-img-offer">
          <button type="button" onClick={() => { const m = made.current; if (m) void shareFile(m); }}>
            <Share2 aria-hidden="true" />
            {share}
          </button>
        </div>
      )}
      {status === "failed" && (
        <div className="ticket-img-offer is-error">
          <span className="ticket-img-said"><AlertCircle aria-hidden="true" />{w.failed}</span>
        </div>
      )}
      {/* Read out once; the line above is inserted already written. */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">{said}</p>
    </>
  );

  return { button, offer, rowRef, rowClass };
}
