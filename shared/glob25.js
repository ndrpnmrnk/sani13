// 9.16: Господин Шар. Снегопад над прицелом, малый шар, который надо трясти, и большой купол: под ним всё враг падает вверх. Подмешивается в Sim.
import { BOSS, MINI, FLY, T, lv } from './data.js'; import { W, IN, rear, moveIn, pushOut, lvR } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg'), big = e => BOSS.has(e.t) || MINI.has(e.t);
// снегопад: радиус, дальше какого скачка прицела туча начинается заново, скорость тучи, когда град и сосульки (секунды), доля урона
// малый шар: радиус, сколько стоит, сколько врагов, предел урона одному; купол: радиус, высота, рост, сколько держит, падение, урон
export const GLB = { r: 1.75, fw: 9, v: 9.5, h: [.9, 2.3], k: [.7, 1.02, 1.4], gr: 2.35, gT: [3, 3.5, 4], gN: [5, 7, 9], gd: [10, 13, 16], sh: 1.1, R: 7, H: 6.6, up: .55, hang: [2.5, 3.3, 4.1], dn: .42, hit: 12, miss: .33 };
// туча плавно летит за прицелом и на лету немного слабеет. Отпустили кнопку или ушли на другой этаж — снег начинается сначала. Один и тот же счёт на сервере и на экране
export function cloud25(g, x, z, l, now) { if (!g || now - g.t > .8 || g.l !== l || hyp(x - g.x, z - g.z) > GLB.fw) return { x, z, l, k: 0, t: now }; const dt = Math.min(.45, now - g.t), d = hyp(x - g.x, z - g.z), s = d > .001 ? Math.min(1, GLB.v * dt / d) : 0; g.x += (x - g.x) * s; g.z += (z - g.z) * s; g.k = Math.max(0, g.k + dt * (d > 1.6 ? -.35 : 1)); g.t = now; return g; }
export const stage25 = (k, up = 0) => { const f = [1, .75, .55][up]; return k > GLB.h[1] * f ? 2 : k > GLB.h[0] * f ? 1 : 0; };
export const miss25 = (hp, mx) => GLB.miss * cl((mx - hp) / Math.max(1, mx - 1), 0, 1);
const can = e => !big(e) && !e.wt && !e.fake && !e.ctl && !e.pro && !e.gl && e.hp > 0 && e.st !== 8 && e.st !== 11 && e.st !== 12 && e.t !== T.lampa && e.t !== T.vesh && e.t !== T.vagon && e.t !== T.naryv;
export const GL25 = {
  // ---------- снегопад ----------
  snow25(p, a, d, dmg, s) {
    const [x, z, l] = this.aimAt(p, a, cl(d, 1.2, s.range)), g = p.gs25 = cloud25(p.gs25, x, z, l, this.time), k = lv(p, 'gsnow'), q = stage25(g.k, k), n = p.gn25 = (p.gn25 || 0) + 1, r = GLB.r + .2 * k + .1 * q; this.pn = null; this.pk = .35;
    this.ev({ t: 'gs30', n: p.n, x: r2(g.x), z: r2(g.z), l, k: r1(g.k) }); this.area(g.x, g.z, r, dmg * GLB.k[q], p, q > 1 ? .6 : .1, 1, l, e => { e.slT = this.time + .7; }); if (q > 1 && lv(p, 'x_gice') && n % 4 === 0) { const L = this.en.filter(e => e.hp > 0 && !BOSS.has(e.t) && !e.gl && e.st !== 8 && e.st !== 12 && (e.lv === l || lvR(l, e)) && hyp(ex(e, g.x) - g.x, e.z - g.z) < r + e.r).slice(0, 3); for (const e of L) this.freeze(e, p, 1.4); } this.pk = undefined;
  },
  // враг оторвался от пола: отпускает всё, за что держался
  up25(e, o) { if (e.hg) this.unhug(e.hg); e.air25 = e.lv === 3; if (e.air25) e.lv = this.under(e.x, e.z); if (e.st === 7 || e.st === 9 || e.st === 10) { e.lv = 0; e.z = (Math.sign(e.z) || 1) * (W + 1.2); } Object.assign(e, { st: 13, gl: o, frz: 0, kx: 0, kz: 0, pull: 0, flee: 0, dnT: 0, at: null }); },
  off25(e, stun) { e.gl = null; e.kx = e.kz = 0; e.pn = undefined; if (e.hp > 0) { e.st = 4; e.stun = stun; } },
  // чем занят враг в стекле. true — остальные мысли ему сейчас не нужны
  glT25(e) { const o = e.gl; if (o.end || !o.p.on) { this.off25(e, .6); return false; } e.st = 13; e.frz = 0; e.kx = e.kz = 0; return true; },
  // ---------- малый шар ----------
  shk25(p, m) {
    const a = +m.a || 0, k = lv(p, 'gshake'); let [x, z, l] = this.aimAt(p, a, cl(+m.d || 4, 1.4, 9)); const n = this.train.cars.length; if (l) z = cl(z, -.35, .35); else if (x > rear(n) - 2 && x < 9 && Math.abs(z) < W + 2.1) z = (Math.sign(z) || 1) * (W + 2.1);
    const o = p.sg25 = { p, x, z, l, t: 0, T: GLB.gT[k], L: [], aT: .3, zT: .4 }, N = this.en.filter(e => can(e) && (e.lv === l || e.lv === 3 && l !== 1 || lvR(l, e)) && hyp(ex(e, x) - x, e.z - z) < GLB.gr + e.r * .6).sort((q, w) => hyp(q.x - x, q.z - z) - hyp(w.x - x, w.z - z)).slice(0, GLB.gN[k]);
    for (const e of N) { this.up25(e, o); e.lv = l; const d = hyp(e.x - x, e.z - z), M = GLB.gr - .5; if (d > M) { e.x = x + (e.x - x) * M / d; e.z = z + (e.z - z) * M / d; } o.L.push({ e, vx: 0, vz: 0, b: GLB.gd[k] * K_(p), t: 0 }); }
    this.ev({ t: 'shk25', n: p.n, x: r2(x), z: r2(z), y: l, d: o.T, i: N.map(e => e.id) }); for (const e of this.en.slice()) if (BOSS.has(e.t) || MINI.has(e.t)) if ((e.lv === l || lvR(l, e)) && hyp(ex(e, x) - x, e.z - z) < GLB.gr + e.r) this.hurt(e, 6 * K_(p), p, a, 0, 3);
    if (!N.length) { o.T = .8; p.aT *= .45; }
  },
  shkT25(p, dt) {
    const o = p.sg25; if (!o) return; o.t += dt; if (o.t >= o.T || p.down || p.dead) { p.sg25 = null; o.end = 1; this.ev({ t: 'she25', n: p.n, x: r2(o.x), z: r2(o.z), y: o.l }); for (const q of o.L) if (q.e.gl === o) { this.off25(q.e, 1); this.pk = .4; if (q.e.hp > 0) this.hurt(q.e, 2.5 * K_(p), p, Math.atan2(q.e.z - o.z, q.e.x - o.x), 1.2, 3); this.pk = undefined; } return; }
    // рывок мыши считается по длине, но с потолком: быстрее положенного трясти нельзя
    let fx = 0, fz = 0; const s = p.sh25; p.sh25 = null; if (s) { const d = hyp(s[0], s[1]), v = Math.min(1, d / GLB.sh) * 9; if (d > .05) { fx = s[0] / d * v; fz = s[1] / d * v; } } if ((o.aT -= dt) <= 0) { o.aT = .5; const b = R() * 6.283; fx += C(b) * 3.6; fz += S(b) * 3.6; }
    this.pk = .3; for (const q of o.L) { const e = q.e; if (e.hp <= 0 || e.gl !== o) continue; q.vx += fx; q.vz += fz; const v = hyp(q.vx, q.vz); if (v > 11) { q.vx *= 11 / v; q.vz *= 11 / v; } const f = Math.exp(-1.7 * dt); q.vx *= f; q.vz *= f; let x = e.x + q.vx * dt, z = e.z + q.vz * dt; const M = GLB.gr - .35 - Math.min(.9, e.r) * .4, dx = x - o.x, dz = z - o.z, d = hyp(dx, dz); let hit = 0;
      if (d > M) { const nx = dx / d, nz = dz / d, u = q.vx * nx + q.vz * nz; x = o.x + nx * M; z = o.z + nz * M; if (u > 0) { q.vx -= 1.6 * u * nx; q.vz -= 1.6 * u * nz; hit = u; } } if (o.l === 1 && Math.abs(z) > IN - .2) { z = Math.sign(z) * (IN - .2); if (q.vz * z > 0) { hit = Math.max(hit, Math.abs(q.vz)); q.vz *= -.6; } } if (!o.l) { const w = { x, z }; pushOut(w, e.r * .7, this.train.cars.length); x = w.x; z = w.z; } if (o.l === 1) { const w = { x: e.x, z: e.z, r: e.r, t: e.t, lv: 1 }; moveIn(w, x, z, this.train.cars, this.moving, 1); if (Math.abs(w.x - x) > .02) q.vx *= -.5; x = w.x; z = w.z; } e.x = x; e.z = z; e.a += (q.vx - q.vz) * dt * .5;
      if (hit > 2 && q.t < this.time && q.b > 0) { q.t = this.time + .2; const D = Math.min(q.b, cl(hit / 9, .2, 1) * 3.4 * K_(p)); q.b -= D; this.ev({ t: 'bnk25', i: e.id, x: r1(x), z: r1(z), y: o.l, v: r1(hit) }); this.hurt(e, D, p, Math.atan2(z - o.z, x - o.x), 0, 3); } }
    if (lv(p, 'x_gzap') && (o.zT -= dt) <= 0) { o.zT = .7; const e = o.L.find(q => q.e.hp > 0 && q.e.gl === o)?.e; if (e) { this.ev({ t: 'zap25', x: r1(o.x), z: r1(o.z), y: o.l }); this.arc(e, p, 4, 2.2 * K_(p)); } } this.pk = undefined;
  },
  // ---------- купол ----------
  dome25(p) { const k = lv(p, 'gdome'), o = p.gv25 = { p, x: p.x, z: p.z, l: p.lv, t: 0, H: GLB.hang[k], L: [], sT: .5, up: 0 }; if (p.hold) this.dropPart(p); p.mg = null; this.ev({ t: 'dom25', n: p.n, x: r2(p.x), z: r2(p.z), y: p.lv, h: o.H }); },
  in25(o, e, m = 0) { return hyp(ex(e, o.x) - o.x, e.z - o.z) < GLB.R + e.r - m; },
  domT25(p, dt) {
    const o = p.gv25; if (!o) return; if (p.down || p.dead || !p.on) { this.dome0(p); return; } p.inv = Math.max(p.inv, .25); p.mg = null; const t0 = o.t; o.t += dt; const a = GLB.up, b = a + o.H, c = b + GLB.dn;
    if (o.t >= a && o.t < b - .5) { const N = []; for (const e of this.en) if (can(e) && this.in25(o, e, .7)) { this.up25(e, o); o.L.push(e); N.push(e.id); } if (N.length) this.ev({ t: 'lif25', n: p.n, i: N }); }
    if (t0 < a && o.t >= a) for (const e of this.en.slice()) if (big(e) && e.hp > 0 && !e.pro && e.st !== 8 && this.in25(o, e)) { e.cd = Math.max(e.cd || 0, 1.4); this.ev({ t: 'hop25', i: e.id }); this.hurt(e, 6 * K_(p), p, 0, 0, 3); }
    // стекло давит: понемногу, но всех
    if (o.t >= a && o.t < b && (o.sT -= dt) <= 0) { o.sT = .5; this.pk = .15; for (const e of o.L) if (e.hp > 0 && e.gl === o) { this.hurt(e, .9 * K_(p), p, R() * 6.28, 0, 1); if (lv(p, 'x_gburn') && e.hp > 0) this.ignite(e, p); } this.pk = undefined; }
    if (t0 < b && o.t >= b) this.ev({ t: 'flp25', n: p.n }); if (o.t >= c) this.dome0(p, 1);
  },
  dome0(p, ok = 0) {
    const o = p.gv25; p.gv25 = null; if (!o) return; o.end = 1; this.ev({ t: 'dme25', n: p.n, x: r2(o.x), z: r2(o.z), y: o.l, k: ok }); this.pk = .4;
    for (const e of o.L) { if (e.gl !== o) continue; this.off25(e, ok ? 1.8 : .8); if (e.hp > 0) this.hurt(e, (ok ? GLB.hit : 4) * K_(p), p, R() * 6.28, .4, 3); } if (ok) for (const e of this.en.slice()) if (big(e) && e.hp > 0 && !e.pro && e.st !== 8 && this.in25(o, e)) this.hurt(e, GLB.hit * .9 * K_(p), p, 0, 0, 3);
    this.pk = undefined; if (ok) { p.inv = Math.max(p.inv, .8); this.hitObj(o.x, o.z, GLB.R, GLB.hit * K_(p)); }
  },
  glob25(p, dt) { if (p.hero !== 'glob') { if (p.sg25) { p.sg25.end = 1; p.sg25 = null; } if (p.gv25) this.dome0(p); return; } this.shkT25(p, dt); this.domT25(p, dt); },
  // метель в голове: чем меньше сердец, тем чаще по нему промахиваются
  mis25(p, a) { if (p.hero !== 'glob' || R() >= miss25(p.hp, p.maxhp)) return false; p.inv = Math.max(p.inv, .35); this.ev({ t: 'mis25', n: p.n, a: r2(a || 0) }); return true; },
};
