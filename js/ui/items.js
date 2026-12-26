// もちもの。ひもの ついた 荷札として 左上に ならぶ。おすと せつめいが 出る。
import { T } from '../text/ja.js';

import { SHAPES } from '../mysteries/jintai.js';
import { pathOf } from './closeup.js';

const ICONS = {
  parts: `<g transform="translate(18 18) scale(.34)" stroke-width="7"><path d="${pathOf(SHAPES.heart)}"/></g><g transform="translate(41 30) scale(.34)" stroke-width="7"><path d="${pathOf(SHAPES.lungs)}"/></g>`,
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
