// 模様は 画像ファイルを使わず、Canvas に かいて 作る。
import * as THREE from 'three';

import { write, chalk as chalked, rng } from './ink.js';
import { drawBoard } from './boards.js';
import { paint, smile, shutEyes } from './portrait.js';
import * as P1 from './papers1.js';

const FONT = '"Yu Gothic","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif'; // ひじょうぐち・時計だけ。ほかは 手書き（ink.js）

function make(w, h, draw, repeat) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function speckle(g, w, h, n, seed, colors, size) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = colors[(r() * colors.length) | 0]; g.fillRect(r() * w, r() * h, 1 + r() * size, 1 + r() * size); }
}
function center(g, lines, x, y, size, gap, font, weight = 700) {
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${font}`;
  lines.forEach((s, i) => g.fillText(s, x, y + (i - (lines.length - 1) / 2) * gap));
}

// ふるい しみ・ひび・すりきず
const stain = (g, x, y, R, c, a) => { const f = g.createRadialGradient(x, y, R * 0.2, x, y, R); f.addColorStop(0, `rgba(${c},${a * 0.6})`); f.addColorStop(0.82, `rgba(${c},${a})`); f.addColorStop(1, `rgba(${c},0)`); g.fillStyle = f; g.fillRect(x - R, y - R, R * 2, R * 2); };
const crackle = (g, r, x, y, n, len, a) => { g.strokeStyle = `rgba(30,26,20,${a})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); let t = r() * 7; for (let k = 0; k < n; k++) { t += (r() - 0.5) * 1.3; x += Math.cos(t) * len; y += Math.sin(t) * len; g.lineTo(x, y); if (r() < 0.2) { g.moveTo(x, y); const u = t + 1; g.lineTo(x + Math.cos(u) * len * 1.6, y + Math.sin(u) * len * 1.6); g.moveTo(x, y); } } g.stroke(); };
// かいちゅう電とうの 光の 形
export const torchGlass = () => make(256, 256, (g, w) => {
  const c = w / 2, f = g.createRadialGradient(c, c, 0, c, c, c); [[0, '#fffaf0'], [0.2, '#fdf3e0'], [0.36, '#eadfca'], [0.55, '#cfc4b0'], [0.68, '#d6c9b0'], [0.77, '#c2b294'], [0.9, '#9c8a6c'], [1, '#5c4b38']].forEach(q => f.addColorStop(...q)); g.fillStyle = f; g.fillRect(0, 0, w, w);
  const r = rng(31); g.globalCompositeOperation = 'overlay'; g.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { const a = r() * 6.283, R = c * (0.3 + r() * 0.6); g.strokeStyle = r() < 0.5 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.2)'; g.lineWidth = 2 + r() * 9; g.beginPath(); g.arc(c + (r() - 0.5) * 9, c + (r() - 0.5) * 9, R, a, a + 0.5 + r() * 1.8); g.stroke(); } g.filter = 'none'; g.globalCompositeOperation = 'source-over';
});
export const surfaces = { // 色分けと よごれだけの 下絵。木目・しっくいの ざらざらは 本物の 素材（sozai.js）が 重なる
  // 3m × 3m ぶん。下 1m が 緑の腰壁
  wall: clean => make(512, 512, (g, w, h) => { // clean＝ひるまの きれいな かべ
    const r = rng(77), y = h * 2 / 3; g.fillStyle = clean ? '#e2dbc8' : '#cfc9b6'; g.fillRect(0, 0, w, h); g.fillStyle = clean ? '#86a08e' : '#6d8878'; g.fillRect(0, y, w, h - y);
    if (!clean) { g.filter = 'blur(5px)'; for (let i = 0; i < 22; i++) { const x = r() * w, l = 40 + r() * 190, b = 4 + r() * 16, f = g.createLinearGradient(0, 0, 0, l); f.addColorStop(0, `rgba(70,58,38,${0.06 + r() * 0.16})`); f.addColorStop(1, 'rgba(70,58,38,0)'); g.fillStyle = f; for (const o of [-w, 0, w]) g.fillRect(x + o, 0, b, l); } // 上から たれた 雨の あと
      for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(40,44,34,${0.05 + r() * 0.1})`; const x = r() * w, v = h - r() * 60, q = 20 + r() * 60; for (const o of [-w, 0, w]) { g.beginPath(); g.ellipse(x + o, v, q, 8 + r() * 24, 0, 0, 7); g.fill(); } } g.filter = 'none'; }
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, y + 1, w, 3);
  }, true),
  hall: () => make(512, 512, (g, w, h) => { // 50cm の 長じゃく タイル
    const s = w / 4, r = rng(5); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = r() * 12 - 6 + ((i + j) % 2 ? 7 : -3), x = i * s, y = j * s; g.fillStyle = `rgb(${122 + k},${130 + k},${120 + k})`; g.fillRect(x, y, s, s); g.strokeStyle = 'rgba(20,24,22,.62)'; g.lineWidth = 1.2; g.strokeRect(x, y, s, s); }
  }, true),
  ceil: () => make(512, 512, (g, w, h) => {
    g.fillStyle = '#b9b6a8'; g.fillRect(0, 0, w, h); const r = rng(21); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(44,42,36,${0.2 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * w, r() * h, 0.8 + r() * 2.2, 0.6 + r(), r() * 3, 0, 7); g.fill(); } // 虫くいの もよう
    g.strokeStyle = 'rgba(30,30,28,.7)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2; g.strokeRect(3, 3, w - 6, h - 6);
  }, true)
};
// 床に おちる 家具と かべの かげ（上から 見た 1まいの 絵）
export const floorShade = (data, bounds, px) => { const [x0, z0, x1, z1] = bounds; return make(Math.round((x1 - x0) * px), Math.round((z1 - z0) * px), (g, w, h) => {
  const X = x => (x - x0) * px, Y = z => (z - z0) * px, dark = (b, blur, a, grow = 0) => { g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = blur * px; g.shadowOffsetX = 9999; g.fillStyle = '#000'; g.fillRect(X(b[0] - grow) - 9999, Y(b[2] - grow), (b[3] - b[0] + grow * 2) * px, (b[5] - b[2] + grow * 2) * px); };
  for (const { b, m } of data.boxes) { if (m === 'hall' || m === 'room' || m === 'ceil' || b[4] < 0.05 || b[1] > 1) continue; const low = Math.max(0, b[1]), tall = Math.min(1, (b[4] - low) / 0.6); if (low < 0.12) { dark(b, 0.42, 0.5 * tall); dark(b, 0.12, 0.6 * tall); } else if ((b[3] - b[0]) * (b[5] - b[2]) > 0.05) dark(b, 0.4, 0.62); }
  for (const o of data.desks) { dark([o.x - 0.2, 0, o.z - 0.33, o.x + 0.2, 0, o.z + 0.33], 0.22, 0.7); for (const u of [-0.155, 0.155]) for (const v of [-0.275, 0.275]) dark([o.x + u - 0.02, 0, o.z + v - 0.02, o.x + u + 0.02, 0, o.z + v + 0.02], 0.06, 0.8); } for (const o of data.chairs) dark([o.x - 0.17, 0, o.z - 0.17, o.x + 0.17, 0, o.z + 0.17], 0.2, 0.7);
  g.shadowColor = 'transparent'; g.globalCompositeOperation = 'destination-in'; const p = new Path2D(); for (const { b, m } of data.boxes) if ((m === 'hall' || m === 'room') && Math.abs(b[4]) < 0.02) p.rect(X(b[0]), Y(b[2]), (b[3] - b[0]) * px, (b[5] - b[2]) * px); g.fill(p);
}); };

// 子どもの かいた、はっぱが 4まいの 絵。まん中 x, y
export function clover(g, x, y, k, color, seed = 3) {
  const r = rng(seed * 13), j = n => (r() - 0.5) * n; g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = g.lineJoin = 'round'; g.strokeStyle = color;
  for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 2 + 0.6 + j(0.16)); for (let n = 0; n < 2; n++) { g.lineWidth = 6 + r() * 3; g.beginPath(); g.moveTo(0, -6); g.bezierCurveTo(-18 + j(8), -26, -62 + j(10), -62 + j(8), -34 + j(6), -86 + j(8)); g.bezierCurveTo(-20, -98 + j(8), -4, -88, 0 + j(4), -72); g.bezierCurveTo(6, -90, 26, -98 + j(8), 38 + j(6), -84); g.bezierCurveTo(62 + j(10), -58, 16 + j(8), -24, 0, -6); g.stroke(); } g.globalAlpha = 0.35; g.lineWidth = 5; for (let n = 0; n < 5; n++) { g.beginPath(); g.moveTo(-34 + n * 14, -82 + j(8)); g.lineTo(-8 + n * 5, -26 + j(8)); g.stroke(); } g.globalAlpha = 1; g.restore(); }
  g.lineWidth = 8; g.beginPath(); g.moveTo(0, 6); g.quadraticCurveTo(24, 70, 8 + j(8), 146); g.stroke(); g.restore();
}
export const decals = {
  // 手あらい場の くもった かがみ：むこうの 夜の まどが ぼんやり うつり、ふちは さびて 黒ずむ
  kagami: () => make(1024, 384, (g, w, h) => { const r = rng(31), f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, '#26344c'); f.addColorStop(0.45, '#3c5272'); f.addColorStop(1, '#1e2a3c'); g.fillStyle = f; g.fillRect(0, 0, w, h); g.filter = 'blur(9px)'; for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(128,162,208,.5)'; g.fillRect(40 + i * 262, 70, 178, 150); g.fillStyle = '#26344c'; g.fillRect(124 + i * 262, 60, 10, 170); } g.fillStyle = 'rgba(14,20,30,.5)'; g.fillRect(0, 262, w, 130); g.filter = 'blur(3px)'; for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(214,228,240,${0.04 + r() * 0.1})`; g.lineWidth = 2 + r() * 8; const x = r() * w; g.beginPath(); g.moveTo(x, r() * h * 0.4); g.lineTo(x + (r() - 0.5) * 12, h * (0.5 + r() * 0.5)); g.stroke(); } for (let i = 0; i < 260; i++) { const e = r() < 0.5, x = e ? r() * w : r() < 0.5 ? r() * r() * 60 : w - r() * r() * 60, y = e ? (r() < 0.6 ? h - r() * r() * 54 : r() * r() * 40) : r() * h; g.fillStyle = `rgba(${r() < 0.4 ? '84,58,36' : '20,24,30'},${0.2 + r() * 0.4})`; g.beginPath(); g.ellipse(x, y, 2 + r() * 11, 2 + r() * 7, r() * 3, 0, 7); g.fill(); } g.filter = 'none'; }),
  record: d => make(1000, 780, (g, w, h) => P1.record(g, w, h, d.kids)), pole: d => make(400, 1200, (g, w, h) => P1.pole(g, w, h, d.kids)), eyechart: () => make(400, 612, P1.eyechart), plate: () => make(512, 256, P1.plate), kashi: () => make(600, 800, P1.kashi), cubby: d => make(1024, 492, (g, w, h) => P1.cubby(g, w, h, d.shoes)),
  board: d => make(1408, 384, g => drawBoard(g, d)),
  clock: d => make(256, 256, g => {
    g.fillStyle = '#4a4f57'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.fillStyle = '#ece8d8'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
    g.fillStyle = '#23262b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 28px ${FONT}`;
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(i, 128 + Math.sin(a) * 88, 130 - Math.cos(a) * 88); }
    const hand = (a, len, lw) => { g.strokeStyle = '#23262b'; g.lineCap = 'round'; g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); };
    const [H, M] = d.time || [4, 44]; if (!d.blank) hand((H + M / 60) * Math.PI / 6, 48, 9); if (!d.blank) hand(M * Math.PI / 30, 74, 6); // 4時44分で 止まっている
  }),
  sign: d => make(320, 128, (g, w, h) => { g.fillStyle = '#ddd5bd'; g.fillRect(0, 0, w, h); speckle(g, w, h, 120, 19, ['rgba(90,70,40,.14)'], 6); g.strokeStyle = 'rgba(60,45,25,.35)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.fillStyle = '#22242a'; write(g, d.text, w / 2, h / 2, Math.min(84, 290 / [...d.text].length), { seed: 2, wild: 0.12 }); }),
  // 子どもが 絵のぐで かいた はり紙。顔が すこし ゆがんでいる。face（目を はなした あと）＝back：むこうを 向いた 頭、near：わらわずに 近よった 顔
  poster: d => make(384, 512, (g, w, h) => {
    const r = rng(d.w * 1000 + d.text[0].length * 77), ink = '#25262b';
    g.fillStyle = '#c2b48c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,50,24,.55)'; g.lineWidth = 9; g.strokeRect(0, 0, w, h); speckle(g, w, h, 260, 23, ['rgba(110,84,44,.13)', 'rgba(255,255,255,.1)'], 7);
    g.lineCap = 'round'; g.globalAlpha = 0.5; g.strokeStyle = d.color; g.lineWidth = 17; for (let i = 0; i < 26; i++) { const y = 196 + i * 11.5; g.beginPath(); g.moveTo(34 + r() * 26, y + r() * 12); g.lineTo(w - 34 - r() * 26, y - 14 + r() * 16); g.stroke(); } g.globalAlpha = 1;
    const cx = w / 2 + 6, cy = d.face === 'near' ? 352 : 338; if (d.face === 'near') { g.save(); g.translate(cx, cy); g.scale(1.36, 1.36); g.translate(-cx, -cy); } g.fillStyle = '#ece3cb'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, k = 104 + r() * 13; g.lineTo(cx + Math.cos(a) * k * 1.06, cy + Math.sin(a) * k); } g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
    if (d.face === 'back') { // かみの毛を ぐりぐり ぬった うしろ頭
      g.save(); g.clip(); g.fillStyle = 'rgba(37,38,43,.82)'; g.beginPath(); g.ellipse(cx, cy - 8, 112, 100, 0, 0, 7); g.fill(); g.lineWidth = 5; for (let i = 0; i < 260; i++) { const a = r() * 6.283, k = 20 + r() * 88; g.strokeStyle = i % 4 ? '#25262b' : '#5a4e42'; g.beginPath(); g.moveTo(cx - 4 + r() * 8, cy - 46 + r() * 8); g.quadraticCurveTo(cx + Math.cos(a) * k * 0.8, cy - 50 + Math.sin(a) * k * 0.5, cx + Math.cos(a) * k * 1.15, cy + Math.sin(a) * k * 1.1); g.stroke(); } g.restore();
      g.fillStyle = '#ece3cb'; g.strokeStyle = ink; g.lineWidth = 6; for (const q of [-1, 1]) { g.beginPath(); g.ellipse(cx + q * 116, cy + 6, 13, 24, 0, 0, 7); g.fill(); g.stroke(); }
    } else {
    g.fillStyle = ink; for (const [x, y, s] of [[-40, -22, 15], [38, -30, 21]]) { g.beginPath(); g.ellipse(cx + x, cy + y, s, s * 1.2, 0.2, 0, 7); g.fill(); g.fillStyle = '#ece3cb'; g.beginPath(); g.arc(cx + x + 2, cy + y - 2, 4, 0, 7); g.fill(); g.fillStyle = ink; }
    if (d.face === 'near') { g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 44, cy + 48); g.quadraticCurveTo(cx, cy + 42, cx + 48, cy + 50); g.stroke(); g.restore(); } else {
    g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 62, cy + 18); g.bezierCurveTo(cx - 34, cy + 74, cx + 36, cy + 72, cx + 70, cy + 6); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = cx - 48 + i * 13; g.beginPath(); g.moveTo(x, cy + 34 + Math.sin(i / 8 * 3.14) * 14); g.lineTo(x + r() * 4 - 2, cy + 48 + Math.sin(i / 8 * 3.14) * 16); g.stroke(); }
    } }
    g.fillStyle = ink; d.text.forEach((s, i) => write(g, s, w / 2, 58 + i * 82, 78, { seed: 11 + i, wild: 0.6, drip: 0.5 }));
    g.fillStyle = 'rgba(200,190,160,.55)'; g.fillRect(-10, 4, 70, 26); g.fillRect(w - 58, 6, 70, 26);
  }),
  // かべの 下の ほうの、4まいの はっぱの らくがき（すける）
  clover: () => make(256, 288, (g, w, h) => clover(g, w / 2, 118, 1, '#8fae86', 5)),
  // 3階の 西の かべ：とびらの 形に、色が ちがう ところ
  stain: () => make(384, 560, (g, w, h) => {
    const r = rng(41); g.fillStyle = 'rgba(64,58,44,.3)'; g.beginPath(); for (let i = 0; i <= 40; i++) { const k = i / 40; g.lineTo(26 + r() * 5, h - k * (h - 24)); } for (let i = 0; i <= 28; i++) g.lineTo(26 + i / 28 * (w - 52), 22 + r() * 5); for (let i = 0; i <= 40; i++) g.lineTo(w - 26 - r() * 5, 24 + i / 40 * (h - 24)); g.fill();
    g.strokeStyle = 'rgba(30,27,20,.5)'; g.lineWidth = 3; g.stroke(); for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(40,36,26,' + (0.03 + r() * 0.07) + ')'; g.fillRect(30 + r() * (w - 90), 30 + r() * (h - 60), 20 + r() * 50, 2 + r() * 6); }
    clover(g, w / 2 + 34, 372, 0.72, '#8fae86', 9);
  }),
  // 4階：1字だけの 紙（番ごうと 字）
  fuda: d => make(192, 192, (g, w, h) => { const r = rng(d.n * 31); g.fillStyle = '#e6dcbd'; g.beginPath(); for (const [x, y] of [[8, 12], [96, 6], [184, 10], [180, 98], [186, 184], [92, 180], [10, 186], [14, 90]]) g.lineTo(x + (r() - 0.5) * 8, y + (r() - 0.5) * 8); g.fill(); g.strokeStyle = 'rgba(90,70,36,.5)'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#8c3426'; write(g, String(d.n), 40, 44, 50, { seed: d.n, wild: 0.4 }); g.fillStyle = '#1c1b1e'; write(g, d.text, 104, 104, 120, { seed: d.n + 4, wild: 0.5, drip: 0.2, brush: true }); }),
  // 4階の とびらの 名ふだ。name＝呼ばれた あと
  nameplate: d => make(384, 192, (g, w, h) => { const r = rng(6); g.fillStyle = '#c9b98e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(90,64,28,.1)'; g.fillRect(r() * w, r() * h, 30 + r() * 60, 2); } g.strokeStyle = '#4b3318'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); clover(g, 322, 88, 0.4, '#5f7f55', 5); if (d.name) { g.fillStyle = '#1c1b1e'; write(g, d.name, 146, 98, 78, { seed: 4, wild: 0.35 }); return; } g.fillStyle = '#e4d9b6'; for (let i = 0; i < 3; i++) g.fillRect(30 + i * 80, 58, 66, 78); g.strokeStyle = 'rgba(60,40,16,.6)'; g.lineWidth = 3; for (let i = 0; i < 3; i++) g.strokeRect(30 + i * 80, 58, 66, 78); }),
  // 習字
  paper: d => make(256, 384, (g, w, h) => {
    g.fillStyle = '#d8ceb2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,60,34,.5)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); speckle(g, w, h, 90, 29, ['rgba(120,96,60,.12)'], 5); g.fillStyle = '#161618';
    const n = [...d.text].length; write(g, d.text, w / 2, h / 2, n > 3 ? 80 : n > 2 ? 104 : 158, { seed: d.text.charCodeAt(0) % 97 + 3, wild: 0.45, drip: 0.25, up: true, brush: true });
  }),
  // ピアノの がくふ（左 半分）
  score: () => make(384, 280, (g, w, h) => {
    g.fillStyle = '#ece4cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4b4438'; g.fillStyle = '#2a251d'; g.lineWidth = 2;
    for (let s = 0; s < 3; s++) { const y = 40 + s * 78; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(24, y + i * 9); g.lineTo(w - 24, y + i * 9); g.stroke(); } [3, 1, 2, 3, 6].forEach((k, i) => { const x = 70 + i * 58, v = y + k * 4.5 + 4; g.beginPath(); g.ellipse(x, v, 8, 5.5, -0.3, 0, 7); g.fill(); g.fillRect(x + 6, v - 30, 2.5, 30); }); }
  }),
  // 音楽室の えの 中の人（どれも そらごとの 顔）
  portrait: d => make(312, 396, g => { paint(g, d.no, d.blank, d.empty, false, d.smile); if (d.smile) smile(g); }),
  // 本だなの せなか（本が びっしり）
  books: d => make(1024, 512, (g, w, h) => {
    const r = rng(d.seed), C = ['#5b2f2a', '#2f4150', '#4a4a2c', '#6a5330', '#38303f', '#2c4a40', '#7a6a4c', '#3a2a20'];
    g.fillStyle = '#1c130c'; g.fillRect(0, 0, w, h);
    for (let s = 0; s < 4; s++) {
      const base = (s + 1) * 128 - 9; let x = 8; while (x < w - 12) {
        if (r() < 0.05) { x += 14 + r() * 40; continue; } const b = 11 + r() * 19, t = 78 + r() * 32; g.save(); g.translate(x, base); if (r() < 0.07) g.rotate(0.12);
        g.fillStyle = C[(r() * C.length) | 0]; g.fillRect(0, -t, b, t); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(b - 2, -t, 2, t); g.fillStyle = 'rgba(225,205,150,.5)'; if (r() < 0.7) { g.fillRect(2, -t + 10, b - 5, 2); g.fillRect(2, -20, b - 5, 2); } if (r() < 0.5) { g.fillStyle = 'rgba(222,212,184,.75)'; g.fillRect(3, -t + 20, b - 7, 24 + r() * 16); } g.restore(); x += b + 1;
      }
      g.fillStyle = '#6e4a2e'; g.fillRect(0, base, w, 12);
    }
  }),
  // なにも かいていない がく
  frame: () => make(256, 320, (g, w, h) => { g.fillStyle = '#6b4a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#9c7437'; g.fillRect(9, 9, w - 18, h - 18); g.fillStyle = '#0c0b0d'; g.fillRect(24, 24, w - 48, h - 48); speckle(g, w, h, 60, 71, ['rgba(120,100,70,.12)'], 3); }),
  // かきかけの 絵：3がいの まどと、だれかの かげ
  canvas: d => make(256, 320, (g, w, h) => {
    const r = rng(d.seed); g.fillStyle = '#cfc6ac'; g.fillRect(0, 0, w, h); g.lineCap = 'round';
    for (let i = 0; i < 240; i++) { const y = r() * h; g.strokeStyle = ['rgba(28,42,74,.5)', 'rgba(44,62,96,.4)', 'rgba(18,26,48,.5)'][(r() * 3) | 0]; g.lineWidth = 6 + r() * 10; const x = r() * w; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 30, y + r() * 12); g.stroke(); }
    if (d.seed % 2) { g.fillStyle = '#e6cf86'; g.fillRect(84, 96, 88, 104); g.fillStyle = '#17171c'; g.fillRect(125, 96, 5, 104); g.fillRect(84, 146, 88, 5); g.beginPath(); g.arc(150, 158, 13, 0, 7); g.fill(); g.fillRect(136, 168, 28, 32); }
    else { g.fillStyle = '#e8ddb6'; g.beginPath(); g.arc(176, 78, 26, 0, 7); g.fill(); g.fillStyle = '#0d1322'; for (let x = 0; x < w; x += 24) { const k = 60 + r() * 70; g.fillRect(x, h - k, 26, k); } }
  }),
  exit: d => make(768, 256, (g, w, h) => {
    g.fillStyle = '#0c8f4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#eafff2';
    g.fillRect(40, 34, 130, h - 68); g.fillStyle = '#0c8f4e'; g.fillRect(56, 50, 98, h - 84); g.fillStyle = '#eafff2';
    g.beginPath(); g.moveTo(74, 128); g.lineTo(122, 92); g.lineTo(122, 116); g.lineTo(142, 116); g.lineTo(142, 140); g.lineTo(122, 140); g.lineTo(122, 164); g.fill();
    center(g, [d.text], 470, h / 2 + 4, 88, 0, FONT);
  })
};

// 拾う物の きらめき（4本の 光の線）
export const glint = () => make(64, 64, g => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff2c4';
  for (const [w, h] of [[3, 30], [30, 3]]) { g.beginPath(); g.moveTo(32 - w, 32); g.lineTo(32, 32 - h); g.lineTo(32 + w, 32); g.lineTo(32, 32 + h); g.fill(); }
});
// ぼんやりした 光
export const halo = () => make(64, 64, g => { const f = g.createRadialGradient(32, 32, 2, 32, 32, 31); f.addColorStop(0, '#fff'); f.addColorStop(0.25, '#8a8a8a'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); });
// 雨で よごれた 石（たてに すじが たれる）
export const stone = () => make(256, 256, (g, w, h) => {
  g.fillStyle = '#a3a89f'; g.fillRect(0, 0, w, h); speckle(g, w, h, 900, 51, ['rgba(40,48,42,.22)', 'rgba(225,230,218,.16)', 'rgba(70,92,66,.2)'], 4);
  const r = rng(63); for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(24,32,28,${0.05 + r() * 0.16})`; g.fillRect(r() * w, r() * h * 0.6, 2 + r() * 9, 40 + r() * 170); }
}, true);
// 半分に やぶれた がくふ
export const sheet = () => make(256, 340, (g, w, h) => {
  const r = rng(41); g.fillStyle = '#ece4cc'; g.beginPath(); g.moveTo(6, 6); g.lineTo(w - 6, 10); g.lineTo(w - 10, h - 70);
  for (let x = w - 10; x > 6; x -= 16) g.lineTo(x, h - 60 + r() * 34); g.closePath(); g.fill(); g.clip();
  g.strokeStyle = '#4b4438'; g.fillStyle = '#2a251d'; g.lineWidth = 1.5;
  for (let s = 0; s < 4; s++) {
    const y = 40 + s * 68; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(18, y + i * 8); g.lineTo(w - 18, y + i * 8); g.stroke(); }
    for (let x = 44; x < w - 24; x += 34) { const v = y + 4 + ((r() * 7) | 0) * 4; g.beginPath(); g.ellipse(x, v, 6, 4.4, -0.3, 0, 7); g.fill(); g.fillRect(x + 4, v - 26, 2, 26); }
  }
});

// おふだ（seals.js）：紙・すみと しゅ（r＝すみ g＝しゅの 赤 b＝すみの まわりの にじみ a＝火が まわる 順番）・はがれた あと
export const sealPaper = no => make(384, 960, (g, w, h) => {
  const r = rng(61 + no * 9); g.fillStyle = '#d9cba3'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, R = 30 + r() * 120, f = g.createRadialGradient(x, y, 0, x, y, R), d = r() < 0.5; f.addColorStop(0, d ? 'rgba(120,88,40,.10)' : 'rgba(255,248,222,.16)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(x - R, y - R, R * 2, R * 2); }
  g.lineCap = 'round'; for (let i = 0; i < 900; i++) { const x = r() * w, y = r() * h, t = r() * 7, l = 8 + r() * 46; g.strokeStyle = r() < 0.62 ? `rgba(255,250,232,${0.10 + r() * 0.22})` : `rgba(110,82,44,${0.07 + r() * 0.15})`; g.lineWidth = 0.6 + r() * 1.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(t) * l * 0.6, y + Math.sin(t) * l * 0.6, x + Math.cos(t + 0.7 * (r() - 0.5)) * l, y + Math.sin(t + (r() - 0.5)) * l); g.stroke(); } // 和紙の せんい
  for (const y of [h * 0.335, h * 0.668]) { const q = y + (r() - 0.5) * 20; for (const [o, c] of [[-2, 'rgba(70,48,20,.30)'], [1, 'rgba(255,250,230,.45)']]) { g.strokeStyle = c; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, q + o); for (let x = 0; x <= w; x += 24) g.lineTo(x, q + o + (r() - 0.5) * 2.4); g.stroke(); } } // おりめ
  for (let i = 0; i < 9; i++) { g.strokeStyle = `rgba(80,56,26,${0.08 + r() * 0.12})`; g.lineWidth = 1.2; g.beginPath(); let x = r() * w, y = r() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 70; y += (r() - 0.4) * 60; g.lineTo(x, y); } g.stroke(); }
  for (const [x, y, R] of [[w * 0.9, h * 0.93, 120], [w * 0.06, h * 0.55, 74]]) { stain(g, x, y, R, '96,64,24', 0.20); } speckle(g, w, h, 240, 61 + no, ['rgba(80,56,24,.28)', 'rgba(60,40,18,.18)'], 2.4);
  for (const [x0, y0, x1, y1] of [[0, 0, 46, 0], [w, 0, w - 46, 0], [0, 0, 0, 60], [0, h, 0, h - 80]]) { const f = g.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, 'rgba(104,70,28,.42)'); f.addColorStop(0.35, 'rgba(112,78,34,.16)'); f.addColorStop(1, 'rgba(112,78,34,0)'); g.fillStyle = f; g.fillRect(0, 0, w, h); }
});
export const sealInk = text => {
  const w = 384, h = 960, page = draw => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; draw(g); return [c, g]; }, r = rng(17);
  // ふでで ひく 線：太さが かわり、おわりが かすれる
  const brush = (g, pts, k) => { for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], [u, t] = pts[i + 1], n = Math.ceil(Math.hypot(u - x, t - y) / 2); for (let q = 0; q < n; q++) { const s = (i + q / n) / (pts.length - 1), R = k * (0.72 + 0.28 * Math.sin(s * 9 + k)) * (s > 0.8 ? 1 - (s - 0.8) * 2.2 : 1) * (0.94 + r() * 0.12); if (s > 0.72 && r() < (s - 0.72) * 2.2) continue; g.beginPath(); g.arc(x + (u - x) * q / n + Math.sin(s * 14) * 1.5, y + (t - y) * q / n, R, 0, 7); g.fill(); } } };
  const [black, bg] = page(g => { write(g, text, w / 2, h * 0.585, 292, { seed: 6, wild: 0.5, drip: 0.5, up: true, brush: true });
    const wave = (x, y, l, k, n) => brush(g, Array.from({ length: 25 }, (_, i) => [x + l * i / 24, y + Math.sin(i / 24 * Math.PI * 2 * n) * 9]), k); wave(104, 214, 180, 7, 1.5); wave(128, 248, 134, 6, 1); // かざり（字に 見えない もの）：波と うずまき
    brush(g, Array.from({ length: 46 }, (_, i) => { const q = i / 45, t = q * 11, R = 7 + q * 46; return [170 + Math.cos(t) * R * 1.25, 846 + Math.sin(t) * R * 0.8]; }), 7); for (const [x, y] of [[88, 300], [296, 300], [100, 764]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } });
  const [red, rg] = page(g => { const edge = (x, y, u, t) => { g.lineWidth = 9; g.beginPath(); for (let k = 0; k <= 30; k++) { const q = k / 30, a = x + (u - x) * q + (r() - 0.5) * 2.6, b = y + (t - y) * q + (r() - 0.5) * 2.6; k ? g.lineTo(a, b) : g.moveTo(a, b); } g.stroke(); }; edge(30, 32, w - 30, 30); edge(w - 31, 30, w - 29, h - 32); edge(w - 30, h - 31, 30, h - 30); edge(30, h - 30, 31, 32); g.lineWidth = 3; g.strokeRect(44, 46, w - 88, h - 92);
    g.beginPath(); g.arc(w / 2, 118, 52, 0, 7); g.fill(); // 日の しるし
    g.save(); g.translate(284, 812); g.rotate(-0.05); g.fillRect(-46, -46, 92, 92); g.globalCompositeOperation = 'destination-out'; g.lineWidth = 6.5; for (const q of [[[-32, -30], [32, -30], [32, -8], [-32, -8], [-32, 14], [32, 14]], [[-32, 32], [-10, 32], [-10, 14]], [[10, 32], [32, 32], [32, 14]], [[0, -30], [0, 14]]]) { g.beginPath(); q.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); } g.restore(); // はんこ
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.75})`; g.fillRect(r() * w, r() * h, 1 + r() * 3.4, 1 + r() * 3.4); } });
  const [, hg] = page(g => { g.filter = 'blur(13px)'; g.drawImage(black, 0, 0); g.filter = 'none'; }), B = bg.getImageData(0, 0, w, h).data, D = rg.getImageData(0, 0, w, h).data, A = hg.getImageData(0, 0, w, h).data, out = new Uint8Array(w * h * 4), dots = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4, near = Math.hypot(x / w - 0.5, (y / h - 0.585) * 1.6); out[o] = B[i]; out[o + 1] = D[i + 3] < 255 ? D[i] * D[i + 3] / 255 : D[i]; out[o + 2] = A[i]; out[o + 3] = 255 * Math.min(1, near * 0.95 + 0.10 * (Math.sin(x * 0.07) * Math.sin(y * 0.05) + 1) / 2); if (B[i] > 200 && r() < 0.01) dots.push([x / w - 0.5, 0.5 - y / h]); }
  const t = new THREE.DataTexture(out, w, h); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; t.userData.dots = dots; return t;
};
export const sealAto = no => make(160, 400, (g, w, h) => {
  const r = rng(90 + no); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(206,204,190,.20)'; g.fillRect(5, 6, w - 10, h - 12); g.strokeStyle = 'rgba(20,18,14,.34)'; g.lineWidth = 2; g.strokeRect(5, 6, w - 10, h - 12);
  for (const [x, y] of [[24, 24], [w - 26, 26], [w / 2, 20], [26, h - 30], [w - 24, h - 26]]) for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '214,202,166' : '120,98,62'},${0.16 + r() * 0.3})`; g.beginPath(); g.ellipse(x + (r() - 0.5) * 30, y + (r() - 0.5) * 26, 1 + r() * 8, 1 + r() * 4, r() * 3, 0, 7); g.fill(); } // のり
});
// かいだんの チョークの 数字（1〜12 を 4×3 に）
export const chalk = () => make(512, 384, g => {
  g.clearRect(0, 0, 512, 384);
  g.save(); for (let i = 0; i < 12; i++) g.rect((i % 4) * 128 + 6, ((i / 4) | 0) * 128 + 2, 116, 122); g.clip(); chalked(g, 512, 384, c => { for (let i = 0; i < 12; i++) write(c, String(i + 1), (i % 4) * 128 + 64, ((i / 4) | 0) * 128 + 64, 96, { seed: i + 3, wild: 0.5 }); }, { alpha: 1 }); g.restore();
});
// 光の おばけの 顔（光の 中の 暗い ところ）
function facing(g, x, y, k, afraid) {
  if (afraid) { g.fillStyle = '#04070f'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 20 * k, y, 6 * k, 9 * k, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y + 25 * k, 7 * k, 10 * k, 0, 0, 7); g.fill(); return; }
  g.strokeStyle = '#04070f'; g.lineCap = 'round'; g.lineWidth = 6 * k; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 19 * k, y + 4 * k, 9 * k, Math.PI + 0.3, -0.3); g.stroke(); } g.lineWidth = 5 * k; g.beginPath(); g.arc(x, y + 14 * k, 11 * k, 0.3, Math.PI - 0.3); g.stroke();
}
// ハンカチ（すみに 音ぷの ししゅう）
export const hanky = () => make(192, 192, (g, w, h) => { g.fillStyle = '#d9b9bd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2e6dd'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.strokeStyle = 'rgba(120,70,80,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 0); g.lineTo(100, h); g.moveTo(0, 92); g.lineTo(w, 98); g.stroke(); g.fillStyle = g.strokeStyle = '#6d3a4a'; g.lineWidth = 6; g.beginPath(); g.ellipse(134, 154, 13, 9, -0.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(145, 150); g.lineTo(145, 112); g.lineTo(161, 122); g.stroke(); });
// まどの 白い 手形（子どもの 両手・ゆびが ながれている）
// 古い まり：赤い 糸の もよう
export const temari = () => make(256, 128, (g, w, h) => {
  const r = rng(5); g.fillStyle = '#6d1f1b'; g.fillRect(0, 0, w, h); const C = ['#c9b98a', '#2f4a52', '#8d3a2c'];
  for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) { g.strokeStyle = C[k]; g.lineWidth = 2.4; g.beginPath(); for (let x = 0; x <= 32; x += 2) { const y = h / 2 + Math.sin(x / 32 * Math.PI) * (46 - k * 11) * (i % 2 ? 1 : -1); g.lineTo(i * 32 + x, y); } g.stroke(); }
  g.fillStyle = C[0]; g.fillRect(0, h / 2 - 3, w, 6); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(20,12,8,${r() * 0.35})`; g.fillRect(r() * w, r() * h, 1 + r() * 9, 1 + r() * 3); }
});
export const hands = () => make(592, 400, (g, w, h) => {
  g.clearRect(0, 0, w, h); const r = rng(29); g.lineCap = 'round';
  for (const [cx, cy, d, a] of [[170, 190, 1, -0.16], [420, 214, -1, 0.22]]) {
    g.save(); g.translate(cx, cy); g.rotate(a); g.scale(d, 1); g.strokeStyle = g.fillStyle = 'rgba(214,228,240,.92)'; g.beginPath(); g.ellipse(0, 36, 45, 50, 0, 0, 7); g.fill();
    for (const [x, y, u, t, k] of [[-46, 44, -88, 0, 24], [-32, 0, -48, -84, 23], [-8, -10, -12, -112, 24], [17, -8, 25, -100, 23], [38, 6, 58, -62, 20]]) { g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(u, t); g.stroke(); }
    g.lineWidth = 3; g.strokeStyle = 'rgba(214,228,240,.5)'; for (let i = 0; i < 8; i++) { const x = -38 + i * 11; g.beginPath(); g.moveTo(x, 76); g.lineTo(x + r() * 4, 96 + r() * 70); g.stroke(); } g.restore();
  }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.2 + r() * 0.6) + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); }
});
// まぶしい 光（はしは かならず 0。ひろげても 四角く 見えない）
export const glare = () => make(256, 256, g => { g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const f = g.createRadialGradient(128, 128, 0, 128, 128, 127); for (const [a, c] of [[0, 255], [0.08, 235], [0.2, 130], [0.4, 52], [0.65, 16], [0.85, 4], [1, 0]]) f.addColorStop(a, 'rgb(' + c + ',' + c + ',' + c + ')'); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
// 2周目の 手形（1つ・ゆびを ひらいた 手）と、ゆびで かいた にこにこ
export const handBye = () => make(256, 320, (g, w, h) => {
  g.clearRect(0, 0, w, h); const r = rng(31); g.lineCap = 'round'; g.translate(124, 210); g.strokeStyle = g.fillStyle = 'rgba(226,236,244,.95)'; g.beginPath(); g.ellipse(0, 36, 50, 56, 0, 0, 7); g.fill();
  for (const [x, y, u, t, k] of [[-50, 50, -98, 2, 27], [-34, 0, -54, -98, 26], [-8, -10, -12, -130, 27], [20, -8, 32, -116, 26], [42, 8, 74, -70, 22]]) { g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(u, t); g.stroke(); }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 2400; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.15 + r() * 0.5) + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); }
});
export const nikoniko = () => make(128, 128, g => {
  g.clearRect(0, 0, 128, 128); g.lineCap = g.lineJoin = 'round'; g.lineWidth = 8; g.strokeStyle = 'rgba(226,236,244,.9)'; const line = (...a) => { g.beginPath(); g.arc(...a); g.stroke(); };
  line(64, 64, 50, -1.4, 4.7); line(46, 58, 9, 3.4, 6.1); line(82, 58, 9, 3.4, 6.1); line(64, 68, 24, 0.35, 2.8);
});
// とびらから さしこむ 光（右＝とびら）
export const beam = () => make(256, 64, (g, w, h) => { const f = g.createLinearGradient(0, 0, w, 0); f.addColorStop(0, '#000'); f.addColorStop(1, '#fff'); g.fillStyle = f; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.9 - i * 0.11) + ')'; g.fillRect(0, i, w, 1); g.fillRect(0, h - 1 - i, w, 1); } });
// 本だなの うらに いた 小さな 光
export const spirit = afraid => make(256, 256, g => {
  g.fillStyle = '#000'; g.fillRect(0, 0, 256, 256); const f = g.createRadialGradient(128, 128, 30, 128, 128, 124); f.addColorStop(0, 'rgba(255,214,130,.75)'); f.addColorStop(1, 'rgba(255,190,90,0)'); g.fillStyle = f; g.fillRect(0, 0, 256, 256);
  g.fillStyle = '#ffe9b4'; g.beginPath(); g.moveTo(128, 58); g.bezierCurveTo(150, 84, 184, 100, 180, 140); g.bezierCurveTo(176, 184, 80, 184, 76, 140); g.bezierCurveTo(72, 100, 106, 84, 128, 58); g.fill(); facing(g, 128, 128, 1.15, afraid);
});
// 朝の 外：まわりを かこむ 絵（左右 180度）
export const dawn = () => make(2048, 768, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h * 0.64), r = rng(41); f.addColorStop(0, '#6d8fc0'); f.addColorStop(0.5, '#c5b3c4'); f.addColorStop(0.8, '#f3bf93'); f.addColorStop(1, '#ffe0a3'); g.fillStyle = f; g.fillRect(0, 0, w, h);
  const cx = w * 0.5, cy = h * 0.55, s = g.createRadialGradient(cx, cy, 20, cx, cy, 420); s.addColorStop(0, 'rgba(255,246,214,1)'); s.addColorStop(0.16, 'rgba(255,236,180,.9)'); s.addColorStop(1, 'rgba(255,214,150,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,238,220,.4)'; for (let i = 0; i < 16; i++) { const x = r() * w, y = h * (0.08 + r() * 0.34); for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + k * 34, y + r() * 8, 46, 5 + r() * 5, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#8d7f95'; for (let x = 0; x < w; x += 44) { const k = 16 + r() * 46; g.fillRect(x, h * 0.6 - k, 45, k); if (r() < 0.4) { g.beginPath(); g.moveTo(x - 4, h * 0.6 - k); g.lineTo(x + 22, h * 0.6 - k - 20); g.lineTo(x + 49, h * 0.6 - k); g.fill(); } }
  g.fillStyle = '#5d6a58'; for (let x = 0; x < w; x += 26) { if (Math.abs(x - cx) < 120) continue; g.beginPath(); g.arc(x, h * 0.615, 18 + r() * 24, 0, 7); g.fill(); }
  g.fillStyle = '#b79c7c'; g.fillRect(0, h * 0.6, w, h); g.fillStyle = '#e2c79c'; g.beginPath(); g.moveTo(cx - 46, h * 0.6); g.lineTo(cx + 46, h * 0.6); g.lineTo(cx + 340, h); g.lineTo(cx - 340, h); g.fill();
  g.fillStyle = '#6f6670'; for (const d of [-1, 1]) { g.fillRect(cx + d * 128 - 17, h * 0.45, 34, h * 0.19); g.fillRect(cx + d * 128 - 22, h * 0.44, 44, 9); for (let i = 0; i < 9; i++) g.fillRect(cx + d * (166 + i * 26) - 3, h * 0.51, 6, h * 0.12); g.fillRect(cx + (d > 0 ? 146 : -146 - 236), h * 0.52, 236, 6); }
});

// 図書カード（図書室の カウンターの 紙）
export const card = () => make(256, 340, (g, w, h) => {
  g.fillStyle = '#d9cda6'; g.fillRect(4, 4, w - 8, h - 8); g.strokeStyle = '#a2473a'; g.lineWidth = 3; g.strokeRect(16, 16, w - 32, h - 32); g.strokeStyle = 'rgba(70,60,40,.5)'; g.lineWidth = 2;
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(24, 92 + i * 48); g.lineTo(w - 24, 92 + i * 48); g.stroke(); } g.fillStyle = '#2a251d'; const r = rng(9); for (let i = 0; i < 4; i++) for (let x = 40; x < 190; x += 15) g.fillRect(x, 68 + i * 48 + r() * 5, 10, 9);
});

// 窓の形の 月あかり（ふちは 何回か 重ねて ぼかす。iPhone は canvas の filter が 使えない）
export const moonPatch = () => make(128, 128, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.2)';
  for (let i = 0; i < 8; i++) { const k = i * 1.6; g.fillRect(6 + k, 4 + k, 54 - k * 2, h - 8 - k * 2); g.fillRect(68 + k, 4 + k, 54 - k * 2, h - 8 - k * 2); }
  const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, 'rgba(0,0,0,.75)'); f.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
});
export const sky = () => make(2048, 512, (g, w, h) => {
  const f = g.createLinearGradient(0, 0, 0, h);
  f.addColorStop(0, '#0a1230'); f.addColorStop(0.42, '#1c2c5a'); f.addColorStop(0.52, '#2c3f70'); f.addColorStop(1, '#0a0f1e');
  g.fillStyle = f; g.fillRect(0, 0, w, h);
  const r = rng(77);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(235,240,255,${0.25 + r() * 0.65})`; const s = r() < 0.12 ? 2.4 : 1.3; g.fillRect(r() * w, r() * h * 0.45, s, s); }
  // 遠くの 町と 木の かげ
  g.fillStyle = '#101a36'; for (let x = 0; x < w; x += 26) { const k = 10 + r() * 26; g.fillRect(x, h * 0.535 - k, 27, h); }
  g.fillStyle = 'rgba(255,214,130,.75)'; for (let i = 0; i < 36; i++) g.fillRect(r() * w, h * 0.51 + r() * 12, 2, 2);
  g.fillStyle = '#0a1122'; for (let x = 0; x < w; x += 20) { g.beginPath(); g.arc(x, h * 0.565, 13 + r() * 13, 0, 7); g.fill(); } g.fillRect(0, h * 0.565, w, h);
});
export const moon = () => make(256, 256, (g, w) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, w);
  const f = g.createRadialGradient(128, 128, 40, 128, 128, 126); f.addColorStop(0, 'rgba(150,175,235,.5)'); f.addColorStop(1, 'rgba(150,175,235,0)');
  g.fillStyle = f; g.fillRect(0, 0, w, w);
  g.fillStyle = '#f6efcf'; g.beginPath(); g.arc(128, 128, 46, 0, 7); g.fill();
  g.fillStyle = 'rgba(190,178,140,.45)'; for (const [x, y, s] of [[112, 116, 11], [142, 138, 14], [136, 106, 6], [116, 146, 7]]) { g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); }
});
// 絵の 中の 人だけ（目を あけた・とじた）。おじぎの 見せ場
export const cutout = no => { const open = make(312, 396, g => paint(g, no, true, false, true)); return [open, make(312, 396, g => { g.drawImage(open.image, 0, 0); shutEyes(g, no); })]; };
// 音ぷ 3しゅるい（♪・つながった 2つ・♩）。手で かいた ように 少し ふぞろい
export const notes = () => make(576, 192, g => {
  g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; const head = (x, y, s = 1) => { g.beginPath(); g.ellipse(x, y, 25 * s, 18 * s, -0.42, 0, 7); g.fill(); }, stem = (x, y, X, Y, w = 8) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); };
  head(78, 146); stem(100, 138, 104, 34); g.beginPath(); g.moveTo(104, 28); g.bezierCurveTo(108, 66, 154, 66, 140, 116); g.bezierCurveTo(140, 86, 118, 80, 103, 78); g.fill();
  head(240, 150, 0.9); head(328, 138, 0.9); stem(260, 142, 264, 48); stem(348, 130, 351, 32); g.beginPath(); g.moveTo(261, 44); g.lineTo(355, 27); g.lineTo(355, 52); g.lineTo(261, 69); g.fill();
  head(468, 146, 1.05); stem(491, 138, 494, 30, 9);
});
