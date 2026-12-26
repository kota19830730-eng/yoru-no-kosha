// 3階で 起きること。物を しらべたときの 動きは ここだけに 書く。
import { T } from '../text/ja.js';
import { createPiano } from '../mysteries/piano.js';
import { createJintai, PARTS } from '../mysteries/jintai.js';
import { createKaidan, stairLabel } from '../mysteries/kaidan.js';
import { createGirl, createEcho, createDim, lookMirror } from '../mysteries/frights.js';
import { noteOf } from '../core/note.js';

export function floor3Events(g, data) {
  const s = g.state, piano = createPiano(g, data.piano), jintai = createJintai(g, data.jintai), kaidan = createKaidan(g, data.stairs);
  const both = () => s.is('piano') && s.is('jintai');
  const girl = createGirl(g), echo = createEcho(g, 'echo3', () => s.is('chime') && !girl.v.here), dim = createDim(g, { piano: [data.piano.x, data.piano.z, 5], jintai: [data.jintai.x, data.jintai.z, 5] }); let dripIn = 2, mirror = false;
  const LOCK = {
    B: () => {
      if (s.is('openB')) return true;
      if (!s.has('keyB')) { g.sound('locked'); g.say(T.lockedB); return false; }
      s.use('keyB'); s.set('openB'); g.sound('unlock'); return 'unlocked';
    },
    W: () => s.is('chime') || (g.sound('locked'), g.say(T.look.west), false),
    S: () => both() || (g.sound('shutter'), g.say(!s.is('chime') ? T.look.shutter : s.is('piano') || s.is('jintai') ? T.sealOne : T.sealTwo), false)
  };
  function door(id) {
    const d = g.doors[id], ok = d.lock ? LOCK[d.lock]() : true;
    if (ok === 'unlocked') g.say(T.unlockB, () => g.toggleDoor(id));
    else if (ok && d.once) { s.set('shutter'); g.remove('shutter'); g.say(T.shutterOpens, () => g.toggleDoor(id)); }
    else if (ok) g.toggleDoor(id);
  }
  const takePart = t => { g.take(t); g.say([T.gotPart, ...(PARTS.every(p => s.has('part_' + p) || s.is('placed_' + p)) ? [T.gotAllParts] : [])]); };
  const special = {
    keyB: t => { g.take(t); g.say(T.gotKeyB); },
    sheet: t => {
      g.take(t); s.set('sheet');
      g.say(T.gotSheet, () => {
        g.after(1.2, () => g.sound('chime'));
        g.after(9, () => { s.set('chime'); for (const id of ['note', ...PARTS.map(p => 'part_' + p)]) g.show(id); g.sound('unlock'); g.say(T.afterChime); });
      });
    },
    note: t => { g.take(t); g.say(T.gotNote, () => g.closeup.open('note', noteOf(s, 3))); },
    piano: () => { if (s.is('piano')) g.say(T.pianoQuiet); else g.closeup.open('piano', piano); },
    jintai: () => {
      if (s.is('jintai')) g.say(T.jintaiSleeps);
      else if (!jintai.held().length && !jintai.v.placed.size) g.say(T.jintaiFirst);
      else g.closeup.open('jintai', jintai);
    },
    mirror: () => { if (lookMirror(g)) mirror = true; else g.say(T.look.mirror); },
    sink: () => { g.sound('drip'); g.say(T.look.sink); },
    step: t => {
      const n = stairLabel(data.stairs, t.n);
      if (n) { g.say([T.stepNumber.replace('#', n)]); return; }
      g.say(T.stepFound, () => { g.remove('step'); kaidan.find(t.n); });
    }
  };
  for (const p of PARTS) special['part_' + p] = takePart;

  return {
    mysteries: { piano, jintai, kaidan, girl }, height: x => kaidan.height(x),
    start() { g.say(T.intro); },
    inspect(t) {
      if (t.door) door(t.door);
      else if (special[t.id]) special[t.id](t);
      else g.say(T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(s, 3)); else g.say(T.items[id].look); },
    // ふしぎが 1つ とけた
    solved(id) {
      g.sound('solve');
      if (id === 'piano') s.use('sheet');
      if (id === 'kaidan') { g.say(T.kaidanDone); return; }
      g.say(T[id + 'Done'], () => { g.sound('peel'); g.after(1, () => g.say(both() ? T.peelLast : T.peelFirst)); });
    },
    looped(n) { g.after(0.7, () => g.say(n === 1 ? T.loopFirst : T.loopAgain)); },
    arrived() { g.veilOver(() => g.leave(2)); },
    // いま やること（ヒントの えらび方）
    goal() {
      if (!s.is('sheet')) return s.is('openB') ? 'sheet' : s.has('keyB') ? 'useKeyB' : g.doors.A1.open || g.doors.A2.open ? 'keyB' : 'leave';
      if (!s.is('chime')) return '';
      if (s.is('kaidan')) return '';
      if (s.is('shutter')) return 'stairs';
      if (both()) return 'shutter';
      if (!g.doors.W.open && g.player.x > 0 && !s.is('west')) return 'west';
      if (!s.is('piano') && (g.player.x > -10.5 || s.is('jintai'))) return 'piano';
      if (jintai.v.placed.size + jintai.held().length === PARTS.length) return 'putParts';
      return 'part_' + PARTS.find(p => !s.has('part_' + p) && !s.is('placed_' + p));
    },
    update(dt) {
      if (g.player.x < 0) s.set('west');
      girl.update(dt); echo.update(dt); if (s.is('chime')) dim.update(dt); if (mirror && !g.closeup.isOpen()) { mirror = false; g.say(T.mirrorAfter); }
      piano.update(dt); jintai.update(dt); kaidan.update(dt);
      // 手あらい場の パーツが のこっていれば、近くで 水の 音がする
      const w = data.things.find(t => t.id === 'part_lungs');
      if (s.is('chime') && !w.gone && !g.closeup.isOpen() && Math.abs(g.player.x - w.b[0]) < 7 && (dripIn -= dt) < 0) { dripIn = 3.6; g.sound('drip'); }
    }
  };
}
