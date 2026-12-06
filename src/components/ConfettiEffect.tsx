"use client";
import { useEffect, useRef } from "react";

/**
 * Confetti — premium-feel celebration burst on a winning spin.
 *
 * Two emitters running at once:
 *   1. CENTER BURST — 60 particles fired radially from middle of the screen
 *      with a sharp velocity envelope. Reads as a "pop" the moment the wheel
 *      stops, before gravity grabs them.
 *   2. RAIN — 120 particles drifting down from above with horizontal jitter.
 *      Sustains the celebration for ~3s after the burst settles.
 *
 * Mixed shape pool (rect / circle / star strip) gives the cloud visual
 * variety — pure-rect confetti reads as cheap, even at 150+ particles.
 *
 * Respects `prefers-reduced-motion`: if the user has motion reduction on, we
 * skip animation entirely and just call onComplete after a tiny delay so the
 * downstream UI flow (winner reveal, etc.) still proceeds.
 */

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  shape: 'rect' | 'circle' | 'strip' | 'star' | 'flake';
  rotation: number;
  rotSpeed: number;
  opacity: number;
  gravity: number;
}

// The paints of the wheel, plus white and brass.
const COLORS = ["#e0452f", "#f4b72f", "#2d5cc8", "#f28c9b", "#178f66", "#f08a2a", "#5b47a8", "#7cc4d6", "#e3bb5c", "#ffffff"];

interface ConfettiEffectProps {
  active: boolean;
  onComplete?: () => void;
  /** "snow": a gentler fall of snowflakes, gold stars and white dots (Secret Santa). */
  variant?: 'party' | 'snow';
}

// Snow, a few gold stars and the odd red berry.
const SNOW_COLORS = ["#ffffff", "#ffffff", "#fff8e8", "#eef5ff", "#f3dc9c", "#e2b04a", "#c8283e"];
const SNOW_SHAPES: Particle['shape'][] = ['circle', 'circle', 'flake', 'flake', 'star'];

const SHAPES: Particle['shape'][] = ['rect', 'circle', 'strip'];

function drawParticle(ctx: CanvasRenderingContext2D, p: Particle) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = p.opacity;
  ctx.fillStyle = p.color;
  switch (p.shape) {
    case 'rect':
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      break;
    case 'circle':
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'strip':
      // Long thin streamer — adds movement variety
      ctx.fillRect(-p.size, -p.size / 4, p.size * 2, p.size / 2);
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

export function ConfettiEffect({ active, onComplete, variant = 'party' }: ConfettiEffectProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>();
  // The latest callback, read when the burst ends: parents pass a new inline
  // function on every render, which must not start the confetti again.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!active) return;

    // Honour reduced-motion — skip the animation, fire the completion callback
    // on the next frame so the parent can advance state.
    if (typeof window !== "undefined" && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      const id = requestAnimationFrame(() => onCompleteRef.current?.());
      return () => cancelAnimationFrame(id);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width = window.innerWidth;
    const H = canvas.height = window.innerHeight;
    const cx = W / 2;
    const cy = H * 0.4; // slightly above center where the wheel usually sits

    const particles: Particle[] = [];
    const snow = variant === 'snow';
    const palette = snow ? SNOW_COLORS : COLORS;
    const shapes = snow ? SNOW_SHAPES : SHAPES;

    // 1) Center radial burst (instant pop; a soft puff of sparkles for snow)
    for (let i = 0; i < (snow ? 40 : 60); i++) {
      const angle = (i / 60) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const speed = snow ? 3 + Math.random() * 6 : 6 + Math.random() * 9;
      particles.push({
        x: cx + (Math.random() - 0.5) * 10,
        y: cy + (Math.random() - 0.5) * 10,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // slight upward bias
        color: palette[Math.floor(Math.random() * palette.length)],
        size: snow ? 5 + Math.random() * 9 : 7 + Math.random() * 9,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (snow ? 0.08 : 0.25),
        opacity: 1,
        gravity: snow ? 0.07 : 0.18,
      });
    }

    // 2) Top rain (sustained drift; slow flakes for snow)
    for (let i = 0; i < (snow ? 110 : 120); i++) {
      particles.push({
        x: Math.random() * W,
        y: -30 - Math.random() * 250,
        vx: (Math.random() - 0.5) * (snow ? 1.6 : 4),
        vy: snow ? 1 + Math.random() * 2.2 : 2 + Math.random() * 5,
        color: palette[Math.floor(Math.random() * palette.length)],
        size: snow ? 4 + Math.random() * 9 : 6 + Math.random() * 9,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * (snow ? 0.05 : 0.18),
        opacity: 1,
        gravity: snow ? 0.012 : 0.08,
      });
    }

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
        onCompleteRef.current?.();
        return;
      }
      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [active, variant]); // the callback is read from its ref: a new one never restarts the burst

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-[100] pointer-events-none"
      style={{ width: "100vw", height: "100vh" }}
      aria-hidden="true"
    />
  );
}
