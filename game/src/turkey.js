// The turkey: a plucky bird running for its life.
import { CFG } from "./config.js";

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 170; // fixed-ish running lane; arrows nudge it
    this.y = CFG.GROUND_Y;
    this.vy = 0;
    this.w = 56;
    this.h = 48;
    this.onGround = true;
    this.hiding = false; // crouched low
    this.concealed = false; // hidden behind a hay bale
    this.invuln = 0;
    this.runPhase = 0;
    this.stumble = 0;
  }

  get feetY() {
    return this.y + this.h / 2;
  }

  // AABB used for collisions; hiding makes the bird shorter.
  get box() {
    const h = this.hiding ? this.h * 0.62 : this.h;
    return {
      x: this.x - this.w / 2 + 6,
      y: this.y - h / 2,
      w: this.w - 12,
      h,
    };
  }

  update(dt, input, world) {
    this.invuln = Math.max(0, this.invuln - dt);
    this.stumble = Math.max(0, this.stumble - dt);

    // Nudge the running lane left/right.
    const mx = input.moveX;
    this.x += mx * 170 * dt;
    this.x = Math.max(70, Math.min(400, this.x));

    // Jump.
    if (input.jumpPressed && this.onGround && !this.hiding) {
      this.vy = CFG.JUMP_V;
      this.onGround = false;
      this.hiding = false;
      world.audio.jump();
    }

    // Gravity.
    if (!this.onGround) {
      this.vy += CFG.GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.feetY >= CFG.GROUND_Y) {
        this.y = CFG.GROUND_Y - this.h / 2;
        this.vy = 0;
        this.onGround = true;
      }
    }

    // Hide: only works while crouched against a hay bale.
    const wantHide = input.hideHeld && this.onGround;
    this.hiding = wantHide;
    this.concealed = wantHide && world.nearBale(this);

    // Running animation advances with world speed.
    this.runPhase += dt * (world.speed / 28);
  }

  draw(ctx, t) {
    // Flash while invulnerable after a hit.
    if (this.invuln > 0 && Math.floor(t * 14) % 2 === 0) return;

    const squash = this.hiding ? 0.62 : 1;
    const bob = this.onGround && !this.hiding ? Math.sin(this.runPhase) * 3 : 0;
    const cx = this.x;
    const cy = this.y + bob;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, squash);

    // Tail feather fan (behind the body).
    const featherCols = ["#c2571b", "#e07b39", "#a34d12", "#eda14f", "#8f3d0e"];
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = featherCols[i];
      ctx.beginPath();
      ctx.ellipse(-26, -6, 20, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#f4d58d";
      ctx.beginPath();
      ctx.ellipse(-40, -6, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body.
    ctx.fillStyle = "#7a4a21";
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    // Belly patch.
    ctx.fillStyle = "#a9713f";
    ctx.beginPath();
    ctx.ellipse(4, 6, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Wing (flaps while running).
    const flap = this.onGround ? Math.sin(this.runPhase * 2) * 0.35 : -0.5;
    ctx.save();
    ctx.translate(-2, -2);
    ctx.rotate(flap);
    ctx.fillStyle = "#5e3617";
    ctx.beginPath();
    ctx.ellipse(-4, 0, 15, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Neck + head.
    ctx.fillStyle = "#7a4a21";
    ctx.fillRect(14, -30, 10, 18);
    ctx.fillStyle = "#e8dcc3";
    ctx.beginPath();
    ctx.arc(20, -32, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak.
    ctx.fillStyle = "#e8963c";
    ctx.beginPath();
    ctx.moveTo(28, -34);
    ctx.lineTo(40, -30);
    ctx.lineTo(28, -27);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = "#c0392b";
    ctx.beginPath();
    ctx.ellipse(28, -24, 3.5, 6, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = "#1c1410";
    ctx.beginPath();
    ctx.arc(22, -35, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(23, -36, 0.9, 0, Math.PI * 2);
    ctx.fill();

    // Legs.
    const step = this.onGround && !this.hiding ? Math.sin(this.runPhase) * 7 : 0;
    ctx.strokeStyle = "#e8963c";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(-6 + step, 26);
    ctx.moveTo(8, 16);
    ctx.lineTo(8 - step, 26);
    ctx.stroke();

    ctx.restore();
  }
}
