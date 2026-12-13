// effects.js — particles, slash arcs, rings and floating combat text.
// Positions are in fractional tile coordinates; renderers convert.

import { G } from './state.js';

export function spawnBurst(tx, ty, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 0.8 + Math.random() * 2.2;
    G.effects.push({
      kind: 'particle',
      x: tx + 0.5, y: ty + 0.5,
      vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.2,
      t: 0, dur: 0.45 + Math.random() * 0.4,
      color, size: 2 + Math.random() * 3.5,
    });
  }
}

export function spawnSlash(tx, ty, color) {
  G.effects.push({
    kind: 'slash', x: tx + 0.5, y: ty + 0.5,
    t: 0, dur: 0.28, color,
    angle: -0.7 + Math.random() * 0.5,
  });
}

export function spawnRing(tx, ty, color) {
  G.effects.push({
    kind: 'ring', x: tx + 0.5, y: ty + 0.5,
    t: 0, dur: 0.6, color,
  });
}

export function spawnEmber(tx, ty) {
  G.effects.push({
    kind: 'ember',
    x: tx + Math.random(), y: ty + 1,
    vx: (Math.random() - 0.5) * 0.3, vy: -0.7 - Math.random() * 0.7,
    t: 0, dur: 1.6 + Math.random(),
    color: Math.random() < 0.5 ? '#ffb347' : '#ff7a3c',
    size: 1.5 + Math.random() * 2,
  });
}

export function spawnFloater(tx, ty, text, color, size = 24) {
  G.floaters.push({
    x: tx + 0.5, y: ty + 0.5, text, color, size, t: 0, dur: 1.15,
  });
}

export function updateEffects(dt) {
  for (const e of G.effects) {
    e.t += dt;
    if (e.kind === 'particle' || e.kind === 'ember') {
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.kind === 'particle') e.vy += 5.5 * dt;
    }
  }
  G.effects = G.effects.filter((e) => e.t < e.dur);
  for (const f of G.floaters) {
    f.t += dt;
    f.y -= dt * 0.85;
  }
  G.floaters = G.floaters.filter((f) => f.t < f.dur);
}
