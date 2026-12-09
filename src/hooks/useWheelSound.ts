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
    function unlock() {
      if (done) return;
      // Not a gesture yet (a finger coming down on a phone): wait for the next event.
      const activation = (navigator as Navigator & { userActivation?: { isActive: boolean } }).userActivation;
      if (activation && !activation.isActive) return;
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

  const playTick = useCallback((soundKey = "click") => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const profile = SOUND_PROFILES[soundKey] ?? SOUND_PROFILES.click;
      const t = ctx.currentTime;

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
        noiseGain.connect(out(ctx));
        noise.start(t);
        noise.stop(t + profile.decay);
      }

      osc.connect(gain);
      gain.connect(out(ctx));
      osc.start(t);
      osc.stop(t + profile.decay + 0.01);
    } catch {
      // Audio API unavailable
    }
  }, []);

  const playFanfare = useCallback(() => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      // C5, E5, G5, C6
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(out(ctx));
        osc.frequency.value = freq;
        osc.type = "sine";
        const t = ctx.currentTime + i * 0.13;
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.18, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        osc.start(t);
        osc.stop(t + 0.35);
      });
    } catch {
      // Audio API unavailable
    }
  }, []);

  // A music box, for the Secret Santa: "jingle" is the refrain of Jingle Bells
  // (James Lord Pierpont, 1857, in the public domain), "chime" four rising
  // notes. Each note is a tine: a sine with a bright partial that fades fast,
  // and a soft click. A few sleigh bells shake on the beats.
  const playMusicBox = useCallback((tune: "jingle" | "chime" = "jingle") => {
    try {
      const ctx = getCtx();
      if (!ctx) return;
      const out = ctx.createGain();
      out.gain.value = 0.9;
      out.connect(busOf(ctx));
      const t0 = ctx.currentTime + 0.05;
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

  return { playTick, playFanfare, playMusicBox };
}
