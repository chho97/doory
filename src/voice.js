// Day 262: 가까이 있는 사람끼리 목소리 — 휴대폰끼리 바로 이어요(서버에 녹음되거나 지나가지 않음). 멀어지면 작아지고 끊겨요
export const NEAR = 3.2, FAR = 11, CUT = 13.5, MAXP = 7;
const ICE = { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }], bundlePolicy: 'max-bundle' };
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let H = null, mic = null, live = false, muted = false, ctx = null, ana = null, buf = null; const P = new Map(), off = new Set(), bad = new Map(); // off: 소리 끈 사람, bad: 못 이은 횟수
export const active = () => live, micOn = () => live && !!mic && !muted, supported = () => !!(window.RTCPeerConnection && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
const track = () => (mic ? mic.getAudioTracks()[0] : null);
export function vol(d) { if (d <= NEAR) return 1; if (d >= FAR) return 0; const k = 1 - (d - NEAR) / (FAR - NEAR); return k * k; }
export async function start(h) {
  if (live) return true; H = h; if (!supported()) return Promise.reject(new Error('no_support'));
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume().catch(() => {});
  mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
  try { ana = ctx.createAnalyser(); ana.fftSize = 512; buf = new Uint8Array(ana.fftSize); ctx.createMediaStreamSource(mic).connect(ana); } catch (e) { ana = null; }
  track().onended = () => { if (live) { stop(); h.ended && h.ended(); } }; live = true; muted = false; bad.clear(); return true; }
export function mute(v) { muted = v; if (track()) track().enabled = !v; }
export function stop() { live = false; for (const id of [...P.keys()]) close(id, true); if (mic) for (const t of mic.getTracks()) { t.onended = null; t.stop(); } mic = null; ana = null; }
export function hush(id, v) { v ? off.add(id) : off.delete(id); } export const hushed = (id) => off.has(id);
function close(id, tell) { const p = P.get(id); if (!p) return; P.delete(id); clearTimeout(p.tm); try { p.pc.close(); } catch (e) {} if (p.el) { p.el.srcObject = null; p.el.remove(); } if (p.src) try { p.src.disconnect(); p.gain.disconnect(); } catch (e) {} if (tell && H) H.send({ to: id, k: 'b' }); }
function make(id) {
  const pc = new RTCPeerConnection(ICE), p = { pc, st: 'new', gain: null, el: null, lv: 0 }; P.set(id, p);
  pc.ontrack = (e) => { const s = e.streams[0] || new MediaStream([e.track]); p.el = document.createElement('audio'); p.el.autoplay = true; p.el.playsInline = true; p.el.setAttribute('playsinline', ''); p.el.srcObject = s; p.el.volume = IOS ? 1 : 0; document.body.appendChild(p.el); if (IOS && ctx) { try { p.el.muted = true; p.src = ctx.createMediaStreamSource(s); p.gain = ctx.createGain(); p.gain.gain.value = 0; p.src.connect(p.gain).connect(ctx.destination); } catch (x) { p.el.muted = false; } } p.el.play().catch(() => {}); };
  pc.onconnectionstatechange = () => { const s = pc.connectionState; if (P.get(id) !== p) return; if (s === 'connected') { p.st = 'on'; clearTimeout(p.tm); bad.delete(id); } else if (s === 'failed') fail(id); else if (s === 'disconnected') { clearTimeout(p.tm); p.tm = setTimeout(() => fail(id), 6000); } };
  p.tm = setTimeout(() => { if (p.st !== 'on') fail(id); }, 14000); return p; }
function fail(id) { bad.set(id, { n: ((bad.get(id) || {}).n || 0) + 1, at: performance.now() }); close(id, true); }
const gathered = (pc) => new Promise((ok) => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 1500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
async function call(id) { const p = make(id), pc = p.pc; try { const tr = pc.addTransceiver('audio', { direction: 'sendrecv', streams: mic ? [mic] : [] }); await tr.sender.replaceTrack(track()); await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); if (P.get(id) === p) H.send({ to: id, k: 'o', s: pc.localDescription.sdp }); } catch (e) { fail(id); } }
export async function signal(m) { if (!live || !m || !m.id) return; const id = m.id, p = P.get(id); try {
  if (m.k === 'b') return close(id, false);
  if (m.k === 'o') { if (!H.allowed(id)) return; if (p) close(id, false); const q = make(id); await q.pc.setRemoteDescription({ type: 'offer', sdp: m.s }); const tr = q.pc.getTransceivers()[0]; tr.direction = 'sendrecv'; if (mic && tr.sender.setStreams) tr.sender.setStreams(mic); await tr.sender.replaceTrack(track()); await q.pc.setLocalDescription(await q.pc.createAnswer()); await gathered(q.pc); if (P.get(id) === q) H.send({ to: id, k: 'a', s: q.pc.localDescription.sdp }); return; }
  if (m.k === 'a' && p && p.pc.signalingState === 'have-local-offer') await p.pc.setRemoteDescription({ type: 'answer', sdp: m.s }); } catch (e) { fail(id); } }
// 0.2초마다: 가까운 사람은 잇고, 멀어지면 끊고, 거리에 맞게 소리 크기를 바꿔요. L = [[id, 거리, 목소리 켰는지]]
export function near(L, me) { if (!live) return; const D = new Map(L.map(([id, d, v]) => [id, [d, v]])), now = performance.now(); for (const id of [...P.keys()]) { const q = D.get(id); if (!q || !q[1] || q[0] > CUT) close(id, true); }
  const W = L.filter(([id, d, v]) => v && d < FAR && !P.has(id)).sort((a, b) => a[1] - b[1]); for (const [id] of W) { if (P.size >= MAXP) break; const b = bad.get(id); if (b && (b.n >= 4 || now - b.at < 4000 * b.n)) continue; if (me < id) call(id); }
  for (const [id, p] of P) { const d = D.get(id)[0], v = off.has(id) ? 0 : vol(d); if (p.gain) p.gain.gain.setTargetAtTime(v, ctx.currentTime, 0.12); else if (p.el) p.el.volume = v; let lv = 0; try { const r = p.pc.getReceivers()[0], s = r && r.getSynchronizationSources && r.getSynchronizationSources()[0]; lv = s && s.audioLevel ? s.audioLevel : 0; } catch (e) {} p.lv = Math.max(lv, p.lv * 0.6); } }
export const state = (id) => { const p = P.get(id), b = bad.get(id); return p ? (p.st === 'on' ? 'on' : 'try') : b && b.n >= 4 ? 'bad' : ''; }, level = (id) => { const p = P.get(id); return p && p.st === 'on' && !off.has(id) ? p.lv : 0; }, count = () => [...P.values()].filter((p) => p.st === 'on').length;
export function mine() { if (!ana || muted) return 0; ana.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += (v - 128) * (v - 128); return Math.min(1, Math.sqrt(s / buf.length) / 40); }
export const _P = P;
