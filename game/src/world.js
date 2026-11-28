// The world: scrolling farmyard -> barn -> kitchen, obstacles, corn,
// hay bales to hide behind, and collision checks.
import { CFG, STAGES, SPAWNS, makeRng } from "./config.js";

const ENT = {
  fence: { w: 34, h: 52 },
  hay: { w: 74, h: 52 },
  oven: { w: 96, h: 84 },
  knife: { w: 26, h: 88 },
  corn: { w: 30, h: 34 },
  pumpkin: { w: 44, h: 34 },
};

export class World {
  constructor(audio, seed) {
    this.audio = audio;
    this.reset(seed);
  }

  reset(seed) {
    this.rng = makeRng(seed >>> 0 || 1);
    this.distance = 0; // metres
    this.speed = CFG.BASE_SPEED;
    this.entities = [];
    this.spawnIn = 420; // px until the next spawn
    this.stageIndex = 0;
    this.cornGot = 0;
    this.banner = null; // {text, t} stage-change banner
    this.time = 0;
  }

  get stage() {
    return STAGES[this.stageIndex];
  }

  get stageName() {
    return this.stage.name;
  }

  update(dt, turkey, farmer) {
    this.time += dt;
    if (this.banner) {
      this.banner.t -= dt;
      if (this.banner.t <= 0) this.banner = null;
    }

    // Speed grows with distance and stage; Right/D gives a boost.
    const boost =
      (turkey.x - 170) * 0.35 > 0 ? CFG.RUN_BOOST : 0;
    this.speed =
      CFG.BASE_SPEED +
      CFG.SPEED_PER_M * this.distance +
      CFG.STAGE_SPEED_BONUS * this.stageIndex +
      boost;
    const dx = this.speed * dt;
    this.distance += dx / 50;

    // Stage changes.
    while (
      this.stageIndex < STAGES.length - 1 &&
      this.distance >= STAGES[this.stageIndex].until
    ) {
      this.stageIndex++;
      this.banner = { text: STAGES[this.stageIndex].tag, t: 2.2 };
      this.audio.stageSting();
    }

    // Spawn ahead.
    this.spawnIn -= dx;
    if (this.spawnIn <= 0) {
      this.spawn();
      const gap = 300 + this.rng() * 260 - this.stageIndex * 25;
      this.spawnIn = Math.max(210, gap);
    }

    // Move everything left; drop what left the screen.
    for (const e of this.entities) {
      e.x -= dx;
      if (e.type === "knife") {
        e.swing += dt * e.swingSpeed;
      }
    }
    this.entities = this.entities.filter((e) => e.x > -140);

    // Collisions. Returns { hits, picked } for the game to score.
    const hits = [];
    let picked = 0;
    const tb = turkey.box;
    for (const e of this.entities) {
      const b = this.boxOf(e);
      if (!this.overlap(tb, b)) continue;
      if (e.type === "corn") {
        if (!e.got) {
          e.got = true;
          picked++;
        }
      } else if (e.type === "pumpkin") {
        // Decor you can hop over; harmless.
      } else if (e.type === "hay") {
        // Not a hazard: a place to hide.
      } else if (turkey.invuln <= 0) {
        hits.push(e.type);
        e.hit = true;
      }
    }
    this.entities = this.entities.filter((e) => !e.got);
    return { hits, picked };
  }

  boxOf(e) {
    const s = ENT[e.type];
    if (e.type === "knife") {
      // The blade hangs from the swing pivot; its danger zone follows it.
      const swing = Math.sin(e.swing) * 0.55;
      const px = e.x + Math.sin(swing) * 46;
      return { x: px - 11, y: e.y - 10, w: 22, h: 84 };
    }
    if (e.type === "oven") {
      // Only the glowing mouth burns; the body is solid-ish but the
      // mouth is the hit zone.
      return { x: e.x - s.w / 2 + 8, y: e.y - 46, w: s.w - 16, h: 46 };
    }
    return { x: e.x - s.w / 2, y: e.y - s.h, w: s.w, h: s.h };
  }

  overlap(a, b) {
    return (
      a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
    );
  }

  // Is the turkey overlapping a hay bale it can hide behind?
  nearBale(turkey) {
    const tb = turkey.box;
    return this.entities.some(
      (e) => e.type === "hay" && this.overlap(tb, this.boxOf(e))
    );
  }

  spawn() {
    const table = SPAWNS[this.stageIndex];
    let total = 0;
    for (const [, w] of table) total += w;
    let roll = this.rng() * total;
    let type = table[0][0];
    for (const [t, w] of table) {
      roll -= w;
      if (roll <= 0) {
        type = t;
        break;
      }
    }
    const e = { type, x: CFG.W + 90, y: CFG.GROUND_Y };
    if (type === "knife") {
      e.y = 150;
      e.swing = this.rng() * Math.PI * 2;
      e.swingSpeed = 2.2 + this.rng() * 1.2 + this.stageIndex * 0.5;
    }
    if (type === "corn") {
      // Corn comes in little rows of 3.
      for (let i = 0; i < 3; i++) {
        this.entities.push({
          type: "corn",
          x: CFG.W + 90 + i * 46,
          y: CFG.GROUND_Y - (i % 2 === 0 ? 0 : 52),
        });
      }
      return;
    }
    this.entities.push(e);
  }

  // A fixed, hand-placed scene for the ?shot=play screenshot.
  demoScene() {
    this.reset(7);
    this.distance = 742;
    this.stageIndex = 1;
    this.speed = CFG.BASE_SPEED + CFG.SPEED_PER_M * 742 + CFG.STAGE_SPEED_BONUS;
    this.cornGot = 12;
    this.entities = [
      { type: "hay", x: 300, y: CFG.GROUND_Y },
      { type: "fence", x: 272, y: CFG.GROUND_Y },
      { type: "corn", x: 640, y: CFG.GROUND_Y },
      { type: "corn", x: 686, y: CFG.GROUND_Y - 52 },
      { type: "corn", x: 732, y: CFG.GROUND_Y },
      { type: "knife", x: 830, y: 150, swing: 0.6, swingSpeed: 2.6 },
      { type: "pumpkin", x: 900, y: CFG.GROUND_Y },
    ];
  }

  // Kitchen-stage scene for the ?shot=play screenshot: the lit oven
  // (the brief's first dodge target) must be visible alongside the knife.
  // The end shot keeps using demoScene(), so it is untouched.
  kitchenScene() {
    this.reset(7);
    this.distance = 1250;
    this.stageIndex = 2;
    this.speed =
      CFG.BASE_SPEED + CFG.SPEED_PER_M * 1250 + CFG.STAGE_SPEED_BONUS * 2;
    this.cornGot = 12;
    this.entities = [
      { type: "hay", x: 300, y: CFG.GROUND_Y },
      { type: "fence", x: 272, y: CFG.GROUND_Y },
      { type: "oven", x: 560, y: CFG.GROUND_Y },
      { type: "corn", x: 640, y: CFG.GROUND_Y },
      { type: "corn", x: 686, y: CFG.GROUND_Y - 52 },
      { type: "corn", x: 732, y: CFG.GROUND_Y },
      { type: "knife", x: 830, y: 150, swing: 0.6, swingSpeed: 2.6 },
    ];
  }
}
