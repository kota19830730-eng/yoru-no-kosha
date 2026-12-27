// 遊ぶたびに かわる びっくりの 見せ方（mysteries/odoroki.js の v を 見る だけ）。くじで えらばれた 人だけ 作る。
import * as THREE from 'three';
import * as TX from './textures.js';
import { CFG } from '../config.js';
import { makeGirl, makeStatue, makeWatcher, makeJintai } from './figures.js';

const MAKE = {
  girl: keep => { const m = makeGirl(keep, { glow: 2 }); return { root: m.root, fade: true, pose(v, k, time) { m.set(k, time); const w = v.kind === 'window', d = v.kind === 'dash'; m.head.rotation.set(d ? 0.35 : 0.1, 0, v.flip ? 0.12 : 0.2); if (m.root.shade) m.root.shade.visible = !v.flip && !w; m.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.set(w ? -2.35 : v.flip ? -2.75 : d ? Math.sin(time * 16 + i * Math.PI) * 0.8 : 0, 0, s * (w ? 0.2 : 0.07)); }); } }; },
  watcher: keep => { const m = makeWatcher(keep); return { root: m.root, fade: true, pose(v, k, time) { m.set(k, time); } }; },
  statue: keep => { const m = makeStatue(keep); return { root: m.root, pose() { m.arms.forEach((a, i) => { a.rotation.x = -(1.35 - i * 0.22); }); m.head.rotation.set(0.12, 0, 0.13); } }; },
  jintai: keep => { const m = makeJintai(keep); m.head.rotation.z = 0.5; m.head.position.y = 1.47; return { root: m.body, pose() {} }; }
};
export function odorokiView(game, keep, root) {
  const o = game.mysteries.odoroki, v = o.v, who = {}, use = k => o.cards.some(c => c.kind === k); let time = 0, k = 0;
  for (const n of o.whos) { who[n] = MAKE[n](keep); who[n].root.visible = false; root.add(who[n].root); }
  const prints = [], ink = use('hands') && keep(new THREE.MeshBasicMaterial({ map: keep(TX.hands()), transparent: true, depthWrite: false, opacity: 0.8 })); if (ink) { const g = keep(new THREE.PlaneGeometry(0.74, 0.5)); for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(g, ink); m.rotation.set(0, Math.PI, [0.12, -0.2, 0.05][i]); m.renderOrder = 3; m.visible = false; root.add(m); prints.push(m); } }
  let ball = null; if (use('ball')) { ball = new THREE.Mesh(keep(new THREE.SphereGeometry(CFG.odoroki.ball, 24, 18)), keep(new THREE.MeshPhongMaterial({ map: keep(TX.temari()), specular: 0x333333, shininess: 12 }))); ball.rotation.order = 'ZXY'; ball.visible = false; root.add(ball); }
  return dt => {
    time += dt; const m = who[v.who];
    if (m) { const on = v.show && v.kind; k = m.fade ? k + ((on ? 1 : 0) - k) * Math.min(1, dt * (on ? 14 : 8)) : on ? 1 : 0; if (on) { m.root.position.set(v.x, v.y, v.z); m.root.rotation.set(v.flip ? Math.PI : 0, v.flip ? -v.yaw + Math.PI : v.yaw, 0); } m.pose(v, k, time); m.root.visible = k > 0.01; }
    prints.forEach((q, i) => { q.visible = v.prints.length > i; if (q.visible) q.position.set(v.prints[i], 1.5 + [0.1, -0.05, 0.12][i], 2.982); });
    if (ball) { ball.visible = v.ball.on; ball.position.set(v.ball.x, CFG.odoroki.ball, v.ball.z); ball.rotation.z = -v.ball.roll; ball.rotation.x = 0.5; }
  };
}
