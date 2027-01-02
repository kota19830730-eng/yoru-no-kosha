// 1階の データ。西の かいだんから 来て、東の げんかんから 外へ。北がわに ほけん室（P）と 先生の へや（S）。
import { T } from '../text/ja.js';
import { createKit, H, TH, C } from './kit.js';
import { BOXES } from '../mysteries/keybox.js';
import { OKI } from './okimono.js';
import { nazoOf } from '../mysteries/nazo.js';

const X0 = 0, XH = 22, X1 = 30, ZS = 3, ZN = -7, ZE = -5; // XH＝ここから 東が げんかん
const P = { x: 2, w: 8 }, S = { x: 12, w: 10 };
const LINEN = 0xc3cac6, STONE = 0x8f9490;

// nazo＝この 夜の 答え（せの 高さ・かさの 数）
export function floor1(hard = false, back, up, nazo = nazoOf()) {
  const { kids, umbrellas } = BOXES[nazo.box], HARD_KASA = [0x8f3029, 0x2f5a78, 0xb99a3c, 0x4b6b45, 0x6a4a6e, 0xa9a496].slice(0, umbrellas).map((c, i) => [29.52 + (i % 2) * 0.2, -1.14 + i * Math.min(0.155, 0.64 / (umbrellas - 1)), c]);
  const kit = createKit(), { colliders, decals, patches, thing, box, wall, slideDoor, doubleDoor, lockers } = kit, hides = lockers(3.95, 10.4, 14.4);
  const solid = (b, c) => box('plain', ...b, c, true), put = (b, c) => box('plain', ...b, c);

  // ---- 床・天井・ろうか・げんかん
  box('hall', X0, -0.1, 0, X1, 0, ZS); box('ceil', X0, H, 0, X1, H + 0.1, ZS);
  box('hall', XH, -0.1, ZE, X1, 0, 0); box('ceil', XH, H, ZE, X1, H + 0.1, 0);
  for (const r of [P, S]) { box('room', r.x, -0.1, ZN, r.x + r.w, 0, 0); box('ceil', r.x, H, ZN, r.x + r.w, H + 0.1, 0); }
  const south = [];
  for (let x = 1; x + 1.9 <= X1 - 1; x += 2.45) {
    south.push({ a: x, b: x + 1.9, y0: 0.95, y1: 2.35 }); thing('moon', [x, 0.95, ZS - TH, x + 1.9, 2.35, ZS]);
    patches.push({ x0: x + 0.1, x1: x + 1.8, z0: 2.75, z1: 1.0, skew: 0.6, power: 1 });
  }
  wall('x', ZS, X0, X1, south);
  wall('x', 0, X0, XH, [{ a: 8.3, b: 9.5, y0: 0, y1: 2.02 }, { a: 4.6, b: 6.5, y0: 1.1, y1: 2.1 }, { a: 12.7, b: 13.9, y0: 0, y1: 2.02 }, { a: 15.2, b: 17.1, y0: 1.1, y1: 2.1 }, { a: 20.2, b: 21.4, y0: 0, y1: 2.02 }]);
  slideDoor('N1', 8.3, 9.5, -1.25); slideDoor('T1', 12.7, 13.9, -1.25); slideDoor('T2', 20.2, 21.4, -1.25);
  wall('z', X0, 0, ZS); wall('x', ZE, XH, X1); wall('z', X1, ZE, ZS, [{ a: 0.8, b: 2.2, y0: 0, y1: 2.05 }]);
  for (let x = 2.5; x < X1; x += 4.2) put([x, H - 0.07, 1.4, x + 1.2, H, 1.6], C.lamp);
  // 西：おりてきた とびら（もう あかない）
  for (const [a, b] of [[0.8, 1.495], [1.505, 2.2]]) { put([TH, 0, a, TH + 0.05, 2.05, b], C.door); put([TH + 0.05, 1.15, a + 0.13, TH + 0.056, 1.75, b - 0.13], 0x2a3448); put([TH + 0.05, 0.2, a + 0.13, TH + 0.056, 0.95, b - 0.13], C.wood); }
  thing('upstairs', [TH, 0, 0.8, TH + 0.06, 2.05, 2.2]);
  // 東：外への とびら（おふだ 1まい）
  doubleDoor('X', X1, -1, 'X', { once: true });
  decals.push({ kind: 'exit', w: 0.9, h: 0.3, at: [X1 - TH - 0.03, 2.4, 1.5], n: '-x', glow: true, text: T.exitSign });
  put([X1 + 0.1, -0.1, -1, X1 + 3, 0, 4], 0x39424a);
  // 名ふだ・しょうかき・はり紙
  for (const [x, text] of [[8, T.signNurse], [12.4, T.signStaff], [19.9, T.signStaff], [22, T.signDoorway]]) {
    put([x - 0.02, 2.3, TH, x + 0.02, 2.52, 0.62], C.cream);
    for (const n of ['+x', '-x']) decals.push({ kind: 'sign', w: 0.5, h: 0.2, at: [x + (n === '+x' ? 0.026 : -0.026), 2.41, 0.345], n, text });
  }
  colliders.push([11.16, 0.1, 11.42, 0.4]); thing('fire', [11.16, 0, 0.1, 11.42, 0.6, 0.4]);
  for (const [id, x, text, color] of [['posterStep', 3.2, T.posterStep, '#5f7f8a'], ['poster', 18, T.posterHome, '#a8573f']]) {
    decals.push({ kind: 'poster', w: 0.55, h: 0.75, at: [x, 1.6, TH + 0.006], n: '+z', text, color }); thing(id, [x - 0.275, 1.225, TH, x + 0.275, 1.975, TH + 0.01]);
  }

  decals.push({ kind: 'clover', w: 0.26, h: 0.29, at: [19.3, 0.86, TH + 0.007], n: '+z', clear: true }); thing('clover', [19.16, 0.7, TH, 19.44, 1.02, TH + 0.012], { pad: 0.05 }); // だれかの らくがき（4階の 手がかり）
  const leaf = [19.32, 0.46]; thing('yotsu', [leaf[0] - 0.1, 0, leaf[1] - 0.1, leaf[0] + 0.1, 0.06, leaf[1] + 0.1], { item: 'leaf', hidden: true, pad: 0.14 });

  // ---- 部屋の 外がわの 壁と まど
  for (const [r, offs] of [[P, [0.6, 3.05, 5.5]], [S, [0.8, 3.9, 7]]]) {
    const wins = offs.map(o => ({ a: r.x + o, b: r.x + o + 1.9, y0: 0.95, y1: 2.35 })); wall('x', ZN, r.x, r.x + r.w, wins);
    for (const h of wins) {
      thing('town', [h.a, h.y0, ZN, h.b, h.y1, ZN + TH]); patches.push({ x0: h.a + 0.2, x1: h.b - 0.2, z0: ZN + 0.3, z1: ZN + 1.9, skew: 0.35, power: 0.5 });
      for (const x of [h.a, h.b]) put([x - 0.14, 0.75, ZN + TH + 0.045, x + 0.15, 2.5, ZN + TH + 0.11], r === P ? 0x7b8f86 : 0x6b6a52);
    }
    for (let x = 1.6; x + 1.2 < r.w; x += 3.2) for (const z of [-5.2, -2.2]) put([r.x + x, H - 0.07, z, r.x + x + 1.2, H, z + 0.2], C.lamp);
    wall('z', r.x, ZN, 0); wall('z', r.x + r.w, ZN, 0);
  }

  // ---- ほけん室：ベッド 2つ・カーテン・せの 高さの はしら
  const bed = (x, z) => {
    for (const a of [x, x + 0.95]) for (const b of [z, z + 1.95]) put([a, 0, b, a + 0.05, 0.45, b + 0.05], C.steel);
    solid([x, 0.34, z, x + 1, 0.42, z + 2], C.steel); put([x + 0.02, 0.42, z + 0.03, x + 0.98, 0.56, z + 1.97], 0xc9cdc6); put([x + 0.2, 0.56, z + 0.1, x + 0.8, 0.66, z + 0.45], 0xd6d6cb);
    put([x, 0.42, z, x + 1, 0.95, z + 0.04], C.steel); put([x + 0.01, 0.56, z + 0.75, x + 0.99, 0.6, z + 1.98], 0x7d95a0);
  };
  bed(2.35, -6.75); bed(4.75, -6.75); thing('hankachi', [5.08, 0.6, -5.3, 5.4, 0.64, -5.02], { hidden: true, pad: 0.08, ...(hard ? { item: 'cloth' } : {}) }); if (hard) thing('makura', [3.55, 0, -5.78, 3.95, 0.12, -5.44], { item: 'pillow', pad: 0.1 }); thing('bed', [2.35, 0, -6.75, 3.35, 0.66, -4.75]);
  for (let i = 0; i < 9; i++) put([5.98 + (i % 2) * 0.03, 0.32, -6.8 + i * 0.27, 6.01 + (i % 2) * 0.03, 2.1, -6.54 + i * 0.27], LINEN);
  const curtainBlock = [4.2, -4.46, 6.05, -4.34]; // 前の カーテンは うごくので props1 が 作る
  put([4.2, 2.1, -4.42, 6.04, 2.13, -4.38], C.steel); put([5.98, 2.1, -6.92, 6.04, 2.13, -4.38], C.steel);
  colliders.push(curtainBlock, [5.94, -6.9, 6.06, -4.36]); thing('curtain', [4.2, 0.32, -4.44, 6.08, 2.1, -4.34]); thing('curtain', [5.95, 0.32, -6.8, 6.08, 2.1, -4.44]);
  const west = P.x + TH;
  decals.push({ kind: 'record', kids, w: 0.8, h: 0.62, at: [west + 0.008, 1.5, -1.7], n: '+x' }); thing('record', [west, 1.19, -2.1, west + 0.012, 1.81, -1.3]);
  solid([west, 0, -3.28, west + 0.08, 1.95, -2.92], C.wood); put([west, 0, -3.35, P.x + 0.55, 0.06, -2.85], C.woodDark);
  decals.push({ kind: 'pole', kids, w: 0.34, h: 1.02, at: [west + 0.086, 1.3, -3.1], n: '+x' }); thing('pole', [west, 0, -3.35, west + 0.09, 1.95, -2.85]);
  const east = P.x + P.w - TH;
  solid([9.45, 0, -6.2, east, 1.9, -4.4], 0xb9beb8); for (const z of [-6.12, -5.27]) { put([9.436, 1.0, z, 9.45, 1.82, z + 0.8], 0x33424c); put([9.436, 0.1, z, 9.45, 0.9, z + 0.8], 0xa7ada7); }
  for (let i = 0; i < 9; i++) put([9.41, 1.05 + (i % 3) * 0.26, -6.05 + i * 0.18, 9.435, 1.2 + (i % 3) * 0.26, -5.96 + i * 0.18], [0x7d5a3a, 0x4f6d62, 0xc9c2a6][i % 3]);
  thing('medicine', [9.4, 0, -6.2, east, 1.9, -4.4]);
  decals.push({ kind: 'eyechart', w: 0.62, h: 0.95, at: [east - 0.008, 1.55, -2.9], n: '-x' }); thing('eyechart', [east - 0.012, 1.07, -3.21, east, 2.03, -2.59]);
  solid([7.0, 0, -6.6, 8.3, 0.7, -5.95], C.steel); put([6.95, 0.7, -6.65, 8.35, 0.74, -5.9], 0xb7ae97); put([7.2, 0.74, -6.4, 7.5, 0.76, -6.1], C.cream); put([7.95, 0.74, -6.45, 8.1, 0.95, -6.3], 0x5b6f78); thing('nursedesk', [6.95, 0, -6.65, 8.35, 0.78, -5.9]);

  // ---- 先生の へや：つくえの しま・黒板・かぎばこ
  const desk = (x, z, k) => {
    solid([x, 0, z, x + 1.18, 0.7, z + 0.68], C.steelDark); put([x - 0.01, 0.7, z - 0.01, x + 1.19, 0.73, z + 0.69], 0x9b9a8c);
    for (let i = 0; i < 2 + k % 3; i++) { const d = (i * k % 3) * 0.02; put([x + 0.1 + d, 0.73 + i * 0.035, z + 0.14, x + 0.42 + d, 0.763 + i * 0.035, z + 0.54], [0xcfc7ad, 0x5f7f8a, 0xb9ab86, 0x8a5a48][(i + k) % 4]); }
    if (k % 2) for (let i = 0; i < 4; i++) put([x + 0.72 + i * 0.07, 0.73, z + 0.2, x + 0.78 + i * 0.07, 0.98 - (i * 3 + k) % 4 * 0.02, z + 0.44], [0x3f5662, 0x6a3b32, 0x57603c, 0x41384a][(i + k) % 4]);
  };
  for (let i = 0; i < 4; i++) { desk(14.5 + i * 1.22, -4.35, i + 1); desk(14.5 + i * 1.22, -3.64, i + 4); }
  thing('staffdesk', [14.5, 0, -4.36, 19.36, 0.72, -2.95]);
  put([17.95, 0.73, -3.25, 18.17, 0.79, -3.05], 0x22242a); put([17.92, 0.79, -3.2, 18.2, 0.83, -3.1], 0x2c2f36); thing('phone', [17.9, 0.73, -3.3, 18.22, 0.86, -3.0], { pad: 0.05 });
  const bw = S.x + TH; decals.push({ kind: 'board', w: 4.4, h: 1.2, at: [bw + 0.02, 1.55, -3.6], n: '+x', text: T.boardS, style: 'S' }, { kind: 'clock', w: 0.44, h: 0.44, at: [bw + 0.02, 2.58, -3.6], n: '+x' });
  for (const [y0, y1, a, b] of [[0.9, 0.95, -5.85, -1.35], [2.15, 2.2, -5.85, -1.35], [0.95, 2.15, -5.85, -5.8], [0.95, 2.15, -1.4, -1.35]]) put([bw, y0, a, bw + 0.045, y1, b], C.wood);
  thing('boardS', [bw, 0.9, -5.85, bw + 0.05, 2.2, -1.35]); thing('clock', [bw, 2.36, -3.82, bw + 0.03, 2.8, -3.38]);
  const bx = XH - TH; put([bx - 0.02, 1.12, -3.95, bx, 1.72, -3.15], 0x4a5058);
  for (const [y0, y1, a, b] of [[1.1, 1.14, -3.97, -3.13], [1.7, 1.74, -3.97, -3.13], [1.1, 1.74, -3.97, -3.93], [1.1, 1.74, -3.17, -3.13]]) put([bx - 0.13, y0, a, bx, y1, b], C.steelDark);
  decals.push({ kind: 'kashi', w: 0.45, h: 0.6, at: [bx - 0.008, 1.52, -2.5], n: '-x' }); thing('kashi', [bx - 0.012, 1.22, -2.725, bx, 1.82, -2.275]);
  thing('keybox', [bx - 0.16, 1.1, -3.97, bx, 1.74, -3.13]);
  solid([bx - 0.45, 0, -6.6, bx, 1.8, -4.7], 0x7f867f);
  for (let i = 0; i < 3; i++) for (const z of [-6.55, -5.62]) { put([bx - 0.462, 0.08 + i * 0.58, z, bx - 0.45, 0.6 + i * 0.58, z + 0.88], 0x959c94); put([bx - 0.475, 0.33 + i * 0.58, z + 0.36, bx - 0.462, 0.37 + i * 0.58, z + 0.52], 0x3b4046); }
  thing('cabinet', [bx - 0.48, 0, -6.6, bx, 1.8, -4.7]);

  // ---- げんかん：くつばこ・石の 台・かさ立て
  [23.3, 28.2].forEach((x, n) => {
    solid([x, 0, -4.5, x + 0.4, 1.5, -1.5], C.woodDark); put([x - 0.02, 1.5, -4.52, x + 0.42, 1.54, -1.48], C.wood); thing('cubby', [x, 0, -4.5, x + 0.4, 1.52, -1.5]);
    for (const s of [1, -1]) decals.push({ kind: 'cubby', w: 2.96, h: 1.42, at: [s > 0 ? x + 0.406 : x - 0.006, 0.76, -3], n: s > 0 ? '+x' : '-x', shoes: n === 0 && s > 0 });
  });
  // +x を 向いた 絵は 左が 南（z の 大きい ほう）
  thing('shoes', [23.69, 0.8, -2.6, 23.74, 1.12, -2.34], { pad: 0.05 });
  for (const [y0, y1, k, c] of [[0, 0.14, 0.62, STONE], [0.14, 0.62, 0.48, 0x7e8480], [0.62, 0.72, 0.55, STONE]]) put([26 - k, y0, -3 - k, 26 + k, y1, -3 + k], c);
  colliders.push([25.38, -3.62, 26.62, -2.38]); decals.push({ kind: 'plate', w: 0.8, h: 0.4, at: [26, 0.38, -2.512], n: '+z' }); thing('pedestal', [25.38, 0, -3.62, 26.62, 1.0, -2.38]);
  // げんかんの 時計：はりは props1 が 作る（さいごに 動きだす）
  decals.push({ kind: 'clock', w: 0.44, h: 0.44, at: [X1 - TH - 0.02, 2.2, -0.45], n: '-x', blank: true }); thing('clock', [X1 - TH - 0.03, 1.98, -0.67, X1 - TH, 2.42, -0.23]);
  solid([29.45, 0, -1.2, 29.85, 0.5, -0.4], C.steelDark); for (const [x, z, c] of hard ? HARD_KASA : [[29.55, -1.0, 0x8f3029], [29.72, -0.62, 0x8f3029]]) { if (hard) { put([x - 0.02, 0.3, z - 0.02, x + 0.05, 0.86, z + 0.05], c); put([x, 0.86, z, x + 0.03, 0.96, z + 0.03], 0xb9a47c); put([x - 0.07, 0.96, z, x + 0.03, 0.99, z + 0.03], 0xb9a47c); } else put([x, 0.1, z, x + 0.03, 0.85, z + 0.03], c); } thing('umbrella', [29.45, 0, -1.2, 29.85, 0.9, -0.4]);

  colliders.push(...OKI[1].solid);
  return { ...kit, monos: OKI[1].list, leaf, hides, curtainBlock, pedestal: [26, 0.72, -3], keybox: [bx, 1.42, -3.55], safe: { x: 3.9, z: -4.0, yaw: -Math.PI * 0.75 },
    kinjiro: { from: 9.2, to: 21, near: [3, 8.5], z: 1.5, hall: XH },
    seals: [[X1 - TH - 0.075, 1.5, 1.5]], sealTurn: -Math.PI / 2,
    start: { x: 0.95, z: 1.5, yaw: -Math.PI / 2 }, lamp: { x: 29, y: 2.4, z: 1.5, color: 0x7dffb4, power: 0.8, distance: 7 },
    places: { hallWest: [0.9, 1.5], nurse: [8.9, -0.8], pole: [3.3, -2.8], staff: [13.3, -0.8], staffEast: [20.8, -0.8], box: [20.9, -3.5], entrance: [26, -1.6], exit: [29.2, 1.5], beyond: [30.8, 1.5] },
    bounds: [X0, ZN, X1, ZS] };
}
