# Lullock

[![Made for make.fun](https://img.shields.io/badge/made%20for-make.fun-7c6cff)](https://make.fun)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A calm bedtime puzzle. No score, no timer, no fail state — just a slow
moon dial, three sleeping stars, and the night dimming with you.

## How to open it

Serve the `game/` folder and open `index.html` in a browser:

```sh
cd game
python3 -m http.server 8000
```

Then open http://127.0.0.1:8000/index.html

Everything is local: plain HTML, CSS and JavaScript, no libraries, no
network requests, no audio files. Sound is synthesized with WebAudio and
starts on your first click or key press.

## How a session works

- A large soft ring — the moon dial — sits in the centre, divided into
  eight gentle arcs. Three glowing orbs (sleeping stars) ride on it, and
  three faint constellation hollows wait fixed around the ring.
- Drag the dial with the pointer, or use the Left / Right arrow keys, to
  turn it. It eases toward where you point, never faster than about ten
  degrees per second.
- When an orb lines up with its hollow (within about six degrees), it
  settles with a soft chime: it locks into the hollow, the sky deepens
  one step toward night, the stars dim, and the hum quiets one step.
- When all three stars have settled, the dial fades and a breathing cue
  takes over: a large soft circle grows as you breathe in (about four
  seconds) and shrinks as you breathe out (about six seconds), for two
  full breaths, then "goodnight — sleep well".
- `M` toggles sound (or tap the sound label, bottom right). `R` begins
  the session again.
