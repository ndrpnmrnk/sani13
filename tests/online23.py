# 9.11 вдвоём, коротко: друг видит неваляшку и хлопок. python3 tests/online23.py
src = open('tests/online11.py').read(); i = src.index("        a = open_();"); j = src.index("b.close()", i); head, tail = src[:i], src[src.index("\n", j) + 1:]
body = '''        NODR = "0"
        a = open_(); a.evaluate("app.meta.d.own=['matr'];app.meta.d.hero='matr'"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['klaus'];app.meta.d.hero='klaus'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3)
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'}); ok('герои', J(a, 'g.me.hero') == 'matr' and J(d, 'g.me.hero') == 'klaus')
        W = "(async()=>{const g=app.game;window.R_={hid:0,k:0,tilt:0,pop:0};const e0=g.evN23.bind(g);g.evN23=m=>{if(m.t==='pophid')R_.pop=m.k+1;return e0(m)};for(let i=0;i<260;i++){for(const k in g.pv){const v=g.pv[k];if(v.nv&&g.cur?.players.find(p=>p.n===+k)?.hid){R_.hid++;R_.k=Math.max(R_.k,v.nv.k);R_.tilt=Math.max(R_.tilt,Math.hypot(v.nv.x,v.nv.z))}}await new Promise(r=>setTimeout(r,25))}})()"
        for q in (a, d): q.evaluate("void " + W)
        x0 = J(a, 'L.x'); a.evaluate("app.game.press('RMB')"); time.sleep(.2); a.evaluate("app.game.keys.KeyA=true"); time.sleep(.9); a.evaluate("app.game.keys.KeyA=false"); a.evaluate("app.game.press('RMB')"); time.sleep(4)
        Ra, Rd = a.evaluate("window.R_"), d.evaluate("window.R_"); ok('хозяин катится', Ra['hid'] > 2 and Ra['tilt'] > .1 and abs(J(a, 'L.x') - x0) > .8, [Ra, x0, J(a, 'L.x')]); ok('друг видит неваляшку и хлопок', Rd['hid'] > 2 and Rd['pop'] > 0, Rd); ok('место сошлось', abs(J(a, 'L.x') - J(a, 'g.me.x')) < .6)
        E_ = [e for q in (a, d) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close()
'''
exec(compile(head + body + tail, 'online22', 'exec'))
