# python3 tests/look.py '{"кадр":"js-код с H.*", ...}' — снимки в /tmp/s
import sys, time, subprocess, json, os
from playwright.sync_api import sync_playwright
jobs = json.loads(open(sys.argv[1]).read() if os.path.exists(sys.argv[1]) else sys.argv[1]); os.makedirs('/tmp/s', exist_ok=True)
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4199', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        pg = b.new_page(viewport={'width': 1280, 'height': 720}); errs = []
        pg.on('console', lambda m: errs.append(m.text[:600]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None); pg.on('pageerror', lambda e: errs.append('PAGE ' + str(e)[:300] + (e.stack or '')[:600]))
        pg.goto('http://localhost:4199/#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=180000); pg.evaluate("app.quality('1');app.stop=true"); time.sleep(1); pg.add_script_tag(path='tests/harness.js')
        for n, js in jobs.items():
            t = time.time()
            try:
                r = pg.evaluate('async()=>{const a=H.a,g=H.g;' + js + '}')
                if not n.startswith('_'): pg.evaluate('H.draw()'); time.sleep(.45); pg.screenshot(path=f'/tmp/s/{n}.jpg', type='jpeg', quality=84, timeout=120000)
                print(n, round(time.time() - t, 1), r if r is not None else '')
            except Exception as e: errs.append(f'{n}: {str(e)[:1400]}')
        print('ошибок', len(errs), *dict.fromkeys(errs), sep='\n'); b.close()
finally: srv.terminate()
