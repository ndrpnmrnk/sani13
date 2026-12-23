# Раскраска одна на всех, и забег переживает перезапуск сервера: python3 tests/online12.py
import re, subprocess, time
src = open('tests/online11.py').read(); W = ['node', 'node_modules/wrangler/wrangler-dist/cli.js', 'dev', '--port', '8787', '--var', 'SESSION_SECRET:test', '--var', 'DEV:1', '-c', 'wrangler.toml']
head = src[:src.index("        a = open_();")]; body = '''        a = open_(); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5)
        for q in (a, d): q.evaluate("app.meta.d.pnt=[0,1,2,3,4,5,6];app.ui.stand('paint')")
        time.sleep(1.2); ok('гость не красит', d.evaluate("document.querySelector('#ok').disabled")); d.click('.sw.p5'); time.sleep(.4); print('у гостя', d.inner_text('#ok'), '|', d.inner_text('.nmz p')); ok('и чужую не ставит', d.evaluate("document.querySelector('#ok').disabled"))
        a.click('.sw.p4'); time.sleep(.4); a.click('#ok'); time.sleep(1.5); d.click('.bk'); time.sleep(1.5); ok('раскраска одна у всех', a.evaluate('app.game.g.pt') == 4 and d.evaluate('app.game.g.pt') == 4, [a.evaluate('app.game.g.pt'), d.evaluate('app.game.g.pt')])
        a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(12); S = lambda q: q.evaluate("(()=>{const g=app.game,s=g.last;return [g.phase,Math.round(g.S),s.ni,s.players.length,Math.round(s.train.heat)]})()"); s0 = S(a); print('до перезапуска', s0)
        subprocess.run(['pkill', '-P', str(sv.pid)]); sv.terminate(); sv.wait(); time.sleep(2.5); sv = subprocess.Popen(W, stdout=open('/tmp/wr2.log', 'w'), stderr=subprocess.STDOUT); time.sleep(14); s1 = S(a); s2 = S(d); print('после', s1, s2)
        ok('забег продолжился у обоих', s1[0] != 'lobby' and s1[1] >= s0[1] - 60 and s1[3] == 2 and s2[3] == 2 and abs(s1[1] - s2[1]) < 8); time.sleep(3); ok('поезд едет дальше', S(a)[1] > s1[1] or S(a)[0] == 'stop', S(a)); b.close()
'''
exec(head + body + src[src.index('finally: sv'):])
