// 手もとの 大きな絵：ピアノの けんばん・人体もけいの おなか・ななふしぎ ノート。
// 正解の 判定は mysteries が する。ここは 見せて、おした ことを つたえるだけ。
import { T } from '../text/ja.js';
import { FIRST } from '../mysteries/piano.js';
import { PARTS, SHAPES, SLOTS, shapeOf } from '../mysteries/jintai.js';
import { card, shelf, sketch } from './closeup2.js';
import { record, pole, keybox } from './closeup3.js';
import { write } from '../world/ink.js';
import { nametag, mirror } from './closeup4.js';
import { give, kasane } from './closeup5.js';
import { nameplate } from './closeup6.js';
import { meibo } from './closeup7.js';
import { duet, odoru, egao, ehon } from './closeup8.js';
import { zukanPage, tabs } from './zukan.js';

export const pathOf = s => s.path.map(([c, ...p]) => c + p.join(' ')).join('') + 'Z';
export const make = (tag, cls, text) => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text;
  if (tag === 'button') e.type = 'button'; return e;
};
export const setText = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const onEnter = (e, run) => e.addEventListener('keydown', k => { if (k.code !== 'Enter' && k.code !== 'Space') return; k.preventDefault(); if (!k.repeat) run(); });

// ---- がくふ。高さは 0＝ド〜7＝高いド。mine＝ひろった 半分（ひいた 音に 赤えんぴつの まる）
function staff(seq, blur = [], width = 252) {
  const y = i => 78 - i * 6, x0 = width < 252 ? 34 : 42;
  const lines = [18, 30, 42, 54, 66].map(v => `<path d="M14 ${v}h${width - 28}" opacity=".7"/>`).join('');
  return lines + seq.map((i, n) => {
    const x = x0 + n * 43, Y = y(i);
    const word = blur.includes(n)
      ? `<path d="M${x - 12} 103c8-7 20-5 25 1s-3 13-13 12-19-7-12-13" fill="#6d6658" stroke="none" opacity=".75"/>`
      : `<text x="${x}" y="112">${T.keyNames[i]}</text>`;
    return `<g class="n"><path class="ring" d="M${x - 17} ${Y + 2}c-1-15 14-20 24-15s15 20 3 27-27 1-26-14"/>${i ? '' : `<path d="M${x - 13} 78h26"/>`}` +
      `<ellipse cx="${x}" cy="${Y}" rx="7.5" ry="5.4" transform="rotate(-18 ${x} ${Y})" fill="#23262b"/><path d="M${x + 6.6} ${Y - 2}v-30" stroke-width="2.2"/>${word}</g>`;
  }).join('');
}

// むずかしい：3まいに やぶれた がくふ。2まい えらぶと 入れかわる
function tornSheets(api) {
  const v = api.v, sheet = make('div', 'sheet torn'); let chosen = -1; const head = make('div'); head.innerHTML = `<svg viewBox="0 0 252 128" class="half a" fill="none" stroke="#23262b" stroke-width="1.3">${staff(FIRST)}</svg>`;
  sheet.append(head.firstChild); const slots = [0, 1, 2].map(at => { const b = make('button', 'half piece'); b.addEventListener('click', () => { if (chosen < 0) chosen = at; else { if (chosen !== at) api.swap(chosen, at); chosen = -1; } draw(); }); sheet.append(b); return b; });
  function draw() {
    slots.forEach((b, at) => {
      const n = v.order[at], has = api.has(n); b.classList.toggle('on', chosen === at); b.classList.toggle('none', !has); b.dataset.n = n; if (!has) { b.textContent = T.pianoBlank; return; }
      b.innerHTML = `<svg viewBox="0 0 154 128" fill="none" stroke="#23262b" stroke-width="1.3">${staff(api.pieces[n].notes, api.pieces[n].blur, 154)}</svg>`;
    });
  }
  draw();
  return { sheet, mark() { for (const b of slots) [...b.querySelectorAll('.n')].forEach((e, i) => e.classList.toggle('ok', +b.dataset.n * 3 + i < v.input.length)); } };
}

function piano(el, api, close) {
  const v = api.v, head = make('p', 'say', T.pianoTitle), sheet = make('div', 'sheet'), board = make('div', 'keys'), foot = make('div', 'foot');
  const half = (c, s) => `<svg viewBox="0 0 252 128" class="half ${c}" fill="none" stroke="#23262b" stroke-width="1.3">${s}</svg>`;
  const torn = api.hard && tornSheets(api);
  if (!torn) sheet.innerHTML = half('a', staff(FIRST)) + half('b', staff(api.tune.last, [api.tune.hidden]));
  const keys = T.keyNames.map((name, i) => {
    const b = make('button', 'key'); b.append(make('span', '', name));
    b.addEventListener('pointerdown', e => { e.preventDefault(); api.press(i); }); onEnter(b, () => api.press(i));
    return b;
  });
  board.append(...keys);
  for (const i of [0, 1, 3, 4, 5]) { const s = make('i', 'sharp'); s.style.left = (i + 1) * 12.5 + '%'; board.append(s); }
  const listen = make('button', 'slip', T.pianoListen), back = make('button', 'slip', T.back);
  listen.addEventListener('click', () => api.listen()); back.addEventListener('click', close);
  foot.append(listen, back); el.append(head, torn ? torn.sheet : sheet, board, foot);
  const notes = [...sheet.querySelectorAll('.b .n')]; let seen = v.wrong, before = 0;
  return {
    update() {
      keys.forEach((b, i) => b.classList.toggle('on', v.keys[i] > 0.35));
      if (torn) torn.mark(); notes.forEach((n, i) => n.classList.toggle('ok', i < v.input.length));
      if (v.input.length > before) seen = v.wrong; before = v.input.length;
      setText(head, api.missing() ? T.pianoLack.replace('#', api.missing()) : v.wrong > seen ? api.hard ? T.pianoWrongHard : T.pianoWrong : v.input.length > 1 ? T.pianoGood : api.hard ? T.pianoHard : T.pianoTitle);
      foot.style.visibility = v.finishing ? 'hidden' : '';
    },
    key(code) { const m = /^(?:Digit|Numpad)([1-8])$/.exec(code); if (m) api.press(m[1] - 1); }
  };
}

function jintai(el, api, close) {
  const v = api.v, head = make('p', 'say', T.jintaiTitle), row = make('div', 'bench'), box = make('div', 'torso'), side = make('div', 'side'), tray = make('div', api.hard ? 'tray many' : 'tray'), back = make('button', 'slip', T.back);
  let chosen = null, miss = 0, wrong = v.wrong, badColor = 0;
  const slotSvg = p => {
    const d = pathOf(SHAPES[p]);
    return `<g class="slot" data-p="${p}" transform="translate(${SLOTS[p]})" role="button" tabindex="0" aria-label="${T.parts[p]}"><rect x="-56" y="-50" width="112" height="100" fill="transparent"/>` +
      `<path class="hole" d="${d}"/><path class="fill" fill="${SHAPES[p].color}" d="${d}"/><text y="5">${T.parts[p]}</text></g>`;
  };
  box.innerHTML = '<svg viewBox="-34 -34 268 330"><path d="M100-30H28C-10-26-22 0-24 40L-14 270C-10 290 0 294 20 294H100Z" fill="#e8d3b0"/><path d="M100-30h72c38 4 50 30 52 70l-10 230c-4 20-14 24-34 24h-80Z" fill="#cf8f7a"/>' +
    '<path d="M6 8C40-6 160-6 194 8c8 60 6 180-4 246-40 14-140 14-180 0C0 188-2 68 6 8Z" fill="#332c2c"/>' + PARTS.map(slotSvg).join('') + '</svg>';
  const slots = [...box.querySelectorAll('.slot')];
  function draw() {
    tray.replaceChildren(...api.held().map(p => {
      const b = make('button', 'part' + (chosen === p ? ' on' : '')); b.dataset.p = p; b.setAttribute('aria-label', T.parts[shapeOf(p)] + (api.hard ? '・' + T.colors[api.colorName(p)] : ''));
      b.innerHTML = `<svg viewBox="-54 -50 108 100"><path fill="${api.color(p)}" d="${pathOf(SHAPES[shapeOf(p)])}"/></svg>`; if (api.hard) b.append(make('span', '', T.colors[api.colorName(p)]));
      b.addEventListener('click', () => { chosen = p; miss = 0; draw(); }); return b;
    }));
    slots.forEach(s => { const f = v.fill[s.dataset.p]; s.classList.toggle('in', v.placed.has(s.dataset.p)); if (f) s.querySelector('.fill').setAttribute('fill', api.color(f)); }); box.classList.toggle('aim', !!chosen);
  }
  const put = p => { if (v.placed.has(p) && api.takeOut(p)) { draw(); return; } if (!chosen || v.placed.has(p)) return; if (api.place(chosen, p)) { chosen = null; miss = 0; } else miss = 2.6; draw(); };
  for (const s of slots) { s.addEventListener('click', () => put(s.dataset.p)); onEnter(s, () => put(s.dataset.p)); }
  back.addEventListener('click', close); side.append(tray, back); row.append(box, side); el.append(head, row); draw();
  return {
    update(dt) { if (miss > 0) miss -= dt; if (badColor > 0) badColor -= dt; if (v.wrong !== wrong) { wrong = v.wrong; badColor = 5; draw(); } setText(head, badColor > 0 ? T.jintaiColor : miss > 0 ? T.jintaiWrong : !api.held().length && v.placed.size < PARTS.length ? T.jintaiEmpty : api.hard ? T.jintaiHard : T.jintaiTitle); },
    key(code) { const m = /^Digit([1-7])$/.exec(code), p = m && api.held()[m[1] - 1]; if (p) { chosen = p; draw(); } }
  };
}

// ---- ノート。とけた ふしぎには 赤えんぴつの 花まる
export const FLOWER = '<svg class="maru" viewBox="0 0 64 64" fill="none" stroke="#b9472f" stroke-width="2.6" stroke-linecap="round"><path d="M33 32c2-4-5-6-7-1s4 10 10 7 7-13-1-17-19 3-17 14 14 17 23 11"/><path d="M43 18c4-9 15-4 10 5 9 0 10 11 1 13 5 8-4 15-11 9-1 9-13 10-15 1-7 6-16-2-11-9-9-2-8-13 1-13-5-9 6-15 11-7 2-9 13-8 14 1"/></svg>';
const STAR = '<svg class="star" viewBox="0 0 64 64" fill="none" stroke="#b9472f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 57 31 7l17 51L6 25l53-1-46 34"/></svg>';
// 7行目が かわる 山場では、下の ボタンは「とじる」だけ
function note(el, { done, known, seven, eighth, star, hint, lost = [], asks: wish, leaves }, close, sound, more) {
  const book = make('div', 'book'), list = make('ol'), asks = []; book.append(make('h2', '', T.noteTitle)); if (star) book.firstChild.insertAdjacentHTML('beforeend', STAR);
  T.noteLines.forEach((line, i) => {
    const t = i === 6 || i < known ? line : null;
    const li = make('li', !t ? 'blur' : i === 6 ? 'last' : '', i === 6 && seven ? '' : t || T.noteBlur);
    if (i === 6 && seven) { li.classList.add('seven'); li.append(make('s', '', line), make('b', 'fresh', T.noteSeven)); }
    if (seven && i < 6) { const c = make('canvas', 'word'), g = c.getContext('2d'); c.width = 520; c.height = 60; g.fillStyle = ['#2f4468', '#7d3426', '#3a5a48'][i % 3]; write(g, T.noteWords[i], 4, 30, 44, { seed: 31 + i * 7, wild: [0.3, 0.8, 0.6][i % 3], align: 'left' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.noteWords[i]); li.append(c); }
    if (done[i]) { li.classList.add('done'); li.insertAdjacentHTML('beforeend', FLOWER); } list.append(li);
  });
  if (eighth) { const li = make('li', 'eight'), c = make('canvas', 'word'), g = c.getContext('2d'); c.width = 520; c.height = 60; g.fillStyle = '#5f7f45'; write(g, T.noteEight, 4, 30, 46, { seed: 83, wild: 0.7, align: 'left' }); c.setAttribute('role', 'img'); c.setAttribute('aria-label', T.noteEight); li.append(c); list.append(li); }
  book.append(list, make('p', 'end', seven ? T.noteFootSeven : lost.length ? T.noteLost + lost.map(w => T.lostWho[w]).join('、') : T.noteFoot)); if (!seven && (wish || leaves)) book.append(make('p', 'end wish', [wish && T.noteAsks.replace('#', wish[0]).replace('#', wish[1]), leaves && T.noteLeaves.replace('#', leaves[0]).replace('#', leaves[1])].filter(Boolean).join('　'))); if (hint) { const h = make('button', 'slip', T.hint); h.id = 'askHint'; h.addEventListener('click', hint); asks.push(h); } el.append(book, tabs(more.zukan, 'note', more.go, close, { more: asks, only: seven }));
  return { key(code) { if (code === 'KeyH' && hint) hint(); else if (code === 'KeyE' || code === 'Enter' || code === 'Space') close(); } };
}

// 図かん。ノートの ページを めくって 開く（more.go が ページを かえる）
const zukan = (el, api, close, sound, more) => zukanPage(el, { ...more, page: api.page, scare: more.scare(), sound }, close);
const VIEWS = { zukan, piano, jintai, note, card, shelf, sketch, record, pole, keybox, nametag, mirror, give, kasane, nameplate, meibo, duet, odoru, egao, ehon };
export function createCloseup(el, { onChange, sound, zukan: book, scare = () => true }) {
  let view = null, born = 0, noteApi = null;
  const more = { zukan: book, scare, go: page => page === 'note' ? me.open('note', noteApi) : me.open('zukan', { page }) };
  const me = {
    isOpen: () => !!view,
    open(kind, api) { if (kind === 'note') noteApi = api; el.replaceChildren(); el.className = kind; view = VIEWS[kind](el, api, me.close, sound, more); born = performance.now(); el.hidden = false; onChange(true); sound('page'); },
    close() { if (!view) return; if (view.leave) view.leave(); view = null; el.hidden = true; el.replaceChildren(); onChange(false); },
    update(dt) { if (view && view.update) view.update(dt); },
    // 開いた キーで そのまま とじないように 少し 待つ
    key(code) { if (view && view.key && performance.now() - born > 250) view.key(code); }
  };
  return me;
}
