// Прогресс игрока между забегами: бубенцы, герои, костюмы, раскраски.
import { FREE, HERO_IDS, BOX, OUTFITS, levelOf } from '../shared/data.js'; import { st, SERVER } from './net.js';
const D = () => ({ bells: 60, own: [], out: {}, sk: {}, paints: [0], pt: 0, hero: 'klaus', pity: 0, tut: 0, xp: 0, v: 1 });
export const meta = { d: D() };
export function load() { try { const q = JSON.parse(st.get('meta') || 'null'); if (q && q.v === 1) meta.d = { ...D(), ...q }; } catch { } }
let tm = 0; export function save() { st.set('meta', JSON.stringify(meta.d)); const t = st.get('token'); if (t && SERVER) { clearTimeout(tm); tm = setTimeout(() => fetch(SERVER + '/save', { method: 'PUT', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify(meta.d) }).catch(() => { }), 900); } }
export async function pull() { const t = st.get('token'); if (!t || !SERVER) return; try { const r = await fetch(SERVER + '/save', { headers: { Authorization: 'Bearer ' + t }, signal: AbortSignal.timeout(6000) }); if (!r.ok) return; const q = await r.json(); if (q && q.v === 1) { const m = meta.d, o = {}; for (const k of HERO_IDS) o[k] = [...new Set([...(m.out[k] || []), ...(q.out?.[k] || [])])]; meta.d = { ...D(), ...m, ...q, bells: Math.max(m.bells, q.bells | 0), own: [...new Set([...m.own, ...(q.own || [])])], out: o, paints: [...new Set([0, ...m.paints, ...(q.paints || [])])], tut: m.tut || q.tut, xp: Math.max(m.xp | 0, q.xp | 0) }; } save(); } catch { } }
export const owned = k => FREE.includes(k) || meta.d.own.includes(k);
export const pack = () => ({ own: meta.d.own, sk: meta.d.sk, pt: meta.d.pt, hero: meta.d.hero, lvl: levelOf(meta.d.xp)[0] });
export function openBox(rnd = Math.random) {
  const m = meta.d; if (m.bells < BOX.price) return null; m.bells -= BOX.price; m.pity++; const left = HERO_IDS.filter(k => !owned(k)); let r = rnd(), t = r < BOX.odds.hero || m.pity >= BOX.pity ? 'hero' : r < BOX.odds.hero + BOX.odds.outfit ? 'outfit' : 'paint'; let out;
  if (t === 'hero') { m.pity = 0; if (left.length) { const k = left[rnd() * left.length | 0]; m.own.push(k); out = { t, k }; } else t = 'outfit'; }
  if (t === 'outfit') { const a = HERO_IDS.filter(owned).flatMap(k => [1, 2].map(i => [k, i])), [k, i] = a[rnd() * a.length | 0], dup = (m.out[k] || []).includes(i); if (!dup) m.out[k] = [...(m.out[k] || []), i]; out = { t, k, i, n: OUTFITS[k][i - 1], dup }; } if (t === 'paint') { const i = 1 + (rnd() * 3 | 0), dup = m.paints.includes(i); if (!dup) m.paints.push(i); out = { t, i, dup }; } if (out.dup) m.bells += BOX.dup; save(); return out;
}
