// 放課後の 子どもたちの 形。まえ＝+z、足もと＝y 0、うでは ななめ下に ひらいて 作り、動かすのは js/world/kid.js の ほね。
// 頭・かみ・ぼうしは 耳の まん中が 原点（体の 上の HEAD に のせる）。
const { join, cut, ell, cap, path, box, curve, noise, clamp, mix, step } = require('./lib.js'), { abs, sin, cos, max, min, hypot, atan2, PI, sqrt } = Math;
const A = 0.68, SA = sin(A), CA = cos(A), SH = [0.104, 0.988], EL = 0.18, WR = 0.345; // うで：かた・ひじまで・手くびまで
const crease = (x, y, z, s) => { const n = noise(x * 13 + s, y * 21 + s + x * 9, z * 13), m = noise(x * 27 + s + 5, y * 34, z * 27 + 3); return (1 - abs(2 * n - 1)) ** 3 * 0.7 + (1 - abs(2 * m - 1)) ** 3 * 0.3; };
const along = (m, y, z) => { const X = m - SH[0], Y = SH[1] - y; return [X * SA + Y * CA, X * CA - Y * SA, z]; }; // [かたからの 長さ, 外がわ, まえ]
const round = (x, y, z, R, flat) => (hypot(x, z / flat) - R(y)) * 0.8;

const hand = (x, y, z) => { // 手くびが 原点、指は 下、てのひら＝-z、おやゆび＝-x
  let d = join(box(x, y, z, 0, -0.03, 0, 0.0215, 0.024, 0.0085, 0.008), cap(x, y, z, [0, 0.02, 0], [0, -0.018, 0], 0.0155, 0.0165), 0.014);
  for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.0122, l = [0.92, 1.04, 1, 0.8][i], r = 0.0061; d = join(d, path(x, y, z, [[a, -0.048, 0.001, r * 1.12], [a * 1.12, -0.048 - 0.021 * l, -0.004, r], [a * 1.14, -0.048 - 0.036 * l, -0.013, r * 0.94], [a * 1.1, -0.048 - 0.044 * l, -0.023, r * 0.8]], 0.003), 0.0042); }
  return join(d, path(x, y, z, [[-0.013, -0.012, -0.002, 0.0092], [-0.026, -0.03, -0.008, 0.0078], [-0.029, -0.048, -0.013, 0.0062]], 0.005), 0.009);
};
const bareArm = (m, y, z) => { const [t, o, f] = along(m, y, z); let d = path(t, o, f, [[0, 0, 0, 0.036], [0.09, 0.001, 0, 0.0305], [EL, 0, 0.002, 0.0262], [0.225, 0, 0.001, 0.0268], [WR, 0, 0.006, 0.0175]], 0.02); return join(d, hand(-(f - 0.006), WR - t, o), 0.01); };
const foot = (m, y, z) => { // くつした・うわばき（ゴムの つま先・甲の バンド）
  const X = m - 0.056; let d = join(ell(X, y, z, 0, 0.045, -0.012, 0.0315, 0.04, 0.037), ell(X, y, z, 0.003, 0.028, 0.052, 0.0355, 0.027, 0.062), 0.03); d = join(d, box(X, y, z, 0.002, 0.012, 0.03, 0.036, 0.012, 0.086, 0.011), 0.008);
  d = join(d, max(ell(X, y, z, 0.003, 0.026, 0.055, 0.0395, 0.031, 0.066), abs(z - 0.028) - 0.013), 0.003); d = join(d, max(ell(X, y, z, 0, 0.05, -0.012, 0.0345, 0.045, 0.04), abs(y - 0.062) - 0.004), 0.003); return max(d, -y);
};
const legs = (m, y, z, sock) => { let d = path(m, y, z, [[0.054, 0.62, 0, 0.062], [0.055, 0.5, 0.003, 0.0525], [0.055, 0.36, 0.005, 0.0378], [0.056, 0.25, -0.004, 0.0362], [0.056, 0.13, -0.008, 0.0268], [0.056, 0.05, -0.008, 0.026]], 0.03); d = join(d, ell(m, y, z, 0.055, 0.352, 0.024, 0.024, 0.027, 0.02), 0.016);
  const w = cap(m, y, z, [0.056, sock, -0.007], [0.056, 0.05, -0.01], sock > 0.2 ? 0.043 : 0.0325, 0.0305) + 0.0016 * sin(y * 420) * step(0.12, 0.09, y); d = join(d, max(sock > 0.2 ? min(w, path(m, y, z, [[0.056, sock, -0.004, 0.0385], [0.056, 0.25, -0.004, 0.039], [0.056, 0.13, -0.008, 0.0305], [0.056, 0.05, -0.008, 0.029]], 0.03)) : w, y - sock), 0.002); return min(d, foot(m, y, z)); };

// 上の 服。hem＝すそ、long＝長そで、fat＝ゆったり
const RT = f => y => curve([[0.56, 0.139 + f], [0.64, 0.13 + f], [0.74, 0.121 + f * 0.8], [0.86, 0.126 + f * 0.6], [0.95, 0.122], [1.0, 0.1], [1.035, 0.066], [1.07, 0.045]], y);
const top = (x, y, z, { hem = 0.575, long = 0, fat = 0.004, s = 0 } = {}) => {
  const m = abs(x), [t, o, f] = along(m, y, z), R = RT(fat); let d = round(x, y, z + 0.004, R, 0.68);
  d = join(d, cap(m, y, z, [0.03, 1.0, -0.004], [SH[0], 0.983, -0.002], 0.036, 0.04), 0.035);
  const end = long ? WR - 0.012 : 0.115, sl = path(t, o, f, long ? [[0, 0, 0, 0.0455], [0.1, 0, -0.001, 0.044], [EL, 0, 0, 0.041], [0.27, 0, 0.004, 0.0365], [end, 0, 0.006, 0.03]] : [[0, 0, 0, 0.044], [0.07, 0, 0, 0.046], [end, -0.001, 0, 0.0495]], 0.02);
  let a = max(sl, t - end); if (long) a = join(a, max(path(t, o, f, [[0, 0, 0.004, 0.03], [end, 0, 0.006, 0.0268]], 0.01) - 0.0005, abs(t - end - 0.004) - 0.013), 0.005);
  d = join(d, a, 0.03); const c = crease(x, y, z, s), low = step(0.8, 0.6, y), pit = Math.exp(-(((m - 0.12) / 0.04) ** 2) - ((y - 0.88) / 0.07) ** 2);
  d -= c * (0.0045 * low + 0.0055 * pit + 0.0022 + (long ? 0.006 * step(0.05, 0.12, t) : 0.003 * step(0.03, 0.08, t))) - 0.002; d -= 0.004 * low * sin(atan2(x, z) * 7 + s + y * 9);
  return max(d, hem - y + 0.004 * sin(atan2(x, z) * 5 + s));
};
const neck = (x, y, z) => cap(x, y, z, [0, 0.99, -0.016], [0, 1.09, -0.03], 0.04, 0.033);
const collar = (x, y, z, r = 0.0085) => { const X = x, Y = y - 1.021 + z * 0.3, Z = z + 0.006, q = hypot(X, Z / 0.9) - 0.053; return hypot(q, Y * 0.8) - r; };
const K = {};
// ① Tシャツと 半ズボン
K.tee = (x, y, z) => { const m = abs(x); let d = legs(m, y, z, 0.115); d = join(d, bareArm(m, y, z), 0.004);
  let p = join(round(x, y, z + 0.004, y => curve([[0.5, 0.135], [0.6, 0.131], [0.68, 0.12]], y), 0.7), 1, 0.01); p = max(p, y - 0.68, 0.53 - y); const tube = path(m, y, z, [[0.06, 0.6, 0, 0.072], [0.064, 0.5, 0, 0.0715], [0.066, 0.4, 0.002, 0.0725]], 0.02) - 0.004 * crease(x, y, z, 7) - 0.0025 * sin(atan2(m - 0.064, z) * 4 + y * 14); p = join(p, max(tube, 0.4 - y), 0.03); p = max(p, -max(cap(m, y, z, [0.066, 0.36, 0.002], [0.066, 0.43, 0.002], 0.064), 0)); d = min(d, p);
  d = min(d, top(x, y, z, { s: 1 })); d = join(d, neck(x, y, z), 0.004); return join(d, collar(x, y, z), 0.004); };
// ② えりの ある シャツと プリーツスカート
const pleat = (x, z) => { const a = (atan2(x, z) / (2 * PI) * 22 + 22) % 1; return a < 0.82 ? a / 0.82 : (1 - a) / 0.18; };
K.skirt = (x, y, z) => { const m = abs(x); let d = legs(m, y, z, 0.27); d = join(d, bareArm(m, y, z), 0.004);
  const R = q => curve([[0.4, 0.213], [0.5, 0.176], [0.6, 0.141], [0.68, 0.122]], q), open = step(0.66, 0.42, y); let k = (hypot(x, (z + 0.003) / 0.76) - R(y) - (pleat(x, z) - 0.5) * 0.017 * open - 0.006 * open * sin(atan2(x, z) * 3 + 1)) * 0.72; k = max(k, 0.4 + 0.004 * sin(atan2(x, z) * 3) - y, y - 0.68); k = max(k, -(k + 0.012 + max(0, y - 0.46) * 3)); d = min(d, k);
  d = min(d, top(x, y, z, { hem: 0.625, fat: -0.002, s: 4 })); d = join(d, neck(x, y, z), 0.004);
  const q = hypot(x, (z + 0.006) / 0.9); return join(d, max(top(x, y, z, { hem: 0.625, fat: -0.002, s: 4 }) - 0.0062, q - 0.078 - 0.012 * step(0.0, 0.05, z) * step(0.0, 0.03, m), 0.038 - q, 0.93 - y, y - 1.046 + z * 0.12, z > 0.01 ? 0.004 + (z - 0.045) * 0.12 - m : -1), 0.0015); };
// ③ フードの ある 長そでと 長ズボン
K.hood = (x, y, z) => { const m = abs(x); let d = foot(m, y, z); d = join(d, bareArm(m, y, z), 0.004); d = min(d, cap(m, y, z, [0.056, 0.15, -0.008], [0.056, 0.05, -0.01], 0.032, 0.03));
  let p = max(round(x, y, z + 0.004, q => curve([[0.5, 0.135], [0.6, 0.13], [0.68, 0.12]], q), 0.7), y - 0.68, 0.53 - y); const bunch = step(0.24, 0.09, y), tube = path(m, y, z, [[0.06, 0.6, 0, 0.07], [0.062, 0.36, 0.004, 0.0545], [0.06, 0.2, -0.004, 0.0505], [0.058, 0.075, -0.006, 0.047]], 0.03) - 0.006 * crease(x, y, z, 11) - 0.0035 * bunch * sin(y * 150 + atan2(m - 0.058, z) * 1.5); p = join(p, max(tube, 0.068 - y), 0.03); d = min(d, p);
  d = min(d, top(x, y, z, { hem: 0.6, long: 1, fat: 0.012, s: 9 })); d = join(d, max(round(x, y, z + 0.004, () => 0.139, 0.69), abs(y - 0.6) - 0.016), 0.006); d = join(d, neck(x, y, z), 0.004); // すその ゴム
  const Y = y - 1.0 - max(0, z) * 0.1; let h = join(ell(x, y, z, 0, 0.985, -0.092, 0.092, 0.075, 0.042), hypot((hypot(x, (z + 0.014) / 1.0) - 0.069) * 0.8, y - 1.018 + z * 0.22) - 0.0215, 0.04); h = cut(h, ell(x, y, z, 0, 1.05, -0.055, 0.046, 0.06, 0.04), 0.02) - 0.003 * crease(x, y, z, 3); d = join(d, h, 0.01);
  d = join(d, max(abs(round(x, y, z + 0.004, RT(0.012), 0.68)) - 0.0065, max(m - 0.075 + max(0, y - 0.68) * 0.55, abs(y - 0.69) - 0.05), -z), 0.003); for (const s of [-1, 1]) d = join(d, path(x, y, z, [[s * 0.024, 1.0, 0.075, 0.0032], [s * 0.028, 0.95, 0.0885, 0.003], [s * 0.029, 0.9, 0.0885, 0.0036]], 0.002), 0.002); return d; };

// ④ きゅう食当番の 白い 上っぱり（長そで・ひざ下まで・えりは ひも・ポケット）
K.coat = (x, y, z) => { const m = abs(x); let d = legs(m, y, z, 0.2); d = join(d, bareArm(m, y, z), 0.004);
  const R = q => curve([[0.27, 0.196], [0.4, 0.174], [0.55, 0.15], [0.68, 0.134]], q), a = atan2(x, z), low = step(0.68, 0.34, y); let k = (hypot(x, (z + 0.004) / 0.78) - R(y) - 0.009 * low * sin(a * 9 + 1.3 * sin(y * 7)) - 0.006 * low * sin(a * 4 + 2) - 0.004 * crease(x, y, z, 21)) * 0.72; k = max(k, 0.285 + 0.007 * sin(a * 3 + 1) - y, y - 0.68); k = max(k, -(k + 0.011 + max(0, y - 0.4) * 3)); d = min(d, k);
  const t = top(x, y, z, { hem: 0.62, long: 1, fat: 0.014, s: 15 }); d = join(d, t, 0.012); d = join(d, neck(x, y, z), 0.004); d = join(d, max(abs(hypot(x, (z + 0.006) / 0.9) - 0.055) - 0.0075, abs(y - 1.018 + z * 0.3) - 0.014), 0.005);
  const w = hypot(x, (z + 0.004) / 0.78) - R(y); d = join(d, max(abs(w - 0.004) - 0.0055, abs(m - 0.082) - 0.04, abs(y - 0.55) - 0.045, -z), 0.004); return d; };
// 当番の ぼうし：ふくらんで、ふちは ゴムで ちぢむ
K.lunch = (x, y, z) => { const a = atan2(x, z + 0.014), Y = y - 0.066; let d = ell(x, y, z, 0, 0.082, -0.03, 0.123, 0.084, 0.133) - 0.0045 * step(0.09, 0.02, Y) * sin(a * 17) - 0.004 * crease(x, y, z, 5); const rim = 0.046 + (z < 0 ? z * 0.3 : z * 0.05); d = join(max(d, rim + 0.012 - y), max(ell(x, y, z, 0, 0.04, -0.013, 0.1, 0.115, 0.111) - 0.0014 * sin(a * 26), rim - y, y - rim - 0.02), 0.012); return max(d, -max(ell(x, y, z, 0, 0.044, -0.014, 0.0945, 0.095, 0.104), 0)); };
// ガーゼの マスク（はなから あごまで）と 耳の ひも
K.mask = (x, y, z) => { const m = abs(x), f = join(kidFace(false)(x, y, z), ell(x, y, z, 0, -0.045, 0.062, 0.03, 0.035, 0.03), 0.03) - 0.007, u = y + 0.047; let d = max(abs(f) - 0.0034 - 0.0012 * step(0.0018, 0, abs((u + 1) % 0.0165 - 0.008)), hypot(max(0, m - 0.041), max(0, abs(u) - 0.026)) - 0.008, 0.02 - z); for (const v of [-1, 1]) d = min(d, path(m, y, z, [[0.047, -0.047 + v * 0.026, 0.058, 0.0019], [0.075, -0.022 + v * 0.02, 0.025, 0.0018], [0.0885, -0.006 + v * 0.017, -0.004, 0.0018], [0.09, 0.0, -0.017, 0.0018]], 0.003)); return d; };

// ランドセル。ひもは 体に そわせる
K.bag = (x, y, z) => { const m = abs(x), Y = y - 0.815, cz = -0.163;
  let d = box(x, y, z, 0, 0.812, cz, 0.107, 0.122, 0.05, 0.016); d = join(d, box(x, y, z, 0, 0.745, cz - 0.046, 0.09, 0.05, 0.018, 0.012), 0.006);
  const fold = 0.0022 * step(0.085, 0.1, m); const lid = (() => { const yy = y - 0.818, a = box(x, yy, z, 0, 0.0, cz - 0.0665, 0.113, 0.123, 0.0045, 0.004), corner = hypot(max(0, m - 0.063), min(0, yy + 0.073)) - 0.05, b = max(abs(hypot((z - cz) / 1.0, (yy - 0.082) * 1.35) - 0.0655) - 0.0045, m - 0.113, 0.082 - yy); return min(max(a, corner), b); })(); d = min(d, lid - fold * 0);
  d = join(d, max(abs(hypot(max(0, m - 0.06), min(0, Y + 0.073)) - 0.0485) - 0.0018, abs(z - cz + 0.071) - 0.0022, y - 0.9), 0.0015); d = min(d, box(x, y, z, 0, 0.713, cz - 0.073, 0.017, 0.011, 0.005, 0.003)); // ふちの ぬい目・とめ金
  d = min(d, hypot(hypot(m - 0.113, y - 0.86) - 0.011, z - cz) - 0.0024, cap(m, y, z, [0.108, 0.872, cz], [0.116, 0.872, cz], 0.006)); d = min(d, path(x, y, z, [[-0.024, 0.935, cz + 0.045, 0.005], [-0.018, 0.965, cz + 0.045, 0.005], [0.018, 0.965, cz + 0.045, 0.005], [0.024, 0.935, cz + 0.045, 0.005]], 0.004));
  const sh = min(round(x, y, z + 0.004, RT(0.006), 0.7), cap(m, y, z, [0.03, 1.0, -0.004], [SH[0], 0.983, -0.002], 0.042, 0.045)), shell = abs(sh - 0.006) - 0.0048, w = 0.0175 - 0.005 * step(0.9, 0.8, y); const c = 0.079 + 0.004 * step(0.96, 0.86, y) + 0.05 * step(0.82, 0.73, y) ** 2; let s = max(shell, abs(m - c) - w, 0.735 - y, z < -0.09 ? 1 : -1); s = min(s, max(abs(round(x, y, z + 0.004, RT(0.006), 0.7) - 0.006) - 0.004, abs(y - 0.748 + (z < 0 ? z * 0.25 : 0)) - 0.0085, 0.108 - m, -0.12 - z));
  return min(d, s); };

// ---- 顔。open＝口を あけて わらう
// りんかく：高さごとの 半分の はば・まえ・うしろ。目から 上が いちばん 広く、あごへ まるく 細くなる（たまご形）。うしろは 耳の 下から あごさきへ ななめに 上がる
const WIDE = [[-0.0955, 0.02], [-0.091, 0.031], [-0.083, 0.042], [-0.07, 0.0535], [-0.053, 0.064], [-0.033, 0.0715], [-0.01, 0.0775], [0.02, 0.0815], [0.05, 0.08]];
const FRONT = [[-0.0955, 0.062], [-0.085, 0.0685], [-0.065, 0.074], [-0.04, 0.078], [-0.01, 0.08], [0.05, 0.08]];
const BACK = [[-0.0955, 0.036], [-0.085, 0.022], [-0.07, 0.004], [-0.05, -0.018], [-0.03, -0.045], [0, -0.075], [0.05, -0.09]];
const kidFace = open => (x, y, z) => {
  const m = abs(x), w0 = curve(WIDE, y), f0 = curve(FRONT, y), b0 = curve(BACK, y), D0 = (f0 - b0) / 2;
  let d = join(ell(x, y, z, 0, 0.034, -0.012, 0.0835, 0.086, 0.094), max((hypot(x / w0, (z - (f0 + b0) / 2) / D0) - 1) * min(w0, D0) * 0.8, -0.0955 - y, y - 0.05), 0.022); d = join(d, ell(m, y, z, 0.034, -0.037, 0.049, 0.021, 0.02, 0.0215), 0.03); d = join(d, ell(x, y, z, 0, -0.08, 0.053, 0.019, 0.013, 0.0155), 0.03);
  d = cut(d, ell(m, y, z, 0.036, -0.006, 0.105, 0.027, 0.016, 0.0235), 0.024); // 目の くぼみ
  const ball = hypot(m - 0.0355, y + 0.009, (z - 0.0585)) - 0.0245; d = join(d, ball, 0.007);
  const ex = (m - 0.0355) / 0.0195, lid = 0.0122 * (1 - ex * ex) - 0.009 + 0.0016 + 0.0012 * ex; if (abs(ex) < 1.15) d = join(d, max(ball - 0.0019, abs(y - lid - 0.0035) - 0.0032), 0.0035); // まぶた
  d = join(d, cap(x, y, z, [0, -0.002, 0.079], [0, -0.024, 0.0885], 0.0052, 0.0062), 0.016); d = join(d, ell(x, y, z, 0, -0.0275, 0.0905, 0.0082, 0.0068, 0.0082), 0.008); d = join(d, ell(m, y, z, 0.0082, -0.0305, 0.0845, 0.0052, 0.0046, 0.0068), 0.006); d = cut(d, ell(m, y, z, 0.0042, -0.0347, 0.091, 0.0024, 0.0017, 0.004), 0.002);
  const c = -0.0565 + x * x * (open ? 9 : 8), w = open ? 0.022 : 0.021; d = join(d, ell(x, y, z, 0, -0.057, 0.066, 0.026, 0.018, 0.0195), 0.02);
  if (open) { d = join(d, ell(x, y, z, 0, c + 0.0035, 0.081, w, 0.0038, 0.0065), 0.007); d = join(d, ell(x, y, z, 0, -0.0745 + x * x * 14, 0.0765, 0.0165, 0.0042, 0.0065), 0.007); d = cut(d, max((hypot(x / 0.0205, max(0, c - 0.001 - y) / 0.0165) - 1) * 0.012, y - c, 0.066 - z), 0.0025); const tz = 0.0785 - x * x * 14; d = min(d, box(x, y, z, 0, c - 0.0025, tz, 0.0165, 0.0032, 0.0022, 0.001)); }
  else { d = join(d, ell(x, y, z, 0, c + 0.0036, 0.0795, w * 0.9, 0.0036, 0.0085), 0.006); d = join(d, ell(x, y, z, 0, c - 0.0048, 0.0785, w * 0.68, 0.0045, 0.0085), 0.006); d = cut(d, max(abs(y - c) - 0.0009, abs(x) - w, 0.06 - z), 0.0022); }
  d = join(d, cut(ell(m - z * 0.12, y, z, 0.082, -0.006, -0.007, 0.0085, 0.0265, 0.0165), join(ell(m, y, z, 0.093, -0.001, -0.002, 0.007, 0.017, 0.009), ell(m, y, z, 0.092, -0.013, 0.002, 0.006, 0.008, 0.006), 0.004), 0.004), 0.007);
  return join(d, cap(x, y, z, [0, -0.045, -0.03], [0, -0.15, -0.018], 0.0355, 0.0345), 0.014);
};
K.smile = kidFace(false); K.laugh = kidFace(true);

// ---- かみ：頭に そわせた 毛たばを たくさん 重ねる
const HR = [0.0905, 0.0925, 0.1], HC = [0, 0.034, -0.014], unit = v => { const l = hypot(...v); return v.map(c => c / l); }, rnd = i => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const onHead = (v, lift) => { const u = unit(v), k = 1 / hypot(u[0] / HR[0], u[1] / HR[1], u[2] / HR[2]); return HC.map((c, i) => c + u[i] * (k + lift)); };
// a から b へ 頭の 上を はう 毛たば。w＝太さ、drop＝さきを 下へ のばす、out＝うき
const lock = (a, b, { w = 0.013, n = 5, out = 0.002, drop = 0, tip = 0.1, end = 0, push = 0 } = {}) => { a = unit(a); b = unit(b); const p = []; for (let i = 0; i <= n; i++) { const t = i / n, v = a.map((c, k) => mix(c, b[k], t)), q = onHead(v, out + 0.004 * sin(t * PI)); q.push(w * (tip ? mix(0.75, 1, min(1, t * 2.5)) * (1 - (1 - tip) * t ** 1.8) : 1)); p.push(q); } if (drop) { const e = p[p.length - 1]; e[3] = max(e[3], w * 0.75); for (let i = 1; i <= 3; i++) { const t = i / 3; p.push([e[0] * (1 + push * t), e[1] - drop * t, e[2] * (1 - 0.1 * t) + end * t * t, w * (0.8 - 0.55 * t * t)]); } } return p; };
const bundle = L => { const S = L.map(p => { const c = [0, 1, 2].map(k => p.reduce((s, q) => s + q[k], 0) / p.length); return { p, c, r: max(...p.map(q => hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) + q[3])) }; }); return (x, y, z, d, k) => { for (const { p, c, r } of S) { if (hypot(x - c[0], y - c[1], z - c[2]) - r > min(d + k, 0.02)) continue; d = join(d, path(x, y, z, p, 0.006), k); } return d; }; };
const dir = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)]; // az 0＝まえ、el＝高さ（ラジアン）
const scalp = (x, y, z, g, line) => max(ell(x, y, z, HC[0], HC[1], HC[2], HR[0] + g, HR[1] + g, HR[2] + g), line(x, y, z));
const front = (x, y, z) => 0.074 - y - max(0, 0.04 - z) * 1.6; // はえぎわ：まえは 高く、うしろは 低く
const strand = (x, y, z) => 0.0012 * (1 - abs(sin(atan2(x, z + 0.02) * 34 + sin(y * 22) * 1.2)) ** 0.6);
const crown = [0.12, 0.95, -0.25];
const short = (() => { const L = []; for (let i = 0; i < 22; i++) { const a = (i / 21 - 0.5) * 1.65, up = i % 2; L.push(lock(crown, dir(a + 0.13 + (rnd(i) - 0.5) * 0.16, (up ? 0.08 : -0.1) + rnd(i + 9) * 0.12 + abs(a) * 0.02), { w: 0.0125 + rnd(i + 3) * 0.004, out: (up ? 0.006 : 0.002) + rnd(i + 5) * 0.003, tip: 0.06 })); }
  for (let i = 0; i < 46; i++) { const a = 0.85 + (i % 23) / 22 * (2 * PI - 1.7), low = abs(a - PI) < 1.3 ? -0.86 : -0.24, r = i > 22 ? 0.45 + rnd(i) * 0.4 : 0; L.push(lock(crown, dir(a + (rnd(i) - 0.5) * 0.16, low + r + rnd(i + 40) * 0.14), { w: 0.0135 + rnd(i + 2) * 0.004, out: i > 22 ? 0.007 : 0.002 })); } return bundle(L); })();
const HAIR = {};
HAIR.short = (x, y, z) => short(x, y, z, scalp(x, y, z, 0.002, front), 0.0024) - strand(x, y, z);
// ななめに ながす 短い かみ（わけめ＝左）
const part = (() => { const L = [], c = [-0.42, 0.88, 0.1]; for (let j = 0; j < 22; j++) { const i = j / 21 * 11, a = -0.76 + i / 11 * 1.7; L.push(lock([-0.42 + i * 0.012, 0.86, 0.35 - i * 0.045], dir(a + 0.08, 0.12 - (a + 0.7) * 0.1 + rnd(i) * 0.12), { w: 0.0135, out: (j % 2 ? 0.007 : 0.003) + rnd(j + 4) * 0.002, tip: 0.08 })); }
  for (let i = 0; i < 44; i++) { const a = 0.85 + (i % 22) / 21 * (2 * PI - 1.7), low = abs(a - PI) < 1.25 ? -0.8 : -0.2, r = i > 21 ? 0.42 + rnd(i) * 0.35 : 0; L.push(lock(c, dir(a + (rnd(i + 7) - 0.5) * 0.1, low + r + rnd(i + 60) * 0.1), { w: 0.0135, out: i > 21 ? 0.006 : 0.0015 })); } return bundle(L); })();
HAIR.part = (x, y, z) => part(x, y, z, scalp(x, y, z, 0.002, front), 0.0024) - strand(x, y, z);
const bangs = (L, n, w, el, off = 0) => { n = n * 2; for (let i = 0; i < n; i++) { const a = (i / (n - 1) - 0.5) * w * 1.06, up = i % 2; L.push(lock([sin(a) * 0.35, 0.88, 0.32], dir(a + (rnd(i + off) - 0.5) * 0.12, el + (up ? 0.07 : 0) + rnd(i + off + 11) * 0.06 - abs(a) * 0.12), { w: 0.0125 + rnd(i + off) * 0.003, out: (up ? 0.006 : 0.002) + rnd(i + off + 3) * 0.002, tip: 0.32 })); } };
const bob = (() => { const L = []; bangs(L, 12, 1.5, -0.03); for (let i = 0; i < 34; i++) { const a = 0.82 + i / 33 * (2 * PI - 1.64); L.push(lock([sin(a) * 0.2, 0.95, cos(a) * 0.2 - 0.06], dir(a, -0.32 + (rnd(i) - 0.5) * 0.05), { w: 0.0165, out: 0.004 + rnd(i + 8) * 0.004, drop: 0.062 + rnd(i + 5) * 0.01, push: -0.1 })); } for (let i = 0; i < 14; i++) { const a = 1 + i / 13 * (2 * PI - 2); L.push(lock([0, 0.95, -0.1], dir(a, 0.2), { w: 0.014, out: 0.006 })); } return bundle(L); })();
HAIR.bob = (x, y, z) => bob(x, y, z, scalp(x, y, z, 0.004, (x, y, z) => max(front(x, y, z), -0.05 - y)), 0.0026) - strand(x, y, z);
// むすんだ かみ。tie＝むすび目の 場所
const TAIL = [0, 0.052, -0.119], TWIN = [0.094, -0.032, -0.045];
const tail = (() => { const L = []; bangs(L, 11, 1.4, 0.0, 20); for (let i = 0; i < 40; i++) { const a = 0.6 + i / 39 * (2 * PI - 1.2), b = PI - abs(a - PI), el = 0.62 - 1.35 * step(0.55, 2.1, b) + 0.06 * rnd(i); L.push(lock(dir(a, el), [0, 0.12, -1], { w: 0.0125, out: 0.0015 + rnd(i + 4) * 0.002, tip: 0.7 })); } for (let i = 0; i < 12; i++) { const a = (i / 11 - 0.5) * 2; L.push(lock([sin(a), 0.55, cos(a) * 0.75], [0, 0.2, -1], { w: 0.014, out: 0.003 + rnd(i) * 0.002, tip: 0.7 })); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI, r = i % 2 ? 0.015 : 0.024, c = cos(a), s = sin(a), e = 0.9 + rnd(i) * 0.2; L.push([[c * 0.007, 0.054 + s * 0.007, -0.116, 0.009], [c * r, 0.05 + s * r, -0.15, 0.0125], [c * r * 1.1, 0.0 + s * r * 0.5, -0.17 - 0.004 * s, 0.013], [c * r, -0.07 * e, -0.168 + s * 0.012, 0.0115], [c * r * 0.55 + 0.004, -0.135 * e, -0.15 + s * 0.008, 0.0035]]); } return bundle(L); })();
HAIR.tail = (x, y, z) => tail(x, y, z, scalp(x, y, z, 0.002, front), 0.0024) - strand(x, y, z);
const twin = (() => { const L = []; bangs(L, 11, 1.4, -0.02, 40); for (const s of [-1, 1]) { for (let i = 0; i < 26; i++) { const t = i / 25; L.push(lock(t < 0.5 ? [s * 0.03, 0.9 - t * 0.5, 0.45 - t * 2.6] : [s * 0.03, 0.72 - (t - 0.5) * 2.7, -0.85], [s * 1, -0.62, -0.32], { w: 0.0135, out: 0.0025 + rnd(i) * 0.002, tip: 0.6 })); } for (let i = 0; i < 7; i++) L.push(lock(dir(s * (0.72 + i * 0.1), 0.5 - i * 0.02), [s * 1, -0.6, -0.3], { w: 0.0125, out: 0.003, tip: 0.6 }));
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, r = i % 2 ? 0.012 : 0.02, c = cos(a), q = sin(a), e = 0.88 + rnd(i + s * 9 + 20) * 0.22; L.push([[s * (0.096 + c * 0.005), -0.034 + q * 0.005, -0.046, 0.008], [s * (0.116 + c * r), -0.05, -0.048 + q * r, 0.0115], [s * (0.121 + c * r * 1.1), -0.1, -0.044 + q * r * 1.1, 0.012], [s * (0.116 + c * r * 0.9), -0.16 * e, -0.036 + q * r * 0.9, 0.0105], [s * (0.106 + c * r * 0.4), -0.215 * e, -0.03 + q * r * 0.4, 0.003]]); } } return bundle(L); })();
HAIR.twin = (x, y, z) => cut(twin(x, y, z, scalp(x, y, z, 0.002, front), 0.0024) - strand(x, y, z), max(abs(x) - 0.0012, 0.03 - y, z - 0.03), 0.006);
// ぼうし（つばは まえ・ぬい目）と、下から 見える かみ
const capHair = (() => { const L = []; for (let i = 0; i < 30; i++) { const a = 0.8 + i / 29 * (2 * PI - 1.6), low = abs(a - PI) < 1.25 ? -0.8 : -0.16; L.push(lock(dir(a, 0.04), dir(a + (rnd(i) - 0.5) * 0.15, low + rnd(i + 3) * 0.12), { w: 0.0135, out: 0.0005 })); } return bundle(L); })();
HAIR.under = (x, y, z) => capHair(x, y, z, scalp(x, y, z, -0.001, (x, y, z) => max(front(x, y, z), y - 0.07)), 0.0024) - strand(x, y, z);
K.cap = (x, y, z) => { const rim = 0.05 + (z < 0 ? z * 0.12 : 0), a = atan2(x, z + 0.014); let d = ell(x, y, z, 0, 0.044, -0.015, 0.1065, 0.103, 0.114) - 0.0012 * abs(sin(a * 3)) ** 0.3 - 0.0012 * noise(x * 40, y * 40, z * 40); d = max(d, rim - y); d = max(d, -(ell(x, y, z, 0, 0.044, -0.015, 0.101, 0.097, 0.108) + max(0, y - 0.07))); d = min(d, ell(x, y, z, 0, 0.147, -0.015, 0.008, 0.005, 0.008)); const b = hypot(x / 0.082, (z - 0.066) / 0.1), v = max(abs(y - 0.053 + (x / 0.082) ** 2 * 0.018 + max(0, z - 0.08) * 0.22) - 0.0028, (b - 1) * 0.075, 0.06 - z); return join(d, v, 0.004); };
const knot = (x, y, z, c) => hypot(hypot(x - c[0], y - c[1]) * 1.0, z - c[2]) ;
K.tieTail = (x, y, z) => { const Y = y - 0.053, Z = z + 0.121; return join(hypot(hypot(x, Y) - 0.0135, Z) - 0.0062 - 0.0015 * abs(sin(atan2(x, Y) * 9)), hypot(x, Y - 0.021, Z) - 0.0085, 0.003); };
K.tieTwin = (x, y, z) => { const X = abs(x) - 0.103, Y = y + 0.039, Z = z + 0.046, u = X * 0.82 - Y * 0.57, v = X * 0.57 + Y * 0.82; return join(hypot(hypot(v, Z) - 0.0125, u) - 0.0062 - 0.0015 * abs(sin(atan2(v, Z) * 9)), hypot(u - 0.004, v - 0.016, Z - 0.008) - 0.0085, 0.003); };

// めがね
K.glasses = (x, y, z) => { const m = abs(x), cx = m - 0.037, cy = y + 0.01, zz = 0.0985 - max(0, cx) * 0.35, r = hypot(max(abs(cx) - 0.0105, 0), max(abs(cy) - 0.0075, 0)) - 0.0125; return min(hypot(r, z - zz) - 0.0021, cap(m, y, z, [0, -0.0035, 0.101], [0.0145, -0.005, 0.0985], 0.0018), path(m, y, z, [[0.06, -0.005, 0.0905, 0.002], [0.0815, -0.003, 0.058, 0.0019], [0.0895, 0.0, 0.0, 0.0018], [0.089, -0.012, -0.024, 0.0018]], 0.003)); };

const HB = [-0.13, -0.17, -0.14, 0.13, 0.17, 0.13], BB = [-0.47, -0.012, -0.17, 0.47, 1.1, 0.17], HH = [-0.15, -0.13, -0.14, 0.15, 0.16, 0.13];
const withFace = f => (x, y, z) => min(f(x, y, z), K.smile(x, y, z)), withBody = f => (x, y, z) => min(f(x, y, z), K.smile(x / 1.06, (y - 1.18) / 1.06, z / 1.06) * 1.06);
module.exports = {
  kidTee: { f: K.tee, b: BB, s: 0.0042, n: 7800, solid: withBody(K.tee) }, kidSkirt: { f: K.skirt, b: [-0.47, -0.012, -0.2, 0.47, 1.1, 0.2], s: 0.0042, n: 8800, solid: withBody(K.skirt) }, kidHood: { f: K.hood, b: BB, s: 0.0042, n: 7800, solid: withBody(K.hood) },
  kidCoat: { f: K.coat, b: [-0.47, -0.012, -0.22, 0.47, 1.1, 0.22], s: 0.0042, n: 8600, solid: withBody(K.coat) }, kidLunch: { f: K.lunch, b: [-0.15, -0.03, -0.19, 0.15, 0.19, 0.13], s: 0.003, n: 2600, solid: withFace(K.lunch) }, kidMask: { f: K.mask, b: [-0.1, -0.1, -0.03, 0.1, 0.03, 0.12], s: 0.0019, n: 2600 },
  kidBag: { f: K.bag, b: [-0.15, 0.66, -0.26, 0.15, 1.06, 0.13], s: 0.0032, n: 3200 },
  kidSmile: { f: K.smile, b: HB, s: 0.0024, n: 4600 }, kidLaugh: { f: K.laugh, b: HB, s: 0.0024, n: 5200 },
  hairShort: { f: HAIR.short, b: HH, s: 0.0026, n: 6000, solid: withFace(HAIR.short) }, hairPart: { f: HAIR.part, b: HH, s: 0.0026, n: 6000, solid: withFace(HAIR.part) }, hairBob: { f: HAIR.bob, b: [-0.15, -0.16, -0.15, 0.15, 0.16, 0.13], s: 0.0026, n: 6000, solid: withFace(HAIR.bob) },
  hairTail: { f: HAIR.tail, b: [-0.15, -0.18, -0.22, 0.15, 0.16, 0.13], s: 0.0026, n: 6400, solid: withFace(HAIR.tail) }, hairTwin: { f: HAIR.twin, b: [-0.17, -0.27, -0.14, 0.17, 0.16, 0.13], s: 0.0026, n: 6800, solid: withFace(HAIR.twin) }, hairUnder: { f: HAIR.under, b: HH, s: 0.0028, n: 3500, solid: withFace(HAIR.under) },
  kidGlasses: { f: K.glasses, b: [-0.1, -0.04, -0.035, 0.1, 0.02, 0.112], s: 0.0016, n: 1800 },
  kidCap: { f: K.cap, b: [-0.13, 0.01, -0.14, 0.13, 0.17, 0.18], s: 0.0028, n: 1800, solid: withFace(K.cap) }, tieTail: { f: K.tieTail, b: [-0.04, 0.02, -0.15, 0.04, 0.1, -0.09], s: 0.0022, n: 600 }, tieTwin: { f: K.tieTwin, b: [-0.15, -0.09, -0.09, 0.15, 0.01, 0], s: 0.0026, n: 1000 }
};
