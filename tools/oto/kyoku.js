// 曲を つくる: OTO_SRC=<録音の フォルダ> node tools/oto/kyoku.js [名前…] → oto/kyoku/*.mp3
// 夜と 朝は 同じ メロディ。つける 和音だけを かえる（テーマ「見かたを かえれば 世界は かわる」）。曲は ぜんぶ この ゲームの ための 自作。
const path = require('path'), L = require('./lib.js'), { Mix, room, save, rnd, reseed, filt, rev, both, load, fade, gain, norm, cut } = L, { note, clock, human, SRC } = require('./gakki.js');
const OUT = path.join(__dirname, '../../oto/kyoku'), hall = room({ len: 3.4, size: 1.5, damp: 3000 }), far = room({ len: 4.6, size: 2.2, damp: 1900, early: 0.5 }), warm = room({ len: 1.9, size: 1, damp: 4200 });
const P = s => { const m = /^([A-G]#?)(\d)$/.exec(s); return { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }[m[1]] + 12 * (+m[2] + 1); }, ps = s => s.split(' ').map(P);
// メロディ 16小節（3拍子）：[小節, 拍, 長さ, 音]
const M = [[0, 0, 2, 'E5'], [0, 2, 1, 'A5'], [1, 0, 1, 'B5'], [1, 1, 1, 'C6'], [1, 2, 1, 'B5'], [2, 0, 2, 'A5'], [2, 2, 1, 'E5'], [3, 0, 3, 'G5'], [4, 0, 2, 'F5'], [4, 2, 1, 'A5'], [5, 0, 1, 'G5'], [5, 1, 1, 'F5'], [5, 2, 1, 'E5'], [6, 0, 2, 'D5'], [6, 2, 1, 'F5'], [7, 0, 3, 'E5'],
  [8, 0, 2, 'E5'], [8, 2, 1, 'A5'], [9, 0, 1, 'B5'], [9, 1, 1, 'C6'], [9, 2, 1, 'D6'], [10, 0, 2, 'E6'], [10, 2, 1, 'C6'], [11, 0, 3, 'B5'], [12, 0, 1, 'A5'], [12, 1, 1, 'C6'], [12, 2, 1, 'B5'], [13, 0, 1, 'A5'], [13, 1, 1, 'G5'], [13, 2, 1, 'E5'], [14, 0, 1, 'F5'], [14, 1, 1, 'E5'], [14, 2, 1, 'D5'], [15, 0, 3, 'E5']].map(([b, k, d, n]) => [b * 3 + k, d, P(n)]);
// 和音：ひくい 音 ＋ 上の 音
const YORU = ['A2 E3 A3 C4', 'G2 E3 A3 C4', 'F2 C3 A3 C4', 'E2 B2 G3 B3', 'D2 A2 F3 A3', 'G2 E3 G3 B3', 'F2 D3 A3 D4', 'E2 B2 E3 A3', 'A2 E3 A3 C4', 'G2 E3 A3 C4', 'F2 C3 A3 C4', 'E2 B2 G#3 D4', 'A2 E3 A3 C4', 'E2 B2 G3 B3', 'D2 A2 F3 B3', 'A2 E3 A3 E4'].map(ps);
const ASA = ['C3 G3 C4 E4', 'B2 G3 B3 D4', 'F2 C3 A3 C4', 'C3 G3 C4 E4', 'F2 C3 A3 C4', 'E2 C3 G3 C4', 'D2 A2 F3 C4', 'G2 D3 G3 C4', 'C3 G3 C4 E4', 'B2 G3 B3 D4', 'A2 E3 G3 C4', 'E2 B2 G3 B3', 'F2 C3 A3 C4', 'G2 E3 G3 C4', 'D2 A2 F3 B3', 'C3 G3 C4 E4'].map(ps);

const piano = (x, t, m, d, v, o = {}) => { const k = Math.min(1, Math.max(0, (v - 0.35) / 0.5)), a = note('piano1', m, d, { release: 0.5, soft: o.soft || 0 }), b = k > 0.02 ? note('piano2', m, d, { release: 0.5, soft: o.soft || 0 }) : null, p = o.pan ?? (m - 62) / 90; x.add(a, t, { vol: v * (1 - k * 0.6) * (o.vol || 1), pan: p, send: o.send ?? 0.3 }); if (b) x.add(b, t, { vol: v * k * 0.8 * (o.vol || 1), pan: p, send: o.send ?? 0.3 }); };
const pluck = (x, name, t, m, v, o = {}) => x.add(note(name, m, o.len || 4, { release: 1, soft: o.soft || 0 }), t, { vol: v, pan: o.pan ?? 0, send: o.send ?? 0.4 });
// 弦：ゆっくり ふくらんで きえる
const bow = (x, name, t, m, d, v, o = {}) => x.add(note(name, m, d, { attack: o.attack ?? Math.min(1.2, d * 0.35), release: o.release ?? 0.9, soft: o.soft || 0 }), t, { vol: v, pan: o.pan ?? 0, send: o.send ?? 0.5 });
// オルゴール：鉄琴を 小さく こもらせて、歯の 当たる 音を すこし
const box = (x, t, m, v, o = {}) => { x.add(note('glock', m, 2.6, { release: 1.2, soft: o.soft || 5200 }), t, { vol: v, pan: o.pan ?? 0.12, send: o.send ?? 0.5 }); x.add(note('marimba', Math.min(96, m), 0.05, { release: 0.05 }), t, { vol: v * 0.1, pan: o.pan ?? 0.12, send: 0.2 }); };
// ゆれる わおん：ハープの さざなみ
const ripple = (x, c, chord, bar, v, order = [0, 1, 2, 3, 2, 1], o = {}) => order.forEach((k, i) => pluck(x, 'harp', c.at(bar * 3 + i * 3 / order.length) + human(), chord[k] + (o.up || 0), v * (i ? rnd(0.72, 0.9) : 1), { pan: -0.3 + k * 0.1, send: o.send ?? 0.4, soft: o.soft || 0 }));

const SONGS = {
  // 題の 画面：オルゴールが ひとりで 鳴って いる。1回目は オルゴールと ひくい ハープ、2回目に 弦が うっすら
  daimei() {
    reseed(11); const c = clock({ tempo: 66, bars: 33, slow: [8, 16, 24, 32] }), x = new Mix(c.end + 7);
    x.add(norm(filt(load(path.join(SRC, 'pd/raw/Winding_a_music_box.ogg'), { to: 2.4 }), 'hp', 300), 0.12), 0, { vol: 0.5, pan: 0.15, send: 0.35 });
    for (const rep of [0, 1]) { const o = rep * 48 + 1; for (const [b, d, m] of M) { box(x, c.at(b + o) + human(0.008) + 1.2, m + 12, 0.5 + (b % 3 ? 0 : 0.08) + rnd(-0.05, 0.05)); if (rep && b % 6 === 0) box(x, c.at(b + o) + 1.2, m, 0.24); }
      YORU.forEach((ch, i) => { pluck(x, 'harp', c.at(i * 3 + o) + 1.2 + human(), ch[0], 0.62, { pan: -0.25 }); pluck(x, 'harp', c.at(i * 3 + 1 + o) + 1.2 + human(), ch[2], 0.3, { pan: -0.1 }); pluck(x, 'harp', c.at(i * 3 + 2 + o) + 1.2 + human(), ch[3], 0.28, { pan: -0.05 }); if (rep && i % 2 === 0) { const d = c.at((i + 2) * 3 + o) - c.at(i * 3 + o); bow(x, 'viola', c.at(i * 3 + o) + 1.2, ch[2], d, 0.17, { pan: 0.35, soft: 2200 }); bow(x, 'cello', c.at(i * 3 + o) + 1.2, ch[0], d, 0.2, { pan: -0.35, soft: 1600 }); } }); }
    return [x.out(hall), 0.055];
  },
  // 放課後：夕日の 教室。ピアノが メロディ、後半に フルート
  houkago() {
    reseed(12); const c = clock({ tempo: 84, bars: 17, slow: [8, 16], sway: 0.03 }), x = new Mix(c.end + 5);
    for (const [b, d, m] of M) { piano(x, c.at(b) + human(), m, c.at(b + d) - c.at(b), 0.72 + (b % 3 ? 0 : 0.07) + rnd(-0.05, 0.05), { send: 0.28 }); if (b >= 24) bow(x, 'flute', c.at(b), m, (c.at(b + d) - c.at(b)) * 0.96, 0.24, { attack: 0.07, release: 0.18, pan: 0.3, send: 0.4 }); }
    ASA.forEach((ch, i) => { const t = c.at(i * 3), d = c.at(i * 3 + 3) - t; piano(x, t + human(), ch[0], d, 0.5); [1, 2].forEach(k => { piano(x, c.at(i * 3 + k) + human(), ch[2], d * 0.4, 0.3); piano(x, c.at(i * 3 + k) + human(), ch[3], d * 0.4, 0.3); }); if (i >= 4) ripple(x, c, ch, i, 0.2, undefined, { up: 12 }); if (i >= 2) { bow(x, 'cello', t, ch[0], d, 0.2, { pan: -0.4 }); bow(x, 'viola', t, ch[2], d, 0.14, { pan: 0.2 }); if (i >= 8) bow(x, 'violin', t, ch[3] + 12, d, 0.13, { pan: 0.45 }); } });
    return [x.out(warm), 0.07];
  },
  // 3階：音楽室の 階。ひくい ピアノが ぽつん。遠くで オルゴールが メロディの はじめだけ
  yoru3() {
    reseed(13); const x = new Mix(92), lone = [[2, 'A2', 0.5], [2.5, 'E4', 0.34], [8, 'F2', 0.46], [9.2, 'C5', 0.3], [10.4, 'B4', 0.26], [17, 'D2', 0.46], [17.8, 'A4', 0.3], [24, 'E2', 0.5], [25.4, 'G#4', 0.26], [26.6, 'B4', 0.24], [50, 'A2', 0.48], [51.2, 'E5', 0.3], [52.4, 'A5', 0.26], [58, 'G2', 0.44], [59.4, 'C5', 0.28], [66, 'F2', 0.46], [67, 'A4', 0.28], [68.2, 'E5', 0.24], [75, 'E2', 0.46], [76.4, 'D5', 0.24]];
    for (const [t, n, v] of lone) piano(x, t, P(n), 6, v, { send: 0.7, soft: 1900 }); for (const [t, n, d] of [[1, 'A1', 9], [9, 'F1', 9], [18, 'D2', 8], [26, 'E1', 9], [48, 'A1', 9], [57, 'G1', 8], [65, 'F1', 9], [74, 'E1', 10]]) bow(x, 'bass', t, P(n), d, 0.3, { attack: 3, release: 3, soft: 500, send: 0.6 });
    [0, 2, 3, 4, 5, 6, 8, 9].reduce((t, d, i) => { const [b, , m] = M[i]; box(x, 34 + b * 0.86 + human(0.02), m + 12, 0.24, { pan: 0.55, soft: 2600, send: 1.1 }); return t; }, 0);
    for (const [t, n] of [[36, 'A4'], [44, 'E4'], [80, 'B4']]) bow(x, 'violinTrem', t, P(n), 6, 0.07, { attack: 2.4, release: 2.6, pan: -0.5, soft: 3000, send: 0.9 });
    return [x.out(far), 0.034];
  },
  // 2階：図書室と 美術室。ハープの ゆっくりした ワルツ、絵の 人が おどって いた ころの
  yoru2() {
    reseed(14); const c = clock({ tempo: 58, bars: 28, slow: [8, 16, 24], start: 1 }), x = new Mix(c.end + 7), A = [0, 2, 4, 6, 8, 10, 12, 14]; for (let i = 0; i < 24; i++) { const ch = YORU[i % 16], t = c.at(i * 3); if (i % 8 > 5) continue; pluck(x, 'harp', t + human(0.02), ch[0], 0.5, { pan: -0.3, soft: 2400, send: 0.7 }); pluck(x, 'celloPizz', c.at(i * 3 + 1) + human(0.02), ch[2], 0.17, { len: 1, pan: 0.3, send: 0.7 }); if (i % 2 === 0) pluck(x, 'celloPizz', c.at(i * 3 + 2) + human(0.02), ch[3], 0.14, { len: 1, pan: 0.36, send: 0.7 }); }
    for (const [b, d, m] of M) if (b < 18 || b >= 24 && b < 39) bow(x, 'viola', c.at(b + 12), m - 12, c.at(b + d + 12) - c.at(b + 12), 0.16, { attack: 0.25, release: 0.7, pan: 0.1, soft: 1800, send: 0.9 }); for (const i of [3, 7, 11, 15, 19, 23]) bow(x, 'bass', c.at(i * 3), YORU[i % 16][0], 5, 0.2, { attack: 2, release: 2.4, soft: 420, send: 0.5 });
    return [x.out(far), 0.034];
  },
  // 1階：足音の する 階。ほとんど ひくい 音だけ
  yoru1() {
    reseed(15); const x = new Mix(88); for (const [t, n, d] of [[1, 'E1', 10], [12, 'F1', 9], [22, 'E1', 11], [40, 'D1', 10], [51, 'E1', 9], [61, 'F1', 9], [71, 'E1', 11]]) { bow(x, 'bass', t, P(n) + 12, d, 0.32, { attack: 3.4, release: 3, soft: 420, send: 0.6 }); bow(x, 'celloTrem', t + 3, P(n) + 31, d - 4, 0.055, { attack: 2.6, release: 2.4, soft: 1500, pan: 0.4, send: 0.9 }); }
    for (const [t, n, v] of [[6, 'B3', 0.28], [7.4, 'C4', 0.26], [17, 'E4', 0.26], [18.4, 'D#4', 0.24], [30, 'B2', 0.34], [33, 'E5', 0.2], [45, 'A3', 0.28], [46.4, 'B3', 0.26], [56, 'F4', 0.24], [57.4, 'E4', 0.24], [66, 'B2', 0.34], [78, 'E5', 0.2], [79.6, 'B4', 0.18]]) piano(x, t, P(n), 6, v, { send: 0.9, soft: 1700 }); for (const t of [10, 28, 29.2, 49, 69, 70.2]) x.add(filt(norm(load(path.join(SRC, 'vsco/Percussion/Timpani/Timpani1_Hit_v1_rr1_Sum.wav'), { trim: true }), 0.5), 'lp', 300), t, { vol: 0.3, send: 0.7 });
    return [x.out(far), 0.034];
  },
  // ないはずの 4階：左右が 逆の 階なので、オルゴールの メロディを さかさまに 鳴らす
  yoru4() {
    reseed(16); const c = clock({ tempo: 60, bars: 17, slow: [8, 16], start: 2 }), x = new Mix(c.end + 5); for (const [b, , m] of M) box(x, c.at(b) + human(0.01), m + 12, 0.46, { soft: 3800, send: 0.5 }); YORU.forEach((ch, i) => { pluck(x, 'harp', c.at(i * 3), ch[0], 0.4, { soft: 2200 }); pluck(x, 'harp', c.at(i * 3 + 1), ch[2], 0.24, { soft: 2200 }); }); const back = rev(x.out(null)), y = new Mix(c.end + 8); y.add(back, 0, { send: 0.55 });
    for (let i = 0; i < 8; i++) bow(y, 'viola', i * 6.2 + 1, ps('A3 G3 F3 E3 A3 G3 F3 E3')[i], 5.6, 0.1, { attack: 2, release: 2, soft: 1500, pan: -0.3, send: 0.8 }); return [y.out(hall), 0.036];
  },
  // おいかけられる：弦が きざむ。くりかえして つなぐ（8小節・4拍子）
  oware() { return chase(false); },
  // びっくり なしの ときの おいかけっこ：つまびきと 木の 音。しのび足
  oware2() { return chase(true); },
  // おばけの 集まり：弦が あたたかく、メロディは ハープと オルゴール
  atsumari() {
    reseed(19); const c = clock({ tempo: 72, bars: 17, slow: [8, 16], start: 1 }), x = new Mix(c.end + 6); for (const [b, d, m] of M) { const l = c.at(b + d) - c.at(b); box(x, c.at(b) + human(0.008), m + 12, 0.34, { send: 0.45 }); piano(x, c.at(b) + human(), m, l, 0.5, { send: 0.4 }); if (b >= 24) bow(x, 'violin', c.at(b), m, l * 1.05, 0.2, { attack: 0.16, release: 0.35, pan: 0.35 }); }
    ASA.forEach((ch, i) => { const t = c.at(i * 3), d = c.at(i * 3 + 3) - t; ripple(x, c, ch, i, 0.34); bow(x, 'cello', t, ch[0], d, 0.28, { attack: 0.5, pan: -0.35 }); bow(x, 'viola', t, ch[2], d, 0.18, { attack: 0.5, pan: 0.1 }); bow(x, 'viola', t, ch[3], d, 0.16, { attack: 0.5, pan: 0.3 }); }); return [x.out(hall), 0.06];
  },
  // 朝：同じ メロディが、明るい 和音で。1回目は ピアノだけで 静かに、2回目は みんなで
  asa() {
    reseed(20); const c = clock({ tempo: 80, bars: 34, slow: [8, 16, 24, 32, 33], start: 1, sway: 0.03 }), x = new Mix(c.end + 7);
    for (const rep of [0, 1]) { const o = rep * 48; for (const [b, d, m] of M) { const t = c.at(b + o), l = c.at(b + d + o) - t; piano(x, t + human(), m, l, (rep ? 0.78 : 0.6) + rnd(-0.05, 0.05), { send: 0.3 }); if (rep) { bow(x, 'violin', t, m, l * 1.04, 0.24, { attack: 0.12, release: 0.3, pan: 0.38 }); if (b >= 24) { bow(x, 'flute', t, m + 12 > 96 ? m : m + 12, l * 0.97, 0.16, { attack: 0.07, release: 0.2, pan: -0.25 }); } if (b % 3 === 0) box(x, t, m + 12, 0.16, { send: 0.5 }); } }
      ASA.forEach((ch, i) => { const t = c.at(i * 3 + o), d = c.at(i * 3 + 3 + o) - t; piano(x, t + human(), ch[0], d, 0.48); if (!rep) [1, 2].forEach(k => { piano(x, c.at(i * 3 + k + o) + human(), ch[2], d * 0.45, 0.28); piano(x, c.at(i * 3 + k + o) + human(), ch[3], d * 0.45, 0.28); }); if (rep || i >= 8) { ripple(x, c, ch, i + rep * 16, rep ? 0.34 : 0.2, undefined, { up: rep ? 0 : 12 }); bow(x, 'cello', t, ch[0], d, rep ? 0.32 : 0.18, { attack: 0.4, pan: -0.4 }); bow(x, 'viola', t, ch[2], d, rep ? 0.2 : 0.12, { attack: 0.4, pan: 0.05 }); if (rep) bow(x, 'viola', t, ch[3], d, 0.18, { attack: 0.4, pan: 0.2 }); } }); }
    const e = c.at(96); ps('C3 G3 C4 E4 G4 C5 E5 G5 C6').forEach((m, i) => pluck(x, 'harp', e + i * 0.13, m, 0.4, { pan: -0.3 + i * 0.06 })); piano(x, e, P('C3'), 5, 0.5); bow(x, 'cello', e, P('C3'), 4, 0.24, { attack: 0.5, release: 2 }); bow(x, 'violin', e, P('E5'), 4, 0.15, { attack: 0.5, release: 2, pan: 0.35 }); return [x.out(hall), 0.07];
  }
};
function chase(soft) {
  reseed(17); const bpm = soft ? 108 : 138, b = 60 / bpm, len = 32 * b, x = new Mix(len * 2 + 4), bass = ps('A2 A2 F2 F2 D2 D2 E2 E2'), up = ['E4 A4 C5', 'E4 A4 C5', 'F4 A4 C5', 'F4 A4 D5', 'F4 A4 D5', 'D4 F4 A4', 'E4 G#4 B4', 'E4 G#4 D5'].map(ps), riff = [0, 0, 12, 0, 1, 0, 12, 7];
  const drum = norm(filt(load(path.join(SRC, 'vsco/Percussion/Timpani/Timpani1_Hit_v1_rr1_Sum.wav'), { trim: true }), 'lp', 900), 0.8);
  for (const rep of [0, 1]) for (let i = 0; i < 8; i++) { const t0 = rep * len + i * 4 * b; for (let k = 0; k < 8; k++) { const t = t0 + k * b / 2 + human(0.006), m = bass[i] + riff[k]; if (soft) { if (k % 2 === 0 || k === 5) pluck(x, 'celloPizz', t, m, k ? 0.4 : 0.56, { len: 0.7, pan: -0.15, send: 0.25 }); } else { x.add(note('celloSpic', m, 0.5, { release: 0.15 }), t, { vol: k % 4 ? 0.44 : 0.66, pan: -0.25, send: 0.2 }); if (k % 2 === 0) x.add(note('celloSpic', m - 12 < 36 ? m : m - 12, 0.5, { release: 0.15 }), t, { vol: 0.34, pan: 0.2, send: 0.2 }); } }
    if (soft) { up[i].forEach((m, n) => { pluck(x, 'marimba', t0 + (1 + n * 0.5) * b + human(0.006), m, 0.2, { len: 0.6, pan: 0.3, send: 0.3 }); }); if (i % 2) pluck(x, 'celloPizz', t0 + 3 * b, up[i][2] - 12, 0.26, { len: 0.7, pan: 0.3 }); } else { x.add(drum, t0, { vol: 0.5, send: 0.3 }); x.add(drum, t0 + 2.5 * b, { vol: 0.3, send: 0.3 }); up[i].forEach((m, n) => bow(x, 'violinTrem', t0, m, 4 * b, 0.085 + 0.01 * i, { attack: 0.15, release: 0.15, pan: 0.4 - n * 0.2, send: 0.3 })); if (i % 2) piano(x, t0, bass[i] - 12, 4, 0.55, { send: 0.3 }); } }
  return [cut(x.out(warm), len, len * 2), soft ? 0.05 : 0.07]; // 2まわり目だけ 切り出すと、ひびきの つなぎ目が 合う
}
if (require.main === module) { const only = process.argv.slice(2); for (const [n, f] of Object.entries(SONGS)) { if (only.length && !only.includes(n)) continue; const t = Date.now(), [s, rms] = f(); console.log(n, JSON.stringify(save(path.join(OUT, n + '.mp3'), s, { rms, top: 0.8, q: 6.5 })), Date.now() - t + 'ms'); } }
module.exports = { SONGS, P, note };
