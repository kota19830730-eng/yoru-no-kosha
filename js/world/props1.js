// 1階の うごく物：石の きんじろう・かぎばこの ふた・おふだ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { createSeals } from './seals.js';
import { odorokiView } from './odoroki.js';
import { curtainView, lunge } from './frights.js';
import * as M from './moves.js';
import { makeKinjiro } from './figures.js';
import { createCrowd } from './crowd.js';
import { hideView } from './hideview.js';
import { tobidasuView } from './tobidasu.js';
import { CFG } from '../config.js';
import { T } from '../text/ja.js';
import { memo } from './papers1.js';
import { yomuView } from './yomu.js';
import { pageView, boxView } from './miseba2.js';

export function createProps1(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, { kinjiro, futa, peel } = game.mysteries, is = f => game.state.is(f);
  const lam = color => keep(new THREE.MeshLambertMaterial({ color }));
  const mesh = (geo, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; };

  // ---- きんじろう（雨で よごれた 古い 石。まえ＝+z）
  const kin = makeKinjiro(keep), { root: man, glow, halo } = kin; root.add(man); const book = yomuView(game, keep, kin.book); let paces = kinjiro.v.stride, moving = 0, since = 0;

  // ---- かぎばこの ふた と 中の フック
  const [bx, by, bz] = data.keybox, lid = new THREE.Group(); lid.position.set(bx - 0.13, by, bz - 0.4); root.add(lid);
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), b = batch().box([-0.02, -0.31, 0, 0, 0.31, 0.8], 0x8b949c).box([-0.026, 0.04, 0.12, -0.02, 0.22, 0.68], 0xd9cda6);
  for (let i = 0; i < 3; i++) b.box([-0.05, -0.17, 0.26 + i * 0.1, -0.02, -0.05, 0.34 + i * 0.1], 0x23262b).box([-0.053, -0.14, 0.275 + i * 0.1, -0.05, -0.08, 0.325 + i * 0.1], 0xcfc9b5);
  for (let i = 0; i < 9; i++) { const y = 0.16 - (i / 3 | 0) * 0.035, z = 0.2 + i % 3 * 0.14; b.box([-0.0265, y, z, -0.022, y + 0.01, z + 0.1], 0x3a342a); }
  mesh(b.build(), paint, lid);
  // むずかしい：1つ目の ふたの 中に、もう 1まい
  const inner = game.state.is('hard') ? batch().box([bx - 0.1, by - 0.29, bz - 0.37, bx - 0.085, by + 0.29, bz + 0.37], 0x5c5148).box([bx - 0.106, by + 0.02, bz - 0.28, bx - 0.1, by + 0.21, bz + 0.28], 0xd9cda6) : null;
  if (inner) for (let i = 0; i < 3; i++) inner.box([bx - 0.13, by - 0.18, bz - 0.16 + i * 0.12, bx - 0.1, by - 0.07, bz - 0.07 + i * 0.12], 0x23262b).box([bx - 0.133, by - 0.155, bz - 0.145 + i * 0.12, bx - 0.13, by - 0.095, bz - 0.085 + i * 0.12], 0xcfc9b5);
  const lid2 = inner && mesh(inner.build(), paint, root);
  if (lid2) { // 紙の 字と、ダイヤルの 0
    const face = (w, h, cw, ch, draw) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; draw(c.getContext('2d'), cw, ch); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return [keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshLambertMaterial({ map: t }))]; };
    const put = ([geo, mat], x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = -Math.PI / 2; lid2.add(m); };
    put(face(0.56, 0.19, 900, 330, (g, w, h) => memo(g, w, h, true, true)), bx - 0.108, by + 0.115, bz);
    const zero = face(0.06, 0.06, 64, 64, g => { g.fillStyle = '#cfc9b5'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#23262b'; g.lineWidth = 7; g.beginPath(); g.ellipse(32, 32, 11, 19, 0, 0, 7); g.stroke(); });
    for (let i = 0; i < 3; i++) put(zero, bx - 0.135, by - 0.125, bz - 0.115 + i * 0.12);
  }
  let swing = is('box1') ? 1 : 0;
  const hooks = batch(); for (let i = 0; i < 8; i++) { const y = by + 0.18 - (i / 4 | 0) * 0.26, z = bz - 0.28 + i % 4 * 0.18; hooks.box([bx - 0.04, y, z, bx - 0.02, y + 0.02, z + 0.02], 0xc9b46a); } mesh(hooks.build(), paint, root);
  const seals = createSeals(data.seals, data.sealTurn, T.seals1, ['kinjiro'], keep, root, peel, () => game.doors.X.t), paper = pageView(game, data, keep, root), inside = boxView(game, data, keep, root); let time = 0;

  // くつを はいたら、くつばこの その ばしょは 空に なる
  const gone = mesh(new THREE.PlaneGeometry(0.235, 0.3), keep(new THREE.MeshBasicMaterial({ color: 0x0b0805 })), root, 23.712, 0.945, -2.462); gone.rotation.y = Math.PI / 2;
  // げんかんの 時計：4時44分で 止まっていて、みんなと なかよく なると 6時まで すすむ
  const ink = lam(0x23262b), face = new THREE.Group(); face.position.set(29.898, 2.2, -0.45); face.rotation.y = -Math.PI / 2; root.add(face); const hands = [[0.085, 0.015, 0], [0.13, 0.01, 0.003]].map(([l, w, z]) => { const q = new THREE.Group(), m = mesh(new THREE.PlaneGeometry(w, l), ink, q, 0, l / 2 - 0.01, z); m.material = ink; face.add(q); return q; }); let clock = 4 + 44 / 60;
  const crowd = createCrowd(game, keep, root);

  const hides = hideView(game, keep, root, data), cloth = curtainView(game, keep, root, data), odoroki = odorokiView(game, keep, root), jump = tobidasuView(game, keep, root);
  const cold = new THREE.Color(0), hot = new THREE.Color(0xffd98a);
  return { root,
    update(dt) {
      hides(dt); cloth(dt); odoroki(dt); jump(dt);
      time += dt; paper(time); book(); inside(time); seals(); crowd(dt); if (is('friends') && (!is('eighth') || is('saved8'))) clock += (6 - clock) * Math.min(1, dt * 0.55); hands[0].rotation.z = -clock * Math.PI / 6; hands[1].rotation.z = -clock * Math.PI * 2; gone.visible = is('shoes'); const v = kinjiro.v, still = v.mode === 'still', show = v.show, happy = still || !!show && show.smile; kin.smile.visible = happy; kin.stern.visible = !happy; for (const e of kin.eyes) e.visible = !still && v.glow > 0.05;
      const go = v.stride - paces, hold = lunge(game, 'kinjiro', v.x, v.z, 1.5, 2.4), P = game.player, far = Math.hypot(P.x - v.x, P.z - v.z), chase = v.mode === 'chase', stand = still || !!show && !go; paces = v.stride; moving += ((go > 0.0005 && go < 0.5 && !still ? 1 : 0) - moving) * Math.min(1, dt * 7); since = chase || v.mode === 'search' ? since + dt : 0;
      const back = !hold && chase && game.options.scare ? Math.max(0, 1.5 - far) / (far || 1) : 0; // 顔が 大うつしに ならない ように、見た目だけ すこし はなす
      man.position.set(hold ? hold[0] : v.x + (v.x - P.x) * back, still ? data.pedestal[1] : show ? show.y : 0, hold ? hold[1] : v.z + (v.z - P.z) * back); man.rotation.y = hold ? Math.atan2(P.x - v.x, P.z - v.z) : v.yaw;
      // 本を 読みながら 歩く → 気づくと 首だけ ギギッと 上げる → 片手を のばして 追う。ロッカーの 前では のぞきこむ
      const raise = since ? M.creak(since, 0.45, 3) : 1, nod = show ? show.nod : 0, close = M.soft((3 - far) / 1.8), read = { ...M.KIN.read, hx: show && show.smile ? 0.1 + nod * 0.4 : 0.42 * (1 - v.glow) + nod * 0.08, lean: nod * 0.28 };
      const base = hold ? M.KIN.grab : chase && game.options.scare ? { ...M.scale(M.blend(M.KIN.chase, M.KIN.grab, close * 0.6), M.soft((since - 0.3) / 0.3)), hx: 0.42 - 0.54 * raise } : v.mode === 'search' && moving < 0.3 ? { ...M.KIN.peer, hy: Math.sin(time * 1.6) * 0.3 } : read;
      kin.pose(base, M.add(M.scale(M.stomp(v.stride / CFG.kinjiro.step), still ? 0 : moving), stand ? {} : M.breathe(time, 0.5)), dt, hold ? 3 : 1.3); glow.color.copy(cold).lerp(hot, v.glow); halo.opacity = Math.max(0, v.glow - 0.25) * 0.8;
      if (lid2) { const a = futa.v.lid * -1.75, X = bx - 0.092, Z = bz - 0.37, c = Math.cos(a), q = Math.sin(a); lid2.rotation.y = a; lid2.position.set(X - (X * c + Z * q), 0, Z - (Z * c - X * q)); }
      swing = Math.max(swing, futa.v.lid); swing += ((is('box1') ? 1 : futa.v.lid) - swing) * Math.min(1, dt * 5); lid.rotation.y = -swing * 1.9;
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
