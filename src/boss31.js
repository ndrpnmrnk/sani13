// Боссы 10.1 на экране: огромный снежный ком, бочка и шестерня, ягоды, искры от рогов
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { T } from '../shared/data.js'; import { ROLL } from '../shared/boss31.js'; import { W } from '../shared/train.js';
const M = new Matrix4(), M1 = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, rr = (a, b) => a + R() * (b - a), KN = ['sneg31', 'bchk31', 'shest31'], kd = t => t === T.boss ? 0 : t === T.hlop ? 1 : 2;
export const CB31 = {
  roll31(p, dt) {
    const g = this.g, B = g.B.bos31, P = g.parts, k = this.rk31 ?? 0, v = (this.rv31 ||= {}); if (v.id !== p.id) Object.assign(v, { id: p.id, x: p.x, z: p.z, s: 0, a: p.a }); const d = Math.hypot(p.x - v.x, p.z - v.z); v.s += Math.min(1, d); v.x = p.x; v.z = p.z; if (!B?.p) return; const r = k === 1 ? .95 : ROLL.r - .05, sc = k === 1 ? 1.15 : 1.05; M.makeRotationY(-p.a); M1.makeRotationZ(-v.s / r); M.multiply(M1); M.scale({ x: sc, y: sc, z: sc }); M.setPosition(p.x, r * sc * (k === 1 ? 1 : .98) + Math.abs(S(v.s * 1.3)) * .06, p.z); B.add(KN[k], M); this.blob(p.x, 0, p.z, 3.2);
    if (R() < dt * 60) P.add({ x: p.x - C(p.a) * rr(.6, 1.3) + rr(-.7, .7), y: .2, z: p.z - S(p.a) * rr(.6, 1.3) + rr(-.7, .7), vx: -C(p.a) * rr(1, 3), vy: rr(1, 3.4), vz: -S(p.a) * rr(1, 3), s: rr(.25, .5), gs: 1.2, life: rr(.4, .8), cell: 15, col: k === 2 ? [.6, .55, .5] : [.86, .92, 1], a: .5, drag: 2, rot: R() * 6 }); if (k === 2 && R() < dt * 30) this.spark(p.x, .15, p.z, 3, [3, 1.8, .6]); if (k === 1) { g.light(p.x, 2, p.z, 5, [3, 1.4, .4]); P.now({ x: p.x, y: 2.2, z: p.z, s: .35 + R() * .2, cell: 10, col: [3, 1.7, .5], a: 1, add: 1 }); } this.shake(.05 * this.nr22(p.x), p.x); if (((v.t = (v.t ?? 0) - dt)) <= 0) { v.t = .22; this.dec(k === 2 ? 14 : 13, p.x, p.z, 1.1, p.a, [.5, .56, .7], .35, 1, 0); }
  },
  evB31(m) {
    const g = this.g, A = this.au, P = g.parts, e = m.i !== undefined && this.v.get(m.i), nr = m.x !== undefined ? this.nr22(m.x) : e ? this.nr22(e.x) : 1; switch (m.t) {
      case 'rl31': this.tel.push({ k: 'line', x: m.x, z: m.z, a: m.a, l: 17, w: 2.9, t: 0, d: m.d }); if (e) { e.md = 5; e.mdT = 0; e.rl31 = 1; } A.play('growl', nr); A.play(m.k === T.clock ? 'clang' : 'wood', .8 * nr); return true;
      case 'rg31': this.rk31 = kd(m.k); A.play('vroar', .5 * nr); A.play('thud', nr); this.shake(.4 * nr); this.puff(m.x, m.z, 16); return true;
      case 'rb31': A.play(m.k === 2 ? 'clang' : 'thud', nr); A.play('wood', .5 * nr); this.shake(.35 * nr); this.puff(m.x, m.z, 14); if (m.k === 2) this.spark(m.x, 1.2, m.z, 18, [3, 1.8, .6]); else this.ice(m.x, m.z, 8, 0); return true;
      case 'rx31': A.play(m.k === 1 ? 'boom' : 'shatter', nr); this.shake(.4 * nr); if (m.k === 0) { this.puff(m.x, m.z, 34); this.ice(m.x, m.z, 22, 0); for (let i = 0; i < 8; i++) this.piece(g.B.gore2, i % 2 ? 'coal' : 'plank2', m.x, 1.2, m.z, rr(-6, 6), rr(3, 8), rr(-6, 6), { bl: 0, r: .08 }); } if (m.k === 1) { this.boom(m.x, m.z, 3, [3.2, 1.6, .5], 0); this.planks(m.x, 1.2, m.z, 1.57, 14, 1); } if (m.k === 2) { this.spark(m.x, 1.4, m.z, 40, [3, 1.9, .6]); for (let i = 0; i < 7; i++) this.piece(g.B.arms, 'gearp', m.x, 1.3, m.z, rr(-6, 6), rr(4, 9), rr(-6, 6), { bl: 0, r: .12, s: 1.3 }); } return true;
      case 'scr31': A.play('chop', .7 * nr); A.play('clang', .4 * nr); this.spark(m.x, 2.4, m.z, 16, [3, 2, .8]); this.planks(m.x, 2.2, m.z, Math.sign(m.z) * 1.57, 4); this.shake(.2 * nr); return true;
      case 'shk31': if (e) e.sk31 = { t: 0, d: m.d }; A.play('growl', nr); A.play('sleigh', .5 * nr); return true;
      case 'mland': if (m.k !== 'yag') return false; { const y = this.Y(m.y); this.splat31(m.x, y, m.z, m.y); A.play('splat', .5 * nr); this.shake(.12 * nr); } return true;
    } return false;
  },
  // Хозяин леса: логическая точка у морды, тело отодвинуто назад, поэтому рога упираются в стенку, а не торчат из вагона
  stag31(e, v, q, dt) {
    const c = C(q.a), s = S(q.a), t = U.uTime.value, k = v.sk31; q.x -= c * 3; q.z -= s * 3; if (v.jT !== undefined) { v.jT += dt; const u = v.jT / (v.jD || 1.2); if (u >= 1) v.jT = undefined; else { q.y += S(u * Math.PI) * 7.4; if (R() < dt * 30) this.puff(q.x, q.z, 1); } }
    if (k) { k.t += dt; const u = k.t / k.d; q.tr = S(t * 44) * .16 * Math.min(1, u * 3); if (R() < dt * 40) this.g.parts.add({ x: q.x + rr(-1.4, 1.4), y: rr(2.4, 5), z: q.z + rr(-1.4, 1.4), vx: rr(-2, 2), vy: rr(1, 4), vz: rr(-2, 2), s: rr(.08, .16), life: .8, cell: 10, col: R() < .6 ? [1.6, .12, .16] : [.2, .9, .3], a: 1, grav: 9 }); if (u > 1.2) v.sk31 = null; }
    if (e.st === 3 && R() < dt * 50) this.puff(q.x, q.z, 1);
  },
  // от гири к башне тянется цепь, по ней бегут огоньки: видно, что именно гири подгоняют часы
  chn31(e, y, t) { let b = null; for (const q of this.v.values()) if (q.t === T.clock) b = q; if (!b) return; const A = [e.x, y + 1.9, e.z], D = [b.x, 5.2, b.z], n = 16; this.rope31(A, D, 1.5, n, 'nit', 3.4, 0); for (let i = 0; i < 4; i++) { const u = (t * .7 + i / 4) % 1, o = S(u * Math.PI); this.g.parts.now({ x: A[0] + (D[0] - A[0]) * u, y: A[1] + (D[1] - A[1]) * u - 1.5 * o, z: A[2] + (D[2] - A[2]) * u, s: .2, cell: 10, col: [3, 2, .6], a: 1, add: 1 }); } },
  splat31(x, y, z, l) { const P = this.g.parts; for (let i = 0; i < 18; i++) { const a = R() * 6.28, u = rr(2, 6); P.add({ x, y: y + .3, z, vx: C(a) * u, vy: rr(1.5, 5), vz: S(a) * u, s: rr(.07, .16), life: rr(.4, .9), cell: 10, col: i % 3 ? [1.4, .12, .14] : [.2, .8, .3], a: 1, grav: 11, tr: l ? 1 : 0 }); } this.dec(9, x, z, 1.3, R() * 6, [.75, .06, .1], .7, 1, l); },
};
