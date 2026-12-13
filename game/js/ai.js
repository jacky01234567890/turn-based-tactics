// ai.js — enemy decision-making: every raider scores each reachable
// (tile, target) pair by expected damage, kill value and counter risk,
// and advances along a distance field when nobody is in reach.

import { G, living, tileKey } from './state.js';
import { computeMoveTiles, distanceField, canAttackFrom } from './pathfinding.js';
import { strikeDamage, strikeHit, canCounter } from './combat.js';
import { terrainAt } from './terrain.js';

function scoreAttack(unit, fromX, fromY, target) {
  // Forecast from the candidate tile, not the unit's current one.
  const ghost = { ...unit, x: fromX, y: fromY };
  const dmg = strikeDamage(ghost, target);
  const hit = strikeHit(ghost, target);
  let score = dmg * (hit / 100) * 10;
  if (dmg >= target.hp) score += 90 + target.maxHp; // finishing blow
  if (target.lord) score += 26; // the banner-bearer is prized
  if (target.heal) score += 20; // clerics die early
  if (target.hp <= target.maxHp * 0.35) score += 14; // wounded prey
  // Counterattack risk, priced in.
  const dist = Math.abs(fromX - target.x) + Math.abs(fromY - target.y);
  if (dist >= target.minRange && dist <= target.maxRange) {
    const counter = strikeDamage(target, ghost);
    const counterHit = strikeHit(target, ghost);
    score -= counter * (counterHit / 100) * 6;
    if (counter >= unit.hp) score -= 70; // do not suicide
  }
  // Prefer sheltered ground to end the move on.
  const ground = terrainAt(G.map, fromX, fromY);
  score += ground.avoid * 0.12 + ground.defense * 2.5;
  return score;
}

// Returns {path, target|null} for one enemy unit's whole activation.
export function planEnemyMove(unit) {
  const moveTiles = computeMoveTiles(unit);
  const targets = living('player');
  let best = null;
  for (const [key, entry] of moveTiles) {
    const [x, y] = key.split(',').map(Number);
    for (const target of targets) {
      if (!canAttackFrom(unit, x, y, target)) continue;
      const score = scoreAttack(unit, x, y, target);
      if (!best || score > best.score) {
        best = { score, path: entry.path, target, x, y };
      }
    }
  }
  if (best) return best;

  // Nobody reachable: advance toward the nearest banner unit, ending
  // on the safest tile that makes the most progress.
  const field = distanceField(unit);
  let bestAdvance = null;
  for (const [key, entry] of moveTiles) {
    const [x, y] = key.split(',').map(Number);
    const d = field.get(tileKey(x, y));
    if (d == null) continue;
    const ground = terrainAt(G.map, x, y);
    const score = -d * 10 + ground.avoid * 0.1 + ground.defense * 2 - entry.cost * 0.2;
    if (!bestAdvance || score > bestAdvance.score) {
      bestAdvance = { score, path: entry.path, target: null, x, y };
    }
  }
  return bestAdvance || { path: [{ x: unit.x, y: unit.y }], target: null, x: unit.x, y: unit.y };
}

export { canCounter };
