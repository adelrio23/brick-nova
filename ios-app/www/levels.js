// ---------------------------------------------------------------------------
// Brick Nova: Cannon Smash — Levels, Block Materials & Unlockable Cannons
// Canonical physics arena: 960 x 540, ground top at Y = 470, cannon at (136, 416)
// Every tower block is stacked mathematically bottom-up for 100% rest stability.
// ---------------------------------------------------------------------------

export const ARENA = {
  width: 960,
  height: 540,
  groundY: 470,
  cannonX: 136,
  cannonY: 416,
  leftWallX: -60,
  rightWallX: 1020,
};

export const BIOMES = {
  foundry: {
    id: 'foundry',
    name: 'Sunlit Foundry',
    skyTop: '#1A3B6E',
    skyMid: '#3B7DD8',
    skyBot: '#9ED7F8',
    horizonGlow: 'rgba(255, 232, 168, 0.45)',
    islandFar: '#28548F',
    islandNear: '#1F4273',
    deckTop: '#4A5D78',
    deckBody: '#2A364B',
    deckTrim: '#F5B841',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Bastion',
    skyTop: '#2B1B54',
    skyMid: '#8F396F',
    skyBot: '#F89B63',
    horizonGlow: 'rgba(255, 198, 120, 0.50)',
    islandFar: '#4E235C',
    islandNear: '#351745',
    deckTop: '#5E4B68',
    deckBody: '#33253D',
    deckTrim: '#FF8A4C',
  },
  twilight: {
    id: 'twilight',
    name: 'Twilight Spire',
    skyTop: '#0E1635',
    skyMid: '#1F3670',
    skyBot: '#4D7BC4',
    horizonGlow: 'rgba(116, 235, 255, 0.35)',
    islandFar: '#1B2D5E',
    islandNear: '#121E42',
    deckTop: '#3E5172',
    deckBody: '#1F2B42',
    deckTrim: '#57E8FF',
  },
};

export const BLOCK_TYPES = {
  glass: {
    id: 'glass',
    label: 'Glass Jar',
    hp: 22,
    density: 0.0014,
    friction: 0.65,
    restitution: 0.12,
    score: 120,
    isTarget: true,
    color: '#63F2FF',
    edge: '#D9FFFF',
  },
  crystal: {
    id: 'crystal',
    label: 'Crystal Crate',
    hp: 46,
    density: 0.0020,
    friction: 0.78,
    restitution: 0.10,
    score: 220,
    isTarget: true,
    color: '#D85BFF',
    edge: '#FFD6FF',
  },
  stone: {
    id: 'stone',
    label: 'Stone Block',
    hp: 115,
    density: 0.0038,
    friction: 0.88,
    restitution: 0.06,
    score: 80,
    isTarget: false,
    color: '#7B8CA3',
    edge: '#B8C7DB',
  },
  paint: {
    id: 'paint',
    label: 'Paint Barrel',
    hp: 26,
    density: 0.0018,
    friction: 0.72,
    restitution: 0.14,
    score: 180,
    isTarget: true,
    color: '#FF5D8F',
    edge: '#FFE0EB',
  },
  tnt: {
    id: 'tnt',
    label: 'TNT Core',
    hp: 18,
    density: 0.0022,
    friction: 0.80,
    restitution: 0.08,
    score: 260,
    isTarget: true,
    color: '#FF4B3E',
    edge: '#FFD166',
  },
  lightning: {
    id: 'lightning',
    label: 'Volt Crate',
    hp: 28,
    density: 0.0021,
    friction: 0.80,
    restitution: 0.10,
    score: 250,
    isTarget: true,
    color: '#3BE8FF',
    edge: '#E0FCFF',
  },
};

export const PAINT_COLORS = ['#FF4D8D', '#32E875', '#FFB82E', '#4CC9F0', '#B55CFF'];

export const CANNONS = [
  {
    id: 'nova_mk1',
    name: 'Nova Mk-I',
    rarity: 'Starter',
    cost: 0,
    barrelColor: '#3A4A63',
    barrelHighlight: '#6E85A8',
    trimColor: '#F5B841',
    coreGlow: '#4CF0FF',
    orbColor: '#4CF0FF',
    orbCore: '#FFFFFF',
    bonusPower: 1.0,
    desc: 'Balanced brass-and-plasma cannon.',
  },
  {
    id: 'prism_striker',
    name: 'Prism Striker',
    rarity: 'Rare',
    cost: 250,
    barrelColor: '#432B78',
    barrelHighlight: '#7E57D4',
    trimColor: '#E59BFF',
    coreGlow: '#FF66E5',
    orbColor: '#E56BFF',
    orbCore: '#FFF0FF',
    bonusPower: 1.03,
    desc: 'Crystal-forged barrel with vivid prism trail.',
  },
  {
    id: 'magma_mortar',
    name: 'Magma Mortar',
    rarity: 'Rare',
    cost: 550,
    barrelColor: '#4A2424',
    barrelHighlight: '#8A3E2F',
    trimColor: '#FF9E3B',
    coreGlow: '#FF5E2B',
    orbColor: '#FF7833',
    orbCore: '#FFF3C4',
    bonusPower: 1.06,
    desc: 'Heavy volcanic mortar with ember bursts.',
  },
  {
    id: 'volt_railgun',
    name: 'Volt Railgun',
    rarity: 'Epic',
    cost: 1000,
    barrelColor: '#1B3654',
    barrelHighlight: '#366EA3',
    trimColor: '#57F2FF',
    coreGlow: '#3BE8FF',
    orbColor: '#3BE8FF',
    orbCore: '#E8FFFF',
    bonusPower: 1.08,
    desc: 'Twin-coil plasma railgun with arc sparks.',
  },
  {
    id: 'solar_sovereign',
    name: 'Solar Sovereign',
    rarity: 'Legendary',
    cost: 1800,
    barrelColor: '#5C3D12',
    barrelHighlight: '#C9952C',
    trimColor: '#FFE57F',
    coreGlow: '#FF477E',
    orbColor: '#FFD147',
    orbCore: '#FFFFFF',
    bonusPower: 1.12,
    desc: 'Royal golden cannon with radiant nova bursts.',
  },
];

// Helper: build bottom-up stacked blocks cleanly with exact Y coordinates.
// Every block is { type, x, y, w, h, paintColor? } where y is center Y.
function stackColumn(x, specs, baseY = ARENA.groundY) {
  let y = baseY;
  const out = [];
  for (const s of specs) {
    const h = s.h;
    y -= h / 2;
    out.push({
      type: s.type,
      x,
      y,
      w: s.w,
      h,
      paintColor: s.paintColor,
    });
    y -= h / 2;
  }
  return out;
}

function beam(type, x, topOfSupportsY, w, h = 24) {
  return { type, x, y: topOfSupportsY - h / 2, w, h };
}

export const CAMPAIGN_LEVELS = [
  // STAGE 1: Instant <10s dopamine! One clean shot into the glowing TNT Core collapses everything.
  {
    id: 1,
    name: 'Crystal Gate',
    biome: 'foundry',
    shots: 4,
    freeAmmo: [],
    tip: 'Drag anywhere to aim, release to smash the TNT Core!',
    blocks: [
      ...stackColumn(565, [
        { type: 'stone', w: 46, h: 74 },
        { type: 'glass', w: 44, h: 48 },
      ]),
      ...stackColumn(640, [
        { type: 'tnt', w: 50, h: 50 },
        { type: 'paint', w: 46, h: 54, paintColor: '#FF4D8D' },
        { type: 'crystal', w: 48, h: 48 },
      ]),
      ...stackColumn(715, [
        { type: 'stone', w: 46, h: 74 },
        { type: 'glass', w: 44, h: 48 },
      ]),
      beam('crystal', 640, ARENA.groundY - 152, 160, 24),
      { type: 'glass', x: 605, y: ARENA.groundY - 176 - 24, w: 42, h: 48 },
      { type: 'glass', x: 675, y: ARENA.groundY - 176 - 24, w: 42, h: 48 },
    ],
  },

  // STAGE 2: Introduces Splitter Prism shot! Tap mid-air to split into 3 orbs.
  {
    id: 2,
    name: 'Prism Arch',
    biome: 'foundry',
    shots: 4,
    freeAmmo: ['splitter'],
    tip: 'Splitter Prism loaded! Tap mid-air to split into 3 plasma orbs.',
    blocks: [
      ...stackColumn(530, [
        { type: 'glass', w: 46, h: 56 },
        { type: 'crystal', w: 46, h: 48 },
        { type: 'glass', w: 42, h: 48 },
      ]),
      ...stackColumn(640, [
        { type: 'paint', w: 48, h: 56, paintColor: '#32E875' },
        { type: 'crystal', w: 48, h: 50 },
        { type: 'tnt', w: 46, h: 46 },
      ]),
      ...stackColumn(750, [
        { type: 'glass', w: 46, h: 56 },
        { type: 'crystal', w: 46, h: 48 },
        { type: 'glass', w: 42, h: 48 },
      ]),
      beam('glass', 640, ARENA.groundY - 152, 230, 22),
      { type: 'crystal', x: 640, y: ARENA.groundY - 174 - 26, w: 52, h: 52 },
    ],
  },

  // STAGE 3: Introduces Chain Lightning Crates!
  {
    id: 3,
    name: 'Volt Spire',
    biome: 'foundry',
    shots: 4,
    freeAmmo: [],
    tip: 'Hit glowing Volt Crates to arc chain lightning across the tower!',
    blocks: [
      ...stackColumn(540, [
        { type: 'stone', w: 48, h: 66 },
        { type: 'lightning', w: 50, h: 50 },
        { type: 'glass', w: 44, h: 48 },
      ]),
      ...stackColumn(645, [
        { type: 'crystal', w: 50, h: 52 },
        { type: 'paint', w: 46, h: 54, paintColor: '#4CC9F0' },
        { type: 'crystal', w: 48, h: 48 },
      ]),
      ...stackColumn(750, [
        { type: 'stone', w: 48, h: 66 },
        { type: 'lightning', w: 50, h: 50 },
        { type: 'glass', w: 44, h: 48 },
      ]),
      beam('stone', 645, ARENA.groundY - 164, 240, 22),
      { type: 'tnt', x: 645, y: ARENA.groundY - 186 - 24, w: 48, h: 48 },
      { type: 'glass', x: 580, y: ARENA.groundY - 186 - 24, w: 42, h: 48 },
      { type: 'glass', x: 710, y: ARENA.groundY - 186 - 24, w: 42, h: 48 },
    ],
  },

  // STAGE 4: Paint Splash Vault
  {
    id: 4,
    name: 'Color Foundry',
    biome: 'foundry',
    shots: 4,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(520, [
        { type: 'paint', w: 48, h: 56, paintColor: '#FFB82E' },
        { type: 'glass', w: 46, h: 52 },
        { type: 'crystal', w: 46, h: 46 },
      ]),
      ...stackColumn(610, [
        { type: 'stone', w: 46, h: 72 },
        { type: 'tnt', w: 48, h: 48 },
        { type: 'paint', w: 46, h: 54, paintColor: '#FF4D8D' },
      ]),
      ...stackColumn(700, [
        { type: 'stone', w: 46, h: 72 },
        { type: 'lightning', w: 48, h: 48 },
        { type: 'paint', w: 46, h: 54, paintColor: '#32E875' },
      ]),
      ...stackColumn(790, [
        { type: 'paint', w: 48, h: 56, paintColor: '#B55CFF' },
        { type: 'glass', w: 46, h: 52 },
        { type: 'crystal', w: 46, h: 46 },
      ]),
    ],
  },

  // STAGE 5: Twin Crystal Bridges
  {
    id: 5,
    name: 'Twin Bridges',
    biome: 'foundry',
    shots: 5,
    freeAmmo: ['mega'],
    tip: '',
    blocks: [
      ...stackColumn(515, [
        { type: 'stone', w: 44, h: 86 },
        { type: 'glass', w: 44, h: 50 },
      ]),
      ...stackColumn(615, [
        { type: 'stone', w: 44, h: 86 },
        { type: 'tnt', w: 46, h: 46 },
      ]),
      beam('stone', 565, ARENA.groundY - 86, 150, 22),
      ...stackColumn(705, [
        { type: 'stone', w: 44, h: 86 },
        { type: 'lightning', w: 48, h: 48 },
      ]),
      ...stackColumn(805, [
        { type: 'stone', w: 44, h: 86 },
        { type: 'glass', w: 44, h: 50 },
      ]),
      beam('stone', 755, ARENA.groundY - 86, 150, 22),
      { type: 'crystal', x: 565, y: ARENA.groundY - 108 - 26, w: 50, h: 52 },
      { type: 'paint', x: 755, y: ARENA.groundY - 108 - 27, w: 46, h: 54, paintColor: '#FF4D8D' },
      { type: 'crystal', x: 755, y: ARENA.groundY - 162 - 24, w: 46, h: 48 },
    ],
  },

  // STAGE 6: Foundry Boss — Domino Monolith
  {
    id: 6,
    name: 'Domino Citadel',
    biome: 'foundry',
    shots: 5,
    freeAmmo: ['mega'],
    tip: '',
    blocks: [
      ...stackColumn(505, [
        { type: 'stone', w: 40, h: 90 },
        { type: 'crystal', w: 44, h: 48 },
        { type: 'glass', w: 42, h: 48 },
      ]),
      ...stackColumn(590, [
        { type: 'tnt', w: 48, h: 48 },
        { type: 'stone', w: 44, h: 72 },
        { type: 'glass', w: 44, h: 48 },
      ]),
      ...stackColumn(675, [
        { type: 'lightning', w: 48, h: 48 },
        { type: 'crystal', w: 48, h: 50 },
        { type: 'paint', w: 46, h: 54, paintColor: '#FFB82E' },
        { type: 'glass', w: 42, h: 46 },
      ]),
      ...stackColumn(760, [
        { type: 'tnt', w: 48, h: 48 },
        { type: 'stone', w: 44, h: 72 },
        { type: 'crystal', w: 46, h: 48 },
      ]),
      ...stackColumn(840, [
        { type: 'stone', w: 40, h: 90 },
        { type: 'glass', w: 44, h: 48 },
      ]),
    ],
  },

  // STAGE 7: Sunset Bastion — Glass Pyramid
  {
    id: 7,
    name: 'Glass Pyramid',
    biome: 'sunset',
    shots: 4,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(530, [{ type: 'glass', w: 48, h: 52 }]),
      ...stackColumn(588, [{ type: 'crystal', w: 48, h: 52 }, { type: 'glass', w: 46, h: 50 }]),
      ...stackColumn(646, [{ type: 'tnt', w: 48, h: 52 }, { type: 'lightning', w: 48, h: 50 }, { type: 'crystal', w: 48, h: 48 }]),
      ...stackColumn(704, [{ type: 'crystal', w: 48, h: 52 }, { type: 'glass', w: 46, h: 50 }]),
      ...stackColumn(762, [{ type: 'glass', w: 48, h: 52 }]),
      { type: 'paint', x: 646, y: ARENA.groundY - 150 - 27, w: 46, h: 54, paintColor: '#FF4D8D' },
    ],
  },

  // STAGE 8: Bunker Core
  {
    id: 8,
    name: 'Bunker Core',
    biome: 'sunset',
    shots: 5,
    freeAmmo: ['mega'],
    tip: '',
    blocks: [
      ...stackColumn(530, [{ type: 'stone', w: 46, h: 92 }, { type: 'stone', w: 46, h: 56 }]),
      ...stackColumn(640, [{ type: 'tnt', w: 50, h: 50 }, { type: 'crystal', w: 50, h: 50 }]),
      ...stackColumn(750, [{ type: 'stone', w: 46, h: 92 }, { type: 'stone', w: 46, h: 56 }]),
      beam('stone', 640, ARENA.groundY - 148, 266, 26),
      { type: 'lightning', x: 580, y: ARENA.groundY - 174 - 24, w: 48, h: 48 },
      { type: 'paint', x: 640, y: ARENA.groundY - 174 - 27, w: 46, h: 54, paintColor: '#32E875' },
      { type: 'lightning', x: 700, y: ARENA.groundY - 174 - 24, w: 48, h: 48 },
      { type: 'glass', x: 640, y: ARENA.groundY - 228 - 24, w: 46, h: 48 },
    ],
  },

  // STAGE 9: Lightning Cascade
  {
    id: 9,
    name: 'Arc Cascade',
    biome: 'sunset',
    shots: 4,
    freeAmmo: [],
    tip: '',
    blocks: [
      ...stackColumn(515, [{ type: 'lightning', w: 48, h: 48 }, { type: 'glass', w: 44, h: 50 }, { type: 'crystal', w: 44, h: 48 }]),
      ...stackColumn(605, [{ type: 'crystal', w: 48, h: 50 }, { type: 'lightning', w: 48, h: 48 }, { type: 'glass', w: 44, h: 48 }]),
      ...stackColumn(695, [{ type: 'tnt', w: 48, h: 48 }, { type: 'paint', w: 46, h: 54, paintColor: '#4CC9F0' }, { type: 'lightning', w: 48, h: 48 }]),
      ...stackColumn(785, [{ type: 'crystal', w: 48, h: 50 }, { type: 'glass', w: 44, h: 50 }, { type: 'crystal', w: 44, h: 48 }]),
    ],
  },

  // STAGE 10: Sunset Pagoda
  {
    id: 10,
    name: 'Amber Pagoda',
    biome: 'sunset',
    shots: 5,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(545, [{ type: 'stone', w: 44, h: 74 }]),
      ...stackColumn(645, [{ type: 'tnt', w: 48, h: 48 }]),
      ...stackColumn(745, [{ type: 'stone', w: 44, h: 74 }]),
      beam('stone', 645, ARENA.groundY - 74, 248, 22),
      ...stackColumn(575, [{ type: 'crystal', w: 46, h: 52 }], ARENA.groundY - 96),
      ...stackColumn(645, [{ type: 'paint', w: 46, h: 52, paintColor: '#FFB82E' }], ARENA.groundY - 96),
      ...stackColumn(715, [{ type: 'crystal', w: 46, h: 52 }], ARENA.groundY - 96),
      beam('crystal', 645, ARENA.groundY - 148, 190, 22),
      ...stackColumn(610, [{ type: 'glass', w: 42, h: 48 }], ARENA.groundY - 170),
      ...stackColumn(680, [{ type: 'lightning', w: 44, h: 48 }], ARENA.groundY - 170),
      { type: 'crystal', x: 645, y: ARENA.groundY - 218 - 24, w: 50, h: 48 },
    ],
  },

  // STAGE 11: Paint Barrel Factory
  {
    id: 11,
    name: 'Splash Depot',
    biome: 'sunset',
    shots: 5,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(510, [{ type: 'paint', w: 46, h: 54, paintColor: '#FF4D8D' }, { type: 'paint', w: 46, h: 54, paintColor: '#FFB82E' }, { type: 'glass', w: 44, h: 46 }]),
      ...stackColumn(600, [{ type: 'stone', w: 44, h: 70 }, { type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 46, h: 48 }]),
      ...stackColumn(690, [{ type: 'paint', w: 46, h: 54, paintColor: '#32E875' }, { type: 'lightning', w: 48, h: 48 }, { type: 'glass', w: 44, h: 46 }]),
      ...stackColumn(780, [{ type: 'stone', w: 44, h: 70 }, { type: 'paint', w: 46, h: 54, paintColor: '#B55CFF' }, { type: 'crystal', w: 46, h: 48 }]),
    ],
  },

  // STAGE 12: Sunset Fortress
  {
    id: 12,
    name: 'Solar Bastion',
    biome: 'sunset',
    shots: 5,
    freeAmmo: ['mega'],
    tip: '',
    blocks: [
      ...stackColumn(505, [{ type: 'stone', w: 44, h: 86 }, { type: 'glass', w: 44, h: 48 }, { type: 'crystal', w: 44, h: 48 }]),
      ...stackColumn(590, [{ type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 48, h: 50 }, { type: 'glass', w: 44, h: 48 }]),
      ...stackColumn(675, [{ type: 'stone', w: 44, h: 86 }, { type: 'lightning', w: 48, h: 48 }, { type: 'tnt', w: 46, h: 46 }]),
      ...stackColumn(760, [{ type: 'paint', w: 46, h: 54, paintColor: '#FF4D8D' }, { type: 'crystal', w: 48, h: 50 }, { type: 'glass', w: 44, h: 48 }]),
      ...stackColumn(840, [{ type: 'stone', w: 44, h: 86 }, { type: 'crystal', w: 44, h: 48 }]),
    ],
  },

  // STAGE 13: Twilight Spire — Prism Towers
  {
    id: 13,
    name: 'Starlight Spires',
    biome: 'twilight',
    shots: 5,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(520, [{ type: 'stone', w: 42, h: 76 }, { type: 'crystal', w: 44, h: 48 }, { type: 'glass', w: 42, h: 48 }, { type: 'lightning', w: 44, h: 44 }]),
      ...stackColumn(645, [{ type: 'tnt', w: 48, h: 48 }, { type: 'paint', w: 46, h: 54, paintColor: '#4CC9F0' }, { type: 'crystal', w: 48, h: 48 }, { type: 'glass', w: 44, h: 46 }]),
      ...stackColumn(770, [{ type: 'stone', w: 42, h: 76 }, { type: 'crystal', w: 44, h: 48 }, { type: 'glass', w: 42, h: 48 }, { type: 'lightning', w: 44, h: 44 }]),
    ],
  },

  // STAGE 14: Chain Reactor
  {
    id: 14,
    name: 'Chain Reactor',
    biome: 'twilight',
    shots: 4,
    freeAmmo: [],
    tip: '',
    blocks: [
      ...stackColumn(530, [{ type: 'lightning', w: 48, h: 48 }, { type: 'crystal', w: 48, h: 48 }, { type: 'tnt', w: 46, h: 46 }]),
      ...stackColumn(625, [{ type: 'stone', w: 44, h: 74 }, { type: 'glass', w: 44, h: 48 }, { type: 'paint', w: 46, h: 54, paintColor: '#B55CFF' }]),
      ...stackColumn(720, [{ type: 'tnt', w: 48, h: 48 }, { type: 'lightning', w: 48, h: 48 }, { type: 'crystal', w: 46, h: 48 }]),
      ...stackColumn(815, [{ type: 'stone', w: 44, h: 74 }, { type: 'glass', w: 44, h: 48 }, { type: 'crystal', w: 46, h: 48 }]),
    ],
  },

  // STAGE 15: Nebula Vault
  {
    id: 15,
    name: 'Nebula Vault',
    biome: 'twilight',
    shots: 5,
    freeAmmo: ['mega'],
    tip: '',
    blocks: [
      ...stackColumn(535, [{ type: 'stone', w: 46, h: 96 }]),
      ...stackColumn(645, [{ type: 'crystal', w: 48, h: 48 }, { type: 'tnt', w: 48, h: 48 }]),
      ...stackColumn(755, [{ type: 'stone', w: 46, h: 96 }]),
      beam('stone', 645, ARENA.groundY - 96, 270, 24),
      ...stackColumn(565, [{ type: 'lightning', w: 48, h: 48 }, { type: 'glass', w: 44, h: 48 }], ARENA.groundY - 120),
      ...stackColumn(645, [{ type: 'paint', w: 46, h: 54, paintColor: '#32E875' }, { type: 'crystal', w: 48, h: 48 }], ARENA.groundY - 120),
      ...stackColumn(725, [{ type: 'lightning', w: 48, h: 48 }, { type: 'glass', w: 44, h: 48 }], ARENA.groundY - 120),
    ],
  },

  // STAGE 16: Crystal Dominoes
  {
    id: 16,
    name: 'Crystal Dominoes',
    biome: 'twilight',
    shots: 5,
    freeAmmo: ['splitter'],
    tip: '',
    blocks: [
      ...stackColumn(500, [{ type: 'glass', w: 38, h: 78 }, { type: 'crystal', w: 42, h: 46 }]),
      ...stackColumn(575, [{ type: 'crystal', w: 38, h: 86 }, { type: 'lightning', w: 44, h: 46 }]),
      ...stackColumn(650, [{ type: 'stone', w: 38, h: 94 }, { type: 'tnt', w: 46, h: 46 }]),
      ...stackColumn(725, [{ type: 'crystal', w: 38, h: 86 }, { type: 'paint', w: 44, h: 52, paintColor: '#FF4D8D' }]),
      ...stackColumn(800, [{ type: 'glass', w: 38, h: 78 }, { type: 'crystal', w: 42, h: 46 }]),
    ],
  },

  // STAGE 17: Astral Keep
  {
    id: 17,
    name: 'Astral Keep',
    biome: 'twilight',
    shots: 5,
    freeAmmo: ['mega', 'splitter'],
    tip: '',
    blocks: [
      ...stackColumn(515, [{ type: 'stone', w: 44, h: 84 }, { type: 'lightning', w: 46, h: 48 }, { type: 'glass', w: 44, h: 48 }]),
      ...stackColumn(605, [{ type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 48, h: 50 }, { type: 'paint', w: 46, h: 54, paintColor: '#FFB82E' }]),
      ...stackColumn(695, [{ type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 48, h: 50 }, { type: 'paint', w: 46, h: 54, paintColor: '#4CC9F0' }]),
      ...stackColumn(785, [{ type: 'stone', w: 44, h: 84 }, { type: 'lightning', w: 46, h: 48 }, { type: 'glass', w: 44, h: 48 }]),
      beam('crystal', 650, ARENA.groundY - 180, 220, 22),
      { type: 'crystal', x: 650, y: ARENA.groundY - 202 - 26, w: 54, h: 52 },
    ],
  },

  // STAGE 18: Grand Nova Citadel
  {
    id: 18,
    name: 'Nova Citadel',
    biome: 'twilight',
    shots: 6,
    freeAmmo: ['mega', 'splitter'],
    tip: '',
    blocks: [
      ...stackColumn(505, [{ type: 'stone', w: 44, h: 88 }, { type: 'glass', w: 44, h: 48 }, { type: 'crystal', w: 44, h: 48 }]),
      ...stackColumn(590, [{ type: 'lightning', w: 48, h: 48 }, { type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 46, h: 48 }, { type: 'glass', w: 42, h: 46 }]),
      ...stackColumn(675, [{ type: 'stone', w: 46, h: 88 }, { type: 'paint', w: 46, h: 54, paintColor: '#FF4D8D' }, { type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 48, h: 48 }]),
      ...stackColumn(760, [{ type: 'lightning', w: 48, h: 48 }, { type: 'tnt', w: 48, h: 48 }, { type: 'crystal', w: 46, h: 48 }, { type: 'glass', w: 42, h: 46 }]),
      ...stackColumn(840, [{ type: 'stone', w: 44, h: 88 }, { type: 'glass', w: 44, h: 48 }, { type: 'crystal', w: 44, h: 48 }]),
    ],
  },
];

// Deterministic PRNG for Endless Demolition Mode
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateEndlessWave(wave) {
  const rng = mulberry32(wave * 7919 + 1337);
  const biomeKeys = ['foundry', 'sunset', 'twilight'];
  const biome = biomeKeys[(wave - 1) % biomeKeys.length];
  const cols = Math.min(5, 3 + Math.floor((wave - 1) / 3));
  const spacing = cols >= 5 ? 82 : 95;
  const startX = 665 - ((cols - 1) * spacing) / 2;
  const blocks = [];

  for (let c = 0; c < cols; c++) {
    const x = Math.round(startX + c * spacing);
    const height = 2 + Math.floor(rng() * 2) + (wave >= 4 ? 1 : 0);
    const specs = [];
    for (let r = 0; r < Math.min(4, height); r++) {
      const roll = rng();
      let type = 'crystal';
      if (r === 0 && roll < 0.30) type = 'stone';
      else if (roll < 0.45) type = 'glass';
      else if (roll < 0.65) type = 'crystal';
      else if (roll < 0.78) type = 'paint';
      else if (roll < 0.90) type = 'lightning';
      else type = 'tnt';

      const w = type === 'stone' ? 46 : 46;
      const h = type === 'stone' ? 68 : type === 'paint' ? 54 : 48;
      specs.push({
        type,
        w,
        h,
        paintColor: type === 'paint' ? PAINT_COLORS[Math.floor(rng() * PAINT_COLORS.length)] : undefined,
      });
    }
    blocks.push(...stackColumn(x, specs));
  }

  // Guarantee at least one TNT or Lightning core for fun chain reactions
  if (!blocks.some((b) => b.type === 'tnt' || b.type === 'lightning') && blocks.length > 0) {
    const idx = Math.floor(blocks.length / 2);
    blocks[idx].type = wave % 2 === 0 ? 'lightning' : 'tnt';
  }

  return {
    id: wave,
    name: `Wave ${wave}`,
    biome,
    shots: Math.min(6, 4 + Math.floor(wave / 4)),
    freeAmmo: wave % 3 === 0 ? ['splitter'] : wave % 5 === 0 ? ['mega'] : [],
    tip: '',
    blocks,
  };
}
