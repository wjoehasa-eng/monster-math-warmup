/* =========================================================================
   거대 괴물 격파! v2 — 괴물 도감 & 조합형 렌더러 (105종)
   - 15개 종족 × 7변형, 색 팔레트 + 뿔·왕관·날개·꼬리·눈·입·장신구 조합
   - 모든 그림은 Canvas 2D 벡터 드로잉(외부 이미지 없음)
   ========================================================================= */
window.MonsterArt = (() => {
'use strict';

const TAU = Math.PI * 2;

/* ---------------------------------------------------------------- 팔레트 */
const TINTS = {
  violet:   { body: '#a86bff', body2: '#5f2bc0', edge: '#2a0f5e', glow: '#c8a8ff', eye: '#ffd75e' },
  jade:     { body: '#6ce8b0', body2: '#159e72', edge: '#06382b', glow: '#a8ffd8', eye: '#ffe066' },
  aqua:     { body: '#5fd8ff', body2: '#1287c4', edge: '#04283d', glow: '#a9e6ff', eye: '#ffd75e' },
  sapphire: { body: '#6f9bff', body2: '#2148c0', edge: '#081a4a', glow: '#bcd3ff', eye: '#ffe066' },
  ice:      { body: '#bfefff', body2: '#6fb8e0', edge: '#0d3a52', glow: '#e3fbff', eye: '#5fd8ff' },
  stone:    { body: '#9aa8bb', body2: '#5d6a7d', edge: '#1b2130', glow: '#d8e2f0', eye: '#ff9f1a' },
  slate:    { body: '#7f8fa6', body2: '#47536a', edge: '#131a26', glow: '#cfd9e8', eye: '#ffca3a' },
  ember:    { body: '#ff9a4d', body2: '#c14a12', edge: '#3a0d04', glow: '#ffcf8a', eye: '#ffe066' },
  crimson:  { body: '#ff6b7a', body2: '#b01f38', edge: '#360612', glow: '#ffb3bf', eye: '#ffe066' },
  magma:    { body: '#ff7a2a', body2: '#8a1d05', edge: '#260902', glow: '#ffb066', eye: '#fff2a8' },
  gold:     { body: '#ffd166', body2: '#b07d10', edge: '#3a2604', glow: '#fff2b0', eye: '#fff6c8' },
  sand:     { body: '#e8c48a', body2: '#b8874a', edge: '#4a3218', glow: '#ffe9bd', eye: '#fff6c8' },
  dune:     { body: '#d9a86a', body2: '#9a6a34', edge: '#3a2410', glow: '#ffdca8', eye: '#ffe066' },
  moss:     { body: '#7fc45a', body2: '#2f7a2a', edge: '#0c2a0a', glow: '#c8ff9e', eye: '#ffe066' },
  forest:   { body: '#4f8f4a', body2: '#1f4a22', edge: '#06180a', glow: '#a8e08a', eye: '#ffd75e' },
  shadow:   { body: '#6b5b8a', body2: '#2a1b3d', edge: '#08030f', glow: '#b9a3e0', eye: '#c08bff' },
  void:     { body: '#4a3a6a', body2: '#1b0f2e', edge: '#05010c', glow: '#8f7bd0', eye: '#ff6bd6' },
  cosmic:   { body: '#8a7bff', body2: '#3d2b9e', edge: '#0a0524', glow: '#cfc4ff', eye: '#7fe3ff' },
  nebula:   { body: '#ff8ad8', body2: '#8a2fb0', edge: '#2a0430', glow: '#ffc4f0', eye: '#ffe066' },
  pearl:    { body: '#f2f7ff', body2: '#b9c8dd', edge: '#2a3a50', glow: '#ffffff', eye: '#5fd8ff' },
  bone:     { body: '#e6dcc0', body2: '#a89a76', edge: '#2e2618', glow: '#fffbe8', eye: '#ff9f1a' },
  steel:    { body: '#b9c8dd', body2: '#6b7c94', edge: '#101823', glow: '#e8f2ff', eye: '#ff6b6b' },
  rust:     { body: '#c8845a', body2: '#7a4526', edge: '#2a1206', glow: '#ffd0a8', eye: '#ffd166' },
  coral:    { body: '#ff9a8a', body2: '#c04a3a', edge: '#3a0d08', glow: '#ffd0c4', eye: '#ffe066' },
  plum:     { body: '#d18ae0', body2: '#7a2f9a', edge: '#2a0733', glow: '#f0c4ff', eye: '#ffe066' },
  mint:     { body: '#c8ffe0', body2: '#5fc49a', edge: '#0a3020', glow: '#eafff6', eye: '#ffd75e' },
  onyx:     { body: '#8a8a9a', body2: '#3a3a48', edge: '#0a0a12', glow: '#d0d0e0', eye: '#ffcf5c' }
};

/* 배경(종족별) */
const BACKDROPS = {
  slime:   { sky: ['#241a5c', '#3a2378', '#120a2e'], glow: '#8a4bff', ground: '#1b1040', mote: '#c8a8ff' },
  golem:   { sky: ['#241708', '#3c2814', '#0d0602'], glow: '#ffa347', ground: '#241708', mote: '#ffd9a8' },
  dragon:  { sky: ['#0b1b45', '#173d78', '#040a1c'], glow: '#4aa8ff', ground: '#0a1830', mote: '#a9e6ff' },
  titan:   { sky: ['#300a04', '#581605', '#0f0201'], glow: '#ff5a1a', ground: '#280804', mote: '#ffb080' },
  kraken:  { sky: ['#04202a', '#0b3a4a', '#01080c'], glow: '#31e0c0', ground: '#03141a', mote: '#7ff5df' },
  ghost:   { sky: ['#151030', '#2b2050', '#06030f'], glow: '#9b8bff', ground: '#100a24', mote: '#d8ccff' },
  robot:   { sky: ['#0c1a26', '#14384a', '#02080e'], glow: '#3fd6ff', ground: '#08141c', mote: '#a8ecff' },
  sand:    { sky: ['#331a06', '#6b3c14', '#140802'], glow: '#ffc46a', ground: '#3a2008', mote: '#ffe0a8' },
  ice:     { sky: ['#052238', '#0c4a66', '#010a12'], glow: '#5fe4ff', ground: '#04202e', mote: '#d8fbff' },
  lava:    { sky: ['#320604', '#641305', '#100201'], glow: '#ff4a12', ground: '#2a0604', mote: '#ffb066' },
  thunder: { sky: ['#080f28', '#182450', '#02030d'], glow: '#7fb8ff', ground: '#080c1e', mote: '#cfe4ff' },
  plant:   { sky: ['#081e14', '#164024', '#020a05'], glow: '#66d98a', ground: '#061a0c', mote: '#b8ffb0' },
  cosmic:  { sky: ['#0a0624', '#241060', '#02010a'], glow: '#9a7bff', ground: '#080324', mote: '#dcd0ff' },
  crystal: { sky: ['#1d0c32', '#42165e', '#090214'], glow: '#ff7ae0', ground: '#1a0828', mote: '#ffd0f8' },
  dino:    { sky: ['#0f1f0b', '#254015', '#040a02'], glow: '#b8e04a', ground: '#0c1a08', mote: '#eaffb0' }
};

const FAMILY_LABEL = {
  slime: '슬라임', golem: '골렘', dragon: '드래곤', titan: '타이탄', kraken: '크라켄',
  ghost: '유령', robot: '로봇', sand: '모래', ice: '얼음', lava: '용암',
  thunder: '번개', plant: '식물', cosmic: '우주', crystal: '보석', dino: '공룡'
};

/* ---------------------------------------------------------------- 유틸 */
function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  r = Math.max(0, Math.min(255, Math.round(r * (1 + k))));
  g = Math.max(0, Math.min(255, Math.round(g * (1 + k))));
  b = Math.max(0, Math.min(255, Math.round(b * (1 + k))));
  return 'rgb(' + r + ',' + g + ',' + b + ')';
}
function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function palOf(m) {
  const t = TINTS[m.tint] || TINTS.violet;
  return { body: t.body, body2: t.body2, edge: t.edge, glow: t.glow, eye: t.eye, bone: '#f4ecd6', dark: shade(t.body2, -0.3) };
}
function grad(c, y0, y1, c0, c1) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, c0); g.addColorStop(1, c1);
  return g;
}
function fill(c, style) { c.fillStyle = style; c.fill(); }
function ink(c, A, w) { c.lineWidth = w === undefined ? 7 : w; c.strokeStyle = A.edge; c.stroke(); }
function blinkOf(t, m) {
  const ph = (t + (m.ph || 0)) % 4.7;
  return ph > 4.5 ? 0.12 : 1;
}

/* ---------------------------------------------------------------- 부품 */
function drawEye(c, x, y, rx, ry, A, blink, style) {
  c.save();
  c.translate(x, y);
  if (style === 'glow') {
    c.fillStyle = A.edge;
    c.beginPath(); c.ellipse(0, 0, rx * 1.2, Math.max(1, ry * 1.2 * blink), 0, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter';
    c.shadowColor = A.eye; c.shadowBlur = rx * 1.4;
    c.fillStyle = A.eye;
    c.beginPath(); c.ellipse(0, 0, rx, Math.max(1, ry * blink), 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(0, 0, rx * 0.42, Math.max(0.6, ry * 0.46 * blink), 0, 0, TAU); c.fill();
    c.restore();
    return;
  }
  c.fillStyle = '#ffffff';
  c.beginPath(); c.ellipse(0, 0, rx, Math.max(1, ry * blink), 0, 0, TAU); c.fill();
  c.lineWidth = Math.max(2.4, rx * 0.12); c.strokeStyle = A.edge; c.stroke();
  c.fillStyle = A.eye;
  c.beginPath(); c.ellipse(0, 0, rx * 0.58, Math.max(0.6, ry * 0.7 * blink), 0, 0, TAU); c.fill();
  if (style === 'slit') {
    c.fillStyle = '#150c22';
    c.beginPath(); c.ellipse(0, 0, rx * 0.16, Math.max(0.5, ry * 0.68 * blink), 0, 0, TAU); c.fill();
  } else {
    c.fillStyle = '#150c22';
    c.beginPath(); c.ellipse(0, 0, rx * 0.3, Math.max(0.5, ry * 0.42 * blink), 0, 0, TAU); c.fill();
  }
  if (blink > 0.5) {
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.arc(-rx * 0.22, -ry * 0.26, Math.max(1, rx * 0.16), 0, TAU); c.fill();
  }
  c.restore();
}

function eyes(c, list, A, blink, style) {
  for (let i = 0; i < list.length; i++) {
    const e = list[i];
    drawEye(c, e[0], e[1], e[2], e[3], A, blink, e[4] || style || 'round');
  }
}

function horns(c, type, y, spread, size, A, t, color) {
  if (!type || type === 'none') return;
  const col = color || A.bone;
  c.save();
  c.translate(0, y);
  const one = (dir, k, s) => {
    c.save();
    c.translate(dir * spread * k, 0);
    c.fillStyle = col; c.strokeStyle = A.edge; c.lineWidth = 4;
    if (type === 'straight') {
      c.beginPath();
      c.moveTo(-size * 0.26, 0); c.lineTo(0, -size * 1.7 * s); c.lineTo(size * 0.26, 0);
      c.closePath(); c.fill(); c.stroke();
    } else if (type === 'curved') {
      c.beginPath();
      c.moveTo(-size * 0.28, size * 0.1);
      c.quadraticCurveTo(-size * 0.1 + dir * size * 0.5, -size * 0.9, dir * size * 0.72, -size * 1.65 * s);
      c.quadraticCurveTo(dir * size * 0.22, -size * 0.8, size * 0.28, size * 0.1);
      c.closePath(); c.fill(); c.stroke();
    } else if (type === 'triple') {
      for (let i = 0; i < 3; i++) {
        const o = i * size * 0.34;
        c.beginPath();
        c.moveTo(dir * o - size * 0.18, 0); c.lineTo(dir * o + dir * size * 0.1, -size * (1.1 - i * 0.24) * s);
        c.lineTo(dir * o + size * 0.18, 0);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (type === 'antler') {
      c.lineCap = 'round';
      c.strokeStyle = col; c.lineWidth = size * 0.16;
      c.beginPath();
      c.moveTo(0, 0); c.quadraticCurveTo(dir * size * 0.2, -size * 0.9, dir * size * 0.55, -size * 1.5 * s);
      c.moveTo(dir * size * 0.16, -size * 0.55); c.lineTo(dir * size * 0.62, -size * 0.78);
      c.moveTo(dir * size * 0.32, -size * 1.02); c.lineTo(dir * size * 0.78, -size * 1.16);
      c.stroke();
      c.lineWidth = size * 0.07; c.strokeStyle = A.edge; c.stroke();
    } else if (type === 'spike') {
      c.beginPath();
      c.moveTo(-size * 0.3, size * 0.15); c.lineTo(0, -size * 1.05 * s); c.lineTo(size * 0.3, size * 0.15);
      c.closePath(); c.fill(); c.stroke();
    } else if (type === 'single') {
      c.beginPath();
      c.moveTo(-size * 0.22, 0); c.lineTo(0, -size * 1.9 * s); c.lineTo(size * 0.22, 0);
      c.closePath(); c.fill(); c.stroke();
    }
    c.restore();
  };
  if (type === 'single') one(1, 0, 1);
  else { one(-1, 1, 1); one(1, 1, 1); }
  c.restore();
}

function crown(c, x, y, w, h, A) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#ffd75e'; c.strokeStyle = '#8a5a00'; c.lineWidth = 5;
  c.beginPath();
  c.moveTo(-w / 2, 0); c.lineTo(-w * 0.38, -h); c.lineTo(-w * 0.14, -h * 0.34);
  c.lineTo(0, -h * 1.12); c.lineTo(w * 0.14, -h * 0.34); c.lineTo(w * 0.38, -h);
  c.lineTo(w / 2, 0);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#ff5f8a';
  c.beginPath(); c.arc(0, -h * 0.16, w * 0.075, 0, TAU); c.fill();
  c.fillStyle = '#7fe3ff';
  c.beginPath(); c.arc(-w * 0.3, -h * 0.2, w * 0.05, 0, TAU); c.fill();
  c.beginPath(); c.arc(w * 0.3, -h * 0.2, w * 0.05, 0, TAU); c.fill();
  c.restore();
}

function wings(c, type, y, flap, A, scale) {
  if (!type) return;
  const s = scale || 1;
  const wing = (dir) => {
    c.save();
    c.translate(dir * 52 * s, y);
    c.rotate(dir * (0.1 + flap * 0.22));
    c.scale(dir * s, s);
    c.strokeStyle = A.edge; c.lineWidth = 6;
    if (type === 'bat') {
      c.fillStyle = A.body2;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(50, -80, 140, -58); c.lineTo(112, 0); c.lineTo(150, 44);
      c.lineTo(86, 52); c.lineTo(96, 98); c.lineTo(26, 62); c.lineTo(0, 40);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = rgba(A.glow, 0.45); c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(6, 6); c.lineTo(132, -52); c.moveTo(6, 12); c.lineTo(112, 44); c.stroke();
    } else if (type === 'feather') {
      for (let i = 0; i < 3; i++) {
        c.fillStyle = i === 0 ? A.glow : (i === 1 ? A.body : A.body2);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(60 + i * 14, -50 - i * 16, 140 - i * 8, -12 - i * 20);
        c.quadraticCurveTo(74 + i * 12, 18 + i * 4, 0, 34);
        c.closePath(); c.fill(); c.stroke();
      }
    } else if (type === 'energy') {
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = rgba(A.glow, 0.75 - i * 0.13);
        c.lineWidth = 12 - i * 2.4;
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(60, -50 - i * 14, 128 - i * 10, -10 - i * 18);
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
    } else if (type === 'insect') {
      c.fillStyle = rgba(A.glow, 0.35);
      c.beginPath();
      c.ellipse(64, -20, 68, 26, -0.35, 0, TAU); c.fill();
      c.beginPath();
      c.ellipse(58, 24, 56, 20, 0.3, 0, TAU); c.fill();
      c.strokeStyle = rgba(A.body2, 0.6); c.lineWidth = 2;
      c.beginPath(); c.moveTo(0, 0); c.lineTo(126, -26); c.moveTo(0, 6); c.lineTo(110, 26); c.stroke();
    }
    c.restore();
  };
  wing(-1); wing(1);
}

function tail(c, type, x, y, A, t, scale) {
  if (!type) return;
  const s = scale || 1;
  c.save();
  c.translate(x, y);
  c.lineCap = 'round';
  if (type === 'whip') {
    const wag = Math.sin(t * 1.9) * 22;
    c.strokeStyle = A.edge; c.lineWidth = 22 * s;
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(60 * s, 40 * s, 128 * s + wag, 10 * s);
    c.stroke();
    c.strokeStyle = A.body; c.lineWidth = 13 * s; c.stroke();
    c.fillStyle = A.glow;
    c.beginPath(); c.arc(128 * s + wag, 10 * s, 12 * s, 0, TAU); c.fill();
  } else if (type === 'spike') {
    const wag = Math.sin(t * 1.5) * 14;
    c.strokeStyle = A.edge; c.lineWidth = 30 * s;
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(64 * s, 52 * s, 126 * s, 26 * s + wag);
    c.stroke();
    c.strokeStyle = A.body2; c.lineWidth = 20 * s; c.stroke();
    c.fillStyle = A.bone; c.strokeStyle = A.edge; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const f = 0.45 + i * 0.2;
      const tx = 126 * s * f, ty = 52 * s * f * 0.6 + 26 * s + wag * f;
      c.beginPath();
      c.moveTo(tx, ty - 12 * s); c.lineTo(tx + 20 * s, ty - 34 * s); c.lineTo(tx + 16 * s, ty - 6 * s);
      c.closePath(); c.fill(); c.stroke();
    }
  } else {
    const wag = Math.sin(t * 1.4) * 16;
    c.strokeStyle = A.edge; c.lineWidth = 40 * s;
    c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(70 * s, 44 * s, 124 * s, 4 * s + wag);
    c.stroke();
    c.strokeStyle = A.body; c.lineWidth = 30 * s; c.stroke();
    c.strokeStyle = rgba(A.glow, 0.4); c.lineWidth = 8 * s; c.stroke();
  }
  c.restore();
}

function mouth(c, type, y, w, A, t) {
  if (!type || type === 'none') return;
  c.save();
  c.translate(0, y);
  c.strokeStyle = A.edge; c.fillStyle = '#1a0a20';
  if (type === 'grin') {
    c.lineWidth = 6;
    c.beginPath(); c.arc(0, -w * 0.15, w, 0.14 * Math.PI, 0.86 * Math.PI); c.stroke();
  } else if (type === 'fangs') {
    c.beginPath();
    c.moveTo(-w, 0); c.quadraticCurveTo(0, w * 0.9, w, 0);
    c.quadraticCurveTo(0, w * 0.35, -w, 0); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    for (let i = -1; i <= 1; i += 2) {
      c.beginPath();
      c.moveTo(i * w * 0.55 - w * 0.12, w * 0.06);
      c.lineTo(i * w * 0.55, w * 0.5); c.lineTo(i * w * 0.55 + w * 0.12, w * 0.06);
      c.closePath(); c.fill();
    }
  } else if (type === 'teeth') {
    c.beginPath();
    c.moveTo(-w, 0); c.quadraticCurveTo(0, w * 0.75, w, 0);
    c.quadraticCurveTo(0, w * 0.2, -w, 0); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(i * w * 0.3 - w * 0.09, w * 0.1);
      c.lineTo(i * w * 0.3, w * (0.42 - Math.abs(i) * 0.03));
      c.lineTo(i * w * 0.3 + w * 0.09, w * 0.1);
      c.closePath(); c.fill();
    }
  } else if (type === 'beak') {
    c.fillStyle = A.bone;
    c.beginPath();
    c.moveTo(-w * 0.8, 0); c.lineTo(0, w * 0.85); c.lineTo(w * 0.8, 0);
    c.closePath(); c.fill(); c.stroke();
  } else if (type === 'roar') {
    c.fillStyle = '#2a0010';
    c.beginPath(); c.ellipse(0, w * 0.2, w, w * 0.72, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffffff';
    c.beginPath();
    c.moveTo(-w * 0.7, 0); c.lineTo(-w * 0.5, -w * 0.45); c.lineTo(-w * 0.3, 0);
    c.moveTo(w * 0.7, 0); c.lineTo(w * 0.5, -w * 0.45); c.lineTo(w * 0.3, 0);
    c.fill();
  }
  c.restore();
}

function aura(c, t, A, rIn, n, alpha) {
  const r = rIn * 0.72;
  c.save();
  c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.5);
  g.addColorStop(0, rgba(A.glow, 0.0));
  g.addColorStop(0.55, rgba(A.glow, 0.16 * (alpha || 1)));
  g.addColorStop(1, rgba(A.glow, 0));
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r * 1.5, 0, TAU); c.fill();
  for (let i = 0; i < (n || 10); i++) {
    const a = t * 0.8 + (i / (n || 10)) * TAU;
    const d = r * (1.05 + Math.sin(t * 1.3 + i) * 0.14);
    c.globalAlpha = 0.55;
    c.fillStyle = i % 3 ? A.glow : '#ffffff';
    c.beginPath();
    c.arc(Math.cos(a) * d, Math.sin(a) * d * 0.9, 2.2 + (i % 3), 0, TAU);
    c.fill();
  }
  c.restore();
}

/* 모래 알갱이 흩날림 */
function sandGrains(c, t, A, n, r, alpha) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const seed = i * 12.9898;
    const a0 = (seed * 7.13) % TAU;
    const a = a0 + t * (0.35 + (i % 5) * 0.09);
    const d = r * (0.55 + ((i * 37) % 100) / 100 * 0.9);
    const rise = ((t * (18 + (i % 7) * 6) + i * 23) % 220) / 220;
    const x = Math.cos(a) * d + Math.sin(t * 1.7 + i) * 8;
    const y = Math.sin(a) * d * 0.75 - rise * 90;
    c.globalAlpha = (1 - rise) * (alpha === undefined ? 0.55 : alpha);
    c.fillStyle = i % 4 ? '#f6dda6' : '#fff6dc';
    c.beginPath(); c.arc(x, y, 1 + (i % 3) * 0.8, 0, TAU); c.fill();
  }
  c.restore();
}

function gems(c, t, A, n, r) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = t * 1.2 + (i / n) * TAU;
    const d = r * (1 + Math.sin(t * 2 + i) * 0.08);
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.55;
    c.save(); c.translate(x, y); c.rotate(a + t);
    c.fillStyle = i % 2 ? '#ffffff' : A.glow;
    c.beginPath(); c.moveTo(0, -7); c.lineTo(5, 0); c.lineTo(0, 7); c.lineTo(-5, 0);
    c.closePath(); c.fill();
    c.restore();
  }
  c.restore();
}

/* 몸통 공통: 4족 */
function beastBody(c, t, A, o) {
  const bob = Math.sin(t * 1.9) * 3;
  c.save();
  c.translate(0, bob);
  c.strokeStyle = A.edge; c.lineWidth = 7;
  /* 다리 */
  for (let i = 0; i < 2; i++) {
    const dir = i ? 1 : -1;
    const sw = Math.sin(t * 1.9 + i * 1.4) * 8;
    c.fillStyle = A.body2;
    c.beginPath();
    c.moveTo(dir * 54 - 16, 96); c.lineTo(dir * 54 + 14, 96);
    c.lineTo(dir * 54 + 10 + sw, 170); c.lineTo(dir * 54 - 20 + sw, 170);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = A.body;
    c.beginPath(); c.ellipse(dir * 54 + sw, 172, 24, 12, 0, 0, TAU); c.fill(); c.stroke();
  }
  /* 몸통 */
  c.beginPath(); c.ellipse(10, 40, 92, 84, -0.05, 0, TAU);
  c.fillStyle = grad(c, -40, 130, A.body, A.body2); c.fill(); c.stroke();
  if (o.pt === 'scales') {
    c.save(); c.beginPath(); c.ellipse(10, 40, 88, 80, -0.05, 0, TAU); c.clip();
    c.strokeStyle = rgba(A.glow, 0.45); c.lineWidth = 2.5;
    for (let y = 0; y < 120; y += 18) {
      for (let x = -70; x < 100; x += 22) {
        c.beginPath(); c.arc(x + (y % 36 ? 11 : 0), y, 10, 0.15, Math.PI - 0.15); c.stroke();
      }
    }
    c.restore();
  }
  /* 목 + 머리 */
  const headX = o.headX === undefined ? 76 : o.headX;
  const headY = o.headY === undefined ? -96 : o.headY;
  c.beginPath();
  c.moveTo(-10, 8); c.quadraticCurveTo(30, -40, headX - 22, headY + 44);
  c.lineTo(headX + 26, headY + 52); c.quadraticCurveTo(48, -20, 56, 30);
  c.closePath();
  c.fillStyle = A.body; c.fill(); c.stroke();
  c.beginPath(); c.ellipse(headX, headY, 62, 52, 0.05, 0, TAU);
  c.fillStyle = grad(c, headY - 50, headY + 50, shade(A.body, 0.12), A.body2); c.fill(); c.stroke();
  c.restore();
  return { headX, headY, bob };
}

/* 몸통 공통: 사람형 거인 */
function humanBody(c, t, A, o) {
  const sway = Math.sin(t * 1.35) * 0.016;
  const armSwing = Math.sin(t * 1.2) * 0.12;
  c.save();
  c.rotate(sway);
  c.lineJoin = 'round';
  c.strokeStyle = A.edge;

  /* 다리 (허벅지 → 정강이 → 발) */
  for (let i = 0; i < 2; i++) {
    const dir = i ? 1 : -1;
    const step = Math.sin(t * 1.2 + i) * 3;
    c.fillStyle = shade(A.body2, -0.06);
    c.lineWidth = 7;
    c.beginPath();
    c.moveTo(dir * 18, 54); c.lineTo(dir * 68, 54);
    c.lineTo(dir * 60, 118); c.lineTo(dir * 16, 118);
    c.closePath(); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(dir * 18, 114); c.lineTo(dir * 60, 114);
    c.lineTo(dir * 56 + step, 168); c.lineTo(dir * 22 + step, 168);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = shade(A.body, 0.05);
    c.beginPath();
    c.ellipse(dir * 40 + step, 172, 30, 13, 0, 0, TAU);
    c.fill(); c.stroke();
    /* 무릎 */
    c.fillStyle = A.body;
    c.beginPath(); c.ellipse(dir * 39, 116, 15, 11, 0, 0, TAU); c.fill(); c.stroke();
  }

  /* 팔 (어깨 → 팔꿈치 → 주먹) */
  for (let i = 0; i < 2; i++) {
    const dir = i ? 1 : -1;
    const sw = armSwing * (i ? -1 : 1);
    c.save();
    c.translate(dir * 94, -88);
    c.rotate(dir * (0.2 + sw));
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0); c.quadraticCurveTo(dir * 30, 62, dir * 30, 116);
    c.strokeStyle = A.edge; c.lineWidth = 40; c.stroke();
    c.strokeStyle = A.body2; c.lineWidth = 32; c.stroke();
    c.strokeStyle = A.body; c.lineWidth = 20; c.stroke();
    /* 주먹 */
    c.fillStyle = A.body; c.strokeStyle = A.edge; c.lineWidth = 5;
    c.beginPath(); c.ellipse(dir * 30, 122, 25, 21, 0, 0, TAU); c.fill(); c.stroke();
    c.strokeStyle = rgba(A.edge, 0.55); c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(dir * 30 - 14, 112); c.lineTo(dir * 30 + 12, 112); c.stroke();
    c.restore();
  }

  /* 몸통 */
  c.beginPath();
  c.moveTo(-94, -104);
  c.quadraticCurveTo(-86, -30, -66, 34);
  c.quadraticCurveTo(-62, 62, -56, 74);
  c.lineTo(56, 74);
  c.quadraticCurveTo(62, 62, 66, 34);
  c.quadraticCurveTo(86, -30, 94, -104);
  c.quadraticCurveTo(0, -132, -94, -104);
  c.closePath();
  c.fillStyle = grad(c, -130, 80, shade(A.body, 0.12), A.body2);
  c.fill();
  c.strokeStyle = A.edge; c.lineWidth = 7; c.stroke();

  /* 가슴 판 */
  c.beginPath();
  c.moveTo(-62, -98); c.quadraticCurveTo(0, -118, 62, -98);
  c.quadraticCurveTo(46, -46, 40, 10);
  c.quadraticCurveTo(0, 30, -40, 10);
  c.quadraticCurveTo(-46, -46, -62, -98);
  c.closePath();
  c.fillStyle = rgba(A.body2, 0.5); c.fill();
  c.strokeStyle = rgba(A.edge, 0.7); c.lineWidth = 3.5; c.stroke();
  c.strokeStyle = rgba(A.edge, 0.45); c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(0, -100); c.lineTo(0, 8); c.stroke();
  c.fillStyle = rgba(A.glow, 0.55);
  c.beginPath(); c.arc(0, -56, 6, 0, TAU); c.fill();

  /* 허리 벨트 */
  c.fillStyle = shade(A.body2, -0.2);
  c.beginPath();
  c.moveTo(-58, 40); c.lineTo(58, 40); c.lineTo(54, 66); c.lineTo(-54, 66);
  c.closePath(); c.fill();
  c.strokeStyle = A.edge; c.lineWidth = 3; c.stroke();

  /* 어깨 갑주 */
  for (let i = 0; i < 2; i++) {
    const dir = i ? 1 : -1;
    c.beginPath();
    c.moveTo(dir * 60, -112);
    c.lineTo(dir * 112, -102);
    c.lineTo(dir * 104, -64);
    c.lineTo(dir * 58, -78);
    c.closePath();
    c.fillStyle = shade(A.body, 0.18); c.fill();
    c.strokeStyle = A.edge; c.lineWidth = 6; c.stroke();
    c.fillStyle = rgba(A.glow, 0.7);
    c.beginPath(); c.arc(dir * 88, -88, 5, 0, TAU); c.fill();
  }

  /* 목 */
  c.fillStyle = shade(A.body2, -0.08);
  c.beginPath();
  c.moveTo(-26, -128); c.lineTo(26, -128); c.lineTo(32, -98); c.lineTo(-32, -98);
  c.closePath(); c.fill();
  c.strokeStyle = A.edge; c.lineWidth = 5; c.stroke();

  /* 머리 */
  const headY = o.headY === undefined ? -164 : o.headY;
  c.beginPath();
  c.moveTo(-62, headY + 4);
  c.quadraticCurveTo(-66, headY - 56, 0, headY - 58);
  c.quadraticCurveTo(66, headY - 56, 62, headY + 4);
  c.quadraticCurveTo(52, headY + 56, 0, headY + 58);
  c.quadraticCurveTo(-52, headY + 56, -62, headY + 4);
  c.closePath();
  c.fillStyle = grad(c, headY - 56, headY + 56, shade(A.body, 0.2), A.body2);
  c.fill();
  c.strokeStyle = A.edge; c.lineWidth = 7; c.stroke();
  /* 이마 그림자 + 광택 */
  c.fillStyle = rgba(A.dark, 0.18);
  c.beginPath(); c.ellipse(0, headY - 34, 44, 14, 0, 0, TAU); c.fill();
  c.globalAlpha = 0.22;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.ellipse(-24, headY - 26, 18, 10, -0.4, 0, TAU); c.fill();
  c.globalAlpha = 1;
  /* 좌측 림라이트 */
  c.strokeStyle = rgba(A.glow, 0.5); c.lineWidth = 3;
  c.beginPath(); c.moveTo(-52, headY + 2); c.quadraticCurveTo(-56, headY - 30, -30, headY - 46); c.stroke();
  c.restore();
  return { headX: 0, headY, armSwing };
}

/* ---------------------------------------------------------------- 종족 */
const F = {};

/* 1. 슬라임 */
F.slime = {
  draw(c, t, m, A) {
    const o = m.o;
    const wob = Math.sin(t * 1.9), b = Math.sin(t * 2.3);
    const w = 130 * (o.sz || 1) * (1 + wob * 0.022);
    const h = 152 * (o.sz || 1) * (1 - b * 0.028);
    const blink = blinkOf(t, m);
    aura(c, t, A, w * 1.15, 8, 0.7);
    wings(c, o.w, -20, Math.sin(t * 2.4), A, 0.9);
    c.save();
    /* 몸 */
    c.beginPath();
    c.moveTo(-w, 62);
    c.bezierCurveTo(-w * 1.1, -30, -w * 0.62, -h, 0, -h);
    c.bezierCurveTo(w * 0.62, -h, w * 1.1, -30, w, 62);
    c.bezierCurveTo(w * 0.64, 100 + b * 6, -w * 0.64, 100 - b * 6, -w, 62);
    c.closePath();
    c.fillStyle = grad(c, -h, 100, shade(A.body, 0.16), A.body2);
    c.fill();
    ink(c, A, 7);
    /* 패턴 */
    c.save(); c.clip();
    if (o.pt === 'spots') {
      c.fillStyle = rgba(A.glow, 0.45);
      for (let i = -2; i <= 2; i++) {
        c.beginPath(); c.arc(i * 44, 10 + (i % 2) * 30, 13 - Math.abs(i) * 2, 0, TAU); c.fill();
      }
    } else if (o.pt === 'stripes') {
      c.strokeStyle = rgba(A.dark, 0.35); c.lineWidth = 12;
      for (let i = -3; i <= 3; i++) {
        c.beginPath(); c.moveTo(i * 38, -h); c.quadraticCurveTo(i * 30, 0, i * 30, 90); c.stroke();
      }
    }
    c.restore();
    /* 하이라이트 */
    c.globalAlpha = 0.35;
    const g2 = c.createRadialGradient(-w * 0.3, -h * 0.72, 4, -w * 0.3, -h * 0.72, w);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g2;
    c.beginPath(); c.arc(-w * 0.3, -h * 0.72, w * 1.05, 0, TAU); c.fill();
    c.globalAlpha = 1;
    /* 방울 */
    c.fillStyle = rgba(A.glow, 0.28);
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.ellipse(-66 + i * 66, 100 + Math.sin(t * 2 + i) * 4, 7, 10, 0, 0, TAU); c.fill();
    }
    c.restore();

    if (o.c) crown(c, 0, -h - 4, 108 * (o.sz || 1), 50, A);
    horns(c, o.h, -h + 34, w * 0.6, 34 * (o.sz || 1), A, t);

    const eyeY = -h * 0.24;
    const eList = [];
    if ((o.e || 2) === 1) eList.push([0, eyeY, 34, 26, o.es]);
    else if (o.e === 3) {
      eList.push([-54, eyeY - 6, 18, 15, o.es]);
      eList.push([0, eyeY - 18, 22, 18, o.es]);
      eList.push([54, eyeY - 6, 18, 15, o.es]);
    } else {
      eList.push([-46, eyeY, 25, 19, o.es]);
      eList.push([46, eyeY, 25, 19, o.es]);
    }
    eyes(c, eList, A, blink, o.es);
    mouth(c, o.mo || 'grin', eyeY + 46, 26, A, t);
    if (o.acc === 'gem') {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.translate(0, eyeY + 8);
      c.rotate(t * 1.4);
      c.fillStyle = A.glow; c.shadowColor = A.glow; c.shadowBlur = 18;
      c.beginPath(); c.moveTo(0, -18); c.lineTo(13, 0); c.lineTo(0, 18); c.lineTo(-13, 0);
      c.closePath(); c.fill();
      c.restore();
    }
    sandMark(c, o, t, A, w, h);
  }
};

/* 2. 바위 골렘 */
F.golem = {
  draw(c, t, m, A) {
    const o = m.o;
    const sway = Math.sin(t * 1.2) * 0.016;
    const arm = Math.sin(t * 1.05) * 0.1;
    const blink = blinkOf(t, m);
    aura(c, t, A, 210, 7, 0.5);
    if (o.w) wings(c, o.w, -30, Math.sin(t * 2), A, 0.85);
    c.save(); c.rotate(sway);
    const rock = (x, y, rw, rh, col) => {
      c.beginPath();
      const n = 8, seed = (x * 13 + y * 7) | 0;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU - Math.PI / 2;
        const rr = 0.86 + ((seed + i * 37) % 100) / 100 * 0.24;
        const px = x + Math.cos(a) * rw * rr, py = y + Math.sin(a) * rh * rr;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.closePath();
      c.fillStyle = col; c.fill(); ink(c, A, 6);
    };
    rock(-52, 118, 46, 62, A.body2);
    rock(52, 118, 46, 62, A.body2);
    for (let i = 0; i < 2; i++) {
      const dir = i ? 1 : -1;
      c.save(); c.translate(dir * 100, -40); c.rotate(dir * (0.1 + arm * (i ? -1 : 1)));
      rock(0, 82, 34, 86, shade(A.body2, 0.12));
      c.restore();
    }
    rock(0, -10, 100, 108, A.body);
    /* 발광 균열 */
    c.save(); c.globalCompositeOperation = 'lighter';
    const gl = c.createRadialGradient(0, -6, 4, 0, -6, 74);
    gl.addColorStop(0, rgba(A.glow, 0.55)); gl.addColorStop(1, rgba(A.glow, 0));
    c.fillStyle = gl; c.beginPath(); c.arc(0, -6, 74, 0, TAU); c.fill();
    c.strokeStyle = A.glow; c.lineWidth = 4; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-18, -66); c.lineTo(-4, -22); c.lineTo(-22, 4); c.lineTo(-2, 40); c.stroke();
    c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(30, -50); c.lineTo(18, -12); c.lineTo(34, 16); c.stroke();
    c.restore();
    rock(-98, -74, 44, 42, shade(A.body, 0.08));
    rock(98, -74, 44, 42, shade(A.body, 0.08));
    rock(0, -172, 58, 52, shade(A.body, 0.14));
    if (o.pt === 'spots') {
      c.fillStyle = rgba(A.glow, 0.5);
      for (let i = 0; i < 7; i++) {
        const a = i * 1.7;
        c.beginPath(); c.arc(Math.cos(a) * 62, -10 + Math.sin(a) * 52, 8 + (i % 3) * 3, 0, TAU); c.fill();
      }
    }
    if (o.pt === 'rune') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = A.glow; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.3;
        const x = Math.cos(a) * 56, y = -10 + Math.sin(a) * 46;
        c.beginPath(); c.moveTo(x - 8, y - 10); c.lineTo(x + 8, y - 10); c.lineTo(x, y + 10); c.closePath(); c.stroke();
      }
      c.restore();
    }
    if (o.c) crown(c, 0, -214, 96, 44, A);
    horns(c, o.h, -196, 44, 32, A, t);
    const eY = -176;
    if (o.es === 'glow') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.shadowColor = A.eye; c.shadowBlur = 22;
      c.fillStyle = A.eye;
      c.beginPath(); c.ellipse(-24, eY, 18, 10 * blink, -0.15, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(24, eY, 18, 10 * blink, 0.15, 0, TAU); c.fill();
      c.restore();
    } else {
      eyes(c, [[-24, eY, 15, 12], [24, eY, 15, 12]], A, blink, 'round');
    }
    c.fillStyle = A.edge;
    c.beginPath();
    c.moveTo(-36, -140); c.lineTo(-14, -132); c.lineTo(2, -142); c.lineTo(20, -132); c.lineTo(36, -140);
    c.lineTo(30, -120); c.lineTo(-32, -120); c.closePath(); c.fill();
    c.restore();
    sandMark(c, o, t, A, 150, 200);
  }
};

/* 3. 드래곤 */
F.dragon = {
  draw(c, t, m, A) {
    const o = m.o;
    const flap = Math.sin(t * 2.3);
    const blink = blinkOf(t, m);
    aura(c, t, A, 220, 9, 0.7);
    tail(c, o.tl || 'spike', 40, 118, A, t, 1);
    wings(c, o.w || 'bat', -44, flap, A, 1.02);
    const h = beastBody(c, t, A, { headX: 78, headY: -118, pt: o.pt });
    c.save();
    c.translate(h.headX, h.headY);
    /* 입 */
    c.fillStyle = A.edge;
    c.beginPath();
    c.moveTo(-30, 22); c.quadraticCurveTo(20, 46, 52, 12);
    c.quadraticCurveTo(14, 30, -30, 22); c.closePath(); c.fill();
    c.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-14 + i * 14, 24); c.lineTo(-10 + i * 14, 36); c.lineTo(-4 + i * 14, 25);
      c.closePath(); c.fill();
    }
    if (o.c) crown(c, 0, -62, 84, 40, A);
    horns(c, o.h || 'curved', -34, 40, 42, A, t);
    eyes(c, [[-20, -12, 17, 14, o.es || 'slit'], [16, -12, 17, 14, o.es || 'slit']], A, blink, o.es || 'slit');
    c.restore();
    /* 날개 안쪽 발광 */
    if (o.pt === 'glow') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.35;
      c.strokeStyle = A.glow; c.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.ellipse(10, 40, 80 + i * 14, 66 + i * 10, 0, 0, TAU); c.stroke();
      }
      c.restore();
    }
    sandMark(c, o, t, A, 170, 220);
  }
};

/* 4. 타이탄 */
F.titan = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    aura(c, t, A, 215, 8, 0.6);
    if (o.w) wings(c, o.w, -60, Math.sin(t * 2.1), A, 0.9);
    horns(c, o.h || 'triple', -210, 42, 44, A, t);
    const h = humanBody(c, t, A, { headY: -168 });
    /* 가슴 코어 */
    c.save();
    c.globalCompositeOperation = 'lighter';
    const pulse = 0.5 + Math.sin(t * 3) * 0.18;
    const g = c.createRadialGradient(0, -20, 2, 0, -20, 60);
    g.addColorStop(0, rgba(A.glow, 0.95 * pulse));
    g.addColorStop(0.5, rgba(A.glow, 0.4 * pulse));
    g.addColorStop(1, rgba(A.glow, 0));
    c.fillStyle = g;
    c.beginPath(); c.arc(0, -20, 60, 0, TAU); c.fill();
    c.strokeStyle = A.glow; c.lineWidth = 4;
    c.beginPath(); c.arc(0, -20, 24, 0, TAU); c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(0, -20, 8, 0, TAU); c.fill();
    c.restore();
    /* 균열 */
    if (o.pt === 'glow') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = A.glow; c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-64, -100); c.lineTo(-34, -60); c.lineTo(-52, -16); c.lineTo(-18, 26);
      c.moveTo(60, -96); c.lineTo(32, -54); c.lineTo(52, -8); c.lineTo(22, 30);
      c.stroke();
      c.restore();
    }
    if (o.c) crown(c, 0, -214, 92, 42, A);
    eyes(c, [[-22, -172, 16, 13, o.es], [22, -172, 16, 13, o.es]], A, blink, o.es);
    c.fillStyle = A.edge;
    c.beginPath(); c.moveTo(-22, -144); c.lineTo(22, -144); c.lineTo(16, -136); c.lineTo(-16, -136); c.closePath(); c.fill();
    if (o.acc === 'gem') gems(c, t, A, 4, 120);
    sandMark(c, o, t, A, 190, 220);
  }
};

/* 5. 크라켄 */
F.kraken = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const n = o.acc === 'crown' ? 8 : 6;
    aura(c, t, A, 200, 10, 0.7);
    /* 촉수 */
    for (let i = 0; i < n; i++) {
      const side = i < n / 2 ? -1 : 1;
      const k = i % (n / 2);
      const ph = i * 1.3;
      const x0 = side * (62 + k * 16);
      const dir = side;
      const len = 168 + k * 18;
      c.beginPath();
      c.moveTo(x0, 52);
      c.bezierCurveTo(
        x0 + dir * (44 + Math.sin(t * 1.5 + ph) * 26), 104,
        x0 + dir * (96 + Math.sin(t * 1.3 + ph + 1) * 34), 142,
        x0 + dir * (72 + Math.sin(t * 1.7 + ph + 2) * 44), len
      );
      c.lineCap = 'round';
      c.strokeStyle = A.edge; c.lineWidth = 30; c.stroke();
      c.strokeStyle = A.body2; c.lineWidth = 21; c.stroke();
      c.strokeStyle = A.body; c.lineWidth = 9; c.stroke();
      c.fillStyle = rgba(A.glow, 0.6);
      for (let s = 0; s < 3; s++) {
        c.beginPath();
        c.arc(x0 + dir * (26 + s * 10), 96 + s * 34, 5, 0, TAU); c.fill();
      }
    }
    /* 머리(망토) */
    c.beginPath(); c.ellipse(0, -26, 108, 100, 0, 0, TAU);
    c.fillStyle = grad(c, -120, 70, shade(A.body, 0.14), A.body2); c.fill(); ink(c, A, 7);
    c.globalAlpha = 0.35;
    const g2 = c.createRadialGradient(-38, -74, 4, -38, -74, 110);
    g2.addColorStop(0, '#ffffff'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g2; c.beginPath(); c.arc(-38, -74, 108, 0, TAU); c.fill();
    c.globalAlpha = 1;
    if (o.pt === 'spots') {
      c.fillStyle = rgba(A.glow, 0.5);
      for (let i = 0; i < 6; i++) {
        c.beginPath(); c.arc(-70 + i * 28, -60 + (i % 2) * 40, 6, 0, TAU); c.fill();
      }
    }
    if (o.c) crown(c, 0, -120, 100, 44, A);
    horns(c, o.h, -110, 52, 30, A, t);
    eyes(c, [[-38, -34, 27, 23, o.es], [38, -34, 27, 23, o.es]], A, blink, o.es);
    c.fillStyle = A.edge;
    c.beginPath(); c.moveTo(0, 4); c.lineTo(-15, 32); c.lineTo(15, 32); c.closePath(); c.fill();
    c.strokeStyle = A.edge; c.lineWidth = 5;
    c.beginPath(); c.arc(0, 26, 28, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    sandMark(c, o, t, A, 150, 200);
  }
};

/* 6. 유령 */
F.ghost = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const floatY = Math.sin(t * 1.6) * 10;
    aura(c, t, A, 190, 12, 0.55);
    wings(c, o.w, -40, Math.sin(t * 2), A, 0.8);
    c.save();
    c.translate(0, floatY);
    c.globalAlpha = o.es === 'glow' ? 0.9 : 0.94;
    /* 수의 */
    c.beginPath();
    c.moveTo(-96, -30);
    c.bezierCurveTo(-110, -170, 110, -170, 96, -30);
    c.lineTo(96, 96);
    for (let i = 0; i < 5; i++) {
      const x = 96 - i * 48;
      c.quadraticCurveTo(x - 12, 140 + Math.sin(t * 3 + i) * 12, x - 24, 96);
    }
    c.closePath();
    c.fillStyle = grad(c, -170, 130, rgba(A.body, 0.92), rgba(A.body2, 0.92));
    c.fill();
    c.lineWidth = 6; c.strokeStyle = rgba(A.edge, 0.8); c.stroke();
    c.globalAlpha = 1;
    /* 눈구멍 */
    if (o.es === 'glow') {
      c.save(); c.globalCompositeOperation = 'lighter';
      c.shadowColor = A.eye; c.shadowBlur = 24;
      c.fillStyle = A.eye;
      c.beginPath(); c.ellipse(-34, -74, 20, 24 * blink, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(34, -74, 20, 24 * blink, 0, 0, TAU); c.fill();
      c.restore();
    } else {
      c.fillStyle = A.edge;
      c.beginPath(); c.ellipse(-34, -74, 20, 24 * blink, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(34, -74, 20, 24 * blink, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,.9)';
      c.beginPath(); c.arc(-38, -80, 5, 0, TAU); c.fill();
      c.beginPath(); c.arc(30, -80, 5, 0, TAU); c.fill();
    }
    mouth(c, o.mo || 'roar', -18, 26, A, t);
    if (o.form === 'knight') {
      c.fillStyle = A.body2; c.strokeStyle = A.edge; c.lineWidth = 6;
      c.beginPath();
      c.moveTo(-70, -120); c.quadraticCurveTo(0, -190, 70, -120);
      c.lineTo(58, -40); c.lineTo(-58, -40); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = A.eye;
      c.fillRect(-40, -108, 80, 14);
      c.fillStyle = A.edge;
      for (let i = 0; i < 5; i++) c.fillRect(-42 + i * 18, -92, 6, 22);
      c.fillStyle = A.bone;
      c.beginPath(); c.moveTo(0, -190); c.lineTo(16, -236); c.lineTo(-6, -206); c.closePath(); c.fill();
    }
    if (o.c) crown(c, 0, -176, 90, 40, A);
    horns(c, o.h, -166, 44, 30, A, t);
    c.restore();
    if (o.acc === 'chain') {
      c.strokeStyle = A.glow; c.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        c.beginPath(); c.ellipse(-70 + i * 10, 120 + i * 16, 8, 12, 0, 0, TAU); c.stroke();
      }
    }
    sandMark(c, o, t, A, 150, 210);
  }
};

/* 7. 로봇 */
F.robot = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const hum = Math.sin(t * 4) * 2;
    aura(c, t, A, 190, 6, 0.5);
    if (o.w) wings(c, o.w, -40, Math.sin(t * 2.2), A, 0.8);
    c.save();
    c.translate(hum, 0);
    /* 다리/트랙 */
    for (let i = 0; i < 2; i++) {
      const dir = i ? 1 : -1;
      c.fillStyle = A.body2; c.strokeStyle = A.edge; c.lineWidth = 6;
      c.beginPath();
      c.moveTo(dir * 18, 60); c.lineTo(dir * 66, 60); c.lineTo(dir * 60, 168); c.lineTo(dir * 14, 168);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = shade(A.body, 0.1);
      for (let k = 0; k < 3; k++) c.fillRect(dir * 20, 76 + k * 26, 40, 12);
      c.beginPath(); c.ellipse(dir * 38, 172, 30, 12, 0, 0, TAU); c.fill(); c.stroke();
    }
    /* 팔 */
    for (let i = 0; i < 2; i++) {
      const dir = i ? 1 : -1;
      c.save(); c.translate(dir * 86, -46); c.rotate(dir * (0.1 + Math.sin(t * 1.5) * 0.12));
      c.fillStyle = A.body2; c.strokeStyle = A.edge; c.lineWidth = 6;
      c.beginPath(); c.moveTo(-18, 0); c.lineTo(20, 0); c.lineTo(24, 110); c.lineTo(-14, 110);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = A.body;
      c.beginPath(); c.arc(6, 122, 20, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = A.body; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-4, 122); c.lineTo(-18, 148); c.moveTo(14, 122); c.lineTo(26, 146); c.stroke();
      c.restore();
    }
    /* 몸통 */
    c.fillStyle = grad(c, -110, 60, A.body, A.body2);
    c.strokeStyle = A.edge; c.lineWidth = 7;
    c.beginPath();
    c.moveTo(-80, -100); c.lineTo(80, -100); c.lineTo(92, 54); c.lineTo(-92, 54); c.closePath();
    c.fill(); c.stroke();
    /* 패널 */
    c.fillStyle = '#0b1520';
    c.fillRect(-54, -72, 108, 62);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = A.glow; c.lineWidth = 3;
    const wv = 12 + Math.sin(t * 6) * 8;
    c.beginPath();
    c.moveTo(-46, -40);
    for (let i = 1; i <= 8; i++) c.lineTo(-46 + i * 12, -40 + Math.sin(t * 7 + i) * wv * 0.5);
    c.stroke();
    c.fillStyle = A.eye;
    for (let i = 0; i < 3; i++) {
      c.globalAlpha = 0.5 + Math.sin(t * 4 + i) * 0.4;
      c.beginPath(); c.arc(-36 + i * 20, -60, 5, 0, TAU); c.fill();
    }
    c.restore();
    /* 리벳 */
    c.fillStyle = shade(A.body, 0.25);
    for (let i = -1; i <= 1; i++) {
      c.beginPath(); c.arc(i * 62, 34, 5, 0, TAU); c.fill();
      c.beginPath(); c.arc(i * 62, -92, 5, 0, TAU); c.fill();
    }
    /* 머리 */
    c.fillStyle = grad(c, -182, -104, shade(A.body, 0.18), A.body2);
    c.beginPath();
    c.moveTo(-58, -178); c.lineTo(58, -178); c.lineTo(66, -106); c.lineTo(-66, -106); c.closePath();
    c.fill(); c.stroke();
    /* 바이저 */
    c.fillStyle = '#071018';
    c.fillRect(-48, -162, 96, 32);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = A.eye; c.shadowColor = A.eye; c.shadowBlur = 18;
    const bw = 26 * (0.4 + Math.abs(Math.sin(t * 2)) * 0.9);
    c.fillRect(-bw, -154, bw * 2, 15);
    c.restore();
    /* 안테나 */
    c.strokeStyle = A.body2; c.lineWidth = 5;
    c.beginPath(); c.moveTo(0, -178); c.lineTo(0, -202); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter';
    c.fillStyle = A.eye; c.shadowColor = A.eye; c.shadowBlur = 16;
    c.beginPath(); c.arc(0, -208, 8 + Math.sin(t * 5) * 2, 0, TAU); c.fill();
    c.restore();
    if (o.c) crown(c, 0, -212, 80, 34, A);
    horns(c, o.h, -196, 47, 24, A, t);
    c.restore();
    sandMark(c, o, t, A, 170, 210);
  }
};

/* 8. 모래 ★ */
F.sand = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const form = o.form || 'giant';
    /* 모래 흩날림(항상) */
    sandGrains(c, t, A, 46, 150, 0.6);
    aura(c, t, A, 205, 8, 0.55);
    if (o.w) wings(c, o.w, -50, Math.sin(t * 2.4), A, 0.85);

    if (form === 'spirit') {
      /* 모래 폭풍 정령: 회오리 몸통 */
      c.save();
      for (let k = 0; k < 5; k++) {
        c.strokeStyle = rgba(A.body, 0.55 - k * 0.06);
        c.lineWidth = 26 - k * 3; c.lineCap = 'round';
        c.beginPath();
        for (let i = 0; i <= 30; i++) {
          const f = i / 30;
          const rr = 26 + f * 96;
          const a = f * 13 + t * 2.6 + k * 1.1;
          const x = Math.cos(a) * rr;
          const y = 180 - f * 330;
          i ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.stroke();
      }
      c.restore();
      c.fillStyle = A.body2;
      c.beginPath(); c.ellipse(0, -150, 74, 62, 0, 0, TAU);
      c.fill(); ink(c, A, 6);
      c.save(); c.globalCompositeOperation = 'lighter';
      c.shadowColor = A.eye; c.shadowBlur = 20; c.fillStyle = A.eye;
      c.beginPath(); c.ellipse(-24, -160, 15, 11 * blink, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(24, -160, 15, 11 * blink, 0, 0, TAU); c.fill();
      c.restore();
      c.fillStyle = A.edge;
      c.beginPath(); c.ellipse(0, -122, 24, 12, 0, 0, Math.PI); c.fill();
      horns(c, o.h, -200, 40, 34, A, t);
      if (o.c) crown(c, 0, -206, 88, 40, A);
    } else if (form === 'worm') {
      /* 모래 벌레 */
      c.save();
      c.strokeStyle = A.edge; c.lineCap = 'round';
      for (let s = 0; s < 5; s++) {
        const f = s / 4;
        const x = Math.sin(t * 1.2 + s * 0.7) * 40;
        const y = 150 - f * 300;
        const rr = 78 - f * 30;
        c.lineWidth = rr * 2 + 14;
        c.beginPath(); c.arc(x, y, rr, 0, TAU); c.stroke();
        c.strokeStyle = s % 2 ? A.body : A.body2; c.lineWidth = rr * 2;
        c.beginPath(); c.arc(x, y, rr, 0, TAU); c.stroke();
        c.strokeStyle = A.edge;
      }
      c.restore();
      const hx = Math.sin(t * 1.2 + 2.8) * 40, hy = -170;
      c.fillStyle = A.body; c.strokeStyle = A.edge; c.lineWidth = 7;
      c.beginPath(); c.ellipse(hx, hy, 66, 58, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#2a1006';
      c.beginPath(); c.ellipse(hx, hy + 12, 44, 38, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff6dc';
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        c.beginPath();
        c.moveTo(hx + Math.cos(a) * 40, hy + 12 + Math.sin(a) * 34);
        c.lineTo(hx + Math.cos(a) * 22, hy + 12 + Math.sin(a) * 18);
        c.lineTo(hx + Math.cos(a + 0.3) * 40, hy + 12 + Math.sin(a + 0.3) * 34);
        c.closePath(); c.fill();
      }
      eyes(c, [[hx - 22, hy - 26, 11, 9, 'glow'], [hx + 22, hy - 26, 11, 9, 'glow']], A, blink, 'glow');
      horns(c, o.h, hy - 50, 34, 20, A, t);
    } else if (form === 'mummy') {
      const hb = humanBody(c, t, A, { headY: -168 });
      c.save();
      c.strokeStyle = rgba(A.bone, 0.85); c.lineWidth = 12; c.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.moveTo(-80 + i * 4, -120 + i * 30);
        c.quadraticCurveTo(0, -100 + i * 30 + (i % 2 ? 22 : -12), 84 - i * 3, -128 + i * 30);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(-50, -200); c.quadraticCurveTo(0, -180, 50, -200);
      c.stroke();
      c.restore();
      eyes(c, [[-20, hb.headY, 13, 10, 'glow'], [20, hb.headY, 13, 10, 'glow']], A, blink, 'glow');
      horns(c, o.h, hb.headY - 46, 40, 26, A, t);
      if (o.c) crown(c, 0, hb.headY - 52, 92, 42, A);
    } else {
      /* 거인 / 왕 */
      const h = humanBody(c, t, A, { headY: -168 });
      /* 모래 질감 */
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 60; i++) {
        const a = (i * 2.399) % TAU;
        const d = ((i * 37) % 100) / 100;
        c.globalAlpha = 0.5;
        c.fillStyle = i % 3 ? A.glow : '#fff6dc';
        c.beginPath();
        c.arc(Math.cos(a) * 80 * d, -10 + Math.sin(a) * 90 * d, 1 + (i % 3), 0, TAU);
        c.fill();
      }
      c.restore();
      /* 눈 */
      if (o.es === 'glow') {
        c.save(); c.globalCompositeOperation = 'lighter';
        c.shadowColor = A.eye; c.shadowBlur = 20; c.fillStyle = A.eye;
        c.beginPath(); c.ellipse(-22, h.headY, 15, 10 * blink, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(22, h.headY, 15, 10 * blink, 0, 0, TAU); c.fill();
        c.restore();
      } else {
        eyes(c, [[-22, h.headY, 15, 12], [22, h.headY, 15, 12]], A, blink, o.es);
      }
      mouth(c, o.mo || 'grin', h.headY + 34, 24, A, t);
      if (o.c) crown(c, 0, h.headY - 54, 96, 46, A);
      horns(c, o.h, h.headY - 46, 44, 32, A, t);
      /* 왕의 장신구 */
      if (o.acc === 'gem') {
        c.save(); c.globalCompositeOperation = 'lighter';
        c.fillStyle = A.glow; c.shadowColor = A.glow; c.shadowBlur = 16;
        c.beginPath(); c.arc(0, -24, 16, 0, TAU); c.fill();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(0, -24, 7, 0, TAU); c.fill();
        c.restore();
        gems(c, t, A, 3, 130);
      }
    }
    sandMark(c, o, t, A, 160, 210);
  }
};

/* 9. 얼음 */
F.ice = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const form = o.form || 'crystal';
    aura(c, t, A, 210, 10, 0.7);
    /* 냉기 안개 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      c.globalAlpha = 0.12;
      c.fillStyle = A.glow;
      c.beginPath(); c.ellipse(0, 150 - i * 30, 170 + i * 26, 34, 0, 0, TAU); c.fill();
    }
    c.restore();
    if (o.w) wings(c, o.w || 'insect', -50, Math.sin(t * 2), A, 0.9);

    if (form === 'beast') {
      const h = beastBody(c, t, A, { headX: 74, headY: -100, pt: 'scales' });
      c.save();
      /* 얼음 갈기 */
      c.fillStyle = rgba(A.glow, 0.9); c.strokeStyle = A.edge; c.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        const x = -10 + i * 20;
        c.beginPath();
        c.moveTo(x, -40); c.lineTo(x + 8, -110 - (i % 3) * 22); c.lineTo(x + 18, -40);
        c.closePath(); c.fill(); c.stroke();
      }
      c.restore();
      c.save(); c.translate(h.headX, h.headY);
      horns(c, o.h || 'antler', -30, 34, 30, A, t);
      eyes(c, [[-18, -8, 15, 12, 'glow'], [18, -8, 15, 12, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'fangs', 26, 22, A, t);
      c.restore();
    } else if (form === 'pillar') {
      c.beginPath();
      c.moveTo(-70, 170); c.lineTo(-58, -80); c.lineTo(-24, -196); c.lineTo(24, -196);
      c.lineTo(58, -80); c.lineTo(70, 170);
      c.closePath();
      c.fillStyle = grad(c, -200, 170, A.glow, A.body2); c.fill(); ink(c, A, 7);
      c.strokeStyle = rgba(A.edge, 0.4); c.lineWidth = 3;
      for (let i = 0; i < 4; i++) {
        c.beginPath(); c.moveTo(-50 + i * 26, -180); c.lineTo(-30 + i * 26, 160); c.stroke();
      }
      c.save(); c.globalCompositeOperation = 'lighter';
      c.shadowColor = A.eye; c.shadowBlur = 22; c.fillStyle = A.eye;
      c.beginPath(); c.ellipse(-20, -120, 14, 20 * blink, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(20, -120, 14, 20 * blink, 0, 0, TAU); c.fill();
      c.restore();
      horns(c, o.h, -196, 40, 44, A, t);
    } else if (form === 'giant') {
      const h = humanBody(c, t, A, { headY: -170 });
      c.save(); c.globalCompositeOperation = 'lighter';
      c.fillStyle = rgba(A.glow, 0.25);
      for (let i = 0; i < 5; i++) {
        c.beginPath(); c.ellipse(-60 + i * 30, -60 + (i % 2) * 60, 24, 40, 0.4, 0, TAU); c.fill();
      }
      c.restore();
      eyes(c, [[-22, h.headY, 15, 12, 'glow'], [22, h.headY, 15, 12, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'teeth', h.headY + 32, 24, A, t);
      if (o.c) crown(c, 0, h.headY - 54, 92, 42, A);
      horns(c, o.h, h.headY - 44, 44, 34, A, t);
    } else {
      /* 수정 인간형 */
      const h = humanBody(c, t, A, { headY: -172 });
      c.save();
      /* 몸의 결정면 */
      c.strokeStyle = rgba(A.glow, 0.6); c.lineWidth = 3;
      c.beginPath();
      c.moveTo(-50, -100); c.lineTo(-10, -20); c.lineTo(-46, 40);
      c.moveTo(50, -100); c.lineTo(14, -24); c.lineTo(48, 36);
      c.stroke();
      /* 어깨 결정 */
      c.fillStyle = rgba(A.glow, 0.85);
      for (let i = 0; i < 2; i++) {
        const dir = i ? 1 : -1;
        c.beginPath();
        c.moveTo(dir * 70, -96); c.lineTo(dir * 104, -168); c.lineTo(dir * 92, -84);
        c.closePath(); c.fill(); c.strokeStyle = A.edge; c.lineWidth = 3; c.stroke();
      }
      c.restore();
      eyes(c, [[-22, h.headY, 15, 12, 'glow'], [22, h.headY, 15, 12, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'none', h.headY + 30, 20, A, t);
      if (o.c) crown(c, 0, h.headY - 56, 92, 44, A);
      horns(c, o.h || 'spike', h.headY - 46, 46, 36, A, t);
    }
    /* 떠다니는 얼음 파편 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const a = t * 0.9 + i * 0.9;
      const d = 150 + Math.sin(t * 1.5 + i) * 20;
      const x = Math.cos(a) * d, y = Math.sin(a) * 40 - 20 + Math.sin(t * 1.2 + i) * 30;
      c.save(); c.translate(x, y); c.rotate(a * 1.7);
      c.fillStyle = rgba(A.glow, 0.7);
      c.beginPath(); c.moveTo(0, -12); c.lineTo(6, 0); c.lineTo(0, 12); c.lineTo(-6, 0);
      c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
    sandMark(c, o, t, A, 160, 200);
  }
};

/* 10. 용암 */
F.lava = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const form = o.form || 'golem';
    aura(c, t, A, 215, 12, 0.85);
    /* 불티 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) {
      const rise = ((t * (30 + (i % 5) * 14) + i * 37) % 260) / 260;
      c.globalAlpha = (1 - rise) * 0.8;
      c.fillStyle = i % 3 ? '#ff8a2a' : '#ffd166';
      c.beginPath();
      c.arc(Math.sin(i * 2.1 + t) * (60 + (i % 4) * 30), 170 - rise * 380, 1.5 + (i % 3), 0, TAU);
      c.fill();
    }
    c.restore();
    if (o.w) wings(c, o.w || 'bat', -60, Math.sin(t * 2.6), A, 1);
    horns(c, o.h || 'curved', -212, 44, 40, A, t);

    if (form === 'serpent') {
      c.save(); c.strokeStyle = A.edge; c.lineCap = 'round';
      for (let s = 0; s < 6; s++) {
        const f = s / 5;
        const x = Math.sin(t * 1.4 + s * 0.9) * 60;
        const y = 160 - f * 320;
        const rr = 54 - f * 20;
        c.lineWidth = rr * 2 + 16;
        c.beginPath(); c.arc(x, y, rr, 0, TAU); c.stroke();
        c.strokeStyle = s % 2 ? A.body : A.body2; c.lineWidth = rr * 2;
        c.beginPath(); c.arc(x, y, rr, 0, TAU); c.stroke();
        /* 용암 무늬 */
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = rgba(A.glow, 0.6); c.lineWidth = 6;
        c.beginPath(); c.arc(x, y, rr * 0.7, 0.4, 2.2); c.stroke();
        c.globalCompositeOperation = 'source-over';
        c.strokeStyle = A.edge;
      }
      c.restore();
      const hx = Math.sin(t * 1.4 + 4.5) * 60, hy = -186;
      c.fillStyle = A.body2;
      c.beginPath(); c.ellipse(hx, hy, 58, 48, 0, 0, TAU); c.fill(); ink(c, A, 6);
      eyes(c, [[hx - 22, hy - 8, 14, 11, 'glow'], [hx + 22, hy - 8, 14, 11, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'roar', hx, hy + 30, 24, A, t);
    } else if (form === 'demon') {
      const h = humanBody(c, t, A, { headY: -172 });
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = A.glow; c.lineWidth = 4;
      c.beginPath();
      c.moveTo(-52, -96); c.lineTo(-24, -50); c.lineTo(-44, 0);
      c.moveTo(52, -96); c.lineTo(24, -50); c.lineTo(44, 0);
      c.stroke();
      c.restore();
      eyes(c, [[-22, h.headY, 16, 11, 'slit'], [22, h.headY, 16, 11, 'slit']], A, blink, 'slit');
      mouth(c, o.mo || 'fangs', h.headY + 32, 26, A, t);
      if (o.c) crown(c, 0, h.headY - 54, 92, 42, A);
    } else {
      /* 용암 골렘/슬라임 */
      const w = 126 * (1 + Math.sin(t * 2) * 0.02);
      c.beginPath();
      c.moveTo(-w, 66);
      c.bezierCurveTo(-w * 1.08, -40, -w * 0.6, -160, 0, -160);
      c.bezierCurveTo(w * 0.6, -160, w * 1.08, -40, w, 66);
      c.quadraticCurveTo(0, 116, -w, 66);
      c.closePath();
      c.fillStyle = grad(c, -160, 110, A.body2, shade(A.body2, -0.4)); c.fill();
      ink(c, A, 7);
      /* 용암 균열 */
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(0, -20, 4, 0, -20, 90);
      g.addColorStop(0, rgba('#ffb03a', 0.85)); g.addColorStop(1, 'rgba(255,60,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, -20, 90, 0, TAU); c.fill();
      c.strokeStyle = '#ffd166'; c.lineWidth = 5; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(-30, -130); c.lineTo(-8, -80); c.lineTo(-34, -30); c.lineTo(-6, 30);
      c.moveTo(40, -110); c.lineTo(22, -60); c.lineTo(44, -14);
      c.stroke();
      c.restore();
      eyes(c, [[-30, -104, 18, 14, 'glow'], [30, -104, 18, 14, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'roar', -52, 28, A, t);
      horns(c, o.h, -150, 50, 28, A, t);
    }
    sandMark(c, o, t, A, 170, 200);
  }
};

/* 11. 번개 */
F.thunder = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const form = o.form || 'cloud';
    aura(c, t, A, 210, 10, 0.7);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + i * 2.1;
      c.globalAlpha = 0.2 + Math.sin(a) * 0.1;
      c.strokeStyle = A.glow; c.lineWidth = 3;
      c.beginPath(); c.ellipse(0, -20, 150 + i * 18, 180 + i * 14, a * 0.06, 0, TAU); c.stroke();
    }
    c.restore();
    if (o.w) wings(c, o.w || 'energy', -50, Math.sin(t * 3), A, 0.9);

    if (form === 'wolf' || form === 'bird') {
      const h = form === 'wolf'
        ? beastBody(c, t, A, { headX: 70, headY: -110, pt: 'glow' })
        : (() => { return { headX: 0, headY: -120 }; })();
      if (form === 'bird') {
        /* 날개 */
        c.save();
        for (let i = 0; i < 2; i++) {
          const dir = i ? 1 : -1;
          c.save(); c.scale(dir, 1); c.rotate(Math.sin(t * 3.4) * 0.3);
          c.fillStyle = A.body2;
          c.beginPath();
          c.moveTo(10, -80); c.quadraticCurveTo(120, -150, 210, -60);
          c.quadraticCurveTo(120, -70, 20, 20);
          c.closePath(); c.fill();
          c.restore();
        }
        c.restore();
        c.fillStyle = A.body;
        c.beginPath(); c.ellipse(0, -20, 60, 88, 0, 0, TAU); c.fill(); ink(c, A, 7);
        c.beginPath(); c.ellipse(0, -128, 46, 42, 0, 0, TAU); c.fill(); ink(c, A, 6);
        mouth(c, 'beak', -112, 16, A, t);
      }
      c.save(); c.translate(h.headX, h.headY);
      if (form === 'wolf') {
        /* 귀 */
        c.fillStyle = A.body; c.strokeStyle = A.edge; c.lineWidth = 4;
        for (let i = 0; i < 2; i++) {
          const dir = i ? 1 : -1;
          c.beginPath();
          c.moveTo(dir * 18, -34); c.lineTo(dir * 34, -80); c.lineTo(dir * 44, -26);
          c.closePath(); c.fill(); c.stroke();
        }
        eyes(c, [[-20, -6, 15, 11, 'slit'], [20, -6, 15, 11, 'slit']], A, blink, 'slit');
        mouth(c, o.mo || 'fangs', 26, 24, A, t);
      } else {
        eyes(c, [[-16, -14, 13, 10, 'glow'], [16, -14, 13, 10, 'glow']], A, blink, 'glow');
      }
      c.restore();
      horns(c, o.h, (form === 'bird' ? -168 : h.headY - 36), 34, 26, A, t);
    } else if (form === 'drum') {
      c.fillStyle = A.body2; c.strokeStyle = A.edge; c.lineWidth = 8;
      c.beginPath(); c.ellipse(0, 20, 120, 110, 0, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = A.body;
      c.beginPath(); c.ellipse(0, -20, 118, 60, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = '#ffd166'; c.lineWidth = 6;
      c.beginPath(); c.ellipse(0, -20, 96, 46, 0, 0, TAU); c.stroke();
      c.save(); c.globalCompositeOperation = 'lighter';
      c.strokeStyle = '#ffffff'; c.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        let x = -60, y = -70;
        c.moveTo(x, y);
        for (let k = 0; k < 5; k++) {
          x += 24; y += (k % 2 ? -18 : 18);
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.restore();
      eyes(c, [[-40, 10, 16, 12, 'glow'], [40, 10, 16, 12, 'glow']], A, blink, 'glow');
      horns(c, o.h, -80, 50, 30, A, t);
    } else if (form === 'jelly') {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 9; i++) {
        const x = -80 + i * 20;
        c.strokeStyle = rgba(A.glow, 0.6); c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(x, 40);
        c.quadraticCurveTo(x + Math.sin(t * 2 + i) * 26, 120, x + Math.sin(t * 1.5 + i) * 40, 200);
        c.stroke();
      }
      c.restore();
      c.beginPath(); c.ellipse(0, 0, 110, 92, 0, 0, Math.PI);
      c.fillStyle = grad(c, -100, 30, A.body, A.body2); c.fill(); ink(c, A, 7);
      eyes(c, [[-34, -30, 16, 13, 'glow'], [34, -30, 16, 13, 'glow']], A, blink, 'glow');
    } else {
      /* 구름 거인 */
      const h = humanBody(c, t, A, { headY: -168 });
      c.save();
      c.fillStyle = shade(A.body, 0.2);
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.ellipse(-92 + i * 46, h.headY + 18 + (i % 2) * 26, 40, 25, 0, 0, TAU);
        c.fill();
      }
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(-62 + i * 62, -96 + (i % 2) * 14, 34, 20, 0, 0, TAU);
        c.fill();
      }
      c.restore();
      eyes(c, [[-22, h.headY, 15, 11, 'glow'], [22, h.headY, 15, 11, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'roar', h.headY + 32, 24, A, t);
      if (o.c) crown(c, 0, h.headY - 54, 92, 40, A);
    }
    /* 번개 줄기 */
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.globalAlpha = 0.8;
    for (let b = 0; b < 2; b++) {
      c.beginPath();
      let x = (b ? 1 : -1) * 90, y = -60;
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) {
        x += (b ? 1 : -1) * (10 + (k % 2) * 22); y += 34;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    c.restore();
    sandMark(c, o, t, A, 160, 200);
  }
};

/* 12. 식물 */
F.plant = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const sway = Math.sin(t * 1.2) * 0.03;
    aura(c, t, A, 200, 10, 0.55);
    c.save(); c.rotate(sway);
    if (o.form === 'flower') {
      /* 거대 꽃 */
      c.strokeStyle = A.body2; c.lineWidth = 26; c.lineCap = 'round';
      c.beginPath(); c.moveTo(0, 180); c.quadraticCurveTo(20, 40, 0, -40); c.stroke();
      c.strokeStyle = A.body; c.lineWidth = 16; c.stroke();
      c.fillStyle = A.body2;
      for (let i = 0; i < 2; i++) {
        const dir = i ? 1 : -1;
        c.beginPath();
        c.ellipse(dir * 40, 60, 36, 16, dir * 0.6, 0, TAU); c.fill();
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + Math.sin(t) * 0.2;
        c.save(); c.translate(0, -110); c.rotate(a);
        c.fillStyle = i % 2 ? '#ff8ac8' : A.body;
        c.beginPath(); c.ellipse(0, -56, 26, 52, 0, 0, TAU); c.fill();
        c.strokeStyle = A.edge; c.lineWidth = 3; c.stroke();
        c.restore();
      }
      c.fillStyle = '#ffd75e';
      c.beginPath(); c.arc(0, -110, 40, 0, TAU); c.fill(); ink(c, A, 5);
      eyes(c, [[-14, -116, 10, 9], [14, -116, 10, 9]], A, blink, o.es);
      mouth(c, o.mo || 'grin', -96, 14, A, t);
      if (o.c) crown(c, 0, -150, 70, 30, A);
    } else if (o.form === 'mushroom') {
      c.fillStyle = A.bone; c.strokeStyle = A.edge; c.lineWidth = 7;
      c.beginPath();
      c.moveTo(-44, 170); c.quadraticCurveTo(-30, 20, -34, -30);
      c.lineTo(34, -30); c.quadraticCurveTo(30, 20, 44, 170);
      c.closePath(); c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(-140, -30); c.quadraticCurveTo(-120, -170, 0, -170);
      c.quadraticCurveTo(120, -170, 140, -30);
      c.quadraticCurveTo(0, 20, -140, -30);
      c.closePath();
      c.fillStyle = grad(c, -170, 0, A.body, A.body2); c.fill(); ink(c, A, 7);
      c.fillStyle = rgba(A.glow, 0.85);
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.ellipse(-80 + i * 32, -90 + (i % 3) * 24, 12, 9, 0, 0, TAU); c.fill();
      }
      eyes(c, [[-26, -10, 14, 12], [26, -10, 14, 12]], A, blink, o.es);
      mouth(c, o.mo || 'grin', 22, 16, A, t);
    } else {
      /* 나무 정령 */
      const h = humanBody(c, t, A, { headY: -168 });
      c.save();
      c.strokeStyle = rgba(A.dark, 0.5); c.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        c.beginPath();
        c.moveTo(-40 + i * 18, -110);
        c.quadraticCurveTo(-30 + i * 16, -20, -44 + i * 20, 50);
        c.stroke();
      }
      c.restore();
      /* 잎 왕관 */
      c.fillStyle = A.body2;
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i / 8) * Math.PI;
        c.save(); c.translate(Math.cos(a) * 60, h.headY + Math.sin(a) * 30 - 20);
        c.rotate(a + Math.PI / 2 + Math.sin(t * 2 + i) * 0.1);
        c.beginPath(); c.ellipse(0, -26, 16, 40, 0, 0, TAU); c.fill();
        c.restore();
      }
      eyes(c, [[-22, h.headY, 15, 11, o.es], [22, h.headY, 15, 11, o.es]], A, blink, o.es);
      mouth(c, o.mo || 'teeth', h.headY + 32, 22, A, t);
      if (o.c) crown(c, 0, h.headY - 62, 88, 40, A);
      horns(c, o.h, h.headY - 48, 42, 30, A, t);
      /* 덩굴 팔 */
      c.strokeStyle = A.body2; c.lineWidth = 8; c.lineCap = 'round';
      for (let i = 0; i < 2; i++) {
        const dir = i ? 1 : -1;
        c.beginPath();
        c.moveTo(dir * 86, -40);
        c.quadraticCurveTo(dir * 140, 20, dir * (120 + Math.sin(t * 1.6 + i) * 20), 110);
        c.stroke();
      }
    }
    c.restore();
    /* 꽃가루 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 16; i++) {
      const rise = ((t * 20 + i * 41) % 240) / 240;
      c.globalAlpha = (1 - rise) * 0.7;
      c.fillStyle = i % 3 ? '#d8ff9e' : '#ffffff';
      c.beginPath();
      c.arc(Math.sin(i * 2.4 + t) * 110, 160 - rise * 320, 1.5 + (i % 3), 0, TAU);
      c.fill();
    }
    c.restore();
    sandMark(c, o, t, A, 160, 200);
  }
};

/* 13. 우주 */
F.cosmic = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const float = Math.sin(t * 1.3) * 12;
    aura(c, t, A, 220, 16, 0.9);
    c.save(); c.translate(0, float);
    /* 고리 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 2; i++) {
      c.save();
      c.rotate((i ? -1 : 1) * (0.5 + Math.sin(t * 0.7) * 0.06));
      c.scale(1, 0.32);
      c.strokeStyle = rgba(A.glow, 0.5); c.lineWidth = 10;
      c.beginPath(); c.arc(0, 0, 168, 0, TAU); c.stroke();
      c.strokeStyle = rgba('#ffffff', 0.35); c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 176, 0.4, 5.4); c.stroke();
      c.restore();
    }
    c.restore();
    /* 몸 */
    c.beginPath(); c.arc(0, -20, 112, 0, TAU);
    const g = c.createRadialGradient(-34, -70, 8, 0, -20, 120);
    g.addColorStop(0, shade(A.body, 0.25));
    g.addColorStop(0.6, A.body2);
    g.addColorStop(1, A.edge);
    c.fillStyle = g; c.fill();
    c.lineWidth = 6; c.strokeStyle = rgba(A.glow, 0.9); c.stroke();
    /* 별 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399, d = ((i * 53) % 100) / 100 * 100;
      const x = Math.cos(a) * d, y = -20 + Math.sin(a) * d;
      c.globalAlpha = 0.4 + Math.abs(Math.sin(t * 2 + i)) * 0.6;
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(x, y, 1 + (i % 3), 0, TAU); c.fill();
    }
    c.restore();
    /* 눈 */
    eyes(c, [[-34, -40, 22, 18, o.es], [34, -40, 22, 18, o.es]], A, blink, o.es);
    mouth(c, o.mo || 'none', 6, 24, A, t);
    if (o.c) crown(c, 0, -140, 100, 44, A);
    horns(c, o.h, -128, 52, 34, A, t);
    if (o.acc === 'gem') gems(c, t, A, 6, 150);
    c.restore();
    sandMark(c, o, t, A, 170, 210);
  }
};

/* 14. 보석 */
F.crystal = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    aura(c, t, A, 205, 12, 0.8);
    /* 떠다니는 파편 */
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 8; i++) {
      const a = t * 0.8 + i * 0.78;
      const d = 150 + Math.sin(t * 1.4 + i) * 26;
      c.save();
      c.translate(Math.cos(a) * d, Math.sin(a) * 26 - 40 + Math.sin(t + i) * 24);
      c.rotate(a * 1.4);
      c.globalAlpha = 0.8;
      c.fillStyle = i % 2 ? A.glow : A.body;
      c.beginPath(); c.moveTo(0, -16); c.lineTo(9, 0); c.lineTo(0, 16); c.lineTo(-9, 0);
      c.closePath(); c.fill();
      c.restore();
    }
    c.restore();
    if (o.w) wings(c, o.w || 'energy', -50, Math.sin(t * 2.2), A, 0.9);

    if (o.form === 'beast') {
      const h = beastBody(c, t, A, { headX: 74, headY: -104, pt: 'scales' });
      c.save();
      c.fillStyle = A.glow;
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.moveTo(-40 + i * 26, -10); c.lineTo(-24 + i * 26, -110 - (i % 2) * 24); c.lineTo(-8 + i * 26, -10);
        c.closePath(); c.fill();
      }
      c.restore();
      c.save(); c.translate(h.headX, h.headY);
      eyes(c, [[-18, -6, 15, 11, 'slit'], [18, -6, 15, 11, 'slit']], A, blink, 'slit');
      mouth(c, o.mo || 'fangs', 24, 20, A, t);
      horns(c, o.h || 'straight', -30, 34, 30, A, t);
      c.restore();
    } else {
      /* 결정 인간형 */
      const h = humanBody(c, t, A, { headY: -170 });
      c.save();
      c.strokeStyle = rgba(A.glow, 0.75); c.lineWidth = 3;
      c.fillStyle = rgba(A.glow, 0.3);
      for (let i = 0; i < 4; i++) {
        const dir = i < 2 ? -1 : 1;
        const k = i % 2;
        c.beginPath();
        c.moveTo(dir * (60 + k * 20), -100 + k * 30);
        c.lineTo(dir * (100 + k * 20), -170 + k * 40);
        c.lineTo(dir * (88 + k * 14), -80 + k * 26);
        c.closePath();
        c.fill(); c.stroke();
      }
      c.beginPath();
      c.moveTo(-30, -100); c.lineTo(0, 40); c.lineTo(30, -100);
      c.moveTo(-60, -30); c.lineTo(60, -30);
      c.stroke();
      c.restore();
      eyes(c, [[-22, h.headY, 16, 13, 'glow'], [22, h.headY, 16, 13, 'glow']], A, blink, 'glow');
      mouth(c, o.mo || 'none', h.headY + 30, 18, A, t);
      if (o.c) crown(c, 0, h.headY - 56, 88, 44, A);
      horns(c, o.h || 'spike', h.headY - 44, 44, 34, A, t);
    }
    sandMark(c, o, t, A, 160, 200);
  }
};

/* 15. 공룡 */
F.dino = {
  draw(c, t, m, A) {
    const o = m.o;
    const blink = blinkOf(t, m);
    const form = o.form || 'rex';
    aura(c, t, A, 205, 8, 0.5);
    if (o.w) wings(c, o.w, -40, Math.sin(t * 2.6), A, 0.9);

    if (form === 'egg') {
      c.beginPath();
      c.ellipse(0, 40, 96, 130, 0, 0, TAU);
      c.fillStyle = grad(c, -90, 170, A.body, A.body2); c.fill(); ink(c, A, 7);
      c.fillStyle = rgba(A.glow, 0.7);
      for (let i = 0; i < 4; i++) {
        c.beginPath();
        c.ellipse(-40 + i * 28, 30 + (i % 2) * 50, 14, 10, 0.3, 0, TAU); c.fill();
      }
      eyes(c, [[-26, -6, 14, 12], [26, -6, 14, 12]], A, blink, o.es);
      mouth(c, 'grin', 26, 14, A, t);
    } else if (form === 'skeleton') {
      c.save();
      c.strokeStyle = A.bone; c.lineWidth = 16; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-10, 60); c.lineTo(0, -60); c.stroke();
      c.lineWidth = 9;
      for (let i = 0; i < 5; i++) {
        c.beginPath(); c.arc(0, -40 + i * 22, 22, 0, TAU); c.stroke();
      }
      c.beginPath(); c.moveTo(-40, 40); c.quadraticCurveTo(-90, 90, -110, 60); c.stroke();
      c.beginPath(); c.arc(0, -140, 46, 0, TAU); c.stroke();
      c.restore();
      c.fillStyle = A.bone;
      c.beginPath(); c.ellipse(0, -140, 44, 38, 0, 0, TAU); c.fill(); ink(c, A, 4);
      c.fillStyle = '#1a0a20';
      c.beginPath(); c.ellipse(-16, -146, 11, 12, 0, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(16, -146, 11, 12, 0, 0, TAU); c.fill();
      c.fillStyle = A.bone;
      for (let i = 0; i < 4; i++) c.fillRect(-24 + i * 14, -120, 7, 16);
      horns(c, o.h, -176, 34, 24, A, t);
    } else {
      const h = beastBody(c, t, A, { headX: 86, headY: -118, pt: 'scales' });
      c.save();
      /* 꼬리 */
      c.strokeStyle = A.edge; c.lineCap = 'round';
      c.lineWidth = 40;
      c.beginPath(); c.moveTo(-60, 70);
      c.quadraticCurveTo(-140, 90, -190 + Math.sin(t * 1.5) * 14, 30); c.stroke();
      c.strokeStyle = A.body2; c.lineWidth = 28; c.stroke();
      c.strokeStyle = A.body; c.lineWidth = 12; c.stroke();
      /* 등판 */
      if (form === 'trike') {
        c.fillStyle = A.bone;
        for (let i = 0; i < 3; i++) {
          c.beginPath();
          c.moveTo(-40 + i * 34, 0); c.lineTo(-24 + i * 34, -66 - (i === 1 ? 20 : 0)); c.lineTo(-8 + i * 34, 0);
          c.closePath(); c.fill();
        }
      } else {
        c.fillStyle = A.body2;
        for (let i = 0; i < 6; i++) {
          c.beginPath();
          c.moveTo(-60 + i * 26, 10); c.lineTo(-48 + i * 26, -46 - (i % 3) * 16); c.lineTo(-36 + i * 26, 10);
          c.closePath(); c.fill();
        }
      }
      c.restore();
      c.save(); c.translate(h.headX, h.headY);
      mouth(c, o.mo || 'teeth', 26, 30, A, t);
      eyes(c, [[-18, -8, 14, 12, o.es], [18, -8, 14, 12, o.es]], A, blink, o.es);
      horns(c, o.h, -44, 34, 30, A, t);
      c.restore();
    }
    sandMark(c, o, t, A, 170, 210);
  }
};

/* 모래 종족이 아니어도 일부 괴물에게 붙는 잔재 연출 */
function sandMark(c, o, t, A, w, h) {
  if (o.pt === 'sand') sandGrains(c, t, A, 24, w * 0.7, 0.4);
}

/* ---------------------------------------------------------------- 도감 */
const DEF = {
  slime: { sz: 1 }, golem: {}, dragon: { w: 'bat' }, titan: {}, kraken: { tl: null },
  ghost: {}, robot: {}, sand: { form: 'giant' }, ice: { form: 'crystal' }, lava: { form: 'golem' },
  thunder: { form: 'cloud' }, plant: { form: 'treant' }, cosmic: {}, crystal: { form: 'gem' }, dino: { form: 'rex' }
};

function M(id, name, family, tint, opts) {
  return { id, name, family, tint, opts: opts || {} };
}

const MONSTERS = [
  /* 슬라임 7 */
  M('slime-1', '슬라임 킹', 'slime', 'violet', { c: 1, mo: 'grin' }),
  M('slime-2', '젤리 왕자', 'slime', 'mint', { c: 1, mo: 'teeth', sz: 0.94 }),
  M('slime-3', '독액 슬라임', 'slime', 'moss', { pt: 'spots', mo: 'fangs' }),
  M('slime-4', '청록 슬라임', 'slime', 'jade', { pt: 'stripes', e: 1 }),
  M('slime-5', '요정 젤리', 'slime', 'pearl', { w: 'energy', es: 'glow', sz: 0.9 }),
  M('slime-6', '거대 푸딩', 'slime', 'gold', { pt: 'spots', c: 1, sz: 1.12 }),
  M('slime-7', '그림자 슬라임', 'slime', 'shadow', { es: 'glow', mo: 'fangs' }),

  /* 골렘 7 */
  M('golem-1', '바위 골렘', 'golem', 'slate', { h: 'spike' }),
  M('golem-2', '화강암 거인', 'golem', 'stone', { h: 'straight', sz: 1.05 }),
  M('golem-3', '이끼 골렘', 'golem', 'moss', { pt: 'spots', h: 'triple' }),
  M('golem-4', '결정 골렘', 'golem', 'ice', { h: 'spike', es: 'glow', pt: 'rune' }),
  M('golem-5', '고대 수호석', 'golem', 'bone', { pt: 'rune', es: 'glow', c: 1 }),
  M('golem-6', '철갑 골렘', 'golem', 'steel', { h: 'straight', pt: 'glow' }),
  M('golem-7', '산맥 거인', 'golem', 'stone', { h: 'triple', sz: 1.16, c: 1 }),

  /* 드래곤 7 */
  M('dragon-1', '번개 드래곤', 'dragon', 'sapphire', { h: 'curved', tl: 'spike' }),
  M('dragon-2', '홍염 드래곤', 'dragon', 'magma', { h: 'curved', tl: 'whip', pt: 'glow' }),
  M('dragon-3', '성운 드래곤', 'dragon', 'cosmic', { w: 'energy', h: 'antler', pt: 'glow' }),
  M('dragon-4', '백은 드래곤', 'dragon', 'pearl', { w: 'feather', h: 'antler', tl: 'whip' }),
  M('dragon-5', '심해 드래곤', 'dragon', 'aqua', { h: 'straight', tl: 'whip', pt: 'scales' }),
  M('dragon-6', '황금 드래곤', 'dragon', 'gold', { w: 'feather', c: 1, tl: 'spike' }),
  M('dragon-7', '종말 드래곤', 'dragon', 'void', { w: 'energy', h: 'triple', es: 'glow', pt: 'glow' }),

  /* 타이탄 7 */
  M('titan-1', '화염 타이탄', 'titan', 'magma', { pt: 'glow', h: 'triple' }),
  M('titan-2', '빙하 타이탄', 'titan', 'ice', { h: 'spike', pt: 'glow', es: 'glow' }),
  M('titan-3', '폭풍 타이탄', 'titan', 'slate', { h: 'curved', pt: 'glow' }),
  M('titan-4', '대지 타이탄', 'titan', 'dune', { h: 'triple', sz: 1.1 }),
  M('titan-5', '황혼 타이탄', 'titan', 'plum', { h: 'curved', es: 'glow', acc: 'gem' }),
  M('titan-6', '강철 타이탄', 'titan', 'steel', { h: 'straight', pt: 'glow' }),
  M('titan-7', '태고 타이탄', 'titan', 'bone', { c: 1, h: 'triple', sz: 1.12 }),

  /* 크라켄 7 */
  M('kraken-1', '심연 크라켄', 'kraken', 'aqua', {}),
  M('kraken-2', '산호 크라켄', 'kraken', 'coral', { pt: 'spots', h: 'straight' }),
  M('kraken-3', '뇌전 크라켄', 'kraken', 'sapphire', { es: 'glow', h: 'curved' }),
  M('kraken-4', '잉크 크라켄', 'kraken', 'onyx', { pt: 'spots', mo: 'fangs' }),
  M('kraken-5', '유리 크라켄', 'kraken', 'pearl', { es: 'glow', h: 'spike' }),
  M('kraken-6', '아비스 크라켄', 'kraken', 'void', { es: 'glow', pt: 'spots', h: 'triple' }),
  M('kraken-7', '황제 크라켄', 'kraken', 'gold', { c: 1, h: 'curved', sz: 1.06 }),

  /* 유령 7 */
  M('ghost-1', '망령 기사', 'ghost', 'steel', { form: 'knight', h: 'straight', es: 'glow' }),
  M('ghost-2', '흰 수의 유령', 'ghost', 'pearl', { mo: 'roar' }),
  M('ghost-3', '저주 인형', 'ghost', 'crimson', { e: 3, mo: 'fangs', h: 'curved' }),
  M('ghost-4', '밤의 그림자', 'ghost', 'shadow', { es: 'glow', mo: 'roar' }),
  M('ghost-5', '촛불 망령', 'ghost', 'ember', { mo: 'fangs', acc: 'chain' }),
  M('ghost-6', '거울 유령', 'ghost', 'ice', { es: 'glow', h: 'spike' }),
  M('ghost-7', '사신', 'ghost', 'onyx', { h: 'curved', es: 'glow', acc: 'chain', c: 1 }),

  /* 로봇 7 */
  M('robot-1', '기계 골렘', 'robot', 'steel', {}),
  M('robot-2', '톱니 병사', 'robot', 'rust', { h: 'straight' }),
  M('robot-3', '광자 로봇', 'robot', 'aqua', { w: 'energy', es: 'glow' }),
  M('robot-4', '폐허 청소기', 'robot', 'moss', { pt: 'spots' }),
  M('robot-5', '자폭 드론', 'robot', 'crimson', { w: 'energy', es: 'glow', e: 1 }),
  M('robot-6', '강철 거북', 'robot', 'steel', { pt: 'scales', h: 'spike' }),
  M('robot-7', '제로 안드로이드', 'robot', 'pearl', { es: 'glow', c: 1 }),

  /* 모래 ★ 7 */
  M('sand-1', '모래 거인', 'sand', 'sand', { form: 'giant', es: 'glow', pt: 'sand' }),
  M('sand-2', '사막 모래킹', 'sand', 'dune', { form: 'giant', c: 1, acc: 'gem', pt: 'sand' }),
  M('sand-3', '모래 폭풍 정령', 'sand', 'sand', { form: 'spirit', es: 'glow', w: 'energy', tl: 'whip' }),
  M('sand-4', '유리 모래 골렘', 'sand', 'pearl', { form: 'giant', es: 'glow', pt: 'glow' }),
  M('sand-5', '황금 사구 수호자', 'sand', 'gold', { form: 'giant', h: 'spike', c: 1 }),
  M('sand-6', '미라 모래왕', 'sand', 'bone', { form: 'mummy', c: 1, mo: 'teeth' }),
  M('sand-7', '모래 벌레', 'sand', 'dune', { form: 'worm', e: 3, mo: 'fangs' }),

  /* 얼음 7 */
  M('ice-1', '빙결 정령', 'ice', 'ice', { form: 'crystal', es: 'glow' }),
  M('ice-2', '서리 늑대', 'ice', 'pearl', { form: 'beast', h: 'antler' }),
  M('ice-3', '빙하 거인', 'ice', 'ice', { form: 'giant', h: 'spike', sz: 1.08 }),
  M('ice-4', '눈보라 여왕', 'ice', 'pearl', { form: 'giant', c: 1, es: 'glow', w: 'insect' }),
  M('ice-5', '얼음 기둥', 'ice', 'aqua', { form: 'pillar', h: 'spike' }),
  M('ice-6', '만년설 수호자', 'ice', 'ice', { form: 'giant', h: 'triple', pt: 'glow' }),
  M('ice-7', '극광 정령', 'ice', 'mint', { form: 'crystal', es: 'glow', w: 'energy' }),

  /* 용암 7 */
  M('lava-1', '용암 정령', 'lava', 'magma', { form: 'golem', h: 'curved' }),
  M('lava-2', '화산 골렘', 'lava', 'ember', { form: 'golem', h: 'triple', sz: 1.06 }),
  M('lava-3', '흑요석 마왕', 'lava', 'void', { form: 'demon', c: 1, h: 'curved' }),
  M('lava-4', '마그마 슬라임', 'lava', 'magma', { form: 'golem', pt: 'spots', mo: 'fangs' }),
  M('lava-5', '재의 군주', 'lava', 'onyx', { form: 'demon', h: 'triple', es: 'glow' }),
  M('lava-6', '불꽃 뱀', 'lava', 'ember', { form: 'serpent', mo: 'fangs' }),
  M('lava-7', '지옥불 악마', 'lava', 'crimson', { form: 'demon', w: 'bat', h: 'curved', c: 1 }),

  /* 번개 7 */
  M('thunder-1', '뇌우 정령', 'thunder', 'sapphire', { form: 'cloud', es: 'glow' }),
  M('thunder-2', '번개 늑대', 'thunder', 'steel', { form: 'wolf', h: 'straight' }),
  M('thunder-3', '폭풍 매', 'thunder', 'sapphire', { form: 'bird', w: 'energy', mo: 'beak' }),
  M('thunder-4', '천둥 북', 'thunder', 'crimson', { form: 'drum', es: 'glow' }),
  M('thunder-5', '구름 거인', 'thunder', 'slate', { form: 'cloud', h: 'triple', sz: 1.1 }),
  M('thunder-6', '전류 해파리', 'thunder', 'aqua', { form: 'jelly', es: 'glow' }),
  M('thunder-7', '뇌룡', 'thunder', 'sapphire', { form: 'wolf', w: 'energy', h: 'antler', pt: 'glow' }),

  /* 식물 7 */
  M('plant-1', '고목 정령', 'plant', 'forest', { form: 'treant', h: 'antler' }),
  M('plant-2', '가시 덩굴 괴물', 'plant', 'moss', { form: 'treant', pt: 'spots', mo: 'fangs' }),
  M('plant-3', '거대 버섯', 'plant', 'coral', { form: 'mushroom' }),
  M('plant-4', '꽃가루 여왕', 'plant', 'plum', { form: 'flower', c: 1 }),
  M('plant-5', '식인 화초', 'plant', 'forest', { form: 'flower', mo: 'fangs', pt: 'spots' }),
  M('plant-6', '이끼 거인', 'plant', 'moss', { form: 'treant', sz: 1.1, h: 'triple' }),
  M('plant-7', '씨앗 수호자', 'plant', 'gold', { form: 'mushroom', c: 1, es: 'glow' }),

  /* 우주 7 */
  M('cosmic-1', '성운 응어리', 'cosmic', 'cosmic', { es: 'glow' }),
  M('cosmic-2', '혜성 기사', 'cosmic', 'pearl', { h: 'straight', w: 'energy' }),
  M('cosmic-3', '은하 고래', 'cosmic', 'sapphire', { form: 'whale', es: 'glow', sz: 1.1 }),
  M('cosmic-4', '별의 눈', 'cosmic', 'void', { e: 1, es: 'glow', sz: 1.14 }),
  M('cosmic-5', '소행성 골렘', 'cosmic', 'stone', { h: 'spike', pt: 'spots' }),
  M('cosmic-6', '블랙홀 아기', 'cosmic', 'void', { es: 'glow', h: 'curved', acc: 'gem' }),
  M('cosmic-7', '외계 황제', 'cosmic', 'mint', { c: 1, e: 3, es: 'glow' }),

  /* 보석 7 */
  M('crystal-1', '수정 골렘', 'crystal', 'ice', { form: 'gem', h: 'spike' }),
  M('crystal-2', '자수정 마녀', 'crystal', 'plum', { form: 'gem', c: 1, es: 'glow' }),
  M('crystal-3', '다이아 거인', 'crystal', 'pearl', { form: 'gem', sz: 1.1, h: 'straight' }),
  M('crystal-4', '보석 박쥐', 'crystal', 'nebula', { form: 'beast', w: 'bat', h: 'straight' }),
  M('crystal-5', '루비 드래곤', 'crystal', 'crimson', { form: 'beast', w: 'bat', h: 'curved', pt: 'scales' }),
  M('crystal-6', '유리 정령', 'crystal', 'aqua', { form: 'gem', es: 'glow', w: 'energy' }),
  M('crystal-7', '광맥 수호자', 'crystal', 'gold', { form: 'gem', c: 1, h: 'triple' }),

  /* 공룡 7 */
  M('dino-1', '티라노 사우루스', 'dino', 'forest', { form: 'rex', mo: 'teeth' }),
  M('dino-2', '삼각룡', 'dino', 'moss', { form: 'trike', h: 'triple', mo: 'teeth' }),
  M('dino-3', '익룡', 'dino', 'dune', { form: 'rex', w: 'bat', mo: 'beak' }),
  M('dino-4', '아노말로카리스', 'dino', 'aqua', { form: 'rex', e: 3, pt: 'scales' }),
  M('dino-5', '공룡 알', 'dino', 'pearl', { form: 'egg', pt: 'spots' }),
  M('dino-6', '골격 공룡', 'dino', 'bone', { form: 'skeleton', es: 'glow' }),
  M('dino-7', '거대 랩터', 'dino', 'crimson', { form: 'rex', h: 'spike', mo: 'fangs', sz: 1.08 })
];

/* 우주 고래 전용 보정 */
const baseCosmic = F.cosmic.draw;
F.cosmic.draw = function (c, t, m, A) {
  if (m.o.form === 'whale') {
    const float = Math.sin(t * 1.2) * 12;
    c.save(); c.translate(0, float);
    aura(c, t, A, 215, 14, 0.8);
    c.strokeStyle = A.edge; c.lineWidth = 7;
    c.beginPath(); c.ellipse(0, 0, 150, 86, -0.06, 0, TAU);
    c.fillStyle = grad(c, -90, 90, A.body, A.body2); c.fill(); c.stroke();
    c.fillStyle = A.body2; c.strokeStyle = A.edge;
    c.beginPath();
    c.moveTo(-130, 0); c.quadraticCurveTo(-210, -60, -230, 0);
    c.quadraticCurveTo(-200, 40, -130, 20); c.closePath(); c.fill(); c.stroke();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 40; i++) {
      const a = i * 2.399, d = ((i * 37) % 100) / 100;
      c.globalAlpha = 0.4 + Math.abs(Math.sin(t * 2 + i)) * 0.6;
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(Math.cos(a) * 130 * d, Math.sin(a) * 70 * d, 1 + (i % 3), 0, TAU); c.fill();
    }
    c.restore();
    /* 배 */
    c.strokeStyle = rgba(A.glow, 0.5); c.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      c.beginPath(); c.arc(-50 + i * 40, 60, 30, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    }
    eyes(c, [[-70, -20, 16, 13, 'glow'], [-40, -30, 12, 10, 'glow']], A, blinkOf(t, m), 'glow');
    mouth(c, 'none', 0, 0, A, t);
    if (m.o.c) crown(c, -60, -70, 80, 34, A);
    c.restore();
    return;
  }
  return baseCosmic.call(F.cosmic, c, t, m, A);
};

/* ---------------------------------------------------------------- API */
function artOf(m) {
  const fam = F[m.family] || F.slime;
  const o = Object.assign({}, DEF[m.family] || {}, m.opts || {});
  return { fam, o, A: palOf(m) };
}

function draw(c, t, m) {
  const { fam, o, A } = artOf(m);
  const mm = { o, A, ph: (m.id.charCodeAt(m.id.length - 1) || 0) * 0.37 };
  c.save();
  fam.draw(c, t, mm, A);
  c.restore();
}

return {
  MONSTERS, TINTS, BACKDROPS, FAMILY_LABEL, DEF,
  palOf, draw, artOf,
  count: MONSTERS.length,
  families() { return Object.keys(F); }
};
})();
