// Происшествия версии 8.4: лавина, почтовые аэросани, вагонетка с припасами, камень кометы и побег до вокзала. Подмешивается в Sim.
import { T, E, BOSS, MINI, FLY, nutK, trainK, speedOf, lv } from './data.js'; import { W, LOCO, FURN, carX, carC, gapX, rear, carAt, panelsOf, closed, setTail, tailX } from './train.js'; import { spots, cartPath } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
export const SLED = { z: 3.9 }, SNOW = 3;   // снега в сугробе на крыше
// сугробы на крышах и бочка с талым снегом на платформе с ёлкой
export const drifts = cars => { const L = []; cars.forEach((k, i) => { if (!i) return; if (k === 'tree') L.push({ x: r1(carC(i) + 3.5), z: -1.3, hp: 6, max: 6, l: 1 }); else if (closed(k)) L.push({ x: r1(carC(i) + (i % 2 ? 3.3 : -3.3)), z: i % 2 ? 1.1 : -1.1, hp: SNOW, max: SNOW, l: 2 }); }); return L; };
export const W10 = {
  // ---------- кто уже ждёт на месте ----------
  guards(n) {
    const S = n.s - this.train.S, Q = spots(n), c = this.act().length, put = (t, x, z, st = 0) => { const e = this.spawn(t, x + S, z, 0); e.wt = 1; e.st = st; e.a = R() * 6.28; return e; }; this.gdN = this.ni;
    if (this.leg > 1) for (let i = 0; i < 2; i++) put(T.mimic, -20 + R() * 28, (R() < .5 ? 1 : -1) * (6 + R() * 2.2), 5); if (['nest', 'barr', 'switch', 'cart', 'pas'].includes(n.o)) { const P = Q.p.length ? Q.p : [[8, -5], [8, 5]], N = 3 + c * 2; for (let i = 0; i < N; i++) { const [x, z] = P[i % P.length]; put(i % 5 === 4 && this.leg > 2 ? T.jack : T.elf, x + (R() - .5) * 4, cl(z - Math.sign(z || 1) * (1 + R() * 1.4), -8.6, 8.6)); } }
  },
  // стоит и ждёт, пока поезд подъезжает
  wait9(e, mv, dt, L0) { if (!mv) { e.wt = 0; return false; } e.x -= this.train.v * dt; if (e.x < L0 - 30) this.en.splice(this.en.indexOf(e), 1); return true; },
  // ---------- комета: камень в крыше ----------
  stone(o, dt) {
    const c = this.act().length, C = o.cells, q = o.qi; o.nests.forEach(n => { if (n.hp < n.max && (n.t = (n.t || 0) + dt) > 7) { n.t = 0; n.hp++; } }); if (o.st === 1) { if ((o.hT = (o.hT || 0) + dt) > Math.max(4.5, 8 - .8 * c)) { o.hT = 0; const L = [q, q + 1, q - 1].filter(i => i >= 4 && i < C.length && closed(this.train.cars[i >> 2]) && C[i] < .2); if (L.length) { C[L[0]] = Math.max(C[L[0]], .35); this.ev({ t: 'spit', x: r1(o.sx), i: L[0] }); } } if (o.wet > 0) o.wet -= dt; if (o.p <= 0) { o.p = 0; this.step8(2); } }
    if (o.st === 2 && !(o.shv > 0)) o.v2 = Math.max(0, (o.v2 || 0) - dt * .5); if (o.shv > 0) o.shv -= dt;
  },
  cool(x) { const o = this.obj; if (o.st !== 1 || Math.abs(x - o.sx) > 1.9) return; o.p -= [0, .26, .17, .13, .105][this.act().length] || .1; o.wet = 2.5; this.ev({ t: 'cool', x: r1(o.sx), p: r2(Math.max(0, o.p)) }); },
  shove(p, dt) { const o = this.obj, need = 1.6 + 1.5 * this.act().length; p.use = true; o.shv = .3; o.v2 = (o.v2 || 0) + dt; p.prog = Math.min(1, o.v2 / need); if (o.v2 >= need) { this.ev({ t: 'stone', x: r1(o.sx), a: o.sd }); this.step8(3); for (const e of this.en.slice()) if (!e.lv && Math.abs(e.x - o.sx) < 4) this.hurt(e, 14, p, 0, 3, 3); } },
  // ---------- лавина ----------
  lav(o, dt) {
    const t = this.train, c = this.act().length, n = t.cars.length, vA = 8.1 + .11 * Math.min(9, this.leg) + (o.sg > 0 && o.sg < 2.4 ? 4.2 : 0); if (o.done) { o.d += 6 * dt; o.x = rear(n) - o.d; if ((o.T -= dt) <= 0) this.obj = null; return; }
    o.d = Math.min(40, o.d + (t.v - vA) * dt); o.T -= dt; o.v = 1 - o.T / o.T0; o.x = rear(n) - o.d; o.p = cl(o.d / 40, 0, 1); for (const e of this.en.slice()) if (!e.lv && !BOSS.has(e.t) && !MINI.has(e.t) && e.x < o.x + 1) this.kill(e, null, 0, 3, 9);
    // лавина идёт рывками: сначала рёв, через полторы секунды она прыгает вперёд. Спасает только запас хода
    if (o.sg > 0) o.sg -= dt; else if ((o.sT = (o.sT ?? 8) - dt) <= 0 && o.T > 5) { o.sT = 6.5 + R() * 2.5; o.sg = 3.9; this.ev({ t: 'surge14', w: 1.5 }); }
    // с горы на хвост съезжает нечисть
    if ((o.eT = (o.eT ?? 5) - dt) <= 0 && o.T > 6) { o.eT = 8.5 - .6 * c; for (let i = 0; i < 1 + c + (this.leg > 5 ? 1 : 0); i++) { const j = Math.max(1, n - 1 - (i % 2)), e = this.spawn(i % 3 === 2 ? T.jack : T.elf, carC(j) + (R() - .5) * 8, (R() - .5) * 3, closed(t.cars[j]) ? 2 : 1); e.st = 8; e.tm = .9 + i * .18; } }
    if (o.d <= .6) { o.d = 9; t.heat = Math.max(0, t.heat - 14); this.ev({ t: 'lavhit', x: r1(rear(n)) }); this.hitTrain(6.5, rear(n) + 2, 0, 1); const P = panelsOf(t.cars); P.forEach((q, i) => { if (q.c === n - 1) this.hitPan(i, 1.6); }); for (const p of this.up()) if (p.lv && p.x < carX(n - 1).x1) { this.hitP(p, .75, 0); p.x = Math.min(carX(n - 1).x1 - .5, p.x + 4); } }
    if ((o.bT -= dt) <= 0) { o.bT = Math.max(1.3, 3.3 - .45 * c) * (.8 + R() * .4); o.bN = (o.bN || 0) + 1; const U = this.up(), p = U.length ? pick(U) : null, row = o.bN % 3 === 0 ? 3 : 1, w0 = (R() < .5 ? -1 : 1) * 3.7; for (let z_ = 0; z_ < row; z_++) this.later(z_ * .28, () => { const x = r1(cl((p ? p.x : -12) + (row > 1 ? w0 * (z_ - .5) : (R() - .5) * 5), rear(n) + 1, 4)), i = carAt(x, n), l = i >= 0 && closed(t.cars[i]) ? 2 : 1, z = r1((R() - .5) * 2.6); this.ev({ t: 'glyba', x, z, r: 1.7, d: 1.15, y: l }); this.later(1.15, () => { for (const q of this.up()) if (q.lv === l && hyp(q.x - x, q.z - z) < 1.85) this.hitP(q, .75, 0); const P = panelsOf(t.cars), h = P.findIndex(q => q.s === 0 && Math.abs(q.x - x) < 5.5); if (h >= 0 && l === 2) this.hitPan(h, 1.3); this.pn = null; this.area(x, z, 1.9, 6, null, 2, 3, l); }); }); }
    if (o.T <= 0) { o.done = true; o.T = 4; o.st = 9; this.reward(12); this.gain(16 * nutK(c)); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k: 'lav', st: 9 }); this.gift10(c); }
  },
  // ---------- почтовые аэросани: старик едет рядом, волки его догоняют ----------
  drez(o, dt) {
    if (o.done) { o.x += (o.st === 9 ? 5 : -7) * dt; if ((o.T -= dt) <= 0) this.obj = null; return; } const c = this.act().length, n = this.train.cars.length, near = this.en.filter(e => e.dz && e.hp > 0 && hyp(e.x - o.x, e.z - o.z) < 2.4).length, x1 = -1; o.hot = near ? 1 : 0; o.x += (near ? .18 : (x1 - o.x0) / 30) * dt; o.v = cl((o.x - o.x0) / (x1 - o.x0), 0, 1); o.p = o.hp / o.mhp;
    if ((o.wT -= dt) <= 0 && o.v < .93) { o.wT = 5.4 - .25 * c; const N = 1 + c + (this.leg > 6 ? 1 : 0); for (let i = 0; i < N; i++) { const e = this.spawn(T.wolf, Math.max(rear(n) - 12, o.x - 15) - i * 1.7, SLED.z + 1 + R() * 3, 0); e.s = 1; e.dz = 1; e.sp *= 1.1; } this.ev({ t: 'howl' }); }
    if (o.hp <= 0) { o.done = true; o.T = 3.5; o.st = 8; this.ev({ t: 'missfail', k: 'drez', x: r1(o.x) }); this.jinx14(2); for (const e of this.en) e.dz = 0; return; }
    if (o.v >= 1) { o.done = true; o.T = 4; o.st = 9; this.reward(8); this.gain(8 * nutK(c)); this.ev({ t: 'objdone' }); this.ev({ t: 'miss', k: 'drez', st: 9 }); for (const e of this.en) e.dz = 0; for (const p of this.act()) { const L = this.cards(p, 1); if (L[0]) { this.ev({ t: 'gift', n: p.n, o: L[0], m: 1 }); this.give9(p, L[0]); } } this.roster(); }
  },
  hunt9(e, D, dt) { const o = this.obj; if (o?.k !== 'drez' || o.done) { e.dz = 0; return false; } const X = o.x + (e.id % 3 - 1) * 1.3 - .4, Z = o.z + (e.id % 2 ? 1.35 : -1.25), dx = X - e.x, dz = Z - e.z, d = hyp(dx, dz); e.cd -= dt; e.st = e.st === 1 && e.tm > 0 ? 1 : 0; if (d > .35) { const k = Math.min(1, (d > 6 ? 9.5 : 5.4) * dt / d); e.x += dx * k; e.z += dz * k; e.a += angd(Math.atan2(dz, dx), e.a) * Math.min(1, dt * 8); } else e.a += angd(Math.atan2(o.z - e.z, o.x - e.x), e.a) * Math.min(1, dt * 8); if (e.st === 1) { if ((e.tm -= dt) <= 0) { e.st = 2; e.tm = .2; o.hp -= 1; this.ev({ t: 'bite', x: r1(o.x), z: r1(o.z) }); } } else if (d < .9 && e.cd <= 0) { e.st = 1; e.tm = D.wind; e.cd = 1.7; } return true; },
  // ---------- вагонетка на горной дороге: на ровном и в гору её толкают, под гору летит сама и сбивает врагов. Без присмотра на спуске опрокинется ----------
  // o.u — пройдено метров, o.w — скорость. hot: 0 стоит, 1 едет, 2 держат враги, 3 опрокинулась, 4 летит с горы
  cart(o, dt) {
    const q = o.nests[0], c = this.act().length, Q = this.cp14 = cartPath(this.node), k0 = Q.at(o.u), near = r => this.up().filter(p => !p.lv && hyp(p.x - q.x, p.z - q.z) < r).length, N = near(3.4);
    if (o.tip > 0) { o.hot = 3; o.w = 0; if (N) { o.tip -= dt * (1 + .4 * (N - 1)); if (o.tip <= 0) { o.tip = 0; this.ev({ t: 'cartup', x: r1(q.x), z: r1(q.z) }); } } o.p = 1 - cl(o.tip / 1.8, 0, 1); return; }
    const L = this.en.filter(e => !e.lv && e.hp > 0 && e.st !== 5 && e.st !== 4 && !e.wt && !(e.frz > 0) && hyp(e.x - q.x, e.z - q.z) < 2.3), down = k0.g < -.045, up = k0.g > .045, J = L.filter(e => e.st !== 8).length, F = J > N && o.w < 2.6, push = (2.45 + .75 * (N - 1)) / (.74 + .18 * c) * (1 - .4 * Math.min(1, J / Math.max(1, N)));   // держат, только если их больше, чем вас; меньше — тормозят
    let T_ = N && !F ? push * (up ? .72 : 1) : 0, A = N ? 5 : 1.6; if (down) { T_ = Math.max(T_, 5.4); A = 4.2; } else if (up && !N) { T_ = -1.4; A = 3; } if (F && !down) { T_ = 0; A = 9; } o.w += cl(T_ - o.w, -A * dt, A * dt); o.hot = F ? 2 : down && o.w > 3 ? 4 : o.w > .3 ? 1 : 0;
    // с разгона сносит тех, кто на пути
    if (o.w > 2.6) for (const e of L) { if (e.crT > this.time) continue; e.crT = this.time + .7; o.w *= .93; const s = Math.sign((e.x - q.x) * -Math.sin(k0.a) + (e.z - q.z) * Math.cos(k0.a)) || 1; this.quiet9(() => this.hurt(e, 5, null, k0.a + s * 1.1, 4, 3)); this.ev({ t: 'carth', x: r1(e.x), z: r1(e.z) }); }
    if (down && o.w > 3.4) { o.al = near(6.5) ? 0 : (o.al || 0) + dt; if (o.al > .9) { o.al = 0; o.tip = 1.8; this.ev({ t: 'cartip', x: r1(q.x), z: r1(q.z) }); } } else o.al = 0;
    o.u = cl(o.u + o.w * dt, 0, Q.L); if (!o.u && o.w < 0) o.w = 0; const k1 = Q.at(o.u); q.x = k1.x; q.z = k1.z; o.x = q.x; o.z = q.z; o.v = o.u / Q.L; o.nests[1].x = o.u; o.nests[1].z = o.w; o.p = 0;
    // четыре засады по пути: вой, и враги выходят с двух сторон впереди
    const W4 = [.1, .32, .55, .78]; if (o.l < 4 && o.v > W4[o.l]) { const i = o.l++, D = Q.at(Math.min(Q.L, o.u + 9)), n = 2 + c + (i > 1 ? 1 : 0) + (this.leg > 5 ? 1 : 0), K = [T.elf, this.leg > 2 ? T.wolf : T.elf, T.jack, this.leg > 4 ? T.wolf : T.elf][i]; for (let j = 0; j < n; j++) this.spawn(K === T.jack && j > 1 ? T.elf : K, D.x + (R() - .3) * 5, j % 2 ? 9.2 : cl(D.z - 3.4, 3.2, 9), 0); if (i === 3) this.spawn(T.ginger, Math.min(22, D.x + 4), 7, 0); this.burst = Math.max(this.burst, 3.5); this.ev({ t: 'cartk', x: r1(q.x), z: r1(q.z), i }); }
    if (o.v >= .998) { this.gain(16 * nutK(c)); this.train.stock = Math.min(this.cap, this.train.stock + 8); this.ev({ t: 'cartin', x: r1(q.x), z: q.z }); this.gift10(c, q.x - 1, q.z - 1.8, 0); if (R() < .3) this.giftG13(1, 1, q.x - 2.4, q.z + .4, 0); this.done(); }
  },
  // ---------- побег до вокзала ----------
  finGo() { const L = this.node.s - this.train.S; this.boss = null; this.inc = null; this.mnAt = null; this.obj = { k: 'fin', st: 1, v: 0, need: 1, x: FURN.x, z: FURN.z, L0: L, p: .3, tT: 13, sv: 0, cr: 0 }; this.train.heat = 100; this.ev({ t: 'miss', k: 'fin', st: 1 }); this.ev({ t: 'blast', x: 1.4, z: 0 }); },
  fin(o, dt) {
    const t = this.train, c = this.act().length, L = this.node.s - t.S, n = t.cars.length; t.heat = 100; o.v = cl(1 - L / o.L0, 0, 1);
    if (o.st === 1) { o.p += dt / (27 - 2.2 * c) * (n < 4 ? 1.1 : 1); if (o.prs > 0) { o.prs -= dt; o.p -= dt * .26; } o.p = Math.max(0, o.p); if (o.p >= 1) { o.p = .5; this.ev({ t: 'blast', x: 1.4, z: 0 }); t.hp = Math.max(1, t.hp - 15 * trainK(c, this.leg, t.hp)); for (const p of this.up()) if (p.lv === 1 && p.x > LOCO.x0) this.hitP(p, .75, Math.PI); if (t.hp <= 1.5) return this.over('train'); } if (L < 105) { this.step8(2); o.p = 0; } }
    // хвост горит, потом отрывается
    if (this.tl) { const q = this.tl; o.tv = Math.min(14, (o.tv || .5) + dt * 5); this.shift8(o.tv * dt); if (q.o > 26) this.cut9(); }
    else if (n > 2 && L > 60) { o.tT -= dt; o.hot = o.tT < 7 ? n - 1 : 0; if (o.tT < 7 && !o.wn) { o.wn = 1; this.ev({ t: 'finw', i: n - 1, d: 7 }); } if (o.tT <= 0) { o.wn = 0; o.tv = .5; o.hot = 0; this.tl = { i: n - 1, o: .01 }; setTail(n - 1, .01); this.ev({ t: 'cut', x: r2(gapX(n - 2)) }); this.ev({ t: 'finc', i: n - 1 }); o.tT = Math.max(9, (L / 8.4 - 12) / Math.max(1, n - 2)); } }
    if (o.st === 2) { if (!(o.prs > 0)) o.sv = Math.max(0, o.sv - dt * .15); else o.prs -= dt; o.p = Math.min(1, o.sv / (3 + 1.3 * c)); if (o.p >= 1 && !o.ok) { o.ok = 1; this.ev({ t: 'finb' }); } }
  },
  finV(v) { const o = this.obj; return o.st === 2 ? 8.6 * (1 - .62 * o.p) : 8.6; },
  vent9(p, dt) { const o = this.obj; p.use = true; if (o.st === 1) { o.prs = Math.max(o.prs || 0, .12); p.prog = 1 - o.p; } else { o.prs = .12; o.sv += dt; p.prog = o.p; } },
  // вагон с хвоста пропал: все, кто на нём был, догоняют поезд прыжком
  cut9() {
    const t = this.train, i = this.tl.i, x = carC(i), fu = t.cars.fu; this.ev({ t: 'finx', x: r1(x) }); const F = this.act().filter(p => p.lv && p.x < tailX() + .5); for (const e of this.en.slice()) if (e.lv && e.lv < 3 && e.x < tailX() + .5) this.kill(e, null, 0, 3, 9); this.tl = null; setTail(99, 0); t.cars = t.cars.slice(0, i); t.cars.fu = fu; t.pan.length = panelsOf(t.cars).length; this.gh = {}; for (const e of this.en) if (e.pn >= t.pan.length) { e.pn = undefined; if (e.st === 7 || e.st === 9 || e.st === 10 || e.st === 1) { e.st = 4; e.stun = .4; } } for (const p of F) { p.mg = null; p.lv = 1; p.x = carX(i - 1).x0 + 1; p.z = 0; p.swT = this.time + .7; if (!p.down && !p.dead) this.hitP(p, 1, 0); this.ev({ t: 'lv', n: p.n, l: 1, x: r2(p.x), z: 0, h: 1 }); } this.roster();
  },
  home() { const o = this.obj, ok = o?.k === 'fin' && o.ok; this.obj = null; this.reward(50 + (ok ? 25 : 0)); if (!ok && o?.k === 'fin') this.ev({ t: 'crash9' }); this.ev({ t: 'win', leg: this.leg, m: Math.round(this.train.S), ok: ok ? 1 : 0, f: o?.k === 'fin' ? 1 : 0 }); },
};
