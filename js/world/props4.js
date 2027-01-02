// 4階の うごく物：はんたいに 回る 時計・1字の 紙・ランドセル・きゅう食・ワゴンを おす 子・名前を よばれた 子。何が 起きたかは 旗と mysteries/yotsuba.js の v を 見る。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { shape, aged, shadow } from './clay.js';
import { makeYotsuba } from './figures.js';
import { lunge } from './frights.js';
import { hideView } from './hideview.js';
import { kyushokuView } from './tsukamaru.js';
import { FUDA, KANA } from '../mysteries/yotsuba.js';
import { tsureteView } from './noboriview.js';
import { T } from '../text/ja.js';

const ease = k => k * k * (3 - 2 * k), turnTo = (o, yaw, k) => { o.rotation.y += Math.atan2(Math.sin(yaw - o.rotation.y), Math.cos(yaw - o.rotation.y)) * k; };

// きゅう食の ワゴン（+z へ すすむ）。大きな なべ 2つ・おさらの 山・おぼん
export function makeWagon(keep) {
  const root = new THREE.Group(), steel = keep(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x9fb0c0, shininess: 60 })), b = batch(), S = 0x7f8a92, D = 0x59636b;
  for (const x of [-0.27, 0.25]) for (const z of [-0.42, 0.4]) { b.box([x, 0.1, z, x + 0.022, 0.86, z + 0.022], S); b.box([x - 0.004, 0.02, z - 0.03, x + 0.026, 0.1, z + 0.05], 0x1c1f24); }
  for (const y of [0.2, 0.62]) { b.box([-0.28, y, -0.43, 0.28, y + 0.018, 0.43], S); for (const [x0, z0, x1, z1] of [[-0.28, -0.43, -0.27, 0.43], [0.27, -0.43, 0.28, 0.43], [-0.28, 0.42, 0.28, 0.43], [-0.28, -0.43, 0.28, -0.42]]) b.box([x0, y, z0, x1, y + 0.075, z1], D); }
  b.box([-0.27, 0.86, -0.5, 0.272, 0.882, -0.478], S); for (const x of [-0.27, 0.25]) b.box([x, 0.86, -0.49, x + 0.022, 0.882, -0.4], S);
  for (let i = 0; i < 7; i++) b.box([-0.24, 0.222 + i * 0.022, 0.02, 0.24, 0.236 + i * 0.022, 0.38], i % 2 ? 0xa9a48f : 0x8f8b78); // おぼん
  root.add(new THREE.Mesh(keep(b.build()), steel));
  const pot = keep(new THREE.MeshPhongMaterial({ color: 0x858f96, specular: 0xaebcc8, shininess: 70 })), plate = keep(new THREE.MeshPhongMaterial({ color: 0xbdb8a6, specular: 0x444444, shininess: 40 })), lathe = (pts, m, x, y, z) => { const q = new THREE.Mesh(keep(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 28)), m); q.position.set(x, y, z); root.add(q); return q; };
  const lid = [[0, 0.262], [0.02, 0.262], [0.024, 0.245], [0.01, 0.232], [0.09, 0.222], [0.137, 0.2], [0.139, 0.19], [0.128, 0.19], [0.128, 0.012], [0.12, 0], [0, 0]].reverse();
  lathe(lid, pot, -0.06, 0.638, 0.2); lathe(lid, pot, 0.07, 0.638, -0.12).scale.set(0.86, 0.8, 0.86);
  const dishes = [[0, 0]]; for (let i = 0; i < 9; i++) dishes.push([0.05, i * 0.017], [0.088, 0.013 + i * 0.017], [0.086, 0.016 + i * 0.017], [0.06, 0.012 + i * 0.017]); dishes.push([0, 0.15]); lathe(dishes, plate, -0.13, 0.638, -0.3);
  shadow(keep, root, 0.8, 1.15, 0.8); return root;
}

export function createProps4(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, rush = !!game.mysteries.tsurete, { yotsuba = { got: () => true }, wagon } = game.mysteries, is = f => game.state.is(f);
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; }, paint = keep(aged(new THREE.MeshLambertMaterial({ vertexColors: true }), { grain: 1, k: 0.35 })), hides = hideView(game, keep, root, data);

  // ---- 時計：はりが はんたいに 回る
  const ink = keep(new THREE.MeshLambertMaterial({ color: 0x23262b })), hands = data.clocks.map(([x, y, z]) => {
    const g = new THREE.Group(); g.position.set(x - 0.008, y, z); g.rotation.y = -Math.PI / 2; root.add(g);
    return [[0.085, 0.015], [0.135, 0.01], [0.15, 0.004]].map(([l, w], i) => { const q = new THREE.Group(), m = mesh(new THREE.PlaneGeometry(w, l), ink, q); m.position.set(0, l / 2 - 0.012, i * 0.002); g.add(q); return q; });
  });

  // ---- 名前の ない ランドセル（ロッカーの たな）
  const bag = mesh(shape('kidBag'), keep(aged(new THREE.MeshPhongMaterial({ color: 0x4e211b, specular: 0x3a2a26, shininess: 34 }), { k: 0.5, men: 8 }))); { bag.geometry.computeBoundingBox(); const q = bag.geometry.boundingBox, s = 1.12; bag.rotation.y = -Math.PI / 2; bag.scale.setScalar(s); const c = q.getCenter(new THREE.Vector3()); bag.position.set(16.475 + q.min.z * s, 1.135 - q.min.y * s, -3.15 - c.x * s); }

  // ---- 1人ぶんの きゅう食
  { const L = [19.3, 0.7, -4.2], b = batch().box([-0.17, 0, -0.23, 0.17, 0.008, 0.23], 0x8a7a55); for (const [a, c] of [[[-0.17, 0, -0.23, 0.17, 0.018, -0.222]], [[-0.17, 0, 0.222, 0.17, 0.018, 0.23]], [[-0.17, 0, -0.23, -0.162, 0.018, 0.23]], [[0.162, 0, -0.23, 0.17, 0.018, 0.23]]]) b.box(a, 0x6d5f40);
    const g = new THREE.Group(); g.position.set(...L); root.add(g); mesh(b.build(), paint, g); const white = keep(new THREE.MeshPhongMaterial({ color: 0xcfcab8, specular: 0x555555, shininess: 40 }));
    const bowl = (x, z, r, color) => { const o = mesh(new THREE.LatheGeometry([[0, 0.004], [r * 0.5, 0.004], [r * 0.9, r * 0.36], [r, r * 0.72], [r * 0.93, r * 0.72], [r * 0.8, r * 0.36], [0, r * 0.2]].map(p => new THREE.Vector2(...p)), 26), white, g); o.position.set(x, 0.008, z); const s = mesh(new THREE.CircleGeometry(r * 0.88, 24), keep(new THREE.MeshPhongMaterial({ color, specular: 0x777777, shininess: 50 })), g); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.008 + r * 0.56, z); };
    bowl(0.075, 0.12, 0.07, 0xb98a4a); bowl(0.075, -0.05, 0.058, 0x8c4a2c);
    const bread = mesh(new THREE.SphereGeometry(0.052, 22, 14), keep(new THREE.MeshLambertMaterial({ color: 0xa8713a })), g); bread.scale.set(0.8, 0.62, 1.5); bread.position.set(-0.075, 0.038, 0.1);
    const milk = mesh(new THREE.LatheGeometry([[0, 0], [0.026, 0], [0.027, 0.07], [0.017, 0.092], [0.018, 0.108], [0, 0.108]].map(p => new THREE.Vector2(...p)), 18), white, g); milk.position.set(0.1, 0.008, -0.175); }

  // ---- 1字の 紙
  const fu = Object.fromEntries(FUDA.map((id, i) => { const m = mesh(new THREE.PlaneGeometry(0.15, 0.15), keep(new THREE.MeshLambertMaterial({ map: keep(TX.decals.fuda({ n: i + 1, text: KANA[id] })), transparent: true, emissive: 0x2a2619 }))); return [id, m]; }));
  fu.ba.position.set(16.484, 1.25, -3.12); fu.ba.rotation.y = Math.PI / 2; fu.tsu.position.set(16.105, 1.5, -1.24); fu.tsu.rotation.set(0, Math.PI / 2, 0); fu.yo.position.set(19.225, 0.722, -4.31); fu.yo.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + 0.2);

  // ---- 入れない 教室の 名ふだ（とびらと いっしょに うごく）
  const names = [false, true].map(on => keep(new THREE.MeshLambertMaterial({ map: keep(TX.decals.nameplate({ name: on ? T.plateName : '' })) }))), plates = ['B1', 'B2'].map(id => { const d = game.doors[id], m = mesh(new THREE.PlaneGeometry(0.42, 0.21), names[0]), x = (d.closed[0] + d.closed[2]) / 2; m.position.set(x, 1.05, d.closed[3] + 0.012); return { d, m, x }; });

  // ---- 8つめの 子：ワゴンを おす すがたと、名前を よばれた すがた
  const escort = rush && tsureteView(game, data, keep, root), names4 = () => { for (const { d, m, x } of plates) { m.position.x = x + d.leaves[0].slide * ease(d.t || 0); m.material = names[1]; } };
  if (rush) { let t = 0; for (const id of FUDA) fu[id].visible = false; return { root, update(dt) { t += dt; hides(); hands.forEach(([a, b, c], i) => { const k = t * 3 + i * 9; c.rotation.z = k * 0.7; b.rotation.z = -44 * Math.PI / 30 + k * 0.05; a.rotation.z = -4.73 * Math.PI / 6 + k * 0.05 / 12; }); names4(); escort(dt, t); }, dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } }; } // 2周目の おわり
  const pusher = makeYotsuba(keep), push = new THREE.Group(), cart = makeWagon(keep); cart.position.z = 0.66; push.add(pusher.root, cart); push.visible = false; root.add(push); const meal = kyushokuView(game, keep, cart);
  const kid = makeYotsuba(keep); kid.root.visible = false; root.add(kid.root);
  // よそう：右手を 上げて おろす
  const serve = () => { const { t, K } = wagon.scene.v, q = K.scoops.map(s => (t - s + 0.35) / 0.5).find(u => u > 0 && u < 1), a = q === undefined ? 0 : Math.sin(q * Math.PI); for (const s of [0, 1]) { pusher.k.leg(s, 0, 0); pusher.k.arm(s, 0.92 + (s ? a * 0.75 : 0), 0.1, 0.42 + (s ? a * 0.5 : 0)); } pusher.root.position.y = 0; };
  let time = 0, walk = 0, was = false;
  return { root,
    update(dt) {
      time += dt; hides(); hands.forEach(([a, b, c], i) => { const k = time + i * 9; c.rotation.z = Math.floor(k) * Math.PI / 30 + ease(Math.min(1, (k % 1) * 6)) * Math.PI / 30; b.rotation.z = -44 * Math.PI / 30 + k * 0.05; a.rotation.z = -4.73 * Math.PI / 6 + k * 0.05 / 12; });
      for (const id of FUDA) fu[id].visible = !yotsuba.got(id);
      for (const { d, m, x } of plates) { m.position.x = x + d.leaves[0].slide * ease(d.t || 0); m.material = names[+is('called')]; }
      const w = wagon.v; const show = w.mode === 'show'; const grab = lunge(game, 'cart', w.x, w.z, 1.75, 4.2); push.visible = w.mode === 'roll' || show || !!grab; meal(time);
      if (push.visible) { push.position.set(grab ? grab[0] : w.x, 0, grab ? grab[1] : w.z); push.rotation.y = grab ? Math.atan2(game.player.x - w.x, game.player.z - w.z) : w.dir * Math.PI / 2; if (!show) walk += dt * (grab ? 16 : 9); pusher.push(walk, show ? 0 : Math.min(1, w.seen * 5), grab ? grab[2] : 0); if (show) serve(); const a = Math.atan2(game.player.x - w.x, game.player.z - w.z) - push.rotation.y, q = Math.atan2(Math.sin(a), Math.cos(a)); pusher.k.bones.head.rotation.set(0.05, Math.max(-1.15, Math.min(1.15, q)) * Math.min(1, w.seen * 4 + 0.15), Math.sin(time * 1.3) * 0.05 + (show ? 0 : Math.min(1, w.seen * 5) * 0.34)); cart.rotation.z = Math.sin(walk * 2.3) * 0.006; cart.position.y = Math.abs(Math.sin(walk * 1.7)) * 0.006; }
      const v = yotsuba.v; kid.root.visible = v.show; if (!v.show) { was = false; return; }
      kid.root.position.set(v.x, 0, v.z); if (!was) { kid.root.rotation.y = v.yaw; was = true; } turnTo(kid.root, v.yaw, Math.min(1, dt * 5)); kid.stand(time, v.soft, v.calm);
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
