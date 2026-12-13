// actions.js — turn flow: selection, animated movement, action menus,
// phase changes, and the win / lose checks that end a chapter.

import {
  G, living, logLine, showBanner, startChapter, tileKey, unitAt,
} from './state.js';
import { computeMoveTiles, computeAttackTiles, attackTilesFrom } from './pathfinding.js';
import { makeForecast, queueCombat, queueHeal, applyTerrainHealing } from './combat.js';
import { planEnemyMove } from './ai.js';
import { CHAPTERS } from './maps.js';
import { sfx } from './audio.js';
import { easeInOut } from './rng.js';

export function selectUnit(unit) {
  G.selected = unit;
  G.movedUnit = null;
  G.forecast = null;
  G.menu = null;
  G.moveTiles = computeMoveTiles(unit);
  G.attackTiles = computeAttackTiles(unit, G.moveTiles);
  G.cursor = { x: unit.x, y: unit.y };
  sfx.select();
}

export function deselect() {
  G.selected = null;
  G.movedUnit = null;
  G.moveTiles = new Map();
  G.attackTiles = new Set();
  G.forecast = null;
  G.menu = null;
}

// Animate a unit along a tile path, then call done().
export function animateMove(unit, path, done) {
  if (!path || path.length < 2) {
    unit.px = unit.x;
    unit.py = unit.y;
    if (done) done();
    return;
  }
  const segments = path.length - 1;
  G.queue.push({
    dur: Math.max(0.22, segments * 0.16),
    tick: (t) => {
      const pos = easeInOut(Math.min(1, t)) * segments;
      const i = Math.min(segments - 1, Math.floor(pos));
      const f = pos - i;
      unit.px = path[i].x + (path[i + 1].x - path[i].x) * f;
      unit.py = path[i].y + (path[i + 1].y - path[i].y) * f;
    },
    run: () => {
      unit.x = path[path.length - 1].x;
      unit.y = path[path.length - 1].y;
      unit.px = unit.x;
      unit.py = unit.y;
      if (done) done();
    },
  });
  sfx.move();
}

// After moving, a unit may attack, heal, or wait. Build its menu.
export function openActionMenu(unit) {
  const options = [];
  const targets = attackTargets(unit);
  if (targets.length) options.push({ id: 'attack', label: 'Attack ▸ click foe' });
  if (unit.heal && healTargets(unit).length) {
    options.push({ id: 'heal', label: 'Heal ▸ click ally' });
  }
  options.push({ id: 'wait', label: 'Wait' });
  G.menu = { unit, options, index: 0 };
  G.selected = unit;
  G.movedUnit = unit;
  // Red overlay now shows only squares attackable from this tile.
  G.moveTiles = new Map([[tileKey(unit.x, unit.y), { cost: 0, path: [{ x: unit.x, y: unit.y }] }]]);
  G.attackTiles = new Set(attackTilesFrom(unit).map((t) => tileKey(t.x, t.y)));
}

export function attackTargets(unit) {
  return attackTilesFrom(unit)
    .map((t) => unitAt(t.x, t.y))
    .filter((u) => u && u.side !== unit.side);
}

export function healTargets(unit) {
  const out = [];
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const u = unitAt(unit.x + dx, unit.y + dy);
    if (u && u.side === unit.side && u.hp < u.maxHp) out.push(u);
  }
  return out;
}

export function finishUnit(unit) {
  unit.done = true;
  deselect();
  checkChapterEnd();
  if (G.screen === 'battle' && G.phase === 'player') {
    if (living('player').every((u) => u.done)) {
      logLine('All banner units have acted.', '#a8c8e8');
      endPlayerPhase();
    }
  }
}

export function confirmAttack(attacker, defender) {
  G.forecast = null;
  G.menu = null;
  queueCombat(attacker, defender, () => finishUnit(attacker));
}

export function confirmHeal(cleric, ally) {
  G.menu = null;
  queueHeal(cleric, ally, () => finishUnit(cleric));
}

export function endPlayerPhase() {
  if (G.phase !== 'player' || G.screen !== 'battle') return;
  deselect();
  G.phase = 'enemy';
  showBanner('ENEMY PHASE', 'The Hollow Company moves', '#f0a08a');
  sfx.enemyPhase();
  logLine(`— Turn ${G.turn}: enemy phase —`, '#f0a08a');
  applyTerrainHealing('enemy');
  G.queue.push({ dur: 1.0, run: () => runEnemyPhase() });
}

function runEnemyPhase() {
  const foes = living('enemy');
  let i = 0;
  const next = () => {
    if (G.screen !== 'battle') return;
    if (i >= foes.length) {
      startPlayerPhase();
      return;
    }
    const unit = foes[i++];
    if (!unit.alive) { next(); return; }
    const plan = planEnemyMove(unit);
    G.selected = unit;
    G.cursor = { x: unit.x, y: unit.y };
    G.moveTiles = computeMoveTiles(unit);
    G.attackTiles = computeAttackTiles(unit, G.moveTiles);
    G.queue.push({
      dur: 0.45,
      run: () => {
        animateMove(unit, plan.path, () => {
          G.cursor = { x: unit.x, y: unit.y };
          if (plan.target && plan.target.alive) {
            G.forecast = makeForecast(unit, plan.target);
            G.queue.push({
              dur: 0.65,
              run: () => {
                G.forecast = null;
                queueCombat(unit, plan.target, () => {
                  unit.done = true;
                  deselect();
                  if (!checkChapterEnd()) next();
                });
              },
            });
          } else {
            unit.done = true;
            deselect();
            G.queue.push({ dur: 0.18, run: next });
          }
        });
      },
    });
  };
  next();
}

export function startPlayerPhase() {
  G.turn++;
  G.stats.turns++;
  G.phase = 'player';
  for (const u of G.units) u.done = false;
  showBanner('PLAYER PHASE', `Turn ${G.turn} — ${CHAPTERS[G.chapter].objective}`, '#a8d8f0');
  sfx.playerPhase();
  logLine(`— Turn ${G.turn}: player phase —`, '#a8d8f0');
  applyTerrainHealing('player');
  const first = living('player').find((u) => !u.done);
  if (first) G.cursor = { x: first.x, y: first.y };
}

// Returns true when the chapter has ended (win or defeat).
export function checkChapterEnd() {
  if (G.screen !== 'battle') return true;
  const lord = G.units.find((u) => u.lord);
  if (!lord || !lord.alive || living('player').length === 0) {
    G.screen = 'defeat';
    sfx.defeat();
    logLine('The ashen banner falls…', '#f0a08a');
    return true;
  }
  const boss = G.units.find((u) => u.boss);
  const routed = living('enemy').length === 0;
  const bossSlain = boss && !boss.alive;
  if (routed || bossSlain) {
    if (G.chapter >= CHAPTERS.length - 1) {
      G.screen = 'victory';
      sfx.victory();
    } else {
      showBanner('CHAPTER CLEAR', 'The banner advances…', '#b8e0a8', 2.0);
      sfx.victory();
      const nextChapter = G.chapter + 1;
      G.queue.push({
        dur: 1.6,
        run: () => {
          startChapter(nextChapter);
          G.screen = 'intro';
        },
      });
    }
    return true;
  }
  return false;
}
