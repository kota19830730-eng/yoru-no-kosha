// はじまりと おわりの 場面。だんどり だけ（画面なしで 検査できる）。3D は world/cast.js、つなぐのは main.js。
// 1こま＝{ sec 長さ, say ことば, who 話す人, set すぐ かえる, to・over なめらかに かえる（flat＝同じ 速さで）, sound, call, wait おすまで まつ, center 正面を 向く }
import { T } from '../text/ja.js';
import { asaSteps } from './asa.js';

const W = Math.PI / 2;
// 3年1組の まどに 近い せき・立ちあがった 所（3階の start と 同じ）・ろうかの おばけの うしろ
export const SEAT = { px: 8.5, py: 1.08, pz: -4.2, yaw: W, pitch: -0.07 }, STAND = { px: 9.05, py: 1.35, pz: -3.45, yaw: 1.25, pitch: 0 };
const HALL = { px: 5.3, py: 1.5, pz: 2.45, yaw: -0.36, pitch: -0.07, zoom: 0.62, moon: 0.22 };
// day 昼の明るさ・dusk 夕やけの色・lid まぶた・fade まく・white まくの色・lamp つくえの ライト（2＝手に もった）・kid 0ねている 1起きた 2立った
// crowd 子どもたち（1放課後 2朝）・chase 走る 2人・leave みんな 帰る・bye 友だちが 帰る・hand 手を ふる・door 前の とびら・gaya がやがやの 大きさ
// zoom 画角（小さいほど よる）・moon 夜の 明るさ
// run みんなが にげる・last さいごの 子が にげる・wave 手を ふる・fall ころぶ・note つくえの ノート
const NIGHT = { day: 0, dusk: 0, lid: 0, fade: 0, white: 0, lamp: 0, kid: 0, run: 0, last: 0, wave: 0, fall: 0, note: 0, seat: 0, here: 0, raise: 0, cup: 0, teach: 0, cast: 0, zoom: 1, moon: 0, crowd: 0, chase: 0, leave: 0, bye: 0, hand: 0, door: 0, gaya: 0 };
const line = (o, extra = {}) => ({ say: o[1], who: o[0], ...extra });

// scare＝びっくり演出 あり、again＝2回目
export function opening({ scare = true, again = false } = {}) {
  const L = T.opening;
  return [
    // にぎやかな 放課後。まどの 夕やけから 教室へ、走る 2人が よこを ぬけて いく
    { set: { ...NIGHT, ...SEAT, yaw: W - 0.62, pitch: 0.03, day: 1, dusk: 1, fade: 1, crowd: 1, door: 1, gaya: 1 }, to: { fade: 0 }, over: 1.4, sec: 1.5, sound: ['chair', { pan: -0.4 }] },
    line(L.wait, { to: { chase: 1, yaw: W, pitch: -0.02 }, over: 4.2, flat: true, sound: ['patter', { pan: 0.6 }], sec: 2.4 }),
    line(L.talk[0], { to: { gaya: 0.55 }, over: 1.5 }), line(L.talk[1], { sound: ['chair', { pan: 0.5 }] }), line(L.talk[2]),
    // チャイムで みんな 帰る
    line(L.bell, { sound: ['chime', { vol: 0.7 }], to: { leave: 1 }, over: 7.5, flat: true, sec: 3 }),
    line(L.talk[3], { to: { gaya: 0.3 }, over: 2 }), line(L.bye, { to: { hand: 1 }, over: 0.4 }),
    { sec: 5, set: { hand: 0 }, to: { bye: 1, yaw: 2.12, gaya: 0 }, over: 6, flat: true, sound: ['patter', { pan: -0.5, vol: 0.5 }], center: true },
    { sec: 1.6, to: { door: 0 }, over: 0.8, sound: ['door'] },
    line(L.quiet, { to: { yaw: W, pitch: -0.07 }, over: 2.6, sound: ['crow'] }),
    // うとうと…。目を あけるたびに 暗く なる
    line(L.sleepy, { to: { lid: 0.55, pitch: -0.42, day: 0.72 }, over: 3, center: true }),
    { sec: 1.9, to: { lid: 1, pitch: -0.55 }, over: 1.7 }, { sec: 1.5, set: { day: 0.3 }, to: { lid: 0.6 }, over: 1.2 },
    { sec: 1.4, to: { lid: 1, pitch: -0.7 }, over: 1.1 },
    { sec: 2, set: { day: 0, dusk: 0, lamp: 1, crowd: 0, door: 0, gaya: 0 }, call: 'night', sound: ['chalk'] },
    line(again ? L.hushAgain : L.hush, { sec: 2.4 }),
    { sec: 1.8, to: { lid: 0, pitch: 0.12 }, over: 1.9 },
    { sec: 1.1, sound: scare ? ['rattle', { pan: -0.7 }] : ['hop'] }, { sec: 1.8, sound: ['patter', { pan: -0.7 }] },
    line(L.wake), line(L.dark),
    line(L.lamp, { to: { pitch: -0.34 }, over: 1.4, center: true }),
    { ...line(L.seal), to: { pitch: -0.42, zoom: 0.5 }, over: 1.3, wait: true, center: true },
    // ライトを むけると、黒板に さっきは なかった 1行
    { sec: 2.2, call: 'torch', set: { lamp: 2 }, to: { ...STAND, yaw: W, pitch: 0.05, zoom: 0.68 }, over: 2, sound: ['snap'] },
    line(L.board, { sec: 3.6 }),
    { sec: 1, to: { yaw: STAND.yaw, pitch: STAND.pitch, zoom: 1 }, over: 0.9 }
  ];
}

// 朝の 出せき（よつばを つれて きた とき）。seat＝みんな せきに いる・here よつばの うっすら・raise 手を あげる・cup 空の カップ・teach 教だんの 先生（1 みんなを 見る 2 名ぼを 見る 3 にっこり うなずく）
// FRONT＝前の 子の よこから 先生を のぞく
const FRONT = { px: 8.35, py: 1.22, pz: -3.74, yaw: W + 0.03, pitch: 0.025, zoom: 0.4 };
const rollCall = L => [
  { sec: 1.3, to: { fade: 1, white: 1, gaya: 0 }, over: 1.1, sound: ['chime', { vol: 0.6 }] },
  { sec: 1.4, set: { crowd: 0, seat: 1, teach: 1 }, to: { fade: 0 }, over: 1.2 },
  line(L.roll, { sec: 3.4, to: FRONT, over: 2.2, center: true }), line(L.more, { sec: 4.2, set: { teach: 2 } }), { sec: 1.6, set: { teach: 1 }, to: { px: SEAT.px, py: SEAT.py, pz: SEAT.pz, yaw: 1.02, pitch: -0.05, zoom: 0.78 }, over: 1.8, center: true }, line(L.none, { sec: 1.8, to: { here: 1 }, over: 2.2 }),
  line(L.yes, { sec: 3.4, to: { raise: 1 }, over: 0.7, sound: ['koeWa', { vol: 0.5 }] }), line(L.heard), line(L.here, { sec: 3.2 }), { sec: 3.4, set: { teach: 3 }, to: FRONT, over: 1.5, center: true },
  { sec: 1.2, set: { teach: 1 }, to: { ...SEAT, zoom: 1, raise: 0, here: 0.6 }, over: 1.2 }
], pudding = L => [
  { sec: 1.1, to: { fade: 1 }, over: 0.9 }, { sec: 1.2, set: { cast: 3, cup: 1, note: 0, here: 0.7, raise: 0, px: 7.62, py: 1.24, pz: -4.86, yaw: 0.9, pitch: -0.4, zoom: 0.72, fade: 1 }, to: { fade: 0 }, over: 1 },
  line(L.lunch, { sec: 3.6 }), line(L.ate, { sec: 3.2, sound: ['purun'] })
];
// eighth＝4階の 子を つれて きた・asa＝朝の 答え合わせに 出す 相手（core/asa.js）
export function epilogue({ eighth = false, asa = [] } = {}) {
  const L = T.epilogue, morning = { ...NIGHT, ...SEAT, day: 1, cast: 3, crowd: 2, door: 1, gaya: 0.6, lid: 0, white: 1, fade: 1 };
  return [
    { set: { ...NIGHT, ...HALL, fade: 1, white: 1, lamp: 1, cast: 1 }, to: { white: 0 }, over: 1.4, sec: 1.4, call: 'night' },
    line(L.before, { to: { fade: 0 }, over: 2.4, sec: 3.4 }),
    line(L.hush), line(L.lamp), line(L.lend), line(L.board),
    { sec: 1.3, to: { kid: 1 }, over: 1.6 },
    line(L.wakes),
    { sec: 1, sound: ['rattle', { pan: 0.2 }] },
    line(L.who), line(L.sorry),
    line(L.run, { to: { run: 1 }, over: 2.6, sound: ['patter', { pan: 0.5 }], sec: 2.8 }),
    line(L.stay),
    { sec: 1.6, to: { kid: 2 }, over: 1.3, set: { lamp: 2 }, sound: ['snap'] },
    line(L.bright, { to: { last: 1 }, over: 1.6, sound: ['hop'] }),
    line(L.known, { sec: 4 }), line(L.kind, { sec: 4.2, to: { fade: 1, white: 1 }, over: 4 }),
    ...asaSteps(asa),
    // つぎの 朝。はじまりと 同じ せき
    { sec: 1, set: morning, call: 'morning' },
    { sec: 2, to: { fade: 0 }, over: 2.2, sound: ['bird'] },
    line(L.talk[0]), line(L.talk[1]), line(L.talk[2]), line(L.talk[3], { sec: 3.4 }), line(L.talk[4]), ...(eighth ? rollCall(L) : []),
    line(L.desk, { set: { note: 1 }, to: { pitch: -0.5 }, over: 1.6, center: true, sound: ['page'] }), line(L.note),
    { sec: 1.7, to: { yaw: 2.58, pitch: 0.06, zoom: 0.5 }, over: 1.6, center: true, sound: ['hop'], set: { cast: 2 } },
    { sec: 2.4, to: { wave: 1 }, over: 0.8 },
    line(L.bye, { sec: 3.4 }),
    { sec: 1.5, to: { fall: 1 }, over: 0.6, sound: ['tumble'] },
    line(L.ouch, { to: { fall: 0.32 }, over: 1.1, sec: 2.8, sound: ['drop'] }), line(L.friend, { to: { fall: 1 }, over: 0.5 }), ...(eighth ? pudding(L) : []),
    { sec: 1.6, to: { fade: 1, white: 1 }, over: 1.4 }
  ];
}

const ease = k => k * k * (3 - 2 * k), LEAD = 0.3;
// 読みおわるくらいの 長さ
export const readTime = s => Math.max(2.2, 1.3 + s.replace(/\s/g, '').length * 0.13);

export function createMovie(steps, { sound = () => {}, onCaption = () => {}, onCall = () => {}, onEnd = () => {} } = {}) {
  const v = {}, moves = {}; let i = -1, age = 0, over = false;
  let noisy = 0; const look = { x: 0, y: 0, center: false };
  function next() {
    age = 0; const s = steps[++i]; v.who = s && s.say ? s.who : null;
    if (!s) { over = true; onCaption(''); onEnd(v); return; }
    Object.assign(v, s.set); for (const k in s.set) delete moves[k];
    if (s.center) look.center = true; if (s.call) { if (s.call !== 'torch') look.x = look.y = 0; onCall(s.call); }
    for (const k in s.to) moves[k] = { a: v[k], b: s.to[k], t: 0, sec: s.over || 1, flat: s.flat };
    onCaption(s.say || '', s.who); if (s.sound) sound(...s.sound); if (s.say && s.who !== 'me' && s.who !== 'quiet') sound('murmur', { who: s.who, n: Math.min(9, Math.ceil(s.say.replace(/[\s「」…]/g, '').length / 2)) });
  }
  const length = s => s.sec || readTime(s.say);
  next();
  return {
    v, look, isOver: () => over, waiting: () => !over && !!steps[i].wait,
    // タップ・E：ことばは つぎへ。まっている ところは すすむ
    tap() { if (!over && steps[i].say && age > LEAD) next(); },
    skip() { if (!over) { i = steps.length - 1; next(); } },
    // 見回す（正面から 少しだけ）
    turn(x, y) { if (Math.abs(x) + Math.abs(y) > 0.002) look.center = false; look.x = Math.max(-1.2, Math.min(1.2, look.x - x)); look.y = Math.max(-0.5, Math.min(0.5, look.y - y)); },
    update(dt) {
      if (over) return; age += dt;
      for (const k in moves) { const m = moves[k]; m.t = Math.min(1, m.t + dt / m.sec); v[k] = m.a + (m.b - m.a) * (m.flat ? m.t : ease(m.t)); if (m.t === 1) delete moves[k]; }
      if (v.gaya > 0.02 && (noisy -= dt) <= 0) { noisy = 2.2; sound('gaya', { vol: v.gaya }); }
      if (look.center) { const k = Math.exp(-dt * 3); look.x *= k; look.y *= k; }
      if (!steps[i].wait && age >= length(steps[i])) next();
    }
  };
}
