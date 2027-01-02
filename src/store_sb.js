// 도어리 저장소 — 수파베이스 버전(누구나 가입). store.js와 같은 함수 이름을 씀
import { songText } from './inst.js';
import { createClient } from '@supabase/supabase-js';

const cfg = (typeof window !== 'undefined' && window.DOORY_CONFIG) || {};
let client = null;
// 방 저장은 창을 바로 닫아도 끝까지 가게(keepalive, 60KB까지만 됨)
const roomFetch = (u, o) => fetch(u, o && o.method === 'POST' && /\/rest\/v1\/rooms\b/.test(String(u)) && typeof o.body === 'string' && new Blob([o.body]).size < 60000 ? { ...o, keepalive: true } : o);
const sbc = () => (client = client || createClient(cfg.supabaseUrl, cfg.supabaseKey, { global: { fetch: roomFetch }, auth: { persistSession: true, autoRefreshToken: true, ...(typeof window !== 'undefined' && window.__toss ? { storage: window.__toss.storage } : {}) } }));
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);
const must = ({ data, error }) => { if (error) throw error; return data; };

let uid = null, onError = () => {};
export const setErrorHandler = (fn) => { onError = fn; };

let freshUser = false;
export async function init() {
  try { const mv = new URLSearchParams(location.search).get('move'); if (mv) { history.replaceState(null, '', location.pathname); const r = await sbc().auth.refreshSession({ refresh_token: mv }); if (r.error) window.__doory_moveFailed = true; else window.__doory_moved = true; } } catch (e) {}
  let { data } = await withTimeout(sbc().auth.getSession(), 9000).catch(() => withTimeout(sbc().auth.getSession(), 9000));
  // 오래 비어 있어 지워진 손님 계정이면 이 기기에서 새로 시작해요(회원은 그대로)
  if (data.session && data.session.user.is_anonymous !== false) { try { const g = await withTimeout(sbc().from('rooms').select('user_id').eq('user_id', data.session.user.id).maybeSingle(), 4000); if (!g.error && !g.data) { const u = await withTimeout(sbc().auth.getUser(), 4000); if (u.error && (u.error.status === 403 || u.error.status === 404 || /not.?found|does not exist/i.test(u.error.message || ''))) { await sbc().auth.signOut({ scope: 'local' }).catch(() => {}); data = { session: null }; } } } catch (e) {} }
  if (data.session) { uid = data.session.user.id; member = data.session.user.is_anonymous === false; }
  else if (/[?&](room|salon|post|set|inv|move)=/.test(location.search)) { await ensure(); freshUser = true; } // 링크로 온 손님은 바로 방에 들어가니 미리 만들어요
  return 'supabase';
}
let making = null, member = false;
export function ensure() {
  if (uid) return Promise.resolve(uid);
  return (making = making || withTimeout(sbc().auth.signInAnonymously(), 15000).then((r) => { if (r.error) throw r.error; uid = r.data.session.user.id; return uid; }).finally(() => { making = null; }));
}
export const info = () => ({ mode: 'supabase', member, uid, canWrite: !!uid });

const toRoom = (r) => r && ({ id: r.user_id, name: r.name, bio: r.bio, pro: r.pro || {}, tags: r.tags || [], wall: r.wall, floor: r.floor, shirt: r.shirt, hair: r.hair, items: Array.isArray(r.items) ? r.items : [], photoPath: r.photo_path, photoDay: r.photo_day, bgm: r.bgm || 'lofi', mood: r.mood || '', createdAt: Date.parse(r.created_at), updatedAt: Date.parse(r.updated_at) });

export async function loadMyRoom() {
  if (!uid) return null;
  if (freshUser) { freshUser = false; return null; } // 방금 만든 익명 계정은 방이 없으니 묻지 않아요
  const row = must(await withTimeout(sbc().from('rooms').select('*').eq('user_id', uid).maybeSingle())); if (row) stamp = row.updated_at;
  return toRoom(row);
}
let stamp = null; // 내가 마지막으로 본 내 방의 시각
export async function roomNewer() { if (!uid || pending) return false; await chain; const r = must(await sbc().from('rooms').select('updated_at').eq('user_id', uid).maybeSingle()); return !!(r && stamp && Date.parse(r.updated_at) > Date.parse(stamp) + 500); }

export const roomStamp = () => stamp;
let chain = Promise.resolve(), pending = null, timer = null, sendNow = null;
if (typeof document !== 'undefined') { const f = () => { if (sendNow) sendNow(); }; document.addEventListener('visibilitychange', () => { if (document.hidden) f(); }); addEventListener('pagehide', f); }
export function saveMyRoom(room, immediate = false) {
  pending = { user_id: uid, name: room.name, bio: room.bio || '', tags: room.tags || [], wall: room.wall, floor: room.floor, shirt: room.shirt, hair: room.hair, items: room.items, photo_path: room.photoPath || null, photo_day: room.photoDay || null, bgm: room.bgm || 'lofi', mood: (room.mood || '').slice(0, 20) };
  clearTimeout(timer);
  return new Promise((res) => {
    timer = setTimeout(sendNow = () => {
      clearTimeout(timer); sendNow = null; const b = pending; pending = null; if (!b) return res(true);
      chain = chain.then(async () => { const w = must(await sbc().from('rooms').upsert(b).select('updated_at').maybeSingle()); if (w) stamp = w.updated_at; return true; }).catch((e) => { onError(e); return false; }).then(res);
    }, immediate ? 0 : 700);
  });
}

export async function savePro(pro) { await chain; const w = must(await sbc().from('rooms').update({ pro }).eq('user_id', uid).select('updated_at').maybeSingle()); if (w) stamp = w.updated_at; }
export async function listRooms() {
  const rows = must(await withTimeout(sbc().from('rooms').select('*').neq('user_id', uid || '00000000-0000-0000-0000-000000000000').order('updated_at', { ascending: false }).limit(60)));
  return rows.map(toRoom);
}

export const BOK_OPEN = Date.parse('2027-01-01T00:00:00+09:00'); // 복주머니(🧧로 시작하는 방명록)는 새해 0시까지 내용을 가려요
const bokT = (b) => (String(b || '').startsWith('🧧') ? (Date.now() < BOK_OPEN ? '🧧 복주머니 · 1월 1일 0시에 열려요' : b) : songText(b) || b);
const toNote = (n) => ({ id: n.id, room: n.room, by: n.author, who: n.who, text: bokT(n.body), song: songText(n.body) ? n.body : '', bok: String(n.body || '').startsWith('🧧'), c: n.color, doodle: n.doodle ? mediaUrl(n.doodle) : null, reply: n.reply || '', pinned: !!n.pinned, at: Date.parse(n.created_at) });
let bokOnce = null; // 1월 1일 0시가 지나면 처음 한 번 서버에 잠긴 덕담을 열어 달라고 해요
export async function getNotes(roomId) {
  if (Date.now() >= BOK_OPEN && Date.now() < BOK_OPEN + 30 * 864e5) await (bokOnce = bokOnce || withTimeout(sbc().rpc('bok_open'), 4000).then((x) => { if (!x || x.error || x.data === -1) setTimeout(() => { bokOnce = null; }, 5000); }).catch(() => { bokOnce = null; }));
  if (roomId.startsWith('sample:')) return [];
  return must(await withTimeout(sbc().from('notes').select('*').eq('room', roomId).order('created_at', { ascending: false }).limit(60))).map(toNote);
}
export async function addNote(roomId, note) {
  if (roomId.startsWith('sample:')) return;
  must(await sbc().from('notes').insert({ room: roomId, who: String(note.who).slice(0, 12), body: String(note.text).slice(0, 40), color: note.c, ...(note.doodle ? { doodle: note.doodle } : {}) })); pushPoke();
}
export async function noteHearts(ids) { const out = { n: {}, mine: new Set() }; const nums = ids.filter((x) => x && /^\d+$/.test(String(x))); if (!nums.length) return out; const rows = must(await sbc().from('note_hearts').select('note_id,liker').in('note_id', nums)); for (const r of rows) { out.n[r.note_id] = (out.n[r.note_id] || 0) + 1; if (r.liker === uid) out.mine.add(String(r.note_id)); } return out; }
export async function myHeartActivity() {
  const notes = must(await sbc().from('notes').select('id,room,body').or(`author.eq.${uid},room.eq.${uid}`).order('created_at', { ascending: false }).limit(200)); if (!notes.length) return [];
  const byId = new Map(notes.map((n) => [n.id, n])); const hs = must(await sbc().from('note_hearts').select('note_id,liker,created_at').in('note_id', [...byId.keys()]).neq('liker', uid).order('created_at', { ascending: false }).limit(20));
  return hs.map((h) => { const n = byId.get(h.note_id); return { at: Date.parse(h.created_at), mine: n.room !== uid, body: bokT(n.body), room: n.room }; });
}
export async function care(roomId, who, kind) { if (!roomId || roomId === uid || roomId.startsWith('sample:')) return false; const r = await sbc().from('cares').insert({ room: roomId, author: uid, who: String(who).slice(0, 12), kind }); if (r.error) { if (r.error.code === '23505') return false; throw r.error; } return true; }
export async function waterWeek(rid) { if (!rid || rid.startsWith('sample:')) return 0; return must(await sbc().rpc('doory_water_week', { rid })) || 0; }
export async function myCares() { return must(await sbc().from('cares').select('who,kind,author,created_at').eq('room', uid).order('created_at', { ascending: false }).limit(20)).map((c) => ({ who: c.who, kind: c.kind, by: c.author, at: Date.parse(c.created_at) })); }
export function watchCares(cb) { const ch = sbc().channel('my-cares').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'cares', filter: `room=eq.${uid}` }, (p) => cb({ who: p.new.who, kind: p.new.kind, by: p.new.author })).subscribe(); return () => sbc().removeChannel(ch); }
export function watchNoteHearts(cb) {
  let mine = new Map(); const refresh = () => sbc().from('notes').select('id,room').or(`author.eq.${uid},room.eq.${uid}`).order('created_at', { ascending: false }).limit(300).then(({ data }) => { mine = new Map((data || []).map((r) => [String(r.id), r.room === uid ? 'room' : 'mine'])); });
  refresh(); const iv = setInterval(refresh, 60000);
  const ch = sbc().channel('my-note-hearts').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'note_hearts' }, async (p) => { if (p.new.liker === uid) return; let k = mine.get(String(p.new.note_id)); if (!k) { const { data } = await sbc().from('notes').select('author,room').eq('id', p.new.note_id).maybeSingle(); if (data && (data.author === uid || data.room === uid)) { k = data.room === uid ? 'room' : 'mine'; mine.set(String(p.new.note_id), k); } } if (k) cb({ kind: k }); }).subscribe();
  return () => { clearInterval(iv); sbc().removeChannel(ch); };
}
export async function heartNote(id, on) { if (on) { const r = await sbc().from('note_hearts').insert({ note_id: id, liker: uid }); if (r.error && r.error.code !== '23505') throw r.error; } else must(await sbc().from('note_hearts').delete().eq('note_id', id).eq('liker', uid)); }
export async function deleteNote(roomId, noteId) { must(await sbc().from('notes').delete().eq('id', noteId)); }

export function watchRoomNotes(roomId, cb) {
  if (!roomId || roomId.startsWith('sample:')) return () => {};
  const ch = sbc().channel('room-notes-' + roomId).on('postgres_changes', { event: '*', schema: 'public', table: 'notes', filter: `room=eq.${roomId}` }, () => cb()).subscribe();
  return () => sbc().removeChannel(ch);
}
export function watchMyNotes(cb) {
  let list = [];
  getNotes(uid).then((l) => { list = l; cb(list, []); }).catch(() => cb([], []));
  const ch = sbc().channel('my-notes').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notes', filter: `room=eq.${uid}` }, (p) => {
    const n = toNote(p.new); list = [n, ...list]; cb(list, n.by === uid ? [] : [n]);
  }).on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes', filter: `room=eq.${uid}` }, (p) => {
    const n = toNote(p.new); list = list.map((x) => (String(x.id) === String(n.id) ? n : n.pinned ? { ...x, pinned: false } : x)); cb(list, []);
  }).on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'notes' }, (p) => {
    const id = p.old && p.old.id; if (id == null || !list.some((x) => String(x.id) === String(id))) return; list = list.filter((x) => String(x.id) !== String(id)); cb(list, []);
  }).subscribe();
  return () => sbc().removeChannel(ch);
}

export async function visit(roomId) {
  if (!uid || roomId === uid || roomId.startsWith('sample:')) return;
  await sbc().from('visits').upsert({ room: roomId, visitor: uid, day: today() }, { onConflict: 'room,visitor,day', ignoreDuplicates: true });
}
export async function knock(roomId) {
  if (roomId.startsWith('sample:')) return;
  const { error } = await sbc().from('knocks').upsert({ room: roomId, visitor: uid }, { onConflict: 'room,visitor', ignoreDuplicates: true });
  if (error) throw error;
}
export async function counts(roomId) {
  if (roomId.startsWith('sample:')) return { today: 0, total: 0, knock: 0 };
  const q = (t, f) => { let x = sbc().from(t).select('*', { count: 'exact', head: true }).eq('room', roomId); if (f) x = f(x); return x; };
  const [a, b, c] = await withTimeout(Promise.all([q('visits', (x) => x.eq('day', today())), q('visits'), q('knocks')]));
  return { today: a.count || 0, total: b.count || 0, knock: c.count || 0 };
}

export async function uploadPhoto(blob) {
  const path = `${uid}/${today()}-${Date.now()}.jpg`;
  must(await sbc().storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  return { photoPath: path, url: photoUrl({ photoPath: path }) };
}
export const photoUrl = (room) => (room && room.photoPath ? sbc().storage.from('photos').getPublicUrl(room.photoPath).data.publicUrl : null);

// ───────── Day 3: 남의 방 하나 불러오기, 일촌, 사진첩 ─────────
export async function getRoom(id) {
  const row = must(await withTimeout(sbc().from('rooms').select('*').eq('user_id', id).maybeSingle()));
  return toRoom(row);
}
const toIlchon = (r) => ({ requester: r.requester, target: r.target, status: r.status, requesterName: r.requester_name, targetName: r.target_name, at: Date.parse(r.created_at), since: r.accepted_at ? Date.parse(r.accepted_at) : null });
// 내 일촌·받은 신청·보낸 신청
export async function myIlchons() {
  const rows = must(await withTimeout(sbc().from('ilchons').select('*').or(`requester.eq.${uid},target.eq.${uid}`)));
  const all = rows.map(toIlchon);
  const other = (x) => (x.requester === uid ? x.target : x.requester);
  const ids = [...new Set(all.map(other))];
  const rooms = ids.length ? must(await sbc().from('rooms').select('user_id,name,shirt,hair,wall').in('user_id', ids)) : [];
  const byId = Object.fromEntries(rooms.map((r) => [r.user_id, r]));
  const pack = (x) => ({ ...x, other: other(x), otherName: byId[other(x)] ? byId[other(x)].name : '알 수 없음', myCall: x.requester === uid ? x.requesterName : x.targetName, theirCall: x.requester === uid ? x.targetName : x.requesterName });
  return {
    friends: all.filter((x) => x.status === 'accepted').map(pack),
    incoming: all.filter((x) => x.status === 'pending' && x.target === uid).map(pack),
    outgoing: all.filter((x) => x.status === 'pending' && x.requester === uid).map(pack),
  };
}
export async function ilchonCount(roomId) {
  if (roomId.startsWith('sample:')) return 0;
  const q = (col) => sbc().from('ilchons').select('*', { count: 'exact', head: true }).eq('status', 'accepted').eq(col, roomId);
  const [a, b] = await Promise.all([q('requester'), q('target')]);
  return (a.count || 0) + (b.count || 0);
}
export async function requestIlchon(target, callName) {
  must(await sbc().from('ilchons').insert({ requester: uid, target, requester_name: String(callName || '').slice(0, 10) })); pushPoke();
}
export async function acceptIlchon(requester, callName) {
  must(await sbc().from('ilchons').update({ status: 'accepted', target_name: String(callName || '').slice(0, 10) }).eq('requester', requester).eq('target', uid)); pushPoke();
}
export async function removeIlchon(other) {
  must(await sbc().from('ilchons').delete().or(`and(requester.eq.${uid},target.eq.${other}),and(requester.eq.${other},target.eq.${uid})`));
}
export function watchIlchons(cb) {
  const ch = sbc().channel('my-ilchons').on('postgres_changes', { event: '*', schema: 'public', table: 'ilchons', filter: `target=eq.${uid}` }, () => cb()).on('postgres_changes', { event: '*', schema: 'public', table: 'ilchons', filter: `requester=eq.${uid}` }, () => cb()).subscribe();
  return () => sbc().removeChannel(ch);
}
export async function addPhotoHistory(path) { must(await sbc().from('photos').insert({ owner: uid, path, day: today() })); }
const toPhoto = (r) => ({ id: r.id, path: r.path, url: photoUrl({ photoPath: r.path }), day: r.day, album: r.album || '', caption: r.caption || '', vis: r.vis || 0, daily: r.daily !== false, hearts: r.photo_hearts && r.photo_hearts[0] ? r.photo_hearts[0].count : 0, comments: r.photo_comments && r.photo_comments[0] ? r.photo_comments[0].count : 0 });
export async function listPhotos(roomId) {
  if (roomId.startsWith('sample:')) return [];
  return must(await withTimeout(sbc().from('photos').select('*,photo_hearts(count),photo_comments(count)').eq('owner', roomId).order('id', { ascending: false }).limit(300))).map(toPhoto);
}
// ───────── Day 202: 사진첩 ─────────
export async function addAlbumPhoto(blob, o) { const path = `${uid}/a-${crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join('')}.jpg`; must(await sbc().storage.from('photos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
  const r = await sbc().from('photos').insert({ owner: uid, path, day: today(), album: o.album, caption: o.caption, vis: o.vis, daily: false }).select('*').single(); if (r.error) { await sbc().storage.from('photos').remove([path]).catch(() => {}); throw r.error; } return toPhoto(r.data); }
export async function editPhoto(id, o) { must(await sbc().from('photos').update({ album: o.album, caption: o.caption, vis: o.vis }).eq('id', id)); }
export async function removePhoto(p) { must(await sbc().from('photos').delete().eq('id', p.id)); await sbc().storage.from('photos').remove([p.path]).catch(() => {}); }
export async function photoCmts(id) { return must(await withTimeout(sbc().from('photo_comments').select('id,author,who,body,created_at').eq('photo', id).order('id').limit(200))).map((c) => ({ id: c.id, by: c.author, who: c.who, body: c.body, at: Date.parse(c.created_at) })); }
export async function addPhotoCmt(id, body) { must(await sbc().from('photo_comments').insert({ photo: id, body })); pushPoke(); }
export async function delPhotoCmt(id) { must(await sbc().from('photo_comments').delete().eq('id', id)); }
export async function heartPhoto(id, on) { const r = on ? await sbc().from('photo_hearts').insert({ photo: id }) : await sbc().from('photo_hearts').delete().eq('photo', id).eq('liker', uid); if (r.error && r.error.code !== '23505') throw r.error; }
export async function myPhotoHearts(ids) { if (!uid || !ids.length) return new Set(); return new Set(must(await sbc().from('photo_hearts').select('photo').eq('liker', uid).in('photo', ids)).map((x) => x.photo)); }
export async function albumActivity() { if (!uid) return []; const [c, h] = await Promise.all([sbc().from('photo_comments').select('photo,author,who,body,created_at,photos!inner(owner)').eq('photos.owner', uid).neq('author', uid).order('id', { ascending: false }).limit(20), sbc().from('photo_hearts').select('photo,liker,created_at,photos!inner(owner)').eq('photos.owner', uid).neq('liker', uid).order('created_at', { ascending: false }).limit(20)]); const hs = must(h), nm = await namesOf(hs.map((x) => x.liker)); return [...must(c).map((x) => ({ kind: 'cmt', at: Date.parse(x.created_at), by: x.author, who: x.who, body: x.body, photo: x.photo })), ...hs.map((x) => ({ kind: 'like', at: Date.parse(x.created_at), by: x.liker, who: (nm[x.liker] || {}).name || '이웃', photo: x.photo }))]; }
export const postUrl = (id) => `${cfg.toss ? location.origin + location.pathname : new URL('post.html', location.origin + location.pathname).href}?post=${encodeURIComponent(id)}${uid ? '&inv=' + uid : ''}`;
// 메신저 미리보기에 '친구가 초대했어요'가 나오는 다리 화면(hi.html)을 거쳐 방으로 가요
export const shareUrl = (id) => (cfg.toss ? location.origin + location.pathname : new URL('hi.html', location.origin + location.pathname).href) + '?room=' + encodeURIComponent(id) + (uid ? '&inv=' + encodeURIComponent(uid) : '');
export const supports = { ilchon: true, share: true, gallery: true, diary: true, pyeong: true, explore: true };
// ───────── Day 4: 다이어리, 일촌평, 둘러보기 ─────────
export async function listDiaries(roomId) {
  if (roomId.startsWith('sample:')) return [];
  return must(await withTimeout(sbc().from('diaries').select('*,diary_hearts(count),diary_comments(count)').eq('owner', roomId).order('created_at', { ascending: false }).limit(400))).map((d) => ({ id: d.id, body: d.body, mood: d.mood, at: Date.parse(d.created_at), path: d.photo, photo: d.photo ? mediaUrl(d.photo) : null, secret: !!d.secret, friends: d.audience === 'friends', weather: d.weather || 0, feel: d.feel || 0, paper: d.paper || 0, edited: !!d.edited_at, hearts: d.diary_hearts && d.diary_hearts[0] ? d.diary_hearts[0].count : 0, comments: d.diary_comments && d.diary_comments[0] ? d.diary_comments[0].count : 0 }));
}
// ───────── Day 203: 다이어리 ─────────
export async function editDiary(d, v) { const o = { body: String(v.body).slice(0, 1000), weather: v.weather, feel: v.feel, paper: v.paper, secret: v.vis === 2, audience: v.vis === 1 ? 'friends' : 'all', edited_at: new Date().toISOString() }; if (v.photo !== undefined) o.photo = v.photo; must(await sbc().from('diaries').update(o).eq('id', d.id)); if (v.photo !== undefined && d.path && d.path !== v.photo && d.path.startsWith(uid + '/')) await sbc().storage.from('media').remove([d.path]).catch(() => {}); }
export async function diaryCmts(id) { return must(await withTimeout(sbc().from('diary_comments').select('id,author,who,body,created_at').eq('diary', id).order('id').limit(200))).map((c) => ({ id: c.id, by: c.author, who: c.who, body: c.body, at: Date.parse(c.created_at) })); }
export async function addDiaryCmt(id, body) { must(await sbc().from('diary_comments').insert({ diary: id, body })); pushPoke(); }
export async function delDiaryCmt(id) { must(await sbc().from('diary_comments').delete().eq('id', id)); }
export async function heartDiary(id, on) { const r = on ? await sbc().from('diary_hearts').insert({ diary: id }) : await sbc().from('diary_hearts').delete().eq('diary', id).eq('liker', uid); if (r.error && r.error.code !== '23505') throw r.error; }
export async function myDiaryHearts(ids) { if (!uid || !ids.length) return new Set(); return new Set(must(await sbc().from('diary_hearts').select('diary').eq('liker', uid).in('diary', ids)).map((x) => x.diary)); }
export async function diaryActivity() { if (!uid) return []; const [c, h] = await Promise.all([sbc().from('diary_comments').select('diary,author,who,body,created_at,diaries!inner(owner)').eq('diaries.owner', uid).neq('author', uid).order('id', { ascending: false }).limit(20), sbc().from('diary_hearts').select('diary,liker,created_at,diaries!inner(owner)').eq('diaries.owner', uid).neq('liker', uid).order('created_at', { ascending: false }).limit(20)]); const hs = must(h), nm = await namesOf(hs.map((x) => x.liker)); return [...must(c).map((x) => ({ kind: 'cmt', at: Date.parse(x.created_at), by: x.author, who: x.who, body: x.body, diary: x.diary })), ...hs.map((x) => ({ kind: 'like', at: Date.parse(x.created_at), by: x.liker, who: (nm[x.liker] || {}).name || '이웃', diary: x.diary }))]; }
export async function addDiary(body, mood, opt = {}) { must(await sbc().from('diaries').insert({ owner: uid, body: String(body).slice(0, 1000), mood: String(mood || '').slice(0, 20), weather: opt.weather || 0, feel: opt.feel || 0, paper: opt.paper || 0, secret: !!opt.secret, photo: opt.secret ? null : opt.photo || null, audience: opt.friends ? 'friends' : 'all' })); }
export async function deleteDiary(id) { const { data } = await sbc().from('diaries').select('photo').eq('id', id).maybeSingle(); must(await sbc().from('diaries').delete().eq('id', id)); if (data && data.photo && data.photo.startsWith(uid + '/')) await sbc().storage.from('media').remove([data.photo]); }
export async function listPyeongs(roomId) {
  if (roomId.startsWith('sample:')) return [];
  return must(await withTimeout(sbc().from('pyeongs').select('*').eq('room', roomId).order('created_at', { ascending: false }).limit(30))).map((p) => ({ author: p.author, who: p.author_name, body: p.body, at: Date.parse(p.created_at) }));
}
export async function savePyeong(roomId, who, body) { must(await sbc().from('pyeongs').upsert({ room: roomId, author: uid, author_name: String(who).slice(0, 12), body: String(body).slice(0, 30) })); }
export async function deletePyeong(roomId, author) { must(await sbc().from('pyeongs').delete().eq('room', roomId).eq('author', author)); }
// 오늘 많이 놀러 간 방: 오늘 방문 기록을 세어 줄 세움
export async function todayHot() {
  const rows = must(await withTimeout(sbc().from('visits').select('room').eq('day', today()).limit(1000)));
  const c = {}; for (const r of rows) c[r.room] = (c[r.room] || 0) + 1; return c;
}

// ───────── Day 5: 지금 같은 방에 있는 사람(실시간) ─────────
export function joinLive(roomId, me, h) {
  if (!roomId || roomId.startsWith('sample:')) return null;
  let ch;
  try {
    ch = sbc().channel('live:' + roomId, { config: { presence: { key: uid }, broadcast: { self: false } } });
    ch.on('presence', { event: 'sync' }, () => h.sync(ch.presenceState()))
      .on('broadcast', { event: 'move' }, ({ payload }) => h.move(payload))
      .on('broadcast', { event: 'emote' }, ({ payload }) => h.emote(payload))
      .on('broadcast', { event: 'say' }, ({ payload }) => h.say && h.say(payload))
      .on('broadcast', { event: 'rtc' }, ({ payload }) => { if (payload && payload.to === uid && h.rtc) h.rtc(payload); })
      .on('broadcast', { event: 'poke' }, ({ payload }) => { if (payload && payload.to === uid && h.poke) h.poke(payload); })
      .on('broadcast', { event: 'near' }, ({ payload }) => { if (payload && payload.to === uid && h.near) h.near(payload); })
      .subscribe(async (st) => { if (st === 'SUBSCRIBED') { try { await ch.track({ id: uid, ...me }); } catch (e) {} } });
  } catch (e) { return null; }
  return {
    move: (x, z, pose) => { me.x = x; me.z = z; me.pose = pose || null; ch.send({ type: 'broadcast', event: 'move', payload: { id: uid, x, z, pose: pose || null } }); ch.track({ id: uid, ...me }).catch(() => {}); },
    hop: (x, z, end) => { me.x = x; me.z = z; me.pose = null; ch.send({ type: 'broadcast', event: 'move', payload: { id: uid, x, z } }); if (end) ch.track({ id: uid, ...me }).catch(() => {}); },
    set: (o) => { Object.assign(me, o); ch.track({ id: uid, ...me }).catch(() => {}); },
    rtc: (m) => ch.send({ type: 'broadcast', event: 'rtc', payload: { id: uid, ...m } }),
    emote: (e) => ch.send({ type: 'broadcast', event: 'emote', payload: { id: uid, e } }),
    poke: (to) => ch.send({ type: 'broadcast', event: 'poke', payload: { id: uid, to, name: String(me.name || '').slice(0, 12) } }),
    near: (to, k) => ch.send({ type: 'broadcast', event: 'near', payload: { id: uid, to, k } }),
    say: (text) => ch.send({ type: 'broadcast', event: 'say', payload: { id: uid, text: String(text).slice(0, 40) } }),
    leave: () => { try { sbc().removeChannel(ch); } catch (e) {} },
  };
}

// ───────── Day 6: 발자국(누가 다녀갔나) ─────────
export async function listVisitors(roomId) {
  if (roomId.startsWith('sample:')) return [];
  const rows = must(await withTimeout(sbc().from('visits').select('visitor,day,at').eq('room', roomId).order('day', { ascending: false }).order('at', { ascending: true }).limit(80)));
  const ids = [...new Set(rows.map((r) => r.visitor))];
  const rooms = ids.length ? must(await sbc().from('rooms').select('user_id,name,shirt,wall').in('user_id', ids)) : [];
  const by = Object.fromEntries(rooms.map((r) => [r.user_id, r]));
  return rows.filter((r) => by[r.visitor]).map((r) => ({ id: r.visitor, day: r.day, at: r.at, name: by[r.visitor].name, shirt: by[r.visitor].shirt }));
}
export async function deleteMyRoom() { must(await sbc().from('rooms').delete().eq('user_id', uid)); }
export async function roomsByTag(tag) { const t = String(tag || '').trim().slice(0, 12); if (!t) return []; return must(await withTimeout(sbc().from('rooms').select('*').contains('tags', [t]).order('updated_at', { ascending: false }).limit(30))).map(toRoom); }
export async function searchRooms(q) {
  const t = String(q || '').trim().slice(0, 10).replace(/[%_\\,()]/g, ''); if (!t) return [];
  return must(await withTimeout(sbc().from('rooms').select('*').ilike('name', `%${t}%`).neq('user_id', uid).limit(20))).map(toRoom);
}

// ───────── Day 11: 숏폼 피드 · 좋아요 · 댓글 · 스토리 · 그룹 · 차단 · 열쇠코인 상점 ─────────
export const mediaUrl = (path) => (path ? sbc().storage.from('media').getPublicUrl(path).data.publicUrl : null);
export async function uploadMedia(file, kind, onProgress) {
  const ext = kind === 'voice' ? ((file.type.split('/')[1] || 'webm').split(';')[0].replace('mpeg', 'mp3')) : kind === 'doodle' ? 'png' : kind === 'video' ? ((file.type.split('/')[1] || 'mp4').replace('quicktime', 'mov')) : 'jpg';
  const path = `${uid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const type = (file.type || (kind === 'video' ? 'video/mp4' : kind === 'voice' ? 'audio/webm' : 'image/jpeg')).split(';')[0];
  if (onProgress && typeof XMLHttpRequest !== 'undefined') {
    const { data } = await sbc().auth.getSession(); const tok = data.session && data.session.access_token;
    await new Promise((res, rej) => { const x = new XMLHttpRequest(); x.open('POST', `${cfg.supabaseUrl}/storage/v1/object/media/${path}`); x.setRequestHeader('Authorization', 'Bearer ' + tok); x.setRequestHeader('apikey', cfg.supabaseKey); x.setRequestHeader('Content-Type', type); x.setRequestHeader('x-upsert', 'false');
      x.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(e.loaded / e.total); }; x.onload = () => (x.status < 300 ? res() : rej(new Error(x.status === 413 ? 'too large' : 'upload ' + x.status + ' ' + x.responseText))); x.onerror = () => rej(new Error('network')); x.send(file); });
    return path;
  }
  must(await sbc().storage.from('media').upload(path, file, { contentType: type, upsert: false }));
  return path;
}
async function namesOf(ids) {
  const u = [...new Set(ids)].filter(Boolean); if (!u.length) return {};
  const rows = must(await sbc().from('rooms').select('user_id,name,shirt,hair,tags').in('user_id', u));
  if (rows.length < u.length) { const got = new Set(rows.map((r) => r.user_id)); try { rows.push(...(await doorOf(u.filter((x) => !got.has(x))))); } catch (e) {} }
  return Object.fromEntries(rows.map((r) => [r.user_id, { name: r.name, shirt: r.shirt, hair: r.hair, tags: r.tags || [] }]));
}
export async function myBookmarks() { if (!uid) return []; return must(await sbc().from('bookmarks').select('post_id,folder').eq('user_id', uid).order('created_at', { ascending: false }).limit(200)).map((b) => ({ id: b.post_id, folder: b.folder || '' })); }
export async function bookmark(postId, on, folder = '') { if (on) { const f = String(folder || '').trim().slice(0, 12); const r = await sbc().from('bookmarks').insert({ user_id: uid, post_id: postId, folder: f }); if (r.error) { if (r.error.code !== '23505') throw r.error; must(await sbc().from('bookmarks').update({ folder: f }).eq('user_id', uid).eq('post_id', postId)); } } else must(await sbc().from('bookmarks').delete().eq('user_id', uid).eq('post_id', postId)); }
export async function renameFolder(from, to) { must(await sbc().from('bookmarks').update({ folder: String(to || '').trim().slice(0, 12) }).eq('user_id', uid).eq('folder', from)); }
export async function listFeed({ owner, owners, group, kind, limit = 20, before, tag, topic, ids: onlyIds } = {}) {
  let q = sbc().from('posts').select('id,owner,kind,path,thumb,caption,group_id,bgm,audience,pics,deco,topic,poll,created_at,post_likes(count),post_comments(count)').order('created_at', { ascending: false }).limit(limit);
  if (owner) q = q.eq('owner', owner); if (kind) q = q.eq('kind', kind); if (topic) { q = q.eq('topic', topic); if (topic === 'today') q = q.gte('created_at', today() + 'T00:00:00+09:00'); } if (before) q = q.lt('created_at', new Date(before).toISOString()); if (tag) { const t = String(tag).replace(/[^0-9A-Za-z가-힣_]/g, '').slice(0, 20); if (t) q = q.ilike('caption', `%#${t}%`); }
  if (onlyIds) { if (!onlyIds.length) return []; q = q.in('id', onlyIds.slice(0, 200)); }
  if (owners) { if (!owners.length) return []; q = q.in('owner', owners.slice(0, 200)); }
  q = onlyIds ? q : group ? q.eq('group_id', group) : owner || tag || owners ? q : q.is('group_id', null);
  const rows = must(await q); const ids = rows.map((r) => r.id);
  const pi = rows.filter((r) => (r.poll || []).length).map((r) => r.id);
  const [pl, mine, names] = await Promise.all([pi.length ? pollCounts(pi).catch(() => ({})) : {}, ids.length && uid ? sbc().from('post_likes').select('post_id').eq('liker', uid).in('post_id', ids).then((x) => must(x).map((r) => r.post_id)) : [], namesOf(rows.map((r) => r.owner))]); // 셋을 한꺼번에 물어 빨리 보여 줘요
  return rows.map((r) => ({ topic: r.topic || '', aud: r.audience, poll: r.poll || [], votes: pl[r.id] || null, id: r.id, owner: r.owner, kind: r.kind, url: r.path ? mediaUrl(r.path) : '', path: r.path, pics: (r.pics || []).map(mediaUrl), picPaths: r.pics || [], deco: r.deco || {}, thumb: r.thumb || '', thumbUrl: r.thumb ? mediaUrl(r.thumb) : '', caption: r.caption, group: r.group_id, friendsOnly: r.audience === 'friends', bgm: r.bgm || '', tags: (names[r.owner] || {}).tags || [], at: Date.parse(r.created_at), likes: (r.post_likes[0] || {}).count || 0, comments: (r.post_comments[0] || {}).count || 0, liked: mine.includes(r.id), name: (names[r.owner] || {}).name || '이웃', shirt: (names[r.owner] || {}).shirt, hair: (names[r.owner] || {}).hair }));
}
export async function setAudience(id, aud) { must(await sbc().from('posts').update({ audience: aud === 'friends' ? 'friends' : 'all' }).eq('id', id).eq('owner', uid)); }
export async function editCaption(id, caption) { must(await sbc().from('posts').update({ caption: String(caption || '').slice(0, 150) }).eq('id', id).eq('owner', uid)); }
export async function createPost({ kind, path, caption, group, bgm, audience, thumb, pics, deco, topic, poll }) { return must(await sbc().from('posts').insert({ owner: uid, kind, path, thumb: thumb || '', pics: pics || [], deco: deco || {}, caption: (caption || '').slice(0, kind === 'video' ? 150 : 500), group_id: group || null, bgm: bgm || '', topic: topic || '', poll: poll || [], audience: ['friends', 'me'].includes(audience) ? audience : 'all' }).select('id').single()).id; }
export async function setAud(id, a) { must(await sbc().from('posts').update({ audience: a }).eq('id', id).eq('owner', uid)); }
export async function editPost(id, caption, deco) { must(await sbc().from('posts').update({ caption: String(caption || '').slice(0, 500), deco: deco || {} }).eq('id', id).eq('owner', uid)); }
export async function deletePost(id, path, thumb, pics = []) { must(await sbc().from('posts').delete().eq('id', id).eq('owner', uid)); const rm = [path, thumb, ...pics].filter((x) => x && x.startsWith(uid + '/')); if (rm.length) await sbc().storage.from('media').remove(rm); }
export async function like(postId, on) { if (on) { const r = await sbc().from('post_likes').insert({ post_id: postId, liker: uid }); if (r.error && r.error.code !== '23505') throw r.error; } else must(await sbc().from('post_likes').delete().eq('post_id', postId).eq('liker', uid)); }
export async function listComments(postId) {
  const list = must(await sbc().from('post_comments').select('id,author,who,body,created_at,parent').eq('post_id', postId).order('created_at', { ascending: true }).limit(150)).map((c) => ({ id: c.id, author: c.author, who: c.who, body: c.body, parent: c.parent || null, at: Date.parse(c.created_at), likes: 0, liked: false }));
  if (list.length) { const ls = must(await sbc().from('comment_likes').select('comment_id,liker').in('comment_id', list.map((c) => c.id))); const by = new Map(list.map((c) => [c.id, c])); for (const l of ls) { const c = by.get(l.comment_id); if (!c) continue; c.likes++; if (l.liker === uid) c.liked = true; } }
  return list;
}
export async function likeComment(id, on) { if (on) { const r = await sbc().from('comment_likes').insert({ comment_id: id, liker: uid }); if (r.error && r.error.code !== '23505') throw r.error; } else must(await sbc().from('comment_likes').delete().eq('comment_id', id).eq('liker', uid)); }
export async function addComment(postId, who, body, parent) { must(await sbc().from('post_comments').insert({ post_id: postId, author: uid, who: who.slice(0, 10), body: body.slice(0, 100), ...(parent ? { parent } : {}) })); pushPoke(); }
export async function deleteComment(id) { must(await sbc().from('post_comments').delete().eq('id', id)); }
export async function listStories() {
  const rows = must(await sbc().from('stories').select('id,owner,kind,path,caption,created_at,highlight').gt('created_at', new Date(Date.now() - 864e5).toISOString()).order('created_at', { ascending: true }).limit(200));
  const names = await namesOf(rows.map((r) => r.owner));
  return rows.map((r) => ({ id: r.id, owner: r.owner, kind: r.kind, url: mediaUrl(r.path), path: r.path, caption: r.caption, at: Date.parse(r.created_at), name: (names[r.owner] || {}).name || '이웃', shirt: (names[r.owner] || {}).shirt, hair: (names[r.owner] || {}).hair, hl: !!r.highlight }));
}
export async function listHighlights(owner) {
  const rows = must(await sbc().from('stories').select('id,owner,kind,path,caption,created_at').eq('owner', owner).eq('highlight', true).order('created_at', { ascending: false }).limit(30));
  const names = await namesOf([owner]);
  return rows.map((r) => ({ id: r.id, owner: r.owner, kind: r.kind, url: mediaUrl(r.path), path: r.path, caption: r.caption, at: Date.parse(r.created_at), name: (names[r.owner] || {}).name || '이웃', shirt: (names[r.owner] || {}).shirt, hair: (names[r.owner] || {}).hair, hl: true }));
}
export async function setHighlight(id, on) { must(await sbc().from('stories').update({ highlight: !!on }).eq('id', id).eq('owner', uid)); }
export async function addStory({ kind, path, caption, audience }) { must(await sbc().from('stories').insert({ owner: uid, kind, path, caption: (caption || '').slice(0, 60), audience: audience === 'friends' ? 'friends' : 'all' })); }
export async function viewStory(id, who) { if (!uid) return; const r = await sbc().from('story_views').insert({ story_id: id, viewer: uid, who: String(who || '').slice(0, 12) }); if (r.error && r.error.code !== '23505' && r.error.code !== '42501') throw r.error; }
export async function storyViewers(id) { return must(await sbc().from('story_views').select('who,viewer,created_at').eq('story_id', id).order('created_at', { ascending: false }).limit(100)).map((v) => ({ who: v.who, by: v.viewer, at: Date.parse(v.created_at) })); }
export async function deleteStory(id, path) { must(await sbc().from('stories').delete().eq('id', id).eq('owner', uid)); if (path) await sbc().storage.from('media').remove([path]); }
export async function listGroups() {
  const rows = must(await sbc().from('groups').select('id,owner,name,intro,emoji,created_at,group_members(count)').order('created_at', { ascending: false }).limit(60));
  const mine = uid ? must(await sbc().from('group_members').select('group_id').eq('member', uid)).map((r) => r.group_id) : [];
  return rows.map((g) => ({ id: g.id, owner: g.owner, name: g.name, intro: g.intro, emoji: g.emoji, members: (g.group_members[0] || {}).count || 0, joined: mine.includes(g.id) }));
}
export async function createGroup({ name, intro, emoji }, who) { const g = must(await sbc().from('groups').insert({ owner: uid, name: name.slice(0, 20), intro: (intro || '').slice(0, 80), emoji: emoji || '🏠' }).select('id').single()); await joinGroup(g.id, who); return g.id; }
export async function joinGroup(id, who) { const r = await sbc().from('group_members').insert({ group_id: id, member: uid, who: (who || '이웃').slice(0, 10) }); if (r.error && r.error.code !== '23505') throw r.error; }
export async function leaveGroup(id) { must(await sbc().from('group_members').delete().eq('group_id', id).eq('member', uid)); }
export async function groupMembers(id) { return must(await sbc().from('group_members').select('member,who,joined_at').eq('group_id', id).order('joined_at').limit(200)).map((m) => ({ id: m.member, who: m.who })); }
// Day 580: 내가 든 모임에 나중에 들어온 사람들
export async function myMates() { if (!uid) return []; const me = must(await sbc().from('group_members').select('group_id,joined_at').eq('member', uid)); if (!me.length) return []; const at = Object.fromEntries(me.map((r) => [r.group_id, Date.parse(r.joined_at)])); const L = must(await sbc().from('group_members').select('group_id,member,who,joined_at,groups(name,emoji)').in('group_id', me.map((r) => r.group_id)).neq('member', uid).order('joined_at', { ascending: false }).limit(40)); return L.map((r) => ({ id: r.member, who: r.who, at: Date.parse(r.joined_at), g: { i: r.group_id, n: (r.groups || {}).name || '모임', e: (r.groups || {}).emoji || '🏠' } })).filter((r) => r.at > at[r.g.i]); }
export async function myBlocks() { if (!uid) return []; return must(await sbc().from('blocks').select('blocked').eq('blocker', uid)).map((r) => r.blocked); }
export async function block(id) { const r = await sbc().from('blocks').insert({ blocker: uid, blocked: id }); if (r.error && r.error.code !== '23505') throw r.error; }
export async function unblock(id) { must(await sbc().from('blocks').delete().eq('blocker', uid).eq('blocked', id)); }
// Day 150: 올해 내 방 돌아보기 숫자(1월 1일부터)
export async function yearStats(year) {
  const from = `${year}-01-01T00:00:00+09:00`, day0 = `${year}-01-01`;
  const cnt = async (q) => { const r = await withTimeout(q); return r.error ? 0 : (r.count || 0); };
  const h = (t) => sbc().from(t).select('*', { count: 'exact', head: true });
  const [visits, notes, photos, posts, checkins, written, friends] = await Promise.all([
    cnt(h('visits').eq('room', uid).neq('visitor', uid).gte('day', day0)),
    cnt(h('notes').eq('room', uid).neq('author', uid).gte('created_at', from)),
    cnt(h('photos').eq('owner', uid).gte('created_at', from)),
    cnt(h('posts').eq('owner', uid).gte('created_at', from)),
    cnt(h('checkins').eq('user_id', uid).gte('day', day0)),
    cnt(h('notes').eq('author', uid).neq('room', uid).gte('created_at', from)),
    ilchonCount(uid).catch(() => 0)]);
  let hearts = 0, top = [];
  try { hearts = await cnt(sbc().from('post_likes').select('post_id,posts!inner(owner)', { count: 'exact', head: true }).eq('posts.owner', uid).neq('liker', uid).gte('created_at', from)); } catch (e) {}
  try { const rows = must(await withTimeout(sbc().from('visits').select('visitor').eq('room', uid).neq('visitor', uid).gte('day', day0).limit(5000)));
    const c = {}; for (const r of rows) c[r.visitor] = (c[r.visitor] || 0) + 1; const ids = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 3);
    if (ids.length) { const rs = must(await sbc().from('rooms').select('user_id,name').in('user_id', ids.map((x) => x[0]))); const by = Object.fromEntries(rs.map((r) => [r.user_id, r.name])); top = ids.filter((x) => by[x[0]]).map(([id, n]) => ({ id, name: by[id], n })); } } catch (e) {}
  return { visits, notes, photos, posts, checkins, written, friends, hearts, top };
}
export async function myVows() { return must(await withTimeout(sbc().from('vows').select('year,body,created_at').eq('user_id', uid).order('year', { ascending: false }).limit(10))); }
export async function saveVow(year, body) { must(await sbc().from('vows').upsert({ user_id: uid, year, body }, { onConflict: 'user_id,year' })); }
export async function openGift() { const r = await sbc().from('gifts').insert({ user_id: uid }); if (r.error) { if (r.error.code === '23505' || r.error.code === '42501') return false; throw r.error; } return true; }
export async function checkIn() { const r = await sbc().from('checkins').insert({ user_id: uid }); if (r.error) { if (r.error.code === '23505') return false; throw r.error; } return true; }
export async function myCheckins() { return must(await sbc().from('checkins').select('day').eq('user_id', uid).order('day', { ascending: false }).limit(60)).map((x) => x.day); }
export async function coins() { return must(await sbc().rpc('doory_coins', { uid })); }
export async function listShop() { return must(await sbc().from('shop_items').select('id,kind,name,price').order('price')); }
export async function myPurchases() { if (!uid) return []; return must(await sbc().from('purchases').select('item').eq('buyer', uid)).map((r) => r.item); }
export async function buy(item) { must(await sbc().from('purchases').insert({ buyer: uid, item })); }
supports.feed = true; supports.groups = true; supports.block = true; supports.shop = true;
// ───────── Day 12: 신고 · 내 글 소식 ─────────
export async function report(kind, target, reason) { const r = await sbc().from('reports').insert({ reporter: uid, kind, target: String(target).slice(0, 80), reason }); if (r.error && r.error.code !== '23505') throw r.error; }
export async function myPostActivity() {
  if (!uid) return [];
  const [cm, lk] = await Promise.all([
    sbc().from('post_comments').select('id,author,who,body,created_at,post_id,posts!inner(owner)').eq('posts.owner', uid).neq('author', uid).order('created_at', { ascending: false }).limit(20),
    sbc().from('post_likes').select('liker,created_at,post_id,posts!inner(owner)').eq('posts.owner', uid).neq('liker', uid).order('created_at', { ascending: false }).limit(20),
  ]);
  const likes = must(lk), comments = must(cm), names = await namesOf(likes.map((l) => l.liker));
  return [...comments.map((c) => ({ kind: 'comment', who: c.who, by: c.author, body: c.body, post: c.post_id, at: Date.parse(c.created_at) })), ...likes.map((l) => ({ kind: 'like', who: (names[l.liker] || {}).name || '이웃', by: l.liker, post: l.post_id, at: Date.parse(l.created_at) }))];
}
export async function myReplyActivity() {
  const mineC = must(await sbc().from('post_comments').select('id').eq('author', uid).is('parent', null).order('created_at', { ascending: false }).limit(200)).map((c) => c.id); if (!mineC.length) return [];
  return must(await sbc().from('post_comments').select('who,body,post_id,author,created_at,posts(owner)').in('parent', mineC).neq('author', uid).order('created_at', { ascending: false }).limit(20)).map((c) => ({ who: c.who, body: c.body, post: c.post_id, owner: c.posts && c.posts.owner, by: c.author, at: Date.parse(c.created_at) }));
}
export function watchMyPosts(cb) {
  let mine = new Set();
  const refresh = () => sbc().from('posts').select('id').eq('owner', uid).limit(500).then(({ data }) => { mine = new Set((data || []).map((r) => r.id)); });
  refresh();
  const ch = sbc().channel('my-posts')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'post_comments' }, async (p) => { if (p.new.author === uid) return; if (p.new.parent) { const { data } = await sbc().from('post_comments').select('author').eq('id', p.new.parent).maybeSingle(); if (data && data.author === uid) return cb({ kind: 'reply', who: p.new.who, body: p.new.body, post: p.new.post_id }); } if (mine.has(p.new.post_id)) cb({ kind: 'comment', who: p.new.who, body: p.new.body }); })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'post_likes' }, (p) => { if (mine.has(p.new.post_id) && p.new.liker !== uid) cb({ kind: 'like' }); })
    .subscribe();
  return { refresh, stop: () => sbc().removeChannel(ch) };
}
supports.report = true;
export async function weekHot() {
  const since = new Date(Date.now() - 6 * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const rows = must(await withTimeout(sbc().from('visits').select('room').gte('day', since).limit(5000)));
  const c = {}; for (const r of rows) c[r.room] = (c[r.room] || 0) + 1; return c;
}
export async function visitStats(roomId, days = 14) {
  const since = new Date(Date.now() - (days - 1) * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
  const rows = must(await withTimeout(sbc().from('visits').select('day').eq('room', roomId).gte('day', since).limit(5000)));
  const c = {}; for (const r of rows) c[r.day] = (c[r.day] || 0) + 1;
  const out = []; for (let i = days - 1; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' }); out.push({ day: d, n: c[d] || 0 }); }
  return out;
}
export async function claimInvite(inviter) { if (!inviter || inviter === uid) return false; const r = await sbc().from('invites').insert({ invitee: uid, inviter }); if (r.error) { if (r.error.code === '23505') return false; throw r.error; } return true; }
// 내 초대로 이사 온 친구들(최근 것부터)
export async function myInvitees() { if (!uid) return []; const v = must(await sbc().from('invites').select('invitee,created_at').eq('inviter', uid).order('created_at', { ascending: false }).limit(60)); if (!v.length) return []; const r = must(await sbc().from('rooms').select('user_id,name,shirt,hair,items').in('user_id', v.map((x) => x.invitee))); return v.map((x) => { const q = r.find((y) => y.user_id === x.invitee); return q ? { id: x.invitee, at: Date.parse(x.created_at), name: q.name, shirt: q.shirt, hair: q.hair, items: Array.isArray(q.items) ? q.items : [] } : null; }).filter(Boolean); }
export async function inviteCount() { const r = await sbc().from('invites').select('invitee', { count: 'exact', head: true }).eq('inviter', uid); if (r.error) throw r.error; return r.count || 0; }
export async function myHiddenPosts() { if (!uid) return []; const { data, error } = await sbc().rpc('doory_my_hidden'); if (error) return []; return (data || []).map((x) => String(typeof x === 'object' ? Object.values(x)[0] : x)); }
export async function myWrittenNotes() {
  if (!uid) return [];
  const rows = must(await sbc().from('notes').select('id,room,body,reply,created_at').eq('author', uid).order('created_at', { ascending: false }).limit(60));
  const names = await namesOf([...new Set(rows.map((r) => r.room))]);
  return rows.map((r) => ({ id: r.id, room: r.room, roomName: (names[r.room] || {}).name || '사라진 방', text: r.body, reply: r.reply || '', at: Date.parse(r.created_at) }));
}
export async function pinNote(id, on) { if (on) must(await sbc().from('notes').update({ pinned: false }).eq('room', uid).eq('pinned', true)); must(await sbc().from('notes').update({ pinned: !!on }).eq('id', id).eq('room', uid)); }
export async function replyNote(id, text) { must(await sbc().from('notes').update({ reply: String(text || '').slice(0, 60) }).eq('id', id).eq('room', uid)); }
export async function myReplies() {
  if (!uid) return [];
  const rows = must(await sbc().from('notes').select('id,room,body,reply,replied_at').eq('author', uid).neq('reply', '').order('replied_at', { ascending: false }).limit(20));
  const rooms = rows.length ? must(await sbc().from('rooms').select('user_id,name').in('user_id', [...new Set(rows.map((r) => r.room))])) : [];
  const nm = Object.fromEntries(rooms.map((r) => [r.user_id, r.name]));
  return rows.map((r) => ({ room: r.room, name: nm[r.room] || '이웃', body: r.body, reply: r.reply, at: Date.parse(r.replied_at) }));
}
export function watchMyReplies(cb) {
  const ch = sbc().channel('my-replies').on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'notes', filter: `author=eq.${uid}` }, (p) => { if (p.new.reply && p.new.reply !== (p.old && p.old.reply)) cb({ room: p.new.room, reply: p.new.reply, body: bokT(p.new.body) }); }).subscribe();
  return () => sbc().removeChannel(ch);
}
export async function removeMedia(path) { if (path && path.startsWith(uid + '/')) await sbc().storage.from('media').remove([path]); }
export async function deleteAccount() {
  const paths = [];
  const posts = must(await sbc().from('posts').select('path,thumb').eq('owner', uid)); paths.push(...posts.map((p) => p.path), ...posts.map((p) => p.thumb).filter(Boolean));
  const st = must(await sbc().from('stories').select('path').eq('owner', uid)); paths.push(...st.map((p) => p.path));
  const notes = must(await sbc().from('notes').select('doodle').eq('author', uid).neq('doodle', '')); paths.push(...notes.map((n) => n.doodle));
  const dys = must(await sbc().from('diaries').select('photo').eq('owner', uid).not('photo', 'is', null)); paths.push(...dys.map((d) => d.photo));
  const room = await loadMyRoom().catch(() => null); const w = room && Array.isArray(room.items) ? room.items.find((d) => d.type === '_wear') : null; if (w && w.voice) paths.push(w.voice);
  paths.push(...must(await sbc().from('designs').select('img').eq('owner', uid)).map((d) => d.img));
  const mine = paths.filter((p) => p && p.startsWith(uid + '/'));
  for (let i = 0; i < mine.length; i += 100) await sbc().storage.from('media').remove(mine.slice(i, i + 100));
  const ph = must(await sbc().from('photos').select('path').eq('owner', uid)).map((p) => p.path).filter((p) => p && p.startsWith(uid + '/'));
  if (room && room.photoPath) ph.push(room.photoPath);
  if (ph.length) await sbc().storage.from('photos').remove([...new Set(ph)]);
  must(await sbc().rpc('doory_delete_me'));
  await sbc().auth.signOut().catch(() => {});
  try { localStorage.clear(); } catch (e) {}
}
export async function moveLink() { const { data } = await sbc().auth.getSession(); const t = data.session && data.session.refresh_token; if (!t) throw new Error('no session'); return location.origin + location.pathname + '?move=' + encodeURIComponent(t); }

// ───────── Day 180: 사랑방(모두가 모이는 방) ─────────
supports.salon = true;
const toSay = (m) => ({ id: m.id, by: m.author, who: m.name, text: m.body, shirt: m.shirt, at: Date.parse(m.created_at) });
export async function salonList(room = null) { const q = sbc().from('salon_msgs').select('*'); return must(await withTimeout((room ? q.eq('room', room) : q.is('room', null)).order('id', { ascending: false }).limit(60))).map(toSay).reverse(); }
export async function salonSay(text, room = null) { const o = { body: String(text).trim().slice(0, 80) }; if (room) o.room = room; const r = await sbc().from('salon_msgs').insert(o); if (r.error) throw r.error; }
export async function salonDel(id) { must(await sbc().from('salon_msgs').delete().eq('id', id)); }
export function salonWatch(cb, room = null) { const o = { schema: 'public', table: 'salon_msgs' }, ch = sbc().channel('salon-msgs:' + (room || 'all') + ':' + Date.now()).on('postgres_changes', { ...o, event: 'INSERT', ...(room ? { filter: 'room=eq.' + room } : {}) }, (p) => { if (room || !(p.new && p.new.room)) cb(); }).on('postgres_changes', { ...o, event: 'DELETE' }, () => cb()).subscribe(); return () => { try { sbc().removeChannel(ch); } catch (e) {} }; }
// 들어가지 않고 지금 몇 명 있는지만 보기
export function salonPeek(cb) { let ch; try { ch = sbc().channel('live:salon'); ch.on('presence', { event: 'sync' }, () => cb(Object.keys(ch.presenceState()).length)).subscribe(); } catch (e) { return () => {}; } return () => { try { sbc().removeChannel(ch); } catch (e) {} }; }

// ───────── Day 181: 열쇠친구 1:1 대화 + 접속 중 표시 ─────────
supports.dm = true;
const INV = /^\[초대:([0-9a-f-]{36})\] ([\s\S]{1,20})$/;
const toDm = (m) => ({ id: m.id, by: m.sender, to: m.target, ...((x) => (x ? { inv: x[1], text: `‘${x[2]}’ 사랑방에 초대했어요` } : { text: m.body }))(INV.exec(m.body)), at: Date.parse(m.created_at), seen: !!m.seen_at });
export async function dmList(other) { return must(await withTimeout(sbc().from('dms').select('*').or(`and(sender.eq.${uid},target.eq.${other}),and(sender.eq.${other},target.eq.${uid})`).order('id', { ascending: false }).limit(100))).map(toDm).reverse(); }
// 친구마다 마지막 말과 안 읽은 수
export async function dmHeads() {
  const [last, un] = await Promise.all([sbc().from('dms').select('*').order('id', { ascending: false }).limit(200), sbc().from('dms').select('sender').eq('target', uid).is('seen_at', null).limit(500)]);
  const h = {}; for (const m of must(last).map(toDm)) { const o = m.by === uid ? m.to : m.by; if (!h[o]) h[o] = { last: m, n: 0 }; }
  for (const x of must(un)) { h[x.sender] = h[x.sender] || { last: null, n: 0 }; h[x.sender].n++; } return h;
}
export async function dmSay(other, text) { const r = await sbc().from('dms').insert({ target: other, body: String(text).trim().slice(0, 200) }); if (r.error) throw r.error; pushPoke(); }
export async function dmSeen(other) { must(await sbc().from('dms').update({ seen_at: new Date().toISOString() }).eq('target', uid).eq('sender', other).is('seen_at', null)); }
export async function dmDel(id) { must(await sbc().from('dms').delete().eq('id', id)); }
export function dmWatch(cb) { const on = (e, f) => [ 'postgres_changes', { event: e, schema: 'public', table: 'dms', filter: f }, (p) => cb(p.eventType, p.new && p.new.id ? toDm(p.new) : null) ]; sbc().channel('my-dms').on(...on('INSERT', `target=eq.${uid}`)).on(...on('UPDATE', `sender=eq.${uid}`)).subscribe(); }
export async function beat() { const r = await sbc().from('beats').upsert({ uid }, { onConflict: 'uid' }); if (r.error) throw r.error; }
export async function beatOff() { must(await sbc().from('beats').delete().eq('uid', uid)); }
export async function beatsOf(ids) { if (!ids.length) return []; return must(await sbc().from('beats').select('uid').in('uid', ids).gt('at', new Date(Date.now() - 150000).toISOString())).map((r) => r.uid); }
export async function salonLast() { const r = must(await sbc().from('salon_msgs').select('id,author').is('room', null).order('id', { ascending: false }).limit(1)); return r[0] ? { id: r[0].id, by: r[0].author } : null; }

// ───────── Day 188: 사랑방 여러 개 + 미니미 두고 가기 ─────────
const rpc = async (f, a) => must(await withTimeout(sbc().rpc(f, a)));
export async function salonRooms(only) { return (await rpc('salon_list', only ? { p_only: only } : {})).map((r) => ({ id: r.id, title: r.title, topic: r.topic, locked: r.locked, mine: r.mine, joined: r.joined, owner: r.owner, ownerName: r.owner_name, n: r.n })); }
export async function salonMake(t, o, p) { return rpc('salon_make', { p_title: t, p_topic: o, p_pw: p || '' }); }
export async function salonEnter(id, p) { return rpc('salon_enter', { p_room: id, p_pw: p || null }); }
export async function salonEdit(id, t, o, lock, p) { await rpc('salon_edit', { p_room: id, p_title: t, p_topic: o, p_lock: lock, p_pw: p || null }); }
export async function salonDrop(id) { await rpc('salon_drop', { p_room: id }); }
export async function salonSeat(id) { await rpc('salon_seat', { p_room: id || null }); }
export async function salonLeave() { await rpc('salon_leave', {}); }
export async function salonInvite(id, to) { await rpc('salon_invite', { p_room: id, p_to: to }); }
supports.stays = true;
const toGift = (g) => ({ id: g.id, by: g.by, who: g.who, at: Date.parse(g.at), open: g.open, kind: g.kind, body: g.body || '' });
export async function giftsOf(room) { return (must(await withTimeout(sbc().rpc('room_gifts_of', { p_room: room }))) || []).map(toGift); }
export async function giftSend(room, kind, body) { const r = must(await sbc().rpc('room_gift_send', { p_room: room, p_kind: kind, p_body: String(body || '').slice(0, 40) })); ping(room); pushPoke(); return r; }
export async function atticOf(room) { return must(await withTimeout(sbc().rpc('attic_of', { p_room: room }))); }
export async function atticSet(style, items) { must(await sbc().rpc('attic_set', { p_style: style, p_items: items })); }
export async function atticSay(room, body) { must(await sbc().rpc('attic_say', { p_room: room, p_body: body })); pushPoke(); }
export async function atticUnsay(id) { must(await sbc().rpc('attic_unsay', { p_id: id })); }
export async function drawList() { return (must(await withTimeout(sbc().rpc('draw_list'))) || []).map((q) => ({ ...q, at: Date.parse(q.at) })); }
export async function drawPost(word, art) { return must(await sbc().rpc('draw_post', { p_word: word, p_art: art })); }
export async function drawGuess(id, word) { const r = must(await sbc().rpc('draw_guess', { p_id: id, p_word: String(word).slice(0, 10) })); if (r.ok) pushPoke(); return r; }
export async function drawDel(id) { must(await sbc().rpc('draw_del', { p_id: id })); }
export async function roomLike(room, on) { return must(await sbc().rpc('room_like', { p_room: room, p_on: !!on })); }
export async function memoryBox() { return (must(await withTimeout(sbc().rpc('memory_box'))) || []).map((e) => ({ ...e, at: Date.parse(e.at), body: e.body || '' })); }
export async function secretInfo(room) { return must(await withTimeout(sbc().rpc('secret_info', { p_room: room }))) || { on: false }; }
export async function secretSet(spot, body) { must(await sbc().rpc('secret_set', { p_spot: spot, p_body: body })); }
export async function secretTry(room, spot) { const r = must(await sbc().rpc('secret_try', { p_room: room, p_spot: spot })); if (r.hit) pushPoke(); return r; }
export async function roomCards(ids) { return must(await withTimeout(sbc().rpc('room_cards', { p_ids: ids }))) || {}; }
export async function giftOpen(id) { return toGift(must(await sbc().rpc('room_gift_open', { p_id: id }))); }
export async function staysOf(room) { return must(await withTimeout(sbc().from('stays').select('*').eq('room', room).order('created_at', { ascending: false }).limit(8))).map((s) => ({ by: s.author, text: s.body, x: s.x, z: s.z, who: s.name, shirt: s.shirt, hair: s.hair, wear: s.wear, at: Date.parse(s.created_at) })); }
export async function stayDel(room, author) { must(await sbc().from('stays').delete().eq('room', room).eq('author', author)); }
export async function staySet(room, body, x, z) { await stayDel(room, uid); must(await sbc().from('stays').insert({ room, body: String(body).slice(0, 20), x, z })); }

// ───────── Day 189: 꾸민 방 나누기 ─────────
supports.designs = true;
export async function designList(tab) {
  let q = sbc().from('designs').select('id,owner,title,wall,floor,surf,items,img,uses,likes,created_at'); if (tab === 'mine') q = q.eq('owner', uid); if (tab === 'hot') q = q.order('uses', { ascending: false }).order('likes', { ascending: false });
  const rows = must(await withTimeout(q.order('created_at', { ascending: false }).limit(40))), nm = await namesOf(rows.map((r) => r.owner));
  return rows.map((r) => ({ id: r.id, owner: r.owner, who: (nm[r.owner] || {}).name || '이웃', title: r.title, wall: r.wall, floor: r.floor, surf: r.surf || {}, items: Array.isArray(r.items) ? r.items : [], img: r.img, imgUrl: r.img ? mediaUrl(r.img) : '', uses: r.uses, likes: r.likes || 0, at: Date.parse(r.created_at) }));
}
export async function designAdd({ title, wall, floor, surf, items, img }) { must(await sbc().from('designs').insert({ title: String(title).trim().slice(0, 16), wall, floor, surf, items, img: img || '' })); }
export async function designDel(id, img) { must(await sbc().from('designs').delete().eq('id', id).eq('owner', uid)); if (img) await removeMedia(img); }
export async function designUse(id) { await rpc('design_use', { p_id: id }); }

// ───────── Day 190: 얼굴 · 꾸밈 쓴 소식 · 친구의 친구 ─────────
const doorOf = async (ids) => (ids.length ? must(await withTimeout(sbc().rpc('room_faces', { p_ids: ids.slice(0, 100) }))) : []);
export async function facesOf(ids) { const L = must(await withTimeout(sbc().from('rooms').select('user_id,shirt,hair,items').in('user_id', ids.slice(0, 60)))), got = new Set(L.map((r) => r.user_id)), rest = ids.slice(0, 60).filter((x) => !got.has(x)); if (rest.length) try { L.push(...(await doorOf(rest)).map((r) => ({ ...r, items: r.wear ? [r.wear] : [] }))); } catch (e) {} return L.map((r) => ({ id: r.user_id, shirt: r.shirt, hair: r.hair, items: Array.isArray(r.items) ? r.items : [] })); }
export async function myDesignUses() { return uid ? (await rpc('my_design_uses', {})).map((r) => ({ by: r.by_uid, who: r.who, title: r.title, at: Date.parse(r.at) })) : []; }
export async function friendsOf(ids) { return uid && ids.length ? (await rpc('friends_of_friends', {})).map((r) => (typeof r === 'string' ? r : r.friends_of_friends)) : []; }

// ───────── Day 192: 회원 ─────────
supports.account = true;
const mailOf = (id) => `${id}@member.doory.invalid`;
async function acct(body) { const { data } = await sbc().auth.getSession(); const t = data.session && data.session.access_token; const r = await withTimeout(fetch(`${cfg.supabaseUrl}/functions/v1/account`, { method: 'POST', headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json', ...(t ? { Authorization: 'Bearer ' + t } : {}) }, body: JSON.stringify(body) }), 20000); const j = await r.json(); if (j.error || !r.ok) throw { code: j.error || 'server' }; return j; }
export async function login(id, pw) { const r = await withTimeout(sbc().auth.signInWithPassword({ email: mailOf(id), password: pw }), 15000); if (r.error) throw { code: r.error.status === 429 ? 'busy' : r.error.status === 400 ? 'wrong' : 'server' }; uid = r.data.user.id; member = true; }
export async function idFree(id) { return (await acct({ act: 'free', id })).free; }
export async function join(id, pw) { const j = await acct({ act: 'join', id, pw, agree: true }); await login(id, pw); return j.code; }
export async function recover(id, code, pw) { const j = await acct({ act: 'recover', id, code, pw }); await login(id, pw); return j.code; }
export async function changePw(id, cur, pw) { await acct({ act: 'pw', cur, pw }); await login(id, pw); }
export async function newCode(cur) { return (await acct({ act: 'code', cur })).code; }
export async function myHandle() { return rpc('my_handle', {}); }
export async function logout(all) { try { localStorage.removeItem('doory.myroom'); } catch (e) {} const r = await sbc().auth.signOut({ scope: all ? 'global' : 'local' }); if (r.error) throw { code: 'server' }; }

// ───────── Day 193: 저장 칸·세트 보관 ─────────
export async function keepGet() { const r = must(await withTimeout(sbc().from('keepbox').select('data').eq('uid', uid).maybeSingle())); return r ? r.data : null; }
export async function keepSet(data) { must(await withTimeout(sbc().from('keepbox').upsert({ uid, data, updated_at: new Date().toISOString() }))); }

export async function myDesignLikes() { return uid ? must(await sbc().from('design_likes').select('design').limit(500)).map((r) => r.design) : []; }
export async function likeDesign(id, on) { if (on) { const r = await sbc().from('design_likes').insert({ design: id }); if (r.error && r.error.code !== '23505') throw r.error; } else must(await sbc().from('design_likes').delete().eq('design', id).eq('uid', uid)); }

// ───────── Day 200: 소원 트리 ─────────
export async function wishList() { return must(await withTimeout(sbc().from('wishes').select('uid,name,body,kind,created_at').gt('created_at', new Date(Date.now() - 20 * 864e5).toISOString()).order('created_at', { ascending: false }).limit(200))).map((w) => ({ by: w.uid, who: w.name, text: w.body, kind: w.kind, at: Date.parse(w.created_at) })); }
export async function wishAdd(body, kind) { await wishDel(); must(await sbc().from('wishes').insert({ body: String(body).trim().slice(0, 40), kind })); }
export async function wishDel() { must(await sbc().from('wishes').delete().eq('uid', uid)); }

supports.album = true;

supports.diaryBook = true;

// ───────── Day 206: 사랑방 놀이 ─────────
export async function chainList(n = 120) { return must(await withTimeout(sbc().from('chain_words').select('id,uid,name,word,fresh,created_at').order('id', { ascending: false }).limit(n))).map((w) => ({ id: w.id, by: w.uid, who: w.name, word: w.word, fresh: w.fresh, at: Date.parse(w.created_at) })); }
export async function chainAdd(word, fresh) { must(await sbc().from('chain_words').insert({ word, fresh: !!fresh })); pushPoke(); }
export async function chainUndo(id) { must(await sbc().from('chain_words').delete().eq('id', id)); }
export async function myBalance() { if (!uid) return null; const r = must(await withTimeout(sbc().from('balance_votes').select('side').eq('uid', uid).eq('day', today()).maybeSingle())); return r ? r.side : null; }
export async function balancePick(side) { const r = await sbc().from('balance_votes').insert({ side }); if (r.error) { if (r.error.code !== '23505') throw r.error; must(await sbc().from('balance_votes').update({ side }).eq('uid', uid).eq('day', today())); } }
export async function balanceCounts() { const r = must(await sbc().rpc('balance_counts')); const x = Array.isArray(r) ? r[0] : r; return [Number(x.a) || 0, Number(x.b) || 0]; }
const weekStart = () => { const d = new Date(Date.parse(today() + 'T00:00:00Z')); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
export async function fishScore(score) { must(await sbc().from('play_scores').insert({ game: 'fish', score })); }
export async function fishRank() { return must(await withTimeout(sbc().from('play_scores').select('uid,name,score').eq('game', 'fish').eq('week', weekStart()).order('score', { ascending: false }).order('updated_at').limit(10))).map((x) => ({ by: x.uid, who: x.name, score: x.score })); }
supports.play = true;

// ───────── Day 207: 휴대폰 알림 ─────────
async function pushFn(body) { const { data } = await sbc().auth.getSession(); const t = data.session && data.session.access_token; if (!t) return {}; const r = await withTimeout(fetch(`${cfg.supabaseUrl}/functions/v1/push`, { method: 'POST', headers: { apikey: cfg.supabaseKey, 'Content-Type': 'application/json', Authorization: 'Bearer ' + t }, body: JSON.stringify(body) }), 20000); return r.json(); }
export async function pushKey() { const j = await pushFn({ act: 'key' }); if (!j.key) throw new Error('key'); return j.key; }
export async function pushSave(sub) { const j = sub.toJSON ? sub.toJSON() : sub; return !!must(await sbc().rpc('push_save', { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth })); }
export async function pushDrop(endpoint) { must(await sbc().rpc('push_drop', { p_endpoint: endpoint })); }
// 줄에 쌓인 알림을 보내 달라고 서버를 깨움(내용은 모름). 잇달아 불려도 한 번만
let pokeT = null; export function pushPoke() { clearTimeout(pokeT); pokeT = setTimeout(() => { pushFn({ act: 'send' }).catch(() => {}); }, 1200); }
supports.push = true;

// ───────── Day 209: 이웃 소식(보이는 범위는 서버 규칙이 걸러요) ─────────
export async function newsAll() {
  const T = (iso) => Date.parse(iso), q = (p) => withTimeout(p).then((r) => (r.error ? [] : r.data || []), () => []), wk = new Date(Date.now() - 30 * 864e5).toISOString(), few = new Date(Date.now() - 7 * 864e5).toISOString();
  const [d, p, f, w, c, n] = await Promise.all([
    q(sbc().from('diaries').select('id,owner,body,photo,created_at,diary_hearts(count),diary_comments(count)').eq('secret', false).gt('created_at', wk).order('created_at', { ascending: false }).limit(25)),
    q(sbc().from('photos').select('id,owner,path,album,caption,created_at,photo_hearts(count),photo_comments(count)').lt('vis', 2).gt('created_at', wk).order('created_at', { ascending: false }).limit(40)),
    q(sbc().from('posts').select('id,owner,kind,path,thumb,caption,deco,created_at,post_likes(count),post_comments(count)').is('group_id', null).gt('created_at', wk).order('created_at', { ascending: false }).limit(20)),
    q(sbc().from('wishes').select('uid,body,created_at').gt('created_at', wk).order('created_at', { ascending: false }).limit(12)),
    q(sbc().from('chain_words').select('uid,word,created_at').order('id', { ascending: false }).limit(4)),
    q(sbc().from('rooms').select('user_id,bio,created_at').gt('created_at', few).order('created_at', { ascending: false }).limit(12))]);
  const k = (r, t) => (r[t] && r[t][0] ? r[t][0].count : 0), who = {}, ids = [...new Set([...d, ...p, ...f].map((x) => x.owner).concat(w.map((x) => x.uid), c.map((x) => x.uid), n.map((x) => x.user_id)))];
  if (ids.length) for (const r of await (async () => { const L = must(await withTimeout(sbc().from('rooms').select('user_id,name,items').in('user_id', ids.slice(0, 100)))), g = new Set(L.map((x) => x.user_id)); try { L.push(...(await doorOf(ids.slice(0, 100).filter((x) => !g.has(x)))).map((x) => ({ user_id: x.user_id, name: x.name, items: x.wear ? [x.wear] : [] }))); } catch (e) {} return L; })()) { const wr = Array.isArray(r.items) ? r.items.find((x) => x && x.type === '_wear') : null; who[r.user_id] = { name: r.name, hidden: !!(wr && wr.hidden) }; }
  const mine = uid && f.length ? await q(sbc().from('post_likes').select('post_id').eq('liker', uid).in('post_id', f.map((x) => x.id))) : [], lk = new Set(mine.map((r) => r.post_id)), none = () => new Set(), [dh, ph] = await Promise.all([myDiaryHearts(d.map((x) => x.id)).catch(none), myPhotoHearts(p.map((x) => x.id)).catch(none)]);
  return { who, diaries: d.map((x) => ({ id: x.id, by: x.owner, at: T(x.created_at), body: x.body, photo: x.photo ? mediaUrl(x.photo) : null, liked: dh.has(x.id), hearts: k(x, 'diary_hearts'), comments: k(x, 'diary_comments') })), photos: p.map((x) => ({ id: x.id, by: x.owner, at: T(x.created_at), url: photoUrl({ photoPath: x.path }), album: x.album || '', caption: x.caption || '', liked: ph.has(x.id), hearts: k(x, 'photo_hearts'), comments: k(x, 'photo_comments') })), posts: f.map((x) => ({ id: x.id, by: x.owner, at: T(x.created_at), kind: x.kind, deco: x.deco || {}, caption: x.caption || '', img: x.thumb ? mediaUrl(x.thumb) : x.kind === 'photo' ? mediaUrl(x.path) : null, liked: lk.has(x.id), likes: k(x, 'post_likes'), comments: k(x, 'post_comments') })), wishes: w.map((x) => ({ by: x.uid, at: T(x.created_at), text: x.body })), chain: c.map((x) => ({ by: x.uid, at: T(x.created_at), word: x.word })), rooms: n.map((x) => ({ by: x.user_id, at: T(x.created_at), bio: x.bio || '' })) };
}
supports.news = true; supports.talk = true; supports.profile = true;

// ───────── Day 214: 숨은 열쇠 · 방 대결 · 도어리 상 ─────────
export async function keyToday() { return must(await withTimeout(sbc().rpc('key_today'))); }
export async function keyHere(room) { return !!must(await withTimeout(sbc().rpc('key_here', { p_room: room }))); }
export async function keyTake(room) { return must(await sbc().rpc('key_take', { p_room: room })); }
export async function duelPick(win, lose) { return must(await sbc().rpc('duel_pick', { p_win: win, p_lose: lose })); }
export async function duelMine() { return must(await withTimeout(sbc().from('duel_votes').select('win,lose').eq('week', weekStart()))).map((v) => [v.win, v.lose].sort().join()); }
// 얼마나 통할까: 누가 골랐는지 없이 문항별 숫자만(mask를 주면 한 번 더함)
export async function pairTally(set, mask) { return must(await withTimeout(sbc().rpc('pair_tally', { p_set: set, p_mask: mask || null }))) || []; }
export async function awards() { return must(await withTimeout(sbc().rpc('doory_awards'))) || {}; }
export async function lastAwards() { return must(await withTimeout(sbc().rpc('doory_last_awards'))); }
export async function trophies(room) { return must(await withTimeout(sbc().rpc('doory_trophies', { p_room: room }))) || {}; }
export async function myKeyFinds() { if (!uid) return []; const L = must(await withTimeout(sbc().from('key_finds').select('uid,n,created_at').eq('room', uid).order('created_at', { ascending: false }).limit(20))), nm = await namesOf(L.map((x) => x.uid)); return L.map((x) => ({ by: x.uid, who: (nm[x.uid] && nm[x.uid].name) || '이웃', n: x.n, at: Date.parse(x.created_at) })); }
supports.fun = true;

// ───────── Day 217: 타임라인 · 공개 설정 · 단골 · 투표 · 도전장 ─────────
const toTl = (t) => ({ id: t.id, title: t.title, color: t.color, aud: t.audience }), toTi = (x) => ({ id: x.id, day: x.day, title: x.title, body: x.body, path: x.photo, photo: x.photo ? mediaUrl(x.photo) : '' });
export async function timelines(room) { return must(await withTimeout(sbc().from('timelines').select('*').eq('owner', room).order('created_at'))).map(toTl); }
export async function tlAdd(o) { return toTl(must(await sbc().from('timelines').insert({ title: o.title, color: o.color, audience: o.aud }).select('*').single())); }
export async function tlEdit(id, o) { must(await sbc().from('timelines').update({ title: o.title, color: o.color, audience: o.aud }).eq('id', id)); }
export async function tlDel(id, paths) { must(await sbc().from('timelines').delete().eq('id', id)); const p = (paths || []).filter((x) => x && x.startsWith(uid + '/')); if (p.length) await sbc().storage.from('media').remove(p).catch(() => {}); }
export async function tlItems(id) { return must(await withTimeout(sbc().from('timeline_items').select('*').eq('tl', id).order('day').order('id').limit(200))).map(toTi); }
export async function tlItemSave(tl, id, o) { const v = { day: o.day, title: o.title, body: o.body, photo: o.path || '' }; return toTi(must(await (id ? sbc().from('timeline_items').update(v).eq('id', id) : sbc().from('timeline_items').insert({ ...v, tl })).select('*').single())); }
export async function tlItemDel(id, path) { must(await sbc().from('timeline_items').delete().eq('id', id)); if (path) await removeMedia(path).catch(() => {}); }
export async function myLock() { return must(await withTimeout(sbc().from('rooms').select('lock').eq('user_id', uid).single())).lock; }
export async function setLock(k) { must(await sbc().from('rooms').update({ lock: k === 'friends' ? 'friends' : 'all' }).eq('user_id', uid)); }
export async function roomDoor(id) { const r = (await doorOf([id]))[0]; return r ? { id: r.user_id, name: r.name, shirt: r.shirt, hair: r.hair, items: r.wear ? [r.wear] : [], locked: r.locked } : null; }
export async function fanSet(room, on) { if (on) { const r = await sbc().from('fans').insert({ room }); if (r.error && r.error.code !== '23505') throw r.error; } else must(await sbc().from('fans').delete().eq('fan', uid).eq('room', room)); }
export async function fanState(room) { const [n, m] = await Promise.all([sbc().rpc('fan_count', { p_room: room }), uid && room !== uid ? sbc().from('fans').select('room').eq('fan', uid).eq('room', room) : { data: [] }]); return { n: must(n) || 0, on: !!(m.data || []).length }; }
export async function fanLists() { const L = must(await withTimeout(sbc().from('fans').select('*').order('created_at', { ascending: false }).limit(300))), nm = await namesOf(L.flatMap((x) => [x.fan, x.room])), f = (id, at) => ({ id, name: (nm[id] || {}).name || '이웃', at: Date.parse(at) }); return [L.filter((x) => x.room === uid).map((x) => f(x.fan, x.created_at)), L.filter((x) => x.fan === uid).map((x) => f(x.room, x.created_at))]; }
export async function pollVote(id, i) { must(await sbc().rpc('poll_vote', { p_post: id, p_opt: i })); return (await pollCounts([id]))[id]; }
export async function pollCounts(ids) { const o = {}; for (const r of must(await withTimeout(sbc().rpc('poll_counts', { p_ids: ids })))) { const v = o[r.post] || (o[r.post] = { n: [0, 0, 0, 0], mine: -1 }); v.n[r.opt] = r.n; if (r.mine) v.mine = r.opt; } return o; }
export async function gameScore(game, score) { must(await sbc().from('play_scores').insert({ game, score })); }
export async function gameRank(game) { return must(await withTimeout(sbc().from('play_scores').select('uid,name,score').eq('game', game).eq('week', weekStart()).order('score', { ascending: false }).order('updated_at').limit(10))).map((x) => ({ by: x.uid, who: x.name, score: x.score })); }
export async function chalList() { if (!uid) return []; const L = must(await withTimeout(sbc().from('challenges').select('*').order('created_at', { ascending: false }).limit(40))), nm = await namesOf(L.flatMap((x) => [x.a, x.b])); return L.map((x) => { const me = x.a === uid, o = me ? x.b : x.a; return { id: x.id, game: x.game, sent: me, other: o, who: (nm[o] || {}).name || '이웃', as: x.a_score, bs: x.b_score, at: Date.parse(x.created_at), done: x.done_at ? Date.parse(x.done_at) : 0 }; }); }
// Day 368: 새 소식이 생겼다고 상대에게 살짝 알려 줘요. 내용은 보내지 않고, 받은 쪽이 자기 소식을 다시 읽어요
export const rt = cfg.toss ? null : { url: cfg.supabaseUrl, key: cfg.supabaseKey };
export async function ping(to, data) { if (!uid || !to || to === uid || String(to).startsWith('sample:')) return; const ch = sbc().channel('ping:' + to); const end = () => { try { sbc().removeChannel(ch); } catch (e) {} }; ch.subscribe(async (st) => { if (st !== 'SUBSCRIBED') return; try { await ch.send({ type: 'broadcast', event: 'new', payload: data ? { ...data, f: uid } : {} }); } catch (e) {} setTimeout(end, 800); }); setTimeout(end, 9000); }
export function onPing(cb) { const ch = sbc().channel('ping:' + uid).on('broadcast', { event: 'new' }, (m) => cb((m && m.payload) || {})).subscribe(); return () => { try { sbc().removeChannel(ch); } catch (e) {} }; }
export async function chalSend(to, game, score) { const q = must(await sbc().rpc('chal_send', { p_to: to, p_game: game, p_score: score })); ping(to); return q; }
export async function chalPlay(id, score, to) { const q = must(await sbc().rpc('chal_play', { p_id: id, p_score: score })); if (to) ping(to); return q; }
export async function chalStat(room) { return must(await withTimeout(sbc().rpc('chal_stat', { p_room: room }))) || {}; }
supports.life = true;

// ───────── Day 218: 동네 ─────────
export async function townHomes() { return must(await withTimeout(sbc().rpc('town_homes'))); }
export async function homeTake(spot) { return must(await sbc().rpc('home_take', { p_spot: spot })); }
export async function snowTown(roll) { return must(await withTimeout(sbc().rpc('snow_town', { p_roll: !!roll }))); }
export async function partyRsvp(join) { return must(await withTimeout(sbc().rpc('party_rsvp', join == null ? {} : { p_join: !!join }))); }
export async function giftTown(n) { return must(await withTimeout(sbc().rpc('gift_town2', n == null ? {} : { p_n: n }))); }
export async function homeLook(p) { return must(await sbc().rpc('home_look', { p })); }
export async function homeBell(to) { must(await sbc().rpc('home_bell', { p_to: to })); ping(to); pushPoke(); }
export async function myBells() { if (!uid) return []; const L = must(await withTimeout(sbc().from('home_bells').select('a,at').order('at', { ascending: false }).limit(20))), nm = await namesOf(L.map((x) => x.a)); return L.map((x) => ({ by: x.a, who: (nm[x.a] && nm[x.a].name) || '이웃', at: Date.parse(x.at) })); }
supports.town = true;
// 토스판: 아이디 로그인·공개 대화·1:1 대화·브라우저 알림은 토스 규정에 맞춰 뺐어요
if (cfg.toss) for (const k of ['account', 'salon', 'dm', 'push']) supports[k] = false;
