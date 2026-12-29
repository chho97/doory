// Day 492: 화면 느낌 — 방 전체를 도트 게임, 만화책, 크레용 그림처럼 다시 그려요. 사진과 영상에도 그대로 남아요
import * as THREE from 'three';
export const LOOKS = { '': '기본', pixel: '도트 게임', comic: '만화책', crayon: '크레용 그림', water: '수채화', pencil: '연필 스케치', film: '필름 사진', mono: '흑백 영화', tv: '옛날 TV', neon: '네온 밤', game: '휴대용 게임기', pastel: '파스텔', plan: '설계도' };
const NO = Object.keys(LOOKS); export const toneOf = (w) => (w && typeof w.tn === 'string' && Object.hasOwn(LOOKS, w.tn) ? w.tn : '');
const FS = `
uniform sampler2D tC, tD; uniform vec2 res, nf; uniform float u; varying vec2 vUv;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }
vec4 D(vec2 uv){ vec4 c = texture2D(tC, uv); if (c.a < .004) return vec4(0.); vec3 r = c.rgb / c.a;
#ifdef TONE_MAPPING
r = toneMapping(r);
#endif
return vec4(linearToOutputTexel(vec4(r, 1.)).rgb, c.a); }
float L(vec2 uv){ vec4 c = texture2D(tC, uv); return sqrt(clamp(lum(c.rgb), 0., 1.)); }
float Z(vec2 uv){ float d = texture2D(tD, uv).r; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
float edge(vec2 uv, float w){ vec2 e = w / res; float a = L(uv + vec2(-e.x, e.y)), b = L(uv + vec2(0., e.y)), c = L(uv + e), d = L(uv - vec2(e.x, 0.)), f = L(uv + vec2(e.x, 0.)), g = L(uv - e), i = L(uv - vec2(0., e.y)), j = L(uv + vec2(e.x, -e.y));
  float x = c + 2. * f + j - a - 2. * d - g, y = a + 2. * b + c - g - 2. * i - j, z = Z(uv), k = abs(Z(uv + vec2(e.x, 0.)) + Z(uv - vec2(e.x, 0.)) + Z(uv + vec2(0., e.y)) + Z(uv - vec2(0., e.y)) - 4. * z);
  return max(smoothstep(.28, .95, length(vec2(x, y))), smoothstep(.12, .4, k)); }
vec3 sat(vec3 c, float s){ return clamp(mix(vec3(lum(c)), c, s), 0., 1.); }
float bay(vec2 p){ ivec2 i = ivec2(mod(p, 4.)); int k = i.x + i.y * 4; float m[16]; m[0]=0.;m[1]=8.;m[2]=2.;m[3]=10.;m[4]=12.;m[5]=4.;m[6]=14.;m[7]=6.;m[8]=3.;m[9]=11.;m[10]=1.;m[11]=9.;m[12]=15.;m[13]=7.;m[14]=13.;m[15]=5.; for (int q = 0; q < 16; q++) if (q == k) return (m[q] + .5) / 16. - .5; return 0.; }
vec4 cellC(vec2 p, float s){ vec2 q = (floor(p / s) + .5) * s; float o = s * .25; return (D((q + vec2(o, o)) / res) + D((q + vec2(-o, o)) / res) + D((q + vec2(o, -o)) / res) + D((q - o) / res)) * .25; }
void main(){ vec2 p = vUv * res, P = p / u; vec4 c = D(vUv); vec3 o = c.rgb; float a = c.a;
#if M == 1
  float s = floor(3. * u + .5); c = cellC(p, s); a = step(.45, c.a); o = sat(c.rgb / max(c.a, .01), 1.25); o = floor((o + bay(floor(p / s)) * .13) * 7. + .5) / 7.; float e = edge((floor(p / s) + .5) * s / res, s); o *= 1. - .34 * step(.6, e);
#elif M == 2
  o = sat(o, 1.45); float l = lum(o), q = (floor(l * 4.) + smoothstep(.35, .65, fract(l * 4.))) / 4.; o = clamp(o * mix(1., (q + .1) / (l + .1), .8) * 1.08, 0., 1.); vec2 r = mat2(.707, -.707, .707, .707) * P / 4.6; float d = length(fract(r) - .5); o *= 1. - .3 * smoothstep(.02, -.04, d - (.62 - l) * .72); o = mix(o, vec3(.07, .05, .1), edge(vUv, 1.25 * u) * .95);
#elif M == 3
  vec2 w = (vec2(n2(P / 13.), n2(P / 13. + 40.)) - .5) * 5. * u / res; c = D(vUv + w); a = c.a; o = sat(c.rgb, 1.3); float e = edge(vUv + w, 1.7 * u); vec2 r = mat2(.8, -.6, .6, .8) * P; float s = n2(r * vec2(.85, .1)) * .6 + h(floor(P * 1.1)) * .4; o = floor(o * 6. + .5) / 6.; o = mix(o, vec3(1., .985, .94), smoothstep(.42, .95, s) * .62); o = mix(o, o * .28 + vec3(.1, .05, .06), e * (.55 + .45 * s));
#elif M == 4
  vec2 w = (vec2(n2(P / 22.), n2(P / 22. + 9.)) - .5) * 7. * u / res; vec2 uv = vUv + w; float bv = 1e3; for (int k = 0; k < 4; k++) { vec2 g = vec2(k == 0 || k == 3 ? 1. : -1., k < 2 ? 1. : -1.); vec3 m = vec3(0.), v = vec3(0.); float al = 0.; for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec4 t = D(uv + g * vec2(float(i), float(j)) * 1.7 * u / res); m += t.rgb; v += t.rgb * t.rgb; al += t.a; } m /= 9.; v = abs(v / 9. - m * m); float q = v.r + v.g + v.b; if (q < bv) { bv = q; o = m; a = al / 9.; } } a = smoothstep(.2, .8, a); o = sat(o, 1.12); float b = n2(P / 34.) * .6 + n2(P / 9.) * .4; o = mix(o, vec3(1., .99, .965), .16 + b * .26); o *= 1. - edge(uv, 1.5 * u) * .2; o = sat(o * 1.05, 1.15); o *= .965 + .07 * h(floor(P * 1.4));
#elif M == 5
  float l = pow(lum(o), .85), k = 0.; vec2 q = P + n2(P / 7.) * 2.; k += (1. - smoothstep(.62, .78, l)) * smoothstep(.55, .1, abs(fract((q.x + q.y) / 5.) - .5) * 2.) * .5; k += (1. - smoothstep(.38, .52, l)) * smoothstep(.55, .1, abs(fract((q.x - q.y) / 5.) - .5) * 2.) * .5; k += (1. - smoothstep(.16, .3, l)) * .4; k = max(k, edge(vUv, 1.3 * u) * .95); k *= .72 + .4 * n2(P * .9); o = mix(vec3(.985, .975, .95), vec3(.17, .17, .2), clamp(k, 0., 1.)); o = mix(o, o * (c.rgb * .5 + .55), .3);
#elif M == 6
  o = pow(o, vec3(.92, 1., .96)); o = mix(o, o * o * (3. - 2. * o), .45) * vec3(1.03, .985, .9) + vec3(.055, .035, .045); o = sat(o, .88); o += (h(P * 1.7) - .5) * .085;
#elif M == 7
  float l = lum(o); l = mix(l, l * l * (3. - 2. * l), .8); o = vec3(l) * vec3(1.02, 1., .96) + (h(P * 1.7) - .5) * .11;
#elif M == 8
  vec2 e = vec2(1.9 * u / res.x, 0.); o = vec3(D(vUv + e).r, o.g, D(vUv - e).b); o = sat(o, 1.3); float y = sin(P.y * 2.1); o *= .9 + .16 * y; o *= .97 + .06 * sin(P.x * 2.1); o += (h(vec2(floor(P.y / 2.), 3.)) - .5) * .07; o = o * 1.08 + vec3(.015, .02, .035);
#elif M == 9
  vec3 b = c.rgb / max(max(c.r, max(c.g, c.b)), .12); b = sat(b, 2.2); float e = edge(vUv, 1.3 * u), g = edge(vUv, 4. * u); o = o * o * vec3(.34, .26, .6) + vec3(.035, .015, .09); o += b * (e * .95 + g * .3) + vec3(.35, .1, .5) * g * .18;
#elif M == 10
  float s = floor(2.6 * u + .5); c = cellC(p, s); a = step(.45, c.a); float l = lum(c.rgb / max(c.a, .01)); l = clamp((l - .12) * 1.25 + bay(floor(p / s)) * .24, 0., .999); l -= step(.6, edge((floor(p / s) + .5) * s / res, s)) * .3; o = l < .25 ? vec3(.06, .22, .13) : l < .5 ? vec3(.19, .38, .2) : l < .75 ? vec3(.54, .67, .2) : vec3(.78, .86, .42); vec2 g = fract(p / s); o *= 1. - .1 * step(.8, max(g.x, g.y));
#elif M == 11
  o = sat(o, .98); o = mix(o, vec3(1., .96, .98), .22); o = mix(o, 1. - (1. - o) * (1. - mix(vec3(.78, .84, 1.), vec3(1., .78, .88), vUv.y) * .3), .75); 
#elif M == 12
  float e = edge(vUv, 1.15 * u), l = lum(o); vec2 g = abs(fract(P / 20.) - .5); o = vec3(.09, .27, .58) + l * vec3(.06, .11, .16) + .05 * step(.47, max(g.x, g.y)); o = mix(o, vec3(.93, .97, 1.), e * .95);
#endif
  gl_FragColor = vec4(clamp(o, 0., 1.) * a, a); }`;
let big = 0, R = null, R0 = null, main = null, rt = null, cur = '', quad = null; const mats = {}, cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), sz = new THREE.Vector2(), qs = new THREE.Scene();
const mat = (k) => mats[k] || (mats[k] = new THREE.ShaderMaterial({ defines: { M: NO.indexOf(k) }, uniforms: { tC: { value: null }, tD: { value: null }, res: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, u: { value: 1 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: FS, depthTest: false, depthWrite: false, blending: THREE.NoBlending }));
// 방을 그릴 때만 끼어들어요. 동네, 그림 카드 같은 다른 장면은 그대로 둬요
export function initTone(renderer, scene) { R = renderer; main = scene; R0 = renderer.render.bind(renderer); quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad); renderer.render = (s, c) => { if (!cur || s !== main || R.getRenderTarget() || !c.isPerspectiveCamera) return R0(s, c); try { pass(s, c); } catch (e) { console.warn('tone', e); cur = ''; R.setRenderTarget(null); R0(s, c); } }; }
function pass(s, c) { R.getDrawingBufferSize(sz); if (!rt) { rt = new THREE.WebGLRenderTarget(sz.x, sz.y, { type: THREE.HalfFloatType, samples: 4 }); rt.depthTexture = new THREE.DepthTexture(sz.x, sz.y); } if (rt.width !== sz.x || rt.height !== sz.y) rt.setSize(sz.x, sz.y); R.setRenderTarget(rt); R0(s, c); R.setRenderTarget(null); const m = mat(cur), U = m.uniforms; U.tC.value = rt.texture; U.tD.value = rt.depthTexture; U.res.value.copy(sz); U.nf.value.set(c.near, c.far); U.u.value = big || Math.max(0.5, sz.y / 800); quad.material = m; const af = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R0(qs, cam2); R.shadowMap.autoUpdate = af; }
export const now = () => cur;
// 풍경(방 바깥)도 같은 느낌으로
export const CSSF = { pixel: 'contrast(1.12) saturate(1.3)', comic: 'saturate(1.5) contrast(1.15)', crayon: 'saturate(1.15) brightness(1.06) contrast(.92)', water: 'saturate(.8) brightness(1.1) contrast(.88)', pencil: 'grayscale(1) contrast(.75) brightness(1.3)', film: 'sepia(.28) contrast(.92) saturate(.9)', mono: 'grayscale(1) contrast(1.15)', tv: 'saturate(1.35) contrast(1.1)', neon: 'brightness(.3) saturate(1.7) hue-rotate(20deg)', game: 'grayscale(1) contrast(1.1) sepia(1) hue-rotate(38deg) saturate(2.2) brightness(.86)', pastel: 'saturate(.62) brightness(1.13) contrast(.86)', plan: 'grayscale(1) contrast(.7) brightness(.62) sepia(1) hue-rotate(178deg) saturate(3.4)' };
export function set(k) { cur = k || ''; }
export function show(k) { cur = k || ''; const b = document.body; if ((b.dataset.tn || '') === cur) return; if (cur) b.dataset.tn = cur; else delete b.dataset.tn; const bg = document.getElementById('hsBg'); if (!bg) return; let o = document.getElementById('tnOv'); if (!o) { o = document.createElement('div'); o.id = 'tnOv'; o.setAttribute('aria-hidden', 'true'); document.getElementById('stage').before(o); } for (const id of ['hsBg', 'hsMv']) { const e = document.getElementById(id); if (e) e.style.filter = CSSF[cur] || ''; } }
export const row = (w) => `<div class="hmWrap"><div class="tnR" role="group" aria-label="화면 느낌">${Object.entries(LOOKS).map(([k, n]) => `<button type="button" class="item tnI ${toneOf(w) === k ? 'sel' : ''}" data-tn="${k}" aria-pressed="${toneOf(w) === k}"><canvas width="220" height="180"></canvas>${n}</button>`).join('')}</div><p class="lvHow">놀러 온 이웃에게도, 사진과 영상에도 이 느낌 그대로 보여요</p></div>`;
// 고르는 칸의 그림은 지금 내 방을 진짜로 그려서 보여 줘요
export async function thumbs(el, snap, bg) { const L = [...el.querySelectorAll('.tnI')]; for (const b of L) { await new Promise((ok) => setTimeout(ok, 16)); if (!b.isConnected) return; const was = cur; let c; try { cur = b.dataset.tn; big = 0.9; c = snap(); } finally { cur = was; big = 0; } const g = b.querySelector('canvas').getContext('2d'); g.fillStyle = b.dataset.tn === 'neon' ? '#1a1033' : b.dataset.tn === 'game' ? '#9fae52' : b.dataset.tn === 'plan' ? '#1c4c94' : b.dataset.tn === 'pencil' ? '#efece4' : bg; g.fillRect(0, 0, 220, 180); g.drawImage(c, 0, 0, 220, 180); } }
