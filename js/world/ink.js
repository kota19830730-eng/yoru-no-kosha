// 校舎の 中の 手書き文字。1字ずつ ゆがめ、線の先を 下へ のばし、チョークは かすれさせる。
import { GLYPHS, BRUSH } from './glyphs.js';

export const rng = seed => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const parsed = {};
const parse = (c, brush) => parsed[c + (brush ? 'b' : '')] ||= [...((brush && BRUSH[c]) || GLYPHS[c]).matchAll(/([MLQCZ])([^MLQCZ]*)/g)].map(m => [m[1], m[2] ? m[2].trim().split(' ').map(Number) : []]);

// 1字の 形を なぞる。wild＝ばらつき 0〜1、drip＝たれる 長さ 0〜1
function glyph(g, c, x, y, size, r, wild, drip, brush) {
  const k = size / 500, a = (r() - 0.5) * 0.24 * wild, s = k * (1 + (r() - 0.5) * 0.3 * wild), dy = (r() - 0.5) * size * 0.16 * wild, p1 = r() * 9, p2 = r() * 9;
  const pull = Array.from({ length: 7 }, () => r() ** 2), sin = Math.sin(a), cos = Math.cos(a);
  const P = (u, v) => {
    const low = Math.max(0, (v + 170) / 230), i = Math.max(0, Math.min(6, (u / 500 * 7) | 0));
    const X = (u - 250 + Math.sin(v / 46 + p1) * 7 * wild) * s, Y = (v + 200 + Math.sin(u / 52 + p2) * 7 * wild) * s + Math.pow(low, 2.2) * pull[i] * drip * size * 0.5;
    return [x + size / 2 + X * cos - Y * sin, y + dy + X * sin + Y * cos];
  };
  if (!GLYPHS[c]) { g.font = `700 ${size * 0.9}px serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, x + size / 2, y); return; } // 一覧に ない字（smoke が 見つける）
  g.beginPath();
  for (const [m, n] of parse(c, brush)) {
    const q = []; for (let i = 0; i < n.length; i += 2) q.push(...P(n[i], n[i + 1]));
    if (m === 'M') g.moveTo(...q); else if (m === 'L') g.lineTo(...q); else if (m === 'Q') g.quadraticCurveTo(...q); else if (m === 'C') g.bezierCurveTo(...q); else g.closePath();
  }
  g.fill(); if (!brush) { g.lineWidth = size * 0.022; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle; g.stroke(); }
}
const SMALL = /[ぁぃぅぇぉっゃゅょァィゥェォッャュョ・、。]/, widthOf = c => c === ' ' ? 0.36 : /[0-9]/.test(c) ? 0.62 : SMALL.test(c) ? 0.74 : 0.92;
export const inkWidth = (s, size) => [...s].reduce((n, c) => n + widthOf(c) * size, 0);

// 1行 書く。y＝字の まん中の 高さ。align：left / center
export function write(g, s, x, y, size, { seed = 1, wild = 0.5, drip = 0, align = 'center', up = false, brush = false } = {}) {
  const r = rng(seed * 7919 + 13); let at = align === 'center' ? x - (up ? size : inkWidth(s, size)) / 2 : x;
  if (up) { [...s].forEach((c, i) => glyph(g, c, at, y + (i - (s.length - 1) / 2) * size * 1.02, size, r, wild, drip, brush)); return; } // たて書き
  for (const c of s) { const w = widthOf(c) * size; if (c !== ' ') glyph(g, c, at - (size - w) / 2, y, size, r, wild, drip, brush); at += w; }
}

// チョーク：べつの 紙に かいて こなを おとし、下へ かすれさせてから 黒板に のせる
export function chalk(g, w, h, draw, { seed = 5, alpha = 0.9 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const c = cv.getContext('2d'), r = rng(seed * 31 + 7);
  c.fillStyle = '#eef0e4'; draw(c);
  c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < w * h / 34; i++) { c.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.6})`; c.fillRect(r() * w, r() * h, 1 + r() * 2.2, 1 + r() * 2.2); }
  c.lineWidth = 1.1; for (let i = 0; i < w / 5; i++) { c.strokeStyle = `rgba(0,0,0,${0.3 + r() * 0.5})`; const x = r() * w * 1.2, y = r() * h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 60 - r() * 90, y + 40 + r() * 60); c.stroke(); }
  for (let i = 1; i < 7; i++) { g.globalAlpha = 0.055 * alpha; g.drawImage(cv, (i % 3 - 1) * 2, i * 7); }
  g.globalAlpha = alpha; g.drawImage(cv, 0, 0); g.globalAlpha = 1;
}
