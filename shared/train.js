// Геометрия поезда. x отсчитывается от паровоза, вперёд +x. Уровни: 0 земля, 1 внутри, 2 крыша.
import { FU } from './data.js';
export const W = 2.6, IN = 2.2, LOCO = { x0: -6, x1: 6.4 }, FURN = { x: -1.55, z: 0 }, LVY = [0, 1.17, 4.02, 5.7];
// угон: вагоны с номера TL.i отцеплены и отстали на TL.o метров. Ставится перед каждым расчётом комнаты
export const TL = { i: 99, o: 0 }; export const FAR = 30;   // на столько метров отстаёт угнанный хвост
export const setTail = (i, o) => { TL.i = o > 0 ? i : 99; TL.o = o > 0 ? o : 0; };
const of_ = i => i >= TL.i ? TL.o : 0;
// площадка между вагонами: ширина и шаг вагонов. Вагон длиной 10
export const GAPW = 1.4, PITCH = 10 + GAPW;
export const carX = i => i === 0 ? { x0: LOCO.x0, x1: LOCO.x1 } : { x0: -6 - PITCH * i - of_(i), x1: 4 - PITCH * i - of_(i) };
export const carC = i => i === 0 ? -3.1 : -1 - PITCH * i - of_(i);
export const carNo = x => Math.round((-1 - x) / PITCH);   // к какому вагону ближе точка (без угнанного хвоста)
export const gapX = i => -6 - GAPW / 2 - PITCH * i - of_(i); 
export const tailX = () => carX(TL.i).x1;                    // передний край отцепленного хвоста            // площадка после вагона i
export const rear = n => carX(n - 1).x0;
export const COALBOX = { x: 2.7 - PITCH, z: 1.35 }, TRX = -1 - PITCH, TREE = { x: TRX, z: 0, r: 1.25, q: 1.2 };
// где стоит ёлка: карликовую уносят в другой вагон. Ставится перед каждым расчётом комнаты, как и угнанный хвост; q 0 — её несут
export const setTree = (x, z, q) => { TREE.x = x ?? TRX; TREE.z = z || 0; TREE.q = q ?? 1.2; };
// мебель: круги, через которые нельзя пройти (dx, z, r)
const F = { loco: [], tree: [[3.7, 1.75, .72], [-3.3, -1.7, .75], [-3.3, 1.7, .6], [2.6, -1.8, .4]], plac: [-3.2, 0, 3.2].flatMap(x => [-.6, .5].flatMap(d => [[x + d, 1.85, .72], [x + d, -1.85, .72]])), cann: [[0, 0, .95], ...[-3.4, 3.4].flatMap(x => [[x, 1.9, .6], [x, -1.9, .6]])], kitch: [[-3.6, -1.8, .7], [-2.4, -1.8, .7], [-1.2, -1.8, .7], [0, -1.8, .7], [.8, -1.8, .6], [-3.4, 1.75, .5], [-1.4, 1.75, .5], [.6, 1.75, .5], [2.8, -1.95, .6], [3.6, -1.95, .6]], tesla: [-1, 1].flatMap(s => [[-2.9, 1.8 * s, .6], [2.9, 1.8 * s, .6], [-4.2, 2.05 * s, .5], [4.2, 2.05 * s, .5], [-.9, 1.98 * s, .58], [0, 1.98 * s, .58], [.9, 1.98 * s, .58]]), bank: [[-.65, -2, .8], [0, -2, .8], [.65, -2, .8], [-1.62, -1.95, .55], [1.62, -1.95, .55], ...[-3.8, -3.1, -2.5, 2.5, 3.1, 3.8].map(x => [x, -2.2, .5]), [-.95, 1.95, .55], [0, 1.95, .55], [.95, 1.95, .55], [-3.2, 1.9, .62], [3.2, 1.9, .62], [-4.2, 1.85, .4], [4.2, 1.85, .4]], casino: [[-2.6, -1.35, 1.0], [.7, -1.65, .75], [2.0, -1.65, .75], [-3.3, 1.95, .6], [-1.9, 1.95, .6], [-.5, 1.95, .6], [.9, 1.95, .6]], armor: [[-1.6, 1.9, .65], [1.6, 1.9, .65], [-1.6, -1.9, .65], [1.6, -1.9, .65]], coach: [-3.3, -.6, 2.3].flatMap(x => [[x - .85, 1.75, .55], [x + .85, 1.75, .55], [x - .85, -1.75, .55], [x + .85, -1.75, .55]]), gun: [[-3.6, 2.1, .55], [3.7, 2.1, .55], [-3.6, -2.1, .55], [3.7, -2.1, .55]], med: [[-3.2, 1.9, .7], [-2.4, 1.9, .6], [.2, 1.9, .7], [-3.2, -1.9, .7], [.2, -1.9, .7], [3.6, -1.6, .5], [3.7, 1.8, .5]], work: [[-3.2, -1.9, .65], [-1.6, -1.9, .65], [2.8, -1.6, .7], [-3.2, 2.05, .55], [-.6, 2.05, .55], [2.4, 2.05, .55]], post: [[-3, -1.8, .7], [-2, -1.8, .7], [-1, -1.8, .7], [0, -1.8, .7], [.8, -1.8, .6], [1.75, -1.75, .6], [3, -1.8, .6], [4, -1.8, .7], [-3.6, 1.8, .55], [-2.7, 1.8, .5], [-1.8, 1.8, .55], [.3, 1.8, .55], [1.2, 1.8, .55], [2.2, 1.8, .55], [3.7, 1.8, .7]], coal: [[-3, 1.8, .7], [-1.2, 1.8, .7], [.8, 1.8, .7], [2.6, 1.8, .7], [-3, -1.8, .7], [-1.2, -1.8, .7], [.8, -1.8, .7], [2.6, -1.8, .7]] };
// мебель с барахолки стоит в кабине паровоза на сетке: 7 клеток вдоль, по две у каждой стены; середина всегда свободна
export const GR = { x0: -5.72, c: .62, nx: 7, z: [-2.44, -1.82, 1.2, 1.82] };
export const fuSize = (k, r) => r & 1 ? [FU[k].s[1], FU[k].s[0]] : FU[k].s;
export const fuRect = q => { const [w, h] = fuSize(q.k, q.r), x = GR.x0 + q.x * GR.c, z = GR.z[q.y]; return [x, z, x + w * GR.c, z + h * GR.c]; };
export const fuPos = q => { const r = fuRect(q); return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2]; };
export function fuFits(fu, k, x, y, r) { if (!FU[k]) return false; const [w, h] = fuSize(k, r); if (!(x >= 0 && y >= 0) || x + w > GR.nx || y + h > 4 || (y < 2 && y + h > 2)) return false; for (const q of fu || []) { const [a, b] = fuSize(q.k, q.r); if (x < q.x + a && q.x < x + w && y < q.y + b && q.y < y + h) return false; } return true; }
export function fuSpot(fu, k) { for (const r of [0, 1]) for (const y of [0, 1, 2, 3]) for (let x = 0; x < GR.nx; x++) if (fuFits(fu, k, x, y, r)) return { x, y, r: r + (y > 1 ? 2 : 0) }; return null; }   // первое место, куда вещь влезет
const pushFu = (o, fu, R) => { for (const q of fu) { const [x0, z0, x1, z1] = fuRect(q), a = o.x - x0 + R, b = x1 + R - o.x, c = o.z - z0 + R, d = z1 + R - o.z; if (a <= 0 || b <= 0 || c <= 0 || d <= 0) continue; const w = z0 < 0 ? d : c, m = Math.min(a, b, w); if (m === w) o.z = z0 < 0 ? z1 + R : z0 - R; else if (m === a) o.x = x0 - R; else o.x = x1 + R; } };
export const closed = k => k !== 'loco' && k !== 'tree';
export function carAt(x, n) { if (x > LOCO.x1) return -1; if (x >= LOCO.x0) return 0; let i = Math.floor((-6 - GAPW - x) / PITCH) + 1; if (TL.o && i >= TL.i) { i = Math.floor((-6 - GAPW - x - TL.o) / PITCH) + 1; if (i < TL.i) return -1; } if (i < 1 || i >= n) return -1; return x >= carX(i).x0 && x <= carX(i).x1 ? i : -1; }
export function nearGap(x, n) { let b = -1, d = 1e9; for (let i = 0; i < n; i++) { const q = Math.abs(gapX(i) - x); if (q < d) { d = q; b = i; } } if (TL.o) { const q = Math.abs(gapX(TL.i - 1) - TL.o - x); if (q < d) { d = q; b = TL.i - 1; } } return [b, d]; }
export function inLim(x, n) {                       // полуширина прохода внутри поезда
  if (x > -1.15 || x < rear(n) - .9) return 0; if (TL.o > .8 && x < gapX(TL.i - 1) - .75 && x > gapX(TL.i - 1) - TL.o + .75) return 0; const [, d] = nearGap(x, n); if (d < GAPW / 2 + .12) return IN; if (d < GAPW / 2 + .5) return .82; return IN;
}
export function moveIn(o, nx, nz, cars, moving, foe) {   // шаг внутри вагонов; возвращает новый уровень
  const n = cars.length; let L = inLim(nx, n); if (L > 0 && Math.abs(o.z) <= L + .05) o.x = nx; else if (L > 0 && L < 1 && Math.abs(nx - o.x) > 1e-4) nz = o.z - Math.sign(o.z) * Math.min(Math.abs(o.z) - L, Math.abs(nx - o.x));   // у двери плавно соскальзываем в проём
  L = inLim(o.x, n); const [, d] = nearGap(o.x, n);
  if (Math.abs(nz) > L && d < GAPW / 2 + .12 && !moving) { o.z = nz; if (Math.abs(nz) > W + .25) return 0; } else o.z = Math.max(-L, Math.min(L, nz));
  if (TREE.q) { const dx = o.x - TREE.x, dz = o.z - TREE.z, r = TREE.q + .32, q = dx * dx + dz * dz; if (q < r * r && q > 1e-6) { const s = Math.sqrt(q), m = (r - s) / s; o.x += dx * m; o.z += dz * m; } }
  const c = carAt(o.x, n); if (c >= 0) { const X = carC(c), k = cars[c]; for (const f of F[k]) { const dx = o.x - X - f[0], dz = o.z - f[1], r = f[2] + .32, q = dx * dx + dz * dz; if (q < r * r && q > 1e-6) { const s = Math.sqrt(q), m = (r - s) / s; o.x += dx * m; o.z += dz * m; } } if (!c && !foe && cars.fu?.length) pushFu(o, cars.fu, .3); const l2 = inLim(o.x, n); o.z = Math.max(-l2, Math.min(l2, o.z)); }
  return 1;
}
// пропасть между крышами: пешком не перейти
export const roofX = (x, nx) => { if (TL.o < .8) return nx; const a = carX(TL.i - 1).x0, b = tailX(), m = (a + b) / 2; return x >= m ? Math.max(a + .1, nx) : Math.min(b - .1, nx); };
export const roofFrom = cars => cars.findIndex(closed);
export function moveRoof(o, nx, nz, cars, moving) { const n = cars.length, a = roofFrom(cars), hi = carX(a).x1 - .1, lo = rear(n) + .1; o.x = roofX(o.x, Math.max(lo, Math.min(hi, nx))); if (!moving && Math.abs(nz) > W) { o.z = nz; return 0; } o.z = Math.max(-2.3, Math.min(2.3, nz)); return 2; }
export function pushOut(o, r, n, canEnter) {        // земля: не пускать сквозь поезд; на площадке можно подняться
  const x1 = LOCO.x1 + .9, x0 = rear(n) - .2; if (o.x > x1 + r || o.x < x0 - r || Math.abs(o.z) > W + .15 + r) return 0;
  if (canEnter && nearGap(o.x, n)[1] < GAPW / 2 + .2) { if (Math.abs(o.z) < W) return 1; return 0; }
  const px = Math.min(x1 + r - o.x, o.x - x0 + r), pz = W + .15 + r - Math.abs(o.z); if (px < pz) o.x = x1 + r - o.x < o.x - x0 + r ? x1 + r : x0 - r; else o.z = Math.sign(o.z || 1) * (W + .15 + r); return 0;
}
// панели: 3 на сторону у каждого вагона, 2 у кабины, люк на крыше у закрытых
export function panels(cars) {
  const P = []; cars.forEach((k, c) => { const X = carC(c); for (const s of [-1, 1]) if (c === 0) { for (const d of [-1.45, 1.45]) P.push({ c, s, x: X + d, z: s * W, w: 1.45 }); } else for (const d of [-3.2, 0, 3.2]) P.push({ c, s, x: X + d, z: s * W, w: 1.6 }); if (closed(k)) P.push({ c, s: 0, x: X, z: 0, w: .8 }); }); return P;
}
const cache = new Map(); export function panelsOf(cars) { const k = cars.join() + (TL.o ? TL.i + ':' + TL.o.toFixed(2) : ''); if (cache.size > 90) cache.clear(); let p = cache.get(k); if (!p) cache.set(k, p = panels(cars)); return p; }
// ---------- видимость: окна, проломы и проёмы пропускают удар и пулю, сплошная стена нет ----------
const WIN = 1.24, DOOR = 1.0;
function open(x, s, cars, pan, low) {   // можно ли пройти сквозь борт в точке x; low — выстрел с земли на землю, ниже окон
  const n = cars.length; if (x > LOCO.x1 + .6 || x < rear(n) - .1) return true; if (nearGap(x, n)[1] < GAPW / 2 + .14) return true; const c = carAt(x, n); if (c < 0) return true; if (c === 0 && x > -1.15) return false; if (low) return false; if (cars[c] === 'tree') return true;
  let b = -1, bd = 9; panelsOf(cars).forEach((q, i) => { if (q.c !== c || q.s !== s) return; const d = Math.abs(q.x - x); if (d < bd) { bd = d; b = i; } }); if (b < 0) return true; if (pan && pan[b] !== undefined && pan[b] <= .02) return bd < 1.62; return bd < (c === 0 ? 1.1 : WIN);
}
// первая преграда на отрезке: null, если путь чист, иначе {x, z}
export function wall(ax, az, al, bx, bz, bl, cars, pan) {
  if (bl === 3 || al === 3) return null; if (al === 2 && bl === 2 || al + bl === 2 && al !== bl) return null; const n = cars.length;
  if (al === 2 || bl === 2) { const hx = panelsOf(cars).findIndex(q => q.s === 0 && Math.abs(q.x - ax) < 2.2 && Math.abs(q.x - bx) < 2.2); return hx >= 0 && pan && pan[hx] <= .02 ? null : { x: ax, z: az, r: 1 }; }
  let best = null, bt = 2; const dx = bx - ax, dz = bz - az, put = t => { if (t > .0001 && t < 1 && t < bt) { bt = t; best = { x: ax + dx * t, z: az + dz * t }; } }, low = al === 0 && bl === 0;
  if (Math.abs(dz) > 1e-5) for (const s of [-1, 1]) { const t = (s * W - az) / dz; if (t > 0 && t < 1 && !open(ax + dx * t, s, cars, pan, low)) put(t); }
  if (al === 1 && bl === 1 || al === 1 || bl === 1) for (let i = 1; i < n; i++) if (closed(cars[i])) { const q = carX(i); for (const X of [q.x0, q.x1]) if (Math.abs(dx) > 1e-5) { const t = (X - ax) / dx, z = az + dz * t; if (t > 0 && t < 1 && Math.abs(z) < W && Math.abs(z) > DOOR) put(t); } }
  return best;
}
// видна ли цель хотя бы краем: проверяем середину и оба бока
export function sees(ax, az, al, e, r, cars, pan) { const l = e.st === 7 || e.st === 9 ? 0 : e.lv, a = Math.atan2(e.z - az, e.x - ax), sx = -Math.sin(a) * r * .75, sz = Math.cos(a) * r * .75; return !wall(ax, az, al, e.x, e.z, l, cars, pan) || !wall(ax, az, al, e.x + sx, e.z + sz, l, cars, pan) || !wall(ax, az, al, e.x - sx, e.z - sz, l, cars, pan); }
// достаёт ли удар по соседству: из вагона до снега у борта и обратно
export const lvR = (l, e) => e.lv === l || l === 1 && e.lv === 0 || l === 0 && e.lv === 1;
export function canHit(pl, el, ranged) { if (el === 3) return pl === 2 || pl === 3 || !!ranged; return pl === el || pl === 1 && el === 0 || pl === 0 && el === 1 || pl === 2 && el === 0 || pl === 0 && el === 2 && !!ranged || pl === 1 && el === 2 || pl === 2 && el === 1; }
// ---------- выставочный вагон в депо станции ----------
export const DEP = { x: -5, z: 7.15, till: [5.4, 5.2] };   // центр вагона; трап у восточного торца, касса внизу у трапа
export const depY = (x, z) => { const d = x - DEP.x, k = Math.abs(z - DEP.z); if (k > 2.6 || d < -5.3 || d > 9.2) return 0; if (d < 6.3) return 1.17; return k < 1.3 ? Math.max(0, 1.17 * (1 - (d - 6.2) / 2.9)) : 0; };   // высота пола под ногами в депо
export function pushDepot(o, r, k, gone) {
  const X = DEP.x, Z = DEP.z, seg = (x0, z0, x1, z1) => { const dx = x1 - x0, dz = z1 - z0, t = Math.max(0, Math.min(1, ((o.x - x0) * dx + (o.z - z0) * dz) / (dx * dx + dz * dz))), px = o.x - x0 - dx * t, pz = o.z - z0 - dz * t, d = Math.hypot(px, pz); if (d < r + .12 && d > 1e-6) { const m = (r + .12 - d) / d; o.x += px * m; o.z += pz * m; } };
  if (gone) return; if (o.x < X - 11.5 || o.x > X + 10.5 || o.z < Z - 4) return; const T = DEP.till, tx = o.x - T[0], tz = o.z - T[1], td = Math.hypot(tx, tz); if (td < r + .5 && td > 1e-6) { o.x += tx * (r + .5 - td) / td; o.z += tz * (r + .5 - td) / td; }
  seg(X - 10.6, Z - 1.9, X - 5, Z - 1.9); seg(X - 10.6, Z + 1.9, X - 5, Z + 1.9); seg(X - 10.6, Z - 1.9, X - 10.6, Z + 1.9); seg(X - 5, Z - 1, X - 5, Z + 1); seg(X - 5, Z - 2.45, X + 5, Z - 2.45); seg(X - 5, Z + 2.45, X + 5, Z + 2.45); for (const s of [-5, 5]) { seg(X + s, Z - 2.45, X + s, Z - .95); seg(X + s, Z + .95, X + s, Z + 2.45); } for (const s of [-1, 1]) seg(X + 5, Z + 1.15 * s, X + 9, Z + 1.15 * s);
  for (const f of F[k] || []) { const dx = o.x - X - f[0], dz = o.z - Z - f[1], R = f[2] + r * .8, d = Math.hypot(dx, dz); if (d < R && d > 1e-6) { o.x += dx * (R - d) / d; o.z += dz * (R - d) / d; } }
}

// вещь падает только туда, где до неё можно дойти и где её видно: не в ёлку, не в мебель, не в стену. Ищем ближайшее свободное место
export function free31(x, z, l, cars) {
  const n = cars.length; if (l === 2) { const a = roofFrom(cars); return a < 0 ? [x, z] : [Math.max(rear(n) + .5, Math.min(carX(a).x1 - .5, x)), Math.max(-1.7, Math.min(1.7, z))]; } if (l !== 1) return [x, z];
  const ok = (x, z) => { const L = inLim(x, n); if (!(L > 0) || Math.abs(z) > Math.min(L, 1.75) || nearGap(x, n)[1] < GAPW / 2 + .3) return false; if (TREE.q && Math.hypot(x - TREE.x, z - TREE.z) < TREE.q + .75) return false; const c = carAt(x, n); if (c < 0) return false; const X = carC(c); for (const f of F[cars[c]]) if (Math.hypot(x - X - f[0], z - f[1]) < f[2] + .45) return false; if (!c) for (const q of cars.fu || []) { const [a, b, e, d] = fuRect(q); if (x > a - .4 && x < e + .4 && z > b - .4 && z < d + .4) return false; } return true; };
  x = Math.max(rear(n) + .6, Math.min(-1.5, x)); z = Math.max(-1.75, Math.min(1.75, z)); if (ok(x, z)) return [x, z];
  for (let r = .25; r < 7; r += .25) for (let i = 0, N = Math.ceil(r * 8); i < N; i++) { const a = i / N * 6.2832, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (ok(X, Z)) return [X, Z]; } return [x, z];
}
