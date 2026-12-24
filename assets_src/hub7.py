# Вокзал версии 7: здание больше, спокойные полы без ряби, комнаты без летающих ковров, ни одной надписи.
# Начало координат: середина порога, y внутрь здания, x от -11.5 до 11.5, глубина 10.2
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hub6 import *
from hub6 import lantern_
W2,D,H=11.5,10.2,3.5
RL,ST=4.95,2.5   # перила перед трофеями и середина звезды в полу зала
def flat(c,l=None,e=.1): return mat(c,0,0,'paint',edge=e,light=l,k=.35)   # ровная краска: крупные мягкие пятна, без мелкого зерна
def planks_(P,x0,x1,y0,y1,w,L,tones,z=.215,along='x'):   # широкие доски вразбежку, тона близкие
    R=random.Random(int(x0*7+y0*3)); a0,a1,b0,b1=(x0,x1,y0,y1) if along=='x' else (y0,y1,x0,x1); n=max(1,round((b1-b0)/w)); w=(b1-b0)/n
    for j in range(n):
        a=a0-(j%2)*L*.5; b=b0+w*(j+.5)
        while a<a1-.02:
            q0,q1=max(a,a0),min(a+L,a1); a+=L
            if q1-q0<.05: continue
            c=((q0+q1)/2,b,z) if along=='x' else (b,(q0+q1)/2,z); s=(q1-q0-.022,w-.022,.03) if along=='x' else (w-.022,q1-q0-.022,.03); P.box(c,s,tones[R.randrange(len(tones))],bev=.006,seg=1)
def tiles_(P,x0,x1,y0,y1,n,k,A,B,z=.215):
    w,h=(x1-x0)/n,(y1-y0)/k
    for i in range(n):
        for j in range(k): P.box((x0+w*(i+.5),y0+h*(j+.5),z),(w-.022,h-.022,.03),A if (i+j)%2 else B,bev=.006,seg=1)
def border(P,x0,x1,y0,y1,m,w=.1,z=.232):   # латунная жилка в полу
    for y in(y0,y1): P.box(((x0+x1)/2,y,z),(x1-x0+w,w,.012),m,bev=.002,seg=1)
    for x in(x0,x1): P.box((x,(y0+y1)/2,z),(w,y1-y0+w,.012),m,bev=.002,seg=1)
def hubw():   # полы и стены внутри
    m=start(.16); br,wd,wdd=m['br'],m['wd'],m['wdd']; gold=mat('#c98f2a',1,light='#ffdf8a'); tr=flat('#d8c8a4','#fff2d2',.3); wn=m['wn']; pan=mat('#5a3420',0,0,'paint',edge=.35,light='#94603a',k=.5); pand=mat('#3a2016',0,0,'paint',edge=.3,light='#6a4028',k=.5); base=flat('#2a2430')
    wood=[flat('#5a3524','#7a4c34'),flat('#633a27','#80523a'),flat('#543122','#724630')]; tl=[flat('#1f4a4e','#2f6266'),flat('#235256','#356a6e'),flat('#1c4448','#2c5a5e')]; ca,cb=flat('#b8a78c','#d0c0a4'),flat('#8f7f70','#a69684'); gr=[flat('#214436','#2f5a48'),flat('#264c3c','#346450')]
    P=F('h_floor'); P.box((0,D/2,.1),(2*W2+.4,D+.3,.2),m['st'],bev=.04)
    planks_(P,-W2+.2,-4.05,.2,D-.15,.62,2.6,wood); planks_(P,4.05,W2-.2,.2,D-.15,.62,2.6,tl); tiles_(P,-3.75,3.75,.2,RL-.2,6,4,ca,cb); planks_(P,-3.75,3.75,RL+.2,D-.15,.68,3.75,gr); [P.box((3.9*s,2.5,.215),(.3,4.6,.03),base,bev=.004,seg=1) for s in(1,-1)]; P.box((0,RL,.215),(7.5,.4,.03),base,bev=.004,seg=1)
    border(P,-W2+.55,-4.4,.55,D-.55,gold,.07); border(P,4.4,W2-.55,.55,D-.55,gold,.07); border(P,-3.4,3.4,.45,RL-.4,gold,.07); border(P,-2.35,2.35,RL+.6,8.55,gold,.07)
    # звезда в полу зала: врезана вровень, поэтому не дрожит
    P.cyl((0,ST,.226),1.62,.016,flat('#5a2430','#7a3444'),seg=56,bev=.003); P.cyl((0,ST,.231),1.42,.016,flat('#d6c6a8','#ecdcbe'),seg=56,bev=.003); star(P,(0,ST,.243),1.32,flat('#7a2a38','#9c3e4c'),(0,0,0),8,.01,.42); star(P,(0,ST,.25),.66,gold,(0,0,22.5),8,.01,.45)
    P=F('h_wall')
    cols=dict(l=flat('#5c2430','#86404c'),c=flat('#3f5a52','#64857a'),r=flat('#24344e','#3f5878'),t=flat('#1f3f34','#3a6654')); Hw=H-.02; bk=mat('#6a3230',0,0,'brick',light='#a05c50')
    P.box((0,D+.02,H/2+.2),(2*W2+.3,.3,H),bk,bev=.03); [P.box((W2*s,D/2,H/2+.2),(.3,D+.3,H),bk,bev=.03) for s in(1,-1)]
    def wall(x0,y0,x1,y1,c,nx,ny):   # плоскость стены: панель снизу, краска сверху, латунь между ними
        L=math.hypot(x1-x0,y1-y0); cx,cy=(x0+x1)/2,(y0+y1)/2; sz=lambda t,h:(L,t,h) if ny else (t,L,h); q=lambda d,z:(cx+nx*d,cy+ny*d,z); P.box(q(.03,2.45),sz(.06,2.5),c,bev=.01); P.box(q(.05,.72),sz(.1,1.02),pan,bev=.015); P.box(q(.08,1.25),sz(.16,.07),br,bev=.02); P.box(q(.07,.28),sz(.14,.14),pand,bev=.02); P.box(q(.06,H+.12),sz(.12,.16),tr,bev=.03); n=max(1,round(L/1.15))
        for i in range(n): t=(i+.5)/n-.5; P.box((cx+(x1-x0)*t+nx*.105,cy+(y1-y0)*t+ny*.105,.76),((L/n-.24,.02,.62) if ny else (.02,L/n-.24,.62)),pand,bev=.012)
    i=.16; wall(-W2+i,D-.13,-4.05,D-.13,cols['l'],0,-1); wall(-W2+i,.2,-W2+i,D-.15,cols['l'],1,0); wall(4.05,D-.13,W2-i,D-.13,cols['r'],0,-1); wall(W2-i,.2,W2-i,D-.15,cols['r'],-1,0); wall(-3.75,D-.13,3.75,D-.13,cols['t'],0,-1)
    # перегородки: в комнаты ведут широкие проёмы у входа, дальше стена
    for s in(1,-1):
        P.box((3.9*s,(4.7+D)/2,H/2+.2),(.3,D-4.7,H),flat('#4a3a34','#6a564c'),bev=.03); wall(3.9*s+.15*s,4.75,3.9*s+.15*s,D-.15,cols['r' if s>0 else 'l'],s,0); wall(3.9*s-.15*s,4.75,3.9*s-.15*s,D-.15,cols['t'],-s,0); P.box((3.9*s,(4.6+D)/2,H+.24),(.44,D-4.5,.12),br,bev=.03)
        P.box((3.9*s,4.6,H/2+.2),(.46,.4,H+.1),tr,bev=.05); P.ball((3.9*s,4.6,H+.46),.17,wn,seg=16); P.lathe((3.9*s,4.6,H+.27),[(.2,0),(.1,.05),(.12,.1),(0,.12)],br,seg=14)
        P.box((2.75*s,RL,.3),(2.1,.34,.18),pand,bev=.03); P.box((2.75*s,RL,1.02),(2.16,.36,.12),br,bev=.04); [P.lathe(((1.95+.32*k)*s,RL,.38),[(.07,0),(.11,.12),(.1,.24),(.05,.38),(.06,.5),(.09,.58),(0,.6)],tr,seg=14) for k in range(6)]; P.box((1.62*s,RL,.72),(.34,.42,1.05),tr,bev=.05); P.ball((1.62*s,RL,1.42),.17,wn,seg=16); P.lathe((1.62*s,RL,1.22),[(.2,0),(.1,.05),(.12,.1),(0,.12)],br,seg=14)
    build('hubw',2048,preview=False,ang=44)
def hub():   # снаружи: цоколь, фасад, крыша
    m=start(.45); br,wd,wdd,ir,stl,cu,rd,wn,st,cr=m['br'],m['wd'],m['wdd'],m['ir'],m['stl'],m['cu'],m['rd'],m['wn'],m['st'],m['cr']; bk=mat('#7a3a36',0,0,'brick',light='#b06a5a'); tr=mat('#d8c8a4',0,0,'paint',light='#fff2d2'); teal=mat('#1f4f50',0,0,'wood',k=.5,light='#5f9c94'); gls=mat('#ffd890',0,.75,light='#fff4d0'); blk=m['blk']; gold=mat('#c98f2a',1,light='#ffdf8a'); grn=m['grn']
    P=F('h_low')
    for a,b in((-W2-.15,-1.45),(1.45,W2+.15)): P.box(((a+b)/2,0,.5),(b-a,.32,.7),bk,bev=.03); P.box(((a+b)/2,0,.88),(b-a+.04,.42,.1),tr,bev=.03)
    P.box((0,-.4,.1),(3.4,1.1,.2),st,bev=.03); [P.box((1.55*s,0,.75),(.32,.46,1.2),tr,bev=.05) for s in(1,-1)]; P.box((0,-.4,.206),(2.3,.8,.012),flat('#4a1c26','#6a2c38'),bev=.002)
    for x in(-10.4,-7.6,-4.6,4.6,7.6,10.4): drift(P,x,-.45,1.4,.7,.17)
    P=F('h_front')
    for a,b in((-W2-.15,-1.45),(1.45,W2+.15)): P.box(((a+b)/2,0,H-.12),(b-a,.3,.75),bk,bev=.03)
    for s in(1,-1):
        for x in(1.85,5.05,8.25,11.35): P.box((x*s,-.05,2.1),(.42,.46,2.6),bk,bev=.04); P.box((x*s,-.22,2.1),(.18,.16,2.5),tr,bev=.03); P.box((x*s,-.1,3.3),(.6,.6,.16),tr,bev=.04); P.tufts((x*s,-.33,2.95),.17,grn,9,.07) if x<11 else None; P.ball((x*s,-.4,2.8),.06,m['glr'],seg=10) if x<11 else None
        for x in(3.45,6.65,9.8):   # большие окна с переплётом
            P.box((x*s,.05,2.06),(2.62,.06,2.2),gls,bev=.01); [P.box((x*s+q,-.02,2.06),(.06,.08,2.2),teal,bev=.01) for q in(-1.28,-.64,0,.64,1.28)]; [P.box((x*s,-.02,z),(2.62,.08,.06),teal,bev=.01) for z in(1.0,1.75,2.5,3.12)]; P.box((x*s,-.2,.96),(2.7,.34,.08),tr,bev=.02); snowtop(P,x*s-1.25,x*s+1.25,-.22,1.02,.28,int(x*10)); P.torus((x*s,-.04,2.5),.62,.03,br,(90,0,0),seg=24,arc=.5)
        # дверная коробка и створка на петлях: край створки заходит в косяк, низ стоит на пороге
        P.box((1.55*s,-.02,2.28),(.32,.42,1.9),tr,bev=.03); an=math.radians(6); dq=lambda u,o=0:((1.41+u*math.sin(an)+o*math.cos(an))*s,-.12-u*math.cos(an)+o*math.sin(an))
        P.box((*dq(.48),1.46),(.1,.98,2.5),teal,(0,0,6*s),bev=.03); P.box((*dq(.5),1.85),(.12,.62,1.3),gls,(0,0,6*s),bev=.02); [P.box((*dq(.5),z),(.14,.7,.06),br,(0,0,6*s),bev=.015) for z in(1.17,2.53)]; P.box((*dq(.48),.42),(.13,.9,.26),br,(0,0,6*s),bev=.02); [P.ball((*dq(.86,o),1.3),.055,br,seg=10) for o in(.08,-.08)]
        [(P.cyl((*dq(.12,-.07),z),.05,.26,br,seg=12,bev=.012),P.box((*dq(.24,-.055),z),(.03,.26,.12),br,(0,0,6*s),bev=.008)) for z in(.62,1.46,2.36)]
        lantern_(P,(1.85*s,-.38,2.35),m,2.2)
    P.box((0,-.1,3.35),(3.6,.5,.3),tr,bev=.05); P.torus((0,-.1,2.7),1.42,.12,tr,(90,0,0),seg=32,arc=.5)
    P.box((0,-.28,4.2),(6.0,.22,.95),rd,bev=.08); [P.box((0,-.3,4.2+.5*s),(6.2,.34,.13),br,bev=.04) for s in(1,-1)]; [P.box((3.06*s,-.3,4.2),(.13,.34,1.1),br,bev=.04) for s in(1,-1)]   # фриз: колёса, звезда и ветки вместо вывески
    for s in(1,-1):
        for x in(1.45,2.4): P.torus((x*s,-.42,4.2),.3,.045,gold,(90,0,0),seg=28); [P.tube([(x*s-.28*math.cos(a),-.42,4.2-.28*math.sin(a)),(x*s+.28*math.cos(a),-.42,4.2+.28*math.sin(a))],.026,gold,seg=6,sub=1) for a in(0,1.047,2.094)]; P.ball((x*s,-.44,4.2),.075,gold,seg=12)
        P.box((1.92*s,-.44,4.2),(.98,.05,.07),br,bev=.015); P.tube([(.5*s,-.42,4.02),(.8*s,-.46,4.14),(1.0*s,-.42,4.42)],[.03,.09,.02],grn,seg=8)
    star(P,(0,-.43,4.2),.4,gold,(90,0,0),5,.05); P.ball((0,-.46,4.2),.09,m['glr'],seg=12); bulbs(P,[(-2.95+.42*k,-.48,4.84) for k in range(15)],wn,.07); bulbs(P,[(-2.95+.42*k,-.48,3.58) for k in range(15)],wn,.07)
    P.cyl((0,-.2,5.65),.86,.3,br,(90,0,0),seg=36,bev=.05); P.cyl((0,-.36,5.65),.74,.05,mat('#fff2d0',0,.95),(90,0,0),seg=36); [P.box((.6*math.cos(a),-.4,5.65+.6*math.sin(a)),(.05,.03,.13),blk,(0,90-math.degrees(a),0),bev=.005) for a in [k*math.pi/6 for k in range(12)]]; P.box((.02,-.42,5.9),(.06,.03,.5),blk,(0,4,0),bev=.01); P.box((-.16,-.42,5.76),(.07,.03,.4),blk,(0,-54,0),bev=.01); P.ball((0,-.43,5.65),.06,br,seg=10)
    src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'roof7.txt')).read(); exec(src,dict(globals(),P=F('h_roof'),e0=W2+.45,rx=7.6,yf=-.35,yb=D+.35,zr=H+2.35,z0=H+.36,teal=teal,br=br,tr=tr,bk=bk,wn=wn,cu=cu,dk=mat('#24404a',0,0,'paint',light='#5f8a94')))
    build('hub',2048,preview=False,ang=44)
def chair(P,x,y,a,c,m):   # кресло с пуговицами
    q=lambda u,v:(x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)); g=math.degrees(a); P.box((*q(0,0),.55),(.9,.86,.34),c,(0,0,g),bev=.12,seg=3); P.box((*q(-.4,0),.98),(.24,.92,.9),c,(0,-8,g),bev=.11,seg=3); [P.box((*q(.02,.42*s),.8),(.82,.2,.34),c,(0,0,g),bev=.09,seg=3) for s in(1,-1)]; [P.cyl((*q(.36*u,.34*v),.3),.045,.18,m['br'],seg=10) for u in(1,-1) for v in(1,-1)]; [P.ball((*q(-.26,.22*k),.98+.16*j),.025,m['br'],seg=7) for k in(-1,0,1) for j in(0,1)]
def fir(P,x,y,s,m,z=.23):   # ёлочка в кадке с огоньками
    P.lathe((x,y,z),[(0,0),(.26*s,0),(.32*s,.34*s),(.34*s,.36*s),(0,.34*s)],m['rd'],seg=18); P.torus((x,y,z+.3*s),.325*s,.025*s,m['br'],seg=20); P.cyl((x,y,z+.5*s),.05*s,.4*s,m['wd'],seg=8)
    for k,(h,r) in enumerate(((.55,.56),(.92,.44),(1.26,.32),(1.56,.2))): P.lathe((x,y,z+h*s),[(0,.46*s),(r*.35*s,.28*s),(r*.8*s,.04*s),(r*s,-.05*s),(0,.02*s)],m['grn'],seg=22,jit=.02*s,js=9)
    for i in range(16): t=i/15; a=t*6.28*2.6; r=(.54*(1-t)+.07)*s; P.ball((x+r*math.cos(a),y+r*math.sin(a),z+(.56+t*1.24)*s),.036*s,(m['wn'],m['glr'],m['glb'],m['glg'])[i%4],seg=8)
    star(P,(x,y-.02,z+2.06*s),.12*s,mat('#ffd24a',0,1),(90,0,0),5,.03)
def hubi():
    m=start(.4); br,wd,wdd,ir,irl,stl,cu,rd,wn,st,cr,red,navy,teal=[m[k] for k in('br','wd','wdd','ir','irl','stl','cu','rd','wn','st','cr','red','navy','teal')]; blk=m['blk']; pap=m['paper']; vio=m['vio']; glb,glg,glr,glv=m['glb'],m['glg'],m['glr'],m['glv']; fur=m['fur']; mir=mat('#42587c',.3,.05,light='#b8d4f0'); R=random.Random(6); gold=mat('#c98f2a',1,light='#ffdf8a'); Z=.23
    # гримёрная: (0,0) середина комнаты, задняя стена y=+4, столики у левой стены, вешалка у правой
    A=-3.18; B=3.2; P=F('r_dress'); P.cyl((0,.6,Z+.09),1.75,.2,rd,seg=44,bev=.03); P.torus((0,.6,Z+.18),1.72,.05,br,seg=46); P.cyl((0,.6,Z+.21),1.4,.06,red,seg=40,bev=.01); star(P,(0,.6,Z+.25),1.05,gold,(0,0,0),8,.012,.5); bulbs(P,[(1.76*math.cos(a),.6+1.76*math.sin(a),Z+.09) for a in [k*math.pi/12 for k in range(24)]],wn,.05)
    P.box((0,3.65,1.95),(2.7,.2,3.2),br,bev=.09); P.box((0,3.53,1.95),(2.3,.06,2.8),mir,bev=.02); [P.ball((1.25*s,3.48,.6+i*.44),.085,wn,seg=10) for s in(1,-1) for i in range(7)]; [P.ball((-.9+.45*i,3.48,3.42),.085,wn,seg=10) for i in range(5)]; P.lathe((0,3.6,3.5),[(1.3,0),(.8,.25),(.3,.5),(0,.56)],br,seg=24,sc=(1,.2,1)); star(P,(0,3.46,3.72),.2,gold)
    for s in(1,-1): [P.tube([(1.62*s+.2*s*k,3.65,3.5),(1.6*s+.24*s*k,3.6,1.8),(1.55*s+.25*s*k,3.62,.28)],[.13,.12,.16],red,seg=9,sub=3) for k in range(4)]; P.box((2.0*s,3.65,3.55),(1.2,.26,.16),br,bev=.05)
    for y,c in((2.1,cr),(-.6,teal)):
        P.box((A,y,.68),(.7,1.7,.9),wd,bev=.05); P.box((A,y,1.16),(.8,1.8,.07),br,bev=.02); [P.box((A+.37,y+.55*q,.72),(.04,.44,.5),wdd,bev=.02) for q in(-1,0,1)]; [P.ball((A+.41,y+.55*q,.74),.035,br,seg=8) for q in(-1,0,1)]; P.lathe((A-.28,y,1.95),[(0,0),(.62,0),(.66,.05),(0,.09)],br,(0,90,0),seg=28); P.cyl((A-.2,y,1.95),.55,.03,mir,(0,90,0),seg=28); [P.ball((A-.16,y+.64*math.cos(a),1.95+.64*math.sin(a)),.055,wn,seg=8) for a in [k*math.pi/5 for k in range(10)]]
        [P.lathe((A+.1,y-.6+.2*k,1.2),[(0,0),(.05,0),(.055,.1),(.02,.15),(.03,.2),(0,.22)],(glv,glb,red,gold)[k%4],seg=10) for k in range(4)]; P.lathe((A+.15,y+.45,1.2),[(0,0),(.13,0),(.14,.07),(0,.1)],(red,navy)[y<0],seg=16); P.cyl((A+.8,y,.52),.27,.09,c,seg=20,bev=.03); P.cyl((A+.8,y,.36),.06,.3,br,seg=8); P.cyl((A+.8,y,.25),.2,.04,br,seg=16)
    P.tube([(B,-1.4,2.3),(B,2.6,2.3)],.04,br,seg=8,sub=1); [P.tube([(B,y,.23),(B,y,2.3)],.04,br,seg=8,sub=1) for y in(-1.4,.6,2.6)]
    for k in range(9): y=-1.15+.42*k; c=(red,teal,cr,navy,vio,mat('#c4501c',0,0,'cloth'),mat('#c9c2e6',0,0,'cloth'),mat('#4f5a34',0,0,'cloth'),fur)[k]; P.torus((B,y,2.3),.05,.012,stl,(90,0,0),seg=10,s2=5); P.lathe((B,y,1.05),[(0,0),(.3,0),(.26,.35),(.2,.7),(.25,1.0),(.1,1.17),(0,1.19)],c,seg=16,sc=(1,.42,1)); [P.tube([(B+.2*q,y,2.0),(B+.3*q,y,1.7),(B+.28*q,y,1.35)],[.07,.065,.05],c,seg=8,flat=.7) for q in(1,-1)]
    P.box((B,.6,2.62),(.5,4.2,.05),wd,bev=.015); [P.tube([(B,y,2.3),(B,y,2.62)],.03,br,seg=6,sub=1) for y in(-1.4,.6,2.6)]; [P.lathe((B,-1.1+.85*k,2.65),[(0,0),(.27,.01),(.27,.03),(.15,.03),(.14,.22),(0,.24)],(blk,red,navy,wd,vio)[k],seg=22) for k in range(5)]
    # телеграф: один большой стол с телефоном, над ним доска с четырьмя рамками, по рамке на игрока
    P=F('r_tele'); P.box((0,3.72,2.2),(5.2,.16,1.75),wd,bev=.05); P.box((0,3.64,2.2),(4.96,.05,1.5),teal,bev=.015); [P.box((0,3.66,2.2+.86*s),(5.36,.24,.1),br,bev=.03) for s in(1,-1)]; [P.box((2.64*s,3.66,2.2),(.1,.24,1.8),br,bev=.03) for s in(1,-1)]
    for k in range(4): x=-1.86+1.24*k; P.cyl((x,3.58,2.3),.47,.06,wdd,(90,0,0),seg=36); P.torus((x,3.55,2.3),.46,.05,gold,(90,0,0),seg=38); P.box((x,3.57,1.62),(.7,.05,.14),br,bev=.02); P.cyl((x,3.6,2.94),.1,.06,ir,(90,0,0),seg=16); P.tube([(x-.24*0,3.56,2.5),(x,3.56,2.36)],.0001,wdd,seg=4,sub=1); P.ball((x,3.53,2.4),(.14,.03,.15),irl,seg=16); P.ball((x,3.53,2.12),(.25,.03,.15),irl,seg=18)   # силуэт
    P.box((0,2.95,1.08),(4.4,1.05,.12),wd,bev=.04); P.box((0,2.95,1.147),(4.1,.8,.012),flat('#1f5a4a','#2f7462'),bev=.002); P.box((0,2.95,1.03),(4.46,1.11,.05),br,bev=.015); [P.box((1.7*s,2.95,.62),(.9,.9,.8),wdd,bev=.04) for s in(1,-1)]; [(P.box((1.7*s,2.49,.44+.34*j),(.76,.04,.26),wd,bev=.02),P.ball((1.7*s,2.46,.44+.34*j),.04,gold,seg=9)) for s in(1,-1) for j in(0,1)]
    P.lathe((0,2.95,1.15),[(0,0),(.42,0),(.44,.06),(.3,.14),(.12,.24),(.1,.95),(.15,1.02),(0,1.05)],gold,seg=30); P.lathe((0,2.86,2.2),[(.07,0),(.09,.12),(.24,.3),(.25,.34),(.1,.2),(0,.16)],blk,(68,0,0),seg=26); P.torus((0,2.55,2.33),.245,.022,gold,(68,0,0),seg=26)   # большой телефон-свечка
    P.tube([(.14,2.95,1.9),(.4,2.92,1.94)],.035,gold,seg=8,sub=1); P.tube([(.46,2.9,1.42),(.46,2.9,2.0)],.075,blk,seg=14,sub=1); P.lathe((.46,2.9,1.44),[(0,0),(.15,-.02),(.16,-.06),(.07,-.14),(0,-.12)],blk,(180,0,0),seg=20); P.torus((.46,2.9,1.56),.085,.018,gold,seg=16); P.tube([(.46,2.9,1.34),(.7,2.7,1.17),(.4,2.55,1.16),(.12,2.7,1.18)],.022,red,seg=7,sub=6)
    P.cyl((0,2.62,1.24),.2,.05,cr,(58,0,0),seg=28); [P.ball((.13*math.cos(a),2.6+.07*math.sin(a),1.27+.11*math.sin(a)),.026,blk,seg=8) for a in [k*math.pi/5 for k in range(10)]]
    P.lathe((-1.6,3.05,1.15),[(0,0),(.2,0),(.17,.05),(.03,.1),(.03,.5),(0,.5)],gold,seg=18); P.lathe((-1.6,3.05,1.58),[(.09,.24),(.3,.02),(.29,0),(0,.05)],mat('#2f8a5a',0,.55,light='#9affc0'),seg=22)   # лампа
    [P.box((1.35+.09*k,2.85+.05*(k%2),1.17+.018*k),(.5,.34,.014),(cr,pap)[k%2],(0,0,(k*29)%23-11),bev=.003) for k in range(5)]; P.cyl((1.42,2.84,1.28),.05,.02,red,seg=14); P.lathe((1.85,3.1,1.15),[(0,0),(.09,0),(.1,.12),(.06,.16),(0,.14)],navy,seg=16); P.tube([(1.86,3.1,1.24),(2.0,3.2,1.62)],[.012,.05],cr,seg=7,sub=3,flat=.3)
    P.box((3.42,.4,1.45),(.36,3.6,2.4),wd,bev=.05); P.box((3.26,.4,1.5),(.06,3.4,2.1),wdd,bev=.02)   # почтовые ячейки у правой стены
    for i in range(5):
        for j in range(4): y=-.98+.69*i; z=.72+.52*j; P.box((3.22,y,z-.235),(.12,.66,.03),br,bev=.008); P.box((3.22,y+.34,z),(.1,.03,.5),br,bev=.008); (i*3+j*5)%4 and [P.box((3.2+.0*q,y-.14+.13*q,z-.05+.02*q),(.03,.34,.26),(cr,red,navy,pap,teal)[(i+j+q)%5],(8*q,0,0),bev=.006) for q in range(1+(i+j)%3)]
    chair(P,-2.7,-1.2,.35,red,m); chair(P,-2.7,1.4,-.35,navy,m); P.cyl((-2.75,.1,.74),.42,.06,wd,seg=26,bev=.02); P.torus((-2.75,.1,.74),.42,.025,br,seg=28); P.lathe((-2.75,.1,.23),[(0,0),(.28,0),(.2,.06),(.05,.12),(.05,.48),(0,.48)],br,seg=18); P.lathe((-2.75,.1,.77),[(0,0),(.1,0),(.13,.14),(.11,.14),(0,.03)],cr,seg=14); P.lathe((-2.55,.25,.77),[(0,0),(.08,0),(.1,.1),(.05,.2),(0,.22)],gold,seg=14)
    # зал: чистый центр, у дальней стены две ёлочки и часы над аркой
    P=F('r_hall'); [fir(P,2.75*s,RL-.95,1.0,m) for s in(1,-1)]
    Y=9.86; P.cyl((0,Y,2.75),.62,.16,gold,(90,0,0),seg=36,bev=.04); P.cyl((0,Y-.1,2.75),.52,.03,mat('#fff2d0',0,.55),(90,0,0),seg=34); [P.box((.42*math.cos(a),Y-.12,2.75+.42*math.sin(a)),(.035,.02,.09),blk,(0,90-math.degrees(a),0),bev=.003) for a in [k*math.pi/6 for k in range(12)]]; P.box((.02,Y-.13,2.92),(.04,.02,.34),blk,(0,4,0),bev=.004); P.box((-.1,Y-.13,2.82),(.05,.02,.26),blk,(0,-56,0),bev=.004); [P.tube([(.62*s,Y-.04,2.6),(1.3*s,Y-.04,2.35),(2.1*s,Y-.04,2.6),(2.9*s,Y-.04,2.4),(3.6*s,Y-.04,2.7)],[.1,.12,.1,.12,.06],m['grn'],seg=9) for s in(1,-1)]; [P.ball((x*s,Y-.16,z),.055,(glr,wn)[k%2],seg=10) for s in(1,-1) for k,(x,z) in enumerate(((.9,2.5),(1.3,2.33),(1.8,2.48),(2.3,2.55),(2.9,2.38),(3.3,2.52)))]
    for s in(1,-1): P.box((3.62*s,5.36,2.35),(.08,.24,.34),br,bev=.03); P.tube([(3.58*s,5.36,2.3),(3.4*s,5.36,2.2),(3.32*s,5.36,2.4)],.025,br,seg=7); P.ball((3.32*s,5.36,2.52),.11,wn,seg=14); P.lathe((3.32*s,5.36,2.4),[(.05,0),(.1,.04),(0,.05)],br,seg=12)
    P=F('plinth'); P.box((0,0,Z+.08),(1.0,1.0,.16),flat('#5a5666','#8a8698'),bev=.04); P.box((0,0,Z+.48),(.78,.78,.7),rd,bev=.05); [P.box((.4*a,.4*b,Z+.48),(.08,.08,.7),br,bev=.02) for a in(1,-1) for b in(1,-1)]; P.box((0,0,Z+.86),(.94,.94,.1),br,bev=.03); star(P,(0,-.405,Z+.5),.16,gold); [P.ball((.44*s,-.44,Z+.94),.04,wn,seg=8) for s in(1,-1)]
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shops7.txt')).read(),dict(globals(),**locals()))
    build('hubi',2048,preview=False,ang=48)
if __name__=='__main__': [globals()[k]() for k in (sys.argv[1:] or ['hub','hubw','hubi'])]
