// Gobble Dash — the game loop and the screens. A turkey runs from the
// farmyard to the forest while the farmer chases it; reach 1200 m and it
// escapes, lose all three hearts and it is caught.
import { CONFIG } from './config.js';
import { makeRng, makeNoise } from './random.js';
import { createWorld, updateWorld, stageFor } from './world.js';
import { createRun, createTurkey, createFarmer, stepRun } from './physics.js';
import { createInput, attachInput, clearEdges } from './input.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawPaused, drawCaught, drawEscaped } from './hud.js';
import {
  createAudio,
  playGobble,
  playJump,
  playLand,
  playCorn,
  playFeather,
  playStumble,
  playSplash,
  playStage,
  playCaught,
  playEscaped,
  playPant,
  setMuted,
} from './audio.js';
import { shotState, applyShot } from './shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

function resize() {
  const scale = Math.min(window.innerWidth / CONFIG.viewWidth, window.innerHeight / CONFIG.viewHeight);
  canvas.width = Math.floor(CONFIG.viewWidth * scale);
  canvas.height = Math.floor(CONFIG.viewHeight * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}
window.addEventListener('resize', resize);
resize();

function newGame(rngSeed) {
  const rng = makeRng(rngSeed ?? Math.floor(Math.random() * 1e9));
  return {
    run: createRun(),
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(rng),
    input: createInput(),
    audio: createAudio(),
    noise: makeNoise(11),
    time: 0,
    seed: rngSeed,
  };
}

let state = newGame();
attachInput(state.input, canvas);

function resetRun(keepBest) {
  const best = keepBest ? Math.max(state.run.best, Math.floor(state.run.score)) : state.run.best;
  state = newGame();
  state.run.best = best;
  attachInput(state.input, canvas);
}

function playEventSounds(events) {
  const { audio } = state;
  for (const e of events) {
    if (e === 'jump') playJump(audio);
    else if (e === 'land') playLand(audio);
    else if (e === 'corn') playCorn(audio);
    else if (e === 'feather') playFeather(audio);
    else if (e === 'stumble') playStumble(audio);
    else if (e === 'splash') playSplash(audio);
    else if (e === 'stage') playStage(audio);
    else if (e === 'caught') playCaught(audio);
    else if (e === 'escaped') playEscaped(audio);
  }
}

function announce(text) {
  if (statusEl) statusEl.textContent = text;
}

function render() {
  const { run, turkey, farmer, world, time, noise } = state;
  ctx.setTransform(canvas.width / CONFIG.viewWidth, 0, 0, canvas.height / CONFIG.viewHeight, 0, 0);
  ctx.clearRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  drawScene(ctx, { run, turkey, farmer, world, time, noise });
  if (run.state === 'playing' || run.state === 'paused') {
    drawHud(ctx, run, turkey, farmer, world);
  }
  if (run.state === 'title') drawTitle(ctx, run);
  else if (run.state === 'paused') drawPaused(ctx);
  else if (run.state === 'caught') drawCaught(ctx, run);
  else if (run.state === 'escaped') drawEscaped(ctx, run);
}

// Screenshot mode: set up the shot and render one frame, then stop. The
// page is screenshotted by the shoot script, so the frame must be final.
if (shotName) {
  const shot = shotState();
  shot.noise = makeNoise(11);
  applyShot(shot, shotName);
  state = shot;
  state.input = createInput();
  render();
  announce(`Gobble Dash screenshot: ${shotName}`);
} else {
  let last = performance.now();
  let acc = 0;
  const STEP = 1 / 60;
  function loop(now) {
    requestAnimationFrame(loop);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    const { run, turkey, farmer, world, input, audio } = state;
    state.time += dt;

    if (input.mutePressed) setMuted(audio, !audio.muted);

    if (run.state === 'title') {
      if (input.anyPressed) {
        run.state = 'playing';
        playGobble(audio);
        announce('Running! Jump the fences, dodge the knives, outrun the farmer.');
      }
    } else if (run.state === 'playing') {
      if (input.pausePressed) {
        run.state = 'paused';
        announce('Paused.');
      } else {
        while (acc >= STEP) {
          acc -= STEP;
          const events = stepRun(run, turkey, farmer, world, input, STEP);
          updateWorld(world, STEP, run.speed, world.distancePx);
          playEventSounds(events);
          if (run.state === 'caught') {
            announce(`Caught! Score ${Math.floor(run.score)}, distance ${Math.floor(run.distanceM)} metres.`);
            break;
          }
          if (run.state === 'escaped') {
            announce(`Escaped! Score ${Math.floor(run.score)}.`);
            break;
          }
        }
        // The farmer's panting quickens as he closes in.
        const closeness = 1 - Math.max(0, Math.min(1, farmer.gap / CONFIG.farmerStartGap));
        playPant(audio, closeness, dt);
        if (input.restartPressed) resetRun(true);
      }
    } else if (run.state === 'paused') {
      if (input.pausePressed) {
        run.state = 'playing';
        announce('Running again.');
      } else if (input.restartPressed) {
        resetRun(true);
      }
    } else if (run.state === 'caught' || run.state === 'escaped') {
      if (input.restartPressed) resetRun(true);
    }
    clearEdges(input);
    render();
  }
  requestAnimationFrame(loop);
}
