# Версия 5: Новогодний стол, Куранты, крюки с цепью, снаряды боссов, новые предметы
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; from deco4 import M4; from world import SN
EYE=lambda: mat('#fff3d0',0,.35)
def table():
    reset(); m=M4(); br,wd,wdd,ir,stl,red=[m[k] for k in('br','wd','wdd','ir','stl','red')]; cl=mat('#e9e2d2',0,0,'cloth',light='#ffffff',dark='#8d87a0'); lace=mat('#cfc6b4',0,0,'cloth'); wine=mat('#7a1420',0,0,'cloth'); org=mat('#e8791f',0,.12,light='#ffb45a'); grn=mat('#4f8a3c',0,0,'fur',light='#a8d86a'); blkc=mat('#14121a',0,0,'paint',light='#5d6a8a',edge=.2); meat=mat('#b5583a',0,0,'flesh'); may=mat('#f2e6b8'); plate=mat('#dfe6f0',.2,0,light='#ffffff'); jel=mat('#c98a3a',0,.22,light='#ffd98a'); bot=mat('#1f4a2c',0,.05,light='#6fbf7a'); gold=mat('#d8a840',1); yolk=mat('#ffb52a',0,.9,light='#ffe9a0'); sau=mat('#8f2f22',0,0,'flesh'); cand=mat('#efe0c0',0,.15)
    T=Part('torso',(0,0,1.5)); T.box((0,0,1.62),(3.0,2.0,.16),wdd,bev=.05); T.box((0,0,1.74),(3.12,2.12,.07),cl,bev=.03)
    for s in(1,-1):   # скатерть со складками
        for i in range(11): x=-1.5+i*.3; T.box((x,1.05*s,1.32-.05*(i%2)),(.31,.07,.86+.1*(i%2)),cl if i%2 else lace,(5*s*(1 if i%2 else -1),0,0),bev=.03,jit=.02); T.ball((x,1.07*s,.86-.1*(i%2)),(.05,.05,.07),gold,seg=6)
        T.box((0,1.09*s,1.62),(3.1,.05,.1),wine,bev=.015)
    for i in range(7): y=-.9+i*.3; T.box((-1.55,y,1.32-.05*(i%2)),(.07,.31,.86+.1*(i%2)),cl if i%2 else lace,(0,5,0),bev=.03,jit=.02)
    # пасть из скатерти с зубами-вилками спереди
    for s in(1,-1): T.box((1.56,.78*s,1.3),(.1,.5,.9),cl,(0,0,-8*s),bev=.04,jit=.02)
    T.box((1.4,0,1.3),(.16,1.1,.7),mat('#2a0a10',0,0,'flesh'),bev=.05); T.tube([(1.45,-.55,1.62),(1.62,0,1.72),(1.45,.55,1.62)],.08,wine,seg=8); T.tube([(1.45,-.55,.98),(1.66,0,.86),(1.45,.55,.98)],.09,wine,seg=8); T.tube([(1.45,0,1.05),(1.85,.05,.95),(2.05,.12,.7)],[.2,.17,.05],red,seg=9,flat=.4)
    for i in range(7): y=-.48+i*.16; T.box((1.6-.12*abs(i-3)*.3,y,1.5),(.03,.05,.26),stl,bev=.01); [T.lathe((1.6-.12*abs(i-3)*.3,y+d,1.38),[(.011,0),(0,-.16)],stl,seg=4) for d in(-.02,.02)]
    for i in range(6): y=-.4+i*.16; T.lathe((1.6-.1*abs(i-2.5)*.3,y,.96),[(.045,0),(.03,.12),(0,.26)],plate,seg=6)
    # глаза: тарелки с яичницей и брови-ножи
    for s in(1,-1):
        T.lathe((1.3,.42*s,2.12),[(0,0),(.2,.0),(.4,.07),(.39,.09),(.2,.03),(0,.03)],plate,(0,72,8*s),seg=26); T.ball((1.37,.42*s,2.12),(.05,.27,.25),mat('#ffffff',0,.1),rot=(0,-14,0),seg=14,jit=.03,js=5); T.ball((1.4,.4*s,2.12),(.09,.14,.14),yolk,seg=14); T.ball((1.48,.38*s,2.1),(.03,.055,.07),m['blk'],seg=9); T.box((1.44,.42*s,2.46),(.05,.6,.09),stl,(24*s,0,0),bev=.015); T.box((1.42,.78*s,2.62),(.07,.2,.09),wdd,(24*s,0,0),bev=.02)
    # угощение
    T.lathe((.45,0,1.78),[(0,0),(.36,0),(.52,.3),(.48,.3),(0,.22)],plate,seg=26); T.ball((.45,0,2.08),(.46,.46,.26),may,seg=18,jit=.05,js=7); [T.box((.45+.36*math.cos(a)*r,.36*math.sin(a)*r,2.28-.1*r),(.08,.08,.08),(org,grn,mat('#d98a7a'),may)[k%4],(k*31,k*17,0),bev=.02) for k,(a,r) in enumerate([(j*.9,.35+.12*(j%5)) for j in range(22)])]; T.lathe((.45,0,2.34),[(.05,0),(.02,.2),(0,.24)],grn,seg=6)
    T.lathe((-.55,.45,1.78),[(0,0),(.5,0),(.56,.06),(0,.06)],plate,seg=24); T.ball((-.55,.45,2.02),(.4,.28,.26),meat,seg=16,jit=.02); [T.tube([(-.3,.45+.2*s,2.0),(-.1,.45+.3*s,2.05),(.02,.45+.3*s,2.2)],[.12,.07,.04],meat,seg=8) for s in(1,-1)]; T.tube([(-.85,.45,2.1),(-1.0,.45,2.4),(-.85,.45,2.55)],[.09,.06,.07],meat,seg=8); [T.ball((-.55+.5*math.cos(a),.45+.44*math.sin(a),1.88),.07,org,seg=8) for a in [k*.7 for k in range(9)]]
    T.lathe((-.35,-.5,1.78),[(0,0),(.46,0),(.42,.1),(0,.1)],plate,seg=22); T.lathe((-.35,-.5,1.86),[(0,0),(.36,0),(.34,.2),(.24,.3),(0,.32)],jel,seg=20); [T.ball((-.35+.2*math.cos(a),-.5+.2*math.sin(a),2.12),.05,(org,grn)[k%2],seg=7) for k,a in enumerate([j*1.05 for j in range(6)])]
    T.lathe((-1.1,-.35,1.78),[(0,0),(.17,0),(.18,.5),(.07,.72),(.065,1.0),(0,1.0)],bot,seg=18); T.lathe((-1.1,-.35,2.48),[(.08,0),(.075,.3),(.09,.34),(0,.36)],gold,seg=14); T.box((-.93,-.35,2.05),(.03,.24,.26),cl,bev=.01); T.lathe((-1.15,.05,1.78),[(0,0),(.14,0),(.15,.4),(.06,.58),(.055,.8),(0,.8)],mat('#7a1420',0,.1),seg=16)
    T.lathe((1.0,-.72,1.78),[(0,0),(.14,0),(.05,.05),(.05,.12),(.2,.2),(.24,.34),(0,.3)],stl,seg=18); [T.ball((1.0+.16*math.cos(k*2.4)*(k/22),-.72+.16*math.sin(k*2.4)*(k/22),2.12+.03*(k%3)),.042,blkc,seg=6) for k in range(24)]
    for x,y in((1.0,.72),(.0,-.75),(-1.25,.75)): [T.ball((x+.12*math.cos(a),y+.12*math.sin(a),1.87),.12,org,seg=10) for a in(0,2.1,4.2)]; T.ball((x,y,2.03),.12,org,seg=10); T.tube([(x,y,2.12),(x+.08,y,2.2)],[.02,.05],grn,seg=5,sub=1)
    for x in(-.75,.05): T.cyl((x,-.95,1.82),.09,.07,gold,seg=12); T.cyl((x,-.95,2.05),.05,.42,cand,seg=9); T.ball((x,-.95,2.32),(.045,.045,.09),m['gl'],seg=8)
    [T.tufts((x,0,1.78),.0,grn,1,.12) for x in(-1.4,)]; T.stump((0,0,1.45),.2)
    for n,x,s in(('legFL',1.15,1),('legFR',1.15,-1),('legBL',-1.15,1),('legBR',-1.15,-1)):   # резные ноги с львиными лапами
        P=Part(n,(x,.72*s,1.45)); P.lathe((x,.72*s,.18),[(0,0),(.09,0),(.1,.1),(.2,.3),(.13,.46),(.1,.62),(.19,.8),(.21,1.0),(.17,1.28),(0,1.28)],wd,seg=16); [P.torus((x,.72*s,z),r,.025,br,seg=16,s2=6) for z,r in((.5,.19),(.98,.2))]; P.ball((x+.08,.72*s,.12),(.27,.19,.13),wdd,seg=12); [P.lathe((x+.28,.72*s+.09*k,.09),[(.035,0),(0,.16)],br,(0,100,0),seg=6) for k in(-1,0,1)]; P.stump((x,.72*s,1.42),.12)
    for s,n in((1,'armL'),(-1,'armR')):   # руки из колбас
        A=Part(n,(.7,1.05*s,1.55)); pts=[(.7,1.05*s,1.55),(1.05,1.55*s,1.7),(1.55,1.6*s,1.65),(1.95,1.35*s,1.6)]; [A.ball(((pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2,(pts[i][2]+pts[i+1][2])/2),(.32,.17,.17),sau,rot=(0,0,math.degrees(math.atan2(pts[i+1][1]-pts[i][1],pts[i+1][0]-pts[i][0]))),seg=14) for i in range(3)]; [A.torus(p,.09,.03,cl,(0,90,0),seg=10,s2=5) for p in pts[1:3]]; A.ball(pts[3],(.17,.16,.14),may,seg=12); [A.tube([(2.02,1.35*s+.06*k,1.6),(2.14,1.35*s+.06*k,1.56)],[.05,.04],may,seg=6,sub=1) for k in(-1,0,1)]
        W=A if s>0 else Part('weapon',(1.95,-1.35,1.6)); y=1.35*s; W.tube([(1.75,y,1.6),(2.35,y,1.6)],[.07,.055],wdd,seg=9,sub=1); [W.torus((x,y,1.6),.07,.02,br,(0,90,0),seg=10,s2=5) for x in(1.8,2.3)]
        if s>0: W.tube([(2.35,y,1.6),(2.75,y,1.6)],[.045,.05],stl,seg=8,sub=1); W.box((2.85,y,1.6),(.16,.42,.06),stl,bev=.02); [W.tube([(2.9,y-.17+.113*k,1.6),(3.4,y-.17+.113*k,1.6),(3.55,y-.17+.113*k,1.63)],[.028,.024,.004],stl,seg=6,sub=2) for k in range(4)]
        else: W.plate([(2.35,-.06),(3.35,-.1),(3.6,.02),(3.4,.14),(2.35,.1)],-.02,.045,stl,(0,y,1.6),(0,0,0),.012)
    build('table',1536,1.12,dec=.85)
def clock():
    reset(); m=M4(); br,wd,ir,stl,cu=[m[k] for k in('br','wd','ir','stl','cu')]; brick=mat('#7a2a26',0,0,'brick',light='#c05a4a'); stone=mat('#c9bfa8',0,0,'paint',light='#f4ead0',edge=.35,dark='#6b6070'); face=mat('#f2e4bc',0,.55,light='#fff8dc'); blk=mat('#17131c',1); gold=mat('#d8a840',1,light='#ffe9a0'); grn=mat('#23564a',.4,0,'rust',light='#6fc0a4'); gl=mat('#ff5a2a',0,1,light='#ffd08a'); blu=mat('#6fd0ff',0,1); snow=SN()
    P=Part('body',(0,0,0)); P.box((0,0,.35),(2.5,2.5,.7),stone,bev=.08); P.box((0,0,.8),(2.2,2.2,.3),brick,bev=.05)
    P.box((0,0,2.1),(1.9,1.9,2.6),brick,bev=.06); [P.box((.92*a,.92*b,2.1),(.3,.3,2.7),stone,bev=.05) for a in(1,-1) for b in(1,-1)]; P.box((0,0,3.5),(2.4,2.4,.26),stone,bev=.06); [P.box((1.12*math.cos(k*.785+.39)*1.05,1.12*math.sin(k*.785+.39)*1.05,3.3),(.16,.16,.2),stone,(0,0,math.degrees(k*.785)),bev=.03) for k in range(8)]
    P.box((0,0,4.65),(2.1,2.1,2.1),brick,bev=.07); [P.box((1.02*a,1.02*b,4.65),(.28,.28,2.2),stone,bev=.05) for a in(1,-1) for b in(1,-1)]; P.box((0,0,5.8),(2.6,2.6,.24),stone,bev=.06)
    P.lathe((0,0,5.9),[(1.75,0),(1.2,.5),(.72,1.3),(.4,2.1),(.12,2.6),(0,2.62)],grn,(0,0,45),seg=4); [P.tube([(1.24*a,1.24*b,5.95),(.5*a,.5*b,7.25),(.08*a,.08*b,8.5)],[.07,.05,.03],gold,seg=6) for a in(1,-1) for b in(1,-1)]; P.cyl((0,0,8.55),.09,.5,gold,seg=10); [P.box((0,.0,8.95),(.08,.9-.0*k,.12),gold,(45*k,0,0),bev=.02) for k in range(4)]; P.ball((0,0,8.95),(.12,.2,.2),gl,seg=12)
    [P.lathe((1.18*a,1.18*b,5.9),[(.22,0),(.18,.5),(.26,.55),(.1,.95),(0,1.15)],gold if (a*b>0) else grn,seg=10) for a in(1,-1) for b in(1,-1)]; [P.box((1.2*a,1.2*b,5.95),(.5,.5,.1),snow,bev=.04,jit=.03) for a in(1,-1) for b in(1,-1)]; P.box((0,0,3.68),(2.42,2.42,.08),snow,bev=.03,jit=.04)
    # циферблат-лицо смотрит вперёд и по бокам
    for r in(0,90,-90):
        c,s=math.cos(math.radians(r)),math.sin(math.radians(r)); f=lambda x,y,z:(x*c-y*s,x*s+y*c,z); P.cyl(f(1.1,0,4.65),1.0,.16,gold,(0,90,r),seg=40,bev=.04); P.cyl(f(1.17,0,4.65),.88,.1,face,(0,90,r),seg=40,bev=.02)
        for k in range(12): a=k*math.pi/6; P.box(f(1.24,.74*math.sin(a),4.65+.74*math.cos(a)),(.04,.06,.2 if k%3==0 else .11),blk,(0,0,r),bev=.008) if k in(0,6) else P.ball(f(1.24,.74*math.sin(a),4.65+.74*math.cos(a)),(.03,.05,.05),blk,seg=7)
    for s in(1,-1): P.ball((1.26,.32*s,4.82),(.06,.17,.14),blk,seg=12); P.ball((1.3,.3*s,4.8),(.05,.09,.09),gl,seg=10); P.box((1.3,.33*s,5.02),(.08,.42,.09),blk,(22*s,0,0),bev=.02)
    P.tube([(1.26,-.42,4.28),(1.3,-.15,4.4),(1.3,.15,4.4),(1.26,.42,4.28)],.05,blk,seg=7); [P.box((1.29,-.24+.16*k,4.31),(.04,.09,.12),stone,bev=.01) for k in range(4)]
    # дверца кукушки, шестерни, окна
    P.box((.98,0,2.2),(.1,.9,1.5),wd,bev=.04); P.torus((1.0,0,2.95),.45,.06,gold,(0,90,0),seg=20,arc=.5); [P.torus((1.05,.2*s,2.2),.09,.02,gold,(0,90,0),seg=12) for s in(1,-1)]; [P.box((0,.97*s,2.4),(.5,.06,.9),m['wn'],bev=.02) for s in(1,-1)]; [P.box((0,1.0*s,2.4),(.05,.05,.95),blk,bev=.01) for s in(1,-1)]
    for s in(1,-1): P.cyl((-.2,1.08*s,1.35),.5,.12,gold,(90,0,0),seg=26); [P.box((-.2+.54*math.cos(a),1.08*s,1.35+.54*math.sin(a)),(.13,.12,.13),gold,(0,-math.degrees(a),0),bev=.02) for a in [k*math.pi/6 for k in range(12)]]; P.cyl((-.2,1.12*s,1.35),.16,.14,blk,(90,0,0),seg=14)
    [P.lathe((1.2*math.cos(k*.785),1.2*math.sin(k*.785),0),[(.2,0),(.16,.3),(.06,.42)],blk,seg=8) for k in range(8)]; P.stump((0,0,.1),.4)
    for n,L,w in(('hm',9.0,.34),('hh',6.2,.46)):   # огромные стрелки метут по земле
        P=Part(n,(0,0,.62)); P.cyl((0,0,.62),1.5,.2,blk,seg=30,bev=.05); P.torus((0,0,.72),1.42,.06,gold,seg=34); P.plate([(1.3,-w*.5),(L*.62,-w*.62),(L*.7,-w*1.5),(L,0),(L*.7,w*1.5),(L*.62,w*.62),(1.3,w*.5)],.54,.16,blk,bev=.03); P.plate([(1.5,-w*.2),(L*.62,-w*.3),(L*.9,0),(L*.62,w*.3),(1.5,w*.2)],.7,.03,gl,bev=.008); P.torus((L*.5,0,.63),w*1.15,.07,gold,seg=22); [P.lathe((1.8+j*(L-3)/6,w*.62*s,.62),[(.06,0),(0,.24)],stl,(-90*s,0,0),seg=6) for j in range(7) for s in(1,-1)]
    P=Part('bell',(0,0,5.6)); P.lathe((0,0,4.7),[(.6,0),(.46,.2),(.34,.7),(.12,.9),(0,.92)],gold,seg=26); P.torus((0,0,4.72),.58,.05,gold,seg=28); P.ball((0,0,4.65),.14,blk,seg=10)
    build('clock',1536,1.0,dec=.9)
def hook(P,o,k,m,s=1.0):   # крюк: ушко в точке o, остриё вперёд по +x
    st=mat('#9aa3b4',1,light='#ffffff',edge=.8); br,ir,wdd=m['br'],m['ir'],m['wdd']; gl=mat(('#c65cff','#ff7a2e','#8dff5c')[k],0,1); le=mat('#4a2a1c',0,0,'cloth'); bone=mat('#e2d4b0'); f=lambda x,y,z=0:(o[0]+x*s,o[1]+y*s,o[2]+z*s)
    P.torus(f(0,0),.062*s,.02*s,ir,(90,0,0),seg=16,s2=7); P.cyl(f(.1,0),.044*s,.08*s,br,(0,90,0),seg=14); [P.torus(f(.07+.06*i,0),.047*s,.011*s,ir,(0,90,0),seg=14,s2=5) for i in(0,1)]
    P.cyl(f(.24,0),.033*s,.22*s,le,(0,90,0),seg=12); [P.torus(f(.155+.034*i,0),.036*s,.008*s,wdd,(0,82,0),seg=12,s2=5) for i in range(6)]; P.lathe(f(.35,0),[(.036*s,0),(.066*s,.03*s),(.05*s,.075*s),(.03*s,.09*s)],br,(0,90,0),seg=16); P.ball(f(.395,0,.046),(.032*s,.026*s,.02*s),gl,seg=9); P.ball(f(.395,0,-.046),(.032*s,.026*s,.02*s),gl,seg=9)
    if k==0:   # кованый серп с зазубриной
        P.tube([f(.42,0),f(.56,-.015),f(.74,.03),f(.86,.16),f(.86,.33),f(.74,.44),f(.58,.42),f(.5,.33)],[.034*s,.04*s,.047*s,.05*s,.047*s,.038*s,.024*s,.003*s],st,seg=10,sub=5,flat=.62); P.tube([f(.84,.12),f(.97,.06),f(1.05,.09)],[.034*s,.022*s,.003*s],st,seg=7,sub=3,flat=.6); P.tube([f(.66,.42),f(.64,.34),f(.7,.29)],[.022*s,.016*s,.003*s],st,seg=6,sub=2); [P.ball(f(.5+.08*i,-.0+.012*i,.032),.012*s,br,seg=6) for i in range(3)]; P.torus(f(.74,.035),.054*s,.013*s,br,(0,90,20),seg=14,s2=5)
    if k==1:   # крюк с тесаком
        P.tube([f(.42,0),f(.62,-.01),f(.82,.03),f(.95,.15),f(.94,.31),f(.82,.39),f(.7,.35)],[.036*s,.042*s,.046*s,.046*s,.038*s,.024*s,.003*s],st,seg=10,sub=5,flat=.62); P.plate([(.46,-.02),(.84,-.03),(.9,-.22),(.74,-.3),(.5,-.27),(.43,-.14)],-.014,.028,st,o,(0,0,0),.008); P.cyl(f(.82,-.2),.026*s,.04*s,ir,seg=10); [P.ball(f(.54+.11*i,-.03,.024),.014*s,br,seg=6) for i in range(3)]
    if k==2:   # костяная коса
        P.tube([f(.42,0),f(.6,.0),f(.74,.03)],[.04*s,.05*s,.04*s],bone,seg=10); P.plate([(.66,-.06),(.82,-.04),(1.0,.1),(1.06,.32),(.96,.52),(.76,.58),(.88,.44),(.9,.28),(.8,.12),(.66,.06)],-.014,.028,st,o,(0,0,0),.009); [P.lathe(f(.5+.07*i,-.03),[(.02*s,0),(0,.08*s)],bone,(90,0,0),seg=6) for i in range(4)]; P.torus(f(.66,.0),.056*s,.014*s,br,(0,90,0),seg=14,s2=5)
def arms():
    reset(); CALM[0]=.6; m=M4(); br,wd,wdd,ir,stl,red=[m[k] for k in('br','wd','wdd','ir','stl','red')]; F=lambda n: Part(n,(0,0,0))
    for k in range(3): P=F('hk%d'%k); hook(P,(0,0,0),k,m,1.25)
    P=F('link'); P.torus((0,0,0),.075,.022,ir,(0,0,0),seg=16,s2=7,sc=(1.45,1,1)); P.box((0,.076,0),(.05,.02,.05),br,bev=.006)
    # снаряды
    P=F('sand'); P.box((0,0,0),(.62,.46,.12),mat('#c98a4a',0,0,'wood',light='#f0c080'),bev=.05); P.box((0,0,.08),(.58,.42,.06),mat('#fff0c0'),bev=.025); [P.ball((-.2+.1*(k%5),-.12+.12*(k//5),.15),.062,mat('#c9301a',0,.35,light='#ff9a6a') if k%2 else mat('#16141c',0,0,light='#6a78a0',edge=.2),seg=7) for k in range(15)]; P.tube([(.16,.0,.18),(.24,.04,.32)],[.02,.05],m['grn'],seg=5,sub=1)
    P=F('cork'); P.cyl((0,0,0),.1,.2,mat('#c9a06a',0,0,'wood',light='#ecd0a0'),(0,90,0),seg=14); P.ball((.13,0,0),(.09,.14,.14),mat('#c9a06a',0,0,'wood',light='#ecd0a0'),seg=12); P.torus((.02,0,0),.105,.015,br,(0,90,0),seg=14,s2=5)
    P=F('knifep'); P.plate([(.0,-.05),(.55,-.07),(.75,.0),(.6,.07),(.0,.06)],-.014,.03,stl,bev=.008); P.box((-.2,0,0),(.42,.1,.08),wdd,bev=.03); P.torus((.0,0,0),.055,.02,br,(0,90,0),seg=10,s2=5); P=F('forkp'); P.tube([(-.4,0,0),(.2,0,0)],[.05,.03],stl,seg=8,sub=1); P.box((.27,0,0),(.12,.28,.04),stl,bev=.015); [P.tube([(.3,-.11+.073*k,0),(.72,-.11+.073*k,0)],[.02,.004],stl,seg=5,sub=1) for k in range(4)]
    P=F('gearp'); P.cyl((0,0,0),.5,.16,br,(90,0,0),seg=28); [P.box((.56*math.cos(a),0,.56*math.sin(a)),(.17,.15,.15),br,(0,-math.degrees(a),0),bev=.025) for a in [k*math.pi/6 for k in range(12)]]; P.cyl((0,0,0),.16,.24,ir,(90,0,0),seg=16); [P.cyl((.31*math.cos(a),0,.31*math.sin(a)),.085,.19,mat('#17131c'),(90,0,0),seg=12) for a in [k*math.pi/2.5 for k in range(5)]]
    P=F('jelly'); P.lathe((0,0,0),[(0,0),(.62,0),(.66,.1),(.58,.42),(.42,.58),(0,.62)],mat('#d9963a',0,.3,light='#ffe0a0'),seg=26); [P.ball((.34*math.cos(a),.34*math.sin(a),.5),.08,(mat('#e8791f',0,.1),m['grn'])[k%2],seg=8) for k,a in enumerate([j*.785 for j in range(8)])]; [P.box((.0,0,.62),(.34,.07,.05),mat('#e8791f',0,.1),(0,0,60*k),bev=.01) for k in range(3)]
    P=F('shell'); P.ball((0,0,0),.42,mat('#cfd8ea',0,0,'snow'),seg=18,jit=.02); P.torus((0,0,0),.425,.035,ir,(0,0,0),seg=24); P.torus((0,0,0),.425,.035,ir,(90,0,0),seg=24); P.cyl((0,0,.44),.1,.1,br,seg=12); P.tube([(0,0,.48),(.06,0,.6),(.0,0,.7)],.022,wdd,seg=5); P.ball((0,0,.72),.06,m['gl'],seg=7)
    # предметы
    P=F('bengal'); [P.tube([(0,0,0),(.05*(k-1),.02*(k-1),.62)],[.012,.012],stl,seg=6,sub=1) for k in range(3)]; [P.cyl((.036*(k-1),.014*(k-1),.44),.026,.36,mat('#6a6a78',1,0,'rust'),(0,4.6*(k-1),0),seg=8) for k in range(3)]; [P.lathe((.05*(k-1),.02*(k-1),.64),[(.03,0),(.07,.05),(0,.16)],m['wn'],seg=8) for k in range(3)]; [P.tube([(.05*(j-1),.02,.68),(.05*(j-1)+.17*math.cos(a),.17*math.sin(a),.68+.1*math.sin(a*2))],[.014,.003],m['wn'],seg=4,sub=1) for j in(0,2) for a in [k*1.047 for k in range(6)]]; P.box((0,0,.05),(.14,.1,.12),red,bev=.03)
    P=F('sledr'); [P.tube([(-.55,.26*s,.1),(-.2,.26*s,.05),(.4,.26*s,.05),(.66,.26*s,.18),(.7,.26*s,.38)],[.03,.035,.035,.035,.02],br,seg=8) for s in(1,-1)]; [P.box((x,0,.2),(.1,.56,.05),wdd,bev=.015) for x in(-.35,0,.35)]; [P.box((0,-.2+.1*k,.25),(1.0,.085,.045),(red,wd)[k%2],bev=.012) for k in range(5)]; P.lathe((.55,0,.28),[(.24,0),(.16,.2),(0,.5)],ir,(0,90,0),seg=14); [P.lathe((.6,.18*s,.28),[(.05,0),(0,.32)],stl,(0,90,16*s),seg=7) for s in(1,-1)]; P.cyl((-.5,0,.38),.13,.34,ir,(0,90,0),seg=14); P.cyl((-.68,0,.38),.1,.04,m['gl'],(0,90,0),seg=12)
    P=F('lure'); P.lathe((0,0,0),[(0,0),(.36,.0),(.42,.18),(.38,.42),(.2,.6),(.11,.68),(.19,.8),(0,.78)],red,seg=20,jit=.03); P.torus((0,0,.68),.12,.035,br,seg=14); [P.ball((.4*math.cos(a),.4*math.sin(a),.25+.1*math.sin(a*3)),.05,(m['glr'],m['glg'],m['glb'])[k%3],seg=7) for k,a in enumerate([j*.785 for j in range(8)])]; P.box((.08,-.05,.86),(.2,.2,.18),m['navy'],(10,14,20),bev=.03); P.ball((-.08,.06,.86),.09,m['wn'],seg=9)
    build('arms',2048,preview=False)
def elfg():
    import enemies; RC.clear(); src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'enemies.py')).read(); i=src.index('def elf():'); b=src[i:src.index('\ndef ',i+5)]; g=dict(globals()); exec('from lib import *\nfrom enemies import *\n'+b.replace("build('elf'","build('elfg'"),g); import re
    for c in set(re.findall(r"mat\('(#[0-9a-f]{6})'",b)): 
        h=hexc(c); l=sum(h)/3
        if l>.02 and max(h)-min(h)>.02: RC[c]=('#c9932a','#fff0a8')
    g['elf'](); RC.clear()
TH=dict(arms={k:[k] for k in('bengal','sledr','lure')})
if __name__=='__main__':
    for k in sys.argv[1:]: PORT[0]=None; THUMB[0]=TH.get(k); globals()[k]()
