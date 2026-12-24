// 9.8: письма из почтового вагона, вклад в вагоне-банке, цепная молния электровагона, гостинцы Клауса. Подмешивается в Sim.
import { BOSS, MINI, E } from './data.js'; import { carC, carAt, panelsOf } from './train.js'; import { ex, maxPan } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10;
// письма: на конторке лежат три, отправить можно одно за перегон. w: ответ ждёт, пока врагов станет много
export const LET = {
  ded: { n: 'Деду Морозу', d: 'Каждому по вещи', ic: 'gift' }, dolg: { n: 'Должникам', d: g => `Вернут ${g} гаек`, ic: 'nut' }, gen: { n: 'Генералу', d: 'Двенадцать залпов по врагам, когда их станет много', ic: 'target', w: 1 },
  kuz: { n: 'Кузнецу', d: 'Починит все стены и немного ёлку', ic: 'hammer' }, shah: { n: 'Шахтёрам', d: '12 угля в ящик и полный жар в топке', ic: 'coal' }, bab: { n: 'Бабушке', d: 'Каждому 2 сердца, упавшие встают', ic: 'heart' }, kor: { n: 'Снежной королеве', d: 'Заморозит всех врагов, когда их станет много', ic: 'snow', w: 1 },
};
export const LK = Object.keys(LET), DEPO = 10, depCap = m => m.u_bank ? 80 : 40, depK = m => m.u_bank > 1 ? 2 : 1.5, dolgG = (leg, m) => Math.round((26 + 4 * leg) * (m.u_post > 1 ? 1.5 : 1));
export const C20 = {
  // ---------- почта ----------
  mailNew() { this.mlN = this.train.mods.u_post ? 2 : 1; this.mlO = null; for (const p of this.act()) p.mail = 0; },
  mail8(p) { p.act = false; if (this.mlN === undefined) this.mailNew(); if (this.mlN <= 0) { p.mail = 1; return; } if (!this.mlO) { const L = LK.slice(); this.mlO = [0, 1, 2].map(() => L.splice(R() * L.length | 0, 1)[0]); } this.ev({ t: 'let20', n: p.n, o: this.mlO, g: dolgG(this.leg, this.train.mods), s: this.train.mods.u_post > 1 ? 15 : 30 }); },
  let20(p, k) {
    const c = carAt(p.x, this.train.cars.length); if (!(this.mlN > 0) || !this.mlO?.includes(k) || p.lv !== 1 || this.train.cars[c] !== 'post' || this.phase === 'station') return; this.mlN--; this.mlO = null; if (this.mlN <= 0) for (const q of this.act()) q.mail = 1;
    const t = this.train.mods.u_post > 1 ? 15 : 30; (this.ml = this.ml || []).push({ k, t, w: LET[k].w ? 45 : 0 }); this.ev({ t: 'sent20', n: p.n, k, s: t, x: r1(p.x), z: r1(p.z) });
  },
  mailT(dt) {
    if (!this.ml?.length || this.cut > 0 || !['ride', 'stop', 'boss'].includes(this.phase) || !this.up().length) return; for (const q of this.ml.slice()) { if (q.t > 0) { q.t -= dt; continue; } if (q.w > 0) { q.w -= dt; const p = this.up(); if (this.en.filter(e => e.hp > 0 && !e.ctl && e.st !== 8 && !e.wt && p.some(o => hyp(ex(e, o.x) - o.x, e.z - o.z) < 13)).length < 5) continue; } this.ml.splice(this.ml.indexOf(q), 1); this.answer20(q.k); }
  },
  answer20(k) {
    const t = this.train, m = t.mods, G = m.u_post > 1, U = this.act(), o = this.up()[0]; this.ev({ t: 'ans20', k, x: r1(o.x), z: r1(o.z), y: o.lv, g: k === 'dolg' ? dolgG(this.leg, m) : undefined });
    if (k === 'ded') this.later(.7, () => this.gift10(U.length + (G ? 1 : 0))); if (k === 'dolg') this.gain(dolgG(this.leg, m)); if (k === 'kuz') { t.hp = Math.min(t.max, t.hp + (G ? 30 : 20)); t.pan.forEach((q, i) => { if (q.hp < maxPan(m)) { q.hp = maxPan(m); q.pt = 1; this.ev({ t: 'fixed', i, n: -1 }); } }); }
    if (k === 'shah') { t.heat = 100; t.stock = Math.min(this.cap, t.stock + (G ? 18 : 12)); this.ev({ t: 'keg' }); } if (k === 'bab') for (const q of U) { if (q.dead) continue; if (q.down) this.rise(q, 2); else q.hp = Math.min(q.maxhp, q.hp + (G ? 3 : 2)); this.ev({ t: 'heal', n: q.n }); }
    if (k === 'kor') { this.ev({ t: 'shrd', x: r1(o.x), z: r1(o.z), y: o.lv }); for (const e of this.en) if (e.hp > 0 && !e.ctl && e.st !== 8) e.frz = Math.max(e.frz, (BOSS.has(e.t) || MINI.has(e.t) ? 2 : 5) * (G ? 1.5 : 1)); }
    if (k === 'gen') for (let i = 0; i < (G ? 18 : 12); i++) this.later(.8 + i * .28, () => { const P = this.up(); if (!P.length) return; const p = P[i % P.length], L = this.en.filter(e => e.st !== 5 && e.st !== 8 && e.hp > 0 && !e.ctl && !e.wt && hyp(ex(e, p.x) - p.x, e.z - p.z) < 16), e = L.length ? L[R() * L.length | 0] : null; if (!e) return; const y = Math.min(2, e.lv); this.ev({ t: 'sal', x: r1(ex(e, p.x)), z: r1(e.z), l: y, d: .5, i }); this.later(.5, () => { const x = ex(e, p.x), z = e.z; this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2.6, y, s: 2 }); this.pn = null; this.area(x, z, 2.6, 7, null, 2.4, 3, y); if (e.hp > 0 && (e.lv === 3 || e.lv === 1)) this.hurt(e, 7, null, 0, 1, 3); }); });
  },
  // ---------- банк: вклад гайками, на следующей станции возвращается больше ----------
  dep20(p) { const c = depCap(this.train.mods), d = Math.min(DEPO, c - (this.dep || 0)); if (d <= 0 || !this.pay(d)) return; this.dep = (this.dep || 0) + d; p.act = false; this.ev({ t: 'dep20', n: p.n, g: d, v: this.dep, c }); },
  settle20() {   // приехали на станцию
    const d = this.dep || 0, c = this.train.cars.indexOf('bank'); if (!d) return; this.dep = 0; if (c < 0) return this.ev({ t: 'pay20', g: 0, d }); const P = panelsOf(this.train.cars), hole = this.train.pan.some((q, i) => q.hp <= .02 && P[i]?.c === c && P[i].s), g = hole ? d : Math.round(d * depK(this.train.mods)); this.gain(g); this.ev({ t: 'pay20', g, d, h: hole ? 1 : 0 });
  },
  // ---------- электровагон: молния бьёт ближнего и скачет от врага к врагу ----------
  zap20(dt) {
    const t = this.train, tc = t.cars.indexOf('tesla'); if (tc < 1 || (this.zapT -= dt) > 0) return; const m = t.mods.u_tesla || 0, X = carC(tc), rx = m ? 17 : 9.5, ok = e => e.hp > 0 && e.st !== 5 && e.st !== 8 && !e.wt && !e.ctl && (e.lv !== 1 || carAt(e.x, t.cars.length) === tc);
    const c = this.en.filter(e => ok(e) && Math.abs(ex(e, X) - X) < rx && Math.abs(e.z) < 9); if (!c.length) return; const N = m > 1 ? 9 : 5, dm = m > 2 ? 5.2 : 2.7; const e0 = c.sort((a, b) => (b.st === 7) - (a.st === 7) || hyp(ex(a, X) - X, a.z) - hyp(ex(b, X) - X, b.z))[0], L = [e0], F = [-1]; let at = 0;
    while (L.length < N) { let b = null, f = -1; for (const i of [at, ...L.keys()]) { const o = L[i], x = ex(o, X); let bd = 6.2; for (const q of this.en) if (ok(q) && !L.includes(q)) { const d = hyp(ex(q, x) - x, q.z - o.z); if (d < bd) { bd = d; b = q; f = i; } } if (b) break; } if (!b) break; L.push(b); F.push(f); at = L.length - 1; }   // некуда скакать дальше: разряд ветвится от тех, кого уже задел
    this.zapT = 2.9; this.ev({ t: 'zap', x: X, to: L.map((e, i) => [r1(ex(e, X)), r1(e.z), e.lv, F[i]]) }); L.forEach((e, i) => this.later(i * .06, () => { if (e.hp <= 0) return; this.hurt(e, dm * Math.max(.6, 1 - i * .07), null, Math.atan2(e.z, e.x - X), .5, 3); if (e.hp > 0 && !BOSS.has(e.t)) { e.st = 4; e.stun = .8; } }));
  },
  // ---------- Клаус: из тех, кого разорвал мешок, иногда сыплются вещи, не больше двух за взрыв ----------
  sack20(f) { const p = f.p, V = this.en.filter(e => e.hp > 0); this.area(f.x, f.z, f.r, f.d, p, 2.5, 3, f.l); if (p?.hero !== 'klaus') return; let n = 0; for (const e of V) if (e.hp <= 0 && n < 2 && !BOSS.has(e.t) && R() < (MINI.has(e.t) ? .8 : E[e.t].cost >= 3 ? .2 : .08)) { const l = Math.min(2, e.lv); if (!l && this.moving) continue; n++; this.drop10(this.luck(), e.x, e.z, l, f.x, f.z); } },
};
