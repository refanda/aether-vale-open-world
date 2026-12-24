// AETHER VALE world data: one big hand-placed map crossed on foot or by horse.
// Five biomes, a golden route joining every landmark, five sky crystals to find,
// named villagers who explain the task, and a dragon waiting in the west forest.

export const WORLD = { w: 3600, h: 2600 };

export const BIOMES = [
  { name: 'FROSTPEAK', x: 0, y: 0, w: 3600, h: 520, ground: '#dfeaf2', accent: '#b9d2e4' },
  { name: 'DRAGONWOOD', x: 0, y: 520, w: 1250, h: 2080, ground: '#2e6b3e', accent: '#245631' },
  { name: 'EMBERFALL CITY', x: 1250, y: 520, w: 1150, h: 1250, ground: '#7fae56', accent: '#6d9a49' },
  { name: 'MIRROR LAKE', x: 2400, y: 520, w: 1200, h: 1250, ground: '#79b657', accent: '#68a34a' },
  { name: 'SUNSCAR DESERT', x: 1250, y: 1770, w: 2350, h: 830, ground: '#e3c07a', accent: '#d4ad5e' },
];

// The golden route: the road the player follows from the city gate to the dragon.
export const ROUTE = [
  [1825, 2150], [1825, 1600], [1650, 1250], [2050, 1050], [2650, 1050],
  [3050, 1400], [2900, 2050], [2300, 2250], [1825, 2150],
];
export const DRAGON_ROUTE = [[1650, 1250], [1200, 1150], [760, 1080], [520, 980]];

export const LANDMARKS = [
  { name: 'EMBERFALL CASTLE', x: 1825, y: 820, kind: 'castle' },
  { name: 'MIRROR LAKE', x: 3050, y: 1050, kind: 'lake' },
  { name: 'FROSTPEAK', x: 900, y: 300, kind: 'mountain' },
  { name: 'SUNSCAR PYRAMID', x: 2900, y: 2150, kind: 'pyramid' },
  { name: 'DRAGONWOOD', x: 520, y: 980, kind: 'dragon' },
  { name: 'SKY SHRINE', x: 1825, y: 2150, kind: 'shrine' },
];

export const CRYSTALS = [
  { x: 2050, y: 1050, biome: 'City Fountain' },
  { x: 3050, y: 900, biome: 'Mirror Lake' },
  { x: 900, y: 380, biome: 'Frostpeak' },
  { x: 2900, y: 2050, biome: 'Sunscar Pyramid' },
  { x: 760, y: 1400, biome: 'Dragonwood' },
];

export const NPCS = [
  { name: 'ELDER MIRA', x: 1900, y: 2080, color: '#8e44ad', line: 'Bring me 5 sky crystals, hero!' },
  { name: 'BRAM THE SMITH', x: 1650, y: 1250, color: '#c0392b', line: 'Your blade is ready. Space to swing!' },
  { name: 'LINA THE SCOUT', x: 2650, y: 1050, color: '#16a085', line: 'A crystal glows by Mirror Lake.' },
  { name: 'OLD FENN', x: 1200, y: 1150, color: '#7d6608', line: 'Vexalith nests west. Ride fast!' },
  { name: 'PIP THE BARD', x: 2300, y: 2250, color: '#d35400', line: 'I sing of heroes who cross the Vale!' },
];

export const ITEMS = [
  ['Sky Crystal', '#59d7ff', '◆'], ['Dragon Scale', '#9b59b6', '⬟'],
  ['Ember Sword', '#e74c3c', '⚔'], ['Oak Shield', '#b9770e', '⬢'],
  ['Healing Potion', '#e84393', '♥'], ['Mana Elixir', '#3498db', '✦'],
  ['Horse Whistle', '#f39c12', '♪'], ['Ancient Map', '#d4ac0d', '✚'],
  ['Frost Gem', '#aed6f1', '❄'], ['Sun Coin', '#f7dc6f', '●'],
  ['Herb Bundle', '#27ae60', '♣'], ['Star Key', '#f9e79f', '⚿'],
];

// Deterministic scatter so every visit (and every screenshot) shows the same vale.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function scatterTrees() {
  const rnd = seededRandom(20261224);
  const trees = [];
  for (let i = 0; i < 520; i++) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 560 + rnd() * (WORLD.h - 640);
    if (x > 2350 && y < 1500 && Math.hypot(x - 3050, y - 1050) < 430) continue; // keep the lake clear
    if (Math.abs(x - 1825) < 260 && y > 620 && y < 1450) continue; // keep the city clear
    trees.push({ x, y, s: 0.75 + rnd() * 0.8, pine: x < 1250 || rnd() < 0.35, hue: rnd() });
  }
  return trees;
}

export function scatterDetails() {
  const rnd = seededRandom(777);
  const flowers = [], rocks = [], cacti = [], lamps = [];
  for (let i = 0; i < 420; i++) flowers.push({ x: rnd() * WORLD.w, y: 560 + rnd() * 1250, c: ['#ff6b9d', '#ffd93d', '#ffffff', '#c084fc'][i % 4] });
  for (let i = 0; i < 130; i++) rocks.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, s: 8 + rnd() * 26 });
  for (let i = 0; i < 70; i++) cacti.push({ x: 1350 + rnd() * 2150, y: 1850 + rnd() * 680, s: 0.7 + rnd() * 0.7 });
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const [ax, ay] = ROUTE[i], [bx, by] = ROUTE[i + 1];
    for (let t = 0.15; t < 1; t += 0.22) lamps.push({ x: ax + (bx - ax) * t + 46, y: ay + (by - ay) * t - 30 });
  }
  return { flowers, rocks, cacti, lamps };
}

export const HOUSES = [
  [1450, 1050], [1600, 980], [2050, 980], [2200, 1080], [1480, 1400],
  [2150, 1400], [1650, 1520], [2000, 1520], [1825, 1350], [1350, 1220], [2320, 1260],
];
