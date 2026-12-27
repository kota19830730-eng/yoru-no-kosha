// かがみに うつる けしき（3階の 手あらい場）。本物の ろうかを、かがみの むこうがわの カメラで うつす。
// だんどり（いつ くらく なるか・だれが いるか）は ui/closeup4.js の mirror が v に 書く。
import * as THREE from 'three';
import * as TX from './textures.js';
import { makeGirl } from './figures.js';
import { makeKid } from './kid.js';

const X = 12, WALL = 0.1, ME = 1.2; // かがみの まん中・かべの おもて・自分の 立つ z
export function createMirrorView(root, keep) {
  const cam = new THREE.PerspectiveCamera(31, 1000 / 560, 1, 40), all = new THREE.Group(); all.visible = false; root.add(all);
  cam.position.set(X, 1.38, WALL * 2 - ME); cam.rotation.set(0, Math.PI, 0); cam.near = 0.52 - cam.position.z; // 手あらい場は うつさない
  cam.updateProjectionMatrix();
  // 自分：ライトを もった 黒い かげ
  const me = makeKid(keep, { body: 'kidTee', hair: 'hairShort' }, keep(new THREE.MeshLambertMaterial({ color: 0x0c1018 }))); me.root.scale.setScalar(1.07); me.arm(0, 0.03, 0.14, 0.2); me.root.position.set(X, 0, ME); me.root.rotation.y = Math.PI; me.arm(1, 0.55, 0.02, 0.95); all.add(me.root);
  const map = keep(TX.halo()), glow = (size, k, color) => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, color, opacity: k, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false }))); s.scale.setScalar(size); s.position.set(X - 0.17, 1.02, ME - 0.42); s.renderOrder = 9; all.add(s); return [s, k]; }, lamp = [glow(0.8, 0.4, 0xffdfa8), glow(0.2, 1, 0xfff3d8)];
  const girl = makeGirl(keep, { glow: 1.1 }); all.add(girl.root); let time = 0;
  // v：{ g 2Dの 絵, dim くらさ, who '' いない・'far' まどの そば・'near' すぐ うしろ, tilt 首の かたむき }
  return (renderer, scene, lights, v, dt) => {
    time += dt; all.visible = true; const near = v.who === 'near', q = girl.root;
    girl.set(v.who ? near ? 1 : 0.8 : 0, time); q.scale.setScalar(near ? 1.24 : 1.06); q.position.set(X + (near ? -0.25 : 0.86), 0, near ? ME + 0.24 : 2.66); q.rotation.y = Math.PI + (near ? -0.12 : 0.3);
    girl.head.rotation.set(near ? 0.1 : 0.22, 0, near ? -0.08 - 0.42 * v.tilt : 0.1); girl.arms[0].rotation.x = near ? -0.2 : 0;
    me.root.position.y = Math.sin(time * 1.6) * 0.004; for (const [s, k] of lamp) s.material.opacity = k * (1 - v.dim);
    const size = renderer.getSize(new THREE.Vector2()), r = renderer.getPixelRatio(), w = Math.floor(Math.min(1000 / r, size.x, size.y / 0.56)), h = Math.floor(w * 0.56), c = renderer.domElement;
    cam.updateMatrixWorld(); lights.mirror(cam, v.dim); renderer.setViewport(0, 0, w, h); renderer.render(scene, cam); renderer.setViewport(0, 0, size.x, size.y); all.visible = false;
    v.g.save(); v.g.setTransform(-1, 0, 0, 1, 1000, 0); v.g.drawImage(c, 0, c.height - h * r, w * r, h * r, 0, 0, 1000, 560); v.g.restore();
  };
}
