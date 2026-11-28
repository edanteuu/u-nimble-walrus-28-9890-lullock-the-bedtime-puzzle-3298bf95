// Lullock — input. Drag the dial with the pointer, or nudge it with the
// arrow keys. M toggles sound, R begins again. Nothing here is fast: a
// drag only moves the dial's target, and the dial itself turns slowly.

import { CONFIG } from './config.js';

function pointerAngle(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * CONFIG.width;
  const y = ((event.clientY - rect.top) / rect.height) * CONFIG.height;
  return Math.atan2(y - CONFIG.centerY, x - CONFIG.centerX) * 180 / Math.PI;
}

export function attachInput(canvas, hooks) {
  let dragging = false;
  let lastAngle = 0;

  canvas.addEventListener('pointerdown', (event) => {
    hooks.onInteract();
    // The sound label lives in the bottom-right corner; a tap there
    // toggles sound instead of turning the dial.
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * CONFIG.width;
    const y = ((event.clientY - rect.top) / rect.height) * CONFIG.height;
    if (x > CONFIG.width - 210 && y > CONFIG.height - 52) {
      hooks.onToggleSound();
      return;
    }
    dragging = true;
    lastAngle = pointerAngle(canvas, event);
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(canvas, event);
    let delta = angle - lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    lastAngle = angle;
    hooks.onDrag(delta);
  });

  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      hooks.onInteract();
      hooks.onKeyTurn(event.key === 'ArrowRight' ? 1 : -1);
    } else if (event.key === 'm' || event.key === 'M') {
      hooks.onToggleSound();
    } else if (event.key === 'r' || event.key === 'R') {
      hooks.onReset();
    }
  });
}
