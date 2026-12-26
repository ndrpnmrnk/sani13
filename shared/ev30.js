// События 10.0: вагонетка, на которой едут верхом; машина на конвейере; тёмный тоннель с фонарями в вагонах; мост без гибели всего поезда; взрыв котла только от перегрева;
// абордаж с лестницами, вор звезды, засада на рынке. Подмешивается в Sim последним и заменяет прежние правила
import { T, E, BOSS, MINI, FLY, RIDEB, nutK, trainK, lv } from './data.js'; import { W, FURN, TREE, TRX, carC, carX, rear, carAt, closed, panelsOf, moveIn, setTail, tailX, roofX, roofFrom } from './train.js'; import { cartPath, BELT, fitZ, extend } from './route.js'; import { MOST, TUN } from './ways13.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pick = a => a[R() * a.length | 0], angd = (a, b) => Math.atan2(S(a - b), C(a - b));
export const OV30 = { hot: 88, up: 23, dn: 9 };   // с какого жара котёл перегревается, за сколько секунд доходит до взрыва и остывает
export const SEAT = [[-.15, 0], [-.95, 0]], CART = { v: 4.7, up: 3.5, max: 2 };
// что можно сделать на E в новых событиях
export const pick30 = (w, p) => {
  if (p.mg || p.down || p.carry || p.hold) return null; const o = w.obj, on = o && !o.done;
  if (on && o.k === 'cart' && !p.lv && w.players.filter(q => q.cn === 3).length < CART.max && hyp(o.nests[0].x - p.x, o.nests[0].z - p.z) < 2.5) return { k: 'cart30' };
  if (on && o.k === 'tun' && p.lv === 1) { let b = -1, bd = 1.9; o.parts.forEach((q, i) => { const d = hyp(q.x - p.x, p.z * .5); if (!q.s && d < bd) { bd = d; b = i; } }); if (b >= 0) return { k: 'lamp30', i: b }; }
  if (w.ov30 > .3 && p.lv === 1 && !(p.coal > 0) && (w.phase === 'ride' || w.phase === 'stop') && hyp(p.x - FURN.x, p.z - FURN.z) < 1.9 && !(on && o.k === 'fin')) return { k: 'klap30' };
  if (w.phase === 'boss' && w.pr && !p.lv && p.coal > 0) for (const q of w.pr) if (q.k === 34 && hyp(q.x - p.x, q.z - p.z) < 1.9) return { k: 'flare30', q };
  return null;
};
export const EV30 = {
  press30(p, u) {
    const o = this.obj; if (u.k === 'cart30') { p.cn = 3; p.mg = null; p.lp = 0; this.ev({ t: 'cart30', n: p.n, s: 1 }); return true; } if (u.k === 'off30') { this.off30(p); return true; }
    if (u.k === 'flare30') { const q = this.pr.find(q => q.k === 34 && hyp(q.x - p.x, q.z - p.z) < 2.2); if (q && !(q.fl > this.time)) { p.coal--; this.flare30(q, p); } return true; } return false;
  },
  off30(p) { const q = this.obj?.nests?.[0]; p.cn = 0; p.lv = 0; if (q) { p.z = cl(q.z + (q.z > 7 ? -1.5 : 1.5), -9, 9); p.x = q.x; } p.swT = this.time + .4; this.ev({ t: 'cart30', n: p.n, s: 0 }); this.ev({ t: 'lv', n: p.n, l: 0, x: r2(p.x), z: r2(p.z) }); },
  hold30(p, u, dt) {   // держать E: зажечь фонарь, стравить пар
    p.use = true; const d = u.k === 'lamp30' ? .7 : .9; p.prog = Math.min(1, (p.prog || 0) + dt / d); if (p.prog < 1) return; p.prog = 0;
    if (u.k === 'lamp30') { const q = this.obj?.parts?.[u.i]; if (!q || q.s) return; q.s = 1; this.ev({ t: 'lamp30', i: u.i, x: r1(q.x), s: 1, n: p.n }); for (const e of this.en) if (e.lv === 1 && Math.abs(e.x - q.x) < 5) this.daze18(e, 1.7); }
    if (u.k === 'klap30') { this.ov30 = 0; this.ovS = 0; this.train.heat = Math.min(this.train.heat, 72); this.ev({ t: 'klap30', n: p.n }); this.quiet9(() => { for (const e of this.en.slice()) if (e.hp > 0 && !e.lv && e.x > -7 && e.x < 9 && Math.abs(e.z) < 7) this.hurt(e, 6, p, Math.sign(e.z) * 1.57, 4, 4); }); }
  },
  // ---------- перегрев: котёл рвёт, только если долго держать слишком сильный жар ----------
  heat30(dt) {
    const t = this.train, o = this.obj, was = this.ov30 || 0; if (this.phase === 'lobby' || this.phase === 'station' || this.phase === 'tut' || this.leg < 2 || o?.k === 'fin' || o?.k === 'boil') { this.ov30 = 0; this.ovS = 0; } else if (this.inc?.k === 'boil') this.ov30 = 1;
    else { this.ov30 = cl(was + (t.heat > OV30.hot && this.phase === 'ride' && !(this.cut > 0) ? dt / OV30.up : -dt / OV30.dn), 0, 1); if (this.ov30 >= 1) this.blow30(); }
    if ((this.ovT = (this.ovT || 0) - dt) <= 0) { this.ovT = .4; if (Math.abs((this.ovL || 0) - this.ov30) > .02 || !this.ov30 && this.ovL) { this.ovL = this.ov30; this.ev({ t: 'ov30', v: r2(this.ov30) }); } }
    const s = this.ov30 > .72 ? 2 : this.ov30 > .34 ? 1 : 0; if (s > (this.ovS || 0)) this.ev({ t: 'ovs30', s }); this.ovS = s;
  },
  blow30() {
    const t = this.train; if (!this.obj && !this.inc && !this.boss && !this.boil30 && this.node.s - t.S > 95 && !(this.node.t === 'boss' && RIDEB.has(this.node.k))) { this.room30(272); this.force = 'boil'; this.incN = -1; this.wantEv = 0; this.plan(); if (this.inc) { this.boil30 = 1; t.heat = Math.min(t.heat, 86); return; } }
    // доехать до мастерской негде: паром выбивает заслонку, и жар падает
    this.ov30 = 0; this.ovS = 0; t.heat = 38; this.ev({ t: 'blast', x: 1.4, z: 0 }); this.ev({ t: 'klap30', n: -1 }); t.hp = Math.max(4, t.hp - 5); for (const p of this.up()) if (p.lv === 1 && p.x > -4) this.hitP(p, .75, Math.PI);
  },
  // событию нужно место: станция отодвигается, пока её ещё не видно
  room30(m) { if (this.node.s - this.train.S < 75) return; while (this.node.s - this.train.S < m) { extend(this.seed, this.ni, this.train.S, 60); this.log.push(['x', this.ni, this.train.S]); this.ev({ t: 'ext', i: this.ni, S: this.train.S, q: this.log.length }); } },
  // ---------- вагонетка: садитесь и держитесь. Сама катит, пока в ней кто-то есть ----------
  cart(o, dt) {
    const q = o.nests[0], c = this.act().length, Q = this.cp14 = cartPath(this.node), k0 = Q.at(o.u), L = this.act().filter(p => p.cn === 3 && !p.down && !p.dead), n = L.length;
    if (!o.i30) { o.i30 = 1; o.ob = [.2, .46, .72].map((f, i) => { const k = Q.at(Q.L * f), b = i === 1, e = this.vesh30(b ? 'boch' : 'kor', r2(k.x), r2(k.z), 0, b ? 3 : 7 + 4 * c, { u: Q.L * f, a: R() * 6 }); e.vk = b ? 'bch30' : 'zav30'; return e; }); }
    const H = this.en.filter(e => e.ct30 && e.hp > 0), down = k0.g < -.045, up = k0.g > .045, B = o.ob.find(e => e.hp > 0 && this.en.includes(e) && e.u > o.u - .4 && e.u - o.u < 1.9);
    let T_ = n ? (up ? CART.up : CART.v) + .5 * (n - 1) : down ? 3.2 : 0, A = n ? 4 : 2; if (down && n) T_ = 7.4; T_ *= Math.max(.14, 1 - .27 * H.length); if (B) { T_ = 0; A = 30; } o.w += cl(T_ - o.w, -A * dt, A * dt); o.hot = B ? 3 : H.length ? 2 : down && o.w > 3.4 ? 4 : o.w > .3 ? 1 : 0;
    // с разгона сбивает тех, кто на пути
    if (o.w > 2.6) for (const e of this.en.slice()) { if (e.lv || e.hp <= 0 || e.ct30 || e.t === T.vesh || e.st === 8 || e.wt || e.crT > this.time || hyp(e.x - q.x, e.z - q.z) > 1.7) continue; e.crT = this.time + .7; const s = Math.sign((e.x - q.x) * -S(k0.a) + (e.z - q.z) * C(k0.a)) || 1; this.quiet9(() => this.hurt(e, 5, L[0] || null, k0.a + s * 1.1, 4, 3)); this.ev({ t: 'carth', x: r1(e.x), z: r1(e.z) }); }
    o.u = cl(o.u + o.w * dt, 0, Q.L); const k1 = Q.at(o.u); q.x = k1.x; q.z = k1.z; o.x = q.x; o.z = q.z; o.v = o.u / Q.L; o.nests[1].x = o.u; o.nests[1].z = o.w; o.p = 0; L.forEach((p, i) => { p.x = q.x + C(k1.a) * SEAT[i % 2][0]; p.z = q.z + S(k1.a) * SEAT[i % 2][0]; p.lv = 0; p.vx = p.vz = 0; });
    // мелочь цепляется за борта и тормозит
    if (n && H.length < 4) for (const e of this.en) if (!e.lv && e.hp > 0 && !e.ct30 && (e.t === T.elf || e.t === T.jack) && e.st < 3 && !e.wt && hyp(e.x - q.x, e.z - q.z) < 1.9 && !(e.crT > this.time)) { const F = [0, 1, 2, 3].find(i => !H.some(h => h.ct30 === i + 1)); if (F === undefined) break; e.ct30 = F + 1; e.cb30 = 1; e.st = 7; H.push(e); this.ev({ t: 'grab', i: e.id }); if (H.length > 3) break; }
    const W4 = [.05, .26, .5, .74]; if (n && o.l < 4 && o.v > W4[o.l]) { const i = o.l++, D = Q.at(Math.min(Q.L, o.u + 8)), N = 3 + c + (this.leg > 5 ? 1 : 0), K = [T.elf, T.elf, T.jack, T.elf][i]; for (let j = 0; j < N; j++) this.spawn(j % 4 === 3 && this.leg > 2 ? T.wolf : K, D.x + (R() - .4) * 5, j % 2 ? 9.4 : cl(D.z - 3.4, 3.2, 9), 0); this.burst = Math.max(this.burst, 4); this.ev({ t: 'cartk', x: r1(q.x), z: r1(q.z), i }); }
    if (o.v >= .998) { this.gain(16 * nutK(c)); this.train.stock = Math.min(this.cap, this.train.stock + 8); this.ev({ t: 'cartin', x: r1(q.x), z: q.z }); this.gift10(c, q.x - 1, q.z - 1.8, 0); if (R() < .1) this.giftG13(1, 1, q.x - 2.4, q.z + .4, 0); for (const p of this.act()) if (p.cn === 3) this.off30(p); for (const e of o.ob) if (this.en.includes(e)) this.gone30(e); for (const e of H) { e.ct30 = 0; e.st = 4; e.stun = 1; } this.done(); }
  },
  cling30(e, dt) {   // висит на борту вагонетки и кусает седока
    const o = this.obj, q = o?.nests?.[0]; if (o?.k !== 'cart' || o.done || !q || e.frz > 0) { e.ct30 = 0; e.st = 4; e.stun = .4; return; } const k = this.cp14.at(o.u), i = e.ct30 - 1, s = i % 2 ? 1 : -1, d = i < 2 ? .55 : -.6; e.x = q.x + C(k.a) * d - S(k.a) * s * .95; e.z = q.z + S(k.a) * d + C(k.a) * s * .95; e.a = Math.atan2(q.z - e.z, q.x - e.x); e.st = 7; e.kx = e.kz = 0;
    if ((e.cb30 -= dt) <= 0) { e.cb30 = 1.5; this.ev({ t: 'bang', i: e.id, p: -1 }); const p = this.act().find(p => p.cn === 3 && !p.down); if (p) this.hitP(p, .25, e.a + Math.PI); }
  },
  d_bch30(e, p) { const x = e.x, z = e.z; this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 3.4, y: 0, s: 2, c: 1 }); this.pn = null; this.area(x, z, 3.6, 9, p, 3.4, 3, 0); },
  d_zav30(e) { this.gain(2); },
  // ---------- конвейер: сломанная машина собирает нечисть из подарков. Подарки снимайте, бомбы пускайте в неё ----------
  belt(o, dt) {
    const X1 = BELT.x1, c = this.act().length, V = 3; if (!o.i30) { o.i30 = 1; o.need = 7 + 2 * c; o.v = 0; o.gf = 0; o.sT = .4; o.bT = 6; for (let i = 0; i < 6; i++) { const q = o.nests[i]; q.x = BELT.x0 + 4 + i * 4.2; q.max = i % 3 === 1 ? 2.5 : 1; q.hp = 1; } }
    if ((o.sT -= dt) <= 0) { o.sT = 1.15 - .1 * Math.min(3, c) + R() * .3; const q = o.nests.find(q => q.hp <= 0); if (q) { o.bn = (o.bn || 0) + 1; q.x = BELT.x0; q.max = o.bn % 5 === 1 || o.bn % 5 === 3 ? 2.5 : 1; q.hp = 1; } }
    for (const q of o.nests) if (q.hp > 0) { q.x += V * dt; if (q.x < X1) continue; q.hp = 0; if (q.max === 2.5) { o.v++; this.ev({ t: 'mash30', s: 2, v: r2(o.v / o.need) }); if (o.v >= o.need) return this.mashX30(o); } else if (this.en.length < 34 + 6 * c) { o.mk = (o.mk || 0) + 1; this.ev({ t: 'mash30', s: 1 }); const K = this.leg > 4 && o.mk % 6 === 0 ? T.ginger : this.leg > 2 && o.mk % 3 === 0 ? T.jack : T.elf; this.later(.8, () => { if (this.obj !== o || o.done) return; const e = this.spawn(K, X1 + 1.6, BELT.z + 2.1, 0); e.a = 1.57; this.ev({ t: 'leapM30', i: e.id }); }); } }
    // эльфы берегут машину: сбрасывают бомбы с ленты
    if ((o.bT -= dt) <= 0) { o.bT = 6.5 - .7 * c; for (let i = 0; i < 1 + (c > 1 ? 1 : 0); i++) { const e = this.spawn(T.elf, BELT.x0 + 8 + R() * 18, BELT.z - 3.2, 0); e.bm30 = 1; e.yk = 0; } }
  },
  mashX30(o) { const X = BELT.x1 + 1.4, Z = BELT.z; this.ev({ t: 'mash30', s: 3 }); for (const q of o.nests) q.hp = 0; for (const e of this.en) e.bm30 = 0; this.later(1.1, () => { this.ev({ t: 'boom', x: X, z: Z, r: 5, y: 0, s: 3 }); this.pn = null; this.area(X, Z, 5.5, 16, null, 4, 3, 0); }); this.gain((o.gf || 0) + 6 * nutK(this.act().length)); this.gift10(this.act().length); if (o.gf >= 10 + 3 * this.act().length) this.gift10(1); this.done(); },
  grab8(p, i) { const o = this.obj, q = o?.nests?.[i]; if (o?.k !== 'belt' || o.done || !q || q.hp <= 0 || q.max !== 1 || hyp(q.x - p.x, q.z - p.z) > 2.6) return; q.hp = 0; o.gf = (o.gf || 0) + 1; this.gain(1); this.ev({ t: 'grab8', n: p.n, x: r1(q.x), z: r1(q.z) }); },
  bomber30(e, dt) {
    const o = this.obj; if (o?.k !== 'belt' || o.done) { e.bm30 = 0; return false; } let b = null, bd = 1e9; for (const q of o.nests) if (q.hp > 0 && q.max === 2.5 && q.x < BELT.x1 - 4) { const d = hyp(q.x + 1 - e.x, q.z - e.z); if (d < bd) { bd = d; b = q; } } if (!b) return false;
    const dx = b.x + .8 - e.x, dz = BELT.z - 1.3 - e.z, d = hyp(dx, dz); e.st = 0; if (d > .5) { const v = e.sp * 1.3 * dt; e.x += dx / d * Math.min(d, v); e.z += dz / d * Math.min(d, v); e.a += angd(Math.atan2(dz, dx), e.a) * Math.min(1, dt * 9); return true; } b.hp = 0; e.bm30 = 0; e.a = 1.57; e.st = 1; e.tm = .4; const x = r1(b.x + 1), z = r1(BELT.z + 5); this.ev({ t: 'bkick', x0: r1(b.x), z0: r1(b.z), x, z, d: .55 }); this.later(.55, () => { this.ev({ t: 'boom', x, z, r: 2.6, y: 0, s: 3 }); for (const p of this.up()) if (!p.lv && hyp(p.x - x, p.z - z) < 2.5) this.hitP(p, .75, Math.atan2(p.z - z, p.x - x)); }); return true;
  },
  // ---------- тёмный тоннель: свет только от фонарей в вагонах. Эльфы их бьют, мы зажигаем снова ----------
  tunGo() { const t = this.train; this.room30(390); this.obj = { k: 'tun', st: 1, v: 0, need: 1, x: TREE.x, z: 0, T: TUN, p: 1, hot: 0, wT: 2.4, s0: t.S + 16, parts: t.cars.map((k, i) => ({ x: r2(carC(i)), z: 0, s: 1 })).slice(1) }; this.burst = 5; this.ev({ t: 'tunin30' }); },
  tun(o, dt) {
    if (o.done) { if ((o.T -= dt) <= 0) this.obj = null; return; } const c = this.act().length, n = this.train.cars.length; o.T -= dt; o.v = 1 - o.T / TUN; o.p = o.parts.filter(q => q.s).length / Math.max(1, o.parts.length); this.burst = Math.max(this.burst, 3);
    if ((o.wT -= dt) <= 0 && o.T > 6) {
      o.wT = 7.4 - .5 * c; const P = panelsOf(this.train.cars), lit = o.parts.map((q, i) => q.s ? i : -1).filter(i => i >= 0), N = 2 + c + (this.leg > 5 ? 1 : 0); for (let i = 0; i < N; i++) { const j = 1 + (R() * (n - 1) | 0), L = closed(this.train.cars[j]) ? 2 : 1, e = this.spawn(i % 4 === 3 && this.leg > 2 ? T.jack : T.elf, carC(j) + (R() < .5 ? 1 : -1) * (2.6 + R() * 1.4), (R() - .5) * 3.4, L); e.st = 8; e.tm = .8 + i * .15; }
      for (let i = 0; i < Math.min(lit.length, 1 + (c > 2 ? 1 : 0)); i++) { const l = lit.splice(R() * lit.length | 0, 1)[0], car = l + 1, W_ = P.map((q, k) => k).filter(k => P[k].c === car && P[k].s), k = pick(W_); if (k === undefined) continue; const q = P[k], e = this.spawn(T.elf, q.x, q.s * (W + 3.4), 0); e.pn = k; e.st = 9; e.tm = .62; e.sx = e.x; e.sz = e.z; e.lm30 = l; e.yk = 0; this.ev({ t: 'leap', i: e.id }); } this.ev({ t: 'howl' });
    }
    if (o.T <= 0) this.win13('tun', () => this.gift10(1));
  },
  lamper30(e, dt) {   // лезет к фонарю и бьёт его ножом
    const o = this.obj, q = o?.k === 'tun' && !o.done && o.parts[e.lm30]; if (!q || !q.s) { e.lm30 = undefined; return false; } if (e.lv !== 1 || e.st > 2) return false; for (const p of this.up()) if (p.lv === 1 && hyp(p.x - e.x, p.z - e.z) < 1.5) return false;
    const dx = q.x - e.x, d = hyp(dx, e.z); if (e.st === 1) { if ((e.tm -= dt) <= 0) { e.st = 2; e.tm = .25; q.s = 0; e.lm30 = undefined; this.ev({ t: 'lamp30', i: o.parts.indexOf(q), x: r1(q.x), s: 0 }); } return true; } if (d < .8) { e.st = 1; e.tm = .8; e.a = Math.atan2(-e.z, dx); return true; } e.st = 0; const a = Math.atan2(-e.z, dx), v = e.sp * dt; e.a += angd(a, e.a) * Math.min(1, dt * 9); moveIn(e, e.x + C(a) * v, e.z + S(a) * v, this.train.cars, true, 1); return true;
  },
  // ---------- мост: не удержали — обрывается хвостовой вагон, а не весь поезд ----------
  most0(o) {
    const t = this.train, n = t.cars.length, s = Math.sign(o.b) || 1; o.b = s * .3; o.dr = 0; o.bad = 0; o.cT = 3.4; o.st = 1; this.lost30 = (this.lost30 || 0) + 1;
    if (n > 3 && !this.tl) { this.ev({ t: 'crk18', x: r1(carC(n - 1)), s }); this.tl = { i: n - 1, o: .01 }; setTail(n - 1, .01); const f = () => { if (!this.tl || this.obj !== o) return; this.shift8(.42); if (this.tl.o < 3.2) return this.later(.05, f); this.cut9(); }; this.ev({ t: 'cut', x: r2(carX(n - 1).x1) }); this.later(.35, f); }
    else { this.ev({ t: 'crk18', x: -8, s }); this.hitTrain(t.max * .22, -8, s * W, 1); for (const p of this.up()) if (p.lv) this.hitP(p, .75, s * 1.57); }
  },
  // ---------- абордаж: с двух сторон идут сани с лестницами. Сбейте все лестницы ----------
  aborGo() { const c = this.act().length; this.room30(540); this.obj = { k: 'abor', st: 1, v: 0, need: 3 + c + (this.leg > 6 ? 1 : 0), ld: 0, x: -14, z: 0, T: 62, p: 1, hot: 0, lT: 2.6, parts: [1, -1].map(s => ({ x: rear(this.train.cars.length) - 16, z: s * 6.4, s: 1 })) }; this.burst = 9; this.ev({ t: 'howl' }); },
  abor(o, dt) {
    if (o.done) { for (const q of o.parts) q.x -= (o.st === 9 ? 9 : -6) * dt; if ((o.T -= dt) <= 0) this.obj = null; return; } const c = this.act().length, n = this.train.cars.length, P = panelsOf(this.train.cars); o.T -= dt; this.burst = Math.max(this.burst, 4);
    o.parts.forEach((q, i) => { const X = (carC(1) + carC(n - 1)) / 2 + S(this.time * .45 + i * 2.4) * (n * 2.4); q.x += cl(X - q.x, -7 * dt, 7 * dt); q.z = (i ? -1 : 1) * (6.4 + S(this.time * .8 + i) * .25); }); const L = this.en.filter(e => e.vk === 'lest'), near = o.parts.every(q => q.x > rear(n) - 2); o.z = 0; o.hot = L.length;
    if (near && o.ld < o.need && (o.lT -= dt) <= 0 && L.length < 2 + Math.floor(c / 2)) { const s = o.ld % 2 ? -1 : 1, q = o.parts[s > 0 ? 0 : 1], K = P.map((p, i) => i).filter(i => P[i].s === s && P[i].c && !L.some(e => e.pn === i)).sort((a, b) => Math.abs(P[a].x - q.x) - Math.abs(P[b].x - q.x)), k = K[R() * Math.min(3, K.length) | 0]; if (k !== undefined) { o.ld++; o.lT = 3.2; const e = this.vesh30('lest', P[k].x, s * 1.95, 1, (9 + 3 * c) * (1 + .06 * this.leg), { pin: 1 }); e.pn = k; e.s30 = s; e.cT = 1.4; this.ev({ t: 'lest30', x: r1(P[k].x), s }); } }
    if (o.v >= o.need) { o.done = true; o.st = 9; o.T = 4; this.reward(8); this.gain(14 * nutK(c)); this.gift10(c); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k: 'abor', st: 9 }); return; }
    if (o.T <= 0) { const g = Math.round(this.bank * .25); if (g > 0) this.pay(g); for (const e of L) this.gone30(e); o.done = true; o.st = 8; o.T = 4; this.ev({ t: 'missfail', k: 'abor' }); }
  },
  // по лестнице лезут один за другим, пока её не сбить
  v_lest(e, dt) { const o = this.obj; if (o?.k !== 'abor' || o.done) return this.gone30(e); if ((e.cT -= dt) > 0 || this.en.length > 40) return; e.cT = 2.9 - .2 * this.act().length; const q = panelsOf(this.train.cars)[e.pn]; if (!q) return this.gone30(e); const k = this.spawn(this.leg > 3 && R() < .25 ? T.jack : T.elf, q.x, e.s30 * (W + 1.7), 0); k.pn = e.pn; k.st = 7; k.tm = 1.1; this.ev({ t: 'climb', i: k.id }); },
  d_lest(e) { const o = this.obj; if (o?.k === 'abor' && !o.done) { o.v++; for (const q of this.en.slice()) if (!q.lv && q.pn === e.pn && (q.st === 7 || q.st === 9)) this.kill(q, null, e.s30 * 1.57, 3, 5); } },
  // ---------- вор звезды: сорвал её с ёлки и носится по поезду ----------
  zvezGo() { this.room30(340); const c = this.act().length, h = (11 + 7 * c) * (1 + .09 * this.leg), e = this.spawn(T.elf, TREE.x + 1.6, 0, 1); Object.assign(e, { zv30: 1, load: 32, lim: 1, hp: h, mhp: h, yk: 0, st: 0, sp: 6.4 }); this.obj = { k: 'zvez', st: 1, v: 0, need: 1, x: e.x, z: e.z, T: 32, T0: 32, p: 1, hot: 0, e: e.id }; this.ev({ t: 'zvez30', s: 1, i: e.id, x: r1(TREE.x) }); },
  zvez(o, dt) { if (o.done) { if ((o.T -= dt) <= 0) this.obj = null; return; } const e = this.en.find(q => q.id === o.e); o.T -= dt; o.p = cl(o.T / o.T0, 0, 1); if (e) { o.x = e.x; o.z = e.z; o.hot = e.lv; } else if (!o.ok) this.zvezX30(o); },
  zvezX30(o) { o.done = true; o.st = 8; o.T = 3; this.star30 = 1; this.jinx14(1); this.ev({ t: 'zvez30', s: 3 }); this.ev({ t: 'missfail', k: 'zvez' }); },
  zvezOk30(e, p) { const o = this.obj; if (o?.k !== 'zvez' || o.done) return; o.ok = 1; o.done = true; o.st = 9; o.T = 4; const c = this.act().length; this.train.hp = Math.min(this.train.max, this.train.hp + this.train.max * .12); this.reward(6); this.gain(12 * nutK(c)); this.gift10(1); this.ev({ t: 'zvez30', s: 2, x: r1(e.x), z: r1(e.z), y: e.lv, n: p ? p.n : -1 }); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k: 'zvez', st: 9 }); },
  thiefZ30(e, dt) {
    const o = this.obj, n = this.train.cars.length, L0 = rear(n); if (o?.k !== 'zvez' || o.done) { e.zv30 = 0; e.load = 0; return false; } if (e.st === 4 || e.st === 11) return false; if (e.lv === 0) { e.lv = 1; e.z = cl(e.z, -1.6, 1.6); } e.st = 0;
    if (o.T <= 0 && !e.out30) e.wp = { x: L0 + 1.1, z: 0, lv: closed(this.train.cars[n - 1]) ? 2 : 1 }, e.out30 = 1; if (e.ps30 > 0) { e.ps30 -= dt; const p = this.up()[0]; if (p) e.a += angd(Math.atan2(p.z - e.z, p.x - e.x), e.a) * Math.min(1, dt * 7); return true; }
    if (!e.wp) { const f = roofFrom(this.train.cars); let c, k = 0; do c = 1 + (R() * (n - 1) | 0); while (Math.abs(carC(c) - e.x) < 5 && ++k < 6); const l = closed(this.train.cars[c]) && R() < .55 ? 2 : 1; e.wp = { x: carC(c) + (R() - .5) * 6, z: (R() - .5) * 2.6, lv: l }; if (l === 2 && c < f) e.wp.lv = 1; }
    const w = e.wp; if (e.lv !== w.lv) { const c = carAt(e.x, n); if (w.lv === 2 && closed(this.train.cars[c])) { e.lv = 2; this.ev({ t: 'dash30', i: e.id }); } else if (w.lv === 1) { this.hop14(e, e.x, cl(e.z, -1.5, 1.5)); return true; } }
    const dx = w.x - e.x, dz = w.z - e.z, d = hyp(dx, dz); if (d < .7) { if (e.out30) { const i = this.en.indexOf(e); if (i >= 0) this.en.splice(i, 1); this.ev({ t: 'gone', i: e.id, x: r1(e.x), z: r1(e.z) }); this.zvezX30(o); return true; } e.wp = null; e.ps30 = .55 + R() * .5; this.ev({ t: 'hehe30', i: e.id }); return true; }
    const a = Math.atan2(dz, dx) + S(this.time * 5 + e.id) * .35, v = e.sp * (e.slT > this.time ? .6 : 1) * dt; e.a += angd(a, e.a) * Math.min(1, dt * 11); const X = e.x + C(a) * v, Z = e.z + S(a) * v, x0 = e.x; if (e.lv === 1) moveIn(e, X, Math.abs(X - TREE.x) < 1.9 && Math.abs(Z) < 1.5 ? (Z < 0 ? -1.7 : 1.7) : Z, this.train.cars, true, 1); else { e.x = roofX(e.x, cl(X, L0 + .3, carX(roofFrom(this.train.cars)).x1 - .3)); e.z = cl(Z, -1.9, 1.9); } if (Math.abs(e.x - x0) < v * .2 && (e.nv = (e.nv || 0) + dt) > .5) { e.nv = 0; e.wp = null; } return true;
  },
  // ---------- засада на рынке: торговцы попрятались, нечисть сидит за прилавками. Отбили — скидка четверть ----------
  amb30() { const c = this.act().length; this.amb = 1; this.cheap30 = 1; const N = 7 + 3 * c + (this.leg > 6 ? 3 : 0); for (let i = 0; i < N; i++) { const e = this.spawn(i % 6 === 5 && this.leg > 3 ? T.ginger : i % 3 === 2 ? T.jack : T.elf, -16 + 30 * (i + .5) / N + (R() - .5) * 1.4, -9.6 - R() * .8, 0); e.st = 11; e.tm = e.jd = .7; e.j0 = [e.x, -12.4]; e.j1 = [e.x, -7.4 + R()]; e.tm += .5 + (i % 4) * .28; e.x = e.j0[0]; e.z = e.j0[1]; } this.ev({ t: 'amb30' }); },
};
