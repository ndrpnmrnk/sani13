// 9.11: «Неваляшка» Матрёшки. Закрылась и катается по инерции: удары не ранят, а раскачивают и копятся, при хлопке всё возвращается. Подмешивается в Sim.
import { T, lv } from './data.js'; import { ex } from './use.js';
const hyp = Math.hypot, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg');
// сколько длится, как часто засчитывает удар, сколько копит, с какой скорости сбивает врагов, прибавка урона и радиуса за удар
export const NV = { d: 2.8, gap: .22, cap: 6, v: 4.4, k: .3, r: .2, min: .3 };
export const N23 = {
  roly23(p) { p.hid = NV.d; p.hidBy = 0; p.nv = 0; p.nvT = 0; p.nvH = new Map(); p.mg = null; },
  // повторное нажатие: хлопнуть раньше
  nvPop23(p) { if (p.hidBy || p.hid > NV.d - NV.min) return; p.hid = 1e-6; },
  // удар по закрытой: не ранит, качает, стоящему рядом прилетает сдачи
  nvHit23(p, a) { p = p.hidBy || p; if (!(p.hid > 0)) return; if (p.nvT > this.time) return; p.nvT = this.time + NV.gap; p.nv = Math.min(NV.cap, (p.nv || 0) + 1); this.ev({ t: 'nv23', n: p.n, a: r2(a || 0), k: p.nv }); this.pn = null; this.area(p.x, p.z, 1.7, this.ST(p).dmg * .5, p, 2, 2, p.lv); },
  // катится: сбивает тех, в кого врезалась
  nvRoll23(p) {
    const v = hyp(p.vx || 0, p.vz || 0); if (p.hidBy || !p.mv || v < NV.v) return; for (const e of this.en.slice()) { if (e.lv !== p.lv || e.st === 8 || e.hp <= 0 || (p.nvH.get(e.id) || 0) > this.time) continue; const X = ex(e, p.x), dx = X - p.x, dz = e.z - p.z; if (hyp(dx, dz) > .95 + e.r || dx * p.vx + dz * p.vz < 0) continue; p.nvH.set(e.id, this.time + .6); this.hurt(e, this.ST(p).dmg * .8, p, Math.atan2(dz, dx), 2.6, 2); this.ev({ t: 'nvb23', n: p.n, x: r1((X + p.x) / 2), z: r1((e.z + p.z) / 2), y: p.lv }); } },
  nvK23: p => 1 + NV.k * (p.nv || 0),
};
