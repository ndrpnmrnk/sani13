// Карты 9.5: азарт, жар топки, оглушение, вторые и третьи личные карты героев, их сплавы. Подмешивается в Sim
import { BOSS, MINI, T, lv } from './data.js'; import { W } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, big = e => BOSS.has(e.t) || MINI.has(e.t), low = p => p.hp < p.maxhp * .34, K_ = p => 1 + .2 * lv(p, 'dmg');
export const P18 = {
  // ---------- сила удара: прибавки складываются, а не перемножаются ----------
  mul18(p, e) {
    if (!p.up) return 1; let k = 1, l; if ((l = lv(p, 'first')) && e.hp > e.mhp * .85) k += .35 * l; if ((l = lv(p, 'big')) && big(e)) k += .18 * l; if ((l = lv(p, 'edge')) && low(p)) k += [0, .35, .65][l]; if (p.hot18 > this.time) k += p.hk18;
    if (p.rg18 && p.rgT18 > this.time) k += .03 * p.rg18; if (p.pr18 > 0 && lv(p, 'pres')) k += [0, .3, .55][lv(p, 'pres')] * p.pr18; if (p.mr18 > this.time) k += p.mk18; if (p.sl18) k += .1 * p.sl18; return k;
  },
  rag18(p) { const m = [0, 8, 14][lv(p, 'rage')]; return m && p.rgT18 > this.time ? (p.rg18 || 0) / m : 0; },
  // насколько слабее ранят
  def18(p) {
    let k = 1; if (lv(p, 'x_wave')) k *= 1 - .3 * this.rag18(p); if (p.mr18 > this.time && p.ma18) k *= .67; let c = 0; for (const q of this.tur) if (q.p && !q.sn && q.lv === p.lv && lv(q.p, 'cozy') && hyp(q.x - p.x, q.z - p.z) < 4.2) c = Math.max(c, [0, .18, .32][lv(q.p, 'cozy')]); return k * (1 - c);
  },
  daze18(e, t) { if (e.hp <= 0 || big(e) || e.t === T.lampa || e.st === 8 || e.st === 5 || e.ctl) return false; e.st = 4; e.stun = Math.max(e.stun || 0, t); this.ev({ t: 'dizzy', i: e.id }); return true; },
  // ---------- удар попал ----------
  proc18(p, e, dmg, a, K) {
    const u = p.up || {}; if (u.stun && e.hp > 0 && !(e.dz18 > this.time) && R() < [0, .08, .15][u.stun] * K && this.daze18(e, 1)) { e.dz18 = this.time + 3; if (u.x_shock) this.arc(e, p, 2, dmg * .6 + .6); }
    if (u.x_stoker && p.hot18 > this.time && e.hp > 0 && R() < .6 * K) this.ignite(e, p);
    if (u.drum && p.hero === 'sneg' && !p.mg && this.pk !== undefined && (p.dr18 = (p.dr18 || 0) + 1) >= [0, 14, 9][u.drum]) { p.dr18 = 0; const x = ex(e, p.x), z = e.z, l = e.lv > 2 ? 2 : e.lv; this.ev({ t: 'p18', k: 'hvy', n: p.n, x: r1(x), z: r1(z), y: e.lv, a: r2(a) }); this.quiet9(() => { this.hurt(e, dmg * 3, p, a, 2.6, 1); if (u.x_burst) { this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2, y: l, c: 1, s: 2, n: p.n }); this.pn = null; this.area(x, z, 2.1, 2.6 * K_(p), p, 1.6, 3, l); } }); }
  },
  // ---------- враг погиб ----------
  dead18(e, p) {
    if (big(e)) for (const q of this.act()) if (lv(q, 'y_slayer') && (q.sl18 || 0) < 5) { q.sl18 = (q.sl18 || 0) + 1; this.ev({ t: 'p18', k: 'slay', n: q.n, x: r1(q.x), z: r1(q.z), y: q.lv }); }
    if (!p?.up) return; if (lv(p, 'rage')) { if (!(p.rgT18 > this.time)) p.rg18 = 0; p.rg18 = Math.min([0, 8, 14][lv(p, 'rage')], (p.rg18 || 0) + 1); p.rgT18 = this.time + 5; }
    if (lv(p, 'trib') && (p.tb18 = (p.tb18 || 0) + 1) >= [0, 18, 11][lv(p, 'trib')] && this.emb.length < 40 && (e.lv > 0 || !this.moving)) { p.tb18 = 0; const l = e.lv === 3 ? this.under(e.x, e.z) : e.lv; this.emb.push({ id: this.id(), x: e.x, z: e.z, lv: l, T: 26 }); if (lv(p, 'x_trib')) this.fire9(e.x, e.z, l, p, 1.9, 2.6); }
  },
  // тебя ранили, а здоровья мало: всех рядом отбрасывает
  beast18(p) { if (!lv(p, 'x_beast') || !low(p) || p.bs18 > this.time) return; p.bs18 = this.time + 4; this.ev({ t: 'p18', k: 'ring', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, r: 4 }); this.quiet9(() => { this.pn = null; this.area(p.x, p.z, 4, 5 * K_(p), p, 4, 0, p.lv); }); },
  // ---------- уголь в топку ----------
  feed18(p) {
    const l = lv(p, 'stok'); if (!l) return; const t = lv(p, 'x_stoker') ? 12 : 8; for (const q of lv(p, 'x_warm') ? this.up().filter(q => q === p || q.lv) : [p]) { if (!(q.hot18 > this.time)) this.ev({ t: 'p18', k: 'hot', n: q.n, x: r1(q.x), z: r1(q.z), y: q.lv }); q.hot18 = this.time + t; q.hk18 = Math.max(q === p ? 0 : .2, .2 * l); }
    if (lv(p, 'y_hell') && !(p.hl18 > this.time)) { p.hl18 = this.time + 1.2; for (const s of [1, -1]) for (let i = 0; i < 5; i++) this.later(.05 + i * .07, () => this.fire9(1 - i * 5.4, s * (W + 1.5), 0, p, 1.7, 2.6)); }
  },
  keep18(p, k) { if (lv(p, 'x_smug')) { this.gain(8); this.ev({ t: 'gold', x: r1(p.x), z: r1(p.z), g: 8 }); } const l = lv(p, 'keep'); if (l && R() < [0, .25, .45][l]) { p.item = k; this.ev({ t: 'p18', k: 'keep', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv }); } },
  // ---------- личные карты: каждый энный удар ----------
  atk18(p, a, s, dmg, hits) {
    const u = p.up || {}, h = p.hero, n = k => (p.n18 = (p.n18 || 0) + 1) % k === 0, ring = (k, r, d, f, kb = 1.4) => { this.ev({ t: 'p18', k, n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, r: r1(r), a: r2(a) }); this.quiet9(() => { this.pn = null; this.area(p.x, p.z, r, d, p, kb, 0, p.lv, f); }); };
    if (h === 'samo') { const g = this.time - (p.pa18 ?? -9); p.pa18 = this.time; p.pr18 = g < .35 ? Math.min(1, (p.pr18 || 0) + g / 3) : 0; if (u.x_kettle && p.pr18 >= 1 && !(p.kt18 > this.time)) { p.kt18 = this.time + 2; const [x, z, l] = this.aimAt(p, a, 3.4); this.ev({ t: 'react', k: 0, x: r1(x), z: r1(z), y: l, n: p.n, q: 1 }); this.quiet9(() => { this.pn = null; this.area(x, z, 2.6, 5 * K_(p), p, 1.8, 3, l); }); } }
    if (h === 'klaus' && u.axe3 && n(3)) ring('axe', s.range + .2, dmg * [0, .8, 1.3][u.axe3], u.x_lumber ? e => { if (!big(e) && e.hp < e.mhp * .34) e.hp = Math.min(e.hp, .01); } : null);
    if (h === 'nut' && u.quake && n(4)) { const l = p.lv, x0 = p.x, z0 = p.z, w = new Set(); this.ev({ t: 'p18', k: 'wave', n: p.n, x: r1(x0), z: r1(z0), y: l, a: r2(a) }); for (let i = 0; i < 5; i++) this.later(.04 + i * .07, () => { const d = 1.6 + i * 1.5, x = x0 + Math.cos(a) * d, z = z0 + Math.sin(a) * d; if (l && Math.abs(z) > W) return; this.quiet9(() => { for (const e of this.en.slice()) if (!w.has(e) && e.st !== 8 && (e.lv === l || e.st === 7) && hyp(ex(e, x) - x, e.z - z) < 1.25 + e.r) { w.add(e); this.hurt(e, dmg * [0, .7, 1.2][u.quake], p, a, 2.2, 2); } }); if (u.x_lava && i % 2 === 0) this.fire9(x, z, l, p, 1.2, 2); }); }
    if (h === 'sharm' && u.chord && n([0, 5, 3][u.chord])) { ring('chord', 4.4, dmg * .9, null); if (u.x_organ) { let b = null, bd = 6; for (const e of this.en) { const d = hyp(ex(e, p.x) - p.x, e.z - p.z); if (e.hp > 0 && e.st !== 8 && d < bd && (e.lv === p.lv || e.lv === 3)) { bd = d; b = e; } } if (b) this.arc(b, p, 4, dmg + .4); } }
    if (h === 'murka' && u.danc && n([0, 6, 4][u.danc])) ring('danc', 3.3, dmg * 1.3, u.x_fdanc ? e => this.ignite(e, p) : null, .6);
    if (h === 'mihal' && u.glass && n([0, 5, 3][u.glass])) { this.ev({ t: 'p18', k: 'glass', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, a: r2(a) }); for (let i = 0; i < 5; i++) this.pr.push({ id: this.id(), k: 19, x: p.x + Math.cos(a) * .6, z: p.z + Math.sin(a) * .6, a: a + (i - 2) * .2, v: 15, T: .42, p, lv: p.lv, d: s.dmg * .5, ic: u.x_iceg && (p.ig18 = (p.ig18 || 0) + 1) % 3 === 0 ? 1 : 0 }); }
  },
  claw18(p, L) { const l = lv(p, 'claw'); if (!l || (p.n18 = (p.n18 || 0) + 1) % 3) return; this.ev({ t: 'p18', k: 'claw', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, a: r2(p.a) }); for (const e of L) { if (e.hp <= 0) continue; this.daze18(e, [0, .8, 1.4][l]); if (lv(p, 'x_icec')) this.freeze(e, p, 1.7); } },
  // ---------- умения и ульты ----------
  echo18(p, a) { for (let i = 1; i <= lv(p, 'echo'); i++) this.later(i * 1.1, () => { if (p.down || p.dead) return; this.ev({ t: 'p18', k: 'echo', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, a: r2(a) }); for (const e of this.en.slice()) { const X = ex(e, p.x), d = hyp(X - p.x, e.z - p.z), b = Math.atan2(e.z - p.z, X - p.x) - a; if (e.st === 8 || d > 7.5 + e.r || Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) > .72 || !this.see(p, e)) continue; e.frz = Math.max(e.frz, BOSS.has(e.t) ? .5 : 1.8); this.mark(e, 'ice', p); if (lv(p, 'x_crys')) this.quiet9(() => this.hurt(e, 2.5 * K_(p), p, a, .4, 1)); } }); },
  pop18(p) { const l = lv(p, 'popb'), r = 3.4 + 1 * l + .2 * (p.nv || 0); if (l) this.ev({ t: 'p18', k: 'ring', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, r }); this.pn = null; this.area(p.x, p.z, r, [4, 7, 11][l] * K_(p) * this.nvK23(p), p, 3 + .3 * (p.nv || 0), 3, p.lv); if (lv(p, 'x_jack')) { let b = null, bd = r + 2; for (const e of this.en) { const d = hyp(ex(e, p.x) - p.x, e.z - p.z); if (e.hp > 0 && e.st !== 8 && e.lv === p.lv && d < bd) { bd = d; b = e; } } if (b) this.arc(b, p, 5, 3 * K_(p)); } },
  gifts18(f) { const p = f.p, n = 3 * lv(p, 'gifts'); for (let i = 0; i < n; i++) this.later(.25 + i * .12, () => { const b = i * 2.4 + R() * .6, d = 2.6 + R() * 1.8, x = f.x + Math.cos(b) * d, z = f.l ? cl(f.z + Math.sin(b) * d, -1.9, 1.9) : f.z + Math.sin(b) * d, l = this.on14(x, z, f.l); this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2.2, y: l, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(x, z, 2.3, 6 * K_(p), p, 1.8, 3, l); }); if (lv(p, 'x_coalg')) this.fire9(x, z, l, p, 1.6, 3); }); },
  clus18(p, x, z, l, dmg, c) { const k = lv(p, 'clus'); if (!k || c % [0, 5, 3][k]) return; for (let i = 0; i < 4; i++) { const b = i * 1.571 + R() * .8, d = 1.8 + R() * .7, X = x + Math.cos(b) * d, Z = z + Math.sin(b) * d; this.later(.2 + i * .07, () => { this.quiet9(() => this.pop(X, Z, 1.5, dmg * .45, p, l, 3)); if (lv(p, 'x_spark')) { const e = this.en.find(e => e.hp > 0 && e.lv === l && hyp(ex(e, X) - X, e.z - Z) < 2.4); if (e) this.arc(e, p, 1, dmg * .3 + .5, 4); } }); } },
  // ---------- раз в тик ----------
  // новый заезд: старые отметки времени не должны пережить сброс часов
  zero18() { this.dm18 = this.dc18 = this.rc18 = 0; this.kc18 = 3; for (const p of this.act()) { p.hot18 = p.rgT18 = p.mr18 = p.kt18 = p.bs18 = p.hl18 = 0; p.rg18 = p.sl18 = p.tb18 = p.dr18 = p.n18 = p.pr18 = 0; p.pa18 = -9; p.fr18 = 2; } },
  tick18(p, s, dt) {
    const u = p.up; if (!u) return; const near = r => this.en.filter(e => e.hp > 0 && e.st !== 8 && !e.wt && (e.lv === p.lv || e.lv === 3 || e.st === 7) && hyp(ex(e, p.x) - p.x, e.z - p.z) < r + e.r);
    if (u.x_last && low(p)) { p.aT = Math.max(0, p.aT - dt); p.sT = Math.max(0, (p.sT || 0) - dt); } if (p.pr18 && this.time - (p.pa18 ?? 0) > .4) p.pr18 = 0;
    if (u.x_mboom && p.mid > 0 && (p.mb18 = (p.mb18 || 0) - dt) <= 0) { p.mb18 = .5; const e = near(4.5)[0]; if (e) this.arc(e, p, 3, s.dmg * .7 + .5); }
    if (u.x_scald && (p.sc18 = (p.sc18 || 0) - dt) <= 0) { p.sc18 = 1.4; for (const q of this.tur) if (q.p === p) { const L = this.en.filter(e => e.hp > 0 && e.st !== 8 && e.lv === q.lv && hyp(ex(e, q.x) - q.x, e.z - q.z) < 2.3 + e.r); if (!L.length) continue; this.ev({ t: 'p18', k: 'steam', n: p.n, x: r1(q.x), z: r1(q.z), y: q.lv, r: 2.3 }); this.quiet9(() => { for (const e of L) this.hurt(e, 1.6 * K_(p), p, Math.atan2(e.z - q.z, ex(e, q.x) - q.x), 2.2, 4); }); } }
    if (u.y_front && (p.fr18 = (p.fr18 ?? 2) - dt) <= 0) { const L = near(8); if (!L.length) p.fr18 = .5; else { p.fr18 = 8; this.ev({ t: 'p18', k: 'front', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, r: 6 }); L.slice(0, 8).forEach((e, i) => this.later(i * .08, () => { if (e.hp <= 0) return; this.ev({ t: 'arc', p: [[r1(p.x), r1(p.z), p.lv], [r1(e.x), r1(e.z), e.lv]] }); this.quiet9(() => this.hurt(e, 4 * K_(p), p, 0, .6, 1)); this.mark(e, 'zap', p); })); } }
    if (u.y_wall && this.rag18(p) >= 1 && (p.wl18 = (p.wl18 || 0) - dt) <= 0) { const L = near(3); if (L.length) { p.wl18 = 3; this.ev({ t: 'p18', k: 'ring', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv, r: 3.2 }); this.quiet9(() => { for (const e of L) this.hurt(e, 1.5 * K_(p), p, Math.atan2(e.z - p.z, ex(e, p.x) - p.x), 3.6, 0); }); } }
  },
  // ---------- вещи с барахолки: снежный шар, рында, поливалка, календарь ----------
  dome18(x, z, l) { const v = this.fv('shar'); if (!v || this.phase === 'lobby') return false; if (this.dm18 > this.time) { this.ev({ t: 'shar18', x: r1(x), z: r1(z), y: l, h: 1 }); return true; } if (this.dc18 > this.time) return false; this.dm18 = this.time + 3; this.dc18 = this.time + v; this.ev({ t: 'shar18', x: r1(x), z: r1(z), y: l, d: 3 }); return true; },
  bell18(p) { const v = this.fv('rynda'); if (!v || this.rc18 > this.time) return; this.rc18 = this.time + v; const L = this.en.filter(e => e.hp > 0 && hyp(ex(e, p.x) - p.x, e.z - p.z) < 13); this.ev({ t: 'rynda18', n: p.n, x: r1(p.x), z: r1(p.z), y: p.lv }); for (const e of L) this.daze18(e, 2.2); },
  gear18(dt) {
    const v = this.fv('katok'); if (!v || (this.kc18 = (this.kc18 ?? 3) - dt) > 0) return; const L0 = this.train.cars.length * -11, L = this.en.filter(e => e.hp > 0 && e.lv === 0 && !big(e) && !e.ctl && e.st !== 4 && e.st !== 8 && e.st !== 5 && e.x > L0 && e.x < 9 && Math.abs(e.z) < W + 5.5 && e.t !== T.lampa).sort(() => R() - .5).slice(0, 4);
    if (!L.length) { this.kc18 = .5; return; } this.kc18 = v; this.ev({ t: 'katok18', L: L.map(e => [e.id, r1(e.x), r1(e.z)]) }); for (const e of L) { e.kx = (R() - .5) * 6; e.kz = Math.sign(e.z || 1) * 5; this.daze18(e, 1.5); }
  },
  kal18() {
    const n = this.fv('kalen'); if (!n) return; const U = this.act(), W_ = []; for (let i = 0; i < n; i++) { const r = R(), hurt = U.some(p => p.hp < p.maxhp - .5), k = r < .34 ? 'nut' : r < .56 ? 'coal' : r < .8 || !hurt ? 'item' : 'heal'; W_.push(k); if (k === 'nut') this.gain(Math.round((10 + this.leg) * (.55 + .45 * U.length))); if (k === 'coal') this.train.stock = Math.min(this.cap, this.train.stock + 6); if (k === 'item') this.later(1.2 + i * .5, () => this.gift10(1)); if (k === 'heal') for (const p of U) if (p.hp < p.maxhp) { p.hp = Math.min(p.maxhp, p.hp + .75); this.ev({ t: 'heal', n: p.n }); } } this.ev({ t: 'kal18', L: W_ });
  },
};
