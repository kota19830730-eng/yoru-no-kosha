// 階の データ（floor3.js など）から 3D の形を 組み立てる。同じ材質の箱は 1つに まとめて 軽くする。
import * as THREE from 'three';
import * as TX from './textures.js';
import { aged } from './clay.js';
import { createOutside } from './outside.js';
import { SHAPES } from '../mysteries/jintai.js';

const TILE = { wall: 3, hall: 2, room: 2, ceil: 1, plain: 1 }; // 模様 1まいが 何メートルか

// 箱を ためて 1つの形にする
export function batch(tile = 1) {
  const pos = [], nor = [], uv = [], col = [], idx = [], c = new THREE.Color();
  const face = (p, n, t) => {
    const i = pos.length / 3;
    p.forEach((q, k) => { pos.push(...q); nor.push(...n); uv.push(t[k][0] / tile, t[k][1] / tile); col.push(c.r, c.g, c.b); });
    idx.push(i, i + 1, i + 2, i, i + 2, i + 3);
  };
  return {
    box([x0, y0, z0, x1, y1, z1], hex = 0xffffff) {
      c.setHex(hex);
      face([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [1, 0, 0], [[-z1, y0], [-z0, y0], [-z0, y1], [-z1, y1]]);
      face([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0], [[z0, y0], [z1, y0], [z1, y1], [z0, y1]]);
      face([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1], [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
      face([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [0, 0, -1], [[-x1, y0], [-x0, y0], [-x0, y1], [-x1, y1]]);
      face([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], [0, 1, 0], [[x0, -z1], [x1, -z1], [x1, -z0], [x0, -z0]]);
      face([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
      return this;
    },
    build() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.setIndex(idx);
      return g;
    }
  };
}

const TOP = 0xc79a63, PIPE = 0x8b939c, DESK_H = 0.7;
function deskGeometry() {
  const b = batch().box([-0.2, 0.66, -0.325, 0.2, DESK_H, 0.325], TOP).box([-0.18, 0.52, -0.28, 0.18, 0.54, 0.28], PIPE).box([-0.18, 0.54, -0.28, -0.17, 0.66, 0.28], PIPE);
  for (const z of [-0.29, 0.26]) { for (const x of [-0.17, 0.14]) b.box([x, 0, z, x + 0.03, 0.66, z + 0.03], PIPE); b.box([-0.14, 0.08, z + 0.005, 0.14, 0.11, z + 0.025], PIPE); }
  return b.build();
}
function chairGeometry() { // 西（黒板）を 向く。せもたれは 東がわ
  const b = batch().box([-0.19, 0.38, -0.19, 0.19, 0.41, 0.19], TOP).box([0.14, 0.58, -0.18, 0.165, 0.78, 0.18], TOP);
  for (const z of [-0.18, 0.155]) { b.box([-0.17, 0, z, -0.145, 0.38, z + 0.025], PIPE); b.box([0.165, 0, z, 0.19, 0.76, z + 0.025], PIPE); }
  return b.build();
}

// もけいの パーツ。size＝大きさ（m）。前（+z）を 向く
export function partGeometry(name, size, depth = 14) {
  const s = new THREE.Shape(); for (const [c, ...p] of SHAPES[name].path) { const q = p.map((v, i) => i % 2 ? -v : v); if (c === 'M') s.moveTo(...q); else if (c === 'L') s.lineTo(...q); else s.bezierCurveTo(...q); }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 2, bevelThickness: 3, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -depth / 2); g.scale(size / 100, size / 100, size / 100); return g;
}

const TURN = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };

export function buildFloor(data, level = 3) {
  const root = new THREE.Group(), trash = [];
  const keep = o => { trash.push(o); return o; };
  const add = (geo, mat) => { const m = new THREE.Mesh(keep(geo), mat); root.add(m); return m; };

  // 壁・床・小物
  const groups = {};
  for (const o of data.boxes) (groups[o.m] ||= batch(TILE[o.m])).box(o.b, o.c);
  for (const [name, b] of Object.entries(groups)) {
    const map = TX.surfaces[name] ? keep(TX.surfaces[name]()) : null;
    const opt = { map, vertexColors: true };
    const m = add(b.build(), keep(aged(name === 'hall' ? new THREE.MeshPhongMaterial({ ...opt, specular: 0x4a5560, shininess: 46 }) : new THREE.MeshLambertMaterial(opt), { grain: name === 'plain' ? 1 : 0, k: name === 'plain' ? 0.35 : 0.6 }))); m.name = name; // 名前は cast.js が 使う
  }

  // とびら（game.js の t：0＝しまっている、1＝開いている）
  const doorMat = keep(aged(new THREE.MeshLambertMaterial({ vertexColors: true }), { grain: 1, k: 0.35 })), leaves = data.doors.flatMap(d => d.leaves.map(l => {
    const b = batch(); for (const p of l.parts) b.box(p.b, p.c);
    // clip＝この 高さより 上は 見えない（シャッターが まき上がる）
    const mat = l.clip ? keep(new THREE.MeshLambertMaterial({ vertexColors: true, clippingPlanes: [new THREE.Plane(new THREE.Vector3(0, -1, 0), l.clip)] })) : doorMat;
    return { d, l, m: add(b.build(), mat) };
  }));

  // 拾う物。ときどき 小さく 光って 場所を 知らせる（1.8秒に 1回・ゆっくり）
  const glint = keep(TX.glint()), found = data.things.filter(t => t.item).map(t => {
    const g = new THREE.Group(), b = t.b, cx = (b[0] + b[3]) / 2, cz = (b[2] + b[5]) / 2; g.position.set(cx, b[1], cz); root.add(g);
    if (t.item === 'key') {
      const brass = keep(new THREE.MeshLambertMaterial({ color: 0xe0b04a, emissive: 0x3a2706 }));
      const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(0.03, 0.008, 6, 18)), brass); ring.rotation.x = Math.PI / 2; ring.position.set(-0.045, 0.012, 0); g.add(ring);
      const k = batch(); k.box([-0.015, 0.006, -0.006, 0.09, 0.018, 0.006]).box([0.06, 0.006, 0.006, 0.07, 0.018, 0.028]).box([0.078, 0.006, 0.006, 0.088, 0.018, 0.022]); g.add(new THREE.Mesh(keep(k.build()), brass));
      const tag = batch().box([-0.15, 0.002, -0.022, -0.075, 0.01, 0.022], 0xe9e3cf); g.add(new THREE.Mesh(keep(tag.build()), doorMat));
      g.rotation.y = 0.5;
    } else if (t.item === 'part') {
      const m = new THREE.Mesh(keep(partGeometry(t.part, 0.17)), keep(new THREE.MeshLambertMaterial({ color: t.color || SHAPES[t.part].color, emissive: t.color || SHAPES[t.part].color, emissiveIntensity: 0.16 })));
      m.position.y = 0.09; m.rotation.set(-0.35, t.at === 'piano' ? 1.3 : t.at === 'shelf' ? -1.2 : t.at === 'song' ? -1 : t.at === 'locker' || t.at === 'exit' ? -0.6 : 0.3, 0); if (t.at === 'piano') { m.position.y = 0.03; m.rotation.x = -1.3; m.rotation.y = 0; } g.add(m);
    } else if (t.item === 'note') {
      const k = batch().box([-0.09, 0, -0.125, 0.09, 0.018, 0.125], 0x3f6f8c).box([-0.05, 0.018, -0.07, 0.05, 0.02, -0.02], 0xeee6cc).box([-0.09, 0, -0.125, -0.07, 0.02, 0.125], 0x22303c);
      const m = new THREE.Mesh(keep(k.build()), doorMat); m.rotation.y = -1.2; g.add(m);
    } else if (t.item === 'cloth') { /* 形は frights.js の curtainView */
    } else if (t.item === 'pillow') { // 四角い ふっくらした まくら。すみに 赤い ししゅう
      const q = keep(new THREE.SphereGeometry(1, 20, 12)), p = q.attributes.position, f = n => Math.sign(n) * Math.abs(n) ** 0.55;
      for (let i = 0; i < p.count; i++) { const x = f(p.getX(i)), z = f(p.getZ(i)); p.setXYZ(i, x * 0.2, p.getY(i) * 0.062 * (1 - 0.5 * Math.max(Math.abs(x), Math.abs(z)) ** 4) + 0.06, z * 0.15); } q.computeVertexNormals();
      g.add(new THREE.Mesh(q, keep(new THREE.MeshLambertMaterial({ color: 0xcfc6b0, emissive: 0x14120e })))); g.rotation.y = 0.35;
    } else if (t.item === 'brush') {
      const k = batch().box([-0.14, 0.002, -0.007, 0.06, 0.016, 0.007], 0x8a4a2c).box([0.06, 0, -0.009, 0.095, 0.018, 0.009], 0xa9aeb2).box([0.095, 0.001, -0.008, 0.13, 0.017, 0.008], 0x2f4f86).box([0.13, 0.005, -0.004, 0.148, 0.013, 0.004], 0x2f4f86); g.add(new THREE.Mesh(keep(k.build()), doorMat)); g.rotation.y = 0.4;
    } else if (t.item === 'leaf') { // 四つ葉：ハートの はっぱ 4まいと くき
      const q = new THREE.Shape(); q.moveTo(0, 0); q.bezierCurveTo(-0.02, 0.03, -0.055, 0.045, -0.045, 0.078); q.bezierCurveTo(-0.035, 0.1, -0.008, 0.098, 0, 0.076); q.bezierCurveTo(0.008, 0.098, 0.035, 0.1, 0.045, 0.078); q.bezierCurveTo(0.055, 0.045, 0.02, 0.03, 0, 0); const geo = keep(new THREE.ShapeGeometry(q, 6)), green = keep(new THREE.MeshLambertMaterial({ color: 0x6fae5a, emissive: 0x2c5a26, side: THREE.DoubleSide }));
      for (let i = 0; i < 4; i++) { const h = new THREE.Group(), m = new THREE.Mesh(geo, green); m.rotation.x = -Math.PI / 2 + 0.3; h.rotation.y = i * Math.PI / 2 + 0.5; h.position.y = 0.02; h.add(m); g.add(h); }
      const stem = new THREE.Mesh(keep(batch().box([-0.003, 0.006, 0, 0.003, 0.012, 0.13], 0x4f8a43).build()), doorMat); stem.rotation.y = 0.2; g.add(stem); g.scale.setScalar(1.25);
    } else if (t.item === 'book') {
      const k = batch().box([-0.09, 0.004, -0.125, 0.09, 0.034, 0.125], 0xd9d0b4).box([-0.094, 0, -0.13, 0.094, 0.005, 0.13], t.color).box([-0.094, 0.034, -0.13, 0.094, 0.04, 0.13], t.color).box([-0.098, 0, -0.13, -0.088, 0.04, 0.13], t.color).box([-0.04, 0.04, -0.07, 0.05, 0.042, 0.03], 0xe4dabb);
      const m = new THREE.Mesh(keep(k.build()), doorMat); m.rotation.y = t.turn || 0.7; g.add(m);
    } else {
      const p = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.22, 0.29)), keep(new THREE.MeshLambertMaterial({ map: keep(t.item === 'card' ? TX.card() : TX.sheet()), emissive: 0x1c1a14, transparent: true, side: THREE.DoubleSide })));
      p.rotation.set(-Math.PI / 2, 0, 0.25); p.position.y = 0.008; g.add(p);
    }
    const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: glint, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }))); s.position.y = t.item === 'part' ? 0.12 : 0.05; g.add(s);
    return { t, g, s };
  });

  // つくえ・いす。flip＝さかさまに して、下の つくえに のせる（天板どうしが 合う）
  const plain = keep(aged(new THREE.MeshLambertMaterial({ vertexColors: true }), { grain: 1, k: 0.35 })), m4 = new THREE.Matrix4(), turn = new THREE.Matrix4().makeRotationX(Math.PI), about = new THREE.Matrix4().makeRotationY(Math.PI);
  const many = (geo, list) => {
    if (!list.length) { geo.dispose(); return; }
    const im = new THREE.InstancedMesh(keep(geo), plain, list.length);
    list.forEach((o, i) => {
      m4.makeTranslation(o.x, o.flip ? DESK_H * 2 : 0, o.z); if (o.flip) m4.multiply(turn); if (o.turn) m4.multiply(about);
      im.setMatrixAt(i, m4);
    });
    im.computeBoundingSphere(); keep(im); root.add(im); return im;
  };
  many(deskGeometry(), data.desks);
  const chairs = many(chairGeometry(), data.chairs), decals = []; // 目を はなすと 変わる（utsuroi.js）

  // はり紙・黒板・名ふだ
  for (const d of data.decals) {
    const map = keep(TX.decals[d.kind](d)); if (d.flip) { map.wrapS = THREE.RepeatWrapping; map.repeat.x = -1; } // flip＝かがみの 字
    const mat = keep(d.glow ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshLambertMaterial({ map, transparent: !!d.clear, depthWrite: !d.clear }));
    const m = add(d.kind === 'clock' ? new THREE.CircleGeometry(d.w / 2, 28) : new THREE.PlaneGeometry(d.w, d.h), mat);
    m.position.set(...d.at); m.rotation.y = TURN[d.n]; decals.push(m); if (d.kind === 'board') m.name = 'board' + d.style; else if (d.kind === 'clock') m.name = 'clock';
  }

  // 床に おちる 家具と かべの かげ
  { const [x0, z0, x1, z1] = data.bounds, m = add(new THREE.PlaneGeometry(x1 - x0, z1 - z0), keep(new THREE.MeshBasicMaterial({ map: keep(TX.floorShade(data, data.bounds, 32)), transparent: true, depthWrite: false, opacity: 0.8 }))); m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, 0.004, (z0 + z1) / 2); }

  // 月あかり（床に おとす 明るい形）
  const glowing = { blending: THREE.AdditiveBlending, transparent: true, depthWrite: false };
  const pp = [], pu = [], pc = [], pi = [];
  data.patches.forEach((p, k) => {
    pp.push(p.x0, 0.006, p.z0, p.x1, 0.006, p.z0, p.x1 + p.skew, 0.006, p.z1, p.x0 + p.skew, 0.006, p.z1);
    pu.push(0, 0, 1, 0, 1, 1, 0, 1);
    for (let i = 0; i < 4; i++) pc.push(0.2 * p.power, 0.29 * p.power, 0.5 * p.power);
    pi.push(k * 4, k * 4 + 1, k * 4 + 2, k * 4, k * 4 + 2, k * 4 + 3);
  });
  const pg = new THREE.BufferGeometry();
  pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3));
  pg.setAttribute('uv', new THREE.Float32BufferAttribute(pu, 2));
  pg.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
  pg.setIndex(pi);
  add(pg, keep(new THREE.MeshBasicMaterial({ ...glowing, map: keep(TX.moonPatch()), vertexColors: true, side: THREE.DoubleSide }))).renderOrder = 1;

  // 窓ガラス
  const gb = batch();
  for (const b of data.glass) gb.box(b);
  add(gb.build(), keep(new THREE.MeshPhongMaterial({ color: 0x9db8dc, transparent: true, opacity: 0.12, depthWrite: false, specular: 0xffffff, shininess: 60 }))).renderOrder = 2;

  // まどの 外（校庭と 空）
  const outside = createOutside(data, level); root.add(outside.root);

  let time = 0;
  return { root, chairs, decals,
    update(dt) {
      time += dt; outside.update(dt);
      for (const { d, l, m } of leaves) { const k = d.t || 0; m.position[d.axis] = l.slide * k * k * (3 - 2 * k); }
      for (const f of found) { f.g.visible = !f.t.gone && !f.t.hidden; const k = Math.pow(Math.max(0, Math.sin(time * 3.5)), 3); f.s.material.opacity = 0.25 + k * 0.75; f.s.scale.setScalar(0.07 + k * 0.13); }
    },
    dispose() { root.removeFromParent(); outside.dispose(); for (const o of trash) o.dispose(); } };
}
