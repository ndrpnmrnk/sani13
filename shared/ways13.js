// Тёмный тоннель, гнилой мост и спящий великан. Подмешивается в Sim.
import { T, E, BOSS, MINI, FLY, nutK, trainK } from './data.js'; import { W, FURN, carC, carX, rear, closed, carAt, pushOut } from './train.js'; import { spots } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
export const TUN = 40, LR = 6.4, MOST = 180, MBAD = 5.5, MCR = .45, GN = { r: 2.0, c: [-4.6, -2.2, .2, 2.4, 3.6] };   // длина тоннеля в секундах, радиус фонаря, длина моста в метрах, сколько секунд поезд терпит крен и с какого крена они идут, круги великана вдоль тела
// сквозь великана не пройти
export function pushG(g, o, r = .42) { for (const c of GN.c) { const dx = o.x - g.x - c, dz = o.z - g.z, q = GN.r * (c > 2 ? .8 : 1) + r, d = hyp(dx, dz); if (d < q && d > 1e-6) { const k = (q - d) / d; o.x += dx * k; o.z += dz * k; } } }
export const V13 = {
  tunGo() { const U = this.up(), p = U.sort((a, b) => hyp(a.x - FURN.x, a.z) - hyp(b.x - FURN.x, b.z))[0]; this.obj = { k: 'tun', st: 1, v: 0, need: 1, x: p?.x ?? -12, z: p?.z ?? 0, T: TUN, p: 1, hot: p ? p.n + 1 : 0, wT: 3, s0: this.train.S + 16 }; this.burst = 4; },
  // фонарь: враги бегут от света, но масло горит. Топка заправляет. Кто дерётся, у того пламя прижимается
  tun(o, dt) {
    if (o.done) { if ((o.T -= dt) <= 0) this.obj = null; return; } const c = this.act().length, n = this.train.cars.length, p = this.act().find(q => q.n === o.hot - 1); o.T -= dt; o.v = 1 - o.T / TUN; if (p && !p.down && !p.dead && p.on) { o.x = p.x; o.z = p.z; o.l = p.lv; } else if (o.hot) { o.hot = 0; this.ev({ t: 'lamp13', n: -1 }); } if (!o.hot) for (const q of this.up()) if (q.lv && Math.abs(q.lv - (o.l || 1)) < 2 && hyp(q.x - o.x, q.z - o.z) < 1.4) { this.lamp13(q); break; }
    const near = p && p.lv === 1 && hyp(p.x - FURN.x, p.z) < 2.6; o.p = cl(o.p + (near ? .55 : -.042) * dt, .12, 1); if (near && !o.nr) this.ev({ t: 'oil13', n: p.n }); o.nr = near;
    const hot = p && this.time - (p.atT || -9) < .8 ? .6 : 1; o.r = (o.r || LR) + (LR * (.35 + .65 * o.p) * hot - (o.r || LR)) * Math.min(1, dt * 6); for (const e of this.en) { if (e.hp <= 0 || BOSS.has(e.t) || MINI.has(e.t) || e.st === 8 || e.wt) continue; const d = hyp(e.x - o.x, e.z - o.z); if (d < o.r && Math.abs((e.lv || 0) - (o.l || 0)) < 2) { if (!e.fr13) { e.fr13 = 1; this.ev({ t: 'eek13', i: e.id }); } e.st = 4; e.stun = Math.max(e.stun || 0, .35); e.flee = .35; e.fa = Math.atan2(e.z - o.z, e.x - o.x); e.lit = this.time + .3; } else e.fr13 = 0; }
    if ((o.wT -= dt) <= 0 && o.T > 6) { o.wT = 7.5 - .5 * c; const k = 2 + c + (this.leg > 5 ? 1 : 0); for (let i = 0; i < k; i++) { const j = 1 + (R() * (n - 1) | 0), L = closed(this.train.cars[j]) ? 2 : 1, e = this.spawn(i % 4 === 3 && this.leg > 2 ? T.jack : T.elf, carC(j) + (R() - .5) * 8, (R() - .5) * 3.4, L); e.st = 8; e.tm = .8 + i * .15; } this.ev({ t: 'howl' }); }
    if (o.T <= 0) this.win13('tun', () => this.gift10(1));
  },
  lamp13(p) { const o = this.obj; if (o?.k !== 'tun' || o.done || o.hot === p.n + 1) return; o.hot = p.n + 1; this.ev({ t: 'lamp13', n: p.n }); },
  win13(k, f) { const o = this.obj, c = this.act().length; o.done = true; o.T = 4; o.st = 9; this.reward(8); this.gain(14 * nutK(c)); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k, st: 9 }); f?.(); },
  // гнилой мост: под одним бортом ломаются опоры, и поезд валится на этот бок. Команда перебегает к другому борту и держит вес.
  // b — крен от -1 (к верхнему борту) до 1 (к нижнему), dr — куда тянет, bad — сколько секунд едем криво. Набралось MBAD — поезд срывается
  mostGo() { this.obj = { k: 'most', st: 1, v: 0, need: 1, x: 24, z: 0, s0: this.train.S + 24, p: .5, b: 0, dr: 0, bad: 0, hot: 0, cT: 1.6, wT: 7 }; for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t)) e.mfall = 1; },
  most(o, dt) {
    if (o.st === 2) return;
    const t = this.train, n = t.cars.length, c = this.act().length; o.x = o.s0 - t.S; if (o.done) { if ((o.T -= dt) <= 0 && o.x < -MOST - 60) this.obj = null; return; } const run = -o.x, on = run > 4 && run < MOST - 4; o.v = cl(run / (MOST + 8), 0, 1); this.burst = 99; for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t) && e.x > o.x && e.x < o.x + MOST) this.kill(e, null, 0, 3, 9);
    if (on) {
      if ((o.cT -= dt) <= 0 && run < MOST - 26) { o.cT = Math.max(4, 6.4 - .14 * this.leg) * (.85 + R() * .3); const s = o.lastS && R() < .74 ? -o.lastS : R() < .5 ? 1 : -1; o.lastS = s; this.ev({ t: 'crk18', x: r1(o.fst ? pick([-14, -4, 4]) + R() * 4 : 0), s }); o.fst = 1; this.later(.7, () => { if (this.obj === o && !o.done) { o.dr = s * (.21 + .005 * Math.min(12, this.leg)); o.st = s > 0 ? 3 : 4; } }); }
      const U = this.up(); let q = 0; for (const p of U) q += p.lv ? cl(p.z / 1.25, -1, 1) : 0; q = cl(q / Math.max(1, U.length) * 1.25, -1, 1); if (q * o.b > 0 || !o.b) q *= o.dr * q > 0 ? 1 : .35;   // перевесить в другую сторону трудно, помочь завалиться легко
      o.b = cl(o.b + (o.dr + q * .44) * dt, -1, 1); if (Math.abs(o.b) > MCR) { o.bad += dt; if (o.bad >= MBAD) return this.most0(o); } else if (Math.abs(o.b) < MCR - .08) o.bad = 0;   // выровняли — счётчик с начала
      o.p = (o.b + 1) / 2; o.hot = Math.round(o.bad / MBAD * 250); if ((o.wT -= dt) <= 0) { o.wT = 9.5 - .5 * c; for (let i = 0; i < 1 + c + (this.leg > 6 ? 1 : 0); i++) { const j = 1 + (R() * (n - 1) | 0), e = this.spawn(i % 3 === 2 ? T.jack : T.elf, carC(j) + (R() - .5) * 8, (R() - .5) * 3, closed(t.cars[j]) ? 2 : 1); e.st = 8; e.tm = .9 + i * .2; } }
    } else { o.b *= Math.exp(-dt * 1.4); o.dr = 0; o.st = 1; o.p = (o.b + 1) / 2; o.bad = Math.max(0, o.bad - dt); o.hot = Math.round(o.bad / MBAD * 250); if (run >= MOST) this.prize('most'); }
  },
  // не удержали: пролёт лопается, поезд срывается в пропасть вместе со всеми
  most0(o) { const s = Math.sign(o.b) || 1; o.st = 2; o.p = (s + 1) / 2; o.hot = 250; this.cut = 9; this.ev({ t: 'fall18', s }); for (const p of this.act()) { p.mg = null; p.coal = 0; p.inv = 9; } this.later(4.2, () => { if (this.phase === 'ride') this.over('most'); }); },
  // великан спит посреди угля; шум его будит
  gntGo(o, c) { const S = spots(this.node), m = Math.ceil(cl(this.cap - this.train.stock, 6, 8 + 3 * c) / 3); o.need = m * 3; o.nests = S.p.slice(1).map(([x, z]) => ({ x, z, hp: m, max: m })); [o.x, o.z] = S.p[0]; o.st = 1; o.p = 0; o.hot = 0; },
  noise13(v) { const o = this.obj; if (o?.k === 'gnt' && !o.done && o.st === 1) o.p = Math.min(1, o.p + v / (.65 + .35 * this.act().length)); },
  gnt(o, dt) {
    for (const e of this.en) if (!e.lv && !FLY.has(e.t)) pushG(o, e, e.r); if (o.done) return; if (o.nests.every(q => q.hp <= 0) && !this.act().some(p => p.coal > 0)) return this.prize('gnt');
    if (o.st === 1) { if (o.p < 1) o.p = Math.max(0, o.p - .034 * dt); if (o.p >= .7 && !o.wn) { o.wn = 1; this.ev({ t: 'gnt13', s: 1 }); } if (o.p < .5) o.wn = 0; if (o.p >= 1) { o.st = 2; o.n = 3 + (this.leg > 6 ? 1 : 0); o.sT = 1.2; this.ev({ t: 'gnt13', s: 2 }); } return; }
    if ((o.sT -= dt) <= 0) { if (o.n-- <= 0) { o.st = 1; o.p = .15; o.wn = 0; this.ev({ t: 'gnt13', s: 0 }); return; } o.sT = 1.55; const U = this.up().filter(p => !p.lv), p = U.length ? pick(U) : null, x = r1(p ? p.x + (p.vx || 0) * .35 : o.x + (R() - .5) * 14), z = r1(cl(p ? p.z + (p.vz || 0) * .35 : (R() - .5) * 14, -8.6, 8.6)); this.ev({ t: 'slam', x, z, r: 3.1, w: 1.05, y: 0 }); this.ev({ t: 'fist13', x, z, d: 1.05 }); this.later(1.05, () => { this.ev({ t: 'thud', x, z, b: 1, y: 0 }); for (const q of this.up()) if (!q.lv && hyp(q.x - x, q.z - z) < 3.1) this.hitP(q, 1.25, Math.atan2(q.z - z, q.x - x)); this.pn = null; this.area(x, z, 3.4, 22, null, 5, 3, 0); }); }
  },
};
