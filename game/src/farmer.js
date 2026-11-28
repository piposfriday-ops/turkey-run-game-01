// The farmer: chases, searches hay bales when the turkey hides, and
// corners the bird in the kitchen. `gap` is px behind the turkey.
import { CFG } from "./config.js";

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gap = CFG.FARMER_START_GAP;
    this.state = "chase"; // chase | search
    this.searchT = 0;
    this.runPhase = 0;
    this.shoutT = 0;
  }

  get x() {
    return 170 - this.gap;
  }

  update(dt, turkey, world) {
    this.runPhase += dt * (world.speed / 26);
    this.shoutT = Math.max(0, this.shoutT - dt);

    const farmerSpeed =
      CFG.FARMER_BASE +
      CFG.FARMER_PER_STAGE * world.stageIndex +
      CFG.FARMER_PER_M * world.distance;

    if (this.state === "search") {
      // Stopped, sniffing around the bale. The turkey can slip away.
      this.searchT -= dt;
      this.gap += 26 * dt; // farmer shuffles back, confused
      if (this.searchT <= 0) {
        this.state = "chase";
        this.gap += CFG.SEARCH_GAP_BONUS;
        this.shoutT = 0.8;
      }
      return;
    }

    // Turkey hidden behind a bale close by: farmer stops to search.
    if (turkey.concealed && this.gap < CFG.HIDE_GAP) {
      this.state = "search";
      this.searchT = CFG.SEARCH_TIME;
      world.audio.alarm();
      return;
    }

    // Chase: gap closes by the speed difference; the turkey's own pace
    // is the world speed plus its left/right nudge.
    const turkeyPace = world.speed + (turkey.x - 170) * 0.35;
    this.gap += (farmerSpeed - turkeyPace) * dt;
    this.gap = Math.max(0, Math.min(560, this.gap));

    if (this.gap < 130 && this.shoutT <= 0) {
      this.shoutT = 2.2;
    }
  }

  // Called when the turkey is hit: the farmer lunges closer.
  lunge() {
    if (this.state === "chase") this.gap = Math.max(0, this.gap - CFG.STUMBLE_GAP);
  }

  get caught() {
    return this.gap <= 0;
  }

  draw(ctx, t) {
    const x = this.x;
    if (x < -90) return; // off-screen left, still a threat on the HUD
    const groundY = CFG.GROUND_Y;
    const step = Math.sin(this.runPhase) * 8;

    ctx.save();
    ctx.translate(x, groundY);

    // Legs (running).
    ctx.strokeStyle = "#3a3f4a";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-6, -34);
    ctx.lineTo(-6 + step, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - step, 0);
    ctx.stroke();

    // Overalls.
    ctx.fillStyle = "#33507e";
    ctx.fillRect(-14, -72, 28, 40);
    ctx.fillStyle = "#33507e";
    ctx.fillRect(-14, -72, 8, 14);
    ctx.fillRect(6, -72, 8, 14);
    // Shirt.
    ctx.fillStyle = "#b3402e";
    ctx.fillRect(-14, -72, 28, 12);

    // Arms: one pumping, one holding the pitchfork.
    ctx.strokeStyle = "#b3402e";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-12, -66);
    ctx.lineTo(-22, -48 + step * 0.5);
    ctx.stroke();
    // Pitchfork.
    ctx.strokeStyle = "#8a6d3b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(14, -70);
    ctx.lineTo(30, -108);
    ctx.stroke();
    ctx.strokeStyle = "#c9c9c9";
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(30 + i * 5, -108);
      ctx.lineTo(30 + i * 7, -120);
      ctx.stroke();
    }

    // Head.
    ctx.fillStyle = "#e8b98a";
    ctx.beginPath();
    ctx.arc(0, -82, 11, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = "#d9b45b";
    ctx.beginPath();
    ctx.ellipse(0, -90, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-9, -102, 18, 12);
    // Angry eyes + moustache.
    ctx.fillStyle = "#1c1410";
    ctx.fillRect(-7, -86, 4, 2);
    ctx.fillRect(3, -86, 4, 2);
    ctx.fillStyle = "#5e3a1a";
    ctx.fillRect(-6, -77, 12, 3);

    ctx.restore();

    // Speech: "!" when closing in, "?" while searching.
    if (this.state === "search") {
      this.bubble(ctx, x + 26, groundY - 132, "?");
    } else if (this.gap < 130) {
      this.bubble(ctx, x + 26, groundY - 132, "!");
    }
  }

  bubble(ctx, x, y, mark) {
    ctx.save();
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#5e3a1a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c0392b";
    ctx.fillText(mark, x, y + 1);
    ctx.restore();
  }
}
