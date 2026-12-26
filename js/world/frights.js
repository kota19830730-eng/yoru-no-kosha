// びっくり演出の 見せ方（mysteries/frights.js の v を 見る だけ）。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { GIRL, HAND, CURTAIN } from '../mysteries/frights.js';

// 3階：ろうかの おくの 人かげ
export function girlView(game, keep, root) {
  const v = game.mysteries.girl.v, m = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.girl()), color: 0x93a6c6, transparent: true, depthWrite: false, fog: false, opacity: 0 }))); m.scale.set(0.8, 1.6, 1); m.position.set(GIRL[0], 0.8, GIRL[1]); root.add(m); let k = 0, time = 0; const maps = v.wave ? [1, 2].map(n => keep(TX.girl(n))) : null;
  return dt => { if (maps) m.material.map = maps[(time += dt) * 2.2 % 2 | 0]; k += ((v.here ? 1 : 0) - k) * Math.min(1, dt * (v.here ? 1.5 : 7)); m.visible = k > 0.01; m.material.opacity = k; if (!v.here) m.position.x -= dt * k * 2; };
}
// 2階：まどの 白い 手形
export function handView(game, keep, root) {
  const v = game.mysteries.hand.v, m = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.74, 0.5)), keep(new THREE.MeshBasicMaterial({ map: keep(TX.hands()), transparent: true, depthWrite: false, opacity: 0.8 }))); m.position.set(...HAND); m.rotation.y = Math.PI; m.renderOrder = 3; root.add(m);
  return () => { m.visible = v.shown; };
}
// 1階：カーテン。左へ よせられて 開く
export function curtainView(game, keep, root, data) {
  const v = game.mysteries.curtain.v, C = CURTAIN, b = batch(); for (let i = 0; i < C.n; i++) b.box([i * C.w, 0.32, (i % 2) * 0.03, (i + 1) * C.w, 2.1, 0.03 + (i % 2) * 0.03], 0xc3cac6);
  const m = new THREE.Mesh(keep(b.build()), keep(new THREE.MeshLambertMaterial({ vertexColors: true }))); m.position.set(C.x, 0, C.z); root.add(m); let time = 0;
  const cloth = data.things.find(t => t.id === 'hankachi'), h = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.26, 0.26)), keep(new THREE.MeshLambertMaterial({ map: keep(TX.hanky()) }))); h.rotation.set(-Math.PI / 2, 0, 0.5); h.position.set(5.24, 0.608, -5.16); root.add(h);
  return dt => { h.visible = !cloth.hidden; const k = 1 - (1 - v.k) ** 3; m.scale.x = 1 - k * 0.8; if (v.open) time += dt; m.rotation.x = v.open ? Math.sin(time * 7) * 0.07 * Math.max(0, 1 - time / 1.6) : 0; };
}
// 3階：見まわりの かげ。ぼうしの 大きな 人と、手に さげた 小さな 明かり
export function patrolView(game, keep, root) {
  const v = game.mysteries.patrol.v, g = new THREE.Group(); root.add(g);
  const man = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.watcher()), transparent: true, depthWrite: false, fog: false, opacity: 0 }))); man.scale.set(1.25, 2.5, 1); man.position.y = 1.25; man.renderOrder = 4; g.add(man);
  const lamp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xffb35c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }))); lamp.scale.set(1.5, 1.5, 1); lamp.renderOrder = 5; g.add(lamp); let time = 0;
  return dt => {
    g.visible = v.k > 0.01; if (!g.visible) return; time += dt; const p = game.player, walk = v.mode === 'walk' ? 1 : 0, lean = v.mode === 'look' ? 1 : 0;
    g.position.set(v.x, Math.abs(Math.sin(time * 4.4)) * 0.035 * walk, v.z); man.material.opacity = v.k; man.material.rotation = Math.sin(time * 4.4) * 0.025 * walk + lean * 0.06; man.scale.y = 2.5 - lean * 0.12;
    // 明かりは かげの 右手（見る 人から 見て 左）に ある
    const far = Math.hypot(p.x - v.x, p.z - v.z) || 1, rx = (p.z - v.z) / far, rz = -(p.x - v.x) / far; lamp.position.set(-rx * 0.44 + (p.x - v.x) / far * 0.1, 0.7 + Math.sin(time * 4.4) * 0.03 * walk, -rz * 0.44 + (p.z - v.z) / far * 0.1); lamp.material.opacity = v.k * (0.75 + Math.sin(time * 2.3) * 0.08);
  };
}
// 2階：石こうの 人。長い 服の 白い 像。目の ところだけ 暗い
export function statueView(game, keep, root) {
  const v = game.mysteries.statue.v, man = new THREE.Group(), white = keep(new THREE.MeshLambertMaterial({ color: 0xc6c1b4 })), dark = keep(new THREE.MeshLambertMaterial({ color: 0x17150f })), base = keep(new THREE.MeshLambertMaterial({ color: 0x6f6b60 })); root.add(man);
  const mesh = (geo, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; };
  mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.07, 20), base, man, 0, 0.035);
  const robe = [[0.001, 0.07], [0.215, 0.07], [0.2, 0.2], [0.165, 0.55], [0.135, 0.82], [0.165, 1.08], [0.175, 1.2], [0.12, 1.29], [0.055, 1.33], [0.05, 1.38], [0.001, 1.39]].map(q => new THREE.Vector2(...q)); mesh(new THREE.LatheGeometry(robe, 22), white, man).scale.z = 0.78;
  const fold = batch(); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.3; fold.box([Math.sin(a) * 0.17 - 0.008, 0.09, Math.cos(a) * 0.135, Math.sin(a) * 0.17 + 0.008, 0.74, Math.cos(a) * 0.135 + 0.022], 0xffffff); } mesh(fold.build(), white, man);
  const head = new THREE.Group(); head.position.y = 1.5; man.add(head); mesh(new THREE.SphereGeometry(0.115, 20, 16), white, head).scale.set(0.9, 1.15, 0.96);
  // 頭から かたまでの ベール（前だけ あいている）と、ほおの ひび
  const veil = [[0.004, 0.158], [0.06, 0.15], [0.105, 0.115], [0.132, 0.05], [0.14, -0.04], [0.15, -0.14], [0.19, -0.26], [0.235, -0.4], [0.25, -0.52]].map(q => new THREE.Vector2(...q)), cloth = keep(new THREE.MeshLambertMaterial({ color: 0xa9a498, side: THREE.DoubleSide })); mesh(new THREE.LatheGeometry(veil, 26, 0.62, Math.PI * 2 - 1.24), cloth, head, 0, 0, -0.012).scale.z = 0.94;
  const crack = batch(); for (const [x, y, w, h] of [[0.044, -0.03, 0.004, 0.034], [0.049, -0.056, 0.004, 0.026], [0.041, -0.078, 0.004, 0.024], [-0.043, -0.024, 0.004, 0.022]]) crack.box([x, y - h / 2, 0.06, x + w, y + h / 2, 0.112 - Math.abs(y) * 0.12], 0xffffff); mesh(crack.build(), dark, head);
  const nose = mesh(new THREE.ConeGeometry(0.018, 0.055, 6), white, head, 0, -0.005, 0.112); nose.rotation.x = 0.15; for (const s of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.024, 12, 10), dark, head, s * 0.041, 0.016, 0.092); e.scale.set(1.05, 1.25, 0.5); } mesh(new THREE.BoxGeometry(0.036, 0.007, 0.01), dark, head, 0, -0.055, 0.1);
  // うで：はじめは さげている。動きだすと 前へ のばす
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.165, 1.2, 0); man.add(a); const u = mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.52, 10), white, a, 0, -0.25); u.scale.z = 0.95; mesh(new THREE.SphereGeometry(0.044, 10, 8), white, a, 0, -0.53).scale.set(0.75, 1.3, 0.5); a.rotation.z = s * 0.1; return a; });
  return () => { man.position.set(v.x, 0, v.z); man.rotation.y = v.yaw; const near = game.options.scare && v.awake ? Math.max(0, Math.min(1, (5 - Math.hypot(game.player.x - v.x, game.player.z - v.z)) / 3)) : 0; v.reach = v.moving ? near : v.reach || 0; for (const a of arms) a.rotation.x = -1.35 * v.reach; head.rotation.x = 0.12 * v.reach; };
}
