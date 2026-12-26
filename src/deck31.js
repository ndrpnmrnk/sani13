// Карты 10.1: меняла показывает все ваши карты целиком и переспрашивает, повторная карта приходит как улучшение той, что уже есть
import { head25 } from './news25.js'; import { cardStyle } from './cards.js'; import { CARD, usedBy } from '../shared/cards.js'; import { lv } from '../shared/data.js';
const $ = (s, r) => r.querySelector(s), ARR = '<svg viewBox="0 0 60 40"><path d="M4 13h38M32 3l12 10-12 10"/><path d="M56 28H18M28 18L16 28l12 10"/></svg>';
export const UD31 = {
  // один уже есть, второй такой же: показываем старую карту, на ней загорается новая точка, и значение растёт
  giftCard(k, title, l1) {
    const g = this.a.game, P = g.info(g.mn); if (!P) return; const L = l1 || Math.max(1, lv(P, k)), up = L > 1, d = document.createElement('div'), u = { ...P, up: { ...P.up, [k]: L - 1 } }; d.className = 'gc' + (up ? ' up31' : ''); this.el.querySelectorAll('.gc').forEach((q, i) => q.remove());
    d.innerHTML = `<small>${up ? `<i class="chv"><svg viewBox="0 0 24 24"><path d="M4 13l8-8 8 8M4 21l8-8 8 8"/></svg></i>Улучшение карты` : title}</small><div class="cd c9 r${CARD(k).r}" style="${cardStyle(k)}">${this.cardFace(k, u)}${up ? '<i class="shn"></i>' : ''}</div>${up ? Array.from({ length: 12 }, (_, i) => `<i class="pt" style="--x:${(i * 37 % 100) - 50}%;--d:${(.75 + (i * 53 % 60) / 100).toFixed(2)}s;--h:${120 + i * 31 % 140}px"></i>`).join('') : ''}`;
    this.el.append(d); if (up) setTimeout(() => { d.classList.add('go'); this.a.au.play('fixed', .7); this.a.au.play('rise', .45); }, 750); const T = up ? 4400 : 3600; setTimeout(() => d.classList.add('bye'), T); setTimeout(() => d.remove(), T + 600);
  },
  gift(k, b, l) { this.giftCard(k, b ? 'Трофей босса' : 'Новая карта', l); },
  // ---------- меняла: 1) свои карты целиком, 2) что взять взамен, 3) «Точно?» ----------
  swap13(q, i, fresh) {
    const g = this.a.game, o = q.pl[g.mn], P = g.info(g.mn) || {}; if (!o || q.by.includes(g.mn)) return this.cardsOff(); const s = this.sw31 ||= {}; if (fresh || !this.cd) { s.g = null; s.j = null; } if (!this.cd) { this.cd = document.createElement('div'); this.el.append(this.cd); } const mine = o.mine.filter(k => lv(P, k) && !usedBy(P.up || {}, k)); if (s.g && !mine.includes(s.g)) s.g = s.j = null;
    const st = !s.g ? 1 : s.j === null ? 2 : 3, key = [st, s.g, s.j, mine.map(k => k + lv(P, k)).join()].join('|'), d = this.cd; if (!fresh && d.dataset.key === key) return; d.dataset.key = key; d.className = 'cards sw31 in st' + st; const own = (k, x = '') => `${this.cardFace(k, P, x, 1)}`;
    const T = ['', 'Какую карту отдать?', 'Что взять взамен?', 'Меняем?'][st]; let H = '';
    if (st === 1) H = mine.length ? `<div class="gr31" style="--z:${mine.length > 10 ? .54 : mine.length > 5 ? .62 : .82}">${mine.map((k, n) => `<button class="cd c9 r${CARD(k).r} ui-hit" data-g="${k}" style="--i:${Math.min(8, n)};${cardStyle(k)}">${own(k)}</button>`).join('')}</div>` : '<p>У вас пока нет карт для обмена</p>';
    if (st === 2) H = `<div class="ln31"><div class="cd c9 give r${CARD(s.g).r}" style="${cardStyle(s.g)}">${own(s.g)}</div><i class="ar31">${ARR}</i><div class="row3">${o.get.map((k, j) => [k, j]).filter(q => q[0] !== s.g).slice(0, 2).map(([k, j], n) => `<button class="cd c9 r${CARD(k).r} ui-hit" data-j="${j}" style="--i:${n + 1};${cardStyle(k)}">${this.cardFace(k, P)}<b class="key">${n + 1}</b></button>`).join('')}</div></div>`;
    if (st === 3) { const k = o.get[s.j]; H = `<div class="ln31"><div class="cd c9 give r${CARD(s.g).r}" style="${cardStyle(s.g)}">${own(s.g)}</div><i class="ar31 on">${ARR}</i><div class="cd c9 take r${CARD(k).r}" style="--i:1;${cardStyle(k)}">${this.cardFace(k, P)}</div></div><div class="yn31"><button class="no ui-hit">Назад</button><button class="ok ui-hit">Да, меняю</button></div>`; }
    d.innerHTML = `<div class="bx25">${head25('cx', T)}${H}</div>`; const re = () => { this.a.au.play('ui'); this.swap13(q, i); }; d.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => { s.g = b.dataset.g; re(); })); d.querySelectorAll('[data-j]').forEach(b => b.addEventListener('click', () => { s.j = +b.dataset.j; re(); }));
    $('.give', d)?.addEventListener('click', () => { s.g = s.j = null; re(); }); $('.no', d)?.addEventListener('click', () => { s.j = null; re(); }); $('.ok', d)?.addEventListener('click', () => this.swGo31()); $('#cx', d)?.addEventListener('click', () => this.cardsOff());
  },
  swGo31() { const s = this.sw31; if (!s?.g || s.j === null || this.card === undefined) return; this.a.game.net.send({ t: 'buy', i: this.card, j: s.j, g: s.g }); $('.ok', this.cd)?.setAttribute('disabled', ''); this.a.au.play('open', .7); },
  // цифры выбирают карту взамен, E подтверждает
  swKey31(j) { const s = this.sw31, b = s?.g && s.j === null && this.cd?.querySelectorAll('.row3 [data-j]')[j]; b?.click(); },
};
