import * as THREE from 'three';
import { WAVE, styOf, flair } from './waves.js'; import { LIST, LATER, CAP, OUT, OC, KEY, NOSH, FLAT, HEROB } from './config_assets.js';
const A = import.meta.env.BASE_URL + 'assets/', NL = 18, NC = 84;
export const U = { uOK: { value: 1 }, uZn: { value: 0 },
  uFire: { value: new THREE.Vector3(0, 4.6, 0) }, uFireR: { value: 12 }, uFireI: { value: 1 }, uTime: { value: 0 }, uAmb: { value: 1 },
  uL: { value: Array.from({ length: NL }, () => new THREE.Vector4(0, 0, 0, 1)) }, uLC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) }, uNL: { value: 0 },
  uPlay: { value: 0 }, uMS: { value: 1 }, uC: { value: Array.from({ length: NC }, (_, i) => new THREE.Vector4(-116 + i * 2, 0, 0, 0)) }, uS: { value: 0 }, uCam: { value: new THREE.Vector3(0, 30, 20) }, uBio: { value: new THREE.Vector4(1, 0, 0, 0) }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uCar: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uT: { value: Array.from({ length: 16 }, (_, i) => new THREE.Vector4(i, i, 0, 0)) }, uTN: { value: 2 }, uMelt: { value: null },
};
export const BEND = /* glsl */`uniform vec4 uC[${NC}]; vec3 bend(vec3 p){ float u=clamp((p.x+116.)*.5,0.,float(NC1)-.001); int i=int(u); float f=u-float(i); vec4 a=uC[i],b=uC[i+1]; vec4 c=mix(a,b,f); float s=sin(c.z),k=cos(c.z); float e=(p.x+116.)*.5-u; return vec3(c.x-s*p.z+k*e*2.,p.y+c.w,c.y+k*p.z+s*e*2.); }
// вагоны жёсткие: внутри каждого прямая, гнутся только переходы; w — насколько точка принадлежит поезду
uniform vec4 uT[16]; uniform int uTN;
vec3 bendT(vec3 p){ int j=0; for(int i=0;i<15;i++){ j=i; if(i>=uTN-2||p.x<uT[i+1].x) break; } vec4 a=uT[j],b=uT[j+1]; float f=(p.x-a.x)/(b.x-a.x); vec2 d=normalize(b.yz-a.yz),c=mix(a.yz,b.yz,f); return vec3(c.x-d.y*p.z,p.y+mix(a.w,b.w,f),c.y+d.x*p.z); }
float onT(vec3 o){ return smoothstep(.25,.8,o.y)*(1.-smoothstep(3.,3.7,abs(o.z)))*smoothstep(uT[0].x-1.6,uT[0].x-.4,o.x)*(1.-smoothstep(7.2,8.4,o.x)); }
vec3 bendW(vec3 p,float w){ return w<=0.?bend(p):w>=1.?bendT(p):mix(bend(p),bendT(p),w); }
`.replace('NC1', NC - 1);
const LIT = /* glsl */`
uniform vec3 uFire,uTint; uniform float uFireR, uFireI, uTime, uAmb; uniform vec4 uL[${NL}]; uniform vec3 uLC[${NL}]; uniform int uNL;
float band(float x){ return mix(x, floor(x*4.+.5)/4., .45); }
float fireAtt(vec3 P){ float d=length(P.xz-uFire.xz); float e=clamp(1.-d/uFireR,0.,1.); return e*(.35+.65*e)*uFireI; }
vec3 lighting(vec3 al, vec3 N, vec3 P, vec3 V, float metal, float em, float gl){
  float up=N.y*.5+.5; vec3 amb=mix(vec3(.034,.028,.066),vec3(.095,.122,.232),up)*uAmb*uTint;
  float moon=band(clamp(dot(N,normalize(vec3(-.5,.72,.42))),0.,1.)); vec3 c=amb+vec3(.12,.16,.3)*moon*uAmb*uTint;
  vec3 sp=vec3(0.); vec3 D=uFire-P; vec3 Ld=normalize(D); float fa=fireAtt(P);
  float fl=.95+.05*sin(uTime*11.)*sin(uTime*7.3); float df=band(clamp(dot(N,Ld)*.72+.28,0.,1.));
  c+=vec3(2.15,1.18,.52)*df*fa*fl; vec3 H=normalize(Ld+V); sp+=vec3(1.5,.9,.45)*pow(clamp(dot(N,H),0.,1.),mix(10.,34.,metal))*fa*(metal*.95+gl);
  for(int i=0;i<${NL};i++){ if(i>=uNL) break; vec3 q=uL[i].xyz-P; float d=length(q); float r=uL[i].w; if(d<r){ float a=1.-d/r; a*=a; vec3 l=q/d; c+=uLC[i]*band(clamp(dot(N,l)*.7+.3,0.,1.))*a; sp+=uLC[i]*pow(clamp(dot(N,normalize(l+V)),0.,1.),22.)*a*(metal*.9+gl); } }
  return al*c*(1.-metal*.25)+sp*mix(vec3(.25),al*1.6+.1,metal)+al*em;
}`;
const LIMB = /* glsl */`attribute vec4 bd; vec2 lr(vec2 q,float a){ float s=sin(a),c=cos(a); return vec2(c*q.x-s*q.y,s*q.x+c*q.y); } float la(vec3 p){ return bd.z*smoothstep(-.1,.13,bd.w<.5?bd.y-p.y:p.x-bd.x); } vec3 lb(vec3 p){ if(bd.z==0.) return p; return vec3(bd.xy+lr(p.xy-bd.xy,la(p)),p.z); } vec3 ln(vec3 p,vec3 n){ if(bd.z==0.) return n; return vec3(lr(n.xy,la(p)),n.z); }`;
const VH = LIMB + /* glsl */`attribute vec4 fx; varying vec2 vUv; varying vec3 vN,vP; varying vec4 vFx;`;
const objV = BEND + VH + `uniform float uRG; void main(){ mat4 M=modelMatrix*instanceMatrix; vec4 w=M*vec4(lb(position),1.); vP=w.xyz; vN=normalize(mat3(M)*ln(position,normal)); vUv=uv; vFx=fx; gl_Position=projectionMatrix*viewMatrix*vec4(bendW(w.xyz,uRG>.5?1.:onT(M[3].xyz)),1.); }`;
const objF = LIT + /* glsl */`uniform sampler2D uMap,uMask; uniform float uK,uPlay; uniform vec3 uCam; varying vec2 vUv; varying vec3 vN,vP; varying vec4 vFx;
uniform float uMS; void main(){ if(vFx.x<0.&&uMS<.5){ vec2 q=floor(gl_FragCoord.xy); if(fract(52.9829189*fract(dot(q,vec2(.06711056,.00583715))))<-vFx.x) discard; } vec3 al=texture2D(uMap,vUv).rgb; vec3 mk=texture2D(uMask,vUv).rgb; vec3 N=normalize(vN); vec3 V=normalize(uCam-vP); float nv=clamp(dot(N,V),0.,1.);
  float fr=vFx.y; if(fr>0.){ float g=dot(al,vec3(.3,.5,.2)); al=mix(al,vec3(.42,.78,1.)*(.35+g*1.2),fr*.82); mk.x*=1.-fr; }
  float em=mk.y*2.1*(1.-fr*.7); float bk=min(uK,0.); vec3 c=lighting(al*(1.+bk*uPlay),N,vP,V,mk.x,em,mk.z*.18+fr*.8); c+=al*max(uK,0.)*uPlay*(.25+.75*max(N.y,0.))*vec3(1.05,1.,1.02);
  c*=mix(.42,1.,smoothstep(.02,.36,nv));
  c+=fr*(1.-nv)*(1.-nv)*vec3(.25,.6,.9)*.8; c=mix(c,vec3(1.45,.62,.5),max(0.,vFx.x)); c*=1.-clamp(vFx.z-floor(vFx.z+.01),0.,1.); gl_FragColor=vec4(c,1.+min(0.,vFx.x)); }`;
const outV = BEND + LIMB + `attribute vec4 fx; uniform float uW,uOK; uniform vec3 uCam; varying vec4 vFx; void main(){ mat4 M=modelMatrix*instanceMatrix; vec4 w=M*vec4(lb(position),1.); vec3 n=normalize(mat3(M)*ln(position,normal)); w.xyz+=n*uW*uOK; w.xyz-=normalize(uCam-w.xyz)*.05; vFx=fx; gl_Position=projectionMatrix*viewMatrix*vec4(bendW(w.xyz,onT(M[3].xyz)),1.); }`;
const outF = `uniform vec3 uOC; varying vec4 vFx; void main(){ if(vFx.x<-.05) discard; gl_FragColor=vec4(uOC+vFx.w*vec3(1.6,.12,.05),1.); }`;
const shV = BEND + LIMB + `attribute vec4 fx; uniform vec3 uFire; uniform float uFireR,uFireI; varying float vA; void main(){ vec3 P=(modelMatrix*instanceMatrix*vec4(lb(position),1.)).xyz; float fl=floor(fx.z+.001); float gy=fl<.5?0.:fl<1.5?1.15:4.; float y=clamp(P.y-gy,0.,(uFire.y-gy)*.6); vec3 L=uFire; float ly=max(L.y-gy,1.5); vec2 q=L.xz+(P.xz-L.xz)*(ly/(ly-y)); float d=length(P.xz-L.xz); if(fl>.5) q.y=clamp(q.y,-2.5,2.5); vA=clamp(1.-length(q-L.xz)/(uFireR*1.1),0.,1.)*.75*uFireI*smoothstep(.2,1.6,d); gl_Position=projectionMatrix*viewMatrix*vec4(bendW(vec3(q.x,gy+.03,q.y),fl>.5?1.:0.),1.); }`;
const shF = `varying float vA; void main(){ if(vA<.01) discard; gl_FragColor=vec4(.012,.008,.04,vA); }`;
export const assets = {}; const tl = new THREE.TextureLoader();
// Загрузка: не больше восьми файлов разом; зависший или сорвавшийся файл просим заново, до пяти раз
let busy = 0; const line = [], wait = ms => new Promise(r => setTimeout(r, ms)), slot = () => busy < 8 ? (busy++, Promise.resolve()) : new Promise(r => line.push(r)), leave = () => { const f = line.shift(); f ? f() : busy--; };
async function grab(n, kind) {
  await slot(); try { for (let k = 0; ; k++) { const c = new AbortController(); let tm; const beat = () => { clearTimeout(tm); tm = setTimeout(() => c.abort(), 12000); }; try {
    beat(); const r = await fetch(`${A}${n}?v=${__V__}${k ? '-' + k : ''}`, { signal: c.signal }); if (!r.ok) throw Error(r.status); const parts = [], rd = r.body.getReader(); for (; ;) { beat(); const q = await rd.read(); if (q.done) break; parts.push(q.value); } clearTimeout(tm); const b = new Blob(parts, { type: r.headers.get('content-type') || '' }); return kind === 'buf' ? await b.arrayBuffer() : b;
  } catch (e) { clearTimeout(tm); if (k >= 4) throw Error(n); await wait(400 * 2 ** k); } } } finally { leave(); }
}
const tex = async (n, srgb, rep) => { const u = URL.createObjectURL(await grab(n)); try { const t = await tl.loadAsync(u); t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.flipY = false; t.anisotropy = 8; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; } finally { URL.revokeObjectURL(u); } };
async function bin(n) {   // компактная сетка из assets_src/lod.mjs внутри обычного GLB
  const b = await grab(n + '.glb', 'buf'), l = new DataView(b).getUint32(12, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 20, l))).extras, o = 28 + l;
  return H.map(h => { const q = new Int16Array(b, o + h.p, h.v * 3), P = new Float32Array(h.v * 3); for (let i = 0; i < P.length; i++) P[i] = (q[i] + 32767) * h.sc[i % 3] + h.lo[i % 3]; const g = new THREE.BufferGeometry(), I = h.w === 4 ? Uint32Array : Uint16Array; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, o + h.m, h.v * 3), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b, o + h.u, h.v * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new I(b, o + h.x, h.i), 1)); const low = new THREE.BufferGeometry(); low.setAttribute('position', g.attributes.position); low.setIndex(new THREE.BufferAttribute(new I(b, o + h.y, h.j), 1)); return { name: h.n, geometry: g, low, position: new THREE.Vector3(...h.t), lo: h.lo, hi: h.lo.map((v, i) => v + h.sc[i] * 65534) }; });
}
// сустав: колено посередине ноги, локоть на 45% длины руки
function joint(o) { const P = o.geometry.attributes.position.array; if (/^leg/.test(o.name)) return [0, o.lo[1] * .5, 0, 0]; if (/^arm/.test(o.name)) { const x = o.hi[0] * .45; let y = 0, n = 0; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i] - x) < .07) { y += P[i + 1]; n++; } return [x, n ? y / n : -.15, 0, 1]; } return [0, 0, 0, 0]; }
export class Batch {
  constructor(name, parts, map, mask, scene) {
    this.name = name; this.p = {}; this.tip = null; const cap = CAP[name] || 14, mat = this.mat = new THREE.ShaderMaterial({ vertexShader: objV, fragmentShader: objF, uniforms: { ...U, uMap: { value: map }, uMask: { value: mask }, uK: { value: KEY(name) }, uRG: { value: /^(wagon|loco|inside2?|wtop|trophy|add8|tr\d)$/.test(name) ? 1 : 0 } } }); mat.alphaToCoverage = true;   // полупрозрачность без точечного узора
    const oc = OC[name] || [.004, .003, .012];
    const om = OUT[name] ? new THREE.ShaderMaterial({ vertexShader: outV, fragmentShader: outF, uniforms: { ...U, uW: { value: OUT[name] }, uOC: { value: new THREE.Vector3(...oc) } }, side: THREE.BackSide }) : null;
    const sm = NOSH.test(name) ? null : new THREE.ShaderMaterial({ vertexShader: shV, fragmentShader: shF, uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
    for (const o of parts) {
      const g = o.geometry; g.setAttribute('fx', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage)); const jt = joint(o), jb = new Float32Array(cap * 4); for (let i = 0; i < cap; i++) jb.set(jt, i * 4); g.setAttribute('bd', new THREE.InstancedBufferAttribute(jb, 4).setUsage(THREE.DynamicDrawUsage)); o.low.setAttribute('fx', g.attributes.fx); o.low.setAttribute('bd', g.attributes.bd);
      const m = new THREE.InstancedMesh(g, mat, cap); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); const all = [m]; m.renderOrder = 5;
      if (om) { const k = new THREE.InstancedMesh(g, om, 1); k.instanceMatrix = m.instanceMatrix; k.renderOrder = 4; all.push(k); }
      if (sm && !FLAT.has(o.name)) { const k = new THREE.InstancedMesh(o.low, sm, 1); k.instanceMatrix = m.instanceMatrix; k.renderOrder = 3; k.layers.set(1); all.push(k); }
      for (const k of all) { k.frustumCulled = false; k.count = 0; k.matrixAutoUpdate = false; scene.add(k); }
      this.p[o.name] = { all, m, fx: g.attributes.fx, piv: o.position.clone(), n: 0, cap, name: o.name, bd: g.attributes.bd, j: jt, lo: o.lo, hi: o.hi };
    }
  }
  begin() { for (const k in this.p) this.p[k].n = 0; }
  mouth(part, R) { const q = this.p[part], P = q.m.geometry.attributes.position.array, x = Math.cos(R), z = -Math.sin(R); let m = -1e9; for (let i = 0; i < P.length; i += 3) m = Math.max(m, P[i] * x + P[i + 2] * z); const c = [0, 0, 0]; let n = 0; for (let i = 0; i < P.length; i += 3) if (P[i] * x + P[i + 2] * z > m - .025) { for (let k = 0; k < 3; k++) c[k] += P[i + k]; n++; } return new THREE.Vector3(...c.map(v => v / n)); }   // середина среза ствола: ось ствола повёрнута на R
  tipOf(part, ax, sg, eps = .05) { const q = this.p[part], P = q.m.geometry.attributes.position.array, e = sg > 0 ? q.hi[ax] : q.lo[ax]; let c = [0, 0, 0], n = 0; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + ax] - e) < eps) { c[0] += P[i]; c[1] += P[i + 1]; c[2] += P[i + 2]; n++; } return new THREE.Vector3(c[0] / n, c[1] / n, c[2] / n); }   // край детали: дуло, сопло
  add(part, M, flash = 0, frost = 0, dark = 0, red = 0, bend = 0) { const q = this.p[part]; if (!q || q.n >= q.cap) return; M.toArray(q.m.instanceMatrix.array, q.n * 16); const f = q.fx.array, i = q.n * 4; f[i] = flash; f[i + 1] = frost; f[i + 2] = dark; f[i + 3] = red; if (q.j[3] || q.j[1]) q.bd.array[i + 2] = bend; q.n++; }
  end() { for (const k in this.p) { const q = this.p[k]; for (const m of q.all) { m.count = q.n; m.visible = q.n > 0; } if (q.n) { const a = q.m.instanceMatrix; a.clearUpdateRanges(); a.addUpdateRange(0, q.n * 16); a.needsUpdate = true; q.fx.clearUpdateRanges(); q.fx.addUpdateRange(0, q.n * 4); q.fx.needsUpdate = true; if (q.j[3] || q.j[1]) { q.bd.clearUpdateRanges(); q.bd.addUpdateRange(0, q.n * 4); q.bd.needsUpdate = true; } } } }
}
// пока модель едет по сети, вместо неё пустышка: игра идёт, просто без этой детали
const stub = n => ({ name: n, p: {}, stub: 1, begin() { }, end() { }, add() { }, tipOf: () => new THREE.Vector3() });
const quad = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; };
class Quads {   // пул плоских спрайтов: декали на земле или частицы
  constructor(n, map, ground, scene) {
    this.n = n; const g = quad(); this.a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.b = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); this.c = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4);
    for (const [k, v] of [['iA', this.a], ['iB', this.b], ['iC', this.c]]) { v.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, v); } g.instanceCount = 0;
    const V = BEND + `uniform float uS; ${ground ? 'uniform vec4 uCar[8];' : ''} attribute vec4 iA,iB,iC; varying vec2 vUv; varying vec4 vC; varying vec3 vP; varying float vK; varying vec4 vQ; ${ground ? '' : 'uniform float uBill;'}
      void main(){ float cs=cos(iB.x),sn=sin(iB.x); vec2 p=position.xy*vec2(iA.w,iA.w*iB.z); vec2 r=vec2(p.x*cs-p.y*sn,p.x*sn+p.y*cs); vec3 w=iA.xyz+vec3(r.x,0.,r.y); ${ground ? 'if(iB.w<1.5) w.x-=uS; else for(int i=0;i<8;i++){ if(iA.x>uCar[i].x&&iA.x<uCar[i].y) w.y+=uCar[i].z; } vec3 bw=iB.w>1.5?bendT(w):bend(w);' : 'float rw=onT(iA.xyz); vec3 bw; if(uBill>.5||iB.w>=0.&&iC.w<0.){ bw=bendW(iA.xyz,rw)+r.x*vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])+r.y*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]); } else bw=bendW(w,rw);'}
      float k=iB.y; vec2 c=vec2(mod(k,4.),floor(k/4.)); vUv=(c+.5+position.xy*.492)/4.; vC=vec4(iC.rgb,abs(iC.w)); vK=iB.w; vP=w; vQ=vec4(position.xy,k,fract(iB.x*.317+iC.g*3.)*40.+iB.x*.2); gl_Position=projectionMatrix*viewMatrix*vec4(bw,1.); }`;
    const F = (ground ? LIT + 'uniform vec4 uCar[8];' : '') + `uniform sampler2D uMap; varying vec2 vUv; varying vec4 vC; varying vec3 vP; varying float vK; varying vec4 vQ; float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+1.),f.x),f.y); }
      void main(){ vec4 t=texture2D(uMap,vUv); float a=t.a*vC.a; ${ground ? '' : `if(vQ.z>14.5){ vec2 p=vQ.xy; float r=length(p); vec2 q=p*1.7+vQ.w; float n=ns(q+ns(q*1.6)*1.1)*.55+ns(q*2.7+4.)*.3+ns(q*5.8+9.)*.15; float d=1.05-r-(n-.45)*.95; float cut=smoothstep(.02,.42,d-(1.-min(1.,vC.a*2.2))*.25); if(cut<.01) discard; float n2=ns(q+vec2(-.22,.3)+ns(q*1.6)*1.1)*.55+ns(q*2.7+4.+vec2(-.35,.5))*.3+.07; float sh=clamp(.86+(n-n2)*2.6+p.y*.22,.45,1.5); float b=vC.a*cut; gl_FragColor=vec4(vC.rgb*sh*b,b*(1.-vK)); return; }`} ${ground ? 'if(vK>1.5){ bool on=false; for(int i=0;i<8;i++) if(vP.x>uCar[i].x&&vP.x<uCar[i].y) on=true; if(!on||abs(vP.z)>2.44) discard; }' : ''} if(a<.004) discard; vec3 c=t.rgb*vC.rgb;
      ${ground ? `vec3 q=lighting(c*1.5,vec3(0.,1.,0.),vP,vec3(0.,1.,0.),0.,0.,.22)+c*.42; c=mix(q,c,step(.5,vK)*step(vK,1.5)); gl_FragColor=vec4(c*a,a);` : `gl_FragColor=vec4(c*a,a*(1.-vK));`} }`;
    this.mat = new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: F, uniforms: { ...U, uMap: { value: map }, uBill: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    this.mesh = new THREE.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = ground ? 1 : 9; scene.add(this.mesh); this.g = g;
  }
}
export class Decals extends Quads {
  constructor(n, map, scene) { super(n, map, true, scene); this.i = 0; this.lo = 1e9; this.hi = -1; }
  add(cell, x, z, s, rot, col = [1, 1, 1], a = 1, asp = 1, unlit = 0, y = 0) { const i = this.i; this.i = (i + 1) % this.n; this.a.array.set([x, y + .012 + (i % 64) * .00022, z, s], i * 4); this.b.array.set([rot, cell, asp, unlit], i * 4); this.c.array.set([...col, a], i * 4); this.touch(i); this.g.instanceCount = Math.max(this.g.instanceCount, i + 1); return i; }
  touch(i) { this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); }
  size(i, s) { this.a.array[i * 4 + 3] = s; this.touch(i); } fade(i, a) { this.c.array[i * 4 + 3] = a; this.touch(i); }
  flush() { if (this.hi < 0) return; for (const q of [this.a, this.b, this.c]) { q.addUpdateRange(this.lo * 4, (this.hi - this.lo + 1) * 4); q.needsUpdate = true; } this.lo = 1e9; this.hi = -1; }
  clear() { this.i = 0; this.g.instanceCount = 0; }
}
export class Parts extends Quads {
  constructor(n, map, scene) { super(n, map, false, scene); this.L = []; this.im = []; this.wind = 0; }
  // o: x,y,z,vx,vy,vz,s,gs(рост),life,cell,col,a,add,rot,vr,drag,grav,asp
  add(o) { if (this.L.length >= this.n - 200) this.L.shift(); o.t = 0; this.L.push(o); return o; }
  now(o) { this.im.push(o); }
  update(dt) {
    let k = 0; const A = this.a.array, B = this.b.array, C = this.c.array; const put = (o, a, s) => { if (k >= this.n) return; if (o.cell === 10 && o.add) a *= s > .22 ? Math.max(.2, .22 / s) : .9;   // мелкие искры яркие, большие ореолы мягкие
      A[k * 4] = o.x; A[k * 4 + 1] = o.y; A[k * 4 + 2] = o.z; A[k * 4 + 3] = s; B[k * 4] = o.rot || 0; B[k * 4 + 1] = o.cell; B[k * 4 + 2] = o.asp || 1; B[k * 4 + 3] = o.add ? 1 : 0; C[k * 4] = o.col[0]; C[k * 4 + 1] = o.col[1]; C[k * 4 + 2] = o.col[2]; C[k * 4 + 3] = o.flat ? a : -a; k++; };
    let w = 0; for (const o of this.L) { o.t += dt; if (o.t >= o.life) continue; const d = o.drag ? Math.exp(-o.drag * dt) : 1; o.vx *= d; o.vz *= d; if (!o.tr) o.x -= this.wind * dt; o.vy = (o.vy || 0) * d + ((o.lift || 0) - (o.grav || 0)) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rot = (o.rot || 0) + (o.vr || 0) * dt; const gy = o.floor ? o.floor(o.x, o.z) : o.gy || 0; if (o.y < gy + .05 && o.grav) { if (o.land) o.land(o); continue; } const q = o.t / o.life; if (o.c2) { o.c1 ||= o.col; o.col = [o.c1[0] + (o.c2[0] - o.c1[0]) * q, o.c1[1] + (o.c2[1] - o.c1[1]) * q, o.c1[2] + (o.c2[2] - o.c1[2]) * q]; } if (o.dir) o.rot = Math.atan2(o.vz, o.vx); put(o, o.a * (o.fin ? Math.min(1, q / o.fin) : 1) * (1 - q * q), o.s + (o.gs || 0) * o.t); this.L[w++] = o; } this.L.length = w;
    for (const o of this.im) put(o, o.a, o.s); this.im.length = 0; this.g.instanceCount = k; if (k) for (const q of [this.a, this.b, this.c]) { q.clearUpdateRanges(); q.addUpdateRange(0, k * 4); q.needsUpdate = true; }
  }
}
// Пламя и огненные шары: лента вдоль струи или пятно к камере, форма из бегущего шума
export class Fire {
  constructor(n, scene) {
    this.n = n; this.k = 0; this.L = []; const g = quad(); this.at = ['iA', 'iB', 'iC', 'iD'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }); g.instanceCount = 0; this.g = g;
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: BEND + `attribute vec4 iA,iB,iC,iD; varying vec2 v; varying vec4 vC,vD; void main(){ v=position.xy; vC=iC; vD=iD; float rw=onT(iA.xyz); vec3 o=bendW(iA.xyz,rw); if(iC.x<.5){ vec3 e=bendW(iA.xyz+iB.xyz*iB.w,rw); vec3 d=e-o; vec3 s=normalize(cross(d,cameraPosition-o)); float x=position.x*.5+.5; vec3 w=o+d*x+s*position.y*iA.w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); } else { vec4 q=viewMatrix*vec4(o,1.); q.xy+=position.xy*iA.w; q.z+=iA.w*.4; gl_Position=projectionMatrix*q; } }`,
      fragmentShader: `uniform float uTime; varying vec2 v; varying vec4 vC,vD; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y); } float fb(vec2 p){ return n(p)*.55+n(p*2.1+7.)*.3+n(p*4.3+3.)*.15; }
      float fd(vec2 p){ vec2 w=vec2(n(p*1.3+3.7),n(p*1.3+11.2)); return fb(p+w*1.25)*.86+n(p*8.4+w*2.)*.14; }
      vec3 ramp(float t,vec3 c){ vec3 a=c*vec3(.42,.07,.03), b=c*vec3(1.35,.5,.16), d=c*vec3(1.75,1.05,.5)+vec3(.15), e=vec3(3.,2.7,2.2); return t<.35?mix(a,b,smoothstep(.05,.35,t)):t<.7?mix(b,d,smoothstep(.35,.7,t)):mix(d,e,smoothstep(.7,1.,t)); }
      void main(){ if(vC.x<.5){ float x=clamp(v.x*.5+.5,0.,1.), tm=uTime*vD.w+vC.z*17.; float q=fd(vec2(x*2.4-tm*3.2,v.y*1.5+vC.z*9.)), q2=fb(vec2(x*5.5-tm*5.4,v.y*3.6+vC.z*5.)); float y=v.y+(q-.5)*x*1.7+(q2-.5)*x*.5; float w=mix(.5,.95,smoothstep(0.,.2,x))*pow(max(0.,1.-x),.55); float k=1.-abs(y)/max(w,.01); k=clamp(k,0.,1.)*(1.-smoothstep(.5,1.,x+(q-.5)*.95)); float lick=smoothstep(.02,.62,k*(.42+q*1.05)-(1.-q2)*x*.26); if(!(lick>.012)) discard; float heat=clamp(lick*(1.2-x*.75)+k*.22*(1.-x)-.12*(1.-q2),0.,1.); vec3 c=ramp(heat,vD.rgb)*vC.w*(.35+.75*lick); c+=vD.rgb*vec3(.35,.6,1.5)*smoothstep(.14,0.,x)*lick*.22; gl_FragColor=vec4(c,lick*.3*(1.-heat*.55)); }
      else { float t=vC.y,r=length(v); vec2 p=v*1.9+vec2(vC.z*13.,-t*1.6); float q=fd(p+fb(v*2.6+t)*.7), q2=fd(p+vec2(.1,-.14)+fb(v*2.6+t)*.7), hi=fb(v*7.+vC.z*31.-vec2(0.,t*3.)); float R=mix(.35,.98,1.-pow(max(0.,1.-t),3.)); float d=(R-r)/.4+q*1.35-.78; float cut=smoothstep(0.,.26,d-t*1.2+(hi-.5)*.35); if(!(cut>.01)) discard; float crack=smoothstep(.12,.0,abs(q-.5))*(1.-t); float heat=clamp((1.-t*1.7)+(q-.42)*1.35+crack*.35-r*.42,0.,1.); vec3 fire=ramp(heat,vD.rgb)*1.45*smoothstep(.03,.28,heat); float lit=clamp(.7+(q-q2)*3.4+v.y*.25,.25,1.6); vec3 smoke=mix(vec3(.05,.042,.052),vD.rgb*.13,.35)*lit*(.7+q*.7); float al=cut*mix(.96,0.,smoothstep(.55,1.,t)); gl_FragColor=vec4((fire*vC.w+smoke)*al,al*mix(.4,.92,smoothstep(.08,.55,t))); } }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 9; scene.add(this.mesh);
  }
  put(x, y, z, s, dx, dy, dz, len, kind, t, seed, I, c, sp = 1) { const k = this.k; if (k >= this.n) return; this.k++; const [a, b, d, e] = this.at; a.array.set([x, y, z, s], k * 4); b.array.set([dx, dy, dz, len], k * 4); d.array.set([kind, t, seed, I], k * 4); e.array.set([c[0], c[1], c[2], sp], k * 4); }
  jet(x, y, z, dx, dy, dz, len, w, seed = 0, I = 1, c = [1.7, .9, .4], sp = 1) { this.put(x, y, z, w, dx, dy, dz, len, 0, 0, seed, I, c, sp); }
  ball(o) { o.t = 0; o.seed = Math.random(); this.L.push(o); }         // x,y,z,s,life,delay,tr,c
  flame(o) { o.t = 0; o.fl = 1; o.seed = Math.random(); this.L.push(o); }  // горящий след: x,y,z,s,life
  end(dt, wind) { let w = 0; for (const o of this.L) { o.t += dt; if (!o.tr) o.x -= wind * dt; if (o.vx !== undefined) { const k = Math.exp(-(o.drag || 0) * dt); o.vx *= k; o.vz *= k; o.vy = o.vy * k + (o.lift || 0) * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.s += (o.gs || 0) * dt * k; } const q = (o.t - (o.delay || 0)) / o.life; if (q >= 1) continue; this.L[w++] = o; if (q < 0) continue; if (o.jt) { this.jet(o.x, o.y, o.z, o.dx, o.dy, o.dz, o.len * (.6 + q * .6), o.w, o.seed, 1.9 * (1 - q * q), o.c || [1.8, 1.2, .7], 2); continue; } if (o.fl) { const k = Math.min(1, q * 8) * (1 - q) ** .7; this.jet(o.x, o.y, o.z, .12, 1, 0, o.s * 2.1 * k + .05, o.s * .55 * k, o.seed, 1.1, o.c, 1); } else this.put(o.x, o.y + q * (o.up || .5), o.z, o.s * (.75 + q * .5), 0, 0, 0, 0, 1, q, o.seed, o.I || 1.2, o.c || [1.7, .9, .4]); } this.L.length = w; this.g.instanceCount = this.k; if (this.k) for (const a of this.at) { a.clearUpdateRanges(); a.addUpdateRange(0, this.k * 4); a.needsUpdate = true; } this.k = 0; }
}
export class Gfx {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false }); r.autoClear = false; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene(); this.top = new THREE.PerspectiveCamera(30, 1, 1, 90);  this.cine = new THREE.PerspectiveCamera(34, 1, 1, 90); this.cam = this.top; this.B = {}; this.all = {}; this.want = {}; this.scale = 1; this.lights = []; this.hurt = 0; this.cold = 0; this.gray = 0;
    this.post(); window.addEventListener('resize', () => this.size());
  }
  async load(prog) {
    for (const n of LATER) this.B[n] = stub(n); let done = 0; const tot = LIST.length + 4; const t = () => prog(++done / tot);
    await Promise.all(LIST.map(async n => { const [parts, c, m] = await Promise.all([bin(n), tex(n + '_c.webp', true), tex(n + '_m.webp', false)]); this.all[n] = this.B[n] = new Batch(n, parts, c, m, this.scene); assets[n] = this.B[n]; t(); }));
    const [dc, ...gt] = await Promise.all([tex('decals.png', true), ...['cobble', 'slab', 'snow'].flatMap(n => [tex(n + '_c.webp', true, 1), tex(n + '_n.webp', false, 1)])]); t();
    this.decals = new Decals(3200, dc, this.scene); this.tdec = new Decals(170, dc, this.scene); this.parts = new Parts(3000, dc, this.scene); this.fire = new Fire(220, this.scene); this.ground(gt); t(); this.snow(); this.slashes(); this.melting(); this.cabin(); t(); this.size(); t(); this.rest();
  }
  // новые вещи лежат одним файлом, а рисуются там же, где старые: мебель, вагон, крыша
  link8() { const a = this.B.add8?.p, B = this.B; if (!a?.post || B.deco.stub || B.inside2.stub || B.wtop.stub) return; for (const k of ['salut', 'salut2', 'salut3', 'ptica', 'ptica2', 'ptica3']) B.deco.p[k] = a[k]; B.inside2.p.post = a.post; B.wtop.p.r_post = a.r_post; }
  async rest() {   // остальные модели: сорвалось — пробуем снова, пока не выйдет
    let L = LATER.slice(); while (L.length) { const bad = []; await Promise.all(L.map(async n => { try { const [p, c, m] = await Promise.all([bin(n), tex(n + '_c.webp', true), tex(n + '_m.webp', false)]); this.r.initTexture(c); this.r.initTexture(m); this.all[n] = this.B[n] = new Batch(n, p, c, m, this.scene); assets[n] = this.B[n]; this.link8(); } catch { bad.push(n); } })); L = bad; if (L.length) await wait(5000); } this.full = true;
  }
  // облик героя — отдельная модель: грузится при первой надобности и подменяет обычную
  skin(n, i) {
    if (HEROB.test(n)) { this.want[n] = i; const k = i ? `${n}_o${i}` : n; if (this.all[k]) { this.B[n] = this.all[k]; return; } if (this.ld_?.[k]) return; (this.ld_ ||= {})[k] = 1; Promise.all([bin(k), tex(k + '_c.webp', true), tex(k + '_m.webp', false)]).then(([p, c, m]) => { this.all[k] = new Batch(n, p, c, m, this.scene); if (this.want[n] === i) this.B[n] = this.all[k]; }).catch(() => { delete this.ld_[k]; }); return; }
    if (n === 'loco') this.trim(i); const b = this.B[n]; if (!b || b.sk === i) return; b.sk = i; const u = b.mat.uniforms, put = q => { u.uMap.value = q[0]; u.uMask.value = q[1]; }; b.sx ||= { 0: [u.uMap.value, u.uMask.value] }; if (b.sx[i]) { put(b.sx[i]); return; } Promise.all([tex(`${n}_${i}_c.webp`, true), tex(`${n}_${i}_m.webp`, false)]).then(q => { b.sx[i] = q; if (b.sk === i) put(q); }).catch(() => { if (b.sk === i) b.sk = -1; });
  }
  // лепнина раскраски: своя модель у каждой, грузится, когда понадобилась
  trim(i) { this.pt = i; const k = 'tr' + i; if (!i || this.all[k] || this.ld_?.[k]) return; (this.ld_ ||= {})[k] = 1; Promise.all([bin(k), tex(k + '_c.webp', true), tex(k + '_m.webp', false)]).then(([p, c, m]) => { this.B[k] = this.all[k] = new Batch(k, p, c, m, this.scene); }).catch(() => { delete this.ld_[k]; }); }
  deco(part, M, kk = 0) { if (this.pt) this.B['tr' + this.pt]?.add(part, M, kk); }
  ground(t) {
    const m = new THREE.ShaderMaterial({ uniforms: { ...U, cC: { value: t[0] }, cN: { value: t[1] }, sC: { value: t[2] }, sN: { value: t[3] }, wC: { value: t[4] }, wN: { value: t[5] } }, vertexShader: BEND + `varying vec3 vP; void main(){ vec4 w=modelMatrix*vec4(position,1.); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*vec4(bend(w.xyz),1.); }`,
      fragmentShader: LIT + /* glsl */`uniform sampler2D cC,cN,sC,sN,wC,wN,uMelt; uniform float uPlay,uS,uZn; uniform vec3 uCam; uniform vec4 uBio; varying vec3 vP;
      vec3 un(vec3 t){ vec2 n=t.xy*2.-1.; return normalize(vec3(n.x*1.3,1.,n.y*1.3)); }
      void main(){ vec2 p=vec2(vP.x+uS,vP.z); float az=abs(p.y); vec4 a=texture2D(wN,p*.021+.3),b=texture2D(wN,p*.077); float n=a.b*.65+b.b*.35; float ct=uBio.x, fo=uBio.y, ic=uBio.z;
        vec3 cc=texture2D(cC,p/6.2).rgb, cn=texture2D(cN,p/6.2).rgb; vec3 sc=texture2D(sC,p/6.6+vec2(0.,.055)).rgb, sn=texture2D(sN,p/6.6+vec2(0.,.055)).rgb; vec3 wc=texture2D(wC,p/9.).rgb, wn=texture2D(wN,p/9.).rgb;
        float side=smoothstep(7.02,7.1,az)*ct; vec3 al=mix(cc,sc,side)*1.5; vec3 nn=mix(cn,sn,side); float hole=nn.b;
        vec3 dirt=mix(vec3(.10,.075,.06),vec3(.17,.13,.10),b.b)*(.7+.6*hole); vec3 icc=mix(vec3(.12,.30,.46),vec3(.34,.62,.80),smoothstep(.35,.7,b.b+hole*.15)); al=al*ct+dirt*fo+icc*ic; nn=mix(nn,vec3(.5,.5,nn.b),ic*.75+fo*.4);
        float s=.5*ct+.62*fo+.46*ic; s+=smoothstep(5.,7.,az)*(1.-side)*.3+smoothstep(8.6,11.,az)*.4; s-=smoothstep(1.2,.2,abs(az-1.75))*.36; s+=smoothstep(1.2,.3,az)*.12; float ml=texture2D(uMelt,vec2(p.x/48.,(p.y+9.6)/19.2)).r*step(az,9.6); s-=ml*2.1;   // протаявшие места
        float w=smoothstep(.5,.62,n*.9+s*.62-.23+hole*.1-uPlay*.035); float edge=smoothstep(.02,.4,w)*(1.-smoothstep(.45,.95,w));
        // снег в три масштаба: сугробы, наст, крупинки
        vec3 w2=texture2D(wN,p/3.1+.17).rgb, w3=texture2D(wN,p/1.25+.61).rgb; float e1=texture2D(wN,p*.021+.3+vec2(.012,0.)).b, e2=texture2D(wN,p*.021+.3+vec2(0.,.012)).b; vec3 wN3=un(wn); wN3.xz+=(w2.xy-.5)*.85+(w3.xy-.5)*.5+vec2(a.b-e1,a.b-e2)*2.6; float gr_=(w3.b-.5)*.2+(w2.b-.5)*.24;
        al=mix(al,wc*1.06*(1.+gr_),w); vec3 N=normalize(mix(un(nn),normalize(wN3),w)+vec3(0.,0.,edge*.25)); al*=1.-edge*.28;
        float curb=smoothstep(.14,.05,abs(az-7.06))*ct; al=mix(al,vec3(.16,.165,.22)*(.8+n*.5),curb*(1.-w*.7));
        al*=1.-ml*(1.-w)*.3; float wet=(1.-w)*(.55+ic*.9+ml*1.5); al*=smoothstep(3.2,2.2,az)*-.3+1.;
        al=mix(al,mix(vec3(dot(al,vec3(.33))),al,.66)*.56,uPlay); vec3 c=lighting(al,N,vP,normalize(uCam-vP),0.,0.,wet*.5+.05); { vec2 q=p*10.; vec2 ce=floor(q); float h=fract(sin(dot(mod(ce,517.),vec2(12.9898,78.233)))*43758.5453); float d=length(fract(q)-.5-(vec2(fract(h*37.),fract(h*91.))-.5)*.5), f=max(fwidth(q.x),fwidth(q.y)); float tw=pow(max(0.,.5+.5*sin(h*621.+uCam.x*1.9+uCam.z*2.3+uTime*.9)),6.); c+=step(.93,h)*smoothstep(.2+f*.5,.02,d)*tw*w*smoothstep(1.1,.45,f)*(dot(c,vec3(.33))*2.2+.05)*vec3(.9,1.,1.25); }
        float zn_=uZn*step(p.y,0.); c*=1.-.85*smoothstep(17.+zn_*12.,30.+zn_*7.,az); gl_FragColor=vec4(c,1.); }` });
    const g = new THREE.PlaneGeometry(150, 74, 75, 6); g.rotateX(-Math.PI / 2); this.gr = new THREE.Mesh(g, m); this.gr.renderOrder = 0; this.gr.frustumCulled = false; this.scene.add(this.gr);
  }
  snow() {
    const n = 1500, g = quad(), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('iR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
    this.sn = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uO: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3(44, 22, 34) } }, vertexShader: `attribute vec4 iR; uniform float uTime,uS; uniform vec3 uO,uB; varying vec2 vQ; varying vec3 vP; varying float vF; void main(){ vec3 b=iR.xyz*uB; b.y-=uTime*(2.2+iR.w*2.2); b.x-=uS+uTime*(1.6+iR.w)+sin(uTime*1.3+iR.x*40.)*.5; b.z+=uTime*.5+cos(uTime+iR.y*30.)*.4; vec3 o=uO-uB*.5; o.y=0.; vec3 w=o+mod(b-o,uB); float s=.022+iR.w*.035; vQ=position.xy; vF=smoothstep(0.,1.5,w.y)*smoothstep(uB.y,uB.y-5.,w.y); vP=w; vec4 v=viewMatrix*vec4(w,1.); v.xy+=position.xy*s; gl_Position=projectionMatrix*v; }`,
      fragmentShader: LIT + `varying vec2 vQ; varying vec3 vP; varying float vF; void main(){ float d=length(vQ); if(d>1.) discard; vec3 c=vec3(.2,.26,.42)+vec3(1.5,.85,.4)*fireAtt(vec3(vP.x,0.,vP.z)); gl_FragColor=vec4(c,(1.-d*d)*vF*.75); }`, transparent: true, depthWrite: false })); this.sn.material.vertexShader = this.sn.material.vertexShader; this.sn.frustumCulled = false; this.sn.renderOrder = 10; this.scene.add(this.sn);
  }
  slashes() {   // дуги ударов
    this.sl = []; for (let i = 0; i < 20; i++) { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uAge: { value: 0 }, uArc: { value: 1 }, uDir: { value: 1 }, uK: { value: 0 }, uSC: { value: new THREE.Vector3(1, 1, 1) }, uSt: { value: 0 }, uR: { value: 1 }, uSd: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, vertexShader: BEND + `varying vec2 v; void main(){ v=vec2(position.x,position.z); gl_Position=projectionMatrix*viewMatrix*vec4(bendW((modelMatrix*vec4(position,1.)).xyz,onT(modelMatrix[3].xyz)),1.); }`,
      fragmentShader: WAVE })); m.visible = false; m.renderOrder = 8; m.frustumCulled = false; this.scene.add(m); this.sl.push({ m, t: 9, d: 1 }); }
  }
  // карта тепла на земле: снег тает там, где прошёл огонь, и медленно возвращается
  melting() { this.mN = [160, 64]; this.mA = new Uint8Array(160 * 64); this.mF = new Float32Array(160 * 64); this.mC_ = new Int32Array(160).fill(-1e9); const t = this.mT = new THREE.DataTexture(this.mA, 160, 64, THREE.RedFormat); t.wrapS = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; U.uMelt.value = t; }
  melt(X, z, r, k) { const c = .3, i0 = Math.floor((X - r) / c), i1 = Math.floor((X + r) / c), j0 = Math.max(0, Math.floor((z + 9.6 - r) / c)), j1 = Math.min(63, Math.floor((z + 9.6 + r) / c)); for (let i = i0; i <= i1; i++) { const u = ((i % 160) + 160) % 160; if (this.mC_[u] !== i) { this.mC_[u] = i; for (let j = 0; j < 64; j++) this.mF[j * 160 + u] = 0; } for (let j = j0; j <= j1; j++) { const d = Math.hypot((i + .5) * c - X, (j + .5) * c - 9.6 - z) / r; if (d < 1) { const q = j * 160 + u; this.mF[q] = Math.min(1.25, this.mF[q] + k * (1 - d * d)); } } } this.mOn = 2; }
  thaw(dt) { if (!(this.mOn > 0) || (this.mTm = (this.mTm || 0) + dt) < .066) return; const d = this.mTm; this.mTm = 0; let any = 0; const F = this.mF, A = this.mA, x0 = Math.floor((U.uS.value + (this.fx || 0) - 24) / .3); for (let u = 0; u < 160; u++) { const c = this.mC_[u], live = c >= x0 && c < x0 + 160; for (let j = 0; j < 64; j++) { const q = j * 160 + u; let v = F[q]; if (!v && !A[q]) continue; v = live ? Math.max(0, v - d * .075) : 0; F[q] = v; if (v > 0) any = 1; A[q] = Math.min(255, v * 255); } } if (!any) this.mOn--; this.mT.needsUpdate = true; }
  // сетка на полу кабины: две полосы по 7 на 2 клетки
  cabin() { const g = new THREE.BufferGeometry(), P = [], C = [], I = []; for (const s of [0, 1]) { const z = s ? 1.2 : -2.44, n = P.length / 3; for (let i = 0; i <= 14; i++) for (const j of [0, 1]) { P.push(-5.72 + i * .31, 1.142, z + j * 1.24); C.push(i / 2, s * 2 + j * 2); } for (let i = 0; i < 14; i++) { const k = n + i * 2; I.push(k, k + 1, k + 2, k + 2, k + 1, k + 3); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ce', new THREE.Float32BufferAttribute(C, 2)); g.setIndex(I);
    this.gd = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U, uG: { value: new Float32Array(28) }, uO: { value: 0 }, uY: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: BEND + `attribute vec2 ce; uniform float uY; varying vec2 vC; void main(){ vC=ce; vec3 p=position; p.y+=uY; gl_Position=projectionMatrix*viewMatrix*vec4(bendT(p),1.); }`,
      fragmentShader: `uniform float uG[28],uO,uTime; varying vec2 vC; void main(){ vec2 c=min(floor(vC),vec2(6.,3.)), f=vC-c; int id=int(c.x+c.y*7.+.5); float s=0.; for(int i=0;i<28;i++) if(i==id) s=uG[i]; vec2 q=min(f,1.-f); float e=min(q.x,q.y), ln=smoothstep(.055,.02,e), co=smoothstep(.30,.24,max(.5-abs(f.x-.5),.5-abs(f.y-.5))+0.)*0.; vec3 k=s<.5?vec3(1.,.78,.36):s<1.5?vec3(.55,.42,.34):s<2.5?vec3(.35,1.,.5):vec3(1.,.24,.16); float fill=s<.5?.06:s<1.5?.16:.34+.1*sin(uTime*7.); if(s>.5&&s<1.5) fill+=.1*step(.5,fract((f.x+f.y)*3.)); float a=(max(ln*.62,fill*step(.05,e)))*uO; gl_FragColor=vec4(k*a*1.25,a*.55); }`, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); this.gd.frustumCulled = false; this.gd.renderOrder = 6; this.gd.visible = false; this.scene.add(this.gd); }
  slash(x, z, a, R, arc, col, dir = 1, dur = .24, k = 0, y = 1.25) { const s = this.sl.find(q => q.t >= q.d) || this.sl[0]; s.t = 0; s.d = dur; const m = s.m; m.visible = true; m.position.set(x, y, z); m.rotation.y = -a; m.scale.set(R, 1, R); const u = m.material.uniforms; u.uArc.value = arc; u.uSC.value.set(...col); u.uDir.value = dir; u.uK.value = k; const st = this.sty || styOf(col); u.uSt.value = st; u.uR.value = R; u.uSd.value = Math.random() * 60; if (k === 1 && R > 1.6) flair(this.parts, st, x, y, z, R, dur, col, y > .9); m.material.depthTest = k !== 2; m.renderOrder = k === 3 ? 6 : 8; return s; }
  light(x, y, z, r, c, life = 0) { if (life) { this.lights.push({ x, y, z, r, c, t: 0, life }); return; } if (this.ln < NL) { U.uL.value[this.ln].set(x, y, z, r); U.uLC.value[this.ln].set(...c); this.ln++; } }
  begin() { for (const k in this.all) this.all[k].begin(); this.ln = 0; }
  frame(dt) {
    U.uTime.value += dt; for (let i = this.lights.length; i--;) { const l = this.lights[i]; l.t += dt; if (l.t > l.life) { this.lights.splice(i, 1); continue; } const k = 1 - l.t / l.life; this.light(l.x, l.y, l.z, l.r, [l.c[0] * k, l.c[1] * k, l.c[2] * k]); } U.uNL.value = this.ln;
    for (const k in this.all) this.all[k].end(); this.decals.flush(); this.tdec.flush(); this.thaw(dt); this.fire.end(dt, this.parts.wind); this.parts.update(dt); for (const s of this.sl) if (s.t < s.d) { s.t += dt; s.m.material.uniforms.uAge.value = Math.min(1, s.t / s.d); if (s.t >= s.d) s.m.visible = false; }
    this.gr.position.x = Math.round(this.fx || 0); this.sn.material.uniforms.uO.value.set(this.fx || 0, 0, this.cam === this.top ? 1 : 0); this.draw();
  }
  size() {
    this.low = this.scale <= .65; U.uMS.value = this.scale > .75 ? 1 : 0; for (const c of [this.top, this.cine]) this.low ? c.layers.disable(1) : c.layers.enable(1);   // на слабых видеокартах вместо точных теней — мягкие пятна
    const w = innerWidth, h = innerHeight, p = Math.min(devicePixelRatio || 1, 1.5) * this.scale; this.r.setPixelRatio(1); const W = Math.max(2, w * p | 0), H = Math.max(2, h * p | 0); this.r.setSize(W, H, false); const vh = 19.5, a = w / h, hh = a < 1.55 ? vh * 1.55 / a : vh; this.vh = Math.min(hh, 27); this.top.aspect = a; this.top.userData.h = this.vh / 2 / Math.tan(Math.PI / 12); this.top.near = Math.max(1, this.top.userData.h - 20); this.top.far = this.top.userData.h + 46; this.top.updateProjectionMatrix(); this.cine.aspect = a; this.cine.updateProjectionMatrix();
    this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: this.scale > .75 ? 4 : 0, stencilBuffer: true, resolveDepthBuffer: false, resolveStencilBuffer: false }); this.bl?.forEach(b => b.dispose()); this.bl = [2, 4, 8, 16, 32].map(k => new THREE.WebGLRenderTarget(Math.max(1, W / k | 0), Math.max(1, H / k | 0), { type: THREE.HalfFloatType, depthBuffer: false }));
  }
  post() {
    const V = `varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`; this.fs = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.fs.frustumCulled = false; this.pc = new THREE.Camera(); this.ps = new THREE.Scene(); this.ps.add(this.fs); const M = (f, u) => new THREE.ShaderMaterial({ vertexShader: V, fragmentShader: 'varying vec2 v;' + f, uniforms: u, depthTest: false, depthWrite: false });
    this.mD = M(`uniform sampler2D t; uniform vec2 s; uniform float th; void main(){ vec3 c=(texture2D(t,v+s*vec2(-1,-1)).rgb+texture2D(t,v+s*vec2(1,-1)).rgb+texture2D(t,v+s*vec2(-1,1)).rgb+texture2D(t,v+s).rgb)*.25; c=clamp(c,vec3(0.),vec3(9.)); float l=max(c.r,max(c.g,c.b)); c*=th>0.?smoothstep(th,th+.9,l):1.; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, s: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.mU = M(`uniform sampler2D t; uniform vec2 s; void main(){ vec3 c=texture2D(t,v).rgb*4.; for(int i=0;i<4;i++){ float a=float(i)*1.5708; vec2 d=vec2(cos(a),sin(a))*s; c+=texture2D(t,v+d).rgb*2.+texture2D(t,v+vec2(d.x-d.y,d.x+d.y)).rgb; } gl_FragColor=vec4(c/16.,1.); }`, { t: { value: null }, s: { value: new THREE.Vector2() } }); this.mU.blending = THREE.AdditiveBlending; this.mU.transparent = true;
    this.mC = M(`uniform sampler2D t,b; uniform float T,hurt,cold,gray,asp; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      vec3 px(vec2 p){ vec3 c=clamp(texture2D(t,p).rgb,vec3(0.),vec3(60.)); if(!(c.r+c.g+c.b>1e-5)){ vec2 e=vec2(dFdx(v.x),dFdy(v.y))*1.6; c=(clamp(texture2D(t,p+vec2(e.x,0.)).rgb,vec3(0.),vec3(60.))+clamp(texture2D(t,p-vec2(e.x,0.)).rgb,vec3(0.),vec3(60.))+clamp(texture2D(t,p+vec2(0.,e.y)).rgb,vec3(0.),vec3(60.))+clamp(texture2D(t,p-vec2(0.,e.y)).rgb,vec3(0.),vec3(60.)))*.25; } return c; }
      void main(){ vec2 q=v-.5; float r=length(q*vec2(asp,1.)); vec2 ca=q*(.0012+hurt*.012)*r; vec3 c=vec3(px(v+ca).r,px(v).g,px(v-ca).b); c+=texture2D(b,v).rgb*.13;
      c*=1.12; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.93-gray*.9); c=mix(c,c*c*(3.-2.*c),.32); c+=mix(vec3(.004,.009,.026),vec3(.02,.008,-.012),l)*(1.-gray);
      float vg=smoothstep(1.05,.32,r); c*=mix(.38,1.,vg); c=mix(c,vec3(.55,.02,.03)*(l+.2),smoothstep(.45,.95,r)*hurt); vec2 iq=vec2(v.x*asp,v.y); float an=vn(iq*9.)*.5+vn(iq*24.)*.3+vn(iq*vec2(70.,64.))*.2; float ice=smoothstep(1.0-cold*.42,1.16,r+(an-.5)*.42); c=mix(c,vec3(.42,.62,.86)*(.55+an*.75),ice*cold*.85);
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(v*917.+T)-.5)*.03; gl_FragColor=vec4(c,1.); }`, { t: { value: null }, b: { value: null }, T: { value: 0 }, hurt: { value: 0 }, cold: { value: 0 }, gray: { value: 0 }, asp: { value: 1 } });
  }
  pass(m, rt) { this.fs.material = m; this.r.setRenderTarget(rt); this.r.render(this.ps, this.pc); }
  draw() {
    const r = this.r; r.setRenderTarget(this.rt); r.setClearColor(0x04040c, 1); r.clear(true, true, true); r.render(this.scene, this.cam); const D = this.mD.uniforms, Q = this.mU.uniforms; let s = this.rt;
    this.bl.forEach((b, i) => { D.t.value = s.texture; D.s.value.set(.5 / b.width, .5 / b.height); D.th.value = i ? 0 : .85; this.pass(this.mD, b); s = b; }); for (let i = this.bl.length - 1; i > 0; i--) { Q.t.value = this.bl[i].texture; Q.s.value.set(1 / this.bl[i].width, 1 / this.bl[i].height); this.pass(this.mU, this.bl[i - 1]); }
    const c = this.mC.uniforms; c.t.value = this.rt.texture; c.b.value = this.bl[0].texture; c.T.value = (U.uTime.value * 7) % 13; c.hurt.value = this.hurt; c.cold.value = this.cold; c.gray.value = this.gray; c.asp.value = this.cam.aspect; this.pass(this.mC, null);
  }
}
