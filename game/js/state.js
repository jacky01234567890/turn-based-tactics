// state.js — the single game-state object and chapter setup.
// Everything mutable lives on G; renderers only read it.

import { CHAPTERS, COLS, ROWS } from './maps.js';
import { makeUnit } from './units.js';
import { makeRng, seedFromUrl, shotFromUrl } from './rng.js';

export const TILE = 56;
export const BOARD_X = 24;
export const BOARD_Y = 76;
export const PANEL_X = 824;
export const PANEL_W = 432;
export const W = 1280;
export const H = 720;

export const G = {
  screen: 'title', // title | intro | battle | victory | defeat
  chapter: 0,
  turn: 1,
  phase: 'player', // player | enemy
  map: [],
  units: [],
  selected: null, // unit whose move/range overlay is shown
  movedUnit: null, // unit that has moved and must now act
  moveTiles: new Map(), // "x,y" -> {cost, path:[{x,y}]}
  attackTiles: new Set(), // "x,y" reachable attack squares
  cursor: { x: 2, y: 8 },
  hover: null,
  forecast: null, // {attacker, defender, ...numbers}
  menu: null, // {unit, options:[{id,label}], index}
  log: [],
  banner: null, // {text, sub, t, dur, color}
  effects: [], // particles / slashes / rings
  floaters: [], // rising damage / heal text
  buttons: [], // rebuilt every frame by renderers: {x,y,w,h,id,label}
  queue: [], // timed animation steps
  busy: false,
  time: 0,
  shake: 0,
  muted: false,
  showHelp: false,
  seed: seedFromUrl(),
  shot: shotFromUrl(),
  stats: { kills: 0, losses: 0, turns: 0 },
  message: '',
};

G.rng = makeRng(G.seed);

export function tileKey(x, y) {
  return x + ',' + y;
}

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < COLS && y < ROWS;
}

export function unitAt(x, y) {
  return G.units.find((u) => u.alive && u.x === x && u.y === y) || null;
}

export function living(side) {
  return G.units.filter((u) => u.alive && u.side === side);
}

export function chapterDef() {
  return CHAPTERS[G.chapter];
}

export function logLine(text, color = '#d8cdb4') {
  G.log.push({ text, color });
  if (G.log.length > 40) G.log.shift();
}

export function showBanner(text, sub, color = '#e8d9a8', dur = 1.5) {
  G.banner = { text, sub, color, t: 0, dur };
}

export function startChapter(index) {
  const def = CHAPTERS[index];
  G.chapter = index;
  G.map = def.map;
  G.turn = 1;
  G.phase = 'player';
  G.units = [];
  for (const [cls, name, x, y, mods] of def.players) {
    G.units.push(makeUnit(cls, name, 'player', x, y, mods));
  }
  for (const [cls, name, x, y, mods] of def.enemies) {
    G.units.push(makeUnit(cls, name, 'enemy', x, y, mods));
  }
  G.selected = null;
  G.movedUnit = null;
  G.moveTiles = new Map();
  G.attackTiles = new Set();
  G.forecast = null;
  G.menu = null;
  G.effects = [];
  G.floaters = [];
  G.queue = [];
  G.busy = false;
  const lord = G.units.find((u) => u.lord);
  G.cursor = { x: lord.x, y: lord.y };
  logLine(def.title, '#e8d9a8');
  logLine('Objective: ' + def.objective, '#a8c8e8');
}

export function resetCampaign() {
  G.rng = makeRng(G.seed);
  G.stats = { kills: 0, losses: 0, turns: 0 };
  G.log = [];
  startChapter(0);
}
