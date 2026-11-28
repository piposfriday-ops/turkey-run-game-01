// Turkey Run: Thanksgiving Escape — game states, loop, scoring,
// screenshot hooks (?shot=start|play|end, ?seed=N).
import { CFG } from "./config.js";
import { Input } from "./input.js";
import { AudioSys } from "./audio.js";
import { Turkey } from "./turkey.js";
import { Farmer } from "./farmer.js";
import { World } from "./world.js";
import {
  drawBackground,
  drawEntity,
  drawHUD,
  drawTitle,
  drawEnd,
} from "./render.js";

const params = new URLSearchParams(window.location.search);
const SHOT = params.get("shot"); // start | play | end | null
const SEED = Number(params.get("seed") || "7");

const START_BTN = { x: CFG.W / 2 - 120, y: 392, w: 240, h: 58 };
const MUTE_BTN = { x: CFG.W - 24, y: 22, r: 18 };

function inRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

class Game {
  constructor() {
    this.canvas = document.getElementById("game");
    this.ctx = this.canvas.getContext("2d");
    this.input = new Input(this.canvas);
    this.audio = new AudioSys();
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(this.audio, SEED);
    this.state = "title"; // title | play | caught | escaped
    this.score = 0;
    this.lives = CFG.START_LIVES;
    this.best = 0;
    try {
      this.best = Number(window.localStorage.getItem(CFG.BEST_KEY) || "0");
    } catch {
      this.best = 0;
    }
    this.paused = false;
    this.time = 0;
    this.endLine = "";
    this.lastStage = 0;
  }

  reset(seed) {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset(seed);
    this.score = 0;
    this.lives = CFG.START_LIVES;
    this.paused = false;
    this.lastStage = 0;
    this.endLine = "";
  }

  start() {
    this.audio.ensure();
    this.audio.click();
    this.audio.gobble();
    this.reset((Date.now() % 2147483647) || 7);
    this.state = "play";
  }

  finish(escaped) {
    this.state = escaped ? "escaped" : "caught";
    if (escaped) {
      this.score += 500;
      this.audio.fanfare();
      this.endLine = "The woods are yours — happy Thanksgiving, free bird!";
    } else {
      this.audio.alarm();
      this.endLine = `Caught ${Math.floor(this.world.distance)} m from the farm — so close to the woods!`;
    }
    // Whole-number scores only: the distance tick accrues as a float.
    this.score = Math.floor(this.score);
    if (this.score > this.best) {
      this.best = this.score;
      try {
        window.localStorage.setItem(CFG.BEST_KEY, String(this.best));
      } catch {
        /* storage unavailable */
      }
    }
  }

  update(dt) {
    this.time += dt;

    // Clicks: mute toggle works everywhere; buttons per state.
    let click;
    while ((click = this.input.click())) {
      const dx = click.x - MUTE_BTN.x;
      const dy = click.y - MUTE_BTN.y;
      if (dx * dx + dy * dy <= MUTE_BTN.r * MUTE_BTN.r) {
        this.audio.ensure();
        this.audio.toggleMute();
        continue;
      }
      if (this.state === "title" && inRect(click, START_BTN)) this.start();
      else if (
        (this.state === "caught" || this.state === "escaped") &&
        inRect(click, START_BTN)
      ) {
        this.start();
      }
    }

    if (this.input.pressed("KeyM")) {
      this.audio.ensure();
      this.audio.toggleMute();
    }

    if (this.state === "title") {
      if (this.input.anyPressed(["Enter", "Space"])) this.start();
      return;
    }
    if (this.state === "caught" || this.state === "escaped") {
      if (this.input.anyPressed(["KeyR", "Enter", "Space"])) this.start();
      return;
    }

    // Playing.
    if (this.input.pressed("KeyP")) this.paused = !this.paused;
    if (this.paused) return;

    this.turkey.update(dt, this.input, this.world);
    this.farmer.update(dt, this.turkey, this.world);
    const { hits, picked } = this.world.update(dt, this.turkey, this.farmer);

    if (picked > 0) {
      this.world.cornGot += picked;
      this.score += picked * CFG.CORN_SCORE;
      this.audio.pickup();
      // A corn boost nudges the farmer back a touch.
      this.farmer.gap = Math.min(560, this.farmer.gap + 6 * picked);
    }

    // Stage-clear bonus.
    if (this.world.stageIndex > this.lastStage) {
      this.lastStage = this.world.stageIndex;
      this.score += CFG.STAGE_BONUS;
    }

    // Score ticks up with distance.
    this.score += this.world.speed * dt * 0.02;

    for (const kind of hits) {
      this.lives -= 1;
      this.turkey.invuln = CFG.INVULN_S;
      this.turkey.stumble = 0.5;
      this.farmer.lunge();
      this.audio.hit();
      if (this.lives <= 0) {
        this.finish(false);
        return;
      }
    }

    if (this.farmer.caught) {
      this.finish(false);
      return;
    }
    if (this.world.distance >= CFG.ESCAPE_M) {
      this.finish(true);
    }
  }

  render() {
    const ctx = this.ctx;
    const stage = this.world.stage;
    drawBackground(ctx, stage, this.world.distance, this.time);

    if (this.state === "title") {
      // A quiet farm scene behind the title: turkey idling, farmer far off.
      this.turkey.draw(ctx, this.time);
      drawTitle(ctx, this.best);
      return;
    }

    for (const e of this.world.entities) drawEntity(ctx, e, this.time);

    // The turkey hides *behind* the bale: draw the bale again over it.
    const hiddenBale =
      this.turkey.concealed &&
      this.world.entities.find((e) => e.type === "hay");
    this.turkey.draw(ctx, this.time);
    if (hiddenBale) drawEntity(ctx, hiddenBale, this.time);
    this.farmer.draw(ctx, this.time);

    if (this.state === "play") {
      drawHUD(ctx, this);
      if (this.paused) {
        ctx.save();
        ctx.font = "bold 40px Georgia, serif";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff3d6";
        ctx.strokeStyle = "rgba(60,25,8,0.9)";
        ctx.lineWidth = 6;
        ctx.strokeText("Paused — press P", CFG.W / 2, CFG.H / 2);
        ctx.fillText("Paused — press P", CFG.W / 2, CFG.H / 2);
        ctx.restore();
      }
      return;
    }

    // End screens.
    drawHUD(ctx, this);
    drawEnd(
      ctx,
      this.endLine,
      Math.floor(this.score),
      this.best,
      this.world.distance,
      this.state === "escaped"
    );
  }

  frame(now) {
    const dt = Math.min(0.033, (now - (this.lastNow || now)) / 1000 || 0.016);
    this.lastNow = now;
    this.update(dt);
    this.render();
    this.input.endFrame();
    requestAnimationFrame((n) => this.frame(n));
  }

  // Deterministic one-frame renders for screenshots (?shot=...).
  shot() {
    if (SHOT === "start") {
      this.state = "title";
      this.best = 1250;
      this.world.reset(7);
      this.render();
    } else if (SHOT === "play") {
      this.state = "play";
      this.world.kitchenScene();
      this.score = 1240;
      this.lives = 3;
      this.turkey.x = 170;
      this.turkey.y = CFG.GROUND_Y - 120; // mid-jump over the fence
      this.turkey.vy = -260;
      this.turkey.onGround = false;
      this.turkey.runPhase = 1.2;
      this.farmer.gap = 120;
      this.farmer.runPhase = 0.8;
      this.time = 12.4;
      this.render();
    } else if (SHOT === "end") {
      this.state = "caught";
      this.world.demoScene();
      this.world.distance = 961;
      this.score = 1340;
      this.best = 1340;
      this.lives = 0;
      this.turkey.x = 170;
      this.farmer.gap = 0;
      this.endLine =
        "Caught 961 m from the farm — so close to the woods!";
      this.time = 12.4;
      this.render();
    }
  }
}

const game = new Game();
if (SHOT) {
  game.shot();
  document.title = `Turkey Run — shot ${SHOT}`;
} else {
  requestAnimationFrame((n) => game.frame(n));
}
