// 懐中電灯・まわりの明かり・霧。光の数は とちゅうで 変えない。
import * as THREE from 'three';
import { createDust } from './dust.js';
import { CFG } from '../config.js';

export function createLights(scene, lamp) {
  const L = CFG.light;
  scene.background = new THREE.Color(CFG.fog.color);
  scene.fog = new THREE.FogExp2(CFG.fog.color, CFG.fog.density);
  const all = new THREE.HemisphereLight(L.sky, L.ground, L.ambient), night = [new THREE.Color(L.sky), new THREE.Color(L.ground)], day = [new THREE.Color(0xffd9b0), new THREE.Color(0x9a7f68)]; scene.add(all);
  const torch = new THREE.SpotLight(L.torchColor, L.torch, L.torchDistance, L.torchAngle, L.torchPenumbra, L.torchDecay);
  const near = new THREE.PointLight(L.nearColor, L.near, L.nearDistance, 1.5);
  const green = new THREE.PointLight(lamp.color, lamp.power, lamp.distance, 1.5);
  green.position.set(lamp.x, lamp.y, lamp.z);
  scene.add(torch, torch.target, near, green);

  const dir = new THREE.Vector3(), aim = new THREE.Vector3(), side = new THREE.Vector3();
  const dust = createDust(scene); let base = L.torch;
  let first = true, bright = false, hand = true;
  return {
    // みどりの 明かり（ひじょうぐち）を その階の 場所へ
    place(l) { green.position.set(l.x, l.y, l.z); green.color.set(l.color); green.intensity = l.power; green.distance = l.distance; },
    // bright＝ライト明るめ、hand＝懐中電灯を もっている
    set(o) { bright = o.bright; hand = o.hand; scene.fog.density = CFG.fog.density * (bright ? CFG.bright.fog : 1); base = hand ? L.torch * (bright ? CFG.bright.torch : 1) : 0; },
    // かがみの けしきを うつす あいだだけ。つぎの update で もとに もどる
    mirror(cam, dim) { torch.intensity = base * 0.42 * (1 - dim * 0.97); near.intensity = 0; all.intensity = L.ambient * (bright ? CFG.bright.ambient : 1) * (1 - dim * 0.6); torch.position.copy(cam.position); cam.getWorldDirection(torch.target.position).multiplyScalar(6).add(cam.position); near.position.copy(cam.position); torch.target.updateMatrixWorld(); },
    // 手に持っているように、ほんの少し おくれて ついてくる
    update(camera, dt, dawn = 0, dim = 0, low = 0) { // low＝ライトを 下から あてる
      near.intensity = hand ? L.near * (bright ? CFG.bright.near : 1) : 0; torch.intensity = base * (1 - dim * 0.8); dust(camera, dt, hand ? (1 - dim) * (1 - dawn) : 0);
      all.intensity = L.ambient * (bright ? CFG.bright.ambient : 1) + dawn * 1.5; all.color.copy(night[0]).lerp(day[0], dawn * 0.8); all.groundColor.copy(night[1]).lerp(day[1], dawn * 0.8);
      camera.getWorldDirection(aim);
      if (first) { dir.copy(aim); first = false; }
      dir.lerp(aim, 1 - Math.exp(-L.torchFollow * dt)).normalize();
      side.setFromMatrixColumn(camera.matrixWorld, 0);
      torch.position.copy(camera.position).addScaledVector(side, 0.16); torch.position.y -= 0.18 + low * 0.5; torch.position.addScaledVector(side, low * 0.42);
      torch.target.position.copy(camera.position).addScaledVector(dir, 6); torch.target.position.y += low * 2.1; torch.target.position.addScaledVector(side, low * -1.1);
      near.position.copy(camera.position); if (low) { near.intensity *= 1 - low * 0.75; torch.intensity *= 1 - low * 0.3; }
    }
  };
}
