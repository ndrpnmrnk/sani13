# звук ролика: удары, выстрелы и голоса считает движок игры, без записи с экрана. python3 run.py события.json длина выход_префикс
import sys, json, base64, os, http.server, threading, functools
from playwright.sync_api import sync_playwright
EV, LEN, OUT = json.load(open(sys.argv[1])), float(sys.argv[2]), sys.argv[3]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s, p): p = p.split('?')[0]; return '/home/claude/sani13/public/assets/' + p[3:] if p.startswith('/A/') else '/tmp/film/au' + p
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 4377), H); threading.Thread(target=srv.serve_forever, daemon=True).start(); open('/tmp/film/au/i.html', 'w').write('<!doctype html><script src=au.js></script>')
JS = """async([ev,len,part])=>{const SR=48000,oc=new OfflineAudioContext(2,Math.ceil(len*SR),SR),o2=new OfflineAudioContext(1,SR,SR);let k=0;window.AudioContext=function(){return k++?o2:oc};const A=new AU();A.sfx=1;A.vo=1;A.init();await A.bank();for(let i=0;i<100&&!A.bk;i++)await new Promise(r=>setTimeout(r,50));
 const V=await (await fetch('/A/vo/vo.json')).json(),vb={};for(const h in V){const b=await (await fetch('/A/vo/'+h+'.mp3')).arrayBuffer();vb[h]=await new OfflineAudioContext(1,1,24000).decodeAudioData(b)}
 const Q=new Map();for(const e of ev){const t=Math.max(0,Math.round(e[0]*SR/128)*128/SR);if(t>=len)continue;(Q.get(t)||Q.set(t,[]).get(t)).push(e)}
 const fire=(t,L)=>{for(const e of L){if(e[1]==='vo'){if(part!=='vo')continue;const [,,h,key,i,g]=e,[t0,d,gk=1]=V[h].s[key][i],s=oc.createBufferSource(),G=oc.createGain(),F=oc.createBiquadFilter();s.buffer=vb[h];F.type='lowpass';F.frequency.value=9500;G.gain.value=g*gk;s.connect(F);F.connect(G);G.connect(A.V);s.start(t,t0,d)}else if(part==='sfx'){if(e[1]==='chug'){A.n(t,.1,e[2]?620:900,160,(e[2]?.07:.12)*e[3],'lowpass',1,.008);if(!(e[2]&1))A.o(t,.05,78,52,.1*e[3])}else A.play(e[1],e[2])}}};
 for(const [t,L] of Q){if(t===0)fire(0,L);else oc.suspend(t).then(()=>{try{fire(t,L)}catch(x){console.log(''+x)}oc.resume()})}
 const b=await oc.startRendering(),n=b.length,f=new Float32Array(n*2),l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<n;i++){f[2*i]=l[i];f[2*i+1]=r[i]}const u=new Uint8Array(f.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)}"""
with sync_playwright() as p:
    b = p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']); pg = b.new_page(); pg.on('console', lambda m: print('стр', m.text[:200])); pg.on('pageerror', lambda e: print('ошибка', str(e)[:300])); pg.goto('http://127.0.0.1:4377/i.html')
    for part in ['sfx', 'vo']: open(f'{OUT}_{part}.f32', 'wb').write(base64.b64decode(pg.evaluate(JS, [EV, LEN, part])))
    b.close()
