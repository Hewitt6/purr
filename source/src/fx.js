// fx.js - contact shadows, a little glow, tone mapping, vignette and grain, in four small passes.
import * as THREE from 'three';
const quad = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function makeFx(ren, scene, cam, { samples = 14, half = .5, radius = .13, farAO = 26 } = {}) {
  const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); mesh.frustumCulled = false; qs.add(mesh);
  const mat = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: quad, fragmentShader, uniforms });
  const main = T(4, 4, { depthBuffer: true, samples: 4 }); main.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType); const a0 = T(4, 4, { type: THREE.UnsignedByteType }), a1 = T(4, 4, { type: THREE.UnsignedByteType }), b0 = T(4, 4), b1 = T(4, 4);
  const ao = mat(`varying vec2 u;uniform sampler2D d;uniform mat4 ip;uniform vec2 px;uniform float R,pr;
    vec3 P(vec2 v){float z=texture2D(d,v).r;vec4 q=ip*vec4(v*2.-1.,z*2.-1.,1.);return q.xyz/q.w;}
    void main(){vec3 p=P(u);if(-p.z>${farAO.toFixed(1)}){gl_FragColor=vec4(1.);return;}
      vec3 r=P(u+vec2(px.x,0.))-p,l=p-P(u-vec2(px.x,0.)),t=P(u+vec2(0.,px.y))-p,b=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
      float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,s=0.;vec2 k=vec2(R*pr/-p.z);
      for(int i=0;i<${samples};i++){float f=(float(i)+.5)/${samples}.,a=g+float(i)*2.399963;vec2 v=u+vec2(cos(a),sin(a))*k*vec2(px.x/px.y,1.)*f*f;vec3 q=P(v)-p;float L=length(q)+1e-5;s+=max(0.,dot(n,q/L)-.12)*smoothstep(1.,.2,L/R);}
      gl_FragColor=vec4(vec3(clamp(1.-1.9*s/${samples}.,0.,1.)),1.);}`, { d: { value: main.depthTexture }, ip: { value: cam.projectionMatrixInverse }, px: { value: new THREE.Vector2() }, R: { value: radius }, pr: { value: 1 } });
  const blur = mat(`varying vec2 u;uniform sampler2D t,d;uniform vec2 dir;uniform float n,f;float Z(vec2 v){float z=texture2D(d,v).r;return 2.*n*f/(f+n-(z*2.-1.)*(f-n));}
    void main(){float z=Z(u),w=0.,s=0.;for(int i=-3;i<=3;i++){vec2 v=u+dir*float(i);float k=exp(-float(i*i)/7.)*step(abs(Z(v)-z),.02*z);s+=texture2D(t,v).r*k;w+=k;}gl_FragColor=vec4(vec3(s/max(w,1e-4)),1.);}`, { t: { value: null }, d: { value: main.depthTexture }, dir: { value: new THREE.Vector2() }, n: { value: cam.near }, f: { value: cam.far } });
  const bright = mat('varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)c+=min(texture2D(t,u+vec2(x,y)*px).rgb,vec3(14.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(.9,2.2,l),1.);}', { t: { value: main.texture }, px: { value: new THREE.Vector2() } });
  const soft = mat('varying vec2 u;uniform sampler2D t;uniform vec2 dir;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-10;i<=10;i++){float k=exp(-float(i*i)/36.);c+=texture2D(t,u+dir*float(i)).rgb*k;w+=k;}gl_FragColor=vec4(c/w,1.);}', { t: { value: null }, dir: { value: new THREE.Vector2() } });
  const out = mat(`varying vec2 u;uniform sampler2D t,a,b;uniform float e,time,vig;
    vec3 aces(vec3 v){v*=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);v=v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;v=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
    void main(){vec3 c=texture2D(t,u).rgb;float o=texture2D(a,u).r;c*=mix(vec3(o),vec3(1.),vec3(.10,.05,.03)*(1.-o));c+=texture2D(b,u).rgb*.42;vec2 q=u-.5;c*=1.-vig*smoothstep(.25,.95,length(q*vec2(1.1,1.25)));
      c=aces(transpose(mat3(.59719,.35458,.04823,.07600,.90834,.01566,.02840,.13383,.83777))*mat3(1.)*c*e*1.6667);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
      c+=(fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c,1.);}`, { t: { value: main.texture }, a: { value: a0.texture }, b: { value: b0.texture }, e: { value: 1 }, time: { value: 0 }, vig: { value: .55 } });
  // plain ACES fit, same as three.js uses
  out.fragmentShader = out.fragmentShader.replace(/vec3 aces\(vec3 v\)\{[^}]*\}/, 'vec3 aces(vec3 c){mat3 I=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777)),O=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));vec3 v=I*c;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(O*(a/b),0.,1.);}').replace(/c=aces\(transpose\(.*?\)\*mat3\(1\.\)\*c\*e\*1\.6667\);/, 'c=aces(c*e*1.6667);');
  const pass = (m, dst) => { mesh.material = m; ren.setRenderTarget(dst); ren.render(qs, qc); }; let W = 0, H = 0;
  return {
    size(w, h) { W = w; H = h; main.setSize(w, h); const x = Math.round(w * half), y = Math.round(h * half); a0.setSize(x, y); a1.setSize(x, y); b0.setSize(w >> 2, h >> 2); b1.setSize(w >> 2, h >> 2); ao.uniforms.px.value.set(1 / x, 1 / y); bright.uniforms.px.value.set(1 / w, 1 / h); },
    render(time = 0) {
      const tm = ren.toneMapping, sh = ren.info.autoReset; ren.toneMapping = THREE.NoToneMapping; ren.setRenderTarget(main); ren.render(scene, cam); ao.uniforms.pr.value = cam.projectionMatrix.elements[5] * .5; ao.uniforms.ip.value = cam.projectionMatrixInverse; pass(ao, a0);
      for (const [s, d, x, y] of [[a0, a1, 1, 0], [a1, a0, 0, 1]]) { blur.uniforms.t.value = s.texture; blur.uniforms.dir.value.set(x / a0.width, y / a0.height); pass(blur, d); }
      pass(bright, b0); for (const [s, d, x, y] of [[b0, b1, 1, 0], [b1, b0, 0, 1]]) { soft.uniforms.t.value = s.texture; soft.uniforms.dir.value.set(x / b0.width, y / b0.height); pass(soft, d); }
      out.uniforms.time.value = time % 97; out.uniforms.e.value = ren.toneMappingExposure; pass(out, null); ren.toneMapping = tm; void sh;
    }, out, ao,
  };
}
