// 10.0: характеристики героя на Tab. Карточка показывает итог, под ним свой запас и сколько добавлено; нажал — видно, что именно и сколько добавило. Подмешивается в UI
import { I } from './icons.js'; import { EQ } from '../shared/eq13.js'; import { HEROES, SKILLS, FU, RELIC, parts30 } from '../shared/data.js'; import { cardStyle } from './cards.js'; import { eqPic } from './ward14.js';
export const RI30 = { forest: I.elka, ice: I.frost, zavod: I.nut, park: I.star }, RC30 = { forest: '#7ee0a4', ice: '#8fe0ff', zavod: '#ffab52', park: '#ff8fc0' };
const rd = (x, k = 1) => (Math.round(x * 10 ** k) / 10 ** k + '').replace('.', ','), sg = (x, k, u) => (x < 0 ? '−' : '+') + rd(Math.abs(x), k) + u;
// порядок, подпись, знаков после запятой, единица, хорошо ли, когда меньше
const ST = [['hp', 'Сердца', 'heart', 1, ''], ['dmg', 'Урон', 'sword', 2, ''], ['spd', 'Бег', 'speed', 1, ''], ['arm', 'Защита', 'armor', 0, '%'], ['cd', 'Умение, с', 'cd', 1, '', 1], ['ult', 'Заряд ульты', 'ult', 0, '%'], ['crit', 'Двойной удар', 'target', 0, '%'], ['coal', 'Угля за раз', 'coal', 0, '']];
const WHY = { hp: 'Обычно у героя', dmg: 'Обычный удар героя', spd: 'Обычный бег героя', arm: '', cd: 'Обычная перезарядка', ult: 'Обычный заряд', crit: '', coal: 'Обычно за раз' };
export const UB30 = {
  // порядок рычагов цветными квадратами: сделанные с галочкой, нужный сейчас крупнее
  seq30(o) {
    const c = ['#ff6a50', '#5fe08a', '#6aa2ff']; if (o.k === 'budka' && o.st === 1) return `<span class="sq30">${o.cells.slice(0, 4).map((v, i) => `<i class="${i < o.hot ? 'ok' : i === o.hot ? 'on' : ''}" style="--c:${c[Math.round(v * 3)]}">${i < o.hot ? I.check : ''}</i>`).join('')}</span>`;
    if (o.k === 'zast' && o.st === 2) { const s = o.parts[0].s; return `<span class="sq30"><i class="on" style="--c:${s > 0 && s < 4 ? c[s - 1] : '#4a4054'}">${s > 0 && s < 4 ? [I.star, I.elka, I.moon || I.star][s - 1] : ''}</i></span>`; } return '';
  },
  // восемь карточек и раскрытая под ними строка источников
  stats30(P, me, L) {
    const S = parts30({ ...P, hero: me.hero, shell: me.shell || 0, lv: me.lv, eq: me.eq }, L.cars.fu, L.rel), on = this.so30, tile = ([k, n, ic, d, u, low]) => { const q = S[k], b = q.v - q.base, any = q.list.length; return `<button data-st="${k}" class="s30${on === k ? ' on' : ''}${any ? '' : ' z'}" aria-expanded="${on === k}">${I[ic] || I.star}<b>${rd(k === 'cd' ? q.v : q.v, d)}${u}</b><small>${n}</small><em class="${Math.abs(b) > 1e-6 ? (low ? b < 0 : b > 0) ? 'up' : 'dn' : ''}">${any ? `${rd(q.base, d)}${u} ${sg(b, d, u)}` : 'без бонусов'}</em></button>`; };
    const row = i => ST.slice(i, i + 4).map(tile).join('') + (ST.slice(i, i + 4).some(q => q[0] === on) ? this.src30(on, S[on]) : ''); return `<div class="nb30">${row(0)}${row(4)}</div>`;
  },
  src30(k, q) {
    const [, n, , d, u, low] = ST.find(z => z[0] === k), one = (ic, nm, v, c = '') => `<li class="${c}"><i>${ic}</i><span>${nm}</span><b>${v}</b></li>`; const nm = z => z.t === 'eq' ? [eqPic(z.k), EQ[z.k].n] : z.t === 'fu' ? [this.pic13(z.k), FU[z.k].n] : z.t === 'rel' ? [this.pic13(z.k, 'rel'), RELIC[z.k].n] : z.t === 'card' ? [`<u class="cp30" style="${cardStyle(z.k)}">${this.ci13(z.k)}</u>`, SKILLS[z.k].n] : [z.k === 'lim' ? I.lock : I.a_matr, z.k === 'lim' ? 'Быстрее уже нельзя' : 'Меньше ростом'];
    return `<ul class="sr30">${WHY[k] ? one(I[ST.find(z => z[0] === k)[2]] || I.star, WHY[k], rd(q.base, d) + u, 'bs') : ''}${q.list.map(z => { const [ic, t] = nm(z); return one(ic, t, sg(z.d, d, u), (low ? z.d < 0 : z.d > 0) ? 'up' : 'dn'); }).join('') || `<li class="no"><span>Пока ничего не добавляет. Помогут карты, вещи и мебель</span></li>`}</ul>`;
  },
};
