// 1階の うごく物：石の きんじろう・かぎばこの ふた・おふだ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { createSeals } from './seals.js';
import { curtainView } from './frights.js';
import { createCrowd } from './crowd.js';
import { CFG } from '../config.js';
import { T } from '../text/ja.js';

export function createProps1(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, { kinjiro, keybox } = game.mysteries, is = f => game.state.is(f);
  const lam = color => keep(new THREE.MeshLambertMaterial({ color }));
  const mesh = (geo, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; };

  // ---- きんじろう（雨で よごれた 古い 石。まえ＝+z）
  const rock = keep(TX.stone()), old = color => keep(new THREE.MeshLambertMaterial({ color, map: rock })), stone = old(0xa9b3aa), dark = old(0x6c766f), wood = old(0x7f8478), page = lam(0xb9b29a), hole = lam(0x0b0d0c), man = new THREE.Group(), body = new THREE.Group(); man.add(body); root.add(man);
  const robe = [[0.001, 0.29], [0.19, 0.29], [0.205, 0.31], [0.18, 0.56], [0.155, 0.72], [0.185, 0.94], [0.165, 1.02], [0.075, 1.075], [0.05, 1.12], [0.001, 1.13]].map(p => new THREE.Vector2(...p));
  mesh(new THREE.LatheGeometry(robe, 20), stone, body).scale.z = 0.74; mesh(new THREE.CylinderGeometry(0.166, 0.17, 0.075, 20), dark, body, 0, 0.72, 0).scale.z = 0.76;
  for (const t of [-1, 1]) mesh(new THREE.BoxGeometry(0.03, 0.17, 0.012), dark, body, t * 0.04, 0.965, 0.123).rotation.set(-0.22, 0, t * 0.42); // えり
  const head = new THREE.Group(); head.position.set(0, 1.21, 0.02); body.add(head); const ball = (r, mat, x, y, z, sx, sy, sz) => mesh(new THREE.SphereGeometry(r, 18, 14), mat, head, x, y, z).scale.set(sx, sy, sz);
  ball(0.13, stone, 0, 0, 0, 0.9, 1.1, 0.95); ball(0.1, stone, 0, -0.06, 0.028, 0.92, 0.85, 0.95);
  ball(0.133, dark, 0, 0.026, -0.03, 0.96, 1.08, 0.98); ball(0.04, dark, 0, 0.15, -0.075, 0.8, 0.7, 1.5); mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 14), stone, head, 0, 0.142, -0.035); // かみ（うしろで むすぶ）
  for (const t of [-1, 1]) { ball(0.026, stone, t * 0.117, -0.012, -0.005, 0.5, 1.2, 0.8); ball(0.027, hole, t * 0.046, 0.012, 0.105, 1.05, 0.72, 0.6); mesh(new THREE.BoxGeometry(0.056, 0.011, 0.02), stone, head, t * 0.047, 0.042, 0.118).rotation.z = t * 0.2; } // 耳・くぼんだ 目・まゆ
  mesh(new THREE.ConeGeometry(0.019, 0.062, 7), stone, head, 0, -0.018, 0.124).rotation.x = -0.12; mesh(new THREE.BoxGeometry(0.046, 0.006, 0.008), hole, head, 0, -0.078, 0.121);
  const glow = keep(new THREE.MeshBasicMaterial({ color: 0x0b0d0c })), halo = keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xffb54a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }));
  for (const x of [-0.046, 0.046]) { mesh(new THREE.SphereGeometry(0.011, 10, 8), glow, head, x, 0.01, 0.119); const h = new THREE.Sprite(halo); h.position.set(x, 0.01, 0.135); h.scale.setScalar(0.17); head.add(h); }
  // ページが もどったら、目を ほそめて わらう
  const calm = [-1, 1].map(t => { const q = new THREE.Group(); head.add(q); const l = mesh(new THREE.SphereGeometry(0.029, 12, 8), stone, q, t * 0.046, 0.012, 0.106); l.scale.set(1.05, 0.75, 0.62); const a = mesh(new THREE.TorusGeometry(0.018, 0.0032, 5, 12, Math.PI), hole, q, t * 0.046, 0.006, 0.124); a.scale.y = 0.6; return q; });
  const smile = mesh(new THREE.TorusGeometry(0.026, 0.0034, 5, 12, Math.PI), hole, head, 0, -0.07, 0.122); smile.rotation.z = Math.PI; smile.scale.y = 0.5;
  // うで（かた → ひじ → 手）と 本
  const limb = (p, q, r0, r1, mat) => { const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q), m = mesh(new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), 10), mat, body); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
  for (const t of [-1, 1]) {
    limb([t * 0.155, 1.0, 0], [t * 0.2, 0.8, 0.05], 0.05, 0.062, stone); limb([t * 0.2, 0.81, 0.03], [t * 0.125, 0.87, 0.235], 0.064, 0.05, stone); mesh(new THREE.SphereGeometry(0.05, 10, 8), stone, body, t * 0.155, 1.0, 0); mesh(new THREE.SphereGeometry(0.031, 10, 8), stone, body, t * 0.118, 0.885, 0.255);
    mesh(new THREE.BoxGeometry(0.115, 0.15, 0.012), page, body, t * 0.056, 0.915, 0.265).rotation.set(-0.8, t * -0.26, 0); mesh(new THREE.BoxGeometry(0.124, 0.16, 0.012), dark, body, t * 0.058, 0.905, 0.274).rotation.set(-0.8, t * -0.26, 0);
  }
  // せなかの たきぎ
  const log = keep(new THREE.CylinderGeometry(0.032, 0.036, 0.62, 7));
  for (let i = 0; i < 13; i++) { const m = new THREE.Mesh(log, wood), a = i / 13 * 9.2, k = 0.035 + i * 0.0095; m.position.set((i % 3 - 1) * 0.02, 0.98 + Math.sin(a) * k * 1.5, -0.27 + Math.cos(a) * k); m.rotation.z = Math.PI / 2 + (i % 5 - 2) * 0.03; body.add(m); }
  for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.03, 0.72, 0.03), dark, body, s * 0.13, 0.9, -0.17);
  const legs = [-1, 1].map(s => { const q = new THREE.Group(); q.position.set(s * 0.085, 0.36, 0); man.add(q); mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.34, 9), stone, q, 0, -0.17, 0); mesh(new THREE.BoxGeometry(0.1, 0.05, 0.2), dark, q, 0, -0.335, 0.04); return q; });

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
  let swing = 0; const cold = new THREE.Color(0x0b0d0c), hot = new THREE.Color(0xffd98a);
  return { root,
    update(dt) {
      cloth(dt);
      seals(dt); crowd(dt); if (is('friends')) clock += (6 - clock) * Math.min(1, dt * 0.55); hands[0].rotation.z = -clock * Math.PI / 6; hands[1].rotation.z = -clock * Math.PI * 2; gone.visible = is('shoes'); const v = kinjiro.v, still = v.mode === 'still'; for (const q of [...calm, smile]) q.visible = still;
      const w = v.stride / CFG.kinjiro.step * Math.PI, s = still ? 0 : Math.sin(w);
      man.position.set(v.x, still ? data.pedestal[1] : 0, v.z); man.rotation.y = v.yaw; legs[0].rotation.x = s * 0.42; legs[1].rotation.x = -s * 0.42;
      body.position.y = still ? 0 : Math.abs(Math.cos(w)) * 0.025; body.rotation.z = still ? 0 : Math.cos(w) * 0.035;
      // 本を 読んでいる → 気づくと 顔を 上げる
      head.rotation.x = 0.42 * (1 - v.glow); glow.color.copy(cold).lerp(hot, v.glow); halo.opacity = Math.max(0, v.glow - 0.25) * 0.8;
      swing += ((keybox.v.open ? 1 : 0) - swing) * Math.min(1, dt * 5); lid.rotation.y = -swing * 1.9;
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
