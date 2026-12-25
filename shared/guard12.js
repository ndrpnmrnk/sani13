// Стражи принца на коньках. Чётный страж: арбалет с сосульками, бьёт ближайших, в том числе летунов. Нечётный: ледяная секира, только наземные, зато по большому кругу.
// Оба катятся за прицелом. Прицел за бортом поезда: спрыгивают на снег, прицел вернулся: запрыгивают обратно. Подмешивается в Sim.
import { BOSS, MINI, FLY, lv } from './data.js'; import { W, rear, carAt } from './train.js'; import { bound } from './route.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, big = e => BOSS.has(e.t) || MINI.has(e.t), angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const GD = { hp: [3, 5], back: 50, r: 2.1, spin: 2.7, bow: 10.5, axe: 3.2, hop: .34, v: 8.2, vt: 9.5, cda: 1.2, cdb: 1.1 }, SK = { r: 3.4, spin: .62 }, TOP = { T: 2.6, back: 3.6, min: .35, r: 2.7, tick: .2 };
export const gdN = p => lv(p, 'y_court') ? 3 : 2, gdHp = (p, i = 0) => GD.hp[i % 2] + 2 * lv(p, 'grd'), air = e => FLY.has(e.t) || e.lv === 3;
// Движение одно на сервере и на экране хозяина, поэтому свои стражи едут за курсором сразу, без задержки сети.
// Место у курсора: [этаж, x, z]. Прицел за бортом поезда: на снегу, над поездом: на этаже принца
// Крыша есть только над закрытыми вагонами: над ёлкой и другими открытыми страж спускается на пол, дальше снова запрыгивает
export function spot12(p, aim, i, N, cars, g, top) {
  const n = cars.length;
  const D = cl(aim ?? 4, 1.2, 8), c = Math.cos(p.a), s = Math.sin(p.a), ax = p.x + c * D, az = p.z + s * D, o = top ? 0 : (i - (N - 1) / 2) * 1.6, l_ = p.lv && Math.abs(az) < W + (g.lv ? .75 : .15) ? p.lv : 0; let lv = l_, x = ax - s * o, z = az + c * o;
  if (lv) { x = cl(x, rear(n) + .5, lv === 1 ? 4.6 : 3); if (lv === 2 && cars[carAt(x, n)] === 'tree') lv = 1; z = cl(z, -1.7, 1.7); } else if (x > rear(n) - .6 && x < 6.8) { const q = Math.abs(az) > W ? Math.sign(az) : Math.sign(p.lv ? g.z : p.z) || 1; if (z * q < W + .65) z = q * (W + .65); } return [lv, x, z];
}
export function glide12(g, [lv, x, z], v, dt, n, zn) {
  const dx = x - g.x, dz = z - g.z, d = hyp(dx, dz) || 1e-6; if (d > 24) { g.x = x; g.z = z; g.lv = lv; g.vx = g.vz = g.jt = 0; return; } g.jt = Math.max(0, (g.jt || 0) - dt); if (lv !== g.lv && !g.jt) { g.lv = lv; g.jt = GD.hop; g.out = 1; }
  const V = Math.min(v, d * 4.2), k = 1 - Math.exp(-dt * 6.5);   // разгоняются и тормозят плавно, как на льду
  g.vx += (dx / d * V - g.vx) * k; g.vz += (dz / d * V - g.vz) * k; g.x += g.vx * dt; g.z += g.vz * dt; g.ov = 0;
  if (g.lv) { g.x = cl(g.x, rear(n) + .4, g.lv === 1 ? 4.7 : 3.1); if (Math.abs(g.z) > 1.95) g.jt = Math.max(g.jt, .04); return; }
  if (g.x > rear(n) - .4 && g.x < 6.6 && Math.abs(g.z) < W + .4) { if (g.z * z > 0 && Math.abs(g.z) > W * .55 && !g.jt && !g.out) g.z = Math.sign(g.z) * (W + .4); else { g.jt = Math.max(g.jt, .04); g.ov = g.out ? 0 : 1; } } else if (!g.jt) { g.out = 0; bound(zn, g); }   // курсор на другой стороне: перелетает состав дугой, не останавливаясь
}
export const G12 = {
  court(p, s, dt) {
    const L = p.gd ||= [], N = gdN(p), n = this.train.cars.length, act = (this.phase !== 'lobby' || p.ar) && this.phase !== 'station', fast = p.can > 0; if (p.tsT > 0 && (p.tsT -= dt) <= 0) p.tsT = 0; if (p.can > 0) this.cannon(p, s, dt);
    while (L.length < N) { const i = L.length; L.push({ x: p.x - 1, z: p.z + (i ? .8 : -.8), a: p.a, hp: gdHp(p, i), lv: p.lv, cd: i * .3, dt: 0, ok: 9, back: 0, vx: 0, vz: 0, jt: 0, k: 0 }); } L.length = N; if (!act) L.forEach((g, i) => { g.hp = gdHp(p, i); g.back = 0; });
    const c = Math.cos(p.a), sn = Math.sin(p.a); let axe = 0; const taken = new Set(), top = this.top12(p, s, dt, L, act);
    for (let i = 0; i < N; i++) {
      const g = L[i], bow = i % 2 === 0; if (g.hp <= 0) { if ((g.back -= dt) <= 0) { g.hp = gdHp(p, i); g.lv = p.lv; g.x = p.x - c; g.z = p.z - sn; g.vx = g.vz = 0; g.cd = .5; this.ev({ t: 'gback', n: p.n, i }); } continue; } if (!bow) axe++; g.cd -= dt; g.ok += dt;
      glide12(g, spot12(p, p.aimd, i, N, this.train.cars, g, top), top ? GD.vt : GD.v, dt, n, this.zn);
      // цель: ближайший, до кого достаёт. Рубака видит только наземных на своём этаже
      let t = null, bs = 1e9; if (act && !(top && !bow)) for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.wt || taken.has(e) && !big(e)) continue; if (bow ? !(e.lv === g.lv || g.lv === 2 && e.lv === 0 || g.lv !== 1 && e.lv === 3) : air(e) || e.lv !== g.lv) continue; const d = hyp(ex(e, g.x) - g.x, e.z - g.z); if (d > (bow ? GD.bow : GD.axe) + e.r) continue; const w = d - (e.id === g.t ? .8 : 0); if (w < bs) { bs = w; t = e; } } g.t = t?.id; if (t && !bow) taken.add(t);
      g.a += angd(t ? Math.atan2(t.z - g.z, ex(t, g.x) - g.x) : hyp(g.vx, g.vz) > 1.2 ? Math.atan2(g.vz, g.vx) : p.a, g.a) * Math.min(1, dt * 14); if (!act || g.jt > 0) continue;
      if (top) { if (bow && t && g.cd <= 0) { this.bow12(p, s, g, i, t, 1); g.cd = .28; } continue; }
      if (bow) { if (t && g.cd <= 0) this.bow12(p, s, g, i, t, fast); }
      else if (g.cd <= 0 && this.near12(g, GD.r).length) { g.cd = fast ? .55 : GD.cda; const m = g.k = (g.k + 1) % 3, r = m ? GD.r : GD.spin; this.ev({ t: 'gsw', n: p.n, i, m }); this.later(.15, () => { if (g.hp > 0) this.axe12(p, s, g, r, m ? 1.15 : 1.4); }); }
      // стражей бьют все, кто стоит вплотную
      let q = 0; for (const e of this.en) if (e.lv === g.lv && e.hp > 0 && !(e.frz > 0) && e.st !== 4 && e.st !== 5 && e.st !== 8 && hyp(ex(e, g.x) - g.x, e.z - g.z) < .95 + e.r) q += BOSS.has(e.t) ? 4 : MINI.has(e.t) ? 2.5 : 1; if (q) { g.ok = 0; if ((g.dt += Math.min(5, q) * dt) > 1.5) { g.dt = 0; g.hp -= .25; this.ev({ t: 'ghit', n: p.n, i }); if (g.hp <= 0) this.gfall(p, s, g, i); } } else if (g.ok > 5 && g.hp < gdHp(p, i)) g.hp = Math.min(gdHp(p, i), g.hp + dt * .16);
    }
    // рубаки нет рядом: принц сам крутится на троне и бьёт скипетром всех вокруг
    if (!axe && act && !(p.tsT > 0) && !(p.can > 0) && !p.mg && !p.down) { p.skC = (p.skC || 0) - dt; if (p.skC <= 0 && (p.fas || this.en.some(e => e.hp > 0 && e.st !== 8 && !e.wt && (e.lv === p.lv || e.lv === 3) && hyp(ex(e, p.x) - p.x, e.z - p.z) < SK.r + e.r))) { p.skC = p.fas ? .8 : .95; this.ev({ t: 'skip', n: p.n }); this.later(.2, () => { if (p.down || p.dead) return; this.pn = null; this.pk = 1; this.area(p.x, p.z, SK.r, s.dmg * 1.9, p, 1.8, 0, p.lv); this.pk = undefined; }); } }
  },
  // ---------- ЛКМ: ледяной волчок. Стражи крутятся парой у прицела, пока хватает разгона; отпустил кнопку: лёд взрывается, чем дольше крутились, тем сильнее ----------
  top12(p, s, dt, L, act) {
    p.te ??= 1; const axe = L.find((g, i) => i % 2 && g.hp > 0), can = act && axe && !(p.can > 0) && !(p.tsT > 0) && !p.down && !p.dead && !p.mg; if (!p.fas) p.teL = 0;
    if (!p.top) { p.te = Math.min(1, p.te + dt / TOP.back); if (p.fas && can && p.te >= (p.teL ? 1 : TOP.min)) { p.top = .001; p.tt = 0; p.teL = 1; this.ev({ t: 'topa', n: p.n }); } else return 0; }
    p.top += dt; p.te -= dt / TOP.T; const g = axe || L[0];
    if (!p.fas && p.top > .3 || p.te <= 0 || !can) { const k = Math.min(1, p.top / TOP.T), q = p.top; p.top = 0; p.te = Math.max(0, p.te); if (axe && act && q > .25) { const r = 2.7 + 1.7 * k; this.ev({ t: 'topb', n: p.n, x: r1(g.x), z: r1(g.z), y: g.lv, r: r1(r) }); this.pk = .6; for (const e of this.near12(g, r, 1)) { this.hurt(e, s.dmg * (1.4 + 3 * k), p, Math.atan2(e.z - g.z, ex(e, g.x) - g.x), 1.6, 1); if (e.hp > 0 && !big(e)) e.frz = Math.max(e.frz || 0, .5 + 1.1 * k); } this.pk = undefined; if (!g.lv) this.hitObj(g.x, g.z, r, s.dmg * 2); } return 0; }
    if ((p.tt -= dt) <= 0 && !(g.jt > 0)) { p.tt = TOP.tick; this.pk = .25; for (const e of this.near12(g, TOP.r)) { const a = Math.atan2(e.z - g.z, ex(e, g.x) - g.x); this.hurt(e, s.dmg * .62, p, a + Math.PI * .72, .34, 0); } this.pk = undefined; if (!g.lv) this.hitObj(g.x, g.z, TOP.r, s.dmg * .4); if (!this.topQ || this.time > this.topQ) { this.topQ = this.time + .8; this.zap12(p, s, g); } } return 1;
  },
  // наземные враги вокруг стража на его этаже
  near12(g, r, fly) { return this.en.filter(e => e.hp > 0 && e.st !== 8 && !e.wt && (!air(e) && e.lv === g.lv || fly && g.lv !== 1 && e.lv === 3) && hyp(ex(e, g.x) - g.x, e.z - g.z) < r + e.r); },
  axe12(p, s, g, r, m) { this.pk = .5; for (const e of this.near12(g, r)) this.hurt(e, s.dmg * m, p, Math.atan2(e.z - g.z, ex(e, g.x) - g.x), .6, 0); this.pk = undefined; if (!g.lv) this.hitObj(g.x, g.z, r, s.dmg); this.zap12(p, s, g); },
  bow12(p, s, g, i, b, fast) { const X = ex(b, g.x), d = hyp(X - g.x, b.z - g.z), T = r2(.1 + d * .02); g.cd = fast ? .5 : GD.cdb; this.ev({ t: 'gsh', n: p.n, i, e: b.id, x: r1(X), z: r1(b.z), l: b.lv, d: T }); this.later(T + .08, () => { if (b.hp <= 0) return; this.pk = .7; this.hurt(b, s.dmg * 1.45, p, Math.atan2(b.z - g.z, ex(b, g.x) - g.x), .5, 1); this.pk = undefined; if (b.hp > 0 && !big(b) && R() < .15) b.frz = Math.max(b.frz || 0, .7); this.zap12(p, s, { x: ex(b, g.x), z: b.z }); }); },
  zap12(p, s, g) { if (!lv(p, 'x_spear') || (p.spC = (p.spC || 0) + 1) % 4) return; const e = this.en.find(e => e.hp > 0 && hyp(ex(e, g.x) - g.x, e.z - g.z) < 2.8); if (e) this.arc(e, p, 3, s.dmg * .9); },
};
