// Mouse and keyboard input, translated into canvas coordinates. The game reads clicks as
// (x, y, button) events and keys as named actions; the loop in main.js decides what they do.

export const ACTION_CONFIRM = 1;
export const ACTION_HINT = 2;
export const ACTION_MUTE = 4;
export const ACTION_RESTART = 8;

/** Convert a pointer event on the canvas to logical 1280x720 coordinates. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = 1280 / rect.width;
  const scaleY = 720 / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export function createInput(canvas) {
  const clicks = [];
  const hovers = { x: -1, y: -1 };
  let actions = 0;
  let keyQueue = [];

  function onPointerMove(event) {
    const p = toLogical(canvas, event);
    hovers.x = p.x;
    hovers.y = p.y;
  }

  function onPointerDown(event) {
    const p = toLogical(canvas, event);
    clicks.push({ x: p.x, y: p.y, button: event.button, at: performance.now() });
    event.preventDefault();
  }

  function onKeyDown(event) {
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'h' || event.key === 'H' || event.key === '?') {
      actions |= ACTION_HINT;
    } else if (event.key === 'm' || event.key === 'M') {
      actions |= ACTION_MUTE;
    } else if (event.key === 'r' || event.key === 'R') {
      actions |= ACTION_RESTART;
    } else if (event.key === 'Escape') {
      keyQueue.push('escape');
    }
  }

  function onContextMenu(event) {
    event.preventDefault();
  }

  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', onContextMenu);
  window.addEventListener('keydown', onKeyDown);

  return {
    hover() {
      return { x: hovers.x, y: hovers.y };
    },
    /** Drain the clicks since the last call. */
    takeClicks() {
      return clicks.splice(0, clicks.length);
    },
    takeActions() {
      const a = actions;
      actions = 0;
      return a;
    },
    takeKeys() {
      return keyQueue.splice(0, keyQueue.length);
    },
  };
}
