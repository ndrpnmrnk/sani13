// Геометрия поезда. x отсчитывается от паровоза, вперёд +x. Уровни: 0 земля, 1 внутри, 2 крыша.
export const W = 2.6, IN = 2.2, LOCO = { x0: -6, x1: 6.4 }, FURN = { x: -1.55, z: 0 }, LVY = [0, 1.17, 4.02];
export const carX = i => i === 0 ? { x0: LOCO.x0, x1: LOCO.x1 } : { x0: -17 - 11 * (i - 1), x1: -7 - 11 * (i - 1) };
export const carC = i => i === 0 ? -3.1 : -12 - 11 * (i - 1);
export const gapX = i => -6.5 - 11 * i;             // площадка после вагона i
export const rear = n => carX(n - 1).x0;
export const COALBOX = { x: -8.3, z: 1.35 }, TREE = { x: -12, z: 0, r: 1.25 };
// мебель: круги, через которые нельзя пройти (dx, z, r)
const F = { loco: [], tree: [[0, 0, 1.2], [3.7, -1.35, .75], [-3.3, -1.7, .75], [-3.3, 1.7, .6], [2.6, -1.8, .4]], coach: [-3.3, -.6, 2.3].flatMap(x => [[x - .85, 1.75, .55], [x + .85, 1.75, .55], [x - .85, -1.75, .55], [x + .85, -1.75, .55]]), gun: [[-3.6, 2.1, .55], [3.7, 2.1, .55], [-3.6, -2.1, .55], [3.7, -2.1, .55]], med: [[-3.2, 1.9, .7], [-2.4, 1.9, .6], [.2, 1.9, .7], [-3.2, -1.9, .7], [.2, -1.9, .7], [3.6, -1.6, .5], [3.7, 1.8, .5]], work: [[-3.2, -1.9, .65], [-1.6, -1.9, .65], [2.8, -1.6, .7], [-3.2, 2.05, .55], [-.6, 2.05, .55], [2.4, 2.05, .55]], coal: [[-3, 1.8, .7], [-1.2, 1.8, .7], [.8, 1.8, .7], [2.6, 1.8, .7], [-3, -1.8, .7], [-1.2, -1.8, .7], [.8, -1.8, .7], [2.6, -1.8, .7]] };
export const closed = k => k !== 'loco' && k !== 'tree';
export function carAt(x, n) { if (x > LOCO.x1) return -1; if (x >= LOCO.x0) return 0; const i = Math.floor((-7 - x) / 11) + 1; if (i < 1 || i >= n) return -1; return x >= carX(i).x0 && x <= carX(i).x1 ? i : -1; }
export function nearGap(x, n) { let b = -1, d = 1e9; for (let i = 0; i < n; i++) { const q = Math.abs(gapX(i) - x); if (q < d) { d = q; b = i; } } return [b, d]; }
export function inLim(x, n) {                       // полуширина прохода внутри поезда
  if (x > -1.15 || x < rear(n) - .9) return 0; const [, d] = nearGap(x, n); if (d < .62) return IN; if (d < 1.0) return .82; return IN;
}
export function moveIn(o, nx, nz, cars, moving) {   // шаг внутри вагонов; возвращает новый уровень
  const n = cars.length; let L = inLim(nx, n); if (L > 0 && Math.abs(o.z) <= L + .05) o.x = nx; else if (L > 0 && L < 1 && Math.abs(nx - o.x) > 1e-4) nz = o.z - Math.sign(o.z) * Math.min(Math.abs(o.z) - L, Math.abs(nx - o.x));   // у двери плавно соскальзываем в проём
  L = inLim(o.x, n); const [, d] = nearGap(o.x, n);
  if (Math.abs(nz) > L && d < .62 && !moving) { o.z = nz; if (Math.abs(nz) > W + .25) return 0; } else o.z = Math.max(-L, Math.min(L, nz));
  const c = carAt(o.x, n); if (c >= 0) { const X = carC(c), k = cars[c]; for (const f of F[k]) { const dx = o.x - X - f[0], dz = o.z - f[1], r = f[2] + .32, q = dx * dx + dz * dz; if (q < r * r && q > 1e-6) { const s = Math.sqrt(q), m = (r - s) / s; o.x += dx * m; o.z += dz * m; } } const l2 = inLim(o.x, n); o.z = Math.max(-l2, Math.min(l2, o.z)); }
  return 1;
}
export const roofFrom = cars => cars.findIndex(closed);
export function moveRoof(o, nx, nz, cars, moving) { const n = cars.length, a = roofFrom(cars), hi = carX(a).x1 - .1, lo = rear(n) + .1; o.x = Math.max(lo, Math.min(hi, nx)); if (!moving && Math.abs(nz) > W) { o.z = nz; return 0; } o.z = Math.max(-2.3, Math.min(2.3, nz)); return 2; }
export function pushOut(o, r, n, canEnter) {        // земля: не пускать сквозь поезд; на площадке можно подняться
  const x1 = LOCO.x1 + .9, x0 = rear(n) - .2; if (o.x > x1 + r || o.x < x0 - r || Math.abs(o.z) > W + .15 + r) return 0;
  if (canEnter && nearGap(o.x, n)[1] < .7) { if (Math.abs(o.z) < W) return 1; return 0; }
  const px = Math.min(x1 + r - o.x, o.x - x0 + r), pz = W + .15 + r - Math.abs(o.z); if (px < pz) o.x = x1 + r - o.x < o.x - x0 + r ? x1 + r : x0 - r; else o.z = Math.sign(o.z || 1) * (W + .15 + r); return 0;
}
// панели: 3 на сторону у каждого вагона, 2 у кабины, люк на крыше у закрытых
export function panels(cars) {
  const P = []; cars.forEach((k, c) => { const X = carC(c); for (const s of [-1, 1]) if (c === 0) { for (const d of [-1.45, 1.45]) P.push({ c, s, x: X + d, z: s * W, w: 1.45 }); } else for (const d of [-3.2, 0, 3.2]) P.push({ c, s, x: X + d, z: s * W, w: 1.6 }); if (closed(k)) P.push({ c, s: 0, x: X, z: 0, w: .8 }); }); return P;
}
const cache = new Map(); export function panelsOf(cars) { const k = cars.join(); let p = cache.get(k); if (!p) cache.set(k, p = panels(cars)); return p; }
export function canHit(pl, pz, el, ez, ranged, climb) { if (climb) return pl !== 1 || Math.abs(pz) > .7 && Math.sign(pz) === Math.sign(ez) || ranged; if (pl === el) return true; if (pl === 1 && el === 0) return Math.abs(pz) > .85 && Math.sign(pz) === Math.sign(ez); if (pl === 2 && el === 0) return true; if (pl === 0 && el === 2) return !!ranged; return false; }
