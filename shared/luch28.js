// 9.19: Лучезар. Два лучевых бластера, стреляют всегда. Призма разбивает луч веером. Дезинтегратор насквозь рассыпает врагов. Подмешивается в Sim.
import { BOSS, MINI, lv } from './data.js'; import { canHit, sees, lvR } from './train.js'; import { ex } from './use.js';
const hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(S(a - b), C(a - b)), K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t);
// k: прибавка к урону от карты
// призма: сколько стоит, на сколько лучей делит, ширина веера, дальность, доля урона, как широко ловит луч; ульта: выстрелов, пауза, длина и ширина луча, урон по большим
export const LUC = { k: [0, .25, .5], pT: 9, fly: .34, N: [3, 4, 5], fan: 1.2, fr: 14, fk: .95, pr: .8, dz: [4, 5, 6], dT: 9, dC: .74, dL: 21, dW: 1.05, dD: 17, dF: 11 };
export const LU28 = {
  hotK(p) { return 1 + LUC.k[lv(p, 'lheat')]; },
  boil28(p, id) { if (!lv(p, 'x_lboil') || (p.bo28 = (p.bo28 || 0) + 1) % 4) return; const e = this.en.find(q => q.id === id); if (e) this.ignite(e, p, 2); },
  // ---------- призма ----------
  prism28(p, m) {
    const [x, z, l] = this.aimAt(p, +m.a || 0, cl(+m.d || 4, 1.4, 8)); this.pz28 = (this.pz28 || []).filter(q => { if (q.p !== p) return true; this.ev({ t: 'prx28', i: q.id }); return false; });
    const q = { id: this.id(), p, x, z, l, T: LUC.pT, w: LUC.fly }; this.pz28.push(q); this.ev({ t: 'prz28', n: p.n, i: q.id, x: r2(x), z: r2(z), y: l, T: LUC.pT });
  },
  // луч попал в призму: веер, каждый луч сам находит врага в своей доле
  fan28(p, a, id, dmg) {
    const q = (this.pz28 || []).find(q => q.id === id); if (!q || q.w > 0 || hyp(q.x - p.x, q.z - p.z) > 16 || !canHit(p.lv, q.l, true)) return; const d = hyp(q.x - p.x, q.z - p.z); if (d > 1.6 && Math.abs(S(angd(Math.atan2(q.z - p.z, q.x - p.x), a))) * d > 1.7) return;
    const N = LUC.N[lv(p, 'lprism')], used = new Set(), B = []; this.pk = .3; q.c = (q.c || 0) + 1;
    for (let i = 0; i < N; i++) { const b = a + (i - (N - 1) / 2) * LUC.fan / (N - 1), w = LUC.fan / (N - 1) * .55; let g = null, gd = 1e9; for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || used.has(e.id) || !canHit(q.l, e.lv, true)) continue; const X = ex(e, q.x), D = hyp(X - q.x, e.z - q.z); if (D > LUC.fr + e.r || D >= gd || Math.abs(angd(Math.atan2(e.z - q.z, X - q.x), b)) > w + e.r / Math.max(1, D) * .5 || !sees(q.x, q.z, q.l, { ...e, x: X }, e.r, this.train.cars, this.pn ||= this.train.pan.map(q => q.hp))) continue; g = e; gd = D; }
      if (g) { used.add(g.id); const X = ex(g, q.x), c = Math.atan2(g.z - q.z, X - q.x); B.push(r2(c), r1(gd)); this.hurt(g, dmg * LUC.fk, p, c, .3, 1); this.boil28(p, g.id); if (lv(p, 'x_pzap') && g.hp > 0 && (q.c + i) % 3 === 0) this.arc(g, p, 2, dmg * .7); } else B.push(r2(b), LUC.fr); }
    this.pk = undefined; this.pn = null; this.ev({ t: 'fan28', n: p.n, i: q.id, b: B });
  },
  // ---------- дезинтегратор ----------
  dezGo28(p) { p.dz = LUC.dz[lv(p, 'ldez')]; p.dzT = LUC.dT; p.dzC = .55; p.mg = null; if (p.hold) this.dropPart(p); },
  line28(p, x, z, l, a, L, w, seen, D) {
    const c = C(a), s = S(a), out = []; for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.pro || seen.has(e.id) || !canHit(l, e.lv, true)) continue; const X = ex(e, x), f = (X - x) * c + (e.z - z) * s; if (f < -.4 || f > L + e.r || Math.abs((e.z - z) * c - (X - x) * s) > w + e.r) continue; seen.add(e.id); out.push(e); }
    for (const e of out) { const b = big(e), X = e.x, Z = e.z, q = e.lv; this.hurt(e, b ? MINI.has(e.t) ? Math.min(D, e.mhp * .3) : D : Math.max(60, e.hp * 8), p, a, b ? .3 : 0, 28); if (!b && e.hp <= 0 && lv(p, 'x_ldust') && (p.dzB = (p.dzB || 0) + 1) < 7) this.later(.3, () => this.pop(X, Z, 1.7, 4 * K_(p), p, q > 2 ? 2 : q, 2)); } return out.length;
  },
  dez28(p, a) {
    if (p.dzC > 0 || !(p.dz > 0)) return; p.dz--; p.dzC = LUC.dC; p.dzB = 0; if (!p.dz) p.dzT = .5; const D = LUC.dD * K_(p), seen = new Set(), c = C(a), s = S(a); this.pk = .5; this.line28(p, p.x, p.z, p.lv, a, LUC.dL, LUC.dW, seen, D); let F;
    for (const q of this.pz28 || []) { if (q.w > 0 || q.p !== p || !canHit(p.lv, q.l, true)) continue; const f = (q.x - p.x) * c + (q.z - p.z) * s; if (f < 0 || f > LUC.dL || Math.abs((q.z - p.z) * c - (q.x - p.x) * s) > LUC.dW + .3) continue; F = [q.id]; for (const o of [-.75, -.38, .38, .75]) { F.push(r2(a + o)); this.line28(p, q.x, q.z, q.l, a + o, LUC.dF, .6, seen, D * .6); } break; }
    if (p.lv !== 1) for (let d = 2; d < LUC.dL; d += 3) this.hitObj(p.x + c * d, p.z + s * d, 1.1, 7 * K_(p)); this.pk = undefined; this.ev({ t: 'dez28', n: p.n, x: r2(p.x), z: r2(p.z), y: p.lv, a: r2(a), k: p.dz, f: F });
  },
  // ---------- каждый такт ----------
  luch28(p, dt) {
    if (p.hero !== 'luch') { if (p.dz || p.dzT) p.dz = p.dzT = 0; return; }
    if (p.dzT > 0) { p.dzT -= dt; p.dzC = Math.max(0, (p.dzC || 0) - dt); if (p.down || p.dead || p.dzT <= 0) { p.dz = p.dzT = 0; this.ev({ t: 'dzx28', n: p.n }); } }
  },
  pzT28(dt) { const L = this.pz28; if (!L?.length) return; this.pz28 = L.filter(q => { q.T -= dt; q.w = Math.max(0, q.w - dt); if (q.T > 0 && q.p.on && !q.p.dead && Math.abs(q.x - q.p.x) < 26) return true; this.ev({ t: 'prx28', i: q.id }); return false; }); },
};
