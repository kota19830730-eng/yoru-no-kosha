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

// かがみ：くもりを ふくと、うしろの ろうかと 自分が うつる（けしきは world/mirrorview.js が api.v.g に かく）。
// よく 見ると まどの そばに だれか いる → ライトが きえる → つくと、すぐ うしろに いる → また きえて、いなくなる
export function mirror(el, api, close, sound) {
  const w = 1000, h = 560, sheet = (a = w, b = h) => { const c = document.createElement('canvas'); c.width = a; c.height = b; return [c, c.getContext('2d')]; };
  const [c, g] = sheet(), [room, a] = sheet(), [small, s] = sheet(50, 28), [mist, m] = sheet(), [fog, f] = sheet(), [rust, o] = sheet(), v = api.v, head = make('p', 'say', T.mirrorTitle), back = make('button', 'slip', T.shut);
  c.className = 'mirrorart'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.mirrorAlt); back.style.visibility = 'hidden'; back.addEventListener('click', close); el.append(head, c, back); v.g = a;
  const r = rng(8);
  // くもりの こさ：むらと、細かい つぶ
  f.fillStyle = 'rgba(0,0,0,.93)'; f.fillRect(0, 0, w, h); f.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h, q = 60 + r() * 150, l = f.createRadialGradient(x, y, 0, x, y, q); l.addColorStop(0, 'rgba(0,0,0,.16)'); l.addColorStop(1, 'rgba(0,0,0,0)'); f.fillStyle = l; f.fillRect(x - q, y - q, q * 2, q * 2); }
  for (let i = 0; i < 5200; i++) { f.fillStyle = `rgba(0,0,0,${0.1 + r() * 0.35})`; f.beginPath(); f.arc(r() * w, r() * h, 0.5 + r() ** 3 * 2.2, 0, 7); f.fill(); }
  // 古い かがみの ふち：黒い しみと くらがり
  { const l = o.createRadialGradient(w / 2, h / 2, 230, w / 2, h / 2, 620); l.addColorStop(0, 'rgba(4,8,14,0)'); l.addColorStop(1, 'rgba(4,8,14,.72)'); o.fillStyle = l; o.fillRect(0, 0, w, h); }
  for (let i = 0; i < 520; i++) { const side = r() * 4 | 0, d = r() ** 2.6 * 58, x = side < 2 ? r() * w : side === 2 ? d : w - d, y = side === 0 ? d : side === 1 ? h - d : r() * h; o.fillStyle = `rgba(${24 + r() * 20 | 0},${20 + r() * 12 | 0},16,${0.1 + r() * 0.35})`; o.beginPath(); o.ellipse(x, y, 0.6 + r() ** 2 * 5, 0.6 + r() ** 2 * 4, r() * 3, 0, 7); o.fill(); }
  // 手で ふいた あと：くねくねした ふとい 線を、指 4本ぶんの すじに 分けて けす
  const PATH = [[130, 170], [820, 120], [870, 210], [190, 250], [160, 330], [850, 310], [840, 410], [250, 420]], point = k => { const t = Math.min(PATH.length - 1.001, k * (PATH.length - 1)), i = t | 0, q = t - i, e = q * q * (3 - 2 * q); return PATH[i].map((n, j) => n + (PATH[i + 1][j] - n) * (j ? e : q) + (j ? Math.sin(k * 40) * 7 : 0)); };
  const FINGER = [[-46, 30, 0.55], [-34, 34, 1], [-12, 36, 1], [12, 36, 1], [34, 34, 1], [47, 28, 0.5]];
  const drops = Array.from({ length: 13 }, () => ({ x: 170 + r() * 700, y: 380 + r() * 90, v: 9 + r() * 26, w: 1.6 + r() * 2.4, on: 1.6 + r() * 3 }));
  let time = 0, wiped = 0, wrote = 0, wipes = 0; const cue = [], once = (at, run) => { if (time > at && !cue.includes(at)) { cue.push(at); run(); } };
  const ramp = (from, sec) => Math.max(0, Math.min(1, (time - from) / sec));
  function draw() {
    s.drawImage(room, 0, 0, 50, 28); m.globalCompositeOperation = 'source-over'; m.imageSmoothingQuality = 'high'; m.drawImage(small, 0, 0, w, h); m.fillStyle = 'rgba(96,114,128,.5)'; m.fillRect(0, 0, w, h); m.globalCompositeOperation = 'destination-in'; m.drawImage(fog, 0, 0);
    g.fillStyle = '#05080e'; g.fillRect(0, 0, w, h); g.drawImage(room, 0, 0); g.drawImage(mist, 0, 0); if (v.dim > 0) { g.fillStyle = `rgba(3,5,10,${v.dim * 0.8})`; g.fillRect(0, 0, w, h); } g.drawImage(rust, 0, 0);
  }
  return {
    update(dt) {
      time += dt; f.globalCompositeOperation = 'destination-out';
      const k = ramp(0.7, 1.9); if (k > wiped) { f.lineCap = 'round'; for (const [dy, lw, al] of FINGER) { f.lineWidth = lw; f.strokeStyle = `rgba(0,0,0,${al * 0.55})`; f.beginPath(); f.moveTo(point(wiped)[0], point(wiped)[1] + dy); for (let i = 1; i <= 6; i++) { const p = point(wiped + (k - wiped) * i / 6); f.lineTo(p[0], p[1] + dy); } f.stroke(); } const [x, y] = point(k); f.fillStyle = 'rgba(0,0,0,.16)'; f.beginPath(); f.arc(x, y, 62, 0, 7); f.fill(); wiped = k; }
      if (k > 0 && k < 1 && k * 4 > wipes) { wipes++; sound('wipe', { pan: wipes % 2 ? 0.25 : -0.25 }); }
      for (const d of drops) if (time > d.on && d.y < h + 5) { const y = d.y; d.y += d.v * dt * 3; f.strokeStyle = 'rgba(0,0,0,.5)'; f.lineWidth = d.w; f.beginPath(); f.moveTo(d.x + Math.sin(y * 0.05) * 2, y); f.lineTo(d.x + Math.sin(d.y * 0.05) * 2, d.y); f.stroke(); }
      // しずかに なる → まっくら → 音と いっしょに すぐ うしろ
      once(1, () => { v.who = 'far'; }); once(3.7, () => sound('hush', { sec: 3.6 })); once(4.1, () => sound('snap')); once(4.6, () => { v.who = 'near'; }); once(5, () => sound('jolt', { kind: 'piano' })); once(6.7, () => sound('whoosh')); once(7, () => { v.who = ''; });
      v.dim = Math.max(Math.min(ramp(4.1, 0.08), 1 - ramp(5, 0.05)), Math.min(ramp(6.75, 0.12), 1 - ramp(7.25, 0.5))); v.tilt = ramp(5.25, 1.1);
      // きえた あと、すみに ゆびで 書いた 字が うかぶ
      once(7.9, () => sound('wipe', { pan: 0.3 })); if (time > 7.9 && wrote < 14) { wrote++; f.fillStyle = 'rgba(0,0,0,.34)'; write(f, T.mirrorWord, 800, 502, 62, { seed: 5, wild: 0.5, drip: 0.5 }); }
      draw(); if (time > 9) back.style.visibility = '';
    },
    key(code) { if (time > 9 && ['KeyE', 'Enter', 'Space'].includes(code)) close(); }
  };
}
