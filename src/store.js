// Склад файлов игры: качает, показывает сколько осталось и хранит у игрока. list.json (scripts/squeeze.mjs) знает отпечаток каждого файла:
// после обновления заново качаются только изменившиеся, остальное берётся с диска. Если браузер хранить не даёт, всё работает как обычная загрузка
const A = import.meta.env.BASE_URL + 'assets/', wait = ms => new Promise(r => setTimeout(r, ms)); let list = null, box = null, busy = 0; const line = [];
export const net = { all: 0, got: 0, on: null };
const slot = () => busy < 10 ? (busy++, Promise.resolve()) : new Promise(r => line.push(r)), leave = () => { const f = line.shift(); f ? f() : busy--; };
export const open = () => list ||= (async () => { let L = {}; for (let k = 0; k < 4; k++) try { const r = await fetch(A + 'list.json?v=' + __V__); if (r.ok) L = await r.json(); break; } catch { await wait(400 * 2 ** k); } try { box = await caches.open('sani13'); } catch { box = null; } return L; })();
const url = (L, n) => A + n + '?' + (L[n] ? 'h=' + L[n][0] : 'v=' + __V__);
// сколько весит набор файлов: по нему идёт полоса загрузки
export async function plan(names) { const L = await open(); net.all = names.reduce((s, n) => s + (L[real(L, n)]?.[1] || 0), 0); net.got = 0; }
const real = (L, n) => n.endsWith('.glb') && L[n.slice(0, -4) + '.m'] ? n.slice(0, -4) + '.m' : n, tick = b => { net.got += b; net.on?.(net.all ? Math.min(1, net.got / net.all) : 0); };
// не больше десяти файлов разом; зависший или сорвавшийся просим заново, до пяти раз
export async function grab(n0, kind, quiet) {
  const L = await open(), n = real(L, n0), u = url(L, n); await slot(); try {
    if (box) try { const r = await box.match(u); if (r) { const b = await r.blob(); if (!L[n] || b.size === L[n][1]) { if (!quiet) tick(b.size); return kind === 'buf' ? await un(n, await b.arrayBuffer()) : b; } box.delete(u); } } catch { }
    for (let k = 0; ; k++) { const c = new AbortController(); let tm, had = 0; const beat = () => { clearTimeout(tm); tm = setTimeout(() => c.abort(), 12000); }; try {
      beat(); const r = await fetch(u + (k ? '&k=' + k : ''), { signal: c.signal }); if (!r.ok) throw Error(r.status); const P = [], rd = r.body.getReader(); for (; ;) { beat(); const q = await rd.read(); if (q.done) break; P.push(q.value); had += q.value.length; if (!quiet) tick(q.value.length); } clearTimeout(tm); const b = new Blob(P, { type: r.headers.get('content-type') || '' }); if (L[n] && b.size !== L[n][1]) throw Error('size'); if (box) box.put(u, new Response(b)).catch(() => { }); return kind === 'buf' ? await un(n, await b.arrayBuffer()) : b;
    } catch (e) { clearTimeout(tm); if (!quiet) tick(-had); if (k >= 4) throw Error(n); await wait(400 * 2 ** k); } }
  } finally { leave(); }
}
const inflate = async b => { try { return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer(); } catch { const { unzlibSync } = await import('three/examples/jsm/libs/fflate.module.js'); return unzlibSync(new Uint8Array(b)).slice().buffer; } };
// обратно к scripts/squeeze.mjs: получаем тот же glb, что лежал до сборки
async function un(n, b) {
  if (!n.endsWith('.m')) return b; const h = new DataView(b), l = h.getUint32(4, true), size = h.getUint32(8, true), Z = new Uint8Array(await inflate(b.slice(12))), out = new ArrayBuffer(28 + l + size), O = new Uint8Array(out), js = Z.subarray(0, l), H = JSON.parse(new TextDecoder().decode(js)).extras; new DataView(out).setUint32(12, l, true); O.set(js, 20); let k = l; const o = 28 + l;
  for (const q of H) for (const [at, c, w, st] of [[q.p, q.v * 3, 2, 3], [q.m, q.v * 3, 1, 3], [q.u, q.v * 2, 2, 2], [q.x, q.i, q.w, 1], [q.y, q.j, q.w, 1], ...(q.sf ? [[q.s, q.v * 4, 1, 4]] : [])]) { const T = w === 1 ? new Uint8Array(out, o + at, c) : w === 2 ? new Uint16Array(out, o + at, c) : new Uint32Array(out, o + at, c), D = new Uint32Array(c); for (let y = 0; y < w; y++) for (let r = 0; r < st; r++) for (let i = r; i < c; i += st) D[i] |= Z[k++] << y * 8; for (let i = 0; i < c; i++) { const d = D[i] >>> 1 ^ -(D[i] & 1); T[i] = i >= st ? T[i - st] + d : d; } }
  return out;
}
export const buf = n => grab(n, 'raw', 1).then(b => b.arrayBuffer());
// тихо докачиваем остальное (чужие облики, раскраски, музыку, голоса) и выбрасываем файлы прошлых версий
export async function idle() { const L = await open(); if (!box || navigator.connection?.saveData) return; try { const ok = new Set(Object.keys(L).map(n => new URL(url(L, n), location.href).href)), have = new Set((await box.keys()).map(r => r.url)); if (ok.size) for (const u of have) if (!ok.has(u)) box.delete(u); const need = Object.keys(L).filter(n => /\.(m|webp|mp3)$/.test(n) && !/^[ipe]_/.test(n) && !have.has(new URL(url(L, n), location.href).href)); const one = async () => { while (need.length) { const n = need.shift(); try { await grab(n, 'raw', 1); } catch { } await wait(60); } }; await Promise.all([one(), one()]); } catch { } }
