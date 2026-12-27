// ホーム画面の アイコンを 作りなおす: node tools/icon.js [school・board・shadow]  → img/icon-*.png（絵は tools/icon.html）
const fs = require('fs'), path = require('path'), { open } = require('./browser.js'), name = process.argv[2] || 'school';
(async () => {
  const b = await open({ w: 600, h: 600, page: 'tools/icon.html' });
  for (const n of [512, 192, 180]) {
    const url = await b.run(`(() => { const a = ICONS['${name}'](), c = document.createElement('canvas'); c.width = c.height = ${n}; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, ${n}, ${n}); return c.toDataURL('image/png'); })()`);
    fs.writeFileSync(path.join(__dirname, '../img/icon-' + n + '.png'), Buffer.from(url.split(',')[1], 'base64'));
  }
  console.log('できた: ' + name, b.errors.filter(e => !e.includes('404')).join('\n')); await b.close(); process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
