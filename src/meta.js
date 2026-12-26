// Прогресс игрока между забегами: бубенцы, герои, костюмы, раскраски.
import { FREE, HERO_IDS, BOX, OUTFITS, PAINTS, levelOf } from '../shared/data.js'; import { EQ, EK, CELLS } from '../shared/eq13.js'; import { st, SERVER } from './net.js';
// жители: o кто спасён, c какие вагоны уже ездили, rs в ремонте, g сколько станций росли ёлки, pl что растёт, br разведанные ветки, dry заездов без встречи, ch последний выбор, nw с кем ещё не говорили
const np0 = () => ({ o: [], c: [], rs: '', g: {}, pl: '', br: [], dry: 0, ch: {}, nw: [] });
const D = () => ({ bells: 60, own: [], out: {}, sk: {}, pnt: [0], pt: 0, hero: 'klaus', pity: 0, tut: 0, xp: 0, tro: {}, trd: null, tk: 1, fb: 0, dl: null, np: np0(), v: 1 });
export const meta = { d: D() };
// раскраски до версии 8.6 сняты: за каждую полученную возвращаем бубенцы, один раз
function fresh(q) { if (q.pnt || !q.paints) return q; const n = q.paints.filter(i => i > 0).length; delete q.paints; q.pnt = [0]; q.pt = 0; q.bells = (q.bells | 0) + n * BOX.dup; if (n) meta.back = n * BOX.dup; return q; }
export function load() { try { const q = JSON.parse(st.get('meta') || 'null'); if (q && q.v === 1) meta.d = { ...D(), ...fresh(q), np: { ...np0(), ...q.np } }; } catch { } if (!owned(meta.d.hero)) meta.d.hero = 'klaus'; }
let tm = 0; export function save() { st.set('meta', JSON.stringify(meta.d)); const t = st.get('token'); if (t && SERVER) { clearTimeout(tm); tm = setTimeout(() => fetch(SERVER + '/save', { method: 'PUT', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(meta.d) }).catch(() => { }), 900); } }
export async function pull() { const t = st.get('token'); if (!t || !SERVER) return; try { const r = await fetch(SERVER + '/save', { headers: { Authorization: 'Bearer ' + t }, signal: AbortSignal.timeout(6000) }); if (!r.ok) return; let q = await r.json(); if (q && q.v === 1) { q = fresh(q); const m = meta.d, o = {}; for (const k of HERO_IDS) o[k] = [...new Set([...(m.out[k] || []), ...(q.out?.[k] || [])])]; const a = m.np, b = { ...np0(), ...q.np }, un = k => [...new Set([...(a[k] || []), ...(b[k] || [])])]; meta.d = { ...D(), ...m, ...q, np: { ...b, o: un('o'), c: un('c'), br: un('br'), g: Object.fromEntries([...new Set([...Object.keys(a.g), ...Object.keys(b.g)])].map(k => [k, Math.max(a.g[k] | 0, b.g[k] | 0)])), pl: a.pl || b.pl }, bells: Math.max(m.bells, q.bells | 0), own: [...new Set([...m.own, ...(q.own || [])])], out: o, pnt: [...new Set([0, ...m.pnt, ...(q.pnt || [])])], tro: Object.fromEntries([...new Set([...Object.keys(m.tro || {}), ...Object.keys(q.tro || {})])].map(k => [k, Math.max(m.tro?.[k] | 0, q.tro?.[k] | 0)])), wd: (m.wd?.t || 0) > (q.wd?.t || 0) ? m.wd : q.wd || m.wd, trd: m.trd && (!q.trd || m.trd.d === new Date().toDateString()) ? m.trd : q.trd || null, tut: m.tut || q.tut, tk: Math.min(m.tk ?? 1, q.tk ?? 1), tkS: m.tkS || q.tkS, xp: Math.max(m.xp | 0, q.xp | 0) }; if (!owned(meta.d.hero)) meta.d.hero = 'klaus'; } save(); } catch { } }
export const owned = k => FREE.includes(k) || meta.d.own.includes(k);
export const pack = (h = meta.d.hero) => ({ own: meta.d.own, sk: meta.d.sk, pt: meta.d.pt, hero: meta.d.hero, eq: worn(h).map(w => w && { k: w.k }), np: { ...meta.d.np, nw: undefined, pl: undefined }, lvl: levelOf(meta.d.xp)[0] });
// герой открывается билетом (один в подарок каждому), за бубенцы или выпадает из подарка
export function getHero(k, tk) { const m = meta.d; if (owned(k) || !HERO_IDS.includes(k)) return false; if (tk) { if (!(m.tk > 0)) return false; m.tk--; } else { if (m.bells < BOX.hero) return false; m.bells -= BOX.hero; } m.own.push(k); save(); return true; }
// склад вещей в сохранении: c ячейки { k, h }, h — на ком из героев надета вещь; run с чем сейчас в пути: герой, что на нём, что в сумке
export const wd = () => {
  const d = meta.d; let q = d.wd; if (!q || !Array.isArray(q.c)) q = d.wd = { c: [], run: null, t: 0 };
  if (q.w) { for (const w of q.w) if (w && EQ[w.k]) q.c.unshift({ k: w.k, h: meta.d.hero }); delete q.w; delete q.ret; q.run = null; }   // до 10.0 надетое лежало отдельно и изнашивалось
  if (q.c.length !== CELLS || q.v !== 10) { const L = q.c.filter(w => w && EQ[w.k]).slice(0, CELLS).map(w => w.h ? { k: w.k, h: w.h } : { k: w.k }); q.c = Array.from({ length: CELLS }, (_, i) => L[i] || null); q.v = 10; } return q;
};
// что надето на герое: по одной вещи на спину, ноги и пояс; i — ячейка
export const worn = h => { const o = [null, null, null]; wd().c.forEach((w, i) => { if (w && w.h === h && EQ[w.k] && !o[EQ[w.k].s]) o[EQ[w.k].s] = { k: w.k, i }; }); return o; };
// ---------- подарок ----------
// Повторов нет: облик и раскраска выпадают только новые. Когда в разделе всё собрано, его доля делится между остальными.
// Экипировка только редкая и легендарная: обычную и так находят в пути
const W = { hero: .08, outfit: .5, paint: .24, rare: .14, leg: .04 }, KINDS = Object.keys(W);
const pool = () => { const m = meta.d, room = wd().c.includes(null), gear = r => { const L = EK.filter(k => EQ[k].r === r), n = L.filter(k => !wd().c.some(w => w?.k === k)); return n.length ? n : L; };
  return { hero: HERO_IDS.filter(k => !owned(k)), outfit: HERO_IDS.filter(owned).flatMap(k => [1, 2].filter(i => !(m.out[k] || []).includes(i)).map(i => [k, i])), paint: PAINTS.map((_, i) => i).filter(i => i && !m.pnt.includes(i)), rare: room ? gear(1) : [], leg: room ? gear(2) : [] }; };
// честные шансы следующего подарка: их же видит игрок
export function odds(P = pool()) { if (P.hero.length && meta.d.pity + 1 >= BOX.pity) return { hero: 1, outfit: 0, paint: 0, rare: 0, leg: 0 }; const n = KINDS.reduce((a, k) => a + (P[k].length ? W[k] : 0), 0); return Object.fromEntries(KINDS.map(k => [k, n && P[k].length ? W[k] / n : 0])); }
export function openBox(rnd = Math.random) {
  const m = meta.d, P = pool(), O = odds(P); const free = m.fb > 0; if (!free && m.bells < BOX.price || !KINDS.some(k => O[k])) return null; if (free) m.fb--; else m.bells -= BOX.price; m.pity++;
  let r = rnd(), t; for (const k of KINDS) if (O[k]) { t = k; if ((r -= O[k]) < 0) break; } const q = P[t][rnd() * P[t].length | 0]; let out;
  if (t === 'hero') { m.pity = 0; m.own.push(q); out = { t, k: q }; } else if (t === 'outfit') { const [k, i] = q; m.out[k] = [...(m.out[k] || []), i]; out = { t, k, i, n: OUTFITS[k][i - 1] }; } else if (t === 'paint') { m.pnt.push(q); out = { t, i: q }; }
  else { const c = wd(); c.c[c.c.indexOf(null)] = { k: q }; c.t = Date.now(); out = { t: 'gear', k: q, r: EQ[q].r }; } save(); return out;
}
