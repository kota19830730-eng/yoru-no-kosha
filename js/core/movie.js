// はじまりと おわりの 場面。だんどり だけ（画面なしで 検査できる）。3D は world/cast.js、つなぐのは main.js。
// 1こま＝{ sec 長さ, say ことば, who 話す人, set すぐ かえる, to・over なめらかに かえる, sound, call, wait おすまで まつ, center 正面を 向く }
import { T } from '../text/ja.js';

const W = Math.PI / 2;
// 3年1組の まどに 近い せき・立ちあがった 所（3階の start と 同じ）・ろうかの おばけの うしろ
export const SEAT = { px: 8.5, py: 1.08, pz: -4.2, yaw: W, pitch: -0.07 }, STAND = { px: 9.05, py: 1.35, pz: -3.45, yaw: 1.25, pitch: 0 };
const HALL = { px: 5.3, py: 1.5, pz: 2.45, yaw: -0.36, pitch: -0.07, zoom: 0.62, moon: 0.22 };
// day 昼の明るさ・dusk 夕やけの色・lid まぶた・fade まく・white まくの色・lamp つくえの ライト（2＝手に もった）・kid 0ねている 1起きた 2立った
// zoom 画角（小さいほど よる）・moon 夜の 明るさ
// run みんなが にげる・last さいごの 子が にげる・wave 手を ふる・fall ころぶ・note つくえの ノート
const NIGHT = { day: 0, dusk: 0, lid: 0, fade: 0, white: 0, lamp: 0, kid: 0, run: 0, last: 0, wave: 0, fall: 0, note: 0, cast: 0, zoom: 1, moon: 0 };
const line = (o, extra = {}) => ({ say: o[1], who: o[0], ...extra });

// scare＝びっくり演出 あり、again＝2回目
export function opening({ scare = true, again = false } = {}) {
  const L = T.opening;
  return [
    { set: { ...NIGHT, ...SEAT, day: 1, dusk: 1, fade: 1 }, to: { fade: 0 }, over: 2.2, sec: 2, sound: ['crow'] },
    line(L.talk[0]), line(L.talk[1]), line(L.talk[2]), line(L.talk[3], { sound: ['crow'] }),
    { sec: 2.2, sound: ['patter', { pan: -0.5, vol: 0.7 }] },
    line(L.sleepy, { to: { lid: 0.55, pitch: -0.42 }, over: 3, sound: ['chime', { vol: 0.6 }], center: true }),
    { sec: 3.4, to: { lid: 1, pitch: -0.7 }, over: 2.6 },
    { sec: 1.6, set: { day: 0, dusk: 0, lamp: 1 }, call: 'night' },
    line(again ? L.hushAgain : L.hush, { sec: 2.6 }),
    { sec: 1.5, to: { lid: 0.72 }, over: 1.2 }, { sec: 0.9, to: { lid: 1 }, over: 0.7 },
    { sec: 1.8, to: { lid: 0, pitch: -0.06 }, over: 2 },
    { sec: 1.1, sound: scare ? ['rattle', { pan: -0.7 }] : ['hop'] }, { sec: 2.4, sound: ['patter', { pan: -0.7 }] },
    line(L.wake), line(L.dark),
    { ...line(L.lamp), to: { pitch: -0.34 }, over: 1.4, wait: true, center: true },
    { sec: 1.9, call: 'torch', set: { lamp: 2 }, to: STAND, over: 1.7, sound: ['snap'] }
  ];
}

export function epilogue() {
  const L = T.epilogue, morning = { ...NIGHT, ...SEAT, day: 1, cast: 3, lid: 0, white: 1, fade: 1 };
  return [
    { set: { ...NIGHT, ...HALL, fade: 1, white: 1, lamp: 1, cast: 1 }, to: { white: 0 }, over: 1.4, sec: 1.4, call: 'night' },
    line(L.before, { to: { fade: 0 }, over: 2.4, sec: 3.4 }),
    line(L.hush), line(L.lamp),
    { sec: 1.3, to: { kid: 1 }, over: 1.6 },
    line(L.wakes),
    { sec: 1, sound: ['rattle', { pan: 0.2 }] },
    line(L.who), line(L.sorry),
    line(L.run, { to: { run: 1 }, over: 2.6, sound: ['patter', { pan: 0.5 }], sec: 2.8 }),
    line(L.stay),
    { sec: 1.6, to: { kid: 2 }, over: 1.3, set: { lamp: 2 }, sound: ['snap'] },
    line(L.bright, { to: { last: 1 }, over: 1.6, sound: ['hop'] }),
    line(L.known, { sec: 4 }), line(L.kind, { sec: 4.2, to: { fade: 1, white: 1 }, over: 4 }),
    // つぎの 朝。はじまりと 同じ せき
    { sec: 1, set: morning, call: 'morning' },
    { sec: 2, to: { fade: 0 }, over: 2.2, sound: ['bird'] },
    line(L.talk[0]), line(L.talk[1]), line(L.talk[2]),
    line(L.desk, { set: { note: 1 }, to: { pitch: -0.5 }, over: 1.6, center: true, sound: ['page'] }), line(L.note),
    { sec: 1.7, to: { yaw: 2.58, pitch: 0.06, zoom: 0.5 }, over: 1.6, center: true, sound: ['hop'], set: { cast: 2 } },
    { sec: 2.4, to: { wave: 1 }, over: 0.8 },
    line(L.bye, { sec: 3.4 }),
    { sec: 1.5, to: { fall: 1 }, over: 0.6, sound: ['tumble'] },
    line(L.ouch, { to: { fall: 0.32 }, over: 1.1, sec: 2.8, sound: ['drop'] }), line(L.friend, { to: { fall: 1 }, over: 0.5 }),
    { sec: 1.6, to: { fade: 1, white: 1 }, over: 1.4 }
  ];
}

const ease = k => k * k * (3 - 2 * k), LEAD = 0.3;
// 読みおわるくらいの 長さ
export const readTime = s => Math.max(2.2, 1.3 + s.replace(/\s/g, '').length * 0.13);

export function createMovie(steps, { sound = () => {}, onCaption = () => {}, onCall = () => {}, onEnd = () => {} } = {}) {
  const v = {}, moves = {}; let i = -1, age = 0, over = false;
  const look = { x: 0, y: 0, center: false };
  function next() {
    age = 0; const s = steps[++i]; v.who = s && s.say ? s.who : null;
    if (!s) { over = true; onCaption(''); onEnd(v); return; }
    Object.assign(v, s.set); for (const k in s.set) delete moves[k];
    if (s.center) look.center = true; if (s.call) { if (s.call !== 'torch') look.x = look.y = 0; onCall(s.call); }
    for (const k in s.to) moves[k] = { a: v[k], b: s.to[k], t: 0, sec: s.over || 1 };
    onCaption(s.say || '', s.who); if (s.sound) sound(...s.sound); if (s.say && s.who !== 'me') sound('murmur', { who: s.who, n: Math.min(9, Math.ceil(s.say.replace(/[\s「」…]/g, '').length / 2)) });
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
      for (const k in moves) { const m = moves[k]; m.t = Math.min(1, m.t + dt / m.sec); v[k] = m.a + (m.b - m.a) * ease(m.t); if (m.t === 1) delete moves[k]; }
      if (look.center) { const k = Math.exp(-dt * 3); look.x *= k; look.y *= k; }
      if (!steps[i].wait && age >= length(steps[i])) next();
    }
  };
}
