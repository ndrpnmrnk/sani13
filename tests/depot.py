# python3 tests/depot.py — живой проход по депо кнопками, как у игрока: выбор героя, показ приёмов, подарок, возврат; ловит любую ошибку кадра
import subprocess, time, sys
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4199', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5); bad = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(ignore_default_args=['--autoplay-policy=no-user-gesture-required'], args=['--autoplay-policy=document-user-activation-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200] + ' | ' + (e.stack or '')[:500]))
        pg.on('console', lambda m: errs.append(m.text[:400]) if m.type == 'error' and 'Failed to load' not in m.text else None)
        pg.add_init_script("localStorage.setItem('sani_gfx','.6'); localStorage.setItem('sani_meta', JSON.stringify({v:1,bells:900,own:['samo','matr','piro'],out:{},sk:{},paints:[0],pt:0,hero:'samo',pity:0,tut:1,xp:0}))")
        pg.goto('http://localhost:4199/#dev'); time.sleep(16);  # опрос страницы сам считается нажатием, поэтому просто ждём
        print('до нажатия', pg.inner_text('.load')); pg.keyboard.press('KeyZ'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=60000); time.sleep(1.5); print('звук после нажатия', pg.evaluate("[app.au.on, app.au.cur?.n, app.au.want, app.au.M.gain.value]")); pg.click('#go'); time.sleep(4)
        def say(n):
            global bad; u = list(dict.fromkeys(errs)); bad += len(u); f = pg.evaluate('(async()=>{let n=0;const u=app.ui.frame.bind(app.ui);app.ui.frame=()=>{n++;u()};await new Promise(r=>setTimeout(r,1500));app.ui.frame=u;return [n,app.ui.view,app.game.mode]})()'); print(n, 'кадры', f, 'ОШИБКИ ' + '\n   '.join(u) if u else 'чисто'); errs.clear()
        say('депо')
        for h in ['samo', 'klaus', 'sneg', 'nut', 'kramp', 'matr', 'sharm', 'piro', 'murka', 'mihal', 'princ']:
            pg.evaluate("app.ui.stand('hero')"); time.sleep(1.5); pg.eval_on_selector(f'.car button[data-h={h}]', 'e=>e.click()'); time.sleep(1)
            for d in ('kasu' if h in ('murka','mihal') else 'kau'): pg.eval_on_selector(f'.kit button[data-d={d}]', 'e=>e.click()'); time.sleep(1.4)
            say('выбор ' + h); pg.eval_on_selector('#ok', 'e=>e.click()'); time.sleep(2.2); say('вернулись ' + h)
        pg.evaluate("app.ui.stand('box')"); time.sleep(1.5); pg.eval_on_selector('#op','e=>e.click()'); time.sleep(6); say('подарок'); pg.eval_on_selector('.bk','e=>e.click()'); time.sleep(2); say('после подарка')
        def walk(tx, tz, far=.7):   # ногами, как игрок: препятствия должны пропускать
            for _ in range(80):
                x, z = pg.evaluate('[app.game.L.x,app.game.L.z]'); dx, dz = tx - x, tz - z
                if abs(dx) < far and abs(dz) < far: break
                for k, on in (('KeyD', dx > .35), ('KeyA', dx < -.35), ('KeyS', dz > .35), ('KeyW', dz < -.35)): pg.keyboard.down(k) if on else pg.keyboard.up(k)
                time.sleep(.1)
            for k in ('KeyD', 'KeyA', 'KeyS', 'KeyW'): pg.keyboard.up(k)
            time.sleep(.3); return pg.evaluate('[+app.game.L.x.toFixed(1),+app.game.L.z.toFixed(1),app.game.spot]')
        print('дверь', walk(-3, -8), 'зал', walk(-3, -12), 'трофеи', walk(-3, -16.6)); say('зал трофеев')
        print('обратно', walk(-3, -12), 'гримёрная', walk(-7.6, -12.4), walk(-10.4, -14.6)); print('к телеграфу', walk(-7, -12.4), walk(-3, -12), walk(2.6, -12.4), walk(4.6, -15.6)); say('телеграф'); print('наружу', walk(2.6, -12.4), walk(-3, -12), walk(-3, -7.4), 'раскраски', walk(12.6, -5.5)); pg.keyboard.press('KeyE'); time.sleep(2.2); say('раскраски'); [(pg.eval_on_selector(f'.sw[data-i="{i}"]', 'e=>e.click()'), time.sleep(1)) for i in (1, 2, 3, 0)]; pg.eval_on_selector('.bk', 'e=>e.click()'); time.sleep(2); say('после раскрасок'); print('лавка', walk(-18, -5.6)); print('в путь', walk(8.4, -5.3)); pg.keyboard.press('KeyE'); time.sleep(3); say('поехали')
        # станция: каждый прилавок, покупка вагона со сценой сцепки
        pg.evaluate("""(()=>{const s=app.net.sim,R=app.route(s.seed),i=R.nodes.findIndex(n=>n.t==='station');s.ni=i;s.leg=2;s.en=[];s.train.S=R.nodes[i].s-1;s.train.v=1.5;s.lastK='';})()"""); time.sleep(4)
        st = pg.evaluate("""(()=>{const s=app.net.sim,p=s.act()[0];s.bank=2000;const have=s.stalls.map(q=>q.k);const mk={heal:{k:'heal',x:0,paid:0,by:[]},master:{k:'master',x:0,paid:0,by:[],o:[{k:'ram',c:20,paid:0}]},up:{k:'up',x:0,paid:0,by:[],cost:20,pl:{[p.n]:s.cards(p,3)}},goods:{k:'goods',x:0,paid:0,by:[],o:[{k:'cocoa',c:5},{k:'pirog',c:5},{k:'battr',c:5}]},flea:{k:'flea',x:0,paid:0,by:[],o:[{k:'gram',f:1,c:5},{k:'stove',f:1,c:5}]}};const L=['up','heal','goods','flea'].map((k,i)=>({...mk[k],x:-14.2+i*6.4}));s.stalls=[...L,{k:'cars',x:5.4,o:'gun',pool:1,paid:0,by:[],cost:60},{k:'fuel',x:-20.6,paid:0,by:[]}];s.roster();return s.stalls.map(q=>[q.k,q.x])})()""")
        for k, x in st:
            pg.evaluate(f"(()=>{{const p=app.net.sim.act()[0];p.lv=0;p.x={x};p.z={3.9 if k == 'cars' else -7};Object.assign(app.game.L,{{x:p.x,z:p.z,lv:0}})}})()"); time.sleep(1.2); print('  стою', k, pg.evaluate("(()=>{const p=app.net.sim.act()[0],g=app.game;return [g.L.x,g.L.z,g.L.lv,p.x,p.z,p.lv,g.use&&g.use.k,g.phase,p.carry,g.lock,app.ui.card,app.net.sim.bank].join(' ')})()")); pg.keyboard.down('KeyE'); time.sleep(9 if k == 'cars' else 2.6 if k in ('fuel', 'heal') else .3); pg.keyboard.up('KeyE'); time.sleep(.6)
            if k in ('up', 'goods'): pg.keyboard.press('Digit1'); time.sleep(.5); pg.evaluate('app.ui.cardsOff()')
            if k == 'cars': print('сцепка идёт', pg.evaluate('!!app.game.dock')); time.sleep(3); say('сцена сцепки'); pg.keyboard.press('Space'); time.sleep(1); print('после пропуска', pg.evaluate('[!!app.game.dock, app.game.last.cars.join()]'))
            say('прилавок ' + k)
finally: srv.terminate()
sys.exit(1 if bad else 0)
