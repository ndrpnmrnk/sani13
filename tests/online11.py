# Принц, рынок заранее и развилка вдвоём через настоящий сервер: python3 tests/online11.py
import subprocess, time, json, os, urllib.request
from playwright.sync_api import sync_playwright
os.makedirs('/tmp/s', exist_ok=True)
sv = subprocess.Popen(['node', 'node_modules/wrangler/wrangler-dist/cli.js', 'dev', '--port', '8787', '--var', 'SESSION_SECRET:test', '--var', 'DEV:1', '-c', 'wrangler.toml'], stdout=open('/tmp/wr.log', 'w'), stderr=subprocess.STDOUT); st = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], stdout=open('/tmp/vp.log', 'w'), stderr=subprocess.STDOUT)
bad = 0
def ok(n, v, x=''):
    global bad; print('ok ' if v else 'ПЛОХО', n, x); bad += 0 if v else 1
try:
    for u in ('http://localhost:8787/info', 'http://localhost:4173/'):
        for _ in range(60):
            try: urllib.request.urlopen(u, timeout=2); break
            except Exception: time.sleep(1)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def open_(q=''):
            c = b.new_context(viewport={'width': 960, 'height': 540}); pg = c.new_page(); pg.errs = []; pg.on('console', lambda m: pg.errs.append(m.text[:300]) if m.type == 'error' else None); pg.on('pageerror', lambda e: pg.errs.append('PAGE ' + str(e)[:300]))
            pg.route('**/config.js', lambda r: r.fulfill(body="window.SANI_CONFIG={server:'http://localhost:8787'}", content_type='text/javascript')); pg.goto('http://localhost:4173/' + q + '#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=120000); pg.evaluate("app.quality('.6');app.game.g.draw=()=>{};app.meta.d.tut=1;app.begin()"); time.sleep(1); return pg
        a = open_(); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['princ'];app.meta.d.hero='princ'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3)
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); GO = lambda g, x, z, l: g.evaluate(f"(async()=>{{const g=app.game;for(let i=0;i<60;i++){{const L=g.L,dx={x}-L.x,dz={z}-L.z,k=Math.min(1,1.5/(Math.hypot(dx,dz)||1));L.x+=dx*k;L.z+=dz*k;L.lv={l};L.vx=L.vz=0;await new Promise(r=>setTimeout(r,60));if(Math.hypot(dx,dz)<.05)break}}}})()")
        DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); ST = "app.game.last.obj?.k==='%s'&&app.game.phase==='stop'"
        DEV({'k': 'god'}); print('герой гостя', J(d, 'g.me.hero'), 'у хозяина', J(a, "s.players.map(p=>p.hero).join()")); ok('гость играет принцем', J(d, 'g.me.hero') == 'princ'); ok('стражи видны обоим', J(a, "s.players.find(p=>p.hero==='princ').gd.length") == 2 and J(d, 'g.me.gd.length') == 2)
        GO(d, -14, 0, 1); d.evaluate("Object.assign(app.game.mouse,{x:700,y:270})"); x0 = J(d, 'L.x'); d.evaluate("app.game.press('RMB')"); time.sleep(.55); fl = J(a, "!!g.pv[s.players.find(p=>p.hero==='princ').n].ts9"); time.sleep(1.2); x1 = J(d, 'L.x'); xa = J(a, "s.players.find(p=>p.hero==='princ').x"); ok('бросок виден хозяину', fl); ok('место сошлось', abs(x1 - xa) < .6, [x0, x1, xa])
        DEV({'k': 'ult'}); time.sleep(.4); a.evaluate("0"); d.evaluate("app.game.press('KeyQ')"); time.sleep(1.5); can = J(a, "s.players.find(p=>p.hero==='princ').can"); print('пушка', can, J(d, 'g.me.ult'))
        # друг бежит назад, прицел вперёд: у хозяина он смотрит по ходу
        d.evaluate("app.game.press('KeyQ')"); time.sleep(1); d.evaluate("Object.assign(app.game.mouse,{x:950,y:270});app.game.keys.KeyA=true"); time.sleep(1.5); r = J(a, "(()=>{const p=s.players.find(p=>p.hero==='princ'),v=g.pv[p.n];return [v.fw,v.sp,v.la]})()"); d.evaluate("app.game.keys.KeyA=false"); print('поворот по ходу', r)
        # до ближайшей развилки
        DEV({'k': 'to', 'o': 'station'}); time.sleep(3); print('едем к рынку', J(a, '[g.phase,!!g.roster.stalls,!!g.stG]')); t0 = time.time(); mk = J(d, "g.phase==='ride'&&!!g.roster.stalls&&!!g.stG"); ok('рынок стоит заранее у гостя', mk); fk = 0; DEV({'k': 'to', 'o': 'fork', 'L': 40})
        while time.time() - t0 < 60 and not fk:
            q = a.evaluate("(()=>{const g=app.game,s=g.last;return [g.phase,s.obj&&s.obj.k,!!(g.roster.stalls&&g.phase==='ride'),!!g.stG]})()"); mk = mk or q[2] and q[3]; fk = q[1] == 'fork'
            time.sleep(.5)
        print('рынок виден заранее', bool(mk), 'развилка', fk)
        if fk: ok('вывески у обоих', J(a, "!!g.ui.fk") and J(d, "!!g.ui.fk")); a.evaluate("app.game.press('Digit1')"); time.sleep(.6); ok('пока не все, ждём', J(a, "s.obj?.k==='fork'")); d.evaluate("app.game.press('Digit1')"); time.sleep(3.4); ok('все выбрали: сразу едем', J(a, 'g.phase') == 'ride' and J(d, 'g.phase') == 'ride'); ok('маршрут одинаков', J(a, 's.ni') == J(d, 's.ni') and abs(J(a, 'g.S') - J(d, 'g.S')) < 4)
        ok('ошибок в консоли нет', not [e for q in (a, d) for e in q.errs if 'Failed to load' not in e], [e for q in (a, d) for e in q.errs][:4]); b.close()
finally: sv.terminate(); st.terminate()
print('ошибок:', bad); raise SystemExit(1 if bad else 0)
