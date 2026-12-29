// 検査: node tools/smoke.js
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..'), load = f => import(pathToFileURL(path.join(root, f)).href);
let bad = 0; const heard = new Set();
const ok = (c, name, more = '') => { if (!c) bad++; console.log((c ? 'OK  ' : 'NG  ') + name + (more ? '  ' + more : '')); };
const files = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? files(d + '/' + e.name) : [d + '/' + e.name]);
const KANJI = '一右雨円王音下火花貝学気九休玉金空月犬見五口校左三山子四糸字耳七車手十出女小上森人水正生青夕石赤千川先早草足村大男竹中虫町天田土二日入年白八百文木本名目立力林六' +
  '悪安暗医委意育員院飲運泳駅央横屋温化荷界開階寒感漢館岸起期客究急級宮球去橋業曲局銀区苦具君係軽血決研県庫湖向幸港号根祭皿仕死使始指歯詩次事持式実写者主守取酒受州拾終習集住重宿所暑助昭消商章勝乗植申身神真深進世整昔全相送想息速族他打対待代第題炭短談着注柱丁帳調追定庭笛鉄転都度投豆島湯登等動童農波配倍箱畑発反坂板皮悲美鼻筆氷表秒病品負部服福物平返勉放味命面問役薬由油有遊予羊洋葉陽様落流旅両緑礼列練路和' +
  '引羽雲園遠何科夏家歌画回会海絵外角楽活間丸岩顔汽記帰弓牛魚京強教近兄形計元言原戸古午後語工公広交光考行高黄合谷国黒今才細作算止市矢姉思紙寺自時室社弱首秋週春書少場色食心新親図数西声星晴切雪船線前組走多太体台地池知茶昼長鳥朝直通弟店点電刀冬当東答頭同道読内南肉馬売買麦半番父風分聞米歩母方北毎妹万明鳴毛門夜野友用曜来里理話';

(async () => {
  for (const f of [...files('js'), ...files('tools')].filter(f => f.endsWith('.js'))) {
    let e = ''; try { execFileSync(process.execPath, ['--check', path.join(root, f)], { stdio: 'pipe' }); } catch (x) { e = String(x.stderr).slice(0, 300); }
    if (e) ok(false, '書きまちがい ' + f, e);
  }
  { const { make } = require('./pack.js'), m = make(); ok(m.old === m.text, '電波なしの 一覧（sw.js）が 新しい', m.old === m.text ? m.version : 'node tools/pack.js を 動かす'); }
  const { T } = await load('js/text/ja.js'), texts = JSON.stringify(T).replace(/<ruby>.*?<\/ruby>/g, '').replace(/「(ホーム画面に追加|共有)」/g, '') /* 端末の ボタンの 名前は そのまま 書く */;
  const hard = [...new Set(texts.match(/\p{Script=Han}/gu) || [])].filter(c => !KANJI.includes(c));
  ok(!hard.length, 'ことば：小3までの漢字だけ', hard.join(''));

  // はじまりと おわりの 場面：さいごまで 進む・ことばの 長さ・ライトを とるまで まつ・見回せる 向きが つながる
  { const { opening, epilogue, createMovie, STAND } = await load('js/core/movie.js'), { SOUNDS } = await load('js/core/audio.js'), S3 = (await load('js/world/floor3.js')).floor3().start;
    ok(STAND.px === S3.x && STAND.pz === S3.z && STAND.yaw === S3.yaw, '場面：立ちあがる 所と はじまる 場所が 同じ');
    for (const [n, steps] of [['はじまり', opening()], ['はじまり（びっくり なし・2回目）', opening({ scare: false, again: true })], ['おわり', epilogue()], ['おわり（4階の 子）', epilogue({ eighth: true })], ['おわり（朝の 答え合わせ）', epilogue({ asa: ['kinjiro', 'statue', 'kage'] })], ['おわり（4階の 子と 朝の 答え合わせ）', epilogue({ eighth: true, asa: ['kinjiro', 'statue', 'kage'] })]]) for (const quick of [false, true]) {
      const said = [], sounds = [], calls = []; let ended = 0, t = 0, nan = false; const m = createMovie(steps, { onCaption: s => s && said.push(s), sound: s => sounds.push(s), onCall: c => calls.push(c), onEnd: () => ended++ });
      while (!ended && t < 200) { m.update(0.05); t += 0.05; nan ||= Object.values(m.v).some(q => typeof q === 'number' && !isFinite(q)); if (quick) m.tap(); else if (m.waiting()) { m.update(30); if (m.isOver()) nan = true; m.tap(); } }
      const wide = said.filter(s => s.split('\n').length > 2 || s.split('\n').some(l => [...l].length > 20)), isOp = !n.startsWith('おわり'); ok(ended === 1 && !nan && !wide.length && sounds.every(s => SOUNDS[s]) && (isOp ? calls.includes('torch') && m.v.px === STAND.px && t < 70 : calls.includes('morning') && t < (n.includes('4階') ? 132 : 110) + (n.includes('答え') ? 48 : 0)) && !(n.includes('なし') && sounds.includes('rattle')), '場面：' + n + (quick ? '・いそいで' : ''), t.toFixed(0) + '秒 ' + wide.join(' '));
    }
    let end = 0; const m = createMovie(opening(), { onEnd: () => end++ }); m.skip(); m.skip(); ok(end === 1 && m.isOver(), '場面：とばせる');
    const { metAsa } = await load('js/core/asa.js'), met = (f, scare = true) => metAsa(k => f.includes(k), scare).join(); ok(met([]) === 'kinjiro' && met(['patrol']) === 'kinjiro,kage' && met(['patrol', 'statue']) === 'kinjiro,statue,kage' && met(['patrol', 'sawStatue'], false) === 'kinjiro', '朝の 答え合わせ：会った 相手だけ・びっくり なし では きんじろうだけ'); }

  const { NAZO, nazoOf, rollNazo } = await load('js/mysteries/nazo.js'), night = n => Object.keys(NAZO).map(k => `nz_${k}_${n}`), NIGHTLY = [0, 1, 2, 3];
  const { BOXES } = await load('js/mysteries/keybox.js'), CODE = BOXES[0].code;
  const { GLYPHS } = await load('js/world/glyphs.js'), wall = Object.entries(T).filter(([k]) => /^(board|poster|sign|calligraphy4|plateName|noteEight|seals[12]?|sketchHard$|cardDays|cardHardTitle|riddles|spots|calligraphy|books$|plate|kashi|record[TF]|boxMemo|kamiWords|letter|tagName|noteWords|mirrorWord)/.test(k)).map(([, v]) => JSON.stringify(typeof v === 'object' ? Object.values(v) : v)).join('');
  const none = [...new Set((wall + JSON.stringify(BOXES.map(b => b.kids)) + T.cardTitle + T.cardFoot + T.sketchTitle + T.sketchFoot + Object.values(T.zukan).map(z => z.memo.join('') + z.truth.join('') + T.zukanTruth + T.zukanRumor).join('')).replace(/null|[\s"\[\],]/g, ''))].filter(c => !GLYPHS[c]); ok(!none.length, 'ことば：かべや 黒板の 字は ぜんぶ 手書きの 形が ある', none.join(''));
  const { floor3 } = await load('js/world/floor3.js'), { CFG } = await load('js/config.js');
  const { isFree } = await load('js/core/collision.js'), { createPlayer } = await load('js/core/player.js');
  const F = floor3(), r = CFG.player.radius, [bx0, bz0, bx1, bz1] = F.bounds;
  ok(isFree(F.start.x, F.start.z, r, F.colliders), 'はじまる場所が 壁や家具の中ではない');

  // メッセージは 1ページ 2行・1行 20字まで
  const pages = [...Object.values(T.look), ...Object.values(T.look4), ...Object.values(T.lookMoved), ...Object.values(T.fudaFind), ...Object.values(T.fudaGone), T.fudaAll, T.statueKnown, T.handBye, T.kinjiroKnown, T.kinjiroKnownSoft, T.upBack, T.upGone, T.stainAfter, T.floor4Intro, T.cartCaught, T.cartCaughtAgain, T.door8, T.door8Open, T.lonely, T.lonelyBehind, T.yotsubaAsk, T.yotsubaMeet, T.yotsubaCart, T.yotsubaWrite, ...T.crowdSecret.map(q => q[2]), ...Object.values(T.items).map(i => i.look), T.intro, T.lockedB, T.unlockB, T.gotKeyB, T.gotSheet, T.afterChime, T.sealTwo, T.sealOne, T.shutterOpens, T.gotNote, T.gotPart, T.gotAllParts, T.pianoDone, T.pianoQuiet, T.jintaiFirst, T.jintaiDone, T.jintaiSleeps, T.peelFirst, T.peelLast, T.loopFirst, T.loopAgain, T.stepNumber + '0', T.stepFound, T.kaidanDone, T.floor2Intro, T.sealTwo2, T.sealOne2, T.gotCard, T.gotBook.replace('#', 'りんごを数える子'), T.putBooks, T.shelfFirst, T.shelfWord, T.shelfDone, T.portraitFirst, T.portraitDoneLook, T.womanLook, T.womanDone, T.portraitDone, T.peelLast2, T.floor1Intro, T.kinjiroMeet, T.kinjiroMeetSoft, T.caughtFirst, T.caughtAgain, T.caughtAgainPage, T.caughtDoze, T.gotBox, T.gotBoxSoft, T.boxEmpty, T.pedestalLook, T.pedestalPut, T.kinjiroDone, T.kinjiroRests, T.peelLast1, T.sealExit, T.mirrorAfter, T.handLook, T.curtainOpen, T.exitVoice, T.exitNoShoes, T.shoesWear, T.shoesOn, T.named, T.behind, T.bye, ...T.crowd.map(c => c[1]), ...T.crowdSecret.map(c => c[2]), T.clockMoves, ...Object.values(T.lookHard), T.gotSheetMore, T.gotSheetAll, T.gotPartsHard, T.stepNumberHard, T.stepFoundHard, T.patrolCaught, T.patrolTwist, T.statueTwist, T.cartTwist, T.patrolCaughtAgain, T.statueFirst, T.statueCaught, T.statueCaughtAgain, T.statueLook, T.gotInner, T.upOpen, T.upForgot, T.curtainPull, T.keepIt, T.floor1Back, T.floor1BackAll, T.floor2Back, T.floor3Back, ...Object.values(T.lookBack), ...Object.values(T.lostAsk), ...Object.values(T.lostThanks), T.gotKami, T.gotKamiAll].flat();
  const long = pages.filter(p => p.split('\n').length > 2 || p.split('\n').some(l => [...l].length > 20));
  ok(!long.length, 'ことば：原稿用紙（20字×2行）に おさまる', long.join(' / '));
  ok(F.things.every(t => T.names[t.id]) && F.things.every(t => t.door || t.item || T.look[t.id] || ['piano', 'jintai', 'step', 'boardR'].includes(t.id)), 'しらべられる物に ぜんぶ 名前と ことばが ある', F.things.length + ' こ');

  // ---- 通しで 遊ぶ（画面なし）
  const { floor2 } = await load('js/world/floor2.js'), { floor2Events } = await load('js/world/floor2events.js'), { SHELVES } = await load('js/mysteries/shelf.js'), ORDER = SHELVES[0].order, { TARGETS, SKETCH, START } = await load('js/mysteries/portraits.js'), TARGET = TARGETS[0];
  const { floor1 } = await load('js/world/floor1.js'), { floor1Events } = await load('js/world/floor1events.js');
  const { yard, climb, NOBORI } = await load('js/world/nobori.js'), { yardEvents, climbEvents } = await load('js/mysteries/nobori.js');
  const { floor4 } = await load('js/world/floor4.js'), { floor4Events } = await load('js/world/floor4events.js');
  const { createGame } = await load('js/core/game.js'), { floor3Events } = await load('js/world/floor3events.js'), { pick } = await load('js/core/interact.js');
  function play({ scare = true, floor = 3, carry, hard = false, nazo = 0, more = {} } = {}) {
    if (nazo) carry = carry ? { ...carry, flags: [...night(nazo), ...carry.flags] } : { items: [], flags: night(nazo), fresh: true };
    if (hard) carry = carry ? { ...carry, flags: ['hard', ...carry.flags] } : { items: [], flags: ['hard'], fresh: true };
    const data = { 6: yard, 5: climb, 4: floor4, 3: floor3, 2: floor2, 1: floor1 }[floor](hard, !!carry && carry.flags.includes('back'), (more.clear || !!carry && carry.flags.includes('again')) && !(carry && carry.flags.includes('eighth')), nazoOf(carry && carry.flags)), left = [], player = createPlayer(data.start, data.colliders), log = [], sounds = [], whispers = [];
    let pg = null, th = null;
    const message = { isOpen: () => !!pg, open(p, t) { pg = [...p]; th = t; log.push(...p); }, advance() { pg.shift(); if (!pg.length) { const f = th; pg = th = null; if (f) f(); } } };
    const closeup = { kind: '', api: null, isOpen: () => !!closeup.kind, open(k, a) { closeup.kind = k; closeup.api = a; }, close() { closeup.kind = ''; } };
    const game = createGame({ data, player, message, closeup, sound: n => { sounds.push(n); heard.add(n); if ((n === 'jolt' || n === 'batan') && !scare) ok(false, 'びっくり なしなのに 大きな音'); if (!scare && ['gasp', 'koeN', 'koeA', 'koeMu', 'koeKusu'].includes(n)) ok(false, 'びっくり なしなのに おばけの 声', n); }, onItems() {}, onWhisper: w => whispers.push(w), options: { scare, vary: false, random: () => 0.34, ...more }, events: { 6: yardEvents, 5: climbEvents, 4: floor4Events, 3: floor3Events, 2: floor2Events, 1: floor1Events }[floor], carry, onLeave: n => left.push(n), onEnd: () => left.push('end') });
    const read = () => { while (message.isOpen()) message.advance(); };
    // 2秒 いじょう 待つ ときは、見せ場（ことばと おふだが つづく ことも ある）が おわって おちつくまで 待つ
    const tick = () => { game.update(1 / 30); read(); }, run = s => { let was = false; for (let i = 0; i < s * 30; i++) { tick(); was = was || game.showing; } if (s < 2 || !was) return; for (let i = 0, calm = 0; i < 1800 && calm < 60; i++) { tick(); calm = game.showing || game.busy() ? 0 : calm + 1; } };
    const get = id => data.things.find(t => t.id === id || t.door === id);
    // その物の 近くまで 行って 見つめて しらべる
    const use = (id, x, z) => { player.x = x; player.z = z; const b = get(id).b, v = [(b[0] + b[3]) / 2 - x, (b[1] + b[4]) / 2 - CFG.player.eye, (b[2] + b[5]) / 2 - z], n = Math.hypot(...v); const t = game.target(v.map(k => k / n)); game.act(v.map(k => k / n)); return t && (t.id === id || t.door === id); };
    return { left, data, player, game, closeup, whispers, log, sounds, read, run, get, use };
  }
  // 遊ぶたびに かわる びっくり
  {
    const N = '遊ぶたび：', ready = (P, f) => { P.read(); for (const q of ['chime', 'girl', 'metKinjiro', 'locker', 'patrol', 'hand', 'thud', 'ban', 'hita']) P.game.state.set(q); if (f !== 1) P.game.mysteries[f === 3 ? 'patrol' : 'statue'].v[f === 3 ? 'times' : 'caught'] = 99; if (f === 1) P.game.mysteries.kinjiro.still(); };
    const hall = (P, x = 12, yaw = -Math.PI / 2) => Object.assign(P.player, { x, z: 1.5, yaw, pitch: 0, vx: 0, vz: 0 }), done = { 3: new Set(), 2: new Set(), 1: new Set() }, stuck = [], shots = new Set();
    for (let n = 0; n < 60; n++) for (const f of [3, 2, 1]) {
      const P = play({ floor: f, carry: f === 3 ? undefined : { items: ['note'], flags: [] }, more: { vary: true, random: Math.random, onSeen: k => shots.add(k) } }), o = P.game.mysteries.odoroki; P.run(2); ready(P, f);
      for (const c of [...o.cards]) { hall(P); if (!o.begin(c)) { stuck.push(f + c.kind); continue; } done[f].add(c.kind); o.cards.length = 0; if (c.kind === 'window') hall(P, o.v.x + 1); P.run(3); P.player.yaw += Math.PI; P.run(4); hall(P, 20); P.run(26); if (P.game.dim > 0) P.run(2.5); /* 「ふり」の 暗さが 重なった とき */ if (o.v.kind || o.v.show || P.game.dim > 0) stuck.push(f + c.kind + ' おわらない'); }
    }
    ok(shots.size === 7, '図かん：びっくりは 7つとも 見られる', [...shots].join());
    ok(!stuck.length, N + 'どれも 始まって おわる', [...new Set(stuck)].join()); ok(done[3].size === 7 && done[2].size === 5 && done[1].size === 7, N + 'ぜんぶの しゅるいが 出る', [3, 2, 1].map(f => done[f].size).join());
    let same = 0; for (let n = 0; n < 50; n++) for (const f of [3, 2, 1]) { const last = { [f]: ['dash', 'dark'] }, P = play({ floor: f, carry: f === 3 ? undefined : { items: ['note'], flags: ['odo_ball', 'odo_window'] }, more: { vary: true, random: Math.random, last } }); if (P.game.mysteries.odoroki.cards.some(c => last[f].includes(c.kind)) || P.game.mysteries.odoroki.cards.length !== 2) same++; } ok(!same, N + 'まえと 同じ ものは 出ない');
    for (const scare of [true, false]) { const got = []; if (!scare) shots.clear(); for (const f of [3, 2, 1]) { const P = play({ scare, floor: f, carry: f === 3 ? undefined : { items: ['note'], flags: [] }, more: { vary: true, random: Math.random, onOdoroki: (a, k) => got.push(a + k[k.length - 1]), onSeen: k => shots.add(k) } }); P.run(2); ready(P, f); for (let i = 0; i < 40; i++) { hall(P, 8 + i % 3 * 4, i % 2 ? Math.PI / 2 : -Math.PI / 2); P.run(5); } } if (!scare) ok(!shots.size, '図かん：びっくり なしなら のらない'); ok(got.length === (scare ? 6 : 0), N + (scare ? '歩いていると 階ごとに 2つ 出る' : 'びっくり なしなら 出ない'), got.join()); }
  }
  // とけた 瞬間の 見せ場：立つ 所が かべの 中で ない・いつも おわる・そのあいだ 歩けない／しらべられない・ことばは おわってから
  {
    const bad = []; for (const hard of [false, true]) for (const nazo of [0, 1, 2, 3]) for (const who of ['piano', 'shelf', 'portrait']) for (const scare of [true, false]) {
      const f = who === 'piano' ? 3 : 2, P = play({ scare, hard, nazo, floor: f, carry: f === 3 ? undefined : { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan'] } }), G = P.game, S = G.state, M = G.mysteries; P.run(3); P.closeup.close(); S.set('chime');
      if (who === 'piano') { for (const id of ['sheet', 'sheet_b', 'sheet_c']) S.give(id); M.piano.goal.forEach(i => M.piano.press(i)); } else if (who === 'shelf') { for (const id of M.shelf.set.lost) S.set('back_' + id); M.shelf.set.order.forEach(M.shelf.pull); } else for (let i = 0; i < 4; i++) while (M.portraits.v.dirs[i] !== M.portraits.target[i]) M.portraits.turn(i);
      let t = 0; while (!G.showing && t < 200) { P.run(0.1); t++; } const p = P.player, at = [p.x, p.z]; if (!G.showing) bad.push(who + ' 始まらない'); if (!isFree(p.x, p.z, CFG.player.radius, P.data.colliders)) bad.push(who + ' かべの 中 ' + at); if (G.snapshot() || G.target()) bad.push(who + ' さいちゅう');
      const words = P.log.length; t = 0; while (G.showing && t < 200) { P.run(0.1); t++; } if (t < 40 || t > 145) bad.push(who + ' 長さ ' + t / 10); if (who !== 'shelf' && P.log.length > words + 6) bad.push(who + ' ことば'); P.run(9); if (G.busy() || !S.is(who) || !isFree(p.x, p.z, CFG.player.radius, P.data.colliders)) bad.push(who + ' おわらない'); if (who === 'piano' && M.piano.v.notes.length !== M.piano.goal.length + 9) bad.push('音ぷ ' + M.piano.v.notes.length);
    } ok(!bad.length, '見せ場：3つとも 始まって おわる（むずかしさ・答え・びっくりの どれでも）', [...new Set(bad)].join(' / '));
  }
  // 13だん目が にげる 見せ場：どの 夜でも 始まって おわる・立つ 所が かべの 中で ない・びっくり なし では 足音が しない
  {
    const bad = []; for (const hard of [false, true]) for (const nazo of [0, 1, 2, 3]) for (const scare of [true, false]) {
      const P = play({ scare, hard, nazo, floor: 3 }), G = P.game, S = G.state, K = G.mysteries.kaidan, id = [hard, nazo, scare].join(); for (const f of ['sheet', 'chime', 'piano', 'jintai', 'shutter']) S.set(f); P.run(1); P.closeup.close(); G.openNow('S'); G.remove('step'); Object.assign(P.player, { x: 28, z: 1.5 }); P.run(0.2); P.sounds.length = 0;
      K.find(P.data.stairs.fake); let t = 0; while (!G.showing && t++ < 50) P.run(0.1); if (!G.showing) bad.push(id + ' 始まらない'); if (!isFree(P.player.x, P.player.z, CFG.player.radius, P.data.colliders)) bad.push(id + ' かべの 中'); if (K.find(P.data.stairs.fake)) bad.push(id + ' 2回');
      const words = P.log.length; t = 0; while (G.showing && t < 250) { P.run(0.1); t++; if (P.log.length > words && G.showing) bad.push(id + ' ことばが 早い'); } if (t < 70 || t > 175) bad.push(id + ' 長さ ' + t / 10); P.run(5); if (!S.is('kaidan') || K.v.t !== -1 || Math.abs(K.height(33) + 1.8) > 0.02 || G.busy()) bad.push(id + ' おわらない'); if (P.sounds.includes('hadashi') !== scare) bad.push(id + ' 足音'); if (P.sounds.filter(n => n === 'kazoe').length !== 12) bad.push(id + ' 数字');
    } ok(!bad.length, '13だん目が にげる：いつでも 始まって おわる', [...new Set(bad)].join(' / '));
  }
  // つかまった あとの 場面：1回目・みじかい・3回目。どれも おわる・ほけん室に いる・まぶたと 目が もとに もどる・1秒たてば とばせる
  {
    const bad = [];
    for (const hard of [false, true]) for (const page of [false, true]) for (const skip of [false, true]) for (const before of [0, 1, 2, 3]) {
      const id = [before + 1 + '回目', hard ? 'むずかしい' : '', page ? 'ページあり' : '', skip ? 'とばす' : ''].join(' '), P = play({ hard, floor: 1, carry: { items: page ? ['note', 'page'] : ['note'], flags: ['metKinjiro', ...(before ? ['caughtOnce'] : [])], caught: { kinjiro: before, other: 0 } } }), G = P.game, k = G.mysteries.kinjiro.v, y = G.mysteries.yomu.v, tick = () => { G.update(1 / 30); P.read(); };
      P.run(2); P.closeup.close(); Object.assign(P.player, { x: 18, z: 1.5 }); Object.assign(k, { x: 18.4, z: 1.5, mode: 'chase' }); let t = 0, max = 0, bads = 0; tick(); for (let i = 0; i < 70 && (!G.showing || G.grabbing); i++) tick();
      if (!G.showing || k.mode !== 'show') { bad.push(id + ' 始まらない'); continue; } if (!isFree(P.player.x, P.player.z, CFG.player.radius, P.data.colliders)) bad.push(id + ' かべの 中'); if (y.kind !== ['long', 'short', 'doze', 'short'][before]) bad.push(id + ' ' + y.kind);
      while (G.showing && t < 600) { if (skip) { const n = t === 15 || t === 36; if (n) G.act(); if (t === 15 && y.waking) bads++; } tick(); t++; max = Math.max(max, G.lid); if (G.showing && G.snapshot()) bads++; }
      if (t > (skip ? 100 : before ? 270 : 330)) bad.push(id + ' 長さ ' + (t / 30).toFixed(1)); if (bads) bad.push(id + ' さいちゅう'); if (before !== 2 && max < 0.99) bad.push(id + ' まぶた');
      for (let i = 0; i < 40; i++) tick(); if (G.busy() || G.lid || G.zoom !== 1 || G.skipShow || k.show || k.mode === 'show' || P.player.x > 5 || P.player.z > -2 || P.player.pitch || k.caught !== before + 1 || S0(P) !== page) bad.push(id + ' もどらない'); if (!P.log.includes((before === 2 ? T.caughtDoze : before ? T.caughtAgain : T.caughtFirst)[0])) bad.push(id + ' ことば');
    }
    function S0(P) { return P.game.state.has('page'); }
    ok(!bad.length, 'つかまった あと：本を 読まされて ほけん室で 目が さめる', [...new Set(bad)].join(' / '));
  }
  // つかまった あと（かげ・石こうの 人・ワゴン）
  {
    const bad = [], N3 = [['patrol', 3, 'patrol'], ['statue', 2, 'statue'], ['wagon', 4, 'cart']];
    for (const hard of [false, true]) for (const skip of [false, true]) for (const [m, f, who] of N3) for (const before of [0, 1, 2, 3]) {
      const id = [who, before + 1 + '回目', hard ? 'むずかしい' : '', skip ? 'とばす' : ''].join(' '), P = play({ hard, floor: f, carry: { items: ['note'], flags: ['chime', 'again', 'in4', ...(f < 3 ? ['piano', 'jintai', 'kaidan'] : []), ...(before ? [who + 'Caught'] : [])], caught: { [who]: before }, from: f === 4 ? 3 : f + 1 }, more: { clear: true } }), G = P.game, M = G.mysteries[m], home = [M.v.x, M.v.z], tick = () => { G.update(1 / 30); P.read(); };
      P.run(1.9); P.closeup.close(); M.scene.go(P.data.start); let t = 0, over = 0; for (let i = 0; i < 70 && (!G.showing || G.grabbing); i++) tick(); if (!G.showing) { bad.push(id + ' 始まらない'); continue; }
      if (M.scene.v.kind !== ['long', 'short', 'twist', 'short'][before]) bad.push(id + ' しゅるい'); if (!isFree(P.player.x, P.player.z, CFG.player.radius, P.data.colliders) || Math.abs(P.data.heightAt(P.player.x)) > 0.01) bad.push(id + ' かべの 中'); if (!isFree(M.v.x, M.v.z, 0.2, P.data.colliders.filter(c => f !== 2 || c[0] !== home[0] - 0.16))) bad.push(id + ' 相手が かべの 中');
      while (G.showing && t < 500) { if (skip && t === 36) G.act(); tick(); t++; if (G.showing && G.snapshot()) over++; } if (t > (skip ? 70 : [330, 150, 230, 150][before]) || over) bad.push(id + ' 長さ ' + (t / 30).toFixed(1));
      for (let i = 0; i < 45; i++) tick(); if (G.busy() || G.lid || G.dim || G.zoom !== 1 || G.skipShow || M.v.mode === 'show' || M.scene.v.t !== -1 || Math.hypot(P.player.x - P.data.start.x, P.player.z - P.data.start.z) > 0.01 || G.state.caught[who] !== before + 1 || (f === 2 && M.v.x !== home[0])) bad.push(id + ' もどらない'); if (!P.log.includes((before === 2 ? T[who + 'Twist'] : T[who + 'Caught' + (before ? 'Again' : '')])[0])) bad.push(id + ' ことば');
    }
    ok(!bad.length, 'つかまった あと：かげの 帳めん・絵の モデル・山もりの きゅう食', [...new Set(bad)].join(' / '));
  }
  // 見せ場の つづき：もけいの おどり・かぎばこ・きんじろう・おふだ（5まい）。始まって おわる・立つ 所が かべの 中で ない・さいちゅうは のこさない・おわったら もとの 所
  {
    const bad = [], CASES = [['jintai', 3, 16], ['box', 1, 9], ['kinjiro', 1, 19], ['peel', 3, 7], ['peel', 2, 7], ['peel', 1, 7]];
    for (const hard of [false, true]) for (const scare of [true, false]) for (const [who, f, max] of CASES) {
      const id = [who + f, hard ? 'むずかしい' : '', scare ? '' : 'びっくりなし'].join(' '), P = play({ scare, hard, floor: f, carry: { items: ['note', ...(who === 'kinjiro' ? ['page'] : []), ...(who === 'jintai' ? ['heart', 'lungs', 'stomach', 'gut'].map(p => 'part_' + p) : [])], flags: ['chime', 'sheet', ...(f < 3 ? ['piano', 'jintai', 'kaidan'] : []), 'metKinjiro', ...(who === 'box' && hard ? ['box1'] : []), ...(who === 'kinjiro' ? ['box', 'box1'] : [])], from: f, mid: { gone: [], shown: [] } } }), G = P.game, S = G.state, M = G.mysteries, tick = s => { for (let i = 0; i < s * 30; i++) { G.update(1 / 30); P.read(); } };
      tick(1.9); P.closeup.close(); const before = who === 'box' ? [20.9, -3.5] : [f === 1 ? 12 : 10, 1.5]; let ended = 0; Object.assign(P.player, { x: before[0], z: before[1] });
      if (who === 'jintai') for (const p of ['heart', 'lungs', 'stomach', 'gut']) M.jintai.place(p, p); else if (who === 'box') { M.keybox.code().forEach((n, i) => M.keybox.set(i, n)); M.keybox.pull(); } else if (who === 'kinjiro') { M.kinjiro.still(); P.use('pedestal', 26, -1.2); P.read(); } else { if (f === 1) M.kinjiro.still(); M.peel.run({ 3: 'piano', 2: 'shelf', 1: 'kinjiro' }[f], () => { ended++; }); }
      let t = 0; while (!G.showing && t++ < 60) tick(0.1); if (!G.showing) { bad.push(id + ' 始まらない'); continue; } if (!isFree(P.player.x, P.player.z, CFG.player.radius, P.data.colliders)) bad.push(id + ' かべの 中 ' + P.player.x.toFixed(2) + ',' + P.player.z.toFixed(2)); if (G.snapshot() || G.target()) bad.push(id + ' さいちゅう');
      t = 0; while (G.showing && t < 250) { tick(0.1); t++; } if (t < 25 || t > max * 10) bad.push(id + ' 長さ ' + t / 10); if (G.dim) bad.push(id + ' 暗い まま');
      if (who === 'peel') { tick(1.9); if (ended !== 1 || G.busy() || P.player.x !== before[0] || M.peel.v.t !== -1) bad.push(id + ' もどらない'); } else { P.run(5); if (!S.is(who) || G.busy()) bad.push(id + ' おわらない'); if (who !== 'box' && !M.peel.v.gone.has(who)) bad.push(id + ' おふだ'); }
      if (who === 'kinjiro' && (M.kinjiro.v.mode !== 'still' || M.kinjiro.v.show || S.has('page'))) bad.push(id + ' 台の 上'); if (who === 'box' && P.whispers.includes(T.boxFound) !== scare) bad.push(id + ' こえ');
    }
    ok(!bad.length, '見せ場：おどる もけい・かぎばこ・きんじろう・おふだ', [...new Set(bad)].join(' / '));
  }
  // 目を はなすと 変わる 学校
  {
    const N = '目を はなすと：', KIND = { 3: 'chairs,door,paper,poster', 2: 'busts,door,poster', 1: 'poster' }, bad = [], kinds = { 3: new Set(), 2: new Set(), 1: new Set() };
    const make = (f, scare = true, flags = []) => { const P = play({ scare, floor: f, carry: f === 3 && !flags.length ? undefined : { items: ['note'], flags }, more: { vary: true, random: Math.random } }), M = P.game.mysteries; P.run(2); P.read(); for (const q of ['chime', 'girl', 'metKinjiro', 'locker', 'hand', 'thud', 'ban', 'hita']) P.game.state.set(q); if (f !== 1) M[f === 3 ? 'patrol' : 'statue'].v[f === 3 ? 'times' : 'caught'] = 99; else M.kinjiro.still(); M.odoroki.cards.length = 0; return P; };
    // 物の 前に 立って 見る → 背を むける
    const look = (P, q, away) => { const [x, z] = q.at[q.at.length - 1], px = q.room ? (q.room[0] + q.room[1]) / 2 : x, pz = q.room ? Math.max(-7, Math.min(-1.2, z + 2)) : 2; Object.assign(P.player, { x: px, z: pz, yaw: Math.atan2(px - x, pz - z), pitch: 0, vx: 0, vz: 0 }); P.run(0.8); if (away) { const c = q.at.reduce((a, b) => [a[0] + b[0] / q.at.length, a[1] + b[1] / q.at.length], [0, 0]); Object.assign(P.player, { x: q.room ? 12 : px, z: 1.5 }); if (q.room) P.player.z = 1.8; P.player.yaw = Math.atan2(c[0] - P.player.x, c[1] - P.player.z); P.run(2.2); } };
    for (let n = 0; n < 40; n++) for (const f of [3, 2, 1]) {
      const P = make(f), u = P.game.mysteries.utsuroi; if (u.cards.length !== CFG.utsuroi.times[f]) bad.push(f + ' かず' + u.cards.length);
      for (const c of [...u.cards]) {
        kinds[f].add(c.q.kind); if (u.v.done[c.q.id]) continue; if (c.q.kind === 'door' && n % 2) P.game.openNow(c.q.door); const open = c.q.kind === 'door' && n % 2; P.sounds.length = 0; const say = P.log.length;
        look(P, c.q, false); if (u.v.done[c.q.id]) bad.push(c.q.id + ' 見ているのに'); look(P, c.q, true); P.run(CFG.utsuroi.gap); /* ほかの 物が 先に 変わった ときは すこし まつ */ if (!u.v.done[c.q.id]) bad.push(c.q.id + ' かわらない'); P.run(CFG.utsuroi.gap); if (P.log.length > say) bad.push(c.q.id + ' ことば');
        if (c.q.kind === 'door') { const d = P.game.doors[c.q.door]; if (d.open || (open ? d.t !== 0 : !(d.t > 0 && d.t < 0.5)) || d.block[0] !== d.closed[0]) bad.push(c.q.id + ' とびら'); P.game.toggleDoor(c.q.door); P.run(2); if (!d.open || d.t !== 1 || d.block[0] === d.closed[0]) bad.push(c.q.id + ' あかない'); }
        else { const t = P.data.things.find(t => u.moved(t)); if (!t || !T.lookMoved[u.moved(t)]) bad.push(c.q.id + ' しらべる'); }
      }
      const s = P.game.state.carry(), kept = Object.values(u.v.done).filter(d => d.q.kind !== 'door').map(d => d.q.id).sort().join(), Q = make(f, true, s.flags); if (Object.keys(Q.game.mysteries.utsuroi.v.done).sort().join() !== kept) bad.push(f + ' つづき');
    }
    ok(!bad.length, N + '見ている あいだは そのまま、目を はなすと 変わる（ことばなし・とびらは 開く・つづきでも そのまま）', [...new Set(bad)].slice(0, 8).join(' / '));
    ok([3, 2, 1].every(f => [...kinds[f]].sort().join() === KIND[f]), N + 'ぜんぶの しゅるいが 出る', [3, 2, 1].map(f => [...kinds[f]].length).join());
    let off = 0; for (const f of [3, 2, 1]) { const P = make(f, false), u = P.game.mysteries.utsuroi; for (const c of [...u.cards]) look(P, c.q, true); off += Object.keys(u.v.done).length; } ok(!off, N + 'びっくり なしなら 変わらない');
  }
  const flood = (colliders, from) => {
    const g = 0.05, seen = new Set(), k = (i, j) => i + ',' + j, q = [[Math.round(from[0] / g), Math.round(from[1] / g)]]; seen.add(k(...q[0]));
    while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (!seen.has(k(u, v)) && u * g > bx0 - 1 && u * g < bx1 + 1 && v * g > -8 && v * g < 4 && isFree(u * g, v * g, r, colliders)) { seen.add(k(u, v)); q.push([u, v]); } } }
    return { has: (x, z) => seen.has(k(Math.round(x / g), Math.round(z / g))), list: [...seen].map(s => s.split(',').map(n => n * g)) };
  };
  {
    const P = play(), G = P.game, C = P.data.colliders, S = [F.start.x, F.start.z], pl = F.places;
    G.start(); P.read();
    ok(!flood(C, S).has(...pl.hallWest), '通し：はじめは とびらが しまっていて 出られない');
    ok(P.use('A2', 8.9, -0.7), '通し：中から とびらを ねらえる'); P.run(1);
    ok(flood(C, S).has(...pl.hallEast) && !flood(C, S).has(...pl.roomB), '通し：ろうかへ 出られる・3年2組は まだ 入れない');
    P.use('B1', 15.1, 0.9); ok(P.log.at(-1) === T.lockedB[0] && !G.doors.B1.open, '通し：かぎが ないと あかない'); P.read();
    ok(P.use('keyB', 3.9, -3.2) && G.state.has('keyB'), '通し：かぎを 拾える'); P.read();
    P.use('B1', 15.1, 0.9); P.read(); P.run(1);
    ok(G.doors.B1.open && !G.state.has('keyB') && flood(C, S).has(...pl.roomB), '通し：かぎを つかって 入れる');
    ok(P.use('sheet', 18.7, -3.5) && G.state.has('sheet'), '通し：がくふを 拾える'); P.read(); P.run(12);
    ok(P.sounds.includes('chime') && G.state.is('chime') && P.log.includes(T.afterChime[0]), '通し：チャイムが なる');
    P.use('B2', 20.9, 0.9); P.run(1); ok(G.doors.B2.open, '通し：もう1つの とびらも かぎなしで あく');
    // とびらの ところに 立っていたら しまらない（はさまれない）
    P.player.x = 15.1; P.player.z = 0; ok(!G.toggleDoor('B1') && G.doors.B1.open, '通し：とびらに はさまれない');
    P.player.z = 1; ok(G.toggleDoor('B1'), '通し：しめられる'); P.run(1);
    P.player.z = 0.9; ok(P.use('B1', 15.1, 0.9) && (P.run(1), G.doors.B1.open), '通し：しめた とびらを また あけられる');

    // ぜんぶの物に、歩いて行ける どこかから 手が とどく
    const spots = flood(F.colliders, S).list.filter((_, i) => i % 23 === 0), walls = P.data.boxes.filter(o => o.m === 'wall').map(o => o.b), none = [];
    for (const t of floor3().things.filter(t => !t.door && t.id !== 'step')) {
      const b = t.b, m = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], all = floor3().things.filter(q => !q.door).map(q => ({ ...q, hidden: q.hidden && q.id !== t.id }));
      const hit = spots.some(([x, z]) => { const v = [m[0] - x, m[1] - CFG.player.eye, m[2] - z], n = Math.hypot(...v); if (n > 3.6) return false; const got = pick([x, CFG.player.eye, z], v.map(k => k / n), all, walls, CFG.reach); return got && got.b.join() === b.join(); });
      if (!hit) none.push(t.id);
    }
    ok(!none.length, 'しらべる物に ぜんぶ 手が とどく', none.join(' '));
  }

  // ---- フェーズ3：どちらの 順でも、びっくり演出 なしでも、3階を さいごまで とけるか
  const { TUNES, TORN, FIRST } = await load('js/mysteries/piano.js'), LAST = TUNES[0].last, { PARTS, SLOTS } = await load('js/mysteries/jintai.js'), { stairLabel } = await load('js/mysteries/kaidan.js');
  ok(TUNES.every(({ last, hidden }) => last.length === 5 && [...FIRST, ...last.filter((_, i) => i !== hidden)].includes(last[hidden])), 'ピアノ：にじんだ 音は 同じ高さの 音から わかる');
  // もけいの パーツを とる ときに 立つ 所
  const STAND8 = { shelf: [-13.6, -2.4], piano: [-3.9, -3.8], chair: [18.7, -3.5], sink: [12.4, 1.3], teacher: [3.9, -3.6], locker: [9.0, -2.8], song: [-2.7, -5.0], exit: [24.7, 0.9] };
  for (const n of NIGHTLY) { const D = floor3(false, false, false, nazoOf(night(n))), at = D.things.filter(t => t.at && t.item === 'part'); ok(at.length === 4 && new Set(at.map(t => t.at)).size === 4 && at.every(t => isFree(...STAND8[t.at], r, D.colliders) && T.spots[t.at] && D.boardR.includes(T.spots[t.at][0])), 'もけい：パーツの 場所が 黒板に ぜんぶ 書いてある（答え' + n + '）', at.map(t => t.at).join()); }
  { let same = 0; for (let i = 0; i < 200; i++) { const a = nazoOf(rollNazo()), b = nazoOf(rollNazo(a)); for (const k in NAZO) if (a[k] === b[k]) same++; } ok(!same && Object.values(nazoOf(['hard'])).every(n => n === 0), '謎の くじ：まえと 同じ 答えは 出ない・古い きろくは まえの 答え'); }
  for (const [name, order, scare] of [['ピアノが先', ['piano', 'jintai'], true], ['もけいが先・びっくりなし', ['jintai', 'piano'], false]]) {
    const P = play({ scare }), G = P.game, S = G.state, C = P.data.colliders, pl = F.places, N = '通し（' + name + '）：', go = [F.start.x, F.start.z], can = p => flood(C, go).has(...p);
    G.start(); P.read(); P.use('A2', 8.9, -0.7); P.run(1);
    P.use('W', 1.4, 1.5); ok(P.log.at(-1) === T.look.west[0], N + '西の とびらは はじめは あかない'); P.read();
    P.use('keyB', 3.9, -3.2); P.read(); P.use('B1', 15.1, 0.9); P.read(); P.run(1);
    ok(!P.use('part_heart', 18.7, -3.4), N + 'パーツは チャイムの 前は ない'); P.read();
    P.use('sheet', 18.7, -3.5); P.read(); P.run(12); P.read();
    P.use('shutter', 25, 1.5); ok(P.log.includes(T.sealTwo[0]) && !can(pl.stairsTop), N + 'シャッターは まだ あかない'); P.read();
    ok(P.use('note', 2.6, 1.5) && (P.read(), true) && P.closeup.kind === 'note', N + 'ノートを 拾える'); P.closeup.close();
    ok(P.use('W', 1.4, 1.5), N + '西の とびらを ねらえる'); P.run(1); ok(G.doors.W.open && can(pl.farWest), N + '西へ 行ける');
    P.use('M1', -2.1, 0.9); P.run(1); P.use('R1', -13.1, 0.9); P.run(1); for (const k of ['musicRoom', 'pianoSeat', 'scienceRoom', 'jintaiFront']) ok(can(pl[k]), N + '行ける ' + k);
    const solve = {
      piano() {
        P.sounds.length = 0; P.player.x = pl.pianoSeat[0]; P.player.z = pl.pianoSeat[1]; P.run(20); ok(P.sounds.filter(n => n === 'note').length >= 5, N + 'ピアノが ひとりでに なる');
        ok(P.use('piano', ...pl.pianoSeat) && P.closeup.kind === 'piano', N + 'ピアノを ひける'); const p = G.mysteries.piano;
        p.press(LAST[0]); p.press(7); ok(p.v.wrong === 1 && !p.v.input.length && !S.is('piano'), N + 'ちがう音で はじめから'); p.listen(); P.run(1);
        LAST.forEach(i => p.press(i)); P.run(20); ok(S.is('piano') && !P.closeup.isOpen() && !S.has('sheet'), N + 'ピアノが とける');
      },
      jintai() {
        P.use('jintai', ...pl.jintaiFront); ok(P.log.at(-1) === T.jintaiFirst[0] || P.log.includes(T.jintaiFirst[0]), N + 'もけいが 話す'); P.read();
        for (const [k, x, z] of [['part_gut', -13.6, -2.4], ['part_stomach', -3.9, -3.8], ['part_heart', 18.7, -3.5], ['part_lungs', 12.4, 1.3]]) { ok(P.use(k, x, z) && S.has(k), N + '拾える ' + k); P.read(); }
        ok(G.bag().find(b => b.id === 'parts').count === 4, N + 'パーツは 1まいの 荷札に まとまる');
        P.use('jintai', ...pl.jintaiFront); const j = G.mysteries.jintai; ok(P.closeup.kind === 'jintai' && !j.place('heart', 'gut') && S.has('part_heart'), N + '形が ちがうと はまらない・なくならない');
        for (const p of PARTS) ok(j.place(p, p), N + 'はまる ' + p); P.run(4); ok(S.is('jintai') && !P.closeup.isOpen(), N + 'もけいが とける');
      }
    };
    solve[order[0]](); P.use('shutter', 25, 1.5); ok(P.log.includes(T.sealOne[0]) && !G.doors.S.open, N + '1つだけでは あかない'); P.read();
    solve[order[1]](); ok(P.log.includes(T.peelLast[0]), N + 'おふだが ぜんぶ はがれる');
    P.use('shutter', 25, 1.5); P.read(); P.run(4); ok(G.doors.S.open && can(pl.stairsTop) && can(pl.stairsEnd), N + 'シャッターが 上がり、下まで つづいている');
    // 本当に 歩いて 下りる
    const down = sec => { P.player.yaw = -Math.PI / 2; for (let i = 0; i < sec * 30; i++) { G.update(1 / 30); if (P.log.length > mark || P.left.length) return; if (!G.busy()) P.player.update(1 / 30, { x: 0, y: 1 }, { x: 0, y: 0 }); low = Math.min(low, P.player.y); } };
    let low = 0, mark = P.log.length; P.player.x = 26.5; P.player.z = 1.5; down(9);
    ok(Math.abs(low + 1.95) < 0.02 && P.player.x < 27.3 && P.log.includes(T.loopFirst[0]), N + '13だん 下りると 上に もどる', low.toFixed(2)); P.read();
    const st = P.data.stairs, tread = n => { const i = P.data.things.findIndex(t => t.id === 'step' && t.n === n), b = P.data.things[i].b, x = b[0] - 0.75; P.player.x = Math.max(26.6, x); P.player.z = 1.5; P.player.y = G.mysteries.kaidan.height(P.player.x); const v = [(b[0] + b[3]) / 2 - P.player.x, b[4] - P.player.y - CFG.player.eye, 0], l = Math.hypot(...v), d = v.map(k => k / l), t = G.target(d); return { t, d }; };
    ok([...Array(st.n).keys()].every(n => tread(n).t?.n === n), N + 'どの だんも ねらえる');
    G.act(tread(3).d); ok(P.log.at(-1).includes('4') && !S.is('kaidan'), N + '数字の ある だんは ちがう'); P.read();
    ok(stairLabel(st, st.fake) === 0 && new Set([...Array(st.n).keys()].map(i => stairLabel(st, i))).size === st.n, N + '数字は 1〜12 が 1つずつ・にせの だんだけ 数字なし');
    G.act(tread(st.fake).d); P.read(); P.run(22); ok(S.is('kaidan') && P.log.includes(T.kaidanDone[0]) && !G.showing, N + '13だん目が にげる');
    P.player.x = 26.5; low = 0; mark = P.log.length; down(9); P.run(1); ok(Math.abs(low + 1.8) < 0.02 && P.left[0] === 2, N + '12だん 下りて 2階へ', low.toFixed(2)); ok(S.carry().items.join() === 'note', N + '2階へ もっていくのは ノートだけ');
    ok(P.sounds.includes('rattle') === false || scare, N + 'びっくりなし なら もけいは うごかない');
  }
  { // びっくり演出：見ていない あいだだけ こっちを 向く
    const P = play({ scare: true }), G = P.game, j = G.mysteries.jintai, y0 = j.v.yaw; G.state.set('chime'); G.state.set('sheet'); Object.assign(P.player, { x: -18.6, z: -1.2 });
    const at = P.data.jintai; P.player.yaw = Math.atan2(-(at.x - P.player.x), -(at.z - P.player.z)); P.run(5); const same = j.v.yaw === y0; P.player.yaw += Math.PI; P.run(3); ok(same && j.v.yaw !== y0, '人体もけいは 見ていない ときだけ 向きを かえる');
  }
  { // ヒント：どの場面でも 出る。答えの 言いすぎは 目で 見て たしかめる
    const P = play({}), G = P.game; G.start(); P.read(); P.run(170); ok(P.whispers.length === 3 && P.whispers[0] === T.hints.leave[0], 'ヒントが だんだん 出る', P.whispers.join(' / '));
    const goals = ['leave', 'keyB', 'useKeyB', 'sheet', 'west', 'piano', 'putParts', ...Object.keys(T.spots).map(p => 'at_' + p), 'shelf1', 'shelf2', 'shelf3', 'shutter', 'stairs']; ok(goals.every(g => T.hints[g]?.length), 'ヒントの 文が ぜんぶ ある');
  }

  // ---- 2階：どちらの 順でも とけるか・行ける場所・手が とどくか
  SHELVES.forEach((q, n) => { const top = id => [...T.books[id]][0], w = T.shelfWords[n]; ok(q.order.map(top).join('') === w && q.row.length === 8 && new Set(q.row).size === 8 && q.order.every(id => q.row.includes(id)) && q.lost.every(id => q.order.includes(id) && T.names['book_' + id]) && q.row.filter(id => top(id) === top(q.order[3])).length === 1 && q.order.slice(0, 3).every(id => T.riddles[id].every(r => r)), '本だな：はじめの 字が「' + w + '」・さいごの 字の 本は 1さつだけ'); });
  ok(new Set(SKETCH).size === 4 && TARGETS.every(t => START.every((d, i) => d !== t[i]) && t.includes(0) && t.includes(2)) && new Set(TARGETS.map(String)).size === 4, '絵：4人とも はじめは ちがう 向き');
  const second = scare => play({ scare, floor: 2, carry: { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan'] } });
  for (const [name, order, scare] of [['本だなが先', ['shelf', 'portrait'], true], ['絵が先・びっくりなし', ['portrait', 'shelf'], false]]) {
    const P = second(scare), G = P.game, S = G.state, F2 = floor2(), pl = F2.places, C = P.data.colliders, go = [F2.start.x, F2.start.z], can = p => flood(C, go).has(...p), N = '2階（' + name + '）：';
    G.start(); P.run(3); ok(P.closeup.kind === 'note' && P.log.includes(T.floor2Intro[0]), N + 'はじまり'); P.closeup.close();
    ok(!can(pl.beyond), N + '1階へは まだ 行けない'); P.use('W', 1.4, 1.2); ok(P.log.includes(T.sealTwo2[0]), N + 'おふだ 2まい'); P.read();
    ok(P.use('P1', 8.9, 0.9), N + '美術室の とびら'); P.run(1); ok(P.use('L1', 22.9, 0.9), N + '図書室の とびら'); P.run(1); for (const k of ['art', 'artFaces', 'library', 'shelfFront', 'aisle1', 'aisle3', 'hallWest']) ok(can(pl[k]), N + '行ける ' + k); ok(!can(pl.secret), N + 'かくし部屋は まだ 入れない');
    const solve = {
      shelf() {
        ok(P.use('bookshelf', ...pl.shelfFront) && P.log.includes(T.shelfFirst[0]), N + '本だなを しらべる'); P.read(); ok(P.closeup.kind === 'shelf', N + '本だなの 絵'); P.closeup.close();
        ok(P.use('card', 20.5, -2.2), N + '図書カードを 拾う'); P.read(); ok(P.closeup.kind === 'card', N + 'カードを 読む'); P.closeup.close();
        for (const [id, x, z] of [['book_tanuki', 15.8, -4.6], ['book_tebukuro', 21.4, -4.7]]) { ok(P.use(id, x, z) && S.has(id), N + '拾える ' + id); P.read(); }
        P.use('bookshelf', ...pl.shelfFront); P.read(); const m = G.mysteries.shelf; ok(P.closeup.kind === 'shelf' && !m.missing() && !S.has('book_tanuki'), N + '本を もどす');
        P.closeup.close(); P.player.x = 13.6; P.player.z = -3.5; P.run(16);
        m.pull('tanuki'); m.pull('neko'); ok(m.v.wrong === 1 && !m.v.pulled.length, N + 'ちがう 本で はじめから'); ORDER.forEach(m.pull); P.run(20); P.read(); ok(S.is('shelf') && S.is('freed') && can(pl.secret) && !S.has('card'), N + '本だなが うごいて 光が 出る');
      },
      portrait() {
        P.use('sketch', 6.9, -2.3); ok(P.closeup.kind === 'sketch', N + 'スケッチブック'); P.closeup.close(); const at = no => { const t = P.data.things.find(q => q.id === 'portrait' && q.no === no), z = (t.b[2] + t.b[5]) / 2, v = [t.b[3] - 3.4, (t.b[1] + t.b[4]) / 2 - CFG.player.eye, 0], l = Math.hypot(...v); P.player.x = 3.4; P.player.z = z; const d = v.map(k => k / l), hit = G.target(d) === t; G.act(d); P.read(); return hit; };
        ok(at(0) && G.mysteries.portraits.v.dirs[0] === START[0], N + 'はじめは ようすを 見るだけ'); ok(at(4), N + '女の人');
        for (let no = 0; no < 4; no++) for (let k = 0; k < 4 && G.mysteries.portraits.v.dirs[no] !== TARGET[no]; k++) if (!at(no)) ok(false, N + 'ねらえない 絵 ' + no);
        P.run(10); ok(S.is('portrait'), N + '絵が とける');
      }
    };
    solve[order[0]](); P.run(3); P.use('W', 1.4, 1.2); ok(P.log.includes(T.sealOne2[0]) && !G.doors.W.open, N + '1つだけでは あかない'); P.read();
    solve[order[1]](); P.run(3); ok(P.log.includes(T.peelLast2[0]) && G.goal() === 'door2', N + 'おふだが ぜんぶ はがれる'); P.use('W', 1.4, 1.2); P.run(1); ok(can(pl.beyond), N + '1階への とびらが あく');
    P.player.x = -1.6; P.player.z = 1.5; P.run(3); ok(P.left[0] === 1 && S.carry().items.join() === 'note', N + '1階へ もっていくのは ノートだけ'); ok(scare === P.sounds.includes('thud'), N + '本の おちる 音は びっくり ありの ときだけ');
    if (scare) {
      const spots = flood(floor2().colliders, go).list.filter((_, i) => i % 23 === 0), walls = F2.boxes.filter(o => o.m === 'wall').map(o => o.b), all = F2.things.filter(q => !q.door).map(q => (q.hidden = false, q)), none = [];
      for (const t of all) { const b = t.b, m = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; if (!spots.some(([x, z]) => { const v = [m[0] - x, m[1] - CFG.player.eye, m[2] - z], n = Math.hypot(...v); return n < 3.6 && pick([x, CFG.player.eye, z], v.map(k => k / n), all, walls, CFG.reach) === t; })) none.push(t.id); }
      ok(!none.length, '2階：しらべる物に ぜんぶ 手が とどく', none.join(' ')); ok(F2.things.every(t => T.names[t.id] && (t.door || t.item || T.look[t.id] || ['bookshelf', 'portrait', 'sketch', 'statue', 'honko'].includes(t.id))), '2階：名前と ことばが ある', F2.things.length + ' こ');
      const seen = flood(floor2().colliders, go).list; ok(seen.every(([x, z]) => x > -3 && x < 26 && z > -7 && z < 3), '2階：校舎の外に 出られない');
    }
    ok(['card', 'books', 'shelf', 'portrait', 'door2'].every(k => T.hints[k]?.length), N + 'ヒントの 文が ある');
  }

  // ---- とちゅうの きろく：1つ すすむたびに きろくから やりなおしても、さいごまで とけるか
  {
    const store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } };
    const { loadSave, storeSave } = await load('js/core/save.js'), pl = F.places;
    for (const nazo of NIGHTLY) for (const hard of [false, true]) {
      const N = 'つづき（' + (hard ? 'むずかしい' : 'ふつう') + '・答え' + nazo + '）：'; let P, G, S, floor = 3, times = 0; const lost = [];
      const set = Q => { P = Q; G = P.game; S = G.state; };
      // きろくして、とじて、ひらく。inHand＝のこる はずの 持ち物
      const reopen = (what, inHand = [...S.items]) => {
        if (P.closeup.kind) P.closeup.close(); let c = null; for (let i = 0; i < 300 && !(c = G.snapshot()); i++) P.run(0.1); if (!c) { lost.push(what + ' のこせない'); return; }
        storeSave(floor, c); const q = loadSave(), flags = [...S.flags]; if (!q || q.floor !== floor) { lost.push(what + ' よめない'); return; }
        set(play({ scare: false, hard, floor, carry: q })); G.start(); times++; P.run(2);
        if (P.log.length || P.closeup.kind) lost.push(what + ' ことばが 出る'); if ([...S.items].sort().join() !== inHand.sort().join()) lost.push(what + ' 持ち物 ' + S.items); if (!flags.every(f => S.is(f))) lost.push(what + ' 旗'); if (!isFree(P.player.x, P.player.z, r, P.data.colliders)) lost.push(what + ' めりこみ');
      };
      const doors = (...list) => { for (const k of list) if (!G.doors[k].open) { G.toggleDoor(k); P.run(1.2); } }, grab = (id, x, z) => { if (!P.use(id, x, z) || !S.has(id)) lost.push('拾えない ' + id); P.read(); if (P.closeup.kind) P.closeup.close(); };
      set(play({ scare: false, hard, nazo })); G.start(); P.read(); P.use('A2', 8.9, -0.7); P.run(1); grab('keyB', 3.9, -3.2); P.run(1); ok(G.snapshot() === null, N + 'チャイムの まえは のこさない'); P.use('B1', 15.1, 0.9); P.read(); P.run(1); grab('sheet', 18.7, -3.5); P.run(3); ok(G.snapshot() === null, N + 'チャイムを 待っている とちゅうは のこさない'); P.run(12);
      reopen('チャイム'); grab('note', 2.6, 1.5); reopen('ノート');
      if (hard) for (const q of [['sheet_b', 8.7, -4.05], ['sheet_c', -14.0, -1.4]]) { grab(...q); reopen(q[0]); }
      const parts = [...PARTS.map(k => ['part_' + k, ...STAND8[P.data.things.find(t => t.id === 'part_' + k).at]]), ...(hard ? [['part_heart2', -16.75, -4.2], ['part_lungs2', -16.7, -1.3], ['part_stomach2', -14.45, -4.2]] : [])]; for (const q of parts) { grab(...q); reopen(q[0]); }
      { const all = [...S.items]; G.mysteries.jintai.place('heart', 'heart'); G.mysteries.jintai.place('gut', 'gut'); reopen('もけいの とちゅう', all); ok(G.mysteries.jintai.held().length === parts.length, N + 'はめかけの パーツは 手もとに もどる'); }
      for (const k of PARTS) G.mysteries.jintai.place(k, k); P.run(6); ok(S.is('jintai'), N + 'もけい'); reopen('もけい'); G.mysteries.piano.goal.forEach(i => G.mysteries.piano.press(i)); P.run(22); ok(S.is('piano'), N + 'ピアノ'); reopen('ピアノ');
      ok(P.use('shutter', 25, 1.5), N + 'シャッターを ねらえる'); P.read(); P.run(4); reopen('シャッター'); ok(G.doors.S.open && flood(P.data.colliders, [26.6, 1.5]).has(...pl.hallEast), N + 'シャッターは 開いた まま');
      G.remove('step'); G.mysteries.kaidan.find(P.data.stairs.fake); P.run(1.9); ok(G.snapshot() === null, N + 'だんが にげている とちゅうは のこさない'); P.run(22); reopen('階だん'); ok(Math.abs(G.mysteries.kaidan.height(33) + 1.8) < 0.02, N + '階だんは 12だんの まま');
      const next = to => { const c = { ...S.carry(), from: floor }; floor = to; set(play({ scare: false, hard, floor, carry: c })); G.start(); P.run(4); if (P.closeup.kind) P.closeup.close(); };
      next(2); reopen('2階'); doors('L1'); grab('card', 20.5, -2.2); reopen('カード'); for (const q of G.mysteries.shelf.set.lost.map((id, i) => ['book_' + id, ...[[15.8, -4.6], [21.4, -4.7]][i]])) { grab(...q); reopen(q[0]); } P.use('bookshelf', 13.2, -3.5); P.read(); reopen('本を もどす'); ok(!G.mysteries.shelf.missing(), N + 'もどした 本は たなに ある');
      G.mysteries.shelf.set.order.forEach(G.mysteries.shelf.pull); P.run(1); ok(G.snapshot() === null, N + '本だなが うごく まえは のこさない'); P.run(20); reopen('本だな'); ok(S.is('freed') && G.doors.K.open, N + '本だなは 開いた まま'); for (let i = 0; i < 4; i++) while (G.mysteries.portraits.v.dirs[i] !== G.mysteries.portraits.target[i]) G.mysteries.portraits.turn(i); P.run(10); reopen('絵'); ok(P.use('W', 1.4, 1.2) && (P.run(1.5), G.doors.W.open), N + '1階への とびら');
      next(1); reopen('1階'); const box = G.mysteries.keybox; box.code().forEach((n, i) => box.set(i, n)); box.pull(); P.run(3); reopen('かぎばこ');
      if (hard) { ok(S.has('keyU') && S.is('box1'), N + '1つ目の ふた'); P.use('curtain', 5.1, -3.2); P.read(); reopen('カーテン'); grab('hankachi', 5.0, -4.2); reopen('ハンカチ'); grab('makura', 3.8, -4.6); reopen('まくら'); P.use('upstairs', 1.2, 1.5); P.read(); P.run(1); next(2); reopen('2階へ もどる'); ok(P.player.x < 2 && G.from === 1, N + '西の とびらの 前から'); next(3); reopen('3階へ もどる'); ok(P.player.x > 26 && G.doors.S.open, N + '階だんの 上から'); grab('efude', -16.8, -4.2); G.mysteries.lost.give('girl', 'hankachi'); P.run(3); reopen('ハンカチを わたす'); ok(!G.mysteries.lost.waits('girl') && S.has('kami1'), N + 'わたした 物は わたした まま'); G.mysteries.lost.give('jintai', 'makura'); P.run(3); next(2); G.mysteries.lost.give('hat', 'efude'); P.run(3); reopen('絵筆を わたす'); next(1); const K = G.mysteries.kasane; for (let i = 0; i < 3; i++) for (let n = 0; n < 9 && !(K.v.at[i][0] === 1 && K.v.at[i][3] === 1); n++) n === 4 ? K.flip(i) : K.turn(i); reopen('紙'); const b2 = G.mysteries.keybox; b2.code().forEach((n, i) => b2.set(i, n)); b2.pull(); P.run(3); reopen('2つ目の ふた'); }
      ok(S.has('page') && S.has('keyX') && G.mysteries.keybox.v.open, N + 'かぎと ページ'); { const k = G.mysteries.kinjiro.v; ok(Math.hypot(k.x - P.player.x, k.z - P.player.z) > 2.5 && P.player.z < -0.5, N + 'ページを もった つづきは ほけん室から'); }
      G.mysteries.kinjiro.still(); ok(P.use('pedestal', 26, -0.6), N + '石の 台'); P.run(6); ok(S.is('kinjiro'), N + 'ページを かえす'); reopen('ページ'); { const d = P.data.things.find(t => t.door === 'X').b; P.use('X', d[0] - 1, (d[2] + d[5]) / 2); } P.read(); ok(S.is('out') && (P.run(3), G.snapshot() === null), N + 'げんかんが あいたら ひとつづき');
      { const { MET, GHOSTS } = await load('js/core/zukan.js'), no = GHOSTS.filter(id => !['kaidan', 'watcher', 'statue'].includes(id) && !MET[id].some(k => S.is(k))); ok(!no.length, N + 'さいごまで 遊ぶと おばけに 会っている', no.join()); }
      ok(!lost.length, N + times + '回 とじて ひらいても 同じ', lost.join(' / ')); }
    // こわい 相手に 追われている つづき・つかまった 回数
    for (const hard of [false, true]) { const Q = play({ hard, floor: 1, carry: { items: ['note', 'keyX', 'page'], flags: ['metKinjiro', 'box', 'box1'], from: 2, mid: { gone: [], shown: [] } } }); Q.game.start(); Q.run(20); ok(!Q.sounds.includes('caught'), 'つづき：ひらいて すぐ つかまらない' + (hard ? '（むずかしい）' : '')); }
    { let Q = play({ floor: 1, carry: { items: ['note'], flags: ['metKinjiro'] } }), k = Q.game.mysteries.kinjiro.v; Object.assign(Q.player, { x: k.x + 0.3, z: 1.5 }); Q.run(3); const n = Q.game.state.caught.kinjiro; ok(n === 1, '称号：きんじろうに つかまった 回数', String(n)); Q = play({ floor: 2, carry: { ...Q.game.state.carry(), from: 1 } }); const v = Q.game.mysteries.statue.v; v.awake = true; Object.assign(Q.player, { x: v.x - 0.4, z: v.z, yaw: Math.PI / 2 }); Q.run(3); const c = Q.game.state.caught; ok(c.kinjiro === 1 && c.other === 1, '称号：ほかの 階の 分も 数える', JSON.stringify(c)); Q = play({ floor: 1, carry: { ...Q.game.state.carry(), from: 2 } }); ok(Q.game.mysteries.kinjiro.v.caught === 1, '称号：階を うつっても 0に もどらない'); }
    storeSave(2, { items: ['note'], flags: [] }); ok(loadSave().floor === 2 && !loadSave().mid, 'つづき：まえの 版の きろくも よめる'); storeSave(3, { items: [], flags: [] }); ok(loadSave() === null, 'つづき：こわれた きろくは つかわない');
    { const { createZukan, MET, GHOSTS, SCARES } = await load('js/core/zukan.js'), { createState } = await load('js/core/state.js'), all = Object.values(MET).flat(), st = (...f) => { const s = createState(); f.forEach(k => s.set(k)); return s; };
      let Z = createZukan(); ok(!Z.any() && !Z.check(st()), '図かん：はじめは からっぽ'); const a = st('girl'); ok(Z.check(a) && !Z.check(a) && Z.met('piano') === 1 && Z.isFresh('g_piano'), '図かん：会うと 1まい ふえる・同じ 夜は 1回だけ'); ok(!Z.check(st('piano')) && Z.met('piano') === 2, '図かん：つぎの 夜は 2回目'); ok(Z.see('dash') && !Z.see('dash') && !Z.see('zzz') && Z.scares() === 1, '図かん：びっくり');
      Z = createZukan(); ok(Z.met('piano') === 2 && Z.seen('dash') === 2 && Z.freshIn('ghosts'), '図かん：とじても のこる'); Z.looked('ghosts'); ok(!createZukan().freshIn('ghosts') && createZukan().freshIn('scares'), '図かん：見たら「新」が きえる'); ok(!Z.knows('piano') && Z.learn(st('piano')) && Z.knows('piano') && !Z.learn(st('piano')) && Z.isFresh('g_piano'), '図かん：わけを 知ると 書きかわる'); ok(!Z.learn(st('friends')), '図かん：会って いない おばけは 書きかわらない'); Z.looked('ghosts'); ok(createZukan().knows('piano') && !createZukan().freshIn('ghosts'), '図かん：書きかわりも のこる'); Z.check(st(...all)); { const { KNOW } = await load('js/core/zukan.js'); Z.learn(st(...Object.values(KNOW))); ok(Object.keys(MET).every(id => Z.knows(id)), '図かん：みんなの わけが 分かる'); } ok(Z.ghosts() === 8, '図かん：8人 そろう');
      localStorage.setItem('yoru-zukan', '{"met":{"piano":"x","lady":-1},"seen":3}'); ok(!createZukan().any(), '図かん：こわれた きろくでも ひらく'); localStorage.setItem('yoru-zukan', '{{'); ok(!createZukan().any(), '図かん：よめない きろくでも ひらく');
      const src = require('fs').readdirSync(require('path').join(__dirname, '../js'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => require('fs').readFileSync(require('path').join(__dirname, '../js', f), 'utf8')).join(''), dead = all.filter(k => !src.includes("set('" + k + "')")); ok(!dead.length, '図かん：旗は ぜんぶ どこかで 立つ', dead.join());
      const lack = [...GHOSTS, ...SCARES].filter(k => !require('fs').existsSync(require('path').join(__dirname, '../img/zukan', k + '.jpg'))); ok(!lack.length && GHOSTS.every(k => T.zukan[k]?.memo.length === 3 && T.zukan[k].truth.length === 2) && SCARES.every(k => T.zukanScares[k]), '図かん：写真と 文が そろっている', lack.join()); } delete globalThis.localStorage;
  }

  // ---- びっくり演出：あり なら 1回だけ 出る。なし なら 出ない
  for (const scare of [true, false]) {
    const N = 'びっくり' + (scare ? 'あり' : 'なし') + '：'; let P = play({ scare }), G = P.game, S = G.state; const put = (x, z, yaw = 0) => Object.assign(P.player, { x, z, yaw });
    S.set('sheet'); S.set('chime'); put(12, 1.2); P.use('mirror', 12, 1.2); ok(scare === (P.closeup.kind === 'mirror'), N + 'かがみ'); P.closeup.close(); P.run(0.5); ok(P.log.includes((scare ? T.mirrorAfter : T.look.mirror)[0]), N + 'かがみの あとの ことば'); P.use('mirror', 12, 1.2); ok(!P.closeup.kind, N + 'かがみは 1回だけ'); P.read();
    P.use('W', 1.4, 1.5); P.run(1); put(1.4, 1.5, Math.PI / 2); P.run(2); ok(G.mysteries.girl.v.here === scare, N + 'ろうかの 人かげが 出る'); put(-6.5, 1.5, Math.PI / 2); P.run(0.5); ok(!G.mysteries.girl.v.here && P.sounds.includes('gasp') === scare && P.whispers.includes(T.girlGasp) === scare, N + '近づくと きえる'); put(1.4, 1.5, Math.PI / 2); P.run(1); ok(!G.mysteries.girl.v.here, N + '人かげは 1回だけ');
    P = second(scare); G = P.game; put(20, 1.5, Math.PI / 2); P.run(0.5); put(14, 1.5); P.run(0.5); ok(!P.sounds.includes('bang'), N + 'まどの 前では 鳴らない'); put(12, 1.5); P.run(3); ok(P.sounds.filter(q => q === 'bang').length === +scare, N + '通りすぎると まどが 鳴る'); P.use('moon', 1.9, 1.5); P.read(); put(13.8, 1.6); G.act([0, 0.14, 0.99]); ok(P.log.at(-1) === (scare ? T.handLook : T.look.moon).at(-1) || P.log.includes((scare ? T.handLook : T.look.moon)[0]), N + '手形を しらべる');
    P = play({ scare, floor: 1, carry: { items: ['note'], flags: [] } }); G = P.game; G.state.set('metKinjiro'); put(8.9, -1); P.run(0.5); put(5.1, -2.7); P.run(4); ok(G.mysteries.curtain.v.open === scare && P.log.includes(T.curtainOpen[0]) === scare, N + 'カーテン'); ok(isFree(5.1, -4.4, 0.2, P.data.colliders) === scare, N + 'カーテンの 中に 入れるか'); ok(P.use('hankachi', 4.5, -4.2) === scare || !scare, N + 'ハンカチ'); P.read(); ok(P.log.includes(T.look.hankachi[0]) === scare, N + 'ハンカチは 開いた ときだけ');
    { const p = P.player; put(1, 1.5, -Math.PI / 2); G.state.set('kinjiro'); G.mysteries.kinjiro.still(); const go = y => { G.update(1 / 30); P.read(); p.update(1 / 30, { x: 0, y }, { x: 0, y: 0 }); }; for (let i = 0; i < 30; i++) go(0); for (let i = 0; i < 120; i++) go(1); ok(!P.sounds.includes('follow'), N + '歩いている あいだは ついてこない'); for (let i = 0; i < 60; i++) go(0); for (let i = 0; i < 120; i++) go(1); for (let i = 0; i < 60; i++) go(0); ok(P.sounds.filter(q => q === 'follow').length === +scare, N + 'おくれた 足音は 1回だけ'); }
    P = second(scare); G = P.game; put(3.6, -3.5); let deep = 0; for (let i = 0; i < 90; i++) { G.update(1 / 30); deep = Math.max(deep, G.dim); } ok((deep > 0.9) === scare && G.dim < 0.01, N + 'ライトが ふっと 暗く なって もどる');
    P = play({ scare, floor: 1, carry: { items: ['note'], flags: ['metKinjiro', 'sawPole'] } }); G = P.game; put(3.9, -4, -Math.PI * 0.75); P.run(2); ok(!G.mysteries.curtain.v.open, N + '目が さめた とたんには 開かない');
  }

  // ---- 4階（2周目だけ）
  {
    ok(!play({}).data.things.some(t => t.id === 'stair4') && play({ more: { clear: true } }).data.things.some(t => t.id === 'stair4'), '4階：1周目は 階だんが ない・2周目は ある');
    for (const f of [floor3(), floor2(), floor1()]) ok(f.things.some(t => ['clover', 'stain'].includes(t.id)), '4階：1周目の 手がかりの 絵が ある');
    for (const scare of [true, false]) for (const hard of [false, true]) {
      const N = '4階（びっくり' + (scare ? 'あり' : 'なし') + (hard ? '・むずかしい' : '') + '）：', store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } }; const { loadSave, storeSave } = await load('js/core/save.js');
      let P = play({ scare, hard, more: { clear: true } }), G = P.game, S = G.state; const at = (x, z, yaw) => Object.assign(P.player, { x, z, yaw, pitch: 0, vx: 0, vz: 0 }), next = (floor, c) => { P = play({ scare, hard: false, floor, carry: c, more: { clear: true } }); G = P.game; S = G.state; G.start(); P.run(3); };
      const walk = (yaw, sec) => { P.player.yaw = yaw; for (let i = 0; i < sec * 30 && !P.left.length; i++) { G.update(1 / 30); P.read(); if (!G.busy()) P.player.update(1 / 30, { x: 0, y: 1 }, { x: 0, y: 0 }); } };
      G.start(); P.read(); P.use('A2', 8.9, -0.7); P.run(1); P.use('keyB', 3.9, -3.2); P.read(); P.use('B1', 15.1, 0.9); P.read(); P.run(1); P.use('sheet', 18.7, -3.5); P.read(); P.run(12); P.use('note', 2.6, 1.5); P.read(); P.closeup.close(); P.use('W', 1.4, 1.5); P.run(1);
      for (const k of ['part_gut', 'part_heart']) { const b = P.get(k).b; P.use(k, k === 'part_gut' ? -13.6 : 18.7, k === 'part_gut' ? -2.4 : -3.5); P.read(); } G.mysteries.jintai.place('heart', 'heart');
      ok(S.has('part_gut') && !S.has('part_heart'), N + 'もけいの とちゅうで のぼる'); if (G.mysteries.patrol) G.mysteries.patrol.v.times = 99; const flags = [...S.flags].length;
      at(-12.5, 1.5, Math.PI / 2); P.run(0.3); ok(P.whispers.includes(T.upSeen), N + '階だんに 気づく'); at(-19, 1.5, Math.PI / 2); walk(Math.PI / 2, 4); P.run(2); ok(P.left[0] === 4 && P.player.y > 0.8, N + '歩いて のぼれる', P.player.x.toFixed(1) + ' ' + P.player.y.toFixed(2));
      let c = G.carryTo(3, 4); ok(c.below.gone.includes('keyB') && c.items.includes('part_heart'), N + '3階の ようすを あずける'); storeSave(4, c); ok(loadSave() && loadSave().floor === 4 && loadSave().below, N + 'のこした きろくが よめる');
      next(4, c); const C = P.data.colliders, from = [P.data.start.x, P.data.start.z], pl = P.data.places, can = p => flood(C, from).has(...p);
      ok(S.is('in4') && P.log.includes(T.floor4Intro[0]), N + 'はじまりの ことば'); ok(isFree(...from, r, C) && can(pl.hallWest) && can(pl.stairs) && !can(pl.lonely), N + 'ろうかへ 行ける・4年0組は まだ');
      if (scare && !hard) { const none = [], open = floor4(), spots = flood(open.colliders, from).list.concat(flood(open.colliders, pl.lonely).list, flood(open.colliders, pl.roomA).list).filter((_, i) => i % 23 === 0), walls = open.boxes.filter(o => o.m === 'wall').map(o => o.b), all = open.things.filter(q => !q.door); for (const t of all) { const b = t.b, m = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; if (!spots.some(([x, z]) => { const v = [m[0] - x, m[1] - CFG.player.eye, m[2] - z], n = Math.hypot(...v); return n < 3.6 && pick([x, CFG.player.eye, z], v.map(k => k / n), all, walls, CFG.reach) === t; })) none.push(t.id + '@' + m.map(k => k.toFixed(1))); } ok(!none.length, N + 'しらべる物に ぜんぶ 手が とどく', none.join(' ')); ok(open.things.every(t => T.names[t.id] && (t.door || t.fu || t.id === 'hide' || t.id === 'lonely' || T.look4[t.id] || T.look[t.id])), N + '名前と ことばが ある', open.things.filter(t => !T.names[t.id]).map(t => t.id).join()); }
      G.mysteries.wagon.v.times = 99; ok(G.goal() === 'door8', N + 'やること：とびら'); const dB = P.get('B1').b, x = (dB[0] + dB[3]) / 2; ok(P.use('B1', x, 0.9) && P.log.includes(T.door8[1]) && !G.doors.B1.open, N + '名ふだの とびらは あかない'); P.read(); ok(G.goal() === 'fuda8', N + 'やること：字');
      const dA = P.get('A1').b; P.use('A1', (dA[0] + dA[3]) / 2, 0.9); P.run(1); ok(can(pl.satchel) && can(pl.lunch), N + '4年1組に 入れる'); const reopen = () => { const k = G.snapshot(); if (!k) return ok(false, N + 'のこせない'); storeSave(4, k); next(4, loadSave()); G.mysteries.wagon.v.times = 99; };
      ok(P.use('satchel', 17.6, -3.1) && S.is('fu_ba'), N + 'ランドセル'); P.read(); P.run(0.5); reopen(); ok(S.is('fu_ba') && S.has('fuda_ba'), N + 'とじて ひらいても 字は のこる'); ok(P.use('calli', 17.2, -1.4) && S.is('fu_tsu'), N + 'しゅう字'); P.read(); ok(P.use('lunch', 19.9, -4.9) && S.is('fu_yo') && P.log.includes(T.fudaAll), N + 'きゅう食'); P.read(); P.run(3); ok(G.goal() === 'name8' && G.bag().find(b => b.id === 'fuda').count === 3, N + '字は 1まいの 荷札');
      { const k = G.snapshot(); ok(!!k, N + 'おりる まえに のこせる'); const down = G.carryTo(4, 3); next(3, down); ok(P.player.x < -19 && !S.is('up4') && P.log.includes(T.upBack[0]) && S.has('part_gut') && S.has('part_heart') && P.get('keyB').gone && G.goal() !== '', N + 'とちゅうで 3階へ もどれる・パーツも のこる'); const z = G.snapshot(); ok(z && z.mid && !z.below, N + 'もどった あとの きろく'); const again = G.carryTo(3, 4); next(4, again); G.mysteries.wagon.v.times = 99; ok(!P.log.length && G.goal() === 'name8', N + 'また のぼれる'); }
      P.use('B1', x, 0.9); ok(P.closeup.kind === 'nameplate', N + '名ふだの 絵'); const y = G.mysteries.yotsuba; ['ba', 'tsu', 'yo'].forEach(y.put); ok(!y.call() && y.v.wrong === 1 && !y.v.slots.length, N + 'じゅん番が ちがうと 返事が ない'); ['yo', 'tsu', 'ba'].forEach(y.put); ok(y.call(), N + '名前を よぶ'); P.run(4); ok(G.doors.B1.open && !P.closeup.kind && flood(P.data.colliders, from).has(...P.data.places.lonely) && !S.has('fuda_ba'), N + 'とびらが あく'); reopen(); ok(G.goal() === 'desk8' && P.use('B1', x, 0.9) && (P.run(1), G.doors.B1.open), N + 'つづきでも とびらは あけられる');
      ok(P.use('lonely', 9.2, -3.5), N + '1つだけの つくえ'); P.run(2); const v = G.mysteries.yotsuba.v; ok(v.show && isFree(v.x, v.z, 0.2, P.data.colliders), N + 'すがたが 見える'); if (scare) { P.run(3); ok(!S.is('eighth') && P.sounds.includes('wagon'), N + 'ふりむくまで 待つ'); } P.player.yaw = Math.atan2(-(v.x - P.player.x), -(v.z - P.player.z)); P.run(12); ok(S.is('eighth') && v.soft === 1 && P.log.includes(T.yotsubaMeet[0]) && P.left[0] === 3 && P.sounds.includes('jolt') === scare, N + '名前を よばれて うれしい'); ok(G.snapshot() === null, N + 'おわりは のこさない');
      next(3, G.carryTo(4, 3)); ok(!P.data.things.some(t => t.id === 'stair4') && P.get('stain') && P.log.includes(T.upGone[0]) && isFree(P.player.x, P.player.z, r, P.data.colliders), N + '3階へ もどると 階だんは ない'); P.player.x = -20.4; P.run(1); ok(P.player.y === 0, N + 'もう のぼらない');
      delete globalThis.localStorage; if (flags < 1) ok(false, N);
    }
    // 2周目の おわり：げんかん → 校庭 → 階だん → 名ぼ → つれて 下りる → げんかん → 外
    for (const scare of [true, false]) {
      const N = '4階が 消える 夜（びっくり' + (scare ? 'あり' : 'なし') + '）：', store = {}; globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } }; const { loadSave, storeSave } = await load('js/core/save.js'), K = T.kieru;
      let P, G, S; const go = (floor, carry) => { P = play({ scare, floor, carry, more: { clear: true } }); G = P.game; S = G.state; G.start(); }, face = (x, z) => { P.player.yaw = Math.atan2(-(x - P.player.x), -(z - P.player.z)); }, said = list => list.every(([, q]) => q.every(t => P.log.includes(t)));
      const next = to => { ok(P.left[0] === to, N + 'つぎの 場所へ ' + to, P.left.join()); const c = G.carryTo(P.floor, to); storeSave(to, c); const back = loadSave(); ok(back && back.floor === to, N + 'とじても つづきから ' + to); go(to, back); P.floor = to; };
      go(1, { items: ['note'], flags: ['again', 'eighth', 'chime', 'piano', 'jintai', 'kaidan', 'shelf', 'freed', 'portrait', 'metKinjiro', 'kinjiro', 'out', 'shoes', 'named', 'seven'] }); P.floor = 1; P.read(); P.closeup.close(); P.run(2); G.mysteries.kimi.wear(); P.read(); for (let i = 0; i < 8; i++) { P.closeup.close(); P.run(0.8); } P.player.x = 24.8; P.player.z = -2.2; face(26.8, -1.1); P.run(3);
      ok(S.is('friends') && said(K.missing) && !P.log.includes(T.crowd.at(-1)[1][0]) && G.goal() === 'lookUp', N + 'よつばが いない ことに 気づく'); P.use('X', 28.6, 1.5); ok(!S.is('bye'), N + 'まだ おわらない'); P.run(3); next(6);
      P.run(20); ok(said(K.yard) && said(K.back) && S.is('rush') && G.mysteries.yard.gone === 1, N + '校庭で 見上げる'); next(5);
      P.run(2); const W = q => { P.player.yaw = Math.PI / 2; for (let i = 0; i < q * 30 && !P.left.length; i++) { G.update(1 / 30); P.read(); if (!G.busy()) P.player.update(1 / 30, { x: 0, y: 1 }, { x: 0, y: 0 }); } }; W(3); ok(P.player.x > 0.4, N + '1だん 足りない うちは のぼれない'); W(9); ok(S.is('step13') && said(K.dan) && S.is('fumu'), N + '13だん目が もどって くる'); W(6); P.run(1); next(4); ok(!store['yoru-save'].includes('up4'), N + '3階の あずかり物は まざらない');
      const pl = P.data.places; P.run(2); ok(G.goal() === 'meibo8' && flood(P.data.colliders, [P.player.x, P.player.z]).has(...pl.lonely), N + '教室は あいて いる'); const v = G.mysteries.tsurete; P.use('lonely', 9.2, -3.5); P.run(1); ok(P.closeup.kind === 'meibo' && said(K.ask), N + '名ぼを ひらく'); P.closeup.close(); P.use('lonely', 9.2, -3.5); P.read(); ok(P.closeup.kind === 'meibo', N + 'とじても また ひらける'); G.mysteries.page.finish(); P.run(1.5); ok(S.is('named8') && v.mode === 'walk' && G.goal() === 'walk8', N + '名前が のる');
      P.player.yaw = Math.atan2(v.x - P.player.x, v.z - P.player.z); P.run(4); const x0 = v.x; P.run(3); ok(v.lit === 0 && Math.abs(v.x - x0) < 0.02 && P.whispers.includes(K.fading) && !P.left.length, N + '目を はなすと うすく なって とまる だけ'); let stuck = false;
      for (let i = 0; i < 40 * 30 && !P.left.length; i++) { face(v.x, v.z); const far = Math.hypot(v.x - P.player.x, v.z - P.player.z); if (far > 2.2 && !G.busy()) { const A = [[9.6, -2.2], [10.9, -0.95], [10.9, 0.95]].find((q, n) => P.player.z < [-2.3, -1, 0.9][n]) || [v.x, v.z], y = P.player.yaw; face(...A); P.player.update(1 / 30, { x: 0, y: 1 }, { x: 0, y: 0 }); P.player.yaw = y; } G.update(1 / 30); P.read(); stuck ||= !isFree(v.x, v.z, 0.18, P.data.colliders); } P.run(1); ok(S.is('saved8') && v.cart && said(K.stairs) && !stuck, N + 'つれて 下りられる', v.x.toFixed(1)); next(1);
      P.run(3); const m = G.mysteries.kimi.v; ok(said(K.welcome) && m.here && m.calm && G.goal() === 'bye' && G.mysteries.kinjiro.v.mode === 'still' && isFree(P.player.x, P.player.z, r, P.data.colliders), N + 'みんなで むかえる'); ok(P.use('X', 28.6, 1.5) && S.is('bye'), N + 'こんどは 帰れる'); P.run(8); P.player.x = 28.8; P.player.yaw = -Math.PI / 2; for (let i = 0; i < 90 && !P.left.length; i++) { G.update(1 / 30); P.read(); P.player.update(1 / 30, { x: 0, y: G.busy() ? 0 : 1 }, { x: 0, y: 0 }); } P.run(1); ok(P.left.join() === 'end', N + '外へ 出て おわり'); delete globalThis.localStorage;
    }
    // ワゴン：見なければ とおりすぎる・見ると もどされる・にげ場・びっくりなし
    const cart = (scare, look, run) => { const P = play({ scare, floor: 4, carry: { items: ['note'], flags: ['again', 'in4'], from: 3 }, more: { clear: true } }), w = P.game.mysteries.wagon.v; Object.assign(P.player, { x: 12, z: 1.5, yaw: Math.PI / 2 }); P.run(10.5); const heard = w.mode; let seen = 0; for (let i = 0; i < 20 * 30; i++) { if (look && w.mode === 'roll') P.player.yaw = Math.atan2(-(w.x - P.player.x), -(w.z - P.player.z)); else if (w.mode) P.player.yaw = run ? P.player.yaw : 0; P.game.update(1 / 30); P.read(); if (w.mode === 'roll') seen++; if (seen && !w.mode) break; } P.run(2); return { heard, seen, caught: P.sounds.includes('caught'), P }; };
    let q = cart(true, false); ok(q.heard === 'warn' && q.seen > 30 && !q.caught && q.P.whispers.includes(T.cartGone), '4階：ワゴンは かべを 向けば とおりすぎる'); q = cart(true, true); ok(q.caught && q.P.log.includes(T.cartCaught[0]) && q.P.player.x > 24 && q.P.game.state.caught.other === 1, '4階：ワゴンを 見ると もどされる'); q = cart(false, true); ok(!q.heard && !q.seen, '4階：びっくりなし では ワゴンは 来ない');
  }

  // ---- 2周目の おねがい 5つ と 四つ葉：1周目には 出ない・とちゅうで やめられる・とじても つづく・4まいで しおり
  {
    const { ASKS, DUET, DANCE, LEAVES } = await load('js/mysteries/onegai.js'), { FRIEND } = await load('js/core/zukan.js'), O = T.onegai, SOLVED = ['chime', 'sheet', 'piano', 'jintai', 'kaidan', 'shelf', 'portrait', 'metKinjiro', 'kinjiro', 'box'];
    const pages = [...['ask', 'again', 'thanks', 'after'].flatMap(k => ASKS.map(a => O[k][a])), O.found, O.give, ...['gift', 'count', 'all', 'found'].map(k => [T.leaf[k]].flat()), T.friendBye.map(q => q[2])].flat(2), long = pages.filter(p => p.split('\n').length > 2 || p.split('\n').some(l => [...l].length > 20)); ok(!long.length, 'おねがい：ことばが 原稿用紙に おさまる', long.join(' / ')); ok(![...O.pages.join('')].some(c => c.trim() && !GLYPHS[c]), 'おねがい：本の 字は 手書きの 形が ある'); ok(Object.values(FRIEND).filter(k => k.startsWith('ok_')).sort().join() === ASKS.map(k => 'ok_' + k).sort().join(), 'おねがい：図かんの なかよしと 合う');
    for (const n of NIGHTLY) { const F = floor2(false, false, false, nazoOf(night(n))), [x, z] = F.maigo, near = flood(F.colliders, [F.start.x, F.start.z]).list.some(([a, b]) => Math.hypot(a - x, b - z) < 1.6); ok(near && !F.colliders.some(c => x > c[0] && x < c[2] && z > c[1] && z < c[3]), 'おねがい：まいごの 本に 手が とどく ' + n, F.maigo.join()); }
    for (const [floor, id, x, z] of [[3, 'piano', ...F.places.pianoSeat], [3, 'jintai', ...F.places.jintaiFront], [2, 'portrait', 3.6, -5.6], [1, 'pedestal', 25.2, -1.7]]) { const P = play({ floor, carry: { items: ['note'], flags: SOLVED, mid: { gone: [], shown: [] } } }); P.game.start(); P.read(); P.run(1); P.use(id, x, z); P.read(); P.run(3); ok(!P.closeup.kind && !P.game.state.is('ask_girl') && !P.data.things.some(t => ['honko', 'maigo', 'yotsu'].includes(t.id) && !t.hidden), 'おねがい：1周目には 出ない ' + id); }
    for (const scare of [true, false]) {
      const N = 'おねがい（びっくり' + (scare ? 'あり' : 'なし') + '）：'; let flags = ['again', 'eighth', 'cl_4', ...SOLVED], items = ['note', 'leaf_4'], P, G, S, w;
      const go = floor => { P = play({ scare, floor, carry: { items, flags, mid: { gone: [], shown: [] } }, more: { clear: true } }); G = P.game; S = G.state; G.start(); P.read(); P.run(1.5); w = G.mysteries.onegai; Object.assign(P.player, P.data.start); }, end = () => { P.run(9); const c = S.carry(); ({ items, flags } = c); }, leaf = n => { ok(P.use('yotsu', P.data.leaf[0], P.data.leaf[1] + 0.9) && S.is('cl_' + n), N + '四つ葉 ' + n); P.read(); };
      go(3); leaf(3); P.use('piano', ...F.places.pianoSeat); ok(P.log.includes(O.ask.girl[0]), N + 'ピアノの 子が 話す'); P.read(); P.run(2); ok(P.closeup.kind === 'duet' && G.showing, N + '2人で ひく'); P.closeup.api.press(DUET[0].me[0]); P.closeup.api.leave(); P.closeup.close(); P.run(1); ok(!G.busy() && !S.is('ok_girl') && w.v.mode === '', N + 'とちゅうで やめられる'); P.use('piano', ...F.places.pianoSeat); P.read(); P.run(2); ok(P.log.includes(O.again.girl[0]) && w.duet.v.at === 0, N + 'もう いちど できる');
      w.duet.press(1); ok(w.duet.v.at === 0, N + 'ちがう けんばんでも 進まない だけ'); for (const r of DUET) { for (const i of r.me) w.duet.press(i); P.run(2.6); } P.run(6); P.read(); ok(S.is('ok_girl') && !P.closeup.kind && !G.busy() && P.log.includes(O.thanks.girl[0]), N + 'ピアノ：かなえた'); P.use('piano', ...F.places.pianoSeat); ok(P.log.includes(O.after.girl[0]), N + 'その あとの ことば'); P.read();
      P.use('jintai', ...F.places.jintaiFront); P.read(); P.run(2); ok(P.closeup.kind === 'odoru' && w.v.pose === DANCE[0], N + 'もけいの ポーズ'); w.odoru.choose(3); ok(w.odoru.v.miss === 1 && w.odoru.v.at === 0, N + 'ちがっても そのまま'); for (const n of DANCE) { w.odoru.choose(n); P.run(1); } P.run(6); ok(S.is('ok_jin') && !G.busy() && w.v.pose === -1, N + 'もけい：かなえた'); end();
      go(2); P.run(3); ok(P.whispers.includes(O.still.hon) && !P.data.things.find(t => t.id === 'honko').hidden && P.data.things.find(t => t.id === 'maigo').hidden, N + '本だなの 子が まっている'); leaf(2); P.use('honko', 11.4, -2.95); P.read(); P.run(4); ok(!P.data.things.find(t => t.id === 'maigo').hidden && P.sounds.includes('kata'), N + 'まいごの 本が 鳴く'); const snap = G.snapshot(); ok(snap && snap.mid.shown.includes('maigo'), N + 'とちゅうを のこせる'); const m = P.data.maigo; ok(P.use('maigo', m[0], m[1] + (m[1] > 0 ? -1 : 0.9)) && S.has('maigo'), N + '本を 拾う'); P.read(); P.use('honko', 11.4, -2.95); P.read(); P.run(3); ok(S.is('ok_hon') && !S.has('maigo') && P.log.includes(O.thanks.hon[0]), N + '本だな：かなえた');
      P.use('portrait', 3.6, -5.6); P.read(); P.run(1); ok(P.closeup.kind === 'egao', N + '口を なぞる'); for (const no of w.egao.order) w.egao.smiled(no); w.egao.finish(); P.run(9); ok(S.is('ok_kao') && w.v.smile === 5 && !G.busy(), N + '絵：かなえた'); end();
      go(1); leaf(1); ok(S.is('shiori') && S.has('shiori') && !S.items.some(i => i.startsWith('leaf')) && P.log.includes(T.leaf.all[0]), N + '4まいで しおり'); G.showItem(G.bag().findIndex(b => b.id === 'shiori')); P.read(); G.mysteries.kinjiro.reset?.(); P.use('pedestal', 25.2, -1.7); P.read(); P.run(1); ok(P.closeup.kind === 'ehon', N + 'ページを ならべる'); for (const n of [1, 0, 2]) w.ehon.put(n); P.run(1.2); ok(w.ehon.v.wrong === 1 && !w.ehon.v.put.length, N + 'ちがったら もどる だけ'); for (const n of [0, 1, 2]) w.ehon.put(n); P.run(9); ok(S.is('ok_ishi') && !G.busy() && P.whispers.includes(O.all), N + '5つ ぜんぶ かなえた');
      const { noteOf } = await load('js/core/note.js'), q = noteOf(S, 6); ok(q.asks.join() === '5,5' && q.leaves.join() === '4,4', N + 'ノートの 数'); ok(S.items.every(i => T.items[i]), N + '持ち物に ことばが ある', S.items.join());
    }
  }

  // 点から 点へ 歩く。until が あれば そうなるまで 待つ。つかまったら false
  const steps = P => {
    const p = P.player, tick = go => { P.game.update(1 / 30); P.read(); if (!P.game.busy()) p.update(1 / 30, { x: 0, y: go ? 1 : 0 }, { x: 0, y: 0 }); };
    return {
      wait(until, sec = 60) { for (let i = 0; i < sec * 30; i++) { if (until()) return true; tick(false); } return false; },
      go(...pts) { const n = P.sounds.filter(q => q === 'caught').length; for (const [x, z] of pts) for (let i = 0; Math.hypot(x - p.x, z - p.z) > 0.12; i++) { if (i > 1200) return false; p.yaw = Math.atan2(-(x - p.x), -(z - p.z)); tick(true); if (P.sounds.filter(q => q === 'caught').length > n) return false; } return true; }
    };
  };
  // ---- むずかしい：答えが 1つに きまるか・手がかりで とけるか・さいごまで 行けるか
  {
    const N = 'むずかしい：', { FAKES, colorName, shapeOf } = await load('js/mysteries/jintai.js'), { FAKE } = await load('js/mysteries/kaidan.js'), LONG = TORN[0].flatMap(p => p.notes), HARD_CODE = BOXES[0].hard;
    const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])), link = p => p.reduce((o, n) => o && o.at(-1) === n.notes[0] ? n.notes : null, FIRST);
    for (const PIECES of TORN) { const LONG = PIECES.flatMap(p => p.notes); ok(perms(PIECES).filter(link).length === 1 && link(PIECES), N + 'がくふの ならべ方は 1つだけ'); const named = new Set([...FIRST, ...PIECES.flatMap(p => p.notes.filter((_, i) => !p.blur.includes(i)))]); ok(LONG.every(n => named.has(n)), N + 'にじんだ 音は ぜんぶ 同じ 高さの 字が ある'); }
    for (const tint of NIGHTLY) { const every = PARTS.reduce((l, slot) => l.flatMap(c => [...PARTS, ...FAKES].filter(p => shapeOf(p) === slot).map(p => [...c, p])), [[]]), fit = every.filter(c => new Set(c.map(p => colorName(p, tint))).size === 4); ok(every.length === 8 && fit.length === 1 && fit[0].join() === PARTS.join(), N + 'パーツの 色の 組み合わせは 1つだけ', fit.join(' / ')); }
    SHELVES.forEach((q, n) => { const days = T.cardDays[n].map((d, i) => [d.match(/\d+/g).map(Number).reduce((a, b) => a * 40 + b), q.card[i]]).sort((a, b) => a[0] - b[0]).map(d => d[1]); ok(days.join() === q.order.join() && q.card.join() !== q.order.join(), N + 'カードは 日づけの じゅんで「' + T.shelfWords[n] + '」'); });
    for (const b of BOXES) ok(b.hard.join('') !== b.code.join('') && b.hard.every(n => n > 0 && n < 10) && b.hard[0] === b.umbrellas && b.umbrellas < 7 && b.kids.every((k, i) => k[1] > 112 && k[1] < 139 && (!i || b.kids[i - 1][1] - k[1] > 1)), N + 'かぎばこの 番ごう', b.code.join('') + ' ' + b.hard.join(''));
    for (const n of NIGHTLY.slice().reverse()) { const S3 = floor3(true, false, false, nazoOf(night(n))).stairs, lab = [...Array(13).keys()].map(i => stairLabel(S3, i)); ok(lab[S3.fake] > 0 && lab.filter(n => n === lab[S3.fake]).length === 2 && lab.filter((_, i) => i !== S3.fake).join() === [1,2,3,4,5,6,7,8,9,10,11,12].join(), N + '階だんは 1つだけ じゅん番が おかしい', lab.join(' ')); ok(Math.abs(S3.odd - S3.fake) > 1 && Math.abs(S3.odd - S3.fake - 1) > 1, N + 'にせの 数字は となりと はなれている'); } const S3 = floor3(true).stairs;
    const P = play({ hard: true, scare: false }), G = P.game, S = G.state, pl = F.places, goals = new Set(), saw = () => { goals.add(G.goal()); };
    G.start(); P.read(); P.run(1); ok(S.is('hard') && G.veil === 0, N + 'はじめは 暗い ままに ならない'); P.use('A2', 8.9, -0.7); P.run(1); P.use('keyB', 3.9, -3.2); P.read(); P.use('B1', 15.1, 0.9); P.read(); P.run(1); P.use('sheet', 18.7, -3.5); P.read(); P.run(12); P.read(); P.use('note', 2.6, 1.5); P.read(); ok(typeof P.closeup.api.hint === 'function', N + 'ノートに ヒントの ボタン'); P.closeup.close();
    P.whispers.length = 0; P.player.x = 8.9; P.player.z = -1; P.run(260); ok(P.whispers.join() === T.askNote, N + 'まっていても ヒントは 出ない（ノートを すすめる だけ）', P.whispers.join(' / ')); S.askHint(); S.askHint(); ok(P.whispers.at(-1) !== P.whispers.at(-2) && P.whispers.at(-1) === (T.hintsHard[G.goal()] || T.hints[G.goal()])[1], N + 'ボタンで だんだん くわしく');
    P.use('W', 1.4, 1.5); P.run(1); P.use('M1', -2.1, 0.9); P.run(1); P.use('R1', -13.1, 0.9); P.run(1); P.use('piano', ...pl.pianoSeat); const p = G.mysteries.piano; LONG.forEach(p.press); ok(!p.v.input.length && P.closeup.kind === 'piano', N + 'がくふが たりないと ひけない'); saw(); P.closeup.close();
    ok(P.use('sheet_b', 8.7, -4.05), N + 'がくふ（ロッカーの 上）'); P.read(); ok(P.use('sheet_c', -14.0, -1.4), N + 'がくふ（実けんの つくえ）'); P.read(); ok(!p.missing() && G.bag().find(b => b.id === 'sheet').count === 3 && P.log.includes(T.gotSheetAll), N + 'がくふが 3まい');
    P.player.x = -5; P.player.z = -2; saw(); P.use('piano', ...pl.pianoSeat); LONG.slice(0, 4).forEach(p.press); p.press(0); ok(p.v.input.length === 3 && p.v.wrong === 1, N + 'まちがえたら その 紙の はじめから'); LONG.slice(3).forEach(p.press); P.run(22); ok(S.is('piano') && !S.items.some(i => i.startsWith('sheet')), N + 'ピアノが とける');
    const j = G.mysteries.jintai; P.use('jintai', ...pl.jintaiFront); P.read(); for (const [k, x, z] of [['part_heart', 18.7, -3.5], ['part_lungs', 12.4, 1.3], ['part_stomach', -3.9, -3.8], ['part_gut', -13.6, -2.4]]) { P.player.x = x; saw(); ok(P.use(k, x, z), N + '拾える ' + k); P.read(); } P.player.x = -13; saw();
    for (const [k, x, z] of [['part_heart2', -16.75, -4.2], ['part_lungs2', -16.7, -1.3], ['part_stomach2', -14.45, -4.2]]) { ok(P.use(k, x, z), N + '拾える ' + k); P.read(); } saw(); ok(P.log.includes(T.gotPartsHard), N + '7つ そろった');
    P.use('jintai', ...pl.jintaiFront); for (const [a, b] of [['heart2', 'heart'], ['lungs', 'lungs'], ['stomach', 'stomach'], ['gut', 'gut']]) j.place(a, b); P.run(3); ok(!S.is('jintai') && j.v.wrong === 1 && !j.v.placed.size && j.held().length === 7, N + '色が ちがうと ぜんぶ もどってくる'); j.place('heart2', 'heart'); ok(j.takeOut('heart') && S.has('part_heart2'), N + 'とり出せる'); for (const k of PARTS) j.place(k, k); P.run(5); ok(S.is('jintai') && !S.items.some(i => i.startsWith('part')), N + 'もけいが とける・にせものは のこらない'); saw();
    P.use('shutter', 25, 1.5); P.read(); P.run(4); saw(); G.mysteries.kaidan.find(S3.fake); P.run(22); ok(S.is('kaidan') && S.carry().items.join() === 'note' && S.carry().flags.includes('hard'), N + '2階へ「むずかしい」を もっていく');
    for (const fl of [2, 1]) { const Q = play({ hard: true, scare: false, floor: fl, carry: { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan', ...(fl === 1 ? ['shelf', 'freed', 'portrait'] : [])] } }), H = Q.game; H.start(); Q.run(3); Q.closeup.close(); goals.add(H.goal());
      if (fl === 2) { Q.use('card', 20.5, -2.2); Q.read(); ok(Q.closeup.api.hard, N + 'カード'); Q.closeup.close(); Q.player.x = 22; goals.add(H.goal()); for (const [id, x, z] of [['book_tanuki', 15.8, -4.6], ['book_tebukuro', 21.4, -4.7]]) { Q.use(id, x, z); Q.read(); } Q.use('bookshelf', 13.2, -3.5); Q.read(); goals.add(H.goal()); ORDER.forEach(H.mysteries.shelf.pull); Q.run(20); ok(H.state.is('shelf'), N + '本だなが とける'); goals.add(H.goal()); }
      else { ok(Q.use('keybox', 20.9, -3.5) && Q.closeup.api.hard, N + 'かぎばこ'); const box = H.mysteries.keybox; CODE.forEach((n, i) => box.set(i, n)); box.pull(); ok(!box.isSolved() && box.v.wrong === 1, N + 'ふつうの 番ごうでは あかない'); Q.closeup.close(); goals.add(H.goal()); Q.use('record', 3.4, -1.7); Q.closeup.close(); goals.add(H.goal()); Q.use('pole', 3.4, -2.9); Q.closeup.close(); goals.add(H.goal()); ok(Q.use('umbrella', 28.8, -0.8), N + 'かさ立て'); Q.read(); goals.add(H.goal()); Q.use('keybox', 20.9, -3.5); HARD_CODE.forEach((n, i) => box.set(i, n)); box.pull(); Q.run(2); ok(H.state.is('box1') && !H.state.has('page') && H.state.has('keyU') && !Q.closeup.kind && Q.log.includes(T.gotInner[1]), N + '1つ目の ふたが あき、上への かぎが 出る'); await again(Q); }
    }
    // おばけの わすれもの：1階 → 2階 → 3階 → 2階 → 1階。返す → 紙 → かさねる → かぎばこ
    async function again(Q) {
      const M = N + 'わすれもの：', { LOST } = await load('js/mysteries/lost.js'), { NIGHTS, DIGITS } = await load('js/mysteries/kasane.js'), INNER = NIGHTS[0].inner; let H = Q.game, S = H.state; const hint = () => goals.add(H.goal()), calmed = () => { const m = H.mysteries; if (m.kinjiro) m.kinjiro.reset(); };
      const read7 = sets => sets.map(s => Object.keys(DIGITS).find(d => DIGITS[d] === [...new Set(s)].sort().join(''))); for (const { inner: INNER, layers: LAYERS } of NIGHTS) { const mir = { b: 'f', f: 'b', c: 'e', e: 'c' }, ud = { a: 'd', d: 'a', b: 'c', c: 'b', e: 'f', f: 'e' }, op = [l => l, l => l.map(s => [...s].map(c => mir[c] || c).join('')).reverse(), l => l.map(s => [...s].map(c => ud[c] || c).join('')), l => op[1](op[2](l))]; let odd = 0; for (let n = 1; n < 64; n++) { const L = LAYERS.map((l, i) => op[n >> i * 2 & 3](l)); if (!read7([0, 1, 2].map(k => [...new Set(L.map(l => l[k]).join(''))].join(''))).includes(undefined)) odd++; } ok(!odd, M + '向きが ちがうと 番ごうに ならない', INNER.join('') + ' ' + odd); }
      const LAYERS = NIGHTS[0].layers; for (const { inner: INNER, layers: LAYERS } of NIGHTS) ok(read7([0, 1, 2].map(k => LAYERS.map(l => l[k]).join(''))).join('') === INNER.join('') && [[0, 1], [0, 2], [1, 2]].every(p => read7([0, 1, 2].map(k => p.map(i => LAYERS[i][k]).join(''))).includes(undefined)), M + '3まい そろうと 番ごうに なる・2まいでは ならない');
      const next = to => { ok(Q.left.at(-1) === to, M + to + '階へ', Q.left.join()); const old = Q.data; Q = play({ hard: true, scare: false, floor: to, carry: { ...S.carry(), from: { 2: old.arrive && old.arrive[2] ? 3 : 1, 3: 2, 1: 2 }[to] } }); H = Q.game; S = H.state; H.start(); Q.run(3); };
      hint(); ok(H.goal() === 'find_hankachi', M + 'まず ほけん室'); ok(Q.use('curtain', 5.1, -3.2) && S.is('curtainOpen'), M + 'びっくり なしでも カーテンを 引ける'); Q.read(); ok(Q.use('hankachi', 5.0, -4.2) && S.has('hankachi'), M + 'ハンカチを 拾う'); Q.read(); hint(); ok(Q.use('makura', 3.8, -4.6) && S.has('makura'), M + 'まくらを 拾う'); Q.read(); hint();
      ok(H.goal() === 'upstairs' && Q.use('upstairs', 1.2, 1.5), M + '上への とびら'); Q.read(); Q.run(2); next(2);
      ok(Q.player.x < 2 && Q.log.includes(T.floor2Back[0]) && H.goal() === 'goUp' && !Q.closeup.kind, M + '2階の 西に もどる'); hint(); const F2 = floor2(); ok(flood(Q.data.colliders, [Q.player.x, Q.player.z]).has(...F2.places.hallEast) && !Q.get('card').t && Q.get('card').gone, M + 'とけた 物は もう ない');
      const hat = () => { const t = Q.data.things.find(q => q.id === 'portrait' && q.no === 3), z = (t.b[2] + t.b[5]) / 2; Q.player.x = 3.4; Q.player.z = z; const d = [t.b[3] - 3.4, (t.b[1] + t.b[4]) / 2 - CFG.player.eye, 0], l = Math.hypot(...d); H.act(d.map(k => k / l)); Q.read(); };
      hat(); ok(Q.closeup.kind === 'give' && !Q.closeup.api.give('makura') && S.has('makura') && H.mysteries.lost.v.wrong === 1, M + 'ちがう 物は うけとらない・なくならない'); Q.closeup.close();
      ok(Q.use('upstairs', 25, 1.5), M + '3階への とびら'); Q.run(2); next(3);
      ok(Q.player.x > 26 && Q.log.includes(T.floor3Back[0]) && H.doors.S.open && flood(Q.data.colliders, [Q.player.x, Q.player.z]).has(...F.places.hallEast), M + '3階の 階だんの 上に もどる'); hint(); ok(Math.abs(H.mysteries.kaidan.height(33) + 1.8) < 0.02, M + '階だんは 12だんの まま');
      { const X = play({ hard: true, floor: 3, scare: false, carry: { ...S.carry(), from: 2 } }); for (const k of ['A1', 'A2', 'B1', 'W', 'M1', 'R1']) { const d = X.game.doors[k]; if (!d.open) X.game.toggleDoor(k); } X.run(2); const f = flood(X.data.colliders, [26.6, 1.5]); for (const k of ['musicRoom', 'pianoSeat', 'scienceRoom', 'jintaiFront', 'farWest', 'roomA']) ok(f.has(...F.places[k]), M + '3階で 行ける ' + k); ok(f.has(F.start.x, F.start.z), M + '見つかって もどされた 教室から 出られる'); }
      Q.player.x = 24; ok(Q.use('W', 1.4, 1.5) && (Q.run(1), Q.use('M1', -2.1, 0.9)) && (Q.run(1), Q.use('R1', -13.1, 0.9)), M + 'とびら'); Q.run(1);
      Q.use('boardA', 3.2, -3.5); ok(Q.log.includes(T.lookBack.boardA[0]), M + '黒板'); Q.read(); Q.sounds.length = 0; Q.player.x = -5; Q.player.z = -1; Q.run(14); ok(Q.sounds.includes('note'), M + 'ピアノの 音で 知らせる');
      Q.use('piano', ...F.places.pianoSeat); Q.read(); ok(Q.closeup.kind === 'give' && !Q.closeup.api.give('makura'), M + 'ピアノの 前の 子'); ok(H.mysteries.lost.give('girl', 'hankachi') && S.has('kami1') && !S.has('hankachi') && !Q.closeup.kind, M + 'ハンカチ → 紙'); Q.run(3); ok(Q.log.includes(T.lostThanks.girl[0]), M + 'お礼'); hint();
      Q.use('jintai', ...F.places.jintaiFront); Q.read(); H.mysteries.lost.give('jintai', 'makura'); Q.run(3); ok(S.has('kami2') && Q.log.includes(T.lostThanks.jintai[1]), M + 'まくら → 紙'); hint(); ok(Q.use('efude', -16.8, -4.2) && S.has('efude'), M + '絵筆を 拾う'); Q.read(); hint(); ok(H.goal() === 'goDown', M + 'つぎは 下へ');
      Q.showKami = () => H.showItem(H.bag().findIndex(b => b.id === 'kami')); Q.showKami(); ok(Q.closeup.kind === 'kasane' && Q.closeup.api.count() === 2 && H.bag().find(b => b.id === 'kami').count === 2, M + 'もらった 紙を 見られる'); Q.closeup.close();
      Object.assign(Q.player, { x: 32.2, z: 1.5 }); Q.run(2); next(2); ok(Q.player.x > 24, M + '2階の 東に 出る'); hint(); ok(H.goal() === 'give_hat', M + '絵筆を わたしに'); hat(); H.mysteries.lost.give('hat', 'efude'); Q.run(3); ok(S.has('kami3') && Q.log.includes(T.gotKamiAll), M + '3まい そろう'); hint();
      ok(Q.use('W', 1.4, 1.2), M + '西の とびら'); Q.run(1); Q.player.x = -1.6; Q.player.z = 1.5; Q.run(3); next(1); ok(Q.log.includes(T.floor1BackAll[0]) && H.goal() === 'kasane', M + '1階へ もどる'); hint(); calmed();
      ok(!Q.use('makura', 3.8, -4.6), M + '拾った 物は もう ない'); Q.use('keybox', 20.9, -3.5); const box = H.mysteries.keybox, k = H.mysteries.kasane; ok(Q.closeup.kind === 'keybox' && box.sheets(), M + 'かぎばこから 紙を 出せる'); box.openSheets(); ok(Q.closeup.kind === 'kasane' && !k.isSolved(), M + 'はじめは そろっていない');
      const tries = [0, 1, 2].map(i => { let n = 0; for (const f of [0, 1]) { for (let t = 0; t < 4; t++) { if (k.v.at[i][0] === 1 && k.v.at[i][3] === 1) return n; k.turn(i); n++; } k.flip(i); n++; } return 99; }); ok(tries.every(n => n > 0 && n < 9) && k.isSolved(), M + '回す・うら返すで かならず そろう', tries.join()); Q.closeup.close();
      Q.use('keybox', 20.9, -3.5); HARD_CODE.forEach((n, i) => box.set(i, n)); box.pull(); ok(!box.v.open, M + '1つ目の 番ごうでは あかない'); INNER.forEach((n, i) => box.set(i, n)); box.pull(); Q.run(2); ok(S.has('page') && S.has('keyX') && !S.items.some(i => i.startsWith('kami')) && H.goal() === 'page', M + 'げんかんの かぎと ページ');
      // どの じゅん番で 進んでも 行きどまりに ならない（持ち物・返した 相手の ぜんぶの 組み合わせ）
      const { createLost } = await load('js/mysteries/lost.js'); let dead = 0; for (let n = 0; n < 27; n++) for (const fl of [1, 2, 3]) { const have = new Set(), flags = new Set(['back']); LOST.forEach((l, i) => { const k = (n / 3 ** i | 0) % 3; if (k === 1) have.add(l.id); if (k === 2) flags.add('gave_' + l.who); }); let at = fl; const g = { state: { has: q => have.has(q), is: q => flags.has(q) }, remove() {} }; let i = 0, go; for (; i < 20; i++) { go = createLost(g, at).next(); if (go === 'kasane') break; if (go === 'goUp') at++; else if (go === 'goDown') at--; else if (go.startsWith('find_')) have.add(go.slice(5)); else { const l = LOST.find(q => q.who === go.slice(5)); if (l.to !== at || !have.has(l.id)) dead++; have.delete(l.id); flags.add('gave_' + l.who); } if (at < 1 || at > 3) dead++; } if (go !== 'kasane') dead++; } ok(!dead, M + 'どこから どう 進んでも さいごまで 行ける', '81とおり');
    }
    ok([...goals].every(k => k === '' || (T.hintsHard[k] || T.hints[k])?.length) && Object.keys(T.hintsHard).filter(k => k !== 'stairs' && !/^at_(teacher|locker|song|exit)$/.test(k)).every(k => goals.has(k)), N + 'ヒントの 文が ぜんぶ つかわれる', Object.keys(T.hintsHard).filter(k => !goals.has(k)).join(' '));
    ok(CFG.player.speed > CFG.kinjiroHard.chase && CFG.player.speed > CFG.statueHard.speed, N + '歩けば にげきれる 速さ');
  }
  // ロッカーから バン！！（1階）と、うしろの 足音（2階）
  {
    const N = 'とび出す・うしろ：', make = (f, scare = true, flags = [], vary = true) => { const P = play({ scare, floor: f, carry: { items: ['note'], flags: ['metKinjiro', ...flags] }, more: { vary, random: Math.random } }), M = P.game.mysteries; P.run(2); P.read(); P.closeup.close(); M.odoroki.cards.length = 0; M.utsuroi.cards.length = 0; for (const q of ['hand', 'echo1', 'echo2']) P.game.state.set(q); if (f === 1) M.kinjiro.still(); else M.statue.v.caught = 99; return P; };
    // ろうかを 行ったり 来たり。each＝1こまごと
    const walk = (P, a, b, sec, each = () => {}) => { let to = b; for (let i = 0; i < sec * 30; i++) { const d = to - P.player.x; if (Math.abs(d) < 0.2) to = to === a ? b : a; Object.assign(P.player, { z: 1.5, yaw: d > 0 ? -Math.PI / 2 : Math.PI / 2, pitch: 0 }); P.player.x += Math.sign(d) * 2 / 30; P.game.update(1 / 30); P.read(); if (each(P)) return true; } return false; }, bad = [], seen = new Set();
    for (let n = 0; n < 60; n++) {
      const P = make(1), v = P.game.mysteries.ban.v; P.player.x = 1; walk(P, 1, 20, 90, () => { if (v.mode === 'out' && v.t < 0.1) { seen.add(v.at); const d = Math.hypot(v.at - P.player.x, 0.5 - P.player.z), c = ((v.at - P.player.x) * -Math.sin(P.player.yaw)) / d; if (d < 0.7 || d > 3.6 || c < 0.7) bad.push('見えない ' + d.toFixed(1)); } });
      const c = q => P.sounds.filter(w => w === q).length; if (c('batan') !== 1 || c('gasp') !== 1 || !P.game.state.is('ban') || v.mode || v.show || v.door || !P.whispers.includes(T.banGone)) bad.push('バン ' + c('batan') + v.mode);
      const Q = make(2), w = Q.game.mysteries.hita.v; Q.player.x = 2; let turned = false; for (let k = 0; k < 6 && !turned; k++) { if (!walk(Q, 2, 24, 60, () => w.mode === 'follow')) break; const back = Math.sin(Q.player.yaw); for (let i = 0; i < 30 * 8 && w.mode === 'follow' && !turned; i++) { const x = Q.player.x - back * 2 / 30; if (x > 1 && x < 25) Q.player.x = x; Q.game.update(1 / 30); Q.read(); turned = w.steps >= 2 + n % 5; } } if (!turned) { bad.push('足音が 来ない'); continue; }
      Q.sounds.length = 0; Q.player.yaw += Math.PI; Q.run(0.2); const far = Math.hypot(w.x - Q.player.x, w.z - Q.player.z); if (!w.show || far < 1.1 || far > 2.4 || !isFree(w.x, w.z, 0.2, Q.data.colliders)) bad.push('うしろに いない ' + far.toFixed(1)); Q.run(4); if (w.show || w.mode || Q.sounds.includes('jolt') || !Q.sounds.includes('hiya')) bad.push('きえない ' + [w.show, w.mode, w.t.toFixed(1), Q.sounds.slice(-6)]); Q.sounds.length = 0; walk(Q, 2, 24, 60); if (Q.sounds.includes('hita')) bad.push('2回目');
    }
    ok(!bad.length && seen.size === 3, N + '1回だけ・見える 所に 出て おわる', [...new Set(bad)].join(' / ') + [...seen]);
    for (const f of [1, 2]) { const P = make(f, false); P.player.x = 2; walk(P, 2, 20, 90); ok(!['kata', 'batan', 'hita', 'hiya'].some(q => P.sounds.includes(q)), N + f + '階・びっくり なしでは 出ない'); }
    { const P = make(1), b = P.game.mysteries.ban; Object.assign(P.player, { x: 10.4, z: 1.3 }); b.start(10.4); P.run(0.3); P.game.act([0, -0.196, -0.98]); ok(b.v.mode === 'out' && !P.game.hiding, N + '鳴っている ロッカーを あけると とび出す'); P.run(6); P.game.act([0, -0.196, -0.98]); ok(!!P.game.hiding, N + 'そのあとは また かくれられる'); }
    { const P = make(1), b = P.game.mysteries.ban, k = P.game.mysteries.kinjiro.v; Object.assign(P.player, { x: 14, z: 1.5, yaw: Math.PI / 2 }); b.start(10.4); P.run(0.3); Object.assign(k, { x: 19, z: 1.5, yaw: -Math.PI / 2, mode: 'chase' }); P.run(0.3); ok(!b.v.mode && !P.game.state.is('ban'), N + '追われている ときは やめる'); Object.assign(P.player, { x: 10.4, z: 1.3 }); P.game.act([0, -0.196, -0.98]); ok(!!P.game.hiding, N + 'にげこめる'); }
  }
  // ---- こわい 相手：見まわりの かげ・石こうの 人・うしろの もけい
  for (const hard of [false, true]) {
    const N = 'こわい 相手（' + (hard ? 'むずかしい' : 'ふつう') + '）：', begin = scare => { const P = play({ scare, hard }); for (const f of ['sheet', 'chime', 'mirror']) P.game.state.set(f); P.game.state.give('note'); Object.assign(P.player, { x: 8, z: 1.5, yaw: Math.PI / 2 }); return P; }, move = (P, sec, mv) => { for (let i = 0; i < sec * 30; i++) { P.game.update(1 / 30); P.read(); if (!P.game.busy()) P.player.update(1 / 30, mv, { x: 0, y: 0 }); } };
    let P = begin(true), v = P.game.mysteries.patrol.v; P.run(CFG.patrol.first + 1); ok(v.mode === 'warn' && P.whispers.includes(T.patrolFirst) && P.sounds.includes('keys'), N + '音で 知らせる'); let near = 99; for (let i = 0; i < 30 * 14; i++) { P.game.update(1 / 30); if (v.mode === 'walk') near = Math.min(near, Math.abs(v.x - P.player.x)); } ok(!P.sounds.includes('caught') && P.whispers.includes(T.patrolGone) && near < 2 && !v.mode, N + '止まっていれば 行ってしまう', near.toFixed(2)); ok(P.sounds.filter(q => q === 'koeN').length === 1 && !P.sounds.includes('koeA'), N + 'かげの 声「ん〜？」は 1回');
    P = begin(true); v = P.game.mysteries.patrol.v; P.run(CFG.patrol.first + 1); move(P, 5, { x: 0, y: 1 }); P.run(2); ok(P.sounds.includes('koeA') && P.sounds.includes('caught') && P.player.z < 0 && P.log.includes(T.patrolCaught[0]) && P.game.state.has('note'), N + '歩くと 見つかって 3年1組へ・なにも なくならない'); const a2 = P.data.doors.find(d => d.id === 'A2'); ok(!a2.lock, N + 'もどった へやから 出られる');
    // ロッカーに かくれる
    { const enter = (P, x) => { Object.assign(P.player, { x, z: 1.3 }); return P.game.act([0, -0.196, -0.98]); }, T1 = (P, sec) => { for (let i = 0; i < sec * 30; i++) { P.game.update(1 / 30); P.read(); } }, all = P => P.data.things.filter(q => q.id === 'hide');
      ok(all(begin(true)).length === 4 && all(begin(true)).every(q => isFree(q.at, CFG.hide.out, CFG.player.radius, begin(true).data.colliders)), N + 'ロッカーから 出た 所は 空いている');
      let Q = begin(true), w = Q.game.mysteries.patrol.v; T1(Q, CFG.patrol.first + 1); ok(enter(Q, 14.05) && !!Q.game.hiding && !Q.game.act([0, 0, 1]) && !!Q.game.hiding, N + 'ロッカーに 入れる・画面を さわった だけでは 出ない'); let near = 99, peeked = false; for (let i = 0; i < 30 * 16 && w.mode; i++) { Q.game.update(1 / 30); Q.read(); if (w.mode === 'look') { near = Math.min(near, Math.abs(w.x - Q.player.x)); peeked = peeked || w.peek; } } ok(peeked && near < 0.1 && !w.mode && !Q.sounds.includes('caught'), N + 'かげが 前まで 来て のぞき、行ってしまう', near.toFixed(2)); ok(Q.game.act() && !Q.game.hiding && Q.player.z > 0.8, N + 'ロッカーから 出る');
      Q = begin(true); w = Q.game.mysteries.patrol.v; T1(Q, CFG.patrol.first + 1); enter(Q, 14.05); for (let i = 0; i < 30 * 16 && !w.peek; i++) Q.game.update(1 / 30); T1(Q, 0.5); Q.game.act(); T1(Q, 13); ok(Q.sounds.includes('caught') && !Q.game.hiding && Q.player.z < 0, N + 'のぞいている 前に 出ると 見つかる');
      for (const scare of [true, false]) for (const page of [false, true]) { const K = play({ scare, hard, floor: 1, carry: { items: page ? ['note', 'page'] : ['note'], flags: hard ? ['hard', 'metKinjiro'] : ['metKinjiro'] } }), k = K.game.mysteries.kinjiro.v; K.read(); K.run(3); K.read(); K.closeup.close(); Object.assign(K.player, { x: 10.4, z: 1.3 }); Object.assign(k, { x: 14, z: 1.5, yaw: -Math.PI / 2, mode: 'chase' }); enter(K, 10.4); let front = 99; for (let i = 0; i < 30 * 5; i++) { K.game.update(1 / 30); front = Math.min(front, Math.abs(k.x - 10.4)); } for (let i = 0; i < 30 * 9; i++) K.game.update(1 / 30); const far = Math.abs(k.x - 10.4); ok(!!K.game.hiding && !K.sounds.includes('caught') && (!scare || front < 0.2) && far > 2, N + 'きんじろうは 前で 待って、行ってしまう' + (scare ? '' : '（びっくり なし）') + (page ? '・ページあり' : ''), front.toFixed(2) + ' → ' + far.toFixed(1)); } }
    // 心ぞうの 音と、何も 起きない「ふり」
    { const beats = (scare, fl, set) => { const Q = scare === null ? 0 : fl === 3 ? begin(scare) : play({ scare, hard, floor: fl, carry: { items: ['note'], flags: hard ? ['hard'] : [] } }); Q.game.start && fl !== 3 && Q.game.start(); Q.run(fl === 3 ? 0.1 : 3); Q.read(); if (Q.closeup.kind) Q.closeup.close(); const n = far => { set(Q, far); Q.run(1); set(Q, far); Q.sounds.length = 0; for (let i = 0; i < 30 * 6; i++) { set(Q, far); Q.game.update(1 / 30); Q.read(); } return Q.sounds.filter(s => s === 'heart').length; }; return [n(9), n(1.8)]; };
      const statue = (Q, far) => { const w = Q.game.mysteries.statue.v; Object.assign(Q.player, { x: 12, z: 1.5, yaw: -Math.PI / 2 }); Object.assign(w, { x: 12 + far, z: 1.5, awake: true }); }, [a, b] = beats(true, 2, statue), [c, d] = beats(false, 2, statue); ok(b > 7 && b > a + 4 && !c && !d, N + '近いほど 心ぞうが 速い・びっくり なしでは 鳴らない', [a, b, c, d].join());
      for (const scare of [true, false]) { const Q = begin(scare); Q.player.z = -2; Q.game.state.set('locker'); const soft = ['hush', 'creak', 'knock', 'gust', 'patter', 'koeKusu']; let dims = 0; for (let i = 0; i < 30 * 600; i++) { Q.game.update(1 / 30); Q.read(); dims = Math.max(dims, Q.game.dim); } const m = Q.sounds.filter(s => soft.includes(s)).length; ok(scare ? m > 3 && m <= CFG.feint.times * 2 && !Q.sounds.includes('jolt') && Q.game.dim < 0.01 : !m && !dims, N + '「ふり」は ' + (scare ? 'たまに・大きな 音は なし' : 'びっくり なしでは 出ない'), m + '回'); } }
    P = begin(true); v = P.game.mysteries.patrol.v; P.run(CFG.patrol.first + 1); P.player.z = -2; P.player.x = 8.9; move(P, 4, { x: 0, y: 0.3 }); P.run(6); ok(!P.sounds.includes('caught'), N + 'へやに 入れば やりすごせる');
    P = begin(false); P.run(60); ok(!P.sounds.includes('keys') && !P.game.state.is('patrol'), N + 'びっくり なしなら 来ない');
    const two = scare => { const Q = play({ scare, hard, floor: 2, carry: { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan'] } }); Object.assign(Q.player, { x: 12, z: 1.5, yaw: Math.PI / 2 }); return Q; };
    P = two(true); v = P.game.mysteries.statue.v; P.run(4); const x0 = v.x; ok(v.awake && x0 === P.data.statue[0], N + '石こうの 人は 見ている あいだ 動かない'); P.player.yaw = -Math.PI / 2; P.run(2.5); ok(v.x > x0 + 1 && P.sounds.includes('grind'), N + '目を はなすと 近づく', v.x.toFixed(1)); P.player.yaw = Math.PI / 2; const x1 = v.x; P.run(2); ok(v.x === x1 && P.log.includes(T.statueFirst[0]), N + '見ると 止まる'); P.player.yaw = -Math.PI / 2; const st = P.player.x; move(P, 5, { x: 0, y: 1 }); ok(!P.sounds.includes('caught') && P.player.x > st + 9, N + '歩けば にげられる'); P.run(12); ok(P.sounds.includes('caught') && P.player.x > 24 && P.log.includes(T.statueCaught[0]) && v.x < 5, N + 'つかまると 階だんの 前へ');
    P = two(true); v = P.game.mysteries.statue.v; P.run(1); { const W = steps(P); P.player.x = 6; P.player.z = 1; let hit = false; for (let i = 0; i < 30 * 6 && P.player.x > 1.4; i++) { P.game.update(1 / 30); P.read(); P.player.yaw = Math.PI / 2; if (!P.game.busy()) P.player.update(1 / 30, { x: 0, y: 1 }, { x: 0, y: 0 }); hit = hit || P.sounds.includes('caught'); } ok(!hit && P.player.x <= 1.4, N + '石こうの 人の 横を 通れる'); }
    P = two(false); P.player.yaw = -Math.PI / 2; P.run(20); ok(P.game.mysteries.statue.v.x === P.data.statue[0], N + 'びっくり なしなら 動かない');
    P = begin(true); P.game.toggleDoor('W'); P.game.toggleDoor('R1'); P.run(1); const D = P.game; D.show('part_gut'); P.data.things.forEach(t => { if (t.id.startsWith('part')) t.hidden = false; }); P.use('part_gut', -13.6, -2.4); P.player.yaw = -Math.PI / 2; P.read(); const j = D.mysteries.jintai.v; ok(j.roam && isFree(...j.roam, 0.2, P.data.colliders), N + 'もけいが うしろに 立つ'); if (j.roam) { P.run(1); P.player.yaw = Math.atan2(-(j.roam[0] - P.player.x), -(j.roam[1] - P.player.z)); P.run(3); } ok(!j.roam && P.sounds.includes('jolt') && D.dim < 0.01, N + 'ふりむくと いなくなる');
    P = play({ hard, floor: 1, carry: { items: ['note'], flags: ['metKinjiro'] } }); Object.assign(P.player, { x: 16, z: -1.5 }); P.run(30); ok(P.sounds.filter(q => q === 'ring').length === 4, N + '電話が 鳴る');
  }

  // 歩いて行ける場所を ぬりつぶす（とびらは ぜんぶ 開いた つもり）
  const g = 0.05, key = (i, j) => i + ',' + j, seen = new Set(), q = [[Math.round(F.start.x / g), Math.round(F.start.z / g)]];
  seen.add(key(...q[0])); let out = false;
  while (q.length) {
    const [i, j] = q.pop();
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const u = i + a, v = j + b, k = key(u, v);
      if (seen.has(k)) continue;
      if (u * g < bx0 || u * g > bx1 || v * g < bz0 || v * g > bz1) { out = true; continue; }
      if (isFree(u * g, v * g, r, F.colliders)) { seen.add(k); q.push([u, v]); }
    }
  }
  // ---- 1階：足で 歩いて（本当の 速さで）きんじろうを かわし、げんかんの とびらまで 行けるか
  ok(BOXES.every(({ kids, code }) => kids.filter(k => !k[0]).length === 1 && kids.find(k => !k[0])[1] === +code.join('')) && new Set(BOXES.map(b => b.code.join(''))).size === 4, 'かぎばこ：名前の ない 子は 1人だけ・番ごうが 合っている');
  const down = scare => play({ scare, floor: 1, carry: { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan', 'shelf', 'freed', 'portrait'] } });
  // 2周目：わけを 知って いると、名前で よび、手を ふって くれる（びっくりの 音は しない）
  for (const scare of [true, false]) {
    const N = '2周目の おばけ（びっくり' + (scare ? 'あり' : 'なし') + '）：', mk = (floor, flags = []) => play({ scare, floor, carry: { items: ['note'], flags: ['again', 'chime', ...flags] }, more: { clear: true, knows: () => true } });
    let P = mk(2), h = P.game.mysteries.hand.v; P.read(); P.closeup.close(); P.game.mysteries.statue.v.caught = 99; P.player.z = 1.5; P.player.x = h.x + 1.8; P.run(0.2); P.player.x = h.x - 2; P.run(1.5);
    ok(h.bye && h.shown && P.game.state.is('handBye') && !P.game.state.is('hand') && P.whispers.includes(T.handKnown) && P.sounds.includes('knock') && !P.sounds.includes('bang') && !P.sounds.includes('jolt'), N + '手形が バイバイ');
    P = mk(1); P.game.met(); P.read(); ok(P.log.includes((scare ? T.kinjiroKnown : T.kinjiroKnownSoft)[0]) && !P.log.includes(T.kinjiroMeet[0]), N + 'きんじろうを 名前で よぶ');
    if (scare) { P = mk(3); P.read(); P.closeup.close(); P.game.mysteries.girl.v.here = false; P.game.state.set('girl'); P.player.x = 10; P.player.z = 1.5; const v = P.game.mysteries.patrol.v; let bye = 0; for (let i = 0; i < 30 * 60 && !P.whispers.includes(T.patrolBye); i++) { P.game.update(1 / 30); P.read(); if (v.mode === 'bye') bye++; } P.run(1); ok(P.whispers.includes(T.patrolKnown) && !P.whispers.includes(T.patrolFirst) && bye > 30 && v.mode !== 'bye', N + 'かげが 手を ふって 行く', String(bye)); }
  }
  // 7つめ：くつ → 名前 → ノート → ふりむく → みんな → 外
  function ending(P, N, F1, can) {
    const G = P.game, S = G.state, v = G.mysteries.kimi.v, pl = F1.places, face = (x, z) => { P.player.yaw = Math.atan2(-(x - P.player.x), -(z - P.player.z)); };
    P.use('X', 28.6, 1.4); P.read(); ok(P.log.at(-1) === T.exitNoShoes[0] && !can(pl.beyond), N + 'くつが ないと 外へ 出ない');
    ok(P.use('shoes', 24.8, -2.4), N + '赤い くつ'); P.read(); ok(S.is('shoes') && P.closeup.kind === 'nametag' && !v.here, N + '名前が うかぶ'); P.closeup.close(); P.run(1); ok(S.is('seven') && P.closeup.kind === 'note' && !v.here, N + 'ノートの 7行目が かわる');
    P.player.yaw = Math.PI / 2; P.closeup.close(); P.run(4); ok(v.here && !S.is('met') && G.goal() === 'turn', N + 'ふりむくまで 待っている'); P.use('X', 28.6, 1.4); P.read(); ok(!can(pl.beyond), N + '会う 前は まだ あかない');
    P.player.x = 24.8; P.player.z = -2.2; face(26.8, -1.1); P.run(2); ok(P.sounds.filter(q => q === 'heart').length >= 9 && v.eyes === -1 && !G.view && !G.showing && !G.white, N + 'おばけの 目線から もどる'); ok(S.is('friends') && v.calm && v.who === null && T.crowd.every(c => c[1].every(t => P.log.includes(t))), N + 'みんなと 話す'); ok(isFree(P.player.x, P.player.z, CFG.player.radius, P.data.colliders), N + 'おばけに はさまれない');
    const W = steps(P); ok(W.go([24.9, 0.9], [28.6, 1.5]), N + 'とびらまで 歩ける'); ok(P.use('X', 28.6, 1.5) && S.is('bye'), N + 'とびらを あける'); P.player.x = 30; P.run(1); ok(P.player.x < 29.3 && !P.left.length, N + 'おわかれの まえに 外へ 出ない'); P.run(6); P.player.x = 28.8; ok(T.torchBack.every(t => P.log.includes(t)) && v.torch && v.free, N + 'ライトを 見まわりの かげに 返す'); ok(P.log.includes(T.bye[0]) && !P.left.length, N + 'おわかれ'); P.player.yaw = -Math.PI / 2;
    for (let i = 0; i < 90 && !P.left.length; i++) { G.update(1 / 30); P.read(); P.player.update(1 / 30, { x: 0, y: G.busy() ? 0 : 1 }, { x: 0, y: 0 }); } P.run(1); ok(P.left.join() === 'end' && S.is('clear') && P.player.x < 31, N + '外へ 出て おわり');
  }
  for (const [name, scare] of [['びっくり あり', true], ['びっくり なし', false]]) {
    const P = down(scare), G = P.game, S = G.state, k = G.mysteries.kinjiro.v, box = G.mysteries.keybox, F1 = floor1(), pl = F1.places, C = P.data.colliders, W = steps(P), N = '1階（' + name + '）：', can = q => flood(C, [F1.start.x, F1.start.z]).has(...q);
    G.start(); P.run(3); ok(P.closeup.kind === 'note' && P.log.includes(T.floor1Intro[0]), N + 'はじまり'); P.closeup.close();
    P.run(30); ok(k.x > 9 && k.x < 21.2 && !P.sounds.includes('caught') && P.sounds.includes('stomp') && P.log.includes((scare ? T.kinjiroMeet : T.kinjiroMeetSoft)[0]), N + '来た ところで 待っていても つかまらない', 'x=' + k.x.toFixed(1));
    // むこうへ 歩きだしたら ほけん室へ
    ok(W.wait(() => k.yaw > 1.4 && k.x > 9.6 && k.x < 12), N + 'むこうを むく'); ok(W.go([7.7, 1.4], [8.9, 0.85]), N + 'ほけん室の 前まで 行ける'); ok(P.use('N1', P.player.x, P.player.z), N + 'ほけん室の とびら'); ok(W.wait(() => G.doors.N1.t === 1, 3) && W.go([8.9, -1.2]), N + 'ほけん室に 入れる');
    ok(P.use('record', 3.4, -1.7) && P.closeup.kind === 'record', N + 'せの 高さの 紙'); P.closeup.close(); ok(P.use('pole', 3.4, -2.9) && P.closeup.kind === 'pole', N + 'はしら'); P.closeup.close();
    P.player.x = 8.9; P.player.z = -1; ok(W.wait(() => k.yaw > 1.4 && k.x > 13 && k.x < 16), N + 'へやで 待てる'); ok(W.go([8.9, 0.6], [11.6, 1], [13.3, 0.85]), N + 'うしろを ついて 行ける'); ok(P.use('T1', P.player.x, P.player.z), N + '先生の へやの とびら'); ok(W.wait(() => G.doors.T1.t === 1, 3) && W.go([13.3, -1.2]), N + '先生の へやに 入れる');
    ok(P.use('keybox', 20.7, -3.5) && P.closeup.kind === 'keybox', N + 'かぎばこ'); box.pull(); ok(box.v.wrong === 1 && !box.isSolved(), N + 'ちがう 番ごうでは あかない'); CODE.forEach((n, i) => box.set(i, n)); box.pull(); P.run(2); ok(S.has('keyX') && S.has('page') && !P.closeup.kind, N + 'かぎと ページ'); ok(k.x < 9, N + 'きんじろうは とおくに いる', 'x=' + k.x.toFixed(1));
    P.player.x = 20.8; P.player.z = -0.8; ok(P.use('T2', 20.8, -0.8), N + 'もう1つの とびら');
    if (scare) { // わざと つかまる
      W.wait(() => G.doors.T2.t === 1, 3); W.go([20.8, 1.4]); P.player.yaw = Math.PI / 2; const y = P.player.x; ok(W.wait(() => P.sounds.includes('caught'), 20), N + '立っていると つかまる'); P.run(2); ok(P.player.x < 5 && y > 20 && S.has('page') && S.has('keyX') && P.log.includes(T.caughtFirst[0]), N + 'ほけん室に もどるだけ・なにも なくならない');
      ok(W.go([5, -2], [8.9, -1]) && W.wait(() => k.x < 5, 20) && W.go([8.9, 0.6], [12, 1.4], [24.8, 1], [26, -1.9]), N + 'ほけん室から にげきれる');
    } else { W.wait(() => G.doors.T2.t === 1, 3); W.go([20.8, 1.4]); W.wait(() => false, 25); ok(!P.sounds.includes('caught') && Math.abs(k.x - P.player.x) > 1.2 && Math.abs(k.x - P.player.x) < 1.7, N + '近くまで 来て 止まるだけ', (k.x - P.player.x).toFixed(2)); ok(W.go([24.8, 1], [26, -1.9]), N + '台まで 行ける'); }
    P.use('X', 28.6, 1.4); ok(!G.doors.X.open && P.log.includes(T.sealExit[0]), N + 'おふだが あると 外に 出られない'); P.read();
    ok(P.use('pedestal', 26, -1.7), N + '石の 台'); P.read(); P.run(5); ok(S.is('kinjiro') && !S.has('page') && k.mode === 'still' && P.log.includes(T.peelLast1[0]), N + 'ページを かえす'); ok(G.goal() === 'exit1', N + 'つぎは げんかん');
    P.use('X', 28.6, 1.4); P.run(5); ok(S.is('out') && !S.has('keyX') && P.log.includes(T.exitVoice[1]) && G.goal() === 'shoes', N + 'かぎが あいて、くつを さがす');
    ending(P, N, F1, can);
    for (const q of ['nurse', 'pole', 'staff', 'staffEast', 'box', 'entrance', 'exit']) ok(can(pl[q]), N + '行ける ' + q); if (scare) {
      const seen = flood([...F1.colliders, F1.doors.find(d => d.id === 'X').closed], [F1.start.x, F1.start.z]).list; ok(seen.every(([x, z]) => x > 0 && x < 30 && z > -7 && z < 3), '1階：校舎の外に 出られない');
      const spots = seen.filter((_, i) => i % 23 === 0), walls = F1.boxes.filter(o => o.m === 'wall').map(o => o.b), all = F1.things.filter(q => !q.door && !q.hidden), none = [];
      for (const t of all) { const b = t.b, m = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2]; if (!spots.some(([x, z]) => { const v = [m[0] - x, m[1] - CFG.player.eye, m[2] - z], n = Math.hypot(...v); return n < 3.6 && pick([x, CFG.player.eye, z], v.map(k => k / n), all, walls, CFG.reach) === t; })) none.push(t.id); }
      ok(!none.length, '1階：しらべる物に ぜんぶ 手が とどく', none.join(' ')); ok(F1.things.every(t => T.names[t.id] && (t.door || t.item || T.look[t.id] || ['record', 'pole', 'keybox', 'pedestal'].includes(t.id))), '1階：名前と ことばが ある', F1.things.length + ' こ');
    }
  }
  ok(['staff', 'record', 'pole', 'page', 'exit1', 'shoes', 'turn', 'bye'].every(k => T.hints[k]?.length), '1階：ヒントの 文が ある');

  ok(!out, '歩いて 校舎の外に 出られない');
  for (const [n, [x, z]] of Object.entries(F.places)) ok(seen.has(key(Math.round(x / g), Math.round(z / g))), '行ける：' + n);

  // でたらめに 歩きまわる（重い端末の 大きな1コマも まぜる）
  let s = 12345; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  let escaped = 0, stuck = 0, fast = 0;
  for (let n = 0; n < 60; n++) {
    const p = createPlayer(F.start, F.colliders); let mv = { x: 0, y: 1 };
    for (let t = 0; t < 3000; t++) {
      if (t % 40 === 0) { const a = rnd() * 6.283; mv = { x: Math.cos(a), y: Math.sin(a) }; }
      const dt = n % 2 ? CFG.player.maxStep : 1 / 60, ox = p.x, oz = p.z;
      p.update(dt, mv, { x: (rnd() - 0.5) * 0.3, y: 0 });
      if (p.x < bx0 || p.x > bx1 || p.z < bz0 || p.z > bz1) escaped++;
      if (!isFree(p.x, p.z, r - 0.01, F.colliders)) stuck++;
      if (Math.hypot(p.x - ox, p.z - oz) > CFG.player.speed * dt * 1.5 + 0.02) fast++;
    }
  }
  ok(!escaped, '18万コマ 歩いて 壁を ぬけない', '外 ' + escaped);
  ok(!stuck, '壁や家具に めりこまない', 'めりこみ ' + stuck);
  ok(!fast, '急に とばされない', 'とび ' + fast);

  const p = createPlayer({ x: 5, z: 1.5, yaw: -Math.PI / 2 }, F.colliders);
  for (let i = 0; i < 300; i++) p.update(1 / 60, { x: 0, y: 1 }, { x: 0, y: 0 });
  ok(Math.abs(p.x - 5 - CFG.player.speed * 5) < 0.4 && Math.abs(p.z - 1.5) < 0.01, '前に すすむ 向きと 速さ', (p.x - 5).toFixed(2) + 'm / 5秒');
  p.update(1 / 60, { x: 0, y: 0 }, { x: 0.1, y: -99 });
  ok(p.yaw < -Math.PI / 2 && Math.abs(p.pitch - CFG.player.maxPitch) < 1e-9, '右へ なぞると 右を向く・見上げは 60度まで');
  for (const scare of [true, false]) { const P = play({ scare, floor: 1, carry: { items: ['note'], flags: ['metKinjiro'] } }), k = P.game.mysteries.kinjiro.v; P.run(3); P.read(); P.closeup.close(); Object.assign(P.player, { x: 10, z: 1.5 }); Object.assign(k, { x: 13.5, z: 1.5, yaw: -Math.PI / 2, mode: 'walk' }); P.sounds.length = 0; for (let i = 0; i < 15; i++) P.game.update(1 / 30); ok((k.mode === 'chase') === scare && P.sounds.filter(q => q === 'koeMu').length === +scare && P.sounds.includes('notice') === scare, 'きんじろうが 気づくと「むっ」' + (scare ? '' : '（びっくり なしは 声も なし）'), k.mode); }
  { const { KOE } = await load('js/core/koe.js'), no = Object.keys(KOE).filter(n => !heard.has(n)); ok(!no.length, 'おばけの 声が 通しの どこかで ぜんぶ 鳴る', no.join(' ')); }
  console.log(bad ? '\n' + bad + ' 件 だめ' : '\nぜんぶ OK'); process.exit(bad ? 1 : 0);
})();
