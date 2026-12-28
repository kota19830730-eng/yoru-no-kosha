// ゲームの 進行：とびら・拾う・メッセージ・あとで起きること。画面や音は 外から もらう（node だけで 検査できる）。
import { CFG } from '../config.js';
import { isFree } from './collision.js';
import { direction, pick } from './interact.js';
import { createState } from './state.js';
import { T } from '../text/ja.js';

const AWAY = [999, 999, 999, 999], AXIS = { x: 0, y: 1, z: 2 };

// options.scare＝びっくり演出（とちゅうで かえてよい）。closeup＝手もとの 大きな絵（ピアノ・もけい・ノート）
export function createGame({ data, player, message, closeup, sound, onItems, onWhisper = () => {}, events, options = { scare: true }, carry, onLeave = () => {}, onEnd = () => {} }) {
  const later = [], doors = {}, walls = data.boxes.filter(o => o.m === 'wall').map(o => o.b);
  { const at = carry && data.arrive && data.arrive[carry.from]; if (at) { Object.assign(player, at); data.respawn = at; } } // ほかの 階から もどってきた とき
  // mid＝階の とちゅうからの つづき。とった 物は 消し、出てきた 物は 出しておく
  const mid = carry && carry.mid, below = carry && carry.below, home = !!carry && carry.from === 4 && (carry.flags || []).includes('up4'), // home＝4階から おりてきた ところ
     gone = new Set(mid ? mid.gone : []), shown = new Set(mid ? mid.shown : []);
  for (const t of data.things) { if (gone.has(t.id)) t.gone = true; if (shown.has(t.id)) t.hidden = false; }
  let idle = 0, level = 0, goal = '', veil = carry && !carry.fresh ? { t: 1, run: null } : null; // 階を うつった ときは くらい ところから
  // もちものの ならび。もけいの パーツは 1まいの 荷札に まとめる
  const bag = () => { const out = []; for (const id of state.items) { const k = id.startsWith('part_') ? 'parts' : id.startsWith('sheet') ? 'sheet' : id.startsWith('book_') ? 'books' : id.startsWith('kami') ? 'kami' : id.startsWith('fuda') ? 'fuda' : id.startsWith('leaf') ? 'leaf' : id, o = out.find(q => q.id === k); if (o) o.count++; else out.push({ id: k, count: 1 }); } return out; };
  const state = createState(() => { idle = 0; onItems(bag()); }, carry); if (options.clear) state.set('again');
  const hard = state.is('hard'), hintsOf = name => hard && T.hintsHard[name] || T.hints[name];
  // むずかしい：ノートの「ヒント」。おすたびに 1だんずつ くわしく なる
  state.askHint = () => { closeup.close(); const now = story.goal(); if (now !== goal) { goal = now; level = 0; } const h = hintsOf(goal); idle = 0; if (h) { onWhisper(h[Math.min(level, h.length - 1)]); level++; } };
  for (const d of data.doors) { doors[d.id] = d; d.open = d.moving = false; d.t = 0; d.block = [...d.closed]; data.colliders.push(d.block); }
  for (const t of data.things) if (t.door) { t.home = t.b; }
  const block = (d, on) => { const b = on ? d.closed : AWAY; for (let i = 0; i < 4; i++) d.block[i] = b[i]; };
  const busy = () => message.isOpen() || closeup.isOpen() || !!veil || game.showing;

  const hideK = CFG.hide;
  const game = {
    state, doors, player, closeup, options, bag, busy, mid: !!mid, random: options.random || Math.random, veil: veil ? 1 : 0,
    leave: floor => onLeave(floor), from: carry && carry.from,
    // はじめから 開いた ままに する（もどってきた 階）
    openNow(id) { const d = doors[id]; d.open = true; d.moving = false; d.t = 1; block(d, false); },
    // 音も なく しまっている（目を はなした あいだに）
    shutNow(id) { const d = doors[id]; d.open = d.moving = false; d.t = 0; block(d, true); for (const t of data.things) if (t.door === id) t.b = t.home; },
    // さいごの 画面へ（朝なので 白く なる）
    finish() { game.white = true; game.veilOver(onEnd); },
    say(pages, then) { message.open(pages, then); },
    whisper: text => onWhisper(text), dim: 0,
    after(sec, run) { later.push({ sec, run }); },
    sound: (name, opt) => sound(name, opt),
    // 画面を しずかに くらくして、くらい あいだに run
    veilOver(run) { if (!veil) veil = { t: 0, run }; },
    // とけた 瞬間の 見せ場：暗く なって、よく 見える 所 at に 立つ。おわる までは 歩けない（見回せる）。おわったら showEnd
    view: null, // view＝ほかの だれかの 目で 見る（kimi.js の おばけの 目線）{ at, look, lamp, aim }
    showing: false, skipShow: null, lid: 0, zoom: 1, // skipShow＝とばせる 場面、lid＝まぶた（1で とじる）、zoom＝目を よせる
    // つかまえる 瞬間：歩けなく なり、相手の ほうを むく。手が とどいたら run（つぎは かならず miseba）。k＝0〜1
    grabbing: null,
    grab(who, at, run) { const t = Math.atan2(player.x - at.x, player.z - at.z) - player.yaw; game.showing = true; game.skipShow = null; game.grabbing = { who, k: 0, yaw: player.yaw, turn: Math.atan2(Math.sin(t), Math.cos(t)), pitch: player.pitch, up: at.up || 0, run }; },
    miseba(at, run) { game.veilOver(() => { game.grabbing = null; closeup.close(); Object.assign(player, { pitch: 0, ...at, vx: 0, vz: 0 }); game.showing = true; run(); }); },
    showEnd() { game.showing = false; game.skipShow = null; },
    // ロッカーに かくれる・出る。hiding＝{ x, t 入ってからの 秒, yaw・pitch 中での 首の うごき }
    hiding: null,
    hide(x) { game.hiding = { x, t: 0, yaw: 0, pitch: 0 }; Object.assign(player, { x, z: hideK.z, yaw: Math.PI, pitch: 0, vx: 0, vz: 0 }); state.set('hid'); sound('hide'); },
    comeOut() { const h = game.hiding; if (!h || h.t < hideK.min) return false; game.hiding = null; Object.assign(player, { x: h.x, z: hideK.out, yaw: Math.PI, pitch: 0, vx: 0, vz: 0 }); sound('hide'); return true; },
    peek(look) { const h = game.hiding; h.yaw = Math.max(-hideK.yaw, Math.min(hideK.yaw, h.yaw - look.x)); h.pitch = Math.max(-hideK.pitch, Math.min(hideK.pitch, h.pitch - look.y)); player.yaw = Math.PI + h.yaw; player.pitch = h.pitch; },
    // 開ける・しめる。動けたら true
    toggleDoor(id) {
      const d = doors[id];
      if (d.moving) return false;
      if (d.open && !isFree(player.x, player.z, CFG.player.radius + 0.03, [d.closed])) return false; // はさまない
      d.open = !d.open; d.moving = true; if (!d.open) block(d, true);
      sound(d.sound || 'door'); return true;
    },
    take(thing) { thing.gone = true; gone.add(thing.id); state.give(thing.id); sound('pickup'); },
    show(id) { shown.add(id); for (const t of data.things) if (t.id === id) t.hidden = false; },
    remove(id) { gone.add(id); for (const t of data.things) if (t.id === id) t.gone = true; },
    // とちゅうの きろく。なにかが 起きている さいちゅう（ことば・まく・あとで 起きる こと）は null
    snapshot() { if (busy() || later.length || !story.canSave()) return null; const c = state.carry(); c.items.push(...(story.pocket ? story.pocket() : [])); return { ...c, from: game.from, mid: { gone: [...gone], shown: [...shown] }, ...(below ? { below } : {}) }; },
    // 階を うつる とき もっていく 物。4階へ 行く あいだは、3階の ようすを below に あずけて、もどったら つづきから
    carryTo(from, to) {
      const c = { ...state.carry(), from }; const rush = state.is('rush'); if (to === 4 && !rush) { c.items.push(...(story.pocket ? story.pocket() : [])); c.below = { gone: [...gone], shown: [...shown] }; }
      if (from === 4 && !rush) { c.mid = below || { gone: [], shown: [] }; c.flags.push('up4'); } return c;
    },
    // いま 見ている物
    target(dir) { return busy() || game.hiding ? null : pick([player.x, player.y + CFG.player.eye, player.z], dir || direction(player.yaw, player.pitch), data.things, walls, CFG.reach); },
    prompt(t) {
      if (t.id === 'hide') return { name: T.names.hide, verb: T.hideIn }; const d = t.door && doors[t.door];
      return { name: T.names[t.id], verb: d && !d.once ? (d.open ? T.close : T.open) : t.item ? T.take : T.inspect };
    },
    // E キー・ボタン・タップ。dir があれば その向きを しらべる
    act(dir) {
      if (message.isOpen()) { message.advance(); return true; }
      if (game.showing && game.skipShow) { game.skipShow(); return true; }
      if (game.hiding) return !dir && game.comeOut(); // 画面を さわった だけでは 出ない
      const t = game.target(dir);
      if (!t) return false; if (t.id === 'hide') { if (!(story.mysteries.ban && story.mysteries.ban.open(t.at))) game.hide(t.at); return true; }
      story.inspect(t); return true;
    },
    showItem(i) { const o = bag()[i]; if (o && !busy()) story.showItem(o.id); },
    update(dt) {
      if (message.isOpen()) return; // 読んでいる あいだは 時間を 止める
      if (veil) {
        veil.t += dt / CFG.veil; if (veil.t >= 1 && veil.run) { const f = veil.run; veil.run = null; f(); }
        game.veil = Math.max(0, 1 - Math.abs(veil.t - 1) * 1.15); if (veil.t >= 2) { veil = null; game.veil = 0; }
      }
      if (game.grabbing) {
        const q = game.grabbing, e = Math.min(1, q.k * 1.7), u = e * e * (3 - 2 * e); q.k = Math.min(1, q.k + dt / CFG.grab); player.yaw = q.yaw + q.turn * u; player.pitch = q.pitch + (q.up - q.pitch) * u; if (q.k === 1 && q.run) { const f = q.run; q.run = null; f(); }
      }
      for (const d of data.doors) {
        if (!d.moving) continue;
        d.t = Math.max(0, Math.min(1, d.t + (d.open ? dt : -dt) / (d.seconds || CFG.door.seconds)));
        if (d.open && d.t > (d.once ? 0.85 : 0.55)) block(d, false);
        if (d.t === (d.open ? 1 : 0)) d.moving = false;
        // しらべる箱も とびらと いっしょに うごく（壁の 中まで のびていた 分は、開いたら ちぢめる）
        const a = AXIS[d.axis], n = d.axis === 'x' ? 2 : 0;
        for (const t of data.things) if (t.door === d.id) { t.b = [...t.home]; t.b[a] += t.slide * d.t; t.b[a + 3] += t.slide * d.t; if (d.t && !d.once) t.b[n] = 0.08; }
      }
      if (game.hiding) game.hiding.t += dt;
      for (const l of later) l.sec -= dt;
      const i = later.findIndex(l => l.sec <= 0);
      if (i >= 0) later.splice(i, 1)[0].run();
      story.update(dt); player.y = data.heightAt(player.x);
      // しばらく 進まないと ひとりごとの ヒント。だんだん くわしくなる
      if (busy()) return;
      const now = story.goal(); if (now !== goal) { goal = now; idle = level = 0; }
      if (hard && state.has('note')) { if (goal && idle >= 0 && (idle += dt) > CFG.hintHard) { idle = -1; onWhisper(T.askNote); } return; }
      if (goal && (idle += dt) > CFG.hint[Math.min(level, 2)]) { const h = hintsOf(goal); onWhisper(h[Math.min(level, h.length - 1)]); idle = 0; level++; }
    }
  };
  const story = events(game, data);
  Object.assign(game, { start: () => mid && !home ? onWhisper(T.midStart) : story.start(), mysteries: story.mysteries, solved: story.solved, arrived: story.arrived, looped: story.looped, goal: story.goal });
  data.heightAt = story.height; player.y = 0;
  return game;
}
