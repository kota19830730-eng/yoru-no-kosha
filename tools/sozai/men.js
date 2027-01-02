// 面の 素材（床・かべ・木・金ぞく・布）を Poly Haven（CC0）から とり、ゲーム用の 小さい 絵に なおす。
//   SOZAI=<おき場> NODE_PATH=<sharp の ある node_modules> node tools/sozai/men.js
// 出す物：sozai/men/<番号>c.webp＝色（平均を 灰色に そろえた「むら」）、<番号>n.webp＝でこぼこ（赤・緑）と ざらつき（青）。番号は js/world/sozai.js の MEN と 同じ
const fs = require('fs'), path = require('path'), sharp = require('sharp'), SRC = process.env.SOZAI, OUT = path.join(__dirname, '../../sozai/men');
const LIST = ['old_wooden_floor_01', 'terrazzo_tiles', 'painted_plaster_wall', 'worn_plaster_wall', 'oak_veneer_01', 'green_metal_rust', 'rough_linen', 'ceiling_interior'], N = 1024, only = process.argv[2]?.split(',').map(Number);
const UA = { headers: { 'User-Agent': 'Mozilla/5.0 asset-tool' } }, lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, srgb = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055));
async function get(url) { const f = path.join(SRC, url.split('/').pop()); if (!fs.existsSync(f)) { const r = await fetch(url, UA); if (!r.ok) throw new Error(r.status + url); fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); } return f; }
const raw = async (f, blur) => { let s = sharp(f).removeAlpha().resize(N, N, { kernel: 'lanczos3' }); return s.toColourspace('srgb').raw().toBuffer(); };
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  for (let i = 0; i < LIST.length; i++) { if (only && !only.includes(i)) continue; const k = LIST[i], J = await (await fetch('https://api.polyhaven.com/files/' + k, UA)).json(), u = n => J[n]['2k'].jpg.url;
    const d = await raw(await get(u('Diffuse'))), n = await raw(await get(u('nor_gl'))), r = await raw(await get(u('Rough'))), m = [0, 0, 0], L = new Float32Array(d.length); let rs = 0;
    for (let p = 0; p < d.length; p++) { L[p] = lin(d[p]); m[p % 3] += L[p]; } for (let c = 0; c < 3; c++) m[c] /= N * N;
    const C = Buffer.alloc(d.length), B = Buffer.alloc(d.length); for (let p = 0; p < N * N; p++) { for (let c = 0; c < 3; c++) C[p * 3 + c] = srgb(L[p * 3 + c] / m[c] * 0.214); B[p * 3] = n[p * 3]; B[p * 3 + 1] = n[p * 3 + 1]; B[p * 3 + 2] = r[p * 3]; rs += r[p * 3]; }
    const o = { raw: { width: N, height: N, channels: 3 } }; await sharp(C, o).webp({ quality: 80, smartSubsample: true }).toFile(path.join(OUT, i + 'c.webp')); await sharp(B, o).webp({ quality: 86, smartSubsample: true }).toFile(path.join(OUT, i + 'n.webp'));
    console.log(i, k, '平均の 色', m.map(v => v.toFixed(3)).join(','), 'ざらつき', (rs / N / N / 255).toFixed(2), fs.statSync(path.join(OUT, i + 'c.webp')).size >> 10, fs.statSync(path.join(OUT, i + 'n.webp')).size >> 10);
  }
})();
