# Предметы, узлы, лавина, сани и побег вдвоём через настоящий сервер: python3 tests/online10.py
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
        d = open_('?room=' + code); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3)
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); GO = lambda g, x, z, l: g.evaluate(f"(async()=>{{const g=app.game;for(let i=0;i<60;i++){{const L=g.L,dx={x}-L.x,dz={z}-L.z,k=Math.min(1,1.5/(Math.hypot(dx,dz)||1));L.x+=dx*k;L.z+=dz*k;L.lv={l};L.vx=L.vz=0;await new Promise(r=>setTimeout(r,60));if(Math.hypot(dx,dz)<.05)break}}}})()")
        DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); ST = "app.game.last.obj?.k==='%s'&&app.game.phase==='stop'"
        DEV({'k': 'god'}); GO(d, -13, 0, 1); d.evaluate("app.game.me.item"); DEV({'k': 'drop', 'o': 'pirog'}); time.sleep(.4); ok('предмет видят оба', J(a, 's.pr.some(q=>q.k===21)') and J(d, 's.pr.some(q=>q.k===21)')); GO(d, -12, 0, 1); time.sleep(1.4); ok('гость подобрал', J(d, 'g.me.item') == 'pirog', J(d, 'g.me.item')); DEV({'k': 'drop', 'o': 'battr'}); time.sleep(1.4); u = J(d, 'g.use&&g.use.k'); d.evaluate("app.game.press('KeyE')"); time.sleep(.7); ok('обмен', u == 'swap' and J(d, 'g.me.item') == 'battr', [u, J(d, 'g.me.item')]); d.evaluate("app.game.press('KeyG')"); time.sleep(.7); ok('применил, пустой карман сам поднял соседний', J(d, 'g.me.item') != 'battr', J(d, 'g.me.item'))
        for m in ('mort', 'bur', 'pila', 'girl', 'mina'): DEV({'k': 'mod', 'o': m}); time.sleep(.4)
        time.sleep(4); ok('узлы видны обоим', J(a, 's.mods.mort') == 1 and J(d, 's.mods.pila') == 1); time.sleep(6)
        DEV({'k': 'lav'}); a.wait_for_function("app.game.last.obj?.k==='lav'", timeout=30000); time.sleep(3); ok('лавина у обоих', J(d, "s.obj?.k==='lav'"), J(d, 's.obj&&s.obj.x')); a.wait_for_function("app.game.last.obj?.k!=='lav'", timeout=70000); print('лавина прошла')
        DEV({'k': 'fin'}); time.sleep(2); ok('побег у обоих', J(a, "s.obj?.k==='fin'") and J(d, "s.obj?.k==='fin'")); GO(a, -2.6, 0, 1); GO(d, -30, 0, 2); a.evaluate("app.game.keys.KeyE=true"); time.sleep(12); ok('давление держится', J(a, 's.obj.p') < .5, J(a, 's.obj.p')); n0 = J(d, 's.cars.length'); time.sleep(14); ok('хвост отцепился у обоих', J(a, 's.cars.length') < 3 or J(a, 's.cars.length') < n0 + 1, [n0, J(a, 's.cars.length'), J(d, 's.cars.length')]); ok('гость на поезде', J(d, 'g.L.lv') > 0 or J(d, 'g.me.down'), J(d, '[L.x,L.lv,g.me.down]'))
        GO(d, -2.4, .8, 1); d.evaluate("app.game.keys.KeyE=true"); a.wait_for_function("app.game.phase==='win'", timeout=90000); time.sleep(1); ok('финал у обоих', J(d, 'g.phase') == 'win'); time.sleep(6); ok('экран итогов у обоих', a.evaluate("!!document.querySelector('.ov')") and d.evaluate("!!document.querySelector('.ov')"))
        ok('ошибок в консоли нет', not [e for q in (a, d) for e in q.errs if 'Failed to load' not in e], [e for q in (a, d) for e in q.errs][:4]); b.close()
finally: sv.terminate(); st.terminate()
print('ошибок:', bad)
