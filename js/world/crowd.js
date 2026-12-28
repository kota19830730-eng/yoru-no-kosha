// さいごに 集まる おばけたちと、朝の 外。1階の props1 が 使う。だれが 話すかは mysteries/kimi.js の v。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { makeGirl, makeJintai, makeWatcher, makeYotsuba } from './figures.js';
import * as M from './moves.js';
import { mesenView } from './mesen.js';
import { CROWD, WATCH, NEAR, EIGHTH, MESEN } from '../mysteries/kimi.js';

// 記ねんしゃしんの ときの ならび
const PHOTO = [[27.05, -1.5], [27.75, -1.05], [26.4, -0.85], [26.75, -1.75], [26.3, -1.95]];

const { scale } = M;
export function createCrowd(game, keep, root) {
  const v = game.mysteries.kimi.v, all = new THREE.Group(); all.visible = false; root.add(all);
  const mesh = (geo, mat, to) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; }, paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), ink = keep(new THREE.MeshBasicMaterial({ color: 0x14100e }));
  // maps＝[こわがる 顔, わらう 顔]
  const light = (maps, w, h) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(maps[0]), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); s.scale.set(w, h, 1); s.smile = keep(maps[1]); return s; };
  const who = CROWD.map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); all.add(g); return g; });

  // 0 ピアノの 女の子
  const girl = makeGirl(keep, { ghost: true }); who[0].add(girl.root);
  // 1 人体もけい（パーツは ぜんぶ ある）
  const jin = makeJintai(keep); who[1].add(jin.body);
  // 2 13だん目の だん。小さな 足で 立っている
  const step = batch().box([-0.42, 0.2, -0.16, 0.42, 0.5, 0.16], 0x6b767e).box([-0.42, 0.5, -0.16, 0.42, 0.506, 0.16], 0x87939b).box([-0.42, 0.47, 0.16, 0.42, 0.506, 0.166], 0x2c3234);
  for (const s of [-1, 1]) step.box([s * 0.2 - 0.035, 0.03, -0.04, s * 0.2 + 0.035, 0.2, 0.03], 0x4e5558).box([s * 0.2 - 0.05, 0, -0.05, s * 0.2 + 0.05, 0.05, 0.12], 0x3a4145);
  mesh(step.build(), paint, who[2]); const white = keep(new THREE.MeshBasicMaterial({ color: 0xd9d4c2 })), eyes = [];
  for (const s of [-1, 1]) { const e = mesh(new THREE.CircleGeometry(0.062, 20), white, who[2]); e.position.set(s * 0.12, 0.37, 0.168); const p = mesh(new THREE.CircleGeometry(0.026, 14), ink, who[2]); p.position.set(s * 0.12, 0.37, 0.171); eyes.push(p); }
  const mouth = mesh(new THREE.TorusGeometry(0.035, 0.007, 5, 14, Math.PI), ink, who[2]); mouth.position.set(0, 0.285, 0.168); mouth.rotation.z = Math.PI;
  // 3 本だなの うらに いた 子
  const orb = light([TX.spirit(true), TX.spirit()], 0.62, 0.62); who[3].add(orb);
  // 4 絵の 女の人（がくごと 来た）
  const W = 0.62, H = 0.79, frame = new THREE.Group(); who[4].add(frame); mesh(batch().box([-W / 2 - 0.03, -H / 2 - 0.03, -0.03, W / 2 + 0.03, H / 2 + 0.03, -0.002], 0x5a3d1c).build(), paint, frame);
  mesh(new THREE.PlaneGeometry(W, H), keep(new THREE.MeshLambertMaterial({ map: keep(TX.decals.portrait({ no: 4, blank: true, smile: game.state.is('ok_kao') })) })), frame);
  const ux = W / 312, uy = H / 396, look = [-22, 22].map(x => { const m = mesh(new THREE.CircleGeometry(6.8 * ux, 16), ink, frame); m.position.set(x * ux, 14 * uy, 0.004); return m; });

  // 6 見まわりの かげ。いちばん うしろ。おわりに ライトを 返して もらう
  const tall = new THREE.Group(), watcher = makeWatcher(keep), light1 = new THREE.Group(); tall.position.set(WATCH[0], 0, WATCH[1]); tall.add(watcher.root); all.add(tall); watcher.bones.hold('e1').add(light1);
  light1.position.set(0.382, 0.93, 0.25); light1.rotation.y = Math.PI; for (const [r0, r1, l, z, col] of [[0.024, 0.024, 0.15, 0.03, 0xc79a2c], [0.024, 0.038, 0.05, -0.068, 0x2b2b2e]]) { const m = mesh(new THREE.CylinderGeometry(r0, r1, l, 16), keep(new THREE.MeshLambertMaterial({ color: col })), light1); m.rotation.x = Math.PI / 2; m.position.z = z; }
  const lit = light([TX.halo(), TX.halo()], 0.34, 0.34); lit.position.z = -0.12; light1.add(lit); let nod = 0; const spot = [...WATCH];

  // 7 4階の 子（会った ときだけ）
  const four = game.state.is('eighth') && game.state.is('saved8') && makeYotsuba(keep); if (four) { four.root.position.set(EIGHTH[0], 0, EIGHTH[1]); all.add(four.root); } let jump = 0;

  // ---- 朝：とびらの むこうの けしきと、ゆかに さしこむ 光
  const sky = mesh(new THREE.CylinderGeometry(5, 5, 10, 40, 1, true, 0, Math.PI), keep(new THREE.MeshBasicMaterial({ map: keep(TX.dawn()), side: THREE.BackSide, fog: false })), root); sky.position.set(30.09, 1.8, 1.5); sky.visible = false;
  const flat = (geo, color, x, y, up) => { const m = mesh(geo, keep(new THREE.MeshBasicMaterial({ color, fog: false })), sky); m.rotation.x = up ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, y - 1.8, 0); };
  flat(new THREE.CircleGeometry(5, 40), 0x6d8fc0, 0, 6.79, true); flat(new THREE.PlaneGeometry(5, 10), 0xb79c7c, 2.52, 0.01); flat(new THREE.PlaneGeometry(4.9, 1.6), 0xe2c79c, 2.46, 0.016);
  const beam = mesh(new THREE.PlaneGeometry(5, 1.4), keep(new THREE.MeshBasicMaterial({ map: keep(TX.beam()), color: 0xffb768, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })), root); beam.rotation.x = -Math.PI / 2; beam.position.set(27.45, 0.012, 1.5); beam.visible = false;

  const mesen = mesenView(game, keep, root);
  let time = 0; const hops = who.map(() => 0);
  return dt => {
    mesen(dt); time += dt; all.visible = v.here; sky.visible = beam.visible = v.dawn > 0.31; beam.material.opacity = Math.max(0, v.dawn - 0.3) * 1.2;
    if (!v.here) return;
    const P = v.lens || (v.eyes >= 0 ? MESEN.at(v.eyes) : game.player), at = v.lens ? PHOTO : CROWD, K = Math.min(1, dt * 4), fear = v.calm ? 0 : 1;
    who.forEach((g, i) => {
      const talking = v.who === i || v.who === -1; hops[i] += ((talking ? 1 : 0) - hops[i]) * K;
      g.position.z = at[i][1]; g.position.x = at[i][0] + Math.sin(time * 31 + i * 2) * 0.008 * fear; g.position.y = Math.abs(Math.sin(time * 6 + i)) * 0.13 * hops[i];
      const want = Math.atan2(P.x - g.position.x, P.z - g.position.z); g.rotation.y += Math.atan2(Math.sin(want - g.rotation.y), Math.cos(want - g.rotation.y)) * Math.min(1, dt * 5);
    });
    if (v.calm) orb.material.map = orb.smile; girl.set(0.9, time);
    // こわがって いる ときは 手を むねに よせて ふるえ、なかよく なると 体を ゆらす。話す ときは みぶり
    { const say = i => { const q = hops[i], a = Math.sin(time * 5.2 + i), c = Math.sin(time * 3.4 + i); return { a0f: q * (0.55 + a * 0.3), a1f: q * (0.7 - a * 0.35), a0e: q * (0.8 + c * 0.3), a1e: q * (0.75 - c * 0.35), a0o: q * 0.12, a1o: q * 0.12, twist: q * c * 0.14, hx: q * a * 0.07 }; }, sway = (i, k = 1) => ({ side: Math.sin(time * 1.6 + i) * 0.07 * k, hipZ: -Math.sin(time * 1.6 + i) * 0.05 * k, a0f: Math.sin(time * 1.6 + i) * 0.14 * k, a1f: -Math.sin(time * 1.6 + i) * 0.14 * k });
      girl.pose(fear ? M.blend(M.GIRL.stand, M.GIRL.shock, 0.62 * (1 - hops[0])) : { lean: 0.04, a0e: 0.2, a1e: 0.2, a0c: 0.3, a1c: 0.3 }, M.add(M.breathe(time), fear ? M.shiver(time, 0.8) : sway(0), say(0), { hz: Math.sin(time * 1.1) * 0.06 }), dt);
      jin.pose(v.lens && game.state.is('ok_jin') ? { ...M.JIN_POSE[3] } : fear ? { a0f: 0.5, a1f: 0.5, a0t: 0.5, a1t: 0.5, a0e: 1.9, a1e: 1.9, lean: 0.08, y: -0.03 } : { a1f: 0.1 }, M.add(fear ? M.shiver(time, 1.4) : sway(1, 1.2), scale(say(1), fear ? 0.4 : 1), { hz: v.calm ? Math.sin(time * 1.6) * 0.1 : 0 }), dt); } girl.faces[0].visible = !v.calm; girl.faces[1].visible = v.calm;
    mouth.visible = v.calm; jin.faces[0].visible = !v.calm; jin.faces[1].visible = v.calm;
    orb.position.y = 1.62 + Math.sin(time * 1.5) * 0.07; frame.position.y = 1.22 + Math.sin(time * 1.1 + 2) * 0.05; frame.rotation.z = Math.sin(time * 0.9) * 0.04; girl.root.position.y = 0.08 + Math.sin(time * 1.2 + 1) * 0.04;
    { const talking = v.who === 6 || v.who === -1, aim = v.lens ? [27.8, -1.72] : v.near ? NEAR : WATCH, to = spot.map((q, i) => spot[i] += (aim[i] - q) * (v.lens ? 1 : Math.min(1, dt * 2.5))), yaw = Math.atan2(P.x - to[0], P.z - to[1]); nod += ((talking ? 1 : 0) - nod) * K; tall.position.set(to[0] + Math.sin(time * 27) * 0.006 * fear, Math.sin(time * 3.2) * 0.035 * nod, to[1]); tall.rotation.y += Math.atan2(Math.sin(yaw - tall.rotation.y), Math.cos(yaw - tall.rotation.y)) * Math.min(1, dt * 5); tall.rotation.z = Math.sin(time * 1.3) * 0.03 * (v.calm ? 1 : 0.3); watcher.set(1, time); { const walk = Math.min(1, Math.hypot(aim[0] - to[0], aim[1] - to[1]) * 1.6), has = v.torch || v.lens ? 1 : 0; watcher.pose({ ...M.KAGE.walk, a1f: 0.1 + 0.55 * has + 0.4 * nod * (1 - has), a1e: 0.5 * has + 0.5 * nod * (1 - has), a1c: 0.12 + 0.5 * has, hx: 0.16, a0f: 0.25 }, M.add(M.breathe(time, 1.3), M.scale(M.trudge(time * 1.5), walk), { hx: Math.sin(time * 3.2) * 0.07 * nod, lean: Math.sin(time * 3.2) * 0.03 * nod, a1f: Math.sin(time * 2.6) * 0.14 * nod * (1 - has) }), dt); } light1.visible = v.torch || !!v.lens; }
    if (four) { const at = v.lens ? [27.15, -0.1] : EIGHTH, o = four.root; jump += ((v.who === 7 || v.who === -1 ? 1 : 0) - jump) * K; o.position.set(at[0], Math.abs(Math.sin(time * 6 + 7)) * 0.1 * jump, at[1]); const yaw = Math.atan2(P.x - at[0], P.z - at[1]); o.rotation.y += Math.atan2(Math.sin(yaw - o.rotation.y), Math.cos(yaw - o.rotation.y)) * Math.min(1, dt * 5); four.stand(time, 1, v.calm); }
    const blink = Math.sin(time * 0.9) > 0.985 ? 0.1 : 1; for (const e of [...eyes, ...look]) e.scale.y = blink;
  };
}
