// つかまった あとの 場面（3階の かげ・2階の 石こうの 人・4階の ワゴン）。きんじろうの ぶんは yomu.js。
// 1回目＝long、3回目＝twist（ちがう オチ）、ほかは short。形は world/tsukamaru.js が v を 見て 作る。1秒 たてば とばせる
import { T } from '../text/ja.js';
import { createCues } from './miseba.js';

export const cut = k => Math.max(0, Math.min(1, k)), soft = k => { const q = cut(k); return q * q * (3 - 2 * q); };
// a から b へ sec かけて（t が a より まえ＝0、b より あと＝1）
export const ramp = (t, a, sec) => soft((t - a) / sec);

// words＝［秒, T.tsukamaru の 何ばん目］、sounds＝［秒, 音, こまかい こと］。end＝暗く なりはじめる 秒
export const KAGE = { // write 書く・show 帳めんを 見せる・lean ライトを のぞきこむ・leave 行ってしまう
  long: { words: [[0.2, 0], [1.6, 1], [4.7, 2], [8.5, 3]], sounds: [[2.8, 'kaki'], [3.6, 'kaki'], [4.6, 'page'], [6.8, 'hush', { sec: 3 }], [7.1, 'breath']], write: 2.6, show: 4.6, hide: 6.6, lean: 6.8, end: 9.8 },
  short: { words: [[0.4, 0]], sounds: [[0.9, 'kaki'], [1.6, 'kaki']], write: 0.7, end: 3 },
  twist: { words: [[0.5, 0], [2.2, 1], [4.4, 2]], sounds: [[1.2, 'rattle'], [2, 'rattle'], [3, 'rattle'], [4, 'whoosh']], seek: 1, leave: 3.9, end: 6.2 }
};
export const EKAKI = { // blinks まばたき（とじた ときに 場所と かっこうが かわる）・poses まばたきの たびの かっこう
  long: { words: [[0.4, 0], [3.5, 1], [8.2, 2]], sounds: [[0.2, 'hush', { sec: 4 }], [1.35, 'grind'], [2.55, 'grind'], [2.8, 'sting'], [4.65, 'grind'], [5.1, 'kaki'], [5.6, 'kaki'], [6, 'kaki'], [6.35, 'breath'], [7.95, 'page']], blinks: [1.4, 2.6, 4.7, 6.3, 7.8], poses: ['back', 'over', 'loom', 'draw', 'peek', 'show'], end: 10.3 },
  short: { words: [[1, 0]], sounds: [[0.65, 'grind'], [1.1, 'kaki'], [1.6, 'kaki'], [2.1, 'page']], blinks: [0.7, 2], poses: ['loom', 'draw', 'show'], end: 4 },
  twist: { words: [[0.4, 0], [3.8, 1]], sounds: [[0.65, 'grind'], [1, 'kaki'], [1.4, 'kaki'], [1.8, 'kaki'], [2.2, 'breath'], [3.5, 'page']], blinks: [0.7, 2.1, 3.3], poses: ['loom', 'draw', 'peek', 'show'], end: 6.5 }
};
export const KYUSHOKU = { // scoops よそう 秒・from はじめから ある ぶん・purin プリン
  long: { words: [[0.2, 0], [1.6, 1], [4.1, 2], [5.9, 3], [7.8, 4]], sounds: [], scoops: [2.6, 3.3, 4, 4.7, 5.3, 5.8, 6.3, 6.8], from: 0, end: 9.6 },
  short: { words: [[0.4, 0]], sounds: [], scoops: [1, 1.5, 2, 2.5], from: 4, end: 3.6 },
  twist: { words: [[0.5, 0], [3, 1]], sounds: [[1.6, 'purun'], [2.5, 'purun']], scoops: [], from: 0, purin: 1.6, end: 5.8 }
};

// who＝T の 名前と 回数の 名前、seat＝立つ 所、begin・end＝相手を おく・もとに もどす、tick(t, K, dt)＝毎コマ
export function createTsukamaru(g, who, PLAN, { seat, begin, end, tick = () => {}, from }) { // from()＝手を のばして くる 相手の 場所（なければ すぐ 暗く なる）
  const v = { t: -1, kind: '', K: null }, cues = createCues(v), s = g.state, flag = who + 'Caught', words = T.tsukamaru[who]; let out = false;
  function finish(to) {
    if (out) return; out = true; const twist = v.kind === 'twist';
    g.veilOver(() => { v.t = -1; end(); Object.assign(g, { zoom: 1, lid: 0, dim: 0, low: 0 }); g.whisper(''); Object.assign(g.player, { ...to, pitch: 0, vx: 0, vz: 0 }); g.showEnd(); g.after(0.5, () => { g.say(twist ? T[who + 'Twist'] : T[flag + (s.is(flag) ? 'Again' : '')]); s.set(flag); }); });
  }
  return {
    v,
    // to＝おわった あとに 立つ 所。cry＝先に 声を 出す 相手（声が ドンッに 消されない ように、ドンッを すこし おくらせる）
    go(to, cry) {
      if (g.busy()) return; // 2重に 始めない
      const o = cry ? { wait: 0.3 } : undefined, n = s.caught[who] = (s.caught[who] || 0) + 1; s.caught.other++; if (cry) g.sound(cry); g.sound('jolt', { ...o, kind: { patrol: 'keys', statue: 'stone' }[who] || 'dishes' }); g.sound('caught', o);
      v.kind = n === 1 ? 'long' : n === 3 ? 'twist' : 'short'; const K = v.K = PLAN[v.kind];
      const show = () => g.miseba(seat, () => {
        out = false; g.whisper(''); begin(K); g.skipShow = () => { if (v.t > 1) finish(to); };
        cues.start([...K.words.map(([t, i]) => [t, () => g.whisper(words[v.kind][i])]), ...K.sounds.map(([t, name, opt]) => [t, () => g.sound(name, opt)]), ...(K.scoops || []).map(t => [t, () => g.sound('moru')]), [K.end, () => finish(to)]]);
      });
      if (from) g.grab(who, from(), show); else show();
    },
    update(dt) { if (cues.update(dt)) tick(v.t, v.K, dt); }
  };
}
