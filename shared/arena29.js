// 9.19: арена в хабе. Любой герой пробует здесь удары, умения и ульту на манекенах. Цели сами выстраиваются, шатаются, чинятся и меняют порядок. Никого не ранит, наград нет. Подмешивается в Sim.
import { T, HEROES } from './data.js';
const TMP31 = ['whirl', 'spin', 'shield', 'mid', 'dz', 'uL', 'kom', 'fo', 'fly', 'can', 'sm', 'ko'];
// середина и радиус круга (a = b); GT — арка входа на ограде: точка, направление наружу и вдоль ограды
export const AR = { x: -40.8, z: 13, a: 8.4, b: 8.4 };
const R = Math.random, PI = Math.PI, C = Math.cos, S = Math.sin, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pick = a => a[R() * a.length | 0];
export const GT = (() => { const t = PI / 6, n = [C(t) / AR.a, S(t) / AR.b], l = hyp(...n); return { t, x: AR.x + C(t) * AR.a, z: AR.z + S(t) * AR.b, n: [n[0] / l, n[1] / l] }; })(), POST29 = [1, -1].map(s => [GT.x - GT.n[1] * 2 * s, GT.z + GT.n[0] * 2 * s]);
export const LK31 = { on: 0 }, RACK = { x: AR.x + 6.35, z: AR.z - 3.5, a: Math.atan2(3.5, -6.35), px: AR.x + 5.0, pz: AR.z - 2.75, gx: GT.x - GT.n[0] * 1.5, gz: GT.z - GT.n[1] * 1.5 };   // LK31.on: на этом экране ворота закрыты, потому что герой взят на пробу; RACK: вешалка с масками внутри круга
export const ell29 = (x, z) => hyp((x - AR.x) / AR.a, (z - AR.z) / AR.b), inAr = (x, z, k = 1) => ell29(x, z) < k;
// ограда по кругу: внутрь и наружу только через ворота. o сдвигается, если зашёл в брёвна
export function walkAr(o, r = .42) {
  if (o.x > -31.5 || o.x < -57.5 || o.z < 4.3) return; const dx = o.x - GT.x, dz = o.z - GT.z, u = dx * GT.n[0] + dz * GT.n[1], w = -dx * GT.n[1] + dz * GT.n[0], gate = Math.abs(w) < 2 && Math.abs(u) < 1.3 && !(LK31.on && u > -1.4);
  for (const [x, z] of POST29) { const a = o.x - x, b = o.z - z, d = hyp(a, b), q = .42 + r; if (d < q && d > 1e-6) { o.x += a * (q - d) / d; o.z += b * (q - d) / d; } }
  if (gate) return; const a = (o.x - AR.x) / AR.a, b = (o.z - AR.z) / AR.b, d = hyp(a, b) || 1e-6, t = Math.atan2(b, a), m = (.2 + r) * hyp(AR.b * C(t), AR.a * S(t)) / (AR.a * AR.b); if (Math.abs(d - 1) < m) { const k = (d < 1 ? 1 - m : 1 + m) / d; o.x = AR.x + a * k * AR.a; o.z = AR.z + b * k * AR.b; }
}
// расстановки: точки в долях радиуса, m — как двигаются, b — где большой
const ring = (n, r, o = 0) => Array.from({ length: n }, (_, i) => [C(o + i / n * 2 * PI) * r, S(o + i / n * 2 * PI) * r]);
export const FORM29 = [
  () => ({ q: Array.from({ length: 6 }, (_, i) => [-.42, -.62 + i * .248]) }),                                                   // шеренга
  () => ({ q: [...Array.from({ length: 4 }, (_, i) => [-.25, -.5 + i * .333]), ...Array.from({ length: 4 }, (_, i) => [-.55, -.5 + i * .333])] }),   // два ряда
  () => ({ q: ring(8, .56, R()), m: 'turn', w: R() < .5 ? .32 : -.32 }),                                                          // хоровод
  () => ({ q: [[-.12, 0], [-.3, .2], [-.3, -.2], [-.48, .4], [-.48, -.4], [-.66, .56], [-.66, -.56]] }),                          // клин
  () => ({ q: ring(9, .2).map(([x, z], i) => [x * (1 + .35 * (i % 2)) - .45, z * (1.5 + .5 * (i % 2))]) }),                       // куча
  () => ({ q: Array.from({ length: 5 }, (_, i) => [-.62 + i * .24, i % 2 ? .3 : -.3]), m: 'side', w: 1.05 }),                     // ходят поперёк
  () => ({ q: Array.from({ length: 7 }, (_, i) => [.18 - i * .145, 0]) }),                                                        // колонна в затылок
  () => ({ q: [[-.5, .5], [-.5, -.5], [-.12, .5], [-.12, -.5]], b: [[-.4, 0]] }),                                                 // большой с охраной
  () => ({ q: [...ring(5, .66, .3), ...ring(3, .3, .8)], m: 'turn', w: .22 }),                                                    // два круга
  () => ({ q: Array.from({ length: 6 }, (_, i) => [-.7 + i * .2, i % 2 ? .42 : -.42]) }),                                         // шахматы
  () => ({ q: [[-.62, 0], [-.3, .55], [-.3, -.55]], b: [[-.45, .28], [-.45, -.28]].slice(0, 1 + (R() < .4)), m: 'side', w: .7 })
];
const HP = 24, HB = 150, LIFE = 21;
export const AR29 = {
  dum29(t, x, z, look) { const e = this.spawn(t, x, z, 0), hp = t === T.manb ? HB : HP; return Object.assign(e, { dm: 1, hp, mhp: hp, hx: x, hz: z, lim: look, a: Math.atan2(AR.z - z, AR.x + 5 - x), born: this.time, ht: -9, yk: 0, cd: 99 }); },
  form29() {
    const q = this.ar29, k = q.k === undefined ? 0 : pick(FORM29.map((_, i) => i).filter(i => i !== q.k)); q.k = k; q.T = LIFE; q.t0 = this.time; const f = FORM29[k](), look = R() * 4 | 0; q.f = f; const P = this.act().filter(p => p.ar), put = (t, [x, z], i) => { let X = AR.x + x * AR.a * .92, Z = AR.z + z * AR.b * .92; for (const p of P) { const d = hyp(X - p.x, Z - p.z); if (d < 1.5) { const a = d > .01 ? Math.atan2(Z - p.z, X - p.x) : R() * 6; X = p.x + C(a) * 1.5; Z = p.z + S(a) * 1.5; } } const e = this.dum29(t, X, Z, look > 2 ? i % 3 : look); e.i29 = i; e.u = x; e.w = z; };
    f.q.forEach((p, i) => put(T.man, p, i)); (f.b || []).forEach((p, i) => put(T.manb, p, i + 20)); q.n = f.q.length + (f.b?.length || 0); this.ev({ t: 'ar29', k });
  },
  arena29(dt) {
    const A = this.act(); let on = 0; for (const p of A) if (p.hr31 && p.ar && !p.down && (p.lv || !inAr(p.x, p.z, 1.12))) this.try31(p, 0); for (const p of A) { p.ar = !p.down && p.lv === 0 && inAr(p.x, p.z) ? 1 : 0; if (p.ar) { on = 1; p.inv = Math.max(p.inv, .4); p.hp = p.maxhp; if (!(p.whirl > 0 || p.dz > 0 || p.uL > 0 || this.busy22(p))) p.ult = Math.min(100, p.ult + dt * 3); } } const q = this.ar29 ||= { off: 9 }; q.off = on ? 0 : q.off + dt; const D = this.en.filter(e => e.dm);
    if (q.off > 2.2) { if (q.k !== undefined || D.length || this.pr.length || this.fx.length || this.tur.length) { for (const e of this.en) if (!(e.sk > 0)) e.sk = .5; if (q.off > 3.4) { this.en = []; this.pr = []; this.fx = []; this.tur = []; this.pz28 = []; this.emb = []; q.k = undefined; for (const p of A) p.ult = 0; } } if (q.off > 4) return; } else if (on) {
      q.T = (q.T ?? 0) - dt; const L = D.filter(e => !(e.sk > 0)); if (q.k === undefined || q.nx > 0 && (q.nx -= dt) <= 0) { q.nx = 0; this.form29(); } else if (!q.nx && (!L.length || q.T <= 0 || L.length <= q.n * .25 && this.time - q.t0 > 4)) { for (const e of L) e.sk = .5; q.nx = 1.15; }
    }
    // состояния, которые вешают умения героев, живут по общим правилам; остальное время цель стоит на своём месте и шатается
    for (const e of this.en.slice()) {
      if (e.sk > 0) { e.st = 2; if ((e.sk -= dt) <= 0) { if (e.ctl) this.free13(e); this.en.splice(this.en.indexOf(e), 1); } continue; } if (!e.dm) { if (e.x < 1e4) this.en.splice(this.en.indexOf(e), 1); continue; } if (e.ctl) { this.jrun20(e, dt); const d = ell29(e.x, e.z) / .93; if (d > 1) { e.x = AR.x + (e.x - AR.x) / d; e.z = AR.z + (e.z - AR.z) / d; } continue; } if (e.gl && this.glT25(e)) continue; if (e.ib) { e.st = 12; this.iceT(e, dt); continue; } if (e.frz > 0) { e.frz -= dt; continue; } if (e.st === 8) { if ((e.tm -= dt) <= 0) e.st = 0; continue; }
      if (e.kx || e.kz) { e.x += e.kx * dt; e.z += e.kz * dt; const f = Math.exp(-9 * dt); e.kx *= f; e.kz *= f; if (Math.abs(e.kx) + Math.abs(e.kz) < .1) e.kx = e.kz = 0; } if (e.st === 4 && (e.stun = (e.stun || 0) - dt) > 0) continue; e.st = 0; const f = q.f || {}, tt = this.time - (q.t0 || 0); let x = e.hx, z = e.hz; if (f.m === 'turn') { const a = tt * f.w, c = C(a), s = S(a); x = AR.x + (e.u * c - e.w * s) * AR.a * .92; z = AR.z + (e.u * s + e.w * c) * AR.b * .92; } else if (f.m === 'side') z = cl(e.hz + S(tt * f.w + e.i29 * .9) * 2.6 * (e.t === T.manb ? .5 : 1), AR.z - AR.b * .8, AR.z + AR.b * .8);
      const k = 1 - Math.exp(-3.4 * dt); e.x += (x - e.x) * k; e.z += (z - e.z) * k; const b = this.time - e.ht; if (b > 2.4 && e.hp < e.mhp) e.hp = Math.min(e.mhp, e.hp + e.mhp * dt * .7); let p = null, pd = 1e9; for (const w of A) if (w.ar) { const d = hyp(w.x - e.x, w.z - e.z); if (d < pd) { pd = d; p = w; } } if (p) { const a = Math.atan2(p.z - e.z, p.x - e.x); e.a += Math.atan2(S(a - e.a), C(a - e.a)) * Math.min(1, dt * 3); }
    }
    if (on || q.off < 3.4) { this.elem9(dt); this.mods10(dt); this.proj(dt); this.turrets(dt); this.fxT(dt); this.sld12(dt); } this.emb.length = 0;
  },
  clr29() { this.ar29 = null; for (const p of this.players.values()) p.ar = 0; },
  // примерить любого героя можно только внутри круга; h пусто — вернуть своего
  try31(p, h) {
    if (this.phase !== 'lobby' || h && (!p.ar || !HEROES[h] || h === p.hero)) return; if (!h && !p.hr31) return; if (h && !p.hr31) p.hr31 = p.hero; const to = h || p.hr31; if (!h || h === p.hr31) p.hr31 = null; p.hero = to; this.pr = this.pr.filter(q => q.p !== p); this.tur = this.tur.filter(q => q.p !== p); for (const k of TMP31) if (p[k]) p[k] = 0; p.gv25 = p.sg25 = p.gs25 = p.kr31 = p.bl28 = p.clb = p.jk = p.mg = null; p.mkL = []; p.dz = p.dzT = p.rb28 = p.rjT = p.kom = p.mk = p.cn = 0; p.rid = undefined; p.ct28 = -9; for (const e of this.en) if (e.dm && (e.frz > 0 || e.st === 6)) { e.frz = 0; e.st = 0; } p.lure = null; p.shell = 0; p.aT = 0; p.sT = 0; p.ult = 100; p.maxhp = p.hp = this.ST(p).hp; this.ev({ t: 'try31', n: p.n, h: to, x: r1(p.x), z: r1(p.z), b: p.hr31 ? 1 : 0 }); this.roster();
  },
  // урон по цели уходит всем, кто на арене: по нему рисуются числа. Ульта здесь копится за удары по целям, как в бою
  dmg29(e, d, p, crit) { e.ht = this.time; if (d > 90) d = Math.max(0, e.hp + d); if (p && !(p.uL > 0) && !this.busy22(p)) p.ult = Math.min(100, p.ult + Math.min(d, 24) * .42); if (d > .004) this.ev({ t: 'dm29', i: e.id, d: r2(d), n: p ? p.n : -1, x: r1(e.x), z: r1(e.z), c: crit ? 1 : 0 }); },
  kill29(e, p, a, kind) { const i = this.en.indexOf(e); if (i < 0) return; if (e.ctl) this.free13(e); this.en.splice(i, 1); this.ev({ t: 'kill', i: e.id, k: e.t, x: r2(e.x), z: r2(e.z), y: 0, a: r2(a), f: e.frz > 0 ? 1 : 0, h: kind, l: e.lim, n: p ? p.n : -1, g: 0 }); }
};
