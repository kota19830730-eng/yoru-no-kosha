// さいしょの 画面・ひとやすみ・こわさと 音の せってい。
import { T } from '../text/ja.js';
import { titleSvg } from './titleArt.js';
import { make } from './closeup.js';
import { zukanPage } from './zukan.js';
import { createInstall } from './install.js';
import { howto } from './renshu.js';
import { loadSave, isClear, isEighth, loadSetting, storeSetting, SETTING } from '../core/save.js';

const $ = id => document.getElementById(id);
// 行ごとの えらぶ物 と なかみの 値
const VALUES = { scare: [true, false], bright: [false, true], speed: [0, 1, 2], sound: [true, false] };

// onStart(e, again)＝はじめる・つづける。onChange＝せっていが かわった
export function createTitle({ touch, onStart, onChange, kept = () => false, zukan, sound }) {
  const menu = $('menu'), go = $('go'), again = $('again'), setting = $('setting'), top = $('top'), album = $('album'), put = $('install'), sheet = $('sheet');
  const saved = loadSetting(), options = saved || { ...SETTING }; let known = !!saved, from = null, resting = false;
  const changed = () => { known = true; storeSetting(options); onChange(options); };
  const shut = () => { sheet.hidden = true; if (from) from.focus({ preventScroll: true }); from = null; };
  function show(cls, title, body, by) { from = by; sheet.className = cls; const page = make('div', 'page'); page.append(make('h2', '', title), ...body); page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', title); sheet.replaceChildren(page); sheet.hidden = false; page.querySelector('button').focus({ preventScroll: true }); }

  function settings() {
    const rows = Object.entries(T.settingRows).map(([k, [name, words]]) => {
      const row = make('div', 'pick'), buttons = words.map((w, i) => { const b = make('button', '', w); b.dataset.k = k + i; b.addEventListener('click', () => { options[k] = VALUES[k][i]; changed(); mark(); }); return b; });
      const mark = () => buttons.forEach((b, i) => b.setAttribute('aria-pressed', options[k] === VALUES[k][i])); mark(); row.append(make('span', '', name), ...buttons); return row;
    });
    const close = make('button', 'slip', T.shut); close.id = 'sheetShut'; close.addEventListener('click', shut); show('rows', T.settingTitle, [...rows, close], setting);
  }
  // 2つの 紙から 1つ えらぶ
  function pickOne(by, title, ways, ids, foot, pick) {
    const two = make('div', 'two'); ways.forEach(([name, text], i) => {
      const b = make('button', 'way'); b.id = ids[i]; b.append(make('b', '', name), ...text.split('\n').map(s => make('span', '', s)));
      b.addEventListener('click', e => { from = null; shut(); pick(e, i); }); two.append(b);
    });
    show('ways', title, [two, make('p', '', foot)], by);
  }
  // はじめての とき だけ こわさ、はじめから なら いつも むずかしさを えらんでから はじめる
  const level = by => pickOne(by, T.levelTitle, T.levels, ['easyWay', 'hardWay'], T.levelFoot, (e, i) => onStart(e, true, !!i));
  const begin = again => e => {
    if (resting) return onStart(e, false);
    const by = e.currentTarget, next = x => again || !loadSave() ? level(by) : onStart(x, false);
    if (known) next(e); else pickOne(by, T.chooseTitle, T.choose, ['normal', 'mild'], T.chooseFoot, (x, i) => { options.scare = !i; options.bright = !!i; changed(); next(x); });
  };
  go.addEventListener('click', begin(false)); again.addEventListener('click', begin(true)); again.textContent = T.again;
  setting.textContent = T.setting; setting.addEventListener('click', settings);
  // ひとやすみ から はじめの ページへ。kept()＝いま 遊んだ ぶんが のこっているか
  top.textContent = T.toTop; top.addEventListener('click', () => pickOne(top, T.topTitle, [[T.topWays[0][0], kept() ? T.topWays[0][1] : T.topLose], T.topWays[1]], ['topYes', 'topNo'], T.topFoot, (e, i) => i ? onStart(e, false) : location.reload()));
  // 題の 画面から 図かんを 見る
  const look = page => { from = album; sheet.className = 'zsheet'; zukanPage(sheet, { zukan, page, go: look, note: false, scare: options.scare }, shut); sheet.hidden = false; };
  album.textContent = T.zukanTabs.ghosts; album.addEventListener('click', () => look('ghosts'));
  // あそび方（絵の ついた 紙）
  const how = $('howto'); how.textContent = T.howto; how.addEventListener('click', () => { const all = make('div', 'howall'); all.append(...howto(touch)); const close = make('button', 'slip', T.shut); close.id = 'sheetShut'; close.addEventListener('click', shut); show('asobi', T.howto, [all, close], how); });
  // ホーム画面に 入れる
  const install = createInstall(() => { put.hidden = resting || !install.can(); });
  put.textContent = T.install; put.addEventListener('click', () => { if (install.ask()) return; const close = make('button', 'slip', T.shut); close.id = 'sheetShut'; close.addEventListener('click', shut); show('how', T.installTitle, [...install.ways().map(s => make('p', 'step', s)), make('p', '', T.installFoot), close], put); });
  sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !sheet.hidden) shut(); });

  return {
    options,
    show(paused) {
      resting = paused;
      menu.hidden = false; menu.classList.toggle('paused', paused); sheet.hidden = true;
      if (paused) $('title').textContent = T.paused; else $('title').innerHTML = titleSvg(document.title, true);
      const back = !paused && !!loadSave(); $('reading').textContent = paused ? '' : isEighth() ? T.titleEight : isClear() ? T.titleFour : '';
      $('help').replaceChildren(...(touch ? T.helpTouch : T.helpPC).flatMap(([k, t]) => [make('dt', '', k), make('dd', '', t)]));
      go.textContent = paused ? T.resume : back ? T.goOn : T.start; again.hidden = !back; top.hidden = !paused; album.hidden = paused || !zukan.any(); put.hidden = paused || !install.can();
    },
    hide() { menu.hidden = true; sheet.hidden = true; }
  };
}
