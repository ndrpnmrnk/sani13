# 9.19: Лучезар: молодой стрелок из ретробудущего. Обычный плащ на подкладке, нарядная футболка, тёмные волны волос, два лучевых бластера с колбами газа.
# Полы плаща (polaL, polaR) лежат в модели в позе покоя, в игре их двигает расчёт ткани. Пряди (pryad) лежат прямой полосой вдоль +x, в игре каждая — своя верёвка.
# Форма покоя полы и список прядей пишутся в src/luch28d.js, чтобы игра и модель считали их одинаково. python3 luch28.py [0 1 2] [-p]
import sys,json; import heroes4 as h4; from heroes4 import *; import lib; from face28 import face; from mathutils import Vector as V, Matrix
pi=math.pi; O=h4.O; C=math.cos; S=math.sin; deg=math.degrees; rd=math.radians; RIM.update(luch=(.3,1.2,1.1)); PRV='-p' in sys.argv; POSE=[0]
ZT,ZB,EX,EY=1.07,.4,.9,1.06; R0=lambda v:.204+.055*math.sqrt(max(v,0))+.07*v; A0=lambda v:.46+.22*v; BK=pi+.07   # пола: верх, низ, сплющенность, радиус и раскрытие по высоте, нахлёст сзади
def mats():
    q=lambda col,l,d,k='paint',me=0,em=0: mat(col,me,em,k,light=l,dark=d); o=O[0]; P=lambda *a: q(*a[min(o,2)])
    return dict(
      ct=P(('#14634e','#3fb08c','#06281f','cloth'),('#27407c','#6688d0','#0b1534','cloth'),('#cfd3e0','#ffffff','#6c7494','cloth')),
      cd=P(('#0f4c3c','#2f8a6e','#041d16','cloth'),('#1c2f60','#4c69ac','#070e26','cloth'),('#a4aac2','#e4e8f6','#4a5170','cloth')),
      ci=P(('#8a1f34','#d65a68','#360812','cloth'),('#c98a26','#ffd070','#5c3808','cloth'),('#5b3a9c','#9c78dc','#221048','cloth')),       # подкладка
      sh=P(('#efe2c6','#fffaf0','#a08a66','cloth'),('#e8e6e0','#ffffff','#8c8a92','cloth'),('#2b2a44','#66648c','#0c0b1a','cloth')),       # футболка
      s1=P(('#a3283c','#e0707c','#430c16','cloth'),('#27407c','#6688d0','#0b1534','cloth'),('#c9b26a','#fff0b8','#5c4a1c','cloth')),
      gd=mat('#d8a040',.9,light='#ffe6a0',dark='#5e3c0e'),br=mat('#b87a34',1,light='#ffd894',dark='#4a2a0a'),
      gas=P(('#1fb8ac','#a8fff0','#0a5c5c','paint',.25,.42),('#e08a20','#ffdc98','#8a4208','paint',.25,.42),('#8a3ce0','#dcb8ff','#46108c','paint',.25,.42)),
      ne=P(('#3cffe0','#e6fffb','#12b8a8','paint',0,1.7),('#ffae30','#fff2c4','#d06c0a','paint',0,1.7),('#b45aff','#f2e0ff','#7420d0','paint',0,1.7)),
      cu=mat('#c06a34',1,light='#ffc498',dark='#481a08'),chm=mat('#9fb2bc',1,light='#ffffff',dark='#34444e'),st=mat('#2a2c38',.7,light='#8e94ae',dark='#0a0b12'),
      tr=P(('#2c2f3a','#606678','#0c0d13','cloth'),('#4a3a2c','#8c745a','#1a120b','cloth'),('#232236','#54527a','#09081a','cloth')),lt=mat('#5a3620',.05,light='#a87048',dark='#200f06'),ld=mat('#3a2214',.05,light='#785034',dark='#140904'),blk=mat('#17131a',.2,light='#6c6078',dark='#060408'),
      sk=mat('#cd9268',0,.03,'paint',light='#e9b48a',dark='#b67a52'),sd=mat('#b0744c',0,0,'paint',light='#cf9468',dark='#8a5434'),lp=mat('#a8584a',light='#d08874',dark='#5a2620'),
      hr=P(('#3d1c10','#96502c','#140804','fur'),('#1c1a22','#565468','#060509','fur'),('#1f2440','#5a68a4','#070a18','fur')),hd=P(('#2a130b','#61341f','#0c0502','fur'),('#121118','#3a3848','#040306','fur'),('#141830','#3c4678','#050710','fur')),
      wh=mat('#f8f2e6',0,.1,light='#ffffff',dark='#b0a290'),ir=mat('#2f7a5a',0,.05,light='#7ad8a8',dark='#0e3424'))
def blaster(P,x,y,z,m,k=1.):   # колба с газом между медными обоймами, ребристый ствол, хромированный раструб, рукоять в коже
    X=lambda a,b=0,c=0:(x+a*k,y+b*k,z+c*k); R=(0,90,0); L=lambda a,pr,mm,sg=30: P.lathe(X(a),[(r*k,h*k) for r,h in pr],mm,R,seg=sg)
    L(-.13,[(0,0),(.03,.0),(.044,.012),(.05,.03),(.046,.05),(0,.05)],m['br'],26); L(-.085,[(.034,0),(.052,.018),(.06,.055),(.06,.095),(.052,.132),(.034,.15)],m['gas'],30)
    for a in(pi/4,3*pi/4,5*pi/4,7*pi/4): P.tube([X(-.088,.05*C(a),.05*S(a)),X(-.05,.068*C(a),.068*S(a)),X(.02,.068*C(a),.068*S(a)),X(.066,.05*C(a),.05*S(a))],.0075*k,m['chm'],seg=7,sub=4)
    L(.06,[(0,0),(.046,.0),(.054,.014),(.05,.034),(.038,.044),(0,.044)],m['br'],28); L(.1,[(0,0),(.03,0),(.03,.13),(0,.13)],m['st'],20); [P.torus(X(.112+.0175*i),.034*k,.0078*k,m['cu'],R,seg=24,s2=6) for i in range(7)]
    L(.23,[(0,0),(.036,.0),(.04,.012),(.034,.024),(.022,.03),(.022,.095),(.03,.11),(.05,.135),(.054,.145),(.045,.146),(.03,.125),(.0,.118)],m['chm'],28); P.ball(X(.355),.021*k,m['ne'],seg=14); P.torus(X(.3),.027*k,.006*k,m['cu'],R,seg=22,s2=6)
    P.box(X(.0,0,-.066),(.16*k,.034*k,.026*k),m['st'],bev=.008*k); P.tube([X(-.045,0,-.06),X(-.06,0,-.12),X(-.082,0,-.18)],[.026*k,.026*k,.03*k],m['lt'],seg=12,sub=4,flat=1.25); [P.torus(X(-.058-.006*i,0,-.105-.022*i),.029*k,.0045*k,m['br'],(0,12,0),seg=18,s2=5) for i in range(3)]; P.torus(X(.012,0,-.1),.031*k,.006*k,m['chm'],(90,0,0),seg=20,s2=6)
    P.plate([(-.09,0),(.055,0),(.03,.022),(-.06,.03),(-.1,.055),(-.11,.05)],-.005*k,.01*k,m['br'],X(-.0,0,.066),(90,0,0),.003)
def sheet(P,f,nu,nv,m1,m2,th,out=1):   # кусок ткани с толщиной: f(u,v,d) — точка на расстоянии d наружу от выкройки
    bm=bmesh.new(); G=[[[bm.verts.new(f(i/nu,j/nv,d)) for i in range(nu+1)] for j in range(nv+1)] for d in(0,-th)]; q=lambda *v: bm.faces.new(v); a=[];b=[]
    for j in range(nv):
        for i in range(nu): a.append(q(G[0][j][i],G[0][j][i+1],G[0][j+1][i+1],G[0][j+1][i])); b.append(q(G[1][j+1][i],G[1][j+1][i+1],G[1][j][i+1],G[1][j][i]))
    for i in range(nu): a.append(q(G[0][nv][i],G[0][nv][i+1],G[1][nv][i+1],G[1][nv][i])); a.append(q(G[0][0][i+1],G[0][0][i],G[1][0][i],G[1][0][i+1]))
    for j in range(nv): a.append(q(G[0][j+1][0],G[0][j][0],G[1][j][0],G[1][j+1][0])); a.append(q(G[0][j][nu],G[0][j+1][nu],G[1][j+1][nu],G[1][j][nu]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    ia,ib=P._mi(m1),P._mi(m2); me=bpy.data.meshes.new('t')
    for x in a: x.material_index=ia
    for x in b: x.material_index=ib
    bm.to_mesh(me); bm.free(); n0=len(P.bm.faces); P.bm.from_mesh(me); bpy.data.meshes.remove(me)
def fuse(P,add,m,vox=.0065,it=9,keep=.3):   # несколько форм сплавляются в одну гладкую поверхность: лицо без швов
    q=Part('tmp',(0,0,0)); add(q); PARTS.remove(q) if q in PARTS else lib.PARTS.remove(q); me=bpy.data.meshes.new('t'); q.bm.to_mesh(me); q.bm.free(); ob=bpy.data.objects.new('t',me); bpy.context.scene.collection.objects.link(ob)
    a=ob.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=vox; b=ob.modifiers.new('s','SMOOTH'); b.iterations=it; b.factor=.5; c=ob.modifiers.new('d','DECIMATE'); c.ratio=keep
    e=bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(e); P._add(bm,m,Matrix()); bpy.data.objects.remove(ob); bpy.data.meshes.remove(e)
def coil(P,f,us,r,m,n=6): P.tube([f(*u) for u in us],r,m,seg=n,sub=2)
# ---- пола: левая y>0, правая y<0. w от борта к спине, v сверху вниз
def pola(g):
    def f(w,v,d=0): a=A0(v)+(BK-A0(v))*w; r=R0(v)+d+(.007 if g<0 else 0); return (r*C(a)*EX,g*r*S(a)*EY,ZT-(ZT-ZB)*v)
    return f
def locks():   # пряди: корень на голове, пять точек, сторона, размер. Чёлка уходит назад и вправо, бока и затылок падают вниз
    c=V((0,0,1.83)); R=V((.188,.165,.18)); out=[]
    def on(p,h): d=V(((p.x-c.x)/R.x,(p.y-c.y)/R.y,(p.z-c.z)/R.z)); l=d.length or 1; n=V((d.x/R.x,d.y/R.y,d.z/R.z)).normalized(); return V((c.x+d.x/l*R.x,c.y+d.y/l*R.y,c.z+d.z/l*R.z))+n*h,n
    def add(az,el,fl,L,h=(.004,.03,.042,.04,.03),s=1.,gr=.0,free=9):
        a,e=rd(az),rd(el); p,n=on(c+V((C(a)*C(e)*R.x,S(a)*C(e)*R.y,S(e)*R.z)),h[0]); P=[p]; f=V(fl).normalized(); g=L/4; q=p; n0=n
        for i in range(1,5):
            d=(f*(1-gr*i)+V((0,0,-1))*gr*i).normalized(); _,n=on(q,0)
            if i<free: d=(d-n*d.dot(n)); d=d.normalized() if d.length>.05 else f; q=q+d*g; q,_=on(q,h[i])
            else: q=q+(d*.95+n*.12).normalized()*g
            t=(q-P[-1]).normalized(); q=P[-1]+t*g; P.append(q)
        t=(P[2]-P[0]).normalized(); B=n0.cross(t).normalized(); out.append((L/.3*1.0,s,B,P))
    # затылок и бока: нижний ряд, потом верхний
    for az in(150,180,210): add(az,-6,(0,0,-1),.2,(.002,.012,.02,.03,.036),free=2)
    for az in(128,154,180,206,232): add(az,26,(-.1,0,-1),.27,(.004,.022,.028,.03,.036),free=3)
    for g in(1,-1): add(98*g,20,(-.45,0,-1),.2,(.004,.02,.024,.028,.03),free=3); add(74*g,34,(-.7,.0,-.8),.25,(.004,.026,.034,.034,.03)); add(108*g,46,(-.5,0,-1),.28,(.006,.03,.036,.034,.034))
    # темя назад
    for az,dy in((150,.2),(180,0),(210,-.2)): add(az,58,(-.8,dy,-.6),.29,(.008,.034,.042,.04,.034))
    for az,dy in((60,.25),(10,-.1),(-60,-.45),(-110,-.6)): add(az,72,(-1,dy,0),.3,(.01,.044,.052,.046,.034))
    # чёлка: поднимается от лба, ложится назад и вправо
    for az,dy,L in((52,.18,.27),(34,-.1,.29),(15,-.32,.3),(-5,-.5,.3),(-25,-.72,.29),(-46,-.8,.27)): add(az,42,(-.85,dy,.25),L,(.006,.05,.064,.056,.036))
    # выбившиеся пряди на лбу
    add(-14,46,(.35,-.75,-.2),.17,(.008,.036,.034,.024,.02),gr=.12); add(4,48,(.55,-.6,-.1),.14,(.01,.04,.034,.024,.018),gr=.14); add(38,44,(.3,.75,-.3),.15,(.008,.03,.028,.022,.018),gr=.14)
    return out
def strip(P,F,L,mm,m2):   # прядь: волнистая плоская лента из трёх сросшихся волокон, к концу сужается
    at=lambda x,y,z:(F[0]+x,F[1]+y,F[2]+z); wd=lambda t:.056*min(1,.5+t*4)*max(.08,(1-t**3))
    for k,(dz,r,mt) in enumerate(((-.62,.62,m2),(0,.86,mm),(.62,.62,mm))):   # в игре y модели — толщина, z — ширина. Здесь: z вверх — толщина, y — ширина
        P.tube([at(L*t*(1-.05*abs(dz)),-dz*wd(t)*.62,.004*S(t*7+k)+(.006 if k==1 else 0)*(1-t)) for t in[i/8 for i in range(9)]],[max(.003,wd(i/8)*r*.6) for i in range(9)],mt,seg=8,sub=2,flat=.42)
def hero():
    reset(); o=O[0]; CALM[0]=.32; m=mats(); ct,cd,ci,sh,s1,gd,br,lt,ld,tr,blk,sk,sd,hr,hd=[m[k] for k in('ct','cd','ci','sh','s1','gd','br','lt','ld','tr','blk','sk','sd','hr','hd')]
    # ---- ноги: прямые брюки со стрелкой, кожаные ботинки на шнуровке
    for s in(1,-1):
        P=Part('legL' if s>0 else 'legR',(0,.1*s,.96)); P.tube([(0,.092*s,1.0),(.018,.112*s,.78),(.012,.12*s,.54),(-.004,.124*s,.34),(-.004,.124*s,.27)],[.112,.1,.082,.077,.082],tr,seg=26,sub=7,jit=.004,js=6); P.tube([(.108,.1*s,.93),(.12,.112*s,.74),(.096,.12*s,.52),(.075,.124*s,.32)],.0045,tr,seg=6,sub=5); P.torus((-.004,.124*s,.275),.08,.009,tr,seg=26,s2=7)
        P.lathe((0,.126*s,.07),[(0,0),(.068,.0),(.078,.05),(.07,.12),(.074,.21),(.068,.222),(0,.22)],lt,seg=28,sc=(1.05,1,1)); P.torus((0,.126*s,.285),.071,.01,ld,seg=26,s2=7); P.ball((.1,.13*s,.066),(.15,.074,.062),lt,seg=26); P.ball((.19,.131*s,.056),(.072,.068,.05),ld,seg=22); P.plate([(.268*1-.0*0,.0),(.255,.04),(.215,.066),(.14,.074),(.05,.062),(-.04,.064),(-.075,.05),(-.088,0),(-.075,-.05),(-.04,-.064),(.05,-.062),(.14,-.074),(.215,-.066),(.255,-.04)],0,.026,blk,(0,.13*s,0),(0,0,0),.007); P.plate([(.0,.06),(-.04,.064),(-.075,.05),(-.088,0),(-.075,-.05),(-.04,-.064),(.0,-.06)],.024,.028,blk,(0,.13*s,0),(0,0,0),.005)
        for k in range(4): x,z=.098-.012*k,.115+.036*k; P.tube([(x,.126*s-.034,z),(x+.014,.126*s,z+.012),(x,.126*s+.034,z)],.0055,gd if k==3 else sh,seg=6,sub=3)
        P.stump((0,.1*s,.98),.09)
    # ---- корпус: футболка с вышитым солнцем, ремень
    T=Part('torso',(0,0,.98)); T.lathe((0,0,.92),[(0,.0),(.17,.0),(.182,.05),(.172,.12),(.174,.2),(.196,.32),(.21,.42),(.192,.5),(.14,.545),(.108,.56),(.09,.564),(0,.56)],sh,seg=44,sc=(.86,1.08,1),jit=.003,js=7); fr=lambda y,z,d=.004:((.86*(((z-1.12)*.17+.176 if z<1.34 else .213-(z-1.34)*.5)+d))*math.sqrt(max(.05,1-(y/.225)**2)),y,z)
    T.torus((.0,0,1.483),.102,.0135,s1,seg=38,s2=8,sc=(.9,1.06,1.1)); T.tube([(0,0,1.42),(0,0,1.55)],[.08,.055],sk,seg=20,sub=2); T.torus((.0,0,.955),.182,.022,tr,seg=44,s2=8,sc=(.9,1.06,1.4))
    c0=1.2
    for k in range(9): a=rd(-64+16*k); l=.17 if k%2==0 else .125; T.tube([fr(S(a)*.052,c0+C(a)*.052),fr(S(a)*(.052+l*.5),c0+C(a)*(.052+l*.5)),fr(S(a)*(.05+l),c0+C(a)*(.05+l))],[.0085,.0066,.003] if k%2==0 else [.006,.005,.0025],s1 if k%2==0 else gd,seg=7,sub=3)
    for r,mm in((.036,gd),(.047,s1)): T.tube([fr(S(rd(a))*r,c0+C(rd(a))*r) for a in range(-90,91,15)],.0045,mm,seg=6,sub=2)
    [T.tube([fr(-.12,c0-.012-.016*k),fr(0,c0-.012-.016*k),fr(.12,c0-.012-.016*k)],.0042,(s1,gd)[k%2],seg=6,sub=4) for k in range(3)]
    T.torus((0,0,1.0),.18,.02,ld,seg=46,s2=8,sc=(.92,1.06,1.5)); T.box((.178,0,1.0),(.018,.074,.056),br,bev=.008,seg=3); T.box((.186,0,1.0),(.012,.046,.03),ld,bev=.005)
    # ---- плащ до талии: сидит по фигуре, плечи и отвороты, обычный отложной воротник
    pr=[(1.5,.108),(1.47,.158),(1.435,.206),(1.39,.234),(1.32,.243),(1.24,.236),(1.16,.217),(1.09,.205),(1.03,.206)]
    def rad(z):
        if z>=pr[0][0]: return pr[0][1]
        for p,q in zip(pr,pr[1:]):
            if z>=q[0]: t=(p[0]-z)/(p[0]-q[0]); t=t*t*(3-2*t)*.4+t*.6; return p[1]+(q[1]-p[1])*t
        return pr[-1][1]
    ao=lambda z: .5-.1*max(0,(z-1.3)/.2) if z>1.3 else .5-.04*(1.3-z)/.27; up=lambda a,z,d=0:((rad(z)+d)*C(a)*EX,(rad(z)+d)*S(a)*EY,z); zz=lambda v:1.5-.47*v
    sheet(T,lambda u,v,d:up(ao(zz(v))+(2*pi-2*ao(zz(v)))*u,zz(v),d),60,20,ct,ci,.011)
    for g in(1,-1):
        T.tube([up(g*(ao(z)+.02),z,.001) for z in[1.46-.043*i for i in range(11)]],.0045,cd,seg=6,sub=2); T.tube([up(g*1.5,z,.0) for z in[1.4-.04*i for i in range(10)]],.0035,cd,seg=5,sub=2)
        # отворот: ложится на грудь, широкий у ключицы, острый угол, сходит к талии
        wd=lambda v:(.2+.34*min(1,v/.3))*(1-max(0,(v-.3)/.7))**.8+.012; sheet(T,lambda u,v,d,g=g:up(g*(ao(1.475-.36*v)-.03+wd(v)*u),1.475-.36*v+.03*u*max(0,1-abs(v-.3)*5),.011+.01*S(u*pi*.5)+d),8,16,ct,ct,.008); T.tube([up(g*(ao(1.475-.36*v)-.03+wd(v)*.98),1.475-.36*v+.03*max(0,1-abs(v-.3)*5),.021) for v in[i/14 for i in range(15)]],.0036,cd,seg=6,sub=2)
        [T.cyl(up(g*(ao(z)+.1),z,.006),.0125,.008,br,(0,90,deg(g*(ao(z)+.1))),seg=16,bev=.003) for z in((1.1,) if g<0 else (1.1,))]
    T.tube([up(1.75+.06*k*(2*pi-3.5)/1.0*0+(2*pi-3.5)*k/10,1.33+.018*S(pi*k/10)*-1,.002) for k in range(11)],.0042,cd,seg=6,sub=3); T.tube([up(pi,z,.001) for z in[1.31-.04*i for i in range(7)]],.0035,cd,seg=5,sub=2)
    # воротник
    def col(u,v,d):
        a=.5+(2*pi-1.0)*u; e=min(u,1-u)*(2*pi-1.0); tip=max(0,1-e/.5); t=v*2
        if t<1: r,z=.093+.012*t,1.478+.078*t
        else: r,z=.105+(.062+.03*tip)*(t-1)+.012*S((t-1)*pi),1.556-(.088+.03*tip)*(t-1)
        z+=.016*(1-C(a))*.5; r+=d*(1 if t>=1 else -.6); return (r*C(a)*.98-.004,r*S(a)*1.04,z+(d if .85<t<1.15 else 0))
    sheet(T,col,44,10,ct,ct,-.006); T.tube([col(i/40,1,.004) for i in range(41)],.0036,cd,seg=6,sub=2)
    # хлястик по талии закрывает шов, где начинается пола; брошь-звезда на отвороте
    sheet(T,lambda u,v,d:up(.47+(2*pi-.94)*u,1.09-.04*v,.012+d),52,2,cd,cd,.014); [T.cyl(up(pi+g*.42,1.07,.018),.014,.01,br,(0,90,deg(pi+g*.42)),seg=16,bev=.003) for g in(1,-1)]
    x=V(up(.86,1.375,.03)); a=.86; T.plate([((.032 if i%2==0 else .013)*S(i*pi/5),(.032 if i%2==0 else .013)*C(i*pi/5)) for i in range(10)],-.004,.009,gd,x,(90,0,90+deg(a)),.002)
    for g in(1,-1): T.ball((0,.205*g,1.4),(.086,.078,.058),ct,seg=24); T.tube([(.078*C(k*pi/6),(.225+.0)*g,1.408+.05*S(k*pi/6)) for k in range(7)],.0035,cd,seg=5,sub=2)
    T.stump((0,0,.96),.15,(180,0,0))
    # ---- голова: молодое мужское лицо, прямой нос, твёрдый подбородок, густые брови
    H=Part('head',(0,0,1.56))
    face(H,(0,1.82),(.17,.145,.178),('#cd9268','#e9b48a','#b67a52'),eye=1.06,open_=.64,iris='#2f8a64',nose='straight',ns=.9,jaw=.99,chin=1.03,slim=.4,fold=0,stub=('#7d5a44',.5),shade=.5,lips='#b0665a',lf=.95,lw=.94,smile=.005,brow=hd,bt=1.15,bl=.35,blush='#d88a68',bk=.22,neck=([(-.004,0,1.52),(.004,0,1.68)],[.071,.08]))
    # волосы: плотная основа, виски, поверх в игре лежат живые пряди
    H.ball((-.02,0,1.85),(.17,.155,.158),hd,seg=32,jit=.003,js=9); H.ball((-.075,0,1.775),(.108,.138,.12),hd,seg=24,jit=.003,js=9)
    for g in(1,-1): H.tube([(.07,.128*g,1.885),(.055,.15*g,1.83),(.042,.147*g,1.775),(.046,.14*g,1.745)],[.03,.022,.016,.005],hd,seg=9,sub=5,jit=.002,js=12)
    H.stump((0,0,1.545),.05,(180,0,0)); LK=locks()
    if POSE[0]:
        for L,s,B,P in LK:
            t=[i/12 for i in range(13)]; Q=[]
            for q in t:
                i=min(3,int(q*4)); f=q*4-i; a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(4,i+2)]; Q.append(.5*((2*b)+(c-a)*f+(2*a-5*b+4*c-d)*f*f+(3*b-a-3*c+d)*f**3))
            for dz,r,mt in((-.6,.62,hd),(0,.86,hr),(.6,.62,hr)): H.tube([p+B*dz*.056*L*.62*min(1,.5+q*4)*max(.08,1-q**3)+(p-V((-.012,0,1.832))).normalized()*((.006 if dz==0 else 0)+.004*S(q*7+dz)) for p,q in zip(Q,t)],[max(.003,.056*L*min(1,.5+q*4)*max(.08,1-q**3)*r*.5) for q in t],mt,seg=8,sub=1)
    else: F=(0,3,1); strip(Part('pryad',F),F,.3,hr,hd)
    # ---- руки: рукава плаща по руке, хлястик на манжете, кожаные перчатки
    for s in(1,-1):
        A=Part('armL' if s>0 else 'armR',(0,.25*s,1.4)); A.ball((0,.252*s,1.388),(.08,.074,.08),ct,seg=26); E=[(0,.262*s,1.375),(.006,.332*s,1.235),(.07,.352*s,1.12),(.2,.332*s,1.085),(.25,.322*s,1.08)]; A.tube(E,[.077,.0635,.06,.061,.068],ct,seg=24,sub=8,jit=.004,js=6)
        [A.torus((x,y*s,z),r,.0065,ct,(0,rt,0),seg=22,s2=6) for x,y,z,r,rt in((.02,.342,1.19,.0605,25),(.045,.35,1.155,.06,40),(.075,.352,1.125,.0595,58))]
        A.lathe((.236,.324*s,1.08),[(.062,.0),(.074,.004),(.077,.035),(.0735,.042),(.06,.04),(0,.036)],cd,(0,90,-11*s),seg=28); A.box((.262,.396*s,1.08),(.03,.012,.05),ct,(0,0,-11*s),bev=.005); A.cyl((.264,.405*s,1.082),.011,.008,br,(90,0,0),seg=14,bev=.002)
        A.tube([(.27,.322*s,1.08),(.325,.316*s,1.08)],[.05,.048],lt,seg=18,sub=2); A.torus((.292,.32*s,1.08),.0505,.0065,ld,(0,90,-9*s),seg=22,s2=6); A.ball((.358,.312*s,1.076),(.055,.044,.05),lt,seg=20); A.tube([(.335,.312*s+.03,1.122),(.365,.312*s,1.128),(.335,.312*s-.03,1.122)],.0045,ld,seg=6,sub=3)
        [A.tube([(.38,.35*s,1.1-.027*k),(.42,.342*s,1.098-.027*k),(.432,.312*s,1.096-.027*k),(.402,.288*s,1.096-.027*k)],[.0165,.018,.0175,.012],lt,seg=10,sub=4) for k in range(4)]; A.tube([(.34,.278*s,1.102),(.386,.274*s,1.13),(.424,.29*s,1.134)],[.018,.0175,.012],lt,seg=10,sub=4)
        if POSE[0] and s>0: blaster(A,.455,.314*s,1.162,m)
        A.stump((0,.25*s,1.4),.06)
    W_=Part('weapon',(.41,-.314,1.08)); blaster(W_,.455,-.314,1.162,m)
    # ---- полы плаща
    for g in(1,-1):
        P=Part('polaL' if g>0 else 'polaR',(0,0,0)); f=pola(g); sheet(P,lambda u,v,d:f(u,v,d),26,22,ct,ci,.0105); J=lambda n,a=0,b=1:[a+(b-a)*i/n for i in range(n+1)]
        coil(P,f,[(.035,v,.0015) for v in J(20,.03,.985)],.0042,cd); coil(P,f,[(u,.972,.0015) for u in J(24,.03,.985)],.0042,cd); coil(P,f,[(.52,v,.0) for v in J(16,.03,.96)],.0034,cd,5); coil(P,f,[(.965,v,.0015) for v in J(12,.42,.96)],.0038,cd)
        k=lambda u0,u1,v0,v1,t,mm,nu=8,nv=4,o_=.004: sheet(P,lambda u,v,d:f(u0+(u1-u0)*u,v0+(v1-v0)*v,o_+t+d),nu,nv,mm,mm,t+.006)
        k(.2,.42,.2,.29,.009,cd); coil(P,f,[(u,.283,.0145) for u in J(8,.21,.41)],.0032,ct,5); P.cyl(f(.31,.262,.0165),.0115,.007,br,(0,90,g*deg(A0(.262)+(BK-A0(.262))*.31)),seg=14,bev=.002)
        if g>0:
            for v in(.09,.27,.45): P.cyl(f(.075,v,.006),.0135,.009,br,(0,90,deg(A0(v)+(BK-A0(v))*.075)),seg=16,bev=.003)
    n='luch'+(f'_o{o}' if o else '')
    if POSE[0]: PORT[0]=dict(at=(.05,0,1.66),**{'from':(3.1,-1.75,1.98)},rim=pick((.3,1.2,1.1),(1.3,.8,.35),(.9,.55,1.4)))
    else: PORT[0]=None
    build(n,1536,1.0,preview=0,ang=50); G=lambda p:[round(p.x,4),round(p.z-1.56,4),round(-p.y,4)]
    if not POSE[0]: open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/luch28d.js'),'w').write('// пишет assets_src/luch28.py: пола плаща в покое и пряди (размер, сторона, пять точек от основания головы)\nexport const PO = '+json.dumps(dict(zt=ZT,zb=ZB,ex=EX,ey=EY,bk=round(BK,5)))+', R0 = v => .204 + .055 * Math.sqrt(Math.max(v, 0)) + .07 * v, A0 = v => .46 + .22 * v;\nexport const LOCK = '+json.dumps([[round(L,3),[round(B.x,3),round(B.z,3),round(-B.y,3)],[G(p) for p in P]] for L,s,B,P in LK],separators=(',',':'))+';\n')
if __name__=='__main__':
    big=lambda: None; A=[a for a in sys.argv[1:] if a!='-p'] or ['0','1','2']
    for a in A:
        O[0]=int(a); POSE[0]=0; hero(); real=lib.OUT; lib.OUT='/tmp/lu'; os.makedirs('/tmp/lu',exist_ok=True); POSE[0]=1
        if PRV:
            import kit27; kit27.PRV=True
        hero(); lib.OUT=real; f='p_luch'+(f'_o{a}' if a!='0' else '')+'.webp'; os.replace('/tmp/lu/'+f,os.path.join(real,f))
        if PRV: kit27.look('luch',[((4.2,-2.7,2.2),(0,0,1.02)),((1.9,-.95,1.95),(.05,0,1.74)),((-3.9,-2.7,2.4),(0,0,1.02))])
