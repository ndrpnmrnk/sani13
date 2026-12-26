import subprocess, sys, os
from playwright.sync_api import sync_playwright
P='/home/claude/sani13/node_modules/'; import base64
b=lambda f: base64.b64encode(open(P+f,'rb').read()).decode()
F=lambda n,f,w: f"@font-face{{font-family:'{n}';font-weight:{w};src:url(data:font/woff2;base64,{b(f)}) format('woff2')}}"
import glob
css=''
for f in glob.glob(P+'@fontsource/poiret-one/files/*normal.woff2'): css+=F('PO' + ('c' if 'cyrillic' in f else 'l'),f[len(P):],400)
for f in glob.glob(P+'@fontsource-variable/jost/files/*wght-normal.woff2'): css+=F('J'+('c' if 'cyrillic' in f else 'l'),f[len(P):],'100 900')
st=open('/home/claude/sani13/src/style.css').read()
import re
logo=''.join(re.findall(r'\.logo[^}]*\}',st)); root=re.search(r':root\{[^}]*\}',st).group(0).replace("'Jost Variable'","Jc,Jl").replace("'Poiret One'","POc,POl")
css+=root+logo+"""*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;position:relative;overflow:hidden;background:transparent;color:var(--bone);font-family:Jc,Jl}.cp{position:absolute;left:0;right:0;bottom:118px;text-align:center;font:400 104px/1 POc,POl;letter-spacing:.02em;color:#fbf1d8;text-shadow:0 0 2px #fbf1d8,0 3px 26px #000,0 0 60px #000c;-webkit-text-stroke:2.6px #fbf1d8;z-index:2}.cg{position:absolute;left:0;right:0;bottom:0;height:470px;background:linear-gradient(#0000,#05060f9c 52%,#05060fd9)}"""
E=lambda body,x='': f"<!doctype html><meta charset=utf8><style>{css}{x}</style><body>{body}</body>"
pages={'cap1':E('<div class=cg></div><div class=cp>Ночь перед Новым годом</div>'),'cap2':E('<div class=cg></div><div class=cp>Довезите ёлку</div>'),
'logo':E('<div class=w><h1 class=logo><span>Сани</span><em>13</em></h1></div>','.w{position:absolute;inset:0;display:grid;place-items:center;padding-bottom:170px}.logo{gap:34px!important}.logo span,.logo em{font-size:300px!important;-webkit-text-stroke:8px currentColor}.logo em{-webkit-text-stroke-width:11px}'),
'url':E('<div class=gr></div><s>Голоса: ElevenLabs</s><div class=u><p>Играйте в браузере бесплатно, от одного до четырёх игроков</p><b>ndrpnmrnk.github.io/sani13</b></div>','.gr{position:absolute;left:0;right:0;bottom:0;height:460px;background:linear-gradient(#0000,#060814b8 38%,#060814a6 62%,#06081480)}s{position:absolute;right:44px;bottom:30px;font:500 22px/1 Jc,Jl;color:#b9ad93;text-decoration:none}.u{position:absolute;left:0;right:0;top:742px;text-align:center;text-shadow:0 2px 14px #000}.u p{font:500 34px/1.3 Jc,Jl;color:#e6d9bb}.u b{display:inline-block;margin-top:20px;font:600 46px/1.2 Jl,Jc;color:#ffd98a;letter-spacing:.01em}')}
with sync_playwright() as p:
    br=p.chromium.launch(); pg=br.new_page(viewport={'width':1920,'height':1080})
    for k,h in pages.items(): pg.set_content(h); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(200); pg.screenshot(path=f'/tmp/film/{k}.png',omit_background=True)
    br.close()
