// 토스 미니앱 전용 연결: 뒤로가기·공유·사진 저장·계정 보관. 웹판에는 들어가지 않아요
import { Analytics, graniteEvent, Screen, Share, Storage, saveBase64Data, setClipboardText } from '@apps-in-toss/web-framework';
const D = document, APP = (window.DOORY_CONFIG || {}).tossApp || 'doory', quiet = (f) => { try { const p = f(); if (p && p.catch) p.catch(() => {}); return p; } catch (e) { return null; } };
let touched = false; D.addEventListener('pointerdown', () => { touched = true; }, { capture: true, once: true });
// 이 기기의 방이 사라지지 않게 토스 저장소에도 한 벌 더 둬요
const late = (p) => Promise.race([Promise.resolve(p).catch(() => null), new Promise((r) => setTimeout(() => r(null), 1500))]);
const storage = {
  async getItem(k) { let v = null; try { v = localStorage.getItem(k); } catch (e) {} if (v) return v; v = await late(quiet(() => Storage.getItem(k))); if (v) try { localStorage.setItem(k, v); } catch (e) {} return v || null; },
  async setItem(k, v) { try { localStorage.setItem(k, v); } catch (e) {} quiet(() => Storage.setItem(k, v)); },
  async removeItem(k) { try { localStorage.removeItem(k); } catch (e) {} quiet(() => Storage.removeItem(k)); },
};
window.__toss = { storage, touched: () => touched };
D.documentElement.classList.add('toss');
// 공유: 토스에서 열리는 링크로 바꿔서 보내요
const share = async ({ title = '', text = '', url = '' } = {}) => {
  let link = ''; if (url) { const q = new URL(url, location.href); link = await Share.createLink({ path: `intoss://${APP}${q.search}` }); }
  await Share.sendMessage({ message: [text || title, link].filter(Boolean).join('\n') });
};
try { Object.defineProperty(navigator, 'share', { configurable: true, value: share }); Object.defineProperty(navigator, 'canShare', { configurable: true, value: (d) => !(d && d.files) }); } catch (e) {}
try { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: (t) => setClipboardText(String(t)) } }); } catch (e) {}
// 사진 저장: 웹뷰에서는 내려받기가 안 되니 토스 저장 기능으로
const b64 = async (href) => { const b = await (await fetch(href)).blob(); return new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok({ data: String(r.result).split(',')[1], mimeType: b.type || 'image/png' }); r.onerror = no; r.readAsDataURL(b); }); };
const saveLink = async (a) => { const x = await b64(a.href); await saveBase64Data({ data: x.data, fileName: a.download || 'doory.png', mimeType: x.mimeType }); };
const click0 = HTMLAnchorElement.prototype.click;
HTMLAnchorElement.prototype.click = function () { if (this.hasAttribute('download') && /^(blob|data):/.test(this.href)) { saveLink(this).catch(() => {}); return; } return click0.call(this); };
// 약관은 앱 안에서 보여 줘요
async function doc(file, name) {
  let h = ''; try { h = await (await fetch(file)).text(); } catch (e) { return; }
  const p = new DOMParser().parseFromString(h, 'text/html'); for (const q of p.querySelectorAll('script,style,link,nav')) q.remove();
  for (const a of p.querySelectorAll('a')) if (/돌아가기/.test(a.textContent)) (a.parentElement.children.length === 1 && a.parentElement !== p.body ? a.parentElement : a).remove();
  for (const a of p.querySelectorAll('a[href]')) if (!/^(terms|privacy)\.html/.test(a.getAttribute('href'))) a.replaceWith(...a.childNodes);
  const old = D.getElementById('tsDoc'); if (old) old.remove();
  const o = D.createElement('div'); o.id = 'tsDoc'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', name); o.innerHTML = `<header><b>${name}</b><button type="button" aria-label="닫기">닫기</button></header><article></article>`; o.querySelector('article').append(...p.body.childNodes); D.body.appendChild(o); o.querySelector('button').onclick = () => o.remove(); o.querySelector('button').focus();
}
D.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; const h = a.getAttribute('href');
  if (/^(terms|privacy)\.html/.test(h)) { e.preventDefault(); return doc(h.replace(/#.*/, ''), /^terms/.test(h) ? '이용약관' : '개인정보처리방침'); }
  if (a.hasAttribute('download') && /^(blob|data):/.test(a.href)) { e.preventDefault(); saveLink(a).catch(() => {}); return; }
  if (/^https?:/.test(h) && !h.startsWith(location.origin)) e.preventDefault(); // 토스 밖 사이트로는 나가지 않아요
}, true);
// 뒤로가기: 열린 것부터 하나씩 닫고, 첫 화면이면 미니앱을 닫아요
const vis = (e) => e && !e.hidden && e.getClientRects().length > 0;
export function back() {
  const q = (s) => D.querySelector(s), t = [() => { const e = q('#tsDoc'); if (e) { e.remove(); return true; } }, () => { const e = q('#sheet'); if (e && e.classList.contains('open')) { q('#sheetClose').click(); return true; } }];
  for (const f of t) if (f()) return true;
  for (const s of ['#wr>header .fdIcon', '#pfE [aria-label*="닫"]', '#pf .pfX', '.pvX', '#svClose', '#fdClose', '#hlX', '#twNo']) { const e = [...D.querySelectorAll(s)].find(vis); if (e) { e.click(); return true; } }
  const api = window.__doory; return !!(api && api.tossBack && api.tossBack());
}
window.__toss.back = back;
quiet(() => graniteEvent.addEventListener('backEvent', { onEvent: () => { if (!back()) quiet(() => Screen.close()); }, onError: () => {} }));
// 토스 콘솔의 핵심 지표용: 어느 단계까지 갔는지만(누구인지, 쓴 글은 보내지 않아요)
const STEP = { '2': 'home_screen_view', '4 집': 'town_house_tap', '4 미': 'minimi_pick_view', '5': 'room_name_view', '6': 'room_make_done' };
addEventListener('dooryStep', (e) => { const m = String(e.detail || ''), n = STEP[m.slice(0, 3)] || STEP[m[0]]; if (n) quiet(() => Analytics.click({ log_name: n })); });
