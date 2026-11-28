// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between four phases: title, play, breathing and night, with a pause that only waits.
//
// ?seed=N fixes the night's opening turn. ?shot=start|mid|late|breath (with &seed=N) stages that
// scene instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
// window.__lullock exposes the live state for testing: phase, settled clusters and dim level.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_BREATHING, EVENT_NIGHT, EVENT_SETTLED, PHASE_BREATHING, PHASE_NIGHT, PHASE_PLAY, PHASE_TITLE } from './world.js';
import { ACTION_CONFIRM, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas, createRandom(seed + 7));
const audio = createAudio();

window.__lullock = {
  get phase() { return world.state.phase; },
  get settled() { return world.state.settledCount; },
  get dim() { return world.state.dim; },
  get rotation() { return world.state.rotation; },
  get settledNames() { return world.state.clusters.filter((c) => c.settled).map((c) => c.name); },
};

function runShot(name) {
  const screen = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world, screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = PHASE_TITLE;
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the phase changes and each settle.
  function announce(message) {
    status.textContent = message;
  }

  function startSession() {
    world.reset();
    world.state.phase = PHASE_PLAY;
    screen = PHASE_PLAY;
    audio.ensureStarted();
    announce('Lullock. Turn the dial slowly until each cluster of stars settles into its guide.');
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM) {
      audio.ensureStarted();
      if (screen === PHASE_TITLE || world.state.phase === PHASE_NIGHT) startSession();
      else if (screen === 'paused') {
        screen = PHASE_PLAY;
        announce('Playing.');
      }
    } else if (actions & ACTION_PAUSE) {
      if (screen === PHASE_PLAY) {
        screen = 'paused';
        announce('Paused. The stars will wait.');
      } else if (screen === 'paused') {
        screen = PHASE_PLAY;
        announce('Playing.');
      }
    }
  }

  function step() {
    if (screen === 'paused') {
      input.takeDragDelta();
      return;
    }
    const events = world.step(STEP, input.direction(), input.takeDragDelta());
    if (events & EVENT_SETTLED) {
      audio.chime();
      audio.setDim(world.state.dim);
      const settled = world.state.clusters.filter((c) => c.settled).map((c) => c.name).join(', ');
      announce(`${settled} ${world.state.settledCount > 1 ? 'rest' : 'rests'}. The night grows darker and quieter.`);
    } else if (events & EVENT_BREATHING) {
      screen = PHASE_BREATHING;
      announce('All three star-sets rest. Breathe in for four, out for six.');
    } else if (events & EVENT_NIGHT) {
      screen = PHASE_NIGHT;
      announce('Good night.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    while (accumulator >= STEP && screen !== 'paused') {
      step();
      accumulator -= STEP;
      if (world.state.phase === PHASE_TITLE && screen === PHASE_TITLE) break;
    }
    if (screen === 'paused' || world.state.phase === PHASE_TITLE) accumulator = 0;
    renderer.draw(world, world.state.phase === PHASE_TITLE ? PHASE_TITLE : screen === 'paused' ? 'paused' : world.state.phase);
  }

  // Leaving the tab pauses a running session rather than letting the dial turn unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === PHASE_PLAY) {
      screen = 'paused';
      announce('Paused. The stars will wait.');
    }
  });

  announce('Lullock. Press Space or click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
