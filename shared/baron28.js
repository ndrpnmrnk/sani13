// Барон Рулет, крупье. Лопатка сгребает врагов вбок в кучу, лента подарков ловит снаряды и летит веером, стальной шар из рулетки кружит вокруг. Подмешивается в Sim.
import { BOSS, MINI, FLY, E, T, lv } from './data.js'; import { W, IN, LOCO, moveIn, pushOut, lvR, rear } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t), angd = (a, b) => Math.atan2(S(a - b), C(a - b));
// лопатка: на какой угол и на какое расстояние сгребает, удар сверху; тасовка: секунд, радиус ленты, подарков, скорость, дальность; шар: секунд, скорость полёта; рулетка: перерыв защиты
export const BRN = { go: 1.15, side: .8, hp: 2.05, sr: 2.15, sd: 1.75, st: [.6, 1.1, 1.6], T: 2, rr: 2.1, n: [9, 12, 15], v: 15, far: 10, bT: [5, 6, 7], bv: 27, bL: .72, bd: 5, gd: 26, br: 3.3, bx: 14, back: 5 };
// шар: угол и расстояние от Барона через t секунд. Один счёт на сервере и на экране
export const orb28 = (t, b0, k = 0) => [b0 + 5.4 * t + .85 * t * t, .5 + Math.min(1, t * 2.4) * .65 + Math.min(3.1 + .35 * k, t * .62)];
export function at28(x, z, l, t, b0, k, n) { const [b, r] = orb28(t, b0, k), o = { x: x + C(b) * r, z: z + S(b) * r }; return [o.x, o.z, b]; }
// шар летает сквозь стены вагонов: снаружи катится по снегу, внутри по полу или по крыше
export const in28 = (x, z, n) => Math.abs(z) < W + .1 && x < LOCO.x1 + .6 && x > rear(n) - .2, lvl28 = (x, z, l, n) => in28(x, z, n) ? Math.max(1, l) : 0;
const can = e => !big(e) && !e.wt && !e.fake && !e.ctl && !e.pro && !e.gl && !e.ib && e.hp > 0 && e.st !== 8 && e.st !== 11 && e.st !== 12 && e.st !== 7 && e.st !== 9 && e.st !== 10 && e.lv < 3 && e.t !== T.lampa && e.t !== T.vesh && e.t !== T.vagon && e.t !== T.naryv && e.t !== T.man && e.t !== T.manb;
export const BN28 = {
  // ---------- лопатка: 0 влево, 1 вправо, 2 сверху ----------
  cmb28(p) { p.cb28 = this.time - (p.ct28 ?? -9) > BRN.go ? 0 : ((p.cb28 ?? 2) + 1) % 3; p.ct28 = this.time; return p.cb28 === 2 ? .6 : 1.25; },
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
  // ---------- тасовка: лента спереди, потом веер ----------
  dealGo28(p) { if (p.hold) this.dropPart(p); p.mg = null; p.dk28 = { t: 0, n: 0, h: .1 }; },
  // снаряд попал в ленту: подарок ложится в колоду
  deck28(q) { for (const p of this.act()) if (p.dk28 && !p.down && !p.dead && (p.lv === q.lv || q.k === 2 && p.lv)) { const x = q.x - p.x, z = q.z - p.z, d = hyp(x, z); if (d < BRN.rr && Math.abs(angd(Math.atan2(z, x), p.a)) < 1.35) { p.dk28.n = Math.min(6, p.dk28.n + 1); this.ev({ t: 'cat28', n: p.n, x: r1(q.x), z: r1(q.z), y: p.lv }); return true; } } return false; },
  dkT28(p, dt) {
    const o = p.dk28; if (!o) return; if (p.down || p.dead) { p.dk28 = null; return; } o.t += dt; p.mg = null;
    if (o.t < BRN.T) { if ((o.h -= dt) <= 0) { o.h = .28; this.pk = .15; for (const e of this.en.slice()) { const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z), b = Math.atan2(e.z - p.z, X - p.x); if (e.hp > 0 && e.st !== 8 && !e.gl && d < BRN.rr + e.r && Math.abs(angd(b, p.a)) < 1.35 && (lvR(p.lv, e) || e.lv === 3 && this.see(p, e))) this.hurt(e, 1.5 * K_(p), p, b, 1.1, 2); } this.pk = undefined; } return; }
    const N = BRN.n[lv(p, 'bdeck')] + o.n, a = p.a, w = Math.min(1.9, .62 + N * .062); p.dk28 = null; this.ev({ t: 'bfan28', n: p.n, a: r2(a), x: r2(p.x), z: r2(p.z), y: p.lv, c: N }); for (let i = 0; i < N; i++) { const b = a + (N > 1 ? (i / (N - 1) - .5) * w : 0); this.pr.push({ id: this.id(), k: 43, x: p.x + C(b) * .7, z: p.z + S(b) * .7, a: b, v: BRN.v, T: BRN.far / BRN.v, p, lv: p.lv, w: 2 }); }
  },
  box28(q, dt) {
    q.T -= dt; q.x += C(q.a) * q.v * dt; q.z += S(q.a) * q.v * dt; let dead = q.T <= 0 || !q.p.on; if (q.lv && Math.abs(q.z) > W + .1) q.lv = 0;
    if (!dead) for (const e of this.en.slice()) if (e.hp > 0 && e.st !== 8 && !e.gl && e !== q.o && (lvR(q.lv, e) || e.lv === 3 || e.st === 7 || q.lv === 2 && !e.lv) && hyp(ex(e, q.x) - q.x, e.z - q.z) < .5 + e.r) { this.pk = .35; const D = 3.1 * K_(q.p); this.ev({ t: 'gft28', x: r1(q.x), z: r1(q.z), y: q.lv, k: q.id % 4 }); this.hurt(e, D, q.p, q.a, 1.6, 2); if (e.hp > 0 && can(e)) { e.st = 4; e.stun = Math.max(e.stun || 0, .8); } if (lv(q.p, 'x_bzap') && e.hp > 0 && q.id % 2) this.arc(e, q.p, 2, D * .5); this.pk = undefined; if (--q.w <= 0) { dead = true; break; } q.o = e; break; }
    if (!dead) this.hitObj(q.x, q.z, .3, 2 * K_(q.p) * dt * 6); if (dead) { this.pr.splice(this.pr.indexOf(q), 1); if (q.w > 0) this.ev({ t: 'gft28', x: r1(q.x), z: r1(q.z), y: q.lv, k: q.id % 4 }); }
  },
  // ---------- стальной шар ----------
  ballGo28(p) { if (p.hold) this.dropPart(p); p.mg = null; const b = p.a + Math.PI; p.bl28 = { t: 0, b: r2(b), k: lv(p, 'bball'), h: new Map() }; this.ev({ t: 'bal28', n: p.n, b: r2(b), k: p.bl28.k }); },
  fire28(p, a, d = 7) { const o = p.bl28; if (!o || o.go || o.t < .45) return; const [x, z] = at28(p.x, p.z, p.lv, o.t, o.b, o.k, this.train.cars.length); let T = BRN.bL; { const X = p.x + C(a) * d, Z = p.z + S(a) * d; const D = hyp(X - x, Z - z); if (D > .6) a = Math.atan2(Z - z, X - x); T = cl(D / BRN.bv, .2, BRN.bL); } o.go = { x, z, a, t: 0, l: p.lv, T }; o.h.clear(); this.ev({ t: 'go28', n: p.n, x: r2(x), z: r2(z), a: r2(a), y: p.lv, T: r2(T) }); },
  hitB28(p, o, x, z, l, d, kb, gap) { for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.gl || !(e.lv === l || lvR(l, e) || e.lv === 3 || e.st === 7 || l === 2 && !e.lv) || (o.h.get(e.id) || 0) > this.time) continue; const X = ex(e, x), q = hyp(X - x, e.z - z); if (q > .9 + e.r) continue; o.h.set(e.id, this.time + gap); this.ev({ t: 'clk28', x: r1(x), z: r1(z), y: lvl28(x, z, l, this.train.cars.length) }); if (lv(p, 'x_bice') && !big(e)) this.freeze(e, p, 1.3); this.hurt(e, d, p, o.go ? o.go.a : Math.atan2(e.z - p.z, X - p.x), kb, 2); if (e.hp > 0 && can(e)) { e.st = 4; e.stun = Math.max(e.stun || 0, .5); } } this.hitObj(x, z, .4, d * .25); },
  blT28(p, dt) {
    const o = p.bl28; if (!o) return; if (p.down || p.dead) { p.bl28 = null; this.ev({ t: 'bke28', n: p.n }); return; } const n = this.train.cars.length; this.pk = .4;
    if (o.go) { const g = o.go; for (let i = 0; i < 3; i++) { g.t += dt / 3; g.x += C(g.a) * BRN.bv * dt / 3; g.z += S(g.a) * BRN.bv * dt / 3; this.hitB28(p, o, g.x, g.z, g.l, (BRN.gd + 3 * o.t) * K_(p), 2.4, 9); } if (g.t > g.T) { const l = lvl28(g.x, g.z, g.l, n); p.bl28 = null; this.pn = null; this.ev({ t: 'slm28', n: p.n, x: r2(g.x), z: r2(g.z), y: l, r: BRN.br, b: 1 }); this.thr31 = 1; this.area(g.x, g.z, BRN.br, BRN.bx * K_(p), p, 2.6, 3, l); if (g.l === 2 && l === 2) this.area(g.x, g.z, BRN.br, BRN.bx * K_(p) * .5, p, 2.6, 3, 1); this.thr31 = 0; this.ev({ t: 'bke28', n: p.n }); } }
    else { for (let i = 0; i < 3; i++) { o.t += dt / 3; if (o.t < .3) continue; const [x, z] = at28(p.x, p.z, p.lv, o.t, o.b, o.k, n); this.hitB28(p, o, x, z, p.lv, (BRN.bd + .5 * o.t) * K_(p), 1.5, .27); } if (o.t >= BRN.bT[o.k]) this.fire28(p, p.a); } this.pk = undefined;
  },
  baron28(p, dt) { if (p.hero !== 'baron') { p.dk28 = p.bl28 = null; return; } this.dkT28(p, dt); this.blT28(p, dt); },
  // рулетка закрывает спину: удар сзади раскручивает её и чуть заряжает ульту. Лента спереди вдвое смягчает удар
  roof28(p, a) { if (p.hero !== 'baron' || a === undefined || C(a - p.a) < .3 || (p.rb28 || 0) > this.time) return false; p.rb28 = this.time + BRN.back; p.inv = Math.max(p.inv, .35); if (!p.bl28) p.ult = Math.min(100, (p.ult || 0) + 3); this.ev({ t: 'blk28', n: p.n }); return true; },
};
