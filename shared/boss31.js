// Боссы 10.1: быстрее ходят и чаще бьют, связывают удары по два-три, стреляют на упреждение, не заходят в вагоны. Новые удары: огромный шар, бочка и шестерня катятся через поляну и отскакивают; Хозяин леса чешет бок поезда рогами и трясёт ягоды на крыши. Подмешивается в Sim.
import { T, E, BOSS, MINI } from './data.js'; import { W, LOCO, carC, carX, carAt, rear, closed, panelsOf } from './train.js'; import { fitZ } from './route.js';
const R = Math.random, hyp = Math.hypot, C = Math.cos, S = Math.sin, PI = Math.PI, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(S(a - b), C(a - b));
export const BR31 = { [T.boss]: 1.6, [T.clock]: 1.7, [T.hlop]: 1.6, [T.pups]: 2.1, [T.kukl]: 1.9, [T.metel]: 2.1, [T.gold]: 1.1 }, ROLL = { r: 1.35, v: 10.5, T: 3.6 };   // настоящая ширина босса; огромный шар
const rolls = new Set([T.boss, T.hlop, T.clock]);
export const BS31 = {
  // темп: в паузах босс живёт на треть быстрее, после удара может сразу связать следующий
  tempo31(e, dt) {
    if (!e.q31) { e.q31 = 1; e.sp *= 1.2; if (BR31[e.t]) e.r = Math.max(e.r, BR31[e.t]); e.rT31 = 4.5; e.cmb = 0; } if (this.cut > 0 || e.fake) return; const h = e.hp < e.mhp * .5;
    if (e.st === 0) { e.cd -= dt * (h ? .6 : .35); if (e.ps31 === 2 || e.ps31 === 3) { if (e.cmb < 2 && R() < (h ? .48 : .28)) { e.cmb++; e.cd = Math.min(e.cd, .15); } else e.cmb = 0; } if (rolls.has(e.t) && this.phase === 'boss' && (e.rT31 -= dt) <= 0) this.roll31(e); } e.ps31 = e.st;
  },
  // угол на упреждение: туда, где герой окажется
  la31(e, p) { const d = hyp(p.x - e.x, p.z - e.z), t = Math.min(.4, d / 26); return Math.atan2(p.z + (p.vz || 0) * t - e.z, p.x + (p.vx || 0) * t - e.x); },
  // вагоны для босса сплошные: сбоку остаётся на своей стороне, спереди перед носом
  wall31(e, px, pz) {
    if (e.lv || e.jp30 || e.hg30 || e.st === 2 && e.jp && (e.mode === 1 || e.mode === 5) || e.st === 9 || e.st === 11 || e.fake || e.pro || [T.rival, T.vagon, T.stag, T.table].includes(e.t)) return; const r = (BR31[e.t] || e.r) - .05, x0 = rear(this.train.cars.length) - .1, x1 = LOCO.x1 + .3; if (e.x >= x1 + r || e.x <= x0 - r || Math.abs(e.z) >= W + r) return;
    if (Math.abs(pz) >= W + r - .06) e.z = Math.sign(pz) * (W + r); else if (px >= x1 + r - .06) e.x = x1 + r; else if (px <= x0 - r + .06) e.x = x0 - r; else { const f = x1 + r - e.x, s = W + r - Math.abs(e.z); if (f < s) e.x = Math.min(x1 + r, e.x + .4); else e.z += Math.sign(e.z || 1) * Math.min(s, .4); } e.z = fitZ(this.zn, e.x, e.z, .8);
  },
  // ---------- катится через всю поляну, отскакивает от поезда и края. Сбивает всех, эльфов тоже ----------
  roll31(e) {
    const U = this.up().filter(p => !p.lv), p = U[R() * U.length | 0]; e.rT31 = (e.hp < e.mhp * .5 ? 8 : 11) + R() * 3; if (!p || this.pr.some(q => q.k === 48)) return; const a = this.la31(e, p); e.a = a; e.st = 2; e.mode = -1; e.tm = 1.05; e.jp = null; this.ev({ t: 'rl31', i: e.id, x: r1(e.x), z: r1(e.z), a: r2(a), d: .85, k: e.t });
    this.later(.85, () => { if (this.boss !== e || !(e.hp > 0)) return; this.pr.push({ id: this.id(), k: 48, x: e.x + C(a) * 2, z: e.z + S(a) * 2, a, v: ROLL.v, T: ROLL.T, lv: 0, td: 0, n: e.t === T.boss ? 0 : e.t === T.hlop ? 1 : 2, h: {} }); this.ev({ t: 'rg31', i: e.id, x: r1(e.x), z: r1(e.z), k: e.t }); });
  },
  rollT31(q, dt) {
    const n = this.train.cars.length, vx = C(q.a) * q.v, vz = S(q.a) * q.v; let x = q.x + vx * dt, z = q.z + vz * dt, b = 0; const r = ROLL.r, x0 = rear(n) - .2, x1 = LOCO.x1 + .4; if (x < x1 + r && x > x0 - r && Math.abs(z) < W + r) { if (Math.abs(q.z) >= W + r - .02) { q.a = Math.atan2(-vz, vx); z = q.z; } else { q.a = Math.atan2(vz, -vx); x = q.x; } b = 1; } const Z = fitZ(this.zn, x, z, r); if (Math.abs(Z - z) > .01) { q.a = Math.atan2(-S(q.a), C(q.a)); z = Z; b = 1; } if (x > 27 || x < x0 - 14) { q.a = Math.atan2(S(q.a), -C(q.a)); x = q.x; b = 1; }
    q.x = x; q.z = z; if (b) { q.h = {}; q.nb = (q.nb || 0) + 1; this.ev({ t: 'rb31', x: r1(x), z: r1(z), k: q.n }); if (q.nb > 2) q.T = 0; } for (const p of this.up()) if (!p.lv && !q.h[p.n] && hyp(p.x - x, p.z - z) < r + .45) { q.h[p.n] = 1; this.hitP(p, .75, q.a); } for (const e of this.en.slice()) if (!e.lv && e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t) && e.t !== T.vesh && !q.h['e' + e.id] && hyp(e.x - x, e.z - z) < r + .4) { q.h['e' + e.id] = 1; this.pn = null; this.hurt(e, 8, null, q.a, 5, 3); }
    if (q.T <= 0) this.ev({ t: 'rx31', x: r1(x), z: r1(z), k: q.n });
  },
  // ---------- Хозяин леса ----------
  stag(e, tg, dt) {
    const t = this.train, h = e.lim ? 1 : 0, rg = h ? 1.35 : 1, n = t.cars.length, L0 = rear(n); e.s = e.s || 1; e.cd -= dt * rg; const mid = tg ? cl(tg.x, L0 + 3, 3) : -10, P = panelsOf(t.cars), face = e.s > 0 ? -PI / 2 : PI / 2;
    if (e.jp30) { const J = e.jp30, k = Math.min(1, (J.t += dt) / J.d); e.st = 2; e.x = J.x0 + (J.x1 - J.x0) * k; e.z = J.z0 + (J.z1 - J.z0) * k; e.a = J.z1 > J.z0 ? PI / 2 : -PI / 2; if (k >= 1) { e.jp30 = null; e.st = 0; this.ev({ t: 'thud', x: r1(e.x), z: r1(e.z), b: 1, y: 0 }); } return; }
    if (e.st === 1) {
      if (e.md31 === 2) { e.z += cl(e.s * (W + 2) - e.z, -9 * dt, 9 * dt); e.a += angd(e.dr > 0 ? 0 : PI, e.a) * Math.min(1, dt * 9); } else e.a += angd(face, e.a) * Math.min(1, dt * 9); if ((e.tm -= dt) > 0) return;
      if (e.md31 === 3) { e.st = 2; e.tm = .7; const U = this.up(), c = Math.max(1, U.length), N = 3 + 2 * c + 2 * h; for (let i = 0; i < N; i++) { const q = U[i % c] || { x: -12, z: 0 }, w = i < c ? 0 : 4.5, x = r2(cl(q.x + (q.vx || 0) * .3 * (i < c ? 1 : 0) + (R() - .5) * w * 2, L0 + 1, 1.5)), j = cl(carAt(x, n), 0, n - 1), l = closed(t.cars[j]) ? 2 : 1, z = r2(cl(i < c && q.lv ? q.z : (R() - .5) * 3.2, -1.7, 1.7)), d = r2(.95 + i * .12); this.ev({ t: 'mort', x, z, r: 1.45, d, y: l, k: 'yag', i: e.id }); this.later(d, () => { if (this.boss !== e || e.hp <= 0) return; this.ev({ t: 'mland', x, z, r: 1.45, y: l, k: 'yag' }); for (const p of this.up()) if (p.lv === l && hyp(p.x - x, p.z - z) < 1.6) this.hitP(p, .75, 0); const k = P.findIndex(o => o.s === 0 && o.c === j); if (k >= 0 && l === 2) this.hitPan(k, 1); }); } return; }
      e.st = 3; e.tm = e.md31 === 2 ? 1.25 : 1; e.hs = new Set(); this.ev({ t: 'charge', i: e.id }); return;
    }
    if (e.st === 2) { if ((e.tm -= dt) <= 0) e.st = 0; return; }
    if (e.st === 3 && e.md31 === 2) {   // рога по обшивке: искры, окна одно за другим
      e.tm -= dt; e.a = e.dr > 0 ? 0 : PI; e.x += e.dr * 13 * dt; e.z += cl(e.s * (W + 1.5) - e.z, -6 * dt, 6 * dt); P.forEach((q, i) => { if (q.s === e.s && !e.hs.has(i) && Math.abs(q.x - e.x) < 1) { e.hs.add(i); this.hitPan(i, 2.2); this.ev({ t: 'scr31', x: r1(q.x), z: r1(e.s * W) }); } }); for (const p of this.up()) if (p.lv && !e.hs.has(p) && Math.abs(p.x - e.x) < 1.6 && p.z * e.s > .7) { e.hs.add(p); this.hitP(p, .75, -e.s * PI / 2); } if (e.tm <= 0 || e.x > 3 || e.x < L0 + 1) { e.x = cl(e.x, L0 + 1, 3); e.st = 4; e.stun = 1.5 / rg; } return;
    }
    if (e.st === 3) { e.z -= e.s * 14 * dt; if (Math.abs(e.z) < W + 1.9 || e.z * e.s < 0) { e.z = e.s * (W + 1.9); this.ev({ t: 'thud', x: r1(e.x), z: r1(e.z - e.s), b: 1, y: 0 }); P.forEach((q, i) => { if (q.s === e.s && Math.abs(q.x - e.x) < 3) this.hitPan(i, 3.2); }); for (const p of this.up()) if (p.lv && Math.abs(p.x - e.x) < 2.6 && Math.sign(p.z) === e.s && Math.abs(p.z) > .8) this.hitP(p, 1, -e.s * PI / 2); if (h && !e.tw31) { e.tw31 = 1; e.st = 0; e.cd = .1; e.nx31 = 1; } else { e.tw31 = 0; e.st = 4; e.stun = 2.4 / rg; } } return; }
    if (e.x < mid - .6 || e.x > mid + .6) e.x += cl(mid - e.x, -7.5 * dt, 7.5 * dt); e.z += cl(e.s * 7.4 - e.z, -6 * dt, 6 * dt); e.a += angd(0, e.a) * Math.min(1, dt * 6); if (e.cd > 0 || Math.abs(e.z - e.s * 7.4) > .8) return;
    if ((e.turn || 0) > (h ? 1 : 2)) {   // прыжок через весь поезд
      e.turn = 0; e.cd = 1.1; e.s = -e.s; const x1 = cl(mid + (R() - .5) * 5, L0 + 3, 2); e.jp30 = { x0: e.x, z0: e.z, x1, z1: e.s * 7.4, t: 0, d: 1.2 }; e.st = 2; this.ev({ t: 'jump', i: e.id, x: r1(x1), z: r1(e.s * 7.4), d: 1.2, r: 3 }); if ((e.wv = (e.wv || 0) + 1) % 2) this.side(T.wolf, 1 + this.act().length); this.ev({ t: 'howl', i: e.id }); return;
    }
    e.turn = (e.turn || 0) + 1; let m = e.nx31 ? 1 : [1, 2, 3][R() * 3 | 0]; if (m === e.pm && !e.nx31) m = m % 3 + 1; e.nx31 = 0; e.pm = m; e.md31 = m; e.st = 1; e.tm = (m === 1 ? .85 : m === 2 ? .8 : .75) / rg; e.cd = 1.5;
    if (m === 1) { e.a = face; this.ev({ t: 'aim', x: r1(e.x), z: r1(e.z), a: r2(face), l: 5, w: 3.2, d: r2(e.tm) }); } if (m === 2) { e.dr = e.x > (L0 + 3) / 2 ? -1 : 1; this.ev({ t: 'aim', x: r1(e.x), z: r1(e.s * (W + 1.6)), a: e.dr > 0 ? 0 : r2(PI), l: 14, w: 2.4, d: r2(e.tm + .15) }); } if (m === 3) this.ev({ t: 'shk31', i: e.id, d: r2(e.tm) });
  },
};
