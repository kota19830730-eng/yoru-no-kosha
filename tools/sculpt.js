// お化けの 形を 作りなおして js/world/shapes.js に 書く。 node tools/sculpt.js [名前...]（名前なし＝ぜんぶ・数分）
const fs = require('fs'), path = require('path'), { bake } = require('./sculpt/lib.js'), F = require('./sculpt/figures.js'), out = path.join(__dirname, '../js/world/shapes.js');
const only = process.argv.slice(2), old = {}; if (fs.existsSync(out)) for (const m of fs.readFileSync(out, 'utf8').matchAll(/^ {2}(\w+): (\[.*\]),?$/gm)) old[m[1]] = m[2];
for (const [name, o] of Object.entries(F)) { if (only.length && !only.some(q => name.startsWith(q)) && old[name]) continue; const t = Date.now(), r = bake(o); old[name] = JSON.stringify(r.v).replace(/"/g, "'"); console.log(name, r.from, '→', r.tris, '三角', Math.round(old[name].length / 1024) + 'KB', Date.now() - t + 'ms'); }
fs.writeFileSync(out, '// tools/sculpt.js が 作る。手で 直さない（形は tools/sculpt/figures.js）。[点の数, 三角の点の数, もとの x, y, z, 大きさ, 中身]\nexport const SHAPES3D = {\n' + Object.keys(F).map(k => '  ' + k + ': ' + old[k]).join(',\n') + '\n};\n');
console.log(Math.round(fs.statSync(out).size / 1024) + 'KB');
