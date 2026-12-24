// Гнилой мост: наклон и падение поезда, обвал пролётов и опор, подсказка, куда встать, и шкала
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { MOST, MBAD, MCR } from '../shared/ways13.js'; import { carC, rear } from '../shared/train.js';
const M = new Matrix4(), R = Math.random, S = Math.sin, PI = Math.PI, rr = (a, b) => a + R() * (b - a), TILT = .27;
export const MO18 = {
  ev18m(m) {
    const A = this.au, P = this.g.parts, Q = this.ms13; if (m.t === 'crk18') {   // под одним бортом ломаются опоры: треск, щепки, брёвна летят вниз
      const sd = m.s; A.play('crack', 1); A.play('wood', .9); this.shake(.45); this.soon(.12, () => A.play('crack', .7));
      for (let i = 0; i < 44; i++) P.add({ x: m.x + rr(-7, 7), y: rr(-.4, .3), z: sd * rr(1.4, 2.6), vx: rr(-3, 3), vy: rr(2, 7), vz: sd * rr(1, 5), s: rr(.05, .16), life: rr(.7, 1.4), cell: 10, col: R() < .5 ? [.62, .42, .26] : [.85, .9, 1], a: 1, grav: 12 });
      for (let i = 0; i < 12; i++) P.add({ x: m.x + rr(-6, 6), y: -.6, z: sd * rr(1.6, 2.8), vx: rr(-1, 1), vy: rr(-1, 1), vz: sd * rr(.5, 2), s: rr(.5, .9), gs: 1.6, life: rr(.8, 1.6), cell: 15, col: [.72, .7, .72], a: .4, drag: 1, rot: R() * 6 });
      if (Q) for (const [k, q] of this.sp18 || []) if (Math.abs(Q.a + k * 10 + 10 - this.S - m.x) < 13) q.leg[sd > 0 ? 1 : 0] ??= -rr(0, .3); for (let i = 0; i < 9; i++) this.brok18(m.x + rr(-6, 6), -.2, sd * rr(1.8, 2.4), sd, i % 3 === 0); return true;
    }
    if (m.t === 'fall18') {   // не удержали: мост лопается, поезд валится набок и уходит в пропасть
      this.fl18 = { t: 0, s: m.s }; this.ui.cardsOff?.(); this.ui.play(false); A.play('crack', 1); A.play('brake', 1); A.play('boom', .9); this.shake(1.2); if (Q) for (const [k, q] of this.sp18 || []) { const x = Q.a + k * 10 + 5 - this.S; if (x < 30) { q.f ??= -rr(0, .5) - Math.max(0, Math.abs(x + 8) - 14) * .03; q.leg[0] ??= -rr(0, .3); q.leg[1] ??= -rr(0, .3); } }
      for (let i = 0; i < 34; i++) this.soon(rr(0, 1), () => this.brok18(rr(-34, 12), rr(-.3, .5), rr(-2.4, 2.4), R() < .5 ? 1 : -1, i % 3 === 0)); this.soon(.9, () => { this.shake(1.3); A.play('boom', 1); A.play('whistle', .8); }); this.soon(2.9, () => { A.play('boom', .5); this.shake(.6); }); return true;
    } return false;
  },
  gone18(s) { const Q = this.ms13, q = s > Q.a && s < Q.b && this.sp18?.get(Math.floor((s - Q.a) / 10)); return !!q && q.f !== null && q.f > .1; },   // рельсы проваливаются вместе с пролётом
  brok18(x, y, z, sd, big) { (this.br18 ||= []).push({ x, y, z, vx: rr(-1.4, 1.4), vy: rr(.5, 3), vz: sd * rr(1, 3.4), a: [R() * 6, R() * 6, R() * 6], w: [rr(-4, 4), rr(-3, 3), rr(-5, 5)], t: 0, k: big ? 'gbrev' : 'gdosk', s: rr(.7, 1.1) }); },
  // крен и падение: раз в кадр, до того как всё рисуется
  lean18(dt) {
    const o = this.last?.obj, Q = U.uRl.value, on = this.mode === 'play' && o?.k === 'most' && !o.done; if (this.fl18 && (this.phase === 'lobby' || this.mode !== 'play' || this.phase === 'ride' && !on)) this.fl18 = null;
    const tl = on ? (o.p - .5) * 2 : 0; this.tl13 = (this.tl13 || 0) + (tl - (this.tl13 || 0)) * Math.min(1, dt * 4); if (Math.abs(this.tl13) < .004) this.tl13 = 0; const t = U.uTime.value, a = this.tl13 ? this.tl13 * TILT + S(t * 7.3) * .005 + S(t * 3.1) * .008 * Math.abs(this.tl13) : 0; Q.set(a, a, 0, 0); if (a && this.ms13) U.uRw.value.set(Math.max(rear(this.last.cars.length) - 16, this.ms13.a - this.S), Math.min(26, this.ms13.b - this.S));
    const f = this.fl18; if (f) { f.t += dt; const u = Math.max(0, f.t - .55), k = Math.min(1, f.t / .55); Q.y = f.s * (TILT + .16 * k * k + Math.min(1.5, u * u * .85)); Q.z = -Math.min(60, .4 * k * k + u * u * 5.2); Q.w = f.s * Math.min(5, u * 2.6); Q.x = f.s * TILT * (1 - Math.min(1, u * 1.2)); }
  },
  // пролёты по 10 метров: за хвостом поезда обваливаются сами, под треснувшим бортом падают опоры
  most18(Q, F, w, L, dt, o) {
    const g = this.g, B = g.B.most19, V = this.sp18 ||= new Map(), S0 = this.S, n = this.last?.cars?.length || 4, tail = rear(n), N = Math.round(MOST / 10); if (!B?.p) return; const i0 = Math.max(0, Math.floor((S0 + F - w - 14 - Q.a) / 10)), i1 = Math.min(N - 1, Math.floor((S0 + F + w + 14 - Q.a) / 10));
    for (let i = i0; i <= i1; i++) {
      const x = Q.a + i * 10 + 5 - S0; let q = V.get(i); if (!q) V.set(i, q = { leg: [null, null], f: x < tail - 14 ? 9 : null, h: (i * 37 % 11) / 11 - .5 }); if (q.f === 9 && q.leg[0] === null) q.leg = [9, 9];
      if (q.f === null && x + 5 < tail - 3 - 6 * Math.abs(q.h)) { q.f = 0; q.leg[0] ??= 0; q.leg[1] ??= 0; this.au.play('wood', .45); this.au.play('crack', .3); this.shake(.12); for (let k = 0; k < 5; k++) this.brok18(x + rr(-4, 4), 0, rr(-2, 2), R() < .5 ? 1 : -1, k === 0); for (let k = 0; k < 8; k++) g.parts.add({ x: x + rr(-5, 5), y: rr(-.5, .4), z: rr(-2.4, 2.4), vx: rr(-1, 1), vy: rr(.4, 1.6), vz: rr(-1.5, 1.5), s: rr(.5, 1), gs: 1.5, life: rr(1, 1.8), cell: 15, col: [.78, .8, .86], a: .35, drag: 1, rot: R() * 6 }); }
      if (q.f !== null) q.f += dt; const f = Math.max(0, q.f ?? 0); if (f < 2.6) B.add('gprol', mk(M, x, -4.9 * f * f, 0, f * q.h * 1.6, i % 2 ? PI : 0, f * (q.h > 0 ? .55 : -.5)));
      for (const e of [0, 1]) { const sd = e ? 1 : -1; if (q.leg[e] !== null) q.leg[e] += dt; const l = Math.max(0, q.leg[e] ?? 0); if (l < 2.8) B.add('gopor', mk(M, x + 5, -l * l * 4.2, sd * l * 1.2, sd * Math.min(1.4, l * l * .8), sd > 0 ? PI : 0, 0)); }
      if (q.f === null && i % 2 === 0) L.push([x, 2.6, 3.4, 6.5, [.5, .8, 1.3]]);
    }
    for (const e of [Q.a - .6, Q.b + .6]) if (Math.abs(e - S0 - F) < w + 8) { const x = e - S0, d = e > Q.a ? 1 : -1; B.add('gvor', mk(M, x, 0, 0, 0, d > 0 ? PI : 0, 0, 1.1)); L.push([x - d * .8, 3.2, 2.4 * -d, 6.5, [2.4, 1.5, .5]]); for (let i = -7; i <= 7; i++) if (Math.abs(i) > 1.6) g.B.way13?.p && g.B.way13.add('ldina', mk(M, x + d * 1.5 + S(i * 5) * .7, -.25, i * 2.3, 0, i * 1.7, 0, 1.5 + S(i * 3) * .4)); }
    const K = this.br18 ||= []; for (let i = K.length; i--;) { const q = K[i]; q.t += dt; q.vy -= 13 * dt; q.x += (q.vx - this.tv) * dt; q.y += q.vy * dt; q.z += q.vz * dt; for (let k = 0; k < 3; k++) q.a[k] += q.w[k] * dt; if (q.y < -13 || q.t > 4) { K.splice(i, 1); continue; } B.add(q.k, mk(M, q.x, q.y, q.z, q.a[0], q.a[1], q.a[2], q.s)); }
    if (R() < dt * 26) g.parts.add({ x: F + rr(-w, w), y: rr(-9, -4), z: rr(-16, 16), vx: -this.tv * .4, vy: .2, vz: rr(-.6, .6), s: rr(2, 4), gs: .6, life: rr(2, 4), cell: 15, col: [.3, .5, .8], a: .14, fin: .8, rot: R() * 6 });
    // куда встать: по полу к нужному борту бегут огни, у самого борта горит полоса
    if (o?.k !== 'most' || o.done || o.st < 3 || this.fl18) return; const to = o.st === 3 ? -1 : 1, t = U.uTime.value; if (Math.abs(o.p - .5) < .06 && this.L.z * to > .6) return;
    for (let c = 0; c < n; c++) { const X = carC(c), x0 = c ? X - 4.2 : -5, x1 = c ? X + 4.2 : -.6; if (Math.abs(X - this.L.x) > 17) continue; const y = this.L.lv === 2 ? this.Y(2) + .12 : this.Y(1) + .1; for (let k = 0; k < 4; k++) { const x = x0 + (x1 - x0) * (k + .5) / 4; for (let j = 0; j < 3; j++) { const u = (t * 1.1 + j / 3) % 1; g.parts.now({ x, y, z: to * (-1.3 + 2.9 * u), s: .42, asp: .34, cell: 14, col: [2.8, 1.9, .55], a: .85 * S(u * PI), add: 1, rot: PI / 2, flat: 1, tr: 1 }); } g.parts.now({ x, y, z: to * 1.72, s: 1.25, asp: .16, cell: 14, col: [2.6, 1.8, .5], a: .5 + .25 * S(t * 7), add: 1, flat: 1, tr: 1 }); } }
  },
};
// шкала: поезд сзади на прогнувшихся рельсах, крен настоящий; полоска снизу считает, сколько ещё продержимся криво
export const UM18 = {
  most18(o, on) {
    this.set('bal18', on && o.k === 'most' && o.v > .02 && o.st !== 2 ? 1 : 0, v => { this.bl18_?.remove(); this.bl18_ = null; if (!v) return; const d = this.bl18_ = document.createElement('div'); d.className = 'bal18'; d.innerHTML = `<b></b><svg viewBox="0 0 120 92"><path class="up" d="M60 2l10 12h-6v8h-8v-8h-6z"/><path class="dw" d="M60 90l10-12h-6v-8h-8v8h-6z"/><g class="t"><path class="r" d="M22 64h76"/><path class="c" d="M36 32q24-12 48 0v24H36z"/><path class="g" d="M43 37h13v10H43zM64 37h13v10H64z"/><circle cx="46" cy="59" r="4.500"/><circle cx="74" cy="59" r="4.500"/></g></svg><i><u></u></i>`; this.h.bn.after(d); });
    const d = this.bl18_; if (!d || !o) return; const b = (o.p - .5) * 2, bad = (o.hot || 0) / 250, hot = Math.abs(b) > MCR, sd = o.st === 3 ? 1 : o.st === 4 ? -1 : 0; d.style.setProperty('--b', b.toFixed(3)); d.style.setProperty('--q', (1 - bad).toFixed(3)); d.classList.toggle('hot', hot); d.classList.toggle('low', bad > .03); if (d._s !== sd) { d._s = sd; d.dataset.s = sd; }
    const side = q => q > 0 ? 'к верхнему борту' : 'к нижнему борту', w = hot ? `Сорвёмся через ${Math.max(1, Math.ceil((1 - bad) * MBAD))}! Все ${side(b)}` : sd ? `Опоры трещат: все ${side(sd)}` : 'Мост гнилой. Держите поезд ровно'; if (d._w !== w) { d._w = w; d.firstChild.textContent = w; }
  },
};
