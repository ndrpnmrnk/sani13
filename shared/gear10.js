// Версия 8.4: один карман, предметы лежат на земле, узлы поезда с выбором пути. Подмешивается в Sim.
import { has13 } from './eq13.js'; import { T, E, BOSS, MINI, FLY, ITEMS, MODS, SLOTS, CARMODS, nutK, openAt } from './data.js'; import { W, LOCO, carC, carX, rear, closed, free31 } from './train.js'; import { fitZ } from './route.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => +x.toFixed(1), pick = a => a[R() * a.length | 0];
export const IL = Object.keys(ITEMS), itA = k => (IL.indexOf(k) - 6) * .5, itK = a => IL[Math.round(a / .5) + 6];   // номер предмета едет в угле снаряда
export const I10 = {
  // ---------- предметы на земле ----------
  luck(k0) { const L = IL.filter(k => openAt('item', k, this.lvl) && k !== k0); return pick(L); },
  drop10(k, x, z, l, fx = x, fz = z) {
    if (!l) { const o = fitZ(this.zn, x, z); z = o; if (Math.abs(z) < W + .7 && x > rear(this.train.cars.length) - 1 && x < 8) z = (z < 0 ? -1 : 1) * (W + 1.1); } else [x, z] = free31(x, z, l, this.train.cars);
    const L = this.pr.filter(q => q.k === 21); if (L.length > 7) this.pr.splice(this.pr.indexOf(L[0]), 1); const q = { id: this.id(), k: 21, it: k, a: itA(k), x, z, v: 0, T: 10, lv: l, nw: .7 }; this.pr.push(q); this.ev({ t: 'drop10', id: q.id, k, x: r1(x), z: r1(z), y: l, fx: r1(fx), fz: r1(fz) }); return q;
  },
  // награда: по вещи на каждого, рядом с игроками, а не сразу в карман
  gift10(n, x, z, l) { const U = this.up(), p = U[0]; for (let i = 0; i < n; i++) { const q = U[i % Math.max(1, U.length)] || p, on = q && (this.moving || x === undefined || Math.abs(x - q.x) > 9), X = on ? q.x + (i % 2 ? 1 : -1) * 1.1 : x + (i - (n - 1) / 2) * 1.1, Z = on ? q.z : z; if (X === undefined) return; this.drop10(this.luck(), X, Z ?? 0, on ? q.lv : l || 0, x ?? X, z ?? Z); } },
  put10(p, k) { if (p.item && !p.item2 && has13(p, 'bag')) { p.item2 = k; this.ev({ t: 'loot8', n: p.n, o: k, x: r1(p.x), z: r1(p.z), y: p.lv }); } else if (!p.item) { p.item = k; this.ev({ t: 'loot8', n: p.n, o: k, x: r1(p.x), z: r1(p.z), y: p.lv }); } else this.drop10(k, p.x + Math.cos(p.a) * 1.1, p.z + Math.sin(p.a) * 1.1, p.lv, p.x, p.z); },
  near10(p, r) { let b = null, bd = r; for (const q of this.pr) if (q.k === 21 && q.lv === p.lv && !(q.nw > 0)) { const d = hyp(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b; },
  swap10(p) { const q = this.near10(p, 1.7); if (!q) return; this.pr.splice(this.pr.indexOf(q), 1); if (p.item && !p.item2 && has13(p, 'bag')) { p.item2 = q.it; this.ev({ t: 'loot8', n: p.n, o: q.it, x: r1(p.x), z: r1(p.z), y: p.lv }); return; } const o = p.item; p.item = q.it; if (o) this.drop10(o, q.x, q.z, p.lv, p.x, p.z); this.ev({ t: 'loot8', n: p.n, o: q.it, x: r1(p.x), z: r1(p.z), y: p.lv }); },
  loot10(e, p, l) { this.itN = (this.itN || 0) + 1; if (!p || this.itT > this.time || !l && this.moving || this.phase === 'tut' || BOSS.has(e.t) || MINI.has(e.t)) return; if (R() < .008 + Math.max(0, this.itN - 18) * .0016) { this.itN = 0; this.itT = this.time + 24; this.drop10(this.luck(), e.x, e.z, l); } },
  // оберег в кармане ломается вместо героя
  save10(p) { if (p.item !== 'obereg' && p.item2 !== 'obereg') return false; if (p.item === 'obereg') p.item = null; else p.item2 = null; p.hp = Math.min(p.maxhp, 3); p.inv = 2.6; this.ev({ t: 'ward', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv }); this.pn = null; this.area(p.x, p.z, 4.5, 4, p, 4, 3, p.lv, e => { if (!BOSS.has(e.t)) { e.st = 4; e.stun = 1.6; } }); return true; },
  use10(p, k, a, x, z) {
    if (k === 'cocoa') { p.hp = Math.min(p.maxhp, p.hp + 1.5); p.bz = 5; this.ev({ t: 'drink', n: p.n }); this.ev({ t: 'heal', n: p.n }); return true; }
    if (k === 'pirog') { this.ev({ t: 'pirog', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv }); for (const q of this.act()) { if (q.dead) continue; if (q.down) this.rise(q, 2); else q.hp = Math.min(q.maxhp, q.hp + 2); this.ev({ t: 'heal', n: q.n }); } return true; }
    if (k === 'snowy') { this.tur.push({ id: this.id(), sn: 1, x: p.x + Math.cos(a) * 1.1, z: p.lv ? cl(p.z + Math.sin(a) * 1.1, -1.8, 1.8) : fitZ(this.zn, p.x, p.z + Math.sin(a) * 1.1), lv: p.lv, T: 22, cd: .5, a, p }); this.ev({ t: 'snowy', x: r1(p.x + Math.cos(a) * 1.1), z: r1(p.z + Math.sin(a) * 1.1), y: p.lv }); return true; }
    if (k === 'battr') {
      const X = p.x + Math.cos(a) * .9, Z = p.z + Math.sin(a) * .9, l = p.lv; this.ev({ t: 'battr', x: r1(X), z: r1(Z), y: l }); const q = { x: X }; this.fx.push({ k: 'none', T: 6, t: 0, x: X, z: Z, l, own: q });
      for (let i = 0; i < 12; i++) this.later(.5 + i * .3, () => { const L = this.en.filter(e => e.st !== 5 && e.st !== 8 && e.hp > 0 && hyp(ex(e, X) - X, e.z - Z) < 13), e = L.length ? L.sort((u, v) => hyp(ex(u, X) - X, u.z - Z) - hyp(ex(v, X) - X, v.z - Z))[R() * Math.min(5, L.length) | 0] : null, tx = e ? ex(e, X) : X + (R() - .5) * 9, tz = e ? e.z : Z + (R() - .5) * 8, y = e ? e.lv : l; this.ev({ t: 'sal', x: r1(tx), z: r1(tz), l: Math.min(2, y), d: .42, i }); this.later(.42, () => { const hx = e && e.hp > 0 ? ex(e, X) : tx, hz = e && e.hp > 0 ? e.z : tz; this.ev({ t: 'boom', x: r1(hx), z: r1(hz), r: 2.2, y: Math.min(2, y), s: 2 }); this.pn = null; this.area(hx, hz, 2.3, 5, p, 2, 3, Math.min(2, y)); if (e && e.lv === 3 && e.hp > 0) this.hurt(e, 5, p, 0, 1, 1); }); }); return true;
    }
    return false;
  },
  // ---------- узлы поезда ----------
  mods10(dt) {
    const t = this.train, m = t.mods, n = t.cars.length, V = this.md10 ||= { mort: 3, girl: 1, pila: 0, bur: 4, mina: 2, ram: 0 }, live = e => e.hp > 0 && e.st !== 5 && e.st !== 8 && !(e.wt); if (this.cut > 0) return;
    if (m.mort && (V.mort -= dt) <= 0) { let b = null, bk = 0; for (const e of this.en) if (live(e) && e.lv !== 1 && e.x > rear(n) - 9 && e.x < 17) { let k = BOSS.has(e.t) ? 4 : 1; for (const q of this.en) if (q !== e && q.lv === e.lv && hyp(q.x - e.x, q.z - e.z) < 3) k++; if (k > bk) { bk = k; b = e; } } V.mort = b ? 7.5 - 2 * m.mort : 1; if (b) { const l = Math.min(2, b.lv); this.ev({ t: 'mort10', x: r1(ex(b, -12)), z: r1(b.z), y: l, id: b.id }); let X = b.x, Z = b.z; this.later(.95, () => { if (b.hp > 0) { X = ex(b, b.x); Z = b.z; } this.ev({ t: 'boom', x: r1(X), z: r1(Z), r: 3.1, y: l, s: 2 }); this.pn = null; this.area(X, Z, 3.1, 5 + 2.5 * m.mort, null, 3, 3, l); }); } }
    if (m.girl && (V.girl -= dt) <= 0) { V.girl = .9; const L = this.en.filter(e => live(e) && (e.lv === 2 || e.lv === 3 && Math.abs(e.z) < 2.6 && e.x > rear(n) && e.x < 6)).slice(0, 2 + 2 * m.girl); for (const e of L) { this.hurt(e, 1.1 * m.girl, null, 0, 0, 1); if (!BOSS.has(e.t) && e.hp > 0 && e.lv === 2) { e.st = 4; e.stun = .45; } this.ev({ t: 'girl', x: r1(e.x), z: r1(e.z), y: Math.min(2, e.lv) }); } }
    if (m.pila && (V.pila -= dt) <= 0) { V.pila = .45; for (const e of this.en.slice()) if (live(e) && e.lv === 0 && Math.abs(e.z) < W + 1.25 && e.x < 6 && e.x > rear(n)) { this.hurt(e, .7 * m.pila, null, e.z > 0 ? 1.57 : -1.57, .5, 0); if (R() < .5) this.ev({ t: 'saw', x: r1(e.x), z: r1(e.z) }); } }
    if (m.bur && (V.bur -= dt) <= 0) { const L = this.en.filter(e => live(e) && e.lv === 0 && Math.abs(e.z) < 6.5 && e.x < 13 && e.x > rear(n) - 2); if (L.length < 2) V.bur = .5; else { V.bur = 10 - 2.5 * m.bur; this.ev({ t: 'bur' }); this.later(.35, () => { for (const e of L) if (e.hp > 0) { this.hurt(e, 1.6 + 1.6 * m.bur, null, e.z > 0 ? 1.57 : -1.57, 1.5, 1); if (e.hp > 0) e.frz = Math.max(e.frz || 0, BOSS.has(e.t) ? .3 : 1.4); } }); } }
    if (m.mina && (V.mina -= dt) <= 0) { V.mina = 6.6 - 1.8 * m.mina; if (this.pr.filter(q => q.k === 23).length < 8) { const s = (V.sd = -(V.sd || 1)); this.pr.push({ id: this.id(), k: 23, x: this.moving ? 7 : -30 + R() * 34, z: s * (3.7 + R() * 2.2), a: R() * 6.2 - 3.1, v: 0, T: 24, lv: 0 }); } }
    if (m.ram && this.moving && (V.ram -= dt) <= 0) { V.ram = .25; for (const e of this.en.slice()) if (live(e) && e.lv === 0 && Math.abs(e.z) < 2.9 && e.x > 5.4 && e.x < 9.4) this.hurt(e, 3 * m.ram, null, e.z > 0 ? 1.2 : -1.2, 3, 3); }
  },
  mine10(q) { for (const e of this.en) if (e.lv === 0 && e.hp > 0 && e.st !== 5 && e.st !== 8 && !e.wt && hyp(ex(e, q.x) - q.x, e.z - q.z) < 1.05 + E[e.t].r * .5) { this.ev({ t: 'boom', x: r1(q.x), z: r1(q.z), r: 2.4, y: 0, s: 2 }); this.pn = null; this.area(q.x, q.z, 2.5, 4 + 2 * (this.train.mods.mina || 1), null, 2, 3, 0); return true; } return false; },
  // мастерская: ровно три разных улучшения за визит — узел поезда, вагон и что попадётся. Второй путь узла закрыт, если первый уже стоит
  offer10(n, cost) {
    const t = this.train, m = t.mods, mix = a => a.sort(() => R() - .5), last = this.lastO || [], fresh = a => mix(a).sort((x, y) => last.includes(x) - last.includes(y));   // прошлые предложения попадаются в последнюю очередь
    const node = fresh(Object.values(SLOTS).flatMap(a => { const h = a.find(k => m[k] > 0), L = h ? (m[h] < MODS[h].max ? [h] : []) : a.filter(k => openAt('mod', k, this.lvl) && (k !== 'cool' || t.cars.includes('gun'))); return L.length ? [pick(L)] : []; }));
    const car = fresh(CARMODS.filter(k => (m[k] || 0) < MODS[k].max && t.cars.includes(MODS[k].car))), etc = [...((m.bunker || 0) < MODS.bunker.max ? ['bunker'] : []), ...(t.hp < t.max * .7 ? ['fix'] : [])];
    const K = [node[0], car[0]].filter(Boolean), rest = [...fresh([...node.slice(1), ...car.slice(1), ...etc])]; if (t.hp < t.max * .45) K.push('fix'); for (const k of rest) if (K.length < 3 && !K.includes(k)) K.push(k); this.lastO = K; return mix(K).map(k => ({ k, c: k === 'fix' ? cost(k, 36) : cost(k), paid: 0 }));
  },
};
