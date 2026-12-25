// Ульта Песца на экране: за доской ползёт трещина. Чем ближе она к тому, чтобы замкнуться, тем понятнее, что соединять:
// лёд внутри будущего кольца светлеет и трескается, под врагами проступает иней, а от героя и от старой трещины навстречу друг другу растут две новые
import { BufferAttribute, BufferGeometry, CustomBlending, DoubleSide, Mesh, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, ShapeUtils, Vector2, ZeroFactor } from 'three'; import { U, BEND } from './gfx.js'; import { PES, area24 } from '../shared/pes24.js';
const S = Math.sin, C = Math.cos, PI = Math.PI, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, rnd = n => { const s = S(n * 127.1) * 43758.5453; return s - Math.floor(s); }, MAX = 72, NEAR = 6.4;
// k — насколько близко к замыканию, a — видимость, f — провал: лёд рушится кусками и открывает темноту
function sheet(g) {
  const G = new BufferGeometry(); G.setAttribute('position', new BufferAttribute(new Float32Array(MAX * 3), 3)); G.setIndex(new BufferAttribute(new Uint16Array(MAX * 3), 1)); G.setDrawRange(0, 0);
  const m = new ShaderMaterial({ uniforms: { ...U, uK: { value: 0 }, uA: { value: 0 }, uF: { value: 0 }, uCt: { value: new Vector2() }, uRd: { value: 2 } }, transparent: true, depthWrite: false, side: DoubleSide, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor,
    vertexShader: BEND + 'varying vec2 vP; void main(){ vP=position.xz; gl_Position=projectionMatrix*viewMatrix*vec4(bendW(position,onT(position)),1.); }',
    fragmentShader: `uniform float uK,uA,uF,uRd,uTime; uniform vec2 uCt; varying vec2 vP; vec2 h2(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
      vec3 vor(vec2 p){ vec2 n=floor(p),f=fract(p),mr=vec2(0.),mg=vec2(0.); float md=8.; for(int j=-1;j<2;j++) for(int i=-1;i<2;i++){ vec2 g=vec2(float(i),float(j)),o=h2(n+g)*.86+.07,r=g+o-f; float d=dot(r,r); if(d<md){ md=d; mr=r; mg=g; } } float e=8.; for(int j=-2;j<3;j++) for(int i=-2;i<3;i++){ vec2 g=mg+vec2(float(i),float(j)),o=h2(n+g)*.86+.07,r=g+o-f; if(dot(mr-r,mr-r)>1e-5) e=min(e,dot(.5*(mr+r),normalize(r-mr))); } return vec3(e,h2(n+mg)); }
      void main(){ vec3 v=vor(vP*.95),w=vor(vP*2.3+7.); float r=length(vP-uCt)/uRd; float grow=smoothstep(r-.25,r+.05,1.3-uK*1.25+.0); float vis=1.-smoothstep(-.15,.2,(1.-uK)*1.15-r*.95-v.y*.2);
        float c1=smoothstep(.05,.012,v.x)*(.25+.75*vis), c2=smoothstep(.055,.02,w.x)*vis*smoothstep(.35,1.,uK)*.6; float body=.16+.22*uK+.1*v.y;
        vec3 ice=mix(vec3(.16,.42,.72),vec3(.5,.86,1.1),v.z*.6+.2)*body; vec3 col=ice+vec3(1.1,1.9,2.4)*(c1+c2)*(.3+.5*uK); float a=(body*1.5+c1*.6+c2*.4)*uA;
        if(uF>0.){ float go=smoothstep(v.y*.45,v.y*.45+.16,uF)*(1.-smoothstep(.72,1.,uF)); vec3 deep=mix(vec3(.01,.025,.06),vec3(.05,.2,.4),smoothstep(.12,.0,v.x)*.8); col=mix(col*(1.-uF),deep,go); a=mix(uA*(1.-uF),.93,go); }
        a=clamp(a,0.,.95); gl_FragColor=vec4(col*min(1.,a*1.2),a); }` });
  const q = new Mesh(G, m); q.frustumCulled = false; q.renderOrder = 7; q.visible = false; g.scene.add(q); q.t0 = 0; return q;
}
function shape(q, P, y) {   // контур в плоский лист
  const s = Math.max(1, Math.ceil(P.length / (MAX - 2))), L = P.filter((_, i) => i % s === 0), F = ShapeUtils.triangulateShape(L.map(p => new Vector2(p[0], p[1])), []), a = q.geometry.attributes.position, ix = q.geometry.index; let x = 0, z = 0; L.forEach((p, i) => { a.setXYZ(i, p[0], y, p[1]); x += p[0] / L.length; z += p[1] / L.length; }); let k = 0; for (const f of F) for (const i of f) if (k < ix.count) ix.setX(k++, i); a.needsUpdate = ix.needsUpdate = true; q.geometry.setDrawRange(0, k); q.material.uniforms.uCt.value.set(x, z); q.material.uniforms.uRd.value = Math.max(.6, ...L.map(p => hyp(p[0] - x, p[1] - z))); return [x, z];
}
const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if (b > z !== e > z && x < (d - a) * (z - b) / (e - b) + a) c = !c; } return c; };
export const LP25 = {
  // ломаная светящаяся трещина от a до b. w — толщина, k — яркость, sd — рисунок излома
  crack25(ax, az, bx, bz, y, w, k, sd, dark = 1) { const P = this.g.parts, L = hyp(bx - ax, bz - az), n = Math.max(1, Math.round(L / .3)), nx = -(bz - az) / (L || 1), nz = (bx - ax) / (L || 1); let px = ax, pz = az; for (let i = 1; i <= n; i++) { const u = i / n, o = i < n ? (rnd(sd + i * 7.3) - .5) * .26 : 0, x = ax + (bx - ax) * u + nx * o, z = az + (bz - az) * u + nz * o, l = hyp(x - px, z - pz), r = Math.atan2(z - pz, x - px); if (dark) P.now({ x: (x + px) / 2, y, z: (z + pz) / 2, s: l * .62 + .05, asp: w * 1.5 / (l * .62 + .05), cell: 10, col: [.02, .07, .16], a: .8, add: 0, flat: 1, rot: r, tr: 1 }); P.now({ x: (x + px) / 2, y: y + .012, z: (z + pz) / 2, s: l * .6 + .03, asp: w * .5 / (l * .6 + .03), cell: 10, col: [1.3 * k, 2.6 * k, 3.6 * k], a: .95, add: 1, flat: 1, rot: r, tr: 1 }); px = x; pz = z; } },
  loopD25(p, v, x, z, y, l, dt, me) {
    if (!(p.lp > 0)) { v.tr24 = null; if (v.sh25 && !(v.sh25.fall > 0)) v.sh25.visible = false; return; }
    const g = this.g, P = g.parts, T = v.tr24 ||= [], q = T[T.length - 1], t = U.uTime.value; if (q && q[2] !== l) T.length = 0; if (!T.length || hyp(q[0] - x, q[1] - z) > PES.step * .8) { if (q && hyp(q[0] - x, q[1] - z) > 4.5) T.length = 0; T.push([x, z, l, v.sd25 = (v.sd25 || 0) + 1]); if (T.length > 110) T.shift(); }
    const n = T.length, end = p.lp < 1.2 ? .55 + .45 * S(t * 22) : 1, Y = y + .06;
    // сама трещина: по ней от начала к герою бежит свет, от неё отходят короткие веточки
    for (let i = 1; i < n; i++) { const a = T[i - 1], b = T[i], w = Math.min(1, i / 4) * end, run = Math.exp(-(((i / n - t * .9 % 1.3 + .15) * 7) ** 2)); this.crack25(a[0], a[1], b[0], b[1], Y, .1 + .05 * run, (.55 + 1.1 * run) * w, b[3] * 3.1); if (b[3] % 4 === 0) { const r = Math.atan2(b[1] - a[1], b[0] - a[0]) + (b[3] % 8 ? 1 : -1) * (.7 + rnd(b[3]) * .5), L = .3 + rnd(b[3] + 5) * .4; this.crack25(b[0], b[1], b[0] + C(r) * L, b[1] + S(r) * L, Y, .055, .5 * w, b[3] * 5.7); } }
    // куда ближе всего замкнуть: те же правила, что на сервере
    // Пока далеко, показываем не самую близкую точку, а ту, где кольцо выйдет побольше: крохотный обрывок только путал бы
    let bi = -1, bd = 1e9, bs = 1e9; const H = T.concat([[x, z, l]]); if (n > 6) for (let i = 0; i < n - 6; i++) { const d = hyp(T[i][0] - x, T[i][1] - z), A = area24(H.slice(i)); if (A <= PES.min) continue; const w = d < PES.join + .7 ? d - 9 : d - .8 * Math.sqrt(A); if (w < bs) { bs = w; bd = d; bi = i; } }
    const k0 = bi < 0 ? 0 : sm(1 - (bd - PES.join) / NEAR), k = v.k25 = (v.k25 || 0) + (k0 - (v.k25 || 0)) * Math.min(1, dt * 9), Q = bi < 0 ? T[0] : T[bi], sheet_ = v.sh25 ||= sheet(g), M = sheet_.material.uniforms; if (sheet_.fall > 0) { } else if (bi >= 0 && k > .02) {
      const L = H.slice(bi); shape(sheet_, L, Y - .02); sheet_.visible = true; M.uK.value = k; M.uA.value = (.35 + .65 * k) * end * (me ? 1 : .7); M.uF.value = 0;
      // под врагами внутри кольца расползается иней: видно, кто провалится
      for (const e of this.v.values()) if (e.lv === l && hyp(e.x - x, e.z - z) < 12 && inside(L, e.x, e.z)) { const s = .5 + .5 * k; P.now({ x: e.x, y: Y + .02, z: e.z, s: s + .05 * S(t * 9 + e.x), cell: 13, col: [.9, 1.7, 2.3], a: .75 * k, add: 0, flat: 1, rot: e.x * 3, tr: 1 }); P.now({ x: e.x, y: Y + .03, z: e.z, s: s * 1.15, cell: 11, col: [1.2 * k, 2.4 * k, 3.2 * k], a: .9, add: 1, flat: 1, tr: 1 }); }
      // навстречу друг другу: от старой трещины к герою и от героя к ней. Сошлись — кольцо замкнулось
      const dx = Q[0] - x, dz = Q[1] - z, f = .5 * k, sd = Math.floor(t * 9); this.crack25(Q[0], Q[1], Q[0] - dx * f, Q[1] - dz * f, Y + .02, .1, 1.5 * k, 91 + (sd % 3)); this.crack25(x, z, x + dx * f, z + dz * f, Y + .02, .1, 1.5 * k, 57 + (sd % 3)); if (Math.random() < dt * 30 * k) this.spark(Q[0] - dx * f, y + .1, Q[1] - dz * f, 1, [1.2, 2.4, 3.2], l);
    } else sheet_.visible = false;
    // метка на той точке, к которой ехать: ледяной столбик и сходящиеся кольца
    if (n > 5) { const pw = bi < 0 ? .45 : .6 + .6 * k; for (let i = 0; i < 2; i++) { const u = (t * (1.1 + k) + i * .5) % 1; P.now({ x: Q[0], y: Y + .03, z: Q[1], s: .95 - .7 * u, cell: 11, col: [1.3 * pw, 2.6 * pw, 3.5 * pw], a: S(u * PI), add: 1, flat: 1, tr: 1 }); } P.now({ x: Q[0], y: y + .8, z: Q[1], s: .75 + .25 * k, asp: .2, cell: 14, rot: PI / 2, col: [.9 * pw, 2 * pw, 2.9 * pw], a: .8, add: 1, tr: 1 }); g.light(Q[0], y + 1, Q[1], 3.2, [.4 * pw, 1.1 * pw, 1.9 * pw]); }
    g.light(x, y + 1.2, z, 5, [.5, 1.5, 2.8]);
  },
  // кольцо замкнулось: лёд внутри проваливается кусками
  fall25(n, P, l) { const v = this.P(n), q = v.sh25 ||= sheet(this.g); shape(q, P, this.Y(l) + .05); q.visible = true; q.fall = 1.25; q.material.uniforms.uK.value = 1; q.material.uniforms.uA.value = 1; v.k25 = 0; },
  frame25(dt) { for (const k in this.pv) { const v = this.pv[k], q = v.sh25; if (!q) continue; if (q.fall > 0) { q.fall -= dt; q.material.uniforms.uF.value = cl(1 - q.fall / 1.25, .001, 1); if (q.fall <= 0) { q.visible = false; q.material.uniforms.uF.value = 0; } } else if (v.seen25 !== this.g25) q.visible = false; } this.g25 = (this.g25 || 0) + 1; },
};
