// Lullock — sound, WebAudio only, no audio files. A soft hum of two
// detuned sine oscillators through a low-pass filter, gentle sine chimes
// when a star settles, and a quieter hum while the player breathes.

import { CONFIG } from './config.js';

let ctx = null;
let masterGain = null;
let humGain = null;
let muted = false;
let started = false;

function makeContext() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  const c = new AC();
  const master = c.createGain();
  master.gain.value = muted ? 0 : 1;
  master.connect(c.destination);

  // Two detuned sines, low and slow, through a soft low-pass filter.
  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(master);

  const hum = c.createGain();
  hum.gain.value = CONFIG.humGain[0];
  hum.connect(filter);

  const oscA = c.createOscillator();
  oscA.type = 'sine';
  oscA.frequency.value = 110;
  const oscB = c.createOscillator();
  oscB.type = 'sine';
  oscB.frequency.value = 110.6;
  oscA.connect(hum);
  oscB.connect(hum);
  oscA.start();
  oscB.start();

  ctx = c;
  masterGain = master;
  humGain = hum;
  return c;
}

// Call on the first pointer or key interaction; browsers need a gesture.
export function ensureAudio() {
  if (started) {
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return;
  }
  started = true;
  try {
    makeContext();
  } catch (e) {
    ctx = null;
  }
}

export function audioStarted() {
  return started;
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  if (masterGain && ctx) {
    masterGain.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.2);
  }
}

// The hum quiets one step each time a star settles.
export function setHumStep(step) {
  if (!ctx || !humGain) return;
  const level = CONFIG.humGain[Math.max(0, Math.min(3, step))];
  humGain.gain.setTargetAtTime(level, ctx.currentTime, 0.8);
}

// Quieter still while the player breathes.
export function setBreathingQuiet(on) {
  if (!ctx || !humGain) return;
  const base = CONFIG.humGain[3];
  humGain.gain.setTargetAtTime(on ? base * 0.45 : base, ctx.currentTime, 1.2);
}

// A soft two-note chime: a low sine that blooms and fades, then a higher one.
export function playChime() {
  if (!ctx || !masterGain || muted) return;
  const now = ctx.currentTime;
  const notes = [523.25, 783.99];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    const start = now + i * 0.22;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(0.12, start + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(start);
    osc.stop(start + 1.7);
  });
}
