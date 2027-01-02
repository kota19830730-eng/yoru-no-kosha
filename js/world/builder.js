// 階の データ（floor3.js など）から 3D の形を 組み立てる。同じ材質の箱は 1つに まとめて 軽くする。
import * as THREE from 'three';
import * as TX from './textures.js';
import { aged } from './clay.js';
import { setWindows } from './shitsukan.js';
import { place } from './mono.js';
import { useLight } from './hikari.js';
import { createShafts } from './sujihikari.js';
import { MEN, kindOf } from './sozai.js';
import { createOutside } from './outside.js';
import { SHAPES } from '../mysteries/jintai.js';
import { C, H } from './kit.js';
import { furnish, dice } from './kagu.js';
import { createHon, bookMaterial } from './hon.js';

const TILE = { wall: 3, hall: 2, room: 2, ceil: 1, plain: 1 }; // 模様 1まいが 何メートルか

// 箱を ためて 1つの形にする
export function batch(tile = 1) {
  const pos = [], nor = [], uv = [], men = [], col = [], idx = [], c = new THREE.Color(); let kind = 0;
  // 木目は 長い ほうへ 流れる（絵の 木目は たて）
  const grain = (u, v, turn) => { men.push(turn ? v : u, turn ? u : v, kind); };
  const face = (p, n, t) => {
    const i = pos.length / 3, U = t.map(q => q[0]), V = t.map(q => q[1]), turn = kind === MEN.wood && Math.max(...U) - Math.min(...U) > Math.max(...V) - Math.min(...V);
    p.forEach((q, k) => { pos.push(...q); nor.push(...n); uv.push(t[k][0] / tile, t[k][1] / tile); grain(t[k][0] + p[0][0] * 0.37 * (kind === MEN.wood), t[k][1], turn); col.push(c.r, c.g, c.b); });
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  // 角の まるい 箱：かど 8つに、3つの 面の 点を 1つずつ。面と 面の あいだは なめらかに つなぐ
  function soft(m, h, r) {
    const at = pos.length / 3, id = (s, k) => at + ((s[0] > 0) * 4 + (s[1] > 0) * 2 + (s[2] > 0)) * 3 + k, S = [-1, 1], P = [];
    for (const a of S) for (const b of S) for (const e of S) for (let k = 0; k < 3; k++) { const s = [a, b, e], p = s.map((q, i) => m[i] + q * (h[i] - (i === k ? 0 : r))), n = [0, 0, 0]; n[k] = s[k]; P.push(p); pos.push(...p); nor.push(...n); uv.push(p[(k + 1) % 3] / tile, p[(k + 2) % 3] / tile); grain(p[(k + 1) % 3] + m[k] * 0.37, p[(k + 2) % 3], kind === MEN.wood && h[(k + 1) % 3] > h[(k + 2) % 3]); col.push(c.r, c.g, c.b); }
    const put = (i, j, k) => { const [A, B, D] = [i, j, k].map(q => P[q - at]), u = B.map((q, n) => q - A[n]), v = D.map((q, n) => q - A[n]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], o = A.map((q, n) => (q + B[n] + D[n]) / 3 - m[n]); f[0] * o[0] + f[1] * o[1] + f[2] * o[2] > 0 ? tri(i, j, k) : tri(i, k, j); };
    const quad = (i, j, k, l) => { put(i, j, k); put(i, k, l); };
    for (let k = 0; k < 3; k++) for (const a of S) { const u = (k + 1) % 3, v = (k + 2) % 3, q = (x, y) => { const s = [0, 0, 0]; s[k] = a; s[u] = x; s[v] = y; return s; }; quad(id(q(-1, -1), k), id(q(1, -1), k), id(q(1, 1), k), id(q(-1, 1), k)); // 面
      for (const b of S) { const s = e => { const t = [0, 0, 0]; t[k] = a; t[u] = b; t[v] = e; return t; }; quad(id(s(-1), k), id(s(1), k), id(s(1), u), id(s(-1), u)); } } // ふち（12本）
    for (const a of S) for (const b of S) for (const e of S) { const s = [a, b, e]; put(id(s, 0), id(s, 1), id(s, 2)); } // かど
  }
  const tri = (a, b, d) => idx.push(a, b, d);
  return {
    // r＝角の まるみ（m）。本物の 家具の 角は とがって いない ので、光が すっと のる
    box([x0, y0, z0, x1, y1, z1], hex = 0xffffff, r = 0, men) {
      c.setHex(hex); kind = men ?? kindOf(hex); r = Math.min(r, Math.min(x1 - x0, y1 - y0, z1 - z0) * 0.3);
      if (r > 0.0012) { soft([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [(x1 - x0) / 2, (y1 - y0) / 2, (z1 - z0) / 2], r); return this; }
      face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[-z1, y0], [-z0, y0], [-z0, y1], [-z1, y1]]);
      face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
      face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]]);
      face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]]);
      face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
      return this;
    },
    // 鉄の パイプ：a から b まで。n＝何角か
    pipe(a, b, r, hex = 0xffffff, n = 8) {
      c.setHex(hex); kind = kindOf(hex); const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), len = d.length(), w = d.clone().normalize(), u = new THREE.Vector3(Math.abs(w.y) > 0.9 ? 1 : 0, Math.abs(w.y) > 0.9 ? 0 : 1, 0).cross(w).normalize(), v = w.clone().cross(u), at = pos.length / 3;
      for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, q = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)); for (const k of [0, 1]) { const p = A.clone().addScaledVector(d, k).addScaledVector(q, r); pos.push(p.x, p.y, p.z); nor.push(q.x, q.y, q.z); uv.push(i / n, k * len); grain(i / n * r * 6.28, k * len); col.push(c.r, c.g, c.b); } }
      for (let i = 0; i < n; i++) { const o = at + i * 2; idx.push(o, o + 2, o + 1, o + 1, o + 2, o + 3); } return this;
    },
    // たれた 布。ひだは 上で 細かく、下で ゆるむ。z0〜z1 の あいだで なみうつ
    cloth([x0, y0, z0, x1, y1, z1], hex, n = Math.round((x1 - x0) / 0.06)) {
      c.setHex(hex); kind = MEN.cloth; const at = pos.length / 3, nx = n * 8, ny = 10, zc = (z0 + z1) / 2, amp = (z1 - z0) / 2 * 0.85, seed = x0 * 7.3, f = (i, j) => { const u = i / nx, v = j / ny, w = u * n * Math.PI * 2 + Math.sin(u * 9 + seed) * 0.9 + Math.sin(v * 2.2 + seed) * 0.35, a = amp * (0.55 + 0.45 * v) * (0.75 + 0.25 * Math.sin(u * 23 + seed)); return [x0 + (x1 - x0) * u + Math.cos(w) * 0.008 + (u - 0.5) * 0.03 * v, y1 + (y0 - y1) * v, zc + Math.sin(w) * a + Math.sin(v * 5 + u * 7 + seed) * 0.004]; };
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = f(i, j), a = f(i + 0.05, j), b = f(i, j + 0.05), u = a.map((q, k) => q - p[k]), v = b.map((q, k) => q - p[k]), m = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]], l = Math.hypot(...m); pos.push(...p); nor.push(...m.map(q => q / l)); uv.push(i / nx, j / ny); men.push(i / nx * n * 0.14, p[1], kind); const s = 0.82 + 0.18 * Math.sin(i / 8 * Math.PI * 2 + Math.sin(i / nx * 9 + seed) * 0.9); col.push(c.r * s, c.g * s, c.b * s); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = at + j * (nx + 1) + i; idx.push(o, o + nx + 1, o + 1, o + 1, o + nx + 1, o + nx + 2); } return this;
    },
    // まがった 面：f(u, v)＝場所。hex は 数か (u, v) => 数。both＝true うらも 見える・'out' ふくらんだ 形の 外がわだけ
    grid(nu, nv, f, hex = 0xffffff, m = MEN.flat, turn = 0, both = false) {
      kind = m; const P = [], row = nu + 1; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv)); const N = P.map(() => [0, 0, 0]), T = [];
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const q of [[j * row + i, j * row + i + 1, (j + 1) * row + i + 1], [j * row + i, (j + 1) * row + i + 1, (j + 1) * row + i]]) { const [a, b, d] = q.map(k => P[k]), u = b.map((v, k) => v - a[k]), v = d.map((w, k) => w - a[k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (Math.hypot(...n) < 1e-12) continue; T.push(q); for (const k of q) for (let e = 0; e < 3; e++) N[k][e] += n[e]; }
      const same = {}; P.forEach((p, k) => { const key = p.map(v => Math.round(v * 2e4)).join(), i = k % row; if (i && i < nu) return; (same[key] ||= []).push(k); }); for (const L of Object.values(same)) if (L.length > 1) { const n = [0, 1, 2].map(e => L.reduce((t, k) => t + N[k][e], 0)); for (const k of L) N[k] = n; } // つなぎ目も なめらかに
      if (both === 'out') { const C = [0, 1, 2].map(e => P.reduce((t, p) => t + p[e], 0) / P.length); let q = 0; P.forEach((p, k) => { for (let e = 0; e < 3; e++) q += N[k][e] * (p[e] - C[e]); }); both = false; turn = q < 0 ? 1 : 0; }
      for (const side of both ? [1, -1] : [turn ? -1 : 1]) { const at = pos.length / 3; P.forEach((p, k) => { const l = Math.hypot(...N[k]) || 1, u = k % row / nu, v = (k / row | 0) / nv; c.setHex(typeof hex === 'function' ? hex(u, v) : hex); pos.push(...p); nor.push(N[k][0] / l * side, N[k][1] / l * side, N[k][2] / l * side); uv.push(u, v); men.push(p[0] + p[2], p[1] + p[2] * 0.3, kind); col.push(c.r, c.g, c.b); }); for (const [a, b, d] of T) side > 0 ? idx.push(at + a, at + b, at + d) : idx.push(at + a, at + d, at + b); } return this;
    },
    // ろくろ：P＝[半けい, 高さ]… 下から 上へ
    lathe([x, y, z], P, hex = 0xffffff, n = 14, m = MEN.flat) {
      for (let k = 0; k < P.length - 1; k++) { const [r0, h0] = P[k], [r1, h1] = P[k + 1], l = Math.hypot(r1 - r0, h1 - h0) || 1, ny = -(r1 - r0) / l, nr = (h1 - h0) / l, at = pos.length / 3; c.setHex(hex); kind = m; // 1だんごとに 角を たてる（ゆるい 所は つなぐ）
        const nb = q => { const a = P[q], b = P[q + 1]; if (!a || !b) return null; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; }, mix = q => { const o = nb(q); return o && o[0] * nr + o[1] * ny > 0.55 ? [nr + o[0], ny + o[1]] : [nr, ny]; }, A = mix(k - 1), B = mix(k + 1);
        for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, cs = Math.cos(t), sn = Math.sin(t); for (const [r, h, q] of [[r0, h0, A], [r1, h1, B]]) { const d = Math.hypot(...q); pos.push(x + cs * r, y + h, z + sn * r); nor.push(cs * q[0] / d, q[1] / d, sn * q[0] / d); uv.push(i / n, h); men.push(t * r, h, kind); col.push(c.r, c.g, c.b); } }
        for (let i = 0; i < n; i++) { const o = at + i * 2; idx.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } return this;
    },
    ball([x, y, z], [a, b, d], hex = 0xffffff, n = 10, m = MEN.flat) { const k = Math.max(4, Math.round(n * 0.6)); return this.grid(n, k, (u, v) => { const t = u * Math.PI * 2, p = v * Math.PI, s = v === 0 || v === 1 ? 0 : Math.sin(p); return [x + Math.cos(t) * s * a, y - Math.cos(p) * b, z + Math.sin(t) * s * d]; }, hex, m, 1); },
    disc([x, y, z], way, r, hex, n = 14) { return this.grid(n, 1, (u, v) => { const t = u * Math.PI * 2, a = Math.cos(t) * r * v, b = Math.sin(t) * r * v; return way === 'y' ? [x + a, y, z + b] : [x, y + a, z + b]; }, hex, MEN.flat, 0, true); },
    // 輪 A と 輪 B の あいだの 帯（ピアノの がわ）。way 1＝外むき・-1＝内むき・0＝上むき
    strip(A, B, hex, O, way) { c.setHex(hex); kind = MEN.flat; const n = A.length, at = pos.length / 3, N = A.map((p, i) => { const a = A[(i + n - 1) % n], b = A[(i + 1) % n], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; let q = [dz / l, 0, -dx / l]; if (q[0] * (p[0] - O[0]) + q[2] * (p[2] - O[2]) < 0) q = q.map(v => -v); return way ? q.map(v => v * way) : [0, 1, 0]; }); for (let i = 0; i < n; i++) for (const p of [A[i], B[i]]) { pos.push(...p); nor.push(...N[i]); uv.push(0, 0); men.push(p[0], p[2], kind); col.push(c.r, c.g, c.b); } for (let i = 0; i < n; i++) { const a = at + i * 2, b = at + ((i + 1) % n) * 2, P = k => pos.slice(k * 3, k * 3 + 3), u = P(b).map((v, k) => v - P(a)[k]), v = P(a + 1).map((w, k) => w - P(a)[k]), x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], q = N[i]; x[0] * q[0] + x[1] * q[1] + x[2] * q[2] > 0 ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); } return this; },
    // 輪の 中を うめる 板（上むき 1・下むき -1）。へこんだ 所の ある 形も よい
    fan(A, hex, way) { c.setHex(hex); kind = MEN.flat; const at = pos.length / 3; for (const p of A) { pos.push(...p); nor.push(0, way, 0); uv.push(0, 0); men.push(p[0], p[2], kind); col.push(c.r, c.g, c.b); } for (const [a, b, d] of THREE.ShapeUtils.triangulateShape(A.map(p => new THREE.Vector2(p[0], p[2])), [])) { const [p, q, r] = [A[a], A[b], A[d]], up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); up * way > 0 ? idx.push(at + a, at + b, at + d) : idx.push(at + a, at + d, at + b); } return this; },
    size: () => idx.length,
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('men', new THREE.Float32BufferAttribute(men, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      return g;
    }
  };
}

// x を W - x に うつして 描く（4階は 3階の かがみ）
function mirrored(b, W) { const P = ([x, y, z]) => [W - x, y, z]; const o = { box: ([a, y0, z0, d, y1, z1], ...r) => (b.box([W - d, y0, z0, W - a, y1, z1], ...r), o), pipe: (p, q, ...r) => (b.pipe(P(p), P(q), ...r), o), lathe: (p, ...r) => (b.lathe(P(p), ...r), o), ball: (p, ...r) => (b.ball(P(p), ...r), o), disc: (p, ...r) => (b.disc(P(p), ...r), o), grid: (nu, nv, f, hex, m, turn = 0, both) => (b.grid(nu, nv, (u, v) => P(f(u, v)), hex, m, turn ? 0 : 1, both), o) }; return o; }
const TOP = 0xc79a63, PIPE = 0x8b939c, DESK_H = 0.7;
function deskGeometry() {
  const b = batch().box([-0.2, 0.675, -0.325, 0.2, DESK_H, 0.325], TOP, 0.009).box([-0.196, 0.66, -0.321, 0.196, 0.677, 0.321], 0x6d5236, 0.003), R = 0.0125, DARK = 0x59616a, CAP = 0x2a2c30;
  b.box([-0.175, 0.535, -0.27, 0.165, 0.543, 0.27], DARK).box([-0.18, 0.535, -0.274, -0.172, 0.655, 0.274], DARK, 0.002).box([-0.175, 0.535, -0.274, 0.16, 0.655, -0.266], DARK).box([-0.175, 0.535, 0.266, 0.16, 0.655, 0.274], DARK); // 引き出し（手前は あいている）
  for (const z of [-0.285, 0.285]) { for (const x of [-0.155, 0.155]) { b.pipe([x, 0.015, z], [x, 0.665, z], R, PIPE); b.pipe([x, 0, z], [x, 0.03, z], R + 0.004, CAP); } b.pipe([-0.155, 0.09, z], [0.155, 0.09, z], R * 0.85, PIPE); b.pipe([-0.155, 0.64, z], [0.155, 0.64, z], R * 0.8, PIPE); }
  b.pipe([-0.155, 0.09, -0.285], [-0.155, 0.09, 0.285], R * 0.85, PIPE); for (const z of [-0.305, 0.305]) { b.pipe([0.02, 0.6, z], [0.02, 0.64, z], 0.0045, PIPE, 5); b.pipe([0.02, 0.602, z], [0.045, 0.602, z], 0.0045, PIPE, 5); } // かばんを かける フック
  return b.build();
}
function chairGeometry() { // 西（黒板）を 向く。せもたれは 東がわ
  const b = batch().box([-0.19, 0.386, -0.19, 0.17, 0.41, 0.19], TOP, 0.008).box([0.142, 0.6, -0.18, 0.162, 0.78, 0.18], TOP, 0.007), R = 0.011, CAP = 0x2a2c30;
  for (const z of [-0.167, 0.167]) { b.pipe([-0.157, 0, z], [-0.157, 0.38, z], R, PIPE); b.pipe([0.177, 0, z], [0.177, 0.765, z], R, PIPE); for (const x of [-0.157, 0.177]) b.pipe([x, 0, z], [x, 0.026, z], R + 0.004, CAP); b.pipe([-0.157, 0.372, z], [0.177, 0.372, z], R, PIPE); b.pipe([-0.157, 0.11, z], [0.177, 0.11, z], R * 0.8, PIPE); }
  b.pipe([0.177, 0.2, -0.167], [0.177, 0.2, 0.167], R * 0.8, PIPE); b.pipe([0.177, 0.765, -0.167], [0.177, 0.765, 0.167], R, PIPE);
  return b.build();
}

// もけいの パーツ。size＝大きさ（m）。前（+z）を 向く
export function partGeometry(name, size, depth = 14) {
  const s = new THREE.Shape(); for (const [c, ...p] of SHAPES[name].path) { const q = p.map((v, i) => i % 2 ? -v : v); if (c === 'M') s.moveTo(...q); else if (c === 'L') s.lineTo(...q); else s.bezierCurveTo(...q); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 2, bevelThickness: 3, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -depth / 2); g.scale(size / 100, size / 100, size / 100); return g;
}

// つや（かいちゅう電とうの てりかえし）と 質感
const SHEEN = { hall: { specular: 0x4a5560, shininess: 46 }, room: { specular: 0x2e241a, shininess: 30 }, plain: { specular: 0x2a2a2c, shininess: 26 } };
const LOOK = { wall: { k: 0.35, men: MEN.wall, peel: 1 }, ceil: { k: 0.5, men: MEN.ceil }, hall: { k: 0.45, men: MEN.hall, gloss: 1, rough: 0.8 }, room: { k: 0.35, men: MEN.board, gloss: 0.9, rough: 0.9 }, plain: { k: 0.25, gloss: 0.2, rough: 1.2 } };
const wood = () => aged(new THREE.MeshPhongMaterial({ vertexColors: true, ...SHEEN.plain }), LOOK.plain);
const CURTAINS = [C.curtain, 0x6f3f3a, 0x7b8f86, 0x6b6a52];
// 本だな。d＝{ w はば, h 高さ, at まえの 面の まん中, n 向き, seed, deep おくゆき }
function books(h, d) { const r = dice(d.seed), step = d.h / 4; for (let k = 0; k < 4; k++) h.row(d.at[0], d.at[1] - d.h / 2 + k * step + 0.0255, d.at[2] - d.w / 2 + 0.01, d.at[2] + d.w / 2 - 0.01, d.n === '+x' ? 1 : -1, (d.deep || 0.22) - 0.02, step - 0.05, r); }
// 天じょうの 蛍光灯：白い かさと 2本の くだ
function lamp(b, [x0, y0, z0, x1, y1, z1]) {
  const z = (z0 + z1) / 2, W = 0xd6d8d2; b.box([x0, y1 - 0.045, z - 0.05, x1, y1, z + 0.05], W, 0.008, MEN.flat).box([x0 - 0.01, y1 - 0.055, z - 0.13, x1 + 0.01, y1 - 0.043, z + 0.13], W, 0.004, MEN.flat);
  for (const s of [-0.075, 0.075]) { b.pipe([x0 + 0.03, y1 - 0.082, z + s], [x1 - 0.03, y1 - 0.082, z + s], 0.0165, 0xf2f2ea, 12); for (const x of [x0, x1 - 0.03]) b.box([x, y1 - 0.105, z + s - 0.022, x + 0.03, y1 - 0.05, z + s + 0.022], 0xbfc2bc, 0.004, MEN.flat); }
}
// 黒板の 下の チョークと 黒板けし
function chalks(b, d) { if (d.n !== '+x') return; const x = d.at[0] + 0.035, y = d.at[1] - d.h / 2 + 0.006, z = d.at[2]; [[-1.5, 0xf2efe6], [-1.41, 0xf2efe6], [-1.28, 0xe3a3a0], [-1.16, 0xe8d98a], [0.9, 0xf2efe6], [1.02, 0xa9c8dc]].forEach(([o, c], i) => b.pipe([x + (i % 2) * 0.012, y, z + o], [x + (i % 3) * 0.008, y, z + o + 0.05 + (i * 7 % 3) * 0.012], 0.0055, c, 7)); for (const o of [-0.5, 1.5]) { b.box([x - 0.022, y - 0.005, z + o, x + 0.022, y + 0.012, z + o + 0.13], 0x3c4f63, 0.004, MEN.cloth).box([x - 0.02, y + 0.012, z + o + 0.004, x + 0.02, y + 0.034, z + o + 0.126], 0xa6533f, 0.006, MEN.flat); } }
// かべの 下の はば木と、腰壁の 上の 木
function trim(b, [x0, , z0, x1, y1, z1]) {
  const t = 0.014, W = 0x5d4330, alongX = x1 - x0 > z1 - z0; if (Math.max(x1 - x0, z1 - z0) < 0.2) return;
  for (const [p, q, d] of [[0, 0.1, t], ...(y1 > 1.2 ? [[0.985, 1.032, t * 1.5]] : [])]) for (const s of [0, 1]) b.box(alongX ? [x0, p, s ? z1 : z0 - d, x1, q, s ? z1 + d : z0] : [s ? x1 : x0 - d, p, z0, s ? x1 + d : x0, q, z1], W, 0.004, MEN.wood);
}
// おりた シャッター：まるみの ある 鉄の 板が つながった かべ。x＝いちばん 出た 所、n＝手前の 向き（±1）
const RIB = 0.082, STEEL = new THREE.Color(0x7f8d9c), RUST = new THREE.Color(0x6a4630);
function shutterGeo(x, n, z0, z1, y1) {
  const rows = [], N = Math.round(y1 / RIB); for (let i = 0; i < N; i++) for (const [q, d] of [[0, -0.016], [0.05, -0.016], [0.1, -0.006], [0.24, -0.0015], [0.42, 0], [0.6, -0.001], [0.78, -0.004], [0.9, -0.009], [0.96, -0.016], [1, -0.016]]) rows.push([(i + q) * RIB, d, i, q]);
  const Z = 9, pos = [], col = [], men = [], idx = [], c = new THREE.Color(), rnd = k => { const s = Math.sin(k * 91.7 + 3.1) * 43758.5; return s - Math.floor(s); };
  rows.forEach(([y, d, i, q]) => { for (let k = 0; k < Z; k++) { const z = z0 + (z1 - z0) * k / (Z - 1), low = Math.max(0, 1 - y / 0.5), bow = Math.exp(-((z - 1.15) ** 2 * 9 + (y - 0.75) ** 2 * 14)) * 0.010; pos.push(x + n * (d - bow), y, z); c.copy(STEEL).multiplyScalar(0.92 + rnd(i) * 0.14).lerp(RUST, Math.min(0.55, low * 0.34 * (0.5 + rnd(i * 7 + k)) + (q < 0.06 || q > 0.95 ? 0.20 : 0))); if (q < 0.06 || q > 0.95) c.multiplyScalar(0.5); col.push(c.r, c.g, c.b); men.push(z, y, MEN.metal); } });
  for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < Z - 1; k++) { const a = j * Z + k, b = a + 1, e = a + Z, g = e + 1; n < 0 ? idx.push(a, b, e, b, g, e) : idx.push(a, e, b, b, e, g); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setAttribute('men', new THREE.Float32BufferAttribute(men, 3)); G.setIndex(idx); G.computeVertexNormals(); return G;
}
// まん中の 取っ手と 下の 横木（いっしょに 上がる）・両はしの レール（うごかない）
const X2 = (x, n, a, b) => [x + n * a, x + n * b].sort((p, q) => p - q);
function shutterBar(b, x, n, z0, z1) { const box = (a, e, y0, y1, p, q, c) => { const [u, v] = X2(x, n, a, e); b.box([u, y0, p, v, y1, q], c, 0.004, MEN.metal); }; box(-0.012, 0.012, 0.005, 0.085, z0, z1, 0x56616c); box(-0.01, 0.014, 0, 0.018, z0, z1, 0x24272b); const m = (z0 + z1) / 2; for (const d of [-0.5, 0.5]) { box(0.01, 0.034, 0.036, 0.058, m + d - 0.075, m + d + 0.075, 0x2c3138); } box(0.0, 0.016, 0.70, 0.80, m - 0.055, m + 0.055, 0x4a545e); box(0.014, 0.022, 0.735, 0.765, m - 0.014, m + 0.014, 0x1c1f23); }
function shutterRail(b, x, n, z0, z1, y1) { for (const [a, e] of [[z0 - 0.03, z0 + 0.035], [z1 - 0.035, z1 + 0.03]]) { const [u, v] = X2(x, n, -0.05, 0.022); b.box([u, 0, a, v, y1, e], 0x4d5863, 0.004, MEN.metal); } }
// はり紙：下の かどが すこし めくれる
function paper(d) { if (!['poster', 'paper', 'record', 'kashi', 'eyechart'].includes(d.kind)) return new THREE.PlaneGeometry(d.w, d.h); const g = new THREE.PlaneGeometry(d.w, d.h, 10, 12), p = g.attributes.position, k = (Math.abs(d.at[0] * 3.7 + d.at[2] * 5.1) % 1) * 2 - 1; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / d.w * 2, v = -p.getY(i) / d.h * 2; p.setZ(i, 0.0015 + 0.0035 * (1 - u * u) * (0.6 + 0.4 * v) + Math.max(0, u * Math.sign(k || 1) * 0.5 + v * 0.5 - 0.62) ** 1.6 * 0.085); } g.computeVertexNormals(); return g; }
const TURN = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

export function buildFloor(data, level = 3) {
  const root = new THREE.Group(), trash = [];
  const keep = o => { trash.push(o); return o; };
  const add = (geo, mat) => { const m = new THREE.Mesh(keep(geo), mat); root.add(m); return m; };

  // 壁・床・小物
  const groups = {}; let honM = null; const honMat = () => honM ||= keep(bookMaterial());
  setWindows(data); useLight(level); // まどの 場所と、回りこむ 光
  const sheet = batch(), fit = groups.plain = batch(); let rail = null;
  for (const o of data.boxes) {
    const [x0, y0, z0, x1, y1, z1] = o.b; if (o.off) continue; // off＝光の 計算だけに つかう（形は kagu が 作る）
    if (o.m === 'plain' && CURTAINS.includes(o.c) && y1 - y0 > 1 && x1 - x0 > 0.2) { sheet.cloth(o.b, o.c === C.curtain ? 0xd8cfb4 : o.c); if (rail && x0 - rail[3] < 2.4 && x0 > rail[3] && Math.abs(z0 - rail[2]) < 0.1) { fit.pipe([rail[0] - 0.06, y1 + 0.012, (z0 + z1) / 2], [x1 + 0.06, y1 + 0.012, (z0 + z1) / 2], 0.011, 0x8d949e); rail = null; } else rail = o.b; continue; } // カーテンと レール
    if (o.c === C.lamp && o.m === 'plain' && y1 === H) { lamp(fit, o.b); continue; }
    (groups[o.m] ||= batch(TILE[o.m])).box(o.b, o.c, o.m === 'plain' ? 0.007 : 0, { wall: MEN.wall, hall: MEN.hall, room: MEN.board, ceil: MEN.ceil }[o.m]);
    if (o.m === 'wall' && y0 === 0) trim(fit, o.b);
  }
  for (const o of data.pipes || []) fit.pipe(o.a, o.b, o.r, o.c, 10);
  for (const q of data.shutters || []) { shutterRail(fit, q.x, q.n, q.z0, q.z1, q.y1); if (!q.door) { shutterBar(fit, q.x, q.n, q.z0, q.z1); add(shutterGeo(q.x, q.n, q.z0, q.z1, q.y1), keep(aged(new THREE.MeshPhongMaterial({ vertexColors: true }), { k: 0.5, gloss: 0.5, rough: 1.2 }))); } }
  // 家具と 小物（kagu.js）
  // 家具は 場所ごと（x で 6m ずつ）に 分けて 1つに まとめる。遠い 所の ものは update で かくす
  const tuya = batch(), glassy = batch(), hon = createHon(), zones = new Map(), M = data.mirror, zone = x => { const k = Math.floor(x / 6); if (!zones.has(k)) { const z = { w: batch(), t: batch(), p: batch(), c: batch(), g: glassy, h: createHon() }; if (M) z.mir = { w: mirrored(z.w, M), t: mirrored(z.t, M), c: mirrored(z.c, M), h: z.h2 = createHon(([x, y, z]) => [M - x, y, z]) }; zones.set(k, z); } return zones.get(k); }, where = q => q.x ?? q.px ?? q.ex ?? q.x0 ?? (q.b ? q.b[0] : q.at ? q.at[0] : q.list ? q.list[0][0] : { counter: 20, arttable: 6.5 }[q.k] ?? 0);
  for (const q of data.kagu || []) furnish(zone(where(q)), [q]); for (const q of data.kaguMir || []) furnish(zone(M - where(q)).mir, [q]);
  for (const d of data.decals) if (d.kind === 'books') books(hon, d); else if (d.kind === 'board') chalks(fit, d); else if (d.kind === 'clock') { const X = d.at[0], s = d.n === '-x' ? -1 : 1, R = d.w / 2; let p = null; for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, q = [X + s * 0.004, d.at[1] + Math.sin(a) * R, d.at[2] + Math.cos(a) * R]; if (p) fit.pipe(p, q, 0.014, 0x4a4f57, 8); p = q; } } else if (d.pins) for (const [u, v] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) { if (d.pins > 1 && u > 0 && v < 0) continue; const a = (d.w / 2 - 0.022) * u, y = d.at[1] + (d.h / 2 - 0.022) * v, n = d.n, e = 0.006, P = k => n[1] === 'z' ? [d.at[0] + a, y, d.at[2] + k] : [d.at[0] + (n[0] === '+' ? k : -k), y, d.at[2] + a]; tuya.pipe(P(0.002), P(0.009), 0.0065, [0xa8352c, 0x2f5a8a, 0xb9a040][(Math.abs(u * 2 + v + d.at[0] * 7) | 0) % 3], 9); tuya.ball(P(0.009), [e, e, e], 0xb8463c, 7); }
  for (const [name, b] of Object.entries(groups)) {
    const map = TX.surfaces[name] ? keep(TX.surfaces[name]()) : null;
    const opt = { map, vertexColors: true }; if (name === 'room') opt.color = new THREE.Color(0.30, 0.148, 0.060); // 床板の もとの 色
    const m = add(b.build(), keep(aged(name === 'wall' || name === 'ceil' ? new THREE.MeshLambertMaterial(opt) : new THREE.MeshPhongMaterial({ ...opt, ...SHEEN[name] }), LOOK[name]))); m.name = name; // 名前は cast.js が 使う
  }

  const MAT = { w: () => aged(new THREE.MeshPhongMaterial({ vertexColors: true, ...SHEEN.plain }), LOOK.plain), t: () => new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x6a6f74, shininess: 64 }), p: () => aged(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x9aa0a8, shininess: 120 }), { k: 0.06, gloss: 0.9, rough: 0.5 }), c: () => aged(new THREE.MeshLambertMaterial({ vertexColors: true }), { k: 0.15, men: MEN.cloth }) }, mats = {}, far = [];
  const mine = (b, k) => { const m = add(b.build(), k === 'h' ? honMat() : mats[k] ||= keep(MAT[k]())); m.name = 'kagu'; m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox; far.push({ m, at: [[q.min.x, q.min.z, q.max.x, q.max.z]] }); };
  for (const z of zones.values()) for (const k of ['w', 't', 'p', 'c', 'h', 'h2']) if (z[k] && z[k].size()) mine(z[k], k === 'h2' ? 'h' : k); if (tuya.size()) mine(tuya, 't'); if (hon.size()) mine(hon, 'h');
  if (rail || sheet.size()) { const m = add(sheet.build(), keep(aged(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { k: 0.2, men: MEN.cloth }))); m.name = 'curtain'; }

  // とびら（game.js の t：0＝しまっている、1＝開いている）
  const doorMat = keep(wood()), leaves = data.doors.flatMap(d => d.leaves.map(l => {
    const b = batch(), q = l.clip && (data.shutters || []).find(q => q.door === d.id); if (q) { const clip = { clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), l.clip)] }; shutterBar(b, q.x, q.n, q.z0, q.z1); const m = add(shutterGeo(q.x, q.n, q.z0, q.z1, q.y1), keep(aged(new THREE.MeshPhongMaterial({ vertexColors: true, ...clip }), { k: 0.5, gloss: 0.5, rough: 1.2 }))); m.add(new THREE.Mesh(keep(b.build()), keep(aged(new THREE.MeshPhongMaterial({ vertexColors: true, ...clip }), { k: 0.4 })))); return { d, l, m }; }
    const h = createHon(); for (const p of l.parts) if (p.hon !== undefined) { const [x0, y0, z0, x1, y1, z1] = p.b; h.put([x1, y0, (z0 + z1) / 2], [1, 0, 0], [0, 1, 0], [0, 0, 1], z1 - z0, y1 - y0, x1 - x0, p.hon, p.dye); } else b.box(p.b, p.c, 0.005);
    // clip＝この 高さより 上は 見えない（シャッターが まき上がる）
    const mat = l.clip ? keep(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), l.clip)] })) : doorMat;
    const m = add(b.build(), mat); if (h.size()) m.add(new THREE.Mesh(keep(h.build()), honMat())); return { d, l, m };
  }));

  // 拾う物。ときどき 小さく 光って 場所を 知らせる（1.8秒に 1回・ゆっくり）
  const glint = keep(TX.glint()), found = data.things.filter(t => t.item).map(t => {
    const g = new THREE.Group(), b = t.b, cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; g.position.set(cx, b[1], cz); root.add(g);
    if (t.item === 'key') {
      const brass = keep(new THREE.MeshLambertMaterial({ color: 0xe0b04a, emissive: 0x3a2706 }));
      const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(0.03, 0.008, 6, 18)), brass); ring.rotation.x = Math.PI / 2; ring.position.set(-0.045, 0.012, 0); g.add(ring);
      const k = batch(); k.box([-0.015, 0.006, -0.006, 0.09, 0.018, 0.006]).box([0.06, 0.006, 0.006, 0.07, 0.018, 0.028]).box([0.078, 0.006, 0.006, 0.088, 0.018, 0.022]); g.add(new THREE.Mesh(keep(k.build()), brass));
      const tag = batch().box([-0.15, 0.002, -0.022, -0.075, 0.01, 0.022], 0xe9e3cf); g.add(new THREE.Mesh(keep(tag.build()), doorMat));
      g.rotation.y = 0.5;
    } else if (t.item === 'part') {
      const m = new THREE.Mesh(keep(partGeometry(t.part, 0.17)), keep(new THREE.MeshLambertMaterial({ color: t.color || SHAPES[t.part].color, emissive: t.color || SHAPES[t.part].color, emissiveIntensity: 0.16 })));
      m.position.y = 0.09; m.rotation.set(-0.35, t.at === 'piano' ? 1.3 : t.at === 'shelf' ? -1.2 : t.at === 'song' ? -1 : t.at === 'locker' || t.at === 'exit' ? -0.6 : 0.3, 0); if (t.at === 'piano') { m.position.y = 0.03; m.rotation.x = -1.3; m.rotation.y = 0; } g.add(m);
    } else if (t.item === 'note') {
      const k = batch().box([-0.09, 0, -0.125, 0.09, 0.018, 0.125], 0x3f6f8c).box([-0.05, 0.018, -0.07, 0.05, 0.02, -0.02], 0xeee6cc).box([-0.09, 0, -0.125, -0.07, 0.02, 0.125], 0x22303c);
      const m = new THREE.Mesh(keep(k.build()), doorMat); m.rotation.y = -1.2; g.add(m);
    } else if (t.item === 'cloth') { /* 形は frights.js の curtainView */
    } else if (t.item === 'pillow') { // 四角い ふっくらした まくら。すみに 赤い ししゅう
      const q = keep(new THREE.SphereGeometry(1, 20, 12)), p = q.attributes.position, f = n => Math.sign(n) * Math.abs(n) ** 0.55;
      for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)), z = f(p.getZ(i)); p.setXYZ(i, x * 0.2, p.getY(i) * 0.062 * (1 - 0.5 * Math.max(Math.abs(x), Math.abs(z)) ** 4) + 0.06, z * 0.15); } q.computeVertexNormals();
      g.add(new THREE.Mesh(q, keep(new THREE.MeshLambertMaterial({ color: 0xcfc6b0, emissive: 0x14120e })))); g.rotation.y = 0.35;
    } else if (t.item === 'brush') {
      const k = batch().box([-0.14, 0.002, -0.007, 0.06, 0.016, 0.007], 0x8a4a2c).box([0.06, 0, -0.009, 0.095, 0.018, 0.009], 0xa9aeb2).box([0.095, 0.001, -0.008, 0.13, 0.017, 0.008], 0x2f4f86).box([0.13, 0.005, -0.004, 0.148, 0.013, 0.004], 0x2f4f86); g.add(new THREE.Mesh(keep(k.build()), doorMat)); g.rotation.y = 0.4;
    } else if (t.item === 'leaf') { // 四つ葉：ハートの はっぱ 4まいと くき
      const q = new THREE.Shape(); q.moveTo(0, 0); q.bezierCurveTo(-0.02, 0.03, -0.055, 0.045, -0.045, 0.078); q.bezierCurveTo(-0.035, 0.1, -0.008, 0.098, 0, 0.076); q.bezierCurveTo(0.008, 0.098, 0.035, 0.1, 0.045, 0.078); q.bezierCurveTo(0.055, 0.045, 0.02, 0.03, 0, 0); const geo = keep(new THREE.ShapeGeometry(q, 6)), green = keep(new THREE.MeshLambertMaterial({ color: 0x6fae5a, emissive: 0x2c5a26, side: THREE.DoubleSide }));
      for (let i = 0; i < 4; i++) { const h = new THREE.Group(), m = new THREE.Mesh(geo, green); m.rotation.x = -Math.PI / 2 + 0.3; h.rotation.y = i * Math.PI / 2 + 0.5; h.position.y = 0.02; h.add(m); g.add(h); }
      const stem = new THREE.Mesh(keep(batch().box([-0.003, 0.006, 0, 0.003, 0.012, 0.13], 0x4f8a43).build()), doorMat); stem.rotation.y = 0.2; g.add(stem); g.scale.setScalar(1.25);
    } else if (t.item === 'book') {
      const k = createHon().put([0.094, 0.021, -0.13], [1, 0, 0], [0, 0, 1], [0, 1, 0], 0.042, 0.26, 0.19, 29, t.color);
      const m = new THREE.Mesh(keep(k.build()), honMat()); m.add(new THREE.Mesh(keep(batch().box([-0.05, 0.042, -0.07, 0.04, 0.0428, 0.03], 0xe4dabb, 0, MEN.flat).build()), doorMat)); m.rotation.y = t.turn || 0.7; g.add(m);
    } else {
      const p = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.22, 0.29)), keep(new THREE.MeshLambertMaterial({ map: keep(t.item === 'card' ? TX.card() : TX.sheet()), emissive: 0x1c1a14, transparent: true, side: THREE.DoubleSide })));
      p.rotation.set(-Math.PI / 2, 0, 0.25); p.position.y = 0.008; g.add(p);
    }
    const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glint, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); s.position.y = t.item === 'part' ? 0.12 : 0.05; g.add(s);
    return { t, g, s };
  });

  // つくえ・いす。flip＝さかさまに して、下の つくえに のせる（天板どうしが 合う）
  const plain = keep(wood()), m4 = new THREE.Matrix4(), turn = new THREE.Matrix4().makeRotationX(Math.PI), about = new THREE.Matrix4().makeRotationY(Math.PI);
  const many = (geo, list) => {
    if (!list.length) { geo.dispose(); return; }
    const im = new THREE.InstancedMesh(keep(geo), plain, list.length);
    list.forEach((o, i) => {
      m4.makeTranslation(o.x, o.flip ? DESK_H * 2 : 0, o.z); if (o.flip) m4.multiply(turn); if (o.turn) m4.multiply(about);
      im.setMatrixAt(i, m4);
    });
    im.computeBoundingSphere(); keep(im); root.add(im); return im;
  };
  many(deskGeometry(), data.desks);
  const chairs = many(chairGeometry(), data.chairs), decals = []; // 目を はなすと 変わる（utsuroi.js）

  // はり紙・黒板・名ふだ
  for (const d of data.decals) { if (d.kind === 'books') { decals.push(null); continue; } // ならびは data.decals と 同じに
    const map = keep(TX.decals[d.kind](d)); if (d.flip) { map.wrapS = THREE.RepeatWrapping; map.repeat.x = -1; } // flip＝かがみの 字
    const mat = keep(d.glow ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map, transparent: !!d.clear, depthWrite: !d.clear }));
    const m = add(d.kind === 'clock' ? new THREE.CircleGeometry(d.w / 2, 28) : paper(d), mat);
    m.position.set(...d.at); m.rotation.y = TURN[d.n]; decals.push(m); if (d.kind === 'board') m.name = 'board' + d.style; else if (d.kind === 'clock') m.name = 'clock';
  }

  // 床に おちる 家具と かべの かげ
  { const [x0, z0, x1, z1] = data.bounds, m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), keep(new THREE.MeshBasicMaterial({ map: keep(TX.floorShade(data, data.bounds, 32)), transparent: true, depthWrite: false, opacity: 0.8 }))); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); }

  // 月あかり（床に おとす 明るい形）
  const glowing = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
  const pp = [], pu = [], pc = [], pi = [];
  data.patches.forEach((p, k) => {
    pp.push(p.x0, 0.006, p.z0, p.x1, 0.006, p.z0, p.x1 + p.skew, 0.006, p.z1, p.x0 + p.skew, 0.006, p.z1);
    pu.push(0, 0, 1, 0, 1, 1, 0, 1);
    const k0 = (data.glass.length > 1 ? 0.12 : 1) * p.power; for (let i = 0; i < 4; i++) pc.push(0.2 * k0, 0.29 * k0, 0.5 * k0); // まどの 形の 月あかりは shitsukan.js が 落とす。ここは ふちの にじみ だけ
    pi.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2));
  pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  pg.setIndex(pi);
  add(pg, keep(new THREE.MeshBasicMaterial({ ...glowing, map: keep(TX.moonPatch()), vertexColors: true, side: THREE.DoubleSide }))).renderOrder = 1;

  // 窓ガラス
  const gb = batch();
  for (const b of data.glass) gb.box(b); if (glassy.size()) add(glassy.build(), keep(new THREE.MeshPhongMaterial({ color: 0xa9c0d0, transparent: true, opacity: 0.13, depthWrite: false, specular: 0xffffff, shininess: 90 }))).renderOrder = 3;
  add(gb.build(), keep(new THREE.MeshPhongMaterial({ color: 0x9db8dc, transparent: true, opacity: 0.12, depthWrite: false, specular: 0xffffff, shininess: 60 }))).renderOrder = 2;

  // まどの 外（校庭と 空）
  const outside = createOutside(data, level); root.add(outside.root);
  const monos = place(root, data.monos, (m, L) => { m.castShadow = m.receiveShadow = true; far.push({ m, at: L.map(o => [o.at[0], o.at[2], o.at[0], o.at[2]]) }); }); // 本物の 道具
  const shafts = createShafts(data); root.add(shafts.mesh); // まどから さす 光の すじ

  let time = 0;
  return { root, chairs, decals,
    update(dt, eye) {
      if (eye) for (const q of far) { let d = 1e9; for (const [a, b, c, e] of q.at) d = Math.min(d, Math.hypot(Math.max(a - eye.x, 0, eye.x - c), Math.max(b - eye.z, 0, eye.z - e))); q.m.visible = d < (q.m.visible ? 15 : 14); } // 14m より 遠い 小物は 暗くて 見えない
      time += dt; outside.update(dt); shafts.update(time);
      for (const { d, l, m } of leaves) { const k = d.t || 0; m.position[d.axis] = l.slide * k * k * (3 - 2 * k); }
      for (const f of found) { f.g.visible = !f.t.gone && !f.t.hidden; const k = Math.pow(Math.max(0, Math.sin(time * 3.5)), 3); f.s.material.opacity = 0.25 + k * 0.75; f.s.scale.setScalar(0.07 + k * 0.13); }
    },
    dispose() { root.removeFromParent(); outside.dispose(); shafts.dispose(); monos.dispose(); for (const o of trash) o.dispose(); } };
}
