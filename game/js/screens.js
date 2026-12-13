// screens.js — title, chapter intro, victory, defeat and help overlays.
// The title paints a dusk vale: crags, a river, the banner on its hill.

import { G, W, H, chapterDef } from './state.js';
import { CHAPTERS } from './maps.js';
import { CLASSES } from './units.js';
import { panel, drawButton } from './render-hud.js';
import { drawUnitFigure } from './render-units.js';
import { tileHash } from './rng.js';

function drawValeBackdrop(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#2b2340');
  sky.addColorStop(0.45, '#7a4636');
  sky.addColorStop(0.72, '#c47a3e');
  sky.addColorStop(1, '#3a2b1a');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // Low ember sun.
  const sun = ctx.createRadialGradient(640, 430, 10, 640, 430, 240);
  sun.addColorStop(0, 'rgba(255,214,140,0.95)');
  sun.addColorStop(0.25, 'rgba(255,160,80,0.55)');
  sun.addColorStop(1, 'rgba(255,140,60,0)');
  ctx.fillStyle = sun;
  ctx.fillRect(300, 120, 680, 560);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(640, 430, 52, 0, Math.PI * 2);
  ctx.fill();
  // Crag silhouettes in three depths.
  const ridge = (base, hgt, color, salt) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 64) {
      const peak = base - tileHash(x / 64, salt, 3) * hgt;
      ctx.lineTo(x + 32, peak);
      ctx.lineTo(x + 64, base - tileHash(x / 64, salt, 4) * hgt * 0.4);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
  };
  ridge(520, 210, '#4a3a4a', 1);
  ridge(580, 150, '#372b36', 2);
  ridge(660, 90, '#241c22', 3);
  // Pine forest fringe.
  ctx.fillStyle = '#1a241c';
  for (let i = 0; i < 46; i++) {
    const x = tileHash(i, 7, 1) * W;
    const s = 0.7 + tileHash(i, 7, 2) * 0.9;
    const base = 668 + tileHash(i, 7, 3) * 40;
    ctx.beginPath();
    ctx.moveTo(x - 13 * s, base);
    ctx.lineTo(x, base - 52 * s);
    ctx.lineTo(x + 13 * s, base);
    ctx.closePath();
    ctx.fill();
  }
  // Drifting embers.
  for (let i = 0; i < 42; i++) {
    const speed = 12 + tileHash(i, 9, 1) * 22;
    const x = (tileHash(i, 9, 2) * W + G.time * speed) % W;
    const y = H - ((tileHash(i, 9, 3) * H + G.time * (16 + tileHash(i, 9, 4) * 26)) % H);
    ctx.fillStyle = `rgba(255,${150 + Math.floor(tileHash(i, 9, 5) * 70)},70,${0.35 + tileHash(i, 9, 6) * 0.5})`;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + tileHash(i, 9, 7) * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBannerStandard(ctx, cx, cy) {
  ctx.strokeStyle = '#2a1e12';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 92);
  ctx.lineTo(cx, cy - 78);
  ctx.stroke();
  const wave = Math.sin(G.time * 2.2) * 6;
  ctx.fillStyle = '#8a2f26';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 78);
  ctx.quadraticCurveTo(cx + 52, cy - 70 + wave, cx + 96, cy - 58 + wave);
  ctx.quadraticCurveTo(cx + 52, cy - 44 + wave, cx, cy - 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8d9a8';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('⚑', cx + 34, cy - 48 + wave * 0.5);
}

export function drawTitle(ctx) {
  drawValeBackdrop(ctx);
  drawBannerStandard(ctx, 232, 470);
  drawBannerStandard(ctx, 980, 486);

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,14,8,0.55)';
  ctx.font = 'bold 92px Georgia, serif';
  ctx.fillText('ASHEN BANNER', W / 2 + 3, 163);
  const grad = ctx.createLinearGradient(0, 80, 0, 170);
  grad.addColorStop(0, '#ffeec2');
  grad.addColorStop(0.6, '#e8c87a');
  grad.addColorStop(1, '#b8862e');
  ctx.fillStyle = grad;
  ctx.fillText('ASHEN BANNER', W / 2, 160);
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillStyle = '#f2e3c9';
  ctx.fillText('— Tactics of the Ember Vale —', W / 2, 204);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#e3d3ae';
  ctx.fillText(
    'Six friends. Three chapters. One hollow warlord. Grid tactics with terrain, counters and consequence.',
    W / 2, 238,
  );

  drawButton(ctx, W / 2 - 150, 272, 300, 56, 'start', '⚔  Begin Chapter I', {
    primary: true, fontSize: 21,
  });
  drawButton(ctx, W / 2 - 150, 340, 300, 48, 'help', 'How to Play  (H)', { fontSize: 18 });

  // The six banner classes parade along the foot.
  const roster = [
    ['knight', 'Ser Aldric'], ['cavalier', 'Brynna'], ['myrmidon', 'Kael'],
    ['archer', 'Sella'], ['mage', 'Odo'], ['cleric', 'Sister Wren'],
  ];
  panel(ctx, 190, 428, 900, 196, 'rgba(26,19,13,0.88)');
  ctx.fillStyle = '#c9a13b';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('THE BANNER COMPANY', W / 2, 456);
  roster.forEach(([cls, name], i) => {
    const cx = 280 + i * 145;
    const ghost = {
      cls, name, side: 'player', done: false, flash: 0,
      bobSeed: i * 1.7, lord: cls === 'knight', boss: false,
    };
    drawUnitFigure(ctx, ghost, cx, 528, 1.5);
    ctx.fillStyle = '#ffeec2';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(name, cx, 588);
    ctx.fillStyle = '#c8b088';
    ctx.font = '14px Georgia, serif';
    ctx.fillText(CLASSES[cls].name, cx, 608);
  });
  ctx.fillStyle = '#a8956f';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Mouse + keyboard · M mute · R restart chapter · seeded battles replay exactly', W / 2, 688);
}

export function drawIntro(ctx) {
  ctx.fillStyle = 'rgba(14,10,7,0.66)';
  ctx.fillRect(0, 0, W, H);
  const def = chapterDef();
  panel(ctx, 300, 168, 680, 384, 'rgba(36,27,18,0.97)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#c9a13b';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText(`— CHAPTER ${G.chapter + 1} OF ${CHAPTERS.length} —`, W / 2, 216);
  ctx.fillStyle = '#ffeec2';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(def.title.replace(/^Chapter [IVX]+ — /, ''), W / 2, 260);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d8cdb4';
  wrapText(ctx, def.intro, W / 2, 304, 560, 25);
  ctx.fillStyle = '#a8d8f0';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillText('Objective: ' + def.objective, W / 2, 440);
  ctx.fillStyle = '#f0a08a';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('If Ser Aldric falls, the chapter is lost.', W / 2, 466);
  drawButton(ctx, W / 2 - 140, 486, 280, 50, 'begin', 'To Battle  (Enter)', {
    primary: true, fontSize: 19,
  });
}

function wrapText(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, cx, yy);
      yy += lineHeight;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, cx, yy);
  return yy;
}

export function drawEndScreen(ctx, victory) {
  drawValeBackdrop(ctx);
  ctx.fillStyle = victory ? 'rgba(20,26,14,0.45)' : 'rgba(26,12,10,0.55)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 330, 150, 620, 420, 'rgba(32,24,16,0.96)');
  ctx.textAlign = 'center';
  ctx.font = '64px Georgia, serif';
  ctx.fillText(victory ? '⚑' : '☠', W / 2, 244);
  ctx.fillStyle = victory ? '#ffeec2' : '#f0a08a';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText(victory ? 'THE VALE IS FREE' : 'THE BANNER FALLS', W / 2, 306);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#d8cdb4';
  wrapText(
    ctx,
    victory
      ? 'Voss the Hollow is ended, the road is open, and the ashen banner ' +
        'flies over a vale that can finally bury its dead and plant again.'
      : 'Ser Aldric has fallen and the company scatters into the cinderwood. ' +
        'The Vale will need another banner — perhaps a wiser one.',
    W / 2, 346, 500, 25,
  );
  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#e8d9a8';
  ctx.fillText(
    `Foes felled ${G.stats.kills} · Allies lost ${G.stats.losses} · Turns taken ${G.stats.turns + G.turn}`,
    W / 2, 436,
  );
  drawButton(ctx, W / 2 - 160, 466, 320, 54, 'again', victory ? 'Play Again' : 'Try the Chapter Again', {
    primary: true, fontSize: 19,
  });
}

export function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(12,9,6,0.78)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, 250, 84, 780, 552, 'rgba(36,27,18,0.98)');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffeec2';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText('How to Play', W / 2, 132);
  const rows = [
    ['Select & move', 'Click a blue-ringed unit. Blue tiles are its movement, red tiles where it can strike after moving. Click a blue tile to move (path previews on hover).'],
    ['Attack', 'After moving, click a foe in range. The forecast shows damage, hit %, crit % and the counterattack before you commit. Faster units (Speed +4) strike twice.'],
    ['Terrain', 'Forest: +20 avoid, +1 def, cost 2. Hill: +15 avoid, +1 def, +10 hit from the crest. Village: +2 def and heals 4 HP each turn. Rivers and crags block movement.'],
    ['Classes', 'Knight wall · Cavalier flanker (move 7) · Myrmidon crit duelist · Archer range 2 only · Ember Mage pierces half armour · Cleric heals 12.'],
    ['Enemy phase', 'End Turn (E) hands over to the Hollow Company. They hunt the wounded, the cleric, and Ser Aldric — keep ranges in mind before you commit.'],
    ['Keys', 'Arrows/WASD cursor · Enter confirm · Esc cancel · E end turn · H help · M mute · R restart chapter.'],
  ];
  let y = 172;
  for (const [head, body] of rows) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#c9a13b';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText(head, 292, y);
    ctx.fillStyle = '#e3d3ae';
    ctx.font = '15.5px Georgia, serif';
    y = wrapTextLeft(ctx, body, 292, y + 23, 696, 21) + 30;
  }
  drawButton(ctx, W / 2 - 110, 578, 220, 44, 'close-help', 'Close  (H)', { primary: true });
}

function wrapTextLeft(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, yy);
      yy += lineHeight;
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}
