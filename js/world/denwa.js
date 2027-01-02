// 先生の へやの 黒い 電話（ダイヤル式）。本体・ダイヤル・じゅわき・コードを べつべつに 動かす。何が 起きて いるかは mysteries/frights.js の createPhone の v を 見る。
import * as THREE from 'three';
import { batch } from './builder.js';
import { MEN } from './sozai.js';

const { PI, sin, cos, abs, sign, max, min, exp } = Math, K = 0x17181b, soft = k => { k = max(0, min(1, k)); return k * k * (3 - 2 * k); };
export function phoneView(game, data, keep, root) {
  const v = game.mysteries.phone.v, gloss = keep(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x8a8f96, shininess: 90 })), g = new THREE.Group(); g.position.set(...data.phone); root.add(g); const mesh = (b, to) => { const m = new THREE.Mesh(keep(b.build()), gloss); m.castShadow = m.receiveShadow = true; to.add(m); return m; };
  // 本体
  const sq = c => sign(c) * Math.pow(abs(c), 0.45), A = [1, 1.02, 0.98, 0.86, 0.72, 0.66, 0.6, 0], B = [0, 0.012, 0.03, 0.055, 0.075, 0.084, 0.088, 0.088], body = batch().grid(24, 7, (u, w) => { const a = u * 2 * PI, i = Math.round(w * 7); return [sq(cos(a)) * 0.095 * A[i], B[i], sq(sin(a)) * 0.085 * A[i]]; }, K, MEN.flat, 0, true); for (const s of [-1, 1]) body.box([s * 0.045 - 0.008, 0.08, -0.045, s * 0.045 + 0.008, 0.112, -0.005], K, 0.004); for (const s of [-0.006, 0.006]) body.box([-0.03, 0.094, -0.025 + s - 0.002, 0.03, 0.101, -0.025 + s + 0.002], 0x8b949c, 0.001); mesh(body, g);
  // ダイヤル：ななめの 面に 立てて、まん中で まわす
  const face = new THREE.Group(); face.position.set(0, 0.0745, 0.0565); face.rotation.x = -0.76; g.add(face); const disc = (b, x, y, R, z, c, n) => b.grid(n, 1, (u, w) => [x + cos(u * 2 * PI) * R * w, y + sin(u * 2 * PI) * R * w, z], c, MEN.flat, 0, true);
  const plate = disc(batch(), 0, 0, 0.05, 0.001, 0xd8d2c0, 24); for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.5; disc(plate, cos(a) * 0.034, sin(a) * 0.034, 0.0026, 0.0022, K, 7); } mesh(plate, face); // 数字の 点
  const dial = new THREE.Group(); face.add(dial); const ring = batch(); ring.grid(40, 2, (u, w) => { const a = u * 2 * PI, R = [0.0475, 0.0465, 0.0265][Math.round(w * 2)]; return [cos(a) * R, sin(a) * R, [0.002, 0.0045, 0.0045][Math.round(w * 2)]]; }, 0x8f979d, MEN.flat, 0, true); disc(ring, 0, 0, 0.0265, 0.0046, 0x8f979d, 22); disc(ring, 0, 0, 0.0165, 0.0062, 0xd8cfb4, 16); for (let i = 0; i < 10; i++) { const a = 0.9 + i * 0.5; disc(ring, cos(a) * 0.0365, sin(a) * 0.0365, 0.0066, 0.0052, 0x0d0e10, 10); } mesh(ring, dial);
  const stop = batch(); stop.pipe([0.030, -0.034, 0.003], [0.041, -0.046, 0.009], 0.0022, 0xa9b0b4, 6); mesh(stop, face);
  // じゅわき：まん中が もとの 場所
  const hand = new THREE.Group(), HOME = new THREE.Vector3(0, 0.118, -0.025); hand.position.copy(HOME); g.add(hand); const h = batch(); let p = null; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1, q = [u * 0.105, 0.012 - u * u * 0.014, 0]; if (p) h.pipe(p, q, 0.0125 - 0.002 * (1 - u * u), K, 12); p = q; } for (const s of [-1, 1]) { h.lathe([s * 0.1, -0.03, 0], [[0, 0.002], [0.024, 0], [0.031, 0.003], [0.033, 0.014], [0.021, 0.036], [0, 0.042]], K, 18); for (let i = 0; i < 6; i++) h.disc([s * 0.1 + cos(i * 1.047) * 0.012, -0.0303, sin(i * 1.047) * 0.012], 'y', 0.0024, 0x050506, 6); } mesh(h, hand);
  // くるくるの コード：本体の うしろから じゅわきの はしへ。動いた ときだけ 作りなおす
  const N = 150, S = 4, pos = new Float32Array((N + 1) * S * 3), nor = new Float32Array((N + 1) * S * 3), idx = [], cg = keep(new THREE.BufferGeometry()); for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = i * S + j, b = i * S + (j + 1) % S; idx.push(a, a + S, b, b, a + S, b + S); } cg.setIndex(idx); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); const cord = new THREE.Mesh(cg, keep(new THREE.MeshPhongMaterial({ color: K, specular: 0x555a60, shininess: 50, side: THREE.DoubleSide }))); cord.frustumCulled = false; g.add(cord);
  const from = new THREE.Vector3(-0.085, 0.02, -0.06), to = new THREE.Vector3(), q = new THREE.Vector3(), t0 = new THREE.Vector3(), prev = new THREE.Vector3(), sag = new THREE.Vector3(); let last = -1;
  const draw = () => {
    to.set(-0.1, -0.022, 0).applyQuaternion(hand.quaternion).add(hand.position); const key = to.x * 7 + to.y * 13 + to.z * 31; if (abs(key - last) < 1e-5) return; last = key; const far = from.distanceTo(to), slack = max(0.02, 0.11 - far * 0.25); sag.set(-slack * 1.2, 0, 0);
    const at = (u, out) => { const e = 4 * u * (1 - u), a = u * 30 * 2 * PI, R = 0.0062 * min(1, u * 12, (1 - u) * 12); out.lerpVectors(from, to, u).addScaledVector(sag, e); out.y = max(0.006, out.y - e * slack * 0.9) + sin(a) * R; out.x += cos(a) * R * 0.6; out.z += cos(a) * R * 0.8; return out; }; at(0, prev);
    for (let i = 0; i <= N; i++) { at(i / N, q); t0.copy(q).sub(prev); prev.copy(q); for (let j = 0; j < S; j++) { const a = j / S * 2 * PI, k = (i * S + j) * 3, x = cos(a), y = sin(a), z = abs(t0.x) > abs(t0.z) ? x : 0, xx = z ? 0 : x; pos[k] = q.x + xx * 0.0019; pos[k + 1] = q.y + y * 0.0019; pos[k + 2] = q.z + z * 0.0019; nor[k] = xx; nor[k + 1] = y; nor[k + 2] = z; } } cg.attributes.position.needsUpdate = cg.attributes.normal.needsUpdate = true;
  };
  let time = 0, lift = 0, fall = 0, turn = 0; const ear = new THREE.Vector3(), side = new THREE.Vector3(), E = new THREE.Euler(), Q = new THREE.Quaternion(), I = new THREE.Quaternion();
  return dt => {
    time += dt; const t = v.t, bell = t >= 0 && (t < 0.62 || t > 0.75 && t < 1.38) ? 1 : 0, j = bell * (v.off ? 0 : 1); lift += ((v.talk ? 1 : 0) - lift) * min(1, dt * (v.talk ? 5 : 9)); if (lift < 0.002) lift = 0; fall = v.off ? fall + dt : max(0, fall - dt * 4);
    g.rotation.y = -0.18 + j * sin(time * 67) * 0.006; g.position.y = data.phone[1] + j * abs(sin(time * 83)) * 0.0012;
    // ダイヤル：指も ないのに 下まで まわり、ジーッと もどる
    const spin = t > 1.45 && t < 2.55 ? (t < 1.85 ? soft((t - 1.45) / 0.4) : 1 - (t - 1.85) / 0.7) : 0; turn += (spin * 4.4 - turn) * min(1, dt * 24); dial.rotation.z = -turn;
    // もとの 場所（ベルで はねる）→ 耳へ → はずれて つくえに ころがる
    hand.position.copy(HOME); hand.position.y += j * abs(sin(time * 74)) * 0.006; E.set(j * sin(time * 91) * 0.03, 0, j * sin(time * 62) * 0.045); Q.setFromEuler(E);
    if (lift) { ear.set(game.player.x, 1.27, game.player.z).sub(g.position); ear.applyAxisAngle(THREE.Object3D.DEFAULT_UP, -g.rotation.y); const d = Math.hypot(ear.x, ear.z) || 1; side.set(ear.z / d, 0, -ear.x / d); ear.multiplyScalar(0.62).addScaledVector(side, 0.16); const k = soft(lift); hand.position.lerp(ear, k); I.setFromEuler(E.set(0.5, Math.atan2(ear.x, ear.z) + 0.5, 1.15 + sin(time * 1.4) * 0.02)); Q.slerp(I, k); }
    if (fall) { const k = min(1, fall / 0.34), b = fall > 0.34 ? abs(sin((fall - 0.34) * 11)) * 0.035 * exp(-(fall - 0.34) * 5) : 0, r = fall > 0.34 ? sin((fall - 0.34) * 7) * 0.25 * exp(-(fall - 0.34) * 1.6) : 0; hand.position.x += 0.17 * k; hand.position.z += 0.07 * k; hand.position.y = (0.118 + 0.07 * sin(k * PI)) * (1 - k * k) + 0.034 * k * k + b; I.setFromEuler(E.set(PI * k, 0.7 * k + r, 0)); Q.multiply(I); }
    hand.quaternion.copy(Q); draw();
  };
}
