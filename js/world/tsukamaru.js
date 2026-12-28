// つかまった あとの 場面の 形：かげの 帳めん・石こうの 人の 画板と 絵・山もりの ごはん（だんどりは mysteries/tsukamaru.js）
import * as THREE from 'three';
import { write } from './ink.js';
import { cut, soft, ramp } from '../mysteries/tsukamaru.js';

const mix = (a, b, k) => a + (b - a) * k;
const paint = (keep, w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const paper = (g, w, h, color) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(92,66,34,.12)'; for (let i = 0; i < 12; i++) { g.beginPath(); g.ellipse((i * 137) % w, (i * 211) % h, 12 + i * 5 % 40, 9 + i * 7 % 30, i, 0, 7); g.fill(); } };
const kit = keep => ({ box: (w, h, d, mat, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, d)), mat); m.position.set(x, y, z); to.add(m); return m; }, sheet: (w, h, map, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), keep(new THREE.MeshLambertMaterial({ map }))); m.position.set(x, y, z); to.add(m); return m; } });

// ---- 3階：見つけた 子の 帳めん。名前の ところは、書こうと しても くろく にじむ
export function kageView(game, keep, m) {
  const { box, sheet } = kit(keep), { scene } = game.mysteries.patrol, v = game.mysteries.patrol.v, book = new THREE.Group(); m.root.add(book); book.visible = false;
  const page = seed => paint(keep, 330, 420, (g, w, h) => {
    paper(g, w, h, '#cfc19a'); g.strokeStyle = 'rgba(120,50,40,.55)'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(24 + i * 70, 20); g.lineTo(24 + i * 70, 400); g.stroke(); } g.strokeRect(24, 20, 280, 380);
    g.fillStyle = '#2b2018'; for (let i = 0; i < 4; i++) { const x = 59 + i * 70; [...'きょうもいた'].forEach((c, n) => write(g, c, x, 50 + n * 38, 38, { seed: seed + i * 7 + n, wild: 0.4 })); g.save(); g.translate(x, 335); for (let k = 0; k < 9; k++) { g.beginPath(); g.ellipse(Math.sin(k * 2 + i) * 8, k * 12 - 48, 19, 10, Math.sin(k + i) * 0.6, 0, 7); g.fill(); } g.restore(); }
  });
  const cover = keep(new THREE.MeshLambertMaterial({ color: 0x3b2a20 })), wood = keep(new THREE.MeshLambertMaterial({ color: 0xa8843c })); for (const s of [-1, 1]) { const half = new THREE.Group(); half.rotation.y = -s * 0.14; book.add(half); box(0.2, 0.26, 0.012, cover, half, s * 0.1, 0, -0.008); sheet(0.188, 0.244, page(s + 3), half, s * 0.097, 0, 0.0005); }
  const pencil = box(0.009, 0.15, 0.009, wood, m.root);
  // もとの うごきの あとに よぶ
  return time => {
    const { t, K } = scene.v, on = t >= 0; book.visible = on && !K.leave; pencil.visible = on && !!K.write && t < (K.show || K.end); if (!on) return; const g = m.root;
    const show = K.show ? ramp(t, K.show, 0.7) * (1 - ramp(t, K.hide, 0.5)) : 0, lean = K.lean ? ramp(t, K.lean, 1.1) * (1 - ramp(t, K.lean + 1.5, 0.7)) : 0, gone = K.leave ? ramp(t, K.leave, 1.8) : 0, busy = K.write && t > K.write && t < (K.show || K.end);
    g.position.set(v.x - gone * 2.4, 0, v.z); g.rotation.set(0.1 + lean * 0.22, Math.PI / 2 + gone * 1.2, K.seek && t > K.seek && t < K.leave ? Math.sin(time * 9) * 0.03 : Math.sin(time * 1.1) * 0.012);
    book.position.set(mix(0.12, 0, show), mix(1.3, 1.52, show), mix(0.44, 0.74, show)); book.rotation.set(mix(0.9, -0.1, show), Math.PI * (1 - show), 0, 'YXZ'); // 書く ときは うらがわ、見せる ときは こちら
    // えんぴつは ひとりでに 動く
    const wx = busy ? Math.sin(time * 19) * 0.022 : 0, wy = busy ? Math.sin(time * 31) * 0.012 : 0; pencil.position.set(0.1 + wx, 1.47 + wy, 0.36); pencil.rotation.set(0.35, 0, -0.45);
  };
}

// ---- 2階：画板。見せるのは「光を もった まっ黒な 子」。3回目は へたな 絵
export function ekakiView(game, keep, man, head, arms) {
  const { box, sheet } = kit(keep), { scene } = game.mysteries.statue, board = new THREE.Group(); man.add(board); board.visible = false;
  const rough = (g, n, f) => { for (let i = 0; i < n; i++) f(i, (i * 0.618) % 1, (i * 0.377) % 1); };
  const kage = paint(keep, 400, 500, (g, w, h) => {
    paper(g, w, h, '#d9ceb0'); g.strokeStyle = 'rgba(40,36,34,.4)'; g.lineWidth = 2; rough(g, 60, (i, a, b) => { const y = 400 + a * 80; g.beginPath(); g.moveTo(20 + b * 240, y); g.lineTo(90 + b * 290, y - 6); g.stroke(); });
    g.strokeStyle = 'rgba(196,140,20,.75)'; g.lineWidth = 3.5; rough(g, 26, i => { const a = -0.75 + i * 0.05; g.beginPath(); g.moveTo(262, 292); g.lineTo(262 + Math.cos(a) * 128, 292 + Math.sin(a) * 128); g.stroke(); });
    // まっ黒な 子：えんぴつで ぬりつぶす
    const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = '#000'; q.beginPath(); q.ellipse(190, 158, 56, 60, 0, 0, 7); q.fill(); q.beginPath(); q.moveTo(166, 205); q.lineTo(214, 205); q.lineTo(242, 350); q.lineTo(138, 350); q.closePath(); q.fill(); q.lineCap = 'round'; q.lineWidth = 27; for (const [x, y, z, u] of [[206, 232, 252, 292], [172, 232, 142, 306], [168, 345, 164, 440], [212, 345, 217, 440]]) { q.beginPath(); q.moveTo(x, y); q.lineTo(z, u); q.stroke(); }
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#26221f'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'source-atop'; q.lineWidth = 2; q.strokeStyle = 'rgba(150,140,125,.35)'; rough(q, 150, (i, a) => { q.beginPath(); q.moveTo(i * 4 - 120, 60); q.lineTo(i * 4 + a * 40, 470); q.stroke(); }); g.drawImage(c, 0, 0);
    g.strokeStyle = 'rgba(38,34,31,.75)'; g.lineWidth = 2; rough(g, 26, (i, a, b) => { const r = i * 0.25; g.beginPath(); g.ellipse(190 + a * 6 - 3, 158 + b * 6 - 3, 58, 62, 0, r, r + 0.9); g.stroke(); }); g.fillStyle = '#e8b53c'; g.beginPath(); g.arc(264, 294, 12, 0, 7); g.fill();
  });
  const heta = paint(keep, 400, 500, (g, w, h) => {
    paper(g, w, h, '#d9ceb0'); g.strokeStyle = '#2b2622'; g.lineWidth = 8; g.lineCap = g.lineJoin = 'round'; const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    g.beginPath(); g.ellipse(205, 165, 98, 84, -0.12, 0.1, 6.5); g.stroke(); line(200, 250, 212, 385); line(208, 290, 112, 250); line(207, 290, 300, 322); line(212, 385, 150, 462, 128, 456); line(212, 385, 268, 466, 296, 462);
    g.beginPath(); g.arc(168, 150, 13, 0, 7); g.stroke(); g.beginPath(); g.arc(246, 138, 20, 0, 7); g.stroke(); g.fillStyle = '#2b2622'; for (const [x, y] of [[170, 153], [240, 141]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } g.beginPath(); g.arc(205, 178, 38, 0.15, 2.9); g.stroke(); for (let i = 0; i < 4; i++) line(165 + i * 26, 84 - i % 2 * 8, 158 + i * 30, 44 + i % 2 * 12);
    g.strokeStyle = '#c08a1c'; for (let i = 0; i < 6; i++) { const a = -0.8 + i * 0.32; line(318 + Math.cos(a) * 16, 322 + Math.sin(a) * 16, 318 + Math.cos(a) * 58, 322 + Math.sin(a) * 58); }
  });
  box(0.4, 0.5, 0.014, keep(new THREE.MeshLambertMaterial({ color: 0x7a5732 })), board); box(0.06, 0.022, 0.024, keep(new THREE.MeshLambertMaterial({ color: 0x8d949a })), board, 0, 0.245, 0); const art = sheet(0.36, 0.45, kage, board, 0, -0.012, 0.0085);
  return time => {
    const { t, K, kind } = scene.v; board.visible = false; if (t < 0) return; const n = K.blinks.filter(q => t >= q).length, pose = K.poses[n], hold = ['draw', 'peek', 'show'].includes(pose);
    // 見ている あいだは ぴくりとも 動かない
    arms.forEach((a, i) => { a.rotation.x = pose === 'reach' ? -(1.35 - i * 0.22) : hold ? -1.02 : 0; }); board.visible = hold; art.material.map = kind === 'twist' ? heta : kage; const show = pose === 'show';
    board.position.set(0, show ? 1.14 : 1.02, show ? 0.52 : 0.46); board.rotation.set(show ? -0.06 : 0.5, show ? 0 : Math.PI, show ? 0.04 : 0, 'YXZ'); head.rotation.set(pose === 'draw' ? 0.3 : 0.05, 0, pose === 'peek' ? 0.34 : pose === 'show' ? -0.16 : 0.05);
  };
}

// ---- 4階：おぼんの 上に、ごはんを もる。3回目は プリン
export function kyushokuView(game, keep, cart) {
  const { box } = kit(keep), { scene } = game.mysteries.wagon, all = new THREE.Group(); all.position.set(0, 0.903, 0.1); all.visible = false; cart.add(all);
  const lathe = (pts, mat, to) => { const m = new THREE.Mesh(keep(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 30)), mat); to.add(m); return m; }, shiny = color => keep(new THREE.MeshPhongMaterial({ color, specular: 0x666666, shininess: 50 }));
  box(0.42, 0.012, 0.32, keep(new THREE.MeshLambertMaterial({ color: 0x8a7a55 })), all, 0, 0.006, 0); const dish = shiny(0xcfcab8), bowl = lathe([[0, 0.014], [0.05, 0.014], [0.095, 0.05], [0.115, 0.095], [0.108, 0.095], [0.085, 0.052], [0, 0.03]], dish, all);
  // ごはん：つぶの でこぼこ
  const rice = keep(new THREE.IcosahedronGeometry(1, 5)); { const p = rice.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.045 * Math.sin(x * 17 + y * 9) * Math.sin(y * 19 + z * 7) * Math.sin(z * 15 + x * 11); p.setXYZ(i, x * k, y * k, z * k); } rice.computeVertexNormals(); }
  const white = keep(new THREE.MeshLambertMaterial({ color: 0xa7a08f })), pile = new THREE.Group(), n = 8; all.add(pile); const lumps = Array.from({ length: n }, (_, i) => { const m = new THREE.Mesh(rice, white); pile.add(m); return m; });
  const ume = new THREE.Mesh(keep(new THREE.SphereGeometry(0.024, 18, 12)), shiny(0xa82a22)); pile.add(ume);
  const purin = new THREE.Group(); all.add(purin); lathe([[0, 0.03], [0.082, 0.03], [0.062, 0.125], [0, 0.125]], shiny(0xd9a53c), purin); lathe([[0, 0.118], [0.0645, 0.118], [0.063, 0.131], [0.05, 0.136], [0, 0.136]], shiny(0x4a2410), purin); lathe([[0, 0.012], [0.09, 0.014], [0.13, 0.03], [0.128, 0.034], [0.088, 0.02], [0, 0.02]], dish, purin);
  return time => {
    const { t, K } = scene.v; all.visible = t >= 0; if (t < 0) return; const last = Math.max(0, ...K.scoops.filter(q => t >= q)); bowl.visible = pile.visible = !K.purin; purin.visible = !!K.purin && t > K.purin;
    lumps.forEach((m, i) => { const at = i < K.from ? -9 : K.scoops[i - K.from] ?? 99, u = cut((t - at - 0.1) / 0.22), k = t < at ? 0 : soft(u) * (1 + Math.sin(u * Math.PI) * 0.22), r = 0.128 - i * 0.0115; m.visible = k > 0.01; m.scale.set(r * k, (0.078 - i * 0.003) * k, r * k); m.position.set(Math.sin(i * 2.4) * 0.005 * i ** 0.5, 0.1 + i * 0.05 + (1 - u) * 0.12, Math.cos(i * 2.4) * 0.005 * i ** 0.5); m.rotation.y = i * 1.3; });
    ume.visible = K.scoops.length > 0 && t > K.scoops[K.scoops.length - 1] + 0.45; ume.position.set(0.012, 0.1 + (n - 1) * 0.05 + 0.062, 0.006);
    pile.rotation.z = Math.sin((t - last) * 11) * 0.05 * Math.exp(-(t - last) * 2.2) + Math.sin(time * 1.7) * 0.008;
    if (purin.visible) { const q = t - K.purin, w = Math.sin(q * 15) * Math.exp(-(q % 0.95) * 2.6) * 0.09; purin.scale.set(soft(q / 0.2) * (1 - w), soft(q / 0.2) * (1 + w), soft(q / 0.2) * (1 - w)); purin.rotation.z = w * 0.7; }
  };
}
