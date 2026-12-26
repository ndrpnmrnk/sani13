// Новогодний стол и общая ходьба крупных боссов: подмешивается в Sim.
import { T } from './data.js'; import { W, LOCO, rear, pushOut } from './train.js'; import { fitZ, pushSite, XB } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), angd = (a, b) => { let d = (a - b) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; }, r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
// приёмы: 0 бутерброды, 1 пробки, 2 холодец, 3 таран, 4 ножи веером, 5 вилки линиями, 6 вертушка,
// 7 скатерть затягивает и бьёт, 8 вилка-гарпун тащит к себе, 9 прыжок (и через поезд), 10 спираль ножей, 11 тройной топот
const TM = [.7, .75, .8, 1, .75, .7, .85, 1.5, 1.05, .05, .8, .05];
export const TB11 = {
  // шаг к точке: огибает поезд со стороны носа или хвоста, упёрся — обходит боком. Возвращает остаток пути
  nav11(e, gx, gz, v, dt) {
    const n = this.train.cars.length, x0 = rear(n) - 1.2, x1 = LOCO.x1 + 1.6, Z = W + .5 + e.r; let tx = gx, tz = gz; if (gx > x0 - e.r && gx < x1 + e.r && Math.abs(gz) < Z) tz = (Math.sign(gz || e.z) || 1) * Z;
    if (e.x > x0 - e.r && e.x < x1 + e.r && Math.sign(tz) !== Math.sign(e.z) && (tx > x0 && tx < x1 || Math.abs(tz) > .5)) { const f = x1 + e.r + .9, b = x0 - e.r - .9; tx = Math.abs(e.x - f) + Math.abs(tx - f) <= Math.abs(e.x - b) + Math.abs(tx - b) + 8 ? f : b; tz = Math.sign(e.z || 1) * (W + 1.6); }
    else if ((e.x >= x1 + e.r || e.x <= x0 - e.r) && tx > x0 && tx < x1 && Math.abs(e.z) < Z - .1) { tz = (Math.sign(tz) || 1) * (Z + .3); tx = e.x; }
    const d = hyp(tx - e.x, tz - e.z); if (d < .15) return hyp(gx - e.x, gz - e.z); let a = Math.atan2(tz - e.z, tx - e.x); e.nT = (e.nT || 0) + dt; if (e.nT > .4) { if (e.nx9 !== undefined && hyp(e.x - e.nx9, e.z - e.nz9) < v * e.nT * .4 && !(e.by > 0)) { e.stk = (e.stk || 0) + 1; e.by = .55 + .25 * Math.min(4, e.stk); e.bs = e.stk % 2 ? 1.25 : -1.25; } else if (!(e.by > 0)) e.stk = 0; e.nT = 0; e.nx9 = e.x; e.nz9 = e.z; } if (e.by > 0) { e.by -= dt; a += e.bs; }
    const q = Math.min(d, v * dt); e.x += Math.cos(a) * q; e.z += Math.sin(a) * q; pushOut(e, e.r, n); e.x = cl(e.x, x0 - 9, XB - 2); e.z = fitZ(this.zn, e.x, e.z, .8); pushSite(this.zn, e, e.r * .8); return hyp(gx - e.x, gz - e.z);
  },
  hop11(e, tg) {   // куда прыгнет: к человеку на земле или к вагону, где он прячется, с любой стороны поезда
    const L = rear(this.train.cars.length); let x, z; if (tg.lv === 0) { const q = this.at(tg); x = q.x; z = q.z; } else { x = cl(tg.x + (R() - .5) * 3, L + 2, 4); z = (R() < .5 ? 1 : -1) * (W + .5 + e.r); } const o = { x: cl(x, L - 8, XB - 2), z: fitZ(this.zn, x, z, 1) }; pushOut(o, e.r, this.train.cars.length); e.jp = [e.x, e.z, o.x, o.z]; e.st = 2; e.mode = 9; e.tm = 1.25; e.a = Math.atan2(o.z - e.z, o.x - e.x); this.ev({ t: 'jump', i: e.id, x: r1(o.x), z: r1(o.z), d: 1.25, r: 3.5 });
  },
  ring11(e, w, r) { this.ev({ t: 'slam', x: r1(e.x), z: r1(e.z), r, w, y: 0 }); },
  table(e, tg, bd, dt) {
    const lim = e.lim, rg = lim ? 1.3 : 1; e.cd -= dt * rg; if (!tg) return; const n = this.train.cars.length, L0 = rear(n), out = tg.lv === 0, ta = Math.atan2(tg.z - e.z, tg.x - e.x), U = this.up(), turn = k => { e.a += angd(ta, e.a) * Math.min(1, dt * k); };
    if (e.st === 1) {
      e.tm -= dt; const m = e.mode; if (m === 8) { if (e.tm > .5) turn(7); else if (!e.lk) { e.lk = 1; this.ev({ t: 'aim', x: r1(e.x), z: r1(e.z), a: r2(e.a), l: 17, w: 1.5, d: .5 }); } } else if (m !== 3 && m !== 5 && m !== 7) turn(5); if (e.tm > 0) return; e.st = 2; e.tm = .55;
      if (m === 0) for (let i = 0, k = 2 + U.length * 2 + (lim ? 2 : 0); i < k; i++) { const q = this.at(U[i % U.length]), w = i < U.length ? 0 : 3; this.mort(q.x + (R() - .5) * w * 2, q.z + (R() - .5) * w * 1.6, 1.5, 1 + i * .13, 'sand', { l: q.l, pud: 1 }); }
      if (m === 1) { for (let i = 0; i < 6; i++) this.shoot(e, 8, e.a + (i - 2.5) * .3, 10.5, 3, .5, 2.6, 2); this.ev({ t: 'corks', i: e.id }); }
      if (m === 2) for (let i = 0; i < 2 + (U.length > 2 ? 1 : 0) + lim; i++) { const q = this.at(U[i % U.length]); this.mort(q.x + (i ? (R() - .5) * 6 : 0), q.z + (i ? (R() - .5) * 6 : 0), 2.4, 1.25 + i * .22, 'jelly', { l: q.l, pud: 2 }); }
      if (m === 3) { e.st = 3; e.tm = 1.25; e.hs = new Set(); this.ev({ t: 'charge', i: e.id }); }
      if (m === 4) { for (let k = 0; k < 2; k++) this.later(k * .42, () => { if (e.hp > 0) { const c = k ? 8 : 9; for (let i = 0; i < c; i++) this.shoot(e, 9, e.a + (i - (c - 1) / 2) * .24, 11.5, 1.8, .5, 2.2); this.ev({ t: 'corks', i: e.id, k: 1 }); } }); e.tm = .95; }
      if (m === 5) { for (let s = -1; s < 2; s++) for (let i = 0; i < 7; i++) { const a = e.a + s * .5; this.mort(e.x + Math.cos(a) * (2.8 + i * 1.7), e.z + Math.sin(a) * (2.8 + i * 1.7), .95, .75 + i * .12, 'forkp'); } e.tm = 1.1; }
      if (m === 6) { this.slamR(e, 4.6, 1); this.bash(e, 2.5); }
      if (m === 7) { this.slamR(e, 3.7, 1.25); this.bash(e, 3); this.ev({ t: 'cloth', i: e.id, x: r1(e.x), z: r1(e.z) }); }
      if (m === 8) this.harp11(e);
      if (m === 10) { e.tm = lim ? 2.4 : 1.7; e.q10 = 0; e.a10 = e.a; } return;
    }
    if (e.st === 3) {
      e.tm -= dt; e.x += Math.cos(e.a) * 13.5 * dt; e.z += Math.sin(e.a) * 13.5 * dt; for (const p of U) if (p.lv === 0 && !e.hs.has(p) && hyp(p.x - e.x, p.z - e.z) < 2.1) { e.hs.add(p); this.hitP(p, 1, e.a); } const x = e.x, z = e.z; pushOut(e, e.r, n); if (e.x !== x || e.z !== z) { this.ev({ t: 'thud', x: r1(x), z: r1(z), b: 1, y: 0 }); this.bash(e, 3); e.st = 4; e.stun = 1.5; e.r2 = 0; return; }
      if (e.tm <= 0 || Math.abs(fitZ(this.zn, e.x, e.z, 1.3) - e.z) > .01 || e.x > XB - 2 || e.x < L0 - 8) { e.x = cl(e.x, L0 - 8, XB - 2); e.z = fitZ(this.zn, e.x, e.z, 1.3); if (lim && !e.r2 && out) { e.r2 = 1; this.ram11(e, tg, out, .6); return; } e.r2 = 0; e.st = 4; e.stun = .7; } return;
    }
    if (e.st === 2) {
      e.tm -= dt; if (e.mode === 9) { const k = cl((1.25 - e.tm - .35) / .9, 0, 1), [a, b, c, d] = e.jp; e.x = a + (c - a) * k; e.z = b + (d - b) * k; if (e.tm <= 0) { this.slamR(e, 3.5, 1); this.bash(e, 2.5); e.tm = .35; e.mode = -1; e.cd = Math.min(e.cd, .7); } return; }
      if (e.mode === 10) { e.a += dt * 5.2; if ((e.q10 -= dt) <= 0) { e.q10 = lim ? .1 : .15; e.a10 += .37; for (let i = 0; i < (lim ? 3 : 2); i++) this.shoot(e, 9, e.a10 + i * 6.283 / (lim ? 3 : 2), 7.2, 2.2, .4, 1.8); if ((e.c10 = (e.c10 || 0) + 1) % 5 === 0) this.ev({ t: 'corks', i: e.id, k: 1 }); } }
      if (e.mode === 11) { if (e.hp11 > 0) { e.hp11 -= dt; turn(9); if (bd > 1.8) this.nav11(e, tg.x, tg.z, 7.5, dt); if (e.hp11 <= 0) { this.ring11(e, .5, 3.2); e.rg11 = .5; } } else if ((e.rg11 -= dt) <= 0) { this.slamR(e, 3.2, .75); this.bash(e, 1.5); if (--e.n11 > 0) { e.hp11 = .32; e.tm = 3; } else { e.mode = -1; e.tm = .6; } } return; }
      if (e.tm <= 0) e.st = 0; return;
    }
    turn(3.6); const opp = Math.abs(e.z) > W && Math.sign(tg.z) !== Math.sign(e.z) && e.x < LOCO.x1 + 2 && tg.x < LOCO.x1 + 2, near = bd < 4.6, far = bd > 9.5;
    if (e.cd <= 0) {
      let P = !out ? (lim ? [3, 9, 0, 2, 9] : [3, 0, 9, 2]) : opp || bd > 15 ? [9, 9, 2] : near ? (lim ? [6, 7, 11, 10] : [7, 11, 1]) : far ? (lim ? [8, 5, 9, 10, 0] : [8, 0, 3, 9]) : lim ? [4, 5, 10, 8, 2, 3] : [0, 1, 2, 3, 8]; if (e.nxt !== undefined) { P = [e.nxt]; e.nxt = undefined; } else { const F = P.filter(m => m !== e.pm && m !== e.pm2); if (F.length) P = F; } const m = pick(P); e.pm2 = e.pm; e.pm = m; e.cd = (lim ? 1.25 : 1.5) + R() * .6; if (m === 9) return this.hop11(e, tg);
      if (m === 3) return this.ram11(e, tg, out, 1); e.st = 1; e.mode = m; e.tm = TM[m]; e.lk = 0; if (m === 11) { e.st = 2; e.tm = 3; e.n11 = lim ? 4 : 3; e.hp11 = .05; } if (m === 5) e.a = ta; if (m === 1 || m === 4) this.ev({ t: 'fan', x: r1(e.x + Math.cos(ta) * 2), z: r1(e.z + Math.sin(ta) * 2), a: r2(ta), w: m === 1 ? .82 : 1.05, l: 10, d: e.tm });
      if (m === 7) { this.ring11(e, 1.5, 3.7); this.ev({ t: 'vac', i: e.id, x: r1(e.x), z: r1(e.z), r: 9.5, d: 1.45 }); } this.ev({ t: 'btell', i: e.id, m: m === 6 ? 4 : 5, x: r1(e.x), z: r1(e.z), w: e.tm, s: m }); return;
    }
    // ходьба: к человеку на расстояние удара, вокруг него боком; если все в поезде — вдоль стен
    if (out) { if (bd > 5.5) this.nav11(e, tg.x, tg.z, e.sp * (bd > 11 ? 2.3 : 1.5) * rg, dt); else if (bd > 2.6) { e.od = e.od || (R() < .5 ? 1 : -1); if (R() < dt * .35) e.od = -e.od; const a = ta + 1.35 * e.od; this.nav11(e, e.x + Math.cos(a) * 3, e.z + Math.sin(a) * 3, e.sp * .8 * rg, dt); } }
    else { const s = Math.sign(e.z) || 1; this.nav11(e, cl(tg.x + Math.sin(this.time * .5) * 4, L0 + 2, 5), s * 6.6, e.sp * 1.6 * rg, dt); }
  },
  ram11(e, tg, out, k) { const L0 = rear(this.train.cars.length), x = out ? tg.x : cl(e.x, L0 + 2, 5), z = out ? tg.z : 0; e.st = 1; e.mode = 3; e.tm = TM[3] * k; e.a = Math.atan2(z - e.z, x - e.x); this.ev({ t: 'aim', x: r1(e.x), z: r1(e.z), a: r2(e.a), l: 15, w: 3.4, d: e.tm }); this.ev({ t: 'btell', i: e.id, m: 5, x: r1(e.x), z: r1(e.z), w: e.tm, s: 3 }); },
  // вилка на цепи: первый на линии попался, его тащит к столу, и стол сразу топает
  harp11(e) {
    const c = Math.cos(e.a), s = Math.sin(e.a); let b = null, bf = 17; for (const p of this.up()) { if (p.lv) continue; const f = (p.x - e.x) * c + (p.z - e.z) * s; if (f > .8 && f < bf && Math.abs(-(p.x - e.x) * s + (p.z - e.z) * c) < 1.05 && !(p.inv > 0) && !(p.shield > 0) && !p.lure && !p.grb && !(p.hid > 0)) { bf = f; b = p; } }
    e.tm = .6; if (b) { this.hitP(b, .5, e.a); if (!b.down && !b.dead && bf > 3) { b.x = e.x + c * 3; b.z = e.z + s * 3; b.swT = this.time + .6; e.nxt = 11; e.cd = .45; } } this.ev({ t: 'harp', i: e.id, x: r2(e.x), z: r2(e.z), a: r2(e.a), l: r1(bf), n: b && !b.down && bf > 3 ? b.n : -1, x1: b ? r2(b.x) : 0, z1: b ? r2(b.z) : 0 });
  },
};
