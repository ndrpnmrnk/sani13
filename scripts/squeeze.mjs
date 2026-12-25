// После сборки: модели в dist/assets ужимаются (разности соседних вершин по байтовым слоям + deflate), .glb заменяются на .m, разбирает их unpack в src/store.js.
// Рядом кладётся list.json: у каждого файла отпечаток и размер, по нему игра хранит файлы у игрока и после обновления качает только изменившиеся.
import { readdirSync, readFileSync, writeFileSync, unlinkSync, statSync } from 'node:fs'; import { deflateSync } from 'node:zlib'; import { createHash } from 'node:crypto';
const zz = d => d << 1 ^ d >> 31;
// куски каждой детали: [где лежит, сколько чисел, байт на число, шаг разности, знаковые]
export const parts = h => [[h.p, h.v * 3, 2, 3], [h.m, h.v * 3, 1, 3], [h.u, h.v * 2, 2, 2], [h.x, h.i, h.w, 1], [h.y, h.j, h.w, 1], ...(h.sf ? [[h.s, h.v * 4, 1, 4]] : [])];
export function pack(b) {
  const l = b.readUInt32LE(12), js = b.subarray(20, 20 + l), H = JSON.parse(js).extras, o = 28 + l, n = b.length - o, out = Buffer.alloc(n); let k = 0; const seen = new Uint8Array(n);
  for (const h of H) for (const [at, c, w, st] of parts(h)) { const s = o + at, rd = i => w === 1 ? b.readUInt8(s + i) : w === 2 ? b.readUInt16LE(s + i * 2) : b.readUInt32LE(s + i * 4), M = w === 1 ? 255 : w === 2 ? 65535 : -1, half = w === 1 ? 128 : 32768; for (let q = 0; q < w; q++) for (let r = 0; r < st; r++) for (let i = r; i < c; i += st) { let d = rd(i) - (i >= st ? rd(i - st) : 0); if (w < 4) { d &= M; if (d >= half) d -= M + 1; d = zz(d) & M; } else d = zz(d); out[k++] = d >>> q * 8 & 255; } seen.fill(1, at, at + c * w); }
  const z = deflateSync(Buffer.concat([js, out.subarray(0, k)]), { level: 9 }), hd = Buffer.alloc(12); hd.writeUInt32LE(0x34324d53, 0); hd.writeUInt32LE(l, 4); hd.writeUInt32LE(n, 8); return Buffer.concat([hd, z]);
}
export function squeeze(D) {
  let a = 0, b = 0; for (const f of readdirSync(D)) if (f.endsWith('.glb')) { const q = readFileSync(D + f), z = pack(q); a += q.length; b += z.length; writeFileSync(D + f.slice(0, -4) + '.m', z); unlinkSync(D + f); }
  const L = {}, go = p => { for (const f of readdirSync(D + p, { withFileTypes: true })) if (f.isDirectory()) go(p + f.name + '/'); else if (/\.(m|webp|png|mp3|json)$/.test(f.name) && f.name !== 'list.json') { const q = readFileSync(D + p + f.name); L[p + f.name] = [createHash('sha1').update(q).digest('hex').slice(0, 8), q.length]; } }; go(''); writeFileSync(D + 'list.json', JSON.stringify(L)); return `модели ${(a / 1e6).toFixed(1)} -> ${(b / 1e6).toFixed(1)} МБ, файлов ${Object.keys(L).length}`;
}
