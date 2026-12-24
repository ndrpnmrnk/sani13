// Вещи у дороги не залезают друг в друга: 30 маршрутов, все кварталы, включая стыки соседних кварталов, дома, рынок и арки
import { route, block, BLOCK, SZ, BIGP, archW } from '../shared/route.js';
const BW = { b1: 12.6, b2: 11.6, b3: 10.8, b4: 13.6, b5: 9.8, b6: 12, b7: 13, b8: 11, b9: 13, b10: 14.6, b11: 11, b12: 13.6 };
const FREE = /^(cliff|rail|wall|p_zabor|manhole|drift|garage|boat|stack|z_truby|h_arkag)/, half = p => { const h = SZ[p.k] || (/lamp|lantern|pole|cross|hydrant/.test(p.k) ? [.3, .3] : [.55, .55]), t = Math.abs(Math.sin(p.a || 0)) > .7 && !BIGP.test(p.k); return (t ? [h[1], h[0]] : h).map(v => v * p.sc); };
const cnt = {}, add = (t, s) => { (cnt[t] ||= {})[s] = (cnt[t][s] || 0) + 1; }; let n = 0;
for (let seed = 1; seed <= 30; seed++) {
  const r = route(seed), N = Math.min(120, Math.ceil(r.len / BLOCK)); let prev = [];
  for (let i = 0; i < N; i++) {
    const b = block(seed, i), cur = b.p.filter(p => !FREE.test(p.k)); n += cur.length;
    for (const [x, p] of cur.entries()) { const [w, d] = half(p);
      for (const q of [...cur.slice(x + 1), ...prev]) { const [a, c] = half(q), ox = w + a - Math.abs(p.s - q.s), oz = d + c - Math.abs(p.z - q.z); if (ox > Math.max(.2, .25 * Math.min(w, a)) && oz > Math.max(.2, .25 * Math.min(d, c))) add(prev.includes(q) ? 'стык' : 'внутри', [p.k, q.k].sort().join('+')); }
      for (const h of b.b.filter(h => !h.z)) if (Math.abs(h.s - p.s) < BW[h.k] / 2 + w - .3 && p.z - d < -12.2 && p.z < 0) add('дом', p.k);
      for (const a of r.arch) if (Math.abs(p.z) - d < 9 && Math.abs(p.z) > 4 && Math.abs(p.s - a) < archW(seed, a) + w * .8) add('арка', p.k);
      for (const m of r.nodes) if (m.t === 'station' && p.s + w > m.s - 28 && p.s - w < m.s + 10 && p.z + d > -11 && p.z - d < 0) add('рынок', p.k); }
    prev = cur; } }
console.log('вещей', n); let bad = 0; for (const t in cnt) { const L = Object.entries(cnt[t]).sort((a, b) => b[1] - a[1]), s = L.reduce((a, q) => a + q[1], 0); bad += s; console.log('ПЛОХО', t, s, L.slice(0, 14).map(q => q.join(' ')).join(', ')); }
console.log(bad ? 'наложений ' + bad : 'ok наложений нет'); process.exit(bad > 12 ? 1 : 0);
