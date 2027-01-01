"use client";
import { useEffect, useRef } from "react";

/**
 * Confetti over the whole page when a wheel lands on its winner.
 *
 * "party" (every wheel): paper confetti, small rectangles in the wheel's
 * paints, rains from the top of the window over the whole page for about four
 * seconds. Each piece tumbles (its height follows the cosine of its tilt, and
 * its back is a shade darker), turns slowly and sways as it falls, slowed by
 * the air to a steady speed. Time-based, so a 120 Hz phone sees the same fall
 * as a 60 Hz screen; the number of pieces follows the window's area (70 on a
 * phone, 170 at most), drawn in one canvas: light on a modest phone.
 *
 * "snow" (Secret Santa): a gentler fall of snowflakes, gold stars and white
 * dots, from a soft puff where the wheel is.
 *
 * With prefers-reduced-motion nothing falls: the completion callback is called
 * on the next frame, so the page carries on.
 */

interface ConfettiEffectProps {
  active: boolean;
  onComplete?: () => void;
  /** "snow": a gentler fall of snowflakes, gold stars and white dots (Secret Santa). */
  variant?: 'party' | 'snow';
  /** The paper's colours (#rrggbb), the wheel's paints without it: a page whose wheel has its own colours. */
  colors?: readonly string[];
}

// ─── Party: paper confetti from the top ──────────────────────────────────────

// The paints of the wheel and its brass (no white: it vanishes on the page).
const PAPER = ["#e0452f", "#f4b72f", "#2d5cc8", "#f28c9b", "#178f66", "#f08a2a", "#5b47a8", "#7cc4d6", "#e3bb5c", "#d7263d"];

/** The back of a piece of paper: its paint, a shade darker. */
function backOf(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const k = 0.68;
  const r = Math.round(((n >> 16) & 255) * k), g = Math.round(((n >> 8) & 255) * k), b = Math.round((n & 255) * k);
  return `rgb(${r}, ${g}, ${b})`;
}

interface Paper {
  x: number; y: number;          // CSS px
  vx: number; vy: number;        // px per second
  w: number; h: number;
  rot: number; spin: number;     // in the plane: rad, rad/s
  tilt: number; flutter: number; // the tumble: phase, rad/s
  sway: number; swayAmp: number; swayHz: number;
  front: string; back: string;
  delay: number;                 // seconds before it starts to fall
}

const PARTY_SECONDS = 4.2;
const PARTY_FADE_FROM = 3.4;

function partyFall(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, W: number, H: number, dpr: number, paper: readonly string[], done: () => void): () => void {
  const n = Math.round(Math.min(170, Math.max(70, (W * H) / 9000)));
  // Paper falls at a steady speed: about 3 s from top to bottom of the window.
  const terminal = Math.max(260, H * 0.36);
  const gravity = 900;
  const drag = gravity / terminal;
  const pieces: Paper[] = [];
  for (let i = 0; i < n; i++) {
    const paint = paper[Math.floor(Math.random() * paper.length)];
    const w = 6 + Math.random() * 5;
    const h = w * (1.35 + Math.random() * 0.7);
    pieces.push({
      x: Math.random() * W,
      y: -h - Math.random() * H * 0.22,
      vx: (Math.random() - 0.5) * 70,
      vy: terminal * (0.3 + Math.random() * 0.4),
      w, h,
      rot: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 5,
      tilt: Math.random() * Math.PI * 2,
      flutter: 5 + Math.random() * 8,
      sway: Math.random() * Math.PI * 2,
      swayAmp: 14 + Math.random() * 34,
      swayHz: 0.6 + Math.random() * 0.9,
      front: paint,
      back: backOf(paint),
      // a first wave at once, then the rest over a second and a half
      delay: i < n * 0.55 ? Math.random() * 0.25 : 0.25 + Math.random() * 1.25,
    });
  }

  let raf = 0;
  const t0 = performance.now();
  let last = t0;
  const step = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    const t = (now - t0) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (t >= PARTY_SECONDS) { done(); return; }
    ctx.globalAlpha = t > PARTY_FADE_FROM ? Math.max(0, 1 - (t - PARTY_FADE_FROM) / (PARTY_SECONDS - PARTY_FADE_FROM)) : 1;
    let falling = 0;
    for (const p of pieces) {
      if (t < p.delay) { falling++; continue; }
      p.vy += (gravity - drag * p.vy) * dt;
      p.vx -= p.vx * 1.2 * dt;
      p.x += (p.vx + Math.sin(p.sway + t * p.swayHz * Math.PI * 2) * p.swayAmp) * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
      p.tilt += p.flutter * dt;
      if (p.y - p.h > H) continue;
      falling++;
      const f = Math.cos(p.tilt);
      const c = Math.cos(p.rot) * dpr, s = Math.sin(p.rot) * dpr;
      // the piece's own frame: turned by rot, its height scaled by the tumble
      ctx.setTransform(c, s, -s * f, c * f, p.x * dpr, p.y * dpr);
      ctx.fillStyle = f >= 0 ? p.front : p.back;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    }
    if (falling === 0) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      done();
      return;
    }
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}

// ─── Snow: the Secret Santa's gentle fall ────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  shape: 'circle' | 'star' | 'flake';
  rotation: number;
  rotSpeed: number;
  opacity: number;
  gravity: number;
}

// Snow, a few gold stars and the odd red berry.
const SNOW_COLORS = ["#ffffff", "#ffffff", "#fff8e8", "#eef5ff", "#f3dc9c", "#e2b04a", "#c8283e"];
const SNOW_SHAPES: Particle['shape'][] = ['circle', 'circle', 'flake', 'flake', 'star'];

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;
  switch (p.shape) {
    case 'circle':
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'star': {
      const r = p.size / 2;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 === 0 ? r : r * 0.45;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(rr * Math.cos(a), rr * Math.sin(a));
        else ctx.lineTo(rr * Math.cos(a), rr * Math.sin(a));
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'flake': {
      const r = p.size / 2;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = Math.max(1, p.size / 9);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        ctx.moveTo(-r * Math.cos(a), -r * Math.sin(a));
        ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

function snowFall(ctx: CanvasRenderingContext2D, W: number, H: number, done: () => void): () => void {
  const cx = W / 2;
  const cy = H * 0.4; // slightly above center where the wheel usually sits
  const particles: Particle[] = [];
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

  // A soft puff of sparkles where the wheel is
  for (let i = 0; i < 40; i++) {
    const angle = (i / 60) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const speed = 3 + Math.random() * 6;
    particles.push({
      x: cx + (Math.random() - 0.5) * 10,
      y: cy + (Math.random() - 0.5) * 10,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2, // slight upward bias
      color: pick(SNOW_COLORS),
      size: 5 + Math.random() * 9,
      shape: pick(SNOW_SHAPES),
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.08,
      opacity: 1,
      gravity: 0.07,
    });
  }
  // Slow flakes from the top
  for (let i = 0; i < 110; i++) {
    particles.push({
      x: Math.random() * W,
      y: -30 - Math.random() * 250,
      vx: (Math.random() - 0.5) * 1.6,
      vy: 1 + Math.random() * 2.2,
      color: pick(SNOW_COLORS),
      size: 4 + Math.random() * 9,
      shape: pick(SNOW_SHAPES),
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.05,
      opacity: 1,
      gravity: 0.012,
    });
  }

  let raf = 0;
  const startTime = performance.now();
  const animate = (now: number) => {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, W, H);
    let anyAlive = false;
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.992; // air drag
      p.rotation += p.rotSpeed;
      if (elapsed > 2400) p.opacity = Math.max(0, p.opacity - 0.018);
      if (p.y < H + 60 && p.opacity > 0.01 && p.x > -60 && p.x < W + 60) {
        anyAlive = true;
        drawParticle(ctx, p);
      }
    }
    if (!anyAlive || elapsed > 4800) {
      ctx.clearRect(0, 0, W, H);
      done();
      return;
    }
    raf = requestAnimationFrame(animate);
  };
  raf = requestAnimationFrame(animate);
  return () => cancelAnimationFrame(raf);
}

// ─── The layer ───────────────────────────────────────────────────────────────

export function ConfettiEffect({ active, onComplete, variant = 'party', colors }: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // The latest callback, read when the fall ends: parents pass a new inline
  // function on every render, which must not start the confetti again.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const colorsRef = useRef(colors);
  colorsRef.current = colors;

  useEffect(() => {
    if (!active) return;
    const finish = () => onCompleteRef.current?.();

    // Reduced motion: nothing falls; the page is told at once (next frame).
    if (typeof window !== "undefined" && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(id);
    }

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) {
      const id = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(id);
    }

    const W = window.innerWidth;
    const H = window.innerHeight;
    // Nothing falls over an ad: AdSense does not allow one to be covered.
    const ad = document.querySelector('.ad-rail:is([data-state="filled"], [data-state="demo"]) .ad-rail-box')?.getBoundingClientRect();
    canvas.style.clipPath = ad && ad.width > 0
      ? `path(evenodd, "M0 0H${W}V${H}H0Z M${ad.left} ${ad.top}H${ad.right}V${ad.bottom}H${ad.left}Z")`
      : '';
    if (variant === 'snow') {
      canvas.width = W;
      canvas.height = H;
      return snowFall(ctx, W, H, finish);
    }
    // Sharp edges on a retina screen, without drawing three times the pixels.
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    return partyFall(canvas, ctx, W, H, dpr, colorsRef.current?.length ? colorsRef.current : PAPER, finish);
  }, [active, variant]); // the callback is read from its ref: a new one never restarts the fall

  // Nothing at all with reduced motion (the effect above tells the page at once).
  if (!active || (typeof window !== "undefined" && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)) return null;

  return (
    <canvas
      ref={canvasRef}
      className="confetti-layer"
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", zIndex: 100, pointerEvents: "none" }}
      aria-hidden="true"
    />
  );
}
