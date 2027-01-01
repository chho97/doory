// Day 571: 친구 미니미 골라 주기 — 어울리는 모습과 이유를 골라 링크로 보내면, 친구 화면에서 그 모습으로 바로 변신해요(서버에 아무것도 저장하지 않아요)
let C = null; export const initYou = (c) => { C = c; };
const $ = (id) => document.getElementById(id), T = () => !!window.__toss;
export const YOU = {
  photo: ['푸딩', '이야', '#ffd9e6', ['말랑한데 자꾸 생각나서', '꼭대기 체리까지 완벽해서', '건드리면 출렁거려서']],
  astro: ['우주인', '이야', '#cfdcff', ['생각이 늘 지구 밖에 있어서', '답장이 달에서 오는 것 같아서', '무중력처럼 느긋해서']],
  fish: ['붕어빵', '이야', '#ffe2bd', ['겨울만 되면 생각나서', '꼬리까지 꽉 찬 사람이라서', '겉은 바삭한데 속은 따뜻해서']],
  bunny: ['토끼', '야', '#f3dcf4', ['깜짝깜짝 잘 놀라서', '간식 앞에서 제일 빨라서', '가만히 있어도 귀여워서']],
  mush: ['버섯', '이야', '#ffe98f', ['비 오는 날을 좋아해서', '구석 자리를 좋아해서', '볼수록 정이 가서']],
  sheep: ['아기 양', '이야', '#cdeccb', ['올해의 주인공이라서', '복슬복슬 순해서', '세뱃돈을 받을 얼굴이라서']],
  chef: ['요리사', '야', '#ffe6cf', ['먹는 얘기할 때 눈이 빛나서', '라면을 끝내주게 끓여서', '늘 뭐 먹을지 정해 줘서']],
  fairy: ['요정', '이야', '#d5f0d0', ['필요할 때 꼭 나타나서', '같이 있으면 기분이 좋아져서', '소원을 들어줄 것 같아서']],
  sleepy: ['잠꾸러기', '야', '#cfe5fb', ['약속 시간에 자고 있어서', '눕는 속도가 제일 빨라서', '이불이랑 한 몸이라서']],
  band: ['연주자', '야', '#d3dcf7', ['흥을 못 참아서', '늘 콧노래를 불러서', '노래방에서 마이크를 안 놔서']] };
export const line = (k) => `너는 ${YOU[k][0]}${YOU[k][1]}!`;
// 링크로 받은 것: ?you=fish&n=도리&w=1
export function read() { const y = window.__you; if (!y || !YOU[y.k]) return null; let n = String(y.n || '').replace(/[<>&"'`\\]/g, '').trim().slice(0, 10); if (n && C.bad(n)) n = ''; return { k: y.k, i: y.i || '', n: n || '친구', w: YOU[y.k][3][[0, 1, 2].includes(+y.w) ? +y.w : 0] }; }
// 받은 미니미는 이 기기에 모아 둬요
const box = () => { try { const l = JSON.parse(localStorage.getItem('doory.yous') || '[]'); return Array.isArray(l) ? l.filter((x) => x && YOU[x.k]) : []; } catch (e) { return []; } };
export function keep(y) { const l = box().filter((x) => !(x.k === y.k && x.n === y.n)); l.unshift({ k: y.k, n: String(y.n).slice(0, 10), w: y.w }); try { localStorage.setItem('doory.yous', JSON.stringify(l.slice(0, 12))); } catch (e) { /* 저장이 막혀 있어도 돼요 */ } }
// 방명록 글이 '너는 붕어빵이야!'로 시작하면 어떤 미니미인지
export const keyOf = (t) => Object.keys(YOU).find((k) => String(t || '').startsWith(line(k))) || '';
export const cardHtml = (k, why, from) => `<div class="ypC" style="background:${YOU[k][2]}"><img src="you-${k}.webp" alt="${YOU[k][0]} 미니미" width="480" height="600"><p>${from ? `<small>${C.esc(from)}님이 골라 준 네 미니미</small>` : ''}<b>${line(k)}</b><span>${C.esc(why)}</span></p></div>`;
let cur = { k: '', w: 0 };
export function open(k0, o = {}) {
  cur = { k: YOU[k0] ? k0 : 'fish', w: 0 }; const me = C.me(), n0 = me ? me.name : '';
  C.openSheet(o.to ? `${o.to}님 미니미 골라 주기` : '친구 미니미 골라 주기', o.to ? '카드가 방명록에 붙어요. 방 주인은 바로 입어 볼 수 있어요.' : T() ? '어울리는 모습을 골라 카드로 저장해요.' : '보낸 링크를 누르면 친구가 그 모습으로 변신해요.', `<div id="ypV" aria-live="polite"></div><div class="whR ypR" role="group" aria-label="미니미 고르기">${Object.entries(YOU).map(([k, v]) => `<button type="button" data-yk="${k}"><i class="vbA vb-${k}" aria-hidden="true"></i>${v[0]}</button>`).join('')}</div><span class="lab">왜냐면</span><div class="ypW" id="ypW"></div>${me ? '' : '<label class="lab" for="ypN">내 이름 (안 적어도 돼요)</label><input id="ypN" class="txtIn" maxlength="10" autocomplete="off" placeholder="누가 골라 줬는지 보여요">'}<div class="actions ypA">${o.to ? '<button type="button" class="btn primary" id="ypPut">쪽지에 붙이기</button>' : `${T() ? '' : '<button type="button" class="btn primary" id="ypGo">친구에게 보내기</button>'}<button type="button" class="btn" id="ypSv">그림으로 저장</button>`}</div>${!o.to && box().length ? `<span class="lab">내가 받은 미니미</span><div class="whR ypR" role="group" aria-label="내가 받은 미니미">${box().map((x, i) => `<button type="button" data-yb="${i}"><i class="vbA vb-${x.k}" aria-hidden="true"></i>${C.esc(x.n)}</button>`).join('')}</div>` : ''}`);
  const draw = () => { $('ypV').innerHTML = cardHtml(cur.k, YOU[cur.k][3][cur.w]); $('ypW').innerHTML = YOU[cur.k][3].map((t, i) => `<button type="button" data-yw="${i}" class="${i === cur.w ? 'on' : ''}" aria-pressed="${i === cur.w}">${t}</button>`).join(''); for (const b of document.querySelectorAll('[data-yk]')) { b.classList.toggle('on', b.dataset.yk === cur.k); b.setAttribute('aria-pressed', b.dataset.yk === cur.k); } for (const b of $('ypW').querySelectorAll('button')) b.onclick = () => { cur.w = +b.dataset.yw; draw(); }; };
  for (const b of document.querySelectorAll('[data-yk]')) b.onclick = () => { cur = { k: b.dataset.yk, w: 0 }; draw(); };
  draw(); { const o = document.querySelector(`[data-yk="${cur.k}"]`); if (o) o.parentElement.scrollLeft = Math.max(0, o.offsetLeft - o.parentElement.offsetLeft - 110); }
  const name = () => { const v = (n0 || ($('ypN') ? $('ypN').value : '')).trim().slice(0, 10); return v && !C.bad(v) ? v : ''; };
  if ($('ypGo')) $('ypGo').onclick = async () => { const n = name(), url = `${new URL(`you-${cur.k}.html`, location.origin + location.pathname).href}?${n ? `n=${encodeURIComponent(n)}&` : ''}w=${cur.w}${me && C.uid() ? `&inv=${encodeURIComponent(C.uid())}` : ''}`, text = `${line(cur.k)} ${YOU[cur.k][3][cur.w]}. 눌러서 변신해 봐`; if (window.__st) window.__st('5 친구 골라 주기 보냄: ' + cur.k);
    try { if (navigator.share) { await navigator.share({ title: line(cur.k), text, url }); return; } await navigator.clipboard.writeText(`${text} ${url}`); C.toast('링크를 복사했어요. 친구에게 붙여 넣어 주세요'); } catch (e) { if (!(e && e.name === 'AbortError')) C.toast('링크를 복사하지 못했어요. 한 번 더 눌러 주세요'); } };
  if ($('ypSv')) $('ypSv').onclick = () => save(name());
  if ($('ypPut')) $('ypPut').onclick = async () => { const b = $('ypPut'); b.disabled = true; try { const c = await paint(name()), f = await new Promise((q) => c.toBlob(q, 'image/jpeg', 0.88)); o.put(f, `${line(cur.k)} ${YOU[cur.k][3][cur.w]}`); } catch (e) { b.disabled = false; C.toast('카드를 만들지 못했어요. 한 번 더 눌러 주세요'); } };
  for (const b of document.querySelectorAll('[data-yb]')) b.onclick = () => show(box()[+b.dataset.yb]);
}
async function paint(n) { await document.fonts.load('400 90px Jua', '너는'); const im = new Image(); im.src = `you-${cur.k}.webp`; await im.decode(); const v = YOU[cur.k], c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d'); g.fillStyle = v[2]; g.fillRect(0, 0, 1080, 1350); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(0, 1130, 1080, 220);
  g.drawImage(im, 190, 310, 700, 875); g.fillStyle = '#26213a'; g.textAlign = 'center'; g.font = '400 46px Jua, sans-serif'; g.fillText(n ? `${n}님이 골라 준 네 미니미` : '친구가 골라 준 네 미니미', 540, 120); g.font = `400 ${v[0].length > 3 ? 108 : 124}px Jua, sans-serif`; g.fillText(line(cur.k), 540, 252); g.font = '400 50px Jua, sans-serif'; g.fillText(v[3][cur.w], 540, 1258); g.font = '700 34px Fredoka, Jua, sans-serif'; g.fillStyle = '#2a66cc'; g.fillText('doory', 540, 1316); return c; }
async function save(n) { try { const v = YOU[cur.k], c = await paint(n), b = await new Promise((f) => c.toBlob(f, 'image/png')); const f = new File([b], `doory_${v[0].replace(' ', '')}.png`, { type: 'image/png' }); if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) { try { await navigator.share({ files: [f] }); } catch (e) { /* 닫으면 그만 */ } return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); C.toast('그림을 저장했어요'); } catch (e) { C.toast('그림을 만들지 못했어요. 잠시 뒤 다시 해 주세요'); } }
// 받은 카드 보기: 방이 있으면 바로 입어 볼 수 있어요
function show(y) { if (!y) return; C.openSheet('친구가 골라 준 내 미니미', '', `${cardHtml(y.k, y.w, y.n)}<div class="actions">${C.me() ? '<button type="button" class="btn primary" id="ypWr">이 모습 입어 보기</button>' : ''}<button type="button" class="btn" id="ypBk">나도 골라 주기</button></div>`); $('ypBk').onclick = () => open('photo'); if ($('ypWr')) $('ypWr').onclick = () => C.wear(y.k); }
export function got() { const y = read(); if (!y) return; window.__you = null; keep(y); show(y); }
