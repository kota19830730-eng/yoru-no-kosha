// 音の まとめ役。本物の 録音と 楽器（oto.js）を ならし、ない ときは 計算で 作る。さいごに リミッターを 通し、急に 大きな音が 出ないようにする。
import { KOE } from './koe.js';
import { KANKYO, createWind, pick } from './kankyo.js';
import { JOLTS, STRONG, aftermath, createDread } from './jolts.js';
import { lib, loadOto, struck, take, loop } from './oto.js';
import { createMusic } from './ongaku.js';

const A = { type: 'sine', gain: 0.1, attack: 0.004, decay: 0.3 };

// 音の道具一式。検査では OfflineAudioContext を わたす
export function createKit(ctx) {
  const master = ctx.createGain(), limit = ctx.createDynamicsCompressor(), wet = ctx.createGain(), hall = ctx.createConvolver();
  limit.threshold.value = -14; limit.ratio.value = 14; limit.attack.value = 0.002; limit.release.value = 0.2;
  // さいごの ふた：音が かさなっても 0.5 を こえない（0.36 までは そのまま、上は なめらかに おさえる）
  const lid = ctx.createWaveShaper(), curve = new Float32Array(2049);
  for (let i = 0; i < 2049; i++) { const x = (i - 1024) / 1024, a = Math.abs(x); curve[i] = Math.sign(x) * (a < 0.36 ? a : 0.36 + 0.13 * Math.tanh((a - 0.36) / 0.13)); }
  lid.curve = curve; master.connect(limit); limit.connect(lid); lid.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), n = noise.getChannelData(0);
  for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1;
  // からっぽの 廊下の ひびき
  const R = ctx.sampleRate, len = Math.floor(R * 2.4), ir = ctx.createBuffer(2, len, R);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c); let v = 0; for (let i = 0; i < len; i++) { const q = i / len; v += (Math.random() * 2 - 1 - v) * (0.55 - 0.42 * Math.sqrt(q)); d[i] = v * Math.pow(1 - q, 3) * Math.min(1, i / R / 0.03) * 0.8; }
    [0.013, 0.021, 0.034, 0.052, 0.071, 0.097, 0.128, 0.171].forEach((sec, n) => { const i = Math.floor((sec + (c ? 0.0021 : 0)) * R); for (let j = 0; j < 40; j++) d[i + j] += (n % 2 === c ? 1 : 0.6) * 0.75 ** n * (1 - j / 40) * (Math.random() * 1.4 - 0.4); });
  }
  hall.buffer = ir; wet.gain.value = 0.5; wet.connect(hall); hall.connect(master);

  const out = (gain, pan = 0, echo = 0.4) => {
    const g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null, e = ctx.createGain();
    g.gain.value = gain; e.gain.value = echo;
    if (p) { p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
    g.connect(e); e.connect(wet); return g;
  };
  // 短く 打つ 音は、電子音でなく 本物の 木・たいこ・鉄を たたいた 録音で
  function tone(to, t, o) { o = { ...A, ...o }; if (o.attack <= 0.012 && o.decay <= 0.7 && (o.type === 'sine' || o.type === 'triangle') && struck(ctx, to, t, o)) return; pure(to, t, o); }
  function pure(to, t, o) {
    o = { ...A, ...o };
    const s = ctx.createOscillator(), g = ctx.createGain(); s.type = o.type; s.frequency.setValueAtTime(o.f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.decay));
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + o.attack); g.gain.exponentialRampToValueAtTime(0.0001, t + o.attack + o.decay);
    s.connect(g); g.connect(to); s.start(t); s.stop(t + o.attack + o.decay + 0.02);
  }
  function hiss(to, t, o) {
    o = { ...A, filter: 'lowpass', q: 0.8, ...o };
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noise; s.loop = true;
    f.type = o.filter; f.frequency.setValueAtTime(o.f, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + o.decay); f.Q.value = o.q;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.gain, t + o.attack); g.gain.exponentialRampToValueAtTime(0.0001, t + o.attack + o.decay);
    s.connect(f); f.connect(g); g.connect(to); s.start(t, Math.random() * 2); s.stop(t + o.attack + o.decay + 0.02);
  }
  const kit = { ctx, master, wet, noise, out, tone, hiss, pure }; kit.raw = { ...kit, tone: pure }; return kit; // raw＝もとの 音（ユーザーが 聞いて えらんだ びっくりの 音と、水の 音）
}

const r = (a, b) => a + Math.random() * (b - a);
// 1つの かね（チャイムの 1音）。すこしだけ にごらせて 夜らしく する
function bell(k, to, t, f, last) {
  for (const [m, g, d] of [[1, 0.3, 2.4], [2, 0.13, 1.5], [2.99, 0.07, 0.9], [4.21, 0.035, 0.5]]) {
    k.tone(to, t, { f: f * m, gain: g, attack: 0.012, decay: last ? d * 1.7 : d, to: last ? f * m * 0.965 : 0, glide: 3 });
    k.tone(to, t, { f: f * m * 1.006, gain: g * 0.45, attack: 0.012, decay: d });
  }
}

// 声の ような 音：のどの 音を 口の 形（母音）に 通す。1人ぶんを 1本の 音で つなぐ
const VOWEL = [[850, 1500], [380, 2600], [420, 1400], [600, 2200], [560, 980]];
function voice(k, to, t, { f, n, beat = 0.14, gain = 0.1, laugh = false }) {
  const { ctx } = k, s = ctx.createOscillator(), g = ctx.createGain(), end = t + n * beat + 0.15, m = [0, 1].map(j => { const b = ctx.createBiquadFilter(), a = ctx.createGain(); b.type = 'bandpass'; b.Q.value = j ? 9 : 6; a.gain.value = j ? 0.5 : 1; s.connect(b); b.connect(a); a.connect(g); return b; });
  s.type = 'sawtooth'; g.gain.setValueAtTime(0, t); g.connect(to);
  for (let i = 0; i < n; i++) { const a = t + i * beat * r(0.94, 1.06), q = VOWEL[laugh ? 0 : Math.random() * 5 | 0], p = f * (laugh ? 1.35 - i * 0.05 : r(0.9, 1.18) * (1.06 - 0.12 * i / n)); s.frequency.setTargetAtTime(p, a, 0.02); m.forEach((b, j) => b.frequency.setTargetAtTime(q[j] * 1.18, a, 0.02)); const loud = !laugh && Math.random() < 0.16 ? 0.02 : gain * r(0.65, 1); g.gain.setTargetAtTime(loud, a, 0.016); g.gain.setTargetAtTime(loud * 0.18, a + beat * 0.62, 0.02); }
  g.gain.setTargetAtTime(0, end - 0.12, 0.025); s.start(t); s.stop(end + 0.05);
}

export const SOUNDS = {
  ...KANKYO, // 足音・風・水・きしみ・気配（kankyo.js）
  ...KOE, // おばけの 短い 声（ひっ・ん〜？・あっ・むっ・わぁ・ふふっ・くすくす）
  // 教室の がやがや（2〜3秒ぶん。つづけて 鳴らす）
  gaya(k, t, { vol = 1 } = {}) {
    for (let i = 0; i < 7; i++) { const o = k.out(1.4 * vol, r(-0.8, 0.8), 0.5); voice(k, o, t + r(0, 1), { f: r(255, 390), n: 6 + Math.random() * 7 | 0, beat: r(0.12, 0.17), gain: r(0.05, 0.13) }); }
    if (Math.random() < 0.6) voice(k, k.out(1.2 * vol, r(-0.7, 0.7), 0.6), t + r(0.2, 1.2), { f: r(330, 430), n: 5, beat: 0.15, gain: 0.15, laugh: true });
  },
  // いすを ひく
  chair(k, t, { pan = 0 } = {}) { const o = k.out(0.4, pan, 0.5); k.hiss(o, t, { f: 700, to: 1100, filter: 'bandpass', q: 2.4, gain: 0.4, attack: 0.04, decay: 0.3 }); for (let i = 0; i < 6; i++) k.tone(o, t + i * 0.045, { type: 'triangle', f: 230 + r(-15, 25), gain: 0.12, decay: 0.05 }); k.tone(o, t + 0.36, { f: 180, to: 90, gain: 0.25, decay: 0.07 }); },
  // チョークで 書く（カッ、カッ、ツー…）
  chalk(k, t) { const o = k.out(0.5, -0.1, 1); for (const [d, l] of [[0, 0], [0.2, 0.12], [0.5, 0], [0.66, 0.16], [1, 0], [1.14, 0], [1.34, 0.22]]) { k.hiss(o, t + d, { f: 2900, filter: 'bandpass', q: 3, gain: 0.5, attack: 0.002, decay: 0.03 }); k.tone(o, t + d, { type: 'triangle', f: 760, to: 420, gain: 0.13, decay: 0.035 }); if (l) k.hiss(o, t + d + 0.03, { f: 3600, filter: 'bandpass', q: 2, gain: 0.14, attack: 0.02, decay: l }); } },
  // うわばきの 足音
  // ガラガラ…トン
  door(k, t) {
    const o = k.out(0.8, 0, 0.5);
    for (let i = 0; i < 11; i++) k.hiss(o, t + i * 0.062 + r(0, 0.012), { f: r(500, 1000), filter: 'bandpass', q: 1.6, gain: 0.3 * (0.6 + 0.4 * Math.sin(i / 10 * Math.PI)), decay: 0.06 });
    k.hiss(o, t, { f: 260, gain: 0.16, attack: 0.1, decay: 0.65 });
    k.tone(o, t + 0.72, { f: 150, to: 62, gain: 0.4, decay: 0.16 }); k.hiss(o, t + 0.72, { f: 900, gain: 0.2, decay: 0.06 });
  },
  // ガタガタッ（かぎが かかっている）
  locked(k, t) {
    const o = k.out(0.8, 0, 0.45);
    for (const d of [0, 0.11, 0.29, 0.39]) { k.hiss(o, t + d, { f: r(700, 900), filter: 'bandpass', q: 2, gain: 0.45, decay: 0.05 }); k.tone(o, t + d, { f: 170, to: 90, gain: 0.22, decay: 0.07 }); }
  },
  unlock(k, t) {
    const o = k.out(0.8, 0, 0.5);
    for (const [d, f] of [[0, 2300], [0.13, 1500]]) { k.hiss(o, t + d, { f, filter: 'bandpass', q: 5, gain: 0.6, decay: 0.035 }); k.tone(o, t + d, { type: 'triangle', f: f * 0.9, gain: 0.07, decay: 0.09 }); }
    k.tone(o, t + 0.14, { f: 210, to: 100, gain: 0.25, decay: 0.09 });
  },
  shutter(k, t) {
    const o = k.out(0.7, 0, 0.8);
    for (let i = 0; i < 6; i++) k.hiss(o, t + i * 0.05, { f: r(900, 2000), filter: 'bandpass', q: 3, gain: 0.34 * (1 - i / 7), decay: 0.12 });
    k.tone(o, t, { f: 118, to: 84, gain: 0.26, decay: 0.6 });
  },
  pickup(k, t) {
    const o = k.out(0.75, 0, 0.7);
    [784, 1175, 1568].forEach((f, i) => { k.tone(o, t + i * 0.085, { type: 'triangle', f, gain: 0.16, decay: 0.42 }); k.tone(o, t + i * 0.085, { f: f * 2, gain: 0.04, decay: 0.25 }); });
  },
  blip(k, t) { k.hiss(k.out(0.5, 0, 0), t, { f: r(2400, 3000), filter: 'bandpass', q: 1.4, gain: 0.26, decay: 0.03 }); }, // えんぴつの 音
  page(k, t) { k.hiss(k.out(0.6, 0, 0.1), t, { f: 1400, to: 3800, filter: 'bandpass', q: 0.9, gain: 0.16, attack: 0.03, decay: 0.13 }); },
  // ピアノの 1音。i＝0〜7（ド〜高いド）
  note(k, t, { i = 5, vol = 0.9, pan = 0 } = {}) {
    const o = k.out(vol * 0.8, pan, 0.75), f = 261.63 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12][i] / 12);
    for (const [m, g, d] of [[1, 0.26, 1.7], [2.002, 0.11, 1.1], [3.006, 0.055, 0.7], [4.015, 0.025, 0.45]]) k.tone(o, t, { type: m === 1 ? 'triangle' : 'sine', f: f * m, gain: g, attack: 0.005, decay: d });
    k.tone(o, t, { f: f * 1.004, gain: 0.08, attack: 0.005, decay: 1.4 }); k.hiss(o, t, { f: 1800, gain: 0.05, decay: 0.03 });
  },
  // ちがう音（低く そっと）
  wrong(k, t) { const o = k.out(0.5, 0, 0.8); for (const f of [98, 103.8, 146.8]) k.tone(o, t + 0.16, { type: 'triangle', f, gain: 0.14, attack: 0.02, decay: 0.8 }); },
  snap(k, t) { const o = k.out(0.8, 0, 0.4); k.hiss(o, t, { f: 1700, filter: 'bandpass', q: 3, gain: 0.5, decay: 0.04 }); k.tone(o, t, { f: 320, to: 180, gain: 0.3, decay: 0.08 }); k.tone(o, t + 0.07, { type: 'triangle', f: 988, gain: 0.1, decay: 0.3 }); },
  drop(k, t) { const o = k.out(0.6, 0, 0.4); for (const [d, v] of [[0, 1], [0.13, 0.6], [0.22, 0.35], [0.28, 0.2]]) k.tone(o, t + d, { type: 'triangle', f: 520 - d * 300, to: 300, gain: 0.24 * v, decay: 0.06 }); },
  // カタ…カタ（うしろで もけいが うごく）
  rattle(k, t, { pan = 0 } = {}) { const o = k.out(0.5, pan, 0.8); for (const d of [0, 0.1, 0.34, 0.42, 0.5]) { k.tone(o, t + d, { type: 'triangle', f: r(620, 760), to: 420, gain: 0.2, decay: 0.045 }); k.hiss(o, t + d, { f: 1600, filter: 'bandpass', q: 3, gain: 0.16, decay: 0.03 }); } },
  // ズシン…（石の 足音）
  stomp(k, t, { pan = 0, vol = 0.8 } = {}) { const o = k.out(0.75 * vol, pan, 0.9); k.tone(o, t, { f: 78, to: 38, gain: 0.5, decay: 0.26 }); k.tone(o, t, { type: 'triangle', f: 150, to: 60, gain: 0.2, decay: 0.12 }); k.hiss(o, t, { f: 480, gain: 0.34, decay: 0.12 }); k.hiss(o, t + 0.07, { f: 1500, filter: 'bandpass', q: 1.4, gain: 0.09, attack: 0.03, decay: 0.2 }); },
  // 気づかれた（ゴリッ…と 石が こすれる）
  notice(k, t) { const o = k.out(0.6, 0, 0.9); k.hiss(o, t, { f: 500, to: 1100, filter: 'bandpass', q: 2.5, gain: 0.4, attack: 0.08, decay: 0.35 }); for (const f of [110, 116.5, 164.8]) k.tone(o, t + 0.12, { type: 'triangle', f, gain: 0.13, attack: 0.06, decay: 0.9 }); },
  caught(k, t) { const o = k.out(0.6, 0, 1); k.tone(o, t, { f: 220, to: 70, glide: 0.7, gain: 0.3, attack: 0.04, decay: 0.8 }); k.hiss(o, t, { f: 900, to: 200, gain: 0.2, attack: 0.05, decay: 0.6 }); },
  dial(k, t) { const o = k.out(0.7, 0, 0.2); k.hiss(o, t, { f: 2600, filter: 'bandpass', q: 4, gain: 0.4, decay: 0.025 }); k.tone(o, t, { type: 'triangle', f: 900, to: 600, gain: 0.08, decay: 0.03 }); },
  // おばけが ぴょこっと はねる
  hop(k, t) { const o = k.out(0.5, r(-0.3, 0.3), 0.6); k.tone(o, t, { type: 'triangle', f: r(330, 420), to: r(560, 700), glide: 0.09, gain: 0.22, decay: 0.14 }); k.tone(o, t + 0.13, { f: 190, to: 110, gain: 0.16, decay: 0.08 }); },
  // まどを 外から たたく（バンッ…バン）
  bang(k, t, { pan = 0 } = {}) { const o = k.out(0.9, pan, 0.8); for (const [d, v] of [[0, 1], [0.21, 0.75]]) { k.tone(o, t + d, { f: 165, to: 72, gain: 0.55 * v, decay: 0.16 }); k.hiss(o, t + d, { f: 1100, gain: 0.55 * v, decay: 0.07 }); k.hiss(o, t + d + 0.02, { f: 3100, filter: 'bandpass', q: 6, gain: 0.3 * v, attack: 0.01, decay: 0.26 }); } },
  // カーテンが 開く（シャッ）
  swish(k, t) { const o = k.out(0.9, 0.1, 0.6); k.hiss(o, t, { f: 1500, to: 5200, filter: 'bandpass', q: 0.8, gain: 0.6, attack: 0.05, decay: 0.32 }); for (let i = 0; i < 9; i++) k.hiss(o, t + i * 0.034, { f: r(3800, 5400), filter: 'bandpass', q: 7, gain: 0.4, decay: 0.03 }); },
  // うしろで 1歩だけ おくれて 止まる うわばき（トッ…キュッ）
  follow(k, t) { const o = k.out(0.9, -0.35, 0.8); k.hiss(o, t, { f: 850, gain: 0.26, decay: 0.07 }); k.tone(o, t, { f: 92, to: 55, gain: 0.3, decay: 0.09 }); k.tone(o, t + 0.12, { type: 'triangle', f: 1250, to: 1900, glide: 0.08, gain: 0.1, attack: 0.015, decay: 0.08 }); },
  tick(k, t) { const o = k.out(0.7, 0.2, 0.7); for (let i = 0; i < 8; i++) { k.hiss(o, t + i * 0.5, { f: i % 2 ? 2300 : 3000, filter: 'bandpass', q: 6, gain: 0.5, decay: 0.03 }); k.tone(o, t + i * 0.5, { type: 'triangle', f: i % 2 ? 880 : 1100, gain: 0.05, decay: 0.04 }); } },
  // 見まわりの かぎの たば（チャリン）と、ひきずる 足音
  keys(k, t, { pan = 0, vol = 0.8 } = {}) { const o = k.out(0.8 * vol, pan, 1); for (let i = 0; i < 6; i++) { const f = r(2600, 4700); k.tone(o, t + i * r(0.025, 0.05), { type: 'triangle', f, gain: 0.11, attack: 0.002, decay: r(0.08, 0.26) }); } k.hiss(o, t, { f: 380, gain: 0.3, attack: 0.05, decay: 0.22 }); k.tone(o, t + 0.05, { f: 74, to: 48, gain: 0.3, decay: 0.16 }); },
  // のぞきこんで、すうっと いきを する
  breath(k, t) { const o = k.out(0.7, 0, 0.7); k.hiss(o, t, { f: 420, to: 1100, filter: 'bandpass', q: 1.6, gain: 0.3, attack: 0.5, decay: 0.35 }); k.hiss(o, t + 0.8, { f: 900, to: 300, filter: 'bandpass', q: 1.4, gain: 0.26, attack: 0.12, decay: 0.7 }); },
  // きゅう食の ワゴン：ガラガラ…（車輪・食器・きしみ）
  wagon(k, t, { pan = 0, vol = 0.8 } = {}) { const o = k.out(2 * vol, pan, 1); for (let i = 0; i < 13; i++) k.hiss(o, t + i * 0.074 + r(0, 0.012), { f: r(420, 760), filter: 'bandpass', q: 1.8, gain: 0.3 * r(0.6, 1), attack: 0.004, decay: 0.07 }); k.hiss(o, t, { f: 190, gain: 0.2, attack: 0.1, decay: 0.95 }); for (let i = 0; i < 4; i++) { const f = r(2100, 3600), d = r(0, 0.85); k.tone(o, t + d, { type: 'triangle', f, gain: 0.075, attack: 0.002, decay: 0.09 }); k.tone(o, t + d + 0.03, { f: f * 1.51, gain: 0.03, attack: 0.002, decay: 0.06 }); } k.tone(o, t + 0.3, { type: 'triangle', f: r(980, 1060), to: r(1240, 1330), glide: 0.24, gain: 0.05, attack: 0.05, decay: 0.24 }); },
  // 石こうが ゆかを こする
  grind(k, t, { pan = 0, vol = 0.8 } = {}) { const o = k.out(0.8 * vol, pan, 0.9); k.hiss(o, t, { f: 620, to: 900, filter: 'bandpass', q: 1.8, gain: 0.42, attack: 0.05, decay: 0.24 }); k.hiss(o, t + 0.04, { f: 2300, filter: 'bandpass', q: 3, gain: 0.16, attack: 0.04, decay: 0.16 }); k.tone(o, t, { type: 'triangle', f: 96, to: 82, gain: 0.16, decay: 0.24 }); },
  // びっくりの 音：ドンッ＋キィッ（ふきょう和音）。さいごは リミッターが おさえるので われない
  jolt(k, t, { pan = 0, vol = 1, kind = '' } = {}) {
    k = k.raw || k;
    if (JOLTS[kind]) { JOLTS[kind](k, t, k.out(0.4 * vol, pan, 0.8)); return; } // 相手ごとの 音（jolts.js）
    const o = k.out(0.62 * vol, pan, 0.8), low = k.ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.setValueAtTime(6500, t); low.frequency.exponentialRampToValueAtTime(900, t + 1.3); low.connect(o);
    k.tone(o, t, { f: 118, to: 36, glide: 0.35, gain: 0.95, attack: 0.003, decay: 0.75 }); k.tone(o, t, { type: 'triangle', f: 196, to: 74, glide: 0.2, gain: 0.5, attack: 0.002, decay: 0.3 }); k.hiss(o, t, { f: 2600, gain: 0.9, attack: 0.002, decay: 0.09 });
    for (const [f, d] of [[932, 0], [987, 0.012], [1397, 0.004], [1480, 0.02], [1976, 0.008], [2093, 0.026]]) for (const [a, l] of [[0, 0.32], [0.19, 1.1]]) k.tone(low, t + d + a, { type: 'sawtooth', f: f * (a ? 1.06 : 0.94), to: f * (a ? 0.93 : 1.06), glide: l, gain: a ? 0.12 : 0.17, attack: 0.006, decay: l });
  },
  // ロッカーの 中で カタ…（小さく）
  kata(k, t, { pan = 0, vol = 1 } = {}) { const o = k.out(0.7 * vol, pan, 0.8); for (const [d, a] of [[0, 1], [0.09, 0.6], [0.2, 0.8]]) { k.tone(o, t + d, { type: 'triangle', f: r(270, 310), to: 170, gain: 0.2 * a, decay: 0.07 }); k.hiss(o, t + d, { f: 1700, filter: 'bandpass', q: 3, gain: 0.3 * a, decay: 0.05 }); k.tone(o, t + d, { f: 820, gain: 0.04 * a, decay: 0.16 }); } },
  // バン！！ 鉄の とびらが いきおいよく 開いて、よこの かべに ぶつかる
  batan(k, t, { pan = 0 } = {}) {
    k = k.raw || k;
    const o = k.out(0.95, pan, 0.75);
    for (const [d, a] of [[0, 1], [0.1, 0.9]]) {
      k.tone(o, t + d, { f: 150, to: 44, glide: 0.2, gain: 0.95 * a, attack: 0.002, decay: 0.38 }); k.tone(o, t + d, { type: 'triangle', f: 260, to: 96, glide: 0.1, gain: 0.6 * a, attack: 0.002, decay: 0.2 }); k.hiss(o, t + d, { f: 5200, to: 900, gain: 1.1 * a, attack: 0.001, decay: 0.16 });
      for (const [f, g, l] of [[318, 0.2, 0.5], [527, 0.17, 0.62], [811, 0.14, 0.5], [1290, 0.1, 0.36], [2075, 0.07, 0.24]]) k.tone(o, t + d, { type: 'triangle', f: f * (d ? 1.04 : 1), gain: g * a, attack: 0.001, decay: l });
    }
    for (let i = 0; i < 6; i++) { const s = t + 0.32 + i * (0.1 - i * 0.008), a = 0.3 * (1 - i / 7); k.tone(o, s, { type: 'triangle', f: 420, to: 300, gain: a * 0.5, decay: 0.06 }); k.hiss(o, s, { f: 1900, filter: 'bandpass', q: 2, gain: a, decay: 0.05 }); } // びりびり
  },
  // うしろから はだしの 足音 ひた…（1歩）
  hita(k, t, { pan = 0, vol = 1 } = {}) { const o = k.out(0.95 * vol, pan, 0.7); k.hiss(o, t, { f: 1500, to: 500, gain: 0.4, attack: 0.003, decay: 0.08 }); k.tone(o, t, { f: 140, to: 74, gain: 0.34, decay: 0.09 }); k.hiss(o, t + 0.07, { f: 2300, filter: 'bandpass', q: 2.5, gain: 0.16, attack: 0.02, decay: 0.07 }); },
  // ふりむいた とき：つめたい 高い ひびき（大きく しない）
  hiya(k, t) { const o = k.out(0.5, 0, 1.4); for (const [f, d] of [[1109, 0], [1175, 0.03], [1661, 0.05]]) k.tone(o, t + d, { f, to: f * 0.94, glide: 1.4, gain: 0.11, attack: 0.09, decay: 1.5 }); k.tone(o, t, { f: 98, to: 62, gain: 0.34, attack: 0.05, decay: 0.9 }); k.hiss(o, t, { f: 2600, to: 700, filter: 'bandpass', q: 1.4, gain: 0.2, attack: 0.12, decay: 1 }); },
  // ロッカーに 入る・出る（ギィ…バタン）
  hide(k, t) { const o = k.out(0.6, 0, 0.35); for (let i = 0; i < 6; i++) k.tone(o, t + i * 0.035, { type: 'triangle', f: 480 + i * 34 + r(-12, 12), gain: 0.1, decay: 0.04 }); for (const [d, a] of [[0.26, 1], [0.33, 0.35]]) { k.tone(o, t + d, { type: 'triangle', f: 190, to: 105, gain: 0.34 * a, decay: 0.13 }); k.hiss(o, t + d, { f: 1100, filter: 'bandpass', q: 2, gain: 0.4 * a, decay: 0.09 }); k.tone(o, t + d, { f: 690, gain: 0.05 * a, decay: 0.24 }); } },
  // 心ぞう（ドッ・クン）。タブレットの 小さな スピーカーでも きこえる 高さを まぜる
  // まりが はずんで ころがる（トン…トン、トトト…）
  temari(k, t, { pan = 0 } = {}) { const o = k.out(0.6, pan, 0.9); let d = 0, w = 0.5, a = 1; for (let i = 0; i < 9; i++) { k.tone(o, t + d, { f: 210, to: 120, gain: 0.34 * a, decay: 0.09 }); k.hiss(o, t + d, { f: 700, gain: 0.16 * a, decay: 0.04 }); d += w; w *= 0.8; a *= 0.85; } k.hiss(o, t + d, { f: 420, to: 260, gain: 0.09, attack: 0.3, decay: 1.4 }); },
  heart(k, t, { vol = 1 } = {}) { const o = k.out(0.95 * vol, 0, 0.12); for (const [d, a] of [[0, 1], [0.17, 0.68]]) { k.tone(o, t + d, { f: 92, to: 44, glide: 0.09, gain: 0.5 * a, attack: 0.008, decay: 0.15 }); k.tone(o, t + d, { type: 'triangle', f: 175, to: 92, glide: 0.06, gain: 0.24 * a, attack: 0.006, decay: 0.09 }); k.hiss(o, t + d, { f: 260, gain: 0.14 * a, attack: 0.008, decay: 0.06 }); } },
  // とおくで コン…コン…
  knock(k, t, { pan = 0 } = {}) { const o = k.out(0.34, pan, 1.6); for (const d of [0, 0.42, 1.5]) { k.tone(o, t + d, { type: 'triangle', f: 330, to: 190, gain: 0.34, attack: 0.002, decay: 0.08 }); k.hiss(o, t + d, { f: 1000, filter: 'bandpass', q: 2, gain: 0.2, attack: 0.002, decay: 0.04 }); } },
  // 風が まどを ゆらす（ヒュウ…ガタガタ）
  // ぬれた ガラスを ふく（キュッ）
  wipe(k, t, { pan = 0 } = {}) { const o = k.out(0.5, pan, 0.4); k.hiss(o, t, { f: 1300, to: 2300, filter: 'bandpass', q: 1.2, gain: 0.2, attack: 0.08, decay: 0.3 }); for (let i = 0; i < 5; i++) k.tone(o, t + 0.05 + i * 0.05, { type: 'triangle', f: 1050 + i * 70 + r(-25, 25), to: 1250 + i * 80, glide: 0.05, gain: 0.07, attack: 0.012, decay: 0.05 }); },
  // うしろに いた！（ヒュッ と 上がる ふきょう和音。大きさは おさえる）
  sting(k, t) { const o = k.out(0.62, 0, 1.1); for (const [f, to] of [[392, 523], [415, 554], [587, 831], [622, 880]]) k.tone(o, t, { type: 'triangle', f, to, glide: 0.09, gain: 0.13, attack: 0.012, decay: 0.75 }); k.tone(o, t, { f: 82, to: 46, gain: 0.4, decay: 0.4 }); k.hiss(o, t, { f: 900, to: 3600, filter: 'bandpass', q: 1, gain: 0.22, attack: 0.02, decay: 0.3 }); },
  locker(k, t, { pan = 0 } = {}) { const o = k.out(0.85, pan, 0.8); for (const [d, v] of [[0, 1], [0.17, 0.5], [0.3, 0.28]]) { k.tone(o, t + d, { type: 'triangle', f: 210, to: 120, gain: 0.4 * v, decay: 0.14 }); k.hiss(o, t + d, { f: 1300, filter: 'bandpass', q: 2.2, gain: 0.6 * v, decay: 0.12 }); k.tone(o, t + d, { f: 740, gain: 0.08 * v, decay: 0.3 }); } },
  // 古い 電話の ベル
  ring(k, t, { pan = 0 } = {}) { const o = k.out(0.5, pan, 0.8); for (const s of [0, 0.75]) for (let i = 0; i < 11; i++) for (const [f, g] of [[1180, 0.13], [1510, 0.09], [2960, 0.03]]) k.tone(o, t + s + i * 0.045, { f: f * (i % 2 ? 1.06 : 1), gain: g, attack: 0.002, decay: 0.09 }); },
  // ふっと きえる・うしろを 通る
  whoosh(k, t) { const o = k.out(0.6, -0.2, 1.2); k.hiss(o, t, { f: 380, to: 1500, filter: 'bandpass', q: 1.6, gain: 0.34, attack: 0.18, decay: 0.7 }); for (const f of [233, 247]) k.tone(o, t, { f, to: f * 0.7, glide: 1, gain: 0.07, attack: 0.15, decay: 1 }); },
  // 朝の 小鳥
  bird(k, t) { const o = k.out(0.4, 0.35, 0.9); for (const [d, f] of [[0, 3300], [0.13, 3700], [0.26, 3300], [0.95, 3900], [1.07, 3500], [1.19, 3900], [1.31, 3500]]) k.tone(o, t + d, { f, to: f * 0.78, glide: 0.07, gain: 0.13, attack: 0.012, decay: 0.09 }); },
  // 絵の 目が うごく（ギ…）
  // 絵の 人が おじぎを する（ぬのの すれる 音と、がくの きしみ）
  bow(k, t, { vol = 1, pan = 0 } = {}) { const o = k.out(0.6 * vol, pan, 0.8); k.hiss(o, t, { f: 700, to: 1500, filter: 'bandpass', q: 0.9, gain: 0.3, attack: 0.18, decay: 0.45 }); for (let i = 0; i < 6; i++) k.tone(o, t + 0.12 + i * 0.075, { type: 'triangle', f: 240 + i * 14 + r(-9, 9), gain: 0.07, decay: 0.05 }); },
  // 本が いっせいに はばたく（パサパサ…）
  wings(k, t, { vol = 1 } = {}) { for (let i = 0; i < 26; i++) { const s = t + i * 0.085 + r(0, 0.05), e = Math.sin((i + 1) / 27 * Math.PI), o = k.out(1.1 * vol * e, r(-0.7, 0.7), 0.6); k.hiss(o, s, { f: r(700, 1100), to: r(1700, 2600), filter: 'bandpass', q: 0.8, gain: 0.3, attack: 0.02, decay: 0.07 }); if (i % 3 === 0) k.tone(o, s, { f: r(110, 150), to: 80, gain: 0.12, decay: 0.05 }); } },
  gaze(k, t) { const o = k.out(0.55, 0, 0.8); for (let i = 0; i < 5; i++) k.tone(o, t + i * 0.045, { type: 'triangle', f: 190 + i * 17 + r(-8, 8), gain: 0.2, decay: 0.05 }); k.hiss(o, t, { f: 900, filter: 'bandpass', q: 3, gain: 0.12, attack: 0.05, decay: 0.2 }); },
  // とおくで 本が おちる
  thud(k, t, { pan = 0 } = {}) { const o = k.out(0.6, pan, 1); k.tone(o, t, { f: 120, to: 55, gain: 0.4, decay: 0.16 }); k.hiss(o, t, { f: 700, gain: 0.3, decay: 0.09 }); k.hiss(o, t + 0.1, { f: 2400, filter: 'bandpass', gain: 0.1, attack: 0.03, decay: 0.2 }); },
  // 電話：ダイヤルが もどる・じゅわきが はずれる・置く（録音が 読めるまでの かわり）
  dial(k, t, { pan = 0 } = {}) { const o = k.out(0.4, pan, 0.3); for (let i = 0; i < 16; i++) k.hiss(o, t + i * 0.055, { f: 2600, filter: 'bandpass', q: 5, gain: 0.12, decay: 0.02 }); },
  hazure(k, t, { pan = 0 } = {}) { const o = k.out(0.5, pan, 0.4); [0, 0.33, 0.5, 0.62].forEach((d, i) => k.tone(o, t + d, { f: 420 + i * 40, gain: 0.3 / (i + 1), decay: 0.07 })); },
  okeru(k, t) { const o = k.out(0.5, 0, 0.4); k.tone(o, t, { f: 300, gain: 0.3, decay: 0.09 }); k.tone(o, t + 0.07, { f: 420, gain: 0.2, decay: 0.06 }); },
  // おふだが はがれる
  peel(k, t) { const o = k.out(0.6, 0.3, 1); k.hiss(o, t, { f: 1500, to: 5200, filter: 'bandpass', q: 1.2, gain: 0.3, attack: 0.05, decay: 0.32 }); for (let i = 0; i < 6; i++) k.hiss(o, t + 0.05 + i * 0.045, { f: r(2500, 4500), filter: 'bandpass', q: 4, gain: 0.22, decay: 0.025 }); },
  shutterUp(k, t) {
    const o = k.out(0.6, 0, 0.8);
    for (let i = 0; i < 26; i++) k.hiss(o, t + i * 0.125 + r(0, 0.02), { f: r(700, 1500), filter: 'bandpass', q: 2.5, gain: 0.26, decay: 0.1 });
    k.hiss(o, t, { f: 220, gain: 0.2, attack: 0.3, decay: 3.2 }); k.tone(o, t + 3.35, { f: 120, to: 60, gain: 0.32, decay: 0.3 });
  },
  // 13だん目が にげだす 見せ場：はだしの 足音・目が 開く・きょろきょろ・ギクッ・とび上がる・走る・とびらに ゴンッ・すきまへ・だんが つまる・数字が ともる（i＝0〜11）
  hadashi(k, t, { vol = 1, left } = {}) { const o = k.out(0.75 * vol, left ? -0.12 : 0.12, 1.3); k.hiss(o, t, { f: r(520, 640), gain: 0.34, attack: 0.004, decay: 0.06 }); k.tone(o, t, { f: r(92, 104), to: 58, gain: 0.4, decay: 0.1 }); k.hiss(o, t + 0.07, { f: 2600, filter: 'bandpass', q: 2, gain: 0.06, attack: 0.015, decay: 0.05 }); },
  pachi(k, t, { soft = false, n = 0 } = {}) { const o = k.out(soft ? 0.25 : 0.55, 0, 0.7); k.hiss(o, t, { f: n ? 3200 : 1500, filter: 'bandpass', q: 5, gain: 0.5, attack: soft ? 0.05 : 0.002, decay: 0.03 }); k.tone(o, t, { type: 'triangle', f: n ? 980 : 420, to: n ? 560 : 300, gain: 0.22, attack: soft ? 0.05 : 0.002, decay: 0.06 }); if (n) for (const f of [82, 87]) k.tone(o, t, { type: 'triangle', f, gain: 0.3, attack: 0.02, decay: 1.1 }); },
  kyoro(k, t) { const o = k.out(0.4, 0, 0.4); k.tone(o, t, { type: 'triangle', f: 520, to: 700, glide: 0.05, gain: 0.2, attack: 0.005, decay: 0.06 }); },
  giku(k, t) { const o = k.out(0.6, 0, 0.5); for (let i = 0; i < 9; i++) k.tone(o, t + i * 0.05, { type: 'triangle', f: 250 + (i % 2) * 50, gain: 0.17, attack: 0.002, decay: 0.03 }); k.hiss(o, t, { f: 480, filter: 'bandpass', q: 2, gain: 0.3, decay: 0.12 }); },
  pon(k, t) { const o = k.out(0.65, 0, 0.5); k.hiss(o, t, { f: 300, to: 900, filter: 'bandpass', q: 1.2, gain: 0.4, attack: 0.02, decay: 0.18 }); k.tone(o, t + 0.1, { f: 240, to: 620, glide: 0.14, gain: 0.26, attack: 0.01, decay: 0.12 }); for (const d of [0.5, 0.56]) { k.tone(o, t + d, { f: 210, to: 110, gain: 0.32, decay: 0.05 }); k.hiss(o, t + d, { f: 1300, gain: 0.2, decay: 0.03 }); } },
  toto(k, t, { vol = 1, left } = {}) { const o = k.out(0.8 * vol, left ? -0.1 : 0.1, 0.5); k.tone(o, t, { f: left ? 260 : 300, to: 130, gain: 0.32, decay: 0.045 }); k.hiss(o, t, { f: 1500, gain: 0.2, decay: 0.025 }); },
  gon(k, t) { const o = k.out(0.7, 0, 1); k.tone(o, t, { f: 150, to: 70, gain: 0.42, decay: 0.16 }); k.hiss(o, t, { f: 600, gain: 0.3, decay: 0.07 }); k.tone(o, t + 0.02, { type: 'triangle', f: 330, to: 250, gain: 0.12, decay: 0.2 }); },
  nyuru(k, t) { const o = k.out(0.5, 0, 0.6); k.tone(o, t, { f: 300, to: 980, glide: 0.24, gain: 0.2, attack: 0.03, decay: 0.24 }); k.hiss(o, t, { f: 900, to: 3000, filter: 'bandpass', q: 2.5, gain: 0.14, attack: 0.05, decay: 0.2 }); },
  gatan(k, t, { n = 0, big = false } = {}) { const o = k.out(big ? 0.8 : 0.6, 0, big ? 1.2 : 0.6), f = 118 + n * 7; k.tone(o, t, { f: big ? 95 : f, to: big ? 46 : f * 0.55, gain: big ? 0.46 : 0.36, decay: big ? 0.3 : 0.1 }); k.hiss(o, t, { f: big ? 520 : 900, gain: 0.32, decay: big ? 0.14 : 0.05 }); k.tone(o, t + 0.035, { type: 'triangle', f: f * 2.4, to: f * 1.9, gain: 0.12, decay: 0.05 }); },
  kazoe(k, t, { i = 0 } = {}) { const o = k.out(0.6, -0.3 + i * 0.05, 1), f = 349.23 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i] / 12); k.tone(o, t, { type: 'triangle', f, gain: 0.17, attack: 0.004, decay: 0.6 }); k.tone(o, t, { f: f * 2, gain: 0.06, attack: 0.004, decay: 0.4 }); },
  // ふしぎが とけた
  // 見せ場：きらっ・ふわり・ドクン・骨が 鳴る（i＝音の 高さ）・あくび・さびた ふた・おふだの ふるえ・やぶれる
  kira(k, t, { high = false } = {}) { const o = k.out(0.5, 0, 1.2); (high ? [1318.5, 1568, 1976, 2637] : [1046.5, 1318.5, 1760]).forEach((f, i) => k.tone(o, t + i * 0.06, { f, gain: 0.13, attack: 0.004, decay: 0.9 })); k.hiss(o, t, { f: 5200, filter: 'bandpass', q: 2, gain: 0.06, attack: 0.03, decay: 0.5 }); },
  fuwari(k, t) { const o = k.out(0.5, 0, 0.8); k.hiss(o, t, { f: 600, to: 2400, filter: 'bandpass', q: 1.4, gain: 0.26, attack: 0.35, decay: 0.7 }); k.tone(o, t, { f: 520, to: 1040, glide: 1, gain: 0.07, attack: 0.3, decay: 0.8 }); },
  dokun(k, t, { i = 0 } = {}) { const o = k.out(0.8, 0, 0.5); for (const [d, g] of [[0, 0.5], [0.17, 0.34]]) k.tone(o, t + d, { f: 74 + i * 5, to: 46, gain: g, attack: 0.008, decay: 0.13 }); k.tone(o, t, { type: 'triangle', f: 392 * Math.pow(2, i * 3 / 12), gain: 0.07, attack: 0.01, decay: 0.5 }); },
  karan(k, t, { i = 0, hop = false } = {}) { const o = k.out(0.62, -0.2 + i * 0.035, 0.5), f = 523.25 * Math.pow(2, [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i] / 12); k.tone(o, t, { f, gain: 0.26, attack: 0.001, decay: 0.16 }); k.tone(o, t, { f: f * 3.93, gain: 0.08, attack: 0.001, decay: 0.05 }); k.hiss(o, t, { f: 2600, filter: 'bandpass', q: 3, gain: 0.18, attack: 0.001, decay: 0.02 }); if (hop) { k.tone(o, t, { f: 130, to: 80, gain: 0.26, decay: 0.07 }); k.hiss(o, t, { f: 900, gain: 0.12, decay: 0.04 }); } },
  // えんぴつで さらさら 書く
  kaki(k, t) { const o = k.out(0.5, 0.1, 0.3); for (let i = 0; i < 6; i++) { const s = t + i * 0.085 + r(0, 0.02); k.hiss(o, s, { f: r(3200, 4600), to: r(2200, 3000), filter: 'bandpass', q: 1.6, gain: r(0.16, 0.26), attack: 0.02, decay: 0.05 }); } },
  // ごはんを よそう（べちゃっ・おさらが 鳴る）
  moru(k, t) { const o = k.out(0.7, 0, 0.4); k.hiss(o, t + 0.1, { f: 900, to: 260, gain: 0.34, attack: 0.008, decay: 0.12 }); k.tone(o, t + 0.1, { f: 150, to: 74, gain: 0.3, decay: 0.12 }); k.tone(o, t + 0.13, { type: 'triangle', f: r(1900, 2150), gain: 0.05, decay: 0.16 }); },
  // プリンが ぷるん
  purun(k, t) { const o = k.out(0.6, 0, 0.5); [[0, 330, 520], [0.13, 500, 370], [0.26, 390, 470]].forEach(([d, f, to], i) => k.tone(o, t + d, { f, to, glide: 0.1, gain: 0.24 - i * 0.06, attack: 0.01, decay: 0.14 })); },
  akubi(k, t) { const o = k.out(0.5, 0, 0.6); k.tone(o, t, { type: 'triangle', f: 300, to: 420, glide: 0.4, gain: 0.12, attack: 0.25, decay: 0.4 }); k.tone(o, t + 0.55, { type: 'triangle', f: 420, to: 190, glide: 0.8, gain: 0.13, attack: 0.05, decay: 0.8 }); k.hiss(o, t, { f: 800, to: 500, filter: 'bandpass', q: 1.2, gain: 0.12, attack: 0.4, decay: 0.9 }); },
  gigi(k, t) { const o = k.out(0.5, 0.1, 0.8); for (let i = 0; i < 22; i++) k.tone(o, t + i * 0.075 + i * i * 0.0006, { type: 'sawtooth', f: 300 + Math.sin(i * 0.5) * 60 + i * 5 + r(-12, 12), gain: 0.05, attack: 0.004, decay: 0.05 }); k.hiss(o, t, { f: 1300, to: 1900, filter: 'bandpass', q: 5, gain: 0.1, attack: 0.3, decay: 1.4 }); },
  furue(k, t) { const o = k.out(0.5, 0, 0.5); for (let i = 0; i < 18; i++) k.hiss(o, t + i * 0.052, { f: 1800 + i * 60 + r(-200, 200), filter: 'bandpass', q: 2, gain: 0.06 + i * 0.011, decay: 0.03 }); k.tone(o, t, { f: 70, to: 120, glide: 0.9, gain: 0.16, attack: 0.5, decay: 0.4 }); },
  yabure(k, t) { const o = k.out(0.7, 0, 1); k.hiss(o, t, { f: 900, to: 3800, filter: 'bandpass', q: 0.8, gain: 0.42, attack: 0.02, decay: 0.3 }); k.tone(o, t, { f: 160, to: 60, gain: 0.3, decay: 0.2 }); for (let i = 0; i < 16; i++) k.hiss(o, t + 0.25 + i * 0.09 + r(0, 0.05), { f: r(2600, 5200), filter: 'bandpass', q: 3, gain: 0.1 * (1 - i / 18), attack: 0.006, decay: 0.04 }); },
  solve(k, t) { const o = k.out(0.62, 0, 1.1); [440, 554.37, 659.25, 880, 1108.7].forEach((f, i) => { k.tone(o, t + i * 0.13, { type: 'triangle', f, gain: 0.15, attack: 0.01, decay: 1.3 }); k.tone(o, t + i * 0.13, { f: f * 2, gain: 0.045, attack: 0.01, decay: 0.9 }); }); },
  // 遠くの きしみ
  // 夕方の カラス
  crow(k, t) { const o = k.out(0.3, 0.45, 1.2); for (const d of [0, 0.62]) for (let i = 0; i < 9; i++) { k.hiss(o, t + d + i * 0.036, { f: 1250 - i * 45, filter: 'bandpass', q: 5, gain: 0.5, decay: 0.045 }); k.tone(o, t + d + i * 0.036, { type: 'triangle', f: 610 - i * 14, gain: 0.12, decay: 0.045 }); } },
  // 小さな 足音が 走って いく
  // 話し声（ことばに ならない、口の 中の 音）。who＝友だち a・b、おばけ g・j・s・w
  murmur(k, t, { who = 'a', n = 5 } = {}) {
    if (!'gjswy'.includes(who)) { voice(k, k.out(1.25, { a: -0.35, b: 0.3, c: -0.2, d: 0.6 }[who] || 0, 0.4), t + 0.1, { f: { a: 350, b: 285, c: 370, d: 320, t: 205 }[who] || 320, n: n + 2, gain: 0.26 }); return; }
    const f0 = { a: 330, b: 275, g: 420, j: 190, s: 240, w: 135, y: 390 }[who] || 300, ghost = 'gjswy'.includes(who), o = k.out(ghost ? 0.34 : 0.4, ghost ? 0.2 : -0.35, ghost ? 1.3 : 0.5); for (let i = 0; i < n; i++) { const f = f0 * r(0.88, 1.16), s = t + 0.12 + i * 0.125; k.tone(o, s, { type: 'triangle', f, to: f * r(0.9, 1.1), gain: 0.15, attack: 0.02, decay: 0.09 }); k.tone(o, s, { f: f * 3, gain: 0.035, attack: 0.02, decay: 0.07 }); } },
  // ドテッ（ころぶ）
  tumble(k, t) { const o = k.out(0.7, -0.4, 0.6); k.tone(o, t, { type: 'triangle', f: 520, to: 210, glide: 0.22, gain: 0.16, decay: 0.24 }); for (const [d, v] of [[0.28, 1], [0.42, 0.5]]) { k.tone(o, t + d, { f: 150, to: 62, gain: 0.45 * v, decay: 0.15 }); k.hiss(o, t + d, { f: 800, gain: 0.3 * v, decay: 0.07 }); } },
  // キーンコーンカーンコーン
  chime(k, t, { vol = 1 } = {}) {
    const o = k.out(0.42 * vol, 0, 1.3), [d, f, g, a] = [261.63, 349.23, 392, 440];
    [a, f, g, d, d, g, a, f].forEach((n, i) => bell(k, o, t + i * 0.78 + (i > 3 ? 0.55 : 0), n, i === 7));
  }
};

// 録音が ある ものは さしかえる：[録音の 名まえ…（まいかい ちがう ものを えらぶ）, もとの 大きさ]
const REAL = { door: [['door0', 'door1']], locked: [['locked']], unlock: [['unlock']], shutter: [['shutter']], shutterUp: [['shutterUp']], hide: [['hide']], locker: [['locker']], kata: [['kata']], chair: [['chair0', 'chair1']], gigi: [['gigi']], creak: [['creak0', 'creak1', 'creak2']], page: [['page0', 'page1', 'page2']], thud: [['thud']], drop: [['drop']], chalk: [['chalk']], kaki: [['kaki']], knock: [['knock']], tick: [['tick']], keys: [['keys0', 'keys1'], 0.8], ring: [['ring']], wagon: [['wagon0', 'wagon1'], 0.8], bang: [['bang']], stomp: [['stomp'], 0.8], heart: [['heart']], wrong: [['wrong']], solve: [['solve']], pickup: [['pickup']], chime: [['chime']], crow: [['crow']], bird: [['bird']], furue: [['furue']], yabure: [['yabure']], dial: [['dial']], hazure: [['hazure']], okeru: [['okeru']] };
const last = {};
for (const [name, [list, usual = 1]] of Object.entries(REAL)) { const made = SOUNDS[name]; SOUNDS[name] = (k, t, o = {}) => { const have = list.filter(n => lib[n] && (n !== last[name] || list.length === 1)); if (!have.length) { made(k, t, o); return; } const n = last[name] = have[Math.random() * have.length | 0]; take(k, t, n, { vol: (o.vol ?? usual) / usual, pan: name === 'creak' ? r(-0.8, 0.8) : o.pan || 0, rate: list.length > 1 || ['heart', 'stomp', 'knock', 'drop', 'thud'].includes(name) ? r(0.95, 1.05) : 1 }); }; }
{ const made = SOUNDS.note; SOUNDS.note = (k, t, o = {}) => { const n = 'note' + (o.i ?? 5); if (lib[n]) take(k, t, n, { vol: (o.vol ?? 0.9) / 0.9, pan: o.pan || 0, echo: 0.25 }); else made(k, t, o); }; }
{ const made = SOUNDS.kira; SOUNDS.kira = (k, t, o = {}) => { const n = o.high ? 'kira1' : 'kira0'; if (lib[n]) take(k, t, n); else made(k, t, o); }; }
// がやがや：ゲームの 中では くりかえしで ならし、大きさだけ 変える（live）。検査では みじかく
{ const made = SOUNDS.gaya; SOUNDS.gaya = (k, t, { vol = 1 } = {}) => { if (!lib.gaya) made(k, t, { vol }); else if (k.live) k.live.gaya(vol); else { const s = take(k, t, 'gaya', { vol: vol * 0.6 }); s.stop(t + 2.3); } }; }
// 話し声：人の 子は 遠い 子どもの 声（録音）。おばけは それぞれの 楽器で、ぽつぽつと（g 鉄琴・j 木・s 高い 木・w 大だいこ・y オルゴール）
{ const made = SOUNDS.murmur, SCALE = [0, 3, 5, 7, 10], TALK = { g: [880, 1, 0.5], j: [220, 1, 0.9], s: [440, 2, 0.6], w: [82.4, 1, 1.5], y: [1174.7, 1, 0.4] };
  SOUNDS.murmur = (k, t, o = {}) => { if (!lib.utsuBell || !lib.kodomo0) { made(k, t, o); return; } const who = o.who || 'a', T = TALK[who], n = o.n || 5; if (!T) { if (who !== 't') take(k, t + 0.05, 'kodomo' + (Math.random() * 4 | 0), { vol: 0.55, pan: { a: -0.35, b: 0.3, c: -0.2, d: 0.6 }[who] || 0, rate: r(0.94, 1.08) }); return; }
    const q = k.out(0.42 * T[2], 0.2, 1.1); let at = Math.random() * 5 | 0; for (let i = 0; i < n; i++) { at = Math.max(0, Math.min(7, at + (Math.random() * 5 | 0) - 2)); const f = T[0] * 2 ** ((SCALE[at % 5] + 12 * (at / 5 | 0)) / 12); struck(k.ctx, q, t + 0.1 + i * 0.125 + r(0, 0.02), { f, gain: r(0.3, 0.5), attack: 0.002, decay: 0.28 }); } }; }

export function createAudio() {
  let music = null, crowd = null, bugs = null, isNight = true, inRoom = false, kit = null, on = true, wind = null, still = null, fear = null, air = null, wait = 9, last = '', scary = true;
  const AC = window.AudioContext || window.webkitAudioContext;
  function ambience() {
    const { ctx } = kit, master = ctx.createGain(); still = ctx.createGain(); master.connect(still); still.connect(kit.master);
    air = createWind(kit, master);
    return master;
  }
  const setBugs = () => { if (bugs) bugs.g.gain.setTargetAtTime(isNight ? inRoom ? 0.14 : 0.3 : 0, kit.ctx.currentTime, 0.8); }; // まどの 外の 虫の 声
  const level = () => { if (kit) kit.master.gain.setTargetAtTime(on ? 0.9 : 0, kit.ctx.currentTime, 0.05); };
  return {
    // 「はじめる」を 押した その場で 呼ぶ（iPhone の きまり）
    resume() {
      if (!AC) return;
      if (!kit) { kit = createKit(new AC()); kit.master.gain.value = 0; wind = ambience(); fear = createDread(kit, still); music = createMusic(kit.ctx, still);
        // がやがや：2.2秒ごとに 大きさが とどく。とどかなく なったら ひとりでに 消える
        kit.live = { gaya(vol) { const t = kit.ctx.currentTime; crowd ||= loop(kit.ctx, 'gaya', kit.master); const g = crowd.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.5 * vol, t, 0.6); g.setTargetAtTime(0, t + 2.9, 0.5); } };
        loadOto().then(() => { if (!lib.mushi || bugs) return; bugs = loop(kit.ctx, 'mushi', wind); setBugs(); fear = createDread(kit, still); }); }
      kit.ctx.resume().catch(() => {}); level();
    },
    pause() { if (kit && kit.ctx.state === 'running') kit.ctx.suspend().catch(() => {}); },
    // しーん と させる（びっくりの まえ・あと）。sec 秒で もどる
    hush(sec = 3) { if (!still) return; const g = still.gain, t = kit.ctx.currentTime; wait = Math.max(wait, sec + 3); g.cancelScheduledValues(t); g.setTargetAtTime(0, t, 0.08); g.setTargetAtTime(1, t + sec, 0.9); },
    // opt.wait＝なん秒 おくらせて 鳴らすか（会話の 紙が 出ていて g.after が 止まる ときも つかえる）
    play(name, opt) { if (name === 'hush') { this.hush(opt && opt.sec); return; } const big = name === 'jolt' || name === 'batan'; const own = big && STRONG.has(opt && opt.kind); if (big) this.hush(own ? 4 : 2.5); if (own && kit && on && kit.ctx.state === 'running') aftermath(kit, kit.ctx.currentTime + (opt && opt.wait || 0), SOUNDS.heart); if (kit && on && kit.ctx.state === 'running') SOUNDS[name](kit, kit.ctx.currentTime + 0.01 + (opt && opt.wait || 0), opt); },
    dread(x) { if (fear) fear(x); }, // こわい 相手の 近さ 0〜1。hush で いっしょに 消える
    night(on) { if (on !== isNight) { isNight = on; setBugs(); } if (wind) wind.gain.setTargetAtTime(on ? 1 : 0.12, kit.ctx.currentTime, 0.4); }, // 夜の 風と ひくい 音。ひるまは ほとんど けす
    // room＝教室の 中、scare＝びっくり あり
    place(room, scare) { if (room !== inRoom) { inRoom = room; setBugs(); } scary = scare; if (air) air.inside(room); },
    // 音楽：name の 曲へ。duck＝ほかの 音を 聞かせる ときの 小ささ 0〜1
    tune(name, opt) { if (music) { music.want(name, opt); music.duck(opt && opt.duck !== undefined ? opt.duck : 1); music.update(); } }, get tuneName() { return music ? music.name : ''; },
    update(dt, calm = true) { if (!wind || !air) return; air.update(dt); if ((wait -= dt) < 0) { if (!calm) { wait = 4; return; } wait = r(8, 19); this.play(last = pick(scary, last)); } },
    get on() { return on; },
    setOn(v) { on = v; level(); }
  };
}
