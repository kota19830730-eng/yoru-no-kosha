// 本物の 道具の 3D（sozai/mono・作り方は tools/sozai/mono.js・もとは Poly Haven の CC0）を 読んで、へやに おく。
// 読めるまでは なにも 出さない（なくても 遊べる 飾り）。同じ 物は 1回の 描画で まとめて 出す。
import * as THREE from 'three';

const got = {}, BASE = new URL('../../sozai/mono/', import.meta.url), pic = (f, srgb) => new Promise((a, b) => new THREE.TextureLoader().load(new URL(f, BASE).href, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; a(t); }, undefined, b));
// つや（名前ごと）：[強さ, するどさ]
const GLOSS = { can: [0.28, 26], fire: [0.3, 50], micro: [0.3, 46], burner: [0.35, 50], chem: [0.4, 70], vase: [0.35, 60], apple: [0.25, 40], medic: [0.25, 40], lampd: [0.3, 46], boots: [0.3, 40], watering: [0.3, 26], uku: [0.25, 50], globe: [0.3, 50], horse: [0.3, 34], stapler: [0.3, 50], alarm: [0.35, 60], kettle: [0.35, 50], mega: [0.2, 40], cups: [0.45, 50], vase1: [0.3, 60], vase2: [0.22, 40], vase4: [0.3, 60], bvase: [0.4, 50], mug: [0.35, 70], tv: [0.25, 50], boombox: [0.3, 50], film: [0.25, 50], vmicro: [0.35, 60], wheel: [0.35, 50], bedf: [0.2, 30], odesk: [0.14, 24], lens: [0.5, 90], mclock: [0.3, 50], toolbox: [0.2, 34] };
export const load = name => got[name] ||= Promise.all([fetch(new URL(name + '.bin', BASE)).then(r => { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }), pic(name + 'c.webp', true), pic(name + 'n.webp')]).then(([b, map, normalMap]) => {
  const [n, m, x, y, z, size] = new Float32Array(b, 0, 6), pad = v => (v + 3) & ~3; let at = 24; const uv = new Float32Array(b, at, n * 2); at += n * 8; const q = new Uint16Array(b, at, n * 3); at += pad(n * 6); const nor = new Int8Array(b, at, n * 4); at += n * 4; const idx = new Uint16Array(b, at, m), p = new Float32Array(n * 3), lo = [x, y, z]; for (let i = 0; i < p.length; i++) p[i] = lo[i % 3] + q[i] / 65535 * size;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nor, 4), 3, 0, true)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const [k, s] = GLOSS[name] || [0.06, 12]; return { g, mat: new THREE.MeshPhongMaterial({ map, normalMap, specular: new THREE.Color(k, k, k).multiplyScalar(0.5), shininess: s }) };
}).catch(() => { delete got[name]; return null; });
// list＝[{ k 名前, at [x, y, z], yaw, s 大きさ（sv＝[よこ, たて, おく] べつべつ）, tilt [x, z] }]。ready＝おわった ときに よぶ
export function place(root, list, ready) {
  const by = {}; let gone = false; for (const o of list || []) (by[o.k] ||= []).push(o); const made = [];
  for (const [k, L] of Object.entries(by)) load(k).then(r => { if (!r || gone) return; const m = new THREE.InstancedMesh(r.g, r.mat, L.length), d = new THREE.Object3D(); L.forEach((o, i) => { d.position.set(...o.at); d.rotation.set(o.tilt?.[0] || 0, o.yaw || 0, o.tilt?.[1] || 0, 'YXZ'); o.sv ? d.scale.set(...o.sv) : d.scale.setScalar(o.s || 1); d.updateMatrix(); m.setMatrixAt(i, d.matrix); }); m.computeBoundingSphere(); m.name = 'mono_' + k; root.add(m); made.push(m); ready?.(m, L); });
  return { dispose() { gone = true; for (const m of made) { m.dispose(); m.geometry.dispose(); for (const t of [m.material.map, m.material.normalMap]) t.dispose(); } } };
}
