# 9.12 вдвоём, коротко: друг видит неваляшку, у Принца есть метка стражи. python3 tests/online23.py
src = open('tests/online11.py').read(); i = src.index("        a = open_();"); j = src.index("b.close()", i); head, tail = src[:i], src[src.index("\n", j) + 1:]
body = '''        NODR = "0"
        a = open_(); a.evaluate("app.meta.d.own=['matr'];app.meta.d.hero='matr'"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['princ'];app.meta.d.hero='princ'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3)
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'}); ok('герои', J(a, 'g.me.hero') == 'matr' and J(d, 'g.me.hero') == 'princ')
        W = "(async()=>{const g=app.game;window.R_={fly:0,nev:0,sw:0,end:0,far:0,mk:0};const e0=g.evN23.bind(g);g.evN23=m=>{if(m.t==='nvs23')R_.sw++;if(m.t==='nve23')R_.end++;return e0(m)};for(let i=0;i<330;i++){for(const q of g.F22||[])if(q.fn==='nvF23')R_.fly++;if(g.nv23?.size)R_.nev++;if(g.zn23?.pr?.k>.5)R_.mk++;await new Promise(r=>setTimeout(r,25))}})()"
        for q in (a, d): q.evaluate("void " + W)
        a.evaluate("Object.assign(app.game.mouse,{x:760,y:300})"); d.evaluate("Object.assign(app.game.mouse,{x:300,y:300})"); time.sleep(.3); a.evaluate("app.game.press('RMB')"); time.sleep(1); d.evaluate("Object.assign(app.game.mouse,{x:900,y:300})"); time.sleep(7)
        Ra, Rd = a.evaluate("window.R_"), d.evaluate("window.R_"); ok('хозяин: кукла качалась и рассыпалась', Ra['nev'] > 2 and Ra['sw'] == 6 and Ra['end'] == 1, Ra); ok('друг видит то же', Rd['nev'] > 2 and Rd['sw'] == 6 and Rd['end'] == 1, Rd); ok('метка стражи у Принца', Rd['mk'] > 0 and Ra['mk'] == 0, Rd['mk'])
        ok('стража там же, где на сервере', d.evaluate("(()=>{const g=app.game,p=g.cur.players.find(q=>q.n===g.mn),v=g.pv[g.mn];return Math.max(...p.gd.map((e,i)=>Math.hypot(e.x-v.g9[i].x,e.z-v.g9[i].z)))})()") < 1.6)
        E_ = [e for q in (a, d) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close()
'''
exec(compile(head + body + tail, 'online22', 'exec'))
