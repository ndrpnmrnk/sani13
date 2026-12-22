// Маршрут забега и окружение: строится из seed, одинаков у всех.
export function rng(s) { let a = (s >>> 0) || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const RIDE = 340, WAVE = 240, HALF = 9.6, PLAT = -6.4;
const cache = new Map();
export function route(seed) {
  let r = cache.get(seed); if (r) return r; const R = rng(seed * 31 + 7), b = R() < .5 ? ['city', 'forest', 'ice'] : ['city', 'ice', 'forest']; const Rb = rng(seed * 53 + 11), bs = { city: Rb() < .5 ? 'boss' : 'clock', forest: Rb() < .5 ? 'stag' : 'table' }, rest = ['boss', 'clock', 'table', 'stag'].filter(k => k !== bs.city && k !== bs.forest); bs.ice = Rb() < .5 ? 'rival' : rest[Rb() * 2 | 0]; const nodes = [], bio = []; let s = 60;
  const OB = ['coal', 'switch', 'nest', 'barr']; let ob = OB.slice().sort(() => R() - .5);
  // биом: вылазка, станция, волна, развилка, босс, большая станция, волна, развилка в новый край; L — перегон, который поднимает сложность
  b.forEach((k, i) => { const s0 = s; if (!i) { s += RIDE; nodes.push({ t: 'stop', s, o: 'coal', L: 1 }); } s += RIDE; nodes.push({ t: 'station', s, L: 1 }); s += WAVE; nodes.push({ t: 'fork', s, m: 0 }); s += RIDE; nodes.push({ t: 'boss', s, k: bs[k], L: 1 }); s += 120; if (i < 2) { nodes.push({ t: 'station', s, big: 1 }); s += WAVE; nodes.push({ t: 'fork', s, m: 1 }); } else nodes.push({ t: 'win', s }); bio.push({ k, s0: i ? s0 + 30 : -400, s1: s + 30 }); });
  bio[2].s1 = 1e9; const arch = []; nodes.forEach((n, i) => { const a = i ? nodes[i - 1].s : 0; if (i && n.s - a > 200) { const k = 1 + (R() * 2 | 0) + (i > 5 ? 1 : 0); for (let j = 0; j < k; j++) arch.push(a + 110 + (j + .2 + R() * .5) * (n.s - a - 190) / k); } }); r = { nodes, bio, arch, len: s, ext: [] }; cache.set(seed, r); if (cache.size > 6) cache.delete(cache.keys().next().value); return r;
}
export function extend(seed, ni, S, d = 60) { const r = route(seed); for (let i = ni; i < r.nodes.length; i++) r.nodes[i].s += d; for (const b of r.bio) { if (b.s0 > S + 60) b.s0 += d; if (b.s1 > S && b.s1 < 1e8) b.s1 += d; } r.arch = r.arch.map(a => a > S + 60 ? a + d : a); r.len += d; bc.clear(); }
// развилка: команда выбрала путь; его остановки встают в маршрут, всё дальнее отодвигается
export function choose(seed, i, v, ns = []) {
  const r = route(seed), n = r.nodes[i]; if (!n || n.v !== undefined) return; n.v = v; hd.delete(seed); if (!ns.length) return; const d = RIDE * ns.length, S = n.s; for (let k = i + 1; k < r.nodes.length; k++) r.nodes[k].s += d; for (const b of r.bio) { if (b.s0 > S + 31) b.s0 += d; if (b.s1 > S + 31 && b.s1 < 1e8) b.s1 += d; } r.arch = r.arch.map(a => a > S ? a + d : a); r.nodes.splice(i + 1, 0, ...ns.map((q, k) => ({ ...q, s: S + RIDE * (k + 1) }))); const R = rng(seed * 17 + i); ns.forEach((q, k) => r.arch.push(S + RIDE * k + 130 + R() * 120)); r.len += d; bc.clear();
}
export function replay(seed, log) { fresh(seed); for (const q of log || []) q[0] === 'x' ? extend(seed, q[1], q[2], 60) : choose(seed, q[1], q[2], q[3]); }
export const fresh = seed => { cache.delete(seed); bc.clear(); hd.delete(seed); };
export function biomeAt(seed, s) { if (s < 30 && s > -200) return 'depot'; const b = route(seed).bio; for (const q of b) if (s < q.s1) return q.k; return b[2].k; }
export const stopNear = (seed, s, r = 34) => Math.abs(s) < 44 || route(seed).nodes.some(n => Math.abs(n.s - 10 - s) < r);
export const isStation = (seed, s) => route(seed).nodes.find(n => (n.t === 'station') && Math.abs(n.s - 8 - s) < 26);
export const BLOCK = 60;
const B = [['b1', 12.6], ['b2', 11.6], ['b3', 10.8], ['b4', 13.6], ['b5', 9.8], ['b6', 12], ['b7', 13], ['b8', 11], ['b9', 13], ['b10', 14.6], ['b11', 11], ['b12', 13.6]];
const DIST = { cabaret: [0, 5, 6, 11, 1, 6], docks: [3, 9, 1, 3, 6], old: [1, 4, 10, 8, 7, 1], rich: [2, 11, 8, 5, 7, 2] };
const RAD = { lamp: .25, crate: .62, barrel: .42, hydrant: .28, mail: .42, bench: .7, kiosk: 1.35, fir: .55, fir1: .5, fir2: .45, fir3: .5, dead: .45, stump: .7, rock: 1.2, grave: .4, cross: .25, lantern: .2, shrine: 2.2, logs: 1.4, spike: .9, drift: 0, irock: .95, pole: .2, stack: 1.3, boat: 1.6 };
export function block(seed, i) {
  const s0 = i * BLOCK, bk = biomeAt(seed, s0 + BLOCK / 2), R = rng(seed * 7919 + i * 104729 + 77), out = { bk, b: [], p: [], c: [], al: [] };
  const sd = s => route(seed).nodes.some(n => n.t === 'station' && s > n.s - 100 && s < n.s + 18), put = (k, s, z, a = 0, sc = 1) => { if (z > 2 && z < 12 && sd(s)) return; out.p.push({ k, s, z, a, sc }); const r = RAD[k]; if (r && Math.abs(z) < 11) out.c.push([s, z, r * sc]); }, st = s => isStation(seed, s) || Math.abs(s) < 30, near = s => stopNear(seed, s, 26);
  if (bk === 'depot') { return out; }
  if (bk === 'city') {
    const ds = Object.keys(DIST)[R() * 4 | 0], L = DIST[ds]; out.ds = ds; let x = s0 + 1.4, q = R() * 6 | 0; while (x < s0 + BLOCK - 9) { const k = L[q++ % L.length], w = B[k][1]; if (x + w > s0 + BLOCK + .5) { const f = L.find(z => B[z][1] <= s0 + BLOCK - x); if (f === undefined) break; out.b.push({ k: B[f][0], s: x + B[f][1] / 2 }); x += B[f][1]; break; } out.b.push({ k: B[k][0], s: x + w / 2 }); x += w; const g = 1.6 + R() * 2.2; out.al.push(x + g / 2); x += g; }
    for (let k = 0; k < 4; k++) { put('lamp', s0 + 7 + k * 15, -7.6, -Math.PI / 2); put('lamp', s0 + 14 + k * 15, 9.6, Math.PI / 2); }
    for (let k = 0; k < 8; k++) { const s = s0 + 3 + k * 7.4 + R() * 3; if (!st(s)) { const t = R(); if (t < .2) { put('crate', s, -9.4, R() * 3); put('crate', s + 1.1, -9.3, R() * 3); } else if (t < .34) { put('barrel', s, -9.3); put('barrel', s + .9, -9.5); } else if (t < .44) put('hydrant', s, -7.9); else if (t < .54) put('mail', s, -8.0, -Math.PI / 2); else if (t < .68) put('bench', s, -9.4, -Math.PI / 2); else if (t < .76) put('kiosk', s, -9.0, -Math.PI / 2); else if (t < .9) put('fir', s, -9.3, R() * 6); }
      const s2 = s + 2, u = R(); if (st(s2) || sd(s2)) { } else if (u < .28) { const a = (R() < .5 ? 0 : Math.PI) + (R() - .5) * .1; out.p.push({ k: 'car', s: s2, z: 8.0, a, sc: 1 }); out.c.push([s2 - 1.2, 8, .8], [s2, 8, .85], [s2 + 1.2, 8, .8]); } else if (u < .4) put('fir', s2, 10.2, R() * 6); else if (u < .5) put('barrel', s2, 9.9); }
    for (let s = s0 + 3; s < s0 + BLOCK; s += 6) { const u = R(); out.p.push({ k: ds === 'docks' ? (u < .55 ? 'rail' : u < .75 ? 'boat' : 'stack') : u < .45 ? 'rail' : u < .7 ? 'wall' : u < .85 ? 'garage' : 'wall', s, z: 13.2 + (u > .7 && u < .85 ? 1.4 : 0), a: 0, sc: 1 }); }
    if (R() < .7 && !near(s0 + 30)) out.p.push({ k: 'manhole', s: s0 + 8 + R() * 44, z: 4.5, a: R() * 6, sc: 1 });
  } else if (bk === 'forest') {
    const sub = ['deep', 'grave', 'cabin', 'shrine'][R() * 4 | 0]; out.ds = sub; for (let k = 0; k < 26; k++) { const s = s0 + R() * BLOCK, z = -(11 + R() * 11); put(['fir1', 'fir2', 'fir3', 'fir1', 'dead'][R() * 5 | 0], s, z, R() * 6, .8 + R() * .5); }
    for (let k = 0; k < 9; k++) { const s = s0 + R() * BLOCK; put(['fir2', 'stump', 'rock', 'fir2'][R() * 4 | 0], s, 14.5 + R() * 5, R() * 6, .55 + R() * .3); }
    for (let k = 0; k < 7; k++) { const s = s0 + 4 + k * 8 + R() * 3; if (near(s) && R() < .5) continue; const u = R(); if (sub === 'grave' && u < .7) { put(R() < .7 ? 'grave' : 'cross', s, -(7.4 + R() * 2.4), 0); put('grave', s + 1.8, -(7.6 + R() * 2), .2); } else put(u < .3 ? 'stump' : u < .55 ? 'rock' : u < .75 ? 'logs' : 'fir2', s, (R() < .65 ? -1 : 1) * (8.4 + R() * 1.6), R() * 6, u > .75 ? .6 : 1); }
    if (sub === 'cabin' && !st(s0 + 30)) put('cabin', s0 + 22 + R() * 14, -13.5); if (sub === 'shrine' && !near(s0 + 30)) put('shrine', s0 + 30, -10.8, 0, .9); for (let k = 0; k < 3; k++) put('lantern', s0 + 10 + k * 20, -6.9, -Math.PI / 2); out.al = [s0 + 8, s0 + 26, s0 + 44];
  } else {
    const sub = ['canyon', 'mine', 'lake'][R() * 3 | 0]; out.ds = sub; for (let s = s0 + 6; s < s0 + BLOCK; s += 12) { const u = R(); put(sub === 'mine' && u < .5 ? 'cliff3' : u < .55 ? 'cliff1' : 'cliff2', s, -13.4, 0, .95 + R() * .2); }
    for (let k = 0; k < 7; k++) { const s = s0 + 4 + k * 8 + R() * 3; if (near(s) && R() < .5) continue; const u = R(); put(u < .35 ? 'spike' : u < .6 ? 'irock' : u < .85 ? 'drift' : 'crate', s, (R() < .65 ? -1 : 1) * (8.3 + R() * 1.6), R() * 6, .7 + R() * .4); }
    for (let k = 0; k < 7; k++) put(['drift', 'spike', 'irock'][R() * 3 | 0], s0 + R() * BLOCK, 14 + R() * 5, R() * 6, .6 + R() * .5); for (let k = 0; k < 4; k++) put('pole', s0 + 7 + k * 15, 10.6, Math.PI, .8); if (sub === 'mine' && !near(s0 + 30)) put('shack', s0 + 30, -10.2); out.al = [s0 + 12, s0 + 30, s0 + 48];
  }
  return out;
}
const bc = new Map(); export function getBlock(seed, i) { const k = seed + ':' + i; let b = bc.get(k); if (!b) { b = block(seed, i); bc.set(k, b); if (bc.size > 60) bc.delete(bc.keys().next().value); } return b; }
export function collide(seed, S, o, r) { const s = S + o.x, i = Math.floor(s / BLOCK); for (let j = i - 1; j <= i + 1; j++) for (const c of getBlock(seed, j).c) { const dx = s - c[0], dz = o.z - c[1], R = r + c[2], q = dx * dx + dz * dz; if (q < R * R && q > 1e-6) { const d = Math.sqrt(q), k = (R - d) / d; o.x += dx * k; o.z += dz * k; } } }
// изгибы и холмы: только для картинки, на правила не влияют
const hd = new Map();
export function heading(seed) { let h = hd.get(seed); if (h) return h; const R = rng(seed * 131 + 5), a = Array.from({ length: 5 }, (_, i) => [.0075 + i * .0062 + R() * .004, R() * 6.28, (.0074 - i * .001) * (.7 + R() * .6)]), b = Array.from({ length: 3 }, (_, i) => [.011 + i * .009 + R() * .004, R() * 6.28, 2.1 / (1 + i)]);
  const flat = s => { let k = Math.min(1, Math.max(0, (s - 70) / 60)); for (const n of route(seed).nodes) k = Math.min(k, Math.min(1, Math.max(0, (Math.abs(s - n.s + 14) - 34) / 45))); return k * k * (3 - 2 * k); };
  const F = route(seed).nodes.filter(n => n.t === 'fork'), sw = s => { let k = 0; for (const n of F) if (n.v !== undefined) { const d = s - n.s - 16; if (d > 0 && d < 44) k += (n.v ? 1 : -1) * Math.sin(d / 44 * 6.2832) * .021; } return k; }; h = { k: s => a.reduce((q, w) => q + Math.sin(s * w[0] + w[1]) * w[2], 0) * flat(s) + sw(s), y: s => b.reduce((q, w) => q + Math.sin(s * w[0] + w[1]) * w[2], 0) * flat(s) }; hd.set(seed, h); if (hd.size > 4) hd.delete(hd.keys().next().value); return h; }
