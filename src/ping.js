// Метки для своих: средняя кнопка мыши. Попали по врагу — метка едет вместе с ним.
import { E, HEROES, MINI, BOSS } from '../shared/data.js'; import { U } from './gfx.js'; import { W } from '../shared/train.js'; import { ex } from '../shared/use.js';
const hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x)), LIFE = 6;
export const P9 = {
  ping9() {
    if (this.mode !== 'play' || !this.me || this.paused || this.cut || this.dock || this.view) return; const now = performance.now(); if (now - (this.pgL || 0) < 380) return; this.pgL = now; const m = this.mouse; let b = null, bd = 60; for (const [id, e] of this.v) { if (this.ghost.has(id) || e.st === 8) continue; const r = E[e.t].r, a = this.project(ex(e, this.L.x), (e.y || 0) + Math.min(2.2, .8 + r), e.z), d = hyp(a[0] - m.x, a[1] - m.y) / (1 + r * .6); if (d < bd) { bd = d; b = [id, e]; } }
    if (b) { this.net.send({ t: 'ping', x: b[1].x, z: b[1].z, l: b[1].lv > 2 ? 2 : b[1].lv, i: b[0], k: 1 }); return; } const [x, z] = this.aim(), l = Math.abs(z) < W + .2 ? this.L.lv : 0; let k = 0; for (const e of this.last?.emb || []) if (hyp(e.x - x, e.z - z) < 1.6) k = 2; if (this.last?.players.some(p => p.down && hyp(p.x - x, p.z - z) < 1.8)) k = 3; this.net.send({ t: 'ping', x, z, l, k });
  },
  evP(m) { if (m.t !== 'ping') return false; const p = this.info(m.n); if (!p) return true; (this.pg9 ||= new Map()).set(m.n, { ...m, T: 0, c: HEROES[p.hero]?.color || '#fff' }); this.au.play('ok', .7); this.au.play('bell', .18); return true; },
  pings9(c, dt) {
    const G = this.pg9; if (!G) return; const P = this.g.parts, t = U.uTime.value; for (const [n, q] of G) { q.T += dt; const e = q.i && this.v.get(q.i); if (q.T > LIFE || q.i && !e && q.T > .3) { G.delete(n); continue; } if (e) { q.x = ex(e, this.L.x); q.z = e.z; q.l = e.lv > 2 ? 2 : e.lv; q.y = e.y; q.big = BOSS.has(e.t) || MINI.has(e.t); } else if (!q.l) q.x -= this.tv * dt;
      const h = parseInt(q.c.slice(1), 16), C = [(h >> 16) / 255 * 2.6 + .2, (h >> 8 & 255) / 255 * 2.6 + .2, (h & 255) / 255 * 2.6 + .2], y = this.Y(q.l) + (q.l ? this.sway(q.x) : this.plat(q.x, q.z)) + .1, a = Math.min(1, (LIFE - q.T) * 1.5), k = (q.T * 1.3) % 1, r = q.big ? 2.2 : 1.1; for (const [s, w] of [[r, 1], [r * (1 + k * 1.3), 1 - k]]) P.now({ x: q.x, y, z: q.z, s, cell: 11, col: C, a: a * w, add: 1, flat: 1, tr: 1 }); if (!e) P.now({ x: q.x, y: y + 1.5, z: q.z, s: 1.5, asp: .07, cell: 14, col: C, a: .75 * a, add: 1, rot: 1.5708, tr: 1 }); if (q.T < .35) this.g.light(q.x, y + 2, q.z, 8, C.map(v => v * 1.2)); }
  },
};
