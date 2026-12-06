/* =========================================================================
   거대 괴물 격파! 수학 워밍업 v2.0
   - 덧셈/뺄셈/섞어 풀기 · 0~14 대형 패드 · Web Audio 자체 합성
   - 괴물 105종(모래 괴물 포함) · 기술 108종 · 초화려 다중 레이어 이펙트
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

const ART = window.MonsterArt;
const FXM = window.MMWFX;

/* ---------------- 상수 ---------------- */
const A_MIN = 1, A_MAX = 9, B_MIN = 1, B_MAX = 5;
const SAVE_KEY = 'mmw.save.v2';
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
  holy:   { name: '성스러움', color: '#fff6c8' },
  time:   { name: '시공',   color: '#d8c8ff' },
  sand:   { name: '모래',   color: '#f0d29a' },
  plant:  { name: '식물',   color: '#9bff9b' },
  crystal:{ name: '보석',   color: '#ff9dea' },
  machine:{ name: '기계',   color: '#9fd8e8' },
  poison: { name: '독',     color: '#b6ff6b' },
  star:   { name: '별',     color: '#ffe066' }
};

/* ---------------- 108가지 기술 ---------------- */
const TECHNIQUES = [
  /* ===== 기본 (콤보 1~2) — 12 ===== */
  { id: 'b01', name: '짧은 참격', tier: 'basic', el: 'sword', fx: [{ k: 'slash', angle: -0.55, span: 1.5 }, { k: 'spark', n: 14, at: 40 }] },
  { id: 'b02', name: '십자 베기', tier: 'basic', el: 'twin', fx: [{ k: 'slash', angle: -0.8, span: 1.7 }, { k: 'slash', angle: 0.8, span: 1.7, at: 70 }] },
  { id: 'b03', name: '정면 찌르기', tier: 'basic', el: 'sword', fx: [{ k: 'thrust' }, { k: 'impactStar', at: 110, size: 0.9 }] },
  { id: 'b04', name: '주먹 강타', tier: 'basic', el: 'fist', fx: [{ k: 'impactStar', size: 1.15 }, { k: 'shockring', at: 60, r: 1.5 }] },
  { id: 'b05', name: '돌팔매', tier: 'basic', el: 'earth', fx: [{ k: 'rocks', n: 3 }, { k: 'spark', n: 10, at: 90 }] },
  { id: 'b06', name: '물방울 참격', tier: 'basic', el: 'water', fx: [{ k: 'wave' }, { k: 'spark', n: 12, at: 120, color: '#9fdcff' }] },
  { id: 'b07', name: '불씨 튀기기', tier: 'basic', el: 'fire', fx: [{ k: 'flames', n: 5 }, { k: 'spark', n: 10, at: 80, color: '#ffcf8a' }] },
  { id: 'b08', name: '얼음 송곳', tier: 'basic', el: 'ice', fx: [{ k: 'shards', n: 3 }, { k: 'spark', n: 10, at: 100, color: '#dffaff' }] },
  { id: 'b09', name: '바람 베기', tier: 'basic', el: 'wind', fx: [{ k: 'streaks', n: 8 }, { k: 'slash', angle: -0.2, span: 1.2, at: 90 }] },
  { id: 'b10', name: '모래 알갱이', tier: 'basic', el: 'sand', fx: [{ k: 'sandStorm', n: 46 }, { k: 'spark', n: 10, at: 90, color: '#e8c48a' }] },
  { id: 'b11', name: '잎사귀 참격', tier: 'basic', el: 'plant', fx: [{ k: 'petals', n: 16 }, { k: 'slash', angle: -0.5, span: 1.3, at: 70 }] },
  { id: 'b12', name: '전기 찌르기', tier: 'basic', el: 'thunder', fx: [{ k: 'bolt' }, { k: 'spark', n: 12, at: 80 }] },

  /* ===== 연타 (콤보 3~5) — 18 ===== */
  { id: 'c01', name: '삼연속 참격', tier: 'combo', el: 'sword', fx: [{ k: 'slash', angle: -0.7, span: 1.6 }, { k: 'slash', angle: 0, at: 90 }, { k: 'slash', angle: 0.7, at: 180 }] },
  { id: 'c02', name: '폭풍 연격', tier: 'combo', el: 'fist', fx: [{ k: 'impactStar', size: 0.8 }, { k: 'impactStar', size: 0.9, ox: -40, oy: 20, at: 90 }, { k: 'impactStar', size: 0.9, ox: 40, oy: -20, at: 170 }, { k: 'spark', n: 24, at: 80 }] },
  { id: 'c03', name: '쌍검 난무', tier: 'combo', el: 'twin', fx: [{ k: 'slash', angle: -0.9, span: 1.9 }, { k: 'slash', angle: 0.9, span: 1.9, at: 80 }, { k: 'slash', angle: -0.2, span: 1.4, at: 160 }] },
  { id: 'c04', name: '질풍 돌진', tier: 'combo', el: 'wind', fx: [{ k: 'streaks' }, { k: 'slash', angle: -0.1, span: 1.2, at: 90 }, { k: 'spark', n: 18, at: 110 }] },
  { id: 'c05', name: '연쇄 충격파', tier: 'combo', el: 'impact', fx: [{ k: 'shockring', r: 1.2 }, { k: 'shockring', r: 1.7, at: 130 }, { k: 'shockring', r: 2.2, at: 260 }] },
  { id: 'c06', name: '별똥 연타', tier: 'combo', el: 'light', fx: [{ k: 'meteor', ox: 0 }, { k: 'meteor', ox: 60, at: 110 }, { k: 'meteor', ox: -60, at: 220 }] },
  { id: 'c07', name: '회전 베기', tier: 'combo', el: 'sword', fx: [{ k: 'spin' }, { k: 'spark', n: 16, at: 120 }] },
  { id: 'c08', name: '모래 세례', tier: 'combo', el: 'sand', fx: [{ k: 'sandStorm', n: 80 }, { k: 'sandPillar', n: 3, at: 80 }, { k: 'spark', n: 16, at: 140, color: '#e8c48a' }] },
  { id: 'c09', name: '가시 덩굴', tier: 'combo', el: 'plant', fx: [{ k: 'petals', n: 26 }, { k: 'crystalBloom', n: 6, at: 80, color: '#9bff9b' }] },
  { id: 'c10', name: '얼음 파편', tier: 'combo', el: 'ice', fx: [{ k: 'shards', n: 6 }, { k: 'iceNova', at: 110 }] },
  { id: 'c11', name: '불꽃 연타', tier: 'combo', el: 'fire', fx: [{ k: 'flames', n: 9 }, { k: 'fireRing', at: 100, r: 0.8 }, { k: 'spark', n: 18, at: 160, color: '#ffcf8a' }] },
  { id: 'c12', name: '물대포', tier: 'combo', el: 'water', fx: [{ k: 'geyser', n: 2 }, { k: 'wave', at: 120 }, { k: 'spark', n: 18, at: 200, color: '#9fdcff' }] },
  { id: 'c13', name: '번개 연쇄', tier: 'combo', el: 'thunder', fx: [{ k: 'bolt' }, { k: 'bolt', ox: -70, at: 90 }, { k: 'bolt', ox: 70, at: 180 }, { k: 'spark', n: 20, at: 120 }] },
  { id: 'c14', name: '충격 박수', tier: 'combo', el: 'impact', fx: [{ k: 'sonic' }, { k: 'shockring', r: 1.6, at: 90 }, { k: 'spark', n: 20, at: 120 }] },
  { id: 'c15', name: '돌진 박치기', tier: 'combo', el: 'earth', fx: [{ k: 'thrust' }, { k: 'rocks', n: 5, at: 80 }, { k: 'quake', at: 140 }] },
  { id: 'c16', name: '그림자 할퀴기', tier: 'combo', el: 'dark', fx: [{ k: 'claw' }, { k: 'shadowSpikes', n: 5, at: 100 }] },
  { id: 'c17', name: '수정 파편', tier: 'combo', el: 'crystal', fx: [{ k: 'crystalBloom', n: 7 }, { k: 'shards', n: 5, at: 110 }] },
  { id: 'c18', name: '기계 펀치', tier: 'combo', el: 'machine', fx: [{ k: 'impactStar', size: 1 }, { k: 'impactStar', size: 0.85, ox: -46, at: 90 }, { k: 'spark', n: 22, at: 110, color: '#9fd8e8' }] },

  /* ===== 속성 (콤보 6~9) — 30 ===== */
  { id: 'e01', name: '번개 일격', tier: 'element', el: 'thunder', fx: [{ k: 'bolt' }, { k: 'spark', n: 24, at: 90 }] },
  { id: 'e02', name: '얼음 창', tier: 'element', el: 'ice', fx: [{ k: 'shards', n: 7 }, { k: 'spark', n: 20, at: 120, color: '#dffaff' }] },
  { id: 'e03', name: '화염 폭발', tier: 'element', el: 'fire', fx: [{ k: 'flames', n: 14 }, { k: 'shockring', r: 1.5, at: 90, color: '#ffb066' }, { k: 'flash', a: 0.18, at: 60, life: 240, color: '#ffb066' }] },
  { id: 'e04', name: '대지 강타', tier: 'element', el: 'earth', fx: [{ k: 'rocks', n: 8 }, { k: 'quake', at: 60 }] },
  { id: 'e05', name: '회오리 참격', tier: 'element', el: 'wind', fx: [{ k: 'whirl' }, { k: 'slash', angle: -1.2, span: 2.2, at: 90 }] },
  { id: 'e06', name: '물의 파도', tier: 'element', el: 'water', fx: [{ k: 'wave' }, { k: 'geyser', n: 3, at: 140 }, { k: 'spark', n: 22, at: 150, color: '#9fdcff' }] },
  { id: 'e07', name: '빛의 화살', tier: 'element', el: 'light', fx: [{ k: 'arrows', n: 11 }, { k: 'impactStar', size: 0.8, at: 100 }] },
  { id: 'e08', name: '그림자 찌르기', tier: 'element', el: 'dark', fx: [{ k: 'shadowSpikes', n: 9 }, { k: 'spark', n: 18, at: 100, color: '#c08bff' }] },
  { id: 'e09', name: '모래 폭풍', tier: 'element', el: 'sand', fx: [{ k: 'sandStorm', n: 130 }, { k: 'sandPillar', n: 4, at: 90 }, { k: 'flash', a: 0.16, at: 60, life: 320, color: '#f0c37a' }] },
  { id: 'e10', name: '사구 강타', tier: 'element', el: 'sand', fx: [{ k: 'sandPillar', n: 6 }, { k: 'rocks', n: 6, at: 100, color: '#d9a86a' }, { k: 'quake', at: 140 }] },
  { id: 'e11', name: '모래 칼날', tier: 'element', el: 'sand', fx: [{ k: 'sandStorm', n: 70 }, { k: 'slash', angle: -0.6, span: 2, at: 60 }, { k: 'slash', angle: 0.6, span: 2, at: 150 }] },
  { id: 'e12', name: '가시 폭풍', tier: 'element', el: 'plant', fx: [{ k: 'petals', n: 40 }, { k: 'whirl', at: 60 }, { k: 'spark', n: 20, at: 160, color: '#9bff9b' }] },
  { id: 'e13', name: '꽃잎 칼날', tier: 'element', el: 'plant', fx: [{ k: 'petals', n: 30 }, { k: 'slash', angle: -0.9, span: 2.1, at: 80 }, { k: 'slash', angle: 0.9, span: 2.1, at: 180 }] },
  { id: 'e14', name: '수정 방출', tier: 'element', el: 'crystal', fx: [{ k: 'crystalBloom', n: 11 }, { k: 'shards', n: 7, at: 100 }, { k: 'flash', a: 0.15, at: 120, life: 260, color: '#ff9dea' }] },
  { id: 'e15', name: '보석 광선', tier: 'element', el: 'crystal', fx: [{ k: 'prism' }, { k: 'beam', at: 120 }, { k: 'spark', n: 22, at: 220, color: '#ffd0f8' }] },
  { id: 'e16', name: '용암 분출', tier: 'element', el: 'fire', fx: [{ k: 'lavaBurst', n: 5 }, { k: 'flames', n: 12, at: 120 }, { k: 'flash', a: 0.2, at: 100, life: 300, color: '#ff7a2a' }] },
  { id: 'e17', name: '화염 회오리', tier: 'element', el: 'fire', fx: [{ k: 'fireRing' }, { k: 'whirl', at: 80, color: '#ffb066' }, { k: 'flames', n: 10, at: 200 }] },
  { id: 'e18', name: '얼음 결정', tier: 'element', el: 'ice', fx: [{ k: 'iceNova' }, { k: 'shards', n: 8, at: 100 }, { k: 'spark', n: 24, at: 200, color: '#e3fbff' }] },
  { id: 'e19', name: '서리 폭풍', tier: 'element', el: 'ice', fx: [{ k: 'streaks', color: '#dffaff' }, { k: 'iceNova', at: 90 }, { k: 'tornado', at: 160, color: '#dffaff' }] },
  { id: 'e20', name: '뇌전 창', tier: 'element', el: 'thunder', fx: [{ k: 'thrust', color: '#bde3ff' }, { k: 'bolt', at: 60 }, { k: 'spark', n: 22, at: 100 }] },
  { id: 'e21', name: '번개 우리', tier: 'element', el: 'thunder', fx: [{ k: 'boltCage' }, { k: 'shockring', r: 1.6, at: 100 }, { k: 'spark', n: 26, at: 160 }] },
  { id: 'e22', name: '성광 폭발', tier: 'element', el: 'star', fx: [{ k: 'nova' }, { k: 'starBarrage', n: 22, at: 90 }, { k: 'flash', a: 0.2, at: 80, life: 300, color: '#ffe066' }] },
  { id: 'e23', name: '유성 파편', tier: 'element', el: 'space', fx: [{ k: 'meteorShower', n: 5 }, { k: 'spark', n: 24, at: 260 }] },
  { id: 'e24', name: '진공 참격', tier: 'element', el: 'wind', fx: [{ k: 'vacuum' }, { k: 'slash', angle: 0, span: 2.3, at: 70 }, { k: 'spark', n: 22, at: 180 }] },
  { id: 'e25', name: '충격파 연쇄', tier: 'element', el: 'impact', fx: [{ k: 'ringBarrage', n: 5 }, { k: 'shockring', r: 2, at: 180 }, { k: 'sonic', at: 100 }] },
  { id: 'e26', name: '기계 광선', tier: 'element', el: 'machine', fx: [{ k: 'beam', color: '#9fd8e8' }, { k: 'prism', at: 100 }, { k: 'spark', n: 20, at: 200, color: '#9fd8e8' }] },
  { id: 'e27', name: '독안개', tier: 'element', el: 'poison', fx: [{ k: 'poisonCloud', n: 34 }, { k: 'spark', n: 18, at: 160, color: '#b6ff6b' }] },
  { id: 'e28', name: '성운 소용돌이', tier: 'element', el: 'space', fx: [{ k: 'galaxy' }, { k: 'whirl', at: 80, color: '#b3a8ff' }] },
  { id: 'e29', name: '오로라 참격', tier: 'element', el: 'holy', fx: [{ k: 'aurora' }, { k: 'slash', angle: -0.5, span: 2.2, at: 90, color: '#c8ffe0' }] },
  { id: 'e30', name: '대지 진동', tier: 'element', el: 'earth', fx: [{ k: 'quake' }, { k: 'rocks', n: 9, at: 80 }, { k: 'shockring', r: 1.9, at: 120, color: '#d9b07a' }] },

  /* ===== 초필살 (콤보 10~14) — 24 ===== */
  { id: 'u01', name: '낙뢰 폭풍', tier: 'ultimate', el: 'thunder', fx: [{ k: 'bolt' }, { k: 'bolt', ox: -80, at: 70 }, { k: 'bolt', ox: 80, at: 140 }, { k: 'bolt', ox: 30, at: 210 }, { k: 'flash', a: 0.35, at: 40, life: 300 }] },
  { id: 'u02', name: '빙결 대검', tier: 'ultimate', el: 'ice', fx: [{ k: 'giantSword' }, { k: 'shards', n: 8, at: 260 }, { k: 'iceNova', at: 300 }] },
  { id: 'u03', name: '메테오 스트라이크', tier: 'ultimate', el: 'fire', fx: [{ k: 'meteor' }, { k: 'meteor', ox: 70, at: 90 }, { k: 'meteor', ox: -70, at: 180 }, { k: 'flames', n: 10, at: 260 }, { k: 'flash', a: 0.22, at: 240, life: 300, color: '#ffb066' }] },
  { id: 'u04', name: '대지 진동', tier: 'ultimate', el: 'earth', fx: [{ k: 'quake' }, { k: 'rocks', n: 11, at: 60 }, { k: 'shockring', r: 2.3, at: 120, color: '#d9b07a' }] },
  { id: 'u05', name: '진공 참격', tier: 'ultimate', el: 'wind', fx: [{ k: 'vacuum' }, { k: 'slash', angle: 0, span: 2.4, at: 60 }, { k: 'spark', n: 26, at: 200 }] },
  { id: 'u06', name: '성광 난무', tier: 'ultimate', el: 'light', fx: [{ k: 'starBarrage', n: 26 }, { k: 'starBarrage', n: 18, at: 200 }, { k: 'nova', at: 260 }] },
  { id: 'u07', name: '심연의 손아귀', tier: 'ultimate', el: 'dark', fx: [{ k: 'claw' }, { k: 'shadowSpikes', n: 11, at: 80 }, { k: 'flash', a: 0.25, at: 0, life: 300, color: '#c08bff' }] },
  { id: 'u08', name: '레이저 캐논', tier: 'ultimate', el: 'machine', fx: [{ k: 'beam' }, { k: 'impactStar', size: 1, at: 120 }, { k: 'flash', a: 0.2, at: 100, life: 260, color: '#9fd8e8' }] },
  { id: 'u09', name: '모래 대재앙', tier: 'ultimate', el: 'sand', fx: [{ k: 'sandStorm', n: 190 }, { k: 'sandPillar', n: 6, at: 90 }, { k: 'tornado', at: 180, color: '#e8c48a' }, { k: 'flash', a: 0.22, at: 120, life: 340, color: '#f0c37a' }] },
  { id: 'u10', name: '사막의 심판', tier: 'ultimate', el: 'sand', fx: [{ k: 'sandPillar', n: 8 }, { k: 'rocks', n: 9, at: 100, color: '#d9a86a' }, { k: 'quake', at: 150 }, { k: 'sandStorm', n: 90, at: 200 }] },
  { id: 'u11', name: '모래 폭풍검', tier: 'ultimate', el: 'sand', fx: [{ k: 'giantSword', color: '#ffe0a8' }, { k: 'sandStorm', n: 120, at: 60 }, { k: 'sandPillar', n: 4, at: 240 }] },
  { id: 'u12', name: '용암 분화', tier: 'ultimate', el: 'fire', fx: [{ k: 'lavaBurst', n: 7 }, { k: 'meteorShower', n: 6, at: 100 }, { k: 'flash', a: 0.28, at: 140, life: 320, color: '#ff7a2a' }] },
  { id: 'u13', name: '지옥불 회오리', tier: 'ultimate', el: 'fire', fx: [{ k: 'fireRing' }, { k: 'tornado', at: 80, color: '#ff8a2a' }, { k: 'flames', n: 16, at: 220 }] },
  { id: 'u14', name: '빙하 붕괴', tier: 'ultimate', el: 'ice', fx: [{ k: 'pillars', color: '#dffaff' }, { k: 'shards', n: 10, at: 120 }, { k: 'iceNova', at: 260 }, { k: 'flash', a: 0.2, at: 240, life: 300, color: '#dffaff' }] },
  { id: 'u15', name: '눈보라', tier: 'ultimate', el: 'ice', fx: [{ k: 'tornado', color: '#e3fbff' }, { k: 'iceNova', at: 140 }, { k: 'streaks', n: 18, at: 100, color: '#e3fbff' }] },
  { id: 'u16', name: '천둥 폭풍', tier: 'ultimate', el: 'thunder', fx: [{ k: 'lightningStorm' }, { k: 'boltCage', at: 120 }, { k: 'flash', a: 0.4, at: 100, life: 300 }] },
  { id: 'u17', name: '뇌신 강림', tier: 'ultimate', el: 'thunder', fx: [{ k: 'boltCage' }, { k: 'lightningStorm', at: 80 }, { k: 'supernova', at: 260, color: '#bde3ff' }, { k: 'flash', a: 0.45, at: 220, life: 320 }] },
  { id: 'u18', name: '대지 분열', tier: 'ultimate', el: 'earth', fx: [{ k: 'quake' }, { k: 'shatter', at: 80 }, { k: 'rocks', n: 12, at: 120 }, { k: 'shockring', r: 2.4, at: 200, color: '#d9b07a' }] },
  { id: 'u19', name: '성검 소환', tier: 'ultimate', el: 'holy', fx: [{ k: 'swordRain', n: 10 }, { k: 'flash', a: 0.26, at: 220, life: 300, color: '#fff6c8' }] },
  { id: 'u20', name: '별의 심판', tier: 'ultimate', el: 'star', fx: [{ k: 'starBarrage', n: 24 }, { k: 'meteorShower', n: 5, at: 120 }, { k: 'starburst', at: 240 }] },
  { id: 'u21', name: '은하수 폭포', tier: 'ultimate', el: 'space', fx: [{ k: 'pillars', color: '#b3a8ff' }, { k: 'galaxy', at: 100 }, { k: 'starBarrage', n: 18, at: 240 }] },
  { id: 'u22', name: '수정 만개', tier: 'ultimate', el: 'crystal', fx: [{ k: 'crystalBloom', n: 14 }, { k: 'prism', at: 120 }, { k: 'shards', n: 9, at: 240 }] },
  { id: 'u23', name: '꽃의 광란', tier: 'ultimate', el: 'plant', fx: [{ k: 'petals', n: 60 }, { k: 'whirl', at: 80, color: '#9bff9b' }, { k: 'crystalBloom', n: 8, at: 180, color: '#9bff9b' }] },
  { id: 'u24', name: '기계 폭격', tier: 'ultimate', el: 'machine', fx: [{ k: 'meteorShower', n: 7 }, { k: 'prism', at: 140 }, { k: 'shockring', r: 2.2, at: 240, color: '#9fd8e8' }] },

  /* ===== 전설 (콤보 15~19) — 16 ===== */
  { id: 'l01', name: '무지개 슬래시', tier: 'legend', el: 'legend', fx: [{ k: 'rainbow' }, { k: 'spark', n: 32, at: 120 }, { k: 'shockring', r: 2, at: 200, color: '#ffffff' }] },
  { id: 'l02', name: '용의 일격', tier: 'legend', el: 'dragon', fx: [{ k: 'dragon' }, { k: 'flames', n: 12, at: 220 }, { k: 'shockring', r: 2, at: 240, color: '#ffd76e' }] },
  { id: 'l03', name: '천둥의 심판', tier: 'legend', el: 'thunder', fx: [{ k: 'lightningStorm' }, { k: 'bolt', ox: -90, at: 60 }, { k: 'bolt', ox: 90, at: 120 }, { k: 'supernova', at: 300, color: '#bde3ff' }, { k: 'flash', a: 0.45, life: 340 }] },
  { id: 'l04', name: '혜성 강타', tier: 'legend', el: 'space', fx: [{ k: 'comet' }, { k: 'shockring', r: 2.6, at: 260 }, { k: 'spark', n: 36, at: 280 }, { k: 'flash', a: 0.3, at: 260, life: 300, color: '#b3a8ff' }] },
  { id: 'l05', name: '성검 소환', tier: 'legend', el: 'holy', fx: [{ k: 'swordRain', n: 12 }, { k: 'pillars', at: 120, color: '#fff6c8' }, { k: 'flash', a: 0.35, at: 260, life: 320, color: '#fff6c8' }] },
  { id: 'l06', name: '시간 균열', tier: 'legend', el: 'time', fx: [{ k: 'rift' }, { k: 'shockring', r: 2.4, at: 120 }, { k: 'flash', a: 0.35, at: 120, life: 280 }, { k: 'spark', n: 26, at: 180, color: '#d8c8ff' }] },
  { id: 'l07', name: '모래 신의 분노', tier: 'legend', el: 'sand', fx: [{ k: 'sandStorm', n: 230 }, { k: 'sandPillar', n: 8, at: 100 }, { k: 'tornado', at: 160, color: '#e8c48a' }, { k: 'shockring', r: 2.6, at: 320, color: '#e8c48a' }, { k: 'flash', a: 0.3, at: 200, life: 340, color: '#f0c37a' }] },
  { id: 'l08', name: '사막의 왕관', tier: 'legend', el: 'sand', fx: [{ k: 'runeCircle', color: '#f0c37a' }, { k: 'sandPillar', n: 6, at: 80 }, { k: 'pillars', at: 180, color: '#e8c48a' }, { k: 'sandStorm', n: 160, at: 240 }] },
  { id: 'l09', name: '용암 대홍수', tier: 'legend', el: 'fire', fx: [{ k: 'lavaBurst', n: 9 }, { k: 'meteorShower', n: 9, at: 80 }, { k: 'fireRing', at: 240, r: 2 }, { k: 'flash', a: 0.4, at: 300, life: 360, color: '#ff7a2a' }] },
  { id: 'l10', name: '불의 심판', tier: 'legend', el: 'fire', fx: [{ k: 'supernova', color: '#ffb066' }, { k: 'fireRing', at: 100, r: 2.2 }, { k: 'flames', n: 20, at: 260 }, { k: 'flash', a: 0.35, at: 120, life: 320, color: '#ffb066' }] },
  { id: 'l11', name: '빙하 시대', tier: 'legend', el: 'ice', fx: [{ k: 'iceNova' }, { k: 'crystalBloom', n: 12, at: 100, color: '#dffaff' }, { k: 'pillars', at: 200, color: '#dffaff' }, { k: 'tornado', at: 280, color: '#e3fbff' }] },
  { id: 'l12', name: '뇌전의 왕', tier: 'legend', el: 'thunder', fx: [{ k: 'boltCage' }, { k: 'lightningStorm', at: 60 }, { k: 'nova', at: 240 }, { k: 'flash', a: 0.5, at: 240, life: 340 }] },
  { id: 'l13', name: '별의 탄생', tier: 'legend', el: 'star', fx: [{ k: 'nova' }, { k: 'starburst', at: 140 }, { k: 'starBarrage', n: 30, at: 240 }, { k: 'supernova', at: 380 }] },
  { id: 'l14', name: '은하 강림', tier: 'legend', el: 'space', fx: [{ k: 'galaxy' }, { k: 'pillars', at: 100, color: '#b3a8ff' }, { k: 'meteorShower', n: 8, at: 240 }, { k: 'flash', a: 0.32, at: 260, life: 340, color: '#b3a8ff' }] },
  { id: 'l15', name: '심연의 문', tier: 'legend', el: 'dark', fx: [{ k: 'voidRift' }, { k: 'eclipse', at: 80 }, { k: 'shadowSpikes', n: 13, at: 160 }, { k: 'flash', a: 0.3, at: 240, life: 300, color: '#c08bff' }] },
  { id: 'l16', name: '세계수 각성', tier: 'legend', el: 'plant', fx: [{ k: 'petals', n: 70 }, { k: 'pillars', at: 80, color: '#9bff9b' }, { k: 'aurora', at: 160 }, { k: 'nova', at: 300, color: '#c8ff9e' }] },

  /* ===== 궁극기 (콤보 20+) — 8 ===== */
  { id: 'a01', name: '블랙홀 붕괴', tier: 'apex', el: 'space', fx: [{ k: 'blackHole' }, { k: 'shockring', r: 2.8, at: 620 }, { k: 'supernova', at: 620 }, { k: 'flash', a: 0.5, at: 620, life: 320 }] },
  { id: 'a02', name: '은하 폭격', tier: 'apex', el: 'space', fx: [{ k: 'galaxy' }, { k: 'meteorShower', n: 12, at: 120 }, { k: 'pillars', at: 280, color: '#b3a8ff' }, { k: 'flash', a: 0.35, at: 260, life: 300, color: '#b3a8ff' }] },
  { id: 'a03', name: '차원 가르기', tier: 'apex', el: 'time', fx: [{ k: 'dimension' }, { k: 'rift', at: 120 }, { k: 'shatter', at: 160 }, { k: 'flash', a: 0.6, at: 380, life: 340 }] },
  { id: 'a04', name: '태초의 빛', tier: 'apex', el: 'holy', fx: [{ k: 'sunflare' }, { k: 'beam', at: 120 }, { k: 'supernova', at: 300 }, { k: 'flash', a: 0.55, at: 300, life: 360 }] },
  { id: 'a05', name: '종말의 모래시계', tier: 'apex', el: 'sand', fx: [{ k: 'sandStorm', n: 280 }, { k: 'sandPillar', n: 10, at: 100 }, { k: 'tornado', at: 160, color: '#e8c48a' }, { k: 'supernova', at: 420, color: '#f0c37a' }, { k: 'flash', a: 0.45, at: 420, life: 380, color: '#f0c37a' }] },
  { id: 'a06', name: '초신성 폭발', tier: 'apex', el: 'star', fx: [{ k: 'supernova' }, { k: 'starburst', at: 100 }, { k: 'meteorShower', n: 10, at: 200 }, { k: 'ringBarrage', n: 7, at: 260 }, { k: 'flash', a: 0.6, at: 240, life: 360 }] },
  { id: 'a07', name: '세계 종말', tier: 'apex', el: 'dark', fx: [{ k: 'eclipse' }, { k: 'voidRift', at: 80 }, { k: 'lightningStorm', at: 200 }, { k: 'blackHole', at: 300 }, { k: 'flash', a: 0.5, at: 500, life: 380, color: '#c08bff' }] },
  { id: 'a08', name: '창세의 심판', tier: 'apex', el: 'legend', fx: [{ k: 'supernova' }, { k: 'galaxy', at: 120 }, { k: 'pillars', at: 240, color: '#ffffff' }, { k: 'rainbow', at: 320 }, { k: 'flash', a: 0.6, at: 320, life: 400 }] }
];

/* ---------------- 유틸 ---------------- */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeIn = (p) => p * p * p;
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------------- 저장 ---------------- */
const Save = {
  data: { bestCombo: 0, kills: 0, unlocked: [], dex: [], muted: false, mode: 'add' },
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
  tech(tech, tierIdx) {
    if (!this.ctx || this.muted) return;
    const el = tech.el;
    const big = Math.max(0, tierIdx || 0);
    if (el === 'thunder') {
      this.noise({ dur: 0.26, vol: 0.24, f0: 5400, f1: 800, q: 0.8 });
      this.tone({ type: 'square', f0: 1500, f1: 80, dur: 0.22, vol: 0.1 });
      if (big >= 3) this.noise({ dur: 0.5, vol: 0.2, f0: 3000, f1: 90, q: 0.6, when: 0.12 });
    } else if (el === 'ice' || el === 'crystal') {
      [1320, 1760, 2350, 2960].forEach((f, i) => this.tone({ type: 'sine', f0: f, f1: f * 0.98, dur: 0.32, vol: 0.08, when: i * 0.04 }));
      this.noise({ dur: 0.2, vol: 0.1, f0: 6400, f1: 3000, q: 2 });
    } else if (el === 'fire' || el === 'space') {
      this.tone({ type: 'sine', f0: 170, f1: 38, dur: 0.4, vol: 0.28 });
      this.noise({ dur: 0.38, vol: 0.22, f0: 1000, f1: 110, q: 0.7, type: 'lowpass' });
      if (big >= 3) this.noise({ dur: 0.6, vol: 0.18, f0: 400, f1: 60, q: 0.5, type: 'lowpass', when: 0.1 });
    } else if (el === 'earth' || el === 'sand') {
      this.tone({ type: 'triangle', f0: el === 'sand' ? 90 : 120, f1: 32, dur: 0.44, vol: 0.3 });
      this.noise({ dur: 0.44, vol: 0.2, f0: el === 'sand' ? 1600 : 340, f1: 120, q: 0.6, type: 'bandpass' });
      if (el === 'sand') this.noise({ dur: 0.7, vol: 0.12, f0: 5200, f1: 2200, q: 1.4, when: 0.06 });
    } else if (el === 'wind' || el === 'water') {
      this.noise({ dur: 0.44, vol: 0.22, f0: 600, f1: 4600, q: 0.9, type: 'bandpass' });
      this.tone({ type: 'sine', f0: 520, f1: 820, dur: 0.24, vol: 0.08 });
    } else if (el === 'dark' || el === 'poison') {
      this.tone({ type: 'sawtooth', f0: 84, f1: 220, dur: 0.36, vol: 0.15 });
      this.noise({ dur: 0.34, vol: 0.13, f0: 520, f1: 150, q: 1.2, type: 'lowpass' });
    } else if (el === 'light' || el === 'holy' || el === 'star') {
      [880, 1320, 1760, 2640].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.3, vol: 0.07, when: i * 0.03 }));
      this.noise({ dur: 0.3, vol: 0.06, f0: 8000, f1: 4000, q: 1.8 });
    } else if (el === 'dragon') {
      this.tone({ type: 'sawtooth', f0: 320, f1: 58, dur: 0.44, vol: 0.2 });
      this.noise({ dur: 0.34, vol: 0.18, f0: 1700, f1: 300, q: 0.9 });
    } else if (el === 'time') {
      this.tone({ type: 'square', f0: 1900, f1: 180, dur: 0.32, vol: 0.08 });
      this.tone({ type: 'sine', f0: 220, f1: 700, dur: 0.44, vol: 0.1 });
    } else if (el === 'plant') {
      this.tone({ type: 'sine', f0: 660, f1: 990, dur: 0.3, vol: 0.1 });
      this.noise({ dur: 0.3, vol: 0.09, f0: 2400, f1: 5200, q: 1.1 });
    } else if (el === 'machine') {
      this.tone({ type: 'square', f0: 420, f1: 1200, dur: 0.16, vol: 0.1 });
      this.noise({ dur: 0.1, vol: 0.14, f0: 2600, f1: 900, q: 0.7 });
      this.tone({ type: 'sawtooth', f0: 220, f1: 90, dur: 0.3, vol: 0.08, when: 0.05 });
    } else if (el === 'fist' || el === 'impact') {
      this.tone({ type: 'sine', f0: 220, f1: 55, dur: 0.2, vol: 0.26 });
      this.noise({ dur: 0.14, vol: 0.18, f0: 1500, f1: 280, q: 0.8 });
    } else {
      this.noise({ dur: 0.18, vol: 0.2, f0: 4600, f1: 900, q: 1.4 });
      this.tone({ type: 'sawtooth', f0: 1250, f1: 360, dur: 0.14, vol: 0.08 });
    }
    const base = [392, 440, 494, 523, 587, 659][Math.min(5, big)];
    this.tone({ type: 'triangle', f0: base, dur: 0.24, vol: 0.07 + big * 0.015 });
    if (big >= 2) this.tone({ type: 'triangle', f0: base * 1.5, dur: 0.28, vol: 0.05, when: 0.04 });
    if (big >= 3) this.tone({ type: 'sine', f0: base * 2, dur: 0.32, vol: 0.05, when: 0.08 });
    if (big >= 4) this.tone({ type: 'sine', f0: base * 3, dur: 0.4, vol: 0.04, when: 0.12 });
  },
  block() {
    this.tone({ type: 'triangle', f0: 240, f1: 120, dur: 0.18, vol: 0.2 });
    this.noise({ dur: 0.14, vol: 0.1, f0: 800, f1: 200, q: 1.2, type: 'lowpass' });
  },
  kill() {
    if (!this.ctx || this.muted) return;
    [523, 659, 784, 1046, 1318].forEach((f, i) => {
      this.tone({ type: 'triangle', f0: f, dur: 0.3, vol: 0.13, when: i * 0.07 });
      this.tone({ type: 'sine', f0: f * 2, dur: 0.22, vol: 0.05, when: i * 0.07 });
    });
    this.tone({ type: 'sine', f0: 190, f1: 36, dur: 0.6, vol: 0.28, when: 0.05 });
    this.noise({ dur: 0.6, vol: 0.18, f0: 1400, f1: 70, q: 0.7, type: 'lowpass' });
  },
  start() {
    this.tone({ type: 'sawtooth', f0: 160, f1: 640, dur: 0.4, vol: 0.15 });
    [523, 784, 1046].forEach((f, i) => this.tone({ type: 'triangle', f0: f, dur: 0.24, vol: 0.1, when: 0.18 + i * 0.06 }));
  },
  summon() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'sine', f0: 70, f1: 200, dur: 0.5, vol: 0.2 });
    this.noise({ dur: 0.5, vol: 0.14, f0: 500, f1: 2600, q: 0.8 });
  }
};

/* ---------------- DOM ---------------- */
const $ = (id) => document.getElementById(id);
const canvas = $('stageCanvas');
const ctx = canvas.getContext('2d');
const bgCanvas = $('bgCanvas');
const bgctx = bgCanvas.getContext('2d');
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
const dexCountEl = $('dexCount'), dexTitleCountEl = $('dexTitleCount');
const codexBtn = $('codexBtn'), codexModal = $('codexModal'), codexListEl = $('codexList');
const dexListEl = $('dexList');
const modeBtn = $('modeBtn'), modeModal = $('modeModal'), modeIcon = $('modeIcon'), modeName = $('modeName');
const startScreen = $('startScreen'), startBtn = $('startBtn');
const muteBtn = $('muteBtn');
const tierHint = $('tierHint');

/* ---------------- 상태 ---------------- */
const S = {
  started: false, busy: false,
  stage: 1, kills: 0, combo: 0, bestCombo: 0, wrong: 0,
  mode: 'add',
  cur: { a: 1, b: 1, op: '+', answer: 2 },
  lastProblem: '',
  recentTech: [],
  unlocked: new Set(),
  dex: new Set(),
  monster: null,
  monsterId: null,
  bag: [],
  t: 0,
  shake: 0, punch: 0, hitstop: 0,
  power: 0,
  flashA: 0, flashColor: '#ffffff',
  muted: false,
  quality: 1, trail: true, trailFade: 0, trailDirty: false, paused: false,
  slow: 0,
  lastTech: null
};

let effects = [];
let digitTimer = null;   /* '1'을 누르고 10~14를 기다리는 타이머 — 문제가 바뀌면 반드시 취소 */
const particles = [];
let env = { W: 1, H: 1, cx: 1, cy: 1, R: 1, q: 1 };
let dpr = 1;
const buf = document.createElement('canvas');
const bctx = buf.getContext('2d');
const trailCv = document.createElement('canvas');
const tctx = trailCv.getContext('2d');

/* ---------------- 괴물 등장(셔플 백) ---------------- */
function shuffleBag() {
  const ids = ART.MONSTERS.map((m) => m.id);
  for (let i = ids.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = ids[i]; ids[i] = ids[j]; ids[j] = tmp;
  }
  /* 첫 판은 모래 괴물을 꼭 한 번 만나게 한다 */
  const sandIds = ART.MONSTERS.filter((m) => m.family === 'sand').map((m) => m.id);
  const firstFour = ids.slice(0, 4);
  if (!firstFour.some((id) => sandIds.indexOf(id) >= 0)) {
    const pick = sandIds[Math.floor(Math.random() * sandIds.length)];
    const at = 1 + Math.floor(Math.random() * 2);
    const j = ids.indexOf(pick);
    ids.splice(j, 1);
    ids.splice(Math.min(at, ids.length), 0, pick);
  }
  return ids;
}

function makeMonster(stage, forcedId) {
  let id = forcedId;
  if (!id) {
    if (!S.bag.length) S.bag = shuffleBag();
    id = S.bag.shift();
  }
  const def = ART.MONSTERS.find((m) => m.id === id) || ART.MONSTERS[0];
  const boss = stage % 10 === 0;
  const maxHp = Math.round((58 + (stage - 1) * 26 + Math.pow(stage - 1, 1.6) * 4) * (boss ? 1.55 : 1));
  return {
    def, id: def.id, name: def.name, family: def.family,
    hp: maxHp, maxHp, boss,
    flash: 0, squash: 0, knock: 0, enter: 0, death: 0, dying: false,
    bob: Math.random() * 6.28,
    bossScale: boss ? 1.12 : 1
  };
}

/* ---------------- 캔버스 ---------------- */
function resizeCanvas() {
  const w = Math.max(1, canvas.clientWidth);
  const h = Math.max(1, canvas.clientHeight);
  /* 화면이 크면 픽셀 수를 제한해 프레임을 지킨다 */
  const maxPx = 2200000;
  let ratio = Math.min(window.devicePixelRatio || 1, 2);
  if (w * h * ratio * ratio > maxPx) ratio = Math.max(0.75, Math.sqrt(maxPx / (w * h)));
  dpr = ratio;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  bgCanvas.width = canvas.width; bgCanvas.height = canvas.height;
  buf.width = canvas.width; buf.height = canvas.height;
  trailCv.width = Math.max(1, Math.round(canvas.width * 0.5));
  trailCv.height = Math.max(1, Math.round(canvas.height * 0.5));
  env.W = w; env.H = h;
  env.cx = w / 2;
  env.cy = h * 0.455;
  env.R = Math.min(w * 0.30, h * 0.33);
  env.q = S.quality;
  FXM.setEnv(env);
  bgKey = '';
  ensureBackdrop(S.monster ? S.monster.family : 'slime');
}

/* 괴물 그림의 세로 범위(머리끝 -250 ~ 발끝 +210)를 화면에 꽉 차게 맞춘다 */
function monsterScale(m) {
  const s = Math.min(env.W * 0.94 / 430, env.H * 0.74 / 480);
  return s * ((m && m.bossScale) || 1);
}

/* ---------------- 배경 ---------------- */
function rgbaHex(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
}
function hash(i) { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); }

let bgKey = '';
function paintBackdropBase(c, pal) {
  const g = c.createLinearGradient(0, 0, 0, env.H);
  g.addColorStop(0, pal.sky[0]);
  g.addColorStop(0.62, pal.sky[1]);
  g.addColorStop(1, pal.sky[2]);
  c.fillStyle = g;
  c.fillRect(0, 0, env.W, env.H);

  const rg = c.createRadialGradient(env.cx, env.cy, 10, env.cx, env.cy, env.H * 0.8);
  rg.addColorStop(0, pal.glow + '55');
  rg.addColorStop(0.45, pal.glow + '18');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = rg;
  c.fillRect(0, 0, env.W, env.H);

  /* 달 */
  c.save();
  c.globalAlpha = 0.5;
  c.fillStyle = pal.mote;
  c.beginPath(); c.arc(env.W * 0.82, env.H * 0.16, env.H * 0.055, 0, 6.3); c.fill();
  c.globalAlpha = 0.12;
  c.beginPath(); c.arc(env.W * 0.82, env.H * 0.16, env.H * 0.09, 0, 6.3); c.fill();
  c.restore();

  /* 원경 실루엣 */
  c.save();
  c.globalAlpha = 0.55;
  c.fillStyle = pal.ground;
  const baseY = env.H * 0.86;
  c.beginPath();
  c.moveTo(0, env.H);
  c.lineTo(0, baseY + 20);
  for (let x = 0; x <= env.W; x += 40) {
    const hh = 26 + Math.sin(x * 0.02 + 1) * 22 + Math.sin(x * 0.006 + 2) * 30;
    c.lineTo(x, baseY - hh);
  }
  c.lineTo(env.W, env.H);
  c.closePath();
  c.fill();
  c.restore();

  /* 바닥 */
  const gg = c.createLinearGradient(0, env.H * 0.82, 0, env.H);
  gg.addColorStop(0, 'rgba(0,0,0,0)');
  gg.addColorStop(1, pal.ground);
  c.fillStyle = gg;
  c.fillRect(0, env.H * 0.82, env.W, env.H * 0.18);
}

function ensureBackdrop(family) {
  const fam = ART.BACKDROPS[family] ? family : 'slime';
  const key = fam + '|' + canvas.width + 'x' + canvas.height;
  if (key === bgKey) return;
  bgKey = key;
  bgctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  bgctx.clearRect(0, 0, env.W, env.H);
  paintBackdropBase(bgctx, ART.BACKDROPS[fam]);
}

function drawBackgroundDynamic(c, t, pal, power, tint) {
  /* 콤보가 높으면 우주로 변한다 */
  if (power > 0.55) {
    const k = clamp((power - 0.55) / 0.45);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 90; i++) {
      const x = hash(i) * env.W, y = hash(i + 99) * env.H * 0.85;
      const tw = 0.35 + Math.abs(Math.sin(t * 2 + i)) * 0.65;
      c.globalAlpha = k * tw * 0.9;
      c.fillStyle = i % 5 ? '#ffffff' : '#c8b8ff';
      c.beginPath(); c.arc(x, y, 0.6 + hash(i + 7) * 1.9, 0, 6.3); c.fill();
    }
    for (let i = 0; i < 3; i++) {
      const nx = env.W * (0.2 + i * 0.3) + Math.sin(t * 0.2 + i) * 30;
      const ny = env.H * (0.16 + i * 0.12);
      const ng = c.createRadialGradient(nx, ny, 4, nx, ny, env.W * 0.28);
      ng.addColorStop(0, ['rgba(150,110,255,', 'rgba(90,200,255,', 'rgba(255,120,220,'][i] + (0.16 * k) + ')');
      ng.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ng;
      c.beginPath(); c.arc(nx, ny, env.W * 0.28, 0, 6.3); c.fill();
    }
    c.globalAlpha = k * 0.85;
    const px = env.W * 0.16, py = env.H * 0.22, pr = Math.min(env.H * 0.075, env.W * 0.06);
    const pg = c.createRadialGradient(px - pr * 0.4, py - pr * 0.4, pr * 0.2, px, py, pr);
    pg.addColorStop(0, '#d8c8ff'); pg.addColorStop(0.7, '#7a5fd0'); pg.addColorStop(1, '#2a1a5a');
    c.fillStyle = pg;
    c.beginPath(); c.arc(px, py, pr, 0, 6.3); c.fill();
    c.strokeStyle = 'rgba(200,180,255,.7)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(px, py, pr * 1.7, pr * 0.42, -0.5, 0, 6.3); c.stroke();
    c.restore();
  }

  /* 콤보가 높으면 아래에서 불이 타오른다 */
  if (power > 0.22) {
    const k = clamp((power - 0.22) / 0.5) * (1 - clamp((power - 0.72) / 0.24));
    c.save();
    c.globalCompositeOperation = 'lighter';
    const fg = c.createLinearGradient(0, env.H, 0, env.H * 0.55);
    fg.addColorStop(0, 'rgba(255,120,30,' + 0.34 * k + ')');
    fg.addColorStop(1, 'rgba(255,60,0,0)');
    c.fillStyle = fg;
    c.fillRect(0, env.H * 0.5, env.W, env.H * 0.5);
    for (let i = 0; i < 26 * k; i++) {
      const rise = ((t * (30 + i % 5 * 12) + i * 41) % 260) / 260;
      c.globalAlpha = (1 - rise) * 0.55 * k;
      c.fillStyle = i % 3 ? '#ff8a2a' : '#ffd166';
      c.beginPath();
      c.arc(hash(i) * env.W, env.H - rise * env.H * 0.6, 1 + hash(i + 3) * 2.4, 0, 6.3);
      c.fill();
    }
    c.restore();
  }

  /* 부유 입자 */
  c.save();
  c.globalCompositeOperation = 'lighter';
  const moteN = 26 + Math.round(power * 20);
  for (let i = 0; i < moteN; i++) {
    const x = hash(i * 3.7) * env.W;
    const speed = 0.006 + (i % 5) * 0.004;
    const y = ((1 - ((t * speed + i * 0.09) % 1)) * env.H * 0.92) + env.H * 0.04;
    const r = 1 + (i % 4) * 0.8;
    c.globalAlpha = 0.3 + Math.sin(t * 2 + i) * 0.2;
    c.fillStyle = i % 4 ? pal.mote : tint;
    c.beginPath(); c.arc(x + Math.sin(t * 0.7 + i) * 8, y, r, 0, 6.3); c.fill();
  }
  c.restore();
}

/* ---------------- 렌더 루프 ---------------- */
let lastFrame = 0;
let slowFrames = 0;
let fastFrames = 0;

function frame(now) {
  const raw = lastFrame ? Math.min(64, now - lastFrame) : 16;
  lastFrame = now;
  let dt = raw;
  if (S.paused) dt = 0;
  if (S.hitstop > 0) { S.hitstop -= raw; dt = raw * 0.18; }
  S.t += dt / 1000;

  /* 자동 품질 조절 */
  slowFrames = raw > 34 ? slowFrames + 1 : Math.max(0, slowFrames - 0.6);
  if (slowFrames > 34 && S.quality > 0.6) {
    S.quality = Math.max(0.6, S.quality - 0.12);
    S.trail = S.quality > 0.55;
    env.q = S.quality;
    FXM.setEnv(env);
    slowFrames = 0;
    fastFrames = 0;
  } else if (raw < 22) {
    fastFrames++;
    if (fastFrames > 260 && S.quality < 1) {
      S.quality = Math.min(1, S.quality + 0.1);
      S.trail = true;
      env.q = S.quality;
      FXM.setEnv(env);
      fastFrames = 0;
    }
  } else {
    fastFrames = 0;
  }

  if (canvas.clientWidth !== Math.round(env.W) || canvas.clientHeight !== Math.round(env.H)) {
    resizeCanvas();
  }

  const m = S.monster;
  const pal = m ? ART.BACKDROPS[m.family] : ART.BACKDROPS.slime;
  const tint = m ? ART.palOf(m.def).glow : '#c8a8ff';
  const targetPower = clamp(S.combo / 26);
  S.power += (targetPower - S.power) * Math.min(1, dt / 260);

  ensureBackdrop(m ? m.family : 'slime');

  const c = ctx;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.clearRect(0, 0, env.W, env.H);

  drawBackgroundDynamic(c, S.t, pal, S.power, tint);

  let shakeX = 0, shakeY = 0;
  if (S.shake > 0.2) {
    shakeX = (Math.random() - 0.5) * S.shake;
    shakeY = (Math.random() - 0.5) * S.shake;
    S.shake *= Math.pow(0.0018, dt / 1000);
  }
  S.punch = Math.max(0, S.punch - dt / 220);

  c.save();
  /* 화면 전체 줌 펀치 */
  const punch = 1 + S.punch * 0.035;
  c.translate(env.W / 2 + shakeX, env.H / 2 + shakeY);
  c.scale(punch, punch);
  c.translate(-env.W / 2, -env.H / 2);

  if (m) {
    const sc0 = monsterScale(m);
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

    /* 콤보 오라(괴물 뒤) */
    if (S.power > 0.08) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 * S.power;
      const ar = env.R * (1.15 + Math.sin(S.t * 2) * 0.05);
      const ag = c.createRadialGradient(env.cx, env.cy, ar * 0.25, env.cx, env.cy, ar * 1.55);
      ag.addColorStop(0, rgbaHex(tint, 0.05));
      ag.addColorStop(0.45, rgbaHex(tint, 0.10 * S.power));
      ag.addColorStop(0.75, rgbaHex('#ffb050', 0.06 * S.power));
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = ag;
      c.beginPath(); c.arc(env.cx, env.cy, ar * 1.5, 0, 6.3); c.fill();
      for (let i = 0; i < 14 * S.power; i++) {
        const a = S.t * (1.4 + i * 0.02) + i * 0.9;
        c.globalAlpha = 0.35 + Math.sin(S.t * 3 + i) * 0.25;
        c.fillStyle = i % 3 ? '#ffd166' : '#ffffff';
        c.beginPath();
        c.arc(env.cx + Math.cos(a) * ar * 1.25, env.cy + Math.sin(a) * ar * 1.25 * 0.85, 1.6 + i % 3, 0, 6.3);
        c.fill();
      }
      c.restore();
    }

    m.enter = Math.min(1, m.enter + dt / 420);
    if (m.dying) m.death = Math.min(1, m.death + dt / 620);
    m.flash = Math.max(0, m.flash - dt / 150);
    m.squash = Math.max(0, m.squash - dt / 200);
    m.knock = Math.max(0, m.knock - dt / 240);

    const enterEase = easeOut(m.enter);
    const scale = monsterScale(m);
    const bob = Math.sin(S.t * 1.7 + m.bob) * 4;
    const dieK = easeIn(m.death);

    /* 괴물만 담는 작은 버퍼 (전체 화면 버퍼는 느리다) */
    const bw = Math.min(canvas.width, Math.max(64, Math.round(620 * scale * dpr)));
    const bh = Math.min(canvas.height, Math.max(64, Math.round(680 * scale * dpr)));
    if (buf.width !== bw || buf.height !== bh) { buf.width = bw; buf.height = bh; }
    const bcw = bw / dpr, bch = bh / dpr;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.clearRect(0, 0, bcw, bch);
    bctx.save();
    bctx.translate(bcw / 2, bch / 2 + 20 * scale);
    bctx.scale(
      scale * (1 + m.squash * 0.09) * (1 + dieK * 0.2) * (0.6 + enterEase * 0.4),
      scale * (1 - m.squash * 0.11) * (1 - dieK * 0.1) * (0.6 + enterEase * 0.4)
    );
    bctx.globalAlpha = 1 - dieK;
    ART.draw(bctx, S.t + m.bob, m.def);
    if (m.flash > 0.02) {
      bctx.globalCompositeOperation = 'source-atop';
      bctx.fillStyle = 'rgba(255,255,255,' + (m.flash * 0.95) + ')';
      bctx.fillRect(-bcw, -bch, bcw * 2, bch * 2);
      bctx.globalCompositeOperation = 'source-over';
    }
    bctx.restore();
    c.drawImage(buf, env.cx - bcw / 2 - m.knock * 18 * scale, env.cy - bch / 2 + 20 * scale + bob + dieK * 26, bcw, bch);

    /* 괴물 이름표 배지 */
    if (m.boss) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.5 + Math.sin(S.t * 4) * 0.2;
      c.font = '900 12px system-ui, sans-serif';
      c.fillStyle = '#ffe066';
      c.textAlign = 'center';
      c.fillText('★ 각성 보스 ★', env.cx, env.cy - env.R * 1.55);
      c.restore();
    }
  }

  /* 이펙트 업데이트 */
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i];
    e.t += dt;
    if (e.t >= e.life) effects.splice(i, 1);
  }

  /* 잔상 트레일 (이펙트가 있을 때만) */
  if (effects.length) S.trailFade = 8;
  if (S.trail && S.trailFade > 0) {
    S.trailFade--;
    const tw = trailCv.width, th = trailCv.height;
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.globalCompositeOperation = 'destination-out';
    tctx.fillStyle = 'rgba(0,0,0,0.24)';
    tctx.fillRect(0, 0, tw, th);
    tctx.globalCompositeOperation = 'lighter';
    const k = 0.5 * dpr;
    tctx.setTransform(k, 0, 0, k, 0, 0);
    FXM.setEnv(env);
    for (const e of effects) {
      if (e.t <= 0) continue;
      const p = clamp(e.t / e.life);
      if (MMWFX.LIVES[e.k] && p > 0.55) continue;
      tctx.save();
      MMWFX.render(tctx, e, p);
      tctx.restore();
    }
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.62;
    c.drawImage(trailCv, 0, 0, env.W, env.H);
    c.restore();
  } else if (S.trailFade <= 0 && S.trailDirty) {
    tctx.setTransform(1, 0, 0, 1, 0, 0);
    tctx.clearRect(0, 0, trailCv.width, trailCv.height);
    S.trailDirty = false;
  }
  if (effects.length) S.trailDirty = true;

  /* 이펙트 본체 */
  FXM.setEnv(env);
  for (const e of effects) {
    if (e.t < 0) continue;
    const p = clamp(e.t / e.life);
    c.save();
    MMWFX.render(c, e, p);
    c.restore();
  }

  /* 콤보 화염 오라 (화면 전체) */
  if (S.power > 0.45) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const k = (S.power - 0.45) / 0.55;
    c.globalAlpha = 0.08 * k + Math.sin(S.t * 6) * 0.02;
    c.fillStyle = tint;
    c.fillRect(0, 0, env.W, env.H);
    c.restore();
  }

  /* 엘리먼트 색 플래시 */
  if (S.flashA > 0.01) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = S.flashA;
    c.fillStyle = S.flashColor;
    c.fillRect(0, 0, env.W, env.H);
    c.restore();
    S.flashA *= Math.pow(0.002, dt / 1000);
  }

  c.restore();
  requestAnimationFrame(frame);
}

/* ---------------- 질문 ---------------- */
function newProblem() {
  /* 이전 문제에서 남은 '1' 대기 타이머가 새 문제에 답해 버리지 않도록 정리 */
  clearTimeout(digitTimer);
  S.pendingDigit = null;
  const mode = S.mode === 'mix' ? (Math.random() < 0.5 ? 'add' : 'sub') : S.mode;
  let a, b, op, answer, key, guard = 0;
  do {
    if (mode === 'add') {
      a = randInt(A_MIN, A_MAX);
      b = randInt(B_MIN, B_MAX);
      op = '+';
      answer = a + b;
    } else {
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
    mnameEl.textContent = m.name + (m.boss ? ' ★' : '');
    stageEl.textContent = 'STAGE ' + S.stage;
  }
  const tier = tierFor(Math.max(1, S.combo));
  tierHint.textContent = S.combo > 0
    ? '콤보 ' + S.combo + ' · ' + tier.name + ' 기술'
    : '콤보를 쌓으면 강력한 기술이 터져!';
  if (codexCountEl) codexCountEl.textContent = S.unlocked.size + '/' + TECHNIQUES.length;
  if (codexTitleCountEl) codexTitleCountEl.textContent = S.unlocked.size + '/' + TECHNIQUES.length;
  if (dexCountEl) dexCountEl.textContent = S.dex.size + '/' + ART.MONSTERS.length;
  if (dexTitleCountEl) dexTitleCountEl.textContent = S.dex.size + '/' + ART.MONSTERS.length;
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
  el.className = 'banner show tier-' + tech.tier;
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
  b2.style.borderColor = elInfo.color;
  b2.textContent = elInfo.name + (isNew ? ' · NEW!' : '');
  meta.appendChild(b1); meta.appendChild(b2);
  el.appendChild(name); el.appendChild(meta);
  mountBanner(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, tech.tier === 'apex' ? 1150 : 900);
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
  el.style.left = (44 + Math.random() * 16) + '%';
  el.style.top = (30 + Math.random() * 14) + '%';
  el.textContent = text;
  popsEl.appendChild(el);
  setTimeout(() => el.remove(), 950);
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
  } while ((S.recentTech.indexOf(tech.id) >= 0) && guard < 24);
  S.recentTech.push(tech.id);
  if (S.recentTech.length > 3) S.recentTech.shift();
  return tech;
}

function castFx(tech) {
  tech.fx.forEach((f) => {
    spawnFx(f);
  });
}

function spawnFx(cfg) {
  if (!S.started) return;
  const e = Object.assign({}, cfg);
  e.t = -(cfg.at || 0);
  e.seed = Math.random() * 1e9;
  e.life = cfg.life || MMWFX.LIVES[cfg.k] || 600;
  effects.push(e);
  if (effects.length > 90) effects.splice(0, effects.length - 90);
}

function onCorrect() {
  /* 정답 직후 잠금: 아이가 연속으로 두 번 탭해도 새 문제가 오답 처리되지 않도록 */
  S.busy = true;
  padEl.classList.add('locked');
  S.combo += 1;
  if (S.combo > S.bestCombo) S.bestCombo = S.combo;
  const tier = tierFor(S.combo);
  const tierIdx = TIERS.findIndex((t) => t.key === tier.key);
  const tech = pickTechnique(tier);
  const isNew = !S.unlocked.has(tech.id);
  if (isNew) {
    S.unlocked.add(tech.id);
    Save.data.unlocked = Array.from(S.unlocked);
  }
  Save.data.bestCombo = S.bestCombo;
  Save.persist();

  const dmg = Math.round(tier.dmg * (1 + Math.min(S.combo, 30) * 0.045));
  const m = S.monster;
  m.hp = Math.max(0, m.hp - dmg);
  m.flash = 1;
  m.squash = 1;
  m.knock = 1;
  S.shake = Math.min(30, 7 + tierIdx * 4 + S.combo * 0.35);
  S.punch = tierIdx >= 3 ? 1 : 0.5;
  S.hitstop = tierIdx >= 3 ? 55 + tierIdx * 14 : 18;
  S.flashA = [0.05, 0.08, 0.12, 0.16, 0.2, 0.26][tierIdx] || 0.08;
  S.flashColor = (ELEMENTS[tech.el] || {}).color || '#ffffff';
  S.lastTech = tech;

  Sound.tech(tech, tierIdx);
  castFx(tech);
  showBanner(tech, isNew);
  popText('-' + dmg, '#ffffff');
  if (S.combo >= 3) popText(S.combo + ' COMBO', tier.color, true);
  if (S.combo === 10) showToast('콤보 10! 초필살 해금!', true);
  if (S.combo === 20) showToast('콤보 20! 궁극기 개방!', true);

  /* 피격 파편 + 충격 */
  const mp = ART.palOf(m.def);
  spawnFx({ k: 'debris', n: 14 + tierIdx * 10, color: mp.body, life: 620 });
  spawnFx({ k: 'impactStar', size: 0.75 + tierIdx * 0.12, at: 0, color: '#ffffff', life: 420 });
  spawnFx({ k: 'spark', n: 12 + tierIdx * 8, at: 0, color: mp.glow, life: 480 });
  if (tierIdx >= 3) spawnFx({ k: 'shockring', r: 1.6 + tierIdx * 0.3, at: 40, color: S.flashColor, life: 520 });

  qansEl.textContent = String(S.cur.answer);
  flashClass(questionEl, 'flashGood');
  popHudCombo();
  updateHud();

  if (m.hp <= 0) {
    killMonster();
  } else {
    /* 정답을 확인시켜 주고 약 400ms 뒤 새 문제로 — 그동안 입력은 무시된다 */
    setTimeout(() => {
      if (!S.started) { S.busy = false; padEl.classList.remove('locked'); return; }
      newProblem();
      padEl.classList.remove('locked');
      S.busy = false;
    }, 400);
  }
}

function popHudCombo() {
  hudCombo.classList.remove('pop');
  void hudCombo.offsetWidth;
  hudCombo.classList.add('pop');
}

function onWrong() {
  S.wrong += 1;
  S.combo = 0;
  S.power = 0;
  Save.persist();
  Sound.block();
  spawnFx({ k: 'shield' });
  spawnFx({ k: 'spark', n: 18, color: '#7fd6ff', life: 480 });
  S.shake = 7;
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
  const mp = ART.palOf(m.def);
  spawnFx({ k: 'supernova', color: mp.glow, life: 900 });
  spawnFx({ k: 'shockring', r: 3.2, life: 820 });
  spawnFx({ k: 'spark', n: 60, life: 1000, color: mp.body });
  spawnFx({ k: 'debris', n: 40, life: 900, color: mp.body });
  spawnFx({ k: 'flames', n: 16, life: 1000, color: mp.glow });
  spawnFx({ k: 'flash', a: 0.6, life: 420 });
  spawnFx({ k: 'shockring', r: 2.2, at: 120, life: 700, color: '#ffffff' });
  S.shake = 30;
  S.hitstop = 120;

  const el = document.createElement('div');
  el.className = 'banner clear show';
  const name = document.createElement('div');
  name.className = 'tname';
  name.textContent = 'CLEAR!';
  el.appendChild(name);
  const sub = document.createElement('div');
  sub.className = 'tmeta';
  sub.textContent = m.name + ' 격파!';
  el.appendChild(sub);
  mountBanner(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 1100);

  padEl.classList.add('locked');
  updateHud();

  setTimeout(() => {
    S.stage += 1;
    S.monster = makeMonster(S.stage);
    S.monsterId = S.monster.id;
    addDex(S.monster.id);
    Sound.summon();
    S.busy = false;
    padEl.classList.remove('locked');
    updateHud();
    newProblem();
  }, 1000);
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
        setTimeout(() => b.classList.remove('good'), 240);
      } else {
        b.classList.add('bad');
        setTimeout(() => b.classList.remove('bad'), 320);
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
    const head = document.createElement('div');
    head.className = 'codex-group';
    head.textContent = tier.name + ' · 콤보 ' + tier.min + (tier.max > 900 ? '+' : '~' + tier.max);
    head.style.color = tier.color;
    codexListEl.appendChild(head);
    const grid = document.createElement('div');
    grid.className = 'codex-grid';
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
        ? ((ELEMENTS[tech.el] || {}).name || '')
        : '콤보 ' + tier.min + (tier.max > 900 ? '+' : '~' + tier.max);
      m.appendChild(dot); m.appendChild(label);
      card.appendChild(n); card.appendChild(m);
      grid.appendChild(card);
    }
    codexListEl.appendChild(grid);
  }
}

/* ---------------- 괴물 도감 ---------------- */
function addDex(id) {
  if (S.dex.has(id)) return;
  S.dex.add(id);
  Save.data.dex = Array.from(S.dex);
  Save.persist();
  updateHud();
}

function drawThumb(cv, def, size) {
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  const s = (cv.width / 440) * 1.05;
  g.save();
  g.translate(cv.width / 2, cv.height * 0.56);
  g.scale(s, s);
  g.translate(0, 10);
  try { ART.draw(g, 1.35, def); } catch (err) { window.__errors.push('thumb: ' + err.message); }
  g.restore();
}

function renderDex() {
  dexListEl.innerHTML = '';
  for (const fam of ART.families()) {
    const head = document.createElement('div');
    head.className = 'codex-group';
    head.textContent = ART.FAMILY_LABEL[fam] + ' · ' + ART.MONSTERS.filter((m) => m.family === fam).length + '종';
    head.style.color = ART.TINTS[ART.MONSTERS.find((m) => m.family === fam).tint].glow;
    dexListEl.appendChild(head);
    const grid = document.createElement('div');
    grid.className = 'dex-grid';
    for (const def of ART.MONSTERS.filter((m) => m.family === fam)) {
      const found = S.dex.has(def.id);
      const card = document.createElement('div');
      card.className = 'dex-card' + (found ? '' : ' locked') + (def.family === 'sand' ? ' sand' : '');
      const cv = document.createElement('canvas');
      cv.width = 76; cv.height = 76;
      cv.className = 'dex-thumb';
      if (found) drawThumb(cv, def);
      card.appendChild(cv);
      const nm = document.createElement('div');
      nm.className = 'dex-name';
      nm.textContent = found ? def.name : '???';
      const fm = document.createElement('div');
      fm.className = 'dex-fam';
      fm.textContent = found ? ART.FAMILY_LABEL[def.family] : '미발견';
      card.appendChild(nm); card.appendChild(fm);
      grid.appendChild(card);
    }
    dexListEl.appendChild(grid);
  }
}

function openCodex(tab) {
  codexModal.hidden = false;
  switchCodexTab(tab || 'tech');
  renderCodexCount();
  updateHud();
}

function switchCodexTab(tab) {
  document.querySelectorAll('.codex-tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
  const isTech = tab === 'tech';
  codexListEl.hidden = !isTech;
  dexListEl.hidden = isTech;
  if (isTech) renderCodex(); else renderDex();
}

function closeCodex() { codexModal.hidden = true; }

/* ---------------- 키보드 ---------------- */
function handleDigit(d) {
  if (!S.started || S.busy) return;
  if (d === '1') {
    /* 10~14를 만들기 위해 잠시 기다린다. 800ms 안에 다음 숫자가 없으면 1로 답한다. */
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
  S.power = 0;
  S.bag = shuffleBag();
  S.monster = makeMonster(1);
  S.monsterId = S.monster.id;
  addDex(S.monster.id);
  effects = [];
  startScreen.hidden = true;
  updateHud();
  newProblem();
  Sound.summon();
  setTimeout(() => { if (S.monster) S.monster.enter = 0; }, 0);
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
  S.dex = new Set(Save.data.dex.filter((id) => ART.MONSTERS.some((m) => m.id === id)));
  S.bestCombo = Save.data.bestCombo;
  S.kills = Save.data.kills;
  Sound.muted = !!Save.data.muted;
  muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-pressed', String(Sound.muted));

  $('recBest').textContent = S.bestCombo;
  $('recKills').textContent = S.kills;
  $('recDex').textContent = S.dex.size;

  buildPad();
  renderCodexCount();
  applyModeUi();
  resizeCanvas();
  updateHud();

  startBtn.addEventListener('click', startGame);
  muteBtn.addEventListener('click', toggleMute);
  codexBtn.addEventListener('click', () => openCodex('tech'));
  $('codexClose').addEventListener('click', closeCodex);
  codexModal.addEventListener('click', (e) => { if (e.target === codexModal) closeCodex(); });
  document.querySelectorAll('.codex-tab').forEach((b) => {
    b.addEventListener('click', () => switchCodexTab(b.dataset.tab));
  });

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
  const unlock = () => { Sound.init(); Sound.resume(); };
  document.addEventListener('pointerdown', unlock, { once: true });

  requestAnimationFrame(frame);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }
}

/* ---------------- 저장 구현(초기화 이후 사용) ---------------- */
Save.load = function () {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const o = JSON.parse(raw);
      this.data.bestCombo = Number(o.bestCombo) || 0;
      this.data.kills = Number(o.kills) || 0;
      this.data.unlocked = Array.isArray(o.unlocked) ? o.unlocked.filter((x) => typeof x === 'string') : [];
      this.data.dex = Array.isArray(o.dex) ? o.dex.filter((x) => typeof x === 'string') : [];
      this.data.muted = !!o.muted;
      this.data.mode = MODES[o.mode] ? o.mode : 'add';
    }
  } catch (err) { /* 저장된 기록이 없거나 깨져도 게임은 그대로 시작 */ }
};
Save.persist = function () {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (err) { /* private mode */ }
};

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
  version: '2.0.0',
  techniqueCount: TECHNIQUES.length,
  techniques: TECHNIQUES.map((t) => ({ id: t.id, name: t.name, tier: t.tier, el: t.el, fx: t.fx.length })),
  monsterCount: ART.MONSTERS.length,
  monsters: ART.MONSTERS.map((m) => ({ id: m.id, name: m.name, family: m.family })),
  sandMonsters: ART.MONSTERS.filter((m) => m.family === 'sand').map((m) => ({ id: m.id, name: m.name })),
  families: ART.families(),
  fxKinds: MMWFX.kinds(),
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
      combo: S.combo, bestCombo: S.bestCombo, wrong: S.wrong,
      hp: S.monster ? Math.round(S.monster.hp) : null,
      maxHp: S.monster ? S.monster.maxHp : null,
      monster: S.monster ? S.monster.name : null,
      monsterId: S.monster ? S.monster.id : null,
      monsterFamily: S.monster ? S.monster.family : null,
      boss: S.monster ? !!S.monster.boss : false,
      question: { a: S.cur.a, b: S.cur.b, op: S.cur.op, answer: S.cur.answer },
      unlocked: S.unlocked.size,
      dex: S.dex.size,
      effects: effects.length,
      power: Number(S.power.toFixed(2)),
      quality: S.quality
    };
  },
  /* 검증용: 특정 괴물 소환 / 콤보 지정 (게임 흐름은 그대로) */
  spawn(id) {
    if (!S.started) return null;
    S.monster = makeMonster(S.stage, id);
    S.monsterId = S.monster.id;
    addDex(S.monster.id);
    updateHud();
    return S.monster.name;
  },
  setCombo(n) {
    S.combo = Math.max(0, n | 0);
    S.power = clamp(S.combo / 26);
    updateHud();
    return S.combo;
  },
  cast(comboValue) {
    if (comboValue !== undefined) this.setCombo(comboValue);
    if (!S.started) return null;
    const tech = pickTechnique(tierFor(Math.max(1, S.combo)));
    castFx(tech);
    Sound.tech(tech, TIERS.findIndex((t) => t.key === tech.tier));
    showBanner(tech, false);
    return tech.name;
  },
  castId(id) {
    if (!S.started) return null;
    const tech = TECHNIQUES.find((t) => t.id === id);
    if (!tech) return null;
    castFx(tech);
    Sound.tech(tech, TIERS.findIndex((t) => t.key === tech.tier));
    showBanner(tech, false);
    return tech.name;
  },
  fxList() { return MMWFX.kinds(); },
  pause(v) { S.paused = v !== false; return S.paused; }
};

init();
})();
