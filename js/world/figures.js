// お化けの 組み立て。形は shapes.js（tools/sculpt.js で 作る）、質感は clay.js。まえ＝+z、足もと＝y 0。
import * as THREE from 'three';
import * as TX from './textures.js';
import { partGeometry } from './builder.js';
import { shape, skin, shadow } from './clay.js';
import { makeKid } from './kid.js';
import { limb, bend, byePose, smooth } from './wavearm.js';
import { rigGirl, rigJintai, rigWatcher, rigKinjiro } from './rig.js';
import { PARTS, SHAPES, SLOTS } from '../mysteries/jintai.js';

const kit = keep => ({
  mesh(geo, mat, to, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; },
  group(to, x = 0, y = 0, z = 0) { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; }
});
const flipped = m => { m.scale.x = -1; return m; };

// 人体もけい（3階と おわりの 集まり）。faces＝[おきている 頭, ねむった 頭]
export function makeJintai(keep) {
  const { mesh, group } = kit(keep), body = new THREE.Group(), head = group(body, 0, 1.5, 0); shadow(keep, body, 0.8, 0.72);
  const plastic = mesh(shape('jinBody'), keep(skin('jinBody')), body), parts = [], put = (...a) => { const m = mesh(...a); parts.push(m); return m; };
  const faces = [mesh(shape('jinHead'), keep(skin('jinHead')), head), mesh(shape('jinSleep'), keep(skin('jinHead', { awake: 0 })), head)]; faces[1].visible = false;
  const K = 0.0018, holes = PARTS.map(p => {
    const [x, y] = SLOTS[p], at = [(x - 100) * K * 0.9, 1.265 - y * K, 0.064];
    put(partGeometry(p, 0.125, 0.5), keep(new THREE.MeshLambertMaterial({ color: 0x6b5a55 })), body, ...at);
    const fill = put(partGeometry(p, 0.125), keep(new THREE.MeshPhongMaterial({ color: SHAPES[p].color, emissive: SHAPES[p].color, emissiveIntensity: 0.1, shininess: 50, specular: 0x666666 })), body, at[0], at[1], at[2] + 0.012);
    return { p, fill };
  });
  return { body, head, faces, holes, ...rigJintai(keep, { mesh: plastic, head, parts }) };
}

// 石こうの 人（2階）。arms＝かたで うごく
export function makeStatue(keep) {
  const { mesh, group } = kit(keep), root = new THREE.Group(), white = keep(skin('plaster')), cloth = keep(skin('plaster', { low: 1, two: true })), arm = keep(skin('plaster', { low: 1.2 })); shadow(keep, root, 0.95);
  mesh(shape('staBody'), white, root); const head = group(root, 0, 1.5, 0); mesh(shape('staHead'), keep(skin('face')), head); mesh(shape('staVeil'), cloth, head);
  const g = keep(shape('staArm')), arms = [-1, 1].map(s => { const a = group(root, s * 0.178, 1.225, 0); a.rotation.z = s * 0.1; const m = new THREE.Mesh(g, arm); if (s > 0) flipped(m); a.add(m); return a; });
  return { root, head, arms };
}
// 美じゅつ室の 首ぞう。形と 質感は 3つで 使い回す
export function makeBust(keep) { const g = keep(shape('staBust')), m = keep(skin('plaster', { low: 0.3 })); return () => new THREE.Mesh(g, m); }

// 石の きんじろう（1階）。body＝ゆれる 体、smile＝解けたあとの 顔
export function makeKinjiro(keep) {
  const { mesh, group } = kit(keep), root = new THREE.Group(), body = group(root), stone = keep(skin('stone')); const under = shadow(keep, root, 0.8, 0.74);
  const robe = mesh(shape('kinBody'), stone, body), book = group(body), bundle = group(body), head = group(body, 0, 1.21, 0.02), stern = mesh(shape('kinHead'), keep(skin('stone', { low: 1 })), head), smile = mesh(shape('kinSmile'), keep(skin('stone', { low: 2 })), head); smile.visible = false;
  const glow = keep(new THREE.MeshBasicMaterial({ color: 0 })), halo = keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xffb54a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })), eyes = [];
  for (const x of [-0.0415, 0.0415]) { eyes.push(mesh(new THREE.SphereGeometry(0.007, 12, 10), glow, head, x, -0.012, 0.07)); const h = new THREE.Sprite(halo); h.position.set(x, -0.012, 0.125); h.scale.setScalar(0.16); head.add(h); eyes.push(h); }
  // ひらいた 本
  const page = keep(new THREE.MeshLambertMaterial({ color: 0x8f8a76 })), cover = keep(new THREE.MeshLambertMaterial({ color: 0x4d554f }));
  for (const t of [-1, 1]) { mesh(new THREE.BoxGeometry(0.115, 0.15, 0.014), page, book, t * 0.056, 0.925, 0.268).rotation.set(-0.8, t * -0.26, 0); mesh(new THREE.BoxGeometry(0.124, 0.16, 0.01), cover, book, t * 0.058, 0.916, 0.279).rotation.set(-0.8, t * -0.26, 0); }
  // せなかの たきぎ：太さも 長さも ばらばら
  const log = keep(new THREE.CylinderGeometry(0.03, 0.034, 0.62, 9)); { const p = log.attributes.position; for (let i = 0; i < p.count; i++) { const a = i * 2.4; p.setX(i, p.getX(i) * (1 + 0.14 * Math.sin(a))); p.setZ(i, p.getZ(i) * (1 + 0.14 * Math.cos(a * 1.7))); } log.computeVertexNormals(); log.setAttribute('ao', new THREE.BufferAttribute(new Float32Array(p.count).fill(0.8), 1)); }
  const many = new THREE.InstancedMesh(log, keep(new THREE.MeshLambertMaterial({ color: 0x4a4d42, map: keep(TX.stone()) })), 19), o = new THREE.Object3D(); keep(many);
  for (let i = 0; i < 19; i++) { const a = i * 2.399, k = 0.036 * Math.sqrt(i) * 0.98; o.position.set((i * 7 % 5 - 2) * 0.016, 0.98 + Math.sin(a) * k * 1.25, -0.25 + Math.cos(a) * k * 0.8); o.rotation.set(0, i, Math.PI / 2 + (i * 3 % 7 - 3) * 0.022, 'ZYX'); const w = 0.72 + (i * 5 % 7) * 0.07; o.scale.set(w, 0.86 + (i * 3 % 5) * 0.06, w); o.updateMatrix(); many.setMatrixAt(i, o.matrix); } many.computeBoundingSphere(); bundle.add(many);
  for (const s of [-1, 1]) { mesh(new THREE.CylinderGeometry(0.013, 0.016, 0.5, 8), cover, bundle, s * 0.13, 0.94, -0.15); const r = mesh(new THREE.TorusGeometry(0.165, 0.007, 6, 24), cover, bundle, s * 0.2, 0.98, -0.25); r.rotation.y = Math.PI / 2; r.scale.x = 0.72; }
  const leg = keep(shape('kinLeg')), legs = [-1, 1].map(s => { const q = group(root, s * 0.085, 0.36, 0), m = new THREE.Mesh(leg, stone); if (s < 0) flipped(m); q.add(m); return q; });
  return rigKinjiro(keep, { root, body, head, stern, smile, glow, halo, eyes, legs, under, robe, book, bundle });
}

// 女の子。ghost＝光で できた 体（ピアノの 子・おわりの 集まり）、それ いがいは ろうかの 人かげ（かみで 顔が 見えない）
export function makeGirl(keep, { ghost = false, glow = 1 } = {}) {
  const { group } = kit(keep), root = new THREE.Group(), mats = [];
  // 光の 体は、さきに 形だけを 書いて（色なし）、うしろの 部品が すけて 重ならない ように する
  const S = (n, o) => { const m = keep(skin(n, { ghost, fade: !ghost, ...o })); m.u.uGlow.value = glow; mats.push(m); if (ghost) { const q = m.hide = keep(skin(n, { ghost, ...o })); q.colorWrite = false; q.depthWrite = true; q.blending = THREE.NormalBlending; q.u.uTime = m.u.uTime; } return m; }, dress = S('dress', { low: 1, sway: ghost ? 0.05 : 0 }), arm = S('skin', { low: 0 }), hair = S('hair');
  const add = (geo, mat, to) => { const m = new THREE.Mesh(geo, mat); m.renderOrder = 6; if (mat.hide) { const q = new THREE.Mesh(geo, mat.hide); q.renderOrder = 5; m.add(q); } to.add(m); return m; };
  if (!ghost) root.shade = shadow(keep, root, 0.7, 0.6);
  const body = add(keep(shape('girlBody')), dress, root), g = keep(shape('girlArm')), arms = [-1, 1].map(s => { const a = group(root, s * 0.122, 1.09, 0); a.rotation.z = s * 0.07; add(g, arm, a); return a; });
  const head = group(root, 0, 1.275, 0.02), faces = [add(keep(shape('girlHead')), S('skin', { low: 1, dark: !ghost }), head)]; if (ghost) { faces.push(add(keep(shape('girlSmile')), S('skin', { low: 1.01 }), head)); faces[1].visible = false; }
  const locks = add(keep(shape(ghost ? 'girlOpen' : 'girlHair')), hair, head);
  const girl = { root, head, arms, faces, body, set(k, time) { if (k <= 0.01 && root.visible) girl.rest(); root.visible = k > 0.01; for (const m of mats) { m.u.uK.value = k; m.u.uTime.value = time; } if (root.shade) root.shade.material.opacity = 0.8 * Math.min(1, k); } };
  return rigGirl(keep, girl, locks);
}

// 女の子の 右うで（+x）で「バイバイ」。もどり値(u, beat) を pose の あとに よぶ（u＝上げぐあい）
const GHOST = { elbow: [0.62, -0.5, 0.5], hand: [0.2, 1, -0.2], big: 0.36 }, ARM = limb(1, new THREE.Vector3(0, -1, 0), new THREE.Vector3(0, 0, -1));
export function wavingArm(keep, girl) {
  const { up, low, hand, fing } = girl.limbs[1], a = girl.arms[1], one = new THREE.Quaternion();
  return (u, beat) => { u = smooth(u); if (u < 0.001) { up.quaternion.identity(); return; } const [q, r] = bend(ARM, byePose(GHOST, u, beat)), k = Math.min(1, u * 5); a.quaternion.slerp(one, k); up.quaternion.identity().slerp(q, k); low.quaternion.slerp(r, k); hand.quaternion.slerp(one, k); fing.rotation.x *= 1 - k; };
}

// 見まわりの かげ（3階）。lamp＝手に さげた 明かり
// 4階の 子「よつば」：きゅう食の 白い ふくと ぼうし、赤い ✕の マスク。形は 子どもと 同じ（kid.js）
const SMALL = { elbow: [0.6, -0.66, 0.5], hand: [0.2, 1, -0.32], big: 0.32 };
export function makeYotsuba(keep) {
  const pale = new THREE.Color(0x8f9ba0), warm = new THREE.Color(0xc2987a), k = makeKid(keep, { body: 'kidCoat', hair: 'hairBob', cap: 0x9d9786, lunch: 1, mask: 1, hollow: 1, shape: {}, brows: [0.7, 0.002, 0.003], laugh: false, skin: 0x8f9ba0, hairColor: 0x0c0a0a, top: 0x9a9485, bottom: 0x9a9485, sock: 0x8b887d, toe: 0x59646a, iris: 0x2a2320, seed: 4 }), b = k.bones, m0 = b.mask.position.clone();
  shadow(keep, k.root, 0.62, 0.62, 0.8); let wave = 0;
  // k＝0 目が まっ黒、1 名前を よばれた 顔（マスクを 下ろす）
  const soft = q => { const e = q * q * (3 - 2 * q); b.mask.position.set(m0.x, m0.y - 0.062 * e, m0.z + 0.004 * Math.sin(e * Math.PI)); k.u.uVoid.value = 1 - e; k.u.uSkin.value.lerpColors(pale, warm, e); k.u.uHappy.value = 0.35 * e; };
  return { root: k.root, k, soft,
    // look＝こちらに 気づいた、grab＝ワゴンごしに 手を のばす（どれも 0〜1）
    push(t, look = 0, grab = 0) { const w = Math.sin(t), g = smooth(grab * 1.4); for (const s of [0, 1]) { const a = Math.sin(t + s * Math.PI); k.arm(s, 0.92 + (s ? 0.62 * g : 0), 0.1 + 0.02 * a, 0.42 - (s ? 0.36 * g : 0)); k.leg(s, a * 0.52, Math.max(0, -Math.cos(t + s * Math.PI)) * 0.85); } b.chest.rotation.set(0.24 + Math.abs(w) * 0.05 + 0.34 * g, w * 0.09 + 0.3 * g, w * 0.05); b.hips.rotation.z = -w * 0.05; k.root.position.y = Math.abs(w) * 0.022; },
    // calm＝手を ふる
    stand(t, q, calm) { soft(q); wave += ((calm && q > 0.9 ? 1 : 0) - wave) * 0.06; k.arm(1, 0.06, 0.1, 0.12); k.arm(0, 0.06, 0.1, 0.12); if (wave > 0.01) k.wave(0, Math.min(1, wave * 5), byePose(SMALL, smooth(wave), t * 9)); const hop = Math.sin(Math.min(1, q * 1.15) * Math.PI), sway = Math.sin(t * 0.8); b.chest.rotation.set(0.1 * (1 - q) - 0.06 * hop, sway * 0.05, sway * 0.03); b.hips.rotation.z = -sway * 0.025; for (const s of [0, 1]) k.leg(s, 0.02 + (s ? 1 : -1) * sway * 0.03, 0.04 + 0.05 * hop); k.root.position.y = 0.05 * Math.max(0, Math.sin(q * Math.PI * 2)); b.head.rotation.set(-0.06 + 0.16 * (1 - q), Math.sin(t * 0.37) * 0.1 * (1 - q), (0.34 - 0.24 * q) + Math.sin(t * 0.9) * 0.04); k.u.uBlink.value = q > 0.95 && Math.sin(t * 1.1) > 0.985 ? 1 : 0; } };
}
export function makeWatcher(keep) {
  const { mesh, group } = kit(keep), root = new THREE.Group(), robe = keep(skin('robe', { low: 1.9, sway: 0.1, fade: true, two: true })), bone = keep(skin('bone', { fade: true })), under = shadow(keep, root, 1.5, 1.2);
  const cloth = mesh(shape('watBody'), robe, root), hand = mesh(shape('watHand'), bone, root, 0.382, 0.9, 0.17), fist = mesh(shape('watFist'), bone, root, -0.336, 1.1, 0.4), face = []; hand.rotation.set(0.1, 0, 0.05);
  const eyes = keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xf4e2b0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); for (const x of [-0.036, 0.036]) { const s = new THREE.Sprite(eyes); s.position.set(x, 2.085, 0.235); s.scale.setScalar(0.042); s.renderOrder = 6; root.add(s); face.push(s); }
  // 古い 手さげの 明かり
  const lamp = group(root, -0.336, 1.03, 0.43), iron = keep(new THREE.MeshPhongMaterial({ color: 0x1b1712, specular: 0x7a5a30, shininess: 40 })), fire = keep(new THREE.MeshBasicMaterial({ color: 0xffc469, fog: false }));
  mesh(new THREE.TorusGeometry(0.06, 0.005, 6, 18, Math.PI), iron, lamp, 0, -0.09, 0); mesh(new THREE.ConeGeometry(0.075, 0.06, 6), iron, lamp, 0, -0.12, 0); mesh(new THREE.CylinderGeometry(0.066, 0.07, 0.025, 6), iron, lamp, 0, -0.335, 0); mesh(new THREE.CylinderGeometry(0.026, 0.036, 0.12, 10), fire, lamp, 0, -0.25, 0); for (let i = 0; i < 6; i++) mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.18, 5), iron, lamp, Math.sin(i * Math.PI / 3) * 0.062, -0.235, Math.cos(i * Math.PI / 3) * 0.062);
  const w = rigWatcher(keep, { root, lamp, eyes, robe: cloth, hand, fist, face, set(k, time) { if (k <= 0.01 && root.visible) w.rest(); root.visible = k > 0.01; for (const m of [robe, bone]) { m.u.uK.value = k; m.u.uTime.value = time; } eyes.opacity = k * k; lamp.visible = k > 0.35; under.material.opacity = 0.8 * k; } }); return w;
}
