// もちもの。ひもの ついた 荷札として 左上に ならぶ。おすと せつめいが 出る。
import { T } from '../text/ja.js';

import { SHAPES } from '../mysteries/jintai.js';
import { pathOf } from './closeup.js';

export const ICONS = {
  maigo: '<path d="M10 14l30-7 5 24-30 7z"/><path d="M15 38c-6 0-7-6-3-8M15 38l30-7"/><path d="M22 22v.5M31 20v.5M23 29c4 1 8-1 10-4"/>',
  leaf: '<path d="M29 23c-3-6-12-8-11-13 1-4 8-4 11 1 3-5 10-5 11-1 1 5-8 7-11 13zM29 23c-6-3-8-12-13-11-4 1-4 8 1 11-5 3-5 10-1 11 5 1 7-8 13-11zM29 23c6-3 8-12 13-11 4 1 4 8-1 11 5 3 5 10 1 11-5 1-7-8-13-11z" stroke-width="2"/><path d="M29 23c1 9 1 14-3 21"/>',
  shiori: '<path d="M18 3h22v36l-11 6-11-6z"/><path d="M29 21c-2-4-8-5-7-9 1-3 5-2 7 1 2-3 6-4 7-1 1 4-5 5-7 9zM29 21c-4-2-5-1-7 1-2 3 1 6 4 4 1 4 5 4 6 0 3 2 6-1 4-4-2-2-3-3-7-1zM29 22v12" stroke-width="1.700"/>',
  hankachi: '<path d="M9 8l38-2 3 34-39 3z"/><path d="M15 14l27-1.500 2 21-27 2z" stroke-width="1.300" stroke-dasharray="3 3"/><path d="M35 32V21l6-1.500"/><circle cx="32.800" cy="32" r="2.400" fill="currentColor"/>',
  makura: '<path d="M8 12c12-5 30-5 42 0 3 8 3 16 0 25-12 4-30 4-42 0-3-9-3-17 0-25z"/><path d="M8 12l5 4M50 12l-5 4M8 37l5-4M50 37l-5-4" stroke-width="1.600"/>',
  efude: '<path d="M8 41l23-23 6 6-23 23z"/><path d="M31 18l5-5 6 6-5 5"/><path d="M36 13c4-5 8-8 14-9-1 6-4 11-8 15" fill="currentColor"/>',
  kami: '<path d="M9 13l31-5 4 30-31 4z"/><path d="M15 8l32 3-3 30" opacity=".55"/><path d="M20 20h10M20 20v8M30 28v7"/>',
  keyU: '<circle cx="17" cy="24" r="9"/><path d="M26 23h25v8m-7-8v6"/><path d="M12 28h4v-4h4v-4h3" stroke-width="1.800"/>',
  fuda: '<path d="M12 7l34-2 2 36-35 2z"/><path d="M18 13h4M20 13v7" stroke-width="1.800"/><path d="M24 24h14M31 17v18c-6 2-9-3-3-5 4-1 8 2 10 4"/>',
  get parts() { return `<g transform="translate(18 18) scale(.34)" stroke-width="7"><path d="${pathOf(SHAPES.heart)}"/></g><g transform="translate(41 30) scale(.34)" stroke-width="7"><path d="${pathOf(SHAPES.lungs)}"/></g>`; }, // closeup5 が この 表を 使う（読みこみが 輪に なる）ので、使う ときに 作る
  card: '<path d="M13 4h31v40H13z"/><path d="M18 13h21M18 21h21M18 29h15M18 37h9" stroke-width="1.600"/>',
  books: '<path d="M10 14l30-7 5 24-30 7z"/><path d="M15 38c-6 0-7-6-3-8M15 38l30-7M19 18l15-3"/>',
  note: '<path d="M12 5h32v38H12z"/><path d="M18 5v38M24 14h14v9H24z"/>',
  keyX: '<circle cx="17" cy="24" r="9"/><path d="M26 23h25v8m-7-8v6m-6-6v8"/><path d="M13 20l8 8m0-8l-8 8" stroke-width="1.8"/>',
  page: '<path d="M14 5h30v37l-6-4-6 5-7-4-6 4-5-3z"/><path d="M38 11v22M32 11v22M26 11v18M20 11v22" stroke-width="1.5"/>',
  keyB: '<circle cx="17" cy="24" r="9"/><circle cx="17" cy="24" r="3"/><path d="M26 23h24v7m-9-7v6"/>',
  sheet: '<path d="M12 6h34l-3 9 4 7-5 8 3 12H12z"/><path d="M17 15h22M17 20h22M17 25h21M17 30h21" stroke-width="1.3"/><path d="M24 31V17l9-2v13"/><ellipse cx="21.500" cy="31" rx="3.200" ry="2.400" fill="currentColor"/><ellipse cx="30.500" cy="28.500" rx="3.200" ry="2.400" fill="currentColor"/>'
};

export function createItems(el, { onPick }) {
  return {
    // bag：[{ id, count }]
    draw(bag) {
      el.replaceChildren(...bag.map(({ id, count }, i) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'tag'; b.setAttribute('aria-label', T.items[id].name);
        b.innerHTML = `<svg viewBox="${id.startsWith('key') ? '5 11 49 28' : '0 0 58 48'}" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${ICONS[id]}</svg>`;
        if (count > 1 || id === 'parts') { const n = document.createElement('b'); n.textContent = '×' + count; b.append(n); }
        const name = document.createElement('span'); name.textContent = T.items[id].name.replace(' ', '\n'); b.append(name);
        b.addEventListener('click', () => { b.blur(); onPick(i); });
        return b;
      }));
    }
  };
}
