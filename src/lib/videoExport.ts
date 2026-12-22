// The vertical video of a draw (TikTok, Reels, Shorts): 1080 × 1920, the
// wheel large in the middle, the title above, the winner's card at the end and
// the site's address, small, at the bottom.
//
// Nothing is re-drawn by hand: each frame copies the wheel's own canvas (the
// wheel redraws it at every frame of a spin) onto a 9:16 canvas, and the
// browser records that canvas (MediaRecorder) with the wheel's sounds
// (hooks/useWheelSound: soundStream). MP4 where the browser can write it
// (Safari, recent Chrome and Edge), WebM otherwise (Firefox).

import { soundStream } from "@/hooks/useWheelSound";

const W = 1080;
const H = 1920;
const FPS = 30;
const FONT = "'RWP Bitter', Georgia, 'Times New Roman', serif";
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function canRecordVideo(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof MediaRecorder !== "undefined" &&
    typeof HTMLCanvasElement !== "undefined" &&
    typeof HTMLCanvasElement.prototype.captureStream === "function"
  );
}

/** The best format this browser can write, MP4 first (what TikTok and Instagram take everywhere). */
function pickFormat(withAudio: boolean): { mime: string; ext: "mp4" | "webm" } | null {
  const mp4 = withAudio
    ? ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1,mp4a.40.2", "video/mp4"]
    : ["video/mp4;codecs=avc1.42E01E", "video/mp4;codecs=avc1", "video/mp4"];
  const webm = withAudio
    ? ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    : ["video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  for (const m of mp4) if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext: "mp4" };
  for (const m of webm) if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext: "webm" };
  return null;
}

export interface VideoResult {
  blob: Blob;
  ext: "mp4" | "webm";
  /** A still of the last frame (data URL), shown before the download. */
  still: string;
}

export interface RecorderOptions {
  /** The canvas the wheel or the roulette draws on. */
  source: HTMLCanvasElement;
  title: string;
  /** "Winner", in the page's language. */
  winnerWord: string;
  /** Said above the wheel when the draw has no title ("Who will it be?"). */
  hook: string;
  /** The wheel has a pointer on its right; the roulette has its balls. */
  kind: "wheel" | "roulette";
  /** Colours of the wheel's theme, for the background. */
  accent?: string;
  withSound: boolean;
}

/** Wraps `text` on lines of at most `max` pixels (at the current font). */
function lines(ctx: CanvasRenderingContext2D, text: string, max: number, limit: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const out: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width <= max || !cur) cur = next;
    else { out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > limit) {
    const kept = out.slice(0, limit);
    kept[limit - 1] = `${kept[limit - 1].replace(/\s+\S*$/, "")}…`;
    return kept;
  }
  return out;
}

/** Largest font size (px) from `start` down at which `text` fits in `max` pixels on one line. */
function fit(ctx: CanvasRenderingContext2D, text: string, font: (px: number) => string, start: number, min: number, max: number): number {
  let px = start;
  for (; px > min; px -= 4) {
    ctx.font = font(px);
    if (ctx.measureText(text).width <= max) break;
  }
  ctx.font = font(px);
  return px;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Ink or cream on a colour, whichever reads better (the site's rule: 3:1 or more for cream). */
function textOn(hex: string | undefined): string {
  const m = hex && /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return "#fffdf8";
  const v = parseInt(m[1], 16);
  const lin = (c: number) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); };
  const L = 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
  return 1.05 / (L + 0.05) >= 3 ? "#fffdf8" : "#1d1b22";
}

export class WheelRecorder {
  private opts: RecorderOptions;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private raf = 0;
  private winner: { name: string; color?: string; at: number } | null = null;
  private sound: { stream: MediaStream; stop: () => void } | null = null;
  private format: { mime: string; ext: "mp4" | "webm" } | null = null;
  private stopped = false;
  /** The percentage page's look (styles/weighted-looks.css): a dark dial, a plain hub, a white pointer, the device's sans. */
  private sober: boolean;

  constructor(opts: RecorderOptions) {
    this.opts = opts;
    this.sober = !!opts.source.closest('[data-look="sobre"]');
    this.canvas = document.createElement("canvas");
    this.canvas.width = W;
    this.canvas.height = H;
    // In the page but out of sight: some browsers record nothing from a detached canvas.
    this.canvas.setAttribute("aria-hidden", "true");
    Object.assign(this.canvas.style, { position: "fixed", left: "-10000px", top: "0", width: "108px", height: "192px", pointerEvents: "none" });
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d")!;
  }

  /** Starts drawing and recording. False when this browser cannot record. */
  start(): boolean {
    this.sound = this.opts.withSound ? soundStream() : null;
    this.format = pickFormat(!!this.sound);
    if (!this.format) { this.cleanup(); return false; }
    const video = this.canvas.captureStream(FPS);
    const tracks = [...video.getVideoTracks(), ...(this.sound ? this.sound.stream.getAudioTracks() : [])];
    try {
      this.recorder = new MediaRecorder(new MediaStream(tracks), { mimeType: this.format.mime, videoBitsPerSecond: 8_000_000 });
    } catch {
      this.cleanup();
      return false;
    }
    this.recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) this.chunks.push(e.data); };
    const loop = () => {
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    loop();
    this.recorder.start(250);
    return true;
  }

  /** The draw is over: the winner's card shows, and the video ends `holdMs` later. */
  finish(name: string, color: string | undefined, holdMs = 2600): Promise<VideoResult | null> {
    this.winner = { name, color, at: performance.now() };
    return new Promise((resolve) => {
      window.setTimeout(() => {
        const rec = this.recorder;
        if (!rec || rec.state === "inactive" || !this.format) { this.cleanup(); resolve(null); return; }
        const fmt = this.format;
        rec.onstop = () => {
          const still = this.canvas.toDataURL("image/jpeg", 0.82);
          const blob = new Blob(this.chunks, { type: fmt.mime.split(";")[0] });
          this.cleanup();
          resolve(blob.size > 0 ? { blob, ext: fmt.ext, still } : null);
        };
        rec.stop();
      }, holdMs);
    });
  }

  /** Stops without keeping anything (the visitor cancelled, or the page changed). */
  cancel() {
    try { if (this.recorder && this.recorder.state !== "inactive") { this.recorder.onstop = null; this.recorder.stop(); } } catch { /* already stopped */ }
    this.cleanup();
  }

  private cleanup() {
    if (this.stopped) return;
    this.stopped = true;
    cancelAnimationFrame(this.raf);
    this.sound?.stop();
    this.canvas.remove();
  }

  private draw() {
    const { ctx } = this;
    const { source, kind, winnerWord } = this.opts;
    const title = this.opts.title || this.opts.hook;
    const { sober } = this;
    const face = sober ? SANS : FONT;

    // Background: the night of the site's decks, lit behind the wheel.
    ctx.fillStyle = "#15141b";
    ctx.fillRect(0, 0, W, H);
    const glow = ctx.createRadialGradient(W / 2, 980, 60, W / 2, 980, 760);
    glow.addColorStop(0, sober ? "rgba(150,190,240,0.14)" : "rgba(255,240,214,0.20)");
    glow.addColorStop(1, sober ? "rgba(150,190,240,0)" : "rgba(255,240,214,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    // The title, above the wheel (two lines at most).
    if (title) {
      ctx.fillStyle = "#fffdf8";
      ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic";
      const px = fit(ctx, title, (p) => `700 ${p}px ${face}`, 92, 60, 940);
      const ls = lines(ctx, title, 940, 2);
      ls.forEach((l, i) => ctx.fillText(l, W / 2, 300 - (ls.length - 1) * px * 0.6 + i * px * 1.15));
    }

    // The wheel, 960 px across, centred on the frame's middle line.
    const D = 960;
    const cx = W / 2;
    const cy = 980;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.55)";
    ctx.shadowBlur = 60;
    ctx.shadowOffsetY = 24;
    ctx.beginPath();
    ctx.arc(cx, cy, D / 2 - 6, 0, Math.PI * 2);
    ctx.fillStyle = "#1d1b22";
    ctx.fill();
    ctx.restore();
    try { ctx.drawImage(source, cx - D / 2, cy - D / 2, D, D); } catch { /* a canvas being resized */ }

    if (kind === "wheel" && sober) {
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.fillStyle = "#1d1b22";
      ctx.fill();
      // the drop of the page (SpinningWheel's SVG), in white
      const u = (D * 0.096) / 64;
      ctx.save();
      ctx.translate(cx + D / 2 + D * 0.045 - 64 * u, cy - 20 * u);
      ctx.scale(u, u);
      ctx.beginPath();
      ctx.moveTo(2, 20);
      ctx.lineTo(42, 6.5);
      ctx.quadraticCurveTo(60, 6, 60, 20);
      ctx.quadraticCurveTo(60, 34, 42, 33.5);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.restore();
    } else if (kind === "wheel") {
      // The hub, and the pointer on the right where the wheel's own stands.
      ctx.beginPath();
      ctx.arc(cx, cy, 92, 0, Math.PI * 2);
      ctx.fillStyle = "#fffdf8";
      ctx.fill();
      ctx.lineWidth = 12;
      ctx.strokeStyle = "#1d1b22";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, 70, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e3bb5c";
      ctx.stroke();
      const px = cx + D / 2 - 8;
      ctx.save();
      ctx.translate(px, cy);
      ctx.beginPath();
      ctx.moveTo(-58, 0);
      ctx.lineTo(18, -34);
      ctx.quadraticCurveTo(54, -36, 54, 0);
      ctx.quadraticCurveTo(54, 36, 18, 34);
      ctx.closePath();
      ctx.fillStyle = "#fffdf8";
      ctx.shadowColor = "rgba(0,0,0,0.55)";
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(24, 0, 13, 0, Math.PI * 2);
      ctx.fillStyle = "#e3bb5c";
      ctx.fill();
      ctx.restore();
    }

    // The winner's card, rising in under half a second.
    if (this.winner) {
      const t = Math.min(1, (performance.now() - this.winner.at) / 420);
      const e = 1 - Math.pow(1 - t, 3);
      const color = this.winner.color || "#2d5cc8";
      const ink = textOn(color);
      const cardW = 940;
      const cardH = 300;
      const x = (W - cardW) / 2;
      const y = 1500 + (1 - e) * 120;
      ctx.save();
      ctx.globalAlpha = e;
      ctx.shadowColor = "rgba(0,0,0,0.45)";
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 16;
      roundRect(ctx, x, y, cardW, cardH, 36);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
      ctx.fillStyle = ink;
      ctx.textAlign = "center";
      ctx.font = `600 40px ${SANS}`;
      ctx.globalAlpha = e * 0.85;
      ctx.fillText(winnerWord.toUpperCase(), W / 2, y + 86);
      ctx.globalAlpha = e;
      fit(ctx, this.winner.name, (p) => `${sober ? 700 : 800} ${p}px ${face}`, 120, 48, cardW - 80);
      ctx.fillText(lines(ctx, this.winner.name, cardW - 80, 1)[0] ?? "", W / 2, y + 220);
      ctx.restore();
    }

    // The site's address, small: whoever sees the video knows where the wheel is.
    ctx.fillStyle = "rgba(255,253,248,0.62)";
    ctx.textAlign = "center";
    ctx.font = `600 38px ${SANS}`;
    ctx.fillText("realwheelpicker.com", W / 2, H - 68);
  }
}

/** A file name from the draw's title: letters, digits and dashes only. */
export function videoFileName(title: string, ext: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .toLowerCase();
  return `${base || "wheel"}-realwheelpicker.${ext}`;
}
