// Настоящий поезд в окошке мастерской: те же модели, та же раскраска, те же улучшения. Подмешивается в Game.
import * as THREE from 'three';
import { U } from './gfx.js'; import { carC, carX, rear } from '../shared/train.js'; import { MODS } from '../shared/data.js'; import { route } from '../shared/route.js'; import { mk } from './rig.js';
const M12 = new THREE.Matrix4(), cl = (x, a, b) => Math.max(a, Math.min(b, x)), none = () => { }, OFF = { add: none, now: none, jet: none, ball: none, flame: none };
const EL = .46, YAW = 0;   // взгляд сбоку и чуть сверху
let cam, rt, mat, sv;
const init = g => {
  cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400); sv = { C: null, T: null };
  mat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, T: U.uTime, vw: { value: new THREE.Vector4() }, gy: { value: 0 }, xr: { value: new THREE.Vector2() } }, vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: /* glsl */`uniform sampler2D t; uniform float T,gy; uniform vec4 vw; uniform vec2 xr; varying vec2 v;
    float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); } float n(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(h(vec2(i,1.)),h(vec2(i+1.,1.)),f); }
    void main(){ vec2 w=vw.xy+(v-.5)*vw.zw; float y=w.y-gy; vec3 sky=mix(vec3(.045,.075,.15),vec3(.012,.018,.05),smoothstep(0.,16.,y)); float hill=2.2+n(w.x*.09)*3.4+n(w.x*.27+7.)*1.1; sky=mix(sky,vec3(.022,.036,.085),smoothstep(.12,-.12,y-hill));
      float d=y+.12*sin(w.x*.7)+.1*n(w.x*1.9); vec3 sn=mix(vec3(.2,.27,.44),vec3(.075,.1,.2),smoothstep(0.,-5.,d)); vec3 bg=mix(sky,sn,smoothstep(.06,-.06,d)); float in_=smoothstep(xr.x-1.,xr.x+.6,w.x)*smoothstep(xr.y+1.,xr.y-.6,w.x); bg*=1.-.62*in_*smoothstep(-3.7,-2.7,y)*smoothstep(.1,-.4,y); for(int k=0;k<2;k++){ float ry=k==0?-2.62:-1.1; bg=mix(bg,vec3(.2,.21,.27),smoothstep(.07,.04,abs(y-ry))); }
      for(int k=0;k<3;k++){ float s=1.3+float(k)*.8; vec2 p=vec2(w.x+T*(.5+float(k)*.3),y+T*(1.1+float(k)*.5))/s, c=floor(p); float r=h(c+float(k)*17.); vec2 o=vec2(r,h(c+3.))*.7+.15; bg+=vec3(.3,.36,.5)*step(.45,r)*smoothstep(.075,.02,length(fract(p)-o)*s); }
      vec4 q=texture2D(t,v); vec3 c=clamp(q.rgb/max(q.a,.001),0.,40.); c*=1.12; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,.96); c=mix(c,c*c*(3.-2.*c),.25); c=mix(bg,c,q.a);
      c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); gl_FragColor=vec4(c,1.); }` });
};
export const B12 = {
  // куда смотреть: весь поезд или место детали
  at12(k) { const s = this.last, n = s.cars.length, M_ = MODS[k]; if (!M_) return null; if (M_.car) { const i = s.cars.indexOf(M_.car); return [carC(i > 0 ? i : 1), 12.5]; } const c1 = s.cars.findIndex((q, j) => j > 0 && q !== 'tree'), X = carC(c1 > 0 ? c1 : 1); return { ram: [4, 15], bur: [4.6, 15], horn: [1, 14], turbo: [0, 15], bunker: [carC(1), 13], mina: [carC(n - 1) - 1, 13] }[k] || [X, 13]; },
  // рисует поезд на холсте окошка; sel — деталь под курсором, v — плавный взгляд {x,w}
  snap12(cv, sel, v, dt) {
    const g = this.g, r = g.r, s = this.last; if (!s || !g.rt) return; if (!cam) init(g); const n = s.cars.length, x0 = rear(n) - .6, x1 = 9, asp = cv.width / cv.height;
    const full = Math.max((x1 - x0) * Math.cos(YAW) + 1.5, 10.2 * asp), to = sel && this.at12(sel), tw = to ? Math.max(to[1] * 1.5, 9 * asp) : full, W_ = Math.min(tw, full), tx = to ? cl(to[0], x0 + W_ / 2 - 1.5, Math.max(x0 + W_ / 2 - 1.5, x1 - W_ / 2 + 1.5)) : (x0 + x1) / 2; if (v.w === undefined) { v.x = tx; v.w = full; } const e = 1 - Math.exp(-dt * 6); v.x += (tx - v.x) * e; v.w += (W_ - v.w) * e; if (v.k !== sel) { v.k = sel; v.t = 0; } v.t += dt;
    // прячем мир, выпрямляем путь, ставим свой свет
    const hid = []; for (const o of g.scene.children) if (!o.isInstancedMesh && o.visible) { o.visible = false; hid.push(o); } const C = U.uC.value.map(q => q.toArray()), T = U.uT.value.map(q => q.toArray()), L = U.uL.value.slice(0, 3).map(q => q.toArray()), LC = U.uLC.value.slice(0, 3).map(q => q.toArray()), un = ['uTN', 'uNL', 'uAmb', 'uFireI', 'uPlay', 'uMS'].map(k => [k, U[k].value]), tint = U.uTint.value.toArray(), uc = U.uCam.value.toArray();
    const me = { open: this.open, dock: this.dock, in10: this.in10, cut: this.cut, tv: this.tv, trk: this.trk, dt: this.dt, L: this.L, g12: this.g12, parts: g.parts, fire: g.fire, light: g.light, mode: this.mode };
    try {
      U.uC.value.forEach((q, i) => q.set(-116 + i * 2, 0, 0, 0)); U.uT.value.forEach((q, i) => q.set(-150 + i * 20, -150 + i * 20, 0, 0)); U.uTN.value = 16; U.uAmb.value = 3.6; U.uTint.value.set(1.12, 1, .84); U.uFireI.value = 0; U.uPlay.value = 0; U.uMS.value = 1; g.begin();
      Object.assign(this, { full14: 1, open: 0, dock: null, cut: 0, tv: 0, trk: 0, dt: 0, L: { ...this.L, x: v.x, lv: 2 }, g12: sel, in10: sel ? { k: sel, t: Math.min(v.t + .5, 1.05), d: 9, x: 0 } : null }); g.parts = g.fire = OFF; g.light = none;
      const m = sel && MODS[sel] ? { ...s.mods, [sel]: (s.mods[sel] || 0) + 1 } : s.mods, pan = sel === 'fix' ? s.pan.map(() => 3) : s.pan; this.train(0, { bx: { ...s, mods: m, pan }, players: [] });
      const Y = 2.45, dx = Math.sin(YAW), dz = Math.cos(YAW); [[v.x - 9, 9, 9, 26, 2.1, 1.25, .62], [v.x + 10, 11, 7, 26, 1.5, 1.0, .7], [v.x, 3, 14, 22, .55, .6, .8]].forEach(([a, b, c, R, x, y, z], i) => { U.uL.value[i].set(a, b, c, R + v.w * .4); U.uLC.value[i].set(x, y, z); }); U.uNL.value = 3;
      for (const k in g.all) g.all[k].end(); const d = 120, h = v.w / asp; cam.left = -v.w / 2; cam.right = v.w / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.position.set(v.x + dx * Math.cos(EL) * d, Y + Math.sin(EL) * d, dz * Math.cos(EL) * d); cam.lookAt(v.x, Y, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uCam.value.copy(cam.position);
      const w = Math.min(cv.width, r.domElement.width), H = Math.min(cv.height, r.domElement.height); if (!rt || rt.width !== w || rt.height !== H) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(w, H, { type: THREE.HalfFloatType, samples: 4 }); }
      r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(true, true, true); r.render(g.scene, cam); mat.uniforms.t.value = rt.texture; mat.uniforms.vw.value.set(v.x, 0, v.w, h); mat.uniforms.xr.value.set(x0, 8); mat.uniforms.gy.value = -Y * Math.cos(EL) + 1.1; g.fs.material = mat; r.setRenderTarget(null); r.setViewport(0, 0, w, H); r.render(g.ps, g.pc); r.setViewport(0, 0, r.domElement.width, r.domElement.height);
      cv.getContext('2d').drawImage(r.domElement, 0, r.domElement.height - H, w, H, 0, 0, cv.width, cv.height);
    } finally {
      Object.assign(this, { full14: 0, open: me.open, dock: me.dock, in10: me.in10, cut: me.cut, tv: me.tv, trk: me.trk, dt: me.dt, L: me.L, g12: me.g12 }); g.parts = me.parts; g.fire = me.fire; delete g.light; if (g.light !== me.light) g.light = me.light; for (const o of hid) o.visible = true; U.uC.value.forEach((q, i) => q.fromArray(C[i])); U.uT.value.forEach((q, i) => q.fromArray(T[i])); L.forEach((q, i) => U.uL.value[i].fromArray(q)); LC.forEach((q, i) => U.uLC.value[i].fromArray(q)); for (const [k, q] of un) U[k].value = q; U.uTint.value.fromArray(tint); U.uCam.value.fromArray(uc); r.setClearColor(0x04040c, 1); g.begin();
    }
  },
  // препятствие над поездом: вдалеке плотное, вблизи чуть просвечивает, но видно всегда. Под каждым висит одинаковая полосатая балка с красными фонарями: увидел её — слезай с крыши
  over12(x, b, L) {
    const dx = x - this.L.x, up = this.L.lv === 2, P = this.g.parts, t = U.uTime.value, [y, w] = { forest: [4.95, .8], ice: [5.35, 3.35], zavod: [5.1, 1.35], park: [5.6, .75] }[b] || [5.35, 1.6], X = x - w, near = cl((30 - dx) / 20, 0, 1), on = .4 + .6 * (Math.sin(t * (6 + near * 7)) > 0 ? 1 : 0);
    this.g.B.gab12?.add('gabar', mk(M12, X, y, 0, Math.sin(t * 1.7 + x * .01) * .02, 0, this.tv > 1 ? .05 + Math.sin(t * 5) * .015 : 0), -(.3 * cl((3 - Math.abs(X - this.L.x)) / 2, 0, 1)));
    if (dx > -2 && dx < 44) { for (const z of [-1.95, 0, 1.95]) P.now({ x: X, y: y - .42, z, s: .5, cell: 10, col: [3 * on, .3 * on, .16 * on], a: .8, add: 1, tr: 1 }); L.push([X - .5, y - .5, .6, 6, [2.6 * on, .35 * on, .2 * on]]); }
    return -(up ? .3 : .45) * cl((6.5 - Math.abs(dx)) / 3, 0, 1);
  },
  // препятствие ещё за краем экрана: значок у правой рамки и сколько до него метров
  far12() { if (this.mode !== 'play' || this.L.lv !== 2 || this.tv < 1 || this.phase === 'stop' || this.phase === 'station' || this.cut || !this.alive()) return null; let b = 1e9; for (const a of route(this.seed).arch) { const d = a - this.S - this.L.x; if (d > 0 && d < b) b = d; } return b < 60 ? b : null; },
  // мало здоровья: края экрана краснеют и бьются как сердце, чем меньше осталось, тем заметнее и чаще
  lowT(dt) {
    const m = this.mode === 'play' && this.me, f = m && !m.down && !m.dead && !this.cut && m.maxhp > 0 ? cl((.42 - m.hp / m.maxhp) / .2, 0, 1) : 0, to = f > 0 ? .4 + .6 * f : 0; this.lwK = (this.lwK || 0) + (to - (this.lwK || 0)) * Math.min(1, dt * 5); this.lwP = ((this.lwP || 0) + dt * (.9 + .5 * f)) % 1;
    const p = this.lwP, beat = Math.exp(-(((p - .12) / .07) ** 2)) + .6 * Math.exp(-(((p - .34) / .08) ** 2)); this.calm12 ??= matchMedia('(prefers-reduced-motion:reduce)').matches; this.g.lowhp = this.lwK < .01 ? 0 : this.lwK * (this.calm12 ? .9 : .74 + .3 * beat);
  },
  // подсветка детали, на которую навели: только в окошке мастерской
  gl12(k) { return this.g12 === k ? .055 + .05 * Math.sin(U.uTime.value * 5) : 0; },
};
