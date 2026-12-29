// はじまりと おわりの 場面を 1ことばずつ 写真に: node tools/movie.js <出す フォルダ> [幅] [高さ] [touch]
const path = require('path'), { open } = require('./browser.js'), out = path.resolve(process.argv[2] || '.'), w = +process.argv[3] || 1280, h = +process.argv[4] || 720, touch = process.argv[5] === 'touch';
(async () => {
  const b = await open({ w, h, touch });
  const film = async name => { let last = '', n = 0; const t0 = Date.now(); while (Date.now() - t0 < 180000 && await b.run('!!__yoru.movie')) {
    const s = await b.run('({c:document.getElementById("caption").hidden?"":document.getElementById("caption").textContent,w:__yoru.movie.waiting(),t:document.getElementById("caption").getBoundingClientRect().toJSON(),s:__yoru.stats()})');
    if (s.c !== last || !n) { last = s.c; await b.wait(1100); await b.shot(path.join(out, `${name}${String(n++).padStart(2, '0')}.png`)); console.log(name, n - 1, ((Date.now() - t0) / 1000).toFixed(1) + 's', JSON.stringify(s.c), 'calls', s.s.calls, 'fps', s.s.fps, s.t.left < 0 || s.t.right > w || s.t.bottom > h ? 'NG はみだし' : ''); }
    if (s.w) await b.run('__yoru.movie.tap()'); await b.wait(120); } await b.wait(900); await b.shot(path.join(out, name + '_after.png')); console.log(name, '長さ', ((Date.now() - t0) / 1000).toFixed(1)); };
  for (const id of ['go', 'normal', 'easyWay']) { await b.run(`document.getElementById("${id}").click();0`); await b.wait(250); }
  await film('op'); await b.run('__yoru.epilogue({asa:["kinjiro","statue","kage"]});0'); await film('ed');
  console.log('エラー', b.errors.length, b.errors.join(' | ').slice(0, 800)); await b.close(); process.exit(0);
})();
