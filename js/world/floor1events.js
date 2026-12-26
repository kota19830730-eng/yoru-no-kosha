// 1階で 起きること。
import { T } from '../text/ja.js';
import { createKeybox } from '../mysteries/keybox.js';
import { createKinjiro } from '../mysteries/kinjiro.js';
import { createKimi } from '../mysteries/kimi.js';
import { createCurtain, createEcho, createPhone } from '../mysteries/frights.js';
import { noteOf } from '../core/note.js';

export function floor1Events(g, data) {
  const s = g.state, hard = s.is('hard'), phone = createPhone(g), keybox = createKeybox(g), note = () => noteOf(s, 6);
  g.met = () => { g.sound('stomp', { vol: 0.8 }); g.say(g.options.scare ? T.kinjiroMeet : T.kinjiroMeetSoft); };
  // つかまった：暗く なって、ほけん室で 目が さめる。持ち物は なくならない
  g.caught = () => {
    g.sound('caught');
    g.veilOver(() => { Object.assign(g.player, { ...data.safe, pitch: 0, vx: 0, vz: 0 }); kinjiro.reset(); g.after(0.5, () => { g.say(s.is('caughtOnce') ? T.caughtAgain : T.caughtFirst); s.set('caughtOnce'); }); });
  };
  const kinjiro = createKinjiro(g, data);
  const kimi = createKimi(g, data, { kinjiro, note });
  const curtain = createCurtain(g, data), echo = createEcho(g, 'echo1', () => !s.is('out') && kinjiro.v.mode !== 'chase');
  const special = {
    clock: t => g.say(s.is('friends') && t.b[0] > 25 ? T.clockMoves : T.look.clock),
    shoes: () => { if (s.is('shoes')) g.say(T.shoesOn); else if (s.is('out')) kimi.wear(); else g.say(T.look.shoes); },
    umbrella: () => { s.set('sawUmbrella'); g.say((hard ? T.lookHard : T.look).umbrella); }, phone: () => { phone.stop(); g.say(T.look.phone); },
    record: () => { s.set('sawRecord'); g.closeup.open('record', {}); },
    pole: () => { s.set('sawPole'); g.closeup.open('pole', {}); },
    keybox: () => { if (keybox.v.open) g.say(T.boxEmpty); else { s.set('sawBox'); g.closeup.open('keybox', keybox); } },
    pedestal() {
      if (s.is('kinjiro')) return g.say(T.kinjiroRests);
      if (!s.has('page')) return g.say(T.pedestalLook);
      g.sound('page');
      g.say(T.pedestalPut, () => g.veilOver(() => { s.use('page'); kinjiro.still(); s.set('kinjiro'); g.sound('solve');
        Object.assign(g.player, { x: 26, z: -0.9, yaw: 0, pitch: 0.12, vx: 0, vz: 0 }); // 明るく なったら、台の 上で 読んでいる
        g.after(1, () => g.say(T.kinjiroDone, () => { g.sound('peel'); g.after(1.4, () => g.say(T.peelLast1)); }));
      }));
    }
  };
  return {
    mysteries: { keybox, kinjiro, kimi, curtain }, height: () => 0,
    start() { if (!s.has('note')) s.give('note'); g.after(1, () => g.say(T.floor1Intro, () => g.closeup.open('note', note()))); },
    inspect(t) {
      if (t.door === 'X') {
        if (s.is('out')) return kimi.exit();
        if (!s.is('kinjiro')) { g.sound('locked'); g.say(T.sealExit); return; }
        s.set('out'); s.use('keyX'); g.sound('unlock');
        g.after(1.4, () => g.say(T.exitVoice));
        return;
      }
      if (t.door) g.toggleDoor(t.door); else if (special[t.id]) special[t.id](); else g.say(T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', note()); else g.say(T.items[id].look); },
    solved(id) {
      if (id !== 'box') return;
      g.closeup.close(); s.give('keyX'); s.give('page'); g.sound('pickup'); kinjiro.wake();
      g.say(g.options.scare ? T.gotBox : T.gotBoxSoft);
    },
    goal() {
      if (s.is('out')) return kimi.goal();
      if (s.is('kinjiro')) return 'exit1';
      if (s.has('page')) return 'page';
      if (!s.is('sawBox')) return 'staff';
      if (!s.is('sawRecord')) return 'record';
      if (!hard || !s.is('sawPole')) return 'pole';
      return s.is('sawUmbrella') ? 'code' : 'umbrella';
    },
    update(dt) { curtain.update(dt); phone.update(dt); echo.update(dt); kinjiro.update(dt); kimi.update(dt); }
  };
}
