// Колядун и Мишурный паук, дед с турелью: подмешивается в Sim. Щит Колядуна живёт в поле load (у саней там эльфы)
import { T, E, BOSS, MINI, FLY } from './data.js'; import { W } from './train.js'; import { EL } from './route.js';
const R = Math.random, hyp = Math.hypot, angd = (a, b) => { let d = (a - b) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; }, r1 = x => +x.toFixed(1), r2 = x => +x.toFixed(2);
export const GRAMP = 20, HUGN = 10;   // секунд на сборку турели; нажатий, чтобы вырваться от медведя
const can = q => q.hp > 0 && q.t !== T.sled && q.t !== T.kolya && q.t !== T.lampa && q.t !== T.vesh && q.t !== T.head && !BOSS.has(q.t) && !MINI.has(q.t) && !FLY.has(q.t) && q.st !== 8;
export const FO11 = {
  // поёт: раз в несколько секунд накрывает щитом до четырёх соседей. Возвращает true, пока занят
  kolya(e, dt) {
    if (e.st === 1) { if ((e.tm -= dt) > 0) return true; e.st = 2; e.tm = .35; const L = this.en.filter(q => can(q) && !q.load && q.lv === e.lv && hyp(q.x - e.x, q.z - e.z) < 7).sort((a, b) => hyp(a.x - e.x, a.z - e.z) - hyp(b.x - e.x, b.z - e.z)).slice(0, 4); for (const q of L) q.load = 1; this.ev({ t: 'kol11', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv, L: L.map(q => q.id) }); return true; }
    if (e.cd <= 0 && !(e.frz > 0) && this.en.some(q => can(q) && !q.load && q.lv === e.lv && hyp(q.x - e.x, q.z - e.z) < 6.5)) { e.st = 1; e.tm = E[e.t].wind; e.cd = E[e.t].cd * (.85 + R() * .3); this.ev({ t: 'sing11', i: e.id, d: e.tm }); return true; } return false;
  },
  // щит держит один удар: сильный удар проходит остатком
  ward9(e, dmg) { if (!e.load || e.t === T.sled || e.t === T.clock || !(dmg > 0)) return dmg; e.load = 0; this.ev({ t: 'shpop', i: e.id, x: r1(e.x), z: r1(e.z), y: e.lv }); return Math.max(0, dmg - 5); },
  webShot(e) { this.pr.push({ id: this.id(), k: 26, x: e.x + Math.cos(e.a) * .7, z: e.z + Math.sin(e.a) * .7, a: e.a, v: 9.5, T: 1.15, td: .4, lv: e.lv }); this.ev({ t: 'spit11', i: e.id }); },
  webHit(p) { if (p.inv > 0 || p.shield > 0 || p.whirl > 0 || p.hid > 0 || p.lure || p.webT > this.time) return; p.webT = this.time + 3.2; p.webE = this.time + 1.9; this.ev({ t: 'web11', n: p.n, d: 1.9 }); },
  // дед: сразу после разговора тащит станок и собирает его, стрелять начинает только потом
  grampGo(o, dt) { if (o.st < 1) return; const a = o.gI || 0; o.gI = a + dt; o.cells = [Math.min(1, o.gI / GRAMP)]; if (a < GRAMP && o.gI >= GRAMP) { o.gw = .8; this.ev({ t: 'gready' }); } if (o.gI >= GRAMP) this.gramps(o, dt); },
};
