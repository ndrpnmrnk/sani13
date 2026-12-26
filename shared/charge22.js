// Заряд ульты и умений. Ульта копится по частям врага, а не по чистому урону: прокачка урона её не разгоняет.
// Урон складывается в запас p.uB, из запаса шкала растёт не быстрее, чем за T секунд. Сам бой рядом тоже понемногу её двигает.
import { BOSS, MINI, E, lv } from './data.js'; import { ex } from './use.js';
// T: секунд до ульты в самой гуще; g: сколько даёт бой героям, которые мало бьют сами; w: сколько после ульты заряд стоит (у долгих ульт стоит, пока они идут)
export const ULT = { pes: { T: 48, w: 1 }, glob: { T: 56, w: 1, g: 1.2 }, luch: { T: 54, w: 1 }, baron: { T: 52, w: 1 }, mihal: { T: 36, w: 1.5 }, klaus: { T: 46, w: 2 }, kramp: { T: 48, w: .5 }, murka: { T: 44 }, piro: { T: 46, w: 3.5, g: .8 }, topt: { T: 50 }, matr: { T: 50, w: 6 }, sneg: { T: 52, w: 6 }, nut: { T: 56 }, princ: { T: 60 }, samo: { T: 66, w: 5 }, sharm: { T: 62, w: 5.4, g: 1.6 } };
export const SLOW = 2, FAST = 1.6, BANK = 14;    // во сколько раз дольше без ударов, предел ускорения, запас
export const U22 = {
  ultK(p) { return Math.min(FAST, 1 + .2 * lv(p, 'ult') + this.fv('disco') / 100); },
  // доля здоровья врага, которую сняли, в очках шкалы
  gain22(p, e, d) { if (p.uL > 0 || this.busy22(p)) return; const big = BOSS.has(e.t), m = MINI.has(e.t), n = this.act().length || 1; p.uB = Math.min(BANK, (p.uB || 0) + d / (e.mhp || 1) * (big ? 190 * n : m ? 55 * n : 1.5 + 1.6 * Math.min(6, E[e.t].cost || 0)) * (ULT[p.hero].g || 1)); if ((big || m) && lv(p, 'x_game')) p.uG = this.time + 1.5; },
  busy22: p => p.can > 0 || p.sm > 0 || p.nk > 0 || p.mid > 0 || p.kom > 0 || p.mk > 0 || p.lp > 0 || !!p.gv25 || p.dzT > 0 || !!p.bl28 || !!p.kr31,
  tick22(p, dt) {
    if (p.uL > 0) p.uL -= dt; if (p.uL > 0 || this.busy22(p)) { p.uB = 0; return; } if (p.ult >= 100 || p.down || p.dead) return;
    const near = this.boss && this.boss.hp > 0 || this.en.some(e => e.hp > 0 && Math.hypot(ex(e, p.x) - p.x, e.z - p.z) < 14), r = 100 / ULT[p.hero].T * dt, q = Math.min(p.uB || 0, r * (near ? 1 - 1 / SLOW : 1)); p.uB = (p.uB || 0) - q;
    p.ult = Math.min(100, (p.ult || 0) + (q + (near ? r / SLOW : 0)) * this.ultK(p) * (p.uG > this.time ? 2 : 1));
  },
  // карты и часы подгоняют умения не чаще раза в секунду
  haste22(p, s) { if ((p.hsT || 0) > this.time) return; p.hsT = this.time + 1; p.aT = Math.max(0, p.aT - s); p.sT = Math.max(0, (p.sT || 0) - s); },
};
