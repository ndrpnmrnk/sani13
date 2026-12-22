# Версия 6: подарок, депо с маневровым паровозиком, вокзал с комнатами, лавка, мастерская, трофеи
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; from world import SN; from train6 import star,flake,rivets,rug,lantern,number,book; import deco4
def start(calm=.55): reset(); CALM[0]=calm; m=deco4.M4(); m['red_']=m['red']; return m
def F(n,p=(0,0,0)): return Part(n,p)
def bulbs(P,pts,m,r=.06): [P.ball(p,r,m,seg=8) for p in pts]
def drift(P,x,y,w,d,h=.16):   # мягкий сугроб
    R=random.Random(int(x*91+y*37)); [P.ball((x+R.uniform(-.38,.38)*w,y+R.uniform(-.32,.32)*d,0),(w*R.uniform(.34,.5),d*R.uniform(.4,.6),h*R.uniform(.5,1.0)),SN(),seg=14) for i in range(7)]
def snowtop(P,x0,x1,y,z,d,seed=1):   # снежная шапка с волнистым краем
    R=random.Random(seed); n=max(3,int((x1-x0)/.55)); [P.ball((x0+(x1-x0)*(i+.5)/n,y+R.uniform(-.04,.04),z),((x1-x0)/n*.72,d*R.uniform(.44,.56),R.uniform(.07,.13)),SN(),seg=12) for i in range(n)]
# ------------------------------------------------ подарок
def gift():
    m=start(.45); br,wd,wdd=m['br'],m['wd'],m['wdd']; pap=mat('#6a1a86',0,0,'paint',edge=.25,light='#c468e0'); pad=mat('#4a1066',0,0,'paint',edge=.2,light='#8a3aaa'); gd=mat('#c98f2a',1,light='#ffdf8a'); red=mat('#c01c34',0,0,'cloth',light='#ff6a74',edge=.3); rdd=mat('#7a0e22',0,0,'cloth'); wh=mat('#efe6d2',0,0,'paint',edge=.1); vel=mat('#3a1450',0,0,'cloth',light='#8a4ab8'); gl=mat('#ffd86a',0,1,light='#ffffff'); R=random.Random(13); S=.62; Hh=1.12
    def inside(p,x,y):
        c=False; j=len(p)-1
        for i in range(len(p)):
            if (p[i][1]>y)!=(p[j][1]>y) and x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0]: c=not c
            j=i
        return c
    def zig(a,b,n,q):   # рваная линия
        return [(a[0]+(b[0]-a[0])*t/n+(R.uniform(-q,q) if 0<t<n and a[0]!=b[0] or 0<t<n else 0),a[1]+(b[1]-a[1])*t/n+(R.uniform(-q,q)*.4 if 0<t<n else 0)) for t in range(n+1)]
    def shards(nm,W,Ht,T,n=3):   # лист бумаги рвётся на полосы; T переводит (u,v,глубина) в мир
        X=[-W/2]+[-W/2+W*(i/n)+R.uniform(-.05,.05) for i in range(1,n)]+[W/2]; L=[[(X[i],0),(X[i],Ht)] if i in(0,n) else zig((X[i],0),(X[i]+R.uniform(-.09,.09),Ht),9,.045) for i in range(n+1)]
        for i in range(n):
            pl=L[i]+L[i+1][::-1]; cx=sum(p[0] for p in pl)/len(pl); cy=Ht/2; P=F(f'{nm}{i}',T(cx,cy,0)); O=T(0,0,0)
            for off,th,mm,sc in((0,.016,pap,1),(-.012,.01,wh,1.025)):   # бумага и белая изнанка, видная на разрыве
                bm=bmesh.new(); q=[(cx+(x-cx)*sc,cy+(y-cy)*(1 if sc==1 else 1)) for x,y in pl]; vs=[bm.verts.new(T(x,y,off)) for x,y in q]; f=bm.faces.new(vs); r=bmesh.ops.extrude_face_region(bm,geom=[f]); d=Vector(T(0,0,off+th))-Vector(T(0,0,off)); bmesh.ops.translate(bm,vec=d,verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); P._add(bm,mm,Matrix())
            k=0   # узор: снежинки и звёзды золотой фольгой
            for v in range(int(Ht/.2)+1):
                for u in range(-5,6):
                    x=u*.21+(v%2)*.105; y=.11+v*.2
                    if abs(x)>W/2-.05 or y>Ht-.05 or not all(inside(pl,x+a,y+b) for a,b in((.055,0),(-.055,0),(0,.055),(0,-.055))): continue
                    k+=1
                    if (u+v)%2==0:
                        for a in range(3): t=a*math.pi/3; P.tube([T(x-.055*math.cos(t),y-.055*math.sin(t),.02),T(x+.055*math.cos(t),y+.055*math.sin(t),.02)],.0075,gd,seg=4,sub=1)
                    else: P.ball(T(x,y,.018),.018,gd,seg=6)
    e=.012; shards('g_s',2*S,Hh,lambda u,v,d:(u,-S-e-d,v+.02)); shards('g_n',2*S,Hh,lambda u,v,d:(-u,S+e+d,v+.02)); shards('g_e',2*S,Hh,lambda u,v,d:(S+e+d,u,v+.02)); shards('g_w',2*S,Hh,lambda u,v,d:(-S-e-d,-u,v+.02)); shards('g_t',2*S,2*S,lambda u,v,d:(u,v-S,Hh+.03+d),4)
    # лента: два обхвата, банты и хвосты
    for n,ax in(('g_ra',0),('g_rb',1)):
        P=F(n,(0,0,.6)); q=lambda a,b,z:(a,b,z) if ax else (b,a,z); w=.2
        for s in(1,-1): c=q(0,(S+.045)*s,.58); P.box(c,(w,.022,Hh+.09) if ax else (.022,w,Hh+.09),red,bev=.006); [P.box(q(.085*t,(S+.057)*s,.58),(.014,.012,Hh+.08) if ax else (.012,.014,Hh+.08),gd,bev=.003) for t in(1,-1)]
        P.box((0,0,Hh+.065),(w,2*S+.11,.022) if ax else (2*S+.11,w,.022),red,bev=.006); [P.box(q(.085*t,0,Hh+.079),(.014,2*S+.1,.01) if ax else (2*S+.1,.014,.01),gd,bev=.003) for t in(1,-1)]
    P=F('g_bow',(0,0,Hh+.08)); z=Hh+.08
    for k in range(5): a=k*2*math.pi/5+.3; ca,sa=math.cos(a),math.sin(a); P.tube([(0,0,z+.02),(.22*ca,.22*sa,z+.2),(.46*ca,.46*sa,z+.15),(.44*ca,.44*sa,z+.02),(.2*ca,.2*sa,z+.01),(0,0,z+.02)],[.03,.1,.13,.12,.07,.03],red,seg=10,sub=5,flat=.22); P.tube([(.1*ca,.1*sa,z+.1),(.27*ca,.27*sa,z+.2),(.45*ca,.45*sa,z+.15)],.009,gd,seg=5)
    for k in range(4): a=k*math.pi/2+.9; ca,sa=math.cos(a),math.sin(a); P.tube([(0,0,z+.1),(.14*ca,.14*sa,z+.34),(.3*ca,.3*sa,z+.3),(.26*ca,.26*sa,z+.15),(0,0,z+.1)],[.03,.08,.1,.08,.03],red,seg=10,sub=4,flat=.22)
    P.lathe((0,0,z+.12),[(0,0),(.1,.02),(.125,.08),(.1,.13),(0,.15)],gd,seg=20); star(P,(0,0,z+.28),.085,red,(0,0,0),5,.03)
    for s,a in((1,.5),(-1,2.5)):   # хвосты ленты и бирка
        ca,sa=math.cos(a),-abs(math.sin(a)); P.tube([(0,0,z+.05),(.3*ca,.3*sa,z+.08),(.5*ca,.5*sa,z+.02),(.62*ca,.62*sa,z-.0)],[.05,.075,.085,.09],red,seg=8,flat=.14)
    P=F('g_tag',(.36,-S-.1,.86)); P.box((.36,-S-.075,.74),(.34,.018,.24),wh,(0,8,0),bev=.02); P.torus((.36,-S-.09,.83),.022,.006,gd,(90,0,0),seg=10,s2=5); P.tube([(.1,-S-.08,1.12),(.25,-S-.1,.98),(.35,-S-.09,.84)],.008,gd,seg=5); text(P,'№13',(.36,-S-.088,.725),.13,rdd,(90,0,0),.008)
    # шкатулка под бумагой
    P=F('g_core'); P.box((0,0,.5),(1.12,1.12,.86),wd,bev=.05); [P.box((.55*a,.55*b,.5),(.13,.13,.92),gd,bev=.035) for a in(1,-1) for b in(1,-1)]; [P.lathe((.5*a,.5*b,.0),[(0,0),(.09,0),(.11,.05),(.07,.1),(0,.1)],gd,seg=14) for a in(1,-1) for b in(1,-1)]
    for r in range(4):
        a=r*math.pi/2; f=lambda x,y,z:(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z); ro=(0,0,math.degrees(a)); [P.box(f(0,-.57,z),(1.0,.03,.05),gd,ro,bev=.01) for z in(.14,.86)]; P.box(f(0,-.565,.5),(.8,.02,.56),vel,ro,bev=.01)
        for k in range(8): t=k*math.pi/4; P.tube([f(.07*math.cos(t),-.585,.5+.07*math.sin(t)),f(.2*math.cos(t),-.585,.5+.2*math.sin(t))],[.018,.006],gd,seg=6,sub=1)
        P.cyl(f(0,-.58,.5),.07,.03,gl,(90,0,math.degrees(a)),seg=16); [P.torus(f(.3*s,-.58,.5),.07,.012,gd,(90,0,math.degrees(a)),seg=14,s2=5) for s in(1,-1)]
    P.box((0,0,.9),(.98,.98,.05),gl,bev=.01); [P.box((.52*a,0,.95),(.08,1.12,.05),gd,bev=.015) for a in(1,-1)]; [P.box((0,.52*a,.95),(1.12,.08,.05),gd,bev=.015) for a in(1,-1)]
    P=F('g_lid',(0,.56,.96)); P.box((0,0,1.01),(1.16,1.16,.1),wd,bev=.035); P.box((0,0,1.07),(.86,.86,.06),vel,bev=.02); [P.box((.55*a,.55*b,1.01),(.15,.15,.14),gd,bev=.035) for a in(1,-1) for b in(1,-1)]; [P.torus((0,0,1.1),r,.014,gd,seg=26,s2=6) for r in(.2,.32)]; star(P,(0,0,1.11),.17,gd,(0,0,0),6,.03); P.ball((0,0,1.12),.05,gl,seg=12)
    P=F('g_lock',(0,-.6,.92)); P.box((0,-.61,.9),(.26,.06,.3),gd,bev=.035); P.cyl((0,-.645,.92),.07,.03,wdd,(90,0,0),seg=16); P.box((0,-.65,.86),(.035,.03,.1),wdd,bev=.01); [P.ball((.09*a,-.645,.9+.1*b),.016,wdd,seg=6) for a in(1,-1) for b in(1,-1)]
    build('gift',2048,preview=False,ang=50)
# ------------------------------------------------ депо
def depot():
    m=start(.5); br,wd,wdd,ir,irl,stl,cu,rd,wn,st=m['br'],m['wd'],m['wdd'],m['ir'],m['irl'],m['stl'],m['cu'],m['rd'],m['wn'],m['st']; grn=mat('#1f5a48',0,0,'rust',k=.5,light='#5fae90'); cr=m['cr']; blk=m['blk']; brd=m['brd']; hz=mat('#d8a63a')
    P=F('shunt')   # маневровый паровозик «Кузя»: короткий котёл, большая труба, кабина сзади (-x)
    P.box((0,0,.85),(4.6,3.0,.3),ir,bev=.06); [P.box((0,1.53*s,.86),(4.62,.08,.3),m['rd'],bev=.02) for s in(1,-1)]
    for s in(1,-1):
        P.tube([(-2.4,1.9*s,.5),(-1.9,1.9*s,.16),(1.9,1.9*s,.16),(2.5,1.9*s,.5),(2.7,1.9*s,1.0)],[.08,.12,.12,.1,.05],br,seg=9,sub=5); [P.tube([(x,1.5*s,.8),(x+.06,1.86*s,.22)],.07,ir,seg=6,sub=2) for x in(-1.6,0,1.6)]; P.cyl((1.2,1.55*s,.75),.24,.8,grn,(0,90,0),seg=16,bev=.05); P.tube([(.8,1.6*s,.75),(-.6,1.66*s,.62)],.05,irl,seg=6,sub=1)
        for x in(-2.42,2.42): sx=1 if x>0 else -1; P.cyl((x+.08*sx,.95*s,.88),.08,.24,ir,(0,90,0),seg=12); P.cyl((x+.21*sx,.95*s,.88),.19,.06,irl,(0,90,0),seg=18)
        P.tube([(-.6,1.44*s,1.05),(2.2,1.44*s,1.05)],.03,br,seg=6,sub=1); rivets(P,[(-2.1+.35*k,1.58*s,.86) for k in range(13)],br,.03)
    P.cyl((.95,0,1.95),.92,2.5,grn,(0,90,0),seg=32,bev=.08); [P.torus((x,0,1.95),.93,.045,br,(0,90,0),seg=32,s2=7) for x in(-.1,.6,1.35,2.05)]; P.cyl((2.25,0,1.95),.82,.16,ir,(0,90,0),seg=28); P.torus((2.33,0,1.95),.62,.05,br,(0,90,0),seg=26); [P.tube([(2.35,.14*math.cos(a),1.95+.14*math.sin(a)),(2.34,.58*math.cos(a),1.95+.58*math.sin(a))],[.035,.018],br,seg=5,sub=1) for a in [k*math.pi/3 for k in range(6)]]; P.cyl((2.36,0,1.95),.16,.08,br,(0,90,0),seg=16)
    P.cyl((2.25,0,3.02),.26,.36,br,(0,90,0),seg=20); P.cyl((2.44,0,3.02),.21,.05,wn,(0,90,0),seg=20); P.box((2.2,0,2.85),(.2,.18,.2),ir)
    P.lathe((1.55,0,2.75),[(0,0),(.36,0),(.24,.12),(.24,.7),(.48,1.05),(.5,1.2),(.4,1.2),(.36,1.08),(0,1.02)],ir,seg=24); P.torus((1.55,0,3.94),.47,.05,br,seg=24); P.lathe((.55,0,2.8),[(.36,-.04),(.32,.06),(.32,.3),(.2,.46),(0,.5)],br,seg=22); P.tube([(.05,-.3,2.8),(.05,-.3,3.2),(.05,.3,3.2),(.05,.3,2.8)],.035,ir,seg=6); P.lathe((.05,0,2.86),[(.18,0),(.13,.1),(.09,.26),(0,.28)],br,seg=16)
    P.box((-1.35,0,1.6),(1.8,2.7,1.2),grn,bev=.06); [P.box((-1.35+.84*a,1.27*b,2.6),(.14,.14,1.1),grn,bev=.03) for a in(1,-1) for b in(1,-1)]; [P.box((-1.35,1.36*s,1.68),(1.3,.03,.72),m['rd'],bev=.02) for s in(1,-1)]; [number(P,(-1.35,1.39*s,1.68),br,1.15,-1 if s<0 else 1) for s in(1,-1)]; [P.box((-1.35,1.37*s,z),(1.6,.04,.05),br,bev=.01) for s in(1,-1) for z in(1.24,2.14)]
    P.box((-1.35,0,2.24),(1.75,2.65,.08),br,bev=.03); [P.box((-1.35+.86*a,.7*b,2.72),(.05,.9,.75),mat('#ffd27a',0,.55),bev=.01) for a in(1,-1) for b in(1,-1)]
    for i in range(5): a=(i-2)/2; P.box((-1.35,a*1.25,3.28-.16*a*a),(2.3,.66,.1),m['rd'] if i%2 else mat('#35323f',.4,0,'paint',k=.6),(a*-14,0,0),bev=.03)
    [P.box((-1.35,1.62*s,3.1),(2.34,.05,.1),br,bev=.015) for s in(1,-1)]; P.lathe((-1.35,0,3.3),[(.2,0),(.16,.1),(.24,.16),(0,.28)],br,seg=16); [P.cyl((-2.5,1.0*s,1.4),.12,.1,mat('#ff4a3a',0,1),(0,90,0),seg=14) for s in(1,-1)]
    [P.box((2.62,.3*i,.45),(.06,.1,.7),irl,(0,-24,0),bev=.015) for i in range(-4,5)]; P.box((2.5,0,.78),(.1,2.7,.12),m['rd'],bev=.02); snowtop(P,-.9,.0,0,3.3,1.0,3) if 0 else None
    P=F('shgear',(0,1.42,.5)); P.torus((0,1.42,.5),.42,.06,br,(90,0,0),seg=24); P.cyl((0,1.42,.5),.11,.14,ir,(90,0,0),seg=12); [P.box((0,1.42,.5),(.8,.05,.075),br,(0,i*45,0),bev=.01) for i in range(4)]
    # трап ко входу в вагон: от площадки (x=0 торец вагона) вниз к x=4
    P=F('ramp'); [P.box((.62+.0,y,1.08),(1.2,.34,.09),wd if k%2 else wdd,bev=.015) for k,y in enumerate((-.88,-.53,-.18,.18,.53,.88))]
    n=8
    for i in range(n): x0=1.25+i*.34; z=1.08-(i+1)*1.08/(n+1); P.box((x0+.16,0,z),(.36,2.1,.08),wd if i%2 else wdd,bev=.015); P.box((x0+.01,0,z-.07),(.03,2.0,.13),br if i%2 else ir,bev=.006)
    for s in(1,-1):
        P.tube([(1.2,1.0*s,1.0),(4.1,1.0*s,.04)],.07,ir,seg=7,sub=1); P.box((.62,1.0*s,.55),(1.2,.08,1.0),wdd,bev=.02); P.tube([(.1,1.06*s,2.0),(1.2,1.06*s,2.0),(4.05,1.06*s,.98)],.04,br,seg=8,sub=1); P.tube([(.1,1.06*s,1.6),(1.2,1.06*s,1.6),(4.05,1.06*s,.6)],.02,br,seg=6,sub=1)
        for x,z in((.12,1.1),(1.2,1.1),(2.6,.62),(4.05,.05)): P.tube([(x,1.06*s,z-.1),(x,1.06*s,z+.94)],.04,br,seg=7,sub=1); P.ball((x,1.06*s,z+.98),.065,br,seg=9)
        P.lathe((4.05,1.06*s,1.03),[(0,0),(.05,0),(.1,.08),(.08,.24),(.11,.26),(0,.36)],wn,seg=12)
    # портал депо с вывеской и гирляндой
    P=F('gate')
    for x in(-5.4,5.4):
        for s in(1,-1): P.box((x,2.95*s,.12),(.8,.6,.24),st,bev=.04); P.box((x,2.95*s,2.3),(.24,.3,4.4),ir,bev=.04); [P.box((x,2.95*s,z),(.32,.38,.1),br,bev=.02) for z in(.35,2.3,4.3)]; P.tube([(x,2.9*s,3.5),(x,2.1*s,4.42)],.06,br,seg=8,sub=1)
        P.box((x,0,4.55),(.26,6.3,.26),ir,bev=.04); [P.tube([(x,-2.6+.9*k,4.45),(x,-2.15+.9*k,4.1),(x,-1.7+.9*k,4.45)],.03,br,seg=5,sub=1) for k in range(6)]
    P.box((0,2.95,4.55),(10.8,.22,.22),ir,bev=.03); P.box((0,2.95,5.2),(5.0,.16,1.0),m['rd'],bev=.06); [P.box((0,2.93,5.2+.52*s),(5.14,.24,.1),br,bev=.03) for s in(1,-1)]; [P.box((2.52*s,2.93,5.2),(.1,.24,1.1),br,bev=.03) for s in(1,-1)]; text(P,'ДЕПО',(0,2.84,5.18),.82,mat('#ffe2a0',0,.9),h=.06); bulbs(P,[(-2.4+.4*k,2.8,5.74) for k in range(13)],wn,.06); bulbs(P,[(-2.4+.4*k,2.8,4.66) for k in range(13)],wn,.06)
    for i in range(12): x=-5.2+i*.95; P.ball((x,2.8,4.42-.12*math.sin(i*1.1)),.055,(wn,m['glr'],m['glg'])[i%3],seg=8)
    for x in(-3.8,3.8): P.lathe((x,2.6,4.0),[(.05,.3),(.24,.08),(.27,0),(0,.05)],br,seg=16); P.ball((x,2.6,4.0),.12,wn,seg=10); P.tube([(x,2.6,4.28),(x,2.9,4.5)],.03,ir,seg=6,sub=1)
    P=F('till')   # касса: чугунный столбик с рычагом и циферблатом цены
    P.cyl((0,0,.08),.62,.16,st,seg=24); P.lathe((0,0,.16),[(0,0),(.42,0),(.36,.1),(.2,.2),(.17,.75),(.3,.88),(0,.9)],ir,seg=20); P.box((0,0,1.32),(.95,.5,.62),m['rd'],bev=.09,seg=3); P.box((0,-.27,1.36),(.74,.04,.38),mat('#ffd27a',0,.8),bev=.015); [P.box((0,-.28,1.36+.22*s),(.82,.06,.05),br,bev=.015) for s in(1,-1)]; [P.box((.4*s,-.28,1.36),(.05,.06,.48),br,bev=.015) for s in(1,-1)]; P.lathe((0,0,1.62),[(.5,0),(.36,.12),(.12,.2),(.1,.3),(0,.36)],br,seg=20,sc=(1,.55,1)); P.tube([(.5,0,1.25),(.72,-.05,1.35),(.76,-.06,1.8)],.04,stl,seg=8); P.ball((.76,-.06,1.86),.09,m['glr'],seg=12); P.box((-.0,-.3,1.02),(.3,.1,.1),br,bev=.02)
    # буфер в тупике, стрелка, ящики
    P=F('buff'); [P.box((0,1.5*s,.55),(.3,.3,1.1),wdd,bev=.03) for s in(1,-1)]; P.box((.1,0,1.0),(.34,3.8,.36),hz,bev=.04); [P.box((.29,-1.6+.8*k,1.0),(.02,.3,.38),blk,(20,0,0),bev=.005) for k in range(5)]; [P.tube([(0,1.5*s,.9),(-1.0,1.5*s,.05)],.09,ir,seg=7,sub=1) for s in(1,-1)]; P.ball((.0,0,1.34),.13,m['glr'],seg=12); P.lathe((0,0,1.16),[(.1,0),(.12,.08),(0,.1)],br,seg=12)
    build('depot',2048,preview=False,ang=44)
# ------------------------------------------------ вокзал: здание, внутри три комнаты
def hub():   # начало координат: середина порога, y внутрь здания, x от -10 до 10, глубина 8.6
    m=start(.5); br,wd,wdd,ir,stl,cu,rd,wn,st,cr=m['br'],m['wd'],m['wdd'],m['ir'],m['stl'],m['cu'],m['rd'],m['wn'],m['st'],m['cr']; bk=mat('#7a3a36',0,0,'brick',light='#b06a5a'); tr=mat('#d8c8a4',0,0,'paint',light='#fff2d2'); teal=mat('#1f4f50',0,0,'wood',k=.5,light='#5f9c94'); gls=mat('#ffd890',0,.75,light='#fff4d0'); glb=mat('#3a5a80',0,.2,light='#7aa0c8'); blk=m['blk']; D=8.6; H=3.5
    P=F('h_floor'); P.box((0,D/2,.1),(20.4,D+.3,.2),st,bev=.04)
    for i in range(12):   # паркет слева
        for j in range(16): P.box((-9.65+.52*i,.4+.52*j,.215),(.5,.5,.03),wd if (i+j)%2 else wdd,bev=0)
    for i in range(12):   # плитка в зале
        for j in range(15): P.box((-3.05+.555*i,.42+.56*j,.215),(.54,.545,.03),cr if (i+j)%2 else mat('#5a2430',0,0,'paint'),bev=0)
    for i in range(6):
        for j in range(16): P.box((4.2+1.06*i,.4+.52*j,.215),(1.04,.5,.03),teal if j%2 else wdd,bev=0)
    P=F('h_wall')   # задняя и боковые стены, перегородки
    P.box((0,D,H/2+.2),(20.4,.3,H),bk,bev=.03); [P.box((10.1*s,D/2,H/2+.2),(.3,D+.3,H),bk,bev=.03) for s in(1,-1)]; P.box((0,D-.18,.75),(20.0,.08,1.1),wd,bev=.02); [P.box((9.92*s,D/2,.75),(.08,D-.3,1.1),wd,bev=.02) for s in(1,-1)]; P.box((0,D-.2,1.33),(20.0,.12,.08),br,bev=.02); [P.box((9.9*s,D/2,1.33),(.12,D-.3,.08),br,bev=.02) for s in(1,-1)]; P.box((0,D-.18,H+.12),(20.0,.2,.18),tr,bev=.04)
    [P.box((-9.7+.6*i,D-.235,.75),(.05,.03,1.0),wdd,bev=.008) for i in range(33)]
    for s in(1,-1):   # перегородки с широкими арками
        P.box((3.55*s,5.85,H/2+.2),(.26,5.3,H),teal,bev=.03); P.box((3.55*s,3.18,H/2+.2),(.4,.36,H+.1),tr,bev=.05); P.box((3.55*s,5.85,H+.2),(.36,5.4,.14),br,bev=.03); [P.box((3.55*s+.15*q,5.85,.75),(.05,5.2,1.1),wd,bev=.02) for q in(1,-1)]; P.ball((3.55*s,3.18,H+.42),.17,wn,seg=16); P.lathe((3.55*s,3.18,H+.24),[(.2,0),(.1,.05),(.12,.1),(0,.12)],br,seg=14)
    P=F('h_low')   # низ передней стены, виден всегда
    for a,b in((-10.2,-1.35),(1.35,10.2)): P.box(((a+b)/2,0,.5),(b-a,.32,.7),bk,bev=.03); P.box(((a+b)/2,0,.88),(b-a+.04,.42,.1),tr,bev=.03)
    P.box((0,-.35,.12),(3.2,1.0,.16),st,bev=.03); P.box((0,-.3,.215),(2.3,.8,.03),mat('#7a2433',0,0,'cloth'),bev=.01); [P.box((1.45*s,0,.75),(.3,.44,1.2),tr,bev=.05) for s in(1,-1)]
    for x in(-9.2,-6.2,-3.4,3.4,6.2,9.2): drift(P,x,-.45,1.3,.7,.17)
    P=F('h_front')   # фасад
    for a,b in((-10.2,-1.35),(1.35,10.2)): P.box(((a+b)/2,0,H-.12),(b-a,.3,.75),bk,bev=.03)
    for s in(1,-1):
        for k,x in enumerate((1.75,4.55,7.35,10.05)): P.box((x*s,-.05,2.1),(.42,.46,2.6),bk,bev=.04); P.box((x*s,-.22,2.1),(.18,.16,2.5),tr,bev=.03); P.box((x*s,-.1,3.3),(.6,.6,.16),tr,bev=.04)
        for x in(3.15,5.95,8.7):   # большие окна с переплётом и светом
            P.box((x*s,.05,2.06),(2.3,.06,2.2),gls,bev=.01); [P.box((x*s+q,-.02,2.06),(.06,.08,2.2),teal,bev=.01) for q in(-1.12,-.56,0,.56,1.12)]; [P.box((x*s,-.02,z),(2.3,.08,.06),teal,bev=.01) for z in(1.0,1.75,2.5,3.12)]; P.box((x*s,-.2,.96),(2.4,.34,.08),tr,bev=.02); snowtop(P,x*s-1.1,x*s+1.1,-.22,1.02,.28,int(x*10)); P.torus((x*s,-.04,2.5),.55,.03,br,(90,0,0),seg=24,arc=.5)
        P.box((1.15*s,-.35,1.55),(.1,.95,2.5),teal,(0,0,16*s),bev=.03); P.box((1.17*s,-.36,1.9),(.12,.6,1.3),gls,(0,0,16*s),bev=.02); P.ball((1.28*s,-.72,1.35),.06,br,seg=10)
        lantern_(P,(1.75*s,-.35,2.55),m,2.2)
    P.box((0,-.1,3.35),(3.4,.5,.3),tr,bev=.05); P.torus((0,-.1,2.7),1.35,.12,tr,(90,0,0),seg=32,arc=.5); P.cyl((0,.02,2.7),1.28,.06,gls,(90,0,0),seg=36) if 0 else None
    P.box((0,-.28,4.25),(5.6,.22,1.05),rd,bev=.08); [P.box((0,-.3,4.25+.56*s),(5.8,.34,.13),br,bev=.04) for s in(1,-1)]; [P.box((2.86*s,-.3,4.25),(.13,.34,1.22),br,bev=.04) for s in(1,-1)]; text(P,'ВОКЗАЛ № 13',(0,-.42,4.24),.66,mat('#ffe6a8',0,1),h=.06); bulbs(P,[(-2.75+.42*k,-.48,4.93) for k in range(14)],wn,.07); bulbs(P,[(-2.75+.42*k,-.48,3.58) for k in range(14)],wn,.07)
    P.cyl((0,-.2,5.75),.86,.3,br,(90,0,0),seg=36,bev=.05); P.cyl((0,-.36,5.75),.74,.05,mat('#fff2d0',0,.95),(90,0,0),seg=36); [P.box((.6*math.cos(a),-.4,5.75+.6*math.sin(a)),(.05,.03,.13),blk,(0,90-math.degrees(a),0),bev=.005) for a in [k*math.pi/6 for k in range(12)]]; P.box((.02,-.42,6.0),(.06,.03,.5),blk,(0,4,0),bev=.01); P.box((-.16,-.42,5.86),(.07,.03,.4),blk,(0,-54,0),bev=.01); P.ball((0,-.43,5.75),.06,br,seg=10)
    P=F('h_roof')   # крыша с гранями, башенка с часами, трубы, снег
    e0,e1,yf,yb,zr,rx=10.5,10.5,-.35,D+.35,H+2.25,6.9; z0=H+.36; dk=mat('#24404a',0,0,'paint',light='#5f8a94')
    def face3(pts,m,th=.1):
        bm=bmesh.new(); v=[bm.verts.new(p) for p in pts]; f=bm.faces.new(v); f.normal_update(); n_=f.normal.copy(); n_=n_ if n_.z>0 else -n_; q=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=n_*th,verts=[x for x in q['geom'] if isinstance(x,bmesh.types.BMVert)]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,m,Matrix())
    A,B_,C,E=(-e0,yf,z0),(e0,yf,z0),(e0,yb,z0),(-e0,yb,z0); R1,R2=(-rx,D/2,zr),(rx,D/2,zr)
    for f in((A,B_,R2,R1),(C,E,R1,R2),(B_,C,R2),(E,A,R1)): face3(f,dk)
    lp=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*t for i in range(3))
    for k in range(27):   # фальцы кровли
        x=-e0+2*e0*k/26; t=1 if abs(x)<rx else (e0-abs(x))/(e0-rx)
        for y in(yf,yb): q0=(x,y,z0+.1); q1=(x,y+(D/2-y)*t,z0+.12+(zr-z0)*t); P.tube([q0,q1],.035,teal,seg=5,sub=1) if t>.04 else None
    for s in(1,-1): [P.tube([lp((s*e0,yf,z0+.1),(s*e0,yb,z0+.1),k/8),lp((s*e0,yf,z0+.1),(s*e0,yb,z0+.1),k/8) if 0 else (s*(e0-(e0-rx)*(1-abs(k/8-.5)*2)),yf+(yb-yf)*k/8,z0+.12+(zr-z0)*(1-abs(k/8-.5)*2))],.035,teal,seg=5,sub=1) for k in range(1,8)]; [P.tube([(s*e0,y,z0+.1),(s*rx,D/2,zr+.1)],.07,br,seg=7,sub=1) for y in(yf,yb)]
    def snow(a,b,c,d,seed):   # мягкий снежный покров на скате: a,b низ, d,c верх
        bm=bmesh.new(); N,K=70,7; g=[]; n_=(Vector(b)-Vector(a)).cross(Vector(d)-Vector(a)).normalized(); n_=n_ if n_.z>0 else -n_
        for i in range(N+1):
            u=i/N; v0=.3+.16*noise.noise(Vector((u*9,seed,0)))+.06*math.sin(u*43+seed); q=[]
            for j in range(K+1):
                w=j/K; v=v0+(1.0-v0)*w; lo=Vector(lp(a,b,u)); hi=Vector(lp(d,c,u)); th=.02+.15*min(1,math.sin(min(1,w*2.2)*1.57))+.03*noise.noise(Vector((u*26,v*7,seed))); q.append(bm.verts.new(lo.lerp(hi,v)+n_*(th if 0<i<N else 0)))
            g.append(q)
        for i in range(N):
            for j in range(K): bm.faces.new((g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]))
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if sum(f.normal.z for f in bm.faces)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
        P._add(bm,SN(),Matrix())
    up=lambda p:(p[0],p[1],p[2]+.06); snow(up(A),up(B_),up(R2),up(R1),1); snow(up(C),up(E),up(R1),up(R2),2)
    P.box((0,D/2,zr+.16),(2*rx,.3,.16),br,bev=.05); [P.lathe((x,D/2,zr+.2),[(.12,0),(.05,.2),(.1,.3),(0,.55)],br,seg=12) for x in(-6.5,-3.2,3.2,6.5)]
    P.box((0,-.25,H+.32),(20.9,.24,.2),tr,bev=.05); bulbs(P,[(-10+.65*k,-.4,H+.2-.08*math.sin(k*1.2)) for k in range(32)],wn,.06)
    P.box((0,.45,5.6),(2.2,1.6,2.2),bk,bev=.06); P.box((0,.45,6.78),(2.6,2.0,.2),tr,bev=.05); P.lathe((0,.45,6.85),[(1.35,0),(1.2,.25),(.75,.55),(.65,.9),(.3,1.15),(.1,1.5),(0,1.9)],teal,(0,0,45),seg=4); P.ball((0,.45,8.75),.13,br,seg=12); star(P,(0,.45,9.05),.32,mat('#ffd24a',0,1),(90,0,0),5,.08)
    for x,y in((-7.4,5.6),(7.0,5.2)): P.box((x,y,H+1.5),(.8,.7,1.7),bk,bev=.04); P.box((x,y,H+2.4),(1.0,.9,.16),tr,bev=.04); [P.cyl((x+.2*s,y,H+2.6),.13,.35,cu,seg=12) for s in(1,-1)]; snowtop(P,x-.45,x+.45,y,H+2.5,.7,4)
    build('hub',2048,preview=False,ang=44)
def lantern_(P,c,m,s):   # большой настенный фонарь лицом в -y
    x,y,z=c; br,wn=m['br'],m['wn']; P.tube([(x,y+.25,z),(x,y,z+.12*s),(x,y-.1*s,z+.1*s)],.02*s,br,seg=7); y-=.12*s; P.lathe((x,y,z-.02*s),[(0,.13*s),(.04*s,.1*s),(.1*s,.04*s),(.11*s,.01*s),(0,0)],br,seg=8); P.lathe((x,y,z-.24*s),[(.05*s,.22*s),(.085*s,.14*s),(.055*s,0),(0,0)],wn,seg=8); P.cyl((x,y,z-.25*s),.07*s,.03*s,br,seg=8)
def hubi():   # обстановка комнат, лавка и мастерская на перроне
    m=start(.55); br,wd,wdd,ir,irl,stl,cu,rd,wn,st,cr,red,navy,teal=[m[k] for k in('br','wd','wdd','ir','irl','stl','cu','rd','wn','st','cr','red','navy','teal')]; blk=m['blk']; pap=m['paper']; vio=m['vio']; glb,glg,glr,glv=m['glb'],m['glg'],m['glr'],m['glv']; fur=m['fur']; mir=mat('#42587c',.3,.05,light='#b8d4f0'); R=random.Random(6); gold=mat('#c98f2a',1,light='#ffdf8a'); Z=.23
    # гримёрная: центр комнаты (0,0), задняя стена y=+4, комната 6 на 8
    P=F('r_dress'); P.cyl((0,.6,Z+.09),1.75,.2,rd,seg=44,bev=.03); P.torus((0,.6,Z+.18),1.72,.05,br,seg=46); P.cyl((0,.6,Z+.21),1.4,.06,red,seg=40,bev=.01); star(P,(0,.6,Z+.25),1.05,gold,(0,0,0),8,.012,.5); bulbs(P,[(1.76*math.cos(a),.6+1.76*math.sin(a),Z+.09) for a in [k*math.pi/12 for k in range(24)]],wn,.05)
    P.box((0,3.55,1.95),(2.7,.2,3.2),br,bev=.09); P.box((0,3.43,1.95),(2.3,.06,2.8),mir,bev=.02); [P.ball((1.25*s,3.38,.6+i*.44),.085,wn,seg=10) for s in(1,-1) for i in range(7)]; [P.ball((-.9+.45*i,3.38,3.42),.085,wn,seg=10) for i in range(5)]; P.lathe((0,3.5,3.5),[(1.3,0),(.8,.25),(.3,.5),(0,.56)],br,seg=24,sc=(1,.2,1)); star(P,(0,3.36,3.72),.2,gold)
    for s in(1,-1): [P.tube([(1.62*s+.2*s*k,3.55,3.5),(1.6*s+.24*s*k,3.5,1.8),(1.55*s+.25*s*k,3.52,.28)],[.13,.12,.16],red,seg=9,sub=3) for k in range(4)]; P.box((2.0*s,3.55,3.55),(1.2,.26,.16),br,bev=.05)
    for y,c in((1.9,cr),(-.6,teal)):   # гримёрные столики у левой стены
        P.box((-2.6,y,.68),(.7,1.7,.9),wd,bev=.05); P.box((-2.6,y,1.16),(.8,1.8,.07),br,bev=.02); [P.box((-2.23,y+.55*q,.72),(.04,.44,.5),wdd,bev=.02) for q in(-1,0,1)]; [P.ball((-2.19,y+.55*q,.74),.035,br,seg=8) for q in(-1,0,1)]; P.lathe((-2.88,y,1.95),[(0,0),(.62,0),(.66,.05),(0,.09)],br,(0,90,0),seg=28); P.cyl((-2.8,y,1.95),.55,.03,mir,(0,90,0),seg=28); [P.ball((-2.76,y+.64*math.cos(a),1.95+.64*math.sin(a)),.055,wn,seg=8) for a in [k*math.pi/5 for k in range(10)]]
        [P.lathe((-2.5,y-.6+.2*k,1.2),[(0,0),(.05,0),(.055,.1),(.02,.15),(.03,.2),(0,.22)],(glv,glb,red,gold)[k%4],seg=10) for k in range(4)]; P.lathe((-2.45,y+.45,1.2),[(0,0),(.13,0),(.14,.07),(0,.1)],(red,navy)[y<0],seg=16); P.cyl((-1.75,y,.52),.27,.09,c,seg=20,bev=.03); P.cyl((-1.75,y,.36),.06,.3,br,seg=8); P.cyl((-1.75,y,.25),.2,.04,br,seg=16)
    P.tube([(2.75,-1.6,2.3),(2.75,2.4,2.3)],.04,br,seg=8,sub=1); [P.tube([(2.75,y,.23),(2.75,y,2.3)],.04,br,seg=8,sub=1) for y in(-1.6,.4,2.4)]   # вешалка с костюмами
    for k in range(9): y=-1.35+.42*k; c=(red,teal,cr,navy,vio,mat('#c4501c',0,0,'cloth'),mat('#c9c2e6',0,0,'cloth'),mat('#4f5a34',0,0,'cloth'),fur)[k]; P.torus((2.75,y,2.3),.05,.012,stl,(90,0,0),seg=10,s2=5); P.lathe((2.75,y,1.05),[(0,0),(.3,0),(.26,.35),(.2,.7),(.25,1.0),(.1,1.17),(0,1.19)],c,seg=16,sc=(1,.42,1)); [P.tube([(2.75+.2*q,y,2.0),(2.75+.3*q,y,1.7),(2.75+.28*q,y,1.35)],[.07,.065,.05],c,seg=8,flat=.7) for q in(1,-1)]; [P.ball((2.48,y,1.4+.2*j),.018,gold,seg=6) for j in range(3)]
    P.box((2.75,.4,2.62),(.5,4.2,.05),wd,bev=.015); [P.lathe((2.75,-1.3+.85*k,2.65),[(0,0),(.27,.01),(.27,.03),(.15,.03),(.14,.22),(0,.24)],(blk,red,navy,wd,vio)[k],seg=22) for k in range(5)]; rug(P,-1.6,1.6,1.4,vio,gold,-2.4); P.Z=0
    # телеграф: пульт коммутатора, карта путей, рация, стол
    P=F('r_tele'); P.box((0,3.62,1.7),(3.4,.4,2.9),wd,bev=.06); P.box((0,3.4,2.35),(3.1,.06,1.3),wdd,bev=.02); [P.cyl((-1.35+.3*i,3.35,1.9+.28*j),.055,.05,br,(90,0,0),seg=10) for i in range(10) for j in range(4)]; [P.ball((-1.35+.3*i,3.31,1.9+.28*j),.035,(glg,glr,wn,glb)[(i*3+j*5)%4],seg=8) for i in range(10) for j in range(4) if (i*7+j*3)%3]
    for a,b in((0,4),(2,7),(5,9),(3,1),(8,6)): x0,x1=-1.35+.3*a,-1.35+.3*b; P.tube([(x0,3.3,2.2),((x0+x1)/2,3.1,1.55),(x1,3.3,1.9)],.02,(red,navy,teal,blk,cr)[a%5],seg=6)
    P.box((0,3.1,1.12),(3.4,.9,.1),wd,bev=.03); [P.box((1.55*s,3.1,.66),(.16,.8,.85),wdd,bev=.03) for s in(1,-1)]; [P.tube([(-1.2+.3*i,2.9,1.18),(-1.2+.3*i,2.84,1.34)],[.02,.028],(br,stl)[i%2],seg=6,sub=1) for i in range(9)]; P.lathe((0,3.55,3.1),[(1.5,0),(1.0,.2),(.4,.36),(0,.4)],br,seg=24,sc=(1,.2,1))
    P.box((0,.7,.98),(2.5,1.2,.1),wd,bev=.03); [P.box((1.05*a,.7+.45*b,.58),(.14,.14,.75),wdd,bev=.03) for a in(1,-1) for b in(1,-1)]; P.box((0,.7,1.04),(2.2,.95,.015),teal,bev=.005)   # стол с аппаратом Морзе
    P.box((-.4,.65,1.13),(.7,.42,.14),wdd,bev=.03); P.cyl((-.55,.65,1.3),.15,.06,br,(90,0,0),seg=22); P.cyl((-.22,.65,1.27),.1,.06,br,(90,0,0),seg=18); P.tube([(-.55,.65,1.45),(-.2,.62,1.4),(.15,.5,1.1),(.4,.3,1.07),(.75,.45,1.08),(.95,.2,1.07)],[.05]*6,cr,seg=6,sub=5,flat=.08); P.box((.55,.9,1.09),(.36,.18,.05),wdd,bev=.015); P.tube([(.42,.9,1.13),(.66,.9,1.17)],.02,br,seg=6,sub=1); P.cyl((.68,.9,1.19),.05,.03,blk,seg=12)
    P.lathe((.95,1.05,1.05),[(0,0),(.16,0),(.14,.04),(.025,.08),(.025,.42),(0,.42)],br,seg=16); P.lathe((.95,1.05,1.4),[(.08,.2),(.25,.02),(.24,0),(0,.05)],mat('#2f8a5a',0,.5,light='#9affc0'),seg=18); P.cyl((0,-.45,.56),.3,.1,red,seg=20,bev=.03); P.cyl((0,-.45,.38),.06,.32,br,seg=8)
    P.box((2.78,1.2,2.0),(.08,3.0,1.9),pap,bev=.02); [P.box((2.75,1.2,2.0+.98*s),(.12,3.2,.1),br,bev=.03) for s in(1,-1)]; [P.box((2.75,1.2+1.55*s,2.0),(.12,.1,2.0),br,bev=.03) for s in(1,-1)]   # карта пути
    pts=[(-1.2,1.4),(-.6,1.75),(0,1.55),(.5,2.0),(1.0,1.8),(1.25,2.5)]; P.tube([(2.72,1.2+a,b) for a,b in pts],.022,red,seg=6); P.tube([(2.72,1.2+.0,1.55),(2.72,1.2+.45,1.3),(2.72,1.2+1.0,1.8)],.016,navy,seg=6); [P.ball((2.7,1.2+a,b),.06,(glg,wn,glr)[k%3],seg=9) for k,(a,b) in enumerate(pts)]; [P.lathe((2.72,1.2+a,b),[(.1,0),(0,.2)],teal,seg=7) for a,b in((-.9,2.2),(-.65,2.3),(.2,2.5),(.8,1.3))]
    P.box((-2.55,2.2,.75),(.7,1.4,1.05),wdd,bev=.05); P.box((-2.5,2.2,1.65),(.6,1.2,.75),wd,bev=.1,seg=3); P.cyl((-2.18,2.45,1.68),.22,.04,cr,(0,90,0),seg=22); P.torus((-2.16,2.45,1.68),.23,.02,br,(0,90,0),seg=24); [P.box((-2.18,1.75+.13*k,1.68),(.02,.03,.42),br,bev=.006) for k in range(4)]; [P.ball((-2.16,2.0+.2*k,1.36),.04,br,seg=8) for k in range(4)]   # радиоприёмник
    for y in(-.6,): P.lathe((-2.4,y,.23),[(0,0),(.42,0),(.46,.1),(.4,.6),(.34,.95),(.14,1.05),(.12,3.0),(0,3.0)],ir,seg=22); P.box((-1.99,y,.62),(.06,.36,.3),m['gl'],bev=.015); [P.torus((-2.4,y,z),.44,.03,br,seg=24) for z in(.4,.9)]; P.lathe((-2.4,y,1.24),[(0,0),(.17,0),(.2,.1),(.12,.2),(0,.24)],cu,seg=16)
    rug(P,-1.7,1.7,1.5,navy,gold,-2.2)
    # зал: люстра не нужна, скамьи, касса, ёлочка, постаменты трофеев
    P=F('r_hall'); P.box((0,3.6,1.5),(2.6,.5,2.5),wd,bev=.06); P.box((0,3.32,1.9),(1.7,.06,1.0),mat('#ffd890',0,.7),bev=.015); [P.box((-.7+.2*k,3.28,1.9),(.035,.04,1.0),br,bev=.008) for k in range(8)]; P.box((0,3.2,1.32),(2.2,.5,.08),br,bev=.02); P.box((0,3.3,2.72),(2.2,.1,.36),rd,bev=.03); text(P,'ТРОФЕИ',(0,3.23,2.72),.26,mat('#ffe6a8',0,1),h=.03); P.lathe((0,3.6,2.75),[(1.2,0),(.8,.2),(.3,.4),(0,.45)],br,seg=24,sc=(1,.25,1)); P.lathe((0,3.05,1.36),[(0,0),(.1,0),(.13,.05),(.02,.1),(0,.18)],br,seg=14)
    rug(P,-.9,.9,5.4,red,gold,-.6) if 0 else None; P.box((0,-1.2,Z+.02),(1.7,5.2,.03),red,bev=.01); [P.box((.76*s,-1.2,Z+.04),(.06,5.1,.015),gold,bev=.004) for s in(1,-1)]
    for s in(1,-1): P.box((2.9*s,-2.9,.62),(.62,1.6,.1),wd,bev=.03); P.box((3.18*s,-2.9,1.0),(.08,1.6,.6),wd,(0,6*s,0),bev=.02); [P.torus((2.9*s,-2.9+.7*q,.42),.2,.035,ir,(90,0,0),seg=18) for q in(1,-1)]
    P=F('plinth'); P.box((0,0,Z+.08),(1.0,1.0,.16),st,bev=.04); P.box((0,0,Z+.48),(.78,.78,.7),rd,bev=.05); [P.box((.4*a,.4*b,Z+.48),(.08,.08,.7),br,bev=.02) for a in(1,-1) for b in(1,-1)]; P.box((0,0,Z+.86),(.94,.94,.1),br,bev=.03); P.box((0,-.4,Z+.5),(.44,.03,.22),br,bev=.015); [P.ball((.44*s,-.44,Z+.94),.04,wn,seg=8) for s in(1,-1)]
    # ------- снаружи: лавка подарков (карусель-витрина) и мастерская раскрасок
    P=F('shop_g'); P.cyl((0,.6,.32),2.5,.24,st,seg=8,bev=.04); P.cyl((0,.6,.9),2.1,1.0,vio,seg=8,bev=.04); P.cyl((0,.6,1.44),2.3,.12,br,seg=8,bev=.03); P.cyl((0,1.2,2.4),1.5,1.9,wdd,seg=8)
    [P.box((2.0*math.cos(a),.6+2.0*math.sin(a),2.4),(.14,.14,2.0),br,(0,0,math.degrees(a)),bev=.03) for a in [math.pi/8+k*math.pi/4 for k in range(8)]]; [star(P,(1.98*math.cos(a),.6+1.98*math.sin(a),.9),.2,gold,(90,0,math.degrees(a)+90)) for a in [k*math.pi/4 for k in range(8)]]
    for k in range(16): a=2*math.pi*(k+.5)/16; ca,sa=math.cos(a),math.sin(a); P.tube([(.15*ca,.6+.15*sa,5.0),(1.2*ca,.6+1.2*sa,4.3),(2.5*ca,.6+2.5*sa,3.45)],[.05,.27,.5],vio if k%2 else cr,seg=8,sub=4,flat=.22); P.ball((2.55*ca,.6+2.55*sa,3.33),(.42*abs(sa)+.1,.42*abs(ca)+.1,.2),vio if k%2 else cr,seg=10); P.ball((2.62*ca,.6+2.62*sa,3.12),.06,wn,seg=8)
    P.box((0,.6,5.35),(.7,.7,.62),red,(0,0,20),bev=.05); P.box((0,.6,5.35),(.74,.16,.64),gold,(0,0,20),bev=.01); P.box((0,.6,5.35),(.16,.74,.64),gold,(0,0,20),bev=.01); [P.torus((.15*s,.6+.05*s,5.76),.14,.045,gold,(70,0,20+90*s),seg=12,s2=6) for s in(1,-1)]
    for i,(x,z,q,c) in enumerate(((-1.3,1.72,.42,red),(-.75,1.68,.34,teal),(-.2,1.76,.5,navy),(.42,1.68,.34,cr),(.95,1.74,.46,mat('#c4501c',0,0,'cloth')),(1.45,1.66,.3,vio))): y=-.95+.18*abs(x); P.box((x,y,z),(q,q,q),c,(0,0,i*23),bev=.03); P.box((x,y,z),(q+.02,q*.2,q+.02),gold,(0,0,i*23),bev=.006); P.box((x,y,z),(q*.2,q+.02,q+.02),gold,(0,0,i*23),bev=.006); [P.torus((x+.06*s,y,z+q/2+.04),.06,.02,gold,(70,0,90*s+i*23),seg=9,s2=5) for s in(1,-1)]
    for i in range(7): a=math.pi*(1.15+.7*i/6); x,y=1.52*math.cos(a),1.2+1.52*math.sin(a); [P.box((x,y,2.0+.62*j),(.34,.3,.34),(red,teal,navy,cr,vio)[(i+2*j)%5],(0,0,math.degrees(a)),bev=.03) for j in range(2)]; [P.box((x,y,1.8+.62*j),(.62,.42,.05),wd,(0,0,math.degrees(a)+90),bev=.01) for j in range(2)]
    P.box((0,-1.75,2.95),(2.9,.14,.6),red,bev=.06); [P.box((0,-1.77,2.95+.32*s),(3.0,.2,.07),br,bev=.02) for s in(1,-1)]; text(P,'ПОДАРКИ',(0,-1.84,2.94),.38,mat('#ffe6a8',0,1),h=.04); drift(P,-2.3,-.9,1.2,.8); drift(P,2.3,-.6,1.2,.9)
    P=F('shop_p'); P.box((0,.6,.3),(5.6,4.0,.2),st,bev=.04); P.box((0,2.45,2.0),(5.4,.2,3.4),wdd,bev=.04); [P.box((2.62*s,1.2,2.0),(.2,2.6,3.4),wd,bev=.04) for s in(1,-1)]; [P.box((2.62*s,-.1,2.05),(.3,.3,3.5),br,bev=.05) for s in(1,-1)]
    for i in range(12): x=-2.85+.52*i; P.box((x,1.0,3.95),(.5,3.4,.08),mat(('#c23a3a','#3f7fb0','#4f9a5a','#e0a83a')[i%4],0,0,'cloth'),(9,0,0),bev=.012); P.ball((x,-.7,3.62),(.25,.05,.2),mat(('#c23a3a','#3f7fb0','#4f9a5a','#e0a83a')[i%4],0,0,'cloth'),seg=10); P.ball((x,-.76,3.42),.055,wn,seg=8)
    P.cyl((0,-.1,.48),1.75,.2,ir,seg=40,bev=.03); P.torus((0,-.1,.57),1.72,.05,br,seg=42); P.box((0,-.1,.6),(3.1,.1,.06),stl,bev=.01) if 0 else [P.box((0,-.1+.32*s,.6),(3.2,.05,.05),stl,bev=.01) for s in(1,-1)]; bulbs(P,[(1.76*math.cos(a),-.1+1.76*math.sin(a),.48) for a in [k*math.pi/12 for k in range(24)]],wn,.045)
    P.box((0,2.1,1.0),(4.6,.5,.08),wd,bev=.02); P.box((0,2.1,2.0),(4.6,.5,.08),wd,bev=.02)
    for i in range(9): c=mat(('#c23a3a','#3f7fb0','#4f9a5a','#e0a83a','#8a4ac0','#e8e0d0','#2a2836','#d8602a','#3fb0a8')[i],0,.12); x=-2.05+.51*i; z=1.04 if i%2 else 2.04; P.cyl((x,2.05,z+.17),.17,.34,stl,seg=18,bev=.02); P.cyl((x,2.05,z+.34),.145,.03,c,seg=16); P.tube([(x+.13,1.92,z+.33),(x+.17,1.88,z+.2),(x+.16,1.87,z+.08)],[.03,.035,.012],c,seg=8); P.box((x,1.875,z+.17),(.2,.02,.2),c,bev=.01)
    for s,c in((1,'#3f7fb0'),(-1,'#c23a3a')): P.tube([(2.25*s,.4,.42),(2.25*s,.4,1.3)],.05,ir,seg=8,sub=1); P.cyl((2.25*s,.4,.75),.26,.6,mat(c,0,0,'paint'),seg=20,bev=.05); [P.torus((2.25*s,.4,z),.265,.025,br,seg=20) for z in(.55,.95)]; P.tube([(2.25*s,.4,1.1),(1.95*s,.1,1.35),(1.7*s,-.1,1.6)],.03,blk,seg=7); P.lathe((1.7*s,-.1,1.6),[(.03,0),(.05,.1),(.09,.22),(0,.2)],stl,(0,-50*s,0),seg=12)
    P.box((0,-.72,4.35),(3.6,.16,.72),mat('#24384a',0,0,'wood'),bev=.06); [P.box((0,-.74,4.35+.38*s),(3.74,.22,.08),br,bev=.03) for s in(1,-1)]; text(P,'РАСКРАСКИ',(0,-.82,4.34),.42,mat('#ffe6a8',0,1),h=.04); drift(P,-2.9,-1.0,1.2,.8); drift(P,2.9,-1.1,1.2,.8)
    P=F('sendoff')   # станционный колокол со стрелкой к поезду
    P.box((0,0,.28),(1.5,1.1,.16),st,bev=.04); P.lathe((0,0,.34),[(0,0),(.3,0),(.26,.1),(.12,.2),(.09,2.2),(.14,2.3),(0,2.34)],ir,seg=18); [P.torus((0,0,z),.13,.03,br,seg=18) for z in(.75,1.5,2.4)]; P.tube([(0,0,2.55),(.35,-.0,2.85),(.8,0,2.75)],[.06,.05,.04],br,seg=8); P.tube([(.1,0,2.2),(.4,0,2.35),(.5,0,2.65)],[.03,.03,.02],br,seg=7); P.lathe((.8,0,2.1),[(.34,0),(.27,.1),(.2,.38),(.1,.52),(0,.56)],br,seg=24); P.ball((.8,0,2.06),.09,ir,seg=10); P.tube([(.8,0,2.02),(.8,0,1.5)],.018,cr,seg=5,sub=1); P.ball((.8,0,1.48),.05,red,seg=9); P.box((-.0,-.12,2.95),(1.5,.1,.5),rd,bev=.06); text(P,'В ПУТЬ',(0,-.19,2.95),.3,mat('#ffe6a8',0,1),h=.03); [P.box((0,-.13,2.95+.27*s),(1.6,.14,.06),br,bev=.02) for s in(1,-1)]; P.tube([(0,0,2.5),(0,0,2.8)],.05,br,seg=8,sub=1)
    build('hubi',2048,preview=False,ang=48)
# ------------------------------------------------ трофеи: на поезд и статуэтки в зал
def trophy():
    m=start(.45); br,wd,wdd,ir,irl,stl,cu,rd,wn,cr,red,navy=[m[k] for k in('br','wd','wdd','ir','irl','stl','cu','rd','wn','cr','red','navy')]; blk=m['blk']; gold=mat('#c98f2a',1,light='#ffdf8a'); gdd=mat('#9a6a1e',1); glr=m['glr']; glb=m['glb']; brd=m['brd']; hornm=mat('#c9b48a',0,0,'wood',light='#f4e6c0')
    # Дон Мороз: автомат-«томмиган» с меховой шапкой на турели (крыша паровоза), ствол по +x
    P=F('t_gunb'); P.cyl((0,0,.08),.5,.16,ir,seg=24); P.torus((0,0,.16),.44,.04,br,seg=26); P.lathe((0,0,.16),[(.26,0),(.14,.12),(.12,.5),(0,.5)],ir,seg=16); rivets(P,[(.42*math.cos(a),.42*math.sin(a),.17) for a in [k*.785 for k in range(8)]],br,.035)
    P=F('t_gun',(0,0,.72)); P.box((.0,0,.78),(.85,.2,.24),stl,bev=.05); P.cyl((.1,0,.56),.24,.2,ir,(90,0,0),seg=24); P.cyl((.1,0,.56),.12,.23,br,(90,0,0),seg=16); P.cyl((.85,0,.8),.055,1.0,stl,(0,90,0),seg=14); [P.torus((.5+.1*k,0,.8),.08,.018,ir,(0,90,0),seg=14,s2=5) for k in range(7)]; P.cyl((1.36,0,.8),.085,.14,br,(0,90,0),seg=16); P.box((-.55,0,.74),(.5,.12,.2),wd,(0,10,0),bev=.05); P.tube([(.62,0,.7),(.62,0,.52)],.045,wd,seg=8,sub=1)
    P.lathe((-.0,0,.92),[(0,0),(.3,.02),(.31,.04),(.18,.05),(.17,.2),(.12,.27),(0,.26)],red,seg=24); P.torus((0,0,.98),.19,.05,mat('#efe6d8',0,0,'fur'),seg=22); P.ball((0,0,1.22),.07,mat('#efe6d8',0,0,'fur'),seg=10)
    # Куранты: колокол в резной раме (крыша вагона)
    P=F('t_bellb'); [P.box((0,.62*s,.62),(.2,.16,1.24),wd,bev=.03) for s in(1,-1)]; [P.box((0,.62*s,.08),(.6,.3,.14),ir,bev=.03) for s in(1,-1)]; P.box((0,0,1.26),(.24,1.6,.16),br,bev=.04); P.lathe((0,0,1.32),[(.5,0),(.3,.2),(.1,.34),(.06,.5),(0,.56)],br,seg=20,sc=(.4,1,1)); P.cyl((.13,0,1.42),.15,.03,mat('#fff2d0',0,.9),(0,90,0),seg=20); P.torus((.14,0,1.42),.155,.02,gold,(0,90,0),seg=22)
    P=F('t_bell',(0,0,1.16)); P.lathe((0,0,.5),[(.46,0),(.43,.06),(.34,.2),(.28,.45),(.16,.6),(.05,.66),(0,.66)],gold,seg=30); [P.torus((0,0,.5+z),r,.022,gdd,seg=30,s2=6) for z,r in((.07,.435),(.42,.295))]; P.ball((0,0,.47),.1,ir,seg=12); [star(P,(.33*math.cos(a),.33*math.sin(a),.76),.07,gdd,(70,0,math.degrees(a)+90)) for a in [k*1.047 for k in range(6)]]
    # Стол: скатерть-самобранка с яствами (в тамбуре-ёлке)
    P=F('t_table'); P.box((0,0,.62),(1.3,.86,.08),wd,bev=.02); [P.tube([(.5*a,.3*b,.6),(.56*a,.34*b,.3),(.46*a,.28*b,.02)],[.06,.05,.045],wdd,seg=8) for a in(1,-1) for b in(1,-1)]; cl=mat('#f0e6d2',0,0,'cloth',light='#ffffff'); P.box((0,0,.675),(1.4,.96,.03),cl,bev=.01)
    for k in range(18): a=2*math.pi*k/18; x=max(-.7,min(.7,.95*math.cos(a))); y=max(-.48,min(.48,.68*math.sin(a))); P.tube([(x,y,.67),(x*1.05,y*1.07,.46-.05*(k%2))],[.1,.11],cl if k%2 else red,seg=8,sub=2,flat=.4)
    P.lathe((-.38,0,.69),[(0,0),(.12,0),(.17,.12),(.14,.3),(.07,.37),(.08,.42),(0,.47)],gold,seg=20); P.ball((.1,.08,.78),(.2,.15,.12),mat('#b8642a',0,0,'cookie',light='#f0b060'),seg=16); [P.tube([(.24,.08+.08*s,.8),(.34,.08+.12*s,.88)],[.05,.03],mat('#b8642a',0,0,'cookie'),seg=8,sub=2) for s in(1,-1)]; [P.ball((.42+.09*(k%2),-.18+.1*k,.74),.055,(red,mat('#e08a2a'),m['glg'])[k%3],seg=10) for k in range(4)]; [P.cyl((-.05+.0*k,-.28,.73+.07*k),.17-.04*k,.07,(cr,mat('#ffb0c0',0,0,'paint'))[k%2],seg=18,bev=.015) for k in range(3)]; P.ball((-.05,-.28,.95),.035,glr,seg=9)
    # Хозяин леса: рога на нос паровоза (x вперёд)
    P=F('t_horn'); P.box((0,0,0),(.16,1.2,.5),wdd,bev=.05); P.ball((.12,0,.0),(.2,.26,.3),mat('#5a4030',0,0,'fur',light='#a8805a'),seg=16)
    for s in(1,-1): P.tube([(.1,.2*s,.15),(.2,.7*s,.45),(.45,1.25*s,.7),(.4,1.6*s,1.25)],[.1,.09,.075,.012],hornm,seg=10,sub=5); [P.tube([a_,b_],[.06,.008],hornm,seg=8,sub=3) for a_,b_ in(((.2,.7*s,.45),(.75,.72*s,.7)),((.36,1.05*s,.62),(.95,1.15*s,.75)),((.44,1.3*s,.75),(.8,1.65*s,.95)),((.3,.9*s,.52),(.3,.85*s,1.1)))]; P.torus((.13,.33*s,.22),.115,.03,gold,(20*s,60,0),seg=16)
    [P.ball((.3,.1*s,.08),.04,m['glg'],seg=10) for s in(1,-1)]
    # Экспресс: наддув с золотыми трубами (тендер/задняя стенка кабины)
    P=F('t_boil'); P.cyl((0,0,.5),.42,1.5,mat('#1c1a24',1,0,'rust',light='#6a6478'),(0,90,0),seg=26,bev=.08); [P.torus((x,0,.5),.43,.04,gold,(0,90,0),seg=28) for x in(-.55,0,.55)]; [P.tube([(-.4+.4*k,.3,.78),(-.4+.4*k,.55,1.1),(-.62+.4*k,.6,1.5)],[.08,.075,.1],gold,seg=10) for k in range(3)]; P.cyl((.78,0,.5),.3,.06,m['gl'],(0,90,0),seg=22); [P.box((.82,.12*k,.5),(.04,.04,.52),ir,bev=.01) for k in(-1,0,1)]; [P.box((x,0,.06),(.2,.9,.14),ir,bev=.03) for x in(-.5,.5)]; P.cyl((0,-.4,.62),.13,.06,cr,(90,0,0),seg=18); P.torus((0,-.43,.62),.13,.02,br,(90,0,0),seg=18)
    # ----- статуэтки: высота около 1.1, стоят на постаменте
    P=F('s_12' if 0 else 's_boss'); H=0; P.lathe((0,0,0),[(0,0),(.34,0),(.36,.06),(.3,.3),(.33,.5),(.26,.62),(0,.64)],gold,seg=26); P.ball((0,0,.76),.17,gold,seg=18); P.lathe((0,0,.84),[(0,0),(.32,.01),(.32,.04),(.17,.05),(.15,.2),(0,.24)],red,seg=24); [P.tube([(.02,.0,.7),(.16+.02*k,-.1+.1*k,.55),(.1,-.1+.1*k,.4)],[.08,.09,.02],mat('#f0e6d0',0,0,'fur'),seg=9) for k in(0,1,2)]; P.cyl((.32,-.14,.42),.035,.6,stl,(0,70,20),seg=10); P.cyl((.3,-.15,.36),.09,.09,ir,(90,0,20),seg=16)
    P=F('s_table'); P.box((0,0,.45),(.8,.56,.07),gold,bev=.02); [P.tube([(.32*a,.2*b,.42),(.38*a,.24*b,.2),(.3*a,.18*b,0)],[.05,.04,.035],gold,seg=8) for a in(1,-1) for b in(1,-1)]; P.lathe((-.2,0,.48),[(0,0),(.1,0),(.13,.1),(.06,.24),(0,.32)],red,seg=16); P.ball((.18,.05,.56),(.15,.12,.09),gold,seg=14); [P.box((-.27+.18*k,-.29,.36),(.12,.03,.1),cr,bev=.01) for k in range(4)]; [P.ball((.12*s,-.28,.5),.05,glr,seg=9) for s in(1,-1)]
    P=F('s_clock'); P.box((0,0,.08),(.5,.42,.16),gold,bev=.03); P.box((0,0,.5),(.36,.3,.8),gold,bev=.04); P.cyl((0,-.16,.66),.15,.03,mat('#fff2d0',0,.9),(90,0,0),seg=22); P.torus((0,-.17,.66),.155,.02,gdd,(90,0,0),seg=24); P.box((0,-.185,.71),(.02,.01,.11),blk,bev=0); P.box((.04,-.185,.66),(.09,.01,.02),blk,bev=0); P.lathe((0,0,.9),[(.3,0),(.18,.12),(.05,.2),(.04,.34),(0,.38)],red,(0,0,45),seg=4); P.ball((0,0,1.28),.05,gold,seg=10); P.box((0,-.16,.32),(.2,.02,.3),wdd,bev=.01); P.cyl((0,-.18,.28),.05,.02,gold,(90,0,0),seg=14)
    P=F('s_stag'); P.lathe((0,0,0),[(0,0),(.3,0),(.26,.1),(.16,.3),(.14,.5),(0,.52)],gold,seg=22); P.tube([(0,.05,.4),(0,-.02,.62),(0,-.24,.6)],[.14,.13,.07],gold,seg=12); [P.tube([(.06*s,.02,.72),(.2*s,.04,.92),(.36*s,.02,1.02),(.38*s,.0,1.22)],[.035,.032,.025,.006],gold,seg=8) for s in(1,-1)]; [P.tube([(.2*s,.04,.92),(.18*s,-.02,1.14)],[.022,.004],gold,seg=6,sub=2) for s in(1,-1)]; [P.tube([(.34*s,.02,1.0),(.5*s,-.04,1.08)],[.02,.004],gold,seg=6,sub=2) for s in(1,-1)]; [P.ball((.07*s,-.12,.68),.03,m['glg'],seg=9) for s in(1,-1)]
    P=F('s_rival'); P.box((0,0,.08),(1.0,.4,.12),ir,bev=.03); P.cyl((.1,0,.36),.2,.72,gold,(0,90,0),seg=24,bev=.03); [P.torus((x,0,.36),.205,.02,blk,(0,90,0),seg=22) for x in(-.1,.12,.34)]; P.lathe((.34,0,.52),[(.06,0),(.06,.2),(.11,.3),(0,.28)],blk,seg=14); P.box((-.34,0,.44),(.26,.42,.5),gold,bev=.03); P.box((-.34,0,.72),(.34,.5,.05),red,bev=.02); P.cyl((.48,0,.36),.13,.03,glr,(0,90,0),seg=16); [P.cyl((x,.2*s,.12),.11,.05,gdd,(90,0,0),seg=16) for x in(-.3,0,.3) for s in(1,-1)]
    P=F('s_veil'); P.lathe((0,0,0),[(.44,0),(.4,.12),(.34,.5),(.26,.85),(.1,1.02),(0,1.05)],red,seg=30,jit=.05,js=3); [P.tube([(.1*math.cos(a),.1*math.sin(a),1.0),(.3*math.cos(a),.3*math.sin(a),.6),(.45*math.cos(a),.45*math.sin(a),.02)],[.03,.05,.07],red,seg=7) for a in [k*.57 for k in range(11)]]; P.torus((0,0,.98),.1,.025,gold,seg=16)
    build('trophy',2048,preview=False,ang=50)
if __name__=='__main__': [globals()[k]() for k in (sys.argv[1:] or ['gift','depot','hub','hubi','trophy'])]
