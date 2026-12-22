// Живые позы: цель позы считается по состоянию, а тело догоняет её на пружинах, поэтому есть замах, инерция и отдача.
const S = Math.sin, C = Math.cos, mx = Math.max, cl = (x, a, b) => Math.max(a, Math.min(b, x)), env = x => x <= 0 || x >= 1 ? 0 : S(x * Math.PI);
const CH = ['tw', 'tp', 'tr', 'hx', 'hy', 'hz', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'el', 'er', 'wx', 'wy', 'wz', 'l0', 'l1', 'kl', 'kr', 'up'];
const TWO = { klaus: 1, sneg: 1, samo: 1 };   // держат оружие двумя руками
export function hero(h, v, q, p, me, dt, G) {
  const t = G.T, A = v.atk, mv = cl(v.sp / 4, 0, 1), run = cl(v.sp / 7, 0, 1.2), ph = v.ph, sw = v.sw, P = {}; for (const k of CH) P[k] = 0; let K = 170, D = 17;
  v.idle = mv > .1 || A < 1 || p.use || p.spin || p.shield || v.ut > 0 ? 0 : (v.idle || 0) + dt; const o = v.off ??= Math.random() * 9;
  // шаг: колено сгибается на выносе ноги, таз качается, торс доворачивает против ноги
  const f = C((v.la || 0) - p.a), side = S((v.la || 0) - p.a), dir = f < -.2 ? -1 : 1; const w = S(ph), c = C(ph) * dir;
  P.l0 = w * .78 * mv * dir; P.l1 = -P.l0; P.kl = -(mx(0, c) * 1.25 + .16) * mv; P.kr = -(mx(0, -c) * 1.25 + .16) * mv; P.up = (.06 - .1 * Math.abs(w)) * mv; P.tr = w * .055 * mv + side * .1 * run; P.tp = -.13 * f * run; P.tw = -w * .1 * mv; P.hz = -P.tp * .6; P.hy = w * .06 * mv;
  P.rz = S(ph * 2 + .6) * .07 * mv; P.lz = TWO[h] ? P.rz : S(ph * 2 + 1.4) * .1 * mv - w * .12 * mv; P.er = S(ph * 2) * .08 * mv; P.el = TWO[h] ? P.er : P.er + .12 * mv;
  // покой: дыхание, перенос веса, взгляд по сторонам
  const id = 1 - mv, b = S(t * 1.9 + o), wt = S(t * .62 + o); P.up += b * .014 * id; P.tp += b * .018 * id; P.tr += wt * .045 * id; P.rz += (b * .035 - .03) * id; P.lz += (b * .035 - .03) * id; P.er += b * .05 * id; P.el += b * .05 * id; P.kl -= mx(0, wt) * .22 * id; P.kr -= mx(0, -wt) * .22 * id; P.l0 += mx(0, wt) * .1 * id; P.l1 += mx(0, -wt) * .1 * id; P.hy += (S(t * .7 + o) * .2 + S(t * .31) * .16) * id; P.hz += S(t * .9 + o) * .05 * id;
  if (v.idle > 3.4) { const x = ((v.idle - 3.4) % 7.5) / 2.1, e = env(x), z = S(v.idle * 9) * e; if (h === 'klaus') { P.rz += e * .75; P.lz += e * .5; P.er += e * .55; P.el += e * .35; P.wz += e * .5; P.hy += e * .5; P.tp += e * .08; } if (h === 'sneg') { P.rz += e * .4; P.lz += e * .4; P.er += e * .3; P.el += e * .3; P.hy -= e * .6; P.hx += e * .18; P.tr += e * .08; } if (h === 'nut') { P.ly += e * .5; P.ry -= e * .5; P.el += e * .5 + z * .25; P.er += e * .5 - z * .25; P.tp -= e * .06; } if (h === 'kramp') { P.tw += z * .16; P.hy += e * .5 + z * .3; P.rz += e * .5; P.er += e * .4; P.wx += z; } if (h === 'samo') { P.lz += e * .55; P.el += e * .5; P.hz += e * .16; P.tr += z * .05; } if (h === 'matr') { P.tr += z * .22; P.up += Math.abs(z) * .07; P.rz += e * .7; P.lz += e * .7; P.er += z * .5; P.el -= z * .5; } }
  // оружие
  if (h === 'nut' && !p.mg && !p.use) { P.el += .62; P.er += .62; P.lz -= .1; P.rz -= .1; P.up += S(t * 5.2) * .012; }   // боксёрская стойка
  // топор: короткий замах, удар лезвием вперёд, потом кисть переворачивает топор под удар в другую сторону
  if (h === 'klaus') { const to = (A < .24 ? sw : -sw) > 0 ? 0 : Math.PI; v.roll ??= to; v.roll += (to - v.roll) * Math.min(1, dt * (A < .24 ? 40 : 15)); q.roll = p.spin ? 0 : v.roll; }
  if (h === 'klaus' && !p.spin && A < .05) { P.tw = -sw * 1.3; P.ry = -sw * .55; P.ly = P.ry * .8; P.rz += .3; P.lz += .3; P.er = P.el = .1; P.tp = .05; P.hy = sw * .5; P.wz += .25; K = 1500; D = 46; }
  else if (h === 'klaus' && !p.spin && A < .6) { const e = A < .24 ? 1 : cl(1 - (A - .24) / .36, 0, 1); P.tw = sw * 1.3 * e; P.ry = sw * .5 * e; P.ly = P.ry * .8; P.rz += .12 * e; P.lz += .12 * e; P.er = -.12 * e; P.el = -.1 * e; P.wz -= .12 * e; P.tp -= .18 * e; P.hy = -sw * .55 * e; P.l0 += .3 * sw * e; P.l1 -= .3 * sw * e; P.kl -= .3 * e; P.kr -= .3 * e; P.up -= .07 * e; K = 620; D = 31; }
  if (h === 'murka') {   // своя пластика: стойка с рукой на бедре, походка по одной линии, низкий бег, серия из трёх ударов
    const fo = v.fo, R_ = cl((v.sp - 2.6) / 2.4, 0, 1), W_ = mv * (1 - R_), I_ = id; let open = 0;
    // покой: вес на одной ноге, веер сложен у плеча, левая на бедре
    P.rz += -.42 * I_; P.er += .95 * I_; P.ry += .12 * I_; P.wz += -.1 * I_; P.lz += -1.02 * I_; P.ly += .62 * I_; P.el += 1.15 * I_; P.tr += (.07 + .03 * wt) * I_; P.tw += -.16 * I_; P.hy += .2 * I_; P.l0 += .1 * I_; P.l1 -= .14 * I_; P.kr -= .12 * I_;
    // шаг: бёдра качаются, плечи навстречу; бег: корпус низко, руки отведены назад
    P.tr += w * .13 * W_; P.tw += w * .16 * W_; P.rz += (-.95 - w * .3) * W_; P.lz += (-1.0 + w * .34) * W_; P.er += .5 * W_; P.el += .25 * W_; P.hy -= w * .1 * W_;
    P.l0 += w * .32 * R_ * dir; P.l1 -= w * .32 * R_ * dir; P.kl -= .3 * R_; P.kr -= .3 * R_; P.tp -= .3 * f * R_; P.hz += .3 * f * R_; P.up -= .07 * R_; P.rz += (-1.95 + w * .16) * R_; P.lz += (-1.95 - w * .16) * R_; P.ry += .34 * R_; P.ly -= .34 * R_; P.er += .22 * R_; P.el += .22 * R_; P.wz -= .5 * R_;
    if (v.idle > 2.6 && !fo) {   // три сценки по очереди: обмахивается веером, умывается лапой, потягивается
      const n_ = (v.idle - 2.6) / 3.6, u = n_ - Math.floor(n_), k = Math.floor(n_) % 3, e = Math.min(1, env(u) * 2.2), z = S(v.idle * 8.5);
      if (k === 0) { open = e; P.rz += .42 * e; P.ry += -.3 * e; P.er += .35 * e; P.wz += (.2 + z * .2) * e; P.wx += .12 * e; P.hy -= .2 * e; P.hx += .12 * e; P.hz += .1 * e; }
      if (k === 1) { P.lz += 1.75 * e; P.ly -= .95 * e; P.el += (.75 + z * .2) * e; P.hz -= .22 * e; P.hx += (.16 + z * .07) * e; P.hy += .16 * e; }
      if (k === 2) { P.lz += 2.5 * e; P.rz += 2.1 * e; P.el -= 1.1 * e; P.er -= .8 * e; P.ly -= .3 * e; P.tp += .24 * e; P.hz += .36 * e; P.up += .07 * e; P.tr += .1 * S(v.idle * 1.6) * e; }
    }
    if (p.mid) { v.spin += dt * 24; q.a = p.a + v.spin; open = 1; for (const k of ['tw', 'hy', 'rx', 'lx', 'wx', 'wy']) P[k] = 0; P.lz = P.rz = .1; P.ly = -1.1; P.ry = .8; P.el = P.er = -.1; P.wz = 0; P.up = .12 + S(t * 13) * .05; P.l0 = .55; P.l1 = -.5; P.kl = -.9; P.kr = -.25; P.tp = -.1; P.tr = .12; K = 420; }
    else if (v.lp > 0) { v.lp -= dt; const e = env(1 - v.lp / .3); P.tp = -.75; P.up = .8 * e; P.l0 = 1.1 - e * .5; P.l1 = -1.1; P.kl = -1.3; P.kr = -.7; P.rz = -2.1; P.lz = .55; P.el = .1; P.hz = .55; v.ld = .22; K = 640; D = 30; }
    else if (v.tw8 > 0) { v.tw8 -= dt; const e = 1 - v.tw8 / .3, k = e < .3 ? e / .3 : 1 - (e - .3) / .7, s_ = e < .3; open = 1; P.tw = (s_ ? 1.3 : -1.15) * k; P.ry = (s_ ? 1 : -.8) * k; P.rz = .12 * k; P.er = s_ ? .5 * k : -.15; P.lz = (s_ ? .1 : -.9) * k; P.ly = -.6 * k; P.el = .2; P.hy = -P.tw * .7; P.l0 = .5 * k; P.l1 = -.5 * k; P.kl = -.5 * k; P.kr = -.2 * k; P.tp = -.2 * k; K = 900; D = 38; }
    else if (v.pick > 0 && !p.use) { P.rz = .5; P.er = .2; P.ry = -.2; P.hz = .25; P.up = .05; open = 1; }
    else if (A < .42) {   // удар, обратный удар, разворот вокруг себя
      const c3 = v.cb === 2, H_ = c3 ? .2 : .12, e = A < H_ ? 1 : cl(1 - (A - H_) / .24, 0, 1), L_ = fo && sw < 0, z = sw; open = fo ? 0 : 1; for (const k of ['rz', 'lz', 'er', 'el', 'ry', 'ly', 'wz', 'tw', 'tr', 'hy']) P[k] *= 1 - e;
      P.tw += z * (c3 ? .5 : 1.2) * e; P.hy -= z * .75 * e; P.tp -= .2 * e; P.up -= (c3 ? -.1 : .08) * e; P[L_ ? 'ly' : 'ry'] += z * .85 * e; P[L_ ? 'lz' : 'rz'] += (fo ? .3 : .02) * e; P[L_ ? 'el' : 'er'] -= .1 * e; P[L_ ? 'ry' : 'ly'] -= z * .5 * e; P[L_ ? 'rz' : 'lz'] -= 1.5 * e; P[L_ ? 'er' : 'el'] += .35 * e; if (!fo) { P.wx += z * .35 * e; P.wy += z * .25 * e; }
      P.l0 += .55 * z * e; P.l1 -= .55 * z * e; P.kl -= (z > 0 ? .75 : .15) * e; P.kr -= (z > 0 ? .15 : .75) * e; if (c3) { const u = cl(A / .24, 0, 1); q.a = p.a + z * 6.2832 * (1 - (1 - u) ** 2.4); q.la = q.a; P.kl -= .5 * e; } K = 1150; D = 43;
    }
    if (v.ld > 0 && !(v.lp > 0)) { v.ld -= dt; const e = cl(v.ld / .22, 0, 1); P.up -= .3 * e; P.kl -= 1.1 * e; P.kr -= .8 * e; P.l0 += .6 * e; P.l1 -= .2 * e; P.tp -= .4 * e; P.lz -= .6 * e; }   // мягко приземлилась
    v.fan = (v.fan || 0) + cl((open - (v.fan || 0)) * 1.6, -5.5 * dt, 20 * dt); q.fan = cl(v.fan, 0, 1);
    // хвост: волна от основания к кончику, отстаёт на поворотах, на бегу вытянут
    const da = Math.atan2(S(p.a - (v.pa8 ?? p.a)), C(p.a - (v.pa8 ?? p.a))); v.pa8 = p.a; v.tl = cl((v.tl || 0) + da * .9, -1.1, 1.1); v.tl *= Math.exp(-dt * 6); const hot = A < .5 || p.mid ? 1 : 0; q.tail = []; for (let i = 0; i < 4; i++) { const w_ = t * (hot ? 9 : 2.1) - i * .85; q.tail.push(S(t * 1.3 - i * .6) * .09 - .3 * R_ * (i < 2 ? 1 : .8), S(w_) * (.14 + i * .13) * (hot ? 1.3 : 1) + v.tl * (.35 + i * .2)); }
  }
  if (h === 'nut' && A < .36 && !p.shield) { const e = A < .11 ? 1 : cl(1 - (A - .11) / .2, 0, 1); P.tw = -sw * .85 * e; P[sw > 0 ? 'er' : 'el'] = .62 - .78 * e; P[sw > 0 ? 'rz' : 'lz'] = .22 * e; P[sw > 0 ? 'ry' : 'ly'] = sw * .85 * e; P[sw > 0 ? 'el' : 'er'] = .62 + .35 * e; P.tp -= .13 * e; P.hy = sw * .5 * e; P.l0 -= sw * .3 * e; P.l1 += sw * .3 * e; q.x += C(p.a) * .16 * e; q.z += S(p.a) * .16 * e; K = 900; D = 38; }
  if (h === 'matr' && A < .4) { const e = A < .08 ? 1 : cl(1 - (A - .08) / .3, 0, 1); P.lz = P.rz = .55 * e; P.el = P.er = -.35 * e; P.ly = .3 * e; P.ry = -.3 * e; P.tp -= .3 * e; P.l0 += .5 * e; P.l1 -= .4 * e; P.kl -= .3 * e; P.hz = .2 * e; K = 780; D = 34; }   // толкает шар
  if (h === 'kramp' && A < .5) { const e = A < .18 ? 1 : cl(1 - (A - .18) / .3, 0, 1), y = A > .18 ? Math.sin((A - .18) * 26) * .12 * e : 0; P.tw = .85 * e - (A > .18 ? .55 * e : 0); P.rz = .14 * e + y; P.ry = .35 * e; P.er = -.15 * e + (A > .18 ? .5 * e : 0); P.lz += .5 * e; P.el += .4 * e; P.ly = -.4 * e; P.tp -= .15 * e; P.hy = -.6 * e; K = 520; D = 27; } else if (h === 'kramp' && !p.use && !p.mg) { P.tw -= .28; P.rz += .16; P.er += .3; P.el += .25; P.hy += .25; }
  if (h === 'sneg') { if (me && G.L.rl > 0) { const r = G.L.rl, z = S(r * 7); P.rz = -.28; P.lz = -.45 + z * .25; P.ly = .4 + z * .3; P.el = .35; P.hz = -.25; P.wx = .5; } else if (A < .25) { P.tp += .05; P.l0 += .16; P.l1 -= .2; P.kl -= .2; P.hz -= .05; K = 420; D = 24; } }
  if (h === 'samo' && A < .16) { P.tp += .09; P.l0 += .2; P.l1 -= .24; P.kl -= .24; P.rz += S(t * 46) * .02; P.lz += S(t * 46) * .02; P.tr += S(t * 31) * .012; }
  // действия
  if (p.mg) { P.rz = P.lz = .12; P.el = P.er = .1; P.tp = A < .09 ? .1 + S(t * 60) * .03 : .02; P.l0 = .18; P.l1 = -.22; P.kl = -.25; K = 420; }
  if (p.use) { const u = G.use?.k, z = S(t * 15); if (me && (u === 'stall' || u === 'lever')) { P.lz = .35; P.el = -.2 + z * .1; P.tp = -.12; P.hz = .1; } else { P.rz = .3 + z * .8; P.er = .4 + z * .6; P.lz = .1; P.tp = -.2 + z * .1; P.hz = -.12; P.kl = P.kr = -.3; P.up = -.06; K = 480; D = 24; } }
  if (v.thr > 0) { v.thr -= dt; const e = env(1 - v.thr / .34); P.rz = -.35 + e * 1.5; P.lz = -.35 + e * 1.5; P.tw = e * .5; P.tp = -.22 + e * .25; K = 600; D = 30; }
  if (v.pick > 0) { v.pick -= dt; const e = env(1 - v.pick / .3); P.tp -= .5 * e; P.rz -= .5 * e; P.lz -= .5 * e; P.kl -= .6 * e; P.kr -= .6 * e; P.up -= .14 * e; K = 420; }
  if (p.shield) { P.el = P.er = 1.05; P.ly = .55; P.ry = -.55; P.tp = -.16; P.kl = P.kr = -.35; P.up = -.08; K = 360; }
  if (p.spin) { v.spin += dt * 21; q.a = p.a + v.spin; P.tw = P.hy = 0; P.tp = .06; P.rz = P.lz = .15; P.ry = -.35; P.er = P.el = -.1; P.l0 = .35; P.l1 = -.35; P.kl = P.kr = -.3; }
  if (v.wh > 0) { v.wh -= dt; v.spin += dt * 30; q.a = p.a + v.spin; P.lz = P.rz = .5; P.el = P.er = -.1; P.ly = -.9; P.ry = .9; P.up = .1; }
  if (v.ut > 0) { v.ut -= dt; const e = env(cl(1 - v.ut / .5, 0, 1) * .85 + .1); P.lz = P.rz = 1.35 * e; P.el = P.er = .5 * e; P.ly = .5 * e; P.ry = -.5 * e; P.tp = .2 * e; P.hz = .35 * e; P.up = .12 * e; K = 420; D = 20; }
  if (me && G.L.dash > 0 || v.dsh > 0) { v.dsh -= dt; P.tp = -.42 * f; P.tr = .3 * side; P.l0 = .8; P.l1 = -.8; P.kl = -.7; P.kr = -.7; P.up = -.1; K = 520; }
  if (v.drink > 0) { P.rz = 1.25; P.er = 1.1; P.ry = -.5; P.tp = .12; P.hz = .28 + S(t * 9) * .05; P.lz = .1; K = 260; }
  if (q.up_) { P.lz = P.rz = 2.1; P.el = P.er = .5; P.ly = .25; P.ry = -.25; P.wz = 0; K = 300; }
  // пружины
  const X = v.X ??= Object.fromEntries(CH.map(k => [k, [0, 0]])); if (v.kick) { X.rz[1] += v.kick * 2.6; X.lz[1] += v.kick * 2.4; X.tp[1] += v.kick * 1.3; X.er[1] += v.kick * 1.6; X.el[1] += v.kick * 1.6; X.hz[1] += v.kick * .8; v.kick = 0; } if (v.flin) { X.tp[1] += 5; X.hz[1] += 7; X.tw[1] += (Math.random() - .5) * 9; X.rz[1] += 3; X.lz[1] += 4; v.flin = 0; }
  const n = Math.max(1, Math.ceil(dt / .012)), d = dt / n; for (const k of CH) { const s = X[k], leg = k === 'l0' || k === 'l1' || k === 'kl' || k === 'kr'; if (leg) { s[0] += (P[k] - s[0]) * Math.min(1, dt * 22); continue; } for (let i = 0; i < n; i++) { s[1] += ((P[k] - s[0]) * K - s[1] * D) * d; s[0] += s[1] * d; } s[0] = cl(s[0], -2.4, 2.4); }
  const x = k => X[k][0]; q.tw = x('tw'); q.tp = x('tp'); q.tr = x('tr'); q.h = [x('hx'), x('hy'), x('hz')]; q.aL = [x('lx'), x('ly'), x('lz')]; q.aR = [x('rx'), x('ry'), x('rz')]; q.w = [x('wx'), x('wy'), x('wz')]; q.el = x('el'); q.er = x('er'); q.l = [x('l0'), x('l1')]; q.kl = x('kl'); q.kr = x('kr'); q.bob = x('up');
}
// враги проще, но с теми же коленями и замахами
export function walk(q, v, mv, k = .9) { const w = S(v.ph), c = C(v.ph); q.l = [w * k * mv, -w * k * mv]; q.kl = -(mx(0, c) * 1.3 + .12) * mv; q.kr = -(mx(0, -c) * 1.3 + .12) * mv; return w; }
export function elf(q, e, v, wind, hit, mv, st, T) {
  const w = walk(q, v, mv, .95), t = T + e.id; q.bob = (.05 - Math.abs(w) * .09) * mv + S(t * 2.4) * .012 * (1 - mv); q.tp = -.2 * mv + st + S(t * 2.4) * .02; q.tr = w * .07 * mv + S(t * .8) * .06 * (1 - mv); q.h = [S(t * 1.3) * .08, S(t * .9) * .35 * (1 - mv), .1 * mv];
  const ov = 1 - Math.pow(1 - hit, 3); q.tw = wind * -1.0 + ov * 1.25 - w * .12 * mv; q.aR = [0, wind * -.8 + ov * 1.3, wind * 1.15 - ov * .3 + S(v.ph * 2) * .15 * mv]; q.er = .35 + wind * .8 - ov * .5; q.aL = [0, -.1, .15 + w * .45 * mv + wind * .4]; q.el = .5 + .25 * mv; q.w = [0, 0, wind * .5];
  if (e.st === 9) { const k = cl(v.stT / .62, 0, 1); q.aL = [0, .15, .9 + k * .5]; q.aR = [0, -.15, .9 + k * .5]; q.el = q.er = .1; q.l = [.9 - k * 1.2, .5 - k * 1.2]; q.kl = q.kr = -1.1 + k * .5; q.tp = -.35 + k * .4; q.tw = 0; q.fallX = 0; }   // прыжок
  if (e.st === 7) { v.bang = mx(0, (v.bang || 0) - q.dt * 3.2); const g = v.bang, sway = S(t * 4.2); q.aL = [0, .1, 1.55]; q.el = .25; q.aR = g > .55 ? [0, -.5, 2.0] : g > 0 ? [0, .2, .55] : [0, -.1, 1.5]; q.er = g > .55 ? .9 : g > 0 ? -.1 : .25; q.l = [.45 + S(t * 7) * .45, .45 - S(t * 7) * .45]; q.kl = -.8 - S(t * 7) * .3; q.kr = -.8 + S(t * 7) * .3; q.tr = sway * .14; q.tp = .1 - (g > 0 && g < .55 ? .25 : 0); q.tw = g > .55 ? -.5 : g > 0 ? .5 : 0; q.h = [sway * .15, 0, .3]; }   // висит на борту и бьёт
  if (e.st === 10) { const k = cl(v.stT / .46, 0, 1); q.aL = q.aR = [0, 0, 1.4 - k * 2]; q.el = q.er = .2; q.tp = -1.1 * env(k); q.l = [1.4 * env(k), .7 * env(k)]; q.kl = q.kr = -1.2 * env(k); q.tw = env(k) * .6; }   // перелезает
  if (e.st === 8) { const k = S(t * 16); q.aL = [0, -.6, 1.3 + k * .4]; q.aR = [0, .6, 1.3 - k * .4]; q.l = [k * .6, -k * .6]; q.kl = q.kr = -.6; q.tp = .15; }
  if (e.st === 4) { q.tr = S(t * 17) * .22; q.h = [S(t * 13) * .3, 0, 0]; q.aL = [0, -.5, .4]; q.aR = [0, .5, .4]; }
}
export function big(q, e, v, wind, hit, mv, st, T, shield) { const w = walk(q, v, mv, .62), t = T * .8 + e.id, ov = 1 - Math.pow(1 - hit, 3); q.bob = -Math.abs(w) * .08 * mv + S(t * 1.7) * .02 * (1 - mv); q.tr = w * .12 * mv + S(t * .7) * .05 * (1 - mv); q.tw = -w * .12 * mv + (shield ? wind * -.7 + ov * .9 : 0); q.tp = st + wind * .38 - ov * .7 + S(t * 1.7) * .025; q.h = [S(t) * .06, S(t * .6) * .25 * (1 - mv), wind * .2 - ov * .3]; q.aR = [0, 0, wind * 2.1 - ov * .9 + w * .2 * mv]; q.er = wind * .7 - ov * .3 + .1; q.aL = shield ? [0, S(t) * .05, .05] : [0, 0, wind * 2.1 - ov * .9 - w * .2 * mv]; q.el = shield ? 0 : wind * .7 - ov * .3 + .1; }
