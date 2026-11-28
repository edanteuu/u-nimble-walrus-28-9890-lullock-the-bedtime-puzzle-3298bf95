// Lullock — bootstrap, animation loop, and screenshot (?shot=) support.
// In shot mode the scene is frozen and deterministic: a headless screenshot
// captures exactly the intended state, with no randomness and no waiting.

import { CONFIG } from './config.js';
import { createState, checkSettles, resetState, updateBreathFade, updateRotation } from './state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, isMuted, playChime, setBreathingQuiet, setHumStep, setMuted } from './audio.js';
import { breathState } from './breath.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const state = createState();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

// Fixed clock for shot mode, so every render is identical.
const SHOT_NOW = 2000;

function applyShot(name) {
  if (name === 'start') {
    // Bright dusk opening, nothing settled. The default state already is this.
  } else if (name === 'mid') {
    state.rotation = 40;
    state.targetRotation = 40;
    state.settled = [true, false, false];
    state.settledCount = 1;
  } else if (name === 'late') {
    state.rotation = 60;
    state.targetRotation = 60;
    state.settled = [true, false, true];
    state.settledCount = 2;
  } else if (name === 'breath') {
    state.rotation = 80;
    state.targetRotation = 80;
    state.settled = [true, true, true];
    state.settledCount = 3;
    state.phase = 'breath';
    // Mid-inhale: two seconds into the first breath, circle half grown.
    state.breathStartMs = SHOT_NOW - 2000;
    state.breathFade = 1;
  }
}

if (shot) applyShot(shot);

attachInput(canvas, {
  onInteract() {
    if (!shot) {
      ensureAudio();
      state.audioStarted = true;
    }
  },
  onDrag(deltaDeg) {
    if (state.phase !== 'play') return;
    state.targetRotation += deltaDeg;
  },
  onKeyTurn(direction) {
    if (state.phase !== 'play') return;
    state.targetRotation += direction * CONFIG.keyStepDegrees;
  },
  onToggleSound() {
    setMuted(!isMuted());
    state.muted = isMuted();
  },
  onReset() {
    resetState(state);
    setBreathingQuiet(false);
    setHumStep(0);
  },
});

// Render once immediately, so shot mode captures the scene on load.
draw(ctx, state, shot ? SHOT_NOW : performance.now());

let lastMs = performance.now();

function frame(nowMs) {
  requestAnimationFrame(frame);
  if (shot) {
    // Frozen scene: keep drawing the same fixed frame.
    draw(ctx, state, SHOT_NOW);
    return;
  }
  const dt = Math.min(0.1, Math.max(0, (nowMs - lastMs) / 1000));
  lastMs = nowMs;

  if (state.phase === 'play') {
    updateRotation(state, dt);
    const newly = checkSettles(state, nowMs);
    if (newly.length > 0) {
      playChime();
      setHumStep(state.settledCount);
      if (state.phase === 'breath') setBreathingQuiet(true);
    }
  } else if (state.phase === 'breath') {
    updateBreathFade(state, dt);
    const elapsed = (nowMs - state.breathStartMs) / 1000;
    if (breathState(elapsed).phase === 'done') {
      state.phase = 'done';
    }
  }

  draw(ctx, state, nowMs);
}

requestAnimationFrame(frame);
