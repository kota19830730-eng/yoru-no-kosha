// 2階の 手もとの 絵：図書カード・暗号の 本だな・スケッチブック。字も 絵も Canvas に 手書きで かく。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { write } from '../world/ink.js';
import { decals } from '../world/textures.js';
import { SKETCH } from '../mysteries/portraits.js';

const canvas = (w, h, draw, label) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); } draw(c.getContext('2d'), w, h); return c; };

// 図書カード。api＝本だなの 謎（set＝この 夜の 本）
function cardArt({ hard, set, no }) {
  const blur = set.order[3], cardLines = set.order.map(id => id === blur ? null : T.riddles[id][0]), cardHard = set.card.map((id, i) => [T.cardDays[no][i], id === blur ? null : T.riddles[id][1]]);
  return canvas(1040, 500, (g, w, h) => {
    g.fillStyle = '#d9cda6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a2473a'; g.lineWidth = 4; g.strokeRect(16, 16, w - 32, h - 32);
    g.fillStyle = '#7c3227'; write(g, hard ? T.cardHardTitle : T.cardTitle, 48, 62, 50, { seed: 5, wild: 0.25, align: 'left' });
    (hard ? cardHard : cardLines).forEach((line, i) => {
      const s = hard ? line[1] : line, x0 = hard ? 350 : 100;
      const y = 140 + i * 72; g.strokeStyle = 'rgba(80,66,40,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, y + 33); g.lineTo(w - 40, y + 33); g.stroke();
      g.fillStyle = '#a2473a'; if (hard) write(g, line[0], 52, y, 46, { seed: i + 2, wild: 0.2, align: 'left' }); else write(g, String(i + 1), 62, y, 48, { seed: i + 2, wild: 0.2 }); g.fillStyle = '#25231f';
      if (s) write(g, s, x0, y, 46, { seed: 20 + i, wild: 0.22, align: 'left' });
      else for (let k = 0; k < 16; k++) { g.fillStyle = 'rgba(60,58,60,.2)'; g.beginPath(); g.ellipse(x0 + 40 + k * 34, y + Math.sin(k * 2.1) * 9, 36, 17 + (k % 3) * 5, 0.2, 0, 7); g.fill(); }
    });
    g.fillStyle = '#7c3227'; write(g, T.cardFoot, w - 48 - 640, 446, 42, { seed: 44, wild: 0.5, align: 'left' });
  }, [hard ? T.cardHardTitle : T.cardTitle, ...(hard ? cardHard.map(([d, s]) => d + ' ' + (s || T.noteBlur)) : cardLines.map((s, i) => i + 1 + ' ' + (s || T.noteBlur))), T.cardFoot].join('。'));
}
export function card(el, api, close) {
  const back = make('button', 'slip', T.shut), art = cardArt(api); art.className = 'cardart'; back.addEventListener('click', close); el.append(art, back);
  return { key(code) { if (['KeyE', 'Enter', 'Space'].includes(code)) close(); } };
}

export function shelf(el, api, close) {
  const v = api.v, { books: BOOKS, order: ORDER } = api.set, head = make('p', 'say'), row = make('div', 'spines'), back = make('button', 'slip', T.back); back.addEventListener('click', close);
  const books = BOOKS.map(([id, color], i) => {
    const b = make('button', 'spine'); b.dataset.id = id; b.setAttribute('aria-label', T.books[id]); b.style.height = 88 + (i * 5 % 4) * 4 + '%';
    if (!api.inPlace(id)) { b.classList.add('none'); b.disabled = true; return b; }
    b.append(canvas(120, 520, (g, w, h) => {
      g.fillStyle = color; g.fillRect(0, 0, w, h); let s = i * 97 + 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
      for (let k = 0; k < 420; k++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.1)' : 'rgba(255,240,200,.05)'; g.fillRect(r() * w, r() * h, 1 + r() * 3, 3 + r() * 22); }
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(0, 0, 9, h); g.fillRect(w - 9, 0, 9, h); g.fillStyle = 'rgba(224,202,140,.75)'; for (const y of [24, 34, h - 40, h - 30]) g.fillRect(9, y, w - 18, 4);
      g.fillStyle = '#efe4c4'; const n = [...T.books[id]].length; write(g, T.books[id], w / 2, h / 2, Math.min(72, 420 / n), { seed: i + 3, wild: 0.18, up: true });
    }));
    b.addEventListener('click', () => api.pull(id)); return b;
  });
  row.append(...books); el.append(head); if (api.hasCard()) { const c = cardArt(api); c.className = 'cardart small'; el.append(c); } el.append(row, back);
  let seen = v.wrong;
  return {
    update() {
      for (const b of books) b.classList.toggle('in', v.pulled.includes(b.dataset.id)); if (v.pulled.length) seen = v.wrong;
      const done = v.pulled.length === ORDER.length; back.style.visibility = done ? 'hidden' : '';
      setText(head, done ? T.shelfAll : v.wrong > seen ? T.shelfWrong : api.missing() ? T.shelfGap : api.hasCard() ? api.hard ? T.shelfHard : T.shelfTitle : T.shelfNoCard);
    },
    key(code) { const m = /^(?:Digit|Numpad)([1-8])$/.exec(code); if (m) api.pull(BOOKS[m[1] - 1][0]); }
  };
}

export function sketch(el, api, close) {
  const back = make('button', 'slip', T.shut); back.addEventListener('click', close);
  const art = canvas(980, 560, (g, w, h) => {
    g.fillStyle = '#ddd3b8'; g.fillRect(0, 0, w, h); g.fillStyle = '#22242a'; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(30 + i * 40, 20, 7, 0, 7); g.fill(); }
    g.fillStyle = '#33302c'; write(g, api.hard ? T.sketchHard : T.sketchTitle, w / 2, 78, 58, { seed: 12, wild: 0.45 });
    // むずかしい：かがみに うつした 絵（右と 左が さかさま）
    SKETCH.forEach((no, i) => {
      const t = decals.portrait({ no, blank: true }), W = 208, H = 264, x = 34 + i * 234, y = 140 + (i % 2) * 22, ux = W / 312, uy = H / 396, dir = [[-1, 0], [0, -1], [1, 0], [0, 1]][api.target[no]], dx = api.hard ? -dir[0] : dir[0], dy = dir[1];
      g.save(); g.translate(x + W / 2, y + H / 2); g.rotate([-0.03, 0.02, -0.015, 0.035][i]); g.drawImage(t.image, 24, 24, 264, 348, -W / 2, -H / 2, W, H); t.dispose();
      const kx = W / 264, ky = H / 348; g.fillStyle = '#100c0a'; for (const e of [-22, 22]) { g.beginPath(); g.arc((e + dx * 8.5) * kx, (-14 + dy * 7) * ky, 7.4 * kx, 0, 7); g.fill(); } g.restore();
    });
    g.fillStyle = '#7c3227'; write(g, T.sketchFoot, w / 2, 508, 44, { seed: 31, wild: 0.6 });
  }, (api.hard ? T.sketchHardAlt : T.sketchAlt).replace('#', SKETCH.map(no => T.faces[no] + 'は' + T.dirs[api.hard && api.target[no] % 2 === 0 ? 2 - api.target[no] : api.target[no]]).join('、'))); art.className = 'cardart sketchart'; el.append(art, back);
  return { key(code) { if (['KeyE', 'Enter', 'Space'].includes(code)) close(); } };
}
