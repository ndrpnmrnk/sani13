// Стражи принца на коньках. Чётный страж: арбалет с сосульками, бьёт ближайших, в том числе летунов. Нечётный: ледяная секира, только наземные, зато по большому кругу.
// Каждый стоит на своём этаже: пока принц в поезде или на крыше, стражи могут спрыгнуть и драться на снегу рядом. Подмешивается в Sim.
import { BOSS, MINI, FLY, lv } from './data.js'; import { W, rear, pushOut } from './train.js'; import { bound } from './route.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, big = e => BOSS.has(e.t) || MINI.has(e.t), angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const GD = { hp: [3, 5], back: 50, r: 2.1, spin: 2.7, bow: 10.5, axe: 8.5, hop: .5 }, SK = { r: 3.4, spin: .62 };
export const gdN = p => lv(p, 'y_court') ? 3 : 2, gdHp = (p, i = 0) => GD.hp[i % 2] + (lv(p, 'grd') ? 2 : 0), air = e => FLY.has(e.t) || e.lv === 3;
export const G12 = {
  court(p, s, dt) {
    const L = p.gd ||= [], N = gdN(p), n = this.train.cars.length, act = this.phase !== 'lobby' && this.phase !== 'station', fast = p.fas || p.can > 0; if (p.tsT > 0 && (p.tsT -= dt) <= 0) p.tsT = 0; if (p.can > 0) this.cannon(p, s, dt);
    while (L.length < N) { const i = L.length; L.push({ x: p.x - 1, z: p.z + (i ? .8 : -.8), a: p.a, hp: gdHp(p, i), lv: p.lv, cd: i * .3, dt: 0, ok: 9, back: 0, vx: 0, vz: 0, o: i * 3.14, dir: i % 2 ? 1 : -1, jt: 0, hold: 0, k: 0 }); } L.length = N; if (!act) L.forEach((g, i) => { g.hp = gdHp(p, i); g.back = 0; });
    const c = Math.cos(p.a), sn = Math.sin(p.a), D = cl(p.aimd ?? 4, 1.2, 8), ax = p.x + c * D, az = p.z + sn * D, still = hyp(p.x - (p.gx ?? p.x), p.z - (p.gz ?? p.z)) < dt * .6; p.gx = p.x; p.gz = p.z; let axe = 0; const taken = new Set();
    for (let i = 0; i < N; i++) {
      const g = L[i], bow = i % 2 === 0; if (g.hp <= 0) { if ((g.back -= dt) <= 0) { g.hp = gdHp(p, i); g.lv = p.lv; g.x = p.x - c; g.z = p.z - sn; g.vx = g.vz = 0; g.cd = .5; this.ev({ t: 'gback', n: p.n, i }); } continue; } if (!bow) axe++; g.cd -= dt; g.ok += dt; g.hold -= dt; g.jt = Math.max(0, g.jt - dt);
      // цель: ближайшая в радиусе принца; с зажатой ЛКМ ближайшая к прицелу
      let t = null, bs = 1e9; if (act) for (const e of this.en) { if (e.hp <= 0 || e.st === 8 || e.wt || taken.has(e) && !big(e)) continue; const el = e.lv === 3 ? p.lv === 1 ? 9 : p.lv : e.lv; if (bow ? !(el === p.lv || el === 0) : air(e) || !(el === p.lv || el === 0)) continue; const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z); if (d > (bow ? GD.bow : GD.axe) + e.r) continue; const w = (p.fas ? hyp(X - ax, e.z - az) * 1.4 : bow ? d : hyp(X - g.x, e.z - g.z)) + (el === p.lv ? 0 : 3) + (el === g.lv || e.lv === 3 ? 0 : 1) - (e.id === g.t ? 1.5 : 0); if (w < bs) { bs = w; t = e; } } g.t = t?.id; if (t && !bow) taken.add(t);
      const tl = t ? t.lv === 3 ? g.lv : t.lv : p.lv, want = t && bow && p.lv === 2 && g.lv === 2 ? 2 : tl, far = hyp(g.x - p.x, g.z - p.z);
      // прыжок на другой этаж или через состав
      const hop = (l, x, z) => { g.lv = l; g.x = x; g.z = z; g.vx = g.vz = 0; g.jt = GD.hop; g.hold = .9; }, beside = q => (q < 0 ? -1 : 1) * (W + .95), inTr = x => x > rear(n) - .4 && x < 6.6;
      if (far > 14) hop(p.lv, p.x - c * .9, p.z - sn * .9); else if (want !== g.lv && g.hold <= 0) { if (want === 0 && p.lv) hop(0, cl(g.x, p.x - 5, p.x + 5), beside(t ? t.z : g.z)); else hop(want, Math.abs(g.x - p.x) > 5 ? p.x - c * .9 : g.x, want ? cl(p.z + (g.z < p.z ? -.9 : .9), -1.7, 1.7) : p.z + (bow ? -1 : 1)); }
      // куда катиться: рубака нарезает круги вокруг цели, стрелок кружит возле принца
      let tx, tz, v = 9.5; const io = g.lv === 0 && p.lv > 0;
      if (t && !bow) { const X = ex(t, g.x), b = Math.atan2(g.z - t.z, g.x - X) + g.dir * .75, r = t.r + 1.05; tx = X + Math.cos(b) * r; tz = t.z + Math.sin(b) * r; if (hyp(X - g.x, t.z - g.z) < t.r + 1.7) v = 5.2; }
      else if (!t && !bow && p.fas && act) { tx = ax - c; tz = az - sn; }
      else if (t) { g.o += dt * g.dir * 1.25; tx = p.x + Math.cos(g.o) * (io ? 3 : g.lv === 1 ? 1.5 : 2.4); tz = io ? beside(t.z) + (t.z < 0 ? -1 : 1) * (.8 + .7 * Math.sin(g.o)) : p.z + Math.sin(g.o) * (g.lv ? 1.2 : 2.4); v = 6.5; }
      else if (still && !p.lv) { g.o += dt * .85; const b = g.o + 0; tx = p.x + Math.cos(b) * 2.25; tz = p.z + Math.sin(b) * 2.25; v = 6; g.o = i ? L[0].o + i * 6.283 / N : g.o; }
      else { const b = p.a + (i === 2 ? 3.14 : (i ? 1 : -1) * 1.25); tx = p.x + Math.cos(b) * 1.95; tz = p.z + Math.sin(b) * 1.95; g.o = b; }
      if (g.lv === 0 && inTr(g.x) && Math.abs(g.z) > W && Math.abs(tz) > W * .6 && tz * g.z < 0 && inTr(tx) && g.hold <= 0) hop(0, g.x, beside(tz));
      const dx = tx - g.x, dz = tz - g.z, d = hyp(dx, dz) || 1, V = Math.min(v * (d > 5 ? 1.5 : 1), d * 6), k = Math.min(1, dt * 7); g.vx += (dx / d * V - g.vx) * k; g.vz += (dz / d * V - g.vz) * k; if (!(g.jt > 0)) { g.x += g.vx * dt; g.z += g.vz * dt; }
      const px = g.x, pz = g.z; if (g.lv === 1) { g.z = cl(g.z, -1.7, 1.7); g.x = cl(g.x, rear(n) + .5, 4.6); } else if (g.lv === 2) { g.z = cl(g.z, -2, 2); g.x = cl(g.x, rear(n) + .5, 3); } else { bound(this.zn, g); pushOut(g, .35, n); if (Math.abs(g.z) < W + .4 && inTr(g.x)) g.z = (g.z < 0 ? -1 : 1) * (W + .45); } if (hyp(g.x - px, g.z - pz) > .02 && (g.st = (g.st || 0) + dt) > .35) { g.st = 0; g.dir = -g.dir; }
      g.a += angd(t ? Math.atan2(t.z - g.z, ex(t, g.x) - g.x) : V > 1.2 ? Math.atan2(g.vz, g.vx) : p.a, g.a) * Math.min(1, dt * 14); if (!act || g.jt > 0) continue;
      if (bow) { if (t && g.cd <= 0) this.bow12(p, s, g, i, t, fast); }
      else if (g.cd <= 0 && (this.near12(g, GD.r).length || !t && p.fas && hyp(tx - g.x, tz - g.z) < 1.2)) { g.cd = fast ? .6 : .92; const m = g.k = (g.k + 1) % 3, r = m ? GD.r : GD.spin; this.ev({ t: 'gsw', n: p.n, i, m }); this.later(.15, () => { if (g.hp > 0) this.axe12(p, s, g, r, m ? 1.15 : 1.4); }); }
      // стражей бьют все, кто стоит вплотную
      let q = 0; for (const e of this.en) if (e.lv === g.lv && e.hp > 0 && !(e.frz > 0) && e.st !== 4 && e.st !== 5 && e.st !== 8 && hyp(ex(e, g.x) - g.x, e.z - g.z) < .95 + e.r) q += BOSS.has(e.t) ? 4 : MINI.has(e.t) ? 2.5 : 1; if (q) { g.ok = 0; if ((g.dt += Math.min(5, q) * dt) > 1.5) { g.dt = 0; g.hp -= .25; this.ev({ t: 'ghit', n: p.n, i }); if (g.hp <= 0) this.gfall(p, s, g, i); } } else if (g.ok > 5 && g.hp < gdHp(p, i)) g.hp = Math.min(gdHp(p, i), g.hp + dt * .16);
    }
    // рубаки нет рядом: принц сам крутится на троне и бьёт скипетром всех вокруг
    if (!axe && act && !(p.tsT > 0) && !(p.can > 0) && !p.mg && !p.down) { p.skC = (p.skC || 0) - dt; if (p.skC <= 0 && (p.fas || this.en.some(e => e.hp > 0 && e.st !== 8 && !e.wt && (e.lv === p.lv || e.lv === 3) && hyp(ex(e, p.x) - p.x, e.z - p.z) < SK.r + e.r))) { p.skC = p.fas ? .8 : .95; this.ev({ t: 'skip', n: p.n }); this.later(.2, () => { if (p.down || p.dead) return; this.pn = null; this.pk = 1; this.area(p.x, p.z, SK.r, s.dmg * 1.9, p, 1.8, 0, p.lv); this.pk = undefined; }); } }
  },
  // наземные враги вокруг стража на его этаже
  near12(g, r) { return this.en.filter(e => e.hp > 0 && e.st !== 8 && !e.wt && !air(e) && e.lv === g.lv && hyp(ex(e, g.x) - g.x, e.z - g.z) < r + e.r); },
  axe12(p, s, g, r, m) { this.pk = .5; for (const e of this.near12(g, r)) this.hurt(e, s.dmg * m, p, Math.atan2(e.z - g.z, ex(e, g.x) - g.x), .6, 0); this.pk = undefined; if (!g.lv) this.hitObj(g.x, g.z, r, s.dmg); this.zap12(p, s, g); },
  bow12(p, s, g, i, b, fast) { const X = ex(b, g.x), d = hyp(X - g.x, b.z - g.z), T = r2(.1 + d * .02); g.cd = fast ? .55 : .85; this.ev({ t: 'gsh', n: p.n, i, e: b.id, x: r1(X), z: r1(b.z), l: b.lv, d: T }); this.later(T + .08, () => { if (b.hp <= 0) return; this.pk = .7; this.hurt(b, s.dmg * 1.45, p, Math.atan2(b.z - g.z, ex(b, g.x) - g.x), .5, 1); this.pk = undefined; if (b.hp > 0 && !big(b) && R() < .15) b.frz = Math.max(b.frz || 0, .7); this.zap12(p, s, { x: ex(b, g.x), z: b.z }); }); },
  zap12(p, s, g) { if (!lv(p, 'x_spear') || (p.spC = (p.spC || 0) + 1) % 4) return; const e = this.en.find(e => e.hp > 0 && hyp(ex(e, g.x) - g.x, e.z - g.z) < 2.8); if (e) this.arc(e, p, 3, s.dmg * .9); },
};
