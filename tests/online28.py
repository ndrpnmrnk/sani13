# 9.19 вдвоём: хозяин играет Лучезаром, второй игрок (без картинки, tests/peer26.mjs) получает жар, призму, веер, перегрев и ульту. python3 tests/online28.py
src = open('tests/online11.py').read(); i = src.index("        a = open_();"); j = src.index("b.close()", i); head, tail = src[:i], src[src.index("\n", j) + 1:]
body = '''        NODR = "0"
        a = open_(); a.evaluate("app.meta.d.own=['luch','klaus'];app.meta.d.hero='luch';app.meta.d.tkS=1"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        pr = subprocess.Popen(['node', 'tests/peer26.mjs', code]); a.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(1.5); P = lambda: json.load(open('/tmp/peer.json'))
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); E = lambda t: [e for e in P()['ev'] if e['t'] == t]
        ok('играет Лучезар', J(a, 'g.me.hero') == 'luch' and any(p[0] == 'luch' for p in P()['pl']), P()['pl']); a.evaluate("(()=>{const g=app.game;const W=[[-31.2,-5],[-31.2,5],[-30.6,17.6],[-31.6,18.2],[-35.5,16],[-39,13]];let i=0;window.wk=setInterval(()=>{const L=g.L,w=W[i];if(!w){clearInterval(wk);return;}const d=Math.hypot(w[0]-L.x,w[1]-L.z);if(d<.5)i++;else{const k=Math.min(1,.45/d);L.x+=(w[0]-L.x)*k;L.z+=(w[1]-L.z)*k;}},50)})()"); time.sleep(9)
        ok('дошёл до арены, цели встали', J(a, 'g.arn()&&s.en.length>4'), J(a, '[L.x,L.z,s.en.length,g.me.ar]')); a.evaluate("(()=>{const g=app.game;window.am=setInterval(()=>{const e=[...g.v.values()].filter(e=>e.t>=35).sort((a,b)=>Math.hypot(a.x-g.L.x,a.z-g.L.z)-Math.hypot(b.x-g.L.x,b.z-g.L.z))[0];if(e){const q=g.project(e.x,1,e.z);g.mouse.x=q[0];g.mouse.y=q[1];}},60);g.mouse.d=true})()"); time.sleep(3); a.evaluate("app.game.mouse.d=false")
        ok('второй видит урон на арене', len(E('dm29')) > 2, len(E('dm29'))); a.evaluate("clearInterval(window.wk);clearInterval(window.am)")
        a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=12000); time.sleep(1); a.evaluate("app.game.press('Space')"); time.sleep(4.5); DEV({'k': 'god'})
        a.evaluate("(()=>{const g=app.game;g.mouse.x=innerWidth*.8;g.mouse.y=innerHeight*.5;g.mouse.d=true})()"); h = 0
        for _ in range(40):
            time.sleep(.25); q = [p for p in P()['pl'] if p[0] == 'luch'][0]; h = max(h, q[1] or 0)
            if E('par28'): break
        ok('второй видит нагрев и перегрев', h > .4 and len(E('par28')) >= 1, [h, len(E('par28'))]); a.evaluate("app.game.mouse.d=false"); time.sleep(1.8)
        a.evaluate("app.game.press('RMB')"); time.sleep(.9); a.evaluate("app.game.mouse.d=true"); time.sleep(1.2); a.evaluate("app.game.mouse.d=false"); ok('призма и веер дошли до обоих', len(E('prz28')) == 1 and len(E('fan28')) >= 1 and J(a, 'g.pz28.length') == 1, [len(E('prz28')), len(E('fan28'))])
        DEV({'k': 'ult'}); time.sleep(.6); print(J(a, 'g.me.ult')); a.evaluate("app.game.press('KeyQ')"); time.sleep(1.0); q = [p for p in P()['pl'] if p[0] == 'luch'][0]; a.evaluate("app.game.mouse.d=true"); time.sleep(5); a.evaluate("app.game.mouse.d=false"); ok('ульта: четыре выстрела у обоих', len(E('dez28')) == 4 and len(E('dzx28')) == 1 and q[3], [len(E('dez28')), q])
        E_ = [e for q in (a,) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close(); pr.terminate()
'''
exec(compile(head + body + tail, 'online28', 'exec'))
