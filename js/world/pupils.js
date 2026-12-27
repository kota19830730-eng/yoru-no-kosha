// 放課後と 朝の 教室に いる 子どもたち。絵本ふうの 小さな 体。1人＝6つの 部品（体・頭・うで2・足2）に まとめて 軽くする。
// どこで なにを して、どの 道で 帰るかは CLASS。うごきは core/movie.js の v（crowd・chase・leave・bye）を 見るだけ。
import * as THREE from 'three';

const col = new THREE.Color(), dummy = new THREE.Object3D();
// 色つきの 形を ためて 1つに する
function lump() {
  const pos = [], nor = [], tint = [];
  return {
    add(geo, hex, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1]) {
      const g = geo.index ? geo.toNonIndexed() : geo; dummy.position.set(x, y, z); dummy.rotation.set(rx, ry, rz); dummy.scale.set(sx, sy, sz); dummy.updateMatrix(); g.applyMatrix4(dummy.matrix);
      const p = g.attributes.position.array, n = g.attributes.normal.array; col.setHex(hex); for (let i = 0; i < p.length; i++) { pos.push(p[i]); nor.push(n[i]); } for (let i = 0; i < p.length; i += 3) tint.push(col.r, col.g, col.b); geo.dispose(); g.dispose(); return this;
    },
    build() { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', tint]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g; }
  };
}
const ball = (r, a = 20, b = 14) => new THREE.SphereGeometry(r, a, b), pill = (r, l) => new THREE.CapsuleGeometry(r, l, 5, 12), turned = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 20);
const slab = (w, h, d, r) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, Math.PI / 2); s.absarc(-x, y, r, Math.PI / 2, Math.PI); s.absarc(-x, -y, r, Math.PI, Math.PI * 1.5); s.absarc(x, -y, r, Math.PI * 1.5, Math.PI * 2); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 5 }); g.translate(0, 0, -d / 2); return g; };

const HIP = 0.56, SHOULDER = 0.94, HEAD = 1.15;
function body(o) {
  const b = lump(), low = o.skirt ? [[0.2, 0.4], [0.185, 0.47], [0.135, 0.6]] : [[0.02, 0.5], [0.125, 0.52], [0.13, 0.6]];
  b.add(turned(low), o.bottom, [0, 0, 0], [0, 0, 0], [1, 1, 0.82]);
  b.add(turned([[0.136, 0.57], [0.142, 0.6], [0.128, 0.72], [0.128, 0.86], [0.1, 0.95], [0.045, 0.99], [0.04, 1.0]]), o.top, [0, 0, 0], [0, 0, 0], [1, 1, 0.8]);
  if (o.stripe) for (const y of [0.68, 0.76, 0.84]) b.add(turned([[0.131, y - 0.014], [0.133, y], [0.131, y + 0.014]]), o.stripe, [0, 0, 0], [0, 0, 0], [1.01, 1, 0.82]);
  b.add(pill(0.04, 0.05), o.skin, [0, 1.01, 0]);
  if (o.bag) { // ランドセル
    b.add(slab(0.23, 0.27, 0.1, 0.03), o.bag, [0, 0.8, -0.18]); b.add(slab(0.235, 0.2, 0.012, 0.045), o.bag2, [0, 0.835, -0.25]); b.add(new THREE.BoxGeometry(0.045, 0.03, 0.012), 0xd9b45a, [0, 0.735, -0.262]);
    for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.115, 0.013, 6, 16, Math.PI), o.bag2, [s * 0.082, 0.84, -0.03], [0, -Math.PI / 2, 0], [1, 1.1, 1.6]);
  }
  return b.build();
}
function head(o) {
  const b = lump(), R = 0.142, h = o.hair; b.add(ball(R, 28, 20), o.skin, [0, 0, 0], [0, 0, 0], [1, 0.97, 0.95]);
  for (const s of [-1, 1]) {
    b.add(ball(0.03, 10, 8), o.skin, [s * 0.138, -0.012, -0.005], [0, 0, 0], [0.55, 1, 0.8]);
    b.add(ball(0.0145, 12, 10), 0x221a1a, [s * 0.05, -0.006, 0.1235], [0, 0, 0], [0.9, 1.35, 0.55]); b.add(ball(0.0045, 6, 5), 0xffffff, [s * 0.05 + 0.005, 0.004, 0.1325]);
    b.add(ball(0.022, 12, 8), o.cheek || 0xe59a84, [s * 0.082, -0.042, 0.103], [0, s * 0.62, 0], [1, 0.62, 0.22]);
    b.add(new THREE.BoxGeometry(0.03, 0.005, 0.006), h, [s * 0.05, 0.034, 0.129], [-0.2, s * 0.3, s * -0.12]);
  }
  b.add(ball(0.011, 8, 6), o.skin, [0, -0.03, 0.137]);
  if (o.laugh) b.add(ball(0.026, 14, 8), 0x8c3b36, [0, -0.064, 0.115], [0.35, 0, 0], [1, 0.72, 0.4]); else b.add(new THREE.TorusGeometry(0.026, 0.0042, 5, 12, 2.2), 0x8c3b36, [0, -0.05, 0.126], [0.3, 0, Math.PI + 0.47]);
  // かみ：うしろの かたまり＋前がみ
  b.add(new THREE.SphereGeometry(R * 1.09, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), h, [0, 0.012, -0.012], [-0.42, 0, 0], [1.02, 1.03, 1]);
  b.add(new THREE.SphereGeometry(R * 1.08, 28, 18, Math.PI, Math.PI, 0, Math.PI * (o.cut === 'short' ? 0.66 : 0.8)), h, [0, 0.008, -0.004], [0, 0, 0], [1.02, 1.02, 1]);
  for (const [x, t, l] of o.cut === 'short' ? [[-0.075, 0.5, 0.05], [-0.03, 0.25, 0.055], [0.02, -0.1, 0.06], [0.068, -0.45, 0.05]] : [[-0.088, 0.3, 0.06], [-0.045, 0.12, 0.062], [0, 0, 0.064], [0.045, -0.12, 0.062], [0.088, -0.3, 0.06]]) b.add(ball(0.034, 10, 8), h, [x, 0.072, 0.108 - x * x * 5], [-0.42, x * 3, t], [0.95, l / 0.042, 0.42]);
  if (o.cut === 'bob') for (const s of [-1, 1]) b.add(pill(0.034, 0.1), h, [s * 0.122, -0.045, 0.018], [0, 0, s * 0.06], [0.8, 1, 1.5]);
  if (o.cut === 'tail') { b.add(ball(0.03, 10, 8), o.tie, [0, 0.05, -0.165]); b.add(pill(0.042, 0.15), h, [0, -0.055, -0.2], [0.16, 0, 0]); }
  if (o.cut === 'twin') for (const s of [-1, 1]) { b.add(ball(0.024, 10, 8), o.tie, [s * 0.145, -0.05, -0.04]); b.add(pill(0.033, 0.12), h, [s * 0.168, -0.14, -0.035], [0, 0, s * 0.2]); }
  if (o.cap) { b.add(new THREE.SphereGeometry(R * 1.16, 28, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), o.cap, [0, 0.03, -0.008], [-0.12, 0, 0]); b.add(new THREE.CylinderGeometry(0.12, 0.13, 0.012, 24, 1, false, -1.1, 2.2), o.cap, [0, 0.058, 0.075], [0.16, 0, 0]); }
  return b.build();
}
const arm = o => lump().add(pill(0.043, 0.1), o.top, [0, -0.06, 0]).add(pill(0.031, 0.19), o.skin, [0, -0.19, 0.012], [-0.1, 0, 0]).add(ball(0.039, 12, 10), o.skin, [0, -0.318, 0.026]).build();
const leg = o => { const b = lump(); b.add(pill(0.047, 0.36), o.skin, [0, -0.24, 0]); if (!o.skirt) b.add(pill(0.066, 0.13), o.bottom, [0, -0.08, 0]); return b.add(pill(0.049, 0.1), o.sock || 0xf1ede2, [0, -0.42, 0]).add(ball(0.055, 14, 10), 0xf4f1e8, [0, -0.522, 0.03], [0, 0, 0], [0.95, 0.7, 1.6]).add(ball(0.05, 12, 8), o.toe || 0xc8463c, [0, -0.525, 0.075], [0, 0, 0], [0.98, 0.66, 0.9]).build(); };

const S1 = 0xf0c3a0, S2 = 0xe2ab84, S3 = 0xf5cfb0, OUT = [[3.82, -1.5], [3.12, -0.65], [3.1, 1.05], [7.6, 1.25], [12, 1.3]];
// at 立つ 所・face むき・act しぐさ・go どの あいずで 帰るか・late おくれ・path 帰り道（とびらまでは OUT）
const CLASS = [
  { at: [6.62, -3.5], face: 1.98, act: 'talk', go: 'bye', path: [[3.82, -3.5], ...OUT], skin: S1, hair: 0x2c1f1b, cut: 'twin', tie: 0xe8b13a, top: 0xe9c24a, bottom: 0x3f5f8c, skirt: true, bag: 0xb7382f, bag2: 0x962a24 },
  { at: [6.5, -4.98], face: 1.12, act: 'talk', go: 'bye', late: 0.12, path: [[3.82, -4.98], ...OUT], skin: S2, hair: 0x1d1716, cut: 'short', top: 0x4f8f6a, stripe: 0xe9e4d2, bottom: 0x3b4152, bag: 0x26304a, bag2: 0x1b2338, toe: 0x3f6fb0 },
  { at: [2.62, -4.55], face: -Math.PI / 2, act: 'write', go: 'leave', late: 0.3, path: [[2.62, -5.95], [3.82, -5.9], ...OUT], skin: S3, hair: 0x33231c, cut: 'tail', tie: 0xc8463c, top: 0xe7e2d4, bottom: 0x7b3f55, skirt: true },
  { at: [7.3, -6.42], run: true, go: 'chase', path: [[3.9, -6.35], [3.82, -4], ...OUT], skin: S2, hair: 0x1b1514, cut: 'short', cap: 0xd8b23c, top: 0xc9533f, bottom: 0x39506e, laugh: true, bag: 0x1f2226, bag2: 0x15171a, toe: 0x3f6fb0 },
  { at: [8.9, -6.42], run: true, go: 'chase', path: [[3.9, -6.35], [3.82, -4], ...OUT], skin: S1, hair: 0x241a17, cut: 'short', top: 0x4a86b8, bottom: 0x8a7350, laugh: true, bag: 0x5a3a26, bag2: 0x45291a, toe: 0x3f6fb0 },
  { at: [5.05, -6.35], face: 0.5, act: 'talk', go: 'leave', late: 0.1, path: [[3.9, -6.3], [3.82, -4], ...OUT], skin: S3, hair: 0x3a2820, cut: 'bob', top: 0xd98a9c, bottom: 0x56606e, skirt: true, bag: 0x8d7bb0, bag2: 0x725f98 },
  { at: [5.6, -6.1], face: -2.3, act: 'talk', go: 'leave', late: 0.2, path: [[5.1, -6.36], [3.9, -6.3], [3.82, -4], ...OUT], skin: S1, hair: 0x2a1c18, cut: 'tail', tie: 0x4a86b8, top: 0x8fb7a0, bottom: 0x6a4a3a, laugh: true, bag: 0xc06a4a, bag2: 0xa0533a },
  { at: [4.95, -2.05], face: 1.9, act: 'look', go: 'leave', late: 0, path: [[3.82, -2.02], ...OUT], skin: S2, hair: 0x1f1817, cut: 'short', top: 0xdedad0, stripe: 0x3f5f8c, bottom: 0x4a4436, bag: 0x2f5a50, bag2: 0x23453d, toe: 0x3f6fb0, notMorning: true },
  { at: [4.9, -3.36], face: 0.75, act: 'talk', go: 'leave', late: 0.04, path: [[3.82, -3.4], ...OUT], skin: S1, hair: 0x2b1d19, cut: 'bob', top: 0x7fa6c9, bottom: 0x8c4a4a, skirt: true, laugh: true, bag: 0xb7382f, bag2: 0x962a24 },
  { at: [5.35, -2.2], face: 2.75, act: 'talk', go: 'leave', late: 0.08, path: [[3.82, -2.02], ...OUT], skin: S3, hair: 0x35241d, cut: 'short', top: 0xd98a3c, bottom: 0x39506e, bag: 0x1f2226, bag2: 0x15171a, toe: 0x3f6fb0, notMorning: true },
  { at: [3.9, -5.35], face: -0.9, act: 'talk', go: 'leave', late: 0.22, path: [[3.84, -4], ...OUT], skin: S2, hair: 0x211917, cut: 'twin', tie: 0xd98a9c, top: 0xb9a2cf, bottom: 0x3f4f5c, skirt: true, bag: 0x9b6a4a, bag2: 0x7d5238 }
];

// 1人だけ（かがみに うつる 自分）。くらい かげに して、顔は 見せない
export function makeKid(keep, o) {
  const mat = keep(new THREE.MeshLambertMaterial({ color: 0x0c1018 })), root = new THREE.Group(), part = (geo, x, y) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, 0); root.add(m); return m; };
  part(body(o), 0, 0); part(head(o), 0, HEAD - 0.01).scale.set(0.8, 0.93, 0.86); for (const q of [-1, 1]) part(leg(o), q * 0.062, HIP); return { root, arms: [-1, 1].map(q => part(arm(o), q * 0.128, SHOULDER - 0.045)) };
}

export function createPupils(root, keep) {
  const mat = keep(new THREE.MeshLambertMaterial({ vertexColors: true })), all = new THREE.Group(); root.add(all);
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; { const g = cv.getContext('2d'), f = g.createRadialGradient(32, 32, 4, 32, 32, 32); f.addColorStop(0, 'rgba(20,8,4,.7)'); f.addColorStop(1, 'rgba(20,8,4,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); }
  const dark = keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(cv)), transparent: true, depthWrite: false })), flat = keep(new THREE.PlaneGeometry(0.62, 0.5));
  const kids = CLASS.map((o, i) => {
    const g = new THREE.Group(), up = new THREE.Group(), part = (geo, to, x, y, z = 0) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(x, y, z); to.add(m); return m; }; g.add(up); all.add(g); g.scale.setScalar([1, 1.03, 0.98, 1.02, 0.95, 0.97, 1.01, 1.04, 0.96, 0.99, 0.94][i]);
    const s = new THREE.Mesh(flat, dark); s.rotation.x = -Math.PI / 2; s.position.y = 0.012; g.add(s);
    const pts = [o.at, ...o.path], len = pts.slice(1).map((p, k) => Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1])), A = arm(o), L = leg(o);
    part(body(o), up, 0, 0); return { o, g, up, pts, len, sum: len.reduce((a, b) => a + b, 0), head: part(head(o), up, 0, HEAD), arms: [-1, 1].map(q => part(A, up, q * 0.142, SHOULDER)), legs: [-1, 1].map(q => part(L, up, q * 0.062, HIP)), turn: o.face ?? -Math.PI / 2, seed: i * 2.4 };
  });
  let time = 0;
  return {
    update(dt, v) {
      time += dt; all.visible = v.crowd > 0; if (!all.visible) return;
      kids.forEach(({ o, g, up, pts, len, sum, head: H, arms, legs, seed }, i) => {
        const me = kids[i], raw = v.crowd > 1 ? 0 : (v[o.go] || 0) * 1.32 - (o.late || 0), k = Math.max(0, Math.min(1, raw)); let d = k * sum, n = 0;
        g.visible = k < 1 && !(v.crowd > 1 && (o.run || o.notMorning)); if (!g.visible) return; while (n < len.length - 1 && d > len[n]) d -= len[n++];
        const [a, b] = [pts[n], pts[n + 1]], q = d / len[n], go = k > 0, t = time + seed; g.position.set(a[0] + (b[0] - a[0]) * q, 0, a[1] + (b[1] - a[1]) * q);
        const want = go ? Math.atan2(b[0] - a[0], b[1] - a[1]) : o.face ?? me.turn, turn = Math.atan2(Math.sin(want - me.turn), Math.cos(want - me.turn)); me.turn += turn * Math.min(1, dt * 7); g.rotation.y = me.turn;
        const w = k * sum * (o.run ? 4.3 : 5.6), big = go ? o.run ? 0.95 : 0.5 : 0, sw = Math.sin(w) * big; legs[0].rotation.x = sw; legs[1].rotation.x = -sw;
        up.position.y = go ? Math.abs(Math.cos(w)) * (o.run ? 0.06 : 0.022) : Math.sin(t * 1.7) * 0.003; up.rotation.x = go ? o.run ? 0.2 : 0.04 : 0; up.rotation.z = go ? 0 : Math.sin(t * 0.9) * 0.018;
        arms.forEach((m, j) => { const s = j ? 1 : -1; m.rotation.set((j ? sw : -sw) * 0.9, 0, s * 0.13); });
        H.rotation.set(0, Math.sin(t * 0.8) * 0.12, Math.sin(t * 1.1) * 0.05);
        if (go) return;
        const speaks = v.who === 'ab'[i]; // 話して いる 子は うなずいて 手を うごかす
        if (o.act === 'talk') { const live = i < 2 ? speaks ? 1 : 0.15 : 0.55 + 0.45 * Math.sin(t * 0.7); H.rotation.x = Math.sin(t * 6.5) * 0.07 * live; arms[1].rotation.x = -0.75 * live - Math.sin(t * 4.2) * 0.28 * live; arms[1].rotation.z = 0.13 + 0.12 * live; }
        if (o.act === 'write' && v.crowd < 2) { arms[1].rotation.x = -2.35 + Math.sin(t * 9) * 0.07; arms[1].rotation.z = -0.1 + Math.sin(t * 2.3) * 0.2; H.rotation.x = -0.18; }
        if (o.act === 'look') { H.rotation.y = Math.sin(t * 0.6) * 0.5; arms.forEach((m, j) => { m.rotation.x = -0.5; m.rotation.z = (j ? -1 : 1) * 0.12; }); }
        if (i < 2 && v.hand > 0) { const s = arms[0]; s.rotation.x = 0; s.rotation.z = -(0.13 + v.hand * (2.45 + Math.sin(time * 9 + i) * 0.28)); }
      });
    }
  };
}
