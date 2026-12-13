// combat.js — forecasts and resolution: damage, hit, crit, counters,
// doubling by speed, terrain shelter, magic piercing half of armour.

import { G, logLine } from './state.js';
import { terrainAt, heightHitBonus } from './terrain.js';
import { manhattan } from './pathfinding.js';
import { clamp } from './rng.js';
import { sfx } from './audio.js';
import { spawnSlash, spawnBurst, spawnFloater, spawnRing } from './effects.js';

export function strikeDamage(attacker, defender) {
  const ground = terrainAt(G.map, defender.x, defender.y);
  const armour = attacker.magic
    ? Math.floor(defender.def / 2)
    : defender.def;
  return Math.max(0, attacker.atk - armour - ground.defense);
}

export function strikeHit(attacker, defender) {
  const ground = terrainAt(G.map, defender.x, defender.y);
  const high = heightHitBonus(G.map, attacker.x, attacker.y);
  const speedGap = (defender.speed - attacker.speed) * 2;
  return clamp(attacker.hit + high - ground.avoid - speedGap, 5, 100);
}

export function canCounter(defender, attacker) {
  const d = manhattan(defender, attacker);
  return d >= defender.minRange && d <= defender.maxRange;
}

export function doubles(attacker, defender) {
  return attacker.speed >= defender.speed + 4;
}

// The numbers the forecast panel shows before the player commits.
export function makeForecast(attacker, defender) {
  const counter = canCounter(defender, attacker);
  return {
    attacker,
    defender,
    dmg: strikeDamage(attacker, defender),
    hit: strikeHit(attacker, defender),
    crit: attacker.crit,
    strikes: doubles(attacker, defender) ? 2 : 1,
    counterDmg: counter ? strikeDamage(defender, attacker) : 0,
    counterHit: counter ? strikeHit(defender, attacker) : 0,
    counterCrit: counter ? defender.crit : 0,
    counterStrikes: counter && doubles(defender, attacker) ? 2 : counter ? 1 : 0,
    canCounter: counter,
    lethal: strikeDamage(attacker, defender) >= defender.hp,
  };
}

function rollStrike(attacker, defender) {
  const hitChance = strikeHit(attacker, defender);
  const roll = Math.floor(G.rng() * 100);
  if (roll >= hitChance) {
    return { hit: false, dmg: 0, crit: false, roll, hitChance };
  }
  const crit = Math.floor(G.rng() * 100) < attacker.crit;
  let dmg = strikeDamage(attacker, defender);
  if (crit) dmg *= 3;
  return { hit: true, dmg, crit, roll, hitChance };
}

function applyStrike(attacker, defender, result) {
  const dx = Math.sign(defender.x - attacker.x);
  const dy = Math.sign(defender.y - attacker.y);
  attacker.lungeX = dx * 0.35;
  attacker.lungeY = dy * 0.35;
  spawnSlash(defender.px, defender.py, attacker.magic ? '#ffb347' : '#ffffff');
  if (!result.hit) {
    sfx.miss();
    spawnFloater(defender.px, defender.py - 0.6, 'MISS', '#cfd8e3', 20);
    logLine(
      `${attacker.name} misses ${defender.name} (${result.hitChance}% hit).`,
      '#9fb2c8',
    );
    return;
  }
  defender.hp = Math.max(0, defender.hp - result.dmg);
  defender.flash = 0.35;
  G.shake = Math.max(G.shake, result.crit ? 0.35 : 0.16);
  if (attacker.magic) sfx.magic();
  else if (result.crit) sfx.crit();
  else sfx.hit();
  spawnBurst(defender.px, defender.py, result.crit ? '#ffd24a' : '#e8573a', result.crit ? 26 : 14);
  spawnFloater(
    defender.px, defender.py - 0.7,
    result.crit ? `CRIT ${result.dmg}!` : `-${result.dmg}`,
    result.crit ? '#ffd24a' : '#ff8a70',
    result.crit ? 30 : 24,
  );
  logLine(
    `${attacker.name} hits ${defender.name} for ${result.dmg}` +
      (result.crit ? ' — a critical blow!' : '.'),
    attacker.side === 'player' ? '#b8e0a8' : '#f0b0a0',
  );
  if (defender.hp <= 0 && defender.alive) {
    defender.alive = false;
    spawnRing(defender.px, defender.py, '#ffffff');
    spawnBurst(defender.px, defender.py, '#d8cdb4', 30);
    sfx.fall();
    logLine(`${defender.name} has fallen.`, '#e8d9a8');
    if (defender.side === 'enemy') G.stats.kills++;
    else G.stats.losses++;
  }
}

// Queue a full exchange: attacker strikes, defender counters if able,
// speed-doubling grants a follow-up. Calls done() when finished.
export function queueCombat(attacker, defender, done) {
  const steps = [];
  const pushStrike = (a, d) => {
    steps.push({
      dur: 0.55,
      run: () => {
        if (a.alive && d.alive) applyStrike(a, d, rollStrike(a, d));
      },
    });
  };
  pushStrike(attacker, defender);
  if (canCounter(defender, attacker)) pushStrike(defender, attacker);
  if (doubles(attacker, defender)) pushStrike(attacker, defender);
  else if (canCounter(defender, attacker) && doubles(defender, attacker)) {
    pushStrike(defender, attacker);
  }
  steps.push({ dur: 0.25, run: () => done && done() });
  G.queue.push(...steps);
}

export function queueHeal(cleric, ally, done) {
  G.queue.push({
    dur: 0.7,
    run: () => {
      const amount = Math.min(cleric.heal, ally.maxHp - ally.hp);
      ally.hp += amount;
      sfx.heal();
      spawnRing(ally.px, ally.py, '#8fe3a8');
      spawnBurst(ally.px, ally.py, '#8fe3a8', 16);
      spawnFloater(ally.px, ally.py - 0.7, `+${amount}`, '#8fe3a8', 26);
      logLine(`${cleric.name} mends ${ally.name} for ${amount} HP.`, '#b8e0a8');
      if (done) done();
    },
  });
}

// Village / fort regeneration at the start of a side's phase.
export function applyTerrainHealing(side) {
  for (const u of G.units) {
    if (!u.alive || u.side !== side) continue;
    if (terrainAt(G.map, u.x, u.y).key === 'village' && u.hp < u.maxHp) {
      const amount = Math.min(4, u.maxHp - u.hp);
      u.hp += amount;
      spawnFloater(u.px, u.py - 0.7, `+${amount}`, '#8fe3a8', 20);
      logLine(`${u.name} rests in the village (+${amount} HP).`, '#b8e0a8');
    }
  }
}
