# 9.11: неваляшка Матрёшки. Низ-шар с грузом, верх с закрытыми глазами и верх сердитый, внутри раскалённая сердцевина. Всё вращается вокруг центра шара (0,0,.86)
import sys; import deco4; from deco4 import *; import lib; from mathutils import Vector
C,S,pi=math.cos,math.sin,math.pi; deg=math.degrees; O_=(0,0,.86)
def nev():
    reset(); CALM[0]=.35; red=mat('#b3203f',0,0,'paint',light='#ff7f9a',dark='#560a20'); blu=mat('#28508e',0,0,'paint',light='#86b0f0',dark='#0e1e44'); cre=mat('#f2e6cc',0,0,'paint',light='#ffffff',dark='#b49c84'); gold=mat('#dca22e',1,light='#fff2b4',dark='#6a4412'); yel=mat('#eab042',0,0,'paint',light='#ffe6a0'); grn=mat('#3f8a4c',0,0,'paint',light='#a0e090'); pk=mat('#ff93b4',0,0,'paint',light='#ffd6e2'); sk=mat('#f6d6b8',0,0,'paint',edge=.08,dark='#d8a284',light='#fff4e8',k=.25); hr=mat('#4a2418',0,0,'fur',light='#9a5a38'); blk=mat('#1a1218',light='#6a5868'); chk=mat('#f08296'); lip=mat('#c21f3f',light='#ff8a9a'); ir=mat('#5a6484',1,light='#d0dcf4',dark='#20263a'); hot=mat('#ffb02e',0,2.0,light='#fff6c8'); core=mat('#ff8a2c',0,2.0,light='#fff0b0')
    R=lambda z:.84*math.sqrt(max(0,1-((z-.86)/.82)**2))
    def fl(P,a,z,r,c,ctr=yel,n=6,f=R):   # цветок на поверхности
        rr=f(z); p=Vector((rr*C(a),rr*S(a),z)); u=Vector((-S(a),C(a),0)); w=(Vector((f(z+.03)*C(a),f(z+.03)*S(a),z+.03))-p).normalized(); [P.ball(p+(u*C(t)+w*S(t))*r*.62,(r*.4,)*3,c,seg=11) for t in [2*pi*k/n for k in range(n)]]; P.ball(p+(p-Vector(O_)).normalized()*r*.2,r*.32,ctr,seg=11)
    B=Part('nvB',O_); B.lathe((0,0,0),[(0,.04)]+[(R(z),z) for z in(.06,.12,.22,.34,.48,.64,.8,.95,1.1)]+[(.7,1.12),(0,1.12)],red,seg=64)
    B.lathe((0,0,0),[(0,.02),(.34,.045),(.42,.1),(.4,.12)],ir,seg=48); B.torus((0,0,1.09),.815,.04,gold,seg=64,s2=10); B.torus((0,0,.45),R(.45)+.004,.02,gold,seg=64,s2=8)
    band=[(R(z)+.006,z) for z in(.94,.99,1.04)]; B.lathe((0,0,0),band,cre,seg=64); [B.ball(((R(.99)+.01)*C(a),(R(.99)+.01)*S(a),.99),(.028,.028,.028),(red,blu)[k%2],seg=9) for k,a in enumerate([j*pi/16 for j in range(32)])]
    B.ball((.33,0,.72),(.535,.47,.36),cre,seg=40)   # фартук
    f2=lambda z:.33+.535*math.sqrt(max(0,1-((z-.72)/.36)**2))
    def ap(y,z,r,c,ctr=yel): x=.33+.535*math.sqrt(max(0,1-((z-.72)/.36)**2-(y/.47)**2)); p=Vector((x,y,z)); n=Vector((x-.33,y*1.2,(z-.72)*2)).normalized(); u=n.cross(Vector((0,0,1))).normalized(); w=u.cross(n); [B.ball(p+(u*C(t)+w*S(t))*r*.62,(r*.42,)*3,c,seg=11) for t in [2*pi*k/6 for k in range(6)]]; B.ball(p+n*r*.22,r*.34,ctr,seg=11)
    ap(0,.74,.13,red); ap(.2,.62,.08,blu); ap(-.2,.62,.08,blu); ap(.2,.86,.07,pk); ap(-.2,.86,.07,pk)
    for a in(1.15,1.75,2.4,3.14,-2.4,-1.75,-1.15): fl(B,a,.7,.13,yel,red); [B.tube([((R(z)+.004)*C(a+d),(R(z)+.004)*S(a+d),z) for d,z in((.1*s,.72),(.2*s,.79),(.29*s,.76))],[.012,.034,.004],grn,seg=8,sub=5) for s in(1,-1)]; [B.ball((R(.3)*C(a+q),R(.3)*S(a+q),.3),(.035,.035,.035),cre,seg=9) for q in(-.12,.12)]
    # ---- верх: плечи и голова; два лица
    Q=lambda z:(.8-.34*((z-1.12)/.42)**1.6) if z<1.54 else .46
    for n in('nvT','nvF'):
        T=Part(n,O_); T.lathe((0,0,0),[(0,1.13),(.72,1.13),(.79,1.15),(.785,1.22),(.74,1.31),(.66,1.41),(.55,1.5),(.44,1.57),(0,1.6)],blu,seg=60); T.torus((0,0,1.155),.785,.034,gold,seg=64,s2=10); T.ball((0,0,1.86),(.52,.53,.49),red,seg=46); T.ball((.2,0,1.85),(.355,.405,.385),sk,seg=38); T.torus((.33,0,1.85),.375,.042,yel,(0,86,0),seg=46,s2=10)
        for s in(1,-1):
            T.tube([(.34,.02*s,1.475),(.5,.2*s,1.52),(.5,.33*s,1.42),(.36,.05*s,1.42)],[.03,.085,.075,.025],red,seg=13,sub=6,flat=.55); T.tube([(.34,.03*s,1.46),(.54,.12*s,1.31),(.68,.19*s,1.17)],[.03,.07,.018],red,seg=12,sub=5,flat=.45); T.tube([(.5,0,2.17),(.545,.13*s,2.12),(.5,.27*s,2.0),(.42,.33*s,1.88)],[.05,.075,.07,.012],hr,seg=13,sub=6)
            T.ball((.525,.235*s,1.755),(.03,.068,.055),chk,seg=14)
        T.ball((.37,0,1.47),.082,yel,seg=16); T.ball((.565,0,1.83),(.035,.035,.038),sk,seg=12)
        for a in(1.0,1.7,2.4,3.14,-2.4,-1.7,-1.0): fl(T,a,1.3,.085,cre,yel,6,Q)
        for a,b in((2.2,.35),(-2.2,.35),(3.14,.1),(1.75,-.1),(-1.75,-.1),(3.14,.85)): d=Vector((C(a)*C(b),S(a)*C(b),S(b))); p=Vector((0,0,1.86))+Vector((d.x*.52,d.y*.53,d.z*.49)); u=d.cross(Vector((0,0,1))).normalized(); w=u.cross(d); [T.ball(p+(u*C(t)+w*S(t))*.065,.038,yel,seg=10) for t in [k*1.257 for k in range(5)]]; T.ball(p+d*.015,.036,cre,seg=10)
        for s in(1,-1):
            if n=='nvT': T.tube([(.535,.06*s,1.9),(.55,.14*s,1.86),(.5,.225*s,1.905)],[.008,.02,.008],blk,seg=9,sub=6); [T.tube([(.545,(.09+.05*k)*s,1.875),(.56,(.095+.062*k)*s,1.835)],[.009,.003],blk,seg=6,sub=2) for k in range(3)]; T.tube([(.54,.06*s,1.985),(.545,.15*s,2.01),(.49,.24*s,1.98)],[.01,.022,.008],hr,seg=9,sub=5)
            else: T.ball((.5,.145*s,1.885),(.05,.082,.068),cre,seg=18); T.ball((.538,.135*s,1.88),(.03,.045,.05),hot,seg=16); T.ball((.565,.13*s,1.88),(.012,.016,.022),blk,seg=9); T.tube([(.575,.035*s,1.92),(.575,.14*s,1.97),(.49,.27*s,2.035)],[.022,.036,.01],hr,seg=10,sub=6)
        if n=='nvT': T.tube([(.545,-.075,1.7),(.565,0,1.675),(.545,.075,1.7)],[.01,.026,.01],lip,seg=10,sub=6)
        else: T.ball((.535,0,1.685),(.03,.105,.045),blk,seg=16); [T.box((.562,-.066+.033*k,1.688),(.014,.028,.05),cre,bev=.006) for k in range(5)]
    N=Part('nvC',O_); N.lathe((0,0,0),[(0,.9),(.66,.95),(.7,1.12),(.66,1.3),(0,1.42)],core,seg=40)
    build('nev23',2048,preview=int(sys.argv[1]) if len(sys.argv)>1 else 0,ang=46)
PORT[0]=None; THUMB[0]=None; nev()
