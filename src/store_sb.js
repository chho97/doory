// 도어리 저장소 — 수파베이스 버전(누구나 가입). store.js와 같은 함수 이름을 씀
import { createClient } from '@supabase/supabase-js';

const cfg = (typeof window !== 'undefined' && window.DOORY_CONFIG) || {};
let client = null;
const sbc = () => (client = client || createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true } }));
export const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Seoul' });
const withTimeout = (p, ms = 10000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej({ code: 'timeout' }), ms))]);
const must = ({ data, error }) => { if (error) throw error; return data; };

let uid = null, onError = () => {};
export const setErrorHandler = (fn) => { onError = fn; };

export async function init() {
  let { data } = await sbc().auth.getSession();
  if (!data.session) {
    const r = await sbc().auth.signInAnonymously();
    if (r.error) throw r.error;
    data = { session: r.data.session };
  }
  uid = data.session.user.id;
  return 'supabase';
}
export const info = () => ({ mode: 'supabase', uid, canWrite: !!uid });

const toRoom = (r) => r && ({ id: r.user_id, name: r.name, bio: r.bio, tags: r.tags || [], wall: r.wall, floor: r.floor, shirt: r.shirt, hair: r.hair, items: Array.isArray(r.items) ? r.items : [], photoPath: r.photo_path, photoDay: r.photo_day, createdAt: Date.parse(r.created_at), updatedAt: Date.parse(r.updated_at) });

export async function loadMyRoom() {
  const row = must(await withTimeout(sbc().from('rooms').select('*').eq('user_id', uid).maybeSingle()));
  return toRoom(row);
}

let chain = Promise.resolve(), pending = null, timer = null;
export function saveMyRoom(room, immediate = false) {
  pending = { user_id: uid, name: room.name, bio: room.bio || '', tags: room.tags || [], wall: room.wall, floor: room.floor, shirt: room.shirt, hair: room.hair, items: room.items, photo_path: room.photoPath || null, photo_day: room.photoDay || null };
  clearTimeout(timer);
  return new Promise((res) => {
    timer = setTimeout(() => {
      const b = pending; pending = null;
      chain = chain.then(async () => must(await sbc().from('rooms').upsert(b))).catch(onError).then(res);
    }, immediate ? 0 : 700);
  });
}

export async function listRooms() {
  const rows = must(await withTimeout(sbc().from('rooms').select('*').neq('user_id', uid).order('updated_at', { ascending: false }).limit(60)));
  return rows.map(toRoom);
}

const toNote = (n) => ({ id: n.id, room: n.room, by: n.author, who: n.who, text: n.body, c: n.color, at: Date.parse(n.created_at) });
export async function getNotes(roomId) {
  if (roomId.startsWith('sample:')) return [];
  return must(await withTimeout(sbc().from('notes').select('*').eq('room', roomId).order('created_at', { ascending: false }).limit(60))).map(toNote);
}
export async function addNote(roomId, note) {
  if (roomId.startsWith('sample:')) return;
  must(await sbc().from('notes').insert({ room: roomId, who: String(note.who).slice(0, 12), body: String(note.text).slice(0, 40), color: note.c }));
}
export async function deleteNote(roomId, noteId) { must(await sbc().from('notes').delete().eq('id', noteId)); }

export function watchMyNotes(cb) {
  let list = [];
  getNotes(uid).then((l) => { list = l; cb(list, []); }).catch(() => cb([], []));
  const ch = sbc().channel('my-notes').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notes', filter: `room=eq.${uid}` }, (p) => {
    const n = toNote(p.new); list = [n, ...list]; cb(list, n.by === uid ? [] : [n]);
  }).subscribe();
  return () => sbc().removeChannel(ch);
}

export async function visit(roomId) {
  if (roomId === uid || roomId.startsWith('sample:')) return;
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
