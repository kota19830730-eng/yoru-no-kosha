// 2階で 起きること。
import { T } from '../text/ja.js';
import { createShelf } from '../mysteries/shelf.js';
import { createPortraits } from '../mysteries/portraits.js';
import { createHand, createEcho, createDim, createStatue, HAND } from '../mysteries/frights.js';
import { noteOf } from '../core/note.js';

export function floor2Events(g, data) {
  const s = g.state, hard = s.is('hard'), statue = createStatue(g, data), shelf = createShelf(g), portraits = createPortraits(g), both = () => s.is('shelf') && s.is('portrait');
  const hand = createHand(g), echo = createEcho(g, 'echo2', () => hand.v.shown), dim = createDim(g, { shelf: [11.8, -3.5, 4.5], portrait: [2.1, -3.5, 5] }); let quiet = 13;
  const special = {
    moon: t => g.say(hand.v.shown && t.b[0] < HAND[0] && t.b[3] > HAND[0] ? T.handLook : T.look.moon),
    card: t => { g.take(t); g.say(T.gotCard, () => g.closeup.open('card', { hard })); },
    bookshelf: () => {
      const open = () => g.closeup.open('shelf', shelf), n = shelf.putBack();
      if (n) { g.sound('snap'); g.say([T.putBooks.replace('#', n)], open); } else if (shelf.missing() && !s.is('sawShelf')) { s.set('sawShelf'); g.say(T.shelfFirst, open); } else open();
    },
    portrait: t => { if (t.no === 4) g.say(s.is('portrait') ? T.womanDone : T.womanLook); else if (s.is('portrait')) g.say(T.portraitDoneLook); else if (!s.is('sawFaces')) { s.set('sawFaces'); g.say(T.portraitFirst); } else portraits.turn(t.no); },
    statue: () => g.say(T.statueLook), sketch: () => g.closeup.open('sketch', { hard })
  };
  for (const id of ['tanuki', 'tebukuro']) special['book_' + id] = t => { g.take(t); g.say([T.gotBook.replace('#', T.books[id])]); };

  return {
    mysteries: { shelf, portraits, hand, statue }, height: () => 0,
    start() { if (!s.has('note')) s.give('note'); g.after(1, () => g.say(T.floor2Intro, () => g.closeup.open('note', noteOf(s, 5)))); },
    inspect(t) {
      if (t.door === 'W') {
        if (both()) g.toggleDoor('W'); else { g.sound('locked'); g.say(s.is('shelf') || s.is('portrait') ? T.sealOne2 : T.sealTwo2); }
      } else if (t.door) g.toggleDoor(t.door); else if (special[t.id]) special[t.id](t); else g.say(T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(s, 5)); else if (id === 'card') g.closeup.open('card', { hard }); else g.say(T.items[id].look); },
    solved(id) {
      const peel = () => { g.sound('peel'); g.after(1, () => g.say(both() ? T.peelLast2 : T.peelFirst)); };
      if (id === 'shelf') { s.use('card'); g.remove('bookshelf'); g.say(T.shelfWord, () => { g.toggleDoor('K'); g.after(3.4, () => { g.sound('solve'); shelf.v.orb = 1; g.after(2.4, () => g.say(T.shelfDone, peel)); }); }); return; }
      g.sound('solve'); g.after(1.6, () => g.say(T.portraitDone, peel));
    },
    goal() {
      if (s.is('down2')) return '';
      if (both()) return 'door2';
      if (!s.is('portrait') && (g.player.x < 11.5 || s.is('shelf'))) return 'portrait';
      if (!s.has('card')) return 'card';
      return shelf.missing() ? 'books' : 'shelf';
    },
    update(dt) {
      statue.update(dt); hand.update(dt); echo.update(dt); dim.update(dt); shelf.update(dt); portraits.update(dt);
      const p = g.player;
      // だれも いない たなの むこうで、本が 1さつ おちる 音（びっくり演出・1回だけ）
      if (g.options.scare && !s.is('thud') && !s.is('shelf') && p.x > 13 && p.z < -1.5 && !g.busy() && (quiet -= dt) < 0) { s.set('thud'); g.sound('thud', { pan: p.x > 18 ? -0.6 : 0.6 }); }
      if (p.x < -1.3 && !s.is('down2') && !g.busy()) { s.set('down2'); g.veilOver(() => g.leave(1)); }
    }
  };
}
