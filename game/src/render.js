// Everything the eye sees: the autumn sky, the rolling farm, the turkey, the
// farmer on its heels, and every oven, knife and corn cob in the way. All
// drawn on one canvas with plain shapes — no images, no network.
import { CONFIG } from './config.js';
import { stageFor } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------- background ----------

function drawSky(ctx, stage, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.groundY);
  g.addColorStop(0, stage.sky);
  g.addColorStop(1, '#fbe3b0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.groundY + 2);
  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1080, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(1080, 110, 74, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 340 + time * 12) % 1500) - 120;
    const cy = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 44, cy + 8, 46, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHills(ctx, stage, cameraX, noise) {
  // Two layers of rolling hills from value noise, scrolling at different rates.
  for (const [amp, base, colour, rate] of [
    [46, 470, 'rgba(122, 142, 74, 0.55)', 0.25],
    [30, 520, 'rgba(96, 116, 58, 0.7)', 0.5],
  ]) {
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.moveTo(0, CONFIG.groundY);
    for (let x = 0; x <= CONFIG.viewWidth; x += 16) {
      const n = noise((cameraX * rate + x) / 260);
      ctx.lineTo(x, base - n * amp);
    }
    ctx.lineTo(CONFIG.viewWidth, CONFIG.groundY);
    ctx.closePath();
    ctx.fill();
  }
}

function drawTrees(ctx, cameraX, noise, stageIndex) {
  const spacing = 260;
  const start = Math.floor(cameraX / spacing) - 1;
  for (let i = start; i < start + 7; i++) {
    const wx = i * spacing + noise(i * 3.7) * 120;
    const sx = wx - cameraX * 0.6;
    if (sx < -80 || sx > CONFIG.viewWidth + 80) continue;
    const h = 90 + noise(i * 9.1) * 60;
    const ty = CONFIG.groundY - h;
    if (stageIndex >= 3) {
      // Pines at the forest edge.
      ctx.fillStyle = '#2f5d33';
      ctx.beginPath();
      ctx.moveTo(sx, ty);
      ctx.lineTo(sx - 34, ty + h * 0.62);
      ctx.lineTo(sx + 34, ty + h * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a6b3c';
      ctx.beginPath();
      ctx.moveTo(sx, ty + h * 0.3);
      ctx.lineTo(sx - 42, ty + h);
      ctx.lineTo(sx + 42, ty + h);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(sx - 6, CONFIG.groundY - 26, 12, 26);
    } else {
      // Round autumn trees: orange, gold and russet crowns.
      const colours = ['#c96a2e', '#d99a2b', '#a84f2a'];
      ctx.fillStyle = '#6b4a2a';
      ctx.fillRect(sx - 6, CONFIG.groundY - 44, 12, 44);
      ctx.fillStyle = colours[Math.abs(i) % 3];
      ctx.beginPath();
      ctx.arc(sx, ty + 26, 40, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = colours[(Math.abs(i) + 1) % 3];
      ctx.beginPath();
      ctx.arc(sx - 26, ty + 44, 26, 0, Math.PI * 2);
      ctx.arc(sx + 26, ty + 44, 26, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawGround(ctx, stage) {
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.viewWidth, CONFIG.viewHeight - CONFIG.groundY);
  ctx.fillStyle = stage.grass;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.viewWidth, 10);
  // Dirt speckles and tufts scrolling past, so the ground reads as moving.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let i = 0; i < 26; i++) {
    const sx = ((i * 173 + 40) % CONFIG.viewWidth);
    ctx.fillRect(sx, CONFIG.groundY + 22 + (i % 5) * 18, 14, 4);
  }
}

// ---------- the turkey ----------

export function drawTurkey(ctx, turkey, time) {
  const x = turkey.x;
  const bob = turkey.onGround ? Math.sin(turkey.runCycle * 2.4) * 2 : 0;
  const bodyY = turkey.y + CONFIG.turkeyHeight + bob;
  const sliding = turkey.sliding;
  const blink = turkey.invulnerableTimer > 0 && Math.floor(time * 14) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;

  ctx.save();
  ctx.translate(x, bodyY);
  if (sliding) ctx.scale(1.25, 0.62);

  // Tail feathers, fanned behind.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-26, -22);
    ctx.rotate(i * 0.32 - 0.5);
    ctx.beginPath();
    ctx.ellipse(0, -16, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6e4520';
    ctx.beginPath();
    ctx.ellipse(0, -30, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.restore();
  }

  // Body: a plump brown oval.
  ctx.fillStyle = '#a4713a';
  ctx.beginPath();
  ctx.ellipse(0, -26, 32, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Belly, lighter.
  ctx.fillStyle = '#c99a5f';
  ctx.beginPath();
  ctx.ellipse(4, -20, 20, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing, flapping with the run.
  const flap = turkey.onGround ? Math.sin(turkey.runCycle * 4.8) * 0.35 : -0.9;
  ctx.save();
  ctx.translate(-4, -30);
  ctx.rotate(flap);
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#a4713a';
  ctx.fillRect(18, -52, 12, 26);
  ctx.fillStyle = '#d9a05b';
  ctx.beginPath();
  ctx.arc(26, -56, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak.
  ctx.fillStyle = '#e8912d';
  ctx.beginPath();
  ctx.moveTo(36, -58);
  ctx.lineTo(50, -53);
  ctx.lineTo(36, -49);
  ctx.closePath();
  ctx.fill();
  // Wattle, red.
  ctx.fillStyle = '#c0392b';
  ctx.beginPath();
  ctx.ellipse(33, -44, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(29, -59, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(30, -60, 0.9, 0, Math.PI * 2);
  ctx.fill();

  // Legs, pumping when running, tucked when airborne.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (turkey.onGround && !sliding) {
    const s1 = Math.sin(turkey.runCycle * 4.8) * 10;
    const s2 = Math.sin(turkey.runCycle * 4.8 + Math.PI) * 10;
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-8 + s1, 0);
    ctx.moveTo(8, -6);
    ctx.lineTo(8 + s2, 0);
    ctx.stroke();
  } else if (!turkey.onGround) {
    ctx.beginPath();
    ctx.moveTo(-8, -6);
    ctx.lineTo(-14, 2);
    ctx.moveTo(8, -6);
    ctx.lineTo(14, 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// ---------- the farmer ----------

export function drawFarmer(ctx, farmer, time) {
  const x = CONFIG.turkeyX - farmer.gap;
  if (x < -140 || x > CONFIG.viewWidth + 40) return;
  const groundY = CONFIG.groundY;
  const bob = Math.abs(Math.sin(farmer.runCycle * 4.4)) * 3;
  const near = farmer.gap < 90;
  ctx.save();
  ctx.translate(x, groundY - bob);
  // Anger mark when he is close.
  if (near) {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', 0, -118 + Math.sin(time * 8) * 4);
  }
  // Legs, pumping hard.
  ctx.strokeStyle = '#2c4a6e';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const s1 = Math.sin(farmer.runCycle * 4.4) * 14;
  const s2 = Math.sin(farmer.runCycle * 4.4 + Math.PI) * 14;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + s1, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 + s2, 0);
  ctx.stroke();
  // Overalls.
  ctx.fillStyle = '#2c4a6e';
  ctx.fillRect(-14, -72, 28, 40);
  // Red shirt.
  ctx.fillStyle = '#b03a2e';
  ctx.fillRect(-16, -92, 32, 26);
  // Arms reaching forward, grabbing for the turkey.
  const reach = Math.sin(farmer.runCycle * 4.4) * 6;
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -86);
  ctx.lineTo(34 + reach, -72);
  ctx.moveTo(10, -80);
  ctx.lineTo(32 - reach, -60);
  ctx.stroke();
  // Hands.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(36 + reach, -72, 5, 0, Math.PI * 2);
  ctx.arc(34 - reach, -60, 5, 0, Math.PI * 2);
  ctx.fill();
  // Head with a straw hat.
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -102, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9b64f';
  ctx.beginPath();
  ctx.ellipse(2, -110, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -122, 20, 12);
  // Angry eyes and moustache.
  ctx.fillStyle = '#1c1c1c';
  ctx.fillRect(6, -106, 5, 2);
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(-2, -96, 12, 3);
  ctx.restore();
}

// ---------- obstacles and pickups ----------

function drawFence(ctx, e) {
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(e.x, e.y + 8, 6, e.h - 8);
  ctx.fillRect(e.x + e.w - 6, e.y + 8, 6, e.h - 8);
  ctx.fillStyle = '#a07d4a';
  ctx.fillRect(e.x - 4, e.y + 14, e.w + 8, 8);
  ctx.fillRect(e.x - 4, e.y + 36, e.w + 8, 8);
}

function drawHay(ctx, e) {
  ctx.fillStyle = '#d9a83c';
  ctx.beginPath();
  ctx.arc(e.x + e.w / 2, e.y + e.h / 2, e.w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8892a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(e.x + e.w / 2, e.y + e.h / 2, e.w / 2 - 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(e.x + 10, e.y + 18);
  ctx.lineTo(e.x + e.w - 10, e.y + e.h - 18);
  ctx.moveTo(e.x + e.w - 10, e.y + 18);
  ctx.lineTo(e.x + 10, e.y + e.h - 18);
  ctx.stroke();
}

function drawOven(ctx, e, time) {
  // A black oven with a glowing door: the turkey's worst nightmare, and the
  // reason it is running.
  ctx.fillStyle = '#2b2b30';
  roundRect(ctx, e.x, e.y, e.w, e.h, 8);
  ctx.fill();
  ctx.fillStyle = '#1a1a1e';
  ctx.fillRect(e.x + 6, e.y - 14, 34, 14); // chimney
  const glow = 0.65 + Math.sin(time * 5) * 0.2;
  ctx.fillStyle = `rgba(255, 120, 30, ${glow})`;
  ctx.beginPath();
  ctx.arc(e.x + e.w / 2, e.y + e.h * 0.42, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a3a40';
  ctx.fillRect(e.x + 10, e.y + e.h - 30, e.w - 20, 8);
  ctx.fillStyle = '#ff8c2e';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', e.x + e.w / 2, e.y + e.h - 38);
  ctx.fillStyle = '#c0c0c8';
  ctx.fillRect(e.x + e.w / 2 - 14, e.y + 10, 28, 5);
}

function drawKnife(ctx, e, time) {
  // A carving knife, blade up, stuck in the ground. It glints.
  const glint = 0.5 + Math.sin(time * 6 + e.x) * 0.3;
  ctx.fillStyle = '#5a3a1e';
  ctx.fillRect(e.x + 3, e.y + e.h - 26, 20, 26); // handle in the dirt
  ctx.fillStyle = `rgba(220, 228, 236, 1)`;
  ctx.beginPath();
  ctx.moveTo(e.x + 2, e.y + e.h - 24);
  ctx.lineTo(e.x + 13, e.y);
  ctx.lineTo(e.x + 24, e.y + e.h - 24);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = `rgba(255, 255, 255, ${glint})`;
  ctx.beginPath();
  ctx.moveTo(e.x + 9, e.y + e.h - 30);
  ctx.lineTo(e.x + 13, e.y + 14);
  ctx.lineTo(e.x + 16, e.y + e.h - 30);
  ctx.closePath();
  ctx.fill();
}

function drawBranch(ctx, e) {
  // A low branch to slide under: a thick limb with leaves and vines hanging
  // down to head height, so the standing turkey clips it and the sliding
  // turkey passes underneath.
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(e.x - 8, e.y - 34, 10, e.h + 34);
  ctx.strokeStyle = '#5a3a20';
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(e.x - 4, e.y + 8);
  ctx.lineTo(e.x + e.w + 4, e.y + 14);
  ctx.stroke();
  // Hanging leaves and vines fill the box down to head height.
  ctx.fillStyle = '#4f7d3a';
  for (let i = 0; i < 6; i++) {
    const lx = e.x + 8 + i * 15;
    const ly = e.y + 18 + (i % 3) * 12;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 11, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#3a6b2c';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const vx = e.x + 24 + i * 26;
    ctx.beginPath();
    ctx.moveTo(vx, e.y + 12);
    ctx.quadraticCurveTo(vx + 6, e.y + e.h * 0.6, vx - 2, e.y + e.h - 4);
    ctx.stroke();
  }
}

function drawPuddle(ctx, e) {
  ctx.fillStyle = '#7a5a34';
  ctx.beginPath();
  ctx.ellipse(e.x + e.w / 2, e.y + 6, e.w / 2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6a3e';
  ctx.beginPath();
  ctx.ellipse(e.x + e.w / 2, e.y + 4, e.w / 2 - 14, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawCorn(ctx, e, time) {
  const bob = Math.sin(time * 4 + e.x * 0.1) * 3;
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bob);
  ctx.rotate(-0.3);
  ctx.fillStyle = '#f2c531';
  roundRect(ctx, -7, -14, 14, 28, 7);
  ctx.fill();
  ctx.fillStyle = '#d9a91f';
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(-5, -10 + i * 9, 10, 2);
  }
  ctx.fillStyle = '#5a9a3a';
  ctx.beginPath();
  ctx.moveTo(-7, 12);
  ctx.lineTo(-12, 22);
  ctx.lineTo(-2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(7, 12);
  ctx.lineTo(12, 22);
  ctx.lineTo(2, 16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFeather(ctx, e, time) {
  const bob = Math.sin(time * 3 + e.x * 0.1) * 4;
  const glow = 0.5 + Math.sin(time * 5) * 0.25;
  ctx.save();
  ctx.translate(e.x + e.w / 2, e.y + e.h / 2 + bob);
  ctx.fillStyle = `rgba(255, 215, 90, ${glow * 0.5})`;
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(0.5);
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8892a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -18);
  ctx.lineTo(0, 18);
  ctx.stroke();
  ctx.restore();
}

export function drawEntity(ctx, e, time) {
  switch (e.kind) {
    case 'fence': drawFence(ctx, e); break;
    case 'hay': drawHay(ctx, e); break;
    case 'oven': drawOven(ctx, e, time); break;
    case 'knife': drawKnife(ctx, e, time); break;
    case 'branch': drawBranch(ctx, e); break;
    case 'puddle': drawPuddle(ctx, e); break;
    case 'corn': drawCorn(ctx, e, time); break;
    case 'feather': drawFeather(ctx, e, time); break;
    default: break;
  }
}

// ---------- the whole scene ----------

export function drawScene(ctx, state) {
  const { run, turkey, farmer, world, time, noise } = state;
  const { stage, index } = stageFor(world.distanceM);
  const cameraX = world.distancePx;
  drawSky(ctx, stage, time);
  drawHills(ctx, stage, cameraX, noise);
  drawTrees(ctx, cameraX, noise, index);
  drawGround(ctx, stage);

  // Entities, converted from world x to screen x.
  for (const e of world.entities) {
    const sx = e.x - cameraX;
    if (sx < -160 || sx > CONFIG.viewWidth + 160) continue;
    drawEntity(ctx, { ...e, x: sx }, time);
  }

  // A dashed trail line showing the escape route home.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.setLineDash([10, 14]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY + 70);
  ctx.lineTo(CONFIG.viewWidth, CONFIG.groundY + 70);
  ctx.stroke();
  ctx.setLineDash([]);

  drawFarmer(ctx, farmer, time);
  drawTurkey(ctx, turkey, time);
}
