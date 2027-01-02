// 音を つくる 道具（node だけで 動く）。録音を 読む → ならべる → ひびきを つける → mp3。
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const R = 44100, TAU = Math.PI * 2;
let seed = 20270102; const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; }, reseed = n => { seed = n; };
// 録音を 読む（はじめの 無音は 切る）→ [左, 右]
function load(file, { from = 0, to = 0, trim = false, af = '' } = {}) {
  const a = ['-v', 'error', ...(from ? ['-ss', String(from)] : []), ...(to ? ['-t', String(to - from)] : []), '-i', file, ...(af ? ['-af', af] : []), '-f', 'f32le', '-ar', String(R), '-ac', '2', '-'], b = execFileSync('ffmpeg', a, { maxBuffer: 1 << 29 }), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length - b.length % 8));
  let n = f.length / 2, s = 0; if (trim) { let p = 0; for (const v of f) p = Math.max(p, Math.abs(v)); while (s < n && Math.abs(f[s * 2]) + Math.abs(f[s * 2 + 1]) < p * 0.02) s++; s = Math.max(0, s - 90); }
  const L = new Float32Array(n - s), Q = new Float32Array(n - s); for (let i = s; i < n; i++) { L[i - s] = f[i * 2]; Q[i - s] = f[i * 2 + 1]; } return [L, Q];
}
// 高さ（Hz）を はかる：にた 形が くりかえす 長さ
function pitch([L, Q], lo = 25, hi = 4500) {
  const N = 16384, at = Math.min(Math.max(0, L.length - N * 2), Math.floor(R * 0.18)), x = new Float32Array(N * 2); for (let i = 0; i < N; i++) x[i] = (L[at + i] || 0) + (Q[at + i] || 0);
  const re = Float64Array.from(x), im = new Float64Array(N * 2); fft(re, im); for (let i = 0; i < N * 2; i++) { re[i] = re[i] ** 2 + im[i] ** 2; im[i] = 0; } fft(re, im, true); const ac = re; let best = 0, tau = 0;
  const norm = t => ac[t] / ac[0] * N / (N - t); let started = false; for (let t = Math.floor(R / hi); t < Math.min(N * 0.8, R / lo); t++) { const v = norm(t); if (v < 0.2) started = true; if (started && v > best * 1.06 && v > norm(t - 1) && v >= norm(t + 1)) { best = v; tau = t; } }
  const [a, b, c] = [norm(tau - 1), norm(tau), norm(tau + 1)]; return tau ? { hz: R / (tau + 0.5 * (a - c) / (a - 2 * b + c || 1)), sure: best } : { hz: 0, sure: 0 };
}
function fft(re, im, inv = false) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= n; l <<= 1) { const a = TAU / l * (inv ? -1 : 1), wr = Math.cos(a), wi = Math.sin(a), h = l >> 1, cr = new Float64Array(h), ci = new Float64Array(h); cr[0] = 1; for (let k = 1; k < h; k++) { cr[k] = cr[k - 1] * wr - ci[k - 1] * wi; ci[k] = cr[k - 1] * wi + ci[k - 1] * wr; }
    for (let i = 0; i < n; i += l) for (let k = 0; k < h; k++) { const u = i + k, v = u + h, x = re[v] * cr[k] - im[v] * ci[k], y = re[v] * ci[k] + im[v] * cr[k]; re[v] = re[u] - x; im[v] = im[u] - y; re[u] += x; im[u] += y; } }
  if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
const convolve = (x, h) => { const B = 1 << Math.ceil(Math.log2(h.length)), N = B * 2, out = new Float32Array(x.length + h.length), hr = new Float64Array(N), hi = new Float64Array(N); hr.set(h); fft(hr, hi); for (let s = 0; s < x.length; s += B) { const re = new Float64Array(N), im = new Float64Array(N); re.set(x.subarray(s, Math.min(x.length, s + B))); fft(re, im); for (let i = 0; i < N; i++) { const a = re[i] * hr[i] - im[i] * hi[i]; im[i] = re[i] * hi[i] + im[i] * hr[i]; re[i] = a; } fft(re, im, true); for (let i = 0; i < N && s + i < out.length; i++) out[s + i] += re[i]; } return out; };
// しずかに 読む 2次フィルター
function biquad(x, type, f, q = 0.707, gain = 0) {
  const w = TAU * f / R, c = Math.cos(w), al = Math.sin(w) / 2 / q, A = 10 ** (gain / 40); let b0, b1, b2, a0, a1, a2;
  if (type === 'lp') { b0 = b2 = (1 - c) / 2; b1 = 1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'hp') { b0 = b2 = (1 + c) / 2; b1 = -1 - c; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'bp') { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; } else if (type === 'pk') { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a1 = -2 * c; a2 = 1 - al / A; }
  else { const s = 2 * Math.sqrt(A) * al, k = type === 'hs' ? 1 : -1; b0 = A * (A + 1 + k * (A - 1) * c + s); b1 = -2 * k * A * (A - 1 + k * (A + 1) * c); b2 = A * (A + 1 + k * (A - 1) * c - s); a0 = A + 1 - k * (A - 1) * c + s; a1 = 2 * k * (A - 1 - k * (A + 1) * c); a2 = A + 1 - k * (A - 1) * c - s; }
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; } return y;
}
const both = (s, f) => s.map(f), filt = (s, ...a) => both(s, x => biquad(x, ...a));
// 速さを かえて 読む（なめらかに つなぐ）。rate 2＝1オクターブ 上
const speed = (s, rate) => both(s, x => { const n = Math.floor((x.length - 4) / rate), y = new Float32Array(Math.max(0, n)); for (let i = 0; i < n; i++) { const p = i * rate, k = Math.floor(p), t = p - k, a = x[k - 1] || 0, b = x[k], c = x[k + 1], d = x[k + 2]; y[i] = b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a))); } return rate > 1.05 ? y : y; });
const fade = (s, a = 0.004, z = 0.02) => both(s, x => { const y = Float32Array.from(x), n = y.length, A = a * R, Z = z * R; for (let i = 0; i < A && i < n; i++) y[i] *= i / A; for (let i = 0; i < Z && i < n; i++) y[n - 1 - i] *= (i / Z) ** 1.4; return y; });
const cut = (s, a, b) => both(s, x => x.slice(Math.floor(a * R), b ? Math.floor(b * R) : undefined)), rev = s => both(s, x => Float32Array.from(x).reverse()), peak = s => Math.max(...s.map(x => { let p = 0; for (const v of x) p = Math.max(p, Math.abs(v)); return p; })), loud = s => { let z = 0; for (const x of s) for (const v of x) z += v * v; return Math.sqrt(z / (s[0].length * 2)); };
const gain = (s, g) => both(s, x => x.map(v => v * g)), norm = (s, p = 0.9) => gain(s, p / (peak(s) || 1));
// 音を ならべる 台。send＝ひびきへ おくる 量
class Mix {
  constructor(sec) { this.n = Math.ceil(sec * R); this.dry = [0, 1].map(() => new Float32Array(this.n)); this.wet = [0, 1].map(() => new Float32Array(this.n)); }
  add(s, t, { vol = 1, pan = 0, send = 0.3 } = {}) { const at = Math.round(t * R), g = [Math.cos((pan + 1) * Math.PI / 4) * 1.414, Math.sin((pan + 1) * Math.PI / 4) * 1.414]; for (let c = 0; c < 2; c++) { const x = s[c] || s[0], k = vol * g[c], d = this.dry[c], w = this.wet[c]; for (let i = Math.max(0, -at); i < x.length && at + i < this.n; i++) { const v = x[i] * k; d[at + i] += v; w[at + i] += v * send; } } return this; }
  out(room, { hp = 32 } = {}) { const r = room ? this.wet.map((x, c) => convolve(x, room[c])) : null; return this.dry.map((x, c) => { const y = Float32Array.from(x); if (r) for (let i = 0; i < y.length; i++) y[i] += r[c][i]; return biquad(y, 'hp', hp); }); }
}
// ひびき：かべからの はね返り → こまかい のこり。高い 音ほど 早く きえる。len＝きえるまでの 秒、size＝部屋の 大きさ
function room({ len = 2.4, size = 1, damp = 3200, pre = 0.012, early = 1 } = {}) {
  reseed(77); const n = Math.floor(len * 1.25 * R), bands = [[0, 400, 1.1], [400, 1500, 1], [1500, damp, 0.72], [damp, 9000, 0.36]];
  return [0, 1].map(c => { const h = new Float32Array(n); for (const [lo, hi, k] of bands) { let x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = (rnd() + rnd() - 1) * Math.exp(-6.9 * i / R / (len * k)) * Math.min(1, i / R / (0.03 * size)); if (lo) x = biquad(x, 'hp', lo); x = biquad(x, 'lp', hi); for (let i = 0; i < n; i++) h[i] += x[i]; }
    for (let e = 0; e < 14; e++) { const t = pre * size * (1 + e * 1.1 + rnd(0, 0.9)) + (c ? rnd(0, 0.0016) : 0), at = Math.floor(t * R), w = 20 + e * 7 | 0, a = early * 0.5 * 0.8 ** e * (rnd() < 0.5 ? -1 : 1); for (let i = 0; i < w && at + i < n; i++) h[at + i] += a * Math.sin(i / w * Math.PI) / w * 9 * rnd(0.6, 1); }
    let z = 0; for (const v of h) z += v * v; const g = 1 / Math.sqrt(z); return h.map(v => v * g); });
}
// 山を なめらかに おさえて mp3 に
function save(file, s, { rms = 0, top = 0.89, q = 4, mono = false } = {}) {
  let g = rms ? rms / loud(s) : top / peak(s); const y = s.map(x => x.map(v => { v *= g; const a = Math.abs(v); return a < top * 0.7 ? v : Math.sign(v) * (top * 0.7 + top * 0.3 * Math.tanh((a - top * 0.7) / (top * 0.3))); }));
  const b = Buffer.alloc(y[0].length * 8); for (let i = 0; i < y[0].length; i++) { b.writeFloatLE(y[0][i], i * 8); b.writeFloatLE((y[1] || y[0])[i], i * 8 + 4); } fs.mkdirSync(path.dirname(file), { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(R), '-ac', '2', '-i', '-', ...(mono ? ['-ac', '1'] : []), '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', String(q), file], { input: b, maxBuffer: 1 << 29 }); return { sec: +(y[0].length / R).toFixed(1), kb: Math.round(fs.statSync(file).size / 1024), peak: +peak(y).toFixed(2), rms: +loud(y).toFixed(3) };
}
module.exports = { R, rnd, reseed, load, pitch, fft, convolve, biquad, filt, both, speed, fade, cut, rev, peak, loud, gain, norm, Mix, room, save };
