/* =========================================================================
   world.js — 배경 테마 12종 + 괴물 공격 모션 오버레이
   - 괴물이 바뀔 때마다 배경(하늘·지형·공기)이 눈에 띄게 달라진다.
   - 괴물이 주먹을 뻗고, 무기(발톱·몽둥이)를 휘두르고, 땅을 내리친다.
   ========================================================================= */
window.MMWWorld = (() => {
'use strict';

const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeIn = (p) => p * p * p;
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

/* 결정적 난수 — 같은 괴물은 같은 배경을 갖는다 */
function h32(i) {
  const x = Math.sin(i * 127.1 + 3.7) * 43758.5453;
  return x - Math.floor(x);
}
function seedOf(id, stage) {
  let s = 7;
  const str = String(id) + '#' + stage;
  for (let i = 0; i < str.length; i++) s = (s * 31 + str.charCodeAt(i)) % 100003;
  return s;
}

function rgb(h) {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function hex(r, g, b) {
  const v = (1 << 24) | (Math.round(clamp(r, 0, 255)) << 16) | (Math.round(clamp(g, 0, 255)) << 8) | Math.round(clamp(b, 0, 255));
  return '#' + v.toString(16).slice(1);
}
function mix(a, b, k) {
  const A = rgb(a), B = rgb(b);
  return hex(lerp(A[0], B[0], k), lerp(A[1], B[1], k), lerp(A[2], B[2], k));
}
function rgba(h, a) {
  const [r, g, b] = rgb(h);
  return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
}
function dark(h, k) { return mix(h, '#05070f', k); }
function light(h, k) { return mix(h, '#ffffff', k); }

/* ---------------------------------------------------------------- 테마 */
const THEMES = {
  peaks: {
    label: '달빛 산맥',
    sky: ['#1a1b4e', '#33306e', '#0b0a22'], glow: '#8f9bff', ground: '#141034', mote: '#d8dcff',
    accent: '#9fb4ff',
    air: { n: 22, kind: 'drift', color: '#c8d4ff', size: [1, 2.6], speed: [0.01, 0.03] }
  },
  volcano: {
    label: '불타는 화산',
    sky: ['#330d05', '#6b210b', '#120301'], glow: '#ff6a1a', ground: '#2a0a05', mote: '#ffc07a',
    accent: '#ff7a2a',
    air: { n: 26, kind: 'rise', color: '#ffb066', size: [1.2, 3], speed: [0.05, 0.14] }
  },
  forest: {
    label: '안개 숲',
    sky: ['#06180f', '#134226', '#020a06'], glow: '#57e08a', ground: '#0a2012', mote: '#c8ffb8',
    accent: '#7cff9e',
    air: { n: 18, kind: 'fall', color: '#b6ff9e', size: [1.4, 3.2], speed: [0.03, 0.08] }
  },
  crystal: {
    label: '수정 동굴',
    sky: ['#1d0a30', '#3d1458', '#08010f'], glow: '#ff6ede', ground: '#1c0a2c', mote: '#ffd6f8',
    accent: '#ff8ae8',
    air: { n: 24, kind: 'rise', color: '#ffd0f8', size: [1, 2.8], speed: [0.02, 0.07] }
  },
  ruins: {
    label: '고대 폐허',
    sky: ['#101828', '#26304a', '#05070d'], glow: '#7fa8ff', ground: '#121826', mote: '#cfd9f0',
    accent: '#a8c0ff',
    air: { n: 20, kind: 'drift', color: '#e0e6f6', size: [0.8, 2.2], speed: [0.01, 0.025] }
  },
  cosmos: {
    label: '별의 바다',
    sky: ['#0a0524', '#221060', '#02010a'], glow: '#9a7bff', ground: '#0a0426', mote: '#e0d4ff',
    accent: '#b9a8ff',
    air: { n: 30, kind: 'twinkle', color: '#ffffff', size: [0.8, 2.4], speed: [0.4, 1.4] }
  },
  storm: {
    label: '폭풍 평원',
    sky: ['#070f28', '#1b2a56', '#02040e'], glow: '#7fb8ff', ground: '#080d1c', mote: '#cfe4ff',
    accent: '#8fd0ff',
    air: { n: 34, kind: 'rain', color: '#bcd8ff', size: [1, 2], speed: [0.14, 0.26] }
  },
  dunes: {
    label: '모래 사구',
    sky: ['#331a06', '#7a4416', '#140802'], glow: '#ffc46a', ground: '#3a2008', mote: '#ffe0a8',
    accent: '#ffd27a',
    air: { n: 28, kind: 'sand', color: '#ffe0a8', size: [1, 3], speed: [0.08, 0.2] }
  },
  abyss: {
    label: '심해 동굴',
    sky: ['#041e2a', '#0b3a4a', '#01070b'], glow: '#31e0c0', ground: '#03141a', mote: '#7ff5df',
    accent: '#4ff0d0',
    air: { n: 20, kind: 'bubble', color: '#b8fff2', size: [1.4, 4], speed: [0.03, 0.08] }
  },
  icefield: {
    label: '빙하 벌판',
    sky: ['#04223a', '#0d5570', '#01080f'], glow: '#5fe4ff', ground: '#04202e', mote: '#d8fbff',
    accent: '#9fefff',
    air: { n: 30, kind: 'snow', color: '#ffffff', size: [1.2, 3], speed: [0.03, 0.07] }
  },
  city: {
    label: '강철 도시',
    sky: ['#08131f', '#123448', '#01060b'], glow: '#3fd6ff', ground: '#08141c', mote: '#a8ecff',
    accent: '#4fe0ff',
    air: { n: 18, kind: 'rise', color: '#9fe8ff', size: [1, 2.2], speed: [0.02, 0.06] }
  },
  spires: {
    label: '검은 뾰족바위',
    sky: ['#0b0a18', '#241f3c', '#030208'], glow: '#a68bff', ground: '#0a0814', mote: '#c8b8ff',
    accent: '#b090ff',
    air: { n: 20, kind: 'rise', color: '#c08bff', size: [1, 2.6], speed: [0.02, 0.06] }
  }
};

/* 종족 → 어울리는 테마 후보 */
const FAMILY_THEMES = {
  slime: ['peaks', 'forest', 'abyss', 'cosmos', 'crystal'],
  golem: ['ruins', 'peaks', 'volcano', 'spires'],
  dragon: ['volcano', 'peaks', 'storm', 'spires'],
  titan: ['volcano', 'ruins', 'storm', 'spires'],
  kraken: ['abyss', 'icefield', 'storm'],
  ghost: ['ruins', 'cosmos', 'spires', 'crystal'],
  robot: ['city', 'storm', 'ruins'],
  sand: ['dunes', 'ruins', 'volcano', 'peaks'],
  ice: ['icefield', 'peaks', 'cosmos', 'crystal'],
  lava: ['volcano', 'ruins', 'spires'],
  thunder: ['storm', 'city', 'peaks'],
  plant: ['forest', 'ruins', 'crystal'],
  cosmic: ['cosmos', 'peaks', 'storm', 'crystal'],
  crystal: ['crystal', 'cosmos', 'icefield'],
  dino: ['forest', 'dunes', 'volcano', 'peaks']
};

function themeFor(def, stage, prev) {
  const pool = FAMILY_THEMES[def && def.family] || Object.keys(THEMES);
  const s = seedOf(def && def.id, stage || 1);
  const usable = pool.length > 1 ? pool.filter((k) => k !== prev) : pool;
  const i = Math.floor(h32(s) * usable.length) % usable.length;
  return usable[i] || pool[0];
}

/* ---------------------------------------------------------------- 지형 */
const DECOR = {
  peaks(c, W, H, P, r) {
    const base = H * 0.855;
    for (let L = 0; L < 3; L++) {
      const col = mix(P.ground, L === 2 ? '#ffffff' : '#000000', L === 2 ? 0.05 : 0.02 + L * 0.05);
      c.save();
      c.globalAlpha = 0.45 + L * 0.22;
      c.fillStyle = col;
      const n = 5 + L;
      for (let i = 0; i < n; i++) {
        const cx = (i + 0.3 + r() * 0.4) * (W / n);
        const w = (W / n) * (1.1 + r() * 0.5);
        const hh = H * (0.14 + r() * 0.12 + L * 0.05);
        c.beginPath();
        c.moveTo(cx - w / 2, base);
        c.lineTo(cx, base - hh);
        c.lineTo(cx + w / 2, base);
        c.closePath();
        c.fill();
        if (L > 0) {
          c.fillStyle = rgba(light(P.mote, 0.35), 0.5);
          c.beginPath();
          c.moveTo(cx, base - hh);
          c.lineTo(cx - hh * 0.16, base - hh * 0.72);
          c.lineTo(cx + hh * 0.16, base - hh * 0.72);
          c.closePath();
          c.fill();
          c.fillStyle = col;
        }
      }
      c.restore();
    }
    /* 달 */
    c.save();
    c.globalCompositeOperation = 'lighter';
    const mx = W * 0.82, my = H * 0.15, mr = H * 0.05;
    const g = c.createRadialGradient(mx, my, 2, mx, my, mr * 3.4);
    g.addColorStop(0, rgba(P.mote, 0.55));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(mx, my, mr * 3.4, 0, TAU); c.fill();
    c.fillStyle = light(P.mote, 0.5);
    c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
    c.restore();
  },

  volcano(c, W, H, P) {
    const base = H * 0.87;
    /* 원경 산맥 */
    c.save();
    c.globalAlpha = 0.5;
    c.fillStyle = dark(P.ground, 0.25);
    c.beginPath();
    c.moveTo(-10, base);
    for (let i = 0; i <= 6; i++) c.lineTo((i / 6) * W, base - H * (0.12 + 0.06 * Math.sin(i * 2.1)));
    c.lineTo(W + 10, base); c.closePath(); c.fill();
    c.restore();
    /* 화산 */
    const cx = W * 0.5, top = H * 0.4, halfW = W * 0.44;
    c.save();
    const gg = c.createLinearGradient(0, top, 0, base);
    gg.addColorStop(0, dark(P.ground, 0.1));
    gg.addColorStop(1, dark(P.ground, 0.45));
    c.fillStyle = gg;
    c.beginPath();
    c.moveTo(cx - halfW, base);
    c.lineTo(cx - halfW * 0.22, top);
    c.lineTo(cx + halfW * 0.22, top);
    c.lineTo(cx + halfW, base);
    c.closePath(); c.fill();
    /* 분화구 불빛 */
    c.globalCompositeOperation = 'lighter';
    const cg = c.createRadialGradient(cx, top, 2, cx, top, W * 0.3);
    cg.addColorStop(0, rgba(P.glow, 0.8));
    cg.addColorStop(0.35, rgba(P.glow, 0.26));
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = cg;
    c.beginPath(); c.arc(cx, top, W * 0.3, 0, TAU); c.fill();
    /* 용암 줄기 */
    c.strokeStyle = rgba(P.glow, 0.55);
    c.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const x0 = cx + (h32(i + 3) - 0.5) * halfW * 0.5;
      c.lineWidth = 2 + h32(i + 9) * 3;
      c.beginPath();
      c.moveTo(x0, top + 6);
      c.quadraticCurveTo(x0 + (h32(i) - 0.5) * 60, top + (base - top) * 0.5, x0 + (h32(i + 5) - 0.5) * 120, base - 4);
      c.stroke();
    }
    c.restore();
  },

  forest(c, W, H, P, r) {
    const base = H * 0.87;
    for (let L = 0; L < 3; L++) {
      c.save();
      c.globalAlpha = 0.4 + L * 0.2;
      const trunk = dark(P.ground, 0.05 + L * 0.1);
      const leaf = mix(P.ground, P.accent, 0.18 + L * 0.1);
      const n = 7 + L * 3;
      for (let i = 0; i < n; i++) {
        const x = (i + r() * 0.8) * (W / n);
        const th = H * (0.22 + r() * 0.16 + L * 0.06);
        c.fillStyle = trunk;
        c.fillRect(x - 4 - L, base - th, 8 + L * 3, th);
        c.fillStyle = leaf;
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.ellipse(x, base - th - 10 - k * th * 0.18, th * (0.3 - k * 0.05), th * 0.16, 0, 0, TAU);
          c.fill();
        }
      }
      c.restore();
    }
    /* 안개 */
    c.save();
    const fg = c.createLinearGradient(0, H * 0.55, 0, H);
    fg.addColorStop(0, rgba(P.mote, 0));
    fg.addColorStop(1, rgba(P.mote, 0.14));
    c.fillStyle = fg;
    c.fillRect(0, H * 0.55, W, H * 0.45);
    c.restore();
  },

  crystal(c, W, H, P, r) {
    const base = H * 0.86;
    c.save();
    c.globalAlpha = 0.55;
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.3 + r() * 0.5) * (W / 9);
      const hh = H * (0.16 + r() * 0.22);
      const w = hh * (0.16 + r() * 0.1);
      c.fillStyle = rgba(mix(P.ground, P.accent, 0.3 + r() * 0.2), 0.85);
      c.beginPath();
      c.moveTo(x, base - hh);
      c.lineTo(x + w, base - hh * 0.35);
      c.lineTo(x + w * 0.55, base);
      c.lineTo(x - w * 0.55, base);
      c.lineTo(x - w, base - hh * 0.35);
      c.closePath(); c.fill();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.18;
      c.fillStyle = P.glow;
      c.fill();
      c.globalAlpha = 0.55;
      c.globalCompositeOperation = 'source-over';
    }
    /* 큰 수정 */
    c.globalAlpha = 0.3;
    c.fillStyle = rgba(P.glow, 0.5);
    c.beginPath();
    c.moveTo(W * 0.5, H * 0.05);
    c.lineTo(W * 0.62, H * 0.2);
    c.lineTo(W * 0.5, H * 0.32);
    c.lineTo(W * 0.38, H * 0.2);
    c.closePath(); c.fill();
    c.restore();
  },

  ruins(c, W, H, P, r) {
    const base = H * 0.87;
    c.save();
    c.globalAlpha = 0.6;
    for (let i = 0; i < 6; i++) {
      const x = (i + 0.8) * (W / 6.4);
      const hh = H * (0.2 + r() * 0.22);
      const w = W * 0.035;
      c.fillStyle = dark(P.ground, 0.1);
      c.fillRect(x - w / 2, base - hh, w, hh);
      c.fillStyle = rgba(P.mote, 0.16);
      c.fillRect(x - w / 2, base - hh, w * 0.3, hh);
      /* 부러진 머리 */
      if (h32(i + 21) > 0.45) {
        c.fillStyle = dark(P.ground, 0.05);
        c.fillRect(x - w * 0.9, base - hh - 14, w * 1.8, 14);
      }
    }
    /* 아치 */
    c.strokeStyle = rgba(dark(P.ground, 0.08), 0.9);
    c.lineWidth = W * 0.05;
    c.beginPath();
    c.arc(W * 0.5, base, W * 0.2, Math.PI, TAU);
    c.stroke();
    c.restore();
  },

  cosmos(c, W, H, P, r) {
    /* 행성 */
    const px = W * 0.76, py = H * 0.2, pr = Math.min(H * 0.1, W * 0.11);
    c.save();
    const pg = c.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.15, px, py, pr);
    pg.addColorStop(0, light(P.accent, 0.5));
    pg.addColorStop(0.6, P.accent);
    pg.addColorStop(1, dark(P.glow, 0.5));
    c.fillStyle = pg;
    c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.6;
    c.strokeStyle = rgba(P.mote, 0.8);
    c.lineWidth = Math.max(2, pr * 0.1);
    c.beginPath(); c.ellipse(px, py, pr * 1.85, pr * 0.42, -0.42, 0, TAU); c.stroke();
    /* 성운 */
    for (let i = 0; i < 3; i++) {
      const nx = W * (0.18 + i * 0.22), ny = H * (0.18 + h32(i) * 0.3);
      const ng = c.createRadialGradient(nx, ny, 4, nx, ny, W * 0.26);
      ng.addColorStop(0, rgba(mix(P.glow, P.accent, i / 3), 0.3));
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ng;
      c.beginPath(); c.arc(nx, ny, W * 0.26, 0, TAU); c.fill();
    }
    c.restore();
  },

  storm(c, W, H, P, r) {
    c.save();
    /* 구름 띠 */
    for (let L = 0; L < 3; L++) {
      c.globalAlpha = 0.34 + L * 0.12;
      c.fillStyle = mix(P.ground, light(P.sky[1], 0.2), 0.4 + L * 0.1);
      const y = H * (0.16 + L * 0.08);
      for (let i = 0; i < 6; i++) {
        const x = (i + r() * 0.7) * (W / 5);
        c.beginPath();
        c.ellipse(x, y + Math.sin(i) * 12, W * 0.22, H * 0.045, 0, 0, TAU);
        c.fill();
      }
    }
    /* 번개 */
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.7;
    c.strokeStyle = rgba(P.accent, 0.9);
    c.lineWidth = 2.4;
    c.beginPath();
    let x = W * 0.3, y = H * 0.18;
    c.moveTo(x, y);
    for (let i = 0; i < 6; i++) {
      x += (h32(i) - 0.5) * 46;
      y += H * 0.045;
      c.lineTo(x, y);
    }
    c.stroke();
    c.restore();
  },

  dunes(c, W, H, P) {
    const base = H * 0.86;
    c.save();
    /* 해 */
    c.globalCompositeOperation = 'lighter';
    const sx = W * 0.24, sy = H * 0.2, sr = H * 0.09;
    const sg = c.createRadialGradient(sx, sy, 2, sx, sy, sr * 3);
    sg.addColorStop(0, rgba(P.accent, 0.55));
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.beginPath(); c.arc(sx, sy, sr * 3, 0, TAU); c.fill();
    c.fillStyle = light(P.accent, 0.4);
    c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill();
    c.restore();
    /* 사구 3겹 */
    for (let L = 0; L < 3; L++) {
      c.save();
      c.globalAlpha = 0.5 + L * 0.2;
      c.fillStyle = mix(P.ground, P.accent, 0.36 - L * 0.12);
      c.beginPath();
      c.moveTo(-10, H);
      for (let x = 0; x <= W; x += 12) {
        const y = base - (L * H * 0.045) - Math.sin(x * 0.006 + L * 1.7) * H * 0.045 - Math.sin(x * 0.013 + L) * H * 0.015;
        c.lineTo(x, y);
      }
      c.lineTo(W + 10, H); c.closePath(); c.fill();
      c.restore();
    }
  },

  abyss(c, W, H, P, r) {
    const base = H * 0.9;
    c.save();
    c.globalAlpha = 0.5;
    /* 촉수 실루엣 */
    for (let i = 0; i < 5; i++) {
      const x = (i + 0.5) * (W / 5);
      c.strokeStyle = dark(P.ground, 0.15);
      c.lineWidth = 10 + r() * 14;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x, base);
      c.bezierCurveTo(x - 30, base - H * 0.1, x + 40, base - H * 0.2, x + (r() - 0.5) * 60, base - H * 0.33);
      c.stroke();
    }
    /* 산호 */
    c.globalAlpha = 0.45;
    c.strokeStyle = rgba(P.accent, 0.6);
    c.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const x = r() * W, y = base - r() * H * 0.06;
      c.beginPath();
      c.moveTo(x, base);
      c.lineTo(x, y - 24);
      c.moveTo(x, y - 10); c.lineTo(x - 12, y - 26);
      c.moveTo(x, y - 16); c.lineTo(x + 12, y - 30);
      c.stroke();
    }
    c.restore();
  },

  icefield(c, W, H, P, r) {
    const base = H * 0.87;
    for (let L = 0; L < 2; L++) {
      c.save();
      c.globalAlpha = 0.45 + L * 0.25;
      c.fillStyle = mix(P.ground, P.mote, 0.2 + L * 0.12);
      const n = 5 + L * 2;
      for (let i = 0; i < n; i++) {
        const x = (i + 0.4 + r() * 0.4) * (W / n);
        const hh = H * (0.1 + r() * 0.16);
        const w = hh * (0.9 + r() * 0.6);
        c.beginPath();
        c.moveTo(x - w, base);
        c.lineTo(x - w * 0.25, base - hh);
        c.lineTo(x, base - hh * 0.86);
        c.lineTo(x + w * 0.4, base - hh * 0.55);
        c.lineTo(x + w, base);
        c.closePath(); c.fill();
      }
      c.restore();
    }
    /* 얼음 반사 */
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.16;
    c.fillStyle = P.accent;
    c.fillRect(0, base, W, H - base);
    c.restore();
  },

  city(c, W, H, P, r) {
    const base = H * 0.87;
    c.save();
    for (let L = 0; L < 2; L++) {
      const n = 8 + L * 3;
      for (let i = 0; i < n; i++) {
        const x = i * (W / n) + (L ? W / n / 2 : 0);
        const w = (W / n) * 0.72;
        const hh = H * (0.1 + r() * 0.26 + (L ? 0.04 : 0));
        c.globalAlpha = 0.55 + L * 0.2;
        c.fillStyle = L ? dark(P.ground, 0.02) : dark(P.ground, 0.2);
        c.fillRect(x, base - hh, w, hh);
        /* 창문 불빛 */
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = rgba(P.accent, 0.5);
        for (let wy = base - hh + 8; wy < base - 6; wy += 12) {
          for (let wx = x + 4; wx < x + w - 6; wx += 10) {
            if (h32((wx + wy + i) * 0.37) > 0.55) c.fillRect(wx, wy, 3, 5);
          }
        }
        c.globalCompositeOperation = 'source-over';
        /* 안테나 */
        if (h32(i + 31) > 0.7) {
          c.strokeStyle = rgba(P.accent, 0.6);
          c.lineWidth = 2;
          c.beginPath(); c.moveTo(x + w / 2, base - hh); c.lineTo(x + w / 2, base - hh - 18); c.stroke();
        }
      }
    }
    c.restore();
  },

  spires(c, W, H, P, r) {
    const base = H * 0.88;
    c.save();
    for (let L = 0; L < 3; L++) {
      c.globalAlpha = 0.4 + L * 0.2;
      c.fillStyle = dark(P.ground, 0.2 - L * 0.08);
      for (let i = 0; i < 8; i++) {
        const x = (i + 0.3 + r() * 0.5) * (W / 8);
        const hh = H * (0.14 + r() * 0.24);
        const w = hh * (0.1 + r() * 0.06);
        c.beginPath();
        c.moveTo(x, base - hh);
        c.lineTo(x + w, base);
        c.lineTo(x - w * 0.7, base);
        c.closePath(); c.fill();
      }
    }
    /* 균열 빛 */
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.3;
    c.strokeStyle = P.glow;
    c.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = W * (0.2 + i * 0.2);
      c.beginPath();
      c.moveTo(x, H * 0.99);
      c.lineTo(x + 14, H * 0.9);
      c.lineTo(x - 6, H * 0.84);
      c.stroke();
    }
    c.restore();
  }
};

/* 팔레트 합성 — 종족 색 × 테마 색 */
function paletteOf(famPal, themeKey) {
  const T = THEMES[themeKey] || THEMES.peaks;
  const f = famPal || T;
  return {
    key: themeKey,
    label: T.label,
    sky: [mix(f.sky[0], T.sky[0], 0.72), mix(f.sky[1], T.sky[1], 0.72), mix(f.sky[2], T.sky[2], 0.72)],
    glow: mix(f.glow, T.glow, 0.6),
    ground: mix(f.ground, T.ground, 0.7),
    mote: mix(f.mote, T.mote, 0.55),
    accent: T.accent,
    air: T.air
  };
}

/* ---------------------------------------------------------------- 기본 배경 */
function paintBase(c, env, famPal, themeKey, seed) {
  const P = paletteOf(famPal, themeKey);
  const W = env.W, H = env.H;
  let s = seed || 1;
  const r = () => h32(s++ * 1.37);

  c.setTransform(env.dpr || 1, 0, 0, env.dpr || 1, 0, 0);
  c.clearRect(0, 0, W, H);

  /* 하늘 */
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, P.sky[0]);
  g.addColorStop(0.6, P.sky[1]);
  g.addColorStop(1, P.sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);

  /* 중앙 발광 */
  const rg = c.createRadialGradient(W / 2, H * 0.46, 8, W / 2, H * 0.46, H * 0.85);
  rg.addColorStop(0, rgba(P.glow, 0.28));
  rg.addColorStop(0.45, rgba(P.glow, 0.09));
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = rg;
  c.fillRect(0, 0, W, H);

  /* 지형 */
  (DECOR[themeKey] || DECOR.peaks)(c, W, H, P, r);

  /* 바닥 */
  const gg = c.createLinearGradient(0, H * 0.82, 0, H);
  gg.addColorStop(0, 'rgba(0,0,0,0)');
  gg.addColorStop(1, dark(P.ground, 0.25));
  c.fillStyle = gg;
  c.fillRect(0, H * 0.82, W, H * 0.18);
}

/* ---------------------------------------------------------------- 공기 연출 */
function ambient(c, env, t, themeKey, power, q) {
  const T = THEMES[themeKey] || THEMES.peaks;
  const P = paletteOf(null, themeKey);
  const A = T.air;
  const W = env.W, H = env.H;
  const n = Math.round(A.n * (q === undefined ? 1 : q) * (1 + power * 0.6));
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const r1 = h32(i * 3.1), r2 = h32(i * 7.7 + 1), r3 = h32(i * 2.3 + 5);
    const size = lerp(A.size[0], A.size[1], r3);
    const sp = lerp(A.speed[0], A.speed[1], r2);
    let x = r1 * W, y = 0, a = 0.5;
    if (A.kind === 'fall' || A.kind === 'snow' || A.kind === 'rain') {
      const p = (t * sp + r2) % 1;
      y = p * H;
      x = (r1 * W + Math.sin(t * 0.6 + i) * 22) % W;
      a = (A.kind === 'rain' ? 0.55 : 0.8) * (1 - Math.abs(p - 0.5) * 0.6);
      if (A.kind === 'rain') {
        c.globalAlpha = a * 0.6;
        c.strokeStyle = P.mote;
        c.lineWidth = Math.max(1, size * 0.6);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, y + 14 + size * 4); c.stroke();
        continue;
      }
    } else if (A.kind === 'rise' || A.kind === 'bubble') {
      const p = (t * sp + r2) % 1;
      y = H * (1 - p);
      x = (r1 * W + Math.sin(t * 0.8 + i * 1.3) * 26) % W;
      a = 0.85 * (1 - p * 0.7);
      if (A.kind === 'bubble') {
        c.globalAlpha = a * 0.7;
        c.strokeStyle = P.mote;
        c.lineWidth = 1.2;
        c.beginPath(); c.arc(x, y, size, 0, TAU); c.stroke();
        continue;
      }
    } else if (A.kind === 'sand') {
      const p = (t * sp + r2) % 1;
      x = (r1 * W + t * 40 * (0.4 + r3)) % W;
      y = H * (0.55 + 0.45 * r1) + Math.sin(t * 2 + i) * 8;
      a = 0.5 * (1 - Math.abs(p - 0.5));
    } else if (A.kind === 'twinkle') {
      x = r1 * W; y = r2 * H * 0.9;
      a = (0.3 + Math.abs(Math.sin(t * sp + i)) * 0.7) * (0.5 + power * 0.5);
    } else {
      const p = (t * sp + r2) % 1;
      x = (r1 * W + Math.sin(t * 0.4 + i) * 18) % W;
      y = H * (0.25 + r2 * 0.6) + Math.sin(t * 0.9 + i) * 14;
      a = 0.35 * (0.6 + 0.4 * Math.sin(t * 2 + i));
    }
    c.globalAlpha = clamp(a) * 0.85;
    c.fillStyle = A.kind === 'twinkle' && i % 7 === 0 ? P.accent : A.color;
    if (A.kind === 'snow' || A.kind === 'fall') {
      c.beginPath(); c.arc(x, y, size * 0.8, 0, TAU); c.fill();
    } else {
      c.beginPath(); c.arc(x, y, size * 0.7, 0, TAU); c.fill();
    }
  }
  c.restore();
}

/* ---------------------------------------------------------------- 괴물 공격 모션 */
/* 좌표계: 0,0 = 괴물 몸통 중심, 머리끝 -250, 발끝 +210 */

function fadeK(ph, k) {
  /* 0 → 1 → 0 */
  if (ph === 'windup') return easeOut(k);
  if (ph === 'strike') return 1;
  return 1 - easeIn(k);
}

function drawArm(c, A, x0, y0, x1, y1, w) {
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = A.edge;
  c.lineWidth = w + 9;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = A.body2;
  c.lineWidth = w;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.strokeStyle = rgba(light(A.body, 0.3), 0.5);
  c.lineWidth = w * 0.3;
  c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
  c.restore();
}

function drawFist(c, A, x, y, r, rot) {
  c.save();
  c.translate(x, y);
  c.rotate(rot || 0);
  /* 손목 */
  c.fillStyle = A.body2;
  c.beginPath();
  c.ellipse(r * 0.9, r * 0.5, r * 0.85, r * 0.7, 0, 0, TAU);
  c.fill();
  /* 주먹 */
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.25);
  g.addColorStop(0, light(A.body, 0.25));
  g.addColorStop(0.65, A.body);
  g.addColorStop(1, A.body2);
  c.fillStyle = g;
  c.beginPath(); c.roundRect(-r * 0.85, -r * 0.8, r * 1.7, r * 1.6, r * 0.42); c.fill();
  c.strokeStyle = A.edge; c.lineWidth = Math.max(3, r * 0.11); c.stroke();
  /* 너클 */
  c.fillStyle = light(A.body, 0.12);
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.arc(-r * 0.55 + i * r * 0.38, -r * 0.62, r * 0.19, 0, TAU);
    c.fill();
  }
  /* 하이라이트 */
  c.globalAlpha = 0.35;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.ellipse(-r * 0.3, -r * 0.25, r * 0.3, r * 0.16, -0.4, 0, TAU); c.fill();
  c.restore();
}

function drawSlashBand(c, A, rot, reach, width, alpha, ox, oy) {
  c.save();
  c.translate(ox || 0, oy === undefined ? -30 : oy);
  c.rotate(rot);
  c.globalCompositeOperation = 'lighter';
  const g = c.createLinearGradient(0, -reach, 0, reach);
  g.addColorStop(0, rgba(A.glow, 0));
  g.addColorStop(0.45, rgba(A.glow, alpha * 0.55));
  g.addColorStop(0.55, 'rgba(255,255,255,' + alpha * 0.9 + ')');
  g.addColorStop(0.75, rgba(A.body, alpha * 0.5));
  g.addColorStop(1, rgba(A.glow, 0));
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(reach * 0.1, -reach);
  c.quadraticCurveTo(reach * 1.05, 0, reach * 0.1, reach);
  c.quadraticCurveTo(reach * 0.55, 0, reach * 0.1, -reach);
  c.closePath();
  c.fill();
  /* 앞쪽 날 */
  c.strokeStyle = 'rgba(255,255,255,' + alpha * 0.95 + ')';
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(reach * 0.1, -reach);
  c.quadraticCurveTo(reach * 1.05, 0, reach * 0.1, reach);
  c.stroke();
  c.restore();
}

function drawClaws(c, A, rot, reach, alpha, ox, oy) {
  c.save();
  c.translate(ox || 0, oy === undefined ? -30 : oy);
  c.rotate(rot);
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
  c.lineCap = 'round';
  for (let i = -1; i <= 1; i++) {
    c.lineWidth = 7 - Math.abs(i) * 2;
    c.beginPath();
    c.moveTo(reach * 0.15, i * reach * 0.5);
    c.quadraticCurveTo(reach * 0.75, i * reach * 0.55, reach * 0.95, i * reach * 0.3);
    c.stroke();
    c.strokeStyle = rgba(A.glow, alpha * 0.5);
    c.lineWidth = 14 - Math.abs(i) * 3;
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,' + alpha + ')';
  }
  c.restore();
}

function drawImpactBurst(c, A, x, y, r, k) {
  const a = 1 - k;
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.translate(x, y);
  c.globalAlpha = a * 0.9;
  const g = c.createRadialGradient(0, 0, 1, 0, 0, r * 1.15);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.34, rgba(A.glow, 0.55));
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, r * 1.15, 0, TAU); c.fill();
  /* 충격 광선 */
  c.strokeStyle = 'rgba(255,255,255,' + (a * 0.8) + ')';
  c.lineWidth = Math.max(1.5, r * 0.06);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * TAU + 0.2;
    const r1 = r * (0.45 + k * 1.3);
    c.beginPath();
    c.moveTo(Math.cos(ang) * r * 0.22, Math.sin(ang) * r * 0.22);
    c.lineTo(Math.cos(ang) * r1, Math.sin(ang) * r1);
    c.stroke();
  }
  /* 링 */
  c.strokeStyle = rgba(A.glow, a * 0.75);
  c.lineWidth = 5 * (1 - k) + 1;
  c.beginPath(); c.arc(0, 0, r * (0.6 + k * 1.6), 0, TAU); c.stroke();
  c.restore();
}

/**
 * 괴물의 공격 동작을 그린다.
 * @param {CanvasRenderingContext2D} c 괴물 버퍼(로컬 좌표)
 * @param {string} type punch | swing | slam | roar | taunt
 * @param {string} ph windup | strike | recover
 * @param {number} k 진행도 0~1
 * @param {object} A 괴물 팔레트
 * @param {number} t 시간
 */
function drawAttack(c, type, ph, k, A, t) {
  const kk = ph === 'windup' ? easeOut(k) : ph === 'strike' ? easeOut(k) : 1 - easeIn(k);
  const side = type === 'swing' ? -1 : 1;

  if (type === 'punch') {
    const reach = ph === 'windup' ? -0.28 * kk : kk;
    const fx = side * (120 - 78 * reach);
    const fy = 118 - 84 * reach;
    const r = 46 + 32 * reach;
    /* 팔 */
    drawArm(c, A, side * 158, 150, fx, fy, 36 + reach * 14);
    /* 잔상 */
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.45 * reach;
    for (let i = 1; i <= 3; i++) {
      drawFist(c, A, fx - side * i * 24 * reach, fy + i * 12 * reach, r * (1 - i * 0.14), 0);
    }
    c.restore();
    if (ph === 'strike') drawImpactBurst(c, A, fx + side * 6, fy - 22, r * 0.8, k);
    drawFist(c, A, fx, fy, r, -0.08 * side);
  } else if (type === 'swing') {
    const rot0 = -1.5, rot1 = 1.25;
    const rot = ph === 'windup' ? lerp(0.2, rot0, kk) : ph === 'strike' ? lerp(rot0, rot1, kk) : lerp(rot1, rot1 + 0.2, kk);
    const alpha = ph === 'recover' ? 1 - k : 1;
    /* 궤적 */
    drawSlashBand(c, A, rot, 250, 9, alpha * 0.8, 46, 34);
    drawClaws(c, A, rot + 0.1, 230, alpha * 0.7, 46, 34);
    if (ph === 'strike') {
      const px = 46 + Math.cos(rot - 0.4) * 210, py = 34 + Math.sin(rot - 0.4) * 210;
      drawImpactBurst(c, A, px, py, 40, k);
    }
    /* 몽둥이 — 손잡이에 손을 쥐여 준다 */
    c.save();
    c.translate(46, 34);
    c.rotate(rot);
    c.globalAlpha = 0.97;
    c.strokeStyle = A.body2;
    c.lineCap = 'round';
    c.lineWidth = 24;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(160, 0); c.stroke();
    c.strokeStyle = A.edge;
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(160, 0); c.stroke();
    /* 몽둥이 머리 */
    c.fillStyle = A.body;
    c.beginPath(); c.roundRect(146, -34, 92, 68, 20); c.fill();
    c.strokeStyle = A.edge; c.lineWidth = 5; c.stroke();
    c.fillStyle = rgba(A.glow, 0.55);
    for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(170 + i * 24, -6, 5, 0, TAU); c.fill(); }
    c.restore();
    /* 쥐고 있는 손 */
    drawArm(c, A, 120, 96, 46, 34, 30);
    drawFist(c, A, 40, 30, 26, -0.2);
  } else if (type === 'slam') {
    const drop = ph === 'windup' ? -1 + 0.0 * kk : kk;
    const y = ph === 'windup' ? -60 * kk : -60 + 210 * drop;
    const r = 46 + 10 * drop;
    drawArm(c, A, -70, 40, -64, y - r * 0.4, 36);
    drawArm(c, A, 70, 40, 64, y - r * 0.4, 36);
    drawFist(c, A, -64, y, r, 0.15);
    drawFist(c, A, 64, y, r, -0.15);
    if (ph === 'strike') {
      /* 땅 갈라짐 */
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = 'rgba(255,255,255,' + (1 - k) * 0.9 + ')';
      c.lineWidth = 6 * (1 - k) + 1;
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(i * 26, 200);
        c.lineTo(i * 46 + Math.sin(i) * 20, 250 + (1 - k) * 30);
        c.stroke();
      }
      drawImpactBurst(c, A, 0, 205, 70, k);
      c.restore();
    }
  } else if (type === 'roar') {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const a = ph === 'recover' ? 1 - k : kk;
    c.globalAlpha = a * 0.85;
    for (let i = 0; i < 3; i++) {
      const rr = 60 + i * 46 + (ph === 'strike' ? k * 90 : 0);
      c.strokeStyle = i === 0 ? 'rgba(255,255,255,' + a * 0.8 + ')' : rgba(A.glow, a * 0.5);
      c.lineWidth = 6 - i * 1.6;
      c.beginPath(); c.arc(0, -70, rr, 0, TAU); c.stroke();
    }
    /* 눈 빛 */
    c.globalAlpha = a;
    c.fillStyle = A.eye;
    c.beginPath(); c.ellipse(-40, -150, 34, 16, 0, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(40, -150, 34, 16, 0, 0, TAU); c.fill();
    c.restore();
  } else if (type === 'taunt') {
    /* 살짝 손 흔들기(도발) */
    const a = ph === 'recover' ? 1 - k : kk;
    c.save();
    c.globalAlpha = a;
    drawArm(c, A, 120, 90, 150 + Math.sin(t * 8) * 12, 20 - 40 * a, 28);
    drawFist(c, A, 150 + Math.sin(t * 8) * 12, 4 - 40 * a, 30, 0);
    c.restore();
  }
}

return {
  THEMES,
  themeFor,
  paletteOf,
  paintBase,
  ambient,
  drawAttack,
  label: (k) => (THEMES[k] || {}).label || ''
};
})();
