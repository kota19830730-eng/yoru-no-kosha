// 赤い くつの 名前。ぬりつぶした 線が うすく なって、下の 字が 見えてくる。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { write, rng } from '../world/ink.js';

const W = 900, H = 520, SECONDS = 3.4;
export function nametag(el, api, close) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.className = 'cardart tagart'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.tagName);
  const g = c.getContext('2d'), head = make('p', 'say', T.tagTitle), back = make('button', 'slip', T.shut); let time = 0, drawn = -1;
  back.style.visibility = 'hidden'; back.addEventListener('click', close); el.append(head, c, back);
  function draw(k) {
    // 赤い ぬの と、ぬいつけた 白い 名ふだ
    g.fillStyle = '#8e2f26'; g.fillRect(0, 0, W, H); let r = rng(12);
    for (let i = 0; i < 1500; i++) { g.fillStyle = r() < 0.5 ? 'rgba(40,8,6,.16)' : 'rgba(255,170,150,.08)'; g.fillRect(r() * W, r() * H, 3, 10 + r() * 16); }
    g.fillStyle = 'rgba(30,6,4,.4)'; g.fillRect(118, 112, 684, 316); g.fillStyle = '#d9cfb4'; g.fillRect(106, 98, 684, 316);
    for (let i = 0; i < 240; i++) { g.fillStyle = 'rgba(110,84,44,.1)'; g.fillRect(106 + r() * 676, 98 + r() * 306, 4 + r() * 10, 3 + r() * 6); }
    g.strokeStyle = '#efe7d0'; g.lineWidth = 5; g.setLineDash([22, 13]); g.strokeRect(122, 114, 652, 284); g.setLineDash([]);
    g.fillStyle = `rgba(28,26,30,${0.12 + 0.85 * k})`; write(g, T.tagName, 448, 256, 232, { seed: 11, wild: 0.45 });
    // ぬりつぶした 線は、かいた じゅんの ぎゃくに きえていく
    r = rng(5); g.strokeStyle = '#1a1719'; g.lineWidth = 15; g.lineCap = g.lineJoin = 'round'; const n = 96, left = n * (1 - k); g.beginPath(); g.moveTo(180, 250);
    for (let i = 0; i < n; i++) { const x = 170 + r() * 560, y = 146 + r() * 222; if (i < left) g.lineTo(x, y); } g.globalAlpha = Math.min(1, 1.25 - k); if (left > 1) g.stroke(); g.globalAlpha = 1;
  }
  draw(0);
  return {
    update(dt) {
      time += dt; const k = Math.max(0, Math.min(1, (time - 0.9) / SECONDS)); if (k !== drawn) { drawn = k; draw(k); }
      if (k === 1) { setText(head, T.tagName + '…'); back.style.visibility = ''; }
    },
    key(code) { if (drawn === 1 && ['KeyE', 'Enter', 'Space'].includes(code)) close(); }
  };
}

// かがみ：くもりを ふくと、うしろの まどと 自分の かげ。すこしの あいだだけ、もう 1人 いる
export function mirror(el, api, close, sound) {
  const w = 1000, h = 560, sheet = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const [c, g] = sheet(), [room, a] = sheet(), [fog, f] = sheet(), head = make('p', 'say', T.mirrorTitle), back = make('button', 'slip', T.shut);
  c.className = 'mirrorart'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.mirrorAlt); back.style.visibility = 'hidden'; back.addEventListener('click', close); el.append(head, c, back);
  // うしろの けしき：かべ・まど・月あかり
  a.fillStyle = '#18222e'; a.fillRect(0, 0, w, h); a.fillStyle = '#1a332e'; a.fillRect(0, 370, w, 190);
  for (const x of [40, 370, 700]) { a.fillStyle = '#26375e'; a.fillRect(x, 70, 262, 270); a.fillStyle = '#131d38'; for (let i = 0; i < 9; i++) a.fillRect(x + i * 29, 290 - (i * 37 % 40), 30, 50 + (i * 37 % 40)); a.strokeStyle = '#4d5866'; a.lineWidth = 12; a.strokeRect(x, 70, 262, 270); a.fillStyle = '#4d5866'; a.fillRect(x + 126, 70, 10, 270); }
  f.fillStyle = '#8f9da6'; f.fillRect(0, 0, w, h); const r = rng(8); for (let i = 0; i < 900; i++) { f.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.08)' : 'rgba(50,66,80,.09)'; f.beginPath(); f.arc(r() * w, r() * h, 2 + r() * 26, 0, 7); f.fill(); }
  const PATH = [[180, 180], [800, 150], [240, 280], [810, 270], [210, 390], [790, 400]], point = k => { const s = Math.min(PATH.length - 1.001, k * (PATH.length - 1)), i = s | 0, q = s - i; return PATH[i].map((n, j) => n + (PATH[i + 1][j] - n) * q); };
  // かたから 上の 人かげ
  const person = (x, y, s, color, hair) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, 74 * s, 88 * s, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 150 * s, h); g.bezierCurveTo(x - 150 * s, y + 130 * s, x - 70 * s, y + 104 * s, x, y + 96 * s); g.bezierCurveTo(x + 70 * s, y + 104 * s, x + 150 * s, y + 130 * s, x + 150 * s, h); g.fill(); if (!hair) return; g.fillStyle = hair; g.beginPath(); g.moveTo(x, y - 104 * s); g.bezierCurveTo(x - 130 * s, y - 100 * s, x - 92 * s, y + 90 * s, x - 104 * s, y + 230 * s); g.lineTo(x - 44 * s, y + 220 * s); g.bezierCurveTo(x - 62 * s, y + 60 * s, x - 56 * s, y - 30 * s, x, y - 46 * s); g.bezierCurveTo(x + 56 * s, y - 30 * s, x + 62 * s, y + 60 * s, x + 44 * s, y + 220 * s); g.lineTo(x + 104 * s, y + 230 * s); g.bezierCurveTo(x + 92 * s, y + 90 * s, x + 130 * s, y - 100 * s, x, y - 104 * s); g.fill(); };
  let time = 0, wiped = 0, rang = false, wrote = 0;
  function draw(ghost) {
    g.globalAlpha = 1; g.drawImage(room, 0, 0); if (ghost > 0) { g.globalAlpha = ghost; person(716, 226, 0.86, '#aebccb', '#0b0f18'); g.globalAlpha = 1; } person(470, 330, 1.12, '#070b12'); g.globalAlpha = 0.95; g.drawImage(fog, 0, 0); g.globalAlpha = 1;
  }
  draw(0);
  return {
    update(dt) {
      time += dt; const k = Math.max(0, Math.min(1, (time - 0.7) / 1.7));
      if (k > wiped) { f.globalCompositeOperation = 'destination-out'; f.lineCap = 'round'; for (const [lw, al] of [[150, 0.3], [112, 1]]) { f.lineWidth = lw; f.strokeStyle = `rgba(0,0,0,${al})`; f.beginPath(); f.moveTo(...point(wiped)); for (let i = 1; i <= 6; i++) f.lineTo(...point(wiped + (k - wiped) * i / 6)); f.stroke(); } wiped = k; }
      if (time > 3.3 && !rang) { rang = true; sound('whoosh'); }
      // きえた あと、すみに ゆびで 書いた 字が うかぶ
      if (time > 4.9 && wrote < 14) { wrote++; f.globalCompositeOperation = 'destination-out'; f.fillStyle = 'rgba(0,0,0,.16)'; write(f, T.mirrorWord, 800, 500, 62, { seed: 5, wild: 0.5, drip: 0.5 }); }
      draw(Math.min(1, Math.max(0, (time - 3.3) / 0.14)) * Math.min(1, Math.max(0, (4.5 - time) / 0.3))); if (time > 6) back.style.visibility = '';
    },
    key(code) { if (time > 6 && ['KeyE', 'Enter', 'Space'].includes(code)) close(); }
  };
}
