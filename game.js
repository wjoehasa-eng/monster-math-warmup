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
const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

/* ---------------- 저장 ---------------- */
const SAVE_VERSION = 3;
const Save = {
  data: {
    v: SAVE_VERSION,
    bestCombo: 0, kills: 0, unlocked: [], dex: [], muted: false, mode: 'add',
    /* 사냥 기록 — 괴물별 포획 횟수·첫 포획·최근 포획 */
    hunts: {},
    totalCorrect: 0,
    stage: 1
  },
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
  },
  /* 괴물이 주먹/무기를 휘두를 때 — 바람 가르는 소리 */
  whoosh(big) {
    if (!this.ctx || this.muted) return;
    this.noise({ dur: 0.16 + (big ? 0.1 : 0), vol: 0.1, f0: 420, f1: 3200, q: 1.6, type: 'bandpass' });
    this.tone({ type: 'sine', f0: 300, f1: 700, dur: 0.12, vol: 0.045 });
  },
  /* 괴물의 일격이 화면에 꽂히는 소리 */
  thud(big) {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'sine', f0: big ? 130 : 170, f1: 38, dur: big ? 0.34 : 0.22, vol: big ? 0.34 : 0.22 });
    this.noise({ dur: big ? 0.3 : 0.16, vol: big ? 0.22 : 0.13, f0: 900, f1: 110, q: 0.7, type: 'lowpass' });
  },
  /* 괴물의 포효 */
  roar() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'sawtooth', f0: 110, f1: 58, dur: 0.5, vol: 0.12 });
    this.noise({ dur: 0.5, vol: 0.1, f0: 380, f1: 160, q: 1.1, type: 'lowpass' });
  },
  /* 1타 명중 — 묵직한 타격 한 방 */
  hit() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'sine', f0: 240, f1: 60, dur: 0.18, vol: 0.28 });
    this.noise({ dur: 0.12, vol: 0.22, f0: 5200, f1: 900, q: 1.1 });
    this.tone({ type: 'triangle', f0: 880, dur: 0.1, vol: 0.09, when: 0.02 });
  },
  /* 격파 피니시 — 우주로 날려 보낼 때 */
  launch() {
    if (!this.ctx || this.muted) return;
    [392, 523, 659, 784, 1046, 1318, 1568].forEach((f, i) => {
      this.tone({ type: 'triangle', f0: f, f1: f * 1.02, dur: 0.26, vol: 0.095, when: i * 0.06 });
    });
    this.tone({ type: 'sine', f0: 90, f1: 900, dur: 0.7, vol: 0.14 });
    this.noise({ dur: 0.7, vol: 0.1, f0: 800, f1: 5200, q: 1.2 });
  },
  /* 격파 피니시 — 감옥/캡슐로 가둘 때 */
  cage() {
    if (!this.ctx || this.muted) return;
    this.tone({ type: 'square', f0: 220, f1: 70, dur: 0.3, vol: 0.16 });
    this.noise({ dur: 0.22, vol: 0.2, f0: 2600, f1: 500, q: 0.9 });
    this.tone({ type: 'triangle', f0: 1400, f1: 900, dur: 0.12, vol: 0.1, when: 0.14 });
    this.tone({ type: 'triangle', f0: 980, f1: 640, dur: 0.16, vol: 0.09, when: 0.2 });
  },
  /* 새 괴물 수집 완료 */
  capture() {
    if (!this.ctx || this.muted) return;
    [659, 880, 1046, 1318].forEach((f, i) => {
      this.tone({ type: 'sine', f0: f, dur: 0.24, vol: 0.1, when: i * 0.08 });
    });
    this.tone({ type: 'triangle', f0: 2637, dur: 0.3, vol: 0.05, when: 0.24 });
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
let importInput = null;

/* ---------------- 상태 ---------------- */
const S = {
  started: false, busy: false,
  stage: 1, kills: 0, combo: 0, bestCombo: 0, wrong: 0,
  totalCorrect: 0,
  mode: 'add',
  cur: { a: 1, b: 1, op: '+', answer: 2 },
  lastProblem: '',
  recentTech: [],
  unlocked: new Set(),
  dex: new Set(),
  hunts: {},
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
  lastTech: null,
  bgTheme: null,
  bgFlash: 0,
  bgSweep: 0,
  warn: 0,
  cage: null,
  capAlt: 0,
  newCapture: null,
  stageBanner: 0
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
  const theme = window.MMWWorld ? window.MMWWorld.themeFor(def, stage, S.bgTheme) : null;
  S.bgTheme = theme;
  const hits = 2;
  return {
    def, id: def.id, name: def.name, family: def.family,
    hp: hits, maxHp: hits, hits, hitsToKill: hits, boss,
    flash: 0, squash: 0, knock: 0, enter: 0, death: 0, dying: false,
    deathMode: null,
    bob: Math.random() * 6.28,
    idleSeed: Math.random() * 100,
    theme,
    atk: null,            /* { type, t, dur } 진행 중 공격 */
    atkCd: 1400 + Math.random() * 1600,  /* 등장 직후 한 번 겨루고 그다음부터 느긋하게 */
    atkSpent: 0,
    tauntCd: 3000,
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
  env.dpr = dpr;
  FXM.setEnv(env);
  bgKey = '';
  ensureBackdrop(S.monster);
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
/* 정적 배경 — 종족 색 × 테마 지형(산맥·화산·숲·수정·폐허·우주·폭풍·사구·심해·빙하·도시·뾰족바위) */
function ensureBackdrop(m) {
  const fam = m && ART.BACKDROPS[m.family] ? m.family : 'slime';
  const themeKey = (m && m.theme) || (window.MMWWorld ? MMWWorld.themeFor({ id: 'slime-1', family: 'slime' }, 1, null) : null);
  const key = fam + '|' + themeKey + '|' + canvas.width + 'x' + canvas.height;
  if (key === bgKey) return;
  bgKey = key;
  const famPal = ART.BACKDROPS[fam];
  const monPal = m && m.def ? ART.palOf(m.def) : null;
  if (window.MMWWorld) {
    MMWWorld.paintBase(bgctx, env, famPal, themeKey, m ? (m.id.length * 31 + S.stage * 7) : 3);
  } else {
    bgctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bgctx.clearRect(0, 0, env.W, env.H);
    bgctx.fillStyle = famPal.sky[1];
    bgctx.fillRect(0, 0, env.W, env.H);
  }
  void monPal;
}

function drawBackgroundDynamic(c, t, pal, power, tint) {
  const themeKey = (S.monster && S.monster.theme) || 'peaks';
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

  /* 테마별 공기 연출 — 비·눈·재·모래·별빛·거품 … */
  if (window.MMWWorld) MMWWorld.ambient(c, env, t, themeKey, power, S.quality);

  /* 새 괴물 등장 — 배경이 휙 바뀌는 전환 연출 */
  if (S.bgSweep > 0) {
    const k = 1 - S.bgSweep;
    c.save();
    c.globalCompositeOperation = 'lighter';
    const bandW = env.W * 0.55;
    const bx = lerp(-bandW, env.W + bandW, easeOut(k));
    const bg2 = c.createLinearGradient(bx - bandW, 0, bx + bandW, 0);
    bg2.addColorStop(0, 'rgba(0,0,0,0)');
    bg2.addColorStop(0.4, rgbaHex(tint, 0.16));
    bg2.addColorStop(0.5, 'rgba(255,255,255,0.5)');
    bg2.addColorStop(0.6, rgbaHex(tint, 0.16));
    bg2.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalAlpha = Math.sin(Math.PI * k);
    c.fillStyle = bg2;
    c.fillRect(0, 0, env.W, env.H);
    /* 별가루 */
    for (let i = 0; i < 26; i++) {
      const px = bx + (hash(i) - 0.5) * bandW * 1.6;
      const py = hash(i + 51) * env.H;
      c.globalAlpha = Math.sin(Math.PI * k) * (0.4 + hash(i + 9) * 0.6);
      c.fillStyle = i % 3 ? '#ffffff' : tint;
      c.beginPath(); c.arc(px, py, 1 + hash(i + 3) * 2.4, 0, 6.3); c.fill();
    }
    c.restore();
    S.bgSweep = Math.max(0, S.bgSweep - 0.035);
  }
}

/* ---------------- 렌더 루프 ---------------- */
/* 괴물의 공격 동작 정의 (ms) */
const ATTACKS = {
  punch: { wind: 290, strike: 150, hold: 90, rec: 300 },
  swing: { wind: 320, strike: 190, hold: 80, rec: 320 },
  slam: { wind: 340, strike: 140, hold: 120, rec: 360 },
  roar: { wind: 240, strike: 230, hold: 110, rec: 300 }
};

function attackPose(atk) {
  const A = ATTACKS[atk.type] || ATTACKS.punch;
  let p = atk.t;
  if (p < A.wind) return { ph: 'windup', k: p / A.wind };
  p -= A.wind;
  if (p < A.strike) return { ph: 'strike', k: p / A.strike };
  p -= A.strike;
  if (p < A.hold) return { ph: 'strike', k: 1 };
  p -= A.hold;
  return { ph: 'recover', k: Math.min(1, p / A.rec) };
}

/* 괴물이 살아 움직이는 대기 모션 + 공격 모션 */
function updateMonsterMotion(m, dt) {
  const t = S.t;
  m.enter = Math.min(1, m.enter + dt / 400);
  if (m.dying) m.death = Math.min(1, m.death + dt / (m.deathMode === 'space' ? 980 : 760));
  m.flash = Math.max(0, m.flash - dt / 150);
  m.squash = Math.max(0, m.squash - dt / 210);
  m.knock = Math.max(0, m.knock - dt / 240);

  /* 공격 스케줄 */
  if (!m.dying && S.started) {
    if (m.atk) {
      m.atk.t += dt;
      if (m.atk.t >= m.atk.dur) m.atk = null;
    } else {
      m.atkCd -= dt;
      if (m.atkCd <= 0) startAttack(m);
    }
  }

  const ip = m.idleSeed || 0;
  const enterEase = easeOut(m.enter);
  const pose = {
    dx: Math.sin(t * 0.62 + ip * 0.4) * 5.5,
    dy: Math.sin(t * 1.7 + ip) * 4.4 + Math.sin(t * 3.3 + ip * 1.3) * 1.5,
    rot: Math.sin(t * 0.9 + ip * 0.7) * 0.017 + Math.sin(t * 2.5 + ip) * 0.005,
    sx: 1 + Math.sin(t * 1.75 + ip) * 0.019,
    sy: 1 - Math.sin(t * 1.75 + ip) * 0.024,
    alpha: 1,
    atk: null
  };
  /* 들어올 때 살짝 튀어 오르는 착지 */
  const land = m.enter < 1 ? Math.sin(Math.PI * enterEase) * 0.06 : 0;
  pose.sy += land; pose.sx -= land * 0.6;

  /* 공격 자세 */
  if (m.atk) {
    const ap = attackPose(m.atk);
    const k = ap.k;
    const type = m.atk.type;
    pose.atk = { type, ph: ap.ph, k };
    if (ap.ph === 'windup') {
      if (type === 'punch') { pose.dy -= 9 * k; pose.rot -= 0.05 * k; pose.sx *= 1 - 0.03 * k; }
      else if (type === 'swing') { pose.rot -= 0.1 * k; pose.dx -= 12 * k; }
      else if (type === 'slam') { pose.dy -= 16 * k; pose.sy *= 1 + 0.04 * k; }
      else { pose.sy *= 1 - 0.03 * k; pose.rot += 0.02 * k; }
    } else if (ap.ph === 'strike') {
      const e = easeOut(k);
      if (type === 'punch') { pose.dy += 22 * e; pose.rot += 0.03 * e; pose.sx *= 1 + 0.06 * e; pose.sy *= 1 + 0.04 * e; }
      else if (type === 'swing') { pose.rot += 0.07 * e; pose.dx += 16 * e; }
      else if (type === 'slam') { pose.dy += 14 * e; pose.sy *= 1 - 0.03 * e; }
      else { pose.sy *= 1 + 0.07 * e; pose.sx *= 1 + 0.04 * e; pose.dx += Math.sin(t * 60) * 3 * e; }
    }
  }

  /* 피격 */
  if (m.squash > 0.01) {
    pose.sx *= 1 + m.squash * 0.1;
    pose.sy *= 1 - m.squash * 0.12;
  }
  pose.dx -= m.knock * 22;
  pose.dy += m.knock * 8;

  /* 격파 연출 — 우주로 / 감옥으로 */
  const dk = m.death;
  if (m.dying && m.deathMode === 'space') {
    const e = Math.pow(dk, 1.6);
    pose.dx += 95 * e;
    pose.dy -= 250 * e;
    pose.rot += Math.PI * 6 * e;
    const sh = 1 - 0.85 * e;
    pose.sx *= sh; pose.sy *= sh;
    pose.alpha = 1 - clamp((dk - 0.55) / 0.45);
  } else if (m.dying && m.deathMode === 'cage') {
    const e = easeOut(dk);
    pose.sx *= 1 - 0.12 * e;
    pose.sy *= 1 - 0.16 * e;
    pose.flashK = Math.max(0, 1 - dk * 3);
    pose.alpha = 1 - clamp((dk - 0.72) / 0.28);
  } else if (m.dying) {
    pose.alpha = 1 - clamp((dk - 0.3) / 0.7);
    pose.sy *= 1 - 0.1 * dk;
  }

  const enterScale = (0.72 + enterEase * 0.28);
  pose.sx *= enterScale;
  pose.sy *= enterScale;
  pose.alpha *= 0.35 + enterEase * 0.65;
  return pose;
}

function startAttack(m, forcedType) {
  if (!S.started || m.dying) return;
  /* 팔이 없는 괴물(슬라임·크라켄·유령)은 무기 대신 주먹·포효 위주로 움직인다 */
  const armless = m.family === 'slime' || m.family === 'kraken' || m.family === 'ghost';
  const types = armless ? ['punch', 'punch', 'roar', 'slam'] : ['punch', 'swing', 'slam', 'roar'];
  const type = forcedType || types[(m.atkSpent + Math.floor(Math.random() * 2)) % types.length];
  m.atkSpent = (m.atkSpent || 0) + 1;
  const A = ATTACKS[type];
  m.atk = { type, t: 0, dur: A.wind + A.strike + A.hold + A.rec };
  m.atkCd = 4200 + Math.random() * 3200;
  Sound.whoosh(type !== 'roar');
  if (type === 'roar') Sound.roar();
  const strikeAt = A.wind;
  setTimeout(() => {
    if (!S.started || S.monster !== m || m.dying) return;
    Sound.thud(type === 'slam');
    S.shake = Math.max(S.shake, type === 'slam' ? 9 : 6);
    S.warn = 1;
    const mp = ART.palOf(m.def);
    if (type === 'slam') {
      spawnFx({ k: 'quake', life: 700 });
      spawnFx({ k: 'debris', n: 12, color: mp.body, life: 600 });
    } else if (type === 'punch') {
      spawnFx({ k: 'impactStar', size: 0.7, life: 380, oy: 10 });
      spawnFx({ k: 'spark', n: 10, color: mp.glow, life: 420 });
    } else if (type === 'swing') {
      spawnFx({ k: 'slash', angle: 0.9, span: 1.5, life: 420 });
      spawnFx({ k: 'spark', n: 12, color: mp.glow, life: 420 });
    } else {
      spawnFx({ k: 'sonic', life: 520 });
      spawnFx({ k: 'shockring', r: 1.2, life: 480, color: mp.glow });
    }
  }, strikeAt);
}

/* 감옥(포획) 연출 — 격파한 괴물을 철창에 가둔다 */
function drawCage(c, m, scale) {
  const cg = S.cage;
  if (!cg) return;
  const k = clamp(cg.t / cg.dur);
  const fallK = clamp(k / 0.52);
  const dropY = -env.H * 0.95 * (1 - easeInOut(fallK));
  const cx = env.cx;
  const baseY = env.cy + 150 * scale;
  const w = 250 * scale, h = 300 * scale;
  const top = baseY - h + dropY;
  const slamK = clamp((k - 0.5) / 0.12);

  c.save();
  c.translate(cx, top);
  /* 충격 링 */
  if (slamK > 0 && slamK < 1) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = (1 - slamK) * 0.7;
    c.strokeStyle = '#bff3ff';
    c.lineWidth = 5 * (1 - slamK) + 1;
    c.beginPath(); c.ellipse(0, h, w * (0.6 + slamK * 0.9), w * 0.22 * (0.6 + slamK * 0.9), 0, 0, 6.3); c.stroke();
    c.restore();
  }
  /* 위 판 */
  const g = c.createLinearGradient(-w / 2, 0, w / 2, 0);
  g.addColorStop(0, '#5d6b84');
  g.addColorStop(0.35, '#cfd9e6');
  g.addColorStop(0.6, '#8b99ad');
  g.addColorStop(1, '#3c475c');
  c.fillStyle = g;
  c.beginPath(); c.roundRect(-w * 0.56, -18 * scale, w * 1.12, 26 * scale, 7 * scale); c.fill();
  c.strokeStyle = '#1a2230'; c.lineWidth = 3 * scale; c.stroke();
  /* 자물쇠 */
  c.fillStyle = '#ffd166';
  c.beginPath(); c.roundRect(-13 * scale, -30 * scale, 26 * scale, 22 * scale, 4 * scale); c.fill();
  c.strokeStyle = '#5a3d00'; c.lineWidth = 2 * scale; c.stroke();
  c.strokeStyle = '#ffeaa0'; c.lineWidth = 3 * scale;
  c.beginPath(); c.arc(0, -32 * scale, 8 * scale, Math.PI, 0); c.stroke();

  /* 철창 */
  const bars = 5;
  for (let i = 0; i <= bars; i++) {
    const x = -w / 2 + (i / bars) * w;
    c.strokeStyle = '#1a2230';
    c.lineWidth = 9 * scale;
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
    c.strokeStyle = i % 2 ? '#aebdd0' : '#dbe6f2';
    c.lineWidth = 4 * scale;
    c.beginPath(); c.moveTo(x, 2 * scale); c.lineTo(x, h - 2 * scale); c.stroke();
  }
  /* 가로대 */
  [0.34, 0.68, 1].forEach((fy) => {
    c.strokeStyle = '#1a2230';
    c.lineWidth = 8 * scale;
    c.beginPath(); c.moveTo(-w / 2, h * fy); c.lineTo(w / 2, h * fy); c.stroke();
    c.strokeStyle = '#c8d6e6'; c.lineWidth = 3.5 * scale;
    c.beginPath(); c.moveTo(-w / 2, h * fy); c.lineTo(w / 2, h * fy); c.stroke();
  });

  /* 봉인 빛 */
  const seal = clamp((k - 0.62) / 0.2);
  if (seal > 0) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = Math.sin(Math.PI * clamp(seal)) * 0.9;
    c.strokeStyle = '#7fe3ff';
    c.lineWidth = 5 * scale;
    c.beginPath(); c.roundRect(-w * 0.52, 4 * scale, w * 1.04, h - 8 * scale, 10 * scale); c.stroke();
    c.globalAlpha = Math.sin(Math.PI * clamp(seal)) * 0.5;
    c.fillStyle = '#7fe3ff';
    c.fillRect(-w * 0.5, 4 * scale, w, h - 8 * scale);
    c.restore();
  }
  c.restore();
}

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

  ensureBackdrop(m);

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

    const pose = updateMonsterMotion(m, dt);
    const scale = monsterScale(m);
    const dieK = easeIn(m.death);

    /* 괴물만 담는 작은 버퍼 (전체 화면 버퍼는 느리다) */
    const bw = Math.min(canvas.width, Math.max(64, Math.round(720 * scale * dpr)));
    const bh = Math.min(canvas.height, Math.max(64, Math.round(760 * scale * dpr)));
    if (buf.width !== bw || buf.height !== bh) { buf.width = bw; buf.height = bh; }
    const bcw = bw / dpr, bch = bh / dpr;
    bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bctx.clearRect(0, 0, bcw, bch);
    bctx.save();
    bctx.translate(
      bcw / 2 + (pose.dx + m.knock * 0) * scale,
      bch / 2 + 20 * scale + pose.dy * scale
    );
    bctx.rotate(pose.rot);
    bctx.scale(scale * pose.sx, scale * pose.sy);
    bctx.globalAlpha = pose.alpha;
    ART.draw(bctx, S.t + m.bob, m.def);
    /* 괴물의 주먹·무기·포효 오버레이 */
    if (pose.atk) {
      MMWWorld.drawAttack(bctx, pose.atk.type, pose.atk.ph, pose.atk.k, ART.palOf(m.def), S.t);
    }
    if (m.flash > 0.02 || (pose.flashK || 0) > 0.02) {
      bctx.globalCompositeOperation = 'source-atop';
      bctx.fillStyle = 'rgba(255,255,255,' + Math.max(m.flash * 0.95, (pose.flashK || 0) * 0.9) + ')';
      bctx.fillRect(-bcw, -bch, bcw * 2, bch * 2);
      bctx.globalCompositeOperation = 'source-over';
    }
    bctx.restore();
    c.drawImage(buf, env.cx - bcw / 2, env.cy - bch / 2 + 20 * scale, bcw, bch);

    /* 우주로 날아간 끝의 반짝임 */
    if (m.dying && m.deathMode === 'space') {
      const dd = m.death;
      const e = Math.pow(dd, 1.6);
      const sx2 = env.cx + 95 * e * scale;
      const sy2 = env.cy + 20 * scale - 250 * e * scale - 30;
      /* 날아간 자취 */
      c.save();
      c.globalCompositeOperation = 'lighter';
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const q = i / (steps - 1);
        const px = lerp(env.cx, sx2, q * e);
        const py = lerp(env.cy + 20 * scale, sy2, q * e);
        c.globalAlpha = (1 - q) * 0.7 * e;
        c.fillStyle = i % 2 ? '#ffffff' : '#ffe9a8';
        c.beginPath(); c.arc(px, py, 1.5 + (1 - q) * 3.5, 0, 6.3); c.fill();
      }
      if (dd > 0.6) {
        const tw = clamp((dd - 0.6) / 0.28);
        c.globalAlpha = Math.sin(Math.PI * tw) * 0.95;
        const R = 26 + tw * 90;
        const sg2 = c.createRadialGradient(sx2, sy2, 1, sx2, sy2, R);
        sg2.addColorStop(0, '#ffffff');
        sg2.addColorStop(0.35, rgbaHex(ART.palOf(m.def).glow, 0.9));
        sg2.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg2;
        c.beginPath(); c.arc(sx2, sy2, R, 0, 6.3); c.fill();
        c.strokeStyle = '#ffffff'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(sx2 - R, sy2); c.lineTo(sx2 + R, sy2); c.moveTo(sx2, sy2 - R); c.lineTo(sx2, sy2 + R); c.stroke();
      }
      c.restore();
    }

    /* 감옥 연출 */
    if (S.cage) {
      S.cage.t += dt;
      drawCage(c, m, scale);
      if (S.cage.t >= S.cage.dur) S.cage = null;
    }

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

  /* 괴물의 일격이 들어올 때 — 붉은 위협 물결 */
  if (S.warn > 0.01) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    const wg = c.createRadialGradient(env.W / 2, env.H * 0.55, env.H * 0.25, env.W / 2, env.H * 0.55, env.H * 0.85);
    wg.addColorStop(0, 'rgba(0,0,0,0)');
    wg.addColorStop(1, 'rgba(255,70,60,' + (0.22 * S.warn) + ')');
    c.fillStyle = wg;
    c.fillRect(0, 0, env.W, env.H);
    c.restore();
    S.warn = Math.max(0, S.warn - dt / 420);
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
    const ratio = clamp(m.hp / Math.max(1, m.maxHp));
    hpFill.style.width = (ratio * 100).toFixed(1) + '%';
    hpFill.className = ratio > 0.75 ? '' : ratio > 0.25 ? 'warn' : 'danger';
    hpText.textContent = m.hp > 0 ? '남은 ' + m.hp + '타' : '격파!';
    const hpBox = hpFill.parentElement;
    hpBox.setAttribute('aria-valuenow', String(Math.round(ratio * 100)));
    mnameEl.textContent = m.name + (m.boss ? ' ★' : '');
    stageEl.textContent = 'STAGE ' + S.stage;
  }
  const tier = tierFor(Math.max(1, S.combo));
  tierHint.textContent = S.combo > 0
    ? '콤보 ' + S.combo + ' · ' + tier.name + ' 기술'
    : '정답 2개면 괴물 격파! 콤보를 쌓으면 강한 기술!';
  const capturedN = Object.keys(S.hunts).length;
  if (codexCountEl) codexCountEl.textContent = capturedN + '/' + ART.MONSTERS.length;
  if (codexTitleCountEl) codexTitleCountEl.textContent = S.unlocked.size + '/' + TECHNIQUES.length;
  if (dexCountEl) dexCountEl.textContent = capturedN + '/' + ART.MONSTERS.length;
  if (dexTitleCountEl) dexTitleCountEl.textContent = capturedN + '/' + ART.MONSTERS.length;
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

function popText(text, color, small, big) {
  const el = document.createElement('div');
  el.className = 'pop' + (small ? ' small' : '') + (big ? ' big' : '');
  el.style.color = color || '#ffffff';
  el.style.left = (44 + Math.random() * 16) + '%';
  el.style.top = (30 + Math.random() * 14) + '%';
  el.textContent = text;
  popsEl.appendChild(el);
  setTimeout(() => el.remove(), big ? 1150 : 950);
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
  S.totalCorrect += 1;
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
  Save.data.totalCorrect = S.totalCorrect;
  Save.persist();

  const m = S.monster;
  m.hits = Math.max(0, m.hits - 1);
  m.hp = m.hits;
  const final = m.hits <= 0;
  m.flash = 1;
  m.squash = 1;
  m.knock = 1;
  S.shake = Math.min(34, (final ? 18 : 9) + tierIdx * 4 + S.combo * 0.35);
  S.punch = final ? 1.2 : tierIdx >= 3 ? 1 : 0.55;
  S.hitstop = final ? 90 : tierIdx >= 3 ? 55 + tierIdx * 14 : 26;
  S.flashA = final ? 0.24 : [0.07, 0.09, 0.13, 0.17, 0.21, 0.26][tierIdx] || 0.09;
  S.flashColor = (ELEMENTS[tech.el] || {}).color || '#ffffff';
  S.lastTech = tech;

  Sound.tech(tech, tierIdx);
  Sound.hit();
  castFx(tech);
  showBanner(tech, isNew);

  /* 타격 텍스트 — 1타 / 막타 */
  const mp = ART.palOf(m.def);
  if (final) {
    popText(['막타!', 'CRITICAL!', '격파!', '한 방에!'][Math.floor(Math.random() * 4)], '#ffe066', false, true);
  } else {
    popText(['1타!', '명중!', 'HIT!', '들어갔다!'][Math.floor(Math.random() * 4)], '#ffffff', false, true);
    popText('한 타 더!', tier.color, true);
  }
  if (S.combo >= 3) popText(S.combo + ' COMBO', tier.color, true);
  if (S.combo === 10) showToast('콤보 10! 초필살 해금!', true);
  if (S.combo === 20) showToast('콤보 20! 궁극기 개방!', true);
  if (S.combo === 30) showToast('콤보 30! 전설급 폭발!', true);

  /* 피격 파편 + 충격 */
  spawnFx({ k: 'debris', n: (final ? 26 : 16) + tierIdx * 9, color: mp.body, life: 620 });
  spawnFx({ k: 'impactStar', size: 0.8 + tierIdx * 0.12, at: 0, color: '#ffffff', life: 420 });
  spawnFx({ k: 'spark', n: (final ? 30 : 14) + tierIdx * 8, at: 0, color: mp.glow, life: 480 });
  spawnFx({ k: 'shockring', r: 1.3 + tierIdx * 0.22, at: 20, color: S.flashColor, life: 420 });
  if (final) {
    spawnFx({ k: 'shockring', r: 2.6, at: 60, life: 620, color: '#ffffff' });
  } else if (tierIdx >= 3) {
    spawnFx({ k: 'shockring', r: 1.6 + tierIdx * 0.3, at: 40, color: S.flashColor, life: 520 });
  }

  qansEl.textContent = String(S.cur.answer);
  flashClass(questionEl, 'flashGood');
  popHudCombo();
  updateHud();

  if (final) {
    killMonster();
  } else {
    /* 2문제로 끝나는 빠른 템포 — 한 타 뒤 260ms 만에 다음 문제 */
    setTimeout(() => {
      if (!S.started) { S.busy = false; padEl.classList.remove('locked'); return; }
      newProblem();
      padEl.classList.remove('locked');
      S.busy = false;
    }, 260);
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
  /* 틀리면 괴물이 바로 반격한다 (재미용 연출 — 문제 풀이는 그대로 가능) */ fadeCounter();
  updateHud();
}

let counterTimer = null;
function fadeCounter() {
  clearTimeout(counterTimer);
  counterTimer = setTimeout(() => {
    if (!S.started || !S.monster || S.monster.dying) return;
    startAttack(S.monster, Math.random() < 0.6 ? 'punch' : 'slam');
  }, 120);
}

function killMonster() {
  S.busy = true;
  const m = S.monster;
  m.dying = true;
  m.atk = null;
  clearTimeout(counterTimer);
  /* 격파 연출은 번갈아: 우주로 날리기 ↔ 감옥에 가두기 */
  m.deathMode = S.capAlt % 2 === 0 ? 'space' : 'cage';
  S.capAlt += 1;

  /* 사냥 기록 — 괴물별 포획 횟수·첫 포획·최근 포획 */
  const firstCapture = !S.hunts[m.id];
  const h = S.hunts[m.id] || { n: 0, first: 0, last: 0 };
  h.n += 1;
  if (!h.first) h.first = Date.now();
  h.last = Date.now();
  S.hunts[m.id] = h;
  S.kills += 1;
  Save.data.kills = S.kills;
  Save.data.hunts = S.hunts;
  Save.data.dex = Array.from(S.dex);
  Save.data.stage = S.stage;
  Save.persist();

  const mp = ART.palOf(m.def);
  if (m.deathMode === 'cage') {
    S.cage = { t: 0, dur: 1000 };
    S.shake = 26;
    S.hitstop = 110;
    setTimeout(() => {
      Sound.cage();
      Sound.thud(true);
      S.shake = Math.max(S.shake, 20);
      spawnFx({ k: 'quake', life: 720 });
      spawnFx({ k: 'debris', n: 22, color: mp.body, life: 700 });
      spawnFx({ k: 'flash', a: 0.42, life: 320 });
    }, 470);
  } else {
    Sound.launch();
    S.shake = 24;
    S.hitstop = 90;
    spawnFx({ k: 'shockring', r: 2.8, life: 700, color: mp.glow });
  }
  Sound.kill();
  spawnFx({ k: 'supernova', color: mp.glow, life: 900 });
  spawnFx({ k: 'shockring', r: 3.2, life: 820 });
  spawnFx({ k: 'spark', n: 60, life: 1000, color: mp.body });
  spawnFx({ k: 'debris', n: 40, life: 900, color: mp.body });
  spawnFx({ k: 'flames', n: 16, life: 1000, color: mp.glow });
  spawnFx({ k: 'flash', a: 0.55, life: 400 });

  /* 격파 배너 */
  const el = document.createElement('div');
  el.className = 'banner clear show';
  const name = document.createElement('div');
  name.className = 'tname';
  name.textContent = m.deathMode === 'cage' ? '포획!' : '격파!';
  el.appendChild(name);
  const sub = document.createElement('div');
  sub.className = 'tmeta';
  sub.textContent = m.name + (m.deathMode === 'cage' ? ' → 수집함에 갇혔어!' : ' → 우주로 날아갔어!');
  el.appendChild(sub);
  mountBanner(el);
  setTimeout(() => { if (el.parentNode) el.remove(); }, 1150);

  /* 처음 잡은 괴물 */
  if (firstCapture) {
    S.newCapture = m.id;
    Sound.capture();
    setTimeout(() => {
      popText('NEW! 수집 완료', '#ffe066', false, true);
      showToast('새 괴물 수집! 수집함에서 볼 수 있어', true);
    }, 320);
  }

  padEl.classList.add('locked');
  updateHud();

  setTimeout(() => {
    if (!S.started) { S.busy = false; padEl.classList.remove('locked'); return; }
    S.stage += 1;
    Save.data.stage = S.stage;
    S.cage = null;
    S.monster = makeMonster(S.stage);
    S.monsterId = S.monster.id;
    addDex(S.monster.id);
    S.bgSweep = 1;
    S.flashA = 0.18;
    S.flashColor = '#ffffff';
    Sound.summon();
    const themeName = window.MMWWorld ? MMWWorld.label(S.monster.theme) : '';
    if (themeName) showToast('⚡ ' + themeName + ' — 새 괴물 등장!', true);
    Save.persist();
    S.busy = false;
    padEl.classList.remove('locked');
    updateHud();
    newProblem();
  }, 1060);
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
  const capturedIds = Object.keys(S.hunts);

  /* ── 기록 요약 ── */
  const box = document.createElement('div');
  box.className = 'cap-summary';
  [
    ['누적 사냥', String(Save.data.kills || 0), '마리'],
    ['수집한 괴물', capturedIds.length + ' / ' + ART.MONSTERS.length, '종'],
    ['누적 정답', String(Save.data.totalCorrect || 0), '개'],
    ['최고 콤보', String(S.bestCombo), ''],
    ['스테이지', String(S.stage), '']
  ].forEach((row) => {
    const c = document.createElement('div');
    c.className = 'cap-stat';
    const k = document.createElement('span'); k.textContent = row[0];
    const v = document.createElement('b'); v.textContent = row[1];
    c.appendChild(k); c.appendChild(v);
    if (row[2]) { const u = document.createElement('i'); u.textContent = row[2]; c.appendChild(u); }
    box.appendChild(c);
  });
  dexListEl.appendChild(box);

  /* ── 백업 / 복원 ── */
  const tools = document.createElement('div');
  tools.className = 'cap-tools';
  const exBtn = document.createElement('button');
  exBtn.type = 'button'; exBtn.className = 'cap-tool';
  exBtn.textContent = '⬇ 기록 백업';
  exBtn.addEventListener('click', exportSave);
  const imBtn = document.createElement('button');
  imBtn.type = 'button'; imBtn.className = 'cap-tool';
  imBtn.textContent = '⬆ 기록 복원';
  imBtn.addEventListener('click', () => { if (importInput) importInput.click(); });
  tools.appendChild(exBtn); tools.appendChild(imBtn);
  dexListEl.appendChild(tools);

  /* ── 수집함(감옥) ── */
  for (const fam of ART.families()) {
    const list = ART.MONSTERS.filter((m) => m.family === fam);
    const got = list.filter((d) => S.hunts[d.id]).length;
    const head = document.createElement('div');
    head.className = 'codex-group';
    head.textContent = ART.FAMILY_LABEL[fam] + ' · ' + got + '/' + list.length + ' 수집';
    head.style.color = ART.TINTS[list[0].tint].glow;
    dexListEl.appendChild(head);
    const grid = document.createElement('div');
    grid.className = 'dex-grid';
    for (const def of list) {
      const h = S.hunts[def.id];
      const card = document.createElement('div');
      card.className = 'dex-card' + (h ? ' caged' : ' locked') + (def.family === 'sand' ? ' sand' : '');
      if (h && S.newCapture === def.id) card.classList.add('fresh');
      const cv = document.createElement('canvas');
      cv.width = 76; cv.height = 76;
      cv.className = 'dex-thumb';
      if (h) drawThumb(cv, def);
      card.appendChild(cv);
      const nm = document.createElement('div');
      nm.className = 'dex-name';
      nm.textContent = h ? def.name : '???';
      const fm = document.createElement('div');
      fm.className = 'dex-fam';
      fm.textContent = h ? ART.FAMILY_LABEL[def.family] : '미발견';
      card.appendChild(nm); card.appendChild(fm);
      if (h) {
        const cnt = document.createElement('div');
        cnt.className = 'dex-count';
        cnt.textContent = '×' + h.n;
        card.appendChild(cnt);
        const fmt = (ts) => {
          if (!ts) return '';
          const d = new Date(ts);
          return (d.getMonth() + 1) + '.' + d.getDate();
        };
        card.title = def.name + ' · ' + h.n + '번 포획' +
          (h.first ? ' · 첫 포획 ' + fmt(h.first) : '') +
          (h.last ? ' · 최근 ' + fmt(h.last) : '');
      }
      grid.appendChild(card);
    }
    dexListEl.appendChild(grid);
  }
}

/* ---------------- 기록 백업 · 복원 ---------------- */
function exportSave() {
  try {
    const payload = { app: 'monster-math-warmup', v: SAVE_VERSION, savedAt: new Date().toISOString(), data: Save.data };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    a.href = url;
    a.download = '괴물격파-기록-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    showToast('기록을 파일로 저장했어!', true);
  } catch (err) {
    showToast('백업에 실패했어', true);
  }
}

function sanitizeData(raw) {
  const d = raw && raw.data ? raw.data : raw;
  if (!d || typeof d !== 'object') return null;
  const out = {
    v: SAVE_VERSION,
    bestCombo: Math.max(0, Number(d.bestCombo) || 0),
    kills: Math.max(0, Number(d.kills) || 0),
    totalCorrect: Math.max(0, Number(d.totalCorrect) || 0),
    stage: Math.max(1, Number(d.stage) || 1),
    unlocked: Array.isArray(d.unlocked) ? d.unlocked.filter((x) => typeof x === 'string' && TECHNIQUES.some((t) => t.id === x)) : [],
    dex: Array.isArray(d.dex) ? d.dex.filter((x) => typeof x === 'string' && ART.MONSTERS.some((m) => m.id === x)) : [],
    hunts: {},
    muted: !!d.muted,
    mode: MODES[d.mode] ? d.mode : 'add'
  };
  const src = d.hunts && typeof d.hunts === 'object' ? d.hunts : {};
  Object.keys(src).forEach((id) => {
    if (!ART.MONSTERS.some((m) => m.id === id)) return;
    const h = src[id];
    if (!h || typeof h !== 'object') return;
    out.hunts[id] = { n: Math.max(1, Math.floor(Number(h.n) || 1)), first: Number(h.first) || 0, last: Number(h.last) || 0 };
  });
  out.dex = Array.from(new Set(out.dex.concat(Object.keys(out.hunts))));
  return out;
}

function applySaveData(data) {
  Save.data = data;
  Save.persist();
  S.bestCombo = data.bestCombo;
  S.kills = data.kills;
  S.totalCorrect = data.totalCorrect;
  S.stage = data.stage;
  S.unlocked = new Set(data.unlocked);
  S.dex = new Set(data.dex);
  S.hunts = data.hunts;
  S.mode = DATA_MODE_OK(data.mode) ? data.mode : 'add';
  Sound.muted = !!data.muted;
  muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  Sound.applyMute();
  applyModeUi();
  refreshRecords();
  updateHud();
}
const DATA_MODE_OK = (m) => !!MODES[m];

function importSave(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = sanitizeData(JSON.parse(String(reader.result)));
      if (!data) throw new Error('bad');
      applySaveData(data);
      showToast('기록 복원 완료! ' + Object.keys(data.hunts).length + '종 수집', true);
      renderDex();
    } catch (err) {
      showToast('복원할 수 없는 파일이야', true);
    }
  };
  reader.onerror = () => showToast('파일을 읽지 못했어', true);
  reader.readAsText(file);
}

function refreshRecords() {
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set('recBest', S.bestCombo);
  set('recKills', S.kills);
  set('recDex', Object.keys(S.hunts).length);
  set('recStage', S.stage);
  set('recCorrect', Save.data.totalCorrect || 0);
  const btn = $('startBtn');
  if (btn) btn.textContent = S.stage > 1 || S.kills > 0 ? '⚔️ 이어서 배틀! (STAGE ' + S.stage + ')' : '⚔️ 배틀 시작!';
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

function closeCodex() { codexModal.hidden = true; S.newCapture = null; }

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
  S.stage = Math.max(1, S.stage || 1);
  S.combo = 0;
  S.power = 0;
  S.capAlt = 0;
  S.cage = null;
  S.newCapture = null;
  S.bag = shuffleBag();
  S.monster = makeMonster(S.stage);
  S.monsterId = S.monster.id;
  addDex(S.monster.id);
  effects = [];
  startScreen.hidden = true;
  updateHud();
  newProblem();
  Sound.summon();
  S.bgSweep = 0.8;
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
  S.hunts = Save.data.hunts || {};
  S.bestCombo = Save.data.bestCombo;
  S.kills = Save.data.kills;
  S.totalCorrect = Save.data.totalCorrect || 0;
  S.stage = Math.max(1, Save.data.stage || 1);
  Sound.muted = !!Save.data.muted;
  muteBtn.textContent = Sound.muted ? '🔇' : '🔊';
  muteBtn.setAttribute('aria-pressed', String(Sound.muted));

  /* 기록 복원용 파일 입력 */
  importInput = document.createElement('input');
  importInput.type = 'file';
  importInput.accept = 'application/json,.json';
  importInput.hidden = true;
  importInput.addEventListener('change', () => {
    const f = importInput.files && importInput.files[0];
    if (f) importSave(f);
    importInput.value = '';
  });
  document.body.appendChild(importInput);

  refreshRecords();

  buildPad();
  renderCodexCount();
  applyModeUi();
  resizeCanvas();
  updateHud();

  startBtn.addEventListener('click', startGame);
  muteBtn.addEventListener('click', toggleMute);
  codexBtn.addEventListener('click', () => openCodex('dex'));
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
    if (!raw) return;
    const o = JSON.parse(raw);
    this.data.bestCombo = Number(o.bestCombo) || 0;
    this.data.kills = Number(o.kills) || 0;
    this.data.totalCorrect = Number(o.totalCorrect) || 0;
    this.data.stage = Math.max(1, Number(o.stage) || 1);
    this.data.unlocked = Array.isArray(o.unlocked) ? o.unlocked.filter((x) => typeof x === 'string') : [];
    this.data.dex = Array.isArray(o.dex) ? o.dex.filter((x) => typeof x === 'string') : [];
    this.data.muted = !!o.muted;
    this.data.mode = MODES[o.mode] ? o.mode : 'add';
    /* 괴물별 사냥 기록 */
    const hunts = {};
    const src = o.hunts && typeof o.hunts === 'object' ? o.hunts : {};
    Object.keys(src).forEach((id) => {
      const h = src[id];
      if (!h || typeof h !== 'object') return;
      hunts[id] = { n: Math.max(1, Math.floor(Number(h.n) || 1)), first: Number(h.first) || 0, last: Number(h.last) || 0 };
    });
    this.data.hunts = hunts;
    this.data.v = SAVE_VERSION;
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
      totalCorrect: S.totalCorrect,
      hp: S.monster ? Math.round(S.monster.hp) : null,
      maxHp: S.monster ? S.monster.maxHp : null,
      hits: S.monster ? S.monster.hits : null,
      hitsToKill: S.monster ? S.monster.hitsToKill : null,
      monster: S.monster ? S.monster.name : null,
      monsterId: S.monster ? S.monster.id : null,
      monsterFamily: S.monster ? S.monster.family : null,
      theme: S.monster ? S.monster.theme : null,
      attack: S.monster && S.monster.atk ? S.monster.atk.type : null,
      dying: S.monster ? !!S.monster.dying : false,
      deathMode: S.monster ? S.monster.deathMode : null,
      cage: !!S.cage,
      boss: S.monster ? !!S.monster.boss : false,
      question: { a: S.cur.a, b: S.cur.b, op: S.cur.op, answer: S.cur.answer },
      unlocked: S.unlocked.size,
      dex: S.dex.size,
      captured: Object.keys(S.hunts).length,
      effects: effects.length,
      power: Number(S.power.toFixed(2)),
      quality: S.quality
    };
  },
  /* 검증용: 저장 기록 요약 */
  records() {
    return {
      kills: Save.data.kills, totalCorrect: Save.data.totalCorrect, stage: Save.data.stage,
      bestCombo: Save.data.bestCombo, captured: Object.keys(Save.data.hunts || {}).length,
      hunts: Save.data.hunts, dex: Save.data.dex.length, unlocked: Save.data.unlocked.length,
      mode: Save.data.mode, rawKey: SAVE_KEY
    };
  },
  /* 검증용: 괴물 공격 모션을 즉시 재생 */
  attack(type) {
    if (!S.started || !S.monster) return null;
    startAttack(S.monster, type || 'punch');
    return S.monster.atk ? S.monster.atk.type : null;
  },
  /* 검증용: 격파 연출(우주로/감옥으로)만 재생 — 기록은 건드리지 않는다 */
  finisher(mode) {
    if (!S.started || !S.monster) return null;
    const m = S.monster;
    m.atk = null;
    m.dying = true;
    m.deathMode = mode === 'cage' ? 'cage' : 'space';
    m.death = 0;
    if (m.deathMode === 'cage') S.cage = { t: 0, dur: 1000 };
    return m.deathMode;
  },
  exportSave,
  /* 검증용: 백업 객체를 그대로 복원 경로에 태운다 */
  importData(obj) {
    const data = sanitizeData(obj);
    if (!data) return null;
    applySaveData(data);
    renderDex();
    return { captured: Object.keys(data.hunts).length, kills: data.kills, stage: data.stage };
  },
  themeLabels() { return window.MMWWorld ? Object.keys(MMWWorld.THEMES).map((k) => [k, MMWWorld.label(k)]) : []; },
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
