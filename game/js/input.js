// input.js — mouse and keyboard: tile clicks drive select → move →
// attack/heal/wait; buttons and menus share one hit-test list.

import { G, BOARD_X, BOARD_Y, TILE, tileKey, unitAt, inBounds, startChapter, resetCampaign } from './state.js';
import {
  selectUnit, deselect, animateMove, openActionMenu, attackTargets,
  healTargets, finishUnit, confirmAttack, confirmHeal, endPlayerPhase,
} from './actions.js';
import { makeForecast } from './combat.js';
import { sfx } from './audio.js';

function canvasPos(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function tileAtPos(pos) {
  const tx = Math.floor((pos.x - BOARD_X) / TILE);
  const ty = Math.floor((pos.y - BOARD_Y) / TILE);
  return inBounds(tx, ty) ? { x: tx, y: ty } : null;
}

function handleButton(id) {
  sfx.unlock();
  if (id === 'start') {
    resetCampaign();
    G.screen = 'intro';
    sfx.confirm();
  } else if (id === 'begin') {
    G.screen = 'battle';
    sfx.playerPhase();
  } else if (id === 'again') {
    if (G.screen === 'defeat') {
      startChapter(G.chapter);
      G.screen = 'intro';
    } else {
      resetCampaign();
      G.screen = 'intro';
    }
    sfx.confirm();
  } else if (id === 'help') {
    G.showHelp = true;
    sfx.select();
  } else if (id === 'close-help') {
    G.showHelp = false;
    sfx.cancel();
  } else if (id === 'end-turn') {
    endPlayerPhase();
  } else if (id === 'strike' && G.forecast) {
    confirmAttack(G.forecast.attacker, G.forecast.defender);
  } else if (id === 'cancel-forecast') {
    G.forecast = null;
    sfx.cancel();
  } else if (id.startsWith('menu:')) {
    chooseMenuOption(id.slice(5));
  }
}

function chooseMenuOption(id) {
  if (!G.menu) return;
  const unit = G.menu.unit;
  if (id === 'wait') {
    G.menu = null;
    sfx.confirm();
    finishUnit(unit);
  } else if (id === 'attack') {
    G.menu = null;
    G.message = 'Choose a foe in the red tiles.';
    sfx.select();
  } else if (id === 'heal') {
    const targets = healTargets(unit);
    if (targets.length === 1) {
      confirmHeal(unit, targets[0]);
    } else {
      G.menu = null;
      G.message = 'Click a wounded ally to heal.';
      sfx.select();
    }
  }
}

function handleTileClick(tile) {
  G.cursor = { ...tile };
  if (G.phase !== 'player' || G.busy || G.queue.length) return;
  const clicked = unitAt(tile.x, tile.y);

  // Forecast open: board clicks cancel back to choosing a target.
  if (G.forecast) {
    if (clicked === G.forecast.defender) {
      confirmAttack(G.forecast.attacker, G.forecast.defender);
    } else {
      G.forecast = null;
      sfx.cancel();
    }
    return;
  }

  // A unit has moved and must act.
  if (G.movedUnit) {
    const unit = G.movedUnit;
    if (clicked && clicked.side === 'enemy' && attackTargets(unit).includes(clicked)) {
      G.menu = null;
      G.forecast = makeForecast(unit, clicked);
      sfx.select();
      return;
    }
    if (clicked && unit.heal && healTargets(unit).includes(clicked)) {
      confirmHeal(unit, clicked);
      return;
    }
    if (clicked === unit) {
      if (!G.menu) openActionMenu(unit);
      return;
    }
    sfx.cancel();
    return;
  }

  // Fresh selection / movement.
  if (clicked && clicked.side === 'player' && !clicked.done) {
    if (G.selected === clicked) {
      // Clicking the selected unit again: stay put and act from here.
      openActionMenu(clicked);
    } else {
      selectUnit(clicked);
    }
    return;
  }
  if (G.selected && G.moveTiles.has(tileKey(tile.x, tile.y))) {
    const unit = G.selected;
    const entry = G.moveTiles.get(tileKey(tile.x, tile.y));
    G.moveTiles = new Map();
    G.attackTiles = new Set();
    animateMove(unit, entry.path, () => openActionMenu(unit));
    return;
  }
  if (clicked && clicked.side === 'enemy') {
    // Inspect an enemy: show its threat range.
    selectUnit(clicked);
    return;
  }
  deselect();
}

export function attachInput(canvas) {
  canvas.addEventListener('mousemove', (event) => {
    const pos = canvasPos(canvas, event);
    G.mouse = pos;
    const tile = tileAtPos(pos);
    G.hover = tile;
    if (tile && G.screen === 'battle' && !G.busy) G.cursor = { ...tile };
  });

  canvas.addEventListener('click', (event) => {
    sfx.unlock();
    const pos = canvasPos(canvas, event);
    for (const b of G.buttons) {
      if (pos.x >= b.x && pos.x <= b.x + b.w && pos.y >= b.y && pos.y <= b.y + b.h) {
        handleButton(b.id);
        return;
      }
    }
    if (G.showHelp) return;
    if (G.screen !== 'battle') return;
    const tile = tileAtPos(pos);
    if (tile) handleTileClick(tile);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    sfx.unlock();
    if (key === 'm') { G.muted = !G.muted; return; }
    if (key === 'h') { G.showHelp = !G.showHelp; return; }
    if (G.showHelp) {
      if (key === 'escape') G.showHelp = false;
      return;
    }
    if (G.screen === 'title' && (key === 'enter' || key === ' ')) {
      handleButton('start');
      return;
    }
    if (G.screen === 'intro' && (key === 'enter' || key === ' ')) {
      handleButton('begin');
      return;
    }
    if ((G.screen === 'victory' || G.screen === 'defeat') && key === 'enter') {
      handleButton('again');
      return;
    }
    if (G.screen !== 'battle') return;
    if (key === 'r') {
      startChapter(G.chapter);
      G.screen = 'intro';
      return;
    }
    if (key === 'e') { endPlayerPhase(); return; }
    if (key === 'escape') {
      if (G.forecast) G.forecast = null;
      else if (G.movedUnit) finishUnit(G.movedUnit);
      else deselect();
      sfx.cancel();
      return;
    }
    const dirs = {
      arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1],
      arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0],
    };
    if (dirs[key]) {
      if (G.menu) {
        const delta = dirs[key][1] || dirs[key][0];
        const n = G.menu.options.length;
        G.menu.index = (G.menu.index + delta + n) % n;
        sfx.select();
      } else {
        G.cursor.x = Math.max(0, Math.min(13, G.cursor.x + dirs[key][0]));
        G.cursor.y = Math.max(0, Math.min(9, G.cursor.y + dirs[key][1]));
      }
      event.preventDefault();
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (G.menu) chooseMenuOption(G.menu.options[G.menu.index].id);
      else if (G.forecast) confirmAttack(G.forecast.attacker, G.forecast.defender);
      else handleTileClick({ ...G.cursor });
      event.preventDefault();
    }
    if (key === 'tab') {
      // Cycle to the next un-acted banner unit.
      const ready = G.units.filter((u) => u.alive && u.side === 'player' && !u.done);
      if (ready.length && G.phase === 'player' && !G.movedUnit) {
        const idx = ready.indexOf(G.selected);
        selectUnit(ready[(idx + 1) % ready.length]);
      }
      event.preventDefault();
    }
  });
}
