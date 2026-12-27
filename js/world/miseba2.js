// 1階の 見せ場の 形：とんでいく ページと 光の 文字（きんじろう）、かぎばこの 中の 光（だんどりは mysteries/miseba.js）
import * as THREE from 'three';
import { halo as haloMap, sheet } from './textures.js';
import { write } from './ink.js';
import { KAESU as K } from '../mysteries/miseba.js';

const soft = k => { const q = Math.max(0, Math.min(1, k)); return q * q * (3 - 2 * q); }, mix = (a, b, k) => a + (b - a) * k;
const LETTERS = 'むかしあるとほんのつづきにこわい';
const paint = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

export function pageView(game, data, keep, root) {
  const { kaesu, kinjiro } = game.mysteries, P = data.pedestal, k = kinjiro.v;
  // 古い ページ（たて書き）
  const text = keep(paint(170, 225, g => { g.fillStyle = '#efe3c0'; g.fillRect(0, 0, 170, 225); g.fillStyle = '#5b4a35'; for (let i = 0; i < 5; i++) write(g, 'むかしあるところに'.slice(i, i + 5), 142 - i * 29, 108, 30, { seed: i + 2, wild: 0.3, up: true }); }));
  const page = new THREE.Mesh(keep(new THREE.PlaneGeometry(0.17, 0.225)), keep(new THREE.MeshBasicMaterial({ map: text, side: THREE.DoubleSide }))); page.visible = false; page.rotation.order = 'YXZ'; root.add(page);
  const map = keep(haloMap()), shine = color => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ map, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }))); s.visible = false; root.add(s); return s; }, aura = shine(0xffd890), book = shine(0xffc46a);
  // 光の 文字：1まいの 絵（4×4）から 1字ずつ 切りぬく
  const n = 34, atlas = keep(paint(512, 512, g => { g.fillStyle = '#fff'; for (let i = 0; i < 16; i++) write(g, LETTERS[i], i % 4 * 128 + 64, (i / 4 | 0) * 128 + 64, 92, { seed: i + 1, wild: 0.35 }); }));
  const geo = keep(new THREE.BufferGeometry()), uv = [], idx = [];
  for (let i = 0; i < n; i++) { const a = i % 16, u = a % 4 / 4, w = 1 - ((a / 4 | 0) + 1) / 4; uv.push(u, w, u + 0.25, w, u + 0.25, w + 0.25, u, w + 0.25); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const pos = new THREE.BufferAttribute(new Float32Array(n * 12), 3), col = new THREE.BufferAttribute(new Float32Array(n * 12), 3); geo.setAttribute('position', pos); geo.setAttribute('color', col); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
  const words = new THREE.Mesh(geo, keep(new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }))); words.frustumCulled = false; words.visible = false; words.renderOrder = 3; root.add(words);
  return time => {
    const t = kaesu.v.t; page.visible = t >= 0 && t < K.got; aura.visible = t > K.lift && t < K.got + 1.2; book.visible = t > K.got; words.visible = t > K.read; if (t < 0) return;
    const bx = k.x + Math.sin(k.yaw) * 0.29, by = (k.show ? k.show.y : 0) + 0.95, bz = k.z + Math.cos(k.yaw) * 0.29;
    const up = soft((t - K.lift) / 0.8), go = soft((t - K.fly) / (K.got - K.fly));
    page.position.set(mix(P[0], bx, go), mix(P[1] + 0.012 + up * 0.55, by, go) + Math.sin(go * Math.PI) * 0.4 + Math.sin(time * 3) * 0.02 * up, mix(P[2] + 0.36, bz, go));
    page.rotation.set(mix(-Math.PI / 2, -0.15, up), up * 0.15 + go * Math.PI * 4, Math.sin(time * 2.3) * 0.08 * up); page.scale.setScalar(1.15 - soft((go - 0.8) / 0.2) * 0.75);
    const hit = t > K.got ? Math.exp(-(t - K.got) * 2.4) : 0; if (t < K.got) aura.position.copy(page.position); else aura.position.set(bx, by, bz);
    aura.scale.setScalar(0.75 + hit * 2.2); aura.material.opacity = t < K.got ? up * (0.42 + Math.sin(time * 5) * 0.06) : hit;
    const last = 1 - soft((t - K.end + 0.8) / 0.8); book.position.set(bx, by + 0.03, bz); book.scale.setScalar(0.55 + soft((t - K.read) / 0.8) * 0.45); book.material.opacity = soft((t - K.got) / 0.6) * (0.4 + Math.sin(time * 2.6) * 0.05) * last;
    if (!words.visible) return; const yaw = game.player.yaw, cx = Math.cos(yaw), sx = -Math.sin(yaw);
    for (let i = 0; i < n; i++) { // 本から うずを まいて まい上がる
      const s = t - K.read - i * 0.075, u = s / 2.6, a = i * 2.4 + s * 1.5, r = 0.08 + soft(u * 1.3) * (0.5 + i % 5 * 0.13), x = bx + Math.cos(a) * r, y = by + 0.05 + Math.max(0, s) * (0.34 + i % 4 * 0.05), z = bz + Math.sin(a) * r;
      const w = s < 0 ? 0 : (0.085 + i % 3 * 0.02) * soft(s * 3) * (1 + soft(u) * 0.5), f = s < 0 ? 0 : soft(s * 3) * (1 - soft((u - 0.55) / 0.45)) * last;
      [[-w, -w], [w, -w], [w, w], [-w, w]].forEach(([q, h], m) => { pos.setXYZ(i * 4 + m, x + q * cx, y + h, z + q * sx); col.setXYZ(i * 4 + m, f, f * 0.8, f * 0.42); });
    }
    pos.needsUpdate = col.needsUpdate = true;
  };
}

// かぎばこの 中：ぶらさがった かぎと 古い ページ、うしろから もれる 光
export function boxView(game, data, keep, root) {
  const { futa } = game.mysteries, [x, y, z] = data.keybox, gold = keep(new THREE.MeshLambertMaterial({ color: 0xc98a2a, emissive: 0x4a2c08 })), all = new THREE.Group(); root.add(all);
  const add = (geo, mat, a, b, c, to) => { const m = new THREE.Mesh(keep(geo), mat); m.position.set(a, b, c); to.add(m); return m; };
  const key = new THREE.Group(); key.position.set(x - 0.055, y + 0.185, z + 0.08); all.add(key);
  add(new THREE.TorusGeometry(0.042, 0.011, 10, 24), gold, 0, -0.045, 0, key).rotation.y = Math.PI / 2; add(new THREE.CylinderGeometry(0.0095, 0.0095, 0.15, 10), gold, 0, -0.16, 0, key);
  for (const [q, w] of [[-0.2, 0.05], [-0.228, 0.038]]) add(new THREE.BoxGeometry(0.012, 0.014, w), gold, 0, q, w / 2, key);
  const page = add(new THREE.PlaneGeometry(0.17, 0.225), keep(new THREE.MeshLambertMaterial({ map: keep(sheet()), color: 0xf0dfb4, emissive: 0x4a3c22, side: THREE.DoubleSide })), x - 0.05, y - 0.06, z - 0.17, all); page.rotation.set(0, -Math.PI / 2, 0.09, 'YXZ');
  const glow = { color: 0xffc873, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }, back = add(new THREE.PlaneGeometry(0.76, 0.56), keep(new THREE.MeshBasicMaterial(glow)), x - 0.024, y, z, all); back.rotation.y = -Math.PI / 2;
  const map = keep(haloMap()), sprite = color => { const s = new THREE.Sprite(keep(new THREE.SpriteMaterial({ ...glow, map, color }))); all.add(s); return s; }, air = sprite(0xffc26a), star = sprite(0xffffff); air.position.set(x - 0.1, y, z); star.position.set(x - 0.09, y + 0.12, z + 0.09);
  return time => {
    const v = futa.v; all.visible = v.t >= 0; if (!all.visible) return; const l = v.light, f = Math.max(0, 1 - Math.abs(v.t - 2.95) / 0.4);
    key.rotation.x = Math.sin(time * 4.2) * 0.13 * Math.exp(-Math.max(0, v.t - 1.5) * 0.5); back.material.opacity = l * 0.13;
    air.material.opacity = l * (0.2 + Math.sin(time * 2.1) * 0.02); air.scale.setScalar(0.5 + l * 1.5); star.scale.setScalar(0.04 + f * 0.16); star.material.opacity = f;
  };
}
