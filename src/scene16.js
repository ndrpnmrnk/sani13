// Сценки у дороги живут: костёр горит, каштаны дымят, у иглу светится вход, робот искрит, вокруг фонтана идёт пар
import { U } from './gfx.js';
const R = Math.random, S = Math.sin, C = Math.cos, rr = (a, b) => a + R() * (b - a);
export const SC16 = {
  scene16(p, x, L) {
    const g = this.g, P = g.parts, t = U.uTime.value, dt = this.dt, z = p.z, f = z < 0 ? 1 : -1, ca = C(p.a), sa = S(p.a), at = (u, v) => [x + u * ca + v * sa, z - u * sa * 1 + v * ca], steam = (u, y, v, n, s, c, a = .3) => { if (R() < dt * n) { const [X, Z] = at(u, v); P.add({ x: X + rr(-.1, .1), y, z: Z + rr(-.1, .1), vx: rr(.1, .5), vy: rr(.5, 1.1), vz: rr(-.1, .2), s, gs: s * 1.6, life: rr(1.2, 2.2), cell: 15, col: c, a, rot: R() * 6, vr: rr(-.5, .5), fin: .2 }); } }, lamp = (u, y, v, r, c, k = 1) => { const [X, Z] = at(u, v); L.push([X, y, Z, r, c.map(q => q * k)]); }, glow = (u, y, v, s, c, a) => { const [X, Z] = at(u, v); P.now({ x: X, y, z: Z, s, cell: 10, col: c, a, add: 1 }); }, fl = .85 + .1 * S(t * 11 + x) + .05 * S(t * 23);
    switch (p.k) {
      case 'c_kast': steam(-.35, 1.5, 0, 6, .22, [.5, .55, .7]); lamp(0, 1.9, .9, 6.5, [2.3, 1.25, .45], fl); glow(-.35, 1.5, 0, .7, [2.6, 1, .25], .35 * fl); break;
      case 'c_fount': lamp(0, 1.6, 1.8, 6.5, [.7, 1.2, 2.1]); if (R() < dt * 5) { const [X, Z] = at(rr(-1.2, 1.2), rr(-1.2, 1.2)); P.add({ x: X, y: rr(.7, 2.6), z: Z, vx: 0, vy: .1, vz: 0, s: .05, life: .9, cell: 10, col: [1.6, 2.4, 3], a: .9, add: 1 }); } break;
      case 'c_elka': lamp(0, 2.6, 1.2, 7, [1.9, 1.4, .6], .9 + .1 * S(t * 2 + x)); for (let i = 0; i < 5; i++) { const a = i * 2.4 + Math.floor(t * 1.5) * .9, h = 1.1 + i * .55, r = 1.05 * (1 - i / 6); glow(C(a) * r, h, S(a) * r, .34, [[2.8, .6, .4], [.6, 2.4, .8], [.7, 1.2, 3], [3, 2.1, .5]][i % 4], .55); } break;
      case 'c_tumba': lamp(0, 2.2, 1.4, 5.5, [1.9, 1.4, .7]); break; case 'c_sani': lamp(1.8, 1.7, .5, 5, [2, 1.3, .5], fl); break; case 'c_snow': lamp(.2, 1.6, 1.6, 4.5, [.9, 1, 1.3]); break;
      case 'f_kost': { const [X, Z] = at(0, 0); for (let i = 0; i < 3; i++) g.fire.jet(X + S(i * 2.1) * .16, .12, Z + C(i * 2.1) * .16, .05, 1, 0, .75 + .2 * S(t * 7 + i), .26, i + x * .01, 1.1); lamp(0, 1.2, 0, 9, [2.9, 1.45, .45], fl); steam(0, 1.2, 0, 4, .3, [.2, .19, .24], .28); if (R() < dt * 7) P.add({ x: X, y: .6, z: Z, vx: rr(-.5, .7), vy: rr(1.2, 2.6), vz: rr(-.4, .4), s: .045, life: rr(.8, 1.7), cell: 10, col: [3, 1.3, .3], a: 1, add: 1 }); break; }
      case 'f_sova': lamp(-1.05, 2.7, .7, 5.5, [2.1, 1.3, .45], fl); lamp(.8, .5, .9, 3.6, [.2, 1.5, 1.4], .8 + .2 * S(t * 1.3)); if ((t + x) % 5 > .22) glow(1.12, 3.63, .44, .22, [2.8, 2.1, .4], .5); break;
      case 'f_idol': lamp(0, .7, 1.1, 5, [2.3, 1.1, .35], fl); for (const u of [-.4, .1, .45]) glow(u, .3, .7, .22, [2.8, 1.4, .4], .55 * fl); break; case 'f_lisa': break;
      case 'i_iglu': lamp(0, .8, 2.6, 6.5, [2.7, 1.45, .5], fl); glow(0, .5, 1.9, 1.1, [2.4, 1.2, .35], .35); steam(0, 2.1, 0, 3, .25, [.45, .52, .7], .26); break;
      case 'i_korab': lamp(2.3, 1.9, .5, 6, [2.1, 1.3, .5], fl); lamp(-1.7, 2.1, .3, 5, [2.1, 1.3, .5], fl); break; case 'i_lunka': lamp(.95, .6, -.5, 5.5, [2.3, 1.35, .5], fl); break; case 'i_ping': break;
      case 'z_robot': lamp(0, 2.7, 1.3, 6, [2.1, 1.5, .5]); if ((t * .7 + x) % 3 < .3 && R() < dt * 60) { const [X, Z] = at(-.75, .1); P.add({ x: X, y: 1.9, z: Z, vx: rr(-2, .5), vy: rr(.5, 2.6), vz: rr(-.6, 1.6), s: .045, life: .5, cell: 10, col: [1.4, 2.2, 3.4], a: 1, add: 1, grav: 7 }); } break;
      case 'z_lenta': lamp(1.5, 1.7, 1, 5.5, [.6, 1.7, 1]); steam(2, 3.6, -.7, 7, .32, [.42, .46, .56], .34); break; case 'z_shest': lamp(0, 1.4, 1.2, 4.5, [1.8, 1, .45]); break;
      case 'p_popk': lamp(0, 1.9, .9, 6.5, [2.6, 1.7, .6]); steam(0, 1.8, 0, 3, .18, [.6, .56, .5], .25); if (R() < dt * 5) { const [X, Z] = at(rr(-.3, .3), .1); P.add({ x: X, y: 1.7, z: Z, vx: rr(-.6, .6), vy: rr(1.2, 2.2), vz: rr(0, .8), s: .06, life: 1, cell: 10, col: [1.7, 1.5, 1], a: 1, grav: 6 }); } break;
      // районы: окна домиков, печной дым, лампы лавок, гирлянды
      case 'h_dom1': case 'h_dom2': lamp(.05, 2, 3.1, 7.5, [2.4, 1.4, .5], fl); steam(1.2, 5.1, -.5, 3.4, .32, [.3, .31, .4], .34); break;
      case 'h_lavka1': lamp(0, 1.9, 1, 6, [2.3, 1.35, .5]); break; case 'h_lavka2': lamp(0, 1.9, 1, 6, [1.5, 1.6, 1.1]); break;
      case 'h_arkag': for (let i = 0; i < 5; i++) { const u = -2.6 + i * 1.3, y = 3.14 - .75 * C(u * .49); glow(u, y, .02, .42, [[2.8, .6, .4], [3, 2, .5], [.6, 2.4, .9], [.7, 1.2, 3]][i % 4], .34 + .26 * S(t * 2.2 + i * 1.7 + x)); } lamp(0, 2.2, .5, 5.5, [1.7, 1.2, .8]); break;
      case 'l_labaz': lamp(-.6, 2.7, 1.2, 5.5, [2.1, 1.25, .45], fl); break; case 'l_val': lamp(-1.4, .6, .5, 2, [.2, .8, .4], .7 + .3 * S(t * 1.2 + x)); break;
      case 'n_palat': lamp(.4, .9, 2.3, 6.5, [2.7, 1.45, .5], fl); break; case 'n_druza': lamp(0, 1.2, .9, 5.5, [.35, 1.1, 2], .85 + .15 * S(t * .9 + x)); if (R() < dt * 1.6) { const [X, Z] = at(rr(-1, 1), rr(-.4, .5)); P.add({ x: X, y: rr(.6, 2.6), z: Z, vx: 0, vy: .12, vz: 0, s: .06, life: 1.1, cell: 10, col: [1.3, 2.2, 3], a: .9, add: 1, fin: .4 }); } break;
      case 'k_pogr': lamp(-1.6, .9, 0, 5, [2, 1.6, .8]); break; case 'm_lebed': lamp(0, 1, 1.4, 6, [.6, 1.3, 2.2]); break; case 'm_led': lamp(0, 2, .8, 6, [2.2, 1.2, 1.1]); break; case 'h_budka': lamp(.1, 1.1, 1.1, 3.4, [1.4, .95, .5]); break;
      case 'r_tele': lamp(0, 1.6, .9, 5, [2.2, 1.5, .7]); break; case 'r_vent': steam(0, 1.9, 1, 9, .34, [.5, .54, .64], .34); break; case 'r_strel': lamp(0, 2.2, .7, 5, [2, 1.2, .5], .85 + .15 * S(t * 3 + x)); break; case 'r_shary': lamp(0, 1.5, 1.4, 5, [1.5, .9, .9]); break; case 'r_mash': lamp(1.3, .7, 0, 3.6, [1.8, 1.3, .6]); break; case 'r_led': lamp(0, 2.2, .8, 4.4, [1.3, .6, .8]); break;
      case 'p_konfa': lamp(0, 1.7, 1.4, 5.5, [2, .9, 1.3]); break; case 'p_kon': lamp(0, 1.2, 1.5, 6, [2, 1.4, .8]); break;
    }
  },
};
