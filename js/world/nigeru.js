// 3階の 階だんと、見つかった 13だん目が にげだす 見せ場。だんどり（いつ 何が 起きるか）は mysteries/kaidan.js の v を 見る だけ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';
import { stairLabel } from '../mysteries/kaidan.js';

const cut = k => Math.max(0, Math.min(1, k)), soft = k => { const q = cut(k); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a + (b - a) * k;
const TREAD = 48, DIGIT = 4, STAND = 0.36, BIG = 1.35, EYE = 0.1; // 1だんの 点の 数・立った ときの まん中の 高さ・立つと 大きく なる・目の 大きさ

export function stairsView(data, game, keep, root, paint) {
  const S = data.stairs, v = game.mysteries.kaidan.v, F = S.fake, rest = S.n - F - 1, top = i => -(i + 1) * S.rise, tone = i => i % 2 ? 0x4e5558 : 0x596063;
  const mesh = (geo, mat, to = root) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };
  // ---- 本物の だん（にせの だんの ほか ぜんぶ）。あとで 1だんずつ つまる ので、点を 直に うごかす
  const real = [...Array(S.n).keys()].filter(i => i !== F), b = batch();
  for (const i of real) { const x = S.x + i * S.run; b.box([x, -2.3, S.z0, x + S.run, top(i), S.z1], tone(i)).box([x, top(i), S.z0, x + 0.045, top(i) + 0.004, S.z1], 0x2c3234); }
  b.box([S.x + S.n * S.run, -2.3, S.z0, S.end + 0.5, -S.n * S.rise, S.z1], 0x596063); const steps = mesh(b.build(), paint);
  // ---- チョークの 数字。lit＝光る ぶん
  const chalk = keep(new THREE.MeshLambertMaterial({ map: keep(TX.chalk()), transparent: true, depthWrite: false, emissive: 0xffffff, emissiveIntensity: 0.12 }));
  const digits = (list, y) => {
    const pos = [], uv = [], nor = [], idx = [];
    for (const i of list) { // 上から 見て、下りる人が 読める 向き
      const n = stairLabel(S, i) - 1; if (n < 0) continue;
      const x = S.x + i * S.run + 0.055, z = 1.5 + (i % 3 - 1) * 0.16, w = 0.2, e = 0.036, k = pos.length / 3, u = (n % 4) / 4, t = 1 - (((n / 4) | 0) + 1) / 3, h = y === undefined ? top(i) + 0.006 : y;
      pos.push(x, h, z - w / 2, x, h, z + w / 2, x + w, h, z + w / 2, x + w, h, z - w / 2); uv.push(u + 0.02, t + e, u + 0.23, t + e, u + 0.23, t + 1 / 3 - e, u + 0.02, t + 1 / 3 - e); nor.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0), 3)); g.setIndex(idx); return g;
  };
  const marks = mesh(digits(real), chalk), lit = mesh(marks.geometry, keep(new THREE.MeshBasicMaterial({ map: chalk.map, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); lit.position.y = 0.002; lit.visible = false; lit.renderOrder = 2;
  const len = S.n * S.run, rail = Math.hypot(len, S.n * S.rise);
  for (const z of [S.z0 + 0.06, S.z1 - 0.06]) { const m = mesh(new THREE.BoxGeometry(rail, 0.045, 0.045), keep(new THREE.MeshLambertMaterial({ color: 0x9a6b42 }))); m.position.set(S.x + len / 2, 0.8 - S.n * S.rise / 2, z); m.rotation.z = -Math.atan2(S.rise, S.run); }

  // k だん目（にせの だんより 下）を q だけ つめる
  const P0 = steps.geometry.attributes.position.array.slice(), D0 = marks.geometry.attributes.position.array.slice(), D1 = marks.geometry.attributes.position, S1 = steps.geometry.attributes.position, C1 = marks.geometry.attributes.color;
  const shift = (at, from, to, a, n) => { const k = at * 3; for (let i = k; i < k + n * 3; i += 3) { to.array[i] = from[i] - S.run * a; to.array[i + 1] = from[i + 1] + S.rise * a; } };
  const close = q => { for (let j = 0; j <= rest; j++) { const a = q(j), i = F + j; shift(i * TREAD, P0, S1, a, j < rest ? TREAD : 24); if (j < rest) shift(i * DIGIT, D0, D1, a, DIGIT); } S1.needsUpdate = D1.needsUpdate = true; };

  // ---- にせの だん。ふだんは ただの だん。中みは：うすい 板（上の 面が 顔）・目・足
  const one = new THREE.Group(), body = new THREE.Group(), hide = new THREE.Group(); root.add(one); one.add(body); body.add(hide);
  const skin = keep(new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x39434b, emissiveIntensity: 0 })); // にげる あいだだけ、暗がりでも 見えるように
  const slab = mesh(batch().box([-S.run / 2, -0.15, -0.5, S.run / 2, 0, 0.5], tone(F)).box([-S.run / 2, 0, -0.5, -S.run / 2 + 0.045, 0.004, 0.5], 0x2c3234).build(), skin, body), FULL = S.z1 - S.z0;
  const odd = S.odd ? mesh(digits([F], 0.006).translate(-(S.x + (F + 0.5) * S.run), 0, -1.5), chalk, body) : null; // むずかしい：この だんにも 数字
  const flat = (r, color, h, to) => { const m = mesh(new THREE.CircleGeometry(r, 28).rotateX(-Math.PI / 2), keep(new THREE.MeshBasicMaterial({ color })), to); m.position.y = h; return m; };
  const eyes = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(0.035, 0, s * 0.155); hide.add(e); flat(EYE * 1.16, 0x14171a, 0.007, e); flat(EYE, 0xe6e0cc, 0.009, e); const p = flat(EYE * 0.42, 0x14100e, 0.011, e); const g = flat(EYE * 0.12, 0xffffff, 0.013, p); g.position.set(0.012, 0.002, 0.012); return { e, p }; });
  const mouth = flat(0.026, 0x14100e, 0.008, hide); mouth.position.x = -0.102; mouth.position.z = 0;
  const legs = [-1, 1].map(s => { const l = new THREE.Group(); l.position.set(0.02, -0.14, s * 0.19); one.add(l); mesh(batch().box([-0.032, -0.2, -0.034, 0.032, 0.02, 0.034], 0x4e5558).box([-0.1, -0.22, -0.05, 0.05, -0.165, 0.05], 0x3a4145).build(), skin, l); return l; });

  // ---- 下の とびらの すきまから もれる 光
  const Y = -(S.n - 1) * S.rise, glow = (geo, map, color) => { const m = mesh(geo, keep(new THREE.MeshBasicMaterial({ ...(map ? { map: keep(map) } : {}), color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })), root); m.visible = false; return m; };
  const slit = glow(new THREE.PlaneGeometry(0.022, 1.84), null, 0xffe2ad); slit.rotation.y = -Math.PI / 2; slit.position.set(S.end - 0.16, Y + 0.93, 1.5);
  const haze = glow(new THREE.PlaneGeometry(1.3, 2.7), TX.halo(), 0xb07a3c); haze.rotation.y = -Math.PI / 2; haze.position.set(S.end - 0.17, Y + 0.95, 1.5);
  const beam = glow(new THREE.PlaneGeometry(2.6, 0.34), TX.beam(), 0xffb768); beam.rotation.x = -Math.PI / 2; beam.position.set(S.end - 1.46, Y + 0.012, 1.5);

  const X0 = S.x + (F + 0.5) * S.run, X1 = X0 + S.run, DOOR = S.end - 0.4, ground = x => -Math.min(S.n, Math.floor((x - S.x) / S.run) + 1) * S.rise;
  let done = false;
  const rest0 = () => { one.visible = true; one.position.set(X0, top(F), 1.5); one.rotation.set(0, 0, 0); one.scale.set(1, 1, 1); body.position.set(0, 0, 0); body.rotation.set(0, 0, 0); slab.scale.z = FULL; hide.visible = false; for (const l of legs) l.visible = false; };
  rest0();
  return time => {
    const light = o => { slit.visible = haze.visible = beam.visible = o > 0.01; const f = o * (0.94 + Math.sin(time * 1.7) * 0.06); slit.material.opacity = f; haze.material.opacity = f * 0.55; beam.material.opacity = f * 0.9; };
    if (v.m >= 1 && !(v.t >= 0)) { if (!done) { done = true; one.visible = lit.visible = false; close(() => 1); } light(1); return; }
    if (!(v.t >= 0)) return;
    const t = v.t, p = v.plan;
    // 数字：足音が ふんだ だんが ほんのり 光る → さいごに 1 から 12 まで ともる
    lit.visible = true;
    real.forEach((i, k) => {
      let a = 0; if (i > F && p.walk) { const s = t - (p.walk + (S.n - 1 - i) * p.pace); if (s > 0) a = Math.exp(-s * 2.6) * 0.55; }
      const s = t - (p.count + k * p.beat); if (s > 0) a = Math.max(a, (0.75 + 0.5 * Math.exp(-s * 5)) * (1 - soft((t - p.end) / 3)));
      for (let n = 0; n < 4; n++) C1.setXYZ(k * 4 + n, a, a * 0.86, a * 0.58);
    });
    C1.needsUpdate = true;
    // 下の だんが ガタン、ガタンと つまる（少し いきすぎて もどる）
    if (t > p.shut) close(j => { const s = (t - (j < rest ? p.shut + j * p.clank : p.slam)) / 0.17; return s <= 0 ? 0 : s >= 2 ? 1 : s < 1 ? s * s * 1.12 : 1 + 0.12 * (1 - soft(s - 1)); });
    light(soft((t - p.gone) / 0.8) * 0.45 + soft((t - p.count) / 1.6) * 0.55);

    // ---- にげる だん
    one.visible = t < p.gone; if (!one.visible) return;
    const open = p.slow ? soft((t - p.eyes) / 1.3) : cut((t - p.eyes) / 0.5) < 1 ? soft((t - p.eyes) / 0.14) * 0.28 : 0.28 + 0.72 * soft((t - p.eyes - 0.5) / 0.12); // ほそく 開いて、ぱちっ
    hide.visible = t > p.eyes; const e = t - p.eyes, wink = [1.62, 3.0].some(b => Math.abs(e - b) < 0.055) ? 0.08 : 1;
    const to = e < 0.85 ? [0, 0] : e < 1.2 ? [0, -1] : e < 1.58 ? [0, 1] : [-0.55, 0]; // ひだり・みぎ・こっち
    for (const q of eyes) { q.e.scale.x = Math.max(0.03, open * wink); const K = 0.35; q.p.position.x += (to[0] * 0.038 - q.p.position.x) * K; q.p.position.z += (to[1] * 0.036 - q.p.position.z) * K; }
    const shock = soft((e - 1.7) / 0.1); mouth.scale.setScalar(Math.max(0.001, shock)); if (odd) { odd.visible = t < p.eyes + 0.1; }
    // ギクッ → とび上がって 足が はえ、下の だんに 立つ
    const u = (t - p.up) / 0.55, tilt = soft(u * 1.15), shiver = (t > p.caught && t < p.up ? 0.007 : t > p.up + 0.55 && t < p.run ? 0.005 : 0) * Math.sin(time * 70);
    slab.scale.z = mix(FULL, 0.86, soft(u * 1.3)); body.rotation.z = tilt * Math.PI / 2; const far = soft((u - 0.1) / 0.9);
    for (const l of legs) { l.visible = u > 0.25; l.scale.y = soft((u - 0.25) / 0.5); l.rotation.z = 0; }
    const size = mix(1, BIG, far); skin.emissiveIntensity = far * 0.6;
    let x = mix(X0, X1, far), y = mix(top(F), top(F + 1) + STAND * BIG, far) + Math.sin(cut(u) * Math.PI) * 0.42, yaw = 0, wide = 1, thin = 1;
    if (t > p.run) { // トトトトッ
      const r = cut((t - p.run) / (p.door - p.run)), go = r * r * 0.45 + r * 0.55, beat = r * (rest + 3) * Math.PI; x = mix(X1, DOOR, go); yaw = soft((t - p.run) / 0.16) * Math.PI;
      const g0 = one.userData.g === undefined ? top(F + 1) : one.userData.g, g1 = ground(x); one.userData.g = g0 + (g1 - g0) * 0.4; y = one.userData.g + STAND * BIG + (r < 1 ? Math.abs(Math.sin(beat)) * 0.09 : 0);
      legs.forEach((l, i) => { l.rotation.z = r < 1 ? Math.sin(beat + i * Math.PI) * 0.95 : 0; });
      const d = t - p.door; if (d > 0) { // ゴンッ → ふりむく → うすく なって すきまへ
        thin = 1 - Math.sin(cut(d / 0.22) * Math.PI) * 0.45; x -= Math.sin(cut(d / 0.3) * Math.PI) * 0.1; yaw = Math.PI * (1 - soft((d - 0.32) / 0.16) + soft((d - 1.05) / 0.16)); wide = 1 - soft((d - 1.25) / 0.2) * 0.965; x += soft((d - 1.42) / 0.2) * 0.45;
      }
    }
    one.position.set(x, y, 1.5 + shiver); one.rotation.y = yaw; one.rotation.z = t > p.run && t < p.door ? Math.sin((t - p.run) * 26) * 0.05 : 0; one.scale.set(size * thin, size, size * wide);
  };
}
