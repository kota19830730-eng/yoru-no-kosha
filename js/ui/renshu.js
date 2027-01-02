// はじめての 子の ための れんしゅう。説明の 紙を 読ませず、あそびながら 1つずつ おぼえる：見回す → 歩く → 調べる。
// できたら 赤えんぴつの 丸が ついて つぎへ。そのあとは、その ときに なったら 1回だけ 教える（TIPS）。1ど おぼえたら もう 出ない（yoru-renshu）。
import { T } from '../text/ja.js';
import { make } from './closeup.js';
import { loadKnown, storeKnown } from '../core/save.js';

const hand = (x, y, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-7 46c-9-8-17-15-21-22-3-6 3-10 8-6l9 8V-9c0-9 13-9 13 0v20c1-6 12-6 12 1v4c2-5 11-4 11 2v5c2-4 9-3 9 3v14c0 8-3 13-7 18z" fill="#f3e7cb" stroke="#33363c" stroke-width="3.4" stroke-linejoin="round"/></g>`;
const cap = (x, y, s, w = 26) => `<rect x="${x}" y="${y}" width="${w}" height="26" rx="4" fill="#f3e7cb" stroke="#33363c" stroke-width="3"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="16" font-weight="700" fill="#33363c" stroke="none">${s}</text>`;
const arrow = (x, y, a) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-13 0h24M4-8l9 8-9 8" stroke="#c23a30" stroke-width="4.4"/>`;
const svg = body => `<svg viewBox="0 0 140 92" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
// 絵：touch＝指、PC＝キーと マウス
export const PICS = {
  look: t => svg(t ? `${arrow(36, 22, 180)}${arrow(104, 22, 0)}${hand(70, 34)}` : `<path d="M52 30c0-22 36-22 36 0v30c0 22-36 22-36 0z" fill="#f3e7cb" stroke="#33363c" stroke-width="3.4"/><path d="M70 14v22" stroke="#33363c" stroke-width="3"/>${arrow(26, 46, 180)}${arrow(114, 46, 0)}`),
  walk: t => svg(t ? `<circle cx="70" cy="40" r="34" stroke="#33363c" stroke-width="3" stroke-dasharray="6 7"/>${arrow(70, 12, -90)}${hand(70, 36)}` : `${cap(57, 14, 'W')}${cap(28, 44, 'A')}${cap(57, 44, 'S')}${cap(86, 44, 'D')}`),
  act: t => svg(t ? `<g stroke="#33363c"><circle cx="56" cy="34" r="20" stroke-width="5" fill="#fff6da"/><path d="M71 49l17 17" stroke-width="9"/></g>${hand(100, 34, -14)}` : `${cap(50, 28, 'E', 40)}`),
  item: t => svg(`<path d="M44 20l10-10h28l10 10v56H44z" fill="#e6dcbd" stroke="#33363c" stroke-width="3.4"/><circle cx="68" cy="20" r="4.5" fill="#c23a30"/><path d="M56 38h24M56 50h24M56 62h15" stroke="#33363c" stroke-width="3"/>${t ? hand(104, 44, -18) : cap(100, 44, '1')}`),
  hide: () => svg(`<path d="M44 8h52v78H44z" fill="#8fa39b" stroke="#33363c" stroke-width="3.4"/><path d="M54 20h32M54 28h32M54 36h32M86 50v10" stroke="#33363c" stroke-width="3.4"/><circle cx="62" cy="28" r="3.4" fill="#33363c"/><circle cx="76" cy="28" r="3.4" fill="#33363c"/>`),
  rest: t => svg(t ? `<path d="M52 20v40M72 20v40" stroke="#33363c" stroke-width="10"/>${hand(104, 40, -18)}` : `${cap(44, 30, 'Esc', 52)}`)
};
const NEED = { look: 1.1, walk: 1.5, act: 1 }, STEPS = ['look', 'walk', 'act'];

// el＝紙を 出す 場所。fresh＝はじめから 遊ぶ とき
export function createRenshu(el, { touch, sound }) {
  const known = new Set(loadKnown()); let step = -1, got = 0, left = 0, wait = 0, tip = '', shown = '', good = 0;
  const words = k => T.renshu[touch ? 'touch' : 'pc'][k] || T.renshu.both[k];
  function draw(k) { if (k === shown) return; shown = k; el.hidden = !k; if (!k) return; const [a, b] = words(k), p = make('div', 'memo'); p.innerHTML = PICS[k](touch) + '<i class="ok"></i>'; const t = make('p'); t.append(make('b', '', a), make('span', '', b)); p.append(t); el.className = STEPS.includes(k) ? 'on ' + k : 'on tip'; el.replaceChildren(p); }
  const learn = k => { known.add(k); storeKnown([...known]); };
  return {
    begin() { step = known.has('act') ? STEPS.length : 0; got = 0; wait = 0.8; },
    get busy() { return step >= 0 && step < STEPS.length; },
    // calm＝ことばも 絵も 出て いない。turned・moved＝この コマで 見回した 角度・歩いた きょり、acted＝しらべた、near＝見て いる物、items＝もちものの 数
    update(dt, { calm, turned, moved, acted, near, items, floor, hide }) {
      if (step < 0) return; if (!calm) { draw(''); return; }
      if (good > 0) { if ((good -= dt) <= 0) { draw(''); wait = 0.35; if (++step >= STEPS.length) learn('act'); got = 0; } return; }
      if (wait > 0) { wait -= dt; return; }
      if (step < STEPS.length) { const k = STEPS[step]; draw(k); got += k === 'look' ? turned : k === 'walk' ? moved : acted ? 1 : 0; if (got >= NEED[k]) { good = 0.95; el.classList.add('good'); sound('kaki'); } return; }
      if (tip) { if ((left -= dt) <= 0) { draw(''); tip = ''; wait = 4; } return; }
      const next = !known.has('item') && items > 0 ? 'item' : !known.has('hide') && near === 'hide' && hide ? 'hide' : !known.has('rest') && floor < 3 ? 'rest' : ''; if (next) { tip = next; left = 7; learn(next); draw(next); sound('page'); }
    }
  };
}
// 題の 画面と ひとやすみの「あそび方」
export const howto = touch => ['look', 'walk', 'act', 'item', 'hide', 'rest'].map(k => { const [a, b] = T.renshu[touch ? 'touch' : 'pc'][k] || T.renshu.both[k], d = make('div', 'howone'); d.innerHTML = PICS[k](touch); d.append(make('b', '', a), make('span', '', b)); return d; });
