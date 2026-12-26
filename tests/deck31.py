# Меняла и повторная карта: проходит обмен настоящими нажатиями и снимает экраны в /tmp/s
import subprocess, time, base64, json
from playwright.sync_api import sync_playwright
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4197', '--strictPort'], stdout=-3, stderr=-3); time.sleep(1.5); bad = 0
def ok(n, v, x=''):
    global bad; print('ok ' if v else 'ПЛОХО', n, x); bad += not v
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 1366, 'height': 768}); pg.on('pageerror', lambda e: print('PAGE', str(e)[:300])); pg.goto('http://localhost:4197/#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=180000); pg.evaluate("app.quality('1')"); pg.add_script_tag(path='tests/harness.js')
        pg.evaluate("""async()=>{const a=app,m=a.meta.d;m.tut=1;m.xp=99000;a.begin();await H.step(1);H.bot=false;const s=a.net.sim,p=s.act()[0];s.msg('me',{t:'start'});await H.step(3);s.cut=0;s.leg=4;s.en=[];s.director=()=>{};p.up={dmg:2,rage:1,ice:1,crit:1,hp:2,vamp:1,speed:1};const N=a.route(s.seed).nodes,i=N.findIndex(n=>n.t==='station'&&!n.big);s.ni=i;s.phase='ride';s.train.S=N[i].s;s.amb=1;s.aw31=3;await H.step(3);s.stalls[1]={k:'swap',x:-7.8,paid:0,by:[],pl:{[p.n]:s.offer13(p)}};s.roster();await H.step(.3);p.lv=0;p.x=-7.8;p.z=-7;a.game.L.x=-7.8;a.game.L.z=-7;a.game.L.lv=0;await H.step(.4);a.ui.cards(1);await H.step(.2);H.draw()}""")
        pg.screenshot(path='/tmp/s/sw1.png'); st = lambda: pg.evaluate("[app.ui.cd?.className, app.ui.sw31, app.net.sim.act()[0].up]"); s0 = st(); ok('видны все карты', pg.evaluate("document.querySelectorAll('.gr31 .c9').length") == 7, s0[0])
        pg.click('.gr31 [data-g="rage"]'); pg.wait_for_timeout(700); pg.evaluate('H.draw()'); pg.screenshot(path='/tmp/s/sw2.png'); ok('выбор взамен', 'st2' in st()[0], st()[1]); pg.click('.row3 [data-j="1"]'); pg.wait_for_timeout(700); pg.evaluate('H.draw()'); pg.screenshot(path='/tmp/s/sw3.png'); ok('спрашивает ещё раз', 'st3' in st()[0], st()[1]); up0 = st()[2]
        pg.click('.yn31 .no'); pg.wait_for_timeout(200); ok('назад', 'st2' in st()[0]); pg.click('.row3 [data-j]'); pg.wait_for_timeout(200); want = pg.evaluate("app.game.roster.stalls[1].pl[app.game.mn].get[app.ui.sw31.j]"); pg.click('.yn31 .ok'); pg.evaluate('H.step(.4)'); s1 = st(); ok('обмен прошёл', 'rage' not in s1[2] and s1[2].get(want, 0) == up0.get(want, 0) + 1 and s1[0] is None, [want, s1[2]])
        pg.evaluate("app.ui.gift('dmg',1,3)"); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/s/up1.png'); pg.wait_for_timeout(1100); pg.screenshot(path='/tmp/s/up2.png'); pg.evaluate("app.ui.gift('zap',0,1)"); pg.wait_for_timeout(900); pg.screenshot(path='/tmp/s/up3.png'); b.close()
finally: srv.terminate()
print('ошибок', bad); raise SystemExit(bad)
