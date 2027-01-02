// 建物の 質感：かべや 木の でこぼこ・ワックスの 床に うつる まど・まどの 形の 月あかり・すみの 暗さ。
// どれも 絵 1まい（まどの 場所）と 式だけ。光を ふやさないので 軽い。強さは ぜんぶ air の 数字で、とちゅうで 変えても 止まらない。
import * as THREE from 'three';
import { gi, GI_HEAD, GI_LIGHT, bounce } from './hikari.js';

const W = 2048, H = 128, TALL = 3; // まどの 絵：よこ＝階の 長さ、たて＝3m。赤＝南の まど、緑＝北の まど
const cv = typeof document === 'undefined' ? null : document.createElement('canvas'); if (cv) { cv.width = W; cv.height = H; }
const map = cv ? new THREE.CanvasTexture(cv) : null; if (map) { map.minFilter = THREE.LinearMipmapLinearFilter; map.anisotropy = 4; }
// 月の むき：1m 南へ 行くと どれだけ 上がるか・東へ ずれるか
export const MOON = { s: { up: 1.02, side: 0.43, z: 3 }, n: { up: 0.9, side: -0.2, z: -7 } };
export const air = {
  uFine: { value: 1 }, uWin: { value: map }, uSpan: { value: new THREE.Vector4(0, 1, 0, 0) }, // x0, はば, まどが あるか, 床の つや
  uMoonS: { value: new THREE.Color() }, uMoonN: { value: new THREE.Color() }, uSky: { value: new THREE.Color() }, uUpN: { value: 0.9 }, uTime: { value: 0 }, ...gi
};
const NIGHT = { s: new THREE.Color(1.9, 2.6, 3.9), n: new THREE.Color(0.62, 0.86, 1.4), sky: new THREE.Color(0.10, 0.17, 0.34) }, DUSK = { s: new THREE.Color(0, 0, 0), n: new THREE.Color(5.6, 2.5, 0.95), sky: new THREE.Color(1.5, 0.66, 0.3) }, MORN = { s: new THREE.Color(0, 0, 0), n: new THREE.Color(3.6, 3.1, 2.3), sky: new THREE.Color(0.95, 1.05, 1.1) };
// day 0〜1・dusk 0〜1 に あわせて、まどから 入る 光の 色を かえる
export function sunlight(day = 0, dusk = 0) {
  bounce(day, dusk);
  const d = Math.max(0, Math.min(1, day)), k = Math.max(0, Math.min(1, dusk));
  air.uUpN.value = MOON.n.up + ((0.62 + (0.44 - 0.62) * k) - MOON.n.up) * d; // 夕日は ひくい
  for (const [u, n] of [['uMoonS', 's'], ['uMoonN', 'n'], ['uSky', 'sky']]) air[u].value.copy(MORN[n]).lerp(DUSK[n], k).lerp(NIGHT[n], 1 - d);
}
sunlight();
// 階が かわる たびに、まどの 場所を かきなおす
export function setWindows(data) {
  const [x0, , x1] = data.bounds || [0, 0, 1], list = (data.glass || []).filter(b => b[3] - b[0] > 0.5 && (Math.abs((b[2] + b[5]) / 2 - MOON.s.z) < 0.3 || Math.abs((b[2] + b[5]) / 2 - MOON.n.z) < 0.3));
  air.uSpan.value.set(x0, Math.max(1, x1 - x0), list.length ? 1 : 0, 1); if (!cv) return;
  const g = cv.getContext('2d'), X = x => (x - x0) / (x1 - x0) * W, Y = y => (1 - y / TALL) * H; g.globalCompositeOperation = 'source-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  for (const b of list) { const south = b[2] > 0, cut = south ? 0.05 : 0.17, mid = (b[0] + b[3]) / 2; g.fillStyle = south ? '#f00' : '#0f0'; for (const [p, q] of [[b[0] + cut, mid - 0.03], [mid + 0.03, b[3] - cut]]) g.fillRect(X(p), Y(b[4] - 0.05), X(q) - X(p), Y(b[1] + 0.04) - Y(b[4] - 0.05)); }
  map.needsUpdate = true;
}

const F = v => `(${Number(v).toFixed(4)})`;
// 世界の 場所 vW と 面の 向き vF から、まどの あかり・うつりこみを 出す
export const HEAD = GI_HEAD + `
uniform sampler2D uWin; uniform vec4 uSpan; uniform vec3 uMoonS,uMoonN,uSky; uniform float uFine,uUpN;
float winAt(vec2 q,float lod,bool south){ if(q.y<0.||q.y>3.) return 0.; vec2 u=vec2((q.x-uSpan.x)/uSpan.y,q.y/3.); if(u.x<0.||u.x>1.) return 0.; vec2 t=textureLod(uWin,u,lod).rg; return south?t.r:t.g; }
vec3 moonOn(vec3 p,vec3 n){
  if(uSpan.z<.5) return vec3(0.);
  if(p.z>0.){ float d=${F(MOON.s.z)}-p.z; vec3 l=normalize(vec3(${F(MOON.s.side)},${F(MOON.s.up)},1.)); return uMoonS*winAt(vec2(p.x+d*${F(MOON.s.side)},p.y+d*${F(MOON.s.up)}),.2+d*.5,true)*max(0.,dot(n,l)); }
  float d=p.z-${F(MOON.n.z)}; vec3 l=normalize(vec3(${F(MOON.n.side)},uUpN,-1.)); return uMoonN*winAt(vec2(p.x+d*${F(MOON.n.side)},p.y+d*uUpN),1.+d*.8,false)*max(0.,dot(n,l));
}
vec3 shineOf(vec3 p,vec3 n,float gloss,float rough){
  if(uSpan.z<.5) return vec3(0.); vec3 v=normalize(p-cameraPosition),r=reflect(v,n); bool south=p.z>0.; float to=south?${F(MOON.s.z)}-p.z:${F(MOON.n.z)}-p.z; if(r.z*to<=0.) return vec3(0.); float t=to/r.z; if(t>26.) return vec3(0.);
  vec3 h=p+r*t; float f=.035+.965*pow(1.-max(0.,dot(-v,n)),5.); return uSky*(1.25-.28*h.y)*winAt(h.xy,1.2+rough*log2(1.+t*2.2),south)*f*gloss*3.4*smoothstep(26.,9.,t);
}
`;
// まわりの 暗さ：まどの ほうを 向いた 面は 明るく、まどの かべ じたいと 床ぎわは 暗い
export const AMBIENT = GI_LIGHT + `else { vec3 wn=inverseTransformDirection(normal,viewMatrix); float face=vW.z>0.?wn.z:-wn.z; float a=uSpan.z>.5?.98+.44*max(0.,face)-.24*max(0.,-face)+.10*max(0.,wn.y):1.; float foot=mix(1.,mix(.5,1.,smoothstep(0.,.26,vW.y)),step(0.,vW.y)*(1.-smoothstep(.6,.9,abs(wn.y)))); reflectedLight.indirectDiffuse*=mix(1.,a*foot,uFine); reflectedLight.directDiffuse*=mix(1.,.45+.55*foot,uFine); }`;
