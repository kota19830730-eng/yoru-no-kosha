// 部屋の 中を はね返って 回りこむ 光を、先に 計算して sozai/hikari/<階>.bin に 書く（遊ぶ ときは 読むだけ）。
//   node tools/hikari.js [階…]   ※ かべ・まど・家具の 場所を 変えたら 作りなおす（1つの 階で 20秒ほど）
// 中身：はじめに Float32 で [場所 x y z, 1ますの 大きさ, よこ, たて, おく]、つぎに 2つの 絵 RGBA8。
//   A＝空の 明るさ（√）と 光の 来る 向き xyz、B＝床に 落ちた 日・月の はね返り（√）・まわりの ひらけ具合・たての 向き・よび
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), { pathToFileURL } = require('url');
const CELL = 0.3, VOX = 0.1, RAYS = 128, PASS = 4, TOP = 4, { floor, min, max, abs, hypot, sqrt, PI, sin, cos } = Math;
(async () => {
  const only = process.argv.slice(2).map(Number), load = n => import(pathToFileURL(path.join(root, `js/world/floor${n}.js`))); fs.mkdirSync(path.join(root, 'sozai/hikari'), { recursive: true });
  for (const n of only.length ? only : [1, 2, 3, 4]) {
    const t0 = Date.now(), D = (await load(n))['floor' + n](false, false, n === 3), [X0, Z0, X1, Z1] = D.bounds, H = 3, W = Math.ceil((X1 - X0 + 0.6) / VOX), Y = Math.ceil((H + 0.3) / VOX), Z = Math.ceil((Z1 - Z0 + 0.6) / VOX), ox = X0 - 0.3, oy = -0.15, oz = Z0 - 0.3;
    const vox = new Uint8Array(W * Y * Z), lin = c => ((c / 255) ** 2.2), put = (b, a) => { const r = k => [(b[k] - [ox, oy, oz][k]) / VOX, (b[k + 3] - [ox, oy, oz][k]) / VOX].map((v, i) => i ? Math.ceil(v - 0.35) : floor(v + 0.35)), [x0, x1] = r(0), [y0, y1] = r(1), [z0, z1] = r(2); for (let z = max(0, z0); z < min(Z, max(z1, z0 + 1)); z++) for (let y = max(0, y0); y < min(Y, max(y1, y0 + 1)); y++) for (let x = max(0, x0); x < min(W, max(x1, x0 + 1)); x++) vox[x + W * (y + Y * z)] = a; };
    const shade = (m, c) => { if (m === 'wall') return 150; if (m === 'hall') return 55; if (m === 'room') return 48; if (m === 'ceil') return 120; return max(8, min(190, 255 * (lin(c >> 16) * 0.3 + lin(c >> 8 & 255) * 0.5 + lin(c & 255) * 0.2) | 0)); };
    for (const o of D.boxes) { const s = [0, 1, 2].map(k => o.b[k + 3] - o.b[k]).sort((a, b) => a - b); if (s[1] < 0.09) continue; put(o.b, shade(o.m, o.c)); } // 細い 棒は 光を さえぎらない
    for (const d of D.doors) for (const l of d.leaves) for (const p of l.parts) { const s = [0, 1, 2].map(k => p.b[k + 3] - p.b[k]).sort((a, b) => a - b); if (s[1] > 0.3) put(p.b, 60); }
    for (const q of D.desks) put([q.x - 0.2, q.flip ? 0.7 : 0.53, q.z - 0.325, q.x + 0.2, q.flip ? 0.87 : 0.7, q.z + 0.325], 90);
    for (const q of D.chairs) { put([q.x - 0.19, 0.38, q.z - 0.19, q.x + 0.17, 0.42, q.z + 0.19], 90); }
    const at = (x, y, z) => x < 0 || y < 0 || z < 0 || x >= W || y >= Y || z >= Z ? 0 : vox[x + W * (y + Y * z)];
    // まどの 光：床に 落ちる 所を 光らせる（おおよその 向き）。[北, 南]
    const wins = D.glass.filter(b => b[3] - b[0] > 0.5 && (abs((b[2] + b[5]) / 2 - 3) < 0.3 || abs((b[2] + b[5]) / 2 + 7) < 0.3)), lit = (x, y, z) => { const south = z > 0, d = south ? 3 - z : z + 7, yy = y + d * (south ? 1.02 : 0.62), xx = x + d * (south ? 0.43 : -0.2); for (const b of wins) if ((b[2] > 0) === south && xx > b[0] + 0.08 && xx < b[3] - 0.08 && yy > b[1] + 0.05 && yy < b[4] - 0.05) return 1; return 0; };
    const nx = Math.ceil((X1 - X0) / CELL) + 1, ny = 11, nz = Math.ceil((Z1 - Z0) / CELL) + 1, gx = X0 + 0.15, gy = 0.12, gz = Z0 + 0.15, N = nx * ny * nz, I = (i, j, k) => i + nx * (j + ny * k), ok = new Uint8Array(N);
    for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) ok[I(i, j, k)] = at(floor((gx + i * CELL - ox) / VOX), floor((gy + j * CELL - oy) / VOX), floor((gz + k * CELL - oz) / VOX)) ? 0 : 1;
    let A = new Float32Array(N * 4), B = new Float32Array(N * 4); const open = new Float32Array(N), dirs = []; for (let i = 0; i < RAYS; i++) { const y = 1 - 2 * (i + 0.5) / RAYS, r = sqrt(1 - y * y), a = i * 2.399963; dirs.push([cos(a) * r, y, sin(a) * r]); }
    const spread = F => { for (let t = 0; t < 2; t++) { const old = Float32Array.from(F), have = Uint8Array.from(ok2); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = I(i, j, k); if (have[o]) continue; let w = 0; const s = [0, 0, 0, 0]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { const x = i + a, y = j + b, z = k + c; if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) continue; const q = I(x, y, z); if (have[q]) { w++; for (let m = 0; m < 4; m++) s[m] += old[q * 4 + m]; } } if (w) { for (let m = 0; m < 4; m++) F[o * 4 + m] = s[m] / w; ok2[o] = 1; } } } }; let ok2;
    const look = (F, x, y, z, n) => { const i = max(0, min(nx - 1, Math.round((x - gx) / CELL))), j = max(0, min(ny - 1, Math.round((y - gy) / CELL))), k = max(0, min(nz - 1, Math.round((z - gz) / CELL))), o = I(i, j, k) * 4; return max(0, F[o] + 2 * (F[o + 1] * n[0] + F[o + 2] * n[1] + F[o + 3] * n[2])); };
    for (let pass = 0; pass < PASS; pass++) {
      const a = new Float32Array(N * 4), b = new Float32Array(N * 4);
      for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = I(i, j, k); if (!ok[o]) continue; const px = gx + i * CELL, py = gy + j * CELL, pz = gz + k * CELL, turn = (i * 7 + j * 13 + k * 29) % 17 / 17 * 6.283 + 0.0123, tc = cos(turn), ts = sin(turn); let free = 0;
        for (const q of dirs) { const dx = q[0] * tc - q[2] * ts || 1e-7, dy = q[1], dz = q[0] * ts + q[2] * tc || 1e-7; // 箱の ますを たどる
          let x = floor((px - ox) / VOX), y = floor((py - oy) / VOX), z = floor((pz - oz) / VOX); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, ix = abs(VOX / dx), iy = abs(VOX / dy), iz = abs(VOX / dz); let tx = ((ox + (x + (sx > 0)) * VOX) - px) / dx, ty = ((oy + (y + (sy > 0)) * VOX) - py) / dy, tz = ((oz + (z + (sz > 0)) * VOX) - pz) / dz, t = 0, side = 0, hit = 0;
          for (;;) { if (tx < ty && tx < tz) { t = tx; tx += ix; x += sx; side = 0; } else if (ty < tz) { t = ty; ty += iy; y += sy; side = 1; } else { t = tz; tz += iz; z += sz; side = 2; } if (x < 0 || y < 0 || z < 0 || x >= W || y >= Y || z >= Z) break; if ((hit = vox[x + W * (y + Y * z)])) break; }
          let La = 0, Lb = 0; if (!hit) { const Ez = pz + dz * t, Ey = py + dy * t; if ((Ez < Z0 || Ez > Z1) && Ey > 0 && Ey < H) La = dy > 0 ? 0.75 + 0.5 * dy : 0.34; free += 1; } else { free += min(1, t / 0.9); const al = hit / 255, n = [0, 0, 0]; n[side] = -[sx, sy, sz][side]; const hx = px + dx * t, hy = py + dy * t, hz = pz + dz * t; if (pass) { const rx = hx + n[0] * 0.16, ry = hy + n[1] * 0.16, rz = hz + n[2] * 0.16; La = al * look(A, rx, ry, rz, n); Lb = al * look(B, rx, ry, rz, n); } const s = hz > 0 ? 1 : -1, c = n[1] * (hz > 0 ? 0.68 : 0.52) + n[2] * s * 0.7; if (c > 0 && lit(hx, hy, hz)) Lb += al * c; }
          a[o * 4] += La; a[o * 4 + 1] += La * dx; a[o * 4 + 2] += La * dy; a[o * 4 + 3] += La * dz; b[o * 4] += Lb; b[o * 4 + 1] += Lb * dx; b[o * 4 + 2] += Lb * dy; b[o * 4 + 3] += Lb * dz; }
        for (let m = 0; m < 4; m++) { a[o * 4 + m] /= RAYS; b[o * 4 + m] /= RAYS; } open[o] = free / RAYS; }
      ok2 = Uint8Array.from(ok); spread(a); ok2 = Uint8Array.from(ok); spread(b); A = a; B = b;
    }
    const P = new Float32Array(N * 4); for (let i = 0; i < N; i++) P[i * 4] = open[i]; ok2 = Uint8Array.from(ok); spread(P);
    // ざらつきを ならす（となりと 平均。かべは こえない）
    const even = F => { const old = Float32Array.from(F); for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const o = I(i, j, k); if (!ok[o]) continue; const s = [0, 1, 2, 3].map(m => old[o * 4 + m] * 2); let w = 2; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const x = i + a, y = j + b, z = k + c; if (x < 0 || y < 0 || z < 0 || x >= nx || y >= ny || z >= nz) continue; const q = I(x, y, z); if (!ok[q]) continue; w++; for (let m = 0; m < 4; m++) s[m] += old[q * 4 + m]; } for (let m = 0; m < 4; m++) F[o * 4 + m] = s[m] / w; } }; even(A); even(B); even(P);
    const q = (v, s) => max(0, min(255, Math.round(sqrt(max(0, v) * s) * 255))), d = (v, l) => max(0, min(255, Math.round((l > 1e-6 ? v / l : 0) * 127.5 + 127.5))), TA = Buffer.alloc(N * 4), TB = Buffer.alloc(N * 4); let ma = 0, mb = 0;
    for (let i = 0; i < N; i++) { ma = max(ma, A[i * 4]); mb = max(mb, B[i * 4]); TA[i * 4] = q(A[i * 4], 2); for (let m = 1; m < 4; m++) TA[i * 4 + m] = d(A[i * 4 + m], A[i * 4]); TB[i * 4] = q(B[i * 4], 4); TB[i * 4 + 1] = max(0, min(255, P[i * 4] * 255 | 0)); TB[i * 4 + 2] = d(B[i * 4 + 2], B[i * 4]); TB[i * 4 + 3] = d(B[i * 4 + 3], B[i * 4]); }
    const head = Buffer.from(Float32Array.from([gx, gy, gz, CELL, nx, ny, nz]).buffer); fs.writeFileSync(path.join(root, `sozai/hikari/${n}.bin`), Buffer.concat([head, TA, TB]));
    console.log(n + '階', nx, ny, nz, '空 最大', ma.toFixed(3), 'はね返り 最大', mb.toFixed(3), (N * 8 >> 10) + 'KB', ((Date.now() - t0) / 1000).toFixed(0) + '秒');
  }
})();
