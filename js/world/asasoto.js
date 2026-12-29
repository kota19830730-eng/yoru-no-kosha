// 朝の 外の けしき：空と 町・土の 校庭・木・ぶらんこ・てつぼう・へい・登校の 子・鳥・とんでいく 葉。asaview.js が 使う。
// 太陽は 校舎に むかって 左の うしろ。かげは 右の おくへ のびる。
import * as THREE from 'three';
import { batch } from './builder.js';
import { rng } from './ink.js';

export const GROUND = { 1: -0.45, 2: -4.1, 3: -7.6 };
const { sin, cos, PI, max } = Math;
export const canvas = (keep, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

function sky(g, w, h) {
  const r = rng(23), H = h * 0.5, f = g.createLinearGradient(0, 0, 0, H); ['#4f94d2', '#86bbe2', '#c2dfec', '#f3ead0'].forEach((c, i) => f.addColorStop([0, 0.45, 0.8, 1][i], c)); g.fillStyle = f; g.fillRect(0, 0, w, h);
  // もくもくの 雲：下は かげ、上は 白
  for (let i = 0; i < 15; i++) {
    const x = r() * w, y = H * (0.3 + r() * 0.5), s = 0.45 + r() * 0.9;
    for (const [dy, c] of [[7, 'rgba(158,184,208,.16)'], [0, 'rgba(255,255,255,.2)']]) { const q = rng(100 + i); for (let k = 0; k < 30; k++) { const u = q() * 2 - 1, rad = (12 + q() * 20) * s * (1.15 - Math.abs(u)), up = q() * 15 * s * (1 - Math.abs(u)); for (const o of [-w, 0, w]) { g.fillStyle = c; g.beginPath(); g.ellipse(x + o + u * 92 * s, y + dy * s - up, rad * 1.35, rad * 0.62, 0, 0, 7); g.fill(); } } }
  }
  // 山 2まい
  const ridge = (base, tall, c, seed) => { const q = rng(seed), a = [0, 1, 2, 3].map(() => [q() * 6.28, 0.5 + q()]); g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 6) { let y = 0; a.forEach(([p, k], i) => { y += sin(x / w * PI * 2 * (2 + i * 3) + p) * k / (i + 1); }); g.lineTo(x, base - tall * (0.6 + y * 0.26)); } g.lineTo(w, h); g.fill(); };
  ridge(H + 6, 60, '#a9c3d2', 3); ridge(H + 10, 34, '#8faea8', 8);
  // 町：手前ほど 大きく、色も こく
  const roof = ['#7c5648', '#566777', '#8a6a4e', '#5f6f5c', '#6c5560'], wall = ['#e9e0cb', '#d8d3c6', '#e6d2b4', '#cfd6d8'], poly = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); };
  for (let row = 0; row < 7; row++) {
    const y = H + 4 + row * row * 3, b = 13 + row * 7;
    for (let x = -10; x < w; x += b * (0.95 + r() * 0.9)) {
      if (r() < 0.2) { g.fillStyle = ['#6f8d5c', '#7d9a63', '#5f7f56'][r() * 3 | 0]; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(x + (r() - 0.5) * b, y + b * 0.4 - r() * b * 0.4, b * (0.2 + r() * 0.16), 0, 7); g.fill(); } continue; }
      const hw = b * (0.42 + r() * 0.2), t = b * (0.3 + r() * 0.16), top = r() < 0.18 ? y - b * 0.7 : y; g.fillStyle = wall[r() * 4 | 0]; g.fillRect(x - hw, top, hw * 2, b * 2.2);
      g.fillStyle = 'rgba(70,84,104,.55)'; for (let i = 0; i < 3; i++) g.fillRect(x - hw * 0.75 + i * hw * 0.55, top + b * 0.22, hw * 0.3, b * 0.2);
      g.fillStyle = roof[r() * 5 | 0]; poly([[x - hw * 1.14, top], [x - hw * 0.62, top - t], [x + hw * 0.62, top - t], [x + hw * 1.14, top]]); g.fillStyle = 'rgba(255,240,205,.26)'; poly([[x - hw * 1.14, top], [x - hw * 0.62, top - t], [x - hw * 0.1, top - t], [x - hw * 0.4, top]]);
    }
    g.fillStyle = `rgba(214,226,230,${max(0.03, 0.25 - row * 0.035)})`; g.fillRect(0, y - b, w, b * 2.6);
  }
  g.fillStyle = '#93a47c'; g.fillRect(0, H + 125, w, h);
}
// 土の 校庭：白い 線の トラック・ほうきの あと
function yardMap(g, w, h) {
  const r = rng(61); g.fillStyle = '#c9ae82'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) { g.fillStyle = ['rgba(128,96,58,.07)', 'rgba(246,226,184,.09)', 'rgba(150,118,76,.06)'][r() * 3 | 0]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 44, 3 + r() * 13, 0, 0, 7); g.fill(); }
  for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(92,68,40,.2)' : 'rgba(255,244,214,.2)'; g.fillRect(r() * w, r() * h, 1.6, 1.6); }
  g.strokeStyle = 'rgba(250,247,236,.86)'; for (const k of [0, 26, 52]) { g.lineWidth = 3.4; g.beginPath(); g.roundRect(w * 0.2 + k, h * 0.32 + k, w * 0.6 - k * 2, h * 0.42 - k * 2, h * 0.2 - k); g.stroke(); }
}
// 葉の しげった 木：みき → かげの 葉 → 日の あたる 葉
const leafy = (seed, deep, mid, lit) => (g, w, h) => {
  const r = rng(seed); g.lineCap = 'round';
  const limb = (x, y, a, l, k) => { const u = x + cos(a) * l, v = y + sin(a) * l; for (const [c, q, o] of [['#4d3826', 1, 0], ['#8a6a49', 0.34, -k * 0.25]]) { g.strokeStyle = c; g.lineWidth = k * q; g.beginPath(); g.moveTo(x + o, y); g.lineTo(u + o * 0.7, v); g.stroke(); } if (k > 7) for (const d of [-0.5, 0.06, 0.5]) limb(u, v, a + d + (r() - 0.5) * 0.24, l * (0.62 + r() * 0.14), k * 0.58); };
  limb(w / 2, h - 2, -PI / 2, h * 0.25, 34);
  const blobs = Array.from({ length: 30 }, () => { const a = r() * 7, d = Math.sqrt(r()); return [w * 0.5 + cos(a) * d * w * 0.33, h * 0.38 + sin(a) * d * h * 0.23, w * (0.085 + r() * 0.06)]; }).sort((a, b) => b[1] - a[1]);
  for (const [x, y, s] of blobs) for (let i = 0; i < 260; i++) { const a = r() * 7, d = Math.sqrt(r()) * s, px = x + cos(a) * d, py = y + sin(a) * d * 0.82, k = (-(px - x) * 0.55 - (py - y)) / s + (r() - 0.5) * 0.7; g.fillStyle = k > 0.34 ? lit : k > -0.24 ? mid : deep; g.beginPath(); g.ellipse(px, py, 3.2 + r() * 3.6, 1.8 + r() * 1.6, r() * 3, 0, 7); g.fill(); }
};
const soft = g => { const f = g.createRadialGradient(64, 64, 4, 64, 64, 64); f.addColorStop(0, 'rgba(58,42,34,.62)'); f.addColorStop(0.62, 'rgba(58,42,34,.36)'); f.addColorStop(1, 'rgba(58,42,34,0)'); g.fillStyle = f; g.fillRect(0, 0, 128, 128); };

// gy＝地めんの 高さ、cx＝まん中の x、z0＝校舎の かべの z
export function createSoto(keep, to, { gy, cx = 12, z0 = 3 }) {
  const root = new THREE.Group(); root.position.set(cx, gy, z0); to.add(root); const mesh = (geo, mat, x = 0, y = 0, z = 0, p = root) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); p.add(m); return m; };
  const basic = o => keep(new THREE.MeshBasicMaterial(o)), paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), dark = basic({ map: canvas(keep, 128, 128, soft), transparent: true, depthWrite: false });
  mesh(new THREE.CylinderGeometry(52, 52, 52, 64, 1, true), basic({ map: canvas(keep, 2048, 1024, sky), side: THREE.BackSide, fog: false }), 0, 1.6 - gy * 0.35, 0).renderOrder = -2;
  mesh(new THREE.PlaneGeometry(90, 34), basic({ map: canvas(keep, 1536, 640, yardMap) }), 0, 0, 17).rotation.x = -PI / 2;
  mesh(new THREE.PlaneGeometry(104, 60), basic({ color: 0x8b9c70 }), 0, -0.05, 4).rotation.x = -PI / 2;
  const shade = (x, z, w, d) => { const m = mesh(new THREE.PlaneGeometry(w, d), dark, x + w * 0.24, 0.02, z - d * 0.12); m.rotation.x = -PI / 2; m.renderOrder = 1; return m; };

  // へい・門・ぶらんこ・てつぼう・ジャングルジム・ゴール
  const b = batch(), RED = 0xc8543e, BLUE = 0x3f77a8, YEL = 0xe2b23c, STEEL = 0xaeb6ba;
  for (let x = -40; x < 40; x += 4) if (x !== 4) b.box([x, 0, 29, x + 3.7, 1.1, 29.2], 0xcfc6b2).box([x, 1.1, 28.95, x + 3.7, 1.2, 29.25], 0xe6dfcd);
  for (const x of [3.7, 8.1]) b.box([x - 0.3, 0, 28.8, x + 0.3, 1.9, 29.4], 0xb9a68a).box([x - 0.36, 1.9, 28.74, x + 0.36, 2.02, 29.46], 0xe6dfcd);
  for (const x of [-13, -10.2, -7.4]) b.box([x, 0, 7.4, x + 0.1, 2.5, 7.5], BLUE).box([x, 0, 8.7, x + 0.1, 2.5, 8.8], BLUE); b.box([-13, 2.45, 8.05, -7.3, 2.56, 8.16], BLUE);
  [1.0, 1.25, 1.5].forEach((h, i) => { const x = -4.6 + i * 1.6; for (const d of [0, 1.55]) b.box([x + d, 0, 7.6, x + d + 0.07, h + 0.05, 7.67], [RED, YEL, BLUE][i]); b.box([x, h, 7.62, x + 1.55, h + 0.035, 7.655], STEEL); });
  for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { b.box([13 + i * 0.7, 0, 8 + k * 0.7, 13.05 + i * 0.7, 2.1 - (i % 3 ? 0 : 0.7), 8.05 + k * 0.7], YEL); if (k < 3) for (const y of [0.7, 1.4]) b.box([13 + i * 0.7, y, 8 + k * 0.7, 13.05 + i * 0.7, y + 0.05, 8.7 + k * 0.7], RED).box([13 + k * 0.7, y, 8 + i * 0.7, 13.7 + k * 0.7, y + 0.05, 8.05 + i * 0.7], BLUE); }
  for (const x of [-24, 24]) b.box([x, 0, 14, x + 0.12, 2.1, 14.12], 0xf1eee4).box([x, 0, 19, x + 0.12, 2.1, 19.12], 0xf1eee4).box([x, 2.0, 14, x + 0.12, 2.12, 19.12], 0xf1eee4);
  mesh(b.build(), paint); shade(-9.8, 8.6, 6.4, 2.4); shade(14.4, 9.4, 4.4, 3.2);
  // ぶらんこ：1つは 子どもが こいで いる
  const person = (bag, top) => { const q = batch().box([-0.09, 0, -0.05, -0.02, 0.5, 0.05], 0x33384a).box([0.02, 0, -0.05, 0.09, 0.5, 0.05], 0x33384a).box([-0.14, 0.48, -0.08, 0.14, 0.95, 0.08], top).box([-0.095, 0.98, -0.09, 0.095, 1.2, 0.09], 0xe0ad86).box([-0.115, 1.17, -0.11, 0.115, 1.27, 0.11], 0xe8c33e).box([-0.115, 1.17, -0.19, 0.115, 1.19, -0.1], 0xe8c33e); if (bag) q.box([-0.12, 0.6, 0.08, 0.12, 0.92, 0.22], bag); return q.build(); };
  const swings = [-12.2, -10.9, -9.4, -8.1].map((x, i) => { const s = new THREE.Group(); s.position.set(x + 0.22, 2.48, 8.1); root.add(s); mesh(batch().box([-0.21, -2.0, -0.01, -0.19, 0, 0.01], STEEL).box([0.19, -2.0, -0.01, 0.21, 0, 0.01], STEEL).box([-0.24, -2.05, -0.12, 0.24, -1.99, 0.12], RED).build(), paint, 0, 0, 0, s); if (i === 1 || i === 2) mesh(person(0, i === 1 ? 0x4f8a6a : 0xd98a4a), paint, 0, -2.0, 0, s); return { s, k: i === 1 ? 0.55 : i === 2 ? 0.38 : 0.04, i }; });
  // 木：いつも こちらを むく 1まい絵
  const kinds = [leafy(5, '#35502f', '#5f8545', '#a5bf63'), leafy(17, '#3b5a35', '#6d9350', '#bccd70')].map(f => basic({ map: canvas(keep, 512, 640, f), alphaTest: 0.45, side: THREE.DoubleSide }));
  const trees = [[-19, 9, 6.6], [-15.6, 25.6, 7], [-7.5, 26.6, 6.2], [-1, 26.4, 7.2], [13, 26.4, 6.6], [19.4, 25.4, 7.4], [9.3, 9.4, 5.4], [20.4, 8.6, 6.8], [-26, 24, 7.4], [28, 23, 7]].map(([x, z, h], i) => { const geo = new THREE.PlaneGeometry(h * 0.82, h); geo.translate(0, h / 2 - 0.08, 0); const m = mesh(geo, kinds[i % 2], x, 0, z); shade(x, z, h * 0.95, h * 0.5); return m; });
  // 登校の 子：門から げんかんへ。遠くから 見る 形なので、外に 立つ 場面（gy 0）では 近くに 来る 前に けす
  const kids = [[6, 25, 0xc6473a, 0x3d5f8c], [6.7, 23.6, 0x24304a, 0x7c9a58], [5.2, 20.5, 0xc6473a, 0xd6a13c], [5.9, 14.5, 0x24304a, 0xd9d2c0], [4.9, 11, 0x6d5f94, 0xb35a48]].map(([x, z, bag, top], i) => ({ m: mesh(person(bag, top), paint, x, 0, z), s: shade(x, z, 0.8, 0.5), z, x, i }));
  // 鳥：つばさ 2まいで はばたく
  const wing = keep(new THREE.BufferGeometry()); wing.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.09, 0, 0, 0.09, 0.42, 0, 0.05], 3)); const ink = basic({ color: 0x3a3f4a, side: THREE.DoubleSide });
  const birds = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(), w = [1, -1].map(s => { const m = new THREE.Mesh(wing, ink); m.scale.x = s; g.add(m); return m; }); root.add(g); return { g, w, i }; });
  // 風に とぶ 葉
  const leaf = keep(new THREE.PlaneGeometry(0.07, 0.045)), tone = [0x8fb35e, 0xc9b04e, 0x6a9250].map(c => basic({ color: c, side: THREE.DoubleSide })), leaves = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(leaf, tone[i % 3]); root.add(m); return { m, i }; });
  const at = new THREE.Vector3();
  return { root, dark, paint, update(x, z, time) {
    trees.forEach((t, i) => { t.getWorldPosition(at); t.rotation.set(0, Math.atan2(x - at.x, z - at.z), sin(time * 0.9 + i * 1.7) * 0.012); });
    for (const q of swings) q.s.rotation.x = sin(time * 2.15 + q.i * 1.4) * q.k;
    for (const k of kids) { const u = k.z - time * 0.75, step = time * 5.5 + k.i * 1.3; k.m.visible = k.s.visible = u > (gy ? 1 : 9); k.m.position.set(k.x + sin(time * 0.6 + k.i) * 0.08, Math.abs(sin(step)) * 0.035, u); k.m.rotation.z = sin(step) * 0.04; k.s.position.z = u - 0.05; }
    for (const { g, w, i } of birds) { const u = time * 2.3 - i * 0.9; g.position.set(-17 + u + (i % 2) * 0.7, 9.5 + (i % 3) * 0.55 + sin(time + i) * 0.25, 18 + i * 0.8); g.rotation.set(0, PI / 2, 0); w[0].rotation.z = sin(time * 9 + i) * 0.6; w[1].rotation.z = -w[0].rotation.z; }
    for (const { m, i } of leaves) { const u = (time * 0.16 + i * 0.381) % 1; m.position.set(-6 + u * 11 + (i * 1.7) % 4, 3.4 - u * 3.2 + sin(time * 2 + i) * 0.22, 0.9 + (i * 1.31) % 5.5); m.rotation.set(time * 2.2 + i, time * 1.6 + i * 2, 0); }
  } };
}
