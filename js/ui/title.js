// さいしょの 画面・ひとやすみ・こわさと 音の せってい。
import { T } from '../text/ja.js';
import { titleSvg } from './titleArt.js';
import { make } from './closeup.js';
import { loadSave, isClear, loadSetting, storeSetting, SETTING } from '../core/save.js';

const $ = id => document.getElementById(id);
// 行ごとの えらぶ物 と なかみの 値
const VALUES = { scare: [true, false], bright: [false, true], speed: [0, 1, 2], sound: [true, false] };

// onStart(e, again)＝はじめる・つづける。onChange＝せっていが かわった
export function createTitle({ touch, onStart, onChange }) {
  const menu = $('menu'), go = $('go'), again = $('again'), setting = $('setting'), sheet = $('sheet');
  const saved = loadSetting(), options = saved || { ...SETTING }; let known = !!saved, from = null;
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
  // はじめての とき だけ、こわさを えらんでから はじめる
  function choose(by, start) {
    const two = make('div', 'two'); T.choose.forEach(([name, text], i) => {
      const b = make('button', 'way'); b.id = i ? 'mild' : 'normal'; b.append(make('b', '', name), ...text.split('\n').map(s => make('span', '', s)));
      b.addEventListener('click', e => { options.scare = !i; options.bright = !!i; changed(); from = null; shut(); start(e); }); two.append(b);
    });
    show('ways', T.chooseTitle, [two, make('p', '', T.chooseFoot)], by);
  }
  const begin = fresh => e => { if (known) onStart(e, fresh); else choose(e.currentTarget, x => onStart(x, fresh)); };
  go.addEventListener('click', begin(false)); again.addEventListener('click', begin(true)); again.textContent = T.again;
  setting.textContent = T.setting; setting.addEventListener('click', settings);
  sheet.addEventListener('click', e => { if (e.target === sheet) shut(); });
  addEventListener('keydown', e => { if (e.code === 'Escape' && !sheet.hidden) shut(); });

  return {
    options,
    show(paused) {
      menu.hidden = false; menu.classList.toggle('paused', paused); sheet.hidden = true;
      if (paused) $('title').textContent = T.paused; else $('title').innerHTML = titleSvg(document.title);
      const back = !paused && !!loadSave(); $('reading').textContent = paused ? '' : isClear() ? T.titleClear : T.titleReading;
      $('help').replaceChildren(...(touch ? T.helpTouch : T.helpPC).flatMap(([k, t]) => [make('dt', '', k), make('dd', '', t)]));
      go.textContent = paused ? T.resume : back ? T.goOn : T.start; again.hidden = !back;
    },
    hide() { menu.hidden = true; sheet.hidden = true; }
  };
}
