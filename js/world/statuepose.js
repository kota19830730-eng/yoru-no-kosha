// 石こうの 人の 体を まげる：せぼね・ひじ・手くび・ゆび（ほねで うごかす）と、かっこうの 表。形は figures.js の makeStatue の まま。
import * as THREE from 'three';
import { smooth } from './wavearm.js';

const WAIST = 0.86, UP = 0.255, FORE = 0.245, KNU = 0.074, MID = 0.052, V = (...a) => new THREE.Vector3(...a), DOWN = V(0, -1, 0), BACK = V(0, 0, -1);
const frame = (a, n) => { const x = a.clone().normalize(), y = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); }, BASE = frame(DOWN, BACK).invert(), look = (dir, palm) => frame(dir, palm).multiply(BASE);

// かっこう。turn＝こちらに 対する 体の むき、lean 前へ・side よこへ・twist ねじり、head［うなずき, 横むき, かたむき］
// hands＝［x<0 の 手, x>0 の 手］：at 手くび（立った ときの 体の 場所）・dir ゆびの むき・palm 手のひら・curl ゆびの まげ・out ひじの むき
const hang = s => ({ at: [s * 0.245, 0.745, 0.03], dir: [s * 0.05, -1, 0.05], palm: [-s, 0, -0.35], curl: 0.15, out: [s, 0, -0.6] });
const claw = (s, x, y, z, curl = 0.35) => ({ at: [s * x, y, z], dir: [s * 0.12, 0.25, 1], palm: [-s * 0.25, -1, 0.15], curl, out: [s, -0.8, -0.2] });
const rim = (s, x, y, z) => ({ at: [s * x, y, z], dir: [-s * 0.08, 1, 0.16], palm: [0, 0, 1], curl: 0.95, out: [s, -0.6, -0.2] }); // 画板の 上の ふちに ゆびを かける
const side = (s, x, y, z) => ({ at: [s * x, y, z], dir: [-s * 0.06, 0.1, 1], palm: [-s, 0, -0.1], curl: 1.12, out: [s, -0.9, -0.2] }); // 画板の よこを つかむ
export const POSES = {
  back: { turn: Math.PI - 0.12, lean: 0.1, side: 0, twist: 0, head: [0.42, 0, 0.05], hands: [hang(-1), hang(1)] },
  over: { turn: 2.35, lean: 0.02, side: 0.04, twist: -0.5, head: [0.02, -0.95, 0.1], hands: [hang(-1), hang(1)] },
  tilt: { turn: 0.12, lean: 0.06, side: -0.07, twist: 0.12, head: [0.1, 0, -0.5], hands: [claw(-1, 0.13, 1.17, 0.25, 0.75), hang(1)] },
  reach: { turn: 0, lean: 0.26, side: 0.05, twist: -0.1, head: [-0.16, 0.08, 0.3], hands: [claw(-1, 0.2, 1.3, 0.43), claw(1, 0.25, 1.1, 0.39, 0.5)] },
  loom: { turn: 0, lean: 0.36, side: -0.05, twist: 0.05, head: [-0.02, 0, -0.34], hands: [claw(-1, 0.37, 1.24, 0.36, 0.45), claw(1, 0.39, 1.16, 0.34, 0.5)] },
  draw: { turn: 0.05, lean: 0.14, side: 0.02, twist: 0, head: [0.3, 0.05, 0.14], hands: [{ at: [-0.09, 1.4, 0.23], dir: [0.4, -0.1, 1], palm: [0.3, -1, 0.2], curl: 0.8, out: [-1, -0.3, 0] }, side(1, 0.262, 1.08, 0.31)] },
  peek: { turn: 0, lean: 0.24, side: 0.06, twist: 0, head: [0.02, 0, -0.42], hands: [rim(-1, 0.135, 1.352, 0.222), rim(1, 0.135, 1.352, 0.222)] },
  show: { turn: 0, lean: 0.12, side: 0, twist: 0, head: [0.2, 0, 0.3], hands: [side(-1, 0.264, 1.09, 0.335), side(1, 0.264, 1.09, 0.335)] }
};
// 画板の 場所［x, y, z, 前後の かたむき, うらがえし, 横の かたむき］
export const BOARDS = { draw: [0.03, 1.13, 0.4, 0.42, Math.PI, 0.05], peek: [0, 1.15, 0.265, 0.02, Math.PI, 0], show: [0, 1.135, 0.41, -0.1, 0, 0.035] };

export function poseable(keep, { root, head, arms }) {
  const [body] = root.children.filter(o => o.isMesh && o.geometry.attributes.ao);
  const skinned = (g, mat, w, bones, inverse, to) => {
    const p = g.attributes.position, n = p.count, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const [b, k] = w(p.getX(i), p.getY(i)); si[i * 4] = b; si[i * 4 + 1] = Math.min(b + 1, bones.length - 1); sw[i * 4] = 1 - k; sw[i * 4 + 1] = k; }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); const m = new THREE.SkinnedMesh(g, mat); m.frustumCulled = false; to.add(m); m.add(bones[0]); m.bind(keep(new THREE.Skeleton(bones, inverse)), new THREE.Matrix4()); return m;
  };
  const chain = ys => { const b = ys.map(() => new THREE.Bone()); b.forEach((o, i) => { o.position.y = i ? ys[i] - ys[i - 1] : ys[0]; if (i) b[i - 1].add(o); }); return [b, ys.map(y => new THREE.Matrix4().makeTranslation(0, -y, 0))]; };
  // せぼね：頭・うでは こしから 上に ついて いく
  const [spine, si] = chain([0, WAIST]); root.remove(body); skinned(body.geometry, body.material, (x, y) => [0, smooth((y - WAIST + 0.2) / 0.42)], spine, si, root);
  const chest = new THREE.Group(); chest.position.y = -WAIST; spine[1].add(chest); chest.add(head);
  // うで：もとの 形は x>0 の 手（おやゆびが 体の がわ）。x<0 は さかさに うつす
  const src = arms[0].children[0], limbs = [-1, 1].map((s, i) => {
    const g = keep(src.geometry.clone()); if (s < 0) { const p = g.attributes.position, q = g.attributes.normal; for (let k = 0; k < p.count; k++) { p.setX(k, -p.getX(k)); q.setX(k, -q.getX(k)); } const d = g.index = g.index.clone(), a = d.array; for (let k = 0; k < a.length; k += 3) { const t = a[k]; a[k] = a[k + 1]; a[k + 1] = t; } }
    root.remove(arms[i]); const [b, inv] = chain([0, -UP, -UP - FORE, -UP - FORE - KNU, -UP - FORE - KNU - MID]), ends = [[UP, 0.045], [UP + FORE, 0.028], [UP + FORE + KNU, 0.012], [UP + FORE + KNU + MID, 0.012]], hold = new THREE.Group(); hold.position.set(s * 0.178, 1.225, 0); chest.add(hold);
    skinned(g, src.material, (x, y) => { let j = 0, k = 0; const thumb = x * s < -0.034 && y > -0.605; ends.forEach(([e, w], n) => { if (thumb && n > 1) return; const q = smooth((-y - e + w) / w / 2); if (q > 0) { j = n; k = q; } }); return [j, k]; }, b, inv, hold); return { s, b };
  });
  const aim = ({ s, b }, h) => {
    const S = V(s * 0.178, 1.225, 0), W = V(...h.at), d = W.clone().sub(S), L = Math.min(d.length(), UP + FORE - 0.004); d.normalize(); const c = (UP * UP + L * L - FORE * FORE) / 2 / L, r = Math.sqrt(Math.max(0, UP * UP - c * c)), o = V(...h.out); o.addScaledVector(d, -o.dot(d)).normalize();
    const E = d.clone().multiplyScalar(c).addScaledVector(o, r), up = E.clone().normalize(), low = d.multiplyScalar(L).sub(E).normalize(), palm = V(...h.palm), fore = look(low, palm), hand = look(V(...h.dir), palm);
    const q = new THREE.Quaternion().setFromUnitVectors(DOWN, up), rel = q.clone().invert().multiply(fore); let k = 2 * Math.atan2(-rel.y, rel.w); k = Math.atan2(Math.sin(k), Math.cos(k)) / 2; q.multiply(new THREE.Quaternion().setFromAxisAngle(DOWN, k));
    b[0].quaternion.copy(q); b[1].quaternion.copy(q).invert().multiply(fore); b[2].quaternion.copy(fore).invert().multiply(hand); b[3].rotation.x = h.curl; b[4].rotation.x = h.curl * 1.05;
  };
  // move＝［x, y, z］：x<0 の 手を すこし ずらす（絵を かく）
  return { chest, set(name, move) {
    const P = POSES[name]; spine[1].rotation.set(P.lean, P.twist, P.side, 'YXZ'); head.rotation.set(P.head[0], P.head[1], P.head[2], 'YXZ');
    limbs.forEach((l, i) => { const h = P.hands[i]; aim(l, !i && move ? { ...h, at: h.at.map((v, k) => v + move[k]) } : h); }); return P.turn;
  } };
}
