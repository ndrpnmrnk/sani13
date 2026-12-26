// Гардероб: личный склад на 24 ячейки. Вещи остаются навсегда, но каждая надета только на одного героя: на другого её сначала переодевают.
// Здесь же находки на земле, перетаскивание для книги на Tab, стеллаж в гримёрке и что остаётся после забега
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { I } from './icons.js'; import { EQ, EK, CELLS, gK, good13 } from '../shared/eq13.js'; import { GB, E as EN, T } from '../shared/data.js'; import { JK20, JT } from '../shared/rat20.js'; import { meta, save, pack, wd, worn } from './meta.js'; import { HEROES } from '../shared/data.js'; import { HUB } from './world6.js'; import { fade20 } from './way10.js';
const A_ = import.meta.env.BASE_URL + 'assets/', M = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), rr = (a, b) => a + R() * (b - a), $ = (s, r) => r.querySelector(s);
const KEYS = EN.map(e => e.k), JN20 = { hit: 'Ударить', snow: 'Бросить снежок', slam: 'Ударить по земле', ram: 'Разбежаться и сбить', blow: 'Подорваться', hug: 'Схватить', swap: 'Поменяться местами', blink: 'Исчезнуть и появиться', song: 'Спеть для своих', web: 'Плюнуть паутиной' };
export const RN = ['Обычная', 'Редкая', 'Легендарная'], RC = ['#cbb894', '#7fc4ff', '#ffc53d'], SN14 = ['Спина', 'Ноги', 'Пояс'], SELL = [5, 12, 25]; const GLOW = [[1.7, 1.5, 1.1], [.6, 1.5, 3], [3.2, 2.1, .5]];
export const eqPic = k => `<img class="pi" src="${A_}i_e_${k}.webp" alt="" draggable="false">`, facE = h => `<img class="fc30" src="${A_}p_${h}.webp" alt="" draggable="false">`;
const num = x => (x + '').replace('.', ','), pc = x => Math.round(x * 100) + '%', BF = { hp: v => [I.heart, v === .5 ? '+½ сердца' : `+${num(v)} сердце`], dmg: v => [I.sword, `+${pc(v)} к урону`], spd: v => [I.speed, `+${pc(v)} к бегу`], cd: v => [I.cd, `Умения на ${pc(v)} быстрее`], arm: v => [I.armor, `Урона по вам на ${pc(v)} меньше`] };
export const buffs = k => Object.entries(GB[k] || {}).map(([a, v]) => { const [ic, t] = BF[a](v); return `<em class="bf14">${ic}${t}</em>`; }).join('');
// карточка вещи: имя, редкость, прибавка, что умеет, на ком надета
export const card14 = (w, foot = '') => { const E = EQ[w.k]; return `<div class="th14" style="--r:${RC[E.r]}">${eqPic(w.k)}<div><b>${E.n}</b><small>${RN[E.r]}, ${SN14[E.s].toLowerCase()}</small></div></div><div class="bfs">${buffs(w.k)}</div><span>${E.d}</span>${w.h ? `<small class="lf14">${facE(w.h)}Надета: ${HEROES[w.h].name}</small>` : ''}${foot ? `<small class="ft14">${foot}</small>` : ''}`; };
export const tile14 = (w, q, n = '', me = '') => `<button class="c14 ${w ? w.h ? w.h === me ? 'mine' : 'oth' : '' : 'no'}" data-q="${q}" ${w ? `style="--r:${RC[EQ[w.k].r]}"` : ''} aria-label="${w ? EQ[w.k].n + (w.h ? ', надета: ' + HEROES[w.h].name : '') : n || 'Пусто'}">${w ? eqPic(w.k) + (w.h ? facE(w.h) : '') : ''}</button>`;
const keep = () => { wd().t = Date.now(); save(); }, put = (q, w) => { const i = q.c.indexOf(null); if (i < 0) { meta.d.bells += SELL[EQ[w.k].r]; return false; } q.c[i] = w; return true; }, sig = L => JSON.stringify([0, 1, 2, 3].map(i => L?.[i]?.k || 0));
export const G14 = {
  // ---------- что едет с нами и что остаётся после забега ----------
  // Доехал живым: всё, что на герое, остаётся на нём. Погиб или проиграл: надетое пропало. Сумка живёт только один заезд.
  // left — связь оборвалась или закрыли вкладку: своё возвращается, находки нет
  settle14(win, left) {
    const q = wd(), r = q.run; if (!r) return null; q.run = null; if (left) { keep(); return null; } const got = [], lost = [], sold = [], F = (r.w || []).filter(w => w && EQ[w.k]).map(w => w.k), dead = !win || this.me?.dead;
    q.c.forEach((w, i) => { if (!w || w.h !== r.h) return; const j = dead ? -1 : F.indexOf(w.k); if (j >= 0) { F.splice(j, 1); got.push(w); } else { if (dead) { const z = F.indexOf(w.k); if (z >= 0) F.splice(z, 1); } lost.push(w); q.c[i] = null; } });
    for (const k of F) { const w = { k, h: r.h }; if (dead) lost.push(w); else (put(q, w) ? got : sold).push(w); } for (const w of r.b || []) if (w && EQ[w.k]) lost.push({ k: w.k }); keep(); return { got, lost, sold };
  },
  ward14(dt) {
    if ((this.wdT = (this.wdT || 0) + dt) < .25) return; this.wdT = 0; const me = this.me, ph = this.phase, q = wd(); if (this.mode !== 'play' || !me || ph === 'tut' || !this.roster) return;
    if (ph === 'lobby') { if (q.run) this.settle14(false, true); if (sig(me.eq) !== sig(worn(me.hero))) this.net?.send({ t: 'meta', m: pack(me.hero) }); return; }
    if (ph === 'win' || ph === 'over') return; const id = this.roster.seed; let ch = 0;
    if (!q.run || q.run.id !== id) { if (q.run) this.settle14(false, true); q.run = { id, h: me.hero, w: [], b: [] }; ch = 1; }
    const w = me.eq || [], b = this.info(this.mn)?.bag14 || []; if (ch || sig(w) !== sig(q.run.w) || sig(b) !== sig(q.run.b)) { q.run.w = w.map(z => z && { k: z.k }); q.run.b = b.map(z => ({ k: z.k })); keep(); }
  },
  // ---------- вещь лежит на земле: крутится в столбе света цвета редкости ----------
  model14(k, x, y, z, a, s, l = 0, f = .06) { const e = EQ[k].s, B = this.g.B[e === 2 ? 'belt13' : 'eq13']; if (B?.p?.[k]) B.add(k, mk(M, x, y + [.42, .3, .72][e] * s, z, 0, a, 0, [1.3, 1.7, 2.1][e] * s), f, 0, l); },
  gear14(p, y, dt) {
    const g = this.g, P = g.parts, t = U.uTime.value, w = gK(p.a); if (!EQ[w.k]) return true; const c = GLOW[EQ[w.k].r], v = (this.dr10 ||= new Map()).get(p.id); let x = p.x, z = p.z, h = .1 + .07 * S(t * 2.2 + p.id), s = 1; if (v) { v.t += dt; const u = cl(v.t / .55, 0, 1); x = v.fx + (p.x - v.fx) * u; z = v.fz + (p.z - v.fz) * u; h = h * u + S(u * 3.1416) * 2.1; s = .5 + .5 * u; }
    const fk = 1 - fade20(p, this.dr20 ||= new Map(), dt); s *= 1 - (1 - fk) ** 2; y += p.lv ? this.sway(x) : this.plat(x, z); this.model14(w.k, x, y + h, z, t * 1.1 + p.id, s, p.lv, .1); P.now({ x: p.x, y: y + .07, z: p.z, s: 1.25 + .1 * S(t * 4), cell: 11, col: c, a: .5 * fk, add: 1, flat: 1, tr: 1 }); P.now({ x, y: y + 1.7, z, s: 3.3, asp: .13, cell: 14, col: c, a: (.2 + .04 * S(t * 3)) * fk, add: 1, rot: 1.5708, tr: 1 }); P.now({ x, y: y + .7, z, s: 2.3, cell: 10, col: c, a: .17 * fk, add: 1, tr: 1 }); if (R() < dt * 11) P.add({ x: x + rr(-.6, .6), y: y + .1, z: z + rr(-.6, .6), vx: 0, vy: rr(1, 2.2), vz: 0, s: .06, life: 1.1, cell: 10, col: c, a: 1, add: 1, tr: 1 }); g.light(x, y + 1.4, z, 4.4, c.map(q => q * .8)); return true;
  },
  // товар на прилавке коробейника: три подушки, купленное исчезает
  goods15(q, shut) { const t = U.uTime.value, on = !shut && this.ui.card !== undefined && this.roster.stalls?.[this.ui.card] === q; q.o.forEach((w, i) => { if (w.gone) return; const e = EQ[w.k].s, K = this.g.B[e === 2 ? 'belt13' : 'eq13']; if (K?.p?.[w.k]) K.add(w.k, mk(M, q.x - 1.25 + 1.25 * i, 1.53 + [.34, .19, .4][e], -9.48, 0, e === 1 ? -1.1 : 1.57 + S(t * .8 + i) * (on ? .5 : .2), 0, [.95, 1.25, 1.4][e]), .06); if (!shut && EQ[w.k].r) this.g.parts.now({ x: q.x - 1.25 + 1.25 * i, y: 1.6, z: -9.4, s: 1.1, cell: 10, col: GLOW[EQ[w.k].r], a: .3 + .08 * S(t * 3 + i), add: 1 }); }); },
  // ---------- стеллаж в гримёрке: в ячейках лежит то, что есть на складе ----------
  wardr13(o, L) {
    const B = this.g.B.gar14; if (!B?.p?.stell) return; const x = o + HUB.x - 11.23, z = HUB.z - 2.35, q = wd(), t = U.uTime.value; B.add('stell', mk(M, x, .2, z)); L?.push([x + 2.3, 2.9, z, 5.5, [2.1, 1.45, .8]]); const Q30 = q.c.filter(w => w && !w.h).slice(0, 15); for (let i = 0; i < Q30.length; i++) { const w = Q30[i], k = 2 - (i / 5 | 0), e = EQ[w.k].s, K = this.g.B[e === 2 ? 'belt13' : 'eq13']; if (K?.p?.[w.k]) K.add(w.k, mk(M, x + 1.24 - .5 * k, .2 + .67 + .5 * k + [.34, .19, .42][e], z + (i % 5 - 2) * .73, 0, e === 1 ? 0 : 1.2 + S(t * .8 + i) * .12, 0, [.86, 1.1, 1.3][e]), .05); }
  },
};
// ---------- перетаскивание вещей: одно и то же для склада и для книги ----------
export function drag14(root, o) {
  let d = null; const stop = () => { d?.g?.remove(); root.classList.remove('drg'); root.querySelectorAll('.fit,.ovr').forEach(e => e.classList.remove('fit', 'ovr')); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', stop); d = null; };
  const at = e => document.elementFromPoint(e.clientX, e.clientY), mv = e => { if (!d) return; if (!d.g) { if (hyp(e.clientX - d.x, e.clientY - d.y) < 6) return; d.g = document.createElement('div'); d.g.className = 'gh14'; d.g.innerHTML = eqPic(d.w.k); document.body.append(d.g); root.classList.add('drg'); d.b.classList.add('src'); root.querySelectorAll('[data-q]').forEach(q => q !== d.b && o.can(d.q, q.dataset.q, d.w) && q.classList.add('fit')); o.start?.(d.w); }
    d.g.style.translate = `${e.clientX}px ${e.clientY}px`; const q = at(e)?.closest?.('[data-q]'); root.querySelectorAll('.ovr').forEach(z => z !== q && z.classList.remove('ovr')); if (q?.classList.contains('fit')) q.classList.add('ovr'); };
  const up = e => { const q = d; if (!q) return; const t = at(e), z = t?.closest?.('[data-q]'); q.b.classList.remove('src'); stop(); if (!q.g) return o.click(q.q, q.w); if (z && root.contains(z)) { if (o.can(q.q, z.dataset.q, q.w)) o.drop(q.q, z.dataset.q, q.w); } else if (!t || !root.contains(t)) o.out?.(q.q, q.w); };
  root.addEventListener('pointerdown', e => { const b = e.target.closest('[data-q]'), w = b && o.get(b.dataset.q); if (!w || e.button) return; e.preventDefault(); stop(); d = { b, w, q: b.dataset.q, x: e.clientX, y: e.clientY }; addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', stop); });
  root.addEventListener('pointerover', e => { const b = e.target.closest('[data-q]'); if (b && !d?.g) o.tip(b.dataset.q); }); root.addEventListener('focusin', e => { const b = e.target.closest?.('[data-q]'); if (b) o.tip(b.dataset.q); }); root.addEventListener('keydown', e => { if (e.code !== 'Enter' && e.code !== 'Space') return; const b = e.target.closest('[data-q]'), w = b && o.get(b.dataset.q); if (w) { e.preventDefault(); o.click(b.dataset.q, w); } });
}
export const UW14 = {
  // экран гардероба: слева герой и три места, справа ячейки, внизу описание
  wardrobe13() {
    const g = this.a.game, q = wd(), au = this.a.au, me = g.me?.hero || meta.d.hero; g.lock = true; this.play(false); au.play('open', .6); this.bookOff14?.(); this.yw14 = 1.35; this.ywG = null; this.tg14 = '';
    this.top.innerHTML = `<div class="ov ui-hit ovw"><div class="wd14"><button class="ib bk" data-x aria-label="Закрыть">${I.left}</button><section class="hr14"><div class="cv"></div><div class="sl14"></div></section><section class="st14"><header><h2>Гардероб</h2><small></small></header><div class="gr14"></div><div class="tp"></div><div class="bn14" data-q="x:0">${I.bells}<span></span></div></section></div></div>`;
    const d = $('.wd14', this.top), cv = $('.cv', d); this.wc14 = cv; this.wr14 = null; const get = k => { const [a, i] = k.split(':'), z = a === 's' ? worn(me)[i] : null; return a === 's' ? z && q.c[z.i] : a === 'c' ? q.c[i] : null; };
    const send = () => { keep(); g.net.send({ t: 'meta', m: pack(me) }); draw(); }, look = w => { this.ywG = { a: EQ[w.k].s === 0 ? -1.05 : EQ[w.k].s === 1 ? 1.1 : .35, t: 3.2 }; }, bin = w => { $('.bn14 span', d).textContent = w ? `Продать за ${SELL[EQ[w.k].r]}` : 'Перетащите сюда, чтобы продать'; };
    const tip = k => { const w = get(k), [a, i] = k.split(':'), t = $('.tp', d); if (a === 'x') return; this.tk14 = k; bin(w); const on = w && a === 'c' && worn(me)[EQ[w.k].s], sg = a + JSON.stringify([a === 's' ? i : 0, w, on?.k]); if (this.tg14 === sg && t.firstChild) return; this.tg14 = sg; t.innerHTML = w ? card14(w, w.h === me ? 'Щелчок: снять' : w.h ? `Щелчок: снять с героя «${HEROES[w.h].name}» и надеть на этого` : 'Щелчок: надеть') : a === 's' ? `<b>${SN14[i]}: пусто</b><span>Выберите вещь со склада</span>` : '<b>Пустая ячейка</b><span>Вещи редко выпадают с врагов и боссов. Довезите их на себе живым, и они ваши навсегда</span>'; };
    const draw = () => { const n = q.c.filter(Boolean).length, W_ = worn(me); $('.sl14', d).innerHTML = [0, 1, 2].map(i => `<div>${tile14(W_[i] && { k: W_[i].k }, 's:' + i, SN14[i])}<small>${SN14[i]}</small></div>`).join(''); $('.gr14', d).innerHTML = q.c.map((w, i) => tile14(w, 'c:' + i, '', me)).join(''); $('header small', d).textContent = `Занято ${n} из ${CELLS}`; tip(this.tk14 && /^[sc]:\d+$/.test(this.tk14) ? this.tk14 : 'c:' + Math.max(0, q.c.findIndex(Boolean))); };
    // надеть: прежняя вещь с этого места остаётся на складе, а если новая была на другом герое, он остаётся без неё
    const wear = (i, w) => { const o = worn(me)[EQ[w.k].s]; if (o) delete q.c[o.i].h; w.h = me; look(w); au.play('pick', .8); this.tk14 = 'c:' + i; send(); }, off = w => { delete w.h; au.play('drop8', .5); send(); };
    drag14(d, { get, tip, start: look, can: (a, b, w) => { const [x, i] = a.split(':'), [y, j] = b.split(':'); if (y === 'x') return true; if (y === 's') return x === 'c' && EQ[w.k].s === +j; return x === 'c' ? i !== j : true; },
      click: (a, w) => { const i = q.c.indexOf(w); w.h === me ? off(w) : wear(i, w); },
      drop: (a, b, w) => { const [x, i] = a.split(':'), [y, j] = b.split(':'); if (y === 'x') { q.c[q.c.indexOf(w)] = null; meta.d.bells += SELL[EQ[w.k].r]; au.play('coin', .8); return send(); } if (y === 's') return wear(+i, w); if (x === 's') return off(w); const o = q.c[j]; q.c[j] = w; q.c[i] = o; this.tk14 = b; au.play('ui'); send(); } });
    { let x = 0, on = 0; cv.addEventListener('pointerdown', e => { on = 1; x = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (!on) return; this.yw14 -= (e.clientX - x) * .012; x = e.clientX; this.ywG = { a: this.yw14, t: 4 }; }); cv.addEventListener('pointerup', () => { on = 0; }); }
    const bye = () => { this.top.innerHTML = ''; g.lock = false; this.play(true); this.doing(''); }; $('.bk', d).addEventListener('click', bye); draw();
  },
  // раз в кадр, до отрисовки мира: живой герой в окошке склада
  wardT14(dt) {
    const c = this.wc14; if (!c) return; if (!c.isConnected) { this.wc14 = null; return; } this.wt14 = (this.wt14 || 0) + dt; let q = this.wr14; if (!q || (q.t -= dt) < 0) { const b = c.getBoundingClientRect(), s = $('.sl14', c.parentNode).getBoundingClientRect(); q = this.wr14 = { x: b.x, y: b.y, w: b.width, h: b.height, r: b.right - s.left + 6, t: .2 }; } if (q.w < 9) return;
    const G = this.ywG, a = G ? G.a : 1.35 + S(this.wt14 * .55) * .4; this.yw14 += Math.atan2(S(a - this.yw14), C(a - this.yw14)) * Math.min(1, dt * (G ? 6 : 2.5)); if (G && (G.t -= dt) <= 0) this.ywG = null; this.a.game.snapH14({ width: q.w, height: q.h }, this.yw14, dt, q);
  },
  // Шпилька верхом: слева здоровье врага и сколько осталось сидеть, справа его умения над медвежьими
  jackF14(g, me) {
    const e = me?.jk ? g.v.get(me.jk) : null, h = this.h, k = e ? JK20[e.t] : null, r = q => $(q, h.jl20); this.set('j20', k ? me.jk + ':' + e.t : '', v => {
      h.jl20.hidden = h.jr20.hidden = !v; h.jr20.previousElementSibling?.classList.toggle('dim', !!v); if (!v) return; const n = e.t === T.head ? 'snowman' : KEYS[e.t];
      h.jl20.innerHTML = `<img src="${import.meta.env.BASE_URL}assets/p_${n}.webp" alt=""><div><div class="hearts"></div><p class="tm20">${I.sand20}<i><u></u></i><b></b></p></div>`;
      h.jr20.innerHTML = k.map((q, i) => `<div class="ab" data-j="${i}" title="${JN20[q]}"><div>${I['j_' + q]}</div>${i ? 'ПКМ' : 'ЛКМ'}</div>`).join('') + `<div class="ab" data-j="x" title="Вернуться к медведю"><div>${I.j_back}</div>Пробел</div>`; }); if (!k) return;
    { const n = cl(me.jm, 1, 10), q = Math.ceil(me.jh * n * 4 - .01) / 4; this.set('j20h', me.jk + ':' + q + '/' + n, () => { r('.hearts').innerHTML = this.hearts({ hp: q, maxhp: n }); }); }   // те же сердца, что у героя; у громил больше десяти не рисуем, каждое просто весит больше
    this.set('j20t', me.jl.toFixed(1), () => { r('.tm20 u').style.width = 100 * me.jl / JT + '%'; r('.tm20 b').textContent = Math.ceil(me.jl); r('.tm20').classList.toggle('low', me.jl < 3); });
    const t = (i, x) => this.set('j20' + i, x.toFixed(2), () => { const d = $(`[data-j="${i}"]`, h.jr20); d.style.setProperty('--k', x); d.classList.toggle('r', x >= .99); }); t(0, me.cT); if (k[1]) t(1, me.bT); t('x', 1 - me.jl / JT);
  },
  // подпись над ближайшей лежащей вещью
  wardF14(g, s) { let b = null, bd = 5; if (g.alive()) for (const q of s.pr) if (q.k === 36 && q.lv === g.L.lv) { const d = hyp(q.x - g.L.x, q.z - g.L.z); if (d < bd) { bd = d; b = q; } } const w = b && gK(b.a), a = w && EQ[w.k] && g.project(b.x, g.Y(b.lv) + 2.5, b.z); this.world('gr14', a ? `<b style="color:${RC[EQ[w.k].r]}">${EQ[w.k].n}</b><small>${RN[EQ[w.k].r]}, ${SN14[EQ[w.k].s].toLowerCase()}</small>` : null, a?.[0], a?.[1], 'gl14'); },
  // что привезли: строка на экране итогов
  haul14(r) { if (!r || !(r.got.length + r.lost.length + r.sold.length)) return ''; const row = (h, L, c) => L.length ? `<div class="${c}"><small>${h}</small>${L.map(w => `<span style="--r:${RC[EQ[w.k].r]}" title="${EQ[w.k].n}">${eqPic(w.k)}</span>`).join('')}</div>` : ''; return `<div class="hl14">${row('Остаётся на герое', r.got, 'ok')}${row('Утеряно', r.lost, 'no')}${row('Не влезло, продано', r.sold, 'sd')}</div>`; },
};
