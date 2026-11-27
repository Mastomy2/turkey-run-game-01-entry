// Keyboard and mouse, in one place. Arrow keys / WASD / Space jump, Down / S slides,
// P pauses, Enter or Space confirms, R restarts. A mouse click jumps (or confirms on a
// menu screen); the on-screen buttons are hit-tested by the caller through the same
// click position. Every action is consumed once, so holding a key never double-fires.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_CONFIRM = 4;
export const ACTION_PAUSE = 8;
export const ACTION_RESTART = 16;

export function createInput(canvas) {
  let actions = 0;
  let slideHeld = false;
  let jumpHeld = false;
  let click = null;
  let clickCount = 0;

  function press(action) {
    actions |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        event.preventDefault();
        jumpHeld = true;
        press(ACTION_JUMP | ACTION_CONFIRM);
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        slideHeld = true;
        press(ACTION_SLIDE);
        break;
      case 'Enter':
        press(ACTION_CONFIRM);
        break;
      case 'KeyP':
      case 'Escape':
        press(ACTION_PAUSE);
        break;
      case 'KeyR':
        press(ACTION_RESTART);
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    switch (event.code) {
      case 'ArrowUp':
      case 'KeyW':
      case 'Space':
        jumpHeld = false;
        break;
      case 'ArrowDown':
      case 'KeyS':
        slideHeld = false;
        break;
      default:
        break;
    }
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    click = {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
    clickCount += 1;
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    /** Drain the actions pressed since the last call. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Is the slide key (or a held pointer) down right now? */
    sliding() {
      return slideHeld;
    },
    /** Is the jump key down right now? */
    jumping() {
      return jumpHeld;
    },
    /** The latest click in canvas pixels, or null when there was none. */
    takeClick() {
      const taken = click;
      click = null;
      return taken;
    },
    clickCount() {
      return clickCount;
    },
  };
}
