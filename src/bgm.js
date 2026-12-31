// 도어리 BGM — 저작권 걱정 없는 직접 만든 배경음악(브라우저에서 바로 합성)
export const BGMS = {
  off: { name: '끄기' },
  lofi: { name: '느긋한 로파이', bpm: 78 },
  citypop: { name: '시티팝 드라이브', bpm: 104 },
  chip: { name: '8비트 오락실', bpm: 132 },
  piano: { name: '새벽 피아노', bpm: 66 },
  rain: { name: '창밖에 비', bpm: 60 },
  dream: { name: '꿈속 오르골', bpm: 88 },
  jazz: { name: '심야 재즈바', bpm: 92, shop: 'bgm:jazz' },
  summer: { name: '여름 바다', bpm: 112, shop: 'bgm:summer' },
  waltz: { name: '회전목마 왈츠', bpm: 150, shop: 'bgm:waltz' },
  arcade: { name: '오락실 보스전', bpm: 156, shop: 'bgm:arcade' },
  lullaby: { name: '별빛 자장가', bpm: 58, shop: 'bgm:lullaby' },
};
const PROG = { // 코드 진행(미디 번호)
  lofi: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]],
  citypop: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [67, 71, 74, 77]],
  chip: [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],
  piano: [[60, 64, 67, 72], [57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67]],
  rain: [[57, 60, 64], [53, 57, 60], [60, 64, 67], [55, 59, 62]],
  dream: [[64, 67, 71, 76], [60, 64, 67, 72], [62, 65, 69, 74], [59, 62, 67, 71]],
  jazz: [[62, 65, 69, 72], [67, 71, 74, 77], [60, 64, 67, 71], [57, 61, 64, 67]],
  summer: [[65, 69, 72], [67, 71, 74], [64, 67, 71], [69, 72, 76]],
  waltz: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]],
  arcade: [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59]],
  lullaby: [[60, 64, 67, 72], [65, 69, 72, 77], [60, 64, 67, 72], [67, 71, 74, 79]],
};
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
let vol = (() => { try { const v = parseFloat(localStorage.getItem('doory.vol')); return isNaN(v) ? 0.5 : Math.min(1, Math.max(0, v)); } catch (e) { return 0.5; } })();
let ctx = null, master = null, timer = null, cur = 'off', step = 0, nextT = 0, noiseBuf = null, rainSrc = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.7 * vol; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}
function tone(m, t, dur, type = 'sine', vol = 0.12, attack = 0.01) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = hz(m);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, vol, freq = 6000, type = 'highpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
}
function kick(t, vol = 0.5) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3); }

// 8분음표 한 칸씩 예약
function schedule(style, s, t) {
  const b = BGMS[style], beat = 60 / b.bpm, e = beat / 2, bar = Math.floor(s / 8) % 4, pos = s % 8, ch = PROG[style][bar];
  if (style === 'lofi') {
    if (pos === 0) ch.forEach((m, i) => tone(m, t + i * 0.02, beat * 3.6, 'triangle', 0.05, 0.05));
    if (pos === 0 || pos === 5) kick(t, 0.35); if (pos === 2 || pos === 6) noise(t, 0.12, 0.08, 1800, 'bandpass');
    noise(t, e, 0.012, 3000); if (pos === 3 || pos === 7) tone(ch[(s >> 1) % ch.length] + 12, t, e * 1.8, 'sine', 0.05);
    if (pos === 0) tone(ch[0] - 24, t, beat * 1.8, 'sine', 0.14);
  } else if (style === 'citypop') {
    if (pos % 2 === 1) ch.forEach((m) => tone(m, t, e * 0.9, 'square', 0.018));
    tone(ch[0] - 24 + (pos % 4 === 3 ? 7 : 0), t, e * 0.9, 'sawtooth', 0.05, 0.005);
    if (pos % 4 === 0) kick(t, 0.4); if (pos % 4 === 2) noise(t, 0.15, 0.1, 2000, 'bandpass'); noise(t, 0.04, 0.03, 8000);
    const mel = [76, 79, 81, 79, 77, 76, 74, 76]; if ((s >> 3) % 2 === 1) tone(mel[pos] + (bar === 3 ? 2 : 0), t, e * 0.9, 'triangle', 0.06);
  } else if (style === 'chip') {
    tone(ch[pos % ch.length] + 12, t, e * 0.8, 'square', 0.04, 0.002);
    if (pos % 2 === 0) tone(ch[0] - 12, t, e * 0.9, 'triangle', 0.1, 0.002);
    if (pos % 4 === 0) noise(t, 0.05, 0.08, 1000, 'lowpass'); if (pos % 4 === 2) noise(t, 0.08, 0.06, 5000);
  } else if (style === 'piano') {
    const arp = [0, 1, 2, 3, 2, 1, 2, 3]; tone(ch[arp[pos]] + (pos > 3 ? 12 : 0), t, beat * 2.5, 'triangle', 0.07, 0.005);
    if (pos === 0) tone(ch[0] - 12, t, beat * 4, 'sine', 0.08, 0.01);
  } else if (style === 'rain') {
    if (pos === 0) ch.forEach((m) => tone(m, t, beat * 4.2, 'sine', 0.035, 0.6));
    if (pos === 4 && (s >> 3) % 2 === 0) tone(ch[2] + 12, t, beat * 2, 'sine', 0.03, 0.05);
  } else if (style === 'jazz') {
    if (pos === 0 || pos === 5) ch.forEach((m) => tone(m, t, e * 1.6, 'triangle', 0.03, 0.01));
    const walk = [0, 2, 4, 5]; if (pos % 2 === 0) tone(ch[0] - 24 + walk[(pos >> 1) % 4], t, e * 1.8, 'sine', 0.13, 0.005);
    noise(t + (pos % 2 ? e * 0.33 : 0), 0.05, 0.03, 7000); if (pos === 2 || pos === 6) noise(t, 0.2, 0.025, 3000, 'bandpass');
    const lick = [74, 77, 76, 74, 72, 71, 69, 72]; if ((s >> 3) % 2 === 1 && pos % 2 === 0) tone(lick[pos] - (bar === 1 ? 2 : 0), t, e * 1.6, 'sine', 0.05, 0.02);
  } else if (style === 'summer') {
    if (pos % 2 === 1) ch.forEach((m) => tone(m + 12, t, e * 0.5, 'square', 0.012, 0.002));
    tone(ch[0] - 24 + (pos === 3 || pos === 7 ? 7 : 0), t, e * 0.8, 'triangle', 0.11, 0.003);
    if (pos === 0 || pos === 3 || pos === 6) kick(t, 0.35); if (pos === 4) noise(t, 0.12, 0.08, 2500, 'bandpass'); noise(t, 0.03, 0.025, 9000);
    const mel = [72, 74, 76, 79, 76, 74, 72, 69]; if ((s >> 3) % 2 === 0) tone(mel[pos] + (bar === 2 ? -1 : 0), t, e * 0.9, 'sine', 0.055);
  } else if (style === 'waltz') {
    const p3 = s % 6; if (p3 === 0) tone(ch[0] - 12, t, e * 1.8, 'triangle', 0.12); if (p3 === 2 || p3 === 4) ch.forEach((m) => tone(m, t, e * 1.2, 'sine', 0.035));
    const mel = [79, 77, 76, 77, 79, 84]; tone(mel[p3] + (bar === 1 ? -2 : 0), t, e * 1.1, 'sine', 0.04, 0.003); tone(mel[p3] + 12, t, e * 0.5, 'sine', 0.01, 0.003);
  } else if (style === 'arcade') {
    tone(ch[(pos * 2) % ch.length] + 12, t, e * 0.6, 'square', 0.035, 0.002); tone(ch[0] - 12 + (pos % 2 ? 12 : 0), t, e * 0.8, 'sawtooth', 0.05, 0.002);
    if (pos % 2 === 0) kick(t, 0.4); if (pos % 4 === 2) noise(t, 0.08, 0.1, 4000); if ((s >> 3) % 2 === 1) tone([69, 72, 76, 74, 72, 71, 72, 76][pos] + 12, t, e * 0.7, 'square', 0.02, 0.002);
  } else if (style === 'lullaby') {
    if (pos === 0) ch.forEach((m) => tone(m - 12, t, beat * 4, 'sine', 0.025, 0.5));
    const mel = [72, 0, 76, 0, 79, 0, 76, 74]; if (mel[pos]) tone(mel[pos] + (bar === 1 ? 5 : bar === 3 ? 7 : 0), t, beat * 1.6, 'sine', 0.05, 0.01);
    if (pos === 4) tone(ch[3] + 12, t, beat, 'sine', 0.012, 0.003);
  } else if (style === 'dream') {
    if (pos === 0) ch.forEach((m) => tone(m - 12, t, beat * 4, 'sine', 0.03, 0.4));
    const seq = [0, 2, 1, 3, 2, 0, 3, 1]; tone(ch[seq[pos]] + 12, t, beat * 1.5, 'sine', 0.05, 0.003); tone(ch[seq[pos]] + 24, t, beat * 0.6, 'sine', 0.015, 0.003);
  }
}
function startRain() { if (rainSrc) return; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 1400; g.gain.value = 0.09; s.connect(f); f.connect(g); g.connect(master); s.start(); rainSrc = s; }
function stopRain() { if (rainSrc) { try { rainSrc.stop(); } catch (e) {} rainSrc = null; } }

export function play(style) {
  stop();
  if (!style || style === 'off' || !BGMS[style]) return false;
  if (!ensure()) return false;
  cur = style; step = 0; nextT = ctx.currentTime + 0.08;
  if (style === 'rain') startRain();
  timer = setInterval(() => { const e = 30 / BGMS[cur].bpm; while (nextT < ctx.currentTime + 0.3) { schedule(cur, step, nextT); step++; nextT += e; } }, 60);
  return true;
}
export function stop() { if (timer) clearInterval(timer); timer = null; stopRain(); cur = 'off'; }
export const playing = () => cur;
export const getVolume = () => vol;
export function setVolume(v) { vol = Math.min(1, Math.max(0, v)); try { localStorage.setItem('doory.vol', String(vol)); } catch (e) {} if (master) master.gain.setTargetAtTime(0.7 * vol, ctx.currentTime, 0.05); }
// Day 471: 악기 한 음 — 피아노(배음 셋), 기타(줄 튕기기), 드럼
const GT = [[48, 52, 55, 60, 64], [43, 47, 50, 55, 59, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60, 65], [50, 57, 62, 65], [40, 47, 52, 55, 59, 64], [50, 57, 62, 66], [40, 47, 52, 56, 59, 64]], PL = new Map();
function pluck(m, t, v) { let b = PL.get(m); if (!b) { const R = ctx.sampleRate, N = Math.round(R / hz(m)), n = Math.floor(R * 1.9), d = new Float32Array(n); for (let i = 0; i < N; i++) d[i] = Math.random() * 2 - 1; for (let i = N; i < n; i++) d[i] = (d[i - N] + d[i - N + 1]) * 0.498; b = ctx.createBuffer(1, n, R); b.getChannelData(0).set(d); PL.set(m, b); } const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; f.type = 'lowpass'; f.frequency.value = 3600; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.85); s.connect(f); f.connect(g); g.connect(master); s.start(t); }
function tom(t, a, b, v) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + 0.22); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.36); }
export function note(k, n) { if (!ensure()) return; const t = ctx.currentTime + 0.005; if (k === 'piano') { const m = 60 + n; tone(m, t, 1.5, 'triangle', 0.32, 0.004); tone(m + 12, t, 0.8, 'sine', 0.09, 0.004); tone(m + 19, t, 0.4, 'sine', 0.035, 0.004); noise(t, 0.02, 0.03, 2500); } else if (k === 'guitar') (GT[n] || GT[0]).forEach((m, i) => pluck(m, t + i * 0.022, 0.3)); else if (n === 0) kick(t, 0.9); else if (n === 1) { noise(t, 0.16, 0.3, 1500); tone(55, t, 0.1, 'triangle', 0.25, 0.002); } else if (n === 2) noise(t, 0.05, 0.16, 8000); else if (n === 3) noise(t, 0.4, 0.13, 7000); else if (n === 4) tom(t, 210, 120, 0.6); else if (n === 5) tom(t, 130, 70, 0.7); else if (n === 6) { noise(t, 1.1, 0.2, 5000); kick(t, 0.5); } else { for (const q of [0, 0.012, 0.026]) noise(t + q, 0.07, 0.2, 1700, 'bandpass'); } }
export function jingle(kind) { if (!ensure()) return; const t = ctx.currentTime + 0.02;
  if (kind === 'piano') { const ph = [[60, 67, 72], [64, 71, 76], [62, 69, 74], [65, 72, 77]][Math.floor(Math.random() * 4)]; ph.forEach((m, i) => { tone(m, t + i * 0.16, 0.9, 'triangle', 0.16, 0.005); tone(m + 12, t + i * 0.16, 0.5, 'sine', 0.04, 0.005); }); }
  else if (kind === 'guitar') { [52, 57, 62, 67, 71, 76].forEach((m, i) => tone(m, t + i * 0.035, 1.2, 'sawtooth', 0.035, 0.003)); }
  else if (kind === 'bells') { [76, 76, 76, 0, 76, 76, 76, 0, 76, 79, 72, 74, 76].forEach((m, i) => { if (m) { tone(m, t + i * 0.13, 0.5, 'triangle', 0.09, 0.004); tone(m + 24, t + i * 0.13, 0.25, 'sine', 0.03, 0.002); } }); }
  else if (kind === 'gong') { [[43, 5.5, 0.3], [43.09, 5.5, 0.22], [55.2, 4.2, 0.13], [62.6, 3, 0.08], [67.3, 2.2, 0.06], [72.8, 1.4, 0.04], [79.5, 0.7, 0.03]].forEach(([m, d, v]) => tone(m, t, d, 'sine', v, 0.004)); noise(t, 0.05, 0.14, 500, 'bandpass'); }
  else if (kind === 'waltz') { const mel = [72, 76, 79, 84, 0, 79, 77, 81, 84, 81, 0, 0, 74, 77, 81, 83, 0, 79, 76, 79, 76, 72, 0, 0, 69, 72, 76, 81, 0, 76, 74, 77, 81, 77, 0, 0, 71, 74, 79, 77, 76, 74, 72, 76, 79, 84, 0, 0], bass = [48, 53, 55, 48, 45, 50, 43, 48], ch = [[64, 67], [65, 69], [62, 65], [64, 67], [60, 64], [62, 65], [59, 65], [64, 67]]; mel.forEach((m, i) => { const q = t + i * 0.28; if (m) { tone(m + 12, q, 0.5, 'triangle', 0.055, 0.003); tone(m + 24, q, 0.25, 'sine', 0.018, 0.002); } if (i % 6 === 0) tone(bass[i / 6], q, 0.6, 'sine', 0.1, 0.008); if (i % 6 === 2 || i % 6 === 4) for (const c of ch[Math.floor(i / 6)]) tone(c, q, 0.22, 'triangle', 0.028, 0.004); }); }
  else if (kind === 'coin') { [83, 88].forEach((m, i) => tone(m, t + i * 0.09, i ? 0.5 : 0.12, 'triangle', 0.09, 0.003)); }
  else if (kind === 'pop') { noise(t, 0.09, 0.3, 1400, 'bandpass'); tone(64, t, 0.08, 'sine', 0.16, 0.002); }
  else if (kind === 'wipe') noise(t, 0.22, 0.12, 2600, 'bandpass');
  else if (kind === 'crunch') { for (const k of [0, 0.06, 0.13]) noise(t + k, 0.05, 0.2, 1800 + k * 6000, 'bandpass'); }
  else if (kind === 'quack') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sawtooth'; for (const k of [0, 0.17]) { o.frequency.setValueAtTime(520, t + k); o.frequency.linearRampToValueAtTime(330, t + k + 0.12); g.gain.setValueAtTime(0.0001, t + k); g.gain.linearRampToValueAtTime(0.05, t + k + 0.015); g.gain.linearRampToValueAtTime(0.0001, t + k + 0.14); } o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5); }
  else if (kind === 'baa') { const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 1.4; for (let i = 0; i < 22; i++) o.frequency.setValueAtTime((i % 2 ? 300 : 262) - i * 2, t + i * 0.024); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.09, t + 0.05); g.gain.linearRampToValueAtTime(0.0001, t + 0.53); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.56); }
  else if (kind === 'boing') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; for (let i = 0; i < 12; i++) o.frequency.setValueAtTime((i % 2 ? 420 : 250) + i * 18, t + i * 0.035); g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5); }
  else if (kind === 'click') tone(84, t, 0.06, 'square', 0.04, 0.002);
  else if (kind === 'crackle') { for (let i = 0; i < 14; i++) { const st = t + Math.random() * 0.9; const n = ctx.createBufferSource(); const len = Math.floor(ctx.sampleRate * 0.03); const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0); for (let j = 0; j < len; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 3); n.buffer = buf; const g = ctx.createGain(); g.gain.value = 0.05 + Math.random() * 0.08; n.connect(g); g.connect(master || ctx.destination); n.start(st); } }
  else if (kind === 'meow') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(700, t); o.frequency.linearRampToValueAtTime(1100, t + 0.12); o.frequency.linearRampToValueAtTime(600, t + 0.4); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.08, t + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.45); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5); }
}
// 영상에 넣을 소리: 스피커가 꺼져 있던 사람은 녹음에만 들어가요
export function tap(loud) { if (!ensure()) return null; const d = ctx.createMediaStreamDestination(), g = ctx.createGain(); g.gain.value = Math.min(4, 0.9 / Math.max(0.15, vol)); master.connect(g); g.connect(d); const v0 = master.gain.value; if (!vol) master.gain.value = 0.35; if (!loud) master.disconnect(ctx.destination); return { stream: d.stream, off: () => { try { master.disconnect(g); } catch (e) { /* 이미 끊김 */ } master.gain.value = v0; if (!loud) master.connect(ctx.destination); } }; }
export function doorSound() { if (!ensure()) return; const t = ctx.currentTime + 0.02;
  // 똑똑 두 번 + 문 열리는 끼익
  for (const k of [0, 0.16]) { noise(t + k, 0.07, 0.25, 900, 'bandpass'); tone(48, t + k, 0.09, 'sine', 0.18, 0.003); }
  const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t + 0.45); o.frequency.linearRampToValueAtTime(380, t + 0.75); o.frequency.linearRampToValueAtTime(260, t + 1.0); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 6;
  g.gain.setValueAtTime(0.0001, t + 0.45); g.gain.exponentialRampToValueAtTime(0.05, t + 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.05); o.connect(f); f.connect(g); g.connect(master); o.start(t + 0.45); o.stop(t + 1.1);
  [72, 76, 79].forEach((m, i) => tone(m, t + 1.0 + i * 0.09, 0.5, 'triangle', 0.06, 0.005));
}

// Day 497: 방 소리가 같은 판을 써요
export const bus = () => (ensure() ? { ctx, master } : null);
// Day 552: 지금 소리가 나는 상태인지 / 누른 순간 소리 켜기
export const loud = () => !!ctx && ctx.state === 'running' && vol > 0.05;
export function unlock() { if (!ensure()) return; if (vol < 0.3) setVolume(0.5); }
