// Развилка: две расписные вывески у путей, камера на них, короткие плашки с голосами. И подпись следующей остановки
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { SIG } from '../shared/use.js'; import { I } from './icons.js'; import { WAYS } from '../shared/data.js'; import { COND } from '../shared/run14.js';
export { off } from '../shared/route.js'; import { off } from '../shared/route.js';
const M = new Matrix4(), S = Math.sin, C = Math.cos, R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const HU = { calm: ['#8fb4ff', [.9, 1.3, 2.4]], rich: ['#7ee0a4', [1, 2.2, 1.2]], dark: ['#ff6a5e', [2.6, .7, .5]], coal: ['#ffab52', [2.4, 1.3, .5]], frost: ['#8fe0ff', [.8, 1.9, 2.6]], med: ['#6fe8cc', [.7, 2.3, 1.8]], bag: ['#c49bff', [1.6, 1, 2.6]], hunt: ['#9fb4e8', [1.1, 1.4, 2.4]], event: ['#ff8f4a', [2.8, 1.1, .4]] };
// что даёт дорога, по одной короткой строке. Последнее число: 1 хорошо, 0 плохо
const FX = {
  calm: [['skull', 'Врагов −28%', 1], ['nut', 'Гаек −15%', 0]], rich: [['nut', 'Гаек +15%', 1], ['skull', 'Врагов +10%', 0]], dark: [['nut', 'Гаек +20%', 1], ['bells', '+6 бубенцов за остановку', 1], ['skull', 'Врагов +34%', 0]],
  coal: [['coal', '+12 угля сразу', 1]], frost: [['up_', 'Карта каждому сразу', 1], ['ember', 'Топка гаснет быстрее', 0]], med: [['heart', '+2 сердца каждому сразу', 1], ['skull', 'Врагов +10%', 0]],
  bag: [['gift', 'Предмет каждому сразу', 1], ['nut', 'Гаек −10%', 0]], hunt: [['nut', '+30 гаек за мини-босса', 1], ['skull', 'Мини-босс точно нападёт', 0]], event: [['star', 'Реликвия, если справитесь', 1], ['burn', 'Точно случится беда', 0]] };
const CS = { bur: 'Метель сдувает с крыши', two: 'Врагов вдвое больше', frag: 'У ёлки вдвое меньше здоровья', cold: 'Снаружи мороз ранит', elit: 'Мини-босс перед каждой станцией', fast: 'Враги быстрее на 20%', poor: 'С врагов почти вдвое меньше гаек' };
export const WI = { med: 'heart', bag: 'gift', hunt: 'skull', event: 'burn' };
const DI = { coal: 'coal', switch: 'lever', nest: 'nest', barr: 'barr', tree: 'elka', belt: 'belt', tir: 'target', cart: 'gift' }, DN = { coal: 'Уголь', switch: 'Стрелка', nest: 'Гнёзда', barr: 'Завал', tree: 'Ёлка', belt: 'Конвейер', tir: 'Тир', cart: 'Вагонетка' };
export const place = n => n.t === 'station' ? ['shop', n.big ? 'Большой рынок' : 'Рынок'] : n.t === 'boss' ? ['skull', 'Хозяин края'] : n.t === 'win' ? ['star', 'Вокзал'] : n.t === 'fork' ? ['fork', 'Развилка'] : [DI[n.o] || 'gift', DN[n.o] || 'Остановка'];
const MINI = { coal: ['station', 'coalpile', .62], nest: ['station', 'nest', .5], switch: ['station', 'switch', .72], barr: ['props', 'barric', .4], cart: ['way10', 'telega', .55], belt: ['add8', 'podar', 1.7], tir: ['add8', 't_duck', .85], tree: ['forest', 'fir2', .42], station: ['stalls', 'st_goods', .36], boss: ['fork10', 'cher', .85] };
export const FK10 = {
  boards(L) {
    const o = this.last?.obj; if (o?.k !== 'fork') { this.fT = 0; U.uFg.value = Math.max(0, U.uFg.value - this.dt * 3); return; } const g = this.g, B = g.B.fork10, op = this.ui.fk?.op || this.fkO, t = U.uTime.value, P = g.parts; if (this.ui.fk) this.fkO = op; if (!op || !B.p.rama) return; this.fT = (this.fT || 0) + this.dt; const PL = this.cur?.players || [], mv = this.me?.vote;
    U.uFg.value += ((this.forkCam() ? 1 : 0) - U.uFg.value) * Math.min(1, this.dt * 4);
    op.forEach((q, i) => {
      const [x, z] = SIG[i], sg = i ? 1 : -1, n = PL.filter(p => p.vote === i).length, on = mv === i, dim = mv >= 0 && !on ? .35 : 1, rise = 1 - Math.exp(-this.fT * 5) * C(this.fT * 9), lean = -.12 + (1 - rise) * 1.2, h = HU[q.w][1], pul = on ? .06 + .05 * S(t * 6) : 0, ry = -1.571 - sg * .27, K = 1.3, at = (a, b) => [x + (C(ry) * a + S(ry) * b) * K, z + (C(ry) * b - S(ry) * a) * K];
      B.add('stoyka', mk(M, x, 0, z, 0, ry, 0, K)); mk(M, x, 1.52 * K, z, lean, ry, 0, K); B.add('rama', M, pul); B.add('w_' + q.w, M, pul);
      const c = this.thumb(q), [mx, mz] = at(-sg * 3.5, 1.1); B.add('tumba', mk(M, mx, 0, mz, 0, 0, 0, 1.15)); const m = MINI[c] || MINI.cart; g.B[m[0]].add(m[1], mk(M, mx, .46, mz, 0, c === 'station' || c === 'boss' ? ry + S(t) * .25 : t * .5, 0, m[2] * 1.15));
      const [lx, lz] = at(0, 4); g.light(lx, 5, lz, 11, h.map(v => v * (on ? 1.6 : 1.1) * dim)); g.light(mx - 1.2, 2.8, mz, 4.2, [1.8, 1.3, .7]); for (const d of [6, 18, 32]) g.light(16 + d + 2, 2.6, off(d) * sg, 9, [1.5 * dim, 1.05 * dim, .55 * dim]);   // фонари вдоль пути
      for (let k = 0; k < Math.max(1, PL.length); k++) { const [bx, bz] = at((k - (PL.length - 1) / 2) * .62, .2), lit = k < n; P.now({ x: bx, y: 6.6, z: bz, s: lit ? .6 : .22, cell: 10, col: lit ? [3, 2.3, .8] : [.5, .4, .3], a: 1, add: 1 }); } if (on && R() < this.dt * 12) { const [px, pz] = at((R() - .5) * 5, .4); P.add({ x: px, y: 1.6 + R() * 4, z: pz, vx: -.3, vy: .9, vz: 0, s: .07, life: 1, cell: 10, col: [3, 2.3, .8], a: 1, add: 1 }); }
    });
  },
  thumb(q) { return q.t === 'stop' ? q.o : q.t === 'win' ? 'station' : q.t; },
  forkCam() { return this.last?.obj?.k === 'fork' && this.ui.fk && !this.lock && this.me && !this.me.down && !this.me.dead && (!(this.me.vote >= 0) || this.fT < 3.6) && !(this.cur?.en || []).some(e => e.st !== 8 && Math.abs(e.x - this.L.x) < 14); },
  // сначала с высоты видно, как расходятся рельсы, потом камера опускается к развилке: слева и справа путь и его вывеска
  cineFork(sx, sz) { const g = this.g, c = g.cine, F = this.fT || 0, u = cl((F - 1.9) / 1.4, 0, 1), k = u * u * (3 - 2 * u), t = U.uTime.value, w = Math.max(1, 1.78 / (innerWidth / innerHeight)), A = [-9 + F * 1.1, 15.5 * w, 0], B = [33.4 - 22.6 * w + S(t * .4) * .2, 6.9 * w, S(t * .27) * .35], P = A.map((v, i) => v + (B[i] - v) * k), Q = [27, 0, 0].map((v, i) => v + ([34, .9, 0][i] - v) * k), a = this.bend(P[0], P[1], P[2], 0), b = this.bend(Q[0], Q[1], Q[2], 0); g.cam = c; c.position.set(a[0] + sx, a[1] + sz * .4, a[2] + sz); c.lookAt(b[0], b[1], b[2]); c.updateMatrixWorld(); U.uCam.value.set(P[0], P[1], P[2]); },
};
const key = s => `<b class="key">${s}</b>`;
export const UF10 = {
  // вышла новая версия: короткая заставка и перезагрузка
  updating(go) { const d = document.createElement('div'); d.className = 'upd ui-hit'; d.innerHTML = `<div>${I.train || ''}<h3>Вышло обновление</h3><p>Прогресс сохранён, игра перезапустится сама</p><i></i></div>`; document.body.append(d); this.play?.(false); setTimeout(go, 3200); },
  fork(m) {
    this.fk = m; this.fkA = performance.now(); this.cardsOff(); const g = this.a.game, chain = o => [o, ...(o.nx ? [o.nx] : [])].map(n => { const [ic, nm] = place(n); return `<span class="dst">${I[ic] || ''}<b>${nm}</b></span>`; }).join('<i class="to"></i>');
    const ln = ([ic, t, ok]) => `<span class="${ok ? 'ok' : 'no'}">${I[ic] || ''}${t}</span>`, st = n => n > 90 ? 'до конца' : n + (n === 1 ? ' станция' : n < 5 ? ' станции' : ' станций');
    const row = (o, i) => { const c = o.c, L = [...FX[o.w], ...(c ? [['coat', ['Вещь каждому', 'Хорошая вещь каждому', 'Отличная вещь каждому'][c.n > 90 ? 2 : c.n > 2 ? 1 : 0], 1], ['bells', `Бубенцов +${Math.round(COND[c.k].m * 100)}%`, 1]] : [])].sort((a, b) => b[2] - a[2]); return `<button class="wy ui-hit" data-i="${i}" style="--w:${HU[o.w][0]}"><span class="hd">${key(i + 1)}<b class="wn">${WAYS[o.w].n}</b></span><span class="lns">${L.map(ln).join('')}${c ? `<span class="no jx">${I['c_' + c.k]}<span>${CS[c.k]}<i>${st(c.n)}</i></span></span>` : ''}</span><span class="dsr">${chain(o)}</span><span class="vt"></span></button>`; };
    this.fe?.remove(); const d = this.fe = document.createElement('div'); d.className = 'fork f11'; d.innerHTML = `<h2>Впереди две дороги</h2><div class="wys">${m.op.map(row).join('<h3><i></i></h3>')}</div>`; this.el.append(d); d.querySelectorAll('.wy').forEach(b => b.addEventListener('click', () => { this.a.au.play('ui'); g.net.send({ t: 'vote', i: +b.dataset.i }); })); this.el.querySelector('.hud')?.classList.add('fkh'); this.play(false); this.c.fv = this.c.ft = undefined; g.fT = 0; setTimeout(() => d.classList.add('go'), 2300);
  },
  // подпись у карты: что дальше и сколько до этого
  nextUp(s, N, S) { const n = N[s.ni], h = this.h; if (!n || !h) return; const [, nm] = place(n), d = Math.max(0, n.s - S), v = s.phase !== 'ride' || s.obj ? '' : nm + (d > 12 ? ` <i>${Math.round(d / 10) * 10} м</i>` : ''); this.set('nxu', v, () => { let e = h.map.querySelector('.nxu'); if (!e) { e = document.createElement('span'); e.className = 'nxu'; h.map.append(e); } e.innerHTML = v; }); },
};
