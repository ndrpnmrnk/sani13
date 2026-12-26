// Стекло: шар вместо головы, малый шар, купол, крыша вагона под куполом, осколки. Середина почти невидима, светится край, на нём отражается окно, у основания иней, при слабом здоровье трещина
import * as THREE from 'three';
export const GLASS = ['steklo', 'kupol', 'krysha', 'osk1', 'osk2', 'osk3'];
// fx: вспышка, видимость, уровень, трещина
const V = B => B + `attribute vec4 fx; uniform vec3 uCam; varying vec3 vN,vP,vL; varying vec4 vFx; void main(){ mat3 m=mat3(instanceMatrix); vec3 sc=vec3(length(m[0]),length(m[1]),length(m[2])); mat3 r=mat3(m[0]/sc.x,m[1]/sc.y,m[2]/sc.z); vec4 w=instanceMatrix*vec4(position,1.); vP=w.xyz; vN=normalize(r*(normal/sc)); vL=position; vFx=fx; gl_Position=projectionMatrix*viewMatrix*vec4(bendW(w.xyz,onT(instanceMatrix[3].xyz)),1.); }`;
const F = (k, b) => `uniform vec3 uCam; uniform float uTime; varying vec3 vN,vP,vL; varying vec4 vFx;
  float h3(vec3 p){ p=fract(p*vec3(.1031,.11369,.13787)); p+=dot(p,p.yzx+19.19); return fract((p.x+p.y)*p.z); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  // отражение окна в четыре стекла: d — где окно, s — размер
  float win(vec3 r,vec3 d,float s){ vec3 x=normalize(cross(vec3(0.,1.,0.),d)), y=cross(d,x); vec2 q=vec2(dot(r,x),dot(r,y))/s; float f=step(0.,dot(r,d))*smoothstep(1.,.86,abs(q.x))*smoothstep(1.3,1.14,abs(q.y)); return f*smoothstep(.05,.1,abs(q.x))*smoothstep(.05,.1,abs(q.y-.15)); }
  void main(){ vec3 N=normalize(vN),V=normalize(uCam-vP); ${b ? 'N=-N;' : ''} float nv=abs(dot(N,V)), fr=pow(1.-nv,${['2.4', '3.4', '3.', '1.4'][k]}); vec3 r=reflect(-V,N);
    vec3 rim=mix(vec3(.22,.5,.95),vec3(.85,1.,1.2),fr); float a=fr*${['.85', '.62', '.42', '.8'][k]}+${['.035', '.02', '.07', '.12'][k]}; vec3 c=rim*a*${b ? '.45' : '.9'};
    ${b ? '' : `float w=win(r,normalize(vec3(-.45,.8,.5)),${['.2', '.13', '.1', '.3'][k]})*${['.62', '.26', '.3', '.5'][k]}+win(r,normalize(vec3(.7,.5,.4)),${['.1', '.06', '.05', '.2'][k]})*.22; c+=vec3(.95,1.05,1.2)*w; a+=w*.55;`}
    ${k === 0 && !b ? `if(vFx.w>.01){ vec3 q=vL*3.1+vec3(4.,1.,2.); float n=n3(q+n3(q*2.)*.8), e=1.-abs(n*2.-1.); float cr=smoothstep(mix(1.,.93,vFx.w),1.,e)*smoothstep(-.6,.5,vL.x+vFx.w); c+=vec3(1.,1.1,1.25)*cr*1.1; a+=cr*.8; }` : ''}
    ${k === 1 ? `float lo=smoothstep(.24,0.,vL.y), f=lo*smoothstep(.35,.75,n3(vL*22.)+lo*.35); c+=vec3(.75,.9,1.1)*f*.34; a+=f*.3; float s=pow(.5+.5*sin(atan(vL.z,vL.x)*3.+uTime*.25),18.)*(1.-vL.y)*.05; c+=vec3(.6,.8,1.)*s;` : ''}
    ${k === 2 ? `float ln=smoothstep(.06,.02,abs(abs(vL.x)-2.45))+smoothstep(.06,.02,abs(vL.z))+smoothstep(.1,.03,abs(abs(vL.x)-4.86)); ln=min(ln,1.)*.5; c=mix(c,vec3(.16,.12,.07),ln); a=max(a,ln); float f=smoothstep(.55,.85,n3(vec3(vL.x*1.3,0.,vL.z*1.3)))*.12; c+=vec3(.8,.9,1.1)*f; a+=f;` : ''}
    { vec3 ir=.5+.5*cos(6.283*(nv*1.35+vL.y*.22+vec3(0.,.33,.67))); c+=ir*fr*${['.2', '.16', '.1', '.28'][k]}; }   // перелив, как у мыльного пузыря
    ${k < 2 && !b ? `{ float g=smoothstep(.62,.05,abs(vL.y)${k ? '' : '*0.+vL.y+1.'}); float v1=n3(vL*vec3(9.,5.,9.)), v2=n3(vL*vec3(26.,15.,26.)+v1*3.); float fz=g*smoothstep(.5,.86,v2*.6+v1*.45+g*.18); c+=vec3(.72,.9,1.15)*fz*.32; a+=fz*.3; }` : ''}   // морозный узор у основания
    c+=vec3(1.,1.1,1.25)*vFx.x*.5; a=min(.95,a+vFx.x*.3); gl_FragColor=vec4(c,a)*vFx.y; }`;
export function glassMat(B, scene, U, BEND) {
  GLASS.forEach((n, i) => {
    const q = B.p[n], k = Math.min(3, i); if (!q) return; for (const m of q.all.slice(1)) m.removeFromParent(); q.sh = null; q.all = [q.m];
    const mt = b => new THREE.ShaderMaterial({ vertexShader: V(BEND), fragmentShader: F(k, b), uniforms: U, transparent: true, depthWrite: false, side: b ? THREE.BackSide : k > 1 ? THREE.DoubleSide : THREE.FrontSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    q.m.material = mt(0); q.m.renderOrder = k === 1 ? 9 : 8; if (k < 2) { const b = new THREE.InstancedMesh(q.m.geometry, mt(1), 1); b.instanceMatrix = q.m.instanceMatrix; b.renderOrder = 6; b.frustumCulled = false; b.count = 0; b.matrixAutoUpdate = false; scene.add(b); q.all.push(b); }
  });
}
