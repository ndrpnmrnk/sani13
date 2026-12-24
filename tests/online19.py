# Гнилой мост вдвоём: крен одинаковый у обоих, держат ровно, потом срыв видят оба. python3 tests/online19.py
src = open('tests/online11.py').read(); head = src[:src.index("        a = open_();")]; body = '''        a = open_(); a.evaluate("app.meta.d.tut=1;app.meta.d.tkS=1"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['sneg'];app.meta.d.hero='sneg'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')")
        for q in (a, d): q.wait_for_function("app.game.phase==='ride'", timeout=15000)
        DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'}); DEV({'k': 'most'}); a.wait_for_function("app.game.last.obj?.k==='most'", timeout=20000); time.sleep(.5)
        ok('мост у обоих', all(q.evaluate("app.game.last.obj?.k==='most'") for q in (a, d)))
        BOT = "(()=>{const g=app.game;clearInterval(window.IV);window.IV=setInterval(()=>{const o=g.last.obj,L=g.L;if(o?.k!=='most'||g.fl18)return;L.lv=1;L.x=-3.4;const z=window.STAY?1.4:o.st===3?-1.4:o.st===4?1.4:0;L.z+=Math.max(-.3,Math.min(.3,z-L.z));},50)})()"
        for q in (a, d): q.evaluate(BOT)
        a.wait_for_function("app.game.last.obj?.st>2", timeout=40000); mx = 0
        for i in range(8): time.sleep(1); A, D = [q.evaluate("[app.game.last.obj?.p??-1,app.game.last.obj?.hot||0,app.game.tl13||0]") for q in (a, d)]; mx = max(mx, abs(A[0] - D[0]), abs(A[2] - D[2]) / 2)
        ok('крен одинаковый', mx < .15, round(mx, 3)); ok('держат', A[1] < 200, A)
        for q in (a, d): q.evaluate("window.STAY=1")
        try: a.wait_for_function("!!app.game.fl18", timeout=60000); f = 1
        except Exception: f = 0
        dn = a.evaluate("app.game.last.obj?.done"); time.sleep(1); fd = d.evaluate("!!app.game.fl18"); ok('сорвались у обоих', f and fd or dn, [f, fd, dn])
        if f: time.sleep(5); T_ = [q.evaluate("document.querySelector('.ov h2')?.textContent") for q in (a, d)]; ok('итог у обоих', all(t and 'пропасть' in t for t in T_), T_)
        for q in (a, d): e = [x for x in q.errs if 'ERR_' not in x and 'Failed to load' not in x]; ok('без ошибок', not e, e[:3])
        print('ошибок:', bad)
'''
exec(head + body + src[src.index('finally: sv'):])
