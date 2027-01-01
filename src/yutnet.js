// Day 369: 멀리 있는 두 사람 윷놀이 — 서버에 아무것도 저장하지 않고 신호만 주고받아요.
// 두 사람이 던진 것과 움직인 것을 같은 순서의 목록(L)으로 갖고, 빠진 것은 서로 다시 보내요. 새로고침해도 이어져요.
const KEY = 'doory.yutnet', PIC = /^data:image\/(png|webp);base64,[A-Za-z0-9+/=]{20,40000}$/;
const rid = (n) => { const a = new Uint8Array(n); crypto.getRandomValues(a); return [...a].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); };
export const okCode = (c) => /^[a-z2-9]{8}$/.test(c || '');
export const saved = () => { try { const v = JSON.parse(sessionStorage.getItem(KEY) || 'null'); return v && okCode(v.code) && Date.now() - v.at < 36e5 ? v : null; } catch (e) { return null; } };
const keep = (v) => { try { if (v) sessionStorage.setItem(KEY, JSON.stringify({ ...v, at: Date.now() })); else sessionStorage.removeItem(KEY); } catch (e) {} };
export const forget = () => keep(null);
const name1 = (t) => String(t || '').replace(/[<>&"'`\u0000-\u001f]/g, '').trim().slice(0, 10) || '친구';
const okAct = (a) => a && (a.p === 'h' || a.p === 'g') && ((a.a === 't' && a.o && [-1, 1, 2, 3, 4, 5].includes(a.o.r) && Array.isArray(a.o.s) && a.o.s.length === 4) || (a.a === 'm' && Number.isInteger(a.q) && Array.isArray(a.ids) && a.ids.length <= 4 && a.ids.every((i) => Number.isInteger(i)) && Number.isInteger(a.to)));
// cfg {url,key} · me {name,pic} · h: ready(), log(), state(on), over(), full(), left()
export function connect(cfg, code, me, n, h, kind = 'yut') {
  const old = saved(), mineOld = old && old.code === code ? old : null, role = mineOld ? mineOld.role : code === connect.made ? 'h' : 'g', id = mineOld ? mineOld.id : rid(10); keep({ code, role, id, k: kind });
  const N = { code, role, me, peer: null, g: 0, st: 'h', n, L: [], used: 0, on: false, closed: false }; let ws = null, ref = 1, hb = null, beat = null, seen = 0, joined = false, retry = 0, pid = null, started = false, emoAt = 0;
  const topic = `realtime:${kind}:` + code, raw = (t, e, p) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ topic: t, event: e, payload: p, ref: String(ref++), join_ref: '1' })); };
  const send = (ev, d) => joined && raw(topic, 'broadcast', { type: 'broadcast', event: ev, payload: { f: id, ...d } });
  const hello = (re) => send('hi', { re: re ? 1 : 0, r: role, name: me.name, pic: me.pic || '', u: me.u || '', g: N.g, st: N.st, n: N.n, k: N.L.length }), pulse = () => { if (!h.alive()) return N.close(); if (!pid) return hello(); send('hb', { g: N.g, k: N.L.length }); if (N.x) N.tell(); const on = Date.now() - seen < 12000; if (on !== N.on) { N.on = on; h.state(on); } };
  const again = (g) => { N.g = g; N.L = []; N.used = 0; N.st = N.lost || 'h'; h.ready(); };
  const fill = (k) => { if (k < N.L.length) send('log', { g: N.g, i: k, A: N.L.slice(k, k + 60) }); };
  function got(ev, d) {
    if (!d || typeof d.f !== 'string' || d.f === id || N.closed) return;
    if (ev === 'hi') { if (d.r === role || (d.r !== 'h' && d.r !== 'g')) return; if (pid && pid !== d.f) { if (role === 'h') send('full', { to: d.f }); return; }
      const first = !pid; pid = d.f; seen = Date.now(); N.on = true; N.peer = { u: /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(d.u || '') ? d.u : '', name: name1(d.name), pic: PIC.test(d.pic) && d.pic !== me.pic ? d.pic : '' }; if (!d.re) hello(true);
      const dk = Math.max(0, d.k | 0), dg = Math.max(0, d.g | 0); if (dg > N.g || (dg === N.g && !N.L.length && (dk > 0 || role === 'g'))) { if (dg > N.g) { N.L = []; N.used = 0; started = false; } N.g = dg; N.st = d.st === 'g' ? 'g' : 'h'; N.n = d.n === 4 ? 4 : 2; }
      if (!started) { started = true; h.ready(); } else if (first) h.state(true); else h.state(true); if (dg === N.g) fill(dk); send('hb', { g: N.g, k: N.L.length }); return; }
    if (ev === 'full') { if (d.to === id && !pid) h.full(); return; }
    if (d.f !== pid) return; seen = Date.now(); if (!N.on && ev !== 'bye') { N.on = true; h.state(true); }
    if (ev === 'hb') { if (d.g > N.g && N.over) again(d.g | 0); else if (d.g === N.g) fill(Math.max(0, d.k | 0)); }
    if (ev === 'log' && d.g === N.g && Array.isArray(d.A)) { let add = 0; d.A.slice(0, 60).forEach((a, k) => { if (d.i + k === N.L.length && okAct(a) && N.L.length < 2000) { N.L.push(a); add++; } }); if (add) h.log(); else if (d.i > N.L.length) send('hb', { g: N.g, k: N.L.length }); }
    if (ev === 're' && d.g === N.g + 1 && N.over) again(d.g);
    if (ev === 'x' && N.peerX) N.peerX(d.x);
    if (ev === 'emo' && Number.isInteger(d.e) && d.e >= 0 && d.e < 6 && Date.now() - emoAt > 700) { emoAt = Date.now(); h.emo(d.e); }
    if (ev === 'bye') { N.on = false; seen = 0; h.state(false, true); } }
  function open() { if (N.closed) return; joined = false; try { ws = new WebSocket(`${cfg.url.replace(/^http/, 'ws')}/realtime/v1/websocket?apikey=${encodeURIComponent(cfg.key)}&vsn=1.0.0`); } catch (e) { return again2(); } const my = ws;
    ws.onopen = () => { raw(topic, 'phx_join', { config: { broadcast: { ack: false, self: false }, presence: { key: '' }, postgres_changes: [], private: false } }); clearInterval(beat); beat = setInterval(() => raw('phoenix', 'heartbeat', {}), 25000); };
    ws.onmessage = (e) => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } if (m.topic !== topic) return; if (m.event === 'phx_reply' && !joined && m.payload && m.payload.status === 'ok') { joined = true; retry = 0; hello(); clearInterval(hb); hb = setInterval(pulse, 3000); } else if (m.event === 'broadcast' && m.payload) got(m.payload.event, m.payload.payload); };
    ws.onclose = () => { if (my === ws) { joined = false; again2(); } }; }
  let rt = null; const again2 = () => { clearInterval(beat); clearTimeout(rt); if (!N.closed) rt = setTimeout(open, Math.min(8000, 700 * 2 ** retry++)); };
  const vis = () => { if (!document.hidden && !N.closed) { retry = 0; if (!ws || ws.readyState > 1) { clearTimeout(rt); open(); } else pulse(); } }; document.addEventListener('visibilitychange', vis); addEventListener('online', vis);
  N.act = (a) => { a.p = role; N.L.push(a); N.used = N.L.length; send('log', { g: N.g, i: N.L.length - 1, A: [a] }); keep({ code, role, id, k: kind }); };
  N.tell = () => send('x', { x: N.x });
  N.emo = (e) => send('emo', { e });
  N.next = () => (N.used < N.L.length ? N.L[N.used++] : null); N.wait = () => N.L.length - N.used; N.end = (lostMe) => { N.over = true; N.lost = lostMe ? role : role === 'h' ? 'g' : 'h'; };
  N.rematch = () => { if (!N.over) return; const g = N.g + 1; send('re', { g }); again(g); };
  N.close = () => { if (N.closed) return; send('bye', {}); N.closed = true; clearInterval(hb); clearInterval(beat); clearTimeout(rt); document.removeEventListener('visibilitychange', vis); removeEventListener('online', vis); const w = ws; setTimeout(() => { try { w && w.close(); } catch (e) {} }, 300); };
  open(); return N; }
export const makeCode = () => (connect.made = rid(8));
