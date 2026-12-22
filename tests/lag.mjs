// Плохая связь между игроком и сервером: node tests/lag.mjs порт задержка_мс дрожание_мс доля_потерь
// Потерянный пакет в TCP задерживает и все следующие, поэтому потеря = пауза для всей очереди.
import { WebSocketServer, WebSocket } from 'ws';
const [port, lag, jit, loss] = process.argv.slice(2).map(Number); let cut = 0;
const pipe = out => { let free = 0; return f => { const n = performance.now(); let at = n + lag + Math.random() * jit; if (Math.random() < loss) at += 120 + lag * 2; free = Math.max(free, at); setTimeout(f, free - n); }; };
const srv = new WebSocketServer({ port, perMessageDeflate: false }); srv.on('connection', (a, req) => {
  const b = new WebSocket('ws://localhost:8787' + req.url, { origin: req.headers.origin, perMessageDeflate: false }), q = [], up = pipe(), dn = pipe(); let open = false; b.on('open', () => { open = true; q.splice(0).forEach(f => f()); });
  a.on('message', (d, bin) => up(() => { const f = () => b.readyState === 1 && b.send(d, { binary: bin }); open ? f() : q.push(f); })); b.on('message', (d, bin) => dn(() => a.readyState === 1 && a.send(d, { binary: bin })));
  a.on('close', () => b.close()); b.on('close', () => dn(() => a.close())); a.on('error', () => { }); b.on('error', () => a.close());
});
process.on('SIGUSR2', () => { for (const c of srv.clients) c.terminate(); });   // обрыв связи
