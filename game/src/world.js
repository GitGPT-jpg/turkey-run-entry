// The farm the turkey runs through: a stream of obstacles, corn and feathers
// laid out in patterns ahead of the turkey, plus the stage the run is in.
// Everything is positioned in world x (pixels from the start line); the camera
// scrolls the world past the turkey's fixed screen x.
import { CONFIG } from './config.js';
import { pick, range } from './random.js';

// An obstacle or pickup. y is the top of the entity in world space; the
// ground line is CONFIG.groundY, so most things sit on it.
function entity(kind, x, y, w, h, extra = {}) {
  return { kind, x, y, w, h, ...extra };
}

// One pattern: a cluster of entities starting at x, returning how far along
// the world the pattern runs so the next one can be placed after it.
const PATTERNS = {
  fence(world, x) {
    world.entities.push(entity('fence', x, CONFIG.groundY - 64, 46, 64));
    return 120;
  },
  fenceCorn(world, x) {
    world.entities.push(entity('fence', x, CONFIG.groundY - 64, 46, 64));
    for (let i = 0; i < 3; i++) {
      world.entities.push(entity('corn', x - 30 + i * 52, CONFIG.groundY - 170, 30, 34));
    }
    return 170;
  },
  doubleHay(world, x) {
    world.entities.push(entity('hay', x, CONFIG.groundY - 78, 70, 78));
    world.entities.push(entity('hay', x + 96, CONFIG.groundY - 78, 70, 78));
    return 230;
  },
  oven(world, x) {
    world.entities.push(entity('oven', x, CONFIG.groundY - 112, 92, 112));
    return 170;
  },
  knifeRow(world, x) {
    world.entities.push(entity('knife', x, CONFIG.groundY - 96, 26, 96));
    world.entities.push(entity('knife', x + 70, CONFIG.groundY - 96, 26, 96));
    return 160;
  },
  branch(world, x) {
    // A low branch at head height: the standing turkey's head (top at
    // groundY - 54) clips it, but the sliding turkey (top at groundY - 36)
    // passes underneath. Jump into it and it still hurts.
    world.entities.push(entity('branch', x, CONFIG.groundY - 100, 90, 60));
    return 160;
  },
  puddleFence(world, x) {
    world.entities.push(entity('puddle', x, CONFIG.groundY - 12, 130, 12));
    world.entities.push(entity('fence', x + 170, CONFIG.groundY - 64, 46, 64));
    return 290;
  },
  cornLine(world, x) {
    for (let i = 0; i < 5; i++) {
      world.entities.push(entity('corn', x + i * 56, CONFIG.groundY - 34, 30, 34));
    }
    return 300;
  },
  featherHigh(world, x) {
    world.entities.push(entity('feather', x, CONFIG.groundY - 210, 34, 40));
    world.entities.push(entity('fence', x + 120, CONFIG.groundY - 64, 46, 64));
    return 220;
  },
  knifeBranch(world, x) {
    world.entities.push(entity('knife', x, CONFIG.groundY - 96, 26, 96));
    world.entities.push(entity('branch', x + 150, CONFIG.groundY - 150, 90, 34));
    return 300;
  },
  ovenKnives(world, x) {
    world.entities.push(entity('oven', x, CONFIG.groundY - 112, 92, 112));
    world.entities.push(entity('knife', x + 150, CONFIG.groundY - 96, 26, 96));
    world.entities.push(entity('knife', x + 205, CONFIG.groundY - 96, 26, 96));
    return 300;
  },
};

// Which patterns may appear in each stage. The kitchen yard and the forest
// edge lean on the harder mixes; the farmyard stays gentle.
const STAGE_PATTERNS = [
  ['fence', 'fenceCorn', 'cornLine', 'branch', 'featherHigh'],
  ['fence', 'fenceCorn', 'doubleHay', 'knifeRow', 'cornLine', 'branch', 'puddleFence', 'featherHigh'],
  ['doubleHay', 'oven', 'knifeRow', 'knifeBranch', 'puddleFence', 'ovenKnives', 'fenceCorn'],
  ['oven', 'knifeBranch', 'ovenKnives', 'doubleHay', 'knifeRow', 'puddleFence', 'featherHigh'],
];

export function createWorld(rng) {
  return {
    rng,
    entities: [],
    nextSpawnX: 900, // first pattern a little way in, so the run starts calm
    distancePx: 0,
    distanceM: 0,
    lastStageIndex: 0,
    stageJustChanged: false,
  };
}

// The stage the run is in, from the distance in metres.
export function stageFor(distanceM) {
  const stages = CONFIG.stages;
  for (let i = 0; i < stages.length; i++) {
    if (distanceM < stages[i].to) return { stage: stages[i], index: i };
  }
  return { stage: stages[stages.length - 1], index: stages.length - 1 };
}

// Advance the world by dt seconds at the given speed. Spawns patterns ahead
// of the camera and drops entities that have scrolled behind it.
export function updateWorld(world, dt, speed, cameraX) {
  world.distancePx += speed * dt;
  world.distanceM = world.distancePx * CONFIG.metersPerPixel;

  const { index } = stageFor(world.distanceM);
  world.stageJustChanged = index !== world.lastStageIndex;
  world.lastStageIndex = index;

  const spawnUntil = cameraX + CONFIG.spawnAhead;
  while (world.nextSpawnX < spawnUntil) {
    const pool = STAGE_PATTERNS[index];
    const name = pick(world.rng, pool);
    const advance = PATTERNS[name](world, world.nextSpawnX);
    const gap = range(world.rng, CONFIG.patternGapMin, CONFIG.patternGapMax);
    // Later stages pack patterns tighter.
    const tight = 1 - index * 0.09;
    world.nextSpawnX += advance + gap * tight;
  }

  // Cull what has scrolled off the left edge.
  const cut = cameraX - 320;
  world.entities = world.entities.filter((e) => e.x + e.w > cut);
}
