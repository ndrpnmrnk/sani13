// Метки-прицелы на земле в стиле героя: куда едет стража Принца и куда плюёт мешок Крампуса. Кольцо крутится, пока едут, и сжимается, когда встали
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { spot12 } from '../shared/guard12.js'; import { mouth22 } from '../shared/skills22.js';
const M = new Matrix4(), S = Math.sin, C = Math.cos, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), back = x => { x = cl(x, 0, 1) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; };
export const ZN23 = {
  // n — pr или kr; on — показывать, go — ещё едут
  mark23(n, x, z, lv, on, go, dt, col) {
    const q = (this.zn23 ||= {})[n] ||= { k: 0, r: 0, g: 0, p: 0, w: 0 }, B = this.g.B.znak23; q.w = on ? .55 : Math.max(0, q.w - dt); q.k = cl(q.k + (q.w > 0 ? dt / .16 : -dt / .2), 0, 1); q.p = Math.max(0, q.p - dt * 5); if (on) { q.x = x; q.z = z; q.l = lv; } if (q.k <= 0 || q.x === undefined || !B?.p?.[n + '_c']) return;
    q.g += ((go ? 1 : 0) - q.g) * Math.min(1, dt * 9); q.r += dt * (.5 + 2.6 * q.g); const y = this.Y(q.l), t = U.uTime.value, e = back(q.k), s = e * (1.02 + .16 * q.g + .22 * q.p), f = .14 * q.p; this.blob(q.x, y + .02, q.z, 2.5 * e); this.blob(q.x, y + .03, q.z, 1.6 * e); mk(M, q.x, y + .1, q.z, 0, -q.r, 0, s); B.add(n + '_r', M, f, 0, q.l); mk(M, q.x, y + .16 + .05 * S(t * 4), q.z, 0, 0, 0, e * (1.2 + .25 * q.p)); B.add(n + '_c', M, f, 0, q.l); this.g.light(q.x, y + 1, q.z, 2.6, col.map(v => v * e * .45));
  },
  // стража: метка там, куда едет середина строя, и пунктир от каждого стража
  znPr23(p, v, dt) {
    const L = v.g9 || [], G = (p.gd || []).map((e, i) => e.hp > 0 && L[i]).filter(Boolean), ok = G.length && this.fight && !p.down && !(p.can > 0) && !(v.tk > .02) && !v.ts9; if (!ok) return this.mark23('pr', 0, 0, 0, 0, 0, dt, [1.2, .8, .3]);
    const N = p.gd.length, cars = this.last?.cars || ['loco'], P = { x: p.x, z: p.z, lv: p.lv || 0, a: this.L.a }, D = cl(this.aimD ?? 4, .5, 14), [l, x, z] = spot12(P, D, 0, 1, cars, G[0], 0); let far = 0; G.forEach(g => { const i = L.indexOf(g), [, X, Z] = spot12(P, D, i, N, cars, g, 0), d = hyp(X - g.x, Z - g.z); far = Math.max(far, d); if (d > 1.6) { const y = this.Y(g.lv) + .09, n = Math.min(7, d / .75 | 0), o = U.uTime.value * 2.2 % 1; for (let j = 0; j < n; j++) { const u = (j + o) / n; this.g.parts.now({ x: g.x + (X - g.x) * u, y, z: g.z + (Z - g.z) * u, s: .1, cell: 10, col: [2.4, 1.7, .6], a: .75 * S(u * 3.1416), add: 1, flat: 1, tr: 1 }); } } });
    const q = this.zn23?.pr, go = far > (q?.w > .5 ? .7 : 1.3); this.mark23('pr', x, z, l, go, go, dt, [1.2, .8, .3]);
  },
  znKr23(me, dt) { const L = this.L, on = me.hero === 'kramp' && me.mk > 0 && this.alive(); if (!on && !(this.zn23?.kr?.k > 0)) return; const [mx, mz] = mouth22({ x: L.x, z: L.z, a: L.a, lv: L.lv }), D = cl((this.aimD ?? 7) - 1, 2.5, 13), x = mx + C(L.a) * D; let z = mz + S(L.a) * D, l = L.lv; if (l && Math.abs(z) < 2.6) z = cl(z, -1.7, 1.7); else l = 0; this.mark23('kr', x, z, l, on, !me.mkP, dt, [.8, .3, 1.4]); },
};
