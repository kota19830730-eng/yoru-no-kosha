// すける 紙を 3まい かさねる。1まいには 数字の 線が 少しずつ しか ない。向きが ぜんぶ 合うと 番ごうに なる。
// 正しい 向きは、紙の すみの ことば（ありがとう など）が ふつうに 読める 向き。
// 数字の 線：a 上・b 右上・c 右下・d 下・e 左下・f 左上・g まん中
export const DIGITS = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
// 夜ごとの 番ごう inner と 線の わけ方 layers［紙］［けた］。2まいでは 読めず、向きが ちがうと 数字に ならない（smoke が たしかめる）
export const NIGHTS = [
  { inner: [2, 6, 4], layers: [['ae', 'cf', 'b'], ['bd', 'ae', 'cg'], ['g', 'dg', 'f']] },
  { inner: [5, 3, 9], layers: [['a', 'cd', 'f'], ['dfg', 'g', 'abcdg'], ['c', 'abg', 'g']] },
  { inner: [4, 2, 5], layers: [['bc', 'de', 'cg'], ['g', 'bdg', 'd'], ['f', 'a', 'af']] },
  { inner: [3, 9, 2], layers: [['abd', 'bcdf', 'deg'], ['c', 'ac', 'a'], ['g', 'fg', 'b']] }
];
export const PAPERS = ['kami1', 'kami2', 'kami3'];

// 向き＝[a, b, c, d]（x' = ax + by、y' = cx + dy。y は 下むき）
const mul = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
export const TURN = [0, -1, 1, 0], FLIP = [-1, 0, 0, 1], straight = m => m[0] === 1 && m[3] === 1;

export function createKasane(g) {
  const s = g.state, v = { at: s.is('kasane') ? PAPERS.map(() => [1, 0, 0, 1]) : [TURN, mul(TURN, FLIP), mul(TURN, TURN)], done: s.is('kasane') };
  const move = (i, m) => {
    if (v.done || !s.has(PAPERS[i])) return; v.at[i] = mul(m, v.at[i]); g.sound('page');
    if (PAPERS.every(p => s.has(p)) && v.at.every(straight)) { v.done = true; s.set('kasane'); g.sound('solve'); }
  };
  // 2まいを 先に そろえて あっても、3まい目を もらってから 開けば とける
  const count = () => PAPERS.filter(p => s.has(p)).length;
  return { v, layers: NIGHTS[s.nazo.kami].layers, has: i => s.has(PAPERS[i]), count, isSolved: () => v.done, turn: i => move(i, TURN), flip: i => move(i, FLIP) };
}
