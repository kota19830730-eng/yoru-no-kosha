// 七不思議 その7「だれも しらない」＝主人公「きみ」。ノートを 書いたのは おばけたち。
// げんかんの かぎ → 赤い くつ → 名前が うかぶ → ノートが かわる → ふりむくと みんな いる → 朝の 外へ。
// おばけの ならび（0 ピアノの 子・1 もけい・2 だん・3 本だなの 子・4 絵の 人・5 きんじろう・6 見まわりの かげ＝ライトの 持ち主）
import { T } from '../text/ja.js';

export const CROWD = [[26.9, -0.45], [27.9, -1.1], [26, -0.7], [26.55, -1.4], [27.4, -1.75]];
export const WATCH = [27.55, -2.45], NEAR = [27.15, 0.55], EIGHTH = [25.2, -1.15]; // EIGHTH＝4階の 子（会った ときだけ）
// NEAR＝ライトを 返す とき、まえに 出てくる 所
const MIDDLE = [26.8, -1.1];
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createKimi(g, data, { kinjiro, note }) {
  const s = g.state, P = g.player;
  // here＝みんなが いる。who＝いま 話している おばけ（-1 みんな・null だれも）。calm＝もう こわがっていない
  const v = { here: false, who: null, calm: false, dawn: 0, torch: false, near: false, turn: null, free: false }; // torch＝かげに ライトを 返した・near＝かげが まえに いる・turn＝向かせる 向き・free＝おわかれが すんだ（外へ 出られる）
  let wait = ''; // とじるのを 待っている 手もとの 絵
  const open = (kind, api) => { wait = kind; g.closeup.open(kind, api); };
  function talk() {
    const extra = T.crowdSecret.filter(([flag]) => s.is(flag)).map(l => l.slice(1)), lines = [...T.crowd.slice(0, T.crowdCalm - 1), ...extra, ...T.crowd.slice(T.crowdCalm - 1)], calm = T.crowdCalm + extra.length; let i = 0;
    const next = () => {
      const line = lines[i++];
      if (!line) { v.who = null; s.set('friends'); g.sound('solve'); g.after(1.2, () => { g.sound('tick'); g.whisper(T.clockStarts); }); return; }
      v.who = line[0]; if (i === calm) v.calm = true;
      if (line[0] === 5) g.sound('stomp', { vol: 0.3 }); else if (line[0] !== null) g.sound('hop');
      g.say(line[1], next);
    };
    s.set('met'); next();
  }
  // かげが まえに 出てくる → ライトを 返す → 「また 来てね」→ とびらの ほうへ 向きなおる（読んでいる あいだは 時間が 止まるので、向いてから 話す）
  function back() {
    v.near = true; v.turn = Math.atan2(P.x - NEAR[0], P.z - NEAR[1]);
    g.after(1.4, () => { v.torch = g.torchOff = true; v.who = 6; g.sound('snap'); g.after(0.5, () => g.say(T.torchBack, () => { v.who = -1; g.say(T.bye, () => { v.who = null; v.turn = -Math.PI / 2; g.after(1.2, () => { v.turn = null; v.free = true; }); }); })); });
  }
  const closed = {
    nametag() { s.set('named'); g.say(T.named, () => g.after(0.4, () => { s.set('seven'); open('note', note()); })); },
    note() { v.here = true; for (const [x, z] of [...CROWD, WATCH, ...(s.is('eighth') ? [EIGHTH] : [])]) data.colliders.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]); g.after(0.9, () => { g.sound('rattle'); g.say(T.behind); }); }
  };
  return {
    v, isSolved: () => s.is('friends'),
    wear() { g.say(T.shoesWear, () => { s.set('shoes'); g.sound('snap'); open('nametag', {}); }); },
    // げんかんの とびらを しらべた（かぎは もう あいている）
    exit() {
      if (!s.is('shoes')) return g.say(T.exitNoShoes);
      if (!s.is('friends')) return g.say(T.behind.slice(-2));
      if (s.is('bye')) return;
      s.set('bye'); g.toggleDoor('X'); g.sound('bird'); g.after(1.5, back);
    },
    goal: () => !s.is('shoes') ? 'shoes' : !s.is('friends') ? 'turn' : 'bye',
    update(dt) {
      if (wait && !g.closeup.isOpen()) { const k = wait; wait = ''; closed[k](); }
      if (s.is('bye')) v.dawn = Math.min(1, v.dawn + dt / 2.5); g.dawn = v.dawn;
      if (s.is('bye') && !v.free) P.x = Math.min(P.x, 29.2);
      if (v.turn !== null) P.yaw += wrap(v.turn - P.yaw) * Math.min(1, dt * 3.5);
      if (v.here) kinjiro.v.yaw += wrap(Math.atan2(P.x - kinjiro.v.x, P.z - kinjiro.v.z) - kinjiro.v.yaw) * Math.min(1, dt * 2);
      if (g.busy()) return;
      if (v.here && !s.is('met') && (P.x > 22.2 || P.z > 0.3)) {
        const dx = MIDDLE[0] - P.x, dz = MIDDLE[1] - P.z, far = Math.hypot(dx, dz);
        if (far < 9 && (-dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / far > 0.86) talk();
      }
      if (s.is('bye') && !s.is('clear') && P.x > 30.3) { s.set('clear'); g.finish(); }
    }
  };
}
