// Происшествия в пути, миссия с ёлкой, летуны и Фитиль: подмешивается в Sim.
import { T, E, BOSS, FLY, RELIC, RK, nutK, trainK, lv, HEROES, FUEL_K } from './data.js'; import { W, LOCO, carC, carX, gapX, rear, carAt, panelsOf, closed, setTail, TL, tailX, FAR } from './train.js';
import { CEH, PAD, route, setZone, extend, HALF, SITE, EL, ELKA, MOUNT, ZX0, ZX1 } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), angd = (a, b) => { let d = (a - b) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; }, r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
const REL = { boil: 'heart', tree: 'star', fire: 'bell', tail: 'hook', most: 'ice13', gnt: 'snore' };
export const CELL = 2.5, cellX = i => carC(i >> 2) + ((i & 3) - 1.5) * -CELL;   // клетка огня: четыре на вагон, от головы к хвосту
const WARM = SITE.tree.p.filter(q => q[0] === 'zharo').map(q => [q[1], q[2]]);   // у жаровни отогреваются
import { drifts, SLED } from './way10.js';
export const LEAP = 1.25, winX = () => tailX() - 2.7;
export const M8 = {
  // только для проверок на своём компьютере: сервер принимает это, если запущен с DEV=1
  // только для проверок: сервер принимает это лишь с переменной DEV
  dev(q) { this.hold27 = 0; if (q.k === 'god') { for (const p of this.act()) p.inv = 99; return; } if (q.k === 'lose') return this.over('team'); if (q.k === 'ult') { for (const p of this.act()) p.ult = 100; return; } if (q.k === 'to') { const N = route(this.seed).nodes, i = N.findIndex((n, i) => i >= this.ni && n.t === q.o); if (i < 0) return; if (q.b) { N[i].k = q.b; N[i].used = 0; } if (q.w) { N[i].o = q.w; N[i].sp = null; } this.ni = i; this.train.S = N[i].s - (q.L || 110); this.train.v = 8; this.phase = 'ride'; this.en = []; this.boss = null; this.zn = null; this.ride(); return; } if (q.k === 'drop') { const p = this.act()[1] || this.act()[0]; this.drop10(q.o, p.x + 1, p.z, p.lv); return; } if (q.k === 'mod') { this.buy({ k: 'master', o: q.o }); return; } if (q.k === 'fin') { const N = route(this.seed).nodes; this.ni = N.length - 1; this.train.S = N[this.ni].s - (q.L || 560); this.phase = 'ride'; this.en = []; this.boss = null; this.stalls = null; this.zn = null; this.finGo(); this.roster(); return; }
    if (q.k === 'site') { const N = route(this.seed).nodes, i = N.findIndex((n, i) => i >= this.ni && n.t === 'stop'); if (i < 0) return; N[i].o = q.o; N[i].sp = null; this.ni = i; this.leg = Math.max(this.leg, q.leg || 3); this.train.S = N[i].s - 4; this.train.v = 2; this.phase = 'ride'; this.en = []; this.inc = null; this.boss = null; this.train.heat = 90; this.ev({ t: 'dev26', i, o: q.o }); return; }
    if (q.k === 'ev') { this.en = []; this.obj = null; this.begin(q.o); return; }
    if (q.k === 'stop') { const N = route(this.seed).nodes, i = N.findIndex(n => q.b ? n.k === q.b : n.o === q.o); if (i < 0) return; this.director = () => { }; this.en = []; this.pr = []; this.obj = null; this.inc = null; this.mnAt = null; this.mnW = 0; this.ni = i; this.leg = 5; this.train.S = N[i].s - (q.b ? 272 : 4); this.train.v = q.b ? 8 : 2; if (q.b) N[i].used = 0; this.phase = 'ride'; this.train.heat = 90; return; }
    if (q.k === 'mini') { this.mnW = 0; this.miniIn(q.i | 0); return; } if (q.k === 'foe') { const p = [...this.players.values()].find(p => p.n === q.n); this.en = []; const e = this.spawn(q.i | 0, p.x + 3, p.z, p.lv); e.st = 0; e.cd = 0; p.inv = 0; return; }
    this.leg = Math.max(2, this.leg); this.incN = -1; this.force = q.k; this.director = () => { }; this.en = []; this.obj = null; this.train.heat = 90; while (this.node.s - this.train.S < 270) { extend(this.seed, this.ni, this.train.S, 60); this.log.push(['x', this.ni, this.train.S]); this.ev({ t: 'ext', i: this.ni, S: this.train.S, q: this.log.length }); } this.plan(); if (this.inc && q.k !== 'boil') this.inc.at = this.train.S + 6; },
  // ---------- что случится на этом перегоне ----------
  plan() {
    this.inc = null; const S = this.train.S, L = this.node.s - S; if (this.leg < 2 || L < 230 || this.incN === this.ni || this.node.t === 'boss' && (this.node.k === 'stag' || this.node.k === 'rival') || this.tut || this.node.t === 'win') return; this.incN = this.ni;
    // каждое происшествие случается не больше одного раза за забег и никогда два перегона подряд
    if (!this.bag.length && !this.evU) { this.evU = 1; this.bag = ['boil', 'fire', 'tail', 'lav', 'drez', 'tun', 'most'].sort(() => R() - .5); } if (this.act().length > 1 && !this.co24) { this.co24 = 1; const q = R() < .5 ? ['zast', 'gud'] : ['gud', 'zast']; this.bag.splice(0, 0, q[0]); this.bag.splice(2, 0, q[1]); } if (!this.force && !this.wantEv) { if (this.incL && this.leg - this.incL < 2) return; if (R() > .5 + .25 * (this.dry || 0)) { this.dry = (this.dry || 0) + 1; return; } } this.dry = 0; const can = k => k === 'zast' || k === 'gud' ? this.act().length > 1 && this.leg > 1 : k !== 'tail' && k !== 'fire' || this.train.cars.length > 2 && closed(this.train.cars.at(-1));
    const k = this.force || this.wantEv && this.bag.find(q => can(q) && REL[q]) || this.bag.find(can); this.force = null; if (!k) return; this.wantEv = 0; this.incL = this.leg; this.bag = this.bag.filter(q => q !== k);
    if (k === 'boil') { let s = 0; for (let i = 0; i < 40; i++) { s = Math.round(S + 105 + R() * Math.max(5, L - 235)); if (!route(this.seed).arch.some(a => a > s - 44 && a < s + 34)) break; } this.inc = { k, at: s - 34, s }; this.later(.05, () => { setZone(this.seed, k, s); this.log.push(['z', k, s]); this.ev({ t: 'zone', k, s, q: this.log.length }); }); }
    else if (k === 'gud') this.inc = { k, at: S + 80 + R() * Math.min(40, L - 200) };
    else this.inc = { k, at: S + 70 + R() * Math.min(60, L - 190) };
  },
  // комета упала: отсчёт лежит в самом событии, поэтому переживает перезапуск сервера
  land12() { const o = this.obj, t = this.train, n = t.cars.length, c = this.act().length, q = o.qi; this.step8(1); o.cells[q] = .8; if (c > 1 && q + 1 < n * 4) o.cells[q + 1] = .5; if (c > 2 && closed(t.cars[(q - 1) >> 2])) o.cells[q - 1] = .4; this.hitTrain(3, cellX(q), 0, 2); this.ev({ t: 'boom', x: r1(cellX(q)), z: 0, r: 3.2, y: 2 }); this.pn = null; this.area(cellX(q), 0, 3.4, 6, null, 2, 3, 2); for (const p of this.up()) if (p.lv === 2 && hyp(p.x - cellX(q), p.z) < 2.6) this.hitP(p, 1, 0); },
  canEv() { return !this.evU || this.bag.some(k => REL[k]); },
  begin(k) {
    const t = this.train, n = t.cars.length, c = this.act().length; this.misN = (this.misN || 0) + 1;
    if (k === 'boil') { this.obj = { k, st: 0, s: this.inc.s, v: 0, need: 3, x: MOUNT[1][0], z: MOUNT[1][1], p: 0, parts: this.yard9() }; this.ev({ t: 'blast', x: 1.4, z: 0 }); t.hp = Math.max(4, t.hp - 3); for (const p of this.up()) if (p.lv === 1 && p.x > LOCO.x0 && p.x < 0) this.hitP(p, .5, Math.PI); for (const e of this.en.slice()) if (hyp(e.x - 1.5, e.z) < 7 && !BOSS.has(e.t)) this.hurt(e, 5, null, Math.atan2(e.z, e.x - 1.5), 3, 3); }
    if (k === 'fire') { const C = []; for (let i = 1; i < n; i++) if (closed(t.cars[i])) C.push(i); const i = pick(C), q = i * 4 + 1 + (R() * 2 | 0), sd = R() < .5 ? 1 : -1; this.obj = { k, st: 0, v: 0, need: 1, x: cellX(q), z: 0, T: 150 + 8 * c, cells: Array(n * 4).fill(0), dT: 0, nests: drifts(t.cars), qi: q, sx: cellX(q), sd, p: 1, hot: sd > 0 ? 1 : 0 }; this.ev({ t: 'comet', x: r2(cellX(q)), z: 0, d: 5.2 }); this.obj.fl = 5.2; }
    if (k === 'tail') { this.tl = { i: n - 1, o: .01 }; this.obj = { k, st: 0, v: 0, need: 1, x: 0, z: 0, T: 135, f: 0, wv: 5 }; this.ev({ t: 'cut', x: r2(gapX(n - 2)) }); setTail(this.tl.i, this.tl.o); const X = carC(n - 1), N = 6 + 2 * c + (this.leg > 5 ? 3 : 0); for (let i = 0; i < N; i++) { const e = this.spawn(i === 1 && this.leg > 2 ? T.fuse : i === 2 && this.leg > 4 ? T.ginger : i % 4 === 3 ? T.jack : T.elf, X + (i / N - .5) * 8, i % 2 ? 1 : -1, 2); e.st = 8; e.tm = .9 + i * .12; e.tail = 1; if (e.t === T.fuse) e.cd = 30; } for (const e of this.en.slice()) if (e.lv && e.x < tailX() - .5) e.tail = 1; this.obj.kid = N; }
    if (k === 'lav') { const T_ = 40; this.obj = { k, st: 1, v: 0, need: 1, x: rear(n) - 27, z: 0, d: 27, T: T_, T0: T_, bT: 5, p: 1 }; t.stock = Math.max(t.stock, 8); }
    if (k === 'drez') { const x = rear(n) - 9, h = 9 + 3 * c; this.obj = { k, st: 1, v: 0, need: 1, x, z: SLED.z, x0: x, hp: h, mhp: h, wT: 3, p: 1 }; }
    if (k === 'zast') this.zastGo(); if (k === 'gud') this.obj = { k, st: 0, v: 0, need: 1, x: 0, z: 0, s: t.S + 34, p: 1, hot: 0, parts: [], cells: [0] }; if (k === 'tun') this.tunGo(); if (k === 'most') this.mostGo();
    this.inc = null; this.ev({ t: 'miss', k, st: 0 });
  },
  // детали котла: одна заперта в цехе, две лежат во дворе в новых местах
  yard9() { const B = SITE.boil.box.slice().sort(() => R() - .5), a = B[0], b = B.find(q => hyp(q[0] - a[0], q[1] - a[1]) > 9) || B[1]; return [a, b, CEH.in].sort(() => R() - .5).map(([x, z]) => ({ x, z, s: 0 })); },
  // подмога эльфов лезет на угнанный хвост
  climb8(k) { const n = this.train.cars.length, L = [T.elf, T.elf, T.jack, ...(this.leg > 3 ? [T.fuse] : []), ...(this.leg > 5 ? [T.ginger] : [])]; for (let i = 0; i < k; i++) { const e = this.spawn(pick(L), carC(n - 1) + (R() - .5) * 8, (R() - .5) * 3, 2); e.st = 8; e.tm = .7 + i * .15; e.tail = 1; if (e.t === T.fuse) e.cd = 12; } this.ev({ t: 'howl' }); return k; },
  step8(st) { const o = this.obj; o.st = st; this.ev({ t: 'miss', k: o.k, st }); },
  // награда: вещь на поезд, а если она уже есть, то гайки
  prize(k) {
    const o = this.obj, r = REL[k], c = this.act().length; o.st = 9; o.v = o.need; this.reward(8); if (!this.rel.includes(r)) { this.rel = [...this.rel, r]; if (r === 'star') for (const p of this.act()) { p.maxhp = this.ST(p).hp; if (!p.down && !p.dead) p.hp = Math.min(p.maxhp, p.hp + 1); } this.ev({ t: 'relic', k: r }); } else { const g = Math.round(28 * nutK(c)); this.gain(g); this.ev({ t: 'relic', k: r, g }); }
    if (this.phase === 'stop') this.done(); else { o.done = true; o.T = 4; this.gain(9 * nutK(c)); this.ev({ t: 'objdone' }); } this.ev({ t: 'miss', k, st: 9 }); this.roster();
  },
  fail8() { const o = this.obj; this.ev({ t: 'missfail', k: o.k }); this.jinx14(2); o.done = true; o.T = 2.5; o.st = 8; },
  halt() { const o = this.obj; this.train.v = 0; this.train.S = o.s; this.phase = 'stop'; this.settle(); this.zn = { k: 'boil', s: o.s }; this.burst = 5; this.mercy = true; this.step8(1); this.ev({ t: 'stop', o: 'boil' }); this.roster(); },
  // ---------- ноша ----------
  dropPart(p) { const o = this.obj, q = p.hold && o?.parts?.[p.hold - 1]; if (!p.hold) return; p.hold = 0; if (q && q.s === 1) { q.s = 0; q.x = p.lv ? cl(p.x, ZX0 + 2, ZX1 - 2) : p.x; q.z = p.lv ? -4.2 : p.z; this.ev({ t: 'pdrop', n: p.n, x: r1(q.x), z: r1(q.z) }); } },
  take8(p, i) { const q = this.obj?.parts?.[i]; if (!q || q.s || p.hold) return; q.s = 1; p.hold = i + 1; this.ev({ t: 'ptake', n: p.n, i, k: this.obj.k }); if (this.obj.k === 'klad') this.wake26(q); },
  use8(p, u, dt, step) {
    const o = this.obj, P = (d, f) => { p.use = true; p.prog = Math.min(1, (p.prog || 0) + dt / d); if (p.prog >= 1) { p.prog = 0; f(); } };
    if (u.k === 'mount') P(.75, () => { const q = o.parts[p.hold - 1]; p.hold = 0; q.s = 2; o.v++; this.ev({ t: 'mount', n: p.n, k: o.k, i: o.parts.indexOf(q), c: o.v }); if (o.v >= o.need) o.k === 'klad' ? this.gift26('klad') : this.step8(2); });
    if (u.k === 'crank') { p.use = true; o.ck = (o.ck || 0) + dt; p.prog = Math.min(1, o.ck / (1.6 + 1.5 * this.act().length)); if (p.prog >= 1) { p.prog = 0; this.prize('boil'); } } if (u.k === 'shove') this.shove(p, dt); if (u.k === 'vent9') this.vent9(p, dt);
    if (u.k === 'rub') P(1.3, () => { o.p = 0; this.burst = 1.5; this.step8(3); });
    if (u.k === 'scoop') P(.5, () => { const q = o.nests[u.i]; if (!q || q.hp < 1) return; q.hp--; p.sno = 3; this.ev({ t: 'scoop', n: p.n }); });
    if (u.k === 'douse' && step(.28)) { p.sno--; const x = cellX(u.i); this.ev({ t: 'snowt', n: p.n, x: r1(x), z: r1(cl(p.z, -1, 1)), y: p.lv }); this.later(.25, () => { this.wet(x, .6, .35); if (this.obj?.k === 'fire') this.cool(x); }); p.st.f++; }
    if (u.k === 'winch') { p.use = true; o.pull = (o.pull || 0) + 1; p.prog = 1 - (this.tl?.o || 0) / FAR; }
  },
  wet(x, a, b) { const o = this.obj; if (o?.k !== 'fire' || o.done) return; let n = 0; o.cells.forEach((v, i) => { const d = Math.abs(cellX(i) - x); if (v > 0 && d < 3.2) { o.cells[i] = Math.max(0, v - (d < 1 ? a : b)); n = 1; if (o.cells[i] < .12) o.cells[i] = 0; } }); if (n) this.ev({ t: 'hiss', x: r1(x) }); },
  // ---------- ход происшествий ----------
  miss(dt) {
    const o = this.obj, t = this.train, n = t.cars.length, mv = this.phase === 'ride';
    if (mv && this.inc && t.S >= this.inc.at && !this.boss) this.begin(this.inc.k); if (!o) return;
    if (this.tick26(o, dt)) return; if (o.k === 'lav' && mv) return this.lav(o, dt); if (o.k === 'drez' && mv) return this.drez(o, dt); if (o.k === 'tun' && mv) return this.tun(o, dt); if (o.k === 'most' && mv) return this.most(o, dt); if (o.k === 'zast' && mv) return this.zast(o, dt); if (o.k === 'gud') return this.gud(o, dt); if (o.k === 'gnt') return this.gnt(o, dt); if (o.k === 'fin' && mv) return this.fin(o, dt); if (o.k === 'cart' && !o.done && this.phase === 'stop') return this.cart(o, dt); if (o.k === 'boil') this.pad12(o, dt);
    if (o.k === 'boil' && !o.done) { const J = o.need - o.v; if (J > 0 && (o.bT = (o.bT || 1) - dt) <= 0) { o.bT = 1; const d = .16 * J * trainK(this.act().length, this.leg, t.hp); if (t.hp > 8) t.hp -= d; } }
    if (o.k === 'fire' && !o.st && !o.done && (o.fl = (o.fl ?? 0) - dt) <= 0) this.land12();
    if (o.k === 'tree') this.tree8(o, dt);
    if (o.k === 'fire' && mv) {   // пламя не разгорается само: что потушили, то потушено. Камень тоже не нагревается заново
      if (o.done) { if ((o.T -= dt) <= 0) this.obj = null; return; } if (!o.st) return; this.stone(o, dt); const C = o.cells; let hot = 0; for (let i = 4; i < C.length; i++) { if (C[i] <= 0) continue; hot += C[i]; if (C[i] > .3) for (const [j, k] of [[i + 1, 1.35], [i - 1, .8]]) if (j >= 4 && j < C.length && !C[j] && closed(t.cars[j >> 2]) && R() < dt * [0, .016, .022, .028, .034][Math.min(4, this.act().length || 1)] * k) C[j] = .35; }
      o.v = o.st === 1 ? 1 - o.p : o.st === 2 ? Math.min(1, (o.v2 || 0) / (1.6 + 1.5 * this.act().length)) : 1 - Math.min(1, hot / 6); let b = 0, bi = -1; C.forEach((v, i) => { if (v > b) { b = v; bi = i; } }); o.x = o.st < 3 ? o.sx : bi >= 0 ? cellX(bi) : o.x; if ((o.dT -= dt) <= 0) { o.dT = .7; if ((o.b2 = !o.b2)) for (const p of this.up()) if (p.lv && this.heatAt(p.x) > .3) this.hitP(p, .25, 0); for (const e of this.en.slice()) if (e.lv && e.lv < 3 && this.heatAt(e.x) > .35) this.hurt(e, .8, null, 0, 0, 4); if (hot > 0) { t.hp -= hot * .06 * trainK(this.act().length, this.leg, t.hp); if (t.hp <= 0) return this.over('train'); const w = C.map((v, i) => v > .8 ? i : -1).filter(i => i >= 0); if (w.length && R() < .25) { const x = cellX(pick(w)), P = panelsOf(t.cars), i = P.findIndex(q => Math.abs(q.x - x) < 1.7 && R() < .5); if (i >= 0) this.hitPan(i, .6); } } }
      if (hot <= 0 && o.st === 3) return this.prize('fire'); if ((o.T -= dt) <= 0) { C.fill(0); t.hp = Math.max(5, t.hp - 8); this.ev({ t: 'stone', x: r1(o.sx), a: o.sd }); this.fail8(); }
    }
    if (o.k === 'tail' && mv) {
      if (o.done) { if ((o.T -= dt) <= 0) this.obj = null; return; } const q = this.tl; if (!q) return; let d = 0; o.f += dt; if (o.st < 2) { d = Math.min(FAR - q.o, dt * (1 + o.f * 1.5)); if (o.st === 0 && q.o >= 9) this.step8(1); }
      if (o.st === 1) { const c = this.en.filter(e => e.tail && e.hp > 0 && e.lv && e.lv < 3 && e.x < tailX() + .4); if (!o.r2 && c.length < 2) { o.r2 = 1; o.kid += this.climb8(3 + this.act().length); c.push(0); } o.v = 1 - c.length / Math.max(1, o.kid); if (!c.length) { o.v = 0; this.step8(2); } }
      if (o.st === 2) {   // лебёдка наматывает цепь; отпустили — цепь ползёт назад. Эльфы лезут на хвост снова и снова
        const c = this.act().length; if (o.jk > 0) { o.jk -= dt; d = Math.min(FAR - q.o, dt * 9); } else if (o.pull || q.o < 1) d = -Math.min(q.o, dt * (.95 + .45 * (o.pull || 1))); else d = Math.min(FAR - q.o, dt * .35); if (!o.jd && q.o < FAR * .5) { o.jd = 1; o.jk = .45; this.ev({ t: 'jerk8', x: r2(tailX()) }); }
        if (q.o > 4 && (o.wv -= dt) <= 0) { o.wv = 8 - .6 * c; this.climb8(3 + c + (this.leg > 6 ? 1 : 0)); } o.pl = o.pull ? 1 : 0; o.hot = o.pl; o.v = 1 - q.o / FAR; o.pull = 0; } if ((o.T -= dt) <= 0 && o.st < 3) { o.st = 3; this.ev({ t: 'missfail', k: 'tail' }); } if (o.st === 3) d = -Math.min(q.o, dt * 11);
      if (d) this.shift8(d); o.x = o.st === 2 ? winX() : tailX(); if (q.o <= .02 && o.st > 1) { const bad = o.st === 3; this.tl = null; setTail(99, 0); this.ev({ t: 'dock', x: r2(gapX(n - 2)), bad: bad ? 1 : 0 }); if (bad) { t.hp = Math.max(5, t.hp - 10); o.done = true; o.T = 2; o.st = 8; } else this.prize('tail'); }
    }
  },
  // хвост сдвинулся: всё, что на нём стоит, едет вместе с ним
  shift8(d) { const q = this.tl, m = (carX(q.i - 1).x0 + tailX()) / 2, F = [...this.act(), ...this.en, ...this.pr, ...this.emb, ...this.tur].filter(e => e.lv && e.lv < 3 && e.x < m); q.o = Math.max(0, q.o + d); setTail(q.i, q.o); for (const e of F) { e.x -= d; if (e.lx !== undefined) e.lx -= d; } },
  heatAt(x) { const o = this.obj; if (o?.k !== 'fire' || o.done) return 0; let m = 0; o.cells.forEach((v, i) => { if (v > m && Math.abs(cellX(i) - x) < CELL * .55) m = v; }); return m; },
  // дед с миниганом: очередь сосульками по ближним к ёлке, потом пауза, пока стволы остывают
  gramps(o, dt) {
    if ((o.gw = (o.gw ?? 1.6) - dt) > 0) return; o.gb = (o.gb ?? 3.6) - dt; if (o.gb <= 0) { o.gb = 3.6; o.gw = 1.5; this.ev({ t: 'gcool' }); return; } if ((o.gs = (o.gs || 0) - dt) > 0) return; o.gs = .11; let e = this.en.find(q => q.id === o.gt && q.hp > 0 && hyp(q.x - EL[0], q.z - EL[1]) < 17 && (q.lv === 0 || q.lv === 3)); if (!e || R() < .04) { let b = 1e9; e = null; for (const q of this.en) if (q.hp > 0 && q.st !== 8 && q.st !== 5 && (q.lv === 0 || q.lv === 3)) { const d = hyp(q.x - EL[0], q.z - EL[1]), k = d + hyp(q.x - ELKA[0], q.z - ELKA[1]) * .7; if (d < 16 && k < b) { b = k; e = q; } } o.gt = e?.id; } if (!e) return;
    const a = Math.atan2(e.z - EL[1], e.x - EL[0]); this.ev({ t: 'gran', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv }); this.hurt(e, .5, null, a, .35, 1); if (e.hp > 0 && !BOSS.has(e.t) && R() < .03) e.frz = Math.max(e.frz, 1);
  },
  tree8(o, dt) {
    const U = this.up(); if (o.done) return; if (o.st === 0) { o.w = (o.w || 0) + dt; if (U.some(p => p.lv === 0)) o.got = 1; if (o.got && U.length && U.every(p => p.lv > 0)) { if ((o.lv = (o.lv || 0) + dt) > 6) this.answer(null, 0); } else o.lv = 0; }
    this.grampGo(o, dt); if (o.st === 3) { const near = U.filter(p => hyp(p.x - ELKA[0], p.z - ELKA[1]) < 10).length; if (near) o.p = Math.min(1, o.p + dt / (24 + 3 * this.act().length)); for (const p of U) if (p.hp < p.maxhp && !p.lv && WARM.some(q => hyp(p.x - q[0], p.z - q[1]) < 2.6) && (p.wm = (p.wm || 0) + dt) > 3.5) { p.wm = 0; p.hp = Math.min(p.maxhp, p.hp + .25); this.ev({ t: 'heal', n: p.n }); } o.v = o.p * o.need; o.hot = near ? 1 : 0; const l = Math.floor(o.p * 6); if (l !== o.l) { o.l = l; this.ev({ t: 'garl', l }); } if (o.p >= 1) { for (const e of this.en.slice()) if (!BOSS.has(e.t) && hyp(e.x - ELKA[0], e.z - ELKA[1]) < 16) this.hurt(e, 30, null, Math.atan2(e.z - ELKA[1], e.x - ELKA[0]), 3, 3); this.prize('tree'); } }
  },
  // плита у клетки: пока на ней стоят, решётка открыта; сошли — закрывается через две секунды. Пока кто-то в клетке, не закрывается
  pad12(o, dt) {
    const U = this.up().filter(p => p.lv === 0), on = o.st === 1 && U.some(p => hyp(p.x - CEH.lev[0], p.z - CEH.lev[1]) < PAD), G = CEH.gate, inn = U.some(p => p.x > -8.2 && p.x < G[2] + .75 && p.z > G[1] - .2 && p.z < G[3] + .2);
    if (on) o.gT = 2; else if (o.gT > 0) o.gT = Math.max(inn ? .5 : 0, o.gT - dt); o.hot = on ? 2 : o.gT > 0 ? 1 : 0; o.p = Math.max(0, o.gT || 0) / 2; if (this.zn) this.zn.g = o.hot;
  },
  answer(p, a) { const o = this.obj; if (o?.k !== 'tree' || o.st || o.done) return; if (a) { this.burst = 4; this.ev({ t: 'deal', n: p ? p.n : -1 }); this.step8(1); } else { o.done = true; o.st = 8; this.timer = 14; this.burst = 99; this.ev({ t: 'missno' }); } },
  // ---------- летуны ----------
  under(x, z) { if (Math.abs(z) > W) return 0; const c = this.train.cars, i = carAt(x, c.length); return i < 0 ? 0 : closed(c[i]) ? 2 : i === 1 ? 1 : 0; },
  air(t, n) { const z = R() < .5 ? -15 : 13, x = cl((this.up()[0]?.x ?? -4) + (R() - .5) * 22, rear(this.train.cars.length) - 4, 16); for (let i = 0; i < n; i++) { const e = this.spawn(t, x + (R() - .5) * 4, z + (R() - .5) * 3, 3); e.cd = 1.2 + R() * 1.5; e.w = R() * 6.28; e.dir = R() < .5 ? 1 : -1; } this.ev({ t: 'air', k: t }); },
  fly(e, U, dt) {
    const D = E[e.t], t = this.train, n = t.cars.length; e.age = (e.age || 0) + dt; e.cd -= dt; e.w = (e.w || 0) + dt * (e.t === T.finch ? 1.25 : .5) * (e.dir || 1); if (e.lv !== 3) { e.lv = 3; this.ev({ t: 'takeoff', i: e.id }); }
    // кого видно с неба: стоящих на земле, на крыше и в открытом вагоне с ёлкой
    let tg = null, bd = 1e9; for (const p of U) { if (p.lv === 1 && this.under(p.x, p.z) !== 1) continue; let d = hyp(p.x - e.x, p.z - e.z); if (e.taunt === p && e.tauT > 0) d = 0; if (d < bd) { bd = d; tg = p; } } if (tg) bd = hyp(tg.x - e.x, tg.z - e.z);
    const P = panelsOf(t.cars); let hp = -1; if (!tg || bd > 19) { tg = null; let b = 1e9; P.forEach((q, i) => { if (q.s === 0) { const d = hyp(q.x - e.x, q.z - e.z) + (t.pan[i].hp <= 0 ? 6 : 0); if (d < b) { b = d; hp = i; } } }); bd = b; } const X = tg ? tg.x : P[hp]?.x ?? -12, Z = tg ? tg.z : 0, l = tg ? tg.lv : 2;
    const go = (x, z, v) => { const dx = x - e.x, dz = z - e.z, d = hyp(dx, dz), k = Math.min(1, v * dt / (d || 1)); e.x += dx * k; e.z += dz * k; if (d > .4) e.a += angd(Math.atan2(dz, dx), e.a) * Math.min(1, dt * 6); return d; };
    if (e.age > 38) { e.z += (e.z < 0 ? -1 : 1) * dt * 7; if (Math.abs(e.z) > 26) this.en.splice(this.en.indexOf(e), 1); return; }
    if (e.st === 1) { e.a += angd(Math.atan2(Z - e.z, X - e.x), e.a) * Math.min(1, dt * 8); if ((e.tm -= dt) <= 0) { if (e.t === T.finch) { e.st = 3; e.tm = .62; e.hs = 0; const a = Math.atan2(Z - e.z, X - e.x), d = Math.min(9, hyp(X - e.x, Z - e.z) + 2.6); e.a = a; e.vx = Math.cos(a) * d / .62; e.vz = Math.sin(a) * d / .62; this.ev({ t: 'dive', i: e.id }); } else { e.st = 2; e.tm = .5; const c = this.leg > 6 ? 3 : this.leg > 3 ? 2 : 1; for (let i = 0; i < c; i++) this.later(i * .32, () => { if (e.hp <= 0) return; const x = X + (i ? (R() - .5) * 5 : 0), z = Z + (i ? (R() - .5) * 3 : 0), L = Math.abs(z) < 2.4 && this.under(x, 0) === 2 && l ? 2 : l === 1 ? 1 : 0; this.bomb(e, x, L ? cl(z, -2, 2) : z, L); }); } } return; }
    if (e.st === 3) { e.x += e.vx * dt; e.z += e.vz * dt; e.tm -= dt; if (!e.hs && e.tm < .34) { for (const p of U) if ((p.lv !== 1 || this.under(p.x, p.z) === 1) && hyp(p.x - e.x, p.z - e.z) < 1.25) { e.hs = 1; this.hitP(p, D.dmg, e.a); break; } if (!e.hs && hp >= 0 && hyp(P[hp].x - e.x, e.z) < 1.3) { e.hs = 1; this.hitPan(hp, D.td); this.ev({ t: 'thud', x: r1(e.x), z: r1(e.z), y: 2 }); } } if (e.tm <= 0) { e.st = 0; e.cd = D.cd * (.8 + R() * .5); } return; }
    if (e.st === 2) { if ((e.tm -= dt) <= 0) e.st = 0; return; }
    if (e.t === T.finch) { go(X + Math.cos(e.w + e.id) * 4.2, Z + Math.sin(e.w + e.id) * 3.1, D.sp * (bd > 8 ? 1.5 : 1)); if (e.cd <= 0 && bd < 6.2) { if (tg && (tg.hot || 0) >= 3) { e.cd = .4; return; } if (tg) tg.hot = (tg.hot || 0) + 1; e.st = 1; e.tm = D.wind; this.ev({ t: 'chirp', i: e.id }); } }
    else { const d = go(X + Math.cos(e.w + e.id) * 1.9, Z + Math.sin(e.w * 1.7 + e.id) * 1.3, D.sp * (bd > 9 ? 1.9 : 1)); if (e.cd <= 0 && bd < D.reach && d < 3) { e.st = 1; e.tm = D.wind; e.cd = D.cd * (.85 + R() * .3); } }
  },
  bomb(e, x, z, l) { x = r2(x); z = r2(z); const r = 1.9, d = 1.05; this.ev({ t: 'gbomb', x, z, r, d, y: l, i: e.id }); this.later(d, () => { this.ev({ t: 'boom', x, z, r, y: l, s: 3 }); this.pn = null; for (const p of this.up()) if (p.lv === l && hyp(p.x - x, p.z - z) < r + .15) this.hitP(p, .75, Math.atan2(p.z - z, p.x - x)); if (l === 2) { const P = panelsOf(this.train.cars), h = P.findIndex(q => q.s === 0 && Math.abs(q.x - x) < 5.5); if (h >= 0) this.hitPan(h, 1.2); } this.area(x, z, r, 2.5, null, 2, 3, l); }); },
  // ---------- Фитиль ----------
  // рванул: достаётся всем вокруг, врагам даже больше
  blow(x, z, l, p, id) { this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2.7, y: l, s: 4 }); this.pn = null; for (const q of this.up()) if (q.lv === l && hyp(q.x - x, q.z - z) < 2.3) this.hitP(q, .75, Math.atan2(q.z - z, q.x - x)); this.area(x, z, 2.9, 7, p, 2.6, 3, l); if (l === 1) this.hitTrain(2, x, z, 1); if (Math.abs(z) < W + 2 && l < 2) { const P = panelsOf(this.train.cars); let b = -1, bd = 2.3; P.forEach((q, i) => { const d = hyp(q.x - x, q.z - z); if (q.s && d < bd) { bd = d; b = i; } }); if (b >= 0) this.hitPan(b, E[T.fuse].td); } if (l === 2) { const P = panelsOf(this.train.cars), h = P.findIndex(q => q.s === 0 && Math.abs(q.x - x) < 2.4); if (h >= 0) this.hitPan(h, 1.4); } }
};
