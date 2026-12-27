// とびらの おふだ。ふしぎが とけると、ふるえて やぶれて、紙ふぶきに なる（だんどりは mysteries/miseba.js の createPeel）。turn＝向き（廊下がわを 向ける）
import * as THREE from 'three';
import { seal, halo } from './textures.js';
import { YABURE } from '../mysteries/miseba.js';

const W = 0.24, H = 0.6, NX = 4, NY = 9, N = NX * NY, CORNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const soft = k => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, rand = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

export function createSeals(places, turn, texts, flags, keep, root, peel) {
  const v = peel.v, o = new THREE.Object3D(), p = new THREE.Vector3(); o.rotation.order = 'YXZ';
  const flash = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map: keep(halo()), color: 0xcfdcff, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }))); flash.visible = false; root.add(flash);
  // sec 秒 たった ところの 紙きれを ならべる。buzz＝ふるえている 秒（やぶれる まえ）
  function put(s, sec, buzz) {
    const a = s.m.geometry.attributes.position, shake = Math.min(1, buzz);
    s.bits.forEach((b, i) => {
      const t = Math.max(0, sec - b.wait), u = Math.min(1, t / b.long), k = soft(u), fly = 1 - (1 - u) * (1 - u), low = 0.014 - s.at[1] + i * 0.0004, wave = k * (1 - k) * 4;
      o.position.set(b.x + b.side * fly * 0.6 + Math.sin(t * 5 + i) * 0.09 * wave + Math.sin(buzz * 61 + b.y * 9) * 0.006 * shake,
        b.y + Math.sin(Math.min(1, t / 0.7) * Math.PI) * b.up + (low - b.y) * k * k, 0.002 + b.far * fly + Math.abs(Math.sin(buzz * 47 + b.y * 14)) * 0.035 * shake * (0.5 - b.y / H));
      o.rotation.set(-Math.PI / 2 * k + Math.sin(t * 7 + i) * wave * 1.2, b.spin * 0.4 * k, b.spin * wave * 0.5); o.updateMatrix();
      CORNER.forEach(([x, y], n) => { p.set(x * W / NX / 2, y * H / NY / 2, 0).applyMatrix4(o.matrix); a.setXYZ(i * 4 + n, p.x, p.y, p.z); });
    });
    a.needsUpdate = true;
  }
  const list = places.map((at, no) => {
    // 1まいの 紙＝小さな 紙きれの 集まり。はじめは ぴったり くっついている
    const geo = keep(new THREE.BufferGeometry()), uv = [], nor = [], idx = [], bits = [];
    for (let i = 0; i < N; i++) {
      const cx = i % NX, cy = i / NX | 0, q = i + no * 50;
      bits.push({ x: ((cx + 0.5) / NX - 0.5) * W, y: ((cy + 0.5) / NY - 0.5) * H, wait: (NY - 1 - cy) * 0.045 + rand(q) * 0.14, far: 0.25 + rand(q + 9) * 1.2, side: (rand(q + 21) - 0.5) * 1.5, spin: (rand(q + 33) - 0.5) * 16, up: rand(q + 45) * 0.4, long: 1.4 + rand(q + 57) * 0.6 });
      for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { uv.push((cx + a) / NX, (cy + b) / NY); nor.push(0, 0, 1); } idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
    }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    const m = new THREE.Mesh(geo, keep(new THREE.MeshLambertMaterial({ map: keep(seal(texts[no])), side: THREE.DoubleSide, emissive: 0x9db4ff, emissiveIntensity: 0 }))); m.position.set(...at); m.rotation.y = turn; m.frustumCulled = false; root.add(m);
    const s = { m, at, bits, flag: flags[no], done: v.gone.has(flags[no]) }; put(s, s.done ? 9 : 0, 0); return s;
  });
  return () => {
    flash.visible = false; const t = v.t;
    for (const s of list) {
      if (t < 0) { const done = v.gone.has(s.flag); if (done !== s.done) { s.done = done; put(s, done ? 9 : 0, 0); s.m.material.emissiveIntensity = 0; } continue; }
      if (s.flag === v.flag) {
        const buzz = Math.max(0, t - YABURE.shake), torn = t >= YABURE.tear, f = torn ? Math.exp(-(t - YABURE.tear) * 3.2) : soft(buzz) * 0.5;
        put(s, torn ? t - YABURE.tear : 0, torn ? 0 : buzz); s.done = false; s.m.material.emissiveIntensity = f * 0.5;
        flash.visible = true; flash.position.set(s.at[0] + Math.sin(turn) * 0.06, s.at[1], s.at[2]); flash.scale.setScalar(torn ? 1.7 : 0.7 + f * 0.6); flash.material.opacity = f * 0.75;
      } else if (!v.gone.has(s.flag)) { // となりの おふだも びくっと する
        const q = t - YABURE.tear - 0.15; put(s, 0, q > 0 && q < 0.9 ? 0.5 * (1 - q / 0.9) + q : 0);
      }
    }
  };
}
