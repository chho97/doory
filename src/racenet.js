// Day 501: 같이 달리기 — 네 명까지. 서버에 아무것도 저장하지 않고 신호만 주고받아요
const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); };
export const okCode = (c) => /^[a-z2-9]{8}$/.test(c || ''); export const newCode = () => rid(8);
const num = (v, a, b) => { const x = +v; return Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : 0; };
// h: hello()=내 소개, change(), go(d), state(id, L), ev(id, d), fin(id, d)
export function connect(cfg, code, host, h) {
  const id = rid(10), P = new Map(), Z = { id, code, host, P, on: false, closed: false, t0: Date.now() }; let ws = null, ref = 1, beat = null, hi = null, retry = 0, rt = null, joined = false; const topic = 'realtime:race:' + code;
  const raw = (t, e, p) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event: e, payload: p, ref: String(ref++), join_ref: '1' })); }, send = (ev, d) => joined && raw(topic, 'broadcast', { type: 'broadcast', event: ev, payload: { f: id, ...d } }); Z.send = send;
  const hello = () => { let ch = false; for (const [k, p] of P) if (Date.now() - p.at > 9000) { P.delete(k); ch = true; } if (ch) h.change(); send('hi', { ...h.hello(), t: Z.t0, h: Z.host ? 1 : 0 }); }; Z.hello = hello;
  function got(ev, d) { if (!d || typeof d.f !== 'string' || !/^[a-z2-9]{10}$/.test(d.f) || d.f === id || Z.closed) return; const p = P.get(d.f);
    if (ev === 'hi') { if (!p && P.size >= 3) { if (Z.host) send('full', { to: d.f }); return; } P.set(d.f, { at: Date.now(), t: num(d.t, 0, 9e15), host: !!d.h, i: h.clean(d) }); if (!p) hello(); h.change(); return; }
    if (ev === 'full') { if (d.to === id && !P.size) h.full(); return; } if (!p) return; p.at = Date.now();
    if (ev === 'bye') { P.delete(d.f); h.change(d.f); } else if (ev === 'go' && p.host) h.go(d); else if (ev === 'p' && Array.isArray(d.L)) h.state(d.f, d.L.slice(0, 4).filter(Array.isArray).map((x) => [num(x[0], 0, 3) | 0, num(x[1], -20, 5000), num(x[2], -8, 8), num(x[3], 0, 60), num(x[4], -1, 1), num(x[5], 0, 7) | 0])); else if (ev === 'e') h.ev(d.f, d); else if (ev === 'fin') h.fin(d.f, num(d.i, 0, 3) | 0, num(d.t, 20, 900)); }
  function open() { if (Z.closed) return; joined = false; try { ws = new WebSocket(`${cfg.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.key)}&vsn=1.0.0`); } catch (e) { return again(); } const my = ws;
    ws.onopen = () => { raw(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); clearInterval(beat); beat = setInterval(() => raw('phoenix', 'heartbeat', {}), 25000); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== topic) return; if (m.event === 'phx_reply' && !joined && m.payload && m.payload.status === 'ok') { joined = Z.on = true; retry = 0; hello(); clearInterval(hi); hi = setInterval(hello, 2500); h.change(); } else if (m.event === 'broadcast' && m.payload) got(m.payload.event, m.payload.payload); };
    ws.onclose = () => { if (my === ws) { joined = Z.on = false; again(); } }; }
  const again = () => { clearInterval(beat); clearTimeout(rt); if (!Z.closed) rt = setTimeout(open, Math.min(8000, 600 * 2 ** retry++)); };
  Z.close = () => { if (Z.closed) return; send('bye', {}); Z.closed = true; clearInterval(hi); clearInterval(beat); clearTimeout(rt); const w = ws; setTimeout(() => { try { w && w.close(); } catch (e) { /* 이미 닫혔어요 */ } }, 300); };
  // 먼저 온 순서. 방을 만든 사람이 맨 앞
  Z.list = () => [{ id, t: Z.t0, host: Z.host, me: 1 }, ...[...P].map(([k, p]) => ({ id: k, t: p.t, host: p.host, i: p.i }))].sort((a, b) => (b.host ? 1 : 0) - (a.host ? 1 : 0) || a.t - b.t || (a.id < b.id ? -1 : 1));
  open(); return Z; }
