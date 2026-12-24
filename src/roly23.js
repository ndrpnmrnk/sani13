// Картинка «Неваляшки» (правила в shared/roly23.js): летит дугой, качается на круглом дне, с размаху бьёт головой, с каждым разом слабее, и рассыпается
import { Matrix4, Vector3 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { NV } from '../shared/roly23.js';
const M = new Matrix4(), A = new Matrix4(), B0 = new Matrix4(), X = new Vector3(), R = Math.random, S = Math.sin, C = Math.cos, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + R() * (b - a), HC = .86, K = .98, angd = (a, b) => Math.atan2(S(a - b), C(a - b));
const st0 = a => ({ x: 0, z: 0, vx: 0, vz: 0, t: 0, c: 0, s: 9, a, f: a, fl: 0, sq: 1 });
export const VN23 = {
  // q — состояние качания, s — секунд с начала удара; x, y, z — место
  nvDraw23(q, x, y, z, lv, dt, k0 = 1) {
    const g = this.g, B = g.B.nev23, w = 7.6; q.t += dt; q.s += dt; dt = Math.min(dt, .034); const H = NV.hit, am = 1.12 - .07 * q.c;
    if (q.s < H + .05) { const u = q.s / H, k = u < .45 ? -.34 * S(u / .45 * 1.571) : -.34 + (am + .34) * Math.min(1, ((u - .45) / .55) ** 2); q.x = C(q.a) * k; q.z = S(q.a) * k; q.vx = -C(q.a) * 2; q.vz = -S(q.a) * 2; } else { q.vx += (-w * w * q.x - 1.9 * q.vx) * dt; q.vz += (-w * w * q.z - 1.9 * q.vz) * dt; q.x += q.vx * dt; q.z += q.vz * dt; }
    q.f += angd(q.a, q.f) * Math.min(1, dt * 16); q.fl = Math.max(0, q.fl - dt * 5); q.sq = Math.max(0, q.sq - dt * 4); const th = hyp(q.x, q.z), sq = S(q.sq * 9) * q.sq * .12, s = K * k0;
    X.set(q.z, 0, -q.x); if (th > 1e-4) X.divideScalar(th); else X.set(1, 0, 0); M.makeTranslation(x + q.x * .55, y + HC * s, z + q.z * .55); A.makeRotationAxis(X, th); M.multiply(A); A.makeRotationY(-q.f); M.multiply(A); A.makeScale(s * (1 - sq * .6), s * (1 + sq), s * (1 - sq * .6)); M.multiply(A); this.blob(x + q.x * .5, y, z + q.z * .5, 1.5);
    if (!B?.p?.nvB) { mk(B0, 0, -.24, 0, 0, 0, 0, 1.2); A.multiplyMatrices(M, B0); g.B.gore2.add('shellB', A, 0, 0, lv); mk(B0, 0, .44, 0, 0, 0, 0, 1.2); A.multiplyMatrices(M, B0); g.B.gore2.add('shellT', A, 0, 0, lv); return; }   // модель ещё грузится
    B.add('nvB', M, q.fl * .1, 0, lv); mk(B0, 0, .012 + .05 * q.fl, 0); A.multiplyMatrices(M, B0); B.add(q.s < .5 && q.c ? 'nvF' : 'nvT', A, q.fl * .1, 0, lv); g.light(x, y + 1.6, z, 3.6, [1.5 + q.fl, .8, .7]);
  },
  nev23(p, y, dt) { const L = this.nv23 ||= new Map(), q = L.get(p.id) || L.set(p.id, st0(p.a)).get(p.id); q.u = U.uTime.value; this.nvDraw23(q, p.x, y, p.z, p.lv, dt); if (L.size > 6) for (const [i, o] of L) if (o.u < q.u - 2) L.delete(i); },
  // удар: дуга по сектору, снег из-под головы, звон
  nvHit23(x, y, z, a, c, lv, v) { const g = this.g, r = NV.r, hx = x + C(a) * 1.7, hz = z + S(a) * 1.7; g.slash(x, z, a, r, NV.w, [2.7, 1.3, .7], 1, .24, 0, y + .35); this.puff(hx, hz, 9, lv ? [.6, .52, .46] : [.86, .92, 1], lv); for (let i = 0; i < 7; i++) { const b = a + rr(-.8, .8), w = rr(3, 7); g.parts.add({ x: hx, y: y + .3, z: hz, vx: C(b) * w, vy: rr(1, 4), vz: S(b) * w, s: rr(.06, .12), life: rr(.25, .5), cell: 10, col: [3, 1.7, .7], a: 1, add: 1, g: 9, tr: 1 }); } this.au.nvk = 8 - c; this.au.play('nev', .55 * v); this.au.play('thud', .7 * v); this.shake(.13 * v); },
  nvEnd23(x, y, z, lv, v) { const g = this.g; for (const [p, h, up] of [['nvT', 1.6, 7], ['nvB', .7, 3.5]]) this.piece(g.B.nev23, p, x, y + h, z, rr(-2.5, 2.5), up, rr(-2.5, 2.5), { bl: 0, r: .4, lv, s: K }); this.puff(x, z, 9, [1, .7, .75], lv); this.au.play('shell', v); },
  nvF23(q, dt) { q.t += dt; const u = q.t / q.d; if (u >= 1) { const y = this.Y(q.l); this.puff(q.x, q.z, 14, q.l ? [.6, .52, .46] : [.86, .92, 1], q.l); this.g.slash(q.x, q.z, 0, 1.9, 3.14, [2.5, 1.2, .8], 1, .25, 1, y + .3); this.shake(.16 * this.nr22(q.x)); this.au.play('thud', this.nr22(q.x)); return false; } const y0 = this.Y(q.l0), y1 = this.Y(q.l), x = q.x0 + (q.x - q.x0) * u, z = q.z0 + (q.z - q.z0) * u, a = Math.atan2(q.z - q.z0, q.x - q.x0), s = .45 + .53 * u, B = this.g.B.nev23; if (!B?.p?.nvB) return true; mk(M, x, y0 + (y1 - y0) * u + HC * s + S(u * 3.1416) * 2.1, z, 0, -a, -u * 6.283, s); B.add('nvB', M, 0, 0, q.l); B.add('nvT', M, 0, 0, q.l); return true; },
  evN23(m) {
    switch (m.t) {
      case 'nvt23': { const v = this.pv[m.n], mine = m.n === this.mn; if (v) { v.atk = 0; v.sw = 1; v.thr = .34; } this.add22({ fn: 'nvF23', x0: m.x0, z0: m.z0, x: m.x, z: m.z, l0: m.l0, l: m.l, d: m.d }); this.au.play('kwhoo', mine ? .8 : .3); return true; }
      case 'nvs23': { const q = this.nv23?.get(m.i); if (q) { q.a = m.a; q.c = m.c; q.s = 0; } this.soon(NV.hit, () => { if (q) q.fl = 1; this.nvHit23(m.x, this.Y(m.y), m.z, m.a, m.c, m.y, this.nr22(m.x) * (m.h ? 1 : .45)); }); return true; }
      case 'nve23': this.nv23?.delete(m.i); this.nvEnd23(m.x, this.Y(m.y), m.z, m.y, this.nr22(m.x)); return true;
    } return false;
  },
  // витрина: бросила, четыре качка, рассыпалась
  nvDemo23(d, x, y, z, dt) { const X_ = x + 1.7, Z_ = z + .1; if (d.t < NV.fly) { const u = d.t / NV.fly, s = .4 + .35 * u, B = this.g.B.nev23; if (B?.p?.nvB) { mk(M, x + 1.7 * u, y + HC * s + S(u * 3.1416) * 1.6, z + .1 * u, 0, -.6, -u * 6.283, s); B.add('nvB', M); B.add('nvT', M); } return; } if (d.t > 3.9) { if (!d.b3) { d.b3 = 1; this.nvEnd23(X_, y, Z_, 0, .8); } return; } const q = d.nv ||= st0(.6), n = Math.floor((d.t - NV.fly - .3) / NV.gap) + 1; if (n > q.c && n < 5) { q.c = n; q.s = 0; q.a = n % 2 ? .5 : 2.7; this.soon(NV.hit, () => { q.fl = 1; this.nvHit23(X_, y, Z_, q.a, q.c, 0, .7); }); } this.nvDraw23(q, X_, y, Z_, 0, dt, .78); },
};
