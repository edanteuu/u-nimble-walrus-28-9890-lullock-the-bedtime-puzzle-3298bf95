// Lullock — all canvas drawing: the dusk sky, the little stars, the moon
// dial with its arcs, orbs and hollows, and the breathing cue. The palette
// stays low-contrast and soft at every dim step.

import { CONFIG } from './config.js';
import { breathRadius, breathState, breathsDone } from './breath.js';
import { normDegrees } from './state.js';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

// Fixed seed, so the little stars sit in the same places every session.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(20261129);
  const list = [];
  for (let i = 0; i < 110; i++) {
    list.push({
      x: 40 + rand() * (CONFIG.width - 80),
      y: 30 + rand() * (CONFIG.height - 60),
      r: 0.6 + rand() * 1.5,
      twinkle: rand() * TAU,
    });
  }
  return list;
})();

function starPath(ctx, x, y, outer, inner, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function pointOnRing(angleDeg, radius) {
  const a = angleDeg * DEG;
  return {
    x: CONFIG.centerX + Math.cos(a) * radius,
    y: CONFIG.centerY + Math.sin(a) * radius,
  };
}

function drawSky(ctx, dim, timeMs) {
  const sky = CONFIG.skies[dim];
  const grad = ctx.createLinearGradient(0, 0, 0, CONFIG.height);
  grad.addColorStop(0, sky[0]);
  grad.addColorStop(1, sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);

  // Little background stars, gently twinkling, dimmer as the night deepens.
  const base = CONFIG.starAlpha[dim];
  for (const s of STARS) {
    const tw = 0.75 + 0.25 * Math.sin(timeMs / 1400 + s.twinkle);
    ctx.globalAlpha = base * tw;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // A soft, sleepy moon in the upper right.
  const moon = ctx.createRadialGradient(1120, 110, 8, 1120, 110, 90);
  moon.addColorStop(0, 'rgba(255, 244, 214, 0.85)');
  moon.addColorStop(0.35, 'rgba(255, 244, 214, 0.28)');
  moon.addColorStop(1, 'rgba(255, 244, 214, 0)');
  ctx.fillStyle = moon;
  ctx.beginPath();
  ctx.arc(1120, 110, 90, 0, TAU);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 246, 220, 0.9)';
  ctx.beginPath();
  ctx.arc(1120, 110, 34, 0, TAU);
  ctx.fill();
}

function drawDial(ctx, state) {
  const { centerX: cx, centerY: cy, dialRadius: r } = CONFIG;

  // Soft glow behind the dial.
  const glow = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r * 1.35);
  glow.addColorStop(0, 'rgba(180, 190, 255, 0.10)');
  glow.addColorStop(1, 'rgba(180, 190, 255, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.35, 0, TAU);
  ctx.fill();

  // The ring, divided into eight gentle arcs.
  for (let i = 0; i < 8; i++) {
    const a0 = (state.rotation + i * 45) * DEG;
    const a1 = (state.rotation + (i + 1) * 45) * DEG;
    ctx.beginPath();
    ctx.arc(cx, cy, r, a0, a1);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(214, 222, 255, 0.55)' : 'rgba(214, 222, 255, 0.22)';
    ctx.lineWidth = CONFIG.dialRingWidth;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r - CONFIG.dialRingWidth / 2, 0, TAU);
  ctx.strokeStyle = 'rgba(230, 234, 255, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r + CONFIG.dialRingWidth / 2, 0, TAU);
  ctx.strokeStyle = 'rgba(230, 234, 255, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // A small centre mark, like the dial's quiet heart.
  ctx.fillStyle = 'rgba(232, 236, 255, 0.5)';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, TAU);
  ctx.fill();

  // The hollows: faint outlined stars, fixed in the world.
  for (let i = 0; i < 3; i++) {
    const p = pointOnRing(CONFIG.hollowAngles[i], r);
    starPath(ctx, p.x, p.y, CONFIG.hollowRadius, CONFIG.hollowRadius * 0.45);
    ctx.strokeStyle = state.settled[i]
      ? 'rgba(255, 233, 168, 0.9)'
      : 'rgba(214, 222, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // The orbs: glowing stars riding the dial, or locked into their hollow.
  for (let i = 0; i < 3; i++) {
    const angle = state.settled[i]
      ? CONFIG.hollowAngles[i]
      : normDegrees(state.rotation + CONFIG.orbAngles[i]);
    const p = pointOnRing(angle, r);
    const color = CONFIG.orbColors[i];
    const glowR = CONFIG.orbRadius * 2.4;
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, glowR);
    g.addColorStop(0, color);
    g.addColorStop(0.4, color + '55');
    g.addColorStop(1, color + '00');
    ctx.globalAlpha = state.settled[i] ? 1 : 0.9;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, glowR, 0, TAU);
    ctx.fill();
    starPath(ctx, p.x, p.y, CONFIG.orbRadius, CONFIG.orbRadius * 0.45);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawText(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(235, 238, 255, 0.92)';
  ctx.font = '300 44px Georgia, "Times New Roman", serif';
  ctx.fillText(CONFIG.title, CONFIG.centerX, 78);

  ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(220, 224, 250, 0.75)';
  ctx.fillText(CONFIG.subtitle, CONFIG.centerX, 112);

  // The hint line under the dial changes as stars settle, and falls
  // silent once the breathing cue begins (hints only has entries for
  // 0..2 settled stars, so the breath phase shows nothing here).
  ctx.font = '18px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(220, 224, 250, 0.7)';
  if (state.phase === 'play') {
    const hint = state.settledCount === 0 ? CONFIG.dragHint : CONFIG.hints[state.settledCount];
    ctx.fillText(hint, CONFIG.centerX, 668);
  }

  // Sound toggle, bottom right.
  ctx.textAlign = 'right';
  ctx.font = '15px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(220, 224, 250, 0.6)';
  ctx.fillText(state.muted ? CONFIG.soundOff : CONFIG.soundOn, CONFIG.width - 24, CONFIG.height - 24);
}

function drawBreath(ctx, state, nowMs) {
  const elapsed = (nowMs - state.breathStartMs) / 1000;
  const b = breathState(elapsed);
  const cx = CONFIG.centerX;
  const cy = CONFIG.centerY + 10;

  if (b.phase !== 'done') {
    const radius = breathRadius(b.scale);
    const glow = ctx.createRadialGradient(cx, cy, radius * 0.2, cx, cy, radius * 1.3);
    glow.addColorStop(0, 'rgba(190, 200, 255, 0.28)');
    glow.addColorStop(1, 'rgba(190, 200, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 1.3, 0, TAU);
    ctx.fill();

    ctx.fillStyle = 'rgba(200, 208, 255, 0.20)';
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220, 226, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, TAU);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(235, 238, 255, 0.9)';
    ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
    ctx.fillText(b.label, cx, cy + 10);

    // Small dots: one filled per finished breath.
    const done = breathsDone(elapsed);
    for (let i = 0; i < CONFIG.breath.breaths; i++) {
      ctx.fillStyle = i < done ? 'rgba(235, 238, 255, 0.9)' : 'rgba(235, 238, 255, 0.3)';
      ctx.beginPath();
      ctx.arc(cx - 14 + i * 28, cy + radius + 42, 5, 0, TAU);
      ctx.fill();
    }
  } else {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(235, 238, 255, 0.92)';
    ctx.font = 'italic 40px Georgia, "Times New Roman", serif';
    ctx.fillText(CONFIG.goodnight, cx, cy - 10);
    ctx.font = '18px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(220, 224, 250, 0.65)';
    ctx.fillText(CONFIG.againHint, cx, cy + 34);
  }
}

export function draw(ctx, state, nowMs) {
  const dim = Math.max(0, Math.min(3, state.settledCount));
  drawSky(ctx, dim, nowMs);

  // The dial fades out as the breathing cue takes over.
  if (state.breathFade < 1) {
    ctx.save();
    ctx.globalAlpha = 1 - state.breathFade;
    drawDial(ctx, state);
    ctx.restore();
  }
  if (state.phase === 'breath' || state.phase === 'done') {
    drawBreath(ctx, state, nowMs);
  }
  drawText(ctx, state);
}
