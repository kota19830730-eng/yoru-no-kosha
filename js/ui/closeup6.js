// 4階の 名ふだ：3つの あなに、見つけた 字を おいて 名前を よぶ。正しいかは mysteries/yotsuba.js が きめる。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { FUDA, KANA } from '../mysteries/yotsuba.js';
import { write } from '../world/ink.js';
import { clover } from '../world/textures.js';

const art = (w, h, cls, draw) => { const c = make('canvas', cls); c.width = w; c.height = h; draw(c.getContext('2d')); c.setAttribute('aria-hidden', 'true'); return c; };
const letter = id => art(200, 200, '', g => { g.fillStyle = '#1c1b1e'; write(g, KANA[id], 108, 108, 140, { seed: FUDA.indexOf(id) + 5, wild: 0.5, drip: 0.2, brush: true }); g.fillStyle = '#8c3426'; write(g, String(FUDA.indexOf(id) + 1), 32, 38, 50, { seed: FUDA.indexOf(id) + 1, wild: 0.4 }); });

export function nameplate(el, api, close) {
  const v = api.v, head = make('p', 'say', T.plateTitle), plate = make('div', 'plate8'), tray = make('div', 'fudas'), foot = make('div', 'foot'), call = make('button', 'slip', T.plateCall), back = make('button', 'slip', T.back); let wrong = v.wrong, miss = 0, drawn = '';
  const slots = [0, 1, 2].map(i => { const b = make('button', 'hole8'); b.addEventListener('click', () => api.clear(i)); plate.append(b); return b; }); plate.append(art(200, 270, 'clover8', g => clover(g, 98, 116, 1.05, '#5f7f55', 5)));
  const say = () => api.call(); call.addEventListener('click', say); back.addEventListener('click', close); foot.append(call, back); el.append(head, plate, tray, foot);
  function draw() {
    slots.forEach((b, i) => { const id = v.slots[i]; b.replaceChildren(...(id ? [letter(id)] : [])); b.classList.toggle('in', !!id); b.setAttribute('aria-label', id ? KANA[id] : T.plateSlot); });
    tray.replaceChildren(...api.held().map(id => { const b = make('button', 'fuda8'); b.dataset.id = id; b.setAttribute('aria-label', KANA[id]); b.append(letter(id)); b.addEventListener('click', () => api.put(id)); return b; }));
  }
  return {
    update(dt) {
      const now = v.slots.join() + '|' + v.called; if (now !== drawn) { drawn = now; draw(); }
      if (v.wrong !== wrong) { wrong = v.wrong; miss = 5; } if (miss > 0) miss -= dt; if (v.slots.length) miss = 0;
      setText(head, v.called ? T.plateRight : miss > 0 ? T.plateWrong : v.slots.length > 2 ? T.plateReady : T.plateTitle); call.disabled = v.called || v.slots.length < 3; foot.style.visibility = v.called ? 'hidden' : ''; plate.classList.toggle('right', v.called);
    },
    key(code) { const m = /^(?:Digit|Numpad)([1-3])$/.exec(code); if (m) api.put(FUDA[m[1] - 1]); else if (code === 'Backspace' && v.slots.length) api.clear(v.slots.length - 1); else if (code === 'Enter') say(); }
  };
}
