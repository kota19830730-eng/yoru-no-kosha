// 1階で 起きること。
import { T } from '../text/ja.js';
import { createKeybox } from '../mysteries/keybox.js';
import { createKinjiro } from '../mysteries/kinjiro.js';
import { createYomu } from '../mysteries/yomu.js';
import { createKimi } from '../mysteries/kimi.js';
import { createCurtain, createEcho, createPhone } from '../mysteries/frights.js';
import { createNerves, danger } from '../mysteries/nerves.js';
import { createOdoroki } from '../mysteries/odoroki.js';
import { createBan } from '../mysteries/tobidasu.js';
import { createLost } from '../mysteries/lost.js';
import { createUtsuroi } from '../mysteries/utsuroi.js';
import { createKasane, PAPERS } from '../mysteries/kasane.js';
import { createOnegai } from '../mysteries/onegai.js';
import { noteOf } from '../core/note.js';
import { createKaesu, createFuta, createPeel } from '../mysteries/miseba.js';

export function floor1Events(g, data) {
  const s = g.state, hard = s.is('hard'), phone = createPhone(g), keybox = createKeybox(g), note = () => noteOf(s, 6);
  // むずかしい：上の 階で もらった すける 紙。かぎ箱の 2つ目の ふたの 番ごうに なる
  const lost = createLost(g, 1), kasane = createKasane(g), sheets = () => g.closeup.open('kasane', kasane);
  Object.assign(keybox, { sheets: () => keybox.inner() && !keybox.v.open && kasane.count() > 0, openSheets: () => { g.closeup.close(); sheets(); } });
  g.met = () => { g.sound('stomp', { vol: 0.8 }); g.say(s.is('again') ? (g.options.scare ? T.kinjiroKnown : T.kinjiroKnownSoft) : g.options.scare ? T.kinjiroMeet : T.kinjiroMeetSoft); };
  // つかまった：いっしょに 本を 読まされ、ねむって、ほけん室で 目が さめる（yomu.js）。持ち物は なくならない
  g.caught = () => {
    g.sound('jolt', { vol: 0.8, kind: 'slab' }); g.sound('caught'); yomu.run();
  };
  const kinjiro = createKinjiro(g, data), yomu = createYomu(g, data, kinjiro), kaesu = createKaesu(g, data, kinjiro), futa = createFuta(g, data), peel = createPeel(g, data, ['kinjiro']); keybox.reveal = futa.run;
  const kimi = createKimi(g, data, { kinjiro, note });
  const nerves = createNerves(g, () => danger.kinjiro(g, kinjiro.v), () => !s.is('out') && kinjiro.v.mode !== 'chase' && !odoroki.v.kind && !ban.v.mode), far = () => !s.is('out') && s.is('metKinjiro') && ['walk', 'still'].includes(kinjiro.v.mode) && Math.abs(kinjiro.v.x - g.player.x) > 6 && nerves.v.k < 0.06, odoroki = createOdoroki(g, 1, data, () => far() && !ban.v.mode);
  const ban = createBan(g, data, () => !s.is('out') && s.is('metKinjiro') && !g.dim && !odoroki.v.kind && ['walk', 'still'].includes(kinjiro.v.mode) && Math.abs(kinjiro.v.x - g.player.x) > 5.5); // きんじろうが 近い ときは 出さない
  const curtain = createCurtain(g, data), echo = createEcho(g, 'echo1', () => !s.is('out') && !ban.v.mode && kinjiro.v.mode !== 'chase');
  const utsuroi = createUtsuroi(g, 1, data, () => !s.is('out') && kinjiro.v.mode !== 'chase' && !odoroki.v.kind && !ban.v.mode);
  const onegai = createOnegai(g, 1, { leaf: data.leaf });
  const special = {
    yotsu: t => onegai.take(t),
    // むずかしい：上の 階へ もどる
    upstairs: () => {
      const go = () => { g.sound('door'); g.veilOver(() => g.leave(2)); };
      if (s.is('back')) return go(); if (!s.has('keyU')) return g.say(T.look.upstairs);
      s.use('keyU'); s.set('back'); g.sound('unlock'); g.say([...T.upOpen, ...(s.has('hankachi') && s.has('makura') ? [] : [T.upForgot])], go);
    },
    curtain: () => { if (hard && s.is('box1')) { curtain.open(); g.sound('swish'); g.say(T.curtainPull); } else g.say(T.look.curtain); },
    hankachi: t => { if (!hard) return g.say(T.look.hankachi); g.take(t); g.say([...T.look.hankachi, T.keepIt]); },
    makura: t => { g.take(t); g.say([...T.items.makura.look, T.keepIt]); },
    clock: t => g.say(s.is('friends') && (!s.is('eighth') || s.is('saved8')) && t.b[0] > 25 ? T.clockMoves : T.look.clock),
    shoes: () => { if (s.is('shoes')) g.say(T.shoesOn); else if (s.is('out')) kimi.wear(); else g.say(T.look.shoes); },
    umbrella: () => { s.set('sawUmbrella'); g.say((hard ? T.lookHard : T.look).umbrella); }, phone: () => { phone.stop(); phone.v.talk = true; g.sound('hazure', { soft: true }); g.say(T.look.phone, () => { phone.v.talk = false; g.sound('okeru'); }); },
    record: () => { s.set('sawRecord'); g.closeup.open('record', keybox); },
    pole: () => { s.set('sawPole'); g.closeup.open('pole', keybox); },
    keybox: () => { if (keybox.v.open) g.say(T.boxEmpty); else { s.set('sawBox'); g.closeup.open('keybox', keybox); } },
    pedestal() {
      if (s.is('kinjiro')) { if (s.is('named') || !onegai.talk('ishi')) g.say(T.kinjiroRests); return; }
      if (!s.has('page')) return g.say(T.pedestalLook);
      g.sound('page');
      g.say(T.pedestalPut, () => kaesu.run(() => { s.use('page'); s.set('kinjiro'); g.sound('solve'); g.say(T.kinjiroDone, () => peel.run('kinjiro', () => g.say(T.peelLast1, () => onegai.later('ishi')))); }));
    }
  };
  if (g.mid && s.has('page') && !s.is('kinjiro')) { Object.assign(g.player, data.safe); kinjiro.reset(); } // 追われている とちゅう：ほけん室から
  return {
    mysteries: { phone, onegai, yomu, kaesu, futa, peel, keybox, kinjiro, kimi, curtain, odoroki, ban, utsuroi, lost, kasane }, height: () => 0,
    canSave: () => !s.is('out'), // げんかんが あいたら さいごまで ひとつづき
    start() { if (!s.has('note')) s.give('note'); if (s.is('saved8')) { g.after(1, () => kimi.together()); return; } if (s.is('back')) { g.after(1, () => g.say(lost.all() ? T.floor1BackAll : T.floor1Back)); return; } g.after(1, () => g.say(T.floor1Intro, () => g.closeup.open('note', note()))); },
    inspect(t) {
      if (t.door === 'X') {
        if (s.is('out')) return kimi.exit();
        if (!s.is('kinjiro')) { g.sound('locked'); g.say(T.sealExit); return; }
        s.set('out'); s.use('keyX'); g.sound('unlock');
        g.after(1.4, () => g.say(T.exitVoice));
        return;
      }
      if (t.door) g.toggleDoor(t.door); else if (special[t.id]) special[t.id](t); else g.say(T.lookMoved[utsuroi.moved(t)] || T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', note()); else if (id === 'kami') sheets(); else g.say(T.items[id].look); },
    solved(id) {
      if (id === 'box1') { g.closeup.close(); s.give('keyU'); g.after(0.5, () => g.say(T.gotInner)); return; }
      if (id !== 'box') return; for (const k of PAPERS) s.use(k);
      g.closeup.close(); s.give('keyX'); s.give('page'); g.sound('pickup'); kinjiro.wake();
      g.say(g.options.scare ? T.gotBox : T.gotBoxSoft);
    },
    goal() {
      if (s.is('out')) return kimi.goal();
      if (s.is('kinjiro')) return 'exit1';
      if (s.has('page')) return 'page';
      if (s.is('box1')) return s.has('keyU') && lost.next() === 'goUp' ? 'upstairs' : lost.next();
      if (!s.is('sawBox')) return 'staff';
      if (!s.is('sawRecord')) return 'record';
      if (!hard || !s.is('sawPole')) return 'pole';
      return s.is('sawUmbrella') ? 'code' : 'umbrella';
    },
    update(dt) { yomu.update(dt); kaesu.update(dt); futa.update(dt); peel.update(dt); nerves.update(dt); utsuroi.update(dt); odoroki.update(dt); ban.update(dt); curtain.update(dt); phone.update(dt); echo.update(dt); kinjiro.update(dt); kimi.update(dt); onegai.update(dt); }
  };
}
