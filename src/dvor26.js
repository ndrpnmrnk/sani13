// Хаб на местности: район жителей за лесом слева и площадь перед поездом. Кто где живёт, тропинка, ветка рельсов, что стоит вокруг и сквозь что не пройти
import { walkAr } from '../shared/arena29.js';
const hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), PI = Math.PI;
export const MD = { x: -60, z: -21, d: 14, l: -8.4, r: 9.4, bay: 3.1 }, GH = { x: -40, z: -34.2, d: 10.8, l: -5.7, r: 5.7 }, SP = { x: -26.4, z: -28.6, d: 7.6, l: -4.1, r: 4.1 };   // депо машиниста, оранжерея, стрелочная башня: середина порога, глубина, стены
export const PD = { x: -30, z: -10.6, t: -16.3, w: 4.6, d: 10.4 }, GIFT = { x: -19.9, z: -12.4, r: 3.4 };   // малярное депо: ворота к перрону, внутри поворотный круг; шатёр подарков
export const inPD = (x, z, m = 0) => z < PD.z + .1 + m && z > PD.z - PD.d - m && Math.abs(x - PD.x) < PD.w + m;
export const TREES = [];   // стволы и вещи, которые надо обходить: x, z, радиус. Дополняют hub27 и arena29
export const POS = {};   // где сейчас стоит каждый житель, чтобы не проходить сквозь него
export const HOME = { mash: MD, sad: GH, str: SP }, OPN = { mash: 0, sad: 0, str: 0 };   // кто уже живёт здесь: ставит игра по списку команды
export const open27 = () => OPN.mash || OPN.sad || OPN.str;
// где жители ходят у себя дома: точки, между которыми прямой путь свободен. Первая — у стола, где с ними говорят. Депо зеркально: жильё справа
export const WALK = { mash: [[5, 4.75], [7.1, 4.7], [3.9, 7.4]], sad: [[0, 5.6], [-1.75, 4.6], [1.75, 4.9]], str: [[-1.45, 2.35], [-2.25, 2.3], [1.7, 1.5]] };
// отрезки стен и мебели: x0, y0, x1, y1, полутолщина. y внутрь дома
const S = {
  mash: [[-9.5, 0, -7.35, 0], [-5.55, 0, 4.85, 0], [6.65, 0, 8.5, 0], [-9.4, 0, -9.4, 14], [8.4, 0, 8.4, 14], [-9.4, 13.8, 8.4, 13.8], [-3.1, 0, -3.1, 12.2], [3.1, 0, 3.1, 12.2], [-3.1, 12.2, 3.1, 12.2], [-8.35, 5.2, -8.35, 6.2, .75], [-8.25, 10.5, -8.25, 13, .85], [-6.95, 13.1, -6.9, 13.1, .35], [-6.1, 8.9, -6.05, 8.9, .5], [-4.5, 9.6, -4.45, 9.6, .8], [-5.75, 3.5, -4.25, 3.5, .5], [-3.65, 3.8, -3.6, 3.8, .2], [-4.05, 12.55, -4.04, 12.55, .7], [7.6, 5.7, 7.6, 11.1, .5], [3.6, 11.9, 5.8, 11.9, .3], [4.35, 7.9, 4.35, 8.4, .35], [4.35, 9.7, 4.35, 10.9, .4], [5.1, 2.5, 7.3, 2.5, .55], [5.1, 3.75, 7.3, 3.75, .55], [6.2, 5.4, 7.2, 5.1, .4], [3.75, 5.6, 3.76, 5.6, .3]].map(([a, b, c, d, w]) => [-a, b, -c, d, w]),
  sad: [[-5.7, 0, -1.25, 0], [1.25, 0, 5.7, 0], [-5.7, 0, -5.7, 10.8], [5.7, 0, 5.7, 10.8], [-5.7, 10.7, 5.7, 10.7], [-3.35, 6.5, -3.34, 6.5, 1.3], [0, 8.3, .01, 8.3, 1.35], [3.35, 6.5, 3.36, 6.5, 1.3], [-4.75, 1.5, -4.75, 4.6, .6], [-4.95, 5.1, -4.8, 5.4, .3], [4.6, 7.8, 4.6, 10.2, .85], [4.85, 4.5, 4.86, 4.5, .4], [2.5, 2.95, 4.5, 2.95, .4], [5.3, .8, 5.3, 2.4, .3], [-2.3, 1.2, -2.3, 2.2, .4], [2.2, 1, 2.21, 1, .4], [-5.2, -.85, -2.1, -.85, .4], [2.1, -.85, 5.2, -.85, .4], [-7.6, -1.05, -6.1, -1.05, .35], [6.5, -1, 6.9, -.8, .35], [-2, 9.6, -1.99, 9.6, .35], [2.15, 10.1, 2.16, 10.1, .3]],
  str: [[-4.1, 0, -1.3, 0], [1.3, 0, 4.1, 0], [-4.1, 0, -4.1, 7.6], [4.1, 0, 4.1, 7.6], [-4.1, 7.4, 4.1, 7.4], [-3.3, .9, -3.3, 3.7, .5], [-1.2, 4.35, 1.2, 4.35, 1.25], [1.9, 6.6, 3.8, 6.6, .6], [-3.3, 6.6, -3.29, 6.6, .55], [-1.5, 6.8, -1.49, 6.8, .3], [3.35, .95, 3.36, .95, .35], [2.9, 2.5, 2.9, 3.3, .45], [3.45, 5, 3.46, 5, .4], [-4.55, -.7, -4.54, -.7, .3]] };
// ---------- район ----------
export const FIRE = [-40, -25.2], RING = 6.6;   // костёр посреди дворика, вокруг шесть столбов с гирляндами: сторона шестиугольника равна нити
export const PATH = [[-34.6, -4.4], [-36.2, -9.2], [-40, -13.4], [-41, -17], [-40, -21]], GATE = [-35.5, -7.2, .32], BR = [-40.5, -15.2, .27];   // тропинка; арка у входа и мостик: x, z, поворот
export const POLES = [0, 1, 2, 3, 4, 5].map(i => [FIRE[0] + RING * Math.cos(i * PI / 3), FIRE[1] + RING * Math.sin(i * PI / 3)]);
// ветка машиниста: по главному пути на запад, поворот к северу и прямо в ворота. Расстояние от хвоста поезда → точка и поворот
const AX = -46, AR = 14; export const spur = (s, x0) => { const a = x0 - AX, L = AR * PI / 2; if (s <= a) return [x0 - s, 0, 0]; if (s <= a + L) { const t = (s - a) / AR; return [AX - AR * Math.sin(t), -AR + AR * Math.cos(t), t]; } return [AX - AR, -AR - (s - a - L), PI / 2]; }, spurL = x0 => x0 - AX + AR * PI / 2;   // угол 0 — вдоль пути, PI/2 — вдоль ворот
export const STAN = [-44.4, 2.5], SEM = [[-48.6, -4.6], [-63.6, -15.4]];   // станок стрелки и семафоры у ветки
const cap = (x, z, a, b, c, d, r) => { const dx = c - a, dz = d - b, t = cl(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz), 0, 1), px = x - a - dx * t, pz = z - b - dz * t, q = hyp(px, pz); return [q - r, px / (q || 1), pz / (q || 1)]; };
const LAND = [...PATH.slice(1).map((q, i) => [...PATH[i], ...q, 2.1]), [FIRE[0], FIRE[1], FIRE[0] + .01, FIRE[1], 8.2]], LOT = { mash: [[-46, -23.4, -54.5, -19.2, 2], [-54.5, -19.3, -66, -19.3, 1.7], [-60, -14, -60, -19, 2.2]], sad: [[-40, -30, -40, -33.8, 2.2], [-40, -32.4, -46.4, -32.4, 1.1], [-40, -32.4, -34, -32.4, 1.1]], str: [[-34, -26, -26.4, -27, 2], [-26.4, -27, -26.4, -28.4, 2.2]] };
const LOOP = [[20.6, -8.2, 25.6, -9.6, 1.35], [25.6, -9.6, 28, -13.6, 1.3], [28, -13.6, 25.4, -18, 1.25], [25.4, -18, 19.4, -18, 1.25], [19.4, -18, 17, -13.8, 1.3], [17, -13.8, 19.4, -9.4, 1.3]];   // тропинка вокруг ёлки на поляне справа от вокзала
export const land27 = () => !open27() ? [] : [...LAND, ...Object.keys(LOT).flatMap(k => OPN[k] ? LOT[k] : [])];
// лес: ели и берёзы вокруг тропинки, дворика и домов. Там, где дома ещё нет, стоят деревья с меткой хозяина
const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
export const WOOD27 = (() => {
  const out = [], hit = (x, z, r) => { if (inPD(x, z, r + .8)) return 'way'; for (const q of LAND) if (cap(x, z, ...q.slice(0, 4), q[4])[0] < r) return 'way'; if (cap(x, z, BR[0] - 9.4 * Math.cos(BR[2]), BR[1] + 9.4 * Math.sin(BR[2]), BR[0] + 9.2 * Math.cos(BR[2]), BR[1] - 9.2 * Math.sin(BR[2]), 1.1)[0] < r * .7) return 'way'; for (const k in HOME) { const H = HOME[k]; if (x > H.x + H.l - r - .8 && x < H.x + H.r + r + .8 && z < H.z + 1 + r && z > H.z - H.d - r - .4) return k; for (const q of LOT[k]) if (cap(x, z, ...q.slice(0, 4), q[4])[0] < r) return k; } for (let s = 0; s < 46; s += 1.5) { const q = spur(s, -46); if (hyp(x - q[0], z - q[1]) < 2.6 + r) return 'mash'; } return ''; };
  for (let i = 0; i < 1500 && out.length < 92; i++) { const x = -78 + rnd() * 59, z = -52 + rnd() * 48, k = rnd(), t = k < .34 ? 0 : k < .62 ? 1 : k < .82 ? 2 : k < .9 ? 4 : 1, s = .82 + rnd() * .34, r = [1.5, 1.2, 1.9, 1.4, .9][t] * s; if (z > -5 - r * .6 || x > -32.5 && z > -21 || x > -20) continue; const h = hit(x, z, r * .82); if (h === 'way' || out.some(q => hyp(q[0] - x, q[1] - z) < (q[5] + r) * .8)) continue; out.push([x, z, 'el' + (t + 1), rnd() * 6.28, s, r, h]); }
  for (const q of out) if (q[2] === 'el5') q[2] = 'ber'; return out;
})();
export const hid27 = h => !!h && (h === 'way' ? open27() : OPN[h]);   // дерево убрано: на его месте тропинка или дом
// край леса: стена елей по границе. За неё не пройти, и видно почему
export const EDGE27 = (() => { const o = [], put = (x, z) => { const s = 1 + rnd() * .3; o.push([x + (rnd() - .5) * .9, z + (rnd() - .5) * .9, rnd() < .5 ? 'el1' : 'el3', rnd() * 6.28, s, 1.5 * s]); }; for (let x = -80; x < -16; x += 2.5) { put(x, -52.4); put(x + 1.2, -55); } for (let z = -51; z < 5; z += 2.5) { put(-80.6, z); put(-83.2, z + 1.2); } for (let x = -79; x < -58; x += 2.6) put(x, 8.2); for (let z = -50; z < -23; z += 2.5) put(-13.4, z); return o; })();
const NEAR27 = [...WOOD27.map(q => [q[0], q[1], q[2] === 'ber' ? .3 : .62 * q[4], q[6]]), ...EDGE27.map(q => [q[0], q[1], 1.05 * q[4], ''])];
export const DECO27 = [];   // вещи у тропинки: x, z, радиус, полудлина, поворот, хозяин. Дополняет hub27
// ---------- площадь перед поездом ----------
export const RINK = [3.4, 14.9, 5.4, 5.4], EL27 = [-13.6, 14.4], KAR = [20.4, 14.6], CAMP = [31.2, 13.4], DEER = [-26.6, 13], KIO = [-5.6, 9.1];
// перрон и площадь: вещь, x, z, поворот
export const SET27 = [['telega', -13.6, -6.3, .35], ['telega', 13.4, -7.4, 2.7], ['chasyst', 9.6, -7.4, 0], ['pochta', -15.2, -8.2, .3], ['kiosk', ...KIO, 0], ['stolik', -2.7, 9.3, 0], ['stolik', -8.3, 9.9, 0], ['skam', -5.5, 13.6, 3.14], ['skam', 13.6, 10.3, .4], ['skam', -20.4, 11.2, -.5]];
export const LAMPS = [[-21, -5.45, 'fon2'], [-14.4, -5.45, 'fon2'], [-7.8, -5.45, 'fon2'], [8.7, -5.45, 'fon2'], [15.3, -5.45, 'fon2'], [21.9, -5.45, 'fon2'], [-21.6, 6.9, 'fonper'], [-8.4, 6.9, 'fonper'], [-1.8, 6.9, 'fonper'], [11.4, 6.9, 'fonper'], [18, 6.9, 'fonper'], [26.6, 7.4, 'fonper'], [34.4, 7, 'fonper'], [-31.4, 7, 'fonper'], [30.6, -6.4, 'fonper'], [15.2, -12.6, 'fonper'], [30.2, -14.4, 'fonper']];
export const NIT = [[-21, -5.45, 0], [-14.4, -5.45, 0], [8.7, -5.45, 0], [15.3, -5.45, 0], [-8.4, 6.9, 0], [11.4, 6.9, 0]];   // от фонаря до фонаря, по 6.6 м
const PC = [[...EL27, 4.25], [...KAR, 3.1], [CAMP[0], CAMP[1] + .4, 3.6], [DEER[0] - .7, DEER[1], 1.9], [KIO[0], KIO[1] - .6, 1.75], [KIO[0], KIO[1] - 1.4, 1.7], ...LAMPS.map(q => [q[0], q[1], .28]), ...SET27.filter(q => q[0] !== 'kiosk').map(q => [q[1], q[2], q[0] === 'telega' ? .8 : q[0] === 'skam' ? .7 : .4])];
export const in26 = (x, z, m = 0) => { for (const k in HOME) { const H = HOME[k]; if (OPN[k] && z < H.z + .1 + m && z > H.z - H.d - m && x > H.x + H.l - m && x < H.x + H.r + m) return k; } return ''; };
export const wild = (x, z) => (z < -4.2 && x < -32.4 || z < -19.7 && x < -15) && !inPD(x, z, -.1);   // лес с тропинкой: ходить можно везде, мешают только стволы, дома и вещи
export const ice27 = (x, z) => hyp((x - RINK[0]) / RINK[2], (z - RINK[1]) / RINK[3]) < 1;
export const lim26 = (x, z) => [z > 4.3 ? -56 : -78, 36, 27];
export const zN = x => x > 9 ? -19.2 - 2.2 * cl((x - 9.6) / 3, 0, 1) : -19.7;   // докуда можно зайти к северу: за перроном справа и слева от вокзала
// пол: в домах на две ладони выше снега, перрон чуть выше земли, мостик
export const floor26 = (x, z) => { if (in26(x, z)) return .2; if (wild(x, z)) return hyp(x - BR[0], z - BR[1]) < 1.7 ? .2 : 0; return z < -5 && z > -10.75 && x > -22.4 && x < 21.6 ? .08 : null; };
export function walk26(o, r = .42) {
  const cir = (x, z, q) => { const dx = o.x - x, dz = o.z - z, d = hyp(dx, dz); if (d < q + r && d > 1e-6) { o.x += dx * (q + r - d) / d; o.z += dz * (q + r - d) / d; } };
  for (const q of TREES) if (Math.abs(q[0] - o.x) < 2) cir(...q);
  if (o.z > 4) { walkAr(o, r); for (const q of PC) cir(...q); const [x, z, a, b] = RINK, u = (o.x - x) / a, v = (o.z - z) / b, d = hyp(u, v); if (Math.abs(u) > .17 * d && d > .9 && d < 1.29) { const k = (d < 1.08 ? .9 : 1.29) / d; o.x = x + u * k * a; o.z = z + v * k * b; } return; } if (!wild(o.x, o.z)) { if (o.z < -4) for (const q of PC) cir(...q); cir(...STAN, .6); return; }
  for (const k in POS) if (OPN[k]) cir(POS[k][0], POS[k][1], .34); for (const q of SEM) if (OPN.mash) cir(...q, .3);
  for (const q of NEAR27) if (Math.abs(q[0] - o.x) < 2.6 && Math.abs(q[1] - o.z) < 2.6 && !hid27(q[3])) cir(q[0], q[1], q[2]);
  if (open27()) for (const [x, z, w, l, a, h] of DECO27) { if (h && !OPN[h] || Math.abs(x - o.x) > 4 || Math.abs(z - o.z) > 4) continue; if (!l) { cir(x, z, w); continue; } const c = l * Math.cos(a), s = -l * Math.sin(a), d = cap(o.x, o.z, x - c, z - s, x + c, z + s, w + r); if (d[0] < 0) { o.x -= d[1] * d[0]; o.z -= d[2] * d[0]; } }
  if (open27() && !in26(o.x, o.z, .3)) { cir(...FIRE, 1.05); for (const q of LOGS) cir(q[0], q[1], .55); for (const q of POLES) cir(...q, .28); const c = Math.cos(GATE[2]), s = Math.sin(GATE[2]); for (const g of [1, -1]) cir(GATE[0] + 2.05 * g * c, GATE[1] - 2.05 * g * s, .5); for (const g of [1, -1]) for (const t of [-1.3, -.4, .4, 1.3]) { const u = 1.42 * g, C_ = Math.cos(BR[2]), S_ = Math.sin(BR[2]); cir(BR[0] + u * C_ + t * S_, BR[1] - u * S_ + t * C_, .12); } }
  for (const k in HOME) { const H = HOME[k]; if (!OPN[k] || o.x < H.x + H.l - 2.2 || o.x > H.x + H.r + 2 || o.z > H.z + 2.6 || o.z < H.z - H.d - 1) continue; for (const [a, b, c, d, w = .14] of S[k]) { const x0 = H.x + a, z0 = H.z - b, dx = c - a, dz = b - d, t = cl(((o.x - x0) * dx + (o.z - z0) * dz) / (dx * dx + dz * dz), 0, 1), px = o.x - x0 - dx * t, pz = o.z - z0 - dz * t, q = hyp(px, pz); if (q < r + w && q > 1e-6) { const m = (r + w - q) / q; o.x += px * m; o.z += pz * m; } } }
}
export const LOGS = [.6, 2.2, 3.7, 5.3].map(a => [FIRE[0] + 2.5 * Math.cos(a), FIRE[1] + 2.5 * Math.sin(a), PI / 2 - a]);

// ---------- что под ногами: брусчатка, каменная тропинка, глубокий снег. Маска 128 x 88 м от точки -84, -58 ----------
export const HM = { x: -84, z: -58, w: 128, h: 88, n: 512, m: 352 }; const n2 = (x, z) => Math.sin(x * 1.7 + z * .9) * .5 + Math.sin(x * .73 - z * 1.31 + 2) * .7 + Math.sin(x * 3.1 + z * 2.3 + 1) * .25;
const box = (x, z, x0, z0, x1, z1, r) => { const cx = Math.max(x0 + r - x, x - x1 + r, 0), cz = Math.max(z0 + r - z, z - z1 + r, 0); return hyp(cx, cz) - r; };
export function mask27(a) {
  const L_ = land27(), sm = v => cl(v, 0, 1) * 255 | 0; for (let j = 0; j < HM.m; j++) for (let i = 0; i < HM.n; i++) { const x = HM.x + (i + .5) * HM.w / HM.n, z = HM.z + (j + .5) * HM.h / HM.m, e = n2(x, z) * .22, k = (j * HM.n + i) * 4; let p = Math.min(box(x, z, -24.4, 3.1, 25.2, 19.9, 2.6), hyp(x - KAR[0], z - KAR[1]) - 4.7, hyp(x - RINK[0], z - RINK[1]) - 7.6, box(x, z, PD.x - 2.6, PD.z - .4, PD.x + 2.6, -3.1, .5), box(x, z, -26, -6.2, -20, -3.1, .5), hyp(x - GIFT.x, z - GIFT.z) - 4.7, box(x, z, GIFT.x - 3, GIFT.z, GIFT.x + 3, -7, .5), box(x, z, -31, 3.1, 34.6, 6.6, 1.2), hyp(x - CAMP[0], z - CAMP[1]) - 4.4); let g = 99; for (const q of L_) g = Math.min(g, cap(x, z, ...q)[0]); if (z < -3) for (const q of LOOP) g = Math.min(g, cap(x, z, ...q)[0]); const P = sm(.5 - (p + e * 2.2) * .62), G = sm(.5 - (g + .25 + e * 1.6) * 1.1); const st = Math.min(1, Math.max(0, (Math.abs(z) - 3.2) / 1.4)), pf = sm(.5 - box(x, z, -23, -12, 22.2, -4, .4) * 2); a[k] = P; a[k + 1] = Math.max(0, G - P); a[k + 2] = Math.max(0, 255 * st - P - G - pf); a[k + 3] = 255; }
  return a;
}
