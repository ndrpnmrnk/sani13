window.C = (() => {
  let now = performance.now(); performance.now = () => now; const a = window.app, g = a.game, G = g.g, D = G.draw.bind(G), no = () => { }; a.stop = true; G.draw = no;
  const st = document.createElement('style'); st.textContent = 'canvas,#ui,body>*{display:none!important}'; document.head.append(st);
  const au = a.au || g.au, C = { a, g, G, log: [], rec: false, t: 0, god: true, heat: 80 }; au.play = (k, v = 1) => { if (C.rec && v > .02) C.log.push([+C.t.toFixed(3), k, +v.toFixed(3)]); };
  // без MSAA, зато со сглаживанием готовой картинки
  const RT = G.rt.constructor, SM = G.mC.constructor, size0 = G.size.bind(G); let ldr = null; const re = () => { const w = G.rt.width, h = G.rt.height; G.rt.dispose(); G.rt.samples = 0; ldr?.dispose(); ldr = new RT(w, h, { depthBuffer: false }); }; G.size = () => { size0(); re(); }; re();
  G.mC.fragmentShader = G.mC.fragmentShader.replace('c+=(h(v*917.+T)-.5)*.03;', 'c+=(h(v*917.+T)-.5)*.012;'); G.mC.needsUpdate = true;
  const fx = new SM({ vertexShader: G.mC.vertexShader, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, r: { value: [1, 1] } }, fragmentShader: `varying vec2 v; uniform sampler2D t; uniform vec2 r; float L(vec3 c){return dot(c,vec3(.299,.587,.114));} void main(){ vec3 m=texture2D(t,v).rgb; float a=L(texture2D(t,v+vec2(-1.,-1.)*r).rgb),b=L(texture2D(t,v+vec2(1.,-1.)*r).rgb),c=L(texture2D(t,v+vec2(-1.,1.)*r).rgb),d=L(texture2D(t,v+vec2(1.,1.)*r).rgb),e=L(m),mn=min(e,min(min(a,b),min(c,d))),mx=max(e,max(max(a,b),max(c,d))); vec2 q=vec2(-((a+b)-(c+d)),((a+c)-(b+d))); float k=max((a+b+c+d)*.03125,.0078),z=1./(min(abs(q.x),abs(q.y))+k); q=clamp(q*z,vec2(-8.),vec2(8.))*r; vec3 A=.5*(texture2D(t,v+q*(1./3.-.5)).rgb+texture2D(t,v+q*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(t,v-q*.5).rgb+texture2D(t,v+q*.5).rgb); float l=L(B); gl_FragColor=vec4((l<mn||l>mx)?A:B,1.); }` });
  const pass0 = G.pass.bind(G); G.pass = (m, rt) => { if (m === G.mC && rt === null) { pass0(m, ldr); fx.uniforms.t.value = ldr.texture; fx.uniforms.r.value = [1 / ldr.width, 1 / ldr.height]; pass0(fx, null); } else pass0(m, rt); };
  C.sim = () => a.net?.sim;
  C.step = async (dt, draw) => {
    now += dt * 1000; const n = a.net; if (n?.sim) { clearInterval(n.iv); const s = n.sim; if (C.god) for (const p of s.act?.() || []) { p.hp = p.maxhp; p.inv = 9; } if (C.heat && s.train) s.train.heat = Math.max(s.train.heat, C.heat); C.each?.(s, dt); s.tick(dt); g.bin(s.snap()); }
    await null; C.pre?.(dt); if (draw) G.draw = D; g.update(dt); G.draw = no; try { a.ui.frame(); } catch { }
  };
  C.run = async (sec, f, dt = .05) => { for (let i = 0; i < sec / dt; i++) { if (f && f(C.sim()) === false) return i * dt; await C.step(dt); if (i % 10 === 9) await new Promise(r => setTimeout(r, 0)); } await new Promise(r => setTimeout(r, 20)); return sec; };
  C.shot = q => { const c = document.querySelector('canvas'); return c.toDataURL('image/jpeg', q || .93); };
  // помощники для сцен
  C.me = () => C.sim().act()[0];
  C.put = (x, z, l = 0, A) => { const p = C.me(); p.x = x; p.z = z; p.lv = l; g.L.x = x; g.L.z = z; g.L.lv = l; g.L.vx = g.L.vz = 0; if (A !== undefined) { p.a = g.L.a = A; } };
  C.aim = (x, z, h = 1) => { C.am = [x, z, h]; };
  C.begin = async (hero = 'klaus', o = {}) => { const m = a.meta.d; m.tut = 1; m.xp = 99000; m.tk = 0; a.begin(); await C.run(.6); const s = C.sim(), p = s.act()[0]; p.own = [...new Set([...(p.own || []), hero])]; p.hero = hero; s.roster(); if (o.lobby) return; s.msg('me', { t: 'start' }); await C.run(5); s.cut = 0; s.leg = o.leg ?? 6; s.director = () => { }; s.inc = null; s.en = []; s.obj = null; g.cut = 0; if (o.cars) { while (s.train.cars.length < o.cars.length) s.train.cars.push('coach'); o.cars.forEach((k, i) => { if (k) s.train.cars[i] = k; }); s.syncPan(); } s.phase = 'ride'; s.train.v = 9; await C.run(1); };
  C.hero = async h => { const s = C.sim(), p = C.me(); p.own = [...new Set([...(p.own || []), h])]; p.hero = h; p.ult = 100; p.aT = 0; s.roster(); await C.run(.4); };
  C.foe = (t, x, z, l, o = {}) => { const e = C.sim().spawn(t, x, z, l); if (!e) return; e.hp = e.mhp = o.hp ?? 40; Object.assign(e, o); return e; };
  C.boss = async (k, L = 40) => { const s = C.sim(); s.en = []; s.boss = null; s.pr = []; s.dev({ k: 'to', o: 'boss', b: k, L }); for (let i = 0; i < 400 && !(s.boss && !(s.cut > 0)); i++) await C.run(.1); return [s.phase, s.boss && s.boss.hp]; };
  C.site = async k => { const s = C.sim(); s.en = []; s.obj = null; s.dev({ k: 'site', o: k }); for (let i = 0; i < 60 && s.phase !== 'stop'; i++) await C.run(.1); await C.run(1.2); };
  C.evt = async k => { const s = C.sim(); s.en = []; s.obj = null; s.inc = null; s.phase = 'ride'; s.train.S = Math.max(60, s.train.S); s.train.v = 9; s.begin(k); await C.run(.6); };
  const base = () => { if (C.am) { const q = g.project(C.am[0], C.am[2], C.am[1]); g.mouse.x = q[0]; g.mouse.y = q[1]; } }; C.pre = base; C.base = base;
  return C;
})();
C.reg = async (k, S) => { const s = C.sim(), r = C.a.route(s.seed), b = r.bio.find(x => x.k === k), N = r.nodes; let best = 0, at = 0, ni = 0; N.forEach((n, i) => { const a = i ? N[i - 1].s : 60; if (a > b.s0 - 200 && n.s < Math.min(b.s1 + 200, 1e8) && n.s - a > best && a + (n.s - a) * .4 > b.s0 + 40 && n.t !== 'boss') { best = n.s - a; at = a; ni = i; } }); s.ni = ni; s.phase = 'ride'; s.obj = null; s.en = []; s.pr = []; s.train.S = S ?? at + 70; s.train.v = 9; C.g.deb.length = 0; if (C.g.bt9) C.g.bt9.length = 0; await C.run(.5); return [k, s.train.S | 0, N[ni].t, N[ni].s]; };
C.clean = () => { C.g.deb.length = 0; if (C.g.bt9) C.g.bt9.length = 0; C.sim().en = []; C.sim().pr = []; };
C.g.pillar30 = () => { };
