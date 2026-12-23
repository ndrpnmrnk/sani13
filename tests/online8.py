# Происшествия вдвоём через настоящий сервер: python3 tests/online8.py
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
        # котёл: оба видят одну площадку, гость носит, хозяин крутит
        a.evaluate("app.game.net.send({t:'dev',k:'boil'})"); a.wait_for_function("app.game.last.obj?.k==='boil'&&app.game.last.obj.st===1", timeout=60000); time.sleep(1.2); ok('площадка видна обоим', J(a, 'g.zn&&g.zn.k') == 'boil' and J(d, 'g.zn&&g.zn.k') == 'boil'); ok('дорога одинаковая', abs(J(a, 'g.S') - J(d, 'g.S')) < .6, [J(a, 'g.S'), J(d, 'g.S')])
        for i in range(3):
            q = J(d, 's.obj.parts.map((q,i)=>[q.x,q.z,q.s,i]).filter(q=>!q[2])[0]'); GO(d, q[0], max(q[1] + 1, -20), 0); time.sleep(.3); d.evaluate("app.game.press('KeyE')"); time.sleep(.5); h = J(a, 's.players.find(p=>p.n!==g.mn).hold'); GO(d, -.4, -10, 0); GO(d, -.4, -3.7, 0); d.evaluate("app.game.keys.KeyE=true"); time.sleep(1.6); d.evaluate("app.game.keys.KeyE=false"); time.sleep(.2); ok(f'деталь {i + 1}: ношу видит друг, деталь встала', h > 0 and round(J(a, 's.obj.v*3')) == i + 1, [h, J(a, 's.obj.v')])
        GO(a, -.4, -3.7, 0); a.evaluate("app.game.keys.KeyE=true"); time.sleep(6); a.evaluate("app.game.keys.KeyE=false"); ok('награда у обоих', J(a, 's.rel.join()') == 'heart' and J(d, 's.rel.join()') == 'heart'); GO(a, -4, 0, 1); GO(d, -4, 1, 1); a.wait_for_function("app.game.phase==='ride'", timeout=20000); d.wait_for_function("app.game.phase==='ride'", timeout=3000); ok('поехали', True)
        # угон: гость прыгает на хвост, хозяин остаётся; рывков быть не должно
        time.sleep(3); a.evaluate("app.game.net.send({t:'dev',k:'tail'})"); d.wait_for_function("app.game.last.obj?.k==='tail'", timeout=20000); d.evaluate("window.MX=0;window.LX=[];setInterval(()=>{const g=app.game,m=g.me;if(m&&g.L.lv===2)MX=Math.max(MX,Math.abs(m.x-g.L.x))},50)"); d.wait_for_function("app.game.last.tl&&app.game.last.tl.o>9", timeout=20000); n = J(d, 's.cars.length'); GO(d, -17.4, 0, 1); d.evaluate("app.game.press('KeyE')"); time.sleep(1); ok('гость на хвосте', J(d, 'L.lv') == 2 and J(a, 's.players.find(p=>p.n!==g.mn).lv') == 2, [J(d, 'L.x'), J(a, 's.players.find(p=>p.n!==g.mn).x')])
        d.evaluate("setInterval(()=>{const g=app.game,L=g.L;let b=null,q=1e9;for(const [,e] of g.v)if(e.lv===2){const k=Math.hypot(e.x-L.x,e.z-L.z);if(k<q){q=k;b=e}}if(b&&(g.last.obj?.st===1||g.last.obj?.st===2&&window.WN&&q<4.5)){g.keys.KeyE=false;L.x+=Math.sign(b.x-L.x)*.12;L.z+=Math.sign(b.z-L.z)*.08;const s=g.project(b.x,g.Y(2)+1,b.z);g.mouse.x=s[0];g.mouse.y=s[1];g.mouse.d=q<3}else{g.mouse.d=false;if(window.WN&&g.last.obj?.st===2){L.x+=Math.max(-.3,Math.min(.3,g.last.obj.x-L.x));L.z*=.8;g.keys.KeyE=true}}},60)")
        try: d.wait_for_function("app.game.last.obj?.st===2", timeout=40000); ok('хвост отбит', True)
        except Exception: ok('хвост отбит', False, J(d, '[L.x,L.z,L.lv,s.players.map(p=>[p.hp,p.down]),s.en.map(e=>[e.t,e.lv,e.x|0])]'))
        d.evaluate("MX=0"); x = J(d, 's.obj.x'); GO(d, x, .4, 2); d.evaluate("app.game.keys.KeyE=true"); time.sleep(5); o1 = J(a, 's.tl&&s.tl.o'); time.sleep(3); o2 = J(a, 's.tl&&s.tl.o'); ok('лебёдка тянет', o1 is not None and (o2 or 0) < o1 - 3, [o1, o2]); dx = J(d, 'MX')
        d.evaluate("window.WN=1;app.game.net.send({t:'dev',k:'god'})")
        for _ in range(100):
            if J(d, 's.tl') is None: break
            time.sleep(1)
        time.sleep(1); d.evaluate("app.game.keys.KeyE=false"); ok('хвост сцеплен у обоих', J(a, 's.tl') is None and J(d, 's.tl') is None and 'hook' in J(d, 's.rel.join()'), J(d, '[s.tl,s.obj&&[s.obj.k,s.obj.st,s.obj.v,s.obj.done],s.rel,L.x,L.lv,s.players.map(p=>[p.hp,p.down,p.dead])]')); ok('на хвосте без рывков', dx < 2.4, dx)
        # пожар: клетки огня одинаковы, хозяин тушит
        time.sleep(5); a.evaluate("app.game.net.send({t:'dev',k:'fire'})"); a.wait_for_function("app.game.last.obj?.k==='fire'&&app.game.last.obj.st===1", timeout=30000); time.sleep(1); ok('камень и сугробы видят оба', J(a, 's.obj.nests.length') > 1 and J(d, 's.obj.nests.length') > 1 and J(d, 's.obj.p') > .5); ok('огонь видят оба', J(a, 's.obj.cells.filter(v=>v>0).length') > 0 and J(d, 's.obj.cells.filter(v=>v>0).length') > 0); a.screenshot(path='/tmp/s/on8.jpg', type='jpeg'); ok('ошибок в консоли нет', not [e for q in (a, d) for e in q.errs if 'Failed to load' not in e], [e for q in (a, d) for e in q.errs][:3]); b.close()
finally: sv.terminate(); st.terminate()
print('ошибок:', bad)
