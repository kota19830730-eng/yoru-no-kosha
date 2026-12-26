// 画面写真: node tools/shot.js <出す フォルダ>
const path = require('path'), { open } = require('./browser.js');
if (!process.argv[2]) { console.log('出す フォルダを 書いてください'); process.exit(1); }
const out = path.resolve(process.argv[2]);
// 名前: [x, z, 向き]
const VIEWS = { start: null, room: [9.05, -3.45, 1.25], hallE: [4, 1.7, -1.5], hallW: [20, 1.4, 1.65], end: [21.5, 1.5, -1.57], roomB: [20.6, -1.0, 0.95], locker: [5.6, -0.6, -2.1], window: [15, 0.9, 3.0],
  f2hall: [20, 1.6, 1.55, 2], f2library: [22.8, -0.7, 1.1, 2], f2shelf: [14, -3.5, 1.57, 2], f2art: [8.8, -0.8, 1.1, 2], f2west: [3.4, 1.5, 1.57, 2],
  f1hall: [2, 1.5, -1.57, 1], f1nurse: [8.9, -0.9, 1.0, 1], f1staff: [13.3, -0.8, -0.9, 1], f1entrance: [22.6, 1.5, -0.75, 1], f1exit: [26.6, 1.5, -1.57, 1] };
const SIZES = [[1280, 720, false, Object.keys(VIEWS)], [1280, 800, true, ['start', 'room', 'hallE', 'f2library', 'f2art', 'f1nurse', 'f1entrance']], [844, 390, true, ['start', 'hallE']], [667, 375, true, ['start', 'hallE']], [800, 1280, true, ['start']], [390, 844, true, ['start']]];
(async () => {
  for (const [w, h, touch, names] of SIZES) {
    const b = await open({ w, h, touch });
    for (const n of names) {
      const v = VIEWS[n];
      if (v && v[3] && (await b.run('__yoru.floor')) !== v[3]) { await b.run(`__yoru.setPlaying(true); __yoru.load(${v[3]}); 0`); await b.wait(2500); }
      if (v) await b.run(`__yoru.setPlaying(true); for (let i = 0; i < 9; i++) if (__yoru.message.isOpen()) { __yoru.message.update(9); __yoru.message.advance(); } __yoru.closeup.close(); Object.assign(__yoru.player, { x: ${v[0]}, z: ${v[1]}, yaw: ${v[2]}, pitch: 0, vx: 0, vz: 0 }); 0`);
      await b.wait(700); await b.shot(path.join(out, `${w}x${h}_${n}.png`));
      console.log(`${w}x${h} ${n}`, JSON.stringify(await b.run('__yoru.stats()')));
    }
    console.log('  エラー', b.errors.length, b.errors.join(' | ').slice(0, 500));
    await b.close();
  }
  process.exit(0);
})();
