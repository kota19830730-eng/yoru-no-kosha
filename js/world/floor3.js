// 3階の データ。1 = 1メートル。廊下は 東西（x）、教室は 北がわ（z がマイナス）。Three.js に頼らない。
import { T } from '../text/ja.js';
import { createKit, H, TH, C } from './kit.js';
import { colorOf, PLACES } from '../mysteries/jintai.js';
import { FAKE } from '../mysteries/kaidan.js';
import { OKI } from './okimono.js';
import { nazoOf } from '../mysteries/nazo.js';

const X0 = -21, X1 = 26, ZS = 3, ZN = -7;    // 廊下の西の端・東の端・南の壁・教室の北の壁（x=0 に 西の とびら）
const ROOMS = [{ x: 2, k: 'A' }, { x: 14, k: 'B' }, { x: -9, k: 'M' }, { x: -20, k: 'R' }], RW = 8; // M＝音楽室 R＝理科室
const STAIRS = { x: 27.2, n: 13, run: 0.3, rise: 0.15, z0: 0.35, z1: 2.65, end: 33.2 };

// hard＝むずかしい：黒板の ことば・がくふの きれはし・にせものの パーツ・階だんの 数字が ちがう
// back＝1階から もどってきた とき（黒板・つくえの 向き・音楽室の 絵が かわる）
// up＝2周目：西の はしに、4階への 階だんが ある（ない ときは かべの しみと らくがきだけ）
export const UP = { x: -21.3, n: 7, run: 0.3, rise: 0.15, z0: 0.8, z1: 2.2, end: -23.9 };
// nazo＝この 夜の 答え（パーツの 場所と 色・にせの だん）
export function floor3(hard = false, back = false, up = false, nazo = nazoOf()) {
  const { fake, odd } = FAKE[nazo.stairs], stairs = hard ? { ...STAIRS, fake, odd } : { ...STAIRS, fake }, { at, board } = PLACES[nazo.place], hue = hard ? nazo.tint : 0;
  const boardR = [T.boardR, ...board.map(p => T.spots[p][hard ? 1 : 0]), ...(hard ? [T.boardRHard] : [])];
  const { boxes, colliders, glass, decals, desks, chairs, patches, jars, doors, things, thing, box, wall, slideDoor, doubleDoor, lockers, kagu, lump } = createKit();
  const hides = lockers(-8.4, 1.9, 14.05, 22.3);

  // ---- 床と天井
  box('hall', X0, -0.1, 0, X1, 0, ZS);
  box('ceil', X0, H, 0, X1, H + 0.1, ZS);
  for (const r of ROOMS) {
    box('room', r.x, -0.1, ZN, r.x + RW, 0, 0);
    box('ceil', r.x, H, ZN, r.x + RW, H + 0.1, 0);
  }

  // ---- 廊下
  const south = [], southW = [];
  for (let x = 1; x + 1.9 <= X1; x += 2.45) {
    south.push({ a: x, b: x + 1.9, y0: 0.95, y1: 2.35 });
    patches.push({ x0: x + 0.1, x1: x + 1.8, z0: 2.75, z1: 1.0, skew: -0.75, power: 1 });
  }
  for (let x = -20.4; x + 1.9 <= -0.4; x += 2.45) {
    southW.push({ a: x, b: x + 1.9, y0: 0.95, y1: 2.35 });
    patches.push({ x0: x + 0.1, x1: x + 1.8, z0: 2.75, z1: 1.0, skew: -0.75, power: 1 });
  }
  wall('x', ZS, 0, X1, south); wall('x', ZS, X0, 0, southW);
  wall('z', X0, 0, ZS, up ? [{ a: UP.z0, b: UP.z1, y0: 0, y1: 2.4 }] : []);
  if (up) {
    const U = UP, top = 4.6; box('hall', U.x, -0.1, U.z0, X0, 0, U.z1); box('ceil', U.end, top, U.z0 - 0.1, X0 - TH, top + 0.1, U.z1 + 0.1); box('wall', X0 - TH - 0.02, H - 0.02, U.z0, X0 - TH, top, U.z1);
    for (const [a, b] of [[U.z0 - 0.15, U.z0], [U.z1, U.z1 + 0.15]]) { box('wall', U.end, 0, a, X0 - TH, top, b); colliders.push([U.end, a, X0 - TH, b]); }
    for (let i = 0; i < U.n; i++) { const x = U.x - i * U.run, y = (i + 1) * U.rise; box('hall', x - U.run, 0, U.z0, x, y, U.z1); box('plain', x - 0.035, y, U.z0, x, y + 0.004, U.z1, C.steelDark); }
    box('hall', U.end, 0, U.z0, U.x - U.n * U.run, U.n * U.rise, U.z1); box('plain', U.end, 0, U.z0, U.end + 0.05, top, U.z1, C.black); colliders.push([U.end - 0.2, U.z0, U.end + 0.15, U.z1]);
    decals.push({ kind: 'sign', w: 0.7, h: 0.28, at: [X0 + TH + 0.02, 2.62, 1.5], n: '+x', text: T.signUp }); thing('stair4', [U.x - 0.9, 0, U.z0, U.x, 0.4, U.z1]);
  } else { decals.push({ kind: 'stain', w: 1.5, h: 2.2, at: [X0 + TH + 0.012, 1.1, 1.5], n: '+x', clear: true }); thing('stain', [X0 + TH, 0.1, 0.8, X0 + TH + 0.02, 2.2, 2.2]); }
  const leaf = [X0 + 0.75, 1.15]; thing('yotsu', [leaf[0] - 0.1, 0, leaf[1] - 0.1, leaf[0] + 0.1, 0.06, leaf[1] + 0.1], { item: 'leaf', hidden: true, pad: 0.14 });
  wall('z', 0, 0, ZS, [{ a: 0.8, b: 2.2, y0: 0, y1: 2.05 }]);
  wall('z', X1, 0, ZS, [{ a: STAIRS.z0, b: STAIRS.z1, y0: 0, y1: 2.4 }]);
  const north = [], northW = [];
  for (const r of ROOMS) {
    if (r.x < 0) {
      northW.push({ a: r.x + 6.3, b: r.x + 7.5, y0: 0, y1: 2.02 }, { a: r.x + 3.05, b: r.x + 4.95, y0: 1.1, y1: 2.1 });
      slideDoor(r.k + '1', r.x + 6.3, r.x + 7.5, -1.25); continue;
    }
    north.push({ a: r.x + 0.5, b: r.x + 1.7, y0: 0, y1: 2.02 }, { a: r.x + 6.3, b: r.x + 7.5, y0: 0, y1: 2.02 });
    north.push({ a: r.x + 3.05, b: r.x + 4.95, y0: 1.1, y1: 2.1 });
    const lock = r.k === 'B' ? 'B' : null; slideDoor(r.k + '1', r.x + 0.5, r.x + 1.7, 1.25, lock); slideDoor(r.k + '2', r.x + 6.3, r.x + 7.5, -1.25, lock);
  }
  wall('x', 0, 0, X1, north); wall('x', 0, X0, 0, northW);
  for (let x = -20.6; x < X1; x += 4.2) box('plain', x, H - 0.07, 1.4, x + 1.2, H, 1.6, C.lamp);
  // 西の とびら：まん中から 左右に 開く。チャイムの あとに 通れる
  doubleDoor('W', 0, 1, 'W');
  // 東の端：おりた シャッター。ふしぎが 2つ とけると 上がる
  const slats = [];
  for (let i = 0; i < 19; i++) slats.push({ b: [X1 - TH - (i % 2 ? 0.05 : 0.035), i * 0.125, 0.3, X1 - TH, (i + 1) * 0.125, 2.7], c: i % 2 ? C.steel : C.steelDark });
  doors.push({ id: 'S', axis: 'y', leaves: [{ parts: slats, slide: 2.5, clip: 2.42 }], lock: 'S', once: true, seconds: 3.4, sound: 'shutterUp', closed: [X1 - TH - 0.05, STAIRS.z0, X1 + TH, STAIRS.z1] });
  thing('shutter', [X1 - TH - 0.05, 0, 0.35, X1 + TH, 2.4, 2.65], { door: 'S', slide: 0 });
  // シャッターの むこう：下へ 行く 階だん（だんは props3 が 作る）
  const S = STAIRS, low = -(S.n * S.rise);
  box('hall', X1, -0.1, S.z0 - 0.1, S.x, 0, S.z1 + 0.1); box('ceil', X1, H, S.z0 - 0.1, S.end, H + 0.1, S.z1 + 0.1);
  for (const [a, b] of [[S.z0 - 0.15, S.z0], [S.z1, S.z1 + 0.15]]) { box('wall', X1 + TH, -3, a, S.end, H, b); colliders.push([X1 + TH, a, S.end, b]); }
  box('wall', S.end - 0.1, -3, S.z0, S.end + 0.1, H, S.z1); colliders.push([S.end - 0.4, S.z0, S.end + 0.1, S.z1]);
  for (const [a, b] of [[0.75, 1.495], [1.505, 2.25]]) { box('plain', S.end - 0.15, low, a, S.end - 0.1, low + 2.02, b, C.door); box('plain', S.end - 0.155, low + 1.2, a + 0.14, S.end - 0.15, low + 1.78, b - 0.14, 0x2a3448); }
  box('plain', S.end - 0.16, low, 0.69, S.end - 0.1, low + 2.08, 0.75, C.woodDark); box('plain', S.end - 0.16, low, 2.25, S.end - 0.1, low + 2.08, 2.31, C.woodDark); box('plain', S.end - 0.16, low + 2.02, 0.69, S.end - 0.1, low + 2.08, 2.31, C.woodDark);
  decals.push({ kind: 'sign', w: 0.7, h: 0.28, at: [S.end - 0.115, low + 2.3, 1.5], n: '-x', text: T.signDown });
  for (let i = 0; i < S.n; i++) thing('step', [S.x + i * S.run, -(i + 1) * S.rise - 0.1, S.z0, S.x + (i + 1) * S.run, -(i + 1) * S.rise, S.z1], { n: i });
  decals.push({ kind: 'exit', w: 0.9, h: 0.3, at: [X1 - TH - 0.03, 2.64, 1.5], n: '-x', glow: true, text: T.exitSign });
  const pipes = [];
  // 手あらい場（2つの教室の あいだ）
  lump(10.75, 0, TH, 13.25, 0.7, 0.5, C.stone, true); kagu.push({ k: 'sink', x0: 10.75, x1: 13.25, z0: TH });
  for (const x of [11.2, 12, 12.8]) {
    // じゃ口：かべの ざがね・まがった くだ・十字の ハンドル
    const p = (a, b, r) => pipes.push({ a, b, r, c: C.steel }); p([x, 1.03, TH], [x, 1.03, TH + 0.012], 0.03); p([x, 1.03, TH], [x, 1.03, 0.2], 0.0125); p([x, 1.03, 0.2], [x, 1.02, 0.235], 0.0125); p([x, 1.02, 0.235], [x, 0.995, 0.255], 0.0125); p([x, 0.995, 0.255], [x, 0.93, 0.258], 0.0125); p([x, 0.93, 0.258], [x, 0.915, 0.258], 0.0155);
    p([x, 1.03, 0.14], [x, 1.075, 0.14], 0.009); p([x - 0.032, 1.078, 0.14], [x + 0.032, 1.078, 0.14], 0.0065); p([x, 1.078, 0.108], [x, 1.078, 0.172], 0.0065);
  }
  thing('sink', [10.75, 0, TH, 13.25, 0.7, 0.5]); thing('mirror', [11, 1.2, TH, 13, 1.95, TH + 0.012]); thing('fire', [13.46, 0, 0.1, 13.72, 0.6, 0.4]);
  for (const [x, w, h] of [[1.1, 0.55, 0.75], [10.4, 0.45, 0.6], [23.4, 0.55, 0.75]]) thing('poster', [x - w / 2, 1.6 - h / 2, TH, x + w / 2, 1.6 + h / 2, TH + 0.01]);
  for (const h of [...south, ...southW]) thing('moon', [h.a, h.y0, ZS - TH, h.b, h.y1, ZS]);
  box('plain', 11, 1.2, TH, 13, 1.95, TH + 0.012, 0x50627c); // かがみ（くもっている）
  decals.push({ kind: 'kagami', w: 2, h: 0.75, at: [12, 1.575, TH + 0.0135], n: '+z' }); for (const [x0, y0, x1, y1] of [[10.975, 1.175, 13.025, 1.2], [10.975, 1.95, 13.025, 1.975], [10.975, 1.2, 11, 1.95], [13, 1.2, 13.025, 1.95], [11.99, 1.2, 12.01, 1.95]]) box('plain', x0, y0, TH, x1, y1, TH + 0.022, C.steel);
  // しょうかき
  colliders.push([13.46, 0.1, 13.72, 0.4]); // 形は okimono.js
  decals.push({ kind: 'poster', w: 0.55, h: 0.75, pins: 1, at: [1.1, 1.6, TH + 0.006], n: '+z', text: T.posterRun, color: '#e8b63c' });
  decals.push({ kind: 'poster', w: 0.45, h: 0.6, pins: 1, at: [10.4, 1.6, TH + 0.006], n: '+z', text: T.posterWash, color: '#5aa7c7' });
  decals.push({ kind: 'poster', w: 0.55, h: 0.75, pins: 2, at: [23.4, 1.6, TH + 0.006], n: '+z', text: T.posterLibrary, color: '#d07a5a' });

  // ---- 部屋（4つとも 大きさは 同じ）
  ROOMS.forEach((r, i) => {
    const { k } = r, w = r.x + TH, e = r.x + RW - TH;
    const wins = [0.6, 3.05, 5.5].map(o => ({ a: r.x + o, b: r.x + o + 1.9, y0: 0.95, y1: 2.35 }));
    wall('x', ZN, r.x, r.x + RW, wins);
    wall('z', r.x, ZN, 0); wall('z', r.x + RW, ZN, 0);
    for (const h of wins) {
      thing('town', [h.a, h.y0, ZN, h.b, h.y1, ZN + TH]);
      box('plain', h.a - 0.14, 0.75, ZN + TH + 0.045, h.a + 0.16, 2.5, ZN + TH + 0.11, C.curtain);
      box('plain', h.b - 0.16, 0.75, ZN + TH + 0.045, h.b + 0.14, 2.5, ZN + TH + 0.11, C.curtain);
      patches.push({ x0: h.a + 0.2, x1: h.b - 0.2, z0: ZN + 0.3, z1: ZN + 1.9, skew: 0.35, power: 0.5 });
    }
    for (const x of [2, 5.2]) for (const z of [-5.2, -2.2]) box('plain', r.x + x, H - 0.07, z, r.x + x + 1.2, H, z + 0.2, C.lamp);
    // 黒板（西の壁）
    decals.push({ kind: 'board', w: 4.4, h: 1.2, at: [w + 0.02, 1.55, -3.5], n: '+x', text: k === 'R' ? boardR : back && k === 'A' ? T.boardABack : hard && T['board' + k + 'Hard'] || T['board' + k], duty: T.boardADuty, style: back && k === 'A' ? 'B' : k });
    box('plain', w, 0.88, -5.75, w + 0.1, 0.95, -1.25, C.wood);
    box('plain', w, 2.15, -5.75, w + 0.04, 2.21, -1.25, C.wood);
    box('plain', w, 0.95, -5.75, w + 0.04, 2.15, -5.7, C.wood);
    box('plain', w, 0.95, -1.3, w + 0.04, 2.15, -1.25, C.wood);
    decals.push({ kind: 'clock', w: 0.42, h: 0.42, at: [w + 0.02, 2.58, -3.5], n: '+x' });
    thing('board' + k, [w, 0.88, -5.75, w + 0.05, 2.21, -1.25]); thing('clock', [w, 2.36, -3.72, w + 0.03, 2.8, -3.28]);
    // ロッカー（東の壁）
    const lx = e - 0.4, z0 = -6.4, n = 10, s = 0.5;
    if (k === 'A' || k === 'B') {
    colliders.push([lx, z0, e, z0 + n * s]);
    thing('lockers', [lx, 0, z0, e, 1.12, z0 + n * s]);
    box('plain', e - 0.02, 0, z0, e, 1.1, z0 + n * s, C.woodDark); kagu.push({ k: 'lockers', x: lx, z0, n, s, seed: k === 'A' ? 4 : 23 });
    for (let k = 0; k <= n; k++) box('plain', lx, 0, z0 + k * s - 0.012, e, 1.1, z0 + k * s + 0.012, C.wood);
    for (let k = 0; k <= 3; k++) box('plain', lx - 0.005, k * 0.36, z0 - 0.015, e, k * 0.36 + 0.03, z0 + n * s + 0.015, C.wood);
    }
    // 部屋の 名ふだ（廊下に つき出す）
    const sx = r.x + (r.x < 0 ? 6 : 2.2);
    box('plain', sx - 0.02, 2.3, TH, sx + 0.02, 2.52, 0.62, C.cream);
    for (const n of ['+x', '-x']) decals.push({ kind: 'sign', w: 0.5, h: 0.2, at: [sx + (n === '+x' ? 0.026 : -0.026), 2.41, 0.345], n, text: T['signRoom' + k] });
  });

  function desk(x, z, withChair) {
    desks.push({ x, z }); colliders.push([x - 0.2, z - 0.325, x + 0.2, z + 0.325]);
    thing(withChair ? 'desk' : 'stack', [x - 0.2, 0, z - 0.325, x + 0.2, withChair ? 0.7 : 1.4, z + 0.325]);
    if (withChair) { const c = x + (back ? -0.42 : 0.42); chairs.push({ x: c, z, turn: back }); colliders.push([c - 0.22, z - 0.2, c + 0.2, z + 0.2]); }
  }
  function teacher(x, id) {
    thing(id, [x + 0.9, 0, -4.15, x + 1.55, 0.86, -2.85]);
    lump(x + 0.95, 0, -4.1, x + 1.5, 0.86, -2.9, C.wood, true); kagu.push({ k: 'teacher', x, look: id === 'teacherA' ? 'A' : 'B' });
  }
  // 3年1組：つくえが ならぶ
  const A = ROOMS[0].x, B = ROOMS[1].x;
  for (let col = 0; col < 4; col++) for (let row = 0; row < 4; row++) desk(A + 2.3 + row * 1.2, -1.3 - col * 1.45, true);
  kagu.push({ k: 'tray', list: desks.map(d => [d.x, d.z, back]) });
  teacher(A, 'teacherA');
  thing('papers', [A + RW - TH - 0.02, 1.44, -5.85, A + RW - TH, 2.06, -2.2]);
  thing('keyB', [A + 1.22, 0.86, -3.24, A + 1.42, 0.9, -3.06], { item: 'key', pad: 0.12 });
  T.calligraphy.forEach((t, k) => decals.push({ kind: 'paper', pins: 1 + k % 2, w: 0.42, h: 0.62, at: [A + RW - TH - 0.01, 1.75, -5.6 + k * 1.05], n: '-x', text: t }));
  // 3年2組：つくえは うしろに よせてあって、まん中に いすが 1つだけ
  teacher(B, 'teacherB');
  for (let k = 0; k < 6; k++) {
    const z = -6.2 + k * 0.72;
    desk(B + 7.05, z, false);
    if (k % 2) desks.push({ x: B + 7.05, z, flip: true });
  }
  chairs.push({ x: B + 4.1, z: -3.5 }); colliders.push([B + 3.9, -3.7, B + 4.3, -3.3]);
  thing('chair', [B + 3.9, 0, -3.7, B + 4.3, 0.4, -3.3]);
  thing('sheet', [B + 3.96, 0.41, -3.64, B + 4.2, 0.43, -3.34], { item: 'sheet', pad: 0.12 });

  // ---- 音楽室：まん中に グランドピアノ。けんばんは 南がわ
  const M = ROOMS[2].x, px = M + 2.8, pz = -3.12, PIANO = { x: px + 0.75, z: pz - 0.2, x0: px + 0.03, z0: pz - 0.21, z1: pz - 0.02, y: 0.745, w: 0.04, n: 36, from: 14 };
  const blk = (x0, y0, z0, x1, y1, z1, c = C.black) => lump(px + x0, y0, pz + z0, px + x1, y1, pz + z1, c); kagu.push({ k: 'piano', px, pz }); // 形は kagu.js
  blk(0, 0.62, -0.98, 1.5, 0.95, -0.23); blk(0, 0.62, -1.88, 0.9, 0.95, -0.98); blk(0.9, 0.62, -1.48, 1.22, 0.95, -0.98);
  blk(0, 0.62, -0.23, 1.5, 0.7, 0); blk(0, 0.7, -0.23, 0.025, 0.82, 0); blk(1.475, 0.7, -0.23, 1.5, 0.82, 0);
  for (const [x, z] of [[0.08, -0.25], [1.34, -0.25], [0.3, -1.7]]) blk(x, 0, z, x + 0.08, 0.62, z + 0.08);
  blk(0.4, 0.95, -0.42, 1.1, 1.22, -0.4); decals.push({ kind: 'score', w: 0.3, h: 0.22, at: [px + 0.6, 1.08, pz - 0.394], n: '+z' });
  colliders.push([px, pz - 1.88, px + 1.5, pz]);
  blk(0.57, 0.4, 0.3, 0.93, 0.47, 0.6, 0x3a2222); for (const [x, z] of [[0.59, 0.32], [0.88, 0.32], [0.59, 0.55], [0.88, 0.55]]) blk(x, 0, z, x + 0.03, 0.4, z + 0.03);
  colliders.push([px + 0.57, pz + 0.3, px + 0.93, pz + 0.6]);
  thing('piano', [px, 0.62, pz - 1.88, px + 1.5, 1.22, pz]);
  for (const x of [M + 5.8, M + 6.8]) for (let k = 0; k < 5; k++) { const z = -5.9 + k * 0.9; chairs.push({ x, z }); colliders.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]); thing('songchair', [x - 0.2, 0, z - 0.2, x + 0.2, x === M + 6.8 && k === 1 ? 0.4 : 0.78, z + 0.2]); }
  thing('portraits', [M + RW - TH - 0.02, 1.4, -5.4, M + RW - TH, 2.1, -2.2]);
  for (let k = 0; k < 3; k++) decals.push({ kind: 'portrait', w: 0.52, h: 0.66, at: [M + RW - TH - 0.01, 1.75, -5.1 + k * 1.3], n: '-x', no: k, empty: back });

  // ---- 理科室：くろい つくえ・ビーカーの たな・人体もけい
  const R = ROOMS[3].x, re = R + RW - TH;
  const jar = (x, y, z, r, h, c) => jars.push({ x, y, z, r, h, c });
  for (const x of [R + 3, R + 5.3]) for (const z of [-5.2, -2.4]) {
    lump(x - 0.65, 0, z - 0.4, x + 0.65, 0.72, z + 0.4, C.wood, true); lump(x - 0.75, 0.72, z - 0.5, x + 0.75, 0.78, z + 0.5, C.lab); kagu.push({ k: 'lab', x, z });
    colliders.push([x - 0.75, z - 0.5, x + 0.75, z + 0.5]); thing('labtable', [x - 0.75, 0, z - 0.5, x + 0.75, 0.78, z + 0.5]);
    jar(x - 0.3, 0.78, z + 0.1, 0.05, 0.13, 0x9fd8c0); jar(x - 0.16, 0.78, z - 0.08, 0.035, 0.18, 0xd8c27a); if (z < -4) jar(x + 0.4, 0.78, z, 0.07, 0.1, 0xb9d4e8);
  }
  lump(re - 0.45, 0, -6.4, re, 0.94, -1.4, C.wood, true); kagu.push({ k: 'cab', b: [re - 0.45, 0, -6.4, re, 0.94, -1.4], faces: { '-x': [10, 1], '+z': [1, 1], '-z': [1, 1] }, over: 0.02 });
  const Q = (k, y, z, more) => kagu.push({ k, at: [re - 0.17, y, z], ...more });
  box('plain', re - 0.03, 0.94, -6.4, re, 2.1, -1.4, C.woodDark);
  for (const y of [1.38, 1.76, 2.1]) box('plain', re - 0.32, y, -6.4, re, y + 0.03, -1.4, C.wood);
  for (const z of [-6.4, -3.92, -1.43]) box('plain', re - 0.32, 0.94, z, re, 2.1, z + 0.03, C.wood);
  const tint = [0x9fd8c0, 0xb9d4e8, 0xd8c27a, 0xc9a0b8];
  // たな：上＝はこ と ずかん・びん、中＝ビーカー・本・ひょう本、下＝けんび鏡・試験管・天びん（まん中は パーツが 出るので あける）
  const row = (y, z, step, list) => list.forEach((q, k) => q && jar(re - 0.17, y, z + k * step, 0.04 + (k * 7 % 4) * 0.012, 0.12 + (k * 5 % 3) * 0.05, tint[(k * 3 + list.length) % 4]));
  row(0.94, -6.2, 0.24, [1, 1, 1, 0, 1]); Q('tubes', 0.94, -4.72, { n: 7 }); Q('tubes', 0.94, -3.32, { n: 5 }); Q('scale', 0.94, -4.18);
  row(1.41, -6.2, 0.22, [1, 1, 1, 1, 1]); kagu.push({ k: 'books', x: re - 0.07, y: 1.41, z0: -5.02, z1: -3.98, s: -1, deep: 0.2, tall: 0.31, seed: 14, fill: 0.97 }); [-3.66, -3.44, -3.22, -3.0].forEach((z, no) => { jars.push({ x: re - 0.17, y: 1.41, z, r: 0.052, h: 0.24, c: 0xb9a36a, dry: 1 }); Q('specimen', 1.411, z, { no, s: 1.15 }); }); row(1.41, -2.66, 0.23, [1, 1, 1, 0, 1]);
  Q('packs', 1.79, -6.3, { n: 9, seed: 31, tall: 0.26 }); row(1.79, -4.9, 0.23, [1, 1, 1, 1]); Q('packs', 1.79, -2.62, { n: 7, seed: 52, tall: 0.22 });
  thing('shelf', [re - 0.47, 0, -6.4, re, 0.94, -1.4]); thing('shelf', [re - 0.05, 1.12, -6.4, re, 2.1, -1.4]);
  const JINTAI = { x: R + 0.95, z: -6.2, yaw: 0.9 };
  colliders.push([JINTAI.x - 0.28, JINTAI.z - 0.28, JINTAI.x + 0.28, JINTAI.z + 0.28]);
  thing('jintai', [JINTAI.x - 0.28, 0, JINTAI.z - 0.28, JINTAI.x + 0.28, 1.68, JINTAI.z + 0.28]);

  // チャイムの あとに あらわれる物
  if (hard) {
    thing('sheet_b', [A + RW - TH - 0.34, 1.135, -4.2, A + RW - TH - 0.08, 1.15, -3.9], { item: 'sheet', pad: 0.12, hidden: true });
    thing('sheet_c', [R + 5.5, 0.785, -2.52, R + 5.76, 0.8, -2.22], { item: 'sheet', pad: 0.12, hidden: true });
    for (const [id, part, x, z] of [['heart2', 'heart', R + 3.15, -5.05], ['lungs2', 'lungs', R + 3.2, -2.3], ['stomach2', 'stomach', R + 5.45, -5.05]]) thing('part_' + id, [x, 0.79, z, x + 0.2, 0.93, z + 0.2], { item: 'part', part, color: colorOf(id, hue), pad: 0.1, hidden: true });
  }
  if (back) thing('efude', [R + 3.05, 0.785, -5.14, R + 3.35, 0.815, -4.98], { item: 'brush', pad: 0.2 });
  const SPOTS = { // もけいの パーツが ある ところ：[x, y, z, たかさ]
    chair: [B + 4.0, 0.42, -3.6, 0.18], sink: [12.3, 0.72, 0.2, 0.18], piano: [px + 1.0, 0, pz - 0.75, 0.1], shelf: [re - 0.36, 0.95, -2.5, 0.15],
    teacher: [A + 1.1, 0.87, -3.8, 0.16], locker: [A + RW - TH - 0.32, 1.135, -2.9, 0.16], song: [M + 6.7, 0.42, -5.1, 0.18], exit: [25.35, 0, 0.35, 0.16]
  };
  for (const part in at) { const [x, y, z, tall] = SPOTS[at[part]]; thing('part_' + part, [x, y, z, x + 0.2, y + tall, z + 0.2], { item: 'part', part, at: at[part], color: colorOf(part, hue), pad: 0.11, hidden: true }); }
  thing('note', [1.5, 0, 1.35, 1.75, 0.03, 1.65], { item: 'note', pad: 0.15, hidden: true });

  return {
    kagu, shutters: [{ door: 'S', x: X1 - TH - 0.045, n: -1, z0: 0.3, z1: 2.7, y1: 2.46 }], pipes, monos: OKI[3].list, leaf, boardR, hides, boxes, colliders, glass, decals, desks, chairs, patches, jars, doors, things, piano: PIANO, jintai: JINTAI, stairs, seals: [[X1 - TH - 0.06, 1.62, 1.1], [X1 - TH - 0.06, 1.62, 1.9]], sealTurn: -Math.PI / 2,
    start: { x: A + 7.05, z: -3.45, yaw: 1.25 }, arrive: { 2: { x: 26.6, z: 1.5, yaw: Math.PI / 2 }, 4: { x: -20.2, z: 1.5, yaw: -Math.PI / 2 } },
    lamp: { x: X1 - 0.8, y: 2.5, z: 1.5, color: 0x7dffb4, power: 0.8, distance: 7 },
    // 検査用：かならず 行ける場所
    places: { roomA: [A + 1.1, -0.8], roomABoard: [A + 0.5, -3.5], hallWest: [0.6, 1.5], musicRoom: [M + 1, -1.2], pianoSeat: [px + 0.75, pz + 0.95], scienceRoom: [R + 6.5, -1.2], jintaiFront: [R + 1.6, -5.4], farWest: [X0 + 0.7, 1.5], stairsTop: [26.7, 1.5], stairsEnd: [S.end - 1, 1.5], hallEast: [X1 - 0.8, 1.5], roomB: [B + 4.1, -2.6], roomBBack: [B + 6.0, -5] },
    bounds: [X0, ZN, S.end, ZS]
  };
}
