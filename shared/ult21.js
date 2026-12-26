// 9.9: новые ульты. Снегурка запирает врагов в глыбы льда, которые скользят и разбиваются; Щелкунчик пять раз щёлкает огромной челюстью; Самоварщик садится в шагающий самовар. Подмешивается в Sim.
import { BOSS, MINI, T, E, lv } from './data.js'; import { W, IN, rear, moveIn, moveRoof, pushOut, lvR, LOCO } from './train.js'; import { ex } from './use.js'; import { bound, collide, pushSite } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, K_ = p => 1 + .2 * lv(p, 'dmg');
// глыба вокруг врага: длина, ширина, высота
export const ICE = { [T.elf]: [1.35, 1.35, 2.0], [T.snowman]: [1.75, 1.7, 2.75], [T.ginger]: [2.0, 2.0, 2.95], [T.mimic]: [1.75, 1.45, 1.4], [T.deer]: [2.9, 1.6, 2.75], [T.head]: [1.0, 1.0, 1.05], [T.wolf]: [3.1, 1.45, 2.1], [T.sled]: [3.4, 1.7, 2.0], [T.jack]: [1.6, 1.6, 3.0], [T.treem]: [2.3, 2.3, 3.7], [T.frost]: [1.9, 2.0, 2.8], [T.finch]: [1.7, 2.2, 1.6], [T.zep]: [3.4, 2.4, 2.6], [T.fuse]: [1.45, 1.5, 2.4], [T.mishka]: [2.1, 2.1, 3.0], [T.fokus]: [1.6, 1.6, 3.5], [T.kolya]: [1.9, 1.9, 3.1], [T.pauk]: [3.0, 3.0, 1.7] };
export const ICT = 2, SAMT = 8.5, SHN = 5, SHT = 9, SHR = 2.15, icR = t => (ICE[t][0] + ICE[t][1]) * .245, canIce = e => ICE[e.t] && !BOSS.has(e.t) && !MINI.has(e.t) && !e.wt && !e.fake && !e.ctl && !e.pro && e.hp > 0 && e.st !== 8 && e.st !== 11 && e.st !== 12;
export const U21 = {
  // ---------- Снегурка ----------
  walz21(p) {   // волна холода идёт от неё, дошла до врага — он в глыбе
    for (const e of this.en.slice()) { const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z); if (d > 13 + e.r || e.hp <= 0) continue; const a = Math.atan2(e.z - p.z, X - p.x); this.later(d / 24, () => { if (e.hp <= 0 || !this.en.includes(e)) return; if (canIce(e)) this.ice21(e, p, a); else if (!e.ctl) { this.hurt(e, (BOSS.has(e.t) ? 24 : 14 + .12 * e.mhp) * K_(p), p, a, 0, 1); if (e.hp > 0) e.frz = Math.max(e.frz, ICT); } }); } this.hitObj(p.x, p.z, 13, 1.5);
  },
  ice21(e, p, a) {
    if (e.hg) this.unhug(e.hg); if (e.lv === 3) e.lv = this.under(e.x, e.z); if (e.st === 7 || e.st === 9 || e.st === 10) { e.lv = 0; e.z = (Math.sign(e.z) || 1) * (W + 1.2); } Object.assign(e, { st: 12, frz: 0, kx: 0, kz: 0, pull: 0, flee: 0, load: e.t === T.sled ? e.load : 0, at: null });
    e.ib = { vx: Math.cos(a) * 3.4, vz: Math.sin(a) * 3.4, m: .7 + e.r * 1.5, hp: 2.6 + e.r * 3.2, T: ICT, p, hit: new Map(), w: (R() - .5) * 1.6 }; e.ib.mx = e.ib.hp; this.ev({ t: 'ice21', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv });
  },
  // удар по глыбе: она едет, лёд трескается, а тому, кто внутри, больнее обычного
  icHit(e, d, p, a, kb) { const b = e.ib, v = Math.min(9, (Math.abs(kb) * 2.4 + d * .7) / b.m) * (kb < 0 ? -1 : 1); b.vx += Math.cos(a) * v; b.vz += Math.sin(a) * v; const s = hyp(b.vx, b.vz); if (s > 17) { b.vx *= 17 / s; b.vz *= 17 / s; } if (p) b.p = p; b.w += (R() - .5) * v * .5; b.hp -= d; e.hp = Math.max(.01, e.hp - d * 1.6); this.ev({ t: 'icH21', i: e.id, k: r2(cl(b.hp / b.mx, 0, 1)), a: r2(a), n: p ? p.n : -1 }); if (b.hp <= 0) this.icBrk(e, a); },
  icBrk(e, a = 0) {   // раскололась: тому, кто внутри, хуже всех, соседей сечёт осколками
    const b = e.ib; if (!b) return; const p = b.p?.on ? b.p : null, k = p ? K_(p) : 1, x = e.x, z = e.z, l = e.lv; e.ib = null; e.st = 4; e.stun = 1; this.ev({ t: 'icX21', i: e.id, k: e.t, x: r1(x), z: r1(z), y: l }); this.quiet9(() => { this.pn = null; this.area(x, z, 2.7, 5 * k, p, 1.8, 1, l, q => { if (q !== e && !BOSS.has(q.t) && q.st !== 12) q.frz = Math.max(q.frz, .9); }); }); if (e.hp > 0) this.hurt(e, (16 + e.mhp * .6) * k, p, a, 1.2, 1);
  },
  iceT(e, dt) {
    const b = e.ib; if (!b) { e.st = 0; return; } const C = this.train.cars, n = C.length, mv = this.moving, r = icR(e.t); if ((b.T -= dt) <= 0) return this.icBrk(e);   // две секунды прошли: лёд лопается сам
    // толкают герои
    for (const p of this.up()) { if (p.lv !== e.lv || p.jk) continue; const dx = e.x - p.x, dz = e.z - p.z, d = hyp(dx, dz) || .01, o = r + .5 - d; if (o <= 0) continue; const nx = dx / d, nz = dz / d, vn = p.kom > 0 || p.sm > 0 ? 7 : (p.vx || 0) * nx + (p.vz || 0) * nz, bn = b.vx * nx + b.vz * nz; if (vn > .4 && bn < vn * 1.25) { b.vx += nx * (vn * 1.25 - bn); b.vz += nz * (vn * 1.25 - bn); b.p = p; } e.x += nx * Math.min(o, dt * 6); e.z += nz * Math.min(o, dt * 6); }
    const f = Math.exp(-(e.lv ? .75 : .95) * dt); b.vx *= f; b.vz *= f; const s0 = hyp(b.vx, b.vz), bump = (ax, k = .55) => { const v = Math.abs(ax === 'x' ? b.vx : b.vz); if (ax === 'x') b.vx *= -k; else b.vz *= -k; if (v > 3.2) { b.hp -= v * .55; b.w = -b.w + (R() - .5) * v * .3; this.ev({ t: 'icB21', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv, v: r1(v), k: r2(cl(b.hp / b.mx, 0, 1)) }); if (b.hp <= 0) return this.icBrk(e, Math.atan2(b.vz, b.vx)), 1; } return 0; };
    const st = Math.ceil(s0 * dt / .3) || 1; for (let i = 0; i < st; i++) {
      const x = e.x + b.vx * dt / st, z = e.z + b.vz * dt / st, x0 = e.x, z0 = e.z; if (e.lv === 1) { e.lv = moveIn(e, x, z, C, mv, 1); if (e.lv === 1) { if (Math.abs(e.x - x) > .01 + Math.abs(b.vx) * dt / st * .6 && bump('x')) return; if (Math.abs(e.z - z) > .01 + Math.abs(b.vz) * dt / st * .6 && bump('z')) return; } }
      else if (e.lv === 2) { e.lv = moveRoof(e, x, z, C, false); if (Math.abs(z) > W) e.lv = 0; if (e.lv === 2 && Math.abs(e.x - x) > .02 && bump('x')) return; if (!e.lv) { this.ev({ t: 'fell', i: e.id, x: r1(e.x), z: r1(e.z), y: 0 }); b.hp -= 5; if (b.hp <= 0) return this.icBrk(e); } }
      else { const o = { x, z }; pushOut(o, r * .8, n); collide(this.seed, this.train.S, o, r * .8); pushSite(this.zn, o, r * .8); bound(this.zn, o, r * .8); e.x = o.x; e.z = o.z; if (Math.abs(o.x - x) > .004 && b.vx * (x - o.x) > 0 && bump('x')) return; if (Math.abs(o.z - z) > .004 && b.vz * (z - o.z) > 0 && bump('z')) return; }
    }
    if (mv && !e.lv) { e.x -= this.train.v * dt; if (e.x < rear(n) - 26) { this.kill(e, b.p?.on ? b.p : null, 3.14, 1, 1); return; } } if (!e.lv && e.x > 24) { e.x = 24; b.vx = -Math.abs(b.vx) * .5; }
    e.a += b.w * dt * Math.min(1, s0 * .35); b.w *= Math.exp(-.8 * dt);
    // сбивает врагов и бьётся о другие глыбы
    if (s0 > .6) for (const q of this.en.slice()) {
      if (q === e || q.hp <= 0 || q.ctl || q.wt || q.st === 8 || !(q.lv === e.lv || q.st === 7 && !e.lv)) continue; const dx = ex(q, e.x) - e.x, dz = q.z - e.z, d = hyp(dx, dz) || .01, rq = q.st === 12 && q.ib ? icR(q.t) : q.r, o = r + rq - d; if (o <= 0) continue; const nx = dx / d, nz = dz / d;
      if (q.st === 12 && q.ib) { const c = q.ib, rel = (b.vx - c.vx) * nx + (b.vz - c.vz) * nz; if (rel > 0) { const j = 1.85 * rel / (1 / b.m + 1 / c.m); b.vx -= j / b.m * nx; b.vz -= j / b.m * nz; c.vx += j / c.m * nx; c.vz += j / c.m * nz; if (rel > 2.4) { c.p = b.p; const h = rel * .55; b.hp -= h; c.hp -= h; this.ev({ t: 'icB21', i: q.id, x: r1((e.x + q.x) / 2), z: r1((e.z + q.z) / 2), y: e.lv, v: r1(rel), k: r2(cl(c.hp / c.mx, 0, 1)) }); if (c.hp <= 0) this.icBrk(q, Math.atan2(nz, nx)); if (b.hp <= 0) return this.icBrk(e, Math.atan2(-nz, -nx)); } } const h = o * .5; e.x -= nx * h; e.z -= nz * h; if (q.ib) { q.x += nx * h; q.z += nz * h; } if (e.lv === 1) e.z = cl(e.z, -IN, IN); if (q.lv === 1) q.z = cl(q.z, -IN, IN); continue; }
      const v = b.vx * nx + b.vz * nz; if (v < 2 || b.hit.get(q) > this.time) continue; b.hit.set(q, this.time + .5); const p = b.p?.on ? b.p : null; this.hurt(q, v * 1.15 * Math.sqrt(b.m) * (p ? K_(p) : 1), p, Math.atan2(nz, nx), Math.min(4, v * .4), 3); b.vx *= .86; b.vz *= .86; b.hp -= 1.1; this.ev({ t: 'icB21', i: e.id, x: r1(q.x), z: r1(q.z), y: e.lv, v: r1(v), k: r2(cl(b.hp / b.mx, 0, 1)) }); if (b.hp <= 0) return this.icBrk(e, Math.atan2(b.vz, b.vx));
    }
  },
  // ---------- Щелкунчик ----------
  shk21(p, a, d) {   // один щелчок в прицел. Разгрыз троих разом — щелчок не потрачен
    if (p.shC > 0) return; p.shC = .46; p.nk--; const [x, z, l] = this.aimAt(p, a, cl(d, 1.4, 9.5)), k = K_(p); this.ev({ t: 'shk21', n: p.n, x: r2(x), z: r2(z), y: l, s: p.nk });
    this.later(.34, () => {
      let c = 0; const L = this.en.filter(e => e.hp > 0 && !e.ctl && e.st !== 8 && (e.lv === l || lvR(l, e) || e.lv === 3 || e.st === 7 || l === 2 && !e.lv) && hyp(ex(e, x) - x, e.z - z) < SHR + e.r * .6); this.quiet9(() => { for (const e of L) { const big = BOSS.has(e.t) || MINI.has(e.t); this.hurt(e, (big ? 13 : 15) * k, p, R() * 6.28, .3, 3); if (e.hp <= 0) c++; else if (!big && e.st !== 12) { e.st = 4; e.stun = 1.3; } } }); if (!l) this.hitObj(x, z, SHR, 14 * k);
      if (c > 2 && p.nk >= 0 && p.nkT > 0) p.nk++; this.ev({ t: 'shB21', n: p.n, x: r1(x), z: r1(z), y: l, c, h: L.length }); if (lv(p, 'x_corex')) { this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 3.1, y: l, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(x, z, 3.3, 5 * k, p, 2, 3, l); }); }
    });
  },
  // ---------- Самоварщик ----------
  stp21(p, a, d) { if (p.smC > 0) return; p.smC = .52; const D = cl(d, .8, 2.7); p.smF = p.smF ? 0 : 1; const x = p.x + Math.cos(a) * D, z = p.lv ? cl(p.z + Math.sin(a) * D, -2, 2) : p.z + Math.sin(a) * D, l = p.lv; this.ev({ t: 'stp21', n: p.n, x: r2(x), z: r2(z), y: l, f: p.smF }); this.later(.2, () => { if (!(p.sm > 0)) return; this.crush21(p, x, z, l, 2.15, 7.5, 2.6, 1); }); },
  crush21(p, x, z, l, r, d, kb, st) { this.pn = null; for (const e of this.en.slice()) { if (e.hp <= 0 || e.st === 8 || e.ctl || !(e.lv === l || lvR(l, e) && Math.abs(Math.abs(e.z) - W) < 1.1 || l === 2 && !e.lv && st)) continue; const X = ex(e, x), q = hyp(X - x, e.z - z); if (q > r + e.r) continue; this.hurt(e, d * K_(p), p, q > .1 ? Math.atan2(e.z - z, X - x) : R() * 6.28, kb, 2); if (st && e.hp > 0 && e.st !== 12 && !BOSS.has(e.t) && !MINI.has(e.t)) { e.st = 4; e.stun = .7; } } if (!l) this.hitObj(x, z, r, d * K_(p)); },
  ult21(p, dt) {
    if (p.shC > 0) p.shC -= dt; if (p.nk > 0 && ((p.nkT -= dt) <= 0 || p.down || p.dead)) p.nk = 0; if (!(p.sm > 0)) return; p.smC = Math.max(0, (p.smC || 0) - dt); p.inv = Math.max(p.inv, .25); p.mg = null; if (p.hold) this.dropPart(p); p.sm -= dt;
    const dx = p.x - (p.sx21 ?? p.x), dz = p.z - (p.sz21 ?? p.z), d = hyp(dx, dz); p.sx21 = p.x; p.sz21 = p.z; if (d < 2) p.sd21 = (p.sd21 || 0) + d; if (p.sd21 > 1.25) { p.sd21 = 0; const s = p.sf21 = p.sf21 === 1 ? -1 : 1, a = Math.atan2(dz, dx); this.crush21(p, p.x + Math.cos(a) * .7 - Math.sin(a) * .7 * s, p.z + Math.sin(a) * .7 + Math.cos(a) * .7 * s, p.lv, 1.15, 3.4, .8, 0); }
    if (p.sm <= 0 || p.down || p.dead) { p.sm = 0; p.inv = Math.max(p.inv, 1.1); this.ev({ t: 'smX21', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv }); this.crush21(p, p.x, p.z, p.lv, 3.7, 10, 4.4, 1); }
  },
};
