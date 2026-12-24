# Герой не застревает: тысячи случайных точек (в том числе внутри стен) на вокзале, в пути и на стоянках; из каждой должен найтись выход. python3 tests/stuck.py
import subprocess, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4199', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(2); bad = 0
def ok(n, v, x=''):
    global bad; print('ok ' if v else 'ПЛОХО', n, x); bad += 0 if v else 1
FZ = """(n=>{const g=app.game,s=g.last,cars=s.cars,mv=g.tv>.8,R=Math.random,o={n:0,bad:0,no:0,far:0,ms:0,ex:[]};for(let i=0;i<n;i++){const lv=mv?1+(R()*2|0):R()*3|0,q={x:-34+R()*56,z:lv?-2.6+R()*5.2:-30+R()*39.6,lv};if(g.phase==='lobby'&&lv===0)q.z=Math.max(q.z,-19.8);for(let k=0;k<3;k++)g.go14(q,q.x,q.z,cars,mv,s);if(mv&&!q.lv)q.lv=1;o.n++;const t=performance.now(),f=g.room14(q,cars,mv,s);o.ms=Math.max(o.ms,performance.now()-t);if(f)continue;o.bad++;const L={...q},z=g.out14(L,cars,mv,s);if(!z){o.no++;continue}o.far=Math.max(o.far,Math.hypot(z.x-q.x,z.z-q.z));if(o.ex.length<6)o.ex.push([+q.x.toFixed(1),+q.z.toFixed(1),q.lv])}o.far=+o.far.toFixed(1);o.ms=+o.ms.toFixed(1);return o})(1500)"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.goto('http://localhost:4199/#dev'); time.sleep(8); pg.keyboard.press('KeyZ'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=120000); pg.evaluate("app.quality('.6');app.game.g.draw=()=>{};app.meta.d.tut=1;app.begin()"); pg.wait_for_function("app.game.phase==='lobby'&&app.game.me", timeout=30000); time.sleep(1)
        def fuzz(n): r = pg.evaluate(FZ); ok(n, r['no'] == 0, r)
        fuzz('вокзал')
        # обычная ходьба не должна вызывать переносов
        n0 = pg.evaluate("app.game.un14||0"); pg.evaluate("Object.assign(app.game.L,{x:-3,z:-13,lv:0})")
        for k in ('KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyA', 'KeyW'): pg.keyboard.down(k); time.sleep(.5); pg.keyboard.press('Space'); time.sleep(1); pg.keyboard.up(k)
        ok('ходьба вдоль стен без ложных переносов', pg.evaluate("app.game.un14||0") == n0, pg.evaluate("[app.game.L.x.toFixed(1),app.game.L.z.toFixed(1)]"))
        pg.evaluate("app.ui.stand('go')"); pg.wait_for_function("app.game.phase==='ride'", timeout=20000); time.sleep(4); DEV = lambda q: pg.evaluate("q=>app.net.sim.dev(q)", q); DEV({'k': 'god'}); fuzz('в пути')
        # живого героя занесло внутрь паровоза и за край состава: выходит сам
        for x, z in ((2, 0), (0, .5), (5, 0)): n0 = pg.evaluate("app.game.un14||0"); pg.evaluate("([x,z])=>{Object.assign(app.game.L,{x,z,lv:1,dash:.05,da:0,dcd:0})}", [x, z]); time.sleep(1.2); ok('герой вышел сам', pg.evaluate("(g=>g.room14(g.L,g.last.cars,g.tv>.8,g.last))(app.game)") and pg.evaluate("app.game.un14||0") > n0, pg.evaluate("[app.game.L.x.toFixed(1),app.game.L.z.toFixed(1),app.game.L.lv,app.game.un14]"))
        for w in ('tree', 'boil', 'coal', 'cart', 'station'):
            pg.evaluate("w=>{const s=app.game.last,n=app.route(app.game.seed).nodes.find((n,i)=>i>=s.ni&&n.t===(w==='station'?w:'stop'));if(w!=='station'){n.o=w;n.sp=null}}", w); DEV({'k': 'to', 'o': 'station'} | {'L': 24} if w == 'station' else {'k': 'to', 'o': 'stop', 'w': w, 'L': 24}); DEV({'k': 'god'}); pg.wait_for_function("w=>app.game.phase===(w==='station'?w:'stop')", arg=w, timeout=60000); time.sleep(2); fuzz('стоянка ' + w)
        ok('ошибок нет', not errs, errs[:3]); b.close()
finally: srv.terminate(); print('ошибок:', bad)
