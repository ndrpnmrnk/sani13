// Что у кого висит и развевается. Числа в осях детали: x вперёд, y вверх, z вбок (0 — сустав). KIND — виды ткани и волос с общими свойствами:
// k — костей в нити, c — нитей по кругу, st — упругость от корня к краю, dr — внутреннее трение, ar — парусность, g — тяжесть, h — с чем сталкивается (1 ноги, 2 туловище, 4 голова), in — насколько можно прижать к телу
export const KIND = {
  cloth: { c: 12, k: 3, st: [520, 170, 75, 48], dr: 4.6, ar: 1.35, g: 10, h: 3, in: .74 },
  beard: { c: 5, k: 3, a: [-80, 80], st: [820, 300, 135], dr: 4.2, ar: 1.15, g: 8, h: 6, in: .97 },
  braid: { k: 6, st: [300, 105, 55, 34, 24, 18], dr: 2.4, ar: 1.3, g: 11, h: 2, in: .97 },
  tail: { k: 4, st: [420, 135, 62, 40], dr: 3, ar: 1.25, g: 10, h: 3, in: .92 },
  hair: { c: 6, k: 2, a: [60, 300], st: [620, 230], dr: 3.6, ar: 1.3, g: 6, h: 4, in: 1 },
  scarf: { k: 4, st: [230, 70, 34, 20], dr: 2, ar: 1.7, g: 11, h: 2, in: .97 },
  stiff: { k: 2, st: [1300, 520], dr: 4.5, ar: .8, g: 5, h: 0, in: 1 }
};
const between = (c, x0, x1, y0, y1) => c.m[0] >= x0 && c.m[0] <= x1 && c.m[1] >= y0 && c.m[1] <= y1;
// eye — насколько открыты глаза (как в face28.py): от этого зависит, докуда опускаются веки
// big — во сколько раз увеличить голову относительно сборки в Blender
// fix — подвинуть куски, которые выглядывают сквозь одежду: f выбирает кусок, m двигает его точку. Повторный запуск ничего не портит
// lite — доля треугольников, допустимая ошибка и доля для тени: лишние точки на гладких местах убираются, вид не меняется. keep — какие детали не трогать (цифры на рулетке)
// join — приклеить отдельную деталь к туловищу, чтобы её гнул общий расчёт. lid: 0 — своё веко, не трогать
const inn = (q, r, c = 1) => { const l = Math.hypot(q[0], q[2]), k = Math.min(1, r / (l || 1)); return [q[0] * (1 + (k - 1) * c), q[1], q[2] * (1 + (k - 1) * c)]; }, ss = (x, a, b) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const SPEC = {
  klaus: { cfg: { lr: .15, y1: .55 }, g: [{ p: 'torso', kind: 'cloth', y0: .06, c: 14 }, { p: 'head', kind: 'beard', y0: .15, f: c => c.t < 400 && c.d[1] > .2 && c.lo[1] < -.05 && c.m[0] > .08, o: [.02, 0] }] },
  sneg: { big: 1.15, eye: 0.68, cfg: { lr: .09 }, g: [{ p: 'torso', kind: 'cloth', y0: .2, k: 4 }, { p: 'head', kind: 'braid', root: [-.17, .2, .01], take: 1, f: c => c.m[0] < -.12 && c.t < 200 && c.hi[1] < .3 }, { p: 'head', kind: 'hair', mir: 1, take: 1, k: 3, st: [700, 250, 110], root: [.1, .33, .13], f: c => c.lo[2] > .05 && c.d[1] > .3 && c.t < 400 }] },
  samo: { cfg: { lr: .14, y1: .55 }, g: [{ p: 'torso', kind: 'cloth', y0: .05, c: 14, f: c => c.lo[0] > -.9 && c.hi[1] < .8 }, { p: 'head', kind: 'beard', y0: .06, c: 4, k: 2, a: [-60, 60], f: c => c.lo[1] < -.08 && c.d[1] > .15 && c.m[0] > .1 && c.t < 300 }, { p: 'head', kind: 'stiff', mir: 1, take: 1, root: [.31, .2, .03], f: c => c.m[2] > .1 && c.m[0] > .2 && c.d[2] > .25 && c.t < 400 }, { p: 'head', kind: 'stiff', mir: 1, take: 1, root: [0, .36, .22], st: [900, 330], f: c => c.lo[2] > .14 && c.d[1] > .3 && c.t < 200 }] },
  matr: { eye: 0.72, g: [{ p: 'head', kind: 'scarf', mir: 1, take: 1, k: 3, st: [420, 150, 70], root: [.25, -.07, .02], f: c => c.lo[1] < -.2 && c.t < 260 && c.m[2] > .02 }] },
  sharm: { eye: 0.58, cfg: { lr: .09 }, g: [{ p: 'torso', kind: 'scarf', take: 1, root: [-.09, .63, -.05], f: c => c.lo[1] > 0 && c.d[0] > .24 && c.d[0] < .36 && c.hi[2] < 0 && c.m[0] < -.2 }, { p: 'torso', kind: 'scarf', take: 1, root: [-.09, .63, .05], f: c => c.lo[1] > 0 && c.d[0] > .24 && c.d[0] < .36 && c.hi[2] > 0 && c.m[0] < -.2 }, { p: 'torso', kind: 'cloth', y0: .02, k: 4, c: 13, f: c => c.lo[1] < .02 }, { p: 'head', kind: 'tail', k: 3, h: 6, st: [800, 260, 120], take: 1, root: [.14, .07, 0], f: c => c.lo[1] < -.08 && c.t > 120 && c.t < 260 }, { p: 'head', kind: 'hair', y0: .24, f: c => c.m[0] < -.02 && c.hi[1] < .3 && c.lo[1] > -.05 && c.t < 260 }] },
  piro: { big: 1.16, eye: 0.72, cfg: { lr: .1 }, fix: [{ p: 'torso', f: c => c.t === 16 && c.m[0] < -.2 && c.lo[1] < .1, m: q => [q[0], Math.max(q[1], .045), q[2]] }], g: [{ p: 'torso', kind: 'cloth', y0: .05, k: 2, st: [360, 130], f: c => c.t > 60 || c.lo[1] > -.1 }, { p: 'head', kind: 'tail', h: 4, k: 4, st: [500, 170, 80, 45], take: 1, root: [-.08, .45, 0], f: c => c.lo[0] < -.38 && c.t > 200 }, { p: 'head', kind: 'hair', y0: .32, c: 8, f: c => c.t > 150 && c.t < 200 && c.hi[1] < .36 && c.m[0] < .1 }] },
  mihal: { eye: 0.5, cfg: { lr: .15, y1: .55 }, fix: [{ p: 'torso', f: c => c.t === 1316, m: q => inn(q, .385) }], g: [{ p: 'torso', kind: 'cloth', y0: .02, c: 14 }, { p: 'head', kind: 'beard', y0: .1, c: 7, a: [-88, 88], f: c => c.t < 600 && c.lo[1] < -.06 && c.d[1] > .15 && c.m[0] > .06 }, { p: 'head', kind: 'tail', h: 4, k: 4, st: [600, 190, 80, 42], take: 1, root: [0, .6, 0], path: [[-.05, .72, .1], [-.13, .7, .22], [-.21, .6, .31], [-.26, .46, .36]], only: q => q[1] > .5 || q[2] > .24 && q[1] > .38, f: c => c.d[1] > .4 && c.t < 1500 && c.lo[0] < -.25 && c.hi[2] > .34 || c.m[2] > .28 && c.m[0] < -.2 && c.m[1] > .4 && c.d[1] > .1 }] },
  princ: { eye: 0.44, cfg: { lr: .07 }, g: [{ p: 'head', kind: 'hair', y0: .27, k: 3, st: [700, 260, 130], c: 7, a: [80, 280], f: c => c.t > 230 && c.t < 270 && c.lo[1] < .08 }] },
  kramp: { cfg: { lr: .12, y1: .55 }, g: [{ p: 'torso', kind: 'cloth', y0: 0, k: 4, c: 13, f: c => c.hi[1] < .05 && c.d[1] > .2 }, { p: 'head', kind: 'tail', k: 3, h: 2, st: [700, 230, 110], take: 1, root: [.19, .02, 0], f: c => c.lo[1] < -.29 && c.t < 200 }, { p: 'head', kind: 'tail', k: 4, h: 2, st: [420, 130, 60, 34], take: 1, root: [.31, .02, 0], f: c => c.lo[1] < -.24 && c.t < 200 }] },
  murka: { cfg: { lr: .07 }, g: [{ p: 'torso', kind: 'tail', mir: 1, take: 1, k: 5, root: [-.09, .07, .09], f: c => c.lo[1] < -.55 && c.lo[2] > .01 }] },
  glob: { cfg: { lr: .09 }, g: [{ p: 'torso', kind: 'tail', mir: 1, take: 1, root: [-.13, .05, .1], f: c => c.lo[1] < -.55 && c.lo[2] > -.04 && c.m[2] > 0 }] },
  topt: { cfg: { lr: .2, y1: .8 }, fix: [{ p: 'torso', f: c => c.t === 100 || c.t === 64 || c.t === 932, m: q => inn(q, .47, ss(Math.abs(Math.atan2(q[2], q[0])), .62, .95)) }, { p: 'torso', f: c => c.t === 652, m: q => inn(q, .5) }], g: [{ p: 'torso', kind: 'cloth', y0: .32, c: 16, k: 3, f: c => c.t !== 1152 && c.lo[1] < 0 }] },
  luch: { eye: 0.64, stub: 2200, g: [] }, nut: { g: [] },
  // плащ Гвардейца: три полотнища. Сверху держатся за ранец и ключ, ниже свободны
  nut_o1: { cfg: { lr: .2, y1: .8 }, g: [-1, 0, 1].map(n => ({ p: 'torso', kind: 'tail', take: 1, k: 5, st: [1700, 520, 95, 48, 32], ar: 1, h: 3, root: [-.46, .86, n * .25], f: c => c.t === 172 && c.d[1] > 1.2 && Math.round(c.m[2] * 4) === n })) },
  // фалды Барона под рулеткой: тяжёлые, чтобы не залетали в колесо
  baron: { lid: 0, lite: [.5, .0035, .3], keep: ['koleso'], cfg: { lr: .2, y1: .85 }, join: [['faldy', 'torso']], g: [{ p: 'torso', kind: 'tail', mir: 1, take: 1, k: 4, st: [620, 240, 110, 70], ar: .75, g: 14, dr: 3.4, h: 3, root: [-.36, .36, .17], f: c => (c.t === 924 || c.t === 596) && c.hi[0] < -.2 && c.m[2] > 0 }] },
  // жители
  nmash: { cfg: { lr: .13, y1: .5 }, g: [{ p: 'torso', kind: 'cloth', y0: .05, k: 2, st: [360, 130] }, { p: 'head', kind: 'beard', y0: .11, f: c => c.lo[1] < -.1 && c.t < 420 }, { p: 'head', kind: 'stiff', mir: 1, take: 1, root: [.3, .27, .04], f: c => c.t > 900 && c.t < 960 && c.m[2] > .1 }] },
  nsad: { eye: 0.72, cfg: { lr: .1 }, g: [{ p: 'torso', kind: 'cloth', y0: .06, f: c => c.lo[1] < .03 }, { p: 'head', kind: 'braid', mir: 1, take: 1, st: [360, 130, 70, 45, 30, 22], root: [-.05, .15, .2], f: c => c.m[2] > .12 && c.hi[1] < .22 && (c.t === 182 || c.t === 144 || c.t === 90) }] },
  nstr: { eye: 0.66, cfg: { lr: .1 }, g: [{ p: 'torso', kind: 'cloth', y0: .1, k: 4 }, { p: 'head', kind: 'hair', y0: .28, k: 3, c: 10, a: [40, 320], st: [620, 210, 100], h: 6, f: c => (c.t === 260 || c.t === 452 || c.t === 692) }] },
  folk1: { cfg: { lr: .15 }, g: [{ p: 'torso', kind: 'cloth', y0: .05 }, { p: 'head', kind: 'beard', y0: .15, k: 4, c: 7, a: [-88, 88], st: [820, 280, 130, 80], f: c => c.t < 420 && c.lo[1] < -.2 }] },
  folk2: { eye: 0.6, cfg: { lr: .14 }, g: [{ p: 'torso', kind: 'cloth', y0: .11 }, { p: 'head', kind: 'stiff', root: [.17, .02, 0], take: 1, st: [600, 220], f: c => c.t > 200 && c.t < 215 }] },
  folk3: { eye: 0.78, cfg: { lr: .1 }, g: [{ p: 'torso', kind: 'cloth', y0: .04, k: 2, st: [360, 130] }, { p: 'head', kind: 'stiff', mir: 1, take: 1, root: [0, .36, .2], st: [900, 330], f: c => c.m[2] > .2 && c.t < 420 && c.d[1] > .25 }] }
};
