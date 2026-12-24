// Что делают карты и сплавы в бою, плюс командные реакции мороза, огня и тока. Подмешивается в Sim.
import { BOSS, MINI, FLY, T, E, lv, HEROES } from './data.js'; import { MIX, ready, procK } from './cards.js'; import { W, rear } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, big = e => BOSS.has(e.t) || MINI.has(e.t);
export const C9 = {
  // ---------- карта получена: если пара сложилась, сплав собирается сам; если пар две — выбирает игрок ----------
  give9(p, o) { p.up = { ...p.up, [o]: lv(p, o) + 1 }; this.fit(p, o); this.forge(p); },
  forge(p, pick) {
    const L = ready(p.up, p.hero); if (!L.length) { p.mixq = null; return; } if (L.length > 1 && !L.includes(pick)) { p.mixq = L; this.ev({ t: 'mixq', n: p.n, q: L }); const id = p.mixT = this.time; this.later(20, () => { if (p.mixT === id && p.mixq) this.forge(p, p.mixq[0]); }); return; }
    const x = L.includes(pick) ? pick : L[0]; p.mixq = null; p.up = { ...p.up, [x]: 1 }; this.ev({ t: 'mix', n: p.n, x }); this.forge(p);
  },
  give3(p, o) { p.up = { ...p.up, [o]: 1 }; this.ev({ t: 'mix', n: p.n, x: o }); },
  // ---------- удар попал: шансы карт. k — доля обычного удара ----------
  proc9(p, e, dmg, a, crit) {
    const u = p.up || {}, K = this.pk ?? .3, h = p.hero; if (p.hero === 'samo' && this.pk !== undefined || h === 'piro') this.mark(e, 'fire', p);
    if (e.hp > 0 && u.exec && !big(e) && e.hp < e.mhp * [0, .15, .25][u.exec]) { e.hp = 0; e.ex9 = 1; this.ev({ t: 'exec', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv }); }
    if (u.ice && e.hp > 0 && R() < [0, .1, .18][u.ice] * K) this.freeze(e, p, 2); if (u.burn && e.hp > 0 && R() < [0, .22, .38][u.burn] * K) this.ignite(e, p);
    if (u.zap) { p.zpC = (p.zpC || 0) + K; if (p.zpC >= [0, 8, 5][u.zap]) { p.zpC = 0; this.arc(e, p, 2, dmg * .7 + .6); } }
    this.proc18(p, e, dmg, a, K); if (crit) { if (u.x_storm) this.arc(e, p, 4, dmg * .5 + .5); if (u.x_luck) { p.aT = Math.max(0, p.aT - .5 * Math.min(1, K * 2)); p.sT = Math.max(0, (p.sT || 0) - .5 * Math.min(1, K * 2)); } }
  },
  // шансы новых карт считаются здесь же, в perks18.js
  freeze(e, p, t) { if (e.t === T.lampa) return; e.frz = Math.max(e.frz, BOSS.has(e.t) ? t * .3 : t); this.mark(e, 'ice', p); },
  ignite(e, p, t = 3) { if (e.hp <= 0 || e.t === T.lampa) return; if (!(e.brn > 0)) this.ev({ t: 'ignite', i: e.id }); e.brn = Math.max(e.brn || 0, t); e.brp = p; this.mark(e, 'fire', p); },
  // разряд: от врага e к n ближайшим
  arc(e, p, n, d, r = 5.5) {
    const Q = this.en.filter(q => q !== e && q.hp > 0 && q.st !== 8 && (q.lv === e.lv || q.lv === 3) && hyp(q.x - e.x, q.z - e.z) < r + q.r).sort((a, b) => hyp(a.x - e.x, a.z - e.z) - hyp(b.x - e.x, b.z - e.z)).slice(0, n); this.mark(e, 'zap', p); if (!Q.length) return; this.ev({ t: 'arc', p: [[r1(e.x), r1(e.z), e.lv], ...Q.map(q => [r1(q.x), r1(q.z), q.lv])] });
    this.quiet9(() => { for (const q of Q) { this.hurt(q, d, p, Math.atan2(q.z - e.z, q.x - e.x), .4, 1); if (q.hp > 0) this.mark(q, 'zap', p); } });
  },
  quiet9(f) { const n = this.nop; this.nop = 1; f(); this.nop = n; },
  // ---------- реакции: разные стихии от разных игроков на одном враге ----------
  mark(e, k, p) {
    const o = e.el9, now = this.time; if (o && o.k !== k && o.t > now && !(e.rcT > now)) { const own = !p || !o.p || o.p === p, s = [o.k, k].sort().join(); if (!own || s === 'fire,ice' && lv(p, 'x_steam')) { e.rcT = now + 1.6; e.el9 = null; this.later(.01, () => this.react(e, s, p, own ? null : o.p)); return; } } e.el9 = { k, p, t: now + 4 };
  },
  react(e, s, p, q) {
    const x = e.x, z = e.z, l = e.lv > 2 ? 2 : e.lv, k = s === 'fire,ice' ? 0 : s === 'fire,zap' ? 1 : 2; this.ev({ t: 'react', k, x: r1(x), z: r1(z), y: e.lv, n: p?.n, m: q?.n }); this.quiet9(() => { this.pn = null; if (k === 0) { if (e.hp > 0) e.frz = 0; this.area(x, z, 2.8, 6, p, 1.4, 3, l); } if (k === 1) this.area(x, z, 3.2, 4.5, p, 3.4, 3, l); if (k === 2) this.area(x, z, 4.4, 2.5, p, .2, 1, l, f => { f.frz = Math.max(f.frz, BOSS.has(f.t) ? .3 : 1.4); }); });
  },
  // ---------- враг погиб ----------
  dead9(e, p) {
    this.tdead(e, p); this.dead18(e, p);
    const u = p?.up || {}, x = e.x, z = e.z, l = e.lv > 2 ? 2 : e.lv; if (!p || this.nop > 1) return;
    if (e.ex9 && u.x_reaper && (p.rpC = (p.rpC || 0) + 1) % 4 === 0 && p.hp < p.maxhp && !p.down) { p.hp = Math.min(p.maxhp, p.hp + .25); this.ev({ t: 'heal', n: p.n, w: 1 }); }
    if (e.frz > 0 && u.x_shard) { this.ev({ t: 'shrd', x: r1(x), z: r1(z), y: l }); this.deep9(() => { this.area(x, z, 2.9, 3 * (1 + .2 * lv(p, 'dmg')), p, .6, 1, l, f => { if (f !== e && !BOSS.has(f.t) && R() < .35) f.frz = Math.max(f.frz, 1.6); }); }); }
    if (e.brn > 0 && u.x_powder) { this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2.4, y: l, c: 1, s: 2, n: p.n }); this.deep9(() => { this.area(x, z, 2.6, 4 * (1 + .2 * lv(p, 'dmg')), p, 1.6, 3, l, f => { if (f !== e) this.ignite(f, p); }); }); }
  },
  deep9(f) { const n = this.nop; this.nop = (n || 0) + 1; if (this.nop < 5) { this.pn = null; f(); } this.nop = n; },
  // горящие теряют здоровье: 1 урона в секунду с поправкой на силу и глубину забега
  elem9(dt) { for (const e of this.en.slice()) if (e.brn > 0) { e.brn -= dt; if (e.brn <= 0) { e.brn = 0; continue; } if ((e.brT = (e.brT ?? .3) - dt) <= 0) { e.brT = .5; const p = e.brp; this.quiet9(() => this.hurt(e, (.55 + e.mhp * (big(e) ? .001 : .03)) * (1 + .2 * (p ? lv(p, 'dmg') : 0)), p, 0, 0, 4)); } } },
  // ---------- игрока ранили ----------
  thorn9(p, a) { const u = p.up || {}; this.beast18(p); if (!u.thorn) return; let b = null, bd = 9; for (const e of this.en) { const d = hyp(ex(e, p.x) - p.x, e.z - p.z); if (e.st !== 8 && d < bd && (e.lv === p.lv || e.lv === 3 || e.st === 7)) { bd = d; b = e; } } if (!b) return; this.ev({ t: 'thorn', n: p.n, i: b.id }); this.quiet9(() => this.hurt(b, 4 * u.thorn, p, Math.atan2(b.z - p.z, b.x - p.x), 2.2, 0)); if (b.hp > 0 && !big(b)) { b.st = 4; b.stun = 1.5; } },
  hook9(p, e) { if (lv(p, 'debt')) { e.dbT = this.time + 4; e.dbK = [0, .2, .35][lv(p, 'debt')]; } if (lv(p, 'x_hell')) this.ignite(e, p); if (lv(p, 'x_volt')) this.arc(e, p, 2, 1.4, 4); },
  // кукла Матрёшки: счёт попаданий и взрыв на последнем прыжке
  ball9(p, e, n) { if (lv(p, 'x_nurse') && ++p.nuC % 50 === 0 && p.hp < p.maxhp) { p.hp = Math.min(p.maxhp, p.hp + .25); this.ev({ t: 'heal', n: p.n, w: 1 }); } if (!(p.nuC >= 0)) p.nuC = 1; if (lv(p, 'x_bomb')) { const x = e.x, z = e.z, l = e.lv > 2 ? 2 : e.lv, k = p.bmK = (p.bmK || 0) + 1; this.later(.62, () => { if (p.bmK !== k) return; this.ev({ t: 'boom', x: r1(x), z: r1(z), r: 2.8, y: l, c: 1, s: 2, n: p.n }); this.quiet9(() => { this.pn = null; this.area(x, z, 2.8, 5 * (1 + .2 * lv(p, 'dmg')), p, 2.4, 3, l); }); }); } },
  shield9(p) {
    if (lv(p, 'x_iceshd')) { this.ev({ t: 'shrd', x: r1(p.x), z: r1(p.z), y: p.lv, b: 1 }); for (const e of this.en) if (e.lv === p.lv && e.st !== 8 && hyp(ex(e, p.x) - p.x, e.z - p.z) < 4) this.freeze(e, p, 2.4); }
    if (lv(p, 'x_hedge')) { this.ev({ t: 'hedge', n: p.n }); for (let i = 0; i < 16; i++) this.pr.push({ id: this.id(), k: 19, x: p.x, z: p.z, a: i * .3927, v: 16, T: .55, p, lv: p.lv, d: this.ST(p).dmg * 1.1 }); }
  },
  shell9(p) { if (lv(p, 'y_titan')) this.titan9(p); this.ev({ t: 'shrd', x: r1(p.x), z: r1(p.z), y: p.lv, b: 1 }); for (const e of this.en) if (hyp(ex(e, p.x) - p.x, e.z - p.z) < 4.5 && e.st !== 8 && (e.lv === p.lv || e.st === 7)) this.freeze(e, p, 2.4); },
  dash9(p, a) { const u = p.up || {}; this.tdash(p, a || 0); if (u.x_run) p.rushT = this.time + 1.6; if (u.x_trail) for (let i = 0; i < 4; i++) this.later(.02 + i * .06, () => this.fire9(p.x, p.z, p.lv, p, 1.15, 2)); },
  // полоса огня, которая жжёт врагов
  fire9(x, z, l, p, r = 1.3, T_ = 2) { x = r2(x); z = r2(z); l = this.on14(x, z, l > 2 ? 2 : l); this.ev({ t: 'fire9', x, z, y: l, r, d: T_ }); this.fx.push({ k: 'burn9', T: T_, t: 0, x, z, p, l, r }); },
  burn9(f, dt) { f.t -= dt; if (f.t > 0) return; f.t = .4; for (const e of this.en.slice()) if (e.lv === f.l && e.st !== 8 && hyp(ex(e, f.x) - f.x, e.z - f.z) < f.r + e.r) { this.quiet9(() => this.hurt(e, .7 * (1 + .2 * lv(f.p, 'dmg')), f.p, 0, 0, 4)); this.ignite(e, f.p, 1.5); } },
};
