// 七不思議 その5「目の うごく 絵」。4人の 目の 向きを、スケッチブックの とおりに もどす。
// 向き：0＝左 1＝上 2＝右 3＝下（見ている 人から 見て）
export const TARGET = [2, 1, 0, 3], START = [1, 3, 2, 0];
export const SKETCH = [2, 0, 3, 1]; // スケッチブックの ならび（かべとは じゅん番が ちがう＝かみや ぼうしで 見わける）

export function createPortraits(g) {
  const s = g.state, v = { dirs: s.is('portrait') ? [...TARGET] : [...START], done: false };
  return {
    v, isSolved: () => s.is('portrait'),
    turn(i) {
      if (v.done || s.is('portrait')) return;
      v.dirs[i] = (v.dirs[i] + 1) % 4; g.sound('gaze');
      if (v.dirs.every((d, k) => d === TARGET[k])) { v.done = true; g.after(1.1, () => { s.set('portrait'); g.solved('portrait'); }); }
    },
    update() {}
  };
}
