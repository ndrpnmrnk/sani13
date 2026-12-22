# Загрузка при плохой сети: сорванные, зависшие и пропавшие файлы. python3 tests/load.py
import subprocess, time
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4197', '--strictPort'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1.5)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for name in ('обычная', 'срывы', 'зависание', 'файла нет'):
            pg = b.new_context().new_page(); seen = {}; held = []
            pg.route('**/config.js*', lambda r: r.fulfill(body="window.SANI_CONFIG={server:''}", content_type='text/javascript'))
            def h(r):
                n = r.request.url.split('/')[-1].split('?')[0]; seen[n] = seen.get(n, 0) + 1
                if name == 'срывы' and len(n) % 3 == 0 and seen[n] < 3: return r.abort()
                if name == 'зависание' and n in ('deco.glb', 'wolf_c.webp') and seen[n] == 1: held.append(r); return
                if name == 'файла нет' and n == 'stalls.glb': return r.fulfill(status=404, body='')
                r.continue_()
            pg.route('**/assets/*.glb*', h); pg.route('**/assets/*.webp*', h); t = time.time(); pg.goto('http://localhost:4197/')
            try: pg.wait_for_selector('#go, .lf', timeout=90000); print(name, round(time.time() - t, 1), 'с:', 'открылась' if pg.query_selector('#go') else pg.inner_text('.lf'), '| повторов', sum(v - 1 for v in seen.values()))
            except Exception as e: print(name, 'НЕ ОТКРЫЛАСЬ', str(e)[:80])
            pg.screenshot(path='/tmp/s/load.png'); pg.context.close()
        b.close()
finally: srv.terminate()
