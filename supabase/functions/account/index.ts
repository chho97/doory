// 도어리 회원: 가입(익명 방 이어받기) · 비밀번호 바꾸기 · 복구 코드로 되찾기
import { createClient } from 'npm:@supabase/supabase-js@2';

const env = (k: string) => Deno.env.get(k) ?? '';
const secret = env('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(env('SUPABASE_SECRET_KEYS') || '{}').default;
const pub = env('SUPABASE_ANON_KEY') || JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS') || '{}').default;
const opt = { auth: { persistSession: false, autoRefreshToken: false } };
const admin = createClient(env('SUPABASE_URL'), secret, opt);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const say = (o: unknown) => Response.json(o, { headers: cors });
const mail = (h: string) => `${h}@member.doory.invalid`;
// 헷갈리는 글자(0·O, 1·I·L)를 뺀 16자리
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const makeCode = () => { let s = ''; while (s.length < 16) for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 248 && s.length < 16) s += ABC[b % 31]; return s; };
const show = (c: string) => c.match(/.{4}/g)!.join('-');
const pwBad = (p: unknown, h: string) => typeof p !== 'string' || p.length < 8 || p.length > 64 ? 'pw_len' : new Set(p).size < 4 || p.toLowerCase().includes(h) || /^(12345678|password|qwertyui|asdfasdf)/i.test(p) ? 'pw_weak' : '';
const rpc = async (f: string, a: Record<string, unknown>) => { const { data, error } = await admin.rpc(f, a); if (error) throw error; return data; };
const caller = async (req: Request) => { const t = (req.headers.get('Authorization') || '').replace(/^Bearer /, ''); if (!t) return null; const { data, error } = await admin.auth.getUser(t); return error ? null : data.user; };
const pwOk = async (h: string, pw: string) => { const c = createClient(env('SUPABASE_URL'), pub, opt); const { data, error } = await c.auth.signInWithPassword({ email: mail(h), password: pw }); return !error && data.user ? data.user.id : null; };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const b = await req.json(); const h = String(b.id || '').trim().toLowerCase();
    if (b.act === 'free') return say({ free: await rpc('account_free', { p_handle: h }) });
    if (b.act === 'recover') {
      const w = pwBad(b.pw, h); if (w) return say({ error: w });
      const nc = makeCode(), uid = await rpc('account_recover', { p_handle: h, p_code: String(b.code || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), p_new: nc });
      if (!uid) return say({ error: 'no_match' });
      const { error } = await admin.auth.admin.updateUserById(uid, { password: b.pw }); if (error) throw error;
      return say({ ok: true, code: show(nc) });
    }
    const me = await caller(req); if (!me) return say({ error: 'login' });
    if (b.act === 'join') {
      if (!/^[a-z0-9_]{4,20}$/.test(h)) return say({ error: 'id_form' }); const w = pwBad(b.pw, h); if (w) return say({ error: w });
      if (b.agree !== true) return say({ error: 'agree' });
      const code = makeCode(), r = await rpc('account_claim', { p_uid: me.id, p_handle: h, p_code: code }); if (r !== 'ok') return say({ error: r });
      const { error } = await admin.auth.admin.updateUserById(me.id, { email: mail(h), password: b.pw, email_confirm: true });
      if (error) { await rpc('account_unclaim', { p_uid: me.id }); throw error; }
      return say({ ok: true, code: show(code) });
    }
    const mine = await rpc('account_handle', { p_uid: me.id }) as string | null; if (!mine) return say({ error: 'not_member' });
    if ((await pwOk(mine, String(b.cur || ''))) !== me.id) return say({ error: 'cur' });
    if (b.act === 'pw') { const w = pwBad(b.pw, mine); if (w) return say({ error: w }); const { error } = await admin.auth.admin.updateUserById(me.id, { password: b.pw }); if (error) throw error; return say({ ok: true }); }
    if (b.act === 'code') { const c = makeCode(); await rpc('account_newcode', { p_uid: me.id, p_code: c }); return say({ ok: true, code: show(c) }); }
    return say({ error: 'act' });
  } catch (e) { console.error('account', (e as Error)?.message || e); return say({ error: 'server' }); }
});
