// まどから さす 月あかりの すじ：空気の ほこりに 光が あたって 見える ところ。1回の 描画で ぜんぶの まどの ぶんを 出す。
// 色は shitsukan.js の 月あかりと 同じ 数字を 見るので、夕方や 朝には ひとりでに 日の 光に かわる。
import * as THREE from 'three';
import { air, MOON } from './shitsukan.js';

const SLICE = 3; // まど 1つを 何まいの うすい 面に 分けるか
export function createShafts(data) {
  const pos = [], uv = [], side = [], idx = [];
  for (const b of data.glass) {
    const z = (b[2] + b[5]) / 2, M = z > 0 ? MOON.s : MOON.n, near = Math.abs(z - M.z) < 0.3; if (!near || b[3] - b[0] < 0.5) continue;
    const mid = (b[0] + b[3]) / 2, cut = z > 0 ? 0.06 : 0.18;
    for (let i = 0; i < SLICE * 2; i++) {
      const half = i < SLICE, a = half ? b[0] + cut : mid + 0.03, e = half ? mid - 0.03 : b[3] - cut, x = a + (e - a) * ((i % SLICE) + 0.5) / SLICE, at = pos.length / 3;
      for (const [y, v] of [[b[1] + 0.04, 0], [b[4] - 0.05, 1]]) for (const k of [0, 1]) { pos.push(x, y, z); uv.push(k, v); side.push(z > 0 ? 1 : 0, x * 3.7 % 1); }
      idx.push(at, at + 1, at + 3, at, at + 3, at + 2);
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aSide', new THREE.Float32BufferAttribute(side, 2)); g.setIndex(idx);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uMoonS: air.uMoonS, uMoonN: air.uMoonN, uFine: air.uFine, uUpN: air.uUpN, uTime: air.uTime },
    vertexShader: `attribute vec2 aSide; uniform float uUpN; varying vec2 vUv,vS; varying vec3 vW; void main(){ vUv=uv; vS=aSide; vec3 q=position; bool s=aSide.x>.5; float d=uv.x*q.y/(s?${MOON.s.up.toFixed(3)}:uUpN); q.x-=d*(s?${MOON.s.side.toFixed(3)}:${MOON.n.side.toFixed(3)}); q.z+=s?-d:d; q.y*=1.-uv.x; vW=q; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    // まどの そばで こく、床へ 行くほど うすい。近づくと 消える（面が 見えない ように）
    fragmentShader: `uniform vec3 uMoonS,uMoonN; uniform float uTime,uFine; varying vec2 vUv,vS; varying vec3 vW;
      void main(){ float d=distance(vW,cameraPosition),a=pow(1.-vUv.x,1.25)*smoothstep(0.,.06,vUv.x)*smoothstep(0.,.22,vUv.y)*smoothstep(1.,.78,vUv.y); a*=smoothstep(.5,2.6,d)*exp(-d*.26)*smoothstep(.12,.75,abs(vW.x-cameraPosition.x)/d); // よこから 見ると 面の ふちが すじに なるので けす
        float n=.5+.5*sin(vW.x*3.1+vW.y*2.3+uTime*.23+vS.y*6.)*sin(vW.z*2.7-vW.y*1.9-uTime*.17); a*=.55+.45*n;
        vec3 c=mix(uMoonN,uMoonS,vS.x); c=mix(vec3(dot(c,vec3(.33))),c,.62); float big=max(c.r,c.b); c/=1.+.55*max(0.,big-2.); gl_FragColor=vec4(c*a*.025*uFine,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 3; mesh.visible = idx.length > 0; mesh.name = 'shafts';
  return { mesh, update(t) { air.uTime.value = t; }, dispose() { g.dispose(); m.dispose(); } };
}
