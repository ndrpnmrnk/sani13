# 9.10 вдвоём, коротко: друг видит прыжок на ракете, упряжку, бросок мешка. python3 tests/online22.py
src = open('tests/online11.py').read(); i = src.index("        a = open_();"); j = src.index("b.close()", i); head, tail = src[:i], src[src.index("\n", j) + 1:]
body = '''        NODR = "0"
        a = open_(); a.evaluate("app.meta.d.own=['piro'];app.meta.d.hero='piro'"); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['klaus'];app.meta.d.hero='klaus'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5); a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3)
        J = lambda g, q: g.evaluate('(()=>{const g=app.game,s=g.last,L=g.L;return ' + q + '})()'); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'}); ok('герои', J(a, 'g.me.hero') == 'piro' and J(d, 'g.me.hero') == 'klaus')
        W = "(async()=>{const g=app.game;window.R_={fj:0,sl:0,sk:0,dy:0,dar:0};for(let i=0;i<500;i++){for(const k in g.pv){const v=g.pv[k];if(v.fj&&+k!==g.mn){R_.fj++;R_.dy=Math.max(R_.dy,v.y-g.Y(1))}}for(const q of g.F22||[]){if(q.fn==='sled22')R_.sl++;if(q.fn==='sak22')R_.sk++;if(q.fn==='dar22')R_.dar++}await new Promise(r=>setTimeout(r,16))}})()"
        for q in (a, d): q.evaluate("void " + W)
        a.evaluate("(async()=>{const g=app.game;for(let i=0;i<8;i++){const o=g.project(g.L.x,g.L.y+.6,g.L.z);g.mouse.x=o[0];g.mouse.y=o[1];g.mouse.d=true;await new Promise(r=>setTimeout(r,40))}g.mouse.d=false})()"); time.sleep(1.4); mine = J(a, "[!!L.rj,+L.x.toFixed(1),+L.z.toFixed(1),L.lv]")
        d.evaluate("Object.assign(app.game.mouse,{x:700,y:270});app.game.press('RMB')"); time.sleep(.8); d.evaluate("app.game.press('RMB')"); time.sleep(1); DEV({'k': 'ult'}); time.sleep(.5); d.evaluate("app.game.press('KeyQ')"); time.sleep(4)
        Rd, Ra = d.evaluate("window.R_"), a.evaluate("window.R_"); ok('друг видит прыжок', Rd['fj'] > 2 and Rd['dy'] > .4, Rd); ok('прыжок закончился, место сошлось', not mine[0] and abs(J(a, 'L.x') - J(a, 'g.me.x')) < .6, mine); ok('хозяин видит мешок, упряжку и подарки', Ra['sk'] > 3 and Ra['sl'] > 10 and Ra['dar'] > 3, Ra)
        E_ = [e for q in (a, d) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close()
'''
exec(compile(head + body + tail, 'online22', 'exec'))
