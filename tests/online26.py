# 9.17 вдвоём (второй игрок без картинки, tests/peer26.mjs): смена первого вагона видна обоим, ёлка и дорога общие, стрелочницу спасают и она остаётся у обоих. python3 tests/online26.py
src = open('tests/online11.py').read(); i = src.index("        a = open_();"); j = src.index("b.close()", i); head, tail = src[:i], src[src.index("\n", j) + 1:]
body = '''        NODR = "0"
        a = open_(); a.evaluate("app.meta.d.own=['klaus'];app.meta.d.hero='klaus';app.meta.d.tkS=1;app.meta.d.np={...app.meta.d.np,o:['mash','sad'],nw:[],c:['tesla','gun'],g:{mini:9,ice:9,hunt:9},pl:'hunt'}"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        pr = subprocess.Popen(['node', 'tests/peer26.mjs', code]); a.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(1.5); P = lambda: json.load(open('/tmp/peer.json'))
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")")
        ok('дома видны обоим', J(a, 'g.roster.tm.o.join()') == 'mash,sad' == ','.join(P()['o'] or []), P())
        a.evaluate("app.game.net.send({t:'set26',k:'tree',v:'hunt'})"); a.evaluate("app.game.net.send({t:'set26',k:'car',v:'tesla'})"); time.sleep(1.2); ok('замену вагона видят оба, ролик только у того, кто выбрал', J(a, '!!g.sw26&&g.sw26.me') and any(e['t'] == 'set26' and e['v'] == 'tesla' for e in P()['ev']), P()['ev'])
        for _ in range(40):
            if not J(a, '!!g.sw26'): break
            time.sleep(1)
        ok('вагон прицеплен у обоих', 'tesla' in J(a, 's.cars.join()') and 'tesla' in str(P()['cars']), P()['cars']); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=12000); time.sleep(3); ok('хищница едет у обоих', J(a, 'g.tr26.k') == 'hunt' == P()['tr']['k'], P()['tr'])
        DEV({'k': 'god'}); DEV({'k': 'site', 'o': 'budka'}); a.wait_for_function("app.game.last.obj&&app.game.last.obj.k==='budka'&&app.game.phase==='stop'", timeout=25000)
        a.evaluate("""window.GO=(x,z,r=.5,T=14)=>new Promise(done=>{const g=app.game,K=g.keys,t0=performance.now(),i=setInterval(()=>{const dx=x-g.L.x,dz=z-g.L.z,e=Math.hypot(dx,dz)<r||performance.now()-t0>T*1000;K.KeyA=!e&&dx<-.25;K.KeyD=!e&&dx>.25;K.KeyW=!e&&dz<-.25;K.KeyS=!e&&dz>.25;if(e){clearInterval(i);done([g.L.x,g.L.z,g.L.lv])}},30)})""")
        print(a.evaluate("GO(-6.6,0,.35)"), a.evaluate("GO(-6.6,-6,1)"))
        for _ in range(9):
            if J(a, 's.obj.st') != 1: break
            DEV({'k': 'god'}); h = J(a, 's.obj.hot'); w = a.evaluate("(()=>{const o=app.game.last.obj,p=[[-13.6,-13.2],[1.2,-11.6],[15,-14]][Math.round(o.cells[o.hot]*3)];return GO(p[0],p[1],.6)})()"); DEV({'k': 'god'}); time.sleep(.2); a.evaluate("app.game.keys.KeyE=true"); [time.sleep(.2) for _ in range(15) if J(a, 's.obj.st===1&&s.obj.hot') == h]; print(w, h, J(a, '[s.obj.hot,g.use&&g.use.k,g.me.down]')); a.evaluate("app.game.keys.KeyE=false")
        time.sleep(.8); ok('рычаги сработали по порядку', J(a, 's.obj.st') >= 2 and P()['st'] >= 2, J(a, 's.obj.sq||s.obj.hot')); a.wait_for_function("app.game.last.obj.st===3", timeout=15000); time.sleep(.5); DEV({'k': 'god'})
        a.evaluate("(()=>{const q=app.game.last.pas.find(q=>q.k>3);return GO(q.x+.6,q.z+.6,.8)})()"); time.sleep(.5); a.evaluate("app.game.press('KeyE')"); a.evaluate("app.game.keys.KeyE=true"); time.sleep(.5); a.evaluate("app.game.keys.KeyE=false"); time.sleep(.5); ok('стрелочница идёт следом', any(q['k'] == 6 and q['st'] > 0 for q in P()['pas'] or []), P()['pas'])
        DEV({'k': 'god'}); print(a.evaluate("GO(-6.6,-5,.6)"), a.evaluate("GO(-6.6,0,.5,5)")); a.wait_for_function("app.game.last.pas.some(q=>q.k===6&&q.lv>0)||app.game.phase==='ride'", timeout=40000); print(J(a, "[g.phase,JSON.stringify(s.pas)]")); a.wait_for_function("app.game.phase==='ride'", timeout=30000); DEV({'k': 'to', 'o': 'station'}); 
        for _ in range(150):
            if J(a, "app.meta.d.np.o.includes('str')"): break
            DEV({'k': 'god'}); time.sleep(1)   # у вокзала до 100 секунд отбиваются от оставшихся
        ok('стрелочница осталась у обоих', J(a, "app.meta.d.np.o.join()") == 'mash,sad,str' and any(e['t'] == 'save26' for e in P()['ev']), [J(a, 'app.meta.d.np'), J(a, 'g.phase'), [e['t'] for e in P()['ev']]]); pr.terminate()
        E_ = [e for q in (a,) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close(); pr.terminate()
'''
exec(compile(head + body + tail, 'online26', 'exec'))
