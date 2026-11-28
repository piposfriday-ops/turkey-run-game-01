// Turkey Run: Thanksgiving Escape — tuning and stage table.
// All numbers are in canvas pixels / seconds unless noted.
export const CFG = {
  W: 960,
  H: 540,
  GROUND_Y: 470, // top of the ground strip
  GRAVITY: 2000,
  JUMP_V: -660,
  BASE_SPEED: 235, // px/s of world scroll at distance 0
  SPEED_PER_M: 0.085, // extra px/s per metre run
  STAGE_SPEED_BONUS: 26, // extra px/s per stage
  RUN_BOOST: 55, // extra px/s while holding Right / D
  RUN_SLOW: 70, // less px/s while holding Left / A
  ESCAPE_M: 1800, // metres to reach the woods and win
  START_LIVES: 3,
  INVULN_S: 1.4, // seconds of flashing safety after a hit
  CORN_SCORE: 25,
  STAGE_BONUS: 200,
  FARMER_START_GAP: 300, // px behind the turkey at the start
  FARMER_BASE: 205, // farmer chase speed px/s
  FARMER_PER_STAGE: 16,
  FARMER_PER_M: 0.02,
  SEARCH_TIME: 1.5, // seconds the farmer sniffs around a hay bale
  SEARCH_GAP_BONUS: 55, // px the farmer loses while confused
  STUMBLE_GAP: 70, // px the farmer gains when the turkey is hit
  HIDE_GAP: 320, // farmer must be this close to start searching
  BEST_KEY: "turkeyRunBest",
};

// Stages of the escape. `until` is the distance (m) where the stage ends.
export const STAGES = [
  {
    name: "Farmyard",
    until: 600,
    skyTop: "#f7b267",
    skyBot: "#f4845f",
    ground: "#8a5a2b",
    grass: "#c98f2e",
    tag: "The farmyard — run!",
  },
  {
    name: "Barn",
    until: 1200,
    skyTop: "#e07a4e",
    skyBot: "#8e4a2f",
    ground: "#6e4423",
    grass: "#a8763a",
    tag: "Into the barn — mind the knives!",
  },
  {
    name: "Kitchen",
    until: 1800,
    skyTop: "#7c3f2c",
    skyBot: "#3d2233",
    ground: "#4a2c22",
    grass: "#7a4a30",
    tag: "The kitchen — the oven is lit!",
  },
];

// What can spawn in each stage: [type, weight]. Higher weight = more common.
export const SPAWNS = [
  // farmyard
  [
    ["fence", 3],
    ["hay", 3],
    ["corn", 4],
    ["pumpkin", 2],
  ],
  // barn
  [
    ["fence", 3],
    ["hay", 2],
    ["corn", 3],
    ["knife", 3],
    ["pumpkin", 1],
  ],
  // kitchen
  [
    ["fence", 2],
    ["hay", 1],
    ["corn", 3],
    ["knife", 4],
    ["oven", 3],
  ],
];

// Deterministic RNG (mulberry32) so ?seed= replays the same run.
export function makeRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
