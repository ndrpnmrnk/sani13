// Мебель 10.0: магнит, лоскутный плед, шахматы, фотоаппарат, железная дорога вокруг ёлки. Подмешивается в Sim
import { T, BOSS, MINI, FLY, nutK } from './data.js'; import { TREE, fuPos } from './train.js'; import { ex } from './use.js';
const R = Math.random, hyp = Math.hypot, r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
export const RAIL30 = { r: 1.83, w: 1.75 };   // радиус колеи вокруг ёлки и угловая скорость: где сейчас паровозик, знают и сервер, и экран — по общему времени
export const F30 = {
  // уголь, выпавший из врага, сам летит в ящик
  mag30(e) { const v = this.fv('magn'); if (!v || R() * 100 >= v || this.train.stock >= this.cap) return false; this.train.stock++; this.ev({ t: 'mag30', x: r1(e.x), z: r1(e.z), y: e.lv }); return true; },
  // первые удары за перегон не ранят
  pled30(p) { if (!(p.pl30 > 0) || p.down || p.dead) return false; p.pl30--; p.inv = Math.max(p.inv, .85); this.ev({ t: 'pled30', n: p.n, l: p.pl30 }); return true; },
  // умение иногда готово сразу
  chess30(p) { const v = this.fv('chess'); if (!v || R() * 100 >= v) return; this.later(.35, () => { p.aT = Math.min(p.aT, .3); this.ev({ t: 'ches30', n: p.n }); }); },
  leg30() { const v = this.fv('pled'); for (const p of this.act()) p.pl30 = v; },
  gear30(dt) {
    let v = this.fv('photo'); if (v) { this.ft30 = Math.min(v, (this.ft30 ?? 5) - dt); if (this.ft30 <= 0) { const q = this.train.cars.fu.find(f => f.k === 'photo'), L = this.en.filter(e => e.hp > 0 && e.lv === 1 && e.st !== 8 && e.st !== 5 && !e.ctl && !BOSS.has(e.t) && !MINI.has(e.t) && !FLY.has(e.t) && e.t !== T.vesh); if (L.length < 2) this.ft30 = .4; else { this.ft30 = v; const [x, z] = fuPos(q); this.ev({ t: 'foto30', x: r1(x), z: r1(z), L: L.slice(0, 14).map(e => e.id) }); for (const e of L) this.daze18(e, 2); } } }
    v = this.fv('rails'); if (v) { const a = this.time * RAIL30.w; for (const e of this.en.slice()) { if (e.lv !== 1 || e.hp <= 0 || e.st === 8 || e.ctl || e.t === T.vesh || e.rl30 > this.time) continue; const X = ex(e, TREE.x), d = hyp(X - TREE.x, e.z - TREE.z); if (Math.abs(d - RAIL30.r) > .55 + e.r) continue; const b = Math.atan2(e.z - TREE.z, X - TREE.x) - a; if (Math.abs(Math.atan2(Math.sin(b), Math.cos(b))) > .42) continue; e.rl30 = this.time + 1; this.ev({ t: 'rel30', x: r1(X), z: r1(e.z) }); this.quiet9(() => this.hurt(e, v, null, a + 1.57, 1.8, 0)); } }
  },
};
