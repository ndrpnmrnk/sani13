# Скорость кадра: python3 tests/perf.py [папка]. Пять локаций и тяжёлый бой на высокой графике, код игры и рисование отдельно, и проверка умного разрешения
import subprocess, time, sys, json
from playwright.sync_api import sync_playwright
D = sys.argv[1] if len(sys.argv) > 1 else '.'
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', '4237', '--strictPort'], cwd=D, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(2)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = b.new_page(viewport={'width': 960, 'height': 540}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        pg.add_init_script("localStorage.setItem('sani_gfx','1'); localStorage.setItem('sani_meta', JSON.stringify({v:1,bells:900,own:['klaus'],out:{},sk:{},paints:[0],pt:0,hero:'klaus',pity:0,tut:1,xp:0}))")
        pg.goto('http://localhost:4237/#dev'); time.sleep(10); pg.keyboard.press('KeyZ'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=90000); time.sleep(2)
        if pg.query_selector('#go'): pg.eval_on_selector('#go', 'e=>e.click()'); time.sleep(3)
        pg.evaluate("(()=>{const g=app.game.g,d=Object.getPrototypeOf(g).draw;window.DR=0;g.draw=function(){if(window.DR)return d.apply(this)};const G=app.game,u=G.update;window.JS=[];G.update=function(t){const a=performance.now();u.call(this,t);JS.push(performance.now()-a)}})()"); time.sleep(12)
        pg.evaluate("app.ui.stand('go')"); pg.wait_for_function("app.game.phase==='ride'", timeout=20000)
        pg.evaluate("(()=>{const s=app.net.sim;s.director=()=>{};window.FT=0;setInterval(()=>{const p=s.act()[0];p.inv=9;p.hp=p.maxhp;s.train.hp=100;s.train.heat=80;s.inc=null;if(!FT)s.en=[];else if(s.en.length&&s.en.length<45)for(let i=0;i<4;i++)s.spawn(s.en[0].t,-20+Math.random()*30,(Math.random()<.5?-1:1)*(5+Math.random()*4),0)},60)})()")
        M = """()=>{const g=app.game.g,c=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0],q=document.createElement('canvas');q.width=q.height=1;const x=q.getContext('2d'),T=[],r=g.r,o=r.render;let tri=0;r.render=function(s,k){o.call(this,s,k);if(s===g.scene)tri=r.info.render.triangles};DR=1;for(let i=0;i<9;i++){const t=performance.now();g.draw();x.drawImage(c,0,0,1,1);x.getImageData(0,0,1,1);T.push(performance.now()-t)}DR=0;r.render=o;T.sort((a,b)=>a-b);const J=JS.slice(-200).sort((a,b)=>a-b);return [Math.round(T[3]),Math.round(tri/1000),+J[J.length>>1].toFixed(2),+J[J.length*.95|0].toFixed(2)]}"""
        print('место: рисование мс (программная видеокарта), тысяч треугольников, код игры мс обычно и в худших 5%')
        for k in ('city', 'forest', 'ice', 'zavod', 'park'):
            pg.evaluate("""k=>{const s=app.net.sim,N=app.route(s.seed),b=N.bio.find(b=>b.k===k),S=(b.s0+Math.min(b.s1,b.s0+1800))/2;s.ni=N.nodes.findIndex(n=>n.s>S+120);s.phase='ride';s.obj=null;s.stalls=null;s.train.S=S;s.train.v=6;app.game.jump=1}""", k); time.sleep(5); print(k, pg.evaluate(M), flush=True)
        pg.evaluate("FT=1;app.net.sim.dev({k:'to',o:'stop',w:'nest',L:24})"); time.sleep(16); print('бой, врагов', pg.evaluate("app.net.sim.en.length"), pg.evaluate(M), flush=True)
        if pg.evaluate("!!app.pf"):   # подставляем время видеокарты: 11 мс при полном разрешении, монитор 144 Гц. Игра должна сама прийти к бюджету 6,9 мс
            print('умное разрешение', pg.evaluate("""async()=>{const g=app.game.g,o=[];app.pf.hz=144;app.pf.B=1000/144;g.tq=1;g.gn=9;g.gpu0=g.gpu1=()=>{};for(const [n,ms] of [['тяжело',11],['средне',7.6],['легко',4]]){for(let i=0;i<60;i++){g.gms=1.2+(ms-1.2)*g.rs*g.rs;await new Promise(r=>setTimeout(r,70))}o.push([n+' '+ms+' мс','стало '+(1.2+(ms-1.2)*g.rs*g.rs).toFixed(1)+' мс','разрешение '+Math.round(g.rs*100)+'%'])}return JSON.stringify(o)}"""))
        print('ошибки', errs[:2]); b.close()
finally: srv.terminate()
