import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';


import * as store from './store_index.js';
import * as bgm from './bgm.js';
import qrcode from 'qrcode-generator';
import { BAD, hasBad, cleanSay, BadWordError } from './badwords.js';
import { dataSaverNote, initFeed, openFeed as openShorts, openStory, hasStory, askBlock, askReport, openBlockList, openShop } from './feed.js';

// =============== data ===============
const WALLS = {
  sky: { name: '하늘 땡땡이', l: '#c4e4ff', r: '#fff1dc', door: 0xff9a52 },
  pink: { name: '딸기 우유', l: '#ffd6e4', r: '#fff4e6', door: 0x7ec8e3 },
  mint: { name: '민트 초코', l: '#c9f2dd', r: '#fffbe9', door: 0xc7a0ff },
  lav: { name: '라벤더', l: '#e3d9ff', r: '#fff6ee', door: 0xffc94d },
  cream: { name: '크림 무지', l: '#f3e6cf', r: '#fdf6e9', door: 0xb98a5e, p: 'plain', q: 'plain' },
  check: { name: '노란 체크', l: '#ffe9b8', r: '#fff8e8', door: 0x6fae7a, p: 'check', q: 'plain' },
  flower: { name: '들꽃', l: '#fdeef0', r: '#fff8ef', door: 0xe98aa6, p: 'flower', q: 'plain' },
  cloud: { name: '뭉게구름', l: '#a9d6fb', r: '#e6f3fd', door: 0xffc94d, p: 'cloud', q: 'plain' },
  heart: { name: '하트', l: '#ffcbd9', r: '#fff1f4', door: 0xffffff, p: 'heart', q: 'stripes' },
  leaf: { name: '숲속 잎사귀', l: '#c3d8b2', r: '#f3f4e3', door: 0xb27a4a, p: 'leaf', q: 'plain' },
  brick: { name: '붉은 벽돌', l: '#c67a60', r: '#f2e3d4', door: 0x4f7f8c, p: 'brick', q: 'plain' },
  panel: { name: '나무 벽', l: '#d8ab7a', r: '#f6e8d3', door: 0x6b8f71, p: 'panel', q: 'plain' },
  grid: { name: '회색 타일', l: '#d3d8de', r: '#eff1f4', door: 0x5b6b8c, p: 'grid', q: 'plain' },
  star: { name: '별밤', l: '#46508c', r: '#6771ab', door: 0xffd166, p: 'star', q: 'plain' },
};
const FLOORS = { wood: { name: '밝은 원목', a: '#eab983', b: '#e0ab70' }, walnut: { name: '진한 원목', a: '#c98d5e', b: '#bd8052' }, tile: { name: '하얀 타일', a: '#f5f1ea', b: '#ebe5dc', k: 'tile' },
  ondol: { name: '노란 장판', a: '#ecd48f', b: '#e3c87c', k: 'ondol' }, herring: { name: '헤링본 마루', a: '#d9a873', b: '#c99460', k: 'herring' }, checker: { name: '체크 타일', a: '#fbf8f2', b: '#8fb7a5', k: 'checker' },
  carpet: { name: '폭신 카펫', a: '#cfc3e6', b: '#c1b3dd', k: 'carpet' }, marble: { name: '대리석', a: '#f3f1ef', b: '#d9d5d1', k: 'marble' }, grass: { name: '잔디', a: '#9ccb74', b: '#86b95f', k: 'grass' } };
const SHIRTS = [0xff8fab, 0x7ec8e3, 0xffd166, 0x7dd3a8, 0xc7a0ff, 0xff9a52];
const HAIRS = [0x3b2a24, 0x6b4a2f, 0x2e2420, 0xc98b5a, 0x8a8f9c];
const ICONS = {"undo": "<path d=\"M8.500 5L4 9.500 8.500 14\"/><path d=\"M4 9.500h9.500a5.500 5.500 0 010 11H9\"/>", "redo": "<path d=\"M15.500 5L20 9.500 15.500 14\"/><path d=\"M20 9.500h-9.500a5.500 5.500 0 000 11H15\"/>", "move": "<path d=\"M12 3v18M3 12h18M9 5.500L12 3l3 2.500M9 18.500l3 2.500 3-2.500M5.500 9L3 12l2.500 3M18.500 9L21 12l-2.500 3\"/>", "rot": "<path d=\"M19.500 12a7.500 7.500 0 11-2.300-5.400\"/><path d=\"M19.500 3.500v4.500H15\"/>", "lift": "<path d=\"M12 20V5M6 11l6-6 6 6\"/>", "lock": "<rect x=\"5\" y=\"10.500\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 10.500V8a4 4 0 018 0v2.500\"/>", "stand": "<circle cx=\"12\" cy=\"7\" r=\"3.500\"/><path d=\"M6.500 20.500c0-4 2-7 5.500-7s5.500 3 5.500 7z\"/>", "send": "<path d=\"M4 12l16-8-5 16-3.500-6.500z\"/>", "check": "<path d=\"M5 12.500l4.500 4.500L19 7.500\"/>", "link": "<path d=\"M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.700-5.700l-1.500 1.500M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.700 5.700l1.500-1.500\"/>", "wave": "<path d=\"M3 11c3 0 3-3 6-3s3 3 6 3 3-3 6-3M3 17c3 0 3-3 6-3s3 3 6 3 3-3 6-3\"/>", "chair": "<path d=\"M8 12V5.500a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2V12M6 12h12v3.500H6zM7.500 15.500v5M16.500 15.500v5\"/>", "heart": "<path d=\"M12 20.3S3.6 15.4 3.6 9.3A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.4 2.6c0 6.1-8.4 11-8.4 11z\"/>", "cmt": "<path d=\"M12 4.2c-5 0-8.8 3.2-8.8 7.3 0 2.4 1.3 4.5 3.4 5.8L6 20.6l3.7-1.9c.7.1 1.5.2 2.3.2 5 0 8.8-3.2 8.8-7.4S17 4.2 12 4.2z\"/>", "dots": "<circle cx=\"5.5\" cy=\"12\" r=\".9\" fill=\"currentColor\"/><circle cx=\"12\" cy=\"12\" r=\".9\" fill=\"currentColor\"/><circle cx=\"18.5\" cy=\"12\" r=\".9\" fill=\"currentColor\"/>", "trash": "<path d=\"M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.3 10.5v5.5M13.7 10.5v5.5\"/>", "xx": "<path d=\"M6 6l12 12M18 6L6 18\"/>", "left": "<path d=\"M14.5 5l-7 7 7 7\"/>", "plus": "<path d=\"M12 5v14M5 12h14\"/>", "save": "<path d=\"M6.5 4h11v16.5L12 16l-5.500 4.500z\"/>", "star2": "<path d=\"M12 3.8l2.500 5.200 5.700.8-4.100 4 1 5.700L12 16.800l-5.100 2.700 1-5.700-4.100-4 5.700-.8z\"/>", "home": "<path d=\"M4 11l8-7 8 7v9H4z\"/><path d=\"M10 20v-5h4v5\"/>", "photo": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 16l5-5 4 4 3-3 6 6\"/><circle cx=\"15.5\" cy=\"9\" r=\"1.2\"/>", "book": "<path d=\"M5 4h12a2 2 0 012 2v14H7a2 2 0 01-2-2z\"/><path d=\"M5 18a2 2 0 012-2h12M9 8h6\"/>", "pen": "<path d=\"M5 4h14v11l-5 5H5z\"/><path d=\"M14 20v-5h5M8 9h8M8 13h4\"/>", "star": "<path d=\"M12 4l2.5 5 5.5.8-4 3.9.9 5.5L12 16.6 7.1 19.2l.9-5.5-4-3.9 5.5-.8z\"/>", "ask": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M9.6 9.6a2.5 2.5 0 114 2c-1 .7-1.6 1.1-1.6 2.2M12 16.6v.1\"/>", "chat": "<path d=\"M4 5h16v11h-9l-4 4v-4H4z\"/>", "voice": "<path d=\"M4 10v4h3l5 4V6L7 10z\"/><path d=\"M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11\"/>", "music": "<path d=\"M9 18V6l10-2v12\"/><circle cx=\"6.5\" cy=\"18\" r=\"2.5\"/><circle cx=\"16.5\" cy=\"16\" r=\"2.5\"/>", "mute": "<path d=\"M9 18V9M9 6l10-2v9\"/><circle cx=\"6.5\" cy=\"18\" r=\"2.5\"/><path d=\"M4 4l16 16\"/>", "film": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><path d=\"M10 9l5 3-5 3z\"/>", "flag": "<path d=\"M6 21V4h11l-2 4 2 4H6\"/>", "chart": "<path d=\"M5 20V11M12 20V5M19 20v-6\"/>", "cal": "<rect x=\"4\" y=\"5\" width=\"16\" height=\"15\" rx=\"2\"/><path d=\"M4 10h16M8 3v4M16 3v4\"/>", "key": "<circle cx=\"8\" cy=\"8\" r=\"4\"/><path d=\"M11 11l8 8M16 16l2-2\"/>", "ban": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M6 6l12 12\"/>", "gear": "<path d=\"M4 7h10M18 7h2M4 17h2M10 17h10\"/><circle cx=\"16\" cy=\"7\" r=\"2\"/><circle cx=\"8\" cy=\"17\" r=\"2\"/>", "doc": "<path d=\"M6 3h8l4 4v14H6z\"/><path d=\"M14 3v4h4M9 12h6M9 16h6\"/>", "more": "<path d=\"M5 12h.01M12 12h.01M19 12h.01\" stroke-width=\"3\"/>", "moon": "<path d=\"M19 14.5A7.5 7.5 0 119.5 5a6 6 0 009.5 9.5z\"/>", "sun": "<circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4\"/>", "bell": "<path d=\"M6 16V11a6 6 0 0112 0v5l1.5 2h-15z\"/><path d=\"M10 20.5h4\"/>", "cam": "<rect x=\"3\" y=\"7\" width=\"18\" height=\"13\" rx=\"2.5\"/><circle cx=\"12\" cy=\"13.5\" r=\"3.5\"/><path d=\"M8 7l1.6-3h4.8L16 7\"/>", "face": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><path d=\"M8.5 14a4 4 0 007 0M9 9.6v.1M15 9.6v.1\"/>", "x": "<path d=\"M6 6l12 12M18 6L6 18\"/>", "frame": "<rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"1.5\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\"/>", "disc": "<circle cx=\"12\" cy=\"12\" r=\"8.5\"/><circle cx=\"12\" cy=\"12\" r=\"2.2\"/>", "flagdone": "<path d=\"M5 12.5l4.5 4.5L19 7.5\"/>", "play": "<path d=\"M8 5l11 7-11 7z\"/>", "pause": "<path d=\"M8 5v14M16 5v14\"/>", "grid": "<path d=\"M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z\"/>"};
const ic = (k) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ''}</svg>`;
// 글자 대신 미니미 얼굴로 보이는 동그라미
const cssHex = (n, d) => '#' + (Number.isInteger(n) ? n : d).toString(16).padStart(6, '0').slice(-6);
const faceSvg = (shirt, hair) => { const t = cssHex(shirt, 0xff8fab), h = cssHex(hair, 0x3a2a24); return `<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" fill="${t}" opacity=".28"/><path d="M9 50c0-9 6-13 15-13s15 4 15 13z" fill="${t}"/><path d="M8.500 25C7 12 14 5.500 24 5.500S41 12 39.500 25c-.4 5-2 8-3.500 9.500H12C10.500 33 9 30 8.500 25z" fill="${h}"/><ellipse cx="24" cy="26" rx="13" ry="11.800" fill="#ffe0c8"/><circle cx="11.300" cy="27" r="2.300" fill="#ffd3b5"/><circle cx="36.700" cy="27" r="2.300" fill="#ffd3b5"/><path d="M10.500 24.500C11 14 17 10.500 24 10.500S37 14 37.500 24.500c-2.500-1.600-3.700-3.800-4.500-6-2 1.800-5.300 2.800-9 2.800s-7-1-9-2.800c-.8 2.200-2 4.400-4.500 6z" fill="${h}"/><ellipse cx="19" cy="27.500" rx="1.700" ry="2.200" fill="#2b2028"/><ellipse cx="29" cy="27.500" rx="1.700" ry="2.200" fill="#2b2028"/><circle cx="19.600" cy="26.700" r=".6" fill="#fff"/><circle cx="29.600" cy="26.700" r=".6" fill="#fff"/><ellipse cx="15.500" cy="31" rx="2" ry="1.200" fill="#ff9fa8" opacity=".6"/><ellipse cx="32.500" cy="31" rx="2" ry="1.200" fill="#ff9fa8" opacity=".6"/><path d="M22 31.500q2 1.800 4 0" stroke="#2b2028" stroke-width="1.100" fill="none" stroke-linecap="round"/></svg>`; };
const noEmo = (t) => String(t || '').replace(/^(?:\p{Extended_Pictographic}|\uFE0F|\u200D|\s)+/u, ''); // 앞에 붙은 이모지를 떼고 글자만
const KST = () => new Date(Date.now() + 9 * 36e5);
const XMAS_SEASON = (() => { const d = KST(), m = d.getUTCMonth(), day = d.getUTCDate(); return (m === 11 && day >= 18) || (m === 0 && day <= 2); })();
const NEWYEAR = (() => { const d = KST(); return (d.getUTCMonth() === 11 && d.getUTCDate() === 31 && d.getUTCHours() >= 18) || (d.getUTCMonth() === 0 && d.getUTCDate() === 1); })();
const XMAS_DAY = (() => { const d = KST(); return d.getUTCMonth() === 11 && (d.getUTCDate() === 24 || d.getUTCDate() === 25); })();
// Day 154: 가구 검색칸 + 최근 쓴 가구(이 기기, 6개) 맨 앞
let itQuery = '';
function recentList() { try { return JSON.parse(pref('recentItems') || '[]').filter((t) => CATALOG.some((c) => c.type === t)); } catch (e) { return []; } }
function recentSet() { return new Set(recentList()); }
function pushRecent(t) { const l = [t, ...recentList().filter((x) => x !== t)].slice(0, 6); setPref('recentItems', JSON.stringify(l)); }
function recentFirst(list) { const r = recentList(); if (!r.length) return list; const by = Object.fromEntries(list.map((c) => [c.type, c])); return [...r.map((t) => by[t]).filter(Boolean), ...list.filter((c) => !r.includes(c.type))]; }
// Day 153: 계절 한정 가구 — 지금 계절 것은 앞(띠), 지난 계절 것은 뒤로
function seasonOf(c) { const t = c.tag || ''; if (!/한정/.test(t)) return 0; const d = KST(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
  const on = /크리스마스/.test(t) ? XMAS_SEASON : /새해/.test(t) ? (m === 12 && day >= 20) || (m === 1 && day <= 15) : /겨울/.test(t) ? (m === 12 || m <= 2) : /봄/.test(t) ? (m >= 3 && m <= 5) : /여름/.test(t) ? (m >= 6 && m <= 8) : /가을/.test(t) ? (m >= 9 && m <= 11) : false; return on ? 1 : -1; }
function seasonSorted(list) { return list.map((c, i) => [c, i]).sort((a, b) => (seasonOf(b[0]) - seasonOf(a[0])) || (a[1] - b[1])).map((x) => x[0]); }
const CATALOG = [
  ...(XMAS_SEASON ? [{ type: 'sleigh', name: '산타 썰매', tag: '크리스마스 한정' }] : []),
  { type: 'xtree', name: '크리스마스 트리', tag: '겨울 한정' }, { type: 'fireplace', name: '벽돌 벽난로', tag: '겨울 한정' }, { type: 'cocoa', name: '코코아 테이블', tag: '겨울 한정' }, { type: 'snowman', name: '눈사람', tag: '겨울 한정' }, { type: 'gift', name: '선물 상자', tag: '겨울 한정' }, { type: 'pouch', name: '복주머니', tag: '새해 한정' }, { type: 'tteokguk', name: '떡국 상', tag: '새해 한정' }, { type: 'sunrise', name: '해돋이 액자', tag: '새해 한정' },
  { type: 'cake100', name: '도어리 100일 케이크', tag: 'Day 100 기념' },
  { type: 'discoball', name: '미러볼', lv: 2 }, { type: 'trophy', name: '황금 트로피', lv: 3 }, { type: 'rainbow', name: '무지개 아치', lv: 4 },
  { type: 'neon', name: '네온사인', shop: 'furn:neon', price: 35 }, { type: 'arcade', name: '오락기', shop: 'furn:arcade', price: 45 }, { type: 'piano', name: '업라이트 피아노', shop: 'furn:piano', price: 60 }, { type: 'aquarium', name: '대형 수족관', shop: 'furn:aquarium', price: 80 },
  { type: 'poster', name: '포스터', tag: '벽에 걸기' }, { type: 'pframe', name: '사진 액자', tag: '벽에 걸기 · 사진첩 사진' }, { type: 'wallshelf', name: '벽 선반', tag: '벽에 걸기' }, { type: 'garland', name: '가랜드', tag: '벽에 걸기' },
  { type: 'fridge', name: '미니 냉장고', tag: '새로' }, { type: 'cushion', name: '고양이 쿠션', tag: '새로' }, { type: 'hangplant', name: '행잉 화분', tag: '새로' }, { type: 'starrug', name: '별 러그', tag: '새로' }, { type: 'cake', name: '케이크', tag: '새로' },
  { type: 'guitar', name: '통기타' }, { type: 'fishbowl', name: '어항' }, { type: 'easel', name: '그림 이젤' },
  { type: 'sofa', name: '구름 소파' }, { type: 'plant', name: '몬스테라' }, { type: 'lamp', name: '스탠드' }, { type: 'tv', name: '레트로 TV' },
  { type: 'cat', name: '고양이' }, { type: 'beanbag', name: '빈백' }, { type: 'rug', name: '딸기 러그' }, { type: 'turntable', name: '턴테이블' },
  { type: 'shelf', name: '책장' }, { type: 'bed', name: '침대' }, { type: 'desk', name: '컴퓨터 책상' }, { type: 'chair', name: '의자' },
];
const it = (type, x, z, r = 0, color) => (color === undefined ? { type, x, z, r } : { type, x, z, r, color });
const starterItems = () => [it('bed', -3.3, 2.6), it('desk', -2.2, -4.0), it('chair', -2.5, -2.6, Math.PI), it('shelf', 4.1, -4.35), it('rug', 0.6, 0.9), it('plant', -4.2, -1.4), it('lamp', 4.3, -1.6)];
const SAMPLES = [
  { id: 'sample:seoyeon', sample: true, name: '서연', bio: '필름 카메라, 시티팝, 식물 키우기. 주말엔 문 열어둬요.', tags: ['필름사진', '시티팝', '식집사'], wall: 'mint', floor: 'walnut', shirt: 0xffd166, hair: 0x2e2420,
    items: [it('sofa', -3.6, 0.8, Math.PI / 2), it('tv', -1.4, -4.1, 0), it('plant', -4.3, -3.0), it('plant', 4.3, -2.4), it('rug', 0.2, 0.8), it('shelf', 4.1, -4.35), it('cat', 1.4, 2.0, -0.6), it('lamp', -4.2, 3.4), it('turntable', 4.0, 1.8)],
    notes: [{ who: '준호', text: '다음에 같이 출사 가요', c: '#c9f2dd' }] },
  { id: 'sample:minji', sample: true, name: '민지', bio: '퇴근하면 무조건 빈백. 노을 사진 모으는 중.', tags: ['노을', '빈백', '고양이'], wall: 'pink', floor: 'tile', shirt: 0x7ec8e3, hair: 0x5a3a2a,
    items: [it('bed', -3.3, 1.9, 0), it('beanbag', 1.6, 1.4, 0.6), it('rug', 1.2, 1.0), it('desk', -1.7, -4.0), it('plant', -4.3, -1.7), it('cat', 0.0, 2.6, 0.8), it('lamp', -4.4, -3.4), it('plant', 4.3, -2.6)],
    notes: [{ who: '서연', text: '고양이 이름 뭐야? 너무 귀여워', c: '#ffd1dc' }] },
  { id: 'sample:junho', sample: true, name: '준호', bio: '개발자 지망생. 책상 셋업에 진심입니다.', tags: ['데스크셋업', '개발', '커피'], wall: 'lav', floor: 'wood', shirt: 0x7dd3a8, hair: 0x6b4a2f,
    items: [it('desk', -2.2, -4.0), it('desk', 1.6, -4.0), it('chair', -2.2, -2.6, Math.PI), it('shelf', 4.1, -4.35), it('beanbag', 2.6, 2.2, -0.5), it('plant', -4.2, -1.6), it('bed', -3.3, 2.6), it('lamp', 4.3, 0.2)],
    notes: [] },
];
const PRESETS = {
  cafe: { name: '카페', wall: 'mint', floor: 'walnut', items: [it('sofa', -3.6, 0.8, Math.PI / 2), it('rug', 0.2, 0.8), it('turntable', 4.0, 1.8), it('plant', -4.3, -3.0), it('plant', 4.3, -2.4), it('lamp', -4.2, 3.4), it('easel', -1.4, -4.1), it('shelf', 4.1, -4.35), it('cat', 1.4, 2.0, -0.6)] },
  gamer: { name: '게이머', wall: 'lav', floor: 'wood', items: [it('desk', -2.2, -4.0), it('chair', -2.5, -2.6, Math.PI, 0xff6b9a), it('tv', 2.2, -4.1, 0), it('beanbag', 2.2, -1.6, Math.PI, 0xc7a0ff), it('bed', -3.3, 2.6, 0, 0xc7a0ff), it('lamp', 4.3, 1.0), it('shelf', 4.1, -4.35), it('rug', 1.2, 0.6, 0, 0xc7a0ff)] },
  camp: { name: '캠핑', wall: 'mint', floor: 'walnut', items: [it('beanbag', 0.6, 1.2, 0.4, 0x7cc576), it('guitar', -1.2, 2.0, 0.8), it('plant', -4.3, -3.0), it('plant', -4.3, 3.6), it('plant', 4.3, -2.4), it('fishbowl', -1.6, -4.1), it('lamp', 4.3, 1.6), it('rug', 0.4, 0.8, 0, 0xe9a35b), it('bed', -3.3, 0.2, 0, 0x7cc576)] },
  winter: { name: '겨울밤', wall: 'sky', floor: 'wood', items: [it('xtree', 3.6, 2.8), it('snowman', 1.4, 3.6, 0.3), it('gift', 2.4, 1.4, 0.4), it('sofa', -3.6, 0.8, Math.PI / 2, 0x8ec5ff), it('rug', 0.4, 0.8, 0, 0xff6b6b), it('lamp', -4.2, 3.4), it('bed', -3.3, -2.4, 0), it('shelf', 4.1, -4.35)] },
};
const WALL_TYPES = ['poster', 'wallshelf', 'garland', 'neon', 'sunrise'];
const COLORABLE = ['poster', 'garland', 'bed', 'chair', 'rug', 'sofa', 'beanbag', 'cat', 'gift', 'fridge', 'cushion', 'starrug'];
const ITEM_COLORS = [0xff8fab, 0xffb3c6, 0xff6b6b, 0xff9f5a, 0xffd166, 0xfff1a8, 0x7cc576, 0x3fae8a, 0x7ec8e3, 0x8ec5ff, 0x4a6fd8, 0xc7a0ff, 0x9b6bd6, 0xe9a35b, 0x8a5a3c, 0x5a4d6b, 0x2b2340, 0xbfc5d2, 0xfff7ef, 0xffffff];
const awayOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && typeof w.away === 'string' ? w.away.slice(0, 30) : ''; };
const NOTE_COLORS = ['#fff7a8', '#ffd1dc', '#c9f2dd', '#e3d9ff'];

// =============== state ===============
const MOODS = ['😊 맑음', '🥱 졸려', '🔥 열일', '🌧 꿀꿀', '💗 설렘', '🎧 음악 중', '🍜 배고파', '🌙 밤샘'];
const state = { blocked: new Set(), owned: new Set(), extras: { id: null, diaries: [], pyeongs: [] }, me: null, draft: null, others: [], visitIndex: 0, counts: { today: 0, total: 0, knock: 0 }, myNotes: [], notes: [], stays: [], staysOf: null, ilchon: { friends: [], incoming: [], outgoing: [] }, ilchonN: 0, returnTo: null };
const urlPost = (() => { try { return new URLSearchParams(location.search).get('post'); } catch (e) { return null; } })();
const urlInv = (() => { try { return new URLSearchParams(location.search).get('inv'); } catch (e) { return null; } })();
const urlSet = (() => { try { return new URLSearchParams(location.search).get('set'); } catch (e) { return null; } })();
const urlRoom = (() => { try { return new URLSearchParams(location.search).get('room'); } catch (e) { return null; } })();
const urlSalon = (() => { try { return new URLSearchParams(location.search).get('salon'); } catch (e) { return null; } })();
let view = 'loading'; // loading | onboard | me | decorate | surf
const SALON = { id: 'salon', sample: true, salon: true, name: '사랑방', bio: '', tags: [], wall: 'lav', floor: 'walnut', shirt: 0xff9a52, hair: 0x8a8f9c, notes: [], items: [{ type: 'fireplace', x: 0.4, z: -4.2, r: 0 }, { type: 'sofa', x: -3.9, z: 0.3, r: 1.57 }, { type: 'rug', x: 0.2, z: 0.6, r: 0 }, { type: 'cocoa', x: 0.2, z: 0.5, r: 0 }, { type: 'beanbag', x: 3.2, z: 2.6, r: -0.6 }, { type: 'beanbag', x: -2.6, z: 3.6, r: 0.5, color: 0xff8fab }, { type: 'xtree', x: 4.0, z: -1.4, r: 0 }, { type: 'piano', x: -3.4, z: -4.0, r: 0 }, { type: 'plant', x: 4.3, z: 4.1, r: 0 }, { type: 'garland', x: -2.6, z: -5, r: 0 }, { type: '_wear', x: 0, z: 0, r: 0, hat: 'cap', top: 'coat', shoes: 'boots', hairStyle: 'short', eyes: 'smile' }] };
const SALON0 = { ...SALON }, SALON_LOOKS = [
  { wall: 'mint', floor: 'wood', items: [{ type: 'sofa', x: -3.9, z: 0.3, r: 1.57 }, { type: 'rug', x: 0.2, z: 0.6, r: 0 }, { type: 'cocoa', x: 0.2, z: 0.5, r: 0 }, { type: 'plant', x: -4, z: -3.8, r: 0 }, { type: 'plant', x: 4.3, z: 4.1, r: 0 }, { type: 'beanbag', x: 3.2, z: 2.6, r: -0.6 }, { type: 'lamp', x: 4, z: -1.2, r: 0 }, { type: 'shelf', x: 0.4, z: -4.3, r: 0 }] },
  { wall: 'pink', floor: 'wood', items: [{ type: 'bed', x: -3.2, z: -2.6, r: 0 }, { type: 'rug', x: 0.6, z: 0.8, r: 0 }, { type: 'cushion', x: 1.9, z: 0.1, r: 0 }, { type: 'cushion', x: -0.7, z: 1.6, r: 0, color: 0xffd166 }, { type: 'cake', x: 0.6, z: 0.7, r: 0 }, { type: 'garland', x: -2.6, z: -5, r: 0 }, { type: 'gift', x: 4, z: 3.6, r: 0 }, { type: 'lamp', x: 0.4, z: -4.1, r: 0 }] },
  { wall: 'sky', floor: 'walnut', items: [{ type: 'arcade', x: -3.9, z: -3.6, r: 0.4 }, { type: 'tv', x: 0.2, z: -4.2, r: 0 }, { type: 'beanbag', x: -1.6, z: 0.4, r: 2.9 }, { type: 'beanbag', x: 1.6, z: 0.4, r: 3.4, color: 0x8ec5ff }, { type: 'rug', x: 0, z: 0.2, r: 0 }, { type: 'sofa', x: -3.9, z: 1.6, r: 1.57 }, { type: 'plant', x: 4.3, z: 4.1, r: 0 }, { type: 'turntable', x: 4, z: -1, r: -1.57 }] },
  { wall: 'lav', floor: 'wood', items: [{ type: 'piano', x: -3.4, z: -4.0, r: 0 }, { type: 'guitar', x: 0.4, z: -4.2, r: 0 }, { type: 'turntable', x: -4, z: 0.4, r: 1.57 }, { type: 'rug', x: 0.4, z: 0.8, r: 0 }, { type: 'cushion', x: 1.8, z: 0.8, r: 0 }, { type: 'cushion', x: -1, z: 1.4, r: 0, color: 0xc7a0ff }, { type: 'lamp', x: 4, z: -1, r: 0 }, { type: 'plant', x: 4.3, z: 4.1, r: 0 }] }];
// 지금 있는 사랑방(null이면 모두의 방)
function dressSalon(sr) { if (!sr) { Object.assign(SALON, SALON0); return; } const h = [...sr.id].reduce((q, x) => (q * 31 + x.charCodeAt(0)) >>> 0, 7), L = SALON_LOOKS[h % SALON_LOOKS.length]; Object.assign(SALON, SALON0, L, { id: 'salon:' + sr.chan, name: sr.title.slice(0, 10), items: [...L.items, SALON0.items[SALON0.items.length - 1]] }); }
const visiting = () => state.salon ? SALON : state.others[state.visitIndex % Math.max(1, state.others.length)];
const room = () => (tryOn ? tryOn : view === 'surf' ? visiting() : view === 'onboard' || view === 'loading' ? state.draft : state.me);
const maxItems = () => AREAS[sizeOf(state.me)].max, fullMsg = () => `가구는 ${maxItems()}개까지 놓을 수 있어요${sizeOf(state.me) < 2 ? '. 방을 넓히면 더 놓을 수 있어요' : ''}`;
const snap = () => JSON.stringify({ items: state.me.items, wall: state.me.wall, floor: state.me.floor, shirt: state.me.shirt, hair: state.me.hair });
let undoStack = [], redoStack = [], lastSnap = null;
const save = (now) => { if (state.me && view === 'decorate') { const cur = snap(); if (lastSnap && lastSnap !== cur) { undoStack.push(lastSnap); redoStack = []; if (undoStack.length > 40) undoStack.shift(); } lastSnap = cur; } const deco = view === 'decorate'; if (deco) saveChip('ing'); const p = store.saveMyRoom(state.me, now); Promise.resolve(p).then((ok) => { if (deco || $('saveChip')?.classList.contains('show')) saveChip(ok === false ? 'fail' : 'ok'); }); return p; };
function saveChip(st) {
  let el = document.getElementById('saveChip'); if (!el) { el = document.createElement('div'); el.id = 'saveChip'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); }
  el.className = 'show ' + st; el.textContent = st === 'ing' ? '저장 중…' : st === 'ok' ? '저장됨' : !navigator.onLine ? '인터넷 연결되면 저장할게요' : '저장 안 됨 ⚠'; clearTimeout(el._t); if (st === 'ok') el._t = setTimeout(() => el.classList.remove('show'), 1600);
}
// Day 97: 쪽지·댓글·다이어리 쓰다 만 글 임시 저장(이 기기에만, 보내면 지움)
const DRAFT_IDS = new Set(['noteInput', 'cmIn', 'dyIn']);
const draftKey = (id) => 'draft.' + id + '|' + (sheetTitle ? sheetTitle.textContent : '');
document.addEventListener('input', (e) => { const t = e.target; if (!t || !DRAFT_IDS.has(t.id)) return; const v = t.value; try { if (v.trim()) localStorage.setItem('doory.' + draftKey(t.id), JSON.stringify({ v, at: Date.now() })); else localStorage.removeItem('doory.' + draftKey(t.id)); } catch (err) {} });
window.addEventListener('doory-sent', (e) => { try { localStorage.removeItem('doory.' + draftKey(e.detail)); } catch (err) {} });
function restoreDrafts() { for (const id of DRAFT_IDS) { const el = document.getElementById(id); if (!el || el.value || el.dataset.drafted) continue; el.dataset.drafted = '1'; let d = null; try { d = JSON.parse(localStorage.getItem('doory.' + draftKey(id)) || 'null'); } catch (err) {} if (!d || !d.v || Date.now() - d.at > 7 * 864e5) continue; el.value = d.v.slice(0, +el.maxLength > 0 ? +el.maxLength : 300); el.dispatchEvent(new Event('input', { bubbles: true })); const note = document.createElement('small'); note.className = 'draftNote'; note.textContent = '✏️ 쓰다 만 글을 불러왔어요'; (el.closest('.row') || el).after(note); } }
new MutationObserver(() => restoreDrafts()).observe(document.getElementById('sheetExtra'), { childList: true, subtree: true });
let offPending = false;
window.addEventListener('offline', () => { offPending = true; });
window.addEventListener('online', () => { if (offPending && state.me) { offPending = false; setTimeout(() => { toast('다시 연결됐어요. 방을 저장할게요'); }, 50); saveChip('ing'); Promise.resolve(store.saveMyRoom(state.me, true)).then((ok) => saveChip(ok === false ? 'fail' : 'ok')); } });
function stepHist(from, to, msg, none) { if (moveOn) return moveEnd(false); if (!from.length) return toast(none); to.push(snap()); Object.assign(state.me, JSON.parse(from.pop())); lastSnap = snap(); selected = -1; multiSel.clear(); store.saveMyRoom(state.me); rebuild(); toast(msg); }
function undo() { stepHist(undoStack, redoStack, '한 단계 되돌렸어요', '되돌릴 게 없어요'); }
function redo() { stepHist(redoStack, undoStack, '다시 했어요', '다시 할 게 없어요'); }
let saveErrAt = 0;
store.setErrorHandler((e) => { if (e && e.code === 'quota_exceeded') toast('저장 공간이 가득 찼어요'); else if (e && e.code === 'invalid_argument') toast('이 화면에서는 방을 저장할 수 없어요'); else if (e && e.code === '42501') toast('방이 저장되지 않았어요. 이름·소개·태그에 고운 말만 써 주세요'); else if (Date.now() - saveErrAt > 15000) { saveErrAt = Date.now(); toast('방을 저장하지 못했어요. 인터넷 연결을 확인해 주세요 (다시 꾸미면 또 저장해요)'); } });

// =============== renderer ===============
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
const SMALL = Math.min(screen.width, screen.height) < 600;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, SMALL ? 1.75 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
stage.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 200);
camera.position.set(17, 15, 17);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1.4, 0);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, enablePan: false, minDistance: 14, maxDistance: 34, minPolarAngle: 0.55, maxPolarAngle: 1.25, minAzimuthAngle: -0.15, maxAzimuthAngle: Math.PI / 2 + 0.15, rotateSpeed: 0.7 });

// =============== helpers ===============
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0, ...o });
const add = (mesh, x, y, z, parent = scene) => { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
const rbox = (w, h, d, color, r = 0.12, o) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), mat(color, o));
const cyl = (rt, rb, h, color, seg = 32, o) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o));
const sph = (r, color, o) => new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat(color, o));
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
const hex = (n) => '#' + n.toString(16).padStart(6, '0');

// =============== lights ===============
const hemi = new THREE.HemisphereLight(0xeaf4ff, 0xc9a27a, 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff3e0, 2.1);
sun.position.set(8, 16, 10); sun.castShadow = true; sun.shadow.mapSize.set(SMALL ? 1024 : 2048, SMALL ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 50 });
sun.shadow.bias = -0.0004; sun.shadow.radius = 4; scene.add(sun);

// =============== fixed shell ===============
const N = 10, H = 6.2, T = 0.35;
const floorMat = mat(0xffffff, { roughness: 0.6 });
const wallMatL = mat(0xffffff), wallMatR = mat(0xffffff);
const wx0 = -1.6, wx1 = 1.6, wy0 = 2.2, wy1 = 5.0, dx0 = 1.2, dx1 = 3.4, dh = 4.4;
// Day 189: 방 크기 — 뒤쪽 벽·창문·문은 그대로, 앞쪽으로 G만큼 넓어져요
const AREAS = [{ name: '기본 방', g: 0, max: 24 }, { name: '넓은 방', g: 2, max: 32 }, { name: '아주 넓은 방', g: 4, max: 40 }];
const sizeOf = (r) => { const k = +wearRaw(r).area || 0; return AREAS[k] ? k : 0; };
let G = 0, camSh = 0;
const skirtL = { material: mat(0xa7d2f5) }, skirtR = { material: mat(0xf3d9b8) }, shell = new THREE.Group(); scene.add(shell); scene.add(sun.target);
// 무늬가 벽 조각마다 늘어나지 않게 실제 길이로 입혀요(벽 2칸 = 무늬 한 장, 바닥 5칸 = 한 장)
function worldUV(geo, px, py, pz, s) { const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + px + N / 2, y = p.getY(i) + py, z = p.getZ(i) + pz + N / 2; if (Math.abs(n.getX(i)) > 0.5) u.setXY(i, z / s, y / s); else if (Math.abs(n.getZ(i)) > 0.5) u.setXY(i, x / s, y / s); else u.setXY(i, x / s, z / s); } return geo; }
function buildShell(g) {
  G = g; for (const c of [...shell.children]) { shell.remove(c); c.geometry.dispose(); }
  const L = N + G, c0 = G / 2, e = N / 2 + G, put = (m, x, y, z) => add(m, x, y, z, shell);
  put(rbox(L, 0.7, L, 0xb98352, 0.18), c0, -0.35, c0);
  { const f = new THREE.PlaneGeometry(L - 0.1, L - 0.1); f.rotateX(-Math.PI / 2); put(new THREE.Mesh(worldUV(f, c0, 0, c0, 5), floorMat), c0, 0.005, c0); }
  const wall = (w, h, d, m, x, y, z) => put(new THREE.Mesh(worldUV(new THREE.BoxGeometry(w, h, d), x, y, z, 2), m), x, y, z);
  const pL = (z0, z1, y0, y1) => wall(T, y1 - y0, z1 - z0, wallMatL, -N / 2 - T / 2, (y0 + y1) / 2, (z0 + z1) / 2), pB = (x0, x1, y0, y1) => wall(x1 - x0, y1 - y0, T, wallMatR, (x0 + x1) / 2, (y0 + y1) / 2, -N / 2 - T / 2);
  pL(-N / 2, wx0, 0, H); pL(wx1, e, 0, H); pL(wx0, wx1, 0, wy0); pL(wx0, wx1, wy1, H);
  pB(-N / 2 - T, dx0, 0, H); pB(dx1, e, 0, H); pB(dx0, dx1, dh, H);
  put(rbox(T + 0.06, 0.12, L + T + 0.06, 0xffffff, 0.04), -N / 2 - T / 2, H + 0.06, c0 - T / 2); put(rbox(L + T + 0.06, 0.12, T + 0.06, 0xffffff, 0.04), c0 - T / 2, H + 0.06, -N / 2 - T / 2);
  const s1 = rbox(0.08, 0.35, L, 0xffffff, 0.03), s2 = rbox(L, 0.35, 0.08, 0xffffff, 0.03); s1.material = skirtL.material; s2.material = skirtR.material; put(s1, -N / 2 + 0.04, 0.18, c0); put(s2, c0, 0.18, -N / 2 + 0.04);
  sun.position.set(8 + c0, 16, 10 + c0); sun.target.position.set(c0, 0, c0); const q = 10 + G * 0.75; Object.assign(sun.shadow.camera, { left: -q, right: q, top: q, bottom: -q }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.needsUpdate = true;
}
buildShell(0);
// 넓어지면 카메라도 가운데로 스르륵
function stepShell(dt) { const w = G / 2; if (camSh === w || previewK > 0.002) return; const nx = Math.abs(w - camSh) < 0.01 || reduce.matches ? w : camSh + (w - camSh) * Math.min(1, dt * 5), d = nx - camSh; camSh = nx; controls.target.x += d; controls.target.z += d; camera.position.x += d; camera.position.z += d; }
// window
// 창밖: 낮엔 하늘과 구름, 밤엔 별, 겨울(12~2월)엔 눈이 내림
const SNOW_SEASON = [11, 0, 1].includes(new Date().getMonth());
const VIEWS = { none: '하늘만', city: '도시', sea: '바다', forest: '숲' };
let viewNow = 'none';
const viewOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && VIEWS[w.view] ? w.view : 'none'; };
const WEATHERS = { auto: '계절 따라', clear: '맑음', rain: '비', sakura: '벚꽃', leaves: '낙엽', snow: '눈' };
let weatherNow = SNOW_SEASON ? 'snow' : 'clear';
const weatherOf = (r) => { if (XMAS_DAY) return 'snow';
  const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; const k = w && WEATHERS[w.weather] ? w.weather : 'auto'; return k === 'auto' ? (SNOW_SEASON ? 'snow' : 'clear') : k; };
const skyCanvas = document.createElement('canvas'); skyCanvas.width = skyCanvas.height = 256; const skyG = skyCanvas.getContext('2d');
const flakes = Array.from({ length: 70 }, () => ({ x: Math.random() * 256, y: Math.random() * 256, r: 1 + Math.random() * 2.5, v: 12 + Math.random() * 24, d: Math.random() * 6 }));
const skyTex = new THREE.CanvasTexture(skyCanvas); skyTex.colorSpace = THREE.SRGBColorSpace;
function drawSky(t, dark) {
  const g = skyG, w = 256, h = 256, gr = g.createLinearGradient(0, 0, 0, h);
  if (dark) { gr.addColorStop(0, '#1d2350'); gr.addColorStop(1, '#3a3f7a'); } else { gr.addColorStop(0, weatherNow === 'rain' ? '#8a9bb3' : weatherNow === 'snow' ? '#9cc7ea' : weatherNow === 'sakura' ? '#ffd9e6' : weatherNow === 'leaves' ? '#ffd8a8' : '#6fc3ff'); gr.addColorStop(1, '#e4f3ff'); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (dark) { g.fillStyle = '#fff7c2'; g.beginPath(); g.arc(190, 60, 22, 0, 7); g.fill(); g.fillStyle = '#1d2350'; g.beginPath(); g.arc(200, 54, 20, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let i = 0; i < 18; i++) { const tw = 0.5 + 0.5 * Math.sin(t * 2 + i); g.globalAlpha = tw; g.fillRect((i * 67) % 250, (i * 41) % 150, 2, 2); } g.globalAlpha = 1; }
  else { g.fillStyle = '#fff'; [[70, 90, 34], [110, 80, 26], [180, 150, 22], [205, 145, 16]].forEach(([x, y, r]) => { g.beginPath(); g.arc((x + t * 4) % 300 - 20, y, r, 0, 7); g.fill(); }); }
  if (viewNow === 'city') { for (let i = 0; i < 9; i++) { const bw = 22 + (i * 13) % 14, bh = 60 + (i * 47) % 90, bx = i * 29 - 6, by = h - 14 - bh; g.fillStyle = dark ? '#262a52' : '#9aa9c9'; g.fillRect(bx, by, bw, bh + 14); g.fillStyle = dark ? '#ffd88a' : 'rgba(255,255,255,.55)'; for (let yy = by + 8; yy < h - 20; yy += 14) for (let xx = bx + 4; xx < bx + bw - 5; xx += 8) if ((xx * 7 + yy * 3 + i) % (dark ? 5 : 3) === 0) g.fillRect(xx, yy, 4, 6); } }
  else if (viewNow === 'sea') { const sy = h * 0.62; g.fillStyle = dark ? '#1b2a5a' : '#4fa3e0'; g.fillRect(0, sy, w, h - sy); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (let r = 0; r < 4; r++) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, sy + 12 + r * 22 + Math.sin(x / 18 + t * 1.5 + r) * 3); g.stroke(); } g.fillStyle = dark ? '#3a3f7a' : '#f3e3b5'; g.fillRect(0, h - 18, w, 18); }
  else if (viewNow === 'forest') { for (let layer = 0; layer < 2; layer++) { g.fillStyle = dark ? (layer ? '#1d3b2a' : '#2a4f37') : (layer ? '#4f9a5a' : '#7cc576'); for (let i = 0; i < 9; i++) { const x = i * 32 + (layer ? 16 : 0), tw = 34, th = 70 + ((i * 29 + layer * 11) % 40), by = h - (layer ? 0 : 20); g.beginPath(); g.moveTo(x, by); g.lineTo(x + tw / 2, by - th); g.lineTo(x + tw, by); g.fill(); } } }
  if (weatherNow === 'rain') { g.strokeStyle = 'rgba(220,235,255,.8)'; g.lineWidth = 1.5; for (const f of flakes) { const y = (f.y + t * f.v * 9) % 280 - 20, x = (f.x + y * 0.25) % 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 12); g.stroke(); } }
  if (weatherNow === 'sakura' || weatherNow === 'leaves') { const cols = weatherNow === 'sakura' ? ['#ffb7cf', '#ffd1e0', '#ff9fbf'] : ['#e9873a', '#c9602a', '#f0b33a']; flakes.forEach((f, i) => { if (i % 2) return; const y = (f.y + t * f.v * 0.8) % 270 - 10, x = f.x + Math.sin(t * 1.3 + f.d) * 14; g.save(); g.translate(x, y); g.rotate(t * 2 + f.d); g.fillStyle = cols[i % 3]; g.beginPath(); g.ellipse(0, 0, f.r + 2, (f.r + 2) * 0.55, 0, 0, 7); g.fill(); g.restore(); }); }
  if (weatherNow === 'snow') { g.fillStyle = 'rgba(255,255,255,.92)'; for (const f of flakes) { const y = (f.y + t * f.v) % 270 - 10, x = f.x + Math.sin(t + f.d) * 6; g.beginPath(); g.arc(x, y, f.r, 0, 7); g.fill(); } g.fillStyle = '#fff'; g.fillRect(0, h - 14, w, 14); }
  if (nyLive || NEWYEAR) { const cols = ['#ff6b9a', '#ffd166', '#7ec8e3', '#b9a8ff', '#7cc576']; for (let k = 0; k < 3; k++) { const ph = ((t * 0.45 + k * 0.37) % 1), cx = 40 + ((k * 97 + Math.floor(t * 0.45 + k * 0.37) * 53) % 180), cy = 50 + k * 22; const rad = ph * 46; g.globalAlpha = Math.max(0, 1 - ph); g.fillStyle = cols[(k + Math.floor(t * 0.45)) % 5]; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad + ph * ph * 10, 2.2, 0, 7); g.fill(); } } g.globalAlpha = 1; }
  if (weatherNow === 'snow') { // Day 145: 창틀에 쌓인 눈 + 모서리 성에
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 16) g.lineTo(x, h - 16 - Math.sin(x * 0.09) * 6 - (x % 48 === 0 ? 4 : 0)); g.lineTo(w, h); g.closePath(); g.fill();
    for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) { const rg = g.createRadialGradient(cx, cy, 4, cx, cy, 120); rg.addColorStop(0, 'rgba(255,255,255,.75)'); rg.addColorStop(0.45, 'rgba(235,246,255,.35)'); rg.addColorStop(1, 'rgba(235,246,255,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.2; for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [w, 0, -1, 1]]) for (let i = 0; i < 6; i++) { const a = 0.25 + i * 0.22, L = 40 + (i * 13) % 30; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + sx * Math.cos(a) * L, cy + sy * Math.sin(a) * L); g.stroke(); }
  }
  skyTex.needsUpdate = true;
}
drawSky(0, false);
const skyMat = new THREE.MeshBasicMaterial({ map: skyTex });
const sky = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), skyMat); sky.rotation.y = Math.PI / 2; sky.position.set(-N / 2 - T, (wy0 + wy1) / 2, 0); scene.add(sky);
const FW = 0xfffaf2;
add(rbox(0.22, 0.16, wx1 - wx0 + 0.3, FW, 0.05), -N / 2 + 0.05, wy0, 0); add(rbox(0.22, 0.16, wx1 - wx0 + 0.3, FW, 0.05), -N / 2 + 0.05, wy1, 0);
add(rbox(0.22, wy1 - wy0, 0.16, FW, 0.05), -N / 2 + 0.05, (wy0 + wy1) / 2, wx0); add(rbox(0.22, wy1 - wy0, 0.16, FW, 0.05), -N / 2 + 0.05, (wy0 + wy1) / 2, wx1);
add(rbox(0.12, wy1 - wy0, 0.08, FW, 0.03), -N / 2 + 0.02, (wy0 + wy1) / 2, 0); add(rbox(0.12, 0.08, wx1 - wx0, FW, 0.03), -N / 2 + 0.02, (wy0 + wy1) / 2, 0);
add(rbox(0.6, 0.12, wx1 - wx0 + 0.6, FW, 0.05), -N / 2 + 0.3, wy0 - 0.1, 0);
const curtains = [wx0 - 0.5, wx1 + 0.5].map((z, i) => { const cg = new THREE.PlaneGeometry(0.78, 3.4, 40, 10); { const p = cg.attributes.position; for (let k = 0; k < p.count; k++) { const u = p.getX(k) / 0.39, v = 0.5 - p.getY(k) / 3.4; p.setZ(k, 0.075 * Math.cos(u * Math.PI * 4.5 + (i ? 0.6 : 0)) * (0.65 + 0.45 * v)); p.setX(k, p.getX(k) * (0.94 + 0.1 * v)); } cg.rotateY(Math.PI / 2); cg.computeVertexNormals(); } const c = add(new THREE.Mesh(cg, mat(0xffc2d4, { side: THREE.DoubleSide, roughness: 0.92 })), -N / 2 + 0.3, 3.72, z); c.userData.open = z; c.userData.shut = i ? (wx0 + wx1) / 2 + (wx1 - wx0) / 4 : (wx0 + wx1) / 2 - (wx1 - wx0) / 4; c.userData.wOpen = 1; c.userData.wShut = ((wx1 - wx0) / 2 + 0.1) / 0.7; return c; });
let curtainShut = false, curtainK = 0;
function toggleCurtain() { curtainShut = !curtainShut; bgm.jingle('click'); toast(curtainShut ? '커튼을 쳤어요' : '커튼을 걷었어요'); }
add(cyl(0.04, 0.04, wx1 - wx0 + 2.2, 0xd9b48f), -N / 2 + 0.3, 5.45, 0).rotation.x = Math.PI / 2;
// door
const glowTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff8d6'); gr.addColorStop(1, '#ffc96b'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const glow = new THREE.Mesh(new THREE.PlaneGeometry(dx1 - dx0, dh), new THREE.MeshBasicMaterial({ map: glowTex })); glow.position.set((dx0 + dx1) / 2, dh / 2, -N / 2 - T); scene.add(glow);
add(rbox(0.22, dh + 0.2, 0.3, FW, 0.05), dx0 - 0.1, (dh + 0.2) / 2, -N / 2 + 0.05); add(rbox(0.22, dh + 0.2, 0.3, FW, 0.05), dx1 + 0.1, (dh + 0.2) / 2, -N / 2 + 0.05);
add(rbox(dx1 - dx0 + 0.42, 0.22, 0.3, FW, 0.05), (dx0 + dx1) / 2, dh + 0.1, -N / 2 + 0.05);
const doorPivot = new THREE.Group(); doorPivot.position.set(dx0, 0, -N / 2 + 0.05); scene.add(doorPivot);
const doorW = dx1 - dx0;
const doorPanel = add(rbox(doorW, dh - 0.05, 0.14, 0xff9a52, 0.06), doorW / 2, dh / 2, 0, doorPivot);
add(rbox(doorW * 0.6, 1.0, 0.04, 0xffffff, 0.05, { transparent: true, opacity: 0.35 }), doorW / 2, dh * 0.72, 0.08, doorPivot);
add(sph(0.11, 0xffd166, { metalness: 0.4, roughness: 0.3 }), doorW - 0.25, dh * 0.45, 0.12, doorPivot);
doorPivot.rotation.y = 1.05;
const doorNotes = new THREE.Group(); doorNotes.position.set(dx0 - 0.75, 3.35, -N / 2 + 0.03); scene.add(doorNotes);
const corkTex = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#c9965f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(${90 + (i * 37) % 60},${60 + (i * 13) % 40},30,.35)`; g.fillRect((i * 73) % w, (i * 41) % h, 2, 2); } });
function drawDoorNotes(list) {
  for (const c of [...doorNotes.children]) { doorNotes.remove(c); c.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  const L = (list || []).slice(0, 6); if (!L.length) return;
  const board = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.25), new THREE.MeshStandardMaterial({ map: corkTex, roughness: 1 })); doorNotes.add(board);
  const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.27, 1.37), new THREE.MeshStandardMaterial({ color: 0x8a5a35 })); fr.position.z = -0.005; doorNotes.add(fr);
  L.forEach((n, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.36), new THREE.MeshStandardMaterial({ color: new THREE.Color(NOTE_COLORS.includes(n.c) ? n.c : NOTE_COLORS[0]), roughness: 0.9 }));
    m.position.set(-0.27 + (i % 2) * 0.54, 0.4 - Math.floor(i / 2) * 0.4, 0.01 + i * 0.002); m.rotation.z = ((i * 53) % 11 - 5) * 0.03; doorNotes.add(m);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshStandardMaterial({ color: [0xff4f86, 0x3d7be0, 0x5fb35a][i % 3] })); pin.position.set(m.position.x, m.position.y + 0.13, 0.04); doorNotes.add(pin); });
}
let signMat;
const SIGN_FONTS = { jua: ['둥근 글씨', 'Jua, Fredoka, sans-serif'], fredoka: ['동글 영문', 'Fredoka, Jua, sans-serif'], serif: ['명조', '"Nanum Myeongjo", "Noto Serif KR", serif'], bold: ['굵은 고딕', '"Noto Sans KR", "Apple SD Gothic Neo", sans-serif'] };
const hexOk = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
const wearRaw = (r) => (r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null) || {};
function drawSign(name, r) {
  const sg = wearRaw(r).sign || {}, sc = hexOk(sg.c) ? sg.c : '#2a66cc', sf = (SIGN_FONTS[sg.f] || SIGN_FONTS.jua)[1], bg = hexOk(sg.bg) ? sg.bg : '#fffaf2';
  const t = canvasTex(512, 160, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = sc; g.font = `700 ${name.length > 4 ? 72 : 92}px ${sf}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 6); });
  if (!signMat) { signMat = mat(0xffffff, { map: t }); const m = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.55, 0.08, 3, 0.04), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? signMat : mat(0xfffaf2))); add(m, (dx0 + dx1) / 2, dh + 0.62, -N / 2 + 0.06); }
  else { signMat.map.dispose(); signMat.map = t; signMat.needsUpdate = true; }
}
const spillTex = canvasTex(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,236,170,.85)'); gr.addColorStop(1, 'rgba(255,236,170,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(w * 0.22, 0); g.lineTo(w * 0.78, 0); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); });
const spill = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.2), new THREE.MeshBasicMaterial({ map: spillTex, transparent: true, depthWrite: false })); spill.rotation.x = -Math.PI / 2; spill.position.set((dx0 + dx1) / 2 + 0.3, 0.02, -N / 2 + 2.6); scene.add(spill);
const doorLight = new THREE.PointLight(0xffc66b, 18, 9, 1.8); doorLight.position.set((dx0 + dx1) / 2, 2.6, -N / 2 + 0.6); scene.add(doorLight);
// wall decor: today's photo frame + small art + clock
const photoFrame = add(rbox(1.7, 1.4, 0.1, 0xfffaf2, 0.04), -3.3, 4.6, -N / 2 + 0.05);
const photoMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
const photo = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.15), photoMat); photo.position.set(-3.3, 4.6, -N / 2 + 0.11); scene.add(photo);
const tape = add(rbox(0.6, 0.18, 0.03, 0xffd166, 0.02), -3.3, 5.28, -N / 2 + 0.13); tape.rotation.z = 0.12;
{ add(rbox(1.0, 1.0, 0.1, FW, 0.04), -1.6, 4.9, -N / 2 + 0.05); const t = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#fff0a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ec8e3'; g.beginPath(); g.arc(w / 2, h / 2 + 6, 30, 0, 7); g.fill(); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.75), mat(0xffffff, { map: t })); p.position.set(-1.6, 4.9, -N / 2 + 0.11); scene.add(p); }
const clockHands = { h: new THREE.Group(), m: new THREE.Group() };
{ const c = add(cyl(0.45, 0.45, 0.1, 0xffffff), -N / 2 + 0.06, 4.0, -3.7); c.rotation.z = Math.PI / 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; add(sph(i % 3 ? 0.022 : 0.04, 0x8a83a3), -N / 2 + 0.12, 4.0 + Math.cos(a) * 0.36, -3.7 - Math.sin(a) * 0.36); }
  for (const [k, len, w] of [['h', 0.2, 0.06], ['m', 0.31, 0.04]]) { const g = clockHands[k]; g.position.set(-N / 2 + 0.13 + (k === 'm' ? 0.01 : 0), 4.0, -3.7); scene.add(g); add(rbox(0.02, len, w, k === 'm' ? 0x2b2340 : 0xff6b9a, 0.01), 0, len / 2 - 0.03, 0, g); }
  add(sph(0.04, 0x2b2340), -N / 2 + 0.15, 4.0, -3.7); }
function setClock() { const d = KST(), m = d.getUTCMinutes() + d.getUTCSeconds() / 60, h = (d.getUTCHours() % 12) + m / 60; clockHands.m.rotation.x = -(m / 60) * Math.PI * 2; clockHands.h.rotation.x = -(h / 12) * Math.PI * 2; }
setClock(); setInterval(setClock, 10000);
const placeholderTex = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#eef4ff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9db8e6'; g.setLineDash([10, 8]); g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#6f89b8'; g.font = '700 30px Jua, sans-serif'; g.textAlign = 'center'; g.fillText('오늘의 한 장', w / 2, h / 2 - 6); g.font = '24px Jua, sans-serif'; g.fillText('아직 비어 있어요', w / 2, h / 2 + 30); });
const texLoader = new THREE.TextureLoader();
function setPhoto(dataUrl) {
  if (photoMat.map && photoMat.map !== placeholderTex) photoMat.map.dispose();
  if (!dataUrl) { photoMat.map = placeholderTex; photoMat.needsUpdate = true; return; }
  texLoader.load(dataUrl, (t) => { t.colorSpace = THREE.SRGBColorSpace; photoMat.map = t; photoMat.needsUpdate = true; });
}

// =============== furniture factories ===============
const okPhoto = (u) => typeof u === 'string' && (/^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\//.test(u) || /^(data:image\/|blob:)/.test(u));
const PROPS = ['cake', 'plant', 'fishbowl', 'gift', 'trophy', 'turntable', 'cat', 'snowman'], LIFTS = [0, 1.5, 2.1], LIFT_NAMES = ['바닥', '침대·소파 높이', '책상 높이'];
// Day 181: 가구 새 모델 — 폭신한 모양(초타원체), 이불 주름, 나뭇결, 잎사귀
const _geo = {}; const once = (k, f) => _geo[k] || (_geo[k] = f());
const _tx = {}; const texOnce = (k, f) => _tx[k] || (_tx[k] = f());
const grain = () => texOnce('grain', () => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); let sd = 7; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 46; i++) { const x = rn() * w, a = 0.05 + rn() * 0.1; c.strokeStyle = `rgba(110,60,25,${a})`; c.lineWidth = 0.6 + rn() * 2.4; c.beginPath(); for (let y = -4; y <= h + 4; y += 16) c.lineTo(x + Math.sin(y * 0.018 + i) * 5 + Math.sin(y * 0.05 + i * 2) * 1.6, y); c.stroke(); } }, [1, 1]));
const weave = () => texOnce('weave', () => canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { c.fillStyle = (x + y) % 2 ? 'rgba(60,40,60,.07)' : 'rgba(255,255,255,.5)'; c.fillRect(x * 4, y * 4, 4, 4); } }, [5, 5]));
const wood = (color) => mat(color, { map: grain(), roughness: 0.62 }), cloth = (color, o) => mat(color, { map: weave(), roughness: 0.95, ...o });
const wbox = (w, h, d, color, r = 0.06) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), wood(color));
function puff(w, h, d, color, e = 0.42, m) { const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position, f = (v) => Math.sign(v) * Math.pow(Math.abs(v), e); for (let i = 0; i < p.count; i++) p.setXYZ(i, f(p.getX(i)) * w / 2, f(p.getY(i)) * h / 2, f(p.getZ(i)) * d / 2); g.computeVertexNormals(); return new THREE.Mesh(g, m || cloth(color)); }
function pillow(w, h, d, color) { const g = new THREE.SphereGeometry(1, 28, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e); x = f(x, 0.5); z = f(z, 0.5); const k = Math.max(Math.abs(x), Math.abs(z)), pinch = 1 + 0.07 * Math.pow(Math.abs(x * z), 2) - 0.05 * (1 - Math.min(Math.abs(x), Math.abs(z))) * k; p.setXYZ(i, x * w / 2 * pinch, y * h / 2 * (1 - 0.55 * Math.pow(k, 5)), z * d / 2 * pinch); } g.computeVertexNormals(); return new THREE.Mesh(g, cloth(color)); }
function quilt(w, d, drop, color) { const U = 40, V = 34, g = new THREE.PlaneGeometry(1, 1, U, V), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) * 2, v = p.getY(i) * 2; let x = u * (w / 2 + drop), z = v * (d / 2 + drop * 0.5), y = 0; const ox = Math.max(0, Math.abs(x) - w / 2), oz = Math.max(0, z - d / 2), bend = (o) => { const R = 0.16, a = Math.min(o / R, Math.PI / 2); return [R * Math.sin(a), R * (1 - Math.cos(a)) + Math.max(0, o - R * Math.PI / 2)]; }; if (ox > 0) { const [q, dy] = bend(ox); x = Math.sign(x) * (w / 2 + q + 0.03 * Math.sin(z * 5.2 + Math.sign(x)) * Math.min(1, ox * 2.2)); y -= dy; } if (oz > 0) { const [q, dy] = bend(oz); z = d / 2 + q + 0.03 * Math.sin(x * 5) * Math.min(1, oz * 3); y -= dy; } y += 0.035 * Math.sin(x * 2.3 + z * 1.6) * Math.cos(z * 2.1 - x) + 0.018 * Math.sin(x * 5 - z * 3.4); p.setXYZ(i, x, y, z); } g.computeVertexNormals(); const m = cloth(color, { side: THREE.DoubleSide }); return new THREE.Mesh(g, m); }
function leafGeo() { return once('leaf', () => { const U = 10, V = 18, pos = [], idx = []; for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const v = j / V, u = i / U * 2 - 1, wd = Math.pow(Math.sin(Math.PI * Math.pow(v, 0.72)), 0.85) * 0.27 + 0.012, x = u * wd, bend = v * v * 0.42; pos.push(x, v * 1.0 - bend * 0.28, bend + Math.abs(u) * wd * 0.32 - 0.015 * Math.cos(v * 34) * Math.abs(u)); } for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i; idx.push(a, a + 1, a + U + 1, a + 1, a + U + 2, a + U + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }); }
function pot(A, c, s = 1) { A(new THREE.Mesh(lathe([[0.001, 0], [0.3, 0.005], [0.33, 0.03], [0.42, 0.62], [0.47, 0.64], [0.485, 0.7], [0.48, 0.78], [0.44, 0.79], [0.41, 0.72], [0.001, 0.7]].map(([x, y]) => [x * s, y * s])), mat(c, { roughness: 0.8 })), 0, 0, 0); A(new THREE.Mesh(new THREE.CircleGeometry(0.41 * s, 28), mat(0x5a3d2b, { roughness: 1 })), 0, 0.725 * s, 0).rotation.x = -Math.PI / 2; }
// 같은 재질의 부품을 한 덩어리로 합쳐 그리는 횟수를 줄여요(색은 꼭짓점에 담음)
function bake(g) {
  const U = g.userData, keep = new Set(); for (const k of [U.lamp && U.lamp.shade, ...(U.flames || []), U.screen, U.spin, U.swim, ...(U.swimMany || []), ...(U.blink || [])]) if (k) k.traverse((o) => keep.add(o)); g.updateMatrixWorld(true); const inv = g.matrixWorld.clone().invert(), bins = new Map(), gone = [];
  g.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || keep.has(o) || !o.material.isMeshStandardMaterial || o.material.transparent) return; const m = o.material, k = [m.map ? m.map.uuid : '', Math.round(m.roughness * 5), m.metalness > 0.3 ? 1 : 0, m.emissiveIntensity && m.emissive.getHex() ? m.emissive.getHex() + ':' + m.emissiveIntensity : '', m.side, o.castShadow].join('|');
    let q = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); q.clearGroups(); q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld)); const n = q.attributes.position.count; for (const a of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(a)) q.deleteAttribute(a); if (!q.attributes.uv) q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    const c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = m.color.r; c[i * 3 + 1] = m.color.g; c[i * 3 + 2] = m.color.b; } q.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (!bins.has(k)) bins.set(k, { m, cast: o.castShadow, l: [] }); bins.get(k).l.push(q); gone.push(o); });
  for (const o of gone) o.removeFromParent(); for (const { m, cast, l } of bins.values()) { const mm = m.clone(); mm.color.set(0xffffff); mm.vertexColors = true; const o = new THREE.Mesh(mergeGeometries(l), mm); o.castShadow = cast; o.receiveShadow = true; g.add(o); for (const q of l) q.dispose(); }
  return g;
}
let shadowTick = false; renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
function fishy(p, c, x, k) { const m = mat(c, { roughness: 0.4 }), b = add(new THREE.Mesh(new THREE.SphereGeometry(0.11 * k, 22, 16), m), x, 0, 0, p); b.scale.set(1.45, 1, 0.62); for (const s2 of [-1, 1]) { const t = add(new THREE.Mesh(new THREE.ConeGeometry(0.055 * k, 0.15 * k, 12), m), x + 0.2 * k, 0.045 * s2 * k, 0, p); t.rotation.z = Math.PI / 2 - 0.5 * s2; t.scale.z = 0.35; add(sph(0.02 * k, 0x1c1722), x - 0.09 * k, 0.025 * k, 0.052 * s2 * k, p); } const w = add(new THREE.Mesh(new THREE.TorusGeometry(0.09 * k, 0.018 * k, 8, 22), mat(0xffffff)), x + 0.02, 0, 0, p); w.rotation.y = Math.PI / 2; w.scale.set(0.68, 1.06, 1); }
const lat = (pts) => lathe(pts[0][1] < pts[pts.length - 1][1] || pts[1][1] < pts[3 % pts.length][1] ? [...pts].reverse() : pts);
const REMODEL = {
  sleigh(A, g) { const M = mat(0xc92f3f, { roughness: 0.38 }), gd = mat(0xe9bb4a, { metalness: 0.7, roughness: 0.28 }), sh = new THREE.Shape(); sh.moveTo(-1.02, 0.5); sh.bezierCurveTo(-1.32, 0.8, -1.25, 1.55, -1.5, 1.98); sh.bezierCurveTo(-1.15, 2.05, -0.82, 1.6, -0.62, 1.2); sh.bezierCurveTo(-0.3, 1.0, 0.45, 1.0, 0.72, 1.12); sh.bezierCurveTo(1.0, 1.28, 1.05, 1.5, 1.3, 1.52); sh.bezierCurveTo(1.42, 1.1, 1.2, 0.62, 0.85, 0.5); sh.closePath(); for (const z of [-0.58, 0.5]) { A(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 3, curveSegments: 18 }), M), 0, 0, z); const pts = sh.getPoints(20).map((p) => new THREE.Vector3(p.x, p.y, z + (z > 0 ? 0.12 : -0.04))); A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 110, 0.02, 6, true), gd), 0, 0, 0); } A(new THREE.Mesh(new RoundedBoxGeometry(2.0, 0.12, 1.06, 3, 0.03), M), -0.08, 0.6, 0); const bk = A(new THREE.Mesh(new RoundedBoxGeometry(0.12, 1.2, 1.06, 3, 0.04), M), -1.12, 1.24, 0); bk.rotation.z = 0.24; const fr = A(new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.78, 1.06, 3, 0.04), M), 1.0, 0.92, 0); fr.rotation.z = -0.3; const sc = A(puff(0.72, 0.28, 1.0, 0xf6e6d2, 0.34), -0.68, 0.8, 0); const sb = A(puff(0.24, 0.85, 1.0, 0xf6e6d2, 0.36), -0.98, 1.3, 0); sb.rotation.z = 0.24; for (const z of [-0.52, 0.52]) { A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-1.35, 0.1], [-0.8, 0.06], [0.4, 0.06], [1.15, 0.1], [1.55, 0.32], [1.6, 0.62], [1.38, 0.7], [1.3, 0.55]].map(([x, y]) => new THREE.Vector3(x, y, z))), 50, 0.036, 9), gd), 0, 0, 0); for (const x of [-0.75, 0.6]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.5, 9), gd), x, 0.32, z); } [[0.1, 0.95, -0.18, 0.5, 0x4f9d58, 0xffe3a3, 0.2], [0.62, 0.86, 0.22, 0.36, 0x7ec8e3, 0xffffff, -0.3], [0.3, 0.8, 0.34, 0.26, 0xffd166, 0xc92f3f, 0.6]].forEach(([x, y, z, w, c, rb, ry]) => { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; g.add(q); add(new THREE.Mesh(new RoundedBoxGeometry(w, w * 0.9, w, 3, 0.025), mat(c, { roughness: 0.55 })), 0, 0, 0, q); add(new THREE.Mesh(new RoundedBoxGeometry(w * 0.17, w * 0.93, w * 1.03, 2, 0.008), mat(rb)), 0, 0, 0, q); add(new THREE.Mesh(new RoundedBoxGeometry(w * 1.03, w * 0.93, w * 0.17, 2, 0.008), mat(rb)), 0, 0, 0, q); for (const sx of [-1, 1]) { const t = add(new THREE.Mesh(new THREE.TorusGeometry(w * 0.13, w * 0.04, 8, 18), mat(rb)), w * 0.13 * sx, w * 0.53, 0, q); t.rotation.set(0.2, 0.3 * sx, 0); } }); g.userData.r = 1.4; },
  cocoa(A, g) { A(new THREE.Mesh(lat([[0.001, 0.82], [0.72, 0.82], [0.78, 0.85], [0.78, 0.9], [0.74, 0.92], [0.001, 0.92]]), wood(0xc98b5a)), 0, 0, 0); A(new THREE.Mesh(lat([[0.001, 0.12], [0.1, 0.14], [0.07, 0.3], [0.11, 0.42], [0.07, 0.56], [0.1, 0.76], [0.2, 0.83], [0.001, 0.83]]), wood(0xa96f42)), 0, 0, 0); for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.y = i / 3 * Math.PI * 2 + 0.4; g.add(h); add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.22, 0.04], [0, 0.2, 0.2], [0, 0.07, 0.38], [0, 0.035, 0.5]].map((p) => new THREE.Vector3(...p))), 16, 0.04, 9), wood(0xa96f42)), 0, 0, 0, h); } for (const [x, z, c, a] of [[-0.3, 0.12, 0xfffaf2, 2.6], [0.3, -0.16, 0xe9758f, 0.2]]) { const m = mat(c, { roughness: 0.35 }); A(new THREE.Mesh(lat([[0.001, 0.92], [0.1, 0.92], [0.135, 0.95], [0.145, 1.17], [0.13, 1.18], [0.12, 0.97], [0.001, 0.96]]), m), x, 0, z); A(new THREE.Mesh(new THREE.CircleGeometry(0.128, 28), mat(0x5a3020, { roughness: 0.4 })), x, 1.14, z).rotation.x = -Math.PI / 2; const h = A(new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 20), m), x + Math.cos(a) * 0.17, 1.06, z - Math.sin(a) * 0.17); h.rotation.y = a; for (const [q, w, s2] of [[0.045, 0.02, 0.05], [-0.04, 0.045, 0.045], [0.0, -0.05, 0.04]]) { const mm = A(new THREE.Mesh(new RoundedBoxGeometry(s2, s2 * 0.8, s2, 2, 0.012), mat(0xffffff, { roughness: 0.9 })), x + q, 1.155, z + w); mm.rotation.y = q * 20; } } A(new THREE.Mesh(lat([[0.001, 0.92], [0.16, 0.925], [0.24, 0.95], [0.235, 0.962], [0.001, 0.94]]), mat(0xffffff, { roughness: 0.3 })), 0.08, 0, 0.42); for (const [x, z, y] of [[0.02, 0.4, 0.965], [0.15, 0.44, 0.965], [0.08, 0.38, 0.99]]) { A(new THREE.Mesh(lat([[0.001, 0], [0.075, 0.003], [0.082, 0.016], [0.07, 0.03], [0.001, 0.034]]), mat(0xd9a05f, { roughness: 0.9 })), x, y, z); for (let i = 0; i < 5; i++) A(new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), mat(0x4a2a1a)), x + Math.cos(i * 1.7) * 0.04, y + 0.033, z + Math.sin(i * 1.7) * 0.04); } g.userData.r = 0.85; },
  pouch(A, g, c0) { const c = c0 ?? 0xe0384f, G = once('pouch', () => { const q = lathe([[0.001, 1.12], [0.24, 1.13], [0.29, 1.08], [0.2, 0.95], [0.135, 0.86], [0.2, 0.77], [0.4, 0.6], [0.52, 0.36], [0.48, 0.12], [0.3, 0.01], [0.001, 0]]).clone(), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = y > 0.5 ? Math.min(1, (y - 0.5) / 0.4) : 0, w = 1 + k * 0.13 * Math.cos(a * 11); p.setXYZ(i, x * w, y + (y > 1 ? 0.03 * Math.cos(a * 11) : 0), z * w); } q.computeVertexNormals(); return q; }); A(new THREE.Mesh(G, cloth(c)), 0, 0, 0); const gd = mat(0xf0bf47, { roughness: 0.45, metalness: 0.3 }); for (const y of [0.845, 0.885]) { const t = A(new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.024, 8, 32), gd), 0, y, 0); t.rotation.x = Math.PI / 2; } for (const sx of [-1, 1]) { A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.02, 0.86, 0.17], [0.16, 0.8, 0.28], [0.25, 0.62, 0.42]].map((p) => new THREE.Vector3(p[0] * sx, p[1], p[2]))), 14, 0.017, 7), gd), 0, 0, 0); A(sph(0.045, 0xf0bf47), 0.25 * sx, 0.6, 0.43); const ts = A(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.17, 12), gd), 0.26 * sx, 0.49, 0.45); } const tex = texOnce('pouch', () => canvasTex(256, 256, (k) => { k.fillStyle = '#f6cf62'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.beginPath(); k.arc(128 + Math.cos(a) * 66, 128 + Math.sin(a) * 66, 44, 0, 7); k.fill(); } k.beginPath(); k.arc(128, 128, 84, 0, 7); k.fill(); k.strokeStyle = '#b01e35'; k.lineWidth = 5; k.beginPath(); k.arc(128, 128, 78, 0, 7); k.stroke(); k.fillStyle = '#b01e35'; k.font = '800 104px "Noto Sans KR","Noto Sans CJK KR",sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('복', 128, 134); })); const f = A(new THREE.Mesh(new THREE.SphereGeometry(0.525, 24, 18, Math.PI / 2 - 0.42, 0.84, Math.PI / 2 - 0.42, 0.84), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 0.6 })), 0, 0.36, 0.012); f.castShadow = false; g.userData.r = 0.55; },
  tteokguk(A, g) { const W = 0x7c3626; A(wbox(1.62, 0.08, 1.12, W, 0.035), 0, 0.52, 0); A(wbox(1.5, 0.1, 1.0, 0x642a1d, 0.03), 0, 0.45, 0); for (const [x, z] of [[-0.66, -0.42], [0.66, -0.42], [-0.66, 0.42], [0.66, 0.42]]) A(new THREE.Mesh(lat([[0.001, 0.45], [0.07, 0.45], [0.05, 0.3], [0.045, 0.14], [0.075, 0.0], [0.001, 0]]), wood(0x642a1d)), x, 0, z); const wh = mat(0xfdfcf8, { roughness: 0.28 }), bowl = (x, z, k, soup) => { A(new THREE.Mesh(lat([[0.001, 0], [0.13, 0], [0.135, 0.03], [0.24, 0.08], [0.32, 0.2], [0.335, 0.27], [0.315, 0.272], [0.3, 0.2], [0.001, 0.12]].map(([a, b]) => [a * k, b * k + 0.56])), wh), x, 0, z); const t = A(new THREE.Mesh(new THREE.TorusGeometry(0.327 * k, 0.008 * k, 6, 40), mat(0x5f86b8)), x, 0.56 + 0.255 * k, z); t.rotation.x = Math.PI / 2; A(new THREE.Mesh(new THREE.CircleGeometry(0.305 * k, 36), mat(soup, { roughness: 0.25 })), x, 0.56 + 0.225 * k, z).rotation.x = -Math.PI / 2; }; bowl(-0.3, 0.08, 1, 0xf3e8cf); for (let i = 0; i < 13; i++) { const a = i * 2.4, q = 0.05 + (i / 13) * 0.18, t = A(new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.022, 18), mat(0xffffff, { roughness: 0.45 })), -0.3 + Math.cos(a) * q, 0.795 + (i % 3) * 0.006, 0.08 + Math.sin(a) * q); t.scale.x = 1.5; t.rotation.set(0.18 * Math.cos(a), a, 0.18 * Math.sin(a)); } [[0xf6c945, 0], [0xf6c945, 0.05], [0x3b2f2a, -0.05], [0x2f2723, -0.09], [0x5b9a4b, 0.1]].forEach(([c, z], i) => { const t = A(new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.016, 0.022, 1, 0.006), mat(c)), -0.3 + (i % 2) * 0.03, 0.825, 0.08 + z); t.rotation.y = 0.5 + i * 0.12; }); for (let i = 0; i < 6; i++) A(new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.008, 6, 12), mat(0x7cc55e)), -0.3 + Math.cos(i * 1.9) * 0.2, 0.812, 0.08 + Math.sin(i * 1.9) * 0.19).rotation.x = Math.PI / 2; bowl(0.4, -0.26, 0.6, 0xc9402f); for (let i = 0; i < 7; i++) { const k = A(new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.035, 0.07, 2, 0.012), mat(i % 3 ? 0xd9523c : 0xf0d9a8)), 0.4 + Math.cos(i * 2.1) * 0.08, 0.7 + (i % 3) * 0.022, -0.26 + Math.sin(i * 2.1) * 0.08); k.rotation.y = i; } const mt = mat(0xd9dde4, { metalness: 0.8, roughness: 0.22 }); const sp = A(new THREE.Mesh(new THREE.SphereGeometry(0.058, 18, 12), mt), 0.3, 0.585, 0.06); sp.scale.set(0.75, 0.25, 1.15); A(new THREE.Mesh(new RoundedBoxGeometry(0.026, 0.014, 0.42, 2, 0.006), mt), 0.3, 0.583, 0.3); for (const x of [0.41, 0.46]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.007, 0.56, 8), mt), x, 0.578, 0.24).rotation.x = Math.PI / 2; g.userData.r = 0.95; },
  cake100(A, g) { const cr = mat(0xfffaf2, { roughness: 0.55 }), pk = mat(0xffb3c8, { roughness: 0.5 }), yl = mat(0xffeaa0, { roughness: 0.5 }); A(new THREE.Mesh(lat([[0.001, 0], [0.4, 0], [0.34, 0.05], [0.16, 0.1], [0.14, 0.24], [0.4, 0.3], [0.94, 0.31], [0.98, 0.35], [0.95, 0.365], [0.001, 0.35]]), mat(0xffffff, { roughness: 0.28 })), 0, 0, 0); [[0.78, 0.36, 0.46, cr], [0.58, 0.82, 0.42, pk], [0.39, 1.24, 0.38, yl]].forEach(([R, y, h, m], q) => { A(new THREE.Mesh(lat([[0.001, y], [R - 0.03, y], [R, y + 0.03], [R, y + h - 0.05], [R - 0.05, y + h], [0.001, y + h]]), m), 0, 0, 0); const n = Math.round(R * 34), bm = [pk, cr, cr][q]; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; A(new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 9), bm), Math.cos(a) * (R + 0.005), y + 0.035, Math.sin(a) * (R + 0.005)).scale.y = 0.85; } }); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, b = (i + 1) / 10 * Math.PI * 2, P = (t, dy) => new THREE.Vector3(Math.cos(t) * 0.79, 0.72 - dy, Math.sin(t) * 0.79); A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([P(a, 0), P((a * 3 + b) / 4, 0.09), P((a + b) / 2, 0.12), P((a + b * 3) / 4, 0.09), P(b, 0)]), 10, 0.016, 6), pk), 0, 0, 0); } for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; A(sph(0.055, i % 2 ? 0xe9758f : 0x7ec8e3, { roughness: 0.35 }), Math.cos(a) * 0.5, 1.28, Math.sin(a) * 0.5); } const m1 = mat(0xff5c8a, { roughness: 0.35 }); A(new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.34, 0.07, 3, 0.025), m1), -0.24, 1.84, 0); const fl0 = A(new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.06, 0.07, 3, 0.02), m1), -0.275, 1.96, 0); fl0.rotation.z = 0.5; for (const x of [-0.02, 0.24]) { const t = A(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.037, 12, 32), m1), x, 1.84, 0); t.scale.y = 1.35; } const fs = []; for (const x of [-0.24, -0.02, 0.24]) { A(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 6), mat(0x3d3546)), x, 2.05, 0); const f = A(sph(0.032, 0xffd166, { emissive: 0xffb000, emissiveIntensity: 1.1 }), x, 2.12, 0); f.scale.y = 1.7; fs.push(f); A(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.12, 8), cr), x, 1.65, 0); } g.userData.blink = fs; g.userData.r = 1.0; },
  rainbow(A, g) { [0xf26d7a, 0xffa75c, 0xffd95e, 0x7fd08a, 0x66b5f0, 0xa58cf0].forEach((c, i) => A(new THREE.Mesh(new THREE.TorusGeometry(1.9 - i * 0.165, 0.092, 14, 64, Math.PI), cloth(c)), 0, 0.12, 0)); const cl = mat(0xffffff, { roughness: 0.95 }); for (const sx of [-1, 1]) for (const [x, y, z, r2] of [[0, 0.3, 0.05, 0.36], [-0.36, 0.22, 0.08, 0.26], [0.36, 0.23, 0.06, 0.28], [-0.12, 0.2, 0.26, 0.24], [0.18, 0.2, 0.24, 0.25], [0.16, 0.46, -0.02, 0.24], [0.05, 0.2, -0.22, 0.26]]) { const m = A(new THREE.Mesh(new THREE.SphereGeometry(r2, 26, 18), cl), 1.5 * sx + x, y, z); m.scale.y = 0.86; } for (const sx of [-1]) { for (const q of [-1, 1]) { A(sph(0.032, 0x3d2f3a), 1.5 * sx + 0.09 * q + 0.03, 0.3, 0.5); A(sph(0.045, 0xffb3c6), 1.5 * sx + 0.18 * q + 0.03, 0.24, 0.47).scale.z = 0.4; } A(new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 14, Math.PI), mat(0x3d2f3a)), 1.5 * sx + 0.03, 0.26, 0.5).rotation.z = Math.PI; } g.userData.r = 1.6; },
  garland(A, g, c0) { const cols = [c0 ?? 0xff8fab, 0xffd166, 0x7ec8e3, 0x7cc576, 0xc7a0ff], P = []; for (let i = 0; i <= 24; i++) { const t = i / 24; P.push(new THREE.Vector3(-1.8 + 3.6 * t, 5.0 - Math.sin(t * Math.PI) * 0.52, 0.1)); } const cv = new THREE.CatmullRomCurve3(P); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 60, 0.018, 7), cloth(0xfaf5ea)), 0, 0, 0); for (const x of [-1.8, 1.8]) { A(sph(0.05, 0xfaf5ea), x, 5.0, 0.1); for (const q of [-1, 1]) { const b = A(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.016, 7, 18), cloth(cols[0])), x + 0.075 * q, 5.02, 0.12); b.scale.y = 0.6; b.rotation.z = 0.3 * q; } } for (let i = 1; i < 10; i++) { const p = cv.getPoint(i / 10), tg = cv.getTangent(i / 10), sh = new THREE.Shape(); sh.moveTo(-0.17, 0); sh.lineTo(0.17, 0); sh.quadraticCurveTo(0.1, -0.2, 0, -0.42); sh.quadraticCurveTo(-0.1, -0.2, -0.17, 0); const f = A(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1 }), cloth(cols[i % 5])), p.x, p.y, p.z + 0.01); f.rotation.set(0.1 * Math.sin(i * 2), 0.12 * Math.cos(i * 3), Math.atan2(tg.y, tg.x)); for (const yy of i % 2 ? [-0.1, -0.2] : [-0.13]) { const d = A(new THREE.Mesh(new THREE.CylinderGeometry(i % 2 ? 0.024 : 0.045, i % 2 ? 0.024 : 0.045, 0.012, 14), cloth(0xffffff)), p.x - Math.sin(Math.atan2(tg.y, tg.x)) * yy, p.y + yy, p.z + 0.034); d.rotation.x = Math.PI / 2; } } g.userData.r = 1.9; g.userData.wall = true; },
  xtree(A, g) { A(new THREE.Mesh(lat([[0.001, 0], [0.32, 0], [0.4, 0.05], [0.44, 0.4], [0.47, 0.44], [0.45, 0.5], [0.001, 0.46]]), wood(0xa96f42)), 0, 0, 0); for (const y of [0.14, 0.34]) { const b = A(new THREE.Mesh(new THREE.TorusGeometry(0.415 + y * 0.05, 0.018, 6, 36), mat(0xd9b27c, { metalness: 0.5, roughness: 0.4 })), 0, y, 0); b.rotation.x = Math.PI / 2; } A(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.5, 14), wood(0x8b5a2b)), 0, 0.62, 0);
    const G = [0x2f8a58, 0x37996a, 0x2a7a4d]; for (let q = 0; q < 5; q++) { const R0 = 1.18 - q * 0.215, y0 = 0.72 + q * 0.46, geo = new THREE.ConeGeometry(R0, 0.86 - q * 0.05, 60, 5, true), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), t = 0.5 - y / (0.86 - q * 0.05), w = 1 + 0.085 * Math.cos(a * 12 + q * 1.3) * t; p.setXYZ(i, x * w, y - 0.1 * t * t * (0.6 + 0.5 * Math.cos(a * 12 + q * 1.3)), z * w); } geo.computeVertexNormals(); A(new THREE.Mesh(geo, mat(G[q % 3], { roughness: 0.9, side: THREE.DoubleSide })), 0, y0 + 0.4, 0); }
    const bulbs = [], cols = [0xff5a6e, 0xffd166, 0x7ec8e3, 0xffffff, 0xc7a0ff]; for (let i = 0; i < 26; i++) { const t = i / 26, y = 0.78 + t * 2.0, rr = 1.12 - t * 0.86, a = i * 2.4; if (i % 3 === 0) { A(new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 14), mat(cols[(i / 3) % 3 | 0], { metalness: 0.35, roughness: 0.25 })), Math.cos(a) * rr, y, Math.sin(a) * rr); } else { const b = A(sph(0.042, cols[i % 5], { emissive: cols[i % 5], emissiveIntensity: 1.1 }), Math.cos(a) * rr, y + 0.05, Math.sin(a) * rr); b.castShadow = false; bulbs.push(b); } } const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? 0.1 : 0.23; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const st = A(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.03, bevelSegments: 2 }), mat(0xffd166, { emissive: 0xffc94d, emissiveIntensity: 0.55, metalness: 0.4, roughness: 0.3 })), 0, 3.42, -0.025); st.rotation.y = 0.5; g.userData.blink = bulbs; g.userData.r = 1.2; },
  fireplace(A, g) { const bc = [0xb9573d, 0xc4654a, 0xa94c35, 0xbf5f43], bg = new RoundedBoxGeometry(0.34, 0.17, 0.12, 2, 0.022); A(new THREE.Mesh(new RoundedBoxGeometry(2.2, 1.9, 0.68, 2, 0.02), mat(0xe2d2c0, { roughness: 1 })), 0, 0.95, -0.05); for (let y = 0; y < 10; y++) { const o = y % 2 ? 0.18 : 0; for (let x = -3; x <= 3; x++) { const cx = x * 0.36 + o - (y % 2 ? 0.18 : 0) * 0 - (y % 2 ? 0.18 : 0), yy = 0.1 + y * 0.188; const X0 = x * 0.36 + (y % 2 ? 0.18 : 0); if (Math.abs(X0) > 1.0) continue; if (Math.abs(X0) < 0.62 && yy < 1.02) continue; A(new THREE.Mesh(bg, mat(bc[(x * 3 + y * 7 + 40) % 4], { roughness: 0.95 })), X0, yy, 0.3); } for (const sx of [-1, 1]) for (const z of [-0.2, 0.12]) { const b = A(new THREE.Mesh(bg, mat(bc[(y + (z > 0 ? 1 : 3)) % 4], { roughness: 0.95 })), 1.06 * sx, 0.1 + y * 0.188, z); b.rotation.y = Math.PI / 2; b.scale.x = 0.86; } } A(new THREE.Mesh(new RoundedBoxGeometry(2.55, 0.15, 0.98, 3, 0.04), wood(0x8a5a34)), 0, 1.99, 0.02); A(new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.09, 1.25, 3, 0.03), mat(0x8c8494, { roughness: 0.9 })), 0, 0.045, 0.2);
    A(new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.03), mat(0x1f1412, { roughness: 1 })), 0, 0.58, 0.31); for (const [x, y, z, a] of [[0, 0.17, 0.42, 0.15], [0.05, 0.17, 0.56, -0.12], [0, 0.29, 0.49, 0.04]]) { const l = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.62, 5, 12), wood(0x7a4b2a)), x, y, z); l.rotation.set(0, a, Math.PI / 2); } for (const sx of [-1, 1]) A(new THREE.Mesh(new RoundedBoxGeometry(0.05, 0.2, 0.36, 2, 0.02), mat(0x3d3546, { metalness: 0.5 })), 0.42 * sx, 0.12, 0.48); const fl = mat(0xffa53a, { emissive: 0xff7a1a, emissiveIntensity: 1.4, roughness: 0.4 }), fi = mat(0xffe08a, { emissive: 0xffc23a, emissiveIntensity: 1.5 }); g.userData.flames = []; for (const [x, h] of [[-0.24, 0.42], [0, 0.62], [0.23, 0.4]]) { const f = new THREE.Mesh(lat([[0.001, 0], [0.07, 0.02], [0.13, 0.14], [0.105, 0.28], [0.05, 0.42], [0.001, 0.6]].map(([a, b]) => [a, b * h / 0.6])).clone(), fl); f.position.set(x, 0.3, 0.48); f.userData.ph = Math.random() * 6; const k = new THREE.Mesh(lat([[0.001, 0], [0.05, 0.02], [0.07, 0.1], [0.001, 0.3]]), fi); k.position.set(0, 0.01, 0.07); f.add(k); g.add(f); g.userData.flames.push(f); }
    [[-0.92, 0xd94f5c], [-0.62, 0x4f9d58]].forEach(([x, c]) => { A(new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.36, 0.13, 3, 0.05), cloth(c)), x, 1.72, 0.52); const ft = A(new THREE.Mesh(new RoundedBoxGeometry(0.31, 0.16, 0.13, 3, 0.06), cloth(c)), x + 0.06, 1.52, 0.52); A(new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.09, 0.16, 3, 0.04), cloth(0xffffff)), x, 1.9, 0.52); }); for (const [x, h] of [[0.62, 0.3], [0.8, 0.22]]) { A(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, h, 18), mat(0xfff3df)), x, 2.07 + h / 2, 0.1); A(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.03, 20), mat(0xe9c46a, { metalness: 0.6, roughness: 0.3 })), x, 2.08, 0.1); const f = A(sph(0.028, 0xffd166, { emissive: 0xffb000, emissiveIntensity: 1.2 }), x, 2.11 + h, 0.1); f.scale.y = 1.8; } A(new THREE.Mesh(new RoundedBoxGeometry(0.4, 0.46, 0.05, 2, 0.02), wood(0xc98b5a)), -0.1, 2.3, 0.0).rotation.x = -0.12; A(new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.37), mat(0xffffff, { map: easelTex })), -0.1, 2.3, 0.032).rotation.x = -0.12;
    const p = new THREE.PointLight(0xff8a3c, 2, 6, 1.8); p.position.set(0, 0.7, 0.95); g.add(p); g.userData.lamp = { light: p, shade: g.userData.flames[0], fire: true }; g.userData.r = 1.3; },
  snowman(A, g) { const sn = mat(0xffffff, { roughness: 0.95 }), S = (r2, x, y, z, a = 1, b = 1) => { const m = A(new THREE.Mesh(new THREE.SphereGeometry(r2, 36, 28), sn), x, y, z); m.scale.set(a, b, a); }; S(0.64, 0, 0.55, 0, 1.03, 0.92); S(0.47, 0, 1.4, 0, 1.02, 0.95); S(0.85, 0, 0.0, 0, 1, 0.09); const ink = mat(0x2b2430, { roughness: 0.6 }); for (const sx of [-1, 1]) { A(new THREE.Mesh(new THREE.SphereGeometry(0.048, 16, 12), ink), 0.155 * sx, 1.51, 0.43); A(sph(0.07, 0xffb3bf), 0.27 * sx, 1.37, 0.37).scale.set(1, 0.6, 0.35); } for (let i = 0; i < 5; i++) { const a = -0.62 + i * 0.31; A(new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), ink), Math.sin(a) * 0.2, 1.235 + (1 - Math.cos(a)) * 0.16, 0.435 - Math.abs(a) * 0.03); } const n = A(new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 18), mat(0xff8c3a, { roughness: 0.8 })), 0, 1.41, 0.6); n.rotation.x = Math.PI / 2 + 0.05; for (const y of [0.86, 0.62, 0.38]) A(new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 12), ink), 0, y, Math.sqrt(Math.max(0, 0.41 - (y - 0.55) ** 2 * 1.18)) * 1.03);
    for (const sx of [-1, 1]) { const c = (P, w) => A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(p[0] * sx, p[1], p[2]))), 10, w, 7), wood(0x7a4b2a)), 0, 0, 0); c([[0.5, 0.82, 0.1], [0.75, 0.96, 0.16], [0.98, 1.2, 0.2]], 0.026); c([[0.82, 1.03, 0.17], [0.96, 1.03, 0.24], [1.06, 1.08, 0.28]], 0.017); } const rd = 0xd94f5c, sc = A(new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.085, 12, 40), cloth(rd)), 0, 1.045, 0); sc.rotation.x = Math.PI / 2; sc.scale.z = 1.15; const tl = A(new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.46, 0.06, 3, 0.03), cloth(rd)), 0.2, 0.82, 0.52); tl.rotation.set(0.12, 0.2, -0.12); for (let i = 0; i < 4; i++) A(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.09, 5), cloth(0xffffff)), 0.12 + i * 0.045, 0.56 + i * 0.005, 0.56); A(new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.38, 0.045, 40), ink), 0, 1.76, -0.02).rotation.x = -0.08; const h = A(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.24, 0.4, 36), ink), 0, 1.97, -0.04); h.rotation.x = -0.08; const bd = A(new THREE.Mesh(new THREE.CylinderGeometry(0.252, 0.25, 0.09, 36), mat(rd)), 0, 1.84, -0.03); bd.rotation.x = -0.08; g.userData.r = 0.7; },
  gift(A, g, c0) { const box = (w, h, d, c, rb, x, z, ry, y0 = 0) => { const q = new THREE.Group(); q.position.set(x, y0, z); q.rotation.y = ry; g.add(q); const m = mat(c, { roughness: 0.55 }), rm = mat(rb, { roughness: 0.35 }), P = (geo, mm, a, b, e) => add(new THREE.Mesh(geo, mm), a, b, e, q); P(new RoundedBoxGeometry(w, h, d, 3, 0.03), m, 0, h / 2, 0); P(new RoundedBoxGeometry(w * 1.07, h * 0.24, d * 1.07, 3, 0.03), m, 0, h * 0.94, 0); P(new RoundedBoxGeometry(w * 0.17, h * 1.075, d * 1.085, 2, 0.01), rm, 0, h * 0.535, 0); P(new RoundedBoxGeometry(w * 1.085, h * 1.075, d * 0.17, 2, 0.01), rm, 0, h * 0.535, 0); const top = h * 1.07; for (const sx of [-1, 1]) { const cv = new THREE.CatmullRomCurve3([[0, 0.01, 0], [0.13, 0.17, 0.03], [0.3, 0.2, 0.02], [0.32, 0.07, -0.02], [0.14, 0.02, -0.01]].map((p) => new THREE.Vector3(p[0] * sx * w * 1.05, top + p[1] * w * 1.05, p[2]))), t = P(new THREE.TubeGeometry(cv, 24, 0.028 * w * 1.6, 8, false), rm, 0, 0, 0); t.scale.z = 1; const tl = P(new RoundedBoxGeometry(w * 0.3, 0.02, w * 0.11, 2, 0.008), rm, w * 0.2 * sx, top + 0.012, w * 0.17); tl.rotation.y = -0.8 * sx; } const k = P(new THREE.SphereGeometry(0.062 * w * 1.1, 14, 10), rm, 0, top + 0.03, 0); k.scale.y = 0.8; }; box(0.95, 0.72, 0.95, c0 ?? 0xff6b6b, 0xffe3a3, -0.12, -0.12, 0.12); box(0.56, 0.42, 0.56, 0x7ec8e3, 0xffffff, 0.62, 0.48, -0.35); box(0.42, 0.3, 0.42, 0xbfa3f0, 0xffd166, -0.55, 0.62, 0.5); g.userData.r = 0.8; },
  trophy(A, g) { const gd = mat(0xf2b632, { metalness: 0.75, roughness: 0.24 }); A(new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.13, 1.0, 3, 0.03), wood(0x6b3f28)), 0, 0.07, 0); A(new THREE.Mesh(new RoundedBoxGeometry(0.84, 0.66, 0.84, 3, 0.03), wood(0x8a5a34)), 0, 0.46, 0); A(new THREE.Mesh(new RoundedBoxGeometry(0.96, 0.1, 0.96, 3, 0.03), wood(0x6b3f28)), 0, 0.83, 0); const pt = texOnce('trp', () => canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f7dc8f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a97a18'; c.lineWidth = 5; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#6b4a10'; c.font = '700 50px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('No.1', w / 2, 82); })); A(new THREE.Mesh(new RoundedBoxGeometry(0.52, 0.28, 0.03, 2, 0.01), gd), 0, 0.47, 0.425); A(new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.24), mat(0xffffff, { map: pt, metalness: 0.3, roughness: 0.4 })), 0, 0.47, 0.443); A(new THREE.Mesh(lat([[0.001, 0.88], [0.33, 0.88], [0.34, 0.93], [0.22, 0.99], [0.1, 1.08], [0.075, 1.22], [0.125, 1.28], [0.08, 1.34], [0.13, 1.45], [0.36, 1.6], [0.47, 1.85], [0.5, 2.15], [0.53, 2.2], [0.49, 2.215], [0.46, 2.15], [0.42, 1.88], [0.001, 1.56]]), gd), 0, 0, 0); for (const sx of [-1, 1]) A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.47, 2.05, 0], [0.7, 2.12, 0], [0.8, 1.92, 0], [0.66, 1.7, 0], [0.38, 1.62, 0]].map((p) => new THREE.Vector3(p[0] * sx, p[1], 0))), 26, 0.034, 10), gd), 0, 0, 0); const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? 0.075 : 0.17; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const st = A(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 1 }), mat(0xfff0b8, { metalness: 0.5, roughness: 0.3 })), 0, 1.93, 0.45); st.rotation.x = -0.1; g.userData.r = 0.7; },
  discoball(A, g) { const st = mat(0xb9c2cf, { metalness: 0.7, roughness: 0.25 }); A(new THREE.Mesh(lat([[0.001, 0], [0.5, 0], [0.5, 0.04], [0.3, 0.09], [0.06, 0.14], [0.001, 0.15]]), st), 0, 0, 0); A(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.1, 0], [0, 2.0, 0], [0.02, 3.3, 0], [0.24, 3.85, 0], [0.6, 3.85, 0], [0.72, 3.62, 0]].map((p) => new THREE.Vector3(...p))), 40, 0.035, 10), st), 0, 0, 0); A(new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), st), 0.72, 3.5, 0); A(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.08, 18), st), 0.72, 3.35, 0); const ball = new THREE.Group(); ball.position.set(0.72, 2.82, 0); g.add(ball); add(new THREE.Mesh(new THREE.SphereGeometry(0.515, 30, 22), mat(0x6f7788, { metalness: 0.7, roughness: 0.4 })), 0, 0, 0, ball); const cells = []; for (let i = 1; i < 15; i++) { const ph = i / 15 * Math.PI, n = Math.max(4, Math.round(Math.sin(ph) * 30)); for (let k = 0; k < n; k++) cells.push([ph, k / n * Math.PI * 2]); } const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.096, 0.096, 0.02), mat(0xffffff, { metalness: 0.85, roughness: 0.12 }), cells.length), o = new THREE.Object3D(), pc = [0xf4f7ff, 0xffd9ec, 0xd6ecff, 0xfff1cc, 0xe5dcff]; cells.forEach(([ph, a], i) => { o.position.setFromSphericalCoords(0.525, ph, a); o.lookAt(o.position.x * 2, o.position.y * 2, o.position.z * 2); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, new THREE.Color(pc[(i * 7) % 5])); }); ball.add(im); const l = new THREE.PointLight(0xff7ad9, 3, 6, 1.6); l.position.set(0.72, 2.9, 0.9); g.add(l); g.userData.spin = ball; g.userData.r = 0.7; },
  piano(A, g) { const W = 0x5b3524, W2 = 0x472819, M = mat(W, { roughness: 0.3 }), M2 = mat(W2, { roughness: 0.35 }), B = (w, h, d, m, x, y, z, r2 = 0.03) => A(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r2), m), x, y, z); B(2.5, 1.05, 0.6, M, 0, 1.75, -0.2, 0.04); B(2.62, 0.09, 0.72, M, 0, 2.32, -0.18, 0.035); B(2.4, 1.0, 0.5, M2, 0, 0.62, -0.22); for (const sx of [-1, 1]) { B(0.13, 1.35, 0.72, M, 1.23 * sx, 0.68, -0.14); B(0.14, 0.3, 0.68, M, 1.22 * sx, 1.27, 0.38, 0.05); A(new THREE.Mesh(lat([[0.001, 0], [0.07, 0], [0.05, 0.1], [0.045, 0.7], [0.075, 0.95], [0.001, 1.0]]), M), 1.18 * sx, 0.06, 0.58); B(0.16, 0.1, 1.05, M, 1.22 * sx, 0.06, 0.1); } B(2.42, 0.12, 0.62, M, 0, 1.12, 0.36); for (const x of [-0.78, 0, 0.78]) B(0.68, 0.62, 0.03, M2, x, 1.86, 0.1, 0.014); B(0.95, 0.03, 0.12, M, 0, 1.52, 0.17); const mu = B(0.62, 0.42, 0.02, mat(0xfffaf0), 0, 1.75, 0.17, 0.008); mu.rotation.x = -0.18; for (let i = 0; i < 5; i++) { const l = B(0.5, 0.008, 0.004, mat(0x8c8494), 0, 1.88 - i * 0.065, 0.158 + i * 0.012, 0.002); l.rotation.x = -0.18; }
    const wk = mat(0xfffdf6, { roughness: 0.25 }), bk = mat(0x1c1722, { roughness: 0.25 }), kw = 2.24 / 21; for (let i = 0; i < 21; i++) { B(kw - 0.009, 0.055, 0.44, wk, -1.12 + kw * (i + 0.5), 1.2, 0.46, 0.01); if (![2, 6].includes(i % 7) && i < 20) B(kw * 0.52, 0.06, 0.27, bk, -1.12 + kw * (i + 1), 1.245, 0.375, 0.01); } B(2.24, 0.012, 0.02, mat(0xc93a55), 0, 1.215, 0.235, 0.004); for (const x of [-0.12, 0, 0.12]) { const p = A(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.025, 0.2, 2, 0.01), mat(0xe9c46a, { metalness: 0.75, roughness: 0.25 })), x, 0.13, 0.12); } A(puff(1.05, 0.2, 0.5, 0xc93a55, 0.32), 0, 0.72, 1.25); B(1.02, 0.09, 0.47, M, 0, 0.59, 1.25); for (const [x, z] of [[-0.43, 1.08], [0.43, 1.08], [-0.43, 1.42], [0.43, 1.42]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.026, 0.56, 12), M), x, 0.28, z); g.userData.r = 1.3; g.userData.spot = new THREE.Vector3(0, 2.8, 0); },
  arcade(A, g) { const sh = new THREE.Shape([[-0.5, 0], [0.5, 0], [0.52, 1.12], [0.72, 1.28], [0.7, 1.42], [0.36, 1.52], [0.2, 2.16], [0.46, 2.3], [0.44, 2.66], [-0.42, 2.72], [-0.5, 2.62]].map(([x, y]) => new THREE.Vector2(x, y))), body = 0x4a3a8c; for (const sx of [-1, 1]) { const p = A(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mat(body, { roughness: 0.4 })), sx > 0 ? 0.6 : -0.67, 0, 0); p.rotation.y = -Math.PI / 2; p.position.x = sx > 0 ? 0.67 : -0.6; } const B = (w, h, d, c, x, y, z, rx = 0, o) => { const b = A(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, 0.02), mat(c, { roughness: 0.45, ...o })), x, y, z); b.rotation.x = rx; return b; }; B(1.22, 1.14, 0.9, 0x2f2558, 0, 0.6, 0); B(1.22, 1.5, 0.55, 0x2f2558, 0, 1.95, -0.18); B(1.22, 0.07, 0.42, 0x1f1a30, 0, 1.42, 0.5, 0.28); B(1.22, 0.2, 0.05, 0xff6b9a, 0, 1.27, 0.69); B(1.2, 0.8, 0.05, 0x17131f, 0, 1.84, 0.24, -0.25);
    const at = texOnce('arc', () => canvasTex(256, 192, (c, w, h) => { c.fillStyle = '#141033'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; for (let i = 0; i < 26; i++) c.fillRect((i * 67) % w, (i * 41) % 130, 2, 2); const px = ['00100100', '00011000', '00111100', '01011010', '11111111', '10111101', '10100101', '00011000']; [['#7cf0ff', 34, 34], ['#ff6b9a', 104, 34], ['#ffd166', 174, 34]].forEach(([k, x, y]) => { c.fillStyle = k; px.forEach((q, j) => [...q].forEach((b, i) => { if (b === '1') c.fillRect(x + i * 6, y + j * 6, 6, 6); })); }); c.fillStyle = '#8fd685'; c.fillRect(110, 158, 36, 8); c.fillRect(124, 150, 8, 8); c.fillStyle = '#fff'; c.fillRect(126, 112, 4, 14); c.font = '700 17px Fredoka, sans-serif'; c.fillText('SCORE 1004', 12, 22); })); const sc = A(new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.66), new THREE.MeshStandardMaterial({ map: at, emissive: 0xffffff, emissiveMap: at, emissiveIntensity: 0.9, roughness: 0.3 })), 0, 1.85, 0.27); sc.rotation.x = -0.25; g.userData.blink = [sc]; const mt = texOnce('arcM', () => canvasTex(256, 72, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#ff6b9a'); gr.addColorStop(1, '#ffb347'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 44px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('DOORY', w / 2, 52); })); const mq = A(new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.33), new THREE.MeshStandardMaterial({ map: mt, emissive: 0xffffff, emissiveMap: mt, emissiveIntensity: 0.55 })), 0, 2.46, 0.45); B(1.22, 0.36, 0.6, 0x2f2558, 0, 2.46, 0.13);
    A(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.2, 10), mat(0xc9ced8, { metalness: 0.6, roughness: 0.3 })), -0.33, 1.54, 0.5); A(sph(0.062, 0xff3b5c, { roughness: 0.25 }), -0.33, 1.66, 0.5); for (const [x, z, c] of [[0.05, 0.52, 0xffd166], [0.22, 0.46, 0x7cc576], [0.39, 0.46, 0x7ec8e3], [0.22, 0.6, 0xff8fab]]) { const b = A(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.05, 18), mat(c, { roughness: 0.3 })), x, 1.475 - (z - 0.5) * 0.29, z); b.rotation.x = 0.28; } for (const x of [-0.17, 0.17]) { B(0.26, 0.36, 0.03, 0x3d3546, x, 0.72, 0.46); B(0.03, 0.1, 0.02, 0xffd166, x, 0.8, 0.485); } g.userData.r = 0.8; },
  starrug(A, g, c0) { const c = c0 ?? 0xffd166, li = new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.5).getHex(), star = (R) => { const P = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, q = (i % 2 ? 0.58 : 1) * R; P.push([Math.cos(a) * q, Math.sin(a) * q]); } const sh = new THREE.Shape(), n = P.length, md = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; for (let i = 0; i < n; i++) { const p = P[i], k = i % 2 ? 0.2 : 0.42, a = md(p, P[(i + n - 1) % n], k), b = md(p, P[(i + 1) % n], k); i ? sh.lineTo(...a) : sh.moveTo(...a); sh.quadraticCurveTo(p[0], p[1], b[0], b[1]); } sh.closePath(); return sh; }; const L = (R, col, y, d) => { const m = A(new THREE.Mesh(new THREE.ExtrudeGeometry(star(R), { depth: d, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 10 }), mat(col, { roughness: 1 })), 0, y, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; }; L(2.05, c, 0.016, 0.03); L(1.66, li, 0.034, 0.03); L(1.48, c, 0.05, 0.03); for (const sx of [-1, 1]) { const e = A(sph(0.075, 0x3d2f3a), 0.26 * sx, 0.1, -0.05); e.scale.y = 0.25; const k = A(sph(0.1, 0xff9fb6), 0.5 * sx, 0.098, 0.14); k.scale.y = 0.15; } const m = A(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 8, 20, Math.PI), mat(0x3d2f3a)), 0, 0.1, 0.08); m.rotation.x = Math.PI / 2; g.userData.r = 1.6; g.userData.flat = true; },
  wallshelf(A, g) { const W = 0xc98b5a; A(new THREE.Mesh(new RoundedBoxGeometry(2.4, 0.1, 0.62, 3, 0.03), wood(W)), 0, 3.2, 0.31); for (const sx of [-0.88, 0.88]) { const cv = new THREE.CatmullRomCurve3([[sx, 2.82, 0.03], [sx, 2.92, 0.1], [sx, 3.1, 0.34], [sx, 3.15, 0.5]].map((p) => new THREE.Vector3(...p))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 14, 0.026, 8), mat(0x3d3546, { metalness: 0.4, roughness: 0.4 })), 0, 0, 0); A(new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.42, 0.03, 2, 0.01), mat(0x3d3546, { metalness: 0.4, roughness: 0.4 })), sx, 2.98, 0.02); } A(new THREE.Mesh(lat([[0.001, 0], [0.13, 0], [0.17, 0.26], [0.185, 0.27], [0.18, 0.32], [0.001, 0.3]]), mat(0xdd7f52, { roughness: 0.8 })), -0.82, 3.25, 0.31); A(new THREE.Mesh(new THREE.SphereGeometry(0.17, 24, 18), mat(0x5fa662, { roughness: 0.8 })), -0.82, 3.7, 0.31).scale.set(1, 1.25, 1); for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, cv = new THREE.CatmullRomCurve3([[0.05, 0.2], [0.165, 0.08], [0.17, -0.06], [0.1, -0.18]].map(([d, y]) => new THREE.Vector3(-0.82 + Math.cos(a) * d, 3.7 + y, 0.31 + Math.sin(a) * d))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 10, 0.014, 5), mat(0x8fd685)), 0, 0, 0); } A(sph(0.05, 0xff8fab), -0.8, 3.93, 0.33); let x = -0.42; [[0.13, 0.56, 0xe9758f], [0.1, 0.5, 0xf4eee2], [0.15, 0.6, 0x5fb0d3], [0.11, 0.47, 0xf0bd4e]].forEach(([w, h, c], i) => { const b = A(new THREE.Mesh(new RoundedBoxGeometry(w, h, 0.4, 2, 0.015), mat(c)), x + w / 2 + (i === 3 ? 0.06 : 0), 3.25 + h / 2, 0.32); if (i === 3) b.rotation.z = 0.2; x += w + 0.012; }); A(new THREE.Mesh(lat([[0.001, 0], [0.12, 0], [0.145, 0.03], [0.15, 0.27], [0.13, 0.28], [0.12, 0.05], [0.001, 0.05]]), mat(0xffffff, { roughness: 0.35 })), 0.88, 3.25, 0.33); A(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 8, 20), mat(0xffffff, { roughness: 0.35 })), 1.03, 3.39, 0.33); const fr = A(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.44, 0.04, 2, 0.015), wood(0xa96f42)), 0.5, 3.47, 0.24); fr.rotation.x = -0.14; const pc = A(new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.34), mat(0xffffff, { map: easelTex })), 0.5, 3.47, 0.265); pc.rotation.x = -0.14; g.userData.r = 1.2; g.userData.wall = true; },
  tv(A, g) { const W = 0xc98b5a, W2 = 0xa96f42; A(wbox(2.3, 0.14, 1.05, W, 0.05), 0, 0.98, 0); A(wbox(2.2, 0.62, 0.95, W2, 0.05), 0, 0.62, 0); for (const sx of [-0.55, 0.55]) { A(wbox(1.02, 0.5, 0.05, W, 0.025), sx, 0.62, 0.48); A(sph(0.035, 0xe9c46a, { metalness: 0.6, roughness: 0.35 }), sx * 0.32, 0.62, 0.52); } for (const [x, z] of [[-0.95, -0.35], [0.95, -0.35], [-0.95, 0.35], [0.95, 0.35]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.32, 14), wood(W2)), x, 0.16, z);
    const bd = 0xe07a5f; A(new THREE.Mesh(new RoundedBoxGeometry(1.95, 1.34, 0.72, 6, 0.2), mat(bd, { roughness: 0.45 })), 0, 1.8, 0.05); A(new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.95, 0.5, 5, 0.2), mat(0x3d3546)), 0, 1.78, -0.35); A(new THREE.Mesh(new RoundedBoxGeometry(1.78, 1.16, 0.08, 5, 0.12), mat(0xf6ead7, { roughness: 0.5 })), 0, 1.8, 0.4); A(new THREE.Mesh(new RoundedBoxGeometry(1.3, 0.98, 0.06, 5, 0.13), mat(0x2c2735, { roughness: 0.3 })), -0.18, 1.8, 0.43); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.82), new THREE.MeshBasicMaterial({ map: tvTex })); sc.position.set(-0.18, 1.8, 0.468); g.add(sc); g.userData.screen = sc;
    for (const [y, r2] of [[2.12, 0.085], [1.88, 0.085]]) { const k = A(new THREE.Mesh(new THREE.CylinderGeometry(r2, r2 * 1.08, 0.08, 24), mat(0x3d3546, { roughness: 0.4 })), 0.67, y, 0.47); k.rotation.x = Math.PI / 2; A(new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.11, 0.02), mat(0xf6ead7)), 0.67, y, 0.52).rotation.z = y > 2 ? 0.6 : -0.4; } for (let i = 0; i < 5; i++) A(new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.022, 0.02, 1, 0.008), mat(0x8c7d6b)), 0.67, 1.64 - i * 0.055, 0.445); for (const x of [-0.6, 0.6]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 12), mat(0x3d3546)), x, 1.1, 0.05); A(sph(0.1, 0x3d3546), 0, 2.48, -0.05).scale.y = 0.5; for (const sx of [-1, 1]) { const a = A(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.85, 8), mat(0xb9c2cf, { metalness: 0.6, roughness: 0.3 })), 0.2 * sx, 2.86, -0.05); a.rotation.z = -0.44 * sx; A(sph(0.032, bd), 0.385 * sx, 3.25, -0.05); } g.userData.r = 1.2; g.userData.spot = new THREE.Vector3(0, 3.4, 0); },
  turntable(A, g) { const W = 0xc98b5a, W2 = 0xa96f42; A(wbox(1.7, 0.1, 1.4, W, 0.04), 0, 1.18, 0); A(wbox(0.1, 0.95, 1.3, W, 0.035), -0.78, 0.68, 0); A(wbox(0.1, 0.95, 1.3, W, 0.035), 0.78, 0.68, 0); A(wbox(1.66, 0.1, 1.34, W, 0.04), 0, 0.25, 0); A(wbox(1.5, 0.9, 0.06, W2, 0.02), 0, 0.68, -0.6); for (const [x, z] of [[-0.68, -0.5], [0.68, -0.5], [-0.68, 0.5], [0.68, 0.5]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 0.22, 12), wood(W2)), x, 0.11, z); const lc = [0xe9758f, 0xf4eee2, 0x5fb0d3, 0xf0bd4e, 0x3d3546, 0x74bf7c, 0xa98be0, 0xf08a4b, 0xf4eee2, 0x5fb0d3, 0xe9758f]; lc.forEach((c, i) => { const b = A(new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.72 - (i % 3) * 0.03, 0.8), mat(c)), -0.62 + i * 0.1, 0.665, 0.12); if (i > 8) b.rotation.z = 0.16; });
    A(new THREE.Mesh(new RoundedBoxGeometry(1.42, 0.2, 1.12, 4, 0.06), mat(0xf4ece0, { roughness: 0.45 })), 0, 1.35, 0); A(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.05, 44), mat(0xb9c2cf, { metalness: 0.6, roughness: 0.3 })), -0.15, 1.47, 0); const rec = new THREE.Group(); rec.position.set(-0.15, 1.505, 0); g.add(rec); const gt = texOnce('vinyl', () => canvasTex(256, 256, (c, w) => { c.fillStyle = '#1c1722'; c.beginPath(); c.arc(128, 128, 128, 0, 7); c.fill(); for (let q = 54; q < 124; q += 3.5) { c.strokeStyle = q % 14 < 4 ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.05)'; c.lineWidth = 1; c.beginPath(); c.arc(128, 128, q, 0, 7); c.stroke(); } const gr = c.createConicGradient(0.6, 128, 128); for (const [t, a] of [[0, 0], [0.08, 0.2], [0.16, 0], [0.5, 0], [0.58, 0.2], [0.66, 0], [1, 0]]) gr.addColorStop(t, `rgba(255,255,255,${a})`); c.fillStyle = gr; c.beginPath(); c.arc(128, 128, 124, 0, 7); c.fill(); c.fillStyle = '#ff6f91'; c.beginPath(); c.arc(128, 128, 46, 0, 7); c.fill(); c.fillStyle = '#ffe3ea'; c.font = '700 22px Fredoka, sans-serif'; c.textAlign = 'center'; c.fillText('doory', 128, 118); c.beginPath(); c.arc(128, 128, 5, 0, 7); c.fill(); })); add(new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.02, 44), mat(0x1c1722, { roughness: 0.35 })), 0, 0, 0, rec); const top = add(new THREE.Mesh(new THREE.CircleGeometry(0.478, 44), mat(0xffffff, { map: gt, roughness: 0.35 })), 0, 0.012, 0, rec); top.rotation.x = -Math.PI / 2; add(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8), mat(0xe8ecf2, { metalness: 0.7, roughness: 0.25 })), 0, 0.03, 0, rec); g.userData.spin = rec;
    const st = mat(0xc9ced8, { metalness: 0.65, roughness: 0.28 }); A(new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.12, 20), st), 0.52, 1.5, -0.34); const cv = new THREE.CatmullRomCurve3([[0.52, 1.58, -0.34], [0.53, 1.6, -0.05], [0.44, 1.585, 0.18], [0.3, 1.555, 0.3]].map((p) => new THREE.Vector3(...p))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 20, 0.018, 8), st), 0, 0, 0); const hd = A(new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.045, 0.13, 2, 0.015), mat(0x3d3546)), 0.27, 1.545, 0.33); hd.rotation.y = -0.85; for (const x of [0.42, 0.56]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.05, 16), mat(0x3d3546)), x, 1.47, 0.44); g.userData.r = 1.0; g.userData.spot = new THREE.Vector3(0, 2.1, 0); },
  fridge(A, g, c0) { const c = c0 ?? 0x9fe0c8, M = mat(c, { roughness: 0.32 }), st = mat(0xe4e8ee, { metalness: 0.7, roughness: 0.25 }); A(new THREE.Mesh(new RoundedBoxGeometry(1.36, 2.4, 1.0, 6, 0.2), M), 0, 1.32, -0.06); A(new THREE.Mesh(new RoundedBoxGeometry(1.34, 1.46, 0.2, 6, 0.09), M), 0, 0.9, 0.5); A(new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.76, 0.2, 6, 0.09), M), 0, 2.07, 0.5); A(new THREE.Mesh(new RoundedBoxGeometry(1.24, 2.2, 0.08, 3, 0.03), mat(0x6a7d78)), 0, 1.33, 0.4); for (const [y, h] of [[1.32, 0.46], [1.86, 0.28]]) { const k = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.032, h, 6, 12), st), 0.5, y, 0.68); for (const q of [-1, 1]) { const b = A(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 8), st), 0.5, y + q * h * 0.42, 0.63); b.rotation.x = Math.PI / 2; } } for (const [x, z] of [[-0.48, 0.3], [0.48, 0.3], [-0.48, -0.4], [0.48, -0.4]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 12), mat(0x4a4f5e)), x, 0.07, z); const pl = A(new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.075, 0.03, 2, 0.02), st), -0.36, 2.28, 0.605);
    const nt = A(new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.32, 0.01), mat(0xfff3b0)), -0.3, 1.3, 0.608); nt.rotation.z = 0.07; for (const y of [1.36, 1.3, 1.24]) A(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.012, 0.005), mat(0xb59f55)), -0.3, y, 0.616).rotation.z = 0.07; const ph = A(new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.01), mat(0xffffff)), 0.08, 1.12, 0.608); ph.rotation.z = -0.1; A(new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.19, 0.005), mat(0x8ec5ff)), 0.083, 1.145, 0.616).rotation.z = -0.1; for (const [x, y, k] of [[-0.3, 1.45, 0xff6b9a], [0.095, 1.25, 0xffd166], [-0.05, 2.0, 0x7ec8e3]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.03, 16), mat(k, { roughness: 0.4 })), x, y, 0.625).rotation.x = Math.PI / 2; g.userData.r = 0.75; },
  guitar(A, g) { const gb = new THREE.Group(); g.add(gb); gb.rotation.x = -0.2; gb.position.set(0, 0.14, 0.1); const outline = (k) => { const s = new THREE.Shape(), R = [[0, -0.02], [0.3, 0.0], [0.53, 0.2], [0.55, 0.5], [0.4, 0.78], [0.33, 0.92], [0.42, 1.12], [0.38, 1.34], [0.18, 1.46], [0, 1.47]], P = [...R, ...R.slice(1, -1).reverse().map(([x, y]) => [-x, y])]; const c = new THREE.CatmullRomCurve3(P.map(([x, y]) => new THREE.Vector3(x * k, (y - 0.72) * k + 0.72, 0)), true); c.getPoints(90).forEach((p, i) => (i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y))); return s; };
    const side = new THREE.Mesh(new THREE.ExtrudeGeometry(outline(1), { depth: 0.2, bevelEnabled: false, curveSegments: 4 }), mat(0x8a4f2a, { roughness: 0.4 })); add(side, 0, 0, -0.1, gb); const face = new THREE.Mesh(new THREE.ShapeGeometry(outline(0.97)), mat(0xe8b877, { roughness: 0.35 })); add(face, 0, 0, 0.104, gb); const dk = mat(0x3b261b, { roughness: 0.5 }); add(new THREE.Mesh(new THREE.RingGeometry(0.15, 0.185, 36), mat(0x9c5b30)), 0, 0.88, 0.107, gb); add(new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), mat(0x241710)), 0, 0.88, 0.108, gb); add(new THREE.Mesh(new RoundedBoxGeometry(0.38, 0.07, 0.05, 2, 0.02), dk), 0, 0.42, 0.12, gb); add(new THREE.Mesh(new RoundedBoxGeometry(0.13, 1.5, 0.07, 2, 0.02), dk), 0, 1.78, 0.11, gb); for (let i = 0; i < 9; i++) add(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.01, 0.01), mat(0xd9d2c0, { metalness: 0.5, roughness: 0.4 })), 0, 2.46 - i * 0.135 + i * i * 0.003, 0.148, gb); const hd = add(new THREE.Mesh(new RoundedBoxGeometry(0.22, 0.38, 0.06, 3, 0.03), mat(0x8a4f2a, { roughness: 0.4 })), 0, 2.7, 0.08, gb); hd.rotation.x = -0.14; for (const sx of [-1, 1]) for (const y of [2.6, 2.7, 2.8]) add(sph(0.03, 0xe8ecf2, { metalness: 0.6, roughness: 0.3 }), 0.135 * sx, y, 0.07, gb); for (let i = 0; i < 6; i++) { const t = add(new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 2.1, 4), mat(0xf1ece0)), -0.04 + i * 0.016, 1.47, 0.158, gb); t.castShadow = false; }
    for (const sx of [-1, 1]) { const l = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.85, 4, 10), mat(0x3d3546)), 0.3 * sx, 0.36, -0.1); l.rotation.set(-0.5, 0, 0.28 * sx); const h = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.26, 4, 10), mat(0x3d3546)), 0.24 * sx, 0.13, 0.22); h.rotation.x = Math.PI / 2; } g.userData.r = 0.6; },
  easel(A, g) { const W = 0xb9824f; for (const sx of [-1, 1]) { const l = A(new THREE.Mesh(new RoundedBoxGeometry(0.085, 2.75, 0.06, 2, 0.02), wood(W)), 0.36 * sx, 1.35, 0); l.rotation.z = 0.15 * sx; } const bl = A(new THREE.Mesh(new RoundedBoxGeometry(0.075, 2.6, 0.06, 2, 0.02), wood(0x9a6a3f)), 0, 1.25, -0.42); bl.rotation.x = 0.3; A(new THREE.Mesh(new RoundedBoxGeometry(1.35, 0.075, 0.24, 2, 0.02), wood(W)), 0, 0.98, 0.1); A(new THREE.Mesh(new RoundedBoxGeometry(0.95, 0.06, 0.05, 2, 0.02), wood(W)), 0, 0.5, 0.0); A(new THREE.Mesh(new RoundedBoxGeometry(1.42, 1.12, 0.07, 2, 0.02), mat(0xf4eee2)), 0, 1.6, 0.09); const art = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.06), mat(0xffffff, { map: easelTex })); art.position.set(0, 1.6, 0.13); art.receiveShadow = true; g.add(art); A(new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.14, 0.1, 2, 0.02), wood(0x9a6a3f)), 0, 2.22, 0.07);
    [[0xe9758f, -0.45], [0x5fb0d3, -0.33], [0xf0bd4e, -0.21]].forEach(([c, x]) => { const t = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.1, 4, 10), mat(c)), x, 1.05, 0.17); t.rotation.set(Math.PI / 2, 0, 0.4); }); const br = A(new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.5, 8), wood(0xd6a06e)), 0.35, 1.04, 0.18); br.rotation.z = Math.PI / 2; A(new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 10), mat(0x3d3546)), 0.64, 1.04, 0.18).rotation.z = -Math.PI / 2; g.userData.r = 0.7; },
  cushion(A, g, c0) { const c = c0 ?? 0xffd1dc, lt = new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.45).getHex(), b = A(puff(1.35, 0.6, 1.2, c, 0.62), 0, 0.31, 0); for (const sx of [-1, 1]) { const e = A(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 24), cloth(c)), 0.36 * sx, 0.71, -0.16); e.rotation.z = -0.32 * sx; e.scale.z = 0.55; const e2 = A(new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.18, 20), mat(0xff9fb6)), 0.355 * sx, 0.7, -0.095); e2.rotation.z = -0.32 * sx; e2.scale.z = 0.4; const y = A(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 8, 18, Math.PI), mat(0x3d2f3a)), 0.24 * sx, 0.4, 0.6); y.rotation.x = -0.25; A(sph(0.07, 0xff9fb6), 0.42 * sx, 0.3, 0.56).scale.set(1, 0.55, 0.35); for (const q of [-1, 1]) { const w = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.16, 3, 6), mat(0x3d2f3a)), 0.55 * sx, 0.34 + q * 0.04, 0.53); w.rotation.set(0, 0.8 * sx, Math.PI / 2 + q * 0.12 * sx); w.castShadow = false; } } A(sph(0.04, 0xe8788f), 0, 0.37, 0.6).scale.set(1.3, 0.8, 0.7); const t = new THREE.CatmullRomCurve3([[0.3, 0.3, -0.52], [0.62, 0.36, -0.68], [0.84, 0.52, -0.5], [0.78, 0.68, -0.34]].map((p) => new THREE.Vector3(...p))); A(new THREE.Mesh(new THREE.TubeGeometry(t, 20, 0.07, 12), cloth(c)), 0, 0, 0); A(sph(0.075, lt), 0.78, 0.68, -0.34); g.userData.r = 0.65; },
  cake(A, g) { A(new THREE.Mesh(lat([[0.001, 0], [0.3, 0.0], [0.26, 0.04], [0.1, 0.08], [0.09, 0.22], [0.3, 0.27], [0.72, 0.28], [0.76, 0.32], [0.74, 0.335], [0.001, 0.32]]), mat(0xffffff, { roughness: 0.3 })), 0, 0, 0); A(new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.54, 0.44, 52), mat(0xfff3df, { roughness: 0.75 })), 0, 0.55, 0); for (const y of [0.5, 0.62]) { const r2 = A(new THREE.Mesh(new THREE.TorusGeometry(0.538, 0.016, 8, 52), mat(y < 0.6 ? 0xf6a5b8 : 0xe9c08c)), 0, y, 0); r2.rotation.x = Math.PI / 2; } A(new THREE.Mesh(lat([[0.001, 0.72], [0.53, 0.72], [0.565, 0.76], [0.55, 0.81], [0.47, 0.835], [0.001, 0.84]]), mat(0xff9db4, { roughness: 0.4 })), 0, 0, 0); for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, h = 0.07 + ((i * 7) % 5) * 0.032; A(new THREE.Mesh(new THREE.CapsuleGeometry(0.042, h, 5, 10), mat(0xff9db4, { roughness: 0.4 })), Math.cos(a) * 0.535, 0.745 - h / 2, Math.sin(a) * 0.535); } for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, x = Math.cos(a) * 0.37, z = Math.sin(a) * 0.37; A(new THREE.Mesh(lat([[0.001, 0], [0.1, 0], [0.105, 0.03], [0.06, 0.07], [0.001, 0.12]]), mat(0xffffff, { roughness: 0.6 })), x, 0.835, z); const st = A(sph(0.068, 0xe23b4e, { roughness: 0.35 }), x, 0.965, z); st.scale.y = 1.15; A(new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.035, 6), mat(0x5b9a4b)), x, 1.05, z); } A(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.3, 16), mat(0x8ec5ff)), 0, 0.99, 0); for (const y of [0.92, 1.0, 1.08]) { const t = A(new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 6, 18), mat(0xffffff)), 0, y, 0); t.rotation.set(Math.PI / 2, 0.3, 0); } const fl = A(sph(0.045, 0xffd166, { emissive: 0xffb000, emissiveIntensity: 1 }), 0, 1.22, 0); fl.scale.set(1, 1.7, 1); g.userData.blink = [fl]; g.userData.r = 0.6; },
  hangplant(A, g) { const W = 0xc98b5a; A(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.07, 36), wood(W)), 0, 0.035, 0); const cv = new THREE.CatmullRomCurve3([[0, 0.05, 0], [0, 1.8, 0], [0.02, 3.0, 0], [0.25, 3.55, 0], [0.62, 3.66, 0], [0.86, 3.5, 0]].map((p) => new THREE.Vector3(...p))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 40, 0.042, 12), wood(W)), 0, 0, 0); const hx = 0.86; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, c2 = new THREE.LineCurve3(new THREE.Vector3(hx, 3.48, 0), new THREE.Vector3(hx + Math.cos(a) * 0.3, 2.86, Math.sin(a) * 0.3)); A(new THREE.Mesh(new THREE.TubeGeometry(c2, 1, 0.009, 5), mat(0xf4eee2)), 0, 0, 0); } A(new THREE.Mesh(lat([[0.001, 2.45], [0.14, 2.46], [0.27, 2.56], [0.33, 2.74], [0.32, 2.88], [0.29, 2.88], [0.28, 2.8], [0.001, 2.8]]), mat(0xffffff, { roughness: 0.5 })), hx, 0, 0); const gm = [0x4f9d58, 0x7cc576, 0x3f8a4c].map((c) => mat(c, { roughness: 0.6, side: THREE.DoubleSide })); let sd = 5; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2, L = 0.45 + rn() * 0.8, p = [[0.1, 2.84], [0.31, 2.97], [0.42, 2.8], [0.4, 2.8 - L * 0.5], [0.38 + rn() * 0.06, 2.8 - L]].map(([d, y]) => new THREE.Vector3(hx + Math.cos(a) * d, y, Math.sin(a) * d)), c2 = new THREE.CatmullRomCurve3(p); A(new THREE.Mesh(new THREE.TubeGeometry(c2, 14, 0.011, 5), mat(0x4f8a45)), 0, 0, 0); const n = 5 + Math.round(L * 6); for (let k = 1; k <= n; k++) { const q = c2.getPoint(k / n), l = A(new THREE.Mesh(leafGeo(), gm[(i + k) % 3]), q.x, q.y, q.z); l.scale.setScalar(0.17 + rn() * 0.06); l.rotation.set(1.9 + rn() * 0.6, 0, 0, 'YXZ'); l.rotation.y = -a + Math.PI / 2 + (k % 2 ? 0.9 : -0.9); l.castShadow = k % 2 === 0; } } g.userData.r = 0.6; },
  bed(A, g, c) { const W = 0xc98b5a, W2 = 0xb5784a; A(wbox(3.1, 0.42, 4.05, W, 0.09), 0, 0.5, 0); for (const [x, z] of [[-1.35, -1.8], [1.35, -1.8], [-1.35, 1.8], [1.35, 1.8]]) A(new THREE.Mesh(lat([[0.001, 0.32], [0.13, 0.32], [0.12, 0.2], [0.085, 0.02], [0.001, 0]]), wood(W2)), x, 0, z);
    A(wbox(3.3, 1.5, 0.2, W2, 0.1), 0, 1.2, -2.05); for (const x of [-0.98, 0, 0.98]) A(puff(0.98, 1.02, 0.2, 0xf3ddc4, 0.3), x, 1.42, -1.93); A(wbox(3.44, 0.13, 0.32, W, 0.06), 0, 1.97, -2.05); A(wbox(3.2, 0.62, 0.16, W2, 0.07), 0, 0.62, 2.02);
    A(puff(2.9, 0.62, 3.82, 0xffffff, 0.2), 0, 0.98, -0.02); const q = A(quilt(2.78, 2.36, 0.34, c ?? 0x8ec5ff), 0, 1.385, 0.62); const fold = A(puff(2.98, 0.2, 0.52, new THREE.Color(c ?? 0x8ec5ff).lerp(new THREE.Color(0xffffff), 0.62).getHex(), 0.36), 0, 1.4, -0.56);
    const p1 = A(pillow(1.24, 0.46, 0.86, 0xfffaf0), -0.68, 1.46, -1.36); p1.rotation.x = 0.26; const p2 = A(pillow(1.24, 0.46, 0.86, 0xfffaf0), 0.68, 1.46, -1.36); p2.rotation.x = 0.26; const p3 = A(pillow(0.8, 0.34, 0.74, 0xff8fab), 0.5, 1.72, -1.05); p3.rotation.set(0.95, 0.12, 0.1); g.userData.r = 2.1; },
  sofa(A, g, c0) { const c = c0 ?? 0xffb3c6, dk = new THREE.Color(c).multiplyScalar(0.93).getHex(); A(puff(3.3, 0.5, 1.55, dk, 0.22), 0, 0.5, 0); for (const x of [-0.68, 0.68]) { A(puff(1.38, 0.46, 1.32, c, 0.3), x, 0.86, 0.1); const b = A(puff(1.36, 0.98, 0.46, c, 0.34), x, 1.38, -0.5); b.rotation.x = -0.12; } A(puff(3.2, 1.15, 0.36, dk, 0.24), 0, 1.05, -0.7);
    for (const s2 of [-1, 1]) { A(puff(0.46, 0.92, 1.56, c, 0.3), 1.56 * s2, 0.82, 0); const rl = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.235, 1.12, 10, 26), cloth(c)), 1.56 * s2, 1.24, 0.02); rl.rotation.x = Math.PI / 2; } const p = A(pillow(0.86, 0.34, 0.8, 0xfff6e0), -0.95, 1.36, -0.1); p.rotation.set(1.18, 0.25, 0); const p2 = A(pillow(0.74, 0.3, 0.7, 0x9fc9e8), 0.98, 1.32, -0.06); p2.rotation.set(1.2, -0.3, 0.1);
    for (const x of [-1.35, 1.35]) for (const z of [-0.52, 0.52]) A(new THREE.Mesh(lat([[0.001, 0.28], [0.1, 0.28], [0.06, 0.02], [0.001, 0]]), wood(0xa9673c)), x, 0, z); g.userData.r = 1.7; },
  plant(A, g) { pot(A, 0xdd7f52); const gm = [0x4f9d58, 0x63b368, 0x3f8a4c].map((c) => mat(c, { roughness: 0.55, side: THREE.DoubleSide })); let k = 0; for (const [n, tilt, sc, y] of [[7, 1.02, 0.95, 0.74], [6, 0.68, 1.22, 0.78], [5, 0.34, 1.42, 0.8], [2, 0.08, 1.5, 0.8]]) for (let i = 0; i < n; i++) { const h = new THREE.Group(); h.position.set(0, y, 0); h.rotation.y = i / n * Math.PI * 2 + tilt * 2.4; g.add(h); const l = add(new THREE.Mesh(leafGeo(), gm[k++ % 3]), 0, 0, 0.05, h); l.rotation.x = tilt * (0.92 + (i % 3) * 0.08); l.scale.set(sc * 1.12, sc * (0.95 + (i % 2) * 0.1), sc); } g.userData.r = 0.5; },
  chair(A, g, c0) { const c = c0 ?? 0x7ec8e3, dk = new THREE.Color(c).multiplyScalar(0.88).getHex(); A(puff(1.22, 0.26, 1.16, c, 0.34), 0, 1.24, 0.02); A(new THREE.Mesh(new RoundedBoxGeometry(1.06, 0.09, 1.0, 3, 0.04), mat(dk)), 0, 1.1, 0.02); const b = A(puff(1.12, 1.02, 0.24, c, 0.4), 0, 2.05, -0.56); b.rotation.x = -0.1; const st = mat(0xb9c2cf, { metalness: 0.55, roughness: 0.32 }); const sp = A(new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.95, 0.06, 3, 0.028), st), 0, 1.5, -0.66); sp.rotation.x = -0.08; A(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 20), st), 0, 0.68, 0); A(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.36, 20), mat(0x4a4f5e)), 0, 0.42, 0);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3, h = new THREE.Group(); h.rotation.y = a; g.add(h); const lg = add(new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.075, 0.58, 3, 0.03), st), 0, 0.21, 0.3, h); lg.rotation.x = 0.09; const w = add(new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.09, 18), mat(0x3a3f4d)), 0, 0.085, 0.56, h); w.rotation.z = Math.PI / 2; } g.userData.r = 0.7; },
  desk(A, g) { const W = 0xd6a06e, W2 = 0xb57a4c; A(wbox(3.7, 0.15, 1.7, W, 0.055), 0, 2.03, 0); for (const [x, z] of [[-1.65, -0.65], [-1.65, 0.65]]) { const l = A(new THREE.Mesh(lat([[0.001, 1.96], [0.1, 1.95], [0.095, 1.7], [0.06, 0.03], [0.001, 0]]), wood(W2)), x, 0, z); } A(wbox(1.05, 1.82, 1.45, W2, 0.05), 1.2, 1.02, 0); for (const [y, h] of [[1.68, 0.42], [1.2, 0.42], [0.55, 0.78]]) { A(wbox(0.93, h, 0.06, W, 0.03), 1.2, y, 0.74); A(new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.2, 4, 10), mat(0xe9c46a, { metalness: 0.6, roughness: 0.35 })), 1.2, y + h * 0.18, 0.79).rotation.z = Math.PI / 2; }
    const pc = 0xece6d8; A(new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.16, 0.5, 5, 0.11), mat(pc, { roughness: 0.55 })), -0.45, 2.92, 0.1); A(new THREE.Mesh(new RoundedBoxGeometry(1.2, 0.92, 0.62, 5, 0.2), mat(0xe0d9c9, { roughness: 0.6 })), -0.45, 2.9, -0.28); A(new THREE.Mesh(new RoundedBoxGeometry(1.26, 0.9, 0.06, 4, 0.06), mat(0x4b4a57, { roughness: 0.5 })), -0.45, 2.97, 0.34); const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.77), new THREE.MeshBasicMaterial({ map: screenTex })); sc.position.set(-0.45, 2.97, 0.376); g.add(sc); A(sph(0.022, 0x6fd08c, { emissive: 0x57d07e, emissiveIntensity: 1.2 }), 0.18, 2.43, 0.352); A(new THREE.Mesh(new RoundedBoxGeometry(0.86, 0.15, 0.6, 4, 0.06), mat(pc)), -0.45, 2.2, 0.0);
    const kb = A(new THREE.Mesh(new RoundedBoxGeometry(1.24, 0.07, 0.42, 3, 0.03), mat(0xf4efe4)), -0.5, 2.15, 0.6); kb.rotation.x = 0.06; const km = mat(0xffffff, { roughness: 0.5 }), kg = new RoundedBoxGeometry(0.078, 0.035, 0.075, 1, 0.012), ks = new THREE.InstancedMesh(kg, km, 48), M = new THREE.Matrix4(); let n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) ks.setMatrixAt(n++, M.makeTranslation(-1.0 + x * 0.092 + (y % 2) * 0.01, 2.2 - y * 0.004, 0.47 + y * 0.09)); g.add(ks); const ms = A(new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), mat(0xf4efe4)), 0.36, 2.13, 0.62); ms.scale.set(0.75, 0.5, 1.15);
    A(new THREE.Mesh(lat([[0.001, 0], [0.13, 0], [0.15, 0.03], [0.155, 0.33], [0.135, 0.34], [0.125, 0.06], [0.001, 0.06]]), mat(0xff8fab, { roughness: 0.45 })), 1.35, 2.105, 0.2); const hd = A(new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 22), mat(0xff8fab, { roughness: 0.45 })), 1.51, 2.28, 0.2); [[0xffd166, 0.12], [0x7ec8e3, -0.1], [0xffffff, 0.02]].forEach(([c, a], i) => { const p = A(new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.46, 8), mat(c)), 1.33 + i * 0.03, 2.42, 0.18 + i * 0.02); p.rotation.set(a, 0, -a * 1.4); }); const bk = [[0x7dd3a8, 0.0], [0xffd166, 0.13], [0xc7a0ff, -0.08]]; bk.forEach(([c, a], i) => { const b = A(new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.11, 0.46, 2, 0.02), mat(c)), 1.0, 2.165 + i * 0.115, -0.45); b.rotation.y = a; }); g.userData.r = 1.9; g.userData.spot = new THREE.Vector3(-0.45, 3.85, 0); },
  shelf(A, g) { const W = 0xc98b5a, W2 = 0xa96f42; A(wbox(1.5, 3.55, 0.08, W2, 0.03), 0, 1.85, -0.45); for (const sx of [-0.74, 0.74]) A(wbox(0.1, 3.7, 1.0, W, 0.035), sx, 1.85, 0); A(wbox(1.72, 0.12, 1.1, W, 0.045), 0, 3.72, 0.01); A(wbox(1.5, 0.26, 0.96, W2, 0.03), 0, 0.15, 0); const bc = [0xe9758f, 0x5fb0d3, 0xf0bd4e, 0x74bf7c, 0xa98be0, 0xf08a4b, 0xf4eee2]; let sd = 11; const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let q = 0; q < 3; q++) { const y0 = 0.28 + q * 1.13; if (q) A(wbox(1.4, 0.08, 0.92, W, 0.025), 0, y0 - 0.04, 0.02); let x = -0.66; const stop = q === 1 ? 0.16 : 0.6; while (x < stop) { const w = 0.1 + rn() * 0.09, h = 0.62 + rn() * 0.26, d = 0.56 + rn() * 0.12, c = bc[Math.floor(rn() * bc.length)], lean = x + w > stop - 0.05 && q !== 0 ? -0.14 : 0; const b = A(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.018), mat(c, { roughness: 0.75 })), x + w / 2 + (lean ? 0.05 : 0), y0 + h / 2, 0.1); b.rotation.z = lean; if (rn() < 0.6) { const st = A(new THREE.Mesh(new THREE.BoxGeometry(w * 1.02, 0.035, d * 1.005), mat(0xfff3d6)), b.position.x, y0 + h * 0.76, 0.1); st.rotation.z = lean; st.castShadow = false; } x += w + 0.012; } if (q === 1) { A(new THREE.Mesh(lat([[0.001, 0], [0.13, 0], [0.19, 0.12], [0.17, 0.26], [0.07, 0.36], [0.085, 0.42], [0.001, 0.4]]), mat(0x9fc9e8, { roughness: 0.35 })), 0.42, y0, 0.12); for (const [a, h, c] of [[0.2, 0.42, 0xff9fb6], [-0.25, 0.36, 0xffd166], [0.02, 0.5, 0xffffff]]) { const st = A(new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, h, 6), mat(0x5b9a5b)), 0.42 - a * 0.35, y0 + 0.4 + h * 0.28, 0.12); st.rotation.z = a; A(sph(0.062, c), 0.42 - a * 0.75, y0 + 0.4 + h * 0.66, 0.12); } } }
    g.userData.r = 0.9; g.userData.spot = new THREE.Vector3(0, 4.2, 0); },
  lamp(A, g) { const W = 0xc98b5a; for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.y = i / 3 * Math.PI * 2 + 0.5; g.add(h); const l = add(new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 2.86, 14), wood(W)), 0, 1.38, 0.27, h); l.rotation.x = -0.17; } A(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 20), mat(0x8a5a34)), 0, 2.76, 0); const sh = A(new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.62, 0.78, 44, 1, true), mat(0xfff1c9, { emissive: 0xffe2a0, emissiveIntensity: 0.25, side: THREE.DoubleSide, map: weave() })), 0, 3.2, 0); for (const [y, r2] of [[3.59, 0.42], [2.81, 0.62]]) { const t = A(new THREE.Mesh(new THREE.TorusGeometry(r2, 0.018, 8, 44), mat(0xd9b27c)), 0, y, 0); t.rotation.x = Math.PI / 2; } A(sph(0.13, 0xfff7df, { emissive: 0xffe9b8, emissiveIntensity: 0.9 }), 0, 3.12, 0).castShadow = false; const l = new THREE.PointLight(0xffd59a, 4, 7, 1.6); l.position.set(0, 2.9, 0); g.add(l); g.userData.lamp = { light: l, shade: sh }; g.userData.r = 0.5; },
  beanbag(A, g, c0) { const c = c0 ?? 0xffd166; const G = once('bean', () => { const prof = [[0.001, 0.02], [0.7, 0.03], [0.98, 0.16], [1.06, 0.36], [1.0, 0.58], [0.82, 0.8], [0.58, 1.02], [0.36, 1.2], [0.17, 1.32], [0.001, 1.36]], q = lat(prof), p = q.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(x, z), t = Math.min(1, y / 1.36); const seam = 1 - 0.035 * Math.pow(Math.abs(Math.cos(a * 3)), 14) * (1 - t * 0.5); x *= seam; z *= seam; const seat = Math.exp(-(x * x * 1.6 + (z - 0.42) * (z - 0.42) * 2.4)) * Math.min(1, y * 1.6); y -= 0.34 * seat; z -= 0.34 * Math.pow(t, 1.6); y += 0.012 * Math.sin(a * 7 + y * 9); p.setXYZ(i, x, y, z); } q.computeVertexNormals(); return q; }); A(new THREE.Mesh(G, cloth(c)), 0, 0, 0); const h = A(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.028, 8, 18, Math.PI), cloth(new THREE.Color(c).multiplyScalar(0.8).getHex())), 0, 1.32, -0.35); h.rotation.x = -0.35; g.userData.r = 1.0; },
  rug(A, g, c0) { const c = c0 ?? 0xffb3c6, li = new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.55), t = canvasTex(512, 512, (k, w) => { const m = w / 2, ring = (r2, f) => { k.fillStyle = f; k.beginPath(); k.arc(m, m, r2, 0, 7); k.fill(); }, C = '#' + new THREE.Color(c).getHexString(), L = '#' + li.getHexString(); ring(256, C); ring(214, L); ring(200, C); ring(176, L); k.fillStyle = C; for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; k.beginPath(); k.arc(m + Math.cos(a) * 235, m + Math.sin(a) * 235, 7, 0, 7); k.fillStyle = L; k.fill(); } for (let i = 0; i < 12; i++) { k.save(); k.translate(m, m); k.rotate(i / 12 * Math.PI * 2); k.fillStyle = C; k.beginPath(); k.ellipse(0, -96, 17, 44, 0, 0, 7); k.fill(); k.restore(); } ring(38, C); ring(22, L); k.globalAlpha = 0.06; k.strokeStyle = '#000'; k.lineWidth = 1.5; for (let r2 = 8; r2 < 256; r2 += 6) { k.beginPath(); k.arc(m, m, r2, 0, 7); k.stroke(); } k.globalAlpha = 1; }); const top = A(new THREE.Mesh(new THREE.CircleGeometry(2.3, 72), mat(0xffffff, { map: t, roughness: 1 })), 0, 0.062, 0); top.rotation.x = -Math.PI / 2; top.scale.y = 0.8; const ed = A(new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.34, 0.055, 72, 1, true), mat(c, { roughness: 1 })), 0, 0.034, 0); ed.scale.z = 0.8; const fr = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.018, 0.13, 3, 6), mat(li.getHex(), { roughness: 1 }), 90), o = new THREE.Object3D(); for (let i = 0; i < 90; i++) { const a = i / 90 * Math.PI * 2; o.position.set(Math.cos(a) * 2.39, 0.024, Math.sin(a) * 2.39 * 0.807); o.rotation.set(Math.PI / 2, 0, -Math.atan2(Math.cos(a), Math.sin(a) * 0.8) , 'YXZ'); o.rotation.set(0, 0, 0); o.lookAt(o.position.x * 2, 0.024, o.position.z * 2); o.rotateX(Math.PI / 2); o.updateMatrix(); fr.setMatrixAt(i, o.matrix); } g.add(fr); fr.receiveShadow = true; top.castShadow = ed.castShadow = false; g.userData.r = 2.0; g.userData.flat = true; },
  cat(A, g, c0) { const c = c0 ?? 0xf4a259, fur = mat(c, { roughness: 0.92 }), lt = mat(new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.72).getHex(), { roughness: 0.92 }), dk = mat(new THREE.Color(c).multiplyScalar(0.72).getHex(), { roughness: 0.92 }), ink = mat(0x2b2028, { roughness: 0.2 }); const S = (r2, m, x, y, z, a = 1, b = 1, d = 1) => { const q = A(new THREE.Mesh(new THREE.SphereGeometry(r2, 30, 22), m), x, y, z); q.scale.set(a, b, d); return q; };
    S(0.44, fur, 0, 0.4, -0.08, 0.92, 0.86, 1.22); S(0.33, fur, 0, 0.36, -0.36, 1.18, 0.98, 0.95); S(0.27, lt, 0, 0.42, 0.24, 0.8, 1.0, 0.72); for (const sx of [-1, 1]) { const fl = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.26, 6, 16), fur), 0.17 * sx, 0.25, 0.34); fl.rotation.x = -0.14; S(0.11, lt, 0.17 * sx, 0.08, 0.41, 0.98, 0.72, 1.3); S(0.12, fur, 0.33 * sx, 0.1, -0.18, 0.95, 0.75, 1.45); } S(0.385, fur, 0, 0.86, 0.32, 1.08, 0.94, 0.95); S(0.13, lt, -0.07, 0.78, 0.64, 1, 0.8, 0.75); S(0.13, lt, 0.07, 0.78, 0.64, 1, 0.8, 0.75); S(0.036, mat(0xe8788f), 0, 0.845, 0.738, 1.25, 0.8, 0.8); for (const sx of [-1, 1]) { const e = A(new THREE.Mesh(new THREE.ConeGeometry(0.135, 0.26, 24), fur), 0.225 * sx, 1.2, 0.28); e.rotation.z = -0.24 * sx; e.scale.z = 0.62; const e2 = A(new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 20), mat(0xf7b3bd)), 0.222 * sx, 1.185, 0.335); e2.rotation.z = -0.24 * sx; e2.scale.z = 0.5; const ey = S(0.058, ink, 0.155 * sx, 0.91, 0.632, 0.85, 1.15, 0.55); const hl = A(new THREE.Mesh(new THREE.SphereGeometry(0.017, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0.155 * sx + 0.015, 0.94, 0.662); for (const k of [-1, 1]) { const w = A(new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 5), mat(0xffffff)), 0.27 * sx, 0.79 + k * 0.025, 0.63); w.rotation.z = Math.PI / 2 + k * 0.14 * sx; w.castShadow = false; } } for (const k of [-0.1, 0, 0.1]) { const st = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.1, 4, 8), dk), k, 1.17 - Math.abs(k) * 0.35, 0.47); st.rotation.x = -0.75; }
    const cv = new THREE.CatmullRomCurve3([[0.12, 0.3, -0.62], [0.42, 0.16, -0.66], [0.62, 0.2, -0.32], [0.6, 0.42, -0.04], [0.5, 0.6, 0.02]].map((p) => new THREE.Vector3(...p))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 28, 0.072, 12), fur), 0, 0, 0); S(0.078, lt, 0.5, 0.61, 0.02); g.userData.r = 0.6; },
};
function build(type, color, item) {
  const g = new THREE.Group();
  const A = (m, x, y, z) => add(m, x, y, z, g);
  if (REMODEL[type]) { REMODEL[type](A, g, color); return bake(g); }
  switch (type) {
    case 'bed': A(rbox(3.0, 0.9, 4.0, 0xc98b5a, 0.12), 0, 0.45, 0); A(rbox(3.2, 1.9, 0.3, 0xb5784a, 0.12), 0, 0.95, -2.05); A(rbox(2.85, 0.45, 3.8, 0xffffff, 0.2), 0, 1.12, 0.05); A(rbox(2.95, 0.22, 2.5, color ?? 0x8ec5ff, 0.12), 0, 1.4, 0.72); A(rbox(1.5, 0.35, 0.9, 0xfff6e0, 0.17), 0, 1.5, -1.3); const c = A(rbox(0.7, 0.7, 0.2, 0xff8fab, 0.15), 0.85, 1.65, -1.25); c.rotation.z = 0.3; g.userData.r = 2.1; break;
    case 'desk': { A(rbox(3.6, 0.2, 1.6, 0xd39a68, 0.06), 0, 2.0, 0); for (const [x, z] of [[-1.65, -0.6], [1.65, -0.6], [-1.65, 0.6], [1.65, 0.6]]) A(rbox(0.16, 1.9, 0.16, 0xb57a4c, 0.05), x, 0.95, z); A(rbox(1.2, 1.0, 1.1, 0xb57a4c, 0.08), 1.1, 1.4, 0); A(rbox(1.6, 1.25, 1.2, 0xebe5d6, 0.18), -0.3, 2.75, -0.1); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.9), new THREE.MeshBasicMaterial({ map: screenTex })); s.position.set(-0.3, 2.78, 0.51); g.add(s); A(rbox(1.3, 0.08, 0.45, 0xf5f0e4, 0.03), -0.3, 2.15, 0.55); A(rbox(0.35, 0.5, 0.35, 0xff8fab, 0.1), 1.25, 2.35, -0.2); g.userData.r = 1.9; g.userData.spot = new THREE.Vector3(-0.3, 3.7, 0); break; }
    case 'chair': A(rbox(1.2, 0.2, 1.2, color ?? 0x7ec8e3, 0.08), 0, 1.25, 0); A(rbox(1.2, 1.2, 0.18, color ?? 0x7ec8e3, 0.08), 0, 1.9, -0.55); A(cyl(0.08, 0.08, 1.15, 0x9aa6b8), 0, 0.6, 0); A(cyl(0.55, 0.55, 0.08, 0x9aa6b8), 0, 0.05, 0); g.userData.r = 0.7; break;
    case 'shelf': { A(rbox(1.5, 3.6, 0.1, 0xb5784a, 0.04), 0, 1.8, -0.45); for (const sx of [-0.7, 0.7]) A(rbox(0.1, 3.6, 1.0, 0xc98b5a, 0.04), sx, 1.8, 0); A(rbox(1.5, 0.12, 1.0, 0xc98b5a, 0.04), 0, 3.6, 0); A(rbox(1.5, 0.12, 1.0, 0xc98b5a, 0.04), 0, 0.06, 0); const bc = [0xff8fab, 0x7ec8e3, 0xffd166, 0x8fd685, 0xc7a0ff, 0xff9a52]; for (let r = 0; r < 3; r++) { A(rbox(1.3, 0.06, 0.85, 0xe8c49b, 0.02), 0, 0.5 + r * 1.1, 0.06); for (let b = 0; b < 5; b++) A(rbox(0.18, 0.7 - (b % 2) * 0.12, 0.6, bc[(b + r * 2) % 6], 0.03), -0.45 + b * 0.22, 0.88 + r * 1.1 - (b % 2) * 0.06, 0.12); } g.userData.r = 0.9; g.userData.spot = new THREE.Vector3(0, 4.1, 0); break; }
    case 'turntable': { A(rbox(1.6, 1.2, 1.4, 0xffffff, 0.1), 0, 0.6, 0); A(rbox(1.4, 0.22, 1.2, 0x2b2340, 0.08), 0, 1.32, 0); const rec = A(cyl(0.48, 0.48, 0.04, 0x161220), -0.1, 1.45, 0); A(cyl(0.15, 0.15, 0.05, 0xff6f91), -0.1, 1.47, 0); const arm = A(rbox(0.06, 0.06, 0.7, 0xc9ced8, 0.02), 0.45, 1.5, -0.05); arm.rotation.y = 0.5; g.userData.spin = rec; g.userData.r = 1.0; g.userData.spot = new THREE.Vector3(0, 2.1, 0); break; }
    case 'rug': { const a = A(cyl(2.3, 2.3, 0.05, color ?? 0xffb3c6, 64), 0, 0.03, 0); a.scale.set(1, 1, 0.8); const b = A(cyl(1.7, 1.7, 0.06, 0xffffff, 64, { transparent: true, opacity: 0.45 }), 0, 0.035, 0); b.scale.set(1, 1, 0.8); a.castShadow = b.castShadow = false; g.userData.r = 2.0; g.userData.flat = true; break; }
    case 'plant': { A(cyl(0.45, 0.35, 0.8, 0xe98a5b), 0, 0.4, 0); const leaf = (x, y, z, s, c) => { const l = A(sph(0.5, c, { roughness: 0.6 }), x, y, z); l.scale.set(0.6 * s, 1.2 * s, 0.6 * s); }; leaf(0, 1.6, 0, 1, 0x7cc576); leaf(-0.35, 1.3, 0.15, 0.85, 0x5fb35a); leaf(0.35, 1.35, -0.1, 0.85, 0x8fd685); leaf(0.05, 1.25, 0.4, 0.7, 0x5fb35a); g.userData.r = 0.5; break; }
    case 'lamp': { A(cyl(0.4, 0.45, 0.1, 0xffffff), 0, 0.05, 0); A(cyl(0.05, 0.05, 3.0, 0xffffff), 0, 1.55, 0); const sh = A(cyl(0.35, 0.6, 0.7, 0xfff1c9, 32, { emissive: 0xffe2a0, emissiveIntensity: 0.25 }), 0, 3.2, 0); const l = new THREE.PointLight(0xffd59a, 4, 7, 1.6); l.position.set(0, 2.9, 0); g.add(l); g.userData.lamp = { light: l, shade: sh }; g.userData.r = 0.5; break; }
    case 'sofa': { const c = color ?? 0xffb3c6; A(rbox(3.2, 0.7, 1.5, c, 0.3), 0, 0.55, 0); A(rbox(3.2, 1.2, 0.45, c, 0.22), 0, 1.25, -0.6); A(rbox(0.5, 0.95, 1.5, c, 0.25), -1.55, 0.95, 0); A(rbox(0.5, 0.95, 1.5, c, 0.25), 1.55, 0.95, 0); A(rbox(0.8, 0.6, 0.25, 0xfff6e0, 0.12), -0.7, 1.15, -0.25); for (const x of [-1.3, 1.3]) A(cyl(0.08, 0.06, 0.25, 0xb57a4c), x, 0.12, 0.5); g.userData.r = 1.7; break; }
    case 'tv': { A(rbox(2.2, 1.0, 1.0, 0xc98b5a, 0.1), 0, 0.5, 0); A(rbox(1.8, 1.4, 1.1, 0x5a4d6b, 0.25), 0, 1.7, -0.05); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), new THREE.MeshBasicMaterial({ map: tvTex })); s.position.set(0, 1.72, 0.51); g.add(s); g.userData.screen = s; for (const sx of [-1, 1]) { const a = A(cyl(0.025, 0.025, 0.9, 0x2b2340), 0.25 * sx, 2.75, -0.1); a.rotation.z = -0.4 * sx; } g.userData.r = 1.2; g.userData.spot = new THREE.Vector3(0, 3.2, 0); break; }
    case 'beanbag': { const b = A(sph(0.95, color ?? 0xffd166, { roughness: 0.9 }), 0, 0.62, 0); b.scale.set(1, 0.65, 1); const t = A(sph(0.6, color ?? 0xffd166, { roughness: 0.9 }), 0, 1.0, -0.35); t.scale.set(1.1, 0.8, 0.7); g.userData.r = 1.0; break; }
    case 'xtree': { A(cyl(0.3, 0.36, 0.45, 0xc0392b), 0, 0.22, 0); A(cyl(0.09, 0.09, 0.5, 0x8b5a2b), 0, 0.6, 0);
      [[1.15, 1.2, 0.95], [0.9, 1.0, 1.75], [0.62, 0.85, 2.45]].forEach(([r, h, y]) => A(new THREE.Mesh(new THREE.ConeGeometry(r, h, 18), mat(0x2e8b57, { roughness: 0.8 })), 0, y, 0));
      const star = A(new THREE.Mesh(new THREE.OctahedronGeometry(0.2), mat(0xffd166, { emissive: 0xffc94d, emissiveIntensity: 0.8 })), 0, 3.0, 0); star.scale.set(1, 1.2, 0.45);
      const bulbs = []; const cols = [0xff6b6b, 0xffd166, 0x7ec8e3, 0xffffff, 0xc7a0ff];
      for (let i = 0; i < 22; i++) { const y = 0.95 + (i / 22) * 1.8, rr = 1.05 - (y - 0.95) * 0.48, a = i * 2.4; const b = A(sph(0.07, cols[i % 5], { emissive: cols[i % 5], emissiveIntensity: 0.9 }), Math.cos(a) * rr, y, Math.sin(a) * rr); b.castShadow = false; bulbs.push(b); }
      g.userData.blink = bulbs; g.userData.r = 1.2; break; }
    case 'fireplace': { A(rbox(2.2, 1.9, 0.8, 0xb5563c, 0.05), 0, 0.95, 0); for (let y = 0.25; y < 1.9; y += 0.32) A(rbox(2.22, 0.03, 0.82, 0xe6d3c2, 0.01), 0, y, 0); A(rbox(2.5, 0.16, 0.95, 0xf3ece2, 0.04), 0, 1.98, 0);
      A(rbox(1.2, 0.9, 0.1, 0x2a1a16, 0.04), 0, 0.6, 0.38); A(rbox(1.0, 0.12, 0.3, 0x6b4428, 0.04), 0, 0.22, 0.35); const fl = mat(0xffa53a, { emissive: 0xff7a1a, emissiveIntensity: 1.4, roughness: 0.4 });
      g.userData.flames = []; for (const [x, h] of [[-0.22, 0.42], [0, 0.58], [0.22, 0.38]]) { const geo = new THREE.ConeGeometry(0.13, h, 12); geo.translate(0, h / 2, 0); const f = new THREE.Mesh(geo, fl); f.position.set(x, 0.28, 0.4); f.userData.ph = Math.random() * 6; g.add(f); g.userData.flames.push(f); }
      A(rbox(0.25, 0.32, 0.18, 0xd9473b, 0.05), -0.75, 2.22, 0.1); A(rbox(0.25, 0.32, 0.18, 0x3b8fd9, 0.05), 0.75, 2.22, 0.1); { const fl2 = new THREE.PointLight(0xff8a3c, 2, 6, 1.8); fl2.position.set(0, 0.7, 0.9); g.add(fl2); g.userData.lamp = { light: fl2, shade: g.userData.flames[0], fire: true }; }
      g.userData.r = 1.3; break; }
    case 'cocoa': { A(cyl(0.75, 0.75, 0.1, 0xc99a6b, 32), 0, 0.85, 0); A(cyl(0.08, 0.12, 0.8, 0x8b5e3c, 12), 0, 0.42, 0); A(cyl(0.4, 0.45, 0.06, 0x8b5e3c, 24), 0, 0.03, 0);
      for (const [x, z, c] of [[-0.28, 0.1, 0xffffff], [0.28, -0.12, 0xff8fab]]) { A(cyl(0.13, 0.11, 0.24, c, 16), x, 1.02, z); A(cyl(0.11, 0.11, 0.02, 0x6b3b22, 16), x, 1.14, z); A(sph(0.05, 0xffffff), x, 1.17, z); }
      A(rbox(0.3, 0.06, 0.2, 0xf6d36b, 0.02), 0.05, 0.93, 0.35); g.userData.r = 0.85; break; }
    case 'snowman': { A(sph(0.62, 0xffffff, { roughness: 0.9 }), 0, 0.6, 0); A(sph(0.44, 0xffffff, { roughness: 0.9 }), 0, 1.45, 0);
      const nose = A(new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.35, 10), mat(0xff8c3a)), 0, 1.45, 0.5); nose.rotation.x = Math.PI / 2;
      for (const sx of [-1, 1]) A(sph(0.05, 0x2b2340), 0.15 * sx, 1.58, 0.38);
      A(cyl(0.3, 0.3, 0.06, 0x2b2340), 0, 1.86, 0); A(cyl(0.2, 0.2, 0.36, 0x2b2340), 0, 2.06, 0);
      const sc = A(new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.07, 8, 24), mat(0xe0457a)), 0, 1.15, 0); sc.rotation.x = Math.PI / 2; g.userData.r = 0.7; break; }
    case 'pouch': { const c = color ?? 0xe0384f; const b = A(sph(0.42, c), 0, 0.42, 0); b.scale.set(1, 0.95, 1); const nk = A(cyl(0.16, 0.26, 0.22, c, 20), 0, 0.85, 0);
      A(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20), mat(0xffd166)), 0, 0.8, 0).rotation.x = Math.PI / 2; for (const sx of [-1, 1]) { const t = A(cyl(0.025, 0.025, 0.3, 0xffd166, 8), 0.1 * sx, 0.68, 0.17); t.rotation.z = 0.5 * sx; A(sph(0.05, 0xffd166), 0.17 * sx, 0.55, 0.18); }
      const tex = canvasTex(128, 128, (gg, w, h) => { gg.fillStyle = '#ffd166'; gg.beginPath(); gg.arc(w / 2, h / 2, 54, 0, 7); gg.fill(); gg.fillStyle = '#b01e35'; gg.font = '800 66px sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('福', w / 2, h / 2 + 4); });
      const fp = A(new THREE.Mesh(new THREE.CircleGeometry(0.17, 24), new THREE.MeshStandardMaterial({ map: tex, transparent: true })), 0, 0.45, 0.41); g.userData.r = 0.55; break; }
    case 'tteokguk': { A(rbox(1.5, 0.1, 1.0, 0x8b3a2a, 0.04), 0, 0.5, 0); for (const [x, z] of [[-0.6, -0.38], [0.6, -0.38], [-0.6, 0.38], [0.6, 0.38]]) A(rbox(0.1, 0.45, 0.1, 0x6b2a1e, 0.02), x, 0.23, z);
      A(cyl(0.3, 0.2, 0.2, 0xffffff, 24), -0.25, 0.65, 0); A(cyl(0.27, 0.27, 0.02, 0xf3ead8, 24), -0.25, 0.74, 0); for (let i = 0; i < 6; i++) { const e = A(cyl(0.06, 0.06, 0.02, 0xffffff, 10), -0.25 + Math.cos(i) * 0.14, 0.76, Math.sin(i) * 0.14); e.scale.set(1.4, 1, 0.8); }
      A(rbox(0.12, 0.02, 0.05, 0xffd166, 0.01), -0.2, 0.77, 0.05); A(rbox(0.1, 0.02, 0.04, 0x7cc576, 0.01), -0.32, 0.77, -0.05);
      A(cyl(0.16, 0.12, 0.12, 0xffffff, 20), 0.35, 0.61, -0.15); A(cyl(0.14, 0.14, 0.02, 0xd9534f, 20), 0.35, 0.67, -0.15); A(rbox(0.04, 0.02, 0.6, 0x3b2a24, 0.01), 0.45, 0.57, 0.25).rotation.y = 0.15; A(rbox(0.04, 0.02, 0.6, 0x3b2a24, 0.01), 0.52, 0.57, 0.25).rotation.y = 0.15;
      g.userData.r = 0.95; break; }
    case 'sunrise': { for (const [w, h, x, y] of [[2.06, 0.13, 0, 4.14], [2.06, 0.13, 0, 2.86], [0.13, 1.4, -0.965, 3.5], [0.13, 1.4, 0.965, 3.5]]) A(wbox(w, h, 0.12, 0x8b5e3c, 0.03), x, y, 0.08); A(rbox(1.9, 1.3, 0.05, 0xf6ead7, 0.01), 0, 3.5, 0.06); const tex = canvasTex(320, 220, (gg, w, h) => { const sk = gg.createLinearGradient(0, 0, 0, h); sk.addColorStop(0, '#3d2a6b'); sk.addColorStop(0.55, '#ff8a5c'); sk.addColorStop(1, '#ffd166'); gg.fillStyle = sk; gg.fillRect(0, 0, w, h);
        gg.fillStyle = '#ff5d3a'; gg.beginPath(); gg.arc(w / 2, h * 0.72, 46, Math.PI, 0); gg.fill(); gg.fillStyle = '#2a4f7a'; gg.fillRect(0, h * 0.72, w, h); gg.strokeStyle = 'rgba(255,209,102,.8)'; gg.lineWidth = 3; for (let i = 0; i < 4; i++) { gg.beginPath(); gg.moveTo(w / 2 - 50 + i * 8, h * 0.78 + i * 10); gg.lineTo(w / 2 + 50 - i * 8, h * 0.78 + i * 10); gg.stroke(); }
        gg.fillStyle = '#fff'; gg.font = '700 22px sans-serif'; gg.textAlign = 'center'; gg.fillText('새해 복 많이 받으세요', w / 2, 30); });
      const pl = A(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })), 0, 3.5, 0.105); g.userData.r = 1.1; g.userData.wall = true; break; }
    case 'gift': { const c = color ?? 0xff6b6b; A(rbox(0.9, 0.7, 0.9, c, 0.06), 0, 0.35, 0); A(rbox(0.96, 0.16, 0.96, c, 0.05), 0, 0.76, 0);
      A(rbox(0.16, 0.74, 0.92, 0xffd166, 0.02), 0, 0.37, 0); A(rbox(0.92, 0.74, 0.16, 0xffd166, 0.02), 0, 0.37, 0);
      for (const sx of [-1, 1]) { const b = A(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.05, 8, 16), mat(0xffd166)), 0.12 * sx, 0.95, 0); b.rotation.y = Math.PI / 2; b.rotation.x = 0.6 * sx; }
      A(rbox(0.6, 0.45, 0.6, 0x7ec8e3, 0.05), 0.8, 0.23, 0.4); A(rbox(0.1, 0.47, 0.62, 0xffffff, 0.02), 0.8, 0.24, 0.4); g.userData.r = 0.8; break; }
    case 'guitar': { const gb = new THREE.Group(); g.add(gb); gb.position.set(0, 0, 0); gb.rotation.x = -0.25;
      const bd = add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 28), mat(0xd39a68)), 0, 0.6, 0, gb); bd.rotation.x = Math.PI / 2; bd.scale.set(1, 1, 1.3);
      const bd2 = add(new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.2, 28), mat(0xd39a68)), 0, 1.15, 0, gb); bd2.rotation.x = Math.PI / 2;
      const hole = add(new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), mat(0x2b2340)), 0, 0.85, 0.11, gb); hole.castShadow = false;
      add(rbox(0.12, 1.2, 0.08, 0x6b4a2f, 0.02), 0, 1.85, 0.03, gb); add(rbox(0.2, 0.3, 0.08, 0x3b2a24, 0.03), 0, 2.55, 0.03, gb);
      g.userData.r = 0.6; break; }
    case 'fishbowl': { A(new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.09, 40), wood(0xc98b5a)), 0, 0.85, 0); for (let i = 0; i < 3; i++) { const h = new THREE.Group(); h.rotation.y = i / 3 * Math.PI * 2 + 0.5; g.add(h); const l = add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 0.84, 12), wood(0xa96f42)), 0, 0.41, 0.33, h); l.rotation.x = -0.14; } A(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.2, 0.09, 30), mat(0xe8d3a8, { roughness: 1 })), 0, 1.0, 0); for (const [x, z, k] of [[0.12, 0.1, 0xff8fab], [-0.1, 0.12, 0x7ec8e3], [0.02, -0.14, 0xffffff]]) A(sph(0.045, k), x, 1.06, z).scale.y = 0.7; for (const x of [-0.14, -0.06]) { const w = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.34, 4, 8), mat(0x5fb35a)), x, 1.24, -0.08); w.rotation.z = (x + 0.1) * 5; } A(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 10, 40), mat(0xe4f5ff, { roughness: 0.1, transparent: true, opacity: 0.85 })), 0, 1.86, 0).rotation.x = Math.PI / 2; const glass = A(new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 24, 0, Math.PI * 2, 0.58, Math.PI - 0.58), mat(0xbfe6ff, { transparent: true, opacity: 0.3, roughness: 0.05 })), 0, 1.4, 0); glass.castShadow = false;
      const water = A(sph(0.5, 0x7ec8e3, { transparent: true, opacity: 0.45 }), 0, 1.32, 0); water.scale.y = 0.8; water.castShadow = false;
      const fish = new THREE.Group(); fish.position.set(0, 1.35, 0); g.add(fish); fishy(fish, 0xff8c3a, 0.27, 1);
      g.userData.swim = fish; g.userData.r = 0.6; break; }
    case 'easel': { for (const sx of [-1, 1]) { const l = A(rbox(0.08, 2.4, 0.08, 0xb5784a, 0.02), 0.45 * sx, 1.15, 0); l.rotation.z = -0.12 * sx; }
      const bl = A(rbox(0.08, 2.2, 0.08, 0xb5784a, 0.02), 0, 1.05, -0.45); bl.rotation.x = 0.3;
      A(rbox(1.3, 1.0, 0.06, 0xffffff, 0.02), 0, 1.6, 0.06); const art = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), mat(0xffffff, { map: easelTex })); art.position.set(0, 1.6, 0.1); g.add(art);
      A(rbox(1.2, 0.06, 0.2, 0xb5784a, 0.02), 0, 1.08, 0.08); g.userData.r = 0.7; break; }
    case 'discoball': { A(cyl(0.35, 0.45, 0.1, 0x2b2340), 0, 0.05, 0); A(cyl(0.04, 0.04, 2.6, 0xc9ced8, 12, { metalness: 0.8, roughness: 0.2 }), 0, 1.35, 0); const ball = A(new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), mat(0xe8eef8, { metalness: 0.9, roughness: 0.15, flatShading: true })), 0, 3.0, 0); const l = new THREE.PointLight(0xff7ad9, 3, 6, 1.6); l.position.set(0, 3.0, 0.8); g.add(l); g.userData.spin = ball; g.userData.r = 0.6; break; }
    case 'sleigh': { const red = 0xd62839, gold = { metalness: 0.7, roughness: 0.3 }; A(rbox(2.2, 0.8, 1.2, red, 0.25), 0, 0.85, 0); A(rbox(0.5, 1.2, 1.2, red, 0.2), -0.95, 1.15, 0); for (const sz of [-0.55, 0.55]) { const r = A(new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 8, 30, Math.PI * 0.9), mat(0xffd166, gold)), 0, 1.0, sz); r.rotation.z = Math.PI; r.scale.y = 0.45; } A(rbox(1.3, 0.5, 0.9, 0x5fb35a, 0.1), 0.25, 1.45, 0); A(rbox(0.6, 0.06, 0.95, 0xffd166, 0.02), 0.25, 1.45, 0); A(rbox(0.06, 0.52, 0.95, 0xffd166, 0.02), 0.25, 1.45, 0); g.userData.r = 1.3; break; }
    case 'trophy': { A(rbox(1.0, 1.1, 1.0, 0x2b2340, 0.06), 0, 0.55, 0); const gold = { metalness: 0.85, roughness: 0.25 }; A(cyl(0.3, 0.38, 0.15, 0xffc83a, 24, gold), 0, 1.18, 0); A(cyl(0.07, 0.1, 0.45, 0xffc83a, 16, gold), 0, 1.45, 0); const cup = A(cyl(0.48, 0.2, 0.7, 0xffc83a, 28, gold), 0, 2.0, 0); for (const sx of [-1, 1]) { const h = A(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.05, 8, 20), mat(0xffc83a, gold)), 0.52 * sx, 2.05, 0); } A(sph(0.09, 0xff6b9a), 0, 2.0, 0.45); g.userData.r = 0.7; break; }
    case 'rainbow': { const cols = [0xff6b6b, 0xffa94d, 0xffd43b, 0x69db7c, 0x4dabf7, 0x9775fa]; cols.forEach((c, i) => { const r = 1.9 - i * 0.16; const a = A(new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 10, 40, Math.PI), mat(c, { roughness: 0.6 })), 0, 0.05, 0); }); for (const sx of [-1, 1]) { const cl = A(sph(0.38, 0xffffff, { roughness: 0.9 }), 1.55 * sx, 0.3, 0); cl.scale.set(1.3, 0.8, 0.9); } g.userData.r = 1.6; break; }
    case 'neon': { const tex = canvasTex(512, 200, (gg, w, h) => { gg.clearRect(0, 0, w, h); gg.font = '700 120px Fredoka, sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.shadowColor = '#ff4fa3'; gg.shadowBlur = 28; gg.strokeStyle = '#ffd1ec'; gg.lineWidth = 6; gg.strokeText('doory', w / 2, h / 2); gg.fillStyle = '#ff6fb8'; gg.fillText('doory', w / 2, h / 2); }); A(new THREE.Mesh(new RoundedBoxGeometry(2.8, 1.2, 0.05, 4, 0.025), mat(0x2a2233, { roughness: 0.25 })), 0, 4.3, 0.045); { const R = [[-1.28, -0.48], [1.28, -0.48], [1.28, 0.48], [-1.28, 0.48]].map(([x, y]) => new THREE.Vector3(x, 4.3 + y, 0.12)); const rc = new THREE.CatmullRomCurve3(R.flatMap((p, i) => { const q = R[(i + 1) % 4]; return [0.06, 0.35, 0.65, 0.94].map((t) => p.clone().lerp(q, t)); }), true); const t = A(new THREE.Mesh(new THREE.TubeGeometry(rc, 120, 0.022, 8, true), mat(0xffc2e2, { emissive: 0xff4fa3, emissiveIntensity: 1.3 })), 0, 0, 0); t.castShadow = false; } for (const x of [-1.2, 1.2]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 12), mat(0xc9ced8, { metalness: 0.7, roughness: 0.25 })), x, 4.82, 0.07).rotation.x = Math.PI / 2; const pl = A(new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.0), new THREE.MeshBasicMaterial({ map: tex, transparent: true })), 0, 4.3, 0.1); pl.castShadow = false; const l = new THREE.PointLight(0xff5fb0, 6, 5, 1.8); l.position.set(0, 4.3, 0.8); g.add(l); g.userData.r = 1.4; g.userData.wall = true; break; }
    case 'arcade': { A(rbox(1.3, 2.6, 1.1, 0x3d2a6b, 0.08), 0, 1.3, 0); const scr = A(new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.75), mat(0x7cf0ff, { emissive: 0x2fd0ff, emissiveIntensity: 0.9 })), 0, 1.95, 0.56); scr.rotation.x = -0.15; A(rbox(1.2, 0.12, 0.5, 0x2b2340, 0.04), 0, 1.38, 0.62); A(cyl(0.03, 0.03, 0.22, 0x222222), -0.25, 1.52, 0.66); A(sph(0.07, 0xff3b5c), -0.25, 1.66, 0.66); for (const [x, c] of [[0.15, 0xffd166], [0.35, 0x7cc576]]) A(cyl(0.06, 0.06, 0.05, c), x, 1.46, 0.64); A(rbox(1.3, 0.3, 0.1, 0xff6b9a, 0.04), 0, 2.45, 0.52); g.userData.blink = [scr]; g.userData.r = 0.8; break; }
    case 'piano': { A(rbox(2.4, 2.2, 0.8, 0x2b1d16, 0.06), 0, 1.1, -0.1); A(rbox(2.4, 0.16, 0.6, 0x2b1d16, 0.04), 0, 1.2, 0.5); A(rbox(2.2, 0.06, 0.45, 0xffffff, 0.02), 0, 1.31, 0.55); for (let i = 0; i < 15; i++) if (i % 7 !== 2 && i % 7 !== 6) A(rbox(0.06, 0.06, 0.25, 0x111111, 0.01), -1.02 + i * 0.146 + 0.073, 1.36, 0.47); A(rbox(1.0, 0.5, 0.5, 0x5a3a2a, 0.05), 0, 0.55, 1.3); g.userData.r = 1.3; g.userData.spot = new THREE.Vector3(0, 2.6, 0); break; }
    case 'aquarium': { A(wbox(2.9, 0.12, 1.08, 0xc98b5a, 0.04), 0, 0.86, 0); A(wbox(2.8, 0.62, 0.98, 0xa96f42, 0.04), 0, 0.5, 0); for (const x of [-0.92, 0, 0.92]) { A(wbox(0.86, 0.5, 0.05, 0xc98b5a, 0.025), x, 0.5, 0.49); A(sph(0.032, 0xe9c46a, { metalness: 0.6, roughness: 0.35 }), x + 0.3, 0.55, 0.53); } for (const [x, z] of [[-1.25, -0.36], [1.25, -0.36], [-1.25, 0.36], [1.25, 0.36]]) A(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.035, 0.2, 12), wood(0xa96f42)), x, 0.1, z); A(rbox(2.6, 0.13, 0.82, 0xe8d3a8, 0.04), 0, 0.99, 0); A(rbox(2.74, 0.09, 0.94, 0x3d3546, 0.03), 0, 2.42, 0); for (const [x, y, k, q] of [[-0.95, 1.12, 0x8c8494, 0.2], [-0.75, 1.08, 0xa8a0b0, 0.13], [0.3, 1.09, 0x8c8494, 0.14]]) { const t = A(sph(q, k, { roughness: 0.95 }), x, y, 0.1); t.scale.set(1.3, 0.8, 1); } for (const [x, h] of [[-0.35, 0.5], [-0.27, 0.72], [-0.18, 0.42], [1.0, 0.62], [1.09, 0.84], [1.16, 0.5]]) { const cv = new THREE.CatmullRomCurve3([0, 0.33, 0.66, 1].map((t) => new THREE.Vector3(x + Math.sin(t * 5 + x * 9) * 0.045, 1.03 + t * h, -0.12))); A(new THREE.Mesh(new THREE.TubeGeometry(cv, 14, 0.028, 6), mat(h > 0.6 ? 0x5fb35a : 0x8fd685)), 0, 0, 0); } const gl = A(rbox(2.7, 1.5, 0.9, 0xbfe6ff, 0.05, { transparent: true, opacity: 0.28, roughness: 0.05 }), 0, 1.65, 0); gl.castShadow = false; const wt = A(rbox(2.6, 1.3, 0.8, 0x4fb3e8, 0.04, { transparent: true, opacity: 0.35 }), 0, 1.6, 0); wt.castShadow = false; const fl = []; for (let i = 0; i < 3; i++) { const f = new THREE.Group(); f.position.set(0, 1.35 + i * 0.3, 0); f.userData.baseY = 1.35 + i * 0.3; g.add(f); const c = [0xff8c3a, 0xffd166, 0xff6b9a][i]; fishy(f, c, 0.8 - i * 0.2, 0.95); f.scale.set(1, 1, 0.35); fl.push(f); } g.userData.swimMany = fl; g.userData.r = 1.4; break; }
    case 'pframe': { const c = color ?? 0xfff7ef; A(rbox(1.5, 1.5, 0.08, c, 0.03), 0, 3.5, 0.06); const pm = new THREE.MeshStandardMaterial({ map: placeholderTex, roughness: 0.7 }); const pl = A(new THREE.Mesh(new THREE.PlaneGeometry(1.26, 1.26), pm), 0, 3.5, 0.105); pl.castShadow = false;
      if (item && okPhoto(item.src)) texLoader.load(item.src, (t) => { t.colorSpace = THREE.SRGBColorSpace; pm.map = t; pm.needsUpdate = true; }); g.userData.r = 0.75; g.userData.wall = true; break; }
    case 'poster': { const c = color ?? 0xff8fab; for (const [w, h, x, y] of [[1.86, 0.09, 0, 4.77], [1.86, 0.09, 0, 2.43], [0.09, 2.42, -0.885, 3.6], [0.09, 2.42, 0.885, 3.6]]) A(wbox(w, h, 0.1, 0xc98b5a, 0.02), x, y, 0.07); A(rbox(1.74, 2.3, 0.04, 0xffffff, 0.01), 0, 3.6, 0.06); const tex = canvasTex(256, 340, (gg, w, h) => { const col = '#' + c.toString(16).padStart(6, '0'); gg.fillStyle = '#fff8ef'; gg.fillRect(0, 0, w, h); gg.fillStyle = col; gg.beginPath(); gg.arc(w / 2, h * 0.42, 74, 0, 7); gg.fill(); gg.fillStyle = 'rgba(255,255,255,.55)'; gg.fillRect(0, h * 0.42, w, 6); gg.fillStyle = '#3b3355'; gg.font = '700 34px Fredoka, sans-serif'; gg.textAlign = 'center'; gg.fillText('doory', w / 2, h * 0.86); }); const pl = A(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8 })), 0, 3.6, 0.105); pl.castShadow = false; g.userData.r = 0.9; g.userData.wall = true; break; }
    case 'wallshelf': { A(rbox(2.4, 0.12, 0.6, 0xc98b5a, 0.03), 0, 3.2, 0.3); for (const sx of [-0.9, 0.9]) A(rbox(0.08, 0.35, 0.4, 0xb5784a, 0.02), sx, 3.0, 0.2); A(cyl(0.15, 0.12, 0.3, 0xe98a5b), -0.7, 3.42, 0.3); const lf = A(sph(0.22, 0x7cc576), -0.7, 3.7, 0.3); lf.scale.set(1, 1.2, 1); A(rbox(0.18, 0.5, 0.35, 0xff8fab, 0.03), 0.1, 3.51, 0.3); A(rbox(0.18, 0.44, 0.35, 0x7ec8e3, 0.03), 0.3, 3.48, 0.3); A(cyl(0.16, 0.16, 0.22, 0xffffff), 0.8, 3.37, 0.3); g.userData.r = 1.2; g.userData.wall = true; break; }
    case 'garland': { const cols = [color ?? 0xff8fab, 0xffd166, 0x7ec8e3, 0x7cc576, 0xc7a0ff]; const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector3(-1.8 + 3.6 * t, 5.0 - Math.sin(t * Math.PI) * 0.5, 0.12)); } const curve = new THREE.CatmullRomCurve3(pts); A(new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.02, 6), mat(0xffffff)), 0, 0, 0); for (let i = 1; i < 10; i++) { const p0 = curve.getPoint(i / 10); const f = A(new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.42, 3), mat(cols[i % cols.length], { side: THREE.DoubleSide })), p0.x, p0.y - 0.22, p0.z + 0.02); f.rotation.x = Math.PI; f.rotation.y = Math.PI / 6; } g.userData.r = 1.9; g.userData.wall = true; break; }
    case 'cake100': { A(cyl(0.75, 0.8, 0.5, 0xffffff, 32), 0, 0.25, 0); A(cyl(0.62, 0.62, 0.45, 0xffb3c8, 32), 0, 0.72, 0); A(cyl(0.46, 0.46, 0.4, 0xfff1a8, 32), 0, 1.14, 0);
      for (let i = 0; i < 12; i++) { const a2 = (i / 12) * Math.PI * 2; A(sph(0.07, i % 2 ? 0xff6b9a : 0x7ec8e3), Math.cos(a2) * 0.62, 0.96, Math.sin(a2) * 0.62); }
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const cx = cv.getContext('2d'); cx.fillStyle = '#ff5c8a'; cx.font = 'bold 96px Fredoka, Jua, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText('100', 128, 68);
      const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), new THREE.MeshBasicMaterial({ map: tx, transparent: true, side: THREE.DoubleSide })); pl.position.set(0, 1.75, 0); g.add(pl);
      for (const x of [-0.18, 0, 0.18]) { A(cyl(0.035, 0.035, 0.3, 0xffffff, 8), x, 1.5, 0.15); A(sph(0.05, 0xffb703), x, 1.7, 0.15); }
      g.userData.r = 1.0; break; }
    case 'fridge': { const c = color ?? 0x9fe0c8; A(rbox(1.3, 2.4, 1.1, c, 0.18), 0, 1.2, 0); A(rbox(1.24, 0.03, 0.02, 0xffffff, 0.01), 0, 1.6, 0.56); for (const y of [1.0, 2.0]) A(rbox(0.07, 0.4, 0.08, 0xffffff, 0.03), 0.48, y, 0.6); A(sph(0.07, 0xff6b9a), -0.3, 2.1, 0.57); A(sph(0.06, 0xffd166), -0.12, 1.95, 0.57); g.userData.r = 0.75; break; }
    case 'cushion': { const c = color ?? 0xffd1dc; const b = A(sph(0.62, c, { roughness: 0.95 }), 0, 0.3, 0); b.scale.set(1, 0.45, 1); for (const sx of [-1, 1]) { const e = A(new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 12), mat(c, { roughness: 0.95 })), 0.32 * sx, 0.56, -0.3); e.rotation.z = -0.3 * sx; } for (const sx of [-1, 1]) A(sph(0.045, 0x2b2340), 0.16 * sx, 0.5, 0.48); A(sph(0.035, 0xff8fab), 0, 0.45, 0.55); g.userData.r = 0.65; break; }
    case 'hangplant': { A(cyl(0.05, 0.05, 3.6, 0xd39a68), 0, 1.8, 0); A(cyl(0.4, 0.45, 0.06, 0xd39a68), 0, 0.03, 0); A(rbox(1.0, 0.06, 0.06, 0xd39a68, 0.02), 0.45, 3.55, 0); A(cyl(0.008, 0.008, 0.7, 0xffffff), 0.85, 3.2, 0); const pot = A(sph(0.32, 0xffffff), 0.85, 2.75, 0); pot.scale.set(1, 0.8, 1); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const v = A(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.6 + (i % 3) * 0.25, 4, 8), mat(i % 2 ? 0x5fb35a : 0x8fd685)), 0.85 + Math.cos(a) * 0.26, 2.45 - (i % 3) * 0.12, Math.sin(a) * 0.26); v.rotation.z = Math.cos(a) * 0.3; } g.userData.r = 0.6; break; }
    case 'starrug': { const shp = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 0.95 : 2.0; i ? shp.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : shp.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } const m = A(new THREE.Mesh(new THREE.ExtrudeGeometry(shp, { depth: 0.05, bevelEnabled: false }), mat(color ?? 0xffd166, { roughness: 0.95 })), 0, 0.06, 0); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.receiveShadow = true; g.userData.r = 1.6; g.userData.flat = true; break; }
    case 'cake': { A(cyl(0.6, 0.6, 0.08, 0xffffff), 0, 0.04, 0); A(cyl(0.48, 0.48, 0.42, 0xfff0d9), 0, 0.29, 0); A(cyl(0.5, 0.5, 0.08, 0xff8fab), 0, 0.5, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; A(sph(0.07, 0xd62839), Math.cos(a) * 0.34, 0.6, Math.sin(a) * 0.34); } A(cyl(0.035, 0.035, 0.3, 0x8ec5ff), 0, 0.7, 0); const fl = A(sph(0.06, 0xffd166, { emissive: 0xffb000, emissiveIntensity: 1 }), 0, 0.89, 0); fl.scale.set(1, 1.6, 1); g.userData.blink = [fl]; g.userData.r = 0.6; break; }
    case 'cat': { const c = color ?? 0xf4a259; const b = A(sph(0.42, c), 0, 0.38, 0); b.scale.set(1, 0.85, 1.3); A(sph(0.34, c), 0, 0.78, 0.42); for (const sx of [-1, 1]) { const e = A(new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.22, 12), mat(c)), 0.17 * sx, 1.08, 0.4); e.rotation.z = -0.2 * sx; A(sph(0.04, 0x2b2340), 0.12 * sx, 0.82, 0.73); } const tail = A(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 8, 20, Math.PI), mat(c)), 0, 0.5, -0.55); tail.rotation.y = Math.PI / 2; g.userData.r = 0.6; break; }
  }
  return g;
}
const easelTex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#fff6e0'; g.fillRect(0, 0, w, h); const c = ['#ff8fab', '#7ec8e3', '#ffd166', '#7dd3a8']; for (let i = 0; i < 9; i++) { g.fillStyle = c[i % 4]; g.globalAlpha = 0.8; g.beginPath(); g.arc(30 + (i * 53) % 210, 40 + (i * 37) % 120, 18 + (i % 3) * 10, 0, 7); g.fill(); } g.globalAlpha = 1; });
const screenTex = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#7ec8e3'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '700 46px Fredoka, sans-serif'; g.textAlign = 'center'; g.fillText('doory', w / 2, 92); g.fillStyle = '#ff8fab'; g.beginPath(); g.arc(w / 2 - 12, 128, 12, 0, 7); g.arc(w / 2 + 12, 128, 12, 0, 7); g.fill(); g.beginPath(); g.moveTo(w / 2 - 24, 132); g.lineTo(w / 2 + 24, 132); g.lineTo(w / 2, 158); g.fill(); });
const tvTex = canvasTex(256, 192, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb38a'); gr.addColorStop(1, '#7a5cff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(w / 2, h * 0.62, 34, 0, 7); g.fill(); g.fillStyle = '#3b2a5a'; g.fillRect(0, h * 0.72, w, h); });

// =============== minimi ===============
const HATS = { none: '없음', beanie: '비니', cap: '야구모자', ribbon: '리본', crown: '왕관', santa: '산타 모자', trapper: '귀달이 털모자', catears: '고양이 귀', headphone: '헤드폰' };
const TAG_PICKS = ['게임', '음악', '사진', '식물', '고양이', '강아지', '커피', '운동', '여행', '개발', '그림', '독서', '요리', '영화'];
const CARDS = { basic: '기본', peach: '복숭아', mint: '민트', lav: '라벤더', sky: '하늘', night: '밤하늘', film: '필름' };
const cardOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && CARDS[w.card] ? w.card : 'basic'; };
const LIGHTS = { warm: ['따뜻한', 0xffd59a], pink: ['핑크', 0xff8fc8], blue: ['파랑', 0x8ab8ff], green: ['초록', 0x8ff0b0], purple: ['보라', 0xc29bff] };
const lightOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && LIGHTS[w.light] ? w.light : 'warm'; };
const PETS = { none: '없음', cat: '고양이', dog: '강아지', bunny: '토끼' };
const voiceOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && typeof w.voice === 'string' && w.voice ? w.voice : ''; };
const petNameOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && typeof w.petName === 'string' ? w.petName.slice(0, 8) : ''; };
const petOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && PETS[w.pet] ? w.pet : 'none'; };
const TOPS = { tee: '반팔티', hood: '후드티', shirt: '셔츠', dress: '원피스', coat: '코트', padding: '패딩', hanbok: '한복' };
const SHOES = { none: '맨발', sneaker: '운동화', boots: '부츠', slipper: '슬리퍼' };
const GLASSES = { none: '없음', round: '동그란 안경', sun: '선글라스', star: '별 안경' };
const capOf = (r) => { const c = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_cap') : null; return c && typeof c.text === 'string' ? c.text.slice(0, 30) : ''; };
function setCaption(text) { const items = state.me.items.filter((d) => d.type !== '_cap'); const t = String(text || '').trim().slice(0, 30); if (t) items.push({ type: '_cap', x: 0, z: 0, r: 0, text: t }); state.me.items = items; selected = -1; }
function askCaption() { openSheet('사진에 한 줄', '오늘의 한 장 아래에 붙일 말이에요. 놀러 온 사람에게 보여요.', `<form id="capForm" class="noteForm"><label for="capIn">한 줄 (30자)</label><div class="row"><input id="capIn" maxlength="30" value="${esc(capOf(state.me))}" placeholder="예: 오늘 노을 미쳤다" autocomplete="off"><button class="btn primary" type="submit">붙이기</button></div></form>`); $('capForm').addEventListener('submit', (e) => { e.preventDefault(); setCaption($('capIn').value); sheet.classList.remove('open'); save(); rebuild(); toast('사진에 한 줄을 붙였어요'); }); }
const wearOf = (r) => { const w = (r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null) || {}; return { hat: HATS[w.hat] ? w.hat : 'none', glasses: GLASSES[w.glasses] ? w.glasses : 'none', top: TOPS[w.top] ? w.top : 'tee', shoes: SHOES[w.shoes] ? w.shoes : 'sneaker', size: SIZES[w.size] ? w.size : 'm', eyes: EYES[w.eyes] ? w.eyes : 'dot', mouth: MOUTHS[w.mouth] ? w.mouth : 'smile', hairStyle: HSTYLES[w.hairStyle] ? w.hairStyle : 'bowl' }; };
const LOOK_KEYS = ['hat', 'glasses', 'top', 'shoes', 'eyes', 'mouth', 'hairStyle'];
const HSTYLES = { bowl: '바가지', short: '짧은 머리', long: '긴 머리', pony: '포니테일', bun: '똥머리', twin: '양갈래 만두' };
const MOUTHS = { smile: '방긋', open: '활짝', cat: '고양이 입', tongue: '메롱', o: '오!' };
const SNACKS = { tea: ['☕', '차 한 잔', 0xb5651d], coffee: ['☕', '커피 한 잔', 0x4b2e1e], cocoa: ['🍫', '코코아', 0x7b4a2a], cookie: ['🍪', '쿠키', null], tteok: ['🍡', '떡', null] };
const snackOf = (r) => { const k = wearRaw(r).snack; return SNACKS[k] ? k : 'tea'; };
const EYES = { dot: '동글', big: '반짝', smile: '웃는 눈', lash: '속눈썹', wink: '윙크' };
const SIZES = { s: ['아담', 0.9, 0.92], m: ['보통', 1, 1], l: ['큼직', 1.1, 1.04] };
const greetOf = (r) => { const w = wearRaw(r); return typeof w.greet === 'string' ? w.greet.slice(0, 20) : ''; };
function dressUp(root, wear) { if (!wear || ((wear.hat || 'none') === 'none' && (wear.glasses || 'none') === 'none')) return; const head = new THREE.Group();
  const h = wear && wear.hat, gl = wear && wear.glasses;
  const M = (g2, c, x, y, z, o, cl) => add(new THREE.Mesh(g2, cl === 0 ? mat(c, o) : cloth(c, o)), x, y, z, head), dome = (R, H, c, y0, tilt, o) => { const m = M(lat([[0.001, H], [R * 0.36, H * 0.96], [R * 0.7, H * 0.78], [R * 0.92, H * 0.46], [R, H * 0.08], [R * 0.995, 0], [R * 0.93, -0.01], [0.001, H * 0.2]]), c, 0, y0, -0.03, o); m.rotation.x = tilt; return m; };
  if (h === 'beanie') { const q = lat([[0.001, 0.66], [0.26, 0.64], [0.52, 0.5], [0.69, 0.25], [0.735, 0.02], [0.7, -0.02], [0.001, 0.1]]).clone(), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), w = 1 + 0.014 * Math.cos(Math.atan2(z, x) * 30); p.setX(i, x * w); p.setZ(i, z * w); } q.computeVertexNormals(); const b = M(q, 0xe0457a, 0, 0.29, -0.03); b.rotation.x = -0.14; b.scale.set(0.965, 1, 0.965); const rm = lat([[0.7, 0.13], [0.765, 0.12], [0.785, 0.0], [0.765, -0.12], [0.7, -0.13]]).clone(), rp = rm.attributes.position; for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getZ(i), w = 1 + 0.012 * Math.cos(Math.atan2(z, x) * 46); rp.setX(i, x * w); rp.setZ(i, z * w); } rm.computeVertexNormals(); const r = M(rm, 0xfaf5ea, 0, 0.28, -0.02, { side: THREE.DoubleSide }); r.rotation.x = -0.14; for (let i = 0; i < 26; i++) { const y = 1 - (i + 0.5) / 13, a = i * 2.4, k = Math.sqrt(Math.max(0, 1 - y * y)); M(new THREE.SphereGeometry(0.075, 10, 8), 0xfaf5ea, Math.cos(a) * k * 0.1, 0.99 + y * 0.1, -0.12 + Math.sin(a) * k * 0.1); } }
  if (h === 'cap') { dome(0.735, 0.6, 0x3d7be0, 0.24, -0.16); const vs = new THREE.Shape(); vs.absellipse(0, 0, 0.5, 0.52, 0, Math.PI, false); vs.quadraticCurveTo(0, 0.2, 0.5, 0); const v = M(new THREE.ExtrudeGeometry(vs, { depth: 0.022, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.01, bevelSegments: 2, curveSegments: 24 }), 0x2f63bd, 0, 0.36, 0.52); v.rotation.x = Math.PI / 2 - 0.16; M(new THREE.SphereGeometry(0.045, 14, 10), 0x2f63bd, 0, 0.85, -0.13); for (let i = 0; i < 3; i++) { const t = M(new THREE.TorusGeometry(0.68, 0.007, 5, 40, Math.PI), 0x2f63bd, 0, 0.24, -0.05); t.rotation.set(-0.16, i / 3 * Math.PI, 0, 'XYZ'); t.scale.y = 0.88; } const lg = canvasTex(128, 128, (k) => { k.fillStyle = '#fff'; k.beginPath(); k.arc(64, 64, 58, 0, 7); k.fill(); k.fillStyle = '#3d7be0'; k.font = '700 84px Fredoka, sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('d', 63, 68); }); const l = add(new THREE.Mesh(new THREE.CircleGeometry(0.13, 28), new THREE.MeshStandardMaterial({ map: lg, transparent: true })), 0, 0.565, 0.655, head); l.rotation.x = -0.42; l.castShadow = false; }
  if (h === 'ribbon') { const c = 0xff5f92; for (const sx of [-1, 1]) { const q = M(new THREE.SphereGeometry(0.2, 24, 16), c, 0.21 * sx, 0.78, 0.08); q.scale.set(1.05, 0.72, 0.42); q.rotation.z = 0.22 * sx; const n = M(new THREE.SphereGeometry(0.09, 16, 12), 0xd9437a, 0.2 * sx, 0.78, 0.135); n.scale.set(0.9, 0.45, 0.4); n.rotation.z = 0.22 * sx; const t = M(new RoundedBoxGeometry(0.11, 0.26, 0.03, 2, 0.012), c, 0.12 * sx, 0.6, 0.18); t.rotation.set(0.45, 0, 0.5 * sx); } M(new THREE.SphereGeometry(0.075, 16, 12), 0xd9437a, 0, 0.78, 0.12).scale.z = 0.8; }
  if (h === 'crown') { const gd = { metalness: 0.72, roughness: 0.24 }, q = new THREE.CylinderGeometry(0.47, 0.42, 0.34, 80, 6, true), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), t = (y + 0.17) / 0.34, a = Math.atan2(z, x), pk = Math.pow(Math.abs(Math.cos(a * 3.5)), 1.4); p.setY(i, -0.17 + t * (0.14 + 0.26 * pk)); } q.computeVertexNormals(); const cr = M(q, 0xf2b632, 0, 0.86, -0.06, { ...gd, side: THREE.DoubleSide }, 0); cr.rotation.x = -0.1; const rb = M(new THREE.TorusGeometry(0.425, 0.032, 10, 48), 0xf2b632, 0, 0.7, -0.045, gd, 0); rb.rotation.x = Math.PI / 2 - 0.1; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; M(new THREE.SphereGeometry(0.036, 14, 10), 0xfff6e0, Math.cos(a) * 0.475, 1.1 + 0.047 * Math.sin(a), Math.sin(a) * 0.475 - 0.08, { roughness: 0.2 }, 0); M(new THREE.SphereGeometry(0.04, 14, 10), [0xe0384f, 0x3d7be0, 0x3fae6e][i % 3], Math.cos(a + 0.45) * 0.44, 0.785 + 0.044 * Math.sin(a + 0.45), Math.sin(a + 0.45) * 0.44 - 0.055, { roughness: 0.15 }, 0); } }
  if (h === 'trapper') { const tc = 0x8a5a3c, fur = 0xf6ebdb, puffy = (n, f) => { for (let i = 0; i < n; i++) { const [x, y, z, r] = f(i / n, i); M(new THREE.SphereGeometry(r, 10, 8), fur, x, y, z); } }; dome(0.74, 0.62, tc, 0.24, -0.1); puffy(34, (t, i) => { const a = t * Math.PI * 2; return [Math.cos(a) * 0.74, 0.27 + 0.05 * Math.sin(a) + (i % 2) * 0.05, Math.sin(a) * 0.74 - 0.02, 0.1]; }); for (const sx of [-1, 1]) { const f = M(new RoundedBoxGeometry(0.13, 0.62, 0.42, 4, 0.06), tc, 0.76 * sx, -0.06, -0.04); f.rotation.z = 0.08 * sx; puffy(14, (t) => { const a = t * Math.PI * 2; return [0.72 * sx, -0.06 + Math.sin(a) * 0.27, -0.04 + Math.cos(a) * 0.19, 0.085]; }); } }
  if (h === 'catears' || h === 'headphone') { const cat = h === 'catears', c = 0x3a3346; const bd = M(new THREE.TorusGeometry(0.725, cat ? 0.03 : 0.055, 12, 56, Math.PI), c, 0, 0.1, -0.05, { roughness: 0.4 }, 0); if (cat) for (const sx of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(-0.19, 0); sh.quadraticCurveTo(-0.13, 0.26, 0.01, 0.36); sh.quadraticCurveTo(0.15, 0.24, 0.19, 0); sh.closePath(); const e = new THREE.Group(); e.position.set(0.41 * sx, 0.68, -0.05); e.rotation.z = -0.42 * sx; head.add(e); add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), cloth(c)), 0, 0, -0.03, e); const n = add(new THREE.Mesh(new THREE.ShapeGeometry(sh), cloth(0xffa9c4)), 0, 0.04, 0.064, e); n.scale.setScalar(0.66); } else { M(new THREE.TorusGeometry(0.735, 0.075, 12, 30, Math.PI * 0.4), 0x5b526e, 0, 0.1, -0.05, { roughness: 0.8 }).rotation.z = Math.PI * 0.3; for (const sx of [-1, 1]) { const q = new THREE.Group(); q.position.set(0.735 * sx, 0.02, -0.04); q.rotation.z = -Math.PI / 2 * sx; head.add(q); const P = (g2, m, y) => add(new THREE.Mesh(g2, m), 0, y, 0, q); P(lat([[0.001, 0.12], [0.14, 0.12], [0.2, 0.09], [0.215, 0.0], [0.001, 0.0]]), mat(c, { roughness: 0.35 }), 0.02); P(new THREE.CylinderGeometry(0.115, 0.115, 0.02, 32), mat(0xff8fab, { roughness: 0.3 }), 0.142); const cu = P(new THREE.TorusGeometry(0.155, 0.065, 12, 32), mat(0x5b526e, { roughness: 0.85 }), -0.005); cu.rotation.x = Math.PI / 2; } } }
  if (h === 'santa') { const red = 0xcf2f42, cv = new THREE.CatmullRomCurve3([[0, 0.1, -0.03], [0, 0.42, -0.06], [0.05, 0.78, -0.12], [0.26, 0.98, -0.16], [0.52, 0.9, -0.12], [0.68, 0.66, -0.04]].map((p) => new THREE.Vector3(...p))), n = 40, rs = (t) => 0.735 * Math.pow(1 - t, 0.78) + 0.045, fr = cv.computeFrenetFrames(n), pos = [], idx = []; for (let i = 0; i <= n; i++) { const c = cv.getPointAt(i / n), R = rs(i / n); for (let j = 0; j <= 32; j++) { const a = j / 32 * Math.PI * 2, v = fr.normals[i].clone().multiplyScalar(Math.cos(a) * R).add(fr.binormals[i].clone().multiplyScalar(Math.sin(a) * R)); pos.push(c.x + v.x, Math.max(0.12, c.y + v.y), c.z + v.z); } } for (let i = 0; i < n; i++) for (let j = 0; j < 32; j++) { const a = i * 33 + j; idx.push(a, a + 1, a + 33, a + 1, a + 34, a + 33); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); q.setIndex(idx); q.computeVertexNormals(); add(new THREE.Mesh(q, mat(red, { roughness: 0.9, side: THREE.DoubleSide })), 0, 0.12, 0, head); for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; M(new THREE.SphereGeometry(0.105, 10, 8), 0xffffff, Math.cos(a) * 0.73, 0.28 + 0.06 * Math.sin(a) * -1 + (i % 2) * 0.04, Math.sin(a) * 0.73 - 0.02); } for (let i = 0; i < 20; i++) { const y = 1 - (i + 0.5) / 10, a = i * 2.4, k = Math.sqrt(1 - y * y); M(new THREE.SphereGeometry(0.07, 10, 8), 0xffffff, 0.71 + Math.cos(a) * k * 0.08, 0.72 + y * 0.08, -0.03 + Math.sin(a) * k * 0.08); } }
  if (gl === 'round' || gl === 'sun' || gl === 'star') {
    const col = gl === 'sun' ? 0x1b1b24 : gl === 'star' ? 0xffd166 : 0x2b2340;
    for (const sx of [-1, 1]) {
      if (gl === 'star') { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2 + Math.PI / 2, q = i % 2 ? 0.1 : 0.2; i ? sh.lineTo(Math.cos(t) * q, Math.sin(t) * q) : sh.moveTo(Math.cos(t) * q, Math.sin(t) * q); } add(new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.012, bevelSegments: 2 }), mat(0xffc93d, { metalness: 0.3, roughness: 0.3 })), 0.21 * sx, 0.02, 0.655, head); }
      else { const ring = add(new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 8, 24), mat(col)), 0.21 * sx, 0.03, 0.64, head); if (gl === 'sun') add(new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), mat(0x1b1b24, { roughness: 0.12, metalness: 0.2 })), 0.21 * sx, 0.03, 0.645, head); }
    }
    add(rbox(0.16, 0.03, 0.03, col, 0.01), 0, 0.06, 0.65, head);
  }
  root.add(bake(head));
}
const lateNight = () => { const h = KST().getUTCHours(); return h >= 2 && h < 6; };
const faceOf = (mood) => { const m = String(mood || ''); if (!m && lateNight()) return 'sleepy'; return m.includes('졸려') || m.includes('밤샘') ? 'sleepy' : m.includes('꿀꿀') ? 'sad' : m.includes('설렘') ? 'love' : m.includes('열일') ? 'focus' : m.includes('배고파') ? 'hungry' : 'smile'; };
function petMesh(kind) {
  const g = new THREE.Group();
  if (kind === 'cat') { const c = build('cat', 0xb0b0b8); c.scale.setScalar(0.65); g.add(c); }
  else if (kind === 'dog') { const F = mat(0xe0a869, { roughness: 0.92 }), L = mat(0xfbeedd, { roughness: 0.92 }), D = mat(0xa9713f, { roughness: 0.92 }), K = mat(0x2b2028, { roughness: 0.2 }), S = (r2, m, x, y, z, p, q, w) => { const o = add(new THREE.Mesh(new THREE.SphereGeometry(r2, 28, 20), m), x, y, z, g); o.scale.set(p || 1, q || 1, w || 1); return o; }; S(0.31, F, 0, 0.42, -0.06, 0.92, 0.86, 1.3); S(0.22, L, 0, 0.41, 0.2, 0.85, 1, 0.75); S(0.31, F, 0, 0.8, 0.34, 1.04, 0.95, 0.96); S(0.155, L, 0, 0.72, 0.58, 1.05, 0.78, 0.95); S(0.045, K, 0, 0.77, 0.725, 1.3, 0.85, 0.8); for (const sx of [-1, 1]) { const e = S(0.13, D, 0.27 * sx, 0.8, 0.3, 0.5, 1.45, 0.85); e.rotation.z = 0.28 * sx; S(0.045, K, 0.125 * sx, 0.85, 0.6, 0.85, 1.15, 0.6); S(0.013, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.137 * sx, 0.872, 0.628); S(0.05, D, 0.13 * sx, 0.955, 0.565, 1.2, 0.45, 0.4).rotation.z = -0.3 * sx; } const tg = S(0.05, mat(0xf2839a), 0, 0.625, 0.64, 0.9, 1.1, 0.45); for (const [x, z] of [[-0.17, 0.2], [0.17, 0.2], [-0.17, -0.3], [0.17, -0.3]]) { add(new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.14, 6, 14), F), x, 0.2, z, g); S(0.092, L, x, 0.07, z + 0.03, 1, 0.72, 1.25); } const cl = add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.032, 10, 28), mat(0xd94f5c, { roughness: 0.5 })), 0, 0.59, 0.2, g); cl.rotation.x = Math.PI / 2 - 0.5; S(0.04, mat(0xffd166, { metalness: 0.6, roughness: 0.3 }), 0, 0.5, 0.385); const t = new THREE.Group(); t.position.set(0, 0.56, -0.42); g.add(t); add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0, 0], [0, 0.14, -0.09], [0, 0.3, -0.05], [0, 0.34, 0.06]].map((p) => new THREE.Vector3(...p))), 18, 0.052, 10), F), 0, 0, 0, t); add(new THREE.Mesh(new THREE.SphereGeometry(0.056, 14, 10), L), 0, 0.34, 0.06, t); g.userData.tail = t; }
  else if (kind === 'bunny') { const F = mat(0xffffff, { roughness: 0.95 }), P = mat(0xffc2cf, { roughness: 0.9 }), K = mat(0x3a2430, { roughness: 0.2 }), S = (r2, m, x, y, z, p, q, w) => { const o = add(new THREE.Mesh(new THREE.SphereGeometry(r2, 28, 20), m), x, y, z, g); o.scale.set(p || 1, q || 1, w || 1); return o; }; S(0.32, F, 0, 0.33, -0.05, 0.95, 0.9, 1.12); S(0.2, F, 0.2, 0.2, -0.16, 0.62, 0.9, 1.2); S(0.2, F, -0.2, 0.2, -0.16, 0.62, 0.9, 1.2); S(0.265, F, 0, 0.66, 0.24, 1.05, 0.93, 0.96); for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(0.1 * sx, 0.86, 0.18); e.rotation.set(-0.12, 0, (sx > 0 ? -0.34 : 0.14)); g.add(e); const o = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.34, 8, 18), F), 0, 0.2, 0, e); o.scale.z = 0.55; const n = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.28, 6, 14), P), 0, 0.19, 0.027, e); n.scale.z = 0.4; S(0.04, K, 0.12 * sx, 0.69, 0.455, 0.85, 1.2, 0.6); S(0.012, new THREE.MeshBasicMaterial({ color: 0xffffff }), 0.13 * sx, 0.71, 0.478); S(0.05, P, 0.18 * sx, 0.61, 0.415, 1, 0.6, 0.4); S(0.07, F, 0.05 * sx, 0.595, 0.455, 1, 0.8, 0.7); S(0.09, F, 0.11 * sx, 0.07, 0.2, 0.95, 0.75, 1.35); } S(0.026, mat(0xf2839a), 0, 0.638, 0.507, 1.3, 0.85, 0.8); S(0.11, F, 0, 0.32, -0.42); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; }); return g;
}
let pets = [];
function attachPet(m, kind, name) { if (!m || !kind || kind === 'none') return; const p = petMesh(kind); p.userData.petName = name || PETS[kind]; p.position.set(m.position.x + 0.9, 0, m.position.z + 0.6); roomGroup.add(p); pets.push({ p, m, kind }); }
function patPet(pt) { const el = document.createElement('div'); el.className = 'emoteFx'; el.textContent = '💗'; labelLayer.appendChild(el); emotes.push({ m: pt.p, el, t0: clock.getElapsedTime() }); toast(`${pt.p.userData.petName}${/[가-힣]$/.test(pt.p.userData.petName) && (pt.p.userData.petName.charCodeAt(pt.p.userData.petName.length - 1) - 0xac00) % 28 ? '이가' : '가'} 좋아해요 💗`); }
// Day 180: 미니미 새 모델 — 회전체 옷, 볼살 있는 얼굴, 결이 있는 머리카락
function lathe(pts) { return once('l' + JSON.stringify(pts), () => { const c = new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))); const g = new THREE.LatheGeometry(c.getPoints(pts.length * 5).map((p) => new THREE.Vector2(Math.max(0.0005, p.x), p.y)).reverse(), 40); g.computeVertexNormals(); return g; }); }
function headGeo() { return once('head', () => { const g = new THREE.SphereGeometry(0.62, 48, 36), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const cheek = Math.exp(-Math.pow((y + 0.2) / 0.24, 2)); x *= 1 + 0.055 * cheek; if (z > 0) z *= 1 + 0.015 * cheek; if (y < -0.3) y = -0.3 + (y + 0.3) * 0.82; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); return g; }); }
const HSHAPE = { bowl: [69, 104, 116, 1.5, 11], short: [58, 88, 108, 6, 7], long: [66, 112, 92, 4.5, 6], pony: [61, 93, 112, 5, 5], bun: [57, 91, 110, 3, 4], twin: [65, 98, 114, 4.5, 7] };
function hairGeo(hs) { return once('hair' + hs, () => { const [f, sd, bk, sc, nb] = HSHAPE[hs] || HSHAPE.bowl, U = 120, V = 34, pos = [], idx = [], D = Math.PI / 180; const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const th = i / U * Math.PI * 2 - Math.PI, a = Math.abs(th) / D; let e = f + (sd - f) * sm(44, 66, a) + (bk - sd) * sm(95, 150, a);
      const fr = 1 - sm(46, 62, a); const w = ((th / D + 60) / 120 * nb % 1 + 1) % 1, tooth = Math.pow(Math.sin(w * Math.PI), 0.7); e += fr * (tooth * sc - sc * 0.4) + (1 - fr) * Math.sin(th * 13) * 1.6 + (hs === 'bowl' ? 0 : fr * 5 * Math.sin(th * 1.3 + 0.5));
      const v = j / V, k = v < 0.88 ? v / 0.88 : 1, ph = (v < 0.88 ? e * k : e - (v - 0.88) / 0.12 * 3) * D, lip = v < 0.88 ? 0 : (v - 0.88) / 0.12;
      const groove = fr * Math.pow(1 - tooth, 2) * 0.03 + (1 - fr) * (0.5 - 0.5 * Math.cos(th * 26)) * 0.01; const R = 0.667 + 0.038 * Math.sin(Math.min(1, k * 1.05) * Math.PI * 0.8) - groove * sm(0.25, 0.95, k) - lip * 0.085 - (k > 0.86 ? (k - 0.86) * 0.07 : 0);
      const x = Math.sin(ph) * Math.sin(th) * R * 1.02, y = Math.cos(ph) * R * 1.02 + 0.02, z = Math.sin(ph) * Math.cos(th) * R - 0.012; pos.push(x, y, z); }
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const n = g.attributes.normal; for (let j = 0; j <= V; j++) { const a = j * (U + 1), b = a + U; const m = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z); } return g; }); }
function backHair() { return once('back', () => { const U = 60, V = 20, pos = [], idx = []; for (const s of [0, 1]) for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const a = (i / U * 230 - 115) * Math.PI / 180, v = j / V; const r = (s ? 0.56 : 0.6 + 0.135 * Math.sin(Math.min(1, v / 0.3) * Math.PI / 2)) + Math.sin(v * Math.PI) * 0.02 - v * v * 0.08 - (s ? 0 : (0.5 - 0.5 * Math.cos(a * 16)) * 0.02), y = 0.4 - v * (1.23 + 0.05 * Math.cos(a * 5)); pos.push(-Math.sin(a) * r, y, -Math.cos(a) * r * 0.95); }
  const n1 = (U + 1) * (V + 1); for (const s of [0, 1]) for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = s * n1 + j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; s ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d); } const ed = (a, b) => { idx.push(a, b, a + n1, b, b + n1, a + n1); }; for (let i = 0; i < U; i++) ed(V * (U + 1) + i, V * (U + 1) + i + 1); for (let j = 0; j < V; j++) { ed(j * (U + 1), (j + 1) * (U + 1)); ed((j + 1) * (U + 1) + U, j * (U + 1) + U); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; }); }
function tailGeo(r, len) { return once('tail' + r + len, () => { const g = new THREE.LatheGeometry(new THREE.SplineCurve([[0, 0], [r * 0.5, -0.015], [r * 0.88, -len * 0.16], [r, -len * 0.4], [r * 0.84, -len * 0.68], [r * 0.42, -len * 0.92], [0, -len]].map(([x, y]) => new THREE.Vector2(x, y))).getPoints(28).map((q) => new THREE.Vector2(Math.max(0.0005, q.x), q.y)).reverse(), 45), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 - (0.5 - 0.5 * Math.cos(a * 9)) * 0.1; p.setXYZ(i, x * k, y, z * k - Math.pow(-y / len, 2) * 0.08); } g.computeVertexNormals(); return g; }); }
function bunGeo() { return once('bun', () => { const g = new THREE.SphereGeometry(0.25, 40, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), k = 1 - (0.5 - 0.5 * Math.cos(a * 7 + y * 14)) * 0.07; p.setXYZ(i, x * k, y * 0.86, z * k); } g.computeVertexNormals(); return g; }); }
function blushTex() { return once('blush', () => canvasTex(96, 64, (c, w, h) => { const q = c.createRadialGradient(48, 32, 2, 48, 32, 32); q.addColorStop(0, 'rgba(255,120,140,.85)'); q.addColorStop(0.55, 'rgba(255,130,150,.45)'); q.addColorStop(1, 'rgba(255,140,160,0)'); c.save(); c.translate(48, 32); c.scale(1.45, 1); c.translate(-48, -32); c.fillStyle = q; c.fillRect(0, 0, w, h); c.restore(); })); }
function minimi(shirt, hair, wear, mood) {
  const g = new THREE.Group();
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), new THREE.MeshBasicMaterial({ color: 0x3a2a20, transparent: true, opacity: 0.22, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = 0.045; g.add(sh);
  const body = new THREE.Group(); g.add(body); g.userData.body = body;
  const top = (wear && wear.top) || 'tee', shoes = (wear && wear.shoes) || 'sneaker';
  const SKIN = 0xffdcc2, skin = mat(SKIN, { roughness: 0.62 }), long = top === 'coat' || top === 'hood' || top === 'padding' || top === 'shirt' || top === 'hanbok', bare = top === 'dress' || top === 'hanbok';
  const pantC = top === 'coat' ? 0x3a3550 : 0x4f64c4, legs = []; for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.165 * sx, 0.58, 0); body.add(piv);
    if (bare) add(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.36, 8, 16), skin), 0, -0.26, 0, piv);
    else { add(new THREE.Mesh(lathe([[0.001, 0.08], [0.165, 0.06], [0.172, -0.1], [0.158, -0.36], [0.165, -0.4], [0.15, -0.425], [0.001, -0.425]]), mat(pantC, { roughness: 0.9 })), 0, 0, 0, piv); add(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.1, 6, 12), skin), 0, -0.44, 0, piv); } legs.push(piv); }
  const arms = []; for (const sx of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.36 * sx, 1.22, 0); body.add(piv); const thick = top === 'padding' ? 1.35 : top === 'coat' || top === 'hood' ? 1.15 : 1, sm = mat(shirt, { roughness: 0.88 });
    if (long) { const sl = add(new THREE.Mesh(lathe([[0.001, 0.09], [0.07, 0.075], [0.105, 0.0], [0.1, -0.2], [0.108, -0.36], [0.112, -0.4], [0.092, -0.415], [0.001, -0.4]]), sm), 0, 0, 0, piv); sl.scale.set(thick, 1, thick); }
    else { add(new THREE.Mesh(lathe([[0.001, 0.09], [0.075, 0.07], [0.115, -0.02], [0.13, -0.17], [0.12, -0.185], [0.001, -0.17]]), sm), 0, 0, 0, piv); add(new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.26, 8, 14), skin), 0, -0.22, 0, piv); }
    const hd = add(new THREE.Mesh(new THREE.SphereGeometry(0.092, 20, 16), skin), 0, -0.455, 0, piv); hd.scale.set(0.92, 1.08, 1); add(new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), skin), -0.055 * sx, -0.43, 0.058, piv); piv.rotation.z = 0.16 * sx; arms.push(piv); }
  g.userData.legs = legs; g.userData.arms = arms;
  const dkS = new THREE.Color(shirt).offsetHSL(0, 0.02, -0.09).getHex(), ltS = new THREE.Color(shirt).lerp(new THREE.Color(0xffffff), 0.55).getHex(), LT = (pts, c, z = 0.78, o) => { const m = add(new THREE.Mesh(lat(pts), cloth(c, o)), 0, 0, 0, body); m.scale.z = z; return m; }, fold = (pts, c, n, amp, z = 0.78) => { const q = lat(pts).clone(), p = q.attributes.position, y0 = pts[0][1], y1 = pts[pts.length - 1][1], lo = Math.min(y0, y1), hi = Math.max(y0, y1); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), t = Math.pow(Math.max(0, 1 - (y - lo) / (hi - lo)), 1.2), w = 1 + amp * t * Math.cos(Math.atan2(zz, x) * n); p.setXYZ(i, x * w, y, zz * w); } q.computeVertexNormals(); const m = add(new THREE.Mesh(q, cloth(c, { side: THREE.DoubleSide })), 0, 0, 0, body); m.scale.z = z; return m; };
  if (top === 'dress') { LT([[0.001, 1.38], [0.16, 1.37], [0.3, 1.31], [0.355, 1.2], [0.35, 1.02], [0.315, 0.86], [0.001, 0.86]], shirt); fold([[0.001, 0.9], [0.315, 0.89], [0.4, 0.74], [0.5, 0.52], [0.56, 0.36]], shirt, 14, 0.07, 0.88); const hm = LT([[0.001, 0.905], [0.33, 0.9], [0.33, 0.84], [0.001, 0.835]], ltS); for (const sx of [-1, 1]) { const b = add(new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.022, 8, 20), cloth(ltS)), 0.07 * sx, 0.87, -0.27, body); b.scale.y = 0.7; const c = add(rbox(0.17, 0.09, 0.035, 0xffffff, 0.016), 0.09 * sx, 1.32, 0.2, body); c.rotation.set(-0.6, 0.25 * sx, -0.42 * sx); } for (const y of [1.18, 1.06, 0.96]) add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), mat(0xffffff)), 0, y, 0.275, body); }
  else if (top === 'hanbok') { const chima = new THREE.Color(shirt).offsetHSL(0.5, 0.05, -0.1).getHex(), gr = new THREE.Color(shirt).offsetHSL(0, 0.08, -0.2).getHex(); fold([[0.001, 1.12], [0.335, 1.11], [0.44, 0.92], [0.57, 0.66], [0.64, 0.36], [0.63, 0.22]], chima, 18, 0.045, 0.92); LT([[0.001, 1.39], [0.17, 1.38], [0.31, 1.31], [0.375, 1.2], [0.375, 1.07], [0.36, 1.03], [0.001, 1.03]], shirt); const git = new THREE.CatmullRomCurve3([[-0.17, 1.39, 0.06], [-0.1, 1.31, 0.235], [0.0, 1.21, 0.288], [0.1, 1.11, 0.296]].map((p) => new THREE.Vector3(...p))), git2 = new THREE.CatmullRomCurve3([[0.17, 1.39, 0.06], [0.11, 1.32, 0.225], [0.03, 1.235, 0.275]].map((p) => new THREE.Vector3(...p))); for (const [q, w, c] of [[git, 0.036, 0xffffff], [git2, 0.036, 0xffffff]]) add(new THREE.Mesh(new THREE.TubeGeometry(q, 18, w, 8), mat(c, { roughness: 0.7 })), 0, 0, 0, body); const go = mat(gr, { roughness: 0.7 }); add(new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), go), 0.09, 1.1, 0.315, body); const lp = add(new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.02, 8, 20), go), 0.155, 1.105, 0.3, body); lp.scale.y = 0.6; for (const [x, h] of [[0.065, 0.5], [0.125, 0.42]]) { const r = add(new THREE.Mesh(new RoundedBoxGeometry(0.052, h, 0.016, 2, 0.007), go), x, 1.08 - h / 2, 0.375 + h * 0.14, body); r.rotation.x = -0.33; } }
  else if (top === 'coat') { LT([[0.001, 1.38], [0.17, 1.37], [0.33, 1.31], [0.4, 1.18], [0.39, 0.92], [0.42, 0.64], [0.46, 0.42], [0.45, 0.39], [0.001, 0.4]], shirt, 0.72); const lap = new THREE.Shape(); lap.moveTo(0, 0); lap.lineTo(0.15, 0.24); lap.lineTo(0.2, 0.16); lap.lineTo(0.15, 0.15); lap.lineTo(0.17, 0.08); lap.quadraticCurveTo(0.09, -0.04, 0.015, -0.2); lap.closePath(); for (const sx of [-1, 1]) { const l = add(new THREE.Mesh(new THREE.ExtrudeGeometry(lap, { depth: 0.018, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.006, bevelSegments: 1 }), cloth(dkS, { side: THREE.DoubleSide })), 0.012 * sx, 1.13, 0.268, body); l.scale.x = sx; l.rotation.x = -0.2; for (const y of [0.88, 0.68]) add(new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.018, 16), mat(0x3a2a20, { roughness: 0.35 })), 0.085 * sx, y, 0.293 + (0.88 - y) * 0.06, body).rotation.x = Math.PI / 2; const pk = add(rbox(0.16, 0.05, 0.03, dkS, 0.012), 0.235 * sx, 0.67, 0.262, body); pk.rotation.set(-0.08, 0.42 * sx, 0.12 * sx); } add(new THREE.Mesh(new RoundedBoxGeometry(0.01, 0.56, 0.014, 1, 0.004), mat(dkS)), 0, 0.68, 0.302, body).rotation.x = -0.08; const nk = add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.062, 10, 32), cloth(0xf4eee2)), 0, 1.38, 0.01, body); nk.rotation.x = Math.PI / 2 + 0.12; nk.scale.y = 0.86; }
  else if (top === 'padding') { const P = [[0.001, 1.36], [0.24, 1.35]]; for (let i = 0; i < 4; i++) { const y = 1.31 - i * 0.2, R = [0.37, 0.435, 0.445, 0.43][i]; P.push([R - 0.075, y], [R, y - 0.05], [R + 0.008, y - 0.1], [R, y - 0.15], [R - 0.06, y - 0.195]); } P.push([0.001, 0.5]); const m = add(new THREE.Mesh(lat(P), mat(shirt, { roughness: 0.42 })), 0, 0, 0, body); m.scale.z = 0.78; const cl = add(new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.085, 12, 36), mat(dkS, { roughness: 0.42 })), 0, 1.38, 0, body); cl.rotation.x = Math.PI / 2 + 0.1; cl.scale.y = 0.85; add(new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.8, 0.02, 2, 0.008), mat(0xf4eee2)), 0, 0.92, 0.345, body); add(new THREE.Mesh(new RoundedBoxGeometry(0.035, 0.07, 0.03, 2, 0.01), mat(0xc9ced8, { metalness: 0.7, roughness: 0.25 })), 0, 1.22, 0.352, body); }
  else { const tm = mat(shirt, { roughness: 0.9 }), t = add(new THREE.Mesh(lathe([[0.001, 1.4], [0.14, 1.395], [0.25, 1.345], [0.325, 1.24], [0.352, 1.05], [0.372, 0.8], [0.385, 0.62], [0.378, 0.59], [0.35, 0.6], [0.001, 0.62]]), tm), 0, 0, 0, body); t.scale.z = 0.8;
    if (top === 'tee') { const nk = add(new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 10, 32), mat(new THREE.Color(shirt).lerp(new THREE.Color(0xffffff), 0.45).getHex())), 0, 1.39, 0, body); nk.rotation.x = Math.PI / 2; nk.scale.y = 0.85; } }
  const lighter = new THREE.Color(shirt).lerp(new THREE.Color(0xffffff), 0.35).getHex();
  if (top === 'hood') { const hd = add(new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.11, 10, 24), mat(shirt)), 0, 1.33, -0.12, body); hd.rotation.x = Math.PI / 2 - 0.4; { const pk = add(rbox(0.4, 0.2, 0.12, lighter, 0.055), 0, 0.8, 0.255, body); } for (const sx of [-1, 1]) { const cd = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.18, 4, 8), mat(0xffffff)), 0.075 * sx, 1.14, 0.275, body); cd.rotation.x = -0.12; } }
  if (top === 'shirt') { const w = mat(0xffffff, { roughness: 0.85 }), nk = add(new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.04, 10, 32), w), 0, 1.37, 0.01, body); nk.rotation.x = Math.PI / 2 + 0.12; nk.scale.y = 0.9; for (const sx of [-1, 1]) { const c = add(rbox(0.15, 0.1, 0.035, 0xffffff, 0.016), 0.085 * sx, 1.315, 0.2, body); c.rotation.set(-0.55, 0.25 * sx, -0.6 * sx); } const pl = add(rbox(0.07, 0.58, 0.03, lighter, 0.012), 0, 0.93, 0.283, body); for (const y of [1.14, 0.98, 0.82, 0.68]) add(new THREE.Mesh(new THREE.SphereGeometry(0.02, 12, 8), w), 0, y, 0.302, body); }
  if (shoes !== 'none') { const sc = shoes === 'boots' ? 0x7a4a2a : shoes === 'slipper' ? 0xffb3c6 : 0xfbfaf7; legs.forEach((lg) => { const sm = mat(sc, { roughness: 0.6 }); const toe = add(new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 16), sm), 0, -0.49, 0.075, lg); toe.scale.set(0.95, 0.62, 1.25); const so = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.125, 0.12, 6, 20), mat(shoes === 'boots' ? 0x4a2c1a : shoes === 'slipper' ? 0xfff3ee : 0xffffff)), 0, -0.545, 0.06, lg); so.rotation.x = Math.PI / 2; so.scale.set(1.12, 1.08, 0.3);
    if (shoes === 'boots') add(new THREE.Mesh(lathe([[0.001, 0.2], [0.15, 0.2], [0.16, 0.17], [0.145, 0.0], [0.15, -0.12], [0.001, -0.12]]), sm), 0, -0.4, 0, lg); if (shoes === 'sneaker') { const st = add(new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.018, 8, 20, Math.PI), mat(0xff6b6b)), 0, -0.47, 0.03, lg); st.scale.set(1.15, 0.7, 1); } if (shoes === 'slipper') add(new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), mat(0xffffff)), 0, -0.39, 0.14, lg); }); }
  const head = new THREE.Group(); head.position.set(0, 1.85, 0); body.add(head);
  add(new THREE.Mesh(headGeo(), skin), 0, 0, 0, head); for (const sx of [-1, 1]) { const er = add(new THREE.Mesh(new THREE.SphereGeometry(0.115, 18, 14), skin), 0.61 * sx, -0.06, -0.02, head); er.scale.set(0.55, 1, 0.8); }
  const ns = add(new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 10), mat(0xf6bfa2, { roughness: 0.6 })), 0, -0.075, 0.622, head); ns.scale.set(1.25, 0.8, 0.6); ns.castShadow = false;
  const hs = (wear && wear.hairStyle) || 'bowl', hmat = mat(hair, { roughness: 0.58 });
  add(new THREE.Mesh(hairGeo(hs), hmat), 0, 0, 0, head);
  if (hs === 'long') add(new THREE.Mesh(backHair(), mat(hair, { roughness: 0.58, side: THREE.DoubleSide })), 0, 0, 0, head);
  if (hs === 'pony') { const tl = add(new THREE.Mesh(tailGeo(0.17, 0.95), hmat), 0, 0.28, -0.66, head); tl.rotation.x = 0.42; add(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.042, 10, 20), mat(0xff6b9a)), 0, 0.27, -0.68, head).rotation.x = 1.9; }
  if (hs === 'bun') { const bn = add(new THREE.Mesh(bunGeo(), hmat), 0, 0.74, -0.16, head); add(new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.035, 8, 20), mat(0xff6b9a)), 0, 0.6, -0.14, head).rotation.x = Math.PI / 2 - 0.2; }
  if (hs === 'twin') for (const sx of [-1, 1]) { const tl = add(new THREE.Mesh(tailGeo(0.15, 0.62), hmat), 0.6 * sx, 0.3, -0.16, head); tl.rotation.z = 0.5 * sx; add(new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.035, 8, 18), mat(0xff6b9a)), 0.6 * sx, 0.31, -0.16, head).rotation.y = Math.PI / 2; }
  const face = faceOf(mood); const ink = mat(0x2b2340);
  for (const sx of [-1, 1]) {
    if (face === 'sleepy') { const e = add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), ink), 0.21 * sx, 0.0, 0.6, head); e.rotation.z = Math.PI; }
    else if (face === 'love') { const h = new THREE.Shape(); h.moveTo(0, -0.08); h.bezierCurveTo(-0.13, 0.0, -0.07, 0.11, 0, 0.04); h.bezierCurveTo(0.07, 0.11, 0.13, 0.0, 0, -0.08); add(new THREE.Mesh(new THREE.ShapeGeometry(h), mat(0xff4f86, { side: THREE.DoubleSide })), 0.21 * sx, 0.03, 0.62, head); }
    else if (face === 'focus') { add(sph(0.08, 0x2b2340, { roughness: 0.2 }), 0.21 * sx, 0.0, 0.56, head); const br = add(rbox(0.18, 0.035, 0.03, 0x2b2340, 0.01), 0.21 * sx, 0.15, 0.6, head); br.rotation.z = -0.35 * sx; }
    else { const ey = (wear && wear.eyes) || 'dot';
      if (face !== 'sad' && (ey === 'smile' || (ey === 'wink' && sx < 0))) add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 8, 16, Math.PI), ink), 0.21 * sx, 0.0, 0.6, head);
      else if (ey === 'big') { { const e = add(sph(0.12, 0x2b2028, { roughness: 0.12 }), 0.215 * sx, 0.0, 0.55, head); e.scale.set(0.86, 1.18, 0.55); } add(sph(0.04, 0xffffff), 0.24 * sx, 0.06, 0.65, head); add(sph(0.018, 0xffffff), 0.18 * sx, -0.04, 0.65, head); }
      else { const e = add(sph(0.088, 0x2b2028, { roughness: 0.14 }), 0.215 * sx, 0.0, 0.572, head); e.scale.set(0.82, 1.22, 0.55); e.castShadow = false; const hl = add(new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), new THREE.MeshBasicMaterial({ color: 0xffffff })), 0.215 * sx + 0.022, 0.045, 0.617, head); hl.castShadow = false; hl.scale.z = 0.5; if (face !== 'sad') { const br = add(new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.075, 4, 8), mat(new THREE.Color(hair).lerp(new THREE.Color(0x2b2028), 0.35).getHex())), 0.22 * sx, 0.165, 0.595, head); br.rotation.z = Math.PI / 2 - 0.05 * sx; br.castShadow = false; } if (ey === 'lash') for (const k of [-1, 0, 1]) { const l = add(rbox(0.015, 0.07, 0.015, 0x2b2340, 0.005), (0.21 + 0.06 * k) * sx, 0.13, 0.58, head); l.rotation.z = -0.4 * k * sx; } }
      if (face === 'sad') { const br = add(rbox(0.16, 0.03, 0.03, 0x2b2340, 0.01), 0.21 * sx, 0.17, 0.6, head); br.rotation.z = 0.35 * sx; } }
    const bl = add(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshBasicMaterial({ map: blushTex(), transparent: true, depthWrite: false, opacity: face === 'love' ? 1 : 0.8 })), 0.375 * sx, -0.15, 0.548, head); bl.rotation.y = 0.62 * sx; bl.castShadow = false; bl.receiveShadow = false;
  }
  if (face === 'sad') { const m2 = add(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), ink), 0, -0.22, 0.6, head); }
  else if (face === 'hungry' || face === 'sleepy') { const o = add(new THREE.Mesh(new THREE.CircleGeometry(face === 'hungry' ? 0.07 : 0.045, 20), mat(0x8a2d3b, { side: THREE.DoubleSide })), 0, -0.19, 0.615, head); o.scale.y = 1.2; }
  else if (face === 'focus') add(rbox(0.13, 0.03, 0.03, 0x2b2340, 0.01), 0, -0.18, 0.61, head);
  else { const mo = (wear && wear.mouth) || 'smile';
    if (mo === 'open') { const m3 = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20, Math.PI, Math.PI), mat(0x8a2a3a, { side: THREE.DoubleSide })); m3.position.set(0, -0.15, 0.605); head.add(m3); }
    else if (mo === 'cat') { for (const sx of [-1, 1]) { const w = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.015, 8, 12, Math.PI), ink); w.position.set(0.045 * sx, -0.17, 0.6); w.rotation.z = Math.PI; head.add(w); } }
    else if (mo === 'tongue') { const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), ink); mouth.position.set(0, -0.17, 0.6); mouth.rotation.z = Math.PI; head.add(mouth); add(sph(0.045, 0xff6b8a), 0.02, -0.24, 0.58, head).scale.set(1, 1.2, 0.6); }
    else if (mo === 'o') { const m4 = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.016, 8, 16), ink); m4.position.set(0, -0.18, 0.6); head.add(m4); }
    else { const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI), ink); mouth.position.set(0, -0.17, 0.6); mouth.rotation.z = Math.PI; head.add(mouth); } }
  dressUp(head, wear);
  { const z = SIZES[(wear && wear.size) || 'm'] || SIZES.m; body.scale.set(z[2], z[1], z[2]); }
  return g;
}


// =============== room build ===============
const roomGroup = new THREE.Group(); scene.add(roomGroup);
let blinkers = [], swimmers = [], flames = [];
const pref = (k) => { try { return localStorage.getItem('doory.' + k); } catch (e) { return null; } };
const setPref = (k, v) => { try { localStorage.setItem('doory.' + k, v); } catch (e) {} };
if (pref('bigtext') === 'on') document.body.classList.add('bigText');
const ntoast = (m) => { if (pref('quiet') !== 'on') toast(m); else { const b = $('bellBtn'); if (b) { b.classList.add('ping'); setTimeout(() => b.classList.remove('ping'), 1200); } } };
let balloons = [];
let splashEl = document.getElementById('splash');
let itemMeshes = [], owner = null, visitor = null, lamps = [], spinners = [];
// 무늬 한 장(512칸)을 그려요. 방과 고르기 그림이 같은 함수를 써요
function paintWall(g, c, kind) {
  const w = 512; g.fillStyle = c; g.fillRect(0, 0, w, w); const lite = (k) => shade(c, k), rnd = (i) => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); };
  const each = (n, f) => { const s = w / n; for (let y = 0; y < n; y++) for (let x = -1; x <= n; x++) { g.save(); g.translate(x * s + (y % 2) * s / 2 + s / 4, y * s + s / 2); f(x + y * n); g.restore(); } };
  if (kind === 'dots') { g.fillStyle = 'rgba(255,255,255,.75)'; each(8, () => { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); }); }
  else if (kind === 'stripes') for (let x = 0; x < 16; x += 2) { g.fillStyle = 'rgba(255,190,150,.16)'; g.fillRect(x * 32, 0, 32, w); }
  else if (kind === 'check') { g.fillStyle = 'rgba(240,170,60,.28)'; for (let i = 0; i < 8; i += 2) { g.fillRect(i * 64, 0, 64, w); g.fillRect(0, i * 64, w, 64); } }
  else if (kind === 'flower') each(4, (i) => { const col = ['#f2a2b6', '#f5c26b', '#a7b8ec'][((i % 3) + 3) % 3]; g.rotate(i * 0.7); g.strokeStyle = '#9dbb8b'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(6, 26, 0, 42); g.stroke(); g.fillStyle = '#9dbb8b'; g.beginPath(); g.ellipse(9, 30, 10, 4.500, -0.5, 0, 7); g.fill(); g.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.ellipse(Math.cos(a) * 12, Math.sin(a) * 12, 10, 7.500, a, 0, 7); g.fill(); } g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(0, 0, 6.500, 0, 7); g.fill(); });
  else if (kind === 'cloud') each(2, (i) => { const k = i % 2 ? 0.8 : 1; g.scale(k, k); g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(-34, 6, 24, 0, 7); g.arc(-6, -10, 32, 0, 7); g.arc(28, 2, 26, 0, 7); g.fill(); g.beginPath(); g.roundRect(-58, 4, 112, 26, 13); g.fill(); });
  else if (kind === 'heart') each(6, () => { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(0, 13); g.bezierCurveTo(-22, -2, -12, -17, 0, -6); g.bezierCurveTo(12, -17, 22, -2, 0, 13); g.fill(); });
  else if (kind === 'star') each(5, (i) => { const R = i % 3 ? 8 : 15; g.rotate(i * 0.4); g.fillStyle = i % 3 ? 'rgba(255,255,255,.7)' : '#ffe08a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283 - 1.571, q = k % 2 ? R * 0.45 : R; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.fill(); });
  else if (kind === 'leaf') each(4, (i) => { g.rotate(i % 2 ? 0.7 : -0.7); g.strokeStyle = lite(-0.28); g.lineWidth = 3; g.beginPath(); g.moveTo(0, 40); g.lineTo(0, -34); g.stroke(); for (let k = 0; k < 4; k++) for (const sx of [-1, 1]) { g.save(); g.translate(0, 26 - k * 17); g.rotate(sx * 0.9); g.fillStyle = lite(k % 2 ? -0.16 : -0.24); g.beginPath(); g.ellipse(0, -15, 6.500 - k * 0.7, 15 - k * 1.5, 0, 0, 7); g.fill(); g.restore(); } });
  else if (kind === 'brick') { g.fillStyle = lite(0.45); g.fillRect(0, 0, w, w); for (let y = 0; y < 8; y++) for (let x = -1; x < 4; x++) { g.fillStyle = shade(c, (rnd((((x + 4) % 4) + y * 4) * 17) - 0.5) * 0.22); g.beginPath(); g.roundRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56, 5); g.fill(); } }
  else if (kind === 'panel') for (let x = 0; x < 6; x++) { const s = w / 6; g.fillStyle = shade(c, (rnd(x * 31) - 0.5) * 0.14); g.fillRect(x * s, 0, s, w); g.strokeStyle = 'rgba(110,65,25,.13)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x * s + k * s / 4, 0); g.lineTo(x * s + k * s / 4, w); g.stroke(); } g.fillStyle = 'rgba(90,50,20,.4)'; g.fillRect(x * s, 0, 4, w); }
  else if (kind === 'grid') { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, w); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); } }
}
function paintFloor(g, f) {
  const w = 512, k = f.k, rnd = (i) => { const q = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return q - Math.floor(q); }; g.fillStyle = f.a; g.fillRect(0, 0, w, w);
  if (k === 'tile') { g.strokeStyle = 'rgba(150,130,110,.35)'; g.lineWidth = 3; for (let i = 0; i <= 5; i++) { const q = i * w / 5; g.beginPath(); g.moveTo(q, 0); g.lineTo(q, w); g.moveTo(0, q); g.lineTo(w, q); g.stroke(); } }
  else if (k === 'ondol') { for (let i = 0; i < 700; i++) { g.fillStyle = i % 2 ? 'rgba(255,244,200,.16)' : 'rgba(170,120,40,.07)'; g.beginPath(); g.ellipse(rnd(i * 7) * w, rnd(i * 13) * w, 9, 5, rnd(i) * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(140,95,30,.32)'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, w); g.fillStyle = 'rgba(255,248,215,.4)'; g.fillRect(0, 3, w, 3); g.fillRect(3, 0, 3, w); }
  else if (k === 'herring') { const s = 32; g.lineWidth = 1.5; for (let y = -6; y < 20; y++) for (let x = -6; x < 20; x++) { const m = (((x - y) % 8) + 8) % 8; if (m !== 0 && m !== 4) continue; g.fillStyle = shade((x * 7 + y * 3) & 1 ? f.a : f.b, (rnd(((x + 16) % 16) * 16 + (y + 16) % 16) - 0.5) * 0.12); g.strokeStyle = 'rgba(100,60,25,.4)'; g.beginPath(); if (m === 0) g.rect(x * s, y * s, s * 4, s); else g.rect(x * s, y * s, s, s * 4); g.fill(); g.stroke(); } }
  else if (k === 'checker') { const s = w / 6; g.fillStyle = f.b; for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) if ((x + y) % 2) g.fillRect(x * s, y * s, s, s); }
  else if (k === 'carpet') for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(80,55,120,.1)'; g.fillRect(rnd(i * 7) * w, rnd(i * 11 + 5) * w, 2, 5); }
  else if (k === 'grass') for (let i = 0; i < 5000; i++) { g.strokeStyle = i % 3 ? f.b : shade(f.a, 0.2); g.lineWidth = 2; const x = rnd(i * 7) * w, y = rnd(i * 11 + 5) * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd(i * 3) - 0.5) * 8, y - 9); g.stroke(); }
  else if (k === 'marble') { g.lineCap = 'round'; for (let i = 0; i < 9; i++) { g.strokeStyle = i % 2 ? 'rgba(120,112,120,.16)' : 'rgba(160,150,150,.2)'; g.lineWidth = 1 + rnd(i * 3) * 4; let x = rnd(i * 71) * w, y = 0; g.beginPath(); g.moveTo(x, y); while (y < w) { y += 40; x += (rnd(i * 17 + y) - 0.35) * 60; g.lineTo(x, y); } g.stroke(); } g.strokeStyle = 'rgba(130,122,122,.45)'; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 256, 0); g.lineTo(i * 256, w); g.moveTo(0, i * 256); g.lineTo(w, i * 256); g.stroke(); } }
  else for (let i = 0; i < 8; i++) { g.fillStyle = shade(i % 2 ? f.b : f.a, (rnd(i * 53) - 0.5) * 0.06); g.fillRect(0, i * 64, w, 62); g.strokeStyle = 'rgba(120,70,30,.1)'; g.lineWidth = 1.5; for (let q = 1; q < 4; q++) { g.beginPath(); g.moveTo(0, i * 64 + q * 15); g.bezierCurveTo(170, i * 64 + q * 15 + 5, 340, i * 64 + q * 15 - 5, w, i * 64 + q * 15); g.stroke(); } g.fillStyle = 'rgba(120,70,30,.25)'; g.fillRect(0, i * 64 + 62, w, 2); g.fillRect((i * 157) % 512, i * 64, 2, 64); }
}
const wallTex = (c, kind) => canvasTex(512, 512, (g) => paintWall(g, c, kind), [1, 1]), floorTex = (f) => canvasTex(512, 512, (g) => paintFloor(g, f), [1, 1]);
// 고르기 그림: 진짜 무늬로 그린 작은 방 모서리
const swCache = {};
function surfPic(kind, k) { const id = kind + k; if (swCache[id]) return swCache[id]; const tile = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 512; draw(c.getContext('2d')); return c; };
  const c = document.createElement('canvas'); c.width = 168; c.height = 132; const g = c.getContext('2d'); g.beginPath(); g.roundRect(0, 0, 168, 132, 22); g.clip();
  if (kind === 'w') { const W = WALLS[k], z = 0.36, a = tile((q) => paintWall(q, W.l, W.p || 'dots')), b = tile((q) => paintWall(q, W.r, W.q || 'stripes')); g.setTransform(z, 0.13, 0, z, 0, -22); g.drawImage(a, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.moveTo(104, 0); g.lineTo(168, 0); g.lineTo(168, 132); g.lineTo(104, 132); g.clip(); g.drawImage(b, 104, 0, 184, 184); g.fillStyle = 'rgba(60,40,90,.05)'; g.fillRect(104, 0, 64, 132); g.restore(); g.fillStyle = '#' + new THREE.Color(W.door).getHexString(); g.beginPath(); g.roundRect(124, 52, 30, 90, 4); g.fill(); }
  else { const f = tile((q) => paintFloor(q, FLOORS[k])); g.setTransform(0.3, 0.13, -0.3, 0.13, 84, -2); g.drawImage(f, -300, -300); g.drawImage(f, 212, -300); g.drawImage(f, -300, 212); g.drawImage(f, 212, 212); }
  return (swCache[id] = c.toDataURL('image/webp', 0.85)); }
const shade = (h, k) => '#' + new THREE.Color(h).lerp(new THREE.Color(k > 0 ? 0xffffff : 0x000000), Math.abs(k)).getHexString();
function applySurfaces(r) {
  { const wc = hexOk(wearRaw(r).wallC) ? wearRaw(r).wallC : (WALLS[r.wall] || WALLS.sky).l; document.body.style.setProperty('--wall', wc); }
  const wr = wearRaw(r); for (const c of curtains) c.material.color.set(hexOk(wr.curtain) ? wr.curtain : '#ffc2d4'); let W = WALLS[r.wall] || WALLS.sky, F = FLOORS[r.floor] || FLOORS.wood; const pat = W;
  if (hexOk(wr.wallC)) W = { l: wr.wallC, r: shade(wr.wallC, 0.55), door: new THREE.Color(wr.wallC).offsetHSL(0.5, 0.1, -0.15).getHex() };
  if (hexOk(wr.floorC)) F = { a: wr.floorC, b: shade(wr.floorC, F.k === 'checker' ? 0.75 : -0.08), k: F.k };
  for (const [m, t] of [[wallMatL, wallTex(W.l, pat.p || 'dots')], [wallMatR, wallTex(W.r, pat.q || 'stripes')], [floorMat, floorTex(F)]]) { if (m.map) m.map.dispose(); m.map = t; m.needsUpdate = true; }
  skirtL.material.color.set(new THREE.Color(W.l).multiplyScalar(0.85)); skirtR.material.color.set(new THREE.Color(W.r).multiplyScalar(0.9));
  doorPanel.material.color.set(W.door);
}
function wallSnap(g, x, z) { const lim = N / 2; if (x + lim < z + lim) { g.position.set(-lim + T / 2 + 0.02, 0, THREE.MathUtils.clamp(z, -lim + 1.2, lim + G - 1.2)); g.rotation.y = Math.PI / 2; } else { g.position.set(THREE.MathUtils.clamp(x, -lim + 1.2, lim + G - 1.2), 0, -lim + T / 2 + 0.02); g.rotation.y = 0; } }
let tvVid = null, tvTexV = null, tvFor = null;
function stopTv() { if (tvVid) { tvVid.pause(); tvVid.removeAttribute('src'); tvVid.load(); } if (tvTexV) tvTexV.dispose(); tvVid = null; tvTexV = null; }
async function tvVideoFor(r) {
  const tv = itemMeshes.find((g) => g.userData.screen); stopTv(); tvFor = r.id;
  if (!tv || r.sample || !store.supports.feed || !r.id || r.id === 'draft') return;
  let list = []; try { list = await store.listFeed({ owner: r.id, kind: 'video', limit: 1 }); } catch (e) { return; }
  if (!list.length || tvFor !== r.id || !tv.parent) return;
  const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.loop = true; v.playsInline = true; v.src = list[0].url;
  try { await v.play(); } catch (e) { return; }
  if (tvFor !== r.id || !tv.parent) { v.pause(); return; }
  tvVid = v; tvTexV = new THREE.VideoTexture(v); tvTexV.colorSpace = THREE.SRGBColorSpace; tv.userData.screen.material = new THREE.MeshBasicMaterial({ map: tvTexV });
}
let camRoom = null;
function camHome() { const r = room(), k = r ? (r.salon ? 'salon:' + r.id : r.id) : null; if (k === camRoom) return; camRoom = k; if (topView) setTopView(false, true); topPhi = null; controls.minPolarAngle = 0.55; camSh = G / 2; controls.target.set(camSh, 1.4, camSh); camera.position.set(17 + camSh, 15, 17 + camSh); controls.update(); }
function rebuild() { const r = room(); { const g = r ? AREAS[sizeOf(r)].g : 0; if (g !== G) buildShell(g); } camHome();
  for (const c of [...roomGroup.children]) { roomGroup.remove(c); c.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  itemMeshes = []; lamps = []; spinners = []; blinkers = []; swimmers = []; flames = [];
  r.items.forEach((d, i) => {
    if (d.type && d.type[0] === '_') { const ph = new THREE.Group(); ph.userData.index = i; ph.userData.hidden = true; itemMeshes.push(ph); return; }
    const g = build(d.type, d.color, d); g.position.set(d.x, LIFTS.includes(d.y) && PROPS.includes(d.type) ? d.y : 0, d.z); g.rotation.y = d.r || 0; if (g.userData.wall) wallSnap(g, d.x, d.z); g.userData.index = i; roomGroup.add(g); itemMeshes.push(g);
    if (g.userData.lamp) lamps.push(g.userData.lamp); if (g.userData.spin) spinners.push(g.userData.spin); if (g.userData.blink) blinkers.push(...g.userData.blink); if (g.userData.swim) swimmers.push(g.userData.swim); if (g.userData.swimMany) swimmers.push(...g.userData.swimMany); if (g.userData.flames) flames.push(...g.userData.flames);
  });
  owner = minimi(r.shirt, r.hair, wearOf(r), r.mood); owner.position.set(0.3, 0, 1.0); owner.rotation.y = 0.35; roomGroup.add(owner); walk = null;
  pets = []; attachPet(owner, petOf(r), petNameOf(r));
  balloons = []; bloomFor(r);
  if (!r.sample && isBday(r)) { const ck = build('cake'); ck.position.set(-1.6, 0, 2.3); roomGroup.add(ck);
    [[0xff6b9a, -2.6, 2.6], [0x6bb8ff, -2.25, 2.9], [0xffd166, -2.9, 2.2], [0x9be3a8, 2.6, -2.4]].forEach(([c, x, z], i) => { const b = new THREE.Group(); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), new THREE.MeshStandardMaterial({ color: c, roughness: 0.35 })); ball.scale.set(1, 1.18, 1); ball.position.y = 2.6 + i * 0.25; b.add(ball); const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 2.3 + i * 0.25, 4), new THREE.MeshBasicMaterial({ color: 0xffffff })); str.position.y = (2.3 + i * 0.25) / 2 + 0.05; b.add(str); b.position.set(x, 0, z); b.userData.ph = i * 1.3; roomGroup.add(b); balloons.push(b); }); }
  visitor = null;
  if (view === 'surf' && state.me) { visitor = minimi(state.me.shirt, state.me.hair, wearOf(state.me), state.me.mood); visitor.position.set(2.3, 0, -2.6); visitor.rotation.y = 0.5; roomGroup.add(visitor); attachPet(visitor, petOf(state.me), petNameOf(state.me)); }
  else if (view === 'surf' && state.draft) { visitor = minimi(state.draft.shirt, state.draft.hair, null, ''); visitor.position.set(2.3, 0, -2.6); visitor.rotation.y = 0.5; roomGroup.add(visitor); } // 방 없는 손님도 미니미로 구경해요
  tvVideoFor(r);
  weatherNow = weatherOf(r); viewNow = viewOf(r); drawSky(clock ? clock.getElapsedTime() : 0, night);
  applySurfaces(r); drawSign(r.name || '내 방', r); setPhoto(store.photoUrl(r)); setNight(night);
  for (const gm of ghosts.values()) if (!gm.isOwner && gm.mesh.parent) gm.mesh.parent.remove(gm.mesh);
  ghosts.clear(); if (liveRoom && liveRoom === r.id) applyLive();
  drawStays(); buildHotspots(); renderUI();
}


// =============== hotspots ===============
const labelLayer = document.getElementById('labels');
let hotspots = [];
function nameTag(m, name, cls) { const r = room(); if (!r || !r.salon) return; const el = document.createElement('div'); el.className = 'nameTag' + (cls ? ' ' + cls : ''); el.textContent = name; labelLayer.appendChild(el); hotspots.push({ el, pos: new THREE.Vector3(0, 2.95, 0), obj: m }); }
function buildHotspots() {
  labelLayer.innerHTML = ''; hotspots = [];
  if (view === 'surf' && room() && room().salon) { if (owner) nameTag(owner, '문지기', 'host'); if (visitor) nameTag(visitor, state.me ? state.me.name : '손님(나)', 'mine'); for (const gm of ghosts.values()) nameTag(gm.mesh, gm.name || '이웃'); return; }
  if ((view !== 'me' && view !== 'surf') || tryOn) return;
  const r = room(); if (!r) return; stayTags();
  const pin = (icon, label, n, pos, fn, on) => { const b = document.createElement('button'); b.className = 'pin' + (on ? ' on' : ''); b.setAttribute('aria-label', label); b.innerHTML = `${ic(icon)}${n ? `<i>${n > 99 ? '99+' : n}</i>` : ''}<span>${esc(label)}</span>`; b.addEventListener('click', fn); labelLayer.appendChild(b); hotspots.push({ el: b, pos }); };
  const mk = (label, pos, fn, cls, obj) => { const b = document.createElement(fn ? 'button' : 'div'); b.className = cls || 'tag'; b.textContent = label; if (fn) b.addEventListener('click', fn); labelLayer.appendChild(b); hotspots.push({ el: b, pos, obj }); };
  const n = view === 'me' ? state.myNotes.length : state.notes.length; drawDoorNotes(r.sample ? (r.notes || []) : view === 'me' ? state.myNotes : state.notes);
  pin('pen', `방명록 쪽지 ${n}개`, n, new THREE.Vector3((dx0 + dx1) / 2, dh + 0.95, -N / 2), openNotes);
  const has = !!store.photoUrl(r) && (r.photoDay === store.today() || !!r.photoLocal);
  const cap = has ? capOf(r) : '';
  if (has || view === 'me') pin('frame', has ? (cap ? `오늘의 한 장 “${cap}”` : '오늘의 한 장') : '오늘의 한 장 남기기', 0, new THREE.Vector3(-3.3, 5.6, -N / 2), () => {
    if (view === 'me') { if (has) { openSheet('오늘의 한 장', cap ? `“${cap}”` : '사진에 한 줄을 붙여 보세요.', '<div class="actions"><button class="btn primary" id="phCap">한 줄 쓰기</button><button class="btn" id="phNew">사진 바꾸기</button></div>'); $('phCap').onclick = askCaption; $('phNew').onclick = () => { sheet.classList.remove('open'); pickPhoto(); }; } else pickPhoto(); }
    else openSheet('오늘의 한 장', has ? (cap ? `${r.name}님: “${cap}”` : `${r.name}님이 오늘 남긴 사진이 액자에 걸려 있어요.`) : `${r.name}님은 아직 오늘의 한 장을 안 남겼어요.`);
  });
  if (store.supports.gallery && !r.sample) pin('photo', '사진첩', 0, new THREE.Vector3(-N / 2 + 0.2, 5.4, 0), () => openGallery(r));
  const ex = state.extras.id === r.id ? state.extras : { diaries: [], pyeongs: [] };
  const spotOf = (type) => { const i = r.items.findIndex((d) => d.type === type); if (i < 0 || !itemMeshes[i] || !itemMeshes[i].userData.spot) return null; const g = itemMeshes[i]; return g.userData.spot.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), g.rotation.y).add(g.position); };
  const shelf = spotOf('shelf'); if (shelf && store.supports.diary && !r.sample) pin('book', `다이어리 ${ex.diaries.length}편`, ex.diaries.length, shelf, () => openDiary(r));
  const tt = spotOf('turntable'); const song = (bgm.BGMS[r.bgm || 'lofi'] || bgm.BGMS.lofi).name;
  if (tt) pin('disc', bgm.playing() !== 'off' ? `${song} 끄기` : `${song} 틀기`, 0, tt, () => toggleMusic(), bgm.playing() !== 'off');
  if (r.mood) mk(r.mood, new THREE.Vector3(0, 3.1, 0), null, 'bubble', owner);
  if (store.supports.feed && !r.sample && r.id) { const rid = r.id; hasStory(rid).then((has) => { if (!has || !room() || room().id !== rid || !owner) return; mk('새 스토리', new THREE.Vector3(0, r.mood ? 3.75 : 3.1, 0), () => openStory(rid), 'tag story', owner); }); }
}
async function openGallery(r) {
  openSheet(`${r.name}의 사진첩`, '그동안 남긴 오늘의 한 장이에요.', '<p class="muted">불러오는 중…</p>');
  try {
    const list = await store.listPhotos(r.id);
    sheetExtra.innerHTML = list.length ? `<div class="gallery">${list.map((p) => `<figure><img src="${esc(p.url)}" alt="${esc(p.day)}의 한 장" loading="lazy"><figcaption>${esc(p.day)}</figcaption></figure>`).join('')}</div>` : `<p class="muted">${view === 'me' ? '아직 사진이 없어요. 오늘의 한 장을 남겨 보세요.' : '아직 사진이 없어요.'}</p>`;
  } catch (e) { sheetExtra.innerHTML = '<p class="muted">사진첩을 불러오지 못했어요.</p>'; }
}

// =============== sheets & toast ===============
const sheet = document.getElementById('sheet');
const sheetTitle = document.getElementById('sheetTitle'), sheetBody = document.getElementById('sheetBody'), sheetExtra = document.getElementById('sheetExtra');
let lastFocus = null;
function openSheet(title, body, extraHTML = '') { if (!sheet.classList.contains('open')) lastFocus = document.activeElement; sheetTitle.textContent = noEmo(title); sheetBody.textContent = body; sheetExtra.innerHTML = extraHTML; sheet.classList.add('open'); sheetTitle.tabIndex = -1; setTimeout(() => { if (!sheet.contains(document.activeElement)) sheetTitle.focus({ preventScroll: true }); }, 30); }
document.getElementById('sheetClose').addEventListener('click', () => sheet.classList.remove('open'));
const toastEl = document.getElementById('toast'); let toastT;
let toastLock = 0;
window.addEventListener('doory-bad', () => { toastLock = 0; toast('고운 말로 적어 주세요 🙏'); toastLock = Date.now() + 1800; });
function toast(msg) { if (Date.now() < toastLock) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 2400); }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ago = (t) => { if (!t) return ''; const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? '방금' : m < 60 ? m + '분 전' : m < 1440 ? Math.floor(m / 60) + '시간 전' : Math.floor(m / 1440) + '일 전'; };
let doodleDirty = false;
function setupDoodle() {
  const cv = $('dwCv'), g = cv.getContext('2d'); doodleDirty = false; let pen = '#2b2340', down = false, last = null;
  g.fillStyle = '#fffdf6'; g.fillRect(0, 0, cv.width, cv.height); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 7;
  const pt = (e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) * cv.width / b.width, (e.clientY - b.top) * cv.height / b.height]; };
  cv.onpointerdown = (e) => { down = true; last = pt(e); cv.setPointerCapture(e.pointerId); g.fillStyle = pen; g.beginPath(); g.arc(last[0], last[1], 3.5, 0, 7); g.fill(); doodleDirty = true; };
  cv.onpointermove = (e) => { if (!down) return; const p = pt(e); g.strokeStyle = pen; g.beginPath(); g.moveTo(last[0], last[1]); g.lineTo(p[0], p[1]); g.stroke(); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { down = false; };
  for (const b of document.querySelectorAll('[data-pen]')) b.onclick = () => { pen = b.dataset.pen; for (const x of document.querySelectorAll('[data-pen]')) x.classList.toggle('on', x === b); };
  $('dwClear').onclick = () => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, cv.width, cv.height); doodleDirty = false; };
}
const STICKERS = ['💗', '✨', '🌸', '🍀', '☕', '🎵', '😆', '🥹', '👍', '🔥'];
let noteColor = 0;
const safeColor = (c) => (NOTE_COLORS.includes(c) ? c : NOTE_COLORS[0]);

const notesPre = new Map();
async function loadNotes(r) {
  if (r.sample) { const extra = await store.getNotes(r.id); return [...extra, ...r.notes]; }
  const c = notesPre.get(r.id); notesPre.delete(r.id); if (c && Date.now() - c.at < 30000) { try { return await c.p; } catch (e) {} }
  return store.getNotes(r.id);
}
function openKeys() {
  const rows = [['방 꾸미기(가구 고른 뒤)', [['방향키', '옮기기 (Shift: 크게)'], ['Q / E', '조금씩 돌리기 (Shift: 45°)'], ['R', '90° 돌리기'], ['Ctrl+Z', '되돌리기'], ['Esc', '고르기 풀기']]], ['파도타기', [['→', '다음 방'], ['←', '이전 방']]], ['피드', [['↓ / J', '다음 글'], ['↑ / K', '이전 글'], ['L', '좋아요'], ['M', '소리 켜기·끄기'], ['Esc', '피드 닫기']]], ['어디서나', [['?', '이 단축키 보기'], ['Esc', '열린 창 닫기']]]];
  openSheet('⌨️ 단축키', '컴퓨터 키보드로 더 빠르게 써 보세요. 휴대폰은 두 번 톡톡·길게 누르기·밀기를 쓰고, 가구는 두 손가락으로 돌려요.', rows.map(([t, ks]) => `<p class="bellHead">${t}</p><div class="keyList">${ks.map(([k, d]) => `<div><kbd>${esc(k)}</kbd><span>${esc(d)}</span></div>`).join('')}</div>`).join(''));
}
document.addEventListener('keydown', (e) => { if (e.key !== '?' || e.ctrlKey || e.metaKey || e.altKey) return; const t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; e.preventDefault(); openKeys(); });
var surfBack = [];
{ // Day 136: 파도타기 카드 좌우로 밀어 넘기기
  const cardEl = document.getElementById('card'); let sx = 0, sy = 0, st = 0;
  document.addEventListener('keydown', (e) => { if (view !== 'surf' || sheet.classList.contains('open') || e.altKey || e.ctrlKey || e.metaKey) return; const t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; if (!document.getElementById('feed').hidden) return;
    if (e.key === 'ArrowRight') { const b = document.getElementById('sNext'); if (b) { e.preventDefault(); b.click(); } } else if (e.key === 'ArrowLeft') { const b = document.getElementById('sPrev'); if (b) { e.preventDefault(); b.click(); } } });
  cardEl.addEventListener('touchstart', (e) => { if (view !== 'surf' || e.touches.length !== 1) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now(); }, { passive: true });
  cardEl.addEventListener('touchend', (e) => { if (view !== 'surf' || !st) return; const t = e.changedTouches[0]; const dx = t.clientX - sx, dy = t.clientY - sy; st = 0; if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return; if (e.target.closest('input,textarea,.hubRow,.chips')) return;
    if (dx < 0) { const b = document.getElementById('sNext'); if (b) b.click(); } else { const b = document.getElementById('sPrev'); if (b) b.click(); else toast('처음 본 방이에요'); } }, { passive: true });
}
function prefetchNext() { // 파도타기 다음 방 쪽지·사진을 미리 받아 두기
  if (view !== 'surf' || !state.others.length) return; const nx = state.others[(state.visitIndex + 1) % state.others.length]; if (!nx || nx.sample || notesPre.has(nx.id)) return;
  const p = store.getNotes(nx.id); p.catch(() => {}); notesPre.set(nx.id, { p, at: Date.now() }); if (notesPre.size > 6) notesPre.delete(notesPre.keys().next().value);
  try { const u = store.photoUrl(nx); if (u) { const im = new Image(); im.decoding = 'async'; im.src = u; } } catch (e) {}
}
let roomNotesW = null;
function watchGuestNotes(r) {
  if (!store.watchRoomNotes || r.sample || (roomNotesW && roomNotesW.id === r.id)) return;
  if (roomNotesW) roomNotesW.off(); let t = null;
  const off = store.watchRoomNotes(r.id, () => { clearTimeout(t); t = setTimeout(async () => { const cur = room(); if (!cur || cur.id !== r.id || view === 'me') { off(); if (roomNotesW && roomNotesW.id === r.id) roomNotesW = null; return; }
    try { state.notes = await loadNotes(cur); } catch (e) { return; } buildHotspots(); renderUI();
    if (sheet.classList.contains('open') && sheetTitle.textContent === `${cur.name}님의 방명록`) { const a = document.activeElement; if (!(a && sheetExtra.contains(a) && /INPUT|TEXTAREA/.test(a.tagName))) { const y = sheetExtra.scrollTop; openNotes().then(() => { sheetExtra.scrollTop = y; }); } } }, 400); });
  roomNotesW = { id: r.id, off };
}
function noteStick(color, text) {
  if (reduce.matches) return; const el = document.createElement('div'); el.className = 'noteStick'; el.setAttribute('aria-hidden', 'true'); el.style.background = safeColor(color); el.textContent = text; document.body.appendChild(el); setTimeout(() => el.remove(), 1500);
}
async function openNotes() {
  const r = room(); if (!r) return;
  const mine = view === 'me'; if (!mine) watchGuestNotes(r);
  openSheet(mine ? '내 방명록' : `${r.name}님의 방명록`, mine ? '놀러 온 사람들이 문에 붙이고 간 쪽지예요.' : '문에 한 줄 쪽지를 붙이고 가요. 방명록에 남아요.', '<p class="muted">쪽지를 불러오는 중…</p>');
  let list;
  try { list = (mine ? state.myNotes : (state.notes = await loadNotes(r))).filter((n) => !state.blocked.has(n.by)); list = [...list.filter((n) => n.pinned).slice(0, 1), ...list.filter((n) => !n.pinned)]; } catch (e) { sheetExtra.innerHTML = '<p class="muted">쪽지를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; }
  const myId = store.info().uid;
  const items = list.length ? list.map((n) => `<div class="note${n.pinned ? ' pinned' : ''}" style="background:${safeColor(n.c)}"><b>${n.pinned ? '📌 ' : ''}${esc(n.who)} <span>${esc(ago(n.at))}</span></b>${esc(n.text)}${n.reply ? `<p class="noteReply">↳ ${esc(r.name)}: ${esc(n.reply)}</p>` : ''}${mine && n.id && !r.sample && store.supports.feed ? `<button class="peel replyBtn" data-reply="${esc(n.id)}">${n.reply ? '답글 고치기' : '답글'}</button><button class="peel replyBtn" data-pin="${esc(n.id)}" aria-pressed="${n.pinned}">${n.pinned ? '고정 풀기' : '고정'}</button>` : ''}${n.doodle ? `<img class="noteDoodle" src="${esc(n.doodle)}" alt="${esc(n.who)}님이 그린 그림" loading="lazy">` : ''}${n.id && (mine || n.by === myId) && !r.sample ? `<button class="peel" data-peel="${esc(n.id)}" aria-label="쪽지 떼기">떼기</button>` : ''}${n.id && n.by && n.by !== myId && !r.sample && store.supports.report ? `<button class="peel repNote" data-nrep="${esc(n.id)}" aria-label="${esc(n.who)}님 쪽지 신고">신고</button>` : ''}</div>`).join('') : `<p class="muted">${mine ? '아직 붙은 쪽지가 없어요. 친구에게 내 방을 알려 보세요.' : '아직 붙은 쪽지가 없어요. 첫 쪽지를 남겨 보세요.'}</p>`;
  const form = mine ? '' : state.me && wearRaw(r).notesFriends && !isFriend(r.id) ? '<p class="muted">이 방은 열쇠친구만 쪽지를 붙일 수 있어요. 열쇠친구를 신청해 보세요!</p>' : !state.me ? '<div class="actions"><button class="btn primary" id="joinFromNote">내 방 만들고 쪽지 남기기</button></div>' : `<form id="noteForm" class="noteForm">${greetStamp() ? `<button type="button" class="nyStamp" id="nyStamp">${greetStamp()[0]}</button>` : ''}<label for="noteInput">한 줄 쪽지 (40자)</label><div class="stickers" aria-label="스티커">${STICKERS.map((e) => `<button type="button" data-stk="${e}">${e}</button>`).join('')}</div><div class="ncPick" aria-label="쪽지 색">${NOTE_COLORS.map((c, i) => `<button type="button" data-nc="${i}" class="${i === noteColor ? 'on' : ''}" style="background:${c}" aria-label="쪽지 색 ${i + 1}"></button>`).join('')}</div>${store.supports.feed ? `<button type="button" class="linkBtn" id="dwToggle">그림으로 남기기</button><div class="doodle" id="dwPad" hidden><canvas id="dwCv" width="600" height="360" aria-label="그림 그리는 칸"></canvas><div class="dwTools">${['#2b2340', '#ff4f86', '#2a66cc', '#5fb35a', '#ffb000'].map((c, i) => `<button type="button" data-pen="${c}" class="${i ? '' : 'on'}" style="background:${c}" aria-label="펜 색 ${i + 1}"></button>`).join('')}<button type="button" class="btn" id="dwClear">다시</button></div></div>` : ''}<div class="row"><input id="noteInput" maxlength="40" placeholder="문에 붙일 말을 적어요" autocomplete="off"><button class="btn primary" type="submit">붙이기</button></div></form>`;
  sheetExtra.innerHTML = `${mine && store.myWrittenNotes && !r.sample ? `<div class="actions">${store.supports.dm ? `<button class="btn dmBtn" id="goDm">1:1 대화${dmTotal() ? `<b class="dmN">${dmTotal()}</b>` : ''}</button>` : ''}<button class="btn" id="myWritten">내가 남긴 쪽지</button></div>` : ''}<div class="notes">${items}</div>${form}`;
  { const dayOf = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; }, today = dayOf(Date.now()), yest = dayOf(Date.now() - 864e5); let prev = null;
    [...sheetExtra.querySelectorAll('.notes > .note')].forEach((el, i) => { const n = list[i]; if (!n || n.pinned || !n.at) return; const k = dayOf(n.at); if (k === prev) return; prev = k; const d = new Date(n.at); const h = document.createElement('div'); h.className = 'noteDay'; h.textContent = k === today ? '오늘' : k === yest ? '어제' : `${d.getMonth() + 1}월 ${d.getDate()}일`; el.before(h); }); }
  if ($('goDm')) $('goDm').onclick = () => { const un = state.ilchon.friends.filter((f) => dmN(f.other)); if (un.length === 1) openDm(un[0].other); else openIlchons(); };
  if ($('myWritten')) $('myWritten').onclick = async () => { openSheet('내가 남긴 쪽지', '다른 방 문에 붙이고 온 쪽지예요. 누르면 그 방으로 가요.', '<p class="muted">불러오는 중…</p>'); let l = []; try { l = await store.myWrittenNotes(); } catch (e) { sheetExtra.innerHTML = '<p class="muted">불러오지 못했어요.</p>'; return; }
    sheetExtra.innerHTML = l.length ? l.map((n) => `<button class="ilRow wrRow" data-go="${esc(n.room)}"><div><b>${esc(n.roomName)}님 방</b><span>${esc(ago(n.at))}</span><p>${esc(n.text)}</p>${n.reply ? `<p class="noteReply">↳ ${esc(n.reply)}</p>` : ''}</div></button>`).join('') : '<p class="muted">아직 남긴 쪽지가 없어요. 파도타기로 놀러 가 볼까요?</p>';
    for (const b of sheetExtra.querySelectorAll('[data-go]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.go); }; };
  if (store.noteHearts && !r.sample && list.length) {
    const ns = [...sheetExtra.querySelectorAll('.note')];
    store.noteHearts(list.map((n) => n.id)).then((h) => { ns.forEach((el, i) => { const n = list[i]; if (!n || !n.id) return; const on = h.mine.has(String(n.id)), c = h.n[n.id] || 0; const b = document.createElement('button'); b.className = 'heartBtn' + (on ? ' on' : ''); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', `하트 ${c}개`); b.innerHTML = `${on ? '♥' : '♡'} <span>${c}</span>`;
      if (!state.me) b.disabled = true;
      b.onclick = async () => { const nowOn = b.getAttribute('aria-pressed') !== 'true'; const sp = b.querySelector('span'); const cnt = +sp.textContent + (nowOn ? 1 : -1); b.setAttribute('aria-pressed', nowOn); b.classList.toggle('on', nowOn); b.firstChild.textContent = nowOn ? '♥ ' : '♡ '; sp.textContent = cnt; b.setAttribute('aria-label', `하트 ${cnt}개`);
        try { await store.heartNote(n.id, nowOn); } catch (e) { toast('하트를 누르지 못했어요'); } };
      el.appendChild(b); }); }).catch(() => {});
  }
  if (state.me) for (const el of sheetExtra.querySelectorAll('.notes > .note')) { let last = 0; el.addEventListener('pointerup', (e) => { if (e.target.closest('button,a')) return; const now = Date.now(); if (now - last < 300) { last = 0; const hb = el.querySelector('.heartBtn'); if (hb && hb.getAttribute('aria-pressed') !== 'true') hb.click(); const h = document.createElement('span'); h.className = 'cmPop'; h.setAttribute('aria-hidden', 'true'); h.textContent = '♥'; el.appendChild(h); setTimeout(() => h.remove(), 700); } else last = now; }); }
  for (const b of sheetExtra.querySelectorAll('[data-peel]')) b.onclick = async () => {
    b.disabled = true;
    try { await store.deleteNote(r.id, b.dataset.peel); const keep = (x) => String(x.id) !== b.dataset.peel; if (mine) state.myNotes = state.myNotes.filter(keep); else state.notes = state.notes.filter(keep); buildHotspots(); renderUI(); openNotes(); toast('쪽지를 뗐어요'); }
    catch (e) { b.disabled = false; toast('쪽지를 떼지 못했어요'); }
  };
  for (const b of sheetExtra.querySelectorAll('[data-nrep]')) b.onclick = () => askReport('note', b.dataset.nrep, '이 쪽지');
  const jn = document.getElementById('joinFromNote'); if (jn) jn.onclick = () => joinFirst(r.id);
  for (const b of sheetExtra.querySelectorAll('[data-stk]')) b.onclick = () => { const i = $('noteInput'); if (!i) return; if (i.value.length + 2 <= 40) i.value += b.dataset.stk; i.focus(); };
  const ni = $('noteInput'); let np = null;
  if (ni && state.me) { np = document.createElement('div'); np.className = 'notePrev'; np.setAttribute('aria-hidden', 'true'); ni.closest('form').insertBefore(np, ni.closest('form').firstChild); }
  const updPrev = () => { if (!np) return; np.style.background = safeColor(NOTE_COLORS[noteColor]); np.innerHTML = `<b>${esc(state.me.name)} → ${esc(r.name)}님 문에 붙을 모습</b>${esc(ni.value || '여기에 쪽지가 보여요')}`; };
  if (ni) { const cnt = document.createElement('small'); cnt.className = 'noteCnt'; cnt.setAttribute('aria-live', 'polite'); ni.closest('.row').after(cnt); const upCnt = () => { const left = 40 - ni.value.length; cnt.textContent = `${ni.value.length}/40${left <= 5 ? ` · ${left}자 남았어요` : ''}`; cnt.classList.toggle('warn', left <= 5); }; ni.addEventListener('input', upCnt); upCnt(); ni.addEventListener('input', updPrev); updPrev(); }
  for (const b of sheetExtra.querySelectorAll('[data-stk]')) b.addEventListener('click', updPrev);
  for (const b of sheetExtra.querySelectorAll('[data-nc]')) b.onclick = () => { noteColor = +b.dataset.nc; updPrev(); for (const x of sheetExtra.querySelectorAll('[data-nc]')) x.classList.toggle('on', x === b); };
  if (list.length > 8) { const sb = document.createElement('input'); sb.type = 'search'; sb.className = 'noteSearch'; sb.placeholder = '쪽지 찾기 (이름·내용)'; sb.setAttribute('aria-label', '방명록 쪽지 찾기'); const box = sheetExtra.querySelector('.notes'); box.before(sb); const els = [...box.querySelectorAll('.note')]; sb.oninput = () => { const q = sb.value.trim().toLowerCase(); els.forEach((el, i) => { const n = list[i]; el.hidden = !!q && !(`${n.who} ${n.text} ${n.reply || ''}`.toLowerCase().includes(q)); }); }; }
  for (const b of sheetExtra.querySelectorAll('[data-pin]')) b.onclick = async () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.disabled = true; try { await store.pinNote(b.dataset.pin, on); state.myNotes = state.myNotes.map((n) => ({ ...n, pinned: on && String(n.id) === b.dataset.pin })); openNotes(); toast(on ? '쪽지를 맨 위에 고정했어요' : '고정을 풀었어요'); } catch (e) { b.disabled = false; toast('고정하지 못했어요'); } };
  for (const b of sheetExtra.querySelectorAll('[data-reply]')) b.onclick = () => { const n = list.find((x) => String(x.id) === b.dataset.reply); openSheet(`${n.who}님 쪽지에 답글`, `"${n.text}"`, `<form id="rpF" class="noteForm"><label for="rpIn">답글 (60자)</label><div class="row"><input id="rpIn" maxlength="60" value="${esc(n.reply || '')}" autocomplete="off" placeholder="와줘서 고마워!"><button class="btn primary" type="submit">남기기</button></div></form>`); $('rpF').addEventListener('submit', async (e) => { e.preventDefault(); try { await store.replyNote(n.id, $('rpIn').value.trim()); n.reply = $('rpIn').value.trim(); toast('답글을 남겼어요'); openNotes(); } catch (err) { toast('답글을 남기지 못했어요'); } }); };
  if ($('dwToggle')) { $('dwToggle').onclick = () => { const pad = $('dwPad'); pad.hidden = !pad.hidden; if (!pad.hidden) setupDoodle(); }; }
  const f = document.getElementById('noteForm');
  const nyb = document.getElementById('nyStamp'); if (nyb) nyb.onclick = () => { const inp = document.getElementById('noteInput'); inp.value = greetStamp()[1]; inp.dispatchEvent(new Event('input')); bgm.jingle('bells'); f.requestSubmit ? f.requestSubmit() : f.querySelector('button[type=submit]').click(); };
  if (f) f.addEventListener('submit', async (e) => {
    e.preventDefault(); const inp = document.getElementById('noteInput'); let v = inp.value.trim(); const drew = doodleDirty; if (!v && !drew) return; if (!v) v = '🎨 그림 쪽지';
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try { let doodle = null; if (drew) { const blob = await new Promise((res) => $('dwCv').toBlob(res, 'image/png')); doodle = await store.uploadMedia(blob, 'doodle'); } await store.addNote(r.id, { who: state.me.name, text: v, c: NOTE_COLORS[noteColor], doodle }); noteStick(NOTE_COLORS[noteColor], v); doodleDirty = false; toast(`${r.name}님 방 문에 쪽지를 붙였어요`); state.notes = await loadNotes(r); buildHotspots(); openNotes(); }
    catch (err) { btn.disabled = false; toast(err && err.code === 'quota_exceeded' ? '저장 공간이 가득 찼어요' : '쪽지를 붙이지 못했어요'); }
  });
}

// =============== today photo ===============
const fileIn = document.getElementById('photoInput');
function pickPhoto() { fileIn.value = ''; fileIn.click(); }
fileIn.addEventListener('change', () => {
  const f = fileIn.files && fileIn.files[0]; if (!f || !state.me) return;
  const img = new Image(); const url = URL.createObjectURL(f);
  img.onload = () => {
    const c = document.createElement('canvas'); const W = 720, Hh = 572; c.width = W; c.height = Hh; const g = c.getContext('2d');
    const s = Math.max(W / img.width, Hh / img.height); g.drawImage(img, (W - img.width * s) / 2, (Hh - img.height * s) / 2, img.width * s, img.height * s);
    URL.revokeObjectURL(url);
    const dataUrl = c.toDataURL('image/jpeg', 0.82);
    c.toBlob(async (blob) => {
      toast('액자에 거는 중…');
      try {
        const r = await store.uploadPhoto(blob, dataUrl);
        Object.assign(state.me, { photoId: r.photoId || null, photoPath: r.photoPath || null, photoLocal: r.photoLocal || null, photoDay: store.today() });
        if (r.photoPath) store.addPhotoHistory(r.photoPath).then(loadStreak).catch(() => {});
        setCaption(''); await save(true); if (view !== 'me') { view = 'me'; } rebuild(); askCaption();
      } catch (e) { toast('사진을 올리지 못했어요'); }
    }, 'image/jpeg', 0.82);
  };
  img.onerror = () => toast('이 파일은 사진으로 열 수 없어요');
  img.src = url;
});

// =============== UI ===============
const $ = (id) => document.getElementById(id);
// Day 160: 꾸미기 평면도 보기(위에서 내려다보기)
// Day 162: 처음 꾸미는 사람에게 3단계 말풍선(방을 가리지 않게 위쪽, 건너뛰기 가능)
function decoCoach() { if (pref('decoTips') === '1' || document.getElementById('decoCoach')) return;
  const isTouch = matchMedia('(pointer: coarse)').matches;
  const steps = [['1', '가구를 누르고 ‘옮기기’를 눌러야 움직여요'], ['2', '잘못 놓았으면 되돌리기를 누르세요'], ['3', '아래 바는 손가락으로 끌어 올리고 내려요']];
  let k = 0; const b = document.createElement('div'); b.id = 'decoCoach'; b.setAttribute('role', 'status');
  const draw = () => { b.innerHTML = `<p>${steps[k][1]}</p><button type="button" class="ccSkip" data-cc="skip" aria-label="안내 닫기">${ic('x')}</button><button type="button" class="ccNext" data-cc="next">${k + 1}/${steps.length} ${k === steps.length - 1 ? '알겠어요' : '다음'}</button>`;
    b.querySelector('[data-cc=next]').onclick = () => { if (++k >= steps.length) done(); else draw(); }; b.querySelector('[data-cc=skip]').onclick = done; };
  const done = () => { setPref('decoTips', '1'); b.remove(); };
  draw(); document.body.appendChild(b);
}
var moreOpen = false; // Day 161: 자주 안 쓰는 꾸미기 도구는 ⋯ 안에
// Day 171: 아래 카드가 커지면 방을 그만큼 위로 올려서 안 가리게
var lift = 0, liftWant = 0, liftAt = 0, liftView = '', liftMini = null;
const sideDeco = () => view === 'decorate' && innerWidth >= 900; let sideX = 0; // 넓은 화면에선 꾸미기 창을 오른쪽에
function measureLift() { if (sideDeco()) return stage.clientHeight * 0.02; const st = stage.getBoundingClientRect(), h = st.height; if (!h) return 0; const base = h * (st.width < 520 ? 0.07 : 0.06), card = $('card'); if (!card || !['me', 'surf', 'decorate', 'onboard'].includes(view)) return base;
  const had = camera.view && camera.view.enabled ? { ...camera.view } : null; camera.clearViewOffset(); camera.updateMatrixWorld(); const k = N / 2, kg = k + G; let top = Infinity, bot = -Infinity; const v = new THREE.Vector3();
  for (const [x, y, z] of [[-k, H, -k], [kg, H, -k], [-k, H, kg], [kg, 0, kg], [-k, 0, kg], [kg, 0, -k]]) { roomGroup.localToWorld(v.set(x, y, z)).project(camera); const py = (1 - v.y) / 2 * h; top = Math.min(top, py); bot = Math.max(bot, py); }
  if (had) camera.setViewOffset(had.fullWidth, had.fullHeight, had.offsetX, had.offsetY, had.width, had.height);
  const eb = document.querySelector('.emoteBar'), er = eb && eb.getBoundingClientRect(); const cr = card.getBoundingClientRect(), up = view !== 'decorate' && (cardStop[cardKey()] ?? 1) === 2 && cardH[1] ? cr.bottom - cardH[1] : cr.top; const floor = up - st.top + (view === 'onboard' || view === 'decorate' ? -4 : 6);
  const cc = document.getElementById('decoCoach'), head = cc ? cc.getBoundingClientRect().bottom - st.top + 8 : 84;
  if (view !== 'onboard' && view !== 'decorate' && bot - top <= floor - head) return (top + bot) / 2 - (head + floor) / 2; // 남는 자리가 있으면 가운데
  return Math.max(base, Math.min(bot - floor, top - head)); }
function stepLift(dt) { const n = performance.now(); if (dragging || twist) return; if (n > liftAt) { liftAt = n + 300; if (previewK < 0.01 && !duoFocus) { const m = measureLift(); liftWant = view === 'decorate' && liftView === 'decorate' && liftMini === cardStop.decorate + (moveOn ? 9 : 0) ? Math.max(liftWant, m) : m; liftView = view; liftMini = cardStop.decorate + (moveOn ? 9 : 0); } else liftWant = stage.clientHeight * (stage.clientWidth < 520 ? 0.07 : 0.06); } if (Math.abs(liftWant - lift) < 0.4) { if (lift === liftWant && camera.view && camera.view.offsetY === lift && camera.view.enabled && camera.view.offsetX === sideX && sideX === (sideDeco() ? 190 : 0)) return; lift = liftWant; } else lift = reduce.matches ? liftWant : lift + (liftWant - lift) * Math.min(1, dt * 7);
  const w = stage.clientWidth, h = stage.clientHeight; { const x = sideDeco() ? 190 : 0; sideX = Math.abs(x - sideX) < 0.5 || reduce.matches ? x : sideX + (x - sideX) * Math.min(1, dt * 7); } camera.setViewOffset(w, h, sideX, lift, w, h); }
var topView = false, topPhi = null; const topSph = new THREE.Spherical();
function setTopView(on, quiet) { if (on === topView) return; topView = on; if (on) { topSph.setFromVector3(camera.position.clone().sub(controls.target)); topPhi = topSph.phi; controls.minPolarAngle = 0.01; } if (!quiet) toast(on ? '🗺 위에서 내려다봐요. 가구 놓기가 쉬워요' : '🧊 원래 각도로 돌아왔어요'); if (view === 'decorate') renderUI(); }
function stepTopView(dt) { const goal = topView ? 0.02 : topPhi; if (goal == null) return; topSph.setFromVector3(camera.position.clone().sub(controls.target)); const d = goal - topSph.phi; if (Math.abs(d) < 0.003) { if (!topView && topPhi != null) { controls.minPolarAngle = 0.55; topPhi = null; } return; }
  topSph.phi += d * Math.min(1, dt * 6); camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(topSph)); camera.lookAt(controls.target); }
let decoTab = 'items', armedPreset = null, previewK = 0; let PREV_Y = -3.3, PREV_Z = 1.0;
function setCounter(c) { $('counterT').textContent = `TODAY ${c.today}`; $('counterA').textContent = `TOTAL ${c.total.toLocaleString()}`; }
async function refreshCounts() {
  const r = room(); if (!r) return;
  const id = r.id;
  try { const c = await store.counts(id); if (room() && room().id === id) { state.counts = c; setCounter(c); renderUI(); } if (state.me && id === state.me.id) checkLevelUp(c.total); } catch (e) {}
}
function swatches(list, cur, attr) { return list.map((c) => `<button class="dot ${c === cur ? 'sel' : ''}" data-${attr}="${c}" style="background:${hex(c)}" aria-label="색 고르기"></button>`).join(''); }
var moveOn = false, moveBase = null, moveSt = null;
// Day 188: 아래 카드 — 세 칸(낮게·기본·높게). 손가락을 그대로 따라오고, 놓으면 가까운 칸에 착
var cardStop = { me: 1, surf: 1, salon: 1, decorate: 1 }, cardDrag = null, cardH = [0, 0, 0], homeKey = '';
const cardKey = () => (view === 'surf' && state.salon ? 'salon' : view);
const gripHtml = () => '<button class="cardGrip" id="cGrip" type="button"><span></span></button>';
function cardStops() { const card = $('card'), H = innerHeight, tabs = document.querySelector('.tabs').offsetHeight, max = Math.max(240, H - tabs - 74), key = cardKey(); if (sideDeco()) return null;
  const pad = parseFloat(getComputedStyle(card).paddingBottom) || 0, top = card.getBoundingClientRect().top, bot = (el) => (el ? el.getBoundingClientRect().bottom - top + card.scrollTop : 0);
  if (key === 'me' || key === 'surf') { const b = card.querySelector('.cardBase'), h1 = card.querySelector('h1'); if (!b) return null; const mid = Math.min(bot(b) + pad, max * 0.86); return [Math.min(bot(h1) + 9, mid), mid, max]; }
  if (key === 'salon') { const f = card.querySelector('.salFoot'), q = card.querySelector('.salon header'); if (!f) return null; const low = bot(q) + f.offsetHeight + pad + 18; return [low, Math.max(low, Math.min(max * 0.86, Math.round(H * 0.43))), max]; }
  if (key === 'decorate') { const d = card.querySelector('.deco'), hd = card.querySelector('.decoHead'), tr = card.querySelector('.toolRow:not(.sub)'); if (!d) return null; const full = bot(d) + pad; if (moveOn) return [full, full, full]; const low = bot(tr || hd) + 12; return [low, Math.min(full, Math.max(low, H * 0.44)), Math.min(full, Math.max(low, H * 0.7))]; }
  return null; }
function fitCard(anim) { const card = $('card'); if (cardDrag && cardDrag.on) return; const g = $('cGrip'); card.classList.toggle('glide', !!anim && !reduce.matches);
  const st = cardStops(); card.classList.toggle('sheeted', !!st); if (!st) { card.style.height = ''; return; } cardH = st; const k = cardStop[cardKey()] ?? 1; card.style.height = Math.round(st[k]) + 'px'; card.dataset.stop = moveOn ? 0 : k; document.body.dataset.stop = k; liftAt = 0;
  if (k < 2 && view !== 'decorate') card.scrollTop = 0; if (k === 2) fillHome();
  if (g) { g.setAttribute('aria-label', k === 2 ? '아래로 내리기' : k === 0 ? '펼치기' : view === 'decorate' ? '도구 접기' : '더 펼치기'); g.setAttribute('aria-expanded', String(k > 0)); } }
function setStop(k) { cardStop[cardKey()] = Math.max(0, Math.min(2, k)); fitCard(true); }
function fillHome() { const box = $('cardHome'), r = room(); if (!box || !r) return; const ex = state.extras, key = [r.id, view, (view === 'me' ? state.myNotes : state.notes).length, ex.id === r.id ? ex.diaries.length + ':' + ex.pyeongs.length : '', state.counts.today, state.counts.total, (state.stays || []).length].join('|'); if (box.dataset.k === key) return; box.dataset.k = key; openHub(r, box); }
{ const card = $('card'); let swallow = false;
  card.addEventListener('pointerdown', (e) => { if (!card.classList.contains('sheeted') || moveOn || e.button > 0 || e.target.closest('input,textarea,select,.drawer,.colorRow,.salList,.hubRow,.salRooms')) return;
    const handle = e.target.closest('.cardGrip,.decoHead,h1,.salon header'), k = card.dataset.stop; if (!handle && (view === 'decorate' || k === '2')) return; swallow = false;
    cardDrag = { id: e.pointerId, y: e.clientY, x: e.clientX, h: card.offsetHeight, on: false, v: 0, ly: e.clientY, lt: e.timeStamp }; });
  addEventListener('pointermove', (e) => { const d = cardDrag; if (!d || e.pointerId !== d.id) return; const dy = e.clientY - d.y; if (!d.on) { if (Math.abs(dy) < 7) return; if (Math.abs(e.clientX - d.x) > Math.abs(dy)) { cardDrag = null; return; } d.on = true; d.y = e.clientY; swallow = true; card.classList.remove('glide'); try { card.setPointerCapture(e.pointerId); } catch (x) {} if (view === 'me' || (view === 'surf' && !state.salon)) fillHome(); return; }
    const lo = cardH[0], hi = cardH[2]; let h = d.h - dy; if (h > hi) h = hi + (h - hi) * 0.18; if (h < lo) h = lo - (lo - h) * 0.25; card.style.height = h + 'px'; const dt = Math.max(1, e.timeStamp - d.lt); d.v = d.v * 0.6 + ((d.ly - e.clientY) / dt) * 0.4; d.ly = e.clientY; d.lt = e.timeStamp; if (liftAt > performance.now() + 60) liftAt = performance.now() + 60; });
  const end = (e) => { const d = cardDrag; if (!d || e.pointerId !== d.id) return; cardDrag = null; if (!d.on) return; const h = card.offsetHeight, v = e.timeStamp - d.lt > 90 ? 0 : d.v, aim = h + v * 160; let k = 0; cardH.forEach((x, i) => { if (Math.abs(x - aim) < Math.abs(cardH[k] - aim)) k = i; }); const cur = cardStop[cardKey()] ?? 1; const went = h - cardH[cur]; if (k === cur && (Math.abs(v) > 0.3 || (Math.abs(went) > 44 && v * went >= 0))) k = cur + ((Math.abs(v) > 0.3 ? v : went) > 0 ? 1 : -1); setStop(k); setTimeout(() => { swallow = false; }, 60); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  card.addEventListener('click', (e) => { if (swallow) { e.preventDefault(); e.stopPropagation(); swallow = false; return; } if (e.target.closest('#cGrip')) { const k = cardStop[cardKey()] ?? 1; setStop(k === 0 ? 1 : k === 2 ? 1 : view === 'decorate' ? 0 : 2); } }, true);
  addEventListener('resize', () => fitCard(false)); }
// 위 시트도 아래로 쓸어내리면 닫혀요
{ let d = null; const sh = document.getElementById('sheet');
  sh.addEventListener('pointerdown', (e) => { if (e.button > 0 || !e.target.closest('.shGrip,h2') || e.target.closest('button')) return; d = { id: e.pointerId, y: e.clientY, t: e.timeStamp, dy: 0 }; try { sh.setPointerCapture(e.pointerId); } catch (x) {} sh.style.transition = 'none'; });
  sh.addEventListener('pointermove', (e) => { if (!d || e.pointerId !== d.id) return; d.dy = Math.max(0, e.clientY - d.y); sh.style.translate = `0 ${d.dy}px`; });
  const end = (e) => { if (!d || e.pointerId !== d.id) return; const v = d.dy / Math.max(1, e.timeStamp - d.t), shut = d.dy > sh.offsetHeight * 0.3 || (v > 0.5 && d.dy > 24); d = null; sh.style.transition = ''; if (shut) { sh.classList.remove('open'); setTimeout(() => { sh.style.translate = ''; }, 320); } else sh.style.translate = ''; };
  sh.addEventListener('pointerup', end); sh.addEventListener('pointercancel', end); }
function renderUI() { const c0 = $('card'), sc = c0.scrollTop, k0 = c0.dataset.rk || '', home = $('cardHome'), hk = home && home.dataset.k; renderCard(); const k1 = cardKey() + '|' + ((room() || {}).id || '') + '|' + (view === 'decorate' ? decoTab : ''); c0.dataset.rk = k1; if (k0 === k1 && home && $('cardHome') && $('cardHome') !== home) { $('cardHome').replaceWith(home); } fitCard(false); if (k0 === k1) c0.scrollTop = sc; else if (view !== 'decorate') cardStop[cardKey()] === 2 && (cardStop[cardKey()] = 1, fitCard(false)); }
function renderCard() {
  const r = room();
  document.body.dataset.view = view; document.body.classList.toggle('trying', !!tryOn);
  document.body.classList.toggle('sampleRoom', !!(r && r.sample)); // 예시 방엔 방문자 수를 보이지 않아요
  for (const b of document.querySelectorAll('.tabs button')) b.setAttribute('aria-current', (b.dataset.go === 'salon' ? view === 'surf' && state.salon : b.dataset.go === view && !(view === 'surf' && state.salon)) || (b.dataset.go === 'me' && view === 'decorate') ? 'page' : 'false');
  const card = $('card'); const oldDrawer = card.querySelector('.drawer'); const keepScroll = oldDrawer ? oldDrawer.scrollLeft : 0; const keepTab = decoTab;
  if (view === 'loading') { card.innerHTML = '<div class="who"><h1>문 여는 중…</h1><p>방을 불러오고 있어요.</p></div>'; return; }
  if (view === 'onboard') return renderOnboard(card);
  card.dataset.theme = (view === 'me' || view === 'surf') && r ? cardOf(r) : 'basic';
  if (tryOn) return tryCard(card);
  if (view === 'me') {
    const L = levelOf(state.counts.total);
    card.innerHTML = `${gripHtml()}<div class="cardBase"><div class="who"><h1>${esc(r.name)}의 방 <span class="lv" title="다녀간 사람 ${L.next ? L.next + '명이면 다음 레벨' : '최고 레벨'}">Lv.${L.lv} ${esc(L.title)}</span>${streak >= 2 ? `<span class="streak">${streak}일 연속</span>` : ''}${ageBadge(r)}${waterChip(r)}${store.supports.shop && state.coins != null ? `<button class="coinChip" id="aCoin" aria-label="열쇠코인 ${state.coins}개, 상점 열기">${ic('key')}${state.coins}</button>` : ''}</h1><p>${esc(r.bio || '한 줄 소개를 적어 보세요.')}</p>${nowPlaying(r)}${todoBar()}</div>
      ${hubRow(r)}<div class="actions"><button class="btn primary" id="aPhoto">${r.photoDay === store.today() ? '한 장 바꾸기' : '오늘의 한 장'}</button><button class="btn" id="aDeco">방 꾸미기</button>${store.supports.share ? '<button class="btn" id="aShare">내 방 링크</button>' : ''}</div></div><div class="cardRest"><button type="button" class="cardMoreBtn ${challengeOk(r) ? 'done' : ''}" id="cMore" ${todoBar() ? 'hidden' : ''} aria-expanded="${cardMore()}"><em>이번 주 챌린지</em>${esc(noEmo(weekVibe()[0]))}${challengeOk(r) ? ' 달성' : ''}<span aria-hidden="true">${cardMore() ? '접기' : '보기'}</span></button><div class="cardMore" ${cardMore() ? '' : 'hidden'}>${store.supports.explore ? `<button class="awayNote me" id="aAway">${awayOf(r) ? `자리 비움 · ${esc(awayOf(r))}` : '자리 비움 메모 남기기'}</button>` : ''}${popularItem()}${challengeBar(r)}${moodChips(r)}${vibeTips(r)}</div><div class="stats">${store.supports.explore ? `<button class="statBtn" id="aFoot"><b>${state.counts.total}</b> 발자국</button>` : `<span><b>${state.counts.total}</b> 다녀감</span>`}<span><b>${state.counts.knock}</b> 똑똑</span>${store.supports.ilchon ? `<button class="statBtn" id="aIl"><b>${state.ilchon.friends.length}</b> 열쇠친구${state.ilchon.incoming.length ? `<i class="badge">${state.ilchon.incoming.length}</i>` : ''}</button>` : ''}</div></div><div class="cardHome" id="cardHome"></div>`;
    if ($('npBtn')) $('npBtn').onclick = toggleMusic; bindHub(card, r);
    $('cMore').onclick = () => { setPref('cardMore', cardMore() ? '0' : '1'); renderUI(); $('cMore').focus({ preventScroll: true }); };
    if ($('aCoin')) $('aCoin').onclick = () => openShop(() => { refreshCoins(); renderUI(); });
    $('aPhoto').onclick = pickPhoto; $('aDeco').onclick = () => go('decorate');
    if ($('aIl')) $('aIl').onclick = openIlchons;
    if ($('aPy')) $('aPy').onclick = () => openPyeongs(r);
    if ($('aFoot')) $('aFoot').onclick = openFootprints;
    if ($('aShare')) $('aShare').onclick = shareMyRoom;
    for (const b of card.querySelectorAll('[data-vibe]')) b.onclick = () => openVibeRooms(b.dataset.vibe);
    if ($('chSee')) $('chSee').onclick = () => openVibeRooms(weekVibe()[0]);
    if ($('chPost')) $('chPost').onclick = postChallenge;
    for (const b of card.querySelectorAll('[data-vadd]')) b.onclick = () => { const c = CATALOG.find((x) => x.type === b.dataset.vadd); if (!c) return; if (state.me.items.length >= maxItems()) { toast(fullMsg()); return; } state.me.items.push(it(c.type, +(Math.random() * 2 - 1).toFixed(2), +(Math.random() * 2 - 1).toFixed(2))); pushRecent(c.type); save(true); rebuild(); renderUI(); toast(`${c.name}을(를) 놓았어요! 꾸미기에서 자리를 잡아 주세요`); };
    if ($('aAway')) $('aAway').onclick = openAway;
  } else if (view === 'surf' && r.salon) { renderSalon(card);
  } else if (view === 'surf') {
    card.innerHTML = `${gripHtml()}<div class="cardBase"><div class="who">${r.sample ? '<div class="match smp">예시 방</div>' : isFriend(r.id) ? '<div class="match friend">열쇠친구</div>' : '<div class="match">새로 문 연 방</div>'}<h1>${esc(r.name)}의 방 ${!r.sample ? `<span class="lv">Lv.${levelOf(state.counts.total).lv}</span>` : ''} <button class="exBtn" id="sTour" aria-pressed="${!!tourT}" aria-label="${tourT ? '방 투어 멈추기' : '방 투어: 8초마다 다음 방으로'}">${ic(tourT ? 'pause' : 'play')}투어</button>${store.supports.explore ? '<button class="exBtn" id="sEx">둘러보기</button>' : ''}${ageBadge(r)}${waterChip(r)}</h1><p>${esc(r.bio || '')}</p>${awayOf(r) ? `<p class="awayNote">자리 비움 · ${esc(awayOf(r))}</p>` : ''}${nowPlaying(r)}${!state.me && urlInv && urlInv === r.id && store.claimInvite ? `<p class="invNote">지금 내 방을 만들면 ${esc(r.name)}님도 나도 열쇠코인 10개!</p>` : ''}</div>
      ${hubRow(r)}<div class="actions">${state.me ? `<button class="btn" id="sKnock">똑똑 ${state.counts.knock}</button>` : ''}<button class="btn" id="sNote">쪽지</button>${state.me && !r.sample ? '<button class="btn" id="sDuo" aria-label="같이 찍기">📸</button>' : ''}${state.me ? ilchonBtn(r) : ''}${surfBack.length ? '<button class="btn" id="sPrev" aria-label="방금 본 방으로">← 이전</button>' : ''}<button class="btn ${state.me ? 'primary' : ''}" id="sNext">다음 방</button>${state.me ? '' : '<button class="btn primary" id="sMake">내 방 만들기</button>'}</div></div><div class="cardRest">${r.tags && r.tags.length ? `<div class="chips">${r.tags.slice(0, 5).map((t) => r.sample || !store.roomsByTag ? `<span>#${esc(t)}</span>` : `<button class="tagChip" data-rtag="${esc(t)}" aria-label="#${esc(t)} 방 더 찾기">#${esc(t)}</button>`).join('')}</div>` : ''}${moodChips(r)}${popularItem(state.notes)}</div><div class="cardHome" id="cardHome"></div>`;
    if ($('sMake')) $('sMake').onclick = () => joinFirst(r.id);
    if ($('sKnock')) $('sKnock').onclick = async () => { try { await store.knock(r.id); toast(`${r.name}님 방 문을 똑똑 두드렸어요`); refreshCounts(); } catch (e) { toast('지금은 두드릴 수 없어요'); } };
    if ($('npBtn')) $('npBtn').onclick = toggleMusic; bindHub(card, r);
    if ($('sTour')) $('sTour').onclick = () => (tourT ? stopTour('방 투어를 멈췄어요') : startTour());
    $('sNote').onclick = openNotes; $('sNext').onclick = () => { surfBack.push(r.id); if (surfBack.length > 20) surfBack.shift(); enterRoom(state.visitIndex + 1); };
    if ($('sPrev')) $('sPrev').onclick = () => { const id = surfBack.pop(); if (id) enterRoomById(id); };
    if ($('sIl')) $('sIl').onclick = () => ilchonAction(r);
    if ($('sPy')) $('sPy').onclick = () => openPyeongs(r);
    if ($('sEx')) $('sEx').onclick = openExplore;
    if ($('sDuo')) $('sDuo').onclick = () => ootdCard('v', true);
    for (const b of card.querySelectorAll('[data-rtag]')) b.onclick = () => openTagRooms(b.dataset.rtag);
    for (const b of card.querySelectorAll('[data-vibe]')) b.onclick = () => openVibeRooms(b.dataset.vibe);
  } else if (view === 'decorate') {
    const d = selected >= 0 ? state.me.items[selected] : null, cat = d && CATALOG.find((c) => c.type === d.type);
    const tabs = [['items', '가구'], ['theme', '테마'], ['wall', '벽지'], ['floor', '바닥'], ['size', '크기'], ['me', '나']];
    let drawer = '';
    if (decoTab === 'items') drawer = recentFirst(seasonSorted(CATALOG)).map((c) => c.lv && levelOf(state.counts.total).lv < c.lv ? `<button class="item locked" data-lvlock="${c.lv}"><span class="sw sw-${c.type}"></span>${c.name}<small>🔒 Lv.${c.lv}</small></button>` : c.shop && !state.owned.has(c.shop) ? `<button class="item locked" data-lock="${c.shop}"><span class="sw sw-${c.type}"></span>${c.name}<small>열쇠 ${c.price}개</small></button>` : `<button class="item${recentSet().has(c.type) ? ' recent' : ''}${seasonOf(c) === 1 ? ' hot' : seasonOf(c) === -1 ? ' past' : ''}" data-add="${c.type}"><span class="sw sw-${c.type}"></span>${c.name}${c.tag ? `<small>${recentSet().has(c.type) ? '최근 · ' : ''}${seasonOf(c) === 1 ? '' : seasonOf(c) === -1 ? '지난 계절 · ' : ''}${c.tag}</small>` : c.shop ? '<small>내 것</small>' : ''}</button>`).join('');
    else if (decoTab === 'wall') drawer = Object.entries(WALLS).map(([k, w]) => `<button class="item ${state.me.wall === k && !hexOk(wearRaw(state.me).wallC) ? 'sel' : ''}" data-wall="${k}"><span class="sw pic" style="background-image:url(${surfPic('w', k)})"></span>${w.name}</button>`).join('') + `<label class="item ${hexOk(wearRaw(state.me).wallC) ? 'sel' : ''}"><span class="sw pickC"><input type="color" id="wallCIn" value="${hexOk(wearRaw(state.me).wallC) ? wearRaw(state.me).wallC : '#c4e4ff'}" aria-label="벽지 색 직접 고르기"></span>직접 고르기</label>`;
    else if (decoTab === 'size') drawer = `<div class="sizeRow">${AREAS.map((z, i) => `<button class="sizeBtn ${sizeOf(state.me) === i ? 'sel' : ''}" data-area="${i}" aria-pressed="${sizeOf(state.me) === i}">${sizeSvg(i)}<b>${z.name}</b><small>가구 ${z.max}개까지</small></button>`).join('')}</div>`;
    else if (decoTab === 'theme') drawer = (store.supports.designs ? `<button class="item dsgItem" id="dDesigns"><span class="dsgIc">${ic('home')}</span>꾸밈 구경<small>이웃이 꾸민 방</small></button><button class="item dsgItem" id="dShare"><span class="dsgIc">${ic('send')}</span>내 꾸밈 나누기</button>` : '') + Object.entries(PRESETS).map(([k, p]) => `<button class="item" data-preset="${k}"><span class="sw pic" style="background-image:url(${surfPic('w', p.wall)})"></span>${p.name}<small>방 통째로</small></button>`).join('');
    else if (decoTab === 'floor') drawer = Object.entries(FLOORS).map(([k, f]) => `<button class="item ${state.me.floor === k && !hexOk(wearRaw(state.me).floorC) ? 'sel' : ''}" data-floor="${k}"><span class="sw pic" style="background-image:url(${surfPic('f', k)})"></span>${f.name}</button>`).join('') + `<label class="item ${hexOk(wearRaw(state.me).floorC) ? 'sel' : ''}"><span class="sw pickC"><input type="color" id="floorCIn" value="${hexOk(wearRaw(state.me).floorC) ? wearRaw(state.me).floorC : '#eab983'}" aria-label="바닥 색 직접 고르기"></span>직접 고르기</label>`;
    else drawer = `<div class="meEdit"><div class="outfitRow"><button class="btn" id="dice">랜덤 꾸미기</button><button class="btn" id="ootdV">코디 카드</button><button class="btn" id="ootdH">하트 포즈</button><span class="cardBgs" role="group" aria-label="코디 카드 배경">${Object.entries(CARD_BGS).map(([k, v]) => `<button class="linkBtn ${cardBg === k ? 'on' : ''}" data-cbg="${k}" aria-pressed="${cardBg === k}">${v}</button>`).join(' · ')}</span>${[0, 1, 2].map((i) => { const o = (wearRaw(state.me).outfits || [])[i]; return `<span class="oSlot"><button class="btn sm" data-oload="${i}" ${o ? '' : 'disabled'} aria-label="코디 ${i + 1} 입기">👕${i + 1}</button><button class="linkBtn" data-osave="${i}" aria-label="지금 모습을 코디 ${i + 1}에 저장">저장</button></span>`; }).join('')}</div><div><span class="lab">옷 색</span>${swatches(SHIRTS, state.me.shirt, 'shirt')}</div><div><span class="lab">머리 색</span>${swatches(HAIRS, state.me.hair, 'hair')}</div><label class="lab" for="bioIn">한 줄 소개</label><input id="bioIn" maxlength="40" value="${esc(state.me.bio || '')}"><span class="lab">옷 모양</span><div class="chipPick">${Object.entries(TOPS).map(([k, v]) => `<button class="${wearOf(state.me).top === k ? 'on' : ''}" data-top="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">신발</span><div class="chipPick">${Object.entries(SHOES).map(([k, v]) => `<button class="${wearOf(state.me).shoes === k ? 'on' : ''}" data-shoes="${k}">${esc(v)}</button>`).join('')}</div>${store.supports.feed ? `<span class="lab">음성 인사말 (10초)</span><div class="chipPick"><button id="vcRec">${voiceOf(state.me) ? '다시 녹음' : '녹음하기'}</button>${voiceOf(state.me) ? `<button id="vcPlay">듣기</button><button id="vcAuto" class="${(state.me.items.find((d) => d.type === '_wear') || {}).voiceAuto ? 'on' : ''}" aria-pressed="${!!(state.me.items.find((d) => d.type === '_wear') || {}).voiceAuto}">손님 오면 자동 재생</button><button id="vcDel">지우기</button>` : ''}</div>` : ''}<span class="lab">따라다니는 펫</span><div class="chipPick">${Object.entries(PETS).map(([k, v]) => `<button class="${petOf(state.me) === k ? 'on' : ''}" data-pet="${k}">${esc(v)}</button>`).join('')}</div>${petOf(state.me) !== 'none' ? `<label class="lab" for="petNameIn">펫 이름</label><input id="petNameIn" maxlength="8" value="${esc(petNameOf(state.me))}" placeholder="예: 콩이">` : ''}<span class="lab">무드등 색 (밤에 잘 보여요)</span><div class="chipPick">${Object.entries(LIGHTS).map(([k, v]) => `<button class="${lightOf(state.me) === k ? 'on' : ''}" data-light="${k}"><i class="dotc" style="background:#${v[1].toString(16)}"></i>${esc(v[0])}</button>`).join('')}</div><span class="lab">머리 모양</span><div class="chipPick">${Object.entries(HSTYLES).map(([k, v]) => `<button class="${wearOf(state.me).hairStyle === k ? 'on' : ''}" data-hstyle="${k}">${v}</button>`).join('')}</div><span class="lab">눈 모양</span><div class="chipPick">${Object.entries(EYES).map(([k, v]) => `<button class="${wearOf(state.me).eyes === k ? 'on' : ''}" data-eyes="${k}">${v}</button>`).join('')}</div><span class="lab">입 모양</span><div class="chipPick">${Object.entries(MOUTHS).map(([k, v]) => `<button class="${wearOf(state.me).mouth === k ? 'on' : ''}" data-mouth="${k}">${v}</button>`).join('')}</div><span class="lab">손님 대접 간식</span><div class="chipPick">${Object.entries(SNACKS).map(([k, v]) => `<button class="${snackOf(state.me) === k ? 'on' : ''}" data-snack="${k}">${v[0]} ${v[1]}</button>`).join('')}</div><span class="lab">미니미 키</span><div class="chipPick">${Object.entries(SIZES).map(([k, v]) => `<button class="${wearOf(state.me).size === k ? 'on' : ''}" data-size="${k}">${v[0]}</button>`).join('')}</div><label class="lab" for="greetIn">놀러 온 손님에게 하는 인사말 (20자)</label><input id="greetIn" class="txtIn" maxlength="20" value="${esc(greetOf(state.me))}" placeholder="어서 와요!"><span class="lab">문 위 간판</span><div class="chipPick">${Object.entries(SIGN_FONTS).map(([k, v]) => `<button class="${(wearRaw(state.me).sign || {}).f === k || (!(wearRaw(state.me).sign || {}).f && k === 'jua') ? 'on' : ''}" data-sfont="${k}">${esc(v[0])}</button>`).join('')}<label class="signC">글자색 <input type="color" id="signCIn" value="${hexOk((wearRaw(state.me).sign || {}).c) ? wearRaw(state.me).sign.c : '#2a66cc'}"></label><label class="signC">바탕 <input type="color" id="signBgIn" value="${hexOk((wearRaw(state.me).sign || {}).bg) ? wearRaw(state.me).sign.bg : '#fffaf2'}"></label></div><span class="lab">내 생일 (선택 · 월/일만 친구에게 보여요)</span><div class="chipPick bdayPick"><select id="bdM" aria-label="생일 월"><option value="">월</option>${Array.from({ length: 12 }, (_, i) => `<option ${rawBday().slice(0, 2) === String(i + 1).padStart(2, '0') ? 'selected' : ''} value="${String(i + 1).padStart(2, '0')}">${i + 1}월</option>`).join('')}</select><select id="bdD" aria-label="생일 일"><option value="">일</option>${Array.from({ length: 31 }, (_, i) => `<option ${rawBday().slice(3) === String(i + 1).padStart(2, '0') ? 'selected' : ''} value="${String(i + 1).padStart(2, '0')}">${i + 1}일</option>`).join('')}</select></div><span class="lab">커튼 색</span><div class="chipPick">${['#ffc2d4', '#c9e4ff', '#d7f2c9', '#fff1a8', '#e3d9ff', '#f3e6d3', '#5a4d6b'].map((c) => `<button class="dot sm ${(wearRaw(state.me).curtain || '#ffc2d4') === c ? 'sel' : ''}" data-curt="${c}" style="background:${c}" aria-label="커튼 색 ${c}"></button>`).join('')}</div><span class="lab">창밖 풍경</span><div class="chipPick">${Object.entries(VIEWS).map(([k, v]) => `<button class="${viewOf(state.me) === k ? 'on' : ''}" data-view="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">창밖 날씨</span><div class="chipPick">${Object.entries(WEATHERS).map(([k, v]) => `<button class="${((state.me.items.find((d) => d.type === '_wear') || {}).weather || 'auto') === k ? 'on' : ''}" data-weather="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">소개 카드 색</span><div class="chipPick">${Object.entries(CARDS).map(([k, v]) => `<button class="${cardOf(state.me) === k ? 'on' : ''} cardSw cs-${k}" data-cardt="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">관심사 (3개까지)</span><div class="chipPick">${TAG_PICKS.map((t) => `<button class="${(state.me.tags || []).includes(t) ? 'on' : ''}" data-tag="${esc(t)}">#${esc(t)}</button>`).join('')}</div><span class="lab">모자</span><div class="chipPick">${Object.entries(HATS).map(([k, v]) => `<button class="${wearOf(state.me).hat === k ? 'on' : ''}" data-hat="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">안경</span><div class="chipPick">${Object.entries(GLASSES).map(([k, v]) => `<button class="${wearOf(state.me).glasses === k ? 'on' : ''}" data-glasses="${k}">${esc(v)}</button>`).join('')}</div><span class="lab">오늘의 기분</span><div class="chipPick">${['', ...MOODS].map((m) => `<button class="${(state.me.mood || '') === m ? 'on' : ''}" data-mood="${esc(m)}">${m ? esc(m) : '없음'}</button>`).join('')}</div><span class="lab">내 방 BGM</span><div class="chipPick">${Object.entries(bgm.BGMS).filter(([k, v]) => !v.shop || state.owned.has(v.shop) || state.me.bgm === k).map(([k, v]) => `<button class="${(state.me.bgm || 'lofi') === k ? 'on' : ''}" data-bgm="${k}">${esc(v.name)}</button>`).join('')}</div></div>`;
    const nm = d ? esc(cat ? cat.name : d.type) : '', many = multiOn && multiSel.size > 1, chip = (id, icn, t, more = '') => `<button class="tChip" id="${id}" ${more}>${icn ? ic(icn) : ''}${t}</button>`, wallIt = d && WALL_TYPES.includes(d.type);
    if (moveOn && d) {
      card.innerHTML = `<div class="deco moving"><div class="decoHead"><div><b>${many ? `가구 ${multiSel.size}개` : nm} 옮기는 중</b><small>${wallIt ? '벽을 따라 끌어 보세요' : '파란 동그라미를 끌어 보세요'}</small></div></div><div class="moveRow">${wallIt || many ? '' : chip('dRot', 'rot', '돌리기')}${chip('mCancel', '', '취소')}<button class="btn primary" id="mDone">여기에 놓기</button></div></div>`;
      if ($('dRot')) $('dRot').onclick = () => { d.r = +(((d.r || 0) + Math.PI / 4) % (Math.PI * 2)).toFixed(4); itemMeshes[selected].rotation.y = d.r; };
      $('mCancel').onclick = () => moveEnd(false); $('mDone').onclick = () => moveEnd(true); fitCard(true); return;
    }
    card.innerHTML = `${gripHtml()}<div class="deco"><div class="decoHead"><b>${many ? `${multiSel.size}개 골랐어요` : multiOn ? '여러 개 고르는 중' : d ? nm : (decoTab === 'me' ? '미니미 꾸미기' : decoTab === 'items' ? '가구를 눌러 고르세요' : '방 꾸미기')}</b><div class="row"><button class="btn icB" id="dUndo" aria-label="되돌리기" ${undoStack.length ? '' : 'disabled'}>${ic('undo')}</button><button class="btn icB" id="dRedo" aria-label="다시 하기" ${redoStack.length ? '' : 'disabled'}>${ic('redo')}</button><button class="btn icB" id="dMore" aria-expanded="${moreOpen}" aria-label="${moreOpen ? '도구 줄이기' : '도구 더보기: 칸 맞추기, 여러 개 고르기, 위에서 보기, 저장 칸'}">${ic(moreOpen ? 'x' : 'more')}</button><button class="btn primary" id="dDone">완료</button></div></div>
      ${d ? `<div class="toolRow">${chip('dMove', 'move', many ? '같이 옮기기' : '옮기기', 'data-main="1"')}${wallIt || many ? '' : chip('dRot', 'rot', '돌리기')}${d.type === 'pframe' && !many ? chip('dPick', 'photo', '사진') : ''}${PROPS.includes(d.type) && !many ? chip('dLift', 'lift', LIFT_NAMES[Math.max(0, LIFTS.indexOf(d.y || 0))], 'aria-label="높이 바꾸기"') : ''}${chip('dDel', 'trash', '빼기')}</div>` : ''}
      ${moreOpen || multiOn ? `<div class="toolRow sub">${chip('dSnap', '', '칸에 맞추기', `aria-pressed="${snapOn}"`)}${chip('dMulti', '', '여러 개 고르기', `aria-pressed="${multiOn}"`)}${chip('dTop', '', '위에서 보기', `aria-pressed="${topView}"`)}${chip('dSlots', '', '꾸밈 저장 칸')}</div>` : ''}
      ${d && COLORABLE.includes(d.type) ? `<div class="colorRow"><span class="lab">색</span>${ITEM_COLORS.map((c) => `<button class="dot sm ${d.color === c ? 'sel' : ''}" data-icolor="${c}" style="background:${hex(c)}" aria-label="가구 색 ${hex(c)}"></button>`).join('')}<label class="dot sm pickC" title="직접 고르기"><span class="sr">가구 색 직접 고르기</span><input type="color" id="iColorIn" value="${hex(d.color ?? 0xffffff)}"></label></div>` : ''}<div class="seg">${tabs.map(([k, n]) => `<button data-t="${k}" class="${decoTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>${decoTab === 'items' ? `<input type="search" id="itSearch" class="noteSearch itSearch" placeholder="가구 이름으로 찾기" aria-label="가구 찾기" value="${esc(itQuery)}">` : ''}<div class="drawer">${drawer}</div></div>`;
    const isr = $('itSearch'); if (isr) { const run = () => { itQuery = isr.value; const q = itQuery.trim().toLowerCase(); let n = 0; for (const b of card.querySelectorAll('.drawer .item')) { const hit = !q || b.textContent.toLowerCase().includes(q); b.hidden = !hit; if (hit) n++; } let em = card.querySelector('.itNone'); if (!n && !em) { em = document.createElement('p'); em.className = 'muted itNone'; em.textContent = '찾는 가구가 없어요'; card.querySelector('.drawer').append(em); } else if (n && em) em.remove(); }; isr.oninput = run; if (itQuery) run(); }
    $('dDone').onclick = () => { save(true); go('me'); toast('방을 저장했어요'); };
    if ($('iColorIn')) $('iColorIn').onchange = (e) => { d.color = parseInt(e.target.value.slice(1), 16); const keep = selected; save(); rebuild(); selected = keep; renderUI(); };
    for (const b of card.querySelectorAll('[data-icolor]')) b.onclick = () => { d.color = +b.dataset.icolor; const keep = selected; save(); rebuild(); selected = keep; renderUI(); };
    for (const b of card.querySelectorAll('[data-preset]')) b.onclick = () => {
      const k = b.dataset.preset, p = PRESETS[k];
      openSheet(`'${p.name}' 테마로 바꿀까요?`, '벽지·바닥과 가구 배치가 이 테마로 통째로 바뀌어요. 미니미 옷은 그대로예요.', '<div class="actions"><button class="btn primary" id="pYes">바꾸기</button></div>');
      $('pYes').onclick = () => { const wear = state.me.items.filter((x) => x.type && x.type[0] === '_').map((x) => (x.type === '_wear' ? { ...x, wallC: '', floorC: '' } : x)); state.me.wall = p.wall; state.me.floor = p.floor; state.me.items = [...p.items.map((x) => ({ ...x })), ...wear]; selected = -1; sheet.classList.remove('open'); save(); rebuild(); toast(`'${p.name}' 테마로 바꿨어요`); };
    };
    $('dUndo').onclick = undo; $('dRedo').onclick = redo; if ($('dMove')) $('dMove').onclick = moveStart;
    if ($('dSlots')) $('dSlots').onclick = openSlots;
    $('dMore').onclick = () => { moreOpen = !moreOpen; renderUI(); };
    if ($('dTop')) $('dTop').onclick = () => setTopView(!topView);
    if ($('dPick')) $('dPick').onclick = () => pickFramePhoto(d);
    if ($('dLift')) $('dLift').onclick = () => { const i = (Math.max(0, LIFTS.indexOf(d.y || 0)) + 1) % LIFTS.length; d.y = LIFTS[i]; const keep = selected; save(); rebuild(); selected = keep; renderUI(); toast(`${LIFT_NAMES[i]}로 올렸어요`); };
    if ($('dMulti')) $('dMulti').onclick = () => { multiOn = !multiOn; multiSel.clear(); if (multiOn && selected >= 0) multiSel.add(selected); renderUI(); toast(multiOn ? '가구를 여러 개 누른 뒤 같이 옮기거나 뺄 수 있어요' : '여러 개 고르기를 껐어요'); };
    if ($('dSnap')) $('dSnap').onclick = () => { snapOn = !snapOn; try { localStorage.setItem('doory.snap', snapOn ? '1' : '0'); } catch (e) {} toast(snapOn ? '가구가 칸에 착 맞춰져요' : '자유롭게 놓을 수 있어요'); renderUI(); };
    if (d) { if ($('dRot')) $('dRot').onclick = () => { d.r = +(((d.r || 0) + Math.PI / 2) % (Math.PI * 2)).toFixed(4); itemMeshes[selected].rotation.y = d.r; save(); }; $('dDel').onclick = () => { if (multiOn && multiSel.size > 1) { const n = multiSel.size; [...multiSel].sort((x, y) => y - x).forEach((i) => state.me.items.splice(i, 1)); multiSel.clear(); selected = -1; save(); rebuild(); toast(`가구 ${n}개를 뺐어요`); renderUI(); return; } state.me.items.splice(selected, 1); selected = -1; multiSel.clear(); save(); rebuild(); toast('가구를 뺐어요'); }; }
    for (const b of card.querySelectorAll('.seg button')) b.onclick = () => { decoTab = b.dataset.t; renderUI(); };
    for (const b of card.querySelectorAll('[data-lvlock]')) b.onclick = () => { const need = LEVELS[+b.dataset.lvlock - 1]; toast(`방문자 ${need[0]}명(Lv.${b.dataset.lvlock} ${need[1]})이 되면 열려요. 지금 ${state.counts.total}명`); };
    for (const b of card.querySelectorAll('[data-lock]')) b.onclick = () => openShop(() => { refreshCoins(); renderUI(); });
    const dr = card.querySelector('.drawer'); if (dr && keepTab === decoTab && keepScroll) dr.scrollLeft = keepScroll;
    for (const b of card.querySelectorAll('[data-add]')) b.onclick = () => { pushRecent(b.dataset.add); if (state.me.items.length >= maxItems()) { toast(fullMsg()); return; } state.me.items.push(it(b.dataset.add, +(0.5 + Math.random()).toFixed(2), +(0.5 + Math.random()).toFixed(2))); selected = state.me.items.length - 1; multiOn = false; multiSel.clear(); rebuild(); moveStart(); moveBase = JSON.stringify(state.me.items.slice(0, -1)); };
    const wset = (k, v) => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w[k] = v; };
    if ($('wallCIn')) $('wallCIn').onchange = (e) => { wset('wallC', e.target.value); save(); applySurfaces(state.me); renderUI(); };
    if ($('floorCIn')) $('floorCIn').onchange = (e) => { wset('floorC', e.target.value); save(); applySurfaces(state.me); renderUI(); };
    for (const b of card.querySelectorAll('[data-sfont]')) b.onclick = () => { const sg = { ...(wearRaw(state.me).sign || {}), f: b.dataset.sfont }; wset('sign', sg); save(); drawSign(state.me.name, state.me); renderUI(); };
    if ($('signCIn')) $('signCIn').onchange = (e) => { const sg = { ...(wearRaw(state.me).sign || {}), c: e.target.value }; wset('sign', sg); save(); drawSign(state.me.name, state.me); renderUI(); };
    if ($('signBgIn')) $('signBgIn').onchange = (e) => { const sg = { ...(wearRaw(state.me).sign || {}), bg: e.target.value }; wset('sign', sg); save(); drawSign(state.me.name, state.me); renderUI(); };
    for (const b of card.querySelectorAll('[data-area]')) b.onclick = () => setSize(+b.dataset.area);
    if ($('dDesigns')) $('dDesigns').onclick = () => openDesigns(); if ($('dShare')) $('dShare').onclick = shareDesign;
    for (const b of card.querySelectorAll('[data-wall]')) b.onclick = () => { wset('wallC', ''); state.me.wall = b.dataset.wall; save(); applySurfaces(state.me); renderUI(); };
    for (const b of card.querySelectorAll('[data-floor]')) b.onclick = () => { wset('floorC', ''); state.me.floor = b.dataset.floor; save(); applySurfaces(state.me); renderUI(); };
    const ww = () => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } return w; };
    for (const b of card.querySelectorAll('[data-cbg]')) b.onclick = () => { cardBg = b.dataset.cbg; renderUI(); };
    meSections(card);
    if ($('ootdV')) $('ootdV').onclick = () => ootdCard('v');
    if ($('ootdH')) $('ootdH').onclick = () => ootdCard('heart');
    if ($('dice')) $('dice').onclick = () => { const pick = (o) => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; }; const w = ww(); w.hat = pick(HATS); w.glasses = Math.random() < 0.6 ? 'none' : pick(GLASSES); w.top = pick(TOPS); w.shoes = pick(SHOES); w.eyes = pick(EYES); w.mouth = pick(MOUTHS); w.hairStyle = pick(HSTYLES); state.me.shirt = SHIRTS[Math.floor(Math.random() * SHIRTS.length)]; state.me.hair = HAIRS[Math.floor(Math.random() * HAIRS.length)]; save(); rebuild(); renderUI(); toast('🎲 새로운 모습이에요! 되돌리기로 돌아갈 수 있어요'); };
    for (const b of card.querySelectorAll('[data-osave]')) b.onclick = () => { const w = ww(), i = +b.dataset.osave, o = Array.isArray(w.outfits) ? w.outfits.slice(0, 3) : []; o[i] = { shirt: state.me.shirt, hair: state.me.hair }; for (const k of LOOK_KEYS) o[i][k] = wearOf(state.me)[k]; w.outfits = o; save(); renderUI(); toast(`코디 ${i + 1}에 저장했어요`); };
    for (const b of card.querySelectorAll('[data-oload]')) b.onclick = () => { const w = ww(), o = (w.outfits || [])[+b.dataset.oload]; if (!o) return; for (const k of LOOK_KEYS) if (o[k] != null) w[k] = o[k]; if (SHIRTS.includes(o.shirt)) state.me.shirt = o.shirt; if (HAIRS.includes(o.hair)) state.me.hair = o.hair; save(); rebuild(); renderUI(); toast(`코디 ${+b.dataset.oload + 1}을 입었어요`); };
    for (const b of card.querySelectorAll('[data-shirt]')) b.onclick = () => { state.me.shirt = +b.dataset.shirt; save(); rebuild(); };
    for (const b of card.querySelectorAll('[data-hair]')) b.onclick = () => { state.me.hair = +b.dataset.hair; save(); rebuild(); };
    const bio = $('bioIn'); if (bio) bio.addEventListener('change', () => { const v = bio.value.trim().slice(0, 40); if (hasBad(v)) { bio.value = state.me.bio || ''; return toast('고운 말로 적어 주세요'); } state.me.bio = v; save(); });
    const setWear = (k, v) => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w[k] = v; save(); rebuild(); };
    for (const b of card.querySelectorAll('[data-hat]')) b.onclick = () => setWear('hat', b.dataset.hat);
    for (const b of card.querySelectorAll('[data-top]')) b.onclick = () => setWear('top', b.dataset.top);
    if ($('petNameIn')) $('petNameIn').oninput = () => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.petName = $('petNameIn').value.trim().slice(0, 8); for (const pt of pets) if (pt.m === owner) pt.p.userData.petName = w.petName || PETS[pt.kind]; save(); };
    if ($('vcRec')) $('vcRec').onclick = recordVoice;
    if ($('vcPlay')) $('vcPlay').onclick = () => playVoice(state.me);
    if ($('vcAuto')) $('vcAuto').onclick = () => { const w = state.me.items.find((d) => d.type === '_wear'); setWear('voiceAuto', !(w && w.voiceAuto)); renderUI(); };
    if ($('vcDel')) $('vcDel').onclick = () => { store.removeMedia(voiceOf(state.me)).catch(() => {}); setWear('voice', ''); renderUI(); };
    for (const b of card.querySelectorAll('[data-pet]')) b.onclick = () => { setWear('pet', b.dataset.pet); renderUI(); };
    if ($('bdM')) { const sv = () => { const m = $('bdM').value, d = $('bdD').value; setWear('bday', m || d ? `${m || '??'}-${d || '??'}` : ''); }; $('bdM').onchange = sv; $('bdD').onchange = sv; }
    for (const b of card.querySelectorAll('[data-hstyle]')) b.onclick = () => { setWear('hairStyle', b.dataset.hstyle); renderUI(); };
    for (const b of card.querySelectorAll('[data-mouth]')) b.onclick = () => { setWear('mouth', b.dataset.mouth); renderUI(); };
    for (const b of card.querySelectorAll('[data-snack]')) b.onclick = () => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.snack = b.dataset.snack; save(); renderUI(); };
    for (const b of card.querySelectorAll('[data-eyes]')) b.onclick = () => { setWear('eyes', b.dataset.eyes); renderUI(); };
    for (const b of card.querySelectorAll('[data-size]')) b.onclick = () => { setWear('size', b.dataset.size); renderUI(); };
    if ($('greetIn')) $('greetIn').oninput = (e) => { const v = e.target.value.trim().slice(0, 20); if (hasBad(v)) return; let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.greet = v; save(); };
    for (const b of card.querySelectorAll('[data-curt]')) b.onclick = () => { setWear('curtain', b.dataset.curt); applySurfaces(state.me); renderUI(); };
    for (const b of card.querySelectorAll('[data-view]')) b.onclick = () => { setWear('view', b.dataset.view); renderUI(); };
    for (const b of card.querySelectorAll('[data-light]')) b.onclick = () => { setWear('light', b.dataset.light); renderUI(); };
    for (const b of card.querySelectorAll('[data-weather]')) b.onclick = () => { setWear('weather', b.dataset.weather); renderUI(); };
    for (const b of card.querySelectorAll('[data-cardt]')) b.onclick = () => { setWear('card', b.dataset.cardt); renderUI(); };
    for (const b of card.querySelectorAll('[data-shoes]')) b.onclick = () => setWear('shoes', b.dataset.shoes);
    for (const b of card.querySelectorAll('[data-tag]')) b.onclick = () => { const t = b.dataset.tag, cur = (state.me.tags || []).filter((x) => x !== t); if (cur.length === (state.me.tags || []).length) { if (cur.length >= 3) { toast('관심사는 3개까지 고를 수 있어요'); return; } cur.push(t); } state.me.tags = cur; save(); renderUI(); };
    for (const b of card.querySelectorAll('[data-glasses]')) b.onclick = () => setWear('glasses', b.dataset.glasses);
    for (const b of card.querySelectorAll('[data-mood]')) b.onclick = () => { state.me.mood = b.dataset.mood; save(); rebuild(); renderUI(); };
    for (const b of card.querySelectorAll('[data-bgm]')) b.onclick = () => { state.me.bgm = b.dataset.bgm; save(); musicOn = b.dataset.bgm !== 'off'; saveMusicPref(); syncMusic(); renderUI(); };
  }
}

// =============== onboarding ===============
let obStep = 0;
function renderOnboard(card) {
  const d = state.draft;
  const dots = `<div class="steps">${[0, 1, 2, 3].map((i) => `<i class="${i <= obStep ? 'on' : ''}"></i>`).join('')}</div>`;
  if (obStep === 0) {
    card.innerHTML = `<div class="ob">${dots}<h1>문 열고, 내 방에 놀러 와.</h1><p>도어리는 내 방 하나로 시작하는 SNS예요. 방을 꾸미고, 오늘의 한 장을 걸고, 친구 방 문에 쪽지를 붙여요.</p><div class="actions"><button class="btn" id="obLook">먼저 구경할래요</button><button class="btn primary" id="obNext">내 방 만들기</button></div></div>`;
    $('obLook').onclick = guestLook;
  } else if (obStep === 1) {
    card.innerHTML = `<div class="ob">${dots}<h1>방 문패에 뭐라고 적을까요?</h1><label class="lab" for="obName">이름 (10자까지)</label><input id="obName" maxlength="10" value="${esc(d.name)}" placeholder="예: 춘호" autocomplete="nickname"><label class="lab" for="obBio">한 줄 소개 (40자까지)</label><input id="obBio" maxlength="40" value="${esc(d.bio)}" placeholder="예: 오늘 기분 맑음. 편하게 놀다 가요."><p class="err" id="obErr" role="alert"></p><div class="actions"><button class="btn" id="obBack">이전</button><button class="btn primary" id="obNext">다음</button></div></div>`;
    const nm = $('obName'); nm.addEventListener('input', () => { d.name = nm.value.trim().slice(0, 10); drawSign(d.name || '내 방'); });
    $('obBio').addEventListener('input', (e) => { const v = e.target.value.trim().slice(0, 40); d.bio = hasBad(v) ? '' : v; });
    setTimeout(() => nm.focus(), 50);
  } else if (obStep === 2) {
    card.innerHTML = `<div class="ob">${dots}<h1>내 미니미를 골라요</h1><div class="meEdit"><div><span class="lab">옷</span>${swatches(SHIRTS, d.shirt, 'shirt')}</div><div><span class="lab">머리</span>${swatches(HAIRS, d.hair, 'hair')}</div></div><div class="actions"><button class="btn" id="obBack">이전</button><button class="btn primary" id="obNext">다음</button></div></div>`;
    for (const b of card.querySelectorAll('[data-shirt]')) b.onclick = () => { d.shirt = +b.dataset.shirt; rebuild(); };
    for (const b of card.querySelectorAll('[data-hair]')) b.onclick = () => { d.hair = +b.dataset.hair; rebuild(); };
  } else {
    card.innerHTML = `<div class="ob">${dots}<h1>방 분위기를 골라요</h1><p class="legal">방을 만들면 <a href="terms.html" target="_blank" rel="noopener">이용약관</a>과 <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>에 동의하는 것으로 봐요. 만 14세 이상만 쓸 수 있어요.</p><div class="drawer">${Object.entries(WALLS).map(([k, w]) => `<button class="item ${d.wall === k ? 'sel' : ''}" data-wall="${k}"><span class="sw pic" style="background-image:url(${surfPic('w', k)})"></span>${w.name}</button>`).join('')}</div><div class="actions"><button class="btn" id="obBack">이전</button><button class="btn primary" id="obNext">이 방으로 시작</button></div></div>`;
    for (const b of card.querySelectorAll('[data-wall]')) b.onclick = () => { d.wall = b.dataset.wall; applySurfaces(d); renderUI(); };
  }
  const back = $('obBack'); if (back) back.onclick = () => { obStep--; renderUI(); };
  $('obNext').onclick = async () => {
    if (obStep === 1 && !d.name) { $('obErr').textContent = '이름을 한 글자 이상 적어 주세요.'; $('obName').focus(); return; }
    if (obStep === 1 && hasBad(d.name)) { $('obErr').textContent = '고운 이름으로 적어 주세요.'; $('obName').focus(); return; }
    if (obStep < 3) { obStep++; renderUI(); return; }
    $('obNext').disabled = true;
    state.me = { ...d, id: store.info().uid, createdAt: Date.now() };
    await save(true);
    startMine(); toast(`${d.name}의 방이 생겼어요!`);
    if (urlInv && urlInv !== state.me.id) store.claimInvite(urlInv).then((ok) => { if (ok) setTimeout(() => { toast('초대 선물로 열쇠코인 10개를 받았어요 🔑'); refreshCoins(); }, 2500); }).catch(() => {});
  };
}

// =============== navigation ===============
let unwatch = null;
const GUIDE = [['🌀', '방 돌려 보기', '화면을 끌면 방이 돌아가요. 두 손가락으로 크게 볼 수도 있어요.'], ['👣', '미니미 걷기', '바닥을 톡 누르면 미니미가 그쪽으로 걸어가요.'], ['🌊', '친구 방 놀러 가기', '아래 파도타기로 다른 방에 놀러 가고, \'내 방 링크\'로 친구를 불러요.'], ['👆', '손가락 요령', '피드 글·댓글·방명록 쪽지를 두 번 톡톡 누르면 하트, 피드 글을 길게 누르면 저장·공유·신고 메뉴, 피드 맨 위에서 아래로 당기면 새로고침, 파도타기 아래 카드를 옆으로 밀면 다음·이전 방이에요(컴퓨터는 ←/→ 키).']];
function showGuide(i = 0) {
  if (i >= GUIDE.length) { sheet.classList.remove('open'); try { localStorage.setItem('doory.guide', '1'); } catch (e) {} return; }
  const [ic, t, b] = GUIDE[i];
  openSheet(`${ic} ${t}`, b, `<div class="steps" style="margin-bottom:12px">${GUIDE.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div class="actions"><button class="btn primary" id="gNext">${i < GUIDE.length - 1 ? '다음' : '시작하기'}</button></div>`);
  $('gNext').onclick = () => showGuide(i + 1);
}
function streakOf(days) { const set = new Set(days); let n = 0; const d = KST(); for (;;) { const k = d.toISOString().slice(0, 10); if (!set.has(k)) break; n++; d.setUTCDate(d.getUTCDate() - 1); } return n; }
async function bdayNotice() {
  try { const k = 'doory.bday.' + store.today(); try { if (localStorage.getItem(k)) return; } catch (e) {}
    if (state.me && isBday(state.me)) { toast(`🎂 ${state.me.name}님, 생일 축하해요!`); try { localStorage.setItem(k, '1'); } catch (e) {} return; }
    if (!state.others.length) await loadOthers(); const f = state.others.filter((r) => isFriend(r.id) && isBday(r)); if (!f.length) return;
    toast(`🎂 오늘은 ${f[0].name}님${f.length > 1 ? ` 외 ${f.length - 1}명` : ''} 생일이에요! 방명록에 축하를 남겨 보세요`); try { localStorage.setItem(k, '1'); } catch (e) {} } catch (e) {}
}
// Day 150: 올해 내 방 돌아보기 카드(12월 1일~1월 7일)
function recapSeason() { const d = KST(), m = d.getUTCMonth(), day = d.getUTCDate(); return m === 11 || (m === 0 && day <= 7); }
async function openRecap() {
  const d = KST(), y = d.getUTCMonth() === 0 ? d.getUTCFullYear() - 1 : d.getUTCFullYear();
  openSheet(`📊 ${y}년 내 방 돌아보기`, '올해 내 방에서 있었던 일을 한 장으로 모았어요.', '<p class="muted">숫자를 세는 중…</p>');
  let st; try { st = await store.yearStats(y); } catch (e) { sheetExtra.innerHTML = '<p class="muted">숫자를 불러오지 못했어요.</p>'; return; }
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#2b2148'); gr.addColorStop(1, '#5b3f8f'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc((i * 173) % W, (i * 311) % H, 2 + (i % 3), 0, 7); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.font = '700 44px sans-serif'; g.fillText(`${y} DOORY RECAP`, W / 2, 150);
  g.fillStyle = '#fff'; g.font = '800 76px sans-serif'; g.fillText(`${state.me.name}의 방`, W / 2, 240);
  const items = [['👣', '다녀간 손님', st.visits, '명'], ['📝', '받은 쪽지', st.notes, '장'], ['✉️', '남긴 쪽지', st.written, '장'], ['📷', '찍은 사진', st.photos, '장'], ['🎬', '올린 글', st.posts, '개'], ['📅', '출석한 날', st.checkins, '일']];
  items.forEach(([ic, lb, n, u], i) => { const x = 90 + (i % 2) * 470, yy = 290 + Math.floor(i / 2) * 200; g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(x, yy, 430, 180, 36); g.fill();
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '64px sans-serif'; g.fillText(ic, x + 34, yy + 76); g.fillStyle = '#e6defa'; g.font = '600 36px sans-serif'; g.fillText(lb, x + 120, yy + 66);
    g.fillStyle = '#fff'; g.font = '800 88px sans-serif'; g.fillText(String(n), x + 34, yy + 160); const nw = g.measureText(String(n)).width; g.font = '600 40px sans-serif'; g.fillText(u, x + 46 + nw, yy + 160); });
  g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.roundRect(90, 900, 900, 210, 36); g.fill(); g.textAlign = 'left'; g.fillStyle = '#ffb3c7'; g.font = '700 38px sans-serif'; g.fillText(`💗 받은 하트 ${st.hearts || 0}개`, 130, 960);
  g.fillStyle = '#e6defa'; g.font = '600 34px sans-serif'; g.fillText('🏆 자주 온 손님', 130, 1020); g.fillStyle = '#fff'; g.font = '700 36px sans-serif'; const tops = (st.top || []).map((t, i) => `${['🥇', '🥈', '🥉'][i]} ${t.name} ${t.n}번`); g.fillText(tops.length ? tops.join('   ') : '아직 없어요 — 내년엔 친구를 초대해 봐요', 130, 1076, 820);
  const top = st.visits >= st.notes ? (st.visits ? '손님이 북적인 방' : '조용히 쉬어 가는 방') : '쪽지가 가득한 방';
  g.textAlign = 'center'; g.fillStyle = '#ffd166'; g.font = '800 54px sans-serif'; g.fillText(`올해 내 방은 "${top}"`, W / 2, 1185);
  g.fillStyle = '#cfc4ef'; g.font = '500 34px sans-serif'; g.fillText(`열쇠친구 ${st.friends}명과 함께 · doory`, W / 2, 1260);
  const url = c.toDataURL('image/png'); const blob = await new Promise((res) => c.toBlob(res, 'image/png')); const file = new File([blob], `doory_${y}_recap.png`, { type: 'image/png' });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  sheetExtra.innerHTML = `<img class="snap" src="${url}" alt="${y}년 ${esc(state.me.name)}의 방 돌아보기: 손님 ${st.visits}명, 받은 쪽지 ${st.notes}장, 남긴 쪽지 ${st.written}장, 사진 ${st.photos}장, 글 ${st.posts}개, 출석 ${st.checkins}일, 하트 ${st.hearts || 0}개"><div class="actions">${store.supports.feed ? '<button class="btn primary" id="rcPost">피드에 올리기</button>' : ''}${canShare ? '<button class="btn" id="rcShare">공유</button>' : ''}<a class="btn dl" href="${url}" download="doory_${y}_recap.png">저장</a></div>`;
  const pb = document.getElementById('rcPost'); if (pb) pb.onclick = async () => { pb.disabled = true; pb.textContent = '올리는 중…'; try { const jpg = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88)); const path = await store.uploadMedia(jpg, 'photo'); await store.createPost({ kind: 'photo', path, caption: `${y}년 내 방 돌아보기 📊 손님 ${st.visits}명 · 쪽지 ${st.notes}장 #올해돌아보기 #도어리` }); sheet.classList.remove('open'); toast('피드에 올렸어요! 📊'); } catch (e) { pb.disabled = false; pb.textContent = '📤 피드에 올리기'; toast('올리지 못했어요. 잠시 뒤 다시 해 봐요'); } };
  const sb = document.getElementById('rcShare'); if (sb) sb.onclick = async () => { try { await navigator.share({ files: [file], title: '도어리 올해 돌아보기' }); } catch (e) {} };
}
// Day 149: 올해의 다짐 타임캡슐(나만 보기, 12월 31일에 열림)
async function openVow() {
  const d = KST(), y = d.getUTCFullYear(), openDay = d.getUTCMonth() === 11 && d.getUTCDate() === 31;
  openSheet('💌 올해의 다짐', '나만 볼 수 있어요. 봉인해 두면 12월 31일에 열려요.', '<p class="muted">불러오는 중…</p>');
  let list = []; try { list = await store.myVows(); } catch (e) { sheetExtra.innerHTML = '<p class="muted">다짐을 불러오지 못했어요.</p>'; return; }
  const cur = list.find((v) => v.year === y), past = list.filter((v) => v.year < y);
  const left = Math.ceil((Date.parse(`${y}-12-31T00:00:00+09:00`) - Date.now()) / 864e5);
  const form = `<form id="vowF" class="noteForm"><label for="vowIn">${y}년 나에게 하는 다짐 한 줄 (60자)</label><div class="row"><input id="vowIn" maxlength="60" autocomplete="off" placeholder="예: 매일 10분 산책하기"><button class="btn primary" type="submit">봉인하기</button></div></form>`;
  const curHtml = !cur ? form : openDay ? `<div class="vowCard open"><small>${y}년 1년 전의 내가 쓴 다짐</small><p>${esc(cur.body)}</p></div>` : `<div class="vowCard"><span aria-hidden="true">💌</span><b>${y}년 다짐이 봉인돼 있어요</b><small>${left > 0 ? `12월 31일까지 D-${left}` : '곧 열려요'}</small><button class="linkBtn" id="vowRe">다시 쓰기</button></div>`;
  sheetExtra.innerHTML = curHtml + (past.length ? `<h4 class="vowH">지난 다짐</h4>${past.map((v) => `<div class="vowCard open"><small>${v.year}년</small><p>${esc(v.body)}</p></div>`).join('')}` : '');
  const re = document.getElementById('vowRe'); if (re) re.onclick = () => { re.parentElement.outerHTML = form; bindVow(y); };
  bindVow(y);
}
function bindVow(y) { const f = document.getElementById('vowF'); if (!f) return; f.onsubmit = async (e) => { e.preventDefault(); const v = document.getElementById('vowIn').value.trim(); if (!v) return;
  const b = f.querySelector('button[type=submit]'); b.disabled = true; try { await store.saveVow(y, v); bgm.jingle('click'); toast('💌 다짐을 봉인했어요! 12월 31일에 열어 봐요'); openVow(); } catch (e) { b.disabled = false; if (!(e instanceof BadWordError)) toast('다짐을 저장하지 못했어요'); } }; }
// Day 148: 하루 첫 손님(방문 시각 at 기준) + 1월 1일 새해 첫 손님 알림
function firstGuests(list) { const o = {}, best = {}; for (const v of list) { const t = v.at ? Date.parse(v.at) : NaN; if (!(v.day in o) || (t < best[v.day])) { o[v.day] = v.id; best[v.day] = isNaN(t) ? Infinity : t; } } return o; }
async function checkNewYearGuest() { const t = store.today(); if (t.slice(5) !== '01-01' || !state.me || pref('nyGuest' + t) === '1' || !store.listVisitors) return;
  try { const vs = (await store.listVisitors(state.me.id)).filter((v) => v.day === t); if (!vs.length) return; const f = firstGuests(vs)[t], v = vs.find((x) => x.id === f);
    setPref('nyGuest' + t, '1'); toast(`🎍 올해 내 방 첫 손님은 ${v.name}님이에요! 답방 가서 새해 인사해 보세요`); } catch (e) {} }
// Day 147: 새해·성탄 인사 도장 + 12/31 밤 카운트다운
function greetStamp() { const d = KST(), m = d.getUTCMonth(), day = d.getUTCDate();
  if ((m === 11 && day === 31) || (m === 0 && day <= 2)) return ['🎆 새해 인사 도장 쾅', '🎆 새해 복 많이 받으세요! 올해도 자주 놀러 올게요'];
  if (m === 11 && (day === 24 || day === 25)) return ['🎄 성탄 인사 도장 쾅', '🎄 메리 크리스마스! 따뜻한 하루 보내요'];
  return null; }
var nyLive = NEWYEAR;
function nyCountdown() {
  const d = KST(); if (!(d.getUTCMonth() === 11 && d.getUTCDate() === 31 && d.getUTCHours() >= 23)) return;
  const end = Date.parse(`${d.getUTCFullYear() + 1}-01-01T00:00:00+09:00`); let bar = document.getElementById('nyCd');
  if (!bar) { bar = document.createElement('div'); bar.id = 'nyCd'; bar.setAttribute('role', 'timer'); document.body.appendChild(bar); }
  const tick = () => { const left = end - Date.now(); if (left <= 0) { clearInterval(iv); bar.textContent = '🎆 새해 복 많이 받으세요!'; bar.classList.add('boom'); nyLive = true; lastSky = -1; bgm.jingle('bells'); if (navigator.vibrate) try { navigator.vibrate([60, 40, 60, 40, 120]); } catch (e) {} setTimeout(() => bar.remove(), 12000); return; }
    const s = Math.ceil(left / 1000); bar.textContent = s <= 10 ? `🎆 ${s}` : `🎆 새해까지 ${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, '0')}초`; bar.classList.toggle('last', s <= 10); };
  const iv = setInterval(tick, 250); tick();
}
// Day 146: 크리스마스 선물상자(12/24~25 한국 시간, 하루 한 번 열쇠코인 +3)
function xmasDay() { const k = new Date(Date.now() + 9 * 3600e3).toISOString().slice(5, 10); return (k === '12-24' || k === '12-25') ? k : ''; }
function showGift() {
  const k = xmasDay(); if (!k || !store.openGift || document.getElementById('giftBtn') || pref('gift' + k) === '1') return;
  const b = document.createElement('button'); b.id = 'giftBtn'; b.type = 'button'; b.setAttribute('aria-label', '크리스마스 선물상자 열기'); b.innerHTML = '<span class="gfBox">🎁</span><small>선물 도착!</small>';
  b.onclick = async () => { if (b.disabled) return; b.disabled = true; bgm.jingle('bells'); b.classList.add('open'); if (navigator.vibrate) try { navigator.vibrate([30, 40, 30]); } catch (e) {}
    let ok = false; try { ok = await store.openGift(); } catch (e) {}
    setPref('gift' + k, '1'); refreshCoins();
    toast(ok ? '🎄 메리 크리스마스! 선물상자에서 열쇠코인 3개가 나왔어요 🔑×3' : '🎄 오늘 선물은 이미 열었어요. 내일 또 만나요!');
    setTimeout(() => b.remove(), reduce.matches ? 300 : 1600); };
  document.body.appendChild(b); if (bgm && musicOn) bgm.jingle('bells');
}
async function doCheckIn() {
  try { const ok = await store.checkIn(); if (!ok) return; const days = await store.myCheckins(); const n = streakOf(days); refreshCoins();
    toast(n % 7 === 0 ? `${n}일 연속 출석! 보너스까지 열쇠코인 +6 🎉` : n > 1 ? `출석 도장 쾅! ${n}일 연속이에요 🔑 +1` : '오늘 출석 도장 쾅! 열쇠코인 +1 🔑'); } catch (e) {}
}
function openSettings() {
  const row = (k, label, desc, on) => `<label class="setRow"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" role="switch" data-set="${k}" ${on ? 'checked' : ''}></label>`;
  openSheet('설정', '이 기기에만 저장돼요. 방 이름은 모두에게 보여요.', `${state.me ? `<form id="setNameF" class="noteForm"><label for="setName">방 이름(문패, 10자)</label><div class="row"><input id="setName" maxlength="10" value="${esc(state.me.name)}" autocomplete="off"><button class="btn primary" type="submit">바꾸기</button></div></form>` : ''}<div class="setList">${row('music', '배경 음악·효과음', '방 음악, 문 소리, 물건 소리', musicOn)}<div class="volRow"><label for="setVol">소리 크기</label><input id="setVol" type="range" min="0" max="100" step="5" value="${Math.round(bgm.getVolume() * 100)}"><span id="setVolV">${Math.round(bgm.getVolume() * 100)}%</span></div>${row('autoplay', '피드 영상 자동 재생', '끄면 눌러야 재생돼요 (데이터 아끼기)', pref('autoplay') !== 'off')}${row('saver', '데이터 아끼기', `모바일 데이터일 때 영상 자동 재생을 꺼요 · ${dataSaverNote()}`, pref('saver') === 'on')}${row('notesFriends', '방명록은 열쇠친구만', '열쇠친구가 아닌 사람은 쪽지를 못 붙여요', !!wearRaw(state.me).notesFriends)}${row('noCopyNote', '따라 놓기 소식 받지 않기', '누가 내 방 가구를 따라 놓아도 방명록 쪽지를 안 받아요', !!wearRaw(state.me).noCopyNote)}${store.supports.dm ? row('hideOn', '접속 중 숨기기', '켜면 열쇠친구에게 접속 중으로 보이지 않아요', pref('hideOn') === 'on') : ''}${row('quiet', '알림 팝업 끄기', '쪽지·하트·물 주기 알림을 띄우지 않아요 (🔔 새 소식엔 남아요)', pref('quiet') === 'on')}<div class="setRow"><span><b>낮·밤 화면</b><small>시간 따라 자동으로 바꾸거나 고정해요</small></span><select id="setNightLock" aria-label="낮밤 화면">${[['auto', '시간 따라'], ['day', '항상 낮'], ['night', '항상 밤']].map(([k, v]) => `<option value="${k}" ${(pref('nightlock') || 'auto') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>${row('calm', '움직임 줄이기', '꽃가루·문 효과·날씨 움직임을 줄여요', pref('calm') === 'on')}${row('bigtext', '글자 크게', '창과 버튼 글자를 크게 보여요', pref('bigtext') === 'on')}</div><div class="actions"><button class="btn" id="setGuide">처음 안내 다시 보기</button><button class="btn" id="setKeys">단축키 보기</button></div>`);
  for (const c of sheetExtra.querySelectorAll('[data-set]')) c.onchange = () => { const k = c.dataset.set, on = c.checked;
    if (k === 'music') { musicOn = on; saveMusicPref(); if (on) bgm.play((room() && room().bgm) || 'lofi'); else bgm.stop(); syncMusicIcon(); }
    else if (k === 'autoplay') setPref('autoplay', on ? 'on' : 'off');
    else if (k === 'saver') setPref('saver', on ? 'on' : 'off');
    else if (k === 'calm') setPref('calm', on ? 'on' : 'off');
    else if (k === 'hideOn') { setPref('hideOn', on ? 'on' : 'off'); if (on) store.beatOff().catch(() => {}); else store.beat().catch(() => {}); }
    else if (k === 'quiet') setPref('quiet', on ? 'on' : 'off');
    else if (k === 'noCopyNote') { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.noCopyNote = on; store.saveMyRoom(state.me, true); }
    else if (k === 'notesFriends') { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.notesFriends = on; store.saveMyRoom(state.me, true); }
    else if (k === 'bigtext') { setPref('bigtext', on ? 'on' : 'off'); document.body.classList.toggle('bigText', on); }
    toast('설정을 바꿨어요'); };
  $('setNightLock').onchange = (e) => { const k = e.target.value; setPref('nightlock', k); if (k === 'day') setNight(false); else if (k === 'night') setNight(true); else { const h = KST().getUTCHours(); setNight(h >= 19 || h < 6); } toast('설정을 바꿨어요'); };
  if ($('setNameF')) $('setNameF').onsubmit = async (e) => { e.preventDefault(); const v = $('setName').value.trim().slice(0, 10); if (!v) return toast('한 글자 이상 적어 주세요'); if (hasBad(v)) return toast('고운 이름으로 적어 주세요'); if (v === state.me.name) return; const old = state.me.name; state.me.name = v;
    try { const ok = await save(true); if (ok === false) { state.me.name = old; $('setName').value = old; return; } if (view === 'me') drawSign(v, state.me); renderUI(); toast(`방 이름을 '${v}'(으)로 바꿨어요`); } catch (err) { state.me.name = old; toast('바꾸지 못했어요'); } };
  if ($('setKeys')) $('setKeys').onclick = openKeys;
  if ($('setGuide')) $('setGuide').onclick = () => { sheet.classList.remove('open'); setTimeout(() => showGuide(0), 200); };
  const v = $('setVol'); v.oninput = () => { bgm.setVolume(v.value / 100); $('setVolV').textContent = v.value + '%'; };
}
async function openAttend() {
  let days = []; try { days = await store.myCheckins(); } catch (e) {}
  const set = new Set(days), n = streakOf(days), d = KST(), y = d.getUTCFullYear(), mo = d.getUTCMonth(), first = new Date(Date.UTC(y, mo, 1)).getUTCDay(), last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate(), today = d.getUTCDate();
  let cells = '일월화수목금토'.split('').map((w) => `<b class="calW">${w}</b>`).join('') + '<i></i>'.repeat(first);
  for (let i = 1; i <= last; i++) { const k = `${y}-${String(mo + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`; cells += `<span class="calD${set.has(k) ? ' on' : ''}${i === today ? ' today' : ''}" aria-label="${i}일${set.has(k) ? ' 출석' : ''}">${set.has(k) ? '🔑' : i}</span>`; }
  const left = 7 - (n % 7 || (n ? 7 : 0)) || 7;
  openSheet(`${mo + 1}월 출석 달력`, `지금 ${n}일 연속이에요. ${n && n % 7 === 0 ? '오늘 7일 연속 보너스 열쇠코인 5개를 받았어요!' : `${left}일 더 이어 오면 보너스 열쇠코인 5개!`}`, `<div class="cal">${cells}</div><p class="muted" style="font-size:12px;margin-top:8px">하루에 한 번 들어오면 도장이 찍히고 열쇠코인 1개가 생겨요. 7일 연속마다 5개를 더 줘요.</p>`);
}
const QUESTIONS = ['요즘 제일 자주 듣는 노래는?', '오늘 먹은 것 중 제일 맛있던 건?', '지금 당장 떠나고 싶은 곳은?', '어릴 때 꿈은 뭐였어?', '요즘 빠져 있는 건?', '나를 한 단어로 말하면?', '올해 가장 잘한 일은?', '최애 간식은?', '주말에 꼭 하는 일은?', '요즘 고민 하나만 말해 줘', '다시 보고 싶은 영화는?', '내 방에서 제일 아끼는 물건은?', '아침형? 저녁형?', '오늘 기분을 날씨로 말하면?', '가장 기억에 남는 생일은?', '요즘 웃었던 순간은?', '받고 싶은 선물은?', '추천하고 싶은 책이나 웹툰은?', '혼자 있을 때 주로 뭐 해?', '10년 뒤 나는 뭘 하고 있을까?', '제일 좋아하는 계절과 이유는?', '최근에 새로 배운 것은?', '나만 아는 맛집 메뉴는?', '스트레스 풀 때 하는 일은?', '친구들이 나한테 자주 하는 말은?', '가장 좋아하는 냄새는?', '요즘 갖고 싶은 것은?', '올해 안에 꼭 하고 싶은 것은?', '첫 기억 속 장면은?', '지금 창밖에 보이는 건?'];
const todayQ = () => { const k = store.today(); const n = Math.floor(Date.parse(k) / 864e5); return QUESTIONS[((n % QUESTIONS.length) + QUESTIONS.length) % QUESTIONS.length]; };
const bdayOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && /^\d\d-\d\d$/.test(w.bday || '') ? w.bday : ''; };
const rawBday = () => { const w = state.me && state.me.items.find((d) => d.type === '_wear'); return (w && w.bday) || ''; };
const isBday = (r) => { const b = bdayOf(r); return !!b && store.today().slice(5) === b; };
const qaOf = (r) => { const w = r && Array.isArray(r.items) ? r.items.find((d) => d.type === '_wear') : null; return w && w.qa && w.qa.d === store.today() && w.qa.a ? w.qa.a : ''; };
function openQuestion(r) {
  const q = todayQ(), mine = view === 'me', a = qaOf(r);
  const ans = a ? `<div class="qaBox"><small>${esc(r.name)}님의 답</small><p>${esc(a)}</p></div>` : `<p class="muted">${mine ? '아직 답하지 않았어요.' : `${esc(r.name)}님은 아직 답하지 않았어요.`}</p>`;
  const form = mine ? `<label class="lab" for="qaIn">내 답</label><input id="qaIn" maxlength="60" value="${esc(a)}" placeholder="짧게 적어 보세요"><div class="actions"><button class="btn primary" id="qaSave">답 올리기</button></div>`
    : state.me && store.supports.notes !== false ? `<label class="lab" for="qaIn">나도 답하기 (방명록에 남아요)</label><input id="qaIn" maxlength="36" placeholder="내 답을 적어 보세요"><div class="actions"><button class="btn primary" id="qaSave">방명록에 남기기</button></div>` : '';
  openSheet('오늘의 질문', q, ans + form);
  const btn = $('qaSave'); if (!btn) return;
  btn.onclick = async () => { const v = ($('qaIn').value || '').trim(); if (!v) return toast('답을 적어 주세요');
    if (hasBad(v)) return toast('고운 말로 적어 주세요');
    if (mine) { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.qa = { d: store.today(), a: v.slice(0, 60) }; store.saveMyRoom(state.me, true); sheet.classList.remove('open'); renderUI(); toast('오늘의 질문에 답했어요'); }
    else { try { await store.addNote(r.id, { who: state.me.name, text: '💭 ' + v.slice(0, 36), c: '#e3d9ff' }); sheet.classList.remove('open'); toast(`${r.name}님 방명록에 답을 남겼어요`); } catch (e) { toast('남기지 못했어요. 잠시 뒤 다시 해 주세요'); } } };
}
async function pickFramePhoto(d) {
  openSheet('액자에 걸 사진', '사진첩에 모인 오늘의 한 장 중에서 골라요.', '<p class="muted">불러오는 중…</p>');
  let list = []; try { list = await store.listPhotos(state.me.id); } catch (e) {}
  if (state.me.photoLocal && !list.length) list = [{ url: state.me.photoLocal, day: '오늘' }];
  sheetExtra.innerHTML = list.length ? `<div class="gallery pick">${list.map((p, i) => `<button class="gPick" data-pi="${i}"><img src="${esc(p.url)}" alt="${esc(p.day)}의 한 장" loading="lazy"><small>${esc(p.day)}</small></button>`).join('')}</div>` : '<p class="muted">아직 사진첩이 비어 있어요. 오늘의 한 장을 먼저 남겨 보세요.</p>';
  for (const b of sheetExtra.querySelectorAll('[data-pi]')) b.onclick = () => { const p = list[+b.dataset.pi]; if (!okPhoto(p.url)) return toast('이 사진은 걸 수 없어요'); d.src = p.url; sheet.classList.remove('open'); save(true); rebuild(); renderUI(); toast('액자에 사진을 걸었어요'); };
}
function openAway() {
  const cur = awayOf(state.me), picks = ['출근했어요 🏢', '학교 갔어요 🎒', '자는 중 😴', '여행 중 ✈️', '시험 기간 📚', '곧 돌아올게요 🏃'];
  openSheet('자리 비움 메모', '놀러 온 사람에게 지금 어디 있는지 알려 줘요. 비우면 사라져요.', `<div class="chipPick">${picks.map((p) => `<button data-aw="${esc(p)}">${esc(p)}</button>`).join('')}</div><input id="awIn" class="txtIn" maxlength="30" value="${esc(cur)}" placeholder="직접 적기 (30자)"><div class="actions"><button class="btn" id="awClear">지우기</button><button class="btn primary" id="awSave">남기기</button></div>`);
  const setA = (v) => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.away = v; store.saveMyRoom(state.me, true); sheet.classList.remove('open'); renderUI(); toast(v ? '자리 비움 메모를 남겼어요' : '자리 비움 메모를 지웠어요'); };
  for (const b of sheetExtra.querySelectorAll('[data-aw]')) b.onclick = () => { $('awIn').value = b.dataset.aw; };
  $('awSave').onclick = () => { const v = $('awIn').value.trim().slice(0, 30); if (hasBad(v)) return toast('고운 말로 적어 주세요'); setA(v); };
  $('awClear').onclick = () => setA('');
}
const SLOT_KEY = 'doory.slots';
const readSlots = () => { try { const v = JSON.parse(localStorage.getItem(SLOT_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } };
// Day 157: 세트를 링크로 보내고 받기(?set=… — 가구 종류·위치·색만, 개인정보 없음)
const b64u = (str) => btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = (str) => decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/'))));
function cleanSet(t) { if (!t || !Array.isArray(t.items)) return null; const ok = new Set(CATALOG.map((c) => c.type)); const num = (v, m) => (typeof v === 'number' && isFinite(v) ? Math.max(-m, Math.min(m, v)) : 0);
  const items = t.items.filter((d) => d && ok.has(d.type)).slice(0, 12).map((d) => { const o = { type: d.type, x: +num(d.x, 5).toFixed(2), z: +num(d.z, 5).toFixed(2), r: +num(d.r, 7).toFixed(4) }; if (Number.isInteger(d.color) && d.color >= 0 && d.color <= 0xffffff) o.color = d.color; if (typeof d.y === 'number' && isFinite(d.y)) o.y = num(d.y, 3); return o; });
  if (!items.length) return null; return { name: cleanSay(String(t.name || '받은 세트')).slice(0, 30), items }; }
async function sendSet(t) { if (!t) return; const url = `${location.origin}${location.pathname}?set=${b64u(JSON.stringify({ name: t.name, items: t.items.map(({ type, x, z, r, color, y }) => ({ type, x, z, r, color, y })) }))}`;
  try { if (navigator.share) { await navigator.share({ title: '도어리 가구 세트', text: `내 가구 세트 "${t.name}" 보낼게! 열면 네 세트 칸에 저장돼`, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('세트 링크를 복사했어요. 친구에게 보내 주세요'); } catch (e) { toast('링크를 복사하지 못했어요'); } }
function receiveSet(raw, tries = 0) { let t = null; try { t = cleanSet(JSON.parse(unb64u(raw))); } catch (e) {} if (!t) { toast('세트 링크가 올바르지 않아요'); return; }
  if (!state.me) { if (tries < 24) { setTimeout(() => receiveSet(raw, tries + 1), 500); return; } toast('방을 만들면 받은 세트를 저장할 수 있어요'); return; }
  const sets = readSets(); openSheet('🧩 친구가 보낸 가구 세트', `"${t.name}" · 가구 ${t.items.length}개. 저장할 칸을 골라 주세요(이 기기에 저장돼요).`, [0, 1, 2].map((i) => `<div class="slotRow"><div><b>세트 ${i + 1}</b><small>${sets[i] ? `${esc(sets[i].name)} (덮어써요)` : '비어 있어요'}</small></div><button class="btn primary" data-trecv="${i}">여기 저장</button></div>`).join(''));
  for (const b of sheetExtra.querySelectorAll('[data-trecv]')) b.onclick = () => { const all = readSets(); all[+b.dataset.trecv] = t; setPref('sets', JSON.stringify(all)); sheet.classList.remove('open'); toast('세트를 저장했어요! 방 꾸미기 › 💾에서 놓을 수 있어요'); }; }
function readSets() { try { const a = JSON.parse(pref('sets') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function openSlots() {
  const slots = readSlots();
  const row = (i) => { const s = slots[i]; return `<div class="slotRow"><div><b>${i + 1}번 칸</b><small>${s ? `${esc(s.name || '')} · 가구 ${s.items.filter((d) => d.type[0] !== '_').length}개` : '비어 있어요'}</small></div><div class="row"><button class="btn" data-ssave="${i}">지금 방 저장</button>${s ? `<button class="btn primary" data-sload="${i}">불러오기</button>` : ''}</div></div>`; };
  openSheet('꾸밈 저장 칸', '지금 방 모습을 3칸까지 저장해 두고 언제든 다시 불러올 수 있어요. 이 기기에만 저장돼요.', [0, 1, 2].map(row).join(''));
  for (const b of sheetExtra.querySelectorAll('[data-ssave]')) b.onclick = () => { const i = +b.dataset.ssave; const all = readSlots(); const d = KST(); all[i] = { name: `${d.getUTCMonth() + 1}/${d.getUTCDate()} ${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`, wall: state.me.wall, floor: state.me.floor, surf: surfOf(state.me), items: state.me.items.filter((x) => x.type && x.type[0] !== '_') }; try { localStorage.setItem(SLOT_KEY, JSON.stringify(all)); toast(`${i + 1}번 칸에 저장했어요`); } catch (e) { toast('이 브라우저에선 저장할 수 없어요'); } openSlots(); };
  for (const b of sheetExtra.querySelectorAll('[data-sload]')) b.onclick = () => { const s = readSlots()[+b.dataset.sload]; if (!s) return; const before = snap(); wearLook(s, s.items, !s.surf); sheet.classList.remove('open'); undoStack.push(before); redoStack = []; lastSnap = snap(); store.saveMyRoom(state.me, true); selected = -1; rebuild(); renderUI(); toast('저장해 둔 방을 불러왔어요 · 되돌리기로 돌아갈 수 있어요'); };
  // Day 156: 가구 세트(고른 가구 묶음) 3칸 — 이 기기에 저장, 지금 방 가운데에 한 번에 놓기
  const sets = readSets(), picked = multiOn ? [...multiSel].filter((k) => state.me.items[k] && state.me.items[k].type[0] !== '_') : [];
  const setRow = (i) => { const t = sets[i]; return `<div class="slotRow"><div><b>세트 ${i + 1}</b><small>${t ? `${esc(t.name)} · 가구 ${t.items.length}개` : '비어 있어요'}</small></div><div class="row">${picked.length > 1 ? `<button class="btn" data-tsave="${i}">고른 ${picked.length}개 저장</button>` : ''}${t ? `<button class="btn" data-tsend="${i}" aria-label="세트 ${i + 1} 친구에게 보내기">📨</button><button class="btn primary" data-tput="${i}">놓기</button>` : ''}</div></div>`; };
  sheetExtra.insertAdjacentHTML('beforeend', `<h4 class="vowH">가구 세트</h4><p class="muted">${picked.length > 1 ? '고른 가구 묶음을 세트로 저장해 두면 언제든 한 번에 다시 놓을 수 있어요.' : '꾸미기에서 ☑️로 가구를 여러 개 고르면 세트로 저장할 수 있어요.'}</p>${[0, 1, 2].map(setRow).join('')}`);
  for (const b of sheetExtra.querySelectorAll('[data-tsave]')) b.onclick = () => { const i = +b.dataset.tsave, its = picked.map((k) => state.me.items[k]); const cx = its.reduce((a, d) => a + d.x, 0) / its.length, cz = its.reduce((a, d) => a + d.z, 0) / its.length;
    const all = readSets(); const names = its.slice(0, 2).map((d) => (CATALOG.find((c) => c.type === d.type) || { name: d.type }).name); all[i] = { name: names.join('·') + (its.length > 2 ? ` 외 ${its.length - 2}개` : ''), items: its.map((d) => ({ ...d, x: +(d.x - cx).toFixed(2), z: +(d.z - cz).toFixed(2) })) }; setPref('sets', JSON.stringify(all)); toast(`세트 ${i + 1}에 저장했어요`); openSlots(); };
  for (const b of sheetExtra.querySelectorAll('[data-tsend]')) b.onclick = () => sendSet(readSets()[+b.dataset.tsend]);
  for (const b of sheetExtra.querySelectorAll('[data-tput]')) b.onclick = () => { const t = readSets()[+b.dataset.tput]; if (!t) return; if (state.me.items.length + t.items.length > maxItems()) { toast(`가구가 너무 많아요. ${state.me.items.length + t.items.length - maxItems()}개를 먼저 빼 주세요`); return; }
    const lim = N / 2 - 1; const base = state.me.items.length; state.me.items.push(...t.items.map((d) => ({ ...d, x: +THREE.MathUtils.clamp(d.x, -lim, lim + G).toFixed(2), z: +THREE.MathUtils.clamp(d.z, -lim, lim + G).toFixed(2) })));
    save(); rebuild(); multiOn = true; multiSel = new Set(t.items.map((_, k) => base + k)); selected = base; sheet.classList.remove('open'); renderUI(); toast('세트를 놓았어요! 하나를 끌면 같이 움직여요'); };
}
function refreshCoins() { if (!store.supports.shop) return; store.coins().then((c) => { state.coins = c; if (view === 'me') renderUI(); }).catch(() => {}); }
let postWatch = null, replyWatch = null;
let voiceEl = null;
function playVoice(r) { const v = voiceOf(r); if (!v) return; if (voiceEl) voiceEl.pause(); voiceEl = new Audio(store.mediaUrl(v)); voiceEl.play().then(() => toast(`🔊 ${r.name}님의 인사말`)).catch(() => toast('인사말을 틀지 못했어요')); }
async function recordVoice() {
  if (!navigator.mediaDevices || !window.MediaRecorder) return toast('이 브라우저는 녹음을 지원하지 않아요');
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return toast('마이크를 쓸 수 없어요. 권한을 확인해 주세요'); }
  const rec = new MediaRecorder(stream), chunks = []; rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  openSheet('🎙 녹음 중…', '방에 놀러 온 사람에게 들려줄 인사말을 말해 보세요. 10초가 지나면 저절로 멈춰요.', '<div class="actions"><button class="btn primary" id="vcStop">멈추고 저장</button></div><p class="muted" id="vcLeft">10초 남음</p>');
  let left = 10; const iv = setInterval(() => { left--; const el = $('vcLeft'); if (el) el.textContent = `${left}초 남음`; if (left <= 0) rec.state === 'recording' && rec.stop(); }, 1000);
  rec.onstop = async () => { clearInterval(iv); stream.getTracks().forEach((t) => t.stop()); const blob = new Blob(chunks, { type: (rec.mimeType || 'audio/webm').split(';')[0] }); if (blob.size < 800) { sheet.classList.remove('open'); return toast('녹음이 너무 짧아요'); }
    try { const path = await store.uploadMedia(blob, 'voice'); let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.voice = path; save(true); sheet.classList.remove('open'); toast('음성 인사말을 저장했어요'); renderUI(); } catch (e) { sheet.classList.remove('open'); toast('인사말을 저장하지 못했어요'); } };
  rec.start(); $('vcStop').onclick = () => rec.state === 'recording' && rec.stop();
}
let guests = [];
async function doorGuests() {
  if (view !== 'me' || !store.supports.explore || !state.me) return;
  let list = []; try { list = await store.listVisitors(state.me.id); } catch (e) { return; }
  const today = store.today(), seen = new Set(), pick = [];
  for (const v of list) { if (v.day !== today || seen.has(v.id) || state.blocked.has(v.id)) continue; seen.add(v.id); pick.push(v); if (pick.length >= 3) break; }
  if (!pick.length || view !== 'me') return;
  pick.forEach((v, i) => { const m = minimi(v.shirt || 0xff8fab, 0x3a2a20, null, ''); m.scale.setScalar(0.85); m.position.set((dx0 + dx1) / 2 + (i - (pick.length - 1) / 2) * 1.1, 0, -N / 2 + 1.1); m.traverse((o) => { if (o.material && o.material.transparent === false) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.85; } }); roomGroup.add(m); guests.push(m); });
  toast(pick.length === 1 ? `오늘 ${pick[0].name}님이 다녀갔어요` : `오늘 ${pick[0].name}님 외 ${pick.length - 1}명이 다녀갔어요`);
  setTimeout(() => { for (const m of guests) if (m.parent) m.parent.remove(m); guests = []; }, 7000);
}
function startMine() {
  setTimeout(() => { let seen = '1'; try { seen = localStorage.getItem('doory.guide'); } catch (e) {} if (!seen && view === 'me') { try { localStorage.setItem('doory.guide', '1'); } catch (e) {} if (todoOn() && todoLeft().length) openTodo(); else showGuide(0); } else if (view === 'me' && !sheet.classList.contains('open') && (state.me.createdAt || 0) < Date.now() - 3 * 60000) maybeInstallHint(); }, 1200);
  view = 'me';
  if (!unwatch) unwatch = store.watchMyNotes((list, added) => {
    state.myNotes = list;
    if (added && added.length) { ntoast(`${added[0].who}님이 문에 쪽지를 붙였어요`); buildFeed(); }
    if (view === 'me') { buildHotspots(); renderUI(); }
    if (view === 'me' && sheet.classList.contains('open') && sheetTitle.textContent === '내 방명록') { const a = document.activeElement; if (!(a && sheetExtra.contains(a) && /INPUT|TEXTAREA/.test(a.tagName))) { const y = sheetExtra.scrollTop; openNotes().then(() => { sheetExtra.scrollTop = y; }); } }
  });
  if (store.supports.ilchon) { refreshIlchons().then(startDm); store.watchIlchons(() => { const before = state.ilchon.incoming.length; refreshIlchons().then(() => { if (state.ilchon.incoming.length > before) { ntoast('새 열쇠친구 신청이 왔어요'); buildFeed(); } }); }); }
  if (store.supports.block) store.myBlocks().then((b) => { state.blocked = new Set(b); }).catch(() => {});
  if (store.supports.shop) { store.myPurchases().then((b) => { state.owned = new Set(b); }).catch(() => {}); refreshCoins(); }
  if (store.checkIn) setTimeout(doCheckIn, 2500);
  setTimeout(showGift, 4000); setTimeout(checkNewYearGuest, 6000); nyCountdown(); setInterval(() => { if (!document.getElementById('nyCd')) nyCountdown(); }, 60000);
  setTimeout(bdayNotice, 6500); setTimeout(checkAge, 9000);
  if (store.supports.feed && !replyWatch) replyWatch = store.watchMyReplies((ev) => { ntoast(`내 쪽지에 답글이 달렸어요: ${ev.reply}`); buildFeed(); });
  if (store.watchCares && !state.careWatch) state.careWatch = store.watchCares((c) => { if (state.blocked.has(c.by)) return; ntoast(c.kind === 'water' ? `💧 ${c.who}님이 내 화분에 물을 줬어요` : `🐟 ${c.who}님이 물고기 먹이를 줬어요`); buildFeed(); });
  if (store.watchNoteHearts && !state.heartWatch) state.heartWatch = store.watchNoteHearts((ev) => (buildFeed(), ntoast(ev.kind === 'mine' ? '내가 남긴 쪽지에 누군가 하트를 눌렀어요 💗' : '내 방명록 쪽지에 누군가 하트를 눌렀어요 💗')));
  if (store.supports.feed && !postWatch) postWatch = store.watchMyPosts((ev) => { ntoast(ev.kind === 'like' ? '누군가 내 영상에 좋아요를 눌렀어요 ❤️' : ev.kind === 'reply' ? `↩️ ${ev.who}님이 내 댓글에 답글: ${ev.body}` : `${ev.who}님이 댓글을 남겼어요: ${ev.body}`); buildFeed(); refreshCoins(); });
  rebuild(); refreshCounts(); loadExtras(state.me); syncMusic(); joinLiveFor(state.me); loadStreak(); setTimeout(buildFeed, 1500); setTimeout(doorGuests, 2500);
  setTimeout(inAppNotice, 12000);
  if (state.toSalon) { state.toSalon = false; enterSalon(); } else if (state.returnTo) { const id = state.returnTo; state.returnTo = null; enterRoomById(id); }
}
var othersAt = 0;
async function loadOthers(force) {
  if (!force && state.others.length && Date.now() - othersAt < 60000) return; // 1분 안에 불러온 목록은 다시 쓰기
  let real = [];
  try { real = await store.listRooms(); othersAt = Date.now(); } catch (e) {}
  real = real.filter((r) => Array.isArray(r.items) && r.name && !/^(테스트|질문시험|바뀐이름)/.test(r.name) && !state.blocked.has(r.id) && !(r.items.find((d) => d.type === '_wear') || {}).hidden && (!state.me || r.id !== state.me.id)).map((r) => ({ ...r, items: r.items.slice(0, 24) }));
  { const mix = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }; // 파도타기 순서 매번 섞기(열쇠친구 먼저, 최근 1주 안에 꾸민 방은 앞쪽에 더 자주)
    const wk = Date.now() - 7 * 864e5, fr = mix(real.filter((r) => isFriend(r.id))), rest = real.filter((r) => !isFriend(r.id)); const wv = weekVibe()[0], ch = mix(rest.filter((r) => vibesOf(r).includes(wv))), rest2 = rest.filter((r) => !vibesOf(r).includes(wv)); const fresh = mix(rest2.filter((r) => (r.updatedAt || 0) > wk)), old = mix(rest2.filter((r) => !((r.updatedAt || 0) > wk))); real = [...fr, ...ch, ...fresh, ...old]; }
  // 실제 방이 적을 땐 예시 방을 모두, 10개 넘으면 2개만, 30개 넘으면 예시 방 없이
  const nSample = real.length >= 30 ? 0 : real.length >= 10 ? 2 : SAMPLES.length;
  state.others = [...real, ...SAMPLES.slice(0, nSample)];
  if (!state.others.length) state.others = [...SAMPLES];
}
async function enterRoomById(id) {
  const known = state.others.some((r) => r.id === id); const pr = known ? null : store.getRoom(id).catch(() => null); // 목록 기다리는 동안 그 방도 같이 불러와요
  await loadOthers();
  let i = state.others.findIndex((r) => r.id === id);
  if (i < 0) { try { const r = await (pr || store.getRoom(id)); if (r) { state.others.unshift({ ...r, items: (r.items || []).slice(0, 24) }); i = 0; } } catch (e) {} }
  if (i < 0) { if (state.me) { toast('그 방을 찾지 못했어요'); startMine(); } else { toast('그 방은 문을 닫았어요. 다른 방을 보여 드릴게요'); enterRoom(0); } return; }
  enterRoom(i);
}
// ───── 실시간: 같은 방에 있는 사람 · 감정표현 ─────
let live = null, liveRoom = null, liveState = {};
const EMO = { five: '🙌', hi: '👋', heart: '💗', jump: '⭐', laugh: '😆', wow: '😮', cry: '😭', angry: '😤', love: '🥰' };
const FACES = ['laugh', 'wow', 'cry', 'angry', 'love'];
function myActor() { return view === 'surf' ? visitor : owner; }
function joinLiveFor(r) {
  const id = r && (!r.sample || r.salon) ? r.id : null;
  if (id === liveRoom && live) { applyLive(); return; }
  if (live) { live.leave(); live = null; } liveRoom = id; liveState = {}; clearGhosts(); renderLiveCount();
  if (!id || (!state.me && !r.salon)) return; const sf = state.me || { ...state.draft, name: '손님' };
  const a = myActor(); const me = { name: sf.name, shirt: sf.shirt, hair: sf.hair, wear: wearOf(sf), x: a ? a.position.x : 0, z: a ? a.position.z : 0 };
  liveAt = Date.now();
  live = store.joinLive(id, me, {
    sync: (ps) => { const before = new Set(Object.keys(liveState)); liveState = ps; applyLive();
      if (state.salon) { salonHead(); setTimeout(salonSettle, 900); }
      if (Date.now() - liveAt < 2500) return; const myId = store.info().uid, cur = room();
      for (const k of Object.keys(ps)) { if (before.has(k) || k === myId || state.blocked.has(k)) continue; const nm = ((ps[k] || [])[0] || {}).name || '이웃';
        if (view === 'me') { ntoast(`${nm}님이 내 방에 들어왔어요 🚪`); const a = myActor(); if (a) setTimeout(() => showEmote(a, 'hi'), 400); }
        else if (cur && k === cur.id) ntoast(`방 주인 ${nm}님이 돌아왔어요`); else ntoast(cur && cur.salon ? `${nm}님이 사랑방에 왔어요` : `${nm}님도 이 방에 왔어요`); } if (cur && cur.salon) { salonHead(); setTimeout(salonSettle, 600); } },
    move: (p) => { const gm = ghosts.get(p.id); if (gm) { if (gm.mesh.userData.sit) standUp(gm.mesh); gm.tx = p.x; gm.tz = p.z; gm.pose = p.pose || null; } },
    emote: (p) => { const gm = ghosts.get(p.id); if (gm && EMO[p.e]) showEmote(gm.mesh, p.e); },
    say: (p) => { const gm = ghosts.get(p.id); if (gm && !state.blocked.has(p.id) && typeof p.text === 'string') { showSay(gm.mesh, p.text); logSay(((liveState[p.id] || [])[0] || {}).name || '이웃', p.text, false); } },
    poke: (p) => { if (state.blocked.has(p.id) || !liveState[p.id]) return; const now = Date.now(); if (pokeIn[p.id] && now - pokeIn[p.id] < 8000) return; pokeIn[p.id] = now; const gm = ghosts.get(p.id); if (gm) { showEmote(gm.mesh, 'hi'); } const nm = ((liveState[p.id] || [])[0] || {}).name || p.name || '이웃'; ntoast(`${nm}님이 나에게 손을 흔들어요 👋`); const a = myActor(); if (a) setTimeout(() => showEmote(a, 'hi'), 300); },
  });
}
function clearGhosts() { for (const [k, gm] of ghosts) { if (!gm.isOwner) roomGroup.remove(gm.mesh); } ghosts.clear(); }
function applyLive() {
  const myId = store.info().uid, r = room(); if (!r) return;
  const keys = Object.keys(liveState).filter((k) => k !== myId);
  for (const [k, gm] of ghosts) if (!keys.includes(k) || gm.mesh.parent !== roomGroup) { if (!gm.isOwner && gm.mesh.parent) roomGroup.remove(gm.mesh); ghosts.delete(k); }
  for (const k of keys) {
    if (ghosts.has(k)) continue; const meta = (liveState[k] || [])[0] || {};
    if (k === r.id && owner) { ghosts.set(k, { mesh: owner, isOwner: true, tx: meta.x ?? owner.position.x, tz: meta.z ?? owner.position.z, pose: meta.pose || null }); continue; }
    const m = minimi(meta.shirt ?? 0xc7a0ff, meta.hair ?? 0x3b2a24, meta.wear); m.position.set(meta.x ?? 2.6, 0, meta.z ?? -3); roomGroup.add(m); nameTag(m, meta.name || '이웃');
    ghosts.set(k, { mesh: m, tx: m.position.x, tz: m.position.z, name: meta.name, pose: meta.pose || null });
  }
  renderLiveCount();
}
var liveAt = 0;
var pokeIn = {}, pokeOut = {};
function openLivePeople() {
  const myId = store.info().uid, r = room(); const keys = Object.keys(liveState).filter((k) => k !== myId && !state.blocked.has(k));
  const rows = keys.map((k) => { const m = (liveState[k] || [])[0] || {}; return `<div class="liveRow"><i class="liveDot" aria-hidden="true"></i><b>${esc(m.name || '이웃')}${r && k === r.id ? ' (방 주인)' : ''}</b><button class="btn" data-poke="${esc(k)}">손 흔들기</button>${r && k === r.id && view === 'surf' && owner ? '<button class="btn" data-duo="1">같이 찍기</button>' : ''}${r && k !== r.id ? `<button class="btn" data-go="${esc(k)}">방 가기</button>` : ''}</div>`; }).join('');
  openSheet(`지금 같이 있는 사람 ${keys.length + 1}명`, state.salon ? '나를 포함해 지금 사랑방에 있는 사람이에요. 손을 흔들면 상대에게 알림이 가요.' : '나를 포함해 지금 이 방에 있는 사람이에요. 손을 흔들면 상대에게 알림이 가요.', rows || '<p class="muted">지금은 나 혼자예요.</p>');
  for (const b of sheetExtra.querySelectorAll('[data-poke]')) b.onclick = () => { const k = b.dataset.poke, now = Date.now(); if (pokeOut[k] && now - pokeOut[k] < 10000) return toast('조금 있다가 다시 흔들어 주세요'); pokeOut[k] = now; if (live && live.poke) live.poke(k); doEmote('hi'); const m = (liveState[k] || [])[0] || {}; toast(`${m.name || '이웃'}님에게 손을 흔들었어요`); b.disabled = true; setTimeout(() => { b.disabled = false; }, 10000); };
  for (const b of sheetExtra.querySelectorAll('[data-go]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.go); };
  for (const b of sheetExtra.querySelectorAll('[data-duo]')) b.onclick = () => { sheet.classList.remove('open'); ootdCard('v', true); };
}
function renderLiveCount() { const el = $('liveCount'); if (!el) return; if (!el.onclick) el.onclick = openLivePeople; const n = Object.keys(liveState).length; el.hidden = n < 2 || state.salon; el.textContent = `${n}명`; el.setAttribute('aria-label', `지금 ${n}명이 이 방에 같이 있어요`); el.title = `지금 ${n}명 같이 있어요`; }
function showEmote(m, kind) {
  const el = document.createElement('div'); el.className = 'emoteFx'; el.textContent = EMO[kind]; labelLayer.appendChild(el);
  emotes.push({ m, el, t0: clock.getElapsedTime(), jump: kind === 'jump', wave: kind === 'hi' || kind === 'five' });
  if (kind === 'five') { const others = [owner, visitor, ...[...ghosts.values()].map((g) => g.mesh)].filter((x) => x && x !== m); let best = null, bd = 2.6; for (const o of others) { const d = o.position.distanceTo(m.position); if (d < bd) { bd = d; best = o; } }
    if (best) { m.rotation.y = Math.atan2(best.position.x - m.position.x, best.position.z - m.position.z); best.rotation.y = m.rotation.y + Math.PI; const el2 = document.createElement('div'); el2.className = 'emoteFx'; el2.textContent = '✋'; labelLayer.appendChild(el2); emotes.push({ m: best, el: el2, t0: clock.getElapsedTime(), wave: true });
      setTimeout(() => { const mid = new THREE.Group(); mid.position.set((m.position.x + best.position.x) / 2, 0, (m.position.z + best.position.z) / 2); roomGroup.add(mid); const el3 = document.createElement('div'); el3.className = 'emoteFx big'; el3.textContent = '짝! ✨'; labelLayer.appendChild(el3); emotes.push({ m: mid, el: el3, t0: clock.getElapsedTime() }); setTimeout(() => roomGroup.remove(mid), 2500); }, 350); } }
}
var sayLog = [], sayLogRoom = null, lastSayAt = 0;
function logSay(who, text, mine) { const r = room(); const rid = r ? r.id : null; if (rid !== sayLogRoom) { sayLog = []; sayLogRoom = rid; } const t = cleanSay(text); if (!t.trim()) return; sayLog.push({ who, text: t, at: Date.now(), mine }); if (sayLog.length > 10) sayLog.shift(); }
let careFx = [];
function serveTea(rid) { const r = visiting(); if (view !== 'surf' || !visitor || !r || r.id !== rid) return; const sk = snackOf(r), S = SNACKS[sk]; const cup = new THREE.Group(); const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.03, 20), new THREE.MeshStandardMaterial({ color: 0xffe0ec })); cup.add(pl);
  if (S[2] != null) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.22, 16), new THREE.MeshStandardMaterial({ color: 0xffffff })); c.position.y = 0.11; cup.add(c); const tea = new THREE.Mesh(new THREE.CircleGeometry(0.14, 16), new THREE.MeshBasicMaterial({ color: S[2] })); tea.rotation.x = -Math.PI / 2; tea.position.y = 0.21; cup.add(tea); const h = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12), new THREE.MeshStandardMaterial({ color: 0xffffff })); h.position.set(0.17, 0.12, 0); cup.add(h); }
  else if (sk === 'cookie') { for (let i = 0; i < 3; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0xd9a066 })); k.position.set((i - 1) * 0.13, 0.04 + (i === 1 ? 0.04 : 0), 0); cup.add(k); } }
  else { [0xffffff, 0xff9fbf, 0x9be3a8].forEach((c, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: c })); b.position.set(0, 0.08 + i * 0.1, 0); cup.add(b); }); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 6), new THREE.MeshStandardMaterial({ color: 0xd9b48f })); st.position.y = 0.22; cup.add(st); }
  cup.position.set(visitor.position.x + 0.55, 0.05, visitor.position.z + 0.35); roomGroup.add(cup); if (owner) showSay(owner, `${S[0]} ${S[1]} 드세요`); const last = S[1].charCodeAt(S[1].length - 1), jo = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 ? '을' : '를'; toast(`${S[0]} ${r.name}님 방에서 ${S[1]}${jo} 대접받았어요`); }
const blooms = new Map();
function addBlooms() { for (const g of itemMeshes) { const d = room().items[g.userData.index]; if (!d || d.type !== 'plant' || g.userData.bloom) continue; const fl = new THREE.Group(); [[0.35, 2.3, 0.2, 0xff6b9a], [-0.3, 2.5, -0.1, 0xffd166], [0.05, 2.75, 0.3, 0xffffff], [-0.15, 2.2, 0.38, 0xc7a0ff]].forEach(([x, y, z, c]) => { const f = new THREE.Group(); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; f.add(new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), new THREE.MeshStandardMaterial({ color: c })).translateX(Math.cos(a) * 0.1).translateZ(Math.sin(a) * 0.1)); } f.add(new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffb703 }))); f.position.set(x, y, z); fl.add(f); }); g.add(fl); g.userData.bloom = fl; } }
function bloomFor(r) { if (!r || r.sample || !store.waterWeek) return; const c = blooms.get(r.id); if (c != null) { if (c >= 5) addBlooms(); return; } store.waterWeek(r.id).then((n) => { blooms.set(r.id, n); if (room() && room().id === r.id) { if (n >= 5) addBlooms(); if (n) renderUI(); } }).catch(() => {}); }
function careLog(kind) { const r = room(); if (view !== 'surf' || !state.me || !r || r.sample || !store.care) return; store.care(r.id, state.me.name, kind).then((ok) => { if (ok) toast(`${r.name}님에게 ${kind === 'water' ? '물 준 걸' : '먹이 준 걸'} 알렸어요`); }).catch(() => {}); }
function careSpray(g, color, fall, y0) { const grp = new THREE.Group(); for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color, transparent: true })); p.position.set((Math.random() - 0.5) * 0.7, y0, (Math.random() - 0.5) * 0.7); grp.add(p); } grp.position.copy(g.position); roomGroup.add(grp); careFx.push({ g: grp, t0: clock.getElapsedTime(), fall, y0 }); }
function interact(g, d) {
  if (d.type === 'plant' || d.type === 'hangplant') { careSpray(g, 0x6bb8ff, true, d.type === 'hangplant' ? 4.2 : 2.6); const s0 = g.scale.y; g.scale.y = s0 * 1.08; setTimeout(() => { g.scale.y = s0; }, 700); showItemTip(g, '💧 물을 줬어요. 쑥쑥 자라라!'); careLog('water'); return true; }
  if (d.type === 'fishbowl' || d.type === 'aquarium') { careSpray(g, 0xffb347, true, d.type === 'aquarium' ? 3.4 : 2.4); showItemTip(g, '🐟 먹이를 줬어요. 냠냠!'); careLog('feed'); return true; }
  if (d.type === 'fireplace') { bgm.jingle('crackle'); for (const f of (g.userData.flames || [])) { f.scale.y = 1.6; } showItemTip(g, '🔥 타닥타닥… 방이 따뜻해졌어요'); return true; }
  if (d.type === 'pouch') { bgm.jingle('bells'); showItemTip(g, '🧧 복 많이 받으세요! 올해도 좋은 일만 가득'); return true; }
  if (d.type === 'tteokguk') { bgm.jingle('click'); showItemTip(g, '🥣 떡국 한 그릇 먹고 한 살 더!'); return true; }
  if (d.type === 'cocoa') { bgm.jingle('click'); showItemTip(g, '☕ 따뜻한 코코아 한 모금, 후~'); return true; }
  if (d.type === 'lamp' && g.userData.lamp) { const L = g.userData.lamp; L.off = !L.off; bgm.jingle('click'); setNight(night); showItemTip(g, L.off ? '💡 스탠드를 껐어요' : '💡 스탠드를 켰어요'); return true; }
  if (d.type === 'tv' && g.userData.screen) { const sc = g.userData.screen; sc.userData.off = !sc.userData.off; sc.material.color.set(sc.userData.off ? 0x111111 : 0xffffff); bgm.jingle('click'); showItemTip(g, sc.userData.off ? '📺 TV를 껐어요' : '📺 TV를 켰어요'); return true; }
  if (d.type === 'piano' || d.type === 'guitar') { bgm.jingle(d.type); showItemTip(g, d.type === 'piano' ? '🎹 띵-동-댕' : '🎸 지잉~'); return true; }
  if (d.type === 'cat') { bgm.jingle('meow'); showItemTip(g, '🐱 야옹'); return true; }
  return false;
}
// Day 163: 남의 방 가구 눌러 '내 방에도 놓기'
// Day 165: 따라 놓기 쪽지로 '인기 가구' 찾기(내 방 정보)
// Day 166: 가구로 방 분위기 태그 자동으로 붙이기(파도타기 카드)
const VIBES = [['🌿 초록초록', ['plant', 'hangplant', 'aquarium', 'fishbowl']], ['🎵 음악 방', ['piano', 'guitar', 'turntable', 'discoball']], ['📚 책 읽는 방', ['shelf', 'wallshelf', 'lamp']], ['🎮 놀이터', ['arcade', 'tv', 'beanbag', 'neon']], ['❄️ 겨울 감성', ['xtree', 'fireplace', 'cocoa', 'snowman', 'sleigh']], ['🐱 동물 친구', ['cat', 'cushion', 'fishbowl', 'aquarium']], ['🎨 작업실', ['easel', 'desk', 'poster', 'pframe']]];
function vibesOf(r) { const its = (r && r.items || []).filter((d) => d.type && d.type[0] !== '_'); if (its.length < 3) return []; const cnt = (ts) => its.filter((d) => ts.includes(d.type)).length;
  const got = VIBES.map(([n, ts]) => [n, cnt(ts)]).filter(([, c]) => c >= 2).sort((a, b) => (b[0] === weekVibe()[0]) - (a[0] === weekVibe()[0]) || b[1] - a[1]).slice(0, 2).map(([n]) => n); if (its.length >= 15) got.push('🧸 꽉 찬 방'); else if (its.length <= 5) got.push('🤍 미니멀'); return got.slice(0, 3); }
function moodChips(r) { const got = vibesOf(r); return got.length ? `<div class="moodRow" aria-label="방 분위기">${got.map((n) => `<button type="button" data-vibe="${esc(n)}" aria-label="${esc(noEmo(n))} 분위기 방 더 보기">${esc(noEmo(n))}</button>`).join('')}</div>` : ''; }
// Day 171: 예시 방 2곳에 이번 주 주제 가구를 놓아 챌린지 방 목록이 비지 않게
setTimeout(() => { const ts = weekVibe()[1].filter((t) => !WALL_TYPES.includes(t) && t !== 'hangplant'); [[SAMPLES[0], [[1.5, -3.9], [2.6, -0.6]]], [SAMPLES[1], [[1.5, -4.0], [2.9, -1.2]]]].forEach(([r, sp], k) => { if (vibesOf(r).includes(weekVibe()[0])) return; const add = ts.filter((t) => !r.items.some((d) => d.type === t)); (k ? add.slice().reverse() : add).slice(0, 2).forEach((t, i) => r.items.push(it(t, sp[i][0], sp[i][1]))); }); }, 0);
// Day 169: 주간 분위기 챌린지(한국 시간 월요일마다 주제 바뀜) — 달성하면 배지, 파도타기에서 친구 다음 앞쪽
function weekKey() { const d = KST(); const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7))); return mon.toISOString().slice(0, 10); }
function weekVibe() { const n = Math.floor(Date.parse(weekKey()) / (7 * 864e5)); return VIBES[((n % VIBES.length) + VIBES.length) % VIBES.length]; }
function challengeBar(r) { const [v, ts] = weekVibe(), ok = vibesOf(r).includes(v), wk = weekKey(), w = wearRaw(r);
  if (ok && !(Array.isArray(w.ch) && w.ch.includes(wk)) && r === state.me) { let ww = state.me.items.find((d) => d.type === '_wear'); if (!ww) { ww = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(ww); } ww.ch = [...(Array.isArray(ww.ch) ? ww.ch : []), wk].slice(-52); setTimeout(() => { save(true); toast(`🏆 이번 주 챌린지 ${v} 달성! 파도타기에서 앞쪽에 보여요`); }, 300); }
  const need = ts.map((t) => CATALOG.find((c) => c.type === t)).filter(Boolean).slice(0, 3).map((c) => c.name).join('·');
  return `<div class="chBar ${ok ? 'done' : ''}"><span>${ok ? `이번 주 챌린지 <b>${esc(noEmo(v))}</b> 달성` : `이번 주 챌린지 <b>${esc(noEmo(v))}</b> · ${esc(need)} 중 2개를 놓아 보세요`}</span><span class="chAct"><button type="button" class="linkBtn" id="chSee">달성한 방 보기</button>${ok && store.supports.feed ? '<button type="button" class="linkBtn" id="chPost">피드에 자랑</button>' : ''}</span></div>`; }
async function postChallenge() { const [v] = weekVibe(); const b = $('chPost'); if (b) { b.disabled = true; b.textContent = '올리는 중…'; }
  try { renderer.render(scene, camera); const blob = await new Promise((res) => renderer.domElement.toBlob(res, 'image/jpeg', 0.88)); const path = await store.uploadMedia(blob, 'photo'); await store.createPost({ kind: 'photo', path, caption: `이번 주 분위기 챌린지 ${v} 달성! 🏆 #분위기챌린지 #${v.replace(/^\S+\s/, '').replace(/\s/g, '')}` }); toast('피드에 올렸어요! 🏆'); } catch (e) { toast('올리지 못했어요. 잠시 뒤 다시 해 봐요'); } if (b) { b.disabled = false; b.textContent = '피드에 자랑'; } }
// Day 171: 휴대폰에선 방이 먼저 보이게 — 챌린지·분위기·자리 비움은 접어 둠(누르면 펴짐, 이 기기에 기억)
function cardMore() { const v = pref('cardMore'); return v == null ? true : v === '1'; }
function challengeOk(r) { return vibesOf(r).includes(weekVibe()[0]); }
// Day 168: 내 방 분위기 + 그 분위기 가구 추천(안 놓은 것, 잠금 아닌 것 3개)
function canPlace(c) { return !(c.lv && levelOf(state.counts.total).lv < c.lv) && !(c.shop && !state.owned.has(c.shop)); }
function vibeTips(r) { const v = vibesOf(r).find((n) => VIBES.some(([m]) => m === n)); const have = new Set((r.items || []).map((d) => d.type));
  const pool = v ? VIBES.find(([m]) => m === v)[1] : ['plant', 'lamp', 'shelf', 'rug', 'turntable', 'cat']; const sug = pool.map((t) => CATALOG.find((c) => c.type === t)).filter((c) => c && !have.has(c.type) && canPlace(c)).slice(0, 3);
  if (!sug.length) return ''; return `<div class="vibeTip"><small>${v ? `${esc(noEmo(v))} 분위기에 어울려요` : '가구 2개를 맞추면 분위기 태그가 생겨요'}</small>${sug.map((c) => `<button type="button" data-vadd="${c.type}"><span class="sw sw-${c.type}" aria-hidden="true"></span>＋ ${esc(c.name)}</button>`).join('')}</div>`; }
// Day 167: 분위기 태그를 누르면 같은 분위기 방 모아 보기
async function openVibeRooms(v) { openSheet(v === weekVibe()[0] ? `이번 주 챌린지, ${noEmo(v)}` : `${noEmo(v)} 방`, v === weekVibe()[0] ? '이번 주 챌린지를 달성한 방이에요. 눌러서 구경 가요.' : '가구로 본 분위기가 같은 방이에요. 눌러서 놀러 가요.', '<p class="muted">찾는 중…</p>');
  try { await loadOthers(); } catch (e) {} const cur = view === 'surf' ? visiting() : null;
  const l = state.others.filter((x) => x && (!cur || x.id !== cur.id) && !state.blocked.has(x.id) && vibesOf(x).includes(v)).slice(0, 30);
  sheetExtra.innerHTML = l.length ? l.map((x) => `<button class="ilRow wrRow" data-vgo="${esc(x.id)}"><div><b>${esc(x.name)}님 방${x.sample ? ' · 예시' : ''}</b>${x.bio ? `<p>${esc(x.bio)}</p>` : ''}<p class="muted small">${vibesOf(x).join(' · ')}</p></div></button>`).join('') : '<p class="muted">아직 같은 분위기 방이 없어요. 내 방을 이 분위기로 꾸며 보는 건 어때요?</p>';
  for (const b of sheetExtra.querySelectorAll('[data-vgo]')) b.onclick = () => { sheet.classList.remove('open'); const i = state.others.findIndex((x) => x.id === b.dataset.vgo); if (i >= 0 && view === 'surf') enterRoom(i); else enterRoomById(b.dataset.vgo); }; }
function popularItem(notes) { const c = {}, who = {}; for (const n of (notes || state.myNotes || [])) { const m = /^🛋 (.+?) 너무 예뻐서/.exec(n.text || ''); if (!m) continue; const k = m[1]; (who[k] = who[k] || new Set()).add(n.by || n.who); c[k] = who[k].size; }
  const best = Object.entries(c).sort((a, b) => b[1] - a[1])[0]; return best ? `<p class="popItem">인기 가구 <b>${esc(best[0])}</b> · ${best[1]}명이 따라 놓았어요</p>` : ''; }
function canTellCopy(host) { return !!(host && !host.sample && state.me && host.id !== state.me.id && !wearRaw(host).noCopyNote && !(wearRaw(host).notesFriends && !isFriend(host.id)) && pref('copyNote.' + host.id) !== store.today()); }
function offerCopyItem(cat) { const host = view === 'surf' ? visiting() : null; let b = document.getElementById('copyItem'); if (b) b.remove(); b = document.createElement('div'); b.id = 'copyItem'; b.setAttribute('role', 'status');
  const lvLock = cat.lv && levelOf(state.counts.total).lv < cat.lv, shopLock = cat.shop && !state.owned.has(cat.shop);
  b.innerHTML = `<span class="sw sw-${cat.type}" aria-hidden="true"></span><div><b>${esc(cat.name)}</b><small>${lvLock ? `🔒 Lv.${cat.lv}부터 놓을 수 있어요` : shopLock ? `🔑 상점에서 ${cat.price}코인` : '마음에 들면 내 방에도 놓아 보세요'}</small></div>${lvLock ? '' : shopLock ? '<button class="btn" data-ci="shop">상점 보기</button>' : '<button class="btn primary" data-ci="add">내 방에 놓기</button>'}<button class="ciX" aria-label="닫기">✕</button>`;
  document.body.appendChild(b); const close = () => b.remove(); const t = setTimeout(close, 6000); b.querySelector('.ciX').onclick = () => { clearTimeout(t); close(); };
  const add = b.querySelector('[data-ci=add]'); if (add) add.onclick = () => { clearTimeout(t); if (state.me.items.length >= maxItems()) { toast(fullMsg()); return; } state.me.items.push(it(cat.type, +(Math.random() * 2 - 1).toFixed(2), +(Math.random() * 2 - 1).toFixed(2))); pushRecent(cat.type); save(true); close(); const tell = canTellCopy(host); toast(`내 방에 ${cat.name}을(를) 놓았어요!${tell ? ` ${host.name}님에게 소식을 남겼어요` : ' 꾸미기에서 자리를 잡아 주세요'}`); if (tell) { setPref('copyNote.' + host.id, store.today()); store.addNote(host.id, { who: state.me.name, text: `🛋 ${cat.name} 너무 예뻐서 내 방에도 따라 놓았어요!`, c: '#c9f2dd' }).catch(() => {}); } };
  const sh = b.querySelector('[data-ci=shop]'); if (sh) sh.onclick = () => { clearTimeout(t); close(); openShop(() => refreshCoins()); };
}
function showItemTip(g, text) {
  if (g.userData.tip) { g.userData.tip.el.remove(); hotspots = hotspots.filter((h) => h !== g.userData.tip); g.userData.tip = null; } const el = document.createElement('div'); el.className = 'bubble say itemTip'; el.textContent = text; labelLayer.appendChild(el);
  const box = new THREE.Box3().setFromObject(g); const hs = { el, pos: new THREE.Vector3(0, Math.min(5, box.max.y - g.position.y + 0.4), 0), obj: g }; hotspots.push(hs); g.userData.tip = hs;
  setTimeout(() => { el.remove(); hotspots = hotspots.filter((h) => h !== hs); g.userData.tip = null; }, 2600);
}
function showSay(mesh, text) {
  const t = cleanSay(text); if (!t.trim()) return;
  if (mesh.userData.say) { mesh.userData.say.el.remove(); hotspots = hotspots.filter((h) => h !== mesh.userData.say); }
  const el = document.createElement('div'); el.className = 'bubble say'; el.textContent = t; labelLayer.appendChild(el);
  const hs = { el, pos: new THREE.Vector3(0, mesh.userData.sit && mesh.userData.sit.sleep ? 2.2 : 3.5, 0), obj: mesh }; hotspots.push(hs); mesh.userData.say = hs;
  setTimeout(() => { el.remove(); hotspots = hotspots.filter((h) => h !== hs); if (mesh.userData.say === hs) mesh.userData.say = null; }, 5000);
}
function openSay() {
  if (state.salon && view === 'surf') { const i = $('salIn'); return i ? i.focus() : joinFirst('salon', '이야기하려면 내 방부터 만들어요'); }
  if (!state.me) { const v = visiting(); openSheet('말풍선으로 말하기', '내 방을 만들면 이름을 걸고 말할 수 있어요. 인사·하트·점프는 지금도 해 볼 수 있어요.', '<div class="actions"><button class="btn primary" id="sayJoin">내 방 만들기</button></div>'); $('sayJoin').onclick = () => joinFirst(v && v.id); return; }
  const r = room(); if (!r || r.id !== sayLogRoom) { sayLog = []; sayLogRoom = r ? r.id : null; }
  const logH = sayLog.length ? `<div class="sayLog" aria-label="최근 말풍선">${sayLog.map((x) => `<p class="${x.mine ? 'me' : ''}"><b>${esc(x.mine ? '나' : x.who)}</b> ${esc(x.text)} <span>${esc(ago(x.at))}</span></p>`).join('')}</div>` : '';
  openSheet('말풍선으로 말하기', '같은 방에 있는 사람에게 5초 동안 보여요. 최근 10개만 이 화면에 잠깐 남고, 어디에도 저장되지 않아요.', logH + '<form id="sayF" class="noteForm"><div class="row"><input id="sayIn" maxlength="40" autocomplete="off" placeholder="안녕! 방 예쁘다"><button class="btn primary" type="submit">말하기</button></div></form>');
  setTimeout(() => $('sayIn') && $('sayIn').focus(), 50);
  $('sayF').addEventListener('submit', (e) => { e.preventDefault(); const v = $('sayIn').value.trim(); if (!v) return; if (Date.now() - lastSayAt < 1500) return toast('조금 천천히 말해 주세요'); lastSayAt = Date.now(); const a = myActor(); if (a) showSay(a, v); if (live) live.say(cleanSay(v)); logSay(state.me.name, v, true); sheet.classList.remove('open'); });
}
function doEmote(kind) { const a = myActor(); if (!a) return; showEmote(a, kind); if (live) live.emote(kind); }
for (const b of document.querySelectorAll('[data-emote]')) b.addEventListener('click', () => doEmote(b.dataset.emote));
if ($('sayBtn')) $('sayBtn').addEventListener('click', openSay);
if ($('faceBtn')) $('faceBtn').addEventListener('click', () => { const row = $('faceRow'); row.hidden = !row.hidden; });
for (const b of document.querySelectorAll('[data-face]')) b.addEventListener('click', () => { doEmote(b.dataset.face); $('faceRow').hidden = true; });
// ───── 방 레벨 · 한 장 연속 · 알림함 ─────
const LEVELS = [[0, '새 방'], [5, '단골 생김'], [20, '동네 사랑방'], [50, '인기 미니룸'], [150, '전설의 방']];
function checkLevelUp(total) {
  const L = levelOf(total), k = 'doory.lv.' + state.me.id; let prev = 0; try { prev = +localStorage.getItem(k) || 0; localStorage.setItem(k, String(L.lv)); } catch (e) { return; }
  if (prev && L.lv > prev) { confetti(); toast(`🎉 방 레벨 업! Lv.${L.lv} ${L.title}`); }
}
function confetti() {
  if (reduce.matches) return; const box = document.createElement('div'); box.className = 'confetti'; box.setAttribute('aria-hidden', 'true');
  const cols = ['#ff6b9a', '#ffd166', '#6bb8ff', '#9be3a8', '#c7a0ff', '#ff9f5a'];
  for (let i = 0; i < 70; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length]; p.style.animationDelay = (Math.random() * 0.6).toFixed(2) + 's'; p.style.animationDuration = (2 + Math.random() * 1.5).toFixed(2) + 's'; p.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(p); }
  document.body.appendChild(box); setTimeout(() => box.remove(), 4200);
}
const roomAge = (r) => (r && r.createdAt ? Math.floor((Date.now() - r.createdAt) / 864e5) + 1 : 0);
const AGES = [[365, '👑', '1년'], [100, '🏆', '100일'], [50, '🎖️', '50일'], [30, '🌙', '30일'], [7, '🌱', '7일']];
function waterChip(r) { const n = r && !r.sample ? blooms.get(r.id) : 0; return n ? `<span class="ageBadge water" title="최근 7일 손님들이 화분에 물을 준 횟수">${n}${n >= 5 ? ' 🌸' : ''}</span>` : ''; }
function ageBadge(r) { const d = roomAge(r), a = AGES.find(([n]) => d >= n); return a && !r.sample ? `<span class="ageBadge" title="방을 만든 지 ${d}일째">${a[1]} ${a[2]}</span>` : ''; }
function checkAge() { if (!state.me) return; const d = roomAge(state.me), a = AGES.find(([n]) => d === n); if (!a) return; const k = 'doory.age.' + state.me.id + '.' + a[0]; try { if (localStorage.getItem(k)) return; localStorage.setItem(k, '1'); } catch (e) { return; } confetti(); toast(`${a[1]} 방을 만든 지 ${a[2]}이 됐어요! 배지를 받았어요`); }
function levelOf(total) { let i = 0; LEVELS.forEach(([n], k) => { if (total >= n) i = k; }); return { lv: i + 1, title: LEVELS[i][1], next: LEVELS[i + 1] ? LEVELS[i + 1][0] : null }; }
let streak = 0;
async function loadStreak() {
  if (!store.supports.gallery || !state.me) return;
  try {
    const days = new Set((await store.listPhotos(state.me.id)).map((p) => p.day));
    let d = Date.parse(store.today()), n = 0; if (!days.has(store.today())) d -= 864e5;
    while (days.has(new Date(d).toISOString().slice(0, 10))) { n++; d -= 864e5; }
    streak = n; if (view === 'me') renderUI();
  } catch (e) {}
}
const seenKey = 'doory.seen';
const getSeen = () => { try { return +localStorage.getItem(seenKey) || 0; } catch (e) { return 0; } };
let feed = [];
async function buildFeed() {
  if (!state.me) return;
  const items = [], tasks = [];
  for (const n of state.myNotes) items.push({ at: n.at || 0, icon: '📝', text: `${n.who}님이 문에 쪽지를 붙였어요: "${n.text}"`, go: n.by });
  for (const x of state.ilchon.friends) { if (!x.since) continue; const d = daysSince(x.since); if (MILES.includes(d)) items.push({ at: Date.parse(store.today() + 'T00:00:00+09:00'), label: '오늘', icon: '🎉', text: `${x.otherName}님과 열쇠친구가 된 지 ${d}일이에요!`, go: x.other }); }
  for (const x of state.ilchon.incoming) items.push({ at: x.at || 0, icon: '💌', text: `${x.otherName}님이 열쇠친구를 신청했어요`, act: 'ilchon' });
  if (state.extras.id === state.me.id) for (const p of state.extras.pyeongs) items.push({ at: p.at || 0, icon: '💬', text: `${p.who}님이 친구 한마디를 남겼어요: "${p.body}"`, go: p.author });
  tasks.push((async () => { if (store.supports.feed) { try { const rp = await store.myReplies(); for (const x of rp) items.push({ at: x.at, icon: '↩️', text: `${x.name}님이 내 쪽지에 답글: "${x.reply}"`, go: x.room }); } catch (e) {} } })());
  tasks.push((async () => { if (store.supports.feed) { try { if (postWatch) postWatch.refresh(); const act = await store.myPostActivity(); for (const a of act) if (!state.blocked.has(a.by)) items.push({ at: a.at, icon: a.kind === 'like' ? '❤️' : '💬', text: a.kind === 'like' ? `${a.who}님이 내 영상·사진을 좋아해요` : `${a.who}님이 댓글을 남겼어요: "${a.body}"`, act: 'post', post: a.post }); } catch (e) {} } })());
  tasks.push((async () => { if (store.myReplyActivity) { try { for (const x of await store.myReplyActivity()) if (!state.blocked.has(x.by)) items.push({ at: x.at, icon: '↩️', text: `${x.who}님이 내 댓글에 답글: "${x.body}"`, act: 'post', post: x.post, owner: x.owner }); } catch (e) {} } })());
  tasks.push((async () => { if (store.myCares) { try { for (const c of await store.myCares()) if (!state.blocked.has(c.by)) items.push({ at: c.at, icon: c.kind === 'water' ? '💧' : '🐟', text: c.kind === 'water' ? `${c.who}님이 내 화분에 물을 줬어요` : `${c.who}님이 물고기 먹이를 줬어요`, go: c.by }); } catch (e) {} } })());
  tasks.push((async () => { if (store.myHeartActivity) { try { for (const h of await store.myHeartActivity()) items.push({ at: h.at, icon: '💗', text: h.mine ? `내가 남긴 쪽지 "${h.body}"에 하트가 눌렸어요` : `내 방명록 쪽지 "${h.body}"에 하트가 눌렸어요`, go: h.mine ? h.room : null }); } catch (e) {} } })());
  tasks.push((async () => { try { const vs = await store.listVisitors(state.me.id); const t = store.today(); for (const v of vs.filter((v) => v.day === t).slice(0, 10)) items.push({ at: Date.parse(t + 'T00:00:00+09:00'), label: '오늘', icon: '👣', text: `${v.name}님이 오늘 놀러 왔어요`, go: v.id }); } catch (e) {} })());
  await Promise.all(tasks);
  feed = items.sort((a, b) => b.at - a.at).slice(0, 40); renderBell();
}
function renderBell() { const b = $('bellBtn'); if (!b) return; const seen = getSeen(); const n = feed.filter((f) => f.at > seen).length; b.innerHTML = `${ic('bell')}${n ? `<i class="badge">${n > 9 ? '9+' : n}</i>` : ''}`; b.hidden = !state.me || !store.supports.explore; }
var bellFilter = 'all';
const BELL_KINDS = { all: ['전체', () => true], heart: ['하트·좋아요', (f) => /💗|❤️/.test(f.icon)], talk: ['쪽지·댓글', (f) => /📝|💬|↩️/.test(f.icon)], friend: ['친구', (f) => /💌|🎉|👣/.test(f.icon)] };
function openFeed(keepSeen) {
  const seen = keepSeen || getSeen(); const fil = BELL_KINDS[bellFilter] ? bellFilter : 'all'; const rows = feed.map((f, i) => [f, i]).filter(([f]) => BELL_KINDS[fil][1](f));
  const nNew = feed.filter((f) => f.at > seen).length; const fresh = rows.filter(([f]) => f.at > seen), old = rows.filter(([f]) => f.at <= seen);
  const row = ([f, i]) => `<button class="feedRow ${f.at > seen ? 'new' : ''}" data-f="${i}"><span>${f.icon}</span><div><p>${esc(f.text)}</p><small>${esc(f.label || ago(f.at))}</small></div></button>`;
  const chips = `<div class="chips bellChips" role="group" aria-label="알림 종류">${Object.entries(BELL_KINDS).map(([k, [n]]) => `<button class="tagChip ${k === fil ? 'on' : ''}" data-bf="${k}" aria-pressed="${k === fil}">${n}</button>`).join('')}</div>`;
  const body = !feed.length ? '<p class="muted">아직 새 소식이 없어요.</p>' : chips + (fresh.length ? `<p class="bellHead">새 소식 ${fresh.length}</p>${fresh.map(row).join('')}` : '') + (old.length ? `<p class="bellHead">지난 소식</p>${old.map(row).join('')}` : '') + (!rows.length ? '<p class="muted">이 종류의 소식은 아직 없어요.</p>' : '');
  openSheet('새 소식', nNew ? `안 읽은 소식 ${nNew}개가 있어요. 열어 봤으니 모두 읽음으로 바뀌어요.` : '내 방에 생긴 일들이에요.', body);
  try { localStorage.setItem(seenKey, String(Date.now())); } catch (e) {} renderBell();
  for (const b of sheetExtra.querySelectorAll('[data-bf]')) b.onclick = () => { bellFilter = b.dataset.bf; openFeed(seen); };
  for (const b of sheetExtra.querySelectorAll('[data-f]')) b.onclick = () => { const f = feed[+b.dataset.f]; if (f.act === 'ilchon') return openIlchons(); if (f.act === 'post') { sheet.classList.remove('open'); return openShorts({ owner: f.owner || state.me.id, name: f.owner && f.owner !== state.me.id ? '친구' : state.me.name, startId: f.post }); } if (f.go && f.go !== state.me.id) { sheet.classList.remove('open'); enterRoomById(f.go); } };
}
$('bellBtn').addEventListener('click', () => { const seen0 = getSeen(); if (feed.length) openFeed(seen0); else openSheet('새 소식', '소식을 모으는 중…', '<p class="muted">잠시만요…</p>'); buildFeed().then(() => { if (sheet.classList.contains('open') && sheetTitle.textContent === '새 소식') openFeed(seen0); }); });
// ───── 발자국 · 방 사진 ─────
async function openFootprints() {
  openSheet('발자국', '내 방에 다녀간 사람들이에요. 하루에 한 번씩 남아요.', '<p class="muted">불러오는 중…</p>');
  let list = []; try { list = await store.listVisitors(state.me.id); } catch (e) { sheetExtra.innerHTML = '<p class="muted">발자국을 불러오지 못했어요.</p>'; return; }
  const dayName = (d) => { const t = store.today(); if (d === t) return '오늘'; const y = new Date(Date.parse(t) - 864e5).toISOString().slice(0, 10); return d === y ? '어제' : d.slice(5).replace('-', '월 ') + '일'; };
  let stats = []; try { stats = await store.visitStats(state.me.id, 14); } catch (e) {}
  const mx = Math.max(1, ...stats.map((x) => x.n)), tot = stats.reduce((a, x) => a + x.n, 0);
  const chart = stats.length ? `<figure class="vChart"><figcaption>최근 2주 방문 <b>${tot}명</b></figcaption><svg viewBox="0 0 280 110" role="img" aria-label="최근 14일 하루 방문자 수 막대 그래프, 가장 많은 날 ${mx}명">${stats.map((x, i) => { const h = Math.round(x.n / mx * 70); return `<g><rect x="${i * 20 + 3}" y="${82 - h}" width="14" height="${Math.max(h, 1)}" rx="3" fill="${i === stats.length - 1 ? '#ff6b9a' : '#b9a8ff'}"><title>${x.day} ${x.n}명</title></rect>${x.n ? `<text x="${i * 20 + 10}" y="${78 - h}" text-anchor="middle" font-size="9" fill="#5d5675">${x.n}</text>` : ''}${i % 2 === 1 || i === stats.length - 1 ? `<text x="${i * 20 + 10}" y="98" text-anchor="middle" font-size="8.5" fill="#8a83a3">${i === stats.length - 1 ? '오늘' : +x.day.slice(8)}</text>` : ''}</g>`; }).join('')}</svg></figure>` : '';
  const firstOf = firstGuests(list);
  sheetExtra.innerHTML = chart + (list.length ? list.map((v) => `<div class="ilRow"><div><b><i class="dotc" style="background:${hex(v.shirt || 0xff8fab)}"></i>${esc(v.name)}</b><span>${esc(dayName(v.day))} 다녀감${isFriend(v.id) ? ' · 열쇠친구' : ''}${firstOf[v.day] === v.id ? (v.day.slice(5) === '01-01' ? ' · 🎍 새해 첫 손님' : ' · 🥇 그날 첫 손님') : ''}</span></div><button class="btn" data-visit="${esc(v.id)}">답방 가기</button></div>`).join('') : '<p class="muted">아직 발자국이 없어요. 내 방 링크를 친구에게 보내 보세요.</p>');
  for (const b of sheetExtra.querySelectorAll('[data-visit]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.visit); };
}
let cardBg = 'room', duoFocus = false;
const CARD_BGS = { room: '내 방', pink: '분홍', sky: '하늘', night: '밤하늘' };
async function ootdCard(pose, duo) {
  if (!owner || !state.me) return; if (duo && !visitor) return; const subj = duo ? visitor : owner; if (duo) { duoFocus = true; walk = null; const ln = owner.userData.npc; if (ln) { ln.to = null; ln.next = clock.getElapsedTime() + 30; } const cp = camera.position.clone(); roomGroup.worldToLocal(cp); const dx = cp.x - owner.position.x, dz = cp.z - owner.position.z, L = Math.hypot(dx, dz) || 1; const lim = N / 2 - 0.8; visitor.position.set(THREE.MathUtils.clamp(owner.position.x + (dz / L) * 1.15, -lim, lim + G), 0, THREE.MathUtils.clamp(owner.position.z - (dx / L) * 1.15, -lim, lim + G)); visitor.userData.sit = null; } owner.userData.pose = pose; if (duo) visitor.userData.pose = pose; const hd0 = owner.userData.heading; for (const m of duo ? [owner, visitor] : [owner]) { const cp = camera.position.clone(); roomGroup.worldToLocal(cp); m.userData.heading = Math.atan2(cp.x - m.position.x, cp.z - m.position.z); m.rotation.y = m.userData.heading; limbs(m, false, 0); } previewK = Math.max(previewK, 0.98);
  await new Promise((r) => setTimeout(r, duo ? 900 : 450)); if (pose === 'heart') showEmote(owner, 'heart'); await new Promise((r) => setTimeout(r, 150));
  const hid = []; if (cardBg !== 'room') { for (const o of scene.children) if (o !== roomGroup && !o.isLight && o.visible) { o.visible = false; hid.push(o); } for (const o of roomGroup.children) if (o !== owner && o !== visitor && !o.isLight && o.visible) { o.visible = false; hid.push(o); } }
  if (duo) { const cp = camera.position.clone(); roomGroup.worldToLocal(cp); const rx = cp.z - owner.position.z, rz = -(cp.x - owner.position.x); const vRight = (visitor.position.x - owner.position.x) * rx + (visitor.position.z - owner.position.z) * rz > 0; (vRight ? visitor : owner).userData.poseMirror = false; (vRight ? owner : visitor).userData.poseMirror = true; }
  for (const m of duo ? [owner, visitor] : [owner]) { m.userData.pose = pose; limbs(m, false, 0); }
  for (const h of hotspots) h.el.style.visibility = 'hidden'; const pr0 = renderer.getPixelRatio(); renderer.setPixelRatio(Math.min(3, pr0 * 2)); renderer.setSize(stage.clientWidth, stage.clientHeight, false); renderer.render(scene, camera);
  const src = renderer.domElement, sw = src.width, sh = src.height; const hp = duo ? owner.getWorldPosition(new THREE.Vector3()).add(visitor.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5) : owner.getWorldPosition(new THREE.Vector3()); hp.y += 1.3; hp.project(camera);
  const px = (hp.x + 1) / 2 * sw, py = (1 - hp.y) / 2 * sh, cs = Math.min(sw, sh) * (duo ? 0.44 : 0.34), sx = Math.max(0, Math.min(sw - cs, px - cs / 2)), sy = Math.max(0, Math.min(sh - cs, py - cs / 2));
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#ffe3ee'); gr.addColorStop(1, '#e3edff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#fff'; g.beginPath(); g.roundRect(120, 180, 840, 840, 48); g.fill(); g.save(); g.beginPath(); g.roundRect(140, 200, 800, 800, 36); g.clip();
  if (cardBg !== 'room') { const bg = g.createLinearGradient(0, 200, 0, 1000); const cols = { pink: ['#ffd1e1', '#ffeef4'], sky: ['#8fd0ff', '#e6f6ff'], night: ['#1b2140', '#4a3b72'] }[cardBg]; bg.addColorStop(0, cols[0]); bg.addColorStop(1, cols[1]); g.fillStyle = bg; g.fillRect(140, 200, 800, 800); if (cardBg === 'night') { g.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.3 + Math.random() * 0.7; g.fillRect(140 + Math.random() * 800, 200 + Math.random() * 500, 3, 3); } g.globalAlpha = 1; } if (cardBg === 'sky') { g.fillStyle = 'rgba(255,255,255,.85)'; for (const [cx, cy, r] of [[300, 330, 50], [350, 320, 60], [410, 335, 45], [700, 420, 40], [745, 410, 52], [795, 425, 38]]) { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); } } }
  g.drawImage(src, sx, sy, cs, cs, 140, 200, 800, 800); g.restore(); for (const o of hid) o.visible = true; renderer.setPixelRatio(pr0); renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  g.fillStyle = '#2a66cc'; g.font = '700 76px Fredoka, Jua, sans-serif'; g.textAlign = 'left'; g.fillText('doory', 90, 130); g.fillStyle = '#2b2340'; g.font = '400 54px Jua, sans-serif'; g.textAlign = 'right'; g.fillText(duo ? '같이 찰칵' : '오늘의 코디', 990, 128);
  const w = wearOf(state.me), tags = duo ? [`${visiting().name}님 방에서`, '도어리 투샷'] : [TOPS[w.top], HSTYLES[w.hairStyle], w.hat !== 'none' ? HATS[w.hat] : null, w.glasses !== 'none' ? GLASSES[w.glasses] : null, SHOES[w.shoes], EYES[w.eyes] + ' 눈'].filter(Boolean);
  g.textAlign = 'left'; g.font = '400 36px Jua, sans-serif'; let x = 120, y = 1180; for (const t of tags) { const tw = g.measureText('#' + t).width + 40; if (x + tw > 960) { x = 120; y += 66; } g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.roundRect(x, y - 42, tw, 56, 28); g.fill(); g.fillStyle = '#5d5675'; g.fillText('#' + t, x + 20, y); x += tw + 12; }
  g.fillStyle = '#2b2340'; g.font = '400 46px Jua, sans-serif'; g.fillText(duo ? `${state.me.name} × ${visiting().name}` : `${state.me.name}의 미니미`, 120, 1095);
  for (const h of hotspots) h.el.style.visibility = ''; for (const m of duo ? [owner, visitor] : [owner]) { m.userData.pose = null; m.userData.poseMirror = false; const A = m.userData.arms; if (A) { A[0].rotation.set(0, 0, -0.12); A[1].rotation.set(0, 0, 0.12); } } owner.userData.heading = hd0; duoFocus = false;
  const blob = await new Promise((res) => c.toBlob(res, 'image/png')); const file = new File([blob], `doory_${duo ? '투샷' : '코디'}_${state.me.name}.png`, { type: 'image/png' });
  const url = URL.createObjectURL(blob), canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  openSheet(duo ? '같이 찰칵 카드' : '오늘의 코디 카드', '피드에 올리거나, 저장해서 인스타 스토리에 올려 보세요.', `<img class="snap" src="${url}" alt="${esc(state.me.name)}의 카드"><div class="actions">${store.supports.feed ? '<button class="btn primary" id="cardPost">피드에 올리기</button>' : ''}${canShare ? '<button class="btn" id="cardShare">공유</button>' : ''}<a class="btn dl" href="${url}" download="doory_card.png">저장</a></div>`);
  if ($('cardShare')) $('cardShare').onclick = async () => { try { await navigator.share({ files: [file], title: '도어리' }); } catch (e) {} };
  if ($('cardPost')) $('cardPost').onclick = async () => { const b = $('cardPost'); b.disabled = true; b.textContent = '올리는 중…'; try { const jpg = await new Promise((res) => c.toBlob(res, 'image/jpeg', 0.88)); const path = await store.uploadMedia(jpg, 'photo'); await store.createPost({ kind: 'photo', path, caption: duo ? `@${String(visiting().name).replace(/\s/g, '')} 님이랑 같이 찰칵 📸 #같이찰칵` : `오늘의 코디 ✨ #오늘의코디 ${tags.slice(0, 3).map((t) => '#' + String(t).replace(/\s/g, '')).join(' ')}` }); if (duo && visiting() && !visiting().sample) { try { await store.addNote(visiting().id, { who: state.me.name, text: '📸 같이 찰칵 사진을 피드에 올렸어요!', c: '#e3d9ff' }); } catch (e) {} } sheet.classList.remove('open'); toast(duo ? `피드에 올리고 ${visiting().name}님에게 알렸어요!` : '피드에 올렸어요!'); } catch (e) { b.disabled = false; b.textContent = '📤 피드에 올리기'; toast('올리지 못했어요. 잠시 뒤 다시 해 주세요'); } };
}
async function snapRoom() {
  const r = room(); if (!r) return;
  renderer.render(scene, camera);
  const src = renderer.domElement, W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, night ? '#1b2140' : '#bfe3ff'); gr.addColorStop(1, night ? '#4a3b72' : '#efe4ff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const s = Math.max(W / src.width, 1080 / src.height) * 1.02, dw = src.width * s, dh = src.height * s; g.drawImage(src, (W - dw) / 2, 150 + (1000 - dh) / 2, dw, dh);
  g.fillStyle = night ? '#9fd0ff' : '#2a66cc'; g.font = '700 84px Fredoka, Jua, sans-serif'; g.textAlign = 'left'; g.fillText('doory', 60, 120);
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.roundRect(60, H - 210, W - 120, 150, 36); g.fill();
  g.fillStyle = '#2b2340'; g.font = '400 58px Jua, sans-serif'; g.fillText(`${r.name}의 방`, 100, H - 128);
  g.fillStyle = '#6b6485'; g.font = '400 34px Jua, sans-serif'; g.fillText(`${r.mood ? r.mood + ' · ' : ''}${({ rain: '비 오는 날 · ', snow: '눈 오는 날 · ', sakura: '벚꽃 날리는 날 · ', leaves: '낙엽 지는 날 · ' })[weatherNow] || ''}${new Date().toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })} · 문 열고, 내 방에 놀러 와`, 100, H - 80);
  const blob = await new Promise((res) => c.toBlob(res, 'image/png'));
  const file = new File([blob], `doory_${r.name}.png`, { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: `${r.name}의 방 · 도어리` }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  const url = URL.createObjectURL(blob);
  openSheet('방 사진', '사진을 길게 누르거나 저장 버튼으로 받아 인스타에 올려 보세요.', `<img class="snap" src="${url}" alt="${esc(r.name)}의 방 사진"><a class="btn primary dl" href="${url}" download="doory_room.png">사진 저장</a>`);
}
$('snapBtn').addEventListener('click', snapRoom);
// ───── 다이어리 · 친구 한마디 · 둘러보기 · BGM ─────
async function loadExtras(r) { loadStays(r);
  if (!r || r.sample || !store.supports.diary) { state.extras = { id: r ? r.id : null, diaries: [], pyeongs: [] }; return; }
  const id = r.id;
  try { const [diaries, pyeongs] = await Promise.all([store.listDiaries(id), store.listPyeongs(id)]); if (room() && room().id === id) { state.extras = { id, diaries, pyeongs }; buildHotspots(); renderUI(); } } catch (e) {}
}
// Day 188: 놀러 온 친구가 미니미와 말풍선을 두고 가요(7일, 방마다 8명)
let stayMeshes = [];
const STAY_SPOTS = [[2.6, 2.6], [-2.4, 2.9], [3.2, 0.2], [-0.8, 3.4], [1.2, 3.6], [-3.2, 1.2], [3.6, 3.4], [0.6, -1.8]];
async function loadStays(r) { if (!store.supports.stays || !r || r.sample) { state.stays = []; state.staysOf = r ? r.id : null; return; } let l; try { l = await store.staysOf(r.id); } catch (e) { return; } if (!room() || room().id !== r.id) return; state.stays = l.filter((x) => !state.blocked.has(x.by)); state.staysOf = r.id; drawStays(); buildHotspots(); renderUI(); }
function drawStays() { for (const m of stayMeshes) if (m.parent) m.parent.remove(m); stayMeshes = []; const r = room(); if (!r || r.salon || state.staysOf !== r.id || (view !== 'me' && view !== 'surf')) return;
  const solid = itemMeshes.filter((g) => !g.userData.hidden && !g.userData.wall && !g.userData.flat).map((g) => [g.position.x, g.position.z, Math.min(g.userData.r || 1, 2.2) * 0.85 + 0.35]), used = [[0.3, 1, 1.1]];
  const free = (p) => Math.min(...[...solid, ...used].map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) - q[2]));
  for (const x of state.stays) { if (liveState[x.by]) continue; let p = [x.x, x.z]; if (free(p) < 0) { p = null; let bestD = -9; for (let a = -4.2; a <= 4.2; a += 0.7) for (let b = -4.2; b <= 4.2; b += 0.7) { const f = Math.min(free([a, b]), 0.25) - Math.hypot(a - x.x, b - x.z) * 0.03 - (b < -2 ? 0.15 : 0); if (f > bestD) { bestD = f; p = [a, b]; } } } used.push([p[0], p[1], 1.15]); const m = minimi(x.shirt || 0xff8fab, x.hair || 0x3b2a24, x.wear || {}, ''); m.position.set(p[0], 0, p[1]); m.rotation.y = 0.35 + ((x.x * 7) % 1) * 0.4; m.userData.stay = x; roomGroup.add(m); stayMeshes.push(m); } }
function stayTags() { for (const m of stayMeshes) { const x = m.userData.stay, b = document.createElement('button'); b.className = 'stayB'; b.innerHTML = `<b>${esc(x.who)}</b>${esc(x.text || '안녕!')}`; b.onclick = () => openStayer(x.by); labelLayer.appendChild(b); hotspots.push({ el: b, pos: new THREE.Vector3(0, 3.5, 0), obj: m }); } }
function openStay(r) { if (!state.me) return joinFirst(r.id, '내 미니미가 있어야 두고 갈 수 있어요'); const had = state.stays.find((x) => x.by === store.info().uid);
  openSheet('내 미니미 두고 가기', `${r.name}님 방에 7일 동안 서 있어요. 말풍선에 한마디를 적어 보세요.`, `<form id="stF"><input class="txtIn" id="stIn" maxlength="20" placeholder="예: 다녀감! 방 예쁘다" value="${had ? esc(had.text) : ''}" aria-label="말풍선에 적을 말 (20자)"><div class="actions" style="margin-top:12px"><button class="btn primary" type="submit">${had ? '한마디 바꾸기' : '두고 가기'}</button>${had ? '<button class="btn" type="button" id="stBack">데려오기</button>' : ''}</div></form>`);
  $('stF').onsubmit = async (e) => { e.preventDefault(); const b = e.target.querySelector('.primary'); if (b.disabled) return; b.disabled = true; const v = $('stIn').value.trim(), taken = [...state.stays.filter((x) => x.by !== store.info().uid).map((x) => [x.x, x.z]), owner ? [owner.position.x, owner.position.z] : [0.3, 1]]; const far = (p) => Math.min(...taken.map((q) => Math.hypot(p[0] - q[0], p[1] - q[1]))); let p = visitor ? [visitor.position.x, visitor.position.z] : STAY_SPOTS[0]; if (far(p) < 1.1 || Math.max(Math.abs(p[0]), Math.abs(p[1])) > 4.2) p = [...STAY_SPOTS].sort((a, c) => far(c) - far(a))[0];
    try { await store.staySet(r.id, v, +p[0].toFixed(2), +p[1].toFixed(2)); sheet.classList.remove('open'); toast(`${r.name}님 방에 미니미를 두고 왔어요`); await loadStays(r); } catch (er) { b.disabled = false; if (!(er && er.code === 'BAD_WORDS')) toast('두고 오지 못했어요. 잠시 뒤 다시 해 주세요'); } };
  if ($('stBack')) $('stBack').onclick = async () => { try { await store.stayDel(r.id, store.info().uid); sheet.classList.remove('open'); toast('미니미를 데려왔어요'); loadStays(r); } catch (e) { toast('데려오지 못했어요'); } }; }
function openStayer(by) { const x = state.stays.find((q) => q.by === by), r = room(); if (!x) return; if (by === store.info().uid) return openStay(r); const mine = view === 'me';
  openSheet(`${x.who}님의 미니미`, `“${x.text || '안녕!'}” · ${ago(x.at)}`, `<div class="actions"><button class="btn primary" id="syGo">방에 놀러 가기</button>${mine ? '<button class="btn" id="syBye">돌려보내기</button>' : ''}<button class="btn" id="syRep">신고</button></div>`);
  $('syGo').onclick = () => { sheet.classList.remove('open'); if (state.me && by === state.me.id) go('me'); else enterRoomById(by); }; $('syRep').onclick = () => askReport('stay', `${r.id}:${by}`, '이 말풍선');
  if ($('syBye')) $('syBye').onclick = async () => { try { await store.stayDel(r.id, by); sheet.classList.remove('open'); toast(`${x.who}님의 미니미를 돌려보냈어요`); loadStays(r); } catch (e) { toast('돌려보내지 못했어요'); } }; }
const fmtDay = (t) => new Date(t).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' });
function diaryCal(list, pick) {
  const days = new Set(list.map((d) => new Date(d.at + 9 * 3600e3).toISOString().slice(0, 10))), now = KST(), y = now.getUTCFullYear(), mo = now.getUTCMonth(), first = new Date(Date.UTC(y, mo, 1)).getUTCDay(), last = new Date(Date.UTC(y, mo + 1, 0)).getUTCDate();
  let cells = '일월화수목금토'.split('').map((w) => `<b class="calW">${w}</b>`).join('') + '<i></i>'.repeat(first);
  for (let i = 1; i <= last; i++) { const k = `${y}-${String(mo + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`; const has = days.has(k); cells += has ? `<button class="calD on${pick === k ? ' today' : ''}" data-dday="${k}" aria-label="${i}일 다이어리 보기">${i}</button>` : `<span class="calD">${i}</span>`; }
  return `<details class="dyCal" ${pick ? 'open' : ''}><summary>${mo + 1}월 달력으로 보기 (${[...days].filter((k) => k.startsWith(`${y}-${String(mo + 1).padStart(2, '0')}`)).length}일 씀)</summary><div class="cal">${cells}</div>${pick ? '<button class="linkBtn" id="dyAll">전체 보기</button>' : ''}</details>`;
}
function openDiary(r, pick) {
  const mine = view === 'me', all = state.extras.id === r.id ? state.extras.diaries : [], list = pick ? all.filter((d) => new Date(d.at + 9 * 3600e3).toISOString().slice(0, 10) === pick) : all;
  const items = list.length ? list.map((d) => `<article class="diary${d.secret ? ' secret' : ''}"><header>${d.secret ? '🔒 ' : d.friends ? '👥 ' : ''}${esc(fmtDay(d.at))}${d.mood ? ` · ${esc(d.mood)}` : ''}${mine ? `<button class="peel" data-del="${esc(d.id)}">지우기</button>` : ''}</header>${d.photo ? `<img class="dyPhoto" src="${esc(d.photo)}" alt="다이어리 사진" loading="lazy">` : ''}<p>${esc(d.body)}</p></article>`).join('') : `<p class="muted">${mine ? '아직 쓴 다이어리가 없어요. 오늘 하루를 한 줄로 남겨 보세요.' : '아직 다이어리가 없어요.'}</p>`;
  const form = mine ? `<form id="dyForm" class="noteForm"><label for="dyIn">오늘의 다이어리 (300자)</label><textarea id="dyIn" maxlength="300" rows="3" placeholder="오늘 있었던 일, 지금 기분"></textarea>${store.supports.feed ? `<div class="dyOpts"><label class="btn dyPhotoBtn">사진<input type="file" id="dyPh" accept="image/*" hidden></label><label class="dySecret"><input type="checkbox" id="dySec"> 비밀글 (나만 보기)</label><label class="dySecret"><input type="checkbox" id="dyFr"> 열쇠친구만</label></div><div id="dyPrev"></div>` : ''}<div class="row" style="margin-top:8px"><button class="btn primary" type="submit">남기기</button></div></form>` : '';
  openSheet(mine ? '내 다이어리' : `${r.name}의 다이어리`, mine ? '책장에 꽂히는 일기장이에요. 놀러 온 사람도 읽을 수 있고, 🔒 비밀글은 나만 봐요.' : '책장에 꽂힌 일기장이에요.', `${form}${all.length ? diaryCal(all, pick) : ''}<div class="diaries">${items}</div>`);
  for (const b of sheetExtra.querySelectorAll('[data-dday]')) b.onclick = () => openDiary(r, b.dataset.dday);
  if ($('dyAll')) $('dyAll').onclick = () => openDiary(r);
  let dyBlob = null;
  const syncSec = () => { const sec = $('dySec') && $('dySec').checked; if (sec && dyBlob) { dyBlob = null; $('dyPrev').innerHTML = ''; toast('비밀글에는 사진을 붙일 수 없어요'); } if ($('dyPh')) $('dyPh').disabled = sec; };
  if ($('dySec')) $('dySec').onchange = syncSec;
  if ($('dyPh')) $('dyPh').onchange = async (e) => { const file = e.target.files && e.target.files[0]; if (!file) return; dyBlob = await shrinkImg(file); if (!dyBlob) return toast('사진을 읽지 못했어요'); const u = URL.createObjectURL(dyBlob); $('dyPrev').innerHTML = `<div class="dyPrevBox"><img src="${u}" alt="붙일 사진"><button type="button" class="peel" id="dyPhX">빼기</button></div>`; $('dyPhX').onclick = () => { dyBlob = null; $('dyPrev').innerHTML = ''; }; };
  const f = $('dyForm'); if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const v = $('dyIn').value.trim(); if (!v) return; const btn = f.querySelector('button[type=submit]'); btn.disabled = true; try { const sec = !!($('dySec') && $('dySec').checked); let photo = null; if (dyBlob && !sec) photo = await store.uploadMedia(dyBlob, 'photo'); await store.addDiary(v, state.me.mood, { secret: sec, photo, friends: !!($('dyFr') && $('dyFr').checked) }); await loadExtras(state.me); openDiary(state.me); toast('다이어리를 남겼어요'); } catch (err) { btn.disabled = false; toast('다이어리를 남기지 못했어요'); } });
  for (const b of sheetExtra.querySelectorAll('[data-del]')) b.onclick = async () => { b.disabled = true; try { await store.deleteDiary(b.dataset.del); await loadExtras(state.me); openDiary(state.me); } catch (err) { b.disabled = false; toast('지우지 못했어요'); } };
}
async function shrinkImg(file) {
  const url = URL.createObjectURL(file); const img = new Image(); const ok = await new Promise((res) => { img.onload = () => res(true); img.onerror = () => res(false); img.src = url; }); if (!ok) return null;
  const W = Math.min(900, img.width), H = Math.round(img.height * W / img.width), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}
function openPyeongs(r) {
  const mine = view === 'me', list = state.extras.id === r.id ? state.extras.pyeongs : [], meId = store.info().uid;
  const myP = list.find((p) => p.author === meId), friend = !mine && state.me && isFriend(r.id);
  const items = list.length ? list.map((p) => `<div class="pyeong"><b>${esc(p.who)}</b><span>${esc(p.body)}</span>${(mine || p.author === meId) ? `<button class="peel" data-pdel="${esc(p.author)}">지우기</button>` : ''}</div>`).join('') : '<p class="muted">아직 친구 한마디가 없어요.</p>';
  const form = friend ? `<form id="pyForm" class="noteForm"><label for="pyIn">${esc(r.name)}님 친구 한마디 (30자)</label><div class="row"><input id="pyIn" maxlength="30" value="${esc(myP ? myP.body : '')}" placeholder="예: 우리 동네 최고 감성러" autocomplete="off"><button class="btn primary" type="submit">${myP ? '고치기' : '남기기'}</button></div></form>` : (!mine ? '<p class="muted">열쇠친구만 친구 한마디를 남길 수 있어요.</p>' : '');
  openSheet(mine ? '내 친구 한마디' : `${r.name}님의 친구 한마디`, '열쇠친구들이 남긴 한 줄 소개예요.', `<div class="pyeongs">${items}</div>${form}`);
  const f = $('pyForm'); if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const v = $('pyIn').value.trim(); if (!v) return; try { await store.savePyeong(r.id, state.me.name, v); await loadExtras(r); openPyeongs(r); toast('친구 한마디를 남겼어요'); } catch (err) { toast('친구 한마디를 남기지 못했어요'); } });
  for (const b of sheetExtra.querySelectorAll('[data-pdel]')) b.onclick = async () => { try { await store.deletePyeong(r.id, b.dataset.pdel); await loadExtras(r); openPyeongs(r); } catch (err) { toast('지우지 못했어요'); } };
}
let exTab = 'friends', exQuery = '', exFound = [];
function todayPick(rooms) {
  const day = store.today(), hsh = (t) => { let h = 2166136261; for (const ch of t) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const cand = rooms.filter((r) => !r.sample && !wearRaw(r).hidden && (r.items || []).filter((d) => d.type && d.type[0] !== '_').length >= 4);
  return cand.length ? [...cand].sort((a, b) => hsh(day + a.id) - hsh(day + b.id))[0] : null;
}
async function checkPickedMe() {
  if (!state.me || !store.supports.explore) return; const day = store.today(); if (pref('picked') === day) return;
  let others = []; try { others = await store.listRooms(); } catch (e) { return; }
  const p = todayPick([...others, { ...state.me, id: store.info().uid }]); if (!p || p.id !== store.info().uid) return;
  setPref('picked', day); { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } const ps = Array.isArray(w.picks) ? w.picks : []; if (!ps.includes(day)) { w.picks = [...ps, day].slice(-30); save(true); } } confetti(); ntoast('✨ 오늘 내 방이 둘러보기 \'오늘의 추천 방\'에 올랐어요!');
}
async function openExplore() {
  openSheet('둘러보기', '놀러 갈 방을 골라 보세요.', '<p class="muted">방을 불러오는 중…</p>');
  let hot = {}, week = {}; await Promise.all([loadOthers(), Promise.all([store.todayHot(), store.weekHot()]).then(([h, w]) => { hot = h; week = w; }).catch(() => {})]);
  const real = state.others.filter((r) => !r.sample);
  const lists = { friends: real.filter((r) => isFriend(r.id)), hot: [...real].filter((r) => hot[r.id]).sort((a, b) => (hot[b.id] || 0) - (hot[a.id] || 0)), fresh: [...real].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)), week: [...real].filter((r) => week[r.id]).sort((a, b) => (week[b.id] || 0) - (week[a.id] || 0)).slice(0, 10), qa: real.filter((r) => qaOf(r)), mood: state.me && state.me.mood ? real.filter((r) => r.mood && r.mood === state.me.mood) : [] };
  const draw = () => {
    const L = lists[exTab]; const tabs = [['friends', `열쇠친구 ${lists.friends.length}`], ['hot', '오늘 인기'], ['week', '이번 주'], ['qa', `오늘의 답 ${lists.qa.length}`], ...(state.me && state.me.mood ? [['mood', `${esc(state.me.mood.split(' ')[0])} 같은 기분 ${lists.mood.length}`]] : []), ['fresh', '새로 온 방']];
    const q = exQuery.trim(); const LL = q ? exFound : L;
    const pick = todayPick(real.filter((r) => !state.blocked.has(r.id)));
    const pickH = pick && !q ? `<div class="pickCard"><b>오늘의 추천 방</b><div class="pickRow"><span class="hubAva">${faceSvg(pick.shirt, pick.hair)}</span><div><b>${esc(pick.name)}의 방</b>${pick.bio ? `<small>${esc(pick.bio)}</small>` : ''}<small>가구 ${(pick.items || []).filter((d) => d.type && d.type[0] !== '_').length}개${(pick.tags || []).length ? ' · ' + pick.tags.slice(0, 3).map((t) => '#' + esc(t)).join(' ') : ''}</small></div><button class="btn primary" data-pickgo="${esc(pick.id)}">놀러 가기</button></div><small class="muted">날마다 바뀌어요</small></div>` : '';
    const tc = {}; for (const r of real) for (const t of (r.tags || [])) if (!state.blocked.has(r.id)) tc[t] = (tc[t] || 0) + 1; const topT = Object.entries(tc).sort((a, b) => b[1] - a[1]).slice(0, 8);
    sheetExtra.innerHTML = pickH + (topT.length && store.roomsByTag ? `<div class="chips exTags" aria-label="인기 관심사"><b class="small">인기 관심사</b>${topT.map(([t, n]) => `<button class="tagChip" data-rtag="${esc(t)}">#${esc(t)} <small>${n}</small></button>`).join('')}</div>` : '') + `<form class="searchRow" id="exSearch"><label class="sr" for="exQ">방 주인 이름으로 찾기</label><input id="exQ" maxlength="10" placeholder="이름으로 방 찾기" value="${esc(exQuery)}" autocomplete="off"><button class="btn" type="submit">찾기</button></form>` + (q ? `<p class="muted">'${esc(q)}' 찾은 방 ${exFound.length}개 · <button class="linkBtn" id="exClear">지우기</button></p>` : `<div class="seg">${tabs.map(([k, n]) => `<button data-ex="${k}" class="${exTab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`) + (LL.length ? `<div class="exGrid">${LL.slice(0, 30).map((r, i) => `<button class="exCard" data-go="${esc(r.id)}"><span class="exSw" style="background:${(WALLS[r.wall] || WALLS.sky).l}"><i style="background:${hex(r.shirt || 0xff8fab)}"></i></span><b>${isBday(r) ? '🎂 ' : ''}${esc(r.name)}의 방</b><small>${esc(exTab === 'qa' && !q ? '💭 ' + qaOf(r) : r.mood || r.bio || '')}</small>${exTab === 'week' && !q ? `<em>${['🥇', '🥈', '🥉'][i] || (i + 1) + '위'} · 이번 주 ${week[r.id]}명</em>` : hot[r.id] ? `<em>오늘 ${hot[r.id]}명</em>` : ''}</button>`).join('')}</div>` : `<p class="muted">${q ? '그 이름의 방이 없어요.' : exTab === 'friends' ? '아직 열쇠친구가 없어요.' : exTab === 'hot' ? '오늘은 아직 놀러 간 사람이 없어요.' : exTab === 'week' ? '이번 주엔 아직 인기 방이 없어요.' : exTab === 'mood' ? '오늘 나랑 같은 기분인 방이 아직 없어요.' : exTab === 'qa' ? `오늘 질문 "${esc(todayQ())}"에 답한 방이 아직 없어요.` : '아직 다른 방이 없어요.'}</p>`);
    for (const b of sheetExtra.querySelectorAll('[data-ex]')) b.onclick = () => { exTab = b.dataset.ex; draw(); };
    for (const b of sheetExtra.querySelectorAll('[data-rtag]')) b.onclick = () => openTagRooms(b.dataset.rtag);
    for (const b of sheetExtra.querySelectorAll('[data-pickgo]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.pickgo); };
    $('exSearch').addEventListener('submit', async (e) => { e.preventDefault(); exQuery = $('exQ').value; if (!exQuery.trim()) { draw(); return; } try { exFound = (await store.searchRooms(exQuery)).filter((r) => r.name && !/^(테스트|질문시험|바뀐이름)/.test(r.name)); } catch (err) { exFound = []; } draw(); });
    if ($('exClear')) $('exClear').onclick = () => { exQuery = ''; exFound = []; draw(); };
    for (const b of sheetExtra.querySelectorAll('[data-go]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.go); };
  };
  draw();
}
let musicOn = (() => { try { return localStorage.getItem('doory.music') === 'on'; } catch (e) { return false; } })();
function saveMusicPref() { try { localStorage.setItem('doory.music', musicOn ? 'on' : 'off'); } catch (e) {} }
function syncMusic() {
  const r = room(); const want = musicOn && r && !reduceSound() ? (r.bgm || 'lofi') : 'off';
  if (want === 'off') bgm.stop(); else if (bgm.playing() !== want) bgm.play(want);
  const b = $('musicBtn'); if (b) { const on = bgm.playing() !== 'off'; b.innerHTML = ic(on ? 'music' : 'mute'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? '배경음악 끄기' : '배경음악 켜기'); b.classList.toggle('on', on); }
  buildHotspots(); if (view === 'me' || view === 'surf') renderUI();
}
const reduceSound = () => false;

function hubRow(r) {
  if (r.sample) return '';
  const ex = state.extras.id === r.id ? state.extras : { diaries: [], pyeongs: [] }, notes = view === 'me' ? state.myNotes.length : state.notes.length;
  const it = [['home', 'home', '홈', ''], view === 'surf' && store.supports.stays && ['stay', 'stand', '미니미 두기', (state.staysOf === r.id ? state.stays : []).some((x) => x.by === store.info().uid) ? '✓' : ''], store.supports.gallery && ['gal', 'photo', '사진첩', ''], store.supports.diary && ['dia', 'book', '다이어리', ex.diaries.length], ['gb', 'pen', '방명록', notes], store.supports.feed && ['hl', 'star', '하이라이트', ''], ['q', 'ask', '오늘의 질문', qaOf(r) ? '✓' : ''], store.supports.pyeong && ['py', 'chat', '친구 한마디', ex.pyeongs.length], voiceOf(r) && ['voice', 'voice', '인사말', ''], ['jb', 'music', '쥬크박스', ''], store.supports.feed && ['vid', 'film', '영상·사진', ''], view === 'me' && store.saveVow && ['vow', 'flag', '올해의 다짐', ''], view === 'me' && store.yearStats && recapSeason() && ['recap', 'chart', '올해 돌아보기', ''], view === 'me' && store.checkIn && store.supports.shop && ['att', 'cal', '출석', ''], view === 'me' && store.supports.designs && ['dsg', 'chair', '꾸밈 구경', ''], view === 'me' && store.supports.shop && ['shop', 'key', '상점', ''], view === 'me' && store.supports.block && ['blk', 'ban', '차단 목록', ''], view === 'me' && ['set', 'gear', '설정', ''], view === 'me' && ['legal', 'doc', '약관·탈퇴', ''], view !== 'me' && store.supports.block && state.me && ['more', 'more', '더 보기', '']].filter(Boolean);
  return `<nav class="hubRow" aria-label="미니홈피 메뉴">${it.map(([k, icn, n, c]) => `<button data-hub="${k}">${ic(icn)}${n}${c !== '' && c !== 0 ? `<b>${c === '✓' ? ic('flagdone') : c}</b>` : ''}</button>`).join('')}</nav>`;
}
function bindHub(card, r) { for (const b of card.querySelectorAll('[data-hub]')) b.onclick = () => hubGo(b.dataset.hub, r); }
// ───────── Day 189: 방 크기 · 꾸민 방 나누기 ─────────
function sizeSvg(i) { const q = [11, 14.5, 18][i], x = 24, y = 40 - q, p = (a, b) => `${(x + (a - b) * q).toFixed(1)} ${(y + (a + b) * q * 0.5).toFixed(1)}`; const h = 11; return `<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M${p(0, 0)}L${p(1, 0)}L${p(1, 1)}L${p(0, 1)}Z" fill="#eab983"/><path d="M${p(0, 0)}L${p(1, 0)}v-${h}L${x} ${y - h}Z" fill="#fff1dc" stroke="#d9cdb8" stroke-width=".6"/><path d="M${p(0, 0)}L${p(0, 1)}v-${h}L${x} ${y - h}Z" fill="#b9dcf9" stroke="#9cc3e4" stroke-width=".6"/></svg>`; }
const myWear = () => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } return w; };
function setSize(k) { if (!AREAS[k] || k === sizeOf(state.me)) return; if (state.me.items.length > AREAS[k].max) return toast(`${AREAS[k].name}에는 가구를 ${AREAS[k].max}개까지 놓을 수 있어요. ${state.me.items.length - AREAS[k].max}개를 먼저 빼 주세요`);
  const up = k > sizeOf(state.me); myWear().area = k; const hi = N / 2 + AREAS[k].g - 0.8; for (const d of state.me.items) if (d.type[0] !== '_') { d.x = Math.min(d.x, hi); d.z = Math.min(d.z, hi); } selected = -1; save(); rebuild(); toast(up ? '방이 앞쪽으로 넓어졌어요' : '방을 줄였어요. 밖에 있던 가구는 안으로 옮겼어요'); }
const surfOf = (r) => { const w = wearRaw(r), o = {}; for (const k of ['wallC', 'floorC', 'curtain']) if (hexOk(w[k])) o[k] = w[k]; if (sizeOf(r)) o.area = sizeOf(r); return o; };
// 꾸밈만 갈아입기: 벽지·바닥·크기·가구. 미니미와 내 설정은 그대로
function wearLook(L, items, keepSurf) { const mine = state.me.items.filter((d) => d.type && d.type[0] === '_'); state.me.wall = L.wall; state.me.floor = L.floor; state.me.items = mine; const w = myWear(); if (!keepSurf) { const f = L.surf || {}; for (const k of ['wallC', 'floorC', 'curtain']) w[k] = hexOk(f[k]) ? f[k] : ''; w.area = AREAS[f.area] ? f.area : 0; } state.me.items = [...items.map((d) => ({ ...d })), ...state.me.items]; if (state.me.items.length > maxItems()) { const own = state.me.items.filter((d) => d.type[0] === '_'); state.me.items = [...state.me.items.filter((d) => d.type[0] !== '_').slice(0, maxItems() - own.length), ...own]; } }
function canTake(items) { const had = new Set(state.me.items.map((d) => d.type)); const all = items.filter((d) => d.type && d.type[0] !== '_'), took = all.filter((d) => { const c = CATALOG.find((x) => x.type === d.type); return c && !(c.shop && !state.owned.has(c.shop)) && !(c.lv && !had.has(d.type) && levelOf(state.counts.total).lv < c.lv); }); return { all, took }; }
const num = (v, a, b) => Math.max(a, Math.min(b, +v || 0));
const plainItems = (items) => items.filter((d) => d && typeof d.type === 'string' && d.type[0] !== '_').map((d) => { const o = { type: d.type, x: num(d.x, -5, 9), z: num(d.z, -5, 9), r: num(d.r, -7, 7) }; if (Number.isInteger(d.color)) o.color = num(d.color, 0, 0xffffff); if (d.y) o.y = num(d.y, 0, 3); return o; });
let tryOn = null; // 이웃의 꾸밈을 내 방에 미리 대 보기
const lookRoom = (d) => ({ ...state.me, id: 'try:' + (d.id || 'me'), sample: true, name: (d.title || '내 꾸밈').slice(0, 10), photoDay: null, photoPath: null, photoId: null, photoLocal: null, mood: '', notes: [], wall: d.wall, floor: d.floor, items: [...plainItems(d.items), { ...wearRaw(state.me), type: '_wear', x: 0, z: 0, r: 0, wallC: '', floorC: '', curtain: '', area: 0, sign: null, voice: '', bday: '', ...d.surf }] });
// 가구·벽지·바닥만 있는 사진(사진 액자·쪽지·미니미는 빼고)
async function shootLook() {
  const keep = { pos: camera.position.clone(), tar: controls.target.clone(), room: camRoom, sh: camSh, sel: selected, v: camera.view ? { ...camera.view } : null }, was = tryOn, n0 = night, pr0 = renderer.getPixelRatio(); let blob = null;
  try { tryOn = lookRoom({ title: 'doory', wall: state.me.wall, floor: state.me.floor, surf: surfOf(state.me), items: state.me.items }); rebuild(); owner.visible = false; for (const p of pets) p.p.visible = false; doorNotes.visible = false; photo.visible = false; if (n0) setNight(false);
    const c0 = G / 2, S = 640, cam = camera.clone(); cam.clearViewOffset(); cam.aspect = 1; cam.zoom = 1; cam.position.set(17 + c0, 15, 17 + c0); cam.lookAt(c0, 2.1, c0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    let m = 0; const v = new THREE.Vector3(), e = N / 2 + G, b = N / 2 + T; for (const [x, y, z] of [[-b, H, -b], [e, H, -b], [-b, H, e], [e, -0.7, e], [-b, -0.7, e], [e, -0.7, -b]]) { v.set(x, y, z).project(cam); m = Math.max(m, Math.abs(v.x), Math.abs(v.y)); } cam.zoom = 0.94 / m; cam.updateProjectionMatrix();
    renderer.setPixelRatio(1); renderer.setSize(S, S, false); renderer.shadowMap.needsUpdate = true; renderer.render(scene, cam);
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), W = (WALLS[state.me.wall] || WALLS.sky).l; g.fillStyle = shade(hexOk(surfOf(state.me).wallC) ? surfOf(state.me).wallC : W, 0.6); g.fillRect(0, 0, S, S); g.drawImage(renderer.domElement, 0, 0, S, S); blob = new Promise((res) => c.toBlob(res, 'image/jpeg', 0.86)); }
  finally { tryOn = was; doorNotes.visible = true; photo.visible = true; renderer.setPixelRatio(pr0); resize(); if (n0) setNight(true); camRoom = null; rebuild(); camera.position.copy(keep.pos); controls.target.copy(keep.tar); camSh = keep.sh; selected = keep.sel; if (view === 'decorate') renderUI(); }
  return blob;
}
async function shareDesign() {
  const items = plainItems(state.me.items); if (items.length < 3) return toast('가구를 3개 넘게 놓은 뒤에 나눌 수 있어요');
  const blob = await shootLook(); if (!blob) return toast('사진을 찍지 못했어요'); const url = URL.createObjectURL(blob);
  openSheet('내 꾸밈 나누기', '이웃이 보고 자기 방에 써 볼 수 있어요. 가구·벽지·바닥만 나가고, 사진과 쪽지, 미니미는 나가지 않아요.', `<img class="dsgShot" src="${url}" alt="나눌 내 방 모습"><form id="dsF" class="noteForm"><label class="lab" for="dsT">꾸밈 이름</label><div class="row"><input id="dsT" maxlength="16" autocomplete="off" placeholder="예: 비 오는 날 서재"><button class="btn primary" type="submit">나누기</button></div></form>`);
  $('dsF').onsubmit = async (e) => { e.preventDefault(); const t = $('dsT').value.trim(), b = e.target.querySelector('button'); if (!t) return toast('꾸밈 이름을 적어 주세요'); b.disabled = true; b.textContent = '올리는 중…'; let path = '';
    try { const up = await store.uploadMedia(new File([blob], 'look.jpg', { type: 'image/jpeg' }), 'image'); path = up && up.path ? up.path : up; await store.designAdd({ title: t, wall: state.me.wall, floor: state.me.floor, surf: surfOf(state.me), items, img: path }); toast('꾸밈을 나눴어요'); openDesigns('mine'); }
    catch (er) { if (path) store.removeMedia(path).catch(() => {}); b.disabled = false; b.textContent = '나누기'; if (!(er && er.code === 'BAD_WORDS')) toast(/too_many/.test((er && er.message) || '') ? '꾸밈은 6개까지 나눌 수 있어요. 하나를 내린 뒤 다시 해 주세요' : '나누지 못했어요. 잠시 뒤 다시 해 주세요'); } };
}
async function openDesigns(tab = 'hot') {
  const tabs = [['hot', '많이 쓴'], ['new', '새로 나온'], ['mine', '내가 나눈']];
  openSheet('꾸밈 구경', '마음에 드는 방을 누르면 내 방에 미리 대 볼 수 있어요.', `<div class="seg">${tabs.map(([k, n]) => `<button data-dt="${k}" class="${k === tab ? 'on' : ''}">${n}</button>`).join('')}</div><div id="dsL" class="dsgGrid"><p class="muted">불러오는 중…</p></div>${state.me ? '<div class="actions"><button class="btn" id="dsNew">내 꾸밈 나누기</button></div>' : ''}`);
  for (const b of sheetExtra.querySelectorAll('[data-dt]')) b.onclick = () => openDesigns(b.dataset.dt); if ($('dsNew')) $('dsNew').onclick = shareDesign;
  const box = $('dsL'); let L; try { L = (await store.designList(tab)).filter((d) => !state.blocked.has(d.owner)); } catch (e) { box.innerHTML = '<p class="muted">불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</p>'; return; } if (!box.isConnected) return;
  box.innerHTML = L.length ? L.map((d, i) => `<button class="dsgCard" data-di="${i}">${d.imgUrl ? `<img src="${esc(d.imgUrl)}" alt="" loading="lazy">` : `<span class="dsgNo" style="background:${(WALLS[d.wall] || WALLS.sky).l}"></span>`}<b>${esc(d.title)}</b><small>${tab === 'mine' ? '' : esc(d.who) + ' · '}${d.uses ? `${d.uses}명이 썼어요` : '새 꾸밈'}</small></button>`).join('') : `<p class="muted">${tab === 'mine' ? '아직 나눈 꾸밈이 없어요. 내 방을 나눠 보세요.' : '아직 올라온 꾸밈이 없어요. 첫 번째로 나눠 보세요.'}</p>`;
  for (const b of box.querySelectorAll('[data-di]')) b.onclick = () => tryDesign(L[+b.dataset.di], tab);
}
function tryDesign(d, tab) { if (!state.me) return joinFirst(null, '방을 만들면 이 꾸밈을 내 방에 쓸 수 있어요'); sheet.classList.remove('open'); if (view !== 'me') go('me'); const r = lookRoom(d); r.design = d; r.tab = tab; tryOn = r; cardStop.me = 1; rebuild(); }
function endTry(back) { if (!tryOn) return; const t = tryOn.tab; tryOn = null; rebuild(); if (back) openDesigns(t); }
function tryCard(card) {
  const d = tryOn.design; if (!d) return; const { all, took } = canTake(d.items), mine = d.owner === store.info().uid;
  card.innerHTML = `${gripHtml()}<div class="who"><h1>${esc(d.title)}</h1><p>${mine ? '내가 나눈 꾸밈' : `${esc(d.who)}님이 꾸몄어요`}${d.uses ? ` · ${d.uses}명이 썼어요` : ''}</p></div>${took.length < all.length ? `<p class="muted small">아직 없는 상점 가구 ${all.length - took.length}개는 빼고 놓여요.</p>` : ''}<div class="actions"><button class="btn primary" id="tUse">내 방에 쓰기</button><button class="btn" id="tBack">다른 꾸밈 보기</button></div><div class="tryMore"><button class="linkBtn" id="tEnd">내 방으로 돌아가기</button>${mine ? '<button class="linkBtn" id="tDel">나누기 그만하기</button>' : '<button class="linkBtn" id="tGo">만든 사람 방 가기</button><button class="linkBtn" id="tRep">신고</button>'}</div>`;
  $('tUse').onclick = () => { const before = snap(); tryOn = null; wearLook(d, took); go('decorate'); undoStack = [before]; redoStack = []; lastSnap = snap(); save(true); rebuild(); if (!mine) store.designUse(d.id).catch(() => {}); toast('내 방에 놓았어요. 되돌리기로 돌아갈 수 있어요'); };
  $('tBack').onclick = () => endTry(true); $('tEnd').onclick = () => endTry(); if ($('tGo')) $('tGo').onclick = () => { const o = d.owner; endTry(); enterRoomById(o); }; if ($('tRep')) $('tRep').onclick = () => askReport('design', d.id, '이 꾸밈');
  if ($('tDel')) $('tDel').onclick = () => { openSheet('이 꾸밈을 내릴까요?', '목록에서 사라져요. 이미 가져간 사람의 방은 그대로예요.', '<div class="actions"><button class="btn primary" id="tdY">내리기</button></div>'); $('tdY').onclick = async () => { try { await store.designDel(d.id, d.img); toast('꾸밈을 내렸어요'); endTry(true); } catch (e) { toast('내리지 못했어요. 잠시 뒤 다시 해 주세요'); } }; };
}
function copyLayout(r) {
  openSheet(`${r.name}님 방 배치를 따라 할까요?`, '벽지·바닥·가구 배치를 내 방에 그대로 가져와요. 내 미니미 옷·펫은 그대로예요. 꾸미기 화면에서 되돌리기로 돌아갈 수 있어요.', '<div class="actions"><button class="btn primary" id="cpYes">따라 하기</button></div>');
  $('cpYes').onclick = async () => {
    const before = snap(); const { all, took } = canTake(r.items);
    sheet.classList.remove('open'); wearLook({ wall: r.wall, floor: r.floor, surf: surfOf(r) }, took);
    go('me'); go('decorate'); undoStack = [before]; redoStack = []; lastSnap = snap(); save(true); rebuild(); renderUI();
    toast(took.length < all.length ? `따라 했어요. 아직 없는 가구 ${all.length - took.length}개는 빠졌어요` : `${r.name}님 방 배치를 따라 했어요`);
  };
}
function qrSvg(text) { const q = qrcode(0, 'L'); q.addData(text); q.make(); const n = q.getModuleCount(), c = 6, m = 4 * c, sz = n * c + m * 2; let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${m + x * c} ${m + y * c}h${c}v${c}h-${c}z`; return `<svg class="qrBox" viewBox="0 0 ${sz} ${sz}" role="img" aria-label="옮기기 QR 코드"><rect width="${sz}" height="${sz}" fill="#fff"/><path d="${d}" fill="#2b2340"/></svg>`; }
const inApp = () => /Instagram|FBAN|FBAV|KAKAOTALK|NAVER\(inapp|Line\/|Threads|Barcelona/i.test(navigator.userAgent);
async function openMove(app) { let link; try { link = await store.moveLink(); } catch (e) { return toast('링크를 만들지 못했어요'); }
  if (app) openSheet('사파리·크롬에서도 내 방 쓰기', '링크를 복사해서 사파리나 크롬 주소창에 붙여 넣으면 지금 방이 그대로 열려요. 이 링크는 내 방 열쇠라서 다른 사람에게 보내면 안 돼요. 한 번만 쓸 수 있어요.', `<input class="linkBox" readonly value="${esc(link)}"><div class="actions"><button class="btn primary" id="mvCopy">링크 복사</button></div>`);
  else openSheet('다른 기기로 옮기기', '아래 링크를 새 휴대폰·컴퓨터에서 열면 지금 내 방으로 들어가요. 이 링크는 내 방 열쇠예요. 다른 사람에게 절대 보내지 마세요. 한 번 쓰면 이 링크는 다시 못 써요.', `${qrSvg(link)}<p class="muted small" style="text-align:center">새 휴대폰 카메라로 찍으면 바로 열려요</p><input class="linkBox" readonly value="${esc(link)}"><div class="actions"><button class="btn primary" id="mvCopy">링크 복사</button></div>`);
  $('mvCopy').onclick = async () => { try { await navigator.clipboard.writeText(link); toast(app ? '복사했어요. 사파리나 크롬 주소창에 붙여 넣어 주세요' : '복사했어요. 새 기기에서 열어 주세요'); } catch (e) { toast('길게 눌러 복사해 주세요'); } }; }
// Day 177: 인스타·카톡 앱 안에서 만든 방은 그 앱 안에만 저장돼요 — 하루 한 번, 세 번까지 알려 주기
function inAppNotice() { if (!inApp() || !state.me || !store.moveLink || !store.supports.feed || document.getElementById('termsBar')) return; const n = +(pref('inappN') || 0), day = store.today(); if (n >= 3 || pref('inappDay') === day) return; setPref('inappN', String(n + 1)); setPref('inappDay', day);
  const b = document.createElement('div'); b.id = 'termsBar'; b.className = 'inappBar'; b.setAttribute('role', 'status'); b.innerHTML = '<span>지금 방은 이 앱 안에서만 열려요. 사파리·크롬에서도 쓰려면 옮겨 두세요.</span><button data-mv>옮기기</button><button aria-label="안내 닫기">닫기</button>'; document.body.appendChild(b);
  b.querySelector('[data-mv]').onclick = () => { b.remove(); openMove(true); }; b.lastElementChild.onclick = () => b.remove(); }
function openLegal() {
  openSheet('약관·개인정보·탈퇴', '도어리는 이메일·전화번호 없이 익명 계정으로 써요.', `<div class="juke"><a class="btn" href="terms.html" target="_blank" rel="noopener">이용약관</a><a class="btn" href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>${store.supports.feed ? '<button class="btn" id="lgMove">다른 기기로 옮기기</button>' : ''}</div><label class="toggleRow"><input type="checkbox" id="lgHide" ${(state.me.items.find((d) => d.type === '_wear') || {}).hidden ? 'checked' : ''}> 파도타기·둘러보기에 내 방 안 보이기 (링크로는 들어올 수 있어요)</label>${store.supports.feed ? '<p class="muted small">탈퇴하면 내 방, 올린 사진·영상·음성, 쪽지·댓글·다이어리, 코인과 산 아이템이 모두 지워지고 되돌릴 수 없어요.</p><div class="actions"><button class="btn" id="lgDel">탈퇴하기</button></div>' : ''}`);
  $('lgHide').onchange = () => { let w = state.me.items.find((d) => d.type === '_wear'); if (!w) { w = { type: '_wear', x: 0, z: 0, r: 0 }; state.me.items.push(w); } w.hidden = $('lgHide').checked; save(true); toast(w.hidden ? '이제 파도타기에 내 방이 안 보여요' : '다시 파도타기에 내 방이 보여요'); };
  if ($('lgMove')) $('lgMove').onclick = () => openMove();
  if ($('lgDel')) $('lgDel').onclick = () => {
    openSheet('정말 탈퇴할까요?', `되돌릴 수 없어요. 확인을 위해 내 방 이름 '${state.me.name}'을(를) 그대로 적어 주세요.`, `<form id="dlF" class="noteForm"><div class="row"><input id="dlIn" autocomplete="off" placeholder="${esc(state.me.name)}"><button class="btn primary" type="submit">탈퇴</button></div></form>`);
    $('dlF').addEventListener('submit', async (e) => { e.preventDefault(); if ($('dlIn').value.trim() !== state.me.name) return toast('방 이름이 달라요'); const b = e.target.querySelector('button'); b.disabled = true; b.textContent = '지우는 중…';
      try { await store.deleteAccount(); sheet.classList.remove('open'); $('card').innerHTML = '<div class="who"><h1>탈퇴했어요</h1><p>그동안 도어리에 와 줘서 고마워요. 새로 시작하려면 새로고침해 주세요.</p></div>'; } catch (err) { b.disabled = false; b.textContent = '탈퇴'; toast('탈퇴하지 못했어요. 잠시 뒤 다시 해 주세요'); } });
  };
}
function hubGo(k, r) { if (k === 'dsg') return openDesigns(); if (k === 'stay') return openStay(r); if (k === 'vow') return openVow(); if (k === 'recap') return openRecap(); if (k === 'hl') return openStory(r.id, { hl: true }); if (k === 'set') return openSettings(); if (k === 'att') return openAttend(); if (k === 'q') return openQuestion(r); if (k === 'home') openHub(r); else if (k === 'gal') openGallery(r); else if (k === 'dia') openDiary(r); else if (k === 'gb') openNotes(); else if (k === 'py') openPyeongs(r); else if (k === 'jb') openJukebox(r); else if (k === 'voice') playVoice(r); else if (k === 'vid') openShorts({ owner: r.id, name: r.name }); else if (k === 'shop') openShop(() => { refreshCoins(); renderUI(); }); else if (k === 'blk') openBlockList(); else if (k === 'legal') openLegal(); else if (k === 'more') { openSheet(`${r.name}님`, '', '<div class="actions"><button class="btn" id="rmCopy">이 방 배치 따라 하기</button><button class="btn" id="rmBlock">차단하기</button><button class="btn" id="rmReport">신고하기</button></div>'); $('rmReport').onclick = () => askReport('room', r.id, `${r.name}님의 방`); $('rmCopy').onclick = () => copyLayout(r); $('rmBlock').onclick = () => askBlock(r.id, r.name, () => { loadOthers().then(() => enterRoom(state.visitIndex)); }); } }
async function openTagRooms(tag) {
  openSheet(`#${tag} 방`, '같은 관심사를 적어 둔 방이에요. 눌러서 놀러 가요.', '<p class="muted">찾는 중…</p>'); let l = [];
  try { l = (await store.roomsByTag(tag)).filter((x) => !state.blocked.has(x.id) && !(wearRaw(x).hidden)); } catch (e) { sheetExtra.innerHTML = '<p class="muted">찾지 못했어요. 잠시 뒤 다시 해 주세요.</p>'; return; }
  const myId = store.info().uid;
  sheetExtra.innerHTML = l.length ? l.map((x) => `<button class="ilRow wrRow" data-go="${esc(x.id)}"><div><b>${esc(x.name)}님 방${x.id === myId ? ' (내 방)' : ''}</b>${x.bio ? `<p>${esc(x.bio)}</p>` : ''}<p class="muted small">${(x.tags || []).slice(0, 5).map((t) => '#' + esc(t)).join(' ')}</p></div></button>`).join('') : '<p class="muted">아직 이 태그를 적은 방이 없어요.</p>';
  for (const b of sheetExtra.querySelectorAll('[data-go]')) b.onclick = () => { sheet.classList.remove('open'); if (b.dataset.go === myId) go('me'); else enterRoomById(b.dataset.go); };
}
function badgeList(r, L) {
  if (r.sample) return []; const w = wearRaw(r), out = [];
  out.push(['lv' + L.lv, '⭐', `Lv.${L.lv} ${L.title}`, '방 레벨(다녀간 사람 수)']);
  const d = roomAge(r), a = AGES.find(([n]) => d >= n); if (a) out.push(['age' + a[0], a[1], `${a[2]} 된 방`, `방을 만든 지 ${d}일째`]);
  if (Array.isArray(w.ch) && w.ch.length) out.push(['chal', '🏆', `챌린지 ${w.ch.length}회`, '주간 분위기 챌린지를 달성한 횟수']);
  if (Array.isArray(w.picks) && w.picks.length) out.push(['pick', '🏅', `추천 ${w.picks.length}회`, '오늘의 추천 방에 뽑힌 횟수']);
  if (w.bday && !String(w.bday).includes('?')) out.push(['bday', '🎂', '생일 등록', `생일 ${w.bday.replace('-', '월 ')}일`]);
  const fr = view === 'me' || (state.me && r.id === state.me.id) ? (state.ilchon.friends || []).length : 0; if (fr >= 1) out.push(['friend', '🔑', `열쇠친구 ${fr}명`, '서로 열쇠를 나눈 친구']);
  if ((r.items || []).filter((x) => x.type && x.type[0] !== '_').length >= 15) out.push(['deco15', '🛋️', '꾸미기 장인', '가구 15개 이상']);
  if ((r.items || []).some((x) => x.type === 'cake100')) out.push(['cake100', '🎉', '100일 함께', '도어리 100일 케이크를 놓았어요']);
  return out;
}
function badgeShelf(r, L) {
  const out = badgeList(r, L); if (!out.length) return '';
  return `<section class="hubSec"><header><b>배지 모음 ${out.length}</b></header><div class="badgeShelf">${out.map(([, i, t, ds]) => `<span class="bdg" title="${esc(ds)}"><i aria-hidden="true">${i}</i>${esc(t)}</span>`).join('')}</div></section>`;
}
function checkNewBadges() {
  if (!state.me) return; const L = levelOf(state.counts.total || 0); const now = badgeList({ ...state.me, id: store.info().uid }, L);
  let seen = null; try { seen = JSON.parse(pref('badges') || 'null'); } catch (e) {}
  const keys = now.map((b) => b[0]); setPref('badges', JSON.stringify([...new Set([...(seen || []), ...keys])]));
  if (!seen) return; const fresh = now.filter((b) => !seen.includes(b[0]) && !/^lv/.test(b[0])); if (!fresh.length) return;
  const b = fresh[0]; confetti(); ntoast(`🏆 새 배지! ${b[1]} ${b[2]}${fresh.length > 1 ? ` 외 ${fresh.length - 1}개` : ''} — 미니홈피 배지 모음에서 볼 수 있어요`);
}
async function openHub(r, box) {
  if (!box) return setStop(2);
  const mine = view === 'me', ex = state.extras.id === r.id ? state.extras : { diaries: [], pyeongs: [] }, notes = (mine ? state.myNotes : state.notes) || [], day0 = new Date(store.today() + 'T00:00:00+09:00').getTime(), nw = (l) => l.filter((x) => x.at >= day0).length;
  const L = levelOf(state.counts.total), song = (bgm.BGMS[r.bgm || 'lofi'] || bgm.BGMS.lofi).name, stays = state.staysOf === r.id ? state.stays : [];
  const tile = (k, icn, t, a, b) => `<button data-hub="${k}">${ic(icn)}<span>${t}</span><b>${b == null ? '' : `${a ? `<em>${a}</em> / ` : ''}${b}`}</b></button>`;
  const sec = (k, title, body) => `<section class="hubSec"><header><b>${title}</b><button class="linkBtn" data-hub="${k}">더 보기</button></header>${body}</section>`;
  const news = [...notes.map((n) => ['gb', '방명록', `${n.who} · ${n.text}`, n.at]), ...ex.diaries.map((d) => ['dia', '다이어리', d.body, d.at]), ...ex.pyeongs.map((p) => ['py', '한마디', `${p.who} · ${p.body}`, p.at])].filter((x) => x[2]).sort((a, b) => (b[3] || 0) - (a[3] || 0)).slice(0, 4);
  box.innerHTML = `<div class="hmTop"><span class="hubAva">${faceSvg(r.shirt, r.hair)}</span><div><b>${r.mood ? `오늘은 ${esc(r.mood)}` : mine ? '오늘의 기분을 골라 보세요' : esc(r.name) + '님의 홈'}</b><small>${r.sample ? '예시로 꾸며 둔 방이에요' : `오늘 ${state.counts.today || 0}명 · 지금까지 ${state.counts.total}명이 다녀갔어요`}</small></div></div>
  <div class="hmGrid">${tile('gb', 'pen', '방명록', nw(notes), notes.length)}${store.supports.diary ? tile('dia', 'book', '다이어리', nw(ex.diaries), ex.diaries.length) : ''}${store.supports.gallery ? tile('gal', 'photo', '사진첩') : ''}${store.supports.pyeong ? tile('py', 'chat', '한마디', nw(ex.pyeongs), ex.pyeongs.length) : ''}${store.supports.feed ? tile('vid', 'film', '영상·사진') : ''}${tile('jb', 'music', esc(song))}</div>
  <section class="hubSec"><header><b>최근 소식</b></header>${news.length ? news.map((n) => `<button class="hmNews" data-hub="${n[0]}"><i>${n[1]}</i><span>${esc(n[2].slice(0, 60))}</span></button>`).join('') : `<p class="muted">${mine ? '아직 소식이 없어요. 친구에게 내 방 링크를 보내 보세요.' : '아직 소식이 없어요. 첫 쪽지를 남겨 보세요.'}</p>`}</section>
  ${store.supports.stays && !r.sample ? `<section class="hubSec"><header><b>방에 서 있는 친구들</b>${mine ? '' : '<button class="linkBtn" data-hub="stay">나도 서 있기</button>'}</header>${stays.length ? `<div class="hmStays">${stays.map((x) => `<button data-stayo="${esc(x.by)}"><span class="hubAva">${faceSvg(x.shirt, x.hair)}</span><b>${esc(x.who)}</b><small>${esc(x.text || '안녕!')}</small></button>`).join('')}</div>` : `<p class="muted">${mine ? '놀러 온 친구가 미니미를 두고 가면 여기에 모여요.' : '내 미니미를 세워 두면 방 주인이 볼 수 있어요.'}</p>`}</section>` : ''}
  ${store.supports.gallery ? sec('gal', '사진첩', '<div class="hubPics" id="hubPics"><p class="muted">불러오는 중…</p></div>') : ''}
  ${store.supports.feed ? sec('vid', '올린 영상·사진', '<div class="hubPics" id="hubVids"><p class="muted">불러오는 중…</p></div>') : ''}
  ${badgeShelf(r, L)}`;
  for (const b of box.querySelectorAll('[data-hub]')) b.onclick = () => hubGo(b.dataset.hub, r);
  for (const b of box.querySelectorAll('[data-stayo]')) b.onclick = () => openStayer(b.dataset.stayo);
  if (store.supports.feed) store.listFeed({ owner: r.id, limit: 8 }).then((list) => { const el = $('hubVids'); if (el) { el.innerHTML = list.length ? list.slice(0, 8).map((p) => `<button class="hubVid" data-vp="${esc(p.id)}" aria-label="${esc(p.caption || '영상·사진 보기')}">${p.kind === 'video' ? (p.thumbUrl ? `<img src="${esc(p.thumbUrl)}" alt="" loading="lazy"><i>▶</i>` : `<video src="${esc(p.url)}#t=0.5" muted playsinline preload="metadata"></video><i>▶</i>`) : `<img src="${esc(p.url)}" alt="" loading="lazy">`}</button>`).join('') : '<p class="muted">아직 올린 영상·사진이 없어요.</p>'; for (const b of el.querySelectorAll('[data-vp]')) b.onclick = () => { sheet.classList.remove('open'); openShorts({ owner: r.id, name: r.name, startId: b.dataset.vp }); }; } }).catch(() => { const el = $('hubVids'); if (el) el.innerHTML = '<p class="muted">불러오지 못했어요.</p>'; });
  if (store.supports.gallery) { try { const list = await store.listPhotos(r.id); const el = $('hubPics'); if (el) el.innerHTML = list.length ? list.slice(0, 4).map((p) => `<img src="${esc(p.url)}" alt="${esc(p.day)}의 한 장" loading="lazy">`).join('') : '<p class="muted">아직 사진이 없어요.</p>'; } catch (e) { const el = $('hubPics'); if (el) el.innerHTML = '<p class="muted">사진을 불러오지 못했어요.</p>'; } }
}
function openJukebox(r) {
  const mine = view === 'me', cur = r.bgm || 'lofi', on = bgm.playing();
  openSheet(mine ? '내 쥬크박스' : `${r.name}님의 쥬크박스`, mine ? '방에 놀러 온 사람에게 흘러나올 음악을 골라요. 모두 도어리가 직접 만든 음악이에요.' : '방 주인이 고른 음악이 먼저예요. 다른 곡은 나만 잠깐 들어요.', `<div class="juke">${Object.entries(bgm.BGMS).filter(([k, v]) => k !== 'off' && (!v.shop || state.owned.has(v.shop) || k === cur)).map(([k, v]) => `<button data-jb="${k}" class="${on === k ? 'on' : ''}"><span>${on === k ? '▶' : '♪'}</span>${esc(v.name)}${k === cur ? '<small>방 BGM</small>' : ''}</button>`).join('')}</div><div class="actions"><button class="btn" id="jbStop">음악 끄기</button>${mine && store.supports.shop ? '<button class="btn primary" id="jbShop">BGM 더 사기</button>' : ''}</div>`);
  if ($('jbShop')) $('jbShop').onclick = () => openShop(() => {});
  { const vw = document.createElement('div'); vw.className = 'volRow'; vw.innerHTML = `<label for="volIn">소리 크기</label><input id="volIn" type="range" min="0" max="100" step="5" value="${Math.round(bgm.getVolume() * 100)}" aria-valuetext="${Math.round(bgm.getVolume() * 100)}%"><span id="volV">${Math.round(bgm.getVolume() * 100)}%</span>`; sheetExtra.prepend(vw);
    const vi = vw.querySelector('#volIn'); vi.oninput = () => { bgm.setVolume(vi.value / 100); vw.querySelector('#volV').textContent = vi.value + '%'; vi.setAttribute('aria-valuetext', vi.value + '%'); }; }
  for (const b of sheetExtra.querySelectorAll('[data-jb]')) b.onclick = () => { const k = b.dataset.jb; musicOn = true; saveMusicPref(); bgm.play(k); if (mine && state.me.bgm !== k) { state.me.bgm = k; save(); } syncMusicIcon(); openJukebox(r); };
  $('jbStop').onclick = () => { musicOn = false; saveMusicPref(); bgm.stop(); syncMusicIcon(); openJukebox(r); };
}
function syncMusicIcon() { const b = $('musicBtn'); if (b) { const on = bgm.playing() !== 'off'; b.innerHTML = ic(on ? 'music' : 'mute'); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); } buildHotspots(); if (view === 'me' || view === 'surf') renderUI(); }
function nowPlaying(r) { if (bgm.playing() === 'off') return ''; const s = (bgm.BGMS[r && r.bgm] || bgm.BGMS.lofi).name; return `<button class="nowPlay" id="npBtn" aria-label="음악 끄기"><i></i><i></i><i></i> ${esc(s)} 재생 중</button>`; }
function toggleMusic() { musicOn = bgm.playing() === 'off'; saveMusicPref(); syncMusic(); if (musicOn) { const r = room(); toast(`♪ ${(bgm.BGMS[r && r.bgm] || bgm.BGMS.lofi).name}`); } }
$('musicBtn').addEventListener('click', toggleMusic);
// ───── 열쇠친구 ─────
const daysSince = (t) => Math.floor((Date.now() - t) / 864e5) + 1;
const MILES = [7, 30, 50, 100, 200, 365, 500, 1000];
const isFriend = (id) => state.ilchon.friends.some((x) => x.other === id);
async function refreshIlchons() {
  if (!store.supports.ilchon || !state.me) return;
  try { state.ilchon = await store.myIlchons(); } catch (e) {}
  if (view === 'me' || view === 'surf') renderUI();
}
function ilchonBtn(r) {
  if (!store.supports.ilchon || r.sample) return '';
  const f = state.ilchon.friends.find((x) => x.other === r.id);
  if (f) return `<button class="btn friendBtn" id="sIl">${esc(f.myCall || '열쇠친구')}</button>`;
  if (state.ilchon.outgoing.some((x) => x.other === r.id)) return '<button class="btn" id="sIl" disabled>신청함</button>';
  if (state.ilchon.incoming.some((x) => x.other === r.id)) return '<button class="btn" id="sIl">열쇠친구 수락</button>';
  return '<button class="btn" id="sIl">열쇠친구 신청</button>';
}
function ilchonAction(r) {
  if (!state.me) return joinFirst(r.id);
  const f = state.ilchon.friends.find((x) => x.other === r.id);
  if (f) { openSheet(`${r.name}님과 열쇠친구`, `내가 부르는 이름: ${f.myCall || '없음'} · ${r.name}님이 나를 부르는 이름: ${f.theirCall || '없음'}`, store.supports.dm ? '<div class="actions"><button class="btn primary" id="ilDm">1:1 대화</button></div>' : ''); if ($('ilDm')) $('ilDm').onclick = () => openDm(r.id); return; }
  const inc = state.ilchon.incoming.find((x) => x.other === r.id);
  if (inc) return acceptSheet(inc);
  openSheet(`${r.name}님에게 열쇠친구 신청`, '열쇠친구가 되면 서로의 방이 파도타기 맨 앞에 나와요.', `<form id="ilForm" class="noteForm"><label for="ilName">${esc(r.name)}님을 뭐라고 부를까요? (부르는 이름, 10자)</label><div class="row"><input id="ilName" maxlength="10" placeholder="예: 동네친구" autocomplete="off"><button class="btn primary" type="submit">신청</button></div></form>`);
  $('ilForm').addEventListener('submit', async (e) => {
    e.preventDefault(); const btn = e.target.querySelector('button'); btn.disabled = true;
    try { await store.requestIlchon(r.id, $('ilName').value.trim()); sheet.classList.remove('open'); toast(`${r.name}님에게 열쇠친구를 신청했어요`); await refreshIlchons(); }
    catch (err) { btn.disabled = false; toast('열쇠친구 신청을 보내지 못했어요'); }
  });
}
function acceptSheet(inc) {
  openSheet(`${inc.otherName}님의 열쇠친구 신청`, `${inc.otherName}님이 나를 '${inc.theirCall || '열쇠친구'}'(이)라고 부르고 싶대요.`, `<form id="acForm" class="noteForm"><label for="acName">${esc(inc.otherName)}님을 뭐라고 부를까요? (10자)</label><div class="row"><input id="acName" maxlength="10" placeholder="예: 동네친구" autocomplete="off"><button class="btn primary" type="submit">수락</button></div><button class="btn" type="button" id="acNo">거절</button></form>`);
  $('acForm').addEventListener('submit', async (e) => { e.preventDefault(); try { await store.acceptIlchon(inc.other, $('acName').value.trim()); sheet.classList.remove('open'); toast(`${inc.otherName}님과 열쇠친구가 됐어요`); await refreshIlchons(); } catch (err) { toast('수락하지 못했어요'); } });
  $('acNo').onclick = async () => { try { await store.removeIlchon(inc.other); sheet.classList.remove('open'); toast('신청을 거절했어요'); await refreshIlchons(); } catch (err) { toast('거절하지 못했어요'); } };
}
function openIlchons() {
  const { friends, incoming, outgoing } = state.ilchon;
  const row = (x, kind) => `<div class="ilRow"><div><b>${kind === 'f' && onIds.has(x.other) ? '<i class="onDot" title="접속 중"></i>' : ''}${esc(x.otherName)}${kind === 'f' && onIds.has(x.other) ? '<small class="onTx">접속 중</small>' : ''}</b><span>${kind === 'f' ? `내가 부르는 이름 ${esc(x.myCall || '-')}${x.since ? ` · 함께한 지 ${daysSince(x.since)}일` : ''}` : kind === 'in' ? `나를 '${esc(x.theirCall || '열쇠친구')}'(이)라고 부르고 싶대요` : '수락을 기다리는 중'}</span></div><div class="row">${kind === 'f' ? `${store.supports.dm ? `<button class="btn dmBtn" data-dm="${esc(x.other)}">대화${dmN(x.other) ? `<b class="dmN">${dmN(x.other)}</b>` : ''}</button>` : ''}<button class="btn" data-visit="${esc(x.other)}">놀러 가기</button>` : kind === 'in' ? `<button class="btn primary" data-accept="${esc(x.other)}">보기</button>` : ''}</div></div>`;
  openSheet('내 열쇠친구', friends.length ? `열쇠친구 ${friends.length}명` : '아직 열쇠친구가 없어요. 파도타기에서 마음에 드는 방에 열쇠친구를 신청해 보세요.',
    `${incoming.length ? `<h3 class="subh">받은 신청</h3>${incoming.map((x) => row(x, 'in')).join('')}` : ''}${friends.length ? `<h3 class="subh">열쇠친구</h3>${friends.map((x) => row(x, 'f')).join('')}` : ''}${outgoing.length ? `<h3 class="subh">보낸 신청</h3>${outgoing.map((x) => row(x, 'out')).join('')}` : ''}`);
  for (const b of sheetExtra.querySelectorAll('[data-visit]')) b.onclick = () => { sheet.classList.remove('open'); enterRoomById(b.dataset.visit); };
  for (const b of sheetExtra.querySelectorAll('[data-dm]')) b.onclick = () => openDm(b.dataset.dm);
  for (const b of sheetExtra.querySelectorAll('[data-accept]')) b.onclick = () => acceptSheet(incoming.find((x) => x.other === b.dataset.accept));
}
// Day 181: 열쇠친구 1:1 대화(두 사람만, 90일) · 접속 중 표시 · 사랑방 새 말 점
let dmHead = {}, onIds = new Set(), dmOpen = null, dmMsgs = [];
const dmN = (id) => (state.blocked.has(id) ? 0 : (dmHead[id] || {}).n || 0);
const dmTotal = () => state.ilchon.friends.reduce((q, f) => q + dmN(f.other), 0);
function tabDot(go2, n, label) { const b = document.querySelector(`.tabs [data-go=${go2}]`); if (!b) return; let d = b.querySelector('.navDot'); if (!n) { if (d) d.remove(); b.removeAttribute('aria-description'); return; } if (!d) { d = document.createElement('b'); d.className = 'navDot'; b.appendChild(d); } d.classList.toggle('tiny', n === true); d.textContent = n === true ? '' : n > 9 ? '9+' : String(n); b.setAttribute('aria-description', label); }
async function refreshDm() { if (!store.supports.dm || !state.me) return; try { dmHead = await store.dmHeads(); } catch (e) { return; } const n = dmTotal(); tabDot('notes', n, `안 읽은 1:1 대화 ${n}개`); }
async function pulse() {
  if (!store.supports.dm || document.hidden) return;
  if (store.supports.salon) try { const l = await store.salonLast(); if (l) { if (state.salon || l.by === store.info().uid) setPref('salSeen', String(l.id)); tabDot('salon', !state.salon && Number(pref('salSeen') || 0) < l.id && !state.blocked.has(l.by), '사랑방에 새 말이 있어요'); } } catch (e) {}
  if (!state.me) return;
  if (pref('hideOn') !== 'on') store.beat().catch(() => {});
  const ids = state.ilchon.friends.map((f) => f.other), was = [...onIds].join(); try { onIds = new Set((await store.beatsOf(ids)).filter((i) => !state.blocked.has(i))); } catch (e) {}
  if (was !== [...onIds].join() && sheet.classList.contains('open') && sheetTitle.textContent === '내 열쇠친구') openIlchons();
}
let pulseT = null;
function startPulse() { if (pulseT || !store.supports.dm) return; pulseT = setInterval(pulse, 60000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { pulse(); refreshDm(); if (dmOpen) loadDm(); } }); setTimeout(pulse, 1500); }
let dmWatching = false;
function startDm() { if (dmWatching || !store.supports.dm || !state.me) return; dmWatching = true; startPulse(); refreshDm();
  store.dmWatch((ev, m) => { if (ev === 'INSERT' && m) { if (state.blocked.has(m.by)) return; if (dmIsOpen(m.by)) return loadDm(); const f = state.ilchon.friends.find((x) => x.other === m.by); if (f) ntoast(`${f.otherName}: ${m.text.slice(0, 24)}`); refreshDm(); } else if (dmOpen) loadDm(); }); }
const dmIsOpen = (id) => dmOpen && (!id || dmOpen === id) && sheet.classList.contains('open') && !!$('dmList');
async function loadDm() { const id = dmOpen; if (!dmIsOpen()) { dmOpen = null; return; } try { dmMsgs = await store.dmList(id); } catch (e) { const b = $('dmList'); if (b && dmOpen === id) b.innerHTML = '<p class="salEmpty">대화를 불러오지 못했어요. 닫고 다시 열어 주세요.</p>'; return; } if (dmOpen !== id) return; drawDm(); if (dmMsgs.some((m) => m.by === id && !m.seen) && !document.hidden) store.dmSeen(id).then(refreshDm).catch(() => {}); }
function drawDm() { const box = $('dmList'); if (!box) return; const me = store.info().uid; let prev = null, day = ''; const lastSeen = [...dmMsgs].reverse().find((m) => m.by === me && m.seen);
  const stick = !box.dataset.on || box.scrollHeight - box.scrollTop - box.clientHeight < 80; box.dataset.on = '1';
  box.innerHTML = dmMsgs.length ? dmMsgs.map((m) => { const mine = m.by === me, d = new Date(m.at), dd = `${d.getMonth() + 1}월 ${d.getDate()}일`, head = dd !== day ? `<p class="dmDay">${dd}</p>` : '', same = !head && prev && prev.by === m.by && m.at - prev.at < 180000; day = dd; prev = m; return `${head}<div class="sal${mine ? ' mine' : ''}${same ? ' same' : ''}">${m.inv ? `<button class="salTx inv" data-inv="${esc(m.inv)}">${esc(m.text)}${mine ? '' : '<b>들어가기</b>'}</button>` : `<button class="salTx" data-dmm="${esc(m.id)}">${esc(m.text)}</button>`}<time>${lastSeen && lastSeen.id === m.id ? '읽음 · ' : ''}${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}</time></div>`; }).join('') : '<p class="salEmpty">아직 나눈 말이 없어요. 먼저 인사해 보세요.</p>';
  for (const b of box.querySelectorAll('[data-inv]')) b.onclick = () => { sheet.classList.remove('open'); goSalRoom(b.dataset.inv); };
  for (const b of box.querySelectorAll('[data-dmm]')) b.onclick = () => { const m = dmMsgs.find((x) => String(x.id) === b.dataset.dmm), other = dmOpen; if (!m) return; if (m.by !== me) { return askReport('dm', m.id, '이 말'); }
    openSheet('내가 보낸 말', `“${m.text}”`, '<div class="actions"><button class="btn" id="dmDel">지우기</button><button class="btn" id="dmBack">돌아가기</button></div>'); $('dmBack').onclick = () => openDm(other); $('dmDel').onclick = async () => { try { await store.dmDel(m.id); openDm(other); } catch (e) { toast('지우지 못했어요'); } }; };
  if (stick) box.scrollTop = box.scrollHeight; }
function openDm(id) { const f = state.ilchon.friends.find((x) => x.other === id); if (!f) return toast('열쇠친구끼리만 대화할 수 있어요'); dmOpen = id; dmMsgs = [];
  openSheet(f.otherName, `${onIds.has(id) ? '지금 접속 중이에요. ' : ''}두 사람만 볼 수 있고 90일 동안 남아요.`, `<div class="salList dmList" id="dmList" role="log" aria-live="polite" aria-label="${esc(f.otherName)}님과의 대화"><p class="salEmpty">대화를 불러오는 중…</p></div><form id="dmF" class="dmF"><input id="dmIn" maxlength="200" autocomplete="off" enterkeyhint="send" placeholder="${esc(f.otherName)}님에게 보내기" aria-label="보낼 말"><button class="btn primary" type="submit">보내기</button></form>`);
  $('dmF').onsubmit = async (e) => { e.preventDefault(); const i = $('dmIn'), v = i.value.trim(); if (!v || i.dataset.busy) return; i.dataset.busy = '1'; i.value = ''; try { await store.dmSay(id, v); const b = $('dmList'); if (b) delete b.dataset.on; await loadDm(); } catch (er) { i.value = v; if (!(er && er.code === 'BAD_WORDS')) { const t = String(er && er.message); toast(/too_fast/.test(t) ? '조금 천천히 보내 주세요' : /not_friend/.test(t) ? '지금은 이 친구에게 보낼 수 없어요' : '보내지 못했어요. 다시 눌러 주세요'); } } finally { delete i.dataset.busy; i.focus({ preventScroll: true }); } };
  loadDm(); }
// Day 184: 처음 할 일 — 글로 읽는 안내 대신 하나씩 해 보기(방 만들고 3일, 이 기기에만 기억)
const TODOS = [['move', 'chair', '가구 하나 옮겨 보기', '누르고, 옮기기, 놓기'], ['visit', 'wave', '다른 방 놀러 가기', '문을 열고 구경하고 와요'], ['hi', 'cmt', '사랑방에 인사 남기기', '다 같이 모이는 방이에요'], ['photo', 'photo', '오늘의 한 장 걸기', '사진이 내 방 벽에 걸려요'], ['share', 'link', '친구 부르기', '내 방 링크를 보내요']];
const todoSet = () => new Set(String(pref('todo') || '').split(',').filter(Boolean));
const todoDone = (k) => (k === 'photo' && state.me && !!state.me.photoPath) || todoSet().has(k);
const todoOn = () => !!state.me && !pref('todoOff') && Date.now() - (state.me.createdAt || 0) < 3 * 864e5;
const todoLeft = () => TODOS.filter(([k]) => !todoDone(k));
function todoMark(k) { if (!todoOn() || todoDone(k)) return; const q = todoSet(); q.add(k); setPref('todo', [...q].join(',')); const left = todoLeft(); if (!left.length) setTimeout(todoFinish, 900); else toast(`처음 할 일 ${TODOS.length - left.length}/${TODOS.length} 했어요`); if (view === 'me') renderUI(); }
function todoFinish() { if (pref('todoOff')) return; setPref('todoOff', 'on'); confetti(); openSheet('처음 할 일을 다 했어요', '이제 이 방은 진짜 내 방이에요. 축하 케이크를 놓아 드릴까요?', '<div class="actions"><button class="btn primary" id="tdCake">케이크 놓기</button><button class="btn" id="tdNo">괜찮아요</button></div>'); $('tdNo').onclick = () => { sheet.classList.remove('open'); renderUI(); }; $('tdCake').onclick = () => { sheet.classList.remove('open'); if (view !== 'me') go('me'); state.me.items.push({ type: 'cake', x: 0.4, z: 3.2, r: 0 }); save(); rebuild(); toast('방에 케이크를 놓았어요'); }; }
function todoBar() { if (!todoOn()) return ''; const left = todoLeft(); if (!left.length) return ''; const n = TODOS.length - left.length; return `<button class="tdBar" data-todo="open"><span class="tdRing" style="--p:${n / TODOS.length * 100}%">${n}/${TODOS.length}</span><span><b>${left[0][2]}</b><small>${left[0][3]}</small></span><em>하기</em></button>`; }
function openTodo() { openSheet('처음 할 일', '하나씩 해 보면 방이 금방 채워져요.', `<div class="tdList">${TODOS.map(([k, icn, t, d]) => { const ok = todoDone(k); return `<button data-td="${k}" class="${ok ? 'ok' : ''}" ${ok ? 'aria-label="' + t + ', 했어요"' : ''}><i>${ic(ok ? 'check' : icn)}</i><span><b>${t}</b><small>${ok ? '했어요' : d}</small></span></button>`; }).join('')}</div><div class="actions"><button class="linkBtn" id="tdOff">그만 보기</button></div>`); for (const b of sheetExtra.querySelectorAll('[data-td]')) b.onclick = () => todoGo(b.dataset.td); $('tdOff').onclick = () => { setPref('todoOff', 'on'); sheet.classList.remove('open'); renderUI(); }; }
function todoGo(k) { sheet.classList.remove('open'); if (k === 'move') { go('decorate'); toast('가구를 누르고 ‘옮기기’를 눌러 보세요'); } else if (k === 'visit') go('surf'); else if (k === 'hi') enterSalon(); else if (k === 'photo') { if (view !== 'me') go('me'); pickPhoto(); } else shareMyRoom(); }
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-todo]'); if (!b) return; if (e.target.closest('em')) todoGo(todoLeft()[0][0]); else openTodo(); });
async function shareMyRoom() { todoMark('share');
  const url = store.shareUrl(state.me.id);
  try { if (navigator.share) { await navigator.share({ title: `${state.me.name}의 방 · 도어리`, text: '문 열어 뒀어. 내 방에 놀러 와! 이 링크로 방 만들면 우리 둘 다 열쇠코인 10개!', url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); toast('내 방 링크를 복사했어요'); }
  catch (e) { openSheet('내 방 링크', '아래 주소를 길게 눌러 복사해 친구에게 보내 주세요.', `<input class="linkBox" readonly value="${esc(url)}">`); }
}
// 방 없이 먼저 구경하기: 만들기 화면에서 왔다면 보던 방으로 돌아가요
let guestSeen = new Set(), guestNudged = false;
async function guestLook() { startPulse();
  const b = $('obLook'); if (b) { b.disabled = true; b.textContent = '문 여는 중…'; }
  const hn = document.querySelector('.hint'); if (hn) hn.style.opacity = '0';
  const id = state.returnTo; state.returnTo = null; await loadOthers();
  if (view !== 'onboard') return;
  if (id) enterRoomById(id); else enterRoom(0);
}
function guestCount(r) {
  if (state.me || !r) return; const all = guestSeen.has(r.id) && guestSeen.size >= state.others.length; guestSeen.add(r.id);
  if (guestNudged || !(all || guestSeen.size >= 4)) return; guestNudged = true;
  const msg = all ? '열린 방을 다 둘러봤어요! 이제 내 방도 하나 열어 볼까요?' : '벌써 네 집째예요! 내 방도 금방 만들 수 있어요';
  setTimeout(() => { if (!state.me && view === 'surf') toast(msg); }, 1800);
}
const JOIN_WHY = { me: '이름만 적으면 내 방이 생겨요', photo: '오늘의 한 장을 걸 내 방부터 만들어요', notes: '쪽지를 받을 내 방부터 만들어요' };
function joinFirst(returnTo, why) {
  state.returnTo = returnTo === 'salon' ? null : returnTo || null; state.toSalon = returnTo === 'salon'; state.salon = false; sheet.classList.remove('open');
  view = 'onboard'; obStep = 1; rebuild(); toast(why || '먼저 내 방을 만들어요');
}
function doorFx() {
  if (musicOn && view === 'surf') { try { bgm.doorSound(); } catch (e) {} }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let el = $('doorFx'); if (!el) { el = document.createElement('div'); el.id = 'doorFx'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i></i><i></i>'; document.body.appendChild(el); }
  el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
}
// Day 180: 사랑방 — 모두가 모이는 방. 말은 3일 남고, 지금 있는 사람은 미니미로 보여요
const SAL_SPOTS = [[1.9, 1.9], [-1.3, 2.4], [2.2, -0.6], [-1.9, 0.9], [0.4, 3.1], [3.6, 0.6], [-3.4, 2.4], [1.7, 3.9], [2.4, -2.6], [-0.6, 4.3]];
// 다른 사람과 겹쳐 서면 아이디가 뒤인 쪽이 가장 빈 자리로 옮겨요
function salonSettle() { if (!state.salon || !visitor || walk || visitor.userData.sit) return; const my = String(store.info().uid), ot = [...ghosts].map(([k, g]) => [String(k), g.tx, g.tz]); const hit = ot.some(([k, x, z]) => k < my && Math.hypot(x - visitor.position.x, z - visitor.position.z) < 0.95); if (!hit) return; const best = SAL_SPOTS.map(([x, z]) => [x, z, Math.min(...ot.map(([, a, b]) => Math.hypot(a - x, b - z)))]).sort((a, b) => b[2] - a[2])[0]; walk = { m: visitor, x: best[0], z: best[1] }; if (live) live.move(best[0], best[1]); }
let salMsgs = [], salOff = null, salT = null;
let salRooms = [], salPending = urlSalon, salBeatT = null;
const curSal = () => state.salRoom || null;
async function loadSalRooms() { if (!store.salonRooms) return; try { salRooms = (await store.salonRooms()).filter((x) => !x.owner || !state.blocked.has(x.owner)); } catch (e) { return; } drawSalRooms(); const c = curSal(); if (c) { const f = salRooms.find((x) => x.id === c.id); if (f) Object.assign(c, { title: f.title, topic: f.topic, locked: f.locked }); } }
function drawSalRooms() { const el = $('salRooms'); if (!el) return; const c = curSal(), sc = el.scrollLeft; const list = salRooms.length ? [...salRooms].sort((a, b) => (c && b.id === c.id) - (c && a.id === c.id)) : [{ id: null, title: '모두의 방', n: 0 }];
  el.innerHTML = list.slice(0, 12).map((x) => `<button data-sr="${x.id || ''}" ${(c ? c.id : null) === x.id ? 'aria-current="true"' : ''}>${x.locked ? ic('lock') : ''}${esc(x.title)}${x.n ? `<i>${x.n}</i>` : ''}</button>`).join('') + `<button class="mk" id="srMake">${ic('plus')}방 만들기</button>`; el.scrollLeft = sc;
  for (const b of el.querySelectorAll('[data-sr]')) b.onclick = () => { if ((c ? c.id : '') === b.dataset.sr || (!c && !b.dataset.sr)) return c ? openSalInfo() : openSalList(); goSalRoom(b.dataset.sr || null); }; $('srMake').onclick = () => openSalMake(); }
function openSalList() { const c = curSal(); openSheet('사랑방 고르기', '이야깃거리마다 방이 따로 있어요. 자물쇠가 있으면 비밀번호나 초대가 필요해요.', `<div class="srList">${salRooms.map((x) => `<button data-sr="${x.id || ''}"><span><b>${x.locked ? ic('lock') : ''}${esc(x.title)}${(c ? c.id : null) === x.id ? ' <em>지금 여기</em>' : ''}</b><small>${x.id ? esc(x.topic || '자유롭게 이야기해요') : '누구나 편하게 들르는 방'}${x.ownerName ? ` · ${esc(x.ownerName)}님이 엶` : ''}</small></span><i>${x.n ? `${x.n}명` : '비어 있음'}</i></button>`).join('')}</div><div class="actions" style="margin-top:14px"><button class="btn primary" id="srNew">새 방 만들기</button></div>`);
  for (const b of sheetExtra.querySelectorAll('[data-sr]')) b.onclick = () => { sheet.classList.remove('open'); goSalRoom(b.dataset.sr || null); }; $('srNew').onclick = () => openSalMake(); }
async function goSalRoom(id, pw) { if (!id) { state.salRoom = null; return enterSalon(null); } let r; try { r = await store.salonEnter(id, pw); } catch (e) { toast('들어가지 못했어요. 잠시 뒤 다시 해 주세요'); return; }
  if (r.r === 'ok') { let info = salRooms.find((x) => x.id === id); if (!info) { try { info = (await store.salonRooms(id))[0]; } catch (e) {} } if (!info) { toast('이 방은 문을 닫았어요'); return enterSalon(null); } sheet.classList.remove('open'); state.salRoom = { ...info, chan: r.chan }; return enterSalon(state.salRoom); }
  if (r.r === 'gone') { toast('이 방은 문을 닫았어요'); sheet.classList.remove('open'); if (!state.salon) return enterSalon(null); return loadSalRooms(); }
  if (r.r === 'slow') { const er = $('srErr'); if (er) er.textContent = '여러 번 틀렸어요. 5분 뒤에 다시 해 주세요.'; else toast('여러 번 틀렸어요. 5분 뒤에 다시 해 주세요'); return; }
  if (r.r === 'wrong' && $('srErr')) { $('srErr').textContent = '비밀번호가 달라요.'; $('srPw').select(); return; }
  const info = salRooms.find((x) => x.id === id); openSheet(info ? info.title : '잠긴 방', '비밀번호가 있는 방이에요.', '<form id="srF"><input class="txtIn" id="srPw" maxlength="20" autocomplete="off" autocapitalize="off" placeholder="비밀번호" aria-label="방 비밀번호"><p class="err" id="srErr" role="alert"></p><button class="btn primary" type="submit" style="width:100%">들어가기</button></form>');
  $('srF').onsubmit = async (e) => { e.preventDefault(); const v = $('srPw').value.trim(), b = e.target.querySelector('button'); if (!v || b.disabled) return; b.disabled = true; $('srErr').textContent = ''; await goSalRoom(id, v); b.disabled = false; }; setTimeout(() => $('srPw') && $('srPw').focus(), 350); }
const salErr = (e) => { const t = String((e && e.message) || ''); return /too_many/.test(t) ? '방은 한 사람이 3개까지 열 수 있어요' : /pw_length/.test(t) ? '비밀번호는 4자에서 20자로 해 주세요' : /bad_words/.test(t) ? '고운 말로 적어 주세요' : '저장하지 못했어요. 잠시 뒤 다시 해 주세요'; };
function openSalMake(ed) { if (!state.me) return joinFirst('salon', '내 방을 만들면 사랑방도 열 수 있어요');
  openSheet(ed ? '사랑방 고치기' : '사랑방 만들기', ed ? '' : '7일 동안 아무도 말하지 않으면 저절로 문을 닫아요.', `<form id="smF" class="smF"><label class="lab" for="smT">방 이름 (16자)</label><input class="txtIn" id="smT" maxlength="16" value="${ed ? esc(ed.title) : ''}" placeholder="예: 야근하는 사람들"><label class="lab" for="smO">무슨 이야기를 할까요? (40자)</label><input class="txtIn" id="smO" maxlength="40" value="${ed ? esc(ed.topic) : ''}" placeholder="예: 오늘 야식 뭐 먹었는지"><label class="smLock"><span><b>비밀번호 걸기</b><small>아는 사람과 초대한 친구만 들어와요</small></span><input type="checkbox" id="smL" ${ed && ed.locked ? 'checked' : ''}></label><div id="smPB" ${ed && ed.locked ? '' : 'hidden'}><input class="txtIn" id="smP" maxlength="20" autocomplete="off" autocapitalize="off" placeholder="${ed && ed.locked ? '새 비밀번호 (그대로 두려면 비워 두세요)' : '비밀번호 (4자 이상)'}" aria-label="비밀번호"></div><p class="err" id="smE" role="alert"></p><button class="btn primary" type="submit" style="width:100%">${ed ? '저장' : '방 열기'}</button>${ed ? '<button class="btn" type="button" id="smX" style="width:100%;margin-top:8px">이 방 닫기</button>' : ''}</form>`);
  $('smL').onchange = () => { $('smPB').hidden = !$('smL').checked; if ($('smL').checked) $('smP').focus(); };
  $('smF').onsubmit = async (e) => { e.preventDefault(); const t = $('smT').value.trim(), o = $('smO').value.trim(), lk = $('smL').checked, p = $('smP').value.trim(), b = e.target.querySelector('.primary'); if (b.disabled) return; if (!t) { $('smE').textContent = '방 이름을 적어 주세요.'; return $('smT').focus(); } if (lk && !(ed && ed.locked && !p) && p.length < 4) { $('smE').textContent = '비밀번호는 4자 이상으로 해 주세요.'; return $('smP').focus(); }
    b.disabled = true; $('smE').textContent = ''; try { if (ed) { await store.salonEdit(ed.id, t, o, !lk ? (ed.locked ? 'off' : 'keep') : p ? 'set' : 'keep', p); await loadSalRooms(); toast('저장했어요'); await goSalRoom(ed.id); } else { const id = await store.salonMake(t, o, lk ? p : ''); await loadSalRooms(); await goSalRoom(id); toast('방을 열었어요. 친구를 초대해 보세요'); } } catch (er) { b.disabled = false; $('smE').textContent = er && er.code === 'BAD_WORDS' ? '고운 말로 적어 주세요.' : salErr(er) + '.'; } };
  if ($('smX')) $('smX').onclick = () => { openSheet(`‘${ed.title}’ 방을 닫을까요?`, '나눈 말도 함께 지워지고 되돌릴 수 없어요.', '<div class="actions"><button class="btn primary" id="sxY">닫기</button><button class="btn" id="sxN">그대로 두기</button></div>'); $('sxN').onclick = () => sheet.classList.remove('open'); $('sxY').onclick = async () => { try { await store.salonDrop(ed.id); sheet.classList.remove('open'); state.salRoom = null; await enterSalon(null); toast('방을 닫았어요'); } catch (e) { toast('닫지 못했어요'); } }; }; }
function openSalInfo() { const c = curSal(); if (!c) return openSalList(); openSheet(c.title, c.topic || '자유롭게 이야기해요', `<div class="srAct"><button data-a="inv">${ic('plus')}친구 초대하기</button>${c.mine ? `<button data-a="ed">${ic('gear')}이름·비밀번호 고치기</button>` : `<button data-a="rep">${ic('flag')}이 방 신고하기</button>`}<button data-a="list">${ic('chat')}다른 사랑방 보기</button><button data-a="out">${ic('home')}모두의 방으로</button></div>`);
  for (const b of sheetExtra.querySelectorAll('[data-a]')) b.onclick = () => { const a = b.dataset.a; if (a === 'inv') openSalInvite(); else if (a === 'ed') openSalMake(c); else if (a === 'rep') askReport('salonroom', c.id, '이 방'); else if (a === 'list') openSalList(); else { sheet.classList.remove('open'); goSalRoom(null); } }; }
const salLink = () => location.origin + location.pathname + '?salon=' + (curSal() ? curSal().id : 'all');
function openSalInvite() { const c = curSal(), fr = state.me && c && (!c.locked || c.mine) ? state.ilchon.friends.filter((f) => !state.blocked.has(f.other)) : [];
  openSheet(`${c ? `‘${c.title}’` : '모두의 방'}에 초대하기`, c && c.locked ? (c.mine ? '열쇠친구는 비밀번호 없이 바로 들어와요. 링크로 온 사람은 비밀번호를 넣어야 해요.' : '링크를 받은 사람도 비밀번호를 넣어야 들어와요.') : '링크만 있으면 누구나 들어올 수 있어요.', `<div class="actions"><button class="btn primary" id="siL">초대 링크 보내기</button></div>${c && (!c.locked || c.mine) ? `<div class="srFr">${fr.length ? fr.map((f) => `<div><b>${esc(f.otherName)}${onIds.has(f.other) ? ' <i class="onDot"></i>' : ''}</b><button class="btn" data-siv="${esc(f.other)}">초대</button></div>`).join('') : '<p class="muted">열쇠친구가 생기면 여기서 바로 초대할 수 있어요.</p>'}</div>` : ''}`);
  $('siL').onclick = async () => { const url = salLink(), text = c ? `‘${c.title}’ 사랑방에서 이야기하자!` : '도어리 사랑방에서 이야기하자!'; try { if (navigator.share) { await navigator.share({ title: '도어리 사랑방', text, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } try { await navigator.clipboard.writeText(url); toast('초대 링크를 복사했어요'); } catch (e) { openSheet('초대 링크', '길게 눌러 복사해 주세요.', `<input class="linkBox" readonly value="${esc(url)}" style="width:100%">`); } };
  let last = 0; for (const b of sheetExtra.querySelectorAll('[data-siv]')) b.onclick = async () => { b.disabled = true; const w = Math.max(0, last + 1200 - Date.now()); last = Date.now() + w; if (w) await new Promise((q) => setTimeout(q, w)); try { await store.salonInvite(c.id, b.dataset.siv); b.textContent = '보냈어요'; } catch (e) { b.disabled = false; toast('초대하지 못했어요. 잠시 뒤 다시 해 주세요'); } }; }
async function enterSalon(sr) {
  if (view === 'loading') return; if (sr === undefined && salPending) { const id = salPending; salPending = null; if (id !== 'all') { state.salRoom = null; await enterSalon(null); return goSalRoom(id); } } if (sr === undefined) sr = null;
  if (moveOn) moveEnd(true); stopTour(); state.salon = true; state.salRoom = sr; dressSalon(sr); view = 'surf'; state.notes = []; state.counts = { today: 0, total: 0, knock: 0 }; salMsgs = []; $('card').innerHTML = '';
  rebuild(); if (visitor) { const spots = SAL_SPOTS; const h = [...String(store.info().uid || Math.random())].reduce((q, c) => (q * 31 + c.charCodeAt(0)) >>> 0, 7), sp = spots[h % spots.length], jx = ((h >> 5) % 10 - 5) * 0.05, jz = ((h >> 9) % 10 - 5) * 0.05; visitor.position.set(sp[0] + jx, 0, sp[1] + jz); visitor.rotation.y = Math.atan2(0.2 - sp[0], 0.5 - sp[1]) * 0.5 + 0.35; } if (owner) { owner.position.set(-1.7, 0, -2.4); owner.rotation.y = 0.5; owner.userData.npc = { next: 1e9, to: null }; }
  requestAnimationFrame(() => requestAnimationFrame(doorFx)); syncMusic(); joinLiveFor(SALON); const rid = sr ? sr.id : null; setTimeout(() => { if (state.salon && owner && (curSal() ? curSal().id : null) === rid) showSay(owner, sr ? `‘${sr.title}’ 방이에요. 어서 와요!` : state.me ? `${state.me.name}님, 어서 와요!` : '어서 와요! 편하게 둘러봐요'); }, 1100);
  if (salOff) salOff(); salOff = store.salonWatch ? store.salonWatch(() => { clearTimeout(salT); salT = setTimeout(loadSalon, 150); }, rid) : null;
  const seat = () => { if (!state.salon || view !== 'surf') { clearInterval(salBeatT); salBeatT = null; if (store.salonLeave) store.salonLeave().catch(() => {}); return; } if (!document.hidden && store.salonSeat) store.salonSeat(curSal() ? curSal().id : null).then(loadSalRooms).catch(() => {}); }; clearInterval(salBeatT); salBeatT = setInterval(seat, 45000); seat();
  await loadSalon();
}
async function loadSalon() { if (!state.salon || view !== 'surf') { if (salOff) { salOff(); salOff = null; } return; } const rid = curSal() ? curSal().id : null; let l; try { l = (await store.salonList(rid)).filter((m) => !state.blocked.has(m.by)); if (!rid && l.length) setPref('salSeen', String(l[l.length - 1].id)); if (!rid) tabDot('salon', false); } catch (e) { l = null; } if ((curSal() ? curSal().id : null) !== rid) return; salMsgs = l; drawSalon(); }
function salonHead() { const n = Math.max(1, Object.keys(liveState).filter((k) => !state.blocked.has(k)).length), el = $('salN'); if (el) el.textContent = `지금 ${n}명`; }
function drawSalon() { const box = $('salList'); if (!box) return; const me = store.info().uid, stick = box.scrollHeight - box.scrollTop - box.clientHeight < 60 || !box.dataset.on; box.dataset.on = '1';
  if (!salMsgs) { box.innerHTML = '<p class="salEmpty">대화를 불러오지 못했어요. 잠시 뒤 다시 들어와 주세요.</p>'; return; }
  let prev = null; box.innerHTML = salMsgs.length ? salMsgs.map((m) => { const mine = m.by === me, same = prev && prev.by === m.by && m.at - prev.at < 180000; prev = m; return `<div class="sal${mine ? ' mine' : ''}${same ? ' same' : ''}">${same || mine ? '' : `<button class="salWho" data-sgo="${esc(m.by)}"><i style="background:${hex(m.shirt || 0xc7a0ff)}"></i>${esc(m.who)}</button>`}<button class="salTx" data-sm="${esc(m.id)}">${esc(m.text)}</button><time>${esc(ago(m.at))}</time></div>`; }).join('') : '<p class="salEmpty">아직 조용해요. 첫마디를 건네 보세요.</p>';
  for (const b of box.querySelectorAll('[data-sgo]')) b.onclick = () => { if (b.dataset.sgo === me) return go('me'); enterRoomById(b.dataset.sgo); };
  for (const b of box.querySelectorAll('[data-sm]')) b.onclick = () => { const m = salMsgs.find((x) => String(x.id) === b.dataset.sm); if (!m) return; const mine = m.by === me; openSheet(mine ? '내가 한 말' : `${m.who}님이 한 말`, `“${m.text}”`, `<div class="actions">${mine ? '<button class="btn" id="smDel">지우기</button>' : `<button class="btn primary" id="smGo">방에 놀러 가기</button><button class="btn" id="smRep">신고</button><button class="btn" id="smBlk">차단</button>`}</div>`);
    if ($('smDel')) $('smDel').onclick = async () => { try { await store.salonDel(m.id); sheet.classList.remove('open'); loadSalon(); } catch (e) { toast('지우지 못했어요'); } }; if ($('smGo')) $('smGo').onclick = () => { sheet.classList.remove('open'); enterRoomById(m.by); }; if ($('smRep')) $('smRep').onclick = () => askReport('salon', m.id, '이 말'); if ($('smBlk')) $('smBlk').onclick = () => { if (!state.me) return toast('내 방을 만들면 차단할 수 있어요'); askBlock(m.by, m.who, () => loadSalon()); }; };
  if (stick) box.scrollTop = box.scrollHeight; }
function renderSalon(card) { if ($('salList')) { salonHead(); return; } card.dataset.theme = 'basic'; const c = curSal();
  card.innerHTML = `${gripHtml()}<div class="salon"><header><h1>${c && c.locked ? ic('lock') : ''}${c ? esc(c.title) : '사랑방'}</h1><button id="salN" type="button">지금 1명</button><span class="salAct"><button id="salInv" type="button">${ic('plus')}초대</button><button id="salMore" type="button" aria-label="${c ? '이 방 메뉴' : '사랑방 전체 보기'}">${ic(c ? 'more' : 'grid')}</button></span></header><div class="salRooms" id="salRooms" role="group" aria-label="사랑방 고르기"></div><button class="salQ" id="salQ" type="button"><b>${c ? '이야깃거리' : '오늘의 이야깃거리'}</b><span>${esc(c ? c.topic || '자유롭게 이야기해요' : todayQ())}</span></button><div class="salList" id="salList" role="log" aria-live="polite" aria-label="사랑방 대화"><p class="salEmpty">대화를 불러오는 중…</p></div><div class="salFoot">${state.me ? '<form id="salF"><input id="salIn" maxlength="80" autocomplete="off" enterkeyhint="send" placeholder="같이 있는 사람에게 말 걸기" aria-label="사랑방에 할 말"><button class="btn primary" type="submit" aria-label="보내기">보내기</button></form>' : '<button class="btn primary" id="salJoin">내 방 만들고 이야기하기</button>'}</div></div>`;
  $('salInv').onclick = openSalInvite; $('salMore').onclick = () => (c ? openSalInfo() : openSalList()); if (store.salonRooms) drawSalRooms(); else $('salRooms').hidden = true;
  if ($('salJoin')) $('salJoin').onclick = () => { if (c) salPending = c.id; joinFirst('salon', '이름만 정하면 바로 이야기할 수 있어요'); };
  if ($('salF')) $('salF').onsubmit = async (e) => { e.preventDefault(); const i = $('salIn'), v = i.value.trim(); if (!v || i.dataset.busy) return; if (Date.now() - lastSayAt < 2100) return toast('조금 천천히 말해 주세요'); i.dataset.busy = '1'; i.value = ''; try { await store.salonSay(v, c ? c.id : null); lastSayAt = Date.now(); todoMark('hi'); const a = myActor(); if (a) showSay(a, v); if (live) live.say(v.slice(0, 40)); await loadSalon(); const bx = $('salList'); if (bx) bx.scrollTop = bx.scrollHeight; } catch (er) { i.value = v; if (!(er && er.code === 'BAD_WORDS')) toast(/too_fast/.test(String(er && er.message)) ? '조금 천천히 말해 주세요' : /row-level|gone/.test(String(er && er.message)) ? '이 방에 다시 들어와 주세요' : '보내지 못했어요. 다시 눌러 주세요'); } finally { delete i.dataset.busy; i.focus({ preventScroll: true }); } };
  $('salQ').onclick = () => { if ($('salIn')) $('salIn').focus(); else joinFirst('salon', '이름만 정하면 바로 이야기할 수 있어요'); };
  $('salN').onclick = openLivePeople; salonHead(); if (salMsgs && salMsgs.length) drawSalon(); }
let tourT = null;
function startTour() { stopTour(); toast('8초마다 다음 방으로 넘어가요. 화면을 누르면 멈춰요'); tourT = setInterval(() => { if (view !== 'surf' || sheet.classList.contains('open') || document.hidden) return; enterRoom(state.visitIndex + 1); }, 8000); renderUI(); }
function stopTour(msg) { if (!tourT) return; clearInterval(tourT); tourT = null; if (msg) toast(msg); if (view === 'surf') renderUI(); }
renderer.domElement.addEventListener('pointerdown', () => stopTour('방 투어를 멈췄어요'));
async function enterRoom(i) {
  if (!state.others.length) await loadOthers();
  state.salon = false; state.visitIndex = ((i % state.others.length) + state.others.length) % state.others.length;
  view = 'surf'; state.notes = []; state.counts = { today: 0, total: 0, knock: 0 };
  rebuild();
  clearTimeout(state.teaT); { const rid = visiting() && visiting().id; state.teaT = setTimeout(() => serveTea(rid), 45000); }
  if (visitor && owner) setTimeout(() => { if (view !== 'surf' || !visitor || !owner || walk) return; const lim = N / 2 - 0.9; const nw = owner.userData.npc || (owner.userData.npc = {}); nw.to = null; nw.next = clock.getElapsedTime() + 30; const side = owner.position.x > 0 ? -1 : 1; walk = { m: visitor, greet: true, x: THREE.MathUtils.clamp(owner.position.x + 1.5 * side, -lim, lim + G), z: THREE.MathUtils.clamp(owner.position.z - 0.3, -lim, lim + G) }; }, 900);
  { const vr = visiting(); if (vr && !vr.sample && isBday(vr)) setTimeout(() => toast(`🎂 오늘은 ${vr.name}님 생일이에요! 방명록에 축하를 남겨 보세요`), 1200); }
  requestAnimationFrame(() => requestAnimationFrame(doorFx));
  { const rv = visiting(); const w = rv && Array.isArray(rv.items) ? rv.items.find((d) => d.type === '_wear') : null; if (w && w.voiceAuto && voiceOf(rv)) setTimeout(() => { if (visiting() && visiting().id === rv.id && view === 'surf') playVoice(visiting()); }, 900); }
  const r = visiting(); guestCount(r); if (state.me) setTimeout(() => todoMark('visit'), 2500);
  store.visit(r.id).then(refreshCounts);
  loadNotes(r).then((n) => { if (visiting() === r) { state.notes = n; buildHotspots(); } }).catch(() => {});
  loadExtras(r); syncMusic(); joinLiveFor(r); setTimeout(prefetchNext, 1500);
}
function go(v) { if (tryOn) { tryOn = null; rebuild(); } if (moveOn && v !== 'decorate') moveEnd(true); if (v !== 'decorate') { multiOn = false; multiSel.clear(); if (topView) setTopView(false, true); }
  if (v !== 'surf') stopTour();
  if (v === 'decorate' && state.me) { if (lastSnap !== snap()) { undoStack = []; redoStack = []; } lastSnap = snap(); setTimeout(decoCoach, 700); }
  if (v !== 'decorate') { const cc = document.getElementById('decoCoach'); if (cc) cc.remove(); }
  const hn = document.querySelector('.hint'); if (hn) hn.style.opacity = '0';
  if (view === 'onboard' || view === 'loading') return;
  if (!state.me) return;
  const prev = view; selected = -1; sheet.classList.remove('open');
  if (v === 'surf') { if (prev !== 'surf') loadOthers().then(() => enterRoom(0)); return; }
  view = v; state.salon = false;
  if (prev === 'surf') { rebuild(); refreshCounts(); loadExtras(state.me); syncMusic(); joinLiveFor(state.me); } else { drawStays(); buildHotspots(); renderUI(); }
}
for (const b of document.querySelectorAll('.tabs button')) b.addEventListener('click', () => {
  const g = b.dataset.go;
  if (view === 'onboard' || view === 'loading') return;
  if (g === 'salon') { sheet.classList.remove('open'); return state.salon && view === 'surf' ? undefined : enterSalon(); }
  if (g === 'surf' && state.salon && state.me) { state.salon = false; return loadOthers().then(() => enterRoom(0)); }
  if (!state.me && g === 'surf') { sheet.classList.remove('open'); if (view === 'surf' && visiting()) { surfBack.push(visiting().id); return enterRoom(state.visitIndex + 1); } return guestLook(); }
  if (!state.me && g === 'feed') { stopTour(); return openShorts({}); }
  if (!state.me) return joinFirst(view === 'surf' && visiting() ? visiting().id : null, JOIN_WHY[g]);
  if (g === 'photo') { if (view !== 'me') go('me'); pickPhoto(); }
  else if (g === 'notes') { if (view !== 'me') go('me'); openNotes(); }
  else if (g === 'feed') { const ids = friendNewIds; friendNewIds = []; setPref('feedSeen', String(Date.now())); feedDot(0); openShorts({ newIds: ids }); }
  else go(g);
});

// =============== decorate ===============
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
let snapOn = (() => { try { return localStorage.getItem('doory.snap') === '1'; } catch (e) { return false; } })();
let selected = -1, dragging = false, dragOff = new THREE.Vector3();
var multiOn = false, multiSel = new Set(), multiBase = null; const multiRings = [];
const selRing = new THREE.Mesh(new THREE.RingGeometry(1, 1.12, 48), new THREE.MeshBasicMaterial({ color: 0x3d7be0, transparent: true, opacity: 0.9, depthWrite: false })); selRing.rotation.x = -Math.PI / 2; selRing.visible = false; scene.add(selRing);
function pointerTo(e) { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
function pickItem() { const hits = ray.intersectObjects(itemMeshes, true); if (!hits.length) return -1; let o = hits[0].object; while (o && o.userData.index === undefined) o = o.parent; return o ? o.userData.index : -1; }
function select(i) { selected = i; renderUI(); }
// Day 188: 가구는 '옮기기'를 눌렀을 때만 움직여요. 그냥 누르면 고르기, 끌면 방 돌리기

function moveStart() { if (selected < 0) return; moveOn = true; moveBase = moveBase || JSON.stringify(state.me.items); moveSt = cardStop.decorate; renderUI(); const cc = document.getElementById('decoCoach'); if (cc) cc.remove(); }
function moveEnd(ok) { if (!moveOn) return; moveOn = false; dragging = false; controls.enabled = true; const base = moveBase; moveBase = null; if (moveSt != null) { cardStop.decorate = moveSt; moveSt = null; }
  if (ok) { save(); todoMark('move'); renderUI(); } else { state.me.items = JSON.parse(base); selected = -1; multiSel.clear(); lastSnap = snap(); rebuild(); toast('원래 자리로 돌려놨어요'); } }
let decoTap = null;
const movable = (i) => i >= 0 && (i === selected || (multiOn && multiSel.has(i)));
renderer.domElement.addEventListener('pointerdown', (e) => {
  if (view !== 'decorate') return; decoTap = e.isPrimary === false ? null : [e.clientX, e.clientY];
  if (!moveOn || selected < 0 || !itemMeshes[selected]) return;
  pointerTo(e); let i = pickItem(); ray.ray.intersectPlane(floorPlane, hit); const s0 = itemMeshes[selected].position;
  if (!movable(i)) { if (Math.hypot(hit.x - s0.x, hit.z - s0.z) > Math.max(1.3, (itemMeshes[selected].userData.r || 1) * 1.15)) return; i = selected; } // 고른 가구 바로 곁을 잡아도 돼요
  selected = i; dragging = true; controls.enabled = false;
  multiBase = multiOn ? [...multiSel].filter((k) => k !== i && itemMeshes[k] && !itemMeshes[k].userData.wall).map((k) => [k, itemMeshes[k].position.x, itemMeshes[k].position.z]) : null; multiBase && multiBase.push(['me', itemMeshes[i].position.x, itemMeshes[i].position.z]);
  dragOff.copy(itemMeshes[i].position).sub(hit); dragOff.y = 0;
  renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove', (e) => {
  if (!dragging || selected < 0) return;
  pointerTo(e); if (!ray.ray.intersectPlane(floorPlane, hit)) return;
  const g = itemMeshes[selected], rr = Math.min(g.userData.r || 1, 2.2), lim = N / 2 - 0.2;
  if (g.userData.wall) { wallSnap(g, hit.x + dragOff.x, hit.z + dragOff.z); return; }
  g.position.x = THREE.MathUtils.clamp(hit.x + dragOff.x, -lim + rr * 0.6, lim + G - rr * 0.6);
  g.position.z = THREE.MathUtils.clamp(hit.z + dragOff.z, -lim + rr * 0.6, lim + G - rr * 0.6);
  if (multiBase && multiBase.length > 1) { const me = multiBase[multiBase.length - 1], dx = g.position.x - me[1], dz = g.position.z - me[2];
    for (const [k, bx, bz] of multiBase) { if (k === 'me') continue; const o = itemMeshes[k], r2 = Math.min(o.userData.r || 1, 2.2); o.position.x = THREE.MathUtils.clamp(bx + dx, -lim + r2 * 0.6, lim + G - r2 * 0.6); o.position.z = THREE.MathUtils.clamp(bz + dz, -lim + r2 * 0.6, lim + G - r2 * 0.6); } }
});
// 톡 누르면 고르기(움직이지 않아요)
renderer.domElement.addEventListener('pointerup', (e) => { const t = decoTap; decoTap = null; if (view !== 'decorate' || moveOn || !t || Math.hypot(e.clientX - t[0], e.clientY - t[1]) > 8) return;
  pointerTo(e); const i = pickItem(); if (multiOn) { if (i < 0) return; if (multiSel.has(i)) multiSel.delete(i); else multiSel.add(i); selected = multiSel.size ? (multiSel.has(i) ? i : [...multiSel][0]) : -1; renderUI(); } else if (i !== selected) { select(i); if (i >= 0 && cardStop.decorate === 0) { cardStop.decorate = 1; fitCard(true); } } });
function nudge(g) {
  if (g.userData.wall || g.userData.flat) return; const lim = N / 2 - 0.2, rr = Math.min(g.userData.r || 1, 2.2);
  for (let k = 0; k < 6; k++) { let moved = false;
    for (const o of itemMeshes) { if (o === g || o.userData.hidden || o.userData.wall || o.userData.flat) continue; const dx = g.position.x - o.position.x, dz = g.position.z - o.position.z, d = Math.hypot(dx, dz), need = (rr + Math.min(o.userData.r || 1, 2.2)) * 0.75; if (d < need) { const ux = d > 0.01 ? dx / d : 1, uz = d > 0.01 ? dz / d : 0, push = need - d; g.position.x += ux * push; g.position.z += uz * push; moved = true; } }
    g.position.x = THREE.MathUtils.clamp(g.position.x, -lim + rr * 0.6, lim + G - rr * 0.6); g.position.z = THREE.MathUtils.clamp(g.position.z, -lim + rr * 0.6, lim + G - rr * 0.6); if (!moved) break; }
}
const endDrag = () => { if (!dragging) return; dragging = false; controls.enabled = true; if (selected < 0) return; const d = state.me.items[selected], g = itemMeshes[selected]; if (!d || !g) return;
  if (snapOn && !g.userData.wall) { g.position.x = Math.round(g.position.x * 2) / 2; g.position.z = Math.round(g.position.z * 2) / 2; } nudge(g); d.x = +g.position.x.toFixed(2); d.z = +g.position.z.toFixed(2);
  if (multiBase) { for (const [k] of multiBase) { if (k === 'me') continue; const o = itemMeshes[k], dd = state.me.items[k]; if (o && dd) { dd.x = +o.position.x.toFixed(2); dd.z = +o.position.z.toFixed(2); } } multiBase = null; } };
window.addEventListener('keydown', (e) => {
  if (view === 'decorate' && (e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) { e.preventDefault(); if (e.shiftKey || /y/i.test(e.key)) redo(); else undo(); return; }
  if (view !== 'decorate' || selected < 0 || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  const d = state.me.items[selected], g = itemMeshes[selected]; if (!d || !g || g.userData.hidden) return;
  const step = e.shiftKey ? 0.5 : 0.2, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) { e.preventDefault(); const lim = N / 2 - 0.2, rr = Math.min(g.userData.r || 1, 2.2); if (g.userData.wall) wallSnap(g, (g.rotation.y ? -lim : g.position.x) + mv[0], (g.rotation.y ? g.position.z : -lim) + mv[1]); else { g.position.x = THREE.MathUtils.clamp(g.position.x + mv[0], -lim + rr * 0.6, lim + G - rr * 0.6); g.position.z = THREE.MathUtils.clamp(g.position.z + mv[1], -lim + rr * 0.6, lim + G - rr * 0.6); } d.x = +g.position.x.toFixed(2); d.z = +g.position.z.toFixed(2); save(); }
  else if ((e.key === 'q' || e.key === 'Q' || e.key === 'e' || e.key === 'E') && !g.userData.wall) { e.preventDefault(); const st = (e.shiftKey ? 45 : 15) * Math.PI / 180 * (/q/i.test(e.key) ? 1 : -1); d.r = +((((d.r || 0) + st) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2)).toFixed(4); g.rotation.y = d.r; save(); }
  else if ((e.key === 'r' || e.key === 'R') && !g.userData.wall) { e.preventDefault(); d.r = +(((d.r || 0) + Math.PI / 2) % (Math.PI * 2)).toFixed(4); g.rotation.y = d.r; save(); }
  else if (e.key === 'Enter' && moveOn) { e.preventDefault(); moveEnd(true); } else if (e.key === 'Escape') { if (moveOn) moveEnd(false); else select(-1); }
});
renderer.domElement.addEventListener('pointerup', endDrag); renderer.domElement.addEventListener('pointercancel', endDrag);
// Day 158: 두 손가락으로 고른 가구 돌리기(꾸미기 화면)
const touchPts = new Map(); let twist = null, twPrev = -1;
const twAng = () => { const [a, b] = [...touchPts.values()]; return Math.atan2(b.y - a.y, b.x - a.x); };
renderer.domElement.addEventListener('pointerdown', (e) => { if (view !== 'decorate' || e.pointerType !== 'touch') return; touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (touchPts.size === 1) twPrev = selected; else decoTap = null;
  if (touchPts.size === 2 && moveOn && selected >= 0 && itemMeshes[selected] && !itemMeshes[selected].userData.wall) { e.stopImmediatePropagation(); if (dragging) { const g = itemMeshes[selected], d = state.me.items[selected]; dragging = false; if (d && g) { g.position.set(d.x, g.position.y, d.z); } } controls.enabled = false; twist = { a0: twAng(), r0: state.me.items[selected].r || 0 }; } else if (touchPts.size > 2) e.stopImmediatePropagation(); }, { capture: true });
renderer.domElement.addEventListener('pointermove', (e) => { if (!touchPts.has(e.pointerId)) return; touchPts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!twist || touchPts.size < 2 || selected < 0) return; e.stopImmediatePropagation();
  let r = twist.r0 - (twAng() - twist.a0); const sn = Math.PI / 12; if (snapOn) r = Math.round(r / sn) * sn; itemMeshes[selected].rotation.y = r; }, { capture: true });
const twistEnd = (e) => { touchPts.delete(e.pointerId); if (twist && touchPts.size < 2) { if (selected >= 0 && itemMeshes[selected]) { const d = state.me.items[selected]; d.r = +(((itemMeshes[selected].rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)).toFixed(4); itemMeshes[selected].rotation.y = d.r; if (!moveOn) save(); } twist = null; controls.enabled = true; } };
renderer.domElement.addEventListener('pointerup', twistEnd, { capture: true }); renderer.domElement.addEventListener('pointercancel', twistEnd, { capture: true });


// =============== day / night ===============
let night = (() => { const lk = pref('nightlock'); if (lk === 'night') return true; if (lk === 'day') return false; const h = +new Date().toLocaleString('en-US', { timeZone: 'Asia/Seoul', hour: 'numeric', hourCycle: 'h23' }); return h >= 19 || h < 6; })();
function setNight(v) {
  night = v;
  document.body.classList.toggle('night', v);
  hemi.intensity = v ? 0.62 : 1.25; hemi.color.set(v ? 0xa9b2f0 : 0xeaf4ff); hemi.groundColor.set(v ? 0xb08a78 : 0xc9a27a);
  sun.intensity = v ? 0.42 : 2.1; sun.color.set(v ? 0xb9c4ff : 0xfff3e0);
  const lc = (LIGHTS[lightOf(room())] || LIGHTS.warm)[1]; for (const l of lamps) { if (l.off) { l.light.intensity = 0; l.shade.material.emissiveIntensity = 0; continue; } if (l.fire) { l.light.intensity = v ? 14 : 2; continue; } l.light.intensity = v ? 26 : 4; l.light.color.set(lc); l.shade.material.emissive.set(lc); l.shade.material.emissiveIntensity = v ? 1.2 : 0.25; }
  doorLight.intensity = v ? 30 : 18; skyMat.color.set(0xffffff); drawSky(clock ? clock.getElapsedTime() : 0, v);
  $('nightBtn').innerHTML = ic(v ? 'sun' : 'moon'); $('nightBtn').setAttribute('aria-label', v ? '낮으로 바꾸기' : '밤으로 바꾸기');
}
$('nightBtn').addEventListener('click', () => setNight(!night));


// =============== loop ===============
// 방이 화면을 꽉 채우게: 카드를 내리면 더 크게
const fitWant = () => fitWant0() / (1 + G * 0.084);
function fitWant0() { const w = stage.clientWidth, k = cardStop[cardKey()] ?? 1; if (sideDeco()) return 1.08; if (view === 'onboard' || view === 'loading') return 1.06; return w < 520 ? (view === 'decorate' ? (moveOn || k === 0 ? 1.2 : 1.12) : k === 0 ? 1.34 : 1.15) : (k === 0 ? 1.18 : 1); }
function stepFit(dt) { stepShell(dt); const u = camera.userData, q = fitWant(); if (u.fit == null || Math.abs(q - u.fit) < 0.002) return; u.fit = reduce.matches ? q : u.fit + (q - u.fit) * Math.min(1, dt * 6); if (Math.abs(q - u.fit) < 0.002) u.fit = q; u.baseZoom = u.base0 * u.fit; if (previewK <= 0.002) { camera.zoom = u.baseZoom; camera.updateProjectionMatrix(); } }
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const phone = w < 520; camera.userData.base0 = phone ? 0.4 : Math.min(0.8, (h - 260) / 580); camera.userData.fit = fitWant(); camera.zoom = camera.userData.baseZoom = camera.userData.base0 * camera.userData.fit; previewK = 0;
  camera.setViewOffset(w, h, 0, phone ? h * 0.07 : h * 0.06, w, h); camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();
const reduceMM = window.matchMedia('(prefers-reduced-motion: reduce)');
const reduce = { get matches() { return reduceMM.matches || pref('calm') === 'on'; } };
const v3 = new THREE.Vector3(); const clock = new THREE.Clock();
controls.addEventListener('start', () => { const hn = document.querySelector('.hint'); if (hn) hn.style.opacity = '0'; });
// 바닥을 톡 누르면 미니미가 걸어감
let walk = null, downAt = null;
const steps = new THREE.Group(); scene.add(steps); const stepGeo = new THREE.CircleGeometry(0.15, 14); let stepAcc = 0, stepSide = 1;
function dropStep(m) { const mat = new THREE.MeshBasicMaterial({ color: 0x4a3426, transparent: true, opacity: 0.6, depthWrite: false }); const f = new THREE.Mesh(stepGeo, mat); f.scale.set(0.7, 1.15, 1); f.rotation.x = -Math.PI / 2; f.rotation.z = -m.rotation.y; const a = m.rotation.y + Math.PI / 2; f.position.set(m.position.x + Math.sin(a) * 0.16 * stepSide, 0.075, m.position.z + Math.cos(a) * 0.16 * stepSide); if (m.parent) { m.parent.updateMatrixWorld(); f.applyMatrix4(m.parent.matrixWorld); } f.userData.born = performance.now(); stepSide = -stepSide; steps.add(f); if (steps.children.length > 16) { const o = steps.children[0]; o.material.dispose(); steps.remove(o); } }
function fadeSteps() { const now = performance.now(); for (const f of [...steps.children]) { const age = (now - f.userData.born) / 2600; if (age >= 1) { f.material.dispose(); steps.remove(f); } else f.material.opacity = 0.6 * (1 - age); } }
const SEATS = { piano: { y: 0.95, f: 2.0, o: 1.3, flip: true }, sofa: { y: 0.95, f: 1.3, o: 0.15 }, chair: { y: 1.3, f: 1.0, o: 0.05 }, beanbag: { y: 0.75, f: 1.2, o: 0.1 }, bed: { y: 1.75, f: 2.7, o: 1.35, sleep: true }, cushion: { y: 0.5, f: 0.9, o: 0 } };
function standUp(m) { if (!m || !m.userData.sit) return; m.userData.sit = null; m.userData.body.position.y = 0; m.userData.body.rotation.x = 0; m.position.y = 0; if (m.userData.zzz) { m.userData.zzz.el.remove(); hotspots = hotspots.filter((h) => h !== m.userData.zzz); m.userData.zzz = null; } }
function sitDown(m, s) { standUp(m); m.position.x = s.x; m.position.z = s.z; m.rotation.y = s.ry; m.userData.sit = s; if (s.play) { bgm.jingle("piano"); setTimeout(() => m.userData.sit === s && bgm.jingle("piano"), 1200); }
  if (s.sleep) { m.userData.body.rotation.x = -Math.PI / 2; m.position.y = s.y; const el = document.createElement('div'); el.className = 'bubble zzz'; el.textContent = 'Zzz… 💤'; labelLayer.appendChild(el); const hs = { el, pos: new THREE.Vector3(-Math.sin(s.ry) * 1.9, 1.1, -Math.cos(s.ry) * 1.9), obj: m }; hotspots.push(hs); m.userData.zzz = hs; }
  else m.position.y = s.y - 0.55; }
const walker = () => (view === 'surf' && visitor ? visitor : view === 'me' ? owner : null);
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; });
let lastTapAt = 0;
renderer.domElement.addEventListener('pointerup', (e) => {
  const now = performance.now(), dbl = now - lastTapAt < 380; lastTapAt = now;
  if (!downAt || view === 'decorate') return; const moved = Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]); downAt = null; if (moved > 6) return;
  const m = walker(); if (!m) return;
  const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera);
  if (doorNotes.children.length && ray.intersectObject(doorNotes, true).length) { openNotes(); return; }
  { const ph = ray.intersectObjects(pets.map((x) => x.p), true); if (ph.length) { let o = ph[0].object; const pt = pets.find((x) => { let q = o; while (q) { if (q === x.p) return true; q = q.parent; } return false; }); if (pt) { patPet(pt); return; } } }
  if (ray.intersectObjects([sky, ...curtains], false).length && !ray.intersectObjects(itemMeshes, true).length) { toggleCurtain(); return; }
  const hits = ray.intersectObjects(itemMeshes, true);
  if (hits.length) { let o = hits[0].object; while (o && o.userData.index === undefined) o = o.parent; const d = o && room().items[o.userData.index]; const seat = d && SEATS[d.type];
    if (!seat) { if (d && interact(o, d)) return; const cat = d && CATALOG.find((c) => c.type === d.type); if (cat) { const say = d.type === 'pframe' ? '사진 액자 · 사진첩의 한 장' : `${cat.name}${cat.tag ? ' · ' + cat.tag : ''}`; showItemTip(o, say); if (view === 'surf' && state.me && d.type !== 'pframe') offerCopyItem(cat); } return; } standUp(m); const rr = d.r || 0, lm = N / 2 - 0.7; walk = { m, x: THREE.MathUtils.clamp(d.x + Math.sin(rr) * seat.f, -lm, lm + G), z: THREE.MathUtils.clamp(d.z + Math.cos(rr) * seat.f, -lm, lm + G), sit: { y: seat.y, ry: rr + (seat.flip ? Math.PI : 0), play: d.type === 'piano', sleep: !!seat.sleep, x: d.x + Math.sin(rr) * seat.o, z: d.z + Math.cos(rr) * seat.o } }; if (live) live.move(+walk.x.toFixed(2), +walk.z.toFixed(2), walk.sit); return; }
  standUp(m);
  if (!ray.ray.intersectPlane(floorPlane, hit)) return;
  const lim = N / 2 - 0.7; walk = { m, run: dbl, x: THREE.MathUtils.clamp(hit.x, -lim, lim + G), z: THREE.MathUtils.clamp(hit.z, -lim, lim + G) }; if (live) live.move(+walk.x.toFixed(2), +walk.z.toFixed(2), null);
});
let lastT = 0, lastSky = -1, emotes = [];
const ghosts = new Map();
function limbs(m, moving, t) { const L = m.userData.legs, A = m.userData.arms; if (!L) return; if (m.userData.pose && !moving && A) { const p = m.userData.pose, mir = m.userData.poseMirror; A[0].rotation.z = p === 'heart' ? -2.45 : mir ? -2.7 : -0.12; A[0].rotation.x = p === 'heart' ? -0.35 : mir ? -0.4 : 0; A[1].rotation.z = p === 'heart' ? 2.45 : mir ? 0.12 : 2.7; A[1].rotation.x = p === 'heart' ? -0.35 : mir ? 0 : -0.4; L[0].rotation.x = L[1].rotation.x = 0; return; } if (!moving && !m.userData.sit && dancing) { const b = Math.sin(t * 8); m.userData.body.rotation.z = b * 0.12; m.userData.body.position.y = Math.abs(b) * 0.15; if (A) { A[0].rotation.z = -0.12 - 2.3 + b * 0.4; A[1].rotation.z = 0.12 + 2.3 + b * 0.4; } L[0].rotation.x = L[1].rotation.x = 0; return; } if (m.userData.body.rotation.z) { m.userData.body.rotation.z = 0; if (A) { A[0].rotation.z = -0.12; A[1].rotation.z = 0.12; } } if (m.userData.sit && !moving) { const sl = m.userData.sit.sleep; L[0].rotation.x = L[1].rotation.x = sl ? 0 : -1.45; if (A) A[0].rotation.x = A[1].rotation.x = sl ? 0 : -0.35; return; } const s = moving ? Math.sin(t * 13) * 0.55 : 0; L[0].rotation.x = s; L[1].rotation.x = -s; if (A) { A[0].rotation.x = -s * 0.8; A[1].rotation.x = s * 0.8; } }
let dancing = false;
function tick() {
  dancing = bgm.playing() !== 'off' && itemMeshes.some((g) => g.userData.spin);
  for (const pt of pets) { const { p, m } = pt; if (!m.parent) continue; const tx = m.position.x - Math.sin(m.rotation.y) * 0.9 + Math.cos(m.rotation.y) * 0.7, tz = m.position.z - Math.cos(m.rotation.y) * 0.9 - Math.sin(m.rotation.y) * 0.7, dx = tx - p.position.x, dz = tz - p.position.z, d = Math.hypot(dx, dz); const tt = clock.getElapsedTime();
    if (d > 0.15) { const st = Math.min(d, 2.8 * 0.016 * (d > 2 ? 2 : 1)); p.position.x += dx / d * st; p.position.z += dz / d * st; p.rotation.y = Math.atan2(dx, dz); p.position.y = Math.abs(Math.sin(tt * (pt.kind === 'bunny' ? 7 : 12))) * (pt.kind === 'bunny' ? 0.25 : 0.06); } else p.position.y = 0;
    if (p.userData.tail) p.userData.tail.rotation.z = Math.sin(tt * 10) * 0.5; }
  if (document.hidden || document.body.classList.contains('feedOpen')) { requestAnimationFrame(tick); return; }
  const t = clock.getElapsedTime(); const dt = Math.min(0.05, t - lastT); lastT = t;
  if (walk && walk.m) { const m = walk.m, dx = walk.x - m.position.x, dz = walk.z - m.position.z, d = Math.hypot(dx, dz);
    limbs(m, d >= 0.05, t);
    if (d < 0.05) { m.userData.heading = m.rotation.y; if (walk.sit) sitDown(m, walk.sit); if (walk.greet && owner && m === visitor) { const ang = Math.atan2(owner.position.x - m.position.x, owner.position.z - m.position.z); m.rotation.y = ang; owner.rotation.y = ang + Math.PI; owner.userData.heading = owner.rotation.y; if (owner.userData.npc) owner.userData.npc.next = clock.getElapsedTime() + 6; showEmote(m, 'hi'); setTimeout(() => { if (!owner) return; showEmote(owner, 'hi'); const gt = greetOf(visiting()); showSay(owner, gt || '어서 와요!'); }, 450); } walk = null; } else { const st = Math.min(d, (walk.run ? 6.4 : 3.2) * dt); m.position.x += dx / d * st; m.position.z += dz / d * st; if (!m.userData.seated) { stepAcc += st; if (stepAcc > 0.45) { stepAcc = 0; dropStep(m); } } m.rotation.y = Math.atan2(dx, dz); m.userData.body.position.y = Math.abs(Math.sin(t * (walk.run ? 15 : 9))) * (walk.run ? 0.18 : 0.12); } }
  if (splashEl && view !== 'loading') { const el = splashEl; splashEl = null; setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, 250); }
  if (steps.children.length) fadeSteps();
  { const target = curtainShut ? 1 : 0; if (Math.abs(curtainK - target) > 0.001) { curtainK += (target - curtainK) * Math.min(1, dt * 6); for (const c of curtains) { c.position.z = THREE.MathUtils.lerp(c.userData.open, c.userData.shut, curtainK); c.scale.z = THREE.MathUtils.lerp(1, c.userData.wShut, curtainK); } } }
  for (const fx of careFx) { const a = (t - fx.t0) / 1.6; if (a >= 1) { roomGroup.remove(fx.g); fx.dead = true; continue; } fx.g.children.forEach((p, i) => { p.position.y = fx.y0 - a * (fx.fall ? 1.2 : -0.6) + Math.sin(i) * 0.05; p.material.opacity = 1 - a; }); }
  if (careFx.some((f) => f.dead)) careFx = careFx.filter((f) => !f.dead);
  if (!reduce.matches) {
    if (view === 'surf' && owner && !owner.userData.sit && !(walk && walk.m === owner)) { const nw = owner.userData.npc || (owner.userData.npc = { next: t + 4 + Math.random() * 4, to: null });
      if (!nw.to && t > nw.next) { const lim = N / 2 - 1.2; nw.to = { x: THREE.MathUtils.clamp(owner.position.x + (Math.random() - 0.5) * 3.2, -lim, lim + G), z: THREE.MathUtils.clamp(owner.position.z + (Math.random() - 0.5) * 3.2, -lim, lim + G) }; }
      if (nw.to) { const dx = nw.to.x - owner.position.x, dz = nw.to.z - owner.position.z, dd = Math.hypot(dx, dz); limbs(owner, dd >= 0.05, t);
        if (dd < 0.05) { owner.userData.heading = owner.rotation.y; nw.to = null; nw.next = t + 5 + Math.random() * 6; } else { const st = Math.min(dd, 1.6 * dt); owner.position.x += dx / dd * st; owner.position.z += dz / dd * st; owner.rotation.y = Math.atan2(dx, dz); owner.userData.body.position.y = Math.abs(Math.sin(t * 8)) * 0.1; } } }
    if (owner && !(walk && walk.m === owner) && !(owner.userData.npc && owner.userData.npc.to)) { owner.userData.body.position.y = Math.abs(Math.sin(t * 2)) * 0.06; owner.rotation.y = (owner.userData.heading ?? 0.35) + Math.sin(t * 0.7) * 0.15; }
    if (visitor && !(walk && walk.m === visitor)) visitor.userData.body.position.y = Math.abs(Math.sin(t * 2 + 1)) * 0.06;
    for (const s of spinners) s.rotation.y = t * 1.5;
    for (const b of balloons) { b.rotation.z = Math.sin(t * 1.2 + b.userData.ph) * 0.06; b.children[0].position.x = Math.sin(t * 1.2 + b.userData.ph) * 0.12; }
    blinkers.forEach((b, i) => { b.material.emissiveIntensity = 0.3 + 0.9 * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)); });
    if (!reduce.matches) for (const l of lamps) if (l.fire && !l.off && l.light.intensity > 0) l.light.intensity = (night ? 14 : 2) * (0.85 + Math.sin(t * 11) * 0.08 + Math.sin(t * 27) * 0.05);
    if (!reduce.matches) flames.forEach((f) => { const p = f.userData.ph; f.scale.y = 0.85 + Math.sin(t * 9 + p) * 0.12 + Math.sin(t * 23 + p * 2) * 0.06; f.scale.x = f.scale.z = 1 + Math.sin(t * 7 + p) * 0.06; });
    swimmers.forEach((f, i) => { f.rotation.y = t * (0.9 + (i % 3) * 0.15) + i; f.position.y = (f.userData.baseY || 1.35) + Math.sin(t * 2 + i) * 0.06; });
    if ((weatherNow !== 'clear' || nyLive || viewNow === 'sea') && Math.floor(t * 20) !== lastSky) { lastSky = Math.floor(t * 20); drawSky(t, night); }
    { const wm = walker(); if (wm && (!walk || walk.m !== wm)) limbs(wm, false, t); }
    for (const gm of ghosts.values()) { const m = gm.mesh, dx = gm.tx - m.position.x, dz = gm.tz - m.position.z, d = Math.hypot(dx, dz); limbs(m, d > 0.05, t); if (d > 0.05) { const st = Math.min(d, 3.2 * dt); m.position.x += dx / d * st; m.position.z += dz / d * st; m.rotation.y = Math.atan2(dx, dz); m.userData.body.position.y = Math.abs(Math.sin(t * 9)) * 0.12; } else if (gm.pose && !m.userData.sit) sitDown(m, gm.pose); else if (!m.userData.sit) m.userData.body.position.y = Math.abs(Math.sin(t * 2 + 2)) * 0.06; }
    for (const em of emotes) { const k = (t - em.t0) / 1.6; if (em.jump && k < 0.4) em.m.userData.body.position.y = Math.sin(k / 0.4 * Math.PI) * 0.9; if (em.wave && k < 1) em.m.rotation.z = Math.sin(k * 25) * 0.15 * (1 - k); }
    emotes = emotes.filter((em) => { if (t - em.t0 > 1.6) { em.m.rotation.z = 0; em.el && em.el.remove(); return false; } return true; });
  }
  if (selected >= 0 && view === 'decorate' && itemMeshes[selected]) { const g = itemMeshes[selected], rr = (g.userData.r || 1) * 0.9; selRing.visible = true; selRing.position.set(g.position.x, 0.06, g.position.z); selRing.scale.setScalar(rr); }
  else selRing.visible = false;
  { let n = 0; if (view === 'decorate' && multiOn) for (const k of multiSel) { if (k === selected || !itemMeshes[k]) continue; let rg = multiRings[n]; if (!rg) { rg = new THREE.Mesh(selRing.geometry, new THREE.MeshBasicMaterial({ color: 0xff6b9a, transparent: true, opacity: 0.85, depthWrite: false })); rg.rotation.x = -Math.PI / 2; scene.add(rg); multiRings.push(rg); } const o = itemMeshes[k]; rg.visible = true; rg.position.set(o.position.x, 0.06, o.position.z); rg.scale.setScalar((o.userData.r || 1) * 0.9); n++; }
    for (let k = n; k < multiRings.length; k++) multiRings[k].visible = false; }
  stepTopView(dt); stepFit(dt);
  stepLift(dt);
  { const want = (view === 'decorate' && decoTab === 'me' && owner) || duoFocus ? 1 : 0; if (Math.abs(previewK - want) > 0.002) { previewK += (want - previewK) * Math.min(1, dt * 5); const bz = camera.userData.baseZoom || 0.5; camera.zoom = bz * (1 + PREV_Z * previewK); const hp = duoFocus && visitor && owner ? owner.getWorldPosition(new THREE.Vector3()).add(visitor.getWorldPosition(new THREE.Vector3())).multiplyScalar(0.5) : owner ? owner.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(); controls.target.set(camSh + (hp.x - camSh) * previewK, 1.4 + (PREV_Y - 1.4) * previewK, camSh + (hp.z - camSh) * previewK); camera.updateProjectionMatrix(); } }
  controls.update(); shadowTick = !shadowTick; if (shadowTick) renderer.shadowMap.needsUpdate = true; renderer.render(scene, camera);
  const w = stage.clientWidth, h = stage.clientHeight;
  for (const em of emotes) if (em.el) { v3.copy(em.m.position); v3.y += 3.4 + (clock.getElapsedTime() - em.t0) * 0.9; v3.project(camera); em.el.style.transform = `translate(-50%,-50%) translate(${(v3.x * 0.5 + 0.5) * w}px,${(-v3.y * 0.5 + 0.5) * h}px)`; em.el.style.opacity = String(Math.max(0, 1 - (clock.getElapsedTime() - em.t0) / 1.6)); }
  for (const hs of hotspots) { if (hs.obj) v3.copy(hs.obj.position).add(hs.pos); else v3.copy(hs.pos); v3.project(camera); const hw = (hs.el.offsetWidth || 0) / 2 + 6; const px = Math.max(hw, Math.min(w - hw, (v3.x * 0.5 + 0.5) * w)); hs.el.style.transform = `translate(-50%,-50%) translate(${px}px,${(-v3.y * 0.5 + 0.5) * h}px)`; }
  requestAnimationFrame(tick);
}

async function loadMineRetry() {
  let last; for (let i = 0; i < 3; i++) { try { return await store.loadMyRoom(); } catch (e) { last = e; if (i < 2) { const sp = document.querySelector('#splash .spMsg, #splash small'); if (sp) sp.textContent = `연결이 느려요… 다시 시도하는 중 (${i + 2}/3)`; await new Promise((r) => setTimeout(r, 800 * (i + 1))); } } }
  throw last;
}
async function boot() {
  view = 'loading';
  state.draft = { id: 'draft', name: '', bio: '', tags: [], wall: 'sky', floor: 'wood', shirt: SHIRTS[0], hair: HAIRS[0], items: starterItems() };
  rebuild(); tick(); try { performance.mark('doory:scene'); } catch (e) {}
  try { await store.init(); try { performance.mark('doory:auth'); } catch (e) {} } catch (e) { $('card').innerHTML = '<div class="who"><h1>문을 열지 못했어요</h1><p>잠시 뒤 새로고침해 주세요.</p></div>'; return; }
  let mine = null;
  try { mine = await loadMineRetry(); try { performance.mark('doory:room'); } catch (e) {} }
  catch (e) {
    $('card').innerHTML = '<div class="who"><h1>방을 불러오지 못했어요</h1><p>연결이 잠시 불안정해요. 다시 시도해 주세요.</p></div><div class="actions"><button class="btn primary" id="retry">다시 시도</button></div>';
    $('retry').onclick = () => { $('card').innerHTML = ''; bootLoad(); };
    return;
  }
  afterLoad(mine);
}
async function bootLoad() { try { afterLoad(await loadMineRetry()); } catch (e) { toast('아직 연결이 안 돼요'); } }
var friendNewIds = [];
function feedDot(n) { const b = document.querySelector('[data-go=feed]'); if (!b) return; let d = b.querySelector('.navDot'); if (!n) { if (d) d.remove(); b.removeAttribute('aria-description'); return; } if (!d) { d = document.createElement('b'); d.className = 'navDot'; b.appendChild(d); } d.textContent = n > 9 ? '9+' : String(n); b.setAttribute('aria-description', `열쇠친구 새 글 ${n}개`); }
async function checkFriendPosts() {
  if (!state.me || !store.supports.feed || document.visibilityState !== 'visible') return; const fr = new Set((state.ilchon.friends || []).map((f) => f.other || f.id)); if (!fr.size) return feedDot(0);
  const seen = +(pref('feedSeen') || 0) || Date.now() - 864e5; let l = []; try { l = await store.listFeed({ limit: 30 }); } catch (e) { return; }
  const nw = l.filter((p) => fr.has(p.owner) && p.at > seen && !state.blocked.has(p.owner)); friendNewIds = nw.map((p) => String(p.id)); feedDot(nw.length);
}
function afterLoad(mine) {
  if (mine && Date.now() < Date.parse('2027-01-05T00:00:00+09:00') && pref('terms1229') !== '1') setTimeout(() => { if (document.getElementById('termsBar')) return; const b = document.createElement('div'); b.id = 'termsBar'; b.setAttribute('role', 'status'); b.innerHTML = '📄 12월 29일부터 <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>·<a href="terms.html" target="_blank" rel="noopener">이용약관</a>이 바뀌어요 (새 기능 내용 추가) <button aria-label="안내 닫기">닫기</button>'; document.body.appendChild(b); const close = () => { setPref('terms1229', '1'); b.remove(); }; b.querySelector('button').onclick = close; for (const l of b.querySelectorAll('a')) l.addEventListener('click', () => setPref('terms1229', '1')); }, 9000);
  if (mine) setTimeout(() => { checkPickedMe().finally(checkNewBadges); }, 6000);
  if (mine) { setTimeout(checkFriendPosts, 8000); setInterval(checkFriendPosts, 120000); }
  setInterval(() => { if (state.me && document.visibilityState === 'visible') checkNewBadges(); }, 60000);
  if (mine && Date.now() < Date.parse('2027-01-05T00:00:00+09:00') && pref('day100') !== '1') setTimeout(() => { setPref('day100', '1'); confetti(); toast('🎂 도어리 개발 100일! 꾸미기에서 100일 케이크를 방에 놓아 보세요'); }, 2500);
  if (window.__doory_moved && mine) setTimeout(() => toast(`${mine.name}의 방으로 옮겨 왔어요`), 1500);
  if (window.__doory_moveFailed) setTimeout(() => toast('옮기기 링크가 이미 쓰였거나 만료됐어요'), 1500);
  const target = urlRoom && (!mine || urlRoom !== mine.id) ? urlRoom : null; if (urlSalon) { state.toSalon = true; if (!mine) setTimeout(() => { if (view === 'onboard') { state.toSalon = false; enterSalon(); } }, 300); }
  if (mine) { state.me = { ...mine, items: Array.isArray(mine.items) ? mine.items.slice(0, 40) : starterItems() }; state.returnTo = target; startMine(); }
  else if (target) { view = 'surf'; enterRoomById(target); }
  else { view = 'onboard'; obStep = 0; rebuild(); }
  if (urlSet) { try { history.replaceState(null, '', location.pathname); } catch (e) {} setTimeout(() => receiveSet(urlSet), 1500); }
  if (urlPost && store.supports.feed) { try { history.replaceState(null, '', location.pathname); } catch (e) {} setTimeout(() => openShorts({ postId: urlPost }), 1200); }
}
initFeed({ faceSvg, ic, noEmo, store, state, esc, ago, toast, openSheet, closeSheet: () => sheet.classList.remove('open'), sheetExtra, $, hex,
  join: (why) => joinFirst(view === 'surf' && visiting() ? visiting().id : null, why),
  playBgm: (k) => bgm.play(k), stopBgm: () => bgm.stop(), isFriend: (id) => isFriend(id), bgmName: (k) => (bgm.BGMS[k] || {}).name,
  bgmChoices: () => Object.entries(bgm.BGMS).filter(([k, v]) => k !== 'off' && (!v.shop || state.owned.has(v.shop))).map(([k, v]) => [k, v.name]),
  onPosted: () => { if (postWatch) postWatch.refresh(); refreshCoins(); },
  goRoom: (id) => { if (state.me && id === state.me.id) go('me'); else enterRoomById(id); },
  onFeed: (open) => { if (open) { if (bgm.playing() !== 'off') { feedMuted = true; bgm.stop(); } } else if (feedMuted) { feedMuted = false; syncMusic(); } },
  pauseBgm: () => { feedMuted = feedMuted || bgm.playing() !== 'off'; bgm.stop(); }, preview: (k) => { bgm.play(k); setTimeout(() => { if (bgm.playing() === k) syncMusic(); }, 8000); } });
let feedMuted = false;
if (NEWYEAR) { const nb = document.createElement('div'); nb.id = 'xmasBar'; nb.style.background = '#3d2a6b'; nb.textContent = '🎆 새해 복 많이 받으세요! 창밖을 봐요'; document.body.appendChild(nb); setTimeout(() => nb.remove(), 9000); }
if (XMAS_DAY) { const xb = document.createElement('div'); xb.id = 'xmasBar'; xb.textContent = '🎄 메리 크리스마스! 오늘은 모든 방에 눈이 내려요'; document.body.appendChild(xb); setTimeout(() => xb.remove(), 9000); }
let installEvt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; });
function maybeInstallHint() {
  try { if (localStorage.getItem('doory.installHint') || matchMedia('(display-mode: standalone)').matches || navigator.standalone) return; } catch (e) { return; }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); if (!installEvt && !ios) return;
  try { localStorage.setItem('doory.installHint', '1'); } catch (e) {}
  openSheet('도어리를 홈 화면에 추가할까요?', ios ? '사파리 아래 공유 버튼(□↑)을 누르고 "홈 화면에 추가"를 고르면 앱처럼 바로 열 수 있어요.' : '앱처럼 홈 화면에서 바로 열 수 있어요.', ios ? '' : '<div class="actions"><button class="btn primary" id="instYes">홈 화면에 추가</button></div>');
  if ($('instYes')) $('instYes').onclick = async () => { sheet.classList.remove('open'); try { installEvt.prompt(); await installEvt.userChoice; } catch (e) {} installEvt = null; };
}
const offBar = $('offBar');
window.addEventListener('offline', () => { if (offBar) offBar.hidden = false; });
window.addEventListener('online', () => { if (offBar) offBar.hidden = true; toast('다시 연결됐어요'); if (state.me) { refreshCounts(); buildFeed(); } });
if (!navigator.onLine && offBar) offBar.hidden = false;
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet.classList.contains('open')) { sheet.classList.remove('open'); if (lastFocus && lastFocus.focus) lastFocus.focus(); } });
boot();
// 가구 목록 그림(furn.webp)을 만드는 도구 — thumbs.py가 부름
function shootMini(list, w = 420, h = 560) { const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; const sc = new THREE.Scene(); sc.background = new THREE.Color(0xdfeefb); sc.environment = scene.environment; sc.environmentIntensity = scene.environmentIntensity; sc.add(new THREE.HemisphereLight(0xeaf4ff, 0xc9a27a, 1.25)); const l = new THREE.DirectionalLight(0xfff3e0, 2.1); l.position.set(4, 8, 6); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02; l.shadow.camera.left = l.shadow.camera.bottom = -3; l.shadow.camera.right = l.shadow.camera.top = 3; sc.add(l); const out = []; const cam = new THREE.PerspectiveCamera(26, w / h, 0.1, 50);
  for (const [sh, ha, we, mo, ang] of list) { const m = minimi(sh, ha, we, mo); m.rotation.y = ang || 0; sc.add(m); cam.position.set(0, 1.9, 6.6); cam.lookAt(0, 1.28, 0); r.render(sc, cam); out.push(r.domElement.toDataURL('image/jpeg', 0.92)); sc.remove(m); } r.dispose(); r.forceContextLoss(); return out; }
// 옷·머리·표정·펫 고르기 그림
function shootWear(px = 160) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(px, px); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; const sc = new THREE.Scene(); sc.environment = scene.environment; sc.environmentIntensity = scene.environmentIntensity; sc.add(new THREE.HemisphereLight(0xeaf4ff, 0xc9a27a, 1.5)); const l = new THREE.DirectionalLight(0xfff3e0, 2.2); l.position.set(4, 8, 8); sc.add(l); const out = {}, cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
  const shot = (key, g, y, e, a = 0.35, el = 0.08) => { sc.add(g); g.updateMatrixWorld(true); const m = new THREE.Vector3(0, y, 0); cam.position.set(Math.sin(a) * 20, y + Math.sin(el) * 20, Math.cos(a) * 20); cam.lookAt(m); cam.left = -e; cam.right = e; cam.top = e; cam.bottom = -e; cam.updateProjectionMatrix(); r.render(sc, cam); out[key] = r.domElement.toDataURL('image/png'); sc.remove(g); };
  const mk = (w, sh = 0x7ec8e3) => minimi(sh, 0x4a342b, { hat: 'none', glasses: 'none', top: 'tee', shoes: 'sneaker', size: 'm', eyes: 'dot', mouth: 'smile', hairStyle: 'bowl', ...w }, ''), noHead = (g) => { g.traverse((o) => { if (o.isGroup && Math.abs(o.position.y - 1.85) < 0.01) o.visible = false; }); return g; };
  for (const k of Object.keys(TOPS)) shot('w-top-' + k, noHead(mk({ top: k })), 0.82, 0.84); for (const k of Object.keys(SHOES)) shot('w-shoes-' + k, noHead(mk({ shoes: k })), 0.22, 0.44, 0.6, 0.35); for (const k of Object.keys(HSTYLES)) shot('w-hairStyle-' + k, mk({ hairStyle: k }), 1.86, 1.12, k === 'pony' || k === 'long' ? 0.75 : 0.4); for (const k of Object.keys(HATS)) shot('w-hat-' + k, mk({ hat: k }), k === 'none' ? 1.86 : 2.12, k === 'none' ? 1.05 : 1.22, 0.4); for (const k of Object.keys(GLASSES)) shot('w-glasses-' + k, mk({ glasses: k }), 1.84, 0.82, 0.3); for (const k of Object.keys(EYES)) shot('w-eyes-' + k, mk({ eyes: k }), 1.84, 0.55, 0.05); for (const k of Object.keys(MOUTHS)) shot('w-mouth-' + k, mk({ mouth: k }), 1.72, 0.48, 0.05); for (const k of Object.keys(PETS)) if (k !== 'none') shot('w-pet-' + k, petMesh(k), k === 'bunny' ? 0.62 : 0.55, 0.72, 0.6, 0.2);
  r.dispose(); r.forceContextLoss(); return out; }
// 꾸미기 '나' 칸을 종류별로 나누고, 고르는 단추를 그림으로 바꿔요
let meSec = 'look'; const ME_SECS = [['look', '옷'], ['hair', '머리'], ['face', '얼굴'], ['acc', '모자·안경'], ['pet', '펫'], ['set', '코디'], ['mood', '방 분위기'], ['info', '소개']];
const ME_OF = [['[data-oload],#dice', 'set'], ['[data-shirt],[data-top],[data-shoes]', 'look'], ['[data-hair],[data-hstyle]', 'hair'], ['[data-eyes],[data-mouth],[data-size]', 'face'], ['[data-hat],[data-gl],[data-glasses]', 'acc'], ['[data-pet],#petNameIn', 'pet'], ['[data-light],[data-curt],[data-view],[data-weather],[data-snack],[data-sfont]', 'mood']];
const ME_PIC = { top: 'top', shoes: 'shoes', hstyle: 'hairStyle', eyes: 'eyes', mouth: 'mouth', hat: 'hat', glasses: 'glasses', gl: 'glasses', pet: 'pet' };
function meSections(card) { const box = card.querySelector('.drawer .meEdit'); if (!box || !box.querySelector('#bioIn')) return; const groups = []; for (const el of [...box.children]) { if (!groups.length || el.classList.contains('lab') || el.classList.contains('outfitRow') || (el.tagName === 'DIV' && el.firstElementChild && el.firstElementChild.classList.contains('lab'))) groups.push([]); groups[groups.length - 1].push(el); }
  const secs = {}; for (const [k] of ME_SECS) { const d = document.createElement('div'); d.className = 'meSec'; d.hidden = k !== meSec; secs[k] = d; } for (const g of groups) { const hit = ME_OF.find(([q]) => g.some((el) => el.matches(q) || el.querySelector(q))); for (const el of g) secs[hit ? hit[1] : 'info'].append(el); }
  for (const [a, w] of Object.entries(ME_PIC)) for (const b of Object.values(secs).flatMap((d) => [...d.querySelectorAll(`.chipPick [data-${a}]`)])) { const v = b.getAttribute('data-' + a), t = b.textContent; b.parentElement.classList.add('picPick'); b.innerHTML = `${a === 'pet' && v === 'none' ? '<i class="noPic"></i>' : `<i class="sw sw-w-${w}-${v}"></i>`}<span>${esc(t)}</span>`; }
  const nav = document.createElement('div'); nav.className = 'meNav'; nav.setAttribute('role', 'tablist'); nav.innerHTML = ME_SECS.map(([k, t]) => `<button role="tab" data-msec="${k}" aria-selected="${k === meSec}">${t}</button>`).join(''); box.append(nav, ...Object.values(secs)); for (const b of nav.children) b.onclick = () => { meSec = b.dataset.msec; for (const c of nav.children) c.setAttribute('aria-selected', c === b); for (const [k, d] of Object.entries(secs)) d.hidden = k !== meSec; const dr = box.closest('.drawer'); if (dr) dr.scrollTop = 0; nav.scrollTo({ left: Math.max(0, b.offsetLeft - 120), behavior: 'smooth' }); }; const on = nav.querySelector('[aria-selected=true]'); if (on) nav.scrollLeft = Math.max(0, on.offsetLeft - 120); }
function shootThumbs(px = 160) { const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(px, px); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; const sc = new THREE.Scene(); sc.environment = scene.environment; sc.environmentIntensity = scene.environmentIntensity; sc.add(new THREE.HemisphereLight(0xeaf4ff, 0xc9a27a, 1.5)); const l = new THREE.DirectionalLight(0xfff3e0, 2.3); l.position.set(5, 9, 6); sc.add(l); const out = {};
  for (const c of CATALOG) { const g = build(c.type, undefined, { type: c.type }); if (!g) continue; const w = WALL_TYPES.includes(c.type); sc.add(g); g.updateMatrixWorld(true); const b = new THREE.Box3(), t = new THREE.Box3(); g.traverse((o) => { if (o.isMesh && o.visible && !(o.material && o.material.transparent && o.material.opacity < 0.2)) { t.setFromObject(o); b.union(t); } }); const m = b.getCenter(new THREE.Vector3());
    const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), dir = w ? new THREE.Vector3(0.25, 0.12, 1) : new THREE.Vector3(1, 0.78, 1); cam.position.copy(m).add(dir.normalize().multiplyScalar(30)); cam.lookAt(m); cam.updateMatrixWorld(); let e = 0; const v = new THREE.Vector3(); for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); e = Math.max(e, Math.abs(v.x), Math.abs(v.y)); }
    e *= 1.04; cam.left = -e; cam.right = e; cam.top = e; cam.bottom = -e; cam.updateProjectionMatrix(); r.render(sc, cam); out[c.type] = r.domElement.toDataURL('image/png'); sc.remove(g); }
  r.dispose(); r.forceContextLoss(); return out; }
window.__doory = { openDesigns, tryDesign, shareDesign, shootLook, setSize, shellG: () => [G, camSh], tryOn: () => tryOn, maxItems, goSalRoom, salRooms: () => salRooms, loadStays, setStop, stops: () => ({ h: cardH, stop: cardStop, moveOn }), pulse, openDm, enterSalon, shootThumbs, shootWear, shootMini, lift: () => ({ lift, liftWant, m: measureLift(), previewK, view }), receiveSet: (r) => receiveSet(r), dbgSel: () => ({ sel: selected, multi: [...multiSel], on: multiOn, view }), itemScreen: () => { const r = renderer.domElement.getBoundingClientRect(); return itemMeshes.map((g, i) => { if (g.userData.wall || g.userData.hidden) return null; const v = new THREE.Box3().setFromObject(g).getCenter(new THREE.Vector3()); v.project(camera); return { i, x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, type: state.me.items[i] && state.me.items[i].type }; }).filter(Boolean); }, setPrev: (y, z) => { PREV_Y = y; PREV_Z = z; previewK = 0.5; }, serveTea, addBlooms, confetti, steps, visitor: () => visitor, owner: () => owner, pets: () => pets, openShorts, setNight, go, state, store, camera, controls, enterRoom, enterRoomById, openIlchons, select: (i) => { selected = i; renderUI(); }, rebuild };
