// 七不思議 その6「あるく 石の きんじろう」。ろうかを 行ったり 来たりする。
// 前に 立つと 気づいて 追ってくる。へやの 中には 入れない。つかまっても ほけん室に もどるだけ。
// びっくり演出 OFF：追いつめず、近くに 来たら 止まって 待つ。
import { CFG } from '../config.js';
import { resolve } from '../core/collision.js';

const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const turnTo = (a, b, k) => a + Math.max(-k, Math.min(k, wrap(b - a)));

export function createKinjiro(g, data) {
  const s = g.state, K = { ...CFG.kinjiro, ...(g.state.is('hard') ? CFG.kinjiroHard : {}) }, P = g.player, area = data.kinjiro;
  // yaw 0＝南（+z）むき。mode：walk 歩く・chase 追う・still 台の 上。glow＝目の 明るさ（顔を 上げる）
  const v = { x: area.from, z: area.z, yaw: Math.PI / 2, mode: 'walk', stride: 0, glow: 0, caught: s.caught.kinjiro }; // ほかの 階へ 行っても 回数は のこる
  let to = area.to, rest = 0, step = 0, wait = 0;
  const outside = () => !g.hiding && (P.z > 0.1 || P.x > area.hall); // ろうかか げんかんに いる
  function still() { v.mode = 'still'; v.x = data.pedestal[0]; v.z = data.pedestal[2]; v.yaw = 0; v.glow = 0; }
  if (s.is('kinjiro')) still();

  function walk(dt, x, z, speed) {
    const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); if (d < 0.05) return true;
    const want = Math.atan2(dx, dz); v.yaw = turnTo(v.yaw, want, dt * 3.2);
    if (Math.abs(wrap(want - v.yaw)) > 0.9) return false; // まず むきを かえる
    const go = Math.min(d, speed * dt), q = { x: v.x + dx / d * go, z: v.z + dz / d * go }; resolve(q, 0.3, data.colliders);
    const moved = Math.hypot(q.x - v.x, q.z - v.z); v.x = q.x; v.z = q.z; v.stride += moved;
    if ((step += moved) > K.step) {
      step = 0; const px = v.x - P.x, pz = v.z - P.z, far = Math.hypot(px, pz) || 1;
      g.sound('stomp', { pan: Math.max(-0.8, Math.min(0.8, (px * Math.cos(P.yaw) - pz * Math.sin(P.yaw)) / far)), vol: Math.max(0.12, 1 - far / 15) });
    }
    return d < 0.1;
  }

  return {
    v, isSolved: () => s.is('kinjiro'), still,
    // つかまえた あと：ほけん室の とびらから はなれた ところへ
    reset() { v.x = s.has('page') ? 1 : area.to; v.z = area.z; to = s.has('page') ? 4 : area.from; v.yaw = s.has('page') ? Math.PI / 2 : -Math.PI / 2; v.mode = 'walk'; rest = step = 0; },
    // ページを ひろった：ここからは どこに いても 気づく。はじめは 西の とおくに いる
    wake() { v.x = area.near[0]; v.z = area.z; v.yaw = Math.PI / 2; v.mode = 'walk'; to = area.near[1]; rest = 0; },
    update(dt) {
      if (v.mode === 'still' || g.busy()) return;
      const dx = P.x - v.x, dz = P.z - v.z, far = Math.hypot(dx, dz), out = outside(), hunt = s.has('page'), scare = g.options.scare;
      // ロッカーに かくれた 子を さがす：前まで 来て、じっと して、あきらめて 行く
      if (scare && g.hiding && v.mode === 'chase') { v.mode = 'search'; wait = CFG.hide.wait; }
      if (v.mode === 'search') {
        if (!g.hiding) { v.mode = 'walk'; rest = 0; } else { v.glow += (1 - v.glow) * Math.min(1, dt * 4); if (walk(dt, P.x, 1.32, K.walk * 1.5)) { v.yaw = turnTo(v.yaw, Math.PI, dt * 3.2); if ((wait -= dt) < 0) { v.mode = 'walk'; rest = 0; const [a, b] = hunt ? area.near : [area.from, area.to]; to = Math.abs(P.x - a) > Math.abs(P.x - b) ? a : b; } } return; }
      }
      if (out && far < 9 && !s.is('metKinjiro')) { s.set('metKinjiro'); g.met(); return; }
      const front = (dx * Math.sin(v.yaw) + dz * Math.cos(v.yaw)) / (far || 1) > 0.55;
      if (scare) {
        if (out && far < K.touch) { s.caught.kinjiro = ++v.caught; g.caught(); return; }
        if (v.mode !== 'chase' && out && (hunt || (far < K.see && front))) { v.mode = 'chase'; if (!hunt) { g.sound('notice'); g.sound('koeMu', { wait: 0.3, vol: Math.max(0.45, 1 - far / 14) }); } }
        if (v.mode === 'chase' && (!out || (!hunt && far > K.lose))) { v.mode = 'walk'; rest = hunt ? 0 : 1.2; to = P.x > v.x ? area.from : area.to; }
      } else v.mode = hunt && out ? 'chase' : 'walk';
      v.glow += ((v.mode === 'chase' ? 1 : 0.2) - v.glow) * Math.min(1, dt * 4);
      if (v.mode === 'chase') {
        if (!scare && far < K.polite) { v.yaw = turnTo(v.yaw, Math.atan2(dx, dz), dt * 3.2); return; }
        walk(dt, P.x, P.z, scare ? Math.max(1, K.chase - v.caught * K.tired) : K.gentle); return; // つかまるほど ゆっくりに なる
      }
      if (!scare && out && far < K.polite && front) return; // どいてくれるまで 待つ
      if ((rest -= dt) > 0) return;
      // ページを もった 子が へやに いる あいだは、とびらから はなれて 待つ
      const [a, b] = !hunt ? [area.from, area.to] : P.x < 11 ? [1, 4] : area.near;
      if (to !== a && to !== b) to = Math.abs(v.x - a) < Math.abs(v.x - b) ? a : b;
      if (walk(dt, to, area.z, hunt ? 1.3 : K.walk)) { to = to === a ? b : a; rest = 1.3; }
    }
  };
}
