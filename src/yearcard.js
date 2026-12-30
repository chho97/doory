// Day 541: 올해 내 방 — 연말에 자랑할 한 장. 내 방 사진을 크게, 올해의 상 하나, 숫자는 0이 아닌 것만
export const W = 1080, H = 1350;
export function pick(st, r, cat) {
  const F = {}; let n = 0; for (const d of r.items || []) if (d && d.type[0] !== '_') { n++; F[d.type] = (F[d.type] || 0) + 1; }
  const top = Object.entries(F).sort((a, b) => b[1] - a[1])[0], tn = top && top[1] >= 4 && cat(top[0]);
  const L = [['손님', st.visits, '명', '문턱이 닳은 방'], ['받은 쪽지', st.notes, '장', '쪽지가 쌓인 방'], ['받은 하트', st.hearts || 0, '개', '하트가 모인 방'], ['남긴 인사', st.written, '번', '인사성 밝은 방'], ['찍은 사진', st.photos, '장', '사진이 빼곡한 방'], ['올린 이야기', st.posts, '개', '이야기가 많은 방'], ['출석', st.checkins, '일', '매일 불 켜진 방']];
  const need = [3, 3, 3, 3, 3, 3, 7], w = L.map((x, i) => [x[1] / need[i], x]).filter((x) => x[0] >= 1).sort((a, b) => b[0] - a[0])[0];
  const title = w ? w[1][3] : tn ? `${tn}${tn.length > 6 ? '' : ' '}사랑방` : n >= 14 ? '구경할 게 많은 방' : '이제 막 불 켠 방';
  const S = L.filter((x) => x[1] > (x[0] === '출석' ? 1 : 0)).sort((a, b) => b[1] - a[1]).slice(0, 2).map((x) => [x[0], x[1], x[2]]); if (n) S.push(['놓은 가구', n, '개']);
  return { title, stats: S.slice(0, 3), top: (st.top || [])[0] || null };
}
export const words = (y, r, k) => `${y}년 의 방은 올해의 도어리에서 가장 자주 온 손님 번 새해에도 놀러 오세요 ${r.name}${k.title}${k.stats.flat().join('')}${k.top ? k.top.name + k.top.n : ''}0123456789`;
export function draw({ y, r, k, room, doll, a, s }) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), F = (z) => { g.font = `400 ${z}px Jua, sans-serif`; };
  g.fillStyle = a; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(14,8,34,.38)'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.06)'; F(560); g.textAlign = 'center'; g.fillText(String(y), W / 2, 1290, W - 40);
  g.textAlign = 'left'; g.fillStyle = '#fff'; F(50); g.fillText(`${y}년, ${r.name}의 방은`, 70, 122, 940); let z = 116; F(z); while (g.measureText(k.title).width > 940 && z > 60) F(--z); g.fillStyle = '#ffd95e'; g.fillText(k.title, 66, 242);
  g.save(); g.shadowColor = 'rgba(0,0,0,.4)'; g.shadowBlur = 50; g.shadowOffsetY = 20; g.fillStyle = '#fff'; g.beginPath(); g.roundRect(60, 296, 960, 760, 52); g.fill(); g.restore();
  g.save(); g.beginPath(); g.roundRect(76, 312, 928, 728, 40); g.clip(); g.fillStyle = s || '#cfe3ff'; g.fillRect(76, 312, 928, 728); if (room) { const w = room.width, h = w * 728 / 928; g.drawImage(room, 0, (room.height - h) * 0.42, w, h, 76, 312, 928, 728); } g.restore();
  let x = 74; k.stats.forEach(([t, n, u]) => { g.fillStyle = 'rgba(255,255,255,.86)'; F(34); const w0 = g.measureText(t).width; g.fillText(t, x, 1126); g.fillStyle = '#fff'; F(98); const v = String(n), w1 = g.measureText(v).width; g.fillText(v, x - 3, 1222); F(40); g.fillText(u, x + w1 + 6, 1220); x += Math.max(w0, w1 + 6 + g.measureText(u).width) + 46; });
  F(33); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillText(k.top ? `가장 자주 온 손님 ${k.top.name} ${k.top.n}번` : '새해에도 놀러 오세요', 74, 1296, 600);
  if (doll) { const h = 540, w = doll.width * h / doll.height; g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 24; g.shadowOffsetY = 10; g.drawImage(doll, W - w + 28, H - h - 6, w, h); g.restore(); }
  g.textAlign = 'right'; g.font = '700 46px Fredoka, Jua, sans-serif'; g.fillStyle = '#fff'; g.fillText('doory', 1010, 112);
  return c; }
