// 起動と ゲームループ。部品どうしを つなぐのは ここだけ。
import * as THREE from 'three';
import { CFG } from './config.js';
import { T } from './text/ja.js';
import { createInput } from './core/input.js';
import { createPlayer } from './core/player.js';
import { createGame } from './core/game.js';
import { createAudio } from './core/audio.js';
import { createMessage } from './ui/message.js';
import { createCloseup } from './ui/closeup.js';
import { createItems } from './ui/items.js';
import { createTitle } from './ui/title.js';
import { createPeek } from './ui/peek.js';
import { createEnding } from './ui/ending.js';
import { createRenshu } from './ui/renshu.js';
import { loadOto } from './core/oto.js';
import { floor3 } from './world/floor3.js';
import { floor3Events } from './world/floor3events.js';
import { floor2 } from './world/floor2.js';
import { floor2Events } from './world/floor2events.js';
import { utsuroiView } from './world/utsuroi.js';
import { createProps2 } from './world/props2.js';
import { floor1 } from './world/floor1.js';
import { floor1Events } from './world/floor1events.js';
import { floor4 } from './world/floor4.js';
import { floor4Events } from './world/floor4events.js';
import { createProps4 } from './world/props4.js';
import { yard, climb } from './world/nobori.js';
import { yardEvents, climbEvents } from './mysteries/nobori.js';
import { createYardProps, createClimbProps } from './world/noboriview.js';
import { createProps1 } from './world/props1.js';
import { loadSave, storeSave, storeClear, isClear, storeEighth, isSeen, storeSeen, loadOdoroki, storeOdoroki, loadNazo, storeNazo } from './core/save.js';
import { nazoOf, rollNazo, NAZO } from './mysteries/nazo.js';
import { startOffline } from './core/offline.js';
import { ASKS, askDone } from './mysteries/onegai.js';
import { createZukan } from './core/zukan.js';
import { buildFloor } from './world/builder.js';
import { createProps3 } from './world/props3.js';
import { createLights } from './world/lights.js';
import { createStage } from './world/stage.js';
import { loadMen, grade } from './world/sozai.js';
import { createFinish } from './world/shiage.js';
import { air, sunlight } from './world/shitsukan.js';
import { createMovie, opening, epilogue } from './core/movie.js';
import { createCast } from './world/cast.js';
import { createAsaView } from './world/asaview.js';
import { metAsa } from './core/asa.js';

const $ = id => document.getElementById(id);
const canvas = $('view'), go = $('go'), pauseBtn = $('pause'), look = $('look'), prompt = $('prompt'), whisper = $('whisper'), veil = $('veil'), lids = $('lids'), caption = $('caption'), skip = $('skip');
// 階ごとの 形・できごと・うごく物。1つずつ 作って、うつる ときに 前の 階を かたづける
const FLOORS = { 6: [yard, yardEvents, createYardProps], 5: [climb, climbEvents, createClimbProps], 4: [floor4, floor4Events, createProps4], 3: [floor3, floor3Events, createProps3], 2: [floor2, floor2Events, createProps2], 1: [floor1, floor1Events, createProps1] };
const touch = matchMedia('(pointer: coarse)').matches;
document.body.classList.toggle('touch', touch);

function boot() {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { $('title').textContent = T.noWebGL; go.hidden = true; return; }
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15; renderer.localClippingEnabled = true;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera();
  camera.rotation.order = 'YXZ'; camera.near = CFG.view.near; camera.far = CFG.view.far;
  let data, player, floor, game, props, floorNo = 0, next = null;
  const lights = createLights(scene, { x: 0, y: 0, z: 0, color: 0x7dffb4, power: 0.8, distance: 7 }, !touch);
  renderer.shadowMap.enabled = !touch; renderer.shadowMap.type = THREE.PCFShadowMap; const finish2D = createFinish(renderer); let drawn = { calls: 0, tris: 0 };
  // 光を さえぎる 物だけ、かげを 落とす（すける 物・光る 物は 落とさない）
  const castAll = root => { if (touch) return; root.traverse(o => { if (!o.isMesh || !o.material || Array.isArray(o.material)) return; const m = o.material, lit = m.isMeshLambertMaterial || m.isMeshPhongMaterial; o.receiveShadow = lit; o.castShadow = lit && !m.transparent && o.name !== 'ceil' && o.name !== 'hall' && o.name !== 'room'; }); };

  const audio = createAudio(), sound = (n, o) => { audio.play(n, o); if ((n === 'jolt' || n === 'batan') && options.sound && navigator.vibrate) navigator.vibrate(140); }; // びっくりは 手にも つたわる（できる 端末だけ）
  let playing = false, begun = false, first = false; // first＝はじまりの 場面から
  const input = createInput(canvas, $('stick'), {
    onUnlock: () => setPlaying(false),
    onAction: () => { if (movie) movie.tap(); else if (game.act()) acts++; },
    onTap: tap,
    onItem: i => { if (!movie) game.showItem(i); }
  });
  const zukan = createZukan();
  const message = createMessage($('message'), { sound, onChange: open => { input.setFrozen(open); document.body.classList.toggle('reading', open); } });
  const items = createItems($('items'), { onPick: i => { if (playing) game.showItem(i); } });
  const closeup = createCloseup($('closeup'), { sound, zukan, scare: () => options.scare, onChange: open => { input.setModal(open); document.body.classList.toggle('closeup', open); if (!open && playing && !touch) input.lock(); } });
  const peek = createPeek($('peek')), ending = createEnding($('ending'), { sound }), renshu = createRenshu($('renshu'), { touch, sound }); let ended = false, acts = 0, seenActs = 0;
  const title = createTitle({ touch, onStart: begin, onChange: apply, kept: () => kept, zukan, sound }), options = Object.assign(title.options, { clear: isClear(), last: loadOdoroki(), knows: id => zukan.knows(id), onOdoroki: storeOdoroki, onSeen: kind => { if (zukan.see(kind)) added = true; } }), stage = createStage(scene);
  function apply() { audio.setOn(options.sound); lights.set({ bright: options.bright, hand: begun }); }
  // ひとりごと（ヒント）。読まなくても じゃまに ならない
  let whisperLeft = 0;
  const onWhisper = text => { whisper.textContent = text; whisper.hidden = !text; whisperLeft = text ? 9 : 0; };
  // n 階を 作る。carry＝持ち物と 旗
  const withUtsuroi = (a, u) => ({ ...a, update(dt) { u.update(); a.update(dt); }, dispose() { u.dispose(); a.dispose(); } });
  function loadFloor(n, carry, keepOld) {
    const old = floor && [floor, props], drop = () => { if (old) for (const o of old) o.dispose(); }; if (!keepOld) drop(); // keepOld＝同じ 階の 作り直し。あとで かたづけると はやい
    const [make, events, createProps] = FLOORS[n]; floorNo = n; const has = f => !!carry && carry.flags.includes(f); data = make(has('hard'), has('back'), (options.clear || has('again')) && !has('eighth'), nazoOf(carry && carry.flags)); floor = buildFloor(data, n); scene.add(floor.root); lights.place(data.lamp); player = createPlayer(data.start, data.colliders);
    game = createGame({ data, player, message, closeup, sound, onItems: bag => items.draw(bag), onWhisper, options, events, carry, onLeave: to => { next = to; }, onEnd: finish });
    props = withUtsuroi(createProps(data, game, floor), utsuroiView(game, data, floor)); scene.add(props.root); castAll(floor.root); castAll(props.root); renderer.compile(scene, camera); items.draw(game.bag()); whisper.hidden = true; whisperLeft = 0; if (keepOld) drop();
  }
  // とちゅうの きろく：1秒ごとに 見て、かわって いたら のこす。kept＝いま 遊んでいる ぶんが のこっている
  let kept = false, stamp = '', tick = 0;
  function keep() { const c = game.snapshot(); if (!c) return; const now = JSON.stringify([floorNo, c.items, c.flags, c.caught, c.mid]); if (now === stamp) return; stamp = now; storeSave(floorNo, c); kept = true; }
  // はじまりと おわりの 場面は さわらずに 見るので、そのあいだ だけ 画面が ひとりでに 消えない ように する
  let awake = null, asking = false;
  // 図かんに 1まい ふえたら、おちついた ときに 小さく 知らせる
  let added = false, knew = false, handed = false;
  function collect() {
    if (zukan.check(game.state)) added = true; if (zukan.learn(game.state)) knew = true; const M = game.mysteries;
    if ((added || knew) && game.state.has('note') && !game.busy() && !game.hiding && whisper.hidden && !(M.patrol && M.patrol.v.mode) && !(M.odoroki && M.odoroki.v.kind) && !(M.ban && M.ban.v.mode) && !(M.hita && M.hita.v.mode) && !(M.wagon && M.wagon.v.mode) && !(M.kinjiro && M.kinjiro.v.mode === 'chase')) { onWhisper(knew ? T.zukanKnew : T.zukanAdded); added = knew = false; }
  }
  function stayAwake(on) {
    if (!on) { if (awake) awake.release().catch(() => {}); awake = null; return; } if (awake || asking || !navigator.wakeLock) return;
    asking = true; navigator.wakeLock.request('screen').then(l => { awake = l; l.addEventListener('release', () => { if (awake === l) awake = null; }); }).catch(() => {}).finally(() => { asking = false; });
  }
  // tonight＝「始めから」の ときの 謎の 答え（くじ）。検査（#debug）では まえからの 答え、#debug&nazo=2 なら ぜんぶ 2番
  const only = location.hash.includes('debug') && (+(/nazo=(\d)/.exec(location.hash) || [0, 0])[1]), tonight = only === false ? rollNazo(loadNazo()) : Object.keys(NAZO).map(k => `nz_${k}_${only}`), fresh3 = hard => ({ items: [], flags: [...(hard ? ['hard'] : []), ...tonight], fresh: true });
  const saved = loadSave(); loadFloor(saved ? saved.floor : 3, saved || fresh3());

  // タップした 場所へ むかう 向き
  const ray = new THREE.Vector3();
  function tap(x, y) {
    if (movie) { movie.tap(); return; }
    ray.set(x / canvas.clientWidth * 2 - 1, 1 - y / canvas.clientHeight * 2, 0.5).unproject(camera).sub(camera.position).normalize();
    if (game.act(ray.toArray())) acts++;
  }

  // ---- はじまりと おわりの 場面。だんどりは core/movie.js、3D は world/cast.js
  let movie = null, cast = null, soon = null, ready = null; const frontDoor = () => floorNo === 3 && data.doors.find(d => d.id === 'A1');
  function play(steps, canSkip, done) {
    const items = data.things.filter(t => t.item && !t.hidden); // 光る 物は 場面の あいだ かくす
    const room = () => { cast = ready || createCast(scene); ready = null; cast.attach(); if (steps.some(s => s.set && s.set.cast)) cast.build(steps.some(s => s.set && s.set.seat)); }; room(); for (const t of items) t.hidden = true;
    lights.set({ bright: options.bright, hand: false }); document.body.classList.add('movie'); skip.hidden = !canSkip; skip.textContent = touch ? T.skip : 'Q ' + T.skip;
    movie = createMovie(steps, {
      sound, onCaption: (text, who) => { caption.hidden = !text; caption.textContent = text; caption.className = 'gjswy'.includes(who) ? 'ghost' : who === 'me' || who === 'quiet' ? 'me' : ''; },
      onCall: name => { if (name.startsWith('asa_')) { cast.dispose(); const id = name.slice(4); cast = createAsaView(scene, lights, options, sound, id, n => { loadFloor(n, { items: [], flags: [] }); props.root.visible = false; return floor; }); renderer.compile(scene, camera); } else if (name === 'morning' && cast.asa) { cast.dispose(); loadFloor(3); room(); }
        if (name === 'torch') { lights.set({ bright: options.bright, hand: true }); if (!touch) input.lock(); } },
      onEnd: v => { soon = () => { const l = movie.look; Object.assign(player, { yaw: v.yaw + l.x, pitch: v.pitch + l.y }); movie = null; audio.night(true); if (frontDoor()) frontDoor().t = 0; cast.dispose(); cast = null; for (const t of items) t.hidden = false; lights.place(data.lamp); apply(); document.body.classList.remove('movie'); skip.hidden = true; lids.style.setProperty('--lid', 0); done(); }; }
    });
  }
  // 題の 画面を 見ている あいだに、場面の 絵を 用意して おく（はじめる ときに 止まらない ように）
  function prepare() { if (ready || begun) return; const c = ready = createCast(scene); renderer.compileAsync(scene, camera).then(() => { if (ready === c) for (const m of c.maps) renderer.initTexture(m); }).catch(() => {}); }
  const skipNow = () => { if (movie && playing && !skip.hidden) movie.skip(); };
  skip.addEventListener('click', skipNow); addEventListener('keydown', e => { if (e.code === 'KeyQ' && !e.repeat) skipNow(); });

  function setPlaying(on) {
    if (on === playing) return;
    playing = on; input.setActive(on);
    if (on) title.hide(); pauseBtn.hidden = !on || !touch; $('hud').hidden = !on;
    if (on) audio.resume(); else { if (begun && !movie && !ended && !next && !soon) keep(); stayAwake(false); audio.pause(); title.show(true); go.focus(); }
    if (on && !begun) { begun = true; apply(); if (first) play(opening({ scare: options.scare, again: options.clear }), isSeen(), () => { storeSeen(); game.start(); renshu.begin(); }); else { game.start(); renshu.begin(); } }
  }
  // スマホ・タブレットは 横むきで 遊ぶ。できる 端末（Android）では 全画面にして 横に 固定。できない とき（iPhone）は「横むきに してね」
  const upright = matchMedia('(orientation: portrait)'), turn = $('turn');
  turn.querySelector('p').textContent = T.turnTitle; turn.querySelector('small').textContent = T.turnNote;
  // Android は 画面の 向きの ロックが かかっていても、おせば 横に できる
  const turnGo = $('turnGo'), note = turn.querySelector('small'); turnGo.textContent = T.turnGo; turnGo.hidden = !(document.documentElement.requestFullscreen && screen.orientation && screen.orientation.lock); note.hidden = !turnGo.hidden;
  turnGo.addEventListener('click', async () => { if (!await sideways()) { turnGo.hidden = true; note.hidden = false; } });
  function turned90() { turn.hidden = !(touch && upright.matches); if (!turn.hidden) setPlaying(false); }
  upright.addEventListener('change', turned90); turned90();
  async function sideways() {
    try { if (!document.fullscreenElement && document.documentElement.requestFullscreen) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); return true; } catch (e) { return false; /* 固定できない 端末は 案内だけ */ }
  }
  // はじめる・つづける。fresh＝はじめから。hard＝むずかしい（はじめから の ときだけ えらべる）
  function begin(e, fresh, hard) { if (touch) sideways(); if (!begun && !fresh) kept = true; if (fresh && !begun) first = true; if (first && !begun) { if (hard || saved) loadFloor(3, fresh3(hard), floorNo === 3); if (only === false) storeNazo(nazoOf(tonight)); } else if (ready && !begun) { ready.dispose(); ready = null; } setPlaying(true); go.blur(); if (!touch && e.pointerType !== 'touch') input.lock(); }
  // さいごの 画面：記ねんしゃしんを とってから、朝の 紙へ
  function finish() {
    const hard = game.state.is('hard'), leaf = game.state.is('shiori'), wish = askDone(game.state) === ASKS.length, seen = isClear(), asa = metAsa(f => game.state.is(f), options.scare), nazo = game.state.nazo.piano, eighth = game.state.is('eighth'); storeClear(); if (eighth) storeEighth(); prompt.hidden = true;
    const v = game.mysteries.kimi.v, k = game.mysteries.kinjiro.v, c = game.state.caught, all = c.kinjiro + c.other, rank = T.ranks[!options.scare ? 3 : !all ? 0 : all < 3 ? 1 : c.kinjiro > 2 ? 2 : 4]; k.yaw = 0.35; const photo = stage.photo(renderer, scene, v, () => { for (let i = 0; i < 40; i++) props.update(0.05); }, (cam) => { lights.set({ bright: true, hand: true }); lights.update(cam, 9, 0.8); }); resize();
    const lines = [wish && T.rankAsk, hard && T.rankHard, eighth && T.rankEighth, rank].filter(Boolean).slice(0, 3).join('\n');
    // みんなの 目で 見た はじまり → 朝の 教室 → しゃしんと 手紙
    soon = () => { loadFloor(3); play(epilogue({ eighth, asa }), seen, () => { ended = true; playing = false; input.setActive(false); pauseBtn.hidden = true; $('hud').hidden = true; document.body.classList.add('ended'); ending.show(photo, lines, leaf, nazo); }); };
  }
  pauseBtn.addEventListener('click', () => setPlaying(false));
  look.addEventListener('pointerdown', e => { e.preventDefault(); if (playing) { if (movie) movie.tap(); else if (game.act()) acts++; } });
  addEventListener('keydown', e => {
    if (!playing) return;
    if (closeup.isOpen()) {
      if (message.isOpen()) { if (['KeyE', 'Enter', 'Space'].includes(e.code) && !e.repeat) message.advance(); }
      else if (e.code === 'Escape') closeup.close(); else if (!e.repeat) closeup.key(e.code);
    } else if (e.code === 'Escape') setPlaying(false);
  });
  document.addEventListener('visibilitychange', () => { if (ended) { if (document.hidden) audio.pause(); else audio.resume(); } else if (document.hidden) { setPlaying(false); audio.pause(); } else if (!begun) audio.resume(); });

  // 画面の大きさと こまかさ
  const Q = CFG.quality;
  let step = 0, baseFov = CFG.view.fov, wide = 0, high = 0;
  function resize() {
    // iPhone の innerWidth・innerHeight は 横に した あとや アドレスバーが 出入りした とき 古い ことが あり、絵が つぶれる。見えて いる わくを はかる
    const w = wide = canvas.clientWidth || innerWidth, h = high = canvas.clientHeight || innerHeight, a = w / h, V = CFG.view, r = Math.PI / 180;
    const fromH = hd => 2 * Math.atan(Math.tan(hd * r / 2) / a) / r;
    const S = Q.steps[step]; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, S.ratio)); air.uFine.value = S.fine; if (grade.lite !== !S.fine) { grade.lite = !S.fine; scene.traverse(o => { for (const m of [].concat(o.material || [])) m.needsUpdate = true; }); }
    renderer.setSize(w, h, false);
    camera.aspect = a; camera.fov = baseFov = Math.min(V.maxFov, Math.max(fromH(V.minH), Math.min(V.fov, fromH(V.maxH))));
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize); resize();

  // 軽い 描き方の プログラムを 裏で 先に 作って おく（きりかえで 1〜2秒 止まらない ように）。材質の 写しで 作るので、いまの 絵は そのまま 動く
  let spare = null;
  function makeReady() {
    if (spare) return; const mine = spare = { ok: false, list: [] }, was = grade.lite, twin = new Map(), put = [];
    const copy = m => { if (!twin.has(m)) { const c = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; twin.set(m, c); } return twin.get(m); };
    scene.traverse(o => { if (o.material) { put.push([o, o.material]); o.material = Array.isArray(o.material) ? o.material.map(copy) : copy(o.material); } });
    grade.lite = !was; let done; try { done = renderer.compileAsync(scene, camera); } finally { grade.lite = was; for (const [o, m] of put) o.material = m; }
    mine.list = [...twin.values()]; Promise.race([done, new Promise(r => setTimeout(r, 15000))]).catch(() => {}).then(() => { mine.ok = true; });
  }
  function dropSpare() { if (!spare) return; const l = spare.list; spare = null; setTimeout(() => l.forEach(m => m.dispose()), 3000); }

  // 重い端末では 絵の こまかさを 下げる
  let frames = 0, time = 0, fps = 0, warm = false;
  function watch(raw) {
    if (raw > 0.5) { frames = time = 0; return; }
    frames++; time += raw;
    if (time < Q.checkSeconds) return;
    fps = frames / time; frames = time = 0;
    if (!warm) { warm = true; return; } // はじめの 1回は 準備の 重さが まざる
    if ((playing || !begun) && fps < (Q.steps[step].fine ? Q.fineFps : Q.lowFps) && step < Q.steps.length - 1) { const change = !Q.steps[step].fine !== !Q.steps[step + 1].fine; if (change) { if (!spare) makeReady(); if (!spare.ok || begun && (game.showing || game.dread > 0.05)) return; } step++; resize(); if (change) dropSpare(); } // 見せ場と 追いかけられて いる あいだは 描き方を 変えない
  }

  // 足音：歩いた きょりで 鳴らす
  let walked = CFG.step * 0.6, left = false;
  function footsteps(d) {
    if (d < 0.0015) { walked = CFG.step * 0.6; return; }
    if ((walked += d) < CFG.step) return;
    walked = 0; left = !left; sound('step', { wood: player.z < 0, left });
  }

  // 見ている物の 名前を 出す
  let shownKey = '';
  function showTarget() {
    const t = playing && !movie ? game.target() : null, p = movie ? movie.waiting() && { name: T.torch, verb: T.take } : playing && game.hiding && !game.busy() ? { name: '', verb: T.hideOut } : t && game.prompt(t), key = p ? p.name + p.verb : '';
    if (key === shownKey) return;
    shownKey = key; prompt.hidden = !p; prompt.classList.toggle('into', !!t && t.id === 'hide'); prompt.classList.toggle('only', !!p && !p.name); look.classList.toggle('ready', !!p);
    if (p) { $('what').textContent = p.name; $('verb').textContent = p.verb; $('lookVerb').textContent = p.verb; } else $('lookVerb').textContent = T.inspect;
  }

  // いまの 場面に あう 曲。duck＝ほかの 音を 聞かせたい ときの 小ささ
  function tune() {
    if (!begun) return ['daimei', { inn: 1.5 }]; if (ended) return ending.playing() ? ['', { out: 3 }] : ['asa', { inn: 4 }];
    if (movie) { const v = movie.v; return v.day > 0.5 ? v.dusk ? [v.leave > 0 ? '' : 'houkago', { inn: 1.2, out: 3.5, duck: 0.8 }] : ['asa', { inn: 2.5, duck: 0.62 }] : ['', { out: 2 }]; }
    const s = game.state, M = game.mysteries, k = M.kinjiro && M.kinjiro.v, w = M.wagon && M.wagon.v, show = game.showing || closeup.isOpen();
    if (floorNo === 1 && s.is('bye')) return ['asa', { inn: 3 }]; if (floorNo === 1 && s.is('met')) return ['atsumari', { inn: 3, duck: 0.75 }]; if (floorNo === 1 && s.is('out')) return ['', { out: 4 }];
    if (k && k.mode === 'chase' && !show) return [options.scare ? 'oware' : 'oware2', { inn: 0.5, out: 2.2 }]; if (w && w.mode === 'roll' && !show) return ['oware2', { inn: 0.8, out: 2.5 }];
    return ['yoru' + (floorNo > 4 ? 4 : floorNo), { inn: 5, out: 3, duck: closeup.isOpen() || game.showing ? 0.12 : game.dread > 0.05 || (M.patrol && M.patrol.v.mode) ? 0.3 : message.isOpen() ? 0.7 : 1 }];
  }
  const turned = l => { const k = CFG.lookSpeed[options.speed]; l.x *= k; l.y *= k; return l; };
  const held = new THREE.PerspectiveCamera(); // game.view の あいだ、ライトは むこうの 子が もつ
  let last = performance.now(), lidNow = 0; // lidNow＝いまの まぶた（つかまった あとの 場面）
  function frame(now) {
    const raw = Math.max(0, (now - last) / 1000), dt = Math.min(raw, CFG.player.maxStep); last = now;
    if (canvas.clientWidth !== wide || canvas.clientHeight !== high) resize(); // 合図（resize）が 来ない ことも ある
    if (soon) { const f = soon; soon = null; f(); }
    if ((tick += raw) > 1) { tick = 0; stayAwake(playing && !!movie && !movie.waiting()); if (playing && !movie && !next) { collect(); keep(); } }
    if (playing && movie) { const l = turned(input.takeLook()); movie.turn(l.x, l.y); movie.update(dt); audio.night(!movie.v.day); if (!movie.v.day) lights.place(cast.lamp(movie.v) || data.lamp); else lights.place(cast.lamp(movie.v)); }
    else if (playing) {
      const x = player.x, z = player.z, yaw0 = player.yaw, calm = !message.isOpen() && !closeup.isOpen() && !game.busy() && !game.hiding, read = acts !== seenActs && calm; if (calm) seenActs = acts;
      message.update(dt); game.update(dt); closeup.update(dt); audio.place(player.z < 0, options.scare); audio.update(dt, !game.busy() && !(game.dread > 0.05)); audio.dread(game.busy() || !options.scare || floorNo > 3 ? 0 : game.dread || 0); /* 4階の ワゴンは わらえる 相手なので、うなりは つけない */
      if (next) { const c = game.carryTo(floorNo, next); storeSave(next, c); kept = true; loadFloor(next, c); next = null; game.start(); }
      if (whisperLeft > 0 && !message.isOpen() && (whisperLeft -= dt) <= 0) whisper.hidden = true;
      if (game.showing && !message.isOpen() && !closeup.isOpen()) player.update(dt, { x: 0, y: 0 }, turned(input.takeLook())); // 見せ場：見回せる だけ
      else if (game.busy()) player.vx = player.vz = 0;
      else if (game.hiding) { player.vx = player.vz = 0; game.peek(turned(input.takeLook())); }
      else { player.update(dt, input.move(), turned(input.takeLook())); footsteps(Math.hypot(player.x - x, player.z - z)); }
      { const t = calm && game.target(); renshu.update(dt, { calm: calm && whisper.hidden, turned: Math.abs(player.yaw - yaw0), moved: Math.hypot(player.x - x, player.z - z), acted: read, near: t && t.id, items: game.state.items.length, floor: floorNo, hide: options.scare }); }
    }
    audio.tune(...tune());
    if (ended) { ending.update(dt); audio.update(dt); return; }
    showTarget();
    floor.update(dt, camera.position); props.update(dt); peek(movie ? null : game.hiding);
    veil.style.opacity = game.veil; veil.classList.toggle('morning', !!game.white);
    if (begun) { camera.position.set(player.x, player.y + CFG.player.eye, player.z); camera.rotation.set(player.pitch, player.yaw, 0); }
    const eyes = !movie && game.view; document.body.classList.toggle('mesen', !!eyes); if (eyes) { camera.position.set(...eyes.at); camera.lookAt(...eyes.look); }
    if (movie) { const v = movie.v, l = movie.look; camera.position.set(v.px, v.py, v.pz); camera.rotation.set(v.pitch + l.y, v.yaw + l.x, 0); if (playing) { cast.update(dt, v); if (frontDoor()) frontDoor().t = v.door; } veil.style.opacity = v.fade; veil.classList.toggle('morning', v.white > 0.5); lids.style.setProperty('--lid', v.lid); }
    else if (game.lid !== lidNow) lids.style.setProperty('--lid', lidNow = game.lid);
    const fov = baseFov * (movie ? movie.v.zoom : game.zoom); if (Math.abs(fov - camera.fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
    stage.update(dt, camera, floorNo, !begun);
    camera.updateMatrixWorld();
    if (game.torchOff && !handed) { handed = true; lights.set({ bright: options.bright, hand: false }); } // ライトを 返した
    if (eyes) { held.position.set(...eyes.lamp); held.lookAt(...eyes.aim); held.updateMatrixWorld(); lights.update(held, 1, 0, 0); } else lights.update(camera, dt, movie ? movie.v.day || movie.v.moon : game.dawn, movie ? 0 : Math.max(game.dim, game.hiding ? 0.72 : 0), movie ? 0 : game.low || 0, game.faint || 0); // かくれて いる あいだは ライトを 手で おおう
    if (game.mirror && game.mirror.g && closeup.isOpen()) { props.reflect(renderer, scene, lights, game.mirror, dt); lights.update(camera, 0, game.dawn, game.dim); }
    const day = movie ? movie.v.day || 0 : game.dawn || 0; sunlight(day, movie ? movie.v.dusk || 0 : 0);
    if (Q.steps[step].finish) drawn = finish2D.render(scene, camera, dt, Math.min(1, day)); else { renderer.render(scene, camera); drawn = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }
    watch(raw);
  }

  // 題の 画面の 音楽：はじめて どこかを さわった ときから（ブラウザの きまり）
  for (const e of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(e, () => { if (!begun && !document.hidden) audio.resume(); }, { capture: true });
  setTimeout(loadOto, 300); loadMen(touch ? 512 : 1024, renderer);
  title.show(false); apply(); $('lookVerb').textContent = T.inspect; go.disabled = false; setTimeout(prepare, 400); startOffline(() => !begun && $('sheet').hidden);
  renderer.setAnimationLoop(frame);

  // 検査用（#debug のときだけ）
  if (location.hash.includes('debug')) window.__yoru = {
    get movie() { return movie; }, epilogue(o) { begun = true; apply(); for (let i = 0; i < 9; i++) { message.update(9); message.advance(); } loadFloor(3); setPlaying(true); play(epilogue(o), true, () => {}); },
    get tune() { return [audio.tuneName, tune()]; }, renshu, get player() { return player; }, get game() { return game; }, get data() { return data; }, get floor() { return floorNo; }, message, closeup, load(n, carry = n === 3 ? undefined : { items: ['note'], flags: ['chime', 'piano', 'jintai', 'kaidan'] }) { loadFloor(n, carry); begun = true; apply(); game.start(); }, setPlaying, isPlaying: () => playing,
    quality(n) { step = n; resize(); }, makeReady() { makeReady(); return spare; }, scene, renderer, air,
    // 1まい 描くのに かかる ミリ秒（GPU が 終わるまで 待つ）
    one() { if (Q.steps[step].finish) finish2D.render(scene, camera, 0, 0); else renderer.render(scene, camera); },
    bench(n = 30) { const gl = renderer.getContext(), p = new Uint8Array(4), one = () => { if (Q.steps[step].finish) finish2D.render(scene, camera, 0, 0); else renderer.render(scene, camera); }; one(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); const t = performance.now(); for (let i = 0; i < n; i++) one(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); return +((performance.now() - t) / n).toFixed(2); }, stats: () => ({ ...drawn, step, fps: Math.round(fps), ratio: renderer.getPixelRatio(), fov: Math.round(camera.fov) })
  };
}
go.disabled = true; go.textContent = T.loading;
boot();
