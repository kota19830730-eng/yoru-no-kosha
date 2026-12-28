// びっくり演出の 見せ方（mysteries/frights.js の v を 見る だけ）。
import * as THREE from 'three';
import * as TX from './textures.js';
import { makeGirl, makeStatue, makeWatcher, wavingArm } from './figures.js';
import { kageView, ekakiView } from './tsukamaru.js';
import { batch } from './builder.js';
import { HAND_AT, CURTAIN } from '../mysteries/frights.js';

// 3階：ろうかの おくの 人かげ。かみで 顔が 見えない。2周目は 手を ふる
export function girlView(game, keep, root) {
  const v = game.mysteries.girl.v, m = makeGirl(keep, { glow: 2.4 }), g = m.root; g.position.set(v.at[0], 0, v.at[1]); root.add(g); const bye = wavingArm(keep, m); let k = 0, time = 0, up = 0;
  return dt => {
    time += dt; k += ((v.here ? 1 : 0) - k) * Math.min(1, dt * (v.here ? 1.5 : 7)); m.set(k, time); if (!g.visible) return; if (!v.here) g.position.x -= dt * k * 2;
    g.rotation.y = Math.atan2(game.player.x - g.position.x, game.player.z - g.position.z); m.head.rotation.set(0.2, 0, v.wave ? 0.1 : 0.16 + Math.sin(time * 0.7) * 0.03);
    up = v.wave ? Math.min(1, up + dt / 0.6) : 0; bye(up, time * 8);
  };
}
// 2階：まどの 白い 手形
export function handView(game, keep, root) {
  const v = game.mysteries.hand.v, m = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.74, 0.5)), keep(new THREE.MeshBasicMaterial({ map: keep(TX.hands()), transparent: true, depthWrite: false, opacity: 0.8 }))); m.position.set(v.x, ...HAND_AT); m.rotation.y = Math.PI; m.renderOrder = 3; root.add(m);
  return () => { m.visible = v.shown; };
}
// 1階：カーテン。左へ よせられて 開く
export function curtainView(game, keep, root, data) {
  const v = game.mysteries.curtain.v, C = CURTAIN, b = batch(); for (let i = 0; i < C.n; i++) b.box([i * C.w, 0.32, (i % 2) * 0.03, (i + 1) * C.w, 2.1, 0.03 + (i % 2) * 0.03], 0xc3cac6);
  const m = new THREE.Mesh(keep(b.build()), keep(new THREE.MeshLambertMaterial({ vertexColors: true }))); m.position.set(C.x, 0, C.z); root.add(m); let time = 0;
  const cloth = data.things.find(t => t.id === 'hankachi'), h = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.26, 0.26)), keep(new THREE.MeshLambertMaterial({ map: keep(TX.hanky()) }))); h.rotation.set(-Math.PI / 2, 0, 0.5); h.position.set(5.24, 0.608, -5.16); root.add(h);
  return dt => { h.visible = !cloth.hidden && !cloth.gone; const k = 1 - (1 - v.k) ** 3; m.scale.x = 1 - k * 0.8; if (v.open) time += dt; m.rotation.x = v.open ? Math.sin(time * 7) * 0.07 * Math.max(0, 1 - time / 1.6) : 0; };
}
// 3階：見まわりの かげ。フードの 大きな 人と、手に さげた 小さな 明かり
export function patrolView(game, keep, root) {
  const v = game.mysteries.patrol.v, m = makeWatcher(keep), g = m.root; root.add(g);
  const lamp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xffb35c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }))); lamp.scale.set(1.3, 1.3, 1); lamp.position.set(0, -0.25, 0.06); lamp.renderOrder = 7; m.lamp.add(lamp); const caught = kageView(game, keep, m); let time = 0, old = v.x, lean = 0, bow = 0;
  return dt => {
    m.set(v.k, time += dt); if (!g.visible) { old = v.x; return; } const p = game.player, walk = v.mode === 'walk' ? 1 : 0, go = v.x - old; old = v.x; lean += ((v.mode === 'look' ? 1 : 0) - lean) * Math.min(1, dt * 3);
    const want = walk && Math.abs(go) > 1e-5 ? Math.sign(go) * Math.PI / 2 : Math.atan2(p.x - v.x, p.z - v.z), turn = want - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (v.k < 0.1 ? 1 : Math.min(1, dt * 5));
    const s = Math.sin(time * 4.4) * walk; bow += ((v.peek ? 1 : 0) - bow) * Math.min(1, dt * (v.peek ? 1.3 : 6)); const q = bow * bow * (3 - 2 * bow); g.position.set(v.x, Math.abs(s) * 0.035 - q * 0.6, v.z - q * 0.3); // ロッカーの 前で かがんで のぞく
    g.rotation.z = s * 0.025; g.rotation.x = 0.17 * lean * (v.peek ? 1.9 : 1); m.lamp.rotation.x = Math.sin(time * 3.1) * (0.05 + 0.12 * walk); lamp.material.opacity = v.k * (0.6 + Math.sin(time * 2.3) * 0.07); caught(time);
  };
}
// 2階：石こうの 人。長い 服と ベールの 白い 像。動きだすと うでを 前へ のばす
export function statueView(game, keep, root) {
  const v = game.mysteries.statue.v, { root: man, head, arms } = makeStatue(keep), caught = ekakiView(game, keep, man, head, arms); root.add(man);
  return () => { man.position.set(v.x, 0, v.z); man.rotation.y = v.yaw; const near = game.options.scare && v.awake ? Math.max(0, Math.min(1, (5 - Math.hypot(game.player.x - v.x, game.player.z - v.z)) / 3)) : 0; v.reach = v.moving ? near : v.reach || 0; arms.forEach((a, i) => { a.rotation.x = -(1.35 - i * 0.22) * v.reach; }); head.rotation.set(0.12 * v.reach, 0, 0.13 * v.reach); caught(); };
}
