// audio.js — procedural WebAudio: every sound is synthesized, no files.
// A soft plucked-string arpeggio underlies menus; battle sounds are short.

import { G } from './state.js';

let ctx = null;
let master = null;

function ensureCtx() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
  if (G.muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noise(dur, vol = 0.2, when = 0, lowpass = 1200) {
  if (G.muted) return;
  const ac = ensureCtx();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  unlock() { ensureCtx(); },
  select() { tone(660, 0.09, 'triangle', 0.14); tone(880, 0.1, 'triangle', 0.1, 0.05); },
  move() { noise(0.12, 0.05, 0, 700); },
  step() { noise(0.05, 0.04, 0, 500); },
  cancel() { tone(330, 0.1, 'triangle', 0.12); },
  confirm() { tone(523, 0.1, 'triangle', 0.16); tone(784, 0.14, 'triangle', 0.14, 0.07); },
  hit() { noise(0.16, 0.28, 0, 1800); tone(140, 0.16, 'square', 0.12, 0, 70); },
  crit() {
    noise(0.25, 0.34, 0, 2600);
    tone(880, 0.22, 'sawtooth', 0.12, 0, 220);
    tone(1320, 0.3, 'triangle', 0.16, 0.04);
  },
  miss() { noise(0.18, 0.12, 0, 3000); tone(900, 0.16, 'sine', 0.06, 0, 420); },
  magic() {
    tone(440, 0.3, 'sawtooth', 0.1, 0, 1180);
    tone(220, 0.34, 'triangle', 0.14, 0.03, 660);
    noise(0.28, 0.1, 0.02, 2200);
  },
  heal() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'sine', 0.12, i * 0.09));
  },
  fall() { tone(220, 0.5, 'triangle', 0.18, 0, 55); noise(0.4, 0.12, 0, 600); },
  playerPhase() {
    [392, 523, 659].forEach((f, i) => tone(f, 0.34, 'triangle', 0.15, i * 0.11));
  },
  enemyPhase() {
    [330, 311, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.16, i * 0.13));
    tone(98, 0.7, 'sine', 0.2, 0);
  },
  victory() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) =>
      tone(f, 0.42, 'triangle', 0.16, i * 0.16));
  },
  defeat() {
    [392, 370, 349, 262].forEach((f, i) => tone(f, 0.55, 'triangle', 0.16, i * 0.24));
  },
};
