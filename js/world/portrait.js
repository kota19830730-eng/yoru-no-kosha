// 美じゅつ室の 古い 油絵。顔は でこぼこの 式に 光を あてて ぬり、かみ・服・ひびは 筆あとで かさねる。312×396、目は (±22, 184)
import { rng } from './ink.js';

const { exp, sqrt, abs, max, min, sin, cos, PI } = Math, W = 312, H = 396, cx = W / 2, cy = 192;
const KIND = [ // はだ・かみ・服・かげの こさ
  { skin: [206, 160, 122], hair: ['#8f897a', '#b9b3a2', '#6b665a', '#d3cdbb'], coat: ['#3a1c22', '#54303a', '#241014'] },
  { skin: [198, 148, 110], hair: ['#2c1a10', '#4a2e1b', '#1a0f09', '#6b4628'], coat: ['#1a2836', '#2c4054', '#101a24'] },
  { skin: [192, 144, 108], hair: ['#5d5a55', '#86827b', '#3d3a36', '#a8a398'], coat: ['#262e20', '#3b4631', '#161b12'] },
  { skin: [190, 142, 104], hair: ['#1c1512', '#30241e', '#0f0b09', '#463429'], coat: ['#3e301a', '#5a4828', '#251b0e'] },
  { skin: [166, 160, 142], hair: ['#0c0a0c', '#17141a', '#060506', '#262230'], coat: ['#170f18', '#261a28', '#0c070d'] }
];
const g2 = (x, y, a, b) => { const q = (x / a) ** 2 + (y / b) ** 2; return q > 9 ? 0 : exp(-q); };
function face(no) {
  const w = W / 2, h = H / 2, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), D = im.data, C = KIND[no].skin, pale = no === 4 ? 1 : 0, old = no === 0 || no === 2 ? 1 : 0, rx = pale ? 50 : 55, ry = pale ? 78 : 75, r = rng(no + 5);
  const Z = (x, y) => { const m = abs(x), u = x / rx, v = y / ry, q = 1 - u * u - v * v * (y > 0 ? 1 : 0.9); if (q <= 0) return -60; // 顔の 外
    return 50 * sqrt(q) + 13 * g2(x, y - 6, 6 + max(0, y + 14) * 0.09, 22) + 8 * g2(x, y - 22, 8, 7) + 3 * g2(m - 9, y - 25, 4, 4) - 5 * g2(m - 5.5, y - 29, 3, 2.2) + (6 + pale * 2) * g2(m - 23, y + 24, 17, 6) - (12 + pale * 8) * g2(m - 22, y + 6, 15, 11) + 6 * g2(m - 22, y + 8, 12, 8)
      + (5 + pale * 3) * g2(m - 35, y - 12, 13, 10) - (pale * 8 + old * 4) * g2(m - 33, y - 38, 11, 17) - (2 + old * 4) * g2(m - 19 - (y - 28) * 0.35, y - 32, 3.2, 13) + 4.5 * g2(x, y - 45, 15, 3) + 5.5 * g2(x, y - 53, 12, 4) - 5 * g2(x, y - 48.6, 16, 1.6) + 7 * g2(x, y - 67, 13, 8) - old * 1.6 * (g2(x, y + 44, 30, 1.8) + g2(x, y + 53, 26, 1.8)); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * 2 - cx, y = j * 2 - cy, z = Z(x, y); if (z < -50) continue; const e = 1.6, dx = (max(-20, Z(x + e, y)) - max(-20, Z(x - e, y))) / 2 / e, dy = (max(-20, Z(x, y + e)) - max(-20, Z(x, y - e))) / 2 / e, l = sqrt(dx * dx + dy * dy + 1), lit = max(0, (dx * 0.56 + dy * 0.5 + 0.66) / l), back = max(0, (-dx * 0.7 + 0.2) / l);
    const m = abs(x), red = 0.5 * g2(m - 32, y - 16, 15, 13) + 0.45 * g2(x, y - 24, 11, 9) + 0.9 * g2(x, y - 49, 16, 7), hollow = g2(m - 22, y + 5, 17, 13) * (0.28 + pale * 0.4), n = (r() - 0.5) * 9, K = (0.2 + lit ** 1.2 * 1.2) * (1 - hollow), shine = max(0, lit - 0.93) * 260, a = j * w + i, warm = 1 - pale * 0.8;
    D[a * 4] = C[0] * K + red * 26 * K * warm + back * 9 + shine + n; D[a * 4 + 1] = C[1] * K * (1 - red * 0.17) + back * 10 + shine * 0.9 + n; D[a * 4 + 2] = C[2] * K * (1 - red * 0.14) + back * (14 + pale * 10) + shine * 0.7 + n; D[a * 4 + 3] = 255;
  }
  g.putImageData(im, 0, 0); return cv;
}
// empty＝絵の 人が いなく なった がく。only＝人だけ（まわりは すける。おじぎの 見せ場）
export function paint(g, no, blank, empty, only, front) {
  const K = KIND[no], r = rng(no * 91 + 17), pick = a => a[(r() * a.length) | 0], line = (x, y, u, v, p, q, w, c, a = 1) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(u, v, p, q); g.stroke(); g.globalAlpha = 1; };
  g.lineCap = 'round';
  // 金の がく：ほり・すりきれ・かどの かざり
  const f = g.createLinearGradient(0, 0, W, H); for (const [k, c] of [[0, '#a47c38'], [0.3, '#5e411a'], [0.55, '#8d682d'], [0.8, '#3d290f'], [1, '#6e4f20']]) f.addColorStop(k, c); g.fillStyle = f; g.fillRect(0, 0, W, H);
  for (const [d, w, c] of [[3, 3, 'rgba(255,224,150,.4)'], [8, 4, 'rgba(24,12,2,.7)'], [13, 5, 'rgba(230,184,96,.42)'], [18, 3, 'rgba(24,12,2,.6)'], [23, 5, 'rgba(12,6,0,.9)']]) { g.strokeStyle = c; g.lineWidth = w; g.strokeRect(d, d, W - d * 2, H - d * 2); }
  for (const [x, y, a, b] of [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]]) for (let i = 0; i < 5; i++) { line(x, y, x + a * (8 + i * 9), y - b * 5, x + a * (12 + i * 8), y + b * 4, 3, i % 2 ? '#c79a4c' : '#4a3112', 0.8); line(x, y, x - a * 5, y + b * (8 + i * 9), x + a * 4, y + b * (12 + i * 8), 3, i % 2 ? '#c79a4c' : '#4a3112', 0.8); }
  for (let i = 0; i < 260; i++) { const s = r() < 0.5; g.fillStyle = r() < 0.6 ? 'rgba(20,10,2,.4)' : 'rgba(255,226,160,.2)'; g.fillRect(s ? r() * W : (r() < 0.5 ? 0 : W - 24) + r() * 22, s ? (r() < 0.5 ? 0 : H - 24) + r() * 22 : r() * H, 1 + r() * 3, 1 + r() * 3); }
  g.save(); g.beginPath(); g.rect(26, 26, W - 52, H - 52); g.clip();
  // うしろ：暗い 茶みどりの 筆あと。左上だけ ほんのり 明るい
  const b = g.createRadialGradient(86, 120, 10, 150, 200, 250); b.addColorStop(0, no === 4 ? '#46525a' : '#7a6a48'); b.addColorStop(0.5, no === 4 ? '#262e35' : '#453823'); b.addColorStop(1, '#15100b'); g.fillStyle = b; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = 20 + r() * 270, y = 20 + r() * 360, a = r() * 1.2 - 0.9, l = 14 + r() * 30; line(x, y, x + cos(a) * l * 0.5 + 3, y + sin(a) * l * 0.5, x + cos(a) * l, y + sin(a) * l, 4 + r() * 7, r() < 0.5 ? '#000' : no === 4 ? '#3a464e' : '#6a5a3a', 0.07); }
  if (only) { g.restore(); g.clearRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(26, 26, W - 52, H - 52); g.clip(); } // がくも けす
  if (!empty) person();
  if (only) g.globalCompositeOperation = 'source-atop';
  finish(); g.globalCompositeOperation = 'source-over';
  function person() {
  // 後ろがみ
  const hx = K.hair; if (no === 4) { g.fillStyle = hx[0]; g.beginPath(); g.moveTo(cx, 92); g.bezierCurveTo(cx - 92, 92, cx - 74, 250, cx - 92, 400); g.lineTo(cx + 92, 400); g.bezierCurveTo(cx + 74, 250, cx + 92, 92, cx, 92); g.fill(); }
  else { g.fillStyle = hx[2]; g.beginPath(); g.ellipse(cx, 160, no === 0 ? 76 : 66, 74, 0, 0, 7); g.fill(); }
  // 首・服
  const n = g.createLinearGradient(cx - 30, 0, cx + 34, 0), s = K.skin; n.addColorStop(0, `rgb(${s.map(v => v * 0.5 | 0)})`); n.addColorStop(0.35, `rgb(${s.map(v => v * 0.42 | 0)})`); n.addColorStop(1, `rgb(${s.map(v => v * 0.1 | 0)})`); g.fillStyle = n; g.fillRect(cx - 25, 235, 50, 80);
  const c = g.createLinearGradient(50, 290, 270, 390); c.addColorStop(0, K.coat[1]); c.addColorStop(0.5, K.coat[0]); c.addColorStop(1, K.coat[2]); g.fillStyle = c; g.beginPath(); g.moveTo(10, 400); g.bezierCurveTo(24, 322, 66, 312, cx - 26, 290); g.quadraticCurveTo(cx, 330, cx + 26, 290); g.bezierCurveTo(246, 312, 288, 322, 302, 400); g.fill();
  for (let i = 0; i < 90; i++) { const x = 20 + r() * 272, y = 318 + r() * 70; line(x, y, x + (x - cx) * 0.06, y + 16, x + (x - cx) * 0.16, y + 34, 3 + r() * 5, r() < 0.55 ? K.coat[2] : K.coat[1], 0.28); }
  if (no !== 4) { for (let i = 0; i < 26; i++) { const a = (i / 25 - 0.5) * 2, y = 288 + (1 - abs(a)) * 6; line(cx + a * 24, y, cx + a * 22, y + 20, cx + a * 12 + (r() - 0.5) * 8, y + 32 + r() * 22, 3 + r() * 3, r() < 0.4 ? '#6d6656' : a < 0.2 ? '#c9c1aa' : '#7f7764', 0.75); } for (const q of [-1, 1]) line(cx + q * 27, 290, cx + q * 36, 330, cx + q * 12, 392, 9, K.coat[2], 0.8); }
  else { for (let i = 0; i < 18; i++) { const a = i / 17 * 2 - 1; line(cx + a * 30, 292 + (1 - a * a) * 16, cx + a * 31, 300 + (1 - a * a) * 16, cx + a * 32, 305 + (1 - a * a) * 18, 3, '#8d8a80', 0.5); } }
  // 顔：はだの 筆あとを 重ねる
  g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.ellipse(cx + 6, 262, 40, 22, 0, 0, 7); g.fill(); if (no !== 4) for (const q of [-1, 1]) { g.fillStyle = `rgb(${s.map(v => v * (q < 0 ? 0.55 : 0.16) | 0)})`; g.beginPath(); g.ellipse(cx + q * 56, 196, 7, 15, q * 0.1, 0, 7); g.fill(); }
  g.imageSmoothingEnabled = true; g.drawImage(face(no), 0, 0, W, H);
  // 目：くぼみの 中の うす暗い 白目と まぶた
  for (const q of [-1, 1]) {
    const x = cx + q * 22, y = 184; g.save(); g.beginPath(); g.moveTo(x - 16, y + 1); g.quadraticCurveTo(x - 1, y - 14, x + 16, y + 1); g.quadraticCurveTo(x, y + 13, x - 16, y + 1); g.clip(); const w = g.createLinearGradient(x - 14, y - 9, x + 14, y + 8); w.addColorStop(0, '#7a6d5a'); w.addColorStop(0.45, no === 4 ? '#e4e4d4' : '#e6d8b8'); w.addColorStop(1, '#8f8168'); g.fillStyle = w; g.fillRect(x - 18, y - 16, 36, 32); if (!blank) { g.fillStyle = '#17100c'; g.beginPath(); g.arc(x - (front ? 0 : 5), y + 1, front ? 7.4 : 6.8, 0, 7); g.fill(); if (front) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 2.5, y - 2, 1.9, 0, 7); }; g.fill(); } g.fillStyle = 'rgba(16,8,4,.5)'; g.beginPath(); g.ellipse(x, y - 10, 18, 6, 0, 0, 7); g.fill(); g.restore();
    line(x - 16, y + 1, x - 1, y - 13.5, x + 16, y + 1, 2.8, '#1a0f0a', 0.9); line(x - 14, y + 3, x, y + 13, x + 15, y + 2, 1.6, no === 4 ? '#4a3a3c' : '#6a3a28', 0.8); line(x - 15, y - 7, x, y - 19, x + 15, y - 7, 1.6, '#2a180f', 0.55);
    for (let i = 0; i < 16; i++) { const k = i / 15 * 30 - 15, e = q * k; line(x + k, 164 + e * 0.12 + abs(k) * 0.12, x + k + q * 2, 161 + e * 0.1, x + k + q * 5, 162 + e * 0.16, no === 4 ? 1.4 : 2.2, K.hair[no === 0 || no === 2 ? 0 : 2], 0.75); }
    if (no === 4) for (let i = 0; i < 5; i++) line(x - 11 + i * 5, y + 11, x - 11 + i * 5, y + 19, x - 10 + i * 4.6, y + 24 + r() * 12, 1.6, '#120d12', 0.2);
  }
  line(cx - 16, 240.5, cx, 239 + (no === 4 ? -1 : 1), cx + 16, 241, 1.8, '#2a0f0b', 0.85);
  // 前がみ・ひげ・ぼうし
  const curl = (x, y, R) => { for (let i = 0; i < 9; i++) { const a = r() * 7, q = R * (0.4 + r() * 0.6); g.globalAlpha = 0.75; g.strokeStyle = x < cx + 6 ? pick(hx) : pick([hx[0], hx[2], hx[2]]); g.lineWidth = 1.5 + r() * 2.5; g.beginPath(); g.arc(x, y, q, a, a + 1.6 + r() * 2); g.stroke(); } g.globalAlpha = 1; };
  if (no === 0) { for (let i = 0; i < 46; i++) { const a = PI * 1.02 + i / 45 * PI * 0.96; line(cx + cos(a) * 42, 152 + sin(a) * 34, cx + cos(a) * 62, 140 + sin(a) * 60, cx + cos(a) * 74, 168 + sin(a) * 60, 5, cos(a) < 0.2 ? pick(hx) : hx[2], 0.85); } for (const q of [-1, 1]) for (let k = 0; k < 6; k++) { g.fillStyle = q < 0 ? hx[0] : hx[2]; g.beginPath(); g.ellipse(cx + q * 66, 156 + k * 24, 19, 14, 0, 0, 7); g.fill(); for (let i = 0; i < 9; i++) { g.globalAlpha = 0.8; g.strokeStyle = q < 0 ? pick(hx) : pick([hx[0], hx[2]]); g.lineWidth = 2; g.beginPath(); g.ellipse(cx + q * 66, 156 + k * 24, 18 - i * 1.6, 13 - i * 1.2, 0, r(), 4 + r() * 2); g.stroke(); } g.globalAlpha = 1; } }
  if (no === 1) for (let i = 0; i < 90; i++) { const a = PI * 0.94 + r() * PI * 1.12, q = 0.82 + r() * 0.42; curl(cx + cos(a) * 60 * q, 166 + sin(a) * 74 * q, 7 + r() * 8); }
  if (no === 2) { for (let i = 0; i < 90; i++) { const a = PI + r() * PI, q = 0.92 + r() * 0.25; line(cx + cos(a) * 54 * q, 160 + sin(a) * 58 * q, cx + cos(a) * 62 * q, 150 + sin(a) * 66 * q, cx + cos(a) * 68 * q, 164 + sin(a) * 62 * q, 2.5, cos(a) < 0.3 ? pick(hx) : hx[2], 0.8); } for (let i = 0; i < 260; i++) { const a = r() * 2 - 1, k = r(), x = cx + a * 47, y = 226 + abs(a) * -22 + k * 34 + (abs(a) < 0.3 && k < 0.45 ? 24 : 0); line(x, y, x + a * 4, y + 9, cx + a * 38 + (r() - 0.5) * 6, y + 20, 2, a < 0.25 ? pick(hx) : pick([hx[0], hx[2]]), 0.75); } for (let i = 0; i < 40; i++) { const q = r() < 0.5 ? -1 : 1, x = cx + q * r() * 6; line(x, 226, x + q * 13, 226, x + q * (20 + r() * 6), 238, 2, pick(hx), 0.8); } }
  if (no === 3) { for (let i = 0; i < 60; i++) { const q = r() < 0.5 ? -1 : 1, y = 132 + r() * 50; line(cx + q * 48, y, cx + q * 57, y + 6, cx + q * 56, y + 20, 3, q < 0 ? pick(hx) : hx[2], 0.8); } const h = g.createRadialGradient(cx - 40, 88, 6, cx, 116, 100); h.addColorStop(0, '#8e3a2e'); h.addColorStop(0.45, '#5b1f19'); h.addColorStop(1, '#1f0908'); g.fillStyle = 'rgba(10,4,2,.6)'; g.beginPath(); g.ellipse(cx, 142, 56, 13, 0, 0, 7); g.fill(); g.fillStyle = h; g.beginPath(); g.moveTo(cx - 60, 142); g.bezierCurveTo(cx - 104, 116, cx - 66, 66, cx + 8, 72); g.bezierCurveTo(cx + 90, 70, cx + 112, 110, cx + 58, 138); g.quadraticCurveTo(cx, 122, cx - 60, 142); g.fill(); for (let i = 0; i < 40; i++) { const a = r() * PI + PI; line(cx + cos(a) * 20, 104 + sin(a) * 18, cx + cos(a) * 50, 104 + sin(a) * 30, cx + cos(a) * 78, 122 + sin(a) * 26, 3, r() < 0.5 ? '#a04a38' : '#2a0c0a', 0.16); } line(cx - 58, 141, cx, 121, cx + 57, 137, 5, '#260c0a', 0.9); line(cx + 8, 74, cx + 12, 64, cx + 18, 60, 5, '#5b1f19'); }
  if (no === 4) for (let i = 0; i < 230; i++) { const q = i % 2 ? 1 : -1, k = r(), x = cx + q * (2 + k * 8), o = 44 + k * 38; line(x, 100 + r() * 14 + k * 4, cx + q * (o + 12), 118 + (1 - k) * 34, cx + q * (o - 2 + r() * 8), 250 + r() * 150, 1.4 + r() * 2.4, r() < 0.12 && q < 0 ? '#4a4558' : pick(hx), 0.85); }
  }
  // 古い ニスの ひび・くすみ
  function finish() {
  g.lineWidth = 0.8; for (let i = 0; i < 95; i++) { let x = r() * W, y = r() * H; g.strokeStyle = r() < 0.8 ? `rgba(10,6,2,${0.2 + r() * 0.3})` : 'rgba(220,200,150,.12)'; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) g.lineTo(x += (r() - 0.5) * 26, y += (r() - 0.3) * 20); g.stroke(); }
  const v = g.createRadialGradient(cx - 14, 176, 46, cx, 200, 215); v.addColorStop(0, 'rgba(60,40,10,.06)'); v.addColorStop(0.55, 'rgba(24,14,4,.12)'); v.addColorStop(1, 'rgba(8,4,0,.66)'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(26, 26, W, 5); g.fillRect(26, 26, 5, H); g.restore();
  }
}
// 目を とじた 顔に する（まぶたを かさねる）
export function shutEyes(g, no) {
  const s = KIND[no].skin; for (const q of [-1, 1]) {
    const x = cx + q * 22, y = 184, k = q < 0 ? 0.62 : 0.34, c = g.createLinearGradient(0, y - 12, 0, y + 12); c.addColorStop(0, `rgb(${s.map(v => v * k * 0.72 | 0)})`); c.addColorStop(0.6, `rgb(${s.map(v => v * k | 0)})`); c.addColorStop(1, `rgb(${s.map(v => v * k * 0.8 | 0)})`);
    g.fillStyle = c; g.beginPath(); g.moveTo(x - 17, y + 1); g.quadraticCurveTo(x - 1, y - 15, x + 17, y + 1); g.quadraticCurveTo(x, y + 15, x - 17, y + 1); g.fill();
    g.strokeStyle = '#1a0f0a'; g.lineCap = 'round'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(x - 16, y + 2); g.quadraticCurveTo(x, y + 13, x + 16, y + 2); g.stroke(); g.lineWidth = 1.3; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * 6, y + 7 - i * i * 0.7); g.lineTo(x + i * 7.4, y + 11.5 - i * i * 0.7); g.stroke(); }
  }
}

// わらった 顔に する：口の まわりを たてに ずらして、はしを 上げる（ぬった 絵の まま まげる）。ほおも すこし 明るく
export const MOUTH = { x: 156, y: 241, w: 30, up: 11 };
// なぞる 線（わらった 口の 形）。n こに 分けた 点
export const smileLine = n => Array.from({ length: n }, (_, i) => { const u = i / (n - 1) * 2 - 1; return [MOUTH.x + u * (MOUTH.w + 3), MOUTH.y + 6 - MOUTH.up * 1.3 * u * u]; });
export function smile(g) {
  const { x, y, w, up } = MOUTH, R = w + 16, top = y - 34, mid = y - 9, end = y + 11, low = y + 40, src = document.createElement('canvas'); src.width = W; src.height = H; src.getContext('2d').drawImage(g.canvas, 0, 0);
  for (let i = -R; i < R; i++) {
    const u = i / w, side = abs(u) < 1 ? 1 : max(0, 1 - (abs(u) - 1) * w / 16), lift = (up * min(1, u * u) - 3.5) * side * side * (3 - 2 * side), a = mid - lift, b = end - lift;
    g.drawImage(src, x + i, top, 1, mid - top, x + i, top, 1, a - top); g.drawImage(src, x + i, mid, 1, end - mid, x + i, a, 1, end - mid); g.drawImage(src, x + i, end, 1, low - end, x + i, b, 1, low - b);
  }
  g.save(); g.lineCap = 'round';
  // 口の 線・はしの くぼみ・ほおの 赤み
  const p = smileLine(20); g.strokeStyle = 'rgba(70,18,14,.75)'; g.lineWidth = 2.6; g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b - 2)); g.stroke();
  for (const q of [-1, 1]) { g.strokeStyle = 'rgba(60,24,16,.5)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x + q * (w + 4), y - up - 7); g.quadraticCurveTo(x + q * (w + 11), y - up, x + q * (w + 6), y - up + 7); g.stroke(); const c = g.createRadialGradient(x + q * 36, 210, 2, x + q * 36, 210, 18); c.addColorStop(0, 'rgba(214,96,66,.26)'); c.addColorStop(1, 'rgba(214,96,66,0)'); g.fillStyle = c; g.fillRect(x + q * 36 - 18, 192, 36, 36); }
  g.restore();
}
