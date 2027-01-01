import { useCallback, useEffect } from "react";

// Each tick sound profile: oscillator params + envelope
type SoundProfile = {
  type: OscillatorType;
  freq: number;
  freq2?: number;
  gainPeak: number;
  decay: number;
  noisy?: boolean;
  noiseGain?: number;    // gain of noise burst (default 0.15)
  noiseFilter?: number;  // bandpass filter Hz for noise (makes it plastic/wood)
};

const SOUND_PROFILES: Record<string, SoundProfile> = {
  // Realistic plastic/wood ratchet: mostly bandpass noise, barely any tone
  click:  { type: "triangle", freq: 900, gainPeak: 0.04, decay: 0.022, noisy: true, noiseGain: 0.12, noiseFilter: 2400 },
  tick:   { type: "triangle", freq: 400, gainPeak: 0.06, decay: 0.05, noisy: true, noiseGain: 0.10, noiseFilter: 700 },
  wood:   { type: "sine",     freq: 120, gainPeak: 0.03, decay: 0.07, noisy: true, noiseGain: 0.28, noiseFilter: 350 },
  ping:   { type: "sine",     freq: 900, gainPeak: 0.08, decay: 0.12 },
  casino: { type: "sawtooth", freq: 280, gainPeak: 0.06, decay: 0.06, noisy: true, noiseGain: 0.18, noiseFilter: 500 },
  deep:   { type: "sine",     freq: 70,  gainPeak: 0.12, decay: 0.12, noisy: true, noiseGain: 0.20, noiseFilter: 200 },
  soft:   { type: "sine",     freq: 280, gainPeak: 0.04, decay: 0.09 },
  spring: { type: "triangle", freq: 320, freq2: 450, gainPeak: 0.07, decay: 0.07 },
};

// One audio context for the page, shared by the wheels and the sound previews.
let sharedCtx: AudioContext | null = null;

function wake(ctx: AudioContext): Promise<void> {
  // "suspended", or "interrupted" on iPhone after a call or another app.
  if (ctx.state === "running") return Promise.resolve();
  try {
    return Promise.resolve(ctx.resume()).catch(() => {});
  } catch {
    return Promise.resolve(); // very old Safari
  }
}

// Every sound of the wheel goes through one bus to the speakers, so that a
// recording (the vertical video) can take the sound along with the picture.
let bus: GainNode | null = null;
function out(ctx: AudioContext): AudioNode {
  if (!bus || bus.context !== ctx) {
    bus = ctx.createGain();
    bus.connect(ctx.destination);
  }
  return bus;
}

// (the music box has a node of its own called `out`)
const busOf = out;

/** Where one sound goes: the bus, through its own volume when it is not 1 (0 to 1, from the settings). */
function level(ctx: AudioContext, volume: number): AudioNode {
  const v = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 1;
  if (v === 1) return out(ctx);
  const g = ctx.createGain();
  g.gain.value = v;
  g.connect(out(ctx));
  return g;
}

/** The wheel's sounds as a stream, for a recording; `stop` unplugs it. Null without Web Audio. */
export function soundStream(): { stream: MediaStream; stop: () => void } | null {
  const ctx = getCtx();
  if (!ctx || typeof ctx.createMediaStreamDestination !== "function") return null;
  try {
    const dest = ctx.createMediaStreamDestination();
    const node = out(ctx);
    node.connect(dest);
    return { stream: dest.stream, stop: () => { try { node.disconnect(dest); } catch { /* already gone */ } } };
  } catch {
    return null;
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!sharedCtx || sharedCtx.state === "closed") {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    sharedCtx = new Ctor();
  }
  void wake(sharedCtx);
  return sharedCtx;
}

/**
 * True when a sound may start now: the page has had a tap, a click or a key
 * press, and the speakers' context runs (or is being woken by this very
 * gesture). Without that, nothing is queued: a suspended context would play
 * it later, at the next click, out of place.
 */
function mayPlay(ctx: AudioContext): boolean {
  const activation = typeof navigator !== "undefined"
    ? (navigator as Navigator & { userActivation?: { hasBeenActive: boolean; isActive: boolean } }).userActivation
    : undefined;
  if (ctx.state === "running") return !activation || activation.hasBeenActive;
  return !!activation?.isActive;
}

/**
 * The winner's sound by default: a short brass fanfare over a crowd's cheer.
 * Warm, not shrill: the brass is two slightly detuned saws per note through a
 * low-pass that opens on each attack and settles at a mellow brightness (no
 * partial above about 3 kHz to speak of); the crowd is noise shaped like
 * voices ("yeah!": vowel bands that slide up) and claps, all below 2.5 kHz.
 * Three quick rising notes, then a held major chord with a timpani under it,
 * while the crowd swells and the claps thin out: 2.2 s in all. A gentle
 * compressor keeps the voices together from clipping. Scheduled on `ctx` from
 * `t0` into `dest`; returns when it is over. (Our own synthesis: no sample.)
 */
export function scheduleCheerFanfare(ctx: BaseAudioContext, dest: AudioNode, t0: number): number {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14;
  comp.knee.value = 10;
  comp.ratio.value = 3;
  comp.attack.value = 0.006;
  comp.release.value = 0.25;
  const out = ctx.createGain();
  out.gain.value = 0.78;
  comp.connect(out);
  out.connect(dest);
  let end = t0;

  // ── The brass
  const brass = (freq: number, at: number, hold: number, peak: number, vibrato = false) => {
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.Q.value = 0.7;
    lp.frequency.setValueAtTime(freq * 1.3, at);
    lp.frequency.linearRampToValueAtTime(Math.min(3000, freq * 4), at + 0.045);
    lp.frequency.exponentialRampToValueAtTime(Math.min(1900, freq * 2.5), at + 0.24);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(peak, at + 0.022);
    g.gain.exponentialRampToValueAtTime(peak * 0.6, at + 0.15);
    g.gain.setValueAtTime(peak * 0.6, at + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, at + hold + 0.24);
    lp.connect(g);
    g.connect(comp);
    let depth: GainNode | null = null;
    if (vibrato) {
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 5.3;
      depth = ctx.createGain();
      depth.gain.setValueAtTime(0, at);
      depth.gain.linearRampToValueAtTime(8, at + 0.4);
      lfo.connect(depth);
      lfo.start(at);
      lfo.stop(at + hold + 0.3);
    }
    for (const cents of [-7, 6]) {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = freq;
      o.detune.value = cents;
      if (depth) depth.connect(o.detune);
      o.connect(lp);
      o.start(at);
      o.stop(at + hold + 0.3);
    }
    end = Math.max(end, at + hold + 0.3);
  };
  const C4 = 261.63, G4 = 392, C5 = 523.25, E5 = 659.25, G5 = 783.99;
  const f0 = t0 + 0.02;
  brass(G4, f0, 0.09, 0.1);
  brass(C5, f0 + 0.11, 0.09, 0.1);
  brass(E5, f0 + 0.22, 0.09, 0.1);
  const chord = f0 + 0.34;
  brass(G5, chord, 0.72, 0.085, true);
  brass(E5, chord, 0.72, 0.07, true);
  brass(C5, chord, 0.72, 0.07, true);
  brass(C4, chord, 0.72, 0.08);

  // a timpani under the chord: a low, falling sine and the felt of the mallet
  const timp = ctx.createOscillator();
  const tg = ctx.createGain();
  timp.type = "sine";
  timp.frequency.setValueAtTime(110, chord);
  timp.frequency.exponentialRampToValueAtTime(72, chord + 0.35);
  tg.gain.setValueAtTime(0.0001, chord);
  tg.gain.linearRampToValueAtTime(0.32, chord + 0.008);
  tg.gain.exponentialRampToValueAtTime(0.0001, chord + 0.55);
  timp.connect(tg);
  tg.connect(comp);
  timp.start(chord);
  timp.stop(chord + 0.6);

  // ── The crowd
  const seconds = 2.2;
  const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = noise.getChannelData(0);
  // a little pinker than white noise: softer highs
  let prev = 0;
  for (let i = 0; i < data.length; i++) {
    prev = prev * 0.55 + (Math.random() * 2 - 1) * 0.45;
    data[i] = prev * 1.6;
  }
  // the murmur of a crowd, swelling as the chord comes
  const bed = ctx.createBufferSource();
  bed.buffer = noise;
  const bedBand = ctx.createBiquadFilter();
  bedBand.type = "bandpass";
  bedBand.frequency.value = 900;
  bedBand.Q.value = 0.6;
  const bedLp = ctx.createBiquadFilter();
  bedLp.type = "lowpass";
  bedLp.frequency.value = 2400;
  const bedGain = ctx.createGain();
  const c0 = t0 + 0.12;
  bedGain.gain.setValueAtTime(0.0001, c0);
  bedGain.gain.exponentialRampToValueAtTime(0.11, c0 + 0.42);
  bedGain.gain.setValueAtTime(0.11, c0 + 0.95);
  bedGain.gain.exponentialRampToValueAtTime(0.0001, t0 + seconds - 0.05);
  bed.connect(bedBand);
  bedBand.connect(bedLp);
  bedLp.connect(bedGain);
  bedGain.connect(comp);
  bed.start(c0);
  bed.stop(t0 + seconds);
  // voices: a few "yeah!" in the crowd, vowel bands sliding up then settling
  const shouts = [0.16, 0.24, 0.31, 0.4, 0.52];
  shouts.forEach((delay, k) => {
    const at = t0 + delay;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const f1 = ctx.createBiquadFilter();
    f1.type = "bandpass";
    f1.Q.value = 5;
    const low = 430 + k * 55;
    f1.frequency.setValueAtTime(low, at);
    f1.frequency.linearRampToValueAtTime(low * 1.7, at + 0.22);
    f1.frequency.linearRampToValueAtTime(low * 1.45, at + 0.7);
    const f2 = ctx.createBiquadFilter();
    f2.type = "bandpass";
    f2.Q.value = 6;
    f2.frequency.setValueAtTime(low * 2.3, at);
    f2.frequency.linearRampToValueAtTime(low * 3.1, at + 0.22);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.linearRampToValueAtTime(0.26, at + 0.07);
    g.gain.setValueAtTime(0.26, at + 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.95 + k * 0.08);
    src.connect(f1);
    src.connect(f2);
    f1.connect(g);
    f2.connect(g);
    g.connect(comp);
    src.start(at, (k * 0.17) % 1);
    src.stop(at + 1.1 + k * 0.08);
  });
  // claps, thick at first, thinning out
  const grain = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
  const gd = grain.getChannelData(0);
  for (let i = 0; i < gd.length; i++) gd[i] = (Math.random() * 2 - 1) * Math.exp(-i / (gd.length * 0.22));
  for (let k = 0; k < 64; k++) {
    const u = Math.random();
    const at = t0 + 0.38 + u * u * 1.55;
    const src = ctx.createBufferSource();
    src.buffer = grain;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 1000 + Math.random() * 1300;
    band.Q.value = 1.3;
    const g = ctx.createGain();
    g.gain.value = 0.11 * (1 - (at - t0) / 2.3) * (0.6 + Math.random() * 0.4);
    src.connect(band);
    band.connect(g);
    g.connect(comp);
    src.start(at);
    src.stop(at + 0.035);
  }
  return Math.max(end, t0 + seconds);
}

// Gestures that let a page start sound: iPhone and iPad count the end of a tap
// (touchend, pointerup, click), not the finger going down.
const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;

export function useWheelSound() {
  // Safari (iPhone, iPad, Mac) keeps a context silent unless it was created or
  // resumed during a tap, a click or a key press, and the ticks are played from
  // an animation frame. So the context is created and woken on the first
  // gesture on the page; once it runs, these listeners are removed.
  useEffect(() => {
    let done = false;
    const stop = () => {
      done = true;
      GESTURES.forEach((type) => window.removeEventListener(type, unlock, true));
    };
    let queued = false;
    function unlock() {
      if (done || queued) return;
      // Not a gesture yet (a finger coming down on a phone): wait for the next event.
      const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
      if (activation && !activation.isActive) return;
      // Opening the audio takes 20 to 90 ms on a phone: a moment later, so that the
      // press shows on the button first (the gesture still counts by then). An iPhone
      // wants it inside the gesture itself.
      if (activation && !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
        queued = true;
        window.setTimeout(() => { queued = false; if (!done) open(); }, 60);
        return;
      }
      open();
    }
    function open() {
      const ctx = getCtx();
      if (!ctx) { stop(); return; }
      // Older iPhones also wanted a sound started in the gesture: one silent sample.
      try {
        const silent = ctx.createBufferSource();
        silent.buffer = ctx.createBuffer(1, 1, 22050);
        silent.connect(ctx.destination);
        silent.start(0);
      } catch { /* not needed elsewhere */ }
      if (ctx.state === "running") stop();
      else void wake(ctx).then(() => { if (ctx.state === "running") stop(); });
    }
    if (sharedCtx?.state === "running") return;
    GESTURES.forEach((type) => window.addEventListener(type, unlock, { capture: true, passive: true }));
    return stop;
  }, []);

  const playTick = useCallback((soundKey = "click", volume = 1) => {
    try {
      const ctx = getCtx();
      if (!ctx || volume <= 0) return;
      const profile = SOUND_PROFILES[soundKey] ?? SOUND_PROFILES.click;
      const t = ctx.currentTime;
      const dest = level(ctx, volume);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = profile.type;
      osc.frequency.setValueAtTime(profile.freq, t);
      if (profile.freq2) {
        osc.frequency.linearRampToValueAtTime(profile.freq2, t + profile.decay * 0.5);
      }

      gain.gain.setValueAtTime(profile.gainPeak, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + profile.decay);

      if (profile.noisy) {
        // Noise burst — bandpass-filtered for plastic/wood texture
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.05, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const noiseGain = ctx.createGain();
        const noisePeak = profile.noiseGain ?? 0.15;
        noiseGain.gain.setValueAtTime(noisePeak, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + profile.decay);
        if (profile.noiseFilter) {
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = profile.noiseFilter;
          filter.Q.value = 1.2;
          noise.connect(filter);
          filter.connect(noiseGain);
        } else {
          noise.connect(noiseGain);
        }
        noiseGain.connect(dest);
        noise.start(t);
        noise.stop(t + profile.decay);
      }

      osc.connect(gain);
      gain.connect(dest);
      osc.start(t);
      osc.stop(t + profile.decay + 0.01);
    } catch {
      // Audio API unavailable
    }
  }, []);

  // The winner's sound by default ("fanfare" in the settings): the fanfare
  // over a cheer (scheduleCheerFanfare). Only after a gesture on the page.
  const playFanfare = useCallback((volume = 1) => {
    try {
      const ctx = getCtx();
      if (!ctx || volume <= 0 || !mayPlay(ctx)) return;
      scheduleCheerFanfare(ctx, level(ctx, volume), ctx.currentTime + 0.02);
    } catch {
      // Audio API unavailable
    }
  }, []);

  // A music box, for the Secret Santa: "jingle" is the refrain of Jingle Bells
  // (James Lord Pierpont, 1857, in the public domain), "chime" four rising
  // notes. Each note is a tine: a sine with a bright partial that fades fast,
  // and a soft click. A few sleigh bells shake on the beats.
  const playMusicBox = useCallback((tune: "jingle" | "chime" = "jingle", volume = 1, dest?: AudioNode, at?: number) => {
    try {
      const ctx = getCtx();
      if (!ctx || volume <= 0) return;
      const out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(dest ?? (volume === 1 ? busOf(ctx) : level(ctx, volume)));
      const t0 = at ?? ctx.currentTime + 0.05;
      const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

      const tine = (freq: number, at: number, peak: number, ring: number) => {
        const partials: [number, number, number][] = [[1, peak, ring], [2, peak * 0.16, ring * 0.45], [4.02, peak * 0.22, 0.22]];
        for (const [mult, gainPeak, decay] of partials) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = freq * mult;
          g.gain.setValueAtTime(0, at);
          g.gain.linearRampToValueAtTime(gainPeak, at + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0008, at + decay);
          osc.connect(g);
          g.connect(out);
          osc.start(at);
          osc.stop(at + decay + 0.02);
        }
      };
      const bells = (at: number, level: number) => {
        // a shake: a few short grains of high noise
        for (let k = 0; k < 4; k++) {
          const src = ctx.createBufferSource();
          src.buffer = noise;
          const band = ctx.createBiquadFilter();
          band.type = "bandpass";
          band.frequency.value = 7600 + k * 900;
          band.Q.value = 2.2;
          const g = ctx.createGain();
          const s0 = at + k * 0.017;
          g.gain.setValueAtTime(0, s0);
          g.gain.linearRampToValueAtTime(level, s0 + 0.003);
          g.gain.exponentialRampToValueAtTime(0.0006, s0 + 0.07);
          src.connect(band);
          band.connect(g);
          g.connect(out);
          src.start(s0, Math.random() * 0.02);
          src.stop(s0 + 0.08);
        }
      };

      const G4 = 392, D5 = 587.33, G5 = 783.99, A5 = 880, B5 = 987.77, D6 = 1174.66, G6 = 1567.98;
      if (tune === "chime") {
        [G5, B5, D6, G6].forEach((f, i) => tine(f, t0 + i * 0.1, 0.11, 1.3));
        bells(t0, 0.028);
        bells(t0 + 0.2, 0.02);
        return;
      }
      const beat = 0.21;
      const melody: [number, number, number][] = [
        [B5, 0, 1], [B5, 1, 1], [B5, 2, 2],
        [B5, 4, 1], [B5, 5, 1], [B5, 6, 2],
        [B5, 8, 1], [D6, 9, 1], [G5, 10, 1.5], [A5, 11.5, 0.5],
        [B5, 12, 4],
      ];
      for (const [f, at, len] of melody) tine(f, t0 + at * beat, 0.12, Math.min(1.8, 0.5 + len * 0.35));
      // the low tines of the box: the chord under each phrase
      for (const at of [0, 4, 8]) tine(G4, t0 + at * beat, 0.07, 1.1);
      tine(G4, t0 + 12 * beat, 0.07, 2);
      tine(D5, t0 + 12 * beat + 0.02, 0.05, 2);
      for (let b = 0; b < 13; b++) bells(t0 + b * beat, b % 2 === 0 ? 0.024 : 0.014);
    } catch {
      // Audio API unavailable
    }
  }, []);

  // Applause: many short claps (band-passed noise grains) at random moments,
  // denser at first, then thinning out, over about two seconds.
  const playApplause = useCallback((volume = 1) => {
    try {
      const ctx = getCtx();
      if (!ctx || volume <= 0) return;
      const dest = level(ctx, volume);
      const grain = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.03), ctx.sampleRate);
      const d = grain.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * 0.25));
      const t0 = ctx.currentTime + 0.02;
      const claps = 140;
      for (let k = 0; k < claps; k++) {
        // more claps early: the square of a uniform number leans towards 0
        const u = Math.random();
        const at = t0 + u * u * 2.1;
        const src = ctx.createBufferSource();
        src.buffer = grain;
        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = 900 + Math.random() * 1600;
        band.Q.value = 1.4;
        const g = ctx.createGain();
        g.gain.value = 0.16 * (1 - (at - t0) / 2.6) * (0.6 + Math.random() * 0.4);
        src.connect(band);
        band.connect(g);
        g.connect(dest);
        src.start(at);
        src.stop(at + 0.04);
      }
    } catch {
      // Audio API unavailable
    }
  }, []);

  // A drum roll that grows for half a second, then a cymbal: short noise hits
  // ever closer together, and a long high-passed noise for the crash.
  const playDrumRoll = useCallback((volume = 1) => {
    try {
      const ctx = getCtx();
      if (!ctx || volume <= 0) return;
      const dest = level(ctx, volume);
      const make = (seconds: number) => {
        const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
        const c = b.getChannelData(0);
        for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1;
        return b;
      };
      const hitBuf = make(0.06);
      const crashBuf = make(1.6);
      const t0 = ctx.currentTime + 0.02;
      const roll = 0.62;
      let at = t0;
      let gap = 0.07;
      while (at < t0 + roll) {
        const src = ctx.createBufferSource();
        src.buffer = hitBuf;
        const band = ctx.createBiquadFilter();
        band.type = "bandpass";
        band.frequency.value = 1900;
        band.Q.value = 0.9;
        const g = ctx.createGain();
        const p = (at - t0) / roll;
        g.gain.setValueAtTime(0.05 + 0.13 * p, at);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
        src.connect(band);
        band.connect(g);
        g.connect(dest);
        src.start(at);
        src.stop(at + 0.06);
        at += gap;
        gap = Math.max(0.028, gap * 0.93);
      }
      // the final hit: a low drum and the cymbal
      const boom = ctx.createOscillator();
      const bg = ctx.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(110, at);
      boom.frequency.exponentialRampToValueAtTime(55, at + 0.25);
      bg.gain.setValueAtTime(0.3, at);
      bg.gain.exponentialRampToValueAtTime(0.001, at + 0.4);
      boom.connect(bg);
      bg.connect(dest);
      boom.start(at);
      boom.stop(at + 0.42);
      const crash = ctx.createBufferSource();
      crash.buffer = crashBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 5200;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, at);
      cg.gain.linearRampToValueAtTime(0.16, at + 0.01);
      cg.gain.exponentialRampToValueAtTime(0.001, at + 1.5);
      crash.connect(hp);
      hp.connect(cg);
      cg.connect(dest);
      crash.start(at);
      crash.stop(at + 1.6);
    } catch {
      // Audio API unavailable
    }
  }, []);

  /**
   * Music while the wheel turns, until the returned function is called (it
   * fades out in a quarter of a second). "jingle": the music box's refrain of
   * Jingle Bells, again and again; "suspense": a heartbeat on a low drum with
   * a soft hi-hat, a little faster each bar.
   */
  const startMusic = useCallback((kind: string, volume = 1): (() => void) => {
    const ctx = getCtx();
    if (!ctx || volume <= 0 || (kind !== "jingle" && kind !== "suspense")) return () => {};
    const gain = ctx.createGain();
    gain.gain.value = Math.min(1, Math.max(0, volume)) * (kind === "jingle" ? 0.7 : 0.9);
    gain.connect(out(ctx));
    let next = ctx.currentTime + 0.05;
    let bar = 0;
    let stopped = false;
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const thump = (at: number, peak: number) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(95, at);
      o.frequency.exponentialRampToValueAtTime(48, at + 0.18);
      g.gain.setValueAtTime(peak, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.28);
      o.connect(g);
      g.connect(gain);
      o.start(at);
      o.stop(at + 0.3);
    };
    const hat = (at: number) => {
      const src = ctx.createBufferSource();
      src.buffer = noise;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 7000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.035, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.04);
      src.connect(hp);
      hp.connect(g);
      g.connect(gain);
      src.start(at);
      src.stop(at + 0.05);
    };
    // Schedules a little ahead of time, so a busy page does not stutter.
    const schedule = () => {
      if (stopped) return;
      while (next < ctx.currentTime + 0.6) {
        if (kind === "jingle") {
          playMusicBox("jingle", 1, gain, next);
          next += 13 * 0.21 + 0.42;
        } else {
          const beat = Math.max(0.42, 0.8 - bar * 0.03);
          thump(next, 0.32);
          thump(next + beat * 0.28, 0.22);
          hat(next + beat * 0.5);
          hat(next + beat * 0.75);
          next += beat;
          bar++;
        }
      }
    };
    schedule();
    const timer = window.setInterval(schedule, 150);
    return () => {
      if (stopped) return;
      stopped = true;
      window.clearInterval(timer);
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.25);
      window.setTimeout(() => { try { gain.disconnect(); } catch { /* gone */ } }, 600);
    };
  }, [playMusicBox]);

  /** The winner's sound chosen in the settings (WIN_SOUNDS), at a volume from 0 to 1. */
  const playWin = useCallback((kind: string = "fanfare", volume = 1) => {
    const ctx = getCtx();
    if (!ctx || !mayPlay(ctx)) return;
    switch (kind) {
      case "chime": playMusicBox("chime", volume); break;
      case "jingle": playMusicBox("jingle", volume); break;
      case "applause": playApplause(volume); break;
      case "drum": playDrumRoll(volume); break;
      default: playFanfare(volume);
    }
  }, [playApplause, playDrumRoll, playFanfare, playMusicBox]);

  return { playTick, playFanfare, playMusicBox, playWin, startMusic };
}

/** The winner's sounds offered in the settings, in their order there. */
export const WIN_SOUNDS = ["fanfare", "chime", "jingle", "applause", "drum"] as const;
export type WinSound = (typeof WIN_SOUNDS)[number];

/** The music offered while the wheel turns, in the settings' order. */
export const SPIN_MUSIC = ["none", "jingle", "suspense"] as const;
