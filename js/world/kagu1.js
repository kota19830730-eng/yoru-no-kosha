// 1階の 家具と 小物（ほけん室・職員室・げんかん）。きまりは kagu.js の はじめに 書いた とおり。
import { MEN } from './sozai.js';

const WOOD = 0xa9784a, DARK = 0x7c5533, DEEP = 0x4a3120, IRON = 0x8b939c, BLACK = 0x26282c, PAPER = 0xd8cfb4, INK = 0x2a2622;
const { PI, sin, cos, min, max, abs, sign } = Math, dice = n => { let q = (n * 7919 + 17) % 2147483647; return () => (q = q * 16807 % 2147483647) / 2147483647; };

// びんに まいた ラベル（まえ＝-x がわ）：線の もようで 字の ように 見せる
function label({ w }, x, y, z, R, h, ink) {
  const A = 1.15, f = (u, v, q = 0) => { const a = PI + (u - 0.5) * 2 * A; return [x + cos(a) * (R + q), y + v * h, z + sin(a) * (R + q)]; }; w.grid(7, 1, (u, v) => f(u, v), 0xe4dcc4, MEN.flat, 0, true);
  for (const [p, q, a, b, c] of [[0.72, 0.9, 0.12, 0.88, ink], [0.46, 0.54, 0.2, 0.8, 0x3a352c], [0.3, 0.36, 0.2, 0.66, 0x3a352c], [0.14, 0.2, 0.2, 0.74, 0x3a352c]]) w.grid(5, 1, (u, v) => f(a + u * (b - a), p + v * (q - p), 0.0006), c, MEN.flat, 0, true);
}
// 薬の たなの 中身 1つ。kind：0 茶色の びん 1 青い びん 2 白い 薬びん 3 だっし綿の つぼ 4 まいた ほうたい 5 箱
function drug(o, X, y, z, kind, k) {
  const { w, t } = o, a = 0.026 + k * 0.014, q = 0.10 + k * 0.07, C3 = [0x2f5a8a, 0xa8352c, 0x3c6b45][k * 3 | 0];
  if (kind < 2) {
    t.lathe([X, y, z], [[0, 0], [a * 0.93, 0], [a, 0.006], [a, q * 0.62], [a * 0.86, q * 0.73], [a * 0.42, q * 0.8], [a * 0.42, q * 0.9]], kind ? 0x1d3a66 : 0x5a2c0c, 16); t.lathe([X, y + q * 0.88, z], [[a * 0.52, 0], [a * 0.54, 0.004], [a * 0.54, q * 0.13], [a * 0.46, q * 0.15], [0, q * 0.15]], kind || k > 0.5 ? 0x17181b : 0xded8c6, 14); label(o, X, y + q * 0.14, z, a * 1.012, q * 0.4, kind ? 0xa8352c : 0x2f5a3c);
  } else if (kind === 2) {
    t.lathe([X, y, z], [[0, 0], [a, 0], [a, q * 0.66], [a * 0.9, q * 0.72]], 0xd9d6c8, 14); t.lathe([X, y + q * 0.72, z], [[a * 0.94, 0], [a * 0.96, q * 0.2], [a * 0.8, q * 0.22], [0, q * 0.22]], C3, 14); label(o, X, y + q * 0.1, z, a * 1.012, q * 0.46, C3);
  } else if (kind === 3) {
    const u = 0.03 + k * 0.02; t.lathe([X, y, z], [[0, 0.001], [u, 0.001], [u, 0.035], [u * 1.03, 0.038], [u, 0.041], [u, 0.07]], 0xa9b6bd, 18); t.lathe([X, y + 0.07, z], [[u * 1.06, 0], [u * 1.08, 0.014], [u * 0.3, 0.019], [0, 0.019]], IRON, 18); t.ball([X, y + 0.097, z], [0.009, 0.009, 0.009], IRON, 8); for (let i = 0; i < 4; i++) w.ball([X - u * 0.3 + i * 0.006, y + 0.083 + i % 2 * 0.006, z - u * 0.7 + i * u * 0.45], [0.011, 0.007, 0.012], 0xe6e3da, 7, MEN.flat); label(o, X, y + 0.012, z, u * 1.02, 0.045, C3);
  } else if (kind === 4) for (const [p, v] of [[-0.022, 0], [0.022, 0], [0, 0.036]]) { w.pipe([X - 0.03, y + 0.02 + v, z + p], [X + 0.03, y + 0.02 + v, z + p], 0.0195, 0xd9d4c3, 14); [0.0195, 0.015, 0.0135, 0.0095, 0.008, 0.004].forEach((r, i) => w.disc([X - 0.0301 - i * 0.0002, y + 0.02 + v, z + p], '-x', r, i % 2 ? 0x9a9482 : 0xd3cdba)); }
  else {
    const d = (0.075 + k * 0.05) / 2, h = 0.045 + k * 0.05, mark = (u0, u1, v0, v1, c, e) => w.box([X - 0.0505 - e, y + h * v0, z + d * u0, X - 0.049, y + h * v1, z + d * u1], c, 0, MEN.flat); w.box([X - 0.05, y, z - d, X + 0.05, y + h, z + d], [0xd5d0c0, 0x8fa79a, 0xb7a06a][k * 3 | 0], 0.003, MEN.flat); mark(-0.94, 0.94, 0.62, 0.9, C3, 0.0005); mark(-0.72, 0.2, 0.2, 0.28, 0x4a463c, 0.0005); mark(-0.72, 0.6, 0.38, 0.46, 0x4a463c, 0.0005); mark(-0.72, 0.1, 0.72, 0.8, 0xe9e4d4, 0.001);
  }
}

export const KAGU1 = {
  // ほけん室：薬の たな。上は ガラス戸、中に 薬びん。下は 鉄の 戸
  medicine(o, { x, e, z0, z1 }) {
    const { w, t, g } = o, W = 0xa9b0a8, y1 = 1.9, H = 0.98, r = dice(41), M = (z0 + z1) / 2, I = MEN.metal; w.box([x + 0.02, 0, z0 + 0.02, e, 0.06, z1 - 0.02], BLACK);
    for (const [a, b] of [[z0, z0 + 0.025], [z1 - 0.025, z1]]) w.box([x, 0.06, a, e, y1, b], W, 0.004, I); w.box([e - 0.02, 0.06, z0, e, y1, z1], 0x8e958d, 0, I); w.box([x - 0.01, y1 - 0.03, z0 - 0.01, e, y1, z1 + 0.01], W, 0.006, I); w.box([x, H - 0.04, z0, e, H, z1], W, 0.003, I);
    const S = [H, 1.28, 1.57]; for (const y of S.slice(1)) { g.box([x + 0.04, y - 0.008, z0 + 0.03, e - 0.02, y, z1 - 0.03]); w.box([x + 0.04, y - 0.01, z0 + 0.03, x + 0.046, y + 0.002, z1 - 0.03], IRON, 0, I); }
    S.forEach((y, n) => { for (const X of [x + 0.11, x + 0.27]) for (let z = z0 + 0.1; z < z1 - 0.09;) { if (X < x + 0.2 && r() < 0.14) { z += 0.09; continue; } const k = [[5, 4, 3, 5, 2, 0], [2, 0, 5, 3, 2, 4, 1], [0, 0, 1, 0, 2, 5]][n], kind = k[r() * k.length | 0]; drug(o, X + (r() - 0.5) * 0.03, y + 0.001, z, kind, r()); z += (kind === 5 ? 0.15 : kind > 2 ? 0.13 : 0.095) + r() * 0.025; } });
    const door = (a, b, lo, hi, X, glass) => { // 引き戸
      const f = 0.032, h = a < M - 0.1 ? a + 0.046 : b - 0.058; for (const [p, q, u, v] of [[a, a + f, lo, hi], [b - f, b, lo, hi], [a + f, b - f, lo, lo + f], [a + f, b - f, hi - f, hi]]) w.box([X - 0.016, u, p, X, v, q], W, 0.003, I);
      if (glass) g.box([X - 0.010, lo + f, a + f, X - 0.007, hi - f, b - f]); else { w.box([X - 0.010, lo + f, a + f, X, hi - f, b - f], 0x9da49c, 0.002, I); for (let i = 0; i < 4; i++) w.box([X - 0.0115, hi - f - 0.05 - i * 0.022, a + 0.2, X - 0.009, hi - f - 0.042 - i * 0.022, b - 0.2], 0x22262a); }
      w.box([X - 0.019, (lo + hi) / 2 - 0.05, h, X - 0.015, (lo + hi) / 2 + 0.05, h + 0.012], 0x3b4046, 0.001);
    };
    door(z0 + 0.025, M + 0.02, H + 0.005, y1 - 0.035, x + 0.016, true); door(M - 0.02, z1 - 0.025, H + 0.005, y1 - 0.035, x, true); door(z0 + 0.025, M, 0.07, H - 0.045, x + 0.002, false); door(M, z1 - 0.025, 0.07, H - 0.045, x + 0.002, false);
    for (let i = 0; i < 4; i++) w.box([x + 0.06 + i * 0.002, y1 + i * 0.022, z0 + 0.2, x + 0.34, y1 + 0.02 + i * 0.022, z0 + 0.62], [0xd6d2c4, 0xa9bcc0, 0xd6d2c4, 0xc9a9a4][i], 0.008, MEN.cloth); t.lathe([x + 0.22, y1, z1 - 0.38], [[0, 0.004], [0.11, 0.004], [0.165, 0.085], [0.178, 0.088], [0.178, 0.094], [0.16, 0.092], [0.108, 0.012]], 0xc9cdc8, 26); // タオルと せんめん器
  },
  // ベッドの ふとん（わくは 本物の 鉄の ベッド）。まくらは 北がわ
  futon({ c }, { x, z, seed, y = 0.42 }) {
    const a = seed * 2.7, soft = (u, k) => 1 - Math.pow(abs(u * 2 - 1), k), top = y + 0.15;
    c.grid(20, 26, (u, v) => { const e = soft(u, 7) * soft(v, 11); return [x + 0.03 + u * 0.94, top - (1 - Math.pow(e, 0.35)) * 0.05 + 0.004 * sin(u * 9 + a) * e, z + 0.05 + v * 1.9]; }, 0xc2c4ba, MEN.cloth, 0, true); // しきぶとんと シーツ
    for (const q of [0, 0.94]) c.grid(20, 4, (u, v) => [x + 0.03 + q + (q ? 1 : -1) * sin(v * PI) * 0.012, y + v * 0.10, z + 0.05 + u * 1.9], 0xaeb0a6, MEN.cloth, 0, true); for (const q of [0.05, 1.95]) c.grid(12, 4, (u, v) => [x + 0.03 + u * 0.94, y + v * 0.10, z + q], 0xaeb0a6, MEN.cloth, 0, true);
    c.grid(44, 34, (u, v) => { // かけぶとん：よこに たれて、しわが よる
      const s = (u - 0.5) * 2, W = 0.505, drop = max(0, abs(s) * 0.66 - W + 0.02), fold = 0.007 * sin(v * 17 + s * 3 + a) + 0.005 * sin(s * 11 + v * 7 + a * 2) + 0.005 * sin((s + v) * 19 + a); return [x + 0.5 + sign(s) * (min(W, abs(s) * 0.66) + drop * (0.16 + 0.10 * sin(v * 24 + a))), top + 0.028 + fold * (drop > 0 ? 0.3 : 1) - drop * 0.95 - (abs(s) * 0.66 > W - 0.06 ? 0.012 : 0) - (v > 0.94 ? (v - 0.94) * 0.5 : 0), z + 0.70 + v * 1.26];
    }, (u, v) => v < 0.1 ? 0xd2d2c6 : (u * 44 | 0) % 11 === 5 ? 0x8fa3a6 : 0x6f8890, MEN.cloth, 0, true);
    const P = [x + 0.5, top + 0.042, z + 0.33]; for (const s of [1, -1]) c.grid(22, 16, (u, v) => { const p = u * 2 - 1, q = v * 2 - 1, e = Math.pow(max(0, (1 - p ** 4) * (1 - q ** 4)), 0.55), k = 1 - 0.10 * (p * p * q * q); return [P[0] + p * 0.29 * k * (1 - 0.05 * (1 - p * p) * q * q), P[1] + s * 0.055 * e * (s > 0 ? 1 - 0.34 * Math.exp(-(p * p * 7 + q * q * 9)) : 0.5) + (s > 0 ? 0.004 * sin(p * 9 + q * 5 + a) * e : 0), P[2] + q * 0.175 * k]; }, 0xcfd0c6, MEN.cloth, 0, true); // まくら（頭の あとが へこんで いる）
  },
  // しきりの カーテン（z の 向き）と つりさげる レール
  screen({ c, w }, { x, z0, z1, y0 = 0.3, y1 = 2.08, rail }) {
    const n = Math.round((z1 - z0) / 0.1), p = u => u * n * 2 * PI + sin(u * 11) * 0.8; c.grid(n * 8, 9, (u, v) => [x + sin(p(u)) * 0.034 * (0.6 + 0.4 * (1 - v)) + sin(v * 3 + u * 9) * 0.004, y0 + v * (y1 - y0) + 0.006 * sin(p(u)), z0 + (z1 - z0) * u], 0xb4bfba, MEN.cloth, 0, true);
    for (const [a, b] of rail) { w.pipe(a, b, 0.011, IRON, 10); w.pipe(a, [a[0], 3, a[2]], 0.007, IRON, 8); } for (let i = 0; i <= n; i++) w.pipe([x - 0.014, y1 + 0.012, z0 + (z1 - z0) * i / n], [x + 0.014, y1 + 0.04, z0 + (z1 - z0) * i / n], 0.0025, IRON, 5);
  },

  // 職員室：鉄の 引き出しの たな（1つだけ すこし あいて いる）
  steel({ w, t }, { b: [x0, , z0, x1, y1, z1], nz = 2, ny = 3 }) {
    const I = MEN.metal, W = (z1 - z0) / nz, V = (y1 - 0.06) / ny, N = 0xa9b0b4; w.box([x0 + 0.02, 0, z0 + 0.02, x1, 0.06, z1 - 0.02], BLACK); w.box([x0, 0.06, z0, x1, y1, z1], 0x7d8780, 0.006, I);
    for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) {
      const a = z0 + i * W, v = 0.06 + j * V, Q = x0 - 0.018 - (i === 1 && j === 1 ? 0.045 : 0), m = a + W / 2, y = v + V * 0.62; w.box([Q, v + 0.012, a + 0.012, x0 + 0.002, v + V - 0.012, a + W - 0.012], 0x8d968e, 0.005, I); for (const q of [v + 0.03, v + V - 0.034]) w.box([Q - 0.002, q, a + 0.03, Q + 0.001, q + 0.004, a + W - 0.03], 0x4f5852);
      w.box([Q - 0.005, y + 0.05, m - 0.055, Q, y + 0.1, m + 0.055], 0x6a5a34, 0.002, I); w.box([Q - 0.006, y + 0.056, m - 0.049, Q - 0.0045, y + 0.094, m + 0.049], PAPER, 0, MEN.flat); for (let k = 0; k < 2; k++) w.box([Q - 0.0066, y + 0.066 + k * 0.014, m - 0.036, Q - 0.006, y + 0.07 + k * 0.014, m + 0.004 + (i * 3 + j + k) % 3 * 0.014], INK, 0, MEN.flat);
      t.pipe([Q - 0.024, y, m - 0.05], [Q - 0.024, y, m + 0.05], 0.006, N, 8); for (const d of [-0.05, 0.05]) t.pipe([Q, y, m + d], [Q - 0.024, y, m + d], 0.005, N, 7);
    }
  },
  // 先生の つくえの 上：しょるい・本立て・湯のみ・えんぴつ立て
  clutter({ w, t, h }, { x, z, no: k, s }) {
    const r = dice(k * 13 + 5), y = 0.732;
    if (k % 2) { const B = x + 0.66; for (const q of [0, 0.37]) w.box([B + q, y, z + 0.2, B + q + 0.008, y + 0.17, z + 0.4], 0x59616a, 0.002); w.box([B, y, z + 0.2, B + 0.378, y + 0.006, z + 0.4], 0x59616a); let p = B + 0.014; for (;;) { const a = 0.018 + r() * 0.034; if (p + a > B + 0.368) break; h.put([p + a / 2, y + 0.007, z + (s > 0 ? 0.385 : 0.215)], [0, 0, s], [0, 1, 0], [-s, 0, 0], a - 0.001, 0.2 + r() * 0.1, 0.16, r() * 28 | 0); p += a; } } // 本立て
    const px = x + 0.2 + r() * 0.12, pz = z + 0.34, n = (2 + k % 4) * 5; let q = 0; for (let i = 0; i < n; i++) { const a = (r() - 0.5) * 0.02; w.box([px - 0.105 + a, y + q, pz - 0.15 + a * 1.5, px + 0.105 + a, y + q + 0.0016, pz + 0.15 + a * 1.5], i % 4 ? 0xd6cfba : 0xc4b995, 0, MEN.flat); q += 0.0022; } { const a = 0.15 * (r() - 0.5); h.put([px + 0.085, y + q + 0.012, pz - 0.12], [cos(a), 0, sin(a)], [-sin(a), 0, cos(a)], [0, 1, 0], 0.016 + r() * 0.012, 0.25, 0.18, r() * 28 | 0); } // しょるいの 山と ノート
    for (let i = 0; i < 6; i++) w.box([px + 0.16 + i * 0.001, y + i * 0.0012, pz - 0.1 + i * 0.003, px + 0.29, y + 0.001 + i * 0.0012, pz + 0.08], [0xd6cfba, 0xbfd0cc][i % 2], 0, MEN.flat);
    if (k % 3 !== 1) t.lathe([x + 0.56, y, z + 0.5], [[0, 0.004], [0.026, 0], [0.03, 0.006], [0.036, 0.05], [0.037, 0.082], [0.034, 0.083], [0.032, 0.066], [0, 0.066]], [0x3f5f6a, 0x8a5a3a, 0xb9b39c][k % 3], 18); // 湯のみ
    const X = x + 0.57, Z = z + 0.14; t.lathe([X, y, Z], [[0, 0.002], [0.034, 0], [0.036, 0.006], [0.036, 0.1], [0.032, 0.1], [0.031, 0.02]], [0x6a3b32, 0x2f4a3c, 0x3a3f58][k % 3], 16); for (let i = 0; i < 5; i++) { const a = i * 1.3 + k, e = [X + cos(a) * 0.024, y + 0.15 + (i % 3) * 0.018, Z + sin(a) * 0.024]; w.pipe([X - cos(a) * 0.012, y + 0.02, Z - sin(a) * 0.012], e, 0.0036, [0xb98b3c, 0xa8352c, 0x2f5a8a, INK, 0x3c6b45][i], 6); w.pipe(e, [e[0] + cos(a) * 0.002, e[1] + 0.008, e[2] + sin(a) * 0.002], 0.0022, INK, 5); }
  },
  // げんかん：くつ箱。うわばきが 入って いる。mine＝赤い くつの ある ほう（南から 4れつ目・上から 2だん目）
  cubby(o, { x, mine }) {
    const { w } = o, z0 = -4.5, z1 = -1.5, Y = 1.5, n = 11, m = 4, W = (z1 - z0) / n, V = (Y - 0.06) / m, mid = x + 0.2, r = dice(x * 3); w.box([x + 0.02, 0, z0 + 0.02, x + 0.38, 0.06, z1 - 0.02], DEEP); w.box([mid - 0.006, 0.06, z0, mid + 0.006, Y, z1], DARK); w.box([x - 0.025, Y, z0 - 0.025, x + 0.425, Y + 0.035, z1 + 0.025], WOOD, 0.008);
    for (let i = 0; i <= n; i++) w.box([x, 0.06, z0 + i * W - 0.009, x + 0.4, Y, z0 + i * W + 0.009], i % n ? WOOD : DARK, 0.002); for (let j = 0; j <= m; j++) w.box([x + 0.002, 0.06 + j * V - 0.009, z0, x + 0.398, 0.06 + j * V + 0.009, z1], WOOD, 0.002);
    for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
      const f = s > 0 ? x + 0.4 : x, zc = z0 + (i + 0.5) * W, y = 0.069 + j * V, yes = mine && s > 0 && i === n - 4 && j === m - 2, B = (a, b, v0, u0, v1, u1, c) => w.box([s > 0 ? f + a : f - b, v0, u0, s > 0 ? f + b : f - a, v1, u1], c, 0, MEN.flat);
      B(0.0005, 0.002, y - 0.0165, zc - 0.05, y + 0.0015, zc + 0.05, PAPER); if (yes) { let p = null; for (let k = 0; k < 15; k++) { const q = [f + 0.0024, y - 0.0125 + (k * 7 % 5) * 0.0026, zc - 0.036 + k * 0.0052]; if (p) w.pipe(p, q, 0.0011, 0x1a1614, 4); p = q; } } else for (let k = 0; k < 3; k++) { const u = zc - 0.036 + k * 0.022; B(0.002, 0.0026, y - 0.012 + k % 2 * 0.002, u, y - 0.0035, u + 0.0025, INK); B(0.002, 0.0026, y - 0.0085, u - 0.003, y - 0.0065, u + 0.01, INK); } // 名ふだ（赤い くつの 所は ぬりつぶされて いる）
      const q = r(); if (yes || q < 0.62 && !(mine && s > 0 && abs(i - n + 4) < 2 && j === m - 2)) { const c = [0xa8352c, 0x2f5a8a, 0x3c7a55, 0xb98b3c][r() * 4 | 0]; for (const d of [-1, 1]) shoe(o, [f - s * 0.075, y, zc + d * 0.048], s, yes, c, (r() - 0.5) * 0.16); }
    }
  },
  // かさ立てと かさ
  kasa({ w, t, c }, { b: [x0, , z0, x1, y1, z1], list }) {
    const S = 0x59616a, P = (a, b, r = 0.0085) => t.pipe(a, b, r, S, 9), A = [x0 + 0.01, x1 - 0.01], B = [z0 + 0.01, z1 - 0.01]; for (const x of A) for (const z of B) { P([x, 0, z], [x, y1, z], 0.011); t.ball([x, y1 + 0.006, z], [0.014, 0.014, 0.014], S, 8); }
    for (const y of [0.2, y1 - 0.01]) { for (const x of [A[0], (x0 + x1) / 2, A[1]]) P([x, y, B[0]], [x, y, B[1]], 0.006); for (let i = 0; i <= 4; i++) { const z = B[0] + (B[1] - B[0]) * i / 4; P([A[0], y, z], [A[1], y, z], 0.006); } } w.box([x0 + 0.005, 0.02, z0 + 0.005, x1 - 0.005, 0.035, z1 - 0.005], 0x4d555c, 0.004, MEN.metal); w.box([x0 - 0.002, 0.3, z0 + 0.25, x0 + 0.004, 0.38, z1 - 0.25], PAPER, 0.001, MEN.flat);
    list.forEach(([X, Z, hex], k) => { const x = X + 0.015, z = Z + 0.015, top = 0.80, a0 = k * 1.9;
      c.grid(40, 12, (u, v) => { const a = u * 2 * PI, R = 0.008 + 0.030 * Math.pow(v, 0.55) * (1 - max(0, v - 0.93) * 9), e = 1 + 0.30 * sin(a * 8 + v * 2.2 + a0) * min(1, v * 2); return [x + cos(a) * R * e, 0.10 + v * (top - 0.14) - (v > 0.93 ? 0 : 0.006 * sin(a * 8 + a0) * v), z + sin(a) * R * e]; }, hex, MEN.cloth, 0, true); c.grid(14, 1, (u, v) => [x + cos(u * 2 * PI) * 0.037, 0.48 + v * 0.018, z + sin(u * 2 * PI) * 0.037], hex, MEN.cloth, 0, true);
      t.pipe([x, 0.04, z], [x, 0.11, z], 0.0045, 0xa9b0b4, 7); t.pipe([x, top - 0.05, z], [x, top + 0.07, z], 0.0055, 0xa9b0b4, 8); let p = [x, top + 0.06, z]; for (let i = 1; i <= 9; i++) { const a = max(0, i - 2) / 7 * PI, q = [x - 0.026 + cos(a) * 0.026, top + 0.06 + min(i, 2) * 0.028 + sin(a) * 0.026, z]; t.pipe(p, q, 0.0095, 0x8a5f36, 9); p = q; } t.ball(p, [0.0098, 0.011, 0.0098], 0x8a5f36, 8); // まがった 柄
    });
  },
  // 石の 台（みかげ石）。高さ 0.72 は きんじろうが 立つので 変えない
  stone({ w }, { at: [x, z] }) {
    const G = 0x9a9d98, M = MEN.hall; for (const [y0, y1, k, r] of [[0, 0.07, 0.62, 0.012], [0.07, 0.14, 0.57, 0.012], [0.14, 0.19, 0.50, 0.014], [0.19, 0.57, 0.47, 0.006], [0.57, 0.62, 0.50, 0.014], [0.62, 0.72, 0.55, 0.016]]) w.box([x - k, y0, z - k, x + k, y1, z + k], G, r, M);
    for (const a of [-1, 1]) for (const b of [-1, 1]) w.box([x + a * 0.455 - 0.022, 0.19, z + b * 0.455 - 0.022, x + a * 0.455 + 0.022, 0.57, z + b * 0.455 + 0.022], 0x888c87, 0.006, M); for (let i = 0; i < 6; i++) { const a = i * 2.1; w.ball([x + cos(a) * 0.58, 0.14, z + sin(a * 1.7) * 0.58], [0.05, 0.008, 0.035], 0x45563a, 8, MEN.flat); } // こけ
  }
};
// うわばき（red＝赤い くつ）。つま先は おく、かかとが 手前。s＝手前の 向き
function shoe({ w, t }, [x, y, z], s, red, c, yaw) {
  const L = 0.155, cy = cos(yaw), sy = sin(yaw), at = (u, a, b) => { const l = -s * (u - 0.35) * L; return [x + l * cy - b * sy, y + a, z + l * sy + b * cy]; }, W = u => (0.023 + 0.010 * sin(min(1, u * 1.15) * PI * 0.72)) * Math.pow(max(0, 1 - max(0, (u - 0.7) / 0.3) ** 2.4), 0.5), H = u => u < 0.42 ? 0.046 - u * 0.012 : max(0.012, 0.041 - (u - 0.42) ** 1.25 * 0.052), body = red ? 0x9e2f26 : 0xd5d0c2;
  (red ? t : w).grid(red ? 14 : 9, red ? 11 : 7, (v, u) => { const a = v * PI, k = W(u) * (u < 0.02 ? 0.6 : 1); return at(u, 0.008 + sin(a) ** 0.7 * (H(u) - 0.008), cos(a) * k * (1 - 0.18 * sin(a))); }, (v, u) => !red && u > 0.74 ? c : body, MEN.flat, 0, 'out');
  w.grid(red ? 16 : 11, 1, (v, u) => { const a = v * 2 * PI, q = 0.5 + cos(a) * 0.5; return at(q * 1.01 - 0.005, u < 0.3 ? 0.0005 : 0.012, (W(min(0.985, q)) + 0.0025) * sign(sin(a)) * Math.pow(abs(sin(a)), 0.4)); }, red ? 0xd8d0ba : 0xb9ad8a, MEN.flat, 0, 'out');
  w.grid(9, 1, (v, u) => { const a = v * 2 * PI, q = 0.235 + cos(a) * 0.185 * u; return at(q, H(q) + 0.0012, sin(a) * 0.0165 * u); }, 0x1c1512, MEN.flat, 0, true);
  if (!red) w.grid(5, 1, (v, u) => { const a = PI * (0.12 + v * 0.76), q = 0.47 + u * 0.09; return at(q, 0.0095 + sin(a) ** 0.7 * (H(q) - 0.008), cos(a) * W(q) * (1 - 0.18 * sin(a)) * 1.02); }, 0xe6e2d6, MEN.flat, 0, true); // ゴムの バンド
}
