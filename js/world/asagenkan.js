// 朝の 答え合わせ：校舎の 外の げんかん前（かべ・ひさし・うえこみ・花・しき石・石の 台・白い 足あと）。asaview.js の きんじろうの 場面。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { write, rng } from './ink.js';
import { canvas } from './asasoto.js';
import { T } from '../text/ja.js';

const { sin, cos, PI } = Math, W = PI / 2;
export const DOOR = -2.2, STAND = [1.75, 0.72, 2.75]; // とびらの まん中の x・きんじろうの 足もと

// 校舎の かべ：まどに うつる 空・カーテン・雨の すじ
function wall(g, w, h) {
  const r = rng(12), S = w / 24, fl = h / 3; g.fillStyle = '#e6dcc4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 700; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,100,70,.045)' : 'rgba(255,252,238,.08)'; g.beginPath(); g.ellipse(r() * w, r() * h, 12 + r() * 60, 6 + r() * 22, 0, 0, 7); g.fill(); }
  for (let f = 0; f < 3; f++) {
    const y = f * fl; g.fillStyle = '#cdbf9f'; g.fillRect(0, y + fl - 22, w, 22); g.fillStyle = '#f4ecd8'; g.fillRect(0, y + fl - 26, w, 5); g.fillStyle = 'rgba(80,66,46,.3)'; g.fillRect(0, y + fl, w, 7);
    for (let i = 0; i < 8; i++) {
      if (f === 2 && (i === 2 || i === 3)) continue; const x = (i + 0.14) * w / 8, ww = w / 8 * 0.74, hh = fl * 0.5, q = y + fl * 0.2, s = g.createLinearGradient(x, q, x + ww, q + hh); s.addColorStop(0, '#a9cfe4'); s.addColorStop(0.5, '#5f86a0'); s.addColorStop(1, '#39505f');
      g.fillStyle = '#8f8a7c'; g.fillRect(x - 8, q - 8, ww + 16, hh + 16); g.fillStyle = s; g.fillRect(x, q, ww, hh); g.fillStyle = 'rgba(255,255,255,.26)';
      for (const d of [0.08, 0.56]) { g.beginPath(); g.moveTo(x + ww * (d + 0.12), q); g.lineTo(x + ww * (d + 0.24), q); g.lineTo(x + ww * (d + 0.1), q + hh); g.lineTo(x + ww * (d - 0.02), q + hh); g.fill(); }
      if (r() < 0.75) { const c = r() < 0.5 ? '#d9b98c' : '#c9d2c0', cw = ww * (0.13 + r() * 0.12); g.globalAlpha = 0.85; for (const e of [0, 1]) for (let j = 0; j < 5; j++) { g.fillStyle = j % 2 ? c : 'rgba(120,98,70,.75)'; g.fillRect(e ? x + ww - cw + j * cw / 5 : x + j * cw / 5, q, cw / 5 + 1, hh); } g.globalAlpha = 1; }
      g.fillStyle = '#f1efe6'; for (const d of [0, 0.25, 0.5, 0.75, 1]) g.fillRect(x + ww * d - 3, q, 6, hh); g.fillRect(x, q + hh * 0.3, ww, 5); g.fillStyle = '#fbf5e4'; g.fillRect(x - 12, q + hh + 6, ww + 24, 9); g.fillStyle = 'rgba(70,56,40,.32)'; g.fillRect(x - 12, q + hh + 15, ww + 24, 7);
      for (let j = 0; j < 3; j++) { const u = x + r() * ww, l = 14 + r() * 40, d = g.createLinearGradient(0, q + hh + 15, 0, q + hh + 15 + l); d.addColorStop(0, 'rgba(96,80,58,.3)'); d.addColorStop(1, 'rgba(96,80,58,0)'); g.fillStyle = d; g.fillRect(u, q + hh + 15, 4 + r() * 5, l); }
    }
  }
  for (const x of [0.4, 23.4]) { g.fillStyle = '#b9b39f'; g.fillRect(x * S, 0, 12, h); g.fillStyle = 'rgba(60,50,40,.35)'; g.fillRect(x * S + 12, 0, 5, h); }
}
// ガラスの とびら：おくに くつばこが すけて、空が うつる
function glass(c, w, h) {
  const q = c.createLinearGradient(0, 0, w, h); q.addColorStop(0, '#9cc4d8'); q.addColorStop(0.55, '#4f7083'); q.addColorStop(1, '#2d4048'); c.fillStyle = q; c.fillRect(0, 0, w, h);
  for (const x of [70, 320]) { c.fillStyle = 'rgba(60,40,26,.55)'; c.fillRect(x, 150, 120, 170); c.fillStyle = 'rgba(214,170,110,.25)'; for (let i = 0; i < 12; i++) c.fillRect(x + 6 + i % 4 * 28, 158 + (i / 4 | 0) * 50, 22, 38); }
  c.fillStyle = 'rgba(255,255,255,.22)'; for (const x of [30, 200, 400]) { c.beginPath(); c.moveTo(x + 50, 0); c.lineTo(x + 100, 0); c.lineTo(x + 30, h); c.lineTo(x - 20, h); c.fill(); }
}
function leaves(c, w, h) { const r = rng(33); c.fillStyle = '#3d5a34'; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#4f7440', '#6a9250', '#8fb35e', '#345030'][r() * 4 | 0]; c.beginPath(); c.ellipse(r() * w, r() * h, 5 + r() * 4, 2.4 + r() * 2, r() * 3, 0, 7); c.fill(); } }
function paving(c, w, h) {
  const q = rng(15); c.fillStyle = '#6c665c'; c.fillRect(0, 0, w, h);
  for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { const v = 112 + q() * 26; c.fillStyle = `rgb(${v},${v - 5},${v - 15})`; c.beginPath(); c.roundRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56, 7); c.fill(); for (let i = 0; i < 26; i++) { c.fillStyle = q() < 0.5 ? 'rgba(50,44,36,.13)' : 'rgba(255,250,236,.11)'; c.beginPath(); c.ellipse(x * 128 + (y % 2) * 64 + q() * 120, y * 64 + q() * 60, 2 + q() * 9, 1 + q() * 5, 0, 0, 7); c.fill(); } }
}

export function createGenkan(keep, o, { dark, paint }) {
  const put = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(keep(g), m); q.position.set(x, y, z); o.add(q); return q; }, lam = a => keep(new THREE.MeshLambertMaterial(a)), basic = a => keep(new THREE.MeshBasicMaterial(a)), tex = (w, h, f) => canvas(keep, w, h, f), X = DOOR;
  put(new THREE.PlaneGeometry(24, 10.5), basic({ map: tex(2048, 896, wall), color: 0xcfc4b0 }), 1, 5.25, 0);
  // ひさし・柱・とびらの わく・花だんの ふち
  const g = batch().box([X - 2.3, 2.75, 0, X + 2.3, 3.0, 2.1], 0xd8ccb0).box([X - 2.34, 2.98, 0, X + 2.34, 3.06, 2.16], 0xf3ead4).box([X - 1.9, 0, 0.01, X + 1.9, 2.75, 0.05], 0x4a5a60).box([X - 2.4, 0, 0, X + 2.4, 0.1, 2.2], 0xb8b3a4).box([X - 2.6, 0, 0, X + 2.6, 0.05, 2.5], 0x9f9b8e);
  for (const x of [X - 2.05, X + 1.85]) g.box([x, 0, 1.75, x + 0.2, 2.75, 1.95], 0xe2d8c0).box([x - 0.05, 0, 1.7, x + 0.25, 0.22, 2.0], 0xa39c8a);
  for (const x of [-1.9, -0.98, -0.04, 0.9, 1.82]) g.box([X + x, 0.1, 0.05, X + x + 0.08, 2.4, 0.12], 0xd9d6cb); for (const y of [0.1, 1.05, 2.36]) g.box([X - 1.9, y, 0.05, X + 1.9, y + 0.08, 0.11], 0xd9d6cb);
  for (const [a, b] of [[0.95, 12.6], [-10.6, -5.2]]) g.box([a, 0, 0.35, b, 0.16, 0.45], 0x8d6a4a).box([a, 0, 1.15, b, 0.16, 1.25], 0x9c7855).box([a, 0.02, 0.45, b, 0.12, 1.15], 0x5b4030);
  // じょうろ と ほうき
  g.box([1.15, 0, 1.45, 1.4, 0.24, 1.63], 0x3f8f9a).box([1.4, 0.14, 1.52, 1.58, 0.18, 1.56], 0x3f8f9a).box([1.2, 0.24, 1.52, 1.24, 0.34, 1.56], 0x3f8f9a).box([1.2, 0.33, 1.52, 1.38, 0.36, 1.56], 0x3f8f9a).box([1.34, 0.24, 1.52, 1.38, 0.34, 1.56], 0x3f8f9a); put(g.build(), paint);
  put(new THREE.PlaneGeometry(3.7, 2.26), basic({ map: tex(512, 320, glass) }), X, 1.25, 0.07);
  put(new THREE.PlaneGeometry(1.04, 0.22), lam({ map: keep(TX.decals.sign({ text: T.signDoorway, w: 1.04, h: 0.22 })) }), X, 2.875, 2.115);
  { const m = put(new THREE.PlaneGeometry(4.4, 2.2), basic({ color: 0x2a2420, transparent: true, opacity: 0.3, depthWrite: false }), X + 0.3, 0.108, 1.0); m.rotation.x = -W; m.renderOrder = 1; }
  // うえこみ と 花
  const map = tex(256, 256, leaves); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(2, 1);
  const bush = keep(new THREE.SphereGeometry(0.5, 36, 24)), p = bush.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.09 * sin(v.x * 17 + v.z * 9) * sin(v.y * 15 + v.x * 4) + 0.05 * sin(v.z * 31 + v.y * 23); p.setXYZ(i, v.x * k, v.y * k, v.z * k); } bush.computeVertexNormals();
  const O = new THREE.Object3D(), spots = [1.5, 2.45, 3.4, 4.4, 5.3, 6.3, 7.2, 8.2, 9.1, -5.7, -6.6, -7.6, -8.5, -9.4], im = keep(new THREE.InstancedMesh(bush, lam({ map }), spots.length)); o.add(im);
  spots.forEach((x, i) => { O.position.set(x, 0.42, 0.7 + (i % 2) * 0.08); O.scale.set(1.15, 0.98 + (i % 3) * 0.1, 0.86); O.rotation.y = i * 1.3; O.updateMatrix(); im.setMatrixAt(i, O.matrix); }); im.computeBoundingSphere(); O.rotation.y = 0;
  const N = 60, petals = keep(new THREE.InstancedMesh(keep(new THREE.IcosahedronGeometry(0.05, 1)), lam({}), N)), r = rng(9), C = [0xe25b4a, 0xf2c23e, 0xf4efe4, 0xe58aa6].map(c => new THREE.Color(c)); o.add(petals);
  for (let i = 0; i < N; i++) { const x = 1.05 + r() * 8.4; O.position.set(i % 5 ? x : -5.4 - r() * 4.6, 0.2 + r() * 0.06, 1.0 + r() * 0.13); O.scale.set(1, 0.6, 1); O.updateMatrix(); petals.setMatrixAt(i, O.matrix); petals.setColorAt(i, C[r() * 4 | 0]); } petals.computeBoundingSphere();
  // しき石の 道と 石の 台
  const road = tex(1024, 512, paving); road.wrapS = road.wrapT = THREE.RepeatWrapping; road.repeat.set(2, 1.8); road.anisotropy = 8; put(new THREE.PlaneGeometry(8.6, 3.9), lam({ map: road, color: 0xe9edf0 }), 0.1, 0.022, 3.9).rotation.x = -W;
  const [sx, , sz] = STAND; put(batch().box([-0.62, 0, -0.62, 0.62, 0.14, 0.62], 0x9ba09b).box([-0.48, 0.14, -0.48, 0.48, 0.62, 0.48], 0x868c88).box([-0.55, 0.62, -0.55, 0.55, 0.72, 0.55], 0xa9aea8).build(), paint, sx, 0, sz);
  const plate = tex(576, 208, (c, w, h) => { c.fillStyle = '#2d302c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8f8a70'; c.lineWidth = 7; c.strokeRect(9, 9, w - 18, h - 18); c.fillStyle = '#e6dfc6'; write(c, T.asa.plate, w / 2, h / 2, 88, { seed: 6, wild: 0.2 }); }); put(new THREE.PlaneGeometry(0.72, 0.26), lam({ map: plate }), sx, 0.39, sz + 0.487);
  const shade = (x, z, w, d) => { const m = put(new THREE.PlaneGeometry(w, d), dark, x + w * 0.2, 0.03, z - d * 0.16); m.rotation.x = -W; m.renderOrder = 2; return m; }; shade(sx + 0.3, sz - 0.1, 3, 1.9);
  // 白い 石の こなの 足あと。げんかんから 台まで まがって
  const print = lam({ map: tex(128, 128, c => { const q = rng(3); c.fillStyle = '#f7f3e8'; for (let i = 0; i < 1300; i++) { const u = q() * 6.28, d = Math.sqrt(q()), heel = i % 3 === 0; c.globalAlpha = 0.42 * (1.1 - d * 0.6); c.beginPath(); c.arc(64 + cos(u) * d * (heel ? 19 : 25), (heel ? 98 : 48) + sin(u) * d * (heel ? 18 : 36), 2.6, 0, 7); c.fill(); } }), transparent: true, depthWrite: false });
  const way = new THREE.QuadraticBezierCurve3(new THREE.Vector3(X + 0.2, 0, 1.1), new THREE.Vector3(-1.6, 0, 4.9), new THREE.Vector3(1.6, 0, 3.6));
  for (let i = 0; i < 13; i++) { const q = way.getPoint(i / 12), d = way.getTangent(i / 12), yaw = Math.atan2(d.x, d.z), s = i % 2 ? 0.14 : -0.14, m = put(new THREE.PlaneGeometry(0.24, 0.36), print, q.x + cos(yaw) * s, q.z < 2.2 ? 0.115 : q.z < 2.5 ? 0.062 : 0.036, q.z - sin(yaw) * s); m.rotation.set(-W, 0, yaw + PI); m.renderOrder = 3; }
  return { shade };
}
