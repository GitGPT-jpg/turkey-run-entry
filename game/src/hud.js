// The HUD and the screens: the score, distance and hearts while running,
// the farmer's distance bar, stage banners, and the title, pause, caught
// and escaped screens. All drawn on the canvas, so the screenshots carry them.
import { CONFIG } from './config.js';
import { stageFor } from './world.js';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(30, 20, 10, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e74c3c' : 'rgba(255, 255, 255, 0.3)';
  ctx.beginPath();
  ctx.moveTo(x, y + 5);
  ctx.bezierCurveTo(x - 9, y - 4, x - 4, y - 11, x, y - 4);
  ctx.bezierCurveTo(x + 4, y - 11, x + 9, y - 4, x, y + 5);
  ctx.closePath();
  ctx.fill();
}

export function drawHud(ctx, run, turkey, farmer, world) {
  const { stage } = stageFor(world.distanceM);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Top-left: score and distance.
  panel(ctx, 18, 16, 300, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(run.score)}`, 34, 50);
  ctx.font = '20px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  const dist = Math.min(world.distanceM, CONFIG.escapeDistance);
  ctx.fillText(`DISTANCE ${Math.floor(dist)} m / ${CONFIG.escapeDistance} m`, 34, 80);
  ctx.fillStyle = '#ffb347';
  ctx.fillRect(34, 88, 268 * (dist / CONFIG.escapeDistance), 4);

  // Top-right: hearts and stage.
  panel(ctx, CONFIG.viewWidth - 318, 16, 300, 84);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(stage.name, CONFIG.viewWidth - 34, 48);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`CORN ${run.corn}   FEATHERS ${run.feathers}`, CONFIG.viewWidth - 34, 78);
  for (let i = 0; i < CONFIG.hearts; i++) {
    heart(ctx, CONFIG.viewWidth - 300 + i * 30, 44, i < turkey.hearts);
  }

  // Farmer bar, bottom-left: how close he is. It turns red as he closes in.
  const closeness = 1 - Math.max(0, Math.min(1, farmer.gap / CONFIG.farmerStartGap));
  panel(ctx, 18, CONFIG.viewHeight - 64, 300, 46);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', 32, CONFIG.viewHeight - 34);
  ctx.fillStyle = closeness > 0.66 ? '#e74c3c' : closeness > 0.33 ? '#f39c12' : '#7fbf5a';
  ctx.fillRect(110, CONFIG.viewHeight - 46, 190 * closeness, 12);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(110, CONFIG.viewHeight - 46, 190, 12);

  // Stage banner.
  if (run.stageFlash > 0) {
    const a = Math.min(1, run.stageFlash);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stage.name, CONFIG.viewWidth / 2, 190);
    ctx.font = '22px sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(`+${CONFIG.stageBonus} BONUS`, CONFIG.viewWidth / 2, 226);
    ctx.globalAlpha = 1;
  }

  // Flash messages (stumbles, bonuses).
  if (run.messageTimer > 0 && run.message) {
    const a = Math.min(1, run.messageTimer);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(run.message, CONFIG.viewWidth / 2, 270);
    ctx.globalAlpha = 1;
  }
}

function bigButton(ctx, label, y) {
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.roundRect(CONFIG.viewWidth / 2 - 190, y, 380, 62, 31);
  ctx.fill();
  ctx.fillStyle = '#3a2410';
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, CONFIG.viewWidth / 2, y + 40);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
}

export function drawTitle(ctx, run) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf5e';
  ctx.font = 'bold 84px sans-serif';
  ctx.fillText('GOBBLE DASH', CONFIG.viewWidth / 2, 190);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px sans-serif';
  ctx.fillText('A turkey escapes Thanksgiving dinner.', CONFIG.viewWidth / 2, 240);
  ctx.font = '22px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Outrun the farmer. Dodge ovens and carving knives.', CONFIG.viewWidth / 2, 276);
  ctx.fillText('Reach the forest, 1200 m away. Corn is +25, golden feathers +100.', CONFIG.viewWidth / 2, 308);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SPACE / CLICK  jump      DOWN  slide      P  pause      R  restart', CONFIG.viewWidth / 2, 380);
  bigButton(ctx, 'PRESS SPACE TO RUN', 440);
  if (run.best > 0) {
    ctx.fillStyle = '#ffe9b0';
    ctx.font = '22px sans-serif';
    ctx.fillText(`BEST SCORE ${Math.floor(run.best)}`, CONFIG.viewWidth / 2, 560);
  }
}

export function drawPaused(ctx) {
  dim(ctx);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CONFIG.viewWidth / 2, 300);
  ctx.font = '24px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Press P to keep running, R to start over.', CONFIG.viewWidth / 2, 350);
}

export function drawCaught(ctx, run) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('CAUGHT!', CONFIG.viewWidth / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px sans-serif';
  ctx.fillText('The farmer got the turkey. Thanksgiving is on.', CONFIG.viewWidth / 2, 272);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`SCORE ${Math.floor(run.score)}    DISTANCE ${Math.floor(run.distanceM)} m`, CONFIG.viewWidth / 2, 340);
  ctx.font = '22px sans-serif';
  ctx.fillText(`Corn ${run.corn}   Feathers ${run.feathers}   Stumbles ${run.stumbles}`, CONFIG.viewWidth / 2, 378);
  bigButton(ctx, 'PRESS R TO RUN AGAIN', 440);
}

export function drawEscaped(ctx, run) {
  dim(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7fbf5a';
  ctx.font = 'bold 72px sans-serif';
  ctx.fillText('ESCAPED!', CONFIG.viewWidth / 2, 220);
  ctx.fillStyle = '#ffffff';
  ctx.font = '28px sans-serif';
  ctx.fillText('The turkey made it to the forest. No dinner tonight.', CONFIG.viewWidth / 2, 272);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`SCORE ${Math.floor(run.score)}    DISTANCE ${Math.floor(run.distanceM)} m`, CONFIG.viewWidth / 2, 340);
  ctx.font = '22px sans-serif';
  ctx.fillText(`Corn ${run.corn}   Feathers ${run.feathers}   Stumbles ${run.stumbles}`, CONFIG.viewWidth / 2, 378);
  bigButton(ctx, 'PRESS R TO RUN AGAIN', 440);
}
