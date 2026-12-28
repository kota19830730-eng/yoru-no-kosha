// ロッカーから とび出す 子（1階）と、うしろに 立つ 子（2階）の 見せ方。mysteries/tobidasu.js の v を 見る だけ。
import { makeGirl } from './figures.js';

export function tobidasuView(game, keep, root) {
  const { ban, hita } = game.mysteries, v = (ban || hita).v, m = makeGirl(keep, { glow: ban ? 2.4 : 2 }); root.add(m.root); let k = 0, time = 0, up = 0;
  return dt => {
    time += dt; k += ((v.show ? 1 : 0) - k) * Math.min(1, dt * (v.show ? (ban ? 40 : 14) : ban ? 7 : 4)); m.set(k, time); if (k < 0.01) { up = 0; return; }
    m.root.position.set(v.x, 0, v.z); m.root.rotation.y = v.yaw;
    if (ban) { // とび出す：両手を 上げて のけぞる → 走る
      up += ((v.run ? 0 : 1) - up) * Math.min(1, dt * 16); const hop = !v.run && v.t > 0.5 ? Math.max(0, Math.sin((v.t - 0.5) * 9)) * Math.exp(-(v.t - 0.5) * 4) * 0.14 : 0; m.root.position.y = hop; m.root.rotation.x = v.run ? 0.16 : 0;
      m.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(-2.2 * up + (v.run ? Math.sin(time * 19 + i * Math.PI) * 0.9 : 0), 0, s * (0.07 + 0.42 * up)); }); m.head.rotation.set(v.run ? 0.3 : -0.12, 0, 0.1 + (v.run ? 0 : Math.sin(time * 40) * 0.03 * up));
    } else { m.root.rotation.x = 0; m.head.rotation.set(0.14, 0, 0.24 + Math.sin(time * 0.8) * 0.03); }
  };
}
