// 9.22: друг в онлайне движется ровно. Показываемое место идёт со сглаженной скоростью цели и мягко подтягивается к ней: в ровном беге не отстаёт, а неровности связи гасит. Далёкий перенос показываем сразу
export function glide31(o, x, z, dt) {
  if (!(dt > 0)) return [o.x, o.z]; const d = Math.hypot(x - o.x, z - o.z); if (o.tx31 === undefined || d > 3.2) { o.ux31 = o.uz31 = 0; o.tx31 = x; o.tz31 = z; return [x, z]; }
  const a = 1 - Math.exp(-dt * 10), k = 1 - Math.exp(-dt * 11); let vx = (x - o.tx31) / dt, vz = (z - o.tz31) / dt; const v = Math.hypot(vx, vz); if (v > 24) { vx *= 24 / v; vz *= 24 / v; } o.ux31 += (vx - o.ux31) * a; o.uz31 += (vz - o.uz31) * a; o.tx31 = x; o.tz31 = z; return [o.x + o.ux31 * dt + (x - o.x) * k, o.z + o.uz31 * dt + (z - o.z) * k];
}
