// maps.js — three chapters of the Ember Vale campaign.
// Legend: . plain  R road  F forest  H hill  V village  B bridge
//         ~ river  M crag (impassable)

export const COLS = 14;
export const ROWS = 10;

export const CHAPTERS = [
  {
    title: 'Chapter I — Ashes on the Road',
    objective: 'Rout the raiders',
    intro:
      'Raiders of the Hollow Company have cut the old road and fired the ' +
      'way-village. Ser Aldric raises the ashen banner once more. ' +
      'Drive them off — every last one.',
    map: [
      '....FF....FF..',
      '..F....RR...F.',
      '.....F.RR.H...',
      '.H.....RR..FF.',
      '....V..RR.....',
      '..FF...RR..H..',
      '.....F.RR...F.',
      '.F.....RR.F...',
      '...H...RR..V..',
      '....FF.RR.....',
    ],
    players: [
      ['knight', 'Ser Aldric', 2, 8, { lord: true }],
      ['cavalier', 'Brynna', 1, 7, {}],
      ['myrmidon', 'Kael', 3, 8, {}],
      ['archer', 'Sella', 1, 9, {}],
      ['mage', 'Odo', 3, 9, {}],
      ['cleric', 'Sister Wren', 2, 9, {}],
    ],
    enemies: [
      ['brigand', 'Raider', 9, 2, {}],
      ['brigand', 'Raider', 11, 4, {}],
      ['spearman', 'Pikeman', 10, 6, {}],
      ['bowman', 'Poacher', 12, 2, {}],
      ['brigand', 'Raider', 8, 5, {}],
      ['spearman', 'Pikeman', 12, 7, {}],
      ['bowman', 'Poacher', 9, 8, {}],
    ],
  },
  {
    title: 'Chapter II — The River Silt',
    objective: 'Cross the bridge, rout the Hollow Company',
    intro:
      'The Company holds the far bank of the River Silt. One stone bridge, ' +
      'bowmen in the pines, and a hexer whispering rot. Cross under fire, ' +
      'use the woods, and break them on their own shore.',
    map: [
      '..FF..~~..FF..',
      '.F....~~.F..H.',
      '....H.~~....F.',
      '..F...~~..F...',
      '.RRRRRBBRRRR..',
      '....F.~~..V...',
      '.H....~~.FF...',
      '...FF.~~....H.',
      '..V...~~..F...',
      '....F.~~...FF.',
    ],
    players: [
      ['knight', 'Ser Aldric', 2, 4, { lord: true, hp: 4, atk: 1 }],
      ['cavalier', 'Brynna', 1, 3, { hp: 3 }],
      ['myrmidon', 'Kael', 2, 5, { hp: 3, atk: 1 }],
      ['archer', 'Sella', 1, 5, { hp: 2 }],
      ['mage', 'Odo', 0, 4, { hp: 2, atk: 1 }],
      ['cleric', 'Sister Wren', 1, 4, { hp: 3 }],
    ],
    enemies: [
      ['spearman', 'Bridge Guard', 8, 4, {}],
      ['spearman', 'Bridge Guard', 9, 3, {}],
      ['bowman', 'Poacher', 10, 2, {}],
      ['bowman', 'Poacher', 10, 6, {}],
      ['hexer', 'Hexer Malach', 11, 4, {}],
      ['brigand', 'Raider', 12, 5, {}],
      ['brigand', 'Raider', 12, 3, {}],
      ['spearman', 'Pikeman', 11, 7, {}],
    ],
  },
  {
    title: 'Chapter III — The Hollow Throne',
    objective: 'Defeat Voss the Hollow',
    intro:
      'Voss waits among the crags above the burned village, his guard ' +
      'arrayed on the hills. This ends where it began: with a banner, ' +
      'six friends, and one hollow man. Take his throne from him.',
    map: [
      'MM...FF...F.MM',
      'M..H....H....M',
      '..FF..VV..FF..',
      '.F....RR....F.',
      '....F.RR.H....',
      '.H....RR...F..',
      '..FF..RR..FF..',
      '....H.RR....H.',
      '.V....RR....V.',
      '...FF.RR.FF...',
    ],
    players: [
      ['knight', 'Ser Aldric', 6, 9, { lord: true, hp: 8, atk: 2, def: 1 }],
      ['cavalier', 'Brynna', 5, 8, { hp: 6, atk: 1 }],
      ['myrmidon', 'Kael', 7, 9, { hp: 6, atk: 2 }],
      ['archer', 'Sella', 5, 9, { hp: 5, atk: 1 }],
      ['mage', 'Odo', 8, 9, { hp: 5, atk: 2 }],
      ['cleric', 'Sister Wren', 7, 8, { hp: 6 }],
    ],
    enemies: [
      ['warlord', 'Voss the Hollow', 7, 1, {}],
      ['spearman', 'Throne Guard', 6, 2, {}],
      ['spearman', 'Throne Guard', 8, 2, {}],
      ['hexer', 'Hexer Malach', 5, 1, {}],
      ['bowman', 'Poacher', 3, 3, {}],
      ['bowman', 'Poacher', 10, 3, {}],
      ['brigand', 'Raider', 4, 5, {}],
      ['brigand', 'Raider', 9, 5, {}],
      ['spearman', 'Pikeman', 7, 4, {}],
    ],
  },
];
