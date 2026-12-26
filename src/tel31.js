// Метки ударов: чёткие знаки на земле. По рисунку видно, что будет: круг заливается к мигу удара, по полосе бегут стрелки туда, куда рванут, веер раскрывается лучами,
// на месте падения стрелки сходятся к середине. Один вид на всех врагов
import { InstancedBufferGeometry, InstancedBufferAttribute, PlaneGeometry, ShaderMaterial, Mesh, CustomBlending, OneFactor, OneMinusSrcAlphaFactor, ZeroFactor, DynamicDrawUsage, DoubleSide } from 'three'; import { U, BEND } from './gfx.js';
export const RING = 0, LINE = 1, FAN = 2, DROP = 3, WAVE = 4;
export class Tel {
  constructor(scene, n = 72) {
    this.n = n; this.k = 0; const p = new PlaneGeometry(2, 2, 14, 2), g = this.g = new InstancedBufferGeometry(); g.index = p.index; g.setAttribute('position', p.attributes.position); this.A = [0, 1, 2].map(i => { const a = new InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(DynamicDrawUsage); g.setAttribute('i' + 'ABC'[i], a); return a; }); g.instanceCount = 0;
    const m = new ShaderMaterial({ uniforms: { ...U }, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
      vertexShader: BEND + `attribute vec4 iA,iB,iC; varying vec2 q; varying vec4 vB,vC; varying vec2 hs; void main(){ hs=vec2(iB.x,iB.y); if(iB.z>3.5) hs.y=hs.x; q=position.xy*(hs+.12); float c=cos(iA.w),s=sin(iA.w); vec3 w=vec3(iA.x+q.x*c-q.y*s,iA.y,iA.z+q.x*s+q.y*c); vB=iB; vC=iC; gl_Position=projectionMatrix*viewMatrix*vec4(bendW(w,onT(iA.xyz)),1.); }`,
      fragmentShader: `varying vec2 q,hs; varying vec4 vB,vC; uniform float uTime;
        float sm(float a,float b,float x){ return smoothstep(a,b,x); } float ln(float d,float w){ return sm(w,w*.35,abs(d)); }
        void main(){ float K=floor(vB.z+.01), k=vB.w, r=length(q), a=0., hot=0.; float fl=sm(.78,1.,k)*(.5+.5*sin(k*70.));
          if(K<.5){ float R=hs.x; if(r>R) discard; float e=ln(r-R+.09,.1), f=k*R; a=e*.95; float str=sm(.42,.58,abs(fract((q.x+q.y)*.55)-.5)*2.); float in1=sm(f+.02,f-.05,r); a=max(a,in1*(.24+.16*str)*(.55+.45*r/R)); a=max(a,ln(r-f,.075)*.8); hot=e*.5+ln(r-f,.05)*.6; }
          else if(K<1.5){ vec2 d=hs-abs(q); if(min(d.x,d.y)<-.02) discard; float x=q.x+hs.x, L=hs.x*2., f=min(1.,k*1.5)*L; float side=ln(d.y-.07,.085), end=ln(d.x-.07,.085)*step(0.,q.x); float w=max(.7,hs.y*1.1), c=fract((x-abs(q.y)*.85)/w-uTime*2.4); float ch=sm(0.,.06,c)*sm(.46,.38,c)*sm(-.02,.12,d.y-.12); float vis=step(x,f); a=(side*.85+end*.9)*vis; a=max(a,ch*vis*(.34+.3*k)*sm(0.,1.4,x)); a=max(a,vis*.12); hot=(side+end)*.4*vis+ch*vis*.25; }
          else if(K<2.5){ float an=atan(q.y,q.x), W=vC.w, R=hs.x; if(r>R||abs(an)>W+.03) discard; float f=min(1.,k*1.8)*R, e=ln((W-abs(an))*r-.06,.075), u=(an/W*.5+.5)*7., ray=ln((fract(u+.5)-.5)*2.*W/7.*r,.05); float vis=step(r,f); a=vis*(e*.9+ray*.45+.1)+ln(r-f,.09)*.6*step(f,R*.99); hot=e*vis*.4; }
          else if(K<3.5){ float R=hs.x; if(r>R) discard; float e=ln(r-R+.08,.09); a=e*.9; float A=atan(q.y,q.x), s=1.5707963, t=mod(A+uTime*.5+s*.5,s)-s*.5; vec2 p=vec2(r*cos(t),r*sin(t)); float x0=R*(.98-.62*k), w=R*.2; float ar=sm(.03,-.01,abs(p.y)-(p.x-x0+w)*.75)*sm(x0+w*1.05,x0+w,p.x)*step(x0-w,p.x); a=max(a,ar*.85); a=max(a,(.12+.3*k*k)*sm(R,R*.2,r)); hot=e*.4+ar*.5; }
          else { float R=hs.x; if(r>R+.1) discard; float g=vB.y, an=abs(atan(q.y,q.x)), in1=sm(g+.02,g-.02,an), e=ln(r-R+.14,.2), b=sm(R-1.5,R-.1,r)*step(r,R), tk=sm(.3,.6,abs(fract(atan(q.y,q.x)*R*.55)-.5)*2.); a=(e+b*(.2+.3*tk))*(1.-in1); hot=e*(1.-in1); float gg=in1*(b*.55+ln(r-R+.14,.07)*.5); vec4 G=vec4(vec3(.35,2.3,.7)*gg,gg*.5)*k; vec3 c=vC.rgb*a+vec3(1.4,1.2,.7)*hot*.5; gl_FragColor=vec4(c*k*.8,a*k*.4)+G; if(a+gg<.01) discard; return; }
          float A=(K>1.5&&K<2.5)?1.:vC.w; a*=A*sm(0.,.08,k); if(a<.004) discard; vec3 c=vC.rgb*(1.+fl*1.3)+vec3(1.4,1.1,.8)*hot*(.35+fl); gl_FragColor=vec4(c*a*.62,a*.42); }` });
    this.m = new Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 6; scene.add(this.m);
  }
  // x, y, z, вид, размеры, поворот, доля до удара, цвет, 4-е число: яркость (у веера половина угла)
  add(x, y, z, kind, sx, sz, rot, k, c, w = 1) { const i = this.k; if (i >= this.n) return; this.k++; const [a, b, d] = this.A; a.array[i * 4] = x; a.array[i * 4 + 1] = y; a.array[i * 4 + 2] = z; a.array[i * 4 + 3] = rot; b.array[i * 4] = sx; b.array[i * 4 + 1] = sz; b.array[i * 4 + 2] = kind; b.array[i * 4 + 3] = k; d.array[i * 4] = c[0]; d.array[i * 4 + 1] = c[1]; d.array[i * 4 + 2] = c[2]; d.array[i * 4 + 3] = w; }
  flush() { this.g.instanceCount = this.k; if (this.k) for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, this.k * 4); a.needsUpdate = true; } this.k = 0; }
}
export const DGR = [2.7, .42, .14];
