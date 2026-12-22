// Sound design, synthesised live with Web Audio: no audio files to download.
// Off by default; nothing is created until the visitor turns it on.

let ctx = null;
let master = null;
let enabled = false;
let noiseBuffer = null;
let scratchNode = null;
let projectorNode = null;
let pad = null;
let lastTap = 0;

function setup() {
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);
  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
}

function noise({ type = 'bandpass', freq = 2000, q = 1, gain = 0.3, attack = 0.002, decay = 0.05, at = 0 }) {
  if (!enabled) return;
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.playbackRate.value = 0.8 + Math.random() * 0.4;
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random());
  src.stop(t + attack + decay + 0.05);
}

function tone({ freq, type = 'sine', gain = 0.15, attack = 0.01, decay = 1.2, at = 0 }) {
  if (!enabled) return;
  const t = ctx.currentTime + at;
  const o = ctx.createOscillator();
  o.type = type; o.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + attack + decay + 0.05);
}

function loopNoise({ freq, q, gain, lfo = 0, lfoDepth = 0 }) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  g.gain.value = 0;
  g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.3);
  src.connect(f).connect(g).connect(master);
  let osc = null;
  if (lfo) {
    osc = ctx.createOscillator();
    osc.frequency.value = lfo;
    const depth = ctx.createGain();
    depth.gain.value = lfoDepth;
    osc.connect(depth).connect(g.gain);
    osc.start();
  }
  src.start();
  return {
    stop() {
      g.gain.cancelScheduledValues(ctx.currentTime);
      g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
      src.stop(ctx.currentTime + 0.3);
      osc?.stop(ctx.currentTime + 0.3);
    },
  };
}

// A minor pentatonic in A, low and soft: the bed under Act III.
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

export const sound = {
  get enabled() { return enabled; },

  async toggle() {
    enabled = !enabled;
    if (enabled) {
      if (!ctx) setup();
      await ctx.resume();
    } else {
      this.scratch(false);
      this.projector(false);
      pad?.stop(); pad = null;
      ctx?.suspend();
    }
    return enabled;
  },

  // Act I
  tick() { noise({ freq: 3200 + Math.random() * 1500, q: 4, gain: 0.25, decay: 0.035 }); noise({ type: 'lowpass', freq: 400, gain: 0.12, decay: 0.06 }); },
  scratch(on) {
    if (!enabled) return;
    if (on && !scratchNode) scratchNode = loopNoise({ freq: 5200, q: 0.8, gain: 0.05, lfo: 7, lfoDepth: 0.03 });
    if (!on && scratchNode) { scratchNode.stop(); scratchNode = null; }
  },
  thud() {
    noise({ type: 'lowpass', freq: 180, gain: 0.7, decay: 0.5 });
    tone({ freq: 55, gain: 0.35, decay: 1.4 });
  },

  // Act II
  click() { noise({ freq: 1800, q: 2, gain: 0.4, decay: 0.03 }); noise({ type: 'lowpass', freq: 300, gain: 0.2, decay: 0.08, at: 0.02 }); },
  projector(on) {
    if (!enabled) return;
    if (on && !projectorNode) projectorNode = loopNoise({ freq: 900, q: 1.5, gain: 0.07, lfo: 18, lfoDepth: 0.05 });
    if (!on && projectorNode) { projectorNode.stop(); projectorNode = null; }
  },

  // Act III
  rise() {
    SCALE.slice(0, 5).forEach((f, i) => tone({ freq: f / 2, type: 'triangle', gain: 0.06, attack: 0.4, decay: 3, at: i * 0.35 }));
  },
  knock(intensity = 0.5) {
    noise({ type: 'lowpass', freq: 600, gain: 0.25 + intensity * 0.3, decay: 0.12 });
    tone({ freq: SCALE[Math.floor(Math.random() * SCALE.length)], type: 'triangle', gain: 0.05 + intensity * 0.06, decay: 0.9 });
  },
  tap(intensity = 0.3) {
    const now = performance.now();
    if (now - lastTap < 35) return; // many cubes land at once; keep it a patter, not a roar
    lastTap = now;
    noise({ freq: 900 + Math.random() * 1200, q: 3, gain: 0.05 + intensity * 0.12, decay: 0.04 });
  },

  // Finale
  chord() { [220, 277.18, 329.63, 440].forEach((f, i) => tone({ freq: f, type: 'sine', gain: 0.06, attack: 0.3, decay: 3.5, at: i * 0.08 })); },
};
