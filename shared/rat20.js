// Шпилька верхом на враге: десять секунд, вдвое больше здоровья, атаки ровно такие, как у самого врага. Медведь в это время ходит и дерётся сам. Подмешивается в Sim.
import { BOSS, MINI, T, E, lv } from './data.js'; import { W, rear, pushOut, moveIn, moveRoof, carX, carC, roofX, roofFrom, nearGap, gapX, panelsOf, TREE } from './train.js'; import { ex } from './use.js'; import { HALF, bound, collide, pushSite, outZ } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), big = q => BOSS.has(q.t) || MINI.has(q.t);
export const JT = 10, JBACK = 6;   // сколько секунд сидит на враге и сколько потом отдыхает
// первая атака на ЛКМ, вторая, если она есть у самого врага, на ПКМ
export const JK20 = { [T.elf]: ['hit'], [T.snowman]: ['snow'], [T.ginger]: ['slam'], [T.mimic]: ['hit'], [T.deer]: ['ram'], [T.head]: ['hit'], [T.wolf]: ['hit'], [T.jack]: ['hit'], [T.treem]: ['slam'], [T.frost]: ['hit'], [T.fuse]: ['blow'], [T.mishka]: ['hug'], [T.fokus]: ['swap', 'blink'], [T.kolya]: ['song'], [T.pauk]: ['hit', 'web'] };
export const R20 = {
  jon20(p, b) { b.ctl = p; b.mh20 ??= b.mhp; b.mhp = b.mh20 * 2; b.hp = b.mhp; Object.assign(b, { st: 0, frz: 0, kx: 0, kz: 0, vx: 0, vz: 0, pull: 0, load: 0, cT: .15, cM: 1, bT: .15, bM: 1, at: null, rm: null, vl: null, wl: 0, s2: 0 }); p.jx = p.jz = 0; p.ja = p.a; p.jk = b; p.jT = .5; p.jl = JT; p.vx = p.vz = 0; },
  joff20(e) { e.mhp = e.mh20 || e.mhp; e.mh20 = undefined; e.hp = Math.min(e.hp, e.mhp); e.at = e.rm = e.vl = null; },
  pow20(e, p) { const D = E[e.t]; return (1.3 + D.td * 1.5 + D.dmg) * (1 + .2 * lv(p, 'dmg')) * (1 + .4 * lv(p, 'rat')); },   // сила удара от самого врага: эльф щиплет, громила крушит
  near20(e, r, x = e.x, z = e.z) { return this.en.filter(q => q !== e && q.hp > 0 && !q.ctl && q.st !== 8 && (q.lv === e.lv || q.st === 7) && hyp(ex(q, x) - x, q.z - z) < r + q.r); },
  // нажатие: враг замахивается, как обычно, только чуть проворнее
  jact20(p, m, i) {
    const e = p.jk, k = e && JK20[e.t]?.[i]; if (!k || e.at || e.rm || e.vl || (i ? e.bT : e.cT) > 0) return; const D = E[e.t], a = +m.a || 0, w = k === 'blink' ? .05 : D.wind * .6, c = Math.max(.4, k === 'blow' ? 1 : D.cd * (i ? .6 : .34)); if (i) { e.bT = c + w; e.bM = c + w; } else { e.cT = c + w; e.cM = c + w; }
    e.at = { k, a, d: cl(+m.d || 5, 1, 12), t: w }; e.a = a; if (k === 'song') this.ev({ t: 'sing11', i: e.id, d: w }); if (k === 'blow') this.ev({ t: 'lit', i: e.id });
  },
  jhit20(e, p) {
    const { k, a, d } = e.at, w = this.pow20(e, p), D = E[e.t], c = Math.cos(a), s = Math.sin(a), n = this.train.cars.length, at = q => Math.atan2(q.z - e.z, ex(q, e.x) - e.x), cone = (r, f) => this.near20(e, r).filter(q => Math.abs(angd(at(q), a)) < f); e.at = null; e.st = 2; e.s2 = .22;
    const aim = r => { const X = e.x + c * d, Z = e.z + s * d; let b = null, bd = 3.2; for (const q of this.near20(e, r)) if (!big(q)) { const f = hyp(ex(q, X) - X, q.z - Z); if (f < bd) { bd = f; b = q; } } return b; }, ev = (x, z, r) => this.ev({ t: 'trk14', n: p.n, i: e.id, k, x: r1(x), z: r1(z), x0: r1(e.x), z0: r1(e.z), y: e.lv, a: r2(a), r });
    if (k === 'hit') { const L = cone(Math.max(1.5, D.reach + .55), 1.3); this.ev({ t: 'cuff13', i: e.id, x: r1(e.x + c * 1.2), z: r1(e.z + s * 1.2), y: e.lv, h: L.length }); for (const q of L) this.hurt(q, w, p, at(q), 2, 0); return this.hitObj(e.x, e.z, 1.8, w); }
    if (k === 'slam') { const x = e.x + c * 1.1, z = e.z + s * 1.1; ev(x, z, 2); for (const q of this.near20(e, 1.95, x, z)) this.hurt(q, w * 1.15, p, at(q), 3, 3); return this.hitObj(x, z, 1.6, w); }
    if (k === 'snow' || k === 'web') { this.pr.push({ id: this.id(), k: k === 'web' ? 26 : 0, x: e.x + c * .8, z: e.z + s * .8, a, v: k === 'web' ? 11 : 12.5, T: 1.15, td: 0, lv: e.lv, fr: p, dm: k === 'web' ? w * .5 : w }); if (k === 'web') this.ev({ t: 'spit11', i: e.id }); return; }
    if (k === 'ram') { e.rm = { a, t: .8, h: new Set() }; e.s2 = 0; return this.ev({ t: 'charge', i: e.id }); }
    if (k === 'blow') { const x = e.x, z = e.z, l = e.lv; ev(x, z, 4); this.free13(e); this.kill(e, p, a, 2, 9); return this.later(.02, () => { this.pn = null; this.area(x, z, 4, 11 * (1 + .2 * lv(p, 'dmg')), p, 4, 3, l); }); }
    if (k === 'hug') { const q = cone(2.4, 1.3).sort((A, B) => hyp(A.x - e.x, A.z - e.z) - hyp(B.x - e.x, B.z - e.z))[0]; this.ev({ t: 'cuff13', i: e.id, x: r1(e.x + c * 1.4), z: r1(e.z + s * 1.4), y: e.lv, h: q ? 1 : 0 }); if (q) { this.hurt(q, w * 1.6, p, a, .5, 0); if (q.hp > 0 && !big(q)) { q.st = 4; q.stun = 2; this.ev({ t: 'dizzy', i: q.id }); } } return; }
    if (k === 'swap') { const q = aim(11); if (!q) return this.ev({ t: 'fizz', i: e.id }); const x = q.x, z = q.z; q.x = e.x; q.z = e.z; e.x = x; e.z = z; ev(q.x, q.z, 1.4); this.hurt(q, w, p, a, 0, 3); if (q.hp > 0) { q.st = 4; q.stun = 1.6; this.ev({ t: 'dizzy', i: q.id }); } return; }
    if (k === 'blink') { const x0 = e.x, z0 = e.z, X = cl(e.x + c * Math.min(d, 5), rear(n) - 10, 23), Z = e.z + s * Math.min(d, 5); if (e.lv === 1) moveIn(e, X, cl(Z, -1.7, 1.7), this.train.cars, true, 1); else if (e.lv === 2) { e.x = roofX(e.x, cl(X, rear(n) + .3, carX(roofFrom(this.train.cars)).x1 - .3)); e.z = cl(Z, -1.9, 1.9); } else { const o = { x: X, z: Z }; pushOut(o, .5, n); bound(this.zn, o, .5); e.x = o.x; e.z = o.z; } e.s2 = 0; return this.ev({ t: 'blink', i: e.id, x: r1(x0), z: r1(z0), x1: r1(e.x), z1: r1(e.z), y: e.lv }); }
    if (k === 'song') { ev(e.x, e.z, 6); for (const q of this.up()) if (hyp(q.x - e.x, q.z - e.z) < 7) q.inv = Math.max(q.inv, 1.6); }   // поёт для своих: удары по друзьям рядом полторы секунды не проходят
  },
  // снежок и паутина, пущенные крысой: летят во врагов, поезд не ломают
  fr20(q, dt) {
    q.T -= dt; q.x += Math.cos(q.a) * q.v * dt; q.z += Math.sin(q.a) * q.v * dt; let dead = q.T <= 0 || outZ(this.zn, q.x, q.z, 2) || q.lv === 1 && Math.abs(q.z) > W + .1 || !q.lv && Math.abs(q.z) < W && q.x < 6.5 && q.x > rear(this.train.cars.length);
    if (!dead) for (const e of this.en) if (e.hp > 0 && !e.ctl && e.st !== 8 && (e.lv === q.lv || e.st === 7) && hyp(ex(e, q.x) - q.x, e.z - q.z) < .45 + e.r) { this.hurt(e, q.dm, q.fr, q.a, 1.4, 0); if (q.k === 26 && e.hp > 0 && !big(e)) { e.st = 4; e.stun = 1.9; this.ev({ t: 'dizzy', i: e.id }); } dead = true; break; }
    if (!dead && !q.lv) this.hitObj(q.x, q.z, .3, q.dm * 4 * dt); if (dead) { this.ev({ t: 'pop', x: r1(q.x), z: r1(q.z), k: q.k, y: q.lv }); this.pr.splice(this.pr.indexOf(q), 1); } return true;
  },
  // враг под седлом бежит, куда жмёт игрок. На поезд заходит через площадку, эльф лезет и через борт, остальные через пролом
  jrun20(e, dt) {
    const p = e.ctl, C = this.train.cars, n = C.length, D = E[e.t]; if (p.down || p.dead || !p.on || p.jk !== e || this.phase === 'station' || this.phase === 'lobby') return this.free13(e); if ((p.jl -= dt) <= 0) return this.free13(e);
    e.cT = Math.max(0, e.cT - dt); e.bT = Math.max(0, e.bT - dt); if (e.vl) { const v = e.vl; v.t -= dt; const k = 1 - Math.max(0, v.t) / .46; e.st = 10; e.x += (v.x - e.x) * Math.min(1, dt * 9); e.z = v.s * (W + .42 + (1.5 - W - .42) * k); e.a = v.s > 0 ? -1.57 : 1.57; if (v.t <= 0) { e.vl = null; e.st = 0; } return; }
    let vx = p.jx || 0, vz = p.jz || 0, v = Math.max(4.4, D.sp * 1.5); const q = hyp(vx, vz), r = e.rm; if (q > 1) { vx /= q; vz /= q; } if (r) { vx = Math.cos(r.a); vz = Math.sin(r.a); v = 12.5; } else if (e.at) v *= e.at.k === 'hug' && e.at.t < .2 ? 1.5 : .3;
    e.vx = (e.vx || 0) + (vx * v - (e.vx || 0)) * Math.min(1, dt * (r ? 30 : 12)); e.vz = (e.vz || 0) + (vz * v - (e.vz || 0)) * Math.min(1, dt * (r ? 30 : 12)); const x = e.x + e.vx * dt, z = e.z + e.vz * dt;
    if (e.lv === 1) e.lv = moveIn(e, x, z, C, this.moving, 1); else if (e.lv === 2) { const N = nearGap(e.x, n); if (q > .5 && Math.abs(vz) > .7 && N[1] < .8 && !r) e.lv = 1, e.x = gapX(N[0]), e.z = 0; else { const l = moveRoof(e, x, z, C, this.moving); e.lv = l; } }
    else { const o = { x: cl(x, rear(n) - 12, 24), z }, z0 = o.z; if (pushOut(o, .45, n, true)) { e.lv = 1; e.x = gapX(nearGap(o.x, n)[0]); e.z = cl(o.z, -1.6, 1.6); } else { const hit = Math.abs(o.z) - Math.abs(z0) > .001 && Math.abs(vz) > .5; collide(this.seed, this.train.S, o, .4); pushSite(this.zn, o, .4); bound(this.zn, o, .4); e.x = o.x; e.z = o.z; e.wl = hit && !r ? (e.wl || 0) + dt : 0; if (e.wl > .22) { const i = this.near(e.x, Math.sign(e.z) || 1), P = panelsOf(C)[i]; if (P?.c && Math.abs(P.x - e.x) < 1.9 && (e.t === T.elf || this.train.pan[i].hp <= 0)) { e.wl = 0; e.vl = { t: .46, x: P.x, s: P.s }; e.lv = 1; e.vx = e.vz = 0; this.ev({ t: 'vault', i: e.id }); return; } } } }
    if (r) { r.t -= dt; e.st = 3; e.a = r.a; for (const o of this.near20(e, 1.3)) if (!r.h.has(o)) { r.h.add(o); this.hurt(o, this.pow20(e, p) * 1.2, p, r.a, 4, 0); if (o.hp > 0 && !big(o)) { o.st = 4; o.stun = .8; } } this.hitObj(e.x, e.z, 1, this.pow20(e, p) * 3 * dt); if (r.t <= 0) { e.rm = null; e.vx *= .3; e.vz *= .3; } return; }
    const f = e.at ? e.at.a : e.s2 > 0 || q < .2 ? p.ja : Math.atan2(vz, vx); e.a += angd(f, e.a) * Math.min(1, dt * 14); if (e.at) { e.st = 1; if ((e.at.t -= dt) <= 0) this.jhit20(e, p); return; } e.s2 = Math.max(0, (e.s2 || 0) - dt); e.st = e.s2 > 0 ? 2 : 0;
  },
  // медведь сам по себе: идёт к ближнему врагу и бьёт лапой; рядом никого нет, держится поближе к Шпильке, в поезд и из поезда ходит через площадки
  bot20(p, s, dt) {
    const C = this.train.cars, n = C.length, J = p.jk, mv = this.moving; let b = null, bd = 10; for (const e of this.en) if (!e.ctl && e.hp > 0 && e.st !== 8 && e.st !== 5 && !e.wt && (e.lv === p.lv || e.st === 7 && hyp(ex(e, p.x) - p.x, e.z - p.z) < 4)) { const d = hyp(ex(e, p.x) - p.x, e.z - p.z) - e.r; if (d < bd) { bd = d; b = e; } }
    let gx = p.x, gz = p.z, go = 0; const [g, gd] = nearGap(J.lv === p.lv ? p.x : J.x, n), X = gapX(g), out = p.lv === 0;
    if (b && (b.st !== 7 || bd < s.range)) { gx = ex(b, p.x); gz = b.z; go = bd > s.range * .7 ? 1 : 0; }
    else if (J.lv === p.lv || p.lv === 2 || J.lv === 2) { if (Math.abs(J.x - p.x) > 4.5 || out && hyp(J.x - p.x, J.z - p.z) > 4.5) { gx = J.x; gz = out ? J.z : 0; go = 1; } }
    else if (out) { const sd = Math.sign(p.z || 1); go = 1; if (Math.abs(p.x - X) > .35) { gx = X; gz = sd * Math.max(W + .9, Math.min(Math.abs(p.z), W + 2)); } else { gx = X; gz = 0; } }
    else if (!mv) { go = 1; gx = X; gz = Math.abs(p.x - X) > .3 ? 0 : (Math.sign(J.z) || 1) * (W + 1.4); }
    if (!go && !b && J.lv === p.lv && Math.abs(J.x - p.x) < 1.7 && Math.abs(J.z - p.z) < 1.5) { go = 1; gx = p.x + (p.x >= J.x ? 2 : -2); gz = p.z; }   // не топчется там же, где Шпилька
    if (p.lv === 1 && Math.abs(p.x - TREE.x) < 2.7 && Math.abs(gx - TREE.x) > 1.4) gz = (p.z >= 0 ? 1 : -1) * 1.62; else if (p.lv === 1 && Math.abs(gx - p.x) > 1.6 && nearGap(p.x, n)[1] < 1.5) gz = 0;
    let a = Math.atan2(gz - p.z, gx - p.x); if (go) { if ((p.k20 = (p.k20 || 0) + dt) > .6) { if (hyp(p.x - (p.o20 ?? 1e9), p.z - (p.q20 || 0)) < .3) { p.y20 = .6; p.w20 = R() < .5 ? 1.3 : -1.3; } p.k20 = 0; p.o20 = p.x; p.q20 = p.z; } if (p.y20 > 0) { p.y20 -= dt; a += p.w20; } }   // упёрся: обходит боком
    if (go) { const v = s.speed * .82 * dt, x = p.x + Math.cos(a) * v, z = p.z + Math.sin(a) * v; if (p.lv === 1) p.lv = moveIn(p, x, z, C, mv); else if (p.lv === 2) p.lv = moveRoof(p, x, cl(z, -1.9, 1.9), C, true); else { p.x = cl(x, rear(n) - 12, 24); p.z = z; if (pushOut(p, .45, n, true)) p.lv = 1; else { collide(this.seed, this.train.S, p, .45); pushSite(this.zn, p, .45); bound(this.zn, p); } } }
    p.mv = !!go; p.vx = p.vz = 0; const f = b ? Math.atan2(b.z - p.z, ex(b, p.x) - p.x) : go ? a : p.a; p.a += angd(f, p.a) * Math.min(1, dt * 9);
    if ((p.jT -= dt) <= 0 && b && bd < s.range + .2 && !(p.grb)) { p.jT = .75; const A = Math.atan2(b.z - p.z, ex(b, p.x) - p.x); this.ev({ t: 'paw13', n: p.n, a: r2(A) }); this.pn = null; for (const e of this.en.slice()) if (!e.ctl && e.hp > 0 && e.st !== 8 && (e.lv === p.lv || e.st === 7)) { const q = Math.atan2(e.z - p.z, ex(e, p.x) - p.x); if (hyp(ex(e, p.x) - p.x, e.z - p.z) < s.range + e.r + .2 && Math.abs(angd(q, A)) < 1.2) this.hurt(e, s.dmg, p, q, 1.6, 0); } }
  },
};
