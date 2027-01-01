// Day 605: 새 집 모양 — 필름 카메라 집, 캠핑카, 떡볶이 그릇 분식집, 옥상집, (Day 606) 만화책 집, 오락기 집, 미러볼 클럽
import * as THREE from 'three';
export const HOUSES3 = { camera: '필름 카메라 집', van: '캠핑카', bunsik: '떡볶이 분식집', rooftop: '빨랫줄 옥상집', book: '만화책 집', arcade: '오락기 집', disco: '미러볼 클럽' };
export function parts3(kind, { k, both, front, A, e, L, mid, W, H, T, rnd }) {
  const bx = (b, along, y, deep) => (b ? [along, y, deep] : [deep, y, along]), bar = (b, l, h, d, c, P, r = 0.05) => k.box(...bx(b, l, h, d), c, ...P, r);
  const disc = (r, d, c, P, b, glow, n = 26) => k.cyl(r, r, d, c, ...P, b ? Math.PI / 2 : 0, 0, b ? 0 : Math.PI / 2, n, glow);
  const brick = (b, l, h, d, c, P) => k.put(new THREE.BoxGeometry(...bx(b, l, h, d)), c, ...P), bead = (r, c, P, glow = false) => k.put(new THREE.IcosahedronGeometry(r, 1), c, ...P, 0, 0, 0, 1, glow);
  // 가운데 모서리 위에서 우리 쪽(대각선)을 보는 원통
  const face = (r1, r2, d, c, o, y, glow, n = 36) => k.cyl(r1, r2, d, c, W + o, y, W + o, Math.PI / 2 - 0.12, 0, -Math.PI / 4, n, glow);
  if (kind === 'camera') {
    both((p, b) => {
      bar(b, L + 0.5, 1.5, 1.1, '#3a3b46', p(mid, H + 0.72, -0.1), 0.22); bar(b, L + 0.6, 0.34, 1.2, '#dfe2ea', p(mid, H + 1.62, -0.1), 0.14); bar(b, L + 0.5, 0.12, 1.16, '#c9ccd8', p(mid, H + 0.06, -0.1), 0.04);
      for (let i = 0; i < 46; i++) k.put(new THREE.IcosahedronGeometry(0.05, 0), '#50525f', ...p(A + 0.4 + rnd() * (L - 0.8), H + 0.25 + rnd() * 0.95, 0.46));
      // 셔터·감개·핫슈
      const t = A + L * 0.62; k.cyl(0.62, 0.66, 0.3, '#c9ccd8', ...p(t, H + 1.92, -0.1), 0, 0, 0, 26); k.cyl(0.44, 0.48, 0.3, '#ff5d5d', ...p(t, H + 2.16, -0.1), 0, 0, 0, 24);
      const u = A + L * 0.84; k.cyl(0.85, 0.85, 0.46, '#c9ccd8', ...p(u, H + 2, -0.1), 0, 0, 0, 28); k.cyl(0.6, 0.6, 0.16, '#3a3b46', ...p(u, H + 2.28, -0.1), 0, 0, 0, 26); for (let i = 0; i < 16; i++) k.put(new THREE.BoxGeometry(0.1, 0.4, 0.1), '#a9adbd', ...p(u + Math.cos(i * 0.3927) * 0.85, H + 2, -0.1 + Math.sin(i * 0.3927) * 0.85));
      const f = A + L * 0.38; bar(b, 1.9, 1, 0.9, '#f2f3f7', p(f, H + 2.28, -0.1), 0.16); bar(b, 1.55, 0.66, 0.12, '#fff6cf', p(f, H + 2.28, 0.37), 0.08);
      disc(0.42, 0.14, '#dfe2ea', p(A + L * 0.84, H + 0.75, 0.46), b); disc(0.3, 0.18, '#9fd8ff', p(A + L * 0.84, H + 0.75, 0.47), b, true); });
    // 모서리의 큰 렌즈
    face(2.15, 2.15, 1.3, '#26272f', 0.5, H + 1.05); face(2.25, 2.25, 0.24, '#dfe2ea', 0.95, H + 1.05); face(1.95, 2.05, 0.5, '#33343f', 1.15, H + 1.04); face(1.62, 1.62, 0.1, '#5a6ff0', 1.34, H + 1.03, true); face(1.22, 1.22, 0.12, '#2b3a9c', 1.36, H + 1.03, true); face(0.78, 0.78, 0.14, '#16205e', 1.38, H + 1.03, true);
    k.ball(0.34, '#ffffff', W + 2.1, H + 1.68, W + 1.1, [1, 1, 1], true); k.ball(0.16, '#cfe6ff', W + 1.35, H + 0.55, W + 2, 1, true);
    // 앞면은 필름 띠
    front((p, b) => { bar(b, L + 0.5, 1.9, 0.3, '#2b2c35', p(mid, -1.08, 0.06), 0.06); const n = 8, s = L / n, C = ['#ffb36b', '#7fd0ef', '#ff9fb8', '#a8dc8a']; for (let i = 0; i < n; i++) { bar(b, s - 0.24, 1.02, 0.34, C[i % 4], p(A + (i + 0.5) * s, -1.08, 0.07), 0.08); k.ball(0.2, '#fff3c0', ...p(A + (i + 0.72) * s, -0.84, 0.24), [b ? 1 : 0.3, 1, b ? 0.3 : 1], true); bar(b, s * 0.5, 0.26, 0.38, '#ffffff', p(A + (i + 0.4) * s, -1.42, 0.07), 0.1); } for (let i = 0; i < 32; i++) for (const y of [-0.32, -1.84]) brick(b, L / 32 * 0.5, 0.17, 0.34, '#f3efe6', p(A + (i + 0.5) * L / 32, y, 0.07)); });
  } else if (kind === 'van') {
    const M = '#7cc9b5', C = '#fff6e4';
    both((p, b) => { k.cyl(0.62, 0.62, L + 0.6, C, ...p(mid, H + 0.2), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 22); bar(b, L + 0.2, 0.34, 0.16, M, p(mid, H - 0.5, T / 2 + 0.03), 0.05); bar(b, L + 0.2, 0.1, 0.2, '#ff8f6b', p(mid, H - 0.78, T / 2 + 0.03), 0.03);
      // 지붕 짐칸
      for (const q of [-0.42, 0.42]) bar(b, L * 0.82, 0.1, 0.1, '#8a6040', p(mid, H + 1.16, q), 0.03); for (let i = 0; i <= 8; i++) { const t = A + L * 0.09 + i * L * 0.82 / 8; for (const q of [-0.42, 0.42]) k.cyl(0.05, 0.05, 0.5, '#8a6040', ...p(t, H + 0.95, q), 0, 0, 0, 6); bar(b, 0.1, 0.08, 0.9, '#a87449', p(t, H + 0.86), 0.02); }
      const S = [[0.2, 1.6, 0.9, '#e2725b'], [0.34, 1.2, 1.2, '#5b86c9'], [0.47, 1.5, 0.7, '#f2c75c']]; for (const [u, l, h, c] of S) { const t = A + L * u; bar(b, l, h, 0.95, c, p(t, H + 0.92 + h / 2), 0.14); for (const q of [-0.3, 0.3]) bar(b, 0.12, h + 0.03, 0.98, '#6b4326', p(t + q * l, H + 0.92 + h / 2), 0.02); bar(b, 0.5, 0.12, 0.14, '#6b4326', p(t, H + 0.98 + h), 0.04); }
      if (b) { k.put(new THREE.SphereGeometry(1, 30, 16), '#ff9fb8', ...p(A + L * 0.76, H + 1.14), 0, 0, 0, [2.9, 0.16, 0.62]); k.put(new THREE.SphereGeometry(1, 30, 16), '#ffffff', ...p(A + L * 0.76, H + 1.17), 0, 0, 0, [2.8, 0.16, 0.16]); k.box(0.5, 0.7, 0.08, '#ff6f91', ...p(A + L * 0.92, H + 1.5), 0.05); } else { const t = A + L * 0.74; for (let i = 0; i < 3; i++) k.cyl(0.34, 0.34, 1, ['#9ccb74', '#e9a35b', '#7ec8e3'][i], ...p(t + (i - 1) * 0.75, H + 1.3), 0, 0, Math.PI / 2, 18); k.cyl(0.09, 0.09, 0.8, '#f2c75c', ...p(A + L * 0.9, H + 1.2), 0, 0, 0, 8); k.ball(0.36, '#fff0b0', ...p(A + L * 0.9, H + 1.78), [1, 1.2, 1], true); }
    });
    front((p, b) => { bar(b, L + 0.5, 0.62, 0.5, C, p(mid, -0.4, 0.06), 0.2); bar(b, L + 0.5, 0.62, 0.56, M, p(mid, -0.98, 0.06), 0.2); bar(b, L + 0.56, 0.12, 0.6, '#ff8f6b', p(mid, -0.69, 0.06), 0.04); bar(b, L * 0.94, 0.24, 0.6, '#dfe4ee', p(mid, -1.42, 0.12), 0.1);
      for (const u of [0.18, 0.8]) { const t = A + L * u; disc(1.02, 0.4, '#3a3d4a', p(t, -1.55, 0.3), b); disc(0.66, 0.44, '#eef1f7', p(t, -1.55, 0.31), b); disc(0.4, 0.5, M, p(t, -1.55, 0.31), b); disc(0.16, 0.56, '#ffffff', p(t, -1.55, 0.31), b); }
      for (const u of [0.38, 0.6]) { const t = A + L * u; bar(b, 1.5, 0.5, 0.56, '#fff3c9', p(t, -0.36, 0.08), 0.12); }
      for (const u of [0.035, 0.965]) { disc(0.34, 0.62, '#ffffff', p(A + L * u, -0.9, 0.12), b); disc(0.26, 0.68, '#ffe58a', p(A + L * u, -0.9, 0.12), b, true); } });
  } else if (kind === 'bunsik') {
    const R = '#f0573f', Wt = '#fff7e8', G = '#3f9e6e';
    both((p, b) => { bar(b, L + 0.4, 0.3, 0.9, '#8a5434', p(mid, H + 0.14, 0), 0.06); const n = 14, s = L / n;
      // 방 안쪽으로 내려온 줄무늬 차양
      for (let i = 0; i < n; i++) { const c = i % 2 ? R : Wt, t = A + (i + 0.5) * s; k.box(...bx(b, s, 0.1, 1.9), c, ...p(t, H - 0.02, 0.86), 0.03, b ? 0.42 : 0, 0, b ? 0 : -0.42); k.put(new THREE.CylinderGeometry(s / 2, s / 2, 0.1, 16), c, ...p(t, H - 0.44, 1.72), b ? Math.PI / 2 : 0, 0, b ? 0 : Math.PI / 2); }
      // 간판과 알전구
      bar(b, L * 0.5, 1.5, 0.34, G, p(A + L * 0.62, H + 1.1), 0.16); bar(b, L * 0.47, 1.2, 0.38, '#fffbe8', p(A + L * 0.62, H + 1.1, 0.01), 0.12);
      const t0 = A + L * 0.46; for (let i = 0; i < 4; i++) { const t = t0 + i * 0.52; k.cyl(0.14, 0.14, 0.72, '#ff7a4f', ...p(t, H + 1.08 + (i % 2) * 0.12, 0.22), 0, 0, b ? 0.5 : 0, 10); k.ball(0.14, '#ff7a4f', ...p(t, H + 1.44 + (i % 2) * 0.12, 0.22)); }
      for (let i = 0; i < 2; i++) { const t = A + L * 0.68 + i * 0.95; k.cyl(0.04, 0.04, 1.1, '#c79a5f', ...p(t, H + 1.1, 0.24), 0, 0, 0, 6); for (let j = 0; j < 3; j++) k.ball(0.24, '#f3c98b', ...p(t, H + 0.86 + j * 0.28, 0.25), [b ? 1.15 : 0.5, 0.5, b ? 0.5 : 1.15]); }
      for (let i = 0; i < 9; i++) bead(0.12, '#fff0b0', p(A + L * 0.38 + i * L * 0.48 / 8, H + 1.96, 0.05), true); });
    // 모서리 위의 큰 떡볶이 그릇
    const X = W + 0.1, Y = H + 1.1; k.cyl(2.5, 1.35, 1.7, '#5fb58a', X, Y, X, 0, 0, 0, 36); k.cyl(2.62, 2.62, 0.2, '#e9fff4', X, Y + 0.86, X, 0, 0, 0, 36); k.cyl(2.36, 2.36, 0.2, '#e03a22', X, Y + 0.92, X, 0, 0, 0, 36); k.cyl(1.4, 1.4, 0.3, '#4a9a74', X, Y - 0.9, X, 0, 0, 0, 30);
    for (let i = 0; i < 17; i++) { const a = rnd() * 6.28, r = Math.sqrt(rnd()) * 1.75, x = X + Math.cos(a) * r, z = X + Math.sin(a) * r, q = rnd() * 3, y = Y + 1.1 + rnd() * 0.3; k.cyl(0.25, 0.25, 1.05, i % 3 ? '#ff7048' : '#ff8a5e', x, y, z, Math.PI / 2, 0, q, 12); for (const d of [-1, 1]) k.ball(0.25, i % 3 ? '#ff7048' : '#ff8a5e', x - Math.sin(q) * 0.52 * d, y, z + Math.cos(q) * 0.52 * d); }
    for (const [x, z] of [[1.15, 0.5], [0.2, 1.3]]) { k.ball(0.58, '#fffdf6', X + x, Y + 1.36, X + z, [1, 0.72, 1]); k.ball(0.3, '#ffc53d', X + x + 0.08, Y + 1.66, X + z + 0.08, [1, 0.5, 1]); } for (let i = 0; i < 12; i++) { const a = rnd() * 6.28, r = rnd() * 1.8; k.cyl(0.12, 0.12, 0.08, i % 2 ? '#6fc25a' : '#a8e08a', X + Math.cos(a) * r, Y + 1.62, X + Math.sin(a) * r, rnd(), 0, rnd(), 10); }
    front((p, b) => { const n = 9, s = L / n; for (let i = 0; i < n; i++) { bar(b, s - 0.08, 0.7, 0.5, i % 2 ? '#c9785a' : '#d98a68', p(A + (i + 0.5) * s, -0.5, 0.04), 0.08); bar(b, s - 0.08, 0.5, 0.46, i % 2 ? '#b8684c' : '#c9785a', p(A + (i + 0.5) * s, -1.12, 0.02), 0.08); } bar(b, L + 0.3, 0.12, 0.6, '#ffd166', p(mid, -0.14, 0.06), 0.04);
      for (let i = 0; i < 5; i++) { const t = A + (i + 0.5) * L / 5; k.cyl(0.03, 0.03, 0.3, '#8a5434', ...p(t, -0.34, 0.62), 0, 0, 0, 6); k.ball(0.44, '#ff6a4a', ...p(t, -0.84, 0.62), [1, 1.12, 1], true); k.cyl(0.22, 0.22, 0.12, '#3a3436', ...p(t, -0.38, 0.62), 0, 0, 0, 14); k.cyl(0.2, 0.2, 0.12, '#3a3436', ...p(t, -1.32, 0.62), 0, 0, 0, 14); } });
  } else if (kind === 'rooftop') {
    const B = ['#b9624a', '#c87257', '#ad5842', '#d07f62'];
    both((p, b) => { const n = 20, s = L / n; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) brick(b, s - 0.05, 0.34, 0.56, B[Math.floor(rnd() * 4)], p(A + (i + 0.5 + (j % 2 ? 0.25 : -0.05)) * s, H + 0.22 + j * 0.38)); bar(b, L + 0.5, 0.22, 0.8, '#efe6d6', p(mid, H + 1.36), 0.07);
      // 빨랫줄과 이불·옷
      const y = H + 4, a0 = A + L * 0.36, a1 = A + L * 0.96; for (const t of [a0, a1]) { k.cyl(0.08, 0.08, 2.8, '#8f9ab0', ...p(t, H + 2.75), 0, 0, 0, 8); bar(b, 0.9, 0.1, 0.1, '#8f9ab0', p(t, y + 0.06), 0.03); } bar(b, a1 - a0, 0.05, 0.05, '#ffffff', p((a0 + a1) / 2, y), 0.02);
      const C = b ? [['#ff9fb8', 2.1, 1.7], ['#fff3d6', 0.95, 1.1], ['#7ec8e3', 0.95, 1.2], ['#ffd166', 2, 1.6]] : [['#8fcf9f', 2.1, 1.7], ['#fffaf0', 1, 1.2], ['#ff8f6b', 0.9, 1.05], ['#a9b6f2', 2, 1.65]]; let t = a0 + 0.35; for (const [c, w, h] of C) { bar(b, w, h, 0.1, c, p(t + w / 2, y - h / 2 - 0.02), 0.04); if (w > 1.5) { for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) disc(0.2, 0.14, '#ffffff', p(t + w * (i + 0.5) / 3, y - 0.45 - j * 0.72), b, false, 14); } else for (const q of [-1, 1]) bar(b, 0.42, 0.34, 0.1, c, p(t + w / 2 + q * w * 0.6, y - 0.25), 0.06); for (const q of [0.15, 0.85]) bar(b, 0.09, 0.28, 0.16, '#ff6f91', p(t + w * q, y + 0.02), 0.03); t += w + 0.5; }
      // 화분
      for (const u of [0.1, 0.17, 0.24]) { const q = A + L * u; k.cyl(0.3, 0.22, 0.46, '#c9785a', ...p(q, H + 1.7), 0, 0, 0, 14); k.ball(0.4, u === 0.17 ? '#8fcf6f' : '#5fae57', ...p(q, H + 2.12), [1, 0.9, 1]); k.ball(0.12, u === 0.17 ? '#ffd45e' : '#ff7a6b', ...p(q + 0.14, H + 2.34, 0.26)); } });
    // 모서리의 파란 물탱크
    const X = W - 0.1; for (const [x, z] of [[-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]]) k.cyl(0.1, 0.1, 0.9, '#8f9ab0', X + x, H + 1.7, X + z, 0, 0, 0, 8); k.cyl(1.75, 1.75, 0.16, '#a8b2c6', X, H + 2.1, X, 0, 0, 0, 30); k.cyl(1.5, 1.6, 2.3, '#4f8fe0', X, H + 3.3, X, 0, 0, 0, 34); for (const y of [3.1, 3.9, 4.7]) k.cyl(1.64, 1.64, 0.14, '#3f7bcb', X, H + y - 0.6, X, 0, 0, 0, 34); k.cyl(0.5, 1.56, 0.62, '#6aa5ee', X, H + 4.74, X, 0, 0, 0, 34); k.cyl(0.4, 0.4, 0.26, '#3f7bcb', X, H + 5.14, X, 0, 0, 0, 20);
    front((p, b) => { const n = 18, s = L / n; for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) brick(b, s - 0.05, 0.36, 0.5, B[Math.floor(rnd() * 4)], p(A + (i + 0.5 + (j % 2 ? 0.25 : -0.05)) * s, -0.42 - j * 0.4, 0.02)); bar(b, L + 0.3, 0.2, 0.66, '#efe6d6', p(mid, -0.14, 0.06), 0.06); for (const u of [0.2, 0.5, 0.8]) { const t = A + L * u; bar(b, 1.5, 0.9, 0.6, '#efe6d6', p(t, -1.05, 0.06), 0.06); bar(b, 1.2, 0.64, 0.66, '#ffe9a0', p(t, -1.05, 0.06), 0.05); bar(b, 0.08, 0.64, 0.7, '#ffffff', p(t, -1.05, 0.06), 0.02); } });
  } else if (kind === 'book') {
    const C = ['#ff6b5e', '#ffc53d', '#4f8fe0', '#3fae7a', '#ff9fb8', '#8a6fe0', '#fff3d6', '#ff8f4a'], PG = '#fffaf0';
    both((p, b) => { bar(b, L + 0.5, 0.26, 1.3, '#8a5434', p(mid, H + 0.12), 0.08);
      // 벽 위에 꽂힌 만화책들
      let x = A + 1.7, n = 0; while (x < e - 0.9) { const w = 0.34 + rnd() * 0.3, h = 1.5 + rnd() * 1.1, c = C[Math.floor(rnd() * C.length)], tl = n % 7 === 6 ? (b ? -0.2 : 0.2) : 0; const P = p(x + w / 2 + (tl ? 0.18 : 0), H + 0.25 + h / 2); k.box(...bx(b, w, h, 1), c, ...P, 0.05, b ? 0 : tl, 0, b ? tl : 0); if (!tl) { brick(b, w * 0.72, 0.16, 1.04, '#ffffff', p(x + w / 2, H + 0.25 + h * 0.78)); brick(b, w * 0.5, 0.3, 1.04, c === '#fff3d6' ? '#ff6b5e' : '#fff3d6', p(x + w / 2, H + 0.25 + h * 0.3)); } x += w + (tl ? 0.5 : 0.05); n++; }
      // 눕혀 쌓은 책
      for (let i = 0; i < 3; i++) { bar(b, 1.5 - i * 0.16, 0.3, 1.1, C[(i * 3 + (b ? 1 : 0)) % 6], p(A + 0.7 + i * 0.05, H + 0.42 + i * 0.32), 0.05); brick(b, 1.34 - i * 0.16, 0.18, 1.14, PG, p(A + 0.76 + i * 0.05, H + 0.42 + i * 0.32)); } });
    // 모서리의 '펑!' 말풍선
    const X = W + 0.3, Y = H + 3.1, star = (r0, r1, d, c, o, glow) => { const s = new THREE.Shape(); for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = (i % 2 ? r0 : r1) * (i % 4 ? 1 : 1.12); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r * 1.18, Math.sin(a) * r); } s.closePath(); k.put(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), c, X + o, Y, X + o, 0, Math.PI / 4, 0, 1, glow); };
    star(1.5, 2.25, 0.3, '#26213a', 0, false); star(1.34, 2.02, 0.34, '#ffd23f', 0.03, true); k.box(0.46, 1.5, 0.3, '#ff4b4b', X + 0.4, Y + 0.32, X + 0.4, 0.14, 0, Math.PI / 4, 0.1); k.ball(0.28, '#ff4b4b', X + 0.42, Y - 0.82, X + 0.42); k.cyl(0.1, 0.1, 1.4, '#8a5434', X + 0.05, H + 0.9, X + 0.05, 0, 0, 0, 8);
    // 앞면은 눕힌 책 두 권
    front((p, b) => { for (const [y, c, d] of [[-0.62, '#ff6b5e', 0.1], [-1.5, '#4f8fe0', -0.06]]) { bar(b, L + 0.5, 0.16, 0.7, c, p(mid, y + 0.4, d), 0.05); bar(b, L + 0.5, 0.16, 0.7, c, p(mid, y - 0.34, d), 0.05); bar(b, L + 0.3, 0.6, 0.52, PG, p(mid, y + 0.03, d), 0.03); for (let i = 0; i < 4; i++) brick(b, L + 0.26, 0.025, 0.55, '#e3d9c4', p(mid, y - 0.17 + i * 0.13, d)); } bar(b, 0.44, 1.5, 0.08, '#ffc53d', p(A + L * 0.3, -1.1, 0.5), 0.03); });
  } else if (kind === 'arcade') {
    const D = '#3b2a78', D2 = '#2b1e5c', N1 = '#ff4fb4', N2 = '#45e6ff', HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'], KEY = ['01110000000', '11011000000', '10001111111', '11011000101', '01110000101'], CAT = ['100000001', '110000011', '111111111', '101111101', '111101111', '111111111', '011111110'], STAR = ['0001000', '0001000', '1111111', '0111110', '0011100', '0110110', '0100010'];
    both((p, b) => { bar(b, L + 0.5, 2.1, 1, D, p(mid, H + 1, -0.05), 0.2); bar(b, L + 0.3, 1.5, 0.2, '#171033', p(mid, H + 1, 0.42), 0.1); for (const [y, c] of [[H + 1.92, N1], [H + 0.1, N2]]) k.cyl(0.07, 0.07, L + 0.3, c, ...p(mid, y, 0.52), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 8, true);
      const px = (M, t0, c, s) => M.forEach((row, j) => [...row].forEach((v, i) => { if (v === '1') k.put(new THREE.BoxGeometry(...bx(b, s * 0.94, s * 0.94, 0.08)), c, ...p(t0 + (b ? i : row.length - 1 - i) * s, H + 1.5 - j * s, 0.55), 0, 0, 0, 1, true); }));
      px(HEART, A + L * 0.3, N1, 0.17); px(KEY, A + L * 0.44, '#ffe14d', 0.16); px(CAT, A + L * 0.66, N2, 0.15); px(STAR, A + L * 0.85, '#7dff9a', 0.16); });
    // 모서리의 큰 조이스틱
    const X = W + 0.2; k.cyl(1.9, 2.15, 0.7, D2, X, H + 2.1, X, 0, 0, 0, 36); k.cyl(1.94, 1.94, 0.1, N2, X, H + 2.46, X, 0, 0, 0, 36, true); k.cyl(0.95, 1.2, 0.42, '#8f9ab0', X, H + 2.66, X, 0, 0, 0, 28); k.cyl(0.24, 0.28, 1.9, '#dfe4ee', X + 0.22, H + 3.6, X + 0.22, 0.14, 0, -0.14, 16); k.put(new THREE.SphereGeometry(0.98, 28, 20), '#ff3d4f', X + 0.42, H + 4.9, X + 0.42); k.ball(0.2, '#ffd0d4', X + 1.1, H + 5.35, X + 0.85, 1, true);
    // 앞면은 조작판: 단추·작은 조이스틱·동전 구멍
    front((p, b) => { bar(b, L + 0.5, 1.1, 0.7, D, p(mid, -0.68, 0.06), 0.18); bar(b, L + 0.3, 0.6, 0.6, D2, p(mid, -1.45, -0.04), 0.14); k.cyl(0.06, 0.06, L + 0.4, N1, ...p(mid, -0.16, 0.42), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 8, true); k.cyl(0.06, 0.06, L + 0.4, N2, ...p(mid, -1.2, 0.42), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 8, true); const BC = ['#ff4b5c', '#ffd23f', '#45e6ff', '#7dff9a']; for (const u of [0.14, 0.5, 0.86]) { const t = A + L * u; for (let i = 0; i < 4; i++) { disc(0.27, 0.2, '#171033', p(t - 0.1 + i * 0.66, -0.68 + (i % 2) * 0.16, 0.42), b, false, 18); disc(0.21, 0.3, BC[i], p(t - 0.1 + i * 0.66, -0.68 + (i % 2) * 0.16, 0.44), b, true, 18); } disc(0.34, 0.16, '#8f9ab0', p(t - 1, -0.68, 0.42), b, false, 18); k.cyl(0.07, 0.07, 0.6, '#dfe4ee', ...p(t - 1, -0.68, 0.72), b ? Math.PI / 2 : 0, 0, b ? 0 : Math.PI / 2, 8); k.ball(0.24, '#ff3d4f', ...p(t - 1, -0.68, 1.06)); }
      for (const u of [0.32, 0.68]) { bar(b, 0.9, 0.5, 0.64, '#c9ccd8', p(A + L * u, -1.48, 0), 0.06); bar(b, 0.1, 0.32, 0.7, '#171033', p(A + L * u - 0.14, -1.48, 0), 0.02); disc(0.13, 0.7, '#ffd23f', p(A + L * u + 0.2, -1.48, 0), b, true, 14); } });
  } else if (kind === 'disco') {
    const NC = ['#ff4fb4', '#ff8f3d', '#ffe14d', '#5dffa0', '#45e6ff', '#9b7bff'], M = '#2a2146';
    both((p, b) => { bar(b, L + 0.5, 0.5, 0.9, M, p(mid, H + 0.24), 0.12); k.cyl(0.07, 0.07, L + 0.3, '#ffe9a0', ...p(mid, H + 0.24, 0.5), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 8, true);
      // 소리 막대
      const n = 15, s = L * 0.56 / n, hs = [3, 5, 4, 7, 6, 8, 5, 7, 9, 6, 8, 5, 6, 4, 3]; for (let i = 0; i < n; i++) for (let j = 0; j < hs[(i + (b ? 0 : 5)) % n]; j++) k.put(new THREE.BoxGeometry(...bx(b, s * 0.74, 0.2, 0.36)), NC[j < 3 ? 4 : j < 5 ? 3 : j < 7 ? 2 : 0], ...p(A + L * 0.24 + (i + 0.5) * s, H + 0.68 + j * 0.27), 0, 0, 0, 1, true);
      // 큰 스피커
      const t = A + L * 0.9; bar(b, 2.1, 3.1, 1.1, '#3a3158', p(t, H + 2), 0.16); for (const [y, r] of [[1.35, 0.78], [2.85, 0.46]]) { disc(r, 0.2, '#171033', p(t, H + y, 0.52), b); disc(r * 0.74, 0.26, '#6a5f8e', p(t, H + y, 0.52), b); disc(r * 0.34, 0.34, NC[b ? 0 : 4], p(t, H + y, 0.53), b, true); } });
    // 모서리의 미러볼
    const X = W + 0.35, Y = H + 3, R = 1.75; k.put(new THREE.SphereGeometry(R * 0.97, 24, 18), '#8d93b8', X, Y, X); k.cyl(0.9, 1.2, 0.6, M, X, H + 0.85, X, 0, 0, 0, 24); k.cyl(0.2, 0.2, 0.5, '#dfe4ee', X, H + 1.25, X, 0, 0, 0, 12);
    for (let j = 1; j < 13; j++) { const th = j * Math.PI / 13, m = Math.max(4, Math.round(Math.sin(th) * 24)); for (let i = 0; i < m; i++) { const a = (i + (j % 2) * 0.5) * 6.2832 / m, sx = Math.sin(th) * Math.sin(a), sy = Math.cos(th), sz = Math.sin(th) * Math.cos(a); if (sx + sz < -0.35) continue; const o = new THREE.Object3D(); o.lookAt(sx, sy, sz); const q = rnd(), lit = q < 0.34; k.put(new THREE.BoxGeometry(0.37, 0.37, 0.06), lit ? (q < 0.14 ? '#ffffff' : NC[Math.floor(rnd() * 6)]) : ['#e6e9f7', '#c3c9e6', '#a9b0d6'][Math.floor(rnd() * 3)], X + sx * R, Y + sy * R, X + sz * R, o.rotation.x, o.rotation.y, o.rotation.z, 1, lit); } }
    for (const [dx, dy, dz, r] of [[2.1, 1.5, 0.6, 0.34], [0.5, 1.9, 1.9, 0.26]]) { k.put(new THREE.OctahedronGeometry(r, 0), '#ffffff', X + dx, Y + dy, X + dz, 0, 0, 0, [0.5, 1.5, 0.5], true); k.put(new THREE.OctahedronGeometry(r, 0), '#ffffff', X + dx, Y + dy, X + dz, 0, Math.PI / 4, 0, [1.5, 0.5, 0.5], true); }
    front((p, b) => { bar(b, L + 0.5, 1.9, 0.4, M, p(mid, -1.05, 0), 0.1); bar(b, L + 0.5, 0.14, 0.6, '#ffe9a0', p(mid, -0.12, 0.06), 0.04); const n = 12, s = L / n; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) k.put(new THREE.BoxGeometry(...bx(b, s - 0.16, 0.66, 0.46)), NC[(i * 2 + j * 3 + (b ? 1 : 0)) % 6], ...p(A + (i + 0.5) * s, -0.62 - j * 0.82, 0.02), 0, 0, 0, 1, true); });
  }
}
