import { Sim } from '../shared/sim.js'; import { RULES } from './rules.js';
export const SERVER = (window.SANI_CONFIG?.server || '').replace(/\/+$/, '');
const st = { get(k) { try { return localStorage.getItem('sani_' + k); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('sani_' + k) : localStorage.setItem('sani_' + k, v); } catch { } } }; export { st };
export class Local {   // одиночная игра: симуляция прямо во вкладке
  constructor(on, name, meta, o) { this.local = true; this.sim = new Sim((u, m) => queueMicrotask(() => { if (!this.off) on.json(m); }), o); this.on = on; const p = this.sim.join('me', name, '', meta); on.json({ t: 'welcome', n: p.n }); this.sim.roster(); let last = performance.now(), acc = 0; this.iv = setInterval(() => { const n = performance.now(); acc += Math.min(.25, (n - last) / 1000); last = n; if (this.paused) { acc = 0; return; } let k = 0; while (acc >= .05 && k++ < 5) { this.sim.tick(.05); acc -= .05; } if (k) on.bin(this.sim.snap()); }, 25); on.bin(this.sim.snap()); }
  send(m) { this.sim.msg('me', m); } close() { this.off = 1; clearInterval(this.iv); }
}
export class Remote {   // комната на сервере: пачки сообщений, контроль связи, возврат после обрыва
  constructor(on, code, create, name, meta) {
    this.on = on; this.code = code; this.name = name; this.meta = meta; this.sid = crypto.randomUUID().slice(0, 12); this.q = []; this.ping = 0; this.last = performance.now(); this.open(create); this.iv = setInterval(() => this.beat(), 500);
  }
  open(create) {
    const u = SERVER.replace(/^http/, 'ws') + '/room/' + this.code + '?v=' + RULES + (create ? '&new=1' : ''), w = this.w = new WebSocket(u); w.binaryType = 'arraybuffer'; let uid = st.get('uid'); if (!uid) { uid = crypto.randomUUID(); st.set('uid', uid); } this.last = performance.now();
    w.onopen = () => { if (this.w === w) w.send(JSON.stringify({ t: 'hello', uid, sid: this.sid, name: this.name, meta: this.meta, token: st.get('token') || '' })); };
    w.onmessage = e => { if (this.w !== w) return; this.last = performance.now(); if (typeof e.data !== 'string') { this.on.bin(e.data); return; } const m = JSON.parse(e.data); if (m.t === 'pong') { this.ping = Math.round(this.ping ? this.ping * .7 + (performance.now() - m.c) * .3 : performance.now() - m.c); return; } if (m.t === 'upd' || m.t === 'deny' && m.upd) this.on.update?.(m.t === 'upd'); if (m.t === 'upd') { this.done = true; clearInterval(this.iv); return; } if (m.t === 'deny') { this.bad = m.why; w.close(); return; } if (m.t === 'welcome') { if (this.ok) this.on.back?.(); this.ok = true; this.down = 0; this.on.net?.(null); } this.on.json(m); };
    w.onclose = () => { if (this.w === w) this.retry(); };
  }
  beat() { const n = performance.now(); if (this.done) return; if (this.w?.readyState === 1) { this.send({ t: 'ping', c: Math.round(n), k: this.ack || 0 }); if (n - this.last > 4000 && !document.hidden) { this.drop(); this.retry(); } } else if (this.w && n - this.last > 9000) { this.drop(); this.retry(); } }
  drop() { const w = this.w; this.w = null; if (w) { w.onclose = w.onmessage = w.onopen = null; try { w.close(); } catch { } } }
  retry() { if (this.done || this.tm) return; this.w = null; this.q.length = 0; const n = performance.now(); if (this.bad || !this.ok) { this.done = true; clearInterval(this.iv); this.on.lost(this.bad || 'Не удалось подключиться к комнате'); return; } this.down ||= n; if (n - this.down > 45000) { this.done = true; clearInterval(this.iv); this.on.lost('Связь с комнатой потеряна'); return; } this.on.net?.('Возвращаю связь'); this.tries = (this.tries || 0) + 1; this.tm = setTimeout(() => { this.tm = 0; if (!this.done) this.open(false); }, Math.min(2500, 200 * this.tries)); }
  send(m) { this.q.push(m); if (this.q.length === 1) queueMicrotask(() => this.flush()); }   // всё за кадр уходит одним сообщением
  flush() { const q = this.q.splice(0); if (q.length && this.w?.readyState === 1) this.w.send(JSON.stringify(q.length === 1 ? q[0] : q)); }
  close() { this.done = true; clearInterval(this.iv); clearTimeout(this.tm); const w = this.w; if (w) { w.onclose = w.onmessage = null; if (w.readyState === 1) w.send('{"t":"bye"}'); w.close(); } }
}
// ---------- Discord ----------
export function login() { const n = crypto.randomUUID(); try { sessionStorage.setItem('sani_nonce', n); } catch { } const ret = location.origin + location.pathname + (new URLSearchParams(location.search).get('room') ? '?room=' + encodeURIComponent(new URLSearchParams(location.search).get('room')) : ''); location.href = `${SERVER}/auth/login?n=${n}&ret=${encodeURIComponent(ret)}`; }
export function takeToken() { const h = new URLSearchParams(location.hash.slice(1)); const t = h.get('token'), n = h.get('n'), er = h.get('autherr'); if (!t && !er) return null; history.replaceState(null, '', location.pathname + location.search); let s = null; try { s = sessionStorage.getItem('sani_nonce'); sessionStorage.removeItem('sani_nonce'); } catch { } if (er || !s || s !== n) return { err: 'Вход через Discord не удался. Попробуйте ещё раз' }; st.set('token', t); return { ok: 1 }; }
export function whoami() { const t = st.get('token'); if (!t) return null; try { const p = JSON.parse(decodeURIComponent(escape(atob(t.split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))))); if (p.exp * 1000 < Date.now()) { st.set('token', null); return null; } return p; } catch { st.set('token', null); return null; } }
export const logout = () => st.set('token', null);
export async function serverInfo() { if (!SERVER) return null; try { const r = await fetch(SERVER + '/info', { signal: AbortSignal.timeout(6000) }); return await r.json(); } catch { return null; } }
