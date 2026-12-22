// Что сделает клавиша E. Одна функция для сервера и подсказок на экране.
import { W, FURN, COALBOX, DEP, nearGap, panelsOf, carC, carAt, closed, gapX, freeCell, cellPos } from './train.js'; import { capOf, FURN_UP, BUNK_UP, lv } from './data.js';
export const pileAt = o => o && (o.k === 'coal' ? [1, -8.2] : [-9.2, -7.9]);   // куча угля есть на каждой вылазке
export const CARRY = 4, hyp = Math.hypot, carryOf = p => CARRY + 2 * lv(p, 'back');
export const SIG = [[14.5, -5.6], [14.5, 5.6]];   // семафоры развилки: верхний и нижний путь
export const maxPan = mods => 3 + (mods.armor || 0);
export function pickUse(w, p) {   // w: phase, cars, pan[], mods, stock, players, obj, stalls
  const n = w.cars.length, P = panelsOf(w.cars), CR = carryOf(p); if (p.mg) return { k: 'mg', off: 1 };
  for (const q of w.players) if (q.down && q !== p && q.n !== p.n && q.lv === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.9) return { k: 'revive', q };
  if (p.lv === 1 && p.carry && w.phase === 'station') { const q = freeCell(w.cars, p.x, p.z); if (q) return { k: 'place', ...q }; }
  if (p.lv === 1 && w.phase === 'station') {
    if (hyp(p.x - FURN.x, p.z - FURN.z) < 1.55 && !p.coal && (w.fl || 0) < 3) return { k: 'upg', t: 'fl', c: FURN_UP[w.fl || 0] };
    if (hyp(p.x - COALBOX.x, p.z - COALBOX.z) < 1.7 && !p.coal && (w.mods.bunker || 0) < 3) return { k: 'upg', t: 'bk', c: BUNK_UP[w.mods.bunker || 0] };
    let b = null, bd = 1.35; for (const q of w.cars.fu || []) { const [x, z] = cellPos(q.c, q.i), d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = q; } } if (b && !p.carry) return { k: 'upg', t: 'fu', f: b, max: b.l > 2 };
  }
  if (p.lv === 1) {
    const c0 = carAt(p.x, n), k0 = w.cars[c0], X0 = c0 > 0 ? carC(c0) : 0; if (k0 === 'kitch' && p.x - X0 > -3.6 && p.x - X0 < 1.4 && p.z < -.2 && w.phase !== 'station' && !p.fed) return { k: 'cup' }; if (k0 === 'casino' && hyp(p.x - X0 + 2.6, p.z + 1.35) < 1.85) return { k: 'spin' };
    if (p.coal > 0 && hyp(p.x - FURN.x, p.z - FURN.z) < 1.55) return { k: 'feed' };
    if (hyp(p.x - COALBOX.x, p.z - COALBOX.z) < 1.7) { const go = w.phase === 'ride' || w.phase === 'tut'; if (p.coal > 0 && (!go || !w.stock) && w.stock < capOf(w.mods, w.cars)) return { k: 'load' }; if (go && p.coal < CR && w.stock > 0) return { k: 'take' }; }
    const c = carAt(p.x, n); if (c > 0 && w.cars[c] === 'gun' && Math.abs(p.x - carC(c)) < 1.5 && Math.abs(p.z) > .5 && !w.players.some(q => q.mg && q !== p && q.n !== p.n && Math.abs(q.x - p.x) < 2 && Math.sign(q.z) === Math.sign(p.z))) return { k: 'mg', c, s: Math.sign(p.z) };
  }
  let b = -1, bd = 9; const mx = maxPan(w.mods); P.forEach((q, i) => { if (w.pan[i] === undefined || w.pan[i] > mx - .5) return; const dx = Math.abs(q.x - p.x); let ok = false; if (q.s === 0) ok = p.lv > 0 && dx < 1.5 && Math.abs(p.z) < 1.3; else if (dx < q.w + .15) ok = p.lv === 1 ? Math.sign(p.z) === q.s && Math.abs(p.z) > .9 : p.lv === 0 && Math.sign(p.z) === q.s && Math.abs(p.z) < W + 1.7; if (ok && dx < bd) { bd = dx; b = i; } }); if (b >= 0) return { k: 'fix', i: b };
  if (p.lv > 0) { const [g, d] = nearGap(p.x, n); if (d < (p.lv === 2 ? 1.2 : .75) && (closed(w.cars[g]) || (g + 1 < n && closed(w.cars[g + 1])))) { if (p.lv === 1 && w.phase !== 'tut') return { k: 'up', g }; if (p.lv === 2) return { k: 'dn', g }; } }
  if (p.lv === 0 || p.lv === 1) {
    const o = w.obj, pl = w.phase === 'stop' && pileAt(o); if (pl && p.lv === 0 && p.coal < CR && hyp(p.x - pl[0], p.z - pl[1]) < 2.3) return { k: 'pile' }; if (o && o.k === 'fork' && p.lv === 0) for (const i of [0, 1]) if (hyp(p.x - SIG[i][0], p.z - SIG[i][1]) < 2.2) return { k: 'vote', i }; if (o && !o.done && p.lv === 0) { if (o.k === 'switch' && hyp(p.x - o.x, p.z - o.z) < 1.9) return { k: 'lever' }; }
    if (p.lv === 0 && w.stalls) for (let i = 0; i < w.stalls.length; i++) { const q = w.stalls[i]; if (q.k === 'cars') { if (hyp(p.x - DEP.till[0], p.z - DEP.till[1]) < 1.6 && !q.done) return { k: 'stall', i }; continue; } if (q.k === 'flea') { if (!p.carry && Math.abs(p.x - q.x) < 2.7 && p.z < -6.2) { const j = Math.max(0, Math.min(2, Math.round((p.x - q.x) / 1.75) + 1)); if (q.o[j] && !q.o[j].gone) return { k: 'stall', i, j }; } continue; } if (Math.abs(p.x - q.x) < 1.9 && p.z < -6.2) return { k: 'stall', i }; }
  }
  return null;
}
// ближайшая к игроку точка врага (призрачный паровоз длинный)
export const ex = (e, px) => e.t === 13 ? Math.max(e.x - 5.5, Math.min(e.x + 5.5, px)) : e.x;
