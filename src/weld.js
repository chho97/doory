// Day 610: 둥근 상자의 겹친 꼭짓점을 합쳐요. 이음 순서는 단계가 같으면 늘 같아서 표를 한 번만 만들어요
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const MAP = {};
function mapOf(s) { if (MAP[s]) return MAP[s]; const g = new RoundedBoxGeometry(1, 1.3, 1.7, s, 0.2), P = g.attributes.position, N = g.attributes.normal, seen = new Map(), first = [], ix = []; for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i), N.getX(i), N.getY(i), N.getZ(i)].map((v) => Math.round(v * 5000)).join(); let j = seen.get(k); if (j === undefined) { j = first.length; seen.set(k, j); first.push(i); } ix.push(j); } g.dispose(); return (MAP[s] = { first, ix: new Uint32Array(ix) }); }
export function rbox(w, h, d, s, r) { const g = new RoundedBoxGeometry(w, h, d, s, r), M = mapOf(s), n = M.first.length, out = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) { const a = g.attributes[k].array, b = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const f = M.first[i] * 3; b[i * 3] = a[f]; b[i * 3 + 1] = a[f + 1]; b[i * 3 + 2] = a[f + 2]; } out.setAttribute(k, new THREE.BufferAttribute(b, 3)); } out.setIndex(new THREE.BufferAttribute(M.ix.slice(), 1)); g.dispose(); return out; }
export const weld = (g) => { g.deleteAttribute('uv'); g.clearGroups(); return g.index ? g : mergeVertices(g, 1e-4); };
// 표식이 없는 도형은 번호만 매겨 함께 묶을 수 있게
export const number = (g) => { if (!g.index) { const m = g.attributes.position.count, ix = new Uint32Array(m); for (let i = 0; i < m; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); } g.clearGroups(); return g; };
