// Keyboard and pointer input. Held arrow keys give a turning direction; one-shot presses
// (begin, pause) are queued as bit flags and taken once by the loop, so a press between two
// frames is never lost and never counted twice. Dragging turns the ring by the pointer's angle
// around the dial centre, capped per frame so a fast flick still turns gently.

import { DIAL, MAX_DRAG_STEP } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(canvas) {
  let left = false;
  let right = false;
  let actions = 0;
  let dragging = false;
  let lastPointerAngle = 0;
  let dragDelta = 0;

  /** The pointer's angle around the dial centre, in canvas coordinates. */
  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const view = canvas.__lullockView;
    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;
    const logicalX = view ? (x - view.x) / view.scale : x;
    const logicalY = view ? (y - view.y) / view.scale : y;
    return Math.atan2(logicalY - DIAL.y, logicalX - DIAL.x);
  }

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    dragging = false;
  });

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastPointerAngle = pointerAngle(event);
    actions |= ACTION_CONFIRM;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event);
    let delta = angle - lastPointerAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    dragDelta += Math.max(-MAX_DRAG_STEP, Math.min(MAX_DRAG_STEP, delta));
    lastPointerAngle = angle;
  });
  const endDrag = () => {
    dragging = false;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return {
    /** -1 for left, 1 for right, 0 for neither or both. */
    direction() {
      return (right ? 1 : 0) - (left ? 1 : 0);
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Radians the pointer turned the ring since the last call; 0 when not dragging. */
    takeDragDelta() {
      const taken = dragDelta;
      dragDelta = 0;
      return taken;
    },
  };
}
