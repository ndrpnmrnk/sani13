# film.py stills shots.js 'имя:0,1.2 имя2:.5' | film.py render shots.js имя...
import sys, time, subprocess, json, os, base64
from playwright.sync_api import sync_playwright
sys.path.insert(0, '/tmp/f2'); from tl import AT
ENC = ['-c:v', 'libx264', '-crf', '14', '-preset', 'veryfast', '-profile:v', 'high', '-g', '30', '-video_track_timescale', '15360', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']
CAP = {}; VF = {'depo': 'fade=t=in:st=0:d=1.2', 'final': 'fade=t=in:st=0:d=0.45:color=white'}; VF0 = {'star': 'fade=t=in:st=0:d=1.1', 'eyes': "curves=all='0/0 0.3/0.05 0.62/0.34 1/1':enable='gte(t,0.86)',drawbox=color=black:t=fill:enable='gte(t,2.17)'", 'klaus': 'fade=t=in:st=0:d=0.16:color=white', 'outro': 'fade=t=in:st=0:d=0.35:color=white'}
mode, sf, what = sys.argv[1], os.path.abspath(sys.argv[2]), ' '.join(sys.argv[3:]).split(); os.chdir('/home/claude/sani13'); W, H = (2560, 1440) if mode == 'render' else (int(os.environ.get('W', 768)), int(os.environ.get('W', 768)) * 9 // 16); PORT = os.environ.get('PORT', '4199'); FPS = 30
srv = subprocess.Popen(['node', 'node_modules/vite/bin/vite.js', 'preview', '--port', PORT, '--strictPort'], stdout=-3, stderr=-3); time.sleep(1.5)
def page(b):
    for c in b.contexts: c.close()
    pg = b.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: print('PAGE', str(e)[:300], flush=True)); pg.goto(f'http://localhost:{PORT}/#dev'); pg.wait_for_function('window.app && !document.querySelector(".load")', timeout=180000); pg.evaluate("app.quality('1');app.stop=true"); time.sleep(.5); pg.add_script_tag(path='/tmp/f2/three.js'); pg.add_script_tag(path='/tmp/f2/cine.js'); pg.add_script_tag(path='/tmp/f2/lib.js'); pg.add_script_tag(path=sf); return pg
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg = None; grp = None
        for w in what:
            name, _, ts = w.partition(':'); t0 = time.time()
            if mode == 'render' and os.path.exists(f'/tmp/f2/v/{name}.mp4'): continue
            try:
                if pg is None or pg.evaluate(f'S.{name}.g') != grp or grp is None:
                    if pg: pg.close()
                    pg = page(b); grp = pg.evaluate(f'S.{name}.g||null')
                r = pg.evaluate('async n=>{C.each=null;C.pre=C.base;C.am=null;C.heat=80;C.g.mouse.d=false;C.g.cam30=0;C.rec=false;const s=S[n];C.seed(s.seed||7);const r=await s.setup();C.seed((s.seed||7)+100);C.cutf=true;return r}', name); n = pg.evaluate(f'S.{name}.n')
                tag = f'{time.time()-t0:.0f}с'
                pg.evaluate("n=>{C.log.length=0;C.rec=true;C.t=0;C.go=async(n,i,draw)=>{const s=S[n],t=i/30;C.t=t;const v=s.speed?(typeof s.speed==='function'?s.speed(t):s.speed):1;if(!['depo','poezd','abor','vor','final','kl','ba','lu','kr','mu','gl'].includes(n))C.g.stL30=1;await s.act?.(t,i);const c=s.cam(t,i/s.n);if(c!==undefined)C.g.cam30=c;await C.step(v/30,draw)}}", name)
                if mode == 'stills':
                    want = sorted({min(n - 1, round(float(x) * FPS)) for x in ts.split(',')}) if ts else [0, n // 2, n - 1]; near = []
                    for i in range(max(want) + 1):
                        pg.evaluate('async([n,i,d])=>{await C.go(n,i,d);if(!d)C.mbn();}', [name, i, i in want])
                        if i in want: open(f'/tmp/f2/s/{name}_{want.index(i)}.jpg', 'wb').write(base64.b64decode(pg.evaluate('C.shot(.9)').split(',')[1])); near.append(pg.evaluate('C.near()'))
                    print(name, tag, f'{time.time()-t0:.0f}с', json.dumps(r, ensure_ascii=False), [round(i / 30, 2) for i in want], 'до объектива', near, pg.evaluate('S.' + name + '.info?.()'), flush=True)
                else:
                    n = AT[name][1]; pg.evaluate(f'S.{name}.n={n}'); tmp = f'/tmp/f2/v/{name}.part.mp4'; D = n / 30; fc, extra = VF.get(name, 'null'), []
                    if name in CAP: extra = ['-loop', '1', '-framerate', '30', '-t', f'{D:.4f}', '-i', f'/tmp/f2/{CAP[name]}.png']; fc = f"[0:v]{fc}[b];[1:v]format=rgba,fade=t=in:st=0.45:d=0.6:alpha=1,fade=t=out:st={D-.55:.3f}:d=0.45:alpha=1[t];[b][t]overlay=0:0:format=auto"
                    else: fc = f'[0:v]{fc}'
                    ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', *extra, '-filter_complex', fc + ',scale=1920:1080:flags=lanczos:out_range=tv:out_color_matrix=bt709,format=yuv420p[v]', '-map', '[v]', *ENC, tmp], stdin=subprocess.PIPE)
                    nr = []; pg.evaluate('C.cutf=true')
                    for i in range(n): q = pg.evaluate('async([n,i])=>{await C.go(n,i,true);const r=[C.shot(.95),C.near()];C.mbn();return r}', [name, i]); nr.append(q[1]); ff.stdin.write(base64.b64decode(q[0].split(',')[1]))
                    ff.stdin.close(); assert ff.wait() == 0; os.rename(tmp, f'/tmp/f2/v/{name}.mp4'); json.dump(pg.evaluate('C.log'), open(f'/tmp/f2/v/{name}.json', 'w')); print(name, n, 'кадров', f'{time.time()-t0:.0f}с', 'ближе всего', min(q[0] for q in nr), 'закрыто', min(q[1] for q in nr), [i for i, q in enumerate(nr) if q[1] < 1.2][:12], flush=True)
            except Exception as e: print('ОШИБКА', name, str(e)[:900], flush=True); pg and pg.close(); pg = None
        b.close()
finally: srv.terminate()
