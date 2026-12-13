// render-board.js — procedural terrain painting and range overlays.
// Every tile is drawn from seeded decoration: grass, pines, crags,
// animated river water, village roofs. No image assets anywhere.

import { G, BOARD_X, BOARD_Y, TILE, tileKey } from './state.js';
import { COLS, ROWS } from './maps.js';
import { terrainAt } from './terrain.js';
import { tileHash } from './rng.js';

export function tileToPx(tx, ty) {
  return { x: BOARD_X + tx * TILE, y: BOARD_Y + ty * TILE };
}

function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

function drawPlain(ctx, x, y, tx, ty) {
  const v = tileHash(tx, ty, 1);
  ctx.fillStyle = shade('#7d9a52', 0.92 + v * 0.16);
  ctx.fillRect(x, y, TILE, TILE);
  // Ash-grass tufts.
  ctx.strokeStyle = 'rgba(52,74,34,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 7; i++) {
    const gx = x + 6 + tileHash(tx, ty, 10 + i) * (TILE - 12);
    const gy = y + 8 + tileHash(tx, ty, 30 + i) * (TILE - 14);
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 2, gy - 5);
    ctx.moveTo(gx + 2, gy);
    ctx.lineTo(gx + 3, gy - 6);
    ctx.stroke();
  }
  // Pale ash patches — the Vale burned once.
  if (v > 0.72) {
    ctx.fillStyle = 'rgba(214,205,182,0.35)';
    ctx.beginPath();
    ctx.ellipse(x + TILE * 0.5, y + TILE * 0.62, 13, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRoad(ctx, x, y, tx, ty) {
  drawPlain(ctx, x, y, tx, ty);
  ctx.fillStyle = '#b39a72';
  ctx.fillRect(x + 7, y, TILE - 14, TILE);
  ctx.fillStyle = 'rgba(90,70,45,0.5)';
  for (let i = 0; i < 5; i++) {
    const sx = x + 12 + tileHash(tx, ty, 50 + i) * (TILE - 24);
    const sy = y + 5 + tileHash(tx, ty, 60 + i) * (TILE - 10);
    ctx.beginPath();
    ctx.ellipse(sx, sy, 4.5, 3, tileHash(tx, ty, i), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(80,62,38,0.65)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 8, y + TILE);
  ctx.moveTo(x + TILE - 8, y); ctx.lineTo(x + TILE - 8, y + TILE);
  ctx.stroke();
}

function drawPine(ctx, cx, cy, s, dark) {
  ctx.fillStyle = '#4a3421';
  ctx.fillRect(cx - 1.6 * s, cy, 3.2 * s, 6 * s);
  const greens = dark ? ['#23402a', '#2c5234', '#38663f'] : ['#2c5234', '#38663f', '#47804e'];
  for (let i = 0; i < 3; i++) {
    const w = (15 - i * 3.6) * s;
    const top = cy - (8 + i * 8) * s;
    ctx.fillStyle = greens[i];
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, cy - i * 7 * s);
    ctx.lineTo(cx + w / 2, cy - i * 7 * s);
    ctx.lineTo(cx, top - 6 * s);
    ctx.closePath();
    ctx.fill();
  }
}

function drawForest(ctx, x, y, tx, ty) {
  const v = tileHash(tx, ty, 2);
  ctx.fillStyle = shade('#5d7f42', 0.92 + v * 0.14);
  ctx.fillRect(x, y, TILE, TILE);
  ctx.fillStyle = 'rgba(30,48,26,0.35)';
  ctx.beginPath();
  ctx.ellipse(x + TILE / 2, y + TILE * 0.78, 22, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  drawPine(ctx, x + 15, y + 34, 1.05, true);
  drawPine(ctx, x + 40, y + 30, 0.9, false);
  drawPine(ctx, x + 27, y + 46, 1.2, false);
}

function drawHill(ctx, x, y, tx, ty) {
  drawPlain(ctx, x, y, tx, ty);
  ctx.fillStyle = '#9a8a5e';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + TILE - 6);
  ctx.quadraticCurveTo(x + TILE / 2, y + 2, x + TILE - 4, y + TILE - 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b3a06e';
  ctx.beginPath();
  ctx.moveTo(x + 14, y + TILE - 8);
  ctx.quadraticCurveTo(x + TILE / 2, y + 10, x + TILE - 16, y + TILE - 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,76,44,0.7)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 3; i++) {
    const yy = y + 24 + i * 9;
    ctx.beginPath();
    ctx.moveTo(x + 16 + i * 2, yy);
    ctx.quadraticCurveTo(x + TILE / 2, yy - 7, x + TILE - 16 - i * 2, yy);
    ctx.stroke();
  }
  // A tiny watch-banner on the crest.
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + TILE / 2, y + 22);
  ctx.lineTo(x + TILE / 2, y + 8);
  ctx.stroke();
  ctx.fillStyle = '#c23b2e';
  ctx.beginPath();
  ctx.moveTo(x + TILE / 2, y + 8);
  ctx.lineTo(x + TILE / 2 + 11, y + 11);
  ctx.lineTo(x + TILE / 2, y + 14);
  ctx.closePath();
  ctx.fill();
}

function drawWater(ctx, x, y, tx, ty) {
  const grad = ctx.createLinearGradient(x, y, x, y + TILE);
  grad.addColorStop(0, '#2e6b8f');
  grad.addColorStop(1, '#1f4d6e');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, TILE, TILE);
  ctx.strokeStyle = 'rgba(190,225,245,0.55)';
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    const wy = y + 12 + i * 16 + Math.sin(G.time * 1.6 + tx * 1.3 + i * 2.1) * 2;
    const off = tileHash(tx, ty, 70 + i) * 14;
    ctx.beginPath();
    ctx.moveTo(x + 6 + off, wy);
    ctx.quadraticCurveTo(x + 16 + off, wy - 4, x + 26 + off, wy);
    ctx.quadraticCurveTo(x + 36 + off, wy + 4, x + 46 + off > x + TILE - 4 ? x + TILE - 5 : x + 46 + off, wy);
    ctx.stroke();
  }
}

function drawBridge(ctx, x, y, tx, ty) {
  drawWater(ctx, x, y, tx, ty);
  ctx.fillStyle = '#9c8a6e';
  ctx.fillRect(x, y + 9, TILE, TILE - 18);
  ctx.fillStyle = '#b3a07c';
  ctx.fillRect(x, y + 13, TILE, TILE - 26);
  ctx.strokeStyle = 'rgba(80,64,40,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 10, TILE - 2, TILE - 20);
  ctx.beginPath();
  for (let i = 1; i < 4; i++) {
    ctx.moveTo(x + i * (TILE / 4), y + 10);
    ctx.lineTo(x + i * (TILE / 4), y + TILE - 10);
  }
  ctx.stroke();
  ctx.fillStyle = '#6e5a3e';
  ctx.fillRect(x, y + 6, TILE, 5);
  ctx.fillRect(x, y + TILE - 11, TILE, 5);
}

function drawVillage(ctx, x, y, tx, ty) {
  drawPlain(ctx, x, y, tx, ty);
  // Two cottages with ember-orange roofs.
  const house = (hx, hy, s) => {
    ctx.fillStyle = '#e3d3ae';
    ctx.fillRect(hx, hy, 20 * s, 14 * s);
    ctx.fillStyle = '#a8542e';
    ctx.beginPath();
    ctx.moveTo(hx - 3 * s, hy + 1 * s);
    ctx.lineTo(hx + 10 * s, hy - 9 * s);
    ctx.lineTo(hx + 23 * s, hy + 1 * s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a4030';
    ctx.fillRect(hx + 8 * s, hy + 6 * s, 5 * s, 8 * s);
    ctx.fillStyle = '#ffd98a';
    ctx.fillRect(hx + 2.5 * s, hy + 4 * s, 4 * s, 4 * s);
  };
  house(x + 6, y + 20, 1);
  house(x + 30, y + 34, 0.8);
}

function drawMountain(ctx, x, y, tx, ty) {
  ctx.fillStyle = '#6b6259';
  ctx.fillRect(x, y, TILE, TILE);
  const peak = (cx, base, h, w, tone) => {
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.moveTo(cx - w / 2, base);
    ctx.lineTo(cx, base - h);
    ctx.lineTo(cx + w / 2, base);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(240,238,232,0.9)';
    ctx.beginPath();
    ctx.moveTo(cx - w * 0.16, base - h * 0.72);
    ctx.lineTo(cx, base - h);
    ctx.lineTo(cx + w * 0.16, base - h * 0.72);
    ctx.lineTo(cx + w * 0.05, base - h * 0.64);
    ctx.lineTo(cx - w * 0.05, base - h * 0.68);
    ctx.closePath();
    ctx.fill();
  };
  peak(x + 18, y + TILE - 4, 40, 34, '#7d7468');
  peak(x + 38, y + TILE - 3, 48, 38, '#5d564e');
}

const PAINTERS = {
  plain: drawPlain, road: drawRoad, forest: drawForest, hill: drawHill,
  water: drawWater, bridge: drawBridge, village: drawVillage, mountain: drawMountain,
};

export function drawBoard(ctx) {
  // Frame and drop shadow.
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#241a10';
  ctx.fillRect(BOARD_X - 5, BOARD_Y - 5, COLS * TILE + 10, ROWS * TILE + 10);
  ctx.restore();

  for (let ty = 0; ty < ROWS; ty++) {
    for (let tx = 0; tx < COLS; tx++) {
      const { x, y } = tileToPx(tx, ty);
      const t = terrainAt(G.map, tx, ty);
      PAINTERS[t.key](ctx, x, y, tx, ty);
    }
  }

  // Range overlays: translucent so the board stays readable.
  if (G.selected) {
    for (const key of G.attackTiles) {
      const [tx, ty] = key.split(',').map(Number);
      if (G.moveTiles.has(key)) continue;
      const { x, y } = tileToPx(tx, ty);
      ctx.fillStyle = 'rgba(224,58,40,0.46)';
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = 'rgba(255,140,110,0.55)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
    }
    for (const key of G.moveTiles.keys()) {
      const [tx, ty] = key.split(',').map(Number);
      const { x, y } = tileToPx(tx, ty);
      ctx.fillStyle = 'rgba(52,132,255,0.52)';
      ctx.fillRect(x + 1, y + 1, TILE - 2, TILE - 2);
      ctx.strokeStyle = 'rgba(150,200,255,0.5)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
    }
  }

  // Grid lines.
  ctx.strokeStyle = 'rgba(30,24,16,0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= COLS; i++) {
    ctx.moveTo(BOARD_X + i * TILE + 0.5, BOARD_Y);
    ctx.lineTo(BOARD_X + i * TILE + 0.5, BOARD_Y + ROWS * TILE);
  }
  for (let i = 0; i <= ROWS; i++) {
    ctx.moveTo(BOARD_X, BOARD_Y + i * TILE + 0.5);
    ctx.lineTo(BOARD_X + COLS * TILE, BOARD_Y + i * TILE + 0.5);
  }
  ctx.stroke();

  drawPathPreview(ctx);
  drawCursor(ctx);
}

function drawPathPreview(ctx) {
  if (!G.selected || G.movedUnit || !G.hover) return;
  const entry = G.moveTiles.get(tileKey(G.hover.x, G.hover.y));
  if (!entry || entry.path.length < 2) return;
  ctx.strokeStyle = 'rgba(255,244,200,0.95)';
  ctx.fillStyle = 'rgba(255,244,200,0.95)';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  entry.path.forEach((p, i) => {
    const cx = BOARD_X + p.x * TILE + TILE / 2;
    const cy = BOARD_Y + p.y * TILE + TILE / 2;
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  ctx.stroke();
  ctx.setLineDash([]);
  const last = entry.path[entry.path.length - 1];
  ctx.beginPath();
  ctx.arc(BOARD_X + last.x * TILE + TILE / 2, BOARD_Y + last.y * TILE + TILE / 2, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawCursor(ctx) {
  if (G.screen !== 'battle') return;
  const { x, y } = tileToPx(G.cursor.x, G.cursor.y);
  const pulse = 0.65 + Math.sin(G.time * 5) * 0.3;
  ctx.strokeStyle = `rgba(255,226,130,${pulse})`;
  ctx.lineWidth = 3;
  const c = 13;
  const corners = [
    [x + 2, y + 2, 1, 1], [x + TILE - 2, y + 2, -1, 1],
    [x + 2, y + TILE - 2, 1, -1], [x + TILE - 2, y + TILE - 2, -1, -1],
  ];
  ctx.beginPath();
  for (const [cx, cy, sx, sy] of corners) {
    ctx.moveTo(cx + sx * c, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * c);
  }
  ctx.stroke();
}
