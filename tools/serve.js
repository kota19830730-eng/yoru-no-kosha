// 確認用サーバー: node tools/serve.js [open] [lan]
//   open＝ブラウザも 開く／ lan＝同じ Wi-Fi の タブレットからも 見られるようにする
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const root = path.resolve(__dirname, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.bin': 'application/octet-stream', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
function create() {
  return http.createServer((req, res) => {
    let p; try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'Content-Type': (types[path.extname(f)] || 'application/octet-stream') + '; charset=utf-8', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
}
module.exports = { create };
if (require.main === module) {
  const lan = process.argv.includes('lan'), port = +process.env.PORT || (lan ? 8791 : 8790), url = 'http://localhost:' + port + '/';
  const open = () => { if (process.argv.includes('open')) require('child_process').exec('start "" "' + url + '"'); };
  create().on('error', e => { if (e.code === 'EADDRINUSE') { console.log('もう うごいています: ' + url); open(); } else throw e; })
    .listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
      console.log('パソコン: ' + url);
      if (lan) for (const a of Object.values(os.networkInterfaces()).flat()) if (a.family === 'IPv4' && /^(192\.168|10|172)\./.test(a.address)) console.log('タブレット・スマホ: http://' + a.address + ':' + port + '/');
      console.log('おわるときは この まどを とじてください。'); open();
    });
}
