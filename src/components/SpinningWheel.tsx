import { useEffect, useRef, useState, useMemo } from "react";
import { cryptoRandom } from "@/lib/cryptoRandom";
import { hapticTick, hapticWin } from "@/lib/haptics";
import { useOptionalLanguage } from "@/contexts/LanguageContext";
import { EXTRA_UI } from "@/i18n/extra";

// Label of the hub button, per interface language (kept short: the hub is small).
const HUB_TEXT: Record<string, [string, string, string]> = {
  en: ["SPIN", "tap to play", "Spin the wheel"],
  fr: ["LANCER", "appuie ici", "Lancer la roue"],
  es: ["GIRAR", "toca aquí", "Girar la ruleta"],
  de: ["DREHEN", "hier tippen", "Rad drehen"],
  pt: ["GIRAR", "toque aqui", "Girar a roleta"],
  it: ["GIRA", "tocca qui", "Gira la ruota"],
};

// Wheel lettering: Anton (self-hosted, SIL OFL), a condensed poster face. Its
// narrow letters let a name run along a slice at a larger size than a regular
// sans, which is what fairground and game-show wheels do.
const LABEL_FONT = "'Anton', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif";
const INK = '#16161d';

// Black or white lettering, whichever reads on the slice colour. White is kept
// while it has a 3:1 contrast (large bold text), ink is used above that.
const darkTextCache = new Map<string, boolean>();
function needsDarkText(color: string): boolean {
  const known = darkTextCache.get(color);
  if (known !== undefined) return known;
  let dark = false;
  try {
    const probe = document.createElement('canvas');
    probe.width = probe.height = 1;
    const x = probe.getContext('2d', { willReadFrequently: true });
    if (x) {
      x.fillStyle = '#000';
      x.fillStyle = color;
      x.fillRect(0, 0, 1, 1);
      const [r, g, b] = x.getImageData(0, 0, 1, 1).data;
      const lin = (v: number) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
      const luminance = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
      dark = 1.05 / (luminance + 0.05) < 3;
    }
  } catch { /* keep white */ }
  darkTextCache.set(color, dark);
  return dark;
}

interface Participant {
  pseudo: string;
  weight: number;
}

interface SpinningWheelProps {
  participants: Participant[];
  isSpinning: boolean;
  onComplete: (winners: string[]) => void;
  mode: "simple" | "advanced";
  winnersCount: number;
  onSpin?: () => void;
  onTick?: () => void;
  colors?: string[];
  borderStyle?: string; // 'default' | 'white' | 'gold' | 'rainbow' | 'none'
  backgroundImage?: string;
  size?: number; // display size in px, default 480
  displaySize?: string; // CSS length for the on-screen size (overrides the default viewport-based formula)
  spinDuration?: number; // seconds, default 8
  clickToSpinLabel?: string;
  clickToSpinSub?: string;
  compact?: boolean; // true = reduced padding for multi-wheel mode
  wheelShape?: string; // 'circle' | 'star6' | 'star8' | 'heart' | 'hexagon'
  hubTheme?: string;   // 'default' | 'gold' | 'fire' | 'ice' | 'cosmic' | 'rose' | 'orange' | 'forest' | 'neon' | 'purple' | 'crimson' | 'teal' | 'amber'
  idleAnimation?: boolean; // continuous slow rotation when not spinning. Off by default — was causing serious lag in production (60fps React re-render + full canvas redraw). Re-enable per-page if needed.
  centerSpinButton?: boolean; // editorial design: replaces the canvas hub + arc text with a React overlay button (.btn-spin-center). Default true when onSpin is provided.
  /** Each slice also shows its chance, e.g. "25 %" (weighted wheels). */
  showPercent?: boolean;
  /** Marquee bulbs round the rim: they chase while the wheel spins and flash on the result (home stage). */
  marquee?: boolean;
  /** Called with the colour of the slice under the pointer each time it changes (ambient light). */
  onPointerColor?: (color: string) => void;
}

// Editorial palette — 12 dopamine-saturated colors aligned with the brand
// spin button halo (--rose / --amber / --violet / --emerald / --sky). Replaces
// the previous harmonized HSL family (which read as "Pro tool muted") with the
// vibrant accents from the editorial design system. Anchored on hot-pink (--rose),
// amber and violet — same colors as the rotating conic-gradient halo of the
// `.btn-spin-center` overlay so the wheel and the SPIN button feel like one piece.
const DEFAULT_COLORS = [
  '#ff2e7e', // hot pink   (--rose)
  '#ffb800', // amber      (--amber)
  '#8b3dff', // violet     (--violet)
  '#00e5b4', // mint
  '#ff6b35', // orange
  '#4361ff', // electric blue
  '#ffd60a', // sun yellow
  '#ff006e', // magenta    (--hot-pink)
  '#00c896', // emerald    (--emerald)
  '#c77dff', // lavender
  '#ff8c42', // peach      (--amber-2 echo)
  '#06d6a0', // teal
];

// ── Hub theme presets ───────────────────────────────────────────────────────
const HUB_PRESETS: Record<string, { bg: [string, string, string]; border: string; inner: string; dot: string }> = {
  gold:    { bg: ['#4a3800', '#2e2200', '#1a1200'], border: '#ffd700', inner: 'rgba(255,215,0,0.5)',    dot: '#ffd700' },
  fire:    { bg: ['#4a0800', '#2e0400', '#1a0000'], border: '#ff4500', inner: 'rgba(255,69,0,0.5)',     dot: '#ff6d00' },
  ice:     { bg: ['#00203a', '#001020', '#00080f'], border: '#00c8ff', inner: 'rgba(0,200,255,0.5)',    dot: '#7ae7ff' },
  cosmic:  { bg: ['#1a0038', '#0d001f', '#06000f'], border: '#c77dff', inner: 'rgba(199,125,255,0.5)', dot: '#e0aaff' },
  rose:    { bg: ['#2d0015', '#180008', '#0a0003'], border: '#ff85c1', inner: 'rgba(255,133,193,0.5)', dot: '#ff85c1' },
  orange:  { bg: ['#3d1800', '#200d00', '#0f0600'], border: '#ff9e0d', inner: 'rgba(255,158,13,0.5)',  dot: '#ffba08' },
  forest:  { bg: ['#001f08', '#001004', '#000802'], border: '#52b788', inner: 'rgba(82,183,136,0.5)',  dot: '#74c69d' },
  neon:    { bg: ['#00101a', '#000810', '#000408'], border: '#0af5ff', inner: 'rgba(10,245,255,0.5)',   dot: '#0af5ff' },
  purple:  { bg: ['#150030', '#0a0018', '#04000a'], border: '#9d4edd', inner: 'rgba(157,78,221,0.5)',  dot: '#c77dff' },
  crimson: { bg: ['#300000', '#180000', '#080000'], border: '#e53e3e', inner: 'rgba(229,62,62,0.5)',   dot: '#fc8181' },
  teal:    { bg: ['#001820', '#000c10', '#000608'], border: '#14b8a6', inner: 'rgba(20,184,166,0.5)',  dot: '#2dd4bf' },
  amber:   { bg: ['#2e1a00', '#180e00', '#080500'], border: '#f59e0b', inner: 'rgba(245,158,11,0.5)',  dot: '#fbbf24' },
};

// ── Wheel shape path helpers ─────────────────────────────────────────────────
function pathStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, points: number) {
  const innerR = r * 0.44;
  const step = Math.PI / points;
  ctx.beginPath();
  for (let i = 0; i < 2 * points; i++) {
    const ri = i % 2 === 0 ? r : innerR;
    const angle = i * step - Math.PI / 2;
    const x = cx + ri * Math.cos(angle);
    const y = cy + ri * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function pathHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const s = r / 100; // larger scale to fill the wheel area
  const ox = cx, oy = cy + r * 0.05;
  ctx.beginPath();
  ctx.moveTo(ox, oy + 70 * s);
  ctx.bezierCurveTo(ox - 20 * s, oy + 40 * s, ox - 130 * s, oy + 20 * s, ox - 130 * s, oy - 35 * s);
  ctx.bezierCurveTo(ox - 130 * s, oy - 90 * s, ox - 65 * s, oy - 110 * s, ox, oy - 65 * s);
  ctx.bezierCurveTo(ox + 65 * s, oy - 110 * s, ox + 130 * s, oy - 90 * s, ox + 130 * s, oy - 35 * s);
  ctx.bezierCurveTo(ox + 130 * s, oy + 20 * s, ox + 20 * s, oy + 40 * s, ox, oy + 70 * s);
  ctx.closePath();
}

function pathHexagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2 - Math.PI / 6;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawShapePath(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, shape: string) {
  switch (shape) {
    case 'star6':   pathStar(ctx, cx, cy, r, 6); break;
    case 'star8':   pathStar(ctx, cx, cy, r, 8); break;
    case 'heart':   pathHeart(ctx, cx, cy, r); break;
    case 'hexagon': pathHexagon(ctx, cx, cy, r); break;
    default: ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); break;
  }
}

// Draw a rounded rectangle using arcTo (compatible with all browsers)
function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number, r: number
) {
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y,     x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x,     y + h, r);
  ctx.arcTo(x,     y + h, x,     y,     r);
  ctx.arcTo(x,     y,     x + w, y,     r);
  ctx.closePath();
}

// ── Cubic-bezier easing — matches CSS `cubic-bezier(x1, y1, x2, y2)` ──
// Replaces the legacy 2-phase (gentle push + exp friction) easing with the
// editorial spin curve from the zip prototype: cubic-bezier(0.17, 0.67, 0.16,
// 0.99). Visually: fast initial kick, then a long very-smooth deceleration —
// the deceleration tail matches CSS transitions, which is what makes the spin
// feel premium / "Apple-like" rather than mechanical.
function bezierEasing(x1: number, y1: number, x2: number, y2: number) {
  const A = (a1: number, a2: number) => 1 - 3 * a2 + 3 * a1;
  const B = (a1: number, a2: number) => 3 * a2 - 6 * a1;
  const C = (a1: number) => 3 * a1;
  const calc = (t: number, a1: number, a2: number) =>
    ((A(a1, a2) * t + B(a1, a2)) * t + C(a1)) * t;
  const slope = (t: number, a1: number, a2: number) =>
    3 * A(a1, a2) * t * t + 2 * B(a1, a2) * t + C(a1);

  // Newton-Raphson, max 8 iterations — plenty given our 60fps timestep.
  const getTForX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const cs = slope(t, x1, x2);
      if (cs === 0) return t;
      const cx = calc(t, x1, x2) - x;
      t -= cx / cs;
    }
    return t;
  };

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return calc(getTForX(x), y1, y2);
  };
}

// Pre-built easing curve for the editorial spin — instantiated once at module
// load so the animate() loop doesn't allocate closures per frame.
const ED_SPIN_EASING = bezierEasing(0.17, 0.67, 0.16, 0.99);

export function SpinningWheel({
  participants, isSpinning, onComplete, mode, winnersCount,
  onSpin, onTick, colors, borderStyle = 'default', backgroundImage, marquee = false, onPointerColor, showPercent = false,
  size = 480, spinDuration = 5.4, clickToSpinLabel, clickToSpinSub, compact = false,
  wheelShape = 'circle', hubTheme = 'default', idleAnimation = false,
  centerSpinButton = true, displaySize,
}: SpinningWheelProps) {
  const uiLang = useOptionalLanguage()?.language ?? "en";
  const hubText = HUB_TEXT[uiLang] ?? EXTRA_UI[uiLang]?.hub ?? HUB_TEXT.en;
  // Editorial overlay: when a spin handler is provided, swap the canvas-drawn
  // hub + "Click to spin" arc text for a React `.btn-spin-center` button (with
  // animated conic-gradient halo, defined in editorial.css). Pass
  // `centerSpinButton={false}` to opt back into the legacy canvas hub.
  const showCenterSpin = centerSpinButton && !!onSpin;
  const COLORS = colors && colors.length > 0 ? colors : DEFAULT_COLORS;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotation, setRotation] = useState(0);
  const rotationRef = useRef(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const animationRef = useRef<number>();
  const startTimeRef = useRef<number>(0);
  const selectedWinnersRef = useRef<string[]>([]);
  const lastTickSegmentRef = useRef(-1);
  const idleAnimRef = useRef<number>();
  const hasSpunRef = useRef(false);
  const idleLastTimeRef = useRef(0);
  const lastDrawTimeRef = useRef(0);

  // Stable refs for callbacks — prevents animation restarts when parent re-renders
  const onCompleteRef = useRef(onComplete);
  const onTickRef = useRef(onTick);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);
  useEffect(() => { onTickRef.current = onTick; }, [onTick]);
  const onPointerColorRef = useRef(onPointerColor);
  useEffect(() => { onPointerColorRef.current = onPointerColor; }, [onPointerColor]);
  // The bulbs flash for a few seconds once the wheel has stopped.
  const [justWon, setJustWon] = useState(false);
  useEffect(() => {
    if (!justWon) return;
    const id = window.setTimeout(() => setJustWon(false), 3200);
    return () => window.clearTimeout(id);
  }, [justWon]);

  // Swipe-to-spin touch state
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isAdvanced = mode === "advanced";

  const themeColor = isAdvanced ? 'hsl(215, 92%, 44%)' : 'hsl(240, 3%, 12%)';
  const themeColorLight = isAdvanced ? 'hsl(215, 92%, 56%)' : 'hsl(240, 3%, 30%)';
  const themeColorDark = isAdvanced ? 'hsl(215, 92%, 36%)' : 'hsl(240, 3%, 8%)';
  const themeColorGlow = isAdvanced ? 'hsla(215, 92%, 44%, 0.3)' : 'hsla(240, 3%, 12%, 0.3)';
  const themeColorHalf = isAdvanced ? 'hsla(215, 92%, 44%, 0.5)' : 'hsla(240, 3%, 12%, 0.5)';
  const themeStroke = isAdvanced ? 'hsl(215, 92%, 36%)' : 'hsl(240, 3%, 8%)';

  const segments = useMemo(() => {
    const totalWeight = participants.reduce((sum, p) => sum + (mode === "simple" ? 1 : p.weight), 0);
    let currentAngle = 0;
    return participants.map((p, i) => {
      const weight = mode === "simple" ? 1 : p.weight;
      const segmentAngle = (weight / totalWeight) * Math.PI * 2;
      const segment = {
        pseudo: p.pseudo,
        weight,
        color: COLORS[i % COLORS.length],
        startAngle: currentAngle,
        endAngle: currentAngle + segmentAngle,
      };
      currentAngle += segmentAngle;
      return segment;
    });
  }, [participants, mode]);

  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const [bgImgVersion, setBgImgVersion] = useState(0);
  useEffect(() => {
    if (!backgroundImage) { bgImgRef.current = null; return; }
    const img = new Image();
    img.onload = () => { bgImgRef.current = img; setBgImgVersion(v => v + 1); };
    img.src = backgroundImage;
  }, [backgroundImage]);

  // Sharp on retina screens: the canvas is drawn at up to 2x. It starts at 1
  // (what the server renders) and is raised after mount. Very long lists stay
  // at 1 so the spin stays smooth on modest phones.
  const [pixelRatio, setPixelRatio] = useState(1);
  useEffect(() => {
    setPixelRatio(participants.length > 80 ? 1 : Math.min(2, window.devicePixelRatio || 1));
  }, [participants.length]);
  const dpr = pixelRatio;
  // Redraw once the wheel typeface has loaded: the fallback has other widths.
  const [fontReady, setFontReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (!fonts || typeof fonts.load !== 'function') return;
    fonts.load("400 24px Anton").then(() => { if (alive) setFontReady(true); }).catch(() => { /* fallback face */ });
    return () => { alive = false; };
  }, []);
  // Size and wording of each label, computed once per list (not per frame).
  const labelCacheRef = useRef<{ text: string; fs: number; dark: boolean; pct?: string; pfs?: number; reserve?: number }[] | null>(null);
  // The flapper: knocked by each peg, it springs back.
  const pointerRef = useRef<HTMLDivElement>(null);
  const lastKickRef = useRef(0);
  const kickPointer = () => {
    const el = pointerRef.current;
    if (!el || typeof el.animate !== 'function') return;
    const now = performance.now();
    if (now - lastKickRef.current < 45) return;
    lastKickRef.current = now;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate(
      [{ transform: 'rotate(-19deg)' }, { transform: 'rotate(4deg)', offset: 0.62 }, { transform: 'rotate(0deg)' }],
      { duration: 180, easing: 'ease-out' },
    );
  };
  // Drawn at the size it is shown (the canvas fills 90% of the wrapper), in
  // steps of 40px: sharp on a big screen, light on a phone. Compact wheels keep
  // their fixed size.
  const wrapRef = useRef<HTMLDivElement>(null);
  const [shownSize, setShownSize] = useState<number | null>(null);
  useEffect(() => {
    const el = wrapRef.current;
    if (compact || !el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((items) => {
      const w = items[0]?.contentRect.width ?? 0;
      if (w > 0) setShownSize(Math.max(240, Math.min(760, Math.ceil((w * 0.9) / 40) * 40)));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [compact]);
  const canvasDisplaySize = compact ? size : (shownSize ?? size);
  const canvasPixelSize = canvasDisplaySize * dpr;

  // ─── Draw function — extracted from the useEffect so we can call it directly
  // during the spin animation (bypassing React state and avoiding 60fps re-renders).
  const drawRef = useRef<((rotation: number) => void) | null>(null);

  // ─── Draw effect ──────────────────────────────────────────────────────────
  useEffect(() => {
    labelCacheRef.current = null;
    drawRef.current = (rotation: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const sz = canvasDisplaySize;
    const scale = sz / 480; // all fixed pixel values were designed for 480px canvas
    const center = sz / 2;
    // The rim reaches the edge of the round frame; shaped wheels keep a margin for their glow.
    const radius = wheelShape === 'circle' ? sz / 2 - Math.max(2, Math.round(2 * scale)) : sz / 2 - 20;

    ctx.clearRect(0, 0, sz, sz);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;

    // ── Shape clip (wraps wheel body; pointer + click text stay outside) ──
    const useShape = wheelShape !== 'circle';
    if (useShape) {
      ctx.save();
      drawShapePath(ctx, center, center, radius, wheelShape);
      ctx.clip();
      // Dark background so the shape doesn't show transparent holes
      drawShapePath(ctx, center, center, radius, wheelShape);
      ctx.fillStyle = 'hsl(222, 40%, 8%)';
      ctx.fill();
    }

    // ── Rotated context (wheel body) ──
    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(rotation);
    ctx.translate(-center, -center);

    // (outer glow removed — clip handled by CSS border-radius on wrapper)

    // ── Wheel face ──────────────────────────────────────────────────────────
    const rimW = (borderStyle === 'none' || useShape) ? 0 : Math.max(6, Math.round(15 * scale));
    const faceR = radius - rimW;
    const hasImage = !!bgImgRef.current;

    // Slices: flat enamel colours.
    segments.forEach((segment) => {
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, faceR, segment.startAngle - Math.PI / 2, segment.endAngle - Math.PI / 2);
      ctx.closePath();
      // With a picture, slices are white so the image drawn afterwards covers them.
      ctx.fillStyle = hasImage ? 'rgba(255,255,255,1)' : segment.color;
      ctx.fill();
    });

    if (!hasImage) {
      // One soft light for the whole face (brighter near the hub, a little
      // darker at the rim) instead of one gradient per slice.
      const light = ctx.createRadialGradient(center, center, faceR * 0.15, center, center, faceR);
      light.addColorStop(0, 'rgba(255,255,255,0.14)');
      light.addColorStop(0.55, 'rgba(255,255,255,0)');
      light.addColorStop(1, 'rgba(0,0,0,0.10)');
      ctx.beginPath();
      ctx.arc(center, center, faceR, 0, Math.PI * 2);
      ctx.fillStyle = light;
      ctx.fill();

      // Dividers: thin white strips between slices.
      if (segments.length > 1) {
        ctx.strokeStyle = 'rgba(255,255,255,0.92)';
        ctx.lineWidth = Math.max(1, (segments.length > 40 ? 1 : 2) * scale);
        ctx.beginPath();
        segments.forEach((segment) => {
          const a = segment.startAngle - Math.PI / 2;
          ctx.moveTo(center, center);
          ctx.lineTo(center + Math.cos(a) * faceR, center + Math.sin(a) * faceR);
        });
        ctx.stroke();
      }

      // Lettering runs from the hub to the rim, so the name under the flapper
      // (3 o'clock) reads level, left to right, as on a real prize wheel.
      const rOut = faceR - Math.round(12 * scale);
      const rMin = Math.max(sz * 0.1222 + 12 * scale, faceR * 0.27);
      if (!labelCacheRef.current) {
        const minFs = Math.max(7, 9 * scale);
        labelCacheRef.current = segments.map((segment) => {
          const segAngle = segment.endAngle - segment.startAngle;
          // Weighted wheels: the chance sits at the rim, the name just inside it.
          let pct: string | undefined;
          let pfs = 0;
          let reserve = 0;
          if (showPercent) {
            const share = segAngle / (Math.PI * 2);
            try { pct = new Intl.NumberFormat(document.documentElement.lang || 'en', { style: 'percent', maximumFractionDigits: share < 0.1 ? 1 : 0 }).format(share); }
            catch { pct = `${Math.round(share * 1000) / 10}%`; }
            pfs = Math.floor(Math.min(faceR * 0.085, 2 * rOut * Math.tan(Math.min(segAngle, 1.2) / 2) * 0.62));
            if (pfs >= minFs) { ctx.font = `400 ${pfs}px ${LABEL_FONT}`; reserve = ctx.measureText(pct).width + pfs * 0.55; }
            else pct = undefined;
          }
          const fit = (t: string) => {
            ctx.font = `400 100px ${LABEL_FONT}`;
            const unit = Math.max(1, ctx.measureText(t).width) / 100; // text width per px of font size
            let fs = Math.min(faceR * 0.19, (rOut - reserve - rMin) / unit);
            for (let k = 0; k < 10; k++) {
              const rIn = rOut - reserve - unit * fs;
              const room = segAngle >= Math.PI ? Infinity : 2 * rIn * Math.tan(segAngle / 2) * 0.86;
              if (fs * 0.92 <= room) break;
              fs *= 0.88;
            }
            return fs;
          };
          const base = segment.pseudo.trim();
          let text = base;
          let len = base.length;
          let fs = fit(text);
          while (fs < minFs && len > 3) {
            len = Math.max(3, Math.floor(len * 0.8));
            text = base.slice(0, len).trimEnd() + '…';
            fs = fit(text);
          }
          return { text, fs: Math.max(6, Math.floor(fs)), dark: needsDarkText(segment.color), pct, pfs, reserve };
        });
      }
      labelCacheRef.current.forEach((label, i) => {
        const segment = segments[i];
        if (!segment || !label.text) return;
        const mid = (segment.startAngle + segment.endAngle) / 2 - Math.PI / 2;
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(mid);
        ctx.font = `400 ${label.fs}px ${LABEL_FONT}`;
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = label.dark ? INK : '#ffffff';
        ctx.fillText(label.text, rOut - (label.reserve ?? 0), label.fs * 0.04);
        if (label.pct && label.pfs) {
          ctx.font = `400 ${label.pfs}px ${LABEL_FONT}`;
          ctx.globalAlpha = 0.85;
          ctx.fillText(label.pct, rOut, label.pfs * 0.04);
          ctx.globalAlpha = 1;
        }
        ctx.restore();
      });
    }

    // Rim with one peg per slice boundary: the flapper clicks on the pegs.
    if (rimW > 0) {
      ctx.beginPath();
      ctx.arc(center, center, radius - rimW / 2, 0, Math.PI * 2);
      ctx.strokeStyle = borderStyle === 'gold' ? '#d9a521' : borderStyle === 'white' ? '#ffffff' : INK;
      ctx.lineWidth = rimW;
      ctx.stroke();
      if (borderStyle === 'rainbow') {
        const steps = 12;
        for (let ri = 0; ri < steps; ri++) {
          ctx.beginPath();
          ctx.arc(center, center, radius - rimW / 2, (ri / steps) * Math.PI * 2 - Math.PI / 2, ((ri + 1) / steps) * Math.PI * 2 - Math.PI / 2);
          ctx.strokeStyle = `hsl(${ri * (360 / steps)}, 100%, 55%)`;
          ctx.lineWidth = rimW * 0.45;
          ctx.stroke();
        }
      }
      const step = Math.max(1, Math.ceil(segments.length / 60));
      const pegR = Math.max(1.4, Math.min(rimW * 0.25, 3.6 * scale));
      ctx.fillStyle = borderStyle === 'white' ? INK : '#ffffff';
      ctx.beginPath();
      segments.forEach((segment, i) => {
        if (i % step) return;
        const a = segment.startAngle - Math.PI / 2;
        const px = center + Math.cos(a) * (radius - rimW / 2);
        const py = center + Math.sin(a) * (radius - rimW / 2);
        ctx.moveTo(px + pegR, py);
        ctx.arc(px, py, pegR, 0, Math.PI * 2);
      });
      ctx.fill();
    }

    // Center circle (hub) — themed. Skipped when `showCenterSpin` is on so the
    // React `.btn-spin-center` overlay sits on a clean wheel center (no
    // double-stack of canvas hub + button).
    if (!showCenterSpin) {
      const hub = HUB_PRESETS[hubTheme];
      const hubBg0   = hub?.bg[0]  ?? 'hsl(222, 47%, 15%)';
      const hubBg1   = hub?.bg[1]  ?? 'hsl(222, 47%, 8%)';
      const hubBg2   = hub?.bg[2]  ?? 'hsl(222, 47%, 4%)';
      const hubBorder = hub?.border ?? themeColor;
      const hubInner  = hub?.inner  ?? themeColorHalf;
      const hubDot    = hub?.dot    ?? themeColor;

      const hubR = Math.round(30 * scale);
      const hubInnerR = Math.round(18 * scale);
      const hubDotR = Math.round(6 * scale);
      const centerGrad = ctx.createRadialGradient(center - Math.round(5 * scale), center - Math.round(5 * scale), 0, center, center, Math.round(35 * scale));
      centerGrad.addColorStop(0,   hubBg0);
      centerGrad.addColorStop(0.5, hubBg1);
      centerGrad.addColorStop(1,   hubBg2);
      ctx.beginPath();
      ctx.arc(center, center, hubR, 0, Math.PI * 2);
      ctx.fillStyle = centerGrad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(center, center, hubR, 0, Math.PI * 2);
      ctx.strokeStyle = hubBorder;
      ctx.lineWidth = Math.round(4 * scale);
      ctx.shadowColor = hubBorder;
      ctx.shadowBlur = Math.round(15 * scale);
      ctx.stroke();
      ctx.shadowBlur = 0;

      ctx.beginPath();
      ctx.arc(center, center, hubInnerR, 0, Math.PI * 2);
      ctx.strokeStyle = hubInner;
      ctx.lineWidth = Math.round(2 * scale);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(center, center, hubDotR, 0, Math.PI * 2);
      ctx.fillStyle = hubDot;
      ctx.fill();
    }

    ctx.restore(); // end of rotated context

    // ── Background image — FIXED (does not rotate with wheel) ──
    // Drawn after rotated context so it overlays segments but stays static.
    // Text + hub were already rendered inside the rotated ctx above.
    // We redraw hub on top after the image so it stays crisp.
    if (bgImgRef.current) {
      // 1. Draw image at full opacity — covers the white segment fills completely
      ctx.save();
      ctx.beginPath();
      if (useShape) drawShapePath(ctx, center, center, radius, wheelShape);
      else ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 1.0;
      ctx.drawImage(bgImgRef.current, center - radius, center - radius, radius * 2, radius * 2);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      ctx.restore();

      // 2. Second rotation pass: segment dividers + text drawn on top of image
      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(rotation);
      ctx.translate(-center, -center);
      segments.forEach((seg) => {
        // Dividers
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.lineTo(
          center + Math.cos(seg.startAngle - Math.PI / 2) * radius,
          center + Math.sin(seg.startAngle - Math.PI / 2) * radius
        );
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1, Math.round(scale));
        ctx.stroke();
        // Text
        const textMidAngle2 = (seg.startAngle + seg.endAngle) / 2 - Math.PI / 2;
        const segAngle2 = seg.endAngle - seg.startAngle;
        const textR2 = radius * 0.6;
        const arcChord2 = 2 * textR2 * Math.sin(segAngle2 / 2) * 0.82;
        const displayName2 = seg.pseudo.length > 15 ? seg.pseudo.substring(0, 14) + '…' : seg.pseudo;
        const fontSize2 = Math.max(8, Math.round(Math.min(arcChord2 / (displayName2.length * 0.52), radius * 0.22)));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius - 2, seg.startAngle - Math.PI / 2, seg.endAngle - Math.PI / 2);
        ctx.closePath();
        ctx.clip();
        ctx.font = `700 ${fontSize2}px 'Space Grotesk', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const tx2 = center + Math.cos(textMidAngle2) * textR2;
        const ty2 = center + Math.sin(textMidAngle2) * textR2;
        ctx.save();
        ctx.translate(tx2, ty2);
        const visualAngle2 = ((textMidAngle2 + rotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const textRot2 = (visualAngle2 > Math.PI / 2 && visualAngle2 < Math.PI * 3 / 2)
          ? textMidAngle2 + Math.PI : textMidAngle2;
        ctx.rotate(textRot2);
        ctx.shadowColor = 'rgba(0,0,0,0.85)';
        ctx.shadowBlur = Math.round(3 * scale);
        ctx.fillStyle = '#fff';
        ctx.fillText(displayName2, 0, 0);
        ctx.restore();
        ctx.restore(); // end segment clip
      });
      ctx.restore(); // end second rotation pass

      // 3. Redraw hub on top so it's always visible over the image. Skipped
      // when the React `.btn-spin-center` overlay handles the center.
      if (!showCenterSpin) {
        ctx.save();
        const hub2 = HUB_PRESETS[hubTheme];
        const hb0 = hub2?.bg[0] ?? 'hsl(222,47%,15%)';
        const hb1 = hub2?.bg[1] ?? 'hsl(222,47%,8%)';
        const hb2 = hub2?.bg[2] ?? 'hsl(222,47%,4%)';
        const hBorder = hub2?.border ?? themeColor;
        const hInner  = hub2?.inner  ?? themeColorHalf;
        const hDot    = hub2?.dot    ?? themeColor;
        const cg2 = ctx.createRadialGradient(center - Math.round(5*scale), center - Math.round(5*scale), 0, center, center, Math.round(35*scale));
        cg2.addColorStop(0, hb0); cg2.addColorStop(0.5, hb1); cg2.addColorStop(1, hb2);
        ctx.beginPath(); ctx.arc(center, center, Math.round(30*scale), 0, Math.PI * 2); ctx.fillStyle = cg2; ctx.fill();
        ctx.beginPath(); ctx.arc(center, center, Math.round(30*scale), 0, Math.PI * 2);
        ctx.strokeStyle = hBorder; ctx.lineWidth = Math.round(4*scale); ctx.shadowColor = hBorder; ctx.shadowBlur = Math.round(15*scale); ctx.stroke(); ctx.shadowBlur = 0;
        ctx.beginPath(); ctx.arc(center, center, Math.round(18*scale), 0, Math.PI * 2); ctx.strokeStyle = hInner; ctx.lineWidth = Math.round(2*scale); ctx.stroke();
        ctx.beginPath(); ctx.arc(center, center, Math.round(6*scale), 0, Math.PI * 2); ctx.fillStyle = hDot; ctx.fill();
        ctx.restore();
      }
    }

    // Release shape clip, then draw shape outline on top
    if (useShape) {
      ctx.restore(); // end shape clip
      ctx.save();
      drawShapePath(ctx, center, center, radius, wheelShape);
      const shapeStroke = borderStyle === 'gold' ? '#FFD700' : borderStyle === 'white' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.18)';
      ctx.strokeStyle = shapeStroke;
      ctx.lineWidth = Math.round(5 * scale);
      ctx.shadowColor = shapeStroke;
      ctx.shadowBlur = Math.round(18 * scale);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    }

    // The pointer is an element outside the round frame (see the markup below).

    // ── "Click to spin" — arc text following the wheel curve (wheelofnames style) ──
    // Skipped on dense wheels (6+ segments) where the labels already crowd the
    // center area: arc text would visually collide with names like "Hannah" /
    // "Alice" that extend inward from the segment midline. The pointer cursor
    // + hub click affordance are enough on dense wheels.
    // Also skipped when `showCenterSpin` is on — the React `.btn-spin-center`
    // overlay already says "SPIN / tap to play", so arc text would be redundant.
    if (clickToSpinLabel && !isAnimating && segments.length <= 5 && !showCenterSpin) {
      ctx.save();
      ctx.translate(center, center);

      const fs    = Math.max(11, Math.round(sz * 0.038));
      const subFs = Math.max(7,  Math.round(sz * 0.020));
      // Push the arc closer to the hub (0.34 → was 0.42) so it sits in the
      // ring between hub border and label inner edge.
      const arcR  = radius * 0.34;

      // Subtle dark backdrop ring so the white text stays legible above the
      // segment colors. Drawn before text so it sits behind it.
      ctx.beginPath();
      ctx.arc(0, 0, arcR + fs * 0.7, 0, Math.PI * 2);
      ctx.arc(0, 0, arcR - fs * 0.7, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(10, 15, 26, 0.28)';
      ctx.fill();

      const drawArcText = (text: string, fontSize: number, fontWeight: string, arcRadius: number, color: string) => {
        ctx.font = `${fontWeight} ${fontSize}px 'Space Grotesk', 'Inter', 'Arial', sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const gap = fontSize * 0.22; // spacing between characters
        const charWidths: number[] = [];
        let totalWidth = 0;
        for (const ch of text) {
          const w = ctx.measureText(ch).width + gap;
          charWidths.push(w);
          totalWidth += w;
        }

        const totalAngle = totalWidth / arcRadius;
        let angle = -Math.PI / 2 - totalAngle / 2;

        for (let i = 0; i < text.length; i++) {
          const charAngle = charWidths[i] / arcRadius;
          const a = angle + charAngle / 2;
          ctx.save();
          ctx.translate(arcRadius * Math.cos(a), arcRadius * Math.sin(a));
          ctx.rotate(a + Math.PI / 2);
          // Subtle shadow only
          ctx.shadowColor = 'rgba(0,0,0,0.55)';
          ctx.shadowBlur = 4;
          ctx.fillStyle = color;
          ctx.fillText(text[i], 0, 0);
          ctx.shadowBlur = 0;
          ctx.restore();
          angle += charAngle;
        }
      };

      drawArcText(clickToSpinLabel, fs, '600', arcR, '#ffffff');

      if (clickToSpinSub) {
        drawArcText(clickToSpinSub, subFs, '500', arcR * 0.68, 'rgba(255,255,255,0.75)');
      }

      ctx.restore();
    }
    };

    // Initial draw — use the ref to avoid stale `rotation` state in the closure
    // (after a spin, rotation state catches up; we draw with whatever ref says now).
    drawRef.current(rotationRef.current);
  }, [dpr, fontReady, segments, participants.length, mode, themeColor, themeColorDark, themeColorGlow, themeColorHalf, themeColorLight, themeStroke, borderStyle, bgImgVersion, isAnimating, clickToSpinLabel, clickToSpinSub, wheelShape, hubTheme, canvasDisplaySize, dpr, showCenterSpin, showPercent]);

  // Redraw when the controlled `rotation` state changes (after-spin sync,
  // initial render, deliberate setRotation calls). The spin animation itself
  // writes directly to drawRef.current without going through React state.
  useEffect(() => {
    drawRef.current?.(rotation);
  }, [rotation]);
  // ─────────────────────────────────────────────────────────────────────────

  // Idle rotation — 1 revolution per ~20s, stops on first spin.
  // Disabled when `idleAnimation={false}` (default true for backward compat).
  // This effect re-renders React + redraws the entire canvas at 60fps;
  // expensive on pages with many segments or stacked alongside other islands.
  useEffect(() => {
    if (!idleAnimation || hasSpunRef.current) return;
    const IDLE_SPEED = (2 * Math.PI) / 20000;
    idleLastTimeRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - idleLastTimeRef.current, 50);
      idleLastTimeRef.current = now;
      setRotation(r => {
        const next = r + IDLE_SPEED * dt;
        rotationRef.current = next;
        return next;
      });
      idleAnimRef.current = requestAnimationFrame(tick);
    };
    idleAnimRef.current = requestAnimationFrame(tick);
    return () => { if (idleAnimRef.current) cancelAnimationFrame(idleAnimRef.current); };
  }, [idleAnimation]);

  useEffect(() => {
    if (!isSpinning) return;
    hasSpunRef.current = true;
    if (idleAnimRef.current) {
      cancelAnimationFrame(idleAnimRef.current);
      idleAnimRef.current = undefined;
    }
  }, [isSpinning]);

  // Animation
  useEffect(() => {
    if (!isSpinning || isAnimating) return;

    setIsAnimating(true);
    startTimeRef.current = Date.now();

    const currentRotation = rotationRef.current;
    const spins = 10 + cryptoRandom() * 5;
    const randomAngle = cryptoRandom() * Math.PI * 2;
    const totalRotation = spins * Math.PI * 2 + randomAngle;
    const finalRotation = currentRotation + totalRotation;

    const finalRotMod = ((finalRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    // Right pointer: segment angle = π/2 - finalRotation
    const pointerInWheelSpace = ((Math.PI / 2 - finalRotMod) + Math.PI * 2) % (Math.PI * 2);

    let winnerIndex = segments.length - 1;
    for (let i = 0; i < segments.length; i++) {
      if (pointerInWheelSpace >= segments[i].startAngle && pointerInWheelSpace < segments[i].endAngle) {
        winnerIndex = i; break;
      }
    }

    selectedWinnersRef.current = [segments[winnerIndex].pseudo];

    if (winnersCount > 1) {
      const additionalWinners: string[] = [];
      const availableIndices = segments.map((_, i) => i).filter(i => i !== winnerIndex);
      for (let i = 1; i < winnersCount && availableIndices.length > 0; i++) {
        const availableSegments = availableIndices.map(idx => segments[idx]);
        const availableTotalWeight = availableSegments.reduce((sum, s) => sum + s.weight, 0);
        const rand = cryptoRandom() * availableTotalWeight;
        let cum = 0;
        for (let j = 0; j < availableSegments.length; j++) {
          cum += availableSegments[j].weight;
          if (rand <= cum) {
            additionalWinners.push(availableSegments[j].pseudo);
            availableIndices.splice(j, 1);
            break;
          }
        }
      }
      selectedWinnersRef.current = [segments[winnerIndex].pseudo, ...additionalWinners];
    }

    const duration = spinDuration * 1000;
    const startRotation = currentRotation;

    const animate = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // Editorial spin curve — `cubic-bezier(0.17, 0.67, 0.16, 0.99)`.
      // Snappy initial kick (segments fly past), then a very long smooth
      // deceleration as the wheel coasts toward the winning slice. Matches
      // the `transition` declared on the SVG <g> in the zip prototype.
      const easeOut = ED_SPIN_EASING(progress);

      const newRotation = startRotation + totalRotation * easeOut;
      rotationRef.current = newRotation;
      // Bypass React state during the spin — draw directly to canvas via the ref.
      // This avoids 60fps full component re-renders + 60fps full canvas redraws
      // (the draw effect would re-fire on every rotation state change). We sync
      // the React state once at the end of the spin below.
      // Every frame is drawn: the face no longer uses per-slice gradients or
      // text shadows, so a redraw is cheap.
      drawRef.current?.(newRotation);

      {
        const pointerAngle = ((Math.PI / 2 - newRotation) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        let currentSeg = segments.length - 1;
        for (let i = 0; i < segments.length; i++) {
          if (pointerAngle >= segments[i].startAngle && pointerAngle < segments[i].endAngle) {
            currentSeg = i; break;
          }
        }
        if (currentSeg !== lastTickSegmentRef.current) {
          const first = lastTickSegmentRef.current === -1;
          lastTickSegmentRef.current = currentSeg;
          if (!first && segments.length > 1) {
            kickPointer();
            hapticTick(); // a light tap on phones, as each peg hits the flapper
          }
          onTickRef.current?.();
          onPointerColorRef.current?.(segments[currentSeg]?.color ?? '#ffffff');
        }
      }

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Sync React state with the final rotation (we bypassed setState during
        // the animation to avoid re-renders; this catches the state up).
        // Force a final paint so the wheel rests at exactly the winner position
        // even if the throttle skipped the last frame.
        drawRef.current?.(newRotation);
        setRotation(newRotation);
        setIsAnimating(false);
        if (marquee) setJustWon(true);
        hapticWin();
        onCompleteRef.current(selectedWinnersRef.current);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [isSpinning, segments, winnersCount]); // callbacks use refs — no need in deps

  if (participants.length === 0) return null;

  const colorClass = isAdvanced ? "accent" : "primary";

  // Touch handlers — swipe anywhere on the canvas triggers spin
  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    if (!touchStartRef.current || !onSpin || isSpinning || isAnimating) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - touchStartRef.current.x;
    const dy = touch.clientY - touchStartRef.current.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    // Swipe of >40px OR tap (dist < 10) both trigger spin
    if (dist > 40 || dist < 10) onSpin();
    touchStartRef.current = null;
  };

  // Displayed radius for click-zone check (accounting for possible CSS scaling)
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!onSpin || isSpinning || isAnimating) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;
    // Display radius in CSS pixels
    const displayRadius = rect.width / 2;
    if (dx * dx + dy * dy <= displayRadius * displayRadius) {
      onSpin();
    }
  };

  return (
    <div className={`flex flex-col items-center ${compact ? 'gap-1 py-2' : 'gap-4 pt-0 pb-4'}`}>

      {/* Outer wrapper for sparkles (not clipped) */}
      <div
        ref={wrapRef}
        className="relative mx-auto"
        style={{
          // Wheel sizing — back to viewport-based after a `min(100%, ...)`
          // attempt collapsed the wheel to 0×0 on the homepage (the parent
          // flex column has no explicit width so 100% resolved to 0).
          // `min(90vw, calc(90vh - 80px))` is the original responsive logic.
          // Capped at 540px so the wheel never inflates beyond canvas res.
          // The height term leaves room for the header, the title and the main
          // button, so wheel and button fit in one screen on a laptop; the
          // 280px floor keeps the wheel usable on a phone held sideways.
          width: compact ? `${canvasDisplaySize}px` : (displaySize ?? 'min(92vw, max(280px, calc(100vh - var(--wheel-headroom, 255px))), 720px)'),
          height: compact ? `${canvasDisplaySize}px` : (displaySize ?? 'min(92vw, max(280px, calc(100vh - var(--wheel-headroom, 255px))), 720px)'),
          aspectRatio: '1 / 1',
        }}
      >
        {/* Circular clip + soft shadow.
            Old shadow was `0 16px 48px rgba(0,0,0,0.55), 0 4px 12px rgba(0,0,0,0.35)`
            — too heavy, formed a visible dark "square" halo around the wheel
            on the cream + ellipse background (Noé 2026-05-05: "ya une sorte
            de carré autour de la roue d'accueil, c'est moche"). New shadow
            matches the prototype: a single soft drop with low alpha so the
            wheel just floats subtly above the bg, no rectangle leak. */}
        <div
          style={{
            position: 'absolute',
            // 5% all round: room for the flapper on the right, wheel stays centred.
            inset: '5%',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: compact ? undefined : '0 1px 2px rgba(0,0,0,0.25), 0 14px 30px -12px rgba(0,0,0,0.35)',
          }}
        >
          <canvas
            ref={canvasRef}
            width={canvasPixelSize}
            height={canvasPixelSize}
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              cursor: onSpin && !isSpinning && !isAnimating ? 'pointer' : 'default',
            }}
            onClick={handleCanvasClick}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          />
        </div>

        {marquee && !compact && (
          <div className={`wheel-marquee${isAnimating ? ' is-running' : ''}${justWon && !isAnimating ? ' is-won' : ''}`} aria-hidden="true">
            {Array.from({ length: 32 }, (_, i) => <i key={i} style={{ ['--i' as string]: i } as React.CSSProperties} />)}
          </div>
        )}

        {/* Flapper: outside the round frame, its tip rests on the pegs of the rim. */}
        <div className="wheel-flapper" aria-hidden="true">
          <div ref={pointerRef} className="wheel-flapper-arm">
            <svg viewBox="0 0 64 40" focusable="false">
              <path d="M3 20 L44 5 Q61 5 61 20 Q61 35 44 35 Z" fill="#16161d" stroke="#ffffff" strokeWidth="3" strokeLinejoin="round" />
              <circle cx="46" cy="20" r="5" fill="#ffffff" />
            </svg>
          </div>
        </div>

        {/* Editorial center SPIN button — sits inside the wheel hub. Replaces
            the canvas-drawn hub + arc text. Uses .btn-spin-center from
            editorial.css (animated conic-gradient halo). */}
        {showCenterSpin && (
          <button
            type="button"
            onClick={onSpin}
            disabled={isSpinning}
            className="btn-spin-center"
            aria-label={hubText[2]}
          >
            {isSpinning ? (
              <span className="spin-loading"><span /><span /><span /></span>
            ) : (
              <>
                <span className="spin-label">{hubText[0]}</span>
                <span className="spin-sub">{hubText[1]}</span>
              </>
            )}
          </button>
        )}
      </div>

      {isSpinning && (
        <div className="flex gap-2 mt-2">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full bg-${colorClass} animate-bounce`}
              style={{ animationDelay: `${i * 0.1}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
