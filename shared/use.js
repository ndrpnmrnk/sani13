// Что сделает клавиша E. Одна функция для сервера и подсказок на экране.
import { W, FURN, COALBOX, nearGap, panelsOf, carC, carAt, closed, gapX } from './train.js'; import { HEROES, capOf } from './data.js';
export const pileAt = o => o && (o.k === 'coal' ? [1, -8.2] : [-9.2, -7.9]);   // куча угля есть на каждой вылазке
export const CARRY = 4, hyp = Math.hypot;
export const maxPan = mods => 3 + (mods.armor || 0);
export function pickUse(w, p) {   // w: phase, cars, pan[], mods, stock, players, obj, stalls
  const n = w.cars.length, P = panelsOf(w.cars); if (p.mg) return { k: 'mg', off: 1 };
  for (const q of w.players) if (q.down && q !== p && q.n !== p.n && q.lv === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.9) return { k: 'revive', q };
  if (p.lv === 1) {
    if (p.coal > 0 && hyp(p.x - FURN.x, p.z - FURN.z) < 1.55) return { k: 'feed' };
    if (hyp(p.x - COALBOX.x, p.z - COALBOX.z) < 1.7) { const go = w.phase === 'ride' || w.phase === 'tut'; if (p.coal > 0 && (!go || !w.stock) && w.stock < capOf(w.mods, w.cars)) return { k: 'load' }; if (go && p.coal < CARRY && w.stock > 0) return { k: 'take' }; }
    const c = carAt(p.x, n); if (c > 0 && w.cars[c] === 'gun' && Math.abs(p.x - carC(c)) < 1.5 && Math.abs(p.z) > .5 && !w.players.some(q => q.mg && q !== p && q.n !== p.n && Math.abs(q.x - p.x) < 2 && Math.sign(q.z) === Math.sign(p.z))) return { k: 'mg', c, s: Math.sign(p.z) };
  }
  let b = -1, bd = 9; const mx = maxPan(w.mods); P.forEach((q, i) => { if (w.pan[i] === undefined || w.pan[i] > mx - .5) return; const dx = Math.abs(q.x - p.x); let ok = false; if (q.s === 0) ok = p.lv > 0 && dx < 1.5 && Math.abs(p.z) < 1.3; else if (dx < q.w + .15) ok = p.lv === 1 ? Math.sign(p.z) === q.s && Math.abs(p.z) > .9 : p.lv === 0 && Math.sign(p.z) === q.s && Math.abs(p.z) < W + 1.7; if (ok && dx < bd) { bd = dx; b = i; } }); if (b >= 0) return { k: 'fix', i: b };
  if (p.lv > 0) { const [g, d] = nearGap(p.x, n); if (d < (p.lv === 2 ? 1.2 : .75) && (closed(w.cars[g]) || (g + 1 < n && closed(w.cars[g + 1])))) { if (p.lv === 1 && w.phase !== 'tut') return { k: 'up', g }; if (p.lv === 2) return { k: 'dn', g }; } }
  if (p.lv === 0 || p.lv === 1) {
    const o = w.obj, pl = w.phase === 'stop' && pileAt(o); if (pl && p.lv === 0 && p.coal < CARRY && hyp(p.x - pl[0], p.z - pl[1]) < 2.3) return { k: 'pile' }; if (o && !o.done && p.lv === 0) { if (o.k === 'switch' && hyp(p.x - o.x, p.z - o.z) < 1.9) return { k: 'lever' }; }
    if (p.lv === 0 && w.stalls) for (let i = 0; i < w.stalls.length; i++) { const s = w.stalls[i]; if (Math.abs(p.x - s.x) < 1.7 && p.z < -6.2 && !(s.done && s.pool)) return { k: 'stall', i }; }
  }
  return null;
}
// ближайшая к игроку точка врага (призрачный паровоз длинный)
export const ex = (e, px) => e.t === 13 ? Math.max(e.x - 5.5, Math.min(e.x + 5.5, px)) : e.x;
