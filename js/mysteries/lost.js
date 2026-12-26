// むずかしい だけの 大きな なぞ「おばけの わすれもの」。1階で 上の 階への かぎを 手に入れると はじまる。
// わすれものを 持ち主に 返すと、すける 紙を 1まいずつ もらえる（かさねると かぎ箱の 2つ目の 番ごう。mysteries/kasane.js）。
// 旗：box1（1つ目の ふた）→ back（上の 階へ もどった）→ gave_girl・gave_jintai・gave_hat
import { T } from '../text/ja.js';

// from＝落ちている 階、to＝持ち主の いる 階
export const LOST = [
  { id: 'hankachi', who: 'girl', paper: 'kami1', from: 1, to: 3 },
  { id: 'makura', who: 'jintai', paper: 'kami2', from: 1, to: 3 },
  { id: 'efude', who: 'hat', paper: 'kami3', from: 3, to: 2 }
];

export function createLost(g, floor, onGiven = () => {}) {
  const s = g.state, v = { wrong: 0 }, gave = who => s.is('gave_' + who), need = () => LOST.filter(l => !gave(l.who));
  // もう 拾った 物は 出さない
  for (const l of LOST) if (l.from === floor && (s.has(l.id) || gave(l.who))) g.remove(l.id);
  const lost = {
    v, waits: who => s.is('back') && !gave(who), all: () => !need().length, held: () => LOST.filter(l => s.has(l.id)).map(l => l.id),
    // 持ち主に 話しかける。もう 返した・まだ はじまっていない なら false
    talk(who) {
      if (!lost.waits(who)) return false;
      g.say(T.lostAsk[who], () => { if (lost.held().length) g.closeup.open('give', { v, who, held: lost.held(), give: id => lost.give(who, id) }); });
      return true;
    },
    give(who, id) {
      const l = LOST.find(q => q.who === who); if (gave(who) || !s.has(id)) return false;
      if (l.id !== id) { v.wrong++; g.sound('drop'); return false; } // ちがっても なくならない
      // 紙は すぐ わたす（ことばを 読む 前に 階を 出ても なくならない ように）
      s.use(id); s.set('gave_' + who); s.give(l.paper); g.closeup.close(); g.sound('solve'); onGiven(who);
      g.after(0.9, () => g.say([...T.lostThanks[who], lost.all() ? T.gotKamiAll : T.gotKami]));
      return true;
    },
    // いま やること（ヒントの 名前）
    next() {
      const n = need(); if (!n.length) return floor === 1 ? 'kasane' : 'goDown';
      let l = n.find(q => s.has(q.id) && q.to === floor); if (l) return 'give_' + l.who;
      l = n.find(q => !s.has(q.id) && q.from === floor); if (l) return 'find_' + l.id;
      l = n.find(q => s.has(q.id)); return (l ? l.to : n[0].from) > floor ? 'goUp' : 'goDown';
    }
  };
  return lost;
}
