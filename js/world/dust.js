// 懐中電灯の 光の 中だけに 見える ほこり。カメラの まわりの 箱の 中で ただよわせる（点は 世界の 中で 止まっている）。
import * as THREE from 'three';
import { halo } from './textures.js';

const N = 260, BOX = 3.6;
export function createDust(scene) {
  const at = new Float32Array(N * 3), pos = new Float32Array(N * 3), col = new Float32Array(N * 3), aim = new THREE.Vector3();
  for (let i = 0; i < N * 3; i++) at[i] = Math.random() * BOX;
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.026, map: halo(), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); m.frustumCulled = false; scene.add(m);
  let time = 0;
  // light＝ライトの 強さ 0〜1
  return (camera, dt, light) => {
    m.visible = light > 0.05; if (!m.visible) return; time += dt; camera.getWorldDirection(aim); const c = camera.position, o = [c.x, c.y, c.z];
    for (let i = 0; i < N; i++) {
      at[i * 3] += Math.sin(time * 0.3 + i) * dt * 0.03; at[i * 3 + 1] += (Math.sin(time * 0.5 + i * 2) * 0.02 - 0.012) * dt; at[i * 3 + 2] += Math.cos(time * 0.27 + i * 3) * dt * 0.03;
      let far = 0, along = 0; for (let k = 0; k < 3; k++) { const d = ((at[i * 3 + k] - o[k]) % BOX + BOX * 1.5) % BOX - BOX / 2; pos[i * 3 + k] = o[k] + d; far += d * d; along += d * [aim.x, aim.y, aim.z][k]; }
      far = Math.sqrt(far); const inBeam = Math.max(0, Math.min(1, (along / (far || 1) - 0.86) / 0.1)), near = Math.max(0, Math.min(1, (far - 0.35) / 0.35)), end = Math.max(0, 1 - far / 1.8);
      const b = inBeam * near * end * light * 1.6; col[i * 3] = b; col[i * 3 + 1] = b * 0.9; col[i * 3 + 2] = b * 0.72;
    }
    geo.attributes.position.needsUpdate = geo.attributes.color.needsUpdate = true;
  };
}
