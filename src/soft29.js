// Мягкие кости: одна физика одежды, волос, бород, кос и хвостов на всех персонажей. Расчёт взят у шарфа Песца (верёвка из точек) и плаща Лучезара (соседние нити держат друг друга, ноги толкают ткань).
// Модель при этом не режется: assets_src/soft29.mjs записал каждой вершине, за какими двумя нитями и на какой высоте она следует (sfw), а сами нити лежат в заголовке модели (sf).
// Здесь считаются точки нитей, из них — поворот и сдвиг каждой кости, шейдер SKIN гнёт по ним вершины. Без записи о нитях деталь остаётся жёсткой, как раньше
export const SOFT = { dt: 0, n: 0, t: 0, w: [0, 0, 0], on: 1, v: 0 }, SLOTS = 10;
export const SKIN = /* glsl */`attribute vec4 bd,sfw; uniform sampler2D uSf;
vec3 rq(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
vec3 bo(float a,vec3 p,float k,float d){ if(k<.5) return p; ivec2 i=ivec2(int(a+k-.5)*2,int(bd.x-.5)); vec3 r=rq(texelFetch(uSf,i,0),p); return d>.5?r:r+texelFetch(uSf,i+ivec2(1,0),0).xyz; }
vec3 sk(vec3 p,float d){ if(bd.x<.5||sfw.w<.5) return p; float t=sfw.w*${(6 / 255).toFixed(7)},k=floor(t),f=t-k,w=sfw.z/255.; vec3 A=mix(bo(sfw.x,p,k,d),bo(sfw.x,p,k+1.,d),f); return w<.003?A:mix(A,mix(bo(sfw.y,p,k,d),bo(sfw.y,p,k+1.,d),f),w); }
vec3 lb(vec3 p){ return sk(p,0.); } vec3 ln(vec3 p,vec3 n){ return sk(n,1.); }`;
const S = Math.sin, hyp = Math.hypot, cl = (x, a, b) => x < a ? a : x > b ? b : x;
// группы нитей всех деталей партии в одном списке. o — номер первой точки, b — первой кости
export function bones(parts) {
  const L = []; let o = 0, b = 0; for (const p of parts) for (const g of p.sf || []) { const R = Float32Array.from(g.R), n = g.c * (g.k + 1), sg = new Float32Array(n), sd = new Float32Array(n), id = (c, j) => (c * (g.k + 1) + j) * 3, dst = (a, d) => hyp(R[a] - R[d], R[a + 1] - R[d + 1], R[a + 2] - R[d + 2]);
    for (let c = 0; c < g.c; c++) for (let j = 0; j <= g.k; j++) { if (j) sg[c * (g.k + 1) + j] = dst(id(c, j), id(c, j - 1)); if (g.ring && (c < g.c - 1 || g.cl)) sd[c * (g.k + 1) + j] = dst(id(c, j), id((c + 1) % g.c, j)); }
    L.push({ ...g, p: p.name, m: p.name === 'head' ? 2 : 1, R, sg, sd, o, b, n }); o += n; b += g.c * g.k; }
  return { L, n: o, b };
}
// ветер и время на кадр. На крыше и на снегу едущего поезда дует навстречу, в вагоне и на стоянке почти тихо
export const air = (dt, t, v) => { SOFT.dt = dt; SOFT.t = t; SOFT.n++; SOFT.w[0] = -Math.min(9, v || 0) * 1.1 + .55 * S(t * .7); SOFT.w[2] = .6 * Math.cos(t * .53); };
const LG = new Float32Array(18), XA = new Float32Array(6), HC = new Float32Array(3);
const at = (e, x, y, z, o, i) => { o[i] = e[0] * x + e[4] * y + e[8] * z + e[12]; o[i + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o[i + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; };
// выталкивает точку k из капсулы a–b
const push = (P, k, C, a, b, r) => { const dx = C[b] - C[a], dy = C[b + 1] - C[a + 1], dz = C[b + 2] - C[a + 2], l = dx * dx + dy * dy + dz * dz || 1e-9, t = cl(((P[k] - C[a]) * dx + (P[k + 1] - C[a + 1]) * dy + (P[k + 2] - C[a + 2]) * dz) / l, 0, 1), x = P[k] - C[a] - dx * t, y = P[k + 1] - C[a + 1] - dy * t, z = P[k + 2] - C[a + 2] - dz * t, d = x * x + y * y + z * z; if (d < r * r && d > 1e-9) { const q = Math.sqrt(d), e = (r - q) / q; P[k] += x * e; P[k + 1] += y * e; P[k + 2] += z * e; return 1; } return 0; };
const dist = (P, k, C, a, b) => { const dx = C[b] - C[a], dy = C[b + 1] - C[a + 1], dz = C[b + 2] - C[a + 2], l = dx * dx + dy * dy + dz * dz || 1e-9, t = cl(((P[k] - C[a]) * dx + (P[k + 1] - C[a + 1]) * dy + (P[k + 2] - C[a + 2]) * dz) / l, 0, 1); return hyp(P[k] - C[a] - dx * t, P[k + 1] - C[a + 1] - dy * t, P[k + 2] - C[a + 2] - dz * t); };
// ось туловища, середина головы и ноги в мире. Ноги: бедро, колено, щиколотка
function body(b, pool, q) {
  const P = b.p, X = b.sx; at(pool[1].elements, X[0], X[1], 0, XA, 0); at(pool[1].elements, X[2], X[3], 0, XA, 3); if (P.head) at(pool[2].elements, X[4], X[5], 0, HC, 0);
  for (const [n, m, i, a] of [['legL', 6, 0, q.kl || 0], ['legR', 7, 9, q.kr || 0]]) { if (!P[n]) continue; const e = pool[m].elements, y = P[n].j[1], l = y - P[n].lo[1] - .06; at(e, 0, 0, 0, LG, i); at(e, 0, y, 0, LG, i + 3); at(e, S(a) * l, y - Math.cos(a) * l, 0, LG, i + 6); }
}
// насколько близко точка была к телу в выкройке: ближе физика её не пустит, поэтому ткань и волосы не уходят внутрь модели
function fit(b) {
  const I = b.I29 ||= Array.from({ length: 24 }, () => ({ elements: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1] })), pv = (i, p) => { const e = I[i].elements; if (p) { e[12] = p.piv.x; e[13] = p.piv.y; e[14] = p.piv.z; } }; pv(1, b.p.torso); pv(2, b.p.head); pv(6, b.p.legL); pv(7, b.p.legR); body(b, I, {});
  const { L, n } = b.sf, P = new Float32Array(n * 3), D = b.sd = new Float32Array(n * 4); for (const g of L) for (let i = 0; i < g.n; i++) { const k = g.o + i; at(I[g.m].elements, g.R[i * 3], g.R[i * 3 + 1], g.R[i * 3 + 2], P, k * 3); const r = b.sr; D[k * 4] = dist(P, k * 3, XA, 0, 3) * .97; D[k * 4 + 1] = dist(P, k * 3, HC, 0, 0) * .985; D[k * 4 + 2] = Math.min(r, Math.min(dist(P, k * 3, LG, 0, 3), dist(P, k * 3, LG, 3, 6)) * .97); D[k * 4 + 3] = Math.min(r, Math.min(dist(P, k * 3, LG, 9, 12), dist(P, k * 3, LG, 12, 15)) * .97); }
}
const QT = [0, 0, 0, 1];
// iT, iH — под каким номером в этом кадре нарисованы туловище и голова (-1: не на экране)
export function soft(b, q, pool, f, s, iT, iH) {
  const id = b.si++; if (!SOFT.on || iT < 0 && iH < 0 || b.sn >= SLOTS) return; const { L, n } = b.sf; if (!b.sd) fit(b); const D = b.sd, c = b.sa[id + SOFT.v * 40] ||= { T: new Float32Array(n * 3), U: new Float32Array(n * 3), P: new Float32Array(n * 3), O: new Float32Array(n * 3), B: new Float32Array(9), G: new Float32Array(18), n: -99 }, { T, U: T0, P, O } = c, e1 = pool[1].elements;
  T0.set(T); for (const g of L) { const e = pool[g.m].elements; for (let i = 0; i < g.n; i++) at(e, g.R[i * 3], g.R[i * 3 + 1], g.R[i * 3 + 2], T, (g.o + i) * 3); }
  body(b, pool, q); const old = c.n < SOFT.n - 9 || hyp(c.x - e1[12], c.y - e1[13], c.z - e1[14]) > 1.6 || !isFinite(P[n * 3 - 1] + P[0] + P[n * 3 >> 1]); if (old) { P.set(T); O.set(T); T0.set(T); } c.n = SOFT.n; c.x = e1[12]; c.y = e1[13]; c.z = e1[14];
  const dt = Math.min(SOFT.dt, .05), m = dt > .0005 && !(f[1] > .5) ? Math.max(1, Math.ceil(dt / .0125)) : 0, h = m ? dt / m : 0, h2 = h * h, in_ = (f[2] | 0) === 1, wx = in_ ? 0 : SOFT.w[0], wz = in_ ? 0 : SOFT.w[2], W = hyp(wx, wz), t = SOFT.t + id * 1.7, fl = (q.y || 0) + .02;
  for (let r = 1; r <= m; r++) { const u = r / m; for (const g of L) {
    const K = g.k + 1, fr = Math.exp(-g.dr * h), hit = g.h, e = pool[g.m].elements, gx = g.g * e[4] / s, gy = g.g * (e[5] / s - 1), gz = g.g * e[6] / s;
    for (let i = 0; i < g.c; i++) for (let j = 0; j < K; j++) {
      const a = g.o + i * K + j, k = a * 3, tx = T0[k] + (T[k] - T0[k]) * u, ty = T0[k + 1] + (T[k + 1] - T0[k + 1]) * u, tz = T0[k + 2] + (T[k + 2] - T0[k + 2]) * u; if (!j) { P[k] = O[k] = tx; P[k + 1] = O[k + 1] = ty; P[k + 2] = O[k + 2] = tz; continue; }
      const ax = (T[k] - T0[k]) / m, ay = (T[k + 1] - T0[k + 1]) / m, az = (T[k + 2] - T0[k + 2]) / m; let vx = P[k] - O[k], vy = P[k + 1] - O[k + 1], vz = P[k + 2] - O[k + 2]; const fj = j / g.k, gs = 1 + .45 * S(t * 5.1 + i * 1.3 + j * .9) + .3 * S(t * 11.3 + i * 2.1 - j), w = g.ar * (.3 + .7 * fj), q_ = Math.min(.6, g.st[j - 1] * h2), X = wx * gs - vx / h, Y = -vy / h, Z = wz * gs - vz / h;
      // внутреннее трение гасит качание относительно тела, воздух — относительно ветра; тяжесть уже учтена в выкройке, поэтому действует только при наклоне
      vx = ax + (vx - ax) * fr; vy = ay + (vy - ay) * fr; vz = az + (vz - az) * fr; const sp = hyp(vx, vy, vz); if (sp > .16) { const z = .16 / sp; vx *= z; vy *= z; vz *= z; } O[k] = P[k]; O[k + 1] = P[k + 1]; O[k + 2] = P[k + 2];
      P[k] += vx + (X * w + gx) * h2; P[k + 1] += vy + (Y * w + W * w * .3 * S(t * 8.3 + i * 2.2 + j) + gy) * h2; P[k + 2] += vz + (Z * w + W * w * .25 * S(t * 7.3 + i * 1.3 + j * .6) + gz) * h2; P[k] += (tx - P[k]) * q_; P[k + 1] += (ty - P[k + 1]) * q_; P[k + 2] += (tz - P[k + 2]) * q_;
    }
    for (let it = 0; it < 2; it++) {
      // соседние нити одной ткани: не рвутся и не слипаются
      if (g.ring) for (let i = 0; i < g.c - (g.cl ? 0 : 1); i++) for (let j = 1; j < K; j++) { const k = (g.o + i * K + j) * 3, d = (g.o + (i + 1) % g.c * K + j) * 3, x = P[d] - P[k], y = P[d + 1] - P[k + 1], z = P[d + 2] - P[k + 2], l = hyp(x, y, z) || 1e-6, r0 = g.sd[i * K + j] * s, l1 = cl(l, r0 * .82, r0 * 1.12); if (l1 !== l) { const w = (l - l1) / l * .5; P[k] += x * w; P[k + 1] += y * w; P[k + 2] += z * w; P[d] -= x * w; P[d + 1] -= y * w; P[d + 2] -= z * w; } }
      for (let i = 0; i < g.c; i++) for (let j = 1; j < K; j++) { const a = g.o + i * K + j, k = a * 3; if (it) { if (hit & 1) { for (let z = 0; z < 2; z++) { const y = z * 9, r_ = D[a * 4 + 2 + z] * s; if (r_ > 0 && (push(P, k, LG, y, y + 3, r_) | push(P, k, LG, y + 3, y + 6, r_))) { O[k] += (P[k] - O[k]) * .3; O[k + 2] += (P[k + 2] - O[k + 2]) * .3; } } } if (hit & 2) push(P, k, XA, 0, 3, D[a * 4] * s); if (hit & 4) push(P, k, HC, 0, 0, D[a * 4 + 1] * s); if (P[k + 1] < fl + .02) { P[k + 1] = fl + .02; O[k] += (P[k] - O[k]) * .4; O[k + 2] += (P[k + 2] - O[k + 2]) * .4; } }
        const x = P[k] - P[k - 3], y = P[k + 1] - P[k - 2], z = P[k + 2] - P[k - 1], w = g.sg[i * K + j] * s / (hyp(x, y, z) || 1e-6); P[k] = P[k - 3] + x * w; P[k + 1] = P[k - 2] + y * w; P[k + 2] = P[k - 1] + z * w; }
    } } }
  // кости: поворот от покоя к нынешнему направлению нити и сдвиг, всё в осях самой детали
  const sl = b.sn++, A = b.sT.image.data, o0 = sl * b.sf.b * 8, i2 = 1 / (s * s);
  for (const g of L) { const e = pool[g.m].elements, K = g.k + 1, R = g.R; for (let i = 0; i < g.c; i++) for (let j = 1; j < K; j++) {
    const k = (g.o + i * K + j) * 3, a = (i * K + j) * 3, z = j < K - 1 ? 3 : 0; let x = P[k + z] - P[k - 3], y = P[k + 1 + z] - P[k - 2], w = P[k + 2 + z] - P[k - 1]; const dx = e[0] * x + e[1] * y + e[2] * w, dy = e[4] * x + e[5] * y + e[6] * w, dz = e[8] * x + e[9] * y + e[10] * w, dl = hyp(dx, dy, dz) || 1e-9, rx = R[a + z] - R[a - 3], ry = R[a + 1 + z] - R[a - 2], rz = R[a + 2 + z] - R[a - 1], rl = hyp(rx, ry, rz) || 1e-9;
    let qx = (ry * dz - rz * dy) / dl / rl, qy = (rz * dx - rx * dz) / dl / rl, qz = (rx * dy - ry * dx) / dl / rl, qw = 1 + (rx * dx + ry * dy + rz * dz) / dl / rl, ql = hyp(qx, qy, qz, qw); if (ql < 1e-3) { qx = qy = qz = 0; qw = ql = 1; } qx /= ql; qy /= ql; qz /= ql; qw /= ql;
    x = P[k] - e[12]; y = P[k + 1] - e[13]; w = P[k + 2] - e[14]; const X = (e[0] * x + e[1] * y + e[2] * w) * i2, Y = (e[4] * x + e[5] * y + e[6] * w) * i2, Z = (e[8] * x + e[9] * y + e[10] * w) * i2, px = R[a], py = R[a + 1], pz = R[a + 2], ux = qy * pz - qz * py + qw * px, uy = qz * px - qx * pz + qw * py, uz = qx * py - qy * px + qw * pz, n_ = o0 + (g.b + i * g.k + j - 1) * 8;
    A[n_] = qx; A[n_ + 1] = qy; A[n_ + 2] = qz; A[n_ + 3] = qw; A[n_ + 4] = X - px - 2 * (qy * uz - qz * uy); A[n_ + 5] = Y - py - 2 * (qz * ux - qx * uz); A[n_ + 6] = Z - pz - 2 * (qx * uy - qy * ux);
  } }
  for (const [p, i] of [['torso', iT], ['head', iH]]) { const Q = b.p[p]; if (Q?.sk && i >= 0) Q.bd.array[i * 4] = sl + 1; }
}
// Моргание: у каждого свой ритм, иногда дважды подряд. 0 — открыто, 1 — закрыто
export function blink(id) { const t = SOFT.t / 3.1 + id * .377, k = Math.floor(t), h = v => { const q = S((k * 7 + id * 3 + v) * 12.9898) * 43758.5453; return q - Math.floor(q); }, u = (t - k - .1 - h(1) * .6) * 3.1, w = x => x < 0 || x > .22 ? 0 : x < .07 ? x / .07 : x < .1 ? 1 : 1 - (x - .1) / .12, r = Math.max(w(u), h(2) > .76 ? w(u - .3) : 0); return r * r * (3 - 2 * r); }
