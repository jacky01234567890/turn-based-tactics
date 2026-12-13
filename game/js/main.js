// main.js — Ashen Banner: Tactics of the Ember Vale.
// Boot, the frame loop, animation-queue processing and screen routing.
// A complete turn-based tactics game: three chapters, six banner
// classes, terrain that matters, forecasts, counters, enemy AI.

import { G, W, H, resetCampaign } from './state.js';
import { drawBoard } from './render-board.js';
import { drawUnits, drawEffects } from './render-units.js';
import {
  drawTopBar, drawSidePanel, drawActionMenu, drawBanner, drawBottomHint,
} from './render-hud.js';
import { drawTitle, drawIntro, drawEndScreen, drawHelp } from './screens.js';
import { attachInput } from './input.js';
import { applyStaging } from './staging.js';
import { updateEffects, spawnEmber } from './effects.js';
import { COLS, ROWS } from './maps.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = Math.floor(W * scale) + 'px';
  canvas.style.height = Math.floor(H * scale) + 'px';
}
window.addEventListener('resize', fitCanvas);
fitCanvas();
attachInput(canvas);

resetCampaign();
G.screen = 'title';
applyStaging();

// Exposed for smoke tests and curious players in the console.
window.AshenBanner = { G };

let last = performance.now();
let emberTimer = 0;

function processQueue(dt) {
  G.busy = G.queue.length > 0;
  if (!G.queue.length) return;
  const step = G.queue[0];
  step.elapsed = (step.elapsed || 0) + dt;
  if (step.tick) step.tick(Math.min(1, step.elapsed / step.dur));
  if (step.elapsed >= step.dur) {
    G.queue.shift();
    if (step.run) step.run();
    G.busy = G.queue.length > 0;
  }
}

function update(dt) {
  G.time += dt;
  processQueue(dt);
  updateEffects(dt);
  if (G.banner) {
    G.banner.t += dt;
    if (G.banner.t >= G.banner.dur) G.banner = null;
  }
  G.shake = Math.max(0, G.shake - dt * 1.4);
  for (const u of G.units) {
    u.flash = Math.max(0, u.flash - dt);
    u.lungeX *= Math.pow(0.0018, dt);
    u.lungeY *= Math.pow(0.0018, dt);
    if (Math.abs(u.lungeX) < 0.002) u.lungeX = 0;
    if (Math.abs(u.lungeY) < 0.002) u.lungeY = 0;
  }
  // Ambient embers drift over the battlefield.
  emberTimer -= dt;
  if (emberTimer <= 0 && G.screen === 'battle') {
    emberTimer = 0.24;
    spawnEmber(Math.random() * COLS, Math.random() * ROWS);
  }
}

function drawBattlefield() {
  ctx.save();
  if (G.shake > 0) {
    const m = G.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawBoard(ctx);
  drawUnits(ctx);
  drawEffects(ctx);
  ctx.restore();
}

function draw() {
  G.buttons = [];
  // Backdrop: dark war-table wood.
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#2e2315');
  grad.addColorStop(1, '#1d150e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (G.screen === 'title') {
    drawTitle(ctx);
  } else if (G.screen === 'victory' || G.screen === 'defeat') {
    drawEndScreen(ctx, G.screen === 'victory');
  } else {
    drawTopBar(ctx);
    drawBattlefield();
    drawSidePanel(ctx);
    drawActionMenu(ctx);
    drawBottomHint(ctx);
    drawBanner(ctx);
    if (G.screen === 'intro') drawIntro(ctx);
  }
  if (G.showHelp) drawHelp(ctx);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
