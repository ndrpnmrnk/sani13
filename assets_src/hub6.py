# Версия 6: подарок, депо с маневровым паровозиком, вокзал с комнатами, лавка, мастерская, трофеи
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; from world import SN; from train6 import star,flake,rivets,rug,lantern,number,book; import deco4
def start(calm=.55): reset(); CALM[0]=calm; m=deco4.M4(); m['red_']=m['red']; return m
def F(n,p=(0,0,0)): return Part(n,p)
def bulbs(P,pts,m,r=.06): [P.ball(p,r,m,seg=8) for p in pts]
def drift(P,x,y,w,d,h=.16):   # мягкий сугроб: один гладкий холм с неровным краем
    bm=bmesh.new(); N,K=34,7; sd=x*3.1+y*1.7; c=bm.verts.new((0,0,h)); g=[]
    for j in range(1,K+1):
        t=j/K; q=[]
        for i in range(N): a=2*math.pi*i/N; r=t*(1+.2*noise.noise(Vector((math.cos(a)*1.3+sd,math.sin(a)*1.3,1.7)))); q.append(bm.verts.new((r*w*.62*math.cos(a),r*d*.62*math.sin(a),h*(1-t*t)**.8*(1+.35*noise.noise(Vector((r*math.cos(a)*2.2+sd,r*math.sin(a)*2.2,0))))-(.03 if j==K else 0))))
        g.append(q)
    for i in range(N):
        bm.faces.new((c,g[0][i],g[0][(i+1)%N]))
        for j in range(K-1): bm.faces.new((g[j][i],g[j+1][i],g[j+1][(i+1)%N],g[j][(i+1)%N]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if c.normal.z<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    P._add(bm,SN(),P.M((x,y,0)))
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
    P=F('g_tag',(.36,-S-.1,.86)); P.box((.36,-S-.075,.74),(.34,.018,.24),wh,(0,8,0),bev=.02); P.torus((.36,-S-.09,.83),.022,.006,gd,(90,0,0),seg=10,s2=5); P.tube([(.1,-S-.08,1.12),(.25,-S-.1,.98),(.35,-S-.09,.84)],.008,gd,seg=5); star(P,(.36,-S-.09,.72),.07,rdd,(90,0,0),6,.008)
    # шкатулка под бумагой
    P=F('g_core'); P.box((0,0,.06),(1.0,1.0,.08),wd,bev=.03); P.box((0,0,.11),(.9,.9,.03),gl,bev=.01)
    for r in range(4):   # стенки раскрываются лепестками, у каждой свой угол
        a=r*math.pi/2; f=lambda x,y,z:(x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a),z); ro=(0,0,math.degrees(a)); P=F(f'g_p{r}',f(0,-.56,.04)); P.box(f(0,-.535,.5),(1.08,.05,.88),wd,ro,bev=.015); P.box(f(-.55,-.55,.5),(.13,.13,.92),gd,ro,bev=.035); P.box(f(0,-.505,.5),(.94,.012,.76),vel,ro,bev=.004); [P.box(f(0,-.57,z),(1.0,.03,.05),gd,ro,bev=.01) for z in(.14,.86)]; P.box(f(0,-.565,.5),(.8,.02,.56),vel,ro,bev=.01); P.lathe(f(-.5,-.5,.0),[(0,0),(.09,0),(.11,.05),(.07,.1),(0,.1)],gd,seg=14)
        for k in range(8): t=k*math.pi/4; P.tube([f(.07*math.cos(t),-.585,.5+.07*math.sin(t)),f(.2*math.cos(t),-.585,.5+.2*math.sin(t))],[.018,.006],gd,seg=6,sub=1)
        P.cyl(f(0,-.58,.5),.07,.03,gl,(90,0,math.degrees(a)),seg=16); [P.torus(f(.3*s,-.58,.5),.07,.012,gd,(90,0,math.degrees(a)),seg=14,s2=5) for s in(1,-1)]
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
    P.box((0,2.95,4.55),(10.8,.22,.22),ir,bev=.03); P.box((0,2.95,5.2),(5.0,.16,1.0),m['rd'],bev=.06); [P.box((0,2.93,5.2+.52*s),(5.14,.24,.1),br,bev=.03) for s in(1,-1)]; [P.box((2.52*s,2.93,5.2),(.1,.24,1.1),br,bev=.03) for s in(1,-1)]; [P.torus((x,2.82,5.2),.34,.05,br,(90,0,0),seg=28) for x in(-1.5,0,1.5)]; [P.tube([(x-.32*math.cos(a),2.82,5.2-.32*math.sin(a)),(x+.32*math.cos(a),2.82,5.2+.32*math.sin(a))],.03,br,seg=6,sub=1) for x in(-1.5,0,1.5) for a in(0,1.047,2.094)]; [P.ball((x,2.78,5.2),.1,wn,seg=12) for x in(-1.5,0,1.5)]; bulbs(P,[(-2.4+.4*k,2.8,5.74) for k in range(13)],wn,.06); bulbs(P,[(-2.4+.4*k,2.8,4.66) for k in range(13)],wn,.06)
    for i in range(12): x=-5.2+i*.95; P.ball((x,2.8,4.42-.12*math.sin(i*1.1)),.055,(wn,m['glr'],m['glg'])[i%3],seg=8)
    for x in(-3.8,3.8): P.lathe((x,2.6,4.0),[(.05,.3),(.24,.08),(.27,0),(0,.05)],br,seg=16); P.ball((x,2.6,4.0),.12,wn,seg=10); P.tube([(x,2.6,4.28),(x,2.9,4.5)],.03,ir,seg=6,sub=1)
    P=F('till')   # касса: чугунный столбик с рычагом и циферблатом цены
    P.cyl((0,0,.08),.62,.16,st,seg=24); P.lathe((0,0,.16),[(0,0),(.42,0),(.36,.1),(.2,.2),(.17,.75),(.3,.88),(0,.9)],ir,seg=20); P.box((0,0,1.32),(.95,.5,.62),m['rd'],bev=.09,seg=3); P.box((0,-.27,1.36),(.74,.04,.38),mat('#ffd27a',0,.8),bev=.015); [P.box((0,-.28,1.36+.22*s),(.82,.06,.05),br,bev=.015) for s in(1,-1)]; [P.box((.4*s,-.28,1.36),(.05,.06,.48),br,bev=.015) for s in(1,-1)]; P.lathe((0,0,1.62),[(.5,0),(.36,.12),(.12,.2),(.1,.3),(0,.36)],br,seg=20,sc=(1,.55,1)); P.tube([(.5,0,1.25),(.72,-.05,1.35),(.76,-.06,1.8)],.04,stl,seg=8); P.ball((.76,-.06,1.86),.09,m['glr'],seg=12); P.box((-.0,-.3,1.02),(.3,.1,.1),br,bev=.02)
    # буфер в тупике, стрелка, ящики
    P=F('buff'); [P.box((0,1.5*s,.55),(.3,.3,1.1),wdd,bev=.03) for s in(1,-1)]; P.box((.1,0,1.0),(.34,3.8,.36),hz,bev=.04); [P.box((.29,-1.6+.8*k,1.0),(.02,.3,.38),blk,(20,0,0),bev=.005) for k in range(5)]; [P.tube([(0,1.5*s,.9),(-1.0,1.5*s,.05)],.09,ir,seg=7,sub=1) for s in(1,-1)]; P.ball((.0,0,1.34),.13,m['glr'],seg=12); P.lathe((0,0,1.16),[(.1,0),(.12,.08),(0,.1)],br,seg=12)
    build('depot',2048,preview=False,ang=44)
# ------------------------------------------------ вокзал: здание, внутри три комнаты
def lantern_(P,c,m,s):   # большой настенный фонарь лицом в -y
    x,y,z=c; br,wn=m['br'],m['wn']; P.tube([(x,y+.25,z),(x,y,z+.12*s),(x,y-.1*s,z+.1*s)],.02*s,br,seg=7); y-=.12*s; P.lathe((x,y,z-.02*s),[(0,.13*s),(.04*s,.1*s),(.1*s,.04*s),(.11*s,.01*s),(0,0)],br,seg=8); P.lathe((x,y,z-.24*s),[(.05*s,.22*s),(.085*s,.14*s),(.055*s,0),(0,0)],wn,seg=8); P.cyl((x,y,z-.25*s),.07*s,.03*s,br,seg=8)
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
if __name__=='__main__': [globals()[k]() for k in (sys.argv[1:] or ['gift','depot','trophy'])]
