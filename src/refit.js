// Day 618: 갈아입히기 — 가구는 그대로 두고 집 모양·벽·바닥·풍경·빛·마법을 한 벌로 바꿔 입혀요. 그림은 모두 지금 내 방으로 찍어요
let C = null, pics = new Map(), run = 0, sx = 0, hide = null, old = null; export const initFit = (c) => { C = c; };
const o = (n, s, wall, floor, hm, hs, lx, mg, wr = 'same', dark = 0) => ({ n, s, wall, floor, dark, w: { hm, hs, lx, mg, wr } });
export const FITS = {
  deep: o('바다 밑 잠수함', '고래가 지나가요', 'wave', 'sand', 'sub', 'ocean', 'water', 'sea'),
  snow: o('눈 내리는 얼음집', '푸른 새벽빛', 'snowy', 'snowf', 'igloo', 'snowy', 'dawn', 'snow'),
  wood: o('나무 위 나비 집', '숲속 햇살', 'leaf', 'grass', 'tree', 'forest', 'forest', 'butter'),
  club: o('오늘 밤 미러볼 클럽', '빛이 빙글빙글', 'midnight', 'checker', 'disco', 'neon', 'disco', '', 'same', 1),
  moon: o('달밤의 한옥', '촛불과 꽃잎', 'changho', 'ondol', 'hanok', 'hanok', 'candle', 'petal', 'same', 1),
  sugar: o('달콤한 케이크집', '분홍 무드등', 'gingham', 'pinktile', 'cake', 'candy', 'pink', 'bubble'),
  orbit: o('둥둥 우주선', '가구가 떠다녀요', 'midnight', 'night', 'ship', 'galaxy', 'neon', 'zero', 'same', 1),
  roofs: o('노을 지는 옥상집', '해 질 녘 창가', 'brick', 'redbrick', 'rooftop', 'sunset', 'gold', ''),
  circus: o('서커스 천막', '풍선과 무대 조명', 'check', 'checker', 'tent', 'park', 'stage', 'balloon', 'same', 1),
  court: o('용이 사는 궁궐', '벚꽃 언덕 위', 'changho', 'herring', 'palace', 'blossom', '', 'dragon'),
  fossil: o('공룡 뼈 탐험대', '공룡 시대로', 'mount', 'grass', 'bones', 'dino', 'forest', ''),
  ships: o('보물 찾는 해적선', '바닷바람', 'panel', 'sand', 'pirate', 'sea', 'gold', 'bubble'),
  sky: o('구름섬', '구름을 밟아요', 'cloud', 'sky', 'cloud', 'cloudy', '', 'balloon'),
  game: o('오락기 속 방', '픽셀 세상', 'star', 'checker', 'arcade', 'pixel', 'neon', '', 'same', 1),
  fairy: o('버섯 마을', '들꽃 벽지', 'flower', 'grass', 'mush', 'farm', 'forest', 'butter'),
  comic: o('만화책 집', '문방구 골목', 'cream', 'wood', 'book', 'alley', '', ''),
};
const CLR = { wallC: '', floorC: '', bg: '', wp: '', fp: '', wq: '', fq: '' };
export const wearFor = (k, w) => ({ ...w, ...CLR, ...FITS[k].w }), isOn = (k, r, w) => r.wall === FITS[k].wall && (w.hm || 'basic') === FITS[k].w.hm && w.hs === FITS[k].w.hs;
// 사람마다 차례가 달라서 이웃끼리 같은 방이 되기 어려워요
let top = ''; export const first = (k) => { top = k; };
const order = (id) => { let h = 11; for (const c of String(id)) h = (h * 33 + c.charCodeAt(0)) >>> 0; const L = Object.keys(FITS), out = []; while (L.length) { h = (h * 1103515245 + 12345) >>> 0; out.push(L.splice((h >>> 8) % L.length, 1)[0]); } return top ? [top, ...out.filter((k) => k !== top)] : out; };
export const row = (r, w) => `<div class="fzW"><div class="fzR" role="group" aria-label="집 갈아입히기">${order(r.id).map((k) => `<button type="button" class="fzC${isOn(k, r, w) ? ' sel' : ''}" data-fz="${k}" aria-pressed="${isOn(k, r, w)}"><span class="fzP" style="background-image:url(&quot;${C.sky(FITS[k].w.hs)}&quot;)"><canvas width="360" height="300"></canvas></span><b>${FITS[k].n}</b><small>${FITS[k].s}</small></button>`).join('')}</div></div>`;
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function shoot(tr) { const me = ++run, sig = C.sig();
  for (;;) { if (me !== run || !tr.isConnected) return; const x0 = tr.scrollLeft - 40, x1 = tr.scrollLeft + tr.clientWidth + 120, flat = tr.scrollWidth <= tr.clientWidth + 4, box = tr.getBoundingClientRect();
    const b = [...tr.querySelectorAll('.fzC:not(.ok)')].find((q) => flat ? q.getBoundingClientRect().top < innerHeight + 200 : q.offsetLeft - tr.offsetLeft < x1 && q.offsetLeft - tr.offsetLeft + q.offsetWidth > x0 && box.width); if (!b) { await wait(260); continue; }
    const k = b.dataset.fz; let c = pics.get(k + sig); if (!c) { await wait(70); if (me !== run || !b.isConnected || C.busy()) { if (me === run) { await wait(300); continue; } return; } c = C.peek(FITS[k]); if (!c) return; if (pics.size > 40) pics.clear(); pics.set(k + sig, c); }
    b.querySelector('canvas').getContext('2d').drawImage(c, 0, 0); b.classList.add('ok'); } }
export const shut = () => { run++; if (old) { old.remove(); old = null; } if (hide) { hide.remove(); hide = null; } };
export function bind(card) { const tr = card.querySelector('.fzR'); if (!tr) return; tr.scrollLeft = sx; tr.onscroll = () => { sx = tr.scrollLeft; }; shoot(tr); for (const b of tr.querySelectorAll('[data-fz]')) b.onclick = () => wear(b.dataset.fz); }
function wear(k) { shut(); const pic = C.before(); C.use(k, FITS[k]); old = pic; const still = C.calm();
  if (!still) { const ln = document.createElement('i'); ln.className = 'fzL'; old.after(ln); setTimeout(() => ln.remove(), 1150); old.classList.add('go'); } else old.classList.add('off');
  const me = old; setTimeout(() => { me.classList.remove('go'); me.classList.add('off'); }, still ? 0 : 1100);
  hide = document.createElement('div'); hide.id = 'fzB'; hide.className = 'topP'; hide.setAttribute('role', 'status'); hide.innerHTML = `<b>${FITS[k].n}</b><button type="button" id="fzH">꾹 누르면 전 모습</button><button type="button" id="fzU">되돌리기</button>`; document.body.appendChild(hide);
  const h = hide.querySelector('#fzH'), on = (v) => (e) => { if (e.cancelable && e.type !== 'keyup') e.preventDefault(); if (e.key && e.key !== ' ' && e.key !== 'Enter') return; me.classList.toggle('see', v); h.textContent = v ? '이게 전 모습' : '꾹 누르면 전 모습'; };
  h.onpointerdown = (e) => { try { h.setPointerCapture(e.pointerId); } catch (x) {} on(true)(e); }; h.onpointerup = h.onpointercancel = on(false); h.onkeydown = on(true); h.onkeyup = on(false); h.onblur = on(false); h.oncontextmenu = (e) => e.preventDefault();
  hide.querySelector('#fzU').onclick = () => { shut(); C.undo(); }; }
