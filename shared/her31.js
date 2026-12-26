// 10.1: Крампус собирает врагов в связку, крутит её вокруг себя и бьёт об землю. Барон запускает рулетку со спины: она скачет от врага к врагу. Подмешивается в Sim.
import { BOSS, MINI, T, lv } from './data.js'; import { W, IN, LOCO, rear, moveIn, pushOut, lvR, canHit } from './train.js'; import { ex } from './use.js'; import { lvl28 } from './baron28.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t), angd = (a, b) => Math.atan2(S(a - b), C(a - b));
// связка: дальность и ширина броска, сколько крюков, когда долетают, когда стянуло, сколько крутит, как быстро, радиус, полёт до удара
export const KR = { r: [10, 12.5, 14.5], w: 1.15, n: [6, 7, 8], fly: .24, pull: .56, end: 1.62, v: 11.5, rad: 2.35, slam: .24, sr: 2.9 };
// рулетка: скорость, ударов, секунд полёта, радиус; остановлена: секунд, откуда затягивает
export const WH = { v: 17, n: [8, 10, 12], T: 3.2, R: 1, sT: 1.5, sr: 4.8, br: 3.4, back: 24 };
const soft = e => !big(e) && !e.wt && !e.fake && !e.ctl && !e.pro && !e.gl && e.hp > 0 && e.st !== 8 && e.t !== T.lampa && e.t !== T.vesh && e.t !== T.vagon && e.t !== T.naryv && e.t !== T.man && e.t !== T.manb;
export const HR31 = {
  // ---------- Крампус: связка ----------
  krGo31(p, a) {
    const k = lv(p, 'hook'), L = []; for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.ctl || e.wt || e.gl || e.pro) continue; const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z); if (d > KR.r[k] + e.r || Math.abs(angd(Math.atan2(e.z - p.z, X - p.x), a)) > KR.w && d > 2.6 || !this.see(p, e)) continue; L.push([d, e]); }
    L.sort((u, v) => u[0] - v[0]); if (p.hold) this.dropPart(p); p.mg = null; p.kr31 = { t: 0, ph: 0, a, b: a, L: L.slice(0, KR.n[k]).map(q => q[1]), h: new Map(), rg: KR.r[k] }; p.inv = Math.max(p.inv, .3); this.ev({ t: 'kr31', n: p.n, a: r2(a), i: p.kr31.L.map(e => e.id), r: KR.r[k] });
  },
  krT31(p, dt) {
    const o = p.kr31; if (!o) return; if (p.hero !== 'kramp' || p.down || p.dead) { p.kr31 = null; this.ev({ t: 'krX31', n: p.n }); return; } o.t += dt; p.mg = null; const s = this.ST(p), D = s.dmg;
    if (o.ph === 0) {
      if (o.t < KR.fly) return; o.ph = 1; const B = []; this.pk = .5;
      for (const e of o.L) { if (e.hp <= 0) continue; const X = ex(e, p.x), a = Math.atan2(e.z - p.z, X - p.x), g = soft(e) && !e.ib; if (e.ib) this.icBrk(e, a); this.hurt(e, D * (g ? 1.1 : 3.4) * (lv(p, 'x_hell') && e.brn > 0 ? 1.6 : 1), p, a + Math.PI, 0, 0); this.hook9(p, e); if (e.hp <= 0) continue; if (!g) { if (MINI.has(e.t)) { e.st = 4; e.stun = Math.max(e.stun || 0, .7); } o.bg = 1; o.tg = (o.tg || []).concat(e); continue; } if (e.hg) this.unhug(e.hg); if (e.lv === 3) e.lv = p.lv; if (e.st === 7 || e.st === 9 || e.st === 10) { e.lv = p.lv; e.at = null; } e.pull = 0; e.flee = 0; e.dnT = 0; e.slp = 0; e.x0 = e.x; e.z0 = e.z; B.push(e); }
      this.pk = undefined; o.B = B; this.ev({ t: 'krB31', n: p.n, i: B.map(e => e.id), g: (o.tg || []).map(e => e.id) }); if (!B.length && !o.tg) { p.kr31 = null; p.aT = Math.min(p.aT, 2); this.ev({ t: 'krX31', n: p.n }); } return;
    }
    p.inv = Math.max(p.inv, .15); const B = o.B = o.B.filter(e => e.hp > 0 && this.en.includes(e)), n = B.length, u = cl((o.t - KR.fly) / (KR.pull - KR.fly), 0, 1);
    // кого не сдвинуть, тех крюки рвут рывками
    if (o.tg && (o.tk = (o.tk || .2) - dt) <= 0) { o.tk = .32; this.pk = .3; for (const e of o.tg) if (e.hp > 0 && o.t < KR.end) { this.hurt(e, D * 1.5, p, Math.atan2(p.z - e.z, p.x - ex(e, p.x)), 0, 0); this.ev({ t: 'krY31', n: p.n, i: e.id, x: r1(ex(e, p.x)), z: r1(e.z), y: e.lv }); } this.pk = undefined; }
    if (o.ph === 1) {
      o.b += KR.v * u * dt * (o.b > 0 ? 1 : 1); const rad = KR.rad + .08 * n; B.forEach((e, i) => { const b = o.b + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .3, q = rad + (i % 3) * .28; let x = p.x + C(b) * q, z = p.z + S(b) * q; if (p.lv) z = cl(z, -1.95, 1.95); if (p.lv === 1) x = cl(x, rear(this.train.cars.length) + .4, 4.2); const k = u < 1 ? 1 - Math.exp(-dt * (6 + 16 * u)) : 1; e.x += (x - e.x) * k; e.z += (z - e.z) * k; e.lv = p.lv; e.st = 4; e.stun = .3; e.a = b + Math.PI; e.kx = e.kz = 0; e.cd = Math.max(e.cd || 0, .5); });
      if (u >= 1 && n) { this.pk = .3; for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.gl || B.includes(e) || (o.h.get(e.id) || 0) > this.time || !(lvR(p.lv, e) || e.lv === 3 || e.st === 7)) continue; const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z); if (d > rad + .9 + e.r || d < rad - 1.6 - e.r) continue; if (Math.abs(angd(Math.atan2(e.z - p.z, X - p.x), o.b)) > .5 + .12 * n) continue; o.h.set(e.id, this.time + .4); this.hurt(e, D * 1.4, p, o.b + 1.57, 2.6, 2); this.ev({ t: 'krH31', x: r1(X), z: r1(e.z), y: e.lv }); } this.pk = undefined; }
      if (o.t >= KR.end || !n && o.t > .95) { if (!n) { p.kr31 = null; this.ev({ t: 'krX31', n: p.n }); return; } this.krUp31(p); } return;
    }
    // связка летит туда, куда смотрит прицел, и бьёт об землю
    const w = cl((o.t - o.t0) / KR.slam, 0, 1); for (const e of B) { e.x = e.x0 + (o.x + (e.ox || 0) - e.x0) * w; e.z = e.z0 + (o.z + (e.oz || 0) - e.z0) * w; e.lv = w > .6 ? o.l : p.lv; e.st = 4; e.stun = .4; }
    if (w >= 1) {
      p.kr31 = null; this.pn = null; this.ev({ t: 'krS31', n: p.n, x: r2(o.x), z: r2(o.z), y: o.l, c: n }); this.pk = .5; for (const e of B) { e.stun = 1.3; this.hurt(e, D * (3.6 + .25 * n), p, o.a, 0, 2); } const G = new Set(B); this.thr31 = 1; this.quiet9(() => { for (const e of this.en.slice()) { if (G.has(e) || e.hp <= 0 || e.st === 8 || !(lvR(o.l, e) || e.lv === 3 || e.st === 7)) continue; const X = ex(e, o.x), d = hyp(X - o.x, e.z - o.z); if (d > KR.sr + e.r) continue; this.hurt(e, D * (2.4 + .3 * n), p, Math.atan2(e.z - o.z, X - o.x), 3, 2); if (e.hp > 0 && soft(e)) { e.st = 4; e.stun = 1; } } }); this.thr31 = 0; this.hitObj(o.x, o.z, KR.sr, D * 3); this.pk = undefined;
    }
  },
  // бросить связку раньше: ещё раз ПКМ или ЛКМ
  krUp31(p, a) {
    const o = p.kr31; if (!o || o.ph !== 1 || o.t < KR.pull) return; o.ph = 2; o.t0 = o.t; o.a = a ?? p.a; const D = cl(p.aimd ?? 4, 2, 7.5), [x, z, l] = this.aimAt(p, o.a, D); o.l = p.lv === 1 ? 1 : l; o.x = o.l === 1 ? cl(x, rear(this.train.cars.length) + .6, 4) : x; o.z = o.l ? cl(z, -1.7, 1.7) : z; o.B.forEach((e, i) => { e.x0 = e.x; e.z0 = e.z; const b = i * 2.4, r = i ? .35 + .1 * i : 0; e.ox = C(b) * r; e.oz = S(b) * r; }); this.ev({ t: 'krU31', n: p.n, x: r2(o.x), z: r2(o.z), y: l });
  },
  // ---------- Барон: рулетка летит со спины ----------
  whOf31(p) { return this.pr.find(q => q.k === 44 && q.p === p); },
  whGo31(p, a) { if (p.hold) this.dropPart(p); const q = { id: this.id(), k: 44, x: p.x + C(a) * .9, z: p.z + S(a) * .9, a, v: WH.v, t: 0, ph: 0, lv: p.lv, p, h: new Map(), n: WH.n[lv(p, 'bdeck')], c: 0 }; if (q.lv) q.z = cl(q.z, -1.9, 1.9); this.pr.push(q); this.ev({ t: 'wh31', n: p.n, i: q.id, a: r2(a) }); },
  whStop31(q) { if (q.ph || q.t < .18) return; q.ph = 1; q.t = 0; q.v = 0; q.tk = 0; const l = lvl28(q.x, q.z, q.lv, this.train.cars.length); q.lv = l; if (l) q.z = cl(q.z, -1.5, 1.5); this.ev({ t: 'whS31', i: q.id, x: r2(q.x), z: r2(q.z), y: l }); },
  whT31(q, dt) {
    const p = q.p, s = this.ST(p), n = this.train.cars.length; q.t += dt; if (!p.on || p.dead || p.hero !== 'baron') { this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'whB31', n: p.n, i: q.id }); return; }
    if (q.ph === 0) {
      let g = null, gd = 9.5; for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.gl || e.ctl || (q.h.get(e.id) || 0) > this.time) continue; const X = ex(e, q.x), d = hyp(X - q.x, e.z - q.z) + (q.lb === e.id ? 4 : 0); if (d < gd && canHit(q.lv, e.lv, true)) { gd = d; g = e; } }
      if (g && (q.c || q.t > .12 || gd < 5)) { const X = ex(g, q.x), b = Math.atan2(g.z - q.z, X - q.x); q.a += cl(angd(b, q.a), -dt * 13, dt * 13); if (gd < 2.6) { q.a = b; if (g.lv < 3) q.lv = g.lv; } } else if (q.c && !g) q.idle = (q.idle || 0) + dt;
      for (let i = 0; i < 2; i++) { q.x += C(q.a) * q.v * dt / 2; q.z += S(q.a) * q.v * dt / 2; if (Math.abs(q.z) > W + .3 || q.x > LOCO.x1 + .6 || q.x < rear(n) - .3) q.lv = 0; else if (!q.lv && Math.abs(q.z) < W) q.lv = 2;
        for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.gl || (q.h.get(e.id) || 0) > this.time || !(lvR(q.lv, e) || e.lv === 3 || e.st === 7 || e.lv === q.lv)) continue; const X = ex(e, q.x); if (hyp(X - q.x, e.z - q.z) > WH.R + e.r) continue; q.h.set(e.id, this.time + .5); q.lb = e.id; q.idle = 0; q.c++; this.pk = .45; const x = X, z = e.z, l = Math.min(2, e.lv); this.hurt(e, s.dmg * 2.1, p, q.a, 1.8, 2); if (e.hp > 0 && soft(e)) { e.st = 4; e.stun = Math.max(e.stun || 0, .7); } if (lv(p, 'x_bzap') && e.hp > 0) this.arc(e, p, 2, s.dmg); this.pk = undefined; this.ev({ t: 'whH31', i: q.id, n: p.n, x: r2(x), z: r2(z), y: l, k: q.c % 3 }); this.later(.62, () => { this.ev({ t: 'whG31', x: r2(x), z: r2(z), y: l, k: q.c % 3 }); this.pn = null; this.quiet9(() => this.area(x, z, 1.7, s.dmg * 1.1, p, 1.2, 2, l)); }); if (q.c >= q.n) break; } if (q.c >= q.n) break; }
      this.hitObj(q.x, q.z, .8, s.dmg * dt * 5); if (q.c >= q.n || q.t > WH.T || (q.idle || 0) > .35 || !q.c && q.t > .75) { q.ph = 2; q.t = 0; } return;
    }
    if (q.ph === 1) {   // упала плашмя: крутится и затягивает, потом шарик падает в гнездо и ставка срабатывает
      const u = q.t / WH.sT; for (const e of this.en) { if (!soft(e) || !(lvR(q.lv, e) || e.lv === q.lv)) continue; const X = ex(e, q.x), dx = q.x - X, dz = q.z - e.z, d = hyp(dx, dz) || 1; if (d > WH.sr + e.r || d < .5) continue; const v = 5.4 * (1 - .5 * d / WH.sr) * dt, nx = e.x + (dx / d - dz / d * .5) * v, nz = e.z + (dz / d + dx / d * .5) * v; e.st = 4; e.stun = Math.max(e.stun || 0, .25); if (e.lv === 1) { moveIn(e, nx, nz, this.train.cars, true, 1); e.lv = 1; } else if (e.lv === 2) { e.x = nx; e.z = cl(nz, -2, 2); } else this.step9(e, nx, nz); }
      if ((q.tk -= dt) <= 0) { q.tk = .25; this.pk = .15; this.pn = null; this.quiet9(() => this.area(q.x, q.z, 2.1, s.dmg * .6, p, 0, 2, q.lv)); this.pk = undefined; } if (u >= 1) { q.ph = 2; q.t = 0; this.jack31(p, q.x, q.z, q.lv, WH.br, s.dmg * 5.5); } return;
    }
    const dx = p.x - q.x, dz = p.z - q.z, d = hyp(dx, dz); q.a = Math.atan2(dz, dx); q.v = WH.back; const m = Math.min(d, q.v * dt); q.x += dx / (d || 1) * m; q.z += dz / (d || 1) * m; if (d < 3) q.lv = p.lv; else if (Math.abs(q.z) > W + .3) q.lv = 0; else if (!q.lv) q.lv = 2; if (d < .7 || q.t > 3) { this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'whB31', n: p.n, i: q.id }); }
  },
  // выигрыш: взрыв и подарки во все стороны
  jack31(p, x, z, l, r, d) { this.ev({ t: 'jk31', n: p.n, x: r2(x), z: r2(z), y: l, r: r1(r) }); this.pn = null; this.pk = .5; this.thr31 = 1; this.area(x, z, r, d, p, 3, 3, l); if (l === 2) this.area(x, z, r, d * .5, p, 2, 3, 1); this.thr31 = 0; this.pk = undefined; },
};
