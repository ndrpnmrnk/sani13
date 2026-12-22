import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def snowcap(P,loc,size,rot=(0,0,0),h=.12):
    # мягкий сугроб: приплюснутый эллипсоид, без прямых углов
    P.ball((loc[0],loc[1],loc[2]-h*.2),(size[0]*.5,size[1]*.5,h*1.25+.03),SN(),rot,seg=22,jit=.025,js=1.6)
def SN(): return mat('#8493b3',0,0,'snow',light='#b7c5e0',dark='#4a5a86',edge=.1)
def train():
    reset(); red=mat('#7a1420',0,0,'rust',k=.5,light='#c23a3a'); rd=mat('#430a14'); br=mat('#c08a34',1); brd=mat('#7d5420',1,0,'rust'); ir=mat('#3b3a44',1,0,'rust',k=.5); irl=mat('#686874',1); blk=mat('#19171e'); gl=mat('#ff7a1f',0,1,light='#ffd977'); wd=mat('#5b3520',0,0,'wood',k=.5); cu=mat('#9a4a24',1); wn=mat('#ffd27a',0,1)
    B=Part('body',(0,0,0))
    # chassis + sleigh runners curling up at the front
    B.box((-.3,0,.62),(8.6,1.7,.28),ir,bev=.06)
    for s in (1,-1):
        B.tube([(-4.9,1.12*s,.35),(-4.2,1.12*s,.14),(0,1.12*s,.12),(3.8,1.12*s,.14),(4.9,1.14*s,.45),(5.35,1.16*s,1.1),(5.05,1.16*s,1.62),(4.6,1.14*s,1.45)],[.09,.12,.13,.13,.12,.11,.09,.05],br,seg=9,sub=6)
        for x in (-3.8,-2.4,-1,.6,2.0,3.4): B.tube([(x,.8*s,.7),(x+.08,1.1*s,.16)],.06,ir,seg=6)
        B.box((-.4,.93*s,.95),(8.0,.1,.42),red,bev=.04); B.tube([(-4.3,.99*s,1.17),(3.7,.99*s,1.17)],.035,br,seg=6,sub=2); B.tube([(-4.3,.99*s,.75),(3.7,.99*s,.75)],.03,br,seg=6,sub=2)
    # boiler
    B.cyl((1.75,0,1.55),.8,3.9,red,(0,90,0),seg=30,bev=.08)
    for x in (.0,.75,1.5,2.25,3.0,3.55): B.torus((x,0,1.55),.805,.045,br,(0,90,0),seg=30,s2=7)
    for x in (.38,1.12,1.88,2.62,3.28):
        for a in (-60,-30,0,30,60): B.ball((x,.81*math.sin(math.radians(a)),1.55+.81*math.cos(math.radians(a))),.028,br,seg=6)
    B.cyl((3.78,0,1.55),.7,.2,ir,(0,90,0),seg=28); B.torus((3.88,0,1.55),.52,.05,br,(0,90,0),seg=24); B.cyl((3.92,0,1.55),.2,.12,br,(0,90,0),seg=16)
    for i in range(8): a=math.pi*i/4; B.ball((3.9,.6*math.cos(a),1.55+.6*math.sin(a)),.04,br,seg=6)
    # headlamp + star, cowcatcher
    B.cyl((3.75,0,2.5),.24,.34,br,(0,90,0),seg=18); B.cyl((3.94,0,2.5),.2,.06,wn,(0,90,0),seg=18); B.box((3.7,0,2.28),(.2,.16,.16),ir)
    for i in range(-4,5): B.tube([(4.05,.24*i,.85),(4.75-.055*abs(i)*2.2,.17*i,.22)],[.05,.045],br if i%2==0 else irl,seg=6,sub=2)
    B.box((4.1,0,.86),(.16,2.0,.18),red,bev=.04); B.tube([(4.72,0,.2),(4.5,.4,.2),(4.25,.72,.2)],.05,br,seg=6); B.tube([(4.72,0,.2),(4.5,-.4,.2),(4.25,-.72,.2)],.05,br,seg=6)
    # chimney, domes, bell
    B.lathe((2.95,0,2.25),[(0,0),(.3,0),(.2,.1),(.2,.62),(.34,.84),(.36,.98),(.3,1.0),(.27,.9),(0,.86)],ir,seg=22); B.torus((2.95,0,3.2),.345,.045,br,seg=22); B.cyl((2.95,0,3.12),.25,.03,gl,seg=16)
    B.lathe((1.85,0,2.3),[(0,.5),(.14,.48),(.27,.36),(.31,.18),(.33,.02),(.4,-.06),(0,-.08)],br,seg=22); B.lathe((.75,0,2.3),[(0,.42),(.12,.4),(.22,.3),(.26,.12),(.32,-.05),(0,-.08)],br,seg=20); B.ball((.75,0,2.75),.06,cu,seg=8)
    B.tube([(1.3,-.24,2.3),(1.3,-.24,2.66),(1.3,.24,2.66),(1.3,.24,2.3)],.035,ir,seg=6); B.lathe((1.3,0,2.36),[(.17,0),(.13,.08),(.09,.24),(0,.27)],br,seg=16)
    for s in (1,-1): B.tube([(3.4,.5*s,2.2),(1.6,.66*s,2.12),(0,.62*s,2.18),(-.5,.7*s,1.9)],.045,cu,seg=7); B.tube([(.75,.2*s,2.4),(.8,.75*s,2.05),(.9,.92*s,1.3)],.04,cu,seg=7)
    # cabin with open top deck and furnace
    B.box((-.95,0,1.15),(1.7,1.95,.8),red,bev=.06); B.box((-.25,0,1.9),(.16,2.0,1.35),red,bev=.05); 
    for s in (1,-1): B.box((-.95,.95*s,1.95),(1.5,.09,.7),red,bev=.03); B.box((-.75,1.0*s,2.05),(.6,.03,.42),wn,bev=.01); B.box((-.24,.6*s,2.2),(.19,.42,.44),wn,bev=.02)
    B.box((-.6,0,2.66),(1.05,2.2,.1),ir,bev=.04); B.box((-.6,0,2.73),(.8,1.7,.06),red,bev=.02)
    for i in range(5): B.box((-.95+i*.18,0,2.77),(.05,2.1,.03),br,bev=.01)
    B.ball((-.6,0,2.8),(.2,.2,.1),br,seg=14)
    # furnace mouth on rear deck, wide & glowing upward
    B.cyl((-1.75,0,1.6),.62,.5,ir,seg=26,bev=.05); B.torus((-1.75,0,1.86),.56,.09,br,seg=28); B.cyl((-1.75,0,1.83),.5,.04,gl,seg=24)
    for i in range(6): a=math.pi*i/3; B.box((-1.75+.35*math.cos(a),.35*math.sin(a),1.87),(.42,.05,.05),ir,(0,0,math.degrees(a)),bev=.012)
    for i in range(8): a=2*math.pi*i/8; B.ball((-1.75+.66*math.cos(a),.66*math.sin(a),1.83),.05,brd,seg=7)
    # tender : sleigh box with curled back, presents, coal
    B.box((-3.45,0,.98),(2.3,1.9,.42),red,bev=.08)
    for s in (1,-1): B.tube([(-2.4,.95*s,1.2),(-3.4,.98*s,1.35),(-4.3,1.0*s,1.65),(-4.75,1.0*s,2.1),(-4.55,1.0*s,2.4),(-4.3,.98*s,2.2)],[.07,.08,.09,.09,.07,.04],br,seg=8); B.box((-3.4,.93*s,1.3),(2.0,.08,.4),red,(0,5,0),bev=.03)
    B.box((-4.5,0,1.5),(.14,1.95,1.05),red,(0,-14,0),bev=.05); B.box((-3.4,0,1.2),(2.0,1.7,.1),wd,bev=.02)
    for x,y,z,r,c in ((-2.75,.6,1.42,12,'#2f6b4a'),(-2.7,-.55,1.42,-20,'#c9963a'),(-4.05,.62,1.42,30,'#3a5f96'),(-4.0,-.6,1.4,8,'#5c2a6e')):
        q=random.uniform(.4,.5); B.box((x,y,z),(q,q,q),mat(c,0,0,'cloth'),(0,0,r),bev=.03); B.box((x,y,z),(q+.02,.09,q+.02),br,(0,0,r),bev=.01); B.box((x,y,z),(.09,q+.02,q+.02),br,(0,0,r),bev=.01)
    snowcap(B,(-.95,.0,2.77),(.35,1.9,0),h=.12)
    # Christmas tree in tender
    T=Part('tree',(-3.4,0,1.2)); g1=mat('#1f4a34',0,0,'fur',light='#5f9a62'); 
    T.cyl((-3.4,0,1.45),.13,.6,wd,seg=9)
    for k,(z,r,n) in enumerate(((1.75,1.02,15),(2.2,.84,13),(2.65,.64,11),(3.08,.44,9),(3.45,.24,7))):
        T.lathe((-3.4,0,z),[(0,.42),(r*.35,.25),(r*.8,.0),(0,.02)],g1,seg=n*2,jit=.03)
        for i in range(n):
            a=2*math.pi*(i+.5*(k%2))/n; ca,sa=math.cos(a),math.sin(a); T.tube([(-3.4+.2*r*ca,.2*r*sa,z+.3),(-3.4+.7*r*ca,.7*r*sa,z+.08),(-3.4+1.06*r*ca,1.06*r*sa,z-.1)],[.13*r+.04,.14*r+.04,.012],g1,seg=6,sub=3)
            if i%3==0: T.ball((-3.4+.98*r*ca,.98*r*sa,z-.04),.07,SN(),seg=7,jit=.02)
    cols=['#ffcf4a','#ff4a3a','#5ad8ff','#8dff5c']
    for i in range(34): t=i/33; a=t*2*math.pi*4.2; r=1.02*(1-t)+.14; T.ball((-3.4+r*math.cos(a),r*math.sin(a),1.85+t*1.75),.052,mat(cols[i%4],0,1),seg=7)
    for i in range(8): 
        a=math.pi*i/4; T.tube([(-3.4+.04*math.cos(a),.04*math.sin(a),3.98),(-3.4+(.4 if i%2==0 else .23)*math.cos(a),(.4 if i%2==0 else .23)*math.sin(a),3.98)],[.075,.008],mat('#ffd24a',.3,.8),seg=5,sub=2)
    T.ball((-3.4,0,3.98),.12,mat('#fff0a0',0,1),seg=10)
    W=Part('gear',(1.3,1.08,.55)); W.torus((1.3,1.08,.55),.42,.06,br,(90,0,0),seg=22); W.cyl((1.3,1.08,.55),.1,.14,ir,(90,0,0),seg=10)
    for i in range(6): a=i*60; W.box((1.3,1.08,.55),(.8,.05,.07),br,(0,a,0),bev=.01)
    build('train',2048)
NE=dict(r='#ff3a4e',c='#4ae0ff',y='#ffb43a',v='#c85cff',g='#7dff7a')
def win(P,x,z,w,h,y,lit,fr,arch=False):
    c={0:mat('#141826'),1:mat('#ffb95a',0,.8,light='#ffe9b0'),2:mat('#8fb6d8',0,.35)}[lit]
    P.box((x,y+.02,z),(w,.16,h),c,bev=0); P.box((x,y-.05,z-h/2-.06),(w+.24,.24,.12),fr,bev=.03); P.box((x,y-.07,z+h/2+.07),(w+.3,.3,.16),fr,bev=.03)
    for s in (1,-1): P.box((x+s*(w/2+.06),y-.05,z),(.14,.26,h),fr,bev=.03)
    P.box((x,y-.08,z),(.09,.08,h),fr,bev=0); P.box((x,y-.085,z+h*.12),(w,.08,.09),fr,bev=0)
    P.box((x,y-.1,z-h/2+.02),(w+.2,.2,.07),SN(),bev=.03,jit=.02,js=4)
def neon(P,pts,c,y,r=.05,z=0): P.tube([(a,y,b+z) for a,b in pts],r,mat(NE[c],0,1),seg=7,sub=3)
def tank(P,x,y,z,s=1):
    wd=mat('#5b3a26',0,0,'wood',k=.5); ir=mat('#3b3a44',1,0,'rust')
    for a in (45,135,225,315): P.cyl((x+.7*s*math.cos(math.radians(a)),y+.7*s*math.sin(math.radians(a)),z+.5*s),.06*s,1.0*s,ir,seg=6)
    P.cyl((x,y,z+1.7*s),.95*s,1.5*s,wd,seg=20); 
    for k in (1.15,1.7,2.25): P.torus((x,y,z+k*s),.96*s,.03*s,ir,seg=20,s2=5)
    P.lathe((x,y,z+2.45*s),[(1.08*s,0),(.55*s,.38*s),(0,.62*s)],SN(),seg=20,jit=.05)
def roofstuff(P,W,D,H,y0,seed):
    R=random.Random(seed); ir=mat('#4a4852',1,0,'rust'); bk=mat('#6b3a30',0,0,'brick')
    for i in range(5):
        x=R.uniform(-W/2+1,W/2-1); y=y0+R.uniform(1.4,D-1.2); k=R.choice('vcs')
        if k=='v': P.cyl((x,y,H+.35),.18,.7,ir,seg=10); P.lathe((x,y,H+.7),[(.3,0),(.12,.22),(0,.24)],ir,seg=12)
        elif k=='c': P.box((x,y,H+.6),(.7,.6,1.2),bk,bev=.03); P.box((x,y,H+1.24),(.86,.76,.12),ir,bev=.03); P.cyl((x,y,H+1.4),.14,.3,ir,seg=8)
        else: P.box((x,y,H+.2),(1.4,1.0,.4),ir,bev=.05); P.box((x,y,H+.42),(1.15,.78,.05),mat('#ffb95a',0,.7,light='#ffe9b0'),bev=.01); [P.box((x-.38+j*.38,y,H+.46),(.05,.8,.05),ir,bev=0) for j in range(3)]
def shell(P,W,D,H,wall,trim,y0=0,cor=True,roof=True):
    P.box((0,y0+D/2,H/2),(W,D,H),wall,bev=.03)
    if cor: P.box((0,y0+.0,H-.1),(W+.3,.5,.34),trim,bev=.07); P.box((0,y0+.05,3.45),(W+.1,.3,.2),trim,bev=.04)
    for a in ((0,y0+.12,W+.2,.24),(0,y0+D-.12,W+.2,.24)): P.box((a[0],a[1],H+.2),(a[2],a[3],.5),trim,bev=.05); snowcap(P,(a[0],a[1],H+.46),(a[2],a[3]+.08,0),h=.1)
    for s in (1,-1): P.box((s*(W/2-.1),y0+D/2,H+.2),(.24,D,.5),trim,bev=.05); snowcap(P,(s*(W/2-.1),y0+D/2,H+.46),(.32,D,0),h=.1)
    if roof: P.box((0,y0+D/2,H+.04),(W-.3,D-.3,.1),SN(),bev=.03)
    # icicles
    for i in range(int(W*2.2)): P.lathe((-W/2+.3+i/2.2,y0-.2,H-.26),[(.045,0),(0,-random.uniform(.15,.5))],SN(),seg=5)
def awning(P,x,w,z,c1,c2,y=0,d=1.1):
    n=max(4,int(w/.4))
    for i in range(n): P.box((x-w/2+w*(i+.5)/n,y-d/2,z),(w/n,d+.12,.06),c1 if i%2 else c2,(24,0,0),bev=.012); P.ball((x-w/2+w*(i+.5)/n,y-d+.0,z-.27),(w/n/2,.03,.11),c1 if i%2 else c2,seg=8)
    P.box((x,y-d*.34,z+.12),(w*.96,d*.55,.07),SN(),(24,0,0),bev=.03,jit=.03,js=3)
def shopfront(P,x,w,y,lit,fr,door=True):
    P.box((x,y-.02,1.45),(w,.2,2.7),fr,bev=.04); P.box((x-(.5 if door else 0),y-.14,1.55),(w-(1.5 if door else .4),.06,1.8),mat('#ffb95a',0,.8,light='#ffe9b0') if lit else mat('#1a2030'),bev=0)
    k=int((w-1.4)/.8)
    for i in range(k+1): P.box((x-(.5 if door else 0)-(w-1.5)/2+i*(w-1.5)/max(1,k),y-.18,1.55),(.07,.08,1.8),fr,bev=.01)
    if door: P.box((x+w/2-.6,y-.14,1.2),(.9,.08,2.2),mat('#3a2018',0,0,'wood'),bev=.02); P.box((x+w/2-.6,y-.19,1.6),(.5,.04,1.0),mat('#ffb95a',0,.8,light='#ffe9b0'),bev=0); P.ball((x+w/2-.92,y-.24,1.15),.05,mat('#c08a34',1),seg=7)
def _c(): reset(); CALM[0]=.35
def b1():   # cabaret
    _c(); wall=mat('#4a2433',0,0,'brick'); tr=mat('#a8885a',0,0,'paint',light='#e8cf98'); br=mat('#c08a34',1); fr=mat('#2a1a22'); P=Part('b',(0,0,0)); W,D,H=12,9,7.2
    shell(P,W,D,H,wall,tr); shopfront(P,0,5.2,0,1,fr,False)
    for x in (-4.6,-3.2,3.2,4.6): win(P,x,5.1,.95,1.7,0,1 if x in(-4.6,3.2) else 0,tr); win(P,x,1.9,.95,1.6,0,2 if x>4 else 0,tr)
    for x in (-1.3,0,1.3): win(P,x,5.1,.9,1.9,0,1,tr)
    P.box((0,-1.1,3.3),(6.0,2.3,.42),br,bev=.08); P.box((0,-1.1,3.55),(5.6,2.0,.12),fr,bev=.03)
    for i in range(20): P.ball((-2.85+i*.3,-2.27,3.3),.07,mat('#ffd98a',0,1),seg=7)
    for i in range(7):
        for s in(1,-1): P.ball((3.02*s,-.25-i*.3,3.3),.07,mat('#ffd98a',0,1),seg=7)
    for i in range(9): a=math.radians(20*i+10); P.tube([(.3*math.cos(a),-1.0,3.62),(2.3*math.cos(a),-1.0-1.0*math.sin(a)*.9,3.66)],[.05,.09],br,seg=6,sub=2)
    neon(P,[(-.9,4.0),(-.4,4.55),(0,4.05),(.4,4.55),(.9,4.0)],'r',-2.1,.06); P.torus((0,-2.1,4.35),.75,.05,mat(NE['c'],0,1),(90,0,0),seg=26,s2=6)
    P.box((-5.4,-.75,5.0),(.22,1.2,3.4),fr,bev=.05); 
    for s in(1,-1): P.tube([(-5.4+.14*s,-1.2,3.5),(-5.4+.14*s,-1.2,6.5),(-5.4+.14*s,-.3,6.5),(-5.4+.14*s,-.3,3.5)],.045,mat(NE['r'],0,1),seg=6,sub=2)
    roofstuff(P,W,D,H,0,3); P.box((2.5,5,H+.8),(3.4,2.6,1.6),wall,bev=.04); snowcap(P,(2.5,5,H+1.62),(3.6,2.8,0),h=.2); build('b1',1536)
def b2():   # brick walk-up with shops, fire escape
    _c(); wall=mat('#5e2f28',0,0,'brick'); tr=mat('#7c7484'); ir=mat('#33323c',1,0,'rust'); fr=mat('#1f3a36'); P=Part('b',(0,0,0)); W,D,H=11,8.5,7.6
    shell(P,W,D,H,wall,tr); shopfront(P,-2.9,4.2,0,1,fr); shopfront(P,2.6,4.6,0,0,mat('#4a1f24'))
    awning(P,-2.9,4.4,2.95,mat('#8f1f2a',0,0,'cloth'),mat('#d9ccb0',0,0,'cloth')); awning(P,2.6,4.8,2.95,mat('#1f4a4c',0,0,'cloth'),mat('#d9ccb0',0,0,'cloth'))
    for i,x in enumerate((-4.4,-2.6,-.8,1.0,2.8,4.5)): win(P,x,5.2,.95,1.7,0,(1,0,1,0,0,1)[i],tr)
    P.box((-1.7,-.75,4.1),(3.2,1.3,.07),ir,bev=.01)
    for i in range(12): P.tube([(-3.25+i*.28,-1.38,4.1),(-3.25+i*.28,-1.38,4.95)],.022,ir,seg=5,sub=1)
    P.tube([(-3.3,-1.38,4.97),(-.1,-1.38,4.97)],.035,ir,seg=6,sub=1); snowcap(P,(-1.7,-.75,4.14),(3.0,1.1,0),h=.08)
    P.box((5.0,-.6,5.0),(.18,1.0,1.7),fr,bev=.04); neon(P,[(4.86,4.3),(4.86,5.7)],'y',-1.0,.05); 
    P.torus((5.0,-.6,5.1),.32,.045,mat(NE['g'],0,1),(0,90,0),seg=18,s2=6)
    roofstuff(P,W,D,H,0,8); tank(P,2.8,5.2,H,.95); build('b2',1536)
def b3():   # deco bank, setbacks and eagles
    _c(); st=mat('#5c6072',0,0,'paint',light='#a3a8bd'); st2=mat('#484b5e',0,0,'paint'); br=mat('#c08a34',1); P=Part('b',(0,0,0)); W,D,H=10,9,6.4
    shell(P,W,D,H,st,st2); P.box((0,5.2,H+1.3),(7.4,6,2.6),st,bev=.06); P.box((0,5.4,H+3.2),(4.6,4.2,1.6),st2,bev=.06); snowcap(P,(0,5.2,H+2.6),(7.6,6.2,0),h=.16); snowcap(P,(0,5.4,H+4.0),(4.7,4.3,0),h=.2)
    P.cyl((0,5.4,H+4.6),.5,1.3,br,r2=.12,seg=14); P.ball((0,5.4,H+5.4),.24,mat('#ffcf6a',0,1),seg=12)
    for i in range(8):
        x=-4.55+i*1.3; P.box((x,-.18,3.1),(.42,.5,6.2),st2,bev=.07); P.box((x,-.3,6.3),(.5,.6,.35),br,bev=.05)
    for i in range(7):
        x=-3.9+i*1.3
        if i!=3: win(P,x,4.8,.62,1.9,0,1 if i in(1,5,6) else 0,br); win(P,x,1.8,.62,2.0,0,2 if i%2 else 0,br)
    P.box((0,-.3,1.7),(1.5,.4,3.4),br,bev=.06); P.box((0,-.5,1.5),(1.0,.1,2.8),mat('#2a1a16'),bev=.02); P.box((0,-.56,1.5),(.06,.04,2.8),br,bev=0)
    for i in range(9): a=math.radians(20*i+10); P.tube([(.25*math.cos(a),-.55,3.7+.25*math.sin(a)),(1.35*math.cos(a),-.55,3.7+1.35*math.sin(a))],[.05,.08],br,seg=6,sub=2)
    P.torus((0,-.62,4.3),.5,.06,mat(NE['v'],0,1),(90,0,0),seg=22,s2=6); P.ball((0,-.62,4.3),(.2,.05,.2),mat(NE['v'],0,1),seg=10)
    build('b3',1536)
def b4():   # warehouse with skylight ridge
    _c(); wall=mat('#3d4a52',0,0,'brick'); tr=mat('#2c3038',1,0,'rust'); ir=mat('#4a4852',1,0,'rust'); gl=mat('#ffb95a',0,.7,light='#ffe9b0'); P=Part('b',(0,0,0)); W,D,H=13,9,5.2
    shell(P,W,D,H,wall,tr); 
    for x in (-3.8,.2):
        P.box((x,-.05,1.6),(3.0,.2,3.0),tr,bev=.03)
        for i in range(9): P.box((x,-.18,.3+i*.32),(2.8,.08,.26),ir,bev=.03)
    for i,x in enumerate((3.2,4.7,5.9)): win(P,x,2.0,.9,1.7,0,i%2,tr)
    for i in range(9): win(P,-5.6+i*1.4,4.1,.95,.7,0,1 if i in(2,3,7) else 0,tr)
    for k in (-3.6,.2,4.0):
        for s in (1,-1): P.box((k+s*.75,4.6,H+.62),(1.7,6.2,.08),gl if s>0 else SN(),(0,s*38,0),bev=.01)
        for j in range(8): P.box((k+.75,1.7+j*.83,H+.67),(1.74,.07,.07),ir,(0,38,0),bev=.01)
        P.tube([(k,1.5,H+1.12),(k,7.7,H+1.12)],.07,ir,seg=6,sub=1)
    P.box((-1.8,-.7,3.3),(.16,1.2,.16),ir); P.cyl((-1.8,-1.2,3.05),.32,.12,ir,r2=.08,seg=14); P.ball((-1.8,-1.2,2.98),.13,mat('#ffd98a',0,1),seg=9)
    build('b4',1536)
def b5():   # apothecary / occult shop, corner turret
    _c(); wall=mat('#33503f',0,0,'paint',light='#6f9a7a'); tr=mat('#8a6a3c',0,0,'wood',k=.5,light='#d0aa6a'); fr=mat('#1f1822'); cu=mat('#3f7a70',.4,0,'rust',k=.6); br=mat('#c08a34',1); P=Part('b',(0,0,0)); W,D,H=9,8.5,6.6
    shell(P,W,D,H,wall,tr); shopfront(P,-1.2,5.6,0,1,fr); awning(P,-1.2,5.8,2.95,mat('#4a2468',0,0,'cloth'),mat('#c9963a',0,0,'cloth'))
    P.cyl((3.1,-.1,3.6),1.35,7.2,wall,seg=26); 
    for z in (.4,3.4,6.9): P.torus((3.1,-.1,z),1.38,.11,tr,seg=28)
    P.lathe((3.1,-.1,7.1),[(1.6,0),(1.3,.35),(.6,1.6),(.14,2.7),(0,3.1)],cu,seg=26); P.lathe((3.1,-.1,7.35),[(1.36,.02),(.98,.75),(.0,.7)],SN(),seg=26,jit=.09,js=2); P.ball((3.1,-.1,10.2),.16,br,seg=9)
    for a in (-125,-90,-55):
        for z,l in((1.9,0),(5.1,1)): x,y=3.1+1.36*math.cos(math.radians(a)),-.1+1.36*math.sin(math.radians(a)); P.box((x,y,z),(.6,.1,1.6),mat('#ffb95a',0,.8,light='#ffe9b0') if l else mat('#1a2030'),(0,0,a+90),bev=0); P.box((x,y,z),(.74,.07,1.75),tr,(0,0,a+90),bev=.02)
    for i,x in enumerate((-3.6,-2.0,-.4,1.1)): win(P,x,5.0,.85,1.6,0,(0,1,1,0)[i],tr)
    P.ball((-3.9,-1.2,4.0),(.75,.06,.42),fr,seg=16); P.torus((-3.9,-1.25,4.0),.6,.045,mat(NE['g'],0,1),(90,0,0),sc=(1.2,.62,1),seg=26,s2=6); P.torus((-3.9,-1.25,4.0),.2,.045,mat(NE['g'],0,1),(90,0,0),seg=16,s2=6); P.box((-3.9,-.6,4.0),(.1,1.2,.1),br)
    roofstuff(P,W-3,D,H,0,21); build('b5',1536)
def props():
    reset(); ir=mat('#33323c',1,0,'rust'); br=mat('#c08a34',1); wd=mat('#6b4426',0,0,'wood',k=.5); wdd=mat('#40291c',0,0,'wood',k=.5); blk=mat('#19171e'); gl=mat('#ffcf7a',0,1); red=mat('#8f1f2a',0,0,'rust'); chrome=mat('#8b93a3',1); teal=mat('#23494c',0,0,'rust',k=.6,light='#4f8f90'); st=mat('#5c6072')
    P=Part('lamp',(0,0,0)); P.lathe((0,0,0),[(0,0),(.26,0),(.24,.12),(.13,.3),(.08,.5),(.06,2.9),(.1,3.0),(0,3.02)],ir,seg=12); P.tube([(0,0,2.9),(.15,0,3.25),(.6,0,3.35),(.95,0,3.15)],.05,ir,seg=7); P.lathe((.95,0,2.85),[(0,.34),(.1,.32),(.34,.1),(.36,.06),(0,.04)],br,seg=16); P.ball((.95,0,2.86),(.2,.2,.14),gl,seg=12); P.torus((0,0,1.1),.09,.03,br,seg=10,s2=5); snowcap(P,(.95,0,3.18),(.3,.3,0),h=.08)
    P=Part('car',(0,0,0)); P.box((0,0,.55),(3.9,1.5,.4),teal,bev=.12,seg=3); P.box((1.15,0,.88),(1.5,.95,.42),teal,bev=.16,seg=3); P.box((-.55,0,1.15),(1.9,1.35,.85),teal,bev=.22,seg=4,taper=.86); P.box((-.55,0,1.6),(1.5,1.05,.08),SN(),bev=.04,jit=.05,js=2)
    P.box((.36,0,1.24),(.1,1.05,.42),mat('#10141f'),(0,-14,0),bev=.02)
    for s in (1,-1):
        P.box((-.55,.66*s,1.24),(1.3,.06,.38),mat('#10141f'),bev=.02)
        for x in (1.25,-1.3): P.torus((x,.74*s,.36),.27,.11,blk,(90,0,0),seg=18,s2=8); P.cyl((x,.8*s,.36),.16,.06,chrome,(90,0,0),seg=12); P.ball((x,.76*s,.62),(.62,.25,.2),teal,seg=14)
        P.ball((1.72,.45*s,.92),(.16,.16,.16),chrome,seg=10); P.box((0,.86*s,.38),(1.5,.24,.06),ir,bev=.02)
    P.box((1.92,0,.78),(.1,.62,.5),chrome,bev=.04); P.box((2.05,0,.42),(.12,1.6,.13),chrome,bev=.05); P.box((-2.0,0,.42),(.12,1.5,.13),chrome,bev=.05); P.box((1.2,0,1.1),(1.2,.7,.06),SN(),bev=.03,jit=.05,js=2); P.torus((-2.05,0,.8),.3,.09,blk,(0,90,0),seg=16,s2=7)
    P=Part('crate',(0,0,0)); P.box((0,0,.42),(.84,.84,.84),wdd,bev=.02)
    for z in (.08,.76):
        for s in (1,-1): P.box((0,.42*s,z),(.92,.07,.15),wd,bev=.015); P.box((.42*s,0,z),(.07,.92,.15),wd,bev=.015)
    for i in range(5): P.box((-.34+i*.17,0,.85),(.15,.86,.05),wd,bev=.012)
    snowcap(P,(.08,.05,.88),(.55,.6,0),(0,0,12),h=.08)
    P=Part('barrel',(0,0,0)); P.lathe((0,0,0),[(0,0),(.3,0),(.36,.25),(.38,.45),(.36,.65),(.3,.9),(.27,.88),(0,.84)],red,seg=18); [P.torus((0,0,z),r,.022,ir,seg=18,s2=5) for z,r in((.15,.345),(.45,.385),(.75,.345))]; P.cyl((0,0,.86),.24,.04,SN(),seg=14,jit=.02,js=5)
    P=Part('hydrant',(0,0,0)); P.lathe((0,0,0),[(0,0),(.2,0),(.19,.08),(.13,.12),(.13,.5),(.18,.54),(.15,.66),(.05,.76),(0,.8)],red,seg=14); P.cyl((0,0,.42),.07,.46,br,(90,0,0),seg=9); P.ball((0,0,.8),(.12,.12,.05),SN(),seg=8)
    P=Part('mail',(0,0,0)); P.box((0,0,.6),(.5,.55,.8),mat('#24406b',0,0,'rust'),bev=.05); P.cyl((0,0,1.0),.25,.54,mat('#24406b',0,0,'rust'),(90,0,0),seg=16); [P.cyl((.18*a,.2*b,.1),.03,.22,ir,seg=6) for a in(1,-1) for b in(1,-1)]; P.box((.26,0,.95),(.03,.36,.05),br); snowcap(P,(0,0,1.22),(.4,.5,0),h=.1)
    P=Part('bench',(0,0,0))
    for i in range(4): P.box((-.2+i*.13,0,.45),(.1,1.7,.05),wd,bev=.015)
    for i in range(3): P.box((-.3-.03*i,0,.62+i*.13),(.05,1.7,.1),wd,bev=.015)
    for s in (1,-1): P.tube([(.25,.7*s,0),(.2,.7*s,.42),(-.25,.7*s,.42),(-.38,.7*s,.95)],.035,ir,seg=6); P.tube([(-.25,.7*s,.42),(-.32,.7*s,0)],.035,ir,seg=6)
    P.box((.0,.1,.5),(.42,1.2,.06),SN(),bev=.03,jit=.04,js=3)
    P=Part('kiosk',(0,0,0)); P.box((0,0,1.1),(1.7,2.4,2.2),mat('#2a5a4a',0,0,'wood',k=.5),bev=.05); P.box((.86,0,1.35),(.06,1.9,.95),gl,bev=.01); P.box((1.05,0,.82),(.5,2.1,.08),wd,bev=.02); P.lathe((0,0,2.2),[(1.7,0),(1.6,.1),(.4,.65),(0,.75)],mat('#8f1f2a',0,0,'cloth'),(0,0,45),seg=4,sc=(.86,1.15,1)); P.lathe((0,0,2.32),[(1.4,.0),(.4,.55),(0,.68)],SN(),(0,0,45),seg=4,sc=(.8,1.08,1),jit=.06,js=2); P.ball((0,0,3.05),.13,br,seg=9)
    for i in range(6): P.box((1.07,-.85+i*.34,.93),(.3,.24,.14),mat(('#d9ccb0','#9c2a22','#24406b')[i%3]),(0,0,random.uniform(-8,8)),bev=.01)
    P=Part('fir',(0,0,0)); g1=mat('#1c4030',0,0,'fur',light='#5f9a62'); P.cyl((0,0,.3),.13,.6,wdd,seg=8)
    for k,(z,r,n) in enumerate(((.55,1.15,13),(1.1,.92,11),(1.65,.66,9),(2.15,.4,7))):
        P.lathe((0,0,z),[(0,.6),(r*.35,.34),(r*.8,0),(0,.02)],g1,seg=n*2,jit=.03)
        for i in range(n): a=2*math.pi*(i+.5*(k%2))/n; ca,sa=math.cos(a),math.sin(a); P.tube([(.2*r*ca,.2*r*sa,z+.36),(.7*r*ca,.7*r*sa,z+.1),(1.06*r*ca,1.06*r*sa,z-.1)],[.13*r+.05,.14*r+.04,.012],g1,seg=6,sub=3); P.ball((.72*r*ca,.72*r*sa,z+.2),(.2*r,.13*r+.02,.06),SN(),rot=(0,0,math.degrees(a)),seg=7,jit=.02)
    P=Part('barric',(0,0,0)); R=random.Random(4)
    P.ball((0,0,.1),(1.0,2.3,.75),SN(),seg=22,jit=.25,js=1.4)
    for i in range(13): P.box((R.uniform(-.6,.6),R.uniform(-1.9,1.9),R.uniform(.5,1.1)),(R.uniform(1.3,2.4),.2,.09),wd if i%2 else wdd,(R.uniform(-25,25),R.uniform(-25,25),R.uniform(20,160)),bev=.02)
    for y,c in((-1.2,red),(.2,teal),(1.3,ir)): P.box((R.uniform(-.2,.2),y,.75),(1.0,.8,.7),c,(R.uniform(-20,20),R.uniform(-20,20),R.uniform(0,90)),bev=.06)
    for i in range(9): y=-2+i*.5; P.tube([(-.4,y,.6),(-1.0,y+.1,1.1),(-1.35,y+.05,1.35)],[.06,.04,.006],ir,seg=6)
    P.torus((.1,-.3,1.3),.5,.1,blk,(30,20,0),seg=18,s2=7)
    P=Part('manhole',(0,0,0)); P.cyl((0,0,.02),.48,.05,ir,seg=24); P.torus((0,0,.045),.36,.025,ir,seg=22,s2=5); [P.box((.0,-.27+i*.135,.05),(.5,.05,.03),ir,bev=.01) for i in range(5)]
    P=Part('rail',(0,0,0))
    for i in range(5): P.box((-1.6+i*.8,0,.03),(.26,2.5,.1),wdd,(0,0,R.uniform(-2,2)),bev=.02); P.ball((-1.6+i*.8+R.uniform(-.1,.3),R.uniform(-.6,.6),.05),(R.uniform(.14,.24),R.uniform(.12,.26),.05),mat('#77839f',0,0,'snow',light='#a3b0cc',dark='#4a5676'),seg=10)
    for s in (1,-1): P.box((0,.75*s,.1),(4.0,.2,.04),ir,bev=.01); P.box((0,.75*s,.16),(4.0,.07,.12),chrome,bev=.02)
    P=Part('platform',(0,0,0)); P.box((0,0,.14),(9,2.2,.28),st,bev=.05); P.box((0,-1.02,.29),(9,.16,.05),mat('#c9a03a'),bev=.01)
    for x in (-3.4,3.4): P.cyl((x,.5,1.5),.09,2.9,ir,seg=10); P.torus((x,.5,.4),.13,.04,br,seg=12,s2=6); P.tube([(x,.5,2.5),(x-.5,.2,2.9)],.04,br,seg=6); P.tube([(x,.5,2.5),(x+.5,.2,2.9)],.04,br,seg=6)
    P.box((0,.35,3.0),(8.2,1.7,.12),red,(-6,0,0),bev=.04); P.box((0,.45,3.1),(8.0,1.45,.1),SN(),(-6,0,0),bev=.04,jit=.05,js=1.5)
    for i in range(14): P.ball((-3.9+i*.6,-.52,2.98),.06,gl,seg=7)
    P.cyl((0,-.2,2.45),.4,.16,br,(90,0,0),seg=22); P.cyl((0,-.29,2.45),.33,.04,mat('#fff0c8',0,.9),(90,0,0),seg=22); P.box((.0,-.33,2.53),(.03,.02,.2),blk,bev=0); P.box((.07,-.33,2.45),(.16,.02,.03),blk,bev=0)
    build('props',2048)
F=dict(train=train,b1=b1,b2=b2,b3=b3,b4=b4,b5=b5,props=props)
if __name__=='__main__':
    for k in (sys.argv[1:] or F): F[k]()
