// 造形の 道具。きょりの 式（SDF）で 粘土のように 形を 作り、三角形の 形に なおす。外の 素材は 使わない。
const { hypot, abs, min, max, sqrt, sin, cos, floor } = Math, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, mix = (a, b, t) => a + (b - a) * t, step = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// なめらかに くっつける・けずる・かさなりを とる
const join = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, cut = (a, b, k) => -join(-a, b, k), both = (a, b, k) => -join(-a, -b, k);
const ell = (x, y, z, cx, cy, cz, rx, ry, rz) => { x -= cx; y -= cy; z -= cz; const a = hypot(x / rx, y / ry, z / rz), b = hypot(x / rx / rx, y / ry / ry, z / rz / rz); return b < 1e-9 ? -min(rx, ry, rz) : a * (a - 1) / b; };
const cap = (x, y, z, a, b, r0, r1 = r0) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return hypot(px - bx * t, py - by * t, pz - bz * t) - mix(r0, r1, t); };
const path = (x, y, z, pts, k = 0.012) => { let d = 9; for (let i = 0; i < pts.length - 1; i++) { const q = cap(x, y, z, pts[i], pts[i + 1], pts[i][3], pts[i + 1][3]); d = i ? join(d, q, k) : q; } return d; };
const box = (x, y, z, cx, cy, cz, hx, hy, hz, r = 0) => { const a = abs(x - cx) - hx + r, b = abs(y - cy) - hy + r, c = abs(z - cz) - hz + r; return hypot(max(a, 0), max(b, 0), max(c, 0)) + min(max(a, b, c), 0) - r; };
// 折れ線：[[y, r], ...] を なめらかに つなぐ
const curve = (pts, y) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, p] = pts[i - 1], [b, q] = pts[i], t = (y - a) / (b - a), s = i > 1 ? (q - pts[i - 2][1]) / (b - pts[i - 2][0]) : 0, e = i < pts.length - 1 ? (pts[i + 1][1] - p) / (pts[i + 1][0] - a) : 0, w = b - a; return p * (1 + 2 * t) * (1 - t) ** 2 + s * w * t * (1 - t) ** 2 + q * t * t * (3 - 2 * t) + e * w * t * t * (t - 1); } return pts[pts.length - 1][1]; };
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
const noise = (x, y, z) => { const i = floor(x), j = floor(y), k = floor(z); x -= i; y -= j; z -= k; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z); const e = (a, b) => mix(hash(i, j + a, k + b), hash(i + 1, j + a, k + b), x); return mix(mix(e(0, 0), e(1, 0), y), mix(e(0, 1), e(1, 1), y), z); };
const rot = (a, b, t) => [a * cos(t) - b * sin(t), a * sin(t) + b * cos(t)];

// 式 → 面（Surface Nets）
function net(f, [x0, y0, z0, x1, y1, z1], s) {
  const nx = Math.ceil((x1 - x0) / s) + 1, ny = Math.ceil((y1 - y0) / s) + 1, nz = Math.ceil((z1 - z0) / s) + 1, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) V[at(i, j, k)] = i && j && k && i < nx - 1 && j < ny - 1 && k < nz - 1 ? f(x0 + i * s, y0 + j * s, z0 + k * s) : 1;
  const id = new Int32Array(V.length).fill(-1), pos = [], tri = [], C = []; for (let c = 0; c < 8; c++) C.push([c & 1, c >> 1 & 1, c >> 2]); const E = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) E.push([a, a | b]);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const v = C.map(([a, b, c]) => V[at(i + a, j + b, k + c)]); let m = 0; for (let c = 0; c < 8; c++) if (v[c] < 0) m |= 1 << c; if (!m || m === 255) continue;
    let n = 0, p = [0, 0, 0]; for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) p[q] += mix(C[a][q], C[b][q], t); n++; }
    id[at(i, j, k)] = pos.length / 3; pos.push(x0 + (i + p[0] / n) * s, y0 + (j + p[1] / n) * s, z0 + (k + p[2] / n) * s);
  }
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = V[at(i, j, k)] < 0, q = (b, l) => { if (b === a) return; const [p0, p1, p2, p3] = l.map(o => id[at(i - o[0], j - o[1], k - o[2])]); if (a) tri.push(p0, p1, p2, p0, p2, p3); else tri.push(p0, p2, p1, p0, p3, p2); };
    q(V[at(i + 1, j, k)] < 0, [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]]); q(V[at(i, j + 1, k)] < 0, [[0, 0, 0], [0, 0, 1], [1, 0, 1], [1, 0, 0]]); q(V[at(i, j, k + 1)] < 0, [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]]);
  }
  return { pos, tri };
}
const grad = (f, x, y, z, e = 0.0012) => { const a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e), l = hypot(a, b, c) || 1; return [a / l, b / l, c / l, l / 2 / e]; };

// 三角形を へらす（形が かわらない 所から つぶす）
function thin({ pos, tri }, goal) {
  const n = pos.length / 3, Q = new Float64Array(n * 10), T = Int32Array.from(tri), near = Array.from({ length: n }, () => new Set()), alive = new Uint8Array(T.length / 3).fill(1), gone = new Uint8Array(n), ver = new Int32Array(n);
  const plane = (a, b, c) => { const [ax, ay, az, bx, by, bz, cx, cy, cz] = [a, b, c].flatMap(i => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]), ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = hypot(x, y, z) || 1e-12; return [x / l, y / l, z / l, -(x * ax + y * ay + z * az) / l, l]; };
  for (let t = 0; t < alive.length; t++) { const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], [a, b, c, d, w] = plane(...v), q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; for (const i of v) { near[i].add(t); for (let k = 0; k < 10; k++) Q[i * 10 + k] += q[k] * w; } }
  const cost = (a, b, x, y, z) => { const q = k => Q[a * 10 + k] + Q[b * 10 + k]; return q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9); };
  const H = [], up = e => { let i = H.push(e) - 1; while (i) { const p = i - 1 >> 1; if (H[p][0] <= e[0]) break; H[i] = H[p]; i = p; } H[i] = e; }, pop = () => { const r = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return r; };
  const edge = (a, b) => { const A = [0, 1, 2].map(k => pos[a * 3 + k]), B = [0, 1, 2].map(k => pos[b * 3 + k]); let best; for (const t of [0.5, 0, 1]) { const p = A.map((v, k) => mix(v, B[k], t)), c = cost(a, b, ...p); if (!best || c < best[0]) best = [c, p]; } const L = hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); up([best[0] + L * L * L * L * 0.02, a, b, ver[a], ver[b], best[1]]); };
  for (let t = 0; t < alive.length; t++) for (let k = 0; k < 3; k++) { const a = T[t * 3 + k], b = T[t * 3 + (k + 1) % 3]; if (a < b) edge(a, b); }
  let left = alive.length; const ring = i => { const s = new Set(); for (const t of near[i]) for (let k = 0; k < 3; k++) if (T[t * 3 + k] !== i) s.add(T[t * 3 + k]); return s; };
  while (left > goal && H.length) {
    const [, a, b, va, vb, p] = pop(); if (gone[a] || gone[b] || ver[a] !== va || ver[b] !== vb) continue;
    const ra = ring(a), rb = ring(b); let same = 0; for (const i of ra) if (rb.has(i)) same++; if (same !== 2) continue;
    let bad = false; for (const [i, o] of [[a, b], [b, a]]) for (const t of near[i]) { const v = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]]; if (v.includes(o)) continue; const m = plane(...v), s = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]]; for (let k = 0; k < 3; k++) pos[i * 3 + k] = p[k]; const w = plane(...v); for (let k = 0; k < 3; k++) pos[i * 3 + k] = s[k]; if (m[0] * w[0] + m[1] * w[1] + m[2] * w[2] < 0.35 || w[4] < 1e-9) { bad = true; break; } } if (bad) continue;
    for (let k = 0; k < 3; k++) pos[a * 3 + k] = p[k]; for (let k = 0; k < 10; k++) Q[a * 10 + k] += Q[b * 10 + k];
    for (const t of near[b]) { const v = [0, 1, 2].map(k => T[t * 3 + k]); if (v.includes(a)) { alive[t] = 0; left--; for (const i of v) near[i].delete(t); } else { for (let k = 0; k < 3; k++) if (T[t * 3 + k] === b) T[t * 3 + k] = a; near[a].add(t); } }
    gone[b] = 1; ver[a]++; for (const i of ring(a)) edge(a, i);
  }
  const map = new Map(), P = [], I = []; for (let t = 0; t < alive.length; t++) if (alive[t]) for (let k = 0; k < 3; k++) { const i = T[t * 3 + k]; if (!map.has(i)) { map.set(i, map.size); P.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); } I.push(map.get(i)); }
  return { pos: P, tri: I };
}

// 1つの 形を しあげる：面 → へらす → 式の 上に のせる → 法線と すみの 暗さ。solid＝暗さを はかる 形（ほかの 部品も ふくむ）
function bake({ f, b, s = 0.005, n = 5000, solid = f }) {
  const raw = net(f, b, s), m = thin(raw, n), N = m.pos.length / 3, nor = [], ao = [];
  for (let i = 0; i < N; i++) {
    let [x, y, z] = m.pos.slice(i * 3, i * 3 + 3); for (let k = 0; k < 2; k++) { const g = grad(f, x, y, z), d = clamp(f(x, y, z) / max(g[3], 0.5), -s, s); x -= g[0] * d * 0.8; y -= g[1] * d * 0.8; z -= g[2] * d * 0.8; } m.pos.splice(i * 3, 3, x, y, z);
    const g = grad(f, x, y, z, 0.0016); nor.push(g[0], g[1], g[2]); let o = 0, w = 0; for (const [h, k] of [[0.006, 1], [0.014, 1], [0.03, 0.9], [0.06, 0.7], [0.11, 0.45]]) { o += k * clamp(solid(x + g[0] * h, y + g[1] * h, z + g[2] * h) / h); w += k; } ao.push(clamp(o / w * 1.12));
  }
  const lo = [0, 1, 2].map(k => { let v = 1e9; for (let i = k; i < N * 3; i += 3) v = min(v, m.pos[i]); return v; }), hi = [0, 1, 2].map(k => { let v = -1e9; for (let i = k; i < N * 3; i += 3) v = max(v, m.pos[i]); return v; }), size = max(...hi.map((v, k) => v - lo[k]));
  const P = Uint16Array.from(m.pos, (v, i) => Math.round((v - lo[i % 3]) / size * 65535)), A = new Int8Array(N * 4); for (let i = 0; i < N; i++) { for (let k = 0; k < 3; k++) A[i * 4 + k] = Math.round(nor[i * 3 + k] * 127); A[i * 4 + 3] = Math.round(ao[i] * 127); }
  const I = Uint16Array.from(m.tri); if (N > 65535) throw new Error('点が 多すぎる'); const data = Buffer.concat([P, A, I].map(a => Buffer.from(a.buffer))).toString('base64');
  return { from: raw.tri.length / 3, tris: I.length / 3, v: [N, I.length, ...lo.map(v => +v.toFixed(5)), +size.toFixed(5), data] };
}
module.exports = { join, cut, both, ell, cap, path, box, curve, noise, rot, clamp, mix, step, bake };
