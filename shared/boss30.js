// 10.0: у каждого босса своя затея. Дон грабит поезд, корни душат ёлку, Пупс обнимает вагон, Куранты отбивают двенадцать, Кукловод тянет ёлку на нитях, Экспресс берёт на гарпун.
// Всё это делают вещи (T.vesh), по которым можно бить. Вид вещи едет в e.load. Подмешивается в Sim.
import { T, BOSS, MINI, E, nutK, lv } from './data.js'; import { W, IN, LOCO, TREE, TRX, carC, carX, carAt, rear, closed, panelsOf, roofFrom, roofX, pushOut, tailX } from './train.js'; import { fitZ, route, XB } from './route.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, PI = Math.PI, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pick = a => a[R() * a.length | 0], angd = (a, b) => Math.atan2(S(a - b), C(a - b));
// girya гиря Курантов, garp гарпун Экспресса, kasa сани Дона, boch бочка Хлопуши, kor корень, kruk крючок с нитью, lest лестница абордажа, fak факел, ruki руки Пупса, zatv затвор, zved звезда вора
export const VK = { girya: 1, garp: 2, kasa: 3, boch: 4, kor: 5, kruk: 6, lest: 7, fak: 8, ruki: 9, zatv: 10, yaic: 11 }, VN = Object.keys(VK);
export const BOCH = [[-9, 8.6], [8.6, -9.4], [18, 8.4], [-16, -13], [4, -20], [16, -18]];
export const B30 = {
  vesh30(k, x, z, l, hp, o = {}) { const e = this.spawn(T.vesh, x, z, l); return Object.assign(e, { lv: l, vk: k, load: VK[k], hp, mhp: hp, yk: 0, cd: 99, kx: 0, kz: 0, r: { kasa: 1.3, girya: .75, lest: .55, kor: .8, ruki: .8, garp: .6, yaic: .55 }[k] || .6 }, o); },
  my30(e, k) { return this.en.filter(q => q.t === T.vesh && q.own === e && (!k || q.vk === k)); },
  gone30(q) { const i = this.en.indexOf(q); if (i >= 0) this.en.splice(i, 1); this.ev({ t: 'vx30', i: q.id, k: q.load, x: r1(q.x), z: r1(q.z), y: q.lv, f: 1 }); },
  // вещь стоит на месте; на земле уезжает вместе с дорогой
  vesh30T(e, dt) {
    e.kx = e.kz = 0; e.frz = 0; e.pull = 0; e.brn = 0; e.st = 0; if (e.own && (e.own.hp <= 0 || this.en.indexOf(e.own) < 0)) return this.gone30(e); if (e.lv === 0 && this.moving && !e.pin) { e.x -= this.train.v * dt; if (e.x < rear(this.train.cars.length) - 26) return this.gone30(e); } e.age = (e.age || 0) + dt;
    const f = this['v_' + e.vk]; if (f) f.call(this, e, dt);
  },
  vdie30(e, p, a) { const i = this.en.indexOf(e); if (i >= 0) this.en.splice(i, 1); e.hp = 0; this.ev({ t: 'vx30', i: e.id, k: e.load, x: r1(e.x), z: r1(e.z), y: e.lv, n: p ? p.n : -1 }); const f = this['d_' + e.vk]; if (f) f.call(this, e, p, a); },
  stun30(b, t) { if (!b || b.hp <= 0) return; b.st = 4; b.stun = t; b.jp = null; b.mode = -1; this.ev({ t: 'dz13', i: b.id, d: t }); },
  // затеи боссов: общий счётчик и своя функция
  trick30(e, dt) { if (this.cut > 0 || e.hp <= 0 || e.fake) return; const U = this.up(); e.tr30 = (e.tr30 ?? 7) - dt; const f = this['b_' + E[e.t].k]; return f ? f.call(this, e, dt, U, U.length || 1) : 0; },
  // ---------- Дон Сугроб: сани для добычи и воры ----------
  b_boss(e, dt, U, c) {
    if (!e.ks) { e.ks = this.vesh30('kasa', 19, -13.4, 0, e.mhp * .17, { own: e, lo: 0 }); e.tr30 = 5; } if (e.ks.hp <= 0) { if ((e.ksT = (e.ksT ?? 24) - dt) <= 0) { e.ks = null; e.ksT = undefined; } e.arm = 0; return; } e.arm = e.ks.lo * .16; e.ks.lim = e.ks.lo;
    if (e.tr30 > 0 || this.en.length > 38) return; e.tr30 = (e.lim ? 9 : 12) - .6 * c; this.ev({ t: 'svist30', i: e.id }); for (let i = 0, n = 1 + Math.ceil(c / 2) + e.lim; i < n; i++) { const q = this.spawn(T.elf, 17 - i * 1.3, -10 + (i % 2) * 2.4, 0); q.thf = 1; q.yk = 0; q.hp = q.mhp = E[T.elf].hp * 2.6; q.sp = 5; q.sdT = i % 2 ? 1 : -1; q.bs = e; }
  },
  // вор: добежать до поезда, схватить уголь, унести в сани
  thief30(q, dt) {
    const b = q.bs, k = b && b.ks; if (!b || b.hp <= 0 || !k || k.hp <= 0) { q.thf = 0; q.load = 0; return false; } const n = this.train.cars.length, has = q.thf === 3; let gx = has ? k.x - 1.6 : TREE.x + 2 * q.sdT, gz = has ? k.z + 1.6 : -(W + .8); q.st = 0; q.load = has ? 32 : 0;
    if (q.thf === 2) { if ((q.tT -= dt) <= 0) { q.thf = 3; this.train.heat = Math.max(0, this.train.heat - 7); if (this.train.stock > 0) this.train.stock--; this.ev({ t: 'vor30', x: r1(q.x), z: r1(q.z), i: q.id }); } q.a += angd(PI / 2, q.a) * Math.min(1, dt * 9); return true; }
    const dx = gx - q.x, dz = gz - q.z, d = hyp(dx, dz); if (d < .5) { if (!has) { q.thf = 2; q.tT = .8; } else { k.lo = Math.min(3, k.lo + 1); this.ev({ t: 'loot30', i: k.id, v: k.lo, x: r1(k.x), z: r1(k.z) }); const i = this.en.indexOf(q); if (i >= 0) this.en.splice(i, 1); this.ev({ t: 'gone', i: q.id, x: r1(q.x), z: r1(q.z) }); } return true; }
    const s = Math.min(d, q.sp * (has ? .82 : 1.15) * dt); q.a += angd(Math.atan2(dz, dx), q.a) * Math.min(1, dt * 9); q.x += dx / d * s; q.z += dz / d * s; pushOut(q, q.r, n); return true;
  },
  d_kasa(e) { const b = e.own; this.train.heat = Math.min(100, this.train.heat + 8 + 8 * e.lo); this.train.stock += 2 * e.lo; this.gain(8 * (1 + e.lo) * nutK(this.act().length)); this.stun30(b, 4.6); if (b) b.arm = 0; },
  // ---------- Хозяин леса: корни в вагонах, прыжки через поезд ----------
  b_stag(e, dt, U, c) {
    if (e.tr30 > 0) return; const L = this.my30(e, 'kor'); if (L.length > 3) { e.tr30 = 3; return; } e.tr30 = (e.lim ? 9 : 13); const n = this.train.cars.length, P = [{ x: TREE.x + (R() < .5 ? -1.9 : 1.9), z: (R() - .5) * 2.4 }]; for (let i = 0; i < Math.min(2, c - 1) + e.lim; i++) { const p = pick(U); if (p) P.push({ x: cl(p.x + (R() - .5) * 3, rear(n) + 1.5, 1), z: (R() - .5) * 2.6 }); }
    for (const q of P) { const x = r2(q.x), z = r2(q.z); this.ev({ t: 'slam', x, z, r: 1.3, w: 1.3, y: 1 }); this.ev({ t: 'root30', x, z, d: 1.3 }); this.later(1.3, () => { if (this.boss !== e || e.hp <= 0) return; this.vesh30('kor', x, z, 1, e.mhp * .034, { own: e, a: R() * 6 }); this.ev({ t: 'thud', x, z, b: 1, y: 1 }); for (const p of this.up()) if (p.lv === 1 && hyp(p.x - x, p.z - z) < 1.4) this.hitP(p, .75, Math.atan2(p.z - z, p.x - x)); }); }
  },
  v_kor(e, dt) { if ((e.bT = (e.bT ?? 1.6) - dt) > 0) return; e.bT = 1.7; const d = Math.abs(e.x - TREE.x); this.hitTrain(d < 4.4 ? 1.5 : .8, e.x, e.z, 1); this.ev({ t: 'sq30', i: e.id }); for (const p of this.up()) if (p.lv === 1 && hyp(p.x - e.x, p.z - e.z) < 1.35) this.hitP(p, .25, Math.atan2(p.z - e.z, p.x - e.x)); },
  // ---------- Хлопуша: бочки с салютом ----------
  b_hlop(e, dt) {
    if (!e.bo) { e.bo = BOCH.map(([x, z]) => ({ x, z, T: .1 })); } for (const q of e.bo) if (!q.e || q.e.hp <= 0) { if ((q.T -= dt) <= 0) { q.T = 15; q.e = this.vesh30('boch', q.x, q.z, 0, 2.4 * (1 + .3 * this.act().length), { own: e, a: R() * 6 }); this.ev({ t: 'land', x: q.x, z: q.z, y: 0 }); } }
    else if (hyp(e.x - q.x, e.z - q.z) < e.r + .95) { q.e.hot = 1; this.vdie30(q.e, null, 0); }
  },
  d_boch(e, p) {
    const x = r1(e.x), z = r1(e.z), go = () => { this.ev({ t: 'boom', x, z, r: 3.5, y: 0 }); this.ev({ t: 'salut30', x, z }); for (const q of this.up()) if (!q.lv && hyp(q.x - x, q.z - z) < 3.1) this.hitP(q, .75, Math.atan2(q.z - z, q.x - x)); this.pn = null; this.quiet9(() => { for (const q of this.en.slice()) { if (q.hp <= 0 || q.lv || hyp(q.x - x, q.z - z) > 3.4 + q.r) continue; if (q.t === T.vesh) { this.vdie30(q, p, 0); continue; } const b = BOSS.has(q.t); this.hurt(q, b ? q.mhp * .06 : 9, p, Math.atan2(q.z - z, q.x - x), 4, 3); if (b && q.hp > 0 && q.t === T.hlop) this.stun30(q, 3.4); } }); };
    if (e.hot) return go(); this.ev({ t: 'fus30', x, z, d: .85 }); this.later(.85, go);
  },
  // ---------- Куранты: гири двигают стрелки к двенадцати ----------
  b_clock(e, dt, U, c) {
    const G = this.my30(e, 'girya'); if (!e.gr30 && (e.grT = (e.grT ?? 4) - dt) <= 0) { e.gr30 = 1; e.hr = e.hr || 0; for (const s of [1, -1]) { const x = r2(cl(e.x - 8 - R() * 5, 9, 20)), z = r2(s * (6 + R() * 5)); this.ev({ t: 'slam', x, z, r: 2.1, w: 1.1, y: 0 }); this.ev({ t: 'girya30', x, z, d: 1.1 }); this.later(1.1, () => { if (this.boss !== e || e.hp <= 0) return; this.vesh30('girya', x, z, 0, e.mhp * .05, { own: e }); this.ev({ t: 'thud', x, z, b: 1, y: 0 }); for (const p of this.up()) if (!p.lv && hyp(p.x - x, p.z - z) < 2.1) this.hitP(p, 1, Math.atan2(p.z - z, p.x - x)); }); } return; }
    if (e.gr30 && !G.length && (e.grW = (e.grW ?? 2) - dt) <= 0) { e.gr30 = 0; e.grW = undefined; e.grT = 11; e.hT = 0; return; } if (!G.length) return; e.grW = 2;
    if ((e.hT = (e.hT ?? 0) + dt) < (e.lim ? 2.1 : 2.8)) return; e.hT = 0; e.hr++; this.ev({ t: 'hour30', i: e.id, v: e.hr }); if (e.hr < 12) return; e.hr = 0; this.ev({ t: 'noon30', i: e.id, x: r1(e.x), z: r1(e.z) }); this.hitTrain(11, TREE.x, 0, 1); for (const p of this.up()) if (!p.lv) this.hitP(p, 1, Math.atan2(p.z - e.z, p.x - e.x));
  },
  d_girya(e) { const b = e.own; if (!b) return; b.hr = Math.max(0, (b.hr || 0) - 4); this.ev({ t: 'hour30', i: b.id, v: b.hr }); this.stun30(b, this.my30(b, 'girya').length ? 1.6 : 4.8); },
  // ---------- Малыш Пупс: берёт вагон в охапку ----------
  b_pups(e, dt, U, c) {
    const n = this.train.cars.length; if (e.hg30) {
      const h = e.hg30, H = this.my30(e, 'ruki'); if (!H.length) { e.hg30 = null; e.tr30 = 24; e.st = 4; e.stun = 4.6; this.ev({ t: 'cry30', i: e.id }); this.ev({ t: 'dz13', i: e.id, d: 4.6 }); return 1; } e.st = 2; e.mode = 60; e.tm = 1; e.x += (h.x - e.x) * Math.min(1, dt * 8); e.z += (h.z - e.z) * Math.min(1, dt * 8); e.a = h.s > 0 ? -PI / 2 : PI / 2; h.t += dt;
      if ((h.b -= dt) <= 0) { h.b = .95; const P = panelsOf(this.train.cars); let i = -1, m = 9; P.forEach((q, j) => { const d = Math.abs(q.x - h.x) + (q.s === h.s ? 0 : 3); if (d < m && this.train.pan[j].hp > 0) { m = d; i = j; } }); if (i >= 0) this.hitPan(i, 1.5); this.hitTrain(1.3, h.x, h.s * W, 1); this.ev({ t: 'rock30', i: e.id, x: r1(h.x), z: r1(h.s * W) }); for (const p of U) if (p.lv && Math.abs(p.x - h.x) < 3.6) this.hitP(p, .25, -h.s * PI / 2); }
      if (h.t > 11) { this.hitTrain(9, h.x, h.s * W, 1); this.ev({ t: 'thud', x: r1(h.x), z: r1(h.s * W), b: 1, y: 0 }); for (const q of H) this.gone30(q); e.hg30 = null; e.tr30 = 24; e.st = 0; e.mode = -1; } return 1;
    }
    if (e.tr30 > 0 || e.st) return; const s = Math.sign(e.z) || 1, K = [TREE.x, ...this.train.cars.map((k, i) => closed(k) && i > 0 ? carC(i) : null).filter(x => x !== null)], x = K.sort((a, b) => Math.abs(a - e.x) - Math.abs(b - e.x))[0], z = s * (W + e.r + .15); if (hyp(e.x - x, e.z - z) > 1.2) { e.cd = Math.max(e.cd, .4); this.nav11(e, x, s * (W + e.r + .5), e.sp * 2, dt); if ((e.go30 = (e.go30 || 0) + dt) > 9) { e.go30 = 0; e.tr30 = 6; } return 1; }
    e.go30 = 0; e.hg30 = { x, z, s, t: 0, b: 1.1 }; for (const d of [-1, 1]) this.vesh30('ruki', x + d * 2.1, s * (W + .35), 0, e.mhp * .035, { own: e, pin: 1, a: s > 0 ? -PI / 2 : PI / 2, lim: d > 0 ? 1 : 0 }); this.ev({ t: 'hug30', i: e.id, x: r1(x), z: r1(z), s }); return 1;
  },
  // ---------- Экспресс: гарпуны на цепях ----------
  b_rival(e, dt, U, c) {
    const n = this.train.cars.length, G = this.my30(e, 'garp'); if (e.tr30 > 0) return; if (G.length > 3) { e.tr30 = 4; return; } e.tr30 = e.lim ? 12 : 16; const P = panelsOf(this.train.cars).filter(q => q.s < 0 && !G.some(g => Math.abs(g.x - q.x) < 1.4) && Math.abs(q.x - e.x) < 15).sort(() => R() - .5).slice(0, 1 + Math.ceil(c / 2) + e.lim);
    for (const q of P) { const x = r2(q.x); this.ev({ t: 'garpA30', i: e.id, x, d: 1.1 }); this.later(1.1, () => { if (this.boss !== e || e.hp <= 0) return; this.vesh30('garp', x, -(W - .25), 1, e.mhp * .028, { own: e, a: PI / 2 }); this.ev({ t: 'thud', x, z: -W, b: 1, y: 1 }); this.hitPan(this.near(x, -1), 1.5); for (const p of this.up()) if (p.lv === 1 && Math.abs(p.x - x) < 1.1 && p.z < -.4) this.hitP(p, .75, PI / 2); }); }
  },
  v_garp(e, dt) { this.train.heat = Math.max(0, this.train.heat - .8 * dt); if ((e.bT = (e.bT ?? 3.4) - dt) > 0 || this.en.length > 30) return; e.bT = 6.2; this.hitTrain(1, e.x, e.z, 1); const q = this.spawn(T.elf, e.x, -1.4, 1); q.st = 8; q.tm = .3; this.ev({ t: 'chain30', i: e.id, x: r1(e.x) }); },
  // ---------- Кукловод: тянет ёлку на нитях ----------
  b_kukl(e, dt, U, c) {
    const K = this.my30(e, 'kruk'); if (e.kr30 && !K.length) { e.kr30 = 0; e.tr30 = e.lim ? 20 : 26; this.stun30(e, 5); this.ev({ t: 'cry30', i: e.id }); return; } if (e.kr30 || e.tr30 > 0) return; e.kr30 = 1; const N = 3 + (c > 2 ? 1 : 0); for (let i = 0; i < N; i++) { const a = i / N * 2 * PI + .6; this.vesh30('kruk', TREE.x + C(a) * 1.75, cl(S(a) * 1.75, -1.6, 1.6), 1, e.mhp * .024, { own: e, lim: i & 3 }); } this.ev({ t: 'nit30', i: e.id, x: r1(TREE.x), n: N });
  },
  v_kruk(e, dt) { if ((e.bT = (e.bT ?? 2) - dt) > 0) return; e.bT = 1.5; this.hitTrain(1.15, TREE.x, 0, 1); },
  // ---------- Метель: уголь в жаровню даёт волну жара ----------
  flare30(q, p) { q.a = 1; q.r = 0; q.fl = this.time + 7; this.ev({ t: 'flare30', x: r1(q.x), z: r1(q.z), n: p.n }); for (const o of this.up()) if (hyp(o.x - q.x, o.z - q.z) < 9) { o.cld = 0; o.hp = Math.min(o.maxhp, o.hp + .25); } for (const e of this.en.slice()) { if (e.lv || e.hp <= 0 || hyp(e.x - q.x, e.z - q.z) > 9) continue; const b = e === this.boss; this.quiet9(() => this.hurt(e, b ? e.mhp * .045 : 8, p, Math.atan2(e.z - q.z, e.x - q.x), 4, 3)); if (b && e.hp > 0) this.stun30(e, 2.6); } },
  // ---------- мини-боссы: каждый тянет из поезда своё, удар сбивает ----------
  suck30(e, dt) {
    if (e.hp <= 0 || e.st === 4) { if (e.sk30) this.unsuck30(e); return false; } const near = Math.abs(e.x - TREE.x) < 15; if (e.sk30) { const q = e.sk30; q.t -= dt; e.st = 1; e.a += angd(Math.atan2(TREE.z - e.z, (e.t === T.kocheg ? 1.6 : TREE.x) - e.x), e.a) * Math.min(1, dt * 6); if (e.t === T.kocheg) this.train.heat = Math.max(0, this.train.heat - 4.2 * dt); else if ((q.b = (q.b ?? .7) - dt) <= 0) { q.b = .8; this.hitTrain(1.1, TREE.x, 0, 1); } if (q.hp - e.hp > e.mhp * .07) { this.unsuck30(e); this.stun30(e, 2.6); e.o4 = 1; } else if (q.t <= 0) this.unsuck30(e); return !!e.sk30; }
    if ((e.skT = (e.skT ?? 9) - dt) > 0 || !near || e.st) return false; e.skT = 15; e.sk30 = { t: 5, hp: e.hp }; this.ev({ t: 'suck30', i: e.id, k: e.t, d: 5 }); return true;
  },
  unsuck30(e) { e.sk30 = null; e.st = 0; e.cd = Math.max(e.cd, .8); this.ev({ t: 'suckX30', i: e.id }); },
  // ---------- Новогодний стол скачет по крышам на ходу. Низкие арки сбивают его с ног ----------
  tab30(e, tg, bd, dt) {
    const n = this.train.cars.length, L0 = rear(n) + 1.6, L1 = carX(roofFrom(this.train.cars)).x1 - 1.4, U = this.up(), c = U.length, rg = e.lim ? 1.3 : 1, S0 = this.train.S; e.lv = 2; e.cd -= dt * rg; if (e.st === 4) { e.arT = 0; }
    // арка: стол, который стоит во весь рост, бьётся о неё лбом; если успел присесть — проскакивает
    const A = route(this.seed).arch; for (const a of A) { const x = a - S0; if (x > e.x - .4 && x < e.x + this.train.v * dt + .6 && e.arN !== a) { e.arN = a; const duck = e.st === 0 && R() < .45; if (duck) { e.a = 0; this.ev({ t: 'duck30', i: e.id }); } else { this.quiet9(() => this.hurt(e, e.mhp * .055, null, PI, 0, 3)); this.ev({ t: 'thud', x: r1(e.x), z: 0, b: 1, y: 2 }); if (e.hp > 0) this.stun30(e, 4.2); } } }
    if (e.st === 4 || !tg) return; const tx = cl(tg.x, L0, L1), ta = tx > e.x ? 0 : PI, turn = k => { e.a += angd(ta, e.a) * Math.min(1, dt * k); }, on = f => () => { if (this.boss === e && e.hp > 0) f(); };
    if (e.st === 1) { e.tm -= dt; if (e.mode === 3 && e.tm > .4) turn(8); if (e.tm > 0) return; e.st = 2; e.tm = .6;
      if (e.mode === 3) { e.st = 3; e.tm = 2.2; e.dr = Math.abs(angd(0, e.a)) < 1.57 ? 1 : -1; e.hs = new Set(); this.ev({ t: 'charge', i: e.id }); return; }
      if (e.mode === 6) { this.ev({ t: 'thud', x: r1(e.x), z: 0, b: 1, y: 2 }); for (const p of U) if (p.lv === 2 && Math.abs(p.x - e.x) < 3.9) this.hitP(p, 1, p.x > e.x ? 0 : PI); panelsOf(this.train.cars).forEach((q, i) => { if (!q.s && Math.abs(q.x - e.x) < 5) this.hitPan(i, 2.6); }); }
      if (e.mode === 0 || e.mode === 2) for (let i = 0, k = 2 + c * (e.mode ? 1 : 2) + e.lim * 2; i < k; i++) { const q = U[i % c] || tg, w = i < c ? 0 : 4, x = r2(cl(q.x + (R() - .5) * w * 2, L0 - 1, 1.5)), j = cl(carAt(x, n), 0, n - 1), l = closed(this.train.cars[j]) ? 2 : 1, z = r2(cl(i < c && q.lv ? q.z : (R() - .5) * 3.2, -1.7, 1.7)), d = r2(1 + i * .14), r = e.mode ? 1.9 : 1.4, kk = e.mode ? 'jelly' : 'sand'; this.ev({ t: 'mort', x, z, r, d, y: l, k: kk, i: e.id }); this.later(d, on(() => { this.ev({ t: 'mland', x, z, r, y: l, k: kk }); for (const p of this.up()) if (p.lv === l && hyp(p.x - x, p.z - z) < r + .15) this.hitP(p, .75, 0); const h = panelsOf(this.train.cars).findIndex(o => o.s === 0 && o.c === j); if (h >= 0 && l === 2) this.hitPan(h, 1); })); }
      if (e.mode === 1) { for (let k = 0; k < 2 + e.lim; k++) this.later(k * .4, on(() => { this.ev({ t: 'corks', i: e.id }); for (let i = -1; i < 2; i++) for (const s of [0, PI]) this.pr.push({ id: this.id(), k: 9, x: e.x + C(s) * 2, z: i * .9, a: s + i * .05, v: 9.5, T: 1.7, td: .4, lv: 2 }); })); e.tm = 1.2; } return; }
    if (e.st === 3) { e.tm -= dt; e.x += e.dr * 11 * dt; for (const p of U) if (p.lv === 2 && !e.hs.has(p) && Math.abs(p.x - e.x) < 2.1) { e.hs.add(p); this.hitP(p, 1, e.dr > 0 ? 0 : PI); } if (e.x > L1 || e.x < L0) { e.x = cl(e.x, L0, L1); this.ev({ t: 'thud', x: r1(e.x), z: 0, b: 1, y: 2 }); if (e.x > 0 - 4) this.hitTrain(2.4, TREE.x, 0, 1); e.st = 4; e.stun = 1.6; return; } if (e.tm <= 0) { e.st = 2; e.tm = .5; } return; }
    if (e.st === 2) { if ((e.tm -= dt) <= 0) e.st = 0; return; }
    turn(4); e.z += (0 - e.z) * Math.min(1, dt * 5); const far = Math.abs(tx - e.x); if (far > 3.4) e.x += Math.sign(tx - e.x) * Math.min(far - 3.3, e.sp * 1.5 * rg * dt); e.x = cl(e.x, L0, L1);
    if (e.cd > 0) return; e.cd = 1.7 + R() * .6; const up = U.some(p => p.lv === 2), P = (up ? [3, 1, 6, 0, 2] : [0, 2, 6, 0]).filter(m => m !== e.pm), m = pick(far < 4 && up ? [6, 3] : P); e.pm = m; e.mode = m; e.st = 1; e.tm = [.8, .75, .9, .95, 0, 0, .95][m] / rg; if (m === 3) { e.a = ta; this.ev({ t: 'aim', x: r1(e.x), z: 0, a: ta, l: 15, w: 3.4, d: e.tm, y: 2 }); } if (m === 6) this.ev({ t: 'slam', x: r1(e.x), z: 0, r: 3.9, w: e.tm, y: 2 }); this.ev({ t: 'btell', i: e.id, m: 5, x: r1(e.x), z: 0, w: r2(e.tm), s: m });
  },
};
