# Плавность при плохой связи и возврат после обрыва: python3 tests/net.py
import subprocess, time, json, signal, urllib.request, sys
from playwright.sync_api import sync_playwright
N = [('хорошая', 25, 8, 0), ('средняя', 70, 40, .01), ('плохая', 150, 90, .03)]
if len(sys.argv) > 1: N = [N[int(sys.argv[1])]]
PR = [subprocess.Popen(['node', 'node_modules/wrangler/wrangler-dist/cli.js', 'dev', '--port', '8787', '-c', 'wrangler.toml'], stdout=open('/tmp/wr.log', 'w'), stderr=subprocess.STDOUT), subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4173', '--strictPort'], stdout=open('/tmp/vp.log', 'w'), stderr=subprocess.STDOUT)]
LG = [subprocess.Popen(['node', 'tests/lag.mjs', str(8800 + i), str(l), str(j), str(p)]) for i, (_, l, j, p) in enumerate(N)]
REC = """(()=>{const g=app.game;window.R={o:[],e:new Map(),en:[],S:[],hold:0};const f=g.update.bind(g);g.update=dt=>{f(dt);const c=g.cur;if(!c||g.mode!=='play')return;const t=performance.now(),q=c.players.find(p=>p.n!==g.mn);if(q)R.o.push([t,q.x,q.z,q.lv]);R.S.push([t,g.S]);const w=new Map();for(const e of c.en){w.set(e.id,[t,e.x,e.z,e.st]);const p=R.e.get(e.id);if(p)R.en.push([t-p[0],Math.hypot(e.x-p[1],e.z-p[2]),e.st])}R.e=w}})()"""
WALK = "(()=>{const g=app.game;let k=0;setInterval(()=>{k++;const q=k%8;g.keys.KeyD=q<3;g.keys.KeyA=q>=4&&q<7;g.keys.KeyS=q==1;g.keys.KeyW=q==5},350)})()"
OUT = """(()=>{const v=a=>{const r=[];for(let i=1;i<a.length;i++){const d=(a[i][0]-a[i-1][0])/1000;if(d>0&&a[i][3]===a[i-1][3])r.push(Math.hypot(a[i][1]-a[i-1][1],a[i][2]-a[i-1][2])/Math.max(d,.012))}return r},pc=(a,p)=>{a=a.slice().sort((x,y)=>x-y);return a.length?+a[Math.min(a.length-1,Math.floor(a.length*p))].toFixed(1):0};const o=v(R.o),e=R.en.filter(q=>q[2]!==3&&q[2]!==9).map(q=>q[1]/Math.max(q[0]/1000,.012));const back=R.S.filter((q,i)=>i&&q[1]<R.S[i-1][1]-.02).length;return {кадров:R.o.length,игрок_ср:pc(o,.5),игрок_99:pc(o,.99),игрок_макс:pc(o,1),враг_99:pc(e,.99),враг_скачков:e.filter(q=>q>30).length,из:e.length,поезд_назад:back,запас_мс:Math.round(app.game.dly*1000),пинг:app.net.ping}})()"""
try:
    for u in ('http://localhost:8787/info', 'http://localhost:4173/'):
        for _ in range(60):
            try: urllib.request.urlopen(u, timeout=2); break
            except Exception: time.sleep(.7)
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def open_(port):
            c = b.new_context(viewport={'width': 640, 'height': 360}); pg = c.new_page(); pg.errs = []; pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300]))
            pg.route('**/config.js', lambda r: r.fulfill(body=f"window.SANI_CONFIG={{server:'http://localhost:{port}'}}", content_type='text/javascript')); pg.goto('http://localhost:4173/#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=120000); pg.evaluate("app.quality('.6');app.game.g.draw=()=>{};app.meta.d.tut=1;app.begin()"); time.sleep(.6); return pg
        for i, (nm, *_) in enumerate(N):
            a = open_(8787); d = open_(8800 + i); a.evaluate("app.room('','Дома')"); a.wait_for_function('app.game.roster&&app.net.ok', timeout=20000); d.evaluate(f"app.room('{a.evaluate('app.net.code')}','Далеко')"); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=20000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); time.sleep(3)
            for q in (a, d): q.evaluate(WALK); q.evaluate(REC)
            time.sleep(25); print(nm, 'видит хороший:', a.evaluate(OUT)); print(nm, 'видит дальний:', d.evaluate(OUT), a.errs[:2], d.errs[:2], flush=True)
            if i == len(N) - 1:
                n0 = d.evaluate('app.game.mn'); LG[i].send_signal(signal.SIGUSR2); time.sleep(.3); print('обрыв: надпись', d.evaluate("document.querySelector('.link')?.innerText")); time.sleep(4); print('вернулся:', d.evaluate("!document.querySelector('.link')&&app.net.w?.readyState===1"), 'тот же номер', d.evaluate('app.game.mn') == n0, 'в комнате', a.evaluate('app.game.roster.list.length'), 'фаза', d.evaluate('app.game.phase'))
            a.context.close(); d.context.close()
        b.close()
finally:
    for q in PR + LG: q.terminate()
