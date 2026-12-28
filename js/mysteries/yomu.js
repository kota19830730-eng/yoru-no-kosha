// きんじろうに つかまった あとの 場面：となりで 本を 読まされて、ねむく なって、ほけん室で 目が さめる。
// 1回目＝long、3回目＝doze（きんじろうが 先に ねる）、ほかは short。形は world/yomu.js が v を 見て 作る。1秒 たてば 調べるボタンで とばせる
import { T } from '../text/ja.js';
import { createCues } from './miseba.js';

const cut = k => Math.max(0, Math.min(1, k)), soft = k => { const q = cut(k); return q * q * (3 - 2 * q); };
// [秒, あたい] の ならびを なめらかに つなぐ
const along = (list, t) => { let i = list.findIndex(p => p[0] > t); if (i < 0) return list[list.length - 1][1]; if (!i) return list[0][1]; const [a, x] = list[i - 1], [b, y] = list[i]; return x + (y - x) * soft((t - a) / (b - a)); };
// near＝本へ 目を よせる 時間、look＝［下を むく 角度, よせる 大きさ］（なければ 本を 見る）、lids＝まぶた（1で とじる）、flips＝ページを めくる 秒
export const YOMU = {
  at: [16, 1.6], far: 1.15, flip: 0.5, wake: 1.7,
  long: { ask: 1.2, near: [1.9, 3.3], read: [3, 4.7, 6.3], flips: [4.5, 6.1], lids: [[4.6, 0], [5.4, 0.35], [5.7, 0.12], [6.7, 0.62], [7.1, 0.42], [8.3, 1]], end: 8.5 },
  short: { ask: 0.5, near: [-1, 0], read: [1], flips: [0.9], lids: [[1.2, 0], [1.8, 0.45], [2, 0.3], [2.9, 1]], end: 3 },
  doze: { look: [0.13, 0.32], ask: 0.6, near: [-2, -1], read: [1.4], flips: [1.2], lids: [[0, 0]], nod: [[2.6, 0], [3.1, 0.3], [3.3, 0], [4.1, 0.4]], sleep: 3.5, snore: [4.2, 5.9], go: 5.6, end: 7.4 }
};
export function createYomu(g, data, kinjiro) {
  const v = { t: -1, kind: '', flips: [], waking: false }, cues = createCues(v), k = kinjiro.v, Y = YOMU, s = g.state;
  let down = 0, slept = false;
  const say = () => { const first = !s.is('caughtOnce'); s.set('caughtOnce'); g.say(v.kind === 'doze' ? T.caughtDoze : first ? T.caughtFirst : s.has('page') ? T.caughtAgainPage : T.caughtAgain); };
  const back = () => { k.show = null; g.zoom = 1; g.whisper(''); Object.assign(g.player, { ...data.safe, pitch: 0, vx: 0, vz: 0 }); kinjiro.reset(); };
  function finish() {
    if (v.waking) return; v.waking = true; v.flips = [];
    if (v.kind === 'doze') { cues.start([]); g.veilOver(() => { back(); v.t = -1; g.showEnd(); g.after(0.5, say); }); return; }
    g.lid = 1; back(); cues.start([[Y.wake, () => { v.t = -1; g.lid = 0; g.showEnd(); say(); }]]);
  }
  return {
    v,
    run() {
      const [x, z] = Y.at; v.kind = k.caught === 1 ? 'long' : k.caught === 3 ? 'doze' : 'short';
      g.grab('kinjiro', { x: k.x, z: k.z, up: -0.12 }, () => g.miseba({ x: x + Y.far, z: z - 0.06, yaw: Math.PI / 2, pitch: 0.02 }, () => {
        const K = Y[v.kind], words = T.yomu[v.kind]; down = 0; v.waking = false; slept = false; v.flips = K.flips; g.whisper('');
        Object.assign(k, { mode: 'show', x, z, yaw: Math.PI / 2, glow: v.kind === 'long' ? 1 : 0.3, show: { y: 0, nod: 0, smile: false } });
        g.skipShow = () => { if (v.t > 1 && !v.waking) finish(); };
        cues.start([
          [K.ask, () => g.whisper(words[0])], ...K.flips.map(q => [q, () => g.sound('page')]),
          ...K.read.map((q, i) => [q, () => { g.sound('yomu', { slow: 1 + i * 0.12 }); if (v.kind === 'long') g.whisper(words[i + 1]); }]),
          ...(K.snore || []).map((q, i) => [q, () => { g.sound('ibiki'); if (!i) g.whisper(words[1]); }]), K.go && [K.go, () => g.whisper(words[2])],
          [K.end, finish]
        ]);
      }));
    },
    update(dt) {
      if (!cues.update(dt)) return; const t = v.t, K = Y[v.kind];
      if (v.waking) { if (v.kind !== 'doze') g.lid = 1 - soft((t - 0.4) / 1.1); return; }
      const q = soft((t - K.near[0]) / (K.near[1] - K.near[0])); const [tilt, close] = K.look || [0.45, 0.48]; g.player.pitch -= tilt * (q - down); down = q; g.zoom = 1 - close * q; g.lid = along(K.lids, t);
      if (v.kind === 'long' && t > K.ask) k.glow = Math.max(0.2, k.glow - dt * 1.3);
      if (K.nod) { k.show.nod = along(K.nod, t); if (t > 2.6) k.glow = Math.max(0, k.glow - dt); if (t > K.sleep && !slept) { slept = true; k.show.smile = true; } }
    }
  };
}
