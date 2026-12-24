// 9.12: «Неваляшка» Матрёшки: тяжёлая кукла прилетает к прицелу, качается и шесть раз бьёт врагов рядом, каждый раз в сторону ближайшего. Подмешивается в Sim.
import { lv } from './data.js'; import { ex } from './use.js'; import { lvR } from './train.js';
const hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), K_ = p => 1 + .2 * lv(p, 'dmg');
// полёт, сколько раз качнётся, пауза между ударами, миг от наклона до удара, радиус, половина сектора, урон по уровню карты
export const NV = { fly: .4, n: 6, gap: .78, hit: .17, r: 3.4, w: 1.05, dmg: [4.5, 6, 8], land: 2.5, far: 9 };
export const N23 = {
  roly23(p, a, d) { const [x, z, l] = this.aimAt(p, a, cl(d, 1.8, NV.far)); this.ev({ t: 'nvt23', n: p.n, x0: r1(p.x), z0: r1(p.z), l0: p.lv, x: r1(x), z: r1(z), l, d: NV.fly }); this.later(NV.fly, () => { this.pr.push({ id: this.id(), k: 41, x, z, a, v: 0, T: 99, lv: l, p, c: 0, nx: .3 }); this.pn = null; this.pk = .5; this.area(x, z, 1.9, NV.land * K_(p), p, 2, 2, l); this.pk = undefined; }); },
  rolyT23(q, dt) {
    if ((q.nx -= dt) > 0 && q.x > -70) return; const p = q.p; if (q.c >= NV.n || q.x <= -70 || !p.on) { this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'nve23', i: q.id, x: r1(q.x), z: r1(q.z), y: q.lv }); return; }
    let b = null, bd = NV.r + .5; for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.wt || !lvR(q.lv, e) && e.lv !== q.lv) continue; const d = hyp(ex(e, q.x) - q.x, e.z - q.z) - e.r; if (d < bd) { bd = d; b = e; } }
    const a = q.a = b ? Math.atan2(b.z - q.z, ex(b, q.x) - q.x) : q.a + Math.PI, l = q.lv, k = lv(p, 'popb'), first = !q.c++; q.nx = NV.gap; this.ev({ t: 'nvs23', i: q.id, a: r2(a), c: q.c, x: r1(q.x), z: r1(q.z), y: l, h: b ? 1 : undefined });
    this.later(NV.hit, () => {
      this.pn = null; this.pk = .5; for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.wt || !lvR(l, e) && e.lv !== l) continue; const X = ex(e, q.x), d = hyp(X - q.x, e.z - q.z), o = Math.atan2(e.z - q.z, X - q.x); if (d < NV.r + .35 * k + e.r && (d < 1 + e.r || Math.abs(angd(o, a)) < NV.w + .12 * k)) this.hurt(e, NV.dmg[k] * K_(p), p, o, 2.6, 2); } this.pk = undefined; if (!l) this.hitObj(q.x + Math.cos(a) * 1.4, q.z + Math.sin(a) * 1.4, 1.9, NV.dmg[k]);
      if (first && b && lv(p, 'x_jack')) this.arc(b, p, 5, 3 * K_(p));
    });
  },
};
