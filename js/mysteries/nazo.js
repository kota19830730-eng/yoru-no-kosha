// 遊ぶたびに かわる 謎の 答え。「始めから」の とき、謎ごとに くじで 1つ えらんで、旗 nz_名前_番ごう に する（きろくにも のこる）。
// 答えの 中身は、それぞれの 謎の ファイルの 一覧。0番は まえからの 答え＝旗の ない 古い きろくは そのまま 遊べる。
export const NAZO = { piano: 4, place: 4, tint: 4, stairs: 4, shelf: 4, portrait: 4, box: 4, kami: 4 };
export function nazoOf(flags = []) {
  const o = {}; for (const k in NAZO) o[k] = 0;
  for (const f of flags) { const m = /^nz_([a-z]+)_(\d)$/.exec(f); if (m && +m[2] < NAZO[m[1]]) o[m[1]] = +m[2]; }
  return o;
}
// くじ。last＝まえに 遊んだ ときの 番ごう（同じ 答えは つづけて 出さない）
export const rollNazo = (last = {}, random = Math.random) => Object.keys(NAZO).map(k => { const c = [...Array(NAZO[k]).keys()].filter(i => i !== last[k]); return `nz_${k}_${c[random() * c.length | 0]}`; });
