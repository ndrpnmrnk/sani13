// Вещи героя: спина, обувь, пояс. Остаются навсегда, но каждая надета только на одного героя. Довёз живым — всё, что на нём, осталось на нём; погиб или проиграл — пропало. Сумка живёт только один заезд
import { BOSS, MINI, SKILLS, ITEMS, GB, T, lv, price } from './data.js'; import { usedBy } from './cards.js'; import { W, closed, carAt, carC, rear, free31 } from './train.js'; import { ex, pileAt, carryOf } from './use.js'; import { fitZ } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), mix = a => a.sort(() => R() - .5);
// s: 0 спина, 1 обувь, 2 пояс; r: 0 обычная, 1 редкая, 2 легендарная. Прибавка к силе — GB в data.js
export const EQ = {
  smoke: { s: 0, r: 1, n: 'Печная труба', d: 'Каждый пятый удар оставляет облако горячего дыма' },
  bag: { s: 0, r: 0, n: 'Почтовая сумка', d: 'Второй карман для предмета, клавиша V' },
  winch: { s: 0, r: 0, n: 'Лебёдка', d: 'E у вагона поднимает со снега на крышу' },
  doll: { s: 0, r: 2, n: 'Кукла-двойник', d: 'Повторяет каждый третий ваш удар' },
  coalb: { s: 1, r: 0, n: 'Сапоги угольщика', d: 'Уголь из куч сам прыгает в мешок' },
  fastb: { s: 1, r: 1, n: 'Сапоги-скороходы', d: 'Два рывка подряд' },
  furb: { s: 1, r: 0, n: 'Унты с шипами', d: 'Вас не собьют с крыши и не схватят' },
  clownb: { s: 1, r: 2, n: 'Клоунские башмаки', d: 'Рывок топчет всех на пути' },
  lantb: { s: 2, r: 0, n: 'Фонарь на пояс', d: 'Враги рядом медленнее на треть' },
  whis: { s: 2, r: 1, n: 'Свисток кондуктора', d: 'Раз в 15 секунд уводит врагов от ёлки к вам' },
  snowp: { s: 2, r: 1, n: 'Подсумок снежков', d: 'Раз в 2 секунды сам кидает снежок' },
  watch: { s: 2, r: 2, n: 'Карманные часы', d: 'Каждый восьмой убитый ускоряет умения' },
}, EK = Object.keys(EQ), CELLS = 24, BAG = 4;
export const has13 = (p, k) => !!p.eq && (p.eq[0]?.k === k || p.eq[1]?.k === k || p.eq[2]?.k === k);
export const roll13 = k => ({ k }), good13 = w => !w || typeof w !== 'object' || !EQ[w.k] ? null : { k: w.k };
export const gA = w => EK.indexOf(w.k) * .1, gK = a => ({ k: EK[Math.round(a / .1)] });   // лежащая на земле вещь едет в угле снаряда
const RW = [[70, 25, 5], [46, 42, 12], [24, 50, 26], [80, 18, 2], [0, 0, 100]];   // чем труднее враг, тем лучше вещи: обычные враги, мини-боссы, боссы, коробейник. Последний — только легендарные
// шансы: вещь остаётся навсегда, поэтому это событие, а не мусор. С врага — одна примерно за заезд, с мини-босса — в каждом шестом, с босса — в каждом третьем
export const DROP30 = { foe: .0004, pity: 220, grow: .00012, gap: 120, mimic: .04, mini: .16, boss: .34 };
export const EQ13 = {
  fit13(p) { p.maxhp = this.ST(p).hp; p.hp = Math.min(p.hp, p.maxhp); },
  // случайная вещь; q — насколько щедрый источник. Вещи, которые уже есть у игрока, попадаются реже
  find13(q = 0, p = null, not = []) { const w = RW[q], L = EK.filter(k => !not.includes(k)), n = [0, 0, 0]; for (const k of L) n[EQ[k].r]++; const W_ = L.map(k => w[EQ[k].r] / n[EQ[k].r] * (p && (has13(p, k) || p.bag14?.some(z => z.k === k)) ? .25 : 1)); let r = R() * W_.reduce((x, y) => x + y, 0), i = 0; while (i < L.length - 1 && (r -= W_[i]) > 0) i++; return roll13(L[i]); },
  // надеть: снятое уходит в сумку, а если она полна, падает рядом
  wear13(p, w, src) { if (typeof w === 'string') w = EQ[w] && roll13(w); if (!w) return; const q = EQ[w.k], o = p.eq?.[q.s]; p.eq = [...(p.eq || [null, null, null])]; p.eq[q.s] = w; if (o) { if (!this.stash14(p, o)) this.dropG13(o, p.x + Math.cos(p.a) * 1.4, p.z + Math.sin(p.a) * 1.4, p.lv, p.x, p.z, p); if (o.k !== w.k) this.unhold14(p, o.k); } this.fit13(p); this.ev({ t: 'wear13', n: p.n, k: w.k, f: src }); },
  // ---------- вещи на земле ----------
  dropG13(w, x, z, l, fx = x, fz = z, from = null) {
    if (!l) { z = fitZ(this.zn, x, z); if (Math.abs(z) < W + .7 && x > rear(this.train.cars.length) - 1 && x < 8) z = (z < 0 ? -1 : 1) * (W + 1.1); } else [x, z] = free31(x, z, l, this.train.cars);
    const L = this.pr.filter(q => q.k === 36); if (L.length > 9) this.pr.splice(this.pr.indexOf(L[0]), 1); const q = { id: this.id(), k: 36, g: w, a: gA(w), x, z, v: 0, T: 20, lv: l, nw: .8, by: from ? from.n : -1 }; this.pr.push(q); this.ev({ t: 'drop13', id: q.id, x: r1(x), z: r1(z), y: l, fx: r1(fx), fz: r1(fz), r: EQ[w.k].r }); return q;
  },
  // награда: n вещей рядом с игроками. На ходу враг остаётся позади, поэтому кладём в поезд
  giftG13(n, q, x, z, l) { const U = this.up(); if (!U.length) return; for (let i = 0; i < n; i++) { const p = U[i % U.length], on = this.moving || x === undefined || Math.abs(x - p.x) > 9, X = on ? p.x + (i % 2 ? 1.2 : -1.2) : x + (i - (n - 1) / 2) * 1.3, Z = on ? p.z : z; this.dropG13(this.find13(q, p), X, Z, on ? p.lv : l || 0, x ?? X, z ?? Z); } },
  lootG13(e, p, l) {
    if (!p || this.phase === 'tut' || BOSS.has(e.t) || MINI.has(e.t) || !l && this.moving) return; if (e.t === T.mimic) { if (R() < DROP30.mimic) this.dropG13(this.find13(1, p), e.x, e.z, l); return; }
    this.gN = (this.gN || 0) + 1; if (this.gT > this.time) return; if (R() < DROP30.foe + Math.max(0, this.gN - DROP30.pity) * DROP30.grow) { this.gN = 0; this.gT = this.time + DROP30.gap; this.dropG13(this.find13(0, p), e.x, e.z, l); }
  },
  // лежащая вещь: кто подошёл, тот и взял. Свободное место на герое — сразу надевается, занято — в сумку
  lieG13(q, dt) {
    const rm = () => this.pr.splice(this.pr.indexOf(q), 1); if (q.nw > 0) q.nw -= dt; if (this.phase !== 'station') q.T -= dt; if (q.T <= 0 || q.x < -95) return rm(); if (q.nw > 0) return;
    for (const p of this.up()) { if (p.lv !== q.lv) continue; const d = hyp(p.x - q.x, p.z - q.z); if (q.by === p.n) { if (d > 2.2) q.by = -1; continue; } if (d > 1.15) continue; const s = EQ[q.g.k].s;
      if (!p.eq?.[s]) { rm(); return this.wear13(p, q.g, 'g'); } if (this.stash14(p, q.g)) { rm(); this.ev({ t: 'bag13', n: p.n, k: q.g.k }); return this.roster(); } if (!(p.fuT > this.time)) { p.fuT = this.time + 3; this.ev({ t: 'full13', n: p.n }); } }
  },
  // прилавок коробейника: три вещи на всю команду, купленная не обновляется. Почти всегда простые
  deal13() { const o = []; for (let i = 0; i < 3; i++) o.push(this.find13(3, null, o.map(q => q.k))); return o.map(w => ({ ...w, c: price([30, 58, 105][EQ[w.k].r], this.act().length) + Math.min(10, this.leg) })); },
  mini13(e) { if (R() < DROP30.mini) this.giftG13(1, 1, e?.x, e?.z, e?.lv); },
  // с босса: одна вещь на команду, если повезёт. Два босса подряд без вещи — третий отдаст точно
  boss30(e) { this.bsD30 = (this.bsD30 || 0) + 1; if (R() > DROP30.boss + .05 * (this.act().length - 1) && this.bsD30 < 3) return; this.bsD30 = 0; this.giftG13(1, 2, e.x, e.z, 0); },
  // меняла: ваша карта за одну из двух чужих
  offer13(p) { const mine = Object.keys(p.up || {}).filter(k => SKILLS[k] && lv(p, k) > 0 && !usedBy(p.up, k)), get = this.cards(p, 3); return { mine: mine.sort((a, b) => SKILLS[a].r - SKILLS[b].r || lv(p, a) - lv(p, b)), get }; },
  trade13(p, s, j, g) { const o = s.pl[p.n]; if (!o || s.by.includes(p.n) || !o.mine.includes(g) || !o.get[j] || o.get[j] === g || lv(p, g) < 1 || usedBy(p.up, g)) return; s.by.push(p.n); const u = { ...p.up }; if (--u[g] <= 0) delete u[g]; p.up = u; p.maxhp = this.ST(p).hp; p.hp = Math.min(p.hp, p.maxhp); this.ev({ t: 'bought', n: p.n, i: this.stalls.indexOf(s), k: 'swap', o: o.get[j], g, c: 0 }); this.give9(p, o.get[j]); this.roster(); },
  // удар попал: труба и кукла считают
  hit13(p, e, a) {
    if (!p.eq || p.hT9 > this.time) return; p.hT9 = this.time + .34; const X = ex(e, p.x), l = e.lv > 2 ? 2 : e.lv;
    if (has13(p, 'smoke') && (p.smN = (p.smN || 0) + 1) % 5 === 0) { const l = this.on14(X, e.z, e.lv > 2 ? 2 : e.lv); this.ev({ t: 'smok13', x: r1(X), z: r1(e.z), y: l, r: 2.8, d: 2.4 }); this.fx.push({ k: 'fire', T: 2.4, t: 0, x: X, z: e.z, p, l }); }
    if (has13(p, 'doll') && (p.dlN = (p.dlN || 0) + 1) % 3 === 0) { const x = X, z = e.z; this.later(.17, () => { this.ev({ t: 'dol13', n: p.n, x: r1(x), z: r1(z), y: l, a: r2(a || 0) }); this.quiet9(() => { this.pn = null; this.area(x, z, 1.7, 2.6 * (1 + .2 * lv(p, 'dmg')), p, 1.5, 0, l, null); }); }); }
  },
  dsh13(p, a) {
    if (!has13(p, 'clownb')) return; const H = new Set(), l = p.lv; for (let i = 0; i < 4; i++) this.later(.03 + i * .055, () => { for (const e of this.en.slice()) { if (H.has(e) || e.st === 8 || e.lv !== p.lv && e.st !== 7) continue; const X = ex(e, p.x); if (hyp(X - p.x, e.z - p.z) > 1.25 + e.r) continue; H.add(e); this.quiet9(() => this.hurt(e, 3.4 * (1 + .2 * lv(p, 'dmg')), p, a, 2.6, 0)); if (e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = .9; } this.ev({ t: 'trm13', x: r1(X), z: r1(e.z), y: l }); } });
  },
  // предмет использован: второй карман подаёт следующий
  lift13(p) { const n = this.train.cars.length, x0 = p.x, z0 = p.z; p.x = cl(p.x, rear(n) + .8, 1.6); p.z = Math.sign(p.z) * 1.1; p.lv = 2; p.inv = Math.max(p.inv, .8); p.swT = this.time + .7; this.ev({ t: 'lift13', n: p.n, x0: r2(x0), z0: r2(z0), x: r2(p.x), z: r2(p.z) }); },
  // уголь на бегу
  eq13(p, dt) { if (!has13(p, 'coalb') || p.lv || this.phase !== 'stop' || p.coal >= carryOf(p) || (p.cbT = (p.cbT || 0) - dt) > 0) return; const q = pileAt(this.obj, p); if (!q || hyp(p.x - q[0], p.z - q[1]) > 3) return; p.cbT = .16; p.coal++; { const w = this.obj?.k === 'coal' && this.obj.nests[q[3]]; if (w) { w.hp--; if (w.hp <= 0) this.ev({ t: 'heap', x: w.x, z: w.z }); } } this.ev({ t: 'got', n: p.n, s: 2 }); },
};
export const canLift = (w, p) => p.eq?.[0]?.k === 'winch' && p.lv === 0 && !p.carry && !p.hold && Math.abs(p.z) < W + 1.7 && p.x < 1.8 && p.x > rear(w.cars.length) + .3 && closed(w.cars[carAt(p.x, w.cars.length)] || 'loco') && w.phase !== 'lobby';
