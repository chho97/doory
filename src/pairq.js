// Day 389: 얼마나 통할까 — 열 개 고른 답을 프로필에 걸어 두면 이웃이 자기 답과 맞춰 봐요. 질문(pairs.json)과 이 휴대폰에 남는 칸(doory.pair)은 pair.html과 같이 써요
import PQ from './pairs.json';
let C = null; export const initPair = (c) => { C = c; };
const ok = (v) => Number.isInteger(v) && v >= 1024 && v < 2048, KEY = (s) => 'doory.pair' + (s || '');
export const cleanM = (m) => PQ.map((_, i) => (Array.isArray(m) && ok(m[i]) ? m[i] : 0));
const hung = (r) => cleanM(r && r.pro && r.pro.m), loc = (s) => { try { const v = parseInt(localStorage.getItem(KEY(s)), 10); return ok(v) ? v : 0; } catch (e) { return 0; } };
const mine = (s) => loc(s) || hung(C.me())[s];
// 링크(pair.html)에서 골라 둔 답이 있는데 아직 프로필에 안 걸었으면 그 묶음 번호
export const pairPending = () => (C.me() && !hung(C.me()).some(Boolean) ? PQ.map((_, i) => i).find((i) => loc(i)) : undefined);
export const pairHang = (s) => hang(s, loc(s));
export const hasPair = (r) => hung(r).some(Boolean);
const same = (a, b) => { let n = 0; for (let i = 0; i < 10; i++) if ((a >> i & 1) === (b >> i & 1)) n++; return n; };
const word = (n) => (n === 10 ? '혹시 쌍둥이 아니에요?' : n > 7 ? '척하면 척이네요!' : n > 5 ? '꽤 잘 통하는 사이예요' : n > 3 ? '반쯤 통했어요' : n > 1 ? '서로 달라서 재미있는 사이예요' : '정반대예요! 할 얘기가 많겠어요');
const $ = (id) => document.getElementById(id), esc = (t) => C.esc(t);
// 이웃 방 카드 위 막대 (Day 427)
export const pairBar = (r) => { const H = hung(r); if (!r || r.sample || !H.some(Boolean) || (C.me() && C.me().id === r.id)) return ''; const s = H.findIndex((v, i) => v && mine(i));
  return `<button type="button" class="joinBar jbT jbP" id="sPq"><span>${s >= 0 ? `나와 10개 중 ${same(H[s], mine(s))}개 통해요` : `${esc(r.name)}님과 얼마나 통할까요?`}</span><b>${s >= 0 ? '무엇이 같은지 보기' : '맞춰 보기'}</b></button>`; };
// 프로필 한 칸
export const pairCard = (r) => { const H = hung(r), me = C.me() && C.me().id === r.id, s = H.findIndex((v, i) => v && mine(i)); if (r.sample || (!me && !H.some(Boolean))) return '';
  const t = me ? ['이웃과 얼마나 통할까?', H.some(Boolean) ? '내 답을 걸어 뒀어요. 이웃이 오면 맞춰 볼 수 있어요' : '열 개만 골라 걸어 두면 이웃이 맞춰 봐요'] : s >= 0 ? [`나와 10개 중 ${same(H[s], mine(s))}개 통해요`, '무엇이 같은지 보기'] : ['나와 얼마나 통할까?', '열 개만 고르면 바로 나와요'];
  return `<button type="button" class="pqC" id="pfPq"><i aria-hidden="true" class="pqI"><span class="sw sw-cocoa"></span></i><span><b>${t[0]}</b><small>${t[1]}</small></span></button>`; };
export function openPair(r) {
  const me = C.me(), own = !r || (me && r.id === me.id), H = own ? null : hung(r), L = PQ.map((_, i) => i).filter((i) => own || H[i]);
  if (!own && L.length === 1) return mine(L[0]) ? result(r, L[0]) : quiz(r, L[0]); menu(r, own, H, L); }
function menu(r, own, H, L) {
  const M = hung(C.me()); C.openSheet('얼마나 통할까', own ? '고른 답을 프로필에 걸어 두면 이웃이 자기 답과 맞춰 볼 수 있어요.' : `${r.name}님이 고른 답이에요. 나와 몇 개나 통할까요?`,
    `<div class="pqL">${L.map((s) => `<div class="pqR"><i class="pqD" aria-hidden="true" style="background:${['#f2b705', '#ef6f4d', '#3aa675', '#e8558f', '#5b6ee1', '#22a3b8', '#8a63d2', '#c2783c', '#4d8f2f', '#d14a4a'][s]}"></i><span><b>${PQ[s][0]}</b><small>${own ? (M[s] ? '프로필에 걸려 있어요' : mine(s) ? '골라 뒀어요. 아직 나만 봐요' : '아직 안 골랐어요') : mine(s) ? `10개 중 ${same(H[s], mine(s))}개 통해요` : '아직 안 골랐어요'}</small></span>${own && mine(s) ? `<button type="button" class="btn" data-ph="${s}">${M[s] ? '내리기' : '걸기'}</button>` : ''}<button type="button" class="btn ${mine(s) ? '' : 'primary'}" data-pq="${s}">${own ? (mine(s) ? '다시' : '고르기') : mine(s) ? '보기' : '고르기'}</button></div>`).join('')}</div>`);
  for (const b of document.querySelectorAll('[data-pq]')) b.onclick = () => { const s = +b.dataset.pq; if (!own && mine(s)) result(r, s); else quiz(own ? null : r, s); };
  for (const b of document.querySelectorAll('[data-ph]')) b.onclick = async () => { b.disabled = true; const s = +b.dataset.ph, on = !hung(C.me())[s]; if (await hang(s, on ? mine(s) : 0)) { C.toast(on ? '프로필에 걸었어요' : '프로필에서 내렸어요'); openPair(null); } else b.disabled = false; }; }
async function hang(s, v) { const m = hung(C.me()); m[s] = v; try { await C.save(m); return true; } catch (e) { C.toast('저장하지 못했어요. 잠시 뒤 다시 해 주세요'); return false; } }
function quiz(r, s) {
  const a = []; let busy = false; C.openSheet('얼마나 통할까', '', `<div class="pqB" role="progressbar" aria-valuemin="0" aria-valuemax="10" aria-label="고른 개수" id="pqB">${'<i></i>'.repeat(10)}</div><p class="pqN" id="pqN" aria-live="polite"></p><div class="pqQ" id="pqQ"><button type="button"><em aria-hidden="true">A</em><span></span></button><div class="pqV" aria-hidden="true">VS</div><button type="button"><em aria-hidden="true">B</em><span></span></button></div><button type="button" class="linkBtn" id="pqK">하나 뒤로</button>`);
  const B = $('pqQ').querySelectorAll('button'), draw = () => { const k = a.length; $('pqB').setAttribute('aria-valuenow', k); [...$('pqB').children].forEach((d, i) => { d.className = i < k ? 'on' : i === k ? 'nw' : ''; }); $('pqN').textContent = `${PQ[s][0]} · ${k + 1}번째, ${10 - k}개 남았어요`; B.forEach((b, i) => { b.lastChild.textContent = PQ[s][2][k][i]; b.className = ''; }); const qe = $('pqQ'); qe.classList.remove('in'); void qe.offsetWidth; qe.classList.add('in'); $('pqK').style.visibility = k ? '' : 'hidden'; };
  B.forEach((b, i) => { b.onclick = () => { if (busy) return; busy = true; b.className = 'y'; B[1 - i].className = 'n'; setTimeout(async () => { if (!document.contains(b)) return; busy = false; a.push(i); if (a.length < 10) return draw(); const v = 1024 + a.reduce((m, x, n) => m | x << n, 0); try { localStorage.setItem(KEY(s), v); } catch (e) {}
    if (hung(C.me())[s] && hung(C.me())[s] !== v) await hang(s, v); if (r) result(r, s, true); else after(s, v); }, 180); }; });
  $('pqK').onclick = () => { if (!busy && a.length) { a.pop(); draw(); } }; draw(); }
// 다른 사람들이 고른 숫자(가벼운 페이지와 같은 칸 doory.pairT<s>: 한 기기에서 묶음마다 한 번만 더해요)
async function tally(s, v, el) { if (!C.tally) return; let add = false; try { add = !window.__noTally && !localStorage.getItem('doory.pairT' + (s || '')); if (add) localStorage.setItem('doory.pairT' + (s || ''), '1'); } catch (e) { add = false; }
  let d = null; try { d = await C.tally(s, add ? v : 0); } catch (e) { return; } if (!document.contains(el) || !Array.isArray(d) || d.length !== 10) return; const tot = d[0][0] + d[0][1];
  if (tot < 3) { el.innerHTML = `<p class="pqN">${tot < 2 ? '이 질문을 처음으로 고르셨어요!' : `아직 ${tot}명만 골랐어요`}</p>`; return; } let maj = 0;
  el.innerHTML = `<p class="pqN">${tot}명 중에 나와 같은 걸 고른 사람</p><ul class="pqT">${PQ[s][2].map((q, i) => { const x = (v >> i) & 1, t = d[i][0] + d[i][1], pc = t ? Math.round(d[i][x] / t * 100) : 0; if (pc >= 50) maj++; return `<li><span>${q[x]}</span><i><u style="width:${pc}%"></u></i><b>${pc}%</b></li>`; }).join('')}</ul><p class="pqW">${maj > 7 ? '대세를 잘 따르는 편이에요' : maj > 3 ? '남들과 반반 통하는 편이에요' : '나만의 길을 가는 편이에요'}</p>`; }
function after(s, v) { const M = hung(C.me()); C.openSheet('다 골랐어요!', M[s] ? '프로필에 걸어 둔 답도 새로 바꿨어요.' : '프로필에 걸어 두면 놀러 온 이웃이 나와 몇 개나 통하는지 볼 수 있어요.', `<div class="actions">${M[s] ? '' : '<button type="button" class="btn primary" id="pqH">내 프로필에 걸기</button>'}<button type="button" class="btn" id="pqM">다른 질문 보기</button></div>${window.__toss ? '' : '<div class="actions"><button type="button" class="btn" id="pqS">친구에게 링크로 보내기</button></div>'}<div id="pqTl" aria-live="polite"></div>`); tally(s, v, $('pqTl'));
  if ($('pqH')) $('pqH').onclick = async () => { $('pqH').disabled = true; if (await hang(s, v)) { C.toast('프로필에 걸었어요'); openPair(null); } else if ($('pqH')) $('pqH').disabled = false; }; $('pqM').onclick = () => openPair(null);
  if ($('pqS')) $('pqS').onclick = () => C.share('우리 얼마나 통할까요? 저는 다 골랐어요. 열 개만 골라 봐요!', `https://chho97.github.io/doory/pair.html?v=${v}${s ? '&s=' + s : ''}`, '도어리 얼마나 통할까'); }
function result(r, s, fresh) {
  const a = mine(s), b = hung(r)[s], n = same(a, b), me = C.me(), more = PQ.map((_, i) => i).filter((i) => i !== s && hung(r)[i]);
  C.openSheet(`10개 중 ${n}개 통했어요`, word(n), `<ul class="pqU"><li class="h"><span class="me">나</span><span class="fr">${esc(r.name)}</span></li>${PQ[s][2].map((q, i) => { const x = a >> i & 1, y = b >> i & 1; return x === y ? `<li class="s"><span><i class="pqK" aria-hidden="true"></i>둘 다 ${q[x]}</span></li>` : `<li><span class="me">${q[x]}</span><span class="fr">${q[y]}</span></li>`; }).join('')}</ul><div class="actions">${me && C.book ? '<button type="button" class="btn primary" id="pqG">방명록에 남기기</button>' : ''}${!me && C.make ? '<button type="button" class="btn primary" id="pqMk">나도 방 만들기</button>' : ''}<button type="button" class="btn" id="pqA">다시 고르기</button></div>${more.length ? '<div class="actions"><button type="button" class="btn" id="pqO">다른 질문도 맞춰 보기</button></div>' : ''}${me && !hung(me)[s] ? '<button type="button" class="yuFar" id="pqW"><b>내 답도 프로필에 걸기</b><small>놀러 온 이웃이 나와 맞춰 볼 수 있어요</small></button>' : ''}`);
  if (fresh && C.fin) C.fin({ big: `${n} / 10`, sub: word(n), tag: `${esc(r.name)}님과 나`, n: n * 2, pic: n > 5 ? '<svg viewBox="0 0 24 22"><path fill="#ff6b9a" d="M12 21C4 15 1 11 1 6.500 1 3 3.500 1 6.500 1 9 1 11 2.500 12 4.500 13 2.500 15 1 17.500 1 20.500 1 23 3 23 6.500 23 11 20 15 12 21z"/></svg>' : '' }); if (fresh && n > 5) C.win(); if ($('pqMk')) $('pqMk').onclick = () => C.make(r); if ($('pqG')) $('pqG').onclick = () => C.book(r, `우리 10개 중 ${n}개 통했어요! 또 놀러 올게요`); $('pqA').onclick = () => quiz(r, s); if ($('pqO')) $('pqO').onclick = () => menu(r, false, hung(r), PQ.map((_, i) => i).filter((i) => hung(r)[i]));
  if ($('pqW')) $('pqW').onclick = async () => { $('pqW').disabled = true; if (await hang(s, a)) { C.toast('프로필에 걸었어요'); $('pqW')?.remove(); } else if ($('pqW')) $('pqW').disabled = false; }; }
