// Turkey Run — the world: one turkey, a farmer behind it, and the farm
// rushing past. The turkey runs at a fixed x while the world scrolls
// left; the player jumps (twice, at most) and dashes. Obstacles cost a
// life when they are hit; corn is worth points; dodging an obstacle is
// worth points too. Three lives gone and the farmer catches the turkey.
// 1000 metres and the turkey reaches the woods and escapes.
import {
  CORN,
  ESCAPE_DISTANCE,
  FIELD,
  KNIFE,
  LIVES,
  OBSTACLE,
  SPAWN,
  SPEED,
  STAGES,
  STEP,
  TURKEY,
} from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_CORN = 4;
export const EVENT_DODGE = 8;
export const EVENT_JUMP = 16;
export const EVENT_DOUBLE_JUMP = 32;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';

const PX_PER_METRE = 50;

/** Which stage the turkey is in, by distance run. */
export function stageFor(distance) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance >= STAGES[i].from) index = i;
  }
  return index;
}

function pickObstacle(random, stage) {
  const roll = random();
  if (stage === 0) {
    if (roll < 0.5) return KIND_FENCE;
    if (roll < 0.85) return KIND_HAY;
    return KIND_FENCE;
  }
  if (stage === 1) {
    if (roll < 0.35) return KIND_FENCE;
    if (roll < 0.75) return KIND_HAY;
    return KIND_KNIFE;
  }
  if (roll < 0.4) return KIND_OVEN;
  if (roll < 0.8) return KIND_KNIFE;
  return KIND_HAY;
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    stage: 0,
    speed: SPEED.start,
    turkey: { y: 0, vy: 0, jumps: 0, grounded: true, invuln: 0 },
    obstacles: [],
    corns: [],
    farmerGap: 3,
    over: null,
    spawnIn: 1.0,
  };

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.stage = 0;
    state.speed = SPEED.start;
    state.turkey.y = 0;
    state.turkey.vy = 0;
    state.turkey.jumps = 0;
    state.turkey.grounded = true;
    state.turkey.invuln = 0;
    state.obstacles.length = 0;
    state.corns.length = 0;
    state.farmerGap = 3;
    state.over = null;
    state.spawnIn = 1.0;
  }

  function spawnObstacle() {
    const kind = pickObstacle(random, state.stage);
    const size = OBSTACLE[kind];
    const obstacle = {
      kind,
      x: FIELD.width + 40,
      width: size.width,
      height: size.height,
      points: size.points,
      passed: false,
      hit: false,
      phase: random() * Math.PI * 2,
    };
    state.obstacles.push(obstacle);
    // Half the time, an arc of corn floats over the obstacle to reward
    // a jump; otherwise a row of corn sits on the ground ahead of it.
    if (random() < 0.5) {
      const base = obstacle.x + size.width / 2;
      for (let i = -1; i <= 1; i += 1) {
        state.corns.push({
          x: base + i * 44,
          y: FIELD.groundY - 150 + Math.abs(i) * 30,
          taken: false,
        });
      }
    } else if (random() < 0.4) {
      const base = obstacle.x + 140;
      for (let i = 0; i < 3; i += 1) {
        state.corns.push({ x: base + i * 40, y: FIELD.groundY - 34, taken: false });
      }
    }
  }

  function turkeyRect() {
    // A slightly forgiving hitbox: 4 px tucked in on each side of the
    // drawn turkey, so a jump that clears it visually clears it in play.
    const feet = FIELD.groundY - state.turkey.y;
    return {
      x: TURKEY.x + 4,
      y: feet - TURKEY.height,
      width: TURKEY.width - 8,
      height: TURKEY.height,
    };
  }

  function knifeBlade(obstacle) {
    // A carving knife hung from a beam, swinging: its tip sweeps near
    // the ground, so the turkey must jump it at the right moment.
    const angle = Math.sin(state.time * KNIFE.rate + obstacle.phase) * KNIFE.amplitude;
    const tipX = obstacle.x + Math.sin(angle) * KNIFE.length;
    const tipY = KNIFE.pivotY + Math.cos(angle) * KNIFE.length;
    return { x: tipX - 13, y: tipY - 58, width: 26, height: 70, angle };
  }

  /** The obstacle's current hit rect (the knife's blade moves). */
  function obstacleRect(obstacle) {
    if (obstacle.kind === KIND_KNIFE) return knifeBlade(obstacle);
    // The hitbox is a few pixels shorter than the drawing, so the
    // turkey's feet grazing the top of a fence read as a clear.
    return {
      x: obstacle.x,
      y: FIELD.groundY - obstacle.height + 6,
      width: obstacle.width,
      height: obstacle.height - 6,
    };
  }

  function overlaps(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  function step(dt, jump, dash) {
    if (state.over !== null) return 0;
    let events = 0;
    const turkey = state.turkey;
    state.time += dt;
    state.stage = stageFor(state.distance);
    state.speed =
      SPEED.start + state.stage * SPEED.perStage + (dash ? SPEED.dash : 0);
    state.distance += (state.speed * dt) / PX_PER_METRE;

    if (jump) {
      if (turkey.grounded) {
        turkey.vy = TURKEY.jumpSpeed;
        turkey.jumps = 1;
        turkey.grounded = false;
        events |= EVENT_JUMP;
      } else if (turkey.jumps < 2) {
        turkey.vy = TURKEY.doubleJumpSpeed;
        turkey.jumps = 2;
        events |= EVENT_DOUBLE_JUMP;
      }
    }
    turkey.vy -= TURKEY.gravity * dt;
    if (turkey.vy < -TURKEY.maxFall) turkey.vy = -TURKEY.maxFall;
    turkey.y += turkey.vy * dt;
    if (turkey.y <= 0) {
      turkey.y = 0;
      turkey.vy = 0;
      turkey.grounded = true;
      turkey.jumps = 0;
    }
    if (turkey.invuln > 0) turkey.invuln -= dt;

    state.spawnIn -= dt;
    if (state.spawnIn <= 0) {
      spawnObstacle();
      const base =
        SPAWN.start + state.stage * SPAWN.perStage;
      state.spawnIn = Math.max(
        SPAWN.min,
        base + (random() - 0.5) * 2 * SPAWN.jitter,
      );
    }

    const move = state.speed * dt;
    for (const obstacle of state.obstacles) obstacle.x -= move;
    for (const corn of state.corns) corn.x -= move;
    state.obstacles = state.obstacles.filter((o) => o.x + o.width > -160);
    state.corns = state.corns.filter((c) => c.x > -60 && !c.taken);

    const body = turkeyRect();
    for (const obstacle of state.obstacles) {
      if (obstacle.hit) continue;
      if (!obstacle.passed && obstacle.x + obstacle.width < TURKEY.x) {
        obstacle.passed = true;
        state.score += obstacle.points;
        events |= EVENT_DODGE;
      }
      if (turkey.invuln <= 0 && overlaps(body, obstacleRect(obstacle))) {
        obstacle.hit = true;
        state.lives -= 1;
        state.farmerGap = Math.max(0, state.farmerGap - 1);
        turkey.invuln = TURKEY.invulnerable;
        events |= EVENT_HIT;
        if (state.lives <= 0) {
          state.over = 'caught';
          events |= EVENT_OVER;
          return events;
        }
      }
    }
    for (const corn of state.corns) {
      if (
        !corn.taken &&
        overlaps(body, { x: corn.x, y: corn.y, width: CORN.size, height: CORN.size })
      ) {
        corn.taken = true;
        state.score += CORN.points;
        events |= EVENT_CORN;
      }
    }

    if (state.distance >= ESCAPE_DISTANCE) {
      state.over = 'escaped';
      events |= EVENT_OVER;
    }
    return events;
  }

  return { state, reset, step, stageFor, obstacleRect };
}

export { STEP };
