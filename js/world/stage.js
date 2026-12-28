// 遊んでいない ときの カメラ：題の 画面（まっくらな ろうかの おくを、だれかの ライトが 歩いている）と、さいごの 記ねんしゃしん。
import * as THREE from 'three';
import * as TX from './textures.js';

// 階ごとの 立つ 場所と、ライトが 行き来する x
const VIEW = { 6: [4, 12, 9, 20], 5: [0.4, 1.5, 3, 5], 4: [3, 1.75, 11, 21], 3: [3.2, 1.75, 11, 21], 2: [3, 1.75, 11, 21], 1: [10.6, 1.75, 17, 27] };
const LENS = [24.3, 1.32, 0.9], AIM = [26.62, 0.95, -1.5];

export function createStage(scene) {
  const glow = (map, w, h) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: 0xffdf9e, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); s.scale.set(w, h, 1); return s; };
  const far = new THREE.Group(), map = TX.halo(), lamp = glow(map, 2, 2), core = glow(map, 0.4, 0.4), pool = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.9), new THREE.MeshBasicMaterial({ map, color: 0xffcf86, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.5 }));
  pool.rotation.x = -Math.PI / 2; far.add(lamp, core, pool); far.visible = false; scene.add(far);
  let time = 0; const cam = new THREE.PerspectiveCamera(50, 1.5, 0.05, 60);
  return {
    update(dt, camera, floor, on) {
      far.visible = on; if (!on) return; time += dt; const [x, z, a, b] = VIEW[floor], k = (1 - Math.cos(time * 0.16)) / 2, at = b + (a - b) * k, step = time * 4.6, sway = Math.sin(time * 0.7);
      camera.position.set(x, 1.05, z); camera.rotation.set(0.05, -Math.PI / 2 + 0.03 * Math.sin(time * 0.1), 0);
      far.position.set(at, 0, 1.45 + Math.sin(time * 0.31) * 0.5); lamp.position.y = core.position.y = 0.95 + Math.abs(Math.sin(step / 2)) * 0.05; lamp.position.z = core.position.z = sway * 0.12; pool.position.set(-2.4, 0.02, sway * 0.6);
      const bright = 0.62 + 0.38 * Math.max(0, Math.sin(time * 0.43 + 1)); lamp.material.opacity = bright * 0.8; core.material.opacity = bright; pool.material.opacity = bright * 0.45;
    },
    // みんなを うつして 絵に する。settle＝みんなに こっちを 向いて もらう
    photo(renderer, scene, v, settle, light) {
      const [x, y, z] = LENS; v.lens = { x, z }; v.calm = true; v.who = -1; settle(); cam.position.set(x, y, z); cam.lookAt(...AIM); cam.updateMatrixWorld(); light(cam);
      renderer.setPixelRatio(1); renderer.setSize(1080, 720, false); renderer.render(scene, cam); return renderer.domElement.toDataURL('image/jpeg', 0.9);
    }
  };
}
