// Оловянный солдатик: шагает за игроком, стреляет по врагам и время от времени переходит к другому. Подмешивается в Sim.
import { T } from './data.js'; import { moveIn, moveRoof, pushOut, canHit, sees } from './train.js'; import { HALF, bound, pushSite, collide } from './route.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), angd = (a, b) => { let d = (a - b) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; }, r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0];
export const PT12 = {
  sldStep(q, x, z) {
    const c = this.train.cars; if (q.lv === 1) { moveIn(q, x, z, c, true, 1); return; } if (q.lv === 2) { moveRoof(q, x, cl(z, -1.9, 1.9), c, true); return; }
    q.x = x; q.z = cl(z, this.zn ? -30 : -HALF, HALF); pushOut(q, .3, c.length); collide(this.seed, this.train.S, q, .3); pushSite(this.zn, q, .3); bound(this.zn, q, .3);
  },
  sld12(dt) {
    const t = this.train; if (!t.cars.fu.some(f => f.k === 'sold')) { this.sld = null; return; } const L = this.up(); let s = this.sld;
    if (!s) { const p = pick(L); if (!p) return; s = this.sld = { n: p.n, T: 14 + R() * 12, x: p.x, z: p.z, lv: p.lv, a: p.a || 0, hop: 0, aw: 0, mv: 0, fT: 0 }; }
    let o = L.find(p => p.n === s.n); s.T -= dt; if (!o || L.length > 1 && s.T <= 0) { const K = L.filter(p => p !== o); if (K.length) { o = pick(K); s.n = o.n; s.T = 14 + R() * 12; this.ev({ t: 'sld12', n: o.n }); } }
    if (s.hop > 0) { s.hop -= dt; return; } s.mv = 0;
    if (o) {
      const dx = o.x - s.x, dz = o.z - s.z, d = hyp(dx, dz); s.aw = o.lv !== s.lv || d > 7 ? s.aw + dt : 0;
      if (s.aw > .4 && !(o.drT > 0)) { const q = { x: o.x, z: o.z, lv: o.lv }; this.sldStep(q, o.x - Math.cos(o.a || 0) * .95, o.z - Math.sin(o.a || 0) * .95); Object.assign(s, { x: q.x, z: q.z, lv: o.lv, hop: .5, aw: 0 }); return; }   // лестница или далеко: догоняет прыжком
      if (o.lv === s.lv && d > (s.go ? 1.15 : 1.6)) { s.go = 1; const v = Math.min(7, 2.2 + (d - 1) * 2.6) * dt, x0 = s.x, z0 = s.z; this.sldStep(s, s.x + dx / d * v, s.z + dz / d * v); if (hyp(s.x - x0, s.z - z0) > v * .15) s.mv = 1; if (s.fT <= 0) s.a += angd(Math.atan2(dz, dx), s.a) * Math.min(1, dt * 10); } else s.go = 0;
    }
    s.fT = Math.max(0, s.fT - dt); if ((this.sldT -= dt) > 0 || this.phase === 'station' || this.cut > 0) return;
    let b = null, bd = 9; const pan = this.pn ||= t.pan.map(q => q.hp); for (const e of this.en) { const d = hyp(ex(e, s.x) - s.x, e.z - s.z); if (d < bd && e.hp > 0 && e.st !== 5 && e.st !== 8 && canHit(s.lv, e.lv, true) && sees(s.x, s.z, s.lv, e.t === T.rival ? { ...e, x: ex(e, s.x) } : e, e.r, t.cars, pan)) { bd = d; b = e; } }
    if (!b) { this.sldT = .12; return; } this.sldT = .6; s.fT = .9; s.a = Math.atan2(b.z - s.z, ex(b, s.x) - s.x); this.ev({ t: 'tshot', x: r1(s.x), z: r1(s.z), a: r2(s.a), l: r1(bd), y: s.lv, s: 1 }); this.hurt(b, this.fv('sold'), null, s.a, .4, 1);
  },
};
