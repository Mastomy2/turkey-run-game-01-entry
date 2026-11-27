// Every tuning number and colour for Turkey Run: The Great Escape, in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Distance, in metres, the turkey must cover to reach the forest gate and escape. */
export const GOAL_METRES = 1200;

export const TURKEY = {
  x: 300,
  width: 92,
  height: 78,
  jumpVelocity: -1000,
  gravity: 2000,
  slideHeight: 44,
};

/** The farmer starts this far behind the turkey, in pixels; 0 means caught. */
export const FARMER = {
  gapStart: 260,
  gapMin: 150,
  gapMax: 420,
  /** Pixels the farmer closes on every hit. */
  lunge: 95,
  /** Pixels the farmer falls back for every 100 m run clean. */
  driftBack: 6,
};

export const LIVES = 3;

/** Speed in px/s at the start, growing with distance. */
export const SPEED = { start: 330, perMetre: 0.16, max: 620 };

export const OBSTACLE = {
  /** Seconds between spawns at the start, shrinking as the run goes on. */
  intervalStart: 1.25,
  intervalEnd: 0.55,
  /** A knife flies at head height; slide under it. An oven, fence or hay bale sits on the ground; jump it. */
  kinds: ['oven', 'knife', 'fence', 'hay', 'pumpkin'],
};

export const PICKUP = {
  cornPoints: 10,
  featherPoints: 50,
  cornInterval: 1.7,
  featherEveryMetres: 260,
};

/** How many obstacles / pickups / particles can exist at once; pools are allocated once, at boot. */
export const POOL_SIZE = 96;

export const PALETTE = {
  skyTop: '#2b1d4e',
  skyMid: '#b34a2e',
  skyLow: '#f2a541',
  sun: '#ffd97a',
  sunGlow: 'rgba(255, 217, 122, 0.35)',
  cloud: 'rgba(255, 235, 205, 0.85)',
  hillFar: '#7a4a2b',
  hillNear: '#5d3a22',
  barn: '#8e2f24',
  barnRoof: '#5e1f16',
  ground: '#6b4423',
  grass: '#7d9b3a',
  grassDark: '#5f7a2c',
  fence: '#8a5a30',
  turkeyBody: '#8a5230',
  turkeyBelly: '#c98d54',
  turkeyTail: ['#b5502a', '#d2691e', '#e8a33c', '#8e2f24', '#c97b2d'],
  turkeyHead: '#f2ede4',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a541',
  turkeyLeg: '#e88f2a',
  bandana: '#c0392b',
  farmerShirt: '#4a7fb5',
  farmerOveralls: '#3a5a8a',
  farmerSkin: '#e8b98a',
  farmerHat: '#e8c96a',
  oven: '#3d3d46',
  ovenGlow: '#ff7a1a',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#5e1f16',
  hay: '#e8c96a',
  hayDark: '#c9a13c',
  pumpkin: '#e8722a',
  corn: '#f2c94c',
  feather: '#ffd97a',
  panel: 'rgba(24, 14, 8, 0.72)',
  panelEdge: '#f2a541',
  text: '#fff6e6',
  muted: '#e8c9a0',
  danger: '#ff5a3c',
  safe: '#7ddb6a',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best distance is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
