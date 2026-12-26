// Day 192: 회원가입 · 로그인 · 비밀번호 · 복구 코드
let C = null; const $ = (id) => document.getElementById(id);
export const initAccount = (ctx) => { C = ctx; };
const MSG = { taken: '이미 쓰는 아이디예요', reserved: '쓸 수 없는 아이디예요', id_form: '아이디는 영어 소문자·숫자·밑줄 4~20자로 적어 주세요', pw_len: '비밀번호는 8자 이상으로 적어 주세요', pw_weak: '너무 쉬운 비밀번호예요. 아이디나 이어진 숫자는 피해 주세요', agree: '나이와 약관을 확인해 주세요', already: '이미 가입한 방이에요', cur: '지금 비밀번호가 달라요', id_need: '아이디를 적어 주세요', no_match: '아이디나 복구 코드가 맞지 않아요', wrong: '아이디나 비밀번호가 맞지 않아요', busy: '너무 여러 번 시도했어요. 잠시 뒤 다시 해 주세요', login: '다시 로그인해 주세요', not_member: '먼저 회원가입을 해 주세요' };
const say = (e) => MSG[(e && e.code) || ''] || '연결이 불안정해요. 잠시 뒤 다시 해 주세요';
const err = (t) => { const e = $('acErr'); if (e) e.textContent = t || ''; };
const pwField = (id, label, auto, hint = '') => `<label class="lab" for="${id}">${label}</label><div class="pwBox"><input id="${id}" type="password" autocomplete="${auto}" maxlength="64" autocapitalize="off" spellcheck="false" required><button type="button" data-eye="${id}" aria-pressed="false">보기</button></div>${hint ? `<small class="acHint">${hint}</small>` : ''}`;
const idField = (v = '', hint = '') => `<label class="lab" for="acId">아이디</label><input id="acId" name="username" autocomplete="username" maxlength="20" autocapitalize="off" autocorrect="off" spellcheck="false" inputmode="email" value="${C.esc(v)}" required><small class="acHint" id="acIdH" aria-live="polite">${hint}</small>`;
function open(title, body, html, onSubmit) {
  C.openSheet(title, body, `<form id="acF" class="acForm" novalidate>${html}</form>`);
  for (const b of document.querySelectorAll('[data-eye]')) b.onclick = () => { const i = $(b.dataset.eye), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.textContent = on ? '숨기기' : '보기'; b.setAttribute('aria-pressed', on); };
  if ($('acF')) $('acF').addEventListener('change', (e) => { if (e.target.type === 'checkbox') err(''); });
  if (onSubmit) $('acF').onsubmit = async (e) => { e.preventDefault(); const b = $('acF').querySelector('[type=submit]'), t = b.textContent; if (b.disabled) return; err(''); b.disabled = true; b.textContent = '잠시만요…'; try { await onSubmit(); } catch (x) { err(say(x)); } if (b.isConnected) { b.disabled = false; b.textContent = t; } };
}
const ttl = (n) => (/방$/.test(n) ? n : n + '의 방');
const val = (id) => $(id).value.trim().toLowerCase();
const needId = (v) => { if (!/^[a-z0-9_]{4,20}$/.test(v)) throw { code: 'id_form' }; return v; };
const needPw = (v) => { if (v.length < 8) throw { code: 'pw_len' }; return v; };

// 가입: 지금 방을 그대로 내 계정으로
export function openJoin(o = {}) {
  const me = C.state.me; if (!me && C.store.info().member) { C.makeRoom(); return; } // 방이 없어도 아이디부터 만들 수 있어요
  open(o.first ? '방이 생겼어요! 아이디도 만들까요?' : '회원가입', o.first ? '아이디를 만들어 두면 휴대폰을 바꾸거나 다른 컴퓨터에서도 이 방을 열 수 있어요.' : o.why || (!me ? '아이디를 만들고 바로 내 방을 꾸며요. 이메일과 전화번호는 받지 않아요.' : '') || `지금 '${me ? ttl(me.name) : ''}'이 그대로 내 계정이 돼요.${C.ios() ? ' 아이폰은 오래 안 들어온 사이트의 저장 내용을 지울 수 있어서, 가입해 두는 게 안전해요.' : ''}`, `${idField('', '영어 소문자·숫자·밑줄 4~20자')}<div class="idSug" id="acSug"><button type="button" class="linkBtn" id="acMk">아이디 추천받기</button></div>${pwField('acPw', '비밀번호', 'new-password', '8자 이상')}
    <label class="acChk"><input type="checkbox" id="acAge"><span>만 14세 이상이에요</span></label><label class="acChk"><input type="checkbox" id="acOk"><span><a href="terms.html" target="_blank" rel="noopener">이용약관</a>과 <a href="privacy.html" target="_blank" rel="noopener">개인정보처리방침</a>에 동의해요</span></label>
    <p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">가입하기</button></div><div class="acMore">${o.first || o.skip ? '<button type="button" class="linkBtn" id="acLater">나중에 할게요</button>' : '<button type="button" class="linkBtn" id="acIn">이미 아이디가 있어요</button>'}</div>`,
  async () => { const id = needId(val('acId')), pw = needPw($('acPw').value); if (!$('acAge').checked || !$('acOk').checked) throw { code: 'agree' }; if (!me) await C.ensure(); const code = await C.store.join(id, pw); C.joined(id); showCode(code, true, me ? o.then : () => C.makeRoom()); });
  let t = 0; $('acId').oninput = () => { clearTimeout(t); const v = val('acId'), h = $('acIdH'); h.className = 'acHint'; h.textContent = '영어 소문자·숫자·밑줄 4~20자'; if (!/^[a-z0-9_]{4,20}$/.test(v)) return; t = setTimeout(async () => { try { const ok = await C.store.idFree(v); if (h.isConnected && val('acId') === v) { h.textContent = ok ? '쓸 수 있는 아이디예요' : '이미 쓰거나 쓸 수 없는 아이디예요'; h.className = 'acHint ' + (ok ? 'ok' : 'no'); } } catch (e) {} }, 500); };
  $('acMk').onclick = async () => { const b = $('acMk'); b.disabled = true; b.textContent = '찾는 중…'; const W = ['haru', 'mango', 'pado', 'gureum', 'byeol', 'noeul', 'dalbit', 'boksil', 'solbaram', 'ondol', 'sarang', 'kong'], L = new Set(); while (L.size < 4) L.add(W[Math.floor(Math.random() * W.length)] + (100 + Math.floor(Math.random() * 9900)));
    const ok = (await Promise.all([...L].map((v) => C.store.idFree(v).then((f) => (f ? v : ''), () => '')))).filter(Boolean).slice(0, 3); if (!b.isConnected) return; b.disabled = false; b.textContent = ok.length ? '다른 아이디 추천' : '다시 추천받기'; for (const x of $('acSug').querySelectorAll('[data-sg]')) x.remove(); for (const v of ok) { const x = document.createElement('button'); x.type = 'button'; x.dataset.sg = v; x.textContent = v; x.onclick = () => { $('acId').value = v; $('acId').oninput(); $('acPw').focus(); }; $('acSug').insertBefore(x, b); } };
  if ($('acLater')) $('acLater').onclick = () => { C.closeSheet(); if (o.then) o.then(); }; if ($('acIn')) $('acIn').onclick = () => openLogin();
}
// 복구 코드는 이때 한 번만 보여 줘요
function showCode(code, fresh, then) { let fin = false;
  const go = () => { fin = true; if (then === 'reload') C.reload(); else { C.closeSheet(); if (then) then(); } };
  open(fresh ? '가입했어요! 복구 코드를 보관해 주세요' : '새 복구 코드예요', '비밀번호를 잊으면 이 코드로만 되찾을 수 있어요. 지금만 보이니 꼭 남겨 두세요.', `<output class="acCode" aria-label="복구 코드">${C.esc(code)}</output><div class="actions"><button type="button" class="btn" id="acCopy">복사</button><button type="button" class="btn" id="acSave">사진으로 저장</button></div><label class="acChk"><input type="checkbox" id="acKept"><span>안전한 곳에 남겨 두었어요</span></label><p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">완료</button></div>`,
  async () => { if (!$('acKept').checked) { err('복구 코드를 남겨 둔 뒤 체크해 주세요'); return; } go(); });
  // ✕로 닫아도 다음으로 넘어가요(닫힌 채 첫 화면에 남지 않게)
  const w = setInterval(() => { if (fin) return clearInterval(w); if ($('acKept') && $('sheet').classList.contains('open')) return; clearInterval(w); go(); C.toast('복구 코드는 내 계정에서 새로 받을 수 있어요'); }, 700);
  $('acCopy').onclick = async () => { try { await navigator.clipboard.writeText(code); C.toast('복사했어요. 메모장에 붙여 넣어 두세요'); } catch (e) { C.toast('코드를 길게 눌러 복사해 주세요'); } };
  $('acSave').onclick = async () => { const c = document.createElement('canvas'); c.width = 1080; c.height = 720; const g = c.getContext('2d'); g.fillStyle = '#e6f2fe'; g.fillRect(0, 0, 1080, 720); g.fillStyle = '#2a66cc'; g.font = '700 76px Fredoka, sans-serif'; g.fillText('doory', 80, 140); g.fillStyle = '#26213a'; g.font = '400 52px Jua, sans-serif'; g.fillText('내 방 복구 코드', 80, 260); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(80, 310, 920, 170, 28); g.fill(); g.fillStyle = '#26213a'; g.font = '700 70px ui-monospace, Menlo, Consolas, monospace'; g.textAlign = 'center'; g.fillText(code, 540, 420, 860); g.textAlign = 'left'; g.font = '400 36px Jua, sans-serif'; g.fillStyle = '#5f5975'; g.fillText(`아이디 ${C.handle() || ''} · 다른 사람에게 보여 주지 마세요`, 80, 580);
    const b = await new Promise((r) => c.toBlob(r, 'image/png')), f = new File([b], 'doory_code.png', { type: 'image/png' }); try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch (e) { if (e && e.name === 'AbortError') return; } const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'doory_code.png'; a.click(); };
}
export function openLogin(force) {
  const me = C.state.me;
  if (me && !C.handle() && !force) { C.openSheet('지금 방은 어떻게 할까요?', `이 기기의 '${ttl(me.name)}'은 아직 가입하지 않았어요. 다른 아이디로 로그인하면 이 방은 다시 열 수 없어요.`, '<div class="actions col"><button class="btn primary" id="acKeep">이 방으로 회원가입</button><button class="btn" id="acGo">이 방은 두고 로그인</button></div>'); $('acKeep').onclick = () => openJoin(); $('acGo').onclick = () => openLogin(true); return; }
  open('로그인', '아이디로 내 방을 열어요.', `${idField()}${pwField('acPw', '비밀번호', 'current-password')}<p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">로그인</button></div><div class="acMore"><button type="button" class="linkBtn" id="acLost">비밀번호를 잊었어요</button><button type="button" class="linkBtn" id="acNew">회원가입</button></div>${C.state.me ? '' : '<div class="acFirst"><p><b>처음 오셨나요?</b>가입하지 않아도 이름만 적고 방을 만들 수 있어요.</p><button type="button" class="btn" id="acRoom">내 방 만들기</button></div>'}`,
    async () => { const id = val('acId'), pw = $('acPw').value; if (!id || !pw) throw { code: 'wrong' }; await C.store.login(id, pw); C.reload(); });
  $('acLost').onclick = openRecover; $('acNew').onclick = () => openJoin(); if ($('acRoom')) $('acRoom').onclick = () => { C.closeSheet(); C.makeRoom(); };
}
export function openRecover() {
  open('비밀번호 되찾기', '가입할 때 받은 복구 코드로 새 비밀번호를 정해요.', `${idField()}<label class="lab" for="acCode">복구 코드</label><input id="acCode" autocomplete="off" maxlength="24" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKMN-PQRS" required>${pwField('acPw', '새 비밀번호', 'new-password', '8자 이상')}<p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">새 비밀번호로 바꾸기</button></div><div class="acMore"><button type="button" class="linkBtn" id="acIn">로그인으로 돌아가기</button></div>`,
    async () => { const id = val('acId'), raw = $('acCode').value.toUpperCase().replace(/[^A-Z0-9]/g, ''), code = (raw.match(/.{1,4}/g) || []).join('-'); if (!id) throw { code: 'id_need' }; if (raw.length !== 16) { err(`복구 코드는 16자예요. 지금은 ${raw.length}자예요`); return; } const nc = await C.store.recover(id, code, needPw($('acPw').value)); showCode(nc, false, 'reload'); });
  $('acIn').onclick = () => openLogin(true);
}
export function openAccount() {
  const h = C.handle(); if (!h) return openJoin();
  C.openSheet('내 계정', `아이디 ${h}`, `<div class="acList"><button id="acP">비밀번호 바꾸기</button><button id="acC">복구 코드 새로 받기</button><button id="acO">로그아웃</button><button id="acA">모든 기기에서 로그아웃</button></div>`);
  $('acP').onclick = () => open('비밀번호 바꾸기', '바꾸면 다른 기기에서는 로그아웃돼요.', `<input type="text" autocomplete="username" value="${C.esc(h)}" hidden>${pwField('acCur', '지금 비밀번호', 'current-password')}${pwField('acPw', '새 비밀번호', 'new-password', '8자 이상')}<p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">바꾸기</button></div>`, async () => { await C.store.changePw(h, $('acCur').value, needPw($('acPw').value)); C.closeSheet(); C.toast('비밀번호를 바꿨어요'); });
  $('acC').onclick = () => open('복구 코드 새로 받기', '새로 받으면 예전 코드는 못 써요.', `${pwField('acCur', '지금 비밀번호', 'current-password')}<p class="err" id="acErr" role="alert"></p><div class="actions"><button class="btn primary" type="submit">새 코드 받기</button></div>`, async () => { showCode(await C.store.newCode($('acCur').value), false); });
  const out = (all) => { C.openSheet(all ? '모든 기기에서 로그아웃할까요?' : '로그아웃할까요?', '아이디와 비밀번호로 언제든 다시 들어올 수 있어요.', '<div class="actions"><button class="btn primary" id="acY">로그아웃</button></div>'); $('acY').onclick = async () => { $('acY').disabled = true; try { await C.flush(); await C.store.logout(all); C.reload(true); } catch (e) { $('acY').disabled = false; C.toast(say(e)); } }; };
  $('acO').onclick = () => out(false); $('acA').onclick = () => out(true);
}
