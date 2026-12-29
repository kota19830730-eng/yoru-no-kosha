// 朝の 学校で 答え合わせ（おわりの 場面の まん中）。夜に こわかった 所を、おなじ 夜 → 朝で 見る。「なんだ」の あとに 1つだけ しるしが のこる。
// だんどり だけ。3D は world/asaview.js、つなぐのは main.js の play（call が asa_… の とき 階を 作る）。朝は きんじろう だけ 外に 立っている（本を 返して もらって、明るい 所で 読みたかった）
import { T } from '../text/ja.js';

// 立つ 所と 見る 所から 向きを 出す
export const aim = ([x, y, z], [a, b, c], zoom = 1) => ({ px: x, py: y, pz: z, yaw: Math.atan2(x - a, z - c), pitch: Math.atan2(b - y, Math.hypot(a - x, c - z)), zoom });
// OUT＝校舎の 外（1階の となりの、はなれた 所に 作る）
export const OUT = [0, 0, 90], out = (x, y, z) => [x + OUT[0], y + OUT[1], z + OUT[2]];
export const ASA = {
  kinjiro: { floor: 1, night: aim([26.3, 1.4, 1.5], [26.02, 1.2, -2.4]), day: aim(out(-0.2, 1.35, 7.3), out(0.55, 1.5, 0)), look: aim(out(-0.35, 1.75, 6.5), out(-0.45, 0, 3.0), 0.95), up: aim(out(-0.35, 1.6, 6.5), out(1.6, 1.45, 2.75), 0.52) },
  statue: { floor: 2, night: aim([8.6, 1.45, 1.6], [4, 1.2, 1.45]), day: aim([8.6, 1.45, 1.6], [4, 1.2, 1.45]), look: aim([7.3, 1.32, 1.25], [5.3, 1.08, 0.75]) },
  kage: { floor: 3, night: aim([9.5, 1.45, 2.05], [6.3, 1.35, 0.75]), day: aim([9.5, 1.45, 2.05], [6.3, 1.35, 0.75]), look: aim([9.5, 1.45, 2.05], [8.3, 1.3, -0.4]) }
};
// こんや 会った 相手だけ。石こうの 人と かげは びっくり なし では 出てこない
export const metAsa = (is, scare) => ['kinjiro', ...(scare && (is('statue') || is('sawStatue')) ? ['statue'] : []), ...(scare && is('patrol') ? ['kage'] : [])];

export function asaSteps(list) {
  const say = ([who, text], extra) => ({ say: text, who, ...extra });
  return list.flatMap(id => {
    const L = T.asa[id], S = ASA[id];
    return [
      { sec: 0.5, call: 'asa_' + id, set: { ...S.night, day: 0, dusk: 0, moon: 0, lamp: 0, cast: 0, gaya: 0, lid: 0, near: 0, bye: 0, wink: 0, white: 1, fade: 1 }, to: { fade: 0 }, over: 0.5 },
      ...(id === 'statue' ? [say(L.night, { sec: 1.1 }), { say: L.night[1], who: 'quiet', sec: 0.14, to: { lid: 1 }, over: 0.1 }, { say: L.night[1], who: 'quiet', sec: 1.3, set: { near: 1 }, to: { lid: 0 }, over: 0.1, sound: ['creak', { vol: 0.55 }] }] : [say(L.night, { sec: 2.1 })]),
      { sec: 0.45, set: { white: 1 }, to: { fade: 1 }, over: 0.4 },
      { sec: 1.1, set: { ...S.day, day: 1, gaya: 0.3 }, to: { fade: 0 }, over: 0.9, sound: ['bird'] },
      say(L.day[0], { sec: 2.9 }), say(L.day[1], { sec: 2.8 }),
      // マントは、目を はなして、もどすと 手を ふっている
      ...(id === 'kage' ? [{ sec: 1.2, to: S.look, over: 0.9, center: true }, { sec: 0.9, set: { bye: 1 }, to: S.day, over: 0.6, center: true, sound: ['hop'] }, say(L.sign, { sec: 2.6 })] : [{ sec: 1.3, to: S.look, over: 1.2, center: true }, say(L.sign, { sec: 2.6 }),
        // 見て いない あいだに：きんじろうが こちらを 見て うなずく・石こうの 人の 首が こちらを むいて いる
        ...(id === 'kinjiro' ? [{ sec: 1.1, to: S.up, over: 1, center: true }, { sec: 1.7, to: { wink: 1 }, over: 1.3, flat: true, sound: ['koeFu'] }] : [{ sec: 1.6, set: { wink: 1 }, to: aim([7.3, 1.32, 1.25], [4.2, 1.42, 1.45], 0.6), over: 1, center: true, sound: ['hop'] }])]),
      { sec: 0.6, to: { fade: 1, gaya: 0 }, over: 0.5 }
    ];
  });
}
