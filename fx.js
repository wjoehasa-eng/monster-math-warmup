/* =========================================================================
   거대 괴물 격파! v2 — 화려한 Canvas 2D 이펙트 모음 (57종)
   모든 이펙트는 (ctx, effect, progress, env) 로 그린다.
   env = { W, H, cx, cy, R, q, tint } — 화면 크기/괴물 중심/반지름/품질배율
   ========================================================================= */
window.MMWFX = (() => {
'use strict';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeIn = (p) => p * p * p;

function rng(seed) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

let env = { W: 1, H: 1, cx: 1, cy: 1, R: 1, q: 1 };

const LIVES = {
  slash: 640, spark: 560, impactStar: 560, shockring: 600, thrust: 480, spin: 660,
  bolt: 660, shards: 660, flames: 760, rocks: 740, whirl: 740, wave: 800, arrows: 560,
  shadowSpikes: 680, meteor: 640, giantSword: 860, quake: 820, vacuum: 600,
  starBarrage: 800, claw: 600, beam: 720, rainbow: 820, dragon: 780, comet: 860,
  swordRain: 840, rift: 780, blackHole: 980, galaxy: 960, dimension: 860,
  sunflare: 960, flash: 340, streaks: 560, shield: 760,
  /* v2 신규 */
  sandStorm: 1100, sandPillar: 900, lavaBurst: 1000, nova: 900, pillars: 900,
  lightningStorm: 1050, aurora: 1100, crystalBloom: 950, petals: 950, geyser: 900,
  shatter: 800, ringBarrage: 950, orbitBlades: 900, sonic: 780, voidRift: 950,
  prism: 950, supernova: 1200, meteorShower: 1150, tornado: 1000, boltCage: 950,
  runeCircle: 950, eclipse: 1050, starburst: 950, poisonCloud: 1000, fireRing: 900,
  iceNova: 950, debris: 700, shockLine: 520
};

const H = {};

/* ------------------------------------------------------------------ 기본 */
H.slash = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const R = (e.r || 1) * env.R * 1.55;
  const ang = e.angle === undefined ? -0.6 : e.angle;
  const span = e.span === undefined ? 1.8 : e.span;
  const start = ang - span / 2;
  const head = start + span * easeOut(p);
  const col = e.color || '#bfe9ff';
  c.globalCompositeOperation = 'lighter';
  c.lineCap = 'round';
  const segs = 24;
  for (let i = 0; i < segs; i++) {
    const f = i / (segs - 1);
    const a = head - (head - start) * f;
    const taper = Math.sin(Math.PI * Math.min(1, (1 - f) * 1.08));
    c.globalAlpha = (1 - p) * 0.85 * (1 - f * 0.55);
    c.strokeStyle = f < 0.16 ? '#ffffff' : col;
    c.lineWidth = (1.5 + 17 * taper) * env.R / 120;
    c.beginPath(); c.arc(cx, cy, R * (1 - f * 0.035), a - 0.05, a + 0.02); c.stroke();
  }
  /* 얇은 잔상 선 */
  c.globalAlpha = (1 - p) * 0.35;
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(cx, cy, R * 1.02, start, head); c.stroke();
  c.globalAlpha = 1;
};

H.spark = (c, e, p) => {
  const n = Math.round((e.n || 16) * env.q), r = rng(e.seed);
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, sp = (0.35 + r()) * env.R * 2.1;
    const d = easeOut(p) * sp;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.9 - p * env.R * 0.22;
    const sz = (1.5 + r() * 4) * (1 - p);
    c.globalAlpha = 1 - p;
    c.fillStyle = i % 3 === 0 ? '#ffffff' : (e.color || '#cfe9ff');
    c.beginPath(); c.arc(x, y, Math.max(0.5, sz), 0, 6.3); c.fill();
    if (i % 5 === 0) { /* 잔상 */ c.globalAlpha = (1 - p) * 0.4;
      c.beginPath(); c.arc(x - Math.cos(a) * sz * 4, y - Math.sin(a) * sz * 4, Math.max(0.4, sz * 0.6), 0, 6.3); c.fill(); }
  }
  c.globalAlpha = 1;
};

H.impactStar = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const r = rng(e.seed);
  const sc = (e.size || 1) * env.R * (0.55 + easeOut(p) * 1.05);
  const alpha = Math.max(0, 1 - p * 1.05);
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = e.color || '#ffe9a8';
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + r() * 0.25;
    const len = sc * (i % 2 ? 0.55 : 1.15) * (0.65 + r() * 0.55);
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(cx + Math.cos(a - 0.09) * sc * 0.16, cy + Math.sin(a - 0.09) * sc * 0.16);
    c.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    c.lineTo(cx + Math.cos(a + 0.09) * sc * 0.16, cy + Math.sin(a + 0.09) * sc * 0.16);
    c.closePath(); c.fill();
  }
  c.globalAlpha = alpha * 0.9;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(cx, cy, sc * 0.24 * (1 - p * 0.55), 0, 6.3); c.fill();
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, sc * 0.9);
  g.addColorStop(0, 'rgba(255,255,255,' + (alpha * 0.85) + ')');
  g.addColorStop(1, 'rgba(255,240,180,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, sc * 0.9, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.shockring = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const max = (e.r || 1.8) * env.R;
  const rr = easeOut(p) * max;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = e.color || '#ffffff';
  c.lineWidth = (1 - p) * 14 + 1;
  c.beginPath(); c.ellipse(cx, cy, rr, rr * 0.62, 0, 0, 6.3); c.stroke();
  for (let k = 1; k <= 2; k++) {
    if (p <= k * 0.08) continue;
    c.globalAlpha = (1 - p) * 0.45 / k;
    c.lineWidth = (1 - p) * 6;
    c.beginPath(); c.ellipse(cx, cy, rr * (1 - k * 0.16), rr * 0.62 * (1 - k * 0.16), 0, 0, 6.3); c.stroke();
  }
  c.globalAlpha = 1;
};

H.thrust = (c, e, p) => {
  const dir = e.dir || 1;
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const len = env.W * 0.9;
  const pr = easeOut(Math.min(1, p * 1.7));
  const x0 = cx - dir * len * (1 - pr);
  const col = e.color || '#dff4ff';
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.max(0, 1 - p * 1.1);
  for (let i = 0; i < 12; i++) {
    const y = cy + (r() - 0.5) * env.R * 1.6;
    const w = len * 0.5 * (0.35 + r() * 0.8);
    c.strokeStyle = i % 2 ? col : '#ffffff';
    c.lineWidth = 1 + r() * 3;
    c.beginPath(); c.moveTo(cx - dir * w, y); c.lineTo(cx - dir * w * 0.12, y); c.stroke();
  }
  const g = c.createLinearGradient(cx - dir * env.R * 1.4, 0, cx + dir * env.R * 0.7, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, '#ffffff');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(cx + dir * env.R * 0.72, cy);
  c.lineTo(cx - dir * env.R * 0.3, cy - env.R * 0.19);
  c.lineTo(x0, cy - env.R * 0.06);
  c.lineTo(x0, cy + env.R * 0.06);
  c.lineTo(cx - dir * env.R * 0.3, cy + env.R * 0.19);
  c.closePath(); c.fill();
  c.globalAlpha = 1;
};

H.spin = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const R = (e.r || 1.35) * env.R;
  const a0 = -Math.PI / 2;
  const head = a0 + p * Math.PI * 5;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 34; i++) {
    const a = head - i * 0.05;
    if (a < a0) continue;
    c.globalAlpha = (1 - i / 34) * (1 - p) * 0.9;
    c.strokeStyle = i < 3 ? '#ffffff' : (e.color || '#bfe9ff');
    c.lineWidth = (1 - i / 34) * 20 * env.R / 120 + 1;
    c.beginPath(); c.arc(cx, cy, R, a - 0.075, a); c.stroke();
  }
  c.globalAlpha = 1;
};

const boltPts = (e, cx, cy) => {
  if (e._pts) return e._pts;
  const r = rng(e.seed);
  const pts = [];
  const steps = 11;
  const top = -env.R * 0.5;
  let x = cx + (r() - 0.5) * env.R * 0.4;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    pts.push([lerp(x, cx + (r() - 0.5) * env.R * 0.12, f), lerp(top, cy, f)]);
    x = cx + (r() - 0.5) * env.R * 0.6 * (1 - f * 0.55);
  }
  e._pts = pts;
  return pts;
};

H.bolt = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const pts = boltPts(e, cx, cy);
  const flick = Math.sin(p * Math.PI * 5) > 0 ? 1 : 0.6;
  const col = e.color || '#bde3ff';
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  const path = () => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  };
  c.globalAlpha = (1 - p) * 0.22 * flick; c.strokeStyle = col; c.lineWidth = 62 * env.R / 120;
  path(); c.stroke();
  c.globalAlpha = (1 - p) * 0.5 * flick; c.strokeStyle = col; c.lineWidth = 30 * env.R / 120;
  path(); c.stroke();
  c.globalAlpha = (1 - p) * 0.9 * flick; c.strokeStyle = '#eaf7ff'; c.lineWidth = 12 * env.R / 120;
  path(); c.stroke();
  c.globalAlpha = (1 - p) * flick; c.strokeStyle = '#ffffff'; c.lineWidth = 4 * env.R / 120;
  path(); c.stroke();
  /* 갈라진 가지 */
  const br = rng(e.seed + 7);
  c.strokeStyle = col; c.lineJoin = 'round';
  for (let b = 0; b < 2; b++) {
    const i0 = 2 + b * 3;
    if (i0 + 1 >= pts.length) continue;
    const [bx, by] = pts[i0];
    c.globalAlpha = (1 - p) * 0.55 * flick;
    c.lineWidth = 8 * env.R / 120;
    c.beginPath(); c.moveTo(bx, by);
    let x = bx, y = by;
    for (let k = 0; k < 3; k++) { x += (br() - 0.5) * env.R * 0.55; y += env.R * 0.14; c.lineTo(x, y); }
    c.stroke();
    c.globalAlpha = (1 - p) * flick * 0.8;
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.2;
    c.stroke();
    c.strokeStyle = col;
  }
  if (p < 0.55) {
    c.globalAlpha = (1 - p / 0.55) * 0.95;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, env.R * 0.85);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(120,200,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, env.R * 0.85, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.shards = (c, e, p) => {
  const n = e.n || 5, r = rng(e.seed);
  const cx = env.cx, cy = env.cy;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (e.angle === undefined ? -0.95 : e.angle) + (i - (n - 1) / 2) * 0.22;
    const from = env.W * 0.6 * (1 - easeOut(p));
    const x = cx - Math.cos(a) * from * 0.9 + (r() - 0.5) * 14;
    const y = cy - Math.sin(a) * from * 0.9 + (r() - 0.5) * 14;
    const sz = env.R * (0.15 + r() * 0.14) * (0.7 + p * 0.7);
    c.save();
    c.translate(x, y); c.rotate(a + p * 4 + i);
    c.globalAlpha = (1 - p) * 0.95;
    c.fillStyle = i % 2 ? '#dffaff' : '#8fe8ff';
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -sz * 1.8); c.lineTo(sz, -sz * 0.4); c.lineTo(sz * 0.7, sz * 1.2);
    c.lineTo(-sz * 0.7, sz * 1.2); c.lineTo(-sz, -sz * 0.4);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
};

H.flames = (c, e, p) => {
  const r = rng(e.seed), n = Math.round((e.n || 10) * env.q);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = r() * Math.PI * 2, dist = r() * env.R * 0.9;
    const rise = easeOut(p) * env.R * (1 + r() * 1.1);
    const x = env.cx + Math.cos(ang) * dist;
    const y = env.cy + Math.sin(ang) * dist * 0.6 - rise;
    const s = env.R * (0.15 + r() * 0.18) * (1 - p * 0.25);
    c.globalAlpha = (1 - p) * 0.85;
    c.fillStyle = i % 3 ? (e.color || '#ff7b2e') : '#ffd166';
    c.beginPath();
    c.moveTo(x, y - s * 1.8);
    c.bezierCurveTo(x + s, y - s * 0.5, x + s * 0.75, y + s * 0.75, x, y + s);
    c.bezierCurveTo(x - s * 0.75, y + s * 0.75, x - s, y - s * 0.5, x, y - s * 1.8);
    c.fill();
  }
};

H.rocks = (c, e, p) => {
  const n = e.n || 6, r = rng(e.seed);
  const ground = env.cy + env.R * 1.05;
  for (let i = 0; i < n; i++) {
    const x = env.cx + (r() - 0.5) * env.R * 1.8;
    const h = env.R * (0.4 + r() * 0.75) * Math.min(1, p * 3);
    const w = env.R * (0.1 + r() * 0.1);
    c.save();
    c.translate(x, ground - h * 0.5);
    c.rotate((r() - 0.5) * 0.5 + (1 - p) * 0.4);
    c.globalAlpha = 1 - p * 0.45;
    c.fillStyle = i % 2 ? '#8a6a45' : '#6a4f34';
    c.strokeStyle = '#2b1c10'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(-w, h * 0.5); c.lineTo(-w * 0.72, 0); c.lineTo(0, -h * 0.5);
    c.lineTo(w * 0.8, -h * 0.1); c.lineTo(w, h * 0.5);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
};

H.whirl = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.65;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const rot = p * 10 + i * 1.1;
    c.globalAlpha = (1 - p) * 0.6;
    c.strokeStyle = i % 2 ? '#a8ffd8' : '#5fe0b0';
    c.lineWidth = 5 * (1 - p * 0.4);
    c.beginPath();
    for (let k = 0; k <= 34; k++) {
      const f = k / 34, a = rot + f * 3.4, rr = R * f;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.82;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.wave = (c, e, p) => {
  const W = env.W;
  const rise = easeOut(p);
  const baseY = env.cy + env.R * 1.35;
  const topY = baseY - rise * env.R * 2.6;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.8;
  c.fillStyle = 'rgba(80,190,255,0.5)';
  c.beginPath();
  c.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 10) {
    c.lineTo(x, topY + Math.sin(x * 0.022 + p * 7) * env.R * 0.18);
  }
  c.lineTo(W, baseY);
  c.closePath(); c.fill();
  c.globalAlpha = (1 - p) * 0.9;
  c.fillStyle = 'rgba(220,250,255,0.9)';
  for (let x = 0; x <= W; x += 24) {
    const y = topY + Math.sin(x * 0.022 + p * 7) * env.R * 0.18;
    c.beginPath(); c.arc(x, y, 3 + Math.sin(x + p * 9) * 1.8, 0, 6.3); c.fill();
  }
};

H.arrows = (c, e, p) => {
  const n = e.n || 8, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d0 = env.R * 3 * (1 - easeOut(p)) + env.R * 0.2;
    const x0 = env.cx + Math.cos(a) * d0, y0 = env.cy + Math.sin(a) * d0;
    const x1 = env.cx + Math.cos(a) * env.R * 0.2, y1 = env.cy + Math.sin(a) * env.R * 0.2;
    c.globalAlpha = (1 - p) * 0.95;
    c.strokeStyle = i % 2 ? (e.color || '#fff6c0') : '#ffffff';
    c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x1, y1, 4, 0, 6.3); c.fill();
  }
};

H.shadowSpikes = (c, e, p) => {
  const n = e.n || 7, r = rng(e.seed);
  const ground = env.cy + env.R * 1.08;
  for (let i = 0; i < n; i++) {
    const x = env.cx + (r() - 0.5) * env.R * 2;
    const h = env.R * (0.45 + r() * 0.85) * easeOut(Math.min(1, p * 2.6));
    const w = env.R * 0.11;
    c.globalAlpha = 1 - p * 0.25;
    c.fillStyle = '#2a1046';
    c.strokeStyle = e.color || '#b07bff'; c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x - w, ground); c.lineTo(x, ground - h); c.lineTo(x + w, ground);
    c.closePath(); c.fill(); c.stroke();
  }
  c.globalAlpha = 1;
};

H.meteor = (c, e, p) => {
  const r = rng(e.seed);
  const sx = env.cx + env.R * (1.2 + r() * 1.2) + (e.ox || 0);
  const sy = -env.R * 1.3;
  const ex = env.cx + (e.ox || 0) + (r() - 0.5) * env.R * 0.5;
  const ey = env.cy + (r() - 0.5) * env.R * 0.4;
  const pr = easeIn(p);
  const x = lerp(sx, ex, pr), y = lerp(sy, ey, pr);
  c.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 12; i++) {
    const f = i / 12;
    const bx = lerp(x, sx, f * 0.5), by = lerp(y, sy, f * 0.5);
    c.globalAlpha = (1 - f) * (1 - p * 0.6) * 0.85;
    c.strokeStyle = i < 3 ? '#fff3c0' : (e.color || '#ff8a3c');
    c.lineWidth = (1 - f) * 24 * env.R / 120 + 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.stroke();
  }
  c.globalAlpha = 1 - p * 0.5;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, env.R * 0.17, 0, 6.3); c.fill();
  if (p > 0.85) {
    c.globalAlpha = (1 - p) * 4;
    c.strokeStyle = e.color || '#ffb066'; c.lineWidth = 5;
    c.beginPath(); c.arc(x, y, env.R * 0.55, 0, 6.3); c.stroke();
  }
};

H.giantSword = (c, e, p) => {
  const cx = env.cx;
  const pr = easeIn(Math.min(1, p * 1.5));
  const y = lerp(-env.H * 0.8, env.cy, pr);
  const w = env.R * 0.32, h = env.R * 1.6;
  c.save();
  c.translate(cx, y); c.rotate(0.05);
  c.globalAlpha = Math.min(1, (1 - p * 0.85) * 1.6);
  const g = c.createLinearGradient(-w, 0, w, 0);
  g.addColorStop(0, '#bfefff'); g.addColorStop(0.5, '#ffffff'); g.addColorStop(1, '#7fd6ff');
  c.fillStyle = g;
  c.strokeStyle = '#7fd6ff'; c.lineWidth = 4;
  c.beginPath();
  c.moveTo(0, h); c.lineTo(-w, h * 0.1); c.lineTo(-w, -h * 0.55);
  c.lineTo(0, -h * 0.82); c.lineTo(w, -h * 0.55); c.lineTo(w, h * 0.1);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4a8de0'; c.fillRect(-w * 2, h * 0.08, w * 4, h * 0.11);
  c.fillStyle = '#2a4a8a'; c.fillRect(-w * 0.32, h * 0.18, w * 0.64, h * 0.32);
  c.restore();
  if (p > 0.5) {
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - p) * 1.6;
    c.strokeStyle = '#ffffff'; c.lineWidth = 9;
    c.beginPath(); c.moveTo(cx - env.R * 2, env.cy); c.lineTo(cx + env.R * 2, env.cy); c.stroke();
    c.globalAlpha = (1 - p) * 0.5;
    c.lineWidth = 34;
    c.strokeStyle = '#9fe8ff';
    c.beginPath(); c.moveTo(cx - env.R * 1.9, env.cy); c.lineTo(cx + env.R * 1.9, env.cy); c.stroke();
  }
  c.globalAlpha = 1;
};

H.quake = (c, e, p) => {
  const r = rng(e.seed);
  const y = env.cy + env.R * 1.05;
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = '#ffd9a0'; c.lineWidth = 5;
  c.globalAlpha = (1 - p) * 0.9;
  c.beginPath();
  let x = env.cx - env.W * 0.5, yy = y;
  c.moveTo(x, yy);
  while (x < env.cx + env.W * 0.5) {
    x += env.W * 0.05;
    yy = y + (r() - 0.5) * env.R * 0.6;
    c.lineTo(x, yy);
  }
  c.stroke();
  c.strokeStyle = '#fff3c0'; c.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    c.beginPath();
    let bx = env.cx + (r() - 0.5) * env.R, by = y;
    c.moveTo(bx, by);
    for (let i = 0; i < 4; i++) {
      bx += (r() - 0.5) * env.R * 0.4; by += env.R * 0.18;
      c.lineTo(bx, by);
    }
    c.stroke();
  }
  c.strokeStyle = 'rgba(255,210,140,.5)'; c.lineWidth = 2;
  for (let k = 0; k < 2; k++) {
    c.beginPath(); c.ellipse(env.cx, y, env.R * (0.6 + p * 1.4 + k * 0.3), env.R * 0.1, 0, 0, 6.3); c.stroke();
  }
  c.globalAlpha = 1;
};

H.vacuum = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.75 + easeOut(p) * 1.7);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p;
  c.strokeStyle = '#eafff7';
  c.lineWidth = env.R * 0.46 * (1 - p) + 3;
  c.beginPath(); c.arc(cx, cy, R, -Math.PI * 0.72, Math.PI * 0.72); c.stroke();
  c.globalAlpha = (1 - p) * 0.6;
  c.lineWidth = env.R * 0.2;
  c.beginPath(); c.arc(cx, cy, R * 0.78, -Math.PI * 0.8, Math.PI * 0.8); c.stroke();
  c.globalAlpha = 1;
};

function drawStar4(c, x, y, s, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - s * 3.2);
  c.quadraticCurveTo(x, y, x + s * 3.2, y);
  c.quadraticCurveTo(x, y, x, y + s * 3.2);
  c.quadraticCurveTo(x, y, x - s * 3.2, y);
  c.quadraticCurveTo(x, y, x, y - s * 3.2);
  c.fill();
}

H.starBarrage = (c, e, p) => {
  const n = Math.round((e.n || 14) * env.q), r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = env.R * (0.25 + r() * 2.1) * (0.35 + easeOut(p) * 1.05);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d * 0.85;
    const s = env.R * (0.04 + r() * 0.06) * (1 - p * 0.5);
    c.globalAlpha = (1 - p) * 0.95;
    drawStar4(c, x, y, s, i % 3 ? (e.color || '#fff2a8') : '#ffffff');
  }
  c.globalAlpha = 1;
};

H.claw = (c, e, p) => {
  c.globalCompositeOperation = 'lighter';
  const sweep = easeOut(p);
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * env.R * 0.26;
    c.globalAlpha = (1 - p) * 0.9;
    c.strokeStyle = i % 2 ? (e.color || '#ff5a7a') : '#c07bff';
    c.lineWidth = env.R * 0.11 * (1 - p * 0.4);
    c.beginPath();
    c.arc(env.cx, env.cy + off, env.R * 1.2, -1.15 + sweep * 1.8, -0.25 + sweep * 1.8);
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.beam = (c, e, p) => {
  const cy = env.cy + (e.oy || 0);
  const grow = Math.min(1, p * 6);
  const h = env.R * 0.45 * grow;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p * 0.85;
  c.fillStyle = e.color || '#ffe066';
  c.fillRect(0, cy - h * 2.6, env.W, h * 5.2);
  const g = c.createLinearGradient(0, cy - h, 0, cy + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, cy - h, env.W, h * 2);
  if (p < 0.8) {
    c.globalAlpha = (1 - p) * 0.95;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(env.cx, cy, env.R * 0.5 * (0.6 + p), 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.rainbow = (c, e, p) => {
  const cols = ['#ff6b6b', '#ffb84d', '#ffe66b', '#6bff9c', '#63d8ff', '#a78bff'];
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.5;
  const sweep = easeOut(p);
  c.globalCompositeOperation = 'lighter';
  cols.forEach((col, i) => {
    const start = -0.95 + i * 0.02;
    c.strokeStyle = col;
    c.globalAlpha = (1 - p) * 0.9;
    c.lineWidth = env.R * 0.07;
    c.beginPath();
    c.arc(cx, cy, R + i * (env.R * 0.075), start, start + 1.95 * sweep);
    c.stroke();
  });
  c.globalAlpha = 1;
};

H.dragon = (c, e, p) => {
  const pr = easeIn(p);
  const x = lerp(env.cx - env.W * 0.7, env.cx, pr);
  const y = lerp(env.cy - env.R * 1.6, env.cy, pr);
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p * 0.55;
  c.fillStyle = e.color || '#ffd76e';
  c.beginPath();
  c.moveTo(-env.R * 0.6, env.R * 0.05);
  c.quadraticCurveTo(-env.R * 0.15, -env.R * 0.55, env.R * 0.6, -env.R * 0.3);
  c.lineTo(env.R * 0.75, 0);
  c.quadraticCurveTo(env.R * 0.2, env.R * 0.35, -env.R * 0.25, env.R * 0.24);
  c.closePath(); c.fill();
  c.fillStyle = '#fff3c0';
  c.beginPath();
  c.moveTo(env.R * 0.1, -env.R * 0.32);
  c.lineTo(-env.R * 0.05, -env.R * 0.72);
  c.lineTo(env.R * 0.3, -env.R * 0.36);
  c.closePath(); c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(env.R * 0.26, -env.R * 0.1, env.R * 0.07, 0, 6.3); c.fill();
  c.globalAlpha = (1 - p) * 0.4;
  c.strokeStyle = e.color || '#ffd76e'; c.lineWidth = 8;
  c.beginPath();
  c.moveTo(-env.R * 0.65, env.R * 0.1);
  c.quadraticCurveTo(-env.R * 1.3, env.R * 0.45, -env.R * 1.9, env.R * 0.05);
  c.stroke();
  c.restore();
  c.globalAlpha = 1;
};

H.comet = (c, e, p) => {
  const pr = easeOut(p);
  const x = lerp(env.cx + env.R * 2.6, env.cx, pr);
  const y = lerp(-env.R * 1.8, env.cy, pr);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 14; i++) {
    const f = i / 14;
    const tx = lerp(x, env.cx + env.R * 3.2, f);
    const ty = lerp(y, -env.R * 2.4, f);
    c.globalAlpha = (1 - f) * (1 - p * 0.6) * 0.8;
    c.strokeStyle = i < 3 ? '#fff8d0' : (e.color || '#8fb8ff');
    c.lineWidth = (1 - f) * 30 * env.R / 120 + 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, env.R * 0.21, 0, 6.3); c.fill();
  const g = c.createRadialGradient(x, y, 0, x, y, env.R * 0.6);
  g.addColorStop(0, 'rgba(255,255,255,.95)');
  g.addColorStop(1, 'rgba(150,180,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, env.R * 0.6, 0, 6.3); c.fill();
};

H.swordRain = (c, e, p) => {
  const n = e.n || 7, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const sx = env.cx + (r() - 0.5) * env.R * 2.5;
    const delay = i * 0.05;
    const pp = clamp((p - delay) / (1 - delay));
    const y = lerp(-env.H * 0.4, env.cy + env.R * 0.95, easeIn(pp));
    const len = env.R * 0.5;
    c.save();
    c.translate(sx, y); c.rotate(0.16);
    c.globalAlpha = 1 - pp * 0.55;
    c.fillStyle = e.color || '#fff6c8';
    c.strokeStyle = '#ffd75e'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, len); c.lineTo(-len * 0.13, 0); c.lineTo(len * 0.13, 0);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
};

H.rift = (c, e, p) => {
  const r = rng(e.seed);
  const cx = env.cx, cy = env.cy;
  const h = env.R * 2 * easeOut(p);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = e.color || '#7a3bff'; c.lineWidth = env.R * 0.32;
  c.beginPath(); c.moveTo(cx, cy - h); c.lineTo(cx + 3, cy + h); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = env.R * 0.07;
  c.beginPath();
  let y = cy - h, x = cx;
  c.moveTo(x, y);
  while (y < cy + h) {
    y += h * 0.1;
    x = cx + (r() - 0.5) * env.R * 0.32;
    c.lineTo(x, y);
  }
  c.stroke();
  c.globalAlpha = 1;
};

H.blackHole = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 60; i++) {
    const a0 = r() * Math.PI * 2, d0 = env.R * (0.35 + r() * 1.8);
    const a = a0 + p * 8, d = d0 * (1 - p * 0.92);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.92;
    c.globalAlpha = (1 - p) * 0.9;
    c.fillStyle = i % 4 ? '#b39bff' : '#ffffff';
    c.beginPath(); c.arc(x, y, 2.6, 0, 6.3); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  const R = env.R * (1.55 * (1 - easeIn(p)) + 0.12);
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, '#000000');
  g.addColorStop(0.65, '#1a0b33');
  g.addColorStop(1, 'rgba(30,10,60,0)');
  c.globalAlpha = 0.92;
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.fill();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = '#c8b0ff'; c.lineWidth = 5;
  c.beginPath(); c.ellipse(cx, cy, R * 1.15, R * 0.28, p * 2, 0, 6.3); c.stroke();
  if (p > 0.72) {
    const f = (p - 0.72) / 0.28;
    const g2 = c.createRadialGradient(cx, cy, 0, cx, cy, env.R * 2.2 * f);
    g2.addColorStop(0, 'rgba(255,255,255,' + (1 - f) + ')');
    g2.addColorStop(1, 'rgba(200,170,255,0)');
    c.globalAlpha = 1 - f * 0.5;
    c.fillStyle = g2;
    c.beginPath(); c.arc(cx, cy, env.R * 2.2 * f, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.galaxy = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.save();
  c.translate(env.cx, env.cy);
  c.rotate(p * 2.6);
  for (let i = 0; i < 130; i++) {
    const arm = i % 3;
    const f = r();
    const a = arm * 2.09 + f * 2.7 + p * 1.4;
    const d = env.R * (0.12 + f * 1.6) * (0.5 + easeOut(p) * 0.95);
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.55;
    c.globalAlpha = (1 - p) * 0.9 * (0.35 + f * 0.65);
    c.fillStyle = ['#b3a8ff', '#7fe3ff', '#ffffff', '#ffb3f0'][i % 4];
    c.beginPath(); c.arc(x, y, 1.6 + f * 2.4, 0, 6.3); c.fill();
  }
  c.restore();
  const g = c.createRadialGradient(env.cx, env.cy, 0, env.cx, env.cy, env.R);
  g.addColorStop(0, 'rgba(255,255,255,' + (1 - p) * 0.5 + ')');
  g.addColorStop(0.5, 'rgba(179,168,255,' + (1 - p) * 0.3 + ')');
  g.addColorStop(1, 'rgba(120,100,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(env.cx, env.cy, env.R, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.dimension = (c, e, p) => {
  const cx = env.cx;
  const w = env.R * 0.05 + easeOut(p) * env.R * 0.6;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  const g = c.createLinearGradient(cx - w * 3, 0, cx + w * 3, 0);
  g.addColorStop(0, 'rgba(216,200,255,0)');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, 'rgba(216,200,255,0)');
  c.fillStyle = g;
  c.fillRect(cx - w * 3, 0, w * 6, env.H);
  c.strokeStyle = '#ffffff'; c.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const y = (i / 8) * env.H + ((p * 240 + i * 40) % 60);
    c.beginPath();
    c.moveTo(cx - w * (0.6 + (i % 3) * 0.2), y);
    c.lineTo(cx + w * (0.5 + (i % 2) * 0.3), y + 18);
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.sunflare = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.4 + easeOut(p) * 2.5);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2 + p * 1.1;
    c.strokeStyle = i % 2 ? '#fff8c0' : '#ffd75e';
    c.lineWidth = env.R * 0.055 * (1 - p * 0.6);
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.35, cy + Math.sin(a) * R * 0.35);
    c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.stroke();
  }
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.68);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, 'rgba(255,240,160,.9)');
  g.addColorStop(1, 'rgba(255,200,60,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R * 0.68, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.flash = (c, e, p) => {
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * (e.a || 0.5) * 0.72;
  c.fillStyle = e.color || '#ffffff';
  c.fillRect(0, 0, env.W, env.H);
  c.globalAlpha = 1;
};

H.streaks = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 12;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const y = env.cy + (r() - 0.5) * env.R * 1.8;
    const len = env.W * 0.55 * (0.35 + r() * 0.65);
    const x = lerp(-len, env.W, easeOut(p));
    c.globalAlpha = (1 - p) * 0.85;
    c.strokeStyle = i % 3 ? (e.color || '#a8ffd8') : '#ffffff';
    c.lineWidth = 1 + r() * 3.5;
    c.beginPath(); c.moveTo(x - len, y); c.lineTo(x, y); c.stroke();
  }
  c.globalAlpha = 1;
};

H.shield = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.35;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = '#7fd6ff'; c.lineWidth = 6;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - p) * 0.55;
  c.strokeStyle = '#bfe9ff'; c.lineWidth = 1.8;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + p * 1.6;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72);
    c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = '#ffffff'; c.lineWidth = 3;
  const rr = R * (0.4 + easeOut(p) * 0.95);
  c.beginPath(); c.arc(cx, cy, rr, 0, 6.3); c.stroke();
  c.globalAlpha = 1;
};

/* ============================================================ v2 신규 25종 */

/* 모래 폭풍 — 소용돌이 치는 모래 알갱이 + 사구 아치 */
H.sandStorm = (c, e, p) => {
  const r = rng(e.seed), n = Math.round((e.n || 110) * env.q);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a0 = r() * 6.283, d0 = env.R * (0.15 + r() * 1.5);
    const a = a0 + p * (3 + r() * 4.5), d = d0 * (0.5 + easeOut(p) * 1.15);
    const x = env.cx + Math.cos(a) * d;
    const y = env.cy + Math.sin(a) * d * 0.55 - p * env.R * 0.35;
    const s = 0.7 + r() * 2.4;
    c.globalAlpha = (1 - p) * 0.5;
    c.fillStyle = i % 6 ? '#d9a86a' : '#f0d29a';
    c.beginPath(); c.arc(x, y, s, 0, 6.3); c.fill();
  }
  for (let k = 0; k < 6; k++) {
    c.globalAlpha = (1 - p) * 0.4;
    c.strokeStyle = k % 2 ? '#ffd89a' : (e.color || '#dfae6b');
    c.lineWidth = 2 + 5 * (1 - p);
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const f = i / 30, a = f * 4.4 + p * 8 + k * 1.1;
      const rr = env.R * (0.28 + f * 1.3);
      const x = env.cx + Math.cos(a) * rr, y = env.cy + Math.sin(a) * rr * 0.62;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.sandPillar = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 5;
  const ground = env.cy + env.R * 1.08;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = env.cx + (i - (n - 1) / 2) * env.R * 0.32 + (r() - 0.5) * 14;
    const h = env.R * (1.05 + r() * 0.6) * easeOut(Math.min(1, p * 2.1));
    const w = env.R * (0.07 + r() * 0.03);
    const sway = Math.sin(p * 6 + i) * 10;
    /* 모래가 소용돌이치며 솟는 기둥 */
    for (let k = 0; k < 16; k++) {
      const f = k / 16;
      const y = ground - f * h;
      const rr = w * (1.05 - f * 0.55);
      const xx = x + Math.sin(f * 9 + p * 5 + i) * (8 + f * 14) + sway * f;
      c.globalAlpha = (1 - p * 0.8) * (0.3 - f * 0.12);
      c.fillStyle = f < 0.6 ? '#d9a86a' : '#ffe9bd';
      c.beginPath(); c.ellipse(xx, y, rr, rr * 0.62, 0, 0, 6.3); c.fill();
    }
    /* 흩날리는 알갱이 */
    for (let k = 0; k < 12; k++) {
      const f = r();
      c.globalAlpha = (1 - p) * 0.6 * (1 - f * 0.6);
      c.fillStyle = k % 3 ? '#e8c48a' : '#f6dda6';
      c.beginPath();
      c.arc(x + (r() - 0.5) * w * 5 + Math.sin(f * 12 + p * 8) * 16, ground - f * h * 1.05, 1 + r() * 2, 0, 6.3);
      c.fill();
    }
    /* 바닥의 모래 먼지 */
    c.globalAlpha = (1 - p) * 0.3;
    c.fillStyle = '#ffe9bd';
    c.beginPath(); c.ellipse(x, ground, w * 5, w * 1.2, 0, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.lavaBurst = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 5;
  const ground = env.cy + env.R * 1.05;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const x = env.cx + (i - (n - 1) / 2) * env.R * 0.3 + (r() - 0.5) * 16;
    const h = env.R * (1.2 + r() * 0.9) * easeOut(Math.min(1, p * 1.9));
    const w = env.R * (0.1 + r() * 0.06);
    const g = c.createLinearGradient(x, ground, x, ground - h);
    g.addColorStop(0, '#fff2a8');
    g.addColorStop(0.35, '#ff8a2a');
    g.addColorStop(1, 'rgba(255,40,0,0)');
    c.globalAlpha = 1 - p * 0.65;
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x - w, ground);
    c.quadraticCurveTo(x - w * 1.4, ground - h * 0.55, x, ground - h);
    c.quadraticCurveTo(x + w * 1.4, ground - h * 0.55, x + w, ground);
    c.closePath(); c.fill();
    for (let k = 0; k < 6; k++) {
      const f = r();
      c.globalAlpha = (1 - p) * 0.9;
      c.fillStyle = k % 2 ? '#ffcf5c' : '#ff6a1a';
      c.beginPath();
      c.arc(x + (r() - 0.5) * w * 3.4, ground - h * f * 1.2 - p * env.R * 0.4, 1.4 + r() * 2.6, 0, 6.3);
      c.fill();
    }
  }
  c.globalAlpha = 1;
};

H.nova = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.2 + easeOut(p) * 2.2);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.95;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.283 + p * 0.7;
    c.strokeStyle = i % 3 ? (e.color || '#ffffff') : '#ffffff';
    c.lineWidth = env.R * 0.035 * (1 - p * 0.7);
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.15, cy + Math.sin(a) * R * 0.15);
    c.lineTo(cx + Math.cos(a) * R * (0.9 + (i % 4) * 0.08), cy + Math.sin(a) * R * (0.9 + (i % 4) * 0.08));
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = '#ffffff'; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, cy, R * 0.55, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - p) * 0.45;
  c.strokeStyle = e.color || '#bfe9ff'; c.lineWidth = 14 * (1 - p);
  c.beginPath(); c.arc(cx, cy, R * 0.75, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - p);
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R * 0.5, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.pillars = (c, e, p) => {
  const n = e.n || 6, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  const col = e.color || '#cfe9ff';
  for (let i = 0; i < n; i++) {
    const x = env.cx + (i - (n - 1) / 2) * env.W * 0.12 + (r() - 0.5) * 20;
    const hh = env.H * (0.42 + r() * 0.42) * easeOut(Math.min(1, p * 2.4));
    const w = env.W * 0.022;
    const g = c.createLinearGradient(x - w, 0, x + w, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.42, col);
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.58, col);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    const slices = 26;
    for (let k = 0; k < slices; k++) {
      const f0 = k / slices;
      const fade = 1 - f0;
      c.globalAlpha = (1 - p) * 0.34 * fade * fade;
      c.fillStyle = g;
      const y0 = env.H - (f0 + 1 / slices) * hh;
      c.fillRect(x - w, y0, w * 2, hh / slices + 0.4);
    }
  }
  c.globalAlpha = 1;
};

H.lightningStorm = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  /* 먹구름 (어둡게, 화면을 덮지 않게) */
  c.save();
  c.globalCompositeOperation = 'source-over';
  c.globalAlpha = (1 - p) * 0.85;
  for (let i = 0; i < 7; i++) {
    const x = env.W * (-0.02 + i * 0.17), y = env.H * 0.05 + (r() - 0.5) * 14;
    const rr = env.W * (0.055 + r() * 0.03);
    const g2 = c.createLinearGradient(0, y - rr * 0.7, 0, y + rr * 0.55);
    g2.addColorStop(0, '#2a2350'); g2.addColorStop(1, '#0b0620');
    c.fillStyle = g2;
    c.beginPath(); c.ellipse(x, y, rr, rr * 0.55, 0, 0, 6.3); c.fill();
    c.beginPath(); c.ellipse(x - rr * 0.6, y + rr * 0.22, rr * 0.62, rr * 0.44, 0, 0, 6.3); c.fill();
    c.beginPath(); c.ellipse(x + rr * 0.55, y + rr * 0.26, rr * 0.7, rr * 0.46, 0, 0, 6.3); c.fill();
  }
  c.restore();
  c.globalCompositeOperation = 'lighter';
  for (let b = 0; b < 7; b++) {
    const ang = r() * 6.283;
    const tx = env.cx + Math.cos(ang) * env.R * (0.4 + r() * 1.1);
    const ty = env.cy + Math.sin(ang) * env.R * (0.3 + r() * 1);
    const sx = env.cx + (r() - 0.5) * env.R * 0.3, sy = -env.H * 0.05;
    const flick = Math.sin(p * 40 + b) > 0 ? 1 : 0.5;
    const drawBolt = () => {
      c.beginPath();
      c.moveTo(sx, sy);
      let x = sx, y = sy;
      const steps = 8;
      for (let i = 1; i <= steps; i++) {
        x = lerp(sx, tx, i / steps) + (r() - 0.5) * env.R * 0.36;
        y = lerp(sy, ty, i / steps);
        c.lineTo(x, y);
      }
      c.stroke();
    };
    c.lineJoin = 'round';
    c.globalAlpha = (1 - p) * flick * 0.3;
    c.strokeStyle = e.color || '#bde3ff'; c.lineWidth = 26; drawBolt();
    c.globalAlpha = (1 - p) * flick * 0.65;
    c.strokeStyle = e.color || '#bde3ff'; c.lineWidth = 11; drawBolt();
    c.globalAlpha = (1 - p) * flick;
    c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; drawBolt();
  }
  c.globalAlpha = 1;
};

H.aurora = (c, e, p) => {
  const cols = ['#7dffc4', '#7fd8ff', '#b39bff', '#ff9dea'];
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) {
    c.globalAlpha = (1 - p) * 0.5;
    c.strokeStyle = cols[k % cols.length];
    c.lineWidth = env.R * 0.075;
    c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 40; i++) {
      const f = i / 40;
      const x = f * env.W;
      const y = env.H * (0.16 + k * 0.09) + Math.sin(f * 6 + p * 6 + k * 1.4) * env.R * 0.28 + p * env.H * 0.12;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.crystalBloom = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 9;
  const ground = env.cy + env.R * 0.95;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.3;
    const d = env.R * (0.2 + r() * 0.9);
    const x = env.cx + Math.cos(a) * d, y = ground + Math.sin(a) * d * 0.35;
    const h = env.R * (0.35 + r() * 0.6) * easeOut(Math.min(1, p * 2.3));
    c.save();
    c.translate(x, y);
    c.rotate(Math.cos(a) * 0.4);
    c.globalAlpha = (1 - p) * 0.9;
    const g = c.createLinearGradient(0, 0, 0, -h);
    g.addColorStop(0, e.color || '#8fe8ff');
    g.addColorStop(1, '#ffffff');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(-h * 0.16, 0); c.lineTo(0, -h); c.lineTo(h * 0.16, 0);
    c.closePath(); c.fill();
    c.restore();
  }
  c.globalAlpha = (1 - p) * 0.7;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(env.cx, ground, env.R * 0.12 * (1 + p), 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.petals = (c, e, p) => {
  const r = rng(e.seed), n = Math.round((e.n || 40) * env.q);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d0 = env.R * (0.2 + r() * 1.1);
    const d = d0 * (0.6 + easeOut(p) * 1.4);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d * 0.8 - p * env.R * 0.3;
    c.save();
    c.translate(x, y);
    c.rotate(a + p * 6 + i);
    c.globalAlpha = (1 - p) * 0.85;
    c.fillStyle = ['#ff9ecb', '#ffd166', '#b9ff9e', '#c8b0ff'][i % 4];
    c.beginPath(); c.ellipse(0, 0, env.R * 0.035, env.R * 0.075, 0, 0, 6.3); c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
};

H.geyser = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 3;
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < n; k++) {
    const x0 = env.cx + (k - (n - 1) / 2) * env.R * 0.5;
    const h = env.R * (1.3 + r() * 0.8);
    c.globalAlpha = (1 - p) * 0.55;
    c.strokeStyle = '#bdf0ff'; c.lineWidth = env.R * 0.12 * (1 - p * 0.5);
    c.beginPath();
    c.moveTo(x0, env.cy + env.R);
    c.quadraticCurveTo(x0, env.cy - h * 0.4, x0 + (r() - 0.5) * env.R * 0.3, env.cy - h);
    c.stroke();
    for (let i = 0; i < 16; i++) {
      const t = r();
      c.globalAlpha = (1 - p) * 0.9 * (1 - t * 0.5);
      c.fillStyle = i % 3 ? '#dffaff' : '#ffffff';
      c.beginPath();
      c.arc(x0 + (r() - 0.5) * env.R * 0.7, env.cy + env.R - t * h * (0.4 + easeOut(p)), 1 + r() * 3, 0, 6.3);
      c.fill();
    }
  }
  c.globalAlpha = 1;
};

H.shatter = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p);
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.6 + 3 * (1 - p);
  for (let i = 0; i < 12; i++) {
    c.beginPath();
    let x = env.cx + (r() - 0.5) * env.R * 0.3, y = env.cy + (r() - 0.5) * env.R * 0.3;
    c.moveTo(x, y);
    const ang = (i / 12) * 6.283 + r();
    for (let k = 0; k < 5; k++) {
      x += Math.cos(ang + (r() - 0.5) * 0.7) * env.R * 0.24;
      y += Math.sin(ang + (r() - 0.5) * 0.7) * env.R * 0.24;
      c.lineTo(x, y);
    }
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.4;
  c.fillStyle = e.color || '#cfe9ff';
  c.beginPath(); c.arc(env.cx, env.cy, env.R * (0.3 + easeOut(p) * 1.1), 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.ringBarrage = (c, e, p) => {
  const n = e.n || 5;
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < n; k++) {
    const pp = clamp((p - k * 0.06) / (1 - k * 0.06));
    const rr = easeOut(pp) * env.R * (0.9 + k * 0.28);
    c.globalAlpha = (1 - pp) * 0.8;
    c.strokeStyle = k % 2 ? '#ffffff' : (e.color || '#a8d8ff');
    c.lineWidth = (1 - pp) * 9 + 1;
    c.beginPath(); c.ellipse(env.cx, env.cy, rr, rr * 0.55, 0, 0, 6.3); c.stroke();
  }
  c.globalAlpha = 1;
};

H.orbitBlades = (c, e, p) => {
  const n = e.n || 3;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = p * 12 + (i / n) * 6.283;
    const d = env.R * (0.8 + easeOut(p) * 0.9);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d * 0.7;
    c.save();
    c.translate(x, y);
    c.rotate(a + Math.PI / 2 + p * 8);
    c.globalAlpha = (1 - p * 0.8);
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(0, -env.R * 0.22); c.lineTo(env.R * 0.05, 0); c.lineTo(0, env.R * 0.22); c.lineTo(-env.R * 0.05, 0);
    c.closePath(); c.fill();
    c.globalAlpha = (1 - p) * 0.5;
    c.strokeStyle = e.color || '#9fe8ff'; c.lineWidth = 6;
    c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
};

H.sonic = (c, e, p) => {
  c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 4; k++) {
    const pp = clamp(p * 1.3 - k * 0.12);
    const rr = env.R * (0.3 + easeOut(pp) * 1.8);
    c.globalAlpha = (1 - pp) * 0.7;
    c.strokeStyle = k % 2 ? '#ffffff' : (e.color || '#c8b0ff');
    c.lineWidth = 3 + 7 * (1 - pp);
    c.beginPath(); c.arc(env.cx, env.cy, rr, -0.5, 0.5); c.stroke();
    c.beginPath(); c.arc(env.cx, env.cy, rr, Math.PI - 0.5, Math.PI + 0.5); c.stroke();
  }
  c.globalAlpha = 1;
};

H.voidRift = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  const h = env.R * 1.6 * easeOut(p);
  const g = c.createLinearGradient(env.cx - 40, 0, env.cx + 40, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(0.5, '#000000');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath();
  c.ellipse(env.cx, env.cy, env.R * 0.16, h, 0, 0, 6.3); c.fill();
  for (let i = 0; i < 14; i++) {
    const a = -1.5 + (i / 14) * 3 + Math.sin(p * 6 + i) * 0.2;
    c.strokeStyle = i % 2 ? '#c08bff' : '#7a3bff';
    c.globalAlpha = (1 - p) * 0.85;
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(env.cx, env.cy);
    let x = env.cx, y = env.cy;
    for (let k = 0; k < 3; k++) {
      x += Math.cos(a) * env.R * 0.3; y += Math.sin(a) * env.R * 0.3;
      c.lineTo(x + (r() - 0.5) * 20, y + (r() - 0.5) * 20);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
};

H.prism = (c, e, p) => {
  const cols = ['#ff5f7a', '#ffb84d', '#ffe66b', '#6bffa8', '#63d8ff', '#a78bff'];
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < cols.length; i++) {
    c.globalAlpha = (1 - p) * 0.7;
    c.strokeStyle = cols[i];
    c.lineWidth = env.R * 0.06;
    c.beginPath();
    c.moveTo(env.cx - env.W * 0.4, env.H * 0.15 + i * 8);
    c.lineTo(env.cx + env.W * 0.4, env.cy + (i - 2.5) * env.R * 0.16);
    c.stroke();
    c.globalAlpha = (1 - p) * 0.25;
    c.lineWidth = env.R * 0.14;
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.8;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(env.cx, env.cy, env.R * 0.16, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

H.supernova = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.25 + easeOut(Math.min(1, p * 1.6)) * 3.2);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.5;
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.38);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.45, e.color || '#fff3c0');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R * 0.38, 0, 6.3); c.fill();
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * 6.283 + p * 0.4;
    c.globalAlpha = (1 - p) * 0.9;
    c.strokeStyle = i % 3 ? (e.color || '#ffe066') : '#ffffff';
    c.lineWidth = env.R * 0.03 * (1 - p * 0.6);
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.2, cy + Math.sin(a) * R * 0.2);
    c.lineTo(cx + Math.cos(a) * R * (1 + (i % 5) * 0.06), cy + Math.sin(a) * R * (1 + (i % 5) * 0.06));
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.7;
  c.strokeStyle = '#ffffff'; c.lineWidth = 6;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.stroke();
  c.globalAlpha = 1;
};

H.meteorShower = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 8;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const delay = i / n * 0.5;
    const pp = clamp((p - delay) / (1 - delay));
    if (pp <= 0) continue;
    const sx = env.W * (0.15 + r() * 0.8), sy = -env.H * 0.1;
    const ex = env.cx + (r() - 0.5) * env.R * 1.4, ey = env.cy + (r() - 0.5) * env.R * 0.9;
    const pr = easeIn(pp);
    const x = lerp(sx, ex, pr), y = lerp(sy, ey, pr);
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      c.globalAlpha = (1 - f) * (1 - pp * 0.5) * 0.8;
      c.strokeStyle = k < 3 ? '#fff3c0' : (e.color || '#ff8a3c');
      c.lineWidth = (1 - f) * 18 * env.R / 120 + 2;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(lerp(x, sx, f * 0.4), lerp(y, sy, f * 0.4));
      c.stroke();
    }
    c.globalAlpha = 1 - pp * 0.4;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x, y, env.R * 0.1, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.tornado = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  const top = env.cy - env.R * 1.2, bot = env.cy + env.R * 1.1;
  for (let k = 0; k < 6; k++) {
    c.globalAlpha = (1 - p) * 0.22;
    c.strokeStyle = e.color || '#cfe9ff';
    c.lineWidth = 10 + k * 3;
    c.beginPath();
    for (let i = 0; i <= 34; i++) {
      const f = i / 34;
      const rr = env.R * (0.08 + f * 0.7);
      const a = f * 14 + p * 22 + k * 1.2;
      const x = env.cx + Math.cos(a) * rr;
      const y = lerp(top, bot, f);
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  for (let i = 0; i < 30; i++) {
    c.globalAlpha = (1 - p) * 0.8;
    c.fillStyle = i % 3 ? '#ffffff' : (e.color || '#cfe9ff');
    const f = r();
    c.beginPath();
    c.arc(env.cx + Math.cos(f * 20 + p * 18) * env.R * (0.1 + f * 0.7), lerp(top, bot, f), 1 + r() * 2.5, 0, 6.3);
    c.fill();
  }
  c.globalAlpha = 1;
};

H.boltCage = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 6;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + p * 0.6;
    const x0 = env.cx + Math.cos(a) * env.R * 1.15;
    const y0 = env.cy + Math.sin(a) * env.R * 1.15;
    const x1 = env.cx + Math.cos(a) * env.R * 0.25;
    const y1 = env.cy + Math.sin(a) * env.R * 0.25;
    const fl = Math.sin(p * 30 + i) > 0 ? 1 : 0.55;
    const cage = () => {
      c.beginPath();
      c.moveTo(x0, y0);
      let x = x0, y = y0;
      for (let k = 1; k <= 7; k++) {
        x = lerp(x0, x1, k / 7) + (r() - 0.5) * env.R * 0.24;
        y = lerp(y0, y1, k / 7) + (r() - 0.5) * env.R * 0.24;
        c.lineTo(x, y);
      }
      c.stroke();
    };
    c.lineJoin = 'round';
    c.globalAlpha = (1 - p) * 0.3 * fl;
    c.strokeStyle = e.color || '#bde3ff'; c.lineWidth = 18; cage();
    c.globalAlpha = (1 - p) * 0.7 * fl;
    c.strokeStyle = i % 2 ? '#ffffff' : (e.color || '#bde3ff'); c.lineWidth = 7; cage();
    c.globalAlpha = (1 - p) * fl;
    c.strokeStyle = '#ffffff'; c.lineWidth = 2.4; cage();
  }
  c.globalAlpha = 1;
};

H.runeCircle = (c, e, p) => {
  const cx = env.cx, cy = env.cy + env.R * 0.5;
  const R = env.R * (0.5 + easeOut(p) * 0.9);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = e.color || '#ffd75e'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(cx, cy, R, R * 0.36, 0, 0, 6.3); c.stroke();
  c.beginPath(); c.ellipse(cx, cy, R * 0.78, R * 0.28, 0, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - p) * 0.7;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * 6.283 + p * 1.4;
    const x = cx + Math.cos(a) * R * 0.89, y = cy + Math.sin(a) * R * 0.32;
    c.fillStyle = '#ffffff';
    c.fillRect(x - 2, y - 7, 4, 14);
  }
  c.globalAlpha = (1 - p) * 0.5;
  c.beginPath(); c.moveTo(cx - R * 0.9, cy); c.lineTo(cx, cy - R * 0.05); c.lineTo(cx + R * 0.9, cy);
  c.moveTo(cx - R * 0.9, cy); c.lineTo(cx, cy + R * 0.05); c.lineTo(cx + R * 0.9, cy);
  c.lineTo(cx - R * 0.9, cy); c.stroke();
  c.globalAlpha = 1;
};

H.eclipse = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.7 + easeOut(p) * 0.6);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  const g = c.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 1.5);
  g.addColorStop(0, 'rgba(255,230,150,0)');
  g.addColorStop(0.45, 'rgba(255,210,120,.85)');
  g.addColorStop(1, 'rgba(255,150,60,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R * 1.5, 0, 6.3); c.fill();
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#05010f';
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.fill();
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = '#fff3c0'; c.lineWidth = 3;
  c.beginPath(); c.arc(cx, cy, R * 1.02, 0, 6.3); c.stroke();
  c.globalAlpha = 1;
};

H.starburst = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 80; i++) {
    const a = r() * 6.283, d = env.R * r() * 2.4 * easeOut(p);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d;
    c.globalAlpha = (1 - p) * 0.9;
    drawStar4(c, x, y, env.R * 0.012 * (0.4 + r()), i % 4 ? '#ffffff' : (e.color || '#ffe066'));
  }
  c.globalAlpha = 1;
};

H.poisonCloud = (c, e, p) => {
  const r = rng(e.seed), n = Math.round((e.n || 26) * env.q);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, d0 = env.R * (0.1 + r() * 0.9);
    const d = d0 * (0.6 + easeOut(p) * 0.9);
    const x = env.cx + Math.cos(a) * d;
    const y = env.cy + Math.sin(a) * d * 0.8 - p * env.R * 0.5;
    const rr = env.R * (0.08 + r() * 0.14) * (0.6 + p * 0.7);
    c.globalAlpha = (1 - p) * 0.35;
    c.fillStyle = i % 2 ? '#9dff6b' : '#c8ff8a';
    c.beginPath(); c.arc(x, y, rr, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

H.fireRing = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.5 + easeOut(p) * 1.3);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const a = (i / 46) * 6.283 + p * 1.2;
    const s = env.R * (0.1 + Math.sin(p * 8 + i) * 0.035);
    c.globalAlpha = (1 - p) * 0.8;
    c.fillStyle = i % 3 ? '#ff7b2e' : '#ffd166';
    const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.6;
    c.beginPath();
    c.moveTo(x, y - s * 2);
    c.quadraticCurveTo(x + s, y, x, y + s);
    c.quadraticCurveTo(x - s, y, x, y - s * 2);
    c.fill();
  }
  c.globalAlpha = 1;
};

H.iceNova = (c, e, p) => {
  const r = rng(e.seed), n = 16;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.2;
    const d = env.R * (0.2 + easeOut(p) * 1.2);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d * 0.75;
    const len = env.R * (0.2 + r() * 0.25) * (1 - p * 0.4);
    c.save();
    c.translate(x, y); c.rotate(a);
    c.globalAlpha = (1 - p) * 0.9;
    c.strokeStyle = '#ffffff'; c.lineWidth = 2;
    c.fillStyle = i % 2 ? '#dffaff' : '#8fe8ff';
    c.beginPath();
    c.moveTo(len, 0); c.lineTo(0, -len * 0.24); c.lineTo(-len * 0.3, 0); c.lineTo(0, len * 0.24);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  c.globalAlpha = (1 - p) * 0.7;
  c.strokeStyle = '#dffaff'; c.lineWidth = 3;
  c.beginPath(); c.arc(env.cx, env.cy, env.R * (0.3 + easeOut(p) * 1.1), 0, 6.3); c.stroke();
  c.globalAlpha = 1;
};

H.debris = (c, e, p) => {
  const n = Math.round((e.n || 22) * env.q), r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * 6.283, sp = (0.3 + r()) * env.R * 1.5;
    const x = env.cx + Math.cos(a) * sp * easeOut(p);
    const y = env.cy + Math.sin(a) * sp * easeOut(p) + p * p * env.R * 0.9;
    c.save();
    c.translate(x, y); c.rotate(p * 8 + i);
    c.globalAlpha = 1 - p;
    c.fillStyle = i % 3 ? (e.color || '#ffcf8a') : '#ffffff';
    const s = (2 + r() * 5) * (1 - p * 0.4);
    c.beginPath(); c.moveTo(-s, -s * 0.6); c.lineTo(s, -s * 0.2); c.lineTo(0, s); c.closePath(); c.fill();
    c.restore();
  }
  c.globalAlpha = 1;
};

/* ------------------------------------------------------------------ 모듈 */
function render(c, e, p) {
  const fn = H[e.k];
  if (fn) fn(c, e, p);
}

return {
  LIVES,
  H,
  render,
  kinds() { return Object.keys(H); },
  setEnv(next) { env = next; }
};
})();
