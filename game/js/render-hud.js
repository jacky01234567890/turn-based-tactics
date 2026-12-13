// render-hud.js — top bar, side panel (unit card, terrain, forecast,
// battle log), action menu, phase banner and clickable buttons.

import { G, PANEL_X, PANEL_W, W, H, chapterDef, living, unitAt } from './state.js';
import { classOf, rangeLabel } from './units.js';
import { terrainAt } from './terrain.js';
import { drawUnitFigure } from './render-units.js';
import { easeOut } from './rng.js';

export function panel(ctx, x, y, w, h, fill = 'rgba(34,26,18,0.94)') {
  ctx.fillStyle = fill;
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(216,194,122,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, w - 6, h - 6, 6);
  ctx.stroke();
}

export function drawButton(ctx, x, y, w, h, id, label, opts = {}) {
  const hover = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w &&
    G.mouse.y >= y && G.mouse.y <= y + h;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  if (opts.primary) {
    grad.addColorStop(0, hover ? '#a8542e' : '#8a4222');
    grad.addColorStop(1, hover ? '#7a3a1e' : '#63301a');
  } else {
    grad.addColorStop(0, hover ? '#54432c' : '#42331f');
    grad.addColorStop(1, hover ? '#3d2f1e' : '#2e2315');
  }
  ctx.fillStyle = opts.disabled ? '#2a2118' : grad;
  ctx.strokeStyle = opts.primary ? '#e8b36a' : '#8a6f45';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = opts.disabled ? '#7a6c55' : '#f2e3c9';
  ctx.font = `bold ${opts.fontSize || 17}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  if (!opts.disabled) G.buttons.push({ x, y, w, h, id });
}

export function drawTopBar(ctx) {
  const grad = ctx.createLinearGradient(0, 0, 0, 60);
  grad.addColorStop(0, '#3a2b1a');
  grad.addColorStop(1, '#241a10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = '#c9a13b';
  ctx.fillRect(0, 60, W, 2);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8d9a8';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText('⚑ ASHEN BANNER', 24, 27);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#c8b088';
  ctx.fillText(chapterDef().title, 24, 49);

  // Phase / turn medallion, centre.
  const player = G.phase === 'player';
  ctx.fillStyle = player ? '#274b73' : '#73271f';
  ctx.strokeStyle = '#d8c27a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(470, 9, 340, 44, 9);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffeec2';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(
    `${player ? '◆ PLAYER PHASE' : '◆ ENEMY PHASE'} · Turn ${G.turn}`,
    640, 38,
  );

  ctx.textAlign = 'left';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillStyle = '#a8d8f0';
  ctx.fillText(`Banner ${living('player').length}`, 838, 27);
  ctx.fillStyle = '#f0a08a';
  ctx.fillText(`Foes left ${living('enemy').length}`, 838, 49);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#c8b088';
  ctx.font = '14px Georgia, serif';
  ctx.fillText(G.muted ? 'M: sound off' : 'M: sound on', 1256, 27);
  ctx.fillText('Objective: ' + chapterDef().objective, 1256, 49);
}

function statRow(ctx, x, y, label, value, color = '#f2e3c9') {
  ctx.textAlign = 'left';
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#b8a67f';
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = color;
  ctx.fillText(String(value), x + 118, y);
}

export function drawUnitCard(ctx, unit, x, y, w) {
  panel(ctx, x, y, w, 168);
  const c = classOf(unit);
  // Portrait medallion with the figure itself.
  ctx.fillStyle = unit.side === 'player' ? '#1d3249' : '#491d1d';
  ctx.beginPath();
  ctx.arc(x + 52, y + 56, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d8c27a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + 52, y + 56, 38, 0, Math.PI * 2);
  ctx.clip();
  const ghost = { ...unit, done: false, flash: 0 };
  drawUnitFigure(ctx, ghost, x + 52, y + 62, 1.35);
  ctx.restore();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffeec2';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(unit.name + (unit.lord ? ' ★' : ''), x + 106, y + 36);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = unit.side === 'player' ? '#a8d8f0' : '#f0a08a';
  ctx.fillText(
    `${c.name} · ${unit.side === 'player' ? 'Banner' : 'Hollow Company'}` +
      (unit.done && unit.side === 'player' ? ' · acted ✓' : ''),
    x + 106, y + 59,
  );
  // HP bar.
  const bx = x + 106;
  const bw = w - 128;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(bx, y + 70, bw, 15);
  const frac = Math.max(0, unit.hp / unit.maxHp);
  ctx.fillStyle = frac > 0.5 ? '#6fce62' : frac > 0.25 ? '#e8c84a' : '#e8573a';
  ctx.fillRect(bx + 1, y + 71, (bw - 2) * frac, 13);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`HP ${unit.hp} / ${unit.maxHp}`, bx + bw / 2, y + 82);

  const sx = x + 18;
  const sy = y + 112;
  statRow(ctx, sx, sy, 'Move', unit.move);
  statRow(ctx, sx + 140, sy, 'Range', rangeLabel(unit));
  statRow(ctx, sx + 280, sy, 'Atk', unit.atk);
  statRow(ctx, sx, sy + 24, 'Def', unit.def);
  statRow(ctx, sx + 140, sy + 24, 'Hit', unit.hit + '%');
  statRow(ctx, sx + 280, sy + 24, 'Crit', unit.crit + '%');
  ctx.textAlign = 'left';
  ctx.font = 'italic 13.5px Georgia, serif';
  ctx.fillStyle = '#c8b088';
  ctx.fillText(c.blurb, x + 18, y + 158);
}

export function drawTerrainCard(ctx, x, y, w) {
  const t = terrainAt(G.map, G.cursor.x, G.cursor.y);
  panel(ctx, x, y, w, 74);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8d9a8';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(`⌖ ${t.name}`, x + 16, y + 26);
  ctx.textAlign = 'right';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillStyle = '#a8d8f0';
  const bits = [];
  if (t.avoid) bits.push(`Avoid +${t.avoid}`);
  if (t.defense) bits.push(`Def +${t.defense}`);
  if (t.moveCost > 90) bits.push('Impassable');
  else if (t.moveCost > 1) bits.push(`Move cost ${t.moveCost}`);
  ctx.fillText(bits.join(' · ') || 'No bonus', x + w - 16, y + 26);
  ctx.textAlign = 'left';
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#d8cdb4';
  ctx.fillText(t.blurb, x + 16, y + 50);
}

function forecastSide(ctx, x, y, unit, dmg, hit, crit, strikes, label) {
  ctx.textAlign = 'center';
  ctx.fillStyle = unit.side === 'player' ? '#a8d8f0' : '#f0a08a';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(unit.name, x, y);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#c8b088';
  ctx.fillText(`${classOf(unit).name} · HP ${unit.hp}`, x, y + 18);
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillStyle = '#ffeec2';
  ctx.fillText(strikes > 1 ? `${dmg} ×${strikes}` : String(dmg), x, y + 42);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#b8a67f';
  ctx.fillText(label, x, y + 58);
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = '#f2e3c9';
  ctx.fillText(`Hit ${hit}% · Crit ${crit}%`, x, y + 78);
}

export function drawForecast(ctx, x, y, w) {
  const f = G.forecast;
  panel(ctx, x, y, w, 196, 'rgba(44,30,20,0.97)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd24a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('⚔  COMBAT FORECAST  ⚔', x + w / 2, y + 28);
  forecastSide(ctx, x + 104, y + 56, f.attacker, f.dmg, f.hit, f.crit, f.strikes, 'damage');
  ctx.fillStyle = '#c9a13b';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('VS', x + w / 2, y + 92);
  if (f.canCounter) {
    forecastSide(ctx, x + w - 104, y + 56, f.defender, f.counterDmg, f.counterHit, f.counterCrit, f.counterStrikes, 'counter');
  } else {
    ctx.fillStyle = '#f0a08a';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(f.defender.name, x + w - 104, y + 56);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#c8b088';
    ctx.fillText(`${classOf(f.defender).name} · HP ${f.defender.hp}`, x + w - 104, y + 74);
    ctx.fillStyle = '#8fe3a8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText('No counter!', x + w - 104, y + 100);
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = '#b8a67f';
    ctx.fillText('out of their range', x + w - 104, y + 118);
  }
  if (f.lethal) {
    ctx.fillStyle = '#ff8a70';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('☠ Lethal blow if it lands', x + w / 2, y + 142);
  }
  if (G.phase === 'player' && !G.busy) {
    drawButton(ctx, x + 22, y + 150, 180, 36, 'strike', '⚔ Strike!', { primary: true });
    drawButton(ctx, x + w - 202, y + 150, 180, 36, 'cancel-forecast', 'Back');
  }
}

export function drawLog(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(26,20,14,0.92)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#c9a13b';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('BATTLE LOG', x + 14, y + 20);
  const maxLines = Math.max(1, Math.floor((h - 40) / 19));
  const lines = G.log.slice(-maxLines);
  ctx.font = '13.5px Georgia, serif';
  lines.forEach((line, i) => {
    ctx.fillStyle = line.color;
    const text = line.text.length > 58 ? line.text.slice(0, 57) + '…' : line.text;
    ctx.fillText(text, x + 14, y + 42 + i * 19);
  });
}

export function drawSidePanel(ctx) {
  const x = PANEL_X;
  let y = 76;
  const focus = G.forecast
    ? G.forecast.attacker
    : G.selected || unitAt(G.cursor.x, G.cursor.y);
  if (focus) {
    drawUnitCard(ctx, focus, x, y, PANEL_W);
    y += 178;
  } else {
    panel(ctx, x, y, PANEL_W, 168);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8d9a8';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText('The Ashen Banner', x + PANEL_W / 2, y + 44);
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#d8cdb4';
    const tips = [
      'Click a blue-ringed unit to move it.',
      'Blue tiles: movement · Red tiles: attack range.',
      'Forest & hills shelter defenders.',
      'Archers strike at range 2 — never adjacent.',
      'Sister Wren heals adjacent allies.',
      'If Ser Aldric falls, the banner falls.',
    ];
    tips.forEach((t, i) => ctx.fillText(t, x + PANEL_W / 2, y + 76 + i * 21));
    y += 178;
  }
  if (G.forecast) {
    drawForecast(ctx, x, y, PANEL_W);
    y += 206;
  } else {
    drawTerrainCard(ctx, x, y, PANEL_W);
    y += 84;
    drawLog(ctx, x, y, PANEL_W, 122);
    y += 132;
  }
  // Controls + End Turn along the panel foot.
  const by = H - 76;
  if (G.forecast) {
    drawLog(ctx, x, by - 118, PANEL_W, 108);
  }
  const canEnd = G.phase === 'player' && !G.busy && G.screen === 'battle';
  drawButton(ctx, x, by, 264, 52, 'end-turn', 'End Turn  (E)', {
    primary: true, disabled: !canEnd, fontSize: 19,
  });
  drawButton(ctx, x + 276, by, 156, 52, 'help', 'Help  (H)', { fontSize: 17 });
}

export function drawActionMenu(ctx) {
  if (!G.menu) return;
  const unit = G.menu.unit;
  const bx = 24 + unit.x * 56 + 58;
  const by = 76 + unit.y * 56 - 6;
  const w = 218;
  const h = G.menu.options.length * 40 + 16;
  const x = Math.min(bx, 800 - w);
  const y = Math.max(76, Math.min(by, 636 - h));
  panel(ctx, x, y, w, h, 'rgba(40,30,20,0.97)');
  G.menu.options.forEach((opt, i) => {
    const oy = y + 8 + i * 40;
    const active = i === G.menu.index;
    if (active) {
      ctx.fillStyle = 'rgba(201,161,59,0.3)';
      ctx.beginPath();
      ctx.roundRect(x + 6, oy, w - 12, 36, 6);
      ctx.fill();
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = active ? '#ffeec2' : '#d8cdb4';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText((active ? '▸ ' : '  ') + opt.label, x + 16, oy + 24);
    G.buttons.push({ x: x + 6, y: oy, w: w - 12, h: 36, id: 'menu:' + opt.id });
  });
}

export function drawBanner(ctx) {
  if (!G.banner) return;
  const b = G.banner;
  const f = b.t / b.dur;
  const slide = f < 0.18 ? easeOut(f / 0.18) : f > 0.82 ? 1 - (f - 0.82) / 0.18 : 1;
  const alpha = Math.max(0, Math.min(1, slide));
  ctx.save();
  ctx.globalAlpha = alpha;
  const w = 620;
  const x = (W - w) / 2;
  const y = 300 - (1 - slide) * 30;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, 'rgba(24,17,11,0)');
  grad.addColorStop(0.18, 'rgba(24,17,11,0.92)');
  grad.addColorStop(0.82, 'rgba(24,17,11,0.92)');
  grad.addColorStop(1, 'rgba(24,17,11,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, 104);
  ctx.fillStyle = '#c9a13b';
  ctx.fillRect(x + 90, y + 8, w - 180, 2);
  ctx.fillRect(x + 90, y + 94, w - 180, 2);
  ctx.textAlign = 'center';
  ctx.fillStyle = b.color;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText(b.text, W / 2, y + 56);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d8cdb4';
  ctx.fillText(b.sub, W / 2, y + 82);
  ctx.restore();
}

export function drawBottomHint(ctx) {
  ctx.textAlign = 'left';
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = '#a8956f';
  const hint = G.phase === 'enemy'
    ? 'Enemy phase — watch their ranges, plan your counter…'
    : G.forecast
      ? 'Review the forecast, then Strike — or go Back and reposition.'
      : G.movedUnit
        ? 'Click a red-ringed foe to attack, an ally to heal, or choose Wait.'
        : G.selected
          ? 'Click a blue tile to move. Red tiles are where this unit can strike.'
          : 'Select a unit · Arrows move cursor · Enter confirms · Esc cancels · E ends turn';
  ctx.fillText(hint, 24, 700);
}
