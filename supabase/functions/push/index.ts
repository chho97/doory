// 도어리 휴대폰 알림: 줄에 쌓인 소식을 암호로 싸서 각 휴대폰 알림 서버로 보냄(내용은 받는 휴대폰만 풀 수 있음)
import { createClient } from 'npm:@supabase/supabase-js@2';

const env = (k: string) => Deno.env.get(k) ?? '';
const secret = env('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default;
const admin = createClient(env('SUPABASE_URL'), secret, { auth: { persistSession: false, autoRefreshToken: false } });
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const say = (o: unknown) => Response.json(o, { headers: cors });
const rpc = async (f: string, a: Record<string, unknown> = {}) => { const { data, error } = await admin.rpc(f, a); if (error) throw error; return data; };
const te = new TextEncoder();
const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un = (s: string) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const hmac = async (k: Uint8Array, d: Uint8Array) => new Uint8Array(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', k, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), d));
const HOSTS = /^([a-z0-9-]+\.)*(fcm\.googleapis\.com|push\.services\.mozilla\.com|push\.apple\.com|notify\.windows\.com)$/;

let keys: { pub: string; priv: JsonWebKey } | null = null;
async function getKeys() {
  if (keys) return keys; let k = await rpc('push_keys_get');
  if (!k) { const p = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']) as CryptoKeyPair; k = await rpc('push_keys_make', { p_pub: b64(new Uint8Array(await crypto.subtle.exportKey('raw', p.publicKey))), p_priv: await crypto.subtle.exportKey('jwk', p.privateKey) }); }
  keys = k; return k!;
}
async function vapid(aud: string) {
  const k = await getKeys(), key = await crypto.subtle.importKey('jwk', k.priv, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
  const d = b64(te.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' }))) + '.' + b64(te.encode(JSON.stringify({ aud, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://chho97.github.io/doory/' })));
  return `vapid t=${d}.${b64(new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode(d))))}, k=${k.pub}`;
}
// RFC 8291 (aes128gcm)
async function seal(text: string, p256dh: string, auth: string) {
  const ua = un(p256dh), me = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']) as CryptoKeyPair, as = new Uint8Array(await crypto.subtle.exportKey('raw', me.publicKey));
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, me.privateKey, 256));
  const one = new Uint8Array([1]), ikm = await hmac(await hmac(un(auth), shared), cat(te.encode('WebPush: info\0'), ua, as, one)), salt = crypto.getRandomValues(new Uint8Array(16)), prk = await hmac(salt, ikm);
  const cek = (await hmac(prk, cat(te.encode('Content-Encoding: aes128gcm\0'), one))).slice(0, 16), iv = (await hmac(prk, cat(te.encode('Content-Encoding: nonce\0'), one))).slice(0, 12);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']), cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, 65]), as, c);
}
const TEXT: Record<string, [string, string]> = { note: ['방명록에 쪽지를 붙였어요', 'gb'], dm: ['1:1 대화를 보냈어요', 'dm'], ask: ['열쇠친구를 신청했어요', 'bell'], friend: ['열쇠친구 신청을 받아 줬어요', 'bell'], comment: ['댓글을 남겼어요', 'bell'], reply: ['내 댓글에 답글을 남겼어요', 'bell'], bell: ['우리 집 초인종을 눌렀어요', 'bell'], chain: ['끝말잇기를 이었어요. 내 차례예요!', 'play'], gift: ['문 앞에 선물을 두고 갔어요', 'gift'], secret: ['내가 숨긴 비밀 쪽지를 찾았어요', 'secret'], draw: ['내 그림을 맞혔어요', 'draw'], attic: ['다락방에 낙서를 남겼어요', 'attic'] };

// 방이 없어진 사람의 파일 치우기(탈퇴했는데 파일이 남는 일이 없게)
let tidied = 0;
async function tidy() { tidied = 0; const L = (await rpc('stray_files')) as { bucket: string; path: string }[]; for (const bk of ['photos', 'media']) { const f = L.filter((x) => x.bucket === bk).map((x) => x.path); if (f.length) { const { data, error } = await admin.storage.from(bk).remove(f); if (error) console.error('tidy', error.message); else tidied += data.length; } } }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const b = await req.json().catch(() => ({}));
    if (b.act === 'key') return say({ key: (await getKeys()).pub });
    if (b.act === 'tidy' || Math.random() < 0.02) await tidy();
    if (b.act === 'tidy') return say({ ok: true, files: tidied });
    const L = (await rpc('push_take')) as { endpoint: string; p256dh: string; auth: string; kind: string; who: string; n: number }[]; let sent = 0;
    await Promise.all(L.map(async (s) => {
      try {
        const u = new URL(s.endpoint), t = TEXT[s.kind]; if (!t || u.protocol !== 'https:' || !HOSTS.test(u.hostname)) return;
        const body = await seal(JSON.stringify({ title: '도어리', body: `${s.who}님${s.n > 1 ? ` 외 ${s.n - 1}명` : ''}이 ${t[0]}`, go: t[1], tag: s.kind }), s.p256dh, s.auth);
        const r = await fetch(s.endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(8000), headers: { Authorization: await vapid(u.origin), 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'normal' }, body });
        if (r.status === 404 || r.status === 410) await rpc('push_gone', { p_endpoint: s.endpoint }); else if (r.ok) sent++; else console.error('push', r.status, u.hostname, (await r.text()).slice(0, 200));
      } catch (e) { console.error('push one', (e as Error)?.message); }
    }));
    return say({ ok: true, n: sent });
  } catch (e) { console.error('push', (e as Error)?.message || e); return say({ error: 'server' }); }
});
