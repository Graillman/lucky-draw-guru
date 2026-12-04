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
        noiseGain.connect(ctx.destination);
        noise.start(t);
        noise.stop(t + profile.decay);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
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
        gain.connect(ctx.destination);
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

  return { playTick, playFanfare };
}
