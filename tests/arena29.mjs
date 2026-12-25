// 9.19 арена: каждый герой бьёт цели всеми приёмами, никто не ранен, после ухода чисто; сквозь ограду не пройти
import { Sim } from '../shared/sim.js'; import { HEROES, HERO_IDS, T, E } from '../shared/data.js'; import { AR, GT, walkAr, inAr } from '../shared/arena29.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('ПЛОХО:', m); } };
const all = process.argv[2] ? process.argv[2].split(',') : Object.keys(HEROES);
for (const h of all) {
  const ev = []; const s = new Sim((to, m) => ev.push(m)); s.ev0 = s.ev; const E_ = []; const o = s.ev.bind(s); s.ev = m => { E_.push(m); o(m); };
  s.join?.('a', { name: 'А', own: all }); const p = [...s.players.values()][0]; if (!p) { console.log('нет входа', Object.getOwnPropertyNames(Sim.prototype).slice(0, 12)); break; }
  p.own = all; s.msg('a', { t: 'hero', h }); let X = AR.x + 2, Z = AR.z, c = 0; const tick = (n, f) => { for (let i = 0; i < n; i++) { c += 50; s.msg('a', { t: 'in', x: X, z: Z, l: 0, a: Math.PI, d: 5, m: 0, c, f: h === 'princ' && f ? 1 : undefined }); if (f) f(i); s.tick(.05); } };
  const dm = () => E_.filter(e => e.t === 'dm29').reduce((a, e) => a + e.d, 0), kl = () => E_.filter(e => e.t === 'kill').length; tick(30); const n0 = s.en.length; ok(n0 >= 5, h + ': целей ' + n0);
  const near = () => s.en.filter(e => e.hp > 0 && !e.sk).sort((a, b) => Math.hypot(a.x - X, a.z - Z) - Math.hypot(b.x - X, b.z - Z)); const res = {};
  const test = (k, n, f) => { const d0 = dm(), k0 = kl(); try { tick(n, i => { const e = near()[0]; if (e && Math.hypot(e.x - X, e.z - Z) > 1.7) { const d = Math.hypot(e.x - X, e.z - Z), v = Math.min(.3, d - 1.6); X += (e.x - X) / d * v; Z += (e.z - Z) / d * v; } p.a = e ? Math.atan2(e.z - Z, e.x - X) : 0; f(i, e); }); } catch (q) { bad++; console.log('ПЛОХО:', h, k, q.stack.split('\n').slice(0, 3).join(' | ')); } res[k] = +(dm() - d0).toFixed(1) + '/' + (kl() - k0); };
  test('удар', 100, (i, e) => i % 6 === 0 && e && s.msg('a', { t: 'atk', a: p.a, h: near().filter(q => Math.hypot(q.x - X, q.z - Z) < 3).map(q => q.id), l: 3, d: Math.hypot(e.x - X, e.z - Z) }));
  test('умение', 200, (i, e) => { if (i % 60 === 0) s.msg('a', { t: 'abl', a: p.a, d: 4 }); }); test('приём', 160, i => { if (i % 60 === 0) s.msg('a', { t: 'skl', a: p.a, d: 4 }); });
  p.ult = 100; test('ульта', 260, (i, e) => { if (i === 2) s.msg('a', { t: 'ult', a: p.a, d: 4 }); if (i % 6 === 0 && e) s.msg('a', { t: 'atk', a: p.a, h: near().filter(q => Math.hypot(q.x - X, q.z - Z) < 3).map(q => q.id), l: 3, d: 3 }); });
  ok(p.hp === p.maxhp && !p.down, h + ': ранен'); ok(s.en.every(e => isFinite(e.x) && isFinite(e.z) && Math.hypot((e.x - AR.x) / AR.a, (e.z - AR.z) / AR.b) < 1.35), h + ': цель улетела ' + s.en.map(e => [e.x | 0, e.z | 0]));
  X = -20; Z = 8; tick(160); ok(!s.en.length && !s.pr.length && !s.fx.length && !s.tur.length, h + ': мусор en' + s.en.length + ' pr' + s.pr.length + ' fx' + s.fx.length + ' tur' + s.tur.length); ok(p.nuts === undefined || !p.nuts, h + ': гайки ' + p.nuts); console.log(h.padEnd(6), JSON.stringify(res), 'гр', E_.filter(e => e.t === 'ar29').length);
}
// стены: сто тысяч случайных шагов, внутрь только через арку
{ let L = { x: -30, z: 14 }, ins = 0, thr = 0; let was = 0; for (let i = 0; i < 400000; i++) { if (i % 40 === 0) L.a = Math.random() * 6.28; const px = L.x, pz = L.z; L.x += Math.cos(L.a) * .28; L.z += Math.sin(L.a) * .28; L.x = Math.max(-57, Math.min(-22, L.x)); L.z = Math.max(4.2, Math.min(20.2, L.z)); walkAr(L); const n = inAr(L.x, L.z) ? 1 : 0; if (n !== was) { thr++; if (Math.hypot(L.x - GT.x, L.z - GT.z) > 2.6) { bad++; console.log('сквозь ограду', px, pz, L.x, L.z); } was = n; } ins += n; if (Math.hypot(L.x - px, L.z - pz) > 1.6) { bad++; console.log('скачок', px, pz, L); break; } } console.log('проходов через арку', thr, 'внутри', (ins / 4000 | 0) + '%'); }
console.log(bad ? 'плохо ' + bad : 'всё в порядке');
