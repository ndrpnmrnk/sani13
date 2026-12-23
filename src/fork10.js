// Развилка: две расписные вывески у путей, камера на них, короткие плашки с голосами. И подпись следующей остановки
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { SIG } from '../shared/use.js'; import { I } from './icons.js'; import { WAYS } from '../shared/data.js';
const M = new Matrix4(), S = Math.sin, C = Math.cos, R = Math.random, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const HU = { calm: ['#8fb4ff', [.9, 1.3, 2.4]], rich: ['#7ee0a4', [1, 2.2, 1.2]], dark: ['#ff6a5e', [2.6, .7, .5]], coal: ['#ffab52', [2.4, 1.3, .5]], frost: ['#8fe0ff', [.8, 1.9, 2.6]] };
// коротко: значок, цифра, хорошо это или плохо
const FX = { calm: [['skull', 'врагов меньше', 1], ['nut', '−15%', 0]], rich: [['nut', '+15%', 1], ['skull', 'врагов чуть больше', 0]], dark: [['nut', '+20%', 1], ['bells', '+6', 1], ['skull', 'врагов больше', 0]], coal: [['coal', '+12 сразу', 1]], frost: [['star', '+1 карта', 1], ['ember', 'гаснет быстрее', 0]] };
const DI = { coal: 'coal', switch: 'lever', nest: 'nest', barr: 'barr', tree: 'elka', belt: 'belt', tir: 'target', cart: 'gift' }, DN = { coal: 'Уголь', switch: 'Стрелка', nest: 'Гнёзда', barr: 'Завал', tree: 'Ёлка', belt: 'Конвейер', tir: 'Тир', cart: 'Вагонетка' };
export const place = n => n.t === 'station' ? ['shop', n.big ? 'Большой рынок' : 'Рынок'] : n.t === 'boss' ? ['skull', 'Хозяин края'] : n.t === 'win' ? ['star', 'Вокзал'] : n.t === 'fork' ? ['fork', 'Развилка'] : [DI[n.o] || 'gift', DN[n.o] || 'Остановка'];
const MINI = { coal: ['station', 'coalpile', .62], nest: ['station', 'nest', .5], switch: ['station', 'switch', .72], barr: ['props', 'barric', .4], cart: ['way10', 'telega', .55], belt: ['add8', 'podar', 1.7], tir: ['add8', 't_duck', .85], tree: ['props', 'fir2', .42], station: ['stalls', 'st_goods', .36], boss: ['fork10', 'cher', .85] };
export const FK10 = {
  boards(L) {
    const o = this.last?.obj; if (o?.k !== 'fork') { this.fT = 0; return; } const g = this.g, B = g.B.fork10, op = this.ui.fk?.op || this.fkO, t = U.uTime.value, P = g.parts; if (this.ui.fk) this.fkO = op; if (!op || !B.p.rama) return; this.fT = (this.fT || 0) + this.dt; const PL = this.cur?.players || [], mv = this.me?.vote;
    op.forEach((q, i) => {
      const [x, z] = SIG[i], n = PL.filter(p => p.vote === i).length, on = mv === i, rise = 1 - Math.exp(-this.fT * 5) * C(this.fT * 9), lean = -.3 + (1 - rise) * 1.2, h = HU[q.w][1], pul = on ? .06 + .05 * S(t * 6) : 0; B.add('stoyka', mk(M, x, 0, z)); mk(M, x, 1.52, z, lean, 0, 0); B.add('rama', M, pul); B.add('w_' + q.w, M, pul);
      const a = i ? -1 : 1, by = 2.1 + S(t * 3) * .08; B.add('strel', mk(M, x + 3.35 + Math.abs(S(t * 3)) * .14, by + a * .3, z + .3, -.3, 0, a * .55, .95), on ? .3 : 0); const c = this.thumb(q), mx = x - 3.35; B.add('tumba', mk(M, mx, 0, z + .5)); const m = MINI[c] || MINI.cart; g.B[m[0]].add(m[1], mk(M, mx, .4, z + .5, 0, c === 'station' || c === 'boss' ? S(t) * .25 : t * .5, 0, m[2]));
      g.light(x, 4.2, z + 3, 8, h.map(v => v * (on ? 1.5 : 1))); g.light(mx, 2.6, z + 1.6, 3.6, [1.8, 1.3, .7]); for (let k = 0; k < Math.max(1, PL.length); k++) { const lx = x + (k - (PL.length - 1) / 2) * .62, lit = k < n; P.now({ x: lx, y: 5.05, z: z - .75, s: lit ? .52 : .2, cell: 10, col: lit ? [3, 2.3, .8] : [.5, .4, .3], a: 1, add: 1 }); } if (on && R() < this.dt * 12) P.add({ x: x + (R() - .5) * 5, y: 1.6 + R() * 3, z: z + .5, vx: 0, vy: .9, vz: .3, s: .06, life: 1, cell: 10, col: [3, 2.3, .8], a: 1, add: 1 }); });
  },
  thumb(q) { return q.t === 'stop' ? q.o : q.t === 'win' ? 'station' : q.t; },
  forkCam() { return this.last?.obj?.k === 'fork' && this.ui.fk && !this.lock && this.me && !this.me.down && !this.me.dead && (!(this.me.vote >= 0) || this.fT < 1) && !(this.cur?.en || []).some(e => e.st !== 8 && Math.abs(e.x - this.L.x) < 14); },
  cineFork(sx, sz) { const g = this.g, c = g.cine, k = 1 - Math.exp(-(this.fT || 0) * 2.2), t = U.uTime.value, X = 15.9, w = Math.max(1, 1.78 / (innerWidth / innerHeight)), P = [X - 5 * (1 - k) + S(t * .4) * .25, 4.3, SIG[0][1] + 15.6 * w], a = this.bend(P[0], P[1], P[2], 0), b = this.bend(X - 5 * (1 - k), 1.75, SIG[0][1], 0); g.cam = c; c.position.set(a[0] + sx, a[1] + sz * .4, a[2] + sz); c.lookAt(b[0], b[1], b[2]); c.updateMatrixWorld(); U.uCam.value.set(P[0], P[1], P[2]); },
};
const key = s => `<b class="key">${s}</b>`;
export const UF10 = {
  // вышла новая версия: короткая заставка и перезагрузка
  updating(go) { const d = document.createElement('div'); d.className = 'upd ui-hit'; d.innerHTML = `<div>${I.train || ''}<h3>Вышло обновление</h3><p>Прогресс сохранён, игра перезапустится сама</p><i></i></div>`; document.body.append(d); this.play?.(false); setTimeout(go, 3200); },
  fork(m) {
    this.fk = m; this.cardsOff(); const g = this.a.game, chain = o => [o, ...(o.nx ? [o.nx] : [])].map(n => { const [ic, nm] = place(n); return `<span class="dst">${I[ic] || ''}<b>${nm}</b></span>`; }).join('<i class="to"></i>');
    const row = (o, i) => `<button class="wy ui-hit" data-i="${i}" style="--w:${HU[o.w][0]}">${key(i + 1)}<b class="wn">${WAYS[o.w].n}</b><span class="fxs">${FX[o.w].map(([ic, s, ok]) => `<span class="${ok ? 'ok' : 'no'}">${I[ic] || ''}${s}</span>`).join('')}</span><span class="dsr">${chain(o)}</span><span class="vt"></span></button>`;
    this.fe?.remove(); const d = this.fe = document.createElement('div'); d.className = 'fork'; d.innerHTML = `<div class="wys">${m.op.map(row).join('<h3><i></i></h3>')}</div>`; this.el.append(d); d.querySelectorAll('.wy').forEach(b => b.addEventListener('click', () => { this.a.au.play('ui'); g.net.send({ t: 'vote', i: +b.dataset.i }); })); this.el.querySelector('.hud')?.classList.add('fkh'); this.play(false); this.c.fv = this.c.ft = undefined; g.fT = 0;
  },
  // подпись у карты: что дальше и сколько до этого
  nextUp(s, N, S) { const n = N[s.ni], h = this.h; if (!n || !h) return; const [, nm] = place(n), d = Math.max(0, n.s - S), v = s.phase !== 'ride' || s.obj ? '' : nm + (d > 12 ? ` <i>${Math.round(d / 10) * 10} м</i>` : ''); this.set('nxu', v, () => { let e = h.map.querySelector('.nxu'); if (!e) { e = document.createElement('span'); e.className = 'nxu'; h.map.append(e); } e.innerHTML = v; }); },
};
