// 面の 素材（本物の 床・かべ・木・金ぞく・布を 写した 絵）。Poly Haven（CC0）から 作った（作り方は tools/sozai/men.js）。
// 8まいを 1つの たばに して シェーダーへ わたすので、材質を ふやしても 描画の 回数は ふえない。読めるまでは 無地。
import * as THREE from 'three';

// 番号：0 床板・1 ろうか・2 しっくい・3 はがれた かべ・4 木・5 ぬった 鉄・6 布・7 天じょう・8 無地（紙・プラスチック）
export const MEN = { board: 0, hall: 1, wall: 2, peel: 3, wood: 4, metal: 5, cloth: 6, ceil: 7, flat: 8 }, COUNT = 8;
export const SIZE = [2, 2, 2, 1.8, 1.3, 1, 0.42, 2, 1]; // 絵 1まいが 何メートルか
const blank = v => { const t = new THREE.DataArrayTexture(new Uint8Array(4 * COUNT).map((_, i) => v[i % 4]), 1, 1, COUNT); t.needsUpdate = true; return t; };
export const men = { uMenC: { value: blank([127, 127, 127, 255]) }, uMenN: { value: blank([128, 128, 140, 255]) }, uMen: { value: 0 } };

export const grade = { lite: false }; // lite＝軽い 描き方（でこぼこ・うつりこみ・はがれを 省く）。main.js が 重い 端末で 立てて、材質を 作りなおす
let started = null;
// size＝1まいの 点の 数（重い 端末は 小さく）
export function loadMen(size = 1024, renderer) {
  return started ||= (async () => {
    const cv = document.createElement('canvas'), g = (cv.width = cv.height = size, cv.getContext('2d', { willReadFrequently: true })), sets = [new Uint8Array(size * size * 4 * COUNT), new Uint8Array(size * size * 4 * COUNT)];
    const one = async (i, k) => { const r = await fetch(new URL(`../../sozai/men/${i}${'cn'[k]}.webp`, import.meta.url)); if (!r.ok) throw new Error('sozai ' + r.status); const b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }); g.drawImage(b, 0, 0, size, size); b.close?.(); sets[k].set(g.getImageData(0, 0, size, size).data, size * size * 4 * i); };
    for (let i = 0; i < COUNT; i++) await Promise.all([one(i, 0), one(i, 1)]);
    sets.forEach((d, k) => { const t = new THREE.DataArrayTexture(d, size, size, COUNT); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = size > 512 ? 8 : 4; t.colorSpace = k ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.needsUpdate = true; renderer?.initTexture(t); men[k ? 'uMenN' : 'uMenC'].value = t; });
    men.uMen.value = 1; return true;
  })().catch(() => { started = null; return false; });
}

// 色の 番号から 素材を あてる（茶色＝木、灰色＝鉄、うすい 黄＝布や 紙…）
const C = new THREE.Color(), hsl = {};
export function kindOf(hex) {
  if (hex === 0xffffff) return MEN.flat; C.setHex(hex).getHSL(hsl, THREE.SRGBColorSpace); const h = hsl.h * 360, { s, l } = hsl;
  if (h > 14 && h < 42 && s > 0.16 && l < 0.66 && l > 0.1) return MEN.wood; if (l < 0.14) return MEN.flat; if (s < 0.2 && l < 0.76) return MEN.metal; return MEN.flat;
}

const arr = a => `float[9](${a.map(v => v.toFixed(3)).join(',')})`;
export const MEN_HEAD = `uniform mediump sampler2DArray uMenC,uMenN; uniform float uMen; varying vec3 vMen;
const float MEN_SIZE[9]=${arr(SIZE)};
const float MEN_COLOR[9]=${arr([1, 0.85, 0.9, 1, 0.95, 0.8, 0.8, 0.4, 0.12])};
const float MEN_BUMP[9]=${arr([0.9, 0.5, 0.8, 1, 0.7, 0.7, 0.8, 0.28, 0.25])};
vec3 menRaise(vec3 N,vec3 eye,vec2 uv,vec2 n){ vec3 q0=dFdx(eye),q1=dFdy(eye); vec2 s0=dFdx(uv),s1=dFdy(uv); vec3 a=cross(q1,N),b=cross(N,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y; float d=max(dot(T,T),dot(B,B)),k=d<1e-12?0.:inversesqrt(d); return normalize(T*(n.x*k)+B*(n.y*k)+N); }
`;
