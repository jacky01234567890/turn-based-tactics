// terrain.js — the ground itself: what each tile costs to cross, how it
// shelters a defender, and how it is described to the player.

export const TERRAIN = {
  '.': {
    key: 'plain', name: 'Ember Plain', moveCost: 1, avoid: 0, defense: 0,
    blurb: 'Open ash-grass. No shelter, no hindrance.',
  },
  R: {
    key: 'road', name: 'Old Road', moveCost: 1, avoid: 0, defense: 0,
    blurb: 'Cracked imperial stones. Fast, exposed.',
  },
  F: {
    key: 'forest', name: 'Cinderwood', moveCost: 2, avoid: 20, defense: 1,
    blurb: 'Black pines. +20 avoid, +1 defense, slow going.',
  },
  H: {
    key: 'hill', name: 'Watch Hill', moveCost: 2, avoid: 15, defense: 1,
    blurb: 'High ground. +15 avoid, +1 defense, +10 hit from here.',
  },
  V: {
    key: 'village', name: 'Hearth Village', moveCost: 1, avoid: 10, defense: 2,
    blurb: 'Roof and wall. +10 avoid, +2 defense, heals 4 HP a turn.',
  },
  B: {
    key: 'bridge', name: 'Stone Bridge', moveCost: 1, avoid: 0, defense: 0,
    blurb: 'The only dry way across. Hold it or lose it.',
  },
  '~': {
    key: 'water', name: 'River Silt', moveCost: 99, avoid: 0, defense: 0,
    blurb: 'Cold and deep. No unit can enter.',
  },
  M: {
    key: 'mountain', name: 'Ember Crag', moveCost: 99, avoid: 0, defense: 0,
    blurb: 'Sheer volcanic rock. Impassable.',
  },
};

export function terrainAt(map, x, y) {
  if (y < 0 || y >= map.length) return TERRAIN.M;
  const row = map[y];
  if (x < 0 || x >= row.length) return TERRAIN.M;
  return TERRAIN[row[x]] || TERRAIN['.'];
}

export function isPassable(map, x, y) {
  return terrainAt(map, x, y).moveCost < 90;
}

// Bonus an attacker standing on `from` gains against a defender.
export function heightHitBonus(map, x, y) {
  return terrainAt(map, x, y).key === 'hill' ? 10 : 0;
}
