// Экипировка: вещь на спину и обувь. Каждая держится от одного до трёх перегонов. Восемь пар дают комплект. Третий слот — пояс
import { BOSS, MINI, SKILLS, ITEMS, lv, price } from './data.js'; import { usedBy } from './cards.js'; import { W, closed, carAt, carC, rear } from './train.js'; import { ex, pileAt, carryOf } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), mix = a => a.sort(() => R() - .5);
// s: 0 спина, 1 обувь, 2 пояс; l: на сколько перегонов
export const EQ = {
  smoke: { s: 0, l: 2, n: 'Печная труба', d: 'Каждый пятый удар выпускает облако горячего дыма' },
  bag: { s: 0, l: 3, n: 'Почтовая сумка', d: 'Второй карман для предмета' },
  winch: { s: 0, l: 2, n: 'Лебёдка', d: 'E у вагона: со снега сразу на крышу' },
  doll: { s: 0, l: 2, n: 'Кукла-двойник', d: 'Повторяет каждый третий ваш удар' },
  coalb: { s: 1, l: 3, n: 'Сапоги угольщика', d: 'Уголь из куч сам прыгает в мешок на бегу' },
  fastb: { s: 1, l: 2, n: 'Сапоги-скороходы', d: 'Два рывка подряд' },
  furb: { s: 1, l: 3, n: 'Унты с шипами', d: 'Препятствия не сбивают с крыши, враги не могут схватить' },
  clownb: { s: 1, l: 1, n: 'Клоунские башмаки', d: 'Рывок топчет всех на пути' },
  lantb: { s: 2, l: 3, n: 'Фонарь на пояс', d: 'Враги в круге света ходят на треть медленнее. В темноте вам виднее' },
  whis: { s: 2, l: 2, n: 'Свисток кондуктора', d: 'Раз в 15 секунд сам свистит: враги бросают ёлку и бегут к вам, а бьют вдвое слабее' },
  snowp: { s: 2, l: 2, n: 'Подсумок снежков', d: 'Раз в 2 секунды сам кидает снежок: ранит и приморозит на миг' },
  watch: { s: 2, l: 2, n: 'Карманные часы', d: 'Каждый восьмой убитый враг приближает умения на 2,5 секунды и сразу готовит рывок' },
}, EK = Object.keys(EQ);
// комплекты: у каждой вещи две пары
export const SETS = {
  'smoke+coalb': { n: 'Трубочист', d: 'Уголь в топку: весь вагон в дыму, враги внутри оглушены' },
  'bag+fastb': { n: 'Почтальон', d: 'Предмет иногда не тратится' },
  'winch+furb': { n: 'Полярник', d: 'Прыжок с крыши бьёт волной вокруг' },
  'doll+clownb': { n: 'Циркач', d: 'Кукла повторяет и умение: хлопок в прицеле оглушает' },
  'smoke+clownb': { n: 'Огненный цирк', d: 'Рывок оставляет горящий след' },
  'bag+furb': { n: 'Горная почта', d: 'Любой ваш предмет лечит всех рядом на четверть сердца' },
  'winch+fastb': { n: 'Канатоходец', d: 'Удар сразу после рывка втрое сильнее' },
  'doll+coalb': { n: 'Уголёк', d: 'Удар куклы поджигает' },
};
export const setOf = (a, b) => a && b && SETS[a + '+' + b] ? a + '+' + b : null, has13 = (p, k) => !!p.eq && (p.eq[0]?.k === k || p.eq[1]?.k === k || p.eq[2]?.k === k), set13 = (p, k) => !!p.eq && setOf(p.eq[0]?.k, p.eq[1]?.k) === k, pairs = k => Object.keys(SETS).filter(q => q.split('+').includes(k));
const PC = (n, c) => Math.round(c * (1 + .0 * n));
export const EQ13 = {
  wear13(p, k, src) { const q = EQ[k]; if (!q) return; const o = p.eq?.[q.s]; p.eq = [...(p.eq || [null, null, null])]; p.eq[q.s] = { k, l: q.l }; if (o && o.k !== k) this.stash14(p, o); if (o?.k === 'bag' && k !== 'bag' && p.item2) { this.drop10(p.item2, p.x, p.z, p.lv); p.item2 = null; } const s = setOf(p.eq[0]?.k, p.eq[1]?.k); this.ev({ t: 'wear13', n: p.n, k, s, f: src }); },
  // перегон прошёл: вещи изнашиваются
  worn13() { for (const p of this.act()) if (p.eq) { p.eq = p.eq.map(q => { if (!q) return null; if (--q.l > 0) return { ...q }; this.ev({ t: 'off13', n: p.n, k: q.k }); if (q.k === 'bag' && p.item2) { if (!p.item) p.item = p.item2; else this.drop10(p.item2, p.x, p.z, p.lv); p.item2 = null; } return null; }); } },
  // какая вещь подойдёт игроку: чаще та, что соберёт комплект
  pick13(p, not = []) { const a = p.eq?.[0]?.k, b = p.eq?.[1]?.k, L = EK.filter(k => k !== a && k !== b && k !== p.eq?.[2]?.k && !p.bag14?.some(q => q.k === k) && !not.includes(k)), w = L.map(k => EQ[k].s === 2 ? (p.eq?.[2] ? .6 : 1.5) : EQ[k].s ? (a && !b ? setOf(a, k) ? 4 : 2 : b ? .7 : 1) : b && !a ? setOf(k, b) ? 4 : 2 : a ? .7 : 1), t = w.reduce((x, y) => x + y, 0); let r = R() * t, i = 0; while (i < L.length - 1 && (r -= w[i]) > 0) i++; return L[i]; },
  deal13(p) { const o = []; for (let i = 0; i < 3; i++) o.push(this.pick13(p, o)); if (o.every(k => EQ[k].s === EQ[o[0]].s)) { const z = mix(EK.filter(k => EQ[k].s !== EQ[o[0]].s && !has13(p, k)))[0]; if (z) o[2] = z; } return o; },
  mini13() { for (const p of this.up()) this.wear13(p, this.pick13(p), 'm'); },
  // меняла: ваша карта за одну из двух чужих
  offer13(p) { const mine = Object.keys(p.up || {}).filter(k => SKILLS[k] && lv(p, k) > 0 && !usedBy(p.up, k)), get = this.cards(p, 2); return { mine: mix(mine).slice(0, 5), get }; },
  trade13(p, s, j, g) { const o = s.pl[p.n]; if (!o || s.by.includes(p.n) || !o.mine.includes(g) || !o.get[j] || lv(p, g) < 1 || usedBy(p.up, g)) return; s.by.push(p.n); const u = { ...p.up }; if (--u[g] <= 0) delete u[g]; p.up = u; p.maxhp = this.ST(p).hp; p.hp = Math.min(p.hp, p.maxhp); this.ev({ t: 'bought', n: p.n, i: this.stalls.indexOf(s), k: 'swap', o: o.get[j], g, c: 0 }); this.give9(p, o.get[j]); this.roster(); },
  // удар попал: труба и кукла считают
  hit13(p, e, a) {
    if (!p.eq || p.hT9 > this.time) return; p.hT9 = this.time + .34; const X = ex(e, p.x), l = e.lv > 2 ? 2 : e.lv;
    if (has13(p, 'smoke') && (p.smN = (p.smN || 0) + 1) % 5 === 0) { this.ev({ t: 'smok13', x: r1(X), z: r1(e.z), y: l, r: 2.8, d: 2.4 }); this.fx.push({ k: 'fire', T: 2.4, t: 0, x: X, z: e.z, p, l }); }
    if (has13(p, 'doll') && (p.dlN = (p.dlN || 0) + 1) % 3 === 0) { const x = X, z = e.z; this.later(.17, () => { this.ev({ t: 'dol13', n: p.n, x: r1(x), z: r1(z), y: l, a: r2(a || 0) }); this.quiet9(() => { this.pn = null; this.area(x, z, 1.7, 2.6 * (1 + .2 * lv(p, 'dmg')), p, 1.5, 0, l, set13(p, 'doll+coalb') ? q => this.ignite(q, p) : null); }); }); }
  },
  dsh13(p, a) {
    if (!p.eq) return; if (set13(p, 'winch+fastb')) p.rushT = this.time + 1.4; if (!has13(p, 'clownb')) return; const H = new Set(), l = p.lv; for (let i = 0; i < 4; i++) this.later(.03 + i * .055, () => { for (const e of this.en.slice()) { if (H.has(e) || e.st === 8 || e.lv !== p.lv && e.st !== 7) continue; const X = ex(e, p.x); if (hyp(X - p.x, e.z - p.z) > 1.25 + e.r) continue; H.add(e); this.quiet9(() => this.hurt(e, 3.4 * (1 + .2 * lv(p, 'dmg')), p, a, 2.6, 0)); if (e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = .9; } this.ev({ t: 'trm13', x: r1(X), z: r1(e.z), y: l }); } if (set13(p, 'smoke+clownb')) this.fire9(p.x, p.z, p.lv, p, 1.15, 2.2); });
  },
  abl13(p, m) { if (!set13(p, 'doll+clownb')) return; const a = +m.a || 0, [x, z, l] = this.aimAt(p, a, cl(+m.d || 4, 1.5, 9)); this.later(.35, () => { this.ev({ t: 'dol13', n: p.n, x: r1(x), z: r1(z), y: l, a: r2(a), b: 1 }); this.pn = null; this.quiet9(() => this.area(x, z, 3, 3.5 * (1 + .2 * lv(p, 'dmg')), p, 2, 3, l, e => { if (!BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = 1.4; } })); }); },
  fed13(p) { if (!set13(p, 'smoke+coalb') || p.fdT > this.time) return; p.fdT = this.time + 7; const L = this.en.filter(e => e.lv === 1 && e.st !== 8); this.ev({ t: 'smok13', x: -4, z: 0, y: 1, r: 7, d: 2.4, b: 1 }); for (const e of L) { if (!BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = 2.4; } this.quiet9(() => this.hurt(e, 2.5, p, 0, 0, 3)); } },
  // предмет использован: комплекты почтальона и второй карман
  used13(p, k) { if (set13(p, 'bag+furb')) for (const q of this.up()) if (hyp(q.x - p.x, q.z - p.z) < 6 && q.hp < q.maxhp) { q.hp = Math.min(q.maxhp, q.hp + .25); this.ev({ t: 'heal', n: q.n, f: 1 }); } if (set13(p, 'bag+fastb') && R() < .35 && !p.item) { p.item = k; this.ev({ t: 'keep13', n: p.n, k }); } if (!p.item && p.item2) { p.item = p.item2; p.item2 = null; } },
  jump13(p) { if (!set13(p, 'winch+furb') || p.jmT > this.time) return; p.jmT = this.time + 1.2; this.later(.12, () => { this.ev({ t: 'wav13', x: r1(p.x), z: r1(p.z), y: p.lv, r: 3.6 }); this.pn = null; this.quiet9(() => this.area(p.x, p.z, 3.6, 5 * (1 + .2 * lv(p, 'dmg')), p, 3.4, 3, p.lv, e => { if (!BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = 1; } })); }); },
  lift13(p) { const n = this.train.cars.length, x0 = p.x, z0 = p.z; p.x = cl(p.x, rear(n) + .8, 1.6); p.z = Math.sign(p.z) * 1.1; p.lv = 2; p.inv = Math.max(p.inv, .8); p.swT = this.time + .7; this.ev({ t: 'lift13', n: p.n, x0: r2(x0), z0: r2(z0), x: r2(p.x), z: r2(p.z) }); },
  // уголь на бегу
  eq13(p, dt) { if (p.l13 === 2 && p.lv === 0) this.jump13(p); p.l13 = p.lv; if (!has13(p, 'coalb') || p.lv || this.phase !== 'stop' || p.coal >= carryOf(p) || (p.cbT = (p.cbT || 0) - dt) > 0) return; const q = pileAt(this.obj, p); if (!q || hyp(p.x - q[0], p.z - q[1]) > 3) return; p.cbT = .16; p.coal++; { const w = this.obj?.k === 'coal' && this.obj.nests[q[3]]; if (w) { w.hp--; if (w.hp <= 0) this.ev({ t: 'heap', x: w.x, z: w.z }); } } this.ev({ t: 'got', n: p.n, s: 2 }); },
};
export const canLift = (w, p) => p.eq?.[0]?.k === 'winch' && p.lv === 0 && !p.carry && !p.hold && Math.abs(p.z) < W + 1.7 && p.x < 1.8 && p.x > rear(w.cars.length) + .3 && closed(w.cars[carAt(p.x, w.cars.length)] || 'loco') && w.phase !== 'lobby';
