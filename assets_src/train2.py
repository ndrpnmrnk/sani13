import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from world import SN,snowcap
import train6 as t6
FL=1.1; RF=3.6
def pal(v):  # раскраски поезда
    return {0:('#7a1420','#c23a3a','#c08a34'),1:('#1f3f5c','#5f9cc4','#b9c3d4'),2:('#23402c','#6fa36a','#c98a3a'),3:('#1c1a24','#5d5870','#c8443a')}[v]
def mats(v):
    a,b,c=pal(v); return dict(red=mat(a,0,0,'rust',k=.4,light=b),rd=mat(a,0,0,'wood',k=.5,edge=.7),br=mat(c,1),brd=mat('#6d4a1c' if v==0 else '#4a4a52',1,0,'rust'),ir=mat('#3b3a44',1,0,'rust',k=.5),irl=mat('#6b6b78',1),wd=mat('#6b4022',0,0,'wood',k=.45,light='#b07a45'),wdd=mat('#40261a',0,0,'wood',k=.45),blk=mat('#19171e'),gl=mat('#ff7a1f',0,1,light='#ffd977'),wn=mat('#ffd27a',0,1),cu=mat('#9a4a24',1),fl=mat('#6a4128',0,0,'paint',edge=.3,k=.5,light='#8c5a3a'),fl2=mat('#583420',0,0,'paint',edge=.3,k=.5,light='#784a2e'),lin=mat('#8a7a62',0,0,'wood',k=.4))
def panel(name,st,low,m,seed):
    # наружу смотрит +y, начало на полу вагона, ширина 3.2
    P=Part(name,(0,0,0)); R=random.Random(seed); top=2.0; n=8; w=3.2/n
    gone={3:(),2:(),1:(2,5),0:(1,2,3,4,5,6)}[st]
    for i in range(n):
        x=-1.6+w*(i+.5); 
        if i in gone:
            if st==0 or R.random()<.8:
                h=R.uniform(.12,.34); P.box((x,0,FL+h/2),(w*.9,.13,h),m['wd'],(0,R.uniform(-9,9),0),bev=.02,taper=.35)
                if st==0 and R.random()<.5: P.tube([(x,R.uniform(-.1,.1),FL+h),(x+R.uniform(-.12,.12),R.uniform(-.2,.25),FL+h+R.uniform(.1,.35))],[.05,.006],m['wd'],seg=5,sub=2)
            continue
        r=(0,0,0); dz=0
        if st==2 and i in(1,4,6): r=(R.uniform(-7,7),R.uniform(-5,5),0); dz=-R.uniform(0,.05)
        if st==1: r=(R.uniform(-9,9),R.uniform(-7,7),0); dz=-R.uniform(0,.09)
        P.box((x,.03,FL+.45+dz),(w-.02,.1,.88),m['rd'],r,bev=.018); P.box((x,-.05,FL+.45+dz),(w-.02,.07,.88),m['lin'],r,bev=.012)
        if st==2 and i in(1,4,6): P.tube([(x-.1,.09,FL+.75),(x+.03,.09,FL+.5),(x-.05,.09,FL+.3),(x+.07,.09,FL+.12)],[.004,.02,.016,.004],m['blk'],seg=4,sub=2,flat=.6)
    if st>=1:
        xs=(-1.6,1.6) if st>1 else (-1.6,.3)
        P.box(((xs[0]+xs[1])/2,.02,top+.02),(xs[1]-xs[0],.24,.09),m['br'],(0,0 if st>1 else 3,0),bev=.03); P.box((0 if st>1 else -.3,.09,FL+.1),(3.2 if st>1 else 2.6,.05,.1),m['br'],bev=.02)
    else:
        for s in(1,-1): P.box((1.35*s,.02,top+.02),(.5,.22,.09),m['br'],(0,-14*s,0),bev=.03)
    t6.panel_low(P,st,m,R)
    if low: return
    t6.panel_top(P,st,m)
    for s in (1,-1): P.box((1.43*s,0,2.8),(.34,.18,1.6),m['rd'],bev=.03); P.box((1.43*s,.1,2.8),(.1,.05,1.5),m['br'],bev=.015)
    P.box((0,0,3.4),(3.2,.18,.42),m['rd'],(0,0 if st>1 else 1.5,0),bev=.03); P.box((0,.1,3.22),(2.6,.06,.07),m['br'],bev=.02)
    if st>=2:
        for s in(1,-1):     # ставни
            P.box((1.13*s,.17,2.66),(.42,.05,1.08),m['wd'],(0,0,-24*s),bev=.015); 
            for k in range(4): P.box((1.13*s,.2,2.3+k*.24),(.34,.035,.05),m['wdd'],(0,0,-24*s),bev=.008)
    elif st==1: P.box((1.05,.2,2.45),(.42,.05,1.0),m['wd'],(8,30,-20),bev=.015)
    P.box((0,.02,3.12),(2.55,.1,.06),m['blk'],bev=.01)
def patch(name,m):
    P=Part(name,(0,0,0)); R=random.Random(5)
    for i in range(5): z=FL+.18+i*.19; P.box((R.uniform(-.2,.2),.13,z),(R.uniform(2.3,2.9),.06,.15),mat('#b98a55',0,0,'wood',k=.5,light='#e2bd86'),(0,R.uniform(-9,9),0),bev=.014); [P.ball((s*R.uniform(.9,1.1),.17,z+R.uniform(-.03,.03)),.022,m['irl'],seg=6) for s in(1,-1)]
def drift(T,x,y,z,w,d,t=0):
    # сугроб из мягких наплывов вместо белой плиты
    import random; R=random.Random(int(x*97+y*31)); sn=mat('#8794b4',0,0,'snow',light='#b9c6e2',dark='#4a5680')
    for i in range(9):
        a=R.uniform(0,6.28); r=R.random()**.6; dx=math.cos(a)*r*w*.42; dy=math.sin(a)*r*d*.42; k=1-r*.55
        T.ball((x+dx,y+dy,z-.02+dy*t),(w*.26*k+.12,d*.3*k+.1,.15*k+.03),sn,seg=12)
def wagon(v=0,nm='wagon'):
    reset(); CALM[0]=.5; m=mats(v)
    for st in (3,2,1,0): panel(f'p{st}',st,False,m,30+st); panel(f'l{st}',st,True,m,30+st)
    patch('patch',m)
    F=Part('frame',(0,0,0)); F.box((0,0,.92),(10,5.2,.3),m['ir'],bev=.05)
    for i in range(20): F.box((-4.75+i*.5,0,1.08),(.47,5.0,.07),m['fl'] if i%3 else m['fl2'],bev=.014)
    for s in(1,-1):
        F.box((0,2.62*s,.93),(10.05,.12,.34),m['red'],bev=.03); F.tube([(-5,2.7*s,1.05),(5,2.7*s,1.05)],.045,m['br'],seg=7,sub=1)
        F.tube([(-5.0,1.9*s,.42),(-4.4,1.9*s,.16),(4.4,1.9*s,.16),(5.0,1.9*s,.42),(5.2,1.9*s,.8)],[.09,.12,.12,.11,.06],m['br'],seg=8,sub=5)
        for x in(-3.6,-1.2,1.2,3.6): F.tube([(x,1.6*s,.85),(x+.1,1.88*s,.2)],.07,m['ir'],seg=6,sub=2)
        for x in(-4.9,4.9): F.box((x,2.55*s,1.6),(.26,.28,1.1),m['br'],bev=.04)
    W=Part('ends',(0,0,0)); 
    for x in(-4.88,4.88):
        sx=1 if x>0 else -1
        for s in(1,-1): 
            for k in range(4): W.box((x,(1.2+k*.38)*s,2.32),(.13,.37,2.42),m['rd'],bev=.018)
            W.box((x,1.0*s,2.3),(.2,.1,2.4),m['br'],bev=.03); W.box((x+.09*sx,1.8*s,2.75),(.05,.8,.75),m['wn'],bev=.01); W.box((x+.1*sx,1.8*s,2.75),(.06,.05,.8),m['ir'],bev=0)
        W.box((x,0,3.42),(.18,2.2,.36),m['rd'],bev=.03); W.ball((x+.16*sx,0,3.42),(.07,.16,.16),m['wn'],seg=10)
    E=Part('endlow',(0,0,0))
    for x in(-4.88,4.88):
        for s in(1,-1): E.box((x,1.78*s,FL+.45),(.13,1.5,.9),m['rd'],bev=.03); E.box((x,1.0*s,FL+.6),(.2,.1,1.2),m['br'],bev=.03)
    T=Part('roof',(0,0,0))
    for i in range(7):
        a=(i-3)/3; T.box((0,a*2.36,3.86-.24*a*a),(10.1,.8,.12),m['red'] if i%2 else mat('#35323f',.4,0,'paint',k=.6),(a*-13,0,0),bev=.03)
    for x in(-4.95,-2.5,2.5,4.95): T.tube([(x,-2.75,3.62),(x,-1.5,3.87),(x,0,3.95),(x,1.5,3.87),(x,2.75,3.62)],.055,m['br'],seg=7)
    for s in(1,-1): T.tube([(-5.05,2.74*s,3.62),(5.05,2.74*s,3.62)],.07,m['br'],seg=7,sub=1); None
    for x in(-3.6,3.4): T.cyl((x,.0,4.1),.2,.35,m['ir'],seg=12); T.lathe((x,0,4.26),[(.32,0),(.12,.2),(0,.22)],m['br'],seg=14)
    H=Part('hatch',(0,0,0)); H.box((0,0,4.0),(1.5,1.5,.12),m['ir'],bev=.03); H.box((0,0,4.07),(1.2,1.2,.08),m['red'],bev=.03); H.torus((0,0,4.13),.24,.04,m['br'],seg=16); [H.ball((a*.6,b*.6,4.08),.05,m['br'],seg=7) for a in(1,-1) for b in(1,-1)]
    H=Part('hatch0',(0,0,0)); H.box((0,0,3.99),(1.4,1.4,.05),m['blk'],bev=.01); 
    for i in range(12): a=i*math.pi/6; H.tube([(.78*math.cos(a),.78*math.sin(a),4.0),(.5*math.cos(a+.2),.5*math.sin(a+.2),4.12+.12*(i%3))],[.09,.01],m['ir'] if i%2 else m['wd'],seg=5,sub=2)
    G=Part('gap',(0,0,0)); G.box((0,0,.98),(1.16,3.4,.18),m['ir'],bev=.03); [G.box((0,-1.5+i*.5,1.08),(1.1,.4,.05),m['irl'],bev=.01) for i in range(7)]
    for s in(1,-1):
        for k in range(3): G.box((0,(1.86+k*.26)*s,.86-k*.27),(.95,.28,.07),m['irl'],bev=.015)
        G.tube([(-.5,2.4*s,.3),(-.5,1.8*s,1.1),(-.5,1.75*s,1.95)],.035,m['br'],seg=6); G.tube([(.5,2.4*s,.3),(.5,1.8*s,1.1),(.5,1.75*s,1.95)],.035,m['br'],seg=6)
    L=Part('ladder',(0,0,0)); [L.tube([(-.42,1.25+s*.25,1.1),(-.42,1.25+s*.25,4.2)],.035,m['br'],seg=6,sub=1) for s in(1,-1)]; [L.tube([(-.42,1.0,1.35+k*.34),(-.42,1.5,1.35+k*.34)],.026,m['irl'],seg=5,sub=1) for k in range(8)]
    t6.wagon_more(F,W,T,m); build(nm,2048 if v==0 else 1536,preview=v==0,ang=44)
def loco(v=0,nm='loco'):
    reset(); CALM[0]=.5; m=mats(v); B=Part('body',(0,0,0)); br,ir,red,cu=m['br'],m['ir'],m['red'],m['cu']
    B.box((.2,0,.75),(12.2,3.0,.34),ir,bev=.06)
    for s in(1,-1):
        B.tube([(-6,1.95*s,.4),(-5.3,1.95*s,.16),(4.8,1.95*s,.16),(6.2,1.97*s,.5),(7.1,2.0*s,1.4),(6.9,2.0*s,2.25),(6.2,1.97*s,2.35),(6.0,1.95*s,1.9)],[.1,.15,.16,.17,.16,.13,.09,.04],br,seg=10,sub=6)
        for x in(-4.6,-2.6,1.4,3.2,4.8): B.tube([(x,1.5*s,.8),(x+.1,1.92*s,.22)],.08,ir,seg=6,sub=2)
        B.box((2.9,1.62*s,1.12),(6.2,.5,.1),ir,bev=.03); B.tube([(0,1.86*s,1.24),(5.9,1.86*s,1.24)],.05,br,seg=7,sub=1); 
        for i in range(7): B.tube([(.2+i*.9,1.86*s,1.2),(.2+i*.9,1.86*s,1.72)],.028,br,seg=5,sub=1)
        B.tube([(.1,1.86*s,1.74),(5.8,1.86*s,1.74)],.036,br,seg=6,sub=1); B.tube([(5.3,.9*s,3.25),(3.2,1.28*s,3.0),(.6,1.24*s,3.02),(-.2,1.3*s,2.6)],.07,cu,seg=8); B.cyl((3.6,1.55*s,.95),.34,1.5,red,(0,90,0),seg=18,bev=.05); B.tube([(4.3,1.55*s,.95),(5.0,1.6*s,.6),(5.4,1.7*s,.5)],.06,m['irl'],seg=6)
    B.cyl((2.85,0,2.15),1.32,6.0,red,(0,90,0),seg=36,bev=.1)
    for x in(.05,1.1,2.2,3.3,4.4,5.4): B.torus((x,0,2.15),1.33,.06,br,(0,90,0),seg=36,s2=7)
    for x in(.6,1.65,2.75,3.85,4.9):
        for a in range(-75,76,25): B.ball((x,1.335*math.sin(math.radians(a)),2.15+1.335*math.cos(math.radians(a))),.036,br,seg=6)
    B.cyl((5.95,0,2.15),1.16,.28,ir,(0,90,0),seg=32); B.torus((6.1,0,2.15),.9,.07,br,(0,90,0),seg=30); B.torus((6.12,0,2.15),.5,.04,br,(0,90,0),seg=22); B.cyl((6.14,0,2.15),.26,.12,br,(0,90,0),seg=16)
    for i in range(12): a=math.pi*i/6; B.ball((6.1,1.03*math.cos(a),2.15+1.03*math.sin(a)),.055,br,seg=7)
    for i in range(8): a=math.pi*i/4+.2; B.tube([(6.14,.24*math.cos(a),2.15+.24*math.sin(a)),(6.12,.86*math.cos(a),2.15+.86*math.sin(a))],[.05,.022],br,seg=5,sub=1)
    B.cyl((5.75,0,3.72),.4,.6,br,(0,90,0),seg=22); B.cyl((6.08,0,3.72),.34,.08,m['wn'],(0,90,0),seg=22); B.box((5.7,0,3.4),(.3,.26,.3),ir)
    for i in range(-5,6): B.tube([(6.25,.36*i,1.0),(7.25-.06*i*i*.75,.26*i,.24)],[.07,.06],br if i%2==0 else m['irl'],seg=6,sub=2)
    B.box((6.3,0,1.02),(.24,3.9,.26),red,bev=.05); B.tube([(7.2,0,.22),(6.9,.6,.22),(6.4,1.35,.22)],.07,br,seg=7); B.tube([(7.2,0,.22),(6.9,-.6,.22),(6.4,-1.35,.22)],.07,br,seg=7)
    B.lathe((4.6,0,3.35),[(0,0),(.52,0),(.34,.16),(.34,1.0),(.56,1.34),(.6,1.58),(.5,1.62),(.45,1.45),(0,1.38)],ir,seg=26); B.torus((4.6,0,4.92),.57,.07,br,seg=26); B.cyl((4.6,0,4.76),.42,.04,m['gl'],seg=20)
    for x,r in((2.9,.52),(1.35,.44)): B.lathe((x,0,3.4),[(0,r*1.6),(r*.45,r*1.52),(r*.85,r*1.15),(r,r*.6),(r*1.05,r*.05),(r*1.3,-.1),(0,-.14)],br,seg=24); B.ball((x,0,3.4+r*1.62),.09,cu,seg=8)
    B.tube([(2.1,-.38,3.4),(2.1,-.38,4.0),(2.1,.38,4.0),(2.1,.38,3.4)],.05,ir,seg=7); B.lathe((2.1,0,3.5),[(.28,0),(.21,.13),(.14,.38),(0,.42)],br,seg=18)
    # кабина: пол, топка, приборы
    for i in range(11): B.box((-5.75+i*.5,0,1.08),(.47,5.0,.07),m['fl'] if i%3 else m['fl2'],bev=.014)
    B.box((-3.2,0,.92),(5.7,5.2,.28),ir,bev=.05); [B.box((-3.2,2.62*s,.93),(5.75,.12,.34),red,bev=.03) for s in(1,-1)]
    B.box((-.35,0,2.2),(.5,4.9,2.3),ir,bev=.08); B.cyl((-.66,0,1.95),.8,.3,ir,(0,90,0),seg=28); B.torus((-.82,0,1.95),.7,.11,br,(0,90,0),seg=28); B.cyl((-.8,0,1.95),.62,.06,m['gl'],(0,90,0),seg=26)
    for i in range(-2,3): B.box((-.86,.22*i,1.95),(.06,.06,1.15-.12*i*i),ir,bev=.015)
    B.box((-1.0,0,1.18),(.5,1.5,.1),m['irl'],bev=.02)
    for y,z,r in((1.35,2.7,.26),(-1.35,2.75,.3),(1.95,2.3,.18),(-2.0,2.2,.2),(.0,3.05,.22)): B.cyl((-.66,y,z),r,.12,br,(0,90,0),seg=18); B.cyl((-.73,y,z),r*.8,.03,mat('#f0e4c4',0,.35),(0,90,0),seg=18); B.box((-.76,y+.05,z+.04),(.02,.03,r*1.1),m['blk'],(35,0,0),bev=0)
    for y in(1.5,-1.55,1.05): B.tube([(-.6,y,1.7),(-1.0,y,1.95),(-1.15,y,2.05)],.035,br,seg=6); B.ball((-1.17,y,2.07),.07,mat('#a3172b'),seg=9)
    [B.tube([(-.66,y,3.2),(-.7,y*.8,2.5),(-.66,y*.6,1.5)],.05,cu,seg=7) for y in(2.1,-2.1)]
    m2=m
    P=Part('cabN',(0,0,0)); Q_=Part('cabS',(0,0,0)); QL=Part('cabSl',(0,0,0))
    for pt,s,low in((P,1,0),(Q_,-1,0),(QL,-1,1)):
        for i in range(12): pt.box((-5.7+i*.47,2.6*s,FL+.45),(.45,.13,.9),m['rd'],bev=.018)
        pt.box((-3.1,2.6*s,2.02),(5.6,.26,.09),br,bev=.03)
        if low: continue
        for x in(-5.75,-3.1,-.45): pt.box((x,2.6*s,2.8),(.34,.2,1.6),m['rd'],bev=.03); pt.box((x,2.71*s,2.8),(.12,.05,1.5),br,bev=.015)
        pt.box((-3.1,2.6*s,3.45),(5.7,.2,.34),m['rd'],bev=.03)
    C=Part('cabE',(0,0,0)); [C.box((-5.85,1.8*s,2.3),(.13,1.5,2.4),m['rd'],bev=.03) for s in(1,-1)]; C.box((-5.85,0,3.45),(.15,2.2,.34),m['rd'],bev=.03)
    T=Part('roof',(0,0,0))
    for i in range(7): a=(i-3)/3; T.box((-3.0,a*2.4,3.88-.24*a*a),(6.3,.82,.12),red if i%2 else mat('#35323f',.4,0,'paint',k=.6),(a*-13,0,0),bev=.03)
    for x in(-6.1,-3,.1): T.tube([(x,-2.8,3.64),(x,-1.5,3.9),(x,0,3.97),(x,1.5,3.9),(x,2.8,3.64)],.055,br,seg=7)
    T.ball((-3,0,4.0),(.42,.42,.2),br,seg=16)
    W=Part('gear',(0,1.62,.62)); W.torus((0,1.62,.62),.56,.075,br,(90,0,0),seg=26); W.cyl((0,1.62,.62),.13,.18,ir,(90,0,0),seg=12); [W.box((0,1.62,.62),(1.06,.06,.09),br,(0,i*45,0),bev=.012) for i in range(4)]
    t6.loco_more(B,T,P,Q_,QL,m); build(nm,2048 if v==0 else 1536,preview=v==0,ang=44)
def inside():
    reset(); CALM[0]=.6; m=mats(0); br,ir,wd,wdd=m['br'],m['ir'],m['wd'],m['wdd']; vel=mat('#6b1a2a',0,0,'cloth'); grn=mat('#1f4a44',0,0,'cloth'); wh=mat('#d9d2c4',0,0,'cloth'); stl=mat('#7a8290',1); coal=mat('#26232c',0,0,'rust'); 
    def lamp(P,x,y=0): P.tube([(x,y,3.7),(x,y,3.35)],.02,br,seg=5,sub=1); P.lathe((x,y,3.1),[(.05,.25),(.2,.05),(.22,0),(0,.02)],br,seg=12); P.ball((x,y,3.08),.1,m['wn'],seg=8)
    P=Part('coach',(0,0,0))
    for x in(-3.3,-.6,2.3):
        for s in(1,-1):
            for d in(-1,1): P.box((x+d*.72,1.62*s,1.42),(.5,1.1,.32),vel,bev=.09,seg=3); P.box((x+d*.98,1.62*s,1.85),(.16,1.1,.8),vel,(0,d*8,0),bev=.06,seg=3); P.box((x+d*1.07,1.62*s,1.8),(.06,1.16,.95),wd,(0,d*8,0),bev=.02)
            P.box((x,1.75*s,1.78),(.55,.85,.06),wd,bev=.02); P.cyl((x,1.75*s,1.45),.05,.65,br,seg=7); P.lathe((x,1.9*s,1.81),[(.07,0),(.05,.1),(.13,.16),(.02,.3),(0,.3)],br,seg=10); P.ball((x,1.9*s,1.99),.06,m['wn'],seg=7)
    P.box((0,0,1.13),(9.2,1.0,.03),mat('#7a2433',0,0,'cloth'),bev=.01); [P.box((0,.44*s,1.14),(9.2,.06,.03),br,bev=.008) for s in(1,-1)]
    P=Part('gun',(0,0,0))
    for x in(-3.6,3.7):
        for s in(1,-1): P.box((x,1.95*s,1.45),(1.3,.6,.68),mat('#3f4a38',0,0,'wood',k=.5),bev=.04); P.box((x,1.95*s,1.82),(1.34,.64,.07),ir,bev=.02); P.box((x,1.62*s,1.5),(.3,.04,.2),br,bev=.01); [P.cyl((x-.4+.2*k,1.95*s,1.95),.06,.22,br,seg=8) for k in range(5)]
    P.box((0,0,1.13),(9.2,1.4,.03),mat('#4a4438',0,0,'cloth'),bev=.01)
    G=Part('mg',(0,0,0)); G.cyl((0,0,1.3),.28,.36,ir,seg=14); G.cyl((0,0,1.75),.09,.7,ir,seg=9); G.box((0,.05,2.18),(.34,.95,.3),stl,bev=.05); G.cyl((0,.95,2.22),.08,1.1,stl,(90,0,0),seg=10); [G.torus((0,.6+i*.14,2.22),.11,.025,br,(90,0,0),seg=10,s2=5) for i in range(6)]; G.cyl((0,1.55,2.22),.12,.16,br,(90,0,0),seg=10); G.cyl((.3,.05,2.1),.26,.22,br,(0,90,0),seg=16); [G.tube([(s*.1,-.4,2.2),(s*.24,-.62,2.25),(s*.24,-.66,2.4)],.04,wd,seg=6) for s in(1,-1)]; G.box((0,.5,2.45),(.95,.05,.55),ir,(-8,0,0),bev=.03)
    P=Part('med',(0,0,0))
    for x in(-3.2,.2):
        for s in(1,-1): P.box((x,1.72*s,1.42),(2.1,.95,.14),stl,bev=.03); P.box((x,1.72*s,1.56),(2.0,.88,.18),wh,bev=.07,seg=3); P.box((x-.75,1.72*s,1.7),(.42,.7,.14),wh,bev=.06,seg=3); P.box((x+.35,1.72*s,1.67),(1.1,.92,.08),grn,bev=.03); [P.cyl((x+a*.95,(1.72+b*.4)*s,1.25),.03,.32,stl,seg=6) for a in(1,-1) for b in(1,-1)]
    P.lathe((3.6,1.5,1.1),[(0,0),(.5,0),(.52,.1),(.44,.2),(.5,.9),(.36,1.05),(.14,1.1),(.13,2.6),(0,2.6)],ir,seg=20); P.box((3.14,1.5,1.6),(.08,.5,.42),m['gl'],bev=.02); P.torus((3.6,1.5,2.02),.47,.04,br,seg=20)
    P.box((3.7,-1.8,1.75),(1.0,.7,1.3),wh,bev=.04); P.box((3.7,-1.44,1.95),(.3,.03,.09),mat('#c21f2f',0,.3),bev=0); P.box((3.7,-1.44,1.95),(.09,.03,.3),mat('#c21f2f',0,.3),bev=0); [P.cyl((3.35+k*.18,-1.8,2.5),.05,.2,mat(('#7fd6a0','#ff8a5c','#8fb6ff','#e8d06a')[k%4],0,.4),seg=7) for k in range(5)]
    P=Part('work',(0,0,0)); P.box((-2.4,1.8,1.85),(3.0,.95,.12),wd,bev=.03); [P.box((-2.4+a*1.3,1.8,1.5),(.14,.8,.7),wdd,bev=.02) for a in(1,-1)]; P.box((-1.5,1.75,2.02),(.4,.3,.24),ir,bev=.03); P.cyl((-1.5,1.4,2.02),.04,.4,br,(90,0,0),seg=6)
    for i in range(5): P.tube([(-3.6+i*.35,1.95,1.95),(-3.5+i*.35,1.6,1.97)],[.03,.05],(stl,br,wd)[i%3],seg=6,sub=2)
    P.cyl((2.8,1.55,1.85),.62,1.5,m['cu'],seg=22,bev=.08); [P.torus((2.8,1.55,z),.63,.05,br,seg=22) for z in(1.3,1.9,2.45)]; P.tube([(2.8,1.55,2.6),(2.8,1.55,3.1),(1.6,1.9,3.2),(.6,2.2,3.0)],.07,br,seg=8); P.cyl((2.4,1.08,1.95),.18,.06,mat('#f0e4c4',0,.4),(50,0,30),seg=14)
    for s,x in((-1,-3.2),(-1,-.6),(-1,2.4)): P.box((x,1.95*s,1.5),(1.5,.55,.8),wdd,bev=.03); [P.box((x-.5+k*.34,1.95*s,1.95),(.28,.4,.1),(wd,ir,br)[k%3],(0,0,k*13),bev=.02) for k in range(4)]
    [P.torus((3.9,-1.2,1.2+k*.1),.34-.03*k,.06,ir,seg=16) for k in range(3)]
    P=Part('coal',(0,0,0)); R=random.Random(3)
    for s in(1,-1):
        P.box((-.4,1.05*s,1.45),(8.0,.1,.7),wdd,bev=.02)
        for i in range(70): x=R.uniform(-4.2,3.4); q=R.uniform(.18,.38); P.box((x,(1.3+R.random()*.95)*s,1.25+R.random()*.62),(q*1.2,q,q),coal,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)),bev=.05)
        for i in range(9): P.ball((R.uniform(-4,3.2),(1.4+R.random()*.7)*s,1.9),.09,m['gl'],seg=6)
    P.tube([(4.2,0,1.3),(4.2,0,2.4),(4.6,0,2.7)],.12,ir,seg=8); P.torus((4.2,0,1.6),.26,.05,br,(20,0,0))
    # ёлочный вагон: ёлка, ящик угля, подарки
    T=Part('tree',(0,0,1.1)); g1=mat('#1f4a34',0,0,'fur',light='#5f9a62'); T.cyl((0,0,1.5),.24,.9,wd,seg=10); T.box((0,0,1.25),(1.3,1.3,.34),m['red'],bev=.06); T.box((0,0,1.25),(1.36,.2,.36),br,bev=.02); T.box((0,0,1.25),(.2,1.36,.36),br,bev=.02)
    for k,(z,r,n) in enumerate(((1.95,1.75,17),(2.65,1.45,15),(3.35,1.14,13),(4.0,.82,11),(4.6,.52,8),(5.1,.27,6))):
        T.lathe((0,0,z),[(0,.65),(r*.35,.4),(r*.8,0),(0,.03)],g1,seg=n*2,jit=.05)
        for i in range(n):
            a=2*math.pi*(i+.5*(k%2))/n; ca,sa=math.cos(a),math.sin(a); T.tube([(.2*r*ca,.2*r*sa,z+.45),(.7*r*ca,.7*r*sa,z+.12),(1.06*r*ca,1.06*r*sa,z-.16)],[.12*r+.05,.13*r+.05,.014],g1,seg=6,sub=3)
            if i%3==0: T.ball((.97*r*ca,.97*r*sa,z-.05),.11,SN(),seg=7,jit=.03)
            elif i%3==1: T.ball((.92*r*ca,.92*r*sa,z-.2),.1,mat(('#c21f2f','#d8a840','#3f7fb0')[(i+k)%3],.6),seg=10)
    cols=['#ffcf4a','#ff4a3a','#5ad8ff','#8dff5c']
    for i in range(52): t=i/51; a=t*2*math.pi*5.4; r=1.72*(1-t)+.14; T.ball((r*math.cos(a),r*math.sin(a),2.0+t*3.1),.07,mat(cols[i%4],0,1),seg=7)
    for i in range(8): a=math.pi*i/4; T.tube([(.06*math.cos(a),0,5.75+.06*math.sin(a)),((.6 if i%2==0 else .33)*math.cos(a),0,5.75+(.6 if i%2==0 else .33)*math.sin(a))],[.11,.01],mat('#ffd24a',.3,.8),seg=5,sub=2)
    T.ball((0,0,5.75),(.18,.12,.18),mat('#fff0a0',0,1),seg=10)
    C=Part('coalbox',(0,0,0)); C.box((0,0,1.42),(1.5,1.5,.62),wdd,bev=.03); [C.box((0,.76*s,1.42),(1.6,.08,.7),wd,bev=.02) for s in(1,-1)]; [C.box((.76*s,0,1.42),(.08,1.6,.7),wd,bev=.02) for s in(1,-1)]
    for i in range(46): q=R.uniform(.16,.32); C.box((R.uniform(-.55,.55),R.uniform(-.55,.55),1.72+R.uniform(0,.24)),(q*1.2,q,q),coal,(R.uniform(0,90),R.uniform(0,90),R.uniform(0,90)),bev=.05)
    for i in range(6): C.ball((R.uniform(-.5,.5),R.uniform(-.5,.5),1.92),.09,m['gl'],seg=6)
    C.tube([(.9,-.5,1.12),(1.0,-.6,1.9),(1.02,-.62,2.5)],.035,wd,seg=6); C.box((.93,-.52,1.2),(.3,.06,.34),ir,bev=.03)
    P=Part('gifts',(0,0,0))
    for x,y,q,c in((-3.6,1.6,.85,'#2f6b4a'),(-2.8,1.85,.55,'#c9963a'),(-3.7,-1.7,.7,'#3a5f96'),(-2.9,-1.6,.5,'#8f1f2a'),(2.6,1.8,.6,'#5c2a6e'),(-3.5,1.65,1.0,'#c9963a')):
        z=1.1+q/2 if c!='#c9963a' or q<.9 else 2.2; q=min(q,.85) if z<2 else .45; P.box((x,y,z),(q,q,q),mat(c,0,0,'cloth'),(0,0,x*40),bev=.04); P.box((x,y,z),(q+.03,q*.2,q+.03),br,(0,0,x*40),bev=.01); P.box((x,y,z),(q*.2,q+.03,q+.03),br,(0,0,x*40),bev=.01); [P.torus((x+.1*s,y,z+q/2+.06),.09,.028,br,(70,0,90*s),seg=9,s2=5) for s in(1,-1)]
    # навесное
    A=Part('ram',(0,0,0)); st=mat('#8b93a3',1,light='#e8eefc')
    for s in(1,-1): A.plate([(6.3,0),(8.2,0),(6.7,1.9*s),(6.2,2.2*s)] if s>0 else [(6.2,-2.2),(6.7,-1.9),(8.2,0),(6.3,0)],.25,1.0,st,bev=.05)
    for i in range(5):
        for s in(1,-1): t=i/4; A.lathe((8.2-1.4*t,1.8*t*s,.9),[(.12,0),(.05,.3),(0,.55)],br,(0,90,s*48*(.3+t*.4)),seg=8)
    A=Part('vent',(0,0,0)); A.cyl((0,0,.95),.12,.3,br,(90,0,0),seg=10); A.lathe((0,.25,.95),[(.1,0),(.22,.18),(.2,.2),(0,.05)],br,(-90,0,0),seg=12); A.torus((0,-.02,1.02),.15,.03,mat('#a3172b'),(90,0,0),seg=12)
    A=Part('spike',(0,0,0)); [A.lathe((-1.3+i*.65,.08,1.25+.35*(i%2)),[(.1,0),(.04,.3),(0,.5)],st,(-90,0,0),seg=7) for i in range(5)]
    t6.rooms(PARTS,m); build('inside',2048,preview=False,ang=44)
F=dict(wagon=wagon,loco=loco,inside=inside)
if __name__=='__main__':
    a=sys.argv[1:] or ['wagon','loco','inside']
    for k in a:
        if k=='skins': [ (wagon(v,f'wagon_{v}'),loco(v,f'loco_{v}')) for v in(1,2,3)]
        else: F[k]()
