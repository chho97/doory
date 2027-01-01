// 도어리 저장소: 공유 저장소(db)가 있으면 거기에, 없으면 이 기기에만 저장
const LKEY = 'doory.v2';
const safe = (s) => String(s).replace(/[^A-Za-z0-9_\-.~:@+]/g, '_').slice(0, 120) || 'x';
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);

let db = null, assets = null, uid = null, mode = 'local';
let canWrite = true;
let local = { me: null, notes: {}, visits: {}, knocks: {} };
try { const s = JSON.parse(localStorage.getItem(LKEY)); if (s && typeof s === 'object') local = Object.assign(local, s); } catch (e) {}
const saveLocal = () => { try { localStorage.setItem(LKEY, JSON.stringify(local)); } catch (e) {} };

export async function init() {
  try {
    if (!window.claude || !window.claude.use) return mode;
    const [d, u] = await withTimeout(Promise.all([window.claude.use('db'), window.claude.use('user')]), 12000);
    if (!d || !u) return mode;
    const id = await u.id();
    if (!id) return mode;
    db = d; uid = id; mode = 'cloud';
    try { const c = await u.can('data.write'); if (c === false) canWrite = false; } catch (e) {}
    try { assets = await window.claude.use('assets'); } catch (e) { assets = null; }
  } catch (e) { mode = 'local'; }
  return mode;
}
export const info = () => ({ mode, uid: mode === 'cloud' ? safe(uid) : 'me', canWrite });
const myId = () => (mode === 'cloud' ? safe(uid) : 'me');

// ---------- my room ----------
export async function loadMyRoom() {
  if (mode !== 'cloud') return local.me;
  const snap = await withTimeout(db.doc('rooms/' + uid).get());
  return snap.exists ? { ...snap.data(), id: myId() } : null;
}
let chain = Promise.resolve(), pending = null, timer = null;
export function saveMyRoom(room, immediate = false) {
  const body = { bgm: room.bgm || 'lofi', mood: room.mood || '', name: room.name, bio: room.bio, tags: room.tags || [], wall: room.wall, floor: room.floor, shirt: room.shirt, hair: room.hair, items: room.items, photoId: room.photoId || null, photoDay: room.photoDay || null, updatedAt: Date.now(), createdAt: room.createdAt || Date.now() };
  if (mode !== 'cloud') { local.me = { ...body, photoLocal: room.photoLocal || null }; saveLocal(); return Promise.resolve(); }
  if (!canWrite) return Promise.resolve();
  pending = body; clearTimeout(timer);
  return new Promise((res) => {
    timer = setTimeout(() => {
      const b = pending; pending = null;
      chain = chain.then(() => db.doc('rooms/' + uid).set(b)).catch((e) => { if (e && e.code === 'invalid_argument') canWrite = false; onError(e); }).then(res);
    }, immediate ? 0 : 700);
  });
}
let onError = () => {};
export const setErrorHandler = (fn) => { onError = fn; };

// ---------- other rooms ----------
export async function listRooms() {
  if (mode !== 'cloud') return [];
  const snap = await withTimeout(db.collection('rooms').orderBy('updatedAt', 'desc').limit(60).get());
  return snap.docs.filter((d) => d.id !== uid).map((d) => ({ ...d.data(), id: safe(d.id), docId: d.id }));
}

// ---------- notes ----------
export async function getNotes(roomId) {
  if (mode !== 'cloud' || roomId.startsWith('sample:')) return (local.notes[roomId] || []).slice();
  const snap = await withTimeout(db.collection('notes').where('room', '==', roomId).orderBy('at', 'desc').limit(60).get());
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }));
}
export async function addNote(roomId, note) {
  const n = { room: roomId, by: myId(), who: String(note.who).slice(0, 12), text: String(note.text).slice(0, 40), c: note.c, at: Date.now() };
  if (mode !== 'cloud' || roomId.startsWith('sample:')) { (local.notes[roomId] = local.notes[roomId] || []).unshift(n); saveLocal(); return; }
  await db.collection('notes').add(n);
}
export async function deleteNote(roomId, noteId) {
  if (mode !== 'cloud') return;
  await db.doc('notes/' + safe(noteId)).delete();
}
// 내 방 문에 새 쪽지가 붙으면 알려 줌
export function watchMyNotes(cb) {
  if (mode !== 'cloud') { cb((local.notes.me || []).slice(), false); return () => {}; }
  let first = true;
  return db.collection('notes').where('room', '==', myId()).orderBy('at', 'desc').limit(60).onSnapshot((snap) => {
    const added = first ? [] : snap.docChanges().filter((c) => c.type === 'added' && !c.doc.metadata.hasPendingWrites).map((c) => c.doc.data());
    if (!snap.metadata.fromCache) first = false;
    cb(snap.docs.map((d) => ({ ...d.data(), id: d.id })), added);
  }, () => {});
}

// ---------- visits & knocks ----------
export async function visit(roomId) {
  if (roomId === myId()) return;
  const day = today();
  if (mode !== 'cloud' || roomId.startsWith('sample:')) { const k = roomId + '|' + day; if (!local.visits[k]) { local.visits[k] = 1; saveLocal(); } return; }
  if (!canWrite) return;
  try { await db.doc('visits/' + safe(roomId + '~' + myId() + '~' + day)).set({ room: roomId, by: myId(), day }); } catch (e) {}
}
export async function knock(roomId) {
  if (mode !== 'cloud' || roomId.startsWith('sample:')) { local.knocks[roomId] = (local.knocks[roomId] || 0) + 1; saveLocal(); return; }
  await db.doc('knocks/' + safe(roomId + '~' + myId())).set({ room: roomId, by: myId(), at: Date.now() });
}
export async function counts(roomId) {
  if (mode !== 'cloud' || roomId.startsWith('sample:')) {
    const t = Object.keys(local.visits).filter((k) => k.startsWith(roomId + '|'));
    return { today: t.filter((k) => k.endsWith('|' + today())).length, total: t.length, knock: local.knocks[roomId] || 0 };
  }
  const [v, k] = await withTimeout(Promise.all([db.collection('visits').where('room', '==', roomId).limit(1000).get(), db.collection('knocks').where('room', '==', roomId).limit(1000).get()]));
  const d = today();
  return { today: v.docs.filter((x) => x.data().day === d).length, total: v.size, knock: k.size };
}

// ---------- photo ----------
export async function uploadPhoto(blob, dataUrl) {
  if (mode === 'cloud' && assets) { const r = await assets.upload(blob); return { photoId: r.id, url: r.url || '/_blob/' + r.id }; }
  return { photoLocal: dataUrl, url: dataUrl };
}
export const photoUrl = (room) => (room.photoId ? '/_blob/' + room.photoId : room.photoLocal || null);

// ───────── Day 3 기능: 이 미리보기 저장소에서는 일부만 지원 ─────────
export async function getRoom(id) {
  if (mode !== 'cloud') return null;
  const all = await listRooms(); return all.find((r) => r.id === id) || null;
}
export async function myIlchons() { return { friends: [], incoming: [], outgoing: [] }; }
export async function ilchonCount() { return 0; }
export async function requestIlchon() { throw { code: 'unsupported' }; }
export async function acceptIlchon() { throw { code: 'unsupported' }; }
export async function removeIlchon() { throw { code: 'unsupported' }; }
export function watchIlchons() { return () => {}; }
export async function addPhotoHistory() {}
export async function listPhotos(roomId) { return []; }
export const shareUrl = () => location.href.split('?')[0];
export const supports = { ilchon: false, share: false, gallery: false, diary: false, pyeong: false, explore: false };
export async function listDiaries() { return []; }
export async function addDiary() { throw { code: 'unsupported' }; }
export async function deleteDiary() {}
export async function listPyeongs() { return []; }
export async function savePyeong() { throw { code: 'unsupported' }; }
export async function deletePyeong() {}
export async function todayHot() { return {}; }

export function joinLive() { return null; }
export async function listVisitors() { return []; }
export async function deleteMyRoom() {}
export async function searchRooms() { return []; }
// Day 11: 서버 기능(피드·스토리·그룹·차단·상점)은 수파베이스 버전에서만
const none = async () => []; const nope = async () => { throw new Error('이 버전에서는 쓸 수 없어요'); };
export const mediaUrl = () => null;
export async function uploadMedia(f) { _shot = URL.createObjectURL(f); return 'me/shot.jpg'; }
export const listFeed = none, createPost = nope, deletePost = nope, like = nope, listComments = none, addComment = nope, deleteComment = nope;
export const listStories = none, addStory = nope, deleteStory = nope, listGroups = none, createGroup = nope, joinGroup = nope, leaveGroup = nope, groupMembers = none;
export const myBlocks = none, block = nope, unblock = nope, coins = async () => 0, listShop = none, myPurchases = none, buy = nope;
export const report = nope, myPostActivity = none, watchMyPosts = () => ({ refresh() {}, stop() {} });
export const weekHot = async () => ({});
export const visitStats = async () => [];
export const claimInvite = async () => false, inviteCount = async () => 0, myInvitees = async () => [], myMates = async () => [];
export const replyNote = nope;
export const myReplies = none, watchMyReplies = () => () => {};
export const removeMedia = async () => {};
export const deleteAccount = nope;
export const moveLink = nope;

const _ck = new Set();
const _today = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
export async function yearStats() { return { visits: 3, notes: 2, photos: 1, posts: 0, checkins: _ck.size, written: 1, friends: 0, hearts: 5, top: [{ id: 'x', name: '하늘', n: 4 }, { id: 'y', name: '바다', n: 2 }] }; }
const _vw = {};
export async function myVows() { return Object.entries(_vw).map(([y, b]) => ({ year: +y, body: b })).sort((a, b) => b.year - a.year); }
export async function saveVow(y, b) { _vw[y] = b; }
const _gf = new Set();
export async function openGift() { const d = _today(); if (_gf.has(d)) return false; _gf.add(d); return true; }
export async function checkIn() { const d = _today(); if (_ck.has(d)) return false; _ck.add(d); return true; }
export async function myCheckins() { return [..._ck].sort().reverse(); }

const _nh = new Map();
export async function noteHearts(ids) { const out = { n: {}, mine: new Set() }; for (const i of ids) if (_nh.get(String(i))) { out.n[i] = 1; out.mine.add(String(i)); } return out; }
export async function heartNote(id, on) { _nh.set(String(id), on); }
export function watchNoteHearts() { return () => {}; }
export async function myHeartActivity() { return []; }
export async function care() { return false; }
export async function myCares() { return []; }
export function watchCares() { return () => {}; }
export async function waterWeek() { return 0; }
export async function editCaption() {}
export async function likeComment() {}
export async function myReplyActivity() { return []; }
export async function myBookmarks() { return []; }
export async function bookmark() {}
export const postUrl = (id) => `${location.origin}${location.pathname}?post=${id}`;
export async function renameFolder() {}
export async function setAudience() {}
export async function viewStory() {}
export async function storyViewers() { return []; }
export async function listHighlights() { return []; }
export async function setHighlight() {}
export async function pinNote() {}
export async function myWrittenNotes() { return []; }
export function watchRoomNotes() { return () => {}; }
export async function myHiddenPosts() { return []; }
export async function roomsByTag() { return []; }

const _salon = []; export async function salonList(room = null) { return _salon.filter((m) => (m.room || null) === room); }
export async function salonSay(text, room = null) { _salon.push({ room, id: _salon.length + 1, by: 'me', who: '나', text, at: Date.now() }); }
export async function salonDel(id) { const i = _salon.findIndex((m) => m.id === id); if (i >= 0) _salon.splice(i, 1); }
export function salonWatch() { return () => {}; }

const _dm = [];
supports.dm = true;
export async function dmList(o) { return _dm.filter((m) => m.by === o || m.to === o); }
export async function dmHeads() { const h = {}; for (const m of _dm) { const o = m.by === info().uid ? m.to : m.by; h[o] = { last: m, n: 0 }; } return h; }
export async function dmSay(o, text) { _dm.push({ id: _dm.length + 1, by: info().uid, to: o, text, at: Date.now(), seen: false }); }
export async function dmSeen() {}
export async function dmDel(id) { const i = _dm.findIndex((m) => m.id === id); if (i >= 0) _dm.splice(i, 1); }
export function dmWatch() {}
export async function beat() {} export async function beatOff() {} export async function beatsOf() { return []; } export async function salonLast() { return null; }

// Day 188 (이 기기에서만): 사랑방 여러 개, 미니미 두기
const _sr = [{ id: null, title: '모두의 방', topic: '', locked: false, mine: false, joined: true, owner: null, ownerName: '', n: 1 }], _srPw = {};
export async function salonRooms(only) { return _sr.filter((r) => !only || r.id === only).map((r) => ({ ...r })); }
export async function salonMake(title, topic, pw) { const id = 'r' + _sr.length + '0000000-0000-4000-8000-000000000000'; _sr.push({ id, title, topic, locked: !!pw, mine: true, joined: true, owner: 'me', ownerName: '나', n: 1 }); _srPw[id] = pw; return id; }
export async function salonEnter(id, pw) { const r = _sr.find((x) => x.id === id); if (!r) return { r: 'gone' }; if (r.locked && !r.joined) { if (!pw) return { r: 'need_pw' }; if (pw !== _srPw[id]) return { r: 'wrong' }; r.joined = true; } return { r: 'ok', chan: id }; }
export async function salonEdit(id, title, topic, lock, pw) { const r = _sr.find((x) => x.id === id); Object.assign(r, { title, topic }); if (lock === 'set') { r.locked = true; _srPw[id] = pw; } else if (lock === 'off') r.locked = false; }
export async function salonDrop(id) { _sr.splice(_sr.findIndex((x) => x.id === id), 1); }
export async function salonSeat() {} export async function salonLeave() {} export async function salonInvite() {}
export function _mockRoom(o) { _sr.push(o); _srPw[o.id] = o.pw; }
supports.stays = true; const _stays = [];
export async function staysOf(room) { return _stays.filter((s) => s.room === room); }
export async function staySet(room, text, x, z) { await stayDel(room, 'me'); _stays.push({ room, by: 'me', who: '나', text, x, z, shirt: 0x6bb8ff, hair: 0x3b2a24, wear: {}, at: Date.now() }); }
export async function stayDel(room, by) { const i = _stays.findIndex((s) => s.room === room && s.by === by); if (i >= 0) _stays.splice(i, 1); }
export function _mockStay(s) { _stays.push(s); }

supports.designs = true; const _designs = [];
export async function designList(tab) { return _designs.filter((d) => tab !== 'mine' || d.owner === 'me').sort((a, b) => (tab === 'hot' ? b.uses - a.uses : 0) || b.at - a.at); }
export async function designAdd(o) { _designs.push({ ...o, id: 'd' + _designs.length, owner: 'me', who: '나', imgUrl: _shot || '', uses: 0, at: Date.now() }); }
export async function designDel(id) { const i = _designs.findIndex((d) => d.id === id); if (i >= 0) _designs.splice(i, 1); }
export async function designUse(id) { const d = _designs.find((x) => x.id === id); if (d) d.uses++; }
let _shot = ''; export function _mockDesign(d) { _designs.push(d); }

export const facesOf = async (ids) => ids.map((id) => ({ id, shirt: 0x7dd3a8, hair: 0x6b4a2f, items: [{ type: '_wear', hat: 'santa', glasses: 'round', hairStyle: 'long', eyes: 'smile', mouth: 'open' }] }));
export const myDesignUses = async () => [], friendsOf = async () => [];

export const ensure = null;

export const roomNewer = null, login = nope, idFree = nope, join = nope, recover = nope, changePw = nope, newCode = nope, logout = nope, myHandle = async () => '';

export const keepGet = null, keepSet = null;

export const myDesignLikes = async () => [], likeDesign = async () => {};

export const wishList = null, wishDel = null, wishAdd = null;

export const removePhoto = null, photoCmts = null, delPhotoCmt = null, heartPhoto = null, myPhotoHearts = null, albumActivity = null, addAlbumPhoto = null, editPhoto = null, addPhotoCmt = null;

export const diaryCmts = null, delDiaryCmt = null, heartDiary = null, myDiaryHearts = null, diaryActivity = null, editDiary = null, addDiaryCmt = null;

export const chainList = null, chainAdd = null, chainUndo = null, myBalance = null, balancePick = null, balanceCounts = null, fishScore = null, fishRank = null;

export const pushKey = null, pushSave = null, pushDrop = null, pushPoke = null;

export const newsAll = null;
export const pairTally = null, atticOf = null, atticSet = null, atticSay = null, atticUnsay = null, drawList = null, drawPost = null, drawGuess = null, drawDel = null, roomLike = null, memoryBox = null, secretInfo = null, secretTry = null, secretSet = null, roomCards = null, giftsOf = null, giftOpen = null, giftSend = null; export const keyToday = null, keyHere = null, keyTake = null, duelPick = null, duelMine = null, awards = null, lastAwards = null, trophies = null, myKeyFinds = null; export const timelines = null, tlItems = null, tlDel = null, tlItemDel = null, myLock = null, setLock = null, roomDoor = null, fanLists = null, fanSet = null, fanState = null, pollVote = null, pollCounts = null, gameScore = null, gameRank = null, chalList = null, chalSend = null, chalPlay = null, chalStat = null, setAud = null, townHomes = null, homeTake = null, giftTown = null, snowTown = null, homeLook = null, homeBell = null, myBells = null; // Day 214
