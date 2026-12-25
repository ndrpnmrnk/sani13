// Отправление: шесть секунд перед первым заездом. Команда выбегает из вокзала, запрыгивает в поезд, паровоз трогается, камера поднимается в обычный вид
import { Quaternion, Vector3 } from 'three'; import { U } from './gfx.js'; import { gapX, rear } from '../shared/train.js';
const R = Math.random, S = Math.sin, C = Math.cos, hyp = Math.hypot, rr = (a, b) => a + R() * (b - a), cl = (x, a, b) => Math.max(a, Math.min(b, x)), sm = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const DUR = 6.5, CUT = [0, 1.6, 3.2, 4.45], HOP = .46, GAP = .34, W = [[-2.7, -11.4], [-3.4, -8.4], [-6.2, -4.5]], q1 = new Quaternion(), v1 = new Vector3();
export const DP27 = {
  depGo27() {
    if (this.S > 8 || this.dep27 || this.mode !== 'play') return; this.dep27 = { t: 0, sh: -1 }; this.fx = undefined; this.mouse.d = false; this.L.vx = this.L.vz = this.L.dash = 0; this.bellT = 1; this.ui.dockIn({}); for (const p of this.cur?.players || []) { const v = this.P(p.n); v.x = W[0][0]; v.z = W[0][1]; v.y = v.y0 = 0; v.sp = 0; v.atk = 9; } this.au.play('bell', .9); this.soon(.55, () => this.au.play('bell', .7));
  },
  depEnd27() { const q = this.dep27; if (!q) return; this.dep27 = null; const c = this.g.cine; c.fov = 34; c.updateProjectionMatrix(); this.cz = undefined; this.fx = this.L.x; this.fxV = 0; this.pS = undefined; this.snapB = 1; this.warp = true; this.ui.depOut27(); },
  // где сейчас каждый: дорожка от дверей к сцепке, прыжок, дальше он уже внутри
  act27(L) {
    const t = this.dep27.t, gx = gapX(0), l1 = hyp(W[1][0] - W[0][0], W[1][1] - W[0][1]), l2 = hyp(W[2][0] - W[1][0], W[2][1] - W[1][1]); return L.map((p, i) => {
      const s = (t + .28 - i * GAP) * 4.7, o = [-.1, .75, -.7, .4][i % 4], h = (t - (l1 + l2) / 4.7 + .28 - i * GAP - .02) / HOP; if (h > 2.6) return t > CUT[2] ? p : { ...p, x: gx - .7 - i * .8, z: -.8, a: -1.2, lv: 1, down: 0, spin: 0, use: null };
      let x, z, a, lv = 0, y = 0; if (h <= 0) { const k = cl(s, 0, l1 + l2), [A, B, u] = k < l1 ? [W[0], W[1], k / l1] : [W[1], W[2], (k - l1) / l2]; x = A[0] + (B[0] - A[0]) * u + o * (1 - .7 * cl(k / (l1 + l2), 0, 1)); z = A[1] + (B[1] - A[1]) * u; a = Math.atan2(B[1] - A[1], B[0] - A[0]); } else { const k = cl(h, 0, 1), x1 = gx - (h > 1 ? cl((h - 1) / 1.2, 0, 1) * (.7 + i * .8) : 0); x = W[2][0] + o * .3 + (x1 - W[2][0] - o * .3) * sm(k); z = W[2][1] + (-.9 - W[2][1]) * k; a = h > 1 ? Math.PI : Math.PI / 2; y = S(k * Math.PI) * 1.15; lv = k > .5 ? 1 : 0; const v = this.P(p.n); if (h >= 1 && !(v.dp27 === this.dep27)) { v.dp27 = this.dep27; this.au.play('thud', .28); this.puff(gx, -1.4, 6, [.8, .85, 1], 1); this.shake(.08); } }
      return { ...p, x, z, a, lv, hy27: y, down: 0, spin: 0, mg: null, use: null, carry: 0 }; });
  },
  depart27(dt, c) {
    const q = this.dep27; if (!q) return; const t0 = q.t; q.t += dt; { const h = this.ui.scr?.querySelector?.('.hud'); if (h && !h.classList.contains('cine')) h.classList.add('cine'); } const t = q.t, on = s => t0 < s && t >= s, P = this.g.parts, A = this.au; if (on(CUT[2] + .1)) { A.play('whistle', .9); this.bellT = 1; } if (on(CUT[2] + .45)) A.play('steam', .7);
    if (t > CUT[2] && t < 5.6) for (const s of [1, -1]) if (R() < dt * (s > 0 ? 11 : 24)) P.add({ x: rr(1.4, s > 0 ? 4.6 : 7), y: rr(.3, .7), z: 1.7 * s, vx: rr(-1, 1), vy: rr(.2, .8), vz: rr(1.4, 3.6) * s, s: rr(.3, .5), gs: 1.7, life: rr(.9, 1.7), cell: 15, col: [.84, .87, .95], a: .32, drag: 1.4, rot: R() * 6, vr: rr(-1, 1) }); if (t > 4.1 && t < 6 && R() < dt * 44) this.spark(rr(1.6, 4.4), .14, R() < .5 ? 1.4 : -1.4, 1, [3, 2, .7]); if (on(4.05)) { A.play('dock8', .5); this.shake(.22); }
    if (t < 2.7 && Math.floor(t / .17) !== Math.floor(t0 / .17)) A.play('snow8', .5); if (t < CUT[2]) { const L = this.act27(c?.players || []); for (const p of L.slice(0, 4)) this.g.light(p.x + .9, 2.2, p.z - 1.4, 4.5, [1.5, 1.15, .75]); } if (t >= DUR) this.depEnd27();
  },
  // ракурсы: двери вокзала, прыжок на сцепку, паровоз снизу, отъезд с площади и подъём в игровую камеру
  cineDep27(sx, sz) {
    const g = this.g, c = g.cine, top = g.top, q = this.dep27, t = q.t, sh = t < CUT[1] ? 0 : t < CUT[2] ? 1 : t < CUT[3] ? 2 : 3, u = (t - CUT[sh]) / ((CUT[sh + 1] ?? DUR) - CUT[sh]), S_ = this.S, gx = gapX(0); if (q.sh !== sh) { q.sh = sh; this.snapB = 1; }
    const [P, T] = [() => [mix([4.4, 1.5, -3.9], [2.2, 1.7, -4], sm(u)), mix([-3.2, 1.8, -10], [-4.6, 1.5, -7.4], sm(u))], () => [mix([gx - 5.6, 1.5, -7.9], [gx - 4.9, 1.8, -7.2], u), mix([gx + .3, 1.3, -3.2], [gx, 1.9, -1.6], u)], () => [mix([11.2, .8, 5.2], [10, 1.2, 5.9], u), mix([4.6, 2.1, 0], [3.8, 2.3, 0], u)], () => [mix([4.5, 3.2, 16.5], [1, 5.4, 18], sm(u)), [-5 + 2 * u, 2.1, -1]]][sh](); if (sh === 3) { P[0] -= S_ * .8 * (1 - u); T[0] -= S_ * .4 * (1 - u); }
    g.cam = c; q.P = P; q.T = T; const a = this.bend(...P, 0), b = this.bend(...T, 0); c.position.set(a[0] + sx, a[1] + sz * .4, a[2] + sz); c.lookAt(b[0], b[1], b[2]); const e = sm((t - DUR + 1.15) / 1.1); let U_ = P; if (e > 0) { c.position.lerp(top.position, e); q1.copy(c.quaternion).slerp(top.quaternion, e); c.quaternion.copy(q1); U_ = mix(P, U.uCam.value.toArray(), e); } c.fov = 34 + (top.fov - 34) * e; c.updateProjectionMatrix(); c.updateMatrixWorld(); U.uCam.value.set(...U_); g.zS = 0;
  },
  // не ставим вещи между камерой и тем, на кого она смотрит
  clr27(x, z, r = 1.5) { const q = this.dep27 || (this.sw26?.me ? this.sw26 : null); if (!q?.P) return false; const [a, , b] = q.P, dx = q.T[0] - a, dz = q.T[2] - b, l = dx * dx + dz * dz, k = cl(((x - a) * dx + (z - b) * dz) / l, 0, 1); return k < .86 && hyp(x - a - dx * k, z - b - dz * k) < r + 1.4 * (1 - k); },
};
