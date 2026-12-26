// Финал 10.0. Последний перегон: поджигатели на санях бросают факелы в хвост, или лавина глотает вагон за вагоном. Горит и пропадает только то, что не отбили.
// Концовка складывается из забега, и каждая рассказывает свою историю (src/kino31.js). Игроку условия нигде не показываем. Подмешивается в Sim
import { T, BOSS, MINI, FLY, nutK, trainK } from './data.js'; import { W, FURN, carC, carX, rear, carAt, closed, setTail, tailX, gapX } from './train.js'; import { biomeAt } from './route.js';
const R = Math.random, hyp = Math.hypot, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
// по порядку: какая подходит первой, та и будет. n вагонов доехало, ok тормоз, star звезду украли, cur сколько напастей, hp ёлка, heat жар на въезде, clean ни вагона не потеряли и никто не падал, help скольким помогли
export const ENDS = ['sled', 'krah', 'logovo', 'maski', 'rostok', 'nebo', 'son', 'pir', 'tiho'];
export const end30 = q => q.n <= 2 ? 'sled' : !q.ok ? 'krah' : q.star ? 'logovo' : q.cur >= 2 ? 'maski' : q.hp < .4 ? 'rostok' : q.heat >= 96 ? 'nebo' : q.clean && q.hp >= .9 ? 'son' : q.help >= 2 ? 'pir' : 'tiho';
export const FI30 = {
  finGo() {
    const L = this.node.s - this.train.S, n = this.train.cars.length, k = biomeAt(this.seed, this.node.s - 80), lav = k === 'forest' || k === 'ice'; this.boss = null; this.inc = null; this.mnAt = null; this.zn = null; this.obj = { k: 'fin', st: 1, v: 0, need: 1, x: FURN.x, z: FURN.z, L0: L, p: 0, hot: lav ? 128 : 0, sv: 0, cells: Array(n).fill(0), aT: 3, eT: 7, d: 27 }; this.train.heat = Math.max(this.train.heat, 80); this.ev({ t: 'miss', k: 'fin', st: 1 }); this.ev({ t: 'fin30', k: lav ? 1 : 0 });
  },
  fin(o, dt) {
    const t = this.train, c = this.act().length, L = this.node.s - t.S, n = t.cars.length, lav = o.hot & 128; o.v = cl(1 - L / o.L0, 0, 1); o.cells.length = n; this.burst = Math.max(this.burst, 2);
    if (this.tl) { const q = this.tl; o.tv = Math.min(14, (o.tv || .5) + dt * 5); this.shift8(o.tv * dt); if (q.o > 24) { this.cut9(); o.cells.length = t.cars.length; } } else if (o.st === 1) lav ? this.finL30(o, dt, c, n) : this.finA30(o, dt, c, n, L);
    if (o.st === 1) {
      if (!lav) t.heat = Math.max(t.heat, 82); else t.heat = Math.max(t.heat, 34); if ((o.eT -= dt) <= 0 && L > 130) { o.eT = 9 - .7 * c; const K = [T.elf, T.jack, T.elf, T.fuse, T.ginger]; this.drop(K[R() * (this.leg > 6 ? 5 : 3) | 0], 1 + c); }
      if (L < 105) { this.step8(2); o.p = 0; for (const e of this.en) if (e.ar30) { e.ar30 = 0; e.load = 0; e.sr = 1; } }
    } else { if (!(o.prs > 0)) o.sv = Math.max(0, o.sv - dt * .15); else o.prs -= dt; o.p = Math.min(1, o.sv / (3 + 1.3 * c)); if (o.p >= 1 && !o.ok) { o.ok = 1; this.ev({ t: 'finb' }); } }
  },
  // ---------- поджигатели ----------
  finA30(o, dt, c, n, L) {
    const t = this.train, A = this.en.filter(e => e.ar30 && e.hp > 0), last = n - 1, F = this.en.filter(e => e.vk === 'fak'), on = F.filter(f => carAt(f.x, n) === last).length; if ((o.aT -= dt) <= 0 && A.length < 1 + (c > 1 ? 1 : 0) + (n > 5 ? 1 : 0) && L > 150) { o.aT = 4.5 - .4 * c; const s = o.as = -(o.as || 1), e = this.spawn(T.sled, rear(n) - 16, s * 5.6, 0), h = (15 + 7 * c) * (1 + .05 * this.leg); Object.assign(e, { ar30: 1, load: 2, s, hp: h, mhp: h, cd: 2.2, sp: 7 }); }
    o.cells.forEach((v, i) => { const k = F.filter(f => carAt(f.x, n) === i).length; o.cells[i] = cl(v + (k ? (.018 + .015 * k) : -.05) * dt, 0, i === last && n > 2 ? 1 : .95); }); o.p = o.cells[last] || 0; if (o.p > .6 && !o.wn) { o.wn = 1; this.ev({ t: 'finw', i: last, d: 5 }); } if (o.p < .4) o.wn = 0;
    if (n > 2 && o.p >= 1) { o.wn = 0; o.tv = .5; this.tl = { i: last, o: .01 }; setTail(last, .01); this.ev({ t: 'cut', x: r2(gapX(last - 1)) }); this.ev({ t: 'finc', i: last }); for (const f of F) if (carAt(f.x, n) === last) this.gone30(f); }
    o.fN = on;
  },
  // сани держатся у хвоста и бросают факелы; без саней нет и огня
  arson30(e, dt) {
    const o = this.obj, n = this.train.cars.length; if (o?.k !== 'fin' || o.st !== 1) { e.ar30 = 0; return false; } const X = carC(n - 1) + S(this.time * .7 + e.id) * 3.4, Z = e.s * (5.3 + S(this.time * 1.7 + e.id) * .35); e.x += cl(X - e.x, -7 * dt, 7 * dt); e.z += cl(Z - e.z, -4 * dt, 4 * dt); e.a = 0; e.st = 0; e.cd -= dt; if (e.cd > 0 || Math.abs(e.x - X) > 3 || this.tl) return true;
    e.cd = 3.4 - .25 * this.act().length; const F = this.en.filter(q => q.vk === 'fak'); if (F.length > 4 + this.act().length) return true; const i = R() < .8 ? n - 1 : Math.max(1, n - 2), l = closed(this.train.cars[i]) && R() < .45 ? 2 : 1, x = r2(carC(i) + (R() - .5) * 7), z = r2((R() - .5) * 3); this.ev({ t: 'fakT30', i: e.id, x0: r1(e.x), z0: r1(e.z), x, z, y: l, d: .75 }); this.later(.75, () => { if (this.obj !== o || o.st !== 1 || carAt(x, this.train.cars.length) !== i || x < tailX()) return; this.vesh30('fak', x, z, l, 3.5 + 1.5 * this.act().length, { bT: 1, r: .7 }); }); return true;
  },
  v_fak(e, dt) { if ((e.bT -= dt) > 0) return; e.bT = 1; this.hitTrain(.35, e.x, e.z, 1); for (const p of this.up()) if (p.lv === e.lv && hyp(p.x - e.x, p.z - e.z) < 1.15) this.hitP(p, .25, Math.atan2(p.z - e.z, p.x - e.x)); for (const q of this.en) if (q !== e && q.lv === e.lv && q.hp > 0 && q.t !== T.vesh && hyp(q.x - e.x, q.z - e.z) < 1.2) this.quiet9(() => this.hurt(q, 1, null, 0, 0, 4)); },
  // ---------- лавина ----------
  finL30(o, dt, c, n) {
    const t = this.train, vA = 8.3 + (o.sg > 0 && o.sg < 2.4 ? 4 : 0); o.d = Math.min(38, o.d + (t.v - vA) * dt); o.x = rear(n) - o.d; o.p = cl(1 - o.d / 30, 0, 1); for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t) && e.x < o.x + 1) this.kill(e, null, 0, 3, 9);
    if (o.sg > 0) o.sg -= dt; else if ((o.sT = (o.sT ?? 9) - dt) <= 0) { o.sT = 8 + R() * 3; o.sg = 3.9; this.ev({ t: 'surge14', w: 1.5 }); } if (o.p > .72 && !o.wn) { o.wn = 1; this.ev({ t: 'finw', i: n - 1, d: 5 }); } if (o.p < .5) o.wn = 0;
    if (o.d > .5) return; o.d = 21; o.wn = 0; this.ev({ t: 'lavhit', x: r1(rear(n)) }); if (n > 2) { this.tl = { i: n - 1, o: .01 }; setTail(n - 1, .01); this.cut9(); o.cells.length = t.cars.length; } else { this.hitTrain(t.max * .2, rear(n) + 2, 0, 1); for (const p of this.up()) if (p.lv) this.hitP(p, .75, 0); }
  },
  finV(v) { const o = this.obj; return o.st === 2 ? 8.6 * (1 - .62 * o.p) : o.hot & 128 ? cl(v, 6.6, 12) : 8.6; },
  home() {
    const o = this.obj, t = this.train, ok = o?.k === 'fin' && o.ok, q = { n: t.cars.length, ok: o?.k !== 'fin' || ok, star: this.star30, hp: t.hp / t.max, cur: (this.cond || []).length, help: this.help30 || 0, heat: t.heat, clean: !this.lost31 && !this.dn31 }, k = end30(q); this.obj = null; this.tl = null; setTail(99, 0); this.reward(50 + (ok ? 25 : 0) + (k === 'pir' || k === 'son' ? 30 : 0)); if (!ok && o?.k === 'fin') this.ev({ t: 'crash9' });
    this.ev({ t: 'win', leg: this.leg, m: Math.round(t.S), ok: ok ? 1 : 0, f: o?.k === 'fin' ? 1 : 0, e: k, hp: r2(q.hp), w: q.n });
  },
};
