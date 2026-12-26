// 1階の うごく物：石の きんじろう・かぎばこの ふた・おふだ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { createSeals } from './seals.js';
import { curtainView } from './frights.js';
import { makeKinjiro } from './figures.js';
import { createCrowd } from './crowd.js';
import { CFG } from '../config.js';
import { T } from '../text/ja.js';

export function createProps1(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, { kinjiro, keybox } = game.mysteries, is = f => game.state.is(f);
  const lam = color => keep(new THREE.MeshLambertMaterial({ color }));
  const mesh = (geo, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; };

  // ---- きんじろう（雨で よごれた 古い 石。まえ＝+z）
  const kin = makeKinjiro(keep), { root: man, body, head, glow, halo, legs } = kin; root.add(man);

  // ---- かぎばこの ふた と 中の フック
  const [bx, by, bz] = data.keybox, lid = new THREE.Group(); lid.position.set(bx - 0.13, by, bz - 0.4); root.add(lid);
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), b = batch().box([-0.02, -0.31, 0, 0, 0.31, 0.8], 0x8b949c).box([-0.026, 0.04, 0.12, -0.02, 0.22, 0.68], 0xd9cda6);
  for (let i = 0; i < 3; i++) b.box([-0.05, -0.17, 0.26 + i * 0.1, -0.02, -0.05, 0.34 + i * 0.1], 0x23262b).box([-0.053, -0.14, 0.275 + i * 0.1, -0.05, -0.08, 0.325 + i * 0.1], 0xcfc9b5);
  for (let i = 0; i < 9; i++) { const y = 0.16 - (i / 3 | 0) * 0.035, z = 0.2 + i % 3 * 0.14; b.box([-0.0265, y, z, -0.022, y + 0.01, z + 0.1], 0x3a342a); }
  mesh(b.build(), paint, lid);
  const hooks = batch(); for (let i = 0; i < 8; i++) { const y = by + 0.18 - (i / 4 | 0) * 0.26, z = bz - 0.28 + i % 4 * 0.18; hooks.box([bx - 0.04, y, z, bx - 0.02, y + 0.02, z + 0.02], 0xc9b46a); } mesh(hooks.build(), paint, root);
  const seals = createSeals(data.seals, data.sealTurn, T.seals1, ['kinjiro'], keep, root, is);

  // くつを はいたら、くつばこの その ばしょは 空に なる
  const gone = mesh(new THREE.PlaneGeometry(0.235, 0.3), keep(new THREE.MeshBasicMaterial({ color: 0x0b0805 })), root, 23.712, 0.945, -2.462); gone.rotation.y = Math.PI / 2;
  // げんかんの 時計：4時44分で 止まっていて、みんなと なかよく なると 6時まで すすむ
  const ink = lam(0x23262b), face = new THREE.Group(); face.position.set(29.898, 2.2, -0.45); face.rotation.y = -Math.PI / 2; root.add(face); const hands = [[0.085, 0.015, 0], [0.13, 0.01, 0.003]].map(([l, w, z]) => { const q = new THREE.Group(), m = mesh(new THREE.PlaneGeometry(w, l), ink, q, 0, l / 2 - 0.01, z); m.material = ink; face.add(q); return q; }); let clock = 4 + 44 / 60;
  const crowd = createCrowd(game, keep, root);

  const cloth = curtainView(game, keep, root, data);
  let swing = 0; const cold = new THREE.Color(0), hot = new THREE.Color(0xffd98a);
  return { root,
    update(dt) {
      cloth(dt);
      seals(dt); crowd(dt); if (is('friends')) clock += (6 - clock) * Math.min(1, dt * 0.55); hands[0].rotation.z = -clock * Math.PI / 6; hands[1].rotation.z = -clock * Math.PI * 2; gone.visible = is('shoes'); const v = kinjiro.v, still = v.mode === 'still'; kin.smile.visible = still; kin.stern.visible = !still; for (const e of kin.eyes) e.visible = !still && v.glow > 0.05;
      const w = v.stride / CFG.kinjiro.step * Math.PI, s = still ? 0 : Math.sin(w);
      man.position.set(v.x, still ? data.pedestal[1] : 0, v.z); man.rotation.y = v.yaw; legs[0].rotation.x = s * 0.42; legs[1].rotation.x = -s * 0.42;
      body.position.y = still ? 0 : Math.abs(Math.cos(w)) * 0.025; body.rotation.z = still ? 0 : Math.cos(w) * 0.035;
      // 本を 読んでいる → 気づくと 顔を 上げる
      head.rotation.x = 0.42 * (1 - v.glow); glow.color.copy(cold).lerp(hot, v.glow); halo.opacity = Math.max(0, v.glow - 0.25) * 0.8;
      swing += ((keybox.v.open ? 1 : 0) - swing) * Math.min(1, dt * 5); lid.rotation.y = -swing * 1.9;
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
