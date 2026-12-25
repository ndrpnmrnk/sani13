# Звуки 9.18–9.19: живые записи из открытой библиотеки CC0 (github.com/robj1925/free-sfx-library), собранные в один файл public/assets/sfx.mp3 и таблицу sfx.json
# python3 -I assets_src/sfx/make.py <папка sounds библиотеки> <json с громкостью прежних звуков>
import subprocess,sys,os,json,numpy as np
from scipy.signal import butter,sosfilt,resample_poly,bilinear
R=sys.argv[1]; SYN=json.load(open(sys.argv[2])); SR=44100; L='lavender-cc0-sounds/'
D={'A':L+'100-CC0-SFX/','B':L+'100-cc0-sfx-2/sfx100v2_','WM':L+'100-CC0-wood-metal-SFX/','H':L+'75-cc0-breaking-falling-hit-sfx/bfh1_','W':L+'40-cc0-water-splash-slime-sfx/','KI':L+'kenney_impactsounds/Audio/impact','KF':L+'kenney_impactsounds/Audio/','KR':L+'kenney_rpgaudio/Audio/','OW':L+'Micro Pack - Organic Wooshes/','RPG':L+'80-CC0-RPG-SFX/','G':L+'25-CC0-bang-sfx/','M':L+'25-CC0-mud-sfx/','C':L+'80-CC0-creature-SFX/','C2':L+'80-CC0-creature-sfx-2/','LP':L+'30-cc0-sfx-loops/','CM':L+'Micro Pack - Cat Meows/Cat Meows - ','ML':L+'Micro Pack - CaptSubtle - Melon/','MI':L+'metal_interactions/','RE':'redeclipse-ambience/','J':'jinglescript-sfx/','SG':'stargate-sample-pack/sgossner/','SF':L+'sci-fi-sounds/','SY':L+'50-CC0-retro-synth-SFX/','S5':L+'50-cc0-sci-fi-sfx/','UI':L+'kenney_interfacesounds/','MJ':L+'kenney_musicjingles/','CA':L+'kenney_casinoaudio/','SM':L+'bb - Smol Mechanisms (May 2021)/','BP':L+'bb - Bottle Plops (Apr 2021)/'}
IDX={}
for d,_,F in os.walk(R):
    for n in F:
        if n.lower().endswith(('.ogg','.wav')): IDX.setdefault(os.path.join(d,n)[len(R)+1:].rsplit('.',1)[0],os.path.join(d,n))
C={}
def raw(k):
    if k in C: return C[k]
    p,n=k.split(':',1); f=IDX.get(D[p]+n) or next((v for q,v in IDX.items() if q.startswith(D[p]) and q.endswith('/'+n)),None)
    if not f: f=next((v for q,v in IDX.items() if q.startswith('stargate') and q.endswith('/'+n)),None) if p=='SG' else None
    if not f: raise SystemExit('нет записи '+k)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64); x=x/(np.abs(x).max()+1e-9); C[k]=x; return x
def flt(x,t,f): return sosfilt(butter(2,f/(SR/2),t,output='sos'),x)
def lay(k,g=1.,p=1.,s=None,d=None,hp=0,lp=0,fi=.002,fo=.04,at=0.,rev=0):   # запись, громкость, высота, с какой секунды и сколько, фильтры, нарастание, спад, задержка
    x=raw(k); on=np.argmax(np.abs(x)>.06)/SR if s is None else s; x=x[max(0,int((on-.004)*SR)):]; x=x[:int(d*SR*p)] if d else x
    if rev: x=x[::-1]
    if p!=1: q=int(round(1000/p)); x=resample_poly(x,q,1000)
    if hp: x=flt(x,'high',hp)
    if lp: x=flt(x,'low',lp)
    e=np.nonzero(np.abs(x)>np.abs(x).max()*.004)[0]; x=x[:e[-1]+1].copy(); a=min(len(x),int(fi*SR)); b=min(len(x),int(fo*SR)); x[:a]*=np.linspace(0,1,a)**1.5; x[-b:]*=np.linspace(1,0,b)**1.6; return np.concatenate([np.zeros(int(at*SR)),x*g/(np.abs(x).max()+1e-9)])
def mixd(*L_): n=max(map(len,L_)); y=np.zeros(n); [y.__setitem__(slice(0,len(l)),y[:len(l)]+l) for l in L_]; return y
def kw(x): return flt(x,'high',80)+0 if 0 else shelf(flt(x,'high',80))
def shelf(x): f=np.fft.rfftfreq(len(x),1/SR); G=10**(4/20); w=(f/1500)**2; return np.fft.irfft(np.fft.rfft(x)*(1+(G-1)*w/(1+w)),len(x))
def loud(x): y=kw(np.pad(x,(200,2400))); h=2205; c=np.concatenate([[0],np.cumsum(y*y)]); s=np.arange(0,len(y)-h,h//3); return float(np.sqrt(((c[s+h]-c[s])/h).max()))
l=lay; B={}   # ключ: [варианты], во сколько раз громче прежнего, доля эха, во сколько раз тише подыгрывает прежний синтез
def put(k,v,g=1.,wet=0.,syn=0.): B[k]=(v,g,wet,syn)
put('swing',[mixd(l(f'OW:{n}',1,p,hp=180,fo=.05),l('B:air_03',.1,1.2,d=.12,hp=1800,fi=.03,fo=.08)) for n,p in(('Swish 1',.72),('Swish 2',.8),('Swish 3',.72),('Swish 4',.78),('Swish 5',.74),('Classic Swish 1',.8),('Classic Swish 3',.7))],2.0)
put('dash',[mixd(l('OW:Gentle Swish',1,p,hp=140,fo=.08),l('B:air_03',.3,.9,hp=900,fi=.02,fo=.12)) for p in(.7,.62,.78)],2.2)
put('kwhoo',[l('OW:Twirl Smol 1',1,.95,d=.42,hp=120,fi=.03,fo=.1),l('OW:Twirl Smol 2',1,.9,d=.4,hp=120,fi=.03,fo=.1),mixd(l('OW:Gentle Swish',1,.5,hp=100,fo=.12),l('B:air_03',.2,.7,hp=600,fi=.05,fo=.15))],2.2)
put('punch',[mixd(l(f'KI:Punch_medium_00{i}',1,1.1,fo=.05),l(f'KI:Punch_heavy_00{i}',.5,1.2,fo=.05),l(t,.34,1.1,hp=500)) for i,t in((0,'H:hit_08'),(1,'OW:Thunk 2'),(3,'H:hit_03'),(4,'KR:dropLeather'))],1.25)
put('chop',[mixd(l(f'KI:Punch_heavy_00{i}',.9,1.05),l('KR:chop',.7,p),l(t,.45,1.0,hp=300)) for i,t,p in((0,'H:hit_06',.9),(2,'WM:wood_hit_04',1.05),(3,'ML:Slap the Melon 2',.8),(4,'H:hit_12',.95))],1.2)
put('splat',[mixd(l(f'W:{a}',1,p,fo=.08),l(f'M:{b}',.6,1),l(f'KI:Punch_heavy_00{i}',.75,.95)) for i,(a,b,p) in enumerate((('slime_05','mud_08',.95),('slime_08','mud_12',.9),('slime_06','mud_15',1),('slime_15','mud_13',1.1)))],1.0)
put('splat1',[mixd(l(f'W:{a}',1,p,fo=.05),l(f'KI:Soft_medium_00{i}',.6,1.3)) for i,(a,p) in enumerate((('slime_02',.95),('slime_13',1.05),('slime_07',.85),('slime_12',.9)))],1.1)
put('limb',[mixd(l(f'WM:wood_cracking_0{i+1}',.9,.8),l(f'W:{a}',.8,.9,at=.02),l(f'KI:Punch_heavy_00{i}',.5)) for i,a in enumerate(('slime_08','slime_04','slime_05','slime_10'))],1.3)
put('shatter',[mixd(l(f'H:glass_breaking_0{i}',1,p),l(f'H:glass_falling_0{j}',.5,1,d=.55,at=.05,fo=.2)) for i,j,p in((1,2,.95),(2,4,.85),(3,3,.9),(5,1,.95))],1.05,.35)
put('glass9',[l('H:glass_hit_01',1,1),l('H:glass_hit_02',1,.95),l('A:glass_04',1,1.05),l('B:glass_04',1,1)],1.0,.3)
put('boom',[mixd(l(a,1,p,fo=.15),l('G:bang_03',.8,.62,lp=700,fo=.2),l('B:thunder_01',.42,1,s=.85,d=1.2,fi=.02,fo=.8),l(c,.25,.9,at=.06,d=.7,fo=.4)) for a,p,c in(('G:cannon_01',.85,'H:rock_falling_03'),('G:cannon_04',.8,'H:rock_breaking_02'),('G:bang_09',.8,'H:rock_falling_01'))],.95,.35)
put('mortar',[mixd(l(a,1,p),l('KI:Soft_heavy_001',.8,.9),l('B:air_03',.25,.8,at=.03,hp=900,fo=.12)) for a,p in(('G:bang_10',.9),('G:cannon_02',1.05),('G:fw_06',1))],1.1,.15)
put('shot',[mixd(l(a,1,p,lp=9000),l('KI:Punch_medium_002',.5,1.3),l('G:cannon_05',.22,1.3,d=.2,fo=.12)) for a,p in(('G:shot_01',1),('G:shot_03',1.05),('A:shot_02',.85),('G:shot_01',1.15))],1.1,.2)
put('thud',[mixd(l(f'KI:Punch_heavy_00{i}',1,.8,fo=.08),l(f'KI:Soft_heavy_00{i}',.8,1.05),l(t,.35,.9)) for i,t in((0,'H:hit_07'),(1,'B:wood_hit_02'),(2,'B:hit_01'),(4,'H:hit_02'))],.95)
put('clang',[mixd(l(f'KI:Metal_light_00{i}',1,p),l(f'KI:Plate_light_00{j}',.6,1),l(t,.35,1)) for i,j,t,p in((0,0,'H:metal_hit_04',.9),(2,2,'WM:metal_hit_03',.95),(3,4,'H:metal_hit_03',.85),(3,1,'H:metal_hit_02',1.05))],1.15,.25)
put('dock8',[mixd(l('KI:Plate_heavy_004',1,.8),l('KI:Mining_000',.9,.9),l('WM:metal_slam_01',.7,.85),l('H:metal_falling_02',.45,.85,at=.05,fo=.15)),mixd(l('KI:Plate_heavy_002',1,.75),l('KI:Mining_003',.9,.9),l('A:metal_08',.7,.85),l('H:metal_falling_01',.4,.9,at=.06,fo=.2))],.95,.3)
put('chain',[mixd(l(f'RPG:chain_0{i}',1,p,d=.4,lp=7500,fo=.15),l('OW:Swish 1',.5,.7)) for i,p in((1,.8),(2,.8),(3,.85))],1.7)
put('feed',[mixd(l(f'RPG:stones_0{i}',.8,1,d=.32,fo=.12),l('RPG:spell_fire_07',.9,1.1,at=.06,fo=.2),l('MI:metal_swing1',.3)) for i in(1,2,3)],1.1)
put('hurt',[mixd(l('KI:Punch_heavy_001',1,1.0),l('A:hit_03',.6,.85),l('KR:cloth1',.25,1.2,d=.18)),mixd(l('KI:Punch_heavy_003',1,.95),l('ML:Slap the Melon 1',.5,.9),l('KR:cloth2',.25,1.2))],1.2)
put('snow8',[mixd(l(f'KF:footstep_snow_00{i}',1,p,hp=120,fo=.06),l(t,.34,.9,hp=900,fo=.06)) for i,p,t in((0,1.1,'M:mud_22'),(1,1.2,'M:mud_23'),(2,1.15,'H:rock_falling_05'),(3,1.05,'M:mud_21'),(4,1.25,'H:rock_falling_07'))],1.7)
put('hiss8',[mixd(l('LP:water_flowing',.7,1.2,s=.3,d=.7,hp=1800,fi=.01,fo=.5),l('B:air_01',1,.9,s=.1,d=.85,hp=1200,fi=.005,fo=.6)),mixd(l('W:splash_06',.6,1.1,hp=900),l('B:air_02',1,.8,d=.8,hp=1000,fi=.01,fo=.5))],.7)
put('steam',[l('B:air_02',1,.9,s=.02,d=.45,hp=700,fi=.012,fo=.3),l('B:air_01',1,.8,s=.4,d=.5,hp=600,fi=.012,fo=.32),l('B:air_01',1,1.0,s=1.0,d=.42,hp=700,fi=.012,fo=.28)],1.0)
put('fire',[mixd(l(f'RPG:spell_fire_0{i}',1,.8,s=s,d=.46,lp=6500,fi=.05,fo=.26),l('RE:fire_loop',.8,1,s=q,d=.5,fi=.04,fo=.25)) for i,s,q in((1,.05,.1),(2,.1,.6),(3,.3,1.1),(4,.15,1.6),(6,.02,2.1))],1.35)
put('crack',[mixd(l('H:rock_breaking_03',1,.95),l('WM:wood_cracking_02',.7,.7),l('H:glass_breaking_01',.2,.7)),mixd(l('H:rock_breaking_01',1,1.05),l('WM:wood_breaking_01',.7,.8)),mixd(l('H:breaking_03',1,.85),l('WM:wood_cracking_04',.8,.75),l('H:glass_hit_02',.2,.7))],.95,.15)
put('wood',[mixd(l(f'KI:Plank_medium_00{i}',1,1.15),l(t,.6,1)) for i,t in((0,'WM:wood_hit_06'),(2,'H:wood_hit_03'),(4,'WM:wood_hit_07'),(1,'B:wood_02'))],1.3)
put('hammer',[mixd(l(a,.7,p,lp=8000),l(b,1,1.1)) for a,b,p in(('WM:hammer_04','WM:wood_hammer_02',1),('WM:hammer_01','WM:wood_hit_08',.85),('WM:hammer_03','WM:wood_hammer_01',.85))],1.5)
B['fix']=B['hammer']
put('gate',[mixd(l('KR:creak2',.7,.7,s=0,d=.7,fi=.05,fo=.2),l('KR:doorClose_3',.8,.8,at=.1),l('WM:metal_slam_01',.7,.8,at=.62))],1,.25)
put('lever',[mixd(l('A:door_close_04',1,1),l('MI:metal_button_press2',.6,.9,at=.05)),mixd(l('KR:metalLatch',.7,.8),l('WM:metal_slam_01',.8,1.2,at=.07))],1)
put('gong',[mixd(l('SG:gongHit_f',1,1,d=2.6,fo=1.8),l('A:gong_01',.5,.7,fo=.4))],.8,.3)
put('bell',[mixd(l('KI:Bell_heavy_001',1,1.5,fo=.2),l('KI:Bell_heavy_000',.6,2.0,at=.0,fo=.2)),mixd(l('KI:Bell_heavy_001',1,1.42,fo=.2),l('A:bell_03',.1,.6))],.95,.5,.35)
put('sleigh',[mixd(*[l(n,1-.1*i,p,at=.055*i) for i,(n,p) in enumerate(q)]) for q in((('A:bell_01',.75),('A:bell_02',.8),('A:bell_01',.85)),(('A:bell_02',.72),('A:bell_01',.8),('A:bell_02',.9)))],1.5,.3)
put('plop',[l('A:plop_02',1,.8),l('A:plop_01',1,.6),l('W:splash_09',1,.8),l('J:water-drop',1,.7)],.9)
put('splash',[mixd(l('W:splash_02',1,.9,fo=.15),l('W:splash_04',.5,1,fo=.2)),mixd(l('W:splash_05',1,.8,fo=.2),l('W:splash_12',.6,.8)),mixd(l('W:splash_11',1,.95,d=.8,fo=.3),l('KI:Soft_heavy_002',.4))],1)
put('reload',[mixd(l('KR:metalLatch',.7,.9),l('MI:metal_button_press1',1,1,at=.45),l('A:switch_01',.6,.9,at=.86),l('KR:metalClick',.9,1.1,at=1.02))],2.6)
put('coin',[l('RPG:item_coins_01',1,1.05,d=.3,fo=.15),l('RPG:item_gem_03',1,1.1),l('KR:handleCoins2',1,1,d=.3,fo=.12),l('RPG:item_coins_03',1,1,d=.32,fo=.18)],1.2)
put('rozo',[mixd(l(a,.8,p,lp=9000),l(b,1,.95)) for a,p,b in(('RPG:blade_01',.85,'OW:Swish 6'),('RPG:blade_03',.8,'OW:Swish 1'),('KR:knifeSlice',1.2,'OW:Slash'))],1.7)
put('fan',[mixd(l(a,.7,p,lp=10000),l(b,1,1.1)) for a,p,b in(('RPG:blade_02',.95,'OW:Classic Swish 2'),('RPG:blade_01',1.05,'OW:Swish 6'),('KR:knifeSlice2',1.4,'OW:Slash'))],1.7)
put('claw',[mixd(l('KR:knifeSlice',.8,1.35,lp=9000),l('OW:Swish 5',.9,1)),mixd(l('KR:knifeSlice2',.8,1.5,lp=9000),l('OW:Swish 1',.9,.95)),mixd(l('RPG:blade_02',.8,.8,lp=9000),l('OW:Slash',1,.9),l('OW:Slash',.8,1.05,at=.05))],1.8)
put('meow',[l(f'CM:{n}',1,p,d=.75,fo=.12) for n,p in(('Food Time 6',1),('Food Time 8',1),('Food Time 2',1.05),('Tiny Tito',1))],1.3)
put('abl_klaus',[mixd(l('OW:Twirl Smol 6',1,1.0,d=1.1,hp=90,fo=.2),l('OW:Gentle Swish',.8,.6)),mixd(l('OW:Twirl 3',1,1.05,d=1.05,hp=90,fo=.2),l('OW:Swish 4',.8,.6))],2.6)
put('abl_sneg',[mixd(l('H:glass_falling_02',.7,.9,d=.6,fo=.25),l('B:air_02',.6,1,d=.5,hp=1200,fo=.3),l('KF:footstep_snow_001',.8,.8))],1,.35,.5)
put('abl_kramp',[mixd(l('RPG:chain_03',.8,.75,lp=7000),l('RPG:chain_01',.7,.8,at=.12,lp=7000),l('OW:Gentle Swish',1,.6),l('KI:Punch_medium_000',.4,.8,at=.02))],1.3)
put('abl_samo',[mixd(l('B:air_01',1,.75,s=.1,d=.7,hp=500,fi=.01,fo=.4),l('KR:metalPot1',.5,.9,d=.5,fo=.2),l('LP:water_boiling',.5,1,s=.4,d=.7,fi=.05,fo=.3))],1.2)
put('abl_matr',[mixd(l('LP:rolling',1,1.2,s=.1,d=.55,fi=.03,fo=.25),l('OW:Combo 1',.7,1),l('KI:Plank_medium_002',.8,1))],2.4)
put('abl_piro',[mixd(l('G:fw_02',.8,1.2,d=.5,fo=.25),l('G:bang_10',.8,1.1),l('OW:Swish 4',.7,.7))],1.2)
put('fuse8',[l('G:fw_02',1,1.1,d=.85,hp=1500,fi=.02,fo=.2)],.75)
put('kolb9',[mixd(l('OW:Gentle Swish',1,.75),l('KI:Glass_light_002',.4,1,at=.02),l('W:bubble_02',.4,1.2,at=.06)),mixd(l('OW:Swish 3',1,.6),l('KI:Glass_light_000',.4,.95,at=.02),l('W:bubble_01',.35,1.4,d=.25,at=.05))],1.4)
put('growl',[l('C:grunt_01',1,.9,fo=.1),l('C2:grunt_07',1,1.05,fo=.1),l('C2:monster_08',1,.85),l('RPG:creature_monster_04',1,.95)],.9)
put('howl',[l('C:howl',1,.8,fo=.12)],1,.5)
put('vroar',[mixd(l('C2:roar_06',1,.7,fo=.2),l('RPG:creature_roar_03',.9,.65,fo=.2),l('C2:monster_20',.6,.8,fo=.2)),mixd(l('C2:roar_05',1,.65,fo=.2),l('C2:monster_19',.35,.6,fo=.2),l('RPG:creature_roar_02',.8,.6))],.95,.3)
put('vchew',[mixd(l('C:eat_02',1,.8),l('C:eat_04',.7,.7,at=.12),l('WM:wood_cracking_01',.4,.8,at=.05)),mixd(l('C:eat_01',1,.8),l('WM:wood_cracking_04',.5,.7,at=.08))],1.1)
put('vslurp',[mixd(l('W:slime_09',1,.7),l('W:bubble_03',.7,.8,at=.2),l('W:slime_03',.7,.75,at=.35))],1.2)
put('burp',[l('C:burp_01',1,.72),l('C:burp_02',1,.75)],.5,.2)
put('wind',[l('RE:eerie_wind',1,1.05,s=s,d=3,fi=1.0,fo=1.4) for s in(4,14)],1.5)
put('shell',[mixd(l('H:breaking_02',1,.9),l('KI:Plank_medium_003',.8,1),l('OW:Thunk 2',.5))],1.1)
put('tear',[mixd(l('KR:bookFlip2',1,.7),l('KR:cloth4',.8,.9)),mixd(l('KR:bookFlip3',1,.6),l('KR:cloth3',.8,1))],1)
put('hit',[mixd(l('KI:Punch_medium_004',1,1),l('H:hit_08',.5))],1); put('jump',[mixd(l('KR:cloth2',.7,1.1),l('OW:Gentle Swish',1,.8)),mixd(l('KR:cloth4',.6,1.2,d=.2),l('OW:Swish 3',1,.65))],1)
put('whistle',[l('B:air_01',1,1,s=.1,d=.9,hp=1500,fi=.05,fo=.4)],.5,.2,1.)
put('brake',[mixd(l('KR:creak2',.5,1.5,s=0,d=.5,hp=900,fi=.08,fo=.2),l('B:air_01',1,.8,s=.2,d=.9,hp=900,fi=.02,fo=.5),l('H:metal_falling_01',.3,.8,at=.1,fo=.3))],1.3,.2,.6)
put('switch8',[mixd(l('A:door_close_04',1,.9),l('MI:metal_interaction2',.6,.9,at=.05),l('WM:metal_slam_01',.7,.9,at=.02))],.8,.2,.6)
put('comet',[mixd(l('G:fw_02',.5,.7,d=1.2,fi=.3,fo=.4),l('B:air_01',1,.6,s=.1,d=1.2,hp=500,fi=.35,fo=.4),l('OW:Twirl Smol 6',.8,.7,d=1.1,fi=.3,fo=.3))],1.1,.3,.5)
# 9.19: то, что раньше пищало синтезом: кнопки, находки, музыкальные отбивки, удары боссов, и звуки Лучезара
pz=lambda n,p=1.,**k: l(f'MJ:jingles_PIZZI{n}',1,p,**k); stl=lambda n,p=1.,**k: l(f'MJ:jingles_STEEL{n}',1,p,**k); drum=lambda v,g=1.,p=1.,**k: l(f'SG:BDrumNew_hit_v{v}_rr1_Sum',g,p,**k)
put('ui',[mixd(l('CA:chipLay1',1,p,d=.09,fo=.04),l('UI:drop_002',.35,1.5,d=.08,fo=.05)) for p in(.9,.97,1.04)],1)
put('ok',[mixd(pz('10',1.26,d=.5,fo=.2),l('A:bell_01',.12,1.1,d=.4,fo=.3)),mixd(pz('12',1.26,d=.5,fo=.2),l('A:bell_02',.12,1.1,d=.4,fo=.3))],1,.25)
put('pick',[mixd(l('BP:Plop - Airy 1',.8,p,d=.16,fo=.08),l('CA:chipLay2',.5,p,d=.1,fo=.05)) for p in(1.05,1.18,.95)],1)
put('open',[mixd(l('CA:cardFan1',.6,.8),l('KR:doorOpen_1',.5,.9,d=.5,fo=.2),pz('02',1.0,at=.1,d=.9,fo=.3))],1,.25)
put('box',[mixd(l('KR:cloth1',.6,.8),l('KR:bookFlip1',.5,.7,at=.08),stl('10',1.0,at=.16,fo=.4))],1,.3)
put('fixed',[mixd(l('WM:wood_hammer_01',.6,1),pz('10',1.0,at=.08,fo=.3),stl('10',1.0,at=.08,lp=3000,fo=.4))],1,.25)
put('rise',[mixd(pz('02',1.12,fo=.3),stl('02',1.12,fo=.6),l('SG:BellTree_Stroke1_v1_Sum',.18,1,at=.3,d=1.6,fo=1.2))],1,.35)
put('relic',[mixd(stl('02',1.0,fo=.6),pz('02',2.0,at=.22,lp=5000,fo=.3),l('SG:BellTree_Stroke2_v1_Sum',.25,1,at=.35,d=2.2,fo=1.6))],1,.45)
put('lose',[mixd(stl('01',.75,fo=.7),pz('01',.5,fo=.4),drum(3,.6,.9,at=.02,d=1.2,fo=.8))],1,.35)
put('boss',[mixd(drum(7,1,.85,d=2.4,fo=1.6),l('SG:gongHit_f',.5,.62,d=3,fo=2.2),l('MJ:jingles_HIT12',.5,.7,lp=2600),drum(5,.6,.8,at=.42,d=2,fo=1.4))],1,.4)
put('ult',[mixd(l('OW:Gentle Swish',.8,.45,fi=.05,fo=.15),drum(5,1,1.05,at=.16,d=1.2,fo=.8),l('SG:BellTree_Stroke1_v1_Sum',.16,1.2,at=.1,d=1.2,fo=.9),l('MJ:jingles_HIT08',.4,.75,at=.16,lp=3200))],1,.3)
put('down',[mixd(drum(5,1,.8,d=1.2,fo=.8),l('KI:Soft_heavy_001',.8,.7),l('KR:cloth2',.3,.8,at=.05))],1,.2)
put('zap9',[mixd(l('H:glass_breaking_01',.35,1.5,d=.12,fo=.08),l('RPG:spell_fire_07',.4,1.7,d=.22,hp=700,fo=.1),l('S5:retro_laser_01',.6,.6,d=.3,lp=3600,fo=.15),l('G:shot_03',.5,1.5,d=.12,lp=5000,fo=.08)),mixd(l('H:glass_hit_02',.35,1.4,d=.12,fo=.08),l('RPG:spell_fire_04',.4,1.8,d=.2,hp=700,fo=.1),l('S5:retro_laser_01',.6,.68,d=.26,lp=3600,fo=.15),l('G:shot_01',.5,1.6,d=.12,lp=5000,fo=.08))],1,.2)
put('abl_nut',[mixd(l('KI:Plate_heavy_002',.8,.8,lp=5000),l('KI:Plank_medium_000',.8,.8),drum(5,.7,1.1,d=.8,fo=.5),l('MJ:jingles_HIT08',.3,.8,lp=2600))],1,.25)
# Лучезар: лампа, пружина и труба. Бластер — упругий щелчок с мягким тоном вниз, а не писк
_bow=lambda p,g=1.,**k: l('S5:retro_laser_01',g,p,**k)
put('ray',[mixd(_bow(.62*p,.9,d=.26,lp=3400,fo=.14),l('SM:Spring Loaded Plastic 2',.35,.9*p,d=.12,lp=6000,fo=.06),l('KI:Punch_medium_002',.55,1.35*p,d=.14,fo=.08),l('BP:Plop - Airy 2',.35,.8*p,d=.14,fo=.08)) for p in(1,1.06,.95,1.11,.9)],1,.12)
put('prizm',[mixd(l('KI:Glass_light_002',.7,1.1*p,d=.5,fo=.3),l('UI:glass_001',.6,.85*p,fo=.15),l('A:bell_02',.22,1.3*p,d=.6,fo=.4)) for p in(1,1.12,1.26,.9)],1,.35)
put('abl_luch',[mixd(l('OW:Swish 3',.9,.75),l('KI:Glass_light_000',.5,.9,at=.05),l('A:bell_01',.15,1,at=.06,d=.5,fo=.3))],1,.2)
put('dezup',[mixd(l('SF:forceField_000',.9,.9,rev=1,fi=.1,fo=.05),l('SM:Ratchet Muted 1',.45,.8,d=.5,fo=.15),l('SF:spaceEngineLow_002',.7,1.3,d=1.1,fi=.7,fo=.12),l('MI:metal_interaction2',.5,.8,at=.55))],1,.2)
put('dezin',[mixd(drum(7,1,1.1,d=1.0,fo=.7),l('SF:lowFrequency_explosion_001',.8,1.2,d=.8,fo=.4),_bow(.36,.7,d=.62,lp=2600,fo=.35),l('SF:thrusterFire_003',.42,.8,d=.5,lp=4200,fi=.004,fo=.35),l('G:cannon_02',.5,1,d=.4,fo=.25)),mixd(drum(5,1,1.0,d=1.0,fo=.7),l('SF:lowFrequency_explosion_001',.8,1.1,d=.8,fo=.4),_bow(.33,.7,d=.62,lp=2600,fo=.35),l('SF:thrusterFire_001',.42,.75,d=.5,lp=4200,fi=.004,fo=.35),l('G:cannon_04',.5,1,d=.4,fo=.25))],1,.3)
put('raspad',[mixd(*[l(n,g,p,at=t) for n,g,p,t in q]) for q in((('CA:diceThrow1',.8,1.0,0),('CA:chipsHandle3',.6,1.1,.05),('KI:Glass_light_001',.25,1.2,.02),('B:air_03',.25,.8,0)),(('CA:diceThrow3',.8,1.05,0),('CA:chipsHandle5',.6,1.05,.04),('KI:Glass_light_003',.25,1.1,.03),('B:air_03',.25,.9,0)),(('CA:dieThrow2',.8,.9,0),('CA:chipsHandle1',.6,1.0,.03),('KI:Glass_light_004',.25,1.15,.05),('B:air_03',.25,.75,0)))],1,.15)
# удары должны звучать сразу: лишняя тишина и шорохи перед пиком срезаются
TIGHT={k:.05 for k in 'swing dash punch chop splat splat1 limb shatter glass9 mortar shot thud clang chain hurt snow8 crack wood hammer plop splash coin rozo fan claw hit jump shell boom lever fix ui pick zap9 ray dezin raspad abl_nut down'.split()}|{'kwhoo':.12,'kolb9':.06,'meow':.2,'vchew':.1,'tear':.08}; CAPD=dict(swing=.3,dash=.42,kwhoo=.45,rozo=.32,fan=.32,claw=.34,jump=.32,plop=.3,mortar=.7,thud=.45,coin=.3,snow8=.3,kolb9=.45,sleigh=1.0,lever=.5,ui=.09,pick=.2,ray=.24,raspad=.7)
def tight(k,x):
    if k in TIGHT:
        h=int(.008*SR); r=np.sqrt(np.convolve(x*x,np.ones(h)/h,'same')); i=int(np.argmax(r)); a=max(0,i-int(TIGHT[k]*SR)); x=x[a:].copy(); n=min(len(x),int(.012*SR)) if a else 0
        if n: x[:n]*=np.linspace(0,1,n)
    if k in CAPD and len(x)>CAPD[k]*SR: x=x[:int(CAPD[k]*SR)].copy(); n=int(min(.12,CAPD[k]*.4)*SR); x[-n:]*=np.linspace(1,0,n)**1.5
    e=np.nonzero(np.abs(x)>np.abs(x).max()*.006)[0]; return x[:e[-1]+1]
# ---------- общий характер ----------
# Все записи проходят одну обработку: убран гул, смягчён резкий верх, немного лампового тепла, общий деревянный корпус и маленькая комната. Поэтому разные записи звучат как из одной коробки
def rbj(x,f,g,lo):   # полка: lo — низ, иначе верх
    A=10**(g/40); w=2*np.pi*f/SR; al=np.sin(w)/2*np.sqrt(2); c=np.cos(w); q=2*np.sqrt(A)*al; e=1 if lo else -1
    b=np.array([A*((A+1)-e*(A-1)*c+q),e*2*A*((A-1)-e*(A+1)*c),A*((A+1)-e*(A-1)*c-q)]); a=np.array([(A+1)+e*(A-1)*c+q,-e*2*((A-1)+e*(A+1)*c),(A+1)+e*(A-1)*c-q]); return sosfilt(np.concatenate([b/a[0],a/a[0]])[None],x)
def env(x,ms): n=max(1,int(ms*SR/1000)); return np.sqrt(np.convolve(x*x,np.ones(n)/n,'same')+1e-12)
_t=np.arange(int(.16*SR))/SR; BODY=sum(g*np.sin(2*np.pi*f*_t)*np.exp(-_t/d) for f,g,d in((196,.7,.045),(318,1,.034),(547,.75,.024),(880,.45,.016),(1410,.22,.01))); BODY/=np.sqrt((BODY**2).sum())
ROOM=np.zeros(int(.09*SR)); [ROOM.__setitem__(int(t*SR),g) for t,g in((.0061,.30),(.0113,-.24),(.0179,.20),(.0263,-.15),(.0371,.12),(.0497,-.09),(.0683,.06))]; ROOM=flt(ROOM,'low',4200)
TONE=set('gong bell sleigh ok rise relic lose open box fixed boss prizm wind meow howl growl vroar burp'.split()); SOFTW={'ray':1.35,'zap9':1.3}
def warm(k,x):
    x=np.concatenate([x,np.zeros(int(.09*SR))]); x=flt(x,'high',42); hi=flt(flt(x,'high',2300),'low',7600); lo=x-hi; eh,el=env(hi,9),env(lo,22); r=eh/(el*.52+eh.max()*.05); hi=hi*np.minimum(1,1/np.maximum(r,1e-6))**.62   # резкая полоса не громче половины остального
    x=lo+hi; x=rbj(x,6800,-4.5,0); x=rbj(x,210,2.2,1); x=flt(x,'low',12500); pk=np.abs(x).max()+1e-9; u=x/pk; dr=1.5*SOFTW.get(k,1); y=np.tanh(dr*u+.10)-np.tanh(.10); y=y/np.abs(y).max(); x=u*.45+y*.55; x=flt(x,'high',36)
    b=.0 if k in TONE else .16; r_=.10 if k in TONE else .16; n=len(x); w=np.convolve(x,BODY)[:n]; w*=np.sqrt((x*x).sum()/((w*w).sum()+1e-9)); q=np.convolve(x,ROOM)[:n]; x=x+w*b+q*r_; e=np.nonzero(np.abs(x)>np.abs(x).max()*.004)[0]; x=x[:e[-1]+1]; f=min(len(x),int(.012*SR)); x[-f:]*=np.linspace(1,0,f); return x/np.abs(x).max()
# ---------- громкость ----------
# прежний разброс между самым громким и самым тихим был 27 дБ. Сжат вдвое вокруг середины, для новых звуков громкость задана прямо
DEF={'gate':.14,'lever':.12,'howl':.12,'splash':.12,'tear':.06,'hit':.1,'jump':.03,'fix':.05}; MID,SQ=-19.,.5
DB=dict(ui=-31,ok=-25,pick=-27,open=-23,box=-23,fixed=-24,rise=-21,relic=-20,lose=-20,boss=-13,ult=-17,down=-18,zap9=-21,abl_nut=-18,ray=-23,prizm=-25,abl_luch=-23,dezup=-20,dezin=-13.5,raspad=-20)
out=[np.zeros(int(.06*SR))]; at=.06; T={}; REP=[]
for k,(V,g,wet,syn) in B.items():
    q=(SYN.get(k) or [0])[0] or DEF.get(k,.1); t=[]; o=20*np.log10(q*g); db=DB.get(k,MID+(o-MID)*SQ)
    V=[warm(k,tight(k,x)) for x in V]; B[k]=(V,g,wet,syn)
    for x in V:
        y=x*(10**(db/20)/loud(x)); p=np.abs(y).max(); lim=10**((db+15)/20)   # пик не выше чем на 15 дБ над громкостью: ничего не щёлкает по ушам
        if p>lim: y=np.tanh(y/lim*1.05)*lim/np.tanh(1.05)
        t.append((at,len(y)/SR,y)); out+=[y,np.zeros(int(.1*SR))]; at+=len(y)/SR+int(.1*SR)/SR
    T[k]=dict(v=[[round(a,4),round(d,3)] for a,d,_ in t]); wet and T[k].update(w=wet); syn and T[k].update(s=syn); REP.append((k,o,db,V))
y=np.concatenate(out); K=float(np.abs(y).max())/.97; y=y/K; print(len(T),'ключей',sum(len(t['v']) for t in T.values()),'записей',round(at,1),'с, запас',round(K,2)); T['_']=round(K,3)
O=sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../public/assets'); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','128k',O+'/sfx.mp3'],input=y.astype(np.float32).tobytes(),check=True); json.dump(T,open(O+'/sfx.json','w'),separators=(',',':'))
def harsh(x): f=np.fft.rfftfreq(len(x),1/SR); P=np.abs(np.fft.rfft(x))**2; return 10*np.log10(P[(f>2500)&(f<8000)].sum()/P[f>60].sum()+1e-9)
for k,o,db,V in REP: print(f"{k} {o:.0f}→{db:.0f} верх {np.mean([harsh(x) for x in V]):.0f} {[round(len(x)/SR,2) for x in V]}",end='; ')
