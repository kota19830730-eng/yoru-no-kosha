// 2階の うごく物：絵の 目・もどした 本・せっこう像・小さな 光・おふだ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { createSeals } from './seals.js';
import { handView, statueView } from './frights.js';
import { BOOKS, LOST } from '../mysteries/shelf.js';
import { T } from '../text/ja.js';

const DIR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export function createProps2(data, game) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, { shelf, portraits } = game.mysteries, is = f => game.state.is(f);
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };

  // ---- 目の玉。女の人（no 4）だけは いつも こっちを 見る（びっくり演出 OFF なら まっすぐ 前）
  const black = keep(new THREE.MeshLambertMaterial({ color: 0x14100e })), lid = keep(new THREE.MeshLambertMaterial({ color: 0xb3a68f })), lash = keep(new THREE.MeshLambertMaterial({ color: 0x2a201a }));
  const faces = data.faces.map(f => {
    const g = new THREE.Group(); g.position.set(...f.at); g.rotation.y = Math.PI / 2; root.add(g); const ux = f.w / 312, uy = f.h / 396;
    const pupils = [-22, 22].map(x => { const m = mesh(new THREE.CircleGeometry(6.8 * ux, 16), black, g); m.position.set(x * ux, 14 * uy, 0); return m; });
    const lids = f.no === 4 ? [-22, 22].map(x => { const q = new THREE.Group(); q.position.set(x * ux, 14 * uy, 0.002); g.add(q); mesh(new THREE.CircleGeometry(17 * ux, 20), lid, q).scale.y = 0.95; const l = mesh(new THREE.TorusGeometry(13 * ux, 1.4 * ux, 4, 14, Math.PI * 0.8), lash, q); l.rotation.z = Math.PI * 1.1; l.position.y = 6 * uy; l.scale.y = 0.7; return q; }) : [];
    return { f, ux, uy, pupils, lids, u: 0, v: 0 };
  });

  // ---- せっこうの 首ぞう
  const white = keep(new THREE.MeshLambertMaterial({ color: 0xbdb8ab })), rings = [[0.001, 0], [0.13, 0], [0.13, 0.04], [0.07, 0.06], [0.06, 0.13], [0.09, 0.17], [0.115, 0.25], [0.12, 0.33], [0.1, 0.43], [0.05, 0.49], [0.001, 0.5]].map(p => new THREE.Vector2(...p)), body = keep(new THREE.LatheGeometry(rings, 18)), nose = keep(new THREE.ConeGeometry(0.022, 0.09, 5)), hollow = keep(new THREE.SphereGeometry(0.026, 8, 6)), shade = keep(new THREE.MeshLambertMaterial({ color: 0x6f6b62 }));
  data.busts.forEach(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -Math.PI / 2 + [0.25, -0.1, 0.5][i]; root.add(g); g.add(new THREE.Mesh(body, white)); const n = new THREE.Mesh(nose, white); n.position.set(0, 0.27, 0.122); g.add(n); for (const s of [-1, 1]) { const e = new THREE.Mesh(hollow, shade); e.position.set(s * 0.045, 0.315, 0.097); e.scale.z = 0.5; g.add(e); } });

  // ---- もどした 本（たなと いっしょに すべる）
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), K = game.doors.K;
  const back = LOST.map(id => { const i = BOOKS.findIndex(b => b[0] === id), z = data.slot[i]; return { id, m: mesh(batch().box([11.66, 1.04, z - 0.055, 11.87, 1.42, z + 0.055], parseInt(BOOKS[i][1].slice(1), 16)).build(), paint) }; });

  // ---- かくし部屋の 光
  const orb = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.moon()), color: 0xffe2a0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); root.add(orb);
  const seals = createSeals(data.seals, data.sealTurn, T.seals2, ['shelf', 'portrait'], keep, root, is);

  const hand = handView(game, keep, root), statue = statueView(game, keep, root);
  let time = 0;
  return { root,
    update(dt) {
      hand(dt); statue(dt);
      time += dt; seals(dt); const solved = is('portrait'), p = game.player;
      for (const q of faces) {
        let u = 0, v = 0;
        if (q.f.no !== 4) [u, v] = DIR[portraits.v.dirs[q.f.no]];
        else if (game.options.scare) { const dx = Math.max(0.4, p.x - q.f.at[0]), dz = q.f.at[2] - p.z; u = Math.max(-1, Math.min(1, dz / dx * 1.3)); v = -0.15; }
        const k = 1 - Math.exp(-dt * 9); q.u += (u - q.u) * k; q.v += (v - q.v) * k;
        q.pupils.forEach((m, i) => { m.position.x = ([-22, 22][i] + q.u * 8.5) * q.ux; m.position.y = (14 + q.v * 7) * q.uy; }); for (const l of q.lids) l.visible = solved;
      }
      const e = (K.t || 0) ** 2 * (3 - 2 * (K.t || 0)) * 1.36; for (const b of back) { b.m.visible = shelf.inPlace(b.id); b.m.position.z = e; }
      const o = shelf.v.orb, w = o > 0 ? 1 - o : 0; orb.visible = !is('freed') && (o > 0 || (K.t > 0 && is('shelf')));
      orb.material.opacity = 0.9 * Math.min(1, o ? o * 5 : 1); orb.scale.setScalar(0.75 + Math.sin(time * 2.1) * 0.05); const go = Math.max(0, w - 0.3) / 0.7; orb.position.set(data.orbAt[0] + go * 5, data.orbAt[1] + Math.sin(time * 1.3) * 0.06 + go * 1.2, data.orbAt[2] - go * 1.5);
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
