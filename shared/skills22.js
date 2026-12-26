// 9.10: пассивки Пиротехника, Мурки и Михалыча, упряжка и бросок мешка Клауса, чудо-мешок Крампуса, танцы Шарманщика, уголь в турель. Подмешивается в Sim.
import { BOSS, MINI, E, T, HEROES, lv } from './data.js'; import { W, IN, LOCO, rear, moveIn, pushOut, lvR, closed, carAt, carX, roofFrom, panelsOf } from './train.js'; import { ex } from './use.js'; import { bound, collide, pushSite } from './route.js'; import { SMALL } from './hero13.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, PI = Math.PI, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(S(a - b), C(a - b)), K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t);
// прыжок на ракете: начальная скорость вверх, тяжесть, скорость вбок; внутри вагона ниже и короче из-за потолка
export const RJ = { near: 1.6, vy: 15.4, g: 25, v: 7.8, ivy: 6.4, iv: 6.6, cd: 2.4 };
export const SNACK = 6, UPR = { v: 17, w: 2.05, d: .55, back: 10, fwd: 14 }, MK = { suck: 2.7, r: 11, cap: 12, gap: .15, wait: .5 }, DANCE = 5.4, BEAT = .72, HOTT = 6.5;
export const mouth22 = p => { const d = p.lv === 1 ? 1.8 : 2.5, z = p.z + S(p.a) * d; return [p.x + C(p.a) * d, p.lv ? cl(z, -1.7, 1.7) : z]; };
// куда ляжет мешок: ровно туда, куда смотрит прицел. Метка на экране и бросок на сервере считают это место одинаково
export function sak30(cars, pan, x, z, l, a, D) {
  const n = cars.length, L0 = rear(n); D = cl(D, 1.2, 11.5); let X = x + C(a) * D, Z = z + S(a) * D; const on = Math.abs(Z) < W + .35 && X > L0 && X < LOCO.x1;
  if (l === 1) { X = cl(X, L0 + .7, 4.4); if (Math.abs(Z) > IN - .1) { const i = panelsOf(cars).findIndex(q => q.s === Math.sign(Z) && Math.abs(q.x - X) < 1.5), low = !closed(cars[carAt(X, n)] || 'coach'); if (!low && !(i >= 0 && pan?.[i] && (pan[i].hp ?? pan[i]) <= 0)) Z = Math.sign(Z) * (IN - .1); else if (Math.abs(Z) > W + .35) return { x: X, z: Z, l: 0 }; else Z = Math.sign(Z) * (IN - .1); } return { x: X, z: Z, l: 1 }; }
  if (!on) return { x: X, z: Math.abs(Z) < W + .8 && X > L0 - .6 && X < LOCO.x1 + .6 ? (Math.sign(Z) || 1) * (W + .8) : Z, l: 0 };
  return { x: X, z: cl(Z, -1.9, 1.9), l: X < 4.6 && !closed(cars[carAt(X, n)] || 'coach') ? 1 : 2 };
}
export const S22 = {
  // ---------- Пиротехник: ракета под ноги подбрасывает его, а не ранит ----------
  rjump22(p, a, m) {
    if (p.rjT > this.time || p.grb || p.rid !== undefined || p.jk) return; p.rjT = this.time + RJ.cd - .35; const s = this.ST(p), x = p.x, z = p.z, l = p.lv; p.inv = Math.max(p.inv, l === 1 ? .8 : 1.35); p.dg15 = this.time + 1.4; if (p.hold) this.dropPart(p);
    this.ev({ t: 'rj22', n: p.n, x: r2(x), z: r2(z), l, a: r2(a), s: m.j === 2 ? 0 : 1 }); this.pop(x, z, 2.3, s.dmg * 1.15, p, l, 2);
  },
  // ---------- Мурка: в спину больнее. a — куда идёт удар ----------
  back22(p, e, a) { if (this.nop || e.t === T.clock || e.t === T.rival || e.t === T.lampa || e.t === T.vesh || e.st === 5 || !(C(angd(e.a || 0, a)) > .3)) return 1; if (!(e.bk22 > this.time)) { e.bk22 = this.time + .4; this.ev({ t: 'back22', i: e.id, a: r2(a), n: p.n }); } return 1.5; },
  // ---------- Михалыч: отпавшая сосиска лежит, кто подобрал — быстрее и сильнее ----------
  snack22(q, p) {
    const l = this.on14(q.x, q.z, q.lv), o = { x: q.x, z: q.z }; if (!l && this.moving) return; if (l) o.z = cl(o.z, -1.7, 1.7); else { pushOut(o, .5, this.train.cars.length); collide(this.seed, this.train.S, o, .4); pushSite(this.zn, o, .4); bound(this.zn, o, .5); }
    const M = this.pr.filter(w => w.k === 40); if (M.length > 5) this.pr.splice(this.pr.indexOf(M[0]), 1); this.pr.push({ id: this.id(), k: 40, x: o.x, z: o.z, a: R() * 6, v: 0, T: 9, lv: l, p, nw: .5 });
  },
  snackT(q, dt) { q.nw -= dt; if ((q.T -= dt) <= 0 || !q.lv && this.moving) { this.pr.splice(this.pr.indexOf(q), 1); return; } if (q.nw > 0) return; for (const p of this.up()) if (p.lv === q.lv && !p.jk && !(p.hid > 0) && hyp(p.x - q.x, p.z - q.z) < 1.15) { p.snT = this.time + SNACK; this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'snk22', n: p.n, x: r1(q.x), z: r1(q.z), l: q.lv }); return; } },
  // ---------- путь брошенного: до стены, до края или до первого врага ----------
  path22(x, z, l, a, D, stop) {
    const n = this.train.cars.length, mv = this.moving, o = { x, z, lv: l }, st = .25, c = C(a), s = S(a); let d = 0, hit = 0;
    while (d < D) {
      const nx = o.x + c * st, nz = o.z + s * st; if (o.lv === 1) { const q = { x: o.x, z: o.z, lv: 1 }; const L = moveIn(q, nx, nz, this.train.cars, true, 1); if (hyp(q.x - nx, q.z - nz) > .06 || L !== 1) { hit = 1; break; } o.x = q.x; o.z = q.z; }
      else if (o.lv === 2) { if (nx < rear(n) + .2 || nx > carX(roofFrom(this.train.cars)).x1 - .2 || mv && Math.abs(nz) > 2.2) { hit = 1; break; } o.x = nx; o.z = nz; if (Math.abs(nz) > W) o.lv = 0; }
      else { const q = { x: nx, z: nz }; pushOut(q, .4, n); collide(this.seed, this.train.S, q, .35); pushSite(this.zn, q, .35); bound(this.zn, q, .4); if (hyp(q.x - nx, q.z - nz) > .05) { hit = 1; break; } o.x = nx; o.z = nz; }
      d += st; if (stop && d > .8) { const e = this.en.find(e => e.hp > 0 && !e.wt && e.st !== 8 && (e.lv === o.lv || e.lv === 3 || lvR(o.lv, e)) && hyp(ex(e, o.x) - o.x, e.z - o.z) < .55 + e.r); if (e) { hit = 2; break; } }
    } return { x: o.x, z: o.z, l: o.lv, d: Math.max(.3, d), hit };
  },
  // ---------- Клаус: раскрутил мешок и отпустил ----------
  sackT22(p, m) {
    const s = this.ST(p), t = s.spin - p.spin; if (t < .16) { p.sq22 = m; return; } p.sq22 = 0;   // нажали рано: мешок вылетит, как только раскрутится. Сам он вылетает в конце кружения
    let a = +m.a || 0, D = +m.d || 6; if (isFinite(m.tx) && isFinite(m.tz) && hyp(m.tx - p.x, m.tz - p.z) < 14) { a = Math.atan2(m.tz - p.z, m.tx - p.x); D = hyp(m.tx - p.x, m.tz - p.z); } const k = Math.min(1, t / 1.25), B = sak30(this.train.cars, this.train.pan, p.x, p.z, p.lv, a, D), q = { ...B, d: hyp(B.x - p.x, B.z - p.z) }; p.spin = 0; p.inv = Math.max(p.inv, .35);
    const d1 = .16 + q.d / 24, d2 = 0; this.ev({ t: 'sak22', n: p.n, x0: r2(p.x), z0: r2(p.z), x1: r2(q.x), z1: r2(q.z), x2: r2(B.x), z2: r2(B.z), l0: p.lv, l1: q.l, d1: r2(d1), d2, a: r2(a), k: r1(k) }); this.fx.push({ k: 'sak22', T: d1 + d2 + .3, t: 0, p, x0: p.x, z0: p.z, x1: q.x, z1: q.z, x2: B.x, z2: B.z, l0: p.lv, l: q.l, d1, d2, a, w: k, hs: new Set() });
  },
  sakF22(f, dt) {
    if (f.end) return; f.t += dt; const p = f.p, s = this.ST(p), u = Math.min(1, f.t / f.d1), x = f.x0 + (f.x1 - f.x0) * u, z = f.z0 + (f.z1 - f.z0) * u, l = u > .6 ? f.l : f.l0, P = s.dmg * (1 + .6 * f.w), ic = lv(p, 'x_bagice'); if (u < 1) for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || f.hs.has(e) || !(lvR(l, e) || e.lv === 3 || e.st === 7)) continue; const X = ex(e, x); if (hyp(X - x, e.z - z) > 1.05 + e.r) continue; f.hs.add(e); this.hurt(e, P * 1.9, p, f.a + (angd(Math.atan2(e.z - z, X - x), f.a) > 0 ? .5 : -.5), 4, 2); if (ic && e.hp > 0) this.freeze(e, p, 1.8); }
    if (f.t >= f.d1 + f.d2) { f.end = 1; f.T = 0; this.ev({ t: 'saX22', n: p.n, x: r1(f.x2), z: r1(f.z2), y: f.l, k: r1(f.w) }); this.pn = null; this.area(f.x2, f.z2, 2.5 + .5 * f.w, P * 2.5, p, 3.4, 3, f.l, ic ? e => this.freeze(e, p, 1.8) : null); if (lv(p, 'x_bagcoal')) for (let i = 0; i < 4; i++) { const b = i * 1.57 + R(); this.fire9(f.x2 + C(b) * 1.2, f.l ? cl(f.z2 + S(b) * 1.2, -1.8, 1.8) : f.z2 + S(b) * 1.2, f.l, p, 1.3, 2.4); } }
  },
  // ---------- Клаус: упряжка проносится по линии прицела ----------
  upr22(p, a, d) {
    const n = this.train.cars.length, l = p.lv; let x0, z0, x1, z1; const tx = p.x + C(a) * d, tz = p.z + S(a) * d;
    if (l) { a = C(a) >= 0 ? 0 : PI; const s = a ? -1 : 1, lo = rear(n) + .6, hi = l === 1 ? 4 : carX(roofFrom(this.train.cars)).x1 - .5; x0 = cl(p.x - s * 8, lo, hi); x1 = cl(p.x + s * UPR.fwd, lo, hi); z0 = z1 = 0; if (Math.abs(x1 - x0) < 7) x0 = cl(x1 - s * 12, lo, hi); }
    else { x0 = tx - C(a) * UPR.back; z0 = tz - S(a) * UPR.back; x1 = tx + C(a) * (UPR.fwd - 2); z1 = tz + S(a) * (UPR.fwd - 2); }
    const L = hyp(x1 - x0, z1 - z0); this.ev({ t: 'upr22', n: p.n, x0: r2(x0), z0: r2(z0), x1: r2(x1), z1: r2(z1), a: r2(a), l }); this.fx.push({ k: 'upr22', T: UPR.d + L / UPR.v + .4, t: -UPR.d, p, x0, z0, a, L, l, hs: new Set(), g: 1.4, gn: 0, dr: 0, ob: 0 });
  },
  overT(x, z) { return Math.abs(z) < W + .9 && x > rear(this.train.cars.length) - .8 && x < LOCO.x1 + .6; },
  upF22(f, dt) {
    f.t += dt; if (f.t < 0) return; const p = f.p, s = Math.min(f.L, f.t * UPR.v), c = C(f.a), n = S(f.a), K = K_(p), x = f.x0 + c * s, z = f.z0 + n * s, up = !f.l && this.overT(x, z);
    for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.ctl || f.hs.has(e)) continue; const X = ex(e, x) - x, Z = e.z - z, al = X * c + Z * n, pe = -X * n + Z * c; if (al > 1.4 + e.r || al < -5.5 || Math.abs(pe) > (f.l === 1 ? 2.2 : UPR.w) + e.r * .7) continue; if (!(e.lv === 3 || e.st === 7 || (f.l ? e.lv === f.l : up ? e.lv === 2 : !e.lv))) continue; f.hs.add(e); const b = big(e), cost = E[e.t].cost, mini = MINI.has(e.t), bs = BOSS.has(e.t), l3 = Math.min(2, e.lv), hx = e.x, hz = e.z; this.hurt(e, (b ? 20 : 15) * K, p, f.a + (pe > 0 ? .55 : -.55), 5.2, 3); if (e.hp > 0) { if (!b && e.st !== 12) { e.st = 4; e.stun = 1.5; } } else if (f.dr < 2 && !bs && R() < (mini ? .8 : cost >= 3 ? .2 : .08) && (l3 || !this.moving)) { f.dr++; this.drop10(this.luck(), hx, hz, l3, x, z); } }
    if (s < f.L && s - f.ob > 1.8) { f.ob = s; if (!f.l) this.hitObj(x, z, 1.4, 9 * K); }
    const G = lv(p, 'gifts'), gap = [2.9, 2.1, 1.6][Math.min(2, G)]; while (s < f.L - .5 && s > f.g) { const g = f.g; f.g += gap; const sd = f.gn++ % 2 ? 1 : -1, w = f.l ? .5 + R() * 1.1 : 1 + R() * 1.6, gx = f.x0 + c * g - n * sd * w, gz0 = f.z0 + n * g + c * sd * w, gz = f.l ? cl(gz0, -1.8, 1.8) : gz0, l = f.l ? this.on14(gx, gz, f.l) : 0; if (!f.l && this.overT(gx, gz)) continue; this.ev({ t: 'dar22', x0: r1(f.x0 + c * g), z0: r1(f.z0 + n * g), x: r1(gx), z: r1(gz), l, k: f.gn % 3 }); this.later(.95, () => { this.ev({ t: 'boom', x: r1(gx), z: r1(gz), r: 2.3, y: l, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(gx, gz, 2.4, 6.5 * K, p, 2, 3, l); }); if (lv(p, 'x_coalg')) this.fire9(gx, gz, l, p, 1.6, 3); }); }
  },
  // ---------- Крампус: мешок засасывает мелочь и выплёвывает снарядами ----------
  bagGo22(p) { p.mk = MK.suck; p.mkP = 0; p.mkL = []; p.mkC = .3; p.mkE = 0; p.mg = null; p.inv = Math.max(p.inv, .4); if (p.hold) this.dropPart(p); this.ev({ t: 'bag22', n: p.n }); },
  bagT22(p, dt) {
    if (!(p.mk > 0)) return; p.inv = Math.max(p.inv, .2); p.mg = null; p.mk -= dt; const K = K_(p), [mx, mz] = mouth22(p), l = p.lv; if (p.down || p.dead) return this.bagX22(p);
    if (!p.mkP) {
      const T0 = MK.suck - p.mk, pw = Math.min(1, T0 / .5); p.mkC -= dt; const tick = p.mkC <= 0; if (tick) p.mkC = .4;
      for (const e of this.en.slice()) {
        if (e.hp <= 0 || e.st === 8 || e.st === 12 || e.ctl || e.wt || e.hg && e.hg !== p && 0) continue; if (!(lvR(l, e) || e.lv === 3 || e.st === 7 || l === 2 && !e.lv && Math.abs(e.z) < W + 5)) continue; const X = ex(e, mx), dx = mx - X, dz = mz - e.z, d = hyp(dx, dz); if (d > MK.r + e.r) continue; const fr = Math.abs(angd(Math.atan2(e.z - p.z, X - p.x), p.a)); if (fr > 1.2 && d > 2.8 || d > 2.5 && !this.see(p, e)) continue;
        if (BOSS.has(e.t) || MINI.has(e.t)) { if (tick && d < 5.5 + e.r) this.hurt(e, 2.6 * K, p, p.a + PI, 0, 4); continue; }
        if (e.st === 7 || e.st === 9 || e.st === 10) { e.lv = 0; e.z = (Math.sign(e.z) || 1) * (W + 1.2); } if (e.lv === 3) e.lv = l; if (e.hg) this.unhug(e.hg);
        const hv = SMALL.has(e.t) ? 1 : .5, v = (3 + 10 * (1 - d / (MK.r + 1))) * pw * hv, u = Math.min(v * dt, Math.max(0, d - (SMALL.has(e.t) ? .2 : 1.1 + e.r))), sw = .45 * (1 - d / MK.r); e.st = 4; e.stun = Math.max(.4, SMALL.has(e.t) ? .4 : .6); e.pull = 0; e.flee = 0; e.dnT = 0; e.a = Math.atan2(-dz, -dx); e.vk = this.time + .15; const nx = e.x + (dx / (d || 1) - dz / (d || 1) * sw) * u, nz = e.z + (dz / (d || 1) + dx / (d || 1) * sw) * u; if (e.lv === 1) { moveIn(e, nx, nz, this.train.cars, true, 1); e.lv = 1; } else if (e.lv === 2) { e.x = nx; e.z = cl(nz, -2, 2); } else this.step9(e, nx, nz);
        if (d < (SMALL.has(e.t) ? 1.15 + e.r * .5 : 1.7 + e.r)) { if (SMALL.has(e.t) && p.mkL.length < MK.cap && !(e.load > 0 && e.t === T.sled)) { this.en.splice(this.en.indexOf(e), 1); p.mkL.push(e); this.ev({ t: 'gulp22', n: p.n, i: e.id, k: e.t, x: r1(X), z: r1(e.z), y: l, c: p.mkL.length }); } else if (tick) { this.hurt(e, 4.5 * K, p, p.a, .2, 0); this.ev({ t: 'bite22', x: r1(X), z: r1(e.z), y: l, n: p.n }); } }
      }
      for (const o of this.emb) if (o.lv === l) { const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz); if (d < 9 && d > .5) { o.x += dx / d * 7 * dt; o.z += dz / d * 7 * dt; } }
      if (p.mk <= 0) { const n = p.mkL.length; p.mkP = 1; p.mkN = Math.max(8, n + 3); p.mkC = MK.wait; p.mkI = 0; p.mk = MK.wait + p.mkN * MK.gap + .25; this.ev({ t: 'bagS22', n: p.n, c: n }); } return;
    }
    if ((p.mkC -= dt) <= 0 && p.mkI < p.mkN) { p.mkC += MK.gap; const i = p.mkI++, e = p.mkL.length ? p.mkL.shift() : null; this.spit22(p, e, mx, mz, i); } if (p.mk <= 0) this.bagX22(p);
  },
  spit22(p, e, x, z, i) {
    const a = p.a + (R() - .5) * .16, l = p.lv, D = cl((p.aimd ?? 7) - 1 + (R() - .5) * 1.4, 2.5, 13), q = this.path22(x, z, l, a, D, 1), d = r2(.06 + q.d / 21), K = K_(p); this.ev({ t: 'spit22', n: p.n, x0: r1(x), z0: r1(z), x: r1(q.x), z: r1(q.z), l0: l, l: q.l, d, k: e ? e.t : -1, i });
    this.later(d, () => { this.ev({ t: 'spX22', x: r1(q.x), z: r1(q.z), y: q.l, k: e ? e.t : -1 }); this.pn = null; this.quiet9(() => this.area(q.x, q.z, 1.85, (e ? 8.5 : 5) * K, p, 2.4, 2, q.l)); if (e) this.bagK22(e, p, q.x, q.z, q.l, a); });
  },
  bagK22(e, p, x, z, l, a) { e.x = x; e.z = z; e.lv = l; e.kx = e.kz = 0; e.db22 = 1; e.hp = 0; this.kill(e, p, a, 0, 9); },
  // мешок закрылся раньше времени: кто внутри, остаётся лежать рядом
  bagX22(p) { const L = p.mkL || []; p.mk = 0; p.mkP = 0; p.mkL = []; this.ev({ t: 'bagX22', n: p.n }); L.forEach((e, i) => this.bagK22(e, p, p.x + C(i) * 1.2, p.lv ? cl(p.z + S(i) * 1.2, -1.8, 1.8) : p.z + S(i) * 1.2, p.lv, i)); },
  // ---------- Шарманщик: враги пляшут парами и лупят друг друга в такт ----------
  dncGo22(p) {
    this.pn = null; const I = []; for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.st === 12 || e.ctl || e.wt || hyp(ex(e, p.x) - p.x, e.z - p.z) >= 14) continue; if (BOSS.has(e.t)) { e.frz = Math.max(e.frz, 1.6); continue; } if (e.hg) this.unhug(e.hg); if (e.st === 7 || e.st === 9 || e.st === 10) { e.lv = 0; e.z = (Math.sign(e.z) || 1) * (W + 1.3); } Object.assign(e, { st: 4, stun: DANCE, dnT: DANCE, dnQ: null, pull: 0, flee: 0, slp: 0 }); I.push(e.id); }
    this.fx = this.fx.filter(f => f.k !== 'dnc22' || f.p !== p); this.fx.push({ k: 'dnc22', T: DANCE, t: .5, p, b: 0 }); this.ev({ t: 'dnc22', n: p.n, x: r1(p.x), z: r1(p.z), l: p.lv, i: I });
  },
  dncF22(f, dt) {
    f.t -= dt; if (f.t > 0) return; f.t += BEAT; const L = this.en.filter(e => e.dnT > 0 && e.hp > 0), P = [], K = K_(f.p);
    for (const e of L) if (!e.dnQ || e.dnQ.hp <= 0 || !(e.dnQ.dnT > 0) || e.dnQ.lv !== e.lv) e.dnQ = null; for (const e of L) if (!e.dnQ) { let b = null, bd = 6.5; for (const q of L) if (q !== e && q.lv === e.lv) { const d = hyp(q.x - e.x, q.z - e.z) + (q.dnQ ? 2.5 : 0); if (d < bd) { bd = d; b = q; } } if (b) { e.dnQ = b; if (!b.dnQ) { b.dnQ = e; b.dnS = 1; e.dnS = 0; } else e.dnS = f.b % 2; } }
    for (const e of L) { const q = e.dnQ; if (!q || e.hp <= 0 || q.hp <= 0 || f.b % 2 !== (e.dnS || 0) || hyp(q.x - e.x, q.z - e.z) > e.r + q.r + 1.6) continue; P.push(e.id, q.id); this.hurt(q, ((MINI.has(q.t) ? .035 : .15) * q.mhp + 1.4) * K, f.p.on ? f.p : null, Math.atan2(q.z - e.z, q.x - e.x), .7, 2); } f.b++; this.ev({ t: 'bt22', b: f.b, p: P });
  },
  dance22(e, dt) {   // кружит вокруг напарника; без пары пляшет на месте
    e.dnT -= dt; e.st = 4; e.stun = Math.max(.05, e.dnT); if (e.dnT <= 0) { e.dnT = 0; e.st = 0; e.stun = 0; e.dnQ = null; return; } if (e.frz > 0) return; const q = e.dnQ; if (!q || q.hp <= 0) { e.a += dt * 5; return; } const cx = (e.x + q.x) / 2, cz = (e.z + q.z) / 2, d = hyp(e.x - q.x, e.z - q.z), r = (e.r + q.r + .5) / 2, a = Math.atan2(e.z - cz, e.x - cx) + (d < r * 3.4 ? 1.7 * dt : 0), k = Math.min(1, dt * (d > r * 3.4 ? 2.2 : 6)), nx = e.x + (cx + C(a) * r - e.x) * k, nz = e.z + (cz + S(a) * r - e.z) * k;
    if (e.lv === 1) { e.x = cl(nx, rear(this.train.cars.length) + .6, 3); e.z = cl(nz, -1.8, 1.8); } else if (e.lv === 3) { e.x = nx; e.z = nz; } else this.step9(e, nx, nz); e.a += angd(Math.atan2(q.z - e.z, q.x - e.x), e.a) * Math.min(1, dt * 9);
  },
  // ---------- Самоварщик: уголь в турель ----------
  stoke22(p, id) { const q = this.tur.find(q => q.id === id); if (!q || q.sn || !(p.coal > 0)) return; p.coal--; q.ht = HOTT; q.T = Math.min(20, q.T + 4); q.cd = Math.min(q.cd, .15); this.ev({ t: 'stk22', n: p.n, i: q.id, x: r1(q.x), z: r1(q.z), l: q.lv }); },
};
