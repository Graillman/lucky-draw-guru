import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { Image as ImageIcon, Check, AlertCircle, Copy, Share2 } from "lucide-react";
import { CARD_FONTS, cardFile, cardFileName, drawShareCard, type ShareCard } from "@/lib/shareCard";
import { imageWords, type ImageWords } from "@/i18n/imageWords";
import "@/styles/share-card.css";

// The result as an image: one action beside the result, the same everywhere.
//  - On a phone whose share sheet takes files: the picture goes to the share
//    sheet with the result's share text and the page's address (WhatsApp, a
//    story, a message…).
//  - Elsewhere: the picture is saved (resultat-2026-12-14.png), and where the
//    clipboard takes pictures, "Copy image" is offered.
// The picture is drawn on the device, only when the visitor asks; nothing is
// uploaded.
//
// useCardImage is the action itself, for any card (the winner's ticket, the
// yes or no verdict, the coin): the caller draws its own button and puts the
// line it says afterwards (ImageOffer) where it fits. useShareImage is the
// winner's ticket's "Image" link, in its row of links.

/** What a card prints, the text sent with it, and when the result came: built when "Image" is pressed. */
export interface ShareImageInput<C = ShareCard> {
  card: C;
  text: string;
  at: Date;
  /** The words the card writes in its serif, to load before drawing: the big words, and the small ones (the wheel's slices). */
  glyphs?: { bold: string; small?: string };
}

/** Draws a card on a canvas (resized to 1080 x 1350) and returns where it put things, or null. */
export type CardDrawer<C> = (canvas: HTMLCanvasElement, card: C) => object | null;

type Made = { key: string; file: File; text: string };
/** Before the first paint in the browser (the row is measured before it is seen); a plain effect elsewhere. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;
export type ImageStatus = "idle" | "busy" | "saved" | "retry" | "failed";

/** A phone or a tablet: the share sheet is the way out. A computer saves the file. */
export const onPhone = () => typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;

function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === "function" && typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

/** The device's share sheet takes a picture (asked before one is made). */
export function sharesPictures(): boolean {
  try {
    return canShareFile(new File([new Uint8Array(8)], "result.png", { type: "image/png" }));
  } catch {
    return false;
  }
}

/** The clipboard takes a PNG (Chrome, Edge, Safari, recent Firefox). */
export function clipboardTakesImages(): boolean {
  try {
    const CI = (window as unknown as { ClipboardItem?: { supports?: (type: string) => boolean } }).ClipboardItem;
    if (!CI || typeof navigator.clipboard?.write !== "function") return false;
    return typeof CI.supports === "function" ? CI.supports("image/png") : true;
  } catch {
    return false;
  }
}

/** The winner's card: its big words, and the names on its slices. */
function winnerGlyphs(card: ShareCard): { bold: string; small: string } {
  return {
    bold: [card.banner, card.title ?? "", ...card.winners, ...(card.backups?.names ?? []), ...(card.ranking?.names ?? [])].join(" "),
    small: card.wheel.slices.slice(0, 400).map((s) => s.pseudo).join(" "),
  };
}

/** The fonts the card writes with, for its own words: the wheel's serif is self-hosted and usually there already. */
async function loadFonts(glyphs: { bold: string; small?: string }): Promise<void> {
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  if (!fonts || typeof fonts.load !== "function") return;
  await Promise.race([
    Promise.all([fonts.load(CARD_FONTS[0], glyphs.bold || "A"), fonts.load(CARD_FONTS[1], glyphs.small || "A")]).catch(() => undefined),
    new Promise((resolve) => window.setTimeout(resolve, 1500)),
  ]);
}

function download(file: File) {
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.style.display = "none";
  // (outside the result card: the click must not reach the veil, which closes it)
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

/** The card as it is drawn, without the wheel's slices: what tells one picture from another. */
function cardKey(lang: string, input: ShareImageInput<unknown>): string {
  const { wheel: _wheel, ...rest } = (input.card ?? {}) as { wheel?: unknown };
  return JSON.stringify([lang, input.at.getTime(), rest]);
}

export interface CardImage {
  /** Press "Image": the picture is made (once per result), then shared or saved. */
  run: () => void;
  status: ImageStatus;
  /** "Copy image" after a save: where it stands now (null: not pressed lately). */
  copy: null | "ok" | "error";
  onCopy: () => void;
  /** The share sheet again, when the tap's permission ran out while the picture was being made. */
  onRetry: () => void;
  /** The last thing said, for a live region. */
  said: string;
  words: ImageWords;
}

/**
 * The image of a result. `build` is called when the visitor presses "Image"
 * (null: there is nothing to draw). `draw` draws the card (the winner's ticket
 * by default).
 */
export function useCardImage<C = ShareCard>({ lang, build, draw, copied, copyFailed, resetKey }: {
  lang: string;
  build: (() => ShareImageInput<C>) | null;
  draw?: CardDrawer<C>;
  /** The page's own words: "Copied!", "Couldn't copy". */
  copied: string;
  copyFailed: string;
  /** Another result: what the action said about the last one is taken away. */
  resetKey?: string | number;
}): CardImage {
  const w = imageWords(lang);
  const [status, setStatus] = useState<ImageStatus>("idle");
  const [copy, setCopy] = useState<null | "ok" | "error">(null);
  const [said, setSaid] = useState("");
  const made = useRef<Made | null>(null);
  const busy = useRef(false);
  const copyTimer = useRef<number>();
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);
  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (lastReset.current === resetKey) return;
    lastReset.current = resetKey;
    window.clearTimeout(copyTimer.current);
    setStatus((s) => (s === "busy" ? s : "idle"));
    setCopy(null);
    setSaid("");
  }, [resetKey]);

  /** The picture, made once per result (a result does not change while it is shown). */
  const make = async (): Promise<Made | null> => {
    if (!build) return null;
    const input = build();
    const key = cardKey(lang, input);
    if (made.current?.key === key) return made.current;
    const card = input.card as unknown as ShareCard;
    await loadFonts(input.glyphs ?? winnerGlyphs(card));
    const canvas = document.createElement("canvas");
    const layout = draw ? draw(canvas, input.card) : drawShareCard(canvas, card);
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

  const run = async () => {
    if (busy.current || !build) return;
    const phone = onPhone();
    // A picture already made goes to the share sheet within the tap itself.
    const ready = made.current;
    if (ready && phone && canShareFile(ready.file) && ready.key === cardKey(lang, build())) { void shareFile(ready); return; }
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

  const onRetry = () => { const m = made.current; if (m) void shareFile(m); };

  return { run: () => { void run(); }, status, copy, onCopy, onRetry, said, words: w };
}

/**
 * What the image action says once it has run, on a line of its own: saved
 * (and "Copy image" where the clipboard takes pictures), share again, or the
 * failure; then a live region that reads it out once. `themed`: on a card that
 * follows the page's light or dark theme (the ticket stays white paper).
 */
export function ImageOffer({ image, copied, copyFailed, share, themed = false, live = true }: {
  image: CardImage;
  copied: string;
  copyFailed: string;
  share: string;
  themed?: boolean;
  /** false: the caller reads `image.said` out itself. */
  live?: boolean;
}) {
  const { status, copy, words: w } = image;
  const CopyIcon = copy === "ok" ? Check : copy === "error" ? AlertCircle : Copy;
  const cls = `ticket-img-offer${themed ? " is-themed" : ""}`;
  return (
    <>
      {status === "saved" && (
        <div className={cls}>
          <span className="ticket-img-said"><Check aria-hidden="true" />{w.saved}</span>
          {clipboardTakesImages() && (
            <button type="button" onClick={image.onCopy} data-feedback={copy ?? undefined}>
              <CopyIcon aria-hidden="true" />
              {copy === "ok" ? copied : copy === "error" ? copyFailed : w.copy}
            </button>
          )}
        </div>
      )}
      {status === "retry" && (
        <div className={cls}>
          <button type="button" onClick={image.onRetry}>
            <Share2 aria-hidden="true" />
            {share}
          </button>
        </div>
      )}
      {status === "failed" && (
        <div className={`${cls} is-error`}>
          <span className="ticket-img-said"><AlertCircle aria-hidden="true" />{w.failed}</span>
        </div>
      )}
      {/* Read out once; the line above is inserted already written. */}
      {live && <p className="sr-only" aria-live="polite" aria-atomic="true">{image.said}</p>}
    </>
  );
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
  const image = useCardImage({ lang, build, copied, copyFailed });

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

  const button = (
    <button type="button" className="ticket-img" onClick={image.run} aria-busy={image.status === "busy" || undefined}>
      <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
      {image.words.image}
    </button>
  );
  const offer = <ImageOffer image={image} copied={copied} copyFailed={copyFailed} share={share} />;
  return { button, offer, rowRef, rowClass };
}
