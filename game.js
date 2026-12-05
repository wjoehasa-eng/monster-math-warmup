/* =========================================================================
   거대 괴물 격파! 수학 워밍업
   - A(1~9) + B(1~5) 덧셈 45문제
   - Canvas 2D 괴물/이펙트, Web Audio 자체 합성, localStorage 기록
   ========================================================================= */
(() => {
'use strict';

/* ---------------- 자체 점검용 오류 수집 ---------------- */
window.__errors = window.__errors || [];
window.addEventListener('error', (e) => {
  window.__errors.push('error: ' + (e.message || (e.target && e.target.src) || 'unknown'));
});
window.addEventListener('unhandledrejection', (e) => {
  window.__errors.push('rejection: ' + String(e.reason));
});

/* ---------------- 상수 ---------------- */
const A_MIN = 1, A_MAX = 9, B_MIN = 1, B_MAX = 5;
const SAVE_KEY = 'mmw.save.v1';
const PAD_MIN = 0, PAD_MAX = 14;

const MODES = {
  add: { key: 'add', icon: '➕', short: '덧셈', label: '더하기' },
  sub: { key: 'sub', icon: '➖', short: '뺄셈', label: '빼기' },
  mix: { key: 'mix', icon: '⚡', short: '섞어', label: '섞어 풀기' }
};

const TIERS = [
  { key: 'basic',    name: '기본',   min: 1,  max: 2,   color: '#c9d6ee', dmg: 10 },
  { key: 'combo',    name: '연타',   min: 3,  max: 5,   color: '#7fd1ff', dmg: 13 },
  { key: 'element',  name: '속성',   min: 6,  max: 9,   color: '#8bffb0', dmg: 16 },
  { key: 'ultimate', name: '초필살', min: 10, max: 14,  color: '#ffcf5c', dmg: 21 },
  { key: 'legend',   name: '전설',   min: 15, max: 19,  color: '#ff9dea', dmg: 27 },
  { key: 'apex',     name: '궁극기', min: 20, max: 999, color: '#fff3a8', dmg: 35 }
];

const ELEMENTS = {
  sword:  { name: '검',     color: '#bfe9ff' },
  twin:   { name: '쌍검',   color: '#c9d6ff' },
  fist:   { name: '격투',   color: '#ffcf8a' },
  wind:   { name: '바람',   color: '#a8ffd8' },
  impact: { name: '충격',   color: '#ffd27f' },
  light:  { name: '빛',     color: '#fff2a8' },
  thunder:{ name: '번개',   color: '#bde3ff' },
  ice:    { name: '얼음',   color: '#a8f0ff' },
  fire:   { name: '불꽃',   color: '#ffb066' },
  earth:  { name: '대지',   color: '#d9b07a' },
  water:  { name: '물',     color: '#8fd4ff' },
  dark:   { name: '어둠',   color: '#c08bff' },
  legend: { name: '전설',   color: '#ffb3f0' },
  dragon: { name: '용',     color: '#ffd76e' },
  space:  { name: '우주',   color: '#b3a8ff' },
  holy:   { name: '성스러움',color: '#fff6c8' },
  time:   { name: '시공',   color: '#d8c8ff' }
};

/* ---------------- 36가지 기술 ---------------- */
const TECHNIQUES = [
  /* 기본 (콤보 1~2) */
  { id: 'b1', name: '짧은 참격', tier: 'basic', el: 'sword',
    fx: [{ k: 'slash', angle: -0.55, span: 1.5 }, { k: 'spark', n: 12, at: 50 }] },
  { id: 'b2', name: '십자 베기', tier: 'basic', el: 'twin',
    fx: [{ k: 'slash', angle: -0.8, span: 1.7 }, { k: 'slash', angle: 0.8, span: 1.7, at: 70 }] },
  { id: 'b3', name: '정면 찌르기', tier: 'basic', el: 'sword',
    fx: [{ k: 'thrust' }, { k: 'impactStar', at: 110, size: 0.9 }] },
  { id: 'b4', name: '주먹 강타', tier: 'basic', el: 'fist',
    fx: [{ k: 'impactStar', size: 1.15 }, { k: 'shockring', at: 60, r: 1.5 }] },

  /* 연타 (콤보 3~5) */
  { id: 'c1', name: '삼연속 참격', tier: 'combo', el: 'sword',
    fx: [{ k: 'slash', angle: -0.7, span: 1.6 }, { k: 'slash', angle: 0, at: 90 }, { k: 'slash', angle: 0.7, at: 180 }] },
  { id: 'c2', name: '폭풍 연격', tier: 'combo', el: 'fist',
    fx: [{ k: 'impactStar', size: 0.8 }, { k: 'impactStar', size: 0.9, ox: -40, oy: 20, at: 90 }, { k: 'impactStar', size: 0.9, ox: 40, oy: -20, at: 170 }, { k: 'spark', n: 22, at: 80 }] },
  { id: 'c3', name: '쌍검 난무', tier: 'combo', el: 'twin',
    fx: [{ k: 'slash', angle: -0.9, span: 1.9 }, { k: 'slash', angle: 0.9, span: 1.9, at: 80 }, { k: 'slash', angle: -0.2, span: 1.4, at: 160 }] },
  { id: 'c4', name: '질풍 돌진', tier: 'combo', el: 'wind',
    fx: [{ k: 'streaks' }, { k: 'slash', angle: -0.1, span: 1.2, at: 90 }, { k: 'spark', n: 16, at: 110 }] },
  { id: 'c5', name: '연쇄 충격파', tier: 'combo', el: 'impact',
    fx: [{ k: 'shockring', r: 1.2 }, { k: 'shockring', r: 1.7, at: 130 }, { k: 'shockring', r: 2.2, at: 260 }] },
  { id: 'c6', name: '별똥 연타', tier: 'combo', el: 'light',
    fx: [{ k: 'meteor', ox: 0 }, { k: 'meteor', ox: 60, at: 110 }, { k: 'meteor', ox: -60, at: 220 }] },

  /* 속성 (콤보 6~9) */
  { id: 'e1', name: '번개 일격', tier: 'element', el: 'thunder',
    fx: [{ k: 'bolt' }, { k: 'spark', n: 18, at: 90 }] },
  { id: 'e2', name: '얼음 창', tier: 'element', el: 'ice',
    fx: [{ k: 'shards', n: 5 }, { k: 'spark', n: 14, at: 120, color: '#dffaff' }] },
  { id: 'e3', name: '화염 폭발', tier: 'element', el: 'fire',
    fx: [{ k: 'flames', n: 11 }, { k: 'shockring', r: 1.4, at: 90, color: '#ffb066' }] },
  { id: 'e4', name: '대지 강타', tier: 'element', el: 'earth',
    fx: [{ k: 'rocks', n: 6 }, { k: 'quake', at: 60 }] },
  { id: 'e5', name: '회오리 참격', tier: 'element', el: 'wind',
    fx: [{ k: 'whirl' }, { k: 'slash', angle: -1.2, span: 2.2, at: 90 }] },
  { id: 'e6', name: '물의 파도', tier: 'element', el: 'water',
    fx: [{ k: 'wave' }, { k: 'spark', n: 18, at: 150, color: '#9fdcff' }] },
  { id: 'e7', name: '빛의 화살', tier: 'element', el: 'light',
    fx: [{ k: 'arrows', n: 9 }, { k: 'impactStar', size: 0.7, at: 100 }] },
  { id: 'e8', name: '그림자 찌르기', tier: 'element', el: 'dark',
    fx: [{ k: 'shadowSpikes', n: 7 }, { k: 'spark', n: 12, at: 100, color: '#c08bff' }] },

  /* 초필살 (콤보 10~14) */
  { id: 'u1', name: '낙뢰 폭풍', tier: 'ultimate', el: 'thunder',
    fx: [{ k: 'bolt' }, { k: 'bolt', ox: -80, at: 70 }, { k: 'bolt', ox: 80, at: 140 }, { k: 'bolt', ox: 30, at: 210 }, { k: 'flash', a: 0.35, at: 40, life: 260 }] },
  { id: 'u2', name: '빙결 대검', tier: 'ultimate', el: 'ice',
    fx: [{ k: 'giantSword' }, { k: 'shards', n: 7, at: 260 }, { k: 'spark', n: 24, at: 300, color: '#dffaff' }] },
  { id: 'u3', name: '메테오 스트라이크', tier: 'ultimate', el: 'fire',
    fx: [{ k: 'meteor' }, { k: 'meteor', ox: 70, at: 90 }, { k: 'meteor', ox: -70, at: 180 }, { k: 'flames', n: 8, at: 260 }] },
  { id: 'u4', name: '대지 진동', tier: 'ultimate', el: 'earth',
    fx: [{ k: 'quake' }, { k: 'rocks', n: 9, at: 60 }, { k: 'shockring', r: 2.2, at: 120, color: '#d9b07a' }] },
  { id: 'u5', name: '진공 참격', tier: 'ultimate', el: 'wind',
    fx: [{ k: 'vacuum' }, { k: 'slash', angle: 0, span: 2.4, at: 60 }, { k: 'spark', n: 20, at: 200 }] },
  { id: 'u6', name: '성광 난무', tier: 'ultimate', el: 'light',
    fx: [{ k: 'starBarrage', n: 18 }, { k: 'starBarrage', n: 12, at: 200 }] },
  { id: 'u7', name: '심연의 손아귀', tier: 'ultimate', el: 'dark',
    fx: [{ k: 'claw' }, { k: 'shadowSpikes', n: 9, at: 80 }, { k: 'flash', a: 0.25, at: 0, life: 240, color: '#c08bff' }] },
  { id: 'u8', name: '레이저 캐논', tier: 'ultimate', el: 'light',
    fx: [{ k: 'beam' }, { k: 'impactStar', size: 0.9, at: 120 }] },

  /* 전설 (콤보 15~19) */
  { id: 'l1', name: '무지개 슬래시', tier: 'legend', el: 'legend',
    fx: [{ k: 'rainbow' }, { k: 'spark', n: 26, at: 120 }] },
  { id: 'l2', name: '용의 일격', tier: 'legend', el: 'dragon',
    fx: [{ k: 'dragon' }, { k: 'flames', n: 8, at: 220 }, { k: 'shockring', r: 1.8, at: 240, color: '#ffd76e' }] },
  { id: 'l3', name: '천둥의 심판', tier: 'legend', el: 'thunder',
    fx: [{ k: 'bolt' }, { k: 'bolt', ox: -90, at: 60 }, { k: 'bolt', ox: 90, at: 120 }, { k: 'bolt', ox: -30, at: 180 }, { k: 'bolt', ox: 50, at: 240 }, { k: 'flash', a: 0.45, life: 300 }] },
  { id: 'l4', name: '혜성 강타', tier: 'legend', el: 'space',
    fx: [{ k: 'comet' }, { k: 'shockring', r: 2.4, at: 260 }, { k: 'spark', n: 30, at: 280 }] },
  { id: 'l5', name: '성검 소환', tier: 'legend', el: 'holy',
    fx: [{ k: 'swordRain', n: 8 }, { k: 'flash', a: 0.3, at: 220, life: 260, color: '#fff6c8' }] },
  { id: 'l6', name: '시간 균열', tier: 'legend', el: 'time',
    fx: [{ k: 'rift' }, { k: 'flash', a: 0.35, at: 120, life: 240 }, { k: 'spark', n: 20, at: 160, color: '#d8c8ff' }] },

  /* 궁극기 (콤보 20+) */
  { id: 'a1', name: '블랙홀 붕괴', tier: 'apex', el: 'space',
    fx: [{ k: 'blackHole' }, { k: 'shockring', r: 2.6, at: 620 }, { k: 'flash', a: 0.5, at: 620, life: 300 }] },
  { id: 'a2', name: '은하 폭격', tier: 'apex', el: 'space',
    fx: [{ k: 'galaxy' }, { k: 'meteor', ox: 90, at: 120 }, { k: 'meteor', ox: -90, at: 200 }, { k: 'meteor', ox: 0, at: 280 }, { k: 'flash', a: 0.3, at: 260, life: 260, color: '#b3a8ff' }] },
  { id: 'a3', name: '차원 가르기', tier: 'apex', el: 'time',
    fx: [{ k: 'dimension' }, { k: 'rift', at: 120 }, { k: 'flash', a: 0.6, at: 380, life: 320 }] },
  { id: 'a4', name: '태초의 빛', tier: 'apex', el: 'light',
    fx: [{ k: 'sunflare' }, { k: 'beam', at: 120 }, { k: 'flash', a: 0.55, at: 300, life: 340 }] }
];

/* ---------------- 유틸 ---------------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeIn = (p) => p * p * p;
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function rng(seed) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/* ---------------- 저장 ---------------- */
const Save = {
  data: { bestCombo: 0, kills: 0, unlocked: [], muted: false, mode: 'add' },
  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        const o = JSON.parse(raw);
        this.data.bestCombo = Number(o.bestCombo) || 0;
        this.data.kills = Number(o.kills) || 0;
        this.data.unlocked = Array.isArray(o.unlocked) ? o.unlocked.filter((x) => typeof x === 'string') : [];
        this.data.muted = !!o.muted;
        this.data.mode = MODES[o.mode] ? o.mode : 'add';
      }
    } catch (err) { /* 저장된 기록이 없거나 깨져도 게임은 그대로 시작 */ }
  },
  persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (err) { /* private mode */ }
  }
};

/* ---------------- 사운드 (Web Audio 합성) ---------------- */
const Sound = {
  ctx: null, master: null, noiseBuf: null, muted: false,
  init() {
    if (this.ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.55;
      this.master.connect(this.ctx.destination);
      const len = Math.floor(this.ctx.sampleRate * 1.0);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = buf;
      this.muted = !!Save.data.muted;
      this.applyMute();
      return true;
    } catch (err) { return false; }
  },
  applyMute() { if (this.master) this.master.gain.value = this.muted ? 0 : 0.55; },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); },
  now() { return this.ctx ? this.ctx.currentTime : 0; },
  tone(o) {
    if (!this.ctx || this.muted) return;
    const { type = 'sine', f0 = 440, f1 = null, dur = 0.15, vol = 0.18, when = 0, attack = 0.006 } = o;
    const t0 = this.now() + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.03);
  },
  noise(o) {
    if (!this.ctx || this.muted || !this.noiseBuf) return;
    const { dur = 0.2, vol = 0.15, f0 = 2000, f1 = 400, q = 1, type = 'bandpass', when = 0 } = o;
    const t0 = this.now() + when;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = type; flt.Q.value = q;
    flt.frequency.setValueAtTime(Math.max(40, f0), t0);
    flt.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t0 + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(t0); src.stop(t0 + dur + 0.05);
  },
  tech(tech) {
    if (!this.ctx || this.muted) return;
    const tierIdx = Math.max(0, TIERS.findIndex((t) => t.key === tech.tier));
    const el = tech.el;
    if (el === 'thunder') {
      this.noise({ dur: 0.22, vol: 0.22, f0: 5200, f1: 900, q: 0.8 });
      this.tone({ type: 'square', f0: 1400, f1: 90, dur: 0.2, vol: 0.09 });
    } else if (el === 'ice') {
      [1320, 1760, 2350].forEach((f, i) => this.tone({ type: 'sine', f0: f, f1: f * 0.98, dur: 0.28, vol: 0.09, when: i * 0.04 }));
      this.noise({ dur: 0.18, vol: 0.1, f0: 6000, f1: 3000, q: 2 });
    } else if (el === 'fire' || el === 'space') {
      this.tone({ type: 'sine', f0: 160, f1: 40, dur: 0.36, vol: 0.26 });
      this.noise({ dur: 0.34, vol: 0.2, f0: 900, f1: 120, q: 0.7, type: 'lowpass' });
    } else if (el === 'earth') {
      this.tone({ type: 'triangle', f0: 120, f1: 34, dur: 0.4, vol: 0.28 });
      this.noise({ dur: 0.3, vol: 0.18, f0: 320, f1: 80, q: 0.6, type: 'lowpass' });
    } else if (el === 'wind' || el === 'water') {
      this.noise({ dur: 0.4, vol: 0.2, f0: 600, f1: 4200, q: 0.9, type: 'bandpass' });
      this.tone({ type: 'sine', f0: 520, f1: 780, dur: 0.22, vol: 0.08 });
    } else if (el === 'dark') {
      this.tone({ type: 'sawtooth', f0: 90, f1: 210, dur: 0.34, vol: 0.14 });
      this.noise({ dur: 0.3, vol: 0.12, f0: 500, f1: 160, q: 1.2, type: 'lowpass' });
    } else if (el === 'light' || el === 'holy') {
      [880, 1320, 1760].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.26, vol: 0.08, when: i * 0.03 }));
    } else if (el === 'dragon') {
      this.tone({ type: 'sawtooth', f0: 300, f1: 60, dur: 0.4, vol: 0.18 });
      this.noise({ dur: 0.3, vol: 0.16, f0: 1600, f1: 300, q: 0.9 });
    } else if (el === 'time') {
      this.tone({ type: 'square', f0: 1800, f1: 200, dur: 0.3, vol: 0.07 });
      this.tone({ type: 'sine', f0: 220, f1: 660, dur: 0.4, vol: 0.1 });
    } else if (el === 'fist' || el === 'impact') {
      this.tone({ type: 'sine', f0: 220, f1: 60, dur: 0.16, vol: 0.24 });
      this.noise({ dur: 0.12, vol: 0.16, f0: 1400, f1: 300, q: 0.8 });
    } else { /* sword 계열 */
      this.noise({ dur: 0.16, vol: 0.18, f0: 4200, f1: 900, q: 1.4 });
      this.tone({ type: 'sawtooth', f0: 1200, f1: 380, dur: 0.12, vol: 0.07 });
    }
    // 콤보 등급이 오르면 위로 올라가는 화음
    const base = [392, 440, 494, 523, 587, 659][tierIdx];
    this.tone({ type: 'triangle', f0: base, dur: 0.22, vol: 0.07 + tierIdx * 0.012 });
    if (tierIdx >= 2) this.tone({ type: 'triangle', f0: base * 1.5, dur: 0.26, vol: 0.05, when: 0.04 });
    if (tierIdx >= 4) this.tone({ type: 'sine', f0: base * 2, dur: 0.3, vol: 0.05, when: 0.08 });
  },
  block() {
    this.tone({ type: 'triangle', f0: 240, f1: 120, dur: 0.18, vol: 0.2 });
    this.noise({ dur: 0.14, vol: 0.1, f0: 800, f1: 200, q: 1.2, type: 'lowpass' });
  },
  kill() {
    if (!this.ctx || this.muted) return;
    [523, 659, 784, 1046].forEach((f, i) => {
      this.tone({ type: 'triangle', f0: f, dur: 0.26, vol: 0.12, when: i * 0.075 });
      this.tone({ type: 'sine', f0: f * 2, dur: 0.2, vol: 0.05, when: i * 0.075 });
    });
    this.tone({ type: 'sine', f0: 180, f1: 40, dur: 0.5, vol: 0.24, when: 0.05 });
    this.noise({ dur: 0.5, vol: 0.16, f0: 1200, f1: 80, q: 0.7, type: 'lowpass' });
  },
  start() {
    this.tone({ type: 'sawtooth', f0: 160, f1: 620, dur: 0.36, vol: 0.14 });
    [523, 784, 1046].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.22, vol: 0.1, when: 0.16 + i * 0.06 }));
  }
};

/* ---------------- DOM ---------------- */
const $ = (id) => document.getElementById(id);
const canvas = $('stageCanvas');
const ctx = canvas.getContext('2d');
const battleEl = $('battle');
const padEl = $('pad');
const questionEl = $('question');
const qaEl = $('qa'), qbEl = $('qb'), qopEl = $('qop'), qansEl = $('qans');
const bannerEl = $('banner');
const toastEl = $('toast');
const popsEl = $('pops');
const hudCombo = $('combo'), hudKills = $('kills'), hudBest = $('best');
const hpFill = $('hpFill'), hpText = $('hpText');
const stageEl = $('stage'), mnameEl = $('mname');
const codexCountEl = $('codexCount'), codexTitleCountEl = $('codexTitleCount');
const codexBtn = $('codexBtn'), codexModal = $('codexModal'), codexListEl = $('codexList');
const modeBtn = $('modeBtn'), modeModal = $('modeModal'), modeIcon = $('modeIcon'), modeName = $('modeName');
const startScreen = $('startScreen'), startBtn = $('startBtn');
const muteBtn = $('muteBtn');
const tierHint = $('tierHint');

/* ---------------- 상태 ---------------- */
const S = {
  started: false, busy: false,
  stage: 1, kills: 0, combo: 0, bestCombo: 0,
  mode: 'add',
  cur: { a: 1, b: 1, op: '+', answer: 2 },
  lastProblem: '',
  lastTechId: null,
  unlocked: new Set(),
  monster: null,
  t: 0,
  shake: 0,
  muted: false,
  pendingDigit: null, pendingTimer: 0
};

let effects = [];
let env = { W: 1, H: 1, cx: 1, cy: 1, R: 1 };
const particles = [];

/* ---------------- 괴물 종족 ---------------- */
const SPECIES = [
  { id: 'slime', name: '슬라임 킹', draw: drawSlime, pal: 0 },
  { id: 'golem', name: '바위 골렘', draw: drawGolem, pal: 1 },
  { id: 'dragon', name: '번개 드래곤', draw: drawDragon, pal: 2 },
  { id: 'titan', name: '화염 타이탄', draw: drawTitan, pal: 3 },
  { id: 'kraken', name: '심연 크라켄', draw: drawKraken, pal: 4 }
];
const CYCLE_WORD = ['', '각성', '극한', '전설', '신화', '초월'];

const PALETTES = [
  { sky: ['#241a5c', '#3a2378', '#120a2e'], glow: '#8a4bff', ground: '#1b1040', mote: '#c8a8ff' },
  { sky: ['#241d33', '#3d3350', '#100c1a'], glow: '#ffa347', ground: '#191327', mote: '#ffd9a8' },
  { sky: ['#10294a', '#1d4a7a', '#050f1e'], glow: '#5fd0ff', ground: '#0e1f34', mote: '#a9e6ff' },
  { sky: ['#4a1010', '#7d2610', '#1a0604'], glow: '#ff6a2a', ground: '#2b0b06', mote: '#ffb080' },
  { sky: ['#04202a', '#0b3a4a', '#01080c'], glow: '#31e0c0', ground: '#03141a', mote: '#7ff5df' }
];

function makeMonster(stage) {
  const idx = (stage - 1) % SPECIES.length;
  const cycle = Math.floor((stage - 1) / SPECIES.length);
  const sp = SPECIES[idx];
  const maxHp = Math.round(58 + (stage - 1) * 26 + Math.pow(stage - 1, 1.6) * 4);
  return {
    sp, name: sp.name + (cycle > 0 ? ' ' + CYCLE_WORD[Math.min(cycle, CYCLE_WORD.length - 1)] : ''),
    hp: maxHp, maxHp,
    flash: 0, squash: 0, knock: 0, enter: 0, death: 0, dying: false,
    bob: Math.random() * 6.28
  };
}

/* ---------------- 캔버스 ---------------- */
let dpr = 1;
const buf = document.createElement('canvas');
const bctx = buf.getContext('2d');

function resizeCanvas() {
  const w = Math.max(1, canvas.clientWidth);
  const h = Math.max(1, canvas.clientHeight);
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  buf.width = canvas.width; buf.height = canvas.height;
  env.W = w; env.H = h;
  env.cx = w / 2;
  env.cy = h * 0.48;
  env.R = Math.min(w * 0.30, h * 0.33);
}

/* 괴물 그림의 세로 범위(머리끝 -250 ~ 발끝 +210)를 화면에 꽉 차게 맞춘다 */
function monsterScale() {
  return Math.min(env.W * 0.86 / 320, env.H * 0.80 / 460);
}

/* ---------------- 이펙트 렌더러 ---------------- */
const FX_LIFE = {
  slash: 600, spark: 520, impactStar: 520, shockring: 560, thrust: 460, spin: 620, bolt: 620,
  shards: 620, flames: 720, rocks: 700, whirl: 700, wave: 760, arrows: 520, shadowSpikes: 640,
  meteor: 600, giantSword: 820, quake: 780, vacuum: 560, starBarrage: 760, claw: 560, beam: 680,
  rainbow: 780, dragon: 740, comet: 820, swordRain: 800, rift: 740, blackHole: 900, galaxy: 900,
  dimension: 820, sunflare: 900, flash: 320, streaks: 520, shield: 720
};

const FX = {};

FX.slash = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const R = (e.r || 1) * env.R * 1.6;
  const ang = e.angle === undefined ? -0.6 : e.angle;
  const span = e.span === undefined ? 1.8 : e.span;
  const start = ang - span / 2;
  const end = start + span * easeOut(p);
  const col = e.color || '#bfe9ff';
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 16; i++) {
    const f = i / 15;
    const a = end - span * 0.55 * f;
    if (a < start) continue;
    c.globalAlpha = (1 - f) * (1 - p) * 0.95;
    c.strokeStyle = i < 2 ? '#ffffff' : col;
    c.lineWidth = (1 - f) * 15 * env.R / 120 + 1.2;
    c.beginPath();
    c.arc(cx, cy, R * (1 - f * 0.05), a, a + 0.09);
    c.stroke();
  }
  c.globalAlpha = 1;
};

FX.spark = (c, e, p) => {
  const n = e.n || 16, r = rng(e.seed);
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2, sp = (0.35 + r()) * env.R * 1.7;
    const d = easeOut(p) * sp;
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.9 - p * env.R * 0.2;
    const sz = (1.5 + r() * 3.5) * (1 - p);
    c.globalAlpha = 1 - p;
    c.fillStyle = i % 3 === 0 ? '#ffffff' : (e.color || '#cfe9ff');
    c.beginPath(); c.arc(x, y, Math.max(0.5, sz), 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

FX.impactStar = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const r = rng(e.seed);
  const sc = (e.size || 1) * env.R * (0.55 + easeOut(p) * 0.85);
  const alpha = Math.max(0, 1 - p * 1.05);
  c.globalCompositeOperation = 'lighter';
  c.fillStyle = e.color || '#ffe9a8';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + r() * 0.25;
    const len = sc * (i % 2 ? 0.5 : 1) * (0.65 + r() * 0.5);
    c.globalAlpha = alpha;
    c.beginPath();
    c.moveTo(cx + Math.cos(a - 0.1) * sc * 0.18, cy + Math.sin(a - 0.1) * sc * 0.18);
    c.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    c.lineTo(cx + Math.cos(a + 0.1) * sc * 0.18, cy + Math.sin(a + 0.1) * sc * 0.18);
    c.closePath(); c.fill();
  }
  c.globalAlpha = alpha * 0.9;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(cx, cy, sc * 0.22 * (1 - p * 0.55), 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

FX.shockring = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const max = (e.r || 1.8) * env.R;
  const rr = easeOut(p) * max;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = e.color || '#ffffff';
  c.lineWidth = (1 - p) * 10 + 1;
  c.beginPath(); c.ellipse(cx, cy, rr, rr * 0.62, 0, 0, 6.3); c.stroke();
  if (p > 0.15) {
    c.globalAlpha = (1 - p) * 0.5;
    c.lineWidth = (1 - p) * 5;
    c.beginPath(); c.ellipse(cx, cy, rr * 0.72, rr * 0.45, 0, 0, 6.3); c.stroke();
  }
};

FX.thrust = (c, e, p) => {
  const dir = e.dir || 1;
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const len = env.W * 0.8;
  const pr = easeOut(Math.min(1, p * 1.7));
  const x0 = cx - dir * len * (1 - pr);
  const col = e.color || '#dff4ff';
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = Math.max(0, 1 - p * 1.1);
  for (let i = 0; i < 8; i++) {
    const y = cy + (r() - 0.5) * env.R * 1.5;
    const w = len * 0.45 * (0.35 + r() * 0.8);
    c.strokeStyle = i % 2 ? col : '#ffffff';
    c.lineWidth = 1 + r() * 2.5;
    c.beginPath(); c.moveTo(cx - dir * w, y); c.lineTo(cx - dir * w * 0.15, y); c.stroke();
  }
  c.fillStyle = '#ffffff';
  c.beginPath();
  c.moveTo(cx + dir * env.R * 0.6, cy);
  c.lineTo(cx - dir * env.R * 0.25, cy - env.R * 0.17);
  c.lineTo(x0, cy - env.R * 0.055);
  c.lineTo(x0, cy + env.R * 0.055);
  c.lineTo(cx - dir * env.R * 0.25, cy + env.R * 0.17);
  c.closePath(); c.fill();
  c.globalAlpha = 1;
};

FX.spin = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const R = (e.r || 1.35) * env.R;
  const a0 = -Math.PI / 2;
  const head = a0 + p * Math.PI * 4.4;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const a = head - i * 0.055;
    if (a < a0) continue;
    c.globalAlpha = (1 - i / 26) * (1 - p) * 0.85;
    c.strokeStyle = i < 3 ? '#ffffff' : (e.color || '#bfe9ff');
    c.lineWidth = (1 - i / 26) * 16 * env.R / 120 + 1;
    c.beginPath(); c.arc(cx, cy, R, a - 0.07, a); c.stroke();
  }
  c.globalAlpha = 1;
};

const boltPts = (e, cx, cy) => {
  if (e._pts) return e._pts;
  const r = rng(e.seed);
  const pts = [];
  const steps = 10;
  const top = -env.R * 0.4;
  let x = cx + (r() - 0.5) * env.R * 0.4;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    pts.push([lerp(x, cx, f), lerp(top, cy, f)]);
    x = cx + (r() - 0.5) * env.R * 0.55 * (1 - f * 0.55);
  }
  e._pts = pts;
  return pts;
};

FX.bolt = (c, e, p) => {
  const cx = env.cx + (e.ox || 0), cy = env.cy + (e.oy || 0);
  const pts = boltPts(e, cx, cy);
  const flick = Math.sin(p * Math.PI * 4) > 0 ? 1 : 0.55;
  const col = e.color || '#bde3ff';
  c.globalCompositeOperation = 'lighter';
  c.lineJoin = 'round';
  const path = () => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  };
  c.globalAlpha = (1 - p) * 0.35 * flick; c.strokeStyle = col; c.lineWidth = 26 * env.R / 120;
  path(); c.stroke();
  c.globalAlpha = (1 - p) * 0.8 * flick; c.strokeStyle = col; c.lineWidth = 10 * env.R / 120;
  path(); c.stroke();
  c.globalAlpha = (1 - p) * flick; c.strokeStyle = '#ffffff'; c.lineWidth = 3.2 * env.R / 120;
  path(); c.stroke();
  // 임팩트 섬광
  if (p < 0.55) {
    c.globalAlpha = (1 - p / 0.55) * 0.9;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, env.R * 0.7);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, col); g.addColorStop(1, 'rgba(120,200,255,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, env.R * 0.7, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

FX.shards = (c, e, p) => {
  const n = e.n || 5, r = rng(e.seed);
  const cx = env.cx, cy = env.cy;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = (e.angle === undefined ? -0.95 : e.angle) + (i - (n - 1) / 2) * 0.22;
    const from = env.W * 0.55 * (1 - easeOut(p));
    const x = cx - Math.cos(a) * from * 0.9 + (r() - 0.5) * 14;
    const y = cy - Math.sin(a) * from * 0.9 + (r() - 0.5) * 14;
    const sz = env.R * (0.14 + r() * 0.12) * (0.7 + p * 0.7);
    c.save();
    c.translate(x, y); c.rotate(a + p * 4 + i);
    c.globalAlpha = (1 - p) * 0.95;
    c.fillStyle = i % 2 ? '#dffaff' : '#8fe8ff';
    c.strokeStyle = '#ffffff'; c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, -sz * 1.7); c.lineTo(sz, -sz * 0.4); c.lineTo(sz * 0.7, sz * 1.2);
    c.lineTo(-sz * 0.7, sz * 1.2); c.lineTo(-sz, -sz * 0.4);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
};

FX.flames = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 10;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const ang = r() * Math.PI * 2, dist = r() * env.R * 0.85;
    const rise = easeOut(p) * env.R * (0.9 + r() * 0.9);
    const x = env.cx + Math.cos(ang) * dist;
    const y = env.cy + Math.sin(ang) * dist * 0.6 - rise;
    const s = env.R * (0.14 + r() * 0.16) * (1 - p * 0.25);
    c.globalAlpha = (1 - p) * 0.8;
    c.fillStyle = i % 3 ? '#ff7b2e' : '#ffd166';
    c.beginPath();
    c.moveTo(x, y - s * 1.7);
    c.bezierCurveTo(x + s, y - s * 0.5, x + s * 0.75, y + s * 0.75, x, y + s);
    c.bezierCurveTo(x - s * 0.75, y + s * 0.75, x - s, y - s * 0.5, x, y - s * 1.7);
    c.fill();
  }
};

FX.rocks = (c, e, p) => {
  const n = e.n || 6, r = rng(e.seed);
  const ground = env.cy + env.R * 1.05;
  for (let i = 0; i < n; i++) {
    const x = env.cx + (r() - 0.5) * env.R * 1.7;
    const h = env.R * (0.4 + r() * 0.7) * Math.min(1, p * 3);
    const w = env.R * (0.1 + r() * 0.09);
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

FX.whirl = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.55;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const rot = p * 9 + i * 1.3;
    c.globalAlpha = (1 - p) * 0.65;
    c.strokeStyle = i % 2 ? '#a8ffd8' : '#5fe0b0';
    c.lineWidth = 4.5 * (1 - p * 0.4);
    c.beginPath();
    for (let k = 0; k <= 30; k++) {
      const f = k / 30, a = rot + f * 3.3, rr = R * f;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.82;
      k ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
  c.globalAlpha = 1;
};

FX.wave = (c, e, p) => {
  const W = env.W;
  const rise = easeOut(p);
  const baseY = env.cy + env.R * 1.35;
  const topY = baseY - rise * env.R * 2.4;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.8;
  c.fillStyle = 'rgba(80,190,255,0.5)';
  c.beginPath();
  c.moveTo(0, baseY);
  for (let x = 0; x <= W; x += 10) {
    c.lineTo(x, topY + Math.sin(x * 0.022 + p * 7) * env.R * 0.17);
  }
  c.lineTo(W, baseY);
  c.closePath(); c.fill();
  c.globalAlpha = (1 - p) * 0.9;
  c.fillStyle = 'rgba(220,250,255,0.85)';
  for (let x = 0; x <= W; x += 26) {
    const y = topY + Math.sin(x * 0.022 + p * 7) * env.R * 0.17;
    c.beginPath(); c.arc(x, y, 3 + Math.sin(x + p * 9) * 1.6, 0, 6.3); c.fill();
  }
};

FX.arrows = (c, e, p) => {
  const n = e.n || 8, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d0 = env.R * 2.8 * (1 - easeOut(p)) + env.R * 0.2;
    const x0 = env.cx + Math.cos(a) * d0, y0 = env.cy + Math.sin(a) * d0;
    const x1 = env.cx + Math.cos(a) * env.R * 0.2, y1 = env.cy + Math.sin(a) * env.R * 0.2;
    c.globalAlpha = (1 - p) * 0.95;
    c.strokeStyle = i % 2 ? '#fff6c0' : '#ffe066';
    c.lineWidth = 3.2;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(x1, y1, 4, 0, 6.3); c.fill();
  }
};

FX.shadowSpikes = (c, e, p) => {
  const n = e.n || 7, r = rng(e.seed);
  const ground = env.cy + env.R * 1.08;
  for (let i = 0; i < n; i++) {
    const x = env.cx + (r() - 0.5) * env.R * 1.9;
    const h = env.R * (0.45 + r() * 0.8) * easeOut(Math.min(1, p * 2.6));
    const w = env.R * 0.1;
    c.globalAlpha = 1 - p * 0.25;
    c.fillStyle = '#2a1046';
    c.strokeStyle = '#b07bff'; c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(x - w, ground); c.lineTo(x, ground - h); c.lineTo(x + w, ground);
    c.closePath(); c.fill(); c.stroke();
  }
  c.globalAlpha = 1;
};

FX.meteor = (c, e, p) => {
  const r = rng(e.seed);
  const sx = env.cx + env.R * (1.1 + r() * 1.1) + (e.ox || 0);
  const sy = -env.R * 1.2;
  const ex = env.cx + (e.ox || 0) + (r() - 0.5) * env.R * 0.5;
  const ey = env.cy + (r() - 0.5) * env.R * 0.4;
  const pr = easeIn(p);
  const x = lerp(sx, ex, pr), y = lerp(sy, ey, pr);
  c.globalCompositeOperation = 'lighter';
  for (let i = 1; i <= 9; i++) {
    const f = i / 9;
    const bx = lerp(x, sx, f * 0.45), by = lerp(y, sy, f * 0.45);
    c.globalAlpha = (1 - f) * (1 - p * 0.6) * 0.8;
    c.strokeStyle = i < 3 ? '#fff3c0' : '#ff8a3c';
    c.lineWidth = (1 - f) * 18 * env.R / 120 + 2;
    c.beginPath(); c.moveTo(x, y); c.lineTo(bx, by); c.stroke();
  }
  c.globalAlpha = 1 - p * 0.5;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, env.R * 0.16, 0, 6.3); c.fill();
  if (p > 0.85) {
    c.globalAlpha = (1 - p) * 4;
    c.strokeStyle = '#ffb066'; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, env.R * 0.5, 0, 6.3); c.stroke();
  }
};

FX.giantSword = (c, e, p) => {
  const cx = env.cx;
  const pr = easeIn(Math.min(1, p * 1.5));
  const y = lerp(-env.H * 0.75, env.cy, pr);
  const w = env.R * 0.3, h = env.R * 1.5;
  c.save();
  c.translate(cx, y); c.rotate(0.05);
  c.globalAlpha = Math.min(1, (1 - p * 0.85) * 1.6);
  c.fillStyle = '#dff6ff';
  c.strokeStyle = '#7fd6ff'; c.lineWidth = 3.5;
  c.beginPath();
  c.moveTo(0, h); c.lineTo(-w, h * 0.1); c.lineTo(-w, -h * 0.55);
  c.lineTo(0, -h * 0.78); c.lineTo(w, -h * 0.55); c.lineTo(w, h * 0.1);
  c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#4a8de0'; c.fillRect(-w * 1.9, h * 0.08, w * 3.8, h * 0.1);
  c.fillStyle = '#2a4a8a'; c.fillRect(-w * 0.3, h * 0.18, w * 0.6, h * 0.3);
  c.restore();
  if (p > 0.5) {
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - p) * 1.6;
    c.strokeStyle = '#ffffff'; c.lineWidth = 7;
    c.beginPath(); c.moveTo(cx - env.R * 1.8, env.cy); c.lineTo(cx + env.R * 1.8, env.cy); c.stroke();
  }
  c.globalAlpha = 1;
};

FX.quake = (c, e, p) => {
  const r = rng(e.seed);
  const y = env.cy + env.R * 1.05;
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = '#ffd9a0'; c.lineWidth = 4.5;
  c.globalAlpha = (1 - p) * 0.9;
  c.beginPath();
  let x = env.cx - env.W * 0.5, yy = y;
  c.moveTo(x, yy);
  while (x < env.cx + env.W * 0.5) {
    x += env.W * 0.055;
    yy = y + (r() - 0.5) * env.R * 0.55;
    c.lineTo(x, yy);
  }
  c.stroke();
  c.strokeStyle = '#fff3c0'; c.lineWidth = 1.8;
  c.beginPath();
  let bx = env.cx + (r() - 0.5) * env.R, by = y;
  c.moveTo(bx, by);
  for (let i = 0; i < 4; i++) {
    bx += (r() - 0.5) * env.R * 0.4; by += env.R * 0.18;
    c.lineTo(bx, by);
  }
  c.stroke();
};

FX.vacuum = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.75 + easeOut(p) * 1.6);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p;
  c.strokeStyle = '#eafff7';
  c.lineWidth = env.R * 0.42 * (1 - p) + 3;
  c.beginPath(); c.arc(cx, cy, R, -Math.PI * 0.72, Math.PI * 0.72); c.stroke();
  c.globalAlpha = (1 - p) * 0.55;
  c.lineWidth = env.R * 0.18;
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

FX.starBarrage = (c, e, p) => {
  const n = e.n || 14, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const a = r() * Math.PI * 2;
    const d = env.R * (0.25 + r() * 1.9) * (0.35 + easeOut(p) * 0.95);
    const x = env.cx + Math.cos(a) * d, y = env.cy + Math.sin(a) * d * 0.85;
    const s = env.R * (0.04 + r() * 0.05) * (1 - p * 0.5);
    c.globalAlpha = (1 - p) * 0.95;
    drawStar4(c, x, y, s, i % 3 ? '#fff2a8' : '#ffffff');
  }
  c.globalAlpha = 1;
};

FX.claw = (c, e, p) => {
  c.globalCompositeOperation = 'lighter';
  const sweep = easeOut(p);
  for (let i = 0; i < 3; i++) {
    const off = (i - 1) * env.R * 0.3;
    c.globalAlpha = (1 - p) * 0.85;
    c.strokeStyle = i % 2 ? '#ff5a7a' : '#c07bff';
    c.lineWidth = env.R * 0.1 * (1 - p * 0.4);
    c.beginPath();
    c.arc(env.cx, env.cy + off, env.R * 1.15, -1.1 + sweep * 1.7, -0.3 + sweep * 1.7);
    c.stroke();
  }
  c.globalAlpha = 1;
};

FX.beam = (c, e, p) => {
  const cy = env.cy + (e.oy || 0);
  const grow = Math.min(1, p * 6);
  const h = env.R * 0.4 * grow;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p * 0.85;
  c.fillStyle = e.color || '#ffe066';
  c.fillRect(0, cy - h * 2.3, env.W, h * 4.6);
  const g = c.createLinearGradient(0, cy - h, 0, cy + h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, cy - h, env.W, h * 2);
  if (p < 0.8) {
    c.globalAlpha = (1 - p) * 0.9;
    c.fillStyle = '#ffffff';
    c.beginPath(); c.arc(env.cx, cy, env.R * 0.45 * (0.6 + p), 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

FX.rainbow = (c, e, p) => {
  const cols = ['#ff6b6b', '#ffb84d', '#ffe66b', '#6bff9c', '#63d8ff', '#a78bff'];
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.5;
  const sweep = easeOut(p);
  c.globalCompositeOperation = 'lighter';
  cols.forEach((col, i) => {
    const start = -0.95 + i * 0.02;
    c.strokeStyle = col;
    c.globalAlpha = (1 - p) * 0.9;
    c.lineWidth = env.R * 0.065;
    c.beginPath();
    c.arc(cx, cy, R + i * (env.R * 0.07), start, start + 1.9 * sweep);
    c.stroke();
  });
  c.globalAlpha = 1;
};

FX.dragon = (c, e, p) => {
  const pr = easeIn(p);
  const x = lerp(env.cx - env.W * 0.6, env.cx, pr);
  const y = lerp(env.cy - env.R * 1.5, env.cy, pr);
  c.save();
  c.translate(x, y);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = 1 - p * 0.55;
  c.fillStyle = '#ffd76e';
  c.beginPath();
  c.moveTo(-env.R * 0.55, env.R * 0.05);
  c.quadraticCurveTo(-env.R * 0.15, -env.R * 0.5, env.R * 0.55, -env.R * 0.28);
  c.lineTo(env.R * 0.68, 0);
  c.quadraticCurveTo(env.R * 0.2, env.R * 0.32, -env.R * 0.25, env.R * 0.22);
  c.closePath(); c.fill();
  c.fillStyle = '#fff3c0';
  c.beginPath();
  c.moveTo(env.R * 0.1, -env.R * 0.3);
  c.lineTo(-env.R * 0.05, -env.R * 0.66);
  c.lineTo(env.R * 0.28, -env.R * 0.34);
  c.closePath(); c.fill();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(env.R * 0.24, -env.R * 0.1, env.R * 0.06, 0, 6.3); c.fill();
  c.globalAlpha = (1 - p) * 0.35;
  c.strokeStyle = '#ffd76e'; c.lineWidth = 6;
  c.beginPath();
  c.moveTo(-env.R * 0.6, env.R * 0.1);
  c.quadraticCurveTo(-env.R * 1.2, env.R * 0.4, -env.R * 1.7, env.R * 0.05);
  c.stroke();
  c.restore();
  c.globalAlpha = 1;
};

FX.comet = (c, e, p) => {
  const pr = easeOut(p);
  const x = lerp(env.cx + env.R * 2.4, env.cx, pr);
  const y = lerp(-env.R * 1.6, env.cy, pr);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 10; i++) {
    const f = i / 10;
    const tx = lerp(x, env.cx + env.R * 3, f);
    const ty = lerp(y, -env.R * 2.2, f);
    c.globalAlpha = (1 - f) * (1 - p * 0.6) * 0.75;
    c.strokeStyle = i < 3 ? '#fff8d0' : '#8fb8ff';
    c.lineWidth = (1 - f) * 24 * env.R / 120 + 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(tx, ty); c.stroke();
  }
  c.globalAlpha = 1;
  c.fillStyle = '#ffffff';
  c.beginPath(); c.arc(x, y, env.R * 0.2, 0, 6.3); c.fill();
  const g = c.createRadialGradient(x, y, 0, x, y, env.R * 0.5);
  g.addColorStop(0, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(150,180,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(x, y, env.R * 0.5, 0, 6.3); c.fill();
};

FX.swordRain = (c, e, p) => {
  const n = e.n || 7, r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const sx = env.cx + (r() - 0.5) * env.R * 2.3;
    const delay = i * 0.055;
    const pp = clamp((p - delay) / (1 - delay));
    const y = lerp(-env.H * 0.35, env.cy + env.R * 0.9, easeIn(pp));
    const len = env.R * 0.45;
    c.save();
    c.translate(sx, y); c.rotate(0.16);
    c.globalAlpha = 1 - pp * 0.55;
    c.fillStyle = '#fff6c8';
    c.strokeStyle = '#ffd75e'; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, len); c.lineTo(-len * 0.13, 0); c.lineTo(len * 0.13, 0);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }
  c.globalAlpha = 1;
};

FX.rift = (c, e, p) => {
  const r = rng(e.seed);
  const cx = env.cx, cy = env.cy;
  const h = env.R * 1.9 * easeOut(p);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = '#7a3bff'; c.lineWidth = env.R * 0.3;
  c.beginPath(); c.moveTo(cx, cy - h); c.lineTo(cx + 3, cy + h); c.stroke();
  c.strokeStyle = '#ffffff'; c.lineWidth = env.R * 0.07;
  c.beginPath();
  let y = cy - h, x = cx;
  c.moveTo(x, y);
  while (y < cy + h) {
    y += h * 0.1;
    x = cx + (r() - 0.5) * env.R * 0.3;
    c.lineTo(x, y);
  }
  c.stroke();
  c.globalAlpha = 1;
};

FX.blackHole = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 44; i++) {
    const a0 = r() * Math.PI * 2, d0 = env.R * (0.35 + r() * 1.7);
    const a = a0 + p * 7, d = d0 * (1 - p * 0.9);
    const x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.92;
    c.globalAlpha = (1 - p) * 0.85;
    c.fillStyle = i % 4 ? '#b39bff' : '#ffffff';
    c.beginPath(); c.arc(x, y, 2.4, 0, 6.3); c.fill();
  }
  c.globalCompositeOperation = 'source-over';
  const R = env.R * (1.5 * (1 - easeIn(p)) + 0.12);
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R);
  g.addColorStop(0, '#000000');
  g.addColorStop(0.65, '#1a0b33');
  g.addColorStop(1, 'rgba(30,10,60,0)');
  c.globalAlpha = 0.9;
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.fill();
  if (p > 0.72) {
    c.globalCompositeOperation = 'lighter';
    const f = (p - 0.72) / 0.28;
    const g2 = c.createRadialGradient(cx, cy, 0, cx, cy, env.R * 2 * f);
    g2.addColorStop(0, 'rgba(255,255,255,' + (1 - f) + ')');
    g2.addColorStop(1, 'rgba(200,170,255,0)');
    c.globalAlpha = 1 - f * 0.5;
    c.fillStyle = g2;
    c.beginPath(); c.arc(cx, cy, env.R * 2 * f, 0, 6.3); c.fill();
  }
  c.globalAlpha = 1;
};

FX.galaxy = (c, e, p) => {
  const r = rng(e.seed);
  c.globalCompositeOperation = 'lighter';
  c.save();
  c.translate(env.cx, env.cy);
  c.rotate(p * 2.4);
  for (let i = 0; i < 96; i++) {
    const arm = i % 3;
    const f = r();
    const a = arm * 2.09 + f * 2.6 + p * 1.2;
    const d = env.R * (0.12 + f * 1.5) * (0.5 + easeOut(p) * 0.9);
    const x = Math.cos(a) * d, y = Math.sin(a) * d * 0.55;
    c.globalAlpha = (1 - p) * 0.85 * (0.35 + f * 0.65);
    c.fillStyle = ['#b3a8ff', '#7fe3ff', '#ffffff'][i % 3];
    c.beginPath(); c.arc(x, y, 1.6 + f * 2.2, 0, 6.3); c.fill();
  }
  c.restore();
  const g = c.createRadialGradient(env.cx, env.cy, 0, env.cx, env.cy, env.R * 0.9);
  g.addColorStop(0, 'rgba(255,255,255,' + (1 - p) * 0.85 + ')');
  g.addColorStop(0.5, 'rgba(179,168,255,' + (1 - p) * 0.4 + ')');
  g.addColorStop(1, 'rgba(120,100,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(env.cx, env.cy, env.R * 0.9, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

FX.dimension = (c, e, p) => {
  const cx = env.cx;
  const w = env.R * 0.05 + easeOut(p) * env.R * 0.55;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.9;
  const g = c.createLinearGradient(cx - w * 3, 0, cx + w * 3, 0);
  g.addColorStop(0, 'rgba(216,200,255,0)');
  g.addColorStop(0.5, '#ffffff');
  g.addColorStop(1, 'rgba(216,200,255,0)');
  c.fillStyle = g;
  c.fillRect(cx - w * 3, 0, w * 6, env.H);
  c.strokeStyle = '#ffffff'; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const y = (i / 6) * env.H + ((p * 220 + i * 40) % 60);
    c.beginPath();
    c.moveTo(cx - w * (0.6 + (i % 3) * 0.2), y);
    c.lineTo(cx + w * (0.5 + (i % 2) * 0.3), y + 18);
    c.stroke();
  }
  c.globalAlpha = 1;
};

FX.sunflare = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * (0.4 + easeOut(p) * 2.3);
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + p * 0.9;
    c.strokeStyle = i % 2 ? '#fff8c0' : '#ffd75e';
    c.lineWidth = env.R * 0.05 * (1 - p * 0.6);
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.35, cy + Math.sin(a) * R * 0.35);
    c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.stroke();
  }
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.62);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, 'rgba(255,240,160,.85)');
  g.addColorStop(1, 'rgba(255,200,60,0)');
  c.fillStyle = g;
  c.beginPath(); c.arc(cx, cy, R * 0.62, 0, 6.3); c.fill();
  c.globalAlpha = 1;
};

FX.flash = (c, e, p) => {
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * (e.a || 0.5);
  c.fillStyle = e.color || '#ffffff';
  c.fillRect(0, 0, env.W, env.H);
  c.globalAlpha = 1;
};

FX.streaks = (c, e, p) => {
  const r = rng(e.seed), n = e.n || 12;
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const y = env.cy + (r() - 0.5) * env.R * 1.7;
    const len = env.W * 0.5 * (0.35 + r() * 0.65);
    const x = lerp(-len, env.W, easeOut(p));
    c.globalAlpha = (1 - p) * 0.8;
    c.strokeStyle = i % 3 ? '#a8ffd8' : '#ffffff';
    c.lineWidth = 1 + r() * 3;
    c.beginPath(); c.moveTo(x - len, y); c.lineTo(x, y); c.stroke();
  }
  c.globalAlpha = 1;
};

FX.shield = (c, e, p) => {
  const cx = env.cx, cy = env.cy;
  const R = env.R * 1.3;
  c.globalCompositeOperation = 'lighter';
  c.globalAlpha = (1 - p) * 0.85;
  c.strokeStyle = '#7fd6ff'; c.lineWidth = 5;
  c.beginPath(); c.arc(cx, cy, R, 0, 6.3); c.stroke();
  c.globalAlpha = (1 - p) * 0.5;
  c.strokeStyle = '#bfe9ff'; c.lineWidth = 1.6;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + p * 1.6;
    c.beginPath();
    c.moveTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72);
    c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    c.stroke();
  }
  c.globalAlpha = (1 - p) * 0.9;
  c.strokeStyle = '#ffffff'; c.lineWidth = 3;
  const rr = R * (0.4 + easeOut(p) * 0.9);
  c.beginPath(); c.arc(cx, cy, rr, 0, 6.3); c.stroke();
  c.globalAlpha = 1;
};

function spawnFx(cfg) {
  if (!S.started) return;
  const e = Object.assign({}, cfg);
  e.t = 0;
  e.seed = Math.random() * 1e9;
  e.life = cfg.life || FX_LIFE[cfg.k] || 600;
  effects.push(e);
  if (effects.length > 80) effects.splice(0, effects.length - 80);
}

/* ---------------- 괴물 그리기 ---------------- */
function drawEye(c, x, y, rx, ry, iris, outline, blink) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#ffffff';
  c.beginPath(); c.ellipse(0, 0, rx, Math.max(1, ry * blink), 0, 0, 6.3); c.fill();
  c.strokeStyle = outline; c.lineWidth = 3; c.stroke();
  c.fillStyle = iris;
  c.beginPath(); c.ellipse(0, 0, rx * 0.56, Math.max(0.5, ry * 0.64 * blink), 0, 0, 6.3); c.fill();
  c.fillStyle = '#1a1030';
  c.beginPath(); c.ellipse(0, 0, rx * 0.26, Math.max(0.4, ry * 0.36 * blink), 0, 0, 6.3); c.fill();
  if (blink > 0.5) {
    c.fillStyle = 'rgba(255,255,255,.95)';
    c.beginPath(); c.arc(-rx * 0.2, -ry * 0.24, rx * 0.13, 0, 6.3); c.fill();
  }
  c.restore();
}

function drawCrown(c, x, y, w, h) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#ffd75e';
  c.strokeStyle = '#a86c00'; c.lineWidth = 5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(w * 0.1, -h);
  c.lineTo(w * 0.28, -h * 0.35);
  c.lineTo(w * 0.5, -h * 1.15);
  c.lineTo(w * 0.72, -h * 0.35);
  c.lineTo(w * 0.9, -h);
  c.lineTo(w, 0);
  c.closePath();
  c.fill(); c.stroke();
  c.fillStyle = '#ff6b8a';
  c.beginPath(); c.arc(w * 0.5, -h * 0.2, w * 0.08, 0, 6.3); c.fill();
  c.restore();
}

function rockPath(c, cx, cy, w, h, fill, stroke) {
  const r = rng((cx * 73 + cy * 131 + w * 17) | 0);
  c.beginPath();
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    const rr = 0.82 + r() * 0.3;
    const x = cx + Math.cos(a) * (w / 2) * rr;
    const y = cy + Math.sin(a) * (h / 2) * rr;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.closePath();
  c.fillStyle = fill; c.fill();
  c.lineWidth = 7; c.strokeStyle = stroke; c.stroke();
}

function drawSlime(c, t) {
  const b = Math.sin(t * 2.2);
  const wob = Math.sin(t * 1.7);
  const blink = (t % 4.3) > 4.1 ? 0.12 : 1;
  const w = 136 * (1 + wob * 0.018), h = 148 * (1 - b * 0.022);

  c.fillStyle = 'rgba(120,60,220,.28)';
  for (let i = 0; i < 3; i++) {
    const dx = -90 + i * 88;
    c.beginPath(); c.ellipse(dx, 86 + (b + 1) * 6, 12, 16, 0, 0, 6.3); c.fill();
  }

  c.beginPath();
  c.moveTo(-w, 58);
  c.bezierCurveTo(-w * 1.1, -34, -w * 0.6, -h, 0, -h);
  c.bezierCurveTo(w * 0.6, -h, w * 1.1, -34, w, 58);
  c.bezierCurveTo(w * 0.62, 96 + b * 5, -w * 0.62, 96 - b * 5, -w, 58);
  c.closePath();
  const g = c.createLinearGradient(0, -h, 0, 92);
  g.addColorStop(0, '#b06bff');
  g.addColorStop(0.5, '#7c3ce8');
  g.addColorStop(1, '#48199e');
  c.fillStyle = g; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#2a0f5e'; c.stroke();

  c.save();
  c.globalAlpha = 0.35;
  const g2 = c.createRadialGradient(-34, -h * 0.72, 4, -34, -h * 0.72, w * 1.15);
  g2.addColorStop(0, '#ffffff');
  g2.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g2;
  c.beginPath(); c.arc(-34, -h * 0.72, w * 1.1, 0, 6.3); c.fill();
  c.restore();

  drawCrown(c, -58, -h - 2, 116, 52);
  drawEye(c, -46, -18, 25, 17, '#ffd75e', '#2a0f5e', blink);
  drawEye(c, 46, -18, 25, 17, '#ffd75e', '#2a0f5e', blink);

  c.strokeStyle = '#2a0f5e'; c.lineWidth = 6;
  c.beginPath(); c.arc(0, 24, 26, 0.12 * Math.PI, 0.88 * Math.PI); c.stroke();
  c.fillStyle = '#ffffff';
  c.beginPath(); c.moveTo(-9, 40); c.lineTo(-3, 52); c.lineTo(3, 40); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(9, 40); c.lineTo(15, 52); c.lineTo(21, 40); c.closePath(); c.fill();
}

function drawGolem(c, t) {
  const sway = Math.sin(t * 1.3) * 0.014;
  const armSwing = Math.sin(t * 1.1) * 0.12;
  const blink = (t % 5.1) > 4.95 ? 0.15 : 1;
  c.save();
  c.rotate(sway);

  // 다리
  rockPath(c, -50, 112, 80, 104, '#66748a', '#1b2130');
  rockPath(c, 50, 112, 80, 104, '#66748a', '#1b2130');

  // 팔(몸 뒤)
  c.save(); c.translate(-102, -40); c.rotate(0.08 + armSwing);
  rockPath(c, -20, 72, 62, 160, '#75849a', '#1b2130');
  c.restore();
  c.save(); c.translate(102, -40); c.rotate(-0.08 - armSwing);
  rockPath(c, 20, 72, 62, 160, '#75849a', '#1b2130');
  c.restore();

  // 몸통
  rockPath(c, 0, 0, 214, 214, '#8c9cb2', '#1b2130');

  // 가슴 용암 균열
  c.save();
  c.globalCompositeOperation = 'lighter';
  const gl = c.createRadialGradient(0, -4, 4, 0, -4, 62);
  gl.addColorStop(0, 'rgba(255,205,110,.62)');
  gl.addColorStop(0.45, 'rgba(255,140,50,.4)');
  gl.addColorStop(1, 'rgba(255,120,30,0)');
  c.fillStyle = gl;
  c.beginPath(); c.arc(0, -4, 62, 0, 6.3); c.fill();
  c.strokeStyle = '#ffcf7a'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-16, -54); c.lineTo(-4, -18); c.lineTo(-20, 6); c.lineTo(-2, 34);
  c.stroke();
  c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(26, -40); c.lineTo(16, -6); c.lineTo(30, 18); c.stroke();
  c.restore();

  // 어깨 바위
  rockPath(c, -100, -68, 92, 92, '#7f8fa6', '#1b2130');
  rockPath(c, 100, -68, 92, 92, '#7f8fa6', '#1b2130');

  // 머리
  rockPath(c, 0, -162, 124, 112, '#9caabd', '#1b2130');
  c.save();
  c.shadowColor = '#ffae2e'; c.shadowBlur = 18;
  c.fillStyle = 'rgba(255,170,40,.55)';
  c.beginPath(); c.ellipse(-26, -172, 20, 11 * blink, -0.18, 0, 6.3); c.fill();
  c.beginPath(); c.ellipse(26, -172, 20, 11 * blink, 0.18, 0, 6.3); c.fill();
  c.restore();
  drawEye(c, -26, -172, 15, 12, '#ff9f1a', '#1b2130', blink);
  drawEye(c, 26, -172, 15, 12, '#ff9f1a', '#1b2130', blink);
  // 입(갈라진 바위)
  c.fillStyle = '#1b2130';
  c.beginPath();
  c.moveTo(-34, -136); c.lineTo(-14, -128); c.lineTo(2, -138); c.lineTo(20, -128); c.lineTo(34, -136);
  c.lineTo(30, -118); c.lineTo(-30, -118); c.closePath(); c.fill();
  c.restore();
}

function drawDragon(c, t) {
  const flap = Math.sin(t * 2.2);
  const blink = (t % 4.8) > 4.65 ? 0.15 : 1;

  // 꼬리
  c.save();
  c.lineCap = 'round';
  c.strokeStyle = '#0a2350'; c.lineWidth = 30;
  c.beginPath();
  c.moveTo(12, 130);
  c.quadraticCurveTo(86, 172, 128 + Math.sin(t * 1.5) * 10, 116 + Math.cos(t * 1.5) * 8);
  c.stroke();
  c.strokeStyle = '#2f7ad6'; c.lineWidth = 18; c.stroke();
  c.strokeStyle = '#7fd0ff'; c.lineWidth = 6; c.stroke();
  c.restore();

  // 날개
  const wing = (dir) => {
    c.save();
    c.translate(dir * 48, -26);
    c.rotate(dir * (0.14 + flap * 0.2));
    c.scale(dir, 1);
    c.fillStyle = '#1f5da8';
    c.strokeStyle = '#0a2350'; c.lineWidth = 7;
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(64, -74, 146, -58);
    c.lineTo(114, 2);
    c.lineTo(148, 44);
    c.lineTo(88, 54);
    c.lineTo(96, 98);
    c.lineTo(28, 64);
    c.lineTo(0, 44);
    c.closePath();
    c.fill(); c.stroke();
    c.strokeStyle = 'rgba(130,205,255,.45)'; c.lineWidth = 3;
    c.beginPath();
    c.moveTo(6, 6); c.lineTo(136, -54);
    c.moveTo(6, 12); c.lineTo(116, 46);
    c.stroke();
    c.restore();
  };
  wing(-1); wing(1);

  // 몸통
  c.beginPath(); c.ellipse(0, 76, 86, 104, 0, 0, 6.3);
  const g = c.createLinearGradient(0, -30, 0, 180);
  g.addColorStop(0, '#4a97ef');
  g.addColorStop(0.6, '#2a6ac8');
  g.addColorStop(1, '#0f3570');
  c.fillStyle = g; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#0a2350'; c.stroke();

  // 배 비늘
  c.save();
  c.fillStyle = 'rgba(170,235,255,.45)';
  for (let i = 0; i < 4; i++) {
    c.beginPath();
    c.ellipse(0, 44 + i * 30, 48 - i * 7, 15 - i * 2, 0, 0, Math.PI);
    c.fill();
  }
  c.restore();

  // 다리
  const leg = (dir) => {
    c.save();
    c.translate(dir * 46, 152);
    c.fillStyle = '#2a6ac8'; c.strokeStyle = '#0a2350'; c.lineWidth = 6;
    c.beginPath();
    c.moveTo(-16, -26); c.lineTo(16, -26); c.lineTo(20, 14); c.lineTo(-20, 14);
    c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#d8f2ff';
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.moveTo(i * 12 - 4, 14); c.lineTo(i * 12 + 4, 14); c.lineTo(i * 12, 30);
      c.closePath(); c.fill();
    }
    c.restore();
  };
  leg(-1); leg(1);

  // 목
  c.beginPath();
  c.moveTo(-40, 12);
  c.quadraticCurveTo(-34, -58, -22, -100);
  c.lineTo(22, -100);
  c.quadraticCurveTo(34, -58, 40, 12);
  c.closePath();
  c.fillStyle = '#3a86e0'; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#0a2350'; c.stroke();
  c.strokeStyle = 'rgba(10,35,80,.35)'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(-30, -4); c.lineTo(-20, -84); c.stroke();
  c.beginPath(); c.moveTo(30, -4); c.lineTo(20, -84); c.stroke();

  // 머리
  c.beginPath();
  c.moveTo(-56, -104);
  c.quadraticCurveTo(-64, -170, 0, -178);
  c.quadraticCurveTo(64, -170, 56, -104);
  c.quadraticCurveTo(0, -84, -56, -104);
  c.closePath();
  c.fillStyle = '#4f9ff0'; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#0a2350'; c.stroke();

  // 뿔
  c.fillStyle = '#d8f2ff'; c.strokeStyle = '#0a2350'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-44, -160); c.lineTo(-78, -222); c.lineTo(-16, -176); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(44, -160); c.lineTo(78, -222); c.lineTo(16, -176); c.closePath(); c.fill(); c.stroke();

  // 눈
  drawEye(c, -24, -140, 18, 14, '#ffe066', '#0a2350', blink);
  drawEye(c, 24, -140, 18, 14, '#ffe066', '#0a2350', blink);

  // 입과 이빨
  c.fillStyle = '#0a2350';
  c.beginPath();
  c.moveTo(-30, -112); c.quadraticCurveTo(0, -92, 30, -112);
  c.quadraticCurveTo(0, -106, -30, -112);
  c.fill();
  c.fillStyle = '#ffffff';
  for (let i = -2; i <= 2; i++) {
    c.beginPath();
    c.moveTo(i * 10, -110); c.lineTo(i * 10 + 4, -100); c.lineTo(i * 10 + 8, -110);
    c.closePath(); c.fill();
  }

  // 번개 기운
  c.save();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = 'rgba(150,220,255,.7)';
  for (let i = 0; i < 3; i++) {
    const a = t * 1.6 + i * 2.1;
    c.globalAlpha = 0.22 + Math.sin(a) * 0.12;
    c.lineWidth = 3;
    c.beginPath();
    c.ellipse(0, -30, 132 + i * 16, 172 + i * 14, a * 0.08, 0, 6.3);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.restore();
}

function drawTitan(c, t) {
  const sway = Math.sin(t * 1.5) * 0.02;
  const flick = Math.sin(t * 7);
  c.save();
  c.rotate(sway);
  rockPath(c, -62, 84, 66, 90, '#4a2a20', '#1c0a06');
  rockPath(c, 56, 84, 66, 90, '#4a2a20', '#1c0a06');
  c.beginPath();
  c.moveTo(-92, 40); c.lineTo(-78, -108); c.lineTo(78, -108); c.lineTo(92, 40);
  c.quadraticCurveTo(0, 74, -92, 40);
  c.closePath();
  const g = c.createLinearGradient(0, -110, 0, 60);
  g.addColorStop(0, '#7a2a14');
  g.addColorStop(1, '#3a0f08');
  c.fillStyle = g; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#1c0a06'; c.stroke();

  c.save();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = '#ff8a2e'; c.lineWidth = 4 + flick * 1.5;
  c.shadowColor = '#ff6a1a'; c.shadowBlur = 16;
  c.beginPath();
  c.moveTo(-50, -90); c.lineTo(-26, -60); c.lineTo(-40, -22); c.lineTo(-12, 20);
  c.stroke();
  c.beginPath();
  c.moveTo(46, -86); c.lineTo(24, -50); c.lineTo(42, -10); c.lineTo(16, 26);
  c.stroke();
  c.restore();

  c.save(); c.translate(-108, -30); c.rotate(Math.sin(t * 1.3) * 0.18 + 0.1);
  c.beginPath(); c.ellipse(0, 20, 32, 78, 0, 0, 6.3);
  c.fillStyle = '#5c2114'; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#1c0a06'; c.stroke();
  c.restore();
  c.save(); c.translate(108, -30); c.rotate(-Math.sin(t * 1.3) * 0.18 - 0.1);
  c.beginPath(); c.ellipse(0, 20, 32, 78, 0, 0, 6.3);
  c.fillStyle = '#5c2114'; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#1c0a06'; c.stroke();
  c.restore();

  c.beginPath(); c.ellipse(0, -134, 54, 50, 0, 0, 6.3);
  c.fillStyle = '#6b2616'; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#1c0a06'; c.stroke();

  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const off = (i - 2) * 22;
    const hh = 56 + Math.sin(t * 6 + i) * 16;
    const g2 = c.createLinearGradient(off, -170, off, -170 - hh);
    g2.addColorStop(0, '#ff9a2e');
    g2.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = g2;
    c.beginPath();
    c.moveTo(off - 16, -168);
    c.quadraticCurveTo(off - 6, -168 - hh * 0.6, off, -168 - hh);
    c.quadraticCurveTo(off + 6, -168 - hh * 0.6, off + 16, -168);
    c.closePath(); c.fill();
  }
  c.restore();

  drawEye(c, -20, -140, 15, 11, '#ffca3a', '#2a0f06', 1);
  drawEye(c, 20, -140, 15, 11, '#ffca3a', '#2a0f06', 1);
  c.strokeStyle = '#2a0f06'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(-18, -118); c.lineTo(18, -118); c.stroke();
  c.restore();
}

function drawKraken(c, t) {
  const tentacle = (x0, dir, ph, len, w) => {
    c.beginPath();
    c.moveTo(x0, 40);
    c.bezierCurveTo(
      x0 + dir * (18 + Math.sin(t * 1.6 + ph) * 22), 92,
      x0 + dir * (46 + Math.sin(t * 1.4 + ph + 1) * 30), 130,
      x0 + dir * (30 + Math.sin(t * 1.8 + ph + 2) * 40), len
    );
    c.lineWidth = w; c.strokeStyle = '#1d6b6b';
    c.lineCap = 'round';
    c.stroke();
    c.lineWidth = w * 0.55; c.strokeStyle = '#2fa3a0'; c.stroke();
  };
  for (let i = 0; i < 3; i++) {
    tentacle(-60 + i * 8, -1, i * 1.4, 176 + i * 12, 26);
    tentacle(60 - i * 8, 1, i * 1.4 + 2, 176 + i * 12, 26);
  }
  c.beginPath(); c.ellipse(0, -26, 104, 96, 0, 0, 6.3);
  const g = c.createLinearGradient(0, -120, 0, 70);
  g.addColorStop(0, '#3fc0bb');
  g.addColorStop(0.6, '#1f8280');
  g.addColorStop(1, '#0d4a4a');
  c.fillStyle = g; c.fill();
  c.lineWidth = 7; c.strokeStyle = '#06302f'; c.stroke();

  c.save();
  c.globalAlpha = 0.35;
  c.fillStyle = '#bffff8';
  c.beginPath(); c.ellipse(-38, -74, 30, 20, -0.5, 0, 6.3); c.fill();
  c.restore();

  const blink = (t % 4.6) > 4.45 ? 0.12 : 1;
  drawEye(c, -38, -34, 27, 23, '#ffe066', '#06302f', blink);
  drawEye(c, 38, -34, 27, 23, '#ffe066', '#06302f', blink);

  c.fillStyle = '#06302f';
  c.beginPath();
  c.moveTo(0, 4); c.lineTo(-14, 30); c.lineTo(14, 30);
  c.closePath(); c.fill();
  c.strokeStyle = '#06302f'; c.lineWidth = 5;
  c.beginPath(); c.arc(0, 26, 26, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
}

/* ---------------- 배경 ---------------- */
function drawBackground(c, t, palIdx) {
  const pal = PALETTES[palIdx % PALETTES.length];
  const g = c.createLinearGradient(0, 0, 0, env.H);
  g.addColorStop(0, pal.sky[0]);
  g.addColorStop(0.62, pal.sky[1]);
  g.addColorStop(1, pal.sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, env.W, env.H);

  const rg = c.createRadialGradient(env.cx, env.cy, 10, env.cx, env.cy, env.H * 0.75);
  rg.addColorStop(0, pal.glow + '55');
  rg.addColorStop(0.45, pal.glow + '18');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = rg;
  c.fillRect(0, 0, env.W, env.H);

  // 달
  c.save();
  c.globalAlpha = 0.5;
  c.fillStyle = pal.mote;
  c.beginPath(); c.arc(env.W * 0.82, env.H * 0.16, env.H * 0.055, 0, 6.3); c.fill();
  c.globalAlpha = 0.12;
  c.beginPath(); c.arc(env.W * 0.82, env.H * 0.16, env.H * 0.09, 0, 6.3); c.fill();
  c.restore();

  // 부유 입자
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 26; i++) {
    const seed = i * 37.7;
    const x = ((seed * 53) % 100) / 100 * env.W;
    const speed = 0.006 + (i % 5) * 0.004;
    const y = ((1 - ((t * speed + i * 0.09) % 1)) * env.H * 0.92) + env.H * 0.04;
    const r = 1 + (i % 4) * 0.8;
    c.globalAlpha = 0.35 + Math.sin(t * 2 + i) * 0.2;
    c.fillStyle = pal.mote;
    c.beginPath(); c.arc(x + Math.sin(t * 0.7 + i) * 8, y, r, 0, 6.3); c.fill();
  }
  c.restore();

  // 원경 실루엣
  c.save();
  c.globalAlpha = 0.55;
  c.fillStyle = pal.ground;
  const baseY = env.H * 0.86;
  c.beginPath();
  c.moveTo(0, env.H);
  c.lineTo(0, baseY + 20);
  for (let x = 0; x <= env.W; x += 40) {
    const hh = 26 + Math.sin(x * 0.02 + palIdx) * 22 + Math.sin(x * 0.006 + 2) * 30;
    c.lineTo(x, baseY - hh);
  }
  c.lineTo(env.W, env.H);
  c.closePath();
  c.fill();
  c.restore();

  // 바닥
  const gg = c.createLinearGradient(0, env.H * 0.82, 0, env.H);
  gg.addColorStop(0, 'rgba(0,0,0,0)');
  gg.addColorStop(1, pal.ground);
  c.fillStyle = gg;
  c.fillRect(0, env.H * 0.82, env.W, env.H * 0.18);
}

/* ---------------- 렌더 루프 ---------------- */
let lastFrame = 0;

function frame(now) {
  const dt = lastFrame ? Math.min(60, now - lastFrame) : 16;
  lastFrame = now;
  S.t += dt / 1000;

  if (canvas.clientWidth !== Math.round(env.W) || canvas.clientHeight !== Math.round(env.H)) {
    resizeCanvas();
  }

  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, env.W, env.H);

  const m = S.monster;
  const palIdx = m ? m.sp.pal : 0;
  drawBackground(c, S.t, palIdx);

  let shakeX = 0, shakeY = 0;
  if (S.shake > 0.2) {
    shakeX = (Math.random() - 0.5) * S.shake;
    shakeY = (Math.random() - 0.5) * S.shake;
    S.shake *= Math.pow(0.0016, dt / 1000);
  }
  c.save();
  c.translate(shakeX, shakeY);

  if (m) {
    // 그림자
    const sc0 = monsterScale();
    const shY = env.cy + 176 * sc0;
    const shR = 132 * sc0;
    c.save();
    const sg = c.createRadialGradient(env.cx, shY, 0, env.cx, shY, shR);
    sg.addColorStop(0, 'rgba(0,0,0,.55)');
    sg.addColorStop(0.55, 'rgba(0,0,0,.26)');
    sg.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = sg;
    c.beginPath(); c.ellipse(env.cx, shY, shR, shR * 0.3, 0, 0, 6.3); c.fill();
    c.restore();

    m.enter = Math.min(1, m.enter + dt / 420);
    if (m.dying) m.death = Math.min(1, m.death + dt / 620);
    m.flash = Math.max(0, m.flash - dt / 170);
    m.squash = Math.max(0, m.squash - dt / 220);
    m.knock = Math.max(0, m.knock - dt / 260);

    const enterEase = easeOut(m.enter);
    const scale = monsterScale();
    const bob = Math.sin(S.t * 1.7 + m.bob) * 4;
    const dieK = easeIn(m.death);

    // 괴물을 별도 버퍼에 그린 뒤 피격 시 하얗게 물들임
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, buf.width, buf.height);
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.save();
    bctx.translate(env.cx - m.knock * 14 * scale, env.cy + bob + dieK * 26);
    bctx.scale(
      scale * (1 + m.squash * 0.07) * (1 + dieK * 0.18) * (0.6 + enterEase * 0.4),
      scale * (1 - m.squash * 0.09) * (1 - dieK * 0.1) * (0.6 + enterEase * 0.4)
    );
    bctx.globalAlpha = 1 - dieK;
    m.sp.draw(bctx, S.t + m.bob, {});
    if (m.flash > 0.02) {
      bctx.globalCompositeOperation = 'source-atop';
      bctx.fillStyle = 'rgba(255,255,255,' + (m.flash * 0.9) + ')';
      bctx.fillRect(-env.W, -env.H, env.W * 2, env.H * 2);
      bctx.globalCompositeOperation = 'source-over';
    }
    bctx.restore();
    c.drawImage(buf, 0, 0, env.W, env.H);
  }

  // 이펙트
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.t += dt;
    if (e.t >= e.life) { effects.splice(i, 1); continue; }
  }
  for (const e of effects) {
    const p = clamp(e.t / e.life);
    c.save();
    if (FX[e.k]) FX[e.k](c, e, p);
    c.restore();
  }

  c.restore();
  requestAnimationFrame(frame);
}

/* ---------------- 질문 ---------------- */
function newProblem() {
  const mode = S.mode === 'mix' ? (Math.random() < 0.5 ? 'add' : 'sub') : S.mode;
  let a, b, op, answer, key, guard = 0;
  do {
    if (mode === 'add') {
      a = randInt(A_MIN, A_MAX);
      b = randInt(B_MIN, B_MAX);
      op = '+';
      answer = a + b;
    } else {
      // 한 자리수 - 한 자리수, 음수가 나오지 않게 A >= B
      a = randInt(A_MIN, A_MAX);
      b = randInt(A_MIN, A_MAX);
      while (b > a) {
        a = randInt(A_MIN, A_MAX);
        b = randInt(A_MIN, A_MAX);
      }
      op = '-';
      answer = a - b;
    }
    key = a + op + b;
    guard++;
  } while (key === S.lastProblem && guard < 40);
  S.lastProblem = key;
  S.cur = { a, b, op, answer, mode };
  qaEl.textContent = a;
  qopEl.textContent = op;
  qopEl.style.color = op === '+' ? '#8fd7ff' : '#ffb066';
  qbEl.textContent = b;
  qansEl.textContent = '?';
}

function flashClass(el, cls) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
}

/* ---------------- HUD ---------------- */
function updateHud() {
  hudCombo.textContent = S.combo;
  hudKills.textContent = S.kills;
  hudBest.textContent = S.bestCombo;
  hudCombo.classList.toggle('hot', S.combo >= 10);
  const m = S.monster;
  if (m) {
    const ratio = clamp(m.hp / m.maxHp);
    hpFill.style.width = (ratio * 100).toFixed(1) + '%';
    hpFill.className = ratio > 0.5 ? '' : ratio > 0.22 ? 'warn' : 'danger';
    hpText.textContent = Math.max(0, Math.ceil(m.hp)) + ' / ' + m.maxHp;
    const hpBox = hpFill.parentElement;
    hpBox.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    mnameEl.textContent = m.name;
    stageEl.textContent = 'STAGE ' + S.stage;
  }
  const tier = tierFor(Math.max(1, S.combo));
  tierHint.textContent = S.combo > 0
    ? '콤보 ' + S.combo + ' · ' + tier.name + ' 기술'
    : '콤보를 쌓으면 강력한 기술이 터져!';
}

function tierFor(combo) {
  for (const t of TIERS) if (combo >= t.min && combo <= t.max) return t;
  return TIERS[0];
}

/* ---------------- 배너/팝업 ---------------- */
let bannerNode = bannerEl;
function mountBanner(el) {
  if (bannerNode && bannerNode.parentNode) bannerNode.replaceWith(el);
  else battleEl.appendChild(el);
  bannerNode = el;
}

function showBanner(tech, isNew) {
  const el = document.createElement('div');
  el.className = 'banner show';
  const tier = TIERS.find((t) => t.key === tech.tier) || TIERS[0];
  const elInfo = ELEMENTS[tech.el] || { name: '기술', color: '#ffffff' };
  const name = document.createElement('div');
  name.className = 'tname';
  name.textContent = tech.name;
  name.style.color = tier.color;
  const meta = document.createElement('div');
  meta.className = 'tmeta';
  const b1 = document.createElement('span');
  b1.className = 'badge';
  b1.style.background = tier.color;
  b1.textContent = tier.name;
  const b2 = document.createElement('span');
  b2.className = 'elem';
  b2.textContent = elInfo.name + (isNew ? ' · NEW!' : '');
  meta.appendChild(b1); meta.appendChild(b2);
  el.appendChild(name); el.appendChild(meta);
  mountBanner(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 800);
}

function showToast(text, info) {
  toastEl.textContent = text;
  toastEl.classList.toggle('info', !!info);
  flashClass(toastEl, 'show');
}

function popText(text, color, small) {
  const el = document.createElement('div');
  el.className = 'pop' + (small ? ' small' : '');
  el.style.color = color || '#ffffff';
  el.style.left = (46 + Math.random() * 14) + '%';
  el.style.top = (32 + Math.random() * 12) + '%';
  el.textContent = text;
  popsEl.appendChild(el);
  setTimeout(() => el.remove(), 900);
}

/* ---------------- 정답 처리 ---------------- */
function answer(value) {
  if (!S.started || S.busy || !S.monster) return;
  if (value === S.cur.answer) onCorrect();
  else onWrong();
}

function pickTechnique(tier) {
  const pool = TECHNIQUES.filter((t) => t.tier === tier.key);
  let tech = pool[0], guard = 0;
  do {
    tech = pool[Math.floor(Math.random() * pool.length)];
    guard++;
  } while (tech.id === S.lastTechId && guard < 20);
  S.lastTechId = tech.id;
  return tech;
}

function castFx(tech) {
  tech.fx.forEach((f) => {
    if (f.at) setTimeout(() => spawnFx(f), f.at);
    else spawnFx(f);
  });
}

function onCorrect() {
  S.combo += 1;
  if (S.combo > S.bestCombo) S.bestCombo = S.combo;
  const tier = tierFor(S.combo);
  const tech = pickTechnique(tier);
  const isNew = !S.unlocked.has(tech.id);
  if (isNew) {
    S.unlocked.add(tech.id);
    Save.data.unlocked = Array.from(S.unlocked);
    renderCodexCount();
  }
  Save.data.bestCombo = S.bestCombo;
  Save.persist();

  const dmg = Math.round(tier.dmg * (1 + Math.min(S.combo, 30) * 0.045));
  const m = S.monster;
  m.hp = Math.max(0, m.hp - dmg);
  m.flash = 1;
  m.squash = 1;
  m.knock = 1;
  S.shake = Math.min(18, 6 + S.combo * 0.5);

  Sound.tech(tech);
  castFx(tech);
  showBanner(tech, isNew);
  popText('-' + dmg, '#ffffff');
  if (S.combo >= 3) popText(S.combo + ' COMBO', tier.color, true);

  qansEl.textContent = String(S.cur.answer);
  flashClass(questionEl, 'flashGood');
  popHudCombo();

  updateHud();

  if (m.hp <= 0) {
    killMonster();
  } else {
    newProblem();
  }
}

function popHudCombo() {
  hudCombo.classList.remove('pop');
  void hudCombo.offsetWidth;
  hudCombo.classList.add('pop');
}

function onWrong() {
  S.combo = 0;
  Save.persist();
  Sound.block();
  spawnFx({ k: 'shield' });
  S.shake = 5;
  showToast('방어막에 막혔어! 다시!');
  flashClass(questionEl, 'flashBad');
  updateHud();
}

function killMonster() {
  S.busy = true;
  const m = S.monster;
  m.dying = true;
  S.kills += 1;
  Save.data.kills = S.kills;
  Save.persist();
  Sound.kill();
  spawnFx({ k: 'impactStar', size: 2.2, life: 700 });
  spawnFx({ k: 'shockring', r: 3, life: 760 });
  spawnFx({ k: 'spark', n: 40, life: 900 });
  spawnFx({ k: 'flames', n: 14, life: 900 });
  spawnFx({ k: 'flash', a: 0.55, life: 420 });
  S.shake = 20;

  const el = document.createElement('div');
  el.className = 'banner clear show';
  const name = document.createElement('div');
  name.className = 'tname';
  name.textContent = 'CLEAR!';
  el.appendChild(name);
  mountBanner(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 900);

  padEl.classList.add('locked');
  updateHud();

  setTimeout(() => {
    S.stage += 1;
    S.monster = makeMonster(S.stage);
    S.busy = false;
    padEl.classList.remove('locked');
    updateHud();
    newProblem();
  }, 900);
}

/* ---------------- 패드 ---------------- */
function buildPad() {
  padEl.innerHTML = '';
  for (let n = PAD_MIN; n <= PAD_MAX; n++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ans';
    b.dataset.n = String(n);
    b.textContent = String(n);
    b.setAttribute('aria-label', n + ' 선택');
    b.addEventListener('click', () => {
      if (!S.started || S.busy) return;
      const correct = n === S.cur.answer;
      if (correct) {
        b.classList.add('good');
        setTimeout(() => b.classList.remove('good'), 220);
      } else {
        b.classList.add('bad');
        setTimeout(() => b.classList.remove('bad'), 300);
      }
      answer(n);
    });
    padEl.appendChild(b);
  }
}

/* ---------------- 문제 모드 ---------------- */
function applyModeUi() {
  const m = MODES[S.mode] || MODES.add;
  modeIcon.textContent = m.icon;
  modeName.textContent = m.short;
  document.querySelectorAll('.seg-btn, .mode-opt').forEach((b) => {
    b.classList.toggle('on', b.dataset.mode === S.mode);
  });
}

function setMode(key, quiet) {
  if (!MODES[key]) return;
  S.mode = key;
  Save.data.mode = key;
  Save.persist();
  applyModeUi();
  if (S.started && !quiet) {
    newProblem();
    showToast(MODES[key].icon + ' ' + MODES[key].label + ' 모드!', true);
  }
}

function openMode() { modeModal.hidden = false; applyModeUi(); }
function closeMode() { modeModal.hidden = true; }

/* ---------------- 기술 도감 ---------------- */
function renderCodexCount() {
  const total = TECHNIQUES.length;
  codexCountEl.textContent = S.unlocked.size + '/' + total;
  codexTitleCountEl.textContent = S.unlocked.size + '/' + total;
}

function renderCodex() {
  codexListEl.innerHTML = '';
  for (const tier of TIERS) {
    for (const tech of TECHNIQUES.filter((t) => t.tier === tier.key)) {
      const unlocked = S.unlocked.has(tech.id);
      const card = document.createElement('div');
      card.className = 'card' + (unlocked ? '' : ' locked');
      const n = document.createElement('div');
      n.className = 'cn';
      n.textContent = unlocked ? tech.name : '???';
      const m = document.createElement('div');
      m.className = 'cm';
      const dot = document.createElement('span');
      dot.className = 'dot';
      dot.style.background = unlocked ? (ELEMENTS[tech.el] || {}).color || tier.color : '#4a5678';
      const label = document.createElement('span');
      label.textContent = unlocked
        ? tier.name + ' · ' + ((ELEMENTS[tech.el] || {}).name || '')
        : tier.name + ' · 콤보 ' + tier.min + (tier.max > 900 ? '+' : '~' + tier.max);
      m.appendChild(dot); m.appendChild(label);
      card.appendChild(n); card.appendChild(m);
      codexListEl.appendChild(card);
    }
  }
}

function openCodex() {
  renderCodex();
  codexModal.hidden = false;
}

function closeCodex() { codexModal.hidden = true; }

/* ---------------- 키보드 ---------------- */
let digitTimer = null;
function handleDigit(d) {
  if (!S.started || S.busy) return;
  if (d === '1') {
    // 10~14를 만들기 위해 잠시 기다린다. 800ms 안에 다음 숫자가 없으면 1로 답한다.
    S.pendingDigit = '1';
    qansEl.textContent = '1_';
    clearTimeout(digitTimer);
    digitTimer = setTimeout(() => {
      S.pendingDigit = null;
      if (S.started && !S.busy) answer(1);
    }, 800);
    return;
  }
  if (S.pendingDigit === '1') {
    const two = parseInt('1' + d, 10);
    clearTimeout(digitTimer);
    S.pendingDigit = null;
    if (two >= 10 && two <= PAD_MAX) { answer(two); return; }
    qansEl.textContent = '?';
  }
  const v = parseInt(d, 10);
  if (v >= PAD_MIN && v <= PAD_MAX) answer(v);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeCodex(); closeMode(); return; }
  if (e.key >= '0' && e.key <= '9') { handleDigit(e.key); e.preventDefault(); }
});

/* ---------------- 시작 ---------------- */
function startGame() {
  Sound.init();
  Sound.resume();
  Sound.start();
  S.started = true;
  S.busy = false;
  S.stage = 1;
  S.combo = 0;
  S.monster = makeMonster(1);
  effects = [];
  startScreen.hidden = true;
  updateHud();
  newProblem();
  setTimeout(() => { S.monster.enter = 0; }, 0);
}

function toggleMute() {
  Sound.init();
  Sound.muted = !Sound.muted;
  Save.data.muted = Sound.muted;
  Save.persist();
  Sound.applyMute();
  muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-pressed', String(Sound.muted));
}

/* ---------------- 초기화 ---------------- */
function init() {
  Save.load();
  S.mode = MODES[Save.data.mode] ? Save.data.mode : 'add';
  S.unlocked = new Set(Save.data.unlocked.filter((id) => TECHNIQUES.some((t) => t.id === id)));
  S.bestCombo = Save.data.bestCombo;
  S.kills = Save.data.kills;
  Sound.muted = !!Save.data.muted;
  muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-pressed', String(Sound.muted));

  $('recBest').textContent = S.bestCombo;
  $('recKills').textContent = S.kills;

  buildPad();
  renderCodexCount();
  applyModeUi();
  resizeCanvas();
  updateHud();

  startBtn.addEventListener('click', startGame);
  muteBtn.addEventListener('click', toggleMute);
  codexBtn.addEventListener('click', openCodex);
  $('codexClose').addEventListener('click', closeCodex);
  codexModal.addEventListener('click', (e) => { if (e.target === codexModal) closeCodex(); });

  modeBtn.addEventListener('click', openMode);
  $('modeClose').addEventListener('click', closeMode);
  modeModal.addEventListener('click', (e) => { if (e.target === modeModal) closeMode(); });
  document.querySelectorAll('.mode-opt').forEach((b) => {
    b.addEventListener('click', () => { setMode(b.dataset.mode); closeMode(); });
  });
  document.querySelectorAll('.seg-btn').forEach((b) => {
    b.addEventListener('click', () => setMode(b.dataset.mode, true));
  });

  window.addEventListener('resize', () => { resizeCanvas(); });
  window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 250));
  document.addEventListener('visibilitychange', () => { lastFrame = 0; });
  // iOS 등에서 첫 터치로 오디오 잠금 해제
  const unlock = () => { Sound.init(); Sound.resume(); };
  document.addEventListener('pointerdown', unlock, { once: true });

  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

/* ---------------- 검증용 읽기 전용 정보 ---------------- */
function allProblems() {
  const out = [];
  for (let a = A_MIN; a <= A_MAX; a++) {
    for (let b = B_MIN; b <= B_MAX; b++) out.push({ mode: 'add', a, b, op: '+', answer: a + b });
    for (let b = A_MIN; b <= a; b++) out.push({ mode: 'sub', a, b, op: '-', answer: a - b });
  }
  return out;
}

window.MMW = {
  version: '1.1.0',
  techniqueCount: TECHNIQUES.length,
  techniques: TECHNIQUES.map((t) => ({ id: t.id, name: t.name, tier: t.tier, el: t.el, fx: t.fx.length })),
  tiers: TIERS.map((t) => ({ key: t.key, name: t.name, min: t.min, max: t.max })),
  modes: Object.keys(MODES),
  range: {
    a: [A_MIN, A_MAX],
    add: { b: [B_MIN, B_MAX], answer: [2, 14] },
    sub: { b: [A_MIN, A_MAX], answer: [0, A_MAX - 1] },
    answers: [PAD_MIN, PAD_MAX]
  },
  problems: allProblems(),
  tierFor,
  state() {
    return {
      started: S.started, busy: S.busy, mode: S.mode, stage: S.stage, kills: S.kills,
      combo: S.combo, bestCombo: S.bestCombo,
      hp: S.monster ? Math.round(S.monster.hp) : null,
      maxHp: S.monster ? S.monster.maxHp : null,
      monster: S.monster ? S.monster.name : null,
      question: { a: S.cur.a, b: S.cur.b, op: S.cur.op, answer: S.cur.answer },
      unlocked: S.unlocked.size,
      effects: effects.length
    };
  }
};

init();
})();
