// びっくりの 音。相手ごとに ちがう（ユーザー「ワンパターン」「ホラーは 音が 大事」・2026-12-28）。
// MATTER＝その物の 音。それに 打つ 音・ひめいの ような ざらざら・ひくい あとを、相手ごとに ちがう 形で かさねる（SHAPE）。jolt の kind で えらぶ。どれも (k, t, { pan, vol })
// 大きさの ふたは audio.js の lid。音の つくりを 変えて、大きさでは おどかさない。
const { min } = Math;
const r = (a, b) => a + Math.random() * (b - a), sum = (k, to, t, list, o) => { for (const [f, gain, decay] of list) k.tone(to, t, { type: 'triangle', f: f * o, gain, attack: 0.0015, decay }); };
const near = () => r(0.94, 1.06);
const boom = (k, o, t, a = 1, f = 118) => { k.tone(o, t, { f, to: 36, glide: 0.35, gain: 0.95 * a, attack: 0.003, decay: 0.7 }); k.tone(o, t, { type: 'triangle', f: f * 1.7, to: f * 0.62, glide: 0.2, gain: 0.5 * a, attack: 0.002, decay: 0.28 }); };
const MATTER = {
  // まどガラス：バリンと ふるえて、ビリビリ のこる
  glass(k, t, o, p = near()) {
    k.hiss(o, t, { f: 6500, to: 1800, filter: 'bandpass', q: 0.7, gain: 1, attack: 0.001, decay: 0.12 }); boom(k, o, t, 0.55, 150);
    sum(k, o, t, [[1830, 0.2, 0.5], [2570, 0.18, 0.62], [3410, 0.14, 0.5], [4720, 0.1, 0.36], [5630, 0.07, 0.3]], p);
    for (let i = 0; i < 15; i++) { const a = 1 - i / 16; k.hiss(o, t + 0.07 + i * 0.043, { f: r(2600, 4200), filter: 'bandpass', q: 7, gain: 0.6 * a, attack: 0.001, decay: 0.03 }); k.tone(o, t + 0.07 + i * 0.043, { type: 'square', f: 212 * p, gain: 0.05 * a, attack: 0.002, decay: 0.03 }); }
  },
  // 息を すいこむように ふくらみ、ぷつっと 切れて、ひくい ひと打ち
  suck(k, t, o, p = near()) {
    for (const [f, g] of [[700, 0.55], [2100, 0.4]]) k.hiss(o, t, { f, to: f * 3, filter: 'bandpass', q: 1.2, gain: g, attack: 0.42, decay: 0.03 }); for (const f of [233, 247, 370]) k.tone(o, t, { type: 'sawtooth', f: f * p * 0.6, to: f * p * 1.7, glide: 0.42, gain: 0.09, attack: 0.42, decay: 0.02 });
    boom(k, o, t + 0.52, 1.15, 92); k.hiss(o, t + 0.52, { f: 500, gain: 0.5, attack: 0.002, decay: 0.2 });
  },
  // 石こう：ピシッ…バキッと ひびが 入り、ゴリッと こすれる
  stone(k, t, o, p = near()) {
    for (const [d, a] of [[0, 0.6], [0.1, 0.45], [0.17, 1], [0.21, 0.7]]) { k.hiss(o, t + d, { f: 3600 * p, filter: 'bandpass', q: 1.1, gain: 1.5 * a, attack: 0.0008, decay: 0.028 }); k.tone(o, t + d, { type: 'square', f: r(330, 420) * p, to: 130, glide: 0.03, gain: 0.32 * a, attack: 0.001, decay: 0.05 }); }
    boom(k, o, t + 0.17, 0.75, 105); for (let i = 0; i < 24; i++) k.hiss(o, t + 0.3 + i * 0.026 + r(0, 0.012), { f: r(420, 1150), filter: 'bandpass', q: 2.4, gain: 0.72 * (1 - i / 30), attack: 0.002, decay: 0.035 });
  },
  // もけい：かたい ほねが カラカラカラッと ばらける
  bone(k, t, o, p = near()) {
    boom(k, o, t, 0.5, 130); let d = 0; for (let i = 0; i < 13; i++) { const a = 1 - i / 17, f = [880, 1175, 740, 1319, 988, 622][i % 6] * p * r(0.97, 1.03); k.tone(o, t + d, { type: 'triangle', f, to: f * 0.93, gain: 0.5 * a, attack: 0.001, decay: 0.07 }); k.tone(o, t + d, { f: f * 2.76, gain: 0.2 * a, attack: 0.001, decay: 0.035 }); k.hiss(o, t + d, { f: 2300, filter: 'bandpass', q: 2, gain: 0.6 * a, attack: 0.001, decay: 0.016 }); d += 0.034 + i * 0.0062; }
  },
  // 古い ピアノの 低い けんばんを、両手で いっぺんに たたく
  piano(k, t, o, p = 1) {
    for (const [i, f] of [55, 58.3, 77.8, 82.4, 116.5, 123.5, 174.6, 185].entries()) for (const [m, g, d] of [[1, 0.21, 1.9], [2.003, 0.14, 1.4], [3.01, 0.1, 1], [4.03, 0.06, 0.7], [5.06, 0.04, 0.5], [7.1, 0.024, 0.3]]) k.tone(o, t + i * 0.0025, { type: m === 1 ? 'triangle' : 'sine', f: f * m * p, gain: g, attack: 0.002, decay: d }); k.hiss(o, t, { f: 1500, gain: 0.6, attack: 0.001, decay: 0.05 });
  },
  // バイオリンを こすり上げて、ぶるぶる ふるえる
  strings(k, t, o, p = near()) {
    const low = k.ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5200; low.connect(o); for (let i = 0; i < 13; i++) for (const f of [784, 831, 1175, 1245]) k.tone(low, t + i * 0.062, { type: 'sawtooth', f: f * p * (1 + min(i, 4) * 0.045), gain: 0.14 * (i < 3 ? 1.1 : 1 - (i - 3) / 12), attack: 0.008, decay: 0.07 }); k.tone(o, t, { type: 'sawtooth', f: 98 * p, to: 92, gain: 0.2, attack: 0.004, decay: 0.7 }); k.hiss(o, t, { f: 3000, filter: 'bandpass', q: 1, gain: 0.4, attack: 0.002, decay: 0.06 });
  },
  // かぎの たばを たたきつける
  keys(k, t, o, p = near()) { boom(k, o, t, 0.8, 100); for (let i = 0; i < 26; i++) { const d = i < 9 ? i * 0.006 : 0.09 + (i - 9) * 0.036; k.tone(o, t + d, { type: 'triangle', f: r(2300, 5200) * p, gain: 0.26 * (1 - i / 32), attack: 0.001, decay: r(0.05, 0.24) }); } k.hiss(o, t, { f: 4200, filter: 'bandpass', q: 1, gain: 0.8, attack: 0.001, decay: 0.05 }); },
  // きんじろう：石の 足が 目の 前に ズシンッ、ゆかが ゆれる
  slab(k, t, o, p = near()) { for (const [d, a] of [[0, 1], [0.3, 0.42]]) { boom(k, o, t + d, 1.2 * a, 76 * p); k.tone(o, t + d, { type: 'triangle', f: 210 * p, to: 88, glide: 0.08, gain: 0.7 * a, attack: 0.002, decay: 0.16 }); k.hiss(o, t + d, { f: 620, gain: 1 * a, attack: 0.002, decay: 0.2 }); } for (let i = 0; i < 10; i++) k.hiss(o, t + 0.12 + i * r(0.045, 0.06), { f: r(900, 2200), filter: 'bandpass', q: 3, gain: 0.32 * (1 - i / 11), attack: 0.001, decay: 0.03 }); },
  // ワゴン：食器が ガシャーン、さらが 1まい くるくる まわって 止まる
  dishes(k, t, o, p = near()) { boom(k, o, t, 0.5, 140); for (let i = 0; i < 12; i++) { const d = i < 5 ? i * 0.011 : r(0.08, 0.34), f = r(1300, 3300) * p; sum(k, o, t + d, [[f, 0.18, 0.2], [f * 2.41, 0.08, 0.12]], 1); k.hiss(o, t + d, { f: 3800, filter: 'bandpass', q: 1, gain: 0.45, attack: 0.001, decay: 0.03 }); } let d = 0.42, w = 0.1; for (let i = 0; i < 13; i++) { k.tone(o, t + d, { type: 'triangle', f: 1480 * p, gain: 0.15 * (1 - i / 15), attack: 0.001, decay: 0.05 }); d += w; w *= 0.86; } },
  // 布が ビリッと さけるように はらわれ、すぐ しずかに なる
  rip(k, t, o, p = near()) { for (let i = 0; i < 20; i++) k.hiss(o, t + i * 0.0125, { f: (1100 + i * 190) * p, filter: 'bandpass', q: 1.5, gain: 1.05 * (0.5 + i / 34), attack: 0.001, decay: 0.017 }); boom(k, o, t + 0.25, 0.85, 110); },
  // 子どもの わらい声の かわりに、オルゴールが ゼンマイごと はじける
  spring(k, t, o, p = near()) { boom(k, o, t, 0.45, 125); for (let i = 0; i < 16; i++) { const f = [2093, 2217, 1568, 2794, 1661, 3136][i % 6] * p; sum(k, o, t + i * 0.027 * (1 + i * 0.05), [[f, 0.22 * (1 - i / 20), 0.34], [f * 3.02, 0.06, 0.1]], 1); } k.tone(o, t, { type: 'sawtooth', f: 95, to: 640, glide: 0.5, gain: 0.13, attack: 0.004, decay: 0.55 }); }
};

// 音を つぶして みっちり させる（山は 上げずに 強く 聞こえる）
function drive(k, to, amount) { const w = k.ctx.createWaveShaper(), c = new Float32Array(1025), g = k.ctx.createGain(); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i - 512) / 512 * amount) * 0.8; w.curve = c; w.connect(g); g.connect(to); return w; }
// ひめいの ような 音：にごった 高さの たばを 1秒に 60〜90回 ふるわせ、口の 形に 通す。人の 耳が いちばん いやがる ざらざら
function shriek(k, to, t, { f = 900, up = 1.5, down = 0.7, len = 0.7, rough = 72, gain = 0.3, mouth = [1100, 2700, 3900], air = 0.5 }) {
  const { ctx } = k, am = ctx.createGain(), lfo = ctx.createOscillator(), dep = ctx.createGain(), env = ctx.createGain(); am.gain.value = 0.55; dep.gain.value = 0.45; lfo.type = 'square'; lfo.frequency.setValueAtTime(rough, t); lfo.frequency.linearRampToValueAtTime(rough * 0.6, t + len); lfo.connect(dep); dep.connect(am.gain); am.connect(env); env.connect(to);
  env.gain.setValueAtTime(0, t); env.gain.linearRampToValueAtTime(gain * 1.5, t + 0.003); env.gain.exponentialRampToValueAtTime(gain * 0.62, t + 0.13); env.gain.setValueAtTime(gain * 0.62, t + len * 0.45); env.gain.exponentialRampToValueAtTime(0.0005, t + len); const end = t + len + 0.02;
  const forms = mouth.map((m, i) => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = m; b.Q.value = 3.2; const g = ctx.createGain(); g.gain.value = [1, 1.1, 0.7][i]; b.connect(g); g.connect(am); return b; });
  for (const q of [1, 1.059, 1.414, 1.498]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * q, t); o.frequency.exponentialRampToValueAtTime(f * q * up, t + 0.07); o.frequency.exponentialRampToValueAtTime(f * q * down, end); forms.forEach(b => o.connect(b)); o.start(t); o.stop(end); }
  const n = ctx.createBufferSource(), ng = ctx.createGain(); n.buffer = k.noise; n.loop = true; ng.gain.value = air; n.connect(ng); forms.forEach(b => ng.connect(b)); n.start(t, Math.random()); n.stop(end); lfo.start(t); lfo.stop(end);
}
const slam = (k, d, t, a = 1, f = 62) => { const to = d.raw || d; k.hiss(to, t, { f: 7000, to: 700, gain: 1.9 * a, attack: 0.0008, decay: 0.13 }); k.tone(to, t, { f: f * 2.6, to: f * 0.62, glide: 0.16, gain: 1.2 * a, attack: 0.001, decay: 0.5 }); k.tone(to, t, { type: 'triangle', f: f * 4.4, to: f * 1.7, glide: 0.1, gain: 0.7 * a, attack: 0.001, decay: 0.22 }); };
// ひくく うなって きえる
const after = (k, to, t, a = 1, f = 55) => { for (const q of [1, 1.06, 2.02, 2.83]) k.tone(to, t, { type: 'sawtooth', f: f * q, to: f * q * 0.8, glide: 2, gain: 0.05 * a / q, attack: 0.05, decay: 1.9 }); k.hiss(to, t, { f: 300, to: 90, gain: 0.22 * a, attack: 0.05, decay: 1.6 }); };
// 物の 音 m を いつ・どの 大きさで。形は 相手ごとに かえる：いきなり・2だんがまえ・すいこみ・切れて しずか
const SHAPE = {
  stone: (k, t, o, m) => { m(t, 0.8); slam(k, o, t + 0.17, 1.1, 54); shriek(k, o, t + 0.18, { f: 480, up: 1.25, down: 0.5, len: 1, rough: 46, gain: 0.5, mouth: [900, 2300, 4300], air: 2.4 }); after(k, o, t + 0.3, 1.1, 46); },
  keys: (k, t, o, m) => { m(t, 1); slam(k, o, t, 0.9, 58); shriek(k, o, t + 0.02, { f: 150, up: 1.35, down: 0.55, len: 1.05, rough: 31, gain: 0.85, mouth: [420, 1150, 2500], air: 0.9 }); after(k, o, t + 0.2, 1.2, 49); },
  slab: (k, t, o, m) => { m(t, 0.9); slam(k, o, t, 1.3, 44); slam(k, o, t + 0.3, 0.8, 40); shriek(k, o, t + 0.31, { f: 105, up: 1.1, down: 0.6, len: 0.95, rough: 24, gain: 0.8, mouth: [300, 850, 1900], air: 1.3 }); after(k, o, t + 0.35, 1.4, 41); },
  dishes: (k, t, o, m) => { m(t, 1); slam(k, o, t, 0.8, 70); shriek(k, o, t + 0.05, { f: 1250, up: 1.3, down: 0.9, len: 0.42, rough: 88, gain: 0.45, mouth: [1500, 3100, 4600] }); after(k, o, t + 0.15, 0.8, 58); },
  bone: (k, t, o, m) => { slam(k, o, t, 1, 66); m(t + 0.02, 1.1); shriek(k, o, t, { f: 620, up: 1.9, down: 1.2, len: 0.55, rough: 58, gain: 0.55, mouth: [1000, 2100, 3400] }); after(k, o, t + 0.2, 0.9, 52); },
  glass: (k, t, o, m) => { m(t, 1.1); slam(k, o, t, 1.05, 72); m(t + 0.21, 0.6); slam(k, o, t + 0.21, 0.6, 60); shriek(k, o, t + 0.01, { f: 1500, up: 1.12, down: 0.8, len: 0.5, rough: 95, gain: 0.42, mouth: [1800, 3300, 4800], air: 1.2 }); },
  suck: (k, t, o, m) => { m(t, 0.55); slam(k, o, t + 0.52, 1.2, 56); shriek(k, o, t + 0.52, { f: 980, up: 1.6, down: 0.45, len: 0.95, rough: 76, gain: 0.7 }); after(k, o, t + 0.6, 1.1, 50); },
  strings: (k, t, o, m) => { slam(k, o, t, 0.7, 74); m(t, 0.9); shriek(k, o, t, { f: 1250, up: 1.45, down: 1.9, len: 0.75, rough: 66, gain: 0.45, mouth: [1700, 2900, 4200], air: 0.2 }); },
  piano: (k, t, o, m) => { m(t, 1); slam(k, o, t, 0.9, 50); shriek(k, o, t + 0.01, { f: 740, up: 1.2, down: 0.8, len: 0.6, rough: 70, gain: 0.5 }); after(k, o, t + 0.1, 1.2, 55); },
  rip: (k, t, o, m) => { m(t, 1); slam(k, o, t + 0.25, 1.1, 60); shriek(k, o, t + 0.25, { f: 860, up: 1.7, down: 1, len: 0.34, rough: 80, gain: 0.55, air: 1.5 }); }, // ぷつっと 切れて、しーん
  spring: (k, t, o, m) => { m(t, 0.7); slam(k, o, t + 0.05, 0.9, 64); shriek(k, o, t + 0.05, { f: 1050, up: 1.35, down: 0.5, len: 1, rough: 62, gain: 0.55, mouth: [900, 2500, 3600] }); after(k, o, t + 0.2, 1, 52); }
};
export const JOLTS = Object.fromEntries(Object.entries(SHAPE).map(([name, shape]) => [name, (k, t, o) => { const d = drive(k, o, 1.9); d.raw = k.ctx.createGain(); d.raw.gain.value = 2.1; d.raw.connect(o); shape(k, t, d, (at, a) => { const g = k.ctx.createGain(); g.gain.value = a * (LEVEL[name] || 1); g.connect(d.raw); MATTER[name](k, at, g); }); }]));
const LEVEL = { glass: 1.2, suck: 0.8, stone: 1, bone: 1.2, piano: 0.7, strings: 2.2, keys: 1.2, slab: 0.8, dishes: 1.3, rip: 0.9, spring: 1.2 };
// びっくりの あと：みみなりと、だんだん おちつく 心ぞう
export function aftermath(k, t, heart) {
  const o = k.out(0.5, 0, 0.3); for (const f of [3380, 3407]) k.tone(o, t + 0.35, { f, to: f * 0.985, glide: 3, gain: 0.05, attack: 0.25, decay: 2.8 });
  [[1, 1], [1.5, 0.9], [2.08, 0.75], [2.76, 0.6], [3.56, 0.42]].forEach(([d, vol]) => heart(k, t + d, { vol }));
}
// ちかづく こわさ：ひくい うなりと、かすかな 高い きしみ。set(0〜1) で ずっと 鳴り、近いほど にごって 明るく なる
export function createDread(k, to) {
  const { ctx } = k, low = ctx.createBiquadFilter(), g = ctx.createGain(), hi = ctx.createGain(), trem = ctx.createGain(), lfo = ctx.createOscillator(), dep = ctx.createGain(); low.type = 'lowpass'; low.frequency.value = 160; low.Q.value = 3; g.gain.value = hi.gain.value = 0; trem.gain.value = 0.6; dep.gain.value = 0.4; lfo.frequency.value = 3; lfo.connect(dep); dep.connect(trem.gain); low.connect(g); g.connect(to); trem.connect(hi); hi.connect(to); lfo.start();
  for (const [f, v] of [[49, 0.5], [51.9, 0.45], [73.4, 0.3], [103.8, 0.22], [155.6, 0.12]]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = f; a.gain.value = v; o.connect(a); a.connect(low); o.start(); }
  for (const f of [1244, 1318, 1865]) { const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = f; o.connect(trem); o.start(); }
  let was = 0; return (x, t = ctx.currentTime) => { if (Math.abs(x - was) < 0.01 && (x || !was)) return; was = x; const s = x ? 0.35 : 0.06; g.gain.setTargetAtTime(0.17 * x ** 1.2, t, s); low.frequency.setTargetAtTime(160 + 900 * x * x, t, s); hi.gain.setTargetAtTime(0.013 * Math.max(0, x - 0.35) / 0.65, t, s); lfo.frequency.setTargetAtTime(2.5 + 6 * x, t, s); };
}
