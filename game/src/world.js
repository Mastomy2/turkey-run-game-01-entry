// The run itself: the turkey, the farmer behind it, the ovens and knives ahead of it,
// and the forest gate at the end of the road. Fixed-step, seeded, no I/O: the same seed
// always replays the same run, so screenshots are reproducible.
import {
  FARMER,
  FIELD,
  GOAL_METRES,
  HIDE,
  LIVES,
  OBSTACLE,
  PICKUP,
  POOL_SIZE,
  SEARCH,
  SPEED,
  TURKEY,
  ZONES,
} from './config.js';
import { createHide, enterHide, exitHide, updateHide } from './hide.js';

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;

export const KIND_OVEN = 'oven';
export const KIND_KNIFE = 'knife';
export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_PUMPKIN = 'pumpkin';
export const KIND_CORN = 'corn';
export const KIND_FEATHER = 'feather';

/** Metres of road per pixel scrolled. */
const PX_PER_METRE = 40;

function makePool() {
  const pool = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    pool.push({ active: false, kind: '', x: 0, y: 0, width: 0, height: 0, passed: false, spin: 0, bob: 0 });
  }
  return pool;
}

function spawn(pool, item) {
  for (let index = 0; index < pool.length; index += 1) {
    if (!pool[index].active) {
      Object.assign(pool[index], item, { active: true, passed: false, spin: 0, bob: 0 });
      return pool[index];
    }
  }
  return null;
}

export function obstacleSize(kind) {
  switch (kind) {
    case KIND_OVEN:
      return { width: 80, height: 112 };
    case KIND_KNIFE:
      return { width: 116, height: 36 };
    case KIND_FENCE:
      return { width: 48, height: 72 };
    case KIND_HAY:
      return { width: 88, height: 66 };
    case KIND_PUMPKIN:
      return { width: 64, height: 46 };
    default:
      return { width: 60, height: 60 };
  }
}

export function obstacleY(kind) {
  // Knives fly at head height: a standing turkey is hit, a sliding turkey ducks under.
  if (kind === KIND_KNIFE) return FIELD.groundY - 100;
  return FIELD.groundY - obstacleSize(kind).height;
}

/** Which zone the turkey is in at this distance (0 farmyard, 1 kitchen, 2 forest). */
export function zoneIndex(distance) {
  for (let index = 0; index < ZONES.length; index += 1) {
    if (distance < ZONES[index].upto) return index;
  }
  return ZONES.length - 1;
}

export function createWorld(random) {
  const obstacles = makePool();
  const pickups = makePool();
  const leaves = makePool();

  const state = {
    turkey: { x: TURKEY.x, y: FIELD.groundY, vy: 0, sliding: false, grounded: true, runPhase: 0 },
    distance: 0,
    distancePx: 0,
    score: 0,
    lives: LIVES,
    farmerGap: FARMER.gapStart,
    zone: 0,
    /** True while the farmer sprints (gap under 200): he gains, corn is the way out. */
    sprinting: false,
    /** Seconds left of the SPOTTED! flash when the farmer first closes in. */
    spottedFlash: 0,
    /** True on the last life: the next hit lunges twice as far (cornered). */
    cornered: false,
    /** The hide state (see hide.js): sliding into a hay bale ducks the turkey
     * behind it while the farmer loses the trail. */
    hide: createHide(),
    /** True while the farmer has lost the turkey and is looking for it. */
    searching: false,
    /** Seconds left of a search (see SEARCH); 0 when the farmer is not searching. */
    searchTimer: 0,
    speed: SPEED.start,
    over: null,
    invulnerable: 0,
    obstacleTimer: 1.2,
    cornTimer: 1.0,
    featherAt: PICKUP.featherEveryMetres,
    leafTimer: 0.4,
    time: 0,
  };

  function reset() {
    state.turkey.x = TURKEY.x;
    state.turkey.y = FIELD.groundY;
    state.turkey.vy = 0;
    state.turkey.sliding = false;
    state.turkey.grounded = true;
    state.turkey.runPhase = 0;
    state.distance = 0;
    state.distancePx = 0;
    state.score = 0;
    state.lives = LIVES;
    state.farmerGap = FARMER.gapStart;
    state.zone = 0;
    state.sprinting = false;
    state.spottedFlash = 0;
    state.cornered = false;
    state.hide = createHide();
    state.searching = false;
    state.searchTimer = 0;
    state.speed = SPEED.start;
    state.over = null;
    state.invulnerable = 0;
    state.obstacleTimer = 1.2;
    state.cornTimer = 1.0;
    state.featherAt = PICKUP.featherEveryMetres;
    state.leafTimer = 0.4;
    state.time = 0;
    for (const item of obstacles) item.active = false;
    for (const item of pickups) item.active = false;
    for (const item of leaves) item.active = false;
  }

  function turkeyBox() {
    const height = state.turkey.sliding ? TURKEY.slideHeight : TURKEY.height;
    return {
      x: state.turkey.x + 10,
      y: state.turkey.y - height + 6,
      width: TURKEY.width - 20,
      height: height - 6,
    };
  }

  function spawnObstacle() {
    // The kitchen yard throws more ovens and knives than the farmyard does:
    // the zone's weights pick the kind, so the danger mix visibly changes.
    const weights = ZONES[state.zone].weights;
    const bag = [];
    for (const kind of OBSTACLE.kinds) {
      for (let n = 0; n < (weights[kind] ?? 1); n += 1) bag.push(kind);
    }
    const kind = bag[Math.floor(random.next() * bag.length)];
    const size = obstacleSize(kind);
    spawn(obstacles, {
      kind,
      x: FIELD.width + 60,
      y: obstacleY(kind),
      width: size.width,
      height: size.height,
    });
    // Half the time, hang a corn cob in the jump arc just past the obstacle.
    if (random.next() < 0.5) {
      spawn(pickups, {
        kind: KIND_CORN,
        x: FIELD.width + 60 + size.width + 70,
        y: FIELD.groundY - 170,
        width: 30,
        height: 30,
      });
    }
  }

  function spawnCorn() {
    spawn(pickups, {
      kind: KIND_CORN,
      x: FIELD.width + 40,
      y: FIELD.groundY - random.range(36, 90),
      width: 30,
      height: 30,
    });
  }

  function spawnFeather() {
    spawn(pickups, {
      kind: KIND_FEATHER,
      x: FIELD.width + 40,
      y: FIELD.groundY - 210,
      width: 34,
      height: 34,
    });
  }

  function spawnLeaf() {
    spawn(leaves, {
      kind: 'leaf',
      x: random.range(0, FIELD.width),
      y: -12,
      width: 12,
      height: 12,
    });
  }

  function hit() {
    state.lives -= 1;
    // Cornered on the last life, the farmer's lunge doubles: one more hit
    // after that ends the run, so the last life is a real escape, not a buffer.
    const lunge = state.cornered ? FARMER.lunge * FARMER.corneredLunge : FARMER.lunge;
    // A lunge that closes the farmer in under 200 px spots the turkey.
    if (state.farmerGap >= 200 && state.farmerGap - lunge < 200) state.spottedFlash = 1.2;
    state.farmerGap -= lunge;
    state.invulnerable = 1.5;
    if (state.lives === 1) state.cornered = true;
    if (state.lives <= 0 || state.farmerGap <= 0) {
      state.over = 'caught';
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  /**
   * Advance the world one fixed step. `jump` is an edge (pressed this step), `slide` is held.
   * In attract mode (the title screen) the turkey runs on, nothing can hurt it and the
   * distance never counts. Returns an EVENT_* bitmask.
   */
  function step(dt, jump, slide, attract) {
    state.time += dt;
    // Jumping out of a hide ends it at once, with a second of grace and the
    // same room the timer exit gives — the farmer was looking the wrong way.
    if (jump && state.hide.hidden && !attract) {
      exitHide(state.hide);
      state.searching = false;
      state.farmerGap = Math.min(state.farmerGap + HIDE.exitGapBonus, FARMER.gapMax);
      state.invulnerable = 1.0;
    }
    // While hidden the world waits: the turkey ducks behind the bale while
    // the farmer walks up to it, searching ("?"), instead of running the
    // turkey down. No distance, no spawns, no hits until the turkey slips out.
    if (state.hide.hidden && !attract) {
      state.searching = true;
      state.sprinting = false;
      if (state.spottedFlash > 0) state.spottedFlash -= dt;
      state.farmerGap = Math.max(state.farmerGap - HIDE.approachPerSecond * dt, HIDE.approachFloor);
      if (state.hide.bale) state.hide.bale.x = state.turkey.x + 6;
      if (!updateHide(state.hide, dt)) {
        state.searching = false;
        state.farmerGap = Math.min(state.farmerGap + HIDE.exitGapBonus, FARMER.gapMax);
        state.invulnerable = 1.0;
      }
      return 0;
    }
    const turkey = state.turkey;
    const progress = Math.min(state.distance / GOAL_METRES, 1);
    state.zone = zoneIndex(state.distance);
    state.speed = Math.min(SPEED.start + state.distance * SPEED.perMetre, SPEED.max);
    const move = state.speed * dt;
    state.distancePx += move;
    if (!attract) state.distance = state.distancePx / PX_PER_METRE;

    // The turkey: jump, gravity, slide, run cycle.
    if (jump && turkey.grounded && !attract) {
      turkey.vy = TURKEY.jumpVelocity;
      turkey.grounded = false;
      turkey.sliding = false;
    }
    if (!turkey.grounded) {
      turkey.vy += TURKEY.gravity * dt;
      if (slide) turkey.vy += TURKEY.gravity * 0.9 * dt;
      turkey.y += turkey.vy * dt;
      if (turkey.y >= FIELD.groundY) {
        turkey.y = FIELD.groundY;
        turkey.vy = 0;
        turkey.grounded = true;
      }
    }
    turkey.sliding = turkey.grounded && slide;
    turkey.runPhase += (state.speed / 60) * dt;

    if (state.invulnerable > 0) state.invulnerable -= dt;

    // The farmer: clean running pulls the turkey ahead; close in, he sprints
    // to run it down, and only corn buys room back out of the sprint. Pull
    // far ahead and he loses the trail: he stops to search for the turkey,
    // walking toward it with a "?" while the sprint pressure is off, then
    // drifts back as the turkey pulls away again.
    if (!attract && state.over === null) {
      const wasClose = state.farmerGap < 200;
      if (state.searchTimer > 0) {
        state.searchTimer -= dt;
        state.searching = true;
        state.sprinting = false;
        state.farmerGap = Math.max(state.farmerGap - SEARCH.approachPerSecond * dt, 200);
        if (state.searchTimer <= 0) state.searching = false;
      } else if (state.farmerGap < 200) {
        state.farmerGap = Math.max(state.farmerGap - FARMER.sprintDrain * dt, FARMER.sprintFloor);
        state.sprinting = true;
      } else {
        state.farmerGap = Math.min(state.farmerGap + 10 * dt, FARMER.gapMax);
        state.sprinting = false;
        if (state.farmerGap >= SEARCH.gapThreshold) {
          state.searchTimer = SEARCH.duration;
          state.searching = true;
        }
      }
      if (!wasClose && state.farmerGap < 200) state.spottedFlash = 1.2;
      if (state.spottedFlash > 0) state.spottedFlash -= dt;
    }

    // Spawn obstacles, corn and the golden feather.
    state.obstacleTimer -= dt;
    if (state.obstacleTimer <= 0) {
      spawnObstacle();
      const interval = OBSTACLE.intervalStart + (OBSTACLE.intervalEnd - OBSTACLE.intervalStart) * progress;
      state.obstacleTimer = interval * random.range(0.9, 1.25);
    }
    state.cornTimer -= dt;
    if (state.cornTimer <= 0) {
      spawnCorn();
      state.cornTimer = PICKUP.cornInterval * random.range(0.8, 1.3);
    }
    if (!attract && state.distance >= state.featherAt) {
      spawnFeather();
      state.featherAt += PICKUP.featherEveryMetres;
    }

    // Autumn leaves drift down over the farm.
    state.leafTimer -= dt;
    if (state.leafTimer <= 0) {
      spawnLeaf();
      state.leafTimer = random.range(0.25, 0.7);
    }

    let events = 0;
    const box = turkeyBox();

    for (const item of obstacles) {
      if (!item.active) continue;
      item.x -= move;
      if (item.kind === KIND_KNIFE) item.spin += dt * 9;
      if (item.x + item.width < -80) {
        item.active = false;
        continue;
      }
      if (!item.passed && item.x + item.width < turkey.x) {
        item.passed = true;
        if (!attract) state.score += 5;
      }
      if (attract || state.over !== null || state.invulnerable > 0) continue;
      const overlap =
        item.x + 10 < box.x + box.width &&
        item.x + item.width - 10 > box.x &&
        item.y + 6 < box.y + box.height &&
        item.y + item.height - 4 > box.y;
      if (overlap) {
        // Sliding into a hay bale hides the turkey behind it instead of a hit:
        // the farmer loses the trail and searches for it.
        if (item.kind === KIND_HAY && turkey.sliding && turkey.grounded && !state.hide.hidden) {
          enterHide(state.hide, item);
          item.passed = true;
          state.searching = true;
        } else {
          events |= hit();
        }
      }
    }

    for (const item of pickups) {
      if (!item.active) continue;
      item.x -= move;
      item.bob += dt * 4;
      if (item.x + item.width < -80) {
        item.active = false;
        continue;
      }
      if (attract || state.over !== null) continue;
      const overlap =
        item.x < box.x + box.width &&
        item.x + item.width > box.x &&
        item.y < box.y + box.height &&
        item.y + item.height > box.y;
      if (overlap) {
        item.active = false;
        if (item.kind === KIND_CORN) {
          state.score += PICKUP.cornPoints;
          state.farmerGap = Math.min(state.farmerGap + PICKUP.cornGap, FARMER.gapMax);
        } else {
          state.score += PICKUP.featherPoints;
          state.farmerGap = Math.min(state.farmerGap + PICKUP.featherGap, FARMER.gapMax);
        }
        events |= EVENT_PICKUP;
      }
    }

    for (const leaf of leaves) {
      if (!leaf.active) continue;
      leaf.x -= (30 + Math.sin(state.time + leaf.bob) * 18) * dt;
      leaf.y += 55 * dt;
      if (leaf.y > FIELD.height + 20) leaf.active = false;
    }

    // The forest gate: reaching it ends the run in an escape.
    if (!attract && state.over === null && state.distance >= GOAL_METRES) {
      state.over = 'escaped';
      events |= EVENT_OVER;
    }
    if (attract && state.distancePx > 9000) {
      // Loop the attract run so the title screen never runs out of road.
      state.distancePx = 0;
    }
    return events;
  }

  /** Screen x of the forest gate, or null while it is still off-screen. */
  function gateX() {
    const gateWorldPx = GOAL_METRES * PX_PER_METRE;
    const x = state.turkey.x + (gateWorldPx - state.distancePx) + 120;
    return x > FIELD.width + 200 || x < -200 ? null : x;
  }

  reset();
  return { state, obstacles, pickups, leaves, reset, step, gateX };
}
