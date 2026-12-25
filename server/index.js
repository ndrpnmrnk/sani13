// Сервер комнат «Сани № 13»: Cloudflare Worker + Durable Object на бесплатном тарифе.
import { DurableObject } from 'cloudflare:workers';
import { VERS, LIST } from './vers/index.js'; import { freeze, thaw } from './pack.js';
const enc = new TextEncoder(), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const key = s => crypto.subtle.importKey('raw', enc.encode(s), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
async function sign(o, s) { const p = b64(enc.encode(JSON.stringify(o))); return p + '.' + b64(await crypto.subtle.sign('HMAC', await key(s), enc.encode(p))); }
async function verify(t, s) { try { const [p, q] = String(t).split('.'); if (!p || !q || !await crypto.subtle.verify('HMAC', await key(s), un64(q), enc.encode(p))) return null; const o = JSON.parse(new TextDecoder().decode(un64(p))); return o.exp * 1000 > Date.now() ? o : null; } catch { return null; } }
const ready = e => !!(e.DISCORD_CLIENT_ID && e.DISCORD_CLIENT_SECRET && e.SESSION_SECRET);
const allowed = (e, o) => (e.ALLOWED_ORIGINS || '').split(',').map(x => x.trim()).filter(Boolean).includes(o);
const prep = e => e.SESSION_SECRET ? e : { ...e, ALLOWED_ORIGINS: e.ALLOWED_ORIGINS, ROOMS: e.ROOMS, SAVES: e.SAVES, DISCORD_CLIENT_ID: e.DISCORD_CLIENT_ID, DISCORD_CLIENT_SECRET: e.DISCORD_CLIENT_SECRET, SESSION_SECRET: e.DISCORD_CLIENT_SECRET ? 'sani13:' + e.DISCORD_CLIENT_SECRET : undefined };
export default {
  async fetch(req, env0) {
    const env = prep(env0);
    const u = new URL(req.url), org = req.headers.get('Origin') || '', cors = allowed(env, org) ? { 'Access-Control-Allow-Origin': org, Vary: 'Origin' } : {};
    if (u.pathname === '/info') return Response.json({ ok: true, discord: ready(env) }, { headers: cors });
    if (u.pathname === '/auth/login') {
      if (!ready(env)) return new Response('Вход через Discord не настроен', { status: 503 }); const ret = u.searchParams.get('ret') || '', n = (u.searchParams.get('n') || '').slice(0, 64); let o; try { o = new URL(ret); } catch { return new Response('Неверный адрес', { status: 400 }); } if (!allowed(env, o.origin)) return new Response('Этот сайт не разрешён в ALLOWED_ORIGINS', { status: 403 });
      const state = await sign({ ret, n, exp: Date.now() / 1000 + 600, k: 'state' }, env.SESSION_SECRET), q = new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, response_type: 'code', scope: 'identify', redirect_uri: u.origin + '/auth/callback', state }); return Response.redirect('https://discord.com/oauth2/authorize?' + q, 302);
    }
    if (u.pathname === '/auth/callback') {
      if (!ready(env)) return new Response('Вход через Discord не настроен', { status: 503 }); const s = await verify(u.searchParams.get('state'), env.SESSION_SECRET); if (!s || s.k !== 'state') return new Response('Ссылка входа устарела. Вернитесь в игру и попробуйте снова', { status: 400 }); const back = h => Response.redirect(s.ret + '#' + new URLSearchParams({ n: s.n, ...h }), 302), code = u.searchParams.get('code'); if (!code) return back({ autherr: '1' });
      try { const r = await fetch('https://discord.com/api/oauth2/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.DISCORD_CLIENT_ID, client_secret: env.DISCORD_CLIENT_SECRET, grant_type: 'authorization_code', code, redirect_uri: u.origin + '/auth/callback' }) }); if (!r.ok) return back({ autherr: '1' }); const t = await r.json(), m = await (await fetch('https://discord.com/api/users/@me', { headers: { Authorization: 'Bearer ' + t.access_token } })).json(); if (!m.id) return back({ autherr: '1' }); const av = /^[a-z0-9_]+$/i.test(m.avatar || '') ? `https://cdn.discordapp.com/avatars/${m.id}/${m.avatar}.png?size=64` : ''; return back({ token: await sign({ id: m.id, name: String(m.global_name || m.username).slice(0, 16), av, exp: Math.floor(Date.now() / 1000) + 30 * 86400, k: 'user' }, env.SESSION_SECRET) }); } catch { return back({ autherr: '1' }); }
    }
    if (u.pathname === '/save') { const h = { ...cors, 'Access-Control-Allow-Headers': 'authorization,content-type', 'Access-Control-Allow-Methods': 'GET,PUT' }; if (req.method === 'OPTIONS') return new Response(null, { headers: h }); const p = env.SESSION_SECRET && await verify((req.headers.get('Authorization') || '').replace('Bearer ', ''), env.SESSION_SECRET); if (!p || p.k !== 'user') return new Response('Нужен вход', { status: 401, headers: h }); const o = env.SAVES.get(env.SAVES.idFromName(p.id)); if (req.method === 'PUT') { const b = await req.text(); if (b.length > 4000) return new Response('Слишком много данных', { status: 413, headers: h }); try { JSON.parse(b); } catch { return new Response('Не JSON', { status: 400, headers: h }); } await o.put(b); return Response.json({ ok: 1 }, { headers: h }); } return new Response(await o.read() || 'null', { headers: { ...h, 'Content-Type': 'application/json' } }); }
    const m = u.pathname.match(/^\/room\/([A-Z]{4})$/); if (m) { if (req.headers.get('Upgrade') !== 'websocket') return new Response('Нужен WebSocket', { status: 426 }); if (!allowed(env, org)) return new Response('Этот сайт не разрешён в ALLOWED_ORIGINS', { status: 403 }); return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(req); }
    return new Response('Сани № 13: сервер комнат работает');
  }
};
export class Save extends DurableObject { async put(b) { await this.ctx.storage.put('d', b); } async read() { return await this.ctx.storage.get('d'); } }
const IDLE = new Set(['lobby', 'over', 'win']), LIVE = 15 * 60e3;
export class Room extends DurableObject {
  // комната переживает перезапуск сервера: забег лежит в хранилище и поднимается, когда игроки возвращаются
  constructor(c, env) { super(c, env); this.E = prep(env); this.s = new Map(); this.sim = null; c.blockConcurrencyWhile(async () => { try { const d = await c.storage.get('room'); if (d && Date.now() - d.t < LIVE && VERS[d.v]) this.kept = d; } catch { } }); }
  async fetch(req) {
    const q = new URL(req.url).searchParams, nw = q.has('new'), v = q.get('v') || LIST[0]; const [a, b] = Object.values(new WebSocketPair()); b.accept(); const deny = (why, o) => { b.send(JSON.stringify({ t: 'deny', why, ...o })); b.close(1000, 'deny'); };
    if (!this.sim && this.kept && !nw) this.back(); this.kept = null; const age = LIST.indexOf(v) - LIST.indexOf(this.ver);
    if (!VERS[v]) deny('Сервер обновляется. Попробуйте через минуту', { upd: 1 }); else if (nw && this.s.size) deny('Такой код уже занят. Создайте комнату ещё раз'); else if (!nw && !this.sim) deny('Комната с таким кодом не найдена');
    else if (!nw && age < 0) deny('Вышло обновление', { upd: 1 }); else if (!nw && age > 0 && !IDLE.has(this.sim.phase)) deny('В комнате доигрывают забег на прошлой версии. Зайдите, когда он закончится');
    else { if (nw || !this.sim) this.open(v); else if (age > 0) this.fresh(v); this.wire(b); } return new Response(null, { status: 101, webSocket: a });
  }
  // вся команда уже в новой версии: комната с тем же кодом и тем же хозяином переезжает на новые правила
  fresh(v) { const adm = this.sim.adm; for (const [w, c] of [...this.s]) { try { w.send('{"t":"upd"}'); w.close(1000, 'upd'); } catch { } c.uid = null; this.s.delete(w); } this.open(v); this.sim.adm = adm; }
  back() { const d = this.kept; try { this.open(d.v, d.s); for (const p of this.sim.players.values()) if (p.on) { this.sim.away(p.uid); p.away = 45; p.inv = Math.max(p.inv || 0, 4); } this.hold = 1; } catch (e) { console.error('забег не поднялся', e); clearInterval(this.iv); this.sim = null; } }
  open(v, kept) {
    clearInterval(this.iv); this.ver = v; this.bad = 0; this.hold = 0; this.sv = ''; this.svT = 0; const V = VERS[v], send = (uid, m) => { const d = JSON.stringify(m); for (const [w, c] of this.s) if (c.uid && (!uid || c.uid === uid)) this.tx(w, d); }; this.sim = kept ? thaw(kept, V, send) : new V.Sim(send); let last = Date.now(), acc = 0;
    this.iv = setInterval(() => { const n = Date.now(); if (this.hold) { last = n; if (this.hold === 1 || n < this.hold) { if (!this.s.size && n - this.empty > 45000) this.shut(); return; } this.hold = 0; } acc = Math.min(.25, acc + (n - last) / 1000); last = n; let k = 0; try { while (acc >= .05) { acc -= .05; this.sim.tick(.05); k = 1; } } catch (e) { if (++this.bad === 1) console.error(e); if (this.bad > 40) { for (const w of [...this.s.keys()]) this.tx(w, JSON.stringify({ t: 'deny', why: 'Забег не удалось продолжить. Награды за него остались у вас' })); this.shut(); return; } }
      if (k) { const b = this.sim.snap(), T = this.sim.time; this.f = (this.f || 0) + 1; for (const [w, c] of this.s) { if (n - c.seen > 70000) { this.gone(w); continue; } if (!c.uid) continue; const lag = c.ack ? T - c.ack : 0, every = lag > 1.6 ? 6 : lag > .9 ? 3 : lag > .55 ? 2 : 1; if (this.f % every === 0) this.tx(w, b); }   // медленному каналу шлём реже, чтобы не копилась очередь
        this.keep(n); }
      if (!this.s.size && n - this.empty > 45000) this.shut(); }, 25); this.empty = Date.now(); this.ctx.storage.setAlarm(Date.now() + 36e5).catch(() => { });
  }
  // в бою раз в 4 секунды и сразу после важного, в лобби редко
  keep(n) { const s = this.sim, run = !IDLE.has(s.phase), k = s.phase + s.ni + ':' + (s.log?.length || 0) + ':' + s.players.size + ':' + (s.bought || 0); if (n - this.svT < (k !== this.sv ? 700 : run ? 4000 : 25000)) return; this.svT = n; this.sv = k; try { this.ctx.storage.put('room', { v: this.ver, t: n, s: freeze(s, VERS[this.ver]) }).catch(() => { }); } catch (e) { if (!this.kErr) { this.kErr = 1; console.error(e); } } }
  async alarm() { if (this.sim) return this.ctx.storage.setAlarm(Date.now() + 36e5); const d = await this.ctx.storage.get('room'); if (d && Date.now() - d.t < LIVE) return this.ctx.storage.setAlarm(Date.now() + LIVE); await this.ctx.storage.deleteAll(); }
  shut() { clearInterval(this.iv); this.sim = null; this.ctx.storage.delete('room').catch(() => { }); }
  tx(w, d) { try { w.send(d); } catch { this.gone(w); } }
  gone(w) { const c = this.s.get(w); if (!c) return; this.s.delete(w); if (c.uid && this.sim && ![...this.s.values()].some(q => q.uid === c.uid)) c.bye ? this.sim.leave(c.uid) : this.sim.away(c.uid); if (!this.s.size) this.empty = Date.now(); }
  wire(w) {
    const c = { uid: null, n: 0, t: Date.now(), seen: Date.now(), ack: 0 }; this.s.set(w, c); setTimeout(() => { if (!c.uid) { try { w.close(); } catch { } this.gone(w); } }, 8000);
    w.addEventListener('close', () => this.gone(w)); w.addEventListener('error', () => this.gone(w));
    w.addEventListener('message', async e => {
      if (typeof e.data !== 'string' || e.data.length > 2400) return; const n = Date.now(); c.seen = n; if (n - c.t > 1000) { c.t = n; c.n = 0; } if (++c.n > 90) return; let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'hello' && !c.uid && !c.wait) { c.wait = true; const v = m.token && this.E.SESSION_SECRET ? await verify(m.token, this.E.SESSION_SECRET) : null, uid = v && v.k === 'user' ? 'd:' + v.id : 'g:' + String(m.uid || '').slice(0, 40), name = (v?.name || String(m.name || '').replace(/[\u0000-\u001f]/g, '').trim() || 'Кочегар').slice(0, 16); if (!this.sim) return; for (const [ow, oc] of this.s) if (oc.uid === uid) { oc.uid = null; try { if (oc.sid !== m.sid) ow.send(JSON.stringify({ t: 'deny', why: 'Вы вошли в эту комнату в другой вкладке' })); ow.close(); } catch { } this.s.delete(ow); } const full = !this.sim.players.has(uid) && this.sim.act().length >= 4; if (full) { w.send(JSON.stringify({ t: 'deny', why: 'В комнате уже четыре игрока' })); w.close(); this.gone(w); return; } c.uid = uid; c.sid = m.sid; const p = this.sim.join(uid, name, v?.av || '', m.meta && typeof m.meta === 'object' ? m.meta : {}); this.tx(w, JSON.stringify({ t: 'welcome', n: p.n })); this.sim.roster(); if (this.hold === 1) this.hold = Date.now() + 1800; return; }
      if (c.uid && this.sim) for (const q of Array.isArray(m) ? m.slice(0, 12) : [m]) { if (!q || typeof q !== 'object') continue; if (q.t === 'bye') { c.bye = 1; this.gone(w); return; } if (q.t === 'dev' && this.E.DEV === '1') { this.sim.dev(q); continue; } if (q.t === 'ping' || q.t === 'in') c.ack = Math.max(c.ack, +q.k || 0); this.sim.msg(c.uid, q); }
    });
  }
}
