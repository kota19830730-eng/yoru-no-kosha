import { NIGHTS } from './kasane.js';
// 先生の へやの かぎばこ。番ごうは「名前の ない 子の せの 高さ」（ほけん室の 表と はしらで わかる）。
// 夜ごとに かわる。heights＝高い じゅんに 5人（さいごが 名前の ない 子。はしらの めもりは 113〜138、2cm いじょう はなす）、umbrellas＝げんかんの かさ
const NAMES = ['だいち', 'ひな', 'そら', 'りく', null];
// kids＝せの 高さの 表。名前が null の 子だけ、数字も にじんで 読めない（はしらに のこっている）
// hard＝むずかしい：げんかんの かさの 数・せの 高さ 1ばんと 2ばんの ちがい・名前の ない 子の さいごの 数字
export const BOXES = [[[134, 131, 128, 126, 117], 5], [[136, 132, 129, 125, 119], 3], [[133, 127, 124, 122, 115], 4], [[137, 129, 127, 123, 118], 6]].map(([heights, umbrellas]) => {
  const code = [...String(heights[4])].map(Number); return { kids: NAMES.map((n, i) => [n, heights[i]]), umbrellas, code, hard: [umbrellas, heights[0] - heights[1], code[2]] };
});

export function createKeybox(g) {
  const s = g.state, hard = s.is('hard'), inner = () => hard && s.is('box1'), set = BOXES[s.nazo.box], code = () => inner() ? NIGHTS[s.nazo.kami].inner : hard ? set.hard : set.code, v = { dial: [0, 0, 0], wrong: 0, open: s.is('box') };
  const api = {
    reveal: end => end(), // ふたが 開く 見せ場（floor1events が 入れる）
    v, hard, inner, code, kids: set.kids, isSolved: () => s.is('box'),
    turn(i, by) { if (v.open) return; v.dial[i] = (v.dial[i] + by + 10) % 10; g.sound('dial'); },
    set(i, n) { if (v.open) return; v.dial[i] = n; g.sound('dial'); },
    // あける。ちがっても なにも なくならない
    pull() {
      if (v.open) return false;
      if (v.dial.join('') !== code().join('')) { v.wrong++; g.sound('locked'); return false; }
      if (hard && !inner()) { v.dial = [0, 0, 0]; s.set('box1'); g.sound('unlock'); g.solved('box1'); return true; } // 1つ目の ふた。つぎは かさねた 紙の 番ごう
      v.open = true; g.sound('unlock'); g.after(0.7, () => { g.closeup.close(); api.reveal(() => { s.set('box'); g.solved('box'); }); }); return true;
    }
  };
  return api;
}
