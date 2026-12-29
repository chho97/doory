// Day 466: 뽑기통 — 캡슐에서 도트 피규어가 나와요. 하루 세 번, 이웃 방 뽑기통에서도 돼요. 모은 것은 _wear.gc(스무 자리 숫자)에 남아 어느 기기에서나 같아요
import { finale, skyShow } from './show.js';
import * as DOT from './dot.js';
let C = null; export const initGacha = (c) => { C = c; }; const $ = (id) => document.getElementById(id), DAYN = 3, sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
const mir = (t) => t.trim().split(/\s+/).map((r) => r + [...r].reverse().join('')).join('');
// [이름, 귀한 정도(클수록 귀함), 그림 왼쪽 반]
const RAW = [
  ['개구리', 1, '........ ..000... .06660.. .0616600 .0601666 06666666 06666666 06366666 06660000 .0666666 ..066666 .0661111 06661111 06661111 07700111 00000000'],
  ['판다', 1, '........ .000.... 0000000. 00011111 .0111111 01111111 01100111 01000111 01001110 01111100 .0311111 .0011111 ..000000 .0000111 .0001111 ..000000'],
  ['꿀벌', 1, '..0..... ...0.... ....0000 ...05555 ..055055 08805055 08805555 08810355 08880555 .0000000 ...05555 ...00000 ...05555 ....0000 .....055 ......00'],
  ['사자', 1, '...00000 ..04b4b4 .04b4b4b 04b55555 0b455555 04550555 0b550555 04555555 0b535550 04555500 0b455550 04b45555 .04b4b4b ..04b4b4 ...00000 ........'],
  ['고래', 1, '.....8.8 .......8 ........ ....0000 ..009999 .0999999 09999999 09909999 09909999 09399990 09991111 .0911111 .0091111 ...00000 ........ ........'],
  ['문어', 1, '........ .....000 ...00222 ..022222 ..022222 .0222222 .0212222 .0202222 .0222222 .0232200 .0222222 02222222 02202202 02202202 03303303 00000000'],
  ['컵케이크', 1, '.......2 ......02 .....022 ....0033 ...03333 ..033133 .0333333 .0313333 03333313 03333333 00000000 .0b4b4b4 .0b4b4b4 ..0b4b4b ..0b4b4b ..000000'],
  ['아이스크림', 1, '.....000 ....0eee ...0eeee ...0e1ee ..0eeeee ..0eeeee .0033333 .0333333 .0333133 ..000000 ..0b4b4b ...0b4b4 ....0b4b .....0b4 ......0b .......0'],
  ['달걀', 1, '........ ........ ....0000 ..001111 .0111111 01111555 01115555 01115055 01115055 01113555 01115550 01111555 .0111111 .0011111 ...00111 .....000'],
  ['수박', 1, '........ ........ .......0 ......02 .....022 ....0220 ....0222 ...02222 ...02022 ..022222 ..022220 .0222222 01111111 07777777 .0000000 ........'],
  ['선인장', 1, '.......3 ......03 .....077 ....0777 .00.0717 07700777 07707777 07777717 .0777777 ..000777 ....0717 ..000777 ..0bbbbb ..0bbbbb ...0bbbb ...00000'],
  ['호박 등', 1, '........ ......07 ......07 ...00000 ..044444 .0444444 04404444 04000444 04444440 04444444 04044404 04000000 .0444444 .0044444 ...00000 ........'],
  ['눈사람', 2, '....0000 ....0000 ..000000 ....0111 ...01101 ...01114 ...01111 ..022222 ..011112 .0111112 .0111110 .0111111 .0111110 .0111111 ..011111 ...00000'],
  ['로봇', 2, '.......2 .......0 ..000000 .0dddddd .0d88888 00d80888 0dd80888 00d88888 .0dddddd ..000000 .0999999 00999955 0d099955 00099999 ..0dd000 ..0000..'],
  ['텔레비전', 2, '..0..... ...0.... ....0... 00000000 0bbbbbbb 0b000000 0b088888 0b080888 0b088888 0b088000 0b088888 0b000000 0bbbb5b2 00000000 ..00.... ........'],
  ['로켓', 2, '.......0 ......02 .....022 .....022 ....0111 ....0111 ....0188 ....0188 ....0111 ...00111 ..022111 .0222111 .0220000 .000.055 .....045 ......04'],
  ['아기 공룡', 3, '.......0 ......05 ...00077 ..066666 .0666666 .0606666 .0606666 .0666666 .0366600 .0666666 ..066666 .0661111 06601111 .0061111 ..066000 ..0000..'],
  ['비행접시', 3, '........ .....000 ....0888 ...08188 ...08866 ...08660 ..008666 .0aaaaaa 0aaaaaaa 0a5aa5aa .0aaaaaa ..000000 ....0555 ...05555 ..055555 ........'],
  ['왕관', 4, '........ .......0 .......5 00....05 050..055 05500555 05555555 05555555 05555552 05855522 05555552 05555555 04444444 00000000 ........ ........'],
  ['다이아몬드', 4, '........ ........ ..000000 .0888811 08881118 00000000 06881888 .0881888 .0088188 ..008818 ...00888 ....0088 .....008 ......00 ........ ........'],
];
export const FIG = RAW.map(([n, r, t]) => ({ n, r, px: mir(t) })), ALL = FIG.length;
const LV = ['', '흔한 것', '가끔 나와요', '귀해요', '아주 귀해요'], ODD = [0, 10, 6, 3, 1.6], BY = new Map(FIG.map((f) => [f.px, f]));
export const figOf = (px) => BY.get(px) || null;
const W = () => C.wear(), cnt = () => { const s = String(W().gc || ''); return FIG.map((_, i) => +s[i] || 0); }, day = () => { const [d, n] = String(W().gd || '').split('|'); return d === C.today() ? +n || 0 : 0; };
export const left = () => (C.me() ? Math.max(0, DAYN - day()) : DAYN), got = () => (C.me() ? cnt().filter(Boolean).length : 0);
function draw1() { let t = FIG.reduce((a, f) => a + ODD[f.r], 0) * Math.random(); for (let i = 0; i < ALL; i++) { t -= ODD[FIG[i].r]; if (t <= 0) return i; } return 0; }
const book = () => { const c = cnt(); return `<p class="gcH"><b>내 피규어</b><span>${got()} / ${ALL}</span></p><div class="gcB">${FIG.map((f, i) => `<button type="button" data-gf="${i}" class="${c[i] ? '' : 'no'}" ${c[i] ? '' : 'disabled'} aria-label="${c[i] ? f.n + ' 보기' : '아직 못 뽑은 피규어'}"><img alt="" src="${DOT.pic(f.px, 4)}"><small>${c[i] ? f.n : '?'}</small>${c[i] > 1 ? `<i>${c[i]}</i>` : ''}</button>`).join('')}</div>`; };
const machine = (k) => `<div class="gcM" id="gcM"><div class="gcG">${[...Array(13)].map((_, i) => `<i style="--x:${[4, 24, 44, 64, 82, 14, 34, 54, 74, 6, 26, 48, 70][i]}%;--y:${i < 5 ? 2 : i < 9 ? 24 : 46}%;--c:${['#ff7d8f', '#ffd35c', '#7cc9f2', '#8fd68a', '#b79bf0'][(i * 7 + 2) % 5]}"></i>`).join('')}</div><div class="gcK"><u></u></div><div class="gcO"></div><em>${k ? `오늘 ${k}번 남았어요` : '오늘은 다 뽑았어요'}</em></div>`;
export function open() { if (!C.me()) return C.join(); const k = left(), r = C.room(), v = r && r.id !== C.me().id && !C.salon(); C.sheet('캡슐 뽑기', `${v ? `${r.name}님 방의 뽑기통이에요. ` : ''}하루 세 번 돌릴 수 있어요. 나온 피규어는 방에 놓으면 움직여요.`, `<div id="gcT">${machine(k)}</div><div class="actions"><button type="button" class="btn primary" id="gcGo" ${k ? '' : 'disabled'}>${k ? '돌리기' : '내일 또 만나요'}</button></div>${book()}`); bind(); }
function bind() { const g = $('gcGo'); if (g) g.onclick = spin; for (const b of document.querySelectorAll('#sheet [data-gf]')) b.onclick = () => put(+b.dataset.gf); }
// ── 두 번 나온 피규어 선물하기: 방명록 쪽지로 가고, 받은 사람이 도감에 넣어요
const GT = '🎁 피규어 선물: '; export const giftOf = (n) => { const x = String((n && n.text) || ''); return x.startsWith(GT) ? FIG.findIndex((f) => f.n === x.slice(GT.length)) : -1; };
const kept = () => String(W().gk || '').split(',').filter(Boolean); export const taken = (n) => kept().includes(String(n.id));
export const giftHtml = (n, mine) => { const i = giftOf(n); if (i < 0) return ''; const f = FIG[i]; return `<span class="gcN"><img alt="" src="${DOT.pic(f.px, 5)}"><b>${f.n}</b>${mine && C.me() && n.by !== C.me().id ? (taken(n) ? '<small>도감에 넣었어요</small>' : `<button type="button" class="btn" data-gct="${C.esc(n.id)}">도감에 넣기</button>`) : ''}</span>`; };
export function take(n) { const i = giftOf(n); if (i < 0 || !C.me() || n.by === C.me().id || taken(n)) return false; const c = cnt(), w = W(), first = !c[i]; c[i] = Math.min(9, c[i] + 1); w.gc = c.join(''); w.gk = [...kept(), String(n.id)].slice(-30).join(','); C.save(); C.sound('coin'); if (first) C.confetti(); C.toast(first ? `새 피규어 ${FIG[i].n}! 도감 ${got()} / ${ALL}` : `${FIG[i].n} 피규어를 받았어요`, { label: '도감 보기', run: open }); return true; }
function put(i) { const c = cnt()[i]; if (c < 2) return place(i); const f = FIG[i], r = C.room(), L = []; if (r && r.id !== C.me().id && !r.sample && !C.salon() && !C.locked(r)) L.push(r); for (const q of C.friends()) if (L.length < 8 && !L.some((x) => x.id === q.id)) L.push(q);
  C.sheet(`${f.n} ${c}개`, '하나는 남기고 이웃에게 선물할 수 있어요.', `<div class="gcR s r${f.r}"><img id="gcI" alt="${f.n}"><b>${f.n}</b></div>${L.length ? `<p class="gcH"><b>누구에게 줄까요?</b></p><div class="gcW">${L.map((q, k) => `<button type="button" data-gw="${k}"><i>${C.face(q.id)}</i><b>${C.esc(q.name)}</b></button>`).join('')}</div>` : '<p class="muted">이웃 방에 놀러 가서 열면 그 이웃에게 줄 수 있어요. 열쇠친구가 생기면 여기에 나와요.</p>'}<div class="actions"><button type="button" class="btn" id="gcBk">도감으로</button><button type="button" class="btn primary" id="gcPl">내 방에 놓기</button></div>`); DOT.live($('gcI'), f.px, DOT.hop(f.px), 12); C.fill(); $('gcBk').onclick = open; $('gcPl').onclick = () => place(i);
  const B = [...document.querySelectorAll('.gcW [data-gw]')]; for (const b of B) b.onclick = async () => { const q = L[+b.dataset.gw]; for (const x of B) x.disabled = true; try { await C.note(q.id, GT + f.n); } catch (e) { for (const x of B) x.disabled = false; return C.toast('선물하지 못했어요. 잠시 뒤 다시 해 주세요'); } const k = cnt(); k[i] = Math.max(1, k[i] - 1); W().gc = k.join(''); C.save(); C.sent(q); C.close(); C.confetti(); C.sound('bells'); C.toast(`${q.name}님에게 ${f.n} 피규어를 선물했어요!`); }; }
function place(i) { const f = FIG[i], ok = C.place(f.px, DOT.hop(f.px)); if (ok) C.close(); }
let busy = false;
async function spin() { if (busy || !left()) return; busy = true; const b = $('gcGo'), m = $('gcM'), i = draw1(), f = FIG[i], w = W(), c = cnt(), first = !c[i]; c[i] = Math.min(9, c[i] + 1); w.gc = c.join(''); w.gd = `${C.today()}|${day() + 1}`; C.save(); // 창을 닫아도 뽑은 것은 남아요
  b.disabled = true; b.textContent = '드르륵…'; C.sound('coin'); const calm = C.still(); if (m) m.classList.add('go'); await sleep(calm ? 200 : 1150); if (m && m.isConnected) m.classList.add('drop'); C.sound('boing'); await sleep(calm ? 200 : 900);
  const t = $('gcT'); busy = false; if (!t || !t.isConnected) return C.toast(`${f.n} 피규어를 뽑았어요!`); const n = got(), k = left(); t.innerHTML = `<div class="gcR r${f.r}"><span class="gcC"><i></i><i></i></span><img id="gcI" alt="${f.n}"><small>${LV[f.r]}</small><b>${f.n}</b><p>${first ? '처음 뽑았어요!' : `벌써 ${c[i]}개째예요`}</p></div>`; DOT.live($('gcI'), f.px, DOT.hop(f.px), 12); C.sound('jackpot'); if (first || f.r > 2) C.confetti();
  const a = b.parentNode; a.innerHTML = `<button type="button" class="btn" id="gcP">방에 놓기</button><button type="button" class="btn primary" id="gcA" ${k ? '' : 'disabled'}>${k ? `한 번 더 (${k}번 남음)` : '내일 또 만나요'}</button>`; $('gcP').onclick = () => place(i); $('gcA').onclick = () => { open(); setTimeout(spin, 250); };
  const h = document.querySelector('.gcH'); if (h) { h.nextElementSibling.remove(); h.outerHTML = book(); for (const q of document.querySelectorAll('#sheet [data-gf]')) q.onclick = () => put(+q.dataset.gf); const e = document.querySelector(`[data-gf="${i}"]`); if (e) e.classList.add('nw'); }
  if (first && (n === 5 || n === 10 || n === ALL)) setTimeout(() => { if (n === ALL) skyShow(6000, 16); finale({ big: n === ALL ? '피규어를 다 모았어요!' : `피규어 ${n}가지!`, sub: n === ALL ? '도어리에 몇 없는 뽑기왕이에요' : `${ALL}가지까지 ${ALL - n}개 남았어요`, tag: '뽑기 도감', n: n === ALL ? 40 : 20 }); }, 1500); }
