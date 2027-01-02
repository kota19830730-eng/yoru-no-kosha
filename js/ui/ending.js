// おわりの 画面。朝の 色の 紙に、みんなの 記ねんしゃしんと おばけからの 手紙。
import { T } from '../text/ja.js';
import { make, FLOWER } from './closeup.js';
import { write } from '../world/ink.js';
import { clover } from '../world/textures.js';
import { FIRST, TUNES } from '../mysteries/piano.js';

function letter(g, w, h) { // 900×640
  g.fillStyle = '#ddd2b2'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(134,167,141,.75)'; g.lineWidth = 3; for (let y = 150; y < h; y += 124) { g.beginPath(); g.moveTo(50, y); g.lineTo(w - 50, y); g.stroke(); }
  // 1行ずつ べつの おばけが 書いた 字
  T.letter.forEach((s, i) => { g.fillStyle = ['#23262b', '#7d3426', '#2f4468', '#23262b'][i]; write(g, s, i === 3 ? w - 480 : 60, 104 + i * 125, [70, 58, 62, 54][i], { seed: 7 + i * 5, wild: [0.35, 0.8, 0.45, 0.6][i], align: 'left' }); });
}

export function createEnding(el, { sound }) {
  // 3階の ピアノの 曲。さいごに つづきが ある
  let tune = []; let left = -1, at = 0, bird = 4;
  return {
    show(photo, rank, leaf, no = 0) { // leaf＝四つ葉の しおりを 持っている
      // no＝この 夜に ひいた つづき
      tune = [...FIRST, ...TUNES[no].last, null, 5, 7, 6, 5, 2, 3, 4, 5, 6, 7];
      const c = make('canvas', 'letter'); c.width = 900; c.height = 640; letter(c.getContext('2d'), 900, 640); c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.letter.join('。'));
      const pic = make('figure', 'photo'), img = make('img'), cap = make('figcaption'); cap.append(make('b', '', rank), make('span', '', T.photoNote)); img.src = photo; img.alt = T.photoAlt; pic.append(img, cap); if (leaf) { const m = make('canvas', 'pressed'); m.width = 256; m.height = 300; const q = m.getContext('2d'); for (const [w, a] of [['#3f7a36', 5], ['#5f9a4c', 6]]) clover(q, 128, 122, 1, w, a); m.setAttribute('role', 'img'); m.setAttribute('aria-label', T.items.shiori.name); pic.append(m); }
      const row = make('div', 'album'), foot = make('div', 'bye'), back = make('button', 'slip', T.toTitle); back.id = 'toTitle'; back.addEventListener('click', () => location.reload());
      const end = make('p', 'fin', T.theEnd); end.insertAdjacentHTML('beforeend', FLOWER); foot.append(end, back); row.append(pic, c); el.replaceChildren(row, foot); el.hidden = false; left = 1.6;
    },
    playing: () => at < tune.length || left > -3, // ピアノを ひいて いる あいだ（のこりの ひびきまで）
    update(dt) {
      if (el.hidden) return; if ((bird -= dt) < 0) { bird = 9 + Math.random() * 8; sound('bird'); }
      if (at >= tune.length) left -= dt; if (at < tune.length && (left -= dt) < 0) { const i = tune[at++]; left = at === tune.length - 1 ? 0.7 : 0.5; if (i !== null) { sound('note', { i, vol: 0.55 }); if (at > 11 && at % 2) sound('note', { i: Math.max(0, i - 2), vol: 0.25 }); } }
    }
  };
}
