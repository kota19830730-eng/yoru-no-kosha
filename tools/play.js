// 本物の キー・マウス・指の 合図で 遊べるか: node tools/play.js [写真を出すフォルダ]
const path = require('path'), { open } = require('./browser.js'), out = process.argv[2] && path.resolve(process.argv[2]);
let bad = 0; const ok = (c, n, m = '') => { if (!c) bad++; console.log((c ? 'OK  ' : 'NG  ') + n + '  ' + m); };
const pos = b => b.run('({x:__yoru.player.x,z:__yoru.player.z,yaw:__yoru.player.yaw,on:__yoru.isPlaying(),lock:!!document.pointerLockElement,msg:__yoru.message.isOpen(),items:[...__yoru.game.state.items]})');
const put = (b, x, z, yaw, pitch = 0) => b.run(`Object.assign(__yoru.player,{x:${x},z:${z},yaw:${yaw},pitch:${pitch},vx:0,vz:0});0`);
const at = async (b, x, z, tx, ty, tz) => { const dx = tx - x, dz = tz - z; await put(b, x, z, Math.atan2(-dx, -dz), Math.atan2(ty - 1.35, Math.hypot(dx, dz))); await b.wait(120); };
const button = (b, id) => b.run(`(()=>{const r=document.getElementById("${id}").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
// はじまり・おわりの 場面を act（E・タップ）で さいごまで 見る
const film = async (b, act, name) => { let n = 0, on = false; for (let i = 0; i < 400; i++) { if (await b.run('!!__yoru.movie')) { on = true; await act(); if (++n % 25 === 0) await shot(b, name + n); } else if (on || i > 40) break; await b.wait(120); } await b.wait(500); return on; };
const shot = (b, n) => out ? b.shot(path.join(out, n + '.png')) : 0;

async function pc() {
  const b = await open({ w: 1280, h: 720 });
  const mouse = (type, x, y, extra = {}) => b.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1, ...extra });
  const key = (type, code) => b.send('Input.dispatchKeyEvent', { type, code, key: code });
  const press = async code => { await key('keyDown', code); await key('keyUp', code); await b.wait(60); };
  const read = async () => { for (let i = 0; i < 12 && (await pos(b)).msg; i++) { await b.wait(200); await press('KeyE'); } };
  const r = await button(b, 'go'); await mouse('mousePressed', ...r); await mouse('mouseReleased', ...r); await b.wait(300); const n = await button(b, 'normal'); ok(!(await pos(b)).on && n[0] > 0, 'PC：はじめてなら こわさを えらぶ'); await mouse('mousePressed', ...n); await mouse('mouseReleased', ...n); await b.wait(300); { const e = await button(b, 'easyWay'); ok(e[0] > 0 && !(await pos(b)).on, 'PC：むずかしさを えらぶ'); await mouse('mousePressed', ...e); await mouse('mouseReleased', ...e); } await b.wait(600); ok(await b.run('!!__yoru.movie&&document.getElementById("skip").hidden'), 'PC：はじまりの 場面（はじめては とばせない）'); ok(await film(b, () => press('KeyE'), 'pc0_op'), 'PC：E で 場面が すすむ'); const calm = () => b.run('(()=>{const m=__yoru.game.mysteries;if(m.patrol)m.patrol.v.times=99;if(m.statue)m.statue.v.caught=99})()'); await calm(); // こわい 相手は べつに たしかめる（smoke）
  let p = await pos(b); ok(p.on && p.msg, 'PC：はじめる → さいしょの ことばが 出る'); await shot(b, 'pc1_intro');
  await key('keyDown', 'KeyW'); await b.wait(400); const q = await pos(b); await key('keyUp', 'KeyW'); ok(q.x === p.x, 'PC：読んでいる あいだは 歩かない');
  await read(); ok(!(await pos(b)).msg, 'PC：E で 読みおわる');
  await at(b, 8.9, -0.9, 8.9, 1.2, 0.1); await b.wait(200); await shot(b, 'pc2_door'); await press('KeyE'); await b.wait(1100);
  await put(b, 8.9, -0.9, Math.PI); await key('keyDown', 'KeyW'); await b.wait(1300); await key('keyUp', 'KeyW'); p = await pos(b); ok(p.z > 0.6, 'PC：とびらを あけて ろうかへ 出られる', 'z=' + p.z.toFixed(2));
  for (const [code, dx] of [['KeyW', 1], ['ArrowUp', 1], ['KeyS', -1]]) { await put(b, 8, 1.5, -Math.PI / 2); await key('keyDown', code); await b.wait(900); await key('keyUp', code); await b.wait(300); p = await pos(b); ok((p.x - 8) * dx > 1 && Math.abs(p.z - 1.5) < 0.1, 'PC：' + code, (p.x - 8).toFixed(2) + 'm'); }
  const y0 = p.yaw; await mouse('mousePressed', 600, 300); for (let i = 1; i <= 10; i++) await mouse('mouseMoved', 600 + i * 12, 300, { buttons: 1 }); await mouse('mouseReleased', 720, 300); await b.wait(150); p = await pos(b); ok(p.yaw < y0 - 0.1 && !p.msg, 'PC：ドラッグで 右を向く（しらべるに ならない）', (p.yaw - y0).toFixed(2));
  await at(b, 15.1, 1.2, 15.1, 1.2, 0.1); await press('KeyE'); await b.wait(1500); await shot(b, 'pc3_locked'); await read();
  await at(b, 3.95, -3.47, 3.32, 0.88, -3.15); await b.wait(300); await shot(b, 'pc4_key'); await press('KeyE'); await b.wait(1300); p = await pos(b); ok(p.items[0] === 'keyB', 'PC：かぎを 拾う'); await read(); await b.wait(300);
  await press('Digit1'); await b.wait(1300); ok((await pos(b)).msg, 'PC：1キーで もちものの せつめい'); await shot(b, 'pc5_item'); await read();
  await at(b, 15.1, 1.2, 15.1, 1.2, 0.1); await press('KeyE'); await b.wait(500); await read(); await b.wait(1100); await shot(b, 'pc6_open');
  await at(b, 18.8, -3.5, 18.08, 0.42, -3.49); await b.wait(200); await shot(b, 'pc7_sheet'); await press('KeyE'); await b.wait(500); p = await pos(b); ok(p.items[0] === 'sheet', 'PC：がくふを 拾う（かぎは つかって なくなった）'); await read(); await b.wait(300); await shot(b, 'pc8_tag');
  await b.wait(9300); ok((await pos(b)).msg, 'PC：チャイムの あとの ことば'); await read();
  // フェーズ3：西の とびら → ノート → ピアノ → もけい → シャッター → かいだん
  const click = async (x, y) => { await mouse('mousePressed', x, y); await mouse('mouseReleased', x, y); await b.wait(90); };
  const is = f => b.run(`__yoru.game.state.is("${f}")`), up = () => b.run('__yoru.closeup.isOpen()'), mid = sel => b.run(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.8]})()`);
  const take = async (...v) => { await at(b, ...v); await b.wait(150); await press('KeyE'); await b.wait(300); await read(); };
  await take(2.7, 1.5, 1.62, 0.02, 1.5); await b.wait(500); ok(await up(), 'PC：ノートが 開く'); await press('KeyE'); await b.wait(200); ok(!(await up()) && (await pos(b)).on, 'PC：E で ノートを とじる');
  await at(b, 1.2, 1.4, 0, 1.2, 1.4); await press('KeyE'); await b.wait(1100); await put(b, 1.2, 1.5, Math.PI / 2); await key('keyDown', 'KeyW'); await b.wait(1500); await key('keyUp', 'KeyW'); ok((await pos(b)).x < -0.6, 'PC：西の とびらを 通れる');
  await take(-5.45, -2.05, -5.45, 0.8, -3.2); ok(await up(), 'PC：ピアノが 開く'); await press('Escape'); await b.wait(200); ok(!(await up()) && (await pos(b)).on, 'PC：Esc で 手もとの 絵だけ とじる'); await take(-5.45, -2.05, -5.45, 0.8, -3.2);
  await b.wait(300); await click(...await mid('.key:nth-child(1)')); await b.wait(200); await shot(b, 'pc10_wrong'); await click(...await mid('.key:nth-child(4)')); await click(...await mid('.key:nth-child(3)')); for (const k of ['Digit2', 'Digit3', 'Digit6']) await press(k);
  await b.wait(7200); ok(await is('piano'), 'PC：マウスと 数字キーで ピアノが とける'); await shot(b, 'pc11_piano'); await read(); await b.wait(1300); await read();
  for (const v of [[-3.95, -3.4, -5.1, 0.05, -3.77], [-14.2, -2.4, -12.33, 1.02, -2.4], [12.4, 1.3, 12.4, 0.8, 0.29], [17.0, -3.5, 18.1, 0.5, -3.5]]) await take(...v);
  ok((await b.run('__yoru.game.bag().find(q=>q.id==="parts")?.count')) === 4, 'PC：パーツを 4つ 拾う'); await shot(b, 'pc12_tags');
  await take(-18.3, -5.4, -19.05, 1.15, -6.2); await b.wait(200); ok(await up(), 'PC：もけいが 開く');
  const hole = p => b.run(`(()=>{const r=document.querySelector('.slot[data-p="${p}"] .hole').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  await click(...await mid('.part[data-p="heart"]')); await click(...await hole('stomach')); await b.wait(150); await shot(b, 'pc13_miss'); ok((await b.run('document.querySelectorAll(".part").length')) === 4, 'PC：ちがう あなには はまらない');
  for (const p of ['heart', 'lungs', 'stomach', 'gut']) { await click(...await mid(`.part[data-p="${p}"]`)); await click(...await hole(p)); }
  await b.wait(1700); ok(await is('jintai'), 'PC：もけいが とける'); await read(); await b.wait(1300); await read();
  await take(24.6, 1.5, 26, 1.3, 1.5); await b.wait(1700); await shot(b, 'pc14_shutter'); await b.wait(2200);
  await put(b, 26.4, 1.5, -Math.PI / 2, -0.4); await key('keyDown', 'KeyW'); await b.wait(3900); await key('keyUp', 'KeyW'); await b.wait(1500); p = await pos(b); ok(p.msg && p.x < 27.5, 'PC：歩いて 下りると 上に もどる'); await read();
  await b.run('__yoru.player.y=-1;0'); await put(b, 28.6, 1.5, -Math.PI / 2, -0.95); await b.wait(200); await at(b, 28.6, 1.5, 28.6, 1.35, 0); await b.run('(()=>{const q=__yoru.player,y=q.y+1.35;q.yaw=-Math.PI/2;q.pitch=Math.atan2(-1.2-y,29.45-q.x)})()'); await b.wait(150);
  await press('KeyE'); await b.wait(300); await read(); await b.wait(1300); await shot(b, 'pc15_vanish'); await b.wait(2000); ok(await is('kaidan'), 'PC：13だん目が きえる'); await read();
  await key('keyDown', 'KeyW'); await b.wait(2600); await key('keyUp', 'KeyW'); await b.wait(1800); ok((await b.run('__yoru.floor')) === 2, 'PC：下まで 行くと 2階へ うつる'); await shot(b, 'pc16_floor2');
  // フェーズ4-1：2階。とびらを あけ、絵 → 本だな → 西の とびら
  for (let k = 0; k < 15 && !(await up()); k++) { await read(); await b.wait(300); } await calm(); ok(await up(), 'PC：2階の はじまり'); await press('Escape'); await b.wait(300);
  await take(8.9, 0.9, 8.9, 1.1, 0.1); await b.wait(900); await put(b, 8.9, 0.9, 0); await key('keyDown', 'KeyW'); await b.wait(1200); await key('keyUp', 'KeyW'); ok((await pos(b)).z < -0.6, 'PC：美術室へ 歩いて 入れる');
  await take(6.9, -2.3, 6.9, 0.78, -3.48); await b.wait(200); ok(await up(), 'PC：スケッチブックが 開く'); await shot(b, 'pc17_sketch'); await press('KeyE'); await b.wait(200);
  const face = [-6, -4.95, -2.05, -1], turn = async no => { await at(b, 3.6, face[no], 2.12, 1.6, face[no]); await press('KeyE'); await b.wait(650); await read(); };
  await turn(0); await shot(b, 'pc18_face'); const { TARGET } = await import('../js/mysteries/portraits.js'), dirs = () => b.run('[...__yoru.game.mysteries.portraits.v.dirs]');
  for (let no = 0; no < 4; no++) for (let k = 0; k < 4 && (await dirs())[no] !== TARGET[no]; k++) await turn(no);
  await b.wait(1900); ok(await is('portrait'), 'PC：E で 絵の 目を なおせる'); for (let k = 0; k < 5; k++) { await read(); await b.wait(700); }
  await take(22.9, 0.9, 22.9, 1.1, 0.1); await b.wait(900); await take(20.55, -2.1, 20.55, 0.98, -1.28); await b.wait(200); ok(await up(), 'PC：図書カードが 開く'); await press('KeyE'); await b.wait(200);
  await take(15.8, -4.5, 15.8, 0.03, -5.62); await take(21.4, -4.7, 21.4, 0.03, -5.78); await take(13.4, -3.5, 12, 1.1, -3.5); await b.wait(300); ok(await up(), 'PC：本だなが 開く');
  await click(...await mid('.spine[data-id="neko"]')); await b.wait(200); await shot(b, 'pc19_shelf'); for (const id of ['tanuki', 'suika', 'kemuri', 'tebukuro']) await click(...await mid('.spine[data-id="' + id + '"]'));
  for (let k = 0; k < 14; k++) { await b.wait(900); await read(); if (k === 5) await shot(b, 'pc20_secret'); } ok(await is('shelf'), 'PC：マウスで 本だなが とける');
  await take(1.4, 1.2, 0, 1.2, 1.2); await b.wait(1200); await put(b, 1.2, 1.5, Math.PI / 2); await key('keyDown', 'KeyW'); await b.wait(1900); await key('keyUp', 'KeyW'); await b.wait(1800); ok((await b.run('__yoru.floor')) === 1, 'PC：西の とびらから 1階へ うつる'); await shot(b, 'pc21_floor1');
  // フェーズ4-2：1階。きんじろうを やりすごして、かぎばこ → 石の 台 → げんかん
  for (let k = 0; k < 15 && !(await up()); k++) { await read(); await b.wait(300); } ok(await up(), 'PC：1階の はじまり'); await press('Escape'); await b.wait(300); await read();
  const kin = () => b.run('(({x,z,yaw,mode,glow})=>({x,z,yaw,mode,glow}))(__yoru.game.mysteries.kinjiro.v)'), until = async (f, n = 400) => { for (let i = 0; i < n; i++) { if (f(await kin())) return true; await read(); await b.wait(100); } return false; };
  await until(k => k.x > 13); ok((await kin()).mode === 'walk', 'PC：きんじろうが 歩いている'); await shot(b, 'pc22_kinjiro');
  await take(8.9, 0.9, 8.9, 1.1, 0.1); await b.wait(900); await take(3.4, -1.7, 2.08, 1.5, -1.7); await b.wait(200); ok(await up(), 'PC：せの 高さの 紙が 開く'); await press('KeyE'); await b.wait(200);
  await take(3.4, -2.9, 2.16, 1.2, -3.1); await b.wait(200); ok(await up(), 'PC：はしらが 開く'); await press('KeyE'); await b.wait(200);
  await put(b, 13.3, -1.2, 0); await take(20.7, -3.5, 21.8, 1.42, -3.55); await b.wait(300); ok(await up(), 'PC：かぎばこが 開く'); await click(...await button(b, 'boxPull')); await b.wait(200); await shot(b, 'pc23_box'); await click(...await mid('.dial:nth-child(1) .up')); ok((await b.run('__yoru.game.mysteries.keybox.v.dial[0]')) === 1, 'PC：やじるしで 数字が かわる');
  for (const k of ['Digit1', 'Digit1', 'Digit7']) await press(k); await press('Enter'); await b.wait(1300); await read(); await b.wait(300); ok(await is('box'), 'PC：かぎばこが あく'); await shot(b, 'pc24_boxopen');
  await take(20.8, -0.9, 20.8, 1.1, 0.05); await b.wait(900); await put(b, 20.8, 1.5, Math.PI / 2); await until(k => k.mode === 'chase' && k.x > 16, 200); await shot(b, 'pc25_chase'); await until(k => k.x < 6 && false, 45); await read(); await b.wait(1800); await read(); ok((await pos(b)).x < 6 && (await pos(b)).items.includes('page'), 'PC：つかまると ほけん室に もどる（ページは のこる）', 'x=' + (await pos(b)).x.toFixed(1));
  await take(26, -1.7, 26, 0.7, -3); await b.wait(2300); await shot(b, 'pc26_calm'); for (let k = 0; k < 6; k++) { await read(); await b.wait(700); } ok(await is('kinjiro'), 'PC：ページを かえす');
  await take(28.7, 1.3, 29.9, 1.2, 1.2); for (let k = 0; k < 6; k++) { await b.wait(800); await read(); } ok(await is('out'), 'PC：かぎが あく');
  await take(24.9, -2.3, 23.7, 0.95, -2.47); await b.wait(300); ok(await up(), 'PC：赤い くつを はくと 名前が 出る'); await press('KeyE'); await b.wait(200); ok(await up(), 'PC：名前が 出きるまでは とじない'); await b.wait(5000); await shot(b, 'pc27_name'); await press('KeyE'); for (let k = 0; k < 4; k++) { await b.wait(500); await read(); } ok(await up() && await is('seven'), 'PC：ノートの 7行目'); await b.wait(3300); await press('KeyE'); await b.wait(1600); await read(); ok(!(await is('met')), 'PC：ふりむくまで 待つ');
  await at(b, 24.9, -2.3, 26.8, 1.1, -1.1); await b.wait(500); await shot(b, 'pc28_crowd'); for (let k = 0; k < 12 && !(await is('friends')); k++) { await read(); await b.wait(200); } ok(await is('friends'), 'PC：みんなと 話す');
  await b.wait(3000); console.log('    速さ', JSON.stringify(await b.run('__yoru.stats()'))); await press('Escape'); await b.wait(400); ok(!(await pos(b)).on, 'PC：Esc で ひとやすみ'); await shot(b, 'pc9_pause'); { const s = await button(b, 'setting'); await mouse('mousePressed', ...s); await mouse('mouseReleased', ...s); await b.wait(200); const l = await b.run('(()=>{const r=document.querySelector("[data-k=bright1]").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'); await mouse('mousePressed', ...l); await mouse('mouseReleased', ...l); ok((await b.run('JSON.parse(localStorage.getItem("yoru-set")).bright')) === true, 'PC：ひとやすみの とちゅうでも せっていを かえられる'); await press('Escape'); await b.wait(100); const q = await button(b, 'go'); await mouse('mousePressed', ...q); await mouse('mouseReleased', ...q); await b.wait(1700); }
  await take(28.6, 1.5, 30, 1.3, 1.5); await b.wait(1900); await shot(b, 'pc29_dawn'); await read(); await b.run('sessionStorage.old=localStorage.getItem("yoru-save");0'); await put(b, 28.8, 1.5, -Math.PI / 2); await key('keyDown', 'KeyW'); await b.wait(2600); await key('keyUp', 'KeyW'); ok(await film(b, () => press('KeyE'), 'pc29_ed'), 'PC：おわりの 場面'); await b.wait(1500);
  ok(await b.run('!document.getElementById("ending").hidden && document.querySelector(".photo img").naturalWidth>1000'), 'PC：外へ 歩いて 出ると おわりの 画面'); await shot(b, 'pc30_end'); ok(await b.run('localStorage.getItem("yoru-save")===null && localStorage.getItem("yoru-clear")==="1"'), 'PC：クリアすると つづきは 空に なる');
  { const q = await button(b, 'toTitle'); await mouse('mousePressed', ...q); await mouse('mouseReleased', ...q); await b.wait(2500); } ok((await b.run('document.getElementById("again").hidden && !document.getElementById("menu").hidden')), 'PC：題の 画面へ もどる'); await shot(b, 'pc31_title'); await b.run('localStorage.setItem("yoru-save",sessionStorage.old);0');
  // とじて 開きなおす → つづきから／はじめから
  const again = async id => { await b.send('Page.reload'); await b.wait(2500); const r = await button(b, id); await mouse('mousePressed', ...r); await mouse('mouseReleased', ...r); await b.wait(900); if (id === 'again') { const h = await button(b, 'hardWay'); await mouse('mousePressed', ...h); await mouse('mouseReleased', ...h); await b.wait(600); } return b.run('__yoru.floor'); };
  await b.send('Page.reload'); await b.wait(2500); ok((await again('go')) === 1, 'PC：開きなおして「つづきから」は 1階'); ok((await again('again')) === 3, 'PC：「はじめから」は 3階'); ok(await b.run('__yoru.game.state.is("hard")&&__yoru.isPlaying()'), 'PC：はじめから「むずかしい」を えらべる'); ok(await b.run('!!__yoru.movie&&!document.getElementById("skip").hidden'), 'PC：2回目は「とばす」が 出る'); await press('KeyQ'); await b.wait(500); p = await pos(b); ok(!(await b.run('!!__yoru.movie')) && p.msg && Math.abs(p.x - 9.05) < 0.01, 'PC：Q で とばして はじまる');
  ok(!b.errors.length, 'PC：エラーなし', b.errors.join('|').slice(0, 300)); await b.close();
}
async function finger(w, h) {
  const b = await open({ w, h, touch: true }), N = w + 'x' + h + '：';
  const t = (type, pts) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) });
  const tap = async (x, y) => { await t('touchStart', [[x, y, 0]]); await b.wait(40); await t('touchEnd', []); await b.wait(100); };
  const read = async () => { for (let i = 0; i < 12 && (await pos(b)).msg; i++) { await b.wait(200); await tap(w * 0.3, h * 0.4); } };
  await tap(...await button(b, 'go')); await b.wait(300); await shot(b, w + '_0choose'); await tap(...await button(b, 'mild')); await b.wait(300); await shot(b, w + '_0level'); await tap(...await button(b, 'easyWay')); await b.wait(500); ok(await film(b, () => tap(w * 0.7, h * 0.4), w + '_0op'), N + 'タップで はじまりの 場面が すすむ'); ok((await pos(b)).msg && !(await b.run('__yoru.game.options.scare')), N + 'こわさ ひかえめで はじめる'); await shot(b, w + '_1intro'); await read(); ok(!(await pos(b)).msg, N + 'どこを タップしても よみすすむ');
  await put(b, 8, 1.5, -Math.PI / 2); const lx = w * 0.25, ly = h * 0.7, rx = w * 0.65, ry = h * 0.5;
  await t('touchStart', [[lx, ly, 1]]); await t('touchMove', [[lx, ly - 70, 1]]); await b.wait(700); let p = await pos(b); ok(p.x > 8.8, N + '左の指で 歩く', (p.x - 8).toFixed(2) + 'm');
  await t('touchStart', [[lx, ly - 70, 1], [rx, ry, 2]]); for (let i = 1; i <= 8; i++) { await t('touchMove', [[lx, ly - 70, 1], [rx + i * 8, ry, 2]]); await b.wait(30); }
  await shot(b, w + '_2walk'); const m = await pos(b); ok(m.yaw < -Math.PI / 2 - 0.15 && m.x > p.x, N + '歩きながら 右の指で 見回す', (m.yaw + Math.PI / 2).toFixed(2)); await t('touchEnd', []);
  await at(b, 15.1, 1.2, 15.1, 1.2, 0.1); await tap(...await button(b, 'look')); await b.wait(1400); ok((await pos(b)).msg, N + '「しらべる」ボタン'); await shot(b, w + '_3locked'); await read();
  await at(b, 3.95, -3.47, 3.32, 0.88, -3.15); await tap(w / 2, h / 2); await b.wait(300); p = await pos(b); ok(p.items[0] === 'keyB', N + '物を ちょくせつ タップして 拾う'); await read(); await b.wait(900);
  await at(b, 15.1, 1.6, 15.1, 1.2, 0.1); await shot(b, w + '_4tag'); const tag = await b.run('(()=>{const r=document.querySelector(".tag").getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()'); await tap(...tag); await b.wait(300); ok((await pos(b)).msg, N + 'もちものを タップ → せつめい'); await read();
  const on = sel => b.run(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height*.8]})()`), mid = sel => b.run(`(()=>{const r=document.querySelector('${sel}').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`);
  await b.run('(()=>{const G=__yoru.game;["sheet","chime","west"].forEach(G.state.set);["heart","lungs","stomach","gut"].forEach(p=>G.state.give("part_"+p));G.doors.M1.open||G.toggleDoor("M1")})()');
  await at(b, -5.45, -2.05, -5.45, 0.8, -3.2); await tap(...await button(b, 'look')); await b.wait(400); for (const k of [4, 3, 2, 3, 6]) await tap(...await on(`.key:nth-child(${k})`)); await b.wait(7200); ok(await b.run('__yoru.game.state.is("piano")'), N + 'ゆびで ピアノが とける'); await read(); await b.wait(1300); await read();
  await at(b, -18.3, -5.4, -19.05, 1.15, -6.2); await b.wait(100); await tap(w / 2, h / 2); await b.wait(400); for (const q of ['heart', 'lungs', 'stomach', 'gut']) { await tap(...await mid(`.part[data-p="${q}"]`)); await tap(...await mid(`.slot[data-p="${q}"] .hole`)); } await b.wait(1700); ok(await b.run('__yoru.game.state.is("jintai")'), N + 'ゆびで もけいが とける'); await read(); await b.wait(1300); await read();
  await b.run('(()=>{const e=document.getElementById("whisper");e.textContent="ろうかの はし、シャッターと はんたいがわに 行ってみよう。";e.hidden=false})()'); await shot(b, w + '_5whisper');
  await b.run('__yoru.load(2);0'); await b.wait(1600); for (let k = 0; k < 15 && !(await b.run('__yoru.closeup.isOpen()')); k++) { await read(); await b.wait(300); } await b.run('__yoru.closeup.close();["tanuki","tebukuro"].forEach(i=>__yoru.game.state.give("book_"+i));__yoru.game.state.give("card");0');
  await at(b, 13.4, -3.5, 12, 1.1, -3.5); await tap(...await button(b, 'look')); await b.wait(300); await read(); await b.wait(300); await shot(b, w + '_6shelf'); for (const id of ['tanuki', 'suika', 'kemuri', 'tebukuro']) await tap(...await mid('.spine[data-id="' + id + '"]'));
  for (let k = 0; k < 13; k++) { await b.wait(900); await read(); } ok(await b.run('__yoru.game.state.is("shelf")'), N + 'ゆびで 本だなが とける');
  await at(b, 3.6, -4.95, 2.12, 1.6, -4.95); await tap(w / 2, h / 2); await b.wait(300); await read(); const d0 = await b.run('__yoru.game.mysteries.portraits.v.dirs[1]'); await tap(w / 2, h / 2); await b.wait(500); ok(d0 !== await b.run('__yoru.game.mysteries.portraits.v.dirs[1]'), N + '絵を タップすると 目が うごく');
  await b.run('__yoru.load(1);0'); await b.wait(1500); for (let k = 0; k < 15 && !(await b.run('__yoru.closeup.isOpen()')); k++) { await read(); await b.wait(300); } await b.run('__yoru.closeup.close();0'); await at(b, 20.7, -3.5, 21.8, 1.42, -3.55); await tap(...await button(b, 'look')); await b.wait(400); await shot(b, w + '_7box');
  for (const [n, k] of [[1, 1], [2, 1], [3, 7]]) for (let i = 0; i < (k === 7 ? 3 : 1); i++) await tap(...await mid('.dial:nth-child(' + n + ') .' + (k === 7 ? 'down' : 'up'))); await tap(...await button(b, 'boxPull')); await b.wait(1300); await read(); ok(await b.run('__yoru.game.state.is("box")'), N + 'ゆびで かぎばこが あく');
  await at(b, 26, -1.7, 26, 0.7, -3); await tap(w / 2, h / 2); for (let k = 0; k < 7; k++) { await b.wait(700); await read(); } ok(await b.run('__yoru.game.state.is("kinjiro")'), N + '台を タップして ページを かえす');
  await at(b, 28.6, 1.4, 29.9, 1.2, 1.4); await tap(...await button(b, 'look')); for (let k = 0; k < 4; k++) { await b.wait(800); await read(); } await at(b, 24.9, -2.3, 23.7, 0.95, -2.47); await tap(w / 2, h / 2); await b.wait(300); await read(); await b.wait(5200); await shot(b, w + '_8name'); await tap(...await mid('#closeup .slip')); for (let k = 0; k < 4; k++) { await b.wait(500); await read(); } await b.wait(3300); await shot(b, w + '_9note'); await tap(...await mid('#closeup .slip')); await b.wait(1600); await read();
  await at(b, 24.9, -2.3, 26.8, 1.1, -1.1); await b.wait(600); await shot(b, w + '_10crowd'); for (let k = 0; k < 12 && !(await b.run('__yoru.game.state.is("friends")')); k++) { await read(); await b.wait(200); } await at(b, 28.6, 1.5, 30, 1.3, 1.5); await tap(...await button(b, 'look')); await b.wait(2000); await read(); await put(b, 28.8, 1.5, -Math.PI / 2); await t('touchStart', [[lx, ly, 1]]); await t('touchMove', [[lx, ly - 70, 1]]); await b.wait(2600); await t('touchEnd', []); ok(await film(b, () => tap(w * 0.7, h * 0.4), w + '_11ed'), N + 'おわりの 場面'); await b.wait(1500); ok(await b.run('!document.getElementById("ending").hidden'), N + 'ゆびで さいごまで'); await shot(b, w + '_11end');
  await tap(...await button(b, 'toTitle')); await b.wait(2500); ok(await b.run('!document.getElementById("menu").hidden&&document.getElementById("ending").hidden'), N + '題の 画面へ もどる'); await tap(...await button(b, 'setting')); await b.wait(300); await shot(b, w + '_12setting');
  ok(!b.errors.length, N + 'エラーなし', b.errors.join('|').slice(0, 300)); await b.close();
}
// むずかしい：おばけの わすれもの（1階 → 2階 → 3階 → 2階 → 1階）を ゆびで さいごまで
async function lost(w, h) {
  const b = await open({ w, h, touch: true }), N = w + 'x' + h + ' わすれもの：', is = f => b.run('__yoru.game.state.is("' + f + '")'), has = i => b.run('__yoru.game.state.has("' + i + '")'), floor = () => b.run('__yoru.floor');
  const t = (type, pts) => b.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y, id]) => ({ x, y, id })) }), tap = async (x, y) => { await t('touchStart', [[x, y, 0]]); await b.wait(40); await t('touchEnd', []); await b.wait(120); };
  const read = async () => { for (let i = 0; i < 40; i++) { if (!(await pos(b)).msg) { await b.wait(350); if (!(await pos(b)).msg) break; } await tap(w * 0.3, h * 0.4); } };
  const on = async sel => { const r = await b.run(`(()=>{const q=document.querySelector('${sel}');if(!q)return null;const r=q.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;return [x,y,r.x>=0&&r.y>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&(document.elementFromPoint(x,y)===q||q.contains(document.elementFromPoint(x,y)))]})()`); if (!r || !r[2]) ok(false, N + 'おせる ' + sel, String(r)); else await tap(r[0], r[1]); };
  const take = async (...v) => { await at(b, ...v); await b.wait(150); await tap(...await button(b, 'look')); await b.wait(400); await read(); await b.wait(200); };
  const walk = async (x, z, yaw, to) => { await put(b, x, z, yaw); await t('touchStart', [[w * 0.25, h * 0.7, 1]]); await t('touchMove', [[w * 0.25, h * 0.7 - 70, 1]]); for (let i = 0; i < 80 && (await floor()) !== to; i++) await b.wait(100); await t('touchEnd', []); await b.wait(1900); ok((await floor()) === to, N + to + '階へ 歩いて 出る'); await shot(b, w + '_L' + to); await read(); await b.run('__yoru.closeup.close();0'); };
  const dial = async code => { for (let i = 0; i < 3; i++) for (let k = 0; k < 10 && (await b.run('__yoru.game.mysteries.keybox.v.dial[' + i + ']')) !== code[i]; k++) await on('.dial:nth-child(' + (i + 1) + ') .up'); await tap(...await button(b, 'boxPull')); await b.wait(1300); await read(); };
  const { HARD_CODE } = await import('../js/mysteries/keybox.js'), { INNER } = await import('../js/mysteries/kasane.js'), W = Math.PI / 2, E = -W;
  await b.run(`localStorage.setItem('yoru-set',JSON.stringify({scare:false,bright:false,speed:1,sound:true}));localStorage.setItem('yoru-save',JSON.stringify({floor:1,items:['note'],flags:['hard','chime','piano','jintai','kaidan','shelf','portrait','sawPole']}));0`);
  await b.send('Page.reload'); await b.wait(3000); await tap(...await button(b, 'go')); await b.wait(900); await read(); await b.run('__yoru.closeup.close();0'); await b.wait(300); await read(); ok((await floor()) === 1 && (await is('hard')), N + '1階から つづける');
  await take(20.7, -3.5, 21.8, 1.42, -3.55); await dial(HARD_CODE); ok((await has('keyU')) && !(await is('box')), N + '1つ目の ふた → 階だんの かぎ'); await b.run('__yoru.closeup.close();0'); await read();
  await take(5.1, -3.2, 5.1, 1.2, -4.4); await b.wait(700); await take(4.9, -3.9, 5.24, 0.6, -5.16); ok(await has('hankachi'), N + 'ハンカチ'); await take(3.6, -4.6, 3.75, 0.06, -5.6); ok(await has('makura'), N + 'まくら');
  await take(1.4, 1.5, 0, 1.2, 1.5); await b.wait(1200); await walk(1.4, 1.5, W, 2);
  await take(24.6, 1.5, 26, 1.2, 1.5); await b.wait(1200); await walk(24.6, 1.5, E, 3);
  await take(-16.8, -4.1, -16.8, 0.8, -5.06); ok(await has('efude'), N + '絵筆');
  await take(-5.45, -2.05, -5.45, 0.9, -3.2); await shot(b, w + '_Lgive'); await on('.gift[data-id=makura]'); ok(await has('makura'), N + 'ちがう 物は わたらない'); await on('.gift[data-id=hankachi]'); await b.wait(1300); await read(); ok(await has('kami1'), N + 'ピアノの 前の 子から 紙');
  await take(-18.3, -5.4, -19.05, 1.15, -6.2); await on('.gift[data-id=makura]'); await b.wait(1300); await read(); ok(await has('kami2'), N + '人体もけいから 紙');
  await walk(26.6, 1.5, E, 2); await take(3.6, -1, 2.12, 1.6, -1); await on('.gift[data-id=efude]'); await b.wait(1300); await read(); ok(await has('kami3'), N + 'ぼうしの 人から 紙'); await shot(b, w + '_Lbag');
  await take(1.4, 1.2, 0, 1.2, 1.2); await b.wait(1200); await walk(1.2, 1.5, W, 1);
  await take(20.7, -3.5, 21.8, 1.42, -3.55); await shot(b, w + '_Lbox'); { const q = await b.run(`(()=>{const q=[...document.querySelectorAll('#closeup button')].find(q=>q.textContent==='紙を かさねる'),r=q.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()`); await tap(...q); } await b.wait(500); await shot(b, w + '_Lkasane');
  const right = i => b.run('(m=>m[0]===1&&m[3]===1)(__yoru.game.mysteries.kasane.v.at[' + i + '])'); for (let i = 0; i < 3; i++) for (let k = 0; k < 8 && !(await right(i)); k++) await on(k === 4 ? '[data-flip="' + i + '"]' : '[data-turn="' + i + '"]');
  await b.wait(1500); ok(await is('kasane'), N + '3まいの 向きが そろう'); await shot(b, w + '_L264'); await b.run('__yoru.closeup.close();0'); await read();
  await take(20.7, -3.5, 21.8, 1.42, -3.55); await dial(INNER); ok((await is('box')) && (await has('page')), N + '2つ目の ふた → げんかんの かぎ と ページ'); await shot(b, w + '_Lopen'); ok(!b.errors.length, N + 'エラーなし', b.errors.join('|').slice(0, 300)); await b.close();
}
// 縦むき：案内だけ 出て、横に すると 遊べる。遊んでいる とちゅうで 縦に したら ひとやすみ
async function upright(w, h) {
  const b = await open({ w, h, touch: true }), N = w + 'x' + h + '：', seen = () => b.run('!document.getElementById("turn").hidden'), size = async (a, c) => { await b.send('Emulation.setDeviceMetricsOverride', { width: a, height: c, deviceScaleFactor: 1, mobile: true }); await b.wait(400); };
  ok(await seen(), N + '縦だと 案内が 出る'); await shot(b, w + '_turn'); await size(h, w); ok(!(await seen()), N + '横に すると 遊べる'); await b.run('__yoru.setPlaying(true);0'); await b.wait(300); await size(w, h); ok(await seen() && !(await pos(b)).on, N + 'とちゅうで 縦に すると ひとやすみ'); await size(h, w); ok(!(await seen()) && await b.run('!document.getElementById("menu").hidden'), N + '横に もどすと つづけられる'); ok(!b.errors.length, N + 'エラーなし', b.errors.join('|').slice(0, 300)); await b.close();
}
// 音：1つずつ 計算で 鳴らして、大きすぎ・無音・割れ が ないか
async function audio() {
  const b = await open({ w: 800, h: 600 });
  const res = await b.run(`(async()=>{const {SOUNDS,createKit}=await import('/js/core/audio.js'),out={};for(const n in SOUNDS){const c=new OfflineAudioContext(2,44100*(n==='chime'?11:n==='shutterUp'?5:3),44100),k=createKit(c);k.master.gain.value=.9;SOUNDS[n](k,.05,{wood:true});const d=(await c.startRendering()).getChannelData(0);let p=0,s=0,m=0;for(let i=0;i<d.length;i++){p=Math.max(p,Math.abs(d[i]));s+=d[i]*d[i];if(i%2205===2204){m=Math.max(m,Math.sqrt(s/2205));s=0}}out[n]=[+p.toFixed(3),+m.toFixed(3)]}return out})()`);
  for (const [n, [p, m]] of Object.entries(res)) ok(p > 0.004 && p < 0.5, '音 ' + n, '山 ' + p + ' 大きさ ' + m);
  await b.close();
}
(async () => { if (process.argv[3] === 'lost') { await lost(1280, 800); await lost(667, 375); console.log(bad ? bad + ' 件 だめ' : 'ぜんぶ OK'); process.exit(bad ? 1 : 0); } if (process.argv[3] !== 'touch') await pc(); const only = +process.argv[4]; for (const [w, h] of [[1280, 800], [844, 390], [667, 375]]) if (!only || only === w) await finger(w, h); if (!only) { await lost(1280, 800); await lost(667, 375); } await upright(800, 1280); await upright(390, 844); await audio(); console.log(bad ? bad + ' 件 だめ' : 'ぜんぶ OK'); process.exit(bad ? 1 : 0); })();
