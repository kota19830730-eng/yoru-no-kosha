// ないはずの 4階。3階の 東 半分を かがみに うつした もの（x → 26 - x）。数が あわない 物だけ、ここで 足す。
import { T } from '../text/ja.js';
import { floor3 } from './floor3.js';
import { TH, H, C } from './kit.js';

const W = 26, LOW = -0.075, HIGH = 26.075, STAIRS = { x: 27, n: 9, run: 0.3, rise: 0.15, z0: 0.8, z1: 2.2 };
const OTHER = { '+x': '-x', '-x': '+x' }, DROP = /^(stack|chair|sheet|keyB|note|part_|shutter|step|stair4|stain|clover|poster|yotsu)/;
const flip = b => [W - b[3], b[1], b[2], W - b[0], b[4], b[5]], flat = b => [W - b[2], b[1], W - b[0], b[3]];
export const heightOf4 = x => x < STAIRS.x ? 0 : -Math.min(STAIRS.n, Math.floor((x - STAIRS.x) / STAIRS.run) + 1) * STAIRS.rise;

export function floor4() {
  const S = floor3(), inside = (a, b) => b > LOW + 0.002 && a < HIGH - 0.002, clip = (a, b) => [Math.max(LOW, a), Math.min(HIGH, b)];
  const boxes = S.boxes.filter(o => inside(o.b[0], o.b[3])).map(o => { const [a, e] = clip(o.b[0], o.b[3]), b = [...o.b]; b[0] = a; b[3] = e; return { ...o, b: flip(b) }; });
  // 3年2組の つみあげた つくえと いすは、ここには ない
  const gone = new Set([...S.desks.filter(d => d.x > 13).map(d => [d.x - 0.2, d.z - 0.325, d.x + 0.2, d.z + 0.325].join()), [17.9, -3.7, 18.3, -3.3].join()]), near = (c, k) => { const q = k.split(',').map(Number); return c.every((v, i) => Math.abs(v - q[i]) < 1e-6); };
  const colliders = S.colliders.filter(c => inside(c[0], c[2]) && ![...gone].some(k => near(c, k))).map(c => { const [a, e] = clip(c[0], c[2]); return flat([a, c[1], e, c[3]]); });
  const doors = S.doors.filter(d => /^[AB]/.test(d.id)).map(d => ({ ...d, lock: d.id[0] === 'B' ? 'B' : null, closed: flat(d.closed), leaves: d.leaves.map(l => ({ ...l, slide: -l.slide, parts: l.parts.map(p => ({ ...p, b: flip(p.b) })) })) }));
  const things = S.things.filter(t => !DROP.test(t.id) && inside(t.b[0], t.b[3]) && !['W', 'S'].includes(t.door) && t.b[0] > LOW && t.b[3] < HIGH).map(t => ({ ...t, b: flip(t.b), ...(t.door ? { slide: -t.slide } : {}), ...(t.at !== undefined ? { at: W - t.at } : {}) }));
  const thing = (id, b, more = {}) => things.push({ id, b, ...more }), box = (m, x0, y0, z0, x1, y1, z1, c = C.white) => boxes.push({ m, b: [x0, y0, z0, x1, y1, z1], c });
  // 字も 絵も うらがえし。黒板の ことばだけ ちがう
  const decals = S.decals.filter(d => d.at[0] > LOW && d.at[0] < HIGH && !['clover', 'stain'].includes(d.kind)).map(d => ({ ...d, at: [W - d.at[0], d.at[1], d.at[2]], n: OTHER[d.n] || d.n, flip: true, ...(d.kind === 'clock' ? { blank: true } : {}), ...(d.kind === 'board' ? { style: 'B', text: d.style === 'A' ? T.board4A : T.board4B } : {}), ...(d.kind === 'sign' && d.text === T.signRoomB ? { text: T.sign4 } : {}) }));
  for (const d of S.decals.filter(d => d.kind === 'poster' && d.at[0] > 0)) thing('poster', [W - d.at[0] - d.w / 2, d.at[1] - d.h / 2, TH, W - d.at[0] + d.w / 2, d.at[1] + d.h / 2, TH + 0.01]);

  // ---- 西の はし：おりた ままの シャッター
  box('plain', TH, 0, 0.3, TH + 0.012, 2.5, 2.7, C.steelDark); const shutters = [{ x: TH + 0.045, n: 1, z0: 0.3, z1: 2.7, y1: 2.5 }]; // 形は builder.js の shutterGeo
  box('wall', LOW, 0, 0.3, TH, 2.5, 2.7); colliders.push([LOW, 0.3, TH + 0.06, 2.7]); thing('shutter4', [0, 0, 0.35, TH + 0.06, 2.45, 2.65]);

  // ---- 東の はし：来た 階だん（下へ）
  box('hall', HIGH, -0.1, STAIRS.z0 - 0.1, STAIRS.x, 0, STAIRS.z1 + 0.1); box('ceil', HIGH, H, STAIRS.z0 - 0.1, 30.2, H + 0.1, STAIRS.z1 + 0.1);
  for (const [a, b] of [[STAIRS.z0 - 0.15, STAIRS.z0], [STAIRS.z1, STAIRS.z1 + 0.15]]) { box('wall', HIGH, -2, a, 30.2, H, b); colliders.push([HIGH, a, 30.2, b]); }
  for (let i = 0; i < STAIRS.n; i++) { const x = STAIRS.x + i * STAIRS.run, y = -(i + 1) * STAIRS.rise; box('hall', x, y - 0.2, STAIRS.z0, x + STAIRS.run, y, STAIRS.z1); box('plain', x, y - 0.004, STAIRS.z0, x + 0.035, y + 0.003, STAIRS.z1, C.steelDark); }
  box('plain', 29.9, -2, STAIRS.z0, 30, H, STAIRS.z1, C.black); colliders.push([29.7, STAIRS.z0, 30, STAIRS.z1]); thing('down4', [STAIRS.x, -0.5, STAIRS.z0, STAIRS.x + 0.9, 0.02, STAIRS.z1]);

  // ---- 下には ない もの 3つ。それぞれに 1字の 紙が ついている
  thing('satchel', [16.08, 1.13, -3.4, 16.5, 1.5, -2.9], { fu: 'ba' });
  decals.push({ kind: 'paper', w: 0.42, h: 0.62, at: [16.085, 1.75, -1.4], n: '+x', text: T.calligraphy4, flip: true }); thing('calli', [16.075, 1.44, -1.61, 16.1, 2.06, -1.19], { fu: 'tsu', pad: 0.03 });
  thing('lunch', [19.1, 0.7, -4.45, 19.5, 0.92, -3.95], { fu: 'yo' });

  // ---- つくえが 1つだけの 教室
  const desks = S.desks.filter(d => d.x > 0 && d.x < 12).map(d => ({ ...d, x: W - d.x, turn: true })), chairs = S.chairs.filter(c => c.x > 0 && c.x < 12).map(c => ({ ...c, x: W - c.x, turn: !c.turn })), LONE = { x: 8, z: -3.5 };
  desks.push({ ...LONE, turn: true }); chairs.push({ x: LONE.x - 0.42, z: LONE.z, turn: true }); colliders.push([LONE.x - 0.2, LONE.z - 0.325, LONE.x + 0.2, LONE.z + 0.325], [LONE.x - 0.62, LONE.z - 0.2, LONE.x - 0.2, LONE.z + 0.2]);
  thing('lonely', [LONE.x - 0.2, 0, LONE.z - 0.325, LONE.x + 0.2, 0.74, LONE.z + 0.325]);

  return {
    mirror: W, kaguMir: S.kagu.filter(q => ['lockers', 'teacher'].includes(q.k) || q.k === 'sink'), kagu: [{ k: 'tray', list: desks.slice(0, -1).map(d => [d.x, d.z, true]) }], shutters, hides: S.hides.filter(x => x > 0).map(x => W - x), boxes, colliders, glass: S.glass.filter(b => inside(b[0], b[3])).map(flip), decals, desks, chairs, jars: [], pipes: S.pipes.map(o => ({ ...o, a: [W - o.a[0], o.a[1], o.a[2]], b: [W - o.b[0], o.b[1], o.b[2]] })), monos: S.monos.filter(o => inside(o.at[0], o.at[0]) && !(o.at[0] > 9 && o.at[0] < 10)).map(o => ({ ...o, at: [W - o.at[0], o.at[1], o.at[2]], yaw: -(o.yaw || 0), ...(o.tilt ? { tilt: [o.tilt[0], o.tilt[1]] } : {}) })), doors, things, seals: [], lone: LONE,
    patches: S.patches.filter(p => p.x0 > 0 && p.x1 < W).map(p => ({ ...p, x0: W - p.x1, x1: W - p.x0, skew: -p.skew })),
    clocks: S.decals.filter(d => d.kind === 'clock' && d.at[0] > 0).map(d => [W - d.at[0], d.at[1], d.at[2]]),
    start: { x: 25.1, z: 1.5, yaw: Math.PI / 2 }, lamp: { x: 0.8, y: 2.5, z: 1.5, color: 0x7dffb4, power: 0.8, distance: 7 },
    places: { hallWest: [0.8, 1.5], hallEast: [25.3, 1.5], roomA: [24.9 - 0.4, -0.8], satchel: [15.6 + 1.6, -3.1], lunch: [19.9, -4.9], stairs: [28, 1.5], lonely: [9.2, -3.5] }, bounds: [0, -7, 27, 3]
  };
}
