// 1階の 手もとの 絵：せの 高さの 表・はしら・かぎばこ。
import { T } from '../text/ja.js';
import { make, setText } from './closeup.js';
import { record as drawRecord, pole as drawPole, memo } from '../world/papers1.js';

const art = (w, h, draw, cls, label) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; c.className = cls; c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); draw(c.getContext('2d'), w, h); return c;
};
const tall = kids => kids.filter(k => k[0]).map(([n, cm]) => n + cm).join('、');
const paper = (w, h, draw, cls, label) => (el, api, close) => {
  const back = make('button', 'slip', T.shut); back.addEventListener('click', close); el.append(art(w, h, (g, w, h) => draw(g, w, h, api.kids), 'cardart ' + cls, label.replace('#', tall(api.kids)).replace('@', api.kids[4][1])), back);
  return { key(code) { if (['KeyE', 'Enter', 'Space'].includes(code)) close(); } };
};
export const record = paper(1000, 780, drawRecord, 'recordart', T.recordAlt);
export const pole = paper(400, 1200, drawPole, 'poleart', T.poleAlt);

export function keybox(el, api, close) {
  const v = api.v, head = make('p', 'say'), row = make('div', 'dials'), foot = make('div', 'foot'), pull = make('button', 'slip', T.open), back = make('button', 'slip', T.back);
  pull.id = 'boxPull'; let at = 0, seen = v.wrong, shown = 0;
  const nums = v.dial.map((_, i) => {
    const d = make('div', 'dial'), up = make('button', 'turn up'), n = make('b', 'num'), down = make('button', 'turn down');
    up.setAttribute('aria-label', T.dialUp); down.setAttribute('aria-label', T.dialDown);
    up.addEventListener('click', () => { shown = 0; api.turn(i, 1); }); down.addEventListener('click', () => { shown = 0; api.turn(i, -1); });
    d.append(up, n, down); row.append(d); return n;
  });
  pull.addEventListener('click', () => api.pull()); back.addEventListener('click', close); foot.append(pull); if (api.sheets && api.sheets()) { const k = make('button', 'slip', T.kasaneOpen); k.id = 'kasaneGo'; k.addEventListener('click', api.openSheets); foot.append(k); } foot.append(back);
  el.append(head, art(900, 330, (g, w, h) => memo(g, w, h, api.hard, api.inner()), 'cardart memoart', (api.inner() ? T.boxMemoInner : api.hard ? T.boxMemoHard : T.boxMemo).join('、')), row, foot);
  return {
    update(dt) {
      if (v.wrong > seen) { seen = v.wrong; shown = 3; } shown -= dt; nums.forEach((n, i) => setText(n, String(v.dial[i])));
      setText(head, v.open ? T.boxOpen : shown > 0 ? T.boxWrong : T.boxTitle); foot.style.visibility = v.open ? 'hidden' : '';
    },
    // 数字キーは 左から じゅんに 入る
    key(code) { const m = /^(?:Digit|Numpad)([0-9])$/.exec(code); if (m) { shown = 0; api.set(at, +m[1]); at = (at + 1) % 3; } else if (code === 'Enter' || code === 'KeyE') api.pull(); }
  };
}
