// dust.js - dust in the light: where nothing happens for a while, one still sees that the time goes on
import * as THREE from 'three';
export function dust(n = 150) {
  const P = new Float32Array(n * 3), S = new Float32Array(n * 4); let s = 11; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < n; i++) { P.set([-.35 + 1.75 * r(), .04 + .74 * r(), -.55 + 1.15 * r()], i * 3); S.set([r() * 6.28, .5 + r(), .6 + .9 * r(), r()], i * 4); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 4));
  const u = { time: { value: 0 }, px: { value: 1 }, k: { value: 1 }, warm: { value: new THREE.Color() }, cold: { value: new THREE.Color() } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute vec4 s;uniform float time,px,k;uniform vec3 warm,cold;varying vec3 c;
    void main(){float t=time*.11*s.y;vec3 p=position+vec3(sin(t+s.x),.7*sin(t*.83+s.x*2.),cos(t*.71+s.x))*.085;p.y=.03+mod(p.y+time*.0035*(s.w-.35),.80);vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=max(1.3,.0016*s.z*px*projectionMatrix[1][1]*.5/-v.z);
    float w=smoothstep(1.2,.1,length(p-vec3(-.45,.45,-.55))),b=smoothstep(.30,.0,abs(p.z*.55+.02+(p.y-.42)*.6))*smoothstep(-.1,.7,p.x);c=(warm*w*(.5+.5*sin(t*3.+s.x*5.))+cold*b*(.5+.5*sin(t*2.3+s.x*3.)))*k*s.z;}`, fragmentShader: 'varying vec3 c;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c*smoothstep(.5,.12,d),1.);}' })); m.frustumCulled = false; m.renderOrder = 9; return { mesh: m, set(time, h, warm, cold) { u.time.value = time; u.px.value = h; u.warm.value.setRGB(1.0 * warm, .62 * warm, .32 * warm); u.cold.value.setRGB(.38 * cold, .60 * cold, .95 * cold); } };
}
