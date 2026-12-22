# Детали поезда версии 6: борта, рамы, крыши, обстановка вагонов и знаки на крыше
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; import lib
FL=1.1
def rivets(P,pts,m,r=.022): [P.ball(p,r,m,seg=6) for p in pts]
def star(P,c,r,m,rot=(90,0,0),n=5,h=.03,k=.45): P.plate([((r if i%2==0 else r*k)*math.sin(math.pi*i/n),(r if i%2==0 else r*k)*math.cos(math.pi*i/n)) for i in range(2*n)],-h/2,h,m,c,rot,.004)
def flake(P,c,r,m):   # снежинка на борту
    for k in range(6):
        a=k*math.pi/3; d=(math.cos(a),math.sin(a)); f=lambda q,o=0:(c[0]+d[0]*q-d[1]*o,c[1],c[2]+d[1]*q+d[0]*o); P.tube([f(0),f(r)],[.02,.012],m,seg=5,sub=1); [P.tube([f(r*.55),f(r*.8,r*.22*s)],[.012,.008],m,seg=5,sub=1) for s in(1,-1)]
def lantern(P,c,m,s=1):   # кованый фонарик на кронштейне, смотрит по +y
    x,y,z=c; P.tube([(x,y,z+.1*s),(x,y+.12*s,z+.16*s),(x,y+.2*s,z+.08*s)],.016*s,m['br'],seg=6); y+=.2*s; P.lathe((x,y,z),[(0,.1*s),(.03*s,.085*s),(.085*s,.03*s),(.09*s,.015*s),(0,0)],m['br'],seg=8); P.lathe((x,y,z-.17*s),[(.055*s,.17*s),(.07*s,.1*s),(.045*s,0),(0,0)],m['wn'],seg=8); P.cyl((x,y,z-.18*s),.055*s,.03*s,m['br'],seg=8)
def panel_low(P,st,m,R):   # обвязка борта: филёнки, заклёпки, снежинка
    if st<2: return
    for x in(-.8,.8):
        [P.box((x,.095,z),(1.3,.022,.035),m['br'],bev=.008) for z in(FL+.24,FL+.76)]; [P.box((x+.635*s,.095,FL+.5),(.035,.022,.52),m['br'],bev=.008) for s in(1,-1)]
        if st==3: flake(P,(x,.092,FL+.5),.17,m['br'])
    rivets(P,[(-1.5+i*.375,.122,FL+.1) for i in range(9)],m['brd'])
def panel_top(P,st,m):
    if st<2: return
    P.box((0,.115,3.42),(1.1,.03,.24),m['rd'],bev=.012); [P.box((0,.13,3.42+.125*s),(1.12,.025,.025),m['br'],bev=.006) for s in(1,-1)]; [P.box((.56*s,.13,3.42),(.025,.025,.27),m['br'],bev=.006) for s in(1,-1)]; [P.box((x,.12,3.24),(.11,.05,.08),m['br'],bev=.015) for x in(-1.2,-.85,.85,1.2)]
    if st==3:
        [lantern(P,(1.43*s,.12,3.1),m,1.1) for s in(1,-1)]
        for s in(1,-1): P.tube([(1.24*s,-.02,3.12),(1.1*s,-.05,2.75),(1.2*s,-.03,2.35)],[.09,.12,.04],mat('#8f1f2a',0,0,'cloth'),seg=8,flat=.35); P.torus((1.18*s,-.04,2.5),.06,.014,m['br'],seg=10,s2=5)
def number(P,c,m,s=1,q=1): text(P,'13',c,.5*s,m,(90,0,0 if q<0 else 180),.04)   # «13» на борту
def wagon_more(F,W,T,m):
    br,brd,ir,irl,wd,wdd,red=[m[k] for k in('br','brd','ir','irl','wd','wdd','red')]
    for s in(1,-1):   # ходовая часть: рессоры, баллоны, ящики, тяги, подножки
        for x in(-3.6,3.6): [F.box((x,1.86*s,.74-.045*k),(1.3-.28*k,.12,.035),irl,bev=.01) for k in range(4)]; F.cyl((x,1.86*s,.6),.09,.2,brd,(90,0,0),seg=12)
        F.cyl((-1.5*s,1.5*s,.56),.24,1.7,red,(0,90,0),seg=18,bev=.07); [F.torus((-1.5*s+q,1.5*s,.56),.245,.022,br,(0,90,0),seg=18,s2=6) for q in(-.5,.5)]
        F.box((1.5*s,1.55*s,.56),(1.4,.55,.42),wdd,bev=.04); F.box((1.5*s,1.84*s,.6),(.2,.03,.12),br,bev=.01); F.tube([(-4.4,2.3*s,.8),(-2.0,2.3*s,.5),(2.0,2.3*s,.5),(4.4,2.3*s,.8)],.035,ir,seg=6,sub=2)
        rivets(F,[(-4.8+i*.6,2.69*s,.93) for i in range(17)],br,.03); [F.box((x,2.62*s,.36),(.7,.3,.05),irl,bev=.015) for x in(-4.5,4.5)]
        for x in(-5.02,5.02):
            sx=1 if x>0 else -1; F.cyl((x+.07*sx,1.75*s,.95),.075,.24,ir,(0,90,0),seg=12); F.cyl((x+.2*sx,1.75*s,.95),.17,.05,irl,(0,90,0),seg=18)
            W.lathe((x*.985,2.25*s,3.15),[(0,.14),(.09,.08),(.1,0),(0,0)],br,seg=10); W.ball((x*.99,2.25*s,3.1),.075,mat('#ff3a2a',0,1),seg=10)
    for x in(-5.12,5.12): F.box((x,0,.95),(.16,.32,.24),irl,bev=.04); F.torus((x*1.02,0,.95),.12,.035,ir,(90,0,0),seg=12)
    for x in(-4.88,4.88):
        sx=1 if x>0 else -1; [W.torus((x+.1*sx,1.8*s,3.1),.38,.03,br,(90,0,90),seg=16,arc=.5) for s in(1,-1)]; [W.box((x+.09*sx,1.8*s,z),(.03,.7,.05),br,bev=.01) for s in(1,-1) for z in(1.3,1.65)]
    for sx in(1,-1):   # крыша: дощатый настил, рёбра, грибки вентиляции, желоб
        for i in range(8): T.box((sx*(1.02+i*.52),0,4.0),(.48,.92,.05),wd if i%3 else wdd,(0,0,(i*37%5-2)*.5),bev=.012)
        [T.box((sx*3.0,.5*s,3.99),(4.1,.05,.1),br,bev=.012) for s in(1,-1)]
    for i in range(13):
        x=-4.5+i*.75
        for s in(1,-1): T.tube([(x,.8*s,3.93),(x,1.5*s,3.88),(x,2.6*s,3.67)],.022,m['rd'],seg=5,sub=2)
    for x in(-1.7,1.7,4.3,-4.3):
        for s in(1,-1): T.cyl((x,1.85*s,3.9),.085,.16,ir,seg=10); T.lathe((x,1.85*s,3.96),[(.15,0),(.13,.05),(0,.1)],brd,seg=12)
    for s in(1,-1): T.box((0,2.66*s,3.6),(10.1,.05,.12),m['rd'],bev=.015); rivets(T,[(-4.8+i*.8,2.7*s,3.6) for i in range(13)],br,.03)
def loco_more(B,T,P,Q_,QL,m):
    br,brd,ir,irl,red,cu=[m[k] for k in('br','brd','ir','irl','red','cu')]
    star(B,(6.23,0,2.15),.42,mat('#c21f2f',0,.1),(90,0,90),5,.05); B.torus((6.2,0,2.15),.46,.025,br,(0,90,0),seg=28)
    B.lathe((6.0,0,3.72),[(.42,0),(.45,.14),(.43,.14),(.4,0)],br,(0,90,0),seg=24)
    for s in(1,-1):
        B.cyl((6.2,1.35*s,1.55),.13,.18,br,(0,90,0),seg=16); B.cyl((6.3,1.35*s,1.55),.1,.03,m['wn'],(0,90,0),seg=14); B.tube([(2.9,.5*s,3.5),(2.9,1.05*s,3.1),(2.9,1.36*s,2.3),(2.9,1.5*s,1.2)],.04,cu,seg=7); B.tube([(1.35,.45*s,3.45),(1.35,1.02*s,3.12),(1.35,1.35*s,2.2),(1.35,1.6*s,1.25)],.035,br,seg=7)
        B.cyl((.9,1.55*s,1.45),.2,.9,ir,(0,90,0),seg=16,bev=.05); [B.torus((.9+q,1.55*s,1.45),.205,.02,br,(0,90,0),seg=16,s2=6) for q in(-.3,.3)]; [B.box((5.9,1.75*s,.55+.24*k),(.5,.35,.05),irl,bev=.012) for k in range(3)]
        for x in(-3.6,-2.6,1.4,2.4,3.4,4.4): B.cyl((x+.05,1.7*s,.62),.1,.16,brd,(90,0,0),seg=12)
        B.box((2.4,1.68*s,.62),(4.4,.06,.1),irl,bev=.02)
    B.lathe((3.8,0,3.44),[(.16,0),(.14,.08),(.15,.2),(.1,.3),(0,.32)],br,seg=16); B.torus((3.8,0,3.78),.05,.015,brd,(90,0,0),seg=10)
    rivets(B,[(4.6+.38*math.cos(a),.38*math.sin(a),4.62) for a in [k*.628 for k in range(10)]],br,.035); [B.torus((4.6,0,z),.35,.025,br,seg=24,s2=6) for z in(3.75,4.15)]
    for pt,s in((P,1),(Q_,-1),(QL,-1)):
        [pt.box((-3.1,2.68*s,FL+z),(5.3,.025,.035),br,bev=.008) for z in(.2,.72)]; pt.box((-3.1,2.69*s,FL+.46),(1.0,.03,.46),m['rd'],bev=.02); number(pt,(-3.1,2.72*s,FL+.46),br,.95,-1 if s<0 else 1); rivets(pt,[(-5.5+i*.4,2.68*s,FL+.1) for i in range(13)],br,.026)
    for i in range(7): T.tube([(-5.6+i*.88,-2.6,3.7),(-5.6+i*.88,0,3.97),(-5.6+i*.88,2.6,3.7)],.022,m['rd'],seg=5,sub=3)
    for s in(1,-1): T.cyl((-1.6,1.5*s,3.94),.09,.18,ir,seg=10); T.lathe((-1.6,1.5*s,4.02),[(.16,0),(.13,.05),(0,.1)],br,seg=12)
def rug(P,x0,x1,w,m1,m2,y=0,n=0):   # ковровая дорожка с каймой и ромбами
    L=x1-x0; P.box(((x0+x1)/2,y,1.135),(L,w,.03),m1,bev=.01); [P.box(((x0+x1)/2,y+(w/2-.09)*s,1.155),(L-.1,.05,.012),m2,bev=.003) for s in(1,-1)]; [P.box((q,y,1.155),(.05,w-.16,.012),m2,bev=.003) for q in(x0+.08,x1-.08)]; n=n or int(L/1.1)
    for i in range(n): x=x0+L*(i+.5)/n; P.box((x,y,1.156),(w*.36,w*.36,.012),m2,(0,0,45),bev=.003); P.box((x,y,1.163),(w*.2,w*.2,.012),m1,(0,0,45),bev=.003)
def book(P,x,y,z,m,k=0): P.box((x,y,z),(.07,.2,.26),m,(0,(k*17)%9-4,0),bev=.008)
def rooms(PS,m):   # что добавилось в старые вагоны
    p={q.name:q for q in PS}; br,ir,irl,wd,wdd,stl=m['br'],m['ir'],m['irl'],m['wd'],m['wdd'],mat('#7a8290',1); red=mat('#7a2433',0,0,'cloth'); cr=mat('#e8dcc0',0,0,'cloth'); grn=mat('#2f6b4a',0,0,'cloth',light='#6fb890'); nv=mat('#24386a',0,0,'cloth',light='#6a86c0'); wn=m['wn']; pap=mat('#e8dcc4'); fur=mat('#7a5a44',0,0,'fur',light='#c9a27c'); R=random.Random(9)
    C=p['coach']; rug(C,-4.5,4.5,1.15,red,br)
    for x in(-3.3,-.6,2.3):
        for s in(1,-1):
            for d in(-1,1): [C.ball((x+d*.9,(1.3+.3*k)*s,1.95+.12*(k%2)),.022,br,seg=6) for k in range(3)]; C.ball((x+d*.72,1.3*s,1.66),(.16,.18,.09),(cr,grn,nv)[(int(x*3)+(d>0))%3],rot=(0,0,20*d),seg=12)
            C.box((x-.12,1.55*s,1.82),(.2,.16,.012),pap,(0,0,18*s),bev=.002); C.lathe((x+.14,1.55*s,1.81),[(0,0),(.05,0),(.075,.1),(.06,.1),(0,.03)],cr,seg=12); C.cyl((x+.14,1.55*s,1.88),.06,.01,mat('#6b3018'),seg=10)
            C.box((x,2.32*s,3.0),(1.9,.22,.04),wd,bev=.01); [C.box((x+q,2.3*s,3.14),(w,.24,.24),c,bev=.03) for q,w,c in((-.5,.55,fur),(.1,.4,red),(.6,.45,nv))]
    for s in(1,-1): C.box((4.3,1.9*s,1.75),(.4,.5,1.3),wd,bev=.03); [book(C,4.18+.06*(k%2),(1.7+.09*k)*s,2.52,(red,nv,grn,cr)[k%4],k) for k in range(5)]
    G=p['gun']; rug(G,-4.4,4.4,1.3,mat('#4a5138',0,0,'cloth'),mat('#a8a070',0,0,'cloth')); sb=mat('#8a7a58',0,0,'cloth')
    for s in(1,-1):   # мешки с песком вокруг пулемётов, ленты, гильзы, карта
        for q in(-1.05,1.05): [G.ball((q,(1.75+.32*(k-1))*s,1.27),(.2,.24,.14),sb,rot=(0,0,9*k),seg=12) for k in range(3)]; [G.ball((q,(1.75+.32*(k-.5))*s,1.5),(.19,.22,.12),sb,rot=(0,0,-12*k),seg=12) for k in range(2)]
        [G.cyl((-2.2+.17*k,2.2*s,1.32),.055,.42,br,seg=10) for k in range(6)]; [G.lathe((-2.2+.17*k,2.2*s,1.52),[(.055,0),(.03,.1),(0,.16)],mat('#c0502a',1),seg=10) for k in range(6)]; G.box((-1.78,2.2*s,1.2),(1.2,.3,.12),wdd,bev=.02)
        G.tube([(2.0+.09*k,2.0*s+.05*math.sin(k*1.3),1.17+.02*(k%2)) for k in range(12)],.035,br,seg=6,sub=1); [G.cyl((R.uniform(-1.6,1.6),R.uniform(.8,1.5)*s,1.16),.018,.09,br,(90,0,R.uniform(0,180)),seg=6) for k in range(12)]
    G.box((2.6,0,1.17),(.9,.62,.02),pap,(0,0,14),bev=.004); [G.tube([(2.3+.1*k,-.2+.09*k,1.185),(2.5+.1*k,.1,1.185)],.008,red if k%2 else nv,seg=4,sub=1) for k in range(4)]
    A=p['med']; wh=mat('#e8ece8',0,0,'cloth',light='#ffffff'); rd=mat('#c21f2f',0,.25); A.box((0,0,1.135),(9.2,1.35,.03),mat('#9ab4b0'),bev=.01); [A.box((-4.3+.55*i,.33*(1 if i%2 else -1),1.152),(.5,.6,.012),mat('#d8e4e0'),bev=.004) for i in range(17)]
    for x in(-3.2,.2):
        for s in(1,-1): A.cyl((x-1.12,2.2*s,2.0),.02,1.75,stl,seg=7); A.tube([(x-1.12,2.2*s,2.86),(x-1.0,2.0*s,2.86)],.016,stl,seg=5); A.ball((x-1.0,2.0*s,2.68),(.07,.05,.13),mat('#ff8a8a',0,.3),seg=10); A.tube([(x-1.0,2.0*s,2.55),(x-.9,1.9*s,2.0),(x-.6,1.8*s,1.72)],.01,rd,seg=5); A.tube([(x-1.02,1.3*s,1.5),(x-1.02,1.3*s,1.9),(x-1.02,2.15*s,1.9),(x-1.02,2.15*s,1.5)],.025,stl,seg=6); A.box((x+.35,1.72*s,1.716),(.32,.1,.01),rd,bev=0); A.box((x+.35,1.72*s,1.717),(.1,.32,.01),rd,bev=0)
    A.box((1.9,-2.1,1.5),(.7,.4,.8),wh,bev=.04); A.box((1.9,-1.88,1.72),(.5,.03,.26),mat('#123a2a',0,.2),bev=.01); A.tube([(1.68,-1.86,1.72),(1.8,-1.86,1.72),(1.85,-1.86,1.8),(1.92,-1.86,1.64),(1.98,-1.86,1.72),(2.12,-1.86,1.72)],.01,mat('#8dff9c',0,1),seg=5,sub=1)
    [A.lathe((3.4+.16*k,-1.7,2.41),[(0,0),(.05,0),(.05,.12),(.02,.16),(.02,.2),(0,.2)],mat(('#7fd6a0','#ff8a5c','#8fb6ff')[k%3],0,.3),seg=10) for k in range(4)]
    K=p['work']; K.box((0,0,1.135),(9.2,1.35,.03),mat('#4a4048',1,0,'rust'),bev=.01); [K.box((-4.2+.7*i,0,1.153),(.05,1.3,.012),irl,bev=.003) for i in range(13)]
    K.box((-2.4,2.36,2.6),(2.9,.06,1.0),wdd,bev=.02); [K.tube([(-3.6+k*.32,2.28,2.35),(-3.6+k*.32,2.28,2.85)],[.028,.02],(wd,br,stl)[k%3],seg=7,sub=1) for k in range(8)]; [K.box((-3.6+k*.32,2.28,2.9),(.16,.07,.09),(stl,ir)[k%2],bev=.015) for k in range(0,8,2)]; K.box((-2.6,1.55,1.93),(.9,.5,.015),mat('#2f4f86'),(0,0,6),bev=.003); [K.tube([(-2.95+.16*k,1.4,1.945),(-2.85+.16*k,1.7,1.945)],.006,cr,seg=4,sub=1) for k in range(5)]
    for i,(x,y,q) in enumerate(((.2,2.3,.3),(.75,2.33,.2),(1.2,2.3,.26))):   # шестерни на стене
        c=(br,stl,m['cu'])[i]; K.torus((x,y,2.55),q,.05,c,(90,0,0),seg=20); [K.box((x+(q+.05)*math.cos(a),y,2.55+(q+.05)*math.sin(a)),(.07,.08,.07),c,(0,-math.degrees(a),0),bev=.012) for a in [j*math.pi/5 for j in range(10)]]; [K.box((x,y,2.55),(2*q,.05,.06),c,(0,60*j,0),bev=.01) for j in range(3)]
    K.cyl((-3.75,-1.95,2.05),.12,.3,br,seg=14); K.box((-.6,-1.95,2.12),(.6,.36,.26),mat('#c4501c',0,0,'rust'),bev=.05); K.tube([(-.8,-1.95,2.25),(-.6,-1.95,2.36),(-.4,-1.95,2.25)],.02,stl,seg=6); [K.box((2.0+.22*k,-1.95,2.16),(.18,.4,.14+.05*k),(wd,ir,br)[k%3],bev=.02) for k in range(4)]
    L=p['coal']; co=mat('#26232c',0,0,'rust'); L.box((0,0,1.135),(9.2,1.5,.03),mat('#2c2830',1,0,'rust'),bev=.01); [L.tube([(-4.4,.36*s,1.17),(4.0,.36*s,1.17)],.03,stl,seg=6,sub=1) for s in(1,-1)]; [L.box((-4.2+.7*i,0,1.155),(.12,1.05,.02),wdd,bev=.005) for i in range(12)]
    L.box((3.2,0,1.42),(.9,.62,.36),ir,bev=.05,taper=1.2); [L.cyl((3.2+q,.36*s,1.24),.09,.05,br,(90,0,0),seg=12) for s in(1,-1) for q in(-.28,.28)]; [L.box((3.2+R.uniform(-.3,.3),R.uniform(-.2,.2),1.64),(.22,.18,.18),co,(R.uniform(0,90),20,R.uniform(0,90)),bev=.04) for k in range(9)]; [L.tube([(-4.35,.9*s,1.15),(-4.45,1.0*s,2.2)],.03,wd,seg=6,sub=1) for s in(1,-1)]
def inside2():   # кухня, тесла, казино, броневагон
    import deco4; reset(); CALM[0]=.55; m=deco4.M4(); br,wd,wdd,ir,stl,cu,cr,red,navy,teal=[m[k] for k in('br','wd','wdd','ir','stl','cu','cr','red','navy','teal')]; blk=m['blk']; pap=m['paper']; wn=m['wn']; R=random.Random(4)
    def F(n): return Part(n,(0,0,0))
    # ---- новые вагоны внутри
    P=F('kitch'); P.box((-1.6,1.75,1.6),(5.0,.8,1.0),wd,bev=.05); P.box((-1.6,1.72,2.13),(5.2,.95,.08),br,bev=.03); [P.box((-3.8+k*.9,1.33,1.6),(.7,.05,.8),(m['rd'],wdd)[k%2],bev=.02) for k in range(6)]; P.lathe((-3.2,1.75,2.16),[(0,0),(.3,0),(.36,.1),(.33,.5),(.18,.64),(0,.72)],cu,seg=22); P.tube([(-3.2,1.4,2.36),(-3.2,1.28,2.38),(-3.2,1.27,2.28)],.035,br,seg=6); [P.lathe((-2.4+k*.42,1.6,2.17),[(0,0),(.09,0),(.12,.2),(0,.05)],cr if k%2 else red,seg=11) for k in range(5)]
    for x in(-3.4,-1.4,.6): P.cyl((x,-1.7,1.42),.07,.62,br,seg=8); P.cyl((x,-1.7,1.76),.5,.06,cr,seg=20); P.torus((x,-1.7,1.76),.5,.02,br,seg=20); P.lathe((x,-1.7,1.79),[(.06,0),(.05,.1),(.11,.16),(0,.28)],m['wn'],seg=9)
    P.box((3.2,1.85,1.9),(1.6,.55,1.6),wdd,bev=.04); [P.cyl((2.7+k*.25,1.7,z),.07,.24,(teal,red,m['wn'])[k%3],seg=8) for k in range(5) for z in(1.8,2.3)]; P.box((0,0,1.13),(9.2,1.4,.03),teal,bev=.01)
    P=F('tesla'); 
    for x in(-2.9,2.9): P.cyl((x,0,1.2),.75,.2,ir,seg=26,bev=.04); P.cyl((x,0,1.9),.28,1.3,cu,seg=20); [P.torus((x,0,1.4+.12*k),.3,.035,br,seg=20,s2=6) for k in range(10)]; P.torus((x,0,2.75),.46,.16,stl,seg=26,s2=10); P.ball((x,0,2.95),.17,m['glb'],seg=14)
    for s in(1,-1): P.box((0,1.9*s,1.75),(2.6,.55,1.3),wdd,bev=.05); [P.cyl((-.9+.6*k,1.6*s,1.95),.17,.08,br,(90,0,0),seg=16) for k in range(4)]; [P.cyl((-.9+.6*k,1.555*s,1.95),.13,.03,m['glb'],(90,0,0),seg=14) for k in range(4)]; P.tube([(-1.3,1.8*s,2.4),(-2.2,1.0*s,2.9),(-2.8,.3*s,2.8)],.05,m['blk'],seg=6); P.tube([(1.3,1.8*s,2.4),(2.2,1.0*s,2.9),(2.8,.3*s,2.8)],.05,m['blk'],seg=6)
    P.box((0,0,1.13),(9.2,1.4,.03),navy,bev=.01)
    P=F('casino'); P.cyl((-2.6,1.2,1.5),.12,.8,br,seg=12); P.lathe((-2.6,1.2,1.84),[(0,0),(.95,0),(1.0,.1),(.92,.12),(.7,.06),(0,.06)],wd,seg=34); [P.box((-2.6+.8*math.cos(a),1.2+.8*math.sin(a),1.95),(.16,.12,.03),(red,m['blk'])[k%2],(0,0,math.degrees(a)),bev=.005) for k,a in enumerate([j*math.pi/10 for j in range(20)])]; P.lathe((-2.6,1.2,1.92),[(.14,0),(.05,.12),(.09,.2),(0,.26)],br,seg=14)
    P.box((1.4,1.55,1.75),(2.6,1.0,.12),mat('#1f5a3a',0,0,'cloth'),bev=.05); P.torus((1.4,1.55,1.78),.5,.03,br,sc=(2.4,.95,1),seg=30); P.box((1.4,1.55,1.42),(1.6,.6,.6),wdd,bev=.05); [P.cyl((.6+.32*k,1.5+.1*(k%2),1.86),.08,.1,(red,navy,cr,br)[k%4],seg=12) for k in range(6)]
    for x in(-3.3,-1.9,-.5,.9): P.box((x,-1.85,1.8),(.9,.6,1.4),(m['rd'],navy)[int(abs(x)*2)%2],bev=.08); P.box((x,-1.53,2.1),(.64,.05,.4),m['wn'],bev=.02); [P.box((x-.2+.2*k,-1.5,2.1),(.15,.03,.26),(cr,m['paper'])[k%2],bev=.01) for k in range(3)]; P.lathe((x,-1.85,2.5),[(.3,0),(.2,.14),(0,.18)],br,seg=14); P.tube([(x+.5,-1.7,1.8),(x+.55,-1.6,2.3)],.03,stl,seg=6,sub=1); P.ball((x+.55,-1.6,2.34),.07,m['glr'],seg=8)
    P.box((0,0,1.13),(9.2,1.0,.03),red,bev=.01); [P.box((0,.46*s,1.14),(9.2,.06,.03),br,bev=.008) for s in(1,-1)]
    P=F('armor'); 
    for x in(-3.2,0,3.2): [P.box((x,2.3*s,1.62),(2.7,.12,.95),ir,bev=.04) for s in(1,-1)]; [P.ball((x+a*1.2,2.22*s,1.62+b*.36),.05,stl,seg=7) for s in(1,-1) for a in(-1,0,1) for b in(1,-1)]
    for s in(1,-1): P.box((-1.6,1.75*s,1.45),(1.2,.6,.66),mat('#3f4a38',0,0,'wood',k=.5),bev=.04); P.box((1.6,1.75*s,1.45),(1.2,.6,.66),mat('#3f4a38',0,0,'wood',k=.5),bev=.04); P.box((-1.6,1.75*s,1.82),(1.26,.66,.08),br,bev=.02); P.box((1.6,1.75*s,1.82),(1.26,.66,.08),br,bev=.02)
    P.box((0,0,1.13),(9.2,1.6,.04),stl,bev=.01)
    q={p.name:p for p in PARTS}
    P=q['kitch']; rug(P,-4.4,4.4,1.25,teal,br); P.box((-1.9,1.66,2.19),(1.0,.55,.06),ir,bev=.01)
    [P.torus((-2.15+.5*k,1.66,2.22),.17,.02,m['gl'],seg=18) for k in(0,1)]; P.lathe((-1.65,1.66,2.24),[(0,0),(.2,0),(.21,.2),(.22,.21),(.19,.2),(.18,.05),(0,.05)],cu,seg=20); P.tube([(-1.44,1.66,2.4),(-1.15,1.6,2.42)],.02,wd,seg=6,sub=1); P.lathe((-2.15,1.66,2.24),[(0,0),(.17,0),(.17,.28),(.19,.3),(0,.34)],stl,seg=20); P.ball((-2.15,1.66,2.6),.03,blk,seg=8)
    ck=mat('#c98a4a',0,0,'cookie',light='#f0c080'); [P.ball((-.3+.17*k,1.55+.1*(k%2),2.24),(.1,.075,.065),ck,rot=(0,0,30*k),seg=12) for k in range(5)]; P.box((.0,1.6,2.18),(.95,.5,.03),wd,bev=.01); P.box((.75,1.6,2.2),(.4,.3,.05),wd,bev=.01); P.tube([(.62,1.5,2.24),(.9,1.62,2.24)],[.02,.03],stl,seg=6,sub=1)
    P.tube([(-3.9,2.3,3.05),(.8,2.3,3.05)],.025,br,seg=6,sub=1); [(P.tube([(-3.6+.62*k,2.3,3.05),(-3.6+.62*k,2.26,2.88)],.01,stl,seg=5,sub=1),P.lathe((-3.6+.62*k,2.25,2.76),[(0,0),(.14+.03*(k%3),0),(.16+.03*(k%3),.06),(0,.02)],(cu,ir,br)[k%3],(90,0,0),seg=18)) for k in range(7)]
    for x in(-3.4,-1.4,.6): [P.cyl((x+.72*math.cos(a),-1.7+.42*math.sin(a),1.36),.17,.07,red,seg=16,bev=.025) for a in(0,3.14)]; [P.cyl((x+.72*math.cos(a),-1.7+.42*math.sin(a),1.23),.05,.22,br,seg=8) for a in(0,3.14)]; P.cyl((x+.2,-1.55,1.81),.11,.015,cr,seg=16); P.ball((x+.2,-1.55,1.84),(.07,.07,.04),ck,seg=10); P.lathe((x-.2,-1.82,1.8),[(0,0),(.05,0),(.07,.12),(.055,.12),(0,.03)],red,seg=12)
    [P.lathe((2.55+.3*k,1.72,2.72),[(0,0),(.09,0),(.1,.16),(.05,.22),(.05,.26),(0,.26)],(m['glg'],red,cr,cu)[k%4],seg=12) for k in range(5)]
    P=q['tesla']; rug(P,-4.4,4.4,1.25,navy,stl)
    for x in(-2.9,2.9): P.torus((x,0,1.32),.62,.03,br,seg=28); P.torus((x,0,3.02),.24,.03,br,seg=20); [P.cyl((x+.55*math.cos(a),.55*math.sin(a),1.42),.06,.22,cr,seg=10) for a in [k*math.pi/3 for k in range(6)]]; [P.ball((x+.55*math.cos(a),.55*math.sin(a),1.56),.045,m['glb'],seg=8) for a in [k*math.pi/3 for k in range(6)]]
    for s in(1,-1): P.box((0,1.9*s,2.43),(2.7,.6,.06),br,bev=.015); [P.lathe((-1.0+.5*k,1.85*s,2.46),[(0,0),(.09,0),(.1,.06),(.05,.1),(.09,.2),(.06,.32),(0,.35)],mat('#bfeaff',0,.7),seg=12) for k in range(5)]; [P.box((-3.9+7.8*k,2.1*s,1.6),(.8,.5,1.0),ir,bev=.05) for k in(0,1)]; [P.box((-3.9+7.8*k+.18*j,1.83*s,1.7),(.05,.05,.5),(m['glb'],m['glr'],m['glg'])[(j+1)%3],bev=.01) for k in(0,1) for j in(-1,0,1)]
    P=q['casino']; rug(P,-4.4,4.4,1.25,red,br); P.box((1.4,1.55,1.822),(2.3,.8,.012),mat('#2f7a50',0,0,'cloth'),bev=.004)
    for k in range(7): P.box((.55+.16*k,1.3,1.835),(.12,.18,.012),(cr,pap)[k%2],(0,0,(k*23)%17-8),bev=.003); P.ball((.55+.16*k,1.3,1.845),(.02,.02,.006),(red,blk)[k%2],seg=6)
    [P.cyl((1.9+.2*(k%3),1.78-.1*(k//3),1.84+.03*(k%2)),.07,.05+.06*(k%2),(red,navy,wn,cr)[k%4],seg=14) for k in range(6)]; [P.box((1.2+.13*k,1.75,1.87),(.09,.09,.09),cr,(0,0,25*k),bev=.018) for k in(0,1)]
    for x in(-3.3,-1.9,-.5,.9): P.torus((x,-1.52,2.1),.34,.03,br,(90,0,0),sc=(1,.62,1),seg=24); [P.ball((x+.4*math.cos(a),-1.5,2.5+.22*math.sin(a)),.035,(wn,m['glr'])[k%2],seg=7) for k,a in enumerate([j*math.pi/6 for j in range(7)])]; P.box((x,-1.5,1.55),(.5,.12,.06),br,bev=.015); [P.cyl((x-.15+.1*k,-1.48,1.6),.035,.02,br,seg=10) for k in range(4)]
    for x in(-2.6,1.4): [P.cyl((x+u,.5,1.4),.17,.07,red,seg=16,bev=.025) for u in(-.6,.6)]; [P.cyl((x+u,.5,1.26),.045,.26,br,seg=8) for u in(-.6,.6)]
    P=q['armor']; hz=mat('#c9a03a'); [P.box((-4.3+.62*i,0,1.155),(.5,1.5,.012),m['irl'] if i%2 else ir,bev=.004) for i in range(15)]; [P.box((0,.86*s,1.16),(9.0,.1,.012),hz,bev=.003) for s in(1,-1)]
    for s in(1,-1):
        for x in(-1.6,1.6): [P.cyl((x-.4+.2*k,1.75*s,1.93),.05,.2,br,seg=8) for k in range(5)]; [P.lathe((x-.4+.2*k,1.75*s,2.02),[(.05,0),(.03,.08),(0,.12)],cu,seg=8) for k in range(5)]
        for x in(-3.9,3.9): P.box((x,2.0*s,1.95),(.8,.5,1.65),stl,bev=.05); [P.box((x+.2*j,1.74*s,2.0),(.03,.03,1.3),ir,bev=.006) for j in(-1,0,1)]; P.torus((x,1.72*s,2.05),.12,.025,br,(90,0,0),seg=16)
        P.plate([(-.32,.36),(.32,.36),(.32,-.05),(0,-.42),(-.32,-.05)],-.03,.06,m['rd'],(0,2.2*s,2.72),(90,0,0),.015); star(P,(0,2.15*s,2.74),.17,br)
    build('inside2',2048,preview=False,ang=44)
def wtop():   # знаки и приметы каждого вагона на краю крыши: сверху видно, что это за вагон
    import deco4; reset(); CALM[0]=.55; m=deco4.M4(); br,wd,wdd,ir,stl,cu,cr,red,navy,teal=[m[k] for k in('br','wd','wdd','ir','stl','cu','cr','red','navy','teal')]; wn=m['wn']; fur=m['fur']; R=random.Random(2); Z=3.86; an=math.radians(34); rt=(56,0,0)
    def face(x,h,d=.05): return (x,-2.34+h*math.sin(an)*-1*-1-d*math.cos(an),Z+.34+h*math.cos(an)+d*math.sin(an))   # точка на лицевой стороне вывески
    def sign(n,c):   # вывеска с наклоном к камере, лицом в -y
        P=Part('r_'+n,(0,0,0)); T=(-34,0,0); P.box((0,-2.34,Z+.34),(1.9,.07,.62),c,T,bev=.05); [P.box(face(0,.33*s,0),(1.98,.1,.05),br,T,bev=.015) for s in(1,-1)]; [P.box(face(.985*s,0,0),(.06,.1,.68),br,T,bev=.015) for s in(1,-1)]; [P.tube([(.8*s,-2.15,Z-.1),(.8*s,-2.2,Z+.3)],.035,br,seg=6,sub=1) for s in(1,-1)]; [P.ball(face(-.85+.34*k,.38,0),.045,wn,seg=8) for k in range(6)]; return P
    T=(-34,0,0)
    P=sign('coach',m['rd']); P.lathe(face(0,-.16,.04),[(0,0),(.12,0),(.18,.24),(.15,.24),(0,.05)],cr,T,seg=16); [star(P,face(.55*s,0),.17,br,rt) for s in(1,-1)]
    for x,w,c,h in((-3.6,1.0,fur,.36),(-2.6,.7,red,.3),(2.5,.9,navy,.4),(3.5,.8,fur,.32)): P.box((x,2.2,Z+h/2-.02),(w,.5,h),c,bev=.05); [P.box((x+w*.28*q,2.2,Z+h/2-.02),(.06,.53,h+.03),br,bev=.01) for q in(1,-1)]
    P=sign('gun',mat('#4f5a34',0,0,'rust')); [P.cyl(face(-.3+.2*k,-.04,.06),.055,.3,br,T,seg=10) for k in range(4)]; [P.lathe(face(-.3+.2*k,.11,.06),[(.055,0),(.03,.08),(0,.13)],mat('#c0502a',1),T,seg=10) for k in range(4)]
    [P.ball((-4.4+.55*k,2.2,Z+.02+.17*(k%2)),(.32,.26,.15),mat('#8a7a58',0,0,'cloth'),rot=(0,0,8*k),seg=12) for k in range(17)]
    P=sign('med',mat('#e8ece8',0,0,'cloth',light='#ffffff')); rd=mat('#e02a35',0,.35); P.box(face(0,0),(.42,.05,.14),rd,T,bev=.01); P.box(face(0,0),(.14,.05,.42),rd,T,bev=.01); [P.box((x,0,4.045),(1.3,.36,.03),rd,bev=.008) for x in(-3,3)]; [P.box((x,0,4.047),(.36,.86,.03),rd,bev=.008) for x in(-3,3)]
    P=sign('work',mat('#c8641c',0,0,'rust')); P.torus(face(0,0),.17,.05,stl,rt,seg=20); [P.box(face(.22*math.cos(a),.22*math.sin(a)),(.09,.07,.09),stl,T,bev=.015) for a in [k*math.pi/4 for k in range(8)]]; P.tube([(3.6,2.1,Z-.1),(3.6,2.1,Z+1.0),(3.3,1.9,Z+1.25),(2.6,1.8,Z+1.2)],[.09,.08,.06,.05],ir,seg=9); P.tube([(2.6,1.8,Z+1.2),(2.6,1.8,Z+.7)],.015,stl,seg=5,sub=1); P.torus((2.6,1.8,Z+.62),.08,.025,br,(90,0,0),seg=12,arc=.75); [P.box((-3.4+.5*k,2.2,Z+.12),(.42,.4,.3),(wd,ir,wdd)[k%3],bev=.03) for k in range(4)]
    P=sign('coal',mat('#2c2830',1,0,'rust')); c=mat('#26232c',0,0,'rust',light='#6a6478'); [P.box(face(-.22+.22*k,.05*(k%2)),(.2,.14,.18),c,(20*k,30*k,40),bev=.04) for k in range(3)]; P.ball(face(0,-.14),.07,m['gl'],seg=9)
    for i in range(60): P.box((R.uniform(-4.5,4.5),R.uniform(2.0,2.45),Z+R.uniform(-.02,.22)),(R.uniform(.2,.4),R.uniform(.18,.32),R.uniform(.18,.3)),c,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)),bev=.05)
    P.box((0,1.9,Z+.12),(9.4,.06,.34),wdd,bev=.02)
    P=sign('kitch',teal); P.cyl(face(0,0),.22,.04,cr,rt,seg=22); P.torus(face(0,0,.075),.15,.012,br,rt,seg=20); [P.box(face(.42*s,0),(.04,.05,.4),stl,T,bev=.01) for s in(1,-1)]; [P.box(face(-.42+.05*k,.16),(.02,.05,.16),stl,T,bev=.004) for k in(-1,1)]; P.cyl((-2.1,2.15,Z+.45),.16,1.1,ir,seg=14); P.torus((-2.1,2.15,Z+.2),.17,.03,br,seg=16); P.lathe((-2.1,2.15,Z+.95),[(.17,0),(.26,.1),(.24,.14),(0,.3)],br,seg=16)
    P=sign('tesla',navy); P.plate([(.07,.25),(-.17,-.03),(-.02,-.03),(-.08,-.27),(.17,.04),(.02,.04)],-.02,.05,mat('#8fe9ff',0,1),face(0,0),rt,.006); [(P.lathe((x,2.2,Z-.05),[(0,0),(.17,0),(.18,.08),(.09,.12),(.13,.24),(.07,.28),(.1,.4),(0,.46)],cr,seg=16),P.ball((x,2.2,Z+.48),.11,m['glb'],seg=14)) for x in(-4,-2.4,2.4,4)]; [P.tube([(a,2.2,Z+.5),((a+b)/2,2.2,Z+.36),(b,2.2,Z+.5)],.015,cu,seg=5) for a,b in((-4,-2.4),(-2.4,2.4),(2.4,4))]
    P=sign('casino',red); [P.box(face(-.42+.42*k,0),(.32,.05,.42),(cr,m['paper'],cr)[k],T,bev=.012) for k in range(3)]; [star(P,face(-.42+.42*k,0,.09),.11,(m['glr'],br,m['glr'])[k],rt) for k in range(3)]; [P.ball((-4.7+.47*k,s*2.66,Z-.2),.055,(wn,m['glr'],m['glb'],m['glg'])[k%4],seg=8) for s in(1,-1) for k in range(21)]
    P=sign('armor',ir); P.plate([(-.18,.22),(.18,.22),(.18,-.03),(0,-.26),(-.18,-.03)],-.02,.06,stl,face(0,0),rt,.012); star(P,face(0,.02,.1),.1,red,rt); [(P.box((x,2.3,Z+.1),(1.3,.1,.5),ir,(12,0,0),bev=.03),[P.ball((x+u,2.23,Z+.24),.04,br,seg=7) for u in(-.5,0,.5)]) for x in(-3.9,-2.3,2.3,3.9)]
    build('wtop',2048,preview=False,ang=44)
if __name__=='__main__': [globals()[k]() for k in (sys.argv[1:] or ['inside2','wtop'])]
