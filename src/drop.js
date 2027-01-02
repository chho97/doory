// Day 619: 가구를 누르면 빈자리를 찾아 위에서 툭 떨어져요(전에는 늘 미니미 위에 겹쳐 놓였음)
import * as THREE from 'three';
let C = null, S = [], ring = null, pill = null, pT = 0; export const initDrop = (c) => { C = c; };
const B = new THREE.Box3();
// 방이 돌아가 있어도 방 안 좌표로 재요
function boxes(L) { const R = C.room(), y = R.rotation.y; R.rotation.y = 0; R.updateMatrixWorld(true); const o = L.map((g) => { B.makeEmpty(); B.expandByObject(g); return B.isEmpty() ? null : { a: B.min.x, b: B.max.x, c: B.min.z, d: B.max.z, lo: B.min.y, hi: B.max.y }; }); R.rotation.y = y; R.updateMatrixWorld(true); return o; }
export function radius(g) { if (!g.userData.rb) { const q = boxes([g])[0]; g.userData.rb = q ? Math.min(3, Math.max(0.6, Math.hypot(q.b - q.a, q.d - q.c) / 2 * 0.92)) : g.userData.r || 1; } return g.userData.rb; }
const hit = (p, q, m) => p.a - m < q.b && p.b + m > q.a && p.c - m < q.d && p.d + m > q.c && p.lo < q.hi - 0.02 && p.hi > q.lo + 0.02;
const area = (p, q) => Math.max(0, Math.min(p.b, q.b) - Math.max(p.a, q.a)) * Math.max(0, Math.min(p.d, q.d) - Math.max(p.c, q.c));
export function spot(g, others) { const { N, G, door, wins, h } = C.size(), lim = N / 2, me = boxes([g])[0]; if (!me) return null; const O = boxes(others).filter(Boolean), px = g.position.x, pz = g.position.z;
  for (const m of C.people()) O.push({ a: m.x - 0.75, b: m.x + 0.75, c: m.z - 0.75, d: m.z + 0.75, lo: 0.1, hi: 3, who: 1 });
  O.push({ a: door[0] - 0.1, b: door[1] + 0.1, c: -lim - 1, d: -lim + 1.5, lo: 0.05, hi: 4.4 });
  let best = null, bs = -1e9; const tryAt = (p, x, z, r, s) => { let bad = 0; for (const q of O) if (hit(p, q, 0.12)) bad += 4 + area(p, q) * 3; s -= bad * 10; if (s > bs) { bs = s; best = { x: +x.toFixed(2), z: +z.toFixed(2), r, tight: bad > 5 }; } };
  if (g.userData.wall) { for (const q of wins) O.push({ a: -lim - 1, b: -lim + 0.6, c: q[0], d: q[1], lo: q[2], hi: q[3] }); const left = Math.abs(g.rotation.y) > 0.5, w = (left ? me.d - me.c : me.b - me.a) / 2, t = 0.5;
    for (let q = -lim + w + 0.25; q <= lim + G - w - 0.25; q += 0.25) { tryAt({ a: q - w, b: q + w, c: -lim - 0.1, d: -lim + t, lo: me.lo, hi: me.hi }, q, -lim, 0, 2 - Math.abs(q + 0.6) * 0.3); tryAt({ a: -lim - 0.1, b: -lim + t, c: q - w, d: q + w, lo: me.lo, hi: me.hi }, -lim, q, 0, 1.6 - Math.abs(q + 0.6) * 0.3); } return best; }
  const tall = me.hi - me.lo > 2.3, flat = me.hi - me.lo < 0.22, c0 = 1.1 + G / 2, who = C.people()[0]; const L = flat ? O.filter((q) => q.hi < 0.22) : O; if (flat) { O.length = 0; O.push(...L); }
  for (const r of tall ? [0, Math.PI / 2] : [0]) { const x0 = me.a - px, x1 = me.b - px, z0 = me.c - pz, z1 = me.d - pz, e = r ? [z0, z1, -x1, -x0] : [x0, x1, z0, z1];
    for (let x = -lim + 0.15 - e[0]; x <= lim + G - 0.2 - e[1]; x += 0.3) for (let z = -lim + 0.15 - e[2]; z <= lim + G - 0.2 - e[3]; z += 0.3) { const p = { a: x + e[0], b: x + e[1], c: z + e[2], d: z + e[3], lo: me.lo, hi: me.hi }; let s = 0;
      if (tall) { const dw = r ? p.a + lim : p.c + lim; s = 6 - dw * 1.6 - Math.abs((r ? z : x) - 0.3) * 0.25 - (r ? 0.6 : 0); if (r) for (const q of wins) if (p.c < q[1] && p.d > q[0] && p.hi > q[2] + 0.5) s -= 2.5; } else s = 4 - Math.hypot(x - c0, z - c0) * 0.5;
      if (who && !flat && me.hi > 1.5 && x + z > who.x + who.z && Math.abs(x - z - who.x + who.z) < 1.7) s -= 3; // 미니미를 가리지 않게
      const a = h(p.a, p.c); if (Math.abs(a - h(p.b, p.d)) > 0.05 || Math.abs(a - h(p.a, p.d)) > 0.05 || Math.abs(a - h(p.b, p.c)) > 0.05 || a < -0.05) s -= 30;
      tryAt(p, x, z, r, s); } }
  return best; }
export function fall(g, near, now) { g.userData.rb = 0; radius(g); if (C.calm()) { land(g, now, true); return; } S.push({ g, y: g.position.y, t0: now, near, wall: g.userData.wall }); g.scale.setScalar(0.001); }
function land(g, now, still) { if (!ring) { ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 56), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, depthTest: false })); ring.rotation.x = -Math.PI / 2; ring.renderOrder = 9; C.room().add(ring); } if (!ring.parent) C.room().add(ring); ring.userData = { t0: now, r: radius(g), wall: g.userData.wall }; ring.position.set(g.position.x, g.position.y + 0.07, g.position.z); ring.visible = !still && !g.userData.wall; if (!still) C.thud(g); }
const spring = (k) => 1 - Math.exp(-5 * k) * Math.cos(13 * k);
export const on = () => S.length > 0 || !!(ring && ring.visible);
export function step(now) { for (const s of S) { const k = now - s.t0, g = s.g; if (s.wall) { const e = Math.min(1, k / 0.9); g.scale.setScalar(e >= 1 ? 1 : Math.max(0.001, spring(e))); if (!s.hit && k > 0.16) { s.hit = 1; land(g, now); } if (e >= 1) s.dead = 1; continue; }
    if (k < 0.4) { const q = k / 0.4; g.scale.setScalar(Math.min(1, 0.5 + q)); g.position.y = s.y + 4.6 * (1 - q * q); continue; } if (!s.hit) { s.hit = 1; g.position.y = s.y; land(g, now); }
    const q = k - 0.4, v = Math.exp(-7 * q) * Math.cos(20 * q) * 0.26; g.scale.set(1 + v * 0.55, 1 - v, 1 + v * 0.55); g.position.y = s.y; for (const o of s.near) { const w = q - o.d * 0.05; if (w > 0 && w < 0.34 && o.g.parent) { if (o.y === undefined) o.y = o.g.position.y; o.g.position.y = o.y + Math.sin(w / 0.34 * Math.PI) * o.k; } else if (o.y !== undefined && w >= 0.34) { o.g.position.y = o.y; o.y = undefined; o.d = 99; } }
    if (q > 0.85) { g.scale.set(1, 1, 1); g.position.y = s.y; s.dead = 1; } }
  if (S.some((s) => s.dead)) S = S.filter((s) => !s.dead);
  if (ring && ring.visible) { const k = (now - ring.userData.t0) / 0.75; if (k >= 1) ring.visible = false; else { ring.scale.setScalar(ring.userData.r * (0.7 + k * 1.1)); ring.material.opacity = 0.85 * (1 - k); } } }
export function shut() { clearTimeout(pT); if (pill) { pill.remove(); pill = null; } }
export function bar(n, acts) { shut(); pill = document.createElement('div'); pill.id = 'plB'; pill.className = 'topP'; pill.setAttribute('role', 'status'); pill.innerHTML = `<b></b>${acts.map((a, i) => `<button type="button" data-pl="${i}">${a[0]}</button>`).join('')}`; pill.firstElementChild.textContent = n; document.body.appendChild(pill); const go = () => { clearTimeout(pT); pT = setTimeout(shut, 9000); }; for (const b of pill.querySelectorAll('button')) b.onclick = () => { const a = acts[+b.dataset.pl]; if (!a[2]) shut(); else go(); a[1](); }; go(); }
