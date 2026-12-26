// Барон Рулет, крупье. Лопатка сгребает врагов вбок в кучу, стальной шар из рулетки кружит вокруг и заканчивает в огромной рулетке. Полёт рулетки: her31.js. Подмешивается в Sim.
import { BOSS, MINI, FLY, E, T, lv } from './data.js'; import { W, LOCO, moveIn, pushOut, lvR, rear } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t), angd = (a, b) => Math.atan2(S(a - b), C(a - b));
// лопатка: на какой угол и на какое расстояние сгребает, удар сверху; шар: секунд, скорость полёта, урон на круге и в броске; рулетка на земле: секунд, откуда затягивает, радиус и урон выигрыша; back: перерыв защиты спины
export const BRN = { go: 1.15, side: .8, hp: 2.05, sr: 2.5, sd: 2.3, st: [.7, 1.2, 1.7], bT: [5, 6, 7], bv: 27, bL: .72, bd: 6.5, gd: 30, jT: 1.15, jr: 5.6, br: 4.6, bx: 30, back: 5 };
// шар: угол и расстояние от Барона через t секунд. Один счёт на сервере и на экране
export const orb28 = (t, b0, k = 0) => [b0 + 5.4 * t + .62 * t * t, .7 + Math.min(1, t * 2.4) * .8 + Math.min(3.7 + .35 * k, t * .95)];
export function at28(x, z, l, t, b0, k, n) { const [b, r] = orb28(t, b0, k), o = { x: x + C(b) * r, z: z + S(b) * r }; return [o.x, o.z, b]; }
// шар летает сквозь стены вагонов: снаружи катится по снегу, внутри по полу или по крыше
export const in28 = (x, z, n) => Math.abs(z) < W + .1 && x < LOCO.x1 + .6 && x > rear(n) - .2, lvl28 = (x, z, l, n) => in28(x, z, n) ? Math.max(1, l) : 0;
export const can = e => !big(e) && !e.wt && !e.fake && !e.ctl && !e.pro && !e.gl && !e.ib && e.hp > 0 && e.st !== 8 && e.st !== 11 && e.st !== 12 && e.st !== 7 && e.st !== 9 && e.st !== 10 && e.lv < 3 && e.t !== T.lampa && e.t !== T.vesh && e.t !== T.vagon && e.t !== T.naryv && e.t !== T.man && e.t !== T.manb;
export const BN28 = {
  // ---------- лопатка: 0 влево, 1 вправо, 2 сверху ----------
  cmb28(p) { p.cb28 = this.time - (p.ct28 ?? -9) > BRN.go ? 0 : ((p.cb28 ?? 2) + 1) % 3; p.ct28 = this.time; return p.cb28 === 2 ? .7 : 1.35; },
  rake28(p, a, dmg, hits) {
    const i = p.cb28, L = []; for (const id of hits) { const e = this.en.find(q => q.id === id); if (e && can(e) && (e.lv === p.lv || lvR(p.lv, e))) L.push(e); }
    if (i < 2) {
      const ta = a + (i ? .1 : -BRN.side), hx = p.x + C(ta) * BRN.hp, hz = p.z + S(ta) * BRN.hp; let n = 0;
      for (const e of L) { const k = E[e.t].r > .65 ? .55 : 1, d = hyp(e.x - p.x, e.z - p.z), r = d + (BRN.hp - d) * .6; let x = p.x + C(ta) * r, z = p.z + S(ta) * r; const w = { x: e.x, z: e.z, r: e.r, t: e.t, lv: e.lv }; x = e.x + (x - e.x) * k; z = e.z + (z - e.z) * k; let wall = 0; if (e.lv === 1) { for (let q = 1; q <= 4; q++) moveIn(w, e.x + (x - e.x) * q / 4, e.z + (z - e.z) * q / 4, this.train.cars, this.moving, 1); if (hyp(w.x - x, w.z - z) > .15) wall = 1; w.lv = 1; } else { w.x = x; w.z = e.lv === 2 ? cl(z, -W + .25, W - .25) : z; if (!e.lv) { pushOut(w, e.r * .7, this.train.cars.length); if (hyp(w.x - x, w.z - z) > .15) wall = 1; } } e.px = w.x; e.pz = w.z; e.pull = .22; e.kx = e.kz = 0; e.st = 4; e.stun = Math.max(e.stun || 0, .45); e.cd = Math.max(e.cd || 0, .5); e.wl28 = wall; n++; }
      // столкнулись друг с другом или со стеной: урон ещё раз
      if (n) this.later(.14, () => { let c = 0; this.pk = .2; for (const e of L) if (e.hp > 0 && (e.wl28 || L.some(q => q !== e && q.hp > 0 && hyp(q.px - e.px, q.pz - e.pz) < q.r + e.r + .45))) { c++; this.hurt(e, dmg * .7, p, a, 0, 2); } this.pk = undefined; if (c) this.ev({ t: 'bmp28', x: r1(hx), z: r1(hz), y: p.lv, c }); });
    } else {
      const k = lv(p, 'brake'), x = p.x + C(a) * 1.95, z = p.lv ? cl(p.z + S(a) * 1.95, -W + .4, W - .4) : p.z + S(a) * 1.95, r = BRN.sr + .3 * k, l = p.lv, f = lv(p, 'x_bhot'); this.later(.1, () => { if (p.down || p.dead) return; this.ev({ t: 'slm28', n: p.n, x: r2(x), z: r2(z), y: l, r: r1(r) }); this.pn = null; this.pk = .4; this.thr31 = 1; this.area(x, z, r, dmg * BRN.sd, p, .7, 2, l, e => { if (f) this.ignite(e, p); }); this.thr31 = 0; for (const e of this.en) if (can(e) && (e.lv === l || lvR(l, e)) && hyp(ex(e, x) - x, e.z - z) < r + e.r) { e.st = 4; e.stun = Math.max(e.stun || 0, BRN.st[k]); } this.pk = undefined; });
    }
  },

  // ---------- стальной шар ----------
  ballGo28(p) { if (p.hold) this.dropPart(p); p.mg = null; const b = p.a + Math.PI; p.bl28 = { t: 0, b: r2(b), k: lv(p, 'bball'), h: new Map() }; this.ev({ t: 'bal28', n: p.n, b: r2(b), k: p.bl28.k }); },
  fire28(p, a, d = 7) { const o = p.bl28; if (!o || o.go || o.jk || o.t < .45) return; const [x, z] = at28(p.x, p.z, p.lv, o.t, o.b, o.k, this.train.cars.length); let T = BRN.bL; { const X = p.x + C(a) * d, Z = p.z + S(a) * d; const D = hyp(X - x, Z - z); if (D > .6) a = Math.atan2(Z - z, X - x); T = cl(D / BRN.bv, .2, BRN.bL); } o.go = { x, z, a, t: 0, l: p.lv, T }; o.h.clear(); this.ev({ t: 'go28', n: p.n, x: r2(x), z: r2(z), a: r2(a), y: p.lv, T: r2(T) }); },
  hitB28(p, o, x, z, l0, d, kb, gap) { const l = lvl28(x, z, l0, this.train.cars.length); for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.gl || !(e.lv === l || lvR(l, e) || e.lv === 3 || e.st === 7 || e.st === 9 || e.st === 10) || (o.h.get(e.id) || 0) > this.time) continue; const X = ex(e, x), q = hyp(X - x, e.z - z); if (q > 1.05 + e.r) continue; o.h.set(e.id, this.time + gap); this.ev({ t: 'clk28', x: r1(x), z: r1(z), y: l }); if (lv(p, 'x_bice') && !big(e)) this.freeze(e, p, 1.3); this.hurt(e, d, p, o.go ? o.go.a : Math.atan2(e.z - p.z, X - p.x), kb, 2); if (e.hp > 0 && can(e)) { e.st = 4; e.stun = Math.max(e.stun || 0, .5); } } this.hitObj(x, z, .4, d * .25); },
  blT28(p, dt) {
    const o = p.bl28; if (!o) return; if (p.down || p.dead) { p.bl28 = null; this.ev({ t: 'bke28', n: p.n }); return; } const n = this.train.cars.length; this.pk = .4;
    if (o.jk) return this.jkT31(p, o, dt); if (o.go) { const g = o.go; for (let i = 0; i < 3; i++) { g.t += dt / 3; g.x += C(g.a) * BRN.bv * dt / 3; g.z += S(g.a) * BRN.bv * dt / 3; this.hitB28(p, o, g.x, g.z, g.l, (BRN.gd + 3 * o.t) * K_(p), 2.4, 9); } if (g.t > g.T) { const l = lvl28(g.x, g.z, g.l, n); o.go = null; o.jk = { x: g.x, z: l ? cl(g.z, -1.4, 1.4) : g.z, l, t: 0, tk: 0 }; this.ev({ t: 'bj28', n: p.n, x: r2(o.jk.x), z: r2(o.jk.z), y: l }); } }
    else { for (let i = 0; i < 3; i++) { o.t += dt / 3; if (o.t < .3) continue; const [x, z] = at28(p.x, p.z, p.lv, o.t, o.b, o.k, n); this.hitB28(p, o, x, z, p.lv, (BRN.bd + .5 * o.t) * K_(p), 1.5, .27); } if (o.t >= BRN.bT[o.k]) this.fire28(p, p.a); } this.pk = undefined;
  },
  // шар закатился в огромную рулетку: она затягивает всех к себе, шарик замедляется, выигрыш рвёт стол
  jkT31(p, o, dt) {
    const j = o.jk; j.t += dt; for (const e of this.en) { if (!can(e) || !(lvR(j.l, e) || e.lv === j.l)) continue; const X = ex(e, j.x), dx = j.x - X, dz = j.z - e.z, d = hyp(dx, dz) || 1; if (d > BRN.jr + e.r || d < .5) continue; const v = 6.5 * (1.1 - .6 * d / BRN.jr) * dt, nx = e.x + (dx / d - dz / d * .6) * v, nz = e.z + (dz / d + dx / d * .6) * v; e.st = 4; e.stun = Math.max(e.stun || 0, .3); if (e.lv === 1) { moveIn(e, nx, nz, this.train.cars, true, 1); e.lv = 1; } else if (e.lv === 2) { e.x = nx; e.z = cl(nz, -2, 2); } else this.step9(e, nx, nz); }
    if ((j.tk -= dt) <= 0) { j.tk = .2; this.pk = .15; this.pn = null; this.quiet9(() => this.area(j.x, j.z, 3, 2.2 * K_(p), p, 0, 2, j.l)); } this.pk = undefined; if (j.t >= BRN.jT) { p.bl28 = null; this.jack31(p, j.x, j.z, j.l, BRN.br, BRN.bx * K_(p)); this.ev({ t: 'bke28', n: p.n }); }
  },
  baron28(p, dt) { if (p.hero !== 'baron') { p.bl28 = null; return; } this.blT28(p, dt); },
  // рулетка закрывает спину: удар сзади раскручивает её и чуть заряжает ульту
  roof28(p, a) { if (p.hero !== 'baron' || a === undefined || C(a - p.a) < .3 || (p.rb28 || 0) > this.time) return false; p.rb28 = this.time + BRN.back; p.inv = Math.max(p.inv, .35); if (!p.bl28) p.ult = Math.min(100, (p.ult || 0) + 3); this.ev({ t: 'blk28', n: p.n }); return true; },
};
