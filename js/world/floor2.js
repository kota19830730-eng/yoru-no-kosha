// 2階の データ。東の 階だんから 来て、西の とびらから 1階へ。北がわに 美術室（P）と 図書室（L）。
import { T } from '../text/ja.js';
import { OKI } from './okimono.js';
import { createKit, H, TH, C } from './kit.js';
import { SHELVES } from '../mysteries/shelf.js';
import { nazoOf } from '../mysteries/nazo.js';

const MAIGO = [[3.0, -6.3], [6.6, 2.6], [17.9, -6.45], [14.2, 2.6]]; // まいごの 本が いる 所
const X0 = -3, X1 = 26, ZS = 3, ZN = -7;
const P = { x: 2, w: 8 }, L = { x: 12, w: 12 };

// nazo＝この 夜の 答え（本だなの 本）
export function floor2(hard, back, up, nazo = nazoOf()) {
  const { books: BOOKS, lost: LOST } = SHELVES[nazo.shelf], tone = id => parseInt(BOOKS.find(b => b[0] === id)[1].slice(1), 16);
  const kit = createKit(), { boxes, colliders, decals, chairs, patches, things, doors, thing, box, wall, slideDoor, doubleDoor } = kit;
  const solid = (b, c) => box('plain', ...b, c, true);

  // ---- 床・天井・ろうか
  box('hall', X0, -0.1, 0, X1, 0, ZS); box('ceil', X0, H, 0, X1, H + 0.1, ZS);
  for (const r of [P, L]) { box('room', r.x, -0.1, ZN, r.x + r.w, 0, 0); box('ceil', r.x, H, ZN, r.x + r.w, H + 0.1, 0); }
  const south = [];
  for (let x = 1; x + 1.9 <= X1; x += 2.45) { south.push({ a: x, b: x + 1.9, y0: 0.95, y1: 2.35 }); patches.push({ x0: x + 0.1, x1: x + 1.8, z0: 2.75, z1: 1.0, skew: 0.6, power: 1 }); }
  for (const h of south) thing('moon', [h.a, h.y0, ZS - TH, h.b, h.y1, ZS]);
  wall('x', ZS, X0, 0); wall('x', ZS, 0, X1, south);
  wall('x', 0, X0, 0); wall('x', 0, 0, X1, [{ a: 8.3, b: 9.5, y0: 0, y1: 2.02 }, { a: 4.6, b: 6.5, y0: 1.1, y1: 2.1 }, { a: 22.3, b: 23.5, y0: 0, y1: 2.02 }, { a: 15.4, b: 17.3, y0: 1.1, y1: 2.1 }]);
  slideDoor('P1', 8.3, 9.5, -1.25); slideDoor('L1', 22.3, 23.5, -1.25);
  wall('z', X0, 0, ZS); wall('z', X1, 0, ZS); wall('z', 0, 0, ZS, [{ a: 0.8, b: 2.2, y0: 0, y1: 2.05 }]);
  for (let x = 2.5; x < X1; x += 4.2) box('plain', x, H - 0.07, 1.4, x + 1.2, H, 1.6, C.lamp);
  // 西：1階への とびら（おふだ 2まい）と、その むこう
  doubleDoor('W', 0, 1, 'W');
  decals.push({ kind: 'exit', w: 0.9, h: 0.3, at: [TH + 0.03, 2.4, 1.5], n: '+x', glow: true, text: T.exitSign });
  // とじた 両開きの とびら（あかない）
  const shut = (x, d) => { for (const [a, b] of [[0.8, 1.495], [1.505, 2.2]]) { const q = [x, x + d * 0.05].sort((m, n) => m - n), e = [x + d * 0.05, x + d * 0.056].sort((m, n) => m - n); box('plain', q[0], 0, a, q[1], 2.05, b, C.door); box('plain', e[0], 1.15, a + 0.13, e[1], 1.75, b - 0.13, 0x2a3448); box('plain', e[0], 0.2, a + 0.13, e[1], 0.95, b - 0.13, C.wood); } };
  shut(X1 - TH, -1); thing('upstairs', [X1 - TH - 0.06, 0, 0.8, X1 - TH, 2.05, 2.2]);
  shut(X0 + TH, 1); decals.push({ kind: 'sign', w: 0.7, h: 0.28, at: [X0 + TH + 0.02, 2.35, 1.5], n: '+x', text: T.signDown1 });
  // しょうかき・はり紙・部屋の 名ふだ
  colliders.push([11.36, 0.1, 11.62, 0.4]); thing('fire', [11.36, 0, 0.1, 11.62, 0.6, 0.4]);
  for (const [x, text, color] of [[13.6, T.posterQuiet, '#5f7f8a'], [3.2, T.posterEyes, '#a8573f']]) { decals.push({ kind: 'poster', w: 0.55, h: 0.75, at: [x, 1.6, TH + 0.006], n: '+z', text, color }); thing('poster', [x - 0.275, 1.225, TH, x + 0.275, 1.975, TH + 0.01]); }
  for (const [x, text] of [[8, T.signArt], [22, T.signLibrary]]) { box('plain', x - 0.02, 2.3, TH, x + 0.02, 2.52, 0.62, C.cream); for (const n of ['+x', '-x']) decals.push({ kind: 'sign', w: 0.5, h: 0.2, at: [x + (n === '+x' ? 0.026 : -0.026), 2.41, 0.345], n, text }); }

  decals.push({ kind: 'clover', w: 0.26, h: 0.29, at: [19.4, 0.86, TH + 0.007], n: '+z', clear: true }); thing('clover', [19.259999999999998, 0.7, TH, 19.54, 1.02, TH + 0.012], { pad: 0.05 }); // だれかの らくがき（4階の 手がかり）
  const leaf = [19.42, 0.46]; thing('yotsu', [leaf[0] - 0.1, 0, leaf[1] - 0.1, leaf[0] + 0.1, 0.06, leaf[1] + 0.1], { item: 'leaf', hidden: true, pad: 0.14 });
  // 2周目：本だなの 子（光）と、まいごの 本（夜ごとに 場所が ちがう）
  thing('honko', [10.75, 0.9, -3.8, 11.25, 1.5, -3.3], { hidden: true, pad: 0.1 });
  const maigo = MAIGO[nazo.shelf || 0]; thing('maigo', [maigo[0] - 0.1, 0, maigo[1] - 0.13, maigo[0] + 0.1, 0.05, maigo[1] + 0.13], { item: 'book', color: 0x3f6f5a, turn: 0.9, pad: 0.14, hidden: true });

  // ---- 部屋の 外がわの 壁と まど
  for (const [r, offs] of [[P, [0.6, 3.05, 5.5]], [L, [0.6, 3.6, 6.6, 9.4]]]) {
    const wins = offs.map(o => ({ a: r.x + o, b: r.x + o + 1.9, y0: 0.95, y1: 2.35 })); wall('x', ZN, r.x, r.x + r.w, wins);
    for (const h of wins) {
      thing('town', [h.a, h.y0, ZN, h.b, h.y1, ZN + TH]); patches.push({ x0: h.a + 0.2, x1: h.b - 0.2, z0: ZN + 0.3, z1: ZN + 1.9, skew: 0.35, power: 0.5 });
      for (const x of [h.a, h.b]) box('plain', x - 0.14, 0.75, ZN + TH + 0.045, x + 0.15, 2.5, ZN + TH + 0.11, 0x6f3f3a);
    }
    for (let x = 1.6; x + 1.2 < r.w; x += 3.2) for (const z of [-5.2, -2.2]) box('plain', r.x + x, H - 0.07, z, r.x + x + 1.2, H, z + 0.2, C.lamp);
  }
  wall('z', P.x, ZN, 0); wall('z', P.x + P.w, ZN, 0); wall('z', L.x + L.w, ZN, 0);
  wall('z', L.x, ZN, 0, [{ a: -4.2, b: -2.9, y0: 0, y1: 2.05 }]);

  // ---- 図書室：うごく 本だな（壁の 中へ すべる）と、かくし部屋
  box('room', 10, -0.1, -4.6, 12, 0, -1.4); box('ceil', 10, 2.3, -4.6, 12, 2.4, -1.4);
  box('wall', 10, 0, -4.7, 12, 2.4, -4.5, C.white, true); box('wall', 10, 0, -2.75, 11.56, 2.4, -2.65, C.white, true); colliders.push([11.5, -2.88, 11.93, -2.6]);
  const face = [{ b: [11.56, 0, -4.2, 11.6, 2.05, -2.9], c: C.woodDark }], add = (b, c) => face.push({ b, c });
  for (const y of [0, 0.5, 1, 1.5, 2.01]) add([11.6, y, -4.2, 11.9, y + 0.04, -2.9], C.wood);
  for (const z of [-4.2, -2.94]) add([11.6, 0, z, 11.9, 2.05, z + 0.04], C.wood);
  const dull = [0x5b2f2a, 0x2f4150, 0x4a4a2c, 0x6a5330, 0x38303f, 0x2c4a40];
  for (const [r, y] of [[0, 0.04], [1, 0.54], [3, 1.54]]) for (let k = 0, z = -4.14; z < -3.04; k++) { const w = 0.035 + (k * 7 + r * 3) % 5 * 0.009, h = 0.3 + (k * 5 + r) % 4 * 0.03; if ((k + r) % 9 !== 4) add([11.66, y, z, 11.84 + (k % 3) * 0.012, y + h, z + w], dull[(k * 5 + r) % 6]); z += w + 0.004; }
  // まん中の 段：大きな 8さつ。ぬけている 2さつは props2 が 出す
  const slot = BOOKS.map((_, i) => -3.02 - i * 0.148 - 0.06), at = i => [11.66, 1.04, slot[i] - 0.055, 11.87, 1.42, slot[i] + 0.055];
  BOOKS.forEach(([id, c], i) => { if (!LOST.includes(id)) add(at(i), parseInt(c.slice(1), 16)); });
  doors.push({ id: 'K', axis: 'z', leaves: [{ parts: face, slide: 1.36 }], once: true, seconds: 3.2, sound: 'shutterUp', closed: [11.56, -4.2, 12.08, -2.9] });
  thing('bookshelf', [11.88, 0, -4.2, 12.06, 2.05, -2.9]);
  // ふつうの 本だな
  const caseAt = (x0, x1, z0, z1, sides, seed) => {
    colliders.push([x0, z0, x1, z1]); const two = sides.length > 1, mid = two ? (x0 + x1) / 2 : sides[0] === '+x' ? x0 + 0.02 : x1 - 0.02; box('plain', mid - 0.012, 0, z0, mid + 0.012, 1.98, z1, C.woodDark); for (const z of [z0, (z0 + z1) / 2 - 0.0125, z1 - 0.025]) box('plain', x0, 0, z, x1, 1.98, z + 0.025, C.wood); box('plain', x0 + 0.01, 0, z0 + 0.01, x1 - 0.01, 0.055, z1 - 0.01, C.woodDark); for (let k = 0; k < 4; k++) box('plain', x0, 0.055 + k * 0.475, z0 + 0.02, x1, 0.08 + k * 0.475, z1 - 0.02, C.wood); // わく・たな・まん中の いた
    box('plain', x0 - 0.02, 1.98, z0 - 0.02, x1 + 0.02, 2.02, z1 + 0.02, C.wood); thing('bookcase', [x0, 0, z0, x1, 2, z1]);
    sides.forEach((n, i) => { for (const q of [0, 1]) decals.push({ kind: 'books', w: (z1 - z0) / 2 - 0.05, h: 1.9, at: [n === '+x' ? x1 : x0, 1.005, z0 + (z1 - z0) * (q ? 0.75 : 0.25)], n, seed: seed * 3 + i * 2 + q, deep: two ? (x1 - x0) / 2 - 0.012 : x1 - x0 - 0.04 }); });
  };
  [14.7, 16.9, 19.1].forEach((x, i) => caseAt(x - 0.25, x + 0.25, -6.0, -2.3, ['+x', '-x'], 11 + i * 2));
  caseAt(23.55, L.x + L.w - TH, -6.4, -2.0, ['-x'], 31);
  // カウンター と 図書カード
  solid([19.6, 0, -1.55, 21.2, 0.92, -0.95], C.wood); box('plain', 19.55, 0.92, -1.6, 21.25, 0.96, -0.9, C.woodDark); thing('counter', [19.55, 0, -1.6, 21.25, 0.96, -0.9]);
  box('plain', 19.75, 0.96, -1.4, 19.95, 1.1, -1.2, 0x5b2f2a); box('plain', 19.74, 1.1, -1.41, 19.96, 1.13, -1.19, 0x2f4150);
  thing('card', [20.45, 0.97, -1.42, 20.65, 0.99, -1.14], { item: 'card', pad: 0.12 });
  thing('book_' + LOST[0], [15.7, 0, -5.75, 15.9, 0.05, -5.5], { item: 'book', color: tone(LOST[0]), turn: 0.5, pad: 0.13 });
  thing('book_' + LOST[1], [21.3, 0, -5.9, 21.5, 0.05, -5.65], { item: 'book', color: tone(LOST[1]), turn: -0.8, pad: 0.13 });

  // ---- 美術室：西の 壁に 絵が 5まい。まん中の 女の人だけ 大きい
  const px = P.x + TH, faces = [[-6.0, 0], [-4.95, 1], [-3.5, 4], [-2.05, 2], [-1.0, 3]].map(([z, no]) => {
    const k = no === 4 ? 1.75 : 1.28, w = 0.52 * k, h = 0.66 * k, y = no === 4 ? 1.68 : 1.6;
    decals.push({ kind: 'portrait', w, h, at: [px + 0.012, y, z], n: '+x', no, blank: true }); box('plain', px, y - h / 2 - 0.02, z - w / 2 - 0.02, px + 0.011, y + h / 2 + 0.02, z + w / 2 + 0.02, 0x3a2712);
    thing('portrait', [px, y - h / 2, z - w / 2, px + 0.03, y + h / 2, z + w / 2], { no }); return { no, w, h, at: [px + 0.016, y, z] };
  });
  // まん中の 大きな つくえに スケッチブック
  solid([5.6, 0, -4.1, 7.4, 0.7, -2.9], C.wood); box('plain', 5.5, 0.7, -4.2, 7.5, 0.76, -2.8, C.door); thing('arttable', [5.5, 0, -4.2, 7.5, 0.76, -2.8]);
  box('plain', 6.72, 0.76, -3.72, 7.08, 0.775, -3.24, 0x2f3b33); box('plain', 6.74, 0.775, -3.7, 7.06, 0.781, -3.26, 0xe4dabb); thing('sketch', [6.72, 0.77, -3.72, 7.08, 0.8, -3.24], { pad: 0.08 });
  for (const [x, z, c] of [[5.8, -3.9, 0x8f3029], [5.95, -3.82, 0x2f5262], [5.82, -3.1, 0x8a7a4a]]) box('plain', x, 0.76, z, x + 0.09, 0.87, z + 0.09, c);
  // イーゼルと かきかけの 絵
  [[4.6, -5.6, 3], [7.9, -5.9, 4], [4.7, -1.2, 5]].forEach(([x, z, seed]) => {
    for (const d of [-0.28, 0.25]) box('plain', x, 0, z + d, x + 0.03, 1.5, z + d + 0.03, C.wood); box('plain', x - 0.35, 0, z - 0.015, x - 0.32, 0.9, z + 0.015, C.wood); box('plain', x - 0.34, 0.86, z - 0.012, x, 0.89, z + 0.012, C.wood); box('plain', x - 0.02, 0.74, z - 0.34, x + 0.08, 0.77, z + 0.34, C.wood);
    box('plain', x + 0.03, 0.77, z - 0.29, x + 0.05, 1.49, z + 0.29, C.cream); decals.push({ kind: 'canvas', w: 0.56, h: 0.7, at: [x + 0.056, 1.13, z], n: '+x', seed }); colliders.push([x - 0.35, z - 0.32, x + 0.08, z + 0.32]); thing('easel', [x - 0.02, 0.5, z - 0.34, x + 0.08, 1.5, z + 0.34]);
  });
  // せっこうの 首ぞう と、からっぽの がく
  const ex = P.x + P.w - TH; solid([ex - 0.5, 0, -6.2, ex, 0.86, -3.4], C.wood); box('plain', ex - 0.54, 0.86, -6.24, ex, 0.9, -3.36, C.woodDark); thing('artshelf', [ex - 0.54, 0, -6.24, ex, 0.88, -3.36]);
  const busts = [-5.7, -4.8, -3.9].map(z => { thing('bust', [ex - 0.42, 0.9, z - 0.17, ex - 0.1, 1.42, z + 0.17]); return [ex - 0.27, 0.9, z]; });
  decals.push({ kind: 'frame', w: 0.7, h: 0.88, at: [ex - 0.012, 1.6, -2.1], n: '-x' }); thing('frame', [ex - 0.02, 1.16, -2.45, ex, 2.04, -1.75]);

  thing('statue', [3.14, 0, 2.14, 3.46, 1.62, 2.46]); // うごくので mysteries/frights.js が 場所を かきかえる

  colliders.push(...OKI[2].solid);
  return { monos: OKI[2].list, ...kit, leaf, maigo, faces, busts, slot, orbAt: [11.0, 1.2, -3.55], statue: [3.3, 2.3],
    seals: [[TH + 0.075, 1.5, 1.15], [TH + 0.075, 1.5, 1.85]], sealTurn: Math.PI / 2,
    start: { x: 25.1, z: 1.5, yaw: Math.PI / 2 }, arrive: { 1: { x: 0.9, z: 1.5, yaw: -Math.PI / 2 } }, lamp: { x: 0.9, y: 2.4, z: 1.5, color: 0x7dffb4, power: 0.8, distance: 7 },
    places: { hallEast: [25, 1.5], hallWest: [0.6, 1.5], art: [8.9, -0.8], artFaces: [3.6, -3.5], library: [22.9, -0.8], shelfFront: [13.2, -3.5], aisle1: [15.8, -4.6], aisle3: [21.4, -5], secret: [11.0, -3.55], beyond: [-1.5, 1.5] },
    bounds: [X0, ZN, X1, ZS]
  };
}
