# 9.18: общий набор для хаба: черепица, снег на скатах, сосульки, гирлянды, венки, окна с наличниками, срубы, ели, мелочи. Надписей нет
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hub7 import *; from hub6 import lantern_; import hub25; from hub25 import loco as loco_; import lib
C,S,PI=math.cos,math.sin,math.pi; deg,rad=math.degrees,math.radians; V=Vector
PRV='-p' in sys.argv; lib.PACK[0]=.0011
_b=Part.box
def box_(s,loc,size,m,rot=(0,0,0),bev=.03,seg=2,**k): return _b(s,loc,size,m,rot,bev,1 if seg==2 and sorted(size)[1]<.5 else seg,**k)
Part.box=box_
def kit(calm=.34,keep=0):   # keep: добавить материалы к уже начатой модели
    m=start(calm) if not keep else deco4.M4(); m['red_']=m['red']; W=lambda c,l,d,k=1.: mat(c,0,0,'wood',light=l,dark=d,k=k); Cl=lambda c,l,d: mat(c,0,0,'cloth',light=l,dark=d)
    m.update(gold=mat('#c98f2a',1,light='#ffdf8a'),tr=mat('#d8c8a4',0,0,'paint',light='#fff2d2'),gls=mat('#ffd890',0,.8,light='#fff4d0'),gls2=mat('#ffb45a',0,.6,light='#ffe0a0'),dk=flat('#2a2630','#4a4654'),
      sn=mat('#dfe6f6',0,0,'snow',light='#ffffff',dark='#8ea6d8'),sn2=mat('#c4d0ec',0,0,'snow',light='#f4f8ff',dark='#7088c0'),ice=mat('#8fcdf0',.1,.16,light='#f0fbff',dark='#3a78b8'),ice2=mat('#5aa6dc',.15,.1,light='#c8ecff',dark='#1c4a88'),
      log=W('#7a4c2c','#c08a58','#2c1608',.7),log2=W('#6a4024','#a87648','#241206',.7),cut=W('#d8a868','#ffe0ac','#8a5a2c'),wdr=W('#7a2a26','#c06a58','#2c0a0a',.6),
      brk=mat('#8a3a34',0,0,'brick',light='#d08a78',dark='#3a1214'),brk2=mat('#7a4a40',0,0,'brick',light='#c0907c',dark='#32181a'),sto=mat('#6a6880',0,0,'brick',light='#b0acc8',dark='#2a2838'),sto2=mat('#7c7a90',0,0,'paint',light='#c0bcd4',dark='#34324a'),
      redc=Cl('#a8202e','#ff8478','#4a0810'),nav=Cl('#23335e','#7f90d0','#0a1024'),grc=Cl('#2e7a44','#86d89c','#0c2c16'),cre2=Cl('#e8dcc0','#fff8e4','#8a7a5a'),lea=Cl('#8a4a26','#d08a54','#3a1a0c'),
      hv=mat('#1f6a44',0,0,'fur',light='#6ad09a',dark='#07261a'),hv2=mat('#185440',0,0,'fur',light='#4ab088',dark='#051c16'),ber=mat('#e02a34',0,.22,light='#ffb0a0'),
      b1=mat('#ff4a3a',0,1.3,light='#ffd0a0'),b2=mat('#ffc23d',0,1.4,light='#fff6c0'),b3=mat('#4aff90',0,1.2,light='#e0ffe0'),b4=mat('#5ab0ff',0,1.3,light='#e0f4ff'),
      t1=mat('#1f5a5a',0,0,'paint',light='#5fb0a8',dark='#0a2426'),t2=mat('#266868',0,0,'paint',light='#74c4b8',dark='#0c2c2e'),t3=mat('#184a50',0,0,'paint',light='#4a98a0',dark='#081e22'),
      r1=mat('#9a242c',0,0,'paint',light='#e8705c',dark='#3c080e'),r2=mat('#b02e30',0,0,'paint',light='#ff8a6c',dark='#480c10'),r3=mat('#821c28',0,0,'paint',light='#cc5850',dark='#30060c'),
      g1=mat('#2c6a4a',0,0,'paint',light='#7cc89a',dark='#0c281a'),g2=mat('#37795a',0,0,'paint',light='#8cd8aa',dark='#103020'),wht=mat('#e4e8e4',0,0,'paint',light='#ffffff',dark='#7f94a8',edge=.4),
      blu=Cl('#2a4c9a','#8ab0ff','#0c1838'),pur=Cl('#5a2a8a','#c89aff','#1e0a38'),coal=mat('#17151e',.35,0,'brick',light='#8a88a8',dark='#050408'),straw=mat('#c49a44',0,0,'fur',light='#f8dc94',dark='#6a4a18'),gin=mat('#a8622c',0,0,'cookie',light='#f0a860',dark='#5a2c10'),icing=mat('#f4ecf0',0,0,light='#ffffff',dark='#b8a8c0'))
    m['BL']=[m['b1'],m['b2'],m['b3'],m['b4']]; return m
def bez(a,b,sag,n):   # провисшая нить
    a,b=V(a),V(b); return [tuple(a.lerp(b,i/n)-V((0,0,sag*4*(i/n)*(1-i/n)))) for i in range(n+1)]
def gir(P,a,b,sag,n,m,fir=0,r=.055,col=None,wire='blk'):   # гирлянда: провод, цветные лампочки, по желанию хвоя
    p=bez(a,b,sag,n); P.tube(p,.05*fir if fir else .013,m['hv'] if fir else m[wire],seg=7 if fir else 5,sub=2,jit=.018*(1 if fir else 0),js=9); cs=col or m['BL']
    for i,q in enumerate(p[1:-1] if n>2 else p): P.cyl((q[0],q[1],q[2]-.035-(.03*fir)),r*.42,r*.7,m['gold'],seg=5,bev=0); P.ball((q[0],q[1],q[2]-.035-r*1.2-.03*fir),(r,r,r*1.35),cs[i%len(cs)],seg=7)
def wreath(P,c,r,m,rot=(90,0,0),bow=1,n=10):
    M=Part.M(c,rot); q=lambda a,k=1.,h=0: tuple(M@V((r*k*C(a),r*k*S(a),h))); P.torus(c,r,r*.24,m['hv'],rot,seg=30,s2=8,jit=r*.09,js=7); P.torus(c,r*1.02,r*.16,m['hv2'],rot,seg=26,s2=7,jit=r*.1,js=5)
    for i in range(n): P.ball(q(i*2*PI/n+.2,1.,r*.2),r*.085,(m['ber'],m['gold'],m['b2'])[i%3],seg=8)
    if bow: b=q(-PI/2,1.,r*.24); [P.ball((b[0]+r*.26*s,b[1],b[2]),(r*.26,r*.1,r*.17),m['redc'],(0,-20*s,0),seg=10) for s in(1,-1)]; P.ball(b,r*.12,m['redc'],seg=8); [P.plate([(-.07*r,0),(.07*r,0),(.1*r,-r*.62),(0,-r*.5),(-.1*r,-r*.62)],0,r*.05,m['redc'],b,(90,0,14*s),.002) for s in(1,-1)]
def icic(P,a,b,n,m,h=.34,seed=1):   # сосульки по кромке
    R=random.Random(seed); a,b=V(a),V(b)
    for i in range(n): q=a.lerp(b,(i+R.uniform(.2,.8))/n); l=h*R.uniform(.35,1.15); P.lathe(tuple(q),[(.045+l*.06,0),(.028+l*.03,l*.45),(0,l)],m['ice'],(180,0,0),seg=6)
def frame(a,b,c):   # плоскость ската: a низ-лево, b низ-право, c верх-лево
    a,b,c=V(a),V(b),V(c); u=(b-a).normalized(); n=(b-a).cross(c-a).normalized(); v=n.cross(u); return a,u,v,n
def tiles(P,a,b,c,d,rows,wd,ms,seed=1,h=.05,skip=None,rnd=1):   # чешуйчатая черепица на четырёхугольнике a b (низ) c d (верх, c над a, d над b)
    R=random.Random(seed); a,b,c,d=map(V,(a,b,c,d)); n=(b-a).cross(c-a).normalized(); n=n if n.z>=0 else -n
    for j in range(rows):
        t0,t1=j/rows,(j+1.32)/rows; l,r=a.lerp(c,t0),b.lerp(d,t0); lu,ru=a.lerp(c,min(1,t1)),b.lerp(d,min(1,t1)); L=(r-l).length; k=max(1,round(L/wd)); o=.5*(j%2)
        if L<.05: continue
        for i in range(-1 if o else 0,k):
            u0,u1=max(0,(i+o)/k),min(1,(i+1+o)/k)
            if u1-u0<.12/k or (skip and skip((u0+u1)/2,(j+.5)/rows)): continue
            g=.03/k; q=[l.lerp(r,u0+g),l.lerp(r,u1-g),lu.lerp(ru,u1-g),lu.lerp(ru,u0+g)]; up=(q[3]-q[0]); w=(q[1]-q[0]); hh=h*R.uniform(.8,1.3); lift=n*hh; mid=(q[0]+q[1])/2-up*.10*rnd
            pts=[q[0]+up*.06*rnd,q[0]+w*.2-up*.05*rnd,mid,q[1]-w*.2-up*.05*rnd,q[1]+up*.06*rnd,q[2],q[3]]; bm=bmesh.new(); lo=[bm.verts.new(p+n*(0 if e<5 else -.01)) for e,p in enumerate(pts)]; hi=[bm.verts.new(p+(lift if e<5 else n*.004)) for e,p in enumerate(pts)]
            bm.faces.new(hi); N_=len(pts); [bm.faces.new((lo[e],lo[(e+1)%N_],hi[(e+1)%N_],hi[e])) for e in range(4)]; bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
            f=[x for x in bm.faces if abs(x.normal.dot(n))>.7]
            if f and f[0].normal.dot(n)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
            P._add(bm,ms[R.randrange(len(ms))],Matrix())
def snowq(P,a,b,c,d,m,h=.2,seed=1,nx=None,ny=6,edge=.35,drip=.25):   # толстый снег на скате: бугры, рваный свисающий низ
    a,b,c,d=map(V,(a,b,c,d)); n=(b-a).cross(c-a).normalized(); n=n if n.z>=0 else -n; L=(b-a).length; nx=nx or max(8,int(L/.32)); sd=seed*3.17; bm=bmesh.new(); g=[]
    for j in range(ny+1):
        row=[]
        for i in range(nx+1):
            u,v=i/nx,j/ny; k_=abs(2*v-1)**3*.16+.05*noise.noise(V((v*4+sd,(u>.5)*9.,1.3))); u=.5+(u-.5)*(1-min(.5,k_*min(1,2.2/L+.25))*2*abs(2*u-1)**2); p=a.lerp(b,u).lerp(c.lerp(d,u),v); e=min(1,min(u,1-u)*L/edge,1)*min(1,v*ny/1.2+.25,(1-v)*ny/1.2); q=noise.noise(V((u*L*.9+sd,v*3+sd,0))); w=noise.noise(V((u*L*1.7+sd,7.3,sd)))
            if j==0: p=p+(a-c).normalized()*(drip*(.4+.9*max(0,w+.25)))-n*.02
            if j==ny: p=p+(c-a).normalized()*(.12*w)
            row.append(bm.verts.new(p+n*(h*(.25+.75*max(0,e)**.55)*(1+.55*q) if 0<i<nx and j<ny else .01)))
        g.append(row)
    under=[bm.verts.new(v.co-n*(h*.55)-(a-c).normalized()*.06) for v in g[0]]
    for j in range(ny):
        for i in range(nx): bm.faces.new((g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]))
    for i in range(nx): bm.faces.new((under[i],under[i+1],g[0][i+1],g[0][i]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.faces.ensure_lookup_table()
    if bm.faces[len(bm.faces)//2].normal.dot(n)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    P._add(bm,m['sn'],Matrix())
def snowline(P,a,b,w,h,m,seed=1,n=None):   # снег валиком по верху стены или перил
    a,b=V(a),V(b); L=(b-a).length; n=n or max(4,int(L/.4)); R=random.Random(seed); P.tube([tuple(a.lerp(b,i/n)+V((0,0,h*R.uniform(-.12,.2)))) for i in range(n+1)],[w*(R.uniform(.82,1.12) if 0<i<n else .55) for i in range(n+1)],m['sn'],seg=9,sub=2,flat=h/w,jit=w*.05,js=5)
def cap(P,c,r,m,k=1.,seed=1):
    z=random.Random(seed); P.ball(c,(r,r*.94,r*.34*k),m['sn'],(0,0,z.uniform(0,90)),seg=16,jit=r*.05,js=3/r*.4)
    for i in range(3): a=i*2.1+z.uniform(-.4,.4); P.ball((c[0]+r*.45*C(a),c[1]+r*.45*S(a),c[2]+r*.12*k),(r*.42,r*.36,r*.2*k),m['sn'],seg=10,jit=r*.03,js=i+2)
def nal(P,x,y,z,w,h,m,fr='wht',ac='r1',nx=0,ny=-1,arch=1,sh=1,cand=0,seed=1):   # окно с резным наличником, ставнями, снегом на подоконнике. z — середина
    A=0 if ny<0 else 180 if ny>0 else 90 if nx>0 else -90; ca,sa=C(rad(A)),S(rad(A)); q=lambda u,d,v:(x+u*ca+d*sa*1,y+u*sa-d*ca,z+v); R=(0,0,A); B=lambda u,d,v,s,mm,ry=0,bev=.012: P.box(q(u,d,v),s,m[mm] if isinstance(mm,str) else mm,(0,ry,A),bev=bev)
    B(0,-.02,0,(w,.08,h),'gls'); [B(w*u,.03,0,(.05,.07,h),fr) for u in(-.25,0,.25)]; [B(0,.03,h*v,(w,.07,.05),fr) for v in(-.17,.17)]
    [B(s*(w/2+.07),.05,0,(.16,.14,h+.1),fr,bev=.02) for s in(1,-1)]; B(0,.05,-h/2-.06,(w+.36,.24,.12),fr,bev=.02); B(0,.07,h/2+.08,(w+.42,.2,.14),fr,bev=.03)
    if arch: P.plate([(-w/2-.2,0),(w/2+.2,0),(w/2,h*.13),(w*.22,h*.18),(0,h*.36),(-w*.22,h*.18),(-w/2,h*.13)],-.06,.12,m[fr],q(0,.07,h/2+.14),(90,0,A),.015); P.ball(q(0,.16,h/2+.14+h*.13),.07*w,m[ac],seg=10); [P.ball(q(s*w*.3,.15,h/2+.2),.04*w,m['gold'],seg=8) for s in(1,-1)]
    if sh:
        for s in(1,-1): B(s*(w/2+.14+w*.2),.06,0,(w*.4,.07,h),ac,bev=.015); [B(s*(w/2+.14+w*.2),.11,v*h,(w*.28,.03,h*.34),fr,bev=.01) for v in(-.24,.24)]; [P.box(q(s*(w/2+.14+w*.2),.13,v*h),(w*.12,.03,w*.12),m[ac],(0,45,A),bev=.006) for v in(-.24,.24)]
    a,b=q(-w/2-.1,.14,-h/2+.02),q(w/2+.1,.14,-h/2+.02); snowline(P,a,b,.12,.09,m,seed,5)
    if cand: P.cyl(q(0,.06,-h/2+.14),.035,.2,m['cre2'],seg=8); P.ball(q(0,.06,-h/2+.28),(.03,.03,.06),m['b2'],seg=8)
def logw(P,a,b,z0,z1,r,m,over=.25,seed=1):   # сруб между точками a и b
    a,b=V((*a,0)),V((*b,0)); d=(b-a).normalized(); n=max(1,int((z1-z0)/(r*1.86))); st=(z1-z0)/n
    for k in range(n): z=z0+st*(k+.5); p0,p1=a-d*over,b+d*over; P.tube([(p0.x,p0.y,z),((p0.x+p1.x)/2,(p0.y+p1.y)/2,z),(p1.x,p1.y,z)],[r,r*1.03,r],m['log' if k%2 else 'log2'],seg=11,sub=1,jit=.012,js=4); [P.ball((p.x,p.y,z),(r*.97,)*3,m['cut'],seg=9) for p in(p0+d*.03,p1-d*.03)]
def lamp27(P,x,y,m,h=3.2,s=1.,snow=1):   # кованый фонарь с завитками, бантом и шапкой снега
    P.lathe((x,y,0),[(0,0),(.3*s,0),(.3*s,.1),(.2*s,.18),(.16*s,.42),(.075*s,.55),(.06*s,h-.5),(.085*s,h-.42),(.05*s,h-.34),(0,h-.34)],m['ir'],seg=14); [P.torus((x,y,z),r*s,.022*s,m['gold'],seg=16,s2=6) for z,r in((.46,.16),(h*.55,.075),(h-.42,.09))]
    for a in range(4): t=a*PI/2+.78; P.tube([(x+.05*s*C(t),y+.05*s*S(t),h-.85),(x+.26*s*C(t),y+.26*s*S(t),h-.7),(x+.3*s*C(t),y+.3*s*S(t),h-.42),(x+.16*s*C(t),y+.16*s*S(t),h-.4)],.018*s,m['gold'],seg=6,sub=4)
    P.lathe((x,y,h-.36),[(.1*s,0),(.22*s,.05),(.2*s,.1),(0,.1)],m['gold'],seg=8); P.lathe((x,y,h-.27),[(.15*s,0),(.23*s,.42),(0,.42)],m['gls'],seg=6); [P.tube([(x+.155*s*C(k*PI/3),y+.155*s*S(k*PI/3),h-.27),(x+.24*s*C(k*PI/3),y+.24*s*S(k*PI/3),h+.16)],.016*s,m['ir'],seg=5,sub=1) for k in range(6)]; P.lathe((x,y,h+.15),[(.3*s,0),(.26*s,.06),(.1*s,.24),(.04*s,.3),(.05*s,.36),(0,.42)],m['ir'],seg=12)
    if snow: P.lathe((x,y,h+.2),[(.29*s,0),(.25*s,.1),(.12*s,.22),(0,.26)],m['sn'],seg=12,jit=.012); cap(P,(x,y,.12),.34*s,m,.6)
    wreath(P,(x,y-.1*s,h*.55+.1),.2*s,m,n=6)
def crate27(P,x,y,z,w,m,a=0,h=None,top=1):
    h=h or w; ca,sa=C(rad(a)),S(rad(a)); at=lambda u,v:(x+u*ca-v*sa,y+u*sa+v*ca); P.box((x,y,z+h/2),(w*.94,w*.94,h*.94),m['wdd'],(0,0,a),bev=.01)
    for k in range(3): t=(k+.5)/3-.5; [P.box((*at(0,s*w*.48),z+h/2+t*h),(w*.98,.05*w,h/3*.9),m['wd'],(0,0,a),bev=.01) for s in(1,-1)]; [P.box((*at(s*w*.48,0),z+h/2+t*h),(.05*w,w*.98,h/3*.9),m['wd'],(0,0,a),bev=.01) for s in(1,-1)]; P.box((*at(t*w,0),z+h),(w/3*.9,w*.98,.05*w),m['wd'],(0,0,a),bev=.01)
    [P.box((*at(u*w*.47,v*w*.47),z+h/2),(w*.12,w*.12,h*1.04),m['cut'],(0,0,a),bev=.012) for u in(1,-1) for v in(1,-1)]; top and cap(P,(x,y,z+h+.03),w*.42,m,.7,int(x*9))
def barrel27(P,x,y,z,r,h,m,c='wd',snow=1): P.lathe((x,y,z),[(0,0),(r*.84,0),(r*.97,h*.25),(r,h*.5),(r*.97,h*.75),(r*.84,h),(r*.76,h),(r*.74,h*.94),(0,h*.94)],m[c],seg=18); [P.torus((x,y,z+h*t),r*k,r*.045,m['ir'],seg=18,s2=5) for t,k in((.1,.92),(.32,1.),(.68,1.),(.9,.92))]; snow and cap(P,(x,y,z+h*.97),r*.7,m,.8,int(y*7))
def pres(P,x,y,z,w,m,c1,c2,a=0,h=None): h=h or w*.86; P.box((x,y,z+h/2),(w,w,h),m[c1],(0,0,a),bev=w*.05); P.box((x,y,z+h/2),(w*1.03,w*.18,h*1.03),m[c2],(0,0,a),bev=.008); P.box((x,y,z+h/2),(w*.18,w*1.03,h*1.03),m[c2],(0,0,a),bev=.008); [P.ball((x+w*.17*C(b),y+w*.17*S(b),z+h*1.1),(w*.18,w*.09,w*.1),m[c2],(0,-25,deg(b)),seg=8) for b in(.6,2.2,3.8,5.4)]
def el(P,R,H,n,m,x=0,y=0,z0=.35,snow=.6,seed=3,twig=4,lights=0,mm=None,z=0):   # ель: ярусы провисших лап с веточками и снегом
    q_=random.Random(seed); m1,m2=mm or (m['hv'],m['hv2']); at=lambda a,b,c:(x+a,y+b,z+c); P.tube([at(0,0,0),at(0,0,H*.5),at(0,0,H*.94)],[R*.075,R*.05,R*.012],m['log2'],seg=8,sub=2)
    for k in range(n):
        t=k/(n-1); zz=z0+(H*.9-z0)*(t**.94); r=R*(1-t*.93); mm_=max(5,round(14-8*t)); drop=.26*r+.05; P.lathe(at(0,0,zz-.05*r),[(r*.62,-.12*r),(r*.34,.12*r),(r*.05,.42*r+.12),(0,.44*r+.12)],m2,seg=11,jit=r*.03,js=k)
        for i in range(mm_):
            a=2*PI*(i+.5*(k%2))/mm_+q_.uniform(-.09,.09); L=r*q_.uniform(.88,1.04); c,s_=C(a),S(a); W_=2*PI*r/mm_*.56; pt=lambda u,o=0,up=0:at(L*u*c-o*s_,L*u*s_+o*c,zz+.1*r*(1-u)-drop*u*u*.75+.06*r*max(0,u-.8)*2+up)
            P.tube([pt(.12),pt(.45),pt(.78),pt(1.0)],[W_*.5,W_*.62,W_*.42,.012],(m1,m2)[(i+k)%2],seg=6,sub=2,flat=.32,jit=W_*.05,js=i)
            for j in range(twig): u=.34+.15*j; o=W_*(.95-.35*abs(j-1.2)/2); [P.tube([pt(u,.0,.01),pt(u+.13,sg*o*.6,-.01),pt(u+.2,sg*o,-.05*r)],[W_*.17,W_*.13,.008],m1,seg=4,sub=1,flat=.5) for sg in(1,-1)]
            if q_.random()<snow: P.tube([pt(.36,0,W_*.2),pt(.6,0,W_*.26),pt(.88,0,W_*.12)],[W_*.18,W_*.42,W_*.12],m['sn'],seg=6,sub=2,flat=.45,jit=W_*.06,js=i+k)
            if lights and q_.random()<lights: P.ball(pt(.98,0,-.04),R*.034 if R<2 else .075,m['BL'][(i*3+k)%4],seg=8)
    P.lathe(at(0,0,H*.9),[(R*.085,0),(R*.045,H*.05),(0,H*.1)],m1,seg=9)
def leaf_(P,loc,rot,l,w,m):   # лист: две сложенные половинки, без лишней толщины
    bm=bmesh.new(); v=[bm.verts.new(p) for p in((0,0,0),(l*.42,w,.018),(l,0,-.01),(l*.42,-w,.018),(l*.42,0,-.012),(l*.45,0,-.03))]; [bm.faces.new([v[i] for i in q]) for q in((0,4,1),(4,2,1),(0,3,4),(3,2,4),(0,1,5),(1,2,5),(0,5,3),(5,2,3))]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,m,P.M(loc,rot))
def mel(P,x,y,z,h,m,seed=1,lights=1):   # крошечная ёлка для ящиков: три кудрявых яруса и снег
    r=h*.36; P.cyl((x,y,z+h*.08),h*.05,h*.16,m['log2'],seg=6,bev=0)
    for k,(t,q) in enumerate(((.12,1.),(.36,.74),(.6,.48))): P.lathe((x,y,z+h*t),[(r*q,0),(r*q*.42,h*.19),(0,h*.4)],(m['hv'],m['hv2'])[k%2],seg=9,jit=r*.16,js=14+seed+k); P.lathe((x,y,z+h*(t+.12)),[(r*q*.7,0),(r*q*.3,h*.13),(0,h*.27)],m['sn'],(6,4*k,0),seg=7,jit=r*.12,js=11+seed)
    lights and [P.ball((x+r*q*.95*C(a),y+r*q*.95*S(a),z+h*t),h*.045,m['BL'][(k+seed)%4],seg=6) for k,(a,t,q) in enumerate(((-1.9,.13,1),(-1.0,.13,1),(-1.5,.37,.74),(-.5,.37,.74),(-1.3,.61,.48)))]
def bank(P,x,y,w,d,h,m,seed=1):   # большой мягкий намёт снега
    bm=bmesh.new(); N,K=30,7; sd=seed*2.7; c=bm.verts.new((0,0,h)); g=[]
    for j in range(1,K+1):
        t=j/K; g.append([bm.verts.new((t*(1+.22*noise.noise(V((C(a)*1.3+sd,S(a)*1.3,1.7))))*w*.5*C(a),t*(1+.22*noise.noise(V((C(a)*1.3+sd,S(a)*1.3,1.7))))*d*.5*S(a),h*(1-t*t)**.85*(1+.5*noise.noise(V((t*C(a)*2.1+sd,t*S(a)*2.1,0))))-(.05 if j==K else 0))) for a in[2*PI*i/N for i in range(N)]])
    for i in range(N):
        bm.faces.new((c,g[0][i],g[0][(i+1)%N])); [bm.faces.new((g[j][i],g[j+1][i],g[j+1][(i+1)%N],g[j][(i+1)%N])) for j in range(K-1)]
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if c.normal.z<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    P._add(bm,m['sn'],P.M((x,y,0)))
def bush(P,x,y,r,m,seed=1,berry=1): z=random.Random(seed); [P.ball((x+r*.45*C(a),y+r*.4*S(a),r*.42),(r*.62,r*.56,r*.5),(m['hv'],m['hv2'])[i%2],seg=11,jit=r*.09,js=6/r*.5) for i,a in enumerate((0,2.1,4.2))]; cap(P,(x,y,r*.82),r*.55,m,.8,seed); berry and [P.ball((x+r*.92*C(a),y+r*.85*S(a),r*z.uniform(.3,.7)),r*.075,m['ber'],seg=7) for a in[z.uniform(0,6.28) for _ in range(9)]]
def snowman(P,x,y,m,h=1.,a=-90,hat='top',scarf='redc'):   # снеговик лицом под углом a
    ca,sa=C(rad(a)),S(rad(a)); q=lambda f,s,z:(x+(f*ca-s*sa)*h,y+(f*sa+s*ca)*h,z*h); P.ball((x,y,.42*h),(.52*h,.5*h,.46*h),m['sn'],seg=18,jit=.02,js=4); P.ball((x,y,1.05*h),(.37*h,.36*h,.34*h),m['sn'],seg=16,jit=.015,js=4); P.ball((x,y,1.56*h),(.27*h,.27*h,.26*h),m['sn'],seg=16)
    P.lathe(q(.22,0,1.55),[(.05*h,0),(.03*h,.18*h),(0,.34*h)],mat('#f07a24',0,0,light='#ffc080'),(0,90,a),seg=8); [P.ball(q(.23,.1*s,1.66),.036*h,m['coal'],seg=8) for s in(1,-1)]; [P.ball(q(.235-.012*abs(k),.045*k,1.43+.012*abs(k)),.018*h,m['coal'],seg=6) for k in(-2,-1,0,1,2)]; [P.ball(q(.36,0,1.12-.16*k),.036*h,m['coal'],seg=7) for k in range(2)]
    P.torus((x,y,1.33*h),.24*h,.07*h,m[scarf],seg=20,s2=8); P.tube([q(.2,.12,1.32),q(.34,.16,1.12),q(.38,.17,.9)],[.07*h,.08*h,.075*h],m[scarf],seg=8,sub=2,flat=.4)
    if hat=='top': P.lathe((x,y,1.76*h),[(0,0),(.32*h,0),(.32*h,.035*h),(.2*h,.045*h),(.21*h,.36*h),(0,.37*h)],m['dk'],seg=20); P.torus((x,y,1.83*h),.205*h,.03*h,m[scarf],seg=20,s2=6)
    if hat=='kep': P.lathe((x,y,1.75*h),[(.24*h,0),(.25*h,.08*h),(.31*h,.16*h),(.29*h,.21*h),(0,.24*h)],m['r1'],seg=20); P.torus((x,y,1.79*h),.25*h,.03*h,m['gold'],seg=20,s2=6); P.plate([(0,-.2*h),(.16*h,-.14*h),(.2*h,0),(.16*h,.14*h),(0,.2*h)],0,.025*h,m['dk'],q(.17,0,1.77),(0,14,a),.006)
    if hat=='buc': P.lathe((x,y,1.74*h),[(0,.3*h),(.17*h,.3*h),(.25*h,0),(.27*h,0),(.27*h,.03*h),(.18*h,.33*h),(0,.33*h)],m['stl'],seg=16)
    for s in(1,-1): P.tube([q(0,.3*s,1.12),q(.06,.62*s,1.28),q(.1,.82*s,1.5)],[.03*h,.024*h,.014*h],m['log2'],seg=6,sub=2); [P.tube([q(.09,.76*s,1.42),q(.2,(.86+.06*k)*s,1.5+.06*k)],[.014*h,.006*h],m['log2'],seg=5,sub=1) for k in(0,1)]
def bench(P,x,y,a,m,w=1.9,gifts=0):
    ca,sa=C(rad(a)),S(rad(a)); q=lambda u,v,z:(x+u*ca-v*sa,y+u*sa+v*ca,z); [P.box(q(0,-.18+.18*k,.5),(w,.15,.06),m['wd'],(0,0,a),bev=.02) for k in range(3)]; [P.box(q(0,.3,.72+.2*k),(w,.06,.15),m['wd'],(0,0,a),bev=.02) for k in range(3)]
    for s in(1,-1): u=s*w*.42; P.tube([q(u,-.32,0),q(u,-.28,.3),q(u,-.3,.48),q(u,.2,.46),q(u,.32,.8),q(u,.36,1.24)],.035,m['ir'],seg=8,sub=4); P.tube([q(u,.22,.46),q(u,.3,0)],.035,m['ir'],seg=7,sub=1); P.tube([q(u,-.3,.48),q(u,-.36,.74),q(u,-.1,.8),q(u,.26,.76)],.03,m['gold'],seg=7,sub=4)
    snowline(P,q(-w*.48,.31,1.24),q(w*.48,.31,1.24),.07,.08,m,3); snowline(P,q(-w*.4,-.02,.56),q(-w*.02,-.02,.56),.2,.08,m,4); gifts and pres(P,*q(w*.26,.0,.53),.3,m,'redc','gold',a+12)
def mirror(ps):   # зеркалим готовые части по x: лампы, буквы не используются
    for p in ps:
        for v in p.bm.verts: v.co.x=-v.co.x
        bmesh.ops.reverse_faces(p.bm,faces=p.bm.faces[:]); p.piv.x=-p.piv.x

def look(name,shots,res=(1100,800),sp=None):   # снимки готовой модели как из игры
    if not PRV: return
    sc=bpy.context.scene; cam=bpy.data.cameras.new('lk'); co=bpy.data.objects.new('lk',cam); sc.collection.objects.link(co); sc.camera=co; sc.render.resolution_x,sc.render.resolution_y=res; sc.cycles.samples=16; cam.lens=50; cam.clip_end=400
    if sp:
        for o,x in zip([o for o in sc.objects if o.type=='MESH'],sp): o.location.x+=x
    for i,(fr,at) in enumerate(shots): co.location=fr; co.rotation_euler=(V(at)-V(fr)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=os.path.join(PREV,f'{name}_L{i}.png'); bpy.ops.render.render(write_still=True)
