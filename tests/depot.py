# python3 tests/depot.py — живой проход по депо кнопками, как у игрока: выбор героя, показ приёмов, подарок, возврат; ловит любую ошибку кадра
import subprocess, time, sys
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4199', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5); bad = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(ignore_default_args=['--autoplay-policy=no-user-gesture-required'], args=['--autoplay-policy=document-user-activation-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200] + ' | ' + (e.stack or '')[:500]))
        pg.on('console', lambda m: errs.append(m.text[:400]) if m.type == 'error' and 'Failed to load' not in m.text else None)
        pg.add_init_script("localStorage.setItem('sani_gfx','.6'); localStorage.setItem('sani_meta', JSON.stringify({v:1,bells:900,own:['samo','matr'],out:{},sk:{},paints:[0],pt:0,hero:'samo',pity:0,tut:1,xp:0}))")
        pg.goto('http://localhost:4199/#dev'); time.sleep(16);  # опрос страницы сам считается нажатием, поэтому просто ждём
        print('до нажатия', pg.inner_text('.load')); pg.keyboard.press('KeyZ'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=60000); time.sleep(1.5); print('звук после нажатия', pg.evaluate("[app.au.on, app.au.cur?.n, app.au.want, app.au.M.gain.value]")); pg.click('#go'); time.sleep(4)
        def say(n):
            global bad; u = list(dict.fromkeys(errs)); bad += len(u); f = pg.evaluate('(async()=>{let n=0;const u=app.ui.frame.bind(app.ui);app.ui.frame=()=>{n++;u()};await new Promise(r=>setTimeout(r,1500));app.ui.frame=u;return [n,app.ui.view,app.game.mode]})()'); print(n, 'кадры', f, 'ОШИБКИ ' + '\n   '.join(u) if u else 'чисто'); errs.clear()
        say('депо')
        for h in ['samo', 'klaus', 'sneg', 'nut', 'kramp', 'matr', 'samo']:
            pg.evaluate("app.ui.stand('hero')"); time.sleep(1.5); pg.eval_on_selector(f'.car button[data-h={h}]', 'e=>e.click()'); time.sleep(1)
            for d in 'kau': pg.eval_on_selector(f'.kit button[data-d={d}]', 'e=>e.click()'); time.sleep(1.4)
            say('выбор ' + h); pg.eval_on_selector('#ok', 'e=>e.click()'); time.sleep(2.2); say('вернулись ' + h)
        pg.evaluate("app.ui.stand('box')"); time.sleep(1.5); pg.eval_on_selector('#op','e=>e.click()'); time.sleep(6); say('подарок'); pg.eval_on_selector('.bk','e=>e.click()'); time.sleep(2); say('после подарка')
        print('громкость музыки, было и стало', pg.evaluate('''async()=>{const o=[];for(const nw of [0,1]){const c=new OfflineAudioContext(2,44100*20,44100),b=await c.decodeAudioData(await (await fetch('assets/m_depot2.mp3')).arrayBuffer()),s=c.createBufferSource();s.buffer=b;const g=c.createGain();g.gain.value=nw?.16:.28;s.connect(g);if(nw)g.connect(c.destination);else{const m=c.createDynamicsCompressor();m.threshold.value=-16;g.connect(m);m.connect(c.destination)}s.start();const d=(await c.startRendering()).getChannelData(0);let q=0;for(let i=44100;i<d.length;i++)q+=d[i]*d[i];o.push((10*Math.log10(q/(d.length-44100))).toFixed(1)+' дБ')}return o}''')); b.close()
finally: srv.terminate()
sys.exit(1 if bad else 0)
