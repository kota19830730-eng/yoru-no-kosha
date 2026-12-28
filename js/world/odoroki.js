// 遊ぶたびに かわる びっくりの 見せ方（mysteries/odoroki.js の v を 見る だけ）。くじで えらばれた 人だけ 作る。
import * as THREE from 'three';
import * as TX from './textures.js';
import { CFG } from '../config.js';
import { makeGirl, makeStatue, makeWatcher, makeJintai } from './figures.js';
import { poseable } from './statuepose.js';
import * as M from './moves.js';

const { add, soft, mix, scale, creak } = M, clampTurn = a => Math.max(-1.2, Math.min(1.2, Math.atan2(Math.sin(a), Math.cos(a))));
const BIG = 1.5; // 天じょうから 下がる 子の 大きさ（ユーザー「もう少し 大きく」）
// pose(v, こさ, 時こく, dt, t＝見えてから・s＝見つかってから の 秒, look＝こちらの むき)。もどり値＝こちらへ つめよる きょり
const MAKE = {
  girl: keep => {
    const m = makeGirl(keep, { glow: 2 }); let p = 0;
    return { root: m.root, fade: true, pose(v, k, time, dt, t, s, look) {
      m.set(k, time); m.flip = v.flip; if (m.root.shade) m.root.shade.visible = !v.flip && v.kind !== 'window'; if (k < 0.01) { p = 0; return 0; }
      if (v.kind === 'window') { // まどに 手を ついて のぞく → 見つかると、りょう手で たたく
        const hit = s < 0 ? 0 : Math.exp(-s * 1.8), b = Math.sin(s * 15); m.pose(s < 0 ? { ...M.GIRL.glass, a1f: 0.4, a1w: 0, a1e: 0.5, hz: 0.42 } : { ...M.GIRL.glass, lean: 0.32, hz: -0.2 }, add(M.breathe(time), M.twitchLive(time, s < 0 ? 1 : 0), { a0f: b * 0.28 * hit, a1f: -b * 0.28 * hit, a0e: -b * 0.3 * hit, a1e: b * 0.3 * hit, side: b * 0.07 * hit, y: 0 }), dt, s < 0 ? 0.6 : 3); return 0;
      }
      if (v.kind === 'ceiling') { // さかさに ぶらさがって ゆれ、手を のばす
        m.hairTip.rotation.set(0, 0, Math.sin(t * 5.2 - 0.8) * 0.3 * Math.exp(-t)); m.hairTip.scale.set(1.12, -0.62, 1.12); m.pose({ ...M.GIRL.hang, a0e: 0.9 - 0.75 * soft((t - 0.25) / 0.5), a1e: 1.1 - 1.0 * soft((t - 0.4) / 0.5), hy: 0.5 * (1 - creak(t - 0.1, 0.5)) }, { side: Math.sin(t * 5.2) * 0.2 * Math.exp(-t * 0.9), a0o: Math.sin(t * 5.2 - 0.7) * 0.22, a1o: Math.sin(t * 5.2 - 1) * 0.2, l0f: Math.sin(t * 6) * 0.2, l1f: Math.sin(t * 6 + 2) * 0.2, a0c: Math.sin(t * 9) * 0.25, a1c: Math.sin(t * 9 + 1) * 0.25 }, dt); return 0;
      }
      if (v.kind === 'dash') { p += dt * 5.6; m.pose({ ...M.GIRL.run, hy: clampTurn(look - v.yaw) * soft((t - 0.05) / 0.15) }, M.runLive(p), dt, 2); return 0; }
      if (v.kind === 'dark') { const q = soft((t - 0.12) / 0.75); p += dt * 2.4; m.pose(t < 0.1 ? M.GIRL.stand : M.GIRL.loom, add(scale(M.creepLive(p), 1 - soft((t - 0.8) / 0.3)), M.shiver(time, 0.8), { a0c: Math.sin(t * 8) * 0.2, a1c: Math.sin(t * 8 + 1) * 0.2 }), dt, 1.2); return q * 0.62; }
      const q = s < 0 ? 0 : soft((s - 0.12) / 0.6); m.pose(s < 0 ? M.GIRL.peer : { ...M.GIRL.reach, hz: 0.5 - 0.8 * creak(s, 0.45, 2) }, add(M.breathe(time), M.shiver(time, q)), dt, 1.3); return q * 0.4;
    } };
  },
  watcher: keep => {
    const m = makeWatcher(keep); let p = 0;
    return { root: m.root, fade: true, pose(v, k, time, dt, t, s, look) {
      m.set(k, time); if (k < 0.01) { p = 0; return 0; } if (v.kind === 'dash') { p += dt * 4; m.pose({ ...M.KAGE.walk, lean: 0.62, hx: -0.3, a0f: 0.9, a0o: 0.3, a1f: 0.7, a1e: 0.4, a1c: 0.3, hy: clampTurn(look - v.yaw) * 0.8 }, scale(M.trudge(p), 1.3), dt, 2); return 0; }
      p += dt * 2.4; const q = soft((t - 0.1) / 0.8); m.pose(t < 0.1 ? M.KAGE.walk : M.KAGE.loom, add(scale(M.trudge(p), 0.7 * (1 - q)), M.breathe(time, 1.5), { a1c: Math.sin(t * 7) * 0.2 }), dt, 1.2); return q * 0.5;
    } };
  },
  // 石こうの 人は、見て いる あいだは うごかない。かっこうだけ 本人と おなじに
  statue: keep => { const m = makeStatue(keep), P = poseable(keep, m); let now = ''; return { root: m.root, pose(v) { const n = v.kind === 'behind' ? 'reach' : 'loom'; if (n !== now) P.set(now = n); return 0; } }; },
  // カクッ、カクッと うでが 上がる
  jintai: keep => { const m = makeJintai(keep); return { root: m.body, pose(v, k, time, dt, t, s) { if (k < 0.01) { m.rest(); return 0; } const u = v.kind === 'behind' ? s : t, q = u < 0 ? 0 : creak(u - 0.08, 0.7, 4); m.pose({ hz: 0.5 }, add(scale({ ...M.JIN.loom, hz: -0.95 }, q), M.jerks(time, 0.5)), dt, 3); return 0; } }; }
};
export function odorokiView(game, keep, root) {
  const o = game.mysteries.odoroki, v = o.v, who = {}, use = k => o.cards.some(c => c.kind === k); let time = 0, k = 0, t = 0, s = -1;
  for (const n of o.whos) { who[n] = MAKE[n](keep); who[n].root.visible = false; root.add(who[n].root); }
  const prints = [], ink = use('hands') && keep(new THREE.MeshBasicMaterial({ map: keep(TX.hands()), transparent: true, depthWrite: false, opacity: 0.8 })); if (ink) { const g = keep(new THREE.PlaneGeometry(0.74, 0.5)); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(g, ink); m.rotation.set(0, Math.PI, [0.12, -0.2, 0.05][i]); m.renderOrder = 3; m.visible = false; root.add(m); prints.push(m); } }
  let ball = null; if (use('ball')) { ball = new THREE.Mesh(keep(new THREE.SphereGeometry(CFG.odoroki.ball, 24, 18)), keep(new THREE.MeshPhongMaterial({ map: keep(TX.temari()), specular: 0x333333, shininess: 12 }))); ball.rotation.order = 'ZXY'; ball.visible = false; root.add(ball); }
  return dt => {
    time += dt; const m = who[v.who];
    if (m) { const on = v.show && v.kind, p = game.player; if (on && k < 0.05) { t = 0; s = -1; } t += dt; if (on && v.seen) s = s < 0 ? 0 : s + dt; k = m.fade ? k + ((on ? 1 : 0) - k) * Math.min(1, dt * (on ? 14 : 8)) : on ? 1 : 0; if (on) { const big = v.flip ? BIG : 1; m.root.scale.setScalar(big); m.root.position.set(v.x, v.y + (big - 1) * 1.12, v.z); m.root.rotation.set(v.flip ? Math.PI : 0, v.flip ? -v.yaw + Math.PI : v.yaw, 0); } const look = Math.atan2(p.x - v.x, p.z - v.z), come = m.pose(v, k, time, dt, t, s, look); if (on && come) { const go = Math.min(come, Math.max(0, Math.hypot(p.x - v.x, p.z - v.z) - 1.05)); m.root.position.x += Math.sin(look) * go; m.root.position.z += Math.cos(look) * go; } m.root.visible = k > 0.01; }
    prints.forEach((q, i) => { q.visible = v.prints.length > i; if (q.visible) q.position.set(v.prints[i], 1.5 + [0.1, -0.05, 0.12][i], 2.982); });
    if (ball) { ball.visible = v.ball.on; ball.position.set(v.ball.x, CFG.odoroki.ball, v.ball.z); ball.rotation.z = -v.ball.roll; ball.rotation.x = 0.5; }
  };
}
