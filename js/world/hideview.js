// かくれられる そうじロッカー（1階・3階の ろうか）の 形。中に いる あいだは かくす（すき間の 絵は ui/peek.js）。
import * as THREE from 'three';
import { batch } from './builder.js';
import { aged } from './clay.js';
import { LOCKER } from './kit.js';

const BODY = 0x3f4b50, DOOR = 0x4a585d, EDGE = 0x5d6a6d, DARK = 0x07090c, RUST = 0x5a4436;
export function hideView(game, keep, root, data) {
  const b = batch(), { w, h, z0, z1 } = LOCKER;
  for (const [i, x] of data.hides.entries()) {
    const a = x - w / 2, e = x + w / 2, f = z1, put = (x0, y0, z, x1, y1, zz, c) => b.box([x0, y0, z, x1, y1, zz], c);
    put(a, 0.05, z0, e, h, f, BODY); put(a + 0.03, 0, z0, e - 0.03, 0.05, f - 0.03, DARK); put(a - 0.008, h, z0, e + 0.008, h + 0.018, f + 0.01, EDGE);
    put(a + 0.022, 0.085, f, e - 0.022, h - 0.035, f + 0.016, DOOR); put(a + 0.05, 0.12, f + 0.016, e - 0.05, h - 0.07, f + 0.019, BODY); put(a + 0.062, 0.132, f + 0.017, e - 0.062, h - 0.082, f + 0.022, DOOR);
    for (const [y, n] of [[h - 0.56, 6], [0.24, 3]]) for (let k = 0; k < n; k++) { put(a + 0.13, y + k * 0.062, f + 0.02, e - 0.13, y + k * 0.062 + 0.026, f + 0.023, DARK); put(a + 0.125, y + k * 0.062 + 0.026, f + 0.02, e - 0.125, y + k * 0.062 + 0.036, f + 0.036, EDGE); }
    for (const y of [0.3, h - 0.32]) put(a + 0.004, y, f, a + 0.03, y + 0.09, f + 0.024, EDGE); // ちょうつがい
    put(e - 0.105, 0.86, f + 0.02, e - 0.075, 1.0, f + 0.034, DARK); put(e - 0.1, 0.9, f + 0.034, e - 0.08, 0.97, f + 0.052, 0xb9bec2); // とって
    for (let k = 0; k < 7; k++) { const s = i * 7 + k * 13, px = a + 0.05 + (s * 37 % 47) / 100, py = 0.1 + (s * 53 % 29) / 100; put(px, py, f + 0.022, px + 0.012 + (s % 5) * 0.008, py + 0.02 + (s % 7) * 0.012, f + 0.0228, RUST); } // さび
    put(a + 0.17, 1.03, f + 0.022, e - 0.17, 1.14, f + 0.0245, 0x8f8973); put(a + 0.2, 1.075, f + 0.0245, e - 0.2, 1.09, f + 0.0248, 0x3a342a); // 名ふだ
  }
  const m = new THREE.Mesh(keep(b.build()), keep(aged(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x20272b, shininess: 18 }), { k: 0.7 }))); root.add(m);
  return () => { m.visible = !game.hiding; };
}
