// おばけの 目線（mysteries/kimi.js の v.eyes を 見る だけ）：ろうかの むこうから、まぶしい 光を もった まっ黒な 子が 歩いて くる。その 子は「きみ」。
import * as THREE from 'three';
import * as TX from './textures.js';
import { makeKid } from './kid.js';
import { MESEN } from '../mysteries/kimi.js';

export function mesenView(game, keep, root) {
  const v = game.mysteries.kimi.v; let kid = null, time = 0;
  function build() {
    const at = new THREE.Group(), black = keep(new THREE.MeshBasicMaterial({ color: 0x020203, fog: false })), map = keep(TX.glare());
    const glow = (color, w, h, front) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: !front, fog: false }))); s.renderOrder = front ? 9 : 1; s.scale.set(w, h, 1); at.add(s); return s; };
    const k = makeKid(keep, { body: 'kidHood', hair: 'hairShort' }, black); at.add(k.root); root.add(at);
    const back = glow(0x8fb4e0, 3.8, 4); back.position.set(0, 0.95, -0.5); // うしろの 月あかり。りんかくだけ 見える
    kid = { at, k, back, lamp: glow(0xffe6b4, 1, 1, true), core: glow(0xffffff, 0.3, 0.3, true) };
  }
  return dt => {
    if (v.here && !kid) build(); if (!kid) return; const t = v.eyes; kid.at.visible = t >= 0; if (t < 0) return; time += dt;
    const { at, k, back, lamp, core } = kid, { x, z, step, walk, glare } = MESEN.at(t), s = Math.sin(step * Math.PI) * walk, yaw = Math.atan2(MESEN.eye[0] - x, MESEN.eye[2] - z);
    at.position.set(x, Math.abs(Math.cos(step * Math.PI)) * 0.025 * walk, z); at.rotation.y = yaw;
    k.leg(0, s * 0.42, 0.12 + Math.max(0, -s) * 0.6); k.leg(1, -s * 0.42, 0.12 + Math.max(0, s) * 0.6); k.arm(0, -s * 0.4, 0.16, 0.3);
    k.arm(1, 0.72 + glare * 0.4, 0.14, 0.95 - glare * 0.5, -0.4); k.bones.chest.rotation.set(0.05, 0, 0); k.bones.head.rotation.set(0.02, Math.sin(time * 1.4) * 0.3 * (1 - glare), 0.12 * glare); // 首を かしげて こちらを 見る
    back.material.opacity = 0.45; const L = MESEN.lamp(t); at.worldToLocal(lamp.position.set(...L)); core.position.copy(lamp.position); const big = 1.1 + 1.3 * (1 - Math.abs(MESEN.swing(t))) + glare * glare * 6; lamp.scale.set(big, big, 1); core.scale.setScalar(0.22 + glare * 1.1); lamp.material.opacity = 0.85;
  };
}
