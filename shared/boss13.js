// Боссы 9.0: Хлопуша (тир 1), Малыш Пупс (тир 2), Кукловод и Матушка Метель (тир 3). Подмешивается в Sim.
// У каждого своя идея: отдача Хлопуши бросает её на стены; ревущего Пупса успокаивает соска; руки Кукловода бьются отдельно; Метель морозит всех, кто далеко от огня.
import { T, BOSS } from './data.js'; import { W, LOCO, rear, pushOut } from './train.js'; import { fitZ, pushSite, XB } from './route.js';
const R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), angd = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2), pick = a => a[R() * a.length | 0], PI = Math.PI;
export const PR13 = { sos: 27, hold: 28, pogr: 29, gas: 30, conf: 31, tear: 32, ice: 33, zhar: 34 }, GAS = 1.75, ZH = 4.4, NEW13 = new Set([T.hlop, T.pups, T.kukl, T.metel, T.ruka, T.vagon, T.naryv]);
// тиры: первый в начале забега, второй в середине, третий в конце
export const TIER = [['boss', 'stag', 'hlop'], ['table', 'clock', 'pups'], ['rival', 'kukl', 'metel', 'vagon']], tierOf = k => TIER.findIndex(q => q.includes(k)) + 1;
export const BS13 = {
  boss13(e, tg, bd, dt) { if (e.t === T.ruka) return this.ruka13(e, dt); e.cd -= dt * (e.lim ? 1.25 : 1); if (e.t === T.metel) this.cold13(e, dt); if (!tg) return; this[['hlop13', 'pups13', 'kukl13', 'metel13'][e.t - T.hlop]](e, tg, bd, dt, tg.lv === 0, Math.atan2(tg.z - e.z, tg.x - e.x)); },
  tell13(e, m, w, x) { e.st = 1; e.mode = m; e.tm = w; e.lk = 0; this.ev({ t: 'btell', i: e.id, m: 5, x: r1(e.x), z: r1(e.z), w, s: m, ...x }); },
  shot13(k, x, z, a, v, T_, l = 0) { if (this.pr.length < 190) this.pr.push({ id: this.id(), k, x, z, a, v, T: T_, td: .3, lv: l }); },
  next13(e, P) { const F = P.filter(m => m !== e.pm), m = pick(F.length ? F : P); e.pm = m; return m; },
  fix13(e) { pushOut(e, e.r, this.train.cars.length); e.x = cl(e.x, rear(this.train.cars.length) - 8, XB - 2); e.z = fitZ(this.zn, e.x, e.z, 1); pushSite(this.zn, e, e.r * .8); },
  // ---------- Хлопуша: 0 залп конфетти с отдачей, 1 три прыжка, 2 салют навесом, 3 серпантин по кругу ----------
  hlop13(e, tg, bd, dt, out, ta) {
    const U = this.up(), c = U.length; e.a += angd(ta, e.a) * Math.min(1, dt * (e.st ? 0 : 5));
    if (e.st === 1) {
      e.tm -= dt; if (e.mode === 0 && e.tm > .35) e.a += angd(ta, e.a) * Math.min(1, dt * 5); if (e.tm > 0) return;
      if (e.mode === 0) { this.ev({ t: 'hpop', i: e.id, x: r1(e.x), z: r1(e.z), a: r2(e.a) }); for (const p of U) if (!p.lv && hyp(p.x - e.x, p.z - e.z) < 10 && Math.abs(angd(Math.atan2(p.z - e.z, p.x - e.x), e.a)) < .56) this.hitP(p, 1, e.a); for (let i = 0; i < 7; i++) this.shot13(31, e.x + Math.cos(e.a) * 2, e.z + Math.sin(e.a) * 2, e.a + (i - 3) * .17, 8 + R() * 2, 1.7); e.st = 3; e.tm = .55; return; }
      if (e.mode === 2) { for (let i = 0, k = 3 + c * 2 + 3 * e.lim; i < k; i++) { const q = this.at(U[i % c]), w = i < c ? 0 : 3.6; this.mort(q.x + (R() - .5) * w * 2, q.z + (R() - .5) * w * 1.6, 1.6, 1 + i * .13, 'conf', { l: q.l }); } this.ev({ t: 'hpop', i: e.id, x: r1(e.x), z: r1(e.z), a: r2(e.a), u: 1 }); e.st = 2; e.tm = 1; return; }
      if (e.mode === 3) { e.st = 2; e.tm = 2.2; e.q = 0; return; }
    }
    if (e.st === 3) {   // отдача: летит спиной вперёд, об стену или край бьётся и сидит оглушённая
      e.tm -= dt; const x = e.x - Math.cos(e.a) * 15 * dt, z = e.z - Math.sin(e.a) * 15 * dt; e.x = x; e.z = z; this.fix13(e); if (hyp(e.x - x, e.z - z) > .02) { this.ev({ t: 'thud', x: r1(e.x), z: r1(e.z), b: 1, y: 0 }); this.bash(e, 1.5); e.st = 4; e.stun = 2.6; this.ev({ t: 'dz13', i: e.id, d: 2.6 }); return; } if (e.tm <= 0) { if (e.lim && !e.tw) { e.tw = 1; this.tell13(e, 0, .6); this.fan13(e, ta, .6); return; } e.tw = 0; e.st = 2; e.tm = .5; } return;
    }
    if (e.st === 2) {
      e.tm -= dt; if (e.mode === 1) { const k = cl(1 - e.tm / .62, 0, 1), [a, b, x, z] = e.jp; e.x = a + (x - a) * k; e.z = b + (z - b) * k; if (e.tm <= 0) { this.slamR(e, 2.9, 1); this.bash(e, 1.6); const n = 7 + e.lim * 3, o = R() * 6; for (let i = 0; i < n; i++) this.shot13(31, e.x, e.z, o + i * 2 * PI / n, 5.6, 2.1); if (--e.n > 0) this.hopH13(e, tg, out); else { e.mode = -1; e.tm = .7; } } return; }
      if (e.mode === 3) { e.a += dt * 4.6; if ((e.q -= dt) <= 0) { e.q = e.lim ? .1 : .14; for (const o of e.lim ? [0, 2.09, 4.19] : [0, PI]) this.shot13(31, e.x + Math.cos(e.a + o) * 1.5, e.z + Math.sin(e.a + o) * 1.5, e.a + o, 6.4, 2.3); } } if (e.tm <= 0) e.st = 0; return;
    }
    if (e.cd <= 0) { e.cd = 1.7 + R() * .7; const m = this.next13(e, !out ? [2, 1] : bd < 9 ? [0, 0, 1, 3] : [1, 2, 0]); if (m === 1) { e.mode = 1; e.n = 3 + e.lim; this.ev({ t: 'btell', i: e.id, m: 5, x: r1(e.x), z: r1(e.z), w: .3, s: 1 }); return this.hopH13(e, tg, out); } this.tell13(e, m, [1.05, 0, .8, .9][m]); if (!m) this.fan13(e, ta, 1.05); return; }
    if (out && bd > 6) this.nav11(e, tg.x, tg.z, e.sp * 1.4, dt); else if (!out) this.nav11(e, tg.x, (Math.sign(e.z) || 1) * 6.4, e.sp * 1.3, dt);
  },
  fan13(e, a, d) { e.a = a; this.ev({ t: 'fan', x: r1(e.x), z: r1(e.z), a: r2(a), w: .56, l: 10, d }); },
  hopH13(e, tg, out) { const q = this.at(tg), a = Math.atan2(q.z - e.z, q.x - e.x), d = Math.min(6.5, hyp(q.x - e.x, q.z - e.z)), o = { x: e.x + Math.cos(a) * d, z: out ? e.z + Math.sin(a) * d : (Math.sign(e.z) || 1) * 4.6 }; pushOut(o, e.r, this.train.cars.length); o.z = fitZ(this.zn, o.x, o.z, 1); e.a = a; e.jp = [e.x, e.z, o.x, o.z]; e.st = 2; e.tm = .62; this.ev({ t: 'jump', i: e.id, x: r1(o.x), z: r1(o.z), d: .62, r: 2.9 }); },
  // ---------- Малыш Пупс: 0 ползёт тараном, 1 шлёпает ладошками, 2 газы, 3 погремушка, 4 плюётся соской и ревёт, 5 летит на газах ----------
  pups13(e, tg, bd, dt, out, ta) {
    const U = this.up(), n = this.train.cars.length, turn = k => { e.a += angd(ta, e.a) * Math.min(1, dt * k); };
    if (e.st === 1) {
      e.tm -= dt; if (e.mode === 0 && e.tm > .3 || e.mode === 3) turn(5); if (e.mode === 2) e.a += angd(ta + PI, e.a) * Math.min(1, dt * 5); if (e.tm > 0) return;
      if (e.mode === 0) { e.st = 3; e.tm = 2.1; e.hs = new Set(); return; } if (e.mode === 1) { e.st = 2; e.tm = 9; e.n = 4 + 2 * e.lim; e.q = 0; return; }
      if (e.mode === 2) { this.ev({ t: 'fart', i: e.id, x: r1(e.x), z: r1(e.z), a: r2(e.a + PI) }); const c = 5 + e.lim * 2; for (let i = 0; i < c; i++) { const a = e.a + PI + (i - (c - 1) / 2) * .3, d = 3.4 + (i % 2) * 2.6; this.later(.1 + i * .06, () => this.gas13(e.x + Math.cos(a) * d, e.z + Math.sin(a) * d, 7)); } e.st = 2; e.tm = .9; e.mode = -1; e.kx = Math.cos(e.a) * 9; e.kz = Math.sin(e.a) * 9; return; }
      if (e.mode === 3) { this.pr.push({ id: this.id(), k: 29, x: e.x + Math.cos(e.a) * 2, z: e.z + Math.sin(e.a) * 2, a: e.a, v: 0, T: 3, t: 0, o: e, a0: e.a, x0: e.x, z0: e.z, lv: 0, hs: {} }); e.st = 2; e.tm = 1.3; return; }
      if (e.mode === 4) return this.cry13(e); if (e.mode === 5) { e.st = 2; e.tm = 4.6; e.q = 0; e.fa = ta; this.ev({ t: 'fly13', i: e.id, d: 4.6 }); return; }
    }
    if (e.st === 3 && e.mode === 0) {
      e.tm -= dt; turn(1.1); const x = e.x + Math.cos(e.a) * 8.4 * dt, z = e.z + Math.sin(e.a) * 8.4 * dt; e.x = x; e.z = z; for (const p of U) if (!p.lv && !e.hs.has(p) && hyp(p.x - x, p.z - z) < 2.3) { e.hs.add(p); this.hitP(p, 1, e.a); } this.fix13(e); if (hyp(e.x - x, e.z - z) > .06) { this.ev({ t: 'thud', x: r1(x), z: r1(z), b: 1, y: 0 }); this.bash(e, 2.6); return this.cry13(e); } if (e.tm <= 0) { e.st = 2; e.tm = .6; e.mode = -1; } return;   // стукнулся лбом: разревелся
    }
    if (e.st === 3) {   // рёв: слёзы кругом, пока не вернут соску
      e.tm -= dt; const s = e.so; e.a += dt * .5; if ((e.q -= dt) <= 0) { e.q = e.lim ? .16 : .22; e.w = (e.w || 0) + .43; for (const o of [0, PI]) this.shot13(32, e.x + Math.cos(e.a) * 1.6, e.z + Math.sin(e.a) * 1.6, e.w + o, 7, 2.2); } if ((e.q2 -= dt) <= 0 && U.length) { e.q2 = 1.5; const q = this.at(pick(U)); this.mort(q.x, q.z, 1.5, .95, 'tear', { l: q.l, pud: 2 }); }
      if (s && this.pr.includes(s)) { if (s.p) { const p = s.p; if (p.down || p.dead || !p.on) { s.p = null; s.k = 27; } else { s.x = p.x; s.z = p.z; s.lv = p.lv; if (!p.lv && hyp(p.x - e.x, p.z - e.z) < 3.4) { this.pr.splice(this.pr.indexOf(s), 1); e.so = null; e.st = 4; e.stun = 4.6; e.slp = 1; this.ev({ t: 'sleep13', i: e.id, n: p.n, d: 4.6 }); return; } } } else for (const p of U) if (!p.lv && hyp(p.x - s.x, p.z - s.z) < 1.15) { s.p = p; s.k = 28; this.ev({ t: 'sos13', n: p.n }); break; } } else e.tm = 0;
      if (e.tm <= 0) { if (e.so) { const i = this.pr.indexOf(e.so); if (i >= 0) this.pr.splice(i, 1); e.so = null; } this.ev({ t: 'calm13', i: e.id }); this.slamR(e, 4, .75); e.st = 2; e.tm = .8; e.mode = -1; } return;
    }
    if (e.st === 2) {
      e.tm -= dt; if (e.mode === 1) { if ((e.q -= dt) <= 0) { if (e.nx) { this.ev({ t: 'thud', x: r1(e.nx[0]), z: r1(e.nx[1]), b: 1, y: 0 }); this.ev({ t: 'slap13', i: e.id, x: r1(e.nx[0]), z: r1(e.nx[1]), s: e.n % 2 }); for (const p of U) if (!p.lv && hyp(p.x - e.nx[0], p.z - e.nx[1]) < 2.7) this.hitP(p, 1, ta); this.bash(e, 1.2); e.nx = null; } if (e.n-- <= 0) { e.mode = -1; e.tm = .6; return; } turn(20); const s = e.n % 2 ? 1 : -1, d = cl(bd, 2.2, 4.6), a = ta + s * .28; e.nx = [e.x + Math.cos(a) * d, e.z + Math.sin(a) * d]; e.q = .56; this.ev({ t: 'slam', x: r1(e.nx[0]), z: r1(e.nx[1]), r: 2.7, w: .56, y: 0 }); } if (bd > 3.4) this.nav11(e, tg.x, tg.z, 3.2, dt); return; }
      if (e.mode === 5) { e.fa += angd(ta, e.fa) * Math.min(1, dt * 1.7) + Math.sin(this.time * 5) * dt * 1.4; e.a = e.fa; e.x += Math.cos(e.fa) * 7.6 * dt; e.z += Math.sin(e.fa) * 7.6 * dt; const x = e.x, z = e.z; this.fix13(e); if (hyp(x - e.x, z - e.z) > .02) e.fa += PI * .7; if ((e.q -= dt) <= 0) { e.q = .42; this.gas13(e.x - Math.cos(e.fa) * 1.6, e.z - Math.sin(e.fa) * 1.6, 5.5); } if (e.tm <= 0) { this.slamR(e, 4.3, 1); this.bash(e, 2); e.mode = -1; e.tm = 1.1; } return; }
      if (e.tm <= 0) e.st = 0; return;
    }
    turn(3); if (e.cd <= 0) { e.cd = 1.5 + R() * .6; e.nA = (e.nA || 0) + 1; const m = e.nA % 4 === 0 ? 4 : this.next13(e, !out ? [0, 1, 2, ...(e.lim ? [5] : [])] : bd < 5 ? [1, 2, 3, ...(e.lim ? [5] : [])] : [0, 3, 2, ...(e.lim ? [5, 5] : [])]); this.tell13(e, m, [1, .5, 1.1, .75, .9, .9][m]); if (!m) { e.a = out ? ta : Math.atan2(-e.z, tg.x - e.x); this.ev({ t: 'aim', x: r1(e.x), z: r1(e.z), a: r2(e.a), l: 16, w: 3.4, d: 1 }); } return; }
    if (out && bd > 4.5) this.nav11(e, tg.x, tg.z, e.sp * 1.5, dt); else if (!out) this.nav11(e, cl(tg.x, rear(n) + 2, 5), (Math.sign(e.z) || 1) * 6.6, e.sp * 1.4, dt);
  },
  cry13(e) { const a = e.a + (R() - .5) * 2, o = { x: e.x + Math.cos(a) * 8, z: e.z + Math.sin(a) * 8 }; pushOut(o, .6, this.train.cars.length); o.x = cl(o.x, rear(this.train.cars.length) - 5, 23); o.z = fitZ(this.zn, o.x, o.z, 1.2); e.st = 3; e.mode = 4; e.tm = 13; e.q = .5; e.q2 = 1.2; e.so = { id: this.id(), k: 27, x: r2(o.x), z: r2(o.z), a: 0, v: 0, T: 20, lv: 0 }; this.pr.push(e.so); this.ev({ t: 'cry13', i: e.id, x: r2(o.x), z: r2(o.z) }); },
  gas13(x, z, T_) { const o = { x: cl(x, rear(this.train.cars.length) - 8, XB - 2), z: fitZ(this.zn, x, z, .6) }; pushOut(o, .5, this.train.cars.length); if (this.pr.filter(q => q.k === 30).length < 26) this.pr.push({ id: this.id(), k: 30, x: o.x, z: o.z, a: R() * 6, v: 0, T: T_, t: .5, lv: 0 }); },
  // снаряды со своим ходом: соска, погремушка, облако, жаровня. true — обработан здесь
  pr13(q, dt) {
    if (q.k < 27 || q.k > 34 || q.k > 30 && q.k < 34) return false; if (q.k === 27 || q.k === 28) { if (this.phase !== 'boss') this.pr.splice(this.pr.indexOf(q), 1); return true; }
    if (q.k === 34) { if (this.phase !== 'boss') this.pr.splice(this.pr.indexOf(q), 1); return true; }
    if ((q.T -= dt) <= 0 || this.phase !== 'boss' && q.k === 29) { this.pr.splice(this.pr.indexOf(q), 1); return true; }
    if (q.k === 30) { if ((q.t -= dt) <= 0) { q.t = .75; for (const p of this.up()) if (!p.lv && hyp(p.x - q.x, p.z - q.z) < GAS) this.hitP(p, .25, 0); } return true; }
    q.t += dt; const u = q.t / 1.55, d = 12.5 * Math.sin(Math.min(1, u) * PI), a = q.a0 + Math.sin(u * PI * 2) * .5; q.x = q.x0 + Math.cos(a) * (2 + d); q.z = fitZ(this.zn, q.x, q.z0 + Math.sin(a) * (2 + d), .5); q.a = q.t * 9; for (const p of this.up()) if (!p.lv && !((q.hs[p.n] || 0) > q.t) && hyp(p.x - q.x, p.z - q.z) < 1.25) { q.hs[p.n] = q.t + .8; this.hitP(p, .75, a); } if (u >= 1) this.pr.splice(this.pr.indexOf(q), 1); return true;
  },
  // ---------- Кукловод: 0 хлоп сверху, 1 ладони навстречу, 2 охота и хватка, 3 струны, 4 куклы. Бьют и по маске, и по рукам ----------
  kukl13(e, tg, bd, dt, out, ta) {
    if (!e.hs2) { e.hs2 = [1, -1].map(s => { const h = this.spawn(T.ruka, e.x - 2, e.z + s * 4, 0); h.sd = s; h.own = e; h.load = s > 0 ? 1 : 2; h.hp = h.mhp = 9999; h.st = 0; return h; }); } const H = e.hs2, U = this.up(), free = H.filter(h => !h.job), c = U.length; e.a += angd(ta, e.a) * Math.min(1, dt * 3);
    const X = cl(tg.x + Math.cos(this.time * .45) * 7, rear(this.train.cars.length) + 4, 19), Z = (out ? Math.sign(tg.z) || 1 : e.zz ||= 1) * 7.4 * (Math.abs(X) < 9 || X < 0 ? 1 : Math.sin(this.time * .6)); e.x += cl(X - e.x, -3.4 * dt, 3.4 * dt); e.z += cl(Z - e.z, -3 * dt, 3 * dt); this.fix13(e);
    if (e.st === 1) { if ((e.tm -= dt) > 0) return; e.st = 0; const m = e.mode; if (m === 3) this.cut13(e); if (m === 4) { this.group(T.elf, 3 + c); if (c > 1) this.group(T.jack, 1); this.ev({ t: 'pup13', i: e.id }); } return; }
    if (e.cd > 0 || !free.length) return; const m = this.next13(e, free.length > 1 ? [0, 0, 1, 2, 3, ...(this.en.length < 16 ? [4] : [])] : e.lim ? [0, 3, 2] : [3]); e.cd = (e.lim ? 1.2 : 2.1) + R() * .6;
    if (m === 0) { const h = pick(free); h.job = 'slam'; h.n = 2 + e.lim; h.ph = 0; h.tm = .1; } else if (m === 1) { const q = this.at(tg); for (const h of H) { h.job = 'clap'; h.tm = 1.25; h.ph = 0; h.cx = q.l ? tg.x : q.x; h.cz = q.l ? 0 : q.z; h.l = q.l; } this.ev({ t: 'btell', i: e.id, m: 5, x: r1(e.x), z: r1(e.z), w: 1.2, s: 1 }); this.ev({ t: 'aim', x: r1(H[0].cx - 7), z: r1(H[0].cz), a: 0, l: 14, w: 3, d: 1.25 }); e.cd += 1; } else if (m === 2) { const h = pick(free), t = U.filter(p => !p.lv && !p.grb); if (!t.length) { h.job = 'slam'; h.n = 2; h.ph = 0; h.tm = .1; return; } h.job = 'grab'; h.tm = 4.2; h.tg = pick(t); this.ev({ t: 'hunt13', i: h.id, n: h.tg.n, d: 4.2 }); }
    else { this.tell13(e, m, m === 3 ? 1.15 : .7); if (m === 3) this.lines13(e, tg); }
  },
  lines13(e, tg) { const n = 3 + e.lim * 2, a0 = R() < .5 ? .35 : -.35, q = this.at(tg); e.ln = []; for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 3.1, a = PI / 2 + a0 + (e.lim && i % 2 ? -2 * a0 : 0), x = q.x + o, z = 0; e.ln.push([x, z, a]); this.ev({ t: 'aim', x: r1(x - Math.cos(a) * 11), z: r1(z - Math.sin(a) * 11), a: r2(a), l: 22, w: .9, d: 1.15 }); } },
  cut13(e) { this.ev({ t: 'cut13', L: e.ln.map(q => q.map(r2)) }); for (const p of this.up()) if (p.lv !== 1) for (const [x, z, a] of e.ln) if (Math.abs(-(p.x - x) * Math.sin(a) + (p.z - z) * Math.cos(a)) < .72) { this.hitP(p, .75, a); break; } for (const [x] of e.ln) { const P = this.near(x, 1); if (R() < .5) this.hitPan(P, .8); } },
  ruka13(h, dt) {
    const e = h.own; if (!e || e !== this.boss || e.hp <= 0) { const i = this.en.indexOf(h); if (i >= 0) this.en.splice(i, 1); this.ev({ t: 'gone13', i: h.id }); return; } h.hp = h.mhp; h.r = h.st === 4 || h.low ? 1.25 : .9; const go = (x, z, v) => { const dx = x - h.x, dz = z - h.z, d = hyp(dx, dz), s = Math.min(d, v * dt); if (d > .01) { h.x += dx / d * s; h.z += dz / d * s; } return d; }; h.low = 0; h.lim = e.lim;
    if (!h.job) { h.st = 0; h.lv = 0; go(e.x + Math.cos(e.a) * 1.6 - Math.sin(e.a) * h.sd * 3.6, e.z + Math.sin(e.a) * 1.6 + Math.cos(e.a) * h.sd * 3.6, 9); h.a += angd(e.a, h.a) * Math.min(1, dt * 5); return; }
    if (h.job === 'slam') {   // 0 летит над целью, 1 замер, 2 упала и лежит: самое время бить
      h.tm -= dt; if (h.ph === 0) { const U = this.up(), t = h.tg && U.includes(h.tg) ? h.tg : h.tg = pick(U); if (!t) { h.job = null; return; } const q = this.at(t); h.st = 1; h.l = t.lv ? 2 : 0; h.a += angd(Math.atan2(q.z - h.z, q.x - h.x), h.a) * Math.min(1, dt * 4); if (go(q.x, h.l ? 0 : q.z, 13) < .9 && h.tm <= 0) { h.ph = 1; h.tm = .72; h.lv = h.l; this.ev({ t: 'slam', x: r1(h.x), z: r1(h.z), r: 2.5, w: .72, y: h.l }); } return; }
      if (h.ph === 1) { h.st = 2; if (h.tm <= 0) { h.ph = 2; h.st = 3; h.tm = 1.25; this.ev({ t: 'hand13', i: h.id, x: r1(h.x), z: r1(h.z), y: h.l }); for (const p of this.up()) if (p.lv === h.l && hyp(p.x - h.x, p.z - h.z) < 2.5) this.hitP(p, 1, Math.atan2(p.z - h.z, p.x - h.x)); if (h.l) { const P = this.train.pan, i = this.near(h.x, 0); if (P[i]) this.hitPan(i, 2); } else this.bash(h, 1.5); } return; }
      h.low = 1; if (h.tm <= 0) { h.tg = null; if (--h.n > 0) { h.ph = 0; h.tm = .5; h.lv = 0; } else { h.job = null; h.lv = 0; } } return;
    }
    if (h.job === 'clap') { h.tm -= dt; h.lv = h.l || 0; h.st = 1; h.a = h.sd > 0 ? PI : 0; if (h.ph === 0) { go(h.cx + h.sd * 7, h.cz, 22); if (h.tm <= 0) { h.ph = 1; h.tm = .26; h.st = 2; } } else if (h.ph === 1) { h.st = 2; h.x = h.cx + h.sd * (1 + 6 * cl(h.tm / .26, 0, 1)); if (h.tm <= 0) { h.ph = 2; h.tm = 1.1; if (h.sd > 0) { this.ev({ t: 'clap13', x: r1(h.cx), z: r1(h.cz), y: h.lv }); for (const p of this.up()) if (p.lv === h.lv && Math.abs(p.z - h.cz) < 1.75 && Math.abs(p.x - h.cx) < 7) this.hitP(p, 1.25, 0); } } } else { h.st = 3; h.low = 1; if (h.tm <= 0) { h.job = null; h.lv = 0; } } return; }
    if (h.job === 'grab') { h.st = 1; h.lv = 0; h.tm -= dt; const t = h.tg; if (!t || t.down || t.dead || t.lv || t.grb || h.tm <= 0) { h.job = 'rest'; h.tm = 1.2; return; } h.a += angd(Math.atan2(t.z - h.z, t.x - h.x), h.a) * Math.min(1, dt * 8); h.low = 1; if (go(t.x, t.z, 5.9) < 1.05 && this.hug(h, t)) { h.job = 'hold'; } return; }
    if (h.job === 'hold') { h.job = 'rest'; h.tm = 1.4; return; } if (h.job === 'rest') { h.st = 3; h.low = 1; if ((h.tm -= dt) <= 0) h.job = null; }
  },
  // ---------- Матушка Метель: 0 ледяные лучи, 1 двойники, 2 затягивает и бьёт, 3 дождь сосулек. Вдали от жаровен холод ранит ----------
  cold13(e, dt) {
    if (!e.zh) { const n = this.train.cars.length; e.zh = [[13, 6.2], [13, -6.2], [-9, 7.2], [Math.max(rear(n) + 2, -22), -7.2]].map(([x, z]) => { const q = { id: this.id(), k: 34, x, z, a: 1, v: 0, T: 999, lv: 0 }; this.pr.push(q); return q; }); }
    for (const p of this.up()) { let w = p.lv === 1 && p.x > -7.5; for (const q of e.zh) if (hyp(p.x - q.x, p.z - q.z) < ZH) { if (q.a > .5) w = 1; else if ((q.r = (q.r || 0) + dt) > 1.8) { q.a = 1; q.r = 0; this.ev({ t: 'fire13', x: q.x, z: q.z, o: 1 }); } } p.cld = cl((p.cld || 0) + dt * (w ? -.7 : p.lv ? .035 : .075), 0, 1); if (p.cld >= 1 && (p.cT = (p.cT || 0) - dt) <= 0) { p.cT = 1.5; this.hitP(p, .25, 0); } p.cE = (p.cE || 0) - dt; if (p.cE <= 0) { p.cE = .4; this.ev({ t: 'cold13', n: p.n, v: r2(p.cld) }); } }
  },
  metel13(e, tg, bd, dt, out, ta) {
    const U = this.up(); if (e.fake) { e.a = ta; if ((e.tm -= dt) <= 0) this.pop13(e); return; }
    if (e.st === 1) {
      if ((e.tm -= dt) > 0) return; if (e.mode === 0) { e.st = 3; e.tm = 4.4; e.hs = {}; e.sd = R() < .5 ? 1 : -1; const L = e.zh?.filter(q => q.a > .5) || []; if (L.length > 1 && R() < .8) { const q = pick(L); q.a = 0; q.r = 0; this.ev({ t: 'fire13', x: q.x, z: q.z, o: 0 }); } return; }
      if (e.mode === 1) return this.split13(e, tg); if (e.mode === 2) { this.slamR(e, 5.2, 1); this.bash(e, 2.4); const n = 12; for (let i = 0; i < n; i++) this.shot13(33, e.x + Math.cos(i * PI / 6) * 4, e.z + Math.sin(i * PI / 6) * 4, i * PI / 6, 9, 1.4); this.ev({ t: 'nova13', x: r1(e.x), z: r1(e.z), r: 5.2 }); e.st = 2; e.tm = .9; return; }
      if (e.mode === 3) { const n = 6 + U.length * 3 + e.lim * 5; for (let i = 0; i < n; i++) { const q = this.at(U[i % U.length]), w = i < U.length ? 0 : 4.6; this.mort(q.x + (R() - .5) * w * 2, q.z + (R() - .5) * w * 1.8, 1.35, .9 + i * .1, 'led', { l: q.l }); } e.st = 2; e.tm = 1.2; return; }
    }
    if (e.st === 3) { e.tm -= dt; const w = (.62 + .16 * e.lim) * e.sd; if (e.lim && e.tm < 2.2 && !e.lk) { e.lk = 1; e.sd = -e.sd; } e.a += w * dt; const n = 3 + e.lim; for (const p of U) { if (p.lv === 1) continue; const d = hyp(p.x - e.x, p.z - e.z), a = Math.atan2(p.z - e.z, p.x - e.x); if (d < 1.6 || d > 15 || (e.hs[p.n] || 0) > this.time || this.pr.some(q => q.k === 34 && hyp(q.x - e.x, q.z - e.z) < d && Math.abs(angd(Math.atan2(q.z - e.z, q.x - e.x), a)) * d < .9)) continue; for (let i = 0; i < n; i++) if (Math.abs(angd(e.a + i * 2 * PI / n, a)) * d < .8) { e.hs[p.n] = this.time + .7; this.hitP(p, .75, a); p.cld = Math.min(1, (p.cld || 0) + .3); break; } } if (e.tm <= 0) { e.st = 2; e.tm = .5; } return; }
    if (e.st === 2) { if (e.mode === 1) { e.a = ta; if ((e.tm -= dt) <= 0) { for (const q of this.en.slice()) if (q.fake === e.id) this.pop13(q); for (const p of U) { const q = this.at(p); this.mort(q.x, q.z, 2, .7, 'led', { l: q.l }); } e.mode = -1; e.tm = .8; } return; } if ((e.tm -= dt) <= 0) e.st = 0; return; }
    e.a += angd(ta, e.a) * Math.min(1, dt * 3); if (e.cd <= 0) { e.cd = 1.5 + R() * .7; const m = this.next13(e, !out ? [3, 0, 1] : bd < 6 ? [2, 0, 1, 3] : [0, 1, 3, 2]); this.tell13(e, m, [1.1, .8, 1.5, .7][m]); if (m === 2) { this.ring11(e, 1.5, 5.2); this.ev({ t: 'vac', i: e.id, x: r1(e.x), z: r1(e.z), r: 10, d: 1.45 }); } return; }
    if (out && bd > 7) this.nav11(e, tg.x, tg.z, e.sp * 1.4, dt); else { const a = ta + 1.5; this.nav11(e, e.x + Math.cos(a) * 3, out ? e.z + Math.sin(a) * 3 : (Math.sign(e.z) || 1) * 6.8, e.sp, dt); }
  },
  split13(e, tg) {   // встаёт среди своих двойников: настоящую выдаёт пар изо рта и тень
    const n = 3 + e.lim, c = this.at(tg), cx = cl(c.l ? tg.x : c.x, -14, 13), k = R() * n | 0, o = R() * 6; this.ev({ t: 'split13', x: r1(e.x), z: r1(e.z) }); const P = Array.from({ length: n + 1 }, (_, i) => { const a = o + i * 2 * PI / (n + 1), q = { x: cx + Math.cos(a) * 7.5, z: Math.sin(a) * 7.5 }; pushOut(q, 1.5, this.train.cars.length); q.z = fitZ(this.zn, q.x, q.z, 1); return q; }); P.forEach((q, i) => { if (i === k) { e.x = q.x; e.z = q.z; return; } const f = this.spawn(T.metel, q.x, q.z, 0); f.fake = e.id; f.load = 1; f.st = 2; f.mode = 1; f.tm = 99; f.hp = f.mhp = 1e4; f.lim = e.lim; }); e.st = 2; e.mode = 1; e.tm = 6.5;
  },
  pop13(f, p) { const i = this.en.indexOf(f); if (i < 0) return; this.en.splice(i, 1); this.ev({ t: 'fake13', i: f.id, x: r1(f.x), z: r1(f.z) }); if (p) for (let k = 0; k < 6; k++) this.shot13(33, f.x, f.z, k * PI / 3 + R() * .4, 7.5, 1.8); },
  // трофеи: хлопушка, соска, маска
  tro13(dt) {
    if (this.has(T.vagon) && (this.vgT = (this.vgT ?? 5) - dt) <= 0) { const X = rear(this.train.cars.length), L = this.en.filter(e => e.hp > 0 && !BOSS.has(e.t) && e.st !== 8 && e.st !== 5 && !e.wt && e.x < X + 1 && e.x > X - 6 && Math.abs(e.z) < 4); if (L.length) { this.vgT = 5; this.ev({ t: 'tr13', k: 33, x: r1(X) }); for (const e of L) this.hurt(e, 6, null, PI, 2.4, 0); } else this.vgT = .4; }
    if (!this.tro.some(k => k > 27 && k < 31)) return; const Q = this.q13 ||= { 28: 8, 29: 12, 30: 10 }, ok = e => e.hp > 0 && !BOSS.has(e.t) && e.st !== 8 && e.st !== 5 && !e.wt, N = (f) => this.en.filter(e => ok(e) && f(e)); for (const k of [28, 29, 30]) if (this.has(k)) Q[k] -= dt;
    if (this.has(28) && Q[28] <= 0) { const L = N(e => !e.lv && e.x > 4 && e.x < 17 && Math.abs(e.z) < 6); if (L.length > 1) { Q[28] = 14; this.ev({ t: 'tr13', k: 28 }); for (const e of L) this.hurt(e, 5, null, Math.atan2(e.z, e.x - 4), 3, 3); } else Q[28] = .5; }
    if (this.has(29) && Q[29] <= 0) { const L = N(e => e.x > rear(this.train.cars.length) - 4 && e.x < 12 && Math.abs(e.z) < 7); if (L.length > 4) { Q[29] = 20; this.ev({ t: 'tr13', k: 29, x: -6, z: 0 }); for (const e of L) { e.st = 4; e.stun = 2; } } else Q[29] = .5; }
    if (this.has(30) && Q[30] <= 0) { const L = N(e => e.x > rear(this.train.cars.length) - 6 && e.x < 14).slice(0, 5); if (L.length > 2) { Q[30] = 16; this.ev({ t: 'tr13', k: 30, L: L.map(e => e.id) }); for (const e of L) { e.st = 4; e.stun = 2.4; this.hurt(e, 3, null, 0, 0, 0); } } else Q[30] = .5; }
  },
  // урон по новым боссам: рука передаёт удар маске, двойник лопается, спящему и оглушённому больнее. Возвращает множитель или 0
  dmg13(e, dmg, p, a, kind) {
    if (e.t === T.naryv) return 1; if (e.t === T.vagon) return this.dmgV14(e, dmg, p, a);
    if (e.t === T.ruka) { const b = e.own; if (b && b.hp > 0) this.hurt(b, dmg * (e.low ? 1.35 : .8), p, a, 0, kind); this.ev({ t: 'hit', i: e.id, a: r2(a || 0), n: p ? p.n : -1 }); if (e.st === 6 && e.hg?.grb && (e.hg.grb.d += dmg) > 14 + 6 * this.act().length) this.unhug(e.hg); return 0; }
    if (e.fake) { this.pop13(e, p || 1); return 0; } if (e.t === T.metel && e.st === 2 && e.mode === 1) { for (const q of this.en.slice()) if (q.fake === e.id) this.pop13(q); e.st = 4; e.stun = 2.4; e.mode = -1; this.ev({ t: 'dz13', i: e.id, d: 2.4 }); return 1.5; }
    return e.st === 4 ? e.slp ? 1.7 : 1.35 : 1;
  },
};
