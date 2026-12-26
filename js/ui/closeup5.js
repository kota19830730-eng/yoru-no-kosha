// むずかしい だけの 手もとの 絵：わすれものを わたす・すける 紙を かさねる。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { ICONS } from './items.js';
import { write, rng } from '../world/ink.js';
import { LAYERS } from '../mysteries/kasane.js';

export function give(el, api, close) {
  const head = make('p', 'say', T.giveTitle), row = make('div', 'gifts'), back = make('button', 'slip', T.back); let seen = api.v.wrong, age = 0;
  const pick = id => { if (age > 0.4) api.give(id); }; // ことばを 送った 指が、そのまま 物を おさない ように
  row.append(...api.held.map(id => {
    const b = make('button', 'gift'); b.dataset.id = id;
    b.innerHTML = `<svg viewBox="0 0 58 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${ICONS[id]}</svg>`;
    b.append(make('span', '', T.items[id].name)); b.addEventListener('click', () => pick(id)); return b;
  }));
  back.addEventListener('click', close); el.append(head, row, back);
  return {
    update(dt) { age += dt; if (api.v.wrong > seen) { seen = api.v.wrong; setText(head, T.giveWrong[api.who]); } },
    key(code) { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); if (m && api.held[m[1] - 1]) pick(api.held[m[1] - 1]); }
  };
}

const S = 640, INK = ['#31527f', '#8c3426', '#33604a'], X = [178, 320, 462], HW = 46, HH = 92;
const SEG = { a: [-1, -1, 1, -1], b: [1, -1, 1, 0], c: [1, 0, 1, 1], d: [-1, 1, 1, 1], e: [-1, 0, -1, 1], f: [-1, -1, -1, 0], g: [-1, 0, 1, 0] };
const WORD = [[180, 130, -0.05], [330, 516, 0.03], [476, 132, 0.06]];
function paper(i) { // 1まい分（正しい 向き）
  const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), r = rng(31 + i * 7), j = n => (r() - 0.5) * n;
  g.fillStyle = 'rgba(247,243,222,.3)'; g.beginPath(); for (const [x, y] of [[52, 50], [330, 44], [590, 54], [586, 320], [594, 588], [310, 594], [46, 586], [54, 300]]) g.lineTo(x + j(12), y + j(12)); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(96,84,52,.55)'; g.lineWidth = 3; g.stroke();
  g.strokeStyle = 'rgba(120,104,66,.16)'; for (let k = 0; k < 26; k++) { const x = 60 + r() * 500, y = 60 + r() * 500; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + r() * 40, y + j(14)); g.stroke(); } // 紙の すじ
  g.strokeStyle = g.fillStyle = INK[i]; g.lineCap = 'round';
  LAYERS[i].forEach((set, k) => { for (const q of set) {
    const [x0, y0, x1, y1] = SEG[q], a = [X[k] + x0 * HW + j(7), S / 2 + y0 * HH + j(7)], b = [X[k] + x1 * HW + j(7), S / 2 + y1 * HH + j(7)];
    for (let n = 0; n < 3; n++) { g.lineWidth = 9 + r() * 5; g.beginPath(); g.moveTo(a[0] + j(2), a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 + j(7), (a[1] + b[1]) / 2 + j(7), b[0], b[1] + j(2)); g.stroke(); }
  } });
  const [x, y, a] = WORD[i]; g.save(); g.translate(x, y); g.rotate(a); write(g, T.kamiWords[i], 0, 0, 46, { seed: 61 + i, wild: 0.4 }); g.restore();
  return c;
}

export function kasane(el, api, close) {
  const v = api.v, head = make('p', 'say'), row = make('div', 'light'), side = make('div', 'moves'), back = make('button', 'slip', T.shut), c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = c.height = S; c.className = 'stack'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.kasaneAlt);
  const sheets = LAYERS.map((_, i) => api.has(i) && paper(i)), now = v.at.map(m => [...m]); let glow = v.done ? 1 : 0, drawn = false;
  sheets.forEach((p, i) => {
    if (!p) return; const line = make('div', 'move'), name = make('b', '', T.kamiName.replace('#', i + 1)), t = make('button', 'slip', T.turnIt), f = make('button', 'slip', T.flipIt);
    name.style.color = ['#a9c4e8', '#f0b09c', '#a9d6b8'][i]; t.dataset.turn = f.dataset.flip = i; t.addEventListener('click', () => api.turn(i)); f.addEventListener('click', () => api.flip(i)); line.append(name, t, f); side.append(line);
  });
  back.addEventListener('click', close); side.append(back); row.append(c, side); el.append(head, row);
  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0); const l = g.createRadialGradient(S / 2, S / 2, 40, S / 2, S / 2, S * 0.66); l.addColorStop(0, '#fff3cd'); l.addColorStop(0.62, '#d9c99a'); l.addColorStop(1, '#5c5137'); g.fillStyle = l; g.fillRect(0, 0, S, S);
    sheets.forEach((p, i) => { if (!p) return; const m = now[i]; g.setTransform(m[0], m[2], m[1], m[3], S / 2, S / 2); g.drawImage(p, -S / 2, -S / 2); });
    if (glow <= 0) return; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = glow; g.strokeStyle = '#a02818'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(108, 446); g.quadraticCurveTo(320, 462, 534, 440); g.stroke(); g.globalAlpha = 1;
  }
  return {
    update(dt) {
      let moving = !drawn; const k = 1 - Math.exp(-dt * 14);
      now.forEach((m, i) => m.forEach((n, j) => { const d = v.at[i][j] - n; if (d) { m[j] = Math.abs(d) < 0.004 ? v.at[i][j] : n + d * k; moving = true; } }));
      if (v.done && glow < 1) { glow = Math.min(1, glow + dt); moving = true; }
      if (moving) { drawn = true; draw(); }
      side.classList.toggle('done', v.done); setText(head, v.done ? T.kasaneDone : api.count() < 3 ? T.kasaneLack.replace('#', 3 - api.count()) : T.kasaneTitle);
    },
    key(code) { if (v.done && ['KeyE', 'Enter', 'Space'].includes(code)) close(); }
  };
}
