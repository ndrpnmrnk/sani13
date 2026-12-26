// Миссии, где команда делится. Появляются только вдвоём и больше. Подмешивается в Sim.
// «Застава»: один уезжает на аэросанях далеко вперёд к закрытому шлагбауму, остальные ведут поезд. Разведчик крутит ворот и видит цвет лампы, поезд дёргает рычаг того же цвета.
// «Гудок в метели»: поезд встал, вдали заблудились люди. Одни уходят за ними в темень, другие держат поезд и гудят: на гудок потерявшиеся отзываются огнём, а волки цепенеют.
import { T, E, MINI, BOSS, nutK } from './data.js'; import { TRX, FURN, W, rear, carC } from './train.js'; import { route, HALF, extend } from './route.js'; import { SLED } from './way10.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const ZS = { go: 152, v: 2.7, cr: [-1.6, 6.2], lit: 1.1, hint: .35, steps: 3 }, LEV = [[-2.55, -1.65], [2.45, -1.65], [4.25, -1.55]], GD24 = { cd: 9, near: 20, show: 5, T: 130, v: 4.3 };
// рычаги стоят на открытой площадке с ёлкой; ворот — у будки рядом со шлагбаумом
export const levAt = i => [TRX + LEV[i][0], LEV[i][1]], outS = o => o && (o.k === 'zast' || o.k === 'gud');
export const pick24 = (w, p) => {
  const o = w.obj; if (!outS(o) || o.done || p.mg || p.down || p.carry || p.hold) return null;
  if (o.k === 'zast') {
    if (o.st === 0 && Math.abs(o.x - TRX) < 2.5 && (p.lv === 1 && Math.abs(p.x - o.x) < 2.6 && p.z > -.2 || !p.lv && hyp(p.x - o.x, p.z - o.z) < 3.2)) return { k: 'sled24' };   // Песец катит рядом с поездом и садится прямо с доски
    if (p.out === 2 && o.st === 2 && hyp(p.x - o.parts[0].x - ZS.cr[0], p.z - ZS.cr[1]) < 1.9) return { k: 'vorot' };
    if (p.lv === 1 && !p.out && o.st === 2) { let b = -1, bd = 1.5; for (let i = 0; i < 3; i++) { const [x, z] = levAt(i), d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = i; } } if (b >= 0) return { k: 'lev24', i: b }; }
  }
  if (o.k === 'gud') { if (p.lv === 0) for (let i = 0; i < o.parts.length; i++) { const q = o.parts[i]; if (!q.s && hyp(q.x - p.x, q.z - p.z) < 2.4) return { k: 'lost24', i }; } if (p.lv === 1 && !(p.coal > 0) && !(o.hot & 1) && hyp(p.x - FURN.x, p.z - FURN.z) < 2) return { k: 'gudok' }; }
  return null;
};
export const S24 = {
  crew24() { return this.up().filter(p => !p.out); }, scouts24() { return this.act().filter(p => p.out); },
  back24(p, far) { p.out = 0; p.lv = 1; p.x = TRX + (R() - .5) * 3; p.z = 1; p.vx = p.vz = 0; p.bkT = this.time + .4; if (!p.down) p.inv = Math.max(p.inv, 1.2); this.ev({ t: 'lv', n: p.n, l: 1, x: r2(p.x), z: r2(p.z), bk: 1 }); if (far) this.ev({ t: 'back24', n: p.n }); },
  // ---------- застава ----------
  zastGo() {
    let G = ZS.go; const S = this.train.S, A = route(this.seed).arch; for (let i = 0; i < 12 && A.some(a => Math.abs(a - S - G) < 13); i++) G -= 4; while (this.node.s - S < G + 45) { extend(this.seed, this.ni, S, 60); this.log.push(['x', this.ni, S]); this.ev({ t: 'ext', i: this.ni, S, q: this.log.length }); }
    const q = []; for (let i = 0; i < ZS.steps; i++) { let c; do c = 1 + (R() * 3 | 0); while (c === q[i - 1]); q.push(c); }
    this.obj = { k: 'zast', st: 0, v: 0, need: 1, x: rear(this.train.cars.length) - 9, z: SLED.z, hot: 0, p: 0, G0: G, G, q, i: 0, lt: 0, bad: 0, wT: 2.5, parts: [{ x: G, z: 0, s: 0 }, ...LEV.map((_, i) => ({ x: levAt(i)[0], z: levAt(i)[1], s: 0 }))], cells: [0] };
  },
  sit24(p) { const o = this.obj; o.st = 1; o.hot = p.n + 1; p.out = 1; p.lv = 0; p.mg = null; p.lp = 0; p.spin = 0; p.x = o.x; p.z = o.z; this.dropPart(p); p.inv = Math.max(p.inv, 1); this.ev({ t: 'sled24', n: p.n, x: r2(o.x), z: r2(o.z) }); const c = this.act().length; o.gz = 1; for (let i = 0; i < 2 + c; i++) { const e = this.spawn([T.elf, T.elf, T.ginger, T.jack, T.elf, T.elf][i % 6], o.G + (R() - .5) * 9, 4.5 + R() * 5, 0); e.gz = 1; e.st = 0; } this.burst = Math.min(this.burst, 1.5); },
  lev24(p, i) {
    const o = this.obj; if (o.bad > 0) return; const want = o.q[o.i], ok = o.lt && i + 1 === want; o.parts[i + 1].s = 1; o.pl = .5; this.ev({ t: 'lev24', n: p.n, i, ok: ok ? 1 : 0, w: o.lt ? 0 : 1, x: r1(o.parts[i + 1].x), z: r1(o.parts[i + 1].z) }); if (ok) return this.bolt24(p); if (!o.lt) return;
    o.bad = 1.6; o.p = 0; o.lt = 0; for (let k = 0; k < 2; k++) { const e = this.spawn(T.elf, o.G + (R() - .5) * 6, 8 + R() * 2, 0); e.gz = 1; }
  },
  bolt24() { const o = this.obj; o.i++; o.lt = 0; o.p = 0; o.hT = 0; o.cells[0] = o.i / ZS.steps; this.ev({ t: 'bolt24', k: o.i, x: r1(o.G) }); if (o.i < ZS.steps) return; const c = this.act().length; o.done = true; o.st = 9; o.T = 5; this.reward(12); this.gain(16 * nutK(c)); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k: 'zast', st: 9 }); this.gift10(c); },
  zast(o, dt) {
    const v = this.train.v, S = this.scouts24(), n = this.train.cars.length; o.G -= v * dt; o.parts[0].x = o.G; if (o.pl > 0 && (o.pl -= dt) <= 0) for (let i = 1; i < 4; i++) o.parts[i].s = 0; if (o.bad > 0) o.bad -= dt;
    if (o.done) { for (const p of S) if (p.x < 5.5 || p.down || p.dead) this.back24(p); if (o.st === 8) o.x -= v * dt; if ((o.T -= dt) <= 0 && !this.scouts24().length) { this.obj = null; for (const e of this.en) if (e.gz) e.gz = 0; } return; }
    o.v = cl(1 - o.G / o.G0, 0, 1);
    if (!o.st) { o.x += cl(TRX + .6 - o.x, -7 * dt, 7 * dt); }
    else {
      const p = S.find(q => q.n === o.hot - 1); if (!p || p.down || p.dead) { if ((o.lost = (o.lost || 0) + dt) > (p ? 2.5 : .5)) { o.lost = 0; if (p) this.back24(p, 1); o.st = 0; o.hot = 0; o.lt = 0; o.p = 0; o.x = rear(n) - 9; o.z = SLED.z; } }
      else if (o.st === 1) { o.x = p.x; o.z = p.z; if ((o.wT -= dt) <= 0 && o.G - p.x > 24) { o.wT = 3.4; for (let i = 0; i < 2; i++) { const e = this.spawn(T.wolf, p.x - 13 - i * 2, cl(p.z + (i ? 2.4 : -2.4), 4, 10.5), 0); e.gz = 1; e.st = 0; } this.ev({ t: 'howl' }); } if (p.x > o.G - 8) { o.st = 2; p.out = 2; o.sx = o.G - p.x; this.ev({ t: 'foot24', n: p.n }); this.ev({ t: 'miss', k: 'zast', st: 2 }); } }
      else {
        o.x = o.G - (o.sx || 8); const w = p.use24 > this.time; if (w && !(o.bad > 0) && !o.lt) { o.p = Math.min(1, o.p + dt / ZS.lit); if (o.p >= 1) { o.lt = 1; o.hT = 0; this.ev({ t: 'lamp24', c: o.q[o.i], x: r1(o.G) }); } } else if (!w && !o.lt) o.p = Math.max(0, o.p - dt * 1.4);   // знак горит, пока поезд не дёрнет рычаг: держать ворот больше не нужно
       
        o.parts[0].s = o.bad > 0 ? 4 : o.lt ? o.q[o.i] : 0; if (o.lt) { o.hT += dt; if (!(o.pl > 0)) o.parts[o.q[o.i]].s = o.hT > ZS.hint ? 2 : 0; if (!this.crew24().length && o.hT > 2.5) { this.bolt24(); return; } } else if (!(o.pl > 0)) for (let i = 1; i < 4; i++) o.parts[i].s = 0;
      }
    }
    if (o.G < 8.4) { o.done = true; o.st = 8; o.T = 3.5; this.ev({ t: 'missfail', k: 'zast', x: r1(o.G) }); this.ev({ t: 'boom', x: r1(o.G), z: 0, r: 4, y: 0 }); this.hitTrain(7, 4, 0, 1); for (const p of this.up()) if (p.lv && p.x > -4) this.hitP(p, .5, Math.PI); this.jinx14(2); }
  },
  // ---------- гудок в метели ----------
  gudHalt() {
    const o = this.obj, c = this.act().length; this.train.v = 0; this.phase = 'stop'; this.settle(); this.burst = 5; this.mercy = true; const N = 2 + (c > 2 ? 1 : 0); o.need = N; o.parts = Array.from({ length: N }, (_, i) => ({ x: r1((i % 2 ? -1 : 1) * (46 + R() * 13 + (i > 1 ? 9 : 0)) - (i % 2 ? 12 : 0)), z: r1((R() < .5 ? -1 : 1) * (6 + R() * 3.4)), s: 0 })); o.fol = o.parts.map(() => ({ n: -1, w: 0 })); o.st = 1; o.T = GD24.T; this.step8(1); this.ev({ t: 'stop', o: 'gud' }); this.ev({ t: 'miss', k: 'gud', st: 1 }); this.roster();
  },
  gudok24(p) { const o = this.obj; if (o.gT > 0) return; o.gT = GD24.cd; o.sh = GD24.show; this.ev({ t: 'gud24', n: p.n }); for (const e of this.en) if (!e.lv && Math.abs(e.x + 10) > GD24.near + 6 && !BOSS.has(e.t) && !MINI.has(e.t) && e.st !== 8) { e.st = 4; e.stun = 3; } },
  gud(o, dt) {
    if (!o.st) return; const U = this.up(); for (const p of this.act()) { const f = p.lv === 0 && (p.x > 24 || p.x < rear(this.train.cars.length) - 9); if (f && !p.out) p.out = 2; else if (!f && p.out) p.out = 0; }
    if (o.done) return; o.T -= dt; o.gT = Math.max(0, (o.gT || 0) - dt); o.sh = Math.max(0, (o.sh || 0) - dt); o.hot = (o.gT > 0 ? 1 : 0) | (o.sh > 0 ? 2 : 0); o.p = cl(o.T / GD24.T, 0, 1); let left = 0;
    o.parts.forEach((q, i) => {
      if (q.s === 3) return; left++; const F = o.fol[i]; for (const p of U) if (p.lv === 0 && hyp(p.x - q.x, p.z - q.z) < 19 && !F.w) { F.w = 1; const c = this.act().length; for (let k = 0; k < 2 + (c > 2 ? 1 : 0); k++) { const e = this.spawn(T.wolf, q.x + Math.sign(q.x) * (4 + R() * 4), cl(q.z + (k - 1) * 3, -9, 9), 0); e.gz = 1; e.st = 0; } this.ev({ t: 'howl' }); }
      if (!q.s) return; const near = this.en.some(e => !e.lv && e.hp > 0 && e.st !== 4 && hyp(e.x - q.x, e.z - q.z) < 2.6), p = U.find(p => p.n === F.n); q.s = near ? 2 : 1; const home = Math.abs(q.x + 10) < 14 || p && p.lv > 0; let tx = home ? cl(q.x, -16, -4) : p ? p.x : q.x, tz = home ? 0 : p ? p.z : q.z; if (near || !home && !p) return;
      const dx = tx - q.x, dz = tz - q.z, d = hyp(dx, dz); if (home || d > 1.8) { const s = Math.min(GD24.v * dt, d); q.x += dx / (d || 1) * s; q.z += dz / (d || 1) * s; } if (home && Math.abs(q.z) < W + .9) { q.s = 3; o.v++; left--; this.gain(8 * nutK(this.act().length)); this.reward(3); this.ev({ t: 'home24', i, x: r1(q.x), z: r1(q.z) }); }
    });
    if (!left || o.T <= 0) { const k = o.v; if (k >= o.need) { this.gift10(this.act().length); for (const p of this.act()) { const L = this.cards(p, 1); if (L[0]) { this.ev({ t: 'gift', n: p.n, o: L[0], m: 1, l: (p.up?.[L[0]] || 0) + 1 }); this.give9(p, L[0]); } } this.done(); o.v = k; } else { o.done = true; this.timer = 16; this.burst = 9; this.ev({ t: 'missfail', k: 'gud', x: -10 }); this.ev({ t: 'objdone' }); } o.st = left ? 8 : 9; for (const e of this.en) e.gz = 0; this.roster(); }
  },
  take24(p, i) { const o = this.obj, F = o.fol[i]; F.n = p.n; o.parts[i].s = 1; this.ev({ t: 'call24', n: p.n, i }); },
  // звери и охрана вдали от поезда: свой простой ум, земля под ними уезжает вместе с дорогой
  guard24(e, dt) {
    const v = this.moving ? this.train.v : 0, D = E[e.t]; e.x -= v * dt; if (e.x < -130 || e.x > 175) { this.en.splice(this.en.indexOf(e), 1); return; } if (e.st === 4) { if ((e.stun -= dt) <= 0) e.st = 0; return; } let p = null, d = 1e9; for (const q of this.up()) if (q.out) { const w = hyp(q.x - e.x, q.z - e.z); if (w < d) { d = w; p = q; } }
    e.cd = Math.max(0, (e.cd || 0) - dt); if (e.st === 1) { if ((e.tm -= dt) <= 0) { e.st = 2; e.tm = .25; if (p && d < 1.1 + e.r) this.hitP(p, D.dmg || .5, e.a); } return; } if (e.st === 2) { if ((e.tm -= dt) <= 0) e.st = 0; return; } e.st = 0; if (!p || d > 34) return; const a = Math.atan2(p.z - e.z, p.x - e.x); e.a += angd(a, e.a) * Math.min(1, dt * 8); if (d > .85 + e.r) { const s = Math.min(D.sp * (p.out === 1 ? 2.6 : 1.05), d > 9 && p.out === 1 ? 17 : 15) * dt; e.x += Math.cos(a) * s; e.z += Math.sin(a) * s; for (const q of this.en) if (q !== e && q.gz) { const x = e.x - q.x, z = e.z - q.z, l = hyp(x, z); if (l < e.r + q.r && l > .01) { const k = (e.r + q.r - l) / 2; e.x += x / l * k; e.z += z / l * k; } } e.z = cl(e.z, -HALF + .4, HALF - .4); } else if (e.cd <= 0) { e.st = 1; e.tm = D.wind || .5; e.cd = 1.5; }
  },
};
