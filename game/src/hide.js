// Hiding: slide into a hay bale and the turkey ducks behind it while the
// farmer loses the trail. One job: the hidden state and its timer. The world
// owns when hiding starts and ends; this module only holds the state.
import { HIDE } from './config.js';

/** The obstacle kind a turkey can hide behind. */
export const HIDE_SPOT_KIND = 'hay';

export function createHide() {
  return { hidden: false, timer: 0, bale: null };
}

export function enterHide(hide, bale) {
  hide.hidden = true;
  hide.timer = HIDE.duration;
  hide.bale = bale;
}

export function exitHide(hide) {
  hide.hidden = false;
  hide.timer = 0;
  hide.bale = null;
}

/** Tick the hide timer; returns true while the turkey stays hidden. */
export function updateHide(hide, dt) {
  if (!hide.hidden) return false;
  hide.timer -= dt;
  if (hide.timer <= 0) {
    exitHide(hide);
    return false;
  }
  return true;
}
