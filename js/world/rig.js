// お化けの 形に ほねを 入れて 曲げる。形（shapes.js）は 1まいの まま、頂点の 場所から「どの ほねに ついて いくか」を 決める。
// 動かし方は moves.js。どの お化けも おなじ 名前の 関節（下の J）で 動く。
import * as THREE from 'three';

const { sin, abs, hypot, max, min, sqrt, acos } = Math;
export const step = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// 点から 折れ線までの きょりと、どこまで 進んだか（0〜線の 数）
function along(pts, x, y, z) {
  let far = 9, at = 0;
  for (let i = 0; i < pts.length - 1; i++) { const [a, b, c] = pts[i], [d, e, f] = pts[i + 1], u = d - a, v = e - b, w = f - c, t = max(0, min(1, ((x - a) * u + (y - b) * v + (z - c) * w) / (u * u + v * v + w * w))), q = hypot(x - a - u * t, y - b - v * t, z - c - w * t); if (q < far) { far = q; at = i + t; } }
  return [far, at];
}

// bones＝{ 名前: [おやの 名前, x, y, z] }（場所は 形の 中の もの）、weigh(x, y, z)＝[[名前, おもさ]...]（4つまで）。もどり値＝{ 名前: ほね, hold(名前) }
export function rig(keep, mesh, bones, weigh, reach = 1.5) {
  const g = mesh.geometry, p = g.attributes.position, n = p.count, names = Object.keys(bones), id = Object.fromEntries(names.map((k, i) => [k, i]));
  if (!g.attributes.skinIndex) {
    const si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const w = weigh(p.getX(i), p.getY(i), p.getZ(i)).filter(q => q[1] > 0.002).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = w.reduce((s, q) => s + q[1], 0) || 1; w.forEach(([k, q], c) => { si[i * 4 + c] = id[k]; sw[i * 4 + c] = q / sum; }); }
    g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  }
  const all = names.map(k => { const o = new THREE.Bone(); o.name = k; return o; }), out = {};
  names.forEach((k, i) => { const [up, x, y, z] = bones[k], q = up ? bones[up] : [0, 0, 0, 0]; all[i].position.set(x - q[1], y - q[2], z - q[3]); if (up) all[id[up]].add(all[i]); out[k] = all[i]; });
  const skeleton = keep(new THREE.Skeleton(all, names.map(k => new THREE.Matrix4().makeTranslation(-bones[k][1], -bones[k][2], -bones[k][3]))));
  g.computeBoundingSphere(); const ball = g.boundingSphere.clone(); ball.radius *= reach; // うでを のばしても 画面の はしで きえない
  const swap = o => { const m = new THREE.SkinnedMesh(g, o.material); m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); m.renderOrder = o.renderOrder; m.boundingSphere = ball; for (const c of [...o.children]) m.add(c.isMesh && c.geometry === g ? swap(c) : c); m.bind(skeleton, new THREE.Matrix4()); return m; };
  const m = swap(mesh), up = mesh.parent; up.remove(mesh); up.add(m); for (const k of names) if (!bones[k][0]) m.add(out[k]);
  out.mesh = m; const held = {}; // hold＝その ほねに ついて いく 入れ物（中の 場所は もとの 形の まま）
  out.hold = k => { if (!held[k]) { held[k] = new THREE.Group(); held[k].position.set(-bones[k][1], -bones[k][2], -bones[k][3]); out[k].add(held[k]); } return held[k]; };
  return out;
}

// ---- 関節の 名前。0＝x<0 の がわ、1＝x>0 の がわ。角度は ラジアン
// y こしを おとす（−）・lean 前へ・side よこへ・twist ねじり・hipZ こしの かたむき・hx うなずき・hy 横むき・hz 首の かたむき
// a0f うでを 前へ 上げる・a0o 外へ・a0t 内へ ねじる・a0e ひじ・a0w 手くび・a0c ゆびを まげる　l0f ももを 前へ・l0k ひざ・l0o 外へ
export const J = ['y', 'lean', 'side', 'twist', 'hipZ', 'hx', 'hy', 'hz', ...['a0', 'a1'].flatMap(a => [...'fotewc'].map(k => a + k)), ...['l0', 'l1'].flatMap(a => [...'fko'].map(k => a + k))];
const STIFF = k => k[0] === 'h' && k.length === 2 ? 95 : k[0] === 'a' && 'ew'.includes(k[2]) ? 100 : k[0] === 'a' && k[2] === 'c' ? 70 : 150;
// ばねで 追いかける：止まる 所で すこし 行きすぎて もどる。手や 頭は 体より おくれて ついて くる
// base＝むかう かっこう、live＝そのまま たす 動き（あるく・ふるえる）、quick＝ばねの つよさ
export function springs(apply) {
  const x = Object.fromEntries(J.map(k => [k, 0])), v = { ...x }, out = { ...x }; let fresh = true;
  return { rest() { fresh = true; }, now: x, pose(base, live, dt, quick = 1) {
    if (fresh) { for (const k of J) { x[k] = base[k] || 0; v[k] = 0; } fresh = false; }
    const n = max(1, Math.ceil(min(dt, 0.1) / 0.012)), h = min(dt, 0.1) / n;
    for (const k of J) { const to = base[k] || 0, s = STIFF(k) * quick, c = 1.25 * sqrt(s); for (let i = 0; i < n; i++) { v[k] += ((to - x[k]) * s - v[k] * c) * h; x[k] += v[k] * h; } out[k] = x[k] + (live && live[k] || 0); }
    apply(out); return out;
  } };
}
// こしを おとした 分だけ ひざを まげる（足は ゆかに ついた まま）
const squat = (y, len) => y < 0 ? acos(max(0.3, min(1, 1 + y / len))) : 0;
const spine = (o, hips, chest, head) => { hips.rotation.set(o.lean * 0.4, 0, o.hipZ, 'YXZ'); chest.rotation.set(o.lean * 0.6, o.twist, o.side - o.hipZ, 'YXZ'); head.rotation.set(o.hx, o.hy, o.hz, 'YXZ'); };
const swingArm = (q, o, i) => { const e = i ? 1 : -1; q.rotation.set(-o[`a${i}f`], -e * o[`a${i}t`], e * o[`a${i}o`]); }, order = (b, ...names) => { for (const k of names) b[k].rotation.order = 'XZY'; };
const both = make => Object.fromEntries([0, 1].flatMap(i => make(i, i ? 1 : -1)));

// ---- 女の子：こし・むね・もも・すね・ひじ・ゆび・かみの 先
const GB = { hips: [null, 0, 0.8, 0], chest: ['hips', 0, 0.92, 0], ...both((i, s) => [['l' + i, ['hips', s * 0.051, 0.62, 0]], ['k' + i, ['l' + i, s * 0.05, 0.34, 0]]]) };
function girlWeight(x, y, z) {
  const m = abs(x), i = x > 0 ? 1 : 0, chest = step(0.84, 1, y);
  if (y < 0.6 && hypot(m - 0.051, z) < 0.07 || y < 0.39) { const k = step(0.38, 0.29, y), h = step(0.5, 0.6, y); return [['hips', h], ['l' + i, (1 - h) * (1 - k)], ['k' + i, (1 - h) * k]]; }
  const low = step(0.82, 0.45, y) * 0.72, s = step(-0.16, 0.16, x); return [['chest', chest], ['hips', (1 - chest) * (1 - low)], ['l1', (1 - chest) * low * s], ['l0', (1 - chest) * low * (1 - s)]];
}
const ARM = { up: [null, 0, 0, 0], low: ['up', 0.003, -0.225, 0.004], hand: ['low', 0.006, -0.42, 0.012], fing: ['hand', 0.006, -0.482, 0.012] };
const armWeight = (x, y) => { const e = step(-0.19, -0.26, y), w = step(-0.40, -0.435, y), f = x > -0.03 ? step(-0.47, -0.495, y) : 0; return [['up', 1 - e], ['low', e * (1 - w)], ['hand', w * (1 - f)], ['fing', w * f]]; };
export function rigGirl(keep, girl, hair) {
  const { body, head, arms } = girl, b = rig(keep, body, GB, girlWeight); b.hold('chest').add(head, ...arms);
  // 形は x>0 の 手（おやゆびが 体の がわ）。x<0 は 左右を うつす
  const A = arms.map((a, i) => { a.rotation.order = 'XZY'; const m = a.children[0]; m.scale.x = i ? 1 : -1; return rig(keep, m, ARM, armWeight); });
  const H = rig(keep, hair, { top: [null, 0, 0, 0], tip: ['top', 0, -0.1, -0.02] }, (x, y) => { const k = step(-0.05, -0.36, y); return [['top', 1 - k], ['tip', k]]; });
  const s = springs(o => {
    b.hips.position.y = 0.8 + o.y; spine(o, b.hips, b.chest, head); const c = squat(o.y, 0.6);
    [0, 1].forEach(i => { const e = i ? 1 : -1; b['l' + i].rotation.set(-o[`l${i}f`] - c - o.lean * 0.4, 0, e * o[`l${i}o`] - o.hipZ); b['k' + i].rotation.x = o[`l${i}k`] + c * 2; swingArm(arms[i], o, i); arms[i].rotation.z += e * 0.07; A[i].low.rotation.x = -o[`a${i}e`]; A[i].hand.rotation.x = o[`a${i}w`]; A[i].fing.rotation.x = o[`a${i}c`]; });
  });
  // かみの 先：頭が 動くと おくれて ゆれる
  const tail = { x: 0, z: 0, vx: 0, vz: 0, old: null }, w = new THREE.Vector3(), q = new THREE.Quaternion();
  const swing = dt => {
    head.getWorldPosition(w); head.getWorldQuaternion(q).invert(); if (!tail.old || tail.old.distanceTo(w) > 0.6) tail.old = w.clone(); const d = w.clone().sub(tail.old).applyQuaternion(q); tail.old.copy(w); const t = min(dt, 0.05); if (t <= 0) return;
    for (const [k, p] of [['x', d.z / t * 0.34], ['z', -d.x / t * 0.34]]) { const to = max(-0.9, min(0.9, p)) - (k === 'x' ? head.rotation.x : head.rotation.z) * 0.7; tail['v' + k] += ((to - tail[k]) * 60 - tail['v' + k] * 7) * t; tail[k] = max(-1, min(1, tail[k] + tail['v' + k] * t)); }
    H.tip.rotation.set(tail.x, 0, tail.z);
  };
  return Object.assign(girl, { bones: b, limbs: A, hairTip: H.tip, rest() { s.rest(); tail.old = null; }, pose(base, live, dt, quick) { s.pose(base, live, dt, quick); if (!girl.flip) swing(dt); } });
}

// ---- 人体もけい：プラスチックの つなぎめで カクッと まがる。足は だいに ついた まま
const JB = { base: [null, 0, 0, 0], hips: [null, 0, 0.72, -0.02], chest: ['hips', 0, 0.7, -0.02], ...both((i, s) => [['a' + i, ['chest', s * 0.2, 1.245, -0.02]], ['e' + i, ['a' + i, s * 0.243, 0.966, -0.02]], ['l' + i, ['hips', s * 0.09, 0.72, -0.012]], ['k' + i, ['l' + i, s * 0.092, 0.412, -0.006]], ['f' + i, ['k' + i, s * 0.093, 0.09, -0.02]]]) };
function jinWeight(x, y, z) {
  if (y < 0.066 || (abs(x) < 0.016 && z < -0.105 && y < 0.72)) return [['base', 1]]; const m = abs(x), i = x > 0 ? 1 : 0;
  if (y < 1.3 && m > 0.15) { const [d] = along([[0.205, 1.235, -0.02], [0.242, 0.985, -0.022], [0.262, 0.74, 0.02], [0.263, 0.56, 0.02]], m, y, z), r = y > 0.985 ? 0.05 : 0.062, a = max(step(r + 0.012, r, d), m > 0.215 && y < 1.2 ? 1 : 0) * step(1.275, 1.24, y), e = step(0.975, 0.955, y); if (a > 0) return [['a' + i, a * (1 - e)], ['e' + i, a * e], ['chest', 1 - a]]; }
  if (y > 0.71) return [['chest', 1]]; const c = step(0.692, 0.708, y), k = step(0.425, 0.4, y), f = step(0.11, 0.08, y), h = step(0.6, 0.71, y);
  return [['chest', c], ['hips', (1 - c) * h], ['l' + i, (1 - c) * (1 - h) * (1 - k)], ['k' + i, (1 - h) * k * (1 - f)], ['f' + i, (1 - h) * k * f]].sort((a, b) => b[1] - a[1]);
}
export function rigJintai(keep, { mesh, head, parts }) {
  const b = rig(keep, mesh, JB, jinWeight); b.hold('chest').add(head, ...parts); order(b, 'a0', 'a1');
  const s = springs(o => {
    b.hips.position.y = 0.72 + min(0, o.y); b.hips.rotation.set(0, 0, o.hipZ); b.chest.rotation.set(o.lean, o.twist, o.side - o.hipZ, 'YXZ'); head.rotation.set(o.hx, o.hy, o.hz, 'YXZ'); const c = squat(o.y, 0.63);
    [0, 1].forEach(i => { swingArm(b['a' + i], o, i); b['e' + i].rotation.x = -o[`a${i}e`]; b['l' + i].rotation.set(-c, 0, -o.hipZ); b['k' + i].rotation.x = c * 2; b['f' + i].rotation.x = -c; });
  });
  return { bones: b, pose: s.pose, rest: s.rest };
}

// ---- 見まわりの かげ：せなか・フード・そで・すその 左右・長い ゆび
const zz = y => 0.13 * step(1.3, 2.2, y), SL = [[-0.215, 1.77, zz(1.77)], [-0.37, 1.45, 0.024], [-0.34, 1.19, 0.24]], SR = [[0.215, 1.77, zz(1.77)], [0.365, 1.4, -0.026], [0.385, 1.0, 0.03]];
const WB = { base: [null, 0, 0, 0], waist: ['base', 0, 1.1, 0], chest: ['waist', 0, 1.6, 0.03], hood: ['chest', 0, 1.9, 0.09], a0: ['chest', ...SL[0]], e0: ['a0', ...SL[1]], a1: ['chest', ...SR[0]], e1: ['a1', ...SR[1]], l0: ['base', -0.13, 1.05, 0], l1: ['base', 0.13, 1.05, 0] };
function watWeight(x, y, z) {
  const i = x > 0 ? 1 : 0, chest = step(1.2, 1.6, y);
  if (y > 0.86 && y < 1.86 && abs(x) > 0.2) { const [d, t] = along(i ? SR : SL, x, y, z), r = 0.078 + 0.032 * step(1.35, 1.05, y), a = step(r + 0.05, r + 0.012, d) * step(0.05, 0.38, t) * step(0.215 + 0.05 * step(1.65, 1.45, y), 0.24 + 0.05 * step(1.65, 1.45, y), abs(x) + (i ? 0 : step(0.1, 0.18, z) * 0.07)), e = step(0.8, 1.2, t); if (a > 0) return [['a' + i, a * (1 - e)], ['e' + i, a * e], ['chest', (1 - a) * chest], ['waist', (1 - a) * (1 - chest)]]; }
  const hood = step(1.84, 1.97, y - z * 0.1); if (y > 1.2) return [['hood', hood], ['chest', (1 - hood) * chest], ['waist', (1 - hood) * (1 - chest)]];
  const up = step(0.75, 1.2, y), low = step(1.15, 0.45, y) * 0.8, s = step(-0.24, 0.24, x); return [['waist', up], ['base', (1 - up) * (1 - low)], ['l1', (1 - up) * low * s], ['l0', (1 - up) * low * (1 - s)]];
}
const LONG = { wrist: [null, 0, 0, 0], f1: ['wrist', 0, -0.083, 0], f2: ['f1', 0, -0.186, -0.01], f3: ['f2', 0, -0.262, -0.02] };
const longWeight = (x, y) => { if (x < -0.034 && y > -0.175 && y < -0.02) return [['wrist', 1]]; const a = step(-0.07, -0.096, y), b = step(-0.17, -0.2, y), c = step(-0.25, -0.274, y); return [['wrist', 1 - a], ['f1', a * (1 - b)], ['f2', b * (1 - c)], ['f3', c]].sort((p, q) => q[1] - p[1]); };
export function rigWatcher(keep, w) {
  const b = rig(keep, w.robe, WB, watWeight), hold = new THREE.Group(); order(b, 'a0', 'a1'); b.hold('hood').add(...w.face); b.hold('e0').add(w.fist, hold); b.hold('e1').add(w.hand);
  const F = rig(keep, w.hand, LONG, longWeight), rest = F.mesh.rotation.clone(), q = new THREE.Quaternion(); hold.position.copy(w.lamp.position); w.lamp.position.set(0, 0, 0); hold.add(w.lamp);
  const s = springs(o => {
    b.base.position.y = o.y; b.waist.rotation.set(o.lean * 0.55, o.twist * 0.4, o.hipZ); b.chest.rotation.set(o.lean * 0.45, o.twist * 0.6, o.side - o.hipZ, 'YXZ'); b.hood.rotation.set(o.hx, o.hy, o.hz, 'YXZ');
    [0, 1].forEach(i => { swingArm(b['a' + i], o, i); b['e' + i].rotation.x = -o[`a${i}e`]; b['l' + i].rotation.x = -o[`l${i}f`]; });
    F.mesh.rotation.x = rest.x + o.a1w; F.f1.rotation.x = o.a1c; F.f2.rotation.x = o.a1c * 0.9; F.f3.rotation.x = o.a1c * 0.7;
    q.identity(); for (const k of ['waist', 'chest', 'a0', 'e0']) q.multiply(b[k].quaternion); hold.quaternion.copy(q.invert()); // 明かりは いつも 下へ ぶらさがる
  });
  return Object.assign(w, { bones: b, fingers: F, pose: s.pose, rest: s.rest });
}

// ---- 石の きんじろう：もも・ひざ・本を もつ うで・せなか
const KB = { hips: [null, 0, 0.62, 0], chest: ['hips', 0, 0.74, 0], ...both((i, s) => [['a' + i, ['chest', s * 0.15, 0.99, 0]], ['e' + i, ['a' + i, s * 0.205, 0.812, 0.042]], ['l' + i, ['hips', s * 0.085, 0.6, 0]]]) };
const R2 = [[0.28, 0.2], [0.5, 0.195], [0.68, 0.166], [0.9, 0.185], [1.0, 0.176], [1.06, 0.1], [1.12, 0.05]], girth = y => { const i = R2.findIndex(q => q[0] > y); if (i < 0) return 0.05; if (!i) return 0.2; const [a, b] = R2[i - 1], [c, d] = R2[i]; return b + (d - b) * (y - a) / (c - a); };
function kinWeight(x, y, z) {
  const i = x > 0 ? 1 : 0, m = abs(x);
  if (y > 0.66 && y < 1.05) { const [d, t] = along([[0.15, 0.99, 0], [0.205, 0.812, 0.042], [0.142, 0.85, 0.195], [0.09, 0.87, 0.3]], m, y, z), out = hypot(x, z / 0.76) - girth(y), front = z > 0.16 ? 1 : 0, a = max(front, step(0.002, 0.03, out) * step(0.17, 0.12, d) * step(0.1, 0.5, t)), e = max(front, step(0.85, 1.15, t)); if (a > 0) return [['a' + i, a * (1 - e)], ['e' + i, a * e], ['chest', 1 - a]]; }
  const chest = step(0.66, 0.78, y), low = step(0.6, 0.3, y) * 0.7, s = step(-0.13, 0.13, x); return [['chest', chest], ['hips', (1 - chest) * (1 - low)], ['l1', (1 - chest) * low * s], ['l0', (1 - chest) * low * (1 - s)]];
}
const KL = { hip: [null, 0, 0.24, 0], knee: ['hip', 0, -0.1, -0.004], foot: ['knee', 0, -0.3, -0.015] }, kinLeg = (x, y) => { const k = step(-0.06, -0.14, y), f = step(-0.27, -0.305, y); return [['hip', 1 - k], ['knee', k * (1 - f)], ['foot', k * f]]; };
export function rigKinjiro(keep, k) {
  const b = rig(keep, k.robe, KB, kinWeight); b.hold('chest').add(k.head, k.bundle); b.hold('e0').add(k.book); order(b, 'a0', 'a1'); const L = k.legs.map(l => rig(keep, l.children[0], KL, kinLeg));
  const s = springs(o => {
    b.hips.position.y = 0.62 + o.y; spine(o, b.hips, b.chest, k.head); const c = squat(o.y, 0.6);
    [0, 1].forEach(i => { const f = o[`l${i}f`] + c, n = o[`l${i}k`] + c * 2; swingArm(b['a' + i], o, i); b['e' + i].rotation.x = -o[`a${i}e`]; b['l' + i].rotation.x = -f * 0.9 - o.lean * 0.4; L[i].hip.position.y = 0.24 + o.y; L[i].hip.rotation.x = -f; L[i].knee.rotation.x = n; L[i].foot.rotation.x = f - n; });
  });
  return Object.assign(k, { bones: b, legBones: L, pose: s.pose, rest: s.rest });
}
