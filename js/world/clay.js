// お化けの 形（shapes.js）を 読み、はだ・石・布の 質感を つける。
// 色と ざらざらは 絵でなく 式（GLSL）で 決めるので、近づいても ぼやけない。
import * as THREE from 'three';
import { SHAPES3D } from './shapes.js';

const bytes = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
export function shape(name) {
  const [n, m, x, y, z, size, data] = SHAPES3D[name], buf = bytes(data), q = new Uint16Array(buf, 0, n * 3), p = new Float32Array(n * 3), o = [x, y, z]; for (let i = 0; i < p.length; i++) p[i] = o[i % 3] + q[i] / 65535 * size;
  const g = new THREE.BufferGeometry(), raw = new Int8Array(buf, n * 6, n * 4), nor = new Int8Array(n * 3), ao = new Uint8Array(n); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) nor[i * 3 + k] = raw[i * 4 + k]; ao[i] = Math.max(0, raw[i * 4 + 3]) * 2; }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('ao', new THREE.BufferAttribute(ao, 1, true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, n * 10, m), 1)); return g;
}

// むらの もと：32³ の らんすう。計算で 作るより ずっと 軽い（タブレットの ため）
export const grid = (() => { const N = 32, d = new Uint16Array(N * N * N); let q = 12345; for (let i = 0; i < d.length; i++) { q = Math.imul(q ^ (q >>> 15), 1 | q) + 0x6d2b79f5 | 0; d[i] = THREE.DataUtils.toHalfFloat(((q ^ (q >>> 14)) >>> 0) / 4294967295); } const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.needsUpdate = true; return { value: t }; })();
export const NOISE = `
uniform highp sampler3D uGrid;
float noise3(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return texture(uGrid,(i+f+.5)/32.).r; }
float fbm(vec3 p){ return noise3(p)*.55+noise3(p*2.1+3.1)*.3+noise3(p*4.3+7.7)*.15; }
float crack(vec3 p,float w){ float n=fbm(p); return 1.-smoothstep(0.,w,abs(n-.5)); }
`;
// p＝その 場所（m）、n＝面の 向き、ao＝すみの 明るさ。c＝色、gloss＝てかり、h＝でこぼこ（m）を 決める
const SKINS = {
  // 古い プラスチック：右半分は きんにくの 赤茶。目の玉・歯・だい
  jinBody: { shine: 46, rim: [0x8fb4ff, 0.32], code: `
    float grime=fbm(p*9.),fine=noise3(p*170.); vec3 a=vec3(.40,.325,.21),b=vec3(.205,.080,.060); c=mix(a,b,smoothstep(-.001,.001,p.x)); c*=.62+.65*grime; c=mix(c*vec3(.34,.26,.2),c,smoothstep(.25,.95,ao)); gloss=.5+.4*grime; h=fine*.00025;
    if(p.y<.068){ c=vec3(.05,.055,.065)*(.6+.8*grime); gloss=.25; } else if(p.z< -.112&&abs(p.x)<.015&&p.y<.7){ c=vec3(.12); gloss=1.; }
    if(p.z>.05&&p.z<.0795&&abs(p.x)<.161&&p.y>.79&&p.y<1.27){ c=vec3(.028,.018,.016)*(.6+.7*grime); gloss=.05; }
    float sc=crack(p*vec3(26.,12.,26.),.016)*smoothstep(.5,.62,noise3(p*5.))*(p.z>.05&&abs(p.x)<.18&&p.y>.76&&p.y<1.3?0.:1.); c*=1.-.6*sc;` },
  jinHead: { shine: 60, rim: [0x8fb4ff, 0.34], code: `
    float grime=fbm(p*13.+4.),fine=noise3(p*190.); vec3 q=p/1.2,a=vec3(.42,.34,.225),b=vec3(.21,.077,.057); c=mix(a,b,smoothstep(-.001,.001,p.x)); c*=.6+.7*grime; c=mix(c*vec3(.2,.13,.1),c,smoothstep(.2,.95,ao)); gloss=.5+.4*grime; h=fine*.0002;
    float sc=crack(p*vec3(24.,17.,24.)+9.,.02)*smoothstep(.42,.55,noise3(p*9.+2.))*step(p.x,0.); c*=1.-.75*sc;
    if(AWAKE<.5&&p.z>.03){ float ex=abs(q.x)-.0335; c*=1.-.92*(1.-smoothstep(.0007,.0022,abs(q.y+.002-ex*ex*16.)))*step(abs(ex),.0175); }
    vec3 e=vec3(sign(q.x)*.0335,.002,.068); float r=length(q-e); if(AWAKE>.5&&r<.0192){ vec3 d=normalize(q-e),g=normalize(vec3(-sign(q.x)*.05,.0,1.)); float t=acos(clamp(dot(d,g),-1.,1.)); float an=atan(d.y,d.x);
      c=vec3(.50,.465,.36)*(.25+.75*ao); c=mix(c,vec3(.26,.11,.06),.6*smoothstep(.5,1.15,t)*smoothstep(.45,.62,noise3(vec3(an*7.,t*3.,q.x*200.)))); c=mix(c,mix(vec3(.13,.15,.13),vec3(.03,.035,.03),noise3(vec3(an*9.,t*2.,1.))),1.-smoothstep(.46,.50,t)); c=mix(c,vec3(.015),1.-smoothstep(.17,.20,t)); c*=.75+.25*smoothstep(.0,.03,abs(t-.48)); c+=vec3(.9)*(1.-smoothstep(.09,.13,distance(d.xy,vec2(-.2,.26)))); gloss=.03; h=0.; }
    if(AWAKE>.5&&q.x>-.024&&q.x<.062&&abs(q.y+.064-.16*max(0.,q.x))<.0168&&q.z<.0835-q.x*q.x*9.&&q.z>.05-q.x*q.x*9.){ float tt=smoothstep(.12,.5,ao); c=mix(vec3(.03,.012,.01),vec3(.40,.33,.19)*(.6+.6*grime),tt); gloss=.7*tt; }` },
  // 石こう：白く、くぼみに ほこり。目から 黒い すじ
  plaster: { shine: 8, rim: [0xa9c4ff, 0.3], code: `
    float g=fbm(p*7.+1.),fine=noise3(p*210.),pit=smoothstep(.72,.86,noise3(p*75.)); c=vec3(.335,.325,.295)*(.62+.65*g); c=mix(vec3(.10,.085,.065),c,smoothstep(.12,.92,ao)); c*=1.-.35*smoothstep(.55,.95,n.y)*fbm(p*20.); gloss=.12; h=fine*.0003+g*.002-pit*.0006;
    float sc=crack(p*vec3(9.,6.,9.)+5.,.014)*smoothstep(.45,.58,noise3(p*4.+3.)); c*=1.-.8*sc; c*=.8+.2*smoothstep(0.,.5,p.y+LOW); if(LOW<.01&&p.y<.072) c*=.35;` },
  face: { shine: 12, rim: [0xa9c4ff, 0.3], code: `
    float g=fbm(p*9.+1.),fine=noise3(p*210.); vec3 q=p/1.1; c=vec3(.36,.35,.32)*(.66+.55*g); c=mix(vec3(.07,.055,.045),c,smoothstep(.15,.9,ao)); gloss=.16; h=fine*.0003;
    float ex=abs(abs(q.x)-.0335-.0025*sin(q.y*130.)-.003*noise3(vec3(q.y*60.,sign(q.x)*4.,1.))); float ln=q.z>.02?(1.-smoothstep(.0012,.0068,ex))*smoothstep(.012,-.006,q.y)*smoothstep(-.125,-.03,q.y+.03*noise3(vec3(q.x*420.,2.,sign(q.x)))):0.; c*=1.-.86*ln;
    float hole=q.z>.03?1.-smoothstep(.72,1.02,length((vec2(abs(q.x)-.0335,q.y-.002))/vec2(.0185,.0148))):0.; c*=1.-.985*hole; gloss*=1.-hole;
    float sc=crack(p*vec3(15.,10.,15.)+11.6,.016)*smoothstep(.5,.6,noise3(p*7.+8.))*step(.03,abs(p.x)); c*=1.-.8*sc;` },
  // 雨に うたれた 石：たてに 黒い すじ、上を 向いた 所に こけ
  stone: { shine: 10, rim: [0x8fb0ff, 0.17], code: `
    float g=fbm(p*8.),fine=noise3(p*150.),spot=noise3(p*48.),run=fbm(vec3(p.x*30.,p.y*2.6,p.z*30.)); c=mix(vec3(.085,.098,.088),vec3(.235,.25,.222),g*.7+fine*.3); c*=1.-.62*smoothstep(.48,.72,run); c=mix(vec3(.025,.032,.028),c,smoothstep(.12,.9,ao));
    float moss=smoothstep(.42,.6,fbm(p*13.+4.))*smoothstep(.1,.8,n.y+.25*(1.-ao))*(1.-LOW); c=mix(c,vec3(.035,.058,.02)*(.6+spot),moss*.8); gloss=.16*(1.-moss)+.35*smoothstep(.6,.8,run); h=fine*.0006+spot*.0009+g*.002+moss*.0012; float sc=crack(p*vec3(10.,7.,10.)+2.,.012)*smoothstep(.5,.6,noise3(p*5.)); c*=1.-.8*sc; if(LOW>.5){ vec3 q=p/1.24; float ed=q.y-.052+max(0.,.05-q.z)*1.15-abs(q.x)*.12+.02*smoothstep(.05,.075,abs(q.x)); c*=mix(1.,.42,smoothstep(-.002,.003,ed)); float hole=q.z>.03?1.-smoothstep(.72,1.02,length((vec2(abs(q.x)-.0335,q.y+.01))/vec2(.0205,.0165))):0.; if(LOW<1.5) c*=1.-.98*hole; }` },
  // 女の子：しめった 白い 服・青白い はだ・くろい かみ
  dress: { shine: 14, rim: [0x9fc0ff, 0.55], code: `
    float g=fbm(p*6.+2.),wv=noise3(p*vec3(420.,420.,420.)); bool skin=p.y>1.105&&length(p.xz)<.062||p.y<.40; c=skin?vec3(.20,.225,.25):vec3(.285,.305,.33); c*=.7+.45*g; c=mix(c*vec3(.18,.2,.27),c,smoothstep(.15,.95,ao)); if(!skin){ float wet=smoothstep(.75,.42,p.y+.18*g); c*=1.-.62*wet; gloss=.12+.6*wet; float st=smoothstep(.55,.68,fbm(p*vec3(9.,4.,9.)+7.)); c=mix(c,c*vec3(.62,.58,.5),st*.7);} else { c*=.72+.28*smoothstep(0.,.3,p.y); gloss=.4; } h=wv*.0002;` },
  skin: { shine: 22, rim: [0x9fc0ff, 0.5], code: `
    float g=fbm(p*14.); c=vec3(.21,.235,.26)*(.72+.45*g); c=mix(vec3(.015,.018,.03),c,smoothstep(.2,.92,ao)); if(LOW>1.005&&p.z>.03){ vec3 q=p/.98; float ex=abs(q.x)-.0335; c*=1.-.94*(1.-smoothstep(.0008,.0026,abs(q.y+.014-ex*ex*16.)))*step(abs(ex),.0175); c*=1.-.9*(1.-smoothstep(.0006,.0022,abs(q.y+.060-q.x*q.x*7.)))*step(abs(q.x),.027); } else if(LOW>.5&&p.z>.03){ vec3 q=p/.98; float hole=1.-smoothstep(.7,1.15,length((vec2(abs(q.x)-.0335,q.y+.004))/vec2(.019,.017))); c*=1.-.98*hole; } if(LOW<.5&&p.y>-.128) c=vec3(.285,.305,.33)*(.5+.5*ao); gloss=.35; h=noise3(p*200.)*.0002;` },
  hair: { shine: 70, rim: [0x7f9fe0, 0.34], code: `
    float a=atan(p.x,p.z+.02),s=noise3(vec3(a*70.+sin(p.y*9.)*2.,p.y*3.,1.)),t=noise3(vec3(a*160.,p.y*5.,4.)); c=vec3(.012,.013,.02)*(.4+1.6*s); c*=smoothstep(.0,.8,ao); gloss=.03+.24*s*t; h=s*.0009;` },
  // 見まわりの かげ：光を すいこむ 布。すそは ほつれて きえる
  robe: { shine: 9, rim: [0x6f8fd0, 0.5], code: `
    float g=fbm(p*5.),wv=noise3(p*vec3(300.,60.,300.)); c=vec3(.014,.016,.024)*(.55+.9*g+.25*wv); c*=smoothstep(.1,.95,ao); gloss=.015; h=wv*.0006+g*.003; float a=atan(p.x,p.z); float rag=.16+.55*noise3(vec3(a*7.,p.y*1.6,2.))*noise3(vec3(a*19.,p.y*3.,5.)); if(p.y<rag) discard; if(length((p-vec3(0.,2.075,.295))/vec3(.103,.155,.21))<1.03&&p.z>0.){ c=vec3(0.); rimk=0.; gloss=0.; } float moth=smoothstep(.70,.74,noise3(p*vec3(13.,9.,13.)+3.))*smoothstep(1.,.5,p.y); if(moth>.5) discard;` },
  bone: { shine: 26, rim: [0x8fb0ff, 0.45], code: `
    float g=fbm(p*22.); c=vec3(.15,.15,.142)*(.6+.7*g); c=mix(vec3(.012),c,smoothstep(.2,.9,ao)); c*=1.-.8*smoothstep(-.235,-.30,p.y); gloss=.35; h=noise3(p*120.)*.0005+abs(sin(p.y*260.))*.0002;` }
};

// 質感。k＝見える こさ（0 で きえる。つぶつぶに ほどける）、sway＝布の ゆれ（m）
export function skin(name, { low = 0, awake = 1, sway = 0, fade = false, two = false, ghost = false, dark = false } = {}) {
  const S = SKINS[name], u = { uK: { value: 1 }, uTime: { value: 0 }, uGlow: { value: 1 } }, rim = new THREE.Color(ghost ? 0xb4ccf0 : S.rim[0]), F = v => Number(v).toFixed(4);
  const m = new THREE.MeshPhongMaterial({ shininess: S.shine, specular: 0x9aa4b4, side: two ? THREE.DoubleSide : THREE.FrontSide }); m.u = u;
  if (ghost) { m.transparent = true; m.blending = THREE.AdditiveBlending; m.depthWrite = false; m.fog = false; }
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uGrid: grid });
    s.vertexShader = 'attribute float ao; varying float vAo; varying vec3 vP; varying vec3 vN; uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vAo=ao; vP=position; vN=normal; ${sway ? `{ float w=${F(sway)}*pow(clamp((${F(low)}-position.y)/${F(low)},0.,1.),1.4); transformed.x+=w*sin(uTime*1.7+position.y*3.+position.z*4.); transformed.z+=w*cos(uTime*1.3+position.y*2.6+position.x*5.); }` : ''}`);
    s.fragmentShader = `#define LOW ${F(low)}\n#define AWAKE ${F(awake)}\nvarying float vAo; varying vec3 vP; varying vec3 vN; uniform float uK,uTime,uGlow;\n` + s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 p=vP,n=normalize(vN),c=vec3(.5); float ao=vAo,gloss=.2,h=0.,rimk=1.; ${fade ? 'if(noise3(vP*vec3(34.,22.,34.)+vec3(0.,-uTime*1.5,0.))*.85+.08>uK) discard;' : ''} { ${S.code} } ${dark ? 'c*=.4;' : ''} diffuseColor.rgb=c;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1); vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); float lim=abs(det)*1.2; float gl=length(g); if(gl>lim) g*=lim/gl; normal=normalize(abs(det)*normal-g); }`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=gloss*smoothstep(.1,.8,ao);')
      .replace('#include <opaque_fragment>', `float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),${ghost ? '1.6' : '3.2'})${ghost ? '' : '*smoothstep(-.3,-.02,dot(normal,normalize(vViewPosition)))'}; vec3 rimC=vec3(${[rim.r, rim.g, rim.b].map(F)});
        ${ghost ? `outgoingLight=rimC*(edge*.62${name === 'skin' ? '*smoothstep(.03,.14,c.g*ao)+.03+1.7*c.g*ao*ao' : '+.03+.95*c.g*ao'})*uGlow*uK*(.8+.2*noise3(vP*7.+vec3(0.,-uTime*.6,0.)));` : `outgoingLight=outgoingLight*mix(.45,1.,ao)+rimC*edge*${F(S.rim[1])}*uGlow*rimk*(.25+.75*ao);`}
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => [name, low, awake, sway, fade, ghost, dark].join(); return m;
}

// 建物と 家具に、場所ごとに ちがう くすみと 木目を つける。grain＝木目（m あたり）
export const wear = { value: 1 }; // よごれの こさ（場面の ひるまだけ うすくする）
export function aged(m, { grain = 0, k = 0.5 } = {}) {
  m.onBeforeCompile = s => {
    s.uniforms.uGrid = grid; s.uniforms.uWear = wear; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 q=vec4(transformed,1.); \n#ifdef USE_INSTANCING\n q=instanceMatrix*q; \n#endif\n vW=(modelMatrix*q).xyz; }`);
    s.fragmentShader = 'varying vec3 vW; uniform float uWear;\n' + s.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      { float a=noise3(vW*1.7+3.)*.6+noise3(vW*5.3)*.4; diffuseColor.rgb*=1.+uWear*${F2(k)}*(a-.5)*1.7; ${grain ? 'vec3 w=vW; float f=noise3(w*vec3(9.,60.,9.)+noise3(w*4.)*3.); float d=noise3(w*31.); diffuseColor.rgb*=.80+.28*f+.12*d;' : ''} }`);
  };
  m.customProgramCacheKey = () => 'aged' + grain + k; return m;
}
const F2 = v => v.toFixed(2);

// 足もとの 影：まわりの 光を じゃまする 丸い 暗がり
const blob = () => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), f = g.createRadialGradient(32, 32, 3, 32, 32, 32); f.addColorStop(0, 'rgba(0,0,0,.9)'); f.addColorStop(0.45, 'rgba(0,0,0,.55)'); f.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv); };
export function shadow(keep, to, w, d = w, k = 0.85) { const m = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, d)), keep(new THREE.MeshBasicMaterial({ map: keep(blob()), transparent: true, depthWrite: false, opacity: k }))); m.rotation.x = -Math.PI / 2; m.position.y = 0.009; m.renderOrder = 2; to.add(m); return m; }
