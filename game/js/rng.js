// rng.js — deterministic seeded random numbers for Ashen Banner.
// One stream drives combat rolls so a ?seed=N game replays identically;
// a separate hash gives every map tile stable procedural decoration.

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    // mulberry32: small, fast, good enough for hit rolls.
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seedFromUrl() {
  const q = new URLSearchParams(location.search);
  const raw = parseInt(q.get('seed') || '', 10);
  if (Number.isFinite(raw)) return raw >>> 0;
  return (Math.random() * 0xffffffff) >>> 0;
}

export function shotFromUrl() {
  const q = new URLSearchParams(location.search);
  return q.get('shot') || '';
}

// Stable 0..1 hash of integer coordinates, for terrain decoration that
// must look identical every frame without storing it anywhere.
export function tileHash(x, y, salt = 0) {
  let h = (x * 374761393 + y * 668265263 + salt * 2246822519) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}
