// ないはずの 4階の おばけ「よつば」。だれにも 気づかれず、ななふしぎに 入れて もらえなかった 8つめ。
// 下には ない もの 3つ → 1字ずつ（ば・つ・よ）→ 4階は なんでも さかさま → 名前を よぶ → とびらが あく → うしろに いる。
// wagon＝きゅう食の ワゴン。見ると もどされる（見なければ とおりすぎる）。びっくり なしでは 来ない。
import { T } from '../text/ja.js';
import { CFG } from '../config.js';
import { isFree } from '../core/collision.js';
import { facing, pan } from './frights.js';
import { giveLeaf } from './onegai.js';
import { createTsukamaru, KYUSHOKU } from './tsukamaru.js';

export const FUDA = ['ba', 'tsu', 'yo'], KANA = { ba: 'ば', tsu: 'つ', yo: 'よ' }, NAME = ['yo', 'tsu', 'ba'];

export function createYotsuba(g, data) {
  const s = g.state, p = g.player, got = id => s.is('fu_' + id);
  // slots＝名ふだに おいた 字、show＝すがたが 見える、soft＝1 名前を よばれた 顔（マスクを 下ろす）
  const v = { slots: [], wrong: 0, called: s.is('called'), show: false, x: 0, z: 0, yaw: 0, soft: 0, calm: false, talk: false }; let door = '', phase = '', t = 0, noise = 0;
  const all = () => FUDA.every(got);
  function meet() {
    phase = 'talk'; v.talk = true;
    g.say(T.yotsubaAsk, () => { v.calm = true; g.sound('snap'); g.after(1.5, () => { g.sound('hop'); g.say([...T.yotsubaMeet, ...(s.is('cart') ? T.yotsubaCart : [])], () => { s.set('eighth'); g.sound('page'); g.after(0.9, () => { g.sound('solve'); g.say([...T.yotsubaWrite.slice(0, 2), ...T.leaf.gift, ...giveLeaf(g, 4), ...T.yotsubaWrite.slice(2)], () => { g.after(0.4, () => g.leaveTo3()); }); }); }); }); });
  }
  return {
    v, got, all, held: () => FUDA.filter(id => got(id) && !v.slots.includes(id)),
    find(t) {
      const id = t.fu; if (got(id)) return g.say(T.fudaGone[id]);
      s.set('fu_' + id); s.give('fuda_' + id); g.sound('pickup'); g.say([...T.fudaFind[id], ...(all() ? [T.fudaAll] : [])], () => { if (all() && g.options.scare) { g.sound('hush', { sec: 4 }); g.after(1.4, () => g.sound('wagon', { pan: 0.4, vol: 0.5 })); } });
    },
    // とびらの 名ふだ
    knock(id) { door = id; if (v.called) return g.toggleDoor(id); s.set('sawDoor8'); if (!FUDA.some(got)) { g.sound('locked'); return g.say(T.door8); } v.slots.length = 0; g.closeup.open('nameplate', this); },
    put(id) { if (v.called || !got(id) || v.slots.includes(id) || v.slots.length > 2) return; v.slots.push(id); g.sound('snap'); },
    clear(i) { if (!v.called) v.slots.splice(i, 1); },
    call() {
      if (v.called || v.slots.length < 3) return false;
      if (v.slots.join() !== NAME.join()) { v.wrong++; v.slots.length = 0; g.sound('wrong'); return false; }
      v.called = true; s.set('called'); g.sound('unlock'); g.after(1.4, () => { g.closeup.close(); for (const id of FUDA) s.use('fuda_' + id); g.say(T.door8Open, () => g.toggleDoor(door)); }); return true;
    },
    // 1つだけの つくえ
    desk() {
      if (phase) return; phase = 'soon'; g.say(T.lonely, () => {
        if (!g.options.scare) { Object.assign(v, { show: true, x: data.lone.x + 0.3, z: -6.1, yaw: 0 }); phase = 'soft'; t = 0; g.sound('hop'); return; }
        g.sound('hush', { sec: 4 }); g.after(0.9, () => {
          for (const far of [1.45, 1.7, 1.2, 2]) for (const a of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) { const x = p.x + Math.sin(p.yaw + a) * far, z = p.z + Math.cos(p.yaw + a) * far; if (z < -0.6 && z > -6.5 && x > 4.5 && x < 11.5 && isFree(x, z, 0.26, data.colliders)) { Object.assign(v, { show: true, x, z, yaw: Math.atan2(p.x - x, p.z - z) }); phase = 'behind'; t = 0; noise = 0; g.say(T.lonelyBehind); return; } }
          Object.assign(v, { show: true, x: data.lone.x + 0.3, z: -6.1, yaw: 0 }); phase = 'soft'; t = 0;
        });
      });
    },
    update(dt) {
      if (v.calm) v.soft = Math.min(1, v.soft + dt / 1.1); if (v.show) { const w = Math.atan2(p.x - v.x, p.z - v.z) - v.yaw; v.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 3); }
      if (g.busy()) return; t += dt;
      if (phase === 'behind') { const { far, dot } = facing(p, v.x, v.z); if ((noise -= dt) < 0) { noise = 2.4; g.sound('wagon', { pan: pan(p, v.x, v.z), vol: 0.45 }); } if (dot > 0.84 || far > 3.2) { phase = 'seen'; t = 0; if (dot > 0.84) g.sound('jolt', { kind: 'spring' }); g.after(1.3, meet); } }
      else if (phase === 'soft' && (t > 5 || (t > 0.8 && facing(p, v.x, v.z).dot > 0.86))) { phase = 'seen'; g.after(0.5, meet); }
      // 話している あいだは、顔を そちらへ 向ける
      if (v.talk && phase === 'talk') { const w = Math.atan2(-(v.x - p.x), -(v.z - p.z)) - p.yaw; p.yaw += Math.atan2(Math.sin(w), Math.cos(w)) * Math.min(1, dt * 4); p.pitch += (-0.08 - p.pitch) * Math.min(1, dt * 4); }
    }
  };
}

// きゅう食の ワゴン。mode：'' いない・warn 音だけ・roll とおる
export function createWagon(g, data, ready) {
  const s = g.state, p = g.player, K = { ...CFG.wagon, ...(s.is('hard') ? CFG.wagonHard : {}) }, v = { mode: '', x: 0, z: 1.5, dir: 1, times: 0, seen: 0 }; let left = K.first, t = 0, step = 0;
  const end = () => { v.mode = ''; v.seen = 0; left = K.again; };
  // つかまえた あと：山もりの きゅう食
  const scene = createTsukamaru(g, 'cart', KYUSHOKU, { from: () => ({ x: v.x, z: v.z, up: -0.06 }), seat: { x: 12.25, z: 1.5, yaw: Math.PI / 2, pitch: -0.13 }, begin() { Object.assign(v, { mode: 'show', x: 10.3, z: 1.5, dir: 1, seen: 1 }); g.zoom = 0.8; }, end });
  return { v, scene, update(dt) {
    scene.update(dt); if (g.busy()) return; if (!g.options.scare) { v.mode = ''; return; }
    const hall = p.z > 0.1;
    if (!v.mode) {
      if (!hall || p.x < 1.5 || p.x > 24.5 || !ready() || v.times >= K.times || (left -= dt) > 0) return;
      v.mode = 'warn'; v.times++; t = 0; step = 0; v.seen = 0; const back = Math.sin(p.yaw) > 0 ? 1 : -1, room = back > 0 ? 25 - p.x : p.x - 1; v.dir = room > 6 ? -back : back; s.set('cart'); // せなかがわから 来る
      g.whisper(s.is('cartTold') ? T.cartAgain : g.options.knows && g.options.knows('yotsuba') ? T.cartKnown : T.cartFirst); s.set('cartTold'); return;
    }
    t += dt; const sound = far => { if ((step -= dt) <= 0) { step = 0.95; g.sound('wagon', { pan: pan(p, v.mode === 'warn' ? p.x - v.dir * 9 : v.x, v.z), vol: Math.max(0.25, 1 - far / 13) }); } };
    if (v.mode === 'warn') { sound(9 - t); if (t > K.warn) { v.mode = 'roll'; v.x = Math.max(0.9, Math.min(25.1, p.x - v.dir * K.from)); v.z = p.z > 1.5 ? 0.95 : 2.1; } return; }
    const { far, dot } = facing(p, v.x, v.z); v.x += v.dir * K.speed * dt; sound(far);
    if (hall && !g.hiding && far < 11 && dot > K.dot) { if ((v.seen += dt) > K.slip) { end(); scene.go(data.start); return; } } else v.seen = Math.max(0, v.seen - dt * 0.6);
    if (v.x < 0.9 || v.x > 25.1 || (v.x - p.x) * v.dir > 8) { end(); g.whisper(T.cartGone); }
  } };
}
