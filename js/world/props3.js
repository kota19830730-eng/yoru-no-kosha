// 3階の うごく物：ピアノの けん・人体もけい・ビーカー・おふだ・階だん。形だけを 作り、何が起きたかは game の 旗と mysteries を 見る。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { makeGirl, makeJintai } from './figures.js';
import { stairsView } from './nigeru.js';
import { createSeals } from './seals.js';
import { PIANO_RIM } from './kagu.js';
import { odorokiView } from './odoroki.js';
import { girlView, patrolView } from './frights.js';
import * as M from './moves.js';
import { ODORI as O } from '../mysteries/miseba.js';
import { hideView } from './hideview.js';
import { createMirrorView } from './mirrorview.js';
import { notesView } from './miseba.js';
import { T } from '../text/ja.js';

const ease = k => k * k * (3 - 2 * k), black = n => [0, 1, 3, 4, 5].includes(n % 7); // ド から 数えて 右に 黒い けんが ある音

export function createProps3(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; };
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), { piano, jintai, odori, lost, onegai } = game.mysteries, is = f => game.state.is(f);

  // ---- ピアノ：まん中の 8つの けんだけ べつに うごく
  const P = data.piano, still = batch(), sharp = batch(), keys = [];
  for (let k = 0; k < P.n; k++) {
    const x = P.x0 + k * P.w, b = [x + 0.0015, 0.7, P.z0, x + P.w - 0.0015, P.y, P.z1], i = k - P.from;
    if (i >= 0 && i < 8) { const m = mesh(batch().box(b, 0xf0ead8).build(), keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xffc45a, emissiveIntensity: 0 }))); keys.push(m); } else still.box(b, 0xf0ead8);
    if (black(k) && k < P.n - 1) sharp.box([x + P.w - 0.011, P.y - 0.01, P.z0, x + P.w + 0.011, P.y + 0.014, P.z0 + 0.115], 0x17171b);
  }
  mesh(still.build(), paint); mesh(sharp.build(), paint);
  // ふた：ピアノの りんかくの まま、左の ふちで ひらく
  { const A = PIANO_RIM.filter(q => q[1] < -0.43), B = [[0, -0.44], ...A.filter(q => q[1] < -0.44), [1.5, -0.44]], ring = y => B.map(([x, z]) => [x, y, z]), ur = keep(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x9aa0a8, shininess: 120 })), K = 0x0d0d10, O = [0.5, 0, -0.9], lid = mesh(batch().strip(ring(0), ring(0.022), K, O, 1).fan(ring(0), K, -1).fan(ring(0.022), K, 1).build(), ur); lid.position.set(P.x0 - 0.03, 0.955, P.z + 0.2); lid.rotation.z = 0.60; mesh(batch().box([0, 0, -0.44, 1.5, 0.02, -0.225], K, 0.004).build(), ur).position.set(P.x0 - 0.03, 0.951, P.z + 0.2); }
  const ghost = makeGirl(keep, { ghost: true }); ghost.faces[0].visible = false; ghost.faces[1].visible = true; root.add(ghost.root);

  // ---- 人体もけい：プラスチックの 人形。半分ずつ 色が ちがう
  const J = data.jintai, man = makeJintai(keep), { body, faces, holes } = man; body.position.set(J.x, 0, J.z); root.add(body);

  // ---- ビーカー
  // ガラスの びんと ビーカー：ふちが 光る ガラスと、中の 色水
  const glass = keep(new THREE.MeshPhongMaterial({ transparent: true, opacity: 0.2, depthWrite: false, color: 0xcfe0ea, specular: 0x8a8f96, shininess: 260 })); glass.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <opaque_fragment>', 'float fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4); diffuseColor.a=clamp(.10+fr*.62+dot(reflectedLight.directSpecular,vec3(.28)),0.,1.); outgoingLight=outgoingLight*(.6+fr)+vec3(.04,.055,.08)*fr;\n#include <opaque_fragment>'); }; glass.customProgramCacheKey = () => 'bin';
  const water = keep(new THREE.MeshPhongMaterial({ specular: 0x0c0c0c, shininess: 90 })), lathe = P => keep(new THREE.LatheGeometry(P.map(p => new THREE.Vector2(...p)), 20)), SHAPE = [[lathe([[0, 0.01], [0.94, 0.01], [1, 0.05], [1, 0.95], [1.1, 1]]), lathe([[0, 0.03], [0.93, 0.03], [0.93, 0.56], [0, 0.56]])], [lathe([[0, 0.01], [0.94, 0.01], [1, 0.04], [1, 0.6], [0.82, 0.72], [0.42, 0.8], [0.4, 0.94], [0.54, 0.955], [0.54, 1], [0, 1]]), lathe([[0, 0.03], [0.93, 0.03], [0.93, 0.5], [0, 0.5]])]], m4 = new THREE.Matrix4(), c = new THREE.Color();
  for (const tall of [0, 1]) { const list = data.jars.filter(j => (j.h / j.r > 2.9) === !!tall); if (!list.length) continue; for (const k of [1, 0]) { const wet = k ? list.filter(j => !j.dry) : list; if (!wet.length) continue; const im = new THREE.InstancedMesh(SHAPE[tall][k], k ? water : glass, wet.length); wet.forEach((j, i) => { m4.makeScale(j.r, j.h, j.r).setPosition(j.x, j.y + 0.002, j.z); im.setMatrixAt(i, m4); if (k) im.setColorAt(i, c.setHex(j.c).multiplyScalar(0.8)); }); im.computeBoundingSphere(); keep(im); root.add(im); } }

  // ---- おふだ（ふしぎが とけると ひらひら おちる）
  const seals = createSeals(data.seals, data.sealTurn, T.seals, ['piano', 'jintai'], keep, root, game.mysteries.peel, () => game.doors.S.t);

  const stairs = stairsView(data, game, keep, root, paint); // 階だん（にげだす 13だん目も）

  const girl = girlView(game, keep, root), patrol = patrolView(game, keep, root), hides = hideView(game, keep, root, data), odoroki = odorokiView(game, keep, root), notes = notesView(game, keep, root, P);
  let time = 0, reach = 0, was = false, found = 0, hadWish = -1, snap = 0;
  return { root, reflect: createMirrorView(root, keep),
    update(dt) {
      time += dt; hides();
      keys.forEach((m, i) => { const k = piano.v.keys[i]; m.position.y = -0.012 * Math.min(1, k * 3); m.material.emissiveIntensity = k * 0.9; });
      // 顔を こちらへ 向けてから、ふわっと きえる
      const w = piano.v.ghost <= 0 && lost.waits('girl'), g = w ? 1 : piano.v.ghost; const play = piano.v.play; ghost.set(w ? 0.85 : play > 0 ? 0.85 * ease(play) : g > 0 ? Math.min(0.85, g * 1.6) : 0, time); ghost.root.position.set(P.x, 0.03 + (1 - g) * 0.45, P.z + 0.78); ghost.root.rotation.y = Math.PI - (play > 0 ? 0 : ease(Math.min(1, (1 - g) * 2.4)) * 1.5); const turn = play > 0 ? 0 : ease(Math.min(1, (1 - g) * 2.4)); if (play > 0) ghost.root.position.y = 0.03;
      reach += ((play > 0.4 ? 1 : 0) - reach) * Math.min(1, dt * 3); ghost.root.position.z -= reach * 0.17; if (ghost.root.visible) { // ひく 手：けんばんが しずむ たびに、ひじから 先を おとす。体も 音に のって ゆれる
        const hit = [0, 1].map(i => Math.max(...piano.v.keys.slice(i ? 4 : 0, i ? 8 : 4))), sway = Math.sin(time * 3.4) * reach; ghost.pose(M.blend({ ...M.GIRL.stand, hy: -turn * 0.75, a1f: 0.1 + turn * 0.4, a1e: 0.2 + turn * 0.5 }, M.GIRL.piano, reach), M.add(M.breathe(time), { side: sway * 0.09, hz: sway * 0.12, twist: Math.sin(time * 1.7) * 0.1 * reach, hx: (hit[0] + hit[1]) * 0.09 * reach, a0f: (0.16 - hit[0] * 0.24) * reach, a1f: (0.16 - hit[1] * 0.24) * reach, a0w: (0.3 - hit[0] * 0.5) * reach, a1w: (0.3 - hit[1] * 0.5) * reach, a0c: Math.sin(time * 9) * 0.12 * reach, a1c: Math.sin(time * 9 + 2) * 0.12 * reach }), dt);
      } notes(dt); // ひいて いる 手
      girl(dt); patrol(dt); odoroki(dt);
      const t = Math.atan2(Math.sin(jintai.v.yaw - body.rotation.y), Math.cos(jintai.v.yaw - body.rotation.y)); body.rotation.y += is('jintai') ? t * Math.min(1, dt * 2) : t;
      const roam = !jintai.v.hide && jintai.v.roam; body.position.set(roam ? roam[0] : J.x, 0, roam ? roam[1] : J.z);
      const wish = onegai.v.pose, sleep = is('jintai') && !lost.waits('jintai') && wish < 0; faces[0].visible = !sleep; faces[1].visible = sleep; if (roam) { const P = game.player, dx = roam[0] - P.x, dz = roam[1] - P.z, see = (-dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / (Math.hypot(dx, dz) || 1) > 0.8; found = see || found ? found + dt : 0; } else found = 0;
      // ふだんは 首が かしいだ まま 動かない。うしろに 来た ときは、見ると カクッ、カクッと 手が 上がる
      if (wish >= 0) { if (wish !== hadWish) { hadWish = wish; snap = 0; } snap += dt; const hop = Math.max(0, Math.sin(Math.min(1, snap / 0.3) * Math.PI)) * 0.08, b = onegai.v.beat / 0.54; man.pose(wish === 9 ? {} : M.JIN_POSE[wish], wish === 9 ? M.dance(b) : M.add(M.breathe(time, 1.4), { hz: Math.sin(time * 3) * 0.08 }), dt, 2.2); body.position.y = wish === 9 ? Math.abs(Math.sin(b * Math.PI)) * 0.09 : hop; body.rotation.y = J.yaw; } else hadWish = -1;
      if (odori.v.t < 0 && wish < 0) man.pose(roam ? { hz: 0.5 } : is('jintai') ? M.JIN.sleep : { hz: 0.24 }, roam ? M.add(M.scale({ ...M.JIN.loom, hz: -0.5 }, M.creak(found - 0.55, 0.55, 4)), { hy: Math.PI * (1 - M.creak(found - 0.1, 0.55, 6)) }, M.jerks(time, found ? 0.6 : 0)) : is('jintai') ? { hz: Math.sin(time * 0.9) * 0.03, lean: Math.sin(time * 1.3) * 0.012 } : null, dt, roam ? 3 : 1);
      for (const h of holes) { h.fill.visible = jintai.v.placed.has(h.p); if (jintai.hard && h.fill.visible) { h.fill.material.color.set(jintai.color(jintai.v.fill[h.p])); h.fill.material.emissive.copy(h.fill.material.color); } }
      seals();
      if (odori.v.t >= 0) { // うれしくて おどる
        const q = odori.pose(), t = odori.v.t, on = M.soft((t - O.dance) / 0.25) * (1 - M.soft((t - O.stop) / 0.25)); body.position.y = q.y; body.rotation.set(0, J.yaw + q.yaw, 0, 'YXZ');
        const beat = O.lit.reduce((s, a) => t > a ? Math.exp(-(t - a) * 6) : s, 0), base = t < O.up ? { hz: 0.24 } : t < O.dance ? M.JIN.cheer : t < O.bow ? {} : t < O.bow + 0.8 ? M.JIN.bow : t < O.yawn ? {} : t < O.sleep - 0.2 ? M.JIN.yawn : M.JIN.sleep;
        man.pose(base, M.add(M.scale(M.dance((t - O.dance) / O.beat), on), { lean: -beat * 0.14, a0f: beat * 0.35, a1f: beat * 0.35, hx: -beat * 0.12 }), dt, 1.4); faces[0].visible = !q.sleep; faces[1].visible = q.sleep; was = true;
        for (const h of holes) h.fill.material.emissiveIntensity = 0.1 + q.lit[['heart', 'lungs', 'stomach', 'gut'].indexOf(h.p)];
      } else if (was) { was = false; body.rotation.set(0, J.yaw, 0); for (const h of holes) h.fill.material.emissiveIntensity = 0.1; }
      stairs(time);
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); }
  };
}
