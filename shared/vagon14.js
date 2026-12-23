// Вагоноед: босс третьего тира, весь бой на ходу. Висит сзади и засасывает последний вагон, потом перебегает к борту, под конец лезет по крышам к ёлке.
// Тело почти не ранить, пока светятся нарывы. Сбили все — срывается, катится оглушённый и заходит с другой стороны. Подмешивается в Sim.
import { T, MODS, BOSS } from './data.js'; import { W, TREE, carC, carX, rear, closed, carAt, panelsOf, LVY } from './train.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0], PI = Math.PI;
// где светятся нарывы: вперёд и вбок от тела; первые три на голове и холке, дальше по спине. Высоту знает картинка
export const NR = [[[3.1, -1.25], [3.1, 1.25], [2.2, 0], [1.7, .95], [.9, -.7]], [[.9, -1.35], [3.0, -1.35], [.2, -.6], [-1.1, -.7], [-2.0, 0]]];
export const VG = { back: 4.6, side: 4.9, top: 2.2 };
export const VG14 = {
  // где он должен стоять сейчас
  spot14(e) { const n = this.train.cars.length; if (!e.sd) return [rear(n) - VG.back, 0]; const c = e.wc ??= n - 1; return [carC(c) - 2, e.sd * VG.side]; },
  mouth14(e) { return e.sd === 3 ? [e.x + 3.2, 0] : e.sd ? [e.x + 2, e.sd * (W + .6)] : [rear(this.train.cars.length) + .4, 0]; },
  boils14(e) { const c = this.act().length, n = e.sd === 3 ? 5 : e.lim ? 4 : 3, K = NR[e.sd && e.sd !== 3 ? 1 : 0]; e.nb = Array.from({ length: n }, (_, i) => { const q = this.spawn(T.naryv, e.x, e.z, 2); q.own = e; q.o = K[i]; q.k = i; q.load = i; q.hp = q.mhp = e.mhp * .058; q.r = .62; q.yk = 0; return q; }); this.ev({ t: 'latch14', i: e.id, s: e.sd, n }); },
  naryv14(q) { const e = q.own; if (!e || e.hp <= 0 || this.en.indexOf(e) < 0) { const i = this.en.indexOf(q); if (i >= 0) this.en.splice(i, 1); return; } const [f, s] = q.o; q.lv = 2; q.st = 0; q.frz = 0; q.kx = q.kz = 0; if (e.sd && e.sd !== 3) { q.x = e.x + f; q.z = e.z + e.sd * s; } else { q.x = e.x + f; q.z = e.z + s; } },
  // урон по нарыву уходит боссу; лопнувший больше не держит
  pop14(q, p, a) { const e = q.own; this.en.splice(this.en.indexOf(q), 1); e.nb = e.nb.filter(o => o !== q); this.ev({ t: 'pop14', i: e.id, k: q.k, x: r1(q.x), z: r1(q.z), n: e.nb.length }); this.quiet9(() => { e.raw = 1; this.hurt(e, e.mhp * .045, p, a, 0, 3); e.raw = 0; }); if (e.hp > 0 && !e.nb.length) this.fall14(e); },
  fall14(e) { if (e.sd === 3) { e.st = 4; e.stun = 4.5; e.load = 3; this.ev({ t: 'dz13', i: e.id, d: 4.5 }); e.tb = 6; return; } e.st = 4; e.stun = 4.2; e.lt = 0; e.suk = 0; e.vx = -3; this.ev({ t: 'yelp14', i: e.id }); this.ev({ t: 'dz13', i: e.id, d: 4.2 }); },
  dmgV14(e, dmg, p, a) { if (e.raw) return 1; if (e.st === 4) return 1.35; if (e.sd === 3) return e.nb?.length ? .5 : 1; return e.nb?.length ? .14 : .6; },
  unboil14(e) { for (const q of e.nb || []) { const i = this.en.indexOf(q); if (i >= 0) this.en.splice(i, 1); } e.nb = []; },
  vagon14(e, tg, dt) {
    const t = this.train, n = t.cars.length, U = this.up(), c = this.act().length, rg = 1 + .18 * e.lim, on = f => () => { if (this.boss === e && e.hp > 0) f(); }; e.a = 0; e.kx = e.kz = 0; e.frz = 0; if (e.sd === undefined) { e.sd = 0; e.suk = 0; e.st = 0; e.cd = 2.4; }
    // под конец срывается с борта, прыгает на крышу и ползёт к ёлке
    if (e.sd !== 3 && e.st !== 4 && e.hp < e.mhp * .3) { this.unboil14(e); e.sd = 3; e.lim = 2; e.lt = 0; e.st = 3; e.tm = 1.5; e.fx0 = e.x; e.fz0 = e.z; e.suk = 0; this.ev({ t: 'climb14', i: e.id, d: 1.5 }); }
    e.load = (e.sd === 3 ? 3 : e.sd ? (e.sd > 0 ? 1 : 2) : 0) | (e.lt ? 4 : 0) | (e.nb?.length ? 8 : 0);
    this.eat14(e, dt); if (e.sd === 3) return this.roof14(e, dt, U, c, rg, on);
    const [X, Z] = this.spot14(e);
    if (e.st === 4) { e.x += (e.vx = Math.min(0, (e.vx || 0) + dt * .4)) * dt; if ((e.stun -= dt) <= 0) { e.st = 3; e.wc = undefined; e.sd = e.sd ? (R() < .45 && e.sN ? 0 : -e.sd) : R() < .5 ? 1 : -1; e.sN = (e.sN || 0) + 1; if (e.sd) { const i = U.length ? carAt(pick(U).x, n) : n - 1; e.wc = cl(i, 1, n - 1); if (e.wc === 1 && R() < .5) e.wc = Math.min(2, n - 1); } e.ph = 0; this.ev({ t: 'run14', i: e.id, s: e.sd }); } return; }
    if (e.st === 3) {   // отстаёт, перебегает за хвостом, догоняет вдоль борта
      const bk = rear(n) - 8.5, v = 13.5 * rg * dt; if (e.ph === 0) { e.x += cl(bk - e.x, -v, v); if (Math.abs(e.x - bk) < .4) e.ph = 1; } else if (e.ph === 1) { e.z += cl(Z - e.z, -v * .8, v * .8); if (Math.abs(e.z - Z) < .4) e.ph = 2; } else { e.x += cl(X - e.x, -v, v); e.z += cl(Z - e.z, -v, v); if (hyp(e.x - X, e.z - Z) < .4) { e.st = 0; e.lt = 1; e.cd = 1.6; e.cT = .8; this.boils14(e); this.ev({ t: 'thud', x: r1(e.x), z: r1(e.z), b: 1, y: 0 }); } } return;
    }
    e.x += cl(X - e.x, -6 * dt, 6 * dt); e.z += cl(Z - e.z, -6 * dt, 6 * dt); if (!e.lt) { e.lt = 1; e.cT = .8; this.boils14(e); }
    // жуёт: стенки вагона трещат одна за другой
    const wc = e.sd ? e.wc : n - 1; e.wc_ = wc; if ((e.cT -= dt) <= 0) { e.cT = (e.sd ? 1.05 : 1.35) / rg; const P = panelsOf(t.cars); let b = -1, bd = 1e9; const [mx] = this.mouth14(e); P.forEach((q, i) => { if (q.c !== wc || e.sd && q.s !== e.sd) return; const d = Math.abs(q.x - mx) + (t.pan[i].hp > 0 ? 0 : 30) + (q.s ? 0 : 4); if (d < bd) { bd = d; b = i; } }); if (b >= 0) { const was = t.pan[b].hp; this.hitPan(b, 1.5); this.ev({ t: 'chew14', i: e.id, x: r1(P[b].x), z: r1(P[b].z), h: was > 0 ? 0 : 1 }); } }
    e.suk += dt / (e.sd ? 19 : 23) * rg * (e.st === 1 || e.st === 2 ? .5 : 1); if (e.suk >= 1) { e.suk = 0; this.bite14(e, wc, U); }
    this.act14(e, dt, U, c, rg, on, tg);
  },
  // шкала вагона в пасти
  eat14(e, dt) { const o = this.obj; if (o && o.k !== 'eat') return; if (!o) this.obj = { k: 'eat', st: 1, v: 0, need: 1, x: e.x, z: e.z, p: 0, hot: 0 }; const q = this.obj; q.x = r1(e.x); q.z = r1(e.z); q.p = e.lt ? cl(e.suk, 0, 1) : 0; q.hot = e.lt ? 1 : 0; q.st = e.lt && e.sd !== 3 ? 1 : 2; },
  bite14(e, wc, U) {
    const t = this.train, n = t.cars.length, k = t.cars[wc]; this.ev({ t: 'bite14', i: e.id, c: wc, s: e.sd }); if (!e.sd && n > 3 && !e.ate) { e.ate = 1; this.later(.45, () => { if (this.boss === e && this.train.cars.length === n) this.swallow14(e); }); e.st = 2; e.mode = 9; e.tm = 3; return; }
    panelsOf(t.cars).forEach((q, i) => { if (q.c === wc && (!e.sd || q.s === e.sd || !q.s)) this.hitPan(i, 9); }); this.tree14(7, TREE.x, 0, 1, 1); for (const p of U) if (p.lv && carAt(p.x, n) === wc && (!e.sd || p.z * e.sd > -.6)) this.hitP(p, 1, e.sd ? -e.sd * 1.57 : 0); e.st = 2; e.mode = 9; e.tm = 1.7;
  },
  // хвостовой вагон откушен: всех, кто был в нём, выбрасывает в соседний
  swallow14(e) {
    const t = this.train, n = t.cars.length, k = t.cars[n - 1], fu = t.cars.fu, x0 = rear(n), x1 = rear(n - 1); t.cars = t.cars.slice(0, -1); t.cars.fu = fu; const m = { ...t.mods }; for (const q in m) if (MODS[q]?.car === k && !t.cars.includes(k)) delete m[q]; t.mods = m; t.pan = t.pan.slice(0, panelsOf(t.cars).length); this.pn = null; this.gn = null;
    for (const p of this.act()) if (p.lv && p.x < x1 + .6) { p.x = x1 + 1.2; p.z = cl(p.z, -1.5, 1.5); if (p.cn) p.cn = 0; this.ev({ t: 'lv', n: p.n, l: p.lv, x: r2(p.x), z: r2(p.z), h: 1 }); if (!p.down && !p.dead) this.hitP(p, .75, 0); } for (const q of [...this.en]) if (q.lv && q.lv < 3 && q.t !== T.naryv && q !== e && q.x < x1 + .4) this.kill(q, null, PI, 3, 9); for (const q of this.emb) if (q.lv && q.x < x1) q.x = x1 + 1; for (const q of this.pr) if (q.lv && q.x < x1) q.x = x1 + 1; for (const q of this.pas) if (q.lv && q.x < x1 + .5) q.x = x1 + 1.5;
    e.hp = Math.min(e.mhp, e.hp + e.mhp * .05); this.unboil14(e); e.lt = 0; e.suk = 0; this.ev({ t: 'ate14', i: e.id, k, x0: r1(x0), x1: r1(x1) }); this.roster(); e.st = 4; e.stun = 3.6; e.vx = -1; this.ev({ t: 'dz13', i: e.id, d: 3.6 });
  },
  // ---------- атаки: 0 язык вдоль крыш, 1 вдох, 2 удары ладонями, 3 плевок обломками ----------
  act14(e, dt, U, c, rg, on, tg) {
    if (e.st === 1) { if ((e.tm -= dt) <= 0) this.do14(e, U, c, rg, on); return; } if (e.st === 2) { if ((e.tm -= dt) <= 0) { e.st = 0; e.cd = Math.max(e.cd, .5); } return; }
    if ((e.cd -= dt * rg) > 0 || !U.length) return; if (!e.bag?.length) e.bag = [0, 1, 2, 3, 0, 2].sort(() => R() - .5); let m = e.bag.pop(); if (m === e.mode) m = (m + 1) % 4; e.mode = m; e.cd = 2.5 - .12 * c; e.st = 1; const p = pick(U), [mx, mz] = this.mouth14(e), w = [1.0, .9, .5, .8][m] / rg; e.tm = w; const x = { x: r1(mx), z: r1(mz) };
    if (m === 0) { if (e.sd && e.sd !== 3) { e.tx = r1(cl(p.x, mx - 5, mx + 5)); this.ev({ t: 'aim', x: e.tx, z: r1(e.sd * (W + 1)), a: r2(-e.sd * 1.571), l: 6.4, w, d: 1, y: 2 }); x.tx = e.tx; } else { e.tz = r1(p.lv === 2 ? p.z : (R() - .5) * 2.6); this.ev({ t: 'aim', x: r1(mx), z: e.tz, a: 0, l: 17, w, d: 1, y: 2 }); x.tz = e.tz; } }
    this.ev({ t: 'vtell14', i: e.id, m, w: r2(w), ...x });
  },
  do14(e, U, c, rg, on) {
    const m = e.mode, t = this.train, n = t.cars.length, [mx, mz] = this.mouth14(e), sd = e.sd && e.sd !== 3; e.st = 2;
    if (m === 0) { e.tm = .75; this.ev({ t: 'lick14', i: e.id, x: r1(mx), z: r1(sd ? mz : e.tz), a: sd ? r2(-e.sd * 1.571) : 0, l: sd ? 6.4 : 17, tx: e.tx }); const hit = on(() => { for (const p of this.up()) if (p.lv === 2 && (sd ? Math.abs(p.x - e.tx) < .95 : Math.abs(p.z - e.tz) < .8 && p.x < mx + 17 && p.x > mx - 1)) this.hitP(p, 1, sd ? -e.sd * 1.57 : 0); }); this.later(.1, hit); this.later(.32, hit); if (e.lim && !e.dbl) { e.dbl = 1; this.later(.75, on(() => { if (e.st !== 4 && e.st !== 3) { e.st = 1; e.mode = 0; e.tm = .62; const q = pick(this.up()) || { x: mx, z: 0, lv: 2 }; if (sd) { e.tx = r1(cl(q.x, mx - 5, mx + 5)); this.ev({ t: 'aim', x: e.tx, z: r1(e.sd * (W + 1)), a: r2(-e.sd * 1.571), l: 6.4, w: .62, d: 1, y: 2 }); } else { e.tz = r1(q.lv === 2 ? q.z : 0); this.ev({ t: 'aim', x: r1(mx), z: e.tz, a: 0, l: 17, w: .62, d: 1, y: 2 }); } } })); } else e.dbl = 0; }
    if (m === 1) { const D = 2.7; e.tm = D + .3; this.ev({ t: 'suck14', i: e.id, x: r1(mx), z: r1(mz), d: D, f: r2(3.1 + .45 * e.lim), s: e.sd }); for (const w of [1.1, 1.9, D]) this.later(w, on(() => { if (e.st === 4 || e.st === 3) return; const [x, z] = this.mouth14(e); for (const p of this.up()) if (p.lv && hyp(p.x - x, (p.z - z) * .8) < (sd ? 1.9 : 2.1)) { if (!this.hitP(p, 1, sd ? -e.sd * 1.57 : 0)) continue; p.x = cl(p.x + (sd ? 0 : 6), rear(n) + 1, 1); if (sd) p.z = -e.sd * 1.8; this.ev({ t: 'spat14', n: p.n }); this.ev({ t: 'lv', n: p.n, l: p.lv, x: r2(p.x), z: r2(p.z), h: 1 }); } })); }
    if (m === 2) { const N = 2 + Math.min(3, c) + e.lim; e.tm = N * .42 + .6; for (let i = 0; i < N; i++) this.later(i * .42, on(() => { if (e.st === 4 || e.st === 3) return; const V = this.up(); if (!V.length) return; const p = V[i % V.length], j = cl(carAt(p.x, n), 1, n - 1), l = closed(t.cars[j]) ? 2 : 1, x = r1(cl(p.x + (p.vx || 0) * .3, rear(n) + 1, 1)), z = r1(cl(p.lv ? p.z : 0, -1.7, 1.7)), w = .85 / rg; this.ev({ t: 'slam', x, z, r: 1.85, w, y: l }); this.ev({ t: 'hand14', i: e.id, x, z, d: r2(w), y: l, h: i % 2 }); this.later(w, on(() => { this.ev({ t: 'thud', x, z, b: 1, y: l }); for (const q of this.up()) if (q.lv === l && hyp(q.x - x, q.z - z) < 1.9) this.hitP(q, .75, 0); const P = panelsOf(t.cars), h = P.findIndex(q => q.s === 0 && q.c === j); if (h >= 0) this.hitPan(h, 1.3); })); })); }
    if (m === 3) { const N = 4 + c + 2 * e.lim; e.tm = 1.3; this.ev({ t: 'spit14', i: e.id, x: r1(mx), z: r1(mz) }); for (let i = 0; i < N; i++) { const V = this.up(), p = V[i % V.length] || { x: -12, z: 0 }, x = r2(cl(p.x + (R() - .5) * (i < V.length ? 1 : 9), rear(n) + 1, 2)), j = cl(carAt(x, n), 0, n - 1), l = closed(t.cars[j]) ? 2 : 1, z = r2(cl((i < V.length && p.lv ? p.z : (R() - .5) * 3.6), -1.9, 1.9)), d = r2(.95 + i * .1); this.ev({ t: 'mort', x, z, r: 1.35, d, y: l, k: 'hlam', i: e.id, q: i % 4 }); this.later(d, on(() => { this.ev({ t: 'mland', x, z, r: 1.35, y: l, k: 'hlam', q: i % 4 }); for (const q of this.up()) if (q.lv === l && hyp(q.x - x, q.z - z) < 1.5) this.hitP(q, .75, 0); })); } if (R() < .5) this.later(1.2, on(() => this.drop(T.elf, 1 + c))); }
  },
  // ---------- крыши: ползёт к ёлке, грызёт её, пока не добьют ----------
  roof14(e, dt, U, c, rg, on) {
    const t = this.train, n = t.cars.length, X = carX(1).x0 - 2.2; e.lv = 2;
    if (e.st === 3) { e.tm -= dt; const k = 1 - Math.max(0, e.tm) / 1.5, q = Math.min(1, k * 1.15); e.x = e.fx0 + (rear(n) + 1.6 - e.fx0) * q; e.z = e.fz0 * (1 - q); if (e.tm <= 0) { e.st = 0; e.z = 0; e.cd = 1.4; this.slam14(e, 3.6); this.boils14(e); } return; }
    e.z += (0 - e.z) * Math.min(1, dt * 4); if (e.st === 4) { if ((e.stun -= dt) <= 0) { e.st = 0; e.cd = .8; } return; } if (!e.nb?.length && e.tb > 0 && (e.tb -= dt) <= 0) this.boils14(e);
    const at = e.x >= X - .1; if (e.st !== 1) e.x = Math.min(X, e.x + dt * (.62 + .06 * c) * (e.st === 2 ? .4 : 1)); for (const p of U) if (p.lv === 2 && hyp(p.x - e.x - .6, p.z) < 2.5) { if (!(p.vgT > this.time)) { p.vgT = this.time + 1.1; this.hitP(p, .5, 0); } }
    if (at) { if ((e.bT = (e.bT ?? 1.2) - dt) <= 0) { e.bT = 2.1; this.ev({ t: 'gnaw14', i: e.id }); this.tree14(6, TREE.x, 0, 1, 1); } }
    if (e.st === 1) { if ((e.tm -= dt) <= 0) { if (e.mode === 4) { this.slam14(e, 4.2 + .3 * e.lim); e.st = 2; e.tm = .7; } else this.do14(e, U, c, rg, on); } return; } if (e.st === 2) { if ((e.tm -= dt) <= 0) e.st = 0; return; }
    if (U.some(p => p.lv === 2 && hyp(p.x - e.x, p.z) < 4.4) && (e.sl = (e.sl || 0) - dt) <= 0) { e.sl = 5.5; e.st = 1; e.mode = 4; e.tm = .95; this.ev({ t: 'slam', x: r1(e.x + .8), z: 0, r: 4.2 + .3 * e.lim, w: .95, y: 2 }); this.ev({ t: 'vtell14', i: e.id, m: 4, w: .95, x: r1(e.x), z: 0 }); return; }
    this.act14(e, dt, U, c, rg, on);
  },
  slam14(e, r) { this.ev({ t: 'thud', x: r1(e.x + .8), z: 0, b: 1, y: 2 }); this.ev({ t: 'stomp14', x: r1(e.x + .8), r, i: e.id }); for (const p of this.up()) if (p.lv === 2 && hyp(p.x - e.x - .8, p.z) < r) this.hitP(p, 1, 0); const P = panelsOf(this.train.cars); P.forEach((q, i) => { if (!q.s && Math.abs(q.x - e.x) < 5.5) this.hitPan(i, 1.6); }); },
};
