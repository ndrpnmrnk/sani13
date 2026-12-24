// Михалыч: сосисочный бумеранг летит за прицелом восемь секунд и каждую секунду теряет сосиску, пузо сбивает с ног, отрыжка разгоняет толпу.
import { BOSS, MINI, T, lv } from './data.js'; import { lvR, W, rear, pushOut } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
export const KOLB = 8, BURP = 11.5, kolbR = n => .5 + .125 * n;   // сосисок в бумеранге, радиус отрыжки, размах бумеранга
export const H9 = {
  kolbGo(p, a) { this.pr = this.pr.filter(q => !(q.k === 17 && q.p === p)); this.pr.push({ id: this.id(), k: 17, x: p.x + Math.cos(a), z: p.z + Math.sin(a), a: KOLB * .3, vx: Math.cos(a) * 15 , vz: Math.sin(a) * 15, v: 0, T: KOLB + 3 * lv(p, 'kol'), n: KOLB, t: 0, p, lv: p.lv, hs: new Map() }); },
  kolb(q, dt) {
    const p = q.p, s = this.ST(p), D = cl(p.aimd ?? 5, .6, 14); q.T -= dt; q.t += dt; const end = q.T <= 0 || p.down || p.dead || !p.on, n = Math.min(KOLB, Math.ceil(q.T));
    if (n < q.n && !end) { q.n = n; this.ev({ t: 'kolb', x: r1(q.x), z: r1(q.z), l: q.lv, n: p.n, a: r2(Math.atan2(q.vz, q.vx)) }); if (lv(p, 'x_feast')) { const x = q.x, z = q.z, l = q.lv; this.later(.25, () => { this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2, y: l, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(x, z, 2.1, 3.4 * (1 + .2 * lv(p, 'dmg')), p, 1.8, 3, l); }); }); } } q.a = q.n * .3;
    // пружина к точке прицела: пролетает мимо, разворачивается и возвращается, у цели кружит
    const w = q.t * 7, tx = p.x + Math.cos(p.a) * D + Math.cos(w) * .8, tz = p.z + Math.sin(p.a) * D + Math.sin(w) * .8; q.vx += ((tx - q.x) * 34 - q.vx * 5.6) * dt; q.vz += ((tz - q.z) * 34 - q.vz * 5.6) * dt; const v = hyp(q.vx, q.vz); if (v > 19) { q.vx *= 19 / v; q.vz *= 19 / v; } q.x += q.vx * dt; q.z += q.vz * dt;
    const N = this.train.cars.length, over = q.x < 8 && q.x > rear(N) - .5; q.lv = over && Math.abs(q.z) < W ? p.lv === 2 ? 2 : 1 : 0;
    const rad = kolbR(q.n), d = s.dmg * (.5 + .1 * q.n); for (const e of this.en.slice()) { if (e.st === 8 || !(lvR(q.lv, e) || e.lv === 3 || e.st === 7 || p.lv === 2 && !e.lv && Math.abs(e.z) < W + 1.2)) continue; const X = ex(e, q.x); if (hyp(X - q.x, e.z - q.z) > rad + e.r || q.hs.get(e) > this.time) continue; q.hs.set(e, this.time + .34); this.hurt(e, d, p, Math.atan2(e.z - q.z, X - q.x), .5, 0); if (lv(p, 'x_hot')) this.ignite(e, p); }
    this.hitObj(q.x, q.z, rad * .3, s.dmg * 4 * dt); if (end) { this.pr.splice(this.pr.indexOf(q), 1); this.ev({ t: 'kolb', x: r1(q.x), z: r1(q.z), l: q.lv, n: p.n, a: 0, e: 1 }); }
  },
  // пузом вперёд: клиент ведёт рывок, сервер бьёт всех на пути по одному разу
  belly(p, a) { const s = this.ST(p); p.sT = s.sCd; p.inv = Math.max(p.inv, .6); p.puz = .42; p.puA = a; p.puH = new Set(); this.ev({ t: 'skl', n: p.n, h: p.hero, x: r2(p.x), z: r2(p.z), a: r2(a), l: p.lv }); },
  bellyT(p, s, dt) {
    if (!(p.puz > 0)) return; p.puz -= dt; const hit = (e, r, k, kb) => { const X = ex(e, p.x); if (p.puH.has(e) || e.st === 8 || !lvR(p.lv, e) && e.st !== 7 || hyp(X - p.x, e.z - p.z) > r + e.r) return; p.puH.add(e); const b = Math.atan2(e.z - p.z, X - p.x); this.hurt(e, s.dmg * k, p, b, kb, 2); if (e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = 1.1; } this.ev({ t: 'puz', x: r1(X), z: r1(e.z), y: p.lv }); if (lv(p, 'puzo')) p.sT = Math.max(.4, p.sT - [0, .5, .9][lv(p, 'puzo')]); };
    for (const e of this.en.slice()) hit(e, 1.35, 2.4, 3.6); this.hitObj(p.x, p.z, .6, s.dmg * 6 * dt); if (p.puz <= 0) { p.puz = 0; for (const e of this.en.slice()) hit(e, 2.3, 1.6, 2.8); this.ev({ t: 'puz', x: r1(p.x), z: r1(p.z), y: p.lv, b: 1 }); if (lv(p, 'x_pbelly')) { this.ev({ t: 'boom', x: r1(p.x), z: r1(p.z), r: 3, y: p.lv, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(p.x, p.z, 3.2, 6 * (1 + .2 * lv(p, 'dmg')), p, 3, 3, p.lv); }); } }
  },
  // отрыжка: волна идёт от него кругом, враги разбегаются, из бороды летят крошки
  burp(p, a) {
    const s = this.ST(p); this.later(.42, () => {
      if (p.down || p.dead) return; const X0 = p.x, Z0 = p.z, L = p.lv; this.ev({ t: 'burp', n: p.n, x: r1(X0), z: r1(Z0), l: L });
      for (const e of this.en.slice()) { const X = ex(e, X0), d = hyp(X - X0, e.z - Z0); if (d > BURP + e.r || e.st === 8) continue; this.later(d / 17, () => { if (e.hp <= 0) return; const b = Math.atan2(e.z - Z0, ex(e, X0) - X0); this.hurt(e, s.dmg * (BOSS.has(e.t) ? 6 : 3.4) * (1 - .4 * d / BURP), p, b, 3.4, 3); if (e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t) && e.t !== T.lampa) { e.st = 4; e.stun = 2.6 + R() * .5; e.flee = 2.4; e.fa = b + (R() - .5) * 1.5; e.pull = 0; this.ev({ t: 'dizzy', i: e.id }); } }); }
      for (let i = 0; i < 14; i++) this.pr.push({ id: this.id(), k: 18, x: X0, z: Z0, a: i < 6 ? a + (i - 2.5) * .22 : R() * 6.283, v: 9 + R() * 5, T: .7 + R() * .5, p, lv: L, d: s.dmg * 1.3 });
    });
  },
  crumb(q, dt) { q.T -= dt; q.x += Math.cos(q.a) * q.v * dt; q.z += Math.sin(q.a) * q.v * dt; if (q.lv && Math.abs(q.z) > W) q.lv = 0; let dead = q.T <= 0; if (!dead) for (const e of this.en) if ((lvR(q.lv, e) || e.lv === 3) && e.st !== 8 && hyp(ex(e, q.x) - q.x, e.z - q.z) < .55 + e.r) { this.hurt(e, q.d, q.p, q.a, .8, 0); if (q.ic && e.hp > 0) this.freeze(e, q.p, 1.6); dead = true; break; } if (dead) this.pr.splice(this.pr.indexOf(q), 1); },
  // оглушённый бежит прочь, петляя
  fleeT(e, dt) { e.flee -= dt; const a = e.fa + Math.sin(this.time * 7 + e.id) * .7, v = 3.1 * Math.min(1, e.flee * 2) * (e.r > .65 ? .6 : 1); e.a = a; if (e.lv === 3) { e.x += Math.cos(a) * v * dt; e.z += Math.sin(a) * v * dt; } else if (e.lv === 1) { e.x += Math.cos(a) * v * dt; e.x = cl(e.x, rear(this.train.cars.length) + .6, 2.5); e.z = cl(e.z + Math.sin(a) * v * dt, -1.7, 1.7); } else { const x = e.x, z = e.z; this.step9(e, x + Math.cos(a) * v * dt, z + Math.sin(a) * v * dt); if (hyp(e.x - x, e.z - z) < v * dt * .5) e.fa += dt * 9; } },
};
