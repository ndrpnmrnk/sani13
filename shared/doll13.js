// Маленькие матрёшки из ульты: бегают и в поезде, и по снегу рядом с ним, сами выбирают врага, дважды бодают и взрываются
import { BOSS, MINI, lv } from './data.js'; import { W, rear, closed, carAt } from './train.js'; import { HALF } from './route.js'; import { ex } from './use.js';
const hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const DL13 = {
  dolls13(p, a) { const N = 6 + 2 * lv(p, 'dol8'); for (let i = 0; i < N; i++) this.pr.push({ id: this.id(), k: 3, x: p.x, z: p.z, a: a + (i - (N - 1) / 2) * 3 / N, v: 6.5, T: 6.5, p, lv: p.lv, n: 2, cd: .25 + i * .07, s: i & 1 ? 1 : -1 }); },
  doll13(q, dt) {
    q.T -= dt; q.cd -= dt; if (q.wt > 0) q.wt -= dt; const n = this.train.cars.length, gone = () => { this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'boom', x: r1(q.x), z: r1(q.z), r: 2, y: q.lv, s: 1 }); this.pn = null; const ic = lv(q.p, 'x_snowd'); if (ic) this.ev({ t: 'shrd', x: r1(q.x), z: r1(q.z), y: q.lv }); this.area(q.x, q.z, 2.1, 5, q.p, 1.8, 3, q.lv, ic ? e => this.freeze(e, q.p, 2) : null); };
    if (q.T <= 0) return gone();
    // враг: ближний, но не тот, за которым уже бегут двое. На другом этаже дороже
    if ((q.sc = (q.sc || 0) - dt) <= 0) { q.sc = .3; let bd = 17; q.e = null; for (const e of this.en) { if (e.st === 5 || e.st === 8 || e.hp <= 0 || e.lv === 3) continue; const l = e.lv, d = hyp(ex(e, q.x) - q.x, e.z - q.z) + (l !== q.lv ? 5 : 0) + 2.4 * this.pr.reduce((s, o) => s + (o !== q && o.k === 3 && o.e === e ? 1 : 0), 0) - (BOSS.has(e.t) ? 3 : 0); if (d < bd) { bd = d; q.e = e; } } }
    const e = q.e && q.e.hp > 0 && q.e.st !== 8 ? q.e : null;
    if (e && e.lv !== q.lv && q.cd <= 0) {   // прыжок на другой этаж: из вагона в снег, со снега на крышу
      const side = Math.sign(e.z) || q.s; q.cd = .55; q.lv = e.lv; if (e.lv === 0) q.z = side * (W + .9); else { q.x = cl(q.x, rear(n) + .6, 1); q.z = side * (e.lv === 2 ? 1.6 : 1.3); if (e.lv === 2 && !closed(this.train.cars[carAt(q.x, n)] || 'loco')) q.lv = 1; } this.ev({ t: 'dhop', i: q.id, x: r1(q.x), z: r1(q.z), y: q.lv });
    }
    let v = q.v; if (e) { const X = ex(e, q.x), d = hyp(X - q.x, e.z - q.z); q.a += angd(Math.atan2(e.z - q.z, X - q.x), q.a) * Math.min(1, dt * 9); if (d < .75 + e.r && q.cd <= 0 && e.lv === q.lv) { if (q.n-- <= 0) return gone(); q.cd = .5; q.wt = .22; this.ev({ t: 'dbut', i: q.id, x: r1(X), z: r1(e.z), y: q.lv }); this.pn = null; this.quiet9(() => this.hurt(e, 2.4 * (1 + .2 * lv(q.p, 'dmg')), q.p, q.a, 1.6, 0)); } }
    else { const T = q.p, tx = T.x - 1.5 + q.s, tz = q.lv ? cl(T.z + q.s, -1.9, 1.9) : q.s * (W + 1.6); if (hyp(tx - q.x, tz - q.z) > 1) q.a += angd(Math.atan2(tz - q.z, tx - q.x), q.a) * Math.min(1, dt * 6); else v = 1.2; }
    if (q.wt > 0) v = -4.5; q.x += Math.cos(q.a) * v * dt; q.z += Math.sin(q.a) * v * dt;
    if (q.lv) { q.x = cl(q.x, rear(n) + .3, 1.8); q.z = cl(q.z, -2, 2); } else { q.z = cl(q.z, -HALF - (this.zn ? 12 : 0), HALF); if (Math.abs(q.z) < W + .5 && q.x < 7 && q.x > rear(n) - .6) q.z = (Math.sign(q.z) || q.s) * (W + .5); }
  },
};
