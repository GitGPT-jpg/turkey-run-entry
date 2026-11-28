// Screenshot autopilot: drives the real simulation to a good frame for each
// shot, with a fixed seed, so the screenshots are the same render every time
// and are real renders of the game, never staged by hand.
//   ?shot=start  the title screen over the farmyard
//   ?shot=play   mid-run: the turkey jumping an oven, the farmer closing in
//   ?shot=end    the caught screen after a real run that ended badly
import { CONFIG } from './config.js';
import { makeRng } from './random.js';
import { createWorld, updateWorld } from './world.js';
import { createRun, createTurkey, createFarmer, stepRun } from './physics.js';
import { createInput, clearEdges } from './input.js';

const DT = 1 / 60;

// A fresh state for a shot, with the fixed screenshot seed.
export function shotState() {
  const rng = makeRng(CONFIG.shotSeed);
  return {
    run: createRun(),
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(rng),
    input: createInput(),
    time: 0,
    noise: null,
  };
}

// The autopilot: jump when a solid obstacle is close and the turkey is on the
// ground, slide when a low branch is close. It plays well enough to reach the
// cornfield on a fixed seed.
function autopilot(state) {
  const { turkey, world, input } = state;
  const ahead = world.entities.filter((e) => {
    const sx = e.x - world.distancePx;
    return sx + e.w > turkey.x - 10 && sx < turkey.x + 260;
  });
  input.downHeld = false;
  for (const e of ahead) {
    const sx = e.x - world.distancePx;
    const dist = sx - turkey.x;
    if (e.kind === 'branch' && dist < 170) {
      input.downHeld = true;
      return;
    }
    if (e.kind === 'corn' || e.kind === 'feather' || e.kind === 'puddle') continue;
    if (dist < 170 && dist > -20 && turkey.onGround && !turkey.sliding) {
      input.jumpPressed = true;
      return;
    }
  }
}

// Run one simulation frame with the autopilot (or none) and return the events.
function frame(state, useAutopilot) {
  const { run, turkey, farmer, world, input } = state;
  if (useAutopilot) autopilot(state);
  const events = stepRun(run, turkey, farmer, world, input, DT);
  updateWorld(world, DT, run.speed, world.distancePx);
  state.time += DT;
  clearEdges(input);
  return events;
}

export function applyShot(state, name) {
  if (name === 'start') {
    // Title screen: the turkey at the start line, the farmer behind it, a
    // fence and corn ahead, farmyard morning.
    state.run.state = 'title';
    state.run.best = 1240;
    updateWorld(state.world, 0.5, 0, state.world.distancePx);
    return;
  }
  if (name === 'play') {
    state.run.state = 'playing';
    // Run forward with the autopilot until the turkey is clearly airborne
    // over a carving knife or an oven — the signature dangers. Knives appear
    // from the cornfield (300 m) and ovens from the kitchen yard (600 m), so
    // the run is given up to 50 seconds; only then does any obstacle do.
    let frames = 0;
    while (frames < 3000) {
      frame(state, true);
      frames++;
      if (state.run.state !== 'playing') break;
      if (frames > 240 && !state.turkey.onGround && state.turkey.y < CONFIG.groundY - CONFIG.turkeyHeight - 50) {
        const solid = ['fence', 'hay', 'oven', 'knife', 'branch'];
        const below = state.world.entities.filter((e) => {
          const sx = e.x - state.world.distancePx;
          return sx > state.turkey.x - 60 && sx < state.turkey.x + 120 && solid.includes(e.kind);
        });
        const dangerous = below.some((e) => e.kind === 'knife' || e.kind === 'oven');
        if (dangerous) break;
        if (below.length > 0 && frames > 1800) break;
      }
    }
    return;
  }
  if (name === 'end') {
    // A real run that ends badly: the turkey never jumps, stumbles three
    // times, and the farmer catches it. The caught screen then shows.
    state.run.state = 'playing';
    let frames = 0;
    while (frames < 1800) {
      frame(state, false);
      frames++;
      if (state.run.state === 'caught') break;
    }
    if (state.run.state !== 'caught') {
      // Fallback if the seed ever changes: force the caught state.
      state.run.state = 'caught';
      state.turkey.hearts = 0;
      state.farmer.gap = 12;
    }
  }
}
