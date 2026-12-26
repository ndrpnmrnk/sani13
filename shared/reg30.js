// 10.0: дар края. Команда выбирает у стрелочницы, куда ехать после города; с въезда в этот край и до конца заезда действует его дар. Подмешивается в Sim.
import { route } from './route.js'; import { opt, REG } from './mest26.js';
export const RG30 = {
  // цена со скидкой фабрики
  pr30(c) { return this.rel.includes('r_zavod') ? Math.max(1, Math.round(c * .8)) : c; },
  // пустили дорогу наугад — бубенцов больше. Выбор есть только у команды со стрелочницей
  regGo30() { const k = opt(this.seed).r; this.dice30 = !k && this.team26().o.includes('str') ? 1 : 0; this.rg30 = 0; },
  reg30() {
    if (this.rg30 || this.phase !== 'ride') return; const k = REG[opt(this.seed).r]; if (!k) return; const b = route(this.seed).bio[1]; if (!b || this.train.S < b.s0) return;
    this.rg30 = 1; const r = 'r_' + k; if (this.rel.includes(r)) return; this.rel = [...this.rel, r]; if (r === 'r_ice') for (const p of this.act()) { p.maxhp = this.ST(p).hp; if (!p.down && !p.dead) p.hp = Math.min(p.maxhp, p.hp + 1); } this.ev({ t: 'reg30', k }); this.roster();
  },
};
