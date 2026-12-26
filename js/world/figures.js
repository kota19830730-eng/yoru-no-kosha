// なん回も 出てくる 人形の 形。人体もけいは 3階と おわりの 集まりで 使う。まえ＝+z。
import * as THREE from 'three';
import * as TX from './textures.js';
import { batch, partGeometry } from './builder.js';
import { PARTS, SHAPES, SLOTS } from '../mysteries/jintai.js';

export function makeJintai(keep, paint) {
  const mesh = (geo, mat, to) => { const m = new THREE.Mesh(keep(geo), mat); to.add(m); return m; };
  const body = new THREE.Group(), cream = 0xe8d3b0, coral = 0xcf8f7a, joint = 0x6d6a66;
  const b = batch().box([-0.24, 0, -0.2, 0.24, 0.06, 0.2], 0x3a3f46).box([-0.015, 0.06, -0.14, 0.015, 0.7, -0.11], joint);
  b.box([-0.19, 0.76, -0.1, 0, 1.3, 0.07], cream).box([0, 0.76, -0.1, 0.19, 1.3, 0.07], coral).box([-0.15, 0.7, -0.08, 0.15, 0.76, 0.06], joint).box([-0.04, 1.3, -0.04, 0.04, 1.38, 0.03], joint);
  for (const [s, c] of [[-1, cream], [1, coral]]) {
    const bar = (x, y0, y1, r, z = 0) => b.box([s * x - r, y0, z - r, s * x + r, y1, z + r], c);
    bar(0.09, 0.44, 0.7, 0.055); bar(0.09, 0.1, 0.41, 0.045); b.box([s * 0.09 - 0.045, 0.06, -0.06, s * 0.09 + 0.045, 0.11, 0.12], c); b.box([s * 0.09 - 0.03, 0.41, -0.03, s * 0.09 + 0.03, 0.44, 0.03], joint);
    b.box([s * 0.235 - 0.03, 1.22, -0.04, s * 0.235 + 0.03, 1.28, 0.03], joint); bar(0.245, 0.98, 1.22, 0.035); bar(0.245, 0.72, 0.95, 0.03, 0.01); b.box([s * 0.245 - 0.02, 0.95, -0.02, s * 0.245 + 0.02, 0.98, 0.03], joint); bar(0.245, 0.62, 0.71, 0.036, 0.015);
  }
  b.box([-0.165, 0.79, 0.066, 0.165, 1.27, 0.073], 0x332c2c); mesh(b.build(), paint, body);
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head);
  for (const [from, c] of [[Math.PI / 2, cream], [-Math.PI / 2, coral]]) mesh(new THREE.SphereGeometry(0.135, 18, 14, from + Math.PI, Math.PI), keep(new THREE.MeshLambertMaterial({ color: c })), head).scale.set(0.92, 1.12, 0.95);
  const faces = [false, true].map(s => { const m = mesh(new THREE.CylinderGeometry(0.137, 0.137, 0.21, 16, 1, true, -0.72, 1.44), keep(new THREE.MeshLambertMaterial({ map: keep(TX.face(s)), transparent: true })), head); m.scale.z = 0.98; return m; });
  const K = 0.0018, holes = PARTS.map(p => {
    const [x, y] = SLOTS[p], at = [(x - 100) * K * 0.9, 1.265 - y * K, 0.075];
    const hole = mesh(partGeometry(p, 0.125, 0.5), keep(new THREE.MeshLambertMaterial({ color: 0x57494a })), body); hole.position.set(...at);
    const fill = mesh(partGeometry(p, 0.125), keep(new THREE.MeshLambertMaterial({ color: SHAPES[p].color, emissive: SHAPES[p].color, emissiveIntensity: 0.12 })), body); fill.position.set(at[0], at[1], at[2] + 0.012);
    return { p, fill };
  });
  return { body, head, faces, holes };
}
