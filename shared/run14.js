// Напасти в пути, здоровье ёлки, сами стреляющие турели, улучшения вагонов, вещи на поясе и сумка с запасными вещами. Подмешивается в Sim.
import { BOSS, MINI, FLY, T, MODS, lv } from './data.js'; import { W, TREE, carC, carX, rear, closed, carAt, panelsOf } from './train.js'; import { ex, maxPan, TRIM } from './use.js'; import { EQ, BAG, has13 } from './eq13.js'; import { route, archW, archBig } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
// напасти: прилипают к забегу на развилке или после проваленной миссии, на несколько станций или до самого вокзала. m — на сколько больше бубенцов, пока действует
export const COND = {
  bur: { n: 'Бурная метель', d: 'Темень и снег. Порывы ветра сносят с крыши, топка гаснет быстрее', m: .4 },
  two: { n: 'Двойные волны', d: 'Врагов вдвое больше и в дороге, и на станциях', m: .6 },
  frag: { n: 'Хрупкая ёлка', d: 'У ёлки вдвое меньше здоровья', m: .35 },
  cold: { n: 'Лютый мороз', d: 'На снегу и на крыше мёрзнете: четверть сердца каждые 12 секунд. Внутри отогреетесь', m: .25 },
  elit: { n: 'Охота за вами', d: 'Перед каждой станцией приходит мини-босс', m: .35 },
  fast: { n: 'Злая нечисть', d: 'Враги бегают и бьют на пятую часть быстрее', m: .3 },
  poor: { n: 'Пустые карманы', d: 'С врагов падает почти вдвое меньше гаек', m: .25 },
}, CK = Object.keys(COND), condK = L => 1 + (L || []).reduce((s, k) => s + (COND[k]?.m || 0), 0);
export const TG = { burst: 2.6, lock: 2.4, dps: 4.6, r: 12 };   // турель: секунд огня, секунд остывания, урон в секунду, дальность
const nearT = x => Math.abs(x - TREE.x) < 5.4;
export const X14 = {
  // преграда над крышей настигла игрока: сбивает внутрь вагона и ранит. Даём долю секунды на рывок, потому что на экране игрока всё происходит чуть позже
  roof15(dt) {
    const t = this.train, n = t.cars.length, A = route(this.seed).arch;
    for (const p of this.act()) {
      if (p.lv !== 2 || p.down || p.dead || t.v < .8 || has13(p, 'furb')) { p.ra15 = undefined; p.hw15 = null; continue; }
      const s = t.S + p.x, s0 = p.ra15; p.ra15 = s; const h = p.hw15; if (h) { if (!h.b && p.dg15 > this.time) { p.hw15 = null; p.dg15 = 0; this.ev({ t: 'hop15', n: p.n, x: r2(p.x) }); continue; } if ((h.t -= dt) <= 0) { p.hw15 = null; this.bonk15(p, h.b); } continue; } if (s0 === undefined) continue;
      for (const a of A) { const f = a - archW(this.seed, a); if (s0 < f !== s < f) { const b = archBig(this.seed, a); p.hw15 = { b, t: b ? .12 : .26 }; break; } }
    }
  },
  bonk15(p, b) {
    const n = this.train.cars.length, c = carAt(p.x, n), x0 = p.x, z0 = p.z; if (c > 0) p.x = cl(p.x, carX(c).x0 + .7, carX(c).x1 - .7); p.z = 0; p.lv = 1; p.mg = null; p.nr15 = this.time + .45; if (p.inv < .4) p.inv = 0; this.ev({ t: 'bonk15', n: p.n, x: r2(x0), z: r2(z0), b: b ? 1 : 0 }); this.ev({ t: 'lv', n: p.n, l: 1, x: r2(p.x), z: 0, h: 1 }); this.hitP(p, b ? 1 : .5, Math.PI);
  },
  cd14(k) { return this.phase !== 'lobby' && !!this.cond?.includes(k); },
  // crs: [{ k, n, f }]: какая, сколько станций осталось (99 — до конца), f — началась на этой станции, её не считаем
  curse14(k, n) { if (!COND[k]) return; const t = this.train, L = this.crs ||= [], q = L.find(z => z.k === k), f = this.phase === 'stop' || this.phase === 'station' ? 1 : 0; if (q) { q.n = Math.max(q.n, n); q.f = f; } else { this.crs = [...L, { k, n, f }]; if (k === 'frag') { t.max = this.max26() / 2; t.hp = Math.max(1, t.hp / 2); } } this.cond = this.crs.map(z => z.k); this.ev({ t: 'crs14', k, n, on: 1 }); this.roster(); },
  worn14() { const t = this.train, off = []; this.crs = (this.crs || []).filter(q => { if (q.f) { q.f = 0; return true; } if (q.n > 90 || --q.n > 0) return true; off.push(q.k); return false; }); this.cond = this.crs.map(z => z.k); for (const k of off) { if (k === 'frag') { t.max = this.max26(); t.hp = Math.min(t.max, t.hp * 2); } this.ev({ t: 'crs14', k, n: 0, on: 0 }); } },
  // какая напасть ещё не висит; bad — что не подходит этой дороге
  luck14(bad = []) { const L = CK.filter(k => !this.cond?.includes(k) && !bad.includes(k)); return L[R() * L.length | 0]; },
  jinx14(n) { if (this.phase === 'tut' || (this.crs || []).length > 2) return; const k = this.luck14(); if (k) this.later(1.6, () => this.curse14(k, n)); },
  // дороги на развилке: первая развилка — одна дорога с напастью, вторая — одна, но дольше, третья — обе. За напасть сразу дают вещь каждому
  forkC14(op) { const f = this.log.filter(q => q[0] === 'c').length, w = R() < .5 ? 0 : 1; op.forEach((q, i) => { const n = f < 2 ? i === w ? 2 + f : 0 : i === w ? 99 : 2; if (!n) return; const k = this.luck14([...(q.w === 'frost' ? ['bur'] : []), ...(q.w === 'hunt' ? ['elit'] : []), ...op.map(z => z.c?.k)]); if (k) q.c = { k, n }; }); },
  begin14() { const t = this.train; this.crs = []; this.cond = []; t.max = t.hp = this.max26(); this.gn = null; this.gsT = 16; for (const p of this.act()) { p.bag14 = []; p.cldT = 0; } },
  // ---------- ёлка ----------
  // удар рядом с ёлкой целиком достаётся ей, удар по дальнему вагону только трясёт
  tree14(d, x, z, l, at) { const t = this.train; if (this.dome18(x, z, l)) return; if (!at && !nearT(x)) d *= .5; if (t.mods.u_tree) d *= .8; t.hp -= d; this.ev({ t: 'thit', x: r1(x), z: r1(z), y: l, d: r1(d), e: at || nearT(x) ? 1 : 0 }); if (t.hp <= 0) this.over('tree'); },
  // чинить за гайки можно только с «Садовым набором»
  trim14(p, step) { const t = this.train; if (!t.mods.u_trim || !step(.55)) return; if (t.hp >= t.max - .5 || !this.pay(TRIM)) { p.act = false; return; } t.hp = Math.min(t.max, t.hp + 1); this.ev({ t: 'trim14', n: p.n }); },
  // куда лезть тому, кто пришёл за ёлкой: ближняя стенка её вагона
  side14(e) { const P = panelsOf(this.train.cars), tc = Math.max(1, carAt(TREE.x, this.train.cars.length)), s = Math.sign(e.z || 1); let b = -1, bd = 1e9; P.forEach((q, i) => { if (q.c !== tc || q.s === 0) return; const d = Math.abs(q.x - e.x) + (q.s === s ? 0 : 20) + (e.id * 7 % 5) * .8; if (d < bd) { bd = d; b = i; } }); return b; },
  // ---------- каждый тик ----------
  run14(dt) {
    const t = this.train, m = t.cars, n = m.length, ph = this.phase; if (ph === 'lobby' || ph === 'tut') return; this.guns14(dt);
    if (t.mods.u_tree > 1 && t.hp < t.max && ph !== 'station' && (this.trT = (this.trT || 0) + dt) > 4) { this.trT = 0; t.hp = Math.min(t.max, t.hp + 1); this.ev({ t: 'trim14', n: -1 }); }
    if (t.mods.u_armor > 1 && (this.arT = (this.arT || 0) + dt) > 10) { this.arT = 0; const a = m.indexOf('armor'), P = panelsOf(m); let b = -1, w = maxPan(t.mods) - .3; P.forEach((q, i) => { if (Math.abs(q.c - a) < 2 && t.pan[i].hp < w) { w = t.pan[i].hp; b = i; } }); if (b >= 0) { const p = t.pan[b]; p.hp = Math.min(maxPan(t.mods), Math.floor(p.hp) + 1); p.pt = 1; this.ev({ t: 'fixed', i: b, n: -1 }); } }
    if (ph === 'station' || ph === 'over' || ph === 'win') return; const run = ph === 'ride';
    // метель: порыв предупреждает свистом, потом сносит всех, кто на крыше
    if (this.cd14('bur') && !this.cut && (this.gsT -= dt) <= 0) { this.gsT = 19 + R() * 9; const s = R() < .5 ? 1 : -1; this.ev({ t: 'gust14', s, w: 1.7, d: 2.6 }); this.later(3.1, () => { if (!this.moving) return; for (const p of this.up()) if (p.lv === 2 && !has13(p, 'furb') && !p.cn && p.rid === undefined && !(p.hid > 0)) { this.ev({ t: 'blow14', n: p.n }); const c = carAt(p.x, n), x = closed(t.cars[c]) ? p.x : carX(1).x0 + 1.5; p.x = cl(x, rear(n) + .8, 1.2); p.z = 0; p.lv = 1; this.ev({ t: 'lv', n: p.n, l: 1, x: r2(p.x), z: 0, h: 1 }); this.hitP(p, .25, s * 1.57); } }); }
    if (this.cd14('cold')) for (const p of this.up()) { if (p.lv === 1) p.cldT = Math.max(0, (p.cldT || 0) - dt * 3); else if ((p.cldT = (p.cldT || 0) + dt) > 12) { p.cldT = 0; if (p.hp > .5 && !(p.hid > 0)) { p.hp -= .25; this.ev({ t: 'cold14', n: p.n }); } } }
    for (const p of this.up()) if (p.eq?.[2]) this.belt14(p, dt);
  },
  // ---------- турели ----------
  guns14(dt) {
    const t = this.train, c = t.cars.indexOf('gun'), M = t.mods; if (c < 1) { this.gn = null; return; } const G = this.gn ||= [1, -1].map(s => ({ s, a: s * 1.57, h: 0, l: 0, q: 0, d: 0, T: 0 })), X = carC(c), L = M.u_gun || 0, C = M.cool || 0, burst = TG.burst * (L > 1 ? 1.5 : 1) * [1, 1.25, 1.5][C], lock = TG.lock * (L > 1 ? .55 : 1) * [1, .8, .6][C];
    for (const g of G) {
      g.d = 0; if (g.l > 0) { g.l -= dt; if (g.l <= 0) { g.h = 0; this.ev({ t: 'gcool14', x: r1(X), z: g.s * 1.75 }); } continue; } if ((g.T -= dt) <= 0) { g.T = .16; let b = null, bd = TG.r; for (const e of this.en) { if (e.hp <= 0 || e.st === 5 || e.st === 8 || e.lv === 1 || e.lv === 2 && e.t !== T.naryv || e.z * g.s < W - .3 && e.lv !== 3) continue; const x = ex(e, X), d = hyp(x - X, e.z - g.s * 1.75) * (e.st === 7 ? .7 : 1); if (d < bd) { bd = d; b = e; } } g.e = b; }
      const e = g.e; if (!e || e.hp <= 0 || this.en.indexOf(e) < 0) { g.h = Math.max(0, g.h - dt * .3); g.a += angd(g.s * 1.57, g.a) * Math.min(1, dt * 2); continue; }
      const x = ex(e, X), a = Math.atan2(e.z - g.s * 1.75, x - X); g.a += angd(a, g.a) * Math.min(1, dt * 10); if (Math.abs(angd(a, g.a)) > .3) continue; g.d = hyp(x - X, e.z - g.s * 1.75); g.h += dt / burst; g.q += dt * (L > 0 ? 1.45 : 1); const k = TG.dps * .14 * (L > 2 ? 1.5 : 1) * (1 + this.fv('rack') / 100);
      while (g.q > .14) { g.q -= .14; this.hurt(e, k, null, a, .22, 1); if (L > 2) { let o = null, w = 3.4; for (const f of this.en) if (f !== e && f.hp > 0 && f.st !== 8 && f.lv === e.lv) { const d = hyp(ex(f, X) - x, f.z - e.z); if (d < w) { w = d; o = f; } } if (o) this.hurt(o, k * .6, null, a, .2, 1); } if (e.hp <= 0) break; }
      if (g.h >= 1) { g.h = 1; g.l = lock; g.d = 0; this.ev({ t: 'over_h', x: r1(X), z: g.s * 1.75, n: -1 }); }
    }
  },
  // ---------- пояс ----------
  belt14(p, dt) {
    const k = p.eq[2].k; if (k === 'lantb') { if ((p.lnT = (p.lnT || 0) - dt) > 0) return; p.lnT = .2; for (const e of this.en) if (e.hp > 0 && !BOSS.has(e.t) && Math.abs((e.lv > 2 ? 2 : e.lv) - p.lv) < 2 && hyp(ex(e, p.x) - p.x, e.z - p.z) < 5) e.slT = this.time + .45; }
    if (k === 'whis' && (p.wsC = (p.wsC || 0) - dt) <= 0) { const L = this.en.filter(e => e.hp > 0 && !BOSS.has(e.t) && !MINI.has(e.t) && !FLY.has(e.t) && e.st !== 8 && e.st !== 5 && hyp(e.x - TREE.x, e.z) < 8); if (L.length < 3) { p.wsC = .5; return; } p.wsC = 15; p.wsT = this.time + 4.5; for (const e of L) { e.taunt = p; e.tauT = 4.5; if (e.st === 1) e.st = 0; } this.ev({ t: 'whis14', n: p.n, c: L.length }); }
    if (k === 'snowp' && (p.snC = (p.snC || 0) - dt) <= 0) { let b = null, bd = 8; for (const e of this.en) if (e.hp > 0 && e.st !== 8 && e.st !== 5 && (e.lv === p.lv || e.lv === 3 || p.lv === 2 && !e.lv)) { const d = hyp(ex(e, p.x) - p.x, e.z - p.z); if (d < bd && this.see(p, e)) { bd = d; b = e; } } if (!b) { p.snC = .3; return; } p.snC = 2.4; const X = ex(b, p.x), a = Math.atan2(b.z - p.z, X - p.x); this.ev({ t: 'snb14', n: p.n, x: r1(X), z: r1(b.z), l: b.lv }); this.later(.24, () => { if (b.hp <= 0) return; this.quiet9(() => this.hurt(b, 1.6 * (1 + .2 * lv(p, 'dmg')), p, a, .8, 3)); if (b.hp > 0 && !BOSS.has(b.t)) b.frz = Math.max(b.frz || 0, MINI.has(b.t) ? .25 : .8); }); }
  },
  kill14(p) { if (p.eq?.[2]?.k === 'watch' && (p.wkN = (p.wkN || 0) + 1) % 8 === 0) { p.aT = Math.max(0, p.aT - 2.5); p.sT = Math.max(0, (p.sT || 0) - 2.5); this.ev({ t: 'tick14', n: p.n }); } },
  // ---------- сумка с запасными вещами ----------
  stash14(p, q) { if (!q) return false; const L = p.bag14 ||= []; if (L.length >= BAG) return false; p.bag14 = [...L, q]; return true; },
  unhold14(p, k) { if (k === 'bag' && p.item2) { if (!p.item) p.item = p.item2; else this.drop10(p.item2, p.x, p.z, p.lv); p.item2 = null; } },
  // надеть из сумки, снять в сумку, выбросить
  gear14(p, m) {
    if (this.phase === 'lobby' || p.dead || p.dT14 > this.time) return; p.dT14 = this.time + .15; const L = p.bag14 ||= [], i = m.i | 0;
    if (m.o === 'on') { const q = L[i], s = q && EQ[q.k].s, w = q && p.eq?.[s]; if (!q) return; p.bag14 = L.filter((_, j) => j !== i); if (w) p.bag14.splice(i, 0, w); p.eq = [...(p.eq || [null, null, null])]; p.eq[s] = q; if (w) this.unhold14(p, w.k); this.fit13(p); }
    else if (m.o === 'off') { const q = p.eq?.[i]; if (!q || L.length >= BAG) return; p.eq = [...p.eq]; p.eq[i] = null; p.bag14 = [...L, q]; this.unhold14(p, q.k); this.fit13(p); }
    else if (m.o === 'del') { const q = L[i]; if (!q) return; p.bag14 = L.filter((_, j) => j !== i); this.dropG13(q, p.x + Math.cos(p.a) * 1.6, p.z + Math.sin(p.a) * 1.6, p.lv, p.x, p.z, p); } else return;
    this.ev({ t: 'gear14', n: p.n, o: m.o }); this.roster();
  },
};
