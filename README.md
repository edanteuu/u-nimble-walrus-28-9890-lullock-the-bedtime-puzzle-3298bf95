# u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/edanteuu/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/edanteuu/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Lullock: the bedtime puzzle that dims you to sleep. A calm bedtime puzzle —
no score, no timer, no fail state. Turn a slow moon dial, settle three
sleeping stars into their constellation hollows, and watch the night dim
and the hum quiet with you, until a slow breathing cue closes the session.

## Run it

```sh
cd game
python3 -m http.server 8000
```

Then open http://127.0.0.1:8000/index.html in desktop Chrome.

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

---

<sub>Entered on [make.fun](https://make.fun/?ref=edanteuu&utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
