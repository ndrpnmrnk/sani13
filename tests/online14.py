# 9.1 вдвоём: гардероб, напасти на развилке, вагонетка, крыса верхом на враге, плавность погони. python3 tests/online14.py
import time
src = open('tests/online11.py').read(); head = src[:src.index("        a = open_();")]; body = '''        a = open_(); a.set_viewport_size({'width': 1280, 'height': 720}); a.evaluate("window.DR=0;{const g=app.game.g,d=Object.getPrototypeOf(g).draw;g.draw=function(...x){if(window.DR)return d.apply(this,x)}}")
        def shot(q, n): q.evaluate('window.DR=1'); time.sleep(3.5); q.screenshot(path='/tmp/s/' + n + '.png'); q.evaluate('window.DR=0')
        WD = "Object.assign(app.meta.d,{own:['topt','sneg'],hero:'%s',wd:{w:[null,null,null],c:[{k:K[0],l:3,m:3},{k:K[1],l:1,m:1},{k:K[2],l:2,m:3},{k:K[5],l:2,m:2},{k:K[8],l:1,m:1}],run:null,ret:null,t:Date.now()}})"
        EK = 'const K=' + json.dumps(KEYS) + ';'
        a.evaluate('{' + EK + WD % 'topt' + '}'); a.evaluate('app.ui.phone()'); a.fill('#nm', 'Андрій'); a.click('#cr'); a.wait_for_function('app.game.roster&&app.net.code', timeout=15000); time.sleep(1); a.click('#x'); code = a.evaluate('app.net.code')
        d = open_('?room=' + code); d.evaluate("app.meta.d.own=['sneg'];app.meta.d.hero='sneg'"); d.fill('#nm', 'Макс'); d.click('#jf .btn'); d.wait_for_function('app.game.roster&&app.game.roster.list.length==2', timeout=15000); time.sleep(1)
        a.evaluate("app.ui.stand('eq')"); time.sleep(1); a.click('.gr14 [data-q="c:0"]'); time.sleep(.4); c = a.locator('.gr14 [data-q="c:1"]').bounding_box(); SL = a.evaluate("[0,1,2].find(i=>i===app.EQs[app.meta.d.wd.c[1].k].s)") if a.evaluate('!!app.EQs') else SLOT1; t = a.locator('.sl14 [data-q="s:%d"]' % SL).bounding_box(); a.mouse.move(c['x'] + 20, c['y'] + 20); a.mouse.down(); a.mouse.move(c['x'] - 60, c['y'] + 40, steps=4); a.mouse.move(t['x'] + 25, t['y'] + 25, steps=5); a.mouse.up(); time.sleep(.8)
        ok('две вещи надеты: щелчком и перетаскиванием', a.evaluate("app.meta.d.wd.w.filter(Boolean).length") == 2, a.evaluate("JSON.stringify(app.meta.d.wd)")); ok('гость видит вещи на герое', d.evaluate("(app.game.last.players.find(p=>p.n!==app.game.mn).eq||[]).filter(Boolean).length") == 2); shot(a, 'ward'); a.click('.wd14 .bk'); time.sleep(.5); shot(a, 'hub')
        a.keyboard.press('Tab'); time.sleep(1); shot(a, 'tab'); B = lambda: a.evaluate("[...document.querySelectorAll('.bk14 button')].slice(0,5).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.x),Math.round(r.y)]})"); a.keyboard.press('Escape'); time.sleep(.5)
        a.evaluate("app.ui.stand('go')"); a.wait_for_function("app.game.phase==='ride'", timeout=9000); d.wait_for_function("app.game.phase==='ride'", timeout=9000); ok('окна условий нет', not a.query_selector('.cn14')); time.sleep(3); DEV = lambda q: a.evaluate("app.game.net.send(" + json.dumps({'t': 'dev', **q}) + ")"); DEV({'k': 'god'})
        # плавность: каждый кадр пишем скорость врагов на снегу у обоих
        REC = "(()=>{const g=app.game,o=window.J={n:0,j:0,b:0,mx:0},pv=new Map();const f=()=>{if(window.J!==o)return;const t=performance.now()/1000;for(const [i,e] of g.v){if(e.lv!==0||![0,1,4,7,8].includes(e.t)||e.hp<=0)continue;const q=pv.get(i);if(q&&t-q.t<.12&&t>q.t){const v=(e.x-q.x)/(t-q.t);if(q.v!==undefined){o.n++;const a=Math.abs(v-q.v);o.j+=a;if(a>9)o.b++;o.mx=Math.max(o.mx,a)}pv.set(i,{x:e.x,t,v})}else pv.set(i,{x:e.x,t})}requestAnimationFrame(f)};f()})()"
        a.wait_for_function("[...app.game.v.values()].filter(e=>e.lv===0&&e.hp>0).length>2", timeout=90000); [q.evaluate(REC) for q in (a, d)]; time.sleep(14); L = [q.evaluate("(()=>{const o=window.J;window.J=0;return [o.n,+(o.j/o.n).toFixed(2),o.b,+o.mx.toFixed(1),app.game.dryT||0]})()") for q in (a, d)]; print('кадров, средний скачок м/с, резких, макс', L); ok('погоня без рывков у обоих', all(q[0] > 50 and q[2] / q[0] < .02 for q in L), L); shot(a, 'ride')
        # крыса верхом
        J0 = "(()=>{const g=app.game,L=g.L;let b=null,bd=99;for(const e of g.v.values()){if(e.t>31||e.t>19&&e.t<23||e.hp<=0)continue;const q=Math.hypot(e.x-L.x,e.z-L.z);if(q<bd&&q<12){bd=q;b=e}}if(!b)return 0;g.net.send({t:'abl',a:Math.atan2(b.z-L.z,b.x-L.x),d:bd});return 1})()"
        ok_ = 0
        DEV({'k': 'foe', 'n': d.evaluate('app.game.mn'), 'i': 2}); DEV({'k': 'god'}); time.sleep(.5)
        for _ in range(60):
            if a.evaluate("app.game.me.jk"): ok_ = 1; break
            a.evaluate(J0); time.sleep(.7)
        ok('крыса на враге', ok_ == 1)
        if ok_:
            a.evaluate("app.game.L.jz=0"); shot(a, 'rat'); print('верхом', a.evaluate("JSON.stringify([app.game.me.jk,app.game.v.get(app.game.me.jk)?.hp,document.querySelector('.jk14')?.innerText])")); a.keyboard.press('Space'); time.sleep(.7); ok('спрыгнула обратно', a.evaluate("!app.game.me.jk"))
        # развилка с напастью
        DEV({'k': 'to', 'o': 'fork', 'L': 40}); a.wait_for_function("!!app.ui.fk||!!app.ui.fe", timeout=60000); time.sleep(3); shot(a, 'fork'); n = a.evaluate("(app.game.roster.crs||[]).length"); V = a.evaluate("[...document.querySelectorAll('.wy')].findIndex(e=>e.querySelector('.jx'))"); CR = a.evaluate("[...document.querySelectorAll('.fk14,.crs14,.cu14')].length"); print('напасти до', n, 'плашек', CR)
        for q in (a, d): q.evaluate("app.net.send({t:'vote',i:%d})" % V)
        time.sleep(12); C2 = [q.evaluate("JSON.stringify(app.game.roster.crs||[])") for q in (a, d)]; print('напасти после', C2); ok('напасть есть и одинаковая у обоих', C2[0] == C2[1] and C2[0] != '[]'); shot(a, 'curse')
        a.keyboard.press('Tab'); time.sleep(1); shot(a, 'tab2'); a.keyboard.press('Escape'); time.sleep(.4)
        # вагонетка
        [q.evaluate("(()=>{const s=app.game.last,n=app.route(app.game.seed).nodes.find((n,i)=>i>=s.ni&&n.t==='stop');n.o='cart';n.sp=null})()") for q in (a, d)]; DEV({'k': 'to', 'o': 'stop', 'w': 'cart', 'L': 70}); DEV({'k': 'god'}); a.wait_for_function("app.game.last.obj?.k==='cart'&&app.game.phase==='stop'", timeout=90000); time.sleep(2); shot(a, 'cart0')
        a.evaluate("(async()=>{const g=app.game;for(let i=0;i<260;i++){const L=g.L,q=g.last.obj?.nests?.[0];if(!q)break;const T=L.lv||L.z<4?[-7.4,6.5]:[q.x-1.1,q.z],dx=T[0]-L.x,dz=T[1]-L.z,k=Math.min(1,.55/(Math.hypot(dx,dz)||1));L.x+=dx*k;L.z+=dz*k;if(Math.abs(L.z)>2.2)L.lv=0;L.vx=L.vz=0;await new Promise(r=>setTimeout(r,60))}})()")
        shot(a, 'cart1'); print('вагонетка', [q.evaluate("JSON.stringify([app.game.last.obj?.nests,app.game.last.obj?.v])") for q in (a, d)])
        DEV({'k': 'lose'}); time.sleep(3); shot(a, 'end'); ok('надетое минус один заезд, износилось только последнее, склад цел', a.evaluate("app.meta.d.wd.w.filter(Boolean).every(w=>w.l>0&&w.l<w.m)") and a.evaluate("app.meta.d.wd.c.filter(Boolean).length") >= 3, a.evaluate("JSON.stringify(app.meta.d.wd)"))
        E_ = [e for q in (a, d) for e in q.errs if 'net::' not in e and 'Failed to load' not in e]; ok('ошибок на страницах нет', not E_, E_[:4]); b.close()
'''
import json, subprocess as sp
I_ = json.loads(sp.check_output(['node', '--input-type=module', '-e', "import {EQ} from './shared/eq13.js';console.log(JSON.stringify(Object.entries(EQ).map(([k,e])=>[k,e.s])))"])); by = [next(q for q in I_ if q[1] == i) for i in (0, 1, 2)]; rest = [q for q in I_ if q not in by]
KEYS = [q[0] for q in by + rest]; SLOT1 = by[1][1]
exec(head + body + src[src.index('finally: sv'):])
