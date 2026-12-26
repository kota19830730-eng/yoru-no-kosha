// 先生の へやの かぎばこ。番ごうは「名前の ない 子の せの 高さ」（ほけん室の 表と はしらで わかる）。
export const CODE = [1, 1, 7];
// せの 高さの 表。名前が null の 子だけ、数字も にじんで 読めない（はしらに のこっている）
export const KIDS = [['だいち', 134], ['ひな', 131], ['そら', 128], ['りく', 126], [null, +CODE.join('')]];

export function createKeybox(g) {
  const s = g.state, v = { dial: [0, 0, 0], wrong: 0, open: s.is('box') };
  return {
    v, isSolved: () => s.is('box'),
    turn(i, by) { if (v.open) return; v.dial[i] = (v.dial[i] + by + 10) % 10; g.sound('dial'); },
    set(i, n) { if (v.open) return; v.dial[i] = n; g.sound('dial'); },
    // あける。ちがっても なにも なくならない
    pull() {
      if (v.open) return false;
      if (v.dial.join('') !== CODE.join('')) { v.wrong++; g.sound('locked'); return false; }
      v.open = true; g.sound('unlock'); g.after(0.9, () => { s.set('box'); g.solved('box'); }); return true;
    }
  };
}
