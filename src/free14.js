// Герой не застревает: если вокруг нет выхода, возвращаем его туда, где он недавно ходил свободно, или на ближайшее чистое место
import { roofFrom } from '../shared/train.js';
const hyp = Math.hypot, Q = .45, DIR = Array.from({ length: 8 }, (_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
export const FREE = {
  // хватает ли места вокруг: расходимся шагами героя по клеткам, пока не наберём cap. Тесный карман или стена со всех сторон — false
  room14(o, cars, mv, s0, cap = 40) {
    const key = q => Math.round(q.x / Q) + ',' + Math.round(q.z / Q) + ',' + q.lv, L = [{ x: o.x, z: o.z, lv: o.lv }], seen = new Set([key(L[0])]);
    for (let i = 0; i < L.length && L.length < cap; i++) for (const [c, s] of DIR) { const q = { ...L[i] }; for (let k = 0; k < 2; k++) this.go14(q, q.x + c * Q * .55, q.z + s * Q * .55, cars, mv, s0); if (hyp(q.x - L[i].x, q.z - L[i].z) > 3) continue; const h = key(q); if (!seen.has(h)) { seen.add(h); L.push(q); } }
    return L.length >= cap;
  },
  // годится ли место: стоя на нём, герой никуда не съезжает, и оттуда есть выход
  spot14(x, z, lv, cars, mv, s0) { const q = { x, z, lv }; for (let k = 0; k < 3; k++) this.go14(q, q.x, q.z, cars, mv, s0); return hyp(q.x - x, q.z - z) < .7 && (!mv || q.lv) && this.room14(q, cars, mv, s0) ? q : null; },
  out14(L, cars, mv, s0) {
    for (const t of (L.tr14 || []).slice().reverse()) if (hyp(t.x - L.x, t.z - L.z) < 7) { const q = this.spot14(t.x, t.z, t.lv, cars, mv, s0); if (q) return q; }
    const lvs = mv ? [L.lv || 1, 1] : [L.lv, 0, 1]; if (L.lv === 2 && roofFrom(cars) < 0) lvs.shift(); for (let r = .4; r < 9; r += .5) for (let i = 0; i < 12; i++) for (const lv of new Set(lvs)) { const q = this.spot14(L.x + Math.cos(i * .5236) * r, L.z + Math.sin(i * .5236) * r, lv, cars, mv, s0); if (q) return q; }
    return this.spot14(-3.1, 0, 1, cars, mv, s0);
  },
  // раз в кадр после шага. Проверяем сразу после рывка, когда герой упёрся, и изредка просто так
  stuck14(dt, on, me, s0, sp, want, cars, mv) {
    const L = this.L, px = L.sx14 ?? L.x, pz = L.sz14 ?? L.z, d = hyp(L.x - px, L.z - pz); L.sx14 = L.x; L.sz14 = L.z; if (!on || me.mg || me.hid || me.cn || me.rid !== undefined || me.jk || me.can > 0 || L.rmT > 0 || L.yk || L.web > 0 || sp <= 0 || this.pv[this.mn]?.ts9) { L.st14 = 0; L.ck14 = .3; return; }
    if (L.dash > 0) { L.ck14 = 0; return; } L.st14 = want && d < sp * dt * .15 ? (L.st14 || 0) + dt : 0; L.ck14 = (L.ck14 ?? 1) - dt * (L.st14 > .25 ? 5 : 1); if (L.ck14 > 0) return; L.ck14 = 2;
    if (this.room14(L, cars, mv, s0)) { const T = L.tr14 ||= [], t = T.at(-1); if (!t || hyp(t.x - L.x, t.z - L.z) > 1) { T.push({ x: L.x, z: L.z, lv: L.lv }); if (T.length > 8) T.shift(); } return; }
    const q = this.out14(L, cars, mv, s0); if (!q) return; this.puff(L.x, L.z, 6, undefined, L.lv); L.x = L.sx14 = q.x; L.z = L.sz14 = q.z; L.lv = q.lv; L.vx = L.vz = L.dash = 0; this.puff(L.x, L.z, 8, undefined, L.lv); this.au.play('dash', .5); this.un14 = (this.un14 || 0) + 1;
  },
};
