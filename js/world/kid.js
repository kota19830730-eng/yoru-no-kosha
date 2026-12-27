// 子ども 1人。形は tools/sculpt/kids.js → shapes.js。体・頭・かみ・ランドセルを 1つの 形に まとめ、ほねで 動かす（1人＝描画 1回）。
// 立ちすがたは うでを ななめ下に ひらいた 形。動かす ときは pose() の かずで（ほねを じかに 回さない）。
import * as THREE from 'three';
import { shape, NOISE, grid } from './clay.js';

const HEAD = 1.18, HS = 1.13, A = 0.68, SA = Math.sin(A), CA = Math.cos(A), SH = [0.104, 0.988], EL = 0.18, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const B = { hips: 0, chest: 1, head: 2, armL: 3, foreL: 4, armR: 5, foreR: 6, thighL: 7, shinL: 8, thighR: 9, shinR: 10, tailL: 11, tailR: 12, mask: 13 };
const AT = side => [SH[0] * side, SH[1], 0], ELBOW = side => [(SH[0] + EL * SA) * side, SH[1] - EL * CA, 0];

// どの ほねに どれだけ ついて いくか
function weigh(kind, x, y, z, o) {
  const W = [], m = Math.abs(x), R = x > 0;
  if (kind === 3) return [[B.chest, 1]]; if (kind === 7) return [[B.mask, 1]];
  if (kind) { const Y = (y - HEAD) / HS, X = m / HS, Z = z / HS, k = kind !== 2 ? 0 : o.hair === 'hairTail' ? step(-0.13, -0.155, Z) * step(0.09, 0.05, Y) : o.hair === 'hairTwin' ? step(0.098, 0.112, X) * step(-0.03, -0.06, Y) : 0; return [[B.head, 1 - k], [R ? B.tailR : B.tailL, k]]; }
  const t = (m - SH[0]) * SA + (SH[1] - y) * CA, q = Math.hypot((m - SH[0]) * CA - (SH[1] - y) * SA, z), arm = step(-0.02, 0.06, t) * (1 - step(0.048, 0.078, q)), fore = step(EL - 0.035, EL + 0.035, t); W.push([R ? B.armR : B.armL, arm * (1 - fore)], [R ? B.foreR : B.foreL, arm * fore]); let left = 1 - arm;
  const nape = step(1.035, 1.085, y); W.push([B.head, left * nape]); left *= 1 - nape; const skirt = o.body === 'kidSkirt' && y > 0.395 && Math.hypot(x, z) > 0.108 || o.body === 'kidCoat' && y > 0.27 && Math.hypot(x, z) > 0.1, low = step(0.65, 0.54, y) * (skirt ? 0.8 : 1), chest = step(0.6, 0.8, y); W.push([B.chest, left * chest], [B.hips, left * (1 - chest) * (1 - low)]); left *= (1 - chest) * low;
  const s = skirt ? step(-0.14, 0.14, x) : step(-0.022, 0.022, x), shin = skirt ? 0 : step(0.4, 0.31, y); return W.concat([[B.thighR, left * s * (1 - shin)], [B.shinR, left * s * shin], [B.thighL, left * (1 - s) * (1 - shin)], [B.shinL, left * (1 - s) * shin]]);
}
// 顔の 個性：もとの 顔を すこし のばす・ちぢめる。目や 口の 絵も いっしょに ついて くる
// w はば・jaw あごの 細さ・len あごの 長さ・puff ほっぺ・nose はな・eyeW eyeH 目の 大きさ・tilt つり目（＋）たれ目（－）・gap 目の あいだ・mouth 口の はば・up 口の はしの 上がり・smirk かたほうだけ 上がる
const bell = (...d) => Math.exp(-d.reduce((s, v) => s + v * v, 0));
function reshape(p, f) {
  let [x, y, z] = p; const s = x < 0 ? -1 : 1, front = step(0.03, 0.06, z);
  if (front) { const cx = s * 0.0355, g = bell((x - cx) / 0.027, (y + 0.004) / 0.027) * front, a = s * (f.tilt || 0) * g, dx = (x - cx) * (1 + (f.eyeW || 0) * g), dy = (y + 0.009) * (1 + (f.eyeH || 0) * g); x = cx + dx * Math.cos(a) - dy * Math.sin(a) + s * (f.gap || 0) * g; y = -0.009 + dx * Math.sin(a) + dy * Math.cos(a);
    const m = bell(x / 0.034, (y + 0.061) / 0.017) * front; x *= 1 + (f.mouth || 0) * m; y += m * ((f.up || 0) * x * x * 9 + (f.smirk || 0) * x * 0.3);
    const n = bell(x / 0.016, (y + 0.026) / 0.017) * step(0.07, 0.088, z), k = f.nose || 0; x *= 1 + k * n; y += (y + 0.022) * k * n; z += 0.008 * k * n; }
  const low = step(0.03, -0.045, y), chin = step(-0.03, -0.092, y) * step(-0.03, 0.02, z), c = bell((Math.abs(x) - 0.05) / 0.045, (y + 0.046) / 0.042, (z - 0.03) / 0.06) * (f.puff || 0) * 0.8; x *= (1 + (f.w || 0) * low) * (1 - (f.jaw || 0) * chin); y -= (f.len || 0) * chin; return [x + s * c, y, z + c * 0.7];
}
function merge(o) {
  const list = [[0, o.body], [1, o.laugh ? 'kidLaugh' : 'kidSmile'], [2, o.hair]]; if (o.bag) list.push([3, 'kidBag']); if (o.glasses) list.push([6, 'kidGlasses']); if (o.cap) list.push([4, o.lunch ? 'kidLunch' : 'kidCap']); if (o.mask) list.push([7, 'kidMask']); if (o.hair === 'hairTail') list.push([5, 'tieTail']); if (o.hair === 'hairTwin') list.push([5, 'tieTwin']);
  const parts = list.map(([k, n]) => [k, shape(n)]), n = parts.reduce((s, [, g]) => s + g.attributes.position.count, 0), pos = new Float32Array(n * 3), raw = new Float32Array(n * 4), nor = new Int8Array(n * 3), ao = new Uint8Array(n), si = new Uint8Array(n * 4), sw = new Float32Array(n * 4), idx = [], cuts = []; let at = 0;
  for (const [k, g] of parts) { if (k < 3) cuts.push(idx.length); const p = g.attributes.position.array, onHead = k && k !== 3; nor.set(g.attributes.normal.array, at * 3); ao.set(g.attributes.ao.array, at);
    for (let i = 0; i < p.length / 3; i++) { const j = at + i, q = k === 1 && o.shape ? reshape([p[i * 3], p[i * 3 + 1], p[i * 3 + 2]], o.shape) : [p[i * 3], p[i * 3 + 1], p[i * 3 + 2]]; for (let c = 0; c < 3; c++) { raw[j * 4 + c] = p[i * 3 + c]; pos[j * 3 + c] = onHead ? q[c] * HS + (c === 1 ? HEAD : 0) : q[c]; } raw[j * 4 + 3] = k; const w = weigh(k, pos[j * 3], pos[j * 3 + 1], pos[j * 3 + 2], o).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = w.reduce((s, v) => s + v[1], 0); w.forEach(([b, v], c) => { si[j * 4 + c] = b; sw[j * 4 + c] = v / sum; }); }
    for (const v of g.index.array) idx.push(v + at); at += p.length / 3; g.dispose(); }
  const G = new THREE.BufferGeometry(); cuts.forEach((c, i) => G.addGroup(c, (cuts[i + 1] ?? idx.length) - c, i)); for (const [name, a, size, norm] of [['position', pos, 3], ['raw', raw, 4], ['normal', nor, 3, true], ['ao', ao, 1, true], ['skinIndex', si, 4], ['skinWeight', sw, 4]]) G.setAttribute(name, new THREE.BufferAttribute(a, size, !!norm)); G.setIndex(idx); return G;
}

// 色ぬり。p＝もとの 形の 場所、K＝部品（0体 1顔 2かみ 3ランドセル 4ぼうし 5かみどめ）
// 1本の 長い 式に すると 描画の じゅんびが おもすぎて 落ちる ことが あるので、体・顔・そのほかに 分ける
const BASE = `
  vec3 p=vRaw,n=normalize(vN0),c=vec3(.5); float ao=vAo,K=floor(vKind+.5),gloss=.08,h=0.,m=abs(p.x),skin=0.,g=fbm(p*11.+uSeed),fine=noise3(p*230.);
  vec3 dark=uSkin*vec3(.60,.33,.27),red=uSkin*vec3(1.04,.66,.58);
`, PAINT = [`{
    float t=(m-.104)*${SA.toFixed(4)}+(.988-p.y)*${CA.toFixed(4)},o=(m-.104)*${CA.toFixed(4)}-(.988-p.y)*${SA.toFixed(4)},a=atan(p.x,p.z); bool arm=t>.03&&length(vec2(o,p.z))<.062&&m>.107; float weave=noise3(p*vec3(520.,430.,520.));
    float hem=uFit<.5?.575+.004*sin(a*5.+1.):uFit<1.5?.625+.004*sin(a*5.+4.):uFit<2.5?.584:.262,end=uFit>1.5?.349:.1155,sock=uFit<.5?.115:uFit<1.5?.27:uFit<2.5?.07:.2; float q=length(vec2(p.x,(p.z+.006)/.9)); int kind; // 0はだ 1上 2下 3くつした 4くつ 5えり
    if(arm) kind=t<end?1:0; else if(p.y>hem&&(uFit<2.5||p.y>.42||q>.105)) kind=1; else if(uFit>2.5) kind=p.y<sock?3:0; else if(p.y>(uFit<.5?.4:uFit<1.5?.4+.004*sin(a*3.):.068)) kind=2; else kind=p.y<sock?3:0;
    if(p.y<.066&&!(p.y>.052&&length(vec2(m-.056,p.z+.012))<.03)) kind=4;
    if(!arm&&p.y>.985){ float lip=1.021-p.z*.3; q=length(vec2(p.x,(p.z+.006)/.9)); if(uFit<.5) kind=q<.0465||(p.y>lip+.0062&&q<(p.z<-.02?.095:.062))?0:abs(q-.054)<.0112&&abs(p.y-lip)<.0125?5:1; else if(uFit<1.5)kind=q<.0475?0:1; else kind=q<.049&&p.y>1.?0:1; }
    if(uFit>.5&&uFit<1.5&&!arm&&p.y>.93&&q>.0435&&q<.0795+.012*smoothstep(.0,.05,p.z)*smoothstep(.0,.03,m)&&p.y<1.048-p.z*.12&&!(p.z>.01&&m<.0035+(p.z-.045)*.12)) kind=5;
    if(kind==0){ c=mix(uSkin,red,.35*smoothstep(.045,.0,length(vec2(m-.055,p.y-.352)))*step(.02,p.z)+.35*smoothstep(.40,.47,t)*(arm?1.:0.)+.12*g); c=mix(dark*.75,c,smoothstep(.1,.85,ao)); gloss=.16; h=fine*.00008; skin=1.; if(arm&&t>.42){ float na=smoothstep(.0,.004,p.y-.0); } }
    else if(kind==1||kind==5){ c=uTop; float s=arm?t*.9+.0:p.y; if(uPat>.5&&uPat<1.5&&kind==1){ float w=fract((arm?.99-s*1.:s)/.052); c=mix(c,uTop2,smoothstep(.0,.03,w)*smoothstep(.42,.39,w)); } else if(uPat>1.5&&uPat<2.5&&!arm) c=mix(c,uTop2,smoothstep(.001,.0,abs(p.y-.845)-.024)); else if(uPat>2.5&&uPat<3.5){ vec2 v=fract(vec2(arm?o+p.z:a*.13,s)/.034)-.5; c=mix(c,uTop2,.42*(step(.0,v.x)+step(0.,v.y))); } else if(uPat>3.5&&p.z>0.&&!arm){ vec2 v=vec2(p.x,p.y-.845)/.036; float an=atan(v.x,v.y),r=length(v); float st=mix(1.,.46,abs(fract(an*.79577+.0)*2.-1.)>.0?abs(fract(an*.79577+.5)*2.-1.):0.); c=mix(c,uTop2,smoothstep(.03,.0,r-1.*(.44+.56*(1.-abs(fract(an*.79577)*2.-1.)*1.)))); }
      if(kind==5) c=uFit<.5?uTop*.78:uTop2; float seam=0.; if(arm&&uFit<1.5) seam=smoothstep(.0012,.0,abs(t-end+.011)); if(!arm&&uFit<1.5) seam=max(seam,smoothstep(.0012,.0,abs(p.y-hem-.012))); if(uFit>.5&&uFit<1.5&&!arm&&p.z>0.){ seam=max(seam,smoothstep(.0011,.0,abs(abs(p.x)-.010))); vec2 b=vec2(p.x,fract((p.y-.675)/.075)*.075-.0375); if(p.y>.675&&p.y<1.) c=mix(c,vec3(.75,.72,.66),smoothstep(.0052,.0045,length(b))); }
      if(uFit>1.5&&uFit<2.5){ if((arm&&t>.32)||(!arm&&p.y<.616)){ float r=arm?atan(o,p.z-.006)*22.:a*70.; c*=.80+.2*sin(r); h+=.0006*sin(r); } if(p.z>.06&&m>.02&&m<.036&&p.y<1.01&&p.y>.885) c=mix(c,uTop2,smoothstep(.006,.0045,abs(m-.0275))*.9); }
      if(uFit>2.5){ float st=smoothstep(.50,.66,fbm(p*vec3(7.,5.,7.)+11.)); c=mix(c,c*vec3(.74,.66,.5),st*.8); c*=mix(.72,1.,smoothstep(.27,.5,p.y)); if(p.z>0.&&m<.0035+.0*g) c*=.72; }
      c*=.86+.2*g+.08*weave; c*=1.-.32*seam; c=mix(c*vec3(.36,.32,.36),c,smoothstep(.08,.88,ao)); gloss=.035; h+=weave*.00022; }
    else if(kind==2){ c=uBottom; float seam=uFit<.5?max(smoothstep(.0012,.0,abs(p.y-.416)),smoothstep(.0012,0.,abs(p.x*sign(p.z)*.0+atan(m-.064,p.z)-1.57)*.06)):uFit>1.5?smoothstep(.0012,0.,abs(atan(m-.06,p.z)-1.57)*.055):smoothstep(.0012,0.,abs(p.y-.413)); float tw=uFit>1.5||uFit<.5?.5+.5*sin((p.x+p.y+p.z)*1900.):weave; c*=.84+.22*g+.09*tw; c*=1.-.3*seam; c=mix(c*vec3(.34,.33,.4),c,smoothstep(.08,.88,ao)); gloss=.04; h=tw*.0002; }
    else if(kind==3){ c=uSock*(.9+.12*g); c*=.93+.07*sin(p.y*900.); c=mix(c*vec3(.45,.42,.45),c,smoothstep(.08,.85,ao)); }
    else { c=vec3(.66,.65,.60)*(.88+.16*g); if(p.z>.078) c=uToe; if(p.y<.0135) c=mix(vec3(.55,.52,.44),uToe,.0); if(p.z<.043&&p.z>.013&&p.y>.03) c*=.9+.1*sin(p.x*1500.); if(p.z>.076&&p.z<.080) c*=.7; c=mix(c*vec3(.4,.38,.4),c,smoothstep(.08,.85,ao)); gloss=p.z>.078?.4:.1; h=weave*.0002; }
  }`, `{ // 顔
    skin=1.; gloss=.17; h=fine*.00007; c=uSkin*(.95+.1*g); float cheek=exp(-pow(length((vec2(m-.047,p.y+.036))/vec2(.021,.0155)),2.))*step(.02,p.z),nose=exp(-pow(length((p.xy-vec2(0.,-.028))/vec2(.0105,.008)),2.))*step(.06,p.z); c=mix(c,red,.62*cheek+.32*nose+.55*smoothstep(.07,.084,m)*step(-.04,p.y)*step(p.y,.03)); c=mix(dark,c,smoothstep(.0,.62,ao));
    if(p.z>.03){ float s=sign(p.x),ex=(m-.0355)/.0195,X=p.x-s*.0355,Y=p.y+.009,up=.0126*(1.-ex*ex)+.0011*ex,lo=-.0088*(1.-pow(abs(ex),2.4))+.0008*ex; up=mix(up,lo+.0003,uBlink); lo=mix(lo,up-.0004,uHappy); float in1=smoothstep(.0,.0009,up-Y)*smoothstep(.0,.0009,Y-lo)*step(abs(ex),1.);
      vec2 e=vec2(X-uLook.x,Y-uLook.y-.0008); float r=length(e); vec3 w=vec3(.70,.66,.61)*(.62+.38*smoothstep(.0,-.0065,Y-up)); w=mix(w,vec3(.62,.36,.31),.4*smoothstep(.75,1.,-ex)); vec3 iris=mix(uIris,uIris*.22,smoothstep(-.006,.005,e.y)); iris*=.8+.5*noise3(vec3(atan(e.y,e.x)*5.,r*300.,uSeed)); iris=mix(vec3(.012,.008,.007),iris,smoothstep(.0037,.0046,r)); iris*=1.-.75*smoothstep(.0080,.0098,r); w=mix(iris,w,smoothstep(.0094,.0104,r));
      w=mix(w,vec3(1.6),smoothstep(.0023,.0016,length(e-vec2(-.0029,.0036)))*(1.-uVoid)); w=mix(w,w+.35,smoothstep(.0015,.0006,length(e-vec2(.0034,-.0037)))); w=mix(w,vec3(.002,.002,.004),uVoid); c=mix(c,w,in1); c=mix(c,c*.12,uVoid*(1.-in1)*smoothstep(1.9,.9,length(vec2(ex,Y/.0135)))); gloss=mix(gloss,.12*(1.-uVoid),in1); h*=1.-in1; skin*=1.-in1;
      float lw=uFit>.5&&uFit<1.5?1.:.72,lash=smoothstep((.0021+.0007*max(ex,0.))*lw,.0011*lw,abs(Y-up-.0009))*smoothstep(1.13,1.02,abs(ex)); c=mix(c,vec3(.020,.012,.010),lash*.94); float under=smoothstep(.0009,.0002,abs(Y-lo+.0003))*smoothstep(1.,.8,abs(ex)); c=mix(c,c*vec3(.45,.33,.3),under*.75); float fold=smoothstep(.0009,.0002,abs(Y-(.0126*(1.-ex*ex)+.0011*ex)-.0046))*smoothstep(.95,.6,abs(ex)); c=mix(c,c*vec3(.66,.5,.45),fold*.9*uEye.x); c=mix(c,vec3(.02,.012,.01),smoothstep(.0011,.0004,abs(Y-up-.0012-(ex-.92)*.018))*step(.78,ex)*step(ex,1.22)*uEye.y);
      float bx=(m-.034)/.020,by=.0168+uBrows.y+uRaise*.0045+uBrow*(.5-.5*bx)*.007-(.0042+uBrows.z)*bx*bx+.0012*bx,bw=.0027*uBrows.x*(1.-.55*max(bx,0.))*smoothstep(1.05,.75,abs(bx)); float hairs=noise3(vec3(p.x*900.+p.y*500.,p.y*260.,1.)); c=mix(c,uHair*.8,smoothstep(bw,bw*.35,abs(p.y-by)-.0006*hairs)*step(.0003,bw)*(.62+.3*hairs));
      float mc=-.0565+p.x*p.x*(uOpenMesh>.5?9.:8.); vec3 lip=uSkin*vec3(.86,.44,.39); if(uOpenMesh<.5){ float l=smoothstep(1.1,.55,length(vec2(p.x/.0195,(p.y-mc+.0006)/.0072))); c=mix(c,lip,.62*l); c=mix(c,vec3(.10,.028,.022),smoothstep(.0011,.0004,abs(p.y-mc))*smoothstep(.0225,.0195,m)); }
      else { float hole=length(vec2(p.x/.0205,max(0.,mc-.001-p.y)/.0165)); float l=smoothstep(1.42,1.05,length(vec2(p.x/.0215,(p.y-mc+.0065)/.0112))); c=mix(c,lip,.62*l); if(hole<1.0&&p.y<mc+.0006&&p.z<.0835-p.x*p.x*10.){ skin=0.; float tooth=(1.-uMark.w*step(.0004,p.x)*step(p.x,.0062))*step(mc-.0062,p.y)*step(m,.0172)*step(.0735-p.x*p.x*15.,p.z); vec3 tongue=mix(vec3(.10,.018,.016),vec3(.40,.12,.11),smoothstep(-.064,-.0715,p.y)); c=mix(tongue*(.4+.6*ao),vec3(.74,.70,.62)*(1.-.35*smoothstep(.0007,.0,abs(fract(p.x/.0064+.5)-.5)*.0064)),tooth); gloss=.4; } }
    }
    if(uMark.x>0.&&p.z>.04){ vec2 v=vec2(m-.030,p.y+.030)/vec2(.030,.011); vec2 cell=floor(p.xy*230.),f=fract(p.xy*230.)-.5; float r=fract(sin(dot(cell,vec2(127.1,311.7))+uSeed)*4375.85),r2=fract(r*57.3); c=mix(c,dark*1.15,smoothstep(.30,.14,length(f+vec2(r-.5,r2-.5)*.55)*(.8+.5*r2))*step(.45,r)*exp(-dot(v,v))*uMark.x); }
    if(uMark.y>0.&&p.z>.03) c=mix(c,vec3(.05,.025,.02),smoothstep(.0017,.0010,length(p.xy-vec2(.026,-.050))));
    if(uMark.z>0.&&p.z>.03){ vec2 v=uMark.z>1.5?vec2(p.x,p.y+.0205):mat2(.94,-.34,.34,.94)*(p.xy-vec2(-.052,-.037)); float d=length(max(abs(v)-vec2(.0095,.0014),0.))-.0032; if(d<0.){ c=mix(vec3(.62,.40,.26),vec3(.74,.55,.40),step(abs(v.x),.0045)); c*=.9+.1*fine; c*=1.-.35*smoothstep(.0012,.0,-d); skin=0.; h=d*.12; } }
    c*=mix(1.,.80,smoothstep(.028,.056,p.y+.012*smoothstep(.05,.075,m)));
  }`, `
  if(K<2.5){ float a=atan(p.x,p.z+.02),s1=noise3(vec3(a*52.+sin(p.y*26.)*1.4,p.y*11.,p.z*30.)),s2=noise3(vec3(a*150.,p.y*16.,p.z*60.+4.)); c=uHair*(.55+.75*s1)*(.72+.5*s2); c=mix(c*.22,c,smoothstep(.05,.9,ao)); c+=uHair*.95*exp(-pow((p.y-.078+.012*(s1-.5)+.05*max(0.,-p.z))/.016,2.))*(.35+.9*s2)*step(.0,p.y); gloss=.05+.2*s2; h=(s1+.5*s2)*.0006; }
  else if(K<3.5){ c=uBag*(.9+.16*g); float bk=step(p.z,-.226),ed=length(vec2(max(0.,m-.063),min(0.,p.y-.745)))-.05; c*=1.-.45*bk*smoothstep(.0015,.0004,abs(ed+.0075))*step(.35,fract((p.x+p.y)*160.)); c=mix(c,uBag*1.35+.02,bk*smoothstep(.0035,.001,abs(ed+.001))); c=mix(c*.3,c,smoothstep(.06,.85,ao)); gloss=.34; h=(noise3(p*330.)*.5+g)*.00035; if((m<.018&&p.y<.726&&p.z<-.232)||(m>.1085&&p.y>.842&&p.y<.8745&&abs(p.z+.163)<.013)){ c=vec3(.62,.56,.42)*(.5+.5*ao); gloss=1.; h=0.; } if(p.z>-.1){ float w=abs(m-.079-.004*smoothstep(.96,.86,p.y)); c*=1.-.3*smoothstep(.0012,.0004,abs(w-.0125))*step(.76,p.y); } }
  else if(K<4.5){ float w=noise3(p*vec3(500.)); c=uCap*(.86+.2*g+.08*w); c*=1.-.3*smoothstep(.002,.0,abs(fract(atan(p.x,p.z+.014)*.9549+.5)-.5)*.1)*step(.06,p.y)*(uFit>2.5?0.:1.); if(uFit>2.5) c*=mix(vec3(.8,.74,.62),vec3(1.),smoothstep(.35,.6,fbm(p*9.+2.))); c=mix(c*.35,c,smoothstep(.05,.85,ao)); h=w*.0003; }
  else if(K>6.5){ float w=noise3(p*vec3(620.,560.,400.)); c=vec3(.62,.60,.54)*(.82+.2*g+.1*w); c*=1.-.3*smoothstep(.0014,.0,abs(fract((p.y+.047)/.0165)-.5)*.0165); vec2 v=(p.xy-vec2(0.,-.047)); vec2 r=vec2(v.x+v.y,v.x-v.y)*.7071; float th=.0021+.0012*noise3(p*160.),l=.0235+.004*noise3(vec3(p.xy*40.,3.)),X=max(smoothstep(th,th*.45,abs(r.x))*step(abs(r.y),l),smoothstep(th,th*.45,abs(r.y))*step(abs(r.x),l)); c=mix(c,vec3(.30,.022,.02)*(.7+.6*w),X*step(.05,p.z)*(.35+.65*step(.30,fract((r.x+r.y)*190.)))); c=mix(c*vec3(.35,.33,.36),c,smoothstep(.05,.8,ao)); h=w*.0003; gloss=.03; }
  else if(K>5.5){ c=uGlass*(.5+.5*ao); gloss=.9; }
  else { c=uTie*(.85+.2*g); c=mix(c*.4,c,smoothstep(.05,.85,ao)); gloss=.35; }
`];
const color = v => new THREE.Color(v ?? 0xffffff);
function materials(o) {
  const u = { uSkin: { value: color(o.skin) }, uHair: { value: color(o.hairColor) }, uTop: { value: color(o.top) }, uTop2: { value: color(o.top2 ?? 0xe8e2d2) }, uBottom: { value: color(o.bottom) }, uSock: { value: color(o.sock ?? 0xf0eee8) }, uToe: { value: color(o.toe ?? 0xb23a30) }, uBag: { value: color(o.bag || 0) }, uCap: { value: color(o.cap || 0) }, uTie: { value: color(o.tie || 0) },
    uFit: { value: ['kidTee', 'kidSkirt', 'kidHood', 'kidCoat'].indexOf(o.body) }, uPat: { value: o.pat || 0 }, uSeed: { value: o.seed || 0 }, uOpenMesh: { value: o.laugh ? 1 : 0 }, uOpen: { value: 1 }, uBlink: { value: 0 }, uBrow: { value: o.brow || 0 }, uRaise: { value: 0 }, uHappy: { value: 0 }, uVoid: { value: o.hollow || 0 }, uIris: { value: color(o.iris ?? 0x5c3a24) }, uGlass: { value: color(o.glasses || 0) }, uEye: { value: new THREE.Vector2(o.fold ?? 1, o.lash || 0) }, uBrows: { value: new THREE.Vector3(...(o.brows || [1, 0, 0])) }, uMark: { value: new THREE.Vector4(...(o.mark || [0, 0, 0, 0])) }, uLook: { value: new THREE.Vector2() } };
  return PAINT.map((paint, part) => { const m = new THREE.MeshPhongMaterial({ shininess: 26, specular: 0x8a8580 }); m.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, { uGrid: grid });
    s.vertexShader = 'attribute vec4 raw; attribute float ao; uniform float uOpen; varying float vAo,vKind; varying vec3 vRaw,vN0;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vAo=ao; vKind=raw.w; vRaw=raw.xyz; vN0=normal; if(raw.w>.5&&raw.w<1.5){ vec2 e=(raw.xy-vec2(0.,-.076))/vec2(.034,.0145); transformed.y+=(1.-uOpen)*.0125*exp(-dot(e,e))*smoothstep(.045,.065,raw.z); }`);
    s.fragmentShader = 'varying float vAo,vKind; varying vec3 vRaw,vN0; uniform vec3 uSkin,uHair,uTop,uTop2,uBottom,uSock,uToe,uBag,uCap,uTie,uIris,uGlass,uBrows; uniform vec4 uMark; uniform vec2 uLook,uEye; uniform float uFit,uPat,uSeed,uOpenMesh,uBlink,uBrow,uRaise,uHappy,uVoid;\n' + s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\n' + BASE + paint + '\ndiffuseColor.rgb=c;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1); vec3 g3=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); float lim=abs(det)*.9,gl=length(g3); if(gl>lim) g3*=lim/gl; normal=normalize(abs(det)*normal-g3); }`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=gloss*smoothstep(.1,.8,ao);')
      .replace('#include <opaque_fragment>', `float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6); outgoingLight*=mix(.5,1.,ao); outgoingLight+=outgoingLight*edge*(skin>.5?vec3(.75,.42,.3):vec3(.5)); outgoingLight+=skin*c*vec3(.05,.012,.006);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'kid' + part; return m; });
}

const X = new THREE.Vector3(-1, 0, 0), bends = [-1, 1].map(s => new THREE.Vector3(-CA, -SA * s, 0));
// うでの むき：ほねの もとの むき（a ひじへ・n 手のひら）を、dir の むき・手のひら palm に あわせる 回し方
const frame = (a, n) => { const x = a.clone().normalize(), y = n.clone().addScaledVector(x, -n.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y))); };
const LIMB = [-1, 1].map(s => { const a = new THREE.Vector3(s * SA, -CA, 0); return { a, back: frame(a, new THREE.Vector3(-s * CA, -SA, 0)).invert() }; });
// o：{ body kidTee・kidSkirt・kidHood, hair, laugh, bag, cap, tie, 色… }。mat を わたすと その 質感で（かがみの かげ）
export function makeKid(keep, o, mat) {
  const bones = Object.keys(B).map(() => new THREE.Bone()), root = new THREE.Group(), tie = o.hair === 'hairTwin' ? [0.1 * HS, HEAD - 0.036 * HS, -0.046] : [0, HEAD + 0.052 * HS, -0.125];
  const REST = [[0, 0.6, 0], [0, 0.7, 0], [0, 1.07, -0.008], AT(-1), ELBOW(-1), AT(1), ELBOW(1), [-0.055, 0.6, 0], [-0.055, 0.355, 0], [0.055, 0.6, 0], [0.055, 0.355, 0], [-tie[0], tie[1], tie[2]], tie, [0, HEAD - 0.05 * HS, 0.06]], UP = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 2, 2, 2];
  bones.forEach((b, i) => { const q = UP[i] < 0 ? [0, 0, 0] : REST[UP[i]]; b.position.set(REST[i][0] - q[0], REST[i][1] - q[1], REST[i][2] - q[2]); if (UP[i] < 0) root.add(b); else bones[UP[i]].add(b); }); root.updateMatrixWorld(true);
  const m = new THREE.SkinnedMesh(keep(merge(o)), mat || materials(o).map(keep)), skeleton = keep(new THREE.Skeleton(bones)); root.add(m); m.updateMatrixWorld(true); m.bind(skeleton, m.matrixWorld.clone()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.68, 0), 1.1);
  const b = Object.fromEntries(Object.entries(B).map(([k, i]) => [k, bones[i]]));
  return { root, mesh: m, bones: b, u: m.material[0]?.u,
    // side 0＝左（-x）1＝右。swing まえへ ふる・open よこへ ひらく・bend ひじ
    arm(side, swing, open, bend, twist = 0) { const s = side ? 1 : -1, a = side ? b.armR : b.armL; a.rotation.set(-swing, twist * s, s * (open - A)); (side ? b.foreR : b.foreL).quaternion.setFromAxisAngle(bends[side], bend); },
    // 手のひらを 前に 見せて 手を ふる。いまの うでの 形から u（0〜1）だけ うつる。elbow・hand＝かたから ひじ・ひじから 手への むき（x は 外がわが ＋）、turn 手のひらの むき（0 前・－ 体の がわ）
    // ねじれは かたと ひじで 半分ずつ うけもつ（ひじだけだと 細く つぶれる）
    wave(side, u, elbow, hand, turn = 0) {
      const s = side ? 1 : -1, { a, back } = LIMB[side], up = new THREE.Vector3(elbow[0] * s, elbow[1], elbow[2]).normalize(), top = side ? b.armR : b.armL, low = side ? b.foreR : b.foreL;
      const fore = frame(new THREE.Vector3(hand[0] * s, hand[1], hand[2]), new THREE.Vector3(Math.sin(turn) * s, 0, Math.cos(turn))).multiply(back), q = new THREE.Quaternion().setFromUnitVectors(a, up), rel = q.clone().invert().multiply(fore);
      let k = 2 * Math.atan2(rel.x * a.x + rel.y * a.y + rel.z * a.z, rel.w); k = Math.atan2(Math.sin(k), Math.cos(k)) / 2; q.multiply(new THREE.Quaternion().setFromAxisAngle(a, k)); rel.copy(q).invert().multiply(fore); top.quaternion.slerp(q, u); low.quaternion.slerp(rel, u);
    },
    // lift ももを まえへ・bend ひざ
    leg(side, lift, bend, open = 0) { const t = side ? b.thighR : b.thighL; t.rotation.set(-lift, 0, open * (side ? 1 : -1)); (side ? b.shinR : b.shinL).quaternion.setFromAxisAngle(X, -bend); }
  };
}
