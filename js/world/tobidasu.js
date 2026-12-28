// ロッカーから とび出す 子（1階）と、うしろに 立つ 子（2階）の 見せ方。mysteries/tobidasu.js の v を 見る だけ。
import { makeGirl } from './figures.js';
import * as M from './moves.js';

export function tobidasuView(game, keep, root) {
  const { ban, hita } = game.mysteries, v = (ban || hita).v, m = makeGirl(keep, { glow: ban ? 2.4 : 2 }); root.add(m.root); let k = 0, time = 0, p = 0, since = 0, x = v.x, z = v.z;
  return dt => {
    time += dt; k += ((v.show ? 1 : 0) - k) * Math.min(1, dt * (v.show ? (ban ? 40 : 14) : ban ? 7 : 4)); m.set(k, time); if (k < 0.01) { p = since = 0; x = v.x; z = v.z; return; }
    since += dt; m.root.position.set(v.x, 0, v.z); m.root.rotation.y = v.yaw;
    if (ban) { // とび出す：りょう手を 上げて とびかかる → 「ひっ！」と のけぞる → ふりかえりながら 走って にげる
      const hop = !v.run && v.t > 0.5 ? Math.max(0, Math.sin((v.t - 0.5) * 9)) * Math.exp(-(v.t - 0.5) * 4) * 0.17 : !v.run ? Math.max(0, Math.sin(Math.min(1, v.t / 0.26) * Math.PI)) * 0.16 : 0; m.root.position.y = hop; if (v.run) p += Math.min(0.2, Math.hypot(v.x - x, v.z - z)) / 0.52; x = v.x; z = v.z;
      const back = v.run ? Math.sin(Math.min(1, (v.t - 1.2) / 1) * Math.PI) * 1.1 * Math.sign(Math.sin(Math.atan2(game.player.x - v.x, game.player.z - v.z) - v.yaw)) : 0;
      m.pose(v.run ? { ...M.GIRL.run, hy: back } : v.t < 0.5 ? M.GIRL.boo : M.GIRL.shock, v.run ? M.runLive(p, Math.min(1, (v.t - 1.2) * 6)) : v.t < 0.5 ? { a0c: Math.sin(time * 22) * 0.15, a1c: Math.sin(time * 22 + 1) * 0.15 } : add(M.shiver(time, 1.6), M.breathe(time)), dt, 3);
    } else { // のぞきこんで いる → 首を カクッと 反対へ かしげ、ゆっくり 手を のばす
      const u = v.t > 50 ? 9 : since, q = M.soft((u - 0.35) / 0.6); m.pose(u < 0.4 ? M.GIRL.peer : { ...M.blend(M.GIRL.peer, M.GIRL.reach, q * 0.75), hz: 0.5 - 0.85 * M.creak(u - 0.35, 0.5, 3) }, add(M.breathe(time), M.twitchLive(time, 0.5), { a0c: Math.sin(time * 6) * 0.18 * q }), dt, 1.5);
    }
  };
}
const { add } = M;
