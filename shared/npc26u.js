// Что сделает E у жителей, на тайных ветках и у необычной ёлки. Одна функция для сервера и подсказок
import { TREE, carAt } from './train.js'; import { ZL, TP, BD, YR, FEED, CK, ZR } from './mest26.js';
const hyp = Math.hypot;
export function pick26(w, p) {
  const t = w.tr, o = w.obj; if (p.down || p.mg) return null; if (t && t.n === p.n) return { k: 'put26' };
  if (t?.k === 'hunt' && t.hg < .6 && w.bank >= FEED && p.lv === 1 && hyp(p.x - TREE.x, p.z - TREE.z) < 2.2 && w.phase !== 'station') return { k: 'feed26' };
  if (!o || o.done || p.lv || p.hold || p.carry) return null;
  if (o.k === 'zanos' && o.st === 1 && p.coal > 0 && hyp(p.x - ZL.fb[0], p.z - ZL.fb[1]) < 2.2) return { k: 'stok26' };
  if (o.k === 'orang' && o.st === 1 && p.coal > 0) for (let i = 0; i < 3; i++) { const q = TP.zh[i], n = o.nests[i]; if (n && n.hp * (n.max || 3) < 2.4 && hyp(p.x - q[0], p.z - q[1]) < 1.9) return { k: 'zhar26', i }; }
  if (o.k === 'budka' && o.st === 1) for (let i = 0; i < 3; i++) if (hyp(p.x - BD.lev[i][0], p.z - BD.lev[i][1]) < 1.9) return { k: 'rych26', i };
  if (o.k === 'cirk' && !o.hot) for (let i = 0; i < 3; i++) if (!o.parts?.[i]?.s && hyp(p.x - CK.g[i][0], p.z - CK.g[i][1]) < 2) return { k: 'gong30', i };
  if (o.k === 'zerk') for (let i = 0; i < 4; i++) if (hyp(p.x - ZR.m[i][0], p.z - ZR.m[i][1]) < 1.9) return { k: 'zerk30', i };
  if (o.k === 'yarm' && !o.st) for (let i = 0; i < 3; i++) if (Math.abs(p.x - YR.p[i][0]) < 2 && p.z > YR.p[i][1] && p.z < YR.p[i][1] + 2.9) return { k: 'lar26', i };
  return null;
}
// взять карликовую ёлку: последним делом, если рядом больше нечего делать на E
export const lift26 = (w, p) => { const t = w.tr; return t?.k === 'mini' && t.n < 0 && p.lv === 1 && !p.hold && !p.carry && !p.down && !p.mg && w.phase !== 'tut' && hyp(p.x - TREE.x, p.z - TREE.z) < 1.5 ? { k: 'elk26' } : null; };
export const canPut = (x, n) => carAt(x, n) > 0;
