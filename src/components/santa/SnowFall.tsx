import { useEffect, useRef } from "react";

// Snow falling over the night of the Secret Santa page: a canvas laid over
// the band (.santa-night), under its content, that never takes a click.
// It only runs while the band is on screen and the tab is visible. With
// "reduce motion" the flakes are drawn once and stay still.

interface Flake { x: number; y: number; r: number; vy: number; sway: number; swaySpeed: number; swayAmp: number; a: number }

export default function SnowFall({ density = 1 }: { density?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest<HTMLElement>(".santa-night");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !host || !ctx) return;
    const reduce = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // One soft white dot, drawn once and stamped for every flake.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 32;
    const sc = sprite.getContext("2d");
    if (sc) {
      const g = sc.createRadialGradient(16, 16, 0, 16, 16, 16);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.45, "rgba(255,255,255,0.85)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      sc.fillStyle = g;
      sc.fillRect(0, 0, 32, 32);
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    const make = (anywhere: boolean): Flake => {
      const r = 0.7 + Math.pow(Math.random(), 2.2) * 2.6;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -8 - Math.random() * 40,
        r,
        // the big flakes (near) fall faster than the small ones (far)
        vy: 10 + r * 9 + Math.random() * 8,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.35 + Math.random() * 0.7,
        swayAmp: 5 + Math.random() * 16,
        a: 0.35 + Math.random() * 0.55,
      };
    };
    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        const x = f.x + Math.sin(f.sway) * f.swayAmp;
        ctx.globalAlpha = f.a;
        ctx.drawImage(sprite, x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      const box = host.getBoundingClientRect();
      w = Math.max(1, Math.round(box.width));
      h = Math.max(1, Math.round(box.height));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      const count = Math.min(reduce ? 45 : 120, Math.round(((w * h) / 12000) * density));
      if (flakes.length > count) flakes.length = count;
      while (flakes.length < count) flakes.push(make(true));
      draw();
    };

    let raf = 0;
    let last = 0;
    let visible = true;
    const tick = (t: number) => {
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
      last = t;
      for (let k = 0; k < flakes.length; k++) {
        const f = flakes[k];
        f.y += f.vy * dt;
        f.sway += f.swaySpeed * dt;
        if (f.y - f.r * 2 > h) flakes[k] = make(false);
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (reduce || raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const halt = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
    ro?.observe(host);
    const io = typeof IntersectionObserver === "function"
      ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); else halt(); })
      : null;
    io?.observe(host);
    const onVis = () => { if (document.hidden) halt(); else run(); };
    document.addEventListener("visibilitychange", onVis);
    run();
    return () => {
      halt();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [density]);

  return <canvas ref={ref} className="xm-snow" aria-hidden="true" />;
}
