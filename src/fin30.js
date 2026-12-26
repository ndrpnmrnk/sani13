// Последний перегон на экране: летящие факелы, горящий хвост, лавина. Сами концовки в kino31.js
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { I } from './icons.js'; import { T } from '../shared/data.js'; import { W, TREE, FURN, carC, rear, carAt, closed } from '../shared/train.js'; import { VK } from '../shared/boss30.js';
const M = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, PI = Math.PI, rr = (a, b) => a + R() * (b - a), hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, pick = a => a[R() * a.length | 0];
export const FC30 = {
  mt30(o) { return o?.k === 'fin' && o.st === 1 ? o.hot & 128 ? 'Больше угля!' : 'Сбивайте факелы' : undefined; },
  marksF30(o) { if (o.st === 2) return [[FURN.x, 3.6, 0, 1, I.valve]]; if (o.hot & 128) return this.heat < 62 ? [[FURN.x, 3.6, 0, 1, I.ember]] : []; return [...this.v.values()].filter(e => e.t === T.vesh && e.load === VK.fak).slice(0, 4).map(e => [e.x, this.Y(e.lv) + 2.2, e.z, 1, I.burn]); },
  finV30(o, s, dt, t, op) {
    const g = this.g, P = g.parts, n = s.cars.length; g.fire.jet(4.6, 5, 0, -.35, 1, 0, 1.9, .55, 3, 1.3, undefined, 1.8); g.light(4, 6, 0, 9, [3.4, 1.6, .5]); this.brk = Math.max(this.brk || 0, o.st === 2 ? .2 + o.p * .6 : .1); if (o.hot & 128) return;
    // чем дольше горят факелы, тем сильнее пылает вагон
    (o.cells || []).forEach((v, i) => { if (!i || v < .06 || i >= n && !s.tl) return; const X = carC(Math.min(i, n - 1)) - (s.tl && i >= s.tl.i ? s.tl.o : 0), N = Math.ceil(v * 8); if (Math.abs(X - this.fx) > 34) return; for (let j = 0; j < N; j++) { const x = X - 4.3 + (j * 3.37 % 8.6), z = S(j * 2.4 + i) * 1.7, f = (1 + .25 * S(t * 10 + j * 2)) * (.5 + v); g.fire.jet(x, closed(s.cars[i]) && !op ? 3.95 : 1.3, z, -.3, 1, 0, 1.7 * f, .55, j + 140 + i * 9, 1.15, undefined, 1.3); } g.light(X, 4, 1.4, 6 + 8 * v, [5 * v, 2.2 * v, .6 * v]); if (R() < dt * 16 * v) P.add({ x: X + rr(-4, 4), y: 4.6, z: rr(-1, 1), vx: -this.tv * .5, vy: rr(2, 4), vz: 0, s: .8, gs: 1.8, life: 1.6, cell: 15, col: [.05, .045, .06], a: .55, rot: R() * 6 }); if (v > .7 && R() < dt * 20) P.add({ x: X + rr(-4, 4), y: rr(1.4, 4.4), z: rr(-2, 2), vx: -this.tv * .6, vy: rr(1, 4), vz: 0, s: .06, life: 1.2, cell: 10, col: [3, 1.3, .3], a: 1, add: 1 }); });
    if (s.tl) { const X = carC(s.tl.i) - s.tl.o; for (let j = 0; j < 9; j++) { const f = 1 + .25 * S(t * 10 + j * 2); g.fire.jet(X - 4.5 + j * 1.12, op ? 1.3 : 3.9, S(j * 2.4) * 1.5, -.3, 1, 0, 2.6 * f, .8, j + 140, 1.2, undefined, 1.3); } g.light(X, 4.4, 2, 15, [6, 2.6, .7]); }
  },
  evFn30(m) {
    const g = this.g, A = this.au, near = x => cl(1.15 - Math.abs(x - this.L.x) / 30, .12, 1); if (m.t === 'fin30') { this.shake(.4); A.play(m.k ? 'growl' : 'whistle', .9); if (m.k) A.play('boom', .5); return true; }
    if (m.t === 'fakT30') { this.toss('obj30', 'fakel30', [m.x0, 2, m.z0], [m.x, this.Y(m.y) + .4, m.z], m.d, 0, () => { this.boom(m.x, m.z, 1, [3, 1.3, .4], m.y); this.spark(m.x, this.Y(m.y) + .5, m.z, 12, [3, 1.5, .4], m.y); A.play('fire', .7 * near(m.x)); }); for (let i = 0; i < 12; i++) this.soon(i * m.d / 12, () => { const k = i / 12, y = 2 + (this.Y(m.y) - 1.6) * k + S(k * PI) * 2; g.parts.add({ x: m.x0 + (m.x - m.x0) * k, y, z: m.z0 + (m.z - m.z0) * k, vx: 0, vy: .5, vz: 0, s: .3, gs: -.3, life: .4, cell: 10, col: [3, 1.4, .4], a: .8, add: 1 }); }); A.play('kwhoo', .5 * near(m.x)); return true; }
    return false;
  },
};
export const UF30 = {
  finEnd() { this.cardsOff(); },
};
