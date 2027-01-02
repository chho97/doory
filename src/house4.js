// Day 609: 새 집 모양 — 단청 궁궐(새해 아침), 공룡 뼈 집(공룡 탐험대), 종탑 학교(우리 반 교실)
import * as THREE from 'three';
export const HOUSES4 = { palace: '단청 궁궐', bones: '공룡 뼈 집', schoolh: '종탑 학교' };
export function parts4(kind, { k, both, front, A, e, L, mid, W, H, T, rnd }) {
  const bx = (b, along, y, deep) => (b ? [along, y, deep] : [deep, y, along]), bar = (b, l, h, d, c, P, r = 0.05) => k.box(...bx(b, l, h, d), c, ...P, r);
  const disc = (r, d, c, P, b, glow, n = 24) => k.cyl(r, r, d, c, ...P, b ? Math.PI / 2 : 0, 0, b ? 0 : Math.PI / 2, n, glow);
  const brick = (b, l, h, d, c, P) => k.put(new THREE.BoxGeometry(...bx(b, l, h, d)), c, ...P);
  const tube = (pts, r, c, seg = 18, n = 9) => k.put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), seg, r, n), c, 0, 0, 0);
  if (kind === 'palace') {
    const RED = '#c8372f', GR = '#1f8f78', GD = '#f2b632', BL = '#2f6fc4', up = (t) => Math.pow(Math.abs(t - mid) / (L / 2), 4) * 0.8;
    both((p, b) => {
      const n = Math.round(L / 3.4), s = L / n; for (let i = 0; i <= n; i++) { const t = A + i * s; k.cyl(0.24, 0.26, H, RED, ...p(t, H / 2, 0.12), 0, 0, 0, 18); k.cyl(0.36, 0.4, 0.34, '#e6e0d4', ...p(t, 0.17, 0.12), 0, 0, 0, 18); k.cyl(0.27, 0.27, 0.22, GD, ...p(t, H - 0.95, 0.12), 0, 0, 0, 18); }
      // 단청 띠: 초록 바탕에 꽃과 오색 줄
      bar(b, L, 0.62, 0.34, GR, p(mid, H - 0.4, 0.14), 0.05); bar(b, L, 0.09, 0.38, GD, p(mid, H - 0.06, 0.14), 0.02); bar(b, L, 0.09, 0.38, RED, p(mid, H - 0.74, 0.14), 0.02);
      const m = Math.round(L / 1.15), q = L / m; for (let i = 0; i < m; i++) { const t = A + (i + 0.5) * q; if (i % 2) { disc(0.2, 0.44, '#fff6e6', p(t, H - 0.4, 0.14), b, false, 20); disc(0.13, 0.48, i % 4 === 1 ? '#ff6f7f' : BL, p(t, H - 0.4, 0.14), b, false, 18); disc(0.05, 0.52, GD, p(t, H - 0.4, 0.14), b, false, 12); } else [[-0.26, BL], [-0.13, '#fff6e6'], [0, '#ff7a5c'], [0.13, '#fff6e6'], [0.26, BL]].forEach(([d, c]) => brick(b, 0.11, 0.44, 0.38, c, p(t + d, H - 0.4, 0.14))); }
      // 서까래 끝의 오색 단추
      for (let i = 0; i <= L / 0.56; i++) { const t = A + i * 0.56; const P = p(t, H + 0.2 + up(t), 0.42); k.cyl(0.12, 0.12, 1.1, '#d9573f', ...P, b ? Math.PI / 2 : 0, 0, b ? 0 : Math.PI / 2, 9); disc(0.13, 0.05, GR, p(t, H + 0.2 + up(t), 0.99), b, false, 12); disc(0.06, 0.07, '#fff6e6', p(t, H + 0.2 + up(t), 0.99), b, false, 10); }
      // 두 겹 기와 지붕
      for (const [y0, w, o] of [[0.72, 1.7, 0], [2.15, 1.25, -0.12]]) { if (y0 > 1) { bar(b, L * 0.9, 0.95, 0.5, RED, p(mid, H + 1.68, -0.12), 0.05); for (let i = 0; i < 13; i++) { brick(b, 0.62, 0.52, 0.54, '#fff0c2', p(A + L * 0.05 + (i + 0.5) * L * 0.9 / 13, H + 1.66, -0.12)); brick(b, 0.06, 0.52, 0.58, GR, p(A + L * 0.05 + (i + 0.5) * L * 0.9 / 13, H + 1.66, -0.12)); } }
        const l2 = y0 > 1 ? L * 0.97 : L + 0.7, a0 = mid - l2 / 2; for (let i = 0; i <= l2 / 0.46; i++) { const t = a0 + i * 0.46, y = H + y0 + up(t); for (const d of [1, -1]) { k.cyl(0.17, 0.17, w, i % 2 ? '#2f7f86' : '#3b959b', ...p(t, y, o + d * w * 0.42), b ? Math.PI / 2 + d * 0.44 : 0, 0, b ? 0 : Math.PI / 2 - d * 0.44, 9); disc(0.18, 0.07, GD, p(t, y - w * 0.22, o + d * w * 0.88), b, false, 9); } brick(b, 0.44, 0.36, 0.36, '#f6efe0', p(t, y + w * 0.24, o)); brick(b, 0.44, 0.14, 0.42, '#256a70', p(t, y + w * 0.24 + 0.22, o)); } }
      // 용마루 끝 장식
      for (const q2 of [0.06, 0.94]) { const t = A + L * q2, y = H + 2.75 + up(t); bar(b, 0.42, 0.9, 0.4, GD, p(t, y, -0.12), 0.14); k.ball(0.24, GD, ...p(t, y + 0.56, -0.12)); } });
    // 모서리의 아침 해
    const X = W - 0.5; k.put(new THREE.SphereGeometry(1.5, 32, 22), '#ff6a4a', X, H + 4.5, X, 0, 0, 0, 1, true); for (let i = 0; i < 3; i++) k.ball([0.75, 0.6, 0.5][i], '#ffffff', X + 1.1 - i * 0.9 + (i === 2 ? 0.1 : 0), H + 3.72 + (i === 1 ? 0.15 : 0), X + 0.5 + i * 0.7, [1.3, 0.72, 1]);
    // 앞면은 돌 월대와 돌난간
    front((p, b) => { for (let j = 0; j < 2; j++) { const n = 11, s = (L + j * 0.3) / n; for (let i = 0; i < n; i++) brick(b, s - 0.05, 0.56, 0.6 + j * 0.3, ['#ece7dc', '#ddd6c8', '#f5f1e8'][Math.floor(rnd() * 3)], p(A + (i + 0.5) * s, -0.5 - j * 0.62, 0.02 + j * 0.1)); } bar(b, L + 0.3, 0.16, 0.5, RED, p(mid, -0.14, 0.1), 0.04); for (let i = 0; i < 9; i++) { const t = A + (i + 0.5) * L / 9; disc(0.27, 0.16, GR, p(t, -0.5, 0.33), b, false, 22); disc(0.18, 0.2, '#fff6e6', p(t, -0.5, 0.33), b, false, 20); for (let j = 0; j < 3; j++) { const a = j * 2.094 + 0.5; disc(0.07, 0.24, [RED, BL, GD][j], p(t + Math.cos(a) * 0.08, -0.5 + Math.sin(a) * 0.08, 0.33), b, false, 12); } } });
  } else if (kind === 'bones') {
    const BN = '#fff3d9', BD = '#e6d3ab', RK = ['#b98a5e', '#a87a51', '#c99b6c', '#98694a'];
    both((p, b) => {
      // 바위 테두리
      for (let i = 0; i < 24; i++) { const t = A + (i + 0.5) * L / 24; k.put(new THREE.DodecahedronGeometry(0.62 + rnd() * 0.3, 0), RK[Math.floor(rnd() * 4)], ...p(t, H + 0.12 + rnd() * 0.16, -0.35 - rnd() * 0.25), rnd() * 3, rnd() * 3, 0); }
      // 등뼈와 갈비뼈
      const n = 9, a0 = A + L * 0.24, s = L * 0.7 / (n - 1), R = (i) => 1.5 + Math.sin((i + 0.6) / n * Math.PI) * 1.5; for (let i = 0; i < n; i++) { const t = a0 + i * s, r = R(i), y = H + 0.5 + r * 0.95; k.cyl(0.34, 0.34, s * 0.62, BN, ...p(t, y, -0.3), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 14); for (const q of [-1, 1]) k.cyl(0.42, 0.42, 0.14, BD, ...p(t + q * s * 0.31, y, -0.3), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 14); k.cyl(0.05, 0.2, 0.75, BN, ...p(t, y + 0.6, -0.3), 0, 0, 0, 8); tube([p(t, y, -0.1), p(t, y - r * 0.12, 0.72), p(t, y - r * 0.6, 1.02), p(t, H + 0.1, 0.5)], 0.15, BN); k.ball(0.19, BD, ...p(t, H + 0.08, 0.5)); }
      // 꼬리뼈
      for (let i = 0; i < 4; i++) k.cyl(0.24 - i * 0.045, 0.28 - i * 0.045, 0.34, BN, ...p(a0 + (n - 1) * s + 0.55 + i * 0.44, H + 1.72 - i * 0.24, -0.3), b ? 0 : Math.PI / 2, 0, b ? Math.PI / 2 : 0, 12);
      for (let i = 0; i < 7; i++) { const t = A + L * (0.1 + i * 0.14); for (let j = 0; j < 5; j++) { const a = -0.9 + j * 0.45; k.put(new THREE.SphereGeometry(0.5, 10, 7), j % 2 ? '#6fb85e' : '#4f9a50', ...p(t + Math.sin(a) * 0.45, H + 0.55 + Math.cos(a) * 0.3, -0.95), b ? 0 : a, 0, b ? -a : 0, [b ? 0.24 : 0.2, 1.25, b ? 0.2 : 0.24]); } } });
    // 모서리의 공룡 머리뼈: 방 안쪽(대각선)을 본다
    const X = W - 0.1, Y = H + 1.9, c = Math.SQRT1_2, P = (f, u, v) => [X + f * c + v * c, Y + u, X + f * c - v * c], ry = Math.PI / 4;
    k.put(new THREE.SphereGeometry(1, 26, 18), BN, ...P(0.2, 0.5, 0), 0, ry, 0, [1.55, 1.3, 1.5]); k.box(2.1, 0.95, 2.5, BN, ...P(1.7, 0.1, 0), 0.4, 0.1, ry, 0); k.box(1.75, 0.5, 2.3, BD, ...P(1.45, -1.05, 0), 0.22, 0.22, ry, 0);
    for (const q of [-1, 1]) { k.put(new THREE.SphereGeometry(0.46, 20, 14), '#4a3626', ...P(1.02, 0.78, q * 0.92), 0, ry, 0, [1, 1.05, 1]); k.ball(0.15, '#ffe27a', ...P(1.44, 0.84, q * 0.96), 1, true); k.ball(0.17, '#6b4f38', ...P(2.78, 0.42, q * 0.4)); k.put(new THREE.ConeGeometry(0.3, 1.5, 14), BD, ...P(0.3, 1.95, q * 1.05), 0.25, ry, q * -0.35);
      for (let i = 0; i < 4; i++) { k.put(new THREE.ConeGeometry(0.15, 0.48, 9), '#ffffff', ...P(1.2 + i * 0.5, -0.5, q * 0.98), Math.PI, 0, 0); } } for (const v of [-0.6, -0.2, 0.2, 0.6]) k.put(new THREE.ConeGeometry(0.15, 0.48, 9), '#ffffff', ...P(2.84, -0.48, v), Math.PI, 0, 0);
    // 앞면은 땅속: 지층과 화석
    front((p, b) => { [['#8fc86a', -0.16, 0.3, 0.66], ['#c99b6c', -0.56, 0.52, 0.5], ['#b07f55', -1.06, 0.5, 0.42], ['#8f6244', -1.54, 0.46, 0.34]].forEach(([q, y, h, d]) => bar(b, L + 0.3, h, d, q, p(mid, y, 0.02), 0.08)); for (let i = 0; i < 20; i++) k.put(new THREE.DodecahedronGeometry(0.16 + rnd() * 0.16, 0), RK[i % 4], ...p(A + rnd() * L, -0.7 - rnd() * 0.9, 0.22), rnd() * 3, 0, 0);
      for (let i = 0; i < 4; i++) { const t = A + L * (0.14 + i * 0.24); if (i % 2) { for (let j = 0; j < 20; j++) { const a = j * 0.52, r = 0.08 + j * 0.022; k.ball(0.07 + j * 0.005, j % 2 ? BN : BD, ...p(t + Math.cos(a) * r, -0.95 + Math.sin(a) * r, 0.32)); } } else { bar(b, 1.1, 0.2, 0.2, BN, p(t, -0.95, 0.32), 0.09); for (const u of [-1, 1]) for (const v of [-1, 1]) k.ball(0.19, BN, ...p(t + u * 0.58, -0.95 + v * 0.14, 0.32)); } } });
  } else if (kind === 'schoolh') {
    const B = ['#c96a4f', '#bb5c44', '#d57d60', '#c26349'], CR = '#fff4dc', PC = ['#ff5d5d', '#ff9a3d', '#ffd23f', '#5dbb63', '#3fb0e0', '#5a6ff0', '#a86fe0', '#ff86b0'];
    both((p, b) => { const n = 20, s = L / n; bar(b, L + 0.4, 0.22, 0.86, CR, p(mid, H + 0.1), 0.05); for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) brick(b, s - 0.05, 0.36, 0.6, B[Math.floor(rnd() * 4)], p(A + (i + 0.5 + (j % 2 ? 0.25 : -0.05)) * s, H + 0.42 + j * 0.4)); bar(b, L + 0.5, 0.26, 0.92, CR, p(mid, H + 2.78), 0.06);
      // 아치 창문
      for (let i = 0; i < 5; i++) { const t = A + L * (0.27 + i * 0.16); bar(b, 1.3, 1.3, 0.7, CR, p(t, H + 1.32), 0.05); disc(0.65, 0.7, CR, p(t, H + 1.86), b); bar(b, 1.02, 1.12, 0.76, '#ffe08a', p(t, H + 1.32), 0.04); disc(0.51, 0.76, '#ffe08a', p(t, H + 1.84), b, true); brick(b, 0.08, 1.6, 0.8, CR, p(t, H + 1.5)); brick(b, 1, 0.08, 0.8, CR, p(t, H + 1.6)); }
      // 지붕 위 만국기
      const y = H + 4; for (const u of [0.3, 0.64, 0.98]) k.cyl(0.05, 0.05, 1.3, '#f3efe6', ...p(A + L * u, H + 3.5), 0, 0, 0, 8); for (let g = 0; g < 2; g++) for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, t = A + L * (0.3 + 0.34 * (g + u)), d = Math.sin(u * Math.PI) * 0.42; k.put(new THREE.ConeGeometry(0.24, 0.5, 3), PC[(i + g * 3) % 8], ...p(t, y - 0.24 - d), b ? 0 : 0, b ? 0 : Math.PI / 2, Math.PI, [1, 1, 0.16]); brick(b, L * 0.34 / 9 + 0.02, 0.03, 0.03, '#ffffff', p(t, y - d)); } });
    // 모서리의 종탑과 시계
    const X = W + 0.1, r4 = Math.PI / 4; k.box(2.9, 3.5, 2.9, '#c96a4f', X, H + 1.8, X, 0.08, 0, r4, 0); for (const y of [0.3, 3.5]) k.box(3.2, 0.3, 3.2, CR, X, H + y, X, 0.07, 0, r4, 0);
    const f = (r, d, q, o, y, g) => k.cyl(r, r, d, q, X + o, H + y, X + o, Math.PI / 2, 0, -r4, 32, g); f(1.16, 0.2, CR, 1.05, 1.95, false); f(0.98, 0.22, '#fffdf4', 1.07, 1.95, true);
    const on = (u, v, o) => [X + o + u * Math.SQRT1_2, H + 1.95 + v, X + o - u * Math.SQRT1_2]; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; k.ball(i % 3 ? 0.05 : 0.09, '#3b3550', ...on(Math.sin(a) * 0.8, Math.cos(a) * 0.8, 1.16)); } k.box(0.12, 0.52, 0.06, '#3b3550', ...on(-0.17, 0.17, 1.17), 0.03, 0, r4, 0.8); k.box(0.1, 0.72, 0.06, '#e0464f', ...on(0.26, 0.2, 1.19), 0.03, 0, r4, -0.92); k.ball(0.1, '#e0464f', ...on(0, 0, 1.2));
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.cyl(0.13, 0.13, 1.6, CR, X + (x + z) * 0.78, H + 4.4, X + (z - x) * 0.78, 0, 0, 0, 10); k.cyl(0.2, 0.62, 0.8, '#f2b632', X, H + 4.45, X, 0, 0, 0, 22); k.cyl(0.68, 0.68, 0.1, '#d99a1e', X, H + 4.04, X, 0, 0, 0, 22); k.ball(0.17, '#d99a1e', X, H + 3.9, X); k.put(new THREE.ConeGeometry(2.35, 1.7, 4), '#3f78b5', X, H + 6, X, 0, 0, 0); k.ball(0.2, '#ffd23f', X, H + 6.95, X);
    // 앞면은 색연필 울타리
    front((p, b) => { bar(b, L + 0.3, 0.3, 0.5, '#8a5434', p(mid, -0.2, 0), 0.06); const n = 22, s = L / n; for (let i = 0; i < n; i++) { const t = A + (i + 0.5) * s, q = PC[(i + (b ? 0 : 3)) % 8]; k.cyl(s * 0.46, s * 0.46, 1.15, q, ...p(t, -0.72, 0.14), 0, 0, 0, 6); k.cyl(s * 0.46, s * 0.17, 0.42, '#f0cf9c', ...p(t, -1.5, 0.14), 0, 0, 0, 6); k.cyl(s * 0.17, 0.02, 0.2, q, ...p(t, -1.81, 0.14), 0, 0, 0, 6); } bar(b, L + 0.3, 0.2, 0.2, CR, p(mid, -0.72, 0.52), 0.05); });
  }
}
