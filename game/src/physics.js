// The turkey's body and the farmer on its heels: jumping, sliding, stumbling,
// collecting, and the chase that ends the run.
import { CONFIG } from './config.js';
import { stageFor } from './world.js';

export function createTurkey() {
  return {
    x: CONFIG.turkeyX,
    y: CONFIG.groundY - CONFIG.turkeyHeight,
    vy: 0,
    onGround: true,
    sliding: false,
    invulnerableTimer: 0,
    stumbleTimer: 0,
    hearts: CONFIG.hearts,
    runCycle: 0,
    gobbleTimer: 0,
  };
}

export function createFarmer() {
  return {
    gap: CONFIG.farmerStartGap, // pixels behind the turkey
    runCycle: 0,
    pantTimer: 0,
  };
}

// The turkey's hitbox, following its real height: it rises when the turkey
// jumps, and shrinks while it slides under a branch.
export function turkeyBox(turkey) {
  const h = turkey.sliding ? CONFIG.turkeyDuckHeight : CONFIG.turkeyHeight;
  return {
    x: turkey.x + 8,
    y: turkey.sliding ? CONFIG.groundY - h : turkey.y,
    w: CONFIG.turkeyWidth - 16,
    h,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function createRun() {
  return {
    state: 'title', // title | playing | paused | caught | escaped
    score: 0,
    best: 0,
    speed: CONFIG.baseSpeed,
    distanceM: 0,
    stageIndex: 0,
    stageFlash: 0,
    corn: 0,
    feathers: 0,
    stumbles: 0,
    time: 0,
    message: '',
    messageTimer: 0,
  };
}

function currentSpeed(run) {
  const ramp = Math.min(1, run.distanceM / CONFIG.speedRampMeters);
  return CONFIG.baseSpeed + (CONFIG.maxSpeed - CONFIG.baseSpeed) * ramp;
}

function flashMessage(run, text, seconds = 2.2) {
  run.message = text;
  run.messageTimer = seconds;
}

// One simulation step while playing. Returns events for sound and feedback:
// 'jump', 'land', 'corn', 'feather', 'stumble', 'caught', 'escaped', 'stage'.
export function stepRun(run, turkey, farmer, world, input, dt) {
  const events = [];
  run.time += dt;

  // Speed, with a brief slow-down after a stumble.
  let speed = currentSpeed(run);
  if (turkey.stumbleTimer > 0) {
    turkey.stumbleTimer -= dt;
    speed *= CONFIG.stumbleSlowFactor;
  }
  run.speed = speed;

  // Jump: only from the ground, and not while sliding.
  if ((input.jumpPressed || input.clickPressed) && turkey.onGround && !turkey.sliding) {
    turkey.vy = CONFIG.jumpVelocity;
    turkey.onGround = false;
    events.push('jump');
  }
  // Slide: hold down to duck under branches. It lasts exactly as long as the
  // key is held, so a long branch stays ducked under; the turkey cannot jump
  // while sliding, which is the trade-off.
  turkey.sliding = input.downHeld && turkey.onGround;

  // Vertical motion.
  turkey.vy += CONFIG.gravity * dt;
  turkey.y += turkey.vy * dt;
  if (turkey.y >= CONFIG.groundY - CONFIG.turkeyHeight) {
    if (!turkey.onGround) events.push('land');
    turkey.y = CONFIG.groundY - CONFIG.turkeyHeight;
    turkey.vy = 0;
    turkey.onGround = true;
  }
  turkey.runCycle += dt * (speed / 34);
  if (turkey.invulnerableTimer > 0) turkey.invulnerableTimer -= dt;

  // The farmer: every stumble pulls him closer, a clean stretch lets the
  // turkey pull away. Three stumbles close the gap to zero and he catches it.
  const metres = world.distanceM;
  const cleanBonus = Math.floor(metres / 100) * CONFIG.farmerFallBackPer100m;
  const wanted = CONFIG.farmerStartGap + cleanBonus - run.stumbles * CONFIG.farmerCloseOnStumble;
  farmer.gap += (wanted - farmer.gap) * Math.min(1, dt * 1.6);
  farmer.runCycle += dt * (speed / 30);
  farmer.pantTimer += dt;

  // Distance and score tick up with the run.
  run.distanceM = metres;
  run.score += CONFIG.meterPoints * speed * dt * CONFIG.metersPerPixel;

  // Stage changes flash a banner and pay a bonus.
  if (world.stageJustChanged) {
    const { stage, index } = stageFor(metres);
    run.stageIndex = index;
    run.stageFlash = 2.4;
    run.score += CONFIG.stageBonus;
    events.push('stage');
  }
  if (run.stageFlash > 0) run.stageFlash -= dt;
  if (run.messageTimer > 0) run.messageTimer -= dt;

  // Collisions with what is near the turkey. Entities live in world x, so
  // convert to screen x by subtracting the distance the world has scrolled.
  const box = turkeyBox(turkey);
  const near = world.entities;
  for (let i = near.length - 1; i >= 0; i--) {
    const e = near[i];
    const ebox = { x: e.x - world.distancePx, y: e.y, w: e.w, h: e.h };
    if (!boxesOverlap(box, ebox)) continue;
    if (e.kind === 'corn' || e.kind === 'feather') {
      near.splice(i, 1);
      if (e.kind === 'corn') {
        run.score += CONFIG.cornPoints;
        run.corn += 1;
        events.push('corn');
      } else {
        run.score += CONFIG.featherPoints;
        run.feathers += 1;
        events.push('feather');
      }
      continue;
    }
    if (e.kind === 'puddle') {
      // A puddle only slows the turkey; it never costs a heart.
      if (turkey.onGround) {
        turkey.stumbleTimer = Math.max(turkey.stumbleTimer, 0.35);
        near.splice(i, 1);
        events.push('splash');
      }
      continue;
    }
    // A solid obstacle: a stumble, unless briefly invulnerable.
    if (turkey.invulnerableTimer <= 0) {
      turkey.hearts -= 1;
      run.stumbles += 1;
      turkey.invulnerableTimer = CONFIG.invulnerableTime;
      turkey.stumbleTimer = CONFIG.stumbleSlowTime;
      near.splice(i, 1);
      events.push('stumble');
      flashMessage(run, turkey.hearts > 0 ? 'OUCH! THE FARMER IS CLOSER!' : '', 1.6);
      if (turkey.hearts <= 0) {
        run.state = 'caught';
        events.push('caught');
        return events;
      }
    }
  }

  // The farmer catches the turkey if the gap closes completely.
  if (farmer.gap <= CONFIG.farmerCatchGap) {
    run.state = 'caught';
    events.push('caught');
    return events;
  }

  // The forest at 1200 m: the turkey escapes.
  if (metres >= CONFIG.escapeDistance) {
    run.state = 'escaped';
    run.score += 500;
    events.push('escaped');
  }
  return events;
}

// The camera's world x: the turkey stays at its screen x while the world
// scrolls, so the camera is the distance the world has travelled.
export function cameraX(world) {
  return world.distancePx;
}
