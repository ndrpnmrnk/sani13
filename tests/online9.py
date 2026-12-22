# Новые события, враги и мини-боссы вдвоём через настоящий сервер: python3 tests/online9.py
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
        # конвейер: гость хватает подарок, счёт растёт у обоих
        DEV({'k': 'stop', 'o': 'belt' if a.evaluate("app.route(app.game.seed).nodes.some(n=>n.o==='belt')") else 'tir'}); K = 'belt' if a.evaluate("app.route(app.game.seed).nodes.some(n=>n.o==='belt')") else 'tir'; a.wait_for_function(ST % K, timeout=30000); d.wait_for_function(ST % K, timeout=9000); ok('событие у обоих', 1, K)
        GO(d, -7, -3.6, 0); time.sleep(1); v0 = J(a, 's.obj.v')
        if K == 'belt':
            GO(d, -8, -7.2, 0); d.evaluate("(async()=>{for(let i=0;i<60;i++){if(app.game.use?.k==='grab')app.game.press('KeyE');await new Promise(r=>setTimeout(r,200))}})()")
        else: d.evaluate("(async()=>{const g=app.game;for(let i=0;i<40;i++){const o=g.last.obj;const k=o?.nests?.findIndex(q=>q.hp>.6);if(k>=0){const q=o.nests[k];g.L.x=q.x+1;g.L.z=q.z-Math.sign(q.z);g.L.lv=0;await new Promise(r=>setTimeout(r,250));g.net.send({t:'atk',a:0,h:[],o:[k],l:1})}await new Promise(r=>setTimeout(r,120))}})()")
        ok('счёт растёт и виден хозяину', J(a, 's.obj.v') > v0 or J(a, 's.obj.done'), [v0, J(a, 's.obj.v')])
        # Фокусник меняет гостя местами: без отката
        GO(d, -14, 5, 0); time.sleep(.6); n = J(d, 'g.mn'); x0 = J(d, 'L.x'); DEV({'k': 'foe', 'i': 24, 'n': n}); d.wait_for_function("Math.abs(app.game.L.x-(%f))>1.5" % x0, timeout=9000); time.sleep(1); x1 = J(d, 'L.x'); ok('Фокусник поменял местами, назад не откатило', abs(x1 - x0) > 1.5 and abs(J(a, f's.players.find(p=>p.n==={n}).x') - x1) < 1, [x0, x1])
        # Медведь: гость вырывается пробелом, хозяин видит
        g = 0
        for _ in range(4):
            DEV({'k': 'foe', 'i': 23, 'n': n})
            try: a.wait_for_function(f"app.game.last.players.find(p=>p.n==={n}).grb", timeout=6000); g = 1; break
            except Exception: pass
        ok('захват виден хозяину', g); d.evaluate("(async()=>{for(let i=0;i<9;i++){app.game.press('Space');await new Promise(r=>setTimeout(r,90))}})()"); time.sleep(.4); ok('вырвался пробелом', not J(d, 'g.me.grb')); xx = J(d, 'L.x'); GO(d, -10, 5, 0); ok('после захвата ходит', abs(J(a, f's.players.find(p=>p.n==={n}).x') + 10) < 1.5, [xx, J(a, f's.players.find(p=>p.n==={n}).x')])
        # мини-боссы видны обоим одинаково
        for i, nm in ((20, 'Фонарщик'), (21, 'Кочегар'), (22, 'Прима')):
            DEV({'k': 'foe', 'i': 0, 'n': n}); DEV({'k': 'mini', 'i': i}); time.sleep(2.5); q = [J(z, f's.en.filter(e=>e.t==={i}).map(e=>[e.x,e.z,e.hp])[0]') for z in (a, d)]; ok(nm + ' у обоих', q[0] and q[1] and abs(q[0][0] - q[1][0]) < 2.5, q)
        ok('табличка с именем', d.evaluate("!!document.querySelector('.mnb b')")); DEV({'k': 'stop', 'b': 'rival'}); d.evaluate("window.RV={};{const f=app.game.evR.bind(app.game);app.game.evR=m=>{if(m.t.startsWith('rv'))RV[m.t]=(RV[m.t]||0)+1;return f(m)}};0"); d.wait_for_function("app.game.last.en.some(e=>e.t===13)", timeout=20000); d.wait_for_function("RV.rvhit>1&&RV.rvmor>1&&RV.rvbeam>0", timeout=90000); ok('Экспресс: гость видит залп, ракеты и луч', 1, d.evaluate('RV')); q = [J(z, 's.en.filter(e=>e.t===13).map(e=>[e.x,e.hp])[0]') for z in (a, d)]; ok('Экспресс у обоих в одном месте', q[0] and q[1] and abs(q[0][0] - q[1][0]) < 2, q); a.evaluate("delete app.game.g.draw"); time.sleep(.5); a.screenshot(path='/tmp/s/on9.jpg', type='jpeg'); ok('ошибок в консоли нет', not [e for q in (a, d) for e in q.errs if 'Failed to load' not in e], [e for q in (a, d) for e in q.errs][:3]); b.close()
finally: sv.terminate(); st.terminate()
print('ошибок:', bad)
