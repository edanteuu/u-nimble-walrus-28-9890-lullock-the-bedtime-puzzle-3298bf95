// Lullock — the breathing cue. After the last star settles, the dial
// fades and a large soft circle breathes: inhale for four seconds as it
// grows, exhale for six as it shrinks, two full breaths, then goodnight.

import { CONFIG } from './config.js';

const CYCLE = CONFIG.breath.inhaleSeconds + CONFIG.breath.exhaleSeconds;
const TOTAL = CYCLE * CONFIG.breath.breaths;

// Smooth ease in and out, so the circle never jumps.
function ease(t) {
  return 0.5 - 0.5 * Math.cos(Math.PI * t);
}

// State of the cue `elapsedSeconds` after it began.
export function breathState(elapsedSeconds) {
  if (elapsedSeconds >= TOTAL) {
    return { phase: 'done', label: '', scale: 0, progress: 1 };
  }
  const inCycle = elapsedSeconds % CYCLE;
  if (inCycle < CONFIG.breath.inhaleSeconds) {
    const t = ease(inCycle / CONFIG.breath.inhaleSeconds);
    return { phase: 'inhale', label: 'breathe in', scale: t, progress: elapsedSeconds / TOTAL };
  }
  const t = ease((inCycle - CONFIG.breath.inhaleSeconds) / CONFIG.breath.exhaleSeconds);
  return { phase: 'exhale', label: 'breathe out', scale: 1 - t, progress: elapsedSeconds / TOTAL };
}

// Circle radius for a breath scale of 0..1.
export function breathRadius(scale) {
  const b = CONFIG.breath;
  return b.circleMinRadius + (b.circleMaxRadius - b.circleMinRadius) * scale;
}

// How many breaths have finished, for the small dots under the cue.
export function breathsDone(elapsedSeconds) {
  return Math.min(CONFIG.breath.breaths, Math.floor(elapsedSeconds / CYCLE));
}
