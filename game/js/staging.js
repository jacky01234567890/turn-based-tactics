// staging.js — deterministic screenshot setups (?shot=cover|enemy|map|title).
// Each builds a real mid-battle state through the game's own systems:
// real selection overlays, real forecasts, real HP and positions.

import { G, startChapter, logLine, showBanner } from './state.js';
import { selectUnit } from './actions.js';
import { makeForecast } from './combat.js';
import { spawnFloater, spawnBurst, spawnSlash, spawnRing } from './effects.js';

function place(name, x, y, hp) {
  const u = G.units.find((unit) => unit.name === name);
  if (!u) return null;
  u.x = x; u.y = y; u.px = x; u.py = y;
  if (hp != null) u.hp = hp;
  return u;
}

function placeNth(side, cls, n, x, y, hp) {
  const list = G.units.filter((u) => u.side === side && u.cls === cls);
  const u = list[n];
  if (!u) return null;
  u.x = x; u.y = y; u.px = x; u.py = y;
  if (hp != null) u.hp = hp;
  return u;
}

// Cover: Chapter II at the bridge, mid-battle. Kael the myrmidon is
// selected on the bridge approach with movement + attack range shown
// and a lethal-ish forecast open against the bridge guard.
function stageCover() {
  startChapter(1);
  G.screen = 'battle';
  G.turn = 4;
  G.phase = 'player';
  place('Ser Aldric', 5, 4, 27);
  place('Brynna', 4, 3, 22);
  const kael = place('Kael', 6, 4, 19);
  place('Sella', 4, 5, 20);
  place('Odo', 3, 4, 18);
  place('Sister Wren', 4, 4, 21);
  const guard = placeNth('enemy', 'spearman', 0, 7, 4, 16);
  placeNth('enemy', 'spearman', 1, 8, 3, 27);
  placeNth('enemy', 'bowman', 0, 9, 2, 21);
  placeNth('enemy', 'bowman', 1, 9, 6, 14);
  place('Hexer Malach', 10, 4, 19);
  placeNth('enemy', 'brigand', 0, 11, 5, 26);
  placeNth('enemy', 'brigand', 1, 11, 3, 20);
  placeNth('enemy', 'spearman', 2, 10, 7, 27);
  G.units.find((u) => u.name === 'Brynna').done = true;
  logLine('— Turn 4: player phase —', '#a8d8f0');
  logLine('Sella hits Poacher for 8.', '#b8e0a8');
  logLine('Bridge Guard hits Ser Aldric for 4.', '#f0b0a0');
  logLine('Sister Wren mends Ser Aldric for 12 HP.', '#b8e0a8');
  selectUnit(kael);
  G.movedUnit = kael;
  G.forecast = makeForecast(kael, guard);
  G.cursor = { x: guard.x, y: guard.y };
  G.hover = { x: 6, y: 3 };
  spawnFloater(5, 3.2, '-8', '#ff8a70', 24);
}

// Enemy: the Hollow Company strikes back — enemy phase banner, a
// brigand mid-attack on Brynna with forecast and damage numbers up.
function stageEnemy() {
  startChapter(0);
  G.screen = 'battle';
  G.turn = 3;
  G.phase = 'enemy';
  place('Ser Aldric', 6, 5, 24);
  const brynna = place('Brynna', 8, 4, 17);
  place('Kael', 7, 6, 23);
  place('Sella', 5, 7, 22);
  place('Odo', 6, 7, 15);
  place('Sister Wren', 5, 6, 21);
  const brigand = placeNth('enemy', 'brigand', 0, 9, 4, 26);
  placeNth('enemy', 'brigand', 1, 10, 6, 18);
  placeNth('enemy', 'spearman', 0, 9, 7, 27);
  placeNth('enemy', 'bowman', 0, 11, 3, 21);
  placeNth('enemy', 'brigand', 2, 8, 2, 12);
  placeNth('enemy', 'spearman', 1, 12, 6, 27);
  placeNth('enemy', 'bowman', 1, 10, 8, 21);
  logLine('— Turn 3: enemy phase —', '#f0a08a');
  logLine('Kael hits Raider for 11 — a critical blow!', '#b8e0a8');
  logLine('Poacher misses Odo (61% hit).', '#9fb2c8');
  selectUnit(brigand);
  G.forecast = makeForecast(brigand, brynna);
  G.cursor = { x: brynna.x, y: brynna.y };
  showBanner('ENEMY PHASE', 'The Hollow Company moves', '#f0a08a', 3.2);
  G.banner.t = 0.2;
  spawnSlash(brynna.x, brynna.y, '#ffffff');
  spawnBurst(brynna.x, brynna.y, '#e8573a', 16);
  spawnFloater(brynna.x, brynna.y - 0.7, '-7', '#ff8a70', 26);
  spawnFloater(8, 1.3, 'CRIT 11!', '#ffd24a', 26);
  brynna.flash = 0.3;
}

// Map: Chapter III opening — full squads on the crag field, Ser Aldric
// selected with his movement and attack range over the old road,
// Voss waiting on the throne hill to the north.
function stageMap() {
  startChapter(2);
  G.screen = 'battle';
  G.turn = 1;
  G.phase = 'player';
  logLine('Chapter III — The Hollow Throne', '#e8d9a8');
  logLine('Objective: Defeat Voss the Hollow', '#a8c8e8');
  logLine('— Turn 1: player phase —', '#a8d8f0');
  const lord = G.units.find((u) => u.lord);
  selectUnit(lord);
  G.hover = { x: 6, y: 6 };
  spawnRing(7, 1, '#c23b2e');
}

export function applyStaging() {
  if (G.shot === 'cover') stageCover();
  else if (G.shot === 'enemy') stageEnemy();
  else if (G.shot === 'map') stageMap();
  else if (G.shot === 'title') G.screen = 'title';
}
