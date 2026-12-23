// Звуки синтезируются в браузере. Музыка: свои аранжировки из assets_src/music, у темы спокойный слой и боевой.
export class Audio {
  constructor() { this.sfx = +(ls('sfx') ?? .8); this.mus = +(ls('mus3') ?? .3); this.last = {}; this.int = 0; this.step = 0; }
  get on() { return this.c?.state === 'running'; }
  init() {
    if (this.c) { if (!this.on) this.c.resume().catch(() => { }); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.m = c.createDynamicsCompressor(); this.m.threshold.value = -16; this.m.connect(c.destination); this.S = c.createGain(); this.S.gain.value = this.sfx; this.S.connect(this.m); this.M = c.createGain(); this.M.gain.value = this.mus ** 2; this.M.connect(c.destination);   // мимо компрессора: он сам поднимал громкость
    const n = c.sampleRate * 2, b = this.nb = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const rv = c.createBuffer(2, c.sampleRate * 1.6, c.sampleRate); for (let k = 0; k < 2; k++) { const q = rv.getChannelData(k); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3; } this.rv = c.createConvolver(); this.rv.buffer = rv; const rg = c.createGain(); rg.gain.value = .22; this.rv.connect(rg); rg.connect(this.S); this.rg2 = c.createGain(); this.rg2.gain.value = .5; this.rg2.connect(this.rv);
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 19000; this.lp.connect(this.M); this.bufs = new Map(); this.want && this.music(this.want, true);
    const w = c.createBufferSource(); w.buffer = b; w.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 420; f.Q.value = .7; const g = c.createGain(); g.gain.value = .05; w.connect(f); f.connect(g); g.connect(this.S); w.start(); const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = .11; lg.gain.value = 190; l.connect(lg); lg.connect(f.frequency); l.start();
  }
  vol(k, v) { this[k] = v; try { localStorage.setItem('sani_' + (k === 'mus' ? 'mus3' : k), v); } catch { } if (this.c) (k === 'sfx' ? this.S : this.M).gain.value = k === 'sfx' ? v : v * v; }
  env(g, t, a, p, d) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, p), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); }
  n(t, d, f0, f1, p, type = 'lowpass', q = 1, a = .002, out = this.S, wet) { const c = this.c, s = c.createBufferSource(); s.buffer = this.nb; const f = c.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + d); const g = c.createGain(); this.env(g, t, a, p, d); s.connect(f); f.connect(g); g.connect(out); if (wet) g.connect(this.rg2); s.start(t, Math.random() * 1.5); s.stop(t + a + d + .02); }
  o(t, d, f0, f1, p, type = 'sine', a = .003, out = this.S, wet) { const c = this.c, s = c.createOscillator(); s.type = type; s.frequency.setValueAtTime(f0, t); s.frequency.exponentialRampToValueAtTime(Math.max(18, f1), t + d); const g = c.createGain(); this.env(g, t, a, p, d); s.connect(g); g.connect(out); if (wet) g.connect(this.rg2); s.start(t); s.stop(t + a + d + .02); }
  play(k, v = 1) {
    if (!this.c || this.sfx <= 0 || v <= .02) return; const t = this.c.currentTime, gap = { shot: .045, splat: .035, chop: .05, clang: .06, pick: .04, thud: .07, feed: .04 }[k] || .03; if (t - (this.last[k] || 0) < gap) return; this.last[k] = t; const r = .92 + Math.random() * .16, n = (...a) => { a[4] *= v; this.n(t + a[0], ...a.slice(1)); }, o = (...a) => { a[4] *= v; this.o(t + a[0], ...a.slice(1)); };
    switch (k) {
      case 'swing': n(0, .16, 700 * r, 2600, .28, 'bandpass', 1.4, .03); break;
      case 'punch': n(0, .09, 1500, 300, .3, 'bandpass', 1); o(0, .1, 190 * r, 70, .35, 'square'); break;
      case 'chain': for (let i = 0; i < 5; i++) n(i * .022, .05, 3600 * r + i * 300, 2600, .16, 'bandpass', 7); n(0, .2, 900, 2200, .16, 'bandpass', 1, .04); break;
      case 'shot': n(0, .09, 5200, 500, .42, 'lowpass', .8, .001, this.S, 1); o(0, .07, 210 * r, 50, .4, 'triangle'); n(0, .02, 7000, 5000, .2, 'highpass'); break;
      case 'chop': n(0, .1, 2400 * r, 260, .5); o(0, .12, 150 * r, 45, .5); break;
      case 'splat': n(0, .2, 1700 * r, 160, .55, 'lowpass', 3); o(0, .16, 120 * r, 38, .55); n(.03, .17, 700, 2100, .16, 'bandpass', 5); for (let i = 0; i < 3; i++) n(.09 + Math.random() * .22, .05, 1100, 400, .13, 'bandpass', 5); break;
      case 'splat1': n(0, .12, 1900 * r, 200, .4, 'lowpass', 3); o(0, .08, 170, 60, .3); break;
      case 'limb': n(0, .16, 3200, 400, .5, 'bandpass', 1.5); n(.02, .3, 900, 120, .4); break;
      case 'shatter': for (let i = 0; i < 9; i++) o(Math.random() * .16, .25, 1800 + Math.random() * 3800, 1500, .07, 'triangle', .001, this.S, 1); n(0, .22, 7000, 2500, .32, 'highpass'); break;
      case 'boom': n(0, .9, 1500, 45, 1, 'lowpass', 1, .002, this.S, 1); o(0, .7, 95, 24, 1); n(0, .06, 6000, 2000, .5, 'highpass'); break;
      case 'thud': o(0, .28, 95 * r, 28, .75); n(0, .16, 600, 90, .45); break;
      case 'clang': for (const f of [523, 1240, 2130]) o(0, .3, f * r, f * .98, .1, 'square', .001, this.S, 1); n(0, .04, 5000, 2500, .22, 'highpass'); break;
      case 'pick': o(0, .09, 640 * r, 960, .16, 'triangle'); break;
      case 'feed': n(0, .32, 260, 1500, .42, 'lowpass', 2, .05); o(0, .2, 80, 130, .3); break;
      case 'steal': for (let i = 0; i < 4; i++) o(i * .06, .07, 1300 - i * 130, 900, .13, 'square'); break;
      case 'hurt': o(0, .22, 230, 70, .4, 'sawtooth'); n(0, .16, 1100, 160, .5); break;
      case 'down': o(0, .8, 240, 45, .4, 'sawtooth', .01, this.S, 1); break;
      case 'comet': n(0, 1.25, 5200, 500, .4, 'bandpass', 1.2, .3, this.S, 1); o(0, 1.25, 1500, 170, .16, 'sawtooth', .2); break;
      case 'dock8': for (const f of [180, 410, 980]) o(0, .5, f, f * .9, .2, 'square', .002, this.S, 1); n(0, .3, 1800, 120, .8); o(0, .4, 80, 28, .9); break;
      case 'switch8': n(0, .05, 3000, 900, .5, 'bandpass', 2); o(.04, .9, 58, 116, .3, 'sawtooth', .1); [523, 659, 784, 1047].forEach((f, i) => o(.15 + i * .1, .5, f, f, .1, 'triangle', .01, this.S, 1)); break;
      case 'relic': [392, 523, 659, 784, 1047, 1319].forEach((f, i) => o(i * .09, .8, f, f, .13, 'triangle', .008, this.S, 1)); n(.5, .8, 7000, 9000, .06, 'highpass', 1, .1, this.S, 1); break;
      case 'snow8': n(0, .2, 1500 * r, 700, .4, 'bandpass', 1.3, .02); break;
      case 'hiss8': n(0, .8, 5200, 1800, .3, 'highpass', .8, .02, this.S, 1); break;
      case 'garl8': [784, 988, 1175].forEach((f, i) => o(i * .05, .5, f, f, .08, 'sine', .004, this.S, 1)); break;
      case 'chirp8': for (let i = 0; i < 4; i++) o(i * .07, .07, 2300 * r + (i % 2) * 700, 3100 * r, .09, 'square', .004); break;
      case 'dive8': n(0, .5, 900, 3600, .26, 'bandpass', 2.5, .1); o(0, .45, 1900, 700, .08, 'sawtooth', .05); break;
      case 'prop8': for (let i = 0; i < 9; i++) n(i * .09, .08, 240, 140, .3, 'lowpass', 2, .01); break;
      case 'drop8': o(0, .9, 1500, 420, .1, 'sine', .04); break;
      case 'fuse8': n(0, .85, 3800, 7600, .3, 'highpass', 1.2, .05); o(0, .8, 380, 1250, .07, 'square', .05); break;
      case 'talk8': for (let i = 0; i < 6; i++) o(i * .075 + Math.random() * .02, .07, 150 + Math.random() * 90, 130 + Math.random() * 70, .13, 'triangle', .01); break;
      case 'rise': [392, 523, 659, 784].forEach((f, i) => o(i * .07, .4, f, f, .15, 'triangle', .005, this.S, 1)); break;
      case 'lose': [330, 311, 247, 165].forEach((f, i) => o(i * .28, .8, f, f * .98, .22, 'sawtooth', .02, this.S, 1)); break;
      case 'dash': n(0, .18, 500, 3000, .24, 'bandpass', .8, .02); break;
      case 'reload': n(0, .03, 3200, 2000, .3, 'bandpass', 4); n(.45, .03, 2200, 1500, .3, 'bandpass', 4); n(1.15, .05, 3600, 1800, .4, 'bandpass', 4); break;
      case 'wake': o(0, .28, 90, 330, .3, 'sawtooth'); n(0, .2, 1200, 3200, .2, 'bandpass', 3); break;
      case 'growl': o(0, .5, 74, 104, .3, 'sawtooth', .08); o(0, .5, 77, 100, .2, 'square', .08); break;
      case 'charge': n(0, .7, 300, 1400, .4, 'bandpass', 1, .08); o(0, .6, 60, 160, .3, 'sawtooth'); break;
      case 'whistle': for (const f of [466, 587, 698]) o(0, .9, f * .985, f, .09, 'triangle', .07, this.S, 1); n(0, .8, 2600, 2300, .08, 'bandpass', 2, .06); break;
      case 'boss': for (const f of [55, 82.4, 116.5]) o(0, 2, f, f * .97, .28, 'sawtooth', .03, this.S, 1); n(0, 1.3, 500, 50, .6, 'lowpass', 1, .002, this.S, 1); break;
      case 'ult': o(0, .7, 110, 440, .3, 'sawtooth', .02, this.S, 1); n(0, .6, 400, 5000, .28, 'bandpass', 1, .05); break;
      case 'abl_klaus': n(0, 1.1, 500, 1300, .34, 'bandpass', 2, .1); break; case 'abl_sneg': n(0, .7, 5000, 1300, .34, 'bandpass', 1, .01, this.S, 1); [1568, 1865, 2349].forEach((f, i) => o(i * .05, .6, f, f, .08, 'sine', .003, this.S, 1)); break;
      case 'abl_nut': [196, 294, 392].forEach(f => o(0, .5, f, f, .16, 'square', .005, this.S, 1)); break; case 'abl_kramp': for (let i = 0; i < 9; i++) n(i * .028, .06, 2600 + Math.random() * 1700, 2100, .22, 'bandpass', 7); o(0, .3, 140, 60, .3, 'sawtooth'); break;
      case 'hammer': n(0, .05, 2600 * r, 900, .4, 'bandpass', 2); o(0, .07, 330 * r, 150, .3, 'triangle'); break; case 'wood': n(0, .09, 900 * r, 260, .4, 'bandpass', 1.5); o(0, .08, 160 * r, 80, .3); break; case 'crack': n(0, .22, 2400, 300, .6, 'bandpass', 1); for (let i = 0; i < 5; i++) n(.02 + Math.random() * .16, .04, 3200, 1200, .3, 'bandpass', 3); o(0, .2, 120, 45, .5); break;
      case 'fixed': [330, 440, 587].forEach((f, i) => o(i * .05, .16, f, f, .16, 'triangle', .003, this.S, 1)); break; case 'coin': o(0, .06, 1500 * r, 1900, .1, 'triangle'); break; case 'bell': for (const f of [784, 1568, 2350]) o(0, 1.3, f, f * .995, .13, 'sine', .002, this.S, 1); break; case 'steam': n(0, .3, 5000, 2200, .34, 'bandpass', .7, .02); break; case 'brake': n(0, 1.4, 3400, 1500, .16, 'bandpass', 9, .1); n(0, 1.1, 700, 120, .3, 'lowpass', 1, .1); break; case 'shell': o(0, .1, 700, 200, .4, 'triangle'); n(0, .2, 2600, 500, .5, 'bandpass', 1.4); o(.08, .25, 420, 640, .2, 'triangle', .003, this.S, 1); break;
      case 'abl_samo': n(0, .5, 1200, 4200, .3, 'bandpass', 1, .04); [392, 494].forEach((f, i) => o(i * .08, .3, f, f, .13, 'square', .005, this.S, 1)); break; case 'abl_matr': n(0, .45, 700, 2600, .34, 'bandpass', 2, .04); break; case 'box': for (let i = 0; i < 6; i++) o(i * .09, .1, 300 + i * 70, 320 + i * 70, .13, 'square'); break; case 'open': [523, 659, 784, 1047, 1319].forEach((f, i) => o(i * .06, .7, f, f, .15, 'triangle', .004, this.S, 1)); n(0, .5, 6000, 2000, .25, 'highpass'); break;
      case 'organ': { const q = [523, 587, 659, 784, 880][this.og = ((this.og ?? -1) + 1) % 5]; o(0, .22, q, q, .11, 'square', .008, this.S, .5); o(0, .26, q * 2, q * 2, .05, 'triangle', .01, this.S, .6); o(.02, .2, q / 2, q / 2, .09, 'sawtooth', .02); break; }
      case 'mortar': n(0, .22, 900, 160, .5, 'lowpass', 1); o(0, .16, 190, 62, .4, 'sine'); n(.03, .5, 3200, 5200, .12, 'bandpass', 3, .05); break; case 'fire': n(0, .34, 900, 520, .42, 'lowpass', .8, .05); n(0, .3, 4200, 2600, .12, 'bandpass', .8, .04); break;
      case 'abl_sharm': [523, 659, 784, 1047, 784, 659].forEach((f, i) => o(i * .13, .3, f, f, .12, 'square', .01, this.S, .8)); break; case 'abl_piro': n(0, .3, 1500, 4200, .3, 'bandpass', 2, .03); o(0, .12, 240, 90, .3, 'sine'); break;
      case 'fan': n(0, .11, 2600 * r, 6200, .3, 'bandpass', 1.6, .012); n(.05, .05, 7200, 5200, .13, 'highpass', 1); break; case 'claw': for (let i = 0; i < 3; i++) n(i * .018, .06, 3400 + i * 700, 1700, .24, 'bandpass', 3); break; case 'meow': o(0, .13, 520, 980, .13, 'sawtooth', .02); o(.12, .24, 980, 560, .12, 'sawtooth', .01, this.S, .6); n(0, .26, 900, 3400, .22, 'bandpass', 1.4, .05); break; case 'abl_murka': n(0, .42, 1700, 5200, .32, 'bandpass', 2.4, .04); n(.1, .3, 5200, 2200, .14, 'bandpass', 5); o(0, .1, 1300, 1900, .07, 'triangle'); break; case 'gong': for (const [f, q] of [[98, .5], [196, .3], [294, .2], [523, .12], [661, .07]]) o(0, 2.2, f, f * .996, q, 'sine', .004, this.S, 1); n(0, .08, 2400, 700, .3, 'bandpass', 2); break; case 'tick': n(0, .03, 3600, 2400, .4, 'bandpass', 6); o(0, .05, 1300, 700, .13, 'square'); n(.09, .03, 2400, 1500, .24, 'bandpass', 6); break; case 'cuckoo': o(0, .22, 784, 770, .22, 'triangle', .02, this.S, 1); o(.3, .3, 622, 610, .22, 'triangle', .02, this.S, 1); break; case 'beng': n(0, 1.3, 7000, 4200, .4, 'highpass', 1, .01); for (let i = 0; i < 12; i++) n(Math.random() * 1.1, .03, 6000, 3000, .3, 'bandpass', 4); break;
      case 'rozo': n(0, .1, 2300 * r, 5200, .26, 'bandpass', 1.4, .008); o(.01, .12, 2600 * r, 2300, .05, 'triangle', .002, this.S, .6); break; case 'glass9': for (let i = 0; i < 4; i++) o(Math.random() * .05, .14, 2600 + Math.random() * 2600, 2200, .07, 'triangle', .001, this.S, .7); n(0, .07, 6500, 3000, .2, 'highpass'); break;
      case 'kolb9': n(0, .3, 500, 1500, .4, 'bandpass', 1.6, .06); o(0, .18, 170 * r, 320, .22, 'triangle', .01); break; case 'kwhoo': n(0, .2, 420 * r, 820, .3, 'bandpass', 2.4, .07); break; case 'plop': o(0, .11, 300 * r, 90, .4); n(0, .07, 900, 240, .3, 'lowpass', 2); break; case 'puz': o(0, .34, 130 * r, 34, .9); n(0, .2, 700, 90, .6); o(.05, .2, 260, 120, .2, 'triangle'); break;
      case 'inhale': n(0, .4, 380, 2100, .42, 'bandpass', 2.2, .3); break;
      case 'burp': { let k = 0; for (let i = 0; i < 40; i++) { const u = i / 40, f = (112 - 58 * u) * (1 + .13 * Math.sin(i * 1.9) + (Math.random() - .5) * .14); o(k, .06, f, f * .82, (.62 - .28 * u) * (.75 + Math.random() * .4), 'sawtooth', .004, this.S, .5); o(k, .05, f * 2.02, f * 1.6, .16 * (1 - u), 'square', .004); k += .024 + .017 * u + Math.random() * .008; } n(0, 1.1, 520, 190, .55, 'bandpass', 2.6, .03, this.S, .6); n(.05, .9, 1150, 520, .22, 'bandpass', 5, .05); o(0, .5, 62, 26, .8); n(1.2, .12, 900, 240, .2, 'bandpass', 3); break; }
      case 'zap9': n(0, .12, 6200, 2200, .3, 'bandpass', 3, .001); o(0, .1, 1800 * r, 220, .16, 'sawtooth', .001); n(.04, .06, 7600, 5200, .16, 'highpass'); break;
      case 'ui': o(0, .06, 880, 660, .1, 'triangle'); break; case 'ok': o(0, .1, 523, 523, .13, 'triangle'); o(.07, .2, 784, 784, .13, 'triangle', .003, this.S, 1); break;
    }
  }
  train(v) { const c = this.c; if (!c || c.state !== 'running' || v < .3) return; const t = c.currentTime; if (t < (this.ch || 0)) return; this.ch = t + Math.max(.11, .95 / v); this.cb = ((this.cb || 0) + 1) % 4; this.n(t, .1, this.cb ? 620 : 900, 160, (this.cb ? .07 : .12), 'lowpass', 1, .008); if (this.cb % 2 === 0) this.o(t, .05, 78, 52, .1); }
  // ---- музыка: плавная смена тем, боевой слой по напряжению, приглушение в паузе
  async load(n) { const M = this.idx ||= await (await fetch(BASE + 'music.json')).json(); if (!M[n]) return null; if (this.bufs.has(n)) return this.bufs.get(n); const get = async f => this.c.decodeAudioData(await (await fetch(BASE + f + '.mp3')).arrayBuffer()), p = Promise.all([get('m_' + n), M[n].b ? get('m_' + n + '_b') : null]).then(b => ({ b, m: M[n] })); this.bufs.set(n, p); p.catch(() => this.bufs.delete(n)); for (const k of this.bufs.keys()) if (this.bufs.size > 5 && k !== n && k !== this.want && k !== this.cur?.n) this.bufs.delete(k); return p; }
  async music(n, force) {
    if (this.want === n && !force) return; this.want = n; if (!this.c) return; const c = this.c; let q; try { q = await this.load(n); } catch { setTimeout(() => { if (this.want === n) this.want = null; }, 3000); return; } if (!q || this.want !== n || this.cur?.n === n) return; const old = this.cur, t = c.currentTime + .06, fd = old ? 1.1 : .5;
    if (old) { old.g.gain.cancelScheduledValues(t); old.g.gain.setTargetAtTime(0, t, fd / 3); for (const s of old.s) s.stop(t + fd * 2); } const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(1, t + (old ? .25 : 0), fd / 3); g.connect(this.lp); const gb = c.createGain(), ga = c.createGain(); gb.gain.value = 0; ga.connect(g); gb.connect(g);
    const s = q.b.map((b, i) => { if (!b) return null; const o = c.createBufferSource(); o.buffer = b; o.loop = n !== 'none'; o.loopStart = q.m.pre; o.loopEnd = q.m.pre + q.m.len; o.connect(i ? gb : ga); o.start(t, q.m.pre); return o; }).filter(Boolean); this.cur = { n, g, ga, gb, s, two: !!q.b[1] };
  }
  mix(k, mute) { const c = this.c, m = this.cur; if (!c) return; if (m?.two) { m.gb.gain.setTargetAtTime(Math.min(1, k * 1.15), c.currentTime, k > m.k ? .5 : 1.6); m.ga.gain.setTargetAtTime(1 - .28 * k, c.currentTime, .8); m.k = k; } this.lp.frequency.setTargetAtTime(mute ? 520 : 19000, c.currentTime, .18); }
}
const BASE = import.meta.env.BASE_URL + 'assets/';
function ls(k) { try { return localStorage.getItem('sani_' + k); } catch { return null; } }
