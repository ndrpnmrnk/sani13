// Снимок забега для хранилища: любые объекты, общие ссылки, Map, Set и массивы с добавочными полями. Функции не сохраняются.
const num = v => Number.isFinite(v) ? Number.isInteger(v) ? v : Math.round(v * 1e4) / 1e4 : { n: String(v) };
export function pack(root, skip = []) {
  const ids = new Map(), L = []; const enc = v => { if (v === null || typeof v === 'string' || typeof v === 'boolean') return v; if (typeof v === 'number') return num(v); if (typeof v !== 'object') return { u: 1 }; let i = ids.get(v); if (i === undefined) { i = L.length; ids.set(v, i); L.push(0); L[i] = body(v); } return { r: i }; };
  const props = (v, bad) => { const o = {}; for (const k of Object.keys(v)) if (!bad(k) && typeof v[k] !== 'function') o[k] = enc(v[k]); return o; };
  const body = v => { if (Array.isArray(v)) { const x = props(v, k => /^\d+$/.test(k)), a = Array.from(v, enc); return Object.keys(x).length ? { a, x } : { a }; } if (v instanceof Map) return { m: [...v].map(([k, q]) => [enc(k), enc(q)]) }; if (v instanceof Set) return { s: [...v].map(enc) }; if (ArrayBuffer.isView(v)) return { t: v.constructor.name, d: Array.from(v, num) }; return { o: props(v, k => v === root && skip.includes(k)) }; };
  enc(root); return JSON.stringify(L);
}
const TA = { Float32Array, Float64Array, Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array };
export function unpack(txt) {
  const L = JSON.parse(txt), O = L.map(q => q.a ? [] : q.m ? new Map() : q.s ? new Set() : q.t ? null : {}); const dec = v => v === null || typeof v !== 'object' ? v : v.u ? undefined : v.n !== undefined ? Number(v.n) : O[v.r];
  L.forEach((q, i) => { if (q.t) O[i] = TA[q.t].from(q.d, dec); }); L.forEach((q, i) => { const o = O[i]; if (q.a) { for (const v of q.a) o.push(dec(v)); for (const k in q.x || {}) o[k] = dec(q.x[k]); } else if (q.m) for (const [k, v] of q.m) o.set(dec(k), dec(v)); else if (q.s) for (const v of q.s) o.add(dec(v)); else if (q.o) for (const k in q.o) o[k] = dec(q.o[k]); }); return O[0];
}
// забег целиком: состояние и пометки на остановках маршрута (сам маршрут восстанавливается по зерну и журналу)
export const SKIP = ['send', 'lt'];
export const freeze = (sim, V) => JSON.stringify([pack(sim, SKIP), V.route(sim.seed).nodes.map(n => (n.c ? 1 : 0) + (n.used ? 2 : 0))]);
export function thaw(txt, V, send) { const [s, f] = JSON.parse(txt), sim = new V.Sim(send); Object.assign(sim, unpack(s)); sim.lt = []; V.replay(sim.seed, sim.log); V.route(sim.seed).nodes.forEach((n, i) => { if (f[i] & 1) n.c = 1; if (f[i] & 2) n.used = 1; }); return sim; }
