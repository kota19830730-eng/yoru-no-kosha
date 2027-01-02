// 回りこむ 光：まどから 入った 光が、かべや 床で はね返って 部屋に 広がる ようすを、先に 計算した 箱（sozai/hikari・作り方は tools/hikari.js）から 読む。
// ふつうの 材質（Lambert・Phong）には 自動で つく。読めるまでは 今までの 一様な 明かり。
import * as THREE from 'three';

const vol = () => { const t = new THREE.Data3DTexture(new Uint8Array([0, 128, 128, 128]), 1, 1, 1); t.needsUpdate = true; return t; };
export const gi = {
  uGiA: { value: vol() }, uGiB: { value: vol() }, uGiO: { value: new THREE.Vector4(0, 0, 0, 0) }, uGiS: { value: new THREE.Vector3(1, 1, 1) }, // はしの 場所と つよさ・1／大きさ
  uGiSky: { value: new THREE.Color() }, uGiS2: { value: new THREE.Color() }, uGiN2: { value: new THREE.Color() }, uGiBase: { value: 0.5 } // 空の 光・南の 月の はね返り・北（教室）の 日や 月の はね返り・下地の 明るさ
};
const NIGHT = { sky: new THREE.Color(1.0, 1.4, 2.45), s: new THREE.Color(3.3, 4.4, 6.9), n: new THREE.Color(4.6, 6.0, 9.0), base: 0.92 };
const DUSK = { sky: new THREE.Color(4.8, 3.5, 3.1), s: new THREE.Color(0, 0, 0), n: new THREE.Color(25, 14, 7.4), base: 0.36 }, MORN = { sky: new THREE.Color(5.4, 6.0, 6.8), s: new THREE.Color(0, 0, 0), n: new THREE.Color(19, 15.5, 11), base: 0.36 };
export function bounce(day = 0, dusk = 0) { const d = Math.max(0, Math.min(1, day)), k = Math.max(0, Math.min(1, dusk)); for (const [u, n] of [['uGiSky', 'sky'], ['uGiS2', 's'], ['uGiN2', 'n']]) gi[u].value.copy(MORN[n]).lerp(DUSK[n], k).lerp(NIGHT[n], 1 - d); gi.uGiBase.value = (MORN.base + (DUSK.base - MORN.base) * k) * d + NIGHT.base * (1 - d); }
bounce();

const got = {}; let want = 0;
const fetchOne = n => got[n] ||= fetch(new URL(`../../sozai/hikari/${n}.bin`, import.meta.url)).then(r => { if (!r.ok) throw new Error('hikari ' + r.status); return r.arrayBuffer(); }).then(b => {
  const [x, y, z, cell, nx, ny, nz] = new Float32Array(b, 0, 7), N = nx * ny * nz * 4, tex = k => { const t = new THREE.Data3DTexture(new Uint8Array(b, 28 + N * k, N), nx, ny, nz); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  return { A: tex(0), B: tex(1), o: [x - cell / 2, y - cell / 2, z - cell / 2], s: [nx * cell, ny * cell, nz * cell] };
});
// 階が かわる たびに
export async function useLight(n) { want = n; gi.uGiO.value.w = 0; try { const v = await fetchOne(n); if (want !== n) return; gi.uGiA.value = v.A; gi.uGiB.value = v.B; gi.uGiO.value.set(...v.o, 1); gi.uGiS.value.set(...v.s.map(q => 1 / q)); } catch (e) { delete got[n]; } }

export const GI_HEAD = `
#ifndef GI_ON
#define GI_ON
uniform highp sampler3D uGiA,uGiB; uniform vec4 uGiO; uniform vec3 uGiS,uGiSky,uGiS2,uGiN2; uniform float uGiBase;
// p＝世界の 場所、n＝面の 向き。かえす 値＝当たる 光（色を かける 前）、open＝まわりの ひらけ具合
vec3 giAt(vec3 p,vec3 n,out float open){
  vec3 u=(p+n*.17-uGiO.xyz)*uGiS; vec3 e=clamp(u,0.,1.); vec4 a=texture(uGiA,e),b=texture(uGiB,e); float out_=smoothstep(.0,.35,length((u-e)/uGiS));
  float la=a.r*a.r*.5,lb=b.r*b.r*.25; vec3 va=(a.gba*2.-1.)*la; vec2 vb=(b.ba*2.-1.)*lb; open=mix(b.g,.8,out_);
  float ea=max(0.,la+2.*dot(va,n)),eb=max(0.,lb+2.*(vb.x*n.y+vb.y*n.z)); return (uGiSky*ea+mix(uGiN2,uGiS2,smoothstep(-.3,.3,p.z))*eb)*(1.-out_)+uGiSky*(.34+.3*n.y)*smoothstep(.4,1.2,abs(u.z-e.z)/uGiS.z); // 建物の 外は 空の 光
 
}
#endif
`;
// reflectedLight.indirectDiffuse を おきかえる
export const GI_LIGHT = `if(uGiO.w>.5){ vec3 gn=inverseTransformDirection(normal,viewMatrix),gp=transpose(mat3(viewMatrix))*(-vViewPosition)+cameraPosition; float op; vec3 gl=giAt(gp,gn,op); float oc=smoothstep(.12,.86,op); reflectedLight.indirectDiffuse=reflectedLight.indirectDiffuse*uGiBase*mix(.34,1.,oc)+material.diffuseColor*gl; }`;

// ふつうの 材質に つける
THREE.Material.prototype.onBeforeCompile = function (s) {
  if (!this.isMeshLambertMaterial && !this.isMeshPhongMaterial) return; Object.assign(s.uniforms, gi);
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + GI_HEAD).replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + GI_LIGHT);
};
