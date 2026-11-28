// The screenshot scenes behind ?shot=title|play|kitchen|caught|escaped.
// Each one plays the real rules forward from a fresh world for a fixed
// stretch, steered by a simple autopilot (jump when the next obstacle is
// close enough to clear), so the frame is what a short game really looks
// like and the same seed always gives the same frame.
import { FIELD, STEP, TURKEY } from './config.js';
import { EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const TITLE_SECONDS = 4;
const PLAY_SECONDS = 24;
const LIMIT_SECONDS = 600;

/** Jump when the next obstacle's front edge is this close, in pixels.
 * Ground obstacles are jumped late, near the jump's apex over them;
 * a swinging knife is jumped earlier, because its blade can sweep
 * toward the turkey faster than the world scrolls. */
const JUMP_GAP_GROUND = 140;
const JUMP_GAP_KNIFE = 200;

/** Does the autopilot jump now? Only the nearest obstacle matters.
 * The gap is measured to the obstacle's current hit rect, so a
 * swinging knife is judged by where its blade is, not its pivot.
 * On the ground it jumps late, near the jump's apex over the obstacle;
 * in the air, falling toward one, it spends the double jump. */
function shouldJump(state, world) {
  const turkey = state.turkey;
  let nearest = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.hit || obstacle.passed) continue;
    if (obstacle.x + obstacle.width < TURKEY.x) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  if (nearest === null) return false;
  const rect = world.obstacleRect(nearest);
  const gap = rect.x - (TURKEY.x + TURKEY.width);
  const limit = nearest.kind === KIND_KNIFE ? JUMP_GAP_KNIFE : JUMP_GAP_GROUND;
  if (gap >= limit || gap < -20) return false;
  if (turkey.grounded) return true;
  // In the air: spend the double jump only when the turkey is falling
  // toward the obstacle and still low enough to hit it; a double jump
  // spent while already clearing it only stretches the landing into
  // the next obstacle.
  return turkey.vy < 0 && turkey.jumps < 2 && gap >= 0 && turkey.y < 100;
}

/**
 * Set `world` to the named scene (title, play, kitchen, caught or
 * escaped; any other name is title) and return the screen to draw over
 * it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  const state = world.state;
  if (name !== 'play' && name !== 'kitchen' && name !== 'caught' && name !== 'escaped') {
    for (let i = 0; i < TITLE_SECONDS / STEP; i += 1) world.step(STEP, false, false);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const target = name === 'kitchen' ? 700 : name === 'escaped' ? 1000 : null;
  const limit = name === 'play' ? PLAY_SECONDS : LIMIT_SECONDS;
  const jump = name !== 'caught';
  for (let i = 0; i < limit / STEP; i += 1) {
    if (target !== null && state.distance >= target) break;
    const events = world.step(STEP, jump && shouldJump(state, world), false);
    if (events & EVENT_OVER) break;
  }
  const over = state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: state.score };
}

export { FIELD };
