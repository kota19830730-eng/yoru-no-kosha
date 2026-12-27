// 1階の かきもの：せの 高さの 表・はしらの しるし・かぎばこの メモなど。かべの 絵にも 手もとの 絵にも つかう。
import { T } from '../text/ja.js';
import { write, rng } from './ink.js';

// 名前を ぐちゃぐちゃに けした あと
function scribble(g, x, y, w, h, seed, color = '#2a2724', lw = 6) {
  const r = rng(seed); g.save(); g.strokeStyle = color; g.lineWidth = lw; g.lineJoin = g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
  for (let i = 0; i < 40; i++) g.lineTo(x + r() * w, y - h / 2 + r() * h);
  g.stroke(); g.restore();
}
function old(g, w, h, color, n, seed) { g.fillStyle = color; g.fillRect(0, 0, w, h); const r = rng(seed); g.fillStyle = 'rgba(110,84,44,.1)'; for (let i = 0; i < n; i++) g.fillRect(r() * w, r() * h, 4 + r() * 9, 3 + r() * 8); }

// kids＝［名前, せの 高さ］（mysteries/keybox.js）
export function record(g, w, h, kids) { // 1000×780
  old(g, w, h, '#c3b68e', 130, 8); g.strokeStyle = 'rgba(70,50,24,.6)'; g.lineWidth = 16; g.strokeRect(0, 0, w, h);
  g.strokeStyle = '#6d6248'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 5; i++) { g.moveTo(60, 150 + i * 104); g.lineTo(w - 60, 150 + i * 104); } g.moveTo(540, 150); g.lineTo(540, 670); g.stroke();
  g.fillStyle = '#25231f'; write(g, T.recordTitle, w / 2, 84, 82, { seed: 5, wild: 0.3 });
  kids.forEach(([name, cm], i) => {
    const y = 202 + i * 104; g.fillStyle = '#25231f';
    if (name) { write(g, name, 120, y, 70, { seed: 9 + i, wild: 0.35, align: 'left' }); write(g, String(cm), 740, y, 74, { seed: 19 + i, wild: 0.3 }); return; }
    scribble(g, 120, y, 270, 58, 5); g.fillStyle = 'rgba(60,58,60,.24)'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(640 + k * 32, y + Math.sin(k * 2) * 8, 38, 24, 0.2, 0, 7); g.fill(); }
  });
  g.fillStyle = '#8c3426'; write(g, T.recordFoot, w / 2, 726, 50, { seed: 33, wild: 0.55 });
}
export function pole(g, w, h, kids) { // 400×1200。めもりは 138〜113
  g.fillStyle = '#a9824f'; g.fillRect(0, 0, w, h); const r = rng(4), y = cm => 84 + (138 - cm) * 43;
  g.fillStyle = 'rgba(70,40,14,.13)'; for (let i = 0; i < 60; i++) g.fillRect(r() * w, r() * h, 2, 90 + r() * 260);
  g.fillStyle = '#2b1d10'; for (let c = 113; c <= 138; c++) g.fillRect(0, y(c) - 2, c % 5 ? 30 : 56, 4);
  kids.forEach(([name, cm], i) => {
    g.fillStyle = name ? '#241a10' : '#7a2418'; g.fillRect(60, y(cm) - 3, w - 84, name ? 5 : 8);
    write(g, String(cm), 118, y(cm) - 36, 60, { seed: 40 + i, wild: 0.35 });
    if (name) write(g, name, 190, y(cm) - 36, 56, { seed: 60 + i, wild: 0.4, align: 'left' }); else scribble(g, 214, y(cm) - 36, 140, 44, 5, '#4a2c16', 5);
  });
}
export function memo(g, w, h, hard, inner) { // 900×330
  old(g, w, h, '#d9cda6', 90, 12);
  if (inner) { T.boxMemoInner.forEach((s, i) => { g.fillStyle = i ? '#25231f' : '#8c3426'; write(g, s, w / 2, 70 + i * 96, i ? 52 : 62, { seed: 90 + i, wild: i ? 0.35 : 0.6 }); }); return; }
  if (hard) { g.fillStyle = '#25231f'; T.boxMemoHard.forEach((s, i) => write(g, s, 44, 66 + i * 98, 47, { seed: 70 + i, wild: 0.3, align: 'left' })); return; }
  g.fillStyle = '#25231f'; T.boxMemo.forEach((s, i) => write(g, s, w / 2, 66 + i * 98, i === 1 ? 84 : 66, { seed: 70 + i, wild: i === 1 ? 0.75 : 0.3, drip: i === 1 ? 0.4 : 0 }));
}
// 先生の へやの かし出しの 紙。かりた人は ぬりつぶされている（＝きみ）
export function kashi(g, w, h) { // 600×800
  old(g, w, h, '#b9ab7e', 110, 21); g.strokeStyle = 'rgba(70,50,24,.7)'; g.lineWidth = 14; g.strokeRect(0, 0, w, h); g.fillStyle = '#7d2a1d'; write(g, T.kashi[0], w / 2, 92, 92, { seed: 41, wild: 0.35 }); g.strokeStyle = '#6d6248'; g.lineWidth = 4; g.beginPath(); for (const y of [168, 300, 432, 612]) { g.moveTo(44, y); g.lineTo(w - 44, y); } g.stroke();
  g.fillStyle = '#25231f'; write(g, T.kashi[1], 60, 236, 66, { seed: 42, wild: 0.35, align: 'left' }); write(g, T.kashi[2], 60, 368, 72, { seed: 43, wild: 0.35, align: 'left' }); write(g, T.kashi[3], 60, 486, 50, { seed: 44, wild: 0.3, align: 'left' }); scribble(g, 210, 556, 320, 62, 11);
  g.fillStyle = '#7d2a1d'; write(g, T.kashi[4], w / 2, 704, 54, { seed: 45, wild: 0.6 });
}
// 目の けんさの 表。いちばん 下の だんだけ、「わ」では なくて 目
export function eyechart(g, w, h) { // 400×612
  g.fillStyle = '#c4bda0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,48,28,.7)'; g.lineWidth = 12; g.strokeRect(0, 0, w, h); g.strokeStyle = '#1d1d1f';
  [[1, 74, 78], [2, 54, 206], [3, 40, 310], [4, 28, 394], [5, 21, 462]].forEach(([n, s, y], row) => {
    for (let i = 0; i < n; i++) { const x = w / 2 + (i - (n - 1) / 2) * Math.min(150, 340 / n), a = (row * 3 + i * 5) % 4 * Math.PI / 2; g.lineWidth = s / 5; g.beginPath(); g.arc(x, y, s * 0.4, a + 0.26, a + Math.PI * 2 - 0.26); g.stroke(); }
  });
  for (let i = 0; i < 6; i++) {
    const x = 65 + i * 54, y = 546; g.lineWidth = 3; g.fillStyle = '#efeadb'; g.beginPath(); g.moveTo(x - 20, y); g.quadraticCurveTo(x, y - 20, x + 20, y); g.quadraticCurveTo(x, y + 18, x - 20, y); g.fill(); g.stroke();
    g.fillStyle = '#1d1d1f'; g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.fill();
  }
}
// くつばこ。shoes＝1足だけ のこっている（左から 4つめ・上から 2だんめ）
export function cubby(g, w, h, shoes) { // 1024×492
  g.fillStyle = '#7a5534'; g.fillRect(0, 0, w, h); const r = rng(3);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 11; x++) {
    const X = 10 + x * 92, Y = 10 + y * 120; g.fillStyle = '#17100a'; g.fillRect(X, Y, 80, 104); g.fillStyle = 'rgba(120,84,48,.35)'; g.fillRect(X, Y + 94, 80, 10);
    g.fillStyle = 'rgba(214,200,164,.75)'; g.fillRect(X + 22, Y + 106, 36, 9); if (r() < 0.12) { g.fillStyle = 'rgba(180,170,140,.12)'; g.fillRect(X, Y + 60, 80, 34); }
  }
  if (!shoes) return;
  const X = 10 + 3 * 92, Y = 130;
  for (const d of [8, 42]) { g.fillStyle = '#b3473a'; g.beginPath(); g.ellipse(X + d + 15, Y + 84, 15, 15, 0, 0, 7); g.fill(); g.fillStyle = '#d8d0ba'; g.fillRect(X + d, Y + 86, 30, 10); g.fillStyle = '#2a1512'; g.beginPath(); g.ellipse(X + d + 15, Y + 77, 9, 6, 0, 0, 7); g.fill(); }
  scribble(g, X + 24, Y + 110, 32, 10, 6, '#1a1614', 2);
}
export function plate(g, w, h) { // 512×256
  g.fillStyle = '#3d423f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#9da39c'; g.lineWidth = 5; g.strokeRect(9, 9, w - 18, h - 18);
  g.fillStyle = '#c9cec4'; T.plate.forEach((s, i) => write(g, s, w / 2, h / 2 + (i - 0.5) * 84, 54, { seed: 80 + i, wild: 0.25 }));
}
