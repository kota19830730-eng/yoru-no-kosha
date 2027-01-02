// 本：背の まるい 1さつずつの 形と、背表紙の 絵（32しゅるい＋色を かえられる 4しゅるい）。図書室・先生の つくえ・理科室の たなで つかう。
import * as THREE from 'three';
import { write, rng } from './ink.js';

const COLS = 16, CW = 64, CH = 512, CLOTH = [0x6e2f2a, 0x2c4358, 0x3f5a3c, 0x7a5c2e, 0x4a3550, 0x8a7d62, 0x244a46, 0x8c4a30, 0x39424a, 0xa08f5c, 0x56302c, 0x1f3050, 0xb0a684, 0x6b2436, 0x2f5f6a, 0x54602f];
const TITLES = ['夜の森', '海と空', '星の本', '黒い鳥', '青い石', '虫の国', '校歌', '山の地図', '日の出', '犬と月', '魚のなかま', '夏の夜', '雪の朝', '早口', '学校のひみつ', '木の話', '音楽', 'むかし話', '手品', '水の本', '理科の目', '元気な体', '町の人', '本のむし', '天才ネコ', '火の玉', 'ゆめ', '五月の風', 'なぞなぞ', '友だち', '赤い糸', '川の生き物'];
let art = null;
// 絵は 1まい（1024×1024）：背表紙 16×2。いちばん 右下の 4つは 白っぽい 布（頂点の 色で そめる）
function sheet() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const g = cv.getContext('2d'), r = rng(97), hex = (c, k = 1) => `rgb(${[16, 8, 0].map(s => Math.min(255, (c >> s & 255) * k) | 0).join()})`;
  for (let i = 0; i < 32; i++) {
    const x = (i % COLS) * CW, y = (i / COLS | 0) * CH, dye = i >= 28, c = dye ? 0xc9c6bc : CLOTH[(i * 7 + (i / 16 | 0) * 3) % 16], light = ((c >> 8) & 255) > 120; g.save(); g.beginPath(); g.rect(x, y, CW, CH); g.clip(); g.fillStyle = hex(c); g.fillRect(x, y, CW, CH);
    for (let k = 0; k < 900; k++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.07)'; r() < 0.5 ? g.fillRect(x + r() * CW, y + r() * CH, 1, 2 + r() * 7) : g.fillRect(x + r() * CW, y + r() * CH, 2 + r() * 7, 1); } // 布の 目
    const gold = light && !dye ? '#4a3420' : '#cfae62', pale = light && !dye ? '#33241a' : '#e9dfc2', kind = i % 5, text = [...TITLES[i]], size = Math.min(40, 250 / text.length), band = (p, h, col = gold) => { g.fillStyle = col; g.globalAlpha = 0.85; g.fillRect(x, y + p * CH, CW, h); g.globalAlpha = 1; };
    if (kind === 0) { band(0.07, 4); band(0.095, 10); band(0.80, 10); band(0.84, 4); } else if (kind === 1) { g.fillStyle = '#ded2ae'; g.fillRect(x + 7, y + 0.08 * CH, CW - 14, 0.5 * CH); g.strokeStyle = 'rgba(70,40,20,.55)'; g.lineWidth = 2; g.strokeRect(x + 11, y + 0.08 * CH + 5, CW - 22, 0.5 * CH - 10); } else if (kind === 2) { for (const p of [0.06, 0.27, 0.48, 0.69]) { band(p, 3); band(p + 0.012, 3); } } else if (kind === 3) { g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(x, y, CW, 0.16 * CH); band(0.16, 4); } else { band(0.63, 26, 'rgba(0,0,0,.35)'); band(0.62, 3); band(0.685, 3); }
    g.fillStyle = kind === 1 ? '#2b1a12' : i % 2 ? gold : pale; if (kind === 2) { write(g, text.slice(0, 2).join(''), x + CW / 2, y + CH * 0.385, 34, { seed: i + 3, wild: 0.08, up: true }); } else write(g, text.join(''), x + CW / 2, y + CH * (kind === 3 ? 0.42 : 0.33), size, { seed: i + 3, wild: 0.08, up: true });
    // 図書ラベル
    if (i % 4 !== 3) { const t = y + CH * 0.875, ink = ['#a8352c', '#2f5a8a', '#3c6b45'][i % 3]; g.fillStyle = '#ece5cf'; g.fillRect(x + 8, t, CW - 16, 44); g.strokeStyle = ink; g.lineWidth = 2.5; g.strokeRect(x + 10, t + 2, CW - 20, 40); g.beginPath(); g.moveTo(x + 10, t + 22); g.lineTo(x + CW - 10, t + 22); g.stroke(); g.fillStyle = '#2a2622'; write(g, String(100 + i * 27 % 900), x + CW / 2, t + 13, 15, { seed: i, wild: 0.1 }); write(g, 'あかさたなはまや'[i % 8], x + CW / 2, t + 33, 15, { seed: i, wild: 0.1 }); }
    // すれて 白い はし・日やけ
    const f = g.createLinearGradient(x, 0, x + CW, 0); f.addColorStop(0, 'rgba(0,0,0,.34)'); f.addColorStop(0.16, 'rgba(0,0,0,0)'); f.addColorStop(0.84, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,.34)'); g.fillStyle = f; g.fillRect(x, y, CW, CH); for (let k = 0; k < 90; k++) { const top = r() < 0.5; g.fillStyle = `rgba(226,210,176,${0.1 + r() * 0.3})`; g.fillRect(x + r() * CW, top ? y + r() * r() * 16 : y + CH - r() * r() * 16 - 2, 1 + r() * 7, 1 + r() * 2.5); } g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
// 紙の 所は 色だけ（絵の 代わりに 小さな 白い 場所は ないので、頂点の uv を 負に して 見分ける）
export function bookMaterial() {
  const m = new THREE.MeshPhongMaterial({ map: art ||= sheet(), vertexColors: true, specular: 0x1c1a16, shininess: 22 }), was = THREE.Material.prototype.onBeforeCompile;
  m.onBeforeCompile = s => { was.call(m, s); s.vertexShader = 'attribute float part; varying float vPart;\n' + s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvPart=part;'); s.fragmentShader = 'varying float vPart;\n' + s.fragmentShader.replace('#include <map_fragment>', `
    vec4 bt=texture2D(map,vMapUv); if(vPart<.5) diffuseColor*=bt; else if(vPart>1.5){ float ln=fract(vMapUv.x*260.); diffuseColor.rgb*=.80+.20*smoothstep(.15,.6,ln); } `); };
  m.customProgramCacheKey = () => 'hon'; return m;
}
const col = new THREE.Color(), base = new THREE.Color();
export function createHon(map = p => p) {
  const pos = [], nor = [], uv = [], rgb = [], part = [], idx = [];
  const quad = (p, n, t, c, k) => { const a = pos.length / 3; p.forEach((q, i) => { const w = map(q), o = map([q[0] + n[0], q[1] + n[1], q[2] + n[2]]); pos.push(...w); nor.push(o[0] - w[0], o[1] - w[1], o[2] - w[2]); uv.push(...t[i]); rgb.push(c.r, c.g, c.b); part.push(k); }); const g = (i, j) => pos[(a + i) * 3 + j], U = [0, 1, 2].map(j => g(1, j) - g(0, j)), V = [0, 1, 2].map(j => g(2, j) - g(0, j)), q = [0, 1, 2].map(j => nor[a * 3 + j]); (U[1] * V[2] - U[2] * V[1]) * q[0] + (U[2] * V[0] - U[0] * V[2]) * q[1] + (U[0] * V[1] - U[1] * V[0]) * q[2] > 0 ? idx.push(a, a + 1, a + 2, a, a + 2, a + 3) : idx.push(a, a + 2, a + 1, a, a + 3, a + 2); }; // 表の 向きは 面の 向きに 合わせる
  const H = {
    // 本 1さつ。at＝背の 下の まん中、X＝背の 向き・Y＝上・Z＝あつみの 向き（どれも 長さ1）、w あつみ h 高さ d おくゆき、i＝絵の 番号（28〜31 は dye で そめる）
    put(at, X, Y, Z, w, h, d, i, dye) {
      const P = (a, b, c) => [0, 1, 2].map(k => at[k] + X[k] * a + Y[k] * b + Z[k] * c), N = (a, b, c) => [0, 1, 2].map(k => X[k] * a + Y[k] * b + Z[k] * c), u0 = (i % COLS) / COLS, v0 = 1 - ((i / COLS | 0) + 1) / 2, U = q => u0 + (0.03 + q * 0.94) / COLS, V = q => v0 + (0.01 + q * 0.98) / 2; col.setRGB(1, 1, 1); if (dye !== undefined) col.setHex(dye).multiplyScalar(1.5);
      base.setHex(dye !== undefined ? dye : CLOTH[(i * 7 + (i / 16 | 0) * 3) % 16]); const W = w / 2, bulge = Math.min(0.006, w * 0.22), n = w > 0.014 ? 4 : 2;
      for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, f = q => [(1 - (2 * q - 1) ** 2) * bulge, (q - 0.5) * w], g = q => { const s = (2 * q - 1) * 0.9, l = Math.hypot(1, s); return [1 / l, s / l]; }, [x0, z0] = f(a), [x1, z1] = f(b), [nx, nz] = g((a + b) / 2); quad([P(x0, 0, z0), P(x0, h, z0), P(x1, h, z1), P(x1, 0, z1)].reverse(), N(nx, 0, nz), [[U(a), V(0)], [U(a), V(1)], [U(b), V(1)], [U(b), V(0)]].reverse(), col, 0); }
      for (const s of [-1, 1]) { const p = [P(0, 0, s * W), P(0, h, s * W), P(-d, h, s * W), P(-d, 0, s * W)]; quad(s > 0 ? p : p.reverse(), N(0, 0, s), [[0, 0], [0, 0], [0, 0], [0, 0]], base, 1); }
      const paper = new THREE.Color(0xb9ab86), e = Math.min(0.0025, w * 0.16); quad([P(-0.001, h - 0.003, W - e), P(-0.001, h - 0.003, -W + e), P(-d + 0.004, h - 0.003, -W + e), P(-d + 0.004, h - 0.003, W - e)].reverse(), N(0, 1, 0), [[w, 0], [0, 0], [0, 1], [w, 1]].map(q => [q[0], q[1]]).reverse(), paper, 2);
      for (const s of [-1, 1]) { const z0 = s > 0 ? W - e : -W, z1 = s > 0 ? W : -W + e; quad([P(0, h, z1), P(0, h, z0), P(-d, h, z0), P(-d, h, z1)].reverse(), N(0, 1, 0), [[0, 0], [0, 0], [0, 0], [0, 0]], base, 1); }
      quad([P(-d + 0.004, 0.002, -W + e), P(-d + 0.004, h - 0.003, -W + e), P(-d + 0.004, h - 0.003, W - e), P(-d + 0.004, 0.002, W - e)].reverse(), N(-1, 0, 0), [[0, 0], [0, 1], [w, 1], [w, 0]].reverse(), paper, 2); return H;
    },
    // たなに ならべる：z0〜z1 に 立てる（背は s＝±1 の x の 向き）。たまに すきま・かたむき・全集
    row(x, y, z0, z1, s, deep, tall, r, fill = 0.95) {
      let z = z0; while (z < z1 - 0.02) {
        if (r() < 0.05 * (2 - fill)) { z += 0.05 + r() * 0.15; continue; } if (r() > fill) { z += 0.3 * (1 - fill); continue; }
        const set = r() < 0.13 ? 3 + (r() * 5 | 0) : 1, i = r() * 28 | 0, w = 0.014 + r() * r() * 0.036 + 0.004, h = Math.min(tall - 0.012, 0.2 + r() * 0.14), d = Math.min(deep, 0.13 + r() * 0.05); if (set === 1 && r() < 0.035 && z + h < z1 && tall > 0.2) { let t = y; for (let k = 0; k < 2 + r() * 3; k++) { const a = 0.015 + r() * 0.02; H.put([x - s * 0.012, t + a / 2, z + 0.01], [s, 0, 0], [0, 0, 1], [0, -1, 0], a, 0.2 + r() * 0.05, d, r() * 28 | 0); t += a + 0.001; } z += 0.28; continue; } // よこに つんだ 本
        for (let k = 0; k < set && z + w < z1; k++) { const lean = set === 1 && r() < 0.10 ? (r() < 0.5 ? -1 : 1) * (0.06 + r() * 0.10) : 0, in_ = 0.008 + r() * 0.02, slip = Math.abs(lean) * h * 0.5; z += slip; const c = Math.cos(lean), q = Math.sin(lean); H.put([x - s * in_, y + Math.abs(q) * w * 0.5, z + w / 2], [s, 0, 0], [0, c, q], [0, -q * 1, c], w - 0.0012, h, d, i); z += w + slip; }
      } return H;
    },
    size: () => idx.length,
    build() { const g = new THREE.BufferGeometry(); for (const [n, a, k] of [['position', pos, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', rgb, 3], ['part', part, 1]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); g.setIndex(idx); return g; }
  };
  return H;
}
