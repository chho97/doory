// 도어리 피드 — 숏폼 영상·사진, 좋아요, 댓글, 스토리, 그룹, 차단, 열쇠코인 상점
import { scrapBtn } from './scrap.js';
import * as T from './posts.js';
let C = null;
const MAX_MB = 15, MAX_SEC = 30;
const fd = { tag: null, open: false, mode: 'all', owner: null, group: null, items: [], groups: [], stories: [], uploadTo: null };

// 비어 있을 때는 놀러 갈 만한 이웃을 보여 줘요
function recHtml() { const L = (C.state.others || []).filter((x) => !x.sample && !x.salon && !(C.state.me && x.id === C.state.me.id) && !C.state.blocked.has(x.id)).slice(0, 6); return L.length ? `<div class="fdRec"><b>놀러 가 볼 이웃</b><div>${L.map((x) => `<button type="button" data-rec="${C.esc(x.id)}"><span class="rpB" data-rp="${C.esc(x.id)}"></span><em><i>${C.roomFace(x)}</i>${C.esc(x.name)}</em></button>`).join('')}</div></div>` : ''; }
export function initFeed(ctx) {
  C = ctx; T.initPosts({ dv: C.dv, esc: C.esc, ic: C.ic, ago: C.ago, store: C.store, toast: C.toast, me: () => C.state.me, ava, join: (w) => { closeFeed(); C.join(w); }, shrink, deco: C.deco, bgms: C.bgmChoices, shot: C.shot, canShot: C.canShot });
  const el = document.createElement('div');
  el.id = 'feed'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', '도어리 피드'); el.hidden = true;
  el.innerHTML = `<header class="fdTop"><button class="fdIcon" id="fdClose" aria-label="피드 닫기">${C.ic('left')}</button><div class="fdTabs" role="tablist">${C.news ? '<button role="tab" data-ft="news">모두</button>' : ''}${C.rooms ? `<button role="tab" data-ft="rooms" ${C.news ? 'hidden' : ''}>방</button>` : ''}${C.store.supports.talk ? '<button role="tab" data-ft="talk">글</button>' : ''}<button role="tab" data-ft="all">넘겨보기</button><button role="tab" data-ft="friends" aria-label="열쇠친구 글만">친구</button><button role="tab" data-ft="groups">그룹</button><button role="tab" data-ft="saved" ${C.news ? 'hidden' : ''}>저장</button></div><button class="fdIcon fdAdd" id="fdAdd" aria-label="글·사진·영상 올리기">${C.ic('plus')}</button><button class="fdIcon fdAuto" id="fdAuto" aria-pressed="true" aria-label="영상 자동 재생">${C.ic('play')}</button></header>
  <div class="fdSub" id="fdSub" hidden></div><div class="stories" id="fdStories" aria-label="스토리"></div><div class="fdList" id="fdList"></div>`;
  document.body.appendChild(el);
  const sv = document.createElement('div'); sv.id = 'storyView'; sv.hidden = true; sv.setAttribute('role', 'dialog'); sv.setAttribute('aria-label', '스토리');
  document.body.appendChild(sv);
  const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'video/mp4,video/webm,video/quicktime,image/*'; fi.hidden = true; fi.id = 'mediaInput'; document.body.appendChild(fi);
  C.$('fdClose').onclick = closeFeed;
  for (const b of el.querySelectorAll('[data-ft]')) b.onclick = () => { fd.owner = null; fd.group = null; fd.tag = null; fd.mode = b.dataset.ft; render(); };
  C.$('fdAdd').onclick = () => write();
  const syncAuto = () => { const b = C.$('fdAuto'); if (!b) return; const on = autoPlay(); b.setAttribute('aria-pressed', on); b.innerHTML = C.ic(on ? 'play' : 'pause'); b.title = on ? '영상 자동 재생 켜짐' : '영상 자동 재생 꺼짐 (눌러서 재생)'; };
  { const L = C.$('fdList'); let y0 = null, pulled = 0; const ind = document.createElement('div'); ind.className = 'fdPull'; ind.setAttribute('aria-hidden', 'true'); ind.textContent = '↓ 당겨서 새로고침'; L.before(ind);
    L.addEventListener('touchstart', (e) => { y0 = L.scrollTop <= 0 ? e.touches[0].clientY : null; pulled = 0; }, { passive: true });
    L.addEventListener('touchmove', (e) => { if (y0 == null) return; pulled = Math.max(0, e.touches[0].clientY - y0); if (pulled > 10) { ind.classList.add('show'); ind.style.transform = `translate(-50%, ${Math.min(pulled, 90) - 40}px)`; ind.textContent = pulled > 80 ? '↻ 놓으면 새로고침' : '↓ 당겨서 새로고침'; } }, { passive: true });
    L.addEventListener('touchend', () => { if (y0 != null && pulled > 80) { ind.textContent = '새로 불러오는 중…'; render().finally(() => setTimeout(() => ind.classList.remove('show'), 300)); } else ind.classList.remove('show'); y0 = null; pulled = 0; }); }
  if (C.$('fdAuto')) { syncAuto(); C.$('fdAuto').onclick = () => { try { localStorage.setItem('doory.autoplay', autoPlay() ? 'off' : 'on'); } catch (e) {} syncAuto(); C.toast(autoPlay() ? '영상이 저절로 재생돼요' : '영상 자동 재생을 껐어요. 영상을 누르면 재생돼요 (데이터 아끼기)'); if (!autoPlay()) for (const v of document.querySelectorAll('#fdList video')) v.pause(); }; }
  fi.addEventListener('change', onPick);
  document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if (!sv.hidden) return closeStory(); if (fd.open && !document.querySelector('#sheet.open') && !document.querySelector('.pvOv')) closeFeed(); });
  document.addEventListener('keydown', (e) => { // Day 138: 컴퓨터에서 피드 키보드 — ↓/J 다음, ↑/K 이전, L 좋아요, M 소리, Esc 닫기
    if (!fd.open || e.altKey || e.ctrlKey || e.metaKey) return; const t = e.target; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return; if (document.getElementById('sheet').classList.contains('open') || !sv.hidden || document.querySelector('.pvOv')) return;
    const L = C.$('fdList'), items = [...L.querySelectorAll('.fdItem')]; if (!items.length) return; const h = L.clientHeight || 1; const cur = Math.max(0, Math.min(items.length - 1, Math.round(L.scrollTop / h))); const k = e.key.toLowerCase();
    if (k === 'arrowdown' || k === 'j') { e.preventDefault(); items[Math.min(items.length - 1, cur + 1)].scrollIntoView({ behavior: 'smooth' }); }
    else if (k === 'arrowup' || k === 'k') { e.preventDefault(); items[Math.max(0, cur - 1)].scrollIntoView({ behavior: 'smooth' }); }
    else if (k === 'l') { const b = items[cur].querySelector('[data-like]'); if (b) b.click(); }
    else if (k === 'm') { const b = items[cur].querySelector('[data-snd]'); if (b) b.click(); }
    else if (k === 'escape') closeFeed(); });
  artObs = new IntersectionObserver((ents) => { for (const en of ents) { if (!en.isIntersecting || en.intersectionRatio < 0.6) continue; const p = fd.items.find((x) => x.id === en.target.dataset.pid); const v = en.target.querySelector('video'); setBgm(p && p.bgm && (!v || v.muted) ? p.bgm : ''); } }, { threshold: [0, 0.6, 1] });
  observer = new IntersectionObserver((ents) => { for (const en of ents) { const v = en.target; if (en.isIntersecting && en.intersectionRatio > 0.6) { { const nx = v.closest('.fdItem') && v.closest('.fdItem').nextElementSibling; const nv = nx && nx.querySelector('video'); if (nv && nv.preload === 'none') nv.preload = 'metadata'; } if (autoPlay()) v.play().catch(() => {}); else if (!v.dataset.tapHint) { v.dataset.tapHint = '1'; } } else v.pause(); } }, { threshold: [0, 0.6, 1] });
}
let observer = null, artObs = null, bgmOn = '';
function score(p) {
  const me = C.state.me, ageH = (Date.now() - p.at) / 36e5, shared = me && me.tags ? p.tags.filter((t) => me.tags.includes(t)).length : 0;
  return -ageH / 6 + p.likes * 0.5 + p.comments * 0.8 + (C.isFriend(p.owner) ? 6 : 0) + shared * 3 + (me && p.owner === me.id ? -1 : 0);
}
function setBgm(k) { if (k === bgmOn) return; bgmOn = k; if (k) C.playBgm(k); else C.stopBgm(); }
const blocked = () => C.state.blocked || new Set();
const vis = (list) => list.filter((x) => !blocked().has(x.owner));
let faceT = 0; // 글쓴이·댓글 쓴 사람 얼굴을 자기 미니미와 똑같이
const face = (cls, id, shirt, hair) => { clearTimeout(faceT); faceT = setTimeout(() => C.fillFaces(document.body), 60); return `<span class="${cls}" data-face="${C.esc(id || '')}">${C.faceSvg(shirt, hair)}</span>`; };
const ava = (name, shirt, hair, id) => face('fdAva', id, shirt, hair);

export async function openFeed(opts = {}) {
  if (!C.store.supports.feed) { C.toast('피드는 정식 사이트에서 쓸 수 있어요'); return; }
  fd.open = true; fd.newIds = new Set(opts.newIds || []); fd.postId = opts.postId || null; fd.tag = opts.tag || null; fd.mode = opts.home && C.news ? 'news' : (opts.rooms || opts.home) && C.rooms ? 'rooms' : opts.postId ? 'one' : opts.tag ? 'tag' : opts.group ? 'group' : opts.owner ? 'owner' : opts.talk || (opts.news && C.store.supports.talk) ? 'talk' : opts.news && C.news ? 'news' : 'all'; fd.owner = opts.owner || null; fd.group = opts.group || null; fd.ownerName = opts.name || '';
  C.$('feed').hidden = false; document.body.classList.add('feedOpen'); C.onFeed(true); startNewPoll();
  if (C.store.myHiddenPosts && C.state.me) { try { fd.hiddenMine = new Set(await C.store.myHiddenPosts()); } catch (e) { fd.hiddenMine = new Set(); } }
  await render(opts.startId);
  if (opts.cm && fd.open) setTimeout(() => { const a = fd.open && C.$('fdList').querySelector(`[data-pid="${CSS.escape(String(opts.startId))}"]`), b = a && a.querySelector('[data-cm]'); if (b) b.click(); }, 700);
  if (opts.back && fd.open && fd.mode === 'one' && C.state.me) { const a = C.$('fdList').querySelector('.fdItem'); if (a) { const lb = a.querySelector('[data-like]'); if (opts.back === 2 && lb && lb.getAttribute('aria-pressed') !== 'true') lb.click(); setTimeout(() => { if (fd.open && a.isConnected) a.querySelector('[data-cm]').click(); }, 900); } }
}
let lastBurstAt = 0;
function heartBurst(art, x, y) {
  const now = Date.now(); if (now - lastBurstAt < 250) return; lastBurstAt = now;
  const r = art.getBoundingClientRect(), h = document.createElement('div'); h.className = 'fdBurst2'; h.setAttribute('aria-hidden', 'true'); h.textContent = '♥'; h.style.left = (x - r.left) + 'px'; h.style.top = (y - r.top) + 'px'; h.style.setProperty('--rot', (Math.random() * 30 - 15).toFixed(0) + 'deg'); art.appendChild(h); setTimeout(() => h.remove(), 900);
  try { navigator.vibrate && navigator.vibrate(10); } catch (e) {}
}
let newPoll = null;
function startNewPoll() {
  clearInterval(newPoll); const pill = C.$('fdNewPill'); if (pill) pill.hidden = true;
  newPoll = setInterval(async () => { if (!fd.open || document.visibilityState !== 'visible' || !(fd.mode === 'all' || fd.mode === 'friends')) return;
    const top = Math.max(0, ...(fd.items || []).map((p) => p.at || 0)); let l = []; try { l = vis(await C.store.listFeed({ owners: fd.mode === 'friends' ? friendsList().map((f) => f.other) : undefined, limit: 10 })); } catch (e) { return; }
    const n = l.filter((p) => p.at > top && !(fd.items || []).some((x) => x.id === p.id) && p.owner !== C.store.info().uid).length; let el = C.$('fdNewPill');
    if (!el) { el = document.createElement('button'); el.id = 'fdNewPill'; el.className = 'fdNewPill'; C.$('fdList').before(el); el.onclick = () => { el.hidden = true; try { localStorage.setItem('doory.feedSort', 'new'); } catch (e) {} render().then(() => { C.$('fdList').scrollTop = 0; }); }; }
    if (n) { el.textContent = `새 글 ${n}개 ↑`; el.hidden = false; } else el.hidden = true; }, window.__dooryPollMs || 45000);
}
export function closeFeed() { clearInterval(newPoll); bgmOn = ''; fd.open = false; C.$('feed').hidden = true; document.body.classList.remove('feedOpen'); for (const v of document.querySelectorAll('#fdList video')) v.pause(); C.onFeed(false); }

let rSeq = 0;
async function render(startId) {
  const seq = ++rSeq;
  const list = C.$('fdList'), sub = C.$('fdSub'), st = C.$('fdStories');
  for (const b of document.querySelectorAll('[data-ft]')) b.setAttribute('aria-selected', String(b.dataset.ft === fd.mode || (fd.mode === 'group' && b.dataset.ft === 'groups') || (C.news && (fd.mode === 'rooms' || fd.mode === 'saved') && b.dataset.ft === 'news')));
  sub.hidden = !(fd.mode === 'owner' || fd.mode === 'group' || fd.mode === 'tag' || fd.mode === 'saved' || fd.mode === 'one');
  if (fd.mode === 'saved') { const fs = [...new Set([...(fd.savedF || new Map()).values()])].sort(); sub.innerHTML = `<b>저장</b><div class="fdHot"><button class="fdTag chip ${fd.folder == null ? 'on' : ''}" data-fold="*">전체</button>${fs.map((f) => `<button class="fdTag chip ${fd.folder === f ? 'on' : ''}" data-fold="${C.esc(f)}">${C.esc(f || '기본')}</button>`).join('')}</div>`; for (const b of sub.querySelectorAll('[data-fold]')) b.onclick = () => { fd.folder = b.dataset.fold === '*' ? null : b.dataset.fold; render(); };
    if (fd.folder) { const ed = document.createElement('div'); ed.className = 'foldEd'; ed.innerHTML = '<button class="fdChip" id="foRen">이름 바꾸기</button><button class="fdChip" id="foDel">폴더 지우기</button>'; sub.appendChild(ed);
      C.$('foRen').onclick = () => { C.openSheet(`'${fd.folder}' 폴더 이름 바꾸기`, '', `<input id="foNew" class="txtIn" maxlength="12" value="${C.esc(fd.folder)}"><div class="actions"><button class="btn primary" id="foGo">바꾸기</button></div>`); C.$('foGo').onclick = async () => { const nv = C.$('foNew').value.trim().slice(0, 12); if (!nv || nv === fd.folder) return C.closeSheet(); try { await C.store.renameFolder(fd.folder, nv); for (const [k, v] of fd.savedF) if (v === fd.folder) fd.savedF.set(k, nv); fd.folder = nv; C.closeSheet(); C.toast('폴더 이름을 바꿨어요'); render(); } catch (e) { C.toast('바꾸지 못했어요'); } }; };
      C.$('foDel').onclick = () => { C.openSheet(`'${fd.folder}' 폴더를 지울까요?`, '저장한 글은 지워지지 않고 폴더 없이 남아요.', '<div class="actions"><button class="btn primary" id="foDelYes">폴더 지우기</button></div>'); C.$('foDelYes').onclick = async () => { try { await C.store.renameFolder(fd.folder, ''); for (const [k, v] of fd.savedF) if (v === fd.folder) fd.savedF.set(k, ''); fd.folder = null; C.closeSheet(); C.toast('폴더를 지웠어요'); render(); } catch (e) { C.toast('지우지 못했어요'); } }; }; } }
  if (fd.mode === 'one') sub.innerHTML = '<b>공유받은 글</b><button class="fdChip" id="f1All">전체 피드</button>', C.$('f1All').onclick = () => { fd.mode = 'all'; render(); };
  if (fd.mode === 'tag') sub.innerHTML = `<b>#${C.esc(fd.tag)}</b><span>이 태그가 붙은 글</span><button class="fdChip" id="ftBack">전체 피드</button>`, C.$('ftBack').onclick = () => { fd.tag = null; fd.mode = 'all'; render(); };
  list.classList.remove('news', 'rooms'); C.$('fdAuto').hidden = fd.mode === 'rooms' || fd.mode === 'news' || fd.mode === 'talk'; list.classList.toggle('talk', fd.mode === 'talk' || fd.mode === 'group'); if (fd.mode === 'rooms') { list.scrollTop = 0; st.hidden = true; fd.items = []; return C.rooms(list, sub); } if (fd.mode === 'news') { st.hidden = true; fd.items = []; return C.news(list, sub); }
  list.innerHTML = '<p class="fdEmpty">불러오는 중…</p>';
  if (fd.mode === 'groups') { st.hidden = true; return renderGroups(); }
  st.hidden = fd.mode !== 'all';
  if (fd.mode === 'all') loadStories();
  if (fd.mode === 'group') { if (!fd.groups.length) { try { fd.groups = await C.store.listGroups(); } catch (e) { /* 아래에서 안내해요 */ } if (seq !== rSeq) return; } const g = fd.groups.find((x) => x.id === fd.group); if (!g) { list.innerHTML = '<p class="fdEmpty">이 그룹을 찾지 못했어요.</p>'; return; } sub.innerHTML = `<button class="fdChip" id="fgAll">그룹 모두 보기</button><button class="fdChip" id="fgMem">멤버 ${g.members || 0}명</button><button class="fdChip" id="fgRoom">모임방</button>${g.joined ? '<button class="fdChip" id="fgLeave">나가기</button>' : ''}`; C.$('fgAll').onclick = () => { fd.group = null; fd.mode = 'groups'; render(); }; bindGroupBar(g); }
  if (fd.mode === 'owner') sub.innerHTML = `<b>${C.esc(fd.ownerName)}님의 글·사진·영상</b><button class="fdChip" id="foRoom">방 가기</button>`, C.$('foRoom').onclick = () => { closeFeed(); C.goRoom(fd.owner); };
  if (C.state.me && C.store.myBookmarks && !fd.savedLoaded) { try { fd.savedF = new Map((await C.store.myBookmarks()).map((b) => [b.id, b.folder])); fd.saved = new Set(fd.savedF.keys()); fd.savedLoaded = true; } catch (e) {} }
  try { if (fd.mode === 'saved' || fd.mode === 'one') { const ids = fd.mode === 'one' ? [fd.postId] : [...(fd.saved || [])].filter((id) => fd.folder == null || (fd.savedF.get(id) || '') === fd.folder); const got = vis(await C.store.listFeed({ ids, limit: 200 })); fd.items = ids.map((id) => got.find((x) => x.id === id)).filter(Boolean); } else fd.items = vis(await C.store.listFeed({ owner: fd.owner, owners: fd.mode === 'friends' ? friendsList().map((f) => f.other) : fd.mode === 'talk' && fd.topic === 'fans' ? (fd.fans = C.state.me ? (await C.store.fanLists())[1].map((x) => x.id) : []) : undefined, topic: fd.mode === 'talk' && fd.topic !== 'fans' ? fd.topic : '', group: fd.group, tag: fd.tag, limit: fd.mode === 'all' ? 40 : 30 })); if (fd.mode === 'talk') fd.items.sort((a, b) => b.at - a.at); if (fd.mode === 'all') { if (sortMode() === 'new') fd.items.sort((a, b) => b.at - a.at); else fd.items.sort((a, b) => score(b) - score(a)); if (fd.newIds && fd.newIds.size) fd.items.sort((a, b) => (fd.newIds.has(String(b.id)) ? 1 : 0) - (fd.newIds.has(String(a.id)) ? 1 : 0)); } } catch (e) { if (seq === rSeq) list.innerHTML = '<p class="fdEmpty">피드를 불러오지 못했어요.</p>'; return; }
  if (seq !== rSeq) return;
  if (fd.mode === 'talk' || fd.mode === 'group') return drawTalk(list, startId);
  if (!fd.items.length && C.state.me && (fd.mode === 'saved' || (fd.mode === 'friends' && !friendsList().length))) { const sv = fd.mode === 'saved'; list.innerHTML = `<div class="feX">${sv ? '<div class="feP sv" aria-hidden="true"><span class="feS"><i class="vbA vb-photo"></i></span><span class="feS b"><i class="vbA vb-chef"></i></span><em>저장</em></div><b>마음에 든 글을 모아 두는 곳</b><p>글 오른쪽 위 점 세 개를 누르고 저장을 고르면 여기에 쌓여요. 나만 볼 수 있어요.</p>' : '<div class="feP" aria-hidden="true"><i class="vbA vb-dori"></i><i class="feK"></i><i class="vbA vb-band"></i></div><b>열쇠를 주고받으면 열쇠친구</b><ul><li><span class="ac ac-tour"></span>친구 미니미가 내 방에 놀러 와요</li><li><span class="ac ac-love"></span>친구 글과 일기를 여기서 모아 봐요</li><li><span class="ac ac-laugh"></span>둘만의 1:1 대화를 할 수 있어요</li></ul>'}<button type="button" class="btn primary" id="feGo">${sv ? '글 구경하러 가기' : '마음에 드는 방 찾기'}</button></div>${recHtml()}`; C.$('feGo').onclick = () => { fd.mode = sv ? 'talk' : C.rooms ? 'rooms' : 'talk'; render(); }; for (const b of list.querySelectorAll('[data-rec]')) b.onclick = () => { C.$('fdClose').click(); C.goRoom(b.dataset.rec); }; return; }
  if (!fd.items.length && fd.mode === 'one') return goneOne(list, seq);
  if (!fd.items.length) { list.innerHTML = `<p class="fdEmpty">${fd.mode === 'saved' ? '아직 저장한 글이 없어요. 글의 ⋯ 메뉴에서 저장할 수 있어요.' : fd.mode === 'tag' ? '아직 이 태그가 붙은 글이 없어요.' : fd.mode === 'group' ? '아직 이 그룹에 올라온 게 없어요.' : fd.mode === 'owner' ? '아직 올린 영상·사진이 없어요.' : fd.mode === 'friends' ? (friendsList().length ? '열쇠친구들이 아직 글을 올리지 않았어요.' : '아직 열쇠친구가 없어요. 마음에 드는 방에 열쇠를 신청해 보세요!') : C.state.me ? '아직 올라온 영상이 없어요.<br>첫 영상을 올려 보세요!' : '아직 올라온 영상이 없어요.<br>내 방을 만들고 첫 글의 주인공이 되어 보세요!'}</p><div class="fdCenter"><button class="btn primary" id="fdFirst">${C.state.me ? '영상·사진 올리기' : '내 방 만들기'}</button></div>${C.state.me && ['owner', 'all'].includes(fd.mode) && (fd.mode !== 'owner' || fd.owner === C.state.me.id) ? cardRow() : ''}${recHtml()}`; bindCards(list, 1); C.$('fdFirst').onclick = () => write(); for (const b of list.querySelectorAll('[data-rec]')) b.onclick = () => { C.$('fdClose').click(); C.goRoom(b.dataset.rec); }; return; }
  const hot = fd.mode === 'all' ? hotTags(fd.items) : [];
  if (fd.mode === 'all') { sub.hidden = false; const sm = sortMode(); sub.innerHTML = `<div class="fdHot"><button class="fdTag chip ${sm === 'hot' ? 'on' : ''}" data-sort="hot" aria-pressed="${sm === 'hot'}">인기순</button><button class="fdTag chip ${sm === 'new' ? 'on' : ''}" data-sort="new" aria-pressed="${sm === 'new'}">최신순</button>${hot.map(([t, n]) => `<button class="fdTag chip" data-tag="${t}">#${t} <small>${n}</small></button>`).join('')}</div>`; for (const b of sub.querySelectorAll('[data-sort]')) b.onclick = () => { try { localStorage.setItem('doory.feedSort', b.dataset.sort); } catch (e) {} render(); }; }
  list.innerHTML = fd.items.map(itemHTML).join('') + '<div class="fdMore" id="fdMore" aria-hidden="true"></div>';
  for (const t of sub.querySelectorAll('.fdHot [data-tag]')) t.onclick = () => { fd.tag = t.dataset.tag; fd.mode = 'tag'; render(); };
  for (const v of list.querySelectorAll('video')) observer.observe(v);
  for (const art of list.querySelectorAll('.fdItem')) { let t = null, x0 = 0, y0 = 0; const cancel = () => { clearTimeout(t); t = null; };
    art.addEventListener('pointerdown', (e) => { if (e.target.closest('button,a,input')) return; x0 = e.clientX; y0 = e.clientY; cancel(); t = setTimeout(() => { t = null; const m = art.querySelector('[data-more]'); if (m) { try { navigator.vibrate && navigator.vibrate(15); } catch (err) {} m.click(); art.dataset.lp = '1'; setTimeout(() => { delete art.dataset.lp; }, 400); } }, 550); });
    art.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 10) cancel(); });
    for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) art.addEventListener(ev, cancel);
    art.addEventListener('contextmenu', (e) => { if (!e.target.closest('a')) e.preventDefault(); });
    art.addEventListener('click', (e) => { if (art.dataset.lp) { e.stopPropagation(); e.preventDefault(); } }, true); }
  for (const a of list.querySelectorAll('.fdItem')) artObs.observe(a);
  bindItems(list); fd.done = fd.items.length < (fd.mode === 'all' ? 40 : 30); fd.oldest = Math.min(...fd.items.map((x) => x.at));
  if (moreObs) moreObs.disconnect(); moreObs = new IntersectionObserver((e) => { if (e[0].isIntersecting) loadMore(); }, { root: list, rootMargin: '0px 0px 600px 0px' }); moreObs.observe(C.$('fdMore'));
  if (startId) { const t = list.querySelector(`[data-pid="${CSS.escape(startId)}"]`); if (t) t.scrollIntoView(); }
}
let moreObs = null, loadingMore = false;
async function loadMore() {
  if (fd.done || loadingMore || !fd.open) return; loadingMore = true;
  try {
    const more = vis(await C.store.listFeed({ owner: fd.owner, owners: fd.mode === 'friends' ? friendsList().map((f) => f.other) : undefined, group: fd.group, tag: fd.tag, limit: 20, before: fd.oldest })).filter((x) => !fd.items.some((y) => y.id === x.id));
    if (more.length < 20) fd.done = true; if (!more.length) return;
    fd.oldest = Math.min(fd.oldest, ...more.map((x) => x.at)); fd.items.push(...more);
    const list = C.$('fdList'), tmp = document.createElement('div'); tmp.innerHTML = ['talk', 'group'].includes(fd.mode) ? T.timeline(more, tagify) : more.map(itemHTML).join('');
    const anchor = C.$('fdMore'), box = ['talk', 'group'].includes(fd.mode) ? list.querySelector('.tlIn') : null; for (const el of [...tmp.children]) if (box) box.appendChild(el); else list.insertBefore(el, anchor);
    for (const el of list.querySelectorAll('.fdItem:not([data-bound])')) { el.dataset.bound = '1'; const v = el.querySelector('video'); if (v) observer.observe(v); artObs.observe(el); }
    bindItems(list, true); if (fd.mode === 'talk') { T.wire(list, toReel); C.fillFaces(list); }
  } catch (e) {} finally { loadingMore = false; }
}
const hotTags = (items) => { const c = {}; for (const p of items) for (const m of (p.caption || '').matchAll(/#([0-9A-Za-z가-힣_]{1,20})/g)) c[m[1]] = (c[m[1]] || 0) + 1; return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 8); };
const tagify = (t) => C.esc(t).replace(/#([0-9A-Za-z가-힣_]{1,20})/g, (m, w) => `<button class="fdTag" data-tag="${w}">#${w}</button>`).replace(/@([0-9A-Za-z가-힣_]{1,12})/g, (m, w) => `<button class="fdTag at" data-at="${w}" aria-label="${w}님 방 가기">@${w}</button>`);
function itemHTML(p) {
  const me = C.store.info().uid === p.owner, deco = T.hasCard(p);
  const media = deco && p.kind !== 'video' ? `<div class="fdCard">${T.card(p, tagify, true)}</div>` : p.kind === 'video' ? `<video src="${C.esc(p.url)}#t=0.1"${p.thumbUrl ? ` poster="${C.esc(p.thumbUrl)}"` : ''} playsinline muted loop preload="${p.thumbUrl ? 'none' : 'metadata'}" aria-label="${C.esc(p.name)}님의 영상"></video><button class="fdSound" data-snd aria-label="소리 켜기">🔇</button>` : `<img src="${C.esc(p.url)}" alt="${C.esc(p.caption || p.name + '님의 사진')}" loading="lazy">`;
  return `<article class="fdItem" data-pid="${C.esc(p.id)}">${p.kind !== 'text' && (p.kind !== 'video' || p.thumbUrl) ? `<div class="fdBg" style="background-image:url(&quot;${C.esc(p.kind === 'video' ? p.thumbUrl : p.url)}&quot;)"></div>` : ''}${media}<div class="fdRail"><button class="fdRoom" data-room="${C.esc(p.owner)}" aria-label="${C.esc(p.name)}님 방 가기">${ava(p.name, p.shirt, p.hair, p.owner)}</button><button class="fdBtn ${p.liked ? 'on' : ''}" data-like aria-pressed="${p.liked}" aria-label="좋아요"><span>${C.ic('heart')}</span><b>${p.likes}</b></button><button class="fdBtn" data-cm aria-label="댓글"><span>${C.ic('cmt')}</span><b>${p.comments}</b></button>${scrapBtn(p)}<button class="fdBtn" data-more aria-label="${me ? '내 글 메뉴' : '더 보기'}"><span>${C.ic('dots')}</span></button></div><div class="fdCap"><b>${C.esc(p.name)}</b>${fd.newIds && fd.newIds.has(String(p.id)) ? ' <span class="fdNew">새 글</span>' : ''} <small>${C.esc(C.ago(p.at))}${p.friendsOnly ? ' · 🔒 열쇠친구만' : ''}${fd.hiddenMine && fd.hiddenMine.has(String(p.id)) ? ' · <span class="fdHid">신고가 쌓여 다른 사람에게 안 보여요</span>' : ''}</small>${deco && p.kind !== 'video' ? '' : `<p>${tagify(p.caption)}</p>`}${p.bgm && C.bgmName(p.bgm) ? `<span class="fdSong">${C.esc(C.bgmName(p.bgm))}</span>` : ''}${me ? '' : `<button class="fdVisit" data-visit>${C.ic('home')}놀러 가기</button>${!C.state.me && fd.mode === 'one' ? '<button class="fdVisit fdMk" data-mk1>나도 내 방 만들기</button>' : ''}`}</div></article>`;
}
function bindItems(list, onlyNew) {
  for (const b of list.querySelectorAll('[data-mk1]')) b.onclick = () => { if (window.__st) window.__st('3 공유받은 글에서 방 만들기'); closeFeed(); C.join('먼저 미니미를 골라요'); };
  if (fd.mode === 'one' && !C.state.me && fd.items[0]) keepPost(fd.items[0]);
  if (fd.mode === 'one') { const q = fd.items[0], h = C.$('fdSub').querySelector('b'); if (q && h) h.textContent = `${q.name}님의 글`; }
  for (const art of list.querySelectorAll('.fdItem,.tlA')) {
    if (onlyNew && art.dataset.wired) continue; art.dataset.wired = '1';
    const p = fd.items.find((x) => x.id === art.dataset.pid); if (!p) continue;
    const v = art.querySelector('video'), snd = art.querySelector('[data-snd]');
    if (v && snd) { v.onclick = () => (v.paused ? v.play() : v.pause()); snd.onclick = () => { v.muted = !v.muted; if (!v.muted) setBgm(''); else if (p.bgm) setBgm(p.bgm); snd.textContent = v.muted ? '🔇' : '🔊'; snd.setAttribute('aria-label', v.muted ? '소리 켜기' : '소리 끄기'); if (!v.muted) C.pauseBgm(); }; }
    const visit = () => { closeFeed(); C.goRoom(p.owner, p.id); }; art.querySelector('[data-room]').onclick = C.store.supports.profile ? () => C.profile(p.owner) : visit; const nm = art.querySelector('.tlB header b,.fdCap b'); if (nm && C.store.supports.profile) { nm.style.cursor = 'pointer'; nm.onclick = () => C.profile(p.owner); } if (art.querySelector('[data-visit]')) art.querySelector('[data-visit]').onclick = visit;
    const lb = art.querySelector('[data-like]');
    lb.onclick = async () => { if (!C.state.me) { keepPost(p, 1); return wantRoom(p, '좋아요를 남기려면'); } const on = !p.liked; p.liked = on; p.likes += on ? 1 : -1; lb.classList.toggle('on', on); lb.setAttribute('aria-pressed', on); lb.querySelector('b').textContent = p.likes; if (on) burst(art); try { await C.store.like(p.id, on); } catch (e) { p.liked = !on; p.likes += on ? -1 : 1; lb.classList.toggle('on', !on); lb.querySelector('b').textContent = p.likes; C.toast('좋아요를 누르지 못했어요'); } };
    let lastTap = 0, tapT = null; art.addEventListener('pointerup', (e) => { if (e.target.closest('button')) return; const now = Date.now(); clearTimeout(tapT); if (now - lastTap < 300) { if (!p.liked) { art._dt = true; lb.click(); art._dt = false; } heartBurst(art, e.clientX, e.clientY); lastTap = 0; return; } lastTap = now; if (p.kind !== 'video' && e.target.tagName === 'IMG') tapT = setTimeout(() => openViewer(p, +e.target.dataset.pi || 0), 320); });
    for (const t of art.querySelectorAll('[data-at]')) t.onclick = () => goAt(t.dataset.at);
    art.querySelector('[data-cm]').onclick = () => openComments(p, art);
    for (const t of art.querySelectorAll('[data-tag]')) t.onclick = () => { fd.tag = t.dataset.tag; fd.mode = 'tag'; fd.owner = null; fd.group = null; render(); };
    art.querySelector('[data-more]').onclick = () => moreMenu(p, art);
  }
}
function openViewer(p0, at0) {
  const photos = fd.items.filter((x) => x.kind === 'photo').flatMap((x) => [x.url, ...(x.pics || [])].map((url, n) => ({ ...x, url, n }))); let i = Math.max(0, photos.findIndex((x) => x.id === p0.id && x.n === (at0 || 0))); const ov = document.createElement('div'); ov.className = 'pvOv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', '사진 크게 보기');
  const draw = () => { const p = photos[i]; ov.innerHTML = `<img src="${C.esc(p.url)}" alt="${C.esc(p.caption || p.name + '님의 사진')}"><div class="pvTop"><b>${C.esc(p.name)}</b><span>${i + 1} / ${photos.length}</span><button class="pvX" aria-label="닫기">${C.ic('xx')}</button></div>${i > 0 ? '<button class="pvNav prev" aria-label="이전 사진">‹</button>' : ''}${i < photos.length - 1 ? '<button class="pvNav next" aria-label="다음 사진">›</button>' : ''}${p.caption ? `<p class="pvCap">${C.esc(p.caption)}</p>` : ''}`;
    ov.querySelector('.pvX').onclick = close; const pv = ov.querySelector('.prev'), nx = ov.querySelector('.next'); if (pv) pv.onclick = () => { i--; draw(); }; if (nx) nx.onclick = () => { i++; draw(); }; ov.querySelector('.pvX').focus(); };
  const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
  const key = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft' && i > 0) { i--; draw(); } else if (e.key === 'ArrowRight' && i < photos.length - 1) { i++; draw(); } };
  let sx = null; ov.addEventListener('pointerdown', (e) => { sx = e.clientX; }); ov.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) { if (dx < 0 && i < photos.length - 1) i++; else if (dx > 0 && i > 0) i--; else return; draw(); } });
  document.addEventListener('keydown', key); document.body.appendChild(ov); draw();
}
async function goAt(name) { try { const fr = friendsList().find((x) => x.otherName.replace(/\s/g, '') === name); if (fr) { C.closeSheet(); closeFeed(); return C.goRoom(fr.other); } const found = await C.store.searchRooms(name); const r = (found || []).find((x) => x.name.replace(/\s/g, '') === name) || (found || [])[0]; if (!r) return C.toast('그 이름의 방을 찾지 못했어요'); C.closeSheet(); closeFeed(); C.goRoom(r.id); } catch (e) { C.toast('방을 찾지 못했어요'); } }
const friendsList = () => ((C.state.ilchon && C.state.ilchon.friends) || []).filter((f) => f.otherName);
async function mentionNotify(caption) { const names = [...new Set((String(caption || '').match(/@([0-9A-Za-z가-힣_]{1,12})/g) || []).map((x) => x.slice(1)))].slice(0, 5); let n = 0;
  for (const nm of names) { const f = friendsList().find((x) => x.otherName.replace(/\s/g, '') === nm); if (!f) continue; try { await C.store.addNote(f.other, { who: C.state.me.name, text: '📣 피드 글에서 나를 불렀어요!', c: '#fff7a8' }); n++; } catch (e) {} } return n; }
function mentionPicker(inp) {
  const box = document.createElement('div'); box.className = 'atPick'; box.hidden = true; (inp.parentElement && inp.parentElement.classList.contains('row') ? inp.parentElement : inp).insertAdjacentElement('afterend', box);
  const upd = () => { const v = inp.value.slice(0, inp.selectionStart ?? inp.value.length), m = v.match(/@([0-9A-Za-z가-힣_]{0,12})$/); if (!m) { box.hidden = true; return; } const q = m[1], fs = friendsList().filter((f) => f.otherName.replace(/\s/g, '').includes(q)).slice(0, 6);
    if (!fs.length) { box.hidden = false; box.innerHTML = `<small>${friendsList().length ? '맞는 열쇠친구가 없어요' : '열쇠친구가 생기면 여기서 고를 수 있어요'}</small>`; return; }
    box.hidden = false; box.innerHTML = fs.map((f) => `<button type="button" data-atn="${C.esc(f.otherName.replace(/\s/g, ''))}">@${C.esc(f.otherName)}</button>`).join('');
    for (const b of box.querySelectorAll('[data-atn]')) b.onclick = () => { const cur = inp.selectionStart ?? inp.value.length, before = inp.value.slice(0, cur).replace(/@([0-9A-Za-z가-힣_]{0,12})$/, '@' + b.dataset.atn + ' '); inp.value = (before + inp.value.slice(cur)).slice(0, 150); box.hidden = true; inp.focus(); inp.setSelectionRange(before.length, before.length); }; };
  inp.addEventListener('input', upd); inp.addEventListener('keyup', upd);
}
function onCell() { const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection; return !!(c && (c.saveData || c.type === 'cellular' || /(^|-)2g|3g/.test(c.effectiveType || ''))); }
function sortMode() { try { return localStorage.getItem('doory.feedSort') === 'new' ? 'new' : 'hot'; } catch (e) { return 'hot'; } }
function autoPlay() { try { if (localStorage.getItem('doory.autoplay') === 'off') return false; if (localStorage.getItem('doory.saver') === 'on' && onCell()) return false; return true; } catch (e) { return true; } }
export function dataSaverNote() { const c = navigator.connection; return c ? (onCell() ? '지금 모바일 데이터(또는 절약 모드)로 연결돼 있어요' : '지금 와이파이 같은 빠른 연결이에요') : '이 브라우저는 연결 종류를 알려 주지 않아요 (켜면 절약 모드일 때만 동작)'; }
function burst(art) { if (art._dt) return; const h = document.createElement('span'); h.className = 'fdBurst'; h.innerHTML = C.ic('heart'); art.appendChild(h); setTimeout(() => h.remove(), 900); }

let cmSort = 'old';
const CMQ = ['너무 좋아요!', '저도 그래요', '또 올려 주세요', '오늘도 좋은 하루!'];
async function openComments(p, art) {
  C.openSheet(`댓글 ${p.comments}`, `${p.name}님의 ${p.kind === 'video' ? '영상' : p.kind === 'text' ? '글' : '사진'}`, '<p class="muted">불러오는 중…</p>');
  let list = [];
  try { list = (await C.store.listComments(p.id)).filter((c) => !blocked().has(c.author)); } catch (e) { C.sheetExtra.innerHTML = '<p class="muted">댓글을 불러오지 못했어요.</p>'; return; }
  const me = C.store.info().uid; const tops = list.filter((c) => !c.parent || !list.some((x) => x.id === c.parent)); if (cmSort === 'top') tops.sort((a, b) => (b.likes + list.filter((r) => r.parent === b.id).length) - (a.likes + list.filter((r) => r.parent === a.id).length) || a.at - b.at); else if (cmSort === 'new') tops.sort((a, b) => b.at - a.at); const ordered = []; for (const t of tops) { ordered.push(t); for (const r of list) if (r.parent === t.id) ordered.push(r); }
  C.sheetExtra.innerHTML = `${list.length > 1 ? `<div class="cmSort" role="group" aria-label="댓글 정렬">${[['old', '쓴 순'], ['new', '최신 순'], ['top', '인기 순']].map(([k, v]) => `<button class="linkBtn ${cmSort === k ? 'on' : ''}" data-csort="${k}" aria-pressed="${cmSort === k}">${v}</button>`).join(' · ')}</div>` : ''}<div class="cmList">${list.length ? ordered.map((c) => `<div class="cm${c.parent ? ' reply' : ''}">${face('face', c.author, 0xc7a0ff)}<div><b>${C.esc(c.who)}</b> <small>${C.esc(C.ago(c.at))}${p.owner === c.author ? ' · 글쓴이' : ''}</small><p>${tagify(c.body)}</p><div class="cmAct"><button class="cmLike ${c.liked ? 'on' : ''}" data-clike="${C.esc(c.id)}" aria-pressed="${c.liked}" aria-label="댓글 좋아요 ${c.likes}개">${c.liked ? '♥' : '♡'} <span>${c.likes || ''}</span></button>${C.state.me && !c.parent ? `<button class="linkBtn" data-creply="${C.esc(c.id)}" data-cwho="${C.esc(c.who)}">답글</button>` : ''}${c.author === me || p.owner === me ? `<button class="peel" data-cdel="${C.esc(c.id)}">지우기</button>` : C.state.me ? `<button class="peel" data-crep="${C.esc(c.id)}" aria-label="댓글 신고">신고</button>` : ''}</div></div></div>`).join('') : '<div class="cmE"><b>아직 댓글이 없어요</b><p>첫 댓글은 오래 기억에 남아요.</p></div>'}</div>${C.state.me && !list.some((c) => c.author === me) && p.owner !== me ? `<div class="cmQ" role="group" aria-label="빠른 댓글">${CMQ.map((t, i) => `<button type="button" data-cq="${i}">${t}</button>`).join('')}</div>` : ''}${C.state.me ? `<form id="cmForm" class="cmBar"><label for="cmIn" hidden></label>${face('face', me, C.state.me.shirt, C.state.me.hair)}<input id="cmIn" maxlength="100" autocomplete="off" aria-label="댓글 (100자)" placeholder="${C.esc(p.name)}님에게 따뜻한 한마디"><small id="cmN"></small><button type="submit" aria-label="댓글 남기기" disabled>${C.ic('send')}</button></form>` : '<div class="cmG"><p>내 방을 만들면 댓글을 남길 수 있어요. 다 만들면 이 글로 다시 데려다줄게요.</p><button type="button" class="btn primary" id="cmMk">내 방 만들고 댓글 남기기</button></div>'}`;
  if (C.$('cmMk')) C.$('cmMk').onclick = () => { keepPost(p); C.closeSheet(); closeFeed(); C.join('먼저 미니미를 골라요'); };
  for (const b of C.sheetExtra.querySelectorAll('[data-cq]')) b.onclick = () => { const i = C.$('cmIn'), g = C.$('cmForm'); if (!i || !g) return; for (const x of C.sheetExtra.querySelectorAll('[data-cq]')) x.disabled = true; i.value = CMQ[+b.dataset.cq]; g.requestSubmit(); };
  const f = C.$('cmForm'); if (f) f.addEventListener('submit', async (e) => { e.preventDefault(); const v = C.$('cmIn').value.trim(); if (!v) return; f.querySelector('button[type=submit]').disabled = true; try { await C.store.addComment(p.id, C.state.me.name, v, replyTo); mentionNotify(v); p.comments++; if (art) art.querySelector('[data-cm] b').textContent = p.comments; openComments(p, art); } catch (err) { f.querySelector('button[type=submit]').disabled = false; C.toast(String(err && err.message || '').includes('row-level') ? '이 글에는 댓글을 남길 수 없어요' : '댓글을 남기지 못했어요'); } });
  if (C.$('cmIn')) { const i = C.$('cmIn'), up = () => { f.querySelector('button[type=submit]').disabled = !i.value.trim(); C.$('cmN').textContent = i.value.length >= 80 ? 100 - i.value.length : ''; }; i.addEventListener('input', up); mentionPicker(i); } if (C.fillFaces) C.fillFaces(C.sheetExtra);
  let replyTo = null;
  for (const b of C.sheetExtra.querySelectorAll('[data-csort]')) b.onclick = () => { cmSort = b.dataset.csort; openComments(p, art); };
  for (const b of C.sheetExtra.querySelectorAll('[data-creply]')) b.onclick = () => { replyTo = b.dataset.creply; const i = C.$('cmIn'); const lab = C.sheetExtra.querySelector('label[for=cmIn]'); if (lab) lab.hidden = false; if (lab) lab.innerHTML = `${C.esc(b.dataset.cwho)}님에게 답글 <button type="button" class="linkBtn" id="cmCancel">취소</button>`; const cc = C.$('cmCancel'); if (cc) cc.onclick = () => { replyTo = null; lab.hidden = true; i.value = ''; }; i.value = `@${b.dataset.cwho.replace(/\s/g, '')} `; i.focus(); };
  for (const row of C.sheetExtra.querySelectorAll('.cmList .cm')) { let last = 0; row.addEventListener('pointerup', (e) => { if (e.target.closest('button,a')) return; const now = Date.now(); if (now - last < 300) { last = 0; const b = row.querySelector('[data-clike]'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); const h = document.createElement('span'); h.className = 'cmPop'; h.setAttribute('aria-hidden', 'true'); h.textContent = '♥'; row.appendChild(h); setTimeout(() => h.remove(), 700); } else last = now; }); }
  for (const b of C.sheetExtra.querySelectorAll('[data-clike]')) b.onclick = async () => { if (!C.state.me) return C.toast('내 방을 만들면 누를 수 있어요'); const on = b.getAttribute('aria-pressed') !== 'true', sp = b.querySelector('span'), n = (+sp.textContent || 0) + (on ? 1 : -1); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on); b.firstChild.textContent = on ? '♥ ' : '♡ '; sp.textContent = n || ''; try { await C.store.likeComment(b.dataset.clike, on); } catch (e) { C.toast('누르지 못했어요'); } };
  for (const t of C.sheetExtra.querySelectorAll('[data-at]')) t.onclick = () => goAt(t.dataset.at);
  for (const t of C.sheetExtra.querySelectorAll('.cm [data-tag]')) t.onclick = () => { C.closeSheet(); fd.tag = t.dataset.tag; fd.mode = 'tag'; fd.owner = null; fd.group = null; render(); };
  for (const b of C.sheetExtra.querySelectorAll('[data-crep]')) b.onclick = () => askReport('comment', b.dataset.crep, '이 댓글');
  for (const b of C.sheetExtra.querySelectorAll('[data-cdel]')) b.onclick = async () => { b.disabled = true; try { await C.store.deleteComment(b.dataset.cdel); p.comments = Math.max(0, p.comments - 1); if (art) art.querySelector('[data-cm] b').textContent = p.comments; openComments(p, art); } catch (e) { b.disabled = false; C.toast('지우지 못했어요'); } };
}
const pinBtn = (p) => (C.store.supports.profile && !p.group ? `<div class="actions"><button class="btn" id="mPin">${C.pinned() === p.id ? '프로필 고정 풀기' : '내 프로필에 고정'}</button></div>` : '');
function bmButtons() { return `${C.state.me && C.store.bookmark ? `<button class="btn" id="mSave">${fd.saved && fd.saved.has(curP.id) ? '저장 취소' : '저장'}</button>` : ''}<button class="btn" id="mLink">링크 복사</button>`; }
let curP = null;
function bindBm(p) {
  if (C.$('mPin')) C.$('mPin').onclick = async () => { const on = C.pinned() !== p.id; try { await C.pin(on ? p.id : ''); C.closeSheet(); C.toast(on ? '프로필 맨 위에 고정했어요' : '고정을 풀었어요'); } catch (e) { C.toast('고정하지 못했어요'); } };
  if (C.$('mSave')) C.$('mSave').onclick = async () => { fd.saved = fd.saved || new Set(); fd.savedF = fd.savedF || new Map(); const on = !fd.saved.has(p.id);
    if (on) { const fs = [...new Set([...fd.savedF.values()].filter(Boolean))].sort(); C.openSheet('어느 폴더에 저장할까요?', '폴더 없이 저장해도 돼요.', `<div class="chipPick">${fs.map((f) => `<button data-sf="${C.esc(f)}">${C.esc(f)}</button>`).join('')}</div><input id="sfNew" class="txtIn" maxlength="12" placeholder="새 폴더 이름 (12자)"><div class="actions"><button class="btn" id="sfNone">폴더 없이</button><button class="btn primary" id="sfNewGo">저장</button></div>`);
      const go = async (f) => { try { await C.store.bookmark(p.id, true, f); fd.saved.add(p.id); fd.savedF.set(p.id, f); C.closeSheet(); C.toast(`${f ? `'${f}' 폴더에 ` : ''}저장했어요`); } catch (e) { C.toast('저장하지 못했어요'); } };
      for (const b of C.sheetExtra.querySelectorAll('[data-sf]')) b.onclick = () => go(b.dataset.sf); C.$('sfNone').onclick = () => go(''); C.$('sfNewGo').onclick = () => go(C.$('sfNew').value.trim().slice(0, 12)); return; }
    try { await C.store.bookmark(p.id, on); if (on) fd.saved.add(p.id); else { fd.saved.delete(p.id); fd.savedF.delete(p.id); } C.closeSheet(); C.toast(on ? '저장했어요. 피드 \'모두\'의 \'저장한 글\'에서 모아 볼 수 있어요' : '저장을 취소했어요'); if (!on && fd.mode === 'saved') render(); } catch (e) { C.toast('저장하지 못했어요'); } };
  C.$('mLink').onclick = () => sendPost(p.id, p.name);
}
function moreMenu(p, art) {
  const me = C.store.info().uid === p.owner; curP = p;
  if (me) {
    if (C.store.supports.talk && p.kind !== 'video') { C.openSheet('내 글', '', `${C.audSeg(p.aud || 'all', 'edAu', '누가 볼 수 있나요?')}<div class="actions"><button class="btn" id="mDel">이 글 지우기</button><button class="btn primary" id="mEd">고치고 꾸미기</button></div>${pinBtn(p)}<div class="actions">${bmButtons()}</div>`); bindBm(p); C.$('mEd').onclick = () => { C.closeSheet(); T.openWrite({ edit: p, onDone: () => { C.toast('고쳤어요'); render(p.id); } }); }; }
    else {
    C.openSheet('내 글', '', `<label class="lab" for="edCap">설명 고치기 (150자)</label><input id="edCap" class="txtIn" maxlength="150" value="${C.esc(p.caption || '')}"><label class="dySecret" style="margin:8px 0"><input type="checkbox" id="edFr" ${p.friendsOnly ? 'checked' : ''}> 🔒 열쇠친구만 보기</label><div class="actions"><button class="btn" id="mDel">이 글 지우기</button><button class="btn primary" id="mEd">설명 저장</button></div><div class="actions">${bmButtons()}</div>`); bindBm(p);
    mentionPicker(C.$('edCap')); }
    if (C.$('edAu')) C.bindAud('edAu', async (v) => { if (v === 'me' && p.kind !== 'text') { C.toast('나만 보기는 사진 없는 글에만 쓸 수 있어요'); return moreMenu(p, art); } try { await C.store.setAud(p.id, v); p.aud = v; p.friendsOnly = v === 'friends'; const tm = art && art.querySelector('header time'); if (tm) tm.textContent = C.ago(p.at) + (v === 'friends' ? ' · 열쇠친구만' : v === 'me' ? ' · 나만' : ''); C.toast({ all: '이제 모두 볼 수 있어요', friends: '이제 열쇠친구만 볼 수 있어요', me: '이제 나만 볼 수 있어요' }[v]); } catch (e) { C.toast('바꾸지 못했어요'); moreMenu(p, art); } });
    if (C.$('edFr')) C.$('edFr').onchange = async (e) => { const fr = e.target.checked; try { await C.store.setAudience(p.id, fr ? 'friends' : 'all'); p.friendsOnly = fr; const sm = art && art.querySelector('.fdCap small'); if (sm) sm.textContent = C.ago(p.at) + (fr ? ' · 🔒 열쇠친구만' : ''); C.toast(fr ? '이제 열쇠친구만 볼 수 있어요' : '이제 모두 볼 수 있어요'); } catch (err) { e.target.checked = !fr; C.toast('바꾸지 못했어요'); } };
    if (C.$('edCap')) C.$('mEd').onclick = async () => { const v = C.$('edCap').value.trim().slice(0, 150); try { await C.store.editCaption(p.id, v); const old = p.caption || ''; p.caption = v; const cap = art && art.querySelector('.fdCap'); if (cap) { cap.innerHTML = tagify(v); for (const t of cap.querySelectorAll('[data-tag]')) t.onclick = () => { fd.tag = t.dataset.tag; fd.mode = 'tag'; fd.owner = null; fd.group = null; render(); }; for (const t of cap.querySelectorAll('[data-at]')) t.onclick = () => goAt(t.dataset.at); } const newAt = (v.match(/@\S+/g) || []).filter((x) => !old.includes(x)).join(' '); if (newAt) mentionNotify(newAt); C.closeSheet(); C.toast('설명을 고쳤어요'); } catch (e) { C.toast('고치지 못했어요'); } };
    C.$('mDel').onclick = () => { C.openSheet('정말 지울까요?', '지운 글은 되돌릴 수 없어요.', '<div class="actions"><button class="btn primary" id="mDelYes">지우기</button></div>'); C.$('mDelYes').onclick = async () => { try { await C.store.deletePost(p.id, p.path, p.thumb, p.picPaths); C.closeSheet(); fd.items = fd.items.filter((x) => x.id !== p.id); art.remove(); C.toast('지웠어요'); } catch (e) { C.toast('지우지 못했어요'); } }; };
  } else {
    C.openSheet(`${p.name}님`, '', `<div class="actions">${bmButtons()}</div><div class="actions"><button class="btn" id="mRoom">방 가기</button><button class="btn" id="mBlock">차단하기</button><button class="btn" id="mRep">신고하기</button></div>`); bindBm(p);
    C.$('mRep').onclick = () => askReport('post', p.id, `${p.name}님의 글`);
    C.$('mRoom').onclick = () => { C.closeSheet(); closeFeed(); C.goRoom(p.owner); };
    C.$('mBlock').onclick = () => askBlock(p.owner, p.name, () => { fd.items = fd.items.filter((x) => x.owner !== p.owner); render(); });
  }
}
const REASONS = ['스팸', '욕설·괴롭힘', '음란물', '폭력·위험', '사칭', '기타'];
export function askReport(kind, target, label) {
  if (!C.store.supports.report) return C.toast('신고는 정식 사이트에서 할 수 있어요');
  C.openSheet('신고하기', `${label}을(를) 신고하는 이유를 골라 주세요. 신고한 사람은 상대에게 알려지지 않아요.`, `<div class="juke">${REASONS.map((r) => `<button data-rr="${r}">${r}</button>`).join('')}</div>`);
  for (const b of C.sheetExtra.querySelectorAll('[data-rr]')) b.onclick = async () => { for (const x of C.sheetExtra.querySelectorAll('[data-rr]')) x.disabled = true; b.textContent = '보내는 중…'; try { await C.store.report(kind, target, b.dataset.rr); C.closeSheet(); C.toast('신고를 받았어요. 확인할게요'); } catch (e) { C.toast('신고하지 못했어요'); for (const x of C.sheetExtra.querySelectorAll('[data-rr]')) { x.disabled = false; x.textContent = x.dataset.rr; } } };
}
export function askBlock(id, name, after) {
  C.openSheet(`${name}님을 차단할까요?`, '차단하면 서로의 피드·방명록·댓글이 안 보이고, 그 사람은 내 방에 쪽지와 댓글을 남길 수 없어요. 차단 목록에서 언제든 풀 수 있어요.', '<div class="actions"><button class="btn primary" id="bYes">차단하기</button></div>');
  C.$('bYes').onclick = async () => { try { await C.store.block(id); C.state.blocked.add(id); C.closeSheet(); C.toast(`${name}님을 차단했어요`); if (after) after(); } catch (e) { C.toast('차단하지 못했어요'); } };
}
export async function openBlockList() {
  C.openSheet('차단 목록', '차단을 풀면 다시 서로의 글이 보여요.', '<p class="muted">불러오는 중…</p>');
  const ids = [...blocked()]; if (!ids.length) { C.sheetExtra.innerHTML = '<div class="emS" style="--e:#e4e9fb" aria-hidden="true"><span class="sw sw-plant"></span><span class="sw sw-sofa"></span><span class="sw sw-lamp"></span></div><p class="scN">차단한 사람이 없어요.<br>불편한 사람은 그 방의 더 보기에서 차단할 수 있어요.</p>'; return; }
  let rooms = []; try { rooms = await Promise.all(ids.map((id) => C.store.getRoom(id).catch(() => null))); } catch (e) {}
  C.sheetExtra.innerHTML = `<div class="blkList">${ids.map((id, i) => `<div class="blk"><b>${C.esc((rooms[i] && rooms[i].name) || '알 수 없음')}</b><button class="btn" data-unb="${C.esc(id)}">차단 풀기</button></div>`).join('')}</div>`;
  for (const b of C.sheetExtra.querySelectorAll('[data-unb]')) b.onclick = async () => { try { await C.store.unblock(b.dataset.unb); C.state.blocked.delete(b.dataset.unb); openBlockList(); C.toast('차단을 풀었어요'); } catch (e) { C.toast('풀지 못했어요'); } };
}

// ───────── 올리기 ─────────
// Day 565: 사진이 없어도 — 내 미니미가 들어간 카드 본보기로 바로 한 장
const cardRow = () => `<div class="ucW"><b>사진이 없어도 돼요</b><small>내 미니미가 들어간 카드로 바로 만들어요</small><div class="ucR">${C.cards.list().map(([k, n]) => `<button type="button" data-uc="${k}"><span></span>${n}</button>`).join('')}</div></div>`;
function bindCards(box, up) { const L = [...box.querySelectorAll('[data-uc]')]; L.forEach((b, i) => { setTimeout(() => { if (b.isConnected) C.cards.thumb(b.dataset.uc, b.firstChild); }, 60 + i * 90); b.onclick = async () => { const f = await C.cards.open(b.dataset.uc); if (!f) return; if (up) openUpload(null); if (C.$('upForm')) onPick.call({ files: [f] }); }; }); }
let pending = null;
// Day 598: 손님이 보던 글을 기억해 두었다가, 방을 만들면 그 글로 돌아와 댓글·좋아요를 남겨요
function keepPost(p, like) { try { const o = JSON.parse(localStorage.getItem('doory.bp') || 'null'), l = like || (o && o.i === p.id && o.l) ? 1 : 0; localStorage.setItem('doory.bp', JSON.stringify({ i: p.id, n: p.name, l, t: Date.now() })); } catch (e) { /* 기억 못 해도 괜찮아요 */ } }
function wantRoom(p, why) { C.openSheet(`${why} 내 방이 필요해요`, `방을 다 만들면 ${p.name}님 글로 다시 데려다줄게요. 좋아요도 그때 전해져요.`, '<button type="button" class="btn primary whM" id="wrMk">내 방 만들기</button><div class="whA"><button type="button" id="wrNo">더 둘러볼게요</button></div>'); C.$('wrMk').onclick = () => { C.closeSheet(); closeFeed(); C.join('먼저 미니미를 골라요'); }; C.$('wrNo').onclick = () => C.closeSheet(); }
function sentToast(n, id) { const ok = id && !window.__toss; C.toast(n ? `올렸어요! 불린 친구 ${n}명에게 알렸어요` : ok ? '올렸어요! 친구에게도 보여 줄까요?' : '올렸어요!', ok ? { label: '친구에게 보내기', ms: 10000, run: () => sendPost(id, C.state.me.name) } : undefined); }
// Day 597: 지워졌거나 열쇠친구만 보는 글의 링크로 왔을 때 — 막다른 길 대신 갈 곳을 보여 줘요
async function goneOne(list, seq) { let w = null; try { w = await C.inviter(true); } catch (e) { /* 이름 없이 */ } if (seq !== rSeq) return; const me = C.state.me; C.$('fdSub').hidden = true; list.innerHTML = `<div class="feX"><div class="feP" aria-hidden="true"><i class="vbA vb-dori"></i><span class="feS b"><i class="vbA vb-photo"></i></span></div><b>이 글은 지금 볼 수 없어요</b><p>${me ? '글쓴이가 지웠거나 열쇠친구에게만 보이는 글이에요.' : '글쓴이가 지웠거나 열쇠친구에게만 보이는 글이에요. 그래도 방은 놀러 갈 수 있어요.'}</p>${w ? `<button type="button" class="btn primary" id="goV">${C.esc(w.n)}님 방에 놀러 가기</button>` : ''}<button type="button" class="btn ${w ? '' : 'primary'}" id="goM">${me ? '다른 글 보기' : '내 방 만들기'}</button></div>${recHtml()}`; if (w) C.$('goV').onclick = () => { closeFeed(); C.goRoom(w.id); }; C.$('goM').onclick = () => { if (me) { fd.mode = 'talk'; return render(); } closeFeed(); C.join('먼저 미니미를 골라요'); }; for (const b of list.querySelectorAll('[data-rec]')) b.onclick = () => { closeFeed(); C.goRoom(b.dataset.rec); }; }
async function sendPost(id, name) { const u = C.store.postUrl(id); try { if (navigator.share) { await navigator.share({ title: `${name}님의 글 · 도어리`, text: '도어리에 글을 올렸어요. 누르면 바로 보여요!', url: u }); return; } await navigator.clipboard.writeText(u); C.toast('링크를 복사했어요. 친구에게 붙여 넣어 주세요'); } catch (e) { if (e && e.name === 'AbortError') return; C.openSheet('링크', '아래 주소를 길게 눌러 복사하세요.', `<input class="txtIn" readonly value="${C.esc(u)}">`); } }
function write(target) {
  if (!C.store.supports.talk) return openUpload(target);
  const g = target && target.group ? target.group : fd.mode === 'group' ? fd.group : null;
  T.openWrite({ start: target && target.start, title: target && target.topic ? '게시판에 붙이기' : '', group: g, onVideo: (f) => { openUpload(g ? { group: g } : null); onPick.call({ files: [f] }); }, topic: target && target.topic ? target.topic : fd.mode === 'talk' && !g ? fd.topic : '', onDone: async (t, id) => { const n = await mentionNotify(t); sentToast(n, g ? '' : id); if (C.onPosted) C.onPosted(); if (target && target.after) return target.after(); if (!g) { fd.mode = 'talk'; fd.owner = null; fd.tag = null; } if (fd.open) render(); else openFeed({ talk: true }); } });
}
const toReel = (id) => { fd.mode = 'all'; render(id); };
function drawTalk(list, startId) {
  const gp = fd.mode === 'group' ? fd.groups.find((x) => x.id === fd.group) : null, tp = gp ? '' : fd.topic || '', vp = gp && vsPost(gp), its = fd.items.filter((x) => x !== vp); // 오늘의 고르기는 위에 크게 보여요
  list.innerHTML = `<div class="tlIn">${gp ? clubHead(gp) : ''}${!gp && C.store.supports.life ? `<div class="tpBar" role="group" aria-label="주제 고르기">${[['', '전체'], ['fans', '단골'], ...Object.entries(T.TOPICS)].map(([k, n]) => `<button data-tb="${k}" class="${tp === k ? 'on' : ''}" aria-pressed="${tp === k}">${n}</button>`).join('')}</div>` : ''}${tp === 'today' ? `<p class="tpQ">${T.askOf()}</p>` : ''}${gp && !gp.joined ? '' : T.composeBar()}${T.timeline(its, tagify)}${its.length ? '' : gp ? `<p class="fdEmpty">${gp.joined ? '모임의 첫 글을 남겨 보세요.' : '아직 올라온 글이 없어요. 들어와서 첫 글을 남겨 보세요.'}</p>${gp.joined ? cardRow() : ''}` : `<p class="fdEmpty">${tp === 'fans' ? '단골인 방의 글이 여기 모여요. 이웃 방에서 ‘단골 되기’를 눌러 보세요.' : '아직 글이 없어요. 첫 글을 써 보세요.'}</p>`}</div><div class="fdMore" id="fdMore" aria-hidden="true"></div>`;
  for (const b of list.querySelectorAll('[data-tb],[data-tp]')) b.onclick = () => { fd.topic = b.dataset.tb !== undefined ? b.dataset.tb : b.dataset.tp; render(); }; { const o = list.querySelector('.tpBar .on'); if (o) o.parentElement.scrollLeft = Math.max(0, o.offsetLeft - 120); } for (const a of list.querySelectorAll('[data-pid]')) { const p = fd.items.find((x) => x.id === a.dataset.pid); if (p) T.bindPoll(a, p); }
  if (C.$('tlNew')) C.$('tlNew').onclick = () => write(); bindItems(list); T.wire(list, gp ? (id) => { fd.postId = id; fd.mode = 'one'; render(); } : toReel); if (gp) { bindCards(list, 1); bindClub(gp, list); } C.fillFaces(list); fd.done = fd.items.length < 30; fd.oldest = Math.min(...fd.items.map((x) => x.at));
  if (moreObs) moreObs.disconnect(); moreObs = new IntersectionObserver((e) => { if (e[0].isIntersecting) loadMore(); }, { root: list, rootMargin: '0px 0px 600px 0px' }); moreObs.observe(C.$('fdMore'));
  if (startId) { const t = list.querySelector(`[data-pid="${CSS.escape(startId)}"]`); if (t) t.scrollIntoView({ block: 'center' }); }
}
export const openWritePost = (topic, after) => write(typeof topic === 'string' ? { topic, after } : undefined);
export const postCard = (p) => T.card(p, (t) => C.esc(t));
function openUpload(target) {
  if (!C.state.me) { closeFeed(); return C.join('영상·사진을 올릴 내 방부터 만들어요'); }
  fd.upStory = false; fd.uploadTo = target || (fd.mode === 'group' && fd.group ? { group: fd.group } : null);
  const gname = fd.uploadTo && fd.uploadTo.group ? (fd.groups.find((g) => g.id === fd.uploadTo.group) || {}).name : '';
  C.openSheet('사진·영상 올리기', gname ? `'${gname}' 그룹에 올라가요.` : '피드에 남기거나 스토리로 하루만 보여 줘요.', `<div id="upBox"><button type="button" class="upDrop" id="upPick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6.500" width="14" height="13" rx="2.800"/><circle cx="8" cy="11" r="1.500"/><path d="M3.500 17.500l4-3.500 3 2.500 2.500-2 4 3.500M7.500 3.500h10a3 3 0 013 3v9"/></svg><b>앨범에서 고르기</b><span>사진은 바로, 세로 영상은 ${MAX_SEC}초·${MAX_MB}MB까지</span></button>${cardRow()}</div><div id="upForm"></div>`); bindCards(C.$('upBox'));
  const pick = () => { const i = C.$('mediaInput'); i.value = ''; i.click(); }, dz = C.$('upPick'); dz.onclick = pick; dz.ondragover = (e) => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over'); dz.ondrop = (e) => { e.preventDefault(); dz.classList.remove('over'); if (e.dataTransfer.files[0]) onPick.call({ files: e.dataTransfer.files }); };
}
async function onPick() {
  const f = this.files && this.files[0]; if (!f) return;
  const isVideo = f.type.startsWith('video/');
  if (isVideo) {
    if (f.size > MAX_MB * 1024 * 1024) return C.toast(`영상은 ${MAX_MB}MB까지 올릴 수 있어요`);
    let vw = 0, vh = 0; const dur = await new Promise((res) => { const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => { vw = v.videoWidth; vh = v.videoHeight; res(v.duration); URL.revokeObjectURL(v.src); }; v.onerror = () => res(NaN); v.src = URL.createObjectURL(f); });
    if (!(dur > 0)) return C.toast('이 영상은 열 수 없어요. mp4로 올려 주세요');
    if (dur > MAX_SEC + 0.5) return C.toast(`이 영상은 ${Math.round(dur)}초예요. ${MAX_SEC}초까지 올릴 수 있어서, 휴대폰 사진 앱에서 잘라 주세요`);
    pending = { kind: 'video', blob: f, preview: URL.createObjectURL(f), info: { dur, mb: f.size / 1048576, vw, vh } };
    pending.thumbBlob = await videoThumb(pending.preview).catch(() => null);
  } else if (f.type.startsWith('image/')) {
    const blob = f.done ? f : await shrink(f); if (!blob) return C.toast('이 파일은 사진으로 열 수 없어요');
    pending = { kind: 'photo', blob, preview: URL.createObjectURL(blob) };
  } else return C.toast('영상이나 사진만 올릴 수 있어요');
  const inGroup = fd.uploadTo && fd.uploadTo.group;
  if (!C.$('upForm')) return; C.$('upBox').hidden = true; const seg = (n, l, cls = '') => `<div class="upSeg ${cls}" role="radiogroup" aria-label="${n}">${l.map(([nm, v, t, d, id], i) => `<label><input type="radio" name="${nm}" value="${v}"${id ? ` id="${id}"` : ''}${i ? '' : ' checked'}><span><b>${t}</b>${d ? `<small>${d}</small>` : ''}</span></label>`).join('')}</div>`;
  C.$('upForm').innerHTML = `<div class="upPrev2"><i style="background-image:url(${pending.kind === 'video' ? '' : pending.preview})"></i>${pending.kind === 'video' ? `<video src="${pending.preview}" muted playsinline autoplay loop></video>` : `<img src="${pending.preview}" alt="올릴 사진 미리보기"><button type="button" class="alDc" id="upDc"><i class="sw sw-easel" aria-hidden="true"></i>꾸미기</button>`}<button type="button" id="upRe">다시 고르기</button></div><form id="upF" class="upF">${seg('어디에 올릴까요', inGroup ? [['upW', 'post', '그룹 피드', '']] : [['upW', 'post', '피드', '계속 남아요'], ['upW', 'story', '스토리', '24시간 뒤 사라져요']], inGroup ? 'one' : '')}<div class="upCapB"><textarea id="upCap" maxlength="150" rows="2" aria-label="한 줄 설명 (150자)" placeholder="${pending.kind === 'video' ? '어떤 순간인가요?' : '이 사진에 얽힌 이야기를 적어요'} #태그 @친구"></textarea><small id="upN"></small></div><div class="upRow"><span>누가 볼까요</span>${seg('누가 볼까요', [['upA', 'all', '모두', ''], ['upA', 'friends', '열쇠친구', '', 'upFriends']], 'sm')}</div><div class="upRow" id="upBgR"><label for="upBgm">배경음</label><select id="upBgm"><option value="">${pending.kind === 'video' ? '영상 소리 그대로' : '없음'}</option>${C.bgmChoices().map(([k, n]) => `<option value="${k}">${C.esc(n)}</option>`).join('')}</select></div><button class="btn primary upGo" type="submit">피드에 올리기</button></form>`;
  if (C.$('upDc')) C.$('upDc').onclick = async () => { const r = await C.deco(pending.blob); if (!r || !pending || !C.$('upDc')) return; URL.revokeObjectURL(pending.preview); pending.blob = r; pending.preview = URL.createObjectURL(r); const q = C.$('upForm').querySelector('.upPrev2'); q.querySelector('img').src = pending.preview; q.firstElementChild.style.backgroundImage = `url(${pending.preview})`; };
  C.$('upRe').onclick = () => C.$('upPick').click(); const cap = C.$('upCap'), lab = () => { const st = (C.$('upF').querySelector('input[name=upW]:checked') || {}).value === 'story'; C.$('upF').querySelector('.upGo').textContent = st ? '스토리에 올리기' : inGroup ? '그룹에 올리기' : '피드에 올리기'; C.$('upBgR').hidden = st; }; for (const r of C.$('upF').querySelectorAll('input[name=upW]')) { r.onchange = lab; if (fd.upStory && r.value === 'story') r.checked = true; } lab(); cap.addEventListener('input', () => { cap.style.height = 'auto'; cap.style.height = cap.scrollHeight + 'px'; C.$('upN').textContent = cap.value.length > 100 ? `${cap.value.length} / 150` : ''; });
  if (pending.info) { const { dur, mb, vw, vh } = pending.info, tall = vh > vw, sq = vw && Math.abs(vw - vh) < 20; const box = document.createElement('p'); box.className = 'upInfo'; box.innerHTML = `${Math.round(dur)}초 / ${MAX_SEC}초 · ${mb.toFixed(1)}MB / ${MAX_MB}MB${vw ? ` · ${vw}×${vh}` : ''}<br>${tall ? '세로 영상이라 꽉 차게 보여요' : sq ? '정사각형 영상이에요' : '가로 영상이라 위아래가 비어 보일 수 있어요'}`; C.$('upF').before(box); }
  C.$('upF').addEventListener('submit', doUpload); if (C.$('upCap')) mentionPicker(C.$('upCap'));
}
function videoThumb(src) {
  return new Promise((res) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = src; let done = false; const fin = (b) => { if (!done) { done = true; res(b); } };
    setTimeout(() => fin(null), 5000);
    v.onloadeddata = () => { try { v.currentTime = Math.min(0.3, (v.duration || 1) / 2); } catch (e) { fin(null); } };
    v.onseeked = () => { try { const w = 360, h = Math.round((v.videoHeight / v.videoWidth) * w) || 640; const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(v, 0, 0, w, h); c.toBlob((b) => fin(b), 'image/jpeg', 0.72); } catch (e) { fin(null); } };
    v.onerror = () => fin(null); });
}
async function shrink(file) {
  const url = URL.createObjectURL(file); const img = new Image();
  const ok = await new Promise((res) => { img.onload = () => res(true); img.onerror = () => res(false); img.src = url; }); if (!ok) return null;
  const W = Math.min(1080, img.width), H = Math.round(img.height * W / img.width), c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(img, 0, 0, W, H); URL.revokeObjectURL(url);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', 0.85));
}
async function doUpload(e) {
  e.preventDefault(); if (!pending) return;
  const btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; btn.textContent = '올리는 중…';
  const where = (e.target.querySelector('input[name=upW]:checked') || {}).value || 'post', caption = C.$('upCap').value.trim();
  try {
    let bar = e.target.querySelector('.upBar'); if (!bar) { bar = document.createElement('div'); bar.className = 'upBar'; bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', '올리는 중'); bar.innerHTML = '<i></i><span></span>'; btn.before(bar); }
    const mb = (pending.blob.size / 1048576).toFixed(1), t0 = Date.now();
    const path = await C.store.uploadMedia(pending.blob, pending.kind, (f) => { const pct = Math.round(f * 100); btn.textContent = `올리는 중… ${pct}%`; bar.querySelector('i').style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct); const el = (Date.now() - t0) / 1000, left = f > 0.05 ? Math.max(0, Math.round(el / f - el)) : null; bar.querySelector('span').textContent = `${mb}MB · ${pct}%${left != null && pct < 100 ? ` · 약 ${left}초 남음` : ''}`; });
    bar.querySelector('span').textContent = '거의 다 됐어요…';
    let newId = ''; let thumb = ''; if (where !== 'story' && pending.kind === 'video' && pending.thumbBlob) { try { thumb = await C.store.uploadMedia(pending.thumbBlob, 'photo'); } catch (e) {} }
    if (where === 'story') { await C.store.addStory({ kind: pending.kind, path, caption, audience: C.$('upFriends') && C.$('upFriends').checked ? 'friends' : 'all' }); C.toast('스토리를 올렸어요. 24시간 동안 보여요'); }
    else { const g0 = fd.uploadTo && fd.uploadTo.group, priv = !!(C.$('upFriends') && C.$('upFriends').checked), nid = await C.store.createPost({ kind: pending.kind, path, caption, thumb, group: fd.uploadTo && fd.uploadTo.group, bgm: (C.$('upBgm') || {}).value || '', audience: C.$('upFriends') && C.$('upFriends').checked ? 'friends' : 'all' }); const n = await mentionNotify(caption); sentToast(n, g0 || priv ? '' : nid); if (!g0) newId = nid; }
    pending = null; C.closeSheet(); if (C.onPosted) C.onPosted(); if (fd.open && newId) { fd.owner = null; fd.tag = null; toReel(newId); } else if (fd.open) render(); else openFeed();
  } catch (err) { const ub = e.target.querySelector('.upBar'); if (ub) ub.remove(); btn.disabled = false; btn.textContent = '올리기'; C.toast(/size|exceed|large/i.test(String(err && err.message)) ? `${MAX_MB}MB보다 큰 파일은 올릴 수 없어요` : '올리지 못했어요. 잠시 뒤 다시 해 보세요'); }
}

// ───────── 스토리 ─────────
async function loadStories() {
  const st = C.$('fdStories');
  try { fd.stories = vis(await C.store.listStories()); } catch (e) { fd.stories = []; }
  const by = new Map(); for (const s of fd.stories) { if (!by.has(s.owner)) by.set(s.owner, []); by.get(s.owner).push(s); }
  const me = C.store.info().uid, mine = by.get(me);
  const seen = seenStories();
  const others = [...by.entries()].filter(([o]) => o !== me).sort((a, b) => (allSeen(a[1], seen) ? 1 : 0) - (allSeen(b[1], seen) ? 1 : 0));
  st.innerHTML = `<button class="stBub mine" id="stMine">${ava(C.state.me ? C.state.me.name : '나', C.state.me && C.state.me.shirt, null, me)}<i>${mine ? '' : '＋'}</i><span>내 스토리</span></button>` + others.map(([o, l]) => `<button class="stBub ${allSeen(l, seen) ? 'seen' : ''}" data-st="${C.esc(o)}">${ava(l[0].name, l[0].shirt, l[0].hair, o)}<span>${C.esc(l[0].name)}</span></button>`).join('');
  C.$('stMine').onclick = () => { if (mine) return openStory(me); openUpload(); fd.upStory = true; };
  for (const b of st.querySelectorAll('[data-st]')) b.onclick = () => openStory(b.dataset.st);
}
const seenStories = () => { try { return new Set(JSON.parse(localStorage.getItem('doory.storySeen') || '[]')); } catch (e) { return new Set(); } };
const allSeen = (l, seen) => l.every((s) => seen.has(s.id));
function markSeen(id) { try { const s = seenStories(); s.add(id); localStorage.setItem('doory.storySeen', JSON.stringify([...s].slice(-300))); } catch (e) {} }
let stT = null, stList = [], stI = 0;
export async function openStory(owner, opt = {}) {
  if (opt.hl) { let l = []; try { l = await C.store.listHighlights(owner); } catch (e) {} stList = l; if (!stList.length) { if (C.store.info().uid !== owner) return C.toast('아직 하이라이트가 없어요'); C.openSheet('하이라이트', '', '<div class="emS" style="--e:#fff0c2" aria-hidden="true"><span class="sw sw-lamp"></span><span class="sw sw-rainbow"></span><span class="sw sw-moonlamp"></span></div><p class="scN">하루면 사라지는 스토리를<br>별을 눌러 모아 두는 곳이에요.</p><div class="actions"><button type="button" class="btn primary" id="hlGo">스토리 올리기</button></div>'); C.$('hlGo').onclick = () => { C.closeSheet(); openUpload(); fd.upStory = true; }; return; } stI = 0; const sv = C.$('storyView'); sv.hidden = false; return showStory(); }
  if (!fd.stories.length) { try { fd.stories = vis(await C.store.listStories()); } catch (e) {} }
  stList = fd.stories.filter((s) => s.owner === owner); if (!stList.length) return C.toast('스토리가 없어요');
  stI = 0; const sv = C.$('storyView'); sv.hidden = false; showStory();
}
export async function hasStory(owner) { try { if (!fd.storiesAt || Date.now() - fd.storiesAt > 60000) { fd.stories = vis(await C.store.listStories()); fd.storiesAt = Date.now(); } } catch (e) { return false; } return fd.stories.some((s) => s.owner === owner); }
function showStory() {
  clearTimeout(stT); const s = stList[stI], sv = C.$('storyView'); if (!s) return closeStory();
  markSeen(s.id); const me = C.store.info().uid === s.owner; if (!me && C.state.me && C.store.viewStory) C.store.viewStory(s.id, C.state.me.name).catch(() => {});
  sv.innerHTML = `${s.kind === 'video' ? '' : `<div class="fdBg" style="background-image:url(&quot;${C.esc(s.url)}&quot;)"></div>`}<div class="svBars">${stList.map((_, i) => `<i class="${i < stI ? 'done' : i === stI ? 'now' : ''}"><b></b></i>`).join('')}</div><header class="svTop">${ava(s.name, s.shirt, s.hair, s.owner)}<b>${C.esc(s.name)}</b><small>${C.esc(C.ago(s.at))}</small>${me ? '<button class="fdIcon" id="svDel" aria-label="스토리 지우기">' + C.ic('trash') + '</button>' : C.state.me ? '<button class="fdIcon" id="svRep" aria-label="스토리 신고">' + C.ic('flag') + '</button>' : ''}<button class="fdIcon" id="svClose" aria-label="스토리 닫기">${C.ic('xx')}</button></header>${s.kind === 'video' ? `<video src="${C.esc(s.url)}" playsinline autoplay muted></video>` : `<img src="${C.esc(s.url)}" alt="${C.esc(s.caption || s.name + '님의 스토리')}">`}${s.caption ? `<p class="svCap">${C.esc(s.caption)}</p>` : ''}<button class="svNav prev" aria-label="이전"></button><button class="svNav next" aria-label="다음"></button>`;
  C.$('svClose').onclick = closeStory; if (C.$('svRep')) C.$('svRep').onclick = () => { clearTimeout(stT); askReport('story', s.id, `${s.name}님의 스토리`); }; if (me) C.$('svDel').onclick = async () => { try { await C.store.deleteStory(s.id, s.path); fd.stories = fd.stories.filter((x) => x.id !== s.id); stList.splice(stI, 1); C.toast('스토리를 지웠어요'); if (!stList.length) closeStory(); else { stI = Math.min(stI, stList.length - 1); showStory(); } } catch (e) { C.toast('지우지 못했어요'); } };
  { const ft = document.createElement('div'); ft.className = 'svFoot';
    if (me) { ft.innerHTML = `<button class="svViews" id="svViews">본 사람</button> <button class="svViews" id="svHl" aria-pressed="${!!s.hl}">${s.hl ? '하이라이트에서 빼기' : '하이라이트에 담기'}</button>`; sv.appendChild(ft); C.$('svHl').onclick = async () => { try { await C.store.setHighlight(s.id, !s.hl); s.hl = !s.hl; const b = C.$('svHl'); b.textContent = s.hl ? '하이라이트에서 빼기' : '하이라이트에 담기'; b.setAttribute('aria-pressed', s.hl); C.toast(s.hl ? '하이라이트에 담았어요. 24시간이 지나도 내 방에 남아요' : '하이라이트에서 뺐어요'); } catch (e) { C.toast('바꾸지 못했어요'); } }; C.$('svViews').onclick = async () => { clearTimeout(stT); const vs = await C.store.storyViewers(s.id).catch(() => []); C.openSheet(`스토리 본 사람 ${vs.length}명`, '24시간 동안 볼 수 있어요.', vs.length ? vs.map((v) => `<div class="ilRow"><div><b>${C.esc(v.who || '이웃')}</b><span>${C.esc(C.ago(v.at))}</span></div><button class="btn" data-svgo="${C.esc(v.by)}">방 가기</button></div>`).join('') : '<p class="muted">아직 본 사람이 없어요.</p>'); for (const b of C.sheetExtra.querySelectorAll('[data-svgo]')) b.onclick = () => { C.closeSheet(); closeStory(); closeFeed(); C.goRoom(b.dataset.svgo); }; }; }
    else if (C.state.me) { ft.innerHTML = '<div class="svEmo">' + ['❤️', '😂', '😮', '👏', '🔥'].map((e) => `<button type="button" data-emo="${e}" aria-label="${e} 반응 보내기">${e}</button>`).join('') + '</div><form class="svReply" id="svReplyF"><input id="svReplyIn" maxlength="30" placeholder="답장 보내기 (쪽지로 가요)" autocomplete="off"><button class="btn primary" type="submit">보내기</button></form>'; sv.appendChild(ft); const inp = C.$('svReplyIn'); inp.onfocus = () => clearTimeout(stT);
      for (const b of ft.querySelectorAll('[data-emo]')) b.onclick = async () => { if (b.disabled) return; b.disabled = true; try { await C.store.addNote(s.owner, { who: C.state.me.name, text: `${b.dataset.emo} 스토리에 반응했어요`, c: '#ffd1dc' }); b.classList.add('sent'); C.toast(`${s.name}님에게 ${b.dataset.emo} 보냈어요`); } catch (err) { b.disabled = false; C.toast('보내지 못했어요 (방명록이 열쇠친구만일 수 있어요)'); } };
      C.$('svReplyF').onsubmit = async (e) => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; try { await C.store.addNote(s.owner, { who: C.state.me.name, text: ('💬 ' + v).slice(0, 40), c: '#c9f2dd' }); inp.value = ''; C.toast(`${s.name}님 방명록에 답장을 남겼어요`); } catch (err) { C.toast('보내지 못했어요 (방명록이 열쇠친구만일 수 있어요)'); } }; } }
  sv.querySelector('.prev').onclick = () => { stI = Math.max(0, stI - 1); showStory(); }; sv.querySelector('.next').onclick = () => { stI++; showStory(); };
  const bar = sv.querySelector('.svBars .now b'); const v = sv.querySelector('video');
  const run = (sec) => { bar.style.transition = `width ${sec}s linear`; requestAnimationFrame(() => { bar.style.width = '100%'; }); stT = setTimeout(() => { stI++; showStory(); }, sec * 1000); };
  if (v) v.onloadedmetadata = () => run(Math.min(MAX_SEC, v.duration || 5)); else run(5);
}
function closeStory() { clearTimeout(stT); const sv = C.$('storyView'); sv.hidden = true; sv.innerHTML = ''; if (fd.open && fd.mode === 'all') loadStories(); }

// ───────── 그룹 ─────────
const EMOJIS = ['🏠', '🎮', '🎵', '📷', '🌱', '🐱', '☕', '📚', '🏃', '✈️', '🎨', '💻'];
// 이모지는 저장용이고, 화면에는 우리 소품 그림으로 보여 줘요
const EMF = { '🏠': 'sofa', '🎮': 'arcade', '🎵': 'turntable', '📷': 'photobooth', '🌱': 'plant', '🐱': 'cat', '☕': 'cake', '📚': 'shelf', '🏃': 'bike', '✈️': 'globe', '🎨': 'easel', '💻': 'desk' }, EMN = { '🏠': '집', '🎮': '게임', '🎵': '음악', '📷': '사진', '🌱': '식물', '🐱': '동물', '☕': '먹거리', '📚': '책', '🏃': '운동', '✈️': '여행', '🎨': '그림', '💻': '일·공부' };
const emoPic = (e) => (EMF[e] ? `<span class="sw sw-${EMF[e]}" role="img" aria-label="${EMN[e]}"></span>` : C.esc(e));
const GST = [['🐱', '우리 집 귀염둥이', '강아지, 고양이, 햄스터 모두 자랑해요', ['cat', 'cattower', 'fishbowl'], '#ffe4d6'], ['📷', '오늘의 코디', '입은 옷이랑 미니미 옷을 올려요', ['hanger', 'mirror', 'photobooth'], '#ffe0ec'], ['🌱', '식집사 모임', '새잎 나면 꼭 알려 주기', ['plant', 'plantshelf', 'cactus'], '#dff3dc'], ['☕', '오늘 뭐 먹었어', '맛있던 거 하나씩만 올려요', ['snackcart', 'cake', 'popcorn'], '#fff0c9'], ['🎮', '겜친 구해요', '같이 할 사람 여기 모여라', ['arcade', 'claw', 'tv'], '#dfe6ff'], ['🎵', '새벽에 듣는 노래', '한 곡씩 놓고 가는 방', ['turntable', 'guitar', 'moonlamp'], '#e8defb']];
function starters(have) { const L = GST.filter((x) => !have.some((g) => g.name === x[1])); return L.length ? `<div class="gsW"><b>${have.length ? '이런 모임은 아직 없어요' : '이런 모임, 먼저 열어 볼래요?'}</b><p>하나 고르면 이름과 소개가 채워져요. 바꿔도 돼요.</p><div class="gsG">${L.map((x) => `<button type="button" class="gsC" data-gs="${GST.indexOf(x)}"><span class="gsP" style="background:${x[4]}">${x[3].map((k) => `<i class="sw sw-${k}"></i>`).join('')}</span><b>${x[1]}</b><small>${x[2]}</small></button>`).join('')}</div></div>` : ''; }
async function renderGroups() {
  const list = C.$('fdList'), sub = C.$('fdSub'); sub.hidden = false;
  sub.innerHTML = '<b>그룹</b><span>관심사가 같은 사람끼리 모여요</span><button class="fdChip on" id="gNew">그룹 만들기</button>';
  C.$('gNew').onclick = () => newGroup();
  try { fd.groups = await C.store.listGroups(); } catch (e) { list.innerHTML = '<p class="fdEmpty">그룹을 불러오지 못했어요.</p>'; return; }
  const g = [...fd.groups].sort((a, b) => (b.joined ? 1 : 0) - (a.joined ? 1 : 0) || b.members - a.members);
  list.innerHTML = (g.length ? `<div class="gList">${g.map((x) => `<button class="gCard" data-g="${C.esc(x.id)}"><span class="gEmo">${emoPic(x.emoji)}</span><span class="gTxt"><b>${C.esc(x.name)}</b><small>${C.esc(x.intro || '')}</small></span><span class="gMeta">${x.joined ? '<em>내 그룹</em>' : ''}멤버 ${x.members}</span></button>`).join('')}</div>` : '') + (g.length < 5 ? starters(g) : '') + (g.length ? '' : recHtml());
  for (const b of list.querySelectorAll('[data-gs]')) b.onclick = () => newGroup(GST[+b.dataset.gs]);
  for (const b of list.querySelectorAll('[data-rec]')) b.onclick = () => { C.$('fdClose').click(); C.goRoom(b.dataset.rec); };
  for (const b of list.querySelectorAll('[data-g]')) b.onclick = () => { fd.mode = 'group'; fd.group = b.dataset.g; render(); };
}
// Day 568: 모임 화면 — 주제에 맞는 소품을 놓고 멤버 미니미가 모여 서요
const CLUB = { '🏠': ['#ffe3cf', 'lamp', 'sofa', 'plant'], '🎮': ['#dfe6ff', 'arcade', 'claw', 'tv'], '🎵': ['#e8defb', 'turntable', 'piano', 'guitar'], '📷': ['#ffe0ec', 'hanger', 'photobooth', 'mirror'], '🌱': ['#dff3dc', 'plantshelf', 'flowercart', 'cactus'], '🐱': ['#ffe4d6', 'cattower', 'fishbowl', 'cat'], '☕': ['#fff0c9', 'snackcart', 'cake', 'popcorn'], '📚': ['#f3e6d3', 'shelf', 'manga', 'lamp'], '🏃': ['#d8f0f4', 'bike', 'bench', 'trophy'], '✈️': ['#cdeaff', 'hotair', 'globe', 'tent'], '🎨': ['#ffe9f0', 'easel', 'poster', 'pframe'], '💻': ['#e4e8f2', 'desk', 'shelf', 'lamp'] };
const POSE = ['hi', 'love', 'dance', 'five', 'heart'];
// 오늘의 고르기: [질문, 왼쪽 말, 왼쪽 그림, 오른쪽 말, 오른쪽 그림]. 모임 주제 것과 모두의 것을 섞어 날마다 하나씩
const VS0 = [['겨울 간식은?', '떡볶이', 'snackcart', '코코아', 'cocoa'], ['쉬는 날엔?', '집에서 뒹굴', 'beanbag', '밖으로 나가기', 'bike'], ['받고 싶은 건?', '깜짝 선물', 'gift', '커다란 케이크', 'cake'], ['여행 간다면?', '따뜻한 바다', 'sandcastle', '눈 오는 산', 'snowman'], ['밤에 자기 전엔?', '영상 보기', 'tv', '음악 듣기', 'turntable'], ['둘 중 하나만 키운다면?', '고양이', 'cat', '물고기', 'fishbowl'], ['내 방에 하나만 더 놓는다면?', '오락기', 'arcade', '피아노', 'piano'], ['놀이공원에 가면?', '회전목마', 'carousel', '인형 뽑기', 'claw']];
const VS1 = { '🎮': [['오락실에 가면?', '오락기', 'arcade', '인형 뽑기', 'claw']], '🎵': [['배우고 싶은 악기는?', '기타', 'guitar', '피아노', 'piano'], ['노래 듣기 좋은 때는?', '늦은 밤', 'moonlamp', '산책길', 'bike']], '📷': [['오늘 사진은?', '거울 앞에서', 'mirror', '사진 기계에서', 'photobooth']], '🌱': [['키우기 쉬운 건?', '선인장', 'cactus', '초록 잎 화분', 'plant'], ['선물한다면?', '꽃다발', 'flowercart', '걸이 화분', 'hangplant']], '🐱': [['우리 집 귀염둥이가 좋아할 건?', '높은 놀이터', 'cattower', '푹신한 자리', 'cushion']], '☕': [['오늘 당기는 건?', '달콤한 케이크', 'cake', '고소한 팝콘', 'popcorn'], ['새해 첫 끼는?', '떡국', 'tteokguk', '분식', 'snackcart']], '📚': [['책 읽기 좋은 곳은?', '소파', 'sofa', '책상', 'desk']], '🏃': [['운동 끝나고는?', '벤치에서 쉬기', 'bench', '따뜻한 목욕', 'bathtub']], '✈️': [['타고 싶은 건?', '열기구', 'hotair', '썰매', 'sleigh'], ['어디서 잘까?', '텐트', 'tent', '푹신한 침대', 'bed']], '🎨': [['벽에 건다면?', '포스터', 'poster', '사진 액자', 'pframe']], '💻': [['일할 때 꼭 있어야 하는 건?', '스탠드', 'lamp', '코코아', 'cocoa']], '🏠': [['거실의 주인공은?', '소파', 'sofa', '텔레비전', 'tv']] };
const MIS = { '🏠': '집에서 제일 좋아하는 자리', '🎮': '지금 하는 게임 화면', '🎵': '오늘 처음 들은 노래', '📷': '오늘 입은 옷', '🌱': '창가에 있는 화분', '🐱': '낮잠 자는 귀염둥이', '☕': '오늘 먹은 것 중 제일 맛있던 것', '📚': '지금 읽는 책의 표지', '🏃': '오늘 걸은 길', '✈️': '다시 가고 싶은 곳', '🎨': '낙서 한 장', '💻': '지금 내 책상' };
const dayNo = () => Math.floor((Date.now() + 324e5) / 864e5), todays = (l) => l.filter((x) => Math.floor((x.at + 324e5) / 864e5) === dayNo()), GOAL = 3;
const vsOf = (g) => { const a = VS1[g.emoji] || [], L = []; VS0.forEach((x, i) => { L.push(x); if (a[i]) L.push(a[i]); }); return L[(dayNo() + EMOJIS.indexOf(g.emoji) + 1) % L.length]; }, vsCap = (g) => `오늘의 고르기: ${vsOf(g)[0]}`;
const vsPost = (g) => todays(fd.items).filter((x) => x.caption === vsCap(g) && (x.poll || []).length === 2).sort((a, b) => a.at - b.at)[0];
function clubPlay(g) { const q = vsOf(g), p = vsPost(g), v = (p && p.votes) || { n: [0, 0], mine: -1 }, t = (v.n[0] || 0) + (v.n[1] || 0), show = v.mine >= 0, n = Math.min(GOAL, todays(fd.items).length);
  return `<section class="cbV"><header><b>오늘의 고르기</b><span>${t ? `${t}명이 골랐어요` : '아직 아무도 안 골랐어요'}</span></header><h4>${q[0]}</h4><div class="vsR">${[0, 1].map((i) => { const pc = t ? Math.round((v.n[i] || 0) / t * 100) : 0; return `<button type="button" data-vs="${i}" class="${v.mine === i ? 'on' : ''}" aria-pressed="${v.mine === i}">${show ? `<i style="height:${pc}%"></i>` : ''}<span class="sw sw-${q[2 + i * 2]}" aria-hidden="true"></span><b>${q[1 + i * 2]}</b>${show ? `<em>${pc}%</em>` : ''}${v.mine === i ? '<u data-vme></u>' : ''}</button>`; }).join('')}<strong aria-hidden="true">VS</strong></div></section><section class="cbT"><div><b>오늘의 사진 미션</b><p>${MIS[g.emoji] || MIS['🏠']}</p></div><button type="button" class="btn" id="cbMi">올리기</button><div class="cbG" role="img" aria-label="오늘 글 ${n}개, 목표 ${GOAL}개">${[0, 1, 2].map((i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}<span>${n >= GOAL ? '오늘 글이 다 모여서 잔치가 열렸어요!' : `오늘 글 ${GOAL - n}개가 더 모이면 잔치가 열려요`}</span></div></section>`; }
function bindPlay(g, list) { const need = () => { if (g.joined) return false; C.toast('모임에 들어오면 같이 할 수 있어요', { label: '들어가기', run: () => joinClub(g) }); return true; };
  if (C.$('cbMi')) C.$('cbMi').onclick = () => { if (!need()) write({ group: g.id, start: `오늘의 미션: ${MIS[g.emoji] || MIS['🏠']}\n` }); };
  const me = list.querySelector('[data-vme]'); if (me && C.doll) setTimeout(() => { const c = me.isConnected ? C.doll(176, 218, C.state.me, 0.9, 'jump') : null; if (c) me.replaceChildren(c); }, 260);
  for (const b of list.querySelectorAll('[data-vs]')) b.onclick = async () => { if (need()) return; const i = +b.dataset.vs, q = vsOf(g), p0 = vsPost(g); if (p0 && p0.votes && p0.votes.mine === i) return; for (const x of list.querySelectorAll('[data-vs]')) x.disabled = true; b.classList.add('go');
    try { const id = p0 ? p0.id : await C.store.createPost({ kind: 'text', path: '', caption: vsCap(g), group: g.id, poll: [q[1], q[3]], audience: 'all' }); await C.store.pollVote(id, i); if (C.jingle) C.jingle('coin'); const y = list.scrollTop, had = todays(fd.items).length; await render(); list.scrollTop = y; const now = todays(fd.items).length; if (had < GOAL && now >= GOAL) party(list); else C.toast(p0 ? `'${q[1 + i * 2]}' 쪽에 섰어요` : '오늘의 고르기를 열었어요. 다음 사람도 고를 수 있어요'); } catch (e) { C.toast('고르지 못했어요'); for (const x of list.querySelectorAll('[data-vs]')) x.disabled = false; b.classList.remove('go'); } }; }
function party(list) { list.scrollTop = 0; C.toast('오늘 글이 다 모였어요. 모임 잔치 시작!'); }
function clubHead(g) { const t = CLUB[g.emoji] || CLUB['🏠']; const pt = todays(fd.items).length >= GOAL; return `<section class="cbH"><div class="cbS${pt ? ' pt' : ''}" style="--cb:${t[0]}">${pt ? `<span class="cbF" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<s style="--i:${i}"></s>`).join('')}</span><i class="sw sw-discoball cbD" aria-hidden="true"></i><span class="cbY" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<s style="left:${(i * 37) % 97}%;--d:${(i * 0.37) % 3}s;--c:${['#ff4f6d', '#ffd12e', '#35b56a', '#2f86ea', '#9a5cf0'][i % 5]}"></s>`).join('')}</span>` : ''}${t.slice(1).map((k) => `<i class="sw sw-${k}" aria-hidden="true"></i>`).join('')}<div class="cbM" id="cbM"></div></div><h3>${C.esc(g.name)}</h3><p>${C.esc(g.intro || '소개가 아직 없어요.')}</p>${!C.state.me ? gPick() : ''}<div class="cbB">${g.joined ? '<button type="button" class="btn primary" id="cbW">글 남기기</button>' : `<button type="button" class="btn primary" id="cbJ">${C.state.me || !gK ? '들어가기' : '이 모습으로 들어가기'}</button>`}${window.__toss || !C.state.me ? '' : '<button type="button" class="btn" id="cbI">친구 부르기</button>'}</div></section>${clubPlay(g)}`; }
// Day 579: 모임 초대로 온 손님은 미니미를 골라 바로 모임 친구들 옆에 서 봐요
let gK = '', gInv = null; const gPick = () => `<p class="cbQ">누구로 들어갈까요?</p><div class="whR cbR" role="group" aria-label="내 미니미 고르기">${C.picks().map(([k, n]) => `<button type="button" data-gk="${k}" class="${gK === k ? 'on' : ''}" aria-pressed="${gK === k}"><i class="vbA vb-${k}" aria-hidden="true"></i>${n}</button>`).join('')}</div>`;
async function called(list, g) { if (C.urlGrp !== g.id || (C.state.me && g.joined)) return; if (!gInv) gInv = await C.inviter(true); const s = list.querySelector('.cbS'); if (gInv && s && !s.querySelector('.cbC')) s.insertAdjacentHTML('afterbegin', `<span class="cbC">${C.esc(gInv.n)}님이 불렀어요</span>`); }
const stageHtml = (e) => { const t = CLUB[e] || CLUB['🏠']; return `<div class="cbS cbZ" style="--cb:${t[0]}">${t.slice(1).map((k) => `<i class="sw sw-${k}" aria-hidden="true"></i>`).join('')}<div class="cbM"></div></div>`; };
// Day 580: 내 모임에 새 사람이 들어오면 무대에 같이 세워서 알려 주고, 바로 반겨 줄 수 있어요
export function mateIn(L) { const g = L[0].g, N = L.filter((x) => x.g.i === g.i), n = N[0].who; fd.groups = []; C.openSheet(N.length > 1 ? `'${g.n}'에 ${N.length}명이 들어왔어요` : `${n}님이 들어왔어요!`, N.length > 1 ? `${N.slice(0, 3).map((x) => x.who).join(', ')}님이 새로 왔어요.` : `'${g.n}' 모임의 새 친구예요.`, `${stageHtml(g.e)}<button type="button" class="btn primary whM" id="mtHi">반겨 주는 글 남기기</button><div class="whA"><button type="button" id="mtGo">집 구경 가기</button><button type="button" id="mtNo">나중에요</button></div>`);
  C.$('mtHi').onclick = async () => { C.closeSheet(); await openFeed({ group: g.i }); write({ group: g.i, start: `${N.slice(0, 3).map((x) => x.who).join(', ')}님, 반가워요! ` }); }; C.$('mtGo').onclick = () => { C.closeSheet(); C.goRoom(N[0].id); }; C.$('mtNo').onclick = () => C.closeSheet(); crowd({ id: g.i, mine: 1, first: N.map((x) => x.id) }, C.sheetExtra.querySelector('.cbM'), C.sheetExtra); }
export function clubDone(g) { fd.groups = []; C.openSheet(`'${g.n}'에 들어왔어요`, '이제 모임에 글도 남기고 오늘의 고르기도 할 수 있어요.', `${stageHtml(g.e)}<button type="button" class="btn primary whM" id="cbGo">모임에 가 보기</button><div class="whA"><button type="button" id="cbNo">내 방 더 꾸밀래요</button></div>`);
  C.$('cbGo').onclick = () => { C.closeSheet(); openFeed({ group: g.i }); }; C.$('cbNo').onclick = () => C.closeSheet(); crowd({ id: g.i, mine: 1 }, C.sheetExtra.querySelector('.cbM'), C.sheetExtra); }
async function bindClub(g, list) { bindPlay(g, list); called(list, g);
  for (const b of list.querySelectorAll('[data-gk]')) b.onclick = () => { gK = b.dataset.gk; C.guestAs(gK); for (const x of list.querySelectorAll('[data-gk]')) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } if (C.$('cbJ')) C.$('cbJ').textContent = '이 모습으로 들어가기'; const m = C.$('cbM'); if (m) { m.replaceChildren(); crowd(g, m, list); } list.scrollTop = 0; if (C.jingle) C.jingle('coin'); };
  if (C.$('cbW')) C.$('cbW').onclick = () => write(); if (C.$('cbJ')) C.$('cbJ').onclick = () => joinClub(g);
  if (C.$('cbI')) C.$('cbI').onclick = async () => { const url = `${location.origin}${location.pathname}?grp=${encodeURIComponent(g.id)}`; try { if (navigator.share) { await navigator.share({ title: `${g.name} · 도어리 모임`, text: `도어리 '${g.name}' 모임에 놀러 와!`, url }); return; } await navigator.clipboard.writeText(url); C.toast('모임 링크를 복사했어요. 친구에게 붙여 넣어 주세요'); } catch (e) { if (!(e && e.name === 'AbortError')) C.toast('링크를 복사하지 못했어요'); } };
  crowd(g, C.$('cbM'), list);
}
async function crowd(g, box, list) { const gk = gK, fs = g.first || []; let m = [], f = []; try { m = (await C.store.groupMembers(g.id)).filter((x) => !blocked().has(x.id)); f = C.store.facesOf ? await C.store.facesOf([...new Set([...fs, ...m.map((x) => x.id)])].slice(0, 12)) : []; } catch (e) { /* 소품만 보여요 */ }
  if (!box || !list.contains(box) || gk !== gK) return; if (!C.state.me && gK) m.unshift({ id: 'guest', who: '나' }); if (C.state.me && g.mine && !m.some((x) => x.id === C.state.me.id)) m.unshift({ id: C.state.me.id, who: C.state.me.name }); const me = C.state.me ? C.state.me.id : 'guest', mine = C.state.me || { ...C.state.draft, id: 'guest' }, L = m.map((x) => ({ ...x, r: x.id === me ? mine : f.find((y) => y.id === x.id) })).filter((x) => x.r).sort((a, b) => (b.id === me) - (a.id === me) || (fs.includes(b.id) - fs.includes(a.id))).slice(0, 5), ord = [3, 1, 0, 2, 4].filter((i) => L[i]);
  for (const i of ord) { const x = L[i], b = document.createElement('button'); b.type = 'button'; b.className = 'cbP'; b.setAttribute('aria-label', `${x.who}님 방 가기`); b.innerHTML = `<small>${C.esc(x.who)}</small>`; b.onclick = () => { if (x.id === me) return C.toast('여기 나예요!'); closeFeed(); C.goRoom(x.id); }; box.appendChild(b); setTimeout(() => { const c = b.isConnected && C.doll ? C.doll(176, 218, x.r, 0.9, POSE[i]) : null; if (c) b.prepend(c); }, 60 + i * 90); }
  if (L.length < 3) { const e = document.createElement('span'); e.className = 'cbP cbN'; e.innerHTML = '<i class="vbA vb-dori"></i><small>자리 있어요</small>'; box.appendChild(e); } if (m.length > L.length && L.length) box.insertAdjacentHTML('beforeend', `<em>+${m.length - L.length}</em>`);
}
async function joinClub(g) { if (!C.state.me) { try { localStorage.setItem('doory.grp', JSON.stringify({ i: g.id, n: g.name, e: g.emoji, t: Date.now() })); } catch (e) { /* 방을 만든 뒤 직접 들어가면 돼요 */ } closeFeed(); return gK ? C.joinAs() : C.join('방을 만들면 모임에 바로 들어가요'); } try { await C.store.joinGroup(g.id, C.state.me.name); g.joined = true; g.members++; await render(); C.win(); C.toast(`'${g.name}'에 들어왔어요!`, { label: '인사 남기기', ms: 8000, run: () => write({ group: g.id, start: '안녕하세요! 새로 왔어요 ' }) }); } catch (e) { C.toast('들어가지 못했어요'); } }
function newGroup(pre) {
  if (!C.state.me) return C.toast('내 방을 만들면 그룹을 만들 수 있어요');
  let emo = pre ? pre[0] : EMOJIS[0];
  C.openSheet('그룹 만들기', '같은 관심사끼리 모여 영상·사진을 나눠요.', `<form id="gF" class="noteForm"><span class="lab">대표 그림</span><div class="chipPick gEmP" id="gEm">${EMOJIS.map((e, i) => `<button type="button" data-em="${e}" class="${e === emo ? 'on' : ''}" aria-pressed="${e === emo}">${emoPic(e)}<small>${EMN[e]}</small></button>`).join('')}</div><label for="gName">그룹 이름 (20자)</label><input id="gName" maxlength="20" autocomplete="off" placeholder="예: 식집사 모임"><label for="gIntro">소개 (80자)</label><input id="gIntro" maxlength="80" autocomplete="off" placeholder="어떤 사람들이 모이나요?"><div class="actions"><button class="btn primary" type="submit">만들기</button></div></form>`);
  for (const b of C.sheetExtra.querySelectorAll('[data-em]')) b.onclick = () => { emo = b.dataset.em; for (const x of C.sheetExtra.querySelectorAll('[data-em]')) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); } };
  if (pre) { C.$('gName').value = pre[1]; C.$('gIntro').value = pre[2]; }
  C.$('gF').addEventListener('submit', async (e) => { e.preventDefault(); const name = C.$('gName').value.trim(); if (!name) return C.toast('그룹 이름을 적어 주세요'); try { const id = await C.store.createGroup({ name, intro: C.$('gIntro').value.trim(), emoji: emo }, C.state.me.name); C.closeSheet(); fd.groups = await C.store.listGroups(); fd.mode = 'group'; fd.group = id; render(); C.toast(`'${name}' 그룹을 만들었어요`); } catch (err) { C.toast('그룹을 만들지 못했어요'); } });
}
function bindGroupBar(g) {
  const l = C.$('fgLeave');
  C.$('fgRoom').onclick = () => { closeFeed(); C.goRoom(g.owner); C.toast(`'${g.name}' 모임방은 그룹장 방이에요. 멤버들이 들어오면 같이 보여요`); };
  C.$('fgMem').onclick = async () => { C.openSheet(`${g.name} 멤버`, '', '<p class="muted">불러오는 중…</p>'); try { const m = (await C.store.groupMembers(g.id)).filter((x) => !blocked().has(x.id)); C.sheetExtra.innerHTML = `<div class="blkList">${m.map((x) => `<div class="blk"><b>${C.esc(x.who)}${x.id === g.owner ? ' 👑' : ''}</b><button class="btn" data-gr="${C.esc(x.id)}">방 가기</button></div>`).join('')}</div>`; for (const b of C.sheetExtra.querySelectorAll('[data-gr]')) b.onclick = () => { C.closeSheet(); closeFeed(); C.goRoom(b.dataset.gr); }; } catch (e) { C.sheetExtra.innerHTML = '<p class="muted">멤버를 불러오지 못했어요.</p>'; } };
  if (l) l.onclick = () => { C.openSheet(`'${g.name}'에서 나갈까요?`, g.owner === C.store.info().uid ? '그룹을 만든 사람이 나가도 그룹은 남아요.' : '', '<div class="actions"><button class="btn primary" id="glYes">나가기</button></div>'); C.$('glYes').onclick = async () => { try { await C.store.leaveGroup(g.id); g.joined = false; g.members = Math.max(0, g.members - 1); C.closeSheet(); render(); } catch (e) { C.toast('나가지 못했어요'); } }; };
}

// ───────── 열쇠코인 상점 ─────────
let shT = 0;
export async function openShop(onChange) {
  if (!C.store.supports.shop) return C.toast('상점은 정식 사이트에서 열려요');
  C.openSheet('열쇠코인 상점', '', '<p class="muted">불러오는 중…</p>');
  let coins = 0, items = [], owned = [];
  try { [coins, items, owned] = await Promise.all([C.store.coins(), C.store.listShop(), C.store.myPurchases()]); } catch (e) { C.sheetExtra.innerHTML = '<p class="muted">상점을 열지 못했어요.</p>'; return; }
  C.state.owned = new Set(owned);
  // Day 540: 글자 줄 대신 진열대 — 가구는 큰 그림, 음악은 돌아가는 레코드. 사면 바로 내 방에 놓고 틀어요
  const VC = ['#ff8fab', '#7aa7ff', '#ffc24d', '#8bd3a0', '#b79bff', '#ff9f6b'], F = items.filter((x) => x.kind !== 'bgm'), M = items.filter((x) => x.kind === 'bgm'), has = (x) => owned.includes(x.id), key = (x) => x.id.split(':')[1];
  const foot = (x) => (has(x) ? (x.kind === 'bgm' ? (C.state.me.bgm === key(x) ? '<em class="shM">내 방 음악</em>' : `<button type="button" class="shB o" data-use="${C.esc(x.id)}">내 방에 틀기</button>`) : `<button type="button" class="shB o" data-use="${C.esc(x.id)}">내 방에 놓기</button>`) : coins >= x.price ? `<button type="button" class="shB" data-buy="${C.esc(x.id)}">${C.ic('key')}${x.price}</button>` : `<button type="button" class="shB n" data-buy="${C.esc(x.id)}">${C.ic('key')}${x.price}<small>${x.price - coins}개 모자라요</small></button><i class="shP"><i style="width:${Math.round((coins / x.price) * 100)}%"></i></i>`);
  C.sheetExtra.innerHTML = `<div class="shC"><span class="sw sw-treasure"></span><div><small>내 열쇠코인</small><b>${coins}개</b></div><button type="button" id="shHow">모으는 법</button></div><div id="shTip" hidden>방에 손님이 오거나, 방명록·다이어리를 쓰거나, 올린 영상이 좋아요를 받으면 모여요. 출석하고 이웃 방의 금열쇠를 찾아도 받아요. 진짜 돈으로 충전하는 기능은 없어요.</div>
  <h3 class="shH">가구</h3><div class="shG">${F.map((x) => `<div class="shI"><span class="shV"><span class="sw sw-${C.esc(key(x))}"></span></span><b>${C.esc(x.name)}</b>${foot(x)}</div>`).join('')}</div>
  <h3 class="shH">방 음악<small>판을 누르면 미리 들려요</small></h3><div class="shG">${M.map((x, n) => `<div class="shI"><button type="button" class="shV shR" data-pre="${C.esc(key(x))}" aria-pressed="false" aria-label="${C.esc(x.name)} 미리 듣기" style="--v:${VC[n % VC.length]}"><i></i></button><b>${C.esc(x.name)}</b>${foot(x)}</div>`).join('')}</div>`;
  const R = [...C.sheetExtra.querySelectorAll('[data-pre]')], off = () => { for (const x of R) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); } };
  for (const b of R) b.onclick = () => { const was = b.classList.contains('on'); off(); clearTimeout(shT); if (was) return C.preview(''); b.classList.add('on'); b.setAttribute('aria-pressed', 'true'); C.preview(b.dataset.pre); shT = setTimeout(off, 8000); };
  C.$('shHow').onclick = () => { const q = C.$('shTip'); q.hidden = !q.hidden; };
  const use = (x) => { clearTimeout(shT); if (x.kind === 'bgm') { C.useBgm(key(x)); C.toast(`내 방 음악을 '${x.name}'${C.ro(x.name)} 바꿨어요`); C.closeSheet(); } else C.lay(key(x)); };
  for (const b of C.sheetExtra.querySelectorAll('[data-use]')) b.onclick = () => use(items.find((x) => x.id === b.dataset.use));
  for (const b of C.sheetExtra.querySelectorAll('[data-buy]')) b.onclick = () => {
    const x = items.find((q) => q.id === b.dataset.buy), pic = x.kind === 'bgm' ? `<span class="shV shR on" style="--v:${VC[M.indexOf(x) % VC.length]}"><i></i></span>` : `<span class="shV"><span class="sw sw-${C.esc(key(x))}"></span></span>`; if (coins < x.price) { C.$('shTip').hidden = false; C.$('shTip').scrollIntoView({ block: 'center' }); return C.toast(`열쇠코인이 ${x.price - coins}개 모자라요`); }
    C.openSheet(`${x.name}${C.eul(x.name)} 살까요?`, '', `<div class="shBig">${pic}</div><p class="shLe">열쇠코인 ${x.price}개를 쓰면 ${coins - x.price}개가 남아요</p><div class="actions"><button class="btn" id="buyNo">더 볼래요</button><button class="btn primary" id="buyYes">사기</button></div>`);
    C.$('buyNo').onclick = () => openShop(onChange);
    C.$('buyYes').onclick = async (e) => { e.currentTarget.disabled = true; try { await C.store.buy(x.id); C.state.owned.add(x.id); if (onChange) onChange(); C.openSheet(`${x.name}, 이제 내 거예요!`, '', `<div class="shBig w">${pic}</div><div class="actions"><button class="btn" id="byM">상점 더 보기</button><button class="btn primary" id="byU">${x.kind === 'bgm' ? '내 방에 틀기' : '내 방에 놓기'}</button></div>`); C.$('byM').onclick = () => openShop(onChange); C.$('byU').onclick = () => use(x); C.win(); } catch (er) { C.toast(String(er && er.message).includes('모자라') ? '열쇠코인이 모자라요' : '사지 못했어요. 잠시 뒤 다시 해 주세요'); const q = C.$('buyYes'); if (q) q.disabled = false; } };
  };
}

// 피드 첫 칸에서: 방 없는 손님의 좋아요는 글을 기억해 두고 방을 만든 뒤 다시 데려다줘요
export const needRoom = (p) => { keepPost(p, 1); wantRoom(p, '좋아요를 남기려면'); };
export const toRooms = () => { fd.mode = 'rooms'; render(); };
