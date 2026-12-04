// Wheel engine shared by the official draw (ProDraw) and the fantasy wheel.
// It owns geometry, spin physics, input (tap, drag, flick), the pointer
// spring and the frame loop. What the wheel looks and sounds like comes from
// a Painter and a Sounds object, so a page can swap worlds without touching
// the physics. Nothing here decides a winner: `choose` does (see fair.ts).

export const TAU = Math.PI * 2;
export const mod = (x: number, m: number): number => ((x % m) + m) % m;

/* ---------- colours ---------- */
export function hex(h: string): [number, number, number] {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(h1: string, h2: string, t: number, a = 1): string {
  const p = hex(h1), q = hex(h2);
  const c = (i: number) => Math.round(p[i] + (q[i] - p[i]) * t);
  return `rgba(${c(0)},${c(1)},${c(2)},${a})`;
}
export function rgba(h: string, a: number): string {
  const [r, g, b] = hex(h);
  return `rgba(${r},${g},${b},${a})`;
}
export function lum(h: string): number {
  const [r, g, b] = hex(h).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/* ---------- model ---------- */
export interface Entry { label: string; weight: number; color: string }
export interface Slice extends Entry { a0: number; a1: number; index: number }
export type WheelState = 'drift' | 'idle' | 'dragging' | 'spinning' | 'settle' | 'won';

export interface View {
  px: number; CX: number; S: number; Rw: number;
  rot: number; omega: number; flap: number;
  state: WheelState; winner: number; hubDown: boolean;
  slices: Slice[]; pegs: number[];
  /** 0 → 1 while a spin runs, 1 afterwards. */
  progress: number;
  reduceMotion: boolean;
}

export interface Painter {
  /** The rotating face, drawn once per change. Origin at the centre, angle 0 under the pointer (right). */
  face(c: CanvasRenderingContext2D, v: View): void;
  /** Behind the wheel and still (frame, rays). Origin at the centre. */
  back?(c: CanvasRenderingContext2D, v: View, now: number): void;
  /** Highlight of the winning slice, in the rotating space. */
  winner?(c: CanvasRenderingContext2D, v: View, now: number, s: Slice): void;
  /** In front and still (gloss, hub, pointer). Origin at the centre. */
  front(c: CanvasRenderingContext2D, v: View, now: number): void;
  /** Particles on the effects canvas, already cleared. Origin top left. */
  fx?(c: CanvasRenderingContext2D, v: View, now: number, dt: number): void;
  celebrate?(v: View): void;
  reset?(): void;
}
export interface Sounds { tick(speed: number): void; whoosh(): void; stop(): void; win(): void }

export interface WheelOptions {
  stage: HTMLElement;
  canvas: HTMLCanvasElement;
  fx: HTMLCanvasElement;
  painter: Painter;
  sounds: Sounds;
  haptics?: (pattern: number | number[]) => void;
  /** Picks the winner before the wheel moves. The animation only shows it. */
  choose(entries: Entry[]): Promise<{ index: number; u2: number }>;
  /**
   * Called as a spin starts, before choose(). The last moment to call setEntries
   * for this spin: choose() gets the entries as they are once this returns, and
   * its index must point into that same list.
   */
  onSpinStart?(): void;
  /** A spin that had started (onSpinStart was called) did not happen after all. */
  onSpinCancel?(): void;
  onWin?(index: number): void;
  onDragStart?(): void;
  /** Spin allowed right now? (e.g. list being edited elsewhere) */
  canSpin?(): boolean;
  driftSpeed?: number;
  /** After a result, the wheel starts drifting again once left alone this long (ms). */
  resumeDrift?: number;
}

export const RW = 0.86;    // wheel radius, as a fraction of S
export const RH = 0.165;   // hub radius
export const RPEG = 0.93;  // pegs, as a fraction of the wheel radius
const B = 0.5, C = 0.6;    // friction: dω/dt = -B(ω + C)

export interface Wheel {
  setEntries(list: Entry[]): void;
  setPainter(p: Painter, s: Sounds): void;
  renderFace(): void;
  spin(dir?: number, turns?: number): Promise<boolean>;
  view(): View;
  state(): WheelState;
  winner(): number;
  entries(): Entry[];
  shake(amount: number, ms: number): void;
  resetResult(): void;
  setHubDown(on: boolean): void;
}

export function createWheel(o: WheelOptions): Wheel {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = o.canvas.getContext('2d') as CanvasRenderingContext2D;
  const fctx = o.fx.getContext('2d') as CanvasRenderingContext2D;
  const face = document.createElement('canvas');
  const faceCtx = face.getContext('2d') as CanvasRenderingContext2D;
  let painter = o.painter, sounds = o.sounds;

  let entries: Entry[] = [], slices: Slice[] = [], pegs: number[] = [], contactW = 0.05;
  let rot = 0, omega = 0, state: WheelState = 'drift', winner = -1, settleAt = 0, progress = 1;
  let restFrom = 0, lastState: WheelState = 'drift';
  let spin: { dir: number; R0: number; delta: number; w0: number; b: number; c: number; T: number; t0: number; index: number } | null = null;
  let drag: { id: number; a: number; samples: [number, number][] } | null = null;
  let press: { id: number; x: number; y: number; a: number } | null = null;
  let flap = 0, flapV = 0, lastDir = 1, prevU = 0, hubDown = false, lastTickAt = 0;
  let px = 0, S = 0, CX = 0;
  let shakeUntil = 0, shakeAmp = 0, shakeMs = 1;

  const view = (): View => ({ px, CX, S, Rw: S * RW, rot, omega, flap, state, winner, hubDown, slices, pegs, progress, reduceMotion });

  /* geometry */
  function setEntries(list: Entry[]): void {
    entries = list.slice();
    const total = entries.reduce((s, e) => s + e.weight, 0) || 1, n = entries.length;
    slices = []; pegs = [];
    let a = 0;
    entries.forEach((e, index) => {
      const w = (e.weight / total) * TAU, parts = n > 120 ? 1 : Math.max(1, Math.ceil(w / (TAU / 20)));
      for (let j = 0; j < parts; j++) pegs.push(a + (w * j) / parts);
      slices.push({ ...e, a0: a, a1: a + w, index });
      a += w;
    });
    let gap = TAU;
    for (let i = 0; i < pegs.length; i++) gap = Math.min(gap, (i + 1 < pegs.length ? pegs[i + 1] : pegs[0] + TAU) - pegs[i]);
    contactW = Math.min(0.055, 0.3 * gap);
    if (state === 'won' || state === 'settle') state = 'idle';
    winner = -1;
    renderFace();
  }
  const pegsUpTo = (x: number) => { let c = 0; for (const p of pegs) if (p <= x) c++; return c; };
  const pegIndex = (u: number) => pegs.length * Math.floor(u / TAU) + pegsUpTo(mod(u, TAU));
  function gapToNextPeg(theta: number, dir: number): number {
    let best = TAU;
    for (const p of pegs) { const d = dir > 0 ? mod(theta - p, TAU) : mod(p - theta, TAU); if (d < best) best = d; }
    return best;
  }
  /** A point inside slice i, uniform, clear of every peg (so the pointer never rests on a peg). */
  function landingAngle(i: number, u: number): number {
    const s = slices[i], inside = pegs.filter((p) => p >= s.a0 - 1e-9 && p < s.a1 - 1e-9).concat([s.a1]);
    const arcs: [number, number][] = []; let len = 0;
    for (let k = 0; k + 1 < inside.length; k++) {
      const g = inside[k + 1] - inside[k], m = Math.min(contactW + 0.012, 0.4 * g);
      arcs.push([inside[k] + m, g - 2 * m]); len += g - 2 * m;
    }
    let x = u * len;
    for (const [start, l] of arcs) { if (x <= l) return start + x; x -= l; }
    return (s.a0 + s.a1) / 2;
  }

  function renderFace(): void {
    if (!px) return;
    face.width = face.height = px;
    faceCtx.setTransform(1, 0, 0, 1, CX, CX);
    painter.face(faceCtx, view());
  }

  /* spin */
  function solveW0(delta: number, b: number, c: number): number {
    let w = b * delta + c * 3;
    for (let i = 0; i < 14; i++) {
      const f = w / b - (c / b) * Math.log(1 + w / c) - delta;
      w = Math.max(0.01, w - f / ((1 / b) * (w / (w + c))));
    }
    return w;
  }
  async function startSpin(dir = 1, turns = 5): Promise<boolean> {
    if (state === 'spinning' || state === 'settle' || entries.length < 2) return false;
    if (o.canSpin && !o.canSpin()) return false;
    state = 'spinning'; winner = -1; spin = null; progress = 0;
    o.onSpinStart?.();
    const shown = entries;
    let r: { index: number; u2: number } | null = null;
    try { r = await o.choose(shown); } catch (e) { r = null; }
    // The index points into the list the wheel showed when it was chosen. If that
    // list changed meanwhile, landing on it would show another name: no spin.
    if (!r || entries !== shown || !slices[r.index]) {
      state = 'idle'; progress = 1; o.onSpinCancel?.();
      return false;
    }
    const t = landingAngle(r.index, r.u2);
    const b = reduceMotion ? 1.6 : B, c = reduceMotion ? 0.8 : C, k = reduceMotion ? 1 : turns;
    const delta = (dir > 0 ? mod(-t - rot, TAU) : mod(rot + t, TAU)) + TAU * k, w0 = solveW0(delta, b, c);
    spin = { dir, R0: rot, delta, w0, b, c, T: Math.log(1 + w0 / c) / b, t0: performance.now(), index: r.index };
    lastDir = dir;
    sounds.whoosh();
    return true;
  }
  function finishSpin(now: number): void {
    if (!spin) return;
    rot = spin.R0 + spin.dir * spin.delta; omega = 0; winner = spin.index; state = 'settle'; settleAt = now; progress = 1;
    sounds.stop(); o.haptics?.([22, 45, 34]);
  }

  function update(now: number, dt: number): void {
    // left alone after a result, the wheel goes back to drifting
    if (state !== lastState) { if (state === 'won' || state === 'idle') restFrom = now; lastState = state; }
    if (o.resumeDrift && (state === 'won' || state === 'idle') && now - restFrom > o.resumeDrift) { state = 'drift'; lastState = state; }
    if (state === 'drift') { omega = reduceMotion ? 0 : (o.driftSpeed ?? 0.09); rot += omega * dt; }
    else if (state === 'spinning' && spin) {
      const s = (now - spin.t0) / 1000;
      if (s >= spin.T) finishSpin(now);
      else {
        const e = Math.exp(-spin.b * s);
        rot = spin.R0 + spin.dir * (((spin.w0 + spin.c) / spin.b) * (1 - e) - spin.c * s);
        omega = spin.dir * ((spin.w0 + spin.c) * e - spin.c);
        progress = Math.min(1, s / spin.T);
      }
    } else if (state === 'settle' && spin) {
      const s = (now - settleAt) / 1000, base = spin.R0 + spin.dir * spin.delta;
      rot = base + (reduceMotion ? 0 : 0.006 * Math.exp(-7 * s) * Math.sin(24 * s) * spin.dir);
      if (s > 0.42) {
        rot = base; state = 'won';
        painter.celebrate?.(view());
        o.onWin?.(winner);
      }
    } else if (state === 'dragging' && drag) {
      if (now - drag.samples[drag.samples.length - 1][0] > 70) omega = 0;
    } else omega = 0;

    // pegs passing the pointer: tick, and the pointer kicks
    const u = -rot, crossed = Math.abs(pegIndex(u) - pegIndex(prevU)); prevU = u;
    const dir = omega !== 0 ? Math.sign(omega) : lastDir, speed = Math.abs(omega), MAXT = 0.5;
    if (crossed > 0 && state !== 'drift') {
      if (now - lastTickAt >= 26) { lastTickAt = now; sounds.tick(speed); if (speed < 9) o.haptics?.(6); }
      flap = dir * MAXT * Math.min(1, 0.45 + speed / 20); flapV = 0; lastDir = dir;
    } else {
      const gap = gapToNextPeg(mod(u, TAU), dir);
      if (speed > 0.002 && gap < contactW && state !== 'drift') { flap = dir * MAXT * Math.pow(1 - gap / contactW, 0.7); flapV = 0; }
      else for (let i = 0; i < 4; i++) { flapV += ((-900 * flap - 22 * flapV) * dt) / 4; flap += (flapV * dt) / 4; }
    }
  }

  function draw(now: number, dt: number): void {
    if (!px) return;
    const v = view();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, px, px); ctx.setTransform(1, 0, 0, 1, CX, CX);
    painter.back?.(ctx, v, now);
    ctx.save(); ctx.rotate(rot); ctx.drawImage(face, -CX, -CX);
    if (state === 'won' && winner >= 0 && slices[winner]) painter.winner?.(ctx, v, now, slices[winner]);
    ctx.restore();
    if (!reduceMotion && Math.abs(omega) > 5) {             // motion blur: two faint copies behind
      for (const [k, a] of [[0.011, 0.34], [0.022, 0.2]]) {
        ctx.save(); ctx.globalAlpha = a; ctx.rotate(rot - omega * k); ctx.drawImage(face, -CX, -CX); ctx.restore();
      }
    }
    painter.front(ctx, v, now);
    fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, px, px);
    painter.fx?.(fctx, v, now, dt);
    if (shakeUntil > now) {
      const f = (shakeUntil - now) / shakeMs, a = shakeAmp * f * f;
      o.stage.style.transform = `translate(${(Math.random() - 0.5) * 2 * a}px, ${(Math.random() - 0.5) * 2 * a}px)`;
    } else if (shakeAmp) { shakeAmp = 0; o.stage.style.transform = ''; }
  }

  /* input: drag or flick the wheel like a real one */
  // A mouse grabs the wheel at once. A finger or a pen also scrolls the page: the
  // canvas lets the browser pan vertically (touch-action: pan-y in the page CSS),
  // so the wheel only takes a touch that starts mostly sideways, |dx| > 1.5·|dy|,
  // once it has moved SLOP pixels. One pointer at a time drives the wheel.
  const SLOP = 6;
  const polar = (e: PointerEvent) => {
    const r = o.canvas.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
    return { r: Math.hypot(x, y) / (r.width / 2), a: Math.atan2(y, x) };
  };
  const busy = () => state === 'spinning' || state === 'settle';
  function grab(id: number, a: number): void {
    o.onDragStart?.();
    try { o.canvas.setPointerCapture(id); } catch (e) { /* the pointer is already gone */ }
    state = 'dragging'; winner = -1;
    drag = { id, a, samples: [[performance.now(), rot]] }; o.canvas.style.cursor = 'grabbing';
  }
  o.canvas.addEventListener('pointerdown', (e) => {
    if (busy()) return;
    // a second finger leaves the drag alone, unless that drag went quiet (its pointerup was lost)
    if (drag && state === 'dragging' && e.pointerId !== drag.id && performance.now() - drag.samples[drag.samples.length - 1][0] < 1000) return;
    const p = polar(e); if (p.r < 0.2 || p.r > 0.9) return;
    if (e.pointerType === 'mouse') grab(e.pointerId, p.a);
    else press = { id: e.pointerId, x: e.clientX, y: e.clientY, a: p.a };
  });
  o.canvas.addEventListener('pointermove', (e) => {
    if (press && e.pointerId === press.id) {
      const dx = e.clientX - press.x, dy = e.clientY - press.y;
      if (Math.hypot(dx, dy) < SLOP) return;
      const p0 = press; press = null;
      if (Math.abs(dx) <= 1.5 * Math.abs(dy) || busy()) return;   // mostly vertical: the page scrolls
      grab(p0.id, p0.a);
    }
    if (state !== 'dragging' || !drag || e.pointerId !== drag.id) return;
    const p = polar(e), d = mod(p.a - drag.a + Math.PI, TAU) - Math.PI, now = performance.now();
    rot += d; drag.a = p.a; drag.samples.push([now, rot]);
    while (drag.samples.length > 2 && now - drag.samples[0][0] > 110) drag.samples.shift();
    const [t0, r0] = drag.samples[0]; omega = now > t0 ? (rot - r0) / ((now - t0) / 1000) : 0;
  });
  const endDrag = (e: PointerEvent) => {
    if (press && e.pointerId === press.id) press = null;
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; o.canvas.style.cursor = '';
    if (state !== 'dragging') return;            // a spin started from elsewhere took the wheel
    // a cancelled pointer (the browser took the gesture over) never flicks
    const v = e.type === 'pointercancel' || performance.now() - d.samples[d.samples.length - 1][0] > 90 ? 0 : omega;
    state = 'idle'; omega = 0;
    if (Math.abs(v) > 2.2) startSpin(Math.sign(v), Math.max(3, Math.min(10, Math.round(Math.abs(v) / 2.6))));
  };
  o.canvas.addEventListener('pointerup', endDrag);
  o.canvas.addEventListener('pointercancel', endDrag);

  /* size and loop */
  function resize(): void {
    const css = o.stage.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1), n = Math.round(css * dpr);
    // a stage caught mid-resize (entering full screen) can measure a few pixels
    if (!n || n < 60 || n === px) return;
    px = n; CX = px / 2; S = CX * 0.94;
    o.canvas.width = o.canvas.height = o.fx.width = o.fx.height = px;
    renderFace();
  }
  new ResizeObserver(resize).observe(o.stage);
  resize();
  let last = performance.now();
  // The next frame is booked first: one frame that throws (a canvas resized
  // to an odd size while the page enters full screen) used to end the loop,
  // and the wheel froze for good.
  const frame = (now: number) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
    try { update(now, dt); draw(now, dt); } catch (e) { /* skip this frame */ }
  };
  requestAnimationFrame(frame);

  return {
    setEntries,
    setPainter(p, s) { painter.reset?.(); painter = p; sounds = s; renderFace(); },
    renderFace,
    spin: startSpin,
    view,
    state: () => state,
    winner: () => winner,
    entries: () => entries,
    shake(amount, ms) { if (reduceMotion) return; shakeAmp = amount; shakeMs = ms; shakeUntil = performance.now() + ms; },
    resetResult() { if (state === 'won') state = 'idle'; winner = -1; },
    setHubDown(on) { hubDown = on; },
  };
}

/* ---------- shared drawing helpers ---------- */

/** Slice labels, horizontal when the slice is under the pointer, shrunk then shortened to fit. */
export function drawLabels(
  c: CanvasRenderingContext2D, v: View,
  o: { font: (size: number) => string; color: (s: Slice) => string; upper?: boolean; shadow?: string; shadowBlur?: number; at?: number; maxFrac?: number; sizeMax?: number; minPx?: number },
): void {
  const Rw = v.Rw, maxLen = Rw * (o.maxFrac ?? 0.6), at = o.at ?? 0.87;
  for (const s of v.slices) {
    const w = s.a1 - s.a0, room = w >= Math.PI ? Rw : 2 * Rw * 0.6 * Math.sin(w / 2);
    let size = Math.min(Rw * (o.sizeMax ?? 0.1), room * 0.58);
    if (size < v.px * (o.minPx ?? 0.011)) continue;
    let text = o.upper ? s.label.toLocaleUpperCase() : s.label;
    c.font = o.font(size);
    while (c.measureText(text).width > maxLen && size > v.px * 0.017) { size *= 0.93; c.font = o.font(size); }
    while (c.measureText(text).width > maxLen && text.length > 2) text = text.slice(0, -2) + '…';
    c.save(); c.rotate((s.a0 + s.a1) / 2); c.textAlign = 'right'; c.textBaseline = 'middle';
    if (o.shadow) { c.shadowColor = o.shadow; c.shadowBlur = o.shadowBlur ?? v.S * 0.012; }
    c.fillStyle = o.color(s);
    c.fillText(text, Rw * at, 0);
    c.restore();
  }
}

/** Separator lines between slices. */
export function drawSeparators(c: CanvasRenderingContext2D, v: View, style: string, width: number, from = 0): void {
  if (v.slices.length < 2 || v.slices.length > 600) return;
  c.strokeStyle = style; c.lineWidth = width; c.beginPath();
  for (const s of v.slices) { const x = Math.cos(s.a0), y = Math.sin(s.a0); c.moveTo(x * v.Rw * from, y * v.Rw * from); c.lineTo(x * v.Rw, y * v.Rw); }
  c.stroke();
}

/** A seeded pseudo-random generator (mulberry32), for textures that must look the same on every redraw. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- sound (synthesised, no files) ---------- */
export interface Audio {
  ensure(): void;
  audible(): boolean;
  tone(o: { type?: OscillatorType; f: number; f1?: number; peak: number; dur: number; when?: number; attack?: number; vib?: [number, number]; lp?: number }): void;
  noise(o: { f: number; f1?: number; q?: number; type?: BiquadFilterType; peak: number; dur: number; when?: number; attack?: number }): void;
}
export function createAudio(isOn: () => boolean): Audio {
  let actx: AudioContext | null = null, master: GainNode | null = null, noiseBuf: AudioBuffer | null = null;
  const ensure = () => {
    if (!isOn()) return;
    try {
      if (!actx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        actx = new AC(); master = actx.createGain(); master.gain.value = 0.9;
        const comp = actx.createDynamicsCompressor();   // keeps stacked win sounds from clipping
        master.connect(comp); comp.connect(actx.destination);
        noiseBuf = actx.createBuffer(1, actx.sampleRate, actx.sampleRate);
        const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { actx = null; }
  };
  const audible = () => isOn() && !!actx && actx.state === 'running';
  const env = (g: GainNode, t: number, peak: number, dur: number, attack: number) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(attack + 0.005, dur));
  };
  return {
    ensure,
    audible,
    tone({ type = 'sine', f, f1, peak, dur, when = 0, attack = 0.003, vib, lp }) {
      if (!actx || !master) return;
      const t = actx.currentTime + when, osc = actx.createOscillator(), g = actx.createGain();
      osc.type = type; osc.frequency.setValueAtTime(f, t);
      if (f1 && f1 !== f) osc.frequency.exponentialRampToValueAtTime(f1, t + dur);
      if (vib) {
        const l = actx.createOscillator(), lg = actx.createGain();
        l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(t + dur + 0.05);
      }
      env(g, t, peak, dur, attack);
      if (lp) { const fl = actx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; osc.connect(fl); fl.connect(g); }
      else osc.connect(g);
      g.connect(master); osc.start(t); osc.stop(t + dur + 0.05);
    },
    noise({ f, f1, q = 1, type = 'bandpass', peak, dur, when = 0, attack = 0.003 }) {
      if (!actx || !master || !noiseBuf) return;
      const t = actx.currentTime + when, s = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain();
      s.buffer = noiseBuf; s.loop = true;
      fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
      if (f1 && f1 !== f) fl.frequency.exponentialRampToValueAtTime(f1, t + dur);
      env(g, t, peak, dur, attack);
      s.connect(fl); fl.connect(g); g.connect(master);
      s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
    },
  };
}

/* ---------- stage mode: focus stays on the stage ---------- */
/**
 * For a stage that covers the whole screen: everything outside `box` becomes
 * inert (out of reach of Tab, clicks and screen readers) and focus moves to
 * `box` itself, so keys reach the page's key handler instead of activating a
 * button. Returns the function that undoes it and puts focus back.
 */
export function holdFocus(box: HTMLElement): () => void {
  const before = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const made: HTMLElement[] = [];
  for (let el: HTMLElement = box; el !== document.body && el.parentElement; el = el.parentElement) {
    for (const sib of Array.from(el.parentElement.children)) {
      if (sib === el || !(sib instanceof HTMLElement) || sib.inert || /^(SCRIPT|STYLE|LINK|META|TEMPLATE)$/.test(sib.tagName)) continue;
      sib.inert = true; made.push(sib);
    }
  }
  const hadTabindex = box.hasAttribute('tabindex');
  if (!hadTabindex) box.tabIndex = -1;
  box.focus({ preventScroll: true });
  // where inert is not supported, focus that wanders out is brought back
  const keep = (e: FocusEvent) => { if (e.target instanceof Node && !box.contains(e.target)) box.focus({ preventScroll: true }); };
  document.addEventListener('focusin', keep);
  return () => {
    document.removeEventListener('focusin', keep);
    for (const el of made) el.inert = false;
    if (!hadTabindex) box.removeAttribute('tabindex');
    if (before && before !== document.body && before.isConnected) before.focus({ preventScroll: true });
  };
}

/* ---------- haptics ---------- */
export const isIOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
export function createHaptics(root: HTMLElement, isOn: () => boolean): (pattern: number | number[]) => void {
  let label: HTMLLabelElement | null = null;
  const iosHaptic = () => {     // Safari 17.4+: toggling a native switch fires the Taptic Engine
    if (!label) {
      label = document.createElement('label'); label.setAttribute('aria-hidden', 'true'); label.style.display = 'none';
      const i = document.createElement('input'); i.type = 'checkbox'; i.setAttribute('switch', ''); i.tabIndex = -1;
      label.appendChild(i); root.appendChild(label);
    }
    label.click();
  };
  return (pattern) => {
    const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
    if (!isOn() || (ua && !ua.hasBeenActive)) return;   // browsers refuse vibration before the first real tap
    try { if (navigator.vibrate) navigator.vibrate(pattern); else if (isIOS) iosHaptic(); } catch (e) { /* not supported */ }
  };
}
