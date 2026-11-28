// Lullock — session state and settle logic. The dial carries three orbs;
// the hollows stay fixed in the world. An orb settles when the dial has
// turned far enough to bring it within a few degrees of its hollow. A
// settled orb locks into its hollow and stops travelling with the dial.

import { CONFIG } from './config.js';

export function normDegrees(a) {
  let v = a % 360;
  if (v > 180) v -= 360;
  if (v < -180) v += 360;
  return v;
}

export function createState() {
  return {
    rotation: 0,        // current dial angle, degrees
    targetRotation: 0,  // where the dial is easing toward, degrees
    settled: [false, false, false],
    settledCount: 0,
    phase: 'play',      // 'play' | 'breath' | 'done'
    breathStartMs: null,
    breathDone: false,
    muted: false,
    audioStarted: false,
    // For the gentle fade from the dial to the breathing cue.
    breathFade: 0,      // 0 = dial fully visible, 1 = dial gone
  };
}

export function resetState(state) {
  state.rotation = 0;
  state.targetRotation = 0;
  state.settled = [false, false, false];
  state.settledCount = 0;
  state.phase = 'play';
  state.breathStartMs = null;
  state.breathDone = false;
  state.breathFade = 0;
}

// World angle of an orb that is still riding the dial.
export function orbWorldAngle(state, i) {
  return normDegrees(state.rotation + CONFIG.orbAngles[i]);
}

// Ease the dial toward its target, never faster than the gentle cap.
export function updateRotation(state, dtSeconds) {
  const diff = normDegrees(state.targetRotation - state.rotation);
  const maxStep = CONFIG.maxRotateDegPerSec * dtSeconds;
  const step = Math.max(-maxStep, Math.min(maxStep, diff));
  state.rotation = normDegrees(state.rotation + step);
}

// Check every unsettled orb against its hollow. Returns the indexes that
// have just settled this frame. When the last one settles, the session
// moves into the breathing cue.
export function checkSettles(state, nowMs) {
  const newly = [];
  for (let i = 0; i < 3; i++) {
    if (state.settled[i]) continue;
    const diff = Math.abs(normDegrees(orbWorldAngle(state, i) - CONFIG.hollowAngles[i]));
    if (diff <= CONFIG.alignDegrees) {
      state.settled[i] = true;
      state.settledCount++;
      newly.push(i);
    }
  }
  if (newly.length > 0 && state.settledCount >= 3 && state.phase === 'play') {
    state.phase = 'breath';
    state.breathStartMs = nowMs;
  }
  return newly;
}

// How far the dial has faded once breathing begins (0..1 over ~2.5 s).
export function updateBreathFade(state, dtSeconds) {
  if (state.phase === 'breath' || state.phase === 'done') {
    state.breathFade = Math.min(1, state.breathFade + dtSeconds / 2.5);
  }
}
