// 模様は 画像ファイルを使わず、Canvas に かいて 作る。
import * as THREE from 'three';

import { write, chalk as chalked, rng } from './ink.js';
import { drawBoard } from './boards.js';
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

export const surfaces = {
  // 3m × 3m ぶん。下 1m が 緑の腰壁
  wall: () => make(512, 512, (g, w, h) => {
    g.fillStyle = '#d3cdb9'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 1500, 7, ['rgba(90,80,60,.07)', 'rgba(255,255,255,.08)'], 5);
    const y = h * 2 / 3;
    g.fillStyle = '#7f9a86'; g.fillRect(0, y, w, h - y);
    speckle(g, w, h, 500, 11, ['rgba(30,40,30,.06)'], 4);
    g.fillStyle = '#5b4632'; g.fillRect(0, y - 6, w, 9); g.fillRect(0, h - 18, w, 18);
  }, true),
  hall: () => make(512, 512, (g, w, h) => {
    const s = w / 4, r = rng(5);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const k = r() * 12 - 6 + ((i + j) % 2 ? 7 : 0);
      g.fillStyle = `rgb(${116 + k},${122 + k},${116 + k})`; g.fillRect(i * s, j * s, s, s);
      g.strokeStyle = 'rgba(30,34,34,.5)'; g.strokeRect(i * s, j * s, s, s);
    }
    speckle(g, w, h, 900, 3, ['rgba(255,255,255,.06)', 'rgba(0,0,0,.08)'], 3);
  }, true),
  room: () => make(512, 512, (g, w, h) => {
    const n = 8, r = rng(9);
    for (let i = 0; i < n; i++) {
      const y = i * h / n, off = r() * w;
      for (let k = 0; k < 2; k++) {
        const v = r() * 26 - 13;
        g.fillStyle = `rgb(${142 + v},${101 + v},${64 + v * 0.8})`;
        g.fillRect(off + k * w / 2, y, w / 2, h / n); g.fillRect(off + k * w / 2 - w, y, w / 2, h / n);
        g.fillStyle = 'rgba(40,22,10,.65)'; g.fillRect((off + k * w / 2) % w, y, 2, h / n);
      }
      g.fillStyle = 'rgba(40,22,10,.65)'; g.fillRect(0, y, w, 2);
      for (let k = 0; k < 9; k++) { g.fillStyle = 'rgba(60,34,16,.13)'; g.fillRect(r() * w, y + r() * h / n, 60 + r() * 120, 1.5); }
    }
  }, true),
  ceil: () => make(256, 256, (g, w, h) => {
    g.fillStyle = '#b9b7ad'; g.fillRect(0, 0, w, h);
    speckle(g, w, h, 420, 21, ['rgba(60,60,55,.4)'], 2);
    g.strokeStyle = 'rgba(50,50,46,.6)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
  }, true)
};

export const decals = {
  record: () => make(1000, 780, P1.record), pole: () => make(400, 1200, P1.pole), eyechart: () => make(400, 612, P1.eyechart), plate: () => make(512, 256, P1.plate), cubby: d => make(1024, 492, (g, w, h) => P1.cubby(g, w, h, d.shoes)),
  board: d => make(1408, 384, g => drawBoard(g, d)),
  clock: d => make(256, 256, g => {
    g.fillStyle = '#4a4f57'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill();
    g.fillStyle = '#ece8d8'; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.fill();
    g.fillStyle = '#23262b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 28px ${FONT}`;
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(i, 128 + Math.sin(a) * 88, 130 - Math.cos(a) * 88); }
    const hand = (a, len, lw) => { g.strokeStyle = '#23262b'; g.lineCap = 'round'; g.lineWidth = lw; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); g.stroke(); };
    if (!d.blank) hand((4 + 44 / 60) * Math.PI / 6, 48, 9); if (!d.blank) hand(44 * Math.PI / 30, 74, 6); // 4時44分で 止まっている
  }),
  sign: d => make(320, 128, (g, w, h) => { g.fillStyle = '#ddd5bd'; g.fillRect(0, 0, w, h); speckle(g, w, h, 120, 19, ['rgba(90,70,40,.14)'], 6); g.strokeStyle = 'rgba(60,45,25,.35)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); g.fillStyle = '#22242a'; write(g, d.text, w / 2, h / 2, Math.min(84, 290 / [...d.text].length), { seed: 2, wild: 0.12 }); }),
  // 子どもが 絵のぐで かいた はり紙。顔が すこし ゆがんでいる
  poster: d => make(384, 512, (g, w, h) => {
    const r = rng(d.w * 1000 + d.text[0].length * 77), ink = '#25262b';
    g.fillStyle = '#c2b48c'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,50,24,.55)'; g.lineWidth = 9; g.strokeRect(0, 0, w, h); speckle(g, w, h, 260, 23, ['rgba(110,84,44,.13)', 'rgba(255,255,255,.1)'], 7);
    g.lineCap = 'round'; g.globalAlpha = 0.5; g.strokeStyle = d.color; g.lineWidth = 17; for (let i = 0; i < 26; i++) { const y = 196 + i * 11.5; g.beginPath(); g.moveTo(34 + r() * 26, y + r() * 12); g.lineTo(w - 34 - r() * 26, y - 14 + r() * 16); g.stroke(); } g.globalAlpha = 1;
    const cx = w / 2 + 6, cy = 338; g.fillStyle = '#ece3cb'; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, k = 104 + r() * 13; g.lineTo(cx + Math.cos(a) * k * 1.06, cy + Math.sin(a) * k); } g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
    g.fillStyle = ink; for (const [x, y, s] of [[-40, -22, 15], [38, -30, 21]]) { g.beginPath(); g.ellipse(cx + x, cy + y, s, s * 1.2, 0.2, 0, 7); g.fill(); g.fillStyle = '#ece3cb'; g.beginPath(); g.arc(cx + x + 2, cy + y - 2, 4, 0, 7); g.fill(); g.fillStyle = ink; }
    g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 62, cy + 18); g.bezierCurveTo(cx - 34, cy + 74, cx + 36, cy + 72, cx + 70, cy + 6); g.stroke(); g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = cx - 48 + i * 13; g.beginPath(); g.moveTo(x, cy + 34 + Math.sin(i / 8 * 3.14) * 14); g.lineTo(x + r() * 4 - 2, cy + 48 + Math.sin(i / 8 * 3.14) * 16); g.stroke(); }
    g.fillStyle = ink; d.text.forEach((s, i) => write(g, s, w / 2, 58 + i * 82, 78, { seed: 11 + i, wild: 0.6, drip: 0.5 }));
    g.fillStyle = 'rgba(200,190,160,.55)'; g.fillRect(-10, 4, 70, 26); g.fillRect(w - 58, 6, 70, 26);
  }),
  // 習字
  paper: d => make(256, 384, (g, w, h) => {
    g.fillStyle = '#d8ceb2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,60,34,.5)'; g.lineWidth = 5; g.strokeRect(0, 0, w, h); speckle(g, w, h, 90, 29, ['rgba(120,96,60,.12)'], 5); g.fillStyle = '#161618';
    const n = [...d.text].length; write(g, d.text, w / 2, h / 2, n > 2 ? 104 : 158, { seed: d.text.charCodeAt(0) % 97 + 3, wild: 0.45, drip: 0.25, up: true, brush: true });
  }),
  // ピアノの がくふ（左 半分）
  score: () => make(384, 280, (g, w, h) => {
    g.fillStyle = '#ece4cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#4b4438'; g.fillStyle = '#2a251d'; g.lineWidth = 2;
    for (let s = 0; s < 3; s++) { const y = 40 + s * 78; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(24, y + i * 9); g.lineTo(w - 24, y + i * 9); g.stroke(); } [3, 1, 2, 3, 6].forEach((k, i) => { const x = 70 + i * 58, v = y + k * 4.5 + 4; g.beginPath(); g.ellipse(x, v, 8, 5.5, -0.3, 0, 7); g.fill(); g.fillRect(x + 6, v - 30, 2.5, 30); }); }
  }),
  // 音楽室の えの 中の人（どれも そらごとの 顔）
  portrait: d => make(312, 396, (g, w, h) => {
    g.fillStyle = '#6b4a22'; g.fillRect(0, 0, w, h); g.fillStyle = '#b58a45'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#2c2a26'; g.fillRect(26, 26, w - 52, h - 52);
    const hair = ['#d8d3c4', '#5a3c26', '#8d8a86', '#2b2320', '#191517'][d.no], coat = ['#53313a', '#2f4258', '#3d4a35', '#5b4a2a', '#2a1a24'][d.no], cx = w / 2;
    g.save(); g.beginPath(); g.rect(26, 26, w - 52, h - 52); g.clip();
    g.fillStyle = coat; g.beginPath(); g.ellipse(cx, 400, 130, 120, 0, 0, 7); g.fill(); g.fillStyle = '#e6e0d0'; g.beginPath(); g.moveTo(cx - 34, 278); g.lineTo(cx + 34, 278); g.lineTo(cx, 350); g.fill();
    g.fillStyle = hair;
    if (d.no === 0) for (const x of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(cx + x * 66, 150 + k * 32, 24, 0, 7); g.fill(); }
    if (d.no === 1) for (let k = 0; k < 16; k++) { const a = Math.PI + k / 15 * Math.PI; g.beginPath(); g.arc(cx + Math.cos(a) * 66, 168 + Math.sin(a) * 74, 22 + (k * 7 % 5) * 3, 0, 7); g.fill(); }
    if (d.no === 4) { g.beginPath(); g.moveTo(cx, 74); g.bezierCurveTo(cx - 120, 70, cx - 96, 260, cx - 104, 400); g.lineTo(cx + 104, 400); g.bezierCurveTo(cx + 96, 260, cx + 120, 70, cx, 74); g.fill(); }
    g.beginPath(); g.ellipse(cx, 134, 74, 62, 0, 0, 7); g.fill();
    g.fillStyle = d.no === 4 ? '#cfc3ae' : '#d9b892'; g.beginPath(); g.ellipse(cx, 192, 56, 74, 0, 0, 7); g.fill();
    if (d.no === 2) { g.fillStyle = hair; g.beginPath(); g.ellipse(cx, 246, 46, 34, 0, 0, 7); g.fill(); }
    if (d.no === 3) { g.fillStyle = '#8f3029'; g.beginPath(); g.ellipse(cx + 8, 116, 84, 32, -0.12, 0, 7); g.fill(); g.fillRect(cx + 10, 74, 7, 18); }
    if (d.no === 4) { g.fillStyle = '#191517'; g.beginPath(); g.moveTo(cx - 58, 160); g.quadraticCurveTo(cx - 20, 142, cx, 118); g.quadraticCurveTo(cx + 20, 142, cx + 58, 160); g.lineTo(cx + 40, 104); g.lineTo(cx - 40, 104); g.fill(); }
    for (const x of [-22, 22]) { g.fillStyle = '#f2ecdc'; g.beginPath(); g.ellipse(cx + x, 184, 13, 9, 0, 0, 7); g.fill(); if (!d.blank) { g.fillStyle = '#1d1a18'; g.beginPath(); g.arc(cx + x - 5, 185, 6.5, 0, 7); g.fill(); } g.fillStyle = hair; g.fillRect(cx + x - 15, 164, 30, 5); }
    g.strokeStyle = '#8a5a48'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - 2, 194); g.lineTo(cx - 8, 214); g.lineTo(cx + 3, 216); g.stroke(); g.beginPath(); g.moveTo(cx - 16, 240); g.lineTo(cx + 16, 240); g.stroke();
    // 古い 絵のぐの ひび と くすみ
    const r = rng(d.no * 91 + 17); g.lineWidth = 0.9; for (let i = 0; i < 70; i++) { let x = r() * w, y = r() * h; g.strokeStyle = `rgba(20,12,6,${0.15 + r() * 0.25})`; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) g.lineTo(x += (r() - 0.5) * 34, y += (r() - 0.3) * 26); g.stroke(); }
    const s = g.createRadialGradient(cx, 190, 50, cx, 200, 220); s.addColorStop(0, 'rgba(30,18,6,0)'); s.addColorStop(1, 'rgba(24,14,4,.72)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.restore();
  }),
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

// 人体もけいの 顔。asleep＝パーツが そろって 安心した 顔
// おきている 顔：左は つるんとした 皮ふ、右は すじの 見える 半分。目は まぶたが なく、歯が のぞく（けがや 血は かかない）
function awake(g) {
  g.strokeStyle = 'rgba(96,40,34,.55)'; g.lineWidth = 4; // 右がわの すじ
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(140 + i * 5, 34 + i * 7); g.quadraticCurveTo(196 + i * 6, 40 + i * 5, 238, 78 + i * 6); g.stroke(); } for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(246, 128 + i * 9); g.quadraticCurveTo(214 - i * 2, 160 + i * 6, 176 - i * 3, 178 + i * 7); g.stroke(); }
  g.strokeStyle = 'rgba(40,30,26,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 172); g.moveTo(128, 226); g.lineTo(128, 256); g.stroke(); // はりあわせの 線
  for (const [x, y, r, p, dx] of [[76, 108, 28, 6, 3], [180, 106, 37, 5, -4]]) {
    const f = g.createRadialGradient(x, y, r * 0.6, x, y, r * 1.55); f.addColorStop(0, 'rgba(20,14,14,.95)'); f.addColorStop(0.62, 'rgba(26,18,16,.75)'); f.addColorStop(1, 'rgba(30,20,18,0)'); g.fillStyle = f; g.beginPath(); g.arc(x, y, r * 1.55, 0, 7); g.fill();
    g.fillStyle = '#ddd8c6'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = 'rgba(90,84,70,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(x + dx, y, p * 2.5, 0, 7); g.stroke(); g.fillStyle = '#0c0a0a'; g.beginPath(); g.arc(x + dx, y, p, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.arc(x - r * 0.4, y - r * 0.42, 3.4, 0, 7); g.fill();
  }
  g.fillStyle = '#1b1212'; g.beginPath(); g.moveTo(118, 150); g.lineTo(128, 128); g.lineTo(138, 152); g.lineTo(129, 147); g.fill(); // はなの あな
  // 口：左は とじた 線、右は 歯が ならぶ
  g.strokeStyle = '#1b1212'; g.lineWidth = 6; g.beginPath(); g.moveTo(74, 206); g.quadraticCurveTo(100, 200, 128, 200); g.stroke(); g.fillStyle = '#1b1212'; g.beginPath(); g.moveTo(122, 188); g.quadraticCurveTo(170, 182, 214, 164); g.quadraticCurveTo(208, 208, 122, 216); g.fill();
  for (let i = 0; i < 7; i++) { const x = 128 + i * 11.4, y = 191 - i * 2.7; g.fillStyle = '#d9d0b6'; g.fillRect(x, y, 9.4, 9.6 - i * 0.5); g.fillRect(x, y + 11.6 - i * 0.4, 9.4, 9 - i * 0.9); }
}
export const face = asleep => make(256, 256, g => {
  g.clearRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = '#2a2320'; g.lineWidth = 8; g.lineCap = 'round';
  if (!asleep) return awake(g);
  for (const x of [80, 176]) {
    if (asleep) { g.beginPath(); g.arc(x, 104, 22, 0.25, Math.PI - 0.25); g.stroke(); continue; }
    g.fillStyle = '#f7f1e2'; g.beginPath(); g.arc(x, 112, 32, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a2320'; g.beginPath(); g.arc(x, 112, 11, 0, 7); g.fill();
  }
  g.beginPath(); if (asleep) g.arc(128, 166, 26, 0.3, Math.PI - 0.3); else { g.moveTo(98, 196); g.lineTo(158, 196); for (const x of [113, 128, 143]) { g.moveTo(x, 189); g.lineTo(x, 203); } } g.stroke();
});
// シャッターの おふだ
export const seal = text => make(160, 400, (g, w, h) => {
  g.fillStyle = '#e4dabb'; g.fillRect(0, 0, w, h); speckle(g, w, h, 160, 61, ['rgba(90,70,30,.12)'], 5);
  g.strokeStyle = '#a2372a'; g.lineWidth = 6; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#a2372a'; g.beginPath(); g.arc(w / 2, 66, 30, 0, 7); g.fill();
  g.fillStyle = '#1c1a18'; write(g, text, w / 2, 240, 132, { seed: 6, wild: 0.5, drip: 0.5, up: true, brush: true });
});
// かいだんの チョークの 数字（1〜12 を 4×3 に）
export const chalk = () => make(512, 384, g => {
  g.clearRect(0, 0, 512, 384);
  g.save(); for (let i = 0; i < 12; i++) g.rect((i % 4) * 128 + 6, ((i / 4) | 0) * 128 + 2, 116, 122); g.clip(); chalked(g, 512, 384, c => { for (let i = 0; i < 12; i++) write(c, String(i + 1), (i % 4) * 128 + 64, ((i / 4) | 0) * 128 + 64, 96, { seed: i + 3, wild: 0.5 }); }, { alpha: 1 }); g.restore();
});
// ピアノの 前の 女の子の かげ（うしろすがた・やさしい 光）
export const ghost = (front, afraid) => make(256, 384, (g, w, h) => {
  g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 14; i++) { const k = (14 - i) * 2.4; g.fillStyle = `rgba(150,190,240,${0.035 + i * 0.004})`; g.beginPath(); g.ellipse(128, 104, 42 + k, 48 + k, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(128, 120 - k); g.bezierCurveTo(70 - k, 150, 60 - k, 240, 44 - k, 350 + k * 0.6); g.lineTo(212 + k, 350 + k * 0.6); g.bezierCurveTo(196 + k, 240, 186 + k, 150, 128, 120 - k); g.fill(); }
  g.fillStyle = 'rgba(190,215,250,.35)'; for (const x of [84, 172]) { g.beginPath(); g.ellipse(x, 140, 12, 34, x < 128 ? 0.25 : -0.25, 0, 7); g.fill(); }
  const f = g.createLinearGradient(0, 210, 0, 372); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); g.fillStyle = f; g.fillRect(0, 210, w, h);
  if (front) facing(g, 128, 108, 1, afraid);
});
// 光の おばけの 顔（光の 中の 暗い ところ）
function facing(g, x, y, k, afraid) {
  if (afraid) { g.fillStyle = '#04070f'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * 20 * k, y, 6 * k, 9 * k, 0, 0, 7); g.fill(); } g.beginPath(); g.ellipse(x, y + 25 * k, 7 * k, 10 * k, 0, 0, 7); g.fill(); return; }
  g.strokeStyle = '#04070f'; g.lineCap = 'round'; g.lineWidth = 6 * k; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 19 * k, y + 4 * k, 9 * k, Math.PI + 0.3, -0.3); g.stroke(); } g.lineWidth = 5 * k; g.beginPath(); g.arc(x, y + 14 * k, 11 * k, 0.3, Math.PI - 0.3); g.stroke();
}
// ろうかの おくに 立つ 女の子（長い かみ・白い ふく。顔は かかない）
export const girl = up => make(256, 512, (g, w, h) => { // up＝手を ふる（1・2 で うでの むきが かわる）
  g.clearRect(0, 0, w, h); g.fillStyle = '#c9d2dc'; g.beginPath(); g.moveTo(104, 150); g.bezierCurveTo(70, 160, 66, 220, 74, 262); g.lineTo(52, 412); g.lineTo(204, 412); g.lineTo(182, 262); g.bezierCurveTo(190, 220, 186, 160, 152, 150); g.fill();
  g.strokeStyle = '#b3bfcd'; g.lineCap = 'round'; g.lineWidth = 17; for (const x of [-1, 1]) { g.beginPath(); g.moveTo(128 + x * 50, 182); if (up && x > 0) { g.lineTo(208, 150); g.lineTo(up === 1 ? 196 : 238, 62); } else g.lineTo(128 + x * 60, 292); g.stroke(); g.beginPath(); g.moveTo(128 + x * 20, 412); g.lineTo(128 + x * 19, 486); g.stroke(); }
  g.fillStyle = '#d5dbe2'; g.beginPath(); g.ellipse(128, 96, 34, 43, 0, 0, 7); g.fill(); if (up) { g.strokeStyle = '#2a2f3c'; g.lineWidth = 5; g.beginPath(); g.arc(128, 104, 15, 0.3, Math.PI - 0.3); g.stroke(); }
  g.fillStyle = '#0a0d15'; g.beginPath(); g.moveTo(128, 34); g.bezierCurveTo(54, 32, 74, 130, 62, 250); g.lineTo(100, 242); g.bezierCurveTo(96, 160, 90, 110, 128, 78); g.bezierCurveTo(166, 110, 160, 160, 156, 242); g.lineTo(194, 250); g.bezierCurveTo(182, 130, 202, 32, 128, 34); g.fill();
  g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 390, 0, 500); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = f; g.fillRect(0, 390, w, 122);
});
// 見まわりの かげ：せの 高い ぼろぼろの ローブ。うでが 長すぎる。顔は 見えず、小さな 目だけ
export const watcher = () => make(320, 640, (g, w, h) => {
  g.clearRect(0, 0, w, h); const r = rng(51), hem = [...Array(17)].map((_, i) => [258 - i * 12.2, 560 + (i % 2) * 46 + r() * 30]);
  const body = c => {
    g.fillStyle = c; g.beginPath(); g.moveTo(166, 22); g.bezierCurveTo(116, 24, 108, 74, 112, 128); g.bezierCurveTo(80, 150, 76, 200, 80, 300); g.lineTo(60, 560); for (const q of [...hem].reverse()) g.lineTo(...q); g.lineTo(262, 560); g.lineTo(240, 300); g.bezierCurveTo(244, 200, 240, 150, 208, 128); g.bezierCurveTo(212, 76, 214, 24, 166, 22); g.fill();
    g.strokeStyle = c; g.lineCap = g.lineJoin = 'round'; for (const [p, q, e] of [[[92, 172], [52, 300], [48, 428]], [[228, 172], [272, 310], [262, 476]]]) { g.lineWidth = 30; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); g.lineWidth = 17; g.beginPath(); g.moveTo(...q); g.lineTo(...e); g.stroke(); g.lineWidth = 6; for (const d of [-11, -4, 4, 11]) { g.beginPath(); g.moveTo(...e); g.lineTo(e[0] + d * 1.3, e[1] + 44 - Math.abs(d)); g.stroke(); } }
  };
  g.save(); g.translate(-4, -2); body('#33415e'); g.restore(); g.save(); g.translate(3, 1); body('#4a3a2a'); g.restore(); body('#04060b');
  g.strokeStyle = 'rgba(62,78,110,.4)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { const x = 98 + i * 15; g.beginPath(); g.moveTo(130 + i * 7, 190 + r() * 60); g.quadraticCurveTo(x + 6, 380, x - 6 + r() * 12, 540 + r() * 30); g.stroke(); }
  for (const [x, y] of [[147, 88], [177, 84]]) { const f = g.createRadialGradient(x, y, 1, x, y, 10); f.addColorStop(0, 'rgba(240,232,200,1)'); f.addColorStop(0.3, 'rgba(226,206,150,.75)'); f.addColorStop(1, 'rgba(200,170,110,0)'); g.fillStyle = f; g.fillRect(x - 10, y - 10, 20, 20); }
  g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, 440, 0, 640); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.95)'); g.fillStyle = f; g.fillRect(0, 440, w, 200);
});
// ハンカチ（すみに 音ぷの ししゅう）
export const hanky = () => make(192, 192, (g, w, h) => { g.fillStyle = '#d9b9bd'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2e6dd'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.strokeStyle = 'rgba(120,70,80,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 0); g.lineTo(100, h); g.moveTo(0, 92); g.lineTo(w, 98); g.stroke(); g.fillStyle = g.strokeStyle = '#6d3a4a'; g.lineWidth = 6; g.beginPath(); g.ellipse(134, 154, 13, 9, -0.3, 0, 7); g.fill(); g.beginPath(); g.moveTo(145, 150); g.lineTo(145, 112); g.lineTo(161, 122); g.stroke(); });
// まどの 白い 手形（子どもの 両手・ゆびが ながれている）
export const hands = () => make(592, 400, (g, w, h) => {
  g.clearRect(0, 0, w, h); const r = rng(29); g.lineCap = 'round';
  for (const [cx, cy, d, a] of [[170, 190, 1, -0.16], [420, 214, -1, 0.22]]) {
    g.save(); g.translate(cx, cy); g.rotate(a); g.scale(d, 1); g.strokeStyle = g.fillStyle = 'rgba(214,228,240,.92)'; g.beginPath(); g.ellipse(0, 36, 45, 50, 0, 0, 7); g.fill();
    for (const [x, y, u, t, k] of [[-46, 44, -88, 0, 24], [-32, 0, -48, -84, 23], [-8, -10, -12, -112, 24], [17, -8, 25, -100, 23], [38, 6, 58, -62, 20]]) { g.lineWidth = k; g.beginPath(); g.moveTo(x, y); g.lineTo(u, t); g.stroke(); }
    g.lineWidth = 3; g.strokeStyle = 'rgba(214,228,240,.5)'; for (let i = 0; i < 8; i++) { const x = -38 + i * 11; g.beginPath(); g.moveTo(x, 76); g.lineTo(x + r() * 4, 96 + r() * 70); g.stroke(); } g.restore();
  }
  g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 5200; i++) { g.fillStyle = 'rgba(0,0,0,' + (0.2 + r() * 0.6) + ')'; g.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 4); }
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
