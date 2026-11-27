// The screenshot scenes behind ?shot=start|play|escape|caught. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (look ahead, jump the ground obstacles, slide under the knives, grab the
// corn), so the frame is what a real game looks like and the same seed always gives
// the same frame. The caught scene's pilot is deliberately short-sighted, so it is
// caught out once the knives speed up, as a hurried player is. The escape scene
// fast-forwards the world to just before the forest gate, then plays the last stretch.
import { GOAL_METRES, STEP } from './config.js';
import { EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
const HORIZON_PLAY = 0.85;
const HORIZON_CAUGHT = 0.22;
const SAMPLE = 1 / 30;
/** Extra room, each side, the pilot keeps between the turkey and an obstacle. */
const MARGIN = 12;
/** How far ahead, in seconds, the pilot starts a jump for a ground obstacle. */
const JUMP_LEAD = 0.3;

function timeToItem(state, item) {
  return (item.x - (state.turkey.x + 92)) / state.speed;
}

/**
 * What the pilot does this step. It watches every obstacle in reach, not just the
 * nearest: a knife right ahead and an oven just behind it must not trap it. A jump
 * wins over a slide when a ground obstacle is due — a full jump clears a knife's
 * height band too once the turkey's feet are above it.
 */
function autopilot(world, horizon, canJump) {
  const state = world.state;
  const turkey = state.turkey;
  let jump = false;
  let slide = false;
  for (const item of world.obstacles) {
    if (!item.active) continue;
    if (item.x + item.width < turkey.x) continue;
    if (item.x > turkey.x + state.speed * horizon) continue;
    const time = timeToItem(state, item);
    if (item.kind === KIND_KNIFE) {
      if (time < 0.35 && item.x + item.width > turkey.x) slide = true;
    } else if (canJump && turkey.grounded && time < JUMP_LEAD && time > 0) {
      jump = true;
    }
  }
  if (jump) slide = false;
  return { jump, slide };
}

/**
 * Set `world` to the named scene (start, play, escape or caught; any other name is
 * start) and return the screen to draw over it and the best distance to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'escape' && name !== 'caught') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, false, false, true);
    return { screen: SCREEN_TITLE, best: 847 };
  }
  if (name === 'escape') {
    // Fast-forward: place the turkey 40 m short of the gate, then play the finish.
    world.state.distancePx = (GOAL_METRES - 40) * 40;
    world.state.distance = GOAL_METRES - 40;
    world.state.score = 1240;
    world.state.lives = 2;
    world.state.farmerGap = 300;
    for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
      const pilot = autopilot(world, HORIZON_PLAY, true);
      if (world.step(STEP, pilot.jump, pilot.slide, false) & EVENT_OVER) break;
    }
    return { screen: SCREEN_OVER, best: Math.floor(world.state.distance) };
  }
  const horizon = name === 'caught' ? HORIZON_CAUGHT : HORIZON_PLAY;
  const canJump = name !== 'caught';
  const limit = name === 'caught' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const pilot = autopilot(world, horizon, canJump);
    if (world.step(STEP, pilot.jump, pilot.slide, false) & EVENT_OVER) break;
  }
  if (name === 'play') {
    // A clean 30 s run pulls the farmer off-screen; pull him back into frame so the
    // chase — the point of the game — is visible in the gameplay screenshot.
    world.state.farmerGap = 210;
  }
  const over = world.state.over !== null;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.distance) };
}
