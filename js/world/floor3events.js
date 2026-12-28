// 3階で 起きること。物を しらべたときの 動きは ここだけに 書く。
import { T } from '../text/ja.js';
import { createPiano, SHEETS } from '../mysteries/piano.js';
import { createJintai, PARTS, FAKES } from '../mysteries/jintai.js';
import { createKaidan, stairLabel } from '../mysteries/kaidan.js';
import { createGirl, createEcho, createDim, createPatrol, createBehind, createLocker, lookMirror } from '../mysteries/frights.js';
import { createNerves, danger } from '../mysteries/nerves.js';
import { createOdoroki } from '../mysteries/odoroki.js';
import { createLost } from '../mysteries/lost.js';
import { createUtsuroi } from '../mysteries/utsuroi.js';
import { createKasane } from '../mysteries/kasane.js';
import { noteOf } from '../core/note.js';
import { UP } from './floor3.js';
import { createOdori, createPeel } from '../mysteries/miseba.js';
import { createOnegai } from '../mysteries/onegai.js';

export function floor3Events(g, data) {
  // back＝1階から もどってきた：シャッターも 階だんも 開いた まま
  const s = g.state, hard = s.is('hard'), back = s.is('back'); s.flags.delete('down');
  if (back) { g.openNow('S'); for (const id of ['shutter', 'step', 'keyB', 'sheet']) g.remove(id); }
  if (g.mid && s.is('shutter')) g.openNow('S');
  const piano = createPiano(g, data.piano), jintai = createJintai(g, data.jintai), kaidan = createKaidan(g, data.stairs);
  const lost = createLost(g, 3, who => { if (who === 'girl') piano.v.ghost = 1; }), kasane = createKasane(g);
  const odori = createOdori(g, data.jintai), peel = createPeel(g, data, ['piano', 'jintai']); jintai.happy = odori.run;
  const both = () => s.is('piano') && s.is('jintai'), J = data.jintai, onegai = createOnegai(g, 3, { piano, at: data.piano, seat: { x: J.x + Math.sin(J.yaw) * 2.15, z: J.z + Math.cos(J.yaw) * 2.15, yaw: J.yaw }, leaf: data.leaf });
  const girl = createGirl(g), echo = createEcho(g, 'echo3', () => s.is('chime') && !girl.v.here), dim = createDim(g, { piano: [data.piano.x, data.piano.z, 5], jintai: [data.jintai.x, data.jintai.z, 5] }); let dripIn = 2, mirror = false, climbing = false; const canUp = s.is('again') && !s.is('eighth');
  const patrol = createPatrol(g, data, () => s.has('note') && !girl.v.here && !odoroki.v.kind && (back || !s.is('kaidan'))), behind = createBehind(g, data, jintai), locker = createLocker(g), nerves = createNerves(g, () => danger.patrol(g, patrol.v), () => s.is('chime') && !girl.v.here && !jintai.v.roam && !g.dim && !odoroki.v.kind && g.player.y > -0.2), odoroki = createOdoroki(g, 3, data, () => s.is('chime') && !girl.v.here && !jintai.v.roam && !patrol.v.mode && nerves.v.k < 0.06 && g.player.y > -0.05 && g.player.x < 25.5);
  const utsuroi = createUtsuroi(g, 3, data, () => s.is('chime') && !patrol.v.mode && !odoroki.v.kind && !girl.v.here && !jintai.v.roam);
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
  const takePart = t => { g.take(t); g.say([T.gotPart, ...(jintai.all.every(jintai.got) ? [hard ? T.gotPartsHard : T.gotAllParts] : [])], () => { if (t.b[0] < -12) behind.start(); }); };
  const moreSheet = t => { g.take(t); g.say([...T.gotSheetMore, ...(piano.missing() ? [] : [T.gotSheetAll])]); };
  const special = {
    keyB: t => { g.take(t); g.say(T.gotKeyB); },
    sheet: t => {
      g.take(t); s.set('sheet');
      g.say(T.gotSheet, () => {
        g.after(1.2, () => g.sound('chime'));
        g.after(9, () => { s.set('chime'); for (const id of ['note', ...SHEETS, ...jintai.all.map(p => 'part_' + p)]) g.show(id); g.sound('unlock'); g.say(T.afterChime); });
      });
    },
    note: t => { g.take(t); g.say(T.gotNote, () => g.closeup.open('note', noteOf(s, 3))); },
    piano: () => { if (lost.talk('girl')) return; if (s.is('piano')) { if (!onegai.talk('girl')) g.say(T.pianoQuiet); } else g.closeup.open('piano', piano); },
    efude: t => { g.take(t); g.say([...T.items.efude.look, T.keepIt]); },
    jintai: () => {
      s.set('sawJintai');
      if (lost.talk('jintai')) return;
      if (s.is('jintai')) { if (!onegai.talk('jin')) g.say(T.jintaiSleeps); }
      else if (!jintai.held().length && !jintai.v.placed.size) g.say(T.jintaiFirst);
      else g.closeup.open('jintai', jintai);
    },
    yotsu: t => onegai.take(t),
    mirror: () => { if (lookMirror(g)) mirror = true; else g.say(T.look.mirror); },
    stain: () => g.say(s.is('eighth') ? T.stainAfter : T.look.stain),
    boardR: () => { const [name, a, b, c, d, last] = data.boardR; g.say(['「' + name + '」', '・' + a + '\n・' + b, '・' + c + '\n・' + d, ...(last ? [T.lastLineBig + '\n「' + last + '」'] : [])]); },
    sink: () => { g.sound('drip'); g.say(T.look.sink); },
    step: t => {
      const n = stairLabel(data.stairs, t.n);
      if (t.n !== data.stairs.fake) { g.say([(hard ? T.stepNumberHard : T.stepNumber).replace('#', n)]); return; }
      g.say(hard ? T.stepFoundHard : T.stepFound, () => { g.remove('step'); kaidan.find(t.n); });
    }
  };
  for (const p of [...PARTS, ...FAKES]) special['part_' + p] = takePart;
  special.sheet_b = special.sheet_c = moreSheet;

  return {
    mysteries: { onegai, odori, peel, piano, jintai, kaidan, girl, patrol, odoroki, utsuroi, lost, kasane }, height: x => canUp && x < UP.x ? Math.min(UP.n, Math.floor((UP.x - x) / UP.run) + 1) * UP.rise : kaidan.height(x),
    // チャイムの まえは みじかいので のこさない（「始めから」を うっかり おしても、まえの きろくが すぐには 消えない）
    canSave: () => (back || s.is('chime')) && !s.is('down') && !climbing && !(kaidan.v.running && !s.is('kaidan')), pocket: () => s.is('jintai') ? [] : Object.values(jintai.v.fill).map(p => 'part_' + p),
    start() { if (s.is('up4')) { s.flags.delete('up4'); g.after(1, () => g.say(s.is('eighth') ? T.upGone : T.upBack)); } else if (!back) g.say(T.intro); else if (!s.is('back3')) { s.set('back3'); g.after(1, () => g.say(T.floor3Back)); } },
    inspect(t) {
      if (t.door) door(t.door);
      else if (special[t.id]) special[t.id](t);
      else g.say(T.lookMoved[utsuroi.moved(t)] || back && T.lookBack[t.id] || hard && T.lookHard[t.id] || T.look[t.id]);
    },
    showItem(id) { if (id === 'note') g.closeup.open('note', noteOf(s, 3)); else if (id === 'kami') g.closeup.open('kasane', kasane); else g.say(T.items[id].look); },
    // ふしぎが 1つ とけた
    solved(id) {
      g.sound('solve'); if (id === 'piano') g.sound('koeFu', { wait: 1.1 }); // もけいの「わぁ…」は おどる まえ（miseba.js）
      if (id === 'piano') for (const q of SHEETS) s.use(q);
      if (id === 'kaidan') { g.say(T.kaidanDone); return; }
      g.say(T[id + 'Done'], () => peel.run(id, () => g.say(both() ? T.peelLast : T.peelFirst, () => onegai.later(id === 'piano' ? 'girl' : 'jin'))));
    },
    looped(n) { g.after(0.7, () => g.say(n === 1 ? T.loopFirst : T.loopAgain)); },
    arrived() { g.veilOver(() => g.leave(2)); },
    // いま やること（ヒントの えらび方）
    goal() {
      if (back) return lost.next();
      if (!s.is('sheet')) return s.is('openB') ? 'sheet' : s.has('keyB') ? 'useKeyB' : g.doors.A1.open || g.doors.A2.open ? 'keyB' : 'leave';
      if (!s.is('chime')) return '';
      if (s.is('kaidan')) return '';
      if (s.is('shutter')) return 'stairs';
      if (both()) return 'shutter';
      if (!g.doors.W.open && g.player.x > 0 && !s.is('west')) return 'west';
      if (!s.is('piano') && (g.player.x > -10.5 || s.is('jintai'))) return piano.missing() ? 'sheetRest' : 'piano';
      const p = PARTS.find(p => !jintai.got(p)); return p ? 'at_' + data.things.find(t => t.id === 'part_' + p).at : jintai.all.every(jintai.got) ? 'putParts' : 'spare';
    },
    update(dt) {
      if (g.player.x < 0) s.set('west');
      if (canUp && !s.is('sawUp') && g.player.x < -11.5 && g.player.z > 0 && !g.busy() && !g.hiding && !patrol.v.mode) { s.set('sawUp'); g.sound('hush', { sec: 3 }); g.whisper(T.upSeen); }
      if (canUp && !climbing && g.player.x < -23) { climbing = true; g.veilOver(() => g.leave(4)); }
      nerves.update(dt); utsuroi.update(dt); odoroki.update(dt); girl.update(dt); echo.update(dt); patrol.update(dt); behind.update(dt); locker.update(dt); if (s.is('chime')) dim.update(dt); if (mirror && !g.closeup.isOpen()) { mirror = false; g.say(T.mirrorAfter); }
      piano.update(dt); jintai.update(dt); kaidan.update(dt); odori.update(dt); peel.update(dt); onegai.update(dt);
      // 手あらい場の パーツが のこっていれば、近くで 水の 音がする
      const w = data.things.find(t => t.at === 'sink' && t.item);
      if (w && s.is('chime') && !back && !w.gone && !g.closeup.isOpen() && Math.abs(g.player.x - w.b[0]) < 7 && (dripIn -= dt) < 0) { dripIn = 2.6 + Math.random() * 1.8; const p = g.player, dx = w.b[0] - p.x, dz = w.b[2] - p.z, far = Math.hypot(dx, dz) || 1; g.sound('drip', { pan: Math.max(-0.8, Math.min(0.8, (dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)) / far)), vol: Math.max(0.35, 1.1 - far / 9) }); }
    }
  };
}
