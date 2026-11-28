// Turkey Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales
// it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 618 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

export const TURKEY = {
  x: 220,
  width: 64,
  height: 52,
  jumpSpeed: 840,
  doubleJumpSpeed: 720,
  gravity: 1800,
  maxFall: 900,
  invulnerable: 1.6,
};

export const LIVES = 3;

/** Metres the turkey must cover to reach the woods and escape. */
export const ESCAPE_DISTANCE = 1000;

/** World speed in px/s at the start, and how much each stage adds. */
export const SPEED = { start: 340, perStage: 55, dash: 260 };

/** Stages by distance: farmyard, barn, then the kitchen. */
export const STAGES = [
  { name: 'THE FARMYARD', from: 0, to: 300 },
  { name: 'THE BARN', from: 300, to: 650 },
  { name: 'THE KITCHEN', from: 650, to: 1000 },
];

export const OBSTACLE = {
  fence: { width: 34, height: 64, points: 5 },
  hay: { width: 62, height: 78, points: 5 },
  oven: { width: 84, height: 96, points: 10 },
  knife: { width: 26, height: 120, points: 10 },
};

export const CORN = { size: 26, points: 10 };

/** The swinging carving knife: hung from a beam, its tip sweeps near
 * the ground. The same numbers drive the world and the drawing. */
export const KNIFE = { pivotY: 380, length: 235, rate: 1.4, amplitude: 0.35 };

/** Seconds between obstacle spawns, shrinking as stages advance.
 * Kept roomy enough that one jump always lands before the next
 * obstacle arrives: a jump lasts about 0.76 s. */
export const SPAWN = { start: 1.5, perStage: -0.14, min: 0.7, jitter: 0.3 };

export const PALETTE = {
  skyTop: '#2e1a3d',
  skyMid: '#b34a2e',
  skyLow: '#e8a33c',
  sun: '#ffd76a',
  hillFar: '#7a4a2e',
  hillNear: '#5d3a22',
  ground: '#4a2f1a',
  groundTop: '#8a5a2e',
  barn: '#7a2e22',
  barnRoof: '#4a1e16',
  kitchenWall: '#3d2b4a',
  tile: '#54405e',
  turkey: '#8a5230',
  turkeyDark: '#6b3d22',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c94f32'],
  head: '#d9c9b8',
  wattle: '#e5534b',
  beak: '#f2a93b',
  farmerHat: '#f2e3c2',
  farmerShirt: '#3d6b8e',
  farmerPants: '#2e4a63',
  farmerSkin: '#e8b98a',
  fence: '#a9804e',
  hay: '#e0aa4e',
  hayDark: '#b9822e',
  oven: '#3a3f4a',
  ovenDoor: '#22262e',
  ovenFire: '#ff7a2e',
  knifeBlade: '#d9dde3',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  panel: 'rgba(20, 12, 8, 0.82)',
  text: '#fff3e0',
  muted: '#ffcc80',
  heart: '#e5534b',
};

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'turkey-run.best';
