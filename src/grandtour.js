// Day 611: 동네 구경 — '그냥 구경할래요'를 누르면 카메라가 동네를 한 바퀴 돌며 보여 줘요. 누르면 다음 장면, 마음에 들면 바로 그곳에서 놀아요
let C = null, V = null; const D = Math.PI / 180;
export const initGrand = (c) => { C = c; };
// 바라보는 곳 l, 거리 d, 방향 a(0=남쪽에서), 높이 각도 e — [처음, 끝]
const SHOTS = () => [
  { l: [[0, 2.4, -3], [0, 2.6, -4]], d: [66, 40], a: [74, 28], e: [34, 20], t: '여기는 도어리 동네예요', p: '광장은 계절마다 모습이 바뀌어요' },
  { l: [[19.6, 6.4, 16.4], [20.4, 7, 16.4]], d: [44, 33], a: [62, 20], e: [9, 15], t: '관람차를 타면 동네가 다 보여요', p: '옆자리에 친구를 태울 수도 있어요', k: 'wheel', b: '타 보기' },
  ...(C.bell() ? [{ l: [[C.bell()[0], 3.2, C.bell()[1]], [C.bell()[0], 3, C.bell()[1]]], d: [30, 20], a: [50, 12], e: [22, 9], t: '새해 종을 다 같이 울려요', p: '올해 소원을 생각하며 종을 쳐 보세요', k: 'bell', b: '종 치기' }] : []),
  { l: [[7.4, 3.2, -14], [13.6, 3.6, -14]], d: [29, 35], a: [26, -14], e: [12, 17], t: '가게마다 들어갈 수 있어요', p: '마트, 붕어빵집, 오락실, 옷가게가 있어요', k: 'fish', b: '붕어빵 굽기' },
  ...(C.has('ice') ? [{ l: [[-5, 1.4, 16.8], [-5, 1, 16.8]], d: [34, 23], a: [50, 22], e: [32, 18], t: '연못이 얼면 스케이트장이 돼요', p: '가입 없이 바로 탈 수 있어요', k: 'ice', b: '스케이트 타기' }] : []),
  { l: [[-10, 5.4, -14.4], [-1, 2, -3]], d: [25, 74], a: [12, 45], e: [5, 36], t: '집마다 진짜 주인이 살아요', p: '문을 누르면 그 사람 방으로 들어가요', homes: 1, k: 'surf', b: '이웃집 구경' },
];
const MS = 5600; export const grandOn = () => !!V; export const grandH = () => (V && innerWidth < 900 ? V.h : 0);
const HM = [['palace', '단청 궁궐'], ['train', '기차 칸'], ['mush', '버섯집'], ['camera', '필름 카메라'], ['bones', '공룡 뼈'], ['castle', '돌 성'], ['cake', '케이크집']];
export function startGrand() {
  if (V) return; const el = document.createElement('div'); el.id = 'gtV'; el.innerHTML = '<div class="gtF"></div><div class="gtC" role="region" aria-label="동네 구경"></div>'; document.body.appendChild(el); document.body.classList.add('gtOn');
  V = { el, L: SHOTS(), i: -1, t0: 0, h: 190 }; el.addEventListener('click', (e) => { if (!e.target.closest('.gtC')) next(); }); addEventListener('keydown', key); document.addEventListener('visibilitychange', vis); for (const [k] of HM) new Image().src = `poster-u-hm-${k}-1.webp`; if (window.__st) window.__st('3 동네 구경 시작'); show(0);
}
const key = (e) => { if (e.key === 'Escape') endGrand(); else if (e.key === 'ArrowRight' && !e.target.closest('input')) next(); };
const vis = () => { if (V && !document.hidden) V.t0 = performance.now() - Math.min(performance.now() - V.t0, MS * 0.5); };
function next() { if (!V) return; if (V.i + 1 >= V.L.length) return endGrand(1); show(V.i + 1); }
function show(i) {
  V.i = i; const q = V.L[i], c = V.el.querySelector('.gtC'), f = V.el.querySelector('.gtF'), last = i === V.L.length - 1; V.t0 = performance.now(); V.to = !C.calm();
  f.classList.remove('go'); void f.offsetWidth; if (i) f.classList.add('go');
  c.innerHTML = `<div class="gtZ">${V.L.map((_, n) => `<i class="${n < i ? 'did' : n === i ? 'now' : ''}"></i>`).join('')}</div><h1>${q.t}</h1><p>${q.p}</p>${q.homes ? `<div class="gtH" aria-hidden="true">${HM.map(([k, n]) => `<span><i class="hmP hm-${k}"></i>${n}</span>`).join('')}</div>` : ''}<div class="gtA"><button type="button" class="btn" id="gtNo">${last ? '직접 걸어 보기' : '그만 보기'}</button>${last ? '<button type="button" class="btn primary" id="gtMk">내 방 만들기</button>' : q.k ? `<button type="button" class="btn primary" id="gtGo">${q.b}</button>` : '<button type="button" class="btn primary" id="gtNx">다음</button>'}</div>${last ? '<button type="button" class="gtS" id="gtGo">이웃집 구경</button>' : ''}`;
  V.h = c.offsetHeight; C.size(); C.wake(); const g = (id, fn) => { const b = c.querySelector(id); if (b) b.onclick = fn; };
  g('#gtNo', () => endGrand(last)); g('#gtNx', next); g('#gtMk', () => { endGrand(); C.make(); }); g('#gtGo', () => { if (window.__st) window.__st('3 동네 구경에서: ' + q.k); endGrand(); C.play(q.k); });
}
export function endGrand(done) { if (!V) return; V.el.remove(); V = null; document.body.classList.remove('gtOn'); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); if (done && window.__st) window.__st('3 동네 구경 끝까지 봄'); C.ended(); }
// 카메라: 장면마다 천천히 다가가며 돌아요
export function grandView(cam) {
  if (!V) return; const q = V.L[V.i], r = Math.min(1, (performance.now() - V.t0) / MS), last = V.i === V.L.length - 1, k = C.calm() ? 1 : r * r * (3 - 2 * r), m = (a) => a[0] + (a[1] - a[0]) * k, s = innerWidth < 700 ? 1 : 0.72;
  const d = m(q.d) * s, a = m(q.a) * D, e = m(q.e) * D, l = [0, 1, 2].map((n) => q.l[0][n] + (q.l[1][n] - q.l[0][n]) * k); cam.position.set(l[0] + d * Math.sin(a) * Math.cos(e), l[1] + d * Math.sin(e), l[2] + d * Math.cos(a) * Math.cos(e)); cam.lookAt(...l); cam.updateMatrixWorld();
  const b = V.el.querySelector('.gtZ .now'); if (b) b.style.setProperty('--p', r); if (r >= 1 && !last) next();
}
