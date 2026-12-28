// 2階で 起きること。
import { T } from '../text/ja.js';
import { createPeel } from '../mysteries/miseba.js';
import { createShelf, LOST_BOOKS } from '../mysteries/shelf.js';
import { createPortraits } from '../mysteries/portraits.js';
import { createHand, createEcho, createDim, createStatue } from '../mysteries/frights.js';
import { createNerves, danger } from '../mysteries/nerves.js';
import { createOdoroki } from '../mysteries/odoroki.js';
import { createHita } from '../mysteries/tobidasu.js';
import { createLost } from '../mysteries/lost.js';
import { createUtsuroi } from '../mysteries/utsuroi.js';
import { createKasane } from '../mysteries/kasane.js';
import { createOnegai } from '../mysteries/onegai.js';
import { noteOf } from '../core/note.js';

export function floor2Events(g, data) {
  // back＝1階から もどってきた：とけた なぞは とけた まま。石こうの 人は 東の おくで 待っている
  const s = g.state, hard = s.is('hard'), back = s.is('back'); s.flags.delete('down2');
  if (back) { g.openNow('K'); for (const id of ['bookshelf', 'card', ...LOST_BOOKS.map(id => 'book_' + id)]) g.remove(id); if (g.from === 1) { data.statue = [20.6, 2.3]; data.statueYaw = -Math.PI / 2; } }
  if (g.mid && s.is('shelf')) { g.openNow('K'); s.set('freed'); }
  const lost = createLost(g, 2), kasane = createKasane(g), statue = createStatue(g, data), shelf = createShelf(g), portraits = createPortraits(g), both = () => s.is('shelf') && s.is('portrait');
  const hand = createHand(g), echo = createEcho(g, 'echo2', () => hand.v.shown && !hita.v.mode), dim = createDim(g, { shelf: [11.8, -3.5, 4.5], portrait: [2.1, -3.5, 5] }), nerves = createNerves(g, () => danger.statue(g, statue.v), () => !g.dim && !odoroki.v.kind && !hita.v.mode), odoroki = createOdoroki(g, 2, data, () => nerves.v.k < 0.06 && !s.is('down2') && g.player.x > 0.6 && !hita.v.mode); let quiet = 13;
  const hita = createHita(g, data, () => nerves.v.k < 0.06 && !g.dim && !odoroki.v.kind && !s.is('down2'));
  const utsuroi = createUtsuroi(g, 2, data, () => nerves.v.k < 0.06 && !odoroki.v.kind && !hita.v.mode && !s.is('down2'));
  const onegai = createOnegai(g, 2, { book: data.maigo, leaf: data.leaf });
  const special = {
    honko: () => onegai.talk('hon'), maigo: t => onegai.take(t), yotsu: t => onegai.take(t),
    moon: t => g.say(hand.v.shown && t.b[0] < hand.v.x && t.b[3] > hand.v.x ? (hand.v.bye ? T.handBye : T.handLook) : T.look.moon),
    card: t => { g.take(t); g.say(T.gotCard, () => g.closeup.open('card', shelf)); },
    bookshelf: () => {
      const open = () => g.closeup.open('shelf', shelf), n = shelf.putBack();
      if (n) { g.sound('snap'); g.say([T.putBooks.replace('#', n)], open); } else if (shelf.missing() && !s.is('sawShelf')) { s.set('sawShelf'); g.say(T.shelfFirst, open); } else open();
    },
    upstairs: () => { if (!back) return g.say(T.look.upstairs); g.sound('door'); g.veilOver(() => g.leave(3)); },
    portrait: t => { if (t.no === 3 && lost.talk('hat')) return; if (s.is('portrait') && onegai.talk('kao')) return; if (t.no === 4) { s.set('sawLady'); g.say(s.is('portrait') ? T.womanDone : T.womanLook); } else if (s.is('portrait')) g.say(T.portraitDoneLook); else if (!s.is('sawFaces')) { s.set('sawFaces'); g.say(T.portraitFirst); } else portraits.turn(t.no); },
    statue: () => { s.set('sawStatue'); g.say(T.statueLook); }, sketch: () => g.closeup.open('sketch', { hard, target: portraits.target })
  };
  for (const id of LOST_BOOKS) special['book_' + id] = t => { g.take(t); g.say([T.gotBook.replace('#', T.books[id])]); };

  const seals = createPeel(g, data, ['shelf', 'portrait']);
  return {
    mysteries: { onegai, peel: seals, shelf, portraits, hand, statue, odoroki, hita, utsuroi, lost, kasane }, height: () => 0,
    canSave: () => !s.is('down2'),
    start() { if (!s.has('note')) s.give('note'); if (back) { if (g.from === 1 && !s.is('back2')) { s.set('back2'); g.after(1, () => g.say(T.floor2Back)); } return; } g.after(1, () => g.say(T.floor2Intro, () => g.closeup.open('note', noteOf(s, 5)))); },
    inspect(t) {
      if (t.door === 'W') {
        if (both()) g.toggleDoor('W'); else { g.sound('locked'); g.say(s.is('shelf') || s.is('portrait') ? T.sealOne2 : T.sealTwo2); }
      } else if (t.door) g.toggleDoor(t.door); else if (special[t.id]) special[t.id](t); else g.say(T.lookMoved[utsuroi.moved(t)] || T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(s, 5)); else if (id === 'kami') g.closeup.open('kasane', kasane); else if (id === 'card') g.closeup.open('card', shelf); else g.say(T.items[id].look); },
    solved(id) {
      const peel = () => seals.run(id, () => g.say(both() ? T.peelLast2 : T.peelFirst, () => { if (id === 'portrait') onegai.later('kao'); }));
      if (id === 'shelf') { s.use('card'); g.remove('bookshelf'); g.say([T.shelfWord[0].replace('#', [...T.shelfWords[shelf.no]].join('・')), ...T.shelfWord.slice(1)], () => g.miseba({ x: 14.05, z: -3.5, yaw: Math.PI / 2, pitch: 0.1 }, () => { // 見せ場：本が とび立つ → 本だなが 動く → 光が 本の 門を くぐる
        shelf.v.fly = true; g.sound('wings'); g.after(1.5, () => g.sound('wings')); g.after(2.7, () => g.toggleDoor('K')); g.after(3.4, () => g.sound('wings', { vol: 0.6 }));
        g.after(6.1, () => { g.sound('solve'); g.sound('koeFu', { wait: 1.1 }); shelf.v.orb = 1; g.after(3.6, () => { shelf.v.bye = true; g.sound('wings', { vol: 0.7 }); }); g.after(5.6, () => { g.showEnd(); g.say(T.shelfDone, peel); }); });
      })); return; }
      g.sound('solve'); g.sound('koeWa', { wait: 1.1 }); g.after(1.6, () => g.say(T.portraitDone, peel));
    },
    goal() {
      if (s.is('down2')) return '';
      if (back) return lost.next();
      if (both()) return 'door2';
      if (!s.is('portrait') && (g.player.x < 11.5 || s.is('shelf'))) return 'portrait';
      if (!s.has('card')) return 'card';
      return shelf.missing() ? 'books' : hard || !shelf.no ? 'shelf' : 'shelf' + shelf.no;
    },
    update(dt) {
      seals.update(dt);
      nerves.update(dt); utsuroi.update(dt); odoroki.update(dt); hita.update(dt); if (!hita.v.mode) { statue.update(dt); hand.update(dt); } echo.update(dt); dim.update(dt); shelf.update(dt); portraits.update(dt); onegai.update(dt);
      const p = g.player;
      // だれも いない たなの むこうで、本が 1さつ おちる 音（びっくり演出・1回だけ）
      if (g.options.scare && !s.is('thud') && !s.is('shelf') && p.x > 13 && p.z < -1.5 && !g.busy() && (quiet -= dt) < 0) { s.set('thud'); g.sound('thud', { pan: p.x > 18 ? -0.6 : 0.6 }); }
      if (p.x < -1.3 && !s.is('down2') && !g.busy()) { s.set('down2'); g.veilOver(() => g.leave(1)); }
    }
  };
}
