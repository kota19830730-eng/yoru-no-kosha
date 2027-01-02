// 子ども 1人。形は tools/sculpt/kids.js → shapes.js。体・頭・かみ・ランドセルを 1つの 形に まとめ、ほねで 動かす（1人＝描画 1回）。
// 立ちすがたは うでを ななめ下に ひらいた 形。動かす ときは pose() の かずで（ほねを じかに 回さない）。
import * as THREE from 'three';
import { shape, NOISE, grid } from './clay.js';
import { limb, bend } from './wavearm.js';
import { air } from './shitsukan.js';
import { BODY_VERT, BODY_HEAD, GI_LIGHT } from './hada.js';

const HEAD = 1.165, HS = 0.94, A = 0.68, SA = Math.sin(A), CA = Math.cos(A), SH = [0.104, 0.988], EL = 0.18, clamp = v => v < 0 ? 0 : v > 1 ? 1 : v, step = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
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
  if (front) { const cx = s * 0.0385, g = bell((x - cx) / 0.03, (y + 0.011) / 0.029) * front, a = s * (f.tilt || 0) * 0.8 * g, dx = (x - cx) * (1 + (f.eyeW || 0) * 0.6 * g), dy = (y + 0.0125) * (1 + (f.eyeH || 0) * 0.8 * g); x = cx + dx * Math.cos(a) - dy * Math.sin(a) + s * (f.gap || 0) * g; y = -0.0125 + dx * Math.sin(a) + dy * Math.cos(a);
    const m = bell(x / 0.034, (y + 0.066) / 0.017) * front; x *= 1 + (f.mouth || 0) * m; y += m * ((f.up || 0) * x * x * 7 + (f.smirk || 0) * x * 0.24);
    const n = bell(x / 0.014, (y + 0.032) / 0.014) * step(0.07, 0.088, z), k = (f.nose || 0) * 0.7; x *= 1 + k * n; y += (y + 0.03) * k * n; z += 0.006 * k * n; }
  const low = step(0.03, -0.045, y), chin = step(-0.03, -0.092, y) * step(-0.03, 0.02, z), c = bell((Math.abs(x) - 0.052) / 0.045, (y + 0.046) / 0.042, (z - 0.03) / 0.06) * (f.puff || 0) * 0.8; x *= (1 + (f.w || 0) * (f.w > 0 ? 0.5 : 0.65) * low) * (1 - (f.jaw || 0) * (f.jaw > 0 ? 0.5 : 0.7) * chin); y -= (f.len || 0) * chin; return [x + s * c, y, z + c * 0.7];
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
  }`, `{ // 顔：目は 大きく うるおい、はだは なめらか、ほおは ほんのり 赤い
    skin=1.; gloss=.15; h=fine*.00003; c=uSkin*vec3(1.035,.975,.99)*(.985+.03*g); float cheek=exp(-pow(length((vec2(m-.052,p.y+.0405))/vec2(.0205,.0125)),2.))*step(.02,p.z),nose=exp(-pow(length((p.xy-vec2(0.,-.0335))/vec2(.0095,.007)),2.))*step(.06,p.z); c=mix(c,red,.58*cheek+.26*nose+.42*smoothstep(.075,.088,m)*step(-.045,p.y)*step(p.y,.02)); c=mix(mix(dark,uSkin*vec3(.82,.55,.47),.45),c,smoothstep(.0,.55,ao));
    if(p.z>.03){ float s=sign(p.x),ex=(m-.0385)/.0235,ax=min(abs(ex),1.),X=p.x-s*.0385,Y=p.y+.0125,open=.0182*(1.-pow(ax,2.5))+.0016*ex,lo=-.0148*(1.-pow(ax,2.9))+.0016*ex,bl=clamp((uBlink-.1)/.9,0.,1.),up=mix(open,lo+.0004,bl); lo=mix(lo,up-.0005,uHappy*.92); float in1=smoothstep(-.0002,.0006,up-Y)*smoothstep(-.0002,.0006,Y-lo)*step(abs(ex),1.);
      vec2 e=vec2(X-uLook.x*1.1,Y-uLook.y*1.2-.0006); float r=length(e*vec2(1.,.87)),an=atan(e.y,e.x),sh=smoothstep(.0008,-.0078,Y-up); // sh＝まぶたの かげ
      vec3 w=mix(vec3(.50,.50,.58),vec3(.93,.92,.90),sh)*(1.-.22*pow(ax,3.)); w=mix(w,vec3(.78,.42,.38),.5*smoothstep(.78,1.,-ex));
      vec3 deep=uIris*.16+vec3(.004,.002,.003),lit=uIris*1.75+vec3(.05,.022,.008); float down=smoothstep(.0085,-.0105,e.y); vec3 iris=mix(deep,lit,pow(down,1.5)); iris*=.84+.32*noise3(vec3(an*6.,r*120.,uSeed)); iris+=uIris*1.5*exp(-pow((r-.0082)/.0022,2.))*down*down; iris=mix(vec3(.010,.006,.007),iris,smoothstep(.0050,.0064,length(e*vec2(1.,.9)))); iris=mix(iris,deep*.7,smoothstep(.0102,.0122,r)); iris*=.45+.55*smoothstep(.001,-.0085,Y-up);
      w=mix(iris,w,smoothstep(.0119,.0129,r));
      float hi=smoothstep(.0036,.0030,length((e-vec2(-.0042,.0058))*vec2(1.05,.92))),h2=smoothstep(.0019,.0014,length(e-vec2(.0046,-.0062))); w=mix(w,vec3(1.75,1.72,1.68),(hi+.72*h2)*(1.-uVoid)*(1.-bl*.6)); w=mix(w,vec3(.002,.002,.004),uVoid);
      c=mix(c,c*.12,uVoid*(1.-in1)*smoothstep(1.7,.9,length(vec2(ex,Y/.0185)))); 
      // ふたえ・まぶたの かげ・まつげ
      float fold=smoothstep(.0008,.0002,abs(Y-open-.0052+.0012*ex))*smoothstep(.98,.62,abs(ex)); c=mix(c,c*vec3(.70,.50,.45),fold*.75*uEye.x*(1.-.8*bl)); c=mix(c,c*vec3(.86,.72,.68),smoothstep(1.15,.4,abs(ex))*smoothstep(.0075,.0005,Y-up)*step(up,Y)*.6);
      c=mix(c,w,in1); gloss=mix(gloss,.02,in1); h*=1.-in1; skin*=1.-in1;
      float girl=uFit>.5&&uFit<1.5?1.:.74,lt=mix(.0009,.0027,smoothstep(-1.05,.55,ex))*girl,tip=smoothstep(1.12,1.0,abs(ex)),lash=smoothstep(lt*.62+.0003,lt*.62-.0003,abs(Y-up-lt*.35))*tip; c=mix(c,vec3(.030,.016,.014),lash*.96);
      float wing=smoothstep(.0009,.0003,abs(Y-up-.0016-(ex-.86)*.016)-.0007*(1.18-ex))*step(.78,ex)*smoothstep(1.24,1.16,ex); c=mix(c,vec3(.030,.016,.014),wing*max(uEye.y,.35*girl)*.95);
      float under=smoothstep(.0008,.0002,abs(Y-lo+.0004))*smoothstep(1.,.75,abs(ex)); c=mix(c,c*vec3(.50,.32,.28),under*(.35+.35*smoothstep(-.4,.8,ex)));
      { float sq=clamp(uHappy*1.5,0.,1.)*smoothstep(1.1,.5,abs(ex)); c=mix(c,c*vec3(.84,.68,.63),sq*smoothstep(.0015,.0003,abs(Y-lo+.0062+.001*ex*ex))*.7); }
      // まゆ
      float bx=(m-.0385)/.0215,by=.0192+uBrows.y+uRaise*.0045+uBrow*(.5-.5*bx)*.007-(.0036+uBrows.z)*bx*bx+.0006*bx,bw=.0021*uBrows.x*(1.-.62*smoothstep(-.2,1.,bx))*smoothstep(1.04,.84,abs(bx)); float hairs=noise3(vec3(p.x*700.+p.y*420.,p.y*200.,1.)); c=mix(c,uHair*.9+uSkin*.05,smoothstep(bw+.0005,bw*.5,abs(p.y-by)-.0003*hairs)*step(.0003,bw)*(.78+.2*hairs));
      // 口
      float mc=-.0615+p.x*p.x*(uOpenMesh>.5?9.:8.); vec3 lip=uSkin*vec3(.92,.50,.46); if(uOpenMesh<.5){ float l=smoothstep(1.15,.35,length(vec2(p.x/.0125,(p.y-mc+.0042)/.0042))); c=mix(c,lip,.42*l); c=mix(c,vec3(.30,.075,.06),smoothstep(.0011,.0005,abs(p.y-mc)+.0005*smoothstep(.006,.017,m))*smoothstep(.0185,.0165,m)); }
      else { float hole=length(vec2(p.x/.022,max(0.,mc-.001-p.y)/.0172)); float l=smoothstep(1.24,1.02,length(vec2(p.x/.0225,(p.y-mc+.0065)/.0116))); c=mix(c,lip,.45*l); if(hole<1.0&&p.y<mc+.0006&&p.z<.0805-p.x*p.x*10.){ skin=0.; float tooth=(1.-uMark.w*step(.0004,p.x)*step(p.x,.0062))*smoothstep(mc-.0066,mc-.0060,p.y)*step(m,.0182)*step(.0705-p.x*p.x*15.,p.z); vec3 tongue=mix(vec3(.20,.035,.032),vec3(.62,.21,.19),smoothstep(-.0685,-.0755,p.y-p.x*p.x*6.)); c=mix(tongue*(.55+.45*ao),vec3(.92,.90,.85)*(1.-.12*smoothstep(.0006,.0,abs(fract(p.x/.0068+.5)-.5)*.0068)),tooth); gloss=.25; } }
    }
    if(uMark.x>0.&&p.z>.04){ vec2 v=vec2(m-.032,p.y+.036)/vec2(.030,.010); vec2 cell=floor(p.xy*215.),f=fract(p.xy*215.)-.5; float r=fract(sin(dot(cell,vec2(127.1,311.7))+uSeed)*4375.85),r2=fract(r*57.3); c=mix(c,uSkin*vec3(.72,.45,.34),smoothstep(.30,.14,length(f+vec2(r-.5,r2-.5)*.55)*(.8+.5*r2))*step(.45,r)*exp(-dot(v,v))*uMark.x*.8); }
    if(uMark.y>0.&&p.z>.03) c=mix(c,vec3(.10,.045,.035),smoothstep(.0015,.0009,length(p.xy-vec2(.030,-.0555))));
    if(uMark.z>0.&&p.z>.03){ vec2 v=uMark.z>1.5?vec2(p.x,p.y+.0265):mat2(.94,-.34,.34,.94)*(p.xy-vec2(-.055,-.046)); float d=length(max(abs(v)-vec2(.0095,.0014),0.))-.0032; if(d<0.){ c=mix(vec3(.72,.48,.32),vec3(.84,.66,.50),step(abs(v.x),.0045)); c*=.94+.06*fine; c*=1.-.3*smoothstep(.0012,.0,-d); skin=0.; h=d*.10; } }
    c*=mix(vec3(1.),vec3(.86,.76,.74),smoothstep(.016,.05,p.y+.012*smoothstep(.05,.08,m))); // まえがみの かげ
  }`, `
  if(K<2.5){ float a=atan(p.x,p.z+.02),s1=noise3(vec3(a*26.,p.y*5.,p.z*12.)),s2=noise3(vec3(a*92.,p.y*9.,p.z*36.+4.)),s3=noise3(vec3(a*210.,p.y*14.,p.z*80.+9.)); vec3 base=uHair*1.12+vec3(.006,.003,.002); c=base*(.80+.24*s1+.16*s2+.14*s3); c*=mix(.80,1.22,smoothstep(.10,-.06,p.y)); float ring=exp(-pow((p.y-.085-.016*(s1-.5)-.02*cos(a*9.)*.3+.05*max(0.,-p.z))/.011,2.)); c+=(uHair*1.5+vec3(.05,.035,.03))*ring*(.25+.9*s2)*.55; c=mix(c*vec3(.16,.13,.13),c,smoothstep(.12,.74,ao)); gloss=.03; h=(s2*.6+s3*.4)*.00007; }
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
    Object.assign(s.uniforms, air, u, { uGrid: grid });
    s.vertexShader = BODY_VERT.head + 'attribute vec4 raw; attribute float ao; uniform float uOpen; varying float vAo,vKind; varying vec3 vRaw,vN0,vMaru;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vAo=ao; vKind=raw.w; vRaw=raw.xyz; vN0=normal; if(raw.w>.5&&raw.w<1.5){ vec2 e=(raw.xy-vec2(0.,-.0815))/vec2(.034,.0145); transformed.y+=(1.-uOpen)*.0132*exp(-dot(e,e))*smoothstep(.045,.065,raw.z); }`).replace('#include <project_vertex>', BODY_VERT.project('raw.xyz', '0.,.13,-.02') + '\n  { vec3 mr=raw.xyz-vec3(0.,.03,-.014); vMaru=(modelViewMatrix*vec4((skinMatrix*vec4(mr,0.)).xyz,0.)).xyz; }');
    s.fragmentShader = 'varying float vAo,vKind; varying vec3 vRaw,vN0,vMaru; uniform vec3 uSkin,uHair,uTop,uTop2,uBottom,uSock,uToe,uBag,uCap,uTie,uIris,uGlass,uBrows; uniform vec4 uMark; uniform vec2 uLook,uEye; uniform float uFit,uPat,uSeed,uOpenMesh,uBlink,uBrow,uRaise,uHappy,uVoid;\n' + s.fragmentShader
      .replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <lights_pars_begin>', '#include <lights_pars_begin>\n' + BODY_HEAD).replace('#include <color_fragment>', '#include <color_fragment>\n' + BASE + paint + '\ndiffuseColor.rgb=c;')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + GI_LIGHT)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float det=dot(sx,r1); vec3 g3=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); float lim=abs(det)*.9,gl=length(g3); if(gl>lim) g3*=lim/gl; normal=normalize(abs(det)*normal-g3); }`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=gloss*smoothstep(.1,.8,ao);')
      .replace('#include <opaque_fragment>', `float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6); bool kami=K>1.5&&K<2.5; if(uGiO.w<.5) outgoingLight+=reflectedLight.indirectDiffuse*(sideOf(normal)-1.); if(kami) outgoingLight-=reflectedLight.directSpecular*.85; outgoingLight+=bodyLight(kami?normalize(normalize(vNormal)*.55+normalize(vMaru)*.9):normal,vViewPosition,c,vec3(skin,kami?.5:0.,skin>.5||K>.5?0.:1.),kami?fbm(vec3(atan(p.x,p.z+.02)*30.,p.y*3.,1.)):0.); outgoingLight*=mix(.5,1.,ao); outgoingLight+=outgoingLight*edge*(skin>.5?vec3(.42,.20,.13):vec3(.32)); outgoingLight+=skin*c*vec3(.05,.012,.006);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'kid' + part; return m; });
}

const X = new THREE.Vector3(-1, 0, 0), bends = [-1, 1].map(s => new THREE.Vector3(-CA, -SA * s, 0));
const LIMB = [-1, 1].map(s => limb(s, new THREE.Vector3(s * SA, -CA, 0), new THREE.Vector3(-s * CA, -SA, 0)));
// o：{ body kidTee・kidSkirt・kidHood, hair, laugh, bag, cap, tie, 色… }。mat を わたすと その 質感で（かがみの かげ）
export function makeKid(keep, o, mat) {
  const bones = Object.keys(B).map(() => new THREE.Bone()), root = new THREE.Group(), tie = o.hair === 'hairTwin' ? [0.1 * HS, HEAD - 0.036 * HS, -0.046 * 1.1] : [0, HEAD + 0.052 * HS, -0.111 * HS];
  const REST = [[0, 0.6, 0], [0, 0.7, 0], [0, 1.07, -0.008], AT(-1), ELBOW(-1), AT(1), ELBOW(1), [-0.055, 0.6, 0], [-0.055, 0.355, 0], [0.055, 0.6, 0], [0.055, 0.355, 0], [-tie[0], tie[1], tie[2]], tie, [0, HEAD - 0.05 * HS, 0.06]], UP = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 2, 2, 2];
  bones.forEach((b, i) => { const q = UP[i] < 0 ? [0, 0, 0] : REST[UP[i]]; b.position.set(REST[i][0] - q[0], REST[i][1] - q[1], REST[i][2] - q[2]); if (UP[i] < 0) root.add(b); else bones[UP[i]].add(b); }); root.updateMatrixWorld(true);
  const m = new THREE.SkinnedMesh(keep(merge(o)), mat || materials(o).map(keep)), skeleton = keep(new THREE.Skeleton(bones)); root.add(m); m.updateMatrixWorld(true); m.bind(skeleton, m.matrixWorld.clone()); m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.68, 0), 1.1);
  const b = Object.fromEntries(Object.entries(B).map(([k, i]) => [k, bones[i]]));
  return { root, mesh: m, bones: b, u: m.material[0]?.u,
    // side 0＝左（-x）1＝右。swing まえへ ふる・open よこへ ひらく・bend ひじ
    arm(side, swing, open, bend, twist = 0) { const s = side ? 1 : -1, a = side ? b.armR : b.armL; a.rotation.set(-swing, twist * s, s * (open - A)); (side ? b.foreR : b.foreL).quaternion.setFromAxisAngle(bends[side], bend); },
    // バイバイの うで（wavearm.js の byePose）。いまの うでの 形から u だけ うつる
    wave(side, u, pose) { const [q, r] = bend(LIMB[side], pose); (side ? b.armR : b.armL).quaternion.slerp(q, u); (side ? b.foreR : b.foreL).quaternion.slerp(r, u); },
    // lift ももを まえへ・bend ひざ
    leg(side, lift, bend, open = 0) { const t = side ? b.thighR : b.thighL; t.rotation.set(-lift, 0, open * (side ? 1 : -1)); (side ? b.shinR : b.shinL).quaternion.setFromAxisAngle(X, -bend); }
  };
}
