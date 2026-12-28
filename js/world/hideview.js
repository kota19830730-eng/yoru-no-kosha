// かくれられる そうじロッカー（1階・3階の ろうか）の 形。中に いる あいだは かくす（すき間の 絵は ui/peek.js）。
import * as THREE from 'three';
import { batch } from './builder.js';
import { aged } from './clay.js';
import { LOCKER } from './kit.js';

const BODY = 0x3f4b50, DOOR = 0x4a585d, EDGE = 0x5d6a6d, DARK = 0x07090c, RUST = 0x5a4436, INSIDE = 0x23292c;
// 1階は とび出す ロッカーが ある ので、中を 空どうに して、とびらを べつに 作る（ちょうつがい＝左）
export function hideView(game, keep, root, data) {
  const ban = game.mysteries.ban, doors = []; let b = batch(); const body = b, { w, h, z0, z1 } = LOCKER;
  for (const [i, x] of data.hides.entries()) {
    const a = x - w / 2, e = x + w / 2, f = z1; b = body; const put = (x0, y0, z, x1, y1, zz, c) => b.box([x0, y0, z, x1, y1, zz], c);
    if (!ban) put(a, 0.05, z0, e, h, f, BODY); else { const t = 0.016; put(a, 0.05, z0, a + t, h, f, BODY); put(e - t, 0.05, z0, e, h, f, BODY); put(a + t, 0.05, z0, e - t, h, z0 + t, INSIDE); put(a + t, 0.05, z0 + t, e - t, 0.07, f, INSIDE); put(a + t, h - t, z0 + t, e - t, h, f, INSIDE); put(a + t, h - 0.3, z0 + t, e - t, h - 0.285, f - 0.12, BODY); }
    put(a + 0.03, 0, z0, e - 0.03, 0.05, f - 0.03, DARK); put(a - 0.008, h, z0, e + 0.008, h + 0.018, f + 0.01, EDGE);
    if (ban) { b = batch(); doors.push({ x, a, f, b }); }
    put(a + 0.022, 0.085, f, e - 0.022, h - 0.035, f + 0.016, DOOR); put(a + 0.05, 0.12, f + 0.016, e - 0.05, h - 0.07, f + 0.019, BODY); put(a + 0.062, 0.132, f + 0.017, e - 0.062, h - 0.082, f + 0.022, DOOR);
    for (const [y, n] of [[h - 0.56, 6], [0.24, 3]]) for (let k = 0; k < n; k++) { put(a + 0.13, y + k * 0.062, f + 0.02, e - 0.13, y + k * 0.062 + 0.026, f + 0.023, DARK); put(a + 0.125, y + k * 0.062 + 0.026, f + 0.02, e - 0.125, y + k * 0.062 + 0.036, f + 0.036, EDGE); }
    for (const y of [0.3, h - 0.32]) put(a + 0.004, y, f, a + 0.03, y + 0.09, f + 0.024, EDGE); // ちょうつがい
    put(e - 0.105, 0.86, f + 0.02, e - 0.075, 1.0, f + 0.034, DARK); put(e - 0.1, 0.9, f + 0.034, e - 0.08, 0.97, f + 0.052, 0xb9bec2); // とって
    for (let k = 0; k < 7; k++) { const s = i * 7 + k * 13, px = a + 0.05 + (s * 37 % 47) / 100, py = 0.1 + (s * 53 % 29) / 100; put(px, py, f + 0.022, px + 0.012 + (s % 5) * 0.008, py + 0.02 + (s % 7) * 0.012, f + 0.0228, RUST); } // さび
    put(a + 0.17, 1.03, f + 0.022, e - 0.17, 1.14, f + 0.0245, 0x8f8973); put(a + 0.2, 1.075, f + 0.0245, e - 0.2, 1.09, f + 0.0248, 0x3a342a); // 名ふだ
  }
  const paint = keep(aged(new THREE.MeshPhongMaterial({ vertexColors: true, specular: 0x20272b, shininess: 18 }), { k: 0.7 })), m = new THREE.Mesh(keep(body.build()), paint); root.add(m);
  for (const d of doors) { d.m = new THREE.Mesh(keep(d.b.build().translate(-d.a, 0, -d.f)), paint); d.m.position.set(d.a, 0, d.f); root.add(d.m); } let time = 0;
  return dt => {
    m.visible = !game.hiding; time += dt || 0;
    for (const d of doors) { const on = ban.v.at === d.x; d.m.visible = m.visible; d.m.rotation.y = on ? -2.7 * ban.v.door - ban.v.shake * 0.035 * Math.abs(Math.sin(time * 38)) : 0; }
  };
}
