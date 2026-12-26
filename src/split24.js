// Картинка миссий, где команда делится (правила в shared/split24.js): аэросани с разведчиком, застава с лампой и воротом, рычаги у ёлки, гудок и огоньки потерявшихся
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { ZS, levAt } from '../shared/split24.js'; import { TRX, FURN, rear } from '../shared/train.js'; import { I } from './icons.js';
const M = new Matrix4(), A = new Matrix4(), B0 = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + R() * (b - a), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
export const LC = [[3.4, .5, .4], [.6, 3, .9], [.7, 1.6, 3.6]];
export const T24 = {
  zast: [['Кто-то один: прыгайте в сани к гонцу', 'Сани ждут у вагона с ёлкой'], ['Держите поезд, разведчик уже в пути', 'Гоните к заставе, стая на хвосте'], ['Спросите у разведчика знак на лампе и дёрните такой же рычаг', 'Крутите ворот и скажите поезду, какой знак горит']],
  gud: [['Впереди метель, поезд встаёт', 'Впереди метель, поезд встаёт'], ['Держите поезд. Гудите у топки, на гудок потерявшиеся зажгут огонь', 'Ищите огни в метели и ведите людей к поезду'], ['', '']] };
export const SP24 = {
  mt24(o, me) { return this.mt30(o) || T24[o.k]?.[o.st]?.[me?.out ? 1 : 0]; },
  marks24(o, me, L) {
    if (o.k === 'zast') { const G = this.gx24 ?? o.parts[0].x; if (!o.st) return [[o.x, 3.8, o.z, 1]]; if (me.out === 1) return [[G, 4.5, 5, 1]]; if (me.out === 2) return o.st === 2 ? [[G + ZS.cr[0], 3.3, ZS.cr[1], 1]] : []; return o.st === 2 ? o.parts.slice(1).flatMap((q, i) => q.s === 2 ? [[q.x, 4.2, q.z, 1]] : []) : []; }
    const far = me.out || L.lv === 0, l = o.parts.filter(q => q.s < 3 && (o.hot & 2 || q.s || hyp(q.x - L.x, q.z - L.z) < 13)).map(q => [q.x, 3.2, q.z, 1, I.pas || I.group]); if (!far && !(o.hot & 1)) l.push([FURN.x, 3.6, 0, 1]); return l;
  },
  // посадка в аэросанях: сидит на скамье спиной к спинке, ноги вперёд, руки на руле. Бьёт правой, не вставая
  sled30(p, v, q, B) {
    const t = U.uTime.value, hip = (B.p.legL?.piv.y ?? .55) * q.s, a = this.st24 || 0, d = cl(Math.atan2(S(p.a - a), C(p.a - a)), -1.1, 1.1), hit = v.atk < .5; q.a = q.la = a; q.x = p.x - .1; q.z = p.z; q.y = 1.07 - hip + Math.abs(S(t * 7)) * .06; q.bob = 0; q.fallX = q.fallZ = 0; q.nod = 1; q.l = [1.38, 1.38]; q.kl = q.kr = -.95; q.tr = 0; q.tp = -.05; q.tw = hit ? d * .75 : 0; q.h = [0, d * (hit ? .3 : .75), .02 * S(t * 5)];
    q.aL = [0, -.16, .62 + .05 * S(t * 11)]; q.el = .3; if (!hit) { q.aR = [0, .16, .62 - .05 * S(t * 11)]; q.er = .3; q.hide = (q.hide || 0) | 8; }
  },
  // пеший разведчик стоит на снегу, а поезд едет: земля уходит назад. На санях правят скоростью и полосой
  move24(L, me, dt, ix, iz) { if (me.out === 1) { const k = 1 - Math.exp(-3 * dt); L.vx += (9.5 + 5.5 * ix - L.vx) * k; L.vz += (7 * iz - L.vz) * k; L.dash = 0; } },
  after24(L, me, dt) { if (!me.out) return; if (L.lv) L.lv = 0; if (me.out === 1) { L.z = cl(L.z, 3.9, 10.6); L.x = Math.min(L.x, (this.gx24 ?? 150) - 6.5); } else if (this.phase === 'ride') L.x -= this.tv * dt; },
  frame24(dt) {
    const o = this.last?.obj; if (this.mode === 'play' && this.op24 && this.gx24 !== undefined && !(o && o.k === 'zast') && this.phase === 'ride') { this.gx24 -= this.tv * dt; if (this.gx24 > this.fx - 46) return this.bar24({ st: 9, cells: [1], p: 1, parts: [{ s: 0 }] }, this.gx24, dt); } if (this.mode !== 'play' || !o || o.k !== 'zast' && o.k !== 'gud') { this.op24 = 0; this.gx24 = this.sx24 = undefined; this.bm24 = 0; this.pl24 = null; return; } if (o.k === 'zast') this.zast24(o, dt); else this.gud24(o, dt);
  },
  // сама застава: будка, балка, засовы, ворот, лампа. Открытая остаётся стоять, пока поезд не проедет под ней
  bar24(o, X, dt) {
    const g = this.g, B = g.B.zast24, P = g.parts, t = U.uTime.value; if (!B?.p) return;
    const op = o.st === 9, n = Math.round(o.cells[0] * 3), s = o.parts[0].s; this.bm24 = (this.bm24 || 0) + ((op ? 1 : 0) - (this.bm24 || 0)) * Math.min(1, dt * 2.6); const u = this.bm24, near = Math.abs(X - this.fx) < 46;
    if (near && o.st !== 8) {
      B.add('z_budka', mk(M, X - 4.6, 0, 9.4)); B.add('z_stoika', mk(M, X, 0, 0)); mk(M, X, 1.7, 4.7, u * 1.32 + S(t * 9) * .02 * (1 - u) * (s === 4 ? 3 : 0), 0, 0); B.add('z_balka', M, s === 4 ? .3 : 0); for (let i = 0; i < 3; i++) if (i >= n) B.add('z_zas' + (i + 1), mk(M, X, 1.7 + (s === 4 ? S(t * 50 + i) * .04 : 0), 1.9 - 1.9 * i));
      const cx = X + ZS.cr[0], cz = ZS.cr[1]; this.kr24 = (this.kr24 || 0) + (o.p - (this.kp24 ?? o.p)) * 7 + (s && s < 4 ? dt * .6 : 0); this.kp24 = o.p; B.add('z_vorot', mk(M, cx, 0, cz, 0, Math.PI, 0)); B.add('z_kol', mk(M, cx - .5, .95, cz, 0, Math.PI, 0, 1).multiply(A.makeRotationX(this.kr24)));
      const lx = X + 1.4, lz = 6.9; B.add('z_mach', mk(M, lx, 0, lz)); if (s > 0 && s < 4) { B.add('z_l' + s, mk(M, lx, 3.9, lz), .02 + .02 * S(t * 6)); g.light(lx - 1.6, 2.4, lz - 1.4, 8, LC[s - 1].map(v => v * .5)); P.now({ x: lx - .4, y: 4.2, z: lz + .2, s: 3.2 + .2 * S(t * 5), cell: 10, col: LC[s - 1], a: .1, add: 1 }); } else if (s === 4) g.light(lx, 4.2, lz, 6, [2.5 * (S(t * 24) > 0 ? 1 : .1), .2, .1]);
      g.light(X - 3.6, 2.4, 10.9, 5, [1.8, 1.2, .5]); if (!op) P.now({ x: cx, y: .08, z: cz, s: 1.15 + .06 * S(t * 4), cell: 11, col: o.p > 0 ? [.7, 2.6, .9] : [2.6, 1.8, .5], a: .8, add: 1, flat: 1 });
    }
  },
  zast24(o, dt) {
    const g = this.g, B = g.B.zast24, P = g.parts, t = U.uTime.value, me = this.me, X = this.gx24 = this.gx24 === undefined || Math.abs(this.gx24 - o.parts[0].x) > 6 ? o.parts[0].x : this.gx24 - this.tv * dt + (o.parts[0].x - this.gx24) * Math.min(1, dt * 4), W = g.B.way10; if (!B?.p) return; const op = o.st === 9; this.op24 = op ? 1 : 0; this.bar24(o, X, dt);
    // рычаги на площадке с ёлкой
    const y = this.Y(1) + (this.sway?.(TRX) || 0), L_ = this.pl24 ||= [0, 0, 0]; if (Math.abs(this.fx - TRX) < 40 && o.st !== 8) for (let i = 0; i < 3; i++) { const [x, z] = levAt(i), q = o.parts[i + 1], h = q.s === 2 ? .16 + .16 * S(t * 7) : 0; L_[i] += ((q.s === 1 ? 1 : 0) - L_[i]) * Math.min(1, dt * 14); B.add('r_osn' + (i + 1), mk(M, x, y, z), h, 0, 1); B.add('r_ruk' + (i + 1), mk(M, x, y + .6, z, L_[i] * .95 - .4, 0, 0), h, 0, 1); if (o.st === 2 && !op) g.light(x, y + 1.6, z + .7, 2.4, LC[i].map(v => v * (.1 + h * .8))); }
    // аэросани: пока без седока, их ведёт гонец
    const r = o.hot ? this.cur?.players.find(p => p.n === o.hot - 1) : null, mine = r && r.n === this.mn, sx = r?.out === 1 ? mine ? this.L.x : r.x : o.x, sz = r?.out === 1 ? mine ? this.L.z : r.z : o.z; this.sx24 = this.sx24 === undefined || Math.abs(this.sx24 - sx) > 9 ? sx : mine && r.out === 1 ? sx : this.sx24 + (sx - this.sx24) * Math.min(1, dt * 9); this.sz24 = this.sz24 === undefined ? sz : mine && r?.out === 1 ? sz : this.sz24 + (sz - this.sz24) * Math.min(1, dt * 9);
    if (Math.abs(this.sx24 - this.fx) < 46 && W?.p?.sani) { const x = this.sx24, z = this.sz24, go = o.st < 2, dz = (z - (this.oz24 ?? z)) / Math.max(dt, .004); this.oz24 = z; this.st24 = (this.st24 || 0) + (cl(dz * .05, -.35, .35) - (this.st24 || 0)) * Math.min(1, dt * 7); const b = go ? Math.abs(S(t * 7)) * .06 : 0; mk(M, x, b, z, this.st24 * .5 + (go ? S(t * 5) * .02 : 0), -this.st24, go ? S(t * 6) * .025 : 0); W.add('sani', M, 0); B0.copy(M).multiply(A.makeTranslation(-2.1, 1.25, 0)).multiply(M.makeRotationX(t * (go ? 40 : 4))); W.add('vint', B0); g.light(x + 4, 1.4, z, 7, [2.4, 1.8, .9]); if (go) { if (R() < dt * 60) P.add({ x: x - 2.4, y: rr(.1, .6), z: z + rr(-.7, .7), vx: -rr(4, 9), vy: rr(.5, 2.5), vz: rr(-1.5, 1.5), s: rr(.25, .5), gs: 1.6, life: rr(.4, .9), cell: 15, col: [.8, .87, 1], a: .5, drag: 1, rot: R() * 6 }); if (!((this.sn24 = (this.sn24 || 0) - dt) > 0)) { this.sn24 = .42; this.au.play('prop8', .22 * cl(1 - Math.abs(x - this.L.x) / 26, 0, 1)); } } if (!o.st) P.now({ x, y: .08, z, s: 2.3 + .1 * S(t * 4), cell: 11, col: [.7, 2.4, .8], a: .8, add: 1, flat: 1 }); }
  },
  gud24(o, dt) {
    const g = this.g, P = g.parts, t = U.uTime.value, V = this.lo24 ||= []; const s = this.last; if (!s.g24) { s.g24 = 1; s.pas = [...(s.pas || []), ...o.parts.flatMap((q, i) => { const v = V[i] ||= { a: q.x > 0 ? Math.PI : 0, x: q.x, z: q.z }, dx = q.x - v.x, dz = q.z - v.z; if (hyp(dx, dz) > .03) v.a = Math.atan2(dz, dx); v.x = q.x; v.z = q.z; return q.s < 3 && !o.done ? [{ id: 64000 + i, k: i % 3, x: q.x, z: q.z, a: v.a, lv: 0, st: q.s ? 1 : 0, hp: 9, hd: q.s === 2 ? 1 : 0 }] : []; })]; }
    if (o.done) return; this.sh24 = Math.max(0, (this.sh24 || 0) - dt); o.parts.forEach((q, i) => { if (q.s === 3) return; const f = o.hot & 2 ? 1 : q.s ? .5 : .16, x = q.x + .5, y = 1.35, z = q.z; g.light(x, y + .6, z, 3 + 5 * f, [3 * f + .3, 1.9 * f + .2, .7 * f + .1]); P.now({ x, y, z, s: .35 + .5 * f, cell: 10, col: [3, 2, .8], a: .9, add: 1 }); if (o.hot & 2) { P.now({ x, y: 5.5, z, s: 6, asp: .1, cell: 14, col: [2.4, 1.6, .6], a: .4, add: 1, rot: 1.571 }); if (R() < dt * 14) P.add({ x: x + rr(-.3, .3), y: 1.5, z, vx: rr(-.4, .4), vy: rr(2, 5), vz: 0, s: rr(.07, .13), life: rr(.8, 1.5), cell: 10, col: [3, 1.6, .5], a: 1, add: 1 }); } });
  },
  evT24(m) {
    const au = this.au, mine = m.n === this.mn, nr = x => cl(1.25 - Math.abs(x - this.L.x) / 30, 0, 1); switch (m.t) {
      case 'sled24': if (mine) { this.L.lv = 0; this.L.x = m.x; this.L.z = m.z; this.L.vx = 4; this.L.vz = 0; this.shake(.2); } this.puff(m.x, m.z, 12); au.play('plop', mine ? 1 : .4); au.play('whistle', .5); this.ui.say('drv', mine ? 'Жми, мы доползём следом! У заставы будет ворот.' : 'Поехал! Держим поезд, пока застава закрыта.'); return true;
      case 'foot24': if (mine) { this.L.vx = this.L.vz = 0; } return true;
      case 'lamp24': { const v = nr(m.x); au.play('switch8', v); au.play('bell', .6 * v); if (v > .2) this.shake(.06); return true; }
      case 'lev24': { const v = nr(m.x), y = this.Y(1) + 1.5; au.play('clang', .8 * v); this.spark(m.x, y, m.z, m.ok ? 14 : 8, m.ok ? LC[m.i] : [2.6, .5, .3], 1); if (m.ok) au.play('ok', v); else au.play('lose', .25 * v); if (m.w && m.n === this.mn) this.ui.say('drv', 'Лампа ещё не горит. Пусть разведчик покрутит ворот.'); return true; }
      case 'bolt24': { if (m.k >= ZS.steps) { this.ui.say('drv', 'Шлагбаум открыт, едем!'); au.play('ok', 1); } const v = nr(m.x), y = 1.7, z = 1.9 - 1.9 * (m.k - 1); this.piece(this.g.B.zast24, 'z_zas' + m.k, m.x, y, z, rr(-4, -1), 6, rr(-1, 2), { bl: 0, r: .25, lv: 0 }); this.spark(m.x, y, z, 16, [3, 2, .8], 0); au.play('clang', v); au.play('chain', .7 * v); this.shake(.16 * v); return true; }
      case 'back24': this.ui.say('drv', 'Гонец привёз его назад. Кто следующий?'); return true;
      case 'gud24': { au.play('whistle', 1); this.soon(.35, () => au.play('whistle', .7)); this.sh24 = 5; for (let i = 0; i < 26; i++) this.g.parts.add({ x: .5, y: 5, z: rr(-.3, .3), vx: rr(-3, 3), vy: rr(3, 9), vz: rr(-3, 3), s: rr(.4, .8), gs: 1.8, life: rr(.7, 1.4), cell: 15, col: [.85, .9, .95], a: .5, drag: 1.6, rot: R() * 6 }); for (let i = 0; i < 3; i++) this.soon(i * .16, () => this.g.slash(.5, 0, 0, 9 + i * 9, 3.14, [.9, .8, .5], 1, .7, 1, .4)); this.shake(.1); this.soon(.8, () => { for (const q of this.last?.obj?.parts || []) if (q.s < 3) au.play('bell', .7 * cl(1.3 - Math.abs(q.x - this.L.x) / 60, .15, 1)); }); return true; }
      case 'call24': au.play('ok', mine ? .8 : .3); return true;
      case 'home24': au.play('rise', nr(m.x) * .8 + .2); this.puff(m.x, m.z, 8); for (let i = 0; i < 10; i++) this.g.parts.add({ x: m.x + rr(-.5, .5), y: 1, z: m.z, vx: rr(-1, 1), vy: rr(2, 4), vz: rr(-1, 1), s: rr(.06, .12), life: rr(.5, 1), cell: 10, col: [3, 1.4, 1.2], a: 1, add: 1, g: 3 }); return true;
    } return false;
  },
};
