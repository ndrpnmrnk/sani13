// Голоса героев. Каждый герой лежит одним файлом, реплики вырезаются по таблице vo.json.
// Правило тишины: у реплики есть важность, шанс и свой перерыв, а герой после фразы молчит несколько секунд.
import { TALK } from './vo_lines.js'; import { T, BOSS } from '../shared/data.js';
const BASE = import.meta.env.BASE_URL + 'assets/vo/', R = Math.random;
//        важность, шанс, перерыв этой реплики, сколько потом молчать, громкость
const K = {
  swing: [0, 1, 6, 0, .8], hurt: [1, .5, 5, 2, .9], streak: [2, .5, 30, 7], abl: [2, .5, 14, 5], ult: [5, 1, 3, 6], low: [3, 1, 70, 6], down: [5, 1, 4, 4], up: [4, 1, 4, 5], help: [3, .8, 12, 5],
  idle: [1, 1, 40, 8, .85], ride: [3, .8, 40, 8], task: [3, .7, 25, 8], done: [3, .85, 12, 8], fail: [3, .9, 12, 8], buy: [2, .6, 18, 6], boss: [4, 1, 30, 8], kill: [4, 1, 12, 8], stop: [3, .75, 40, 8], tree: [3, .55, 45, 8],
  win: [6, 1, 9, 20], over: [6, 1, 9, 20], hail: [2, .5, 150, 8], talk: [2, 1, 0, 6, .95],
};
const hash = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; return ((h ^ h >>> 15) >>> 0) / 4294967296; };
export class Vo {
  constructor(g) { this.g = g; this.t = 0; this.buf = {}; this.clear(); }
  clear() { this.H = {}; this.q = []; this.ks = {}; this.any = 0; this.sw = 0; this.still = 0; this.nextIdle = 22 + R() * 14; this.tk = null; this.kn = 0; }
  h(k) { return this.H[k] ||= { till: 0, quiet: 0, p: -1, cd: {}, last: {} }; }
  list() { return this.g.cur?.players || []; }
  has(k) { return !!this.ix?.[k]; }
  crew() { return this.list().filter(p => this.has(p.hero) && !p.down && !p.dead); }
  async index() { if (this.ip) return this.ip; return this.ip = fetch(BASE + 'vo.json').then(r => r.ok ? r.json() : {}).catch(() => ({})).then(j => this.ix = j); }
  load(k) { const A = this.g.au; if (!A.c || !this.ix?.[k] || this.buf[k]) return; this.buf[k] = 1; fetch(BASE + k + '.mp3?' + this.ix[k].v).then(r => r.arrayBuffer()).then(b => (window.OfflineAudioContext ? new OfflineAudioContext(1, 1, 24000) : A.c).decodeAudioData(b)).then(b => this.buf[k] = b).catch(() => { this.buf[k] = 0; this.ip2 = this.t; }); }
  // сказать: p игрок, k ключ, o: s зерно одинакового выбора у всех, d задержка
  say(p, k, o = {}) {
    if (!p || !this.has(p.hero) || this.g.au.vo <= 0) return 0; const c = K[k.split('_')[0]], r = o.s === undefined ? R() : hash(o.s), h = this.h(p.hero); if (k === 'swing' && this.t < this.sw) return 0; if (r > (k === 'swing' ? p.hero === 'sneg' ? .03 : .14 : c[1]) || this.t < (h.cd[k] || 0)) return 0;
    if (o.d) { h.cd[k] = this.t + o.d + .1; this.q.push([this.t + o.d, p.n, k, { ...o, d: 0, go: 1 }]); return 1; } return this.now(p, k, c, h, o);
  }
  now(p, k, c, h, o) {
    const L = o.tk !== undefined ? this.ix[p.hero].talk?.[o.tk] : this.ix[p.hero].s[k], B = this.buf[p.hero], A = this.g.au; if (!L || !B?.duration || A.c?.state !== 'running') return 0;
    if (this.t < h.till && !(c[0] > h.p + 1)) return 0; if (c[0] < 4 && c[0] > 0 && !o.tk && this.t < h.quiet) return 0; if (c[0] > 0 && c[0] < 4 && o.tk === undefined && this.t < this.any) return 0; if (this.tk && c[0] >= 3 && o.tk === undefined) this.hush(); else if (this.tk && c[0] > 0 && c[0] < 3 && o.tk === undefined) return 0;
    let i = o.tk !== undefined ? hash(o.tk + this.g.seed) * L.length | 0 : o.s !== undefined ? hash(o.s + 'i') * L.length | 0 : R() * L.length | 0; if (o.tk === undefined && L.length > 1 && i === h.last[k]) i = (i + 1) % L.length; h.last[k] = i; const [t0, d] = L[i];
    this.cut(h); const x = A.c, s = x.createBufferSource(), G = x.createGain(), mine = p.n === this.g.mn, q = mine ? p : this.list().find(v => v.n === p.n) || p, dx = q.x - this.g.L.x, far = mine ? 1 : Math.max(.4, 1 - Math.hypot(dx, q.z - this.g.L.z) / 45) * .88, pn = x.createStereoPanner?.(); s.buffer = B; G.gain.value = (c[4] || 1) * far; s.connect(G); if (pn && !mine) { pn.pan.value = Math.max(-.6, Math.min(.6, dx / 24)); G.connect(pn); pn.connect(A.V); } else G.connect(A.V); s.start(0, t0, d);
    h.src = s; h.gn = G; h.p = c[0]; h.till = this.t + d; h.cd[k] = this.t + (k === 'swing' && p.hero === 'sneg' ? 9 : c[2]); if (k === 'swing') this.sw = this.t + 2.6; if (c[0] > 0) { h.quiet = this.t + d + c[3]; this.any = this.t + d + (c[0] > 1 ? 1.2 : .3); } this.said = (this.said || 0) + 1; if (this.log) this.log.push([+this.t.toFixed(1), p.hero, k, i]); return d;
  }
  cut(h) { if (h.src && this.t < h.till) { const c = this.g.au.c; h.gn.gain.setTargetAtTime(0, c.currentTime, .03); h.src.stop(c.currentTime + .15); } h.src = null; h.till = 0; }
  hush() { if (!this.tk) return; for (const [k] of TALK[this.tk.i]) this.cut(this.h(k)); this.tk = null; }
  // командная реплика: говорит один, у всех в комнате один и тот же
  one(k, o = {}) { const C = this.crew().sort((a, b) => a.n - b.n); if (!C.length) return 0; const s = [this.g.seed, this.g.roster?.ni, k, o.s || ''].join(); return this.say(C[hash(s + 'w') * C.length | 0], k, { ...o, s }); }
  talk(s) { const C = this.crew(), on = new Set(C.map(p => p.hero)), D = TALK.map((d, i) => i).filter(i => TALK[i].every(([k]) => on.has(k)) && !(this.used ||= []).includes(i)); if (!D.length) { if (this.used?.length) this.used = this.used.slice(Math.ceil(this.used.length / 2)); return 0; } if (this.tk || this.t < this.any) return 0; const i = D[hash(s) * D.length | 0]; this.used.push(i); this.tk = { i, j: 0, at: this.t }; return 1; }
  get calm() { const g = this.g; return !g.cut && g.phase !== 'boss' && !(g.last?.en || []).some(e => !BOSS[e.t]?.pet && Math.abs(e.x - g.L.x) < 26); }
  ev(m) {
    const g = this.g; if (g.mode !== 'play' || !this.ix) return; const p = m.n >= 0 ? this.list().find(q => q.n === m.n) : null, s = m.x !== undefined ? `${m.t}${m.x}${m.z}` : undefined, tut = g.phase === 'tut';
    switch (m.t) {
      case 'atk': if (p) this.say(p, 'swing'); break;
      case 'abl': this.say(p, 'abl', { s }); break; case 'ult': this.say(p, 'ult', { s }); break;
      case 'hurt': if (p) { if (p.hp <= 1 && !p.down) this.say(p, 'low', { d: .3 }); else this.say(p, 'hurt'); } break;
      case 'down': this.say(p, 'down', { d: .25 }); break;
      case 'rise': if (p) { const q = this.crew().filter(v => v.n !== p.n).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; if (q && Math.hypot(q.x - p.x, q.z - p.z) < 5 && R() < .5) this.say(q, 'help'); else this.say(p, 'up', { d: .3 }); } break;
      case 'kill': if (BOSS[m.k] || m.k === T.vagon) { this.one('kill', { d: 2.4, s: m.k }); break; } if (m.n >= 0) this.kill(m.n); break; case 'minid': this.one('kill', { d: 1.6, s: m.k }); break;
      case 'bought': if (m.k !== 'heal') this.say(p, 'buy', { d: .5 }); break;
      case 'miss': if (tut) break; if (m.st === 0) this.one('task', { d: 1.4, s: m.k }); else if (m.st === 9) this.one('done', { d: .9, s: m.k }); break; case 'missfail': this.one('fail', { d: .9, s: m.k }); break;
      case 'objdone': if (!tut) this.one('done', { d: 1.1, s: 'o' }); break;
      case 'ride': if (tut) break; this.one('ride', { d: 1.2 }); this.plan(13, 'r'); break; case 'stop': if (!tut) this.one('task', { d: 1.6, s: 'st' }); break; case 'station': this.one('stop', { d: 1.6 }); this.plan(16, 's'); break;
      case 'boss': this.one('boss', { d: (m.d || 0) + .7, s: m.k }); break; case 'thit': if (R() < .12) this.one('tree', { s: Math.floor(this.t / 20) }); break;
      case 'win': case 'over': this.hush(); this.q = []; this.one(m.t, { d: 1.2 }); break;
    }
  }
  plan(d, k) { this.tp = [this.t + d, [this.g.seed, this.g.roster?.ni, k].join()]; }
  kill(n) { const a = (this.ks[n] ||= []); a.push(this.t); while (a[0] < this.t - 7) a.shift(); if (a.length > 6 && a[a.length - 7] > this.t - 2.6) this.say(this.list().find(p => p.n === n), 'streak'); if (a.length >= 16) { const o = this.list().find(p => p.n === n), C = this.crew().filter(p => p.n !== n), q = C[R() * C.length | 0]; if (o && q && this.t > (this.hl || 0)) { this.hl = this.t + 100; const k = 'hail_' + o.hero; this.say(q, this.ix[q.hero].s[k] && R() < .6 ? k : 'hail', { d: .8 }); } } }
  frame(dt) {
    const g = this.g, A = g.au; this.t += dt; if (!A.c || g.mode !== 'play') { if (this.said) { for (const k in this.H) this.cut(this.H[k]); this.clear(); this.said = 0; } return; } this.index(); if (!this.ix) return; if (this.t > (this.lt || 0)) { this.lt = this.t + 1; if (!(this.ip2 && this.t < this.ip2 + 20)) for (const p of this.list()) this.load(p.hero); }
    for (let i = this.q.length; i--;) if (this.t >= this.q[i][0]) { const [, n, k, o] = this.q.splice(i, 1)[0], p = this.list().find(v => v.n === n); if (p && (k === 'down') === !!p.down || p && k === 'over') this.now(p, k, K[k.split('_')[0]], this.h(p.hero), o); }
    if (this.tk) { const D = TALK[this.tk.i]; if (!this.calm) this.hush(); else if (this.t >= this.tk.at) { const [k] = D[this.tk.j], p = this.crew().find(v => v.hero === k), d = p && this.now(p, 'talk', K.talk, this.h(k), { tk: `${this.tk.i}_${this.tk.j}` }); if (!d) this.tk = null; else { this.tk.at = this.t + d + .28; this.still = 0; if (++this.tk.j >= D.length) this.tk = null; } } }
    if (this.tp && this.t > this.tp[0]) { if (this.calm && g.phase !== 'tut') this.talk(this.tp[1]); this.tp = null; }
    this.still = this.calm && g.phase !== 'tut' && !g.ui?.bk14 ? this.still + dt : Math.min(this.still, 8); if (this.still > this.nextIdle) { this.still = 0; this.nextIdle = 32 + R() * 24; const C = this.crew(); if (C.length > 1 && R() < .5 && this.talk('i' + Math.floor(this.t))) return; const me = C.find(p => p.n === g.mn) || C[R() * C.length | 0]; this.say(me, 'idle'); }
  }
}
