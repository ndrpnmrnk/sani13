# 9.18: Господин Шар, стекло и латунь: снежная туча в латунном кольце, резные снежинки, узор на земле, сосульки, кристаллы, малый шар с городком, убранство купола. python3 glo27.py [-p]
from kit27 import *
def flake(P,c,r,m1,m2,rot=(0,0,0),h=.05,w=.07):   # резная снежинка: шесть лучей с веточками, в середине кнопка
    A=Matrix.Translation(V(c))@Euler([math.radians(v) for v in rot]).to_matrix().to_4x4()
    def bar(p,q,wd):
        p,q=V((*p,0)),V((*q,0)); d=(q-p); n=V((-d.y,d.x,0)).normalized()*wd/2; o=[p-n,q-n*.55,q+d.normalized()*wd*.7,q+n*.55,p+n]; bm=bmesh.new(); a=[bm.verts.new(v+V((0,0,-h/2))) for v in o]; b=[bm.verts.new(v+V((0,0,h/2))) for v in o]; bm.faces.new(b); bm.faces.new(a[::-1]); [bm.faces.new((a[i],a[(i+1)%5],b[(i+1)%5],b[i])) for i in range(5)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,m1,A)
    for k in range(6):
        a=k*PI/3; u=lambda s,t:(s*C(a)-t*S(a),s*S(a)+t*C(a)); bar((0,0),u(r,0),w*r*2)
        for s,l in((.42,.26),(.68,.2)): [bar(u(s*r,0),u((s+l*.62)*r,g*l*r),w*r*1.4) for g in(1,-1)]
        e=A@V((*u(r*1.02,0),0)); P.ball(e,r*.055,m2,seg=7)
    e=A@V((0,0,0)); P.ball(e,(r*.16,r*.16,r*.16),m2,seg=12)
def cry(P,x,y,h,r,tilt,a,m,z=0):   # шестигранный кристалл с острой макушкой
    d=V((S(tilt)*C(a),S(tilt)*S(a),C(tilt))); p=V((x,y,z)); P.tube([p,p+d*h*.72,p+d*h],[r,r*.86,.006],m,seg=6,sub=1)
def go():
    m=kit(); gold,ir=m['gold'],m['ir']; R=random.Random(4); ice=mat('#8fd0f2',.1,.35,light='#ffffff',dark='#3478ba'); ic2=mat('#d4f2ff',.1,.5,light='#ffffff',dark='#6cb4e2'); glo=mat('#9fe6ff',0,1.0,light='#ffffff',dark='#58b8f0'); brd=mat('#8f6424',1,0,'rust',light='#dcae58',dark='#38220a'); cl1=mat('#eef5ff',0,.12,'paint',light='#ffffff',dark='#a8c0e6'); cl2=mat('#a9bde0',0,.05,'paint',light='#dfeaff',dark='#5a74a8')
    P=F('tucha'); 
    for x,y,z,r in((0,0,.1,.66),(.58,.08,.04,.5),(-.6,.02,.05,.52),(.12,.46,.06,.5),(-.18,-.46,.05,.48),(.44,-.36,.02,.42),(-.5,.42,.02,.4),(.95,-.05,-.04,.32),(-1.0,-.12,-.03,.33),(.1,.05,.46,.42),(-.3,.12,.36,.34),(.36,-.05,.34,.34)): P.ball((x,y,z),(r,r*.94,r*.74),cl1,seg=16,jit=r*.05,js=5+x*3)
    P.ball((0,0,-.14),(1.02,.84,.2),cl2,seg=22,jit=.03,js=6); P.torus((0,0,.06),1.42,.035,gold,(10,7,0),seg=64,s2=8); P.torus((0,0,.06),1.33,.014,brd,(10,7,0),seg=64,s2=6)
    for k in range(8):
        a=k*PI/4; q=Euler((math.radians(10),math.radians(7),0)).to_matrix()@V((1.42*C(a),1.42*S(a),0)); P.ball((q.x,q.y,q.z+.06),.065,brd,seg=10); L=.16+.1*(k%2); P.tube([(q.x,q.y,q.z+.02),(q.x,q.y,q.z-L)],.008,gold,seg=5,sub=1); (flake(P,(q.x,q.y,q.z-L-.15),.15,ic2,gold,(90,0,deg(a)+90),.03) if k%2 else star(P,(q.x,q.y,q.z-L-.1),.11,m['b2'],(90,0,deg(a)+90),5,.04))
    [P.tube([(.62*C(a),.62*S(a),.02),(1.40*C(a),1.40*S(a),.06)],.016,gold,seg=6,sub=1) for a in(.4,2.5,4.6)]; P.cyl((0,0,.92),.05,.12,gold,seg=12); star(P,(0,0,1.16),.2,m['b2'],(90,0,0),5,.08)
    P=F('tucha2'); 
    for k in range(15): a=k*2.4; r=.24+.062*k; h=.42+.34*R.random(); P.tube([(r*C(a),r*S(a),-.12),(r*C(a)*1.02,r*S(a)*1.02,-.12-h*.5),(r*C(a)*1.02,r*S(a)*1.02,-.12-h)],[.09,.05,.004],(ice,ic2)[k%2],seg=7,sub=2)
    P.torus((0,0,-.1),1.08,.03,gold,seg=44,s2=7)
    P=F('snezh'); flake(P,(0,0,0),.5,ic2,gold); P=F('snezh2'); flake(P,(0,0,0),.5,gold,glo,(0,0,0),.05,.05)
    uz=mat('#2f86c4',0,.3,light='#a8e4ff',dark='#1c5a94'); uz2=mat('#3f8fc6',0,.16,light='#8ccbee',dark='#1c5088')
    P=F('uzor'); flake(P,(0,0,.02),.94,uz,uz,(0,0,0),.012,.017); [P.torus((0,0,.018),r,w,c,seg=72,s2=4,sc=(1,1,.4)) for r,w,c in((1.0,.0075,uz),(.965,.003,uz2),(.62,.0045,uz2),(.3,.0045,uz2))]; [flake(P,(.81*C(a),.81*S(a),.02),.11,uz2,uz2,(0,0,deg(a)),.01,.05) for a in[(k+.5)*PI/3 for k in range(6)]]; [P.ball((.965*C(a),.965*S(a),.02),(.012,.012,.006),uz,seg=6) for a in[k*PI/12 for k in range(24)]]
    P=F('grad2'); P.ball((0,0,0),.13,ic2,seg=12,jit=.02,js=9); [P.tube([V(d)*.08,V(d)*.23],[.055,.004],ice,seg=5,sub=1) for d in[V(q).normalized() for q in((1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1),(1,1,1),(-1,1,1),(1,-1,1),(1,1,-1),(-1,-1,1),(-1,1,-1),(1,-1,-1),(-1,-1,-1))]]
    P=F('sosul2'); P.tube([(0,0,0),(0,0,.42),(0,0,1.05)],[.004,.085,.15],ic2,seg=6,sub=1); [P.tube([(.13*C(a),.13*S(a),.5+.1*k),(.12*C(a),.12*S(a),1.08)],[.004,.055],ice,seg=6,sub=1) for k,a in enumerate((.3,2.4,4.4))]; P.lathe((0,0,1.02),[(.2,0),(.215,.05),(.17,.1),(.08,.14),(0,.15)],gold,seg=16); P.torus((0,0,1.05),.205,.02,brd,seg=18,s2=6); P.ball((0,0,1.19),.05,gold,seg=9)
    P=F('krist'); cry(P,0,0,.95,.13,0,0,ic2); [cry(P,.12*C(a),.12*S(a),h,r,t,a,(ice,ic2)[k%2]) for k,(a,h,r,t) in enumerate(((.2,.72,.1,.42),(1.3,.6,.085,.55),(2.3,.78,.1,.4),(3.3,.55,.08,.6),(4.2,.7,.1,.46),(5.3,.58,.085,.58)))]; [cry(P,.2*C(a),.2*S(a),.3,.055,.95,a,glo) for a in(.8,1.9,2.9,3.9,4.8,5.9)]
    # цоколь малого шара и городок внутри: середина свободна для врагов
    P=F('tsok2'); P.lathe((0,0,0),[(1.06,.0),(1.08,.05),(1.02,.09),(.99,.09),(.985,.15),(1.02,.18),(.97,.22),(.9,.23),(.87,.2),(.87,.0)],gold,seg=80); P.torus((0,0,.12),.995,.018,brd,seg=80,s2=6); [P.box((1.075*C(a),1.075*S(a),.03),(.05,.07,.06),brd,(0,0,deg(a)),bev=.008) for a in[k*2*PI/40 for k in range(40)]]; [P.ball((1.0*C(a),1.0*S(a),.2),.034,m['BL'][k%4],seg=8) for k,a in enumerate([k*2*PI/24 for k in range(24)])]
    for k in range(6): a=k*PI/3+PI/6; P.ball((1.02*C(a),1.02*S(a),.02),(.09,.09,.06),brd,seg=12); flake(P,(1.09*C(a),1.09*S(a),.13),.1,ic2,gold,(90,0,deg(a)+90),.03)
    P=F('vnutr'); P.lathe((0,0,0),[(.9,.0),(.86,.05),(.7,.03),(.5,.012),(0,.01)],m['sn'],seg=48,jit=.008,js=5)
    for k,a in enumerate([k*2*PI/11 for k in range(11)]):
        x,y=.76*C(a),.76*S(a)
        if k%4==2: q=[('r1','wht'),('t1','cre2'),('wdr','wht')][k//4]; P.box((x,y,.1),(.13,.12,.13),m['cre2'],(0,0,deg(a)),bev=.008); [P.box((x+.035*g*-S(a),y+.035*g*C(a),.195),(.12,.1,.018),m[q[0]],(40*g,0,deg(a)),bev=.004) for g in(1,-1)]; P.ball((x,y,.225),(.055,.06,.022),m['sn'],seg=8); P.box((x-.066*C(a),y-.066*S(a),.1),(.01,.045,.05),m['gls'],(0,0,deg(a)),bev=.002)
        else: mel(P,x,y,.03,.2+.09*(k%3),m,k+1)
    # купол в натуральную величину: обод радиусом 7 м с городком, рёбра, навершие
    P=F('obod'); P.lathe((0,0,0),[(7.34,-.02),(7.36,.12),(7.26,.2),(7.16,.22),(7.12,.34),(7.02,.38),(6.94,.32),(6.92,.0)],gold,seg=150); P.torus((0,0,.2),7.24,.035,brd,seg=150,s2=5); [P.ball((7.24*C(a),7.24*S(a),.24),.075,m['BL'][k%4],seg=7) for k,a in enumerate([k*2*PI/72 for k in range(72)])]
    for k in range(16):
        a=k*PI/8; flake(P,(7.37*C(a),7.37*S(a),.16),.17,ic2,gold,(90,0,deg(a)+90),.05,.08); b=a+PI/16; x,y=7.72*C(b),7.72*S(b); q=k%4
        if q==0: P.box((x,y,.32),(.52,.6,.62),m[('cre2','brk','wht','log')[k//4]],(0,0,deg(b)),bev=.02); [P.box((x-.15*g*S(b),y+.15*g*C(b),.76),(.62,.44,.06),m[('r1','t1')[(k//4)%2]],(40*g,0,deg(b)),bev=.012) for g in(1,-1)]; P.ball((x,y,.9),(.28,.28,.1),m['sn'],seg=10,jit=.02); [P.box((x+.265*u*C(b),y+.265*u*S(b),.34),(.03,.2,.24),m['gls'],(0,0,deg(b)),bev=.005) for u in(1,-1)]; [P.box((x+.31*u*-S(b),y+.31*u*C(b),.34),(.2,.03,.24),m['gls'],(0,0,deg(b)),bev=.005) for u in(1,-1)]
        else: mel(P,x,y,0,.95+.3*(q%2),m,k+3)
        P.ball((7.7*C(a),7.7*S(a),.0),(.5,.62,.16),m['sn'],(0,0,deg(a)),seg=10,jit=.04,js=k+2)
    P=F('rebra'); 
    for k in range(8):
        a=k*PI/4+PI/8; P.tube([(7.02*C(t)*C(a),7.02*C(t)*S(a),6.64*S(t)) for t in[PI/2*j/16*.985 for j in range(17)]],[.06]*17,gold,seg=6,sub=1)
        for t,r in((.52,.3),(1.02,.22)): x,z=7.04*C(t),6.66*S(t); flake(P,(x*C(a),x*S(a),z),r,ic2,gold,(90-deg(t),0,deg(a)+90),.05,.09)
    P.lathe((0,0,6.5),[(.62,0),(.66,.08),(.5,.18),(.3,.24),(.24,.5),(.12,.6),(0,.62)],gold,seg=30); [P.ball((.6*C(a),.6*S(a),6.64),.07,m['BL'][k%4],seg=8) for k,a in enumerate([k*PI/4 for k in range(8)])]; star(P,(0,0,7.62),.6,m['b2'],(90,0,0),5,.18); star(P,(0,0,7.62),.6,gold,(90,0,90),5,.12)
    build('glo27',2048,preview=PRV,ang=44); look('glo27',[((3,-12,8),(3,0,0))],sp=[0,3.4,6,7.6,9.6,12,13,14,16.5,19.5,24,40])
if __name__=='__main__': go()
