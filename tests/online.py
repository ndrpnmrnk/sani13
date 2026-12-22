# Два браузера в одной комнате через локальный сервер: python3 tests/online.py
import subprocess, time, json, os, hmac, hashlib, base64, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/s', exist_ok=True); L = dict(stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
sv = subprocess.Popen(['node', 'node_modules/wrangler/wrangler-dist/cli.js', 'dev', '--port', '8787', '--var', 'SESSION_SECRET:test', '-c', 'wrangler.toml'], stdout=open('/tmp/wr.log', 'w'), stderr=subprocess.STDOUT); st = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], stdout=open('/tmp/vp.log','w'), stderr=subprocess.STDOUT)
def http(m, tok=None, body=None):
    r = urllib.request.Request('http://localhost:8787/save', method=m, data=body and body.encode(), headers={'Origin': 'http://localhost:4173', 'Content-Type': 'application/json', **({'Authorization': 'Bearer ' + tok} if tok else {})})
    try: q = urllib.request.urlopen(r, timeout=8); return q.status, q.read().decode()[:80]
    except urllib.error.HTTPError as e: return e.code, e.read().decode()[:80]
b64 = lambda b: base64.urlsafe_b64encode(b).decode().rstrip('=')
def token(key, **o): p = b64(json.dumps({'k': 'user', 'id': '42', 'name': 'T', 'exp': time.time() + 99, **o}).encode()); return p + '.' + b64(hmac.new(key, p.encode(), hashlib.sha256).digest())
try:
    for _ in range(40):
        try: urllib.request.urlopen('http://localhost:8787/info', timeout=2); break
        except Exception: time.sleep(1)
    for _ in range(40):
        try: urllib.request.urlopen('http://localhost:4173/', timeout=2); break
        except Exception: time.sleep(.5)
    ok = token(b'test'); print('без входа', http('GET')); print('чужая подпись', http('GET', token(b'bad'))); print('пусто', http('GET', ok)); print('запись', http('PUT', ok, '{"v":1,"bells":77}')); print('чтение', http('GET', ok)); print('другой игрок', http('GET', token(b'test', id='43'))); print('большой', http('PUT', ok, '"' + 'x' * 5000 + '"'))
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); P = []; code = ''
        def open_(q=''):
            c = b.new_context(viewport={'width': 960, 'height': 540}); pg = c.new_page(); pg.errs = []; pg.on('console', lambda m: pg.errs.append(m.text[:300]) if m.type == 'error' else None); pg.on('pageerror', lambda e: pg.errs.append('PAGE ' + str(e)[:300]))
            pg.route('**/config.js', lambda r: r.fulfill(body="window.SANI_CONFIG={server:'http://localhost:8787'}", content_type='text/javascript')); pg.goto('http://localhost:4173/' + q + '#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=120000); pg.evaluate("app.quality('.6');app.game.g.draw=()=>{};app.meta.d.tut=1;app.begin()"); time.sleep(1); return pg
        a = open_(); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); [(a.evaluate('Object.assign(app.net.sim.act()[0],{x:4.6,z:-15.6}),Object.assign(app.game.L,{x:4.6,z:-15.6})'), time.sleep(.12)) for _ in range(8)]; time.sleep(.4); print('перед созданием стою', a.evaluate('[app.game.L.x,app.game.L.z]')); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1.2); print('после создания стою', a.evaluate('[app.game.L.x,app.game.L.z]'), 'окно с кодом', a.evaluate("!!document.querySelector('#x')")); a.screenshot(path='/tmp/s/on0.jpg', type='jpeg', quality=84); a.click('#x'); time.sleep(.4); code = a.evaluate('app.net.code'); print('код', code)
        d = open_('?room=' + code); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000)
        d.evaluate("app.game.net.send({t:'hero',h:'murka'})"); time.sleep(.6); print('вместе в депо', a.evaluate("app.game.roster.list.map(p=>p.name+':'+p.hero).join()"), 'видно в кадре', a.evaluate('app.game.cur.players.length'))
        d.evaluate("Object.assign(app.game.L,{x:-3,z:-15});app.game.net.send({t:'do',k:'hero'})"); time.sleep(1.2); q = "app.game.cur.players.map(p=>[p.n,+p.x.toFixed(1),+p.z.toFixed(1),p.do])"; print('гость внутри: у него', d.evaluate(q), 'у меня', a.evaluate(q)); a.evaluate("app.game.g.draw=Object.getPrototypeOf(app.game.g).draw;0"); time.sleep(1.5); a.screenshot(path='/tmp/s/on1.jpg', type='jpeg', quality=84); a.evaluate("Object.assign(app.game.L,{x:-3,z:-5})"); time.sleep(2); a.screenshot(path='/tmp/s/on1b.jpg', type='jpeg', quality=84); print('подписи', a.evaluate("[...document.querySelectorAll('.nm')].map(e=>e.innerText)")); a.evaluate("app.ui.phone()"); time.sleep(.6); a.screenshot(path='/tmp/s/on2.jpg', type='jpeg', quality=84); a.click('#x'); a.evaluate("app.game.g.draw=()=>{};0")
        d.evaluate("app.ui.stand('go')"); time.sleep(.6); print('гость отправить не может', a.evaluate('app.game.phase')); a.evaluate("app.ui.stand('go')"); time.sleep(1)
        BOT = "setInterval(()=>{const g=app.game;let b=null,q=1e9;for(const [,e] of g.v){const d=Math.hypot(e.x-g.L.x,e.z-g.L.z);if(d<q){q=d;b=e}}g.mouse.d=!!b&&q<9;if(b){const s=g.project(b.x,g.Y(b.lv)+1,b.z);g.mouse.x=s[0];g.mouse.y=s[1];g.keys.KeyA=b.x<g.L.x-1.5;g.keys.KeyD=b.x>g.L.x+1.5}},80)"
        for q in (a, d): q.evaluate(BOT)
        a.evaluate("window.K8={};setInterval(()=>{const g=app.game;for(const q of g.cur?.pr||[])K8[q.k]=(K8[q.k]||0)+1;if((g.cur?.players||[]).some(p=>p.mid))K8.ult=1;for(const p of g.cur?.players||[])if(p.n!==g.mn)K8.x=[...(K8.x||[]),+p.x.toFixed(1)].slice(-3)},40)"); d.evaluate("setInterval(()=>{const g=app.game;g.press('RMB');g.press('ShiftLeft');g.press('KeyQ')},700)")
        time.sleep(28); print('хозяин видел приёмы гостя: 13 тень, 14 веер', a.evaluate('JSON.stringify(K8)'), 'курaж гостя', d.evaluate('app.game.me&&app.game.me.ult')); Q = "(()=>{const g=app.game,l=g.last;return JSON.stringify({фаза:g.phase,S:l.train.S|0,пинг:app.net.ping,врагов:l.en.length,люди:l.players.map(p=>[p.n,p.hero,+p.x.toFixed(1),+p.z.toFixed(1),p.hp]),убито:g.roster.list.map(p=>p.st.k),fps:0})})()"
        for q in (a, d): print(q.evaluate(Q), q.errs[:3])
        a.evaluate("app.game.g.draw=Object.getPrototypeOf(app.game.g).draw;0"); time.sleep(1.5); a.screenshot(path='/tmp/s/on3.jpg', type='jpeg', quality=84)
        d.context.close(); time.sleep(1); print('после выхода гостя в комнате', a.evaluate('app.game.roster.list.length')); z = open_(); z.evaluate("app.room('ZZZZ','Х')"); time.sleep(2.5); print('чужой код:', z.evaluate("document.querySelector('.err')?.innerText")); b.close()
finally: sv.terminate(); st.terminate()
