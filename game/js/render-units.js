// render-units.js — chibi banner figures drawn from primitives:
// distinct silhouettes per class (helm, hood, pointy hat, crown…),
// side rings, HP bars, class glyph badges, done-state greying.

import { G, BOARD_X, BOARD_Y, TILE } from './state.js';
import { classOf } from './units.js';

function drawWeapon(ctx, kind, cx, cy, flip, trim) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flip, 1);
  ctx.lineCap = 'round';
  if (kind === 'sword' || kind === 'katana') {
    ctx.strokeStyle = '#d9dee6';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.lineTo(21, -13);
    ctx.stroke();
    ctx.strokeStyle = '#6e5326';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(7, 5);
    ctx.lineTo(11, 1);
    ctx.stroke();
  } else if (kind === 'lance') {
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(8, 10);
    ctx.lineTo(19, -18);
    ctx.stroke();
    ctx.fillStyle = '#d9dee6';
    ctx.beginPath();
    ctx.moveTo(19, -22);
    ctx.lineTo(22.5, -15);
    ctx.lineTo(16.5, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.beginPath();
    ctx.moveTo(18, -13);
    ctx.lineTo(25, -9);
    ctx.lineTo(17, -8);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'axe') {
    ctx.strokeStyle = '#7a5a36';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(9, 9);
    ctx.lineTo(17, -9);
    ctx.stroke();
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath();
    ctx.moveTo(15, -13);
    ctx.quadraticCurveTo(25, -9, 22, 1);
    ctx.quadraticCurveTo(18, -3, 15, -3);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'bow') {
    ctx.strokeStyle = '#7a5a36';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(11, -2, 13, -1.25, 1.25);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,238,228,0.9)';
    ctx.lineWidth = 1.2;
    const ax = 11 + Math.cos(1.25) * 13;
    const ay = Math.sin(1.25) * 13;
    ctx.beginPath();
    ctx.moveTo(ax, -2 - ay);
    ctx.lineTo(ax, -2 + ay);
    ctx.stroke();
    ctx.strokeStyle = '#e8dcc0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(6, -2);
    ctx.lineTo(20, -2);
    ctx.stroke();
  } else if (kind === 'tome') {
    ctx.fillStyle = '#7a3b2e';
    ctx.fillRect(8, -4, 11, 14);
    ctx.fillStyle = '#f2e3c9';
    ctx.fillRect(10, -2, 7, 10);
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(13.5, 3, 2.6, 0, Math.PI * 2);
    ctx.fill();
    // Drifting ember motes.
    ctx.fillStyle = 'rgba(255,179,71,0.85)';
    for (let i = 0; i < 3; i++) {
      const a = G.time * 2.4 + i * 2.1;
      ctx.beginPath();
      ctx.arc(13 + Math.cos(a) * 7, -4 + Math.sin(a) * 5, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'staff') {
    ctx.strokeStyle = '#8a6a42';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, 13);
    ctx.lineTo(15, -14);
    ctx.stroke();
    ctx.fillStyle = '#8fe3a8';
    ctx.beginPath();
    ctx.arc(15.5, -17, 4.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(143,227,168,0.7)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(15.5, -17, 7 + Math.sin(G.time * 3) * 1.4, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHat(ctx, kind, cx, cy, color, trim) {
  if (kind === 'helm') {
    ctx.fillStyle = '#aeb8c4';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 10.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 10.5, cy - 2, 21, 3.4);
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 1.6, cy - 13, 3.2, 5);
  } else if (kind === 'plume') {
    ctx.fillStyle = '#aeb8c4';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 10.5, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = trim;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 11);
    ctx.quadraticCurveTo(cx - 9, cy - 17, cx - 13, cy - 8);
    ctx.stroke();
  } else if (kind === 'band') {
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 10, cy - 9, 20, 5);
    ctx.beginPath();
    ctx.moveTo(cx + 9, cy - 7);
    ctx.lineTo(cx + 16, cy - 2);
    ctx.lineTo(cx + 9, cy - 2);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'hood') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 12.5, Math.PI, Math.PI * 2);
    ctx.lineTo(cx + 12.5, cy + 11);
    ctx.lineTo(cx + 8.5, cy + 11);
    ctx.lineTo(cx + 8.5, cy - 3);
    ctx.lineTo(cx - 8.5, cy - 3);
    ctx.lineTo(cx - 8.5, cy + 11);
    ctx.lineTo(cx - 12.5, cy + 11);
    ctx.closePath();
    ctx.fill();
  } else if (kind === 'point') {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 6);
    ctx.lineTo(cx + 13, cy - 6);
    ctx.lineTo(cx + 3, cy - 27);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 13, cy - 8.5, 26, 3.4);
    ctx.beginPath();
    ctx.arc(cx + 3, cy - 27, 2.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'veil') {
    ctx.fillStyle = '#f4efe2';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 11.5, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(cx - 11.5, cy - 2, 4.5, 13);
    ctx.fillRect(cx + 7, cy - 2, 4.5, 13);
    ctx.fillStyle = trim;
    ctx.fillRect(cx - 11.5, cy - 4.5, 23, 3);
  } else if (kind === 'crown') {
    ctx.fillStyle = '#3a3542';
    ctx.beginPath();
    ctx.arc(cx, cy - 1, 11, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#c9a13b';
    ctx.beginPath();
    const base = cy - 10;
    ctx.moveTo(cx - 10, base + 4);
    for (let i = 0; i < 4; i++) {
      ctx.lineTo(cx - 10 + i * 6.6 + 3.3, base - 4);
      ctx.lineTo(cx - 10 + (i + 1) * 6.6, base + 4);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c23b2e';
    ctx.beginPath();
    ctx.arc(cx, base + 1, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawUnitFigure(ctx, unit, cx, cy, scale = 1) {
  const c = classOf(unit);
  const flip = unit.side === 'player' ? 1 : -1;
  const bob = Math.sin(G.time * 3 + unit.bobSeed) * 1.6;
  ctx.save();
  ctx.translate(cx, cy + bob * scale);
  ctx.scale(scale, scale);
  if (unit.done && unit.side === 'player') ctx.globalAlpha = 0.55;

  // Cloak / body: a tapered robe with a class-colour chest plate.
  ctx.fillStyle = c.color;
  ctx.beginPath();
  ctx.moveTo(-11, 20);
  ctx.quadraticCurveTo(-12, 2, -7, -4);
  ctx.lineTo(7, -4);
  ctx.quadraticCurveTo(12, 2, 11, 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath();
  ctx.moveTo(-7, -4);
  ctx.lineTo(7, -4);
  ctx.lineTo(5, 8);
  ctx.lineTo(-5, 8);
  ctx.closePath();
  ctx.fill();
  // Belt and trim sash.
  ctx.fillStyle = c.trim;
  ctx.fillRect(-9.5, 9, 19, 3.2);
  ctx.fillRect(-1.8, -4, 3.6, 13);
  // Shield on the off-hand for heavy classes.
  if (unit.cls === 'knight' || unit.cls === 'spearman' || unit.boss) {
    ctx.fillStyle = '#8d97a5';
    ctx.beginPath();
    ctx.moveTo(-16, -2);
    ctx.lineTo(-7, -2);
    ctx.lineTo(-7, 9);
    ctx.quadraticCurveTo(-11.5, 16, -16, 9);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.trim;
    ctx.beginPath();
    ctx.arc(-11.5, 4, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // Horse hint for the cavalier: a mount silhouette beneath.
  if (unit.cls === 'cavalier') {
    ctx.fillStyle = '#5a4632';
    ctx.beginPath();
    ctx.ellipse(0, 19, 17, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(12 * flip, 16);
    ctx.lineTo(20 * flip, 6);
    ctx.lineTo(24 * flip, 10);
    ctx.lineTo(17 * flip, 19);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3c2d1e';
    ctx.fillRect(-14, 23, 3.4, 7);
    ctx.fillRect(10, 23, 3.4, 7);
  }
  // Head.
  ctx.fillStyle = '#f0c8a0';
  ctx.beginPath();
  ctx.arc(0, -9, 9.5, 0, Math.PI * 2);
  ctx.fill();
  // Eyes look toward the foe.
  ctx.fillStyle = '#2a2118';
  ctx.beginPath();
  ctx.arc(3.4 * flip, -9, 1.5, 0, Math.PI * 2);
  ctx.arc(-2.6 * flip, -9, 1.5, 0, Math.PI * 2);
  ctx.fill();
  drawHat(ctx, c.hat, 0, -9, c.color, c.trim);
  drawWeapon(ctx, c.weapon, 0, 2, flip, c.trim);

  if (unit.flash > 0) {
    ctx.globalAlpha = Math.min(0.75, unit.flash * 2);
    ctx.fillStyle = '#ff5040';
    ctx.beginPath();
    ctx.arc(0, 2, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

export function drawUnits(ctx) {
  const sorted = [...G.units].filter((u) => u.alive).sort((a, b) => a.py - b.py);
  for (const unit of sorted) {
    const cx = BOARD_X + (unit.px + 0.5 + unit.lungeX) * TILE;
    const cy = BOARD_Y + (unit.py + 0.5 + unit.lungeY) * TILE;
    // Side ring on the ground.
    ctx.strokeStyle = unit.side === 'player' ? 'rgba(90,170,255,0.95)' : 'rgba(255,96,80,0.95)';
    ctx.lineWidth = unit.boss || unit.lord ? 3.4 : 2.6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 21, 19, 7.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 21, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    if (G.selected === unit) {
      const pulse = 0.5 + Math.sin(G.time * 6) * 0.3;
      ctx.strokeStyle = `rgba(255,226,130,${pulse + 0.3})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 21, 24, 9.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawUnitFigure(ctx, unit, cx, cy - 4, unit.boss ? 1.14 : 1);

    // HP bar with numeric readout.
    const bw = 40;
    const bx = cx - bw / 2;
    const by = cy + 25;
    ctx.fillStyle = 'rgba(16,12,8,0.82)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, 8);
    const frac = Math.max(0, unit.hp / unit.maxHp);
    ctx.fillStyle = frac > 0.5 ? '#6fce62' : frac > 0.25 ? '#e8c84a' : '#e8573a';
    ctx.fillRect(bx, by, bw * frac, 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(unit.hp), cx, by + 6.5);

    // Class glyph badge, top-left of the tile.
    const c = classOf(unit);
    const gx = BOARD_X + unit.px * TILE + 10;
    const gy = BOARD_Y + unit.py * TILE + 10;
    ctx.fillStyle = unit.side === 'player' ? '#274b73' : '#73271f';
    ctx.beginPath();
    ctx.arc(gx, gy, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,0.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffeec2';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.fillText(c.glyph, gx, gy + 4);
    if (unit.lord) {
      ctx.fillStyle = '#ffd24a';
      ctx.font = '13px Georgia, serif';
      ctx.fillText('★', gx + 15, gy + 4);
    }
    if (unit.done && unit.side === 'player') {
      ctx.fillStyle = 'rgba(230,230,230,0.9)';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.fillText('✓', gx + 30, gy + 4);
    }
  }
}

export function drawEffects(ctx) {
  for (const e of G.effects) {
    const x = BOARD_X + e.x * TILE;
    const y = BOARD_Y + e.y * TILE;
    const f = e.t / e.dur;
    if (e.kind === 'particle' || e.kind === 'ember') {
      ctx.globalAlpha = 1 - f;
      ctx.fillStyle = e.color;
      ctx.beginPath();
      ctx.arc(x, y, e.size * (1 - f * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'slash') {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(e.angle);
      ctx.globalAlpha = 1 - f;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 4.5 * (1 - f) + 1;
      ctx.beginPath();
      ctx.arc(0, 0, 24, -0.9 + f * 1.4, 0.5 + f * 1.4);
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'ring') {
      ctx.globalAlpha = (1 - f) * 0.9;
      ctx.strokeStyle = e.color;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(x, y + 12, 10 + f * 30, 4 + f * 12, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }
  for (const fl of G.floaters) {
    const x = BOARD_X + fl.x * TILE;
    const y = BOARD_Y + fl.y * TILE;
    const f = fl.t / fl.dur;
    ctx.globalAlpha = f < 0.75 ? 1 : 1 - (f - 0.75) / 0.25;
    ctx.font = `bold ${fl.size}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(20,14,8,0.9)';
    ctx.strokeText(fl.text, x, y);
    ctx.fillStyle = fl.color;
    ctx.fillText(fl.text, x, y);
    ctx.globalAlpha = 1;
  }
}
