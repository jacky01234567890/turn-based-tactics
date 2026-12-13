// units.js — unit classes of the Ember Vale: stats, silhouettes, weapons.
// Six banner classes for the player, five raider classes for the enemy.

export const CLASSES = {
  knight: {
    name: 'Knight', glyph: 'K', hp: 30, move: 4, minRange: 1, maxRange: 1,
    atk: 11, def: 7, hit: 88, crit: 4, speed: 5,
    color: '#3f6fb5', trim: '#d8c27a', weapon: 'sword', hat: 'helm',
    blurb: 'Armoured wall of the banner. Slow, near-unbreakable.',
  },
  cavalier: {
    name: 'Cavalier', glyph: 'C', hp: 26, move: 7, minRange: 1, maxRange: 1,
    atk: 10, def: 5, hit: 86, crit: 6, speed: 9,
    color: '#7a4fa3', trim: '#e8dcc0', weapon: 'lance', hat: 'plume',
    blurb: 'Rides far and strikes first. The flanking arm.',
  },
  myrmidon: {
    name: 'Myrmidon', glyph: 'M', hp: 23, move: 5, minRange: 1, maxRange: 1,
    atk: 9, def: 3, hit: 95, crit: 18, speed: 13,
    color: '#b5453c', trim: '#f2e3c9', weapon: 'katana', hat: 'band',
    blurb: 'Duelist of the ash roads. Fragile, lethal, often crits.',
  },
  archer: {
    name: 'Archer', glyph: 'A', hp: 22, move: 5, minRange: 2, maxRange: 2,
    atk: 10, def: 3, hit: 92, crit: 8, speed: 8,
    color: '#4d8a4f', trim: '#e5d9ae', weapon: 'bow', hat: 'hood',
    blurb: 'Kills from two tiles away. Helpless up close.',
  },
  mage: {
    name: 'Ember Mage', glyph: 'E', hp: 20, move: 5, minRange: 1, maxRange: 2,
    atk: 13, def: 2, hit: 84, crit: 10, speed: 7, magic: true,
    color: '#c46a1e', trim: '#ffd98a', weapon: 'tome', hat: 'point',
    blurb: 'Hurls living ember. Ignores half of all armour.',
  },
  cleric: {
    name: 'Cleric', glyph: '+', hp: 21, move: 5, minRange: 1, maxRange: 1,
    atk: 4, def: 3, hit: 80, crit: 0, speed: 8, heal: 12,
    color: '#e8e2d2', trim: '#c9a13b', weapon: 'staff', hat: 'veil',
    blurb: 'Mends 12 HP to an adjacent ally. Keep her alive.',
  },
  brigand: {
    name: 'Brigand', glyph: 'B', hp: 26, move: 5, minRange: 1, maxRange: 1,
    atk: 10, def: 3, hit: 78, crit: 5, speed: 6,
    color: '#6e5a3a', trim: '#c8b088', weapon: 'axe', hat: 'band',
    blurb: 'Axe for hire. Hits hard, aims poorly.',
  },
  spearman: {
    name: 'Spearman', glyph: 'S', hp: 27, move: 5, minRange: 1, maxRange: 1,
    atk: 9, def: 6, hit: 86, crit: 3, speed: 5,
    color: '#54606e', trim: '#b9c4ce', weapon: 'lance', hat: 'helm',
    blurb: 'Disciplined pike of the Hollow Company.',
  },
  bowman: {
    name: 'Raider Bowman', glyph: 'b', hp: 21, move: 5, minRange: 2, maxRange: 2,
    atk: 9, def: 2, hit: 88, crit: 5, speed: 7,
    color: '#5d6e46', trim: '#d8cfae', weapon: 'bow', hat: 'hood',
    blurb: 'Poacher turned mercenary. Punishes the careless.',
  },
  hexer: {
    name: 'Hexer', glyph: 'H', hp: 19, move: 5, minRange: 1, maxRange: 2,
    atk: 12, def: 1, hit: 82, crit: 8, speed: 7, magic: true,
    color: '#4a3566', trim: '#b79ce0', weapon: 'tome', hat: 'point',
    blurb: 'Whispers rot into armour. Half your defense, gone.',
  },
  warlord: {
    name: 'Hollow Warlord', glyph: 'W', hp: 38, move: 5, minRange: 1, maxRange: 1,
    atk: 14, def: 8, hit: 90, crit: 10, speed: 8, boss: true,
    color: '#2e2a33', trim: '#c23b2e', weapon: 'sword', hat: 'crown',
    blurb: 'Voss the Hollow, who burned the Vale. End him.',
  },
};

let nextId = 1;

export function makeUnit(clsKey, name, side, x, y, mods = {}) {
  const c = CLASSES[clsKey];
  const maxHp = c.hp + (mods.hp || 0);
  return {
    id: nextId++,
    cls: clsKey,
    name,
    side, // 'player' | 'enemy'
    x, y,
    hp: mods.hpNow != null ? mods.hpNow : maxHp,
    maxHp,
    move: c.move,
    minRange: c.minRange,
    maxRange: c.maxRange,
    atk: c.atk + (mods.atk || 0),
    def: c.def + (mods.def || 0),
    hit: c.hit,
    crit: c.crit,
    speed: c.speed,
    magic: !!c.magic,
    heal: c.heal || 0,
    boss: !!c.boss,
    lord: !!mods.lord,
    done: false,
    alive: true,
    px: x, py: y, // fractional tile position while animating
    flash: 0, // red flash timer after being hit
    lungeX: 0, lungeY: 0,
    bobSeed: (x * 7 + y * 13) % 10,
  };
}

export function classOf(unit) {
  return CLASSES[unit.cls];
}

export function rangeLabel(unit) {
  return unit.minRange === unit.maxRange
    ? String(unit.maxRange)
    : `${unit.minRange}–${unit.maxRange}`;
}
