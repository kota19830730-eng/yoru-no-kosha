// 七不思議 その7「だれも しらない」＝主人公「きみ」。ノートを 書いたのは おばけたち。
// げんかんの かぎ → 赤い くつ → 名前が うかぶ → ノートが かわる → ふりむくと みんな いる → 朝の 外へ。
// おばけの ならび（0 ピアノの 子・1 もけい・2 だん・3 本だなの 子・4 絵の 人・5 きんじろう・6 見まわりの かげ＝ライトの 持ち主）
import { T } from '../text/ja.js';

export const CROWD = [[26.9, -0.45], [27.9, -1.1], [26, -0.7], [26.55, -1.4], [27.4, -1.75]];
export const WATCH = [27.55, -2.45], NEAR = [27.15, 0.55], EIGHTH = [25.2, -1.15]; // EIGHTH＝4階の 子（会った ときだけ）
// NEAR＝ライトを 返す とき、まえに 出てくる 所
const MIDDLE = [26.8, -1.1];
// おばけの 目線：みんなの うしろから 見た「きみ」。at 子の 場所・lamp 光の 場所・swing 光の ふれ（0＝まっすぐ こっち）・eye 見ている 所
const smooth = (a, b, t) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); };
export const MESEN = {
  eye: [29.1, 1.02, 0.05], end: 7.2, from: [19.4, 1.7], to: [26.35, 0.85], stop: 4.6, steps: [0.5, 1.15, 1.8, 2.45, 3.1, 3.75, 4.4], hearts: [0.9, 2, 3, 3.8, 4.5, 5.1, 5.6, 6.05, 6.5],
  at(t) { const k = Math.min(1, Math.max(0, t - 0.1) / this.stop), e = k < 1 ? k * (1 + 0.12 * k) / 1.12 : 1; return { x: this.from[0] + (this.to[0] - this.from[0]) * e, z: this.from[1] + (this.to[1] - this.from[1]) * e, step: t / 0.65, walk: 1 - smooth(this.stop - 0.3, this.stop + 0.1, t), glare: smooth(5.5, 6.9, t) }; },
  swing(t) { return Math.sin(t * 1.5) * 0.9 * (1 - smooth(4.9, 5.6, t)); },
  lamp(t) { const q = this.at(t), a = Math.atan2(this.eye[0] - q.x, this.eye[2] - q.z); return [q.x + Math.sin(a) * 0.36 - Math.cos(a) * 0.17, 0.86 + q.glare * 0.16, q.z + Math.cos(a) * 0.36 + Math.sin(a) * 0.17]; },
  view(t) { const q = this.at(t), l = this.lamp(t), w = this.swing(t), far = Math.atan2(this.eye[0] - l[0], this.eye[2] - l[2]) + w * 0.5, shake = 0.004 + 0.006 * q.glare, [x, y, z] = this.eye;
    return { at: [x + Math.sin(t * 43) * shake, y + Math.sin(t * 37 + 1) * shake, z], look: [q.x, 1.0, q.z - 0.25], lamp: l, aim: [l[0] + Math.sin(far) * 5, 0.9 + Math.sin(t * 2.1) * 0.25 * (1 - q.glare), l[2] + Math.cos(far) * 5] }; }
};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export function createKimi(g, data, { kinjiro, note }) {
  const s = g.state, P = g.player;
  // here＝みんなが いる。who＝いま 話している おばけ（-1 みんな・null だれも）。calm＝もう こわがっていない
  const v = { here: false, who: null, calm: false, dawn: 0, torch: false, near: false, turn: null, free: false, eyes: -1 }; // torch＝かげに ライトを 返した・near＝かげが まえに いる・turn＝向かせる 向き・free＝おわかれが すんだ（外へ 出られる）・eyes＝おばけの 目線に なってからの 秒（-1 ふつう）
  let wait = ''; // とじるのを 待っている 手もとの 絵
  const open = (kind, api) => { wait = kind; g.closeup.open(kind, api); };
  const alone = () => s.is('eighth') && !s.is('saved8'); let out = false; // よつばを まだ つれて きて いない
  function talk() {
    const extra = T.crowdSecret.filter(([flag]) => s.is(flag)).map(l => l.slice(1)), lines = [...T.crowd.slice(0, T.crowdCalm - 1), ...extra, ...(alone() ? [...T.crowd.slice(T.crowdCalm - 1, -1), ...T.kieru.missing] : T.crowd.slice(T.crowdCalm - 1))], calm = T.crowdCalm + extra.length; let i = 0, seen = false;
    const next = () => {
      if (i === T.crowdEyes && !seen) { seen = true; v.who = null; g.after(0.5, () => mesen(next)); return; }
      const line = lines[i++];
      if (!line) { v.who = null; s.set('friends'); if (alone()) { g.sound('hiya'); g.whisper(T.kieru.lookUp); return; } g.sound('solve'); g.after(1.2, () => { g.sound('tick'); g.whisper(T.clockStarts); }); return; }
      v.who = line[0]; if (i === calm) v.calm = true;
      if (line[0] === 5) g.sound('stomp', { vol: 0.3 }); else if (line[0] !== null) g.sound('hop');
      g.say(line[1], next);
    };
    s.set('met'); next();
  }
  // ことばの かわりに、おばけの 目で「きみ」を 見る。まぶしく なって、じぶんの 目に もどる
  let cue = 0, then = null; const cues = [...MESEN.steps.map((t, n) => [t, () => g.sound('step', { wood: false, left: n % 2 > 0 })]), ...MESEN.hearts.map((t, n) => [t, () => g.sound('heart', { vol: 0.45 + n * 0.05 })]), [1.5, () => g.sound('rattle')], [4.8, () => g.sound('rattle')]].sort((a, b) => a[0] - b[0]);
  function mesen(next) { g.veilOver(() => { g.whisper(''); g.showing = true; v.eyes = cue = 0; g.view = MESEN.view(0); then = next; if (s.is('again')) g.skipShow = () => { if (v.eyes > 1) v.eyes = Math.max(v.eyes, MESEN.end); }; }); }
  function watch(dt) {
    if (v.eyes < 0 || !then) return; v.eyes += dt; g.view = MESEN.view(Math.min(v.eyes, MESEN.end)); while (cue < cues.length && cues[cue][0] <= v.eyes) cues[cue++][1]();
    if (v.eyes >= MESEN.end) { const next = then; then = null; g.skipShow = null; g.white = true; g.veilOver(() => { v.eyes = -1; g.view = null; g.after(0.75, () => { g.white = false; g.showEnd(); next(); }); }); }
  }
  // かげが まえに 出てくる → ライトを 返す → 「また 来てね」→ とびらの ほうへ 向きなおる（読んでいる あいだは 時間が 止まるので、向いてから 話す）
  function back() {
    v.near = true; v.turn = Math.atan2(P.x - NEAR[0], P.z - NEAR[1]);
    g.after(1.4, () => { v.torch = g.torchOff = true; v.who = 6; g.sound('snap'); g.after(0.5, () => g.say(T.torchBack, () => { v.who = -1; g.say(T.bye, () => { v.who = null; v.turn = -Math.PI / 2; g.after(1.2, () => { v.turn = null; v.free = true; }); }); })); });
  }
  const gather = () => { v.here = true; for (const [x, z] of [...CROWD, WATCH, ...(s.is('saved8') ? [EIGHTH] : [])]) data.colliders.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2]); };
  // よつばを つれて もどって きた
  if (s.is('saved8')) { gather(); v.calm = true; Object.assign(P, { x: 25.2, z: 1.9, yaw: Math.atan2(-(26.5 - 25.2), -(-1.1 - 1.9)), pitch: 0 }); }
  const closed = {
    nametag() { s.set('named'); g.say(T.named, () => g.after(0.4, () => { s.set('seven'); open('note', note()); })); },
    note() { gather(); g.after(0.9, () => { g.sound('rattle'); g.say(T.behind); }); }
  };
  return {
    v, isSolved: () => s.is('friends'),
    wear() { g.say(T.shoesWear, () => { s.set('shoes'); g.sound('snap'); open('nametag', {}); }); },
    // みんなで よつばを むかえる → いつもの おわかれへ
    together() { const lines = [...T.kieru.welcome, ...T.friendBye.filter(q => s.is(q[0])).map(q => q.slice(1)), T.crowd[T.crowd.length - 1]]; let i = 0; const next = () => { const q = lines[i++]; if (!q) { v.who = null; g.sound('solve'); g.after(1.2, () => { g.sound('tick'); g.whisper(T.clockStarts); }); return; } v.who = q[0]; if (q[0] !== null) g.sound('hop'); g.say(q[1], next); }; next(); },
    // げんかんの とびらを しらべた（かぎは もう あいている）
    exit() {
      if (!s.is('shoes')) return g.say(T.exitNoShoes);
      if (!s.is('friends')) return g.say(T.behind.slice(-2));
      if (s.is('bye') || out) return;
      if (alone()) { out = true; g.toggleDoor('X'); g.after(1, () => g.veilOver(() => g.leave(6))); return; }
      s.set('bye'); g.toggleDoor('X'); g.sound('bird'); g.after(1.5, back);
    },
    goal: () => !s.is('shoes') ? 'shoes' : !s.is('friends') ? 'turn' : alone() ? 'lookUp' : 'bye',
    update(dt) {
      watch(dt); if (wait && !g.closeup.isOpen()) { const k = wait; wait = ''; closed[k](); }
      if (s.is('bye')) v.dawn = Math.min(1, v.dawn + dt / 2.5); g.dawn = v.dawn;
      if (s.is('bye') && !v.free) P.x = Math.min(P.x, 29.2);
      if (v.turn !== null) P.yaw += wrap(v.turn - P.yaw) * Math.min(1, dt * 3.5);
      if (v.here) { const q = v.eyes < 0 ? P : MESEN.at(v.eyes); kinjiro.v.yaw += wrap(Math.atan2(q.x - kinjiro.v.x, q.z - kinjiro.v.z) - kinjiro.v.yaw) * Math.min(1, dt * 2); }
      if (g.busy()) return;
      if (v.here && !s.is('met') && (P.x > 22.2 || P.z > 0.3)) {
        const dx = MIDDLE[0] - P.x, dz = MIDDLE[1] - P.z, far = Math.hypot(dx, dz);
        if (far < 9 && (-dx * Math.sin(P.yaw) - dz * Math.cos(P.yaw)) / far > 0.86) talk();
      }
      if (s.is('bye') && !s.is('clear') && P.x > 30.3) { s.set('clear'); g.finish(); }
    }
  };
}
