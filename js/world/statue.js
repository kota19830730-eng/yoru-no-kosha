// 2階：石こうの 人の 見せ方。ろうかで 近づく・ゆかの 白い あと・こぼれる 粉・画板と 絵（だんどりは mysteries/frights.js と tsukamaru.js）
import * as THREE from 'three';
import { makeStatue } from './figures.js';
import { poseable, BOARDS } from './statuepose.js';
import { rng } from './ink.js';

const paint = (keep, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const { sin, cos, PI, max, min, floor } = Math;
// 画用紙：ざらざらと、ふちの よごれ
function sheet(g, w, h, r) {
  g.fillStyle = '#cfc4a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(80,60,34,.06)' : 'rgba(255,250,230,.08)'; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
  const v = g.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.68); v.addColorStop(0, 'rgba(70,50,26,0)'); v.addColorStop(1, 'rgba(60,42,20,.4)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
}
// もくたんの 絵：夜の ろうかに 立つ、光を もった まっ黒な 子。おくに だれか いる
function kage(g, w, h) {
  const r = rng(41); sheet(g, w, h, r); g.lineCap = 'round'; const vx = 262, vy = 236;
  const coal = (x, y, u, v, wide, a) => { const n = max(2, floor(Math.hypot(u - x, v - y) / 3)); for (let i = 0; i <= n; i++) { const k = i / n, s = wide * (0.7 + r() * 0.6); g.globalAlpha = a * (0.4 + r() * 0.6); g.fillStyle = '#1d1a18'; g.beginPath(); g.ellipse(x + (u - x) * k + (r() - 0.5) * wide * 0.7, y + (v - y) * k + (r() - 0.5) * wide * 0.7, s * 0.5, s * 0.36, r() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
  // 面を ななめの 線で ぬる
  const fill = (pts, dark, step = 5) => { g.save(); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.clip(); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys), H = y1 - y0; for (let x = x0 - H; x < x1 + 10; x += step * (0.6 + r() * 0.8)) coal(x, y1 + 4, x + H * 0.8, y0 - 4, 3.6, dark); g.fillStyle = 'rgba(29,26,24,' + dark * 0.55 + ')'; g.fillRect(x0, y0, x1 - x0, H); g.restore(); };
  fill([[0, 0], [w, 0], [vx + 58, vy - 62], [vx - 58, vy - 62]], 0.78, 4); fill([[0, 0], [vx - 58, vy - 62], [vx - 58, vy + 66], [0, h - 60]], 0.55, 4); fill([[w, 0], [vx + 58, vy - 62], [vx + 58, vy + 66], [w, h - 60]], 0.66, 4); fill([[vx - 58, vy - 62], [vx + 58, vy - 62], [vx + 58, vy + 66], [vx - 58, vy + 66]], 0.62, 4);
  for (const [x, y] of [[0, 0], [w, 0], [0, h - 60], [w, h - 60]]) coal(x, y, vx + (x ? 58 : -58), vy + (y ? 66 : -62), 4, 0.8);
  // まどと とびら
  const wall = (s, a, b, top, low) => [[a, top], [b, top], [b, low], [a, low]].map(([k, q]) => { const d = 58 + (max(vx, w - vx) - 58) * k; return [vx + s * d, vy + (q < 0 ? -62 - (vy - 62) * k : 66 + (h - 60 - vy - 66) * k) * Math.abs(q)]; }), out = p => p.forEach((q, i) => coal(...q, ...p[(i + 1) % 4], 3, 0.8));
  for (const [a, b] of [[0.04, 0.16], [0.24, 0.46], [0.58, 0.96]]) { const p = wall(-1, a, b, -0.72, 0.16); g.fillStyle = 'rgba(232,222,190,.6)'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.fill(); out(p); const m = wall(-1, (a + b) / 2, b, -0.72, 0.16); coal(...m[0], ...m[3], 3, 0.8); }
  for (const [a, b] of [[0.08, 0.2], [0.42, 0.74]]) { const p = wall(1, a, b, -0.66, 0.97); fill(p, 0.4); out(p); }
  // ゆかに のびる 光と、子の かげ
  const L = g.createRadialGradient(330, 396, 6, 330, 396, 200); L.addColorStop(0, 'rgba(255,226,140,.95)'); L.addColorStop(0.35, 'rgba(236,184,84,.45)'); L.addColorStop(1, 'rgba(210,150,50,0)'); g.fillStyle = L; g.fillRect(0, 150, w, h); g.strokeStyle = '#d99a2a'; for (let i = 0; i < 46; i++) { const a = r() * 7, d = 26 + r() * 40; g.globalAlpha = 0.18 + r() * 0.3; g.lineWidth = 1 + r() * 2.4; g.beginPath(); g.moveTo(330 + cos(a) * d, 394 + sin(a) * d); g.lineTo(330 + cos(a) * (d + 30 + r() * 80), 394 + sin(a) * (d + 30 + r() * 80)); g.stroke(); } g.globalAlpha = 1;
  // おくの 白い 人（じぶんを かいた）：ベールと 長い 服、たれた うで
  fill([[272, 188], [332, 188], [334, 300], [270, 300]], 0.7, 3); const pale = p => { g.fillStyle = '#ddd5bd'; g.beginPath(); p.forEach((q, i) => i ? g.quadraticCurveTo(...q) : g.moveTo(...q)); g.fill(); };
  pale([[301, 193], [316, 195, 314, 214], [319, 232, 320, 244], [322, 262, 321, 272], [315, 262, 314, 250], [316, 280, 320, 306], [301, 311, 283, 306], [287, 280, 288, 250], [287, 262, 281, 272], [280, 256, 283, 242], [285, 226, 288, 214], [286, 195, 301, 193]]); g.fillStyle = '#b3a98f'; g.beginPath(); g.ellipse(301, 209, 6.6, 9.4, 0.14, 0, 7); g.fill(); g.fillStyle = '#100e0c'; for (const x of [298, 304]) { g.beginPath(); g.ellipse(x, 208 + (x - 301) * 0.15, 1.9, 2.5, 0, 0, 7); g.fill(); g.fillRect(x - 0.5, 209, 1, 6); } for (const [x, u] of [[293, 289], [298, 297], [304, 305], [309, 313]]) coal(x, 236, u, 304, 1.5, 0.6);
  // まっ黒な 子：うしろすがた。ぼさぼさの かみ、うわぎの すそ、のばした 手
  const kid = c => { g.fillStyle = c; g.beginPath(); g.moveTo(214, 262); for (const q of [[238, 256, 250, 276], [262, 296, 253, 322], [250, 333, 243, 338], [262, 342, 269, 356], [288, 376, 319, 388], [328, 394, 322, 403], [312, 408, 290, 401], [268, 392, 260, 384], [262, 420, 270, 452], [262, 462, 252, 462], [255, 510, 252, 556], [272, 566, 268, 574], [246, 580, 233, 572], [234, 520, 226, 472], [219, 520, 214, 572], [200, 580, 181, 574], [178, 565, 194, 556], [190, 510, 192, 462], [180, 462, 173, 454], [180, 420, 180, 392], [172, 412, 170, 436], [166, 446, 157, 440], [154, 400, 166, 362], [174, 344, 194, 338], [180, 326, 178, 308], [172, 270, 214, 262]]) g.quadraticCurveTo(...q); g.fill(); };
  g.save(); g.shadowColor = 'rgba(20,16,14,.9)'; g.shadowBlur = 7; kid('#171412'); g.restore(); for (let i = 0; i < 34; i++) { const a = PI + r() * PI, x = 216 + cos(a) * 34, y = 300 + sin(a) * 36; coal(x, y, x + cos(a) * (8 + r() * 9) + r() * 8 - 4, y + sin(a) * 9 + 6, 2.2, 0.9); } for (let i = 0; i < 16; i++) coal(182 + i * 4.6, 318 + r() * 8, 181 + i * 4.7, 332 + r() * 10, 2.4, 0.9);
  fill([[190, 576], [262, 576], [170, 640], [0, 640], [0, 622]], 0.75, 3); g.strokeStyle = 'rgba(120,110,96,.35)'; g.lineWidth = 1.4; for (let i = 0; i < 40; i++) { const x = 184 + r() * 70, y = 350 + r() * 90; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 9 + r() * 14, y - 16 - r() * 16); g.stroke(); }
  // ふちどる 光と、手の 中の ライト
  g.strokeStyle = 'rgba(246,200,110,.85)'; g.lineWidth = 2.6; for (const [x, y, u, w2, m, n] of [[252, 290, 259, 306, 251, 326], [262, 345, 282, 370, 314, 383], [262, 392, 262, 420, 268, 448], [253, 470, 256, 510, 253, 552]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(u, w2, m, n); g.stroke(); } g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(330, 393, 9, 0, 7); g.fill();
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(30,26,24,.1)'; g.beginPath(); g.ellipse(r() * w, r() < 0.5 ? r() * 60 : h - r() * 60, 12 + r() * 16, 9 + r() * 9, r() * 3, 0, 7); g.fill(); } // ゆびの あと
}
// 3回目：いそいで かいた 絵
export function heta(g, w, h) {
  sheet(g, w, h, rng(7)); g.save(); g.scale(w / 400, h / 500); g.strokeStyle = '#241f1c'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
  g.beginPath(); g.ellipse(205, 165, 98, 84, -0.12, 0.1, 6.5); g.stroke(); line(200, 250, 212, 385); line(208, 290, 112, 250); line(207, 290, 300, 322); line(212, 385, 150, 462, 128, 456); line(212, 385, 268, 466, 296, 462);
  g.beginPath(); g.arc(168, 150, 13, 0, 7); g.stroke(); g.beginPath(); g.arc(246, 138, 20, 0, 7); g.stroke(); g.fillStyle = '#241f1c'; for (const [x, y] of [[170, 153], [240, 141]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.beginPath(); g.arc(205, 178, 38, 0.15, 2.9); g.stroke(); for (let i = 0; i < 4; i++) line(165 + i * 26, 84 - i % 2 * 8, 158 + i * 30, 44 + i % 2 * 12);
  g.strokeStyle = '#c08a1c'; for (let i = 0; i < 6; i++) { const a = -0.8 + i * 0.32; line(318 + cos(a) * 16, 322 + sin(a) * 16, 318 + cos(a) * 58, 322 + sin(a) * 58); } g.restore();
}
// 画板の うら：古い 板と、こびりついた 絵の具
function plank(g, w, h) {
  const r = rng(19); g.fillStyle = '#7d6143'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = r() * w; g.strokeStyle = r() < 0.55 ? 'rgba(20,12,6,.28)' : 'rgba(150,116,76,.16)'; g.lineWidth = 0.6 + r() * 2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + r() * 14 - 7, h * 0.3, x + r() * 14 - 7, h * 0.7, x + r() * 10 - 5, h); g.stroke(); }
  g.fillStyle = 'rgba(16,9,4,.75)'; for (const x of [0.335, 0.67]) g.fillRect(w * x, 0, 3, h); g.fillStyle = '#5e452d'; for (const y of [0.13, 0.8]) { g.fillRect(14, h * y, w - 28, 44); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(14, h * y + 44, w - 28, 6); g.fillStyle = '#8c8878'; for (const x of [34, w / 2, w - 34]) { g.beginPath(); g.arc(x, h * y + 22, 5, 0, 7); g.fill(); } g.fillStyle = '#5e452d'; }
  for (let i = 0; i < 70; i++) { g.fillStyle = ['rgba(196,190,172,.6)', 'rgba(116,40,34,.55)', 'rgba(40,66,84,.6)', 'rgba(24,20,18,.7)'][floor(r() * 4)]; const x = r() * w, y = h * (0.3 + r() * 0.5), s = 1 + r() ** 3 * 13; g.beginPath(); g.ellipse(x, y, s, s * (0.7 + r()), r() * 3, 0, 7); g.fill(); if (r() < 0.25) g.fillRect(x - 1, y, 2.4, 14 + r() * 40); }
}

export function statueView(game, keep, root) {
  const { v, scene } = game.mysteries.statue, man = makeStatue(keep), P = poseable(keep, man), g = man.root; root.add(g);
  // ---- 画板
  const board = new THREE.Group(), lam = o => keep(new THREE.MeshLambertMaterial(o)), add = (geo, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(keep(geo), m); q.position.set(x, y, z); board.add(q); return q; }; P.chest.add(board); let art, faces;
  const build = () => { // はじめて つかまった 時に、暗い 間に かく
    if (art) return; faces = [paint(keep, 512, 640, kage), paint(keep, 512, 640, heta)]; add(new THREE.BoxGeometry(0.44, 0.55, 0.016), lam({ color: 0x4b3826 })); add(new THREE.PlaneGeometry(0.44, 0.55), lam({ map: paint(keep, 410, 512, plank) }), 0, 0, -0.0085).rotation.y = PI;
    art = add(new THREE.PlaneGeometry(0.4, 0.5), lam({ map: faces[0] }), 0, -0.008, 0.0095); const metal = keep(new THREE.MeshPhongMaterial({ color: 0x55585c, specular: 0x99a0aa, shininess: 40 })); add(new THREE.BoxGeometry(0.1, 0.03, 0.03), metal, 0, 0.262, 0);
  };
  const coal = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.0055, 0.007, 0.075, 8)), lam({ color: 0x0c0b0b })); P.chest.add(coal);
  // ---- ひきずった 白い あと。うごいた 分だけ のこる
  const N = 40, dust = paint(keep, 128, 128, (c, w, h) => { const r = rng(5); for (let i = 0; i < 1500; i++) { const y = r() * h, e = sin(y / h * PI), x = w / 2 + (r() + r() + r() - 1.5) * w * 0.42; c.fillStyle = 'rgba(226,222,208,' + r() * 0.34 * e + ')'; c.fillRect(x, y, 1 + r() * 2, 3 + r() * 12); } });
  const trail = new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(0.62, 0.5)), keep(new THREE.MeshLambertMaterial({ map: dust, transparent: true, depthWrite: false })), N); keep(trail); trail.count = 0; trail.frustumCulled = false; trail.renderOrder = 1; root.add(trail); const o = new THREE.Object3D(); let used = 0, lx = v.x, lz = v.z;
  const drag = () => { const d = Math.hypot(v.x - lx, v.z - lz); if (scene.v.t >= 0 || d > 1.2) { lx = v.x; lz = v.z; return; } if (d < 0.36) return; o.position.set((v.x + lx) / 2, 0.007, (v.z + lz) / 2); o.rotation.set(-PI / 2, 0, Math.atan2(v.x - lx, v.z - lz)); o.scale.set(1, 1, 1); o.updateMatrix(); trail.setMatrixAt(used++ % N, o.matrix); trail.count = min(used, N); trail.instanceMatrix.needsUpdate = true; lx = v.x; lz = v.z; };
  // ---- こぼれる 粉
  const M = 90, pos = new Float32Array(M * 3).fill(-9), vel = new Float32Array(M), pg = keep(new THREE.BufferGeometry()); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const powder = new THREE.Points(pg, keep(new THREE.PointsMaterial({ color: 0xd8d2c0, size: 0.011, transparent: true, opacity: 0.85, depthWrite: false }))); powder.frustumCulled = false; root.add(powder); let next = 0, was = '', time = 0; const w3 = new THREE.Vector3();
  const spill = (n, x, y, z, wide) => { for (let i = 0; i < n; i++) { const k = next++ % M; w3.set(x + (Math.random() - 0.5) * wide, y + (Math.random() - 0.5) * 0.12, z + (Math.random() - 0.5) * 0.1).applyMatrix4(g.matrixWorld); pos.set([w3.x, w3.y, w3.z], k * 3); vel[k] = Math.random() * 0.15; } };

  let moved = 0, settle = 0, side = 1, fall = 0;
  const view = dt => {
    if (v.moving) { moved = 0.25; } else if (moved > 0) { moved = 0; settle = 0.34; side = -side; fall = 2.2; g.updateMatrixWorld(); spill(26, 0, 1.3, 0.05, 0.5); spill(14, 0.16 * side, 1.02, 0.2, 0.2); } settle = max(0, settle - dt); fall = max(0, fall - dt); const late = floor(settle / 0.34 * 3 + 0.999) / 3;
    time += dt; const on = scene.v.t >= 0, t = scene.v.t, pose = game.options.scare ? v.pose : 'back'; if (on) build(); drag();
    const busy = on && pose === 'draw', move = busy ? [sin(t * 13) * 0.035 + sin(t * 4.1) * 0.03, sin(t * 9.3) * 0.02, sin(t * 13 + 1) * 0.008] : null, turn = P.set(pose, move); g.position.set(v.x, 0, v.z); g.rotation.y = v.yaw + turn + late * 0.17 * side; g.rotation.z = late * 0.035 * side;
    const B = on && BOARDS[pose]; board.visible = !!B; coal.visible = busy; if (B) { board.position.set(B[0], B[1], B[2]); board.rotation.set(B[3], B[4], B[5], 'YXZ'); art.material.map = faces[scene.v.kind === 'twist' ? 1 : 0]; }
    if (busy) { coal.position.set(-0.02 + move[0], 1.375 + move[1], 0.36 + move[2]); coal.rotation.set(1.1, 0, 0.5); }
    if (pose !== was) { was = pose; if (on) spill(40, 0, 1.25, 0.12, 0.6); } if (busy && Math.random() < dt * 26) spill(1, -0.2, 1.12, 0.2, 0.3);
    powder.visible = on || fall > 0; if (powder.visible) { for (let k = 0; k < M; k++) { if (pos[k * 3 + 1] < 0) continue; vel[k] = min(0.9, vel[k] + dt * 1.6); pos[k * 3 + 1] -= vel[k] * dt; pos[k * 3] += sin(time * 3 + k) * dt * 0.02; } pg.attributes.position.needsUpdate = true; }
  };
  view.watch = () => scene.v.t >= 0 && ['peek', 'show'].includes(v.pose); // かべの 絵が みんな こちらを 見る
  return view;
}
