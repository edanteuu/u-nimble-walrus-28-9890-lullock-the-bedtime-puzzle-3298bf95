// Lullock — session constants. Everything here is a tuning knob for one
// slow, quiet session: no score, no timer, no fail state.

export const CONFIG = {
  width: 1280,
  height: 720,
  centerX: 640,
  centerY: 360,

  // The moon dial.
  dialRadius: 225,
  dialRingWidth: 46,
  orbRadius: 24,
  hollowRadius: 34,
  // An orb settles when its centre is this close (degrees) to its hollow.
  alignDegrees: 6,
  // The dial never turns faster than this, however hard it is dragged.
  maxRotateDegPerSec: 10,
  // One arrow-key press nudges the dial's target by this much.
  keyStepDegrees: 12,

  // Orb home angles on the dial (degrees). Hollow angles are fixed in the
  // world. Each pair needs a different dial turn to meet: orb 0 at 40 deg,
  // orb 2 at 60 deg, orb 1 at 80 deg, so the stars settle one by one.
  orbAngles: [0, 120, 240],
  hollowAngles: [40, 200, 300],
  orbColors: ['#ffe9a8', '#ffd6e8', '#cfe8ff'],

  // Sky gradient [top, bottom] for dim steps 0..3, dusk fading to near-night.
  skies: [
    ['#3d4170', '#1d1e44'],
    ['#2e3160', '#151631'],
    ['#20234c', '#0e0f26'],
    ['#13152f', '#060615'],
  ],
  // How bright the little background stars shine at each dim step.
  starAlpha: [0.9, 0.7, 0.5, 0.32],
  // Hum loudness at each dim step; the night quiets as it darkens.
  humGain: [0.05, 0.04, 0.03, 0.02],

  // The breathing cue after the last star settles.
  breath: {
    inhaleSeconds: 4,
    exhaleSeconds: 6,
    breaths: 2,
    circleMinRadius: 90,
    circleMaxRadius: 210,
  },

  // Calm on-screen words.
  title: 'Lullock',
  subtitle: 'turn the dial, slowly — settle each star, and the night will dim with you',
  dragHint: 'drag the dial, or use the arrow keys',
  hints: [
    'three stars are sleeping on the dial — turn it gently to guide them home',
    'one star settled — the night grows darker',
    'two stars settled — the night grows darker still',
  ],
  goodnight: 'goodnight — sleep well',
  againHint: 'press R to begin again',
  soundOn: 'sound: on  (M)',
  soundOff: 'sound: off  (M)',
};
