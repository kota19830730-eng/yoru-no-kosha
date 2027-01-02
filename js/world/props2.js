// 2階の うごく物：絵の 目・もどした 本・せっこう像・小さな 光・おふだ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { createSeals } from './seals.js';
import { createHon, bookMaterial } from './hon.js';
import { makeBust } from './figures.js';
import { odorokiView } from './odoroki.js';
import { tobidasuView } from './tobidasu.js';
import { handView, statueView } from './frights.js';
import { booksView, bowView } from './miseba.js';
import { T } from '../text/ja.js';

const DIR = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export function createProps2(data, game, floor) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }, { shelf, portraits, lost, onegai } = game.mysteries, is = f => game.state.is(f);
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };

  // ---- 目の玉。女の人（no 4）だけは いつも こっちを 見る（びっくり演出 OFF なら まっすぐ 前）
  const black = keep(new THREE.MeshLambertMaterial({ color: 0x14100e })), lid = keep(new THREE.MeshLambertMaterial({ color: 0x8d8676 })), lash = keep(new THREE.MeshLambertMaterial({ color: 0x2a201a }));
  const faces = data.faces.map(f => {
    const g = new THREE.Group(); g.position.set(...f.at); g.rotation.y = Math.PI / 2; root.add(g); const ux = f.w / 312, uy = f.h / 396;
    const pupils = [-22, 22].map(x => { const m = mesh(new THREE.CircleGeometry(6.8 * ux, 16), black, g); m.position.set(x * ux, 14 * uy, 0); return m; });
    const lids = f.no === 4 ? [-22, 22].map(x => { const q = new THREE.Group(); q.position.set(x * ux, 14 * uy, 0.002); g.add(q); mesh(new THREE.CircleGeometry(17 * ux, 20), lid, q).scale.y = 0.95; const l = mesh(new THREE.TorusGeometry(13 * ux, 1.4 * ux, 4, 14, Math.PI * 0.8), lash, q); l.rotation.z = Math.PI * 1.1; l.position.y = 6 * uy; l.scale.y = 0.7; return q; }) : [];
    return { f, ux, uy, pupils, lids, u: 0, v: 0 };
  });

  // ---- 2周目：わらった 顔（おねがいの あと）。じゅんに ふわっと かわる
  const happy = data.faces.map(f => ({ f, m: null, k: 0 })), order = [0, 1, 2, 3, 4];
  function smiles(dt) { for (const h of happy) { const on = order.indexOf(h.f.no) < onegai.v.smile; if (!on) continue; if (!h.m) { h.m = mesh(new THREE.PlaneGeometry(h.f.w, h.f.h), keep(new THREE.MeshLambertMaterial({ map: keep(TX.decals.portrait({ no: h.f.no, blank: true, smile: true })), transparent: true, opacity: 0 }))); h.m.position.set(h.f.at[0] - 0.0015, h.f.at[1], h.f.at[2]); h.m.rotation.y = Math.PI / 2; h.k = is('ok_kao') ? 1 : 0; } if (h.k < 1 || h.m.material.opacity < 1) { h.k = Math.min(1, h.k + dt / 0.6); h.m.material.opacity = h.k; } } }
  // 本だなの 子：かくし部屋で まっている
  const child = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.spirit()), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); child.visible = false; root.add(child);

  // ---- せっこうの 首ぞう
  const bust = makeBust(keep), busts = data.busts.map(([x, y, z], i) => { const m = bust(); m.position.set(x, y, z); m.rotation.y = -Math.PI / 2 + [0.25, -0.1, 0.5][i]; m.scale.setScalar(0.96); root.add(m); return m; });

  // ---- もどした 本（たなと いっしょに すべる）
  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), K = game.doors.K;
  const cover = keep(bookMaterial()), { books: BOOKS, lost: LOST } = shelf.set, back = LOST.map(id => { const i = BOOKS.findIndex(b => b[0] === id), z = data.slot[i]; return { id, m: mesh(createHon().put([11.87, 1.04, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], 0.11, 0.38, 0.21, 28 + i % 4, parseInt(BOOKS[i][1].slice(1), 16)).build(), cover) }; });

  // ---- かくし部屋の 光
  const orb = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.moon()), color: 0xffe2a0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); root.add(orb);
  const seals = createSeals(data.seals, data.sealTurn, T.seals2, ['shelf', 'portrait'], keep, root, game.mysteries.peel, () => game.doors.W.t);

  const hand = handView(game, keep, root), statue = statueView(game, keep, root), odoroki = odorokiView(game, keep, root), jump = tobidasuView(game, keep, root), books = booksView(game, keep, root), bow = bowView(data, game, keep, root, floor);
  let time = 0;
  return { root,
    update(dt) {
      hand(dt); statue(dt); odoroki(dt); jump(dt); const moved = game.mysteries.utsuroi.v.done['2_busts']; if (moved) for (const m of busts) m.rotation.y = Math.atan2(moved.to[0] - m.position.x, moved.to[1] - m.position.z);
      smiles(dt); if (onegai.v.orb) { child.visible = true; child.material.opacity = Math.min(1, child.material.opacity + dt / 1.5); child.scale.setScalar(0.62); child.position.set(data.orbAt[0], data.orbAt[1] + Math.sin(time * 1.5) * 0.07, data.orbAt[2]); } else child.material.opacity = 0;
      books(dt); bow.update(); time += dt; seals(); const solved = is('portrait'), p = game.player;
      for (const q of faces) {
        let u = 0, v = 0;
        const seek = q.f.no === 3 && lost.waits('hat'); // 絵筆を さがして、ぼうしの 人だけ また こっちを 見る
        if (seek && !game.options.scare) v = 1; else if (q.f.no !== 4 && !seek) [u, v] = DIR[portraits.v.dirs[q.f.no]];
        else if (game.options.scare) { const dx = Math.max(0.4, p.x - q.f.at[0]), dz = q.f.at[2] - p.z; u = Math.max(-1, Math.min(1, dz / dx * 1.3)); v = -0.15; }
        if (onegai.v.smile && !seek) { u = q.f.no === 4 ? u : 0; v = 0; } // わらって こっちを 見ている
        if (statue.watch()) { u = Math.max(-1, Math.min(1, (q.f.at[2] - p.z) / 5)); v = -0.1; } const show = portraits.v.bow; if (show >= 0 && q.f.no !== 4 && show > 0.5) u = v = 0; // おじぎの まえに、みんな こっちを 見る
        const k = 1 - Math.exp(-dt * 9); q.u += (u - q.u) * k; q.v += (v - q.v) * k;
        q.pupils.forEach((m, i) => { m.position.x = ([-22, 22][i] + q.u * 8.5) * q.ux; m.position.y = (14 + q.v * 7) * q.uy; }); for (const m of q.pupils) m.visible = !(show >= 0 && q.f.no !== 4 && bow.depth(q.f.no) > 0.02); for (const l of q.lids) l.visible = solved;
      }
      const e = (K.t || 0) ** 2 * (3 - 2 * (K.t || 0)) * 1.36; for (const b of back) { b.m.visible = shelf.inPlace(b.id); b.m.position.z = e; }
      const o = shelf.v.orb, w = o > 0 ? 1 - o : 0; orb.visible = !is('freed') && (o > 0 || (K.t > 0 && is('shelf')));
      orb.material.opacity = 0.9 * Math.min(1, o ? o * 5 : 1); orb.scale.setScalar(0.75 + Math.sin(time * 2.1) * 0.05); const go = Math.max(0, w - 0.3) / 0.7; orb.position.set(data.orbAt[0] + go * 5, data.orbAt[1] + Math.sin(time * 1.3) * 0.06 + go * 1.2, data.orbAt[2] - go * 1.5);
    },
    dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}
