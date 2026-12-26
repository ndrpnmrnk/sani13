// 9.0 на экране: раны ёлки, самострельные турели, метель, вещи на поясе. Подмешивается в Game
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { carC, carAt, TREE, TRX, W, rear } from '../shared/train.js'; import { COND } from '../shared/run14.js';
const M = new Matrix4(), M2 = new Matrix4(), A = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, PI = Math.PI, rr = (a, b) => a + R() * (b - a), hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
// где висит вещь на поясе: вперёд, вверх от сустава корпуса, вбок, размер
const BT = { klaus: [.05, .05, .34, 1.05], sneg: [.03, .04, .23, .85], nut: [.04, .04, .3, 1], kramp: [.04, .06, .27, .95], samo: [.04, .04, .36, 1.05], matr: [.04, .04, .38, 1], sharm: [.03, .05, .28, .92], piro: [.04, .05, .28, .95], murka: [.02, .04, .18, .78], mihal: [.05, .06, .42, 1.1], princ: [.04, .1, .27, .85], pes: [.04, .06, .24, .95], baron: [.02, .02, .5, .8], glob: [.02, .05, .2, .95], luch: [.02, .05, .22, .95], topt: [.1, .12, .72, 1.7] };
export const X14C = {
  cn14(k) { return this.mode === 'play' && this.phase !== 'lobby' && !!this.roster?.cond?.includes(k); },
  // ---------- ёлка: чем слабее, тем сильнее клонится, теряет лапы, шары и свет ----------
  tree14(X, y, t, mv, c, mods, op, sw) {
    if (this.kn31?.q?.notree) return;
    const g = this.g, B = g.B.yol13, T = c?.bx.train, h = T && T.max ? cl(T.hp / T.max, 0, 1) : 1, dt = this.dt || 0; this.yh14 = this.yh14 === undefined ? h : this.yh14 + (h - this.yh14) * Math.min(1, dt * 6); const w = 1 - this.yh14, k = this.yk14 = Math.max(0, (this.yk14 || 0) - dt * 2.6), q = S(t * 46) * k * .07, tilt = .2 * w * w * w, m = mk(M, X, 1.1 + y, 0, S(t * 2.1) * (.012 + .02 * w) + sw + q + tilt, 0, S(t * 1.7) * (.012 + .02 * w) - mv * .02 + q * .6 - tilt * .6);
    if (this.tree26(X, y, w, k, sw, op)) { if (mods.u_tree && B?.p && TREE.x === TRX) B.add('u_tree', m, this.gl12('u_tree')); if (mods.u_trim) g.B.gar14?.p?.u_trim && g.B.gar14.add('u_trim', mk(A, X + 1.75, y, 1.2, 0, .5, 0, .95), this.gl12('u_trim')); if (T && this.mode === 'play' && this.yh14 < .64 && R() < dt * 5 * w) this.leaf14(TREE.x + rr(-1, 1), rr(2, 4), TREE.z + rr(-1, 1), 1); return; }
    const L_ = !B?.p || this.yh14 > .64 ? 0 : this.yh14 > .34 ? 1 : 2; if (L_) B.add('ys' + L_, m, k * k * .1); else g.B.inside.add('tree', m, k * k * .1); if (mods.u_tree && B?.p) B.add('u_tree', m, this.gl12('u_tree')); if (mods.u_trim) g.B.gar14?.p?.u_trim && g.B.gar14.add('u_trim', mk(A, X + 1.75, y, 1.2, 0, .5, 0, .95), this.gl12('u_trim')); if (L_ !== this.yl14) { if (this.yl14 !== undefined && L_ > this.yl14 && this.mode === 'play') { this.leaf14(X, 3, 0, 60, 1.6); this.au.play('crack', .8); this.shake(.3); } this.yl14 = L_; }
    if (mods.u_tree > 1 && R() < dt * 9) { const a = R() * 6.28; g.parts.add({ x: X + C(a) * 1.3, y: 1.5 + y, z: S(a) * 1.3, vx: -C(a) * .3, vy: rr(1, 1.8), vz: -S(a) * .3, s: .07, life: 1.6, cell: 10, col: [2.6, 2, .7], a: .9, add: 1, tr: 1 }); }
    if (!T || this.mode !== 'play') return; const f = this.yh14, lit = f > .34 || S(t * 23) + S(t * 9.7) > .4 ? 1 : 0; g.light(X, 3.4, .4, 5.5, [1.5 * f * lit + .1, 1.05 * f * lit + .05, .45 * f * lit + .05]);
    if (f < .34) { const b = .5 + .5 * S(t * 5.5); g.light(X, 2.6, 1.6, 5, [2.6 * b, .3 * b, .2 * b]); if (R() < dt * 7) g.parts.add({ x: X + rr(-.7, .7), y: rr(2.4, 4.6), z: rr(-.7, .7), vx: -mv, vy: rr(.6, 1.3), vz: 0, s: .22, gs: .7, life: 1.3, cell: 15, col: [.16, .15, .19], a: .4, rot: R() * 6, tr: 1 }); if (R() < dt * 2.4) this.spark(X + rr(-.9, .9), rr(2, 4), rr(-.9, .9), 5, [3, 2.2, .8], 1); }
    if (f < .64 && R() < dt * 5 * (1 - f)) this.leaf14(X + rr(-1.2, 1.2), rr(2, 4), rr(-1.2, 1.2), 1);
  },
  leaf14(x, y, z, n, v = 1) { for (let i = 0; i < n; i++) this.g.parts.add({ x, y, z, vx: rr(-2.4, 2.4) * v, vy: rr(.2, 3) * v, vz: rr(-2.4, 2.4) * v, s: rr(.05, .1), asp: .28, life: rr(.8, 1.7), cell: 13, col: R() < .16 ? [2.2, 1.4, .3] : [.1, rr(.34, .6), .2], a: 1, grav: 5, drag: 1.4, rot: R() * 6, vr: rr(-9, 9), tr: 1, gy: 1.12 }); },
  // ---------- турель: завод крутит ключ, ствол раскаляется, лампа горит красным, пока остывает ----------
  gun14(X, y, s, q, i, dt, gl) {
    const g = this.g, B = g.B.yol13, V = (this.gv14 ||= {})[s] ||= { k: 0, T: 0, a: s * 1.57 }, hot = q ? q.h : 0, lock = q && q.h > 1.01, on = q && q.d > 0; V.k += dt * (on ? 9 : lock ? -1.2 : .4); V.a = q ? q.a : s * 1.57; V.kick = Math.max(0, (V.kick || 0) - dt * 12);
    const a = V.a, ry = -a - PI / 2, bx = X - C(a) * V.kick * .07, bz = s * 1.75 - S(a) * V.kick * .07; g.B.inside.add('mg', mk(M, bx, y, bz, 0, ry, 0), gl + (lock ? .05 : 0)); if (B?.p) { B.add('tbox', mk(M, bx, y, bz, 0, ry, 0), gl); const m = mk(M2, bx, y, bz, 0, ry, 0).multiply(mk(A, -.4, 1.8, .06, V.k, 0, 0)); B.add('tkey', m); }
    const lx = X + S(a) * -.18, lz = s * 1.75 + C(a) * .18; g.parts.now({ x: lx, y: y + 2.02, z: lz, s: lock ? .34 + .1 * S(U.uTime.value * 14) : .2, cell: 10, col: lock ? [3.4, .4, .2] : on ? [3, 1.9, .5] : [.5, 1.9, .7], a: .8, add: 1, tr: 1 });
    if (!on) return; if ((V.T -= dt) > 0) return; V.T = .1; V.kick = 1; const t = this.mgT ||= g.B.inside.tipOf('mg', 2, -1), e = t.clone().applyMatrix4(mk(M2, X, y, s * 1.75, 0, ry, 0)), l = Math.max(.6, q.d - 1.3), near = cl(1.2 - Math.abs(X - this.L.x) / 24, .1, 1), T = this.bullet(e.x, e.y, e.z, a + rr(-.03, .03), l, [3.4, 2, .7], 1); this.flash(e.x, e.y, e.z, a, .95); this.soon(T, () => this.spark(X + C(a) * q.d, .9, s * 1.75 + S(a) * q.d, 2, [2.6, 1.8, .9], 0)); this.au.play('shot', .3 * near);
    g.parts.add({ x: X + C(a) * .3, y: y + 2.1, z: s * 1.75 + S(a) * .3, vx: S(a) * rr(1.5, 3), vy: 2.6, vz: -C(a) * rr(1.5, 3), s: .04, asp: .5, life: .8, cell: 10, col: [1.3, .9, .3], a: 1, grav: 14, rot: R() * 6, vr: 20, tr: 1, gy: y + 1.12 });
  },
  // ---------- события ----------
  evR14(m) {
    const g = this.g, A9 = this.au, ui = this.ui, mine = m.n === this.mn, sp = m.n >= 0 && this.cur?.players.find(p => p.n === m.n), near = x => cl(1.25 - Math.abs(x - this.L.x) / 26, .12, 1); switch (m.t) {
      case 'thit': if (!m.e) return false; this.yk14 = 1; this.leaf14(TREE.x + (m.x - TREE.x) * .5, 2.4, m.z * .5, 14); this.spark(TREE.x + (m.x - TREE.x) * .5, 2.2, m.z * .5, 5, [2.8, 2, .7], 1); A9.play('garl8', .5 * near(TREE.x)); A9.play('wood', .5 * near(TREE.x)); this.yt14 = U.uTime.value; ui.trainHit(); return true;
      case 'trim14': { for (let i = 0; i < 8; i++) { const a = i * .785; g.parts.add({ x: TREE.x + C(a) * 1.4, y: 1.6, z: S(a) * 1.4, vx: -C(a) * .5, vy: rr(1.4, 2.4), vz: -S(a) * .5, s: .1, life: 1, cell: 10, col: [.8, 2.8, 1], a: .9, add: 1, tr: 1 }); } if (mine) A9.play('fix', .5); return true; }
      case 'gcool14': A9.play('reload', .35 * near(m.x)); return true;
      case 'gust14': this.gs14 = { t: 0, w: m.w, d: m.d, s: m.s }; A9.play('howl', .9); ui.toast('wind', this.L.lv === 2 ? 'Порыв! Прячьтесь внутрь' : 'Порыв ветра: на крышу нельзя'); return true;
      case 'blow14': if (sp) { this.puff(sp.x, sp.z, 14, [.85, .92, 1], 2); if (mine) { this.shake(.6); A9.play('thud', .8); } } return true;
      case 'cold14': if (sp) { this.ice(sp.x, sp.z, 6, sp.lv); if (mine) { ui.toast('snow', 'Мёрзнете! Погрейтесь внутри'); A9.play('snow8', .7); } } return true;
      case 'surge14': this.sg14 = { t: 0, w: m.w }; A9.play('growl', .9); this.shake(.35); ui.banner('Лавина прыгает!', 'snow'); return true;
      case 'whis14': if (sp) { A9.play('whistle', mine ? .7 : .35); const y = this.Y(sp.lv); g.light(sp.x, y + 1.6, sp.z, 6, [2.2, 1.5, .5], .45); for (let i = 0; i < 16; i++) { const a = i * .3927; g.parts.add({ x: sp.x + C(a) * .5, y: y + 1.7, z: sp.z + S(a) * .5, vx: C(a) * 5, vy: rr(.2, .9), vz: S(a) * 5, s: .08, life: .7, cell: 10, col: [2.2, 1.7, .6], a: .9, add: 1, drag: 2.4, tr: 1 }); } } return true;
      case 'snb14': if (sp) (this.pie13 ||= []).push({ k: 'snow', x0: sp.x, z0: sp.z, y0: this.Y(sp.lv) + 1, x1: m.x, z1: m.z, y1: this.Y(m.l) + .8, h: .8, t: 0, d: .24 }); return true;
      case 'tick14': if (sp) { g.slash(sp.x, sp.z, 0, 1.3, 3.14, [1.1, .85, .35], -1, .35, 1, this.Y(sp.lv) + 1.1); if (mine) { this.L.dcd = 0; A9.play('tick', 1); } } return true;
      case 'gear14': if (mine) { A9.play(m.o === 'del' ? 'drop8' : 'pick', .6); if (sp) this.spark(sp.x, this.Y(sp.lv) + 1.1, sp.z, 8, [2.4, 2, 1], sp.lv); } return true;
      case 'crs14': if (m.on) { ui.jinx14(m); A9.play('lose', .5); this.shake(.2); } else { ui.toast('check', `${COND[m.k].n}: отпустило`); A9.play('rise', .6); } return true;
    } return false;
  },
  // вещь на поясе
  belt14(p, v, q, dt, h) {
    const B = this.g.B.belt13, e = p.eq?.[2]; if (!e || !B?.p || !v.tm9) return; const [x, y, z, k] = BT[h] || BT.klaus, w = S((v.ph || 0) * 2) * .16 * Math.min(1, (v.sp || 0) / 3); M.multiplyMatrices(v.tm9, mk(A, x, y, -z, w * .4, 0, w, k)); B.add(e.k, M, v.fl * .7, 0, p.lv || 0); if (e.k !== 'lantb') return; const m = M.elements, X = m[12] - m[4] * .26, Y = m[13] - m[5] * .26, Z = m[14] - m[6] * .26, T = U.uTime.value, f = .88 + .07 * S(T * 9 + p.n) + .05 * S(T * 23.7 + p.n * 3), W_ = v.ln16 ||= { x: X, z: Z, vx: 0, vz: 0 }, dt_ = Math.min(.05, dt || .016);   // огонёк качается на ходу: свет отстаёт от героя и догоняет
    W_.vx += ((X - W_.x) * 90 - W_.vx * 9) * dt_; W_.vz += ((Z - W_.z) * 90 - W_.vz * 9) * dt_; W_.x += W_.vx * dt_; W_.z += W_.vz * dt_; if (Math.hypot(W_.x - X, W_.z - Z) > 2) { W_.x = X; W_.z = Z; W_.vx = W_.vz = 0; }
    this.g.light(W_.x, Y + 1.25, W_.z, 8.5, [2 * f, .98 * f, .26 * f]); this.g.light(W_.x, Y + .5, W_.z, 3.4, [1.7 * f, .85 * f, .24 * f]); this.g.parts.now({ x: X, y: Y, z: Z, s: .2 * f, cell: 10, col: [2.6, 1.7, .6], a: .6, add: 1, tr: 1 }); if (Math.random() < dt_ * 2.2) this.g.parts.add({ x: X + rr(-.8, .8), y: Y + rr(-.3, .9), z: Z + rr(-.8, .8), vx: rr(-.2, .2), vy: rr(.1, .4), vz: rr(-.2, .2), s: .03, life: rr(.8, 1.5), cell: 10, col: [2.4, 1.5, .5], a: .7, add: 1, tr: 1, fin: .3 });
  },
  // ---------- метель и рывок лавины ----------
  frame14(dt) {
    const g = this.g, on = (this.cn14('bur') || this.last?.obj?.k === 'gud' && !this.last.obj.done) && !this.cut, k = this.bk14 = (this.bk14 || 0) + ((on ? 1 : 0) - (this.bk14 || 0)) * Math.min(1, dt * .8), G = this.gs14; let gu = 0; if (G) { G.t += dt; gu = G.t < G.w ? .5 * G.t / G.w : Math.max(0, 1 - Math.max(0, G.t - G.w - G.d + .5) / .5); if (G.t > G.w + G.d) this.gs14 = null; } this.gu14 = gu;
    if (this.sg14 && (this.sg14.t += dt) > this.sg14.w + 2.4) this.sg14 = null;
    if (k < .02) return; const L = this.L, X = this.fx + (L.x - this.fx) * .5, z = G ? G.s : .35; this.bs14 = (this.bs14 || 0) + dt * k * (95 + 130 * gu); const n = Math.floor(this.bs14); this.bs14 -= n; for (let i = 0; i < n; i++) { const v = rr(12, 20) * (1 + gu); g.parts.add({ x: X + rr(-12, 26), y: rr(1, 9), z: rr(-11, 11) - z * 5, vx: -v, vy: rr(-2.4, -.6), vz: z * rr(1, 4) * (1 + gu * 2), s: rr(.5, 1.15), asp: .045, life: rr(.5, .9), cell: 14, col: [1.3, 1.6, 2.1], a: .62, rot: PI - Math.atan2(z * 2, v) * -1, flat: 1, tr: 1 }); }
    if (R() < dt * k * (9 + 20 * gu)) g.parts.add({ x: X + rr(6, 24), y: rr(.5, 5), z: rr(-9, 9), vx: -rr(7, 13), vy: 0, vz: z * 2, s: rr(1.6, 3), gs: 1.2, life: 1.8, cell: 15, col: [.34, .42, .6], a: .3, fin: .5, rot: R() * 6, vr: .4, tr: 1 });
    if (!((this.bw14 = (this.bw14 || 0) - dt) > 0)) { this.bw14 = 2.3; this.au.play('wind', .28 * k); }
  },
  amb14() { return 1 - .8 * (this.bk14 || 0); },
};
