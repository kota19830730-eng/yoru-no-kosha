// 夜の 校舎の 音：足音・風・水・きしみ・たてものの 気配（ユーザー「足音や 風や 水の 音や 床の きしみも」・2026-12-28）
// どれも 毎回 すこし ちがう。大きな 音で おどかさない（おどかすのは jolts.js）。
const r = (a, b) => a + Math.random() * (b - a), maybe = p => Math.random() < p;
const thump = (k, o, t, f, g, d) => k.tone(o, t, { f, to: f * 0.55, glide: d, gain: g, attack: 0.002, decay: d });
const pan2 = () => (maybe(0.5) ? -1 : 1) * r(0.35, 0.85);

// 木が こすれて きしむ：ひっかかっては すべる 細かい パルスを、板の ひびき 4つに 通す。from・to＝1秒に 何回 すべるか
export function rub(k, o, t, { from = 26, to = 60, len = 0.7, wood = [310, 640, 1180, 2050], gain = 0.5 }) {
  const { ctx } = k, s = ctx.createOscillator(), e = ctx.createGain(), end = t + len; s.type = 'sawtooth'; const n = Math.max(5, len * 22 | 0); s.frequency.setValueAtTime(from, t);
  for (let i = 1; i <= n; i++) { const q = i / n; s.frequency.linearRampToValueAtTime((from + (to - from) * Math.sin(q * Math.PI * 0.62)) * r(0.84, 1.16), t + len * q); }
  e.gain.setValueAtTime(0, t); for (let i = 1; i < n; i++) e.gain.linearRampToValueAtTime(Math.sin(i / n * Math.PI) ** 0.6 * r(0.45, 1) * gain, t + len * i / n); e.gain.linearRampToValueAtTime(0, end);
  wood.forEach((f, i) => { const b = ctx.createBiquadFilter(), g = ctx.createGain(); b.type = 'bandpass'; b.frequency.value = f * r(0.94, 1.06); b.Q.value = 9 + i * 2; g.gain.value = [1, 1.3, 1, 0.6][i]; s.connect(b); b.connect(g); g.connect(e); }); e.connect(o); s.start(t); s.stop(end + 0.02);
}
// 水の つぶ：ポ（あわの 高さが 上がる）→ チャン（しぶき）→ 小さい あわ
function plop(k, o, t, f, a) { k = k.raw || k; /* 水の つぶは まるい 音の まま */ k.hiss(o, t, { f: 5200, filter: 'bandpass', q: 1.2, gain: 0.1 * a, attack: 0.001, decay: 0.012 }); k.tone(o, t + 0.012, { f, to: f * 2.1, glide: 0.055, gain: 0.34 * a, attack: 0.003, decay: 0.075 }); k.tone(o, t + 0.05, { f: f * 1.7, to: f * 2.9, glide: 0.04, gain: 0.13 * a, attack: 0.002, decay: 0.05 }); if (maybe(0.7)) k.tone(o, t + r(0.1, 0.15), { f: f * 2.4, to: f * 3.6, glide: 0.03, gain: 0.06 * a, attack: 0.002, decay: 0.035 }); }
let boards = 0;

export const KANKYO = {
  // うわばきの 足音：かかと → 足うら → ゆかの ひびき。ろうかは かべに はね返り、木の ゆかは ときどき きしむ
  step(k, t, { wood, left } = {}) {
    const side = left ? -0.13 : 0.13, v = r(0.78, 1.12), o = k.out(0.95, side, wood ? 0.16 : 0.42), roll = r(0.055, 0.085);
    if (wood) {
      thump(k, o, t, r(118, 140), 0.3 * v, 0.1); k.tone(o, t, { type: 'triangle', f: r(225, 270), to: 170, gain: 0.12 * v, attack: 0.002, decay: 0.055 }); k.hiss(o, t, { f: r(480, 640), gain: 0.2 * v, attack: 0.002, decay: 0.045 }); // ゆか下の 空どうに ひびく
      k.hiss(o, t + roll, { f: r(1300, 1800), filter: 'bandpass', q: 0.9, gain: 0.075 * v, attack: 0.012, decay: 0.05 }); thump(k, o, t + roll, r(150, 175), 0.11 * v, 0.06);
      if (++boards > 3 && maybe(0.2)) { boards = 0; rub(k, k.out(0.42, side, 0.4), t + 0.03, { from: r(30, 46), to: r(60, 96), len: r(0.2, 0.42), gain: 0.42 }); }
    } else {
      thump(k, o, t, r(92, 106), 0.25 * v, 0.075); k.hiss(o, t, { f: r(900, 1250), gain: 0.24 * v, attack: 0.0015, decay: 0.032 }); k.tone(o, t, { type: 'triangle', f: r(330, 390), to: 240, gain: 0.05 * v, attack: 0.001, decay: 0.03 });
      k.hiss(o, t + roll, { f: r(2000, 2900), filter: 'bandpass', q: 0.8, gain: 0.085 * v, attack: 0.01, decay: 0.045 });
      const far = k.out(0.3, -side * 5, 0.7); for (const d of [0.096, 0.171]) k.hiss(far, t + d, { f: 780, filter: 'bandpass', q: 1.1, gain: 0.16 * v, attack: 0.004, decay: 0.035 }); // かべからの はね返り
      if (maybe(0.07)) { const f = r(1500, 2100); k.tone(o, t + roll, { type: 'triangle', f, to: f * 1.35, glide: 0.06, gain: 0.045, attack: 0.012, decay: 0.06 }); } // ゴムが キュッ
    }
  },
  // 近くの 水：ぽちゃん（じゃ口から おけへ）
  drip(k, t, { pan = 0.2, vol = 1 } = {}) { const o = k.out(0.9 * vol, pan, 1.2), f = r(480, 640); plop(k, o, t, f, 1); if (maybe(0.3)) plop(k, o, t + r(0.28, 0.4), f * 1.3, 0.35); },
  // どこか 遠くの 水。手あらい場の 音と まちがえない ように、ひびきだけ
  drip2(k, t) { const o = k.out(0.17, pan2(), 2.6); plop(k, o, t, r(300, 400), 1); if (maybe(0.5)) plop(k, o, t + r(0.7, 1.3), r(300, 400), 0.7); },
  // きしみ：天じょう・はしら・ゆかの どれか
  creak(k, t) { const o = k.out(r(0.32, 0.5), pan2(), 1.5), n = Math.random() * 3 | 0; if (n === 0) rub(k, o, t, { from: 16, to: 44, len: r(0.9, 1.5), wood: [180, 420, 760, 1300] }); else if (n === 1) { rub(k, o, t, { from: 42, to: 78, len: 0.32 }); rub(k, o, t + r(0.5, 0.8), { from: 34, to: 56, len: 0.55, gain: 0.7 }); } else { thump(k, o, t, 130, 0.3, 0.1); rub(k, o, t + 0.06, { from: 60, to: 28, len: 0.8, wood: [240, 520, 980, 1700] }); } },
  // 上の 階を だれかが ゆっくり 歩く：ミシ…ミシ…と 遠ざかる
  above(k, t) { const s = maybe(0.5) ? -1 : 1, n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) { const o = k.out(0.34 * (1 - i / (n + 2)), s * (0.75 - i * 0.3), 1.6), d = t + i * r(0.78, 0.9); thump(k, o, d, 74, 0.5, 0.16); k.hiss(o, d, { f: 190, gain: 0.4, attack: 0.006, decay: 0.12 }); if (i % 2) rub(k, o, d + 0.1, { from: 24, to: 40, len: 0.4, wood: [200, 390, 700, 1100], gain: 0.4 }); } },
  // えだが まどガラスを ひっかく：キィ…カリ、カリ
  scratch(k, t) { const o = k.out(0.5, pan2(), 0.9); for (let i = 0; i < 4 + Math.random() * 3; i++) { const d = t + i * r(0.2, 0.34); k.hiss(o, d, { f: r(2600, 3800), to: r(1900, 2600), filter: 'bandpass', q: 5, gain: 0.5, attack: 0.02, decay: r(0.06, 0.16) }); if (maybe(0.5)) rub(k, o, d, { from: 90, to: 150, len: 0.13, wood: [1500, 2300, 3100, 4200], gain: 0.16 }); } },
  // かべの 中の 水道かん：コポ…ゴボゴボ
  pipe(k, t) { k = k.raw || k; const o = k.out(0.42, pan2(), 1); let d = 0; for (let i = 0; i < 9; i++) { const f = r(150, 330); k.tone(o, t + d, { f, to: f * r(1.3, 1.8), glide: 0.07, gain: 0.26 * (1 - i / 12), attack: 0.008, decay: 0.085 }); d += r(0.06, 0.23); } k.hiss(o, t, { f: 420, filter: 'bandpass', q: 2, gain: 0.1, attack: 0.4, decay: 1.2 }); if (maybe(0.5)) for (const x of [0, 0.16]) k.tone(o, t + d + x, { type: 'triangle', f: 510, to: 440, gain: 0.14, attack: 0.001, decay: 0.2 }); },
  // 風が まどを ゆらす：ヒュウウ… ガタ、ガタガタ
  gust(k, t) { const p = pan2(), o = k.out(0.36, p * 0.7, 0.8), w = k.out(0.42, p, 0.6), len = r(1, 1.5); k.hiss(o, t, { f: 210, to: 520, filter: 'bandpass', q: 1.1, gain: 0.75, attack: len, decay: 1.5 }); k.hiss(o, t, { f: 520, to: 1050, filter: 'bandpass', q: 14, gain: 1.1, attack: len, decay: 1.1 }); let d = len * 0.7; for (let i = 0; i < 12; i++) { const a = Math.sin((i + 1) / 13 * Math.PI) * r(0.5, 1); k.hiss(w, t + d, { f: r(420, 700), filter: 'bandpass', q: 3, gain: 0.3 * a, attack: 0.002, decay: 0.035 }); k.tone(w, t + d, { type: 'triangle', f: r(150, 185), to: 120, gain: 0.1 * a, attack: 0.002, decay: 0.04 }); d += maybe(0.25) ? r(0.16, 0.26) : r(0.05, 0.085); } },
  // はだしで 走る：ペタペタペタ…。だんだん 遠く こもる
  patter(k, t, { pan = 0, vol = 1 } = {}) { let d = 0; for (let i = 0; i < 12; i++) { const a = 1 - i / 14, o = k.out(0.8 * vol * a, pan * (0.5 + i * 0.05) + (i % 2 ? 0.08 : -0.08), 0.6 + i * 0.09); k.hiss(o, t + d, { f: r(1500, 2100) * a + 300, filter: 'bandpass', q: 0.8, gain: 0.42, attack: 0.001, decay: 0.028 }); thump(k, o, t + d, r(135, 165), 0.26, 0.055); d += r(0.118, 0.142); } }
};

// ずっと 鳴っている 風：左・右・すきまの 3つが べつべつに 強く なったり 弱く なったり。inside(true)＝教室の 中（こもる）
export function createWind(k, to) {
  const { ctx, noise } = k, wall = ctx.createBiquadFilter(), g = ctx.createGain(); wall.type = 'lowpass'; wall.frequency.value = 2600; wall.connect(g); g.connect(to); const parts = [];
  for (const [f, q, gain, pan, speed] of [[260, 0.8, 0.05, -0.75, 1], [330, 0.8, 0.05, 0.75, 1.3], [640, 13, 0.05, 0.35, 0.8], [905, 18, 0.03, -0.45, 1.1]]) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null; s.buffer = noise; s.loop = true; s.playbackRate.value = r(0.85, 1); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; e.gain.value = gain * 0.4; s.connect(b); b.connect(e); if (p) { p.pan.value = pan; e.connect(p); p.connect(wall); } else e.connect(wall); s.start(0, r(0, 2)); parts.push({ b, e, f, gain, speed, left: 0, thin: q > 5 });
  }
  let was = null; return {
    inside(x) { if (x === was) return; was = x; wall.frequency.setTargetAtTime(x ? 480 : 2600, ctx.currentTime, 0.25); g.gain.setTargetAtTime(x ? 0.8 : 1, ctx.currentTime, 0.25); },
    // すきま風（thin）は、たまにしか 鳴かない
    update(dt, at = ctx.currentTime) { for (const p of parts) if ((p.left -= dt * p.speed) < 0) { p.left = r(1.6, 4.5); const x = p.thin ? (maybe(0.38) ? r(0.5, 1) : 0.03) : r(0.25, 1.25); p.e.gain.setTargetAtTime(p.gain * x, at, p.left * 0.4); p.b.frequency.setTargetAtTime(p.f * (0.78 + 0.42 * x * r(0.8, 1.1)), at, p.left * 0.45); } }
  };
}
// なにも 起きない あいだの 気配：[音, 出やすさ, びっくり なしでも 出すか]
export const KEHAI = [['creak', 3, true], ['drip2', 3, true], ['pipe', 1.6, true], ['gust', 1.6, true], ['scratch', 1.2, false], ['above', 1.2, false]];
export function pick(scare, last) { const L = KEHAI.filter(q => (scare || q[2]) && q[0] !== last); let x = Math.random() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((x -= q[1]) <= 0) return q[0]; return 'creak'; }
