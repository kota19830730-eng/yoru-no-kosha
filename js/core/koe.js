// おばけの 短い 声（ユーザーが 聞いて えらんだ「おばけらしい」ほう・2026-12-27）。録音は つかわず、
// のどの 音（のこぎり波）と 息（ざつ音）を、口の 形（共鳴 5つ）に つづけて 通して 作る。
// どれも (k, t, { pan, vol })。鳴らす 高さは 毎回 すこし 変わる。はっきりした ことばは 作れない。
const V = { a: [800, 1350, 2700], i: [310, 2500, 3200], u: [360, 1350, 2500], n: [270, 1150, 2300], m: [250, 950, 2200], w: [330, 750, 2300] };
const GHOST = [[1, 0.7], [1.012, 0.5], [0.5, 0.16]]; // かさねる 声の［高さ, 大きさ］
const line = (p, t, pts, k = 1) => { p.setValueAtTime(pts[0][1] * k, t); for (const [d, v] of pts) p.linearRampToValueAtTime(v * k, t + d); };

// v 口の 形・f 高さ・amp 声・air 息（どれも［秒, あたい］の ならび）、size 口の 小ささ、soft こもり、vib・vibHz ふるえ、jit ざらつき
function say(k, to, t, o) {
  const { ctx } = k, end = t + o.f[o.f.length - 1][0] + 0.12, mouth = ctx.createGain(), up = ctx.createBiquadFilter(), level = ctx.createGain(); let last = mouth;
  for (let j = 0; j < 5; j++) {
    const b = ctx.createBiquadFilter(), pts = o.v.map(([d, n]) => [d, (j < 3 ? V[n][j] : [3900, 4900][j - 3]) * o.size]);
    b.type = 'lowpass'; line(b.frequency, t, pts); b.Q.value = 20 * Math.log10(pts[0][1] / ([80, 110, 170, 260, 350][j] * (o.soft || 1))); last.connect(b); last = b;
  }
  up.type = 'highshelf'; up.frequency.value = 1800; up.gain.value = 9; level.gain.value = o.gain; last.connect(up); up.connect(level); level.connect(to); // 小さな スピーカーでも 聞こえる ように
  const noise = (from, type, hz) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = k.noise; s.loop = true; f.type = type; f.frequency.value = hz; s.connect(f); f.connect(g); s.start(t, from); s.stop(end); return g; };
  for (const [mul, vol] of o.layers || GHOST) {
    const s = ctx.createOscillator(), g = ctx.createGain(), w = ctx.createOscillator(), wg = ctx.createGain(), j = noise(mul % 1, 'lowpass', 25);
    s.type = 'sawtooth'; line(s.frequency, t, o.f, mul * o.pitch); w.frequency.value = o.vibHz || 5.6; wg.gain.value = o.vib || 5; w.connect(wg); wg.connect(s.detune); j.gain.value = o.jit || 380; j.connect(s.detune);
    line(g.gain, t, o.amp, vol); s.connect(g); g.connect(mouth); for (const q of [s, w]) { q.start(t); q.stop(end); }
  }
  if (o.air) { const g = noise(0.7, 'highpass', 500); line(g.gain, t, o.air); g.connect(mouth); }
}
const puff = (k, to, t, f, gain, d, q = 1.5) => k.hiss(to, t, { f, filter: 'bandpass', q, gain, attack: d * 0.4, decay: d });
const near = () => 0.96 + Math.random() * 0.08;
function giggle(k, o, t, base, n, beat) {
  for (let i = 0; i < n; i++) {
    const s = t + i * beat, f = base * (1.12 - i * 0.045) * (i % 2 ? 0.95 : 1.03), a = 1 - i * 0.09; puff(k, o, s, 3300, 0.09 * a, 0.05);
    say(k, o, s + 0.035, { size: 1.24, gain: 0.1 * a, pitch: 1, v: [[0, 'i'], [0.1, 'i']], f: [[0, f * 1.06], [0.04, f], [0.1, f * 0.88]], amp: [[0, 0], [0.018, 1], [0.05, 0.7], [0.1, 0]], air: [[0, 0.3], [0.05, 0.12], [0.1, 0.25], [0.14, 0]] });
  }
}

export const KOE = {
  // ひっ！（照らされた 人かげ）
  gasp(k, t, { pan = -0.1, vol = 1 } = {}) { const o = k.out(2.5 * vol, pan, 1.3); puff(k, o, t, 3000, 0.16, 0.13); say(k, o, t + 0.1, { size: 1.2, gain: 0.13, pitch: near(), vib: 45, vibHz: 11, v: [[0, 'i'], [0.24, 'i']], f: [[0, 430], [0.08, 640], [0.24, 720]], amp: [[0, 0], [0.03, 0.8], [0.19, 1], [0.215, 0]], air: [[0, 1], [0.08, 0.45], [0.2, 0.5], [0.24, 0]] }); },
  // ん〜？（さがす かげ）
  koeN(k, t, { pan = 0, vol = 1 } = {}) { say(k, k.out(0.55 * vol, pan, 1.3), t, { size: 0.95, soft: 1.5, gain: 0.28, pitch: near(), vib: 28, vibHz: 4.5, v: [[0, 'n'], [1.4, 'n']], f: [[0, 165], [0.5, 138], [0.95, 160], [1.4, 262]], amp: [[0, 0], [0.18, 0.8], [0.8, 0.8], [1.15, 1], [1.42, 0]], air: [[0, 0], [0.3, 0.08], [1.4, 0.08], [1.48, 0]] }); },
  // あっ（かげに 見つかった）
  koeA(k, t, { pan = 0, vol = 1 } = {}) { say(k, k.out(0.8 * vol, pan, 1.3), t, { size: 1, gain: 0.12, pitch: near(), vib: 25, v: [[0, 'a'], [0.3, 'a']], f: [[0, 215], [0.1, 300], [0.3, 270]], amp: [[0, 0], [0.03, 1], [0.24, 0.8], [0.265, 0]], air: [[0, 0.35], [0.1, 0.2], [0.26, 0.25], [0.29, 0]] }); },
  // むっ（気づいた きんじろう。石の こすれる 音も）
  koeMu(k, t, { pan = 0, vol = 1 } = {}) {
    k = k.raw || k;
    const o = k.out(0.85 * vol, pan, 1.2); k.tone(o, t, { f: 72, to: 50, gain: 0.16, attack: 0.05, decay: 0.45 }); k.hiss(o, t, { f: 420, to: 260, filter: 'bandpass', q: 1.5, gain: 0.2, attack: 0.05, decay: 0.4 });
    say(k, o, t, { size: 0.86, gain: 0.25, pitch: near(), layers: [[1, 0.8], [0.5, 0.5]], jit: 900, v: [[0, 'm'], [0.2, 'm'], [0.26, 'u'], [0.5, 'u']], f: [[0, 98], [0.24, 118], [0.5, 90]], amp: [[0, 0], [0.06, 0.6], [0.2, 0.6], [0.27, 1], [0.44, 0.8], [0.47, 0]] });
  },
  // ぶつぶつ……（本を 読む きんじろう。ひくくて ずっと 同じ 高さ）
  yomu(k, t, { pan = 0, vol = 1, slow = 1 } = {}) {
    const n = 9, b = 0.15 * slow, v = [], f = [], amp = [[0, 0]], M = ['u', 'a', 'i', 'a', 'i', 'n', 'a', 'u', 'n']; for (let i = 0; i < n; i++) { v.push([i * b, 'm'], [i * b + b * 0.45, M[i]]); f.push([i * b, 112 - i * 1.6 + (i % 3 === 1 ? 7 : 0)]); amp.push([i * b + b * 0.12, 0.35], [i * b + b * 0.5, 1]); }
    f.push([n * b, 90]); amp.push([n * b, 0]); v.push([n * b, 'n']); say(k, k.out(0.8 * vol, pan, 0.9), t, { size: 0.88, soft: 1.25, gain: 0.2, pitch: near(), layers: [[1, 0.8], [0.5, 0.35]], jit: 500, vib: 8, v, f, amp, air: [[0, 0.05], [n * b, 0]] });
  },
  // ぐう……すう（ねて しまった きんじろう）
  ibiki(k, t, { pan = 0, vol = 1 } = {}) { const o = k.out(0.8 * vol, pan, 0.8); say(k, o, t, { size: 0.86, soft: 1.3, gain: 0.2, pitch: near(), layers: [[1, 0.6], [0.5, 0.6]], jit: 1500, v: [[0, 'n'], [0.7, 'u']], f: [[0, 74], [0.7, 98]], amp: [[0, 0], [0.4, 0.9], [0.72, 0]], air: [[0, 0.1], [0.4, 0.4], [0.75, 0]] }); puff(k, o, t + 0.95, 1700, 0.1, 0.4); },
  // わぁ…（とけて よろこぶ・3人の 声）
  koeWa(k, t, { pan = 0, vol = 1 } = {}) { const o = k.out(0.9 * vol, pan, 1.4); for (const [d, m] of [[0, 1], [0.12, 1.26], [0.2, 0.75]]) say(k, o, t + d, { size: 1.05 + m * 0.1, gain: 0.055, pitch: m, layers: [[1, 1]], vib: 20, v: [[0, 'w'], [0.1, 'w'], [0.3, 'a'], [1.3, 'a']], f: [[0, 290], [0.35, 390], [0.7, 370], [1.3, 290]], amp: [[0, 0], [0.1, 0.5], [0.35, 1], [0.75, 0.6], [1.3, 0]], air: [[0, 0], [0.3, 0.15], [0.8, 0.25], [1.38, 0]] }); },
  // ふふっ（とけて うれしい）
  koeFu(k, t, { pan = 0, vol = 1 } = {}) { const o = k.out(1.6 * vol, pan, 1.4), h = near(); for (const [d, f, l] of [[0, 1.05, 0.12], [0.2, 0.95, 0.15]]) { puff(k, o, t + d, 1300, 0.12, 0.06, 0.8); say(k, o, t + d + 0.05, { size: 1.2, gain: 0.12, pitch: h, vib: 25, v: [[0, 'u'], [l, 'u']], f: [[0, 330 * f * 1.08], [l, 330 * f * 0.9]], amp: [[0, 0], [0.025, 1], [l * 0.6, 0.6], [l, 0]], air: [[0, 0.35], [0.05, 0.12], [l, 0.2], [l + 0.05, 0]] }); } },
  // くすくす（だれも いない ろうかの 遠く・2人）
  koeKusu(k, t, { pan = -0.45, vol = 1 } = {}) { giggle(k, k.out(1.3 * vol, pan, 2.2), t, 470 * near(), 5, 0.17); giggle(k, k.out(1.04 * vol, -pan, 2.2), t + 0.42, 590 * near(), 4, 0.16); }
};
