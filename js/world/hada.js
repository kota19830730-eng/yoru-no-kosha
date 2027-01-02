// 人の 光の うけかた：はだに しみこむ 光・毛の ながれに そった つや・布の けば。お化け（clay.js）と 子ども（kid.js）が いっしょに つかう。
// まどの 月あかりや 夕日（shitsukan.js）も 体に あたるので、部屋の 中に いるように 見える。
import { HEAD, MOON } from './shitsukan.js';
export { GI_LIGHT } from './hikari.js';

// 頂点：世界の 場所 vWp と、毛の ながれ vT（つむじ crown から 外へ）。source＝もとの 形の 場所
export const BODY_VERT = { head: 'varying vec3 vWp,vT;\n', project: (source, crown) => `#include <project_vertex>
  vWp=(modelMatrix*vec4(transformed,1.)).xyz; { vec3 ft=${source}-vec3(${crown}); ft.y-=.05; 
  #ifdef USE_SKINNING
    ft=(skinMatrix*vec4(ft,0.)).xyz;
  #endif
  vT=(modelViewMatrix*vec4(ft,0.)).xyz; }` };

// light：L＝光の 向き（画面の 中の 向き）。mode x＝はだ、y＝かみ、z＝布
export const BODY_HEAD = `varying vec3 vWp,vT;\n${HEAD}
vec3 hitBy(vec3 col,vec3 L,vec3 N,vec3 V,vec3 base,vec3 mode,float shift){
  float nl=dot(N,L),s=clamp(nl,0.,1.); vec3 o=vec3(0.);
  if(mode.x>0.){ vec3 w=vec3(.46,.20,.13),a=clamp((vec3(nl)+w)/(1.+w),0.,1.); o+=mode.x*base*max(a*a*vec3(1.06,1.,.98)-s*.92,vec3(-.06))*.318; float fr=pow(1.-max(dot(N,V),0.),4.); o+=mode.x*vec3(.05,.045,.042)*(.25+fr*2.)*pow(max(dot(N,normalize(L+V)),0.),14.)*s; }
  if(mode.y>0.){ vec3 T=normalize(vT-N*dot(vT,N)+1e-5),H=normalize(L+V); float w=clamp((nl+.35)/1.35,0.,1.),a=dot(normalize(T+N*(.10+shift*.34)),H),b=dot(normalize(T+N*(-.16+shift*.5)),H); float p=pow(max(0.,1.-a*a),70.),q=pow(max(0.,1.-b*b),16.); o+=mode.y*w*(vec3(.075)*p*(.45+.9*shift)+base*.62*q); }
  if(mode.z>0.){ float rim=pow(1.-max(dot(N,V),0.),2.6); o+=mode.z*base*rim*clamp((nl+.5)/1.5,0.,1.)*.20; }
  return col*o;
}
vec3 bodyLight(vec3 N,vec3 view,vec3 base,vec3 mode,float shift){
  vec3 V=normalize(view),o=vec3(0.),wn=inverseTransformDirection(N,viewMatrix); IncidentLight q;
  #if NUM_SPOT_LIGHTS > 0
    getSpotLightInfo(spotLights[0],-view,q); o+=hitBy(q.color,q.direction,N,V,base,mode,shift);
  #endif
  #if NUM_POINT_LIGHTS > 0
    for(int i=0;i<NUM_POINT_LIGHTS;i++){ getPointLightInfo(pointLights[i],-view,q); o+=hitBy(q.color,q.direction,N,V,base,mode,shift); }
  #endif
  if(uSpan.z>.5){ vec3 c; vec3 l=vWp.z>0.?vec3(${MOON.s.side.toFixed(3)},${MOON.s.up.toFixed(3)},1.):vec3(${MOON.n.side.toFixed(3)},uUpN,-1.); l=normalize(l); c=moonOn(vWp,l); vec3 L=normalize((viewMatrix*vec4(l,0.)).xyz); o+=c*base*(clamp(dot(N,L),0.,1.)*.318); o+=hitBy(c,L,N,V,base,mode,shift); }
  return o;
}
// まどの ほうを 向いた 面を 明るく（まわりの 光に 方向を つける）
float sideOf(vec3 N){ if(uSpan.z<.5) return 1.; vec3 wn=inverseTransformDirection(N,viewMatrix); return 1.+.34*(vWp.z>0.?wn.z:-wn.z); }
`;
