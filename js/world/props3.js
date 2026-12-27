// 3階の うごく物：ピアノの けん・人体もけい・ビーカー・おふだ・階だん。形だけを 作り、何が起きたかは game の 旗と mysteries を 見る。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { makeGirl, makeJintai } from './figures.js';
import { stairLabel } from '../mysteries/kaidan.js';
import { createSeals } from './seals.js';
import { odorokiView } from './odoroki.js';
import { girlView, patrolView } from './frights.js';
import { hideView } from './hideview.js';
import { createMirrorView } from './mirrorview.js';
import { notesView } from './miseba.js';
import { T } from '../text/ja.js';

const ease = k => k * k * (3 - 2 * k), black = n => [0, 1, 3, 4, 5].includes(n % 7); // ド から 数えて 右に 黒い けんが ある音

export function createProps3(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; };
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), { piano, jintai, kaidan, lost } = game.mysteries, is = f => game.state.is(f);

  // ---- ピアノ：まん中の 8つの けんだけ べつに うごく
  const P = data.piano, still = batch(), sharp = batch(), keys = [];
  for (let k = 0; k < P.n; k++) {
    const x = P.x0 + k * P.w, b = [x + 0.0015, 0.7, P.z0, x + P.w - 0.0015, P.y, P.z1], i = k - P.from;
    if (i >= 0 && i < 8) { const m = mesh(batch().box(b, 0xf0ead8).build(), keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffc45a, emissiveIntensity: 0 }))); keys.push(m); } else still.box(b, 0xf0ead8);
    if (black(k) && k < P.n - 1) sharp.box([x + P.w - 0.011, P.y - 0.01, P.z0, x + P.w + 0.011, P.y + 0.014, P.z0 + 0.115], 0x17171b);
  }
  mesh(still.build(), paint); mesh(sharp.build(), paint);
  const lid = mesh(batch().box([0, 0, -0.9, 1.45, 0.025, 0.72], 0x1b1b21).build(), paint); lid.position.set(P.x0 - 0.02, 0.96, P.z - 0.94); lid.rotation.z = 0.62;
  const ghost = makeGirl(keep, { ghost: true }); ghost.faces[0].visible = false; ghost.faces[1].visible = true; root.add(ghost.root);

  // ---- 人体もけい：プラスチックの 人形。半分ずつ 色が ちがう
  const J = data.jintai, { body, head, faces, holes } = makeJintai(keep); body.position.set(J.x, 0, J.z); root.add(body);

  // ---- ビーカー
  const glass = keep(new THREE.MeshPhongMaterial({ transparent: true, opacity: 0.5, depthWrite: false, specular: 0xffffff, shininess: 70 })), jars = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(1, 1, 1, 10)), glass, data.jars.length), m4 = new THREE.Matrix4(), c = new THREE.Color();
  data.jars.forEach((j, i) => { m4.makeScale(j.r, j.h, j.r).setPosition(j.x, j.y + j.h / 2 + 0.002, j.z); jars.setMatrixAt(i, m4); jars.setColorAt(i, c.setHex(j.c)); }); jars.computeBoundingSphere(); keep(jars); root.add(jars);

  // ---- おふだ（ふしぎが とけると ひらひら おちる）
  const seals = createSeals(data.seals, -Math.PI / 2, T.seals, ['piano', 'jintai'], keep, root, is);

  // ---- 階だん：にせの だんより 上・にせの だん・それより 下
  const S = data.stairs, top = i => -(i + 1) * S.rise, tread = (to, i) => { const x = S.x + i * S.run; to.box([x, -2.3, S.z0, x + S.run, top(i), S.z1], i % 2 ? 0x4e5558 : 0x596063).box([x, top(i), S.z0, x + 0.045, top(i) + 0.004, S.z1], 0x2c3234); };
  const up = batch(), down = batch(), fake = batch();
  for (let i = 0; i < S.n; i++) tread(i < S.fake ? up : i > S.fake ? down : fake, i);
  down.box([S.x + S.n * S.run, -2.3, S.z0, S.end + 0.5, -S.n * S.rise, S.z1], 0x596063);
  mesh(up.build(), paint); const lower = new THREE.Group(); root.add(lower); mesh(down.build(), paint, lower);
  const fakeMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x7fb4ff, emissiveIntensity: 0 })), fakeMesh = mesh(fake.build(), fakeMat);
  const chalk = keep(new THREE.MeshLambertMaterial({ map: keep(TX.chalk()), transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.12 }));
  const digits = (from, to, group) => {
    const pos = [], uv = [], nor = [], idx = [];
    for (let i = from; i < to; i++) { // 上から 見て、下りる人が 読める 向き
      const n = stairLabel(S, i) - 1; if (n < 0) continue;
      const x = S.x + i * S.run + 0.055, y = top(i) + 0.006, z = 1.5 + (i % 3 - 1) * 0.16, w = 0.235, k = pos.length / 3, u = (n % 4) / 4, v = 1 - (((n / 4) | 0) + 1) / 3;
      pos.push(x, y, z - w / 2, x, y, z + w / 2, x + w, y, z + w / 2, x + w, y, z - w / 2); uv.push(u, v, u + 0.25, v, u + 0.25, v + 1 / 3, u, v + 1 / 3); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); mesh(g, chalk, group);
  };
  digits(0, S.fake, root); digits(S.fake, S.fake + 1, fakeMesh); digits(S.fake + 1, S.n, lower);
  const len = S.n * S.run, rail = Math.hypot(len, S.n * S.rise);
  for (const z of [S.z0 + 0.06, S.z1 - 0.06]) { const m = mesh(new THREE.BoxGeometry(rail, 0.045, 0.045), keep(new THREE.MeshLambertMaterial({ color: 0x9a6b42 }))); m.position.set(S.x + len / 2, 0.8 - S.n * S.rise / 2, z); m.rotation.z = -Math.atan2(S.rise, S.run); }

  const girl = girlView(game, keep, root), patrol = patrolView(game, keep, root), hides = hideView(game, keep, root, data), odoroki = odorokiView(game, keep, root), notes = notesView(game, keep, root, P);
  let time = 0, reach = 0;
  return { root, reflect: createMirrorView(root, keep),
    update(dt) {
      time += dt; hides();
      keys.forEach((m, i) => { const k = piano.v.keys[i]; m.position.y = -0.012 * Math.min(1, k * 3); m.material.emissiveIntensity = k * 0.9; });
      // 顔を こちらへ 向けてから、ふわっと きえる
      const w = piano.v.ghost <= 0 && lost.waits('girl'), g = w ? 1 : piano.v.ghost; const play = piano.v.play; ghost.set(w ? 0.85 : play > 0 ? 0.85 * ease(play) : g > 0 ? Math.min(0.85, g * 1.6) : 0, time); ghost.root.position.set(P.x, 0.03 + (1 - g) * 0.45, P.z + 0.78); ghost.root.rotation.y = Math.PI - (play > 0 ? 0 : ease(Math.min(1, (1 - g) * 2.4)) * 1.5); ghost.head.rotation.y = play > 0 ? 0 : -ease(Math.min(1, (1 - g) * 2.4)) * 0.75; ghost.root.rotation.z = play > 0 ? Math.sin(time * 3.4) * 0.05 : 0; if (play > 0) ghost.root.position.y = 0.03;
      reach += ((play > 0.4 ? 1 : 0) - reach) * Math.min(1, dt * 3); ghost.root.position.z -= reach * 0.17; ghost.arms.forEach((a, i) => { const hit = Math.max(...piano.v.keys.slice(i ? 4 : 0, i ? 8 : 4)); a.rotation.x = -reach * (1.0 - hit * 0.16); a.rotation.z = (i ? 1 : -1) * 0.07 * (1 - reach); }); notes(dt); // ひいて いる 手
      girl(dt); patrol(dt); odoroki(dt);
      const t = Math.atan2(Math.sin(jintai.v.yaw - body.rotation.y), Math.cos(jintai.v.yaw - body.rotation.y)); body.rotation.y += is('jintai') ? t * Math.min(1, dt * 2) : t;
      const roam = !jintai.v.hide && jintai.v.roam; body.position.set(roam ? roam[0] : J.x, 0, roam ? roam[1] : J.z);
      const sleep = is('jintai') && !lost.waits('jintai'); faces[0].visible = !sleep; faces[1].visible = sleep; head.rotation.z = is('jintai') ? 0.2 + Math.sin(time * 0.9) * 0.03 : roam ? 0.5 : 0.24; head.position.y = roam ? 1.47 : 1.5; // 首が かしいでいる
      for (const h of holes) { h.fill.visible = jintai.v.placed.has(h.p); if (jintai.hard && h.fill.visible) { h.fill.material.color.set(jintai.color(jintai.v.fill[h.p])); h.fill.material.emissive.copy(h.fill.material.color); } }
      seals(dt);
      const m = ease(kaidan.v.m); lower.position.set(-S.run * m, S.rise * m, 0);
      // にせの だんは ちぢんで なくなる
      const x = S.x + S.fake * S.run; fakeMesh.scale.x = Math.max(0.0001, 1 - m); fakeMesh.position.x = x * m; fakeMesh.visible = m < 0.999; fakeMat.emissiveIntensity = kaidan.v.running ? Math.sin(Math.min(1, kaidan.v.m * 1.4) * Math.PI) * 0.5 : 0;
      chalk.emissiveIntensity = 0.12 + (kaidan.v.running ? Math.sin(kaidan.v.m * Math.PI) * 0.6 : 0);
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); }
  };
}
