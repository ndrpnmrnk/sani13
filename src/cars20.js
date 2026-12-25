// Картинка и окна к shared/cars20.js: письма, вклад, цепная молния, плавно тающие вещи
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { I } from './icons.js'; import { LET, depCap, depK } from '../shared/cars20.js'; import { carC } from '../shared/train.js';
const M = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, PI = Math.PI, rr = (a, b) => a + R() * (b - a), cl = (x, a, b) => Math.max(a, Math.min(b, x)), key = k => `<b class="key">${k}</b>`;
const SPOT = [[-1.82, -1.72], [-1.45, -1.72], [-1.82, -2.02], [-1.45, -2.02], [1.45, -1.72], [1.82, -1.72], [1.45, -2.02], [1.82, -2.02]];   // места для стопок гаек на двух столиках
export const CV20 = {
  bank20(X, y, c, dt) {
    const B = this.g.B.car20, d = c?.bx.dep || 0, n = Math.ceil(d / 10); if (!B?.p?.shtur20) return; this.bkA = (this.bkA || 0) + (this.bkS || 0) * dt; this.bkS = (this.bkS || 0) * Math.exp(-dt * 2.2); const p = B.p.shtur20.piv; B.add('shtur20', mk(M, X, y + p.y, p.z, 0, 0, this.bkA)); this.bkN = (this.bkN || 0) + (n - (this.bkN || 0)) * Math.min(1, dt * 7);
    for (let i = 0; i < Math.min(8, Math.ceil(this.bkN - .02)); i++) { const k = cl(this.bkN - i, 0, 1); B.add('mon20', mk(M, X + SPOT[i][0], y + 1.7 + (1 - k) * .8, SPOT[i][1], 0, i * 1.3, 0, .55 + .45 * k)); } this.g.light(X, 3.1, -.6, 5.2, [1.7, 1.25, .5]); if (d && R() < dt * 5) this.g.parts.add({ x: X + rr(-1.9, 1.9), y: y + rr(1.8, 2.3), z: -1.8 + rr(-.2, .2), vx: 0, vy: .5, vz: 0, s: .06, life: .7, cell: 10, col: [3, 2.2, .7], a: .9, add: 1, tr: 1 });
  },
  // разряды между катушками внутри вагона
  coil20(X, dt) { if (R() < dt * 8) { const a = R() < .5 ? -1 : 1, b = R() < .5 ? -1 : 1, t = R() < .5; this.bolt(X + 2.9 * a, 4.2, 1.74 * b, t ? X - 2.9 * a : X + 2.9 * a, 4.2, t ? 1.74 * b : -1.74 * b); } for (const s of [1, -1]) this.g.light(X + 2.9 * s, 3.4, 0, 4.4, [.4, 1.1, 1.8]); },
  zapD20(m) {
    const g = this.g; const Q = m.to.map(([x, z, l]) => [x, this.Y(l) + 1, z]); m.to.forEach(([x, z, l, f], i) => { const y = Q[i][1], a = Q[f] || [m.x, 5, 0]; this.soon(i * .06, () => { for (let k = 0; k < 2; k++) this.bolt(...a, x, y, z); this.spark(x, y, z, 7, [1.2, 2.6, 4], l); g.light(x, y + .5, z, 5, [1, 2.2, 3.8], .16); }); }); g.light(m.x, 5, 0, 12, [1.2, 2.4, 4], .25); this.au.play('zap9', .8);
  },
  // письмо в воздухе: v — из вагона вверх, иначе с неба к герою
  letter20(x, y, z, up, end) { const g = this.g, to = up ? [x + 3.5, y + 8, z - 5] : [x, y, z], a = up ? [x, y, z] : [x - 6, y + 15, z - 6]; this.toss('car20', 'pis20', a, to, up ? 1.5 : 1.1, 0, end, 1.3); },
  ev20(m) {
    const g = this.g, A = this.au, mine = m.n === this.mn, ui = this.ui, who = m.n >= 0 ? this.info(m.n)?.name || 'Друг' : ''; switch (m.t) {
      case 'zap': this.zapD20(m); return true;
      case 'let20': if (mine) ui.let20(m); return true;
      case 'sent20': { this.letter20(m.x, this.Y(1) + 1.3, m.z - .4, 1); this.puff(m.x, m.z, 5, [1, .85, .6], 1); A.play('kwhoo', .5); A.play('chirp8', .5); if (mine) ui.letOff20(); ui.toast('mail', `${mine ? '' : who + ': '}Письмо ушло. Ответ ${LET[m.k].w ? 'придёт в гуще боя' : `через ${m.s} с`}`); return true; }
      case 'ans20': { const y = this.Y(m.y) + 1.2; this.letter20(m.x, y, m.z, 0, () => { this.puff(m.x, m.z, 10, [1, .85, .6], m.y); this.spark(m.x, y, m.z, 14, [3, 2.2, .8], m.y); if (m.k === 'dolg') for (let i = 0; i < 12; i++) g.parts.add({ x: m.x, y: y + .4, z: m.z, vx: rr(-4, 4), vy: rr(3, 6), vz: rr(-3, 3), s: .09, life: 1, cell: 10, col: [2.6, 1.9, .6], a: 1, grav: 12, tr: 1 }); }); A.play('open', .8); A.play('bell', .4); ui.banner('Ответ на письмо: ' + LET[m.k].n.toLowerCase().replace(/^./, c => c.toUpperCase()), 'mail'); ui.toast(LET[m.k].ic, m.g ? `Должники вернули ${m.g} гаек` : LET[m.k].d); return true; }
      case 'dep20': { this.bkS = 9; const p = this.cur?.players.find(q => q.n === m.n), X = carC(Math.max(1, this.last.cars.indexOf('bank'))); for (let i = 0; i < 5; i++) this.toss('gore2', 'nut', [p?.x ?? X, 2.6, p?.z ?? 0], [X + (R() < .5 ? -1.6 : 1.6), 2.9, -1.8], .35, i * .05, i ? null : () => A.play('coin', mine ? .8 : .3), 1.2); if (mine) ui.toast('safe20', `В сейфе ${m.v} из ${m.c}`); return true; }
      case 'pay20': { this.bkS = -14; if (m.g) A.play('coin', 1); ui.toast('safe20', !m.g ? `Вагон с банком пропал, и ${m.d} гаек вместе с ним` : m.h ? `Стена банка пробита: вклад ${m.d} вернулся без прибыли` : `Банк вернул ${m.g} гаек за вклад ${m.d}`); return true; }
    } return false;
  },
};
export const U20 = {
  let20(m) {
    this.letOff20(); this.lt20 = m.o; const g = this.a.game, d = this.ltE = document.createElement('div'); d.className = 'let20'; d.innerHTML = `<h2>Кому написать?</h2><div>${m.o.map((k, i) => { const q = LET[k]; return `<button class="ui-hit" data-i="${i}" style="--d:${i * 60}ms"><i class="lf20"></i><span class="ls20">${I[q.ic]}</span><b>${q.n}</b><p>${typeof q.d === 'function' ? q.d(m.g) : q.d}</p>${key(i + 1)}</button>`; }).join('')}</div><small>${m.s === 15 ? 'Ответ придёт через 15 секунд' : 'Ответ придёт через полминуты'}. ${key('E')} отложить</small>`;
    this.h.bn.after(d); this.play(false); this.ltX = g.L.x; d.querySelectorAll('button').forEach(b => b.addEventListener('click', () => this.letGo20(+b.dataset.i))); this.a.au.play('open', .5);
  },
  letGo20(i) { const k = this.lt20?.[i]; if (!k) return; this.a.au.play('ui'); this.a.game.net.send({ t: 'let', k }); this.letOff20(); },
  letOff20() { if (!this.lt20) return; this.lt20 = null; this.ltE?.remove(); this.ltE = null; if (this.view === 'hud' && !this.top.innerHTML && this.card === undefined) this.play(true); },
  letF20(g) { if (this.lt20 && (!g.alive() || Math.abs(g.L.x - this.ltX) > 2.6 || g.L.lv !== 1 || g.phase === 'station')) this.letOff20(); },
};
