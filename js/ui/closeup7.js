// 4階の 名ぼ：さいごの 行に「よつば」と 自分の 手で 書く。うすい 字を なぞると こく なる。できたかは ここで 数え、つづきは mysteries/nobori.js
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { write } from '../world/ink.js';

const W = 1080, H = 560, BOX = 270, X0 = 200, Y0 = 220, NAMES = ['そら', 'ゆめ', 'きみ'];
export function meibo(el, api, close) {
  const word = [...T.plateName], head = make('p', 'say', T.kieru.meiboTitle), page = make('canvas', 'meiboart'), foot = make('div', 'foot'), back = make('button', 'slip', T.back), g = page.getContext('2d'); page.width = W; page.height = H; page.setAttribute('role', 'img'); page.setAttribute('aria-label', T.kieru.meiboTitle); back.addEventListener('click', close); foot.append(back); el.append(head, page, foot);
  const layer = () => { const c = document.createElement('canvas'); c.width = c.height = BOX; return c; };
  const letters = word.map((c, i) => {
    const ink = layer(), mask = layer(), mix = layer(), q = ink.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#1c1b1e'; write(q, c, BOX / 2, BOX / 2, 205, { seed: 12 + i, wild: 0.35, brush: true });
    const a = q.getImageData(0, 0, BOX, BOX).data, dots = []; for (let y = 4; y < BOX; y += 9) for (let x = 4; x < BOX; x += 9) if (a[(y * BOX + x) * 4 + 3] > 120) dots.push([x, y, false]); return { ink, mask, mix, dots, done: false, k: 0 };
  });
  function draw() {
    g.clearRect(0, 0, W, H); g.fillStyle = '#efe6cb'; g.fillRect(0, 0, W, H); g.strokeStyle = 'rgba(120,60,40,.35)'; g.lineWidth = 2; for (const y of [84, 140, 196]) { g.beginPath(); g.moveTo(40, y); g.lineTo(W - 40, y); g.stroke(); }
    g.fillStyle = '#8c3426'; write(g, T.kieru.meiboName, 120, 48, 52, { seed: 3, wild: 0.35 }); g.fillStyle = '#4a4440'; NAMES.forEach((n, i) => write(g, n, 330 + i * 250, 140, 66, { seed: 20 + i, wild: 0.5 }));
    letters.forEach((l, i) => {
      const x = X0 + i * (BOX + 18) - 60, y = Y0 + 34; g.strokeStyle = l.done ? '#5f7f45' : '#b9472f'; g.lineWidth = 3; g.setLineDash(l.done ? [] : [12, 9]); g.strokeRect(x, y, BOX, BOX); g.setLineDash([]); g.globalAlpha = 0.17; g.drawImage(l.ink, x, y); g.globalAlpha = 1;
      if (l.done) { g.globalAlpha = 1; g.drawImage(l.ink, x, y); } else { const m = l.mix.getContext('2d'); m.globalCompositeOperation = 'source-over'; m.clearRect(0, 0, BOX, BOX); m.drawImage(l.mask, 0, 0); m.globalCompositeOperation = 'source-in'; m.drawImage(l.ink, 0, 0); g.drawImage(l.mix, x, y); }
    });
  }
  let from = null, wait = -1;
  const complete = l => { if (l.done) return; l.done = true; api.write(); from = null; if (letters.every(q => q.done)) { wait = 1.3; foot.style.visibility = 'hidden'; } draw(); };
  const place = e => { const b = page.getBoundingClientRect(); return [(e.clientX - b.left) * W / b.width, (e.clientY - b.top) * H / b.height]; };
  function rub(a, b) {
    letters.forEach((l, i) => {
      if (l.done) return; const ox = X0 + i * (BOX + 18) - 60, oy = Y0 + 34, m = l.mask.getContext('2d'); m.lineCap = 'round'; m.lineWidth = 58; m.beginPath(); m.moveTo(a[0] - ox, a[1] - oy); m.lineTo(b[0] - ox + 0.01, b[1] - oy); m.stroke();
      const dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1; for (const d of l.dots) { if (d[2]) continue; const px = d[0] + ox - a[0], py = d[1] + oy - a[1], t = Math.max(0, Math.min(1, (px * dx + py * dy) / q)); if (Math.hypot(px - dx * t, py - dy * t) < 31) d[2] = true; }
      if (l.dots.filter(d => d[2]).length > l.dots.length * 0.82) complete(l);
    }); draw();
  }
  page.addEventListener('pointerdown', e => { e.preventDefault(); try { page.setPointerCapture(e.pointerId); } catch (x) { /* なくても 書ける */ } from = place(e); rub(from, from); });
  page.addEventListener('pointermove', e => { if (!from) return; const p = place(e); rub(from, p); if (from) from = p; }); for (const n of ['pointerup', 'pointercancel']) page.addEventListener(n, () => { from = null; });
  draw();
  return {
    update(dt) { setText(head, wait >= 0 ? T.kieru.meiboDone : letters.some(l => l.done) ? T.kieru.meiboMore : T.kieru.meiboTitle); if (wait > 0 && (wait -= dt) <= 0) { wait = 0; api.finish(); } },
    key(code) { if (['KeyE', 'Enter', 'Space'].includes(code)) { const l = letters.find(q => !q.done); if (l) complete(l); } }
  };
}
