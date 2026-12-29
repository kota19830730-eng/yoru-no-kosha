// 朝の 答え合わせの 3D（だんどりは core/asa.js の steps、数字は core/movie.js の v）。cast.js と 同じ 口（lamp・update・dispose）で、main.js の play が さしかえる。
import * as THREE from 'three';
import * as TX from './textures.js';
import * as M from './moves.js';
import { batch } from './builder.js';
import { makeKinjiro, makeStatue, makeWatcher } from './figures.js';
import { poseable } from './statuepose.js';
import { heta } from './statue.js';
import { makeKid } from './kid.js';
import { byePose } from './wavearm.js';
import { CLASS } from './pupils.js';
import { write } from './ink.js';
import { wear } from './clay.js';
import { createSoto, canvas, GROUND } from './asasoto.js';
import { createGenkan, STAND } from './asagenkan.js';
import { OUT, ASA } from '../core/asa.js';
import { CFG } from '../config.js';
import { T } from '../text/ja.js';

const { sin, cos, PI, min, max, abs, floor: down } = Math, W = PI / 2, soft = M.soft, mix = M.mix, NIGHT = CFG.fog.color, MORN = 0xdfe7ea;
const wrap = a => Math.atan2(sin(a), cos(a)), HELLO = { side: 0, big: 0.4, elbow: [0.78, -0.3, 0.5], hand: [0.2, 1, -0.38] };

export function createAsaView(scene, lights, options, sound, id, load) {
  const trash = [], keep = o => { trash.push(o); return o; }, floor = load(ASA[id].floor), root = new THREE.Group(); scene.add(root);
  const mesh = (g, m, x = 0, y = 0, z = 0, to = root) => { const q = new THREE.Mesh(keep(g), m); q.position.set(x, y, z); to.add(q); return q; }, group = (x = 0, y = 0, z = 0, to = root) => { const g = new THREE.Group(); g.position.set(x, y, z); to.add(g); return g; };
  const lam = o => keep(new THREE.MeshLambertMaterial(o)), paint = lam({ vertexColors: true }), tex = (w, h, f) => canvas(keep, w, h, f);
  const old = floor.root.getObjectByName('outside'), beams = [], walls = [], clean = keep(TX.surfaces.wall(true));
  floor.root.traverse(o => { const m = o.material; if (m && m.vertexColors && m.blending === THREE.AdditiveBlending) beams.push(m); if (o.name === 'wall') walls.push({ m, day: clean, night: m.map }); });
  const soto = createSoto(keep, root, id === 'kinjiro' ? { gy: 0, cx: OUT[0], z0: OUT[2] } : { gy: GROUND[ASA[id].floor] });

  // 子ども。way＝[x, z] の 道を start 秒から speed で 歩いて（走って）、ついたら face を 向く
  const child = (i, way, { start = 0, speed = 1.1, face = 0, bag = true, y = 0 } = {}) => {
    const o = { ...CLASS[i], seed: i * 3.7 }; if (!bag) o.bag = undefined; const k = makeKid(keep, o), g = k.root, b = k.bones; root.add(g); const s = mesh(new THREE.PlaneGeometry(0.62, 0.5), soto.dark, 0.05, 0.014, 0, g); s.rotation.x = -W; s.renderOrder = 2;
    const len = way.slice(1).map((p, n) => Math.hypot(p[0] - way[n][0], p[1] - way[n][1])), sum = len.reduce((a, c) => a + c, 0); let yaw = null, move = 0, was = 0;
    return { k, g, get there() { return was >= sum - 0.01; }, live(t, talk, look = [0, 0]) {
      const d = min(sum, max(0, t - start) * speed), go = d < sum && d > 0 ? 1 : 0; let n = 0, r = d; while (n < len.length - 1 && r > len[n]) r -= len[n++]; const a = way[n], c = way[min(n + 1, way.length - 1)], u = len.length ? r / len[n] : 0; g.position.set(mix(a[0], c[0], u), y, mix(a[1], c[1], u));
      const want = d < sum - 0.12 ? Math.atan2(c[0] - a[0], c[1] - a[1]) : face; if (yaw === null || d < was) yaw = want; yaw += wrap(want - yaw) * 0.14; g.rotation.y = yaw; was = d; move += (go - move) * 0.2; const run = speed > 2, p = d * (run ? 4.6 : 6.2), S = sin(p) * move, w = run ? 0.95 : 0.5;
      for (const q of [0, 1]) { const f = q ? S : -S; k.leg(q, f * w + (run ? 0.12 * move : 0), max(0, -f) * w * 1.3 + 0.05 + (run ? 0.3 * move : 0)); k.arm(q, -f * w * 0.9 + 0.05, 0.16, 0.2 + (run ? 1.0 * move : 0)); }
      b.hips.position.y = 0.6 + abs(cos(p)) * (run ? 0.045 : 0.018) * move; b.hips.rotation.z = sin(t * 0.8 + i) * 0.012; b.chest.rotation.set(0.03 + sin(t * 1.6 + i) * 0.01 + (run ? 0.16 * move : 0), S * 0.1, 0); b.head.rotation.set(look[0] * (1 - move), look[1] * (1 - move) + sin(t * 0.7 + i) * 0.06, talk ? sin(t * 5) * 0.03 : 0);
      k.u.uOpen.value = talk ? 0.25 + 0.75 * abs(sin(t * 8.5) * sin(t * 3.1 + 1)) : 0.15; k.u.uBlink.value = sin(t * 1.2 + i) > 0.985 ? 1 : 0.1; k.u.uHappy.value = 0.35;
    }, hello(w, t) { if (w > 0) k.wave(0, min(1, w * 5), byePose(HELLO, w, t * 9)); } };
  };

  const act = {
    // ---- 1階：夜は げんかんを 歩いて くる。朝は 外の 台の 上。見ていない すきに こちらを 見て、うなずく
    kinjiro() {
      const k = makeKinjiro(keep); root.add(k.root); const o = group(...OUT); createGenkan(keep, o, soto); const at = (x, z) => [OUT[0] + x, OUT[2] + z];
      const a = child(0, [at(-5.2, 5.6), at(-3.9, 4.9), at(-2.75, 4.35)], { start: 0.1, speed: 1.35, face: PI - 1.25, y: 0.024 }), b = child(1, [at(6.4, 5.2), at(3.45, 4.15)], { start: 0.2, speed: 1.7, face: PI + 0.8, y: 0.024 }), c = child(3, [at(9, 6.4), at(4.6, 5.6), at(0.2, 5.9), at(-2.3, 3.2), at(-2.3, 1.2)], { start: 5.2, speed: 3.2, y: 0.03 }); let step = -1;
      return {
        day(on) { floor.root.visible = !on; o.visible = a.g.visible = b.g.visible = c.g.visible = on; k.smile.visible = on; k.stern.visible = !on; for (const e of k.eyes) e.visible = !on; k.halo.opacity = on ? 0 : 0.6; k.glow.color.set(on ? 0 : 0xffd98a); step = -1; },
        update(dt, t, v) {
          if (!v.day) { const p = t / 1.05, n = down(p); k.root.position.set(26, 0, min(-1.8 + 0.5 * (n + soft((p - n) * 1.5)), -0.45)); k.root.rotation.y = 0; k.pose(M.KIN.read, M.stomp(p), dt, 1.3); if (n !== step) { step = n; sound('stomp', { near: 1, vol: 0.9 }); } return; }
          k.root.position.set(OUT[0] + STAND[0], STAND[1], OUT[2] + STAND[2]); k.root.rotation.y = -0.3; const wink = v.wink * soft(1); k.pose({ hx: mix(0.42, -0.02, wink) + sin(PI * min(1, max(0, (v.wink - 0.6) / 0.4))) * 0.2, hy: -0.35 * wink }, {}, dt, 1.2);
          a.live(t, v.who === 'a', [-0.22, 0]); b.live(t, false, [-0.22, 0]); c.live(t, false); c.g.visible = !c.there; a.hello(soft((t - 2) / 0.5) * (1 - soft((t - 5.4) / 0.6)), t);
        } };
    },
    // ---- 2階：見て いない すきに 近づく 石こうの 人。朝は ぼうしを かぶった お手本。絵を 見ている あいだに、首だけ こちらへ
    statue() {
      const man = makeStatue(keep), P = poseable(keep, man), g = man.root; root.add(g);
      const E = group(5.3, 0, 0.75), b = batch(); E.rotation.y = W - 0.45; for (const x of [-0.27, 0.24]) b.box([x, 0, -0.03, x + 0.035, 1.55, 0.005], 0x8a6644); b.box([-0.33, 0.66, -0.01, 0.33, 0.7, 0.09], 0x8a6644).box([-0.27, 1.42, -0.03, 0.27, 1.46, 0], 0x8a6644).box([-0.29, 0.7, 0, 0.29, 1.42, 0.016], 0xa98659).box([-0.25, 0.7, 0.03, -0.17, 0.712, 0.045], 0x23211f).box([0.05, 0.7, 0.03, 0.16, 0.712, 0.045], 0x23211f); mesh(b.build(), paint, 0, 0, 0, E);
      const leg = mesh(batch().box([-0.018, 0, -0.018, 0.018, 1.5, 0.018], 0x7a5838).build(), paint, 0, 0, -0.5, E); leg.rotation.x = 0.32; mesh(new THREE.PlaneGeometry(0.5, 0.625), lam({ map: tex(512, 640, heta) }), 0, 1.05, 0.02, E);
      const hat = group(0, 0.165, -0.01, man.head), yel = lam({ color: 0xe3b233, side: THREE.DoubleSide }); hat.rotation.x = -0.12; mesh(new THREE.SphereGeometry(0.15, 28, 14, 0, 7, 0, W), yel, 0, 0, 0, hat).scale.set(1, 0.8, 1.12); mesh(new THREE.CylinderGeometry(0.15, 0.235, 0.035, 36, 1, true), yel, 0, -0.012, 0.01, hat); mesh(new THREE.CylinderGeometry(0.153, 0.155, 0.026, 36, 1, true), lam({ color: 0x2f4f86 }), 0, 0.012, 0, hat).scale.z = 1.1;
      const kid = child(8, [[7.6, 2.5], [5.9, 2.35]], { start: 0.1, speed: 1.3, face: -2.2, bag: false }), run = child(4, [[10.5, 2.4], [7, 2.55], [4.4, 2.45], [0.6, 1.5]], { start: 3.2, speed: 3 });
      return {
        day(on) { E.visible = kid.g.visible = run.g.visible = hat.visible = on; },
        update(dt, t, v) {
          const near = v.near > 0, turn = P.set(v.day ? 'back' : near ? 'reach' : 'over'); g.position.set(near && !v.day ? 6.5 : 4, 0, 1.5); g.rotation.y = v.day ? W - 0.25 : W + turn; if (v.day) man.head.rotation.set(mix(0.42, 0.02, v.wink), mix(0, 0.3, v.wink), mix(0.05, -0.2, v.wink), 'YXZ');
          kid.live(t, v.who === 'b', [-0.1, 0.2]); const w = soft((t - 1.3) / 0.5) * (1 - soft((t - 5) / 0.6)); if (w > 0) kid.k.arm(0, 1.15 * w + 0.05, 0.2, 0.2); run.live(t, false); run.g.visible = t > 3.2 && !run.there;
        } };
    },
    // ---- 3階：見まわりの かげ。朝は がくげい会の マント。子が 行って しまうと、手を ふる
    kage() {
      const w = makeWatcher(keep), g = w.root; root.add(g); g.position.set(6.3, 0, 0.75);
      const rack = mesh(batch().box([-0.02, 0, -0.16, 0.02, 2.2, -0.12], 0x7a5434).box([-0.3, 0, -0.16, 0.3, 0.05, -0.12], 0x7a5434).box([-0.02, 0, -0.42, 0.02, 0.05, 0.14], 0x7a5434).box([-0.17, 2.12, -0.17, 0.17, 2.16, -0.11], 0x7a5434).build(), paint, 6.3, 0, 0.75); rack.rotation.y = 0.9;
      // がくげい会の 箱：星の つえ・金の かんむり・ぬの・本
      const box = group(7.15, 0, 0.42), put = (geo, m, x = 0, y = 0, z = 0) => mesh(geo, m, x, y, z, box), KRAFT = 0xb08a5c; box.rotation.y = 0.5;
      put(batch().box([-0.32, 0, 0.205, 0.32, 0.42, 0.22], KRAFT).box([-0.32, 0, -0.22, 0.32, 0.42, -0.205], KRAFT).box([-0.32, 0, -0.205, -0.305, 0.42, 0.205], 0x9a7850).box([0.305, 0, -0.205, 0.32, 0.42, 0.205], 0x9a7850).box([-0.305, 0.2, -0.2, 0.305, 0.3, 0.2], 0x6a4a34).box([-0.012, 0.3, -0.05, 0.012, 0.8, -0.026], 0xe8e2d2).box([0.12, 0.28, -0.14, 0.25, 0.5, -0.1], 0x8c2f28).box([0.125, 0.285, -0.1, 0.25, 0.495, -0.07], 0xe9dfc4).build(), paint);
      for (const s of [1, -1]) { const f = put(new THREE.PlaneGeometry(0.64, 0.17), lam({ color: 0xc09a6a, side: THREE.DoubleSide }), 0, 0.36, s * 0.28); f.rotation.x = -s * 0.6; }
      const crown = put(new THREE.CylinderGeometry(0.095, 0.08, 0.07, 28, 1, true), keep(new THREE.MeshPhongMaterial({ color: 0xd9a82f, specular: 0xfff0b0, shininess: 60, side: THREE.DoubleSide })), -0.18, 0.44, -0.02); crown.rotation.set(0.3, 0, 0.25); for (let i = 0; i < 7; i++) mesh(new THREE.ConeGeometry(0.026, 0.06, 4), crown.material, cos(i * PI * 2 / 7) * 0.092, 0.06, sin(i * PI * 2 / 7) * 0.092, crown);
      put(new THREE.SphereGeometry(0.13, 24, 12), lam({ color: 0x3f6f8c }), 0.02, 0.34, 0.08).scale.set(1.5, 0.6, 0.8);
      const st = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * PI / 5, q = i % 2 ? 0.05 : 0.115; st[i ? 'lineTo' : 'moveTo'](sin(a) * q, cos(a) * q); } put(new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: false }), lam({ color: 0xe8b52c }), 0, 0.86, -0.048);
      put(new THREE.PlaneGeometry(0.5, 0.172), lam({ map: tex(640, 220, (c, a, h) => { c.fillStyle = '#f3ead2'; c.fillRect(0, 0, a, h); c.strokeStyle = '#b9472f'; c.lineWidth = 12; c.strokeRect(14, 14, a - 28, h - 28); c.fillStyle = '#23262b'; write(c, T.asa.box, a / 2, h / 2, 108, { seed: 4, wild: 0.35 }); }) }), 0, 0.2, 0.223);
      const kid = child(0, [[3.2, 1.9], [5.6, 2.0]], { start: 0, speed: 1.5, face: 1.35 }), pal = child(2, [[0.8, 1.2], [4.6, 1.7]], { start: 0, speed: 1.5, face: 1.5 }); let n = -1, left = 0;
      return {
        day(on) { rack.visible = box.visible = kid.g.visible = pal.g.visible = on; n = -1; left = 0; },
        update(dt, t, v) {
          const bye = v.bye > 0, night = !v.day; w.set(1, night || bye ? t : 0); g.rotation.y = 0.95; w.lamp.visible = night; for (const f of w.face) f.visible = night; w.fist.visible = night; w.fingers.mesh.visible = night || bye;
          if (night) { w.pose(M.KAGE.look, { ...M.breathe(t, 1.4), a1c: sin(t * 5) * 0.16 }, dt); const q = down(t / 1.3); if (q !== n) { n = q; sound('keys', { vol: 0.8 }); } return; }
          w.pose(bye ? M.KAGE.bye : { lean: 0.02, hx: 0.22 }, bye ? { a1o: sin(t * 7) * 0.22, a1w: sin(t * 7) * 0.2 } : { side: sin(t * 1.1) * 0.012 }, dt, bye ? 1.2 : 9);
          kid.live(t, v.who === 'a', [-0.1, 0.35]); pal.live(t, false, [-0.15, 0.3]); const p = soft((t - 1.7) / 0.5) * (1 - soft((t - 4.6) / 0.6)); if (p > 0) kid.k.arm(1, 1.3 * p + 0.05, 0.25, 0.15); kid.g.visible = pal.g.visible = !bye;
        } };
    }
  }[id]();

  let time = 0, day = null;
  // 夜と 朝の 入れかえ（画面が まっ白な あいだに）
  const turn = on => {
    day = on; time = 0; wear.value = on ? 0.3 : 1; soto.root.visible = on; if (old) old.visible = !on; lights.set({ bright: options.bright, hand: !on }); if (on) scene.fog.density = CFG.fog.density * 0.12; scene.background.set(on ? MORN : NIGHT); scene.fog.color.copy(scene.background);
    for (const m of beams) m.color.setRGB(...(on ? [4.2, 2.35, 0.9] : [1, 1, 1])); for (const w of walls) w.m.map = on ? w.day : w.night; act.day(on);
  };
  turn(false);
  return { asa: true, maps: [],
    lamp: v => !v.day ? null : id === 'kinjiro' ? { x: OUT[0] - 2.5, y: 4.2, z: OUT[2] + 7.5, color: 0xffecc4, power: 16, distance: 18 } : { x: v.px - 1.6, y: 2.5, z: 1.4, color: 0xfff0d0, power: 7, distance: 12 },
    update(dt, v) { if (v.day > 0 !== day) turn(v.day > 0); time += dt; act.update(dt, time, v); if (day) soto.update(v.px, v.pz, time); },
    dispose() { wear.value = 1; for (const w of walls) w.m.map = w.night; root.removeFromParent(); for (const o of trash) o.dispose(); lights.set({ bright: options.bright, hand: false }); scene.background.set(NIGHT); scene.fog.color.set(NIGHT); }
  };
}
