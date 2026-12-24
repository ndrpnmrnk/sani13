// Живая обочина: вещи стоят не в ряд, а небольшими сценками. Между ними пустые места, глубина, поворот и рост каждый раз другие.
// Сценки берутся из перетасованной колоды, поэтому одинаковые не встречаются рядом даже на стыке кусков.
const mix32 = a => { a = Math.imul(a ^ a >>> 16, 0x45d9f3b); a = Math.imul(a ^ a >>> 16, 0x45d9f3b); return (a ^ a >>> 16) >>> 0; };
export const rng18 = s => { let a = mix32(s | 0) || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const deck = (L, s) => { const R = rng18(s), a = L.slice(); for (let i = a.length; i-- > 1;) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
// порядок районов: каждый круг тасуется заново, на стыке кругов одинаковых нет
export const order = (K, seed, i) => { const n = K.length, c = Math.floor(i / n), at = q => deck(K, seed * 31 + q * 977 + n), a = at(c), b = at(c - 1); if (n > 1 && a[0] === b[n - 1]) [a[0], a[1]] = [a[1], a[0]]; return a[i - c * n]; };
const B = Math.PI / 2, one = (...K) => R => [[K[R() * K.length | 0], 0, 0, R() * 6]];
// сценка: [что, вдоль, вглубь, поворот, размер]. Поворот 0 — лицом к поезду
const kust = (K, n, r) => R => Array.from({ length: n + (R() * 2 | 0) }, (_, i) => { const a = R() * 6.28, d = i ? r * (.45 + R() * .7) : 0; return [K[R() * K.length | 0], Math.cos(a) * d, Math.sin(a) * d * .8 + (i ? .4 : 0), R() * 6, .62 + R() * .5]; });
export const NEST = {
  city: [
    R => [['crate', 0, 0, R() * 3], ['crate', 1.35, .35, R() * 3, .85], ['barrel', -1.05, .3, 0], ['crate', .5, 1.35, R() * 3, .75]], R => [['r_tele', 0, .2, 0], ['r_kopna', 1.9, .5, R()]], R => [['r_velo', 0, 0, (R() - .5) * .4], ['hydrant', 2.2, -.2, 0]], R => [['bench', 0, .3, -B], ['r_gaz', 1.7, .4, (R() - .5) * .5]], kust(['fir', 'fir', 'h_kust'], 2, 1.9),
    R => [['r_musor', 0, .4, (R() - .5) * .3], ['barrel', 1.9, .1, 0]], one('hydrant', 'mail'), R => [['r_kopna', 0, .4, R() * 6], ['bench', -2.2, .5, -B]], R => [['r_znak', 0, 0, (R() - .5) * .8]], R => [['kiosk', 0, .2, -B], ['mail', 2, -.2, -B]], R => [['fir', 0, .3, R() * 6, 1.25], ['r_kopna', 1.7, .7, R() * 6, .8]], R => [['barrel', 0, 0, 0], ['barrel', .92, .28, 0], ['r_velo', -2.2, .5, .2]]],
  citys: [
    R => [['car', 0, 0, (R() < .5 ? 0 : Math.PI) + (R() - .5) * .16]], R => [['fir', 0, 1.4, R() * 6], ['r_kopna', 1.7, .9, R() * 6]], R => [['car', 0, .2, Math.PI + (R() - .5) * .2], ['r_kopna', 3.4, .6, R() * 6, .8]], R => [['r_velo', 0, 1.2, Math.PI], ['barrel', 2, 1.3, 0]], one('hydrant', 'barrel', 'r_kopna'), R => [['r_musor', 0, 1.3, Math.PI], ['crate', 2, 1.2, R() * 3]], kust(['fir', 'h_kust'], 2, 1.7), R => [['r_tele', 0, 1.4, Math.PI]]],
  forest: [
    R => [['r_ryab', 0, .8, R() * 6, .9 + R() * .3], ['l_kust', 2, .4, R(), .8]], R => [['r_pen', 0, .5, (R() - .5) * 1.2]], R => [['rock', 0, .7, R() * 6, .7], ['fir2', 1.8, 1.4, R() * 6, .5], ['stump', -1.7, .2, R() * 6, .7]], R => [['r_korm', 0, .2, R() - .5]], kust(['fir2', 'fir3', 'fir1'], 3, 2.4), R => [['stump', 0, .1, R() * 6], ['stump', 1.7, .8, R() * 6, .7], ['logs', -2.2, .8, R(), .8]],
    R => [['l_kust', 0, .2, R(), .9], ['l_kust', 2.4, 1.1, R(), .7]], R => [['dead', 0, .9, R() * 6, .9], ['rock', 1.8, .3, R() * 6, .5]], R => [['r_kopna', 0, .3, R() * 6, 1.1]], R => [['l_val', 0, .6, (R() - .5) * 1.1], ['fir2', 2.9, 1.2, R() * 6, .6]], R => [['r_ryab', 0, 1.2, R() * 6, 1.15], ['r_korm', -2.3, .2, .3]]],
  ice: [
    R => [['spike', 0, .4, R() * 6, 1], ['spike', 1.3, 1, R() * 6, .6], ['irock', -1.7, .5, R() * 6, .7]], R => [['r_narty', 0, .3, (R() - .5) * 1.2]], R => [['r_arka', 0, 1.2, (R() - .5) * .6]], R => [['r_kosti', 0, .6, (R() - .5) * .9]], R => [['drift', 0, .4, R() * 6, 1.1], ['crate', 1.9, .2, R() * 3, .9]], one('irock', 'spike', 'drift'), R => [['n_druza', 0, .5, R() - .5, .8], ['spike', 2.4, .2, R() * 6, .6]], R => [['r_kopna', 0, .3, R() * 6, 1.1], ['r_narty', 2.9, .6, R() - .5]], R => [['irock', 0, .5, R() * 6, 1.1], ['drift', 2, .9, R() * 6, .8]], R => [['i_ping', 0, .4, R() - .5]]],
  zavod: [
    R => [['r_tach', 0, .3, (R() - .5) * 1.4], ['z_bochka', 2, .4, 0]], R => [['r_mish', 0, .6, R() - .5]], R => [['r_vent', 0, .5, 0], ['z_yashik', 1.9, .2, R() * .6]], R => [['r_katu', 0, .3, R() - .5], ['r_katu', 2.1, .9, 1.2 + R() * .5, .75]], R => [['z_press', 0, .8, (R() - .5) * .8]], R => [['z_yashik', 0, .3, R() * .8], ['z_yashik', 1.7, .8, R() * .8, .8], ['z_bochka', -1.4, .2, 0]], R => [['z_kucha', 0, .6, R() * 6]], R => [['z_bochka', 0, 0, 0], ['z_bochka', .95, .35, 0], ['z_bochka', .35, 1.05, 0]], R => [['r_tach', 0, .4, 2.4 + R()], ['r_mish', 3, .7, R() - .5, .85]], one('r_vent', 'z_bochka')],
  park: [
    R => [['r_led', 0, .5, R() - .5], ['r_led', 1.5, 1.2, R() - .5, .7]], R => [['r_shary', 0, .6, R() * 6]], R => [['r_strel', 0, 0, (R() - .5) * .7]], R => [['r_mash', 0, .4, (R() - .5) * 1.6]], R => [['p_kassa', 0, .5, (R() - .5) * .5], ['p_shary', 1.9, .1, 0]], R => [['p_led', 0, .4, R() - .5], ['fir2', 2.1, 1, R() * 6, .6]], R => [['p_shary', 0, .3, 0]], kust(['fir1', 'fir2', 'fir3'], 2, 2), R => [['r_mash', 0, .3, R() * 2], ['r_mash', 2.8, 1, 2.4 + R(), 1]], R => [['bench', 0, .5, -B], ['r_led', 1.9, .5, 0, .8]], R => [['r_shary', 0, .5, R() * 6, .8], ['p_kassa', 2.8, .7, (R() - .5) * .5]]],
};
NEST.forests = NEST.forest; NEST.ices = NEST.ice; NEST.zavods = NEST.zavod; NEST.parks = NEST.park;
// расставить сценки вдоль одного края. put(k, метры от начала куска, глубина 0…, поворот, размер)
export function live(bk, seed, i, side, put, LEN = 60, m = 1) {
  const L = NEST[bk + (side > 0 ? 's' : '')], R = rng18(seed * 131 + i * 7919 + (side > 0 ? 5 : 0)), D = deck(L, seed * 17 + (side > 0 ? 99 : 3)), N = 5; let x = 1 + R() * 5, c = 0, was = -1;
  while (x < LEN - 2 && c < N) {
    const f = D[(((i * N + c) % D.length) + D.length) % D.length], w = R() < .5 ? 1 : -1; let z = R() * R() * 3.4 * m; if (Math.abs(z - was) < .7) z = (z + 1.3) % (3.2 * m); was = z;   // соседи не выстраиваются на одной линии
    for (const [k, dx, dz, a = 0, sc = 1] of f(R)) put(k, x + dx * w, z + Math.max(-.3, dz), a, sc * (.93 + R() * .16)); c++;
    const u = R(); x += u < .28 ? 4.4 + R() * 2.4 : u < .76 ? 8 + R() * 5 : 14 + R() * 6;   // то густо, то пусто
  }
}
// вещи района, которые можно сдвинуть, повернуть и пропустить. Заборы, могилы, лавки, дома и склады стоят, как задумано
export const FREE18 = /^(h_kust|h_gorka|h_krep|h_budka|h_verev|h_drova|l_kust|l_val|l_labaz|stump|logs|rock|fir|n_gruz|n_druza|i_|spike|irock|drift|c_snow|c_sani|c_tumba|c_kast|z_shest|z_robot|p_popk|p_konfa|p_kon|f_sova|f_idol|f_lisa|k_pogr)/;
