# 9.0 вдвоём: условия забега, потерянные события дороги, вещи и книга. python3 tests/online13.py
import re, subprocess, time
src = open('tests/online11.py').read(); W = ['node', 'node_modules/wrangler/wrangler-dist/cli.js', 'dev', '--port', '8787', '--var', 'SESSION_SECRET:test', '--var', 'DEV:1', '-c', 'wrangler.toml']
head = src[:src.index("        a = open_();")]; body = '''        a = open_(); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(.5)
        for q in (a, d): q.evaluate("app.meta.d.eq='bag';app.net.send({t:'meta',m:{lvl:9,eq:'bag'}})")
        a.evaluate("app.ui.stand('go')"); a.wait_for_selector('.cn14', timeout=5000); a.click('.g14 button[data-k=bur]'); a.click('.g14 button[data-k=cold]'); time.sleep(.6); ok('гость видит условия', d.evaluate("app.game.roster.cond.join()") == 'bur,cold', d.evaluate("app.game.roster.cond.join()")); d.evaluate("app.net.send({t:'cond',k:'two'})"); time.sleep(.4); ok('гость условия не меняет', a.evaluate("app.game.roster.cond.length") == 2)
        d.evaluate("(()=>{const g=app.game,o=g.ev.bind(g);window.lost=0;g.ev=m=>{if((m.t==='ext'||m.t==='fork'||m.t==='way')&&window.lost<2){window.lost++;return}return o(m)}})()")
        a.click('#go'); a.wait_for_function("app.game.phase==='ride'", timeout=9000); d.wait_for_function("app.game.phase==='ride'", timeout=9000); time.sleep(3); ok('сумка на обоих', a.evaluate("app.game.me.eq[0]?.k") == 'bag' and d.evaluate("app.game.me.eq[0]?.k") == 'bag')
        d.evaluate("app.game.press('Tab')"); time.sleep(.9); ok('книга открылась', d.evaluate("!!document.querySelector('.bk14.on canvas')")); d.click('.bk14 [data-q="s:0"]'); time.sleep(.8); ok('снял в сумку', d.evaluate("!app.game.me.eq[0]&&app.game.info(app.game.mn).bag14.length===1")); d.click('.bk14 [data-q="b:0"]'); time.sleep(.8); ok('надел обратно', d.evaluate("app.game.me.eq[0]?.k") == 'bag'); d.keyboard.press('Escape'); time.sleep(.5); ok('Esc закрыл книгу, а не игру', d.evaluate("!document.querySelector('.bk14')&&!app.game.paused"))
        DEV = lambda q: a.evaluate("app.game.net.send(" + __import__('json').dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'}); DEV({'k': 'to', 'o': 'fork', 'L': 40}); S = lambda q: q.evaluate("(()=>{const g=app.game,s=g.last;const N=window.app.route(g.seed).nodes;return [g.phase,Math.round(g.S),s.ni,N.length,N.map(n=>n.t+(n.o||'')+(n.k||'')+Math.round(n.s)).join('|'),s.obj?.k]})()")
        t0 = time.time()
        while time.time() - t0 < 60 and S(a)[5] != 'fork': time.sleep(.5)
        time.sleep(4); print('развилка', S(a)[0], S(a)[5], 'потеряно', d.evaluate('lost')); ok('развилка видна обоим, хотя у гостя событие пропало', a.evaluate("!!app.ui.fk||!!app.ui.fe") and d.evaluate("!!app.ui.fk||!!app.ui.fe"), [a.evaluate("!!app.ui.fk"), d.evaluate("!!app.ui.fk")])
        for q in (a, d): q.evaluate("app.net.send({t:'vote',i:0})")
        time.sleep(12); L = [S(q) for q in (a, d)]; print(L[0][:4], L[1][:4], 'потеряно', d.evaluate('lost')); ok('дорога у обоих одинаковая', L[0][4] == L[1][4], [L[0][4][-160:], L[1][4][-160:]])
        DEV({'k': 'to', 'o': 'boss', 'b': 'vagon', 'L': 285}); time.sleep(9); V = lambda q: q.evaluate("[...app.game.v.values()].filter(e=>e.t>32).map(e=>[e.t,Math.round(e.x),e.lv])"); va, vd = V(a), V(d); print('вагоноед', va, vd); ok('Вагоноед и нарывы у обоих', len(va) >= 3 and len(vd) == len(va)); time.sleep(12); ok('бой идёт', len(V(a)) > 0, [V(a), a.evaluate("app.game.last.train.hp")])
        E_ = [e for q in (a, d) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:3]); b.close()
'''
exec(head + body + src[src.index('finally: sv'):])
