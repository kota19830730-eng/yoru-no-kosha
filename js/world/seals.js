// とびらの おふだ。ふしぎが とけると ひらひら おちる。turn＝向き（廊下がわを 向ける）
import * as THREE from 'three';
import { seal } from './textures.js';

const ease = k => k * k * (3 - 2 * k);
export function createSeals(places, turn, texts, flags, keep, root, is) {
  const out = Math.sign(turn), list = places.map((at, i) => {
    const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.24, 0.6)), keep(new THREE.MeshLambertMaterial({ map: keep(seal(texts[i])), side: THREE.DoubleSide }))); root.add(m);
    return { m, at, flag: flags[i], t: is(flags[i]) ? 1 : 0 };
  });
  return dt => { for (const s of list) {
    if (is(s.flag) && s.t < 1) s.t = Math.min(1, s.t + dt / 2.4); const k = s.t;
    s.m.position.set(s.at[0] + out * k * 0.5, s.at[1] * (1 - k) + 0.012 * k, s.at[2] + Math.sin(k * 9) * 0.12); s.m.rotation.set(-Math.PI / 2 * ease(k), turn + k * 0.8, 0, 'YXZ');
  } };
}
