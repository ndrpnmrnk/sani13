// .bin -> .glb: тот же компактный формат внутри стандартного контейнера, плюс упрощённые индексы.
// Враги проще вблизи (камера далеко), тени у всех из грубой сетки.
import fs from 'fs'; import path from 'path'; import { MeshoptSimplifier as S } from 'meshoptimizer'; await S.ready;
const D = path.join(import.meta.dirname, '../public/assets'), FOE = /^(elf|snowman|ginger|mimic|deer|wolf|sled|jack|treem|frost)$/, WORLD = /^(props|south|forest|icep|vill|yard|zavod|park|station|inside|gore|gore2|b\d+)$/; let a = 0, z = 0, sh = 0;
for (const f of fs.readdirSync(D).filter(f => f.endsWith('.bin'))) {
  const n = f.slice(0, -4), b = fs.readFileSync(path.join(D, f)), l = b.readUInt32LE(0), H = JSON.parse(b.subarray(4, 4 + l)), o = 4 + l, buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), out = [], put = t => { const at = out.reduce((s, q) => s + q.length, 0), u = Buffer.from(t.buffer, t.byteOffset, t.byteLength); out.push(u); const p = -u.length & 3; if (p) out.push(Buffer.alloc(p)); return at; };
  for (const h of H) {
    const q = new Int16Array(buf.slice(o + h.p, o + h.p + h.v * 6)), nr = new Int8Array(buf.slice(o + h.m, o + h.m + h.v * 3)), uv = new Uint16Array(buf.slice(o + h.u, o + h.u + h.v * 4)), ix = h.w === 4 ? new Uint32Array(buf.slice(o + h.x, o + h.x + h.i * 4)) : Uint32Array.from(new Uint16Array(buf.slice(o + h.x, o + h.x + h.i * 2))), P = new Float32Array(h.v * 3); for (let i = 0; i < P.length; i++) P[i] = (q[i] + 32767) * h.sc[i % 3] + h.lo[i % 3];
    const at = new Float32Array(h.v * 5); for (let i = 0; i < h.v; i++) { at[i * 5] = nr[i * 3] / 127; at[i * 5 + 1] = nr[i * 3 + 1] / 127; at[i * 5 + 2] = nr[i * 3 + 2] / 127; at[i * 5 + 3] = uv[i * 2] / 65535; at[i * 5 + 4] = uv[i * 2 + 1] / 65535; }
    const simp = (r, e, hard) => { const t = Math.max(24, Math.floor(ix.length * r / 3) * 3); return hard ? S.simplifySloppy(ix, P, 3, null, t, e)[0] : S.simplifyWithAttributes(ix, P, 3, at, 5, [.35, .35, .35, 1.2, 1.2], null, t, e, [])[0]; };
    let main = FOE.test(n) ? simp(.5, .02) : /^tr\d$/.test(n) ? simp(.42, .012) : WORLD.test(n) ? simp(.7, .006) : n === 'eli27' ? simp(.5, .014) : n === 'slo27' ? simp(.65, .006) : n === 'elk17' ? simp(.55, .008) : n === 'ev16' || n === 'loc17' ? simp(.6, .006) : ix; if (main.length < ix.length * .15) main = ix; let low = simp(.14, .06, true); if (!low.length || low.length > main.length) low = main; a += ix.length / 3; z += main.length / 3; sh += low.length / 3;
    const mk = t => h.v > 65535 ? new Uint32Array(t) : Uint16Array.from(t); h.w = h.v > 65535 ? 4 : 2; h.p = put(q); h.m = put(nr); h.u = put(uv); h.x = put(mk(main)); h.i = main.length; h.y = put(mk(low)); h.j = low.length;
  }
  const B = Buffer.concat(out); let j = Buffer.from(JSON.stringify({ asset: { version: '2.0', generator: 'sani13' }, buffers: [{ byteLength: B.length }], extras: H })); j = Buffer.concat([j, Buffer.alloc(-j.length & 3, 32)]);
  const hd = Buffer.alloc(20), h2 = Buffer.alloc(8); hd.writeUInt32LE(0x46546C67, 0); hd.writeUInt32LE(2, 4); hd.writeUInt32LE(28 + j.length + B.length, 8); hd.writeUInt32LE(j.length, 12); hd.writeUInt32LE(0x4E4F534A, 16); h2.writeUInt32LE(B.length, 0); h2.writeUInt32LE(0x004E4942, 4); fs.writeFileSync(path.join(D, n + '.glb'), Buffer.concat([hd, j, h2, B])); fs.unlinkSync(path.join(D, f));
}
console.log('треугольники', a | 0, '->', z | 0, 'тени', sh | 0);
