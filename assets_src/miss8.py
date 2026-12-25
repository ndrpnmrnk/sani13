# Версия 8: летуны, Фитиль, жители посёлка, площадь, двор мастерской, детали и награды
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from world import SN,snowcap
from heroes import leg as _leg,arm
def leg(s,cl,boot,sole=None,cuff=None,w=.17): return _leg(s,cl,boot,sole or mat("#1c1518"),cuff,w)
def lerp3(a,b,t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def finch():   # заводной жестяной снегирь: клюв-отвёртка, ключ в спине, перья из латуни
    reset(); CALM[0]=.6; red=mat('#b3202c',0,0,'rust',k=.5,light='#ff6a50'); st=mat('#4a5468',1,0,'rust',k=.6,light='#8d9ab8'); dk=mat('#20222e',1); br=mat('#c9963a',1,light='#ffe08a'); gl=mat('#ffd23d',0,1); cr=mat('#d9d2c6',0,0,'paint')
    T=Part('torso',(0,0,0)); T.ball((0,0,0),(.5,.4,.42),st,seg=22); T.ball((.13,0,-.06),(.42,.36,.38),red,seg=22)
    [T.torus((x,0,0),r,.022,br,(0,90,0),seg=26,s2=6,sc=(1.02,.98,1)) for x,r in((-.24,.36),(.02,.41))]
    [T.ball((-.24,.38*math.cos(a),.38*math.sin(a)),.028,br,seg=6) for a in [k*math.pi/6 for k in range(12)]]
    T.plate([(-.98,-.2),(-.45,-.12),(-.45,.12),(-.98,.2),(-.86,0)],0,.035,st,(0,0,.04),(0,12,0)); T.plate([(-.9,-.12),(-.5,-.06),(-.5,.06),(-.9,.12),(-.8,0)],.03,.03,br,(0,0,.05),(0,12,0),bev=.01)
    [T.tube([(.1,.14*s,-.36),(.14,.16*s,-.5),(.28,.17*s,-.56)],[.03,.026,.012],br,seg=6,sub=2) for s in(1,-1)]; [T.tube([(.12,.16*s,-.5),(.02,.17*s,-.57)],[.022,.01],br,seg=5,sub=1) for s in(1,-1)]
    T.torus((0,0,.43),.07,.02,br,seg=14); T.stump((.34,0,.14),.16,(0,62,0))
    H=Part('head',(.34,0,.16)); H.ball((.44,0,.27),(.27,.25,.24),dk,seg=20); H.ball((.5,0,.2),(.22,.21,.17),red,seg=18)
    for s in(1,-1): H.torus((.55,.165*s,.31),.075,.024,br,(68*s,0,20*s),seg=16,s2=6); H.ball((.555,.17*s,.31),(.06,.05,.06),gl,seg=12)
    H.lathe((.66,0,.24),[(.085,0),(.07,.08),(.03,.24),(0,.34)],br,(0,96,0),seg=12); H.lathe((.65,0,.19),[(.06,0),(.03,.12),(0,.2)],st,(0,104,0),seg=10)
    [H.tube([(.36-.05*k,0,.48),(.26-.07*k,0,.62),(.12-.07*k,0,.64-.05*k)],[.035,.028,.006],red,seg=6,sub=3) for k in range(3)]; H.stump((.34,0,.16),.13,(0,-118,0))
    for s in(1,-1):
        W=Part('armL' if s>0 else 'armR',(.02,.36*s,.12)); W.ball((.02,.4*s,.12),(.13,.08,.1),br,seg=12); W.tube([(.05,.38*s,.13),(.12,.72*s,.17),(.02,1.1*s,.13)],[.05,.04,.02],br,seg=8)
        for k in range(7): u=k/6; a=(.1-.05*u,(.44+.62*u)*s,.13); L=.62-.2*u*u; W.plate([(-.0,-.075),(-L*.8,-.085),(-L,0),(-L*.8,.085),(0,.075)],0,.022,(st,dk)[k%2],(a[0],a[1],a[2]-.012*(k%2)),(0,4,(-6-20*u)*s),bev=.006)
        for k in range(4): u=k/3; W.plate([(0,-.09),(-.24,-.09),(-.31,0),(-.24,.09),(0,.09)],0,.02,red,(.1-.03*u,(.5+.42*u)*s,.155),(0,6,(-4-14*u)*s),bev=.006)
        W.stump((.02,.34*s,.12),.07,(90*s,0,0))
    K=Part('key',(-.1,0,.42)); K.cyl((-.1,0,.52),.035,.24,br,seg=10); [K.torus((-.1,.115*s,.72),.105,.034,br,(0,90,0),seg=18) for s in(1,-1)]; K.ball((-.1,0,.65),.055,br,seg=10)
    build('finch',512,1.12,dec=.62)
def zep():   # дирижабль-хлопушка: полосатый баллон в латунных обручах, люлька с бомбами
    reset(); CALM[0]=.55; red=mat('#9c1c2a',0,0,'cloth',light='#e0504a'); cr=mat('#d8c8a4',0,0,'cloth',light='#fff0cc'); br=mat('#c08a34',1,light='#ffdc88'); ir=mat('#2f2f3a',1,0,'rust'); wd=mat('#5b3520',0,0,'wood',light='#96603a'); gl=mat('#ff8a2a',0,1,light='#ffe08a'); gr=mat('#1f4a3a',0,0,'cloth'); st=mat('#8b93a3',1); gy=mat('#8dff5c',0,1)
    T=Part('torso',(0,0,0)); N=14; L=2.15; prof=[(0,-L)]+[(.92*math.sin(math.pi*(i/N))**.62,-L+2*L*i/N) for i in range(1,N)]+[(0,L)]
    # полосы по долям: каждая доля своего цвета
    for k in range(12):
        bm=bmesh.new(); g=[]
        for r,z in prof: g.append([bm.verts.new((z,r*1.035*math.cos(a),r*1.035*math.sin(a))) for a in [2*math.pi*(k+u/3)/12 for u in range(4)]])
        for a,b in zip(g,g[1:]):
            for j in range(3):
                try: bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
                except ValueError: pass
        bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-4); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); c=Vector(); 
        for f in bm.faces:
            q=f.calc_center_median()
            if f.normal.dot(Vector((0,q.y,q.z)))<0: f.normal_flip()
        T._add(bm,red if k%2 else cr,Matrix.Translation((0,0,1.55)))
    for x,r in((-1.35,.74),(-.45,.95),(.45,.95),(1.35,.74)): T.torus((x,0,1.55),r+.02,.035,br,(0,90,0),seg=34,s2=7); [T.ball((x,(r+.05)*math.cos(a),1.55+(r+.05)*math.sin(a)),.045,gl if k%3==0 else br,seg=7) for k,a in enumerate([i*math.pi/6 for i in range(12)])]
    T.lathe((L-.1,0,1.55),[(.3,0),(.2,.14),(.07,.2),(.05,.42),(0,.44)],br,(0,90,0),seg=16)
    [T.plate([(-.1,0),(-.95,.12),(-1.02,.72),(-.62,.78)],0,.05,m,(-1.35,0,1.55),(90+a,0,0),bev=.015) for a,m in((0,red),(90,cr),(180,red),(270,cr))]
    # люлька
    T.box((0,0,-.02),(1.6,.78,.34),wd,bev=.08,taper=1.12); [T.box((0,.42*s,.04),(1.66,.05,.08),br,bev=.02) for s in(1,-1)]; [T.box((.83*s,0,.04),(.06,.86,.08),br,bev=.02) for s in(1,-1)]
    [T.tube([(.7*a,.36*b,.1),(.62*a,.5*b,.55),(.55*a,.6*b,.92)],.025,ir,seg=6,sub=2) for a in(1,-1) for b in(1,-1)]
    [T.cyl((-.5+i*.5,0,-.3),.2,.26,(red,gr,red)[i],seg=14,bev=.05) for i in range(3)]; [T.torus((-.5+i*.5,0,-.3),.2,.025,br,seg=16,s2=6) for i in range(3)]; [T.ball((-.5+i*.5,0,-.46),.05,gl,seg=8) for i in range(3)]
    T.cyl((-1.0,0,.06),.17,.5,ir,(0,90,0),seg=14); T.cyl((.9,0,.25),.13,.12,gl,(0,90,0),seg=14); T.torus((.95,0,.25),.14,.03,br,(0,90,0),seg=16)
    T.tufts((0,0,.66),.02,gr,5,.03); T.stump((0,0,.2),.2)
    P=Part('prop',(-1.3,0,.06)); P.cyl((-1.32,0,.06),.07,.14,br,(0,90,0),seg=10); [P.plate([(.04,-.05),(.3,-.11),(.5,-.07),(.5,.05),(.3,.06),(.04,.05)],0,.03,st,(-1.34,0,.06),(k*120,90+0,0),bev=.008) for k in range(0)]
    for k in range(3): a=k*2*math.pi/3; P.box((-1.34,.27*math.cos(a),.06+.27*math.sin(a)),(.03,.46,.12),st,(math.degrees(a)+0,0,0),bev=.012)
    B=Part('gift',(0,0,0)); B.box((0,0,0),(.46,.46,.42),gr,bev=.05); B.box((0,0,0),(.48,.1,.44),br,bev=.015); B.box((0,0,0),(.1,.48,.44),br,bev=.015); [B.torus((.09*s,0,.27),.09,.032,br,(90,30*s,0),seg=14) for s in(1,-1)]; B.tube([(0,0,.2),(.03,.1,.36),(0,.16,.42)],[.02,.018,.012],ir,seg=6); B.ball((0,.17,.44),.05,gl,seg=9)
    build('zep',1024,1.12,dec=.6)
def fuse():   # Фитиль: гном, запаянный в хлопушку
    reset(); CALM[0]=.6; red=mat('#a81c28',0,0,'cloth',light='#f0503c'); cr=mat('#dccfa8',0,0,'cloth'); br=mat('#c9963a',1,light='#ffe08a'); sk=mat('#b9a27e',0,0,'flesh',dark='#5c4a48',light='#e2d3ac'); gr=mat('#2c5236',0,0,'cloth',light='#7fae5e'); gl=mat('#ffd23d',0,1); hot=mat('#ff7a1f',0,1,light='#fff0a0'); blk=mat('#1a171d'); wh=mat('#ddd3c4',0,0,'fur'); ir=mat('#3a3a46',1,0,'rust')
    for s in(1,-1): P=leg(s,gr,blk,cuff=wh,w=.12); P.name='legL' if s>0 else 'legR'
    T=Part('torso',(0,0,.62)); T.cyl((0,0,1.05),.42,1.0,red,seg=24,bev=.03); [T.torus((0,0,z),.425,.045,br,seg=28,s2=7) for z in(.6,.86,1.26,1.52)]
    for i in range(10): a=2*math.pi*i/10; T.box((.425*math.cos(a),.425*math.sin(a),1.06),(.02,.11,.3),cr,(0,0,math.degrees(a)),bev=.008)
    [T.lathe((0,0,.58),[(.4,0),(.5,-.12),(.44,-.12),(.36,0)],cr,seg=20)]; T.lathe((0,0,1.55),[(.42,0),(.52,.13),(.45,.13),(.3,.01)],cr,seg=20)
    T.plate([(0,.17),(.05,.05),(.17,.05),(.07,-.03),(.11,-.15),(0,-.08),(-.11,-.15),(-.07,-.03),(-.17,.05),(-.05,.05)],0,.03,gl,(.42,0,1.06),(90,0,90),bev=.006)
    [T.torus((0,.42*s,1.3),.1,.035,ir,(90,0,0),seg=14) for s in(1,-1)]; T.stump((0,0,1.58),.2)
    W=Part('wick',(-.18,0,1.56)); W.tube([(-.18,0,1.5),(-.3,.03,1.78),(-.2,.1,1.98),(-.36,.06,2.18)],[.045,.04,.036,.03],cr,seg=8,sub=5); W.ball((-.37,.06,2.2),.075,hot,seg=10)
    H=Part('head',(0,0,1.58)); H.ball((.05,0,1.8),(.27,.26,.25),sk,seg=18,jit=.015,js=6); H.ball((.33,0,1.78),(.085,.08,.075),mat('#c9564a',0,0,'flesh'),seg=12)
    for s in(1,-1): H.torus((.24,.11*s,1.88),.09,.028,br,(0,78,12*s),seg=16,s2=6); H.ball((.25,.11*s,1.88),.075,gl,seg=12); H.tube([(0,.22*s,1.8),(-.05,.42*s,1.88),(-.12,.6*s,1.98)],[.07,.055,.008],sk,seg=7,flat=.45)
    H.tube([(.2,-.14,1.68),(.29,0,1.62),(.2,.14,1.68)],[.02,.042,.02],blk,seg=7); [H.box((.285,-.08+i*.053,1.655),(.02,.04,.05),cr,bev=.006) for i in range(4)]
    H.torus((0,0,1.92),.25,.045,blk,sc=(1,1,1),seg=20,s2=7); H.lathe((0,0,1.95),[(.27,0),(.24,.1),(.12,.2),(0,.22)],gr,seg=18,jit=.015); H.tube([(0,0,2.12),(.1,.02,2.3),(.26,.05,2.28)],[.09,.06,.02],gr,seg=8); H.ball((.29,.05,2.27),.055,br,seg=9); H.stump((0,0,1.6),.14,(180,0,0))
    for s in(1,-1): P,h,e,m=arm(s,gr,sk,.095,wh,sh=.46,z=1.4,hx=.42,hy=.52,hz=1.0)
    build('fuse',512,.92,dec=.62)
from face28 import face
SKF=('#c79a78','#f3d2b0','#9a6a50')
def folk(n):
    reset(); CALM[0]=.35; sk=mat('#c79a78',0,0,'paint',dark='#7d5242',light='#f3d2b0',edge=.25,k=.35); wh=mat('#e2dac9',0,0,'fur',edge=.25,dark='#7f7888'); blk=mat('#1d1a20'); br=mat('#b9822f',1); red=mat('#9c2230',0,0,'cloth',light='#d85a50'); ey=mat('#17151a',0,.05); wd=mat('#6b4426',0,0,'wood',light='#a5764a'); gl=mat('#ffcf7a',0,1); no=mat('#cc7a66',0,0,'paint',edge=.2,k=.3)
    if n==1:   # староста: тулуп, борода лопатой, посох с фонарём
        ct=mat('#7a5638',0,0,'cloth',light='#b98a5c'); 
        for s in(1,-1): leg(s,mat('#3a3440',0,0,'cloth'),mat('#4c4550',0,0,'fur'),cuff=None,w=.17)
        T=Part('torso',(0,0,.8)); T.lathe((0,0,.42),[(.0,0),(.5,0),(.5,.06),(.42,.45),(.44,.75),(.4,.98),(.25,1.12),(0,1.16)],ct,sc=(.86,1.05,1),seg=24,jit=.02); T.tufts((0,0,.46),.47,wh,16,.09,(.88,1.05,1)); T.tube([(.4,0,.46),(.37,0,.9),(.33,0,1.4)],[.07,.07,.08],wh,seg=8,jit=.03,js=9); T.torus((0,0,.92),.43,.05,red,sc=(.88,1.06,1.3),seg=24); T.box((.36,.1,.8),(.06,.1,.34),red,(0,8,12),bev=.02); T.tufts((0,0,1.5),.26,wh,12,.1,(1,1.1,1)); T.stump((0,0,1.56),.15)
        H=Part('head',(0,0,1.56)); face(H,(.04,1.8),(.24,.22,.25),SKF,ez=1.85,ey=.086,f=1.3,eye=.98,iris='#6a5a3a',nose='big',ns=1.,red='#c86a54',mouth=0,brow=wh,bt=2.2,age=1,blush='#c86a54',bk=.5)
        for k in range(13): a=-1.3+2.6*k/12; H.tube([(.2*math.cos(a)+.03,.22*math.sin(a),1.72),(.32*math.cos(a)+.03,.25*math.sin(a),1.55),(.3*math.cos(a)+.05,.15*math.sin(a),1.24+.06*abs(a))],[.075,.08,.012],wh,seg=7,sub=3)
        [H.tube([(.25,.02*s,1.71),(.27,.12*s,1.69),(.2,.22*s,1.62)],[.045,.045,.01],wh,seg=7) for s in(1,-1)]
        H.lathe((0,0,1.94),[(.27,0),(.29,.1),(.27,.26),(.15,.34),(0,.35)],mat('#4a3a34',0,0,'fur',light='#8a6f5c'),seg=20,jit=.03,js=8); H.tufts((0,0,1.97),.26,mat('#5d483c',0,0,'fur',light='#9a7d66'),14,.075); H.stump((0,0,1.58),.13,(180,0,0))
        arm(1,ct,mat('#5c2a2a',0,0,'cloth'),.14,wh,sh=.44,z=1.36,hx=.48,hy=.34,hz=.98); P,h,e,m=arm(-1,ct,mat('#5c2a2a',0,0,'cloth'),.14,wh,sh=.44,z=1.36,hx=.58,hy=.36,hz=1.14)
        P.tube([(h[0]+.02,h[1],.02),(h[0],h[1],1.1),(h[0]-.02,h[1],2.05),(h[0]+.12,h[1],2.24),(h[0]+.3,h[1],2.16)],[.04,.045,.045,.04,.03],wd,seg=8,jit=.012); P.box((h[0]+.3,h[1],1.93),(.17,.17,.24),gl,bev=.03); [P.box((h[0]+.3+.085*a,h[1]+.085*b,1.93),(.03,.03,.28),blk,bev=0) for a in(1,-1) for b in(1,-1)]; P.lathe((h[0]+.3,h[1],2.05),[(.15,0),(.04,.1),(0,.11)],blk,(0,0,45),seg=4)
    if n==2:   # бабка: платок с узлом, юбка колоколом, кастрюля в руках
        ct=mat('#3f5a5c',0,0,'cloth',light='#7fa8a4'); sh=mat('#a5324a',0,0,'cloth',light='#e87a7a'); ap=mat('#d8c8a4',0,0,'cloth'); 
        for s in(1,-1): leg(s,mat('#5a4a44',0,0,'cloth'),mat('#4c4550',0,0,'fur'),w=.15)
        T=Part('torso',(0,0,.7)); T.lathe((0,0,.24),[(0,0),(.52,0),(.53,.06),(.42,.4),(.36,.62),(.4,.85),(.36,1.02),(.2,1.14),(0,1.16)],ct,sc=(.95,1,1),seg=26,jit=.02); [T.tube([(.5*math.cos(a),.52*math.sin(a),.28),(.36*math.cos(a),.38*math.sin(a),.82)],[.04,.015],mat('#2c4244',0,0,'cloth'),seg=5,sub=2) for a in [k*math.pi/6 for k in range(12)]]; T.box((.43,0,.62),(.05,.46,.62),ap,(0,14,0),bev=.02); T.torus((0,0,.86),.37,.035,ap,seg=22)
        T.lathe((0,0,1.0),[(.5,0),(.42,.14),(.28,.34),(.18,.42),(0,.42)],sh,seg=22,jit=.02,sc=(.92,1.05,1)); [T.tube([(.46*math.cos(a),.5*math.sin(a),1.03),(.5*math.cos(a),.55*math.sin(a),.9)],[.035,.01],red,seg=5,sub=1) for a in [k*math.pi/9 for k in range(18)]]; T.stump((0,0,1.44),.13)
        H=Part('head',(0,0,1.44)); face(H,(.06,1.66),(.22,.21,.22),SKF,ez=1.7,ey=.078,f=1.22,eye=.98,open_=.6,iris='#4a7a8a',nose='big',ns=.78,fem=1,age=1,cheek=1.,lip=dict(w=.042,hu=.0055,hl=.0085,bow=.2,smile=.0085,col='#b8605a',light='#e09a90',dark='#6e2a2a'),brow='#b8b0a8',bt=1.4,bl=-.4,blush='#d87860',bk=.7,ears=0,scl=.96)
        H.ball((-.03,0,1.7),(.27,.27,.29),sh,seg=20); H.torus((.08,0,1.68),.235,.045,sh,(0,78,0),seg=24,sc=(1.12,1,1)); [H.ball((-.03+.27*math.cos(a)*math.cos(b),.27*math.sin(a)*math.cos(b),1.7+.29*math.sin(b)),.025,ap,seg=6) for a in(1.7,2.4,3.1,3.9,4.6) for b in(.1,.6)]; H.ball((.16,0,1.43),.055,sh,seg=9); [H.tube([(.16,0,1.43),(.24,.08*s,1.34),(.26,.12*s,1.26)],[.04,.045,.01],sh,seg=6) for s in(1,-1)]; H.stump((0,0,1.46),.12,(180,0,0))
        arm(1,ct,sk,.115,ap,sh=.38,z=1.24,hx=.5,hy=.2,hz=.98); P,h,e,m=arm(-1,ct,sk,.115,ap,sh=.38,z=1.24,hx=.5,hy=.2,hz=.98)
    if n==3:   # мальчишка: ушанка набекрень, шарф до колен
        ct=mat('#2f5a78',0,0,'cloth',light='#74aacc'); hat=mat('#6b4a34',0,0,'fur',light='#a98262')
        for s in(1,-1): leg(s,mat('#5a4636',0,0,'cloth'),mat('#33303a',0,0,'fur'),w=.15)
        T=Part('torso',(0,0,.8)); T.lathe((0,0,.68),[(0,0),(.38,0),(.38,.06),(.33,.34),(.32,.56),(.2,.72),(0,.74)],ct,sc=(.9,1.05,1),seg=22,jit=.02); T.tufts((0,0,.71),.35,wh,13,.07,(.92,1.05,1)); [T.ball((.325,0,.86+i*.15),.032,br,seg=8) for i in range(3)]; T.torus((0,0,1.38),.2,.085,red,seg=18,jit=.02); T.tube([(.16,.13,1.38),(.36,.15,1.12),(.38,.17,.7)],[.075,.08,.07],red,seg=8,flat=.5); [T.box((.38,.17,.72+i*.13),(.03,.16,.045),wh,bev=.01) for i in(0,1)]; T.stump((0,0,1.42),.12)
        H=Part('head',(0,0,1.42)); face(H,(.03,1.68),(.25,.245,.24),SKF,ez=1.7,ey=.09,f=1.36,eye=1.2,open_=.78,iris='#6a4a2a',nose='button',ns=1.,cheek=1.,jaw=.92,lips='#b8604e',lw=.8,smile=.014,brow='#6b4a34',bt=1.1,bl=-.2,blush='#d87860',bk=.75,ears=0,scl=.78)
        H.lathe((-.02,.03,1.8),[(.27,0),(.27,.12),(.2,.24),(0,.28)],hat,(8,-6,0),seg=20,jit=.03,js=8); H.box((.2,.02,1.9),(.1,.4,.15),hat,(0,-14,0),bev=.05,jit=.02); [H.tube([(0,.26*s,1.86),(.0,.33*s,1.7),(.02,.33*s,1.52)],[.08,.1,.05],hat,seg=8,jit=.02) for s in(1,-1)]; H.stump((0,0,1.44),.11,(180,0,0))
        arm(1,ct,red,.115,wh,sh=.36,z=1.24,hx=.42,hy=.36,hz=.9); arm(-1,ct,red,.115,wh,sh=.36,z=1.24,hx=.42,hy=.36,hz=.9)
    if n==4:   # машинист: только портрет
        ct=mat('#2f3444',0,0,'cloth',light='#6a7390'); lt=mat('#5b3520',0,0,'cloth',light='#96603a')
        T=Part('torso',(0,0,.8)); T.lathe((0,0,.8),[(0,0),(.44,0),(.46,.4),(.4,.62),(.24,.76),(0,.8)],ct,sc=(.86,1.05,1),seg=24,jit=.02); T.torus((0,0,1.5),.22,.1,red,seg=20,jit=.02); [T.ball((.39,.1*s,1.1),.03,br,seg=8) for s in(1,-1)]
        H=Part('head',(0,0,1.56)); face(H,(.04,1.8),(.24,.22,.25),SKF,ez=1.85,ey=.086,f=1.3,eye=.98,iris='#5a4a3a',nose='big',ns=.95,red='#c86a54',lips='#a8584a',lw=.8,brow='#3a3030',bt=1.9,bl=.2,age=1,blush='#c86a54',bk=.4); [H.tube([(.26,.01*s,1.7),(.27,.13*s,1.69),(.2,.27*s,1.76)],[.05,.05,.008],mat('#4a3c38',0,0,'fur',light='#7f6a60'),seg=8) for s in(1,-1)]; pass
        H.lathe((0,0,1.95),[(.26,0),(.27,.08),(.3,.2),(.27,.27),(0,.29)],ct,seg=22); H.torus((0,0,1.98),.265,.03,lt,seg=24); H.plate([(.18,-.2),(.4,-.12),(.44,0),(.4,.12),(.18,.2)],0,.03,blk,(0,0,1.96),(0,6,0)); [(H.torus((.27,.1*s,2.07),.075,.022,br,(0,72,14*s),seg=16,s2=6),H.ball((.26,.1*s,2.07),.06,mat('#7fc4f0',.2,.25,light='#e0f6ff'),seg=12)) for s in(1,-1)]
    PORT[0]=dict(at=(.04,0,(1.68,1.5,1.2,1.7)[n-1]),**{'from':(2.7,1.5 if n==1 else -1.35,(1.95,1.75,1.42,1.95)[n-1])},rim=(.35,.6,1.0)); build(f'folk{n}',1024,(1.0,.96,.78,1.0)[n-1],dec=.7)
def folk1(): folk(1)
def folk2(): folk(2)
def folk3(): folk(3)
def folk4(): folk(4)
def pine(P,h,r,lay,g1,g2,wd):   # нарядная ель: лапы кольцами, снег пластами
    P.cyl((0,0,h*.06),r*.11,h*.16,wd,seg=12,jit=.03)
    for k in range(lay):
        t=k/(lay-1); z=h*(.09+.76*t); q=r*(1-t*.86); n=max(8,int(17*(1-t*.5))); P.lathe((0,0,z),[(0,h*.17),(q*.34,h*.1),(q*.78,.02),(0,.0)],g2,seg=n*2,jit=.05)
        for i in range(n):
            a=2*math.pi*(i+.5*(k%2))/n; ca,sa=math.cos(a),math.sin(a); d=random.uniform(.92,1.08); P.tube([(.2*q*ca,.2*q*sa,z+h*.075),(.66*q*ca*d,.66*q*sa*d,z+.12),(1.0*q*ca*d,1.0*q*sa*d,z+.02),(1.1*q*ca*d,1.1*q*sa*d,z+.1)],[.12*q+.05,.14*q+.05,.08*q+.03,.01],g1 if i%2 else g2,seg=6,sub=2)
            if random.random()<.42: P.ball((.7*q*ca*d,.7*q*sa*d,z+.2+.04*q),(.2*q,.12*q+.03,.07),SN(),rot=(0,10,math.degrees(a)),seg=8,jit=.03)
def vill():   # посёлок у путей: покосившиеся избы, ель, рубильник, колодец
    reset(); CALM[0]=.5; wd=mat('#3d2c26',0,0,'wood',k=.4,light='#6f5142'); wl=mat('#5f4534',0,0,'wood',k=.4,light='#98704f'); blu=mat('#3c6470',0,0,'wood',k=.4,light='#79a5a8'); gn=mat('#46603c',0,0,'wood',k=.4,light='#86a06c'); rd=mat('#7a2433',0,0,'wood',k=.4,light='#b85a50'); st=mat('#55586e',0,0,'paint',light='#8f94b0'); ir=mat('#33323c',1,0,'rust'); br=mat('#c08a34',1); gl=mat('#ffb95a',0,.9,light='#ffe9b0'); dkw=mat('#1c2438',.3,0,light='#3c4c70'); g1=mat('#17362e',0,0,'fur',light='#4f8a62'); g2=mat('#122a28',0,0,'fur',light='#35664e'); blk=mat('#19171e'); cr=mat('#d8c8a4',0,0,'paint'); tin=mat('#59606e',1,0,'rust',k=.6)
    def win(P,x,y,z,lit,fr,w=.95,h=1.0):
        P.box((x,y,z),(w,.12,h),gl if lit else dkw,bev=.02); [P.box((x+w*.54*s,y-.05,z),(.13,.16,h+.24),fr,bev=.02) for s in(1,-1)]; [P.box((x,y-.05,z+h*.56*s),(w+.4,.18,.13),fr,bev=.02) for s in(1,-1)]; P.box((x,y-.07,z),(.06,.08,h),fr,bev=0); P.box((x,y-.07,z+.12),(w,.08,.06),fr,bev=0)
        [P.plate([(0,0),(.32,-.04),(.32,h*.9),(0,h)],0,.05,fr,(x+w*.62*s,y-.1,z-h/2),(90,0,0 if s>0 else 180),bev=.01) if 0 else P.box((x+(w*.62+.2)*s,y-.03,z),(.34,.07,h*1.02),fr,(0,0,14*s),bev=.015) for s in(1,-1)]
        P.lathe((x,y-.05,z+h*.64),[(.0,0),(w*.62,0),(w*.4,.16),(.12,.24),(0,.4)],fr,seg=12,sc=(1,.12,1)); P.ball((x,y-.12,z-h*.52),(w*.62,.12,.07),SN(),seg=9,jit=.03)
    def izba(n,W,D,H,c,fr,lits,lean=0,porch=1,chim=1,patch=0):
        P=Part(n,(0,0,0)); k=int(H/.34)
        for i in range(k): P.cyl((0,-D/2,.2+i*.34),.19,W+.5,c if i%2 else wd,(0,90,random.uniform(-.7,.7)),seg=9,jit=.012); [P.cyl((W/2*s,0,.36+i*.34),.19,D+.5,wd if i%2 else c,(90,random.uniform(-.7,.7),0),seg=9) for s in(1,-1)]
        P.box((0,.1,H/2),(W-.1,D-.1,H),wd,bev=.02); rh=W*.36; P.plate([(-W/2-.35,0),(W/2+.35,0),(0,rh+.15)],0,D+.3,c,(0,D/2+.15,H-.02),(90,0,0),.03); [P.box((0,-D/2-.2,H+.1+j*.3),(W*(1-j*.3/(rh+.15)),.05,.06),wd,bev=.01) for j in range(int(rh/.3))]
        a=math.degrees(math.atan2(rh,W/2)); L=math.hypot(W/2,rh)+.55
        for s in(1,-1):
            P.box((s*(W/4+.12),0,H+rh/2+.02),(L,D+1.1,.14),tin if patch else wl,(0,s*a,0),bev=.03); P.box((s*(W/4+.1),.05,H+rh/2+.2),(L-.12,D+.9,.24),SN(),(0,s*a,0),bev=.11,jit=.1,js=1.1); P.box((s*(W/4+.14),-D/2-.55,H+rh/2-.02),(L,.09,.24),fr,(0,s*a,0),bev=.02)
            [P.lathe((s*(W/2+.4-j*.42),-D/2-.58,H-.32+j*.42*rh/(W/2)),[(.05,0),(0,-.28-.1*(j%2))],mat('#9fb8dc',0,.12,light='#e4f0ff'),seg=6) for j in range(1,7)]
        P.box((0,-D/2-.62,H+rh+.2),(.12,.12,.5),fr,bev=.02); win(P,0,-D/2-.24,H+rh*.38,lits[0],fr,.6,.6)
        xs=(-W*.3,W*.3) if porch else (-W*.32,0,W*.32); [win(P,x,-D/2-.2,H*.52,lits[1+i],fr) for i,x in enumerate(xs)]
        if porch: P.box((0,-D/2-.2,1.05),(1.0,.16,2.0),fr,bev=.03); [P.box((0,-D/2-.3,.5+j*.55),(.84,.05,.06),wd,bev=.01) for j in range(3)]; P.ball((.36,-D/2-.34,1.0),.05,br,seg=8); P.box((0,-D/2-.75,.14),(1.9,1.3,.28),wl,bev=.04); P.box((0,-D/2-1.5,.07),(1.5,.4,.14),wl,bev=.03); [P.tube([(.82*s,-D/2-1.25,.2),(.82*s,-D/2-1.25,2.35)],.07,wl,seg=8,sub=1) for s in(1,-1)]; P.box((0,-D/2-.8,2.45),(2.1,1.5,.1),wl,(12,0,0),bev=.02); P.box((0,-D/2-.8,2.56),(2.0,1.4,.14),SN(),(12,0,0),bev=.06,jit=.05); P.torus((0,-D/2-.33,1.55),.24,.075,g1,(90,0,0),seg=16,jit=.03,js=9); P.ball((0,-D/2-.42,1.36),.07,rd,seg=8)
        if chim: P.box((W*.24,.6,H+rh+.2),(.7,.7,1.7),mat('#6b3a34',0,0,'brick'),bev=.05); P.box((W*.24,.6,H+rh+1.05),(.86,.86,.14),st,bev=.03); snowcap(P,(W*.24,.6,H+rh+1.12),(.8,.8,0),h=.1)
        for x in(-W/2-.2,W/2+.2,-W*.2): P.ball((x,-D/2-.4,.12),(1.0,.55,.3),SN(),seg=12,jit=.12,js=1.6)
        return P
    P=izba('izba1',6.4,4.4,2.75,blu,cr,(1,1,1)); [P.cyl((3.9,-1.6+j*.36,.2+.0*j),.16,1.3,wl,(0,90,0),seg=9) for j in range(4)]; [P.cyl((3.9,-1.4+j*.36,.48),.16,1.3,wd,(0,90,0),seg=9) for j in range(3)]; snowcap(P,(3.9,-1.05,.62),(1.2,1.0,0),h=.1)
    P=izba('izba2',5.2,4.2,2.4,gn,rd,(0,1,0),patch=1); P.box((-1.0,-2.95,3.35),(1.2,.06,.5),wl,(0,-34,4),bev=.02)
    P=izba('izba3',7.2,4.6,3.1,wl,blu,(1,0,1,1),porch=0); P.box((0,-2.75,3.0),(3.2,.12,.6),rd,bev=.04); [P.box((-1.25+i*.5,-2.84,3.0),(.28,.05,.32),cr,bev=.02) for i in range(6)]
    P=Part('hut',(0,0,0)); P.box((0,0,1.0),(2.6,2.0,2.0),wd,bev=.03); [P.box((-1.15+i*.33,-1.03,1.0),(.29,.08,1.95),wl if i%2 else wd,(0,random.uniform(-2,2),0),bev=.02) for i in range(8)]; P.box((0,-.05,2.2),(3.2,2.7,.12),tin,(9,0,3),bev=.02); P.box((0,-.05,2.34),(3.1,2.6,.2),SN(),(9,0,3),bev=.08,jit=.07); P.box((.5,-1.1,.9),(.8,.08,1.6),rd,bev=.02); P.box((-.75,-1.1,1.35),(.5,.08,.4),gl,bev=.02)
    P=Part('well',(0,0,0)); [P.box((0,.62*s,.16+i*.24),(1.55,.2,.22),wl if i%2 else wd,bev=.04) for i in range(4) for s in(1,-1)]; [P.box((.66*s,0,.2+i*.24),(.2,1.4,.22),wd if i%2 else wl,bev=.04) for i in range(4) for s in(1,-1)]; P.box((0,0,.75),(1.1,1.0,.05),blk,bev=0); [P.box((.72*s,0,1.45),(.14,.14,1.6),wl,bev=.02) for s in(1,-1)]; P.cyl((0,0,1.7),.12,1.5,wl,(0,90,0),seg=12); P.torus((0,0,1.7),.13,.03,ir,(0,90,0),seg=12); P.tube([(.1,0,1.6),(.1,0,1.12)],.02,cr,seg=5,sub=1); P.lathe((.1,0,.86),[(.12,0),(.17,.26),(.14,.26),(0,.03)],ir,seg=14); P.torus((.95,0,1.7),.22,.035,ir,(0,90,0),seg=16); [P.box((0,.5*s,2.42),(2.0,1.15,.09),wl,(-36*s,0,0),bev=.02) for s in(1,-1)]; [P.box((0,.48*s,2.54),(1.9,1.05,.14),SN(),(-36*s,0,0),bev=.06,jit=.05) for s in(1,-1)]
    P=Part('fence',(0,0,0)); [P.plate([(-.09,0),(.09,0),(.09,.95),(0,1.12),(-.09,.95)],0,.07,(wl,wd,gn)[i%3],(-1.86+i*.31,0,0),(90,random.uniform(-7,7),0),bev=.01) for i in range(13) if i!=7]; [P.box((0,.07,z),(4.0,.07,.1),wd,(0,random.uniform(-1,1),0),bev=.01) for z in(.36,.8)]; [P.cyl((x,.1,.65),.08,1.3,wl,seg=8) for x in(-1.95,1.95)]; P.ball((0,-.1,.02),(2.2,.4,.2),SN(),seg=12,jit=.1,js=1.5); [P.ball((x,.1,1.34),(.14,.14,.08),SN(),seg=8) for x in(-1.95,1.95)]
    P=Part('elka',(0,0,0)); pine(P,10.5,3.5,8,g1,g2,wd); P.cyl((0,0,.18),1.7,.36,wl,seg=8,bev=.06); [P.box((1.62*math.cos(a),1.62*math.sin(a),.42),(.2,1.1,.16),rd,(0,0,math.degrees(a)),bev=.03) for a in [k*math.pi/4 for k in range(8)]]; P.ball((0,0,.4),(1.75,1.75,.16),SN(),seg=18,jit=.06)
    # гирлянда: каждый виток отдельно, зажигаются снизу вверх
    C=('#ff4a3a','#ffc23d','#5affa0','#5ab8ff','#ff7ad0')
    for k in range(6):
        Q=Part(f'gar{k}',(0,0,0)); t0=.02+k*.155; n=22-k*3
        def pt(u,o=.1): t=t0+.155*u; q=3.5*(1-t*.9)+o; a=u*2*math.pi+k*.9; return (q*math.cos(a),q*math.sin(a),10.5*(.09+.76*t)+.34-.12*math.sin(u*math.pi*n/2)**2)
        Q.tube([pt(i/(n)) for i in range(n+1)],.028,mat('#2a3a30'),seg=5,sub=2)
        for i in range(n): p=pt((i+.5)/n,.16); Q.ball((p[0],p[1],p[2]-.1),(.13,.13,.17),mat(C[(i+k)%5],0,1),seg=9); Q.cyl((p[0],p[1],p[2]+.05),.06,.1,br,seg=7)
    P=Part('toys',(0,0,0))
    for k in range(6):
        t=.05+k*.15; q=3.5*(1-t*.88); n=9-k
        for i in range(n): a=2*math.pi*(i+.37*k)/n; x,y,z=q*math.cos(a),q*math.sin(a),10.5*(.09+.76*t)-.1; P.ball((x,y,z),.24-.012*k,(mat('#b3202c',0,.12,light='#ff8a70'),br,mat('#3f7fb0',0,.12,light='#a8dcff'),mat('#7a3a9a',0,.12,light='#d8a0f0'))[(i+k)%4],seg=14); P.cyl((x,y,z+.25),.06,.08,br,seg=8)
    P=Part('zvezda',(0,0,0)); P.plate([(.95*math.cos(a)*(1 if i%2==0 else .42),.95*math.sin(a)*(1 if i%2==0 else .42)) for i,a in enumerate([math.pi/2+k*math.pi/5 for k in range(10)])],-.09,.18,mat('#ffcf4a',0,1,light='#fff6c0'),(0,0,0),(90,0,0),bev=.05); P.lathe((0,0,-1.0),[(.2,0),(.16,.3),(.08,.5),(0,.52)],br,seg=14); P.ball((0,0,0),(.26,.2,.26),mat('#fff0b0',0,1),seg=12)
    P=Part('rub',(0,0,0)); [P.box((.5*s,.12,.85),(.12,.12,1.7),wl,bev=.02) for s in(1,-1)]; P.box((0,0,1.2),(1.1,.26,.95),ir,bev=.05); P.box((0,-.15,1.2),(.9,.05,.75),mat('#7a5a2a',1),bev=.02); [P.box((.2*s,-.22,1.42),(.12,.12,.16),br,bev=.02) for s in(1,-1)]; [P.box((.2*s,-.22,.96),(.12,.12,.12),br,bev=.02) for s in(1,-1)]; P.ball((.42,-.18,1.52),.06,mat('#ff4a3a',0,1),seg=9); P.box((0,0,1.75),(1.3,.5,.08),ir,(8,0,0),bev=.02); P.box((0,0,1.84),(1.25,.46,.11),SN(),(8,0,0),bev=.05); P.tube([(-.4,.1,.8),(-.8,.2,.3),(-1.5,.4,.06),(-2.4,.5,.04)],.05,blk,seg=6); P.lathe((0,-.18,1.25),[(.0,0),(.1,0),(0,.22)],mat('#ffc23d',0,1),(90,0,0),seg=3)
    P=Part('ruch',(0,-.24,.96)); [P.box((.2*s,-.26,1.2),(.06,.05,.52),br,bev=.01) for s in(1,-1)]; P.cyl((0,-.3,1.46),.055,.6,mat('#a3172b'),(0,90,0),seg=10)
    P=Part('zharo',(0,0,0)); P.lathe((0,0,.42),[(.26,0),(.5,.34),(.54,.62),(.46,.62),(.4,.36),(0,.12)],ir,seg=16); [P.tube([(.3*math.cos(a),.3*math.sin(a),.5),(.5*math.cos(a),.5*math.sin(a),0)],.045,ir,seg=6,sub=1) for a in(0,2.1,4.2)]; P.ball((0,0,.86),(.4,.4,.16),mat('#ff6a1f',0,1,light='#ffe08a'),seg=12,jit=.08,js=5); [P.cyl((0,0,.98),.06,.7,wd,(75,0,k*60),seg=7) for k in range(3)]; P.torus((0,0,1.02),.53,.035,ir,seg=20)
    P=Part('stol',(0,0,0)); P.box((0,0,2.9),(.17,.17,5.8),wl,bev=.03); P.box((0,0,5.2),(1.9,.12,.14),wl,bev=.02); [P.cyl((x,0,5.38),.07,.2,cr,seg=9) for x in(-.8,0,.8)]; P.tube([(0,-.05,4.4),(0,-.6,4.75),(0,-1.1,4.6)],.05,ir,seg=7); P.lathe((0,-1.1,4.3),[(.42,0),(.14,.2),(.08,.32),(0,.33)],ir,seg=16); P.ball((0,-1.1,4.28),.17,gl,seg=12); snowcap(P,(0,0,5.8),(.2,.2,0),h=.08); P.ball((0,0,.05),(.6,.6,.2),SN(),seg=10,jit=.08)
    P=Part('ukaz',(0,0,0)); P.box((0,0,1.0),(.14,.14,2.0),wl,(0,3,0),bev=.02); P.plate([(-1.0,-.24),(.9,-.24),(1.15,0),(.9,.24),(-1.0,.24)],0,.09,wl,(0,-.08,1.7),(90,-4,0),bev=.02); P.ball((0,0,2.05),(.3,.2,.08),SN(),seg=9); P.ball((-.05,-.02,1.98),(.9,.1,.07),SN(),seg=10,jit=.03)
    P=Part('sanki',(0,0,0)); [P.tube([(-.75,.26*s,.08),(.5,.26*s,.08),(.85,.26*s,.24),(.85,.26*s,.44)],.03,rd,seg=6) for s in(1,-1)]; [P.box((x,0,.3),(.2,.66,.05),wl,bev=.01) for x in(-.6,-.33,-.06,.21,.48)]; [P.box((x,.26*s,.19),(.05,.05,.2),rd,bev=0) for x in(-.5,.35) for s in(1,-1)]; P.tube([(.85,.26,.44),(1.3,0,.1),(.85,-.26,.44)],.018,cr,seg=5)
    P=Part('drova',(0,0,0)); [P.cyl((0,-.8+.32*i+.16*(j%2),.17+j*.28),.155,1.2,(wl,wd)[(i+j)%2],(0,90,0),seg=9,jit=.012) for j in range(4) for i in range(6-j%2)]; [P.box((.0,1.05*s,.7),(1.0,.08,1.4),wl,bev=.02) for s in(1,-1)]; P.box((0,0,1.36),(1.3,2.2,.18),SN(),bev=.08,jit=.07)
    # три ноши для ёлки
    P=Part('nosha1',(0,0,0)); P.box((0,0,.26),(.8,.6,.5),wl,bev=.04); [P.box((0,-.31,.12+j*.17),(.82,.03,.13),wd,bev=.01) for j in range(3)]; [P.torus((-.2+.2*i,0,.56),.17,.03,mat('#2a3a30'),(20*i,30,0),seg=16) for i in range(3)]; [P.ball((-.32+.13*i,.2*math.sin(i*2.1),.6+.06*(i%2)),.075,mat(C[i%5],0,1),seg=9) for i in range(6)]
    P=Part('nosha2',(0,0,0)); P.box((0,0,.24),(.84,.62,.46),rd,bev=.05); [P.ball((-.26+.26*(i%3),-.13+.26*(i//3),.54),.15,(mat('#b3202c',0,.15,light='#ff8a70'),br,mat('#3f7fb0',0,.15,light='#a8dcff'))[(i*2+i//3)%3],seg=14) for i in range(6)]; [P.box((.42*s,0,.24),(.05,.66,.5),br,bev=.01) for s in(1,-1)]
    P=Part('nosha3',(0,0,0)); P.plate([(.5*math.cos(a)*(1 if i%2==0 else .42),.5*math.sin(a)*(1 if i%2==0 else .42)) for i,a in enumerate([math.pi/2+k*math.pi/5 for k in range(10)])],-.07,.14,mat('#ffcf4a',0,1,light='#fff6c0'),(0,0,.55),(72,0,0),bev=.035); P.box((0,.08,.1),(.7,.5,.2),wl,bev=.03)
    build('vill',2048)
def yard():   # двор мастерской у путей: сарай с горном, мёртвый паровоз, кран, склад железа
    reset(); CALM[0]=.5; bk=mat('#5a3230',0,0,'brick'); ir=mat('#33323c',1,0,'rust'); irl=mat('#5c5a66',1,0,'rust',k=.7); rs=mat('#6b3a24',1,0,'rust',k=.8,light='#b8683a'); br=mat('#c08a34',1); wd=mat('#40291c',0,0,'wood',k=.5,light='#7a5538'); wl=mat('#6b4426',0,0,'wood',k=.5,light='#a5764a'); st=mat('#5c6072'); gl=mat('#ffb95a',0,.9,light='#ffe9b0'); hot=mat('#ff6a1f',0,1,light='#ffe08a'); blk=mat('#19171e'); tin=mat('#4a5260',1,0,'rust',k=.6); teal=mat('#23595c',0,0,'rust',k=.6,light='#4f9a98'); yl=mat('#b98a2a',0,0,'rust',k=.6,light='#f0c860'); cp=mat('#a8562c',1,light='#ffb27a'); wh=mat('#e8dfc8')
    P=Part('sarai',(0,0,0)); P.box((0,1.9,2.1),(9.6,.5,4.2),bk,bev=.04); [P.box((4.65*s,.1,2.1),(.5,3.9,4.2),bk,bev=.04) for s in(1,-1)]; P.box((0,.1,.06),(9.2,3.8,.12),st,bev=.02)
    [P.box((x,-1.8,2.1),(.34,.34,4.2),ir,bev=.03) for x in(-4.65,-1.5,1.5,4.65)]; P.box((0,-1.8,4.1),(9.7,.4,.5),ir,bev=.04); [P.ball((-4.4+i*.8,-2.02,4.1),.06,br,seg=7) for i in range(12)]
    P.box((0,.1,4.75),(10.4,5.0,.16),tin,(8,0,0),bev=.03); [P.box((-4.9+i*.7,.1,4.86),(.08,5.0,.08),tin,(8,0,0),bev=.01) for i in range(15)]; P.box((0,.25,4.97),(10.2,4.6,.24),SN(),(8,0,0),bev=.1,jit=.09,js=1.1)
    P.box((-3.0,1.5,1.0),(1.9,.9,2.0),bk,bev=.06); P.box((-3.0,1.04,1.0),(1.1,.1,.9),hot,bev=.04); P.torus((-3.0,1.02,1.05),.62,.1,ir,(90,0,0),arc=.5,seg=20); P.box((-3.0,1.5,3.2),(1.0,.7,2.6),bk,bev=.05); P.box((-3.0,1.7,5.7),(.9,.8,2.4),bk,bev=.05); P.box((-3.0,1.7,6.9),(1.1,1.0,.18),st,bev=.04)
    P.box((2.6,1.35,1.0),(3.2,.9,.14),wl,bev=.03); [P.box((2.6+1.4*s,1.35,.5),(.16,.7,1.0),wd,bev=.02) for s in(1,-1)]; P.box((2.6,1.62,2.3),(3.2,.08,1.5),wd,bev=.02); [P.tube([(1.4+i*.42,1.55,2.8),(1.4+i*.42,1.55,2.1)],[.035,.06],(br,irl,rs)[i%3],seg=6,sub=1) for i in range(7)]; P.cyl((1.7,1.3,1.25),.2,.36,rs,seg=12); P.torus((2.9,1.25,1.2),.24,.07,br,(70,0,0),seg=16); P.box((3.6,1.3,1.22),(.4,.3,.3),irl,bev=.05)
    P.box((-.4,.9,.35),(.5,.5,.7),wd,bev=.04); P.box((-.4,.9,.85),(.8,.28,.2),irl,bev=.05); P.box((-.4,.9,.72),(.4,.24,.16),irl,bev=.03); [P.lathe((x,-1.6,3.5),[(.36,0),(.12,.2),(.05,.4),(0,.41)],ir,seg=14) for x in(-3.0,0,3.0)]; [P.ball((x,-1.6,3.48),.15,gl,seg=10) for x in(-3.0,0,3.0)]
    P=Part('mertv',(0,0,0)); P.cyl((.6,0,1.55),1.0,4.6,rs,(0,90,0),seg=26,jit=.02); [P.torus((x,0,1.55),1.02,.07,ir,(0,90,0),seg=28) for x in(-1.4,-.1,1.2,2.5)]; P.cyl((2.98,0,1.55),.92,.2,ir,(0,90,0),seg=24); P.cyl((3.1,0,1.55),.7,.1,blk,(0,90,0),seg=20); P.lathe((2.0,0,2.45),[(.3,0),(.26,.7),(.46,1.05),(.4,1.05),(0,.4)],ir,(0,8,0),seg=16); P.lathe((.5,0,2.5),[(.36,0),(.36,.3),(.2,.5),(0,.52)],cp,seg=16)
    P.box((-2.7,0,1.7),(1.7,2.0,2.4),teal,bev=.07); P.box((-2.7,0,3.0),(2.2,2.4,.16),ir,(0,-5,0),bev=.05); P.box((-2.7,0,3.14),(2.1,2.3,.2),SN(),(0,-5,0),bev=.09,jit=.07); P.box((-2.7,-1.03,2.1),(.9,.06,.8),blk,bev=.02); [P.box((-2.7+.5*s,-1.05,2.1),(.1,.08,.95),br,bev=.01) for s in(1,-1)]
    P.box((0,0,.55),(6.4,1.7,.22),ir,bev=.04); [(P.torus((x,-1.0,.62),.5,.09,ir,(90,0,0),seg=24),P.cyl((x,-1.0,.62),.14,.16,br,(90,0,0),seg=12),[P.box((x,-1.0,.62),(.95,.06,.08),ir,(0,b,0),bev=0) for b in(0,45,90,135)]) for x in(-2.5,-1.1,.3)]; P.torus((2.4,-1.9,.12),.5,.09,ir,(4,0,0),seg=24); P.box((2.4,-1.9,.12),(.95,.08,.07),ir,(4,0,20),bev=0); P.box((2.4,-1.9,.12),(.95,.08,.07),ir,(4,0,110),bev=0)
    [P.ball((x,.1,2.58),(.6,.55,.12),SN(),seg=10,jit=.05) for x in(-.7,1.3)]; [P.box((-3.4+i*.95,0,.1),(.28,2.6,.18),wd,bev=.03) for i in range(8)]; P.box((.6,-1.02,1.7),(1.1,.04,.5),blk,(0,3,0),bev=.02); [P.ball((x,-1.0,.05),(.9,.5,.24),SN(),seg=10,jit=.1) for x in(-3.4,3.2)]
    P=Part('kran',(0,0,0)); P.box((0,0,.2),(1.8,1.8,.4),st,bev=.06); [P.tube([(.55*a,.55*b,.4),(.22*a,.22*b,5.6)],.07,yl,seg=7,sub=1) for a in(1,-1) for b in(1,-1)]
    for j in range(6): z=.7+j*.85; w=.52-.055*j; w2=w-.055; [P.tube([(w*s,-w,z),(-w2*s,-w2,z+.85)],.035,yl,seg=5,sub=1) for s in(1,)]; [P.tube([(-w,w*s,z),(-w2,-w2*s,z+.85)],.035,yl,seg=5,sub=1) for s in(1,)]
    P.box((0,0,5.75),(.9,.9,.3),ir,bev=.05); [P.tube([(-1.4,.16*s,5.95),(4.4,.16*s,6.35)],.06,yl,seg=6,sub=1) for s in(1,-1)]; [P.tube([(-1.2+i*.8,.16*(-1)**i,5.97+i*.055),(-.4+i*.8,-.16*(-1)**i,6.02+i*.055)],.03,yl,seg=5,sub=1) for i in range(7)]; P.box((-1.5,0,5.7),(.8,.7,.7),ir,bev=.07); P.tube([(4.1,0,6.3),(4.1,0,3.6)],.025,blk,seg=5,sub=1); P.box((4.1,0,3.5),(.24,.16,.3),yl,bev=.04); P.torus((4.1,0,3.2),.16,.05,ir,(90,0,0),seg=16,arc=.75); P.torus((0,0,6.3),.3,.05,ir,(90,0,0),seg=14); snowcap(P,(-1.5,0,6.05),(.7,.6,0),h=.08)
    P=Part('grud',(0,0,0)); random.seed(5); P.ball((0,0,.1),(2.0,1.3,.75),rs,seg=16,jit=.3)
    for i in range(34):
        a=random.uniform(0,6.28); r=random.random(); x,y,z=1.75*r*math.cos(a),1.1*r*math.sin(a),.95-.75*r; c=(rs,ir,irl,br)[i%4]; q=i%5
        if q==0: P.torus((x,y,z),.26,.07,c,(random.uniform(0,90),random.uniform(0,90),0),seg=16)
        elif q==1: P.tube([(x,y,z),(x+random.uniform(-.7,.7),y+random.uniform(-.5,.5),z+.35)],.07,c,seg=8,sub=1)
        elif q==2: P.box((x,y,z),(.6,.4,.06),c,(random.uniform(-50,50),random.uniform(-50,50),random.uniform(0,90)),bev=.02)
        elif q==3: P.cyl((x,y,z),.17,.3,c,(random.uniform(0,90),random.uniform(0,90),0),seg=12)
        else: P.torus((x,y,z),.2,.05,c,(random.uniform(0,90),0,0),seg=10); [P.box((x+.24*math.cos(k*.785),y+.24*math.sin(k*.785),z),(.09,.09,.07),c,bev=.01) for k in range(8)]
    P.ball((-.5,.4,.75),(.9,.5,.16),SN(),seg=12,jit=.08)
    P=Part('bak',(0,0,0)); [P.tube([(.85*a,.85*b,0),(.6*a,.6*b,2.6)],.09,wd,seg=7,sub=1) for a in(1,-1) for b in(1,-1)]; [P.tube([(.8*a,-.8,.4),(-.65*a,-.65,2.2)],.05,wd,seg=6,sub=1) for a in(1,-1)]; P.cyl((0,0,3.6),1.15,2.0,wl,seg=20); [P.torus((0,0,z),1.17,.045,ir,seg=28) for z in(2.8,3.6,4.4)]; P.lathe((0,0,4.6),[(1.35,0),(.5,.6),(0,.85)],tin,seg=20); P.lathe((0,0,4.68),[(1.25,0),(.5,.6),(0,.9)],SN(),seg=20,jit=.06); P.tube([(0,-1.1,2.9),(0,-1.7,2.85),(0,-1.8,2.3)],.09,ir,seg=8)
    P=Part('zabor',(0,0,0)); [P.box((-1.85+i*.41,0,1.1),(.38,.05,2.2),(tin,rs,tin,irl)[i%4],(0,random.uniform(-1.5,1.5),0),bev=.01) for i in range(10)]; [P.box((0,.07,z),(4.1,.08,.1),wd,bev=.01) for z in(.5,1.7)]; P.box((0,0,2.24),(4.1,.12,.1),SN(),bev=.04,jit=.03); P.ball((0,-.1,.02),(2.2,.5,.24),SN(),seg=12,jit=.1,js=1.5)
    P=Part('kol',(0,0,0)); [(P.torus((0,0,.12+i*.2),.52-.02*i,.09,(ir,rs)[i%2],seg=24),P.cyl((0,0,.12+i*.2),.15,.18,br,seg=12)) for i in range(4)]; P.ball((0,0,.92),(.5,.5,.09),SN(),seg=12,jit=.04)
    P=Part('bochki',(0,0,0)); [(P.cyl((x,y,.5),.36,1.0,c,seg=18),[P.torus((x,y,z),.37,.03,ir,seg=20) for z in(.2,.5,.8)]) for x,y,c in((-.4,.1,teal),(.42,.2,rs),(.05,-.55,yl))]; P.ball((-.4,.1,1.02),(.33,.33,.07),SN(),seg=10)
    # детали
    P=Part('vent',(0,0,.0)); P.torus((0,0,.45),.36,.06,mat('#b3202c',0,0,'rust',light='#ff6a50'),(76,0,0),seg=28); [P.box((0,0,.45),(.7,.055,.07),mat('#b3202c',0,0,'rust',light='#ff6a50'),(76,k*60,0),bev=.015) for k in range(3)]; P.cyl((0,.05,.42),.1,.24,br,(76,0,0),seg=14); P.cyl((0,.12,.3),.14,.16,br,(76,0,0),seg=8)
    P=Part('truba',(0,0,0)); P.tube([(-.55,0,.2),(-.2,0,.2),(.1,0,.32),(.22,0,.62),(.22,0,.8)],.13,cp,seg=14,sub=4); P.torus((-.56,0,.2),.15,.05,br,(0,90,0),seg=18); P.torus((.22,0,.82),.15,.05,br,seg=18); [P.ball((-.56,.15*math.cos(a),.2+.15*math.sin(a)),.03,ir,seg=6) for a in [k*1.047 for k in range(6)]]
    P=Part('manom',(0,0,0)); P.cyl((0,0,.48),.32,.2,br,(82,0,0),seg=26); P.cyl((0,-.1,.49),.26,.04,wh,(82,0,0),seg=24); [P.box((.2*math.cos(a),-.135,.49+.2*math.sin(a)),(.05,.02,.025),blk,(0,-math.degrees(a),0),bev=0) for a in [k*math.pi/6-.5 for k in range(9)]]; P.box((.07,-.14,.55),(.2,.02,.03),mat('#d0202c',0,.2),(0,-40,0),bev=0); P.cyl((0,.02,.1),.08,.2,br,seg=12); P.cyl((0,.02,.02),.13,.06,br,seg=6); P.torus((0,-.09,.48),.3,.035,ir,(82,0,0),seg=26)
    build('yard',2048)
def rel8():   # награды на поезд, лебёдка, кадка снега, комета, груда на платформе
    reset(); CALM[0]=.55; br=mat('#c9963a',1,light='#ffe08a'); cp=mat('#a8562c',1,light='#ffb27a'); ir=mat('#33323c',1,0,'rust'); gd=mat('#d8a82a',1,light='#fff0a0'); hot=mat('#ff5a1f',0,1,light='#ffd977'); ic=mat('#7fc4f0',0,.35,light='#e8fbff'); red=mat('#a3172b',0,0,'cloth'); wd=mat('#5b3520',0,0,'wood',light='#96603a'); st=mat('#8b93a3',1); blk=mat('#19171e'); wh=mat('#ffcf4a',0,1,light='#fff6c0'); g1=mat('#17362e',0,0,'fur',light='#4f8a62')
    P=Part('r_heart',(0,0,0)); P.ball((0,-.0,.62),(.34,.26,.36),cp,seg=22); P.ball((.17,0,.82),(.22,.2,.2),cp,seg=18); P.ball((-.17,0,.82),(.22,.2,.2),cp,seg=18); P.lathe((0,0,.24),[(0,0),(.12,.12),(.27,.26),(.3,.38)],cp,seg=18,sc=(1,.78,1)); P.ball((0,-.2,.64),(.15,.1,.17),hot,seg=14); P.torus((0,-.25,.64),.16,.03,br,(90,0,0),seg=20); [P.box((0,-.28,.64),(.03,.03,.32),br,(0,a,0),bev=0) for a in(0,90)]; P.tube([(.14,0,.98),(.2,0,1.2),(.4,0,1.24)],[.08,.07,.06],br,seg=9); P.tube([(-.16,0,.98),(-.2,.02,1.16),(-.12,.05,1.3)],[.07,.06,.05],br,seg=9); P.torus((0,0,.64),.36,.028,br,seg=26,sc=(1,.78,1)); [P.ball((.36*math.cos(a),.28*math.sin(a),.64),.03,br,seg=6) for a in [k*.785 for k in range(8)]]; P.cyl((0,0,.1),.3,.12,ir,seg=18); [P.tube([(.2*s,0,.12),(.3*s,0,.4)],.035,ir,seg=6,sub=1) for s in(1,-1)]
    P=Part('r_star',(0,0,0)); P.plate([(.52*math.cos(a)*(1 if i%2==0 else .42),.52*math.sin(a)*(1 if i%2==0 else .42)) for i,a in enumerate([math.pi/2+k*math.pi/5 for k in range(10)])],-.08,.16,wh,(0,0,.78),(90,0,0),bev=.045); P.torus((0,0,.78),.56,.025,gd,(90,0,0),seg=30); P.ball((0,0,.78),(.15,.13,.15),mat('#fff6d0',0,1),seg=12); P.lathe((0,0,0),[(.24,0),(.24,.06),(.1,.12),(.07,.26),(0,.28)],gd,seg=18)
    P=Part('r_bell',(0,0,0)); [P.tube([(.42*s,0,0),(.42*s,0,.95),(0,0,1.2)],.045,ir,seg=7,sub=4) for s in(1,-1)]; P.lathe((0,0,.28),[(.38,0),(.36,.05),(.27,.18),(.23,.44),(.14,.58),(0,.62)],ic,seg=24); P.torus((0,0,.3),.37,.035,gd,seg=26); P.torus((0,0,.62),.245,.025,gd,seg=22); P.ball((0,0,.26),.085,gd,seg=12); P.torus((0,0,.98),.07,.025,gd,(90,0,0),seg=12); P.tufts((0,0,.02),.42,SN(),10,.05); [P.lathe((.36*math.cos(a),.36*math.sin(a),.28),[(.035,0),(0,-.18)],ic,seg=6) for a in [k*.9 for k in range(7)]]
    P=Part('r_hook',(0,0,0)); P.box((-.3,0,.42),(.5,.4,.36),gd,bev=.06); P.cyl((0,0,.42),.13,.44,gd,(0,90,0),seg=16); P.torus((.42,0,.42),.25,.085,gd,(90,0,0),seg=24,arc=.78); P.lathe((.46,0,.175),[(.085,0),(0,.24)],gd,(0,78,0),seg=10); [P.ball((-.5+.4*a,.2*b,.42+.12*c),.035,br,seg=7) for a in(0,1) for b in(1,-1) for c in(1,-1)]; [P.torus((-.6-.15*i,0,.42),.09,.028,gd,(90*(i%2),0,0),seg=14,sc=(1.3,1,1)) for i in range(3)]; P.cyl((-.2,0,.12),.24,.1,ir,seg=16); P.box((-.2,0,.2),(.14,.14,.14),ir,bev=.02)
    P=Part('leb',(0,0,0)); P.box((0,0,.08),(1.0,.9,.16),ir,bev=.03); [P.box((0,.38*s,.5),(.7,.08,.75),ir,bev=.03,taper=.6) for s in(1,-1)]; P.cyl((0,0,.6),.24,.66,wd,(90,0,0),seg=18); [P.torus((0,-.26+.075*i,.6),.255,.035,mat('#b8a070',0,0,'cloth'),(90,0,0),seg=18) for i in range(8)]; [P.torus((0,.42*s,.6),.3,.03,br,(90,0,0),seg=22) for s in(1,-1)]; [P.box((.32*math.cos(a),-.44,.6+.32*math.sin(a)),(.08,.05,.06),br,(0,-math.degrees(a),0),bev=0) for a in [k*.628 for k in range(10)]]
    P=Part('lebr',(0,-.5,.6)); P.box((0,-.52,.6),(.1,.07,.9),st,bev=.02); [P.cyl((0,-.66,.6+.42*s),.05,.28,red,(90,0,0),seg=10) for s in(1,-1)]; P.cyl((0,-.5,.6),.09,.14,br,(90,0,0),seg=12)
    P=Part('kadka',(0,0,0)); P.lathe((0,0,0),[(0,0),(.5,0),(.58,.55),(.5,.55),(0,.4)],wd,seg=16); [P.torus((0,0,z),r,.03,br,seg=22) for z,r in((.12,.52),(.44,.575))]; P.ball((0,0,.5),(.5,.5,.26),SN(),seg=16,jit=.05); [P.ball((x,y,.72),.12,SN(),seg=9) for x,y in((-.12,.05),(.14,-.05),(0,.16))]; P.tube([(.25,-.1,.55),(.4,-.2,1.05)],.03,wd,seg=6,sub=1)
    P=Part('snezh',(0,0,0)); P.ball((0,0,0),.2,SN(),seg=14,jit=.03,js=7)
    P=Part('kometa',(0,0,0)); P.ball((0,0,0),(.62,.58,.56),mat('#3a2028',0,0,'rust',k=1.2),seg=16,jit=.16,js=2.2); [P.ball((.4*math.cos(a)*math.cos(b),.4*math.sin(a)*math.cos(b),.4*math.sin(b)),.22,hot,seg=9,jit=.05) for a,b in((0,0),(1.5,.6),(3,-.5),(4.4,.4),(2.2,1.2),(5.4,-.9))]
    P=Part('oblom',(0,0,0)); P.box((0,0,0),(.9,.5,.06),cp,(14,8,0),bev=.02,jit=.06,js=4); [P.ball((-.36+.24*i,-.18,.04),.03,br,seg=6) for i in range(4)]
    build('rel8',1024)
TH={'rel8':dict(r_heart=['r_heart'],r_star=['r_star'],r_bell=['r_bell'],r_hook=['r_hook']),'yard':dict(vent=['vent'],truba=['truba'],manom=['manom']),'vill':dict(nosha1=['nosha1'],nosha2=['nosha2'],nosha3=['nosha3'])}
if __name__=='__main__':
    for k in sys.argv[1:] or ['finch','zep','fuse','folk1','folk2','folk3','rel8','vill','yard']: PORT[0]=None; THUMB[0]=TH.get(k); globals()[k]()
