// 「4階が 消える 夜」の 見た目：校庭の 校舎と おばけ・のぼる 階だんと 13だん目・光の つぶに なる 4階。だんどりは mysteries/nobori.js の v を 見る だけ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { rng } from './ink.js';
import { makeGirl, makeJintai, makeKinjiro, makeWatcher, makeYotsuba } from './figures.js';
import { makeWagon } from './props4.js';
import * as M from './moves.js';
import { YARD, NOBORI } from './nobori.js';
import { DAN, WAGON_AT } from '../mysteries/nobori.js';

const cut = k => Math.max(0, Math.min(1, k)), soft = k => { k = cut(k); return k * k * (3 - 2 * k); }, mix = (a, b, k) => a + (b - a) * k;
const bin = () => { const trash = []; return { trash, keep: o => { trash.push(o); return o; } }; };
const face = (o, x, z) => { o.rotation.y = Math.atan2(x - o.position.x, z - o.position.z); };
const canvas = (keep, w, h, draw, color = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); if (color) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const glow = (keep, to, map, x, y, z, size, color, k) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: k }))); s.position.set(x, y, z); s.scale.setScalar(size); to.add(s); return s; };
// のぼっていく 光の つぶ。area＝[x0, x1, y0, y1, z0, z1]
export function motes(keep, to, n, area, size, color = 0xffcc80) {
  const r = rng(29), [x0, x1, y0, y1, z0, z1] = area, p = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { p.set([mix(x0, x1, r()), mix(y0, y1, r()), mix(z0, z1, r())], i * 3); v.push([0.12 + r() * 0.3, r() * 7]); }
  const g = keep(new THREE.BufferGeometry()); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), Math.hypot(x1 - x0, y1 - y0, z1 - z0));
  const m = new THREE.Points(g, keep(new THREE.PointsMaterial({ size, map: keep(TX.halo()), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); to.add(m);
  return { m, update(dt, time) { for (let i = 0; i < n; i++) { p[i * 3 + 1] += v[i][0] * dt * (y1 - y0) * 0.3; p[i * 3] += Math.sin(time + v[i][1]) * dt * 0.05; if (p[i * 3 + 1] > y1) p[i * 3 + 1] = y0; } g.attributes.position.needsUpdate = true; } };
}
// すける 体。さきに 形だけを 書いて、うしろの 部品が すけて 重ならない ように する。もどり値(0〜1)
export function ghostly(keep, root) {
  const mats = new Map(), list = []; root.traverse(m => { if (m.isSkinnedMesh || m.isMesh) list.push(m); });
  for (const m of list) {
    const all = [m.material].flat(); for (const q of all) if (!mats.has(q)) { mats.set(q, q.opacity); if (!q.transparent) { q.transparent = true; q.needsUpdate = true; } }
    if (!m.isSkinnedMesh) continue; const only = keep(new THREE.MeshBasicMaterial({ colorWrite: false })), q = new THREE.SkinnedMesh(m.geometry, only); q.renderOrder = 5; m.renderOrder = 6; m.parent.add(q); q.position.copy(m.position); q.bind(m.skeleton, m.bindMatrix);
  }
  return k => { for (const [q, o] of mats) q.opacity = o * k; };
}

// 13だん目（足の ある だん）。まえ＝+z
function makeDan(keep) {
  const g = new THREE.Group(), body = new THREE.Group(), paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x39434b, emissiveIntensity: 0.35 })), flat = c => keep(new THREE.MeshBasicMaterial({ color: c })), mesh = (geo, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; }; g.add(body);
  const slab = mesh(batch().box([-0.5, 0.2, -0.17, 0.5, 0.4, 0.17], 0x7d8991).box([-0.5, 0.4, -0.17, 0.5, 0.405, 0.17], 0xa0acb3).box([-0.5, 0.38, 0.17, 0.5, 0.405, 0.176], 0x2c3234).build(), paint, body), white = flat(0xe6e0cc), ink = flat(0x14100e), shine = flat(0xffffff);
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(s * 0.2, 0.2, 0); body.add(l); mesh(batch().box([-0.035, -0.17, -0.04, 0.035, 0.02, 0.03], 0x5e676c).box([-0.05, -0.2, -0.05, 0.05, -0.15, 0.12], 0x3a4145).build(), paint, l); return l; });
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.14, 0.31, 0.177); body.add(e); mesh(new THREE.CircleGeometry(0.066, 24), white, e); const p = mesh(new THREE.CircleGeometry(0.03, 18), ink, e, 0.01, 0.01, 0.003); mesh(new THREE.CircleGeometry(0.009, 10), shine, p, 0.01, 0.01, 0.002); return e; });
  const mouth = mesh(new THREE.TorusGeometry(0.034, 0.007, 6, 16, Math.PI), ink, body, 0, 0.255, 0.177); mouth.rotation.z = Math.PI; return { g, body, slab, legs, eyes };
}
const cheer = t => ({ a0f: 2.2 + Math.sin(t * 6) * 0.2, a1f: 2.2 - Math.sin(t * 6) * 0.2, a0o: 0.3, a1o: 0.3, a0e: 0.5, a1e: 0.5 });

// ---- 校庭
export function createYardProps(data, game, floor) {
  const { trash, keep } = bin(), root = new THREE.Group(), v = game.mysteries.yard, { mid: X, wide: W, high: HF, panes: N } = YARD, halo = keep(TX.halo()), px = 60;
  const mesh = (geo, mat, x = 0, y = 0, z = 0, to = root) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; }, basic = o => keep(new THREE.MeshBasicMaterial({ fog: false, ...o })), WALL = 0x8b94ab;
  const PANE = { x: 0.13, w: 0.74, y: 52, h: 108 };
  const row = f => canvas(keep, W * px, HF * px, (g, w, h) => {
    const r = rng(31 + f * 7); g.fillStyle = '#5b636c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.55 ? 'rgba(20,24,34,.06)' : 'rgba(170,180,190,.035)'; g.beginPath(); g.ellipse(r() * w, r() * h, 10 + r() * 70, 5 + r() * 26, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 80; i++) { const x = r() * w, l = 30 + r() * 130, q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, 'rgba(14,16,22,.36)'); q.addColorStop(1, 'rgba(14,16,22,0)'); g.fillStyle = q; g.fillRect(x, 0, 3 + r() * 10, l); }
    g.strokeStyle = 'rgba(16,18,24,.5)'; g.lineWidth = 1.4; for (let i = 0; i < 9; i++) { let x = r() * w, y = r() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) g.lineTo(x += (r() - 0.5) * 34, y += 5 + r() * 14); g.stroke(); }
    g.fillStyle = '#3c434c'; g.fillRect(0, h - 9, w, 9); g.fillStyle = '#7b848d'; g.fillRect(0, h - 13, w, 4);
    for (let i = 0; i < N; i++) {
      const cw = w / N, x = (i + PANE.x) * cw, ww = cw * PANE.w, { y, h: hh } = PANE; g.fillStyle = '#23282f'; g.fillRect(x - 7, y - 7, ww + 14, hh + 14); const q = g.createLinearGradient(0, y, 0, y + hh); q.addColorStop(0, '#1c2c4c'); q.addColorStop(1, '#0a1020'); g.fillStyle = q; g.fillRect(x, y, ww, hh);
      g.fillStyle = 'rgba(140,170,215,.12)'; g.beginPath(); g.moveTo(x + ww * 0.2, y); g.lineTo(x + ww * 0.42, y); g.lineTo(x + ww * 0.2, y + hh); g.lineTo(x, y + hh); g.fill(); if (r() < 0.5) { g.fillStyle = 'rgba(120,120,110,.3)'; g.fillRect(x, y, ww * (0.12 + r() * 0.2), hh); }
      g.fillStyle = '#aab2b8'; for (const k of [0, 0.25, 0.5, 0.75, 1]) g.fillRect(x + ww * k - 2.5, y, 5, hh); g.fillRect(x, y - 2, ww, 5); g.fillRect(x, y + hh * 0.32, ww, 4); g.fillStyle = '#8b939a'; g.fillRect(x - 6, y + hh, ww + 12, 7);
    }
  });
  for (const f of [1, 2, 3]) mesh(new THREE.PlaneGeometry(W, HF), basic({ map: row(f), color: WALL }), X, (f - 0.5) * HF, 0);
  // 4階：左から 消えて いく（すける ぐあいの 絵を 横に ずらす）
  const mask = canvas(keep, 1024, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#000'); q.addColorStop(0.1, '#050505'); q.addColorStop(0.42, '#5a5a5a'); q.addColorStop(0.62, '#fff'); g.fillStyle = q; g.fillRect(0, 0, w, h); const r = rng(5); for (let i = 0; i < 700; i++) { const x = r() * w * 0.62; g.fillStyle = `rgba(0,0,0,${0.5 * (1 - x / w)})`; const s = 3 + r() * 8; g.fillRect(x, r() * h, s, s); } }, false); mask.wrapS = THREE.ClampToEdgeWrapping;
  mesh(new THREE.PlaneGeometry(W, HF), basic({ map: row(4), color: WALL, transparent: true, alphaMap: mask }), X, 3.5 * HF, 0);
  // 4階の 明かり：まど 1つずつ
  const cw = W / N, at = i => X - W / 2 + (i + PANE.x + PANE.w / 2) * cw, paneY = 3 * HF + HF - (PANE.y + PANE.h / 2) / px, warm = canvas(keep, 128, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#ffe3a0'); q.addColorStop(1, '#e9a44c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#aab2b8'; for (const k of [0.25, 0.5, 0.75]) g.fillRect(w * k - 1.5, 0, 3, h); g.fillRect(0, h * 0.32, w, 2.5); g.fillStyle = 'rgba(120,60,20,.35)'; g.fillRect(w * 0.06, h - 13, w * 0.15, 13); g.fillRect(w * 0.8, h - 11, w * 0.14, 11); });
  const lamps = [...Array(N).keys()].map(i => { const m = mesh(new THREE.PlaneGeometry(cw * PANE.w, PANE.h / px), basic({ map: warm, transparent: true }), at(i), paneY, 0.02); return { m, s: glow(keep, root, halo, at(i), paneY, 0.5, 6.4, 0xb06a22, 0.4), k: 1 }; });
  // 柱・ひさし・げんかん・屋上の さく
  const b = batch(); for (let i = 0; i <= N; i++) { const x = X - W / 2 + i * cw; b.box([x - 0.17, 0, 0, x + 0.17, 3 * HF, 0.28], 0x4c545e); } for (const f of [1, 2, 3]) b.box([X - W / 2, f * HF - 0.16, 0, X + W / 2, f * HF, 0.4], 0x59626c);
  b.box([X - 3.4, 3.1, 0, X + 3.4, 3.4, 2.6], 0x59626c).box([X - 3.2, 0, 2.2, X - 2.9, 3.1, 2.5], 0x4c545e).box([X + 2.9, 0, 2.2, X + 3.2, 3.1, 2.5], 0x4c545e).box([X - 3.4, 0, 0, X + 3.4, 0.14, 2.6], 0x454d57).box([X + W / 2 - 0.9, 0, 0.1, X + W / 2 - 0.76, 3 * HF, 0.24], 0x3d444c); mesh(b.build(), basic({ vertexColors: true, color: 0x7f889e }));
  mesh(new THREE.PlaneGeometry(5.6, 2.9), basic({ map: canvas(keep, 560, 290, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#3a6350'); q.addColorStop(1, '#16261f'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#8c949b'; for (let i = 0; i < 5; i++) g.fillRect(i * w / 4 - 4, 0, 8, h); g.fillRect(0, h * 0.36, w, 5); g.fillRect(0, 0, w, 6); }) }), X, 1.55, 0.06);
  // まどの よつば（かげ絵）
  const yo = makeYotsuba(keep), hold = new THREE.Group(), sill = paneY - PANE.h / px / 2, dark = basic({ color: 0x2a1408, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, 1, 0), -sill)] }); hold.position.set(at(6), sill - 0.78, 0.14); hold.scale.set(1.6, 1.6, 0.3); hold.add(yo.root); root.add(hold); yo.root.traverse(m => { if (m.isSkinnedMesh) m.material = m.material.map(() => dark); else if (m.isMesh) m.visible = false; });
  // 朝が 近い 空・空の てっぺん・光の つぶ
  mesh(new THREE.PlaneGeometry(150, 36), basic({ transparent: true, depthWrite: false, map: canvas(keep, 16, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(60,70,130,0)'); q.addColorStop(0.55, 'rgba(110,92,150,.42)'); q.addColorStop(1, 'rgba(226,142,110,.8)'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) }), X, 15, -26).renderOrder = -5;
  { const m = mesh(new THREE.CircleGeometry(46, 48), basic({ color: 0x04081a }), X, 36.2, -2); m.rotation.x = Math.PI / 2; const o = floor.root.getObjectByName('outside'); if (o) o.traverse(q => { if (q.geometry && q.geometry.type === 'CylinderGeometry' && q.material.transparent) q.visible = false; }); }
  const dust = motes(keep, root, 460, [X - W / 2, X + W * 0.2, 3 * HF, 3 * HF + 6.5, 0.3, 1.2], 0.17);
  // おばけたち（だれが 話すかは v.who）
  const Z = YARD.z, all = [], put = (n, o, x, z, tx, tz) => { o.position.set(x, 0, z); face(o, tx, tz); root.add(o); all.push({ n, o, y: o.position.y, hop: 0 }); return o; };
  const girl = makeGirl(keep, { ghost: true }), jin = makeJintai(keep), kin = makeKinjiro(keep), wat = makeWatcher(keep), dan = makeDan(keep); girl.faces[0].visible = false; girl.faces[1].visible = true; kin.smile.visible = true; kin.stern.visible = false;
  put(0, girl.root, 10.75, Z - 3.5, 12.2, Z); put(1, jin.body, 9.5, Z - 4.1, 12.5, Z - 1); put(2, dan.g, 12.25, Z - 5, 12.6, Z); put(5, kin.root, 14.6, Z - 3.9, 13, Z - 0.5); put(6, wat.root, 15.9, Z - 4.6, 13.2, Z - 1);
  let time = 0;
  return { root, update(dt) {
    time += dt; mask.offset.x = mix(0.95, 0.05, soft(v.gone)); dust.m.material.opacity = 0.15 + 0.85 * soft(v.gone * 2); dust.update(dt, time); yo.stand(time, 1, true);
    lamps.forEach((l, i) => { l.k += ((i < v.dark ? 0 : 1) - l.k) * Math.min(1, dt * 5); l.m.material.opacity = l.k; l.s.material.opacity = 0.4 * l.k; });
    for (const a of all) { a.hop += ((v.who === a.n || v.who === -1 ? 1 : 0) - a.hop) * Math.min(1, dt * 5); a.o.position.y = Math.abs(Math.sin(time * 6 + a.n)) * 0.12 * a.hop + (a.n === 2 ? Math.abs(Math.sin(time * 3)) * 0.3 : 0); }
    girl.set(0.9, time); girl.pose({ lean: 0.02, a1f: 2.1, a1o: 0.5, a1e: 0.25, a0f: 0.4, a0e: 1.4 }, M.breathe(time), dt); jin.pose({ a0f: 0.5, a1f: 0.5, a0e: 1.9, a1e: 1.9, a0t: 0.5, a1t: 0.5, hx: -0.3 }, M.breathe(time), dt); wat.set(1, time); wat.pose({ ...M.KAGE.walk, hx: -0.15, a0f: 0.3 }, M.breathe(time, 1.2), dt); kin.pose({ ...M.KIN.read, hx: 0 }, M.breathe(time, 0.5), dt);
  }, dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}

// ---- 階だん
export function createClimbProps(data, game) {
  const { trash, keep } = bin(), root = new THREE.Group(), v = game.mysteries.dan, S = NOBORI, halo = keep(TX.halo()), paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); root.add(m); return m; }, L = S.n * S.run, H = S.n * S.rise;
  for (const z of [S.z0 + 0.07, S.z1 - 0.07]) mesh(new THREE.BoxGeometry(Math.hypot(L, H), 0.05, 0.05), keep(new THREE.MeshLambertMaterial({ color: 0x9a6b42 })), -L / 2, H / 2 + 0.85, z).rotation.z = -Math.atan2(H, L);
  // たてめんの チョークの 数字
  { const mat = keep(new THREE.MeshLambertMaterial({ map: keep(TX.chalk()), transparent: true, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.22 })); let n = 0; for (let i = 0; i < S.n; i++) { if (i === S.miss) continue; const g = new THREE.PlaneGeometry(0.2, 0.17), a = g.attributes.uv, u = (n % 4) / 4, w = 1 - ((n >> 2) + 1) / 3; for (let k = 0; k < 4; k++) a.setXY(k, u + 0.02 + a.getX(k) * 0.21, w + 0.03 + a.getY(k) * 0.27); n++; mesh(g, mat, -i * S.run + 0.007, (i + 0.5) * S.rise, S.mid - 0.62 + (i % 3) * 0.06).rotation.y = Math.PI / 2; } }
  const lights = [glow(keep, root, halo, S.far + 0.4, 3.1, S.mid, 5, 0xc8883a, 0.7), glow(keep, root, halo, S.far + 0.3, 2.9, S.mid, 2.3, 0xffd890, 0.75)], dust = motes(keep, root, 150, [S.far + 0.2, -1.6, 1.9, 4.6, S.z0 + 0.1, S.z1 - 0.1], 0.055);
  const dan = makeDan(keep); root.add(dan.g); const HX = -(S.miss + 0.5) * S.run, HY = S.miss * S.rise, FULL = S.z1 - S.z0;
  const girl = makeGirl(keep, { ghost: true }), jin = makeJintai(keep); girl.root.position.set(1.0, 0, -0.25); face(girl.root, 3.4, 1.6); jin.body.position.set(1.0, 0, 3.2); face(jin.body, 3.4, 1.6); root.add(girl.root, jin.body); girl.faces[0].visible = false; girl.faces[1].visible = true; for (const z of [-0.25, 3.2]) data.colliders.push([0.8, z - 0.2, 1.2, z + 0.2]);
  let time = 0;
  return { root, update(dt) {
    time += dt; dust.update(dt, time); for (const l of lights) l.material.opacity = 0.68 + Math.sin(time * 1.3) * 0.07; const glad = v.t > DAN.jump ? 1 : 0, hop = (n) => v.who === n ? Math.abs(Math.sin(time * 6)) * 0.1 : 0;
    girl.root.position.y = 0.06 + hop(0) + Math.sin(time * 1.2) * 0.03; girl.set(0.9, time); girl.pose(glad ? cheer(time) : { lean: 0.1, a0f: 0.95, a1f: 0.95, a0t: 0.42, a1t: 0.42, a0e: 2.1, a1e: 2.1 }, M.breathe(time), dt); jin.body.position.y = hop(1); jin.pose(glad ? { a0f: 2.5, a0e: 0.4, a1f: 0.4, a1e: 1.2 } : { a1f: 0.7, a1e: 1.9, hz: 0.15 }, M.breathe(time), dt);
    // うしろから 走って きて、あなへ とびこみ、だんに なる
    const t = v.t; dan.g.visible = t >= DAN.run || t > 90; if (!dan.g.visible) return; const { g, body, slab, legs, eyes } = dan, r = cut((t - DAN.run) / (DAN.jump - DAN.run)), j = cut((t - DAN.jump) / (DAN.land - DAN.jump)), fit = soft((t - DAN.land + 0.08) / 0.16), beat = r * 7 * Math.PI, squash = t > DAN.land && t < 90 ? Math.sin((t - DAN.land) * 22) * Math.exp(-(t - DAN.land) * 6) * 0.12 : 0;
    g.position.set(mix(mix(4.6, 0.55, r), HX, j), mix(r < 1 ? Math.abs(Math.sin(beat)) * 0.09 : 0, HY - 0.2, soft(j)) + Math.sin(j * Math.PI) * 0.75, mix(mix(2.75, S.mid + 0.25, r), S.mid, j)); g.rotation.y = t < DAN.jump ? -Math.PI / 2 : mix(-Math.PI / 2, Math.PI / 2, soft(j * 1.3)); g.rotation.z = Math.sin(beat) * 0.05 * (1 - j);
    body.scale.y = 1 + squash - v.push * 0.12; slab.scale.x = mix(1, FULL, fit); slab.scale.z = 1; legs.forEach((l, i) => { l.visible = fit < 0.5; l.rotation.x = r < 1 ? Math.sin(beat + i * Math.PI) * 0.95 : (i ? -0.7 : 0.7); }); const wink = v.push > 0.3 || Math.sin(time * 1.1) > 0.985 ? 0.12 : 1; for (const e of eyes) { e.scale.y = wink; e.position.y = 0.31; } if (v.who === 2) body.position.y = Math.abs(Math.sin(time * 6)) * 0.03; else body.position.y = 0;
  }, dispose() { root.removeFromParent(); for (const o of trash) o.dispose(); } };
}

// ---- もどって きた 4階：よつば・ワゴン・光の つぶ・むかえの 女の子。props4 が よぶ
export function tsureteView(game, data, keep, root) {
  const v = game.mysteries.tsurete, yo = makeYotsuba(keep), see = ghostly(keep, yo.root), cart = makeWagon(keep), group = new THREE.Group(), seeCart = ghostly(keep, cart), girl = makeGirl(keep, { ghost: true }), dust = [motes(keep, root, 170, [0.4, 13, 0.1, 2.9, -6.6, 2.8], 0.05), motes(keep, root, 120, [13, 26, 0.1, 2.9, 0.3, 2.8], 0.045)]; root.add(group, cart); group.add(yo.root); let on = false, move = 0;
  girl.root.position.set(25.6, 0.05, 0.55); root.add(girl.root); girl.faces[0].visible = false; girl.faces[1].visible = true; cart.position.set(WAGON_AT[0], 0, WAGON_AT[1]); cart.rotation.y = Math.PI / 2;
  // 名ぼ（つくえの 上）
  const book = new THREE.Mesh(keep(batch().box([-0.12, 0, -0.17, 0.12, 0.016, 0.17], 0x23262b).box([-0.06, 0.016, -0.09, 0.06, 0.018, 0.09], 0xe9dfc0).build()), keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x15130e }))); book.position.set(data.lone.x + 0.02, 0.702, data.lone.z); book.rotation.y = 0.1; root.add(book);
  return (dt, time) => {
    for (const d of dust) d.update(dt, time); group.position.set(v.x, 0, v.z); group.rotation.y = v.yaw; const P = game.player, k = 0.2 + 0.8 * v.lit; see(k); seeCart(v.cart ? k : 1); move += (v.speed - move) * Math.min(1, dt * 8);
    if (v.cart && !on) { on = true; group.add(cart); cart.position.set(0, 0, 0.66); cart.rotation.y = 0; }
    const w = v.walk * 5.2, b = yo.k.bones; if (v.cart) yo.push(w * move, 0); else { yo.stand(time, 1, false); for (const s of [0, 1]) { const a = Math.sin(w + s * Math.PI); yo.k.leg(s, a * 0.42 * move, Math.max(0, -Math.cos(w + s * Math.PI)) * 0.7 * move); yo.k.arm(s, -a * 0.35 * move + 0.05, 0.1, 0.25); } } yo.soft(1);
    // ときどき ふりむいて、きみが 見ているか たしかめる
    const q = Math.atan2(P.x - v.x, P.z - v.z) - v.yaw, turn = Math.atan2(Math.sin(q), Math.cos(q)), look = v.mode === 'walk' ? v.speed < 0.3 ? 1 : cut(Math.sin(time * 0.9) * 2.2) : 1; b.head.rotation.y = Math.max(-1.25, Math.min(1.25, turn)) * look; b.head.rotation.x = -0.03; if (Math.abs(turn) > 1) b.chest.rotation.y += Math.sign(turn) * 0.5 * look;
    face(girl.root, P.x, P.z); girl.set(0.75, time); girl.pose({ lean: 0.03, a1f: 2.3 + Math.sin(time * 5) * 0.12, a1o: 0.35, a1e: 0.5, a0f: 0.1 }, M.breathe(time), dt);
  };
}
