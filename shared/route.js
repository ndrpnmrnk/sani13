import { TIER } from './boss13.js'; import { SITE26, opt, REG, BRK, EVK } from './mest26.js';
// Маршрут забега и окружение: строится из seed, одинаков у всех.
import { KIND, kindOf, GAP, PLAN, WOOD, SZ } from './dist17.js'; import { live, deck, FREE18 } from './road18.js';
export { SZ }; import { quad23, pen23, rel23, LINE23, SKIP23 } from './plant23.js';
export function rng(s) { let a = (s >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const RIDE = 340, WAVE = 240, HALF = 11.4, NARR = 9.6, DEEP = 1.8, PLAT = -6.4;
// площадка севернее путей: посёлок с ёлкой или двор мастерской. Поезд стоит, и туда можно выйти
export const ZX0 = -30, ZX1 = 25, ZZ = -29.4, EL = [1.2, -12.8], ELKA = [-3, -17.6], RUB = [3.4, -15.2], MOUNT = [[-3.6, -3.2], [-.4, -3.2], [2.9, -3.2]];
const zones = seed => { const r = route(seed), L = r.nodes.filter(n => n.o === 'tree' || n.o in SITE26).map(n => ({ k: n.o, s: n.s })); for (const n of r.nodes) if (n.t === 'boss' && SITE['b_' + n.k]) L.push({ k: 'b_' + n.k, s: n.s }); return r.zs.length ? L.concat(r.zs) : L; };
export const zoneAt = (seed, S) => zones(seed).find(q => Math.abs(q.s - S) < 1.5) || null;
export const inZone = (seed, s) => zones(seed).some(q => s > q.s + ZX0 - 4 && s < q.s + ZX1 + 4);
export const zonesNear = (seed, S, d = 70) => zones(seed).filter(q => Math.abs(q.s - S) < d);
export function setZone(seed, k, s) { route(seed).zs.push({ k, s }); bc.clear(); hd.delete(seed); }
// конвейер у фабрики и мишени в парке
export const BELT = { x0: -27, x1: 12.5, z: -8.6 }, TIR = [[-25, -7.6], [-18, 7.4], [-11.5, -8.2], [-4, 7.8], [2.6, -8], [9.5, 7.2], [14.2, -5.6], [-30, 4], [16.5, 3.4], [-19, -8.4]];
const belts = (seed, s) => route(seed).nodes.some(n => n.o === 'belt' && s > n.s - 34 && s < n.s + 19);
const c1 = (x, a, b) => Math.max(a, Math.min(b, x));
let HZ = HALF, LOB = false; export let XA = 12, XB = 24;   // HZ: край поля к югу; XA и XB: сколько можно пройти за хвост и вперёд от паровоза
// хаб шире дороги; у босса целая поляна, на стоянке места больше, чем на ходу. Край всегда за стеной вещей, а не в пустоте
export const wide29 = ph => { LOB = ph === 'lobby'; HZ = LOB ? 28 : ph === 'boss' ? 17.6 : ph === 'stop' ? 13.6 : HALF; XA = ph === 'boss' ? 20 : ph === 'stop' ? 16 : 12; XB = ph === 'boss' ? 31 : ph === 'stop' ? 27 : 24; };
export function fitZ(zn, x, z, m = 0) { if (z > HZ - m) return HZ - m; if (z >= -HALF + m) return z; return zn && x > ZX0 && x < ZX1 ? Math.max(ZZ, z) : -HALF + m; }
export function bound(zn, o, m = 0) { if (o.z >= -HALF + m || !zn || o.x < ZX0 - .8 || o.x > ZX1 + .8) { o.z = c1(o.z, -HALF + m, HZ - m); return; } o.x = c1(o.x, ZX0 + .4, ZX1 - .4); o.z = Math.max(ZZ, o.z); }
export const outZ = (zn, x, z, m) => z > HZ + m || z < (zn && x > ZX0 - m && x < ZX1 + m ? ZZ : -HALF) - m;
// что стоит на площадках: k — часть модели, x, z, поворот, размер; cr — круг, rc — прямоугольник, сквозь которые не пройти
// цех: стены с двумя дверями, внутри клетка с решёткой (gate), которую держит плита (lev)
export const PAD = 1.2;   // радиус плиты
export const CEH = { rc: [[-8.4, -21.5, 2, -21.1], [-8.4, -14.6, -4.4, -14.2], [-2, -14.6, 2, -14.2], [-8.4, -21.5, -8, -14.2], [1.6, -21.5, 2, -18.6], [1.6, -16.4, 2, -14.2], [-8, -18.7, -5.2, -18.4], [-3, -21, -.9, -19.3], [-7.6, -16.6, -5.6, -15.6], [-1.2, -17.6, .3, -16.6]], gate: [-5.4, -21.1, -5.1, -18.5], in: [-6.7, -19.9], lev: [-.3, -15.6] };
export const SITE = {
  tree: { m: 'vill', p: [['izba1', -15.6, -26, .1], ['izba3', -4.6, -29.4, 0], ['izba2', 9.4, -26.2, -.12], ['hut', -20.6, -16.4, 1.35], ['well', 11.6, -17.4, .3], ['drova', 13.9, -22.2, -.2], ['stol', 5.4, -12.2, 0], ['stol', -10.4, -12.4, 0], ['stol', -12, -21.4, 0], ['zharo', 4.6, -20.6, 0], ['zharo', -8.6, -21.2, 0], ['zharo', -8.8, -13.6, 0], ['rub', RUB[0], RUB[1], 0], ['fence', -17, -11.4, 0], ['fence', -13, -11.1, .04], ['fence', 10.2, -11.2, -.03], ['fence', 14.2, -11.4, .02], ['fence', -20.8, -21.6, 1.5], ['ukaz', 7.6, -10.6, .2], ['sanki', 7.2, -14.6, .8], ['sanki', -16.4, -18.2, 2.4]],
    cr: [[ELKA[0], ELKA[1], 2.1], [11.6, -17.4, 1.1], [13.9, -22.2, 1.2], [5.4, -12.2, .25], [-10.4, -12.4, .25], [-12, -21.4, .25], [4.6, -20.6, .6], [-8.6, -21.2, .6], [-8.8, -13.6, .6], [RUB[0], RUB[1], .6], [EL[0], EL[1], .4], [7.6, -10.6, .15], [-13.4, -20.4, .4], [8.4, -20.8, .4]], rc: [[-22, -17.8, -19.4, -15], [-19, -11.6, -11, -10.9], [8.2, -11.5, 16.2, -11], [-19.4, -29, -11.8, -23.4], [6.2, -29, 12.6, -23.7]],
    box: [[-16.8, -21.6], [10.6, -21.6], [-18.2, -13]] },
  boil: { m: 'yard', p: [['sarai', -13.4, -23.6, 0], ['mertv', 6.6, -22.4, .06], ['kran', 13.2, -18.8, .5], ['ceh', -3.2, -17.8, 0], ['grud', 14, -25, 1.2], ['bak', 13.6, -26.8, 0], ['bak', -21, -26, 0], ['kol', 8.6, -14.2, .4], ['bochki', 10.8, -12.4, 0], ['bochki', -19.8, -14.8, 1], ['kol', -18.4, -13.4, 0], ...[-19, -15, -11, 11.4, 15.4].map(x => ['zabor', x, x < 0 ? -11.2 : -11.4, 0]), ...[-7, -3, 1, 5, 9].map(x => ['zabor', x, -26.8, 0])],
    cr: [[13.2, -18.8, 1.2], [13.6, -26.8, 1.3], [8.6, -14.2, .6], [10.8, -12.4, .85], [-19.8, -14.8, .85], [-18.4, -13.4, .6], [-13.8, -22.6, .5]], rc: [[-18.4, -26, -8.4, -23.4], [-18.4, -25.6, -17.9, -21.6], [-8.9, -25.6, -8.4, -21.6], [2.8, -23.6, 10.4, -21.1], ...CEH.rc, [-21, -11.5, -9, -11], [9.4, -11.7, 17, -11.2]],
    box: [[-11.8, -20.6], [10.6, -20.2], [-15.6, -16.2], [14.2, -14.6], [5.6, -17.2], [-20.4, -20.2], [4.6, -13], [-11.2, -13.4]] }, ...SITE26 };
// поляны боссов: просторный круг, по краям постройки и пара укрытий, у каждого босса своя
const ELB = [[-26.4, -13, 0], [22.6, -13.4, 2], [-27, -20.6, 1], [23.4, -21, 3]].map(([x, z, a]) => ['elki26', x, z, a]), pole = (...L) => L.map(([x, z]) => ['stlb', x, z, 0]), pcr = (...L) => L.map(([x, z]) => [x, z, .3]);
Object.assign(SITE, {
  b_boss: { m: 'yard', p: [['sarai', -13.4, -24.6, 0], ['bochki', -19.4, -13.4, 1], ['grud', 6, -27, 1.2], ['drova', -4.4, -16.4, .3], ...pole([-10, -12.4], [11, -12.4], [2, -22.6]), ...ELB], cr: [[-19.4, -13.4, .85], [-4.4, -16.4, 1.1], ...pcr([-10, -12.4], [11, -12.4], [2, -22.6])], rc: [[-18.4, -27, -8.4, -21.8]] },
  b_hlop: { m: 'yard', p: [['kran', -20.6, -23.6, .5], ['bak', 20.4, -25, 0], ['mertv', 5.6, -26.6, .06], ...pole([-11, -12.4], [11, -12.4], [-5, -23]), ...ELB], cr: [[-20.6, -23.6, 1.2], [20.4, -25, 1.3], ...pcr([-11, -12.4], [11, -12.4], [-5, -23])], rc: [[1.8, -27.8, 9.4, -25.3]] },
  b_clock: { m: 'vill', p: [['izba1', -15.6, -26, .1], ['izba2', 9.4, -26.4, -.12], ['well', -4.6, -21.4, .3], ['stol', -13, -13.4, 0], ...pole([-20, -13.6], [4, -13.2], [18.6, -13.4]), ...ELB], cr: [[-4.6, -21.4, 1.1], [-13, -13.4, .4], ...pcr([-20, -13.6], [4, -13.2], [18.6, -13.4])], rc: [[-19.4, -29.4, -11.8, -23.4], [6.2, -29.4, 12.6, -23.8]] },
  b_pups: { m: 'yrm26', p: [['karus', 18.6, -23.6, 0], ['shater', -20.6, -23.8, 0], ['sanki', -8, -14.4, .8], ['sanki', 4.6, -24.4, 2.4], ...pole([-12, -12.4], [12, -12.4], [-2, -25.6]), ...ELB], cr: [[18.6, -23.6, 2.8], [-20.6, -23.8, 3], ...pcr([-12, -12.4], [12, -12.4], [-2, -25.6])], rc: [] },
  b_kukl: { m: 'mst30', p: [['shater30', 0, -28.4, 0], ['pomost', -14.6, -19.4, 0], ['pomost', 14.6, -19.4, 0], ['afisha', -20.4, -13.4, .3], ['afisha', 20.4, -13.4, -.3], ...pole([-8.6, -12.4], [8.6, -12.4]), ...ELB], cr: [[-20.4, -13.4, .5], [20.4, -13.4, .5], ...pcr([-8.6, -12.4], [8.6, -12.4])], rc: [] },
  b_metel: { m: 'ozr26', p: [['chasy', 17.6, -24.6, 0], ['lodka', -20.6, -15, .5], ['ugol', -16.6, -24.4, .3], ['nasos', 6, -26, 0], ...pole([-10, -12.4], [11, -12.4]), ...ELB], cr: [[17.6, -24.6, .6], [-20.6, -15, 1.1], [-16.6, -24.4, 1.5], [6, -26, 1.7], ...pcr([-10, -12.4], [11, -12.4])], rc: [] },
});
export function pushSite(zn, o, r) {
  if (!zn || o.z > -10.4) return; const q = SITE[zn.k]; for (const c of q.cr) { const dx = o.x - c[0], dz = o.z - c[1], R = r + c[2], d = dx * dx + dz * dz; if (d < R * R && d > 1e-6) { const s = Math.sqrt(d), k = (R - s) / s; o.x += dx * k; o.z += dz * k; } }
  for (const c of zn.k === 'boil' && !zn.g ? [...q.rc, CEH.gate] : q.rc) { const a = o.x - c[0] + r, b = c[2] + r - o.x, e = o.z - c[1] + r, f = c[3] + r - o.z; if (a <= 0 || b <= 0 || e <= 0 || f <= 0) continue; const m = Math.min(a, b, e, f); if (m === a) o.x = c[0] - r; else if (m === b) o.x = c[2] + r; else if (m === e) o.z = c[1] - r; else o.z = c[3] + r; }
}
const r1_ = x => Math.round(x * 10) / 10;
// горная дорога вагонетки: змейка вдоль поезда и вокруг его носа, с двумя горками. at(s) — точка на s метрах пути: место, направление a, высота y, уклон g
export function cartPath(n) {
  if (n.cp) return n.cp; const R = rng((n.sd || 1) * 29 + 11), f = R() * 6.28, w = 2.7 + R() * .5, X0 = -29, X1 = 16, P = [], hs = [13 + R() * 4, 33 + R() * 5], H = [.8 + R() * .2, .85 + R() * .2]; let s = 0, px, pz;
  for (let i = 0; i <= 180; i++) { const t = i / 180, x = X0 + (X1 - X0) * t, e = Math.min(1, t * 7, (1 - t) * 7), z = 6.5 + 2.15 * e * Math.sin(f + t * w * 6.283); if (i) s += Math.hypot(x - px, z - pz); P.push({ s, x, z }); px = x; pz = z; }
  const h = q => hs.reduce((a, c, i) => a + H[i] * Math.exp(-(((q - c) / 4.2) ** 2)), 0), L = s;
  return n.cp = { L, at(q) { q = Math.max(0, Math.min(L, q)); let a = 0, b = 180; while (b - a > 1) { const m = a + b >> 1; P[m].s <= q ? a = m : b = m; } const A = P[a], B = P[b], k = (q - A.s) / (B.s - A.s || 1); return { x: A.x + (B.x - A.x) * k, z: A.z + (B.z - A.z) * k, a: Math.atan2(B.z - A.z, B.x - A.x), y: h(q), g: (h(q + .3) - h(q - .3)) / .6 }; } };
}
// где на вылазке лежат кучи, стоят гнёзда, рычаг и рельсы вагонетки: зависит только от остановки, поэтому всё видно ещё на подъезде
export function spots(n) {
  if (n.sp) return n.sp; const R = rng((n.sd || 1) * 13 + 5), u = (a, b) => Math.round((a + R() * (b - a)) * 10) / 10, w = R() < .5 ? 1 : -1, z = [w, -w, R() < .5 ? w : -w]; let p = [];
  if (n.o === 'coal') p = [[-31, -20], [-12, -1], [8, 15]].map(([a, b], i) => [u(a, b), z[i] * u(6.5, 8.1)]); if (n.o === 'nest') p = [[-26, -14], [-9, 3], [8, 15]].map(([a, b], i) => [u(a, b), z[i] * u(7, 8)]); if (n.o === 'switch') p = [[u(9, 12), w * 6.2]]; if (n.o === 'cart') { const q = cartPath(n); p = [0, 18, 36].map(s => q.at(s)).map(k => [r1_(k.x), r1_(k.z)]); } if (n.o === 'barr') p = [[11.5, 0]]; if (n.o === 'pas') p = [[13, 17, 1], [-3, 2, -1], [-16, -11, 1], [-27, -21, -1], [2, 6, 1], [-11, -7, -1]].map(([a, b, s], i) => [u(a, b), s * w * (i ? u(5.9, 7.8) : 7.6)]); if (n.o === 'gnt') { const x = u(-14, -9); p = [[x, w * 7.1], [x - 8.4, w * 6.8], [x + 7.6, w * 7], [x + u(-3, 3), -w * 7.2]]; }
  return n.sp = { p, a: R() * 6 };
}
const busy = (seed, s, z) => route(seed).nodes.some(n => n.t === 'stop' && (n.o === 'belt' ? s > n.s - 56 && s < n.s + 20 : Math.abs(n.s - s) < 38) && (n.o === 'belt' ? 1 : n.o === 'cart' ? z > 2.4 && s < n.s + 20 : spots(n).p.some((q, i) => { const B = n.o === 'gnt' || n.o === 'pas' && !i; return Math.abs(n.s + q[0] - s) < (B ? 6 : 2.8) && Math.abs(q[1] - z) < (B ? 4 : 2.8); })));
const cache = new Map();
export function route(seed) {
  let r = cache.get(seed); if (r) return r; const O = opt(seed), R = rng(O.s * 31 + 7), sh = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; }, nodes = [], bio = []; let s = 60;
  // пять краёв: город первый, остальные в случайном порядке. Боссы идут по тирам: один лёгкий, два средних, два сильных
  const b0 = sh(['forest', 'ice', 'zavod', 'park']), b = ['city', ...(O.r ? [REG[O.r], ...b0.filter(k => k !== REG[O.r])] : b0)], t2 = sh(TIER[1]), t3 = sh(TIER[2]), BK = [sh(TIER[0])[0], t2[0], t2[1], t3[0], t3[1]];
  // вылазки идут без повторов подряд; у фабрики и парка своё событие, ёлка ждёт один раз за забег
  let q = [], last = 'coal', tree = 0; const ev = (k, i, own) => { if (own && (k === 'zavod' || k === 'park')) return last = k === 'zavod' ? 'belt' : 'tir'; if (i && !tree) { tree = 1; return last = 'tree'; } if (!q.length) q = sh(['coal', 'switch', 'nest', 'barr', 'cart', 'pas', 'gnt']); let o = q.pop(); if (o === last) { q.unshift(o); o = q.pop(); } return last = o; };
  // чем дальше, тем длиннее перегон: от 340 до 510 метров
  let m = 0; const go = (k = 1) => { s += Math.round(RIDE * k * (1 + Math.min(.5, .026 * m++))); }, put = (t, o = {}) => nodes.push({ t, s, sd: R() * 1e9 | 0, ...o });
  // у каждого края свой сценарий: s вылазка, m маленький рынок, f развилка, b хозяин края, M большая станция. Три опасных перегона на край в любом порядке
  const T1 = sh(['smsbM', 'ssmbM', 'smbsM']), PL = sh(['smsbM', 'ssmbM', 'smbsM', 'sbmsM']), FK = sh(['smfbM', 'sfmbM', 'smbfM', 'fsmbM']), FE = sh(['smfb', 'sfmb', 'fsmb']), hf = new Set(sh([1, 2, 3, 4]).slice(0, 3));
  let was = ''; const take = L => L.splice(Math.max(0, L.findIndex(q => !(was.endsWith('fM') && q[0] === 'f'))), 1)[0];   // две развилки подряд не нужны
  b.forEach((k, i) => { const s0 = s, P = !i ? T1[0] : i === 4 ? hf.has(4) ? take(FE) : PL.find(q => q.endsWith('bM')).slice(0, 4) : hf.has(i) ? take(FK) : PL.find(q => q !== T1[0]); if (!hf.has(i) && i) PL.splice(PL.indexOf(P), 1); was = P; let ls = 0, own = 0, pr = '';
    for (const c of P) { if (pr === 'b' && 'mM'.includes(c)) s += 120; else go(c === 'f' ? .75 : pr && P.indexOf('b') < 3 && P.indexOf('b') >= 0 && P.length > 4 ? .86 : 1); if (c === 's') { put('stop', { o: !i && !own ? 'coal' : ev(k, i, !own && i), ...(ls < 2 && !(P.indexOf('m') < P.indexOf('b') && own) ? { L: 1 } : {}) }); own = 1; ls++; } if (c === 'm') { const f = P.indexOf('b') > P.indexOf('m'); put('station', f ? { L: 1 } : {}); } if (c === 'f') put('fork', { m: 0 }); if (c === 'b') put('boss', { k: BK[i], L: 1 }); if (c === 'M') put('station', { big: 1 }); pr = c; }
    if (O.b && i === 1) { go(.9); put('stop', { o: BRK[O.b] }); }   // тайная ветка: в конце второго края
    if (i === 4) { s += 120 + 560; put('win'); } bio.push({ k, s0: i ? s0 + 30 : -400, s1: s + 30 }); });
  // житель в беде: вместо одной из обычных вылазок второго или третьего края
  if (O.n) { const L = nodes.filter(n => n.t === 'stop' && n.s > bio[1].s0 && n.s < bio[3].s1 && !['tree', 'belt', 'tir', ...BRK].includes(n.o)), q = L[rng(O.s * 53 + 3)() * Math.min(2, L.length) | 0] || nodes.find(n => n.t === 'stop' && n.s > bio[1].s0); if (q) q.o = EVK[O.n]; }
  bio.at(-1).s1 = 1e9; const arch = []; nodes.forEach((n, i) => { const a = i ? nodes[i - 1].s : 0; if (i && n.s - a > 200) { const k = 1 + (R() * 2 | 0) + (i > 5 ? 1 : 0); for (let j = 0; j < k; j++) arch.push(a + 110 + (j + .2 + R() * .5) * (n.s - a - 190) / k); } }); r = { nodes, bio, arch, len: s, ext: [], zs: [] }; cache.set(seed, r); if (cache.size > 6) cache.delete(cache.keys().next().value); return r;
}
export function extend(seed, ni, S, d = 60) { const r = route(seed); for (let i = ni; i < r.nodes.length; i++) r.nodes[i].s += d; for (const b of r.bio) { if (b.s0 > S + 60) b.s0 += d; if (b.s1 > S && b.s1 < 1e8) b.s1 += d; } r.arch = r.arch.map(a => a > S + 60 ? a + d : a); if (r.nodes[ni]?.k === 'table') { r.nx30 = (r.nx30 || 0) + 1; if (r.nx30 % 2) r.arch.push(S + 92); } r.len += d; for (const q of r.zs) if (q.s > S + 60) q.s += d; bc.clear(); }
// развилка: команда выбрала путь; его остановки встают в маршрут, всё дальнее отодвигается
export function choose(seed, i, v, ns = []) {
  const r = route(seed), n = r.nodes[i]; if (!n || n.v !== undefined) return; n.v = v; hd.delete(seed); if (!ns.length) return; const RD = Math.round(RIDE * (1 + Math.min(.5, .026 * i))), d = RD * ns.length, S = n.s; for (let k = i + 1; k < r.nodes.length; k++) r.nodes[k].s += d; for (const b of r.bio) { if (b.s0 > S + 31) b.s0 += d; if (b.s1 > S + 31 && b.s1 < 1e8) b.s1 += d; } r.arch = r.arch.map(a => a > S ? a + d : a); r.nodes.splice(i + 1, 0, ...ns.map((q, k) => ({ ...q, s: S + RD * (k + 1) }))); const R = rng(seed * 17 + i); ns.forEach((q, k) => r.arch.push(S + RD * k + 130 + R() * 120)); r.len += d; bc.clear();
}
export function replay(seed, log) { fresh(seed); for (const q of log || []) q[0] === 'z' ? setZone(seed, q[1], q[2]) : q[0] === 'x' ? extend(seed, q[1], q[2], 60) : choose(seed, q[1], q[2], q[3]); }
export const fresh = seed => { cache.delete(seed); bc.clear(); hd.delete(seed); };
export function biomeAt(seed, s) { if (s < 30 && s > -200) return 'depot'; const b = route(seed).bio; for (const q of b) if (s < q.s1) return q.k; return b.at(-1).k; }
export const stopNear = (seed, s, r = 34) => Math.abs(s) < 44 || route(seed).nodes.some(n => Math.abs(n.s - 10 - s) < r) || route(seed).zs.some(n => Math.abs(n.s - 10 - s) < r);
export const isStation = (seed, s) => route(seed).nodes.find(n => (n.t === 'station') && Math.abs(n.s - 8 - s) < 26);
export const BLOCK = 60;
export const off = d => d <= 0 ? 0 : .147 * (Math.min(d, 60) - 7.003 * Math.sin(Math.min(d, 44) / 7.003));   // как расходятся пути
const B = [['b1', 12.6], ['b2', 11.6], ['b3', 10.8], ['b4', 13.6], ['b5', 9.8], ['b6', 12], ['b7', 13], ['b8', 11], ['b9', 13], ['b10', 14.6], ['b11', 11], ['b12', 13.6]];
const DIST = { cabaret: [0, 5, 6, 11, 1, 6], docks: [3, 9, 1, 3, 6], old: [1, 4, 10, 8, 7, 1], rich: [2, 11, 8, 5, 7, 2] };
const RAD = { lamp: .25, crate: .62, barrel: .42, hydrant: .28, mail: .42, bench: .7, kiosk: 1.35, fir: .55, fir1: .5, fir2: .45, fir3: .5, dead: .45, stump: .7, rock: 1.2, grave: .4, cross: .25, lantern: .2, shrine: 2.2, logs: 1.4, spike: .9, drift: 0, irock: .95, pole: .2, stack: 1.3, boat: 1.6, z_press: 1.45, z_yashik: .8, z_kucha: 1.1, z_bochka: .42, z_lamp: .3, p_lamp: .3, p_kassa: .9, p_shary: .65, p_led: .85, r_tele: .6, r_kopna: .55, r_velo: .5, r_gaz: .45, r_musor: .7, r_znak: .15, r_ryab: .3, r_pen: .6, r_korm: .2, r_narty: .6, r_arka: .5, r_kosti: .6, r_tach: .5, r_mish: .9, r_vent: .5, r_katu: .65, r_led: .25, r_shary: .8, r_strel: .2, r_mash: .7 };
export function block(seed, i) {
  const s0 = i * BLOCK, bk = biomeAt(seed, s0 + BLOCK / 2), R = rng(seed * 7919 + i * 104729 + 77), out = { bk, b: [], p: [], c: [], al: [] };
  const sd = s => route(seed).nodes.some(n => n.t === 'station' && s > n.s - 100 && s < n.s + 18), put = (k, s, z, a = 0, sc = 1) => { if (z < -6.8 && inZone(seed, s) || z < -6 && z > -11.6 && belts(seed, s)) return; if (z > 2 && z < 12 && sd(s)) return; if (Math.abs(z) < 11 && busy(seed, s, z)) return; out.p.push({ k, s, z, a, sc }); }, st = s => isStation(seed, s) || Math.abs(s) < 30, near = s => stopNear(seed, s, 26);
  if (bk === 'depot') { return out; }
  const calm = st(s0 + 30) || route(seed).nodes.some(n => n.t === 'station' && Math.abs(n.s - 10 - s0 - 30) < 52), kd = calm ? KIND[bk][0] : kindOf(seed, bk, i), mr = R() < .5 ? 1 : -1; out.kd = kd;
  // вещи района. Отражение меняет порядок вдоль пути, лицо всегда к камере
  const plan = PLAN[kd] ? () => { const wall = bk === 'city' && !GAP[kd]; for (let [k, x, e = 0, a = 0, sc = 1, f] of PLAN[kd](R)) { if (FREE18.test(k)) { if (R() < .1) continue; x += (R() - .5) * 2.6; e += R() * R() * (f ? 2.4 : wall ? .7 : 3); a += (R() - .5) * .7; sc *= .9 + R() * .22; } const s = s0 + 30 + x * mr, d = (SZ[k]?.[1] ?? .6) * sc, z = f ? 9.5 + d + e : -(8.8 + d + e); if (z < -6.8 && inZone(seed, s) || Math.abs(z) < 11 && busy(seed, s, z) || z > 2 && z < 12 && sd(s)) continue; out.p.push({ k, s, z, a, sc, v: /^(bench|fir|stump|rock|grave|cross|logs|drift|spike|irock)/.test(k) ? 0 : 1 }); } } : () => { }; plan();
  // свободные места у дороги: сценки вместо ровного ряда. Там, где район уже заполнен, их меньше
  const nest = (n, zN, zS, m) => { const full = !!PLAN[kd]; for (const w of n) live(bk, seed, i, w, (k, x, z, a, sc) => { const s = s0 + x; if (st(s) && Math.abs(s) >= 30 || Math.abs(s) < 30 || w > 0 && sd(s) || k === 'car' && (busy(seed, s - 3, 8.4) || busy(seed, s + 3, 8.4))) return; if (full && w < 0 && R() < .45) return; const Z = w < 0 ? -(zN + z) : zS + z; put(k, s, Z, w > 0 && !/^(car|r_velo|r_musor|r_tele)$/.test(k) ? a + Math.PI : a, sc); }, BLOCK, m); };
  if (bk === 'city') {
    const ds = Object.keys(DIST)[R() * 4 | 0], L = DIST[ds]; out.ds = ds; let x = s0 + 1.4, q = R() * 6 | 0; let p1 = -1, p2 = -1; while (x < s0 + BLOCK - 9) { let k, g_ = 0; do k = L[R() * L.length | 0]; while ((k === p1 || k === p2) && g_++ < 12); p2 = p1; p1 = k; const w = B[k][1]; if (x + w > s0 + BLOCK + .5) { const f = L.find(z => B[z][1] <= s0 + BLOCK - x); if (f === undefined) break; out.b.push({ k: B[f][0], s: x + B[f][1] / 2 }); x += B[f][1]; break; } out.b.push({ k: B[k][0], s: x + w / 2 }); x += w; const g = 1.6 + R() * 2.2; out.al.push(x + g / 2); x += g; }
    const gp = GAP[kd]; if (gp) { out.b = []; if (gp[0] > 0) for (const e of [0, 1]) { const f = L[(q++) % L.length], h = B[f][1] / 2; out.b.push({ k: B[f][0], s: e ? s0 + BLOCK - h - .3 : s0 + h + .3 }); } out.al = [...out.al.filter(q => q < s0 + gp[0] || q > s0 + gp[1]), s0 + 30 - 3 * mr, s0 + 30 + 11 * mr].sort((a, b) => a - b); for (let k = 0; k < 13; k++) put(['fir1', 'fir3', 'fir2'][k % 3], s0 + gp[0] + 2 + k * (gp[1] - gp[0] - 4) / 12, -(14.4 + R() * 2.2), R() * 6, .8 + R() * .3); }
    for (let k = 0; k < 4; k++) { if (R() < .9) put('lamp', s0 + 7 + k * 15 + (R() - .5) * 2.4, -7.6, -Math.PI / 2); if (R() < .86) put('lamp', s0 + 14 + k * 15 + (R() - .5) * 2.4, 9.6, Math.PI / 2); }
    nest([-1, 1], 8.5, 8.4, .6);
    for (let s = s0 + 3, r = 0, k = 'rail'; s < s0 + BLOCK; s += 6) { if (r-- <= 0) { const u = R(); k = ds === 'docks' ? (u < .5 ? 'rail' : u < .74 ? 'boat' : 'stack') : u < .4 ? 'rail' : u < .72 ? 'wall' : u < .86 ? 'garage' : ''; r = k === 'garage' || k === 'boat' || !k ? 0 : R() * 3 | 0; } if (!k) { for (let j = 0; j < 2 + R() * 2; j++) out.p.push({ k: ['fir1', 'fir3', 'fir2'][R() * 3 | 0], s: s - 2.4 + R() * 4.8, z: 13 + R() * 2.4, a: R() * 6, sc: .6 + R() * .4 }); continue; } out.p.push({ k, s, z: 13.2 + (k === 'garage' ? 1.4 : k === 'boat' || k === 'stack' ? R() * 1.4 : 0), a: 0, sc: 1 }); }
    if (R() < .7 && !near(s0 + 30)) out.p.push({ k: 'manhole', s: s0 + 8 + R() * 44, z: 4.5, a: R() * 6, sc: 1 });
  } else if (bk === 'forest') {
    out.ds = kd; const [n, no] = WOOD[kd] || WOOD.chasha; for (let c = 0; c < 9; c++) { const cx = (c + .5 + (R() - .5) * .7) * BLOCK / 9 - 30, cz = -(c % 2 ? 11 + R() * 2.5 : 13.5 + R() * 6); for (let k = 0; k < n / 9; k++) { const x = cx + (R() - .5) * 8.4, z = Math.min(-10.1 - R() * .8, cz + (R() - .5) * 6); if (!no(x, z)) put(kd === 'pogost' || kd === 'burelom' ? ['dead', 'fir1', 'dead', 'fir3'][R() * 4 | 0] : ['fir1', 'fir2', 'fir3', 'fir1', 'fir3', 'dead'][R() * 6 | 0], s0 + 30 + x, z, R() * 6, .72 + R() * .62); } }   // деревья стоят группами разного роста
    for (let k = 0; k < 9; k++) { const s = s0 + R() * BLOCK; put(['fir2', 'fir3', 'rock', 'fir2'][R() * 4 | 0], s, 10.7 + R() * 2.4, R() * 6, .5 + R() * .3); }
    nest([-1, 1], 8.6, 8.6, 1);
    for (let k = 0; k < 3; k++) if (R() < .75) put('lantern', s0 + 6 + k * 20 + R() * 9, -6.9 - R() * .7, -Math.PI / 2); out.al = [s0 + 8, s0 + 26, s0 + 44];
  } else if (bk === 'zavod') {
    out.ds = 'zavod'; const K = ['z_hall1', 'z_tank', 'z_hall2', 'z_hall1', 'z_hall2', 'z_tank'], j = (i % 3 + 3) % 3 * 2 + (R() * 2 | 0); for (let k = 0; k < 4; k++) if (kd === 'ceha' || kd === 'sklad' && k === (mr > 0 ? 3 : 0)) put(K[(j + k) % 6], s0 + 8 + k * 14.6, -13.6); if (kd === 'sklad') for (let k = 0; k < 3; k++) put(K[(j + k + 1) % 6], s0 + 30 + (k - 1) * 14.6 - 6 * mr, -21.5); for (let k = 0; k < 4; k++) { put('z_lamp', s0 + 4 + k * 15, -7.5); put('z_lamp', s0 + 11 + k * 15, 9.9, Math.PI); }
    nest([-1, 1], 8.6, 8.6, .7);
    for (let s = s0 + 4, r = 0, k = 'z_truby'; s < s0 + BLOCK; s += 7) { if (r-- <= 0) { const u = R(); k = u < .5 ? 'z_truby' : u < .7 ? 'z_kucha' : u < .85 ? 'r_mish' : ''; r = k === 'z_truby' ? 1 + (R() * 2 | 0) : 0; } if (k) put(k, s + (k === 'z_truby' ? 0 : (R() - .5) * 3), 13 + R() * (k === 'z_truby' ? .2 : 1.6), k === 'z_truby' ? Math.PI : Math.PI + (R() - .5) * 1.4); } out.al = [s0 + .7, s0 + 15.3, s0 + 29.9, s0 + 44.5];
  } else if (bk === 'park') {
    out.ds = 'park'; const K = ['p_shater', 'p_wheel', 'p_tir', 'p_karus', 'p_gorka'], j = (i % 5 + 5) % 5; kd === 'karuseli' && [0, 1, 2, 3].forEach(k => put(K[(j * 4 + k) % 5], s0 + 8 + k * 14.6, K[(j * 4 + k) % 5] === 'p_tir' ? -11.2 : -13.2)); for (let k = 0; k < 4; k++) { put('p_lamp', s0 + 4 + k * 15, -7.5); put('p_lamp', s0 + 11 + k * 15, 9.9); }
    nest([-1, 1], 8.6, 8.6, .8);
    for (let s = s0 + 3; s < s0 + BLOCK; s += 6) put('p_zabor', s, 12.6, 0); for (let k = 0; k < 6; k++) put(['fir1', 'fir3', 'p_led', 'fir2', 'r_led'][R() * 5 | 0], s0 + R() * BLOCK, 14.6 + R() * 4, R() * 6, .55 + R() * .4); out.al = [s0 + .7, s0 + 15.3, s0 + 29.9, s0 + 44.5];
  } else {
    const sub = { shahta: 'mine', kanyon: 'canyon' }[kd] || 'lake', cz = { kanyon: -13.4, druzy: -16.8, shahta: -18.4 }[kd] || -21; out.ds = sub; for (let s = s0 + 6; s < s0 + BLOCK; s += 12) { const u = R(); put(sub === 'mine' && u < .5 ? 'cliff3' : u < .55 ? 'cliff1' : 'cliff2', s, cz, 0, .95 + R() * .2); }
    nest([-1, 1], 8.6, 8.6, 1);
    for (let k = 0; k < 7; k++) put(['drift', 'spike', 'irock'][R() * 3 | 0], s0 + R() * BLOCK, 14 + R() * 5, R() * 6, .6 + R() * .5); for (let k = 0; k < 4; k++) put('pole', s0 + 7 + k * 15 + (R() - .5) * 2, 10.6 + R() * .8, Math.PI + (R() - .5) * .3, .8); out.al = [s0 + 12, s0 + 30, s0 + 48];
  }
  out.p = out.p.filter(p => !(/^(z_hall|z_tank|p_wheel|p_shater|p_karus|p_gorka|p_tir|cliff)/.test(p.k) && zones(seed).some(z => p.s + 7 > z.s + ZX0 - 1 && p.s - 7 < z.s + ZX1 + 1)));
  if (zones(seed).some(q => q.s + ZX1 + 14 > s0 && q.s + ZX0 - 14 < s0 + BLOCK)) { out.b = out.b.filter(q => { const w = (B.find(b => b[0] === q.k)?.[1] || 11) / 2; return !zones(seed).some(z => q.s + w > z.s + ZX0 - 1 && q.s - w < z.s + ZX1 + 1); }); out.al = out.al.filter(s => !inZone(seed, s)); for (const z of zones(seed)) for (let k = 0; k < 29; k++) { const e = k - 20, s = e < 0 ? z.s + ZX0 - 3 + k * 3.1 : z.s + (e % 2 ? ZX1 + 1.8 : ZX0 - 1.8) + (e % 3) * .5, d = e < 0 ? 33.4 + (k * 7 % 5) * .8 : 14.5 + e * 2.1; if (s >= s0 && s < s0 + BLOCK) out.p.push({ k: ['fir1', 'fir3', 'fir2'][k % 3], s, z: -d, a: k, sc: .95 + (k * 3 % 4) * .1 }); } }
  tidy(seed, s0, bk, R, out, st); const BL_ = route(seed).nodes.filter(n => n.t === 'stop' && n.o === 'belt' && n.s + 40 > s0 && n.s - 54 < s0 + BLOCK); if (BL_.length) out.p = out.p.filter(p => !(Math.abs(p.z) < 15.6 && !/^(z_hall|z_tank)/.test(p.k) && BL_.some(n => p.s > n.s - 52 && p.s < n.s + 38))); return out;   // у конвейера вдоль обоих краёв ездят сани воров
}
// сценки у дороги: снеговики, фонтан, костёр, иглу, робот, карамельный лес. Не ближе 8 метров к пути, чтобы не мешать бою
const SCN = { city: ['c_kast', 'c_fount', 'c_snow', 'c_sani', 'c_elka', 'c_tumba'], forest: ['f_kost', 'f_sova', 'f_lisa', 'f_idol'], ice: ['i_iglu', 'i_ping', 'i_korab', 'i_lunka'], zavod: ['z_robot', 'z_lenta', 'z_shest'], park: ['p_popk', 'p_konfa', 'p_kon', 'c_snow'] };
// сколько места занимает вещь: полуширина вдоль пути и поперёк. Первыми стоят крупные, мелочь, которая в них упёрлась, не ставится
export const BIGP = /^(c_|f_|i_|h_|l_|n_|k_|m_|r_musor|r_pen|r_narty|r_arka|r_kosti|r_mish|r_shary|r_mash|z_hall|z_tank|z_robot|z_lenta|z_shest|p_wheel|p_shater|p_karus|p_gorka|p_tir|p_popk|p_konfa|p_kon|cabin|shrine|shack|cliff)/;
const STEP = [[0, .6], [0, -.6], [.9, 0], [-.9, 0], [0, 1.2], [0, -1.2], [1.7, 0], [-1.7, 0], [1.3, .9], [-1.3, .9], [2.6, 0], [-2.6, 0], [1.8, 1.8], [-1.8, 1.8], [0, 2.4], [3.6, .6], [-3.6, .6], [2.6, 3], [-2.6, 3], [4.8, 0], [-4.8, 0]];
function tidy(seed, s0, bk, R, out, st) {
  const q = SCN[bk], A = route(seed).arch, N = route(seed).nodes, half = p => { const h = SZ[p.k] || [(RAD[p.k] || .5) + .15, (RAD[p.k] || .5) + .15], t = Math.abs(Math.sin(p.a || 0)) > .7 && !BIGP.test(p.k); return t ? [h[1] * p.sc, h[0] * p.sc] : [h[0] * p.sc, h[1] * p.sc]; };
  if (q) { const i = Math.round(s0 / BLOCK), n = PLAN[out.kd] && out.kd !== 'chasha' ? 1 : 2 + (R() < .55 ? 1 : 0), z0 = bk === 'city' || bk === 'zavod' || bk === 'park' ? 9.5 : 10.4; for (let j = 0; j < n; j++) { const Q = deck(q, seed * 7 + 41), k = Q[((i * 2 + j) % q.length + q.length) % q.length], south = j === 1, h = SZ[k], s = s0 + 6 + (j + .2 + R() * .6) * (BLOCK - 12) / n; if (st(s)) continue; out.p.push({ k, s, z: south ? 9.3 + h[1] + R() * 1.2 : -Math.max(8.1 + h[1], z0) - (bk === 'forest' || bk === 'ice' ? R() * 2.4 : 0), a: (R() - .5) * .7, sc: 1, v: 1 }); } }
  // всё, что у дороги, отступает вглубь: между поездом и локацией остаётся простор. Фонари ближе, они светят на снег
  for (const p of out.p) if (p.k !== 'manhole') p.z += (Math.sign(p.z) || 1) * (/lamp|lantern|^pole$/.test(p.k) ? DEEP * .6 : DEEP); for (const h of out.b) h.z = (h.z ?? -12.8) - DEEP;
  // рынок и подъезд к нему, опоры мостов и стоянки остаются свободными
  const fk = N.filter(n => n.t === 'fork' && n.s < s0 + BLOCK && n.s + 96 > s0);   // обе ветки развилки и та, что уходит в сторону, свободны
  const mk = N.filter(n => n.t === 'station' && Math.abs(n.s - s0 - 30) < 90), stp = N.filter(n => n.t === 'stop' && Math.abs(n.s - s0 - 30) < 80), bss = N.filter(n => n.t === 'boss' && SITE['b_' + n.k] && Math.abs(n.s - s0 - 30) < 80), ar = A.filter(a => a > s0 - 8 && a < s0 + BLOCK + 8), keep = [], L = out.p.map((p, i) => ({ p, i, o: p.v ? 0 : BIGP.test(p.k) ? 1 : 2, e: LINE23.test(p.k) ? 1 : 0 })).sort((a, b) => a.o - b.o || b.e - a.e || a.i - b.i);
  // годится ли место: 0 — да, 1 — занято, можно сдвинуться, 2 — здесь вещи не место
  const HS = out.b.map(h => quad23(h.k, h.s, h.z ?? -12.8, 0, 1)).filter(Boolean), Q23 = [], fit = (p, o) => {
    const [w, d] = half(p), z1 = p.z - d, z2 = p.z + d; if (p.s - w < 42 && z1 < 0 || p.s - w < 20 && p.k !== 'lamp' && z1 < HALF - .4 && z2 > 0) return 2;   // вокзал, малярное депо и перрон: здесь ничего лишнего
    if (o < 2 && !/^(cliff)/.test(p.k) && (p.s - w < s0 - (p.v ? 0 : 3) || p.s + w > s0 + BLOCK + (p.v ? 0 : 3))) { if (p.v) return 2; }
    if (o === 2 && !/^(cliff|rail|wall|p_zabor|manhole|drift|garage|boat|stack|z_truby)/.test(p.k) && (p.s - w * .8 < s0 || p.s + w * .8 > s0 + BLOCK)) return 2;   // на стыке кварталов соседа не видно, поэтому за край не вылезаем
    if (mk.some(n => p.s + w > n.s - 31 && p.s - w < n.s + 13 && z2 > -11.7 && z1 < 0) || mk.some(n => p.s + w > n.s - 18 && p.s - w < n.s + 7 && z2 > 0 && z1 < 11.2)) return 2;
    if (fk.some(n => { const f0 = Math.ceil((n.s + 16) / 4) * 4, Z1 = Math.abs(p.z) - d, Z2 = Math.abs(p.z) + d; for (const s of [p.s - w, p.s, p.s + w]) { const q = s - f0; if (q < 0 || q > 76) continue; const o = off(q); if (Z1 < o + 1.7 && Z2 > o - 1.7 || Z1 < 2 * o + 1.7 && Z2 > 2 * o - 1.7) return true; } return false; })) return 2;
    if (bss.some(n => p.s + w > n.s - 36 && p.s - w < n.s + 33 && z2 > -30 && z1 < 18.4 && !(o === 2 && p.z > 0 && z1 > 10.6 && /^(fir|drift|rock|lamp|p_lamp|z_lamp|lantern|pole)/.test(p.k) && Math.abs(p.s - n.s) % 9 < 1.6))) return 2;   // у босса широкая поляна
    if (p.v && stp.some(n => p.s + w > n.s - 38 && p.s - w < n.s + 27 && (Math.abs(p.z) - d < HALF || n.o === 'tree' || n.o === 'boil' || n.o in SITE26))) return 2;
    if (Math.abs(p.z) > 4 && Math.abs(p.z) - d < 9.4 && ar.some(a => Math.abs(p.s - a) < archW(seed, a) + w + .2)) return 2;
    if (SKIP23.test(p.k)) return 0; const T = [quad23(p.k, p.s, p.z, p.a || 0, p.sc)]; if (!T[0]) return 0; const ln = LINE23.test(p.k);
    if (!ln && !p.v) for (const c of T[0]) if (c[0] < s0 - .1 || c[0] > s0 + BLOCK + .1) return 1;   // за край квартала не вылезаем: соседа отсюда не видно
    if (z1 < 0) for (const h of HS) if (pen23(T[0], h) > .1) return 1;
    for (const [k, q] of Q23) { if (Math.abs(k.s - p.s) > 14 || ln && LINE23.test(k.k)) continue; const [m, o_] = p.v && k.v ? [0, 0] : rel23(p, k); if (pen23(m ? quad23(p.k, p.s, p.z, p.a || 0, p.sc, m) : T[0], o_ ? quad23(k.k, k.s, k.z, k.a || 0, k.sc, o_) : q) > .08) return 1; }
    if (!ln && keep.some(([k, a, b]) => !/^(cliff|rail|wall|p_zabor|manhole|drift|h_arkag)/.test(k.k) && Math.abs(k.s - p.s) < Math.min(a, .4) + Math.min(w, .4) - .12 && Math.abs(k.z - p.z) < Math.min(b, .4) + Math.min(d, .4) - .12)) return 1; p.T_ = T[0]; return 0;
  };
  for (const { p, o } of L) {
    const S0 = p.s, Z0 = p.z, sg = Math.sign(p.z) || 1; let r = fit(p, o); if (r === 1 && !SKIP23.test(p.k)) for (const [x, z] of STEP) { p.s = S0 + x; p.z = Z0 + z * sg; if (Math.abs(p.z) - half(p)[1] < Math.min(8, Math.abs(Z0) - half(p)[1])) continue; if (!(r = fit(p, o)) || r === 2 && x === 0) break; r = 1; }
    if (r) continue; if (p.T_) { Q23.push([p, p.T_]); delete p.T_; } const [w, d] = half(p);
    keep.push([p, w, d]);
  }
  const hub = p => p.s > -90 && p.s < 46; for (let i = keep.length; i-- > 0;) if (hub(keep[i][0])) keep.splice(i, 1); out.p = keep.map(k => k[0]); out.c = [];   // у вокзала всё расставлено руками
  for (const [p, w, d] of keep) { if (Math.abs(p.z) - d > (p.z > 0 ? 18 : HALF + .5)) continue; if (p.k === 'car') out.c.push([p.s - 1.2, p.z, .8], [p.s, p.z, .85], [p.s + 1.2, p.z, .8]); else if (p.k === 'h_arkag') out.c.push([p.s - 3.2, p.z, .2], [p.s + 3.2, p.z, .2]); else if (p.v && p.k !== 'l_most') { const r = Math.min(w, d), m = Math.max(1, Math.ceil(w / r)); for (let j = 0; j < m; j++) out.c.push([p.s + (m > 1 ? (j / (m - 1) * 2 - 1) * (w - r) : 0), p.z, r]); } else if (RAD[p.k]) out.c.push([p.s, p.z, RAD[p.k] * p.sc]); }
}
const bc = new Map(); export function getBlock(seed, i) { const k = seed + ':' + i; let b = bc.get(k); if (!b) { b = block(seed, i); bc.set(k, b); if (bc.size > 60) bc.delete(bc.keys().next().value); } return b; }
export function collide(seed, S, o, r) { if (LOB && (o.z > 4 && o.x < -29 || Math.abs(o.z) > 11)) return; const s = S + o.x, i = Math.floor(s / BLOCK); for (let j = i - 1; j <= i + 1; j++) for (const c of getBlock(seed, j).c) { const dx = s - c[0], dz = o.z - c[1], R = r + c[2], q = dx * dx + dz * dz; if (q < R * R && q > 1e-6) { const d = Math.sqrt(q), k = (R - d) / d; o.x += dx * k; o.z += dz * k; } } }
// изгибы и холмы: только для картинки, на правила не влияют
const hd = new Map();
export function heading(seed) { let h = hd.get(seed); if (h) return h; const R = rng(seed * 131 + 5), a = Array.from({ length: 5 }, (_, i) => [.0075 + i * .0062 + R() * .004, R() * 6.28, (.0074 - i * .001) * (.7 + R() * .6)]), b = Array.from({ length: 3 }, (_, i) => [.011 + i * .009 + R() * .004, R() * 6.28, 2.1 / (1 + i)]);
  const flat = s => { let k = Math.min(1, Math.max(0, (s - 70) / 60)); for (const n of route(seed).nodes.concat(route(seed).zs)) k = Math.min(k, Math.min(1, Math.max(0, (Math.abs(s - n.s + 14) - 34) / 45))); return k * k * (3 - 2 * k); };
  const F = route(seed).nodes.filter(n => n.t === 'fork'), sw = s => { let k = 0; for (const n of F) if (n.v !== undefined) { const d = s - n.s - 16; if (d > 0 && d < 44) k += (n.v ? 1 : -1) * Math.sin(d / 44 * 6.2832) * .021; } return k; }; h = { k: s => a.reduce((q, w) => q + Math.sin(s * w[0] + w[1]) * w[2], 0) * flat(s) + sw(s), y: s => b.reduce((q, w) => q + Math.sin(s * w[0] + w[1]) * w[2], 0) * flat(s) }; hd.set(seed, h); if (hd.size > 4) hd.delete(hd.keys().next().value); return h; }
// преграды над крышей: полуширина и размер. Ветку и гирлянду можно перепрыгнуть рывком, от мостов, труб и тоннелей спасает только спуск
const ARW = { forest: .8, ice: 3.35, zavod: 1.35, park: .75 }; export const archW = (seed, a) => ARW[biomeAt(seed, a)] || 1.6, archBig = (seed, a) => !/forest|park/.test(biomeAt(seed, a));
