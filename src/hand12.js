// Руки Михалыча: ложатся на пузо, а не проходят сквозь него. Решатель каждый кадр чуть поправляет углы плеча и локтя.
// Всё в осях корпуса: x вперёд, y вверх, z вправо. Сустав плеча в (0, .52, ±.5).
const S = Math.sin, C = Math.cos, hyp = Math.hypot, cl = (x, a, b) => Math.max(a, Math.min(b, x));
const BELLY = [.205, .2, 0, .452, .325, .488], SOLID = [BELLY, [0, -.02, 0, .4, .3, .5], [.2, .46, 0, .17, .15, .36]], PTS = [[.635, -.37, .035, .025], [.5, -.37, -.045, .05], [.34, -.33, -.09, .07]], FIST = [[.56, -.36, -.05, .07], [.48, -.35, -.06, .085], [.34, -.33, -.1, .1]];   // кончики пальцев, ладонь, предплечье: место и толщина; у правой кулак
// точка руки в осях корпуса при углах плеча и локтя; s: -1 левая, 1 правая
function fk(p, s, a, lx, j, o) { let x = p[0], y = p[1]; const z = p[2] * -s, k = a[2] * cl((x - j[0] + .1) / .23, 0, 1), ck = C(k), sk = S(k), ux = x - j[0], uy = y - j[1]; x = j[0] + ck * ux - sk * uy; y = j[1] + sk * ux + ck * uy; const cz = C(a[1]), sz = S(a[1]), x1 = cz * x - sz * y, y1 = sz * x + cz * y, cx = C(lx), sx = S(lx), y2 = cx * y1 - sx * z, z2 = sx * y1 + cx * z, cy = C(-a[0]), sy = S(-a[0]); o[0] = cy * x1 + sy * z2; o[1] = y2 + .52; o[2] = -sy * x1 + cy * z2 + s * .5; return o; }
const O = [0, 0, 0], N = 12, r0 = new Float64Array(N), r1 = new Float64Array(N), Jm = [0, 1, 2].map(() => new Float64Array(N));
function res(a, s, lx, j, q0, T, w, out) {
  let n = 0; const Q = s < 0 ? PTS : FIST; for (let i = 0; i < 3; i++) { fk(Q[i], s, a, lx, j, O); let d = 0; for (const [x, y, z, A, B, D] of SOLID) { const p = Q[i][3], e = 1 - hyp((O[0] - x) / (A + p), (O[1] - y) / (B + p), (O[2] - z) / (D + p)); if (e > 0) d = Math.max(d, e * .42); } if (i === 0 && T) for (let k = 0; k < 3; k++) out[n++] = (O[k] - T[k]) * w * 2; out[n++] = d * 22; }
  const g = .4 - .28 * w; for (let k = 0; k < 3; k++) out[n++] = (a[k] - q0[k]) * g * (k === 2 ? .5 : 1); while (n < N) out[n++] = 0;
}
function solve(st, s, lx, j, q0, T, w, it) {
  const a = st.a ||= q0.slice(); for (let m = 0; m < it; m++) {
    res(a, s, lx, j, q0, T, w, r0); for (let k = 0; k < 3; k++) { const b = a.slice(); b[k] += .01; res(b, s, lx, j, q0, T, w, r1); for (let i = 0; i < N; i++) Jm[k][i] = (r1[i] - r0[i]) / .01; }
    const H = [0, 1, 2].map(p => [0, 1, 2].map(q => { let v = p === q ? .01 : 0; for (let i = 0; i < N; i++) v += Jm[p][i] * Jm[q][i]; return v; })), g = Jm.map(J => { let v = 0; for (let i = 0; i < N; i++) v -= J[i] * r0[i]; return v; }), det = (A, B, D) => A[0] * (B[1] * D[2] - B[2] * D[1]) - A[1] * (B[0] * D[2] - B[2] * D[0]) + A[2] * (B[0] * D[1] - B[1] * D[0]), D0 = det(H[0], H[1], H[2]) || 1;
    for (let k = 0; k < 3; k++) { const Q = H.map((r, i) => r.map((v, c) => c === k ? g[i] : v)); a[k] = cl(a[k] + cl(det(Q[0], Q[1], Q[2]) / D0, -.35, .35), k === 2 ? -.5 : -1.6, 1.9); }
  }
  return a;
}
// scr: [сила 0..1, угол вбок, угол вверх, отрыв от пуза]
export function belly12(q, v, B, dt) {
  const jl = B?.p?.armL?.j, jr = B?.p?.armR?.j; if (!jl || !jr) return; const h = v.h12 ||= { l: {}, r: {}, w: 0, T: null }, s = v.scr; h.w += ((s ? s[0] : 0) - h.w) * Math.min(1, dt * 12); if (s) { const [, a, b, u] = s, [x, y, z, A, B_, D] = BELLY, nx = C(b) * C(a), ny = S(b), nz = C(b) * S(a), k = 1 + u + .02; h.T = [x + A * nx * k, y + B_ * ny * k, z + D * nz * k]; }
  const L = solve(h.l, -1, q.aL[0], jl, [q.aL[1], q.aL[2], q.el], h.w > .02 ? h.T : null, h.w, 5), R = solve(h.r, 1, q.aR[0], jr, [q.aR[1], q.aR[2], q.er], null, 0, 6); q.aL[1] = L[0]; q.aL[2] = L[1]; q.el = L[2]; q.aR[1] = R[0]; q.aR[2] = R[1]; q.er = R[2];
}

