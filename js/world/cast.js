// はじまりと おわりの 場面の 3D：夕やけと 朝の 空、つくえの ライトと ノート、のぞいている おばけ、ねている「きみ」。
// 3階の 上に 重ねて、場面が おわったら かたづける。うごきは core/movie.js の v を 見て 描くだけ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { write } from './ink.js';
import { batch } from './builder.js';
import { makeGirl, makeJintai, makeWatcher, makeYotsuba, wavingArm } from './figures.js';
import { ghostly } from './noboriview.js';
import * as M from './moves.js';
import { createPupils, CLASS } from './pupils.js';
import { makeKid } from './kid.js';
import { wear } from './clay.js';
import { H } from './kit.js';
import { T } from '../text/ja.js';

const NIGHT = new THREE.Color(0x070b17), DUSK = new THREE.Color(0xb8623c), MORN = new THREE.Color(0xd9dfe4), DESK = [7.9, 0.7, -4.2];
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// 3階の まどから 見える 空と 町の やね
// 空は 本物の 写真（sozai/sora）。その 上に、遠い 山と 家の やねを かすませて 重ねる。読めるまでは 色だけ
export const skyMap = dusk => {
  const paint = (g, w, h, img) => { const H = h * 0.62;
    const f = g.createLinearGradient(0, 0, 0, H); (dusk ? ['#4c4a72', '#a4566a', '#ee8446', '#ffc66e'] : ['#5b9ad2', '#93c4e4', '#d8e6e2', '#fbe6b8']).forEach((c, i) => f.addColorStop(i / 3, c)); g.fillStyle = f; g.fillRect(0, 0, w, h); if (img) { g.drawImage(img, 0, 0, w, H); g.fillStyle = dusk ? '#e0a070' : '#e8eef0'; g.globalAlpha = 0.0; g.fillRect(0, 0, w, H); g.globalAlpha = 1; }
    let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, ridge = (y, tall, c, step, seed) => { let q = seed; const rr = () => (q = q * 16807 % 2147483647) / 2147483647, P = [0, 1, 2, 3, 4].map(() => [rr() * 6.28, 0.5 + rr()]); g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += step) { let v = 0; P.forEach(([p, k], i) => { v += Math.sin(x / w * Math.PI * 2 * (2 + i * 3) + p) * k / (i + 1); }); g.lineTo(x, y - tall * (0.55 + v * 0.28) - (step < 5 ? rr() * 3 : 0)); } g.lineTo(w, h); g.fill(); };
    ridge(H + 4, 42, dusk ? '#a8707a' : '#b5c6d2', 8, 11); ridge(H + 8, 26, dusk ? '#86566a' : '#98aebd', 6, 29); ridge(H + 12, 13, dusk ? '#64415a' : '#7e9690', 3, 41);
    for (let row = 0; row < 6; row++) { const y = H + 10 + row * row * 4.2, b = 12 + row * 8, k = row / 5; for (let x = -10 + r() * 20; x < w; x += b * (0.95 + r())) { const t = b * (0.3 + r() * 0.3), hw = b * (0.42 + r() * 0.2), v = r(), C = dusk ? [[92, 58, 76], [70, 44, 62], [104, 62, 66]][v * 3 | 0] : [[128, 142, 148], [150, 128, 118], [110, 128, 140]][v * 3 | 0], m = 1 - k * 0.38; if (v > 0.8) { g.fillStyle = dusk ? `rgb(${54 * m | 0},${44 * m | 0},${50 * m | 0})` : `rgb(${92 * m | 0},${122 * m | 0},${88 * m | 0})`; g.beginPath(); for (let i = 0; i < 6; i++) g.ellipse(x + (r() - 0.5) * hw * 1.6, y + 2 - r() * t * 0.6, hw * 0.7, t * 0.7, 0, 0, 7); g.fill(); continue; }
      g.fillStyle = `rgb(${C.map(q => q * m * 1.14 | 0)})`; g.fillRect(x - hw, y, hw * 2, b); g.fillStyle = `rgb(${C.map(q => q * m * 0.8 | 0)})`; g.beginPath(); g.moveTo(x - hw * 1.12, y + 1); g.lineTo(x - hw * 0.55, y - t); g.lineTo(x + hw * 0.55, y - t); g.lineTo(x + hw * 1.12, y + 1); g.fill(); if (b > 20) { g.fillStyle = dusk ? 'rgba(255,206,130,.75)' : 'rgba(70,90,110,.5)'; for (const o of [-0.5, 0.2]) if (r() < 0.5) g.fillRect(x + hw * o, y + b * 0.2, hw * 0.3, b * 0.16); } } g.fillStyle = dusk ? 'rgba(232,150,110,.10)' : 'rgba(225,235,240,.12)'; g.fillRect(0, y - 16, w, h); }
  };
  const t = canvas(2048, 512, (g, w, h) => paint(g, w, h)), img = new Image(); img.onload = () => { const c = t.image; paint(c.getContext('2d'), c.width, c.height, img); t.needsUpdate = true; }; img.src = new URL(`../../sozai/sora/${dusk ? 'dusk' : 'morn'}.webp`, import.meta.url).href; return t;
};

export function createCast(scene) {
  const root = new THREE.Group(), trash = [], keep = o => { trash.push(o); return o; }; scene.add(root);
  const mesh = (geo, mat, to = root, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; }, group = (to = root, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; };
  const fog = scene.fog, density = fog.density, before = fog.color.clone(), back = scene.background.clone();

  const skies = [true, false].map(d => { const m = mesh(new THREE.CylinderGeometry(30, 30, 30, 48, 1, true), keep(new THREE.MeshBasicMaterial({ map: keep(skyMap(d)), side: THREE.BackSide, fog: false })), root, 6, 3, -2); m.visible = false; return m; });
  // ひるまは きれいな かべ・ふつうの 黒板・うごいている 時計（夜は もとの 絵に もどす）
  const pupils = createPupils(root, keep), dayMaps = { wall: keep(TX.surfaces.wall(true)), boardA: keep(TX.decals.board({ text: T.boardA, duty: T.boardADuty, style: 'day' })) }, faces = [[4, 5], [8, 10]].map(time => keep(TX.decals.clock({ time })));
  let swaps = [], hour = null; root.visible = false;
  // 場面が はじまる とき：いまの 階の 絵を さがして つなぐ（createCast は 題の 画面の うちに すませて おく）
  function attach() {
    root.visible = true; swaps = Object.entries(dayMaps).flatMap(([name, map]) => { const o = scene.getObjectByName(name); return o ? [{ m: o.material, day: map, night: o.material.map }] : []; });
    scene.traverse(o => { if (o.name === 'clock' && Math.abs(o.position.x - 2.12) < 0.3) hour = { m: o.material, night: o.material.map }; });
  }
  // ひるまの ろうかの つきあたり：かべと けいじ板（夜の とびらが、あいた 戸の むこうに 半分だけ 見えて へんだった）
  const end = group(); mesh(batch(3).box([0.16, 0, 0.1, 0.2, H, 2.9]).build(), keep(new THREE.MeshLambertMaterial({ map: dayMaps.wall })), end);
  { const b = batch().box([0.2, 1.12, 0.35, 0.225, 2.02, 2.65], 0x9a6b42).box([0.225, 1.16, 0.39, 0.23, 1.98, 2.61], 0x4f7a5c); [[0.5, 1.5, 0.3, 0.4, 0xf0e8d2], [0.9, 1.42, 0.36, 0.48, 0xe9c97a], [1.4, 1.56, 0.42, 0.3, 0xf3efe4], [1.95, 1.4, 0.32, 0.44, 0xd9a0a0], [2.3, 1.5, 0.24, 0.34, 0xa9c6d6]].forEach(([z, y, w, h, c]) => b.box([0.23, y - 0.18, z, 0.234, y - 0.18 + h, z + w], c)); mesh(b.build(), keep(new THREE.MeshLambertMaterial({ vertexColors: true })), end); }
  // まどから さしこむ 光
  const sun = keep(new THREE.MeshBasicMaterial({ map: keep(TX.moonPatch()), color: 0xff9a4a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })), beams = [0.6, 3.05, 5.5].map(o => { const m = mesh(new THREE.PlaneGeometry(2, 2.6), sun, root, 2.6 + o, 0.012, -5.2); m.rotation.x = -Math.PI / 2; m.rotation.z = 0.16; return m; });

  const paint = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), halo = keep(TX.halo());
  const glow = (to, size, color = 0xffdf9e) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: halo, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); s.scale.setScalar(size); to.add(s); return s; };
  // つくえの 上の ライト（黄色い かいちゅう電とう。まどがわへ 向いて ついている）
  const torch = group(root, DESK[0] - 0.02, DESK[1] + 0.034, DESK[2] + 0.05); torch.rotation.y = 0.5;
  const tube = (r0, r1, l, z, c) => { const m = mesh(new THREE.CylinderGeometry(r0, r1, l, 18), keep(new THREE.MeshPhongMaterial({ color: c, specular: 0x554a30, shininess: 30 })), torch, 0, 0, z); m.rotation.x = Math.PI / 2; return m; };
  tube(0.022, 0.022, 0.13, 0.03, 0xc79a2c); tube(0.022, 0.034, 0.045, -0.057, 0x2b2b2e); mesh(new THREE.CircleGeometry(0.029, 18), keep(new THREE.MeshBasicMaterial({ color: 0xfff0c4, fog: false })), torch, 0, 0, -0.081).rotation.y = Math.PI; mesh(new THREE.BoxGeometry(0.014, 0.008, 0.024), keep(new THREE.MeshLambertMaterial({ color: 0xb9472f })), torch, 0, 0.024, 0.01);
  // はがれた 名前シール。「見」しか のこっていない（持ち主は 見まわりの かげ）
  { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 256; c.height = 150; g.fillStyle = '#e9e1c6'; g.beginPath(); g.moveTo(6, 8); g.lineTo(150, 5); for (const [x, y] of [[138, 28], [160, 46], [140, 66], [163, 88], [146, 108], [156, 143]]) g.lineTo(x, y); g.lineTo(8, 145); g.fill(); g.strokeStyle = '#b9472f'; g.lineWidth = 5; g.beginPath(); g.moveTo(16, 130); g.lineTo(140, 128); g.moveTo(16, 20); g.lineTo(134, 18); g.stroke(); g.fillStyle = '#23262b'; write(g, '見', 72, 74, 96, { seed: 5, wild: 0.35 });
    const seal = mesh(new THREE.PlaneGeometry(0.085, 0.05), keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(c)), transparent: true, color: 0xc9b48c, fog: false })), torch, 0.004, 0.0245, 0.062); seal.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, -1), new THREE.Vector3(-1, 0, 0), new THREE.Vector3(0, 1, 0))); }
  const shine = glow(torch, 0.3); shine.position.z = -0.1; const spill = mesh(new THREE.PlaneGeometry(0.5, 0.36), keep(new THREE.MeshBasicMaterial({ map: halo, color: 0xc98f3a, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })), root, DESK[0] - 0.09, DESK[1] + 0.003, DESK[2] - 0.13); spill.rotation.x = -Math.PI / 2;
  // ノート
  const note = mesh(batch().box([-0.09, 0, -0.125, 0.09, 0.018, 0.125], 0x3f6f8c).box([-0.05, 0.018, -0.07, 0.05, 0.02, 0.07], 0xeee6cc).box([-0.09, 0, -0.125, -0.07, 0.02, 0.125], 0x22303c).build(), paint, root, DESK[0], DESK[1] + 0.001, DESK[2]); note.rotation.y = -Math.PI / 2 + 0.12;

  // ねている「きみ」。だれでも ない かげに 見えるように、色は くらく・顔は 見せない
  const kid = group(root, 8.42, 0, -4.2), you = makeKid(keep, { body: 'kidHood', hair: 'hairShort', skin: 0x8a6a58, hairColor: 0x15100f, top: 0x33425c, bottom: 0x2a2c36, toe: 0x3a3230, sock: 0x8c8a88 }); you.root.rotation.y = -Math.PI / 2; kid.add(you.root);
  const held = glow(root, 0.1, 0xfff0cc);

  // ろうかの おばけ（おわりの 場面だけ）。まどから 中を のぞいている
  let ghosts = null; const inkMat = () => keep(new THREE.MeshBasicMaterial({ color: 0x14100e }));
  // 朝の 出せき（よつばを つれて きた とき）：みんなが すわった せき・うっすら 見える よつば・名ふだ・空の カップ
  let roll = null; const EMPTY = [6.7, -5.65];
  function buildRoll() {
    const all = group(), sit = (k, x, z) => { k.root.position.set(x + 0.5, 0, z); k.root.rotation.y = -Math.PI / 2; all.add(k.root); k.bones.hips.position.y = 0.47; for (const s of [0, 1]) { k.leg(s, 1.43, 1.5, 0.05); k.arm(s, 0.72, 0.14, 0.95, -0.4); } };
    // [だれ, せき, よつばの せきを ふりむく 向き]
    const kids = [[0, 5.5, -5.65, 1.9], [1, 6.7, -4.2, -1.3], [2, 5.5, -4.2, -1.7], [5, 4.3, -5.65, 1.5], [6, 4.3, -4.2, -0.9], [7, 5.5, -2.75, -1.5], [8, 6.7, -2.75, -1.2], [9, 4.3, -2.75, -1.1]].map(([i, x, z, turn], n) => { const k = makeKid(keep, { ...CLASS[i], cap: undefined, bag: undefined, seed: i * 3.7 }); sit(k, x, z); return { k, turn, n, y: 0 }; });
    const yo = makeYotsuba(keep); sit(yo.k, ...EMPTY); yo.soft(1); yo.root.traverse(m => { if (m.isMesh && !m.isSkinnedMesh) m.visible = false; }); const see = ghostly(keep, yo.root), desk = group(all, EMPTY[0], 0.701, EMPTY[1]);
    const paper = (w, h, cw, ch, draw) => { const c = document.createElement('canvas'); c.width = cw; c.height = ch; draw(c.getContext('2d'), cw, ch); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return mesh(new THREE.PlaneGeometry(w, h), keep(new THREE.MeshLambertMaterial({ map: t })), desk); };
    const tag = paper(0.26, 0.1, 520, 200, (g, w, h) => { g.fillStyle = '#f6efdb'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5f7f45'; g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#2a2320'; write(g, T.plateName, w / 2, h / 2, 128, { seed: 12, wild: 0.5 }); }); tag.position.set(0.203, -0.075, 0); tag.rotation.y = Math.PI / 2;
    // 空に なった プリンの カップと スプーン
    const cup = group(desk, 0.02, 0, 0.02), dish = keep(new THREE.MeshPhongMaterial({ color: 0xe8e2d2, specular: 0x666666, shininess: 50, side: THREE.DoubleSide })), lathe = (pts, m) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 30), m, cup); lathe([[0, 0.004], [0.075, 0.004], [0.1, 0.016]], dish); lathe([[0, 0.012], [0.034, 0.012], [0.046, 0.07], [0.049, 0.07]], dish); const last = mesh(new THREE.CircleGeometry(0.033, 24), keep(new THREE.MeshLambertMaterial({ color: 0x6a3a18 })), cup, 0, 0.0145, 0); last.rotation.x = -Math.PI / 2;
    const steel = keep(new THREE.MeshPhongMaterial({ color: 0xaab2b8, specular: 0xffffff, shininess: 80 })), spoon = group(cup, 0.05, 0.02, -0.075); mesh(new THREE.BoxGeometry(0.1, 0.004, 0.008), steel, spoon); mesh(new THREE.SphereGeometry(0.016, 16, 10), steel, spoon, -0.055, 0, 0).scale.set(1.3, 0.3, 1);
    roll = { all, kids, yo, see, cup, sensei: buildSensei(all) };
  }
  // 教だんの 先生：子どもの 形から、頭を 小さく・背を 高くして 大人に。名ぼを もつ
  function buildSensei(all) {
    mesh(batch().box([2.12, 0, -5.5, 2.86, 0.14, -1.5], 0x9a6b42).box([2.12, 0.14, -5.52, 2.88, 0.16, -1.48], 0xb98755).build(), paint, all);
    const g = group(all, 2.52, 0.16, -3.5); g.rotation.y = Math.PI / 2; g.scale.set(1.24, 1.32, 1.24);
    const k = makeKid(keep, { body: 'kidSkirt', hair: 'hairTail', tie: 0x2f3f5c, skin: 0xe6b28e, hairColor: 0x2c1c15, top: 0x55638f, top2: 0xf2ecdf, bottom: 0x2c3346, sock: 0xd9b79c, toe: 0x2a2624, laugh: true, glasses: 0x3a2a26, seed: 21, shape: { eyeW: -0.1, eyeH: -0.18, w: -0.1, jaw: 0.14, len: 0.011, nose: 0.3, mouth: 0.1, up: 0.4 }, brows: [0.85, 0.002, 0.003], lash: 0.8 }); g.add(k.root);
    k.bones.head.scale.set(1.009, 0.97, 1.009); k.bones.chest.scale.x = 1.1;
    const book = group(k.bones.chest, 0, 0.13, 0.235); mesh(batch().box([-0.12, -0.006, -0.085, 0.12, 0, 0.085], 0x23262b).box([-0.112, 0, -0.078, 0.112, 0.004, 0.078], 0xf3ead2).build(), paint, book); book.rotation.x = 0.5;
    return { k, g, down: 0, smile: 0, yaw: 0, age: 0, was: 0 };
  }
  function showSensei(dt, v) {
    const q = roll.sensei, { k } = q, b = k.bones, u = k.u, ease = Math.min(1, dt * 5); q.g.visible = v.teach > 0; if (!q.g.visible) return; if (v.teach !== q.was) { q.was = v.teach; q.age = 0; } q.age += dt;
    // 名ぼを 見て 首を かしげる → 顔を 上げて「よつばさん」
    const down = v.teach === 2 && q.age < 2.3 ? 1 : 0, smile = v.teach === 3 ? 1 : 0.25, nod = v.teach === 3 && q.age > 1.5 ? Math.max(0, Math.sin((q.age - 1.5) * 4.5)) * Math.exp(-(q.age - 1.5) * 0.9) : 0, want = down ? 0.05 : v.teach > 1 ? 0.42 : Math.sin(time * 0.55) * 0.22;
    q.down += (down - q.down) * ease; q.smile += (smile - q.smile) * ease; q.yaw += (want - q.yaw) * ease * 0.7; const say = v.who === 't' && q.age > 0.1;
    b.chest.rotation.set(0.02 + Math.sin(time * 1.5) * 0.008 + 0.05 * q.down, q.yaw * 0.25, 0); b.head.rotation.set(0.05 + 0.34 * q.down + 0.2 * nod, q.yaw * 0.75, 0.13 * q.down * (q.age > 0.9 ? 1 : 0.3)); b.hips.rotation.z = Math.sin(time * 0.7) * 0.01;
    k.arm(0, 0.36, 0.12, 1.3, -0.12); k.arm(1, 0.36, 0.12, 1.3, -0.12);
    u.uOpen.value = say ? 0.25 + 0.75 * Math.abs(Math.sin(time * 8.5) * Math.sin(time * 3.1 + 1)) : 0.15 + 0.6 * q.smile; u.uHappy.value = 0.5 * q.smile; u.uRaise.value = q.down * 0.8 + 0.2; u.uBlink.value = Math.max(Math.sin(time * 1.3) > 0.985 ? 1 : 0.1, 0.45 * q.down); u.uLook.value.set(0, -0.003 * q.down);
  }
  function showRoll(dt, v) {
    const { all, kids, yo, see, cup } = roll; all.visible = v.seat > 0; if (!all.visible) return; const b = yo.k.bones;
    for (const q of kids) { const want = v.raise > 0.2 ? q.turn : q.n < 2 && v.who === 'b' ? q.turn * 0.5 : 0; q.y += (want - q.y) * Math.min(1, dt * (2.4 + q.n % 3)); q.k.bones.chest.rotation.set(0.04 + Math.sin(time * 1.6 + q.n) * 0.01, q.y * 0.3, 0); q.k.bones.head.rotation.set(0.02, q.y * 0.5 + Math.sin(time * 0.6 + q.n * 2) * 0.06, 0); q.k.u.uOpen.value = 1; q.k.u.uBlink.value = Math.sin(time * 1.1 + q.n * 1.9) > 0.985 ? 1 : 0.1; }
    yo.root.visible = v.here > 0.01; see(0.5 * v.here); b.chest.rotation.set(0, 0.4, 0.04); b.head.rotation.set(-0.04, 1.2, 0.1 + Math.sin(time * 1.2) * 0.03); yo.k.arm(1, 0.72 + 2.28 * v.raise, 0.14 - 0.02 * v.raise, 0.95 - 0.83 * v.raise, -0.4 * (1 - v.raise)); cup.visible = v.cup > 0; showSensei(dt, v);
  }
  function build(seat) {
    if (seat) buildRoll();
    const all = group(), who = [[5.55, 0.42], [6.95, 0.5], [6.2, 0.95], [5.14, 0.7]].map(([x, z]) => { const g = group(all, x, 0, z); g.home = [x, z]; return g; });
    const girl = makeGirl(keep, { ghost: true }), jin = makeJintai(keep), bye = wavingArm(keep, girl); who[0].add(girl.root); who[1].add(jin.body); who[2].scale.setScalar(0.66);
    const tall = group(all, 7.62, 0, 0.36), watcher = makeWatcher(keep); tall.home = 7.62; tall.scale.setScalar(0.88); tall.rotation.y = Math.PI; tall.add(watcher.root); // ライトを かして くれた 見まわりの かげ
    const step = batch().box([-0.42, 0.2, -0.16, 0.42, 0.5, 0.16], 0x6b767e).box([-0.42, 0.5, -0.16, 0.42, 0.506, 0.16], 0x87939b); for (const s of [-1, 1]) step.box([s * 0.2 - 0.035, 0.03, -0.04, s * 0.2 + 0.035, 0.2, 0.03], 0x4e5558).box([s * 0.2 - 0.05, 0, -0.05, s * 0.2 + 0.05, 0.05, 0.12], 0x3a4145); mesh(step.build(), paint, who[2]);
    const white = keep(new THREE.MeshBasicMaterial({ color: 0xd9d4c2 })), ink = inkMat(); for (const s of [-1, 1]) { mesh(new THREE.CircleGeometry(0.062, 20), white, who[2], s * 0.12, 0.37, 0.168); mesh(new THREE.CircleGeometry(0.026, 14), ink, who[2], s * 0.12, 0.37, 0.171); }
    const orb = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.spirit()), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); orb.scale.setScalar(0.42); who[3].add(orb);
    // 朝の ろうか（うすぐらい かべ）。まえに 立つ 子が 見えるように。まどの うしろ だけ（ひろげると、あいた 戸の むこうに はしが 見える）
    const dim = mesh(new THREE.PlaneGeometry(3.3, 3), keep(new THREE.MeshBasicMaterial({ fog: false, map: keep(canvas(660, 600, (g, w, h) => { const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#6f6b60'); f.addColorStop(1, '#8d8877'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.fillStyle = '#566d5d'; g.fillRect(0, h * 0.667, w, h); g.fillStyle = '#4a3a2c'; g.fillRect(0, h * 0.655, w, 10); for (const x of [-60, 430]) { g.fillStyle = '#9fb4c2'; g.fillRect(x, 130, 380, 280); const s = g.createLinearGradient(0, 130, 0, 410); s.addColorStop(0, '#8fb4d0'); s.addColorStop(0.75, '#d3dfe2'); s.addColorStop(1, '#8fa08c'); g.fillStyle = s; for (const o of [10, 196]) g.fillRect(x + o, 140, 174, 260); } })) })), root, 5.05, 1.5, 1.6); dim.rotation.y = Math.PI;
    ghosts = { dim, all, who, girl, bye, jin, orb, tall, watcher };
  }

  let time = 0; const tone = new THREE.Color();
  return {
    build, attach, maps: [...Object.values(dayMaps), ...faces, ...skies.map(m => m.material.map)],
    // つくえの ライト・手に もった ライトの 場所に、階の 明かり（1つ）を かりて おく
    lamp(v) {
      if (v.day) return { x: 6, y: 2.2, z: -5.6, color: v.dusk ? 0xffa35c : 0xfff0d0, power: (v.dusk ? 8 : 5) * v.day, distance: 12 };
      if (v.lamp === 1) return { x: 7.72, y: 0.98, z: -4.36, color: 0xffd79a, power: 1.5, distance: 5 };
      return v.cast ? { x: 7.75, y: 1.25, z: -3.6, color: 0xffe2b0, power: 3.4, distance: 9 } : null;
    },
    update(dt, v) {
      time += dt; const day = v.day; pupils.update(dt, v); end.visible = day > 0; wear.value = day > 0 ? 0.3 : 1; for (const s of swaps) s.m.map = day > 0 ? s.day : s.night; if (hour) hour.m.map = day > 0 ? faces[v.dusk ? 0 : 1] : hour.night; tone.copy(NIGHT).lerp(v.dusk ? DUSK : MORN, day); fog.color.copy(tone); scene.background.copy(tone); fog.density = density * (1 - day * 0.86);
      { const o = scene.getObjectByName('outside'); if (o) o.visible = !(day > 0); } skies[0].visible = day > 0 && v.dusk > 0; skies[1].visible = day > 0 && !v.dusk; for (const b of beams) b.visible = false; /* 日の 光は shitsukan.js が まどの 形で 落とす */ sun.color.setHex(v.dusk ? 0xff7a2e : 0x9a7a48).multiplyScalar(day); skies[0].material.color.setScalar(0.25 + 0.75 * day);
      torch.visible = spill.visible = v.lamp === 1; shine.material.opacity = 0.62 + 0.2 * Math.sin(time * 2.1); note.visible = v.note > 0;
      // きみ
      kid.visible = v.cast === 1; if (kid.visible) {
        const up = Math.min(1, v.kid), st = Math.max(0, v.kid - 1), sleep = 1 - up; kid.position.x = 8.42 + st * 0.06; kid.rotation.y = -st * 0.95 - up * 0.12;
        const b = you.bones, sit = 1 - st, breath = Math.sin(time * 1.3) * 0.015; b.hips.position.y = 0.47 + st * 0.13; b.hips.rotation.x = 0.42 * sleep + 0.06 * sit; b.chest.rotation.x = 0.5 * sleep + 0.05 + breath; b.head.rotation.set(0.42 * sleep + breath, 0.5 * sleep, 0.2 * sleep); you.u.uBlink.value = sleep > 0.4 ? 1 : 0.1;
        for (const s of [0, 1]) { you.leg(s, (1.4 + 0.42 * sleep) * sit + 0.03, 1.45 * sit + 0.08, 0.05); you.arm(s, (0.75 + 0.75 * sleep) * sit + (s ? 0.85 * st : 0.05), 0.16 + 0.12 * sleep, (0.95 + 0.6 * sleep) * sit + (s ? 0.7 : 0.25) * st, -0.5 * sleep); }
      }
      held.visible = v.cast === 1 && v.lamp === 2; held.position.set(8.05, 0.98 + 0.12 * Math.max(0, v.kid - 1), -3.86); held.scale.setScalar(0.3 + 0.9 * Math.max(0, v.kid - 1));
      if (roll) showRoll(dt, v);
      if (!ghosts) return; const { dim, all, who, girl, jin, orb, tall, watcher } = ghosts; dim.visible = v.cast > 1; all.visible = v.cast === 1 || v.cast === 2; if (!all.visible) return;
      girl.set(0.9, time); girl.faces[0].visible = v.cast === 1; girl.faces[1].visible = v.cast === 2;
      { const k = Math.min(1, v.run * 1.2), want = k > 0 ? Math.PI / 2 : Math.PI + (v.who === 'w' ? 1.5 : 0.35); tall.visible = v.cast === 1 && k < 1; if (tall.visible) { watcher.set(1 - k * 0.4, time); watcher.pose({ ...M.KAGE.walk, ...(k > 0 ? { lean: 0.4, a1f: 0.5, a0f: 0.5 } : v.who === 'w' ? { a1f: 0.6, a1e: 0.7 } : {}) }, M.add(M.breathe(time, 1.3), k > 0 ? M.trudge(time * 3) : {}, v.who === 'w' ? { a1f: Math.sin(time * 3) * 0.16, hx: Math.sin(time * 3) * 0.05 } : {}), dt); tall.position.x = tall.home + k * k * 6; tall.position.y = v.who === 'w' ? Math.sin(time * 3) * 0.02 : 0; tall.rotation.y += (want - tall.rotation.y) * Math.min(1, dt * 5); } }
      if (v.cast === 1) {
        who.forEach((g, i) => {
          const k = i ? Math.max(0, Math.min(1, v.run * 1.35 - [0, 0, 0.3, 0.14][i])) : v.last, go = k * k * 7.5, quick = k > 0 && k < 1; g.visible = k < 1;
          g.position.set(g.home[0] + go + Math.sin(time * 27 + i * 2) * (i === 1 && v.kid > 0.5 && !v.run ? 0.012 : 0.003), quick ? Math.abs(Math.sin(time * 13 + i)) * 0.14 : 0, g.home[1] + Math.min(1, k * 3) * 0.75);
          const want = quick ? Math.PI / 2 : Math.PI + (v.who === 'gjs'[i] ? [-1.75, 2, 2.5][i] : [-0.3, 0.25, -0.2, 0][i]); g.rotation.y += (want - g.rotation.y) * Math.min(1, dt * 9); if (!quick) g.position.y = i === 2 ? v.who === 's' ? 0.84 + Math.abs(Math.sin(time * 5)) * 0.16 : Math.abs(Math.sin(time * 2.6)) * 0.12 : 0;
        });
        orb.position.y = 1.62 + Math.sin(time * 1.5) * 0.05; girl.root.position.y = 0.06 + Math.sin(time * 1.2) * 0.03;
        { const away = i => { const k = i ? Math.max(0, Math.min(1, v.run * 1.35)) : v.last; return k > 0 && k < 1; }, talk = c => v.who === c ? 1 : 0; // まどから 中を のぞく・しーっ・にげる
          girl.pose(away(0) ? M.GIRL.run : talk('g') ? { ...M.GIRL.stand, a1f: 0.72, a1t: 0.46, a1e: 2.2, a1w: -0.1, a1c: 0.25 } : { lean: 0.28, hx: -0.05, a0f: 0.9, a1f: 0.8, a0e: 1.1, a1e: 1.2, a0w: -0.6, a1w: -0.6 }, away(0) ? M.runLive(time * 5) : M.add(M.breathe(time), { hz: Math.sin(time * 1.1) * 0.05 }), dt);
          jin.pose(away(1) ? { a0f: 1.8, a1f: 1.8, a0e: 0.8, a1e: 0.8, lean: 0.15 } : { lean: 0.16, a0f: 0.4, a1f: 0.5, a0e: 0.9, a1e: 1.0 }, away(1) ? { side: Math.sin(time * 13) * 0.16, a0f: Math.sin(time * 13) * 0.5, a1f: -Math.sin(time * 13) * 0.5 } : M.add(M.breathe(time), v.kid > 0.5 ? M.shiver(time, 1.2) : {}, { hy: Math.sin(time * 0.8) * 0.12, a1f: talk('j') * Math.sin(time * 4) * 0.3 }), dt); }
      } else { // 朝：1人だけ 手を ふりに 来て、ころぶ
        const g = who[0], w = v.wave, f = v.fall; who.forEach((o, i) => { o.visible = i === 0 && f < 0.9; }); g.position.set(7.4 - w * 1.05 + f * 0.25, 0.3 - f * 1.3, 0.5); g.rotation.set(0, 2.65, -f * 0.7);
        girl.pose(f > 0.02 ? { ...M.GIRL.boo, lean: -0.3 } : { lean: 0.05, a0e: 0.2 }, M.add(M.breathe(time), { hz: (0.08 + Math.sin(time * 9.5 - 0.7) * 0.025) * w, side: Math.sin(time * 9.5) * 0.02 * w, y: Math.abs(Math.sin(time * 4.75)) * 0.03 * w }), dt, 1.5); ghosts.bye(f > 0.05 ? 0 : w, time * 9.5);
      }
    },
    dispose() { wear.value = 1; for (const s of swaps) s.m.map = s.night; if (hour) hour.m.map = hour.night; root.removeFromParent(); for (const o of trash) o.dispose(); fog.color.copy(before); scene.background.copy(back); fog.density = density; }
  };
}
