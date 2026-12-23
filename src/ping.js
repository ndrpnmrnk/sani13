// Метки для своих: средняя кнопка мыши. Попали по врагу — метка едет вместе с ним.
import { E, HEROES, MINI, BOSS } from '../shared/data.js'; import { W } from '../shared/train.js'; import { ex } from '../shared/use.js';
const hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), LIFE = 6;
export const P9 = {
  ping9() {
    if (this.mode !== 'play' || !this.me || this.paused || this.cut || this.dock || this.view) return; const now = performance.now(); if (now - (this.pgL || 0) < 380) return; this.pgL = now; const m = this.mouse; let b = null, bd = 60; for (const [id, e] of this.v) { if (this.ghost.has(id) || e.st === 8) continue; const r = E[e.t].r, a = this.project(ex(e, this.L.x), (e.y || 0) + Math.min(2.2, .8 + r), e.z), d = hyp(a[0] - m.x, a[1] - m.y) / (1 + r * .6); if (d < bd) { bd = d; b = [id, e]; } }
    if (b) { this.net.send({ t: 'ping', x: b[1].x, z: b[1].z, l: b[1].lv > 2 ? 2 : b[1].lv, i: b[0], k: 1 }); return; } const [x, z] = this.aim(), l = Math.abs(z) < W + .2 ? this.L.lv : 0; let k = 0; for (const e of this.last?.emb || []) if (hyp(e.x - x, e.z - z) < 1.6) k = 2; if (this.last?.players.some(p => p.down && hyp(p.x - x, p.z - z) < 1.8)) k = 3; this.net.send({ t: 'ping', x, z, l, k });
  },
  evP(m) { if (m.t !== 'ping') return false; const p = this.info(m.n); if (!p) return true; (this.pg9 ||= new Map()).set(m.n, { ...m, T: 0, c: HEROES[p.hero]?.color || '#fff', id: this.pgN = (this.pgN || 0) + 1, s: m.i || m.l ? undefined : m.x + this.S }); this.au.play('ok', .7); this.au.play('bell', .18); return true; },
  // метка стоит на своей точке: на земле привязана к дороге, на поезде к поезду, на враге плавно едет за ним
  pings9(c, dt) {
    const G = this.pg9; if (!G) return; const P = this.g.parts, k = 1 - Math.exp(-14 * dt); for (const [n, q] of G) {
      q.T += dt; const e = q.i && this.v.get(q.i); if (q.T > LIFE || q.i && !e && q.T > .3) { G.delete(n); continue; } let gy;
      if (e) { const x = ex(e, this.L.x), y = (e.y || 0) + (BOSS.has(e.t) || MINI.has(e.t) ? 4.3 : 2.5), f = q.on ? k : 1; q.on = 1; q.x += (x - q.x) * f; q.z += (e.z - q.z) * f; q.Y = q.Y === undefined ? y : q.Y + (y - q.Y) * f; gy = e.lv > 2 ? undefined : this.Y(e.lv) + .1; } else { if (q.s !== undefined) q.x = q.s - this.S; gy = q.Y = this.Y(q.l) + (q.l ? this.sway(q.x) : this.plat(q.x, q.z)) + .1; }
      if (gy === undefined) continue; const h = parseInt(q.c.slice(1), 16), C = [h >> 16, h >> 8 & 255, h & 255].map(v => v / 255 * 1.1 + .25), u = Math.min(1, q.T / .3), r = (e && (BOSS.has(e.t) || MINI.has(e.t)) ? 1.7 : .72) * (1.5 - .5 * u * (2 - u)); P.now({ x: q.x, y: gy, z: q.z, s: r, cell: 11, col: C, a: .6 * u * Math.min(1, (LIFE - q.T) * 1.5), add: 1, flat: 1, tr: 1 });
    }
  },
};
