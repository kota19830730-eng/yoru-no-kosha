// 七不思議 その5「目の うごく 絵」。4人の 目の 向きを、スケッチブックの とおりに もどす。
// 向き：0＝左 1＝上 2＝右 3＝下（見ている 人から 見て）
// 答えは 夜ごとに かわる。どれも はじめの 向き（START）とは 4人とも ちがい、右か 左を 見る 人が いる（むずかしい の かがみの 絵の ため）
export const TARGETS = [[2, 1, 0, 3], [3, 0, 1, 2], [0, 2, 3, 1], [3, 2, 0, 1]], START = [1, 3, 2, 0];
export const SKETCH = [2, 0, 3, 1]; // スケッチブックの ならび（かべとは じゅん番が ちがう＝かみや ぼうしで 見わける）

export function createPortraits(g) {
  const s = g.state, TARGET = TARGETS[s.nazo.portrait], v = { dirs: s.is('portrait') ? [...TARGET] : [...START], done: false, bow: -1 }; // bow＝おじぎの 見せ場の 秒（-1＝なし）
  return {
    v, target: TARGET, isSolved: () => s.is('portrait'),
    turn(i) {
      if (v.done || s.is('portrait')) return;
      v.dirs[i] = (v.dirs[i] + 1) % 4; g.sound('gaze');
      if (v.dirs.every((d, k) => d === TARGET[k])) { v.done = true; g.after(1, () => g.miseba({ x: 5.12, z: -3.5, yaw: Math.PI / 2, pitch: 0.08 }, () => { v.bow = 0; })); }
    },
    update(dt) {
      if (v.bow < 0) return; const t = v.bow; v.bow += dt; const at = k => t < k && v.bow >= k;
      if (at(0.5)) g.sound('gaze'); if (at(1.1)) g.sound('bow'); if (at(1.65)) g.sound('bow', { vol: 0.6, pan: 0.5 }); if (at(3.1)) g.sound('note', { i: 4, vol: 0.4 }); if (at(3.4)) g.sound('note', { i: 7, vol: 0.4 });
      if (v.bow > 5.4) { v.bow = -1; g.showEnd(); s.set('portrait'); g.solved('portrait'); }
    }
  };
}
