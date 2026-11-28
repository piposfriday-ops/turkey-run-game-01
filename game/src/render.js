// All drawing except the turkey and the farmer (they draw themselves):
// parallax scenery, obstacles, HUD, title and end screens.
import { CFG } from "./config.js";

const FONT = "Georgia, 'Times New Roman', serif";

export function drawBackground(ctx, stage, distance, t) {
  const { W, H, GROUND_Y } = CFG;
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.75, stage.skyBot);
  g.addColorStop(1, "#5e2f1e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // Sun (low autumn sun) or kitchen window light.
  ctx.fillStyle = "rgba(255, 236, 170, 0.9)";
  ctx.beginPath();
  ctx.arc(W - 150, 90, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 236, 170, 0.25)";
  ctx.beginPath();
  ctx.arc(W - 150, 90, 66, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds.
  ctx.fillStyle = "rgba(255, 244, 224, 0.75)";
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 12 + i * 380) % (W + 260)) - 130;
    const cy = 60 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Far hills / tree line (slow parallax).
  const off = (distance * 8) % 240;
  ctx.fillStyle = "#7a4a26";
  for (let i = -1; i < 6; i++) {
    const x = i * 240 - off;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.quadraticCurveTo(x + 120, GROUND_Y - 120, x + 240, GROUND_Y);
    ctx.closePath();
    ctx.fill();
  }
  // Trees on the ridge.
  ctx.fillStyle = "#4c2c14";
  for (let i = 0; i < 8; i++) {
    const x = ((i * 173 + 40 - distance * 14) % (W + 80) + W + 80) % (W + 80) - 40;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y - 52);
    ctx.lineTo(x - 16, GROUND_Y - 96);
    ctx.lineTo(x + 16, GROUND_Y - 96);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 3, GROUND_Y - 52, 6, 12);
  }

  // Barn silhouette in the barn stage, kitchen window in the kitchen stage.
  if (stage.name === "Barn") {
    ctx.fillStyle = "#5e2f1a";
    ctx.fillRect(620, GROUND_Y - 150, 220, 150);
    ctx.beginPath();
    ctx.moveTo(600, GROUND_Y - 150);
    ctx.lineTo(730, GROUND_Y - 205);
    ctx.lineTo(860, GROUND_Y - 150);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f7b267";
    ctx.fillRect(705, GROUND_Y - 90, 50, 90);
  } else if (stage.name === "Kitchen") {
    ctx.fillStyle = "#2c1a14";
    ctx.fillRect(60, 60, 150, 110);
    ctx.fillStyle = "#ffd98a";
    ctx.fillRect(72, 72, 126, 86);
    ctx.strokeStyle = "#2c1a14";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(135, 72);
    ctx.lineTo(135, 158);
    ctx.moveTo(72, 115);
    ctx.lineTo(198, 115);
    ctx.stroke();
  }

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, GROUND_Y, W, 10);
  // Scuffed dirt marks scrolling by.
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let i = 0; i < 10; i++) {
    const x = ((i * 137 - distance * 50) % (W + 60) + W + 60) % (W + 60) - 30;
    ctx.beginPath();
    ctx.ellipse(x, GROUND_Y + 26 + (i % 3) * 16, 22, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Falling leaves.
  ctx.fillStyle = "#e8963c";
  for (let i = 0; i < 8; i++) {
    const lx = ((i * 211 + t * 30) % (W + 40)) - 20;
    const ly = ((i * 97 + t * 55) % 420) + 10;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(Math.sin(t * 2 + i) * 0.8);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawEntity(ctx, e, t) {
  const { GROUND_Y } = CFG;
  ctx.save();
  if (e.type === "fence") {
    ctx.translate(e.x, GROUND_Y);
    ctx.fillStyle = "#6e4423";
    ctx.fillRect(-17, -52, 6, 52);
    ctx.fillRect(11, -52, 6, 52);
    ctx.fillStyle = "#8a5a2b";
    ctx.fillRect(-22, -48, 44, 7);
    ctx.fillRect(-22, -28, 44, 7);
  } else if (e.type === "hay") {
    ctx.translate(e.x, GROUND_Y);
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.ellipse(0, -26, 38, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#a8763a";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 12, -48);
      ctx.quadraticCurveTo(i * 12 + 6, -26, i * 12, -4);
      ctx.stroke();
    }
    ctx.fillStyle = "#c98f2e";
    ctx.beginPath();
    ctx.ellipse(0, -26, 30, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "oven") {
    ctx.translate(e.x, GROUND_Y);
    // Body.
    ctx.fillStyle = "#3d3d46";
    ctx.fillRect(-48, -84, 96, 84);
    ctx.fillStyle = "#55555f";
    ctx.fillRect(-48, -84, 96, 10);
    // Glowing mouth.
    const flick = 0.75 + Math.sin(t * 9 + e.x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flick)}, 30, ${flick})`;
    ctx.beginPath();
    ctx.arc(0, -34, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#2b2b31";
    ctx.fillRect(-30, -60, 60, 8);
    // Chimney + heat shimmer.
    ctx.fillStyle = "#2b2b31";
    ctx.fillRect(22, -108, 16, 26);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.ellipse(30, -122, 8, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "knife") {
    // Hangs from a beam and swings like a pendulum.
    const swing = Math.sin(e.swing) * 0.55;
    ctx.translate(e.x, e.y);
    ctx.rotate(swing);
    ctx.strokeStyle = "#6e4423";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -140);
    ctx.lineTo(0, 0);
    ctx.stroke();
    // Blade.
    ctx.fillStyle = "#d7dde3";
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.lineTo(0, 84);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#9aa3ab";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 84);
    ctx.stroke();
    // Handle.
    ctx.fillStyle = "#4a2c14";
    ctx.fillRect(-11, -14, 22, 16);
  } else if (e.type === "corn") {
    const bobY = Math.sin(t * 4 + e.x * 0.05) * 3;
    ctx.translate(e.x, e.y - 17 + bobY);
    ctx.fillStyle = "#f2c230";
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#c9962e";
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 5, -12);
      ctx.lineTo(i * 5, 12);
      ctx.stroke();
    }
    ctx.fillStyle = "#3f7a2e";
    ctx.beginPath();
    ctx.ellipse(-8, 8, 8, 4, -0.6, 0, Math.PI * 2);
    ctx.ellipse(8, 8, 8, 4, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.type === "pumpkin") {
    ctx.translate(e.x, GROUND_Y);
    ctx.fillStyle = "#e07b39";
    ctx.beginPath();
    ctx.ellipse(0, -17, 22, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c2571b";
    ctx.beginPath();
    ctx.ellipse(-8, -17, 8, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(8, -17, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#3f7a2e";
    ctx.fillRect(-2, -38, 5, 10);
  }
  ctx.restore();
}

export function drawHUD(ctx, game) {
  const { W } = CFG;
  ctx.save();
  // Top bar.
  ctx.fillStyle = "rgba(30, 16, 8, 0.55)";
  ctx.fillRect(0, 0, W, 44);
  ctx.font = `bold 20px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText(`Score ${Math.floor(game.score)}`, 16, 23);
  ctx.fillText(`Distance ${Math.floor(game.world.distance)} m`, 210, 23);
  ctx.fillText(game.world.stageName, 440, 23);
  // Lives as hearts.
  for (let i = 0; i < CFG.START_LIVES; i++) {
    const x = 640 + i * 32;
    const y = 22;
    ctx.fillStyle = i < game.lives ? "#e0393e" : "rgba(255,255,255,0.25)";
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.bezierCurveTo(x - 11, y - 3, x - 6, y - 11, x, y - 4);
    ctx.bezierCurveTo(x + 6, y - 11, x + 11, y - 3, x, y + 7);
    ctx.fill();
  }
  // Farmer proximity meter: "FARMER" bar drains as he closes in.
  const gapFrac = Math.max(0, Math.min(1, game.farmer.gap / 560));
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(760, 14, 120, 14);
  ctx.fillStyle = gapFrac > 0.45 ? "#7bc96f" : gapFrac > 0.2 ? "#f2c230" : "#e0393e";
  ctx.fillRect(760, 14, 120 * gapFrac, 14);
  ctx.fillStyle = "#ffe9b8";
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText("FARMER", 762, 35);
  // Sound toggle (top-right corner, also clickable).
  ctx.fillStyle = "rgba(30, 16, 8, 0.55)";
  ctx.beginPath();
  ctx.arc(W - 24, 22, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe9b8";
  ctx.font = "16px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(game.audio.muted ? "✕" : "♪", W - 24, 23);
  ctx.restore();

  // Stage banner.
  if (game.world.banner) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, game.world.banner.t);
    ctx.font = `bold 34px ${FONT}`;
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff3d6";
    ctx.strokeStyle = "rgba(60, 25, 8, 0.9)";
    ctx.lineWidth = 6;
    ctx.strokeText(game.world.banner.text, CFG.W / 2, 110);
    ctx.fillText(game.world.banner.text, CFG.W / 2, 110);
    ctx.restore();
  }
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = "rgba(38, 20, 10, 0.82)";
  ctx.strokeStyle = "#e8963c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawTitle(ctx, best) {
  const { W, H } = CFG;
  ctx.save();
  // Warm vignette over the farm scene.
  ctx.fillStyle = "rgba(40, 18, 6, 0.45)";
  ctx.fillRect(0, 0, W, H);

  panel(ctx, W / 2 - 330, 56, 660, 300);
  ctx.textAlign = "center";
  ctx.fillStyle = "#f7b267";
  ctx.font = `bold 54px ${FONT}`;
  ctx.fillText("TURKEY RUN", W / 2, 122);
  ctx.fillStyle = "#ffe9b8";
  ctx.font = `italic 24px ${FONT}`;
  ctx.fillText("Thanksgiving Escape", W / 2, 158);
  ctx.fillStyle = "#fff3d6";
  ctx.font = `17px ${FONT}`;
  ctx.fillText("The farmer is coming. The oven is lit. Run, little turkey, run!", W / 2, 200);
  ctx.fillText("Arrows / WASD to move  •  Space to jump  •  Down / S to hide in hay", W / 2, 230);
  ctx.fillText("Grab corn, dodge knives and ovens, and reach the woods 1800 m away.", W / 2, 256);
  ctx.fillText("Hide behind hay bales when the farmer gets close — he will search!", W / 2, 282);
  if (best > 0) {
    ctx.fillStyle = "#f2c230";
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(`Best score: ${best}`, W / 2, 318);
  }

  // Start button.
  ctx.fillStyle = "#c2571b";
  ctx.strokeStyle = "#ffe9b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 120, 392, 240, 58, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = `bold 26px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("▶  START RUN", W / 2, 422);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("or press Enter", W / 2, 472);
  ctx.restore();
}

export function drawEnd(ctx, result, score, best, distance, escaped) {
  const { W, H } = CFG;
  ctx.save();
  ctx.fillStyle = escaped ? "rgba(20, 60, 25, 0.5)" : "rgba(60, 12, 6, 0.55)";
  ctx.fillRect(0, 0, W, H);

  panel(ctx, W / 2 - 300, 96, 600, 260);
  ctx.textAlign = "center";
  ctx.fillStyle = escaped ? "#7bc96f" : "#f4845f";
  ctx.font = `bold 46px ${FONT}`;
  ctx.fillText(escaped ? "ESCAPED!" : "CAUGHT!", W / 2, 158);
  ctx.fillStyle = "#fff3d6";
  ctx.font = `20px ${FONT}`;
  ctx.fillText(
    escaped
      ? "You made it to the woods. No turkey dinner tonight!"
      : "The farmer got you... and the oven was already warm.",
    W / 2,
    198
  );
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText(
    `Score ${score}   •   Distance ${Math.floor(distance)} m`,
    W / 2,
    244
  );
  ctx.fillStyle = "#f2c230";
  ctx.font = `bold 19px ${FONT}`;
  ctx.fillText(
    score >= best && score > 0 ? `New best! ${best}` : `Best score: ${best}`,
    W / 2,
    280
  );
  ctx.fillStyle = "#fff3d6";
  ctx.font = `16px ${FONT}`;
  ctx.fillText(result, W / 2, 316);

  // Restart button.
  ctx.fillStyle = "#c2571b";
  ctx.strokeStyle = "#ffe9b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 120, 392, 240, 58, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#fff";
  ctx.font = `bold 26px ${FONT}`;
  ctx.textBaseline = "middle";
  ctx.fillText("↻  RUN AGAIN", W / 2, 422);
  ctx.font = `15px ${FONT}`;
  ctx.fillStyle = "#ffe9b8";
  ctx.fillText("or press R", W / 2, 472);
  ctx.restore();
}
