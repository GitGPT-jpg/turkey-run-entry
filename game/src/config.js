// Gobble Dash — every tunable number in one place.
// A turkey escape runner: outrun the farmer from the farmyard to the forest.
export const CONFIG = {
  // Logical canvas size. The canvas scales to the window; the game is drawn in
  // this space and letterboxed, so screenshots and play look the same anywhere.
  viewWidth: 1280,
  viewHeight: 720,
  groundY: 600,

  // The turkey runs at a fixed screen x; the world scrolls past it.
  turkeyX: 230,
  turkeyWidth: 64,
  turkeyHeight: 54,
  turkeyDuckHeight: 36,

  // Movement. Speed ramps with distance so later stages feel faster.
  baseSpeed: 330,
  maxSpeed: 580,
  speedRampMeters: 1200,
  gravity: 2200,
  jumpVelocity: -1050,
  stumbleSlowTime: 0.7,
  stumbleSlowFactor: 0.45,

  // The run. 1200 metres of farm to the forest; reach it and the turkey escapes.
  escapeDistance: 1200,
  metersPerPixel: 1 / 42,
  hearts: 3,
  invulnerableTime: 1.4,

  // Farmer. He starts behind the turkey and closes in on every stumble;
  // a clean stretch lets the turkey pull away again.
  farmerStartGap: 150,
  farmerCatchGap: 0,
  farmerCloseOnStumble: 55,
  farmerFallBackPer100m: 18,
  farmerSpeed: 0.92, // relative to the turkey's speed when closing in

  // Scoring.
  cornPoints: 25,
  featherPoints: 100,
  stageBonus: 150,
  meterPoints: 1,

  // Spawning. Obstacles appear in patterns; the gap between patterns shrinks
  // as the run goes on, and the mix shifts by stage.
  spawnAhead: 1500,
  patternGapMin: 360,
  patternGapMax: 600,

  // Stages, by distance in metres.
  stages: [
    { name: 'FARMYARD', from: 0, to: 300, sky: '#f7c873', ground: '#b07a3e', grass: '#7fae4c' },
    { name: 'CORNFIELD', from: 300, to: 600, sky: '#f2b25c', ground: '#a06a32', grass: '#c9a13b' },
    { name: 'KITCHEN YARD', from: 600, to: 900, sky: '#e8956b', ground: '#8f5a2e', grass: '#8a9a45' },
    { name: 'FOREST EDGE', from: 900, to: 1200, sky: '#d97f5f', ground: '#6f4a26', grass: '#4f7d3a' },
  ],

  // Screenshot autopilot: fixed seed and fixed frame counts so each shot is
  // the same render every time.
  shotSeed: 7,
};
