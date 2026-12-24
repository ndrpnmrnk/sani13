// Вещи у дороги не стоят под арками и на рынке: 30 маршрутов. Наложения друг на друга и на дома проверяет dist23.mjs
import { route, block, BLOCK, SZ, BIGP, archW } from '../shared/route.js';
const BW = { b1: 12.6, b2: 11.6, b3: 10.8, b4: 13.6, b5: 9.8, b6: 12, b7: 13, b8: 11, b9: 13, b10: 14.6, b11: 11, b12: 13.6 };
const FREE = /^(cliff|rail|wall|p_zabor|manhole|drift|garage|boat|stack|z_truby|h_arkag)/, half = p => { const h = SZ[p.k] || (/lamp|lantern|pole|cross|hydrant/.test(p.k) ? [.3, .3] : [.55, .55]), t = Math.abs(Math.sin(p.a || 0)) > .7 && !BIGP.test(p.k); return (t ? [h[1], h[0]] : h).map(v => v * p.sc); };
const cnt = {}, add = (t, s) => { (cnt[t] ||= {})[s] = (cnt[t][s] || 0) + 1; }; let n = 0;
for (let seed = 1; seed <= 30; seed++) {
  const r = route(seed), N = Math.min(120, Math.ceil(r.len / BLOCK)); let prev = [];
  for (let i = 0; i < N; i++) {
    const b = block(seed, i), cur = b.p.filter(p => !FREE.test(p.k)); n += cur.length;
    for (const p of cur) { const [w, d] = half(p);
      for (const a of r.arch) if (Math.abs(p.z) - d < 9 && Math.abs(p.z) > 4 && Math.abs(p.s - a) < archW(seed, a) + w * .8) add('арка', p.k);
      for (const m of r.nodes) if (m.t === 'station' && p.s + w > m.s - 28 && p.s - w < m.s + 10 && p.z + d > -11 && p.z - d < 0) add('рынок', p.k); }
    prev = cur; } }
console.log('вещей', n); let bad = 0; for (const t in cnt) { const L = Object.entries(cnt[t]).sort((a, b) => b[1] - a[1]), s = L.reduce((a, q) => a + q[1], 0); bad += s; console.log('ПЛОХО', t, s, L.slice(0, 14).map(q => q.join(' ')).join(', ')); }
console.log(bad ? 'наложений ' + bad : 'ok наложений нет'); process.exit(bad > 12 ? 1 : 0);
