// とびらの おふだ。ふしぎが とけると、ひとりでに めくれて、すみの 字が 炭火の ように 光り、はしから やぶれて 舞いちる（だんどりは mysteries/miseba.js の createPeel）。
// 紙＝ふぞろいな 切れはし（やぶれ目の 地図 tear）の 集まり。動きは ぜんぶ 絵の プログラム（GLSL の place）が 時間から 計算する。turn＝向き（廊下がわを 向ける）
import * as THREE from 'three';
import { sealPaper, sealInk, sealAto, glare } from './textures.js';
import { rng } from './ink.js';
import { YABURE } from '../mysteries/miseba.js';

const W = 0.24, H = 0.6, MW = 256, MH = 640, GRID = 0.0125, SPARK = 170, BASE = THREE.Material.prototype;
const cut = k => Math.max(0, Math.min(1, k)), soft = k => { const q = cut(k); return q * q * (3 - 2 * q); };
// やぶれる 線（右の はしから 左へ ななめ下）。GLSL の lineY と 同じ
const lineY = x => 0.055 + x * 0.42;

// やぶれ目の 地図：R＝どの 切れはしか、G＝やぶれ目までの 近さ（0〜8mm）
function tear(no) {
  const r = rng(71 + no * 13), seeds = [], map = new Uint8Array(MW * MH * 4);
  for (let y = 0; y < 9; y++) for (let x = 0; x < 3; x++) if (r() < 0.9) seeds.push([((x + 0.5 + (r() - 0.5) * 1.05) / 3 - 0.5) * W, ((y + 0.5 + (r() - 0.5) * 1.05) / 9 - 0.5) * H]);
  const lat = Array.from({ length: 4096 }, () => r() - 0.5), n2 = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = u * u * (3 - 2 * u), t = v * v * (3 - 2 * v), q = (i, j) => lat[((i & 63) + (j & 63) * 64)]; return (q(a, b) * (1 - s) + q(a + 1, b) * s) * (1 - t) + (q(a, b + 1) * (1 - s) + q(a + 1, b + 1) * s) * t; };
  const box = seeds.map(() => [9, 9, -9, -9]);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) {
    const x = ((i + 0.5) / MW - 0.5) * W, y = ((j + 0.5) / MH - 0.5) * H, wx = x + n2(x * 38 + 9, y * 38) * 0.030 + n2(x * 170, y * 170 + 5) * 0.007, wy = y + n2(x * 38, y * 38 + 31) * 0.030 + n2(x * 170 + 17, y * 170) * 0.007, low = wy < lineY(wx);
    let a = 9, b = 9, id = 0; seeds.forEach(([sx, sy], k) => { const d = Math.hypot(wx - sx, (wy - sy) * 0.8) + ((sy < lineY(sx)) === low ? 0 : 0.5); if (d < a) { b = a; a = d; id = k; } else if (d < b) b = d; });
    const edge = Math.min((b - a) / 2, Math.abs(wy - lineY(wx)) * 0.9), o = (j * MW + i) * 4; map[o] = id; map[o + 1] = Math.min(255, edge / 0.008 * 255); const q = box[id]; q[0] = Math.min(q[0], x); q[1] = Math.min(q[1], y); q[2] = Math.max(q[2], x); q[3] = Math.max(q[3], y);
  }
  const t = new THREE.DataTexture(map, MW, MH); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return { t, seeds, box };
}

const PLACE = `
uniform float uT,uWind,uTear,uFly,uLoose; // uLoose＝とびらが あいてからの 秒（のこった 角も おちる）
 
attribute vec4 aC; attribute vec4 aR; attribute vec4 aEnd; attribute vec3 aTime; // aC：まん中 xy・番号・のこる（1）、aEnd：おちる 所 xyz・うらがえる（±1）、aTime：まつ・かかる 秒・はね上がり
float lineY(float x){ return .055+x*.42; }
mat3 rX(float a){ float s=sin(a),c=cos(a); return mat3(1.,0.,0.,0.,c,s,0.,-s,c); }
mat3 rY(float a){ float s=sin(a),c=cos(a); return mat3(c,0.,-s,0.,1.,0.,s,0.,c); }
mat3 rZ(float a){ float s=sin(a),c=cos(a); return mat3(c,s,0.,-s,c,0.,0.,0.,1.); }
// はってある 紙：上は のりで とまり、下ほど 風に めくれる。half＝やぶれ目の 下がわ（1）か 上がわ（0）
vec3 sheet(vec2 p,float half_){
  float s=.5-p.y/${H.toFixed(2)},ex=p.x/${(W / 2).toFixed(2)},w=uWind*s*s; 
  vec3 o=vec3(p,.003); o.z+=.020*smoothstep(.80,1.,s)*ex*ex+.006*smoothstep(.06,0.,s)*ex*ex; // 古い 紙の そり
  o.z+=w*(.105+.050*sin(uT*5.3-s*4.6+p.x*5.)+.022*sin(uT*13.-s*9.+p.x*17.))+uWind*s*.009*sin(uT*34.-s*26.+p.x*30.); o.x+=w*.020*sin(uT*4.1-s*3.); o.y+=w*.045;
  float ly=lineY(p.x),tip=mix(.145,-.125,uTear),past=p.x-tip;
  if(half_>.5){ float k=smoothstep(-.03,.13,past)*uTear; vec2 c=vec2(tip,lineY(tip)),d=o.xy-c; float a=-k*(.50+.10*sin(uT*9.)); d=mat2(cos(a),sin(a),-sin(a),cos(a))*d; o.xy=c+d; o.z+=k*(.055+.35*max(0.,past)*(1.-.5*smoothstep(0.,.35,ly-p.y))); }
  else { float k=smoothstep(0.,.10,past)*uTear*smoothstep(.13,0.,p.y-ly); o.z+=k*k*.060; o.y+=k*k*.030; }
  return o;
}
float flown=0.;
vec3 place(vec2 p){
  float half_=step(aC.y,lineY(aC.x)); vec3 o=sheet(p,half_); if(uFly<0.) return o;
  if(aC.w>.5&&uLoose<0.){ float s=clamp((aC.y+.06-p.y)/.1,0.,1.); o.z+=s*s*.035*smoothstep(0.,.3,uFly)*(1.+.25*sin(uT*3.+aR.x*6.)*exp(-uFly)); return o; }
  float t=max(0.,(aC.w>.5?uLoose:uFly)-aTime.x),u=min(1.,t/aTime.y),k=1.-pow(1.-u,2.3),env=4.*u*(1.-u); flown=smoothstep(0.,.05,t); vec3 c=sheet(aC.xy,half_),d=o-c;
  float cv=(aR.y-.5)*9.*(1.-.55*u)+sin(t*11.+aR.x*6.)*2.2*env, q=dot(d.xy,vec2(cos(aR.z*6.283),sin(aR.z*6.283))); d.z=mix(d.z,abs(cv)*q*q*aEnd.w,smoothstep(0.,.25,u)); // とんで いる あいだ しなる
  float turns=floor(aR.w*2.2)+1.; d=rZ((aR.x-.5)*5.*k+.5*sin(t*4.3+aR.y*6.)*env)*d; d=rX(mix(0.,(aR.y<.5?-1.:1.)*turns*6.2831-1.5708*aEnd.w,1.-pow(1.-u,1.7))+.75*sin(t*5.1+aR.z*6.)*env*u)*d; d=rY((aR.z-.5)*7.*k)*d;
  vec3 e=mix(c,aEnd.xyz,k); e.y=mix(c.y+aTime.z*sin(min(1.,t/.55)*1.5708),aEnd.y,smoothstep(.10,1.,u)); e.x+=sin(t*2.7+aR.x*6.283)*.17*env; e.z+=cos(t*2.3+aR.w*6.283)*.10*env; e.y+=abs(sin(t*2.7+aR.x*6.283))*.05*env;
  return e+d;
}
varying vec2 vP; varying float vId,vTorn;
`;
// めんの 向きは となりの 点との 差から
const VERT = s => s.replace('#include <common>', '#include <common>\n' + PLACE).replace('#include <beginnormal_vertex>', 'vec3 P0=place(position.xy),Px=place(position.xy+vec2(.004,0.)),Py=place(position.xy+vec2(0.,.004)); vec3 objectNormal=normalize(cross(Px-P0,Py-P0)+vec3(0.,0.,1e-9));')
  .replace('#include <begin_vertex>', `vec3 transformed=P0; vP=position.xy; vId=aC.z; { float h_=step(aC.y,lineY(aC.x)); vTorn=max(flown,smoothstep(-.005,.01,position.x-mix(.145,-.125,uTear))*step(.001,uTear)*step(abs(position.y-lineY(position.x)),.05)*.99); }`);
const CUT = `vec2 uvP=vP/vec2(${W.toFixed(2)},${H.toFixed(2)})+.5; if(uvP.x<0.||uvP.y<0.||uvP.x>1.||uvP.y>1.) discard; vec4 tr=texture2D(uMap,uvP); if(abs(tr.r*255.-vId)>.5) discard;`;

export function createSeals(places, turn, texts, flags, keep, root, peel, open) { // open()＝とびらの あきぐあい 0〜1
  const v = peel.v, born = performance.now(), inkOf = []; let loose = open() > 0 ? -99 : 0; // のこった 角が おちはじめた 時刻
  // うしろの かべに うつる 明かり（炭火の いろ）
  const lamp = new THREE.Mesh(keep(new THREE.PlaneGeometry(1, 1)), keep(new THREE.MeshBasicMaterial({ map: keep(glare()), color: 0xff6a24, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: true, opacity: 0, fog: false }))); lamp.visible = false; lamp.rotation.y = turn; root.add(lamp);
  const list = places.map((at, no) => {
    const { t: map, seeds, box } = tear(no); keep(map); const r = rng(311 + no * 7), P = [], C = [], R = [], E = [], T = [], I = [], ink = keep(sealInk(texts[no])); inkOf.push(ink);
    const last = seeds.reduce((b, s, i) => Math.abs(s[0]) + Math.abs(s[1] + 0.12) < Math.abs(seeds[b][0]) + Math.abs(seeds[b][1] + 0.12) ? i : b, 0); // さいごに おちる 1まい
    seeds.forEach(([cx, cy], id) => {
      const q = box[id]; if (q[0] > q[2]) return; const stay = cy > H * 0.41 && Math.abs(cx) > W * 0.2 ? 1 : 0, hero = id === last, far = hero ? 0.34 : 0.22 + r() ** 1.6 * 2.3, side = (r() < 0.5 ? -1 : 1) * (far > 0.9 ? 0.34 + r() * 0.7 : r() * 0.85); let x = hero ? -cx - 0.05 : side + cx;
      const z = at[2] - x * Math.sin(turn); x = (at[2] - Math.max(0.35, Math.min(2.65, z))) / Math.sin(turn); // ろうかの はばから 出ない
      const a4 = [cx, cy, id, stay], r4 = [r(), hero ? 0.62 : r(), r(), hero ? 0.1 : r()], e4 = [x, 0.005 - at[1] + id * 0.0005, far, r() < 0.3 && !hero ? -1 : 1], t3 = [hero ? 0.16 : r() * 0.16 + Math.abs(cy - lineY(cx)) * 0.35, hero ? 2.45 : 1.25 + r() * 0.85, hero ? 0.16 : 0.06 + r() * 0.42];
      const nx = Math.max(2, Math.ceil((q[2] - q[0]) / GRID)), ny = Math.max(2, Math.ceil((q[3] - q[1]) / GRID)), base = P.length / 3;
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { P.push(q[0] - 0.0006 + (q[2] - q[0] + 0.0012) * i / nx, q[1] - 0.0006 + (q[3] - q[1] + 0.0012) * j / ny, 0); C.push(...a4); R.push(...r4); E.push(...e4); T.push(...t3); }
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = base + j * (nx + 1) + i; I.push(a, a + 1, a + nx + 2, a, a + nx + 2, a + nx + 1); }
    });
    const geo = keep(new THREE.BufferGeometry()); for (const [n, a, k] of [['position', P, 3], ['normal', P.map((_, i) => i % 3 === 2 ? 1 : 0), 3], ['aC', C, 4], ['aR', R, 4], ['aEnd', E, 4], ['aTime', T, 3]]) geo.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); geo.setIndex(I);
    const u = { uT: { value: 0 }, uWind: { value: 0.1 }, uTear: { value: 0 }, uFly: { value: -1 }, uLoose: { value: -1 }, uMap: { value: map }, uInk: { value: ink }, uPaper: { value: keep(sealPaper(no)) }, uGlow: { value: 0 }, uHeat: { value: 0 } };
    const mat = keep(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }));
    mat.onBeforeCompile = s => { BASE.onBeforeCompile.call(mat, s); Object.assign(s.uniforms, u); s.vertexShader = VERT(s.vertexShader);
      s.fragmentShader = 'varying vec2 vP; varying float vId,vTorn; uniform sampler2D uMap,uInk,uPaper; uniform float uGlow,uHeat,uT;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        ${CUT} vec2 iu=uvP; vec3 pc=texture2D(uPaper,iu).rgb; vec4 ik=texture2D(uInk,iu); bool back_=!gl_FrontFacing; // ik：r＝すみ・g＝しゅ（赤）・b＝すみの まわり・a＝1
        float hot=smoothstep(ik.a*.9,ik.a*.9+.12,uGlow*1.05),gone=uHeat; 
        vec3 col=pc; if(back_) col=pc*vec3(.95,.93,.88)*(1.-ik.r*.16); else { col=mix(col,vec3(.50,.045,.022),ik.g*.90); col=mix(col,mix(vec3(.012,.011,.012),pc*vec3(.50,.34,.22),gone*.8),ik.r*.97); }
        float rim=(1.-smoothstep(.10,.34+.30*fract(sin(dot(floor(vP*900.),vec2(12.9,78.2)))*43758.5),tr.g))*vTorn; col=mix(col,vec3(.86,.82,.72),rim*.92); diffuseColor.rgb=col;`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fl=.82+.18*sin(uT*9.+vP.y*60.+ik.a*19.)*sin(uT*5.3+vP.x*80.); float k=hot*(1.-gone)*(back_?.35:1.); vec3 ember=mix(vec3(1.,.10,.01),vec3(1.,.36,.06),smoothstep(.55,1.,ik.r)*smoothstep(.3,1.,uGlow)*fl); totalEmissiveRadiance+=ember*ik.r*k*fl*1.5+vec3(.80,.13,.015)*ik.b*k*fl*.34; }`);
    };
    mat.customProgramCacheKey = () => 'ofuda';
    const shade = keep(new THREE.MeshDepthMaterial({ side: THREE.DoubleSide })); shade.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + PLACE).replace('#include <begin_vertex>', 'vec3 transformed=place(position.xy); vP=position.xy; vId=aC.z; vTorn=flown;'); s.fragmentShader = 'varying vec2 vP; varying float vId,vTorn; uniform sampler2D uMap;\n' + s.fragmentShader.replace('#include <map_fragment>', CUT + '\n#include <map_fragment>'); }; shade.customProgramCacheKey = () => 'ofudaKage';
    const m = new THREE.Mesh(geo, mat); m.customDepthMaterial = shade; m.position.set(...at); m.rotation.y = turn; m.frustumCulled = false; root.add(m);
    // はがれた あと：日に やけて いない 四角と のり
    const ato = new THREE.Mesh(keep(new THREE.PlaneGeometry(W * 1.06, H * 1.03)), keep(new THREE.MeshLambertMaterial({ map: keep(sealAto(no)), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }))); ato.position.set(at[0] - Math.sin(turn) * 0.004, at[1], at[2]); ato.rotation.y = turn; ato.userData.noCast = true; root.add(ato);
    return { m, u, at, ato, ink, flag: flags[no] };
  });
  // 火の粉（すみの 字から はなれる）と 紙の けば
  const A = [], B = [], K = [], ID = []; { const r = rng(5), img = inkOf[0].userData.dots; for (let i = 0; i < SPARK; i++) { const fuzz = i % 5 === 0, d = img[(r() * img.length) | 0]; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { A.push(fuzz ? (r() - 0.5) * W : d[0] * W, fuzz ? lineY(0) + (r() - 0.5) * 0.3 : d[1] * H, 0.02); B.push(x, y, 0, 0); } const q = [r(), r(), r(), fuzz ? 1 : 0]; for (let c = 0; c < 4; c++) K.push(...q); const b = i * 4; ID.push(b, b + 1, b + 2, b, b + 2, b + 3); } }
  const sg = keep(new THREE.BufferGeometry()); sg.setAttribute('position', new THREE.Float32BufferAttribute(A, 3)); sg.setAttribute('aQ', new THREE.Float32BufferAttribute(B, 4)); sg.setAttribute('aK', new THREE.Float32BufferAttribute(K, 4)); sg.setIndex(ID);
  const su = { uS: { value: -1 }, uBurst: { value: 1 } }, sparks = new THREE.Mesh(sg, keep(new THREE.ShaderMaterial({ uniforms: su, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, vertexShader: `attribute vec4 aQ,aK; uniform float uS,uBurst; varying vec2 vQ; varying vec4 vC;
    void main(){ bool early=aK.x<.28&&aK.w<.5; float t=uS-(early?aK.y*uBurst:uBurst+aK.y*.22),L=1.0+aK.z*1.7,u=t/L; vQ=aQ.xy; vC=vec4(0.); gl_Position=vec4(2.,2.,2.,1.); if(t<0.||u>1.) return;
      float pw=early?.25:1.,e=1.-exp(-t*2.4); vec3 p=position; float a=aK.x*6.283+aK.y*9.; p.x+=cos(a)*(.10+.55*aK.z)*e*pw+sin(t*3.1+aK.y*6.283)*.07*u; p.z+=(.05+.95*aK.y)*e*pw; p.y+=sin(a)*.30*e*pw+t*(aK.w>.5?-.12:.16+.20*aK.x)+sin(t*4.+aK.z*6.)*.03;
      float s=(aK.w>.5?.0022:mix(.0030,.0075,aK.z*aK.z))*(1.-.5*u); vec4 m=modelViewMatrix*vec4(p,1.); m.xy+=aQ.xy*s*2.2; gl_Position=projectionMatrix*m; float f=smoothstep(0.,.06,t)*(1.-u)*(1.-.35*sin(t*(14.+aK.x*9.)+aK.y*6.)); vC=aK.w>.5?vec4(.50,.47,.40,f*.6):vec4(mix(vec3(1.,.80,.42),vec3(1.,.22,.03),smoothstep(.05,.7,u)),f); }`, fragmentShader: 'varying vec2 vQ; varying vec4 vC; void main(){ float d=length(vQ),a=exp(-d*d*5.)+.9*smoothstep(.42,.25,d); gl_FragColor=vec4(vC.rgb*vC.a*a*(1.-smoothstep(.85,1.,d)),1.); }' }))); sparks.frustumCulled = false; sparks.visible = false; root.add(sparks);

  let ready = 0; // はじめの 何コマかは 見えない まま 描いて、じゅんびを すませる（見せ場の とちゅうで 止まらない）
  return () => {
    const t = v.t, now = (performance.now() - born) / 1000; lamp.visible = sparks.visible = false; if (!loose && open() > 0.002) loose = now || 0.001; if (ready < 4) { ready++; lamp.visible = sparks.visible = true; lamp.material.opacity = 0; su.uS.value = -1; lamp.position.set(...places[0]); } const off = loose ? now - loose : -1;
    for (const s of list) {
      const u = s.u, gone = v.gone.has(s.flag), mine = t >= 0 && s.flag === v.flag; u.uT.value = now; s.ato.visible = (gone || mine && t > YABURE.fly) && off < 0.25; s.ato.material.opacity = off < 0 ? 1 : 1 - off / 0.25; if (ready < 4) { s.ato.visible = true; if (!gone) s.ato.material.opacity = 0; } u.uLoose.value = off;
      if (!mine) { const q = t - YABURE.fly - 0.05, gust = t >= 0 && !gone && q > 0 ? Math.exp(-q * 1.5) * soft(q / 0.12) : 0; u.uWind.value = 0.10 + gust * 0.8; u.uTear.value = gone ? 1 : 0; u.uFly.value = gone ? 99 : -1; u.uGlow.value = 0; u.uHeat.value = gone ? 1 : 0; continue; }
      const fly = t - YABURE.fly, glow = soft((t - YABURE.glow) / (YABURE.tear - YABURE.glow + 0.25)); u.uT.value = t + 20;
      u.uWind.value = 0.10 + 0.75 * soft((t - YABURE.shake) / 1.5) * (0.8 + 0.2 * Math.sin(t * 3.1)); u.uTear.value = 0.45 * soft((t - YABURE.tear) / 0.45) + 0.55 * soft((t - YABURE.tear - 0.5) / (YABURE.fly - YABURE.tear - 0.5)); u.uFly.value = fly >= 0 ? fly : -1;
      u.uGlow.value = glow; u.uHeat.value = soft((fly - 0.15) / 1.1);
      const warm = fly < 0 ? glow * (0.55 + 0.05 * Math.sin(t * 11) * Math.sin(t * 6.1)) : Math.exp(-fly * 1.5) * (0.6 + 0.4 * soft(fly / 0.15)); lamp.visible = warm > 0.005; lamp.position.set(s.at[0], s.at[1], s.at[2]); lamp.scale.set(1.9 + warm * 0.5, 2.1 + warm * 0.5, 1); lamp.material.opacity = warm * 0.34;
      sparks.visible = t > YABURE.glow + 0.4; sparks.position.set(...s.at); sparks.rotation.y = turn; su.uS.value = t - YABURE.glow - 0.4; su.uBurst.value = YABURE.fly - YABURE.glow - 0.4;
    }
  };
}
