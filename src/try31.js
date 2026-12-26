// Арена 10.1: вешалка с масками внутри круга открывает тот же выбор героя, что и в хабе, а закрытых можно попробовать. Пока герой чужой, ворота закрыты решёткой: выйти можно только своим
import { Matrix4 } from 'three'; import { U } from './gfx.js'; import { mk } from './rig.js'; import { HEROES } from '../shared/data.js'; import { GT, RACK, LK31 } from '../shared/arena29.js';
const M = new Matrix4(), S = Math.sin;
export const GA31 = {
  rack31(o, L) {
    const B = this.g.B.are31, t = U.uTime.value; if (!B?.p?.vesh31) return; B.add('vesh31', mk(M, o + RACK.x, 0, RACK.z, 0, -RACK.a, 0, 1.08)); L.push([o + RACK.x + Math.cos(RACK.a) * 1.6, 3.2, RACK.z + Math.sin(RACK.a) * 1.6, 6.5, [2.3, 1.5, .7]]);
    const me = this.roster?.list?.find(p => p.n === this.mn), on = this.phase === 'lobby' && !!me?.tr31; LK31.on = on ? 1 : 0; const k = this.gt31 = (this.gt31 || 0) + ((on ? 1 : 0) - (this.gt31 || 0)) * Math.min(1, (this.dt || .016) * 7); if (k > .02) B.add('resh31', mk(M, o + GT.x, -2.9 * (1 - k), GT.z, 0, -Math.atan2(GT.n[1], GT.n[0]), S(t * 40) * .01 * k * (1 - k) * 4, 1.06));
  },
  evA31(m) { if (m.t !== 'try31') return false; const g = this.g, A9 = this.au, mine = m.n === this.mn, c = HEROES[m.h].color, col = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255 * 2.6 + .2); this.puff(m.x, m.z, 18, [.9, .94, 1.1]); this.spark(m.x, 1.4, m.z, 26, col); g.slash(m.x, m.z, 0, 3.2, 3.14, col, 1, .4, 1, .5); A9.play('dash', .8 * this.nr22(m.x)); A9.play('open', .5 * this.nr22(m.x)); if (mine) { if (m.b) A9.play('chain', .5); this.pv[m.n] && (this.pv[m.n].atk = 9); } return true; }
};
