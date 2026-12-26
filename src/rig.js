import { Matrix4, Euler, Vector3 } from 'three'; import { soft, blink } from './soft29.js';
const pool = Array.from({ length: 24 }, () => new Matrix4()), eu = new Euler(), tm = new Matrix4(), t2 = new Matrix4();
export const mk = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1, ord = 'YXZ') => { eu.set(rx, ry, rz, ord); o.makeRotationFromEuler(eu); if (s !== 1) { const e = o.elements; for (let i = 0; i < 11; i++) if (i % 4 !== 3) e[i] *= s; } return o.setPosition(x, y, z); };
// мостик между вагонами: модель шириной 1.16, тянем вдоль под нынешний зазор
export const wideX = (o, k) => { const e = o.elements; e[0] *= k; e[1] *= k; e[2] *= k; return o; };
const O = [0, 0, 0, 0], HAFT = new Vector3(.669, .016, -.743).normalize();   // ось топорища Клауса
// складной веер: одна пластина, разложенная девять раз; k от 0 (закрыт) до 1 (раскрыт)
export function fan(b, W, k, f = O) { const A = .06 + 1.2 * k; for (let i = 0; i < 9; i++) { const u = i / 4 - 1; b.add('blade', t2.multiplyMatrices(W, mk(tm, 0, .0045 * (i - 4) * (1 - k), 0, (i % 2 ? .13 : -.13) * k, -u * A, 0, 1, 'YXZ')), f[0], f[1], f[2], f[3] || 0); } }
// Кукла из жёстких частей: поворот каждой части вокруг своего сустава.
export function rig(b, q, fx) {
  const s = q.s || 1, R0 = mk(pool[0], q.x, (q.y || 0) + (q.bob || 0), q.z, q.fallX || 0, -q.a, q.fallZ || 0, s), P = b.p, f = fx || O, put = (n, M, k = 0) => b.add(n, M, f[0], f[1], f[2], f[3] || 0, k), hid = q.hide || 0;
  const T = P.torso, Mt = pool[1], nT = T?.n, nH = P.head?.n; if (T) { Mt.multiplyMatrices(R0, mk(tm, T.piv.x, T.piv.y, T.piv.z, q.tr || 0, -(q.tw || 0), q.tp || 0)); put('torso', Mt); } else Mt.copy(R0);
  const child = (n, M, par, pp, r, i, bend = 0) => { const p = P[n]; if (!p) return null; if (q.sc && q.sc[n] !== undefined && q.sc[n] <= .01) return null; M.multiplyMatrices(par, mk(tm, p.piv.x - pp.x, p.piv.y - pp.y, p.piv.z - pp.z, r ? r[0] : 0, r ? -r[1] : 0, r ? r[2] : 0)); if (!(hid & i)) put(n, M, bend); return M; };
  const tp = T ? T.piv : { x: 0, y: 0, z: 0 }; child('head', pool[2], Mt, tp, q.h, 1); child('armL', pool[3], Mt, tp, q.aL, 2, q.el || 0); let aR = child('armR', pool[4], Mt, tp, q.aR, 4, q.er || 0); if (aR && q.er) { const j = P.armR.j; aR = pool[12].multiplyMatrices(aR, mk(tm, j[0], j[1], 0, 0, 0, q.er)); aR.multiply(mk(tm, -j[0], -j[1], 0)); }   // оружие следует за локтем
  if (q.rout && aR) q.rout.copy(aR); if (q.lout) q.lout.copy(pool[3]);
  if (aR && P.weapon && !(hid & 4)) { const p = P.weapon, r = q.w, W = pool[5]; W.multiplyMatrices(aR, mk(tm, p.piv.x - P.armR.piv.x, p.piv.y - P.armR.piv.y, p.piv.z - P.armR.piv.z, r ? r[0] : 0, r ? -r[1] : 0, r ? r[2] : 0)); if (q.roll) W.multiply(t2.makeRotationAxis(HAFT, q.roll)); if (!(hid & 8)) { put('weapon', W); if (P.blade) fan(b, W, q.fan || 0, f); } }
  if (P.shield && !(hid & 64)) child('shield', pool[11], Mt, tp, q.sh, 0); const RL = mk(t2, q.x, q.y || 0, q.z, q.fallX || 0, -(q.la === undefined ? q.a : q.la), q.fallZ || 0, s), z = { x: 0, y: 0, z: 0 }; const lg = q.l || O; child('legL', pool[6], RL, z, [0, 0, lg[0]], 16, q.kl || 0); child('legR', pool[7], RL, z, [0, 0, lg[1]], 32, q.kr || 0);
  if (q.hout) q.hout.copy(P.head ? pool[2] : R0); if (q.tout) q.tout.copy(Mt);
  if (P.doska && !q.nod) put('doska', RL); if (q.rope && P.hvost) q.rope(Mt, b, f, s);   // доска под ногами, гибкие шарф и хвост
  if (P.tail0) { let par = Mt, pp = tp; for (let i = 0; i < 4; i++) { const w = q.tail || O, M = pool[14 + i]; child('tail' + i, M, par, pp, [0, w[i * 2 + 1] || 0, w[i * 2] || 0], 0); par = M; pp = P['tail' + i].piv; } }   // хвост: звено за звеном
  if (P.veki && P.head && !P.rotO && !(hid & 1)) { const k = f[1] > .5 ? 0 : q.bl ?? blink((b.name.charCodeAt(0) * 7 + b.name.charCodeAt(1) + (b.vi = (b.vi || 0) + 1)) % 97); child('veki', pool[18], pool[2], P.head.piv, [0, 0, -(P.veki.bl || 1.676) * k], 1); }   // веки: в покое подняты и спрятаны под бровью
  if (b.sf) soft(b, q, pool, f, s, T && T.n > nT ? nT : -1, P.head && P.head.n > nH ? nH : -1);   // мягкая одежда, волосы и бороды
  if (q.soft) q.soft(pool, b, f, s, q);   // плащ и волосы: знают, где торс, голова, руки и ноги
  if (q.out && P.weapon) q.out.copy(pool[5]);
  if (P.base) { const M = pool[8].multiplyMatrices(RL, mk(tm, 0, 0, 0, q.bx || 0, 0, q.bz || 0)); put('base', M); }
  if (P.lid) { child('lid', pool[9], R0, z, [0, 0, q.lid || 0], 0); if (q.hout) q.hout.copy(pool[9]); }
  for (const [n, k] of [['legFL', 1], ['legFR', -1], ['legBL', -1], ['legBR', 1]]) if (P[n]) child(n, pool[10], RL, z, [0, 0, lg[0] * k], 0, (q.kn || 0) * Math.max(0, -Math.cos((q.ph || 0) + (k > 0 ? 0 : 3.14))));
}
