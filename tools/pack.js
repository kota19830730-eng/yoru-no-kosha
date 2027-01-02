// 電波なしで 遊ぶための 一覧（sw.js の VERSION と FILES）を 書きなおす: node tools/pack.js
// 直した ものを 公開する 前に かならず 動かす。わすれると、入れた 人には 古い ままに なる（smoke が 見つける）。
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.resolve(__dirname, '..');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
function make() {
  const files = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'img', 'oto', 'sozai', 'vendor/three'].flatMap(walk).filter(f => /\.(js|css|jpg|png|webp|bin|mp3|json)$/.test(f))].sort(), h = crypto.createHash('sha1');
  for (const f of files) { const b = fs.readFileSync(path.join(root, f)); h.update(f).update(/\.(jpg|png|webp|bin|mp3)$/.test(f) ? b : b.toString('utf8').replace(/\r\n/g, '\n')); }
  const old = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), version = h.digest('hex').slice(0, 10);
  return { old, version, count: files.length, text: old.replace(/^const VERSION = .*$/m, `const VERSION = '${version}';`).replace(/^const FILES = .*$/m, () => 'const FILES = ' + JSON.stringify(['./', ...files]) + ';') };
}
module.exports = { make };
if (require.main === module) { const m = make(); fs.writeFileSync(path.join(root, 'sw.js'), m.text); console.log('sw.js: ' + m.version + '（' + m.count + 'まい）' + (m.old === m.text ? ' かわりなし' : '')); }
