// Враги 10.0: появляются по всему поезду и вокруг него, а не у игрока; никто не стоит без дела; сани у стоящего поезда высаживают седоков и идут на таран. Подмешивается в Sim
import { T, E, BOSS, MINI, FLY } from './data.js'; import { W, TREE, carC, rear, carAt, panelsOf, closed } from './train.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100, pick = a => a[R() * a.length | 0];
const HEAVY = new Set([T.ginger, T.fuse, T.mishka, T.frost]);
export const X30 = {
  // мешок: каждое место выпадает по разу в случайном порядке, потом мешок собирается заново
  bag30(k, L) { const B = this.bg30 ||= {}, b = B[k]; if (!b || b.n !== L.length || !b.q.length) B[k] = { n: L.length, q: L.map((_, i) => i).sort(() => R() - .5) }; return L[B[k].q.pop()]; },
  // десант с неба: по двое на вагон. На открытую платформу с ёлкой прыгают прямо к ней, тяжёлые туда не падают
  drop(t, n) {
    const c = this.train.cars, L = c.map((k, i) => i).filter(i => i); let i = 1; for (let k = 0; k < n; k++) {
      if (k % 2 === 0) { i = this.bag30('d', L); if (!closed(c[i]) && c.some(closed) && (HEAVY.has(t) || this.leg < 3 || R() < .5)) i = this.bag30('d', L); if (this.leg < 3 && !closed(c[i]) && c.some(closed)) i = c.findIndex(closed); if (this.tl && i >= this.tl.i) i = 1; } const roof = closed(c[i]); let x = carC(i) + (R() - .5) * 8, z = (R() - .5) * 3.4;
      if (!roof && hyp(x - TREE.x, z - TREE.z) < 2) { const a = R() * 6.28; x = TREE.x + Math.cos(a) * 2.6; z = cl(TREE.z + Math.sin(a) * 1.9, -1.9, 1.9); if (Math.abs(x - TREE.x) < 1.6) x = TREE.x + (Math.sign(x - TREE.x) || 1) * 2; } const e = this.spawn(t, x, z, roof ? 2 : 1); if (!roof) e.cd += 1.4; e.st = 8; e.tm = .75 + k * .16;
    }
  },
  // стенка для того, кто бежит рядом: из мешка своего борта
  wall30(s, P) { const c = P.map((q, i) => i).filter(i => P[i].s === s); return this.bag30('w' + s, c); },
  // ---------- сани, которые догнали стоящий поезд ----------
  sled30(e, D, U, dt) {
    const t = this.train, P = panelsOf(t.cars); e.s = Math.sign(e.z || e.s || 1); if (e.pn === undefined || P[e.pn]?.s !== e.s || !P[e.pn].c) { const c = P.map((q, i) => i).filter(i => P[i].s === e.s && P[i].c).sort((a, b) => Math.abs(P[a].x - e.x) - Math.abs(P[b].x - e.x)); e.pn = c[R() * Math.min(3, c.length) | 0]; } const q = P[e.pn]; if (!q) return;
    const to = (x, z, v) => { const dx = x - e.x, dz = z - e.z, d = hyp(dx, dz), k = Math.min(1, v * dt / (d || 1)); e.x += dx * k; e.z += dz * k; return d; }, face = (a, v = 6) => { e.a += Math.atan2(Math.sin(a - e.a), Math.cos(a - e.a)) * Math.min(1, dt * v); }, wall = e.s > 0 ? -1.571 : 1.571; e.sT30 = (e.sT30 || 0) + dt; e.st = 0;
    if (e.load > 0) { const d = to(q.x, e.s * (W + 3.1), 7); face(0, 4); if ((d < .7 || e.sT30 > 4) && e.cd <= 0) { e.load--; e.cd = .42; const f = this.spawn(T.elf, e.x, e.z - e.s * .7, 0); f.pn = e.pn; f.st = 9; f.tm = .62; f.sx = f.x; f.sz = f.z; this.ev({ t: 'leap', i: f.id }); if (!e.load) { e.sT30 = 0; e.rm30 = 0; } } return; }
    if (!e.rm30) { const d = to(q.x, e.s * (W + 6.4), 5.5); face(wall, 5); if (d < .5 || e.sT30 > 3) { e.rm30 = 1; e.sT30 = 0; e.sx = e.x; e.sz = e.z; this.ev({ t: 'aim', x: r1(e.x), z: r1(e.z), a: r2(wall), l: 6.2, w: .9, d: .9 }); this.ev({ t: 'rev30', i: e.id }); } return; }
    if (e.rm30 === 1) { e.st = 1; face(wall, 9); if (e.sT30 > .9) { e.rm30 = 2; e.sT30 = 0; } return; }
    // таран: сани вдребезги, водитель вываливается и дальше дерётся пешком
    e.st = 3; e.a = wall; e.z -= e.s * 14 * dt; for (const p of U) if (!p.lv && hyp(p.x - e.x, p.z - e.z) < 1.4) this.hitP(p, 1, wall);
    if (Math.abs(e.z) < W + .9 || e.sT30 > 1.2) { const near = Math.abs(e.z) < W + 2; if (near) this.hitPan(e.pn, 3, null); this.ev({ t: 'ram30', x: r1(e.x), z: r1(e.z) }); const x = e.x, z = e.s * (W + 1.4); this.kill(e, null, wall, 3, 9); const f = this.spawn(T.elf, x, z, 0); f.st = 4; f.stun = 1.3; }
  },
  // ---------- никто не стоит без дела ----------
  // раз в секунду смотрим, сдвинулся ли враг. Ударил — счётчик с нуля. Три секунды на месте — меняет цель, шесть — прыгает туда, где дело найдётся
  idle30(e, dt, mv) {
    if (e.st === 1 || e.st === 2 || e.st === 3) { e.n30 = 0; return false; } if ((e.w30 = (e.w30 || 0) + dt) < 1) return false; e.w30 = 0; const d = hyp(e.x - (e.ax30 ?? 1e9), e.z - (e.az30 ?? 0)); e.ax30 = e.x; e.az30 = e.z; if (d > .45) { e.n30 = Math.max(0, (e.n30 || 0) - 1); return false; } e.n30 = (e.n30 || 0) + 1;
    if (e.n30 === 3) { e.yk = e.yk ? 0 : 1; e.rt = undefined; e.pn = undefined; e.bz30 = this.time + 4; e.by = .7; e.bs = R() < .5 ? 1.35 : -1.35; return false; }
    if (e.n30 < 6) return false; e.n30 = 1; const n = this.train.cars.length;
    if (e.lv === 2) { this.hop14(e, carC(cl(carAt(e.x, n), 1, n - 1)) + (R() - .5) * 2, (R() - .5) * 1.6); return true; }
    if (e.lv === 1) { const s = e.x > TREE.x ? 1 : -1; this.hop14(e, TREE.x + s * 1.9, (R() - .5) * 2.4); return true; }
    if (!mv && e.r < .75) { const P = panelsOf(this.train.cars), s = Math.sign(e.z) || 1, c = P.map((q, i) => i).filter(i => P[i].s === s && P[i].c).sort((a, b) => Math.abs(P[a].x - e.x) - Math.abs(P[b].x - e.x)); if (c.length && Math.abs(e.z) > W && Math.abs(P[c[0]].x - e.x) < 9) { e.pn = c[0]; e.st = 9; e.tm = .62; e.sx = e.x; e.sz = e.z; this.ev({ t: 'leap', i: e.id }); return true; } } return false;
  },
  // вокруг игрока уже трое: кому не хватило места, идёт к ёлке и стенам, а не топчется рядом
  crowd30(e) { if ((e.wt30 = (e.wt30 || 0) + 1) > 6 && this.leg > 2) { e.wt30 = 0; e.yk = 1; e.pn = undefined; e.bz30 = this.time + 5; } },
};
