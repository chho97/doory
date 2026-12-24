// 방이 커질 때 가구를 새 크기에 맞게 옮겨요. 붙어 있던 가구끼리는 한 덩어리로 움직여요
const R = { kotatsu: 1.7, drum: 1.7, hammock: 1.8, bed: 1.75, sofa: 1.7, desk: 1.45, tv: 1.3, piano: 1.6, sleigh: 1.6, tent: 1.7, swing: 1.4, bathtub: 1.5, sink: 1.3, vanity: 1.1, arcade: 0.9, bike: 1.2, fireplace: 1.3, xtree: 1.3, shelf: 0.9, plant: 0.7, lamp: 0.6, chair: 0.8, cushion: 0.6, screen: 1.4 }, FLAT = new Set(['rug', 'starrug']);
export const OLD = [0, 2, 4], NEW = [5, 8, 11];
export function spread(items, g0, g1, walls) {
  const N = 5, a = 2 * N + g0, b = 2 * N + g1; if (a === b) return items; const L = items.map((d) => ({ ...d })), F = L.filter((d) => d && d.type && d.type[0] !== '_' && !walls.has(d.type)), r = (d) => R[d.type] || 0.85;
  for (const d of L) if (d && walls.has(d.type)) { if (d.x < d.z) { if (d.z > 4.4) d.z += g1 - g0; } else if (d.x > 3.4) d.x += (g1 - g0) * 0.5; }
  const S = F.filter((d) => !FLAT.has(d.type)), P = S.map((_, i) => i), top = (i) => (P[i] === i ? i : (P[i] = top(P[i]))); for (let i = 0; i < S.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(S[i].x - S[j].x, S[i].z - S[j].z) < (r(S[i]) + r(S[j])) * 0.92) P[top(i)] = top(j);
  const Q = new Map(); S.forEach((d, i) => { const k = top(i); if (!Q.has(k)) Q.set(k, []); Q.get(k).push(d); });
  const box = (q, k) => [Math.min(...q.map((d) => d[k] - r(d))), Math.max(...q.map((d) => d[k] + r(d)))], cl = (v, p, q) => Math.max(p, Math.min(q, v));
  const mv = []; for (const q of Q.values()) { const cx = q.reduce((s, d) => s + d.x, 0) / q.length, cz = q.reduce((s, d) => s + d.z, 0) / q.length, m = (k) => { const [lo, hi] = box(q, k), w = hi - lo; if (w >= a) return (b - a) / 2; return cl((lo + N) / (a - w), 0, 1) * (b - w) - N - lo; }; let dx = m('x'), dz = m('z'); if (box(q, 'z')[0] < -3.4 && cx > -4) dx = cx < 1.2 ? 0 : cx > 3.2 ? g1 - g0 : 0; mv.push([cx, cz, dx, dz]); for (const d of q) { d.x += dx; d.z += dz; } }
  for (const d of F) if (FLAT.has(d.type)) { let t = null, w = 2.6; for (const m of mv) { const e = Math.hypot(m[0] - d.x, m[1] - d.z); if (e < w) { w = e; t = m; } } const c = (v) => (v + N) / a * b - N; if (t) { d.x += t[2]; d.z += t[3]; } else { d.x = c(d.x); d.z = c(d.z); } }
  for (const d of F) { d.x = +cl(d.x, -4.6, N + g1 - 0.5).toFixed(2); d.z = +cl(d.z, -4.6, N + g1 - 0.5).toFixed(2); } return L;
}
