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
    const m = makeGirl(keep, { glow: 2 }), step = M.koma(); let p = 0, low = false;
    return { root: m.root, fade: true, pose(v, k, time, dt, t, s, look) {
      m.set(k, time); m.flip = v.flip; if (m.root.shade) m.root.shade.visible = !v.flip && v.kind !== 'window'; if (k < 0.01) { p = 0; low = Math.random() < 0.6; return 0; }
      if (v.kind === 'window') { // まどに 手を ついて のぞく → 見つかると、りょう手で たたく
        const hit = s < 0 ? 0 : Math.exp(-s * 1.8), b = Math.sin(s * 15); const rise = (1 - soft(t / 2.6)) * (s < 0 ? 1 : 1 - soft(s / 0.09)), sink = soft((s - 0.72) / 0.3); // まどの 下から 頭が じわじわ 上がって くる。首は よこに たおれて いく
        m.pose(s < 0 ? { ...M.GIRL.glass, a1f: 0.4, a1w: 0, a1e: 0.5, hz: 0.30 + 0.75 * creak(t - 0.9, 2.6, 5) } : { ...M.GIRL.glass, lean: 0.34, hz: s < 0.3 ? -0.1 : -0.55 }, add(M.breathe(time), M.twitchLive(time, s < 0 ? 1 : 0), { a0f: b * 0.28 * hit, a1f: -b * 0.28 * hit, a0e: -b * 0.3 * hit, a1e: b * 0.3 * hit, side: b * 0.07 * hit, y: -0.5 * rise - 0.95 * sink }), dt, s < 0 ? 1 : 5); return 0;
      }
      if (v.kind === 'ceiling') { // さかさに ぶらさがって ゆれ、手を のばす
        m.hairTip.rotation.set(0, 0, Math.sin(t * 5.2 - 0.8) * 0.3 * Math.exp(-t)); m.hairTip.scale.set(1.12, -0.62, 1.12); m.pose({ ...M.GIRL.hang, a0e: 0.9 - 0.75 * soft((t - 0.25) / 0.5), a1e: 1.1 - 1.0 * soft((t - 0.4) / 0.5), hy: 0.5 * (1 - creak(t - 0.1, 0.5)) }, { side: Math.sin(t * 5.2) * 0.2 * Math.exp(-t * 0.9), a0o: Math.sin(t * 5.2 - 0.7) * 0.22, a1o: Math.sin(t * 5.2 - 1) * 0.2, l0f: Math.sin(t * 6) * 0.2, l1f: Math.sin(t * 6 + 2) * 0.2, a0c: Math.sin(t * 9) * 0.25, a1c: Math.sin(t * 9 + 1) * 0.25 }, dt); return 0;
      }
      if (v.kind === 'dash' && low) { p += dt * 8.5; m.pose({ ...M.GIRL.crawl, hy: clampTurn(look - v.yaw) * 0.95 }, M.crawlLive(p), dt, 3); return 0; } // 四つんばいで 横ぎり、顔だけ ずっと こちら
      if (v.kind === 'dash') { p += dt * 5.6; m.pose({ ...M.GIRL.run, hy: clampTurn(look - v.yaw) * soft((t - 0.05) / 0.15) }, M.runLive(p), dt, 2); return 0; }
      if (v.kind === 'dark') { const q = creak(t - 0.3, 0.66, 3), up = soft((t - 0.1) / 0.1); step(t < 0.95 ? 10 : 0, dt, d => { p += d * 2.4; m.pose(t < 0.3 ? { ...M.GIRL.stand, hx: 0.55 - 0.75 * up, hz: 0.1 + 0.55 * soft((t - 0.2) / 0.08) } : { ...M.GIRL.loom, hz: q > 0.6 ? -0.62 : 0.5 }, add(M.shiver(time, 0.9), { a0c: Math.sin(t * 8) * 0.2, a1c: Math.sin(t * 8 + 1) * 0.2, l0f: q < 1 ? 0.25 : 0 }), d, 6); }); return q * 0.66; } // うなだれて いて、顔を 上げ、カク、カク、カクと 3歩
      const q = s < 0 ? 0 : creak(s - 0.22, 0.5, 2); step(s < 0 ? 0 : 11, dt, d => m.pose(s < 0.2 ? { ...M.GIRL.peer, hz: s < 0 ? 0.5 : 0.95 } : { ...M.GIRL.reach, hz: 0.95 - 1.6 * creak(s - 0.2, 0.3, 2), a0c: 0.1, a1c: 0.2 }, s >= 0 && s < 0.2 ? null : add(M.breathe(time), M.shiver(time, q)), d, s < 0 ? 1.3 : 5)); return q * 0.42;
    } };
  },
  watcher: keep => {
    const m = makeWatcher(keep); let p = 0;
    return { root: m.root, fade: true, pose(v, k, time, dt, t, s, look) {
      m.set(k, time); if (k < 0.01) { p = 0; return 0; } if (v.kind === 'dash') { p += dt * 4; m.pose({ ...M.KAGE.walk, lean: 0.62, hx: -0.3, a0f: 0.9, a0o: 0.3, a1f: 0.7, a1e: 0.4, a1c: 0.3, hy: clampTurn(look - v.yaw) * 0.8 }, scale(M.trudge(p), 1.3), dt, 2); return 0; }
      p += dt * 2.4; const q = soft((t - 0.1) / 0.8); const grow = soft((t - 0.15) / 1.0); m.root.scale.y *= 0.72 + 0.44 * grow; m.pose(t < 0.35 ? { ...M.KAGE.walk, hx: 0.6, lean: 0.5 } : { ...M.KAGE.loom, hz: 0.22 - 0.7 * creak(t - 0.7, 0.3, 2) }, add(scale(M.trudge(p), 0.4 * (1 - q)), M.breathe(time, 1.5), { a1c: Math.sin(t * 7) * 0.2 }), dt, 2); return q * 0.5; /* うずくまった 所から、天じょうへ のびる */
    } };
  },
  // 石こうの 人は、見て いる あいだは うごかない。かっこうだけ 本人と おなじに
  statue: keep => { const m = makeStatue(keep), P = poseable(keep, m); let now = ''; return { root: m.root, pose(v) { const n = v.kind === 'behind' ? 'reach' : 'loom'; if (n !== now) P.set(now = n); return 0; } }; },
  // カクッ、カクッと うでが 上がる
  jintai: keep => { const m = makeJintai(keep); return { root: m.body, pose(v, k, time, dt, t, s) { if (k < 0.01) { m.rest(); return 0; } const u = v.kind === 'behind' ? s : t, q = u < 0 ? 0 : creak(u - 0.42, 0.55, 4), hy = Math.PI * (1 - (u < 0 ? 0 : creak(u - 0.06, 0.5, 6))); m.pose({ hz: 0.12 }, add(scale({ ...M.JIN.loom, hz: -0.55 }, q), M.jerks(time, 0.6), { hy }), dt, 3); /* 首が うしろ前。カカカカッと まわって こちらを 向く */ return 0; } }; }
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
