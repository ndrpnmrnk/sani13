// Что сделает клавиша E. Одна функция для сервера и подсказок на экране.
import { pick24 } from './split24.js'; import { gate31, GF31 } from './ev31.js'; import { pick30 } from './ev30.js'; import { pick26, lift26 } from './npc26u.js'; import { canLift } from './eq13.js'; import { TREE, W, FURN, COALBOX, DEP, nearGap, panelsOf, carC, carX, carAt, closed, gapX, fuRect, TL, tailX } from './train.js'; import { ELKA, RUB, MOUNT, CEH } from './route.js'; import { capOf, FURN_UP, BUNK_UP, FU, lv } from './data.js';
// кучи угля: на угольной вылазке три, каждая кончается; на остальных одна запасная. [x, z, сколько осталось, номер]
export const piles = o => !o || o.k === 'clean' ? [] : o.k === 'coal' || o.k === 'gnt' ? (o.nests || []).map((q, i) => [q.x, q.z, q.hp, i]).filter(q => q[2] > .001) : [o.k === 'belt' || o.k === 'tir' ? [-13.4, 6.6, 1, -1] : o.k === 'budka' ? [-9.2, -5.7, 1, -1] : [-9.2, -7.9, 1, -1]];
export const pileAt = (o, p) => piles(o).sort((a, b) => hyp(a[0] - p.x, a[1] - p.z) - hyp(b[0] - p.x, b[1] - p.z))[0] || null;
export const CARRY = 4, hyp = Math.hypot, carryOf = p => CARRY + 2 * lv(p, 'back');
export const SIG = [[33.4, -7.9], [33.4, 7.9]];   // вывески развилки: у левого и правого пути, впереди паровоза
export const maxPan = mods => 3 + (mods.armor || 0);
function fixAt(w, p, P) { let b = -1, bd = 9; const mx = maxPan(w.mods); P.forEach((q, i) => { if (w.pan[i] === undefined || w.pan[i] > mx - .5) return; const dx = Math.abs(q.x - p.x); let ok = false; if (q.s === 0) ok = p.lv > 0 && dx < 1.5 && Math.abs(p.z) < 1.3; else if (dx < q.w + .15) ok = p.lv === 1 ? Math.sign(p.z) === q.s && Math.abs(p.z) > (q.c ? .9 : .25) : p.lv === 0 && Math.sign(p.z) === q.s && Math.abs(p.z) < W + 1.7; if (ok && dx < bd) { bd = dx; b = i; } }); if (b >= 0) return { k: 'fix', i: b }; return null; }
// пулемёт — своя клавиша F, чтобы не спорил с починкой стены
export function pickGun(w, p) { return p.mg ? { off: 1 } : null; }   // турели стреляют сами, сесть за них нельзя
// поменять предмет в кармане на лежащий: только если рядом нет другого дела на E
const pas13 = (w, p) => { if (!w.pas || p.down || p.mg) return null; for (const q of w.pas) if (q.st === 2 && (q.lv || 0) === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.8) return { k: 'pup', q }; if (p.lv) return null; if (w.pas.some(q => (q.st === 1 || q.st === 2) && q.n === p.n)) return null; for (const q of w.pas) if (q.st === 0 && hyp(q.x - p.x, q.z - p.z) < 3) return { k: 'call', q }; return null; };   // пассажиры: поднять или позвать
const cann13 = (w, p) => { if (p.lv !== 1 || p.carry || p.hold || p.mg || w.phase === 'station' || w.phase === 'lobby') return null; const c = carAt(p.x, w.cars.length); return c > 0 && w.cars[c] === 'cann' && Math.abs(p.x - carC(c)) < 1.9 && !w.players.some(q => q.cn) ? { k: 'cann', c } : null; };
const lant13 = (w, p) => { const o = w.obj; if (o?.k !== 'tun' || o.done || !o.hot || o.hot === p.n + 1) return null; return hyp(o.x - p.x, o.z - p.z) < 1.8 ? { k: 'lamp' } : null; };   // забрать фонарь у товарища
const ride = (w, p) => { if (p.mg || p.carry || p.hold || p.hero === 'topt' || p.down || !/^(ride|stop|boss|tut)$/.test(w.phase)) return null; for (const q of w.players) if (q.hero === 'topt' && q.n !== p.n && !q.down && !q.dead && !(q.kom > 0) && !q.hid && q.lv === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.7 && !w.players.some(o => o.rid === q.n)) return { k: 'ride', q }; return null; };   // сесть к медведю на спину
// подвязать ветки ёлки: нужен «Садовый набор», TRIM гаек из кассы за единицу прочности
export const TRIM = 10;
const trim14 = (w, p) => p.lv === 1 && !p.mg && !p.down && w.hp !== undefined && w.mods?.u_trim && w.hp < w.max - 1 && w.bank >= TRIM && TREE.q && hyp(p.x - TREE.x, p.z - TREE.z) < 2.3 ? { k: 'trim' } : null;
// уголь из рук в турель-самовар: чью угодно, если она ещё не раскалена
const stoke22 = (w, p) => { if (!(p.coal > 0) || p.mg || p.hold || p.carry || p.down) return null; let b = null, bd = 1.7; for (const q of w.tur || w.pr || []) { if (w.tur ? q.sn || q.ht > 1.5 : q.k !== 5 || q.fd) continue; const d = hyp(q.x - p.x, q.z - p.z); if (q.lv === p.lv && d < bd) { bd = d; b = q; } } return b ? { k: 'stoke', q: b } : null; };
export function pickUse(w, p) { if (p.cn) return p.cn === 1 ? { k: 'coff' } : p.cn === 3 ? { k: 'off30' } : null; const u = pick24(w, p) || pas13(w, p) || pick26(w, p) || !w.players.some(q => q.down && q.n !== p.n && q.lv === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.9) && pick30(w, p) || pick0(w, p) || stoke22(w, p) || cann13(w, p) || lant13(w, p) || ride(w, p) || (canLift(w, p) ? { k: 'lift' } : null) || trim14(w, p) || lift26(w, p); if (u || p.mg || !p.item || !w.pr) return u; let b = null, bd = 1.5; for (const q of w.pr) if (q.k === 21 && q.lv === p.lv) { const d = hyp(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = q; } } return b ? { k: 'swap', q: b } : u; }
function pick0(w, p) {   // w: phase, cars, pan[], mods, stock, players, obj, stalls
  const n = w.cars.length, P = panelsOf(w.cars), CR = carryOf(p); if (p.mg) return fixAt(w, p, P);   // за пулемётом E чинит стену рядом, встать — F
  if (p.rid !== undefined) return { k: 'offr' }; for (const q of w.players) if (q.down && q !== p && q.n !== p.n && q.lv === p.lv && hyp(q.x - p.x, q.z - p.z) < 1.9) return { k: 'revive', q };
  if (p.lv === 0 && w.obj?.k === 'belt' && !w.obj.done) { if (p.hold) { for (let l = 0; l < (w.obj.parts?.length || 0); l++) { const g = gate31(l); if (hyp(g[0] - p.x, g[1] - p.z) < 2.6) return { k: 'gput31', i: l }; } } else { let b = -1, bd = 1.9; w.obj.nests.forEach((q, i) => { const d = hyp(q.x - p.x, q.z - p.z); if (d < bd && GF31(q) === 2) { bd = d; b = i; } }); if (b >= 0) return { k: 'gpick31', i: b }; } }
  const m = w.obj && !w.obj.done ? w.obj : null, tl = TL.o > .8;
  if (m && p.lv === 0 && m.parts) {
    if ((m.k === 'boil' || m.k === 'klad') && p.hold) { for (const q of MOUNT) if (hyp(p.x - q[0], p.z - q[1]) < 2) return { k: 'mount' }; } if (m.k === 'boil' && m.st === 2 && hyp(p.x - MOUNT[1][0], p.z - MOUNT[1][1]) < 2.4) return { k: 'crank' };
    if (m.k === 'tree') { if (p.hold && hyp(p.x - ELKA[0], p.z - ELKA[1]) < 4) return { k: 'mount' }; if (m.st === 0 && hyp(p.x - 1.2, p.z + 12.8) < 2.6) return { k: 'talk' }; if (m.st === 2 && hyp(p.x - RUB[0], p.z - RUB[1]) < 2.1) return { k: 'rub' }; }
    if (!p.hold && m.st === 1) for (let i = 0; i < m.parts.length; i++) { const q = m.parts[i]; if (!q.s && hyp(q.x - p.x, q.z - p.z) < 2 && !(m.k === 'boil' && !m.hot && q.x < CEH.gate[0] && q.x > -8 && q.z < -18.5 && p.x > CEH.gate[2] - .1)) return { k: 'ptake', i }; }
  }
  if (m && m.k === 'fin' && m.st === 2 && p.lv === 1 && hyp(p.x - FURN.x, p.z - FURN.z) < 1.8) return { k: 'vent9' };
  // на пожаре лестница важнее: у стыка E всегда лезет вверх или вниз, тушат с полушага в сторону
  if (m && m.k === 'fire' && m.st && p.lv && w.phase !== 'tut') { const [g, d] = nearGap(p.x, n); const sn = p.sno > 2 ? 9 : Math.min(9, ...(m.nests || []).filter(q => q.hp * (q.max || 1) > .1 && (w.cars[carAt(q.x, n)] === 'tree' ? 1 : 2) === p.lv).map(q => hyp(q.x - p.x, q.z - p.z))); if (d < (p.lv === 2 ? 1 : .75) && d <= sn && (closed(w.cars[g]) || g + 1 < n && closed(w.cars[g + 1]))) return { k: p.lv === 1 ? 'up' : 'dn', g }; }
  if (m && m.k === 'fire' && m.st && p.lv) { if (m.st === 2 && p.lv === 2 && Math.abs(p.x - m.x) < 2.5) return { k: 'shove' };
    let b = -1, bd = p.lv === 2 ? 4.6 : 3.6; (m.cells || []).forEach((v, i) => { if (v > .02) { const d = Math.abs(carC(i >> 2) - ((i & 3) - 1.5) * 2.5 - p.x); if (d < bd) { bd = d; b = i; } } }); if (p.sno > 0 && p.lv === 2 && m.st === 1 && Math.abs(p.x - m.x) < 4.2 && b < 0) return { k: 'douse', i: Math.round((carC(carAt(m.x, n)) - m.x) / 2.5 + 1.5) + carAt(m.x, n) * 4 }; if (p.sno > 0 && b >= 0) return { k: 'douse', i: b };
    if (!(p.sno > 2)) { let j = -1, jd = 1.75; (m.nests || []).forEach((q, i) => { const d = hyp(q.x - p.x, q.z - p.z), l = w.cars[carAt(q.x, n)] === 'tree' ? 1 : 2; if (q.hp * (q.max || 1) > .1 && l === p.lv && d < jd) { jd = d; j = i; } }); if (j >= 0) return { k: 'scoop', i: j }; }
  }
  if (tl && p.lv === 1 && !closed(w.cars[TL.i - 1]) && Math.abs(p.x - gapX(TL.i - 1)) < 1.3) return { k: 'leap', d: -1 };
  if (tl && p.lv === 2) { const a = carX(TL.i - 1).x0, t = tailX(); if (p.x > a - .5 && p.x < a + 1.7) return { k: 'leap', d: -1 }; if (p.x > t - 1.6 && p.x < t + .5) return { k: 'leap', d: 1 }; if (m && m.k === 'tail' && m.st === 2 && Math.abs(p.x - t + 2.7) < 1.15) return { k: 'winch' }; }
  if (p.lv === 1) {
    const c0 = carAt(p.x, n), k0 = w.cars[c0], X0 = c0 > 0 ? carC(c0) : 0; if (k0 === 'kitch' && p.x - X0 > -3.6 && p.x - X0 < 1.4 && p.z < -.2 && w.phase !== 'station' && !p.fed) return { k: 'cup' }; if (k0 === 'post' && p.x - X0 > -3.6 && p.x - X0 < 1.8 && p.z < .9 && w.phase !== 'station' && !p.mail) return { k: 'mail' }; if (k0 === 'bank' && Math.abs(p.x - X0) < 2.1 && p.z < .3 && w.phase !== 'lobby' && (w.dep || 0) < (w.mods.u_bank ? 80 : 40) && w.bank >= 10) return { k: 'dep' }; if (k0 === 'casino' && hyp(p.x - X0 + 2.6, p.z + 1.35) < 1.85) return { k: 'spin' };
    if (p.coal > 0 && hyp(p.x - FURN.x, p.z - FURN.z) < 1.55) return { k: 'feed' };
    if (hyp(p.x - COALBOX.x, p.z - COALBOX.z) < 1.7) { const go = w.phase === 'ride' || w.phase === 'tut'; if (p.coal > 0 && (!go || !w.stock) && w.stock < capOf(w.mods, w.cars)) return { k: 'load' }; if (go && p.coal < CR && w.stock > 0) return { k: 'take' }; }
  }
  const fx = fixAt(w, p, P); if (fx) return fx;
  if (p.lv > 0) { const [g, d] = nearGap(p.x, n); if (d < (p.lv === 2 ? 1.4 : .95) && (closed(w.cars[g]) || (g + 1 < n && closed(w.cars[g + 1])))) { if (p.lv === 1 && w.phase !== 'tut') return { k: 'up', g }; if (p.lv === 2) return { k: 'dn', g }; } }
  if (p.lv === 0 || p.lv === 1) {
    const o = w.obj, pl = w.phase === 'stop' && pileAt(o, p); if (pl && p.lv === 0 && p.coal < CR && hyp(p.x - pl[0], p.z - pl[1]) < 2.3) return { k: 'pile', i: pl[3] }; if (o && o.k === 'fork' && p.lv === 0) for (const i of [0, 1]) if (hyp(p.x - SIG[i][0], p.z - SIG[i][1]) < 2.2) return { k: 'vote', i }; if (o && !o.done && p.lv === 0) { if (o.k === 'switch' && hyp(p.x - o.x, p.z - o.z) < 1.9) return { k: 'lever' }; }
    if (p.lv === 0 && w.stalls) for (let i = 0; i < w.stalls.length; i++) { const q = w.stalls[i]; if (q.k === 'cars') { if (hyp(p.x - DEP.till[0], p.z - DEP.till[1]) < 1.9 && !q.done) return { k: 'stall', i }; continue; } if (q.k === 'flea') { if (!p.carry && Math.abs(p.x - q.x) < 2.7 && p.z < -6.2) { const j = Math.max(0, Math.min(2, Math.round((p.x - q.x) / 1.75) + 1)); if (q.o[j] && !q.o[j].gone) return { k: 'stall', i, j }; } continue; } if (Math.abs(p.x - q.x) < 1.9 && p.z < -6.2) return { k: 'stall', i }; }
  }
  return null;
}
// что можно улучшить с этого места (станция, отдельная клавиша C): топка, ящик угля или мебель; key выбирает одно
export function upgrades(w, p) {
  if (p.lv !== 1 || w.phase !== 'station' || p.carry) return []; const L = [], d0 = hyp(p.x - FURN.x, p.z - FURN.z), d1 = hyp(p.x - COALBOX.x, p.z - COALBOX.z); if (d0 < 1.75) L.push({ k: 'fl', l: (w.fl || 0) + 1, c: FURN_UP[w.fl || 0], max: (w.fl || 0) > 2, d: d0 * .7, x: -1, z: 0 }); if (d1 < 1.8) L.push({ k: 'bk', l: (w.mods.bunker || 0) + 1, c: BUNK_UP[w.mods.bunker || 0], max: (w.mods.bunker || 0) > 2, d: d1 * .7, x: COALBOX.x, z: 1.75 });
  for (const f of w.cars.fu || []) { const [a, b, c, e] = fuRect(f), d = hyp(p.x - Math.max(a, Math.min(c, p.x)), p.z - Math.max(b, Math.min(e, p.z))); if (d < 1.15) L.push({ k: f.k, f, l: f.l, max: f.l > 2, d, x: (a + c) / 2, z: (b + e) / 2 }); } return L.sort((a, b) => a.d - b.d);
}
// ближайшая к игроку точка врага (призрачный паровоз длинный)
export const ex = (e, px) => e.t === 13 ? Math.max(e.x - 5.5, Math.min(e.x + 5.5, px)) : e.x;
