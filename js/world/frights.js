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
