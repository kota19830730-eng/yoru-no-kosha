// 目を はなすと 変わる 学校の 見せ方（mysteries/utsuroi.js の v.done を 見る だけ）。floor＝builder の floor（chairs・decals）
import * as THREE from 'three';
import * as TX from './textures.js';
import { T } from '../text/ja.js';

export function utsuroiView(game, data, floor) {
  const u = game.mysteries.utsuroi, trash = [], shown = new Set(); if (!u) return { update() {}, dispose() {} };
  // 変わった あとの 絵は、くじで えらばれた 物だけ 先に かいて おく（変わる ときに 止まらない ように）
  const after = {}, draw = q => { if (after[q.id] || !['poster', 'paper'].includes(q.kind)) return; const d = data.decals[q.decal], t = q.kind === 'poster' ? TX.decals.poster({ ...d, face: q.decal % 2 ? 'near' : 'back' }) : TX.decals.paper({ ...d, text: T.paperMoved }); trash.push(t); after[q.id] = t; };
  for (const c of u.cards) draw(c.q);
  const m4 = new THREE.Matrix4();
  function show({ q, to }) {
    if (q.kind === 'poster' || q.kind === 'paper') { draw(q); floor.decals[q.decal].material.map = after[q.id]; }
    // いすの まえは -x。みんな きみの いた ほうを 向く
    if (q.kind === 'chairs' && floor.chairs) { for (const i of q.index) { const c = data.chairs[i]; m4.makeRotationY(Math.atan2(to[1] - c.z, c.x - to[0])); m4.setPosition(c.x, 0, c.z); floor.chairs.setMatrixAt(i, m4); } floor.chairs.instanceMatrix.needsUpdate = true; }
  }
  return { update() { for (const id in u.v.done) if (!shown.has(id)) { shown.add(id); show(u.v.done[id]); } }, dispose() { for (const t of trash) t.dispose(); } };
}
