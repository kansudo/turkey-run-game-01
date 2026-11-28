// Boot and the one loop: input is read every frame, the world advances
// in fixed 1/60 s steps (several in a slow frame, none in a fast one),
// and the renderer paints what is there. The game moves between four
// screens: title, play, paused and game over.
//
// ?seed=N fixes the run's random pattern. ?shot=title|play|kitchen|
// caught|escaped (with &seed=N) stages that scene instead of running
// the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_CORN,
  EVENT_DODGE,
  EVENT_DOUBLE_JUMP,
  EVENT_HIT,
  EVENT_JUMP,
  EVENT_OVER,
  createWorld,
} from './world.js';
import {
  ACTION_CONFIRM,
  ACTION_JUMP,
  ACTION_PAUSE,
  createInput,
} from './input.js';
import { createSound } from './sound.js';
import {
  SCREEN_OVER,
  SCREEN_PAUSED,
  SCREEN_PLAY,
  SCREEN_TITLE,
  createRenderer,
} from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam)
  ? seedParam
  : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const sound = createSound();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function announce(screen, state) {
  if (screen === SCREEN_TITLE) {
    status.textContent = 'Turkey Run. Press Space to start running from the farmer.';
  } else if (screen === SCREEN_OVER) {
    status.textContent =
      state.over === 'escaped'
        ? `Escaped! Score ${state.score}. Press Space to run again.`
        : `Caught! Score ${state.score}. Press Space to run again.`;
  } else if (screen === SCREEN_PAUSED) {
    status.textContent = 'Paused. Press P to keep running.';
  } else {
    status.textContent = '';
  }
}

function playEvents(events) {
  if (events & EVENT_JUMP) sound.jump();
  if (events & EVENT_DOUBLE_JUMP) sound.doubleJump();
  if (events & EVENT_CORN) sound.corn();
  if (events & EVENT_DODGE) sound.dodge();
  if (events & EVENT_HIT) sound.hit();
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  announce(screen, world.state);

  function start() {
    world.reset();
    screen = SCREEN_PLAY;
    sound.unlock();
    announce(screen, world.state);
  }

  function frame(now) {
    const elapsed = Math.min(MAX_FRAME, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    const actions = input.takeActions();
    if (actions & ACTION_PAUSE && (screen === SCREEN_PLAY || screen === SCREEN_PAUSED)) {
      screen = screen === SCREEN_PLAY ? SCREEN_PAUSED : SCREEN_PLAY;
      announce(screen, world.state);
    }
    if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
      if (actions & (ACTION_JUMP | ACTION_CONFIRM)) start();
    } else if (screen === SCREEN_PLAY) {
      const jump = (actions & ACTION_JUMP) !== 0;
      let first = true;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(STEP, first && jump, input.dashing());
        first = false;
        playEvents(events);
        if (events & EVENT_OVER) {
          screen = SCREEN_OVER;
          best = Math.max(best, world.state.score);
          saveBest(best);
          if (world.state.over === 'escaped') sound.escape();
          else sound.caught();
          announce(screen, world.state);
          break;
        }
      }
    }
    renderer.draw(world.state, screen, best);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot !== null) runShot(shot);
else runGame();
