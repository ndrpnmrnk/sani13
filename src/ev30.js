// События 10.0 на экране: вагонетка с седоками, машина на конвейере, тоннель с фонарями, перегрев котла, абордаж, вор звезды, засада
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { rig, mk } from './rig.js'; import { I } from './icons.js'; import { T } from '../shared/data.js'; import { W, TREE, FURN, carC, rear, carAt } from '../shared/train.js'; import { SEAT } from '../shared/ev30.js'; import { VK } from '../shared/boss30.js';
const M = new Matrix4(), R = Math.random, S = Math.sin, C = Math.cos, PI = Math.PI, rr = (a, b) => a + R() * (b - a), hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
export const EC30 = {
  // ---------- вагонетка ----------
  seat30(p, list) { const q = this.ct30; if (!q || U.uTime.value - q.t > .5) return null; const i = Math.max(0, list.filter(o => o.cn === 3).findIndex(o => o.n === p.n)), d = SEAT[i % 2][0]; return [q.x + C(q.a) * d, q.z + S(q.a) * d]; },
  // ---------- стрелочный прибор: k от 0 до 1 ----------
  gauge30(x, y, z, k, s, sh = 0) { const B = this.g.B.obj30; if (!B?.p?.manom) return; const t = U.uTime.value, j = sh * S(t * 47) * .03; B.add('manom', mk(M, x + j, y, z, 0, 0, j, s), 0, 0, 0); B.add('strel', mk(M, x + j, y + .36 * s, z + .1 * s, 0, 0, PI * .75 - cl(k + sh * S(t * 31) * .03, 0, 1) * PI * 1.5, s), 0, 0, 0); },
  frE30(dt) {
    const s = this.last, o = s?.obj, g = this.g, P = g.parts, t = U.uTime.value, B = g.B.obj30; if (!s) return; this.star0(o); this.heatV30(dt, t, g, P); if (!B?.p) return;
    if (o?.k === 'abor') this.abor30(o, dt, t, g, P, B); else this.ab30 = null;
  },
  // ---------- перегрев: дрожит стрелка на котле, из швов бьёт пар, под конец всё красное ----------
  heatV30(dt, t, g, P) {
    const v = this.phase === 'ride' || this.phase === 'stop' ? this.ov30 || 0 : 0, k = this.ovv30 = (this.ovv30 || 0) + (v - (this.ovv30 || 0)) * Math.min(1, dt * 4), o = this.last.obj; this.ui.over30?.(k); if (k < .04 || o?.k === 'fin' || o?.k === 'boil') return; this.gauge30(1.2, 4.35, 1.05, k, 1.45, k > .34 ? k * 1.4 : 0); const h = Math.max(0, k - .3) / .7; if (!h) return;
    for (const [x, z] of [[2.3, 1.45], [4.1, 1.45], [-.6, 1.9], [3.2, -1.45]]) if (R() < dt * (5 + 45 * h)) P.add({ x, y: 2.7, z, vx: rr(-1.4, .4), vy: rr(1, 3), vz: Math.sign(z) * rr(2, 6) * (.4 + h), s: .25, gs: 1.9, life: rr(.4, .8), cell: 15, col: [.86, .88, .92], a: .45, drag: 2, rot: R() * 6 }); const b = .6 + .4 * S(t * (6 + 12 * h)); g.light(2.8, 3.4, 1.8, 7, [4.2 * h * b, .8 * h * b, .2]); g.light(-1.2, 2.6, 0, 6, [3.4 * h * b, .6 * h, .2]); if (k > .7) { this.shake(.02 + .05 * h); if (!((this.ovN = (this.ovN || 0) - dt) > 0)) { this.ovN = .7 - .35 * h; this.au.play('tick', .7); this.au.play('steam', .25); } }
  },
  eyes30(e, v) {
    const Z = this.tl30; if (!Z || e.t === T.vagon || e.t === T.vesh) return false; let d = 9; for (const [x, z, r, l] of Z) d = Math.min(d, hyp(e.x - x, (e.z - z) * .8) - r + (l === e.lv || e.lv === 1 && l === 1 ? 0 : 2.4)); if (d < 0 || v.fl > .15) { v.ey30 = 0; return false; } v.ey30 = 1; const t = U.uTime.value, c = C(e.a), s = S(e.a), bl = S(t * 1.7 + e.id * 2.1) > .96 ? .15 : 1, y = v.y + ({ [T.ginger]: 2.1, [T.wolf]: 1.1, [T.mishka]: 2.3, [T.jack]: 1.5 }[e.t] || 1.25) + Math.abs(S(v.ph || 0)) * .08; for (const k of [-1, 1]) { const x = e.x + c * .28 - s * .14 * k, z = e.z + s * .28 + c * .14 * k; this.g.parts.now({ x, y, z, s: .085, asp: bl, cell: 10, col: [3.4, .7, .25], a: 1, add: 1, tr: 2 }); this.g.parts.now({ x, y, z, s: .3, cell: 10, col: [1.6, .2, .1], a: .22, add: 1, tr: 2 }); } v.y ??= this.Y(e.lv); return true;
  },
  // ---------- звезда на макушке ----------
  star0(o) {
    const on = o?.k === 'zvez' && !(o.done && o.st === 9) || this.stL30 && this.phase !== 'lobby' ? 1 : 0; if (this.phase === 'lobby') this.stL30 = 0; if (on === (this.stO30 || 0)) return; this.stO30 = on; for (const [b, k] of [['inside', 'tree'], ['yol13', 'ys1'], ['yol13', 'ys2']]) { const q = this.g.B[b]?.p?.[k]; if (!q) continue; for (const G of new Set(q.all.map(m => m.geometry))) { const A = G.attributes.position, a = A.array, h = q.hi[1]; q.st30 ||= new Map(); let S0 = q.st30.get(G); if (!S0) { S0 = []; for (let i = 0; i < a.length; i += 3) if (a[i + 1] > h - .78) S0.push(i, a[i], a[i + 1], a[i + 2]); q.st30.set(G, S0); } for (let j = 0; j < S0.length; j += 4) { const i = S0[j]; a[i] = on ? 0 : S0[j + 1]; a[i + 1] = on ? h - .8 : S0[j + 2]; a[i + 2] = on ? 0 : S0[j + 3]; } A.needsUpdate = true; } }
  },
  evE30(m) {
    const g = this.g, P = g.parts, A = this.au, ui = this.ui, L = this.L, near = x => cl(1.15 - Math.abs(x - L.x) / 28, .1, 1), mine = m.n === this.mn, e = m.i !== undefined && this.v.get(m.i); switch (m.t) {
      case 'ov30': this.ov30 = m.v; return true;
      case 'klap30': for (let i = 0; i < 70; i++) { const s = i % 2 ? 1 : -1; P.add({ x: rr(-1, 5), y: rr(1.4, 3), z: s * 1.6, vx: rr(-2, 2), vy: rr(.5, 3.4), vz: s * rr(4, 12), s: rr(.4, .7), gs: 2.4, life: rr(.5, 1.2), cell: 15, col: [.88, .9, .94], a: .5, drag: 1.8, rot: R() * 6 }); } A.play('steam', 1); A.play('whistle', .5); this.shake(.25); this.ov30 = 0; return true;
      case 'cart30': if (this.ct30) this.puff(this.ct30.x, this.ct30.z, 8); A.play(m.s ? 'dock8' : 'jump', .6); return true;
      case 'leapM30': if (e) { this.puff(e.x, e.z, 8); A.play('dash', .4 * near(e.x)); } return true; case 'tunin30': this.lv30 = null; return true;
      case 'lamp30': { const v = (this.lv30 ||= [])[m.i] ??= { k: 0, f: 0 }; if (m.s) { v.f = 1; A.play('fire', .8 * near(m.x)); A.play('pick', .5); g.slash(m.x, 0, 0, 5, 3.14, [3, 2, .8], 1, .4, 1, 1.5); this.spark(m.x, 2.8, 0, 14, [3, 2.2, .8], 1); } else { A.play('shatter', .8 * near(m.x)); this.shake(.2, m.x); this.ice(m.x, 0, 7, 1); this.spark(m.x, 2.8, 0, 16, [3, 1.6, .5], 1); } return true; }
      case 'zvez30': if (m.s === 1) { A.play('shatter', .6); A.play('chirp8', .8); A.play('bell', .7); this.leaf14?.(TREE.x, 4.4, TREE.z, 26, 1.2); this.spark(TREE.x, 5, TREE.z, 26, [3, 2.4, .8], 1); } if (m.s === 2) { this.stL30 = 1; const y = this.Y(m.y) + 1.8; this.toss('mst30', 'zvezda30', [m.x, y, m.z], [TREE.x, 5.1, TREE.z], .9, 0, () => { this.stL30 = 0; this.spark(TREE.x, 5.2, TREE.z, 40, [3, 2.4, .8], 1); g.light(TREE.x, 5, TREE.z, 14, [5, 4, 1.6], .7); A.play('bell', 1); A.play('rise', .7); }, .6); A.play('relic', .6); } if (m.s === 3) { this.stL30 = 1; A.play('lose', .6); } return true;
      case 'hehe30': if (e) A.play('squeak', .55 * near(e.x)); return true; case 'dash30': if (e) { A.play('jump', .4 * near(e.x)); this.puff(e.x, e.z, 4, undefined, 2); } return true;
      case 'amb30': ui.banner('Засада!', 'skull'); A.play('growl', 1); A.play('boss', .5); this.shake(.4); for (let i = 0; i < 14; i++) this.soon(i * .05, () => { const x = -17 + i * 2.3; this.puff(x, -10.6, 6); if (i % 4 === 0) this.planks(x, 1.2, -9.4, 1.57, 5); }); return true;
      case 'sale30': ui.toast('nut', 'Рынок спасён: всё на четверть дешевле'); A.play('coin', .8); return true;
    } return false;
  },
};
export const UE30 = {
  over30(k) { const b = k > .72 ? 2 : k > .34 ? 1 : 0; if (b !== (this.ob30 || 0)) { this.ob30 = b; this.h?.fur?.classList.toggle('ov30', b > 0); this.h?.fur?.classList.toggle('ov31', b > 1); } },
};
