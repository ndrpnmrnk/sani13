// Жители: выбор команды в хабе, события спасения, тайные ветки, необычные ёлки. Подмешивается в Sim.
import { T, E, BOSS, MINI, CARS, SKILLS, nutK, lv } from './data.js'; import { TREE, TRX, setTree, carX, carAt, gapX, rear, panelsOf } from './train.js'; import { ex } from './use.js'; import { route } from './route.js';
import { NK, NPC, REG, BRK, BRL, HEV, CAR0, ELK, EKK, elkL, FEED, HOT, COOL, is26, withOpt, ZL, TP, BD, KL, OZ, YR, ozI, ozC, CK, ZR, beam30 } from './mest26.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0], mix = a => a.slice().sort(() => R() - .5), uni = L => [...new Set(L)];
const arr = (v, ok) => Array.isArray(v) ? uni(v.filter(ok)).slice(0, 20) : [], D0 = () => ({ car: 'coach', tree: 'norm', reg: 0, br: 0 });
export const N26 = {
  // ---------- что открыто у команды ----------
  meta26(p, m) {
    const q = m.np; if (!q || typeof q !== 'object') { p.np = null; } else p.np = { o: arr(q.o, k => NPC[k]), c: arr(q.c, k => CARS[k]), rs: CARS[q.rs] ? q.rs : '', g: Object.fromEntries(EKK.map(k => [k, cl(q.g?.[k] | 0, 0, 99)])), br: arr(q.br, k => BRK.includes(k) && k), dry: cl(q.dry | 0, 0, 9), ch: q.ch && typeof q.ch === 'object' ? q.ch : null };
    if (this.phase !== 'lobby' || this.tut) return; const P = this.pre, H = this.host(); if (p.np?.ch && (H === p || !H) && !P.u) for (const k of ['car', 'tree', 'reg', 'br']) if (p.np.ch[k] !== undefined) P[k] = p.np.ch[k]; this.fit26();
  },
  // что доступно всей команде: достаточно, чтобы житель, вагон или ёлка были у кого-то одного
  team26() { const L = this.act().map(p => p.np).filter(Boolean), has = k => L.some(q => q.o.includes(k)); return { o: NK.slice(1).filter(has), c: has('mash') ? uni([...CAR0, ...L.flatMap(q => q.c)]) : [], rs: uni(L.map(q => q.rs).filter(Boolean)), g: Object.fromEntries(EKK.map(k => [k, Math.max(0, ...L.map(q => q.g[k]))])), br: has('str') ? BRK.slice(1).filter(k => this.lvl >= BRL[k]) : [], lvl: this.lvl }; },
  ok26(k, v, M = this.team26()) {
    if (k === 'car') return v === 'coach' || M.o.includes('mash') && M.c.includes(v) && !M.rs.includes(v); if (k === 'tree') return v === 'norm' || M.o.includes('sad') && !!ELK[v] && elkL(v, M.g) > 0;
    if (k === 'reg') return v === 0 || M.o.includes('str') && Number.isInteger(v) && v > 0 && v < 5; if (k === 'br') return v === 0 || M.o.includes('str') && Number.isInteger(v) && v > 0 && v < BRK.length && M.br.includes(BRK[v]); return false;
  },
  // кто-то вышел, вагон ушёл в ремонт: недоступное меняется на обычное
  fit26() { const M = this.team26(), P = this.pre, d = D0(); for (const k in d) if (!this.ok26(k, P[k], M)) P[k] = d[k]; const c = this.train.cars; if (c[2] !== P.car) this.cars26(); },
  cars26() { const t = this.train; t.cars = ['loco', 'tree', this.pre.car]; t.cars.fu = []; t.pan = []; this.syncPan(); for (const p of this.act()) if (p.lv && p.x < gapX(1) + .8) { p.lv = 0; p.x = gapX(1); p.z = -4.4; p.swT = this.time + .5; this.ev({ t: 'lv', n: p.n, l: 0, x: p.x, z: p.z }); } },
  set26(p, m) {
    if (this.phase !== 'lobby' || this.tut || !(m.k in D0())) return; const v = m.k === 'car' || m.k === 'tree' ? String(m.v) : m.v | 0; if (this.pre[m.k] === v || !this.ok26(m.k, v)) return; if (m.k === 'car' && this.cs26 > this.time) return;
    const was = this.pre[m.k]; this.pre[m.k] = v; this.pre.u = 1; if (m.k === 'car') { this.cs26 = this.time + 11.2; this.cars26(); } this.ev({ t: 'set26', k: m.k, v, was, n: p.n }); this.roster();
  },
  zero26() { this.pre ||= D0(); this.tr26 = null; this.gv26 = ''; this.cs26 = 0; this.at26(); },
  at26() { const q = this.tr26; q ? setTree(q.x, q.z, q.n < 0 ? ELK[q.k].r : 0) : setTree(); },
  // отправление: выбор команды и, если повезёт, житель в беде записываются в зерно дороги
  go26() { const A = this.act().filter(p => p.np), L = A.length ? [1, 2, 3].filter(i => A.some(p => !p.np.o.includes(NK[i]))) : [], dry = Math.max(0, ...A.map(p => p.np.dry)); this.fit26(); const n = L.length && (dry > 0 || R() < .6) ? pick(L) : 0; this.pre.n = n; this.seed = withOpt(this.seed, { r: this.pre.reg, b: this.pre.br, n }); },
  begin26() { const P = this.pre, M = this.team26(); this.tr26 = { k: P.tree, l: P.tree === 'norm' ? 1 : elkL(P.tree, M.g), x: TRX, z: 0, n: -1, hg: 1, T: 2 }; this.train.stock = Math.max(4, this.train.stock - (HEV[P.car] || 0)); this.at26(); if (this.act().some(p => p.np)) this.ev({ t: 'go26', car: P.car, n: P.n || 0 }); },
  back26() { const P = this.pre; for (const p of this.players.values()) if (p.np) p.np.rs = P.car === 'coach' ? '' : P.car; P.car = 'coach'; P.n = 0; },
  max26() { const k = this.pre.tree, l = k === 'norm' ? 1 : elkL(k, this.team26().g) || 1; return ELK[k].hp[l - 1]; },
  // ---------- остановки ----------
  stop26(n, c, o) {
    if (!is26(n.o)) return false; this.zn = { k: n.o, s: n.s }; o.st = 1; o.p = 0; o.hot = 0;
    if (n.o === 'zanos') { const h = 11 + 6 * c; o.st = 0; o.need = 3; o.nests = ZL.p.map(([x, z]) => ({ x, z, hp: h, max: h })); o.x = ZL.x; o.z = ZL.z; }
    if (n.o === 'orang') { o.nests = TP.zh.map(([x, z]) => ({ x, z, hp: 0, max: 3 })); o.x = TP.x; o.z = TP.z; }
    if (n.o === 'budka') { const S = []; while (S.length < 4) { const i = R() * 3 | 0; if (S.at(-1) !== i) S.push(i); } o.sq = S; o.cells = S.map(i => i / 3); o.parts = BD.lev.map(([x, z]) => ({ x, z, s: 0 })); o.need = 4; o.x = BD.x; o.z = BD.z; }
    if (n.o === 'klad') { const P = mix(KL.p); o.need = 3; o.parts = P.slice(0, 3).map(([x, z]) => ({ x, z, s: 0 })); o.x = -.4; o.z = -3.2; for (const [x, z] of P) for (let i = 0; i < (R() < .5 ? 2 : 1); i++) { const e = this.spawn(T.mimic, x + 1.6 - i * 3.1, z + 1.1 - R(), 0); e.st = 5; } }
    if (n.o === 'ozer') { const h = 13 + 6 * c; o.need = 4; o.nests = OZ.p.map(([x, z]) => ({ x, z, hp: h, max: h })); o.cells = Array(OZ.nx * OZ.nz).fill(0); }
    if (n.o === 'yarm') { o.st = 0; o.T = 60; o.parts = YR.p.map(([x, z]) => ({ x, z: z + 1.6, s: 0 })); o.x = 0; o.z = YR.p[1][1]; }
    if (n.o === 'cirk') { o.need = 3; o.parts = CK.g.map(([x, z]) => ({ x, z, s: 0 })); o.x = CK.g[1][0]; o.z = CK.g[1][1]; o.hot = 0; }
    if (n.o === 'zerk') { let A; do A = ZR.m.map(() => R() * 4 | 0); while (beam30(A).ok || A[0] === ZR.ok[0]); o.parts = ZR.m.map(([x, z], i) => ({ x, z, s: A[i] })); o.x = ZR.e[0]; o.z = ZR.e[1]; o.bT = .3; o.gT = 6; }
    this.burst = 3; this.ev({ t: 'stop', o: n.o }); this.ev({ t: 'miss', k: n.o, st: o.st }); this.roster(); return true;
  },
  hit26(o, x, z, r, d, ids) {
    if (o.k === 'zanos' && o.st) return; o.nests.forEach((q, i) => { if (!(q.hp > 0) || ids && !ids.includes(i) || hyp(q.x - x, q.z - z) > r + 1.2) return; q.hp -= d; this.ev({ t: 'ohit', i }); if (q.hp > 0) return; q.hp = 0; o.v++; this.ev({ t: 'dig26', k: o.k, i, x: q.x, z: q.z });
      if (o.k === 'ozer') { const a = this.act().length; if (i === 1) this.giftG13(1, 0, q.x, q.z, 0); else if (i === 3) this.gift10(1, q.x, q.z, 0); else this.gain(16 * nutK(a)); if (o.v < 4) for (let j = 0; j < 2 + a; j++) this.spawn(T.elf, q.x + (R() - .5) * 5, q.z + (R() - .5) * 3, 0); }
      if (o.v >= o.need && this.obj === o) { if (o.k === 'zanos') { o.v = 0; o.need = 6; this.step8(1); } else this.gift26('ozer'); } });
  },
  use26(p, u, dt, step) {
    const o = this.obj, P = (d, f) => { p.use = true; p.prog = Math.min(1, (p.prog || 0) + dt / d); if (p.prog >= 1) { p.prog = 0; p.act = false; f(); } };
    if (u.k === 'feed26') return P(.5, () => { if (!this.pay(FEED)) return; this.tr26.hg = Math.min(1, this.tr26.hg + .5); this.ev({ t: 'eat26', f: 1, n: p.n }); });
    if (u.k === 'stok26' && step(.22)) { p.coal--; o.v++; this.ev({ t: 'fur26', n: p.n, v: o.v }); if (o.v >= o.need) { o.v = 0; o.need = 1; this.step8(2); this.burst = Math.min(this.burst, 1); } }
    if (u.k === 'zhar26' && step(.24)) { const q = o.nests[u.i]; p.coal--; q.hp = Math.min(3, q.hp + 1); this.ev({ t: 'zhar26', i: u.i, n: p.n }); }
    if (u.k === 'rych26' && !(o.hot && o.sq[o.hot - 1] === u.i)) P(.55, () => { const ok = o.sq[o.hot] === u.i; o.hot = ok ? o.hot + 1 : o.sq[0] === u.i ? 1 : 0; o.v = o.hot; this.ev({ t: 'lev26', i: u.i, ok: ok ? 1 : 0, h: o.hot, n: p.n }); if (o.hot >= 4) { o.T = 0; this.step8(2); this.ev({ t: 'tov26', d: 3.4 }); } });
    if (u.k === 'gong30') P(.7, () => { const i = u.i, q = o.parts[i], [x, z] = CK.p[i]; if (q.s || o.hot) return; q.s = 1; o.hot = i + 1; const e = this.spawn(CK.t[i], x, z, 0); e.st = 8; e.tm = 1.1; e.cd = 2; o.mb = e.id; this.burst = 5; this.ev({ t: 'gong30', i, n: p.n, x, z }); this.ev({ t: 'mini', i: e.id, k: e.t, x, z, y: 0, s: 1 }); });
    if (u.k === 'zerk30') P(.22, () => { const q = o.parts[u.i]; q.s = q.s + 1 & 3; p.act = true; this.ev({ t: 'zrk30', i: u.i, n: p.n, d: q.s }); });
    if (u.k === 'lar26') P(.9, () => { o.hot = u.i + 1; o.T = 0; o.p = 0; this.step8(1); this.burst = .8; this.ev({ t: 'deal26', i: u.i, n: p.n }); });
  },
  // ---------- ход событий ----------
  tick26(o, dt) {
    if (!is26(o.k)) return false; if (o.done || this.phase !== 'stop') return true; const c = this.act().length, U = this.up();
    if (o.k === 'zanos') { if (o.st === 2) { o.p = Math.min(1, o.p + dt / 15); o.v = o.p; this.burst = Math.min(this.burst, 3.1); if (o.p >= 1) { this.ev({ t: 'puff26' }); for (const e of this.en) if (!BOSS.has(e.t) && hyp(e.x - ZL.x, e.z - ZL.z) < 17) { e.st = 4; e.stun = 2.4; } this.out26(o, 4, ZL.out); } } }
    else if (o.k === 'orang') { if (o.st === 1) { let n = 0; o.nests.forEach(q => { let k = .028; for (const e of this.en) if (!e.lv && e.hp > 0 && e.st !== 5 && hyp(e.x - q.x, e.z - q.z) < 1.9) k = .42; q.hp = Math.max(0, q.hp - dt * k); if (q.hp > .15) n++; }); o.hot = n; o.p = cl(o.p + dt * [-.004, 0, .022, .075][n], 0, 1); o.v = o.p; if (o.p >= 1) this.out26(o, 5, TP.door); } }
    else if (o.k === 'budka') { if (o.st === 2) { o.T += dt; if (o.T > 1.1 && o.T < 3) { const X = -34 + (o.T - 1.1) / 1.9 * 66; for (const e of this.en.slice()) if (!e.lv && e.hp > 0 && Math.abs(e.z - BD.rail) < 2.6 && Math.abs(e.x - X) < 5 && !BOSS.has(e.t)) this.hurt(e, 60, null, 0, 6, 3); for (const p of U) if (!p.lv && Math.abs(p.z - BD.rail) < 1.5 && Math.abs(p.x - X) < 4) this.hitP(p, 1, p.z > BD.rail ? 1.57 : -1.57); } if (o.T > 3.4) this.out26(o, 6, BD.door); } }
    else if (o.k === 'ozer') this.ice26(o, dt, U);
    else if (o.k === 'yarm') { if (!o.st) { if (U.some(p => !p.lv)) o.got = 1; o.lv = o.got && U.length && U.every(p => p.lv > 0) ? (o.lv || 0) + dt : 0; if ((o.T -= dt) <= 0 || o.lv > 5) { o.done = true; o.st = 8; this.timer = 10; this.burst = 99; this.ev({ t: 'no26' }); } } else { const i = o.hot - 1; o.p = Math.min(1, o.p + dt / YR.T[i]); o.v = o.p; this.burst = Math.min(this.burst, YR.b[i]); if (o.p >= 1) this.gift26('yarm'); } }
    else if (o.k === 'cirk') {   // артист повержен: награда сразу. Уехать можно после любого — достаточно всем зайти в поезд
      if (o.hot) { const e = this.en.find(q => q.id === o.mb); if (!e) { const q = o.parts[o.hot - 1], [x, z] = CK.p[o.hot - 1]; q.s = 2; o.hot = 0; o.v++; this.burst = 4; if (o.v === 1) this.gain(34 * nutK(c)); else this.giftG13(1, o.v > 2 ? 4 : 1, x, z + 2.6, 0); this.reward(3); this.ev({ t: 'act30', i: o.parts.indexOf(q), v: o.v, x, z }); if (o.v >= 3) return this.gift26('cirk'), true; } }
      o.lv = !o.hot && o.v > 0 && U.length && U.every(p => p.lv > 0) ? (o.lv || 0) + dt : 0; if (o.lv > 2.5) { this.gift26('cirk'); return true; }
    }
    else if (o.k === 'zerk') {   // луч держим на звезде. Нечисть лезет к зеркалам и сбивает их
      const B = beam30(o.parts.map(q => q.s)); o.hot = B.ok ? 1 : 0; o.p = cl(o.p + dt * (B.ok ? 1 / ZR.T : -.02), 0, 1); o.v = o.p; this.burst = Math.min(this.burst, 4.2);
      if ((o.bT -= dt) <= 0) { o.bT = .25; for (const e of this.en.slice()) { if (e.lv || e.hp <= 0 || e.st === 8) continue; for (let i = 1; i < B.P.length; i++) { const [a, b] = B.P[i - 1], [d, f] = B.P[i], L = hyp(d - a, f - b) || 1, t = cl(((e.x - a) * (d - a) + (e.z - b) * (f - b)) / L / L, 0, 1); if (hyp(e.x - a - (d - a) * t, e.z - b - (f - b) * t) < .45 + e.r) { this.quiet9(() => this.hurt(e, 1.5, null, R() * 6.28, .2, 4)); break; } } } }
      if ((o.gT -= dt) <= 0) { o.gT = Math.max(3.4, 7 - c); const L = this.en.filter(e => !e.lv && e.hp > 0 && !e.gm && e.st !== 5 && !BOSS.has(e.t) && !MINI.has(e.t)); if (L.length) { const e = pick(L); e.gm = 1 + (R() * 4 | 0); } }
      for (const e of this.en) if (e.gm && !e.lv && e.hp > 0) { const q = o.parts[e.gm - 1]; e.tauT = 0; if (hyp(e.x - q.x, e.z - q.z) < 1.5 + e.r) { if ((e.gmT = (e.gmT || 0) + dt) > 1.3) { e.gm = 0; e.gmT = 0; q.s = q.s + 1 + (R() * 3 | 0) & 3; this.ev({ t: 'zrk30', i: o.parts.indexOf(q), n: -1, d: q.s }); } } }
      if (o.p >= 1) { this.gift26('zerk'); return true; }
    }
    if (o.st === 3) this.wait26(o); return true;
  },
  // житель вышел и ждёт, пока его позовут; дальше он идёт за игроком, как пассажир
  out26(o, k, [x, z]) { this.pas.push({ id: this.id(), k, x, z, a: 1.57, lv: 0, st: 0, hp: { 4: 14, 5: 11, 6: 14 }[k], r: .35, lure: 0, n: -1, g: this.ni }); o.x = x; o.z = z; o.v = 0; o.need = 1; o.p = 0; this.step8(3); this.ev({ t: 'out26', k: NK[k - 3], x, z }); },
  wait26(o) { const q = this.pas.find(q => q.k > 3); if (!q) { this.ev({ t: 'missfail', k: o.k }); o.done = true; o.st = 8; this.timer = 9; this.burst = 9; return; } if (q.lv) { o.st = 9; this.done(); this.gift10(1); this.ev({ t: 'in26', k: NK[q.k - 3] }); return; } o.x = q.x; o.z = q.z; o.hot = q.st; },
  // доехали до станции или до вокзала: житель остаётся с командой навсегда
  exit26() { for (const q of this.pas.filter(q => q.k > 3 && q.lv)) { const k = NK[q.k - 3]; this.pas.splice(this.pas.indexOf(q), 1); for (const p of this.act()) if (p.np && !p.np.o.includes(k)) p.np.o.push(k); this.help30 = (this.help30 || 0) + 1; this.ev({ t: 'save26', k, x: r1(q.x) }); } },
  // ---------- кладбище поездов ----------
  wake26(q) { const c = this.act().length, n = 2 + c + (this.leg > 5 ? 2 : this.leg > 3 ? 1 : 0); this.ev({ t: 'wake26', x: q.x, z: q.z }); for (let i = 0; i < n; i++) { const a = i / n * 6.28, e = this.spawn(i === 1 && this.leg > 2 ? T.jack : T.elf, q.x + Math.cos(a) * 3.4, q.z + Math.sin(a) * 2.2, 0); e.cd = 1.1; } for (const e of this.en) if (e.st === 5 && hyp(e.x - q.x, e.z - q.z) < 7) { e.st = 0; e.cd = .8; } },
  // ---------- озеро: лёд под стоящим трещит и ломается ----------
  ice26(o, dt, U) {
    const C = o.cells, on = new Map(); for (const p of U) if (!p.lv && !(p.rjT > 0)) { const i = ozI(p.x, p.z); if (i >= 0) on.set(i, (on.get(i) || 0) + (hyp(p.vx || 0, p.vz || 0) > 3 ? .2 : .42)); } for (const e of this.en) if (!e.lv && e.hp > 0) { const i = ozI(e.x, e.z); if (i >= 0) on.set(i, (on.get(i) || 0) + (E[e.t].cost > 3 ? .16 : .035)); }
    for (let i = 0; i < C.length; i++) {
      const w = on.get(i) || 0; if (C[i] >= .99) { (o.hl ||= {})[i] = (o.hl[i] ?? 7) - dt; if (o.hl[i] <= 0) { C[i] = .45; delete o.hl[i]; } else if (w) { const s = i; for (const p of U) if (!p.lv && ozI(p.x, p.z) === s && !(p.wt26 > this.time)) { p.wt26 = this.time + 1.3; this.hitP(p, .25, 0); this.ev({ t: 'spl26', x: r1(p.x), z: r1(p.z), n: p.n }); } for (const e of this.en.slice()) if (!e.lv && ozI(e.x, e.z) === s && !BOSS.has(e.t) && !(e.wt26 > this.time)) { e.wt26 = this.time + .8; this.hurt(e, MINI.has(e.t) ? 2 : 5, null, 0, 0, 1); if (e.hp > 0) e.frz = Math.max(e.frz || 0, .7); } } continue; }
      if (w) { C[i] = Math.min(1, C[i] + w * dt); if (C[i] >= .99) { C[i] = 1; const [x, z] = ozC(i); this.ev({ t: 'crk26', x: r1(x), z: r1(z), i }); for (const p of U) if (!p.lv && ozI(p.x, p.z) === i) { p.wt26 = this.time + 1.3; this.hitP(p, .5, 0); this.ev({ t: 'spl26', x: r1(p.x), z: r1(p.z), n: p.n }); } } } else C[i] = Math.max(0, C[i] - dt * .09);
    }
  },
  // ---------- награды веток ----------
  gift26(k) {
    const o = this.obj, c = this.act().length; o.st = 9; this.gv26 = k; if (k === 'klad') { const q = this.offer10(c, () => 0).find(q => q.k !== 'fix'); if (q) this.buy({ k: 'master', o: q.k }); else this.gain(45 * nutK(c)); this.ev({ t: 'prize26', k, o: q?.k || 0 }); }
    if (k === 'ozer') { this.giftG13(1, 1); this.ev({ t: 'prize26', k }); } if (k === 'cirk') this.ev({ t: 'prize26', k, o: o.v });
    if (k === 'zerk') { const L = ['heart', 'star', 'bell', 'hook', 'ice13', 'snore'].filter(r => !this.rel.includes(r)), r = L.length ? pick(L) : 0; if (r) { this.rel = [...this.rel, r]; if (r === 'star') for (const p of this.act()) { p.maxhp = this.ST(p).hp; if (!p.down && !p.dead) p.hp = Math.min(p.maxhp, p.hp + 1); } this.ev({ t: 'relic', k: r }); } else this.gain(60 * nutK(c)); this.ev({ t: 'prize26', k }); }
    if (k === 'yarm') { const g = YR.up[o.hot - 1]; if (g === 'nuts') this.gain(42 * nutK(c)); if (g === 'gear') this.giftG13(c, 1); if (g === 'card') for (const q of this.act()) { const K = Object.keys(SKILLS).filter(k => SKILLS[k].r > 0 && lv(q, k) < SKILLS[k].max && (!SKILLS[k].h || SKILLS[k].h === q.hero)), z = K.length ? pick(K) : this.cards(q, 1)[0]; if (z) { this.ev({ t: 'gift', n: q.n, o: z, b: 1, l: lv(q, z) + 1 }); this.give9(q, z); } } this.ev({ t: 'prize26', k, o: g }); }
    this.reward(6); this.done(); this.roster();
  },
  // после тайной ветки нечисть злее две станции: за это и бубенцов больше
  after26(k) { if (!this.gv26 || k !== this.gv26) return; this.gv26 = ''; this.ev({ t: 'br26', k }); if (this.phase === 'ride') this.later(1.4, () => this.curse14('fast', 2)); },
  // ---------- ёлка ----------
  elk26(p, u) { const q = this.tr26; if (!q) return; p.act = false; p.noE = 1; if (u.k === 'put26') return this.put26(p); if (q.n >= 0) return; q.n = p.n; p.coal = p.coal || 0; this.at26(); this.ev({ t: 'elk26', n: p.n, on: 1 }); },
  put26(p) { const q = this.tr26, n = this.train.cars.length; let c = p && p.lv === 1 ? carAt(p.x, n) : carAt(q.x, n), x = p && p.lv === 1 ? p.x + Math.cos(p.a) * .55 : q.x, z = p && p.lv === 1 ? p.z + Math.sin(p.a) * .55 : q.z; if (c < 1 || this.tl && c >= this.tl.i) { x = TRX; z = 0; c = 1; } const X = carX(c); q.x = cl(x, X.x0 + 1.1, X.x1 - 1.1); q.z = cl(z, -1.3, 1.3); q.n = -1; this.at26(); this.ev({ t: 'elk26', n: p ? p.n : -1, on: 0, x: r2(q.x), z: r2(q.z) }); },
  home26() { const q = this.tr26; if (!q || q.x === TRX && !q.z && q.n < 0) return; q.x = TRX; q.z = 0; q.n = -1; this.at26(); this.ev({ t: 'elk26', n: -1, on: 0, x: r2(TRX), z: 0, h: 1 }); },
  tree26(dt) {
    const q = this.tr26, t = this.train, n = t.cars.length; if (!q || this.phase === 'lobby' || this.phase === 'tut') return;
    if (q.n >= 0) { const p = this.act().find(p => p.n === q.n), c = p && carAt(p.x, n); if (!p || p.down || p.dead || p.lv !== 1 || p.out || p.cn || p.rid !== undefined || p.hid > 0) this.put26(p && p.lv === 1 ? p : null); else if (p.x < -1.2) { q.x = p.x + Math.cos(p.a) * .5; q.z = cl(p.z + Math.sin(p.a) * .5, -1.9, 1.9); } this.at26(); }
    // вагон с ёлкой отцепили или его утащили: она возвращается на своё место
    else if (q.x !== TRX) { const c = carAt(q.x, n); if (q.x < rear(n) || this.tl && q.x < carX(this.tl.i - 1).x0 || c > 0 && this.obj?.k === 'fin' && c === n - 1 && n > 2) this.home26(); }
    if (this.phase === 'station') return; const near = r => this.en.filter(e => e.hp > 0 && e.lv === 1 && e.st !== 8 && e.st !== 5 && !BOSS.has(e.t) && !e.ctl && hyp(ex(e, q.x) - q.x, e.z - q.z) < r + e.r);
    if (q.k === 'ice') {
      if ((q.T -= dt) <= 0) { q.T = .4; for (const e of near(2.5)) if (!(e.ic26 > this.time)) { e.ic26 = this.time + (q.l > 1 ? 5 : 7); e.frz = Math.max(e.frz || 0, MINI.has(e.t) ? .5 : 1.7); this.ev({ t: 'ice26', i: e.id, x: r1(e.x), z: r1(e.z) }); } }
      if (this.phase === 'ride') { const k = q.l > 1 ? .13 : .24; if (t.heat > HOT && t.hp > t.max * .35) t.hp -= k * dt; else if (t.heat < COOL && t.hp < t.max) t.hp = Math.min(t.max, t.hp + .16 * dt); } q.hg = t.heat > HOT ? 0 : 1;
    }
    if (q.k === 'hunt') {
      q.hg = Math.max(0, q.hg - dt / (q.l > 1 ? 105 : 75)); if (q.hg <= 0 && t.hp > t.max * .4) t.hp -= .28 * dt; if ((q.T -= dt) > 0) return; const L = near(2.9); if (!L.length) { q.T = .25; return; } q.T = q.l > 1 ? 2.3 : 3; const e = L.sort((a, b) => hyp(a.x - q.x, a.z - q.z) - hyp(b.x - q.x, b.z - q.z))[0], a = Math.atan2(e.z - q.z, e.x - q.x);
      this.ev({ t: 'eat26', i: e.id, x: r1(e.x), z: r1(e.z) }); this.later(.22, () => { if (e.hp <= 0) return; this.quiet9(() => this.hurt(e, 5 + .7 * this.leg, null, a, .4, 0)); q.hg = Math.min(1, q.hg + (e.hp <= 0 ? .4 : .22)); });
    }
  }
};
