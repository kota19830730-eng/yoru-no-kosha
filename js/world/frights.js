// びっくり演出の 見せ方（mysteries/frights.js の v を 見る だけ）。
import { aged } from './clay.js';
import { MEN } from './sozai.js';
import * as THREE from 'three';
import * as TX from './textures.js';
import { makeGirl, makeWatcher, wavingArm } from './figures.js';
import { kageView } from './tsukamaru.js';
import { batch } from './builder.js';
import * as M from './moves.js';
import { HAND_AT, CURTAIN } from '../mysteries/frights.js';

const { soft, mix, creak, add, scale, blend } = M, toward = (p, x, z) => Math.atan2(p.x - x, p.z - z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// つかまえる 瞬間：とどく 所（near）まで つめよる。もどり値＝[x, z, 0〜1]（ちがう 相手の ときは null）
export function lunge(game, who, x, z, near, from) { const q = game.grabbing; if (!q || q.who !== who) return null; const p = game.player, dx = x - p.x, dz = z - p.z, far = Math.hypot(dx, dz) || 1, d = mix(Math.max(near, Math.min(far, from)), near, soft(q.k * 1.35)); return [p.x + dx / far * d, p.z + dz / far * d, q.k]; }

// 3階：ろうかの おくの 人かげ。かみで 顔が 見えない。まどを 見ていて、気づくと 首だけ ギギッと こちらへ。近づくと びっくりして にげる。2周目は 手を ふる
export function girlView(game, keep, root) {
  const v = game.mysteries.girl.v, m = makeGirl(keep, { glow: 2.4 }), g = m.root; g.position.set(v.at[0], 0, v.at[1]); root.add(g); const bye = wavingArm(keep, m); let k = 0, time = 0, up = 0, seen = 0, gone = 0, p = 0; const step = M.koma(), OFF = 2.15;
  return dt => {
    time += dt; const run = !v.here && !v.wave && game.player.z > 0; k += ((v.here || (run && gone < 1) ? 1 : 0) - k) * Math.min(1, dt * (v.here ? 1.5 : run ? 3.2 : 7)); if (!v.here && k < 0.06) k = 0; m.set(k, time); if (!g.visible) return;
    const to = toward(game.player, g.position.x, g.position.z); seen = v.seen > 0 || v.wave ? seen + dt : 0;
    if (v.here && v.wave) { g.rotation.y = to; m.pose(M.GIRL.stand, M.breathe(time), dt); }
    else if (v.here) { // せなかを 向けて ゆらゆら → ピタッと 止まる → 首だけ 後ろまで ギギギッ → カクッと かしげる → 首は そのまま、体が コマ送りで ついて くる
      const still = seen > 0 && seen < 0.5, head = creak(seen - 0.5, 0.95, 5), snap = soft((seen - 1.75) / 0.09), body = creak(seen - 2.3, 1.5, 7), off = OFF * (1 - body), sway = seen > 0 ? 0 : 1;
      step(seen > 2.2 ? 9 : 0, dt, d => { g.rotation.y = to + off; m.pose({ ...M.GIRL.stand, hy: -off * head, hz: 0.18 - 0.1 * head + 0.66 * snap, hx: 0.12 - 0.3 * head, a0c: 0.45 - 0.5 * body, a1c: 0.6 - 0.7 * body, a0o: 0.22 * body, a1o: 0.22 * body }, still ? null : add(scale(M.breathe(time), sway), { side: Math.sin(time * 1.15) * 0.10 * sway, hipZ: Math.sin(time * 1.15 + 0.5) * 0.05 * sway }, M.twitchLive(time, seen > 1.9 ? 1 : 0)), d, seen > 0.5 && seen < 2.3 ? 3 : 1.4); });
    }
    else if (run) { gone += dt; const go = soft((gone - 0.16) / 0.25); p += dt * 5.2 * go; g.position.x -= dt * 2.9 * go; g.rotation.y += wrap(-Math.PI / 2 - g.rotation.y) * Math.min(1, dt * 11 * go); m.pose(gone < 0.2 ? M.GIRL.shock : M.GIRL.run, M.runLive(p, go), dt, 2); }
    else m.pose(M.GIRL.stand, null, dt);
    up = v.wave ? Math.min(1, up + dt / 0.6) : 0; bye(up, time * 8);
  };
}
// 2階：まどの 白い 手形
export function handView(game, keep, root) {
  const v = game.mysteries.hand.v, m = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.74, 0.5)), keep(new THREE.MeshBasicMaterial({ map: keep(TX.hands()), transparent: true, depthWrite: false, opacity: 0.8 }))); m.position.set(v.x, ...HAND_AT); m.rotation.y = Math.PI; m.renderOrder = 3; root.add(m);
  if (!v.bye) return () => { m.visible = v.shown; };
  // 2周目：1つの 手が バイバイ。ゆらした あとが うすく のこる。よこに ゆびで かいた にこにこ
  m.visible = false; const map = keep(TX.handBye()), hand = [0.26, 0.26, 0.85].map((o, i) => { const pivot = new THREE.Group(), h = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.4, 0.5)), keep(new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, opacity: o }))); h.position.y = 0.17; h.renderOrder = 3 + i; pivot.add(h); pivot.position.set(v.x, HAND_AT[0] - 0.17, HAND_AT[1]); pivot.rotation.set(0, Math.PI, [0.42, -0.42, 0][i]); root.add(pivot); return pivot; });
  const face = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.17, 0.17)), keep(new THREE.MeshBasicMaterial({ map: keep(TX.nikoniko()), transparent: true, depthWrite: false, opacity: 0.75 }))); face.position.set(v.x - 0.32, HAND_AT[0] - 0.14, HAND_AT[1]); face.rotation.y = Math.PI; face.renderOrder = 3; root.add(face); let time = 0;
  return dt => { time += dt; for (const h of [...hand, face]) h.visible = v.shown; hand[2].rotation.z = Math.sin(time * 5) * 0.4 * (0.35 + 0.65 * Math.max(0, Math.sin(time * 0.9))); };
}
// 1階：カーテン。左へ よせられて 開く
export function curtainView(game, keep, root, data) {
  const v = game.mysteries.curtain.v, C = CURTAIN, b = batch().cloth([0, 0.3, -0.035, C.n * C.w, 2.09, 0.065], 0xb4bfba, Math.round(C.n * C.w / 0.1));
  const m = new THREE.Mesh(keep(b.build()), keep(aged(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), { k: 0.15, men: MEN.cloth }))); m.position.set(C.x, 0, C.z); root.add(m); let time = 0;
  const cloth = data.things.find(t => t.id === 'hankachi'), h = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.26, 0.26)), keep(new THREE.MeshLambertMaterial({ map: keep(TX.hanky()) }))); h.rotation.set(-Math.PI / 2, 0, 0.5); h.position.set(5.24, 0.608, -5.16); root.add(h);
  return dt => { h.visible = !cloth.hidden && !cloth.gone; const k = 1 - (1 - v.k) ** 3; m.scale.x = 1 - k * 0.8; if (v.open) time += dt; m.rotation.x = v.open ? Math.sin(time * 7) * 0.07 * Math.max(0, 1 - time / 1.6) : 0; };
}
// 3階：見まわりの かげ。フードの 大きな 人と、手に さげた 小さな 明かり
export function patrolView(game, keep, root) {
  const v = game.mysteries.patrol.v, m = makeWatcher(keep), g = m.root; root.add(g);
  const lamp = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(TX.halo()), color: 0xffb35c, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0 }))); lamp.scale.set(1.3, 1.3, 1); lamp.position.set(0, -0.25, 0.06); lamp.renderOrder = 7; m.lamp.add(lamp); const caught = kageView(game, keep, m); let time = 0, old = v.x, lean = 0, face = Math.PI / 2;
  let step = 0, near = 0, mode = '', since = 0, tall = 0, turn0 = 0;
  return dt => {
    m.set(v.k, time += dt); if (!g.visible) { old = v.x; mode = ''; return; } if (mode !== v.mode) { mode = v.mode; since = 0; turn0 = g.rotation.y; } since += dt;
    const p = game.player, walk = v.mode === 'walk' ? 1 : 0, go = Math.abs(v.x - old), dir = Math.sign(v.x - old); old = v.x; lamp.material.opacity = v.k * (0.6 + Math.sin(time * 2.3) * 0.07); m.lamp.rotation.x = Math.sin(time * 3.1) * 0.05; if (caught(time, dt)) return;
    const q = lunge(game, 'patrol', v.x, v.z, 1.3, 3.4), leave = v.mode === 'gone' && !q, me = toward(p, q ? q[0] : v.x, q ? q[1] : v.z); if (go > 1e-5 && go < 1) face = dir * Math.PI / 2;
    // 歩くとき：体は すすむ むき、首だけ こちらを さがす。行って しまうとき：せなかを 向ける
    const owl = v.mode === 'look' && !q; // のぞく とき：体は そのまま、首だけ 先に まわる。それから 体が ゆっくり ついて くる
    const want = owl && since < 0.95 ? turn0 : q || v.mode === 'look' || v.mode === 'bye' ? me : leave ? me + Math.PI * 0.8 : face; g.rotation.y += wrap(want - g.rotation.y) * (v.k < 0.1 ? 1 : Math.min(1, dt * (q ? 14 : owl ? 1.5 : 4))); const neck = owl ? Math.max(-2.3, Math.min(2.3, wrap(me - g.rotation.y))) * creak(since - 0.12, 0.7, 4) : 0;
    tall += ((v.peek ? 0 : owl ? 1 : q ? 0.6 : 0) - tall) * Math.min(1, dt * (owl ? 0.75 : 2.5)); g.scale.set(1 - tall * 0.035, 1 + tall * 0.13, 1 - tall * 0.035); // じわじわと せが のびる
    lean += ((walk ? 1 : 0) - lean) * Math.min(1, dt * 5); near += ((v.peek ? 1 : 0) - near) * Math.min(1, dt * (v.peek ? 1.3 : 6)); const sink = soft(near); step += go < 1 ? go / 0.68 : 0; if (q) step += dt * 5; if (leave) step += dt * 1.6;
    g.position.set(q ? q[0] : v.x, -sink * 0.42, q ? q[1] : v.z); g.rotation.x = g.rotation.z = 0;
    const base = q ? M.KAGE.grab : v.mode === 'look' ? { ...(v.peek ? M.KAGE.peek : M.KAGE.look) } : v.mode === 'bye' && !q ? M.KAGE.bye : { ...M.KAGE.walk, hy: walk ? M.scan(time) : 0, hz: walk ? 0.16 * Math.sign(M.scan(time)) : 0 }; if (owl) { base.hy = neck; base.hz *= 1 - 2.3 * creak(since - 1.25, 0.3, 2); } // 首を カクカクッと 反対へ かしげる
    m.pose(base, add(M.breathe(time, 1.4), scale(M.trudge(step), q ? 0.8 : leave ? 0.7 : lean), v.mode === 'look' ? { a1c: Math.sin(time * 5) * 0.16, a1w: Math.sin(time * 2.3) * 0.12, a0f: Math.sin(time * 1.7) * 0.06 } : v.mode === 'bye' ? { a1o: Math.sin(time * 7) * 0.22, a1w: Math.sin(time * 7) * 0.2 } : {}), dt, q ? 2.6 : v.peek ? 0.5 : owl || walk ? 2.2 : 1);
  };
}
export { statueView } from './statue.js';
