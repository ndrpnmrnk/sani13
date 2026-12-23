// Тёмный тоннель, ледяной мост и спящий великан. Подмешивается в Sim.
import { T, E, BOSS, MINI, FLY, nutK, trainK } from './data.js'; import { W, FURN, carC, carX, rear, closed, carAt, pushOut } from './train.js'; import { spots } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
export const TUN = 40, LR = 6.4, MOST = 170, GN = { r: 2.0, c: [-4.6, -2.2, .2, 2.4, 3.6] };   // длина тоннеля в секундах, радиус фонаря, длина моста в метрах, круги великана вдоль тела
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
  // ледяной мост: лёд трещит то спереди, то сзади, поезд клонит; команда бежит на другой конец
  mostGo() { this.obj = { k: 'most', st: 1, v: 0, need: 1, x: 24, z: 0, s0: this.train.S + 24, p: .5, b: 0, dr: 0, hot: 0, cT: 6, wT: 5 }; for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t)) e.mfall = 1; },
  most(o, dt) {
    const t = this.train, n = t.cars.length, c = this.act().length; o.x = o.s0 - t.S; if (o.done) { if ((o.T -= dt) <= 0 && o.x < -MOST - 60) this.obj = null; return; } const run = -o.x, on = run > -6 && run < MOST; o.v = cl(run / (MOST + 8), 0, 1); this.burst = 99; for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t) && e.x > o.x && e.x < o.x + MOST) this.kill(e, null, 0, 3, 9);
    if (on) {
      if ((o.cT -= dt) <= 0) { o.cT = Math.max(3.6, 5.8 - .15 * this.leg) * (.85 + R() * .3); const s = o.lastS && R() < .72 ? -o.lastS : R() < .5 ? 1 : -1; o.lastS = s; o.dr = s * (.15 + .008 * Math.min(12, this.leg)); o.hot = s > 0 ? 2 : 1; const x = s > 0 ? 3 : rear(n) + 3; this.ev({ t: 'crk13', x: r1(x), s }); }
      const L = -rear(n) / 2 + 2, xc = rear(n) / 2 + 2, U = this.up(); let q = 0; for (const p of U) q += cl((p.x - xc) / L, -1, 1); q /= Math.max(1, U.length); o.b += (o.dr + o.b * .07 + q * .3) * dt; if (Math.abs(o.b) >= 1) { const s = Math.sign(o.b); this.ev({ t: 'tip13', s }); this.hitTrain(6.5, s > 0 ? 2 : rear(n) + 2, 0, 1); for (const p of U) { this.hitP(p, .5, s > 0 ? 0 : Math.PI); } o.b = s * .3; o.dr = 0; o.cT = 3; }
      o.p = (o.b + 1) / 2; if ((o.wT -= dt) <= 0) { o.wT = 8 - .5 * c; for (let i = 0; i < 1 + c + (this.leg > 6 ? 1 : 0); i++) { const j = 1 + (R() * (n - 1) | 0), e = this.spawn(i % 3 === 2 ? T.jack : T.elf, carC(j) + (R() - .5) * 8, (R() - .5) * 3, closed(t.cars[j]) ? 2 : 1); e.st = 8; e.tm = .9 + i * .2; } }
    } else if (run >= MOST) this.prize('most');
  },
  // великан спит посреди угля; шум его будит
  gntGo(o, c) { const S = spots(this.node), m = Math.ceil(cl(this.cap - this.train.stock, 6, 8 + 3 * c) / 3); o.need = m * 3; o.nests = S.p.slice(1).map(([x, z]) => ({ x, z, hp: m, max: m })); [o.x, o.z] = S.p[0]; o.st = 1; o.p = 0; o.hot = 0; },
  noise13(v) { const o = this.obj; if (o?.k === 'gnt' && !o.done && o.st === 1) o.p = Math.min(1, o.p + v / (.65 + .35 * this.act().length)); },
  gnt(o, dt) {
    for (const e of this.en) if (!e.lv && !FLY.has(e.t)) pushG(o, e, e.r); if (o.done) return; if (o.nests.every(q => q.hp <= 0) && !this.act().some(p => p.coal > 0)) return this.prize('gnt');
    if (o.st === 1) { if (o.p < 1) o.p = Math.max(0, o.p - .034 * dt); if (o.p >= .7 && !o.wn) { o.wn = 1; this.ev({ t: 'gnt13', s: 1 }); } if (o.p < .5) o.wn = 0; if (o.p >= 1) { o.st = 2; o.n = 3 + (this.leg > 6 ? 1 : 0); o.sT = 1.2; this.ev({ t: 'gnt13', s: 2 }); } return; }
    if ((o.sT -= dt) <= 0) { if (o.n-- <= 0) { o.st = 1; o.p = .15; o.wn = 0; this.ev({ t: 'gnt13', s: 0 }); return; } o.sT = 1.55; const U = this.up().filter(p => !p.lv), p = U.length ? pick(U) : null, x = r1(p ? p.x + (p.vx || 0) * .35 : o.x + (R() - .5) * 14), z = r1(cl(p ? p.z + (p.vz || 0) * .35 : (R() - .5) * 14, -8.6, 8.6)); this.ev({ t: 'slam', x, z, r: 3.1, w: 1.05, y: 0 }); this.ev({ t: 'fist13', x, z, d: 1.05 }); this.later(1.05, () => { this.ev({ t: 'thud', x, z, b: 1, y: 0 }); for (const q of this.up()) if (!q.lv && hyp(q.x - x, q.z - z) < 3.1) this.hitP(q, 1.25, Math.atan2(q.z - z, q.x - x)); this.pn = null; this.area(x, z, 3.4, 22, null, 5, 3, 0); }); }
  },
};
