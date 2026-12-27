// 図かんの 写真を 撮りなおす: node tools/zukan.js  → img/zukan/（お化けの 見た目を かえたら 動かす）
const fs = require('fs'), path = require('path'), { open } = require('./browser.js'), out = path.join(__dirname, '../img/zukan');
(async () => {
  const b = await open({ w: 800, h: 600, page: 'tools/zukan.html' }); fs.mkdirSync(out, { recursive: true }); let sum = 0;
  for (const n of await b.run('Object.keys(PHOTOS)')) { const d = Buffer.from((await b.run(`PHOTOS.${n}().toDataURL('image/jpeg',0.84)`)).split(',')[1], 'base64'); fs.writeFileSync(path.join(out, n + '.jpg'), d); sum += d.length; }
  console.log((sum / 1024).toFixed(0) + 'KB', b.errors.filter(e => !e.includes('404')).join('\n')); await b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
