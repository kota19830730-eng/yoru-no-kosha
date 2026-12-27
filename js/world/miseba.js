// とけた 瞬間の 見せ場（ピアノの 音ぷ・はばたく 本・絵の おじぎ）。だんどりは mysteries の v を 見る だけ。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch } from './builder.js';

const soft = k => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a + (b - a) * k;

// ---- ピアノ：ひいた 音が 光る 音ぷに なって まい上がり、かべでは 大きな かげが おどる
export function notesView(game, keep, root, P) {
  const N = 21, v = game.mysteries.piano.v, map = keep(TX.notes()), o = new THREE.Object3D(), c = new THREE.Color(), HUE = [0xffd27a, 0xffb36b, 0x9fd0ff, 0xffe9b0, 0xb9f0d0], born = [];
  const sheets = [0, 1, 2].map(k => {
    const geo = () => { const g = keep(new THREE.PlaneGeometry(1, 1)), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setX(i, (uv.getX(i) + k) / 3); return g; };
    const make = mat => { const m = new THREE.InstancedMesh(geo(), keep(mat), N / 3); m.frustumCulled = false; m.visible = false; keep(m); root.add(m); return m; };
    const lit = make(new THREE.MeshBasicMaterial({ map, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); for (let i = 0; i < N / 3; i++) lit.setColorAt(i, c.setHex(0));
    const dark = make(new THREE.MeshBasicMaterial({ map, color: 0x05060a, transparent: true, opacity: 0.72, depthWrite: false })); lit.renderOrder = 3; return { lit, dark };
  });
  const wall = P.x - 3.55 + 0.1; let time = 0, end = 0;
  return dt => {
    if (!v.notes.length) { if (born.length) { born.length = 0; end = 0; for (const s of sheets) s.lit.visible = s.dark.visible = false; } return; }
    time += dt; while (born.length < Math.min(N, v.notes.length)) born.push(time); if (v.last) end += dt; // v.last＝さいごの 音まで ひいた
    if (end > 5) { for (const s of sheets) s.lit.visible = s.dark.visible = false; return; }
    for (const s of sheets) { s.lit.visible = s.dark.visible = true; s.lit.count = s.dark.count = 0; }
    born.forEach((b, n) => {
      const s = sheets[n % 3], j = s.lit.count++, t = time - b, up = soft(t / 2.2), a = n * 2.4 + time * 0.9, R = 0.45 + n % 4 * 0.2, go = soft((end - 1) / 3.2); s.dark.count++;
      const x0 = P.x0 + (P.from + v.notes[n] + 0.5) * P.w, y = mix(0.85, 1.75 + n % 5 * 0.16, up) + Math.sin(time * 2.6 + n) * 0.07 + go * 1.1, size = (0.2 + n % 3 * 0.05) * soft(t * 4) * (1 + go * 0.6);
      o.position.set(mix(x0, P.x + Math.cos(a) * R * 1.5, up), y, mix(P.z0 + 0.1, P.z + 0.1 + Math.sin(a) * R, up)); o.rotation.set(0, game.player.yaw, Math.sin(time * 3 + n * 1.7) * 0.35); o.scale.set(size, size, 1); o.updateMatrix(); s.lit.setMatrixAt(j, o.matrix);
      s.lit.setColorAt(j, c.setHex(HUE[n % 5]).multiplyScalar((1 - go) * (0.75 + 0.25 * Math.sin(time * 2 + n))));
      // かべの かげ：ぴょんぴょん はねながら 右へ 左へ
      const big = (0.56 + n % 3 * 0.12) * soft(t * 2.5) * (1 - go), row = n % 2; o.position.set(wall, (row ? 2.3 : 1.25) + Math.abs(Math.sin(time * 3.4 + n * 0.9)) * 0.2, P.z - 2.5 + (n * 0.62 + time * (row ? 0.22 : -0.22) + 50) % 5); o.rotation.set(0, Math.PI / 2, Math.sin(time * 3.4 + n) * 0.3); o.scale.set(big, big, 1); o.updateMatrix(); s.dark.setMatrixAt(j, o.matrix);
    });
    for (const s of sheets) { s.lit.instanceMatrix.needsUpdate = s.dark.instanceMatrix.needsUpdate = s.lit.instanceColor.needsUpdate = true; }
  };
}

// ---- 本だな：本が はばたいて とび出し、ぐるっと まわって、入り口の 門に なる
export function booksView(game, keep, root) {
  const N = 26, v = game.mysteries.shelf.v, C = [0x8a4038, 0x3f6480, 0x6e6e3c, 0x9a7a44, 0x57486a, 0x3f7362], 
    side = (q, w, y0, y1, z) => batch().box([Math.min(0, q * w), y0, -z, Math.max(0, q * w), y1, z]).build(), half = q => [side(q, 0.115, -0.006, 0.004, 0.085), side(q, 0.105, 0.004, 0.022, 0.077)]; // 表紙と 紙（q＝-1 左、1 右）
  const cover = keep(new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x15100c })), paper = keep(new THREE.MeshLambertMaterial({ color: 0xe9dfc2, emissive: 0x2c2718 })), wings = [-1, 1].flatMap(q => half(q).map((geo, k) => { const m = new THREE.InstancedMesh(keep(geo), k ? paper : cover, N); m.frustumCulled = false; m.visible = false; const c = new THREE.Color(); if (!k) for (let i = 0; i < N; i++) m.setColorAt(i, c.setHex(C[i * 5 % 6])); keep(m); root.add(m); return { m, q }; }));
  const body = new THREE.Object3D(), wing = new THREE.Object3D(); body.rotation.order = 'YXZ'; body.add(wing); const at = new THREE.Vector3(), was = Array.from({ length: N }, () => null), yaw = new Float32Array(N); let t = 0, bye = 0;
  return dt => {
    if (!v.fly) { if (t) { t = bye = 0; was.fill(null); for (const w of wings) w.m.visible = false; } return; }
    t += dt; if (v.bye) bye += dt; for (const w of wings) w.m.visible = bye < 4.5; if (bye > 4.5) return;
    for (let i = 0; i < N; i++) {
      const s = t - 0.3 - i * 0.075, out = soft(s / 0.9), ring = soft((t - 3.1 - i % 13 * 0.05) / 1.5), off = soft((bye - i * 0.07) / 2.3), shake = s < 0 && t > 0.05 ? Math.sin(t * 60 + i) * 0.006 : 0;
      const z0 = -4.05 + (i * 7 % N) / N * 1.0, y0 = [0.2, 0.7, 1.22, 1.7][i % 4], a = i * 0.7 + t * 1.9, k = i / (N - 1) * Math.PI; // まわる 円 → 門（半円）
      at.set(mix(11.8, 12.95 + Math.sin(a) * 0.5, out), mix(y0, 1.75 + Math.sin(a * 0.7 + i) * 0.42, out), mix(z0, -3.5 + Math.cos(a) * (0.75 + i % 3 * 0.18), out));
      at.x = mix(at.x, 12.35 + i % 2 * 0.12, ring); at.y = mix(at.y, 0.45 + Math.sin(k) * 1.85 + Math.sin(t * 2.2 + i) * 0.03, ring); at.z = mix(at.z, -3.55 + Math.cos(k) * 0.92, ring) + shake;
      at.x += off * 3.5; at.y += off * 1.5 + Math.sin(off * 3) * 0.2; // さいごは 天じょうの 暗がりへ
      const p = was[i] || (was[i] = at.clone()), dx = at.x - p.x, dz = at.z - p.z; if (Math.hypot(dx, dz) > 0.004) { const w = Math.atan2(-dx, -dz), d = Math.atan2(Math.sin(w - yaw[i]), Math.cos(w - yaw[i])); yaw[i] += d * Math.min(1, dt * 6); } p.copy(at);
      const face = mix(yaw[i], -Math.PI / 2, ring * (1 - off)), size = s < 0 ? 0.001 : (0.8 + i % 4 * 0.12) * Math.min(1, 0.5 + out) * (1 - soft((off - 0.6) / 0.4)), flap = out < 0.1 ? 1.35 : 0.35 + Math.sin(t * (ring > 0.9 && !bye ? 7 : 13) + i * 1.3) * 0.75;
      body.position.copy(at); body.rotation.set(0.25 + (1 - ring) * 0.15, face, 0); body.scale.setScalar(Math.max(0.001, size));
      for (const w of wings) { wing.rotation.z = w.q * flap; body.updateMatrixWorld(true); w.m.setMatrixAt(i, wing.matrixWorld); }
    }
    for (const w of wings) w.m.instanceMatrix.needsUpdate = true;
  };
}

// ---- 絵：4人が がくから 身を のりだして、そろって おじぎ（ぼうしの 人だけ すこし おくれる）
// bend(no)＝おじぎの ふかさ 0〜1。みんなの 絵は 暗く なった あいだに かく（v.bow が 0に なった とき）
export function bowView(data, game, keep, root, floor) {
  const v = game.mysteries.portraits.v, list = []; let ready = false;
  function build() {
    ready = true; data.decals.forEach((d, i) => {
      if (d.kind !== 'portrait' || d.no === 4) return; const { w, h, no } = d, [open, shut] = TX.cutout(no).map(keep), empty = keep(TX.decals.portrait({ no, blank: true, empty: true })), wallMat = floor.decals[i].material;
      const geo = keep(new THREE.PlaneGeometry(w, h, 1, 28)), mat = keep(new THREE.MeshLambertMaterial({ map: open, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, emissive: 0xffffff, emissiveMap: open, emissiveIntensity: 0 })), m = new THREE.Mesh(geo, mat); m.position.set(d.at[0] + 0.003, d.at[1], d.at[2]); m.rotation.y = Math.PI / 2; m.visible = false; root.add(m);
      list.push({ no, m, geo, mat, open, shut, empty, wallMat, full: wallMat.map, flat: Float32Array.from(geo.attributes.position.array), h });
    });
  }
  const depth = no => { const t = v.bow - 1.1 - (no === 3 ? 0.55 : 0); return t < 0 ? 0 : t < 0.9 ? soft(t / 0.9) : t < 2 ? 1 : 1 - soft((t - 2) / 1.1); };
  return { depth, update() {
    if (v.bow >= 0 && !ready) build(); if (!ready) return;
    for (const q of list) {
      const k = v.bow >= 0 ? depth(q.no) : 0, on = v.bow >= 0; if (q.m.visible !== on) { q.m.visible = on; q.wallMat.map = on ? q.empty : q.full; } if (!on) continue;
      const map = k > 0.02 ? q.shut : q.open; if (q.mat.map !== map) q.mat.map = q.mat.emissiveMap = map; q.mat.emissiveIntensity = 0.5 * soft(v.bow / 1) * soft((5.4 - v.bow) / 1);
      // 首の つけ根から 上を、まるく まげて 前へ たおす
      const p = q.geo.attributes.position, y0 = -q.h * 0.2, bendAt = q.h * 0.2, A = k * 0.95; for (let i = 0; i < p.count; i++) { const y = q.flat[i * 3 + 1], s = y - y0; if (s <= 0 || A < 0.001) { p.setXYZ(i, q.flat[i * 3], y, 0); continue; } const r = bendAt / A, c = Math.min(s, bendAt), th = c / r, rest = s - c; p.setXYZ(i, q.flat[i * 3] * (1 + Math.sin(th) * 0.3), y0 + (r * Math.sin(th) + rest * Math.cos(th)) * (1 + k * 0.25), (r * (1 - Math.cos(th)) + rest * Math.sin(th)) * (1 + k * 0.5)); } p.needsUpdate = true; q.geo.computeVertexNormals();
    }
  } };
}
