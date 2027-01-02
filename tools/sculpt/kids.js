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
K.lunch = (x, y, z) => { x /= 1.04; z /= 1.035; const a = atan2(x, z + 0.014), Y = y - 0.066; let d = ell(x, y, z, 0, 0.082, -0.03, 0.123, 0.084, 0.133) - 0.0045 * step(0.09, 0.02, Y) * sin(a * 17) - 0.004 * crease(x, y, z, 5); const rim = 0.046 + (z < 0 ? z * 0.3 : z * 0.05); d = join(max(d, rim + 0.012 - y), max(ell(x, y, z, 0, 0.04, -0.013, 0.1, 0.115, 0.111) - 0.0014 * sin(a * 26), rim - y, y - rim - 0.02), 0.012); return max(d, -max(ell(x, y, z, 0, 0.044, -0.014, 0.0945, 0.095, 0.104), 0)); };
// ガーゼの マスク（はなから あごまで）と 耳の ひも
K.mask = (x, y, z) => { const m = abs(x), f = join(kidFace(false)(x, y, z), ell(x, y, z, 0, -0.045, 0.062, 0.03, 0.035, 0.03), 0.03) - 0.007, u = y + 0.047; let d = max(abs(f) - 0.0034 - 0.0012 * step(0.0018, 0, abs((u + 1) % 0.0165 - 0.008)), hypot(max(0, m - 0.041), max(0, abs(u) - 0.026)) - 0.008, 0.02 - z); for (const v of [-1, 1]) d = min(d, path(m, y, z, [[0.047, -0.047 + v * 0.026, 0.058, 0.0019], [0.075, -0.022 + v * 0.02, 0.025, 0.0018], [0.0885, -0.006 + v * 0.017, -0.004, 0.0018], [0.09, 0.0, -0.017, 0.0018]], 0.003)); return d; };

// ランドセル。ひもは 体に そわせる
K.bag = (x, y, z) => { const m = abs(x), Y = y - 0.815, cz = -0.163;
  let d = box(x, y, z, 0, 0.812, cz, 0.107, 0.122, 0.05, 0.016); d = join(d, box(x, y, z, 0, 0.745, cz - 0.046, 0.09, 0.05, 0.018, 0.012), 0.006);
  const fold = 0.0022 * step(0.085, 0.1, m); const lid = (() => { const yy = y - 0.818, a = box(x, yy, z, 0, 0.0, cz - 0.0665, 0.113, 0.123, 0.0045, 0.004), corner = hypot(max(0, m - 0.063), min(0, yy + 0.073)) - 0.05, b = max(abs(hypot((z - cz) / 1.0, (yy - 0.082) * 1.35) - 0.0655) - 0.0045, m - 0.113, 0.082 - yy); return min(max(a, corner), b); })(); d = min(d, lid - fold * 0);
  d = join(d, max(abs(hypot(max(0, m - 0.06), min(0, Y + 0.073)) - 0.0485) - 0.0018, abs(z - cz + 0.071) - 0.0022, y - 0.9), 0.0015); d = min(d, box(x, y, z, 0, 0.713, cz - 0.073, 0.017, 0.011, 0.005, 0.003)); // ふちの ぬい目・とめ金
  d = min(d, hypot(hypot(m - 0.113, y - 0.86) - 0.011, z - cz) - 0.0024, cap(m, y, z, [0.108, 0.872, cz], [0.116, 0.872, cz], 0.006)); d = min(d, path(x, y, z, [[-0.024, 0.935, cz + 0.045, 0.005], [-0.018, 0.965, cz + 0.045, 0.005], [0.018, 0.965, cz + 0.045, 0.005], [0.024, 0.935, cz + 0.045, 0.005]], 0.004));
  const sh = min(round(x, y, z + 0.004, RT(0.006), 0.7), cap(m, y, z, [0.03, 1.0, -0.004], [SH[0], 0.983, -0.002], 0.042, 0.045)), w = 0.0175 - 0.005 * step(0.9, 0.8, y); const c = 0.079 + 0.004 * step(0.96, 0.86, y) + 0.05 * step(0.82, 0.73, y) ** 2; const rise = 0.0075 * step(0.9, 0.95, y) * step(-0.05, 0, z); /* えりの 上を とおる */ let s = max(abs(sh - 0.006 - rise) - 0.0048 - rise * 0.45, abs(m - c) - w, 0.735 - y, z < -0.09 ? 1 : -1); s = min(s, max(abs(round(x, y, z + 0.004, RT(0.006), 0.7) - 0.006) - 0.004, abs(y - 0.748 + (z < 0 ? z * 0.25 : 0)) - 0.0085, 0.108 - m, -0.12 - z));
  return min(d, s); };

// ---- 顔。open＝口を あけて わらう。アニメ映画の 子どものように：目は 大きく 低い 所に、はなは 小さく、ほおから あごへ まるく
// りんかく：高さごとの 半分の はば・まえ・うしろ
const WIDE = [[-0.0935, 0.014], [-0.089, 0.029], [-0.081, 0.0425], [-0.069, 0.0565], [-0.053, 0.0685], [-0.034, 0.0768], [-0.01, 0.0815], [0.02, 0.084], [0.05, 0.083]];
const FRONT = [[-0.0935, 0.057], [-0.084, 0.067], [-0.066, 0.0755], [-0.045, 0.0795], [-0.02, 0.0795], [0.01, 0.081], [0.05, 0.082]];
const BACK = [[-0.0935, 0.034], [-0.085, 0.02], [-0.07, 0.002], [-0.05, -0.02], [-0.03, -0.047], [0, -0.077], [0.05, -0.092]];
// 目：まん中・半分の はば・上の まぶた・下の まぶた（kid.js の 色ぬりと 同じ 数字）
const EX = 0.0385, EY = -0.0125, EW = 0.0235, lidUp = e => 0.0182 * (1 - abs(e) ** 2.5) + 0.0016 * e, lidLo = e => -0.0148 * (1 - abs(e) ** 2.9) + 0.0016 * e;
const MY = -0.0615; // 口の 高さ
const kidFace = open => (x, y, z) => {
  const m = abs(x), w0 = curve(WIDE, y), f0 = curve(FRONT, y), b0 = curve(BACK, y), D0 = (f0 - b0) / 2;
  let d = join(ell(x, y, z, 0, 0.036, -0.012, 0.0862, 0.0875, 0.0955), max((hypot(x / w0, (z - (f0 + b0) / 2) / D0) - 1) * min(w0, D0) * 0.8, -0.0935 - y, y - 0.05), 0.026);
  d = join(d, ell(m, y, z, 0.038, -0.043, 0.047, 0.026, 0.0235, 0.0265), 0.036); d = join(d, ell(x, y, z, 0, -0.08, 0.051, 0.018, 0.0125, 0.0155), 0.032); // ほお・あご
  d = cut(d, ell(m, y, z, 0.04, -0.008, 0.112, 0.033, 0.021, 0.0285), 0.03); // 目の まわりを ゆるく くぼませる
  const e = (m - EX) / EW, v = y - EY, ball = hypot((m - EX) * 0.94, v * 0.97, z - 0.0405) - 0.0382; d = join(d, ball, 0.006);
  { const q = abs(e) < 1 ? max(v - lidUp(e), lidLo(e) - v) : hypot((abs(e) - 1) * EW, v) + 0.0002, h = step(-0.0006, 0.0012, q) * step(0.0125, 0.0025, q); d = join(d, ball - 0.0021 * h, 0.0015); } // まぶたの あつみ
  d = join(d, cap(x, y, z, [0, -0.004, 0.0765], [0, -0.03, 0.0845], 0.0042, 0.005), 0.02); d = join(d, ell(x, y, z, 0, -0.0335, 0.0868, 0.0072, 0.006, 0.0072), 0.011); d = join(d, ell(m, y, z, 0.0068, -0.0362, 0.0818, 0.0042, 0.0036, 0.0052), 0.007); // 小さい はな
  const c = MY + x * x * (open ? 9 : 8), w = open ? 0.023 : 0.0165; d = join(d, ell(x, y, z, 0, MY - 0.001, 0.065, 0.026, 0.017, 0.0175), 0.022);
  if (open) { d = join(d, ell(x, y, z, 0, c + 0.0028, 0.0795, w, 0.0024, 0.0045), 0.007); d = join(d, ell(x, y, z, 0, MY - 0.0195 + x * x * 16, 0.0752, 0.0155, 0.003, 0.0045), 0.008); d = cut(d, max((hypot(x / 0.022, max(0, c - 0.001 - y) / 0.0172) - 1) * 0.012, y - c, 0.062 - z), 0.0022); const tz = 0.0755 - x * x * 14; d = min(d, box(x, y, z, 0, c - 0.0025, tz, 0.0172, 0.0032, 0.0022, 0.001)); }
  else { d = join(d, ell(x, y, z, 0, c - 0.0052, 0.0782, w * 0.62, 0.003, 0.0042), 0.009); d = cut(d, max(abs(y - c) - 0.0005, abs(x) - w, 0.06 - z), 0.0026); }
  d = join(d, cut(ell(m - z * 0.12, y, z, 0.0855, -0.014, -0.009, 0.0085, 0.0245, 0.016), join(ell(m, y, z, 0.097, -0.01, -0.004, 0.007, 0.0155, 0.009), ell(m, y, z, 0.096, -0.021, 0.0, 0.006, 0.0075, 0.006), 0.004), 0.004), 0.007);
  return join(d, cap(x, y, z, [0, -0.045, -0.03], [0, -0.15, -0.018], 0.0325, 0.0315), 0.016);
};
K.smile = kidFace(false); K.laugh = kidFace(true);

// ---- かみ：頭に そわせた 大きな 毛たば。先が とがり、まん中が ふくらむ。うら側は 頭に うまって いるので、表は なだらかな うねりに なる
const HR = [0.0945, 0.0955, 0.1035], HC = [0, 0.037, -0.014], unit = v => { const l = hypot(...v); return v.map(c => c / l); }, rnd = i => { const s = sin(i * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
const onHead = (v, lift) => { const u = unit(v), k = 1 / hypot(u[0] / HR[0], u[1] / HR[1], u[2] / HR[2]); return HC.map((c, i) => c + u[i] * (k + lift)); };
// a から b へ 頭の 上を はう。w＝太さ、up＝どれだけ 表に 出るか（0〜1）、tip＝先の 太さ、bend＝よこへの しなり、hang＝先を 下へ のばす、away＝先の うき
const lock = (a, b, { w = 0.02, up = 0.34, tip = 0.1, n = 7, bend = 0, hang = 0, away = 0, root = 0.7, inn = 0 } = {}) => {
  a = unit(a); b = unit(b); const s = unit([a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]), p = [];
  for (let i = 0; i <= n; i++) { const t = i / n, v = a.map((c, k) => mix(c, b[k], t) + s[k] * bend * sin(t * PI)), fall = hang ? 1 - 0.12 * t : t < 0.4 ? mix(root, 1, sin(t / 0.8 * PI)) : mix(1, tip, ((t - 0.4) / 0.6) ** 1.25), r = w * fall, q = onHead(v, r * (2 * up - 1) + away * t * t); q.push(r); p.push(q); }
  if (hang) { const e = p[p.length - 1], o = unit([e[0] - HC[0], 0, e[2] - HC[2]]); for (let i = 1; i <= 5; i++) { const t = i / 5, k = away * t - inn * t * t; p.push([e[0] + o[0] * k, e[1] - hang * t, e[2] + o[2] * k, e[3] * mix(1, tip, t ** 2.4)]); } }
  return p;
};
const flow = (pts, n = 9) => { const P = [], N = pts.length - 1; for (let i = 0; i <= n; i++) { const t = i / n * N, k = min(N - 1, Math.floor(t)), u = t - k, g = j => pts[max(0, min(N, j))], [a, b, c, d] = [g(k - 1), g(k), g(k + 1), g(k + 2)]; P.push(b.map((_, q) => max(q === 3 ? 0.0012 : -9, 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u ** 3)))); } return P; }; // なめらかな 曲線に
const bundle = L => { const S = L.map(p => { const c = [0, 1, 2].map(k => p.reduce((s, q) => s + q[k], 0) / p.length); return { p, c, r: max(...p.map(q => hypot(q[0] - c[0], q[1] - c[1], q[2] - c[2]) + q[3])) }; }); return (x, y, z, d, k) => { for (const { p, c, r } of S) { if (hypot(x - c[0], y - c[1], z - c[2]) - r > min(d + k, 0.02)) continue; d = join(d, path(x, y, z, p, 0.006), k); } return d; }; };
const dir = (az, el) => [sin(az) * cos(el), sin(el), cos(az) * cos(el)]; // az 0＝まえ、el＝高さ（ラジアン）
const scalp = (x, y, z, g, line) => max(ell(x, y, z, HC[0], HC[1], HC[2], HR[0] + g, HR[1] + g, HR[2] + g), line(x, y, z));
const front = (x, y, z) => 0.078 - y - max(0, 0.045 - z) * 1.75; // はえぎわ：まえは 高く、うしろは 低く
const KJ = 0.0016; // 毛たばの あいだの みぞ（小さいほど くっきり）
// まえがみ：[向き, 先の 高さ, 太さ] の 列。from＝わけめ
const fringe = (L, from, list, o = {}) => { for (const [a, e, w, b = 0] of list) L.push(lock(typeof from === 'function' ? from(a) : from, dir(a, e), { w, up: 0.36, tip: 0.07, bend: b, ...o })); };
const whorl = [0.1, 0.94, -0.3];
const HAIR = {};
// 短い かみ：つむじから 前へ ながれ、先が ふぞろいに とがる
const short = (() => { const L = [], F = a => [0.1 + a * 0.2, 0.96, -0.02];
  fringe(L, F, [[-0.94, -0.16, 0.022, 0.05], [-0.66, 0.02, 0.022, 0.12], [-0.36, -0.1, 0.028, 0.18], [-0.08, 0.08, 0.02, 0.16], [0.16, -0.06, 0.028, 0.18], [0.46, 0.08, 0.022, 0.12], [0.68, -0.08, 0.026, 0.1], [0.94, -0.12, 0.021, 0]], { tip: 0.05 });
  fringe(L, F, [[-0.6, 0.13, 0.023, 0.16], [-0.24, 0.1, 0.021, 0.18], [0.22, 0.12, 0.024, 0.16], [0.52, 0.16, 0.019, 0.1]], { up: 0.56, tip: 0.05 });
  fringe(L, F, [[-0.36, 0.34, 0.023, 0.16], [0.06, 0.3, 0.024, 0.16], [0.44, 0.36, 0.022, 0.1]], { up: 0.74, tip: 0.05 });
  for (const s of [-1, 1]) { L.push(lock([s * 0.35, 0.9, -0.05], dir(s * 1.12, -0.3), { w: 0.02, tip: 0.06 }), lock([s * 0.35, 0.85, -0.15], dir(s * 1.44, -0.14), { w: 0.024, tip: 0.07 }), lock([s * 0.35, 0.85, -0.25], dir(s * 1.84, -0.34), { w: 0.026, tip: 0.08 }), lock([s * 0.3, 0.9, -0.1], dir(s * 1.26, 0.06), { w: 0.024, up: 0.58, tip: 0.05 }), lock([s * 0.3, 0.9, -0.2], dir(s * 1.66, 0.02), { w: 0.025, up: 0.6, tip: 0.05 })); }
  for (let i = 0; i < 8; i++) { const a = PI + (i - 3.5) * 0.3; L.push(lock(whorl, dir(a, -0.9 + rnd(i) * 0.16 + abs(i - 3.5) * 0.05), { w: 0.022 + rnd(i + 7) * 0.008, tip: 0.07, n: 9 })); }
  for (let i = 0; i < 7; i++) { const a = PI + (i - 3) * 0.44 + (rnd(i + 30) - 0.5) * 0.16; L.push(lock(whorl, dir(a + 0.1, -0.3 + rnd(i + 4) * 0.34), { w: 0.023 + rnd(i + 9) * 0.006, up: 0.56, tip: 0.05, bend: 0.1 })); }
  for (const [a, e, w] of [[-1.3, 0.34, 0.025], [1.2, 0.3, 0.025], [-2.1, 0.36, 0.024], [2.3, 0.4, 0.026], [3.1, 0.32, 0.024]]) L.push(lock(whorl, dir(a, e), { w, up: 0.7, tip: 0.05, bend: 0.1 }));
  for (const [a, e, h] of [[2.6, 0.86, 0.011], [3.5, 0.9, 0.009], [1.6, 0.9, 0.007]]) L.push(lock(whorl, dir(a, e), { w: 0.011, up: 0.8, tip: 0.1, away: h })); // つむじの はね毛
  return bundle(L); })();
HAIR.short = (x, y, z) => short(x, y, z, scalp(x, y, z, 0.001, front), KJ);
// ななめに ながす かみ（わけめ＝左）
const part = (() => { const L = [], P = [-0.44, 0.86, 0.16];
  fringe(L, P, [[-1.02, -0.26, 0.023, -0.08], [-0.8, -0.04, 0.024, -0.08], [-0.58, 0.14, 0.021, -0.02], [-0.3, 0.18, 0.024, 0.12], [-0.06, 0.06, 0.025, 0.2], [0.22, 0.02, 0.027, 0.26], [0.5, -0.1, 0.028, 0.28], [0.76, -0.04, 0.022, 0.26], [0.98, -0.24, 0.024, 0.2]], { tip: 0.05 });
  fringe(L, P, [[0.02, 0.28, 0.024, 0.24], [0.34, 0.2, 0.021, 0.28], [0.68, 0.14, 0.026, 0.26], [0.98, 0.02, 0.022, 0.2]], { up: 0.58, tip: 0.05 });
  fringe(L, P, [[0.24, 0.42, 0.025, 0.2], [0.7, 0.36, 0.026, 0.2], [1.2, 0.26, 0.025, 0.14]], { up: 0.74, tip: 0.05 });
  for (const s of [-1, 1]) L.push(lock([s * 0.35 - 0.1, 0.88, 0], dir(s * 1.14, -0.36), { w: 0.022, tip: 0.06 }), lock([s * 0.35 - 0.1, 0.85, -0.15], dir(s * 1.48, -0.18), { w: 0.025, tip: 0.08 }), lock([s * 0.3, 0.85, -0.25], dir(s * 1.88, -0.42), { w: 0.027, tip: 0.08 }), lock([s * 0.3 - 0.1, 0.9, -0.2], dir(s * 1.6, 0.05), { w: 0.026, up: 0.58, tip: 0.05 }));
  for (let i = 0; i < 8; i++) { const a = PI + (i - 3.5) * 0.3; L.push(lock(whorl, dir(a, -0.9 + rnd(i + 20) * 0.14 + abs(i - 3.5) * 0.05), { w: 0.023 + rnd(i + 2) * 0.007, tip: 0.08, n: 9 })); } for (let i = 0; i < 6; i++) { const a = PI + (i - 2.5) * 0.5; L.push(lock(whorl, dir(a + 0.08, -0.3 + rnd(i + 24) * 0.3), { w: 0.026, up: 0.56, tip: 0.06, bend: 0.1 })); } return bundle(L); })();
HAIR.part = (x, y, z) => part(x, y, z, scalp(x, y, z, 0.001, front), KJ);
// 女の子の まえがみ：太い 毛たばと 細い 毛たばを まぜ、まゆの 上で かるく そろえる
const bangs = (L, { el = 0, tip = 0.16, open = 0 } = {}) => {
  for (const [a, e, w, b] of [[-0.98, -0.3, 0.022, -0.08], [-0.78, -0.1, 0.026, -0.1], [-0.56, -0.08, 0.026, -0.08], [-0.34, -0.07, 0.027, -0.05], [-0.1, -0.03, 0.022, -0.02], [0.08, -0.08, 0.027, 0.03], [0.31, -0.07, 0.027, 0.05], [0.54, -0.08, 0.026, 0.08], [0.78, -0.1, 0.026, 0.1], [1.0, -0.3, 0.022, 0.08]]) L.push(lock([a * 0.22, 0.94, 0.14], dir(a, el + e + open * max(0, 0.16 - abs(a))), { w, up: 0.34, tip, bend: b }));
  for (const [a, e, w, b] of [[-0.62, 0.13, 0.028, -0.12], [-0.08, 0.12, 0.029, 0.08], [0.46, 0.14, 0.028, 0.12]]) L.push(lock([a * 0.18, 0.95, 0.12], dir(a, el + e), { w, up: 0.55, tip: 0.05, bend: b }));
  for (const [a, e, w] of [[-0.34, 0.32, 0.022], [0.14, 0.3, 0.024], [0.6, 0.34, 0.021], [-0.8, 0.3, 0.022]]) L.push(lock([a * 0.16, 0.96, 0.06], dir(a, el + e), { w, up: 0.7, tip: 0.05 })); };
const bob = (() => { const L = []; bangs(L, { el: -0.02, tip: 0.4 });
  for (const s of [-1, 1]) L.push(lock([s * 0.2, 0.95, 0.06], dir(s * 1.02, -0.2), { w: 0.021, hang: 0.062, tip: 0.3, inn: 0.016, away: 0.003 }), lock([s * 0.25, 0.95, 0], dir(s * 1.28, -0.26), { w: 0.024, hang: 0.066, tip: 0.3, inn: 0.02, away: 0.006 }));
  for (let i = 0; i < 12; i++) { const a = PI + (i - 5.5) * 0.285; L.push(lock([sin(a) * 0.18, 0.95, cos(a) * 0.18 - 0.08], dir(a, -0.34), { w: 0.0255, hang: 0.066 + rnd(i) * 0.008, tip: 0.32, inn: 0.024, away: 0.007 })); }
  for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.46; L.push(lock([sin(a) * 0.1, 0.96, -0.08], dir(a + 0.05, 0.0), { w: 0.024, up: 0.42, tip: 0.1 })); } return bundle(L); })();
HAIR.bob = (x, y, z) => bob(x, y, z, scalp(x, y, z, 0.003, (x, y, z) => max(front(x, y, z), -0.05 - y)), KJ);
// むすんだ かみ。tie＝むすび目の 場所
const TAIL = [0, 0.052, -0.119], TWIN = [0.094, -0.032, -0.045];
const side = (L, s, el = -0.38) => L.push(lock([s * 0.32, 0.9, 0.12], dir(s * 1.0, el), { w: 0.0125, up: 0.5, tip: 0.1, hang: 0.03, inn: 0.004, away: 0.002 })); // 耳の まえの ひとふさ
const tail = (() => { const L = []; bangs(L, { el: 0.02, tip: 0.3 }); for (const s of [-1, 1]) side(L, s);
  for (let i = 0; i < 16; i++) { const a = 0.84 + i / 15 * (2 * PI - 1.68), b = PI - abs(a - PI), el = 0.5 - 1.28 * step(0.6, 2.1, b); L.push(lock(dir(a, el), [0, 0.14, -1], { w: 0.023 + rnd(i) * 0.006, up: 0.25, tip: 0.5, root: 0.9, n: 8 })); }
  for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 1.6; L.push(lock([sin(a) * 0.9, 0.62, cos(a) * 0.5], [0, 0.22, -1], { w: 0.027, up: 0.3, tip: 0.5, n: 8 })); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, r = i % 2 ? 0.011 : 0.021, c = cos(a), s = sin(a), e = 0.86 + rnd(i) * 0.26; L.push(flow([[c * 0.005, 0.054 + s * 0.005, -0.112, 0.009], [c * r * 0.9, 0.06 + s * r * 0.9, -0.146, 0.0155], [c * r * 1.2, 0.018 + s * r * 0.8, -0.18, 0.019], [c * r * 1.15, -0.05 * e, -0.186 + s * 0.014, 0.0175], [c * r * 0.9 + 0.003, -0.115 * e, -0.168 + s * 0.012, 0.0115], [c * r * 0.5 + 0.006, -0.17 * e, -0.142 + s * 0.006, 0.0018]], 12)); } return bundle(L); })();
HAIR.tail = (x, y, z) => tail(x, y, z, scalp(x, y, z, 0.001, front), KJ);
const twin = (() => { const L = []; bangs(L, { el: 0.0, tip: 0.34 }); for (const s of [-1, 1]) { side(L, s, -0.34);
  for (let i = 0; i < 9; i++) { const t = i / 8; L.push(lock(t < 0.5 ? [s * 0.07, 0.9 - t * 0.5, 0.4 - t * 2.5] : [s * 0.07, 0.72 - (t - 0.5) * 2.7, -0.85], [s, -0.62, -0.32], { w: 0.026 + rnd(i) * 0.005, up: 0.26, tip: 0.5, root: 0.9, n: 8 })); } for (let i = 0; i < 3; i++) L.push(lock(dir(s * (0.78 + i * 0.16), 0.46 - i * 0.04), [s, -0.6, -0.3], { w: 0.022, up: 0.3, tip: 0.5 }));
  for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI, r = i % 2 ? 0.0095 : 0.0185, c = cos(a), q = sin(a), e = 0.88 + rnd(i + s * 9 + 20) * 0.24; L.push(flow([[s * (0.095 + c * 0.005), -0.034 + q * 0.005, -0.046, 0.008], [s * (0.118 + c * r * 0.9), -0.046, -0.048 + q * r * 0.9, 0.0135], [s * (0.133 + c * r * 1.2), -0.088, -0.046 + q * r * 1.2, 0.0175], [s * (0.13 + c * r * 1.15), -0.145 * e, -0.038 + q * r * 1.15, 0.0155], [s * (0.117 + c * r * 0.8), -0.205 * e, -0.03 + q * r * 0.8, 0.0095], [s * (0.102 + c * r * 0.4), -0.252 * e, -0.024 + q * r * 0.4, 0.0016]], 12)); } } return bundle(L); })();
HAIR.twin = (x, y, z) => cut(twin(x, y, z, scalp(x, y, z, 0.001, front), KJ), max(abs(x) - 0.0009, 0.03 - y, z - 0.03), 0.005);
// ぼうし（つばは まえ・ぬい目）と、下から 見える かみ
const capHair = (() => { const L = []; for (const a of [-0.62, -0.34, -0.06, 0.22, 0.5]) L.push(lock(dir(a, 0.5), dir(a - 0.08, 0.1 + 0.05 * sin(a * 9)), { w: 0.018, up: 0.3, tip: 0.1 })); for (const s of [-1, 1]) L.push(lock([s * 0.5, 0.7, 0.3], dir(s * 1.14, -0.26), { w: 0.02, tip: 0.08 }), lock([s * 0.5, 0.7, 0], dir(s * 1.48, -0.16), { w: 0.021, tip: 0.1 }), lock([s * 0.5, 0.7, -0.3], dir(s * 1.86, -0.34), { w: 0.024, tip: 0.1 })); for (let i = 0; i < 9; i++) { const a = PI + (i - 4) * 0.27; L.push(lock(dir(a, 0.3), dir(a, -0.82 + rnd(i) * 0.14 + abs(i - 4) * 0.04), { w: 0.025, tip: 0.12 })); } return bundle(L); })();
HAIR.under = (x, y, z) => capHair(x, y, z, scalp(x, y, z, -0.001, (x, y, z) => max(front(x, y, z), y - 0.07)), KJ);
K.cap = (x, y, z) => { x /= 1.045; z /= 1.035; const rim = 0.05 + (z < 0 ? z * 0.12 : 0), a = atan2(x, z + 0.014); let d = ell(x, y, z, 0, 0.044, -0.015, 0.1065, 0.103, 0.114) - 0.0012 * abs(sin(a * 3)) ** 0.3 - 0.0012 * noise(x * 40, y * 40, z * 40); d = max(d, rim - y); d = max(d, -(ell(x, y, z, 0, 0.044, -0.015, 0.101, 0.097, 0.108) + max(0, y - 0.07))); d = min(d, ell(x, y, z, 0, 0.147, -0.015, 0.008, 0.005, 0.008)); const b = hypot(x / 0.082, (z - 0.066) / 0.1), v = max(abs(y - 0.053 + (x / 0.082) ** 2 * 0.018 + max(0, z - 0.08) * 0.22) - 0.0028, (b - 1) * 0.075, 0.06 - z); return join(d, v, 0.004); };
const knot = (x, y, z, c) => hypot(hypot(x - c[0], y - c[1]) * 1.0, z - c[2]) ;
K.tieTail = (x, y, z) => { const Y = y - 0.053, Z = z + 0.121; return join(hypot(hypot(x, Y) - 0.0135, Z) - 0.0062 - 0.0015 * abs(sin(atan2(x, Y) * 9)), hypot(x, Y - 0.021, Z) - 0.0085, 0.003); };
K.tieTwin = (x, y, z) => { const X = abs(x) - 0.103, Y = y + 0.039, Z = z + 0.046, u = X * 0.82 - Y * 0.57, v = X * 0.57 + Y * 0.82; return join(hypot(hypot(v, Z) - 0.0125, u) - 0.0062 - 0.0015 * abs(sin(atan2(v, Z) * 9)), hypot(u - 0.004, v - 0.016, Z - 0.008) - 0.0085, 0.003); };

// めがね
K.glasses = (x, y, z) => { const m = abs(x), cx = m - 0.0395, cy = y + 0.0135, zz = 0.0995 - max(0, cx) * 0.42, r = hypot(max(abs(cx) - 0.0125, 0), max(abs(cy) - 0.0075, 0)) - 0.0165; return min(hypot(r, z - zz) - 0.0022, cap(m, y, z, [0, -0.0085, 0.1015], [0.0112, -0.01, 0.0995], 0.0019), path(m, y, z, [[0.0675, -0.01, 0.088, 0.0021], [0.0875, -0.009, 0.056, 0.002], [0.0935, -0.006, 0.0, 0.0019], [0.093, -0.018, -0.024, 0.0019]], 0.003)); };

const HB = [-0.13, -0.17, -0.14, 0.13, 0.17, 0.13], BB = [-0.47, -0.012, -0.17, 0.47, 1.1, 0.17], HH = [-0.15, -0.13, -0.145, 0.15, 0.17, 0.13];
const withFace = f => (x, y, z) => min(f(x, y, z), K.smile(x, y, z)), withBody = f => (x, y, z) => min(f(x, y, z), K.smile(x / 1.06, (y - 1.18) / 1.06, z / 1.06) * 1.06);
module.exports = {
  kidTee: { f: K.tee, b: BB, s: 0.0042, n: 7800, solid: withBody(K.tee) }, kidSkirt: { f: K.skirt, b: [-0.47, -0.012, -0.2, 0.47, 1.1, 0.2], s: 0.0042, n: 8800, solid: withBody(K.skirt) }, kidHood: { f: K.hood, b: BB, s: 0.0042, n: 7800, solid: withBody(K.hood) },
  kidCoat: { f: K.coat, b: [-0.47, -0.012, -0.22, 0.47, 1.1, 0.22], s: 0.0042, n: 8600, solid: withBody(K.coat) }, kidLunch: { f: K.lunch, b: [-0.15, -0.03, -0.19, 0.15, 0.19, 0.13], s: 0.003, n: 2600, solid: withFace(K.lunch) }, kidMask: { f: K.mask, b: [-0.1, -0.1, -0.03, 0.1, 0.03, 0.12], s: 0.0019, n: 2600 },
  kidBag: { f: K.bag, b: [-0.15, 0.66, -0.26, 0.15, 1.06, 0.13], s: 0.0032, n: 3200 },
  kidSmile: { f: K.smile, b: HB, s: 0.0017, n: 7600 }, kidLaugh: { f: K.laugh, b: HB, s: 0.0017, n: 8400 },
  hairShort: { f: HAIR.short, b: HH, s: 0.0019, n: 10500, solid: withFace(HAIR.short) }, hairPart: { f: HAIR.part, b: HH, s: 0.0019, n: 10500, solid: withFace(HAIR.part) }, hairBob: { f: HAIR.bob, b: [-0.155, -0.16, -0.155, 0.155, 0.17, 0.13], s: 0.0019, n: 10500, solid: withFace(HAIR.bob) },
  hairTail: { f: HAIR.tail, b: [-0.15, -0.2, -0.235, 0.15, 0.17, 0.13], s: 0.0019, n: 11000, solid: withFace(HAIR.tail) }, hairTwin: { f: HAIR.twin, b: [-0.19, -0.29, -0.14, 0.19, 0.17, 0.13], s: 0.002, n: 12000, solid: withFace(HAIR.twin) }, hairUnder: { f: HAIR.under, b: HH, s: 0.002, n: 5500, solid: withFace(HAIR.under) },
  kidGlasses: { f: K.glasses, b: [-0.105, -0.045, -0.035, 0.105, 0.022, 0.112], s: 0.0016, n: 1800 },
  kidCap: { f: K.cap, b: [-0.13, 0.01, -0.14, 0.13, 0.17, 0.18], s: 0.0028, n: 1800, solid: withFace(K.cap) }, tieTail: { f: K.tieTail, b: [-0.04, 0.02, -0.15, 0.04, 0.1, -0.09], s: 0.0022, n: 600 }, tieTwin: { f: K.tieTwin, b: [-0.15, -0.09, -0.09, 0.15, 0.01, 0], s: 0.0026, n: 1000 }
};
