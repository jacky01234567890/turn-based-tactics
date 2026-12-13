// pathfinding.js — Dijkstra movement ranges over terrain costs, with
// enemy units blocking passage and allies passable but not stoppable.

import { G, inBounds, tileKey, unitAt } from './state.js';
import { terrainAt } from './terrain.js';
import { COLS, ROWS } from './maps.js';

const DIRS = [
  [1, 0], [-1, 0], [0, 1], [0, -1],
];

// Returns Map "x,y" -> {cost, path} for every tile `unit` can stop on.
export function computeMoveTiles(unit) {
  const best = new Map();
  const startKey = tileKey(unit.x, unit.y);
  best.set(startKey, { cost: 0, path: [{ x: unit.x, y: unit.y }] });
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];
  while (frontier.length) {
    // Tiny board: a linear-scan priority queue is plenty.
    let bi = 0;
    for (let i = 1; i < frontier.length; i++) {
      if (frontier[i].cost < frontier[bi].cost) bi = i;
    }
    const cur = frontier.splice(bi, 1)[0];
    const curEntry = best.get(tileKey(cur.x, cur.y));
    if (!curEntry || cur.cost > curEntry.cost) continue;
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const step = terrainAt(G.map, nx, ny).moveCost;
      if (step > 90) continue;
      const occupant = unitAt(nx, ny);
      if (occupant && occupant.side !== unit.side) continue; // enemies block
      const cost = cur.cost + step;
      if (cost > unit.move) continue;
      const key = tileKey(nx, ny);
      const prev = best.get(key);
      if (!prev || cost < prev.cost) {
        best.set(key, { cost, path: [...curEntry.path, { x: nx, y: ny }] });
        frontier.push({ x: nx, y: ny, cost });
      }
    }
  }
  // Cannot stop on an ally's tile (own start tile stays).
  for (const [key] of [...best]) {
    const [x, y] = key.split(',').map(Number);
    const occupant = unitAt(x, y);
    if (occupant && occupant !== unit) best.delete(key);
  }
  return best;
}

// Every tile `unit` could attack after moving: union of weapon range
// rings around each reachable stopping tile.
export function computeAttackTiles(unit, moveTiles) {
  const out = new Set();
  for (const key of moveTiles.keys()) {
    const [x, y] = key.split(',').map(Number);
    for (let dy = -unit.maxRange; dy <= unit.maxRange; dy++) {
      for (let dx = -unit.maxRange; dx <= unit.maxRange; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        if (d < unit.minRange || d > unit.maxRange) continue;
        const tx = x + dx;
        const ty = y + dy;
        if (inBounds(tx, ty)) out.add(tileKey(tx, ty));
      }
    }
  }
  return out;
}

// Tiles attackable from where the unit stands right now (post-move).
export function attackTilesFrom(unit, x = unit.x, y = unit.y) {
  const out = [];
  for (let dy = -unit.maxRange; dy <= unit.maxRange; dy++) {
    for (let dx = -unit.maxRange; dx <= unit.maxRange; dx++) {
      const d = Math.abs(dx) + Math.abs(dy);
      if (d < unit.minRange || d > unit.maxRange) continue;
      const tx = x + dx;
      const ty = y + dy;
      if (inBounds(tx, ty)) out.push({ x: tx, y: ty });
    }
  }
  return out;
}

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function canAttackFrom(unit, fromX, fromY, target) {
  const d = Math.abs(fromX - target.x) + Math.abs(fromY - target.y);
  return d >= unit.minRange && d <= unit.maxRange;
}

// Full-board distance field toward the nearest player, for enemy AI
// that cannot reach anyone this turn and must advance sensibly.
export function distanceField(unit) {
  const dist = new Map();
  const queue = [];
  for (const p of G.units) {
    if (p.alive && p.side !== unit.side) {
      dist.set(tileKey(p.x, p.y), 0);
      queue.push({ x: p.x, y: p.y, d: 0 });
    }
  }
  while (queue.length) {
    const cur = queue.shift();
    for (const [dx, dy] of DIRS) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (!inBounds(nx, ny)) continue;
      const key = tileKey(nx, ny);
      if (dist.has(key)) continue;
      if (terrainAt(G.map, nx, ny).moveCost > 90) continue;
      dist.set(key, cur.d + 1);
      queue.push({ x: nx, y: ny, d: cur.d + 1 });
    }
  }
  return dist;
}

export { COLS, ROWS };
