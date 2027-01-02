// 絵の しあげ：できた 1まいに、光の にじみ・しぶい 色・まわりの 暗さ・細かい つぶ（空の しまもようを 消す）を 重ねる。
// 重い 端末では main.js が つかうのを やめる（そのまま 画面に 描く）。点めつや ゆれは 入れない（画面酔い・光の まもり）。
import * as THREE from 'three';

const quad = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }';
export function createFinish(renderer) {
  const size = new THREE.Vector2(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), geo = new THREE.PlaneGeometry(2, 2), scene = new THREE.Scene(), mesh = new THREE.Mesh(geo); mesh.frustumCulled = false; scene.add(mesh);
  // 画面と 同じ 色の まま うけとる（isXRRenderTarget＝画面あつかい。重ねる 光の 見え方が 今までと 変わらない）
  const screen = new THREE.WebGLRenderTarget(4, 4, { samples: 4, type: THREE.UnsignedByteType, generateMipmaps: false }); screen.isXRRenderTarget = true; screen.texture.colorSpace = THREE.SRGBColorSpace; screen.texture.internalFormat = 'RGBA8';
  screen.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); // すきまの 影（下の shade）を 作る ため
  const small = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.UnsignedByteType }), A = [small(), small()], B = [small(), small()];
  const mat = (uniforms, body) => new THREE.ShaderMaterial({ uniforms, vertexShader: quad, fragmentShader: 'varying vec2 vUv;\n' + body, depthTest: false, depthWrite: false, toneMapped: false });
  const pick = mat({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.); c+=texture2D(t,vUv+o*px).rgb; } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.38,.95,l),1.); }');
  const blur = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,vUv).rgb*.227; c+=(texture2D(t,vUv+d*1.385).rgb+texture2D(t,vUv-d*1.385).rgb)*.316; c+=(texture2D(t,vUv+d*3.231).rgb+texture2D(t,vUv-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }');
  const last = mat({ t: { value: null }, s: { value: null }, a: { value: null }, b: { value: null }, uTime: { value: 0 }, uDay: { value: 0 }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t,a,b,s; uniform float uTime,uDay; uniform vec2 px;
    float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){ vec3 c=texture2D(t,vUv).rgb; float ao=texture2D(s,vUv).r,lu=dot(c,vec3(.3,.59,.11)); c*=mix(vec3(1.),mix(vec3(ao),vec3(sqrt(ao),ao,ao),uDay*.6),1.-.55*smoothstep(.55,.95,lu)); vec3 g=texture2D(a,vUv).rgb*.55+texture2D(b,vUv).rgb*.75; c=1.-(1.-c)*(1.-g*mix(.34,.16,uDay));
      float l=dot(c,vec3(.3,.59,.11)); vec3 night=mix(c,vec3(l),.10); night=mix(night*vec3(.95,1.0,1.02),night*vec3(1.05,1.0,.94),smoothstep(.12,.6,l)); night=mix(night,night*night*(3.-2.*night),.08); vec3 noon=mix(c,c*c*(3.-2.*c),.12)*vec3(1.02,1.,.98); c=mix(night,noon,uDay);
      vec2 q=(vUv-.5)*vec2(1.,.92); c*=1.-mix(.36,.20,uDay)*smoothstep(.16,.62,dot(q,q)*1.5);
      float n=h(gl_FragCoord.xy+fract(uTime)*vec2(61.7,113.1))-.5; c+=n*mix(.016,.010,uDay); gl_FragColor=vec4(c,1.); }`);
  // すきまの 影：となりの 点より おくに ある 所を 暗く（つくえの 下・足もと・たなの 中・本の あいだ）。半分の 大きさで 作って ぼかす
  const soft = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, type: THREE.UnsignedByteType }));
  const shade = mat({ d: { value: null }, px: { value: new THREE.Vector2() }, cam: { value: new THREE.Vector4() } }, `uniform highp sampler2D d; uniform vec2 px; uniform vec4 cam;
    float Z(vec2 u){ float z=textureLod(d,u,0.).r; return cam.x*cam.y/(cam.y-z*(cam.y-cam.x)); }
    vec3 P(vec2 u){ float z=Z(u); return vec3((u*2.-1.)*cam.zw*z,-z); }
    void main(){ vec3 p=P(vUv); if(-p.z>30.){ gl_FragColor=vec4(1.,1.,0.,1.); return; }
      vec3 r=P(vUv+vec2(px.x,0.))-p,l=p-P(vUv-vec2(px.x,0.)),u=P(vUv+vec2(0.,px.y))-p,w=p-P(vUv-vec2(0.,px.y)); vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(w.z)?u:w));
      float a=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2831,sum=0.; 
      for(int i=0;i<14;i++){ float t=(float(i)+.5)/14.,R=mix(.03,.42,t*t),g=a+float(i)*2.39996; vec2 o=vec2(cos(g),sin(g))*R/(cam.zw*-p.z)*.5; o=clamp(o,vec2(-.2),vec2(.2)); vec3 v=P(vUv+o)-p; float q=dot(v,v),e=max(0.,dot(v,n)-.012-.004*-p.z)/sqrt(q+.0004); sum+=e*smoothstep(R*R*3.2+.01,0.,q); }
      gl_FragColor=vec4(clamp(1.-sum/14.*2.5,0.,1.),clamp(-p.z/32.,0.,1.),0.,1.); }`);
  const even = mat({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t; uniform vec2 d; void main(){ vec2 c=texture2D(t,vUv).rg; float s=c.r,w=1.; for(int i=1;i<4;i++) for(int k=0;k<2;k++){ vec2 q=textureLod(t,vUv+d*float(i)*(k==0?1.:-1.),0.).rg; float e=max(0.,1.-abs(q.g-c.g)*32./(.06+c.g*1.3))*(1.-float(i)*.2); s+=q.r*e; w+=e; } gl_FragColor=vec4(s/w,c.g,0.,1.); }');
  const pass = (m, to) => { mesh.material = m; renderer.setRenderTarget(to); renderer.render(scene, cam); };
  let w = 0, h = 0, time = 0;
  return {
    render(world, camera, dt, day = 0) {
      renderer.getDrawingBufferSize(size); if (size.x !== w || size.y !== h) { w = size.x; h = size.y; screen.setSize(w, h); soft.forEach(r => r.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1))); [A, B].forEach((p, i) => p.forEach(r => r.setSize(Math.max(2, w >> (i * 2 + 2)), Math.max(2, h >> (i * 2 + 2))))); }
      time += dt; renderer.setRenderTarget(screen); renderer.render(world, camera); const info = { calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
      { const U = shade.uniforms, t = Math.tan(camera.fov * Math.PI / 360), q = 1 / soft[0].width, r = 1 / soft[0].height; U.d.value = screen.depthTexture; U.px.value.set(q, r); U.cam.value.set(camera.near, camera.far, t * camera.aspect, t); pass(shade, soft[0]); even.uniforms.t.value = soft[0].texture; even.uniforms.d.value.set(q, 0); pass(even, soft[1]); even.uniforms.t.value = soft[1].texture; even.uniforms.d.value.set(0, r); pass(even, soft[0]); }
      pick.uniforms.t.value = screen.texture; pick.uniforms.px.value.set(1 / w, 1 / h); pass(pick, A[0]);
      for (const [p, from] of [[A, A[0]], [B, A[0]]]) { const W = p[0].width, H = p[0].height; blur.uniforms.t.value = from.texture; blur.uniforms.d.value.set(1 / W, 0); pass(blur, p[1]); blur.uniforms.t.value = p[1].texture; blur.uniforms.d.value.set(0, 1 / H); pass(blur, p[0]); }
      Object.assign(last.uniforms.t, { value: screen.texture }); last.uniforms.s.value = soft[0].texture; last.uniforms.a.value = A[0].texture; last.uniforms.b.value = B[0].texture; last.uniforms.uTime.value = time; last.uniforms.uDay.value = day; pass(last, null);
      return info;
    },
    dispose() { for (const o of [screen, screen.depthTexture, ...soft, shade, even, ...A, ...B, pick, blur, last, geo]) o.dispose(); w = h = 0; }
  };
}
