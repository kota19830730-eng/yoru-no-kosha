// おばけ図かんの ページ（ノートの つづき・題の 画面からも 開く）。左に 写真、右に くわしい こと。写真は tools/zukan.js で 撮った もの。
import { T } from '../text/ja.js';
import { write, inkWidth } from '../world/ink.js';
import { SCARES } from '../core/zukan.js';
import { make, FLOWER } from './closeup.js';

const photo = (id, name) => { const i = make('img'); i.src = 'img/zukan/' + id + '.jpg'; i.alt = name; i.draggable = false; return i; };
// けいせんの 上に 手書きの メモ。truth＝わけを 知った：うわさに 線を 引いて、赤えんぴつで「ほんとうは…」
function memo(all, truth) {
  const lines = truth ? [all[0], T.zukanTruth, ...truth] : all;
  const w = 430, s = 25, c = make('canvas', 'zmemo'), g = c.getContext('2d'); c.width = w * 2; c.height = (lines.length * 41 + 8) * 2; g.scale(2, 2); c.setAttribute('role', 'img'); c.setAttribute('aria-label', lines.join('。'));
  lines.forEach((l, i) => { const y = 22 + i * 41; g.strokeStyle = 'rgba(134,167,141,.9)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, y + 18); g.lineTo(w, y + 18); g.stroke(); g.fillStyle = !truth ? '#23262b' : i ? '#a8321f' : '#4d483d'; write(g, l, !i ? 58 : truth && i > 1 ? 30 : 4, y, s, { seed: 9 + i * 4 + l.length, wild: 0.45, align: 'left' });
    if (!i) write(g, T.zukanRumor, 2, y + 4, 16, { seed: 4, wild: 0.4, align: 'left' });
    if (truth && !i) { const e = 62 + inkWidth(l, s); g.strokeStyle = '#a8321f'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(54, y + 4); g.bezierCurveTo(54 + (e - 54) * 0.3, y - 4, 54 + (e - 54) * 0.7, y + 7, e, y); g.stroke(); } });
  return c;
}

// ノートの 下の 見出し。now＝いまの ページ、go(ページ)
export function tabs(zukan, now, go, close, { note = true, more = [], only = false } = {}) {
  const foot = make('div', 'ztabs');
  for (const page of only ? [] : [...(note ? ['note'] : []), 'ghosts', 'scares']) {
    const b = make('button', 'slip' + (page === now ? '' : ' off'), T.zukanTabs[page]); b.dataset.page = page; if (page === now) b.setAttribute('aria-current', 'page'); else b.addEventListener('click', () => go(page));
    if (page !== 'note' && page !== now && zukan.freshIn(page)) b.append(make('i', 'znew', T.zukanNew)); foot.append(b);
  }
  const back = make('button', 'slip', T.shut); back.addEventListener('click', close); foot.append(...more, back); return foot;
}
const title = (text, n, all) => { const h = make('h2', '', text), s = make('small', '', T.zukanCount.replace('#', n).replace('#', all)); if (n >= all) h.insertAdjacentHTML('beforeend', FLOWER); h.append(s); return h; };

export function zukanPage(el, { zukan, page, go, note = true, scare = true, sound = () => {} }, close) {
  const GHOSTS = zukan.page(), book = make('div', 'zbook ' + page + (zukan.extra() ? ' nine' : '')), leave = f => (...a) => { zukan.looked(page); f(...a); };
  if (page === 'ghosts') {
    const left = make('div', 'zleft'), grid = make('div', 'zgrid'), right = make('div', 'zright');
    const show = (id, i) => {
      cards.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const t = T.zukan[id], met = zukan.met(id), pic = make('div', 'zbig' + (met ? '' : ' no')); pic.append(met ? photo(id, t.name) : make('b', '', '？')); if (met && zukan.friend(id)) pic.append(make('i', 'zfriend', T.zukanFriend));
      const facts = make('div', 'zfacts'), dl = make('dl'); facts.append(make('h3', '', met ? t.name : '？？？'), dl);
      for (const [k, v] of met ? [[T.zukanWhere, t.where], [T.zukanSound, t.sound], [T.zukanTimes, T.zukanNights.replace('#', met)]] : [[T.zukanWhere, t.where.split('の')[0]]]) dl.append(make('dt', '', k), make('dd', '', v));
      const top = make('div', 'ztop'); top.append(pic, facts); right.replaceChildren(top, met ? memo(t.memo, zukan.knows(id) && t.truth) : make('p', 'zhint', id === 'watcher' && !scare ? T.zukanScareOnly : t.hint));
    };
    const cards = GHOSTS.map((id, i) => {
      const met = zukan.met(id), b = make('button', 'zcard' + (met ? '' : ' no')); b.dataset.id = id; b.append(met ? photo(id, '') : make('i', 'zq', '？'), make('b', '', met ? T.zukan[id].name : '？？？')); if (zukan.isFresh('g_' + id)) b.append(make('i', 'znew', T.zukanNew));
      b.addEventListener('click', () => { show(id, i); sound('page'); }); return b;
    });
    grid.append(...cards); left.append(title(T.zukanTabs.ghosts, zukan.ghosts() + zukan.extra(), 8), grid); book.append(left, right);
    const first = Math.max(0, [GHOSTS.findIndex(id => zukan.isFresh('g_' + id)), GHOSTS.findIndex(id => zukan.met(id))].find(i => i >= 0) ?? 0); show(GHOSTS[first], first);
  } else {
    const grid = make('div', 'zgrid'); grid.append(...SCARES.map(id => {
      const n = zukan.seen(id), c = make('div', 'zcard' + (n ? '' : ' no')); c.dataset.id = id; c.append(n ? photo(id, '') : make('i', 'zq', '？'), make('b', '', n ? T.zukanScares[id] : T.zukanYet)); if (n) c.append(make('em', '', T.zukanSaw)); return c;
    }));
    book.append(title(T.zukanTitle2, zukan.scares(), SCARES.length), grid, make('p', 'zfoot', scare ? T.zukanFoot : T.zukanFootMild));
  }
  el.replaceChildren(book, tabs(zukan, page, leave(go), leave(close), { note }));
  const cards = [...book.querySelectorAll('button.zcard')];
  return { key(code) {
    if (code === 'KeyE') { leave(close)(); return; } const m = /^(?:Digit|Numpad)([1-9])$/.exec(code), at = cards.findIndex(c => c.getAttribute('aria-pressed') === 'true'), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[code], to = m ? m[1] - 1 : d ? at + d : -1; if (cards[to]) cards[to].click();
  }, leave: () => zukan.looked(page) };
}
