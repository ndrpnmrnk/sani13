# Питомцы поезда: заводной солдатик с мебельной базы и снегирь. Солдатик по частям смотрит в +x, целиком — в -y, как прочая мебель
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
C,S,PI=math.cos,math.sin,math.pi
def main():
    reset(); CALM[0]=.5
    rd=mat('#c0202e',0,0,'paint',light='#ff7a62',dark='#5e0812'); wh=mat('#f2e8d4',0,0,'paint',light='#ffffff',dark='#a89880'); bk=mat('#17161f',0,0,'paint',light='#4a4c66'); fur=mat('#1c1a26',0,0,'cloth',light='#55557a'); br=mat('#d8a23a',1,light='#ffeaa8',dark='#7a4e10'); st=mat('#aab4c6',1,light='#ffffff',dark='#4c5668'); wd=mat('#7a4022',0,0,'wood',light='#c07a44',dark='#3a1a0c'); sk=mat('#eab890',0,0,'cloth',light='#ffe0c0'); ch=mat('#e2604a',0,.05,'cloth',light='#ff9a80'); bl=mat('#24407a',0,0,'paint',light='#6a94e0'); pl=mat('#e8e4f4',0,0,'cloth',light='#ffffff'); gem=mat('#ff4a3a',0,1.1,light='#ffc8b8'); eye=mat('#0a0a10',0,0,'paint',light='#20202c'); gl=mat('#ffffff',0,1.2)
    def T(P,rot):   # точка в повёрнутой системе: rot=0 смотрит в +x, rot=-90 в -y
        c,s=C(math.radians(rot)),S(math.radians(rot)); f=lambda x,y,z:(x*c-y*s,x*s+y*c,z); return f
    def base(P,r):
        P.cyl((0,0,.05),.4,.1,br,seg=30,bev=.02); P.cyl((0,0,.17),.36,.18,rd,seg=30,bev=.015); P.cyl((0,0,.28),.4,.06,br,seg=30,bev=.02); P.cyl((0,0,.315),.34,.02,wh,seg=28)
        for k in range(12): a,b=k*PI/6,(k+1)*PI/6; h=(.09,.25)[k%2]; g=(.25,.09)[k%2]; P.tube([(.367*C(a),.367*S(a),h),(.367*C(b),.367*S(b),g)],.012,wh,seg=6,sub=2)
        [P.ball((.4*C(a),.4*S(a),.05),.022,gem,seg=7) for a in[k*PI/4 for k in range(8)]]
    def body(P,r):
        f=T(P,r); d=r
        for s in(1,-1):
            P.cyl(f(0,s*.095,.42),.082,.2,bk,seg=16,bev=.02); P.ball(f(.05,s*.095,.355),(.13,.085,.05),bk,(0,0,d),seg=14); P.cyl(f(0,s*.095,.6),.078,.2,wh,seg=16,bev=.01); P.torus(f(0,s*.095,.52),.084,.014,br,seg=16,s2=6)
        P.lathe(f(0,0,.64),[(.2,0),(.225,.06),(.19,.17),(.215,.32),(.225,.42),(.17,.5),(.08,.53),(0,.53)],rd,seg=26); [P.box(f(-.17,s*.09,.62),(.07,.13,.24),rd,(0,-10,d),bev=.03) for s in(1,-1)]
        P.torus(f(0,0,.8),.198,.026,wh,seg=26); P.box(f(.2,0,.8),(.03,.09,.075),br,(0,0,d),bev=.01)
        for s in(1,-1): P.tube([f(.1,s*.19,1.12),f(.2,s*.1,1.0),f(.205,-s*.03,.9),f(.15,-s*.15,.8)],[.03]*4,wh,seg=8,sub=4,flat=.5)
        P.cyl(f(.222,0,.985),.045,.02,br,(0,90,d),seg=16); [P.ball(f(.212+.004*k,s*.052,.87+.075*k),.017,br,seg=8) for k in range(3) for s in(1,-1)]
        P.cyl(f(0,0,1.17),.1,.08,bl,seg=18,bev=.02); P.torus(f(0,0,1.2),.1,.014,br,seg=18,s2=6)
        P.ball(f(0,0,1.33),(.155,.15,.155),sk,(0,0,d),seg=22); P.ball(f(.155,0,1.315),.03,ch,seg=10); [P.ball(f(.115,s*.085,1.285),.034,ch,seg=10) for s in(1,-1)]; [P.ball(f(.14,s*.052,1.36),(.02,.02,.03),eye,(0,0,d),seg=10) for s in(1,-1)]; [P.ball(f(.158,s*.046,1.372),.008,gl,seg=6) for s in(1,-1)]
        [P.tube([f(.158,s*.01,1.285),f(.16,s*.06,1.27),f(.135,s*.1,1.3)],[.022,.018,.006],bk,seg=8,sub=4) for s in(1,-1)]; P.box(f(.13,0,1.225),(.03,.06,.022),wd,(0,0,d),bev=.008)
        P.lathe(f(0,0,1.4),[(.165,0),(.18,.06),(.185,.2),(.17,.33),(.1,.41),(0,.43)],fur,seg=24,jit=.008,js=4); P.tube([f(.165,.09,1.42),f(.16,.0,1.4),f(.165,-.09,1.42)],[.02]*3,bk,seg=7,sub=3); P.cyl(f(.178,0,1.58),.055,.02,br,(0,90,d),seg=18); P.ball(f(.192,0,1.58),.02,gem,seg=8); [P.tube([f(.11,s*.12,1.42),f(.09,s*.135,1.3),f(.06,s*.08,1.2)],.012,br,seg=6,sub=3) for s in(1,-1)]
        P.lathe(f(-.02,.17,1.5),[(.012,0),(.04,.08),(.045,.2),(.02,.3),(0,.33)],pl,seg=12,jit=.006,js=2)
        for s in(1,-1): P.ball(f(0,s*.215,1.1),(.08,.075,.06),br,(0,0,d),seg=14); [P.cyl(f(.07*C(a),s*.215+.07*S(a),1.055),.01,.05,br,seg=6) for a in[k*PI/4 for k in range(8)]]
        P.cyl(f(-.2,0,.98),.035,.08,br,(0,90,d),seg=12)
    def gun(P,r,dy=0,n=1):   # руки и ружьё
        f=T(P,r); d=r
        if n==1:
            P.tube([f(0,.22,1.07),f(.1,.28,.94),f(.3,.12,.95)],[.062,.058,.05],rd,seg=11,sub=4); P.tube([f(0,-.22,1.07),f(-.02,-.28,.9),f(.12,-.12,.93)],[.062,.058,.05],rd,seg=11,sub=4); [P.torus(p,.05,.016,wh,(0,70,d),seg=12,s2=6) for p in(f(.27,.14,.95),f(.09,-.15,.925))]; P.ball(f(.33,.08,.95),.055,wh,seg=12); P.ball(f(.15,-.07,.93),.055,wh,seg=12)
        y=.0+dy; P.box(f(-.02,y,.97),(.26,.06,.11),wd,(0,8,d),bev=.02); P.box(f(.26,y,.985),(.42,.055,.06),wd,(0,0,d),bev=.015); P.cyl(f(.46,y,1.02),.026,.74,st if n==1 else br,(0,90,d),seg=14,bev=.004); [P.torus(f(x,y,1.0),.04,.011,br,(0,90,d),seg=14,s2=6) for x in(.3,.45,.62)]; P.cyl(f(.835,y,1.02),.034,.05,br,(0,90,d),seg=14); P.box(f(.09,y,1.05),(.07,.03,.05),st,(0,-20,d),bev=.008); P.torus(f(.1,y,.92),.03,.008,br,(90,0,d),seg=12,s2=5); P.lathe(f(.8,y,.975),[(.012,0),(.014,.05),(0,.26)],st,(0,90,d),seg=6)
    def key(P,o):
        P.cyl((o-.05,0,0),.018,.12,br,(0,90,0),seg=10); [P.torus((o-.12,s*.075,0),.055,.019,br,(0,90,0),seg=18,s2=7) for s in(1,-1)]; P.ball((o-.12,0,0),.028,br,seg=9)
    F=lambda n:Part(n,(0,0,0))
    P=F('sold'); base(P,-90); body(P,-90); gun(P,-90)
    def ex2(P,r): f=T(P,r); P.torus(f(0,0,1.45),.183,.016,br,seg=24,s2=6); P.plate([(.05*C(PI/2+k*PI/5)*(1 if k%2==0 else .42),.05*S(PI/2+k*PI/5)*(1 if k%2==0 else .42)) for k in range(10)],0,.014,br,f(.215,-.1,1.03),(90,0,r+90),bev=.003); P.tube([f(.1,.2,1.08),f(.2,.16,.98),f(.17,.2,.88)],.012,br,seg=6,sub=3); P.tube([f(.06,.22,1.08),f(.18,.2,.95),f(.14,.22,.86)],.012,br,seg=6,sub=3)
    P=F('sold2'); ex2(P,-90)
    P=F('sold3'); gun(P,-90,-.13,2)
    P=F('sl_base'); base(P,0); P=F('sl_body'); body(P,0); P=F('sl_body2'); ex2(P,0); P=F('sl_gun'); gun(P,0); P=F('sl_gun3'); gun(P,0,-.13,2); P=F('sl_key'); key(P,0)
    # снегирь: спинка к -x, смотрит в +x, крылья отдельно от плеча
    bs=mat('#5a6f94',0,0,'cloth',light='#a8c0e8',dark='#2a3654'); cap=mat('#14131c',0,0,'cloth',light='#4a4a70'); brs=mat('#e8402c',0,.12,'cloth',light='#ff9a70',dark='#8a1410'); wt=mat('#f0ece4',0,0,'cloth',light='#ffffff'); gr=mat('#1f7a4a',0,0,'cloth',light='#5ad08a'); bk2=mat('#3a3440',0,0,'paint',light='#8a849a')
    P=F('sn_body'); P.ball((0,0,0),(.38,.29,.3),bs,(0,-14,0),seg=26); P.ball((.1,0,-.05),(.32,.275,.275),brs,(0,-20,0),seg=26); P.ball((-.24,0,-.08),(.2,.17,.15),wt,(0,-20,0),seg=18); P.ball((.27,0,.2),(.215,.205,.2),cap,seg=24); [P.ball((.27,s*.115,.13),(.15,.105,.12),brs,seg=16) for s in(1,-1)]
    P.lathe((.44,0,.17),[(.078,0),(.06,.06),(.025,.12),(0,.14)],bk2,(0,97,0),seg=14); [P.ball((.375,s*.158,.255),.052,bs,seg=14) for s in(1,-1)]; [P.ball((.39,s*.172,.258),.045,eye,seg=14) for s in(1,-1)]; [P.ball((.418,s*.2,.28),.017,gl,seg=8) for s in(1,-1)]
    for k in range(5): a=(k-2)*9; P.box((-.52,-.0+math.tan(math.radians(a))*-.3,.035),(.42,.075,.02),(cap,bs)[k%2],(0,6,a),bev=.009)
    P.torus((.16,0,.06),.262,.055,gr,(0,58,0),seg=30,s2=10,sc=(1,1,1)); [P.torus((.16+.022*k,0,.06+.014*k),.268,.018,wh,(0,58,0),seg=30,s2=6) for k in(-1.6,1.6)]; P.ball((.17,.27,-.03),.075,gr,seg=14); P.tube([(.16,.28,-.05),(.08,.34,-.16),(-.02,.33,-.27)],[.05,.062,.055],gr,seg=9,sub=4,flat=.45); P.box((-.02,.33,-.27),(.13,.05,.03),wh,(0,-30,0),bev=.008); P.ball((.43,0,-.1),.062,br,seg=16); P.torus((.43,0,-.1),.062,.01,bk,(0,0,0),seg=16,s2=5)
    [P.tube([(-.02,s*.09,-.26),(-.05,s*.1,-.36),(.03,s*.11,-.38)],[.017,.014,.01],wd,seg=6,sub=3) for s in(1,-1)]
    for n,s in(('sn_krL',-1),('sn_krR',1)):   # перья веером: плечо, маховые
        P=F(n); P.ball((-.02,s*.13,0),(.17,.17,.05),bs,seg=16)
        for k in range(8): a=math.radians(8+k*13); L=.5-.022*k; P.box((-S(a)*L*.55,s*(.1+C(a)*L*.55),-.004*k),(.085,L,.018),(cap,bk2)[k%2] if k<6 else bs,(0,0,s*math.degrees(a)),bev=.008)
        P.tube([(.07,s*.04,.012),(.05,s*.22,.018),(-.03,s*.4,.012)],[.045,.04,.02],bs,seg=8,sub=4,flat=.5); P.box((-.11,s*.24,.022),(.05,.3,.014),wt,(0,0,s*38),bev=.006)
    # нажимная плита у клетки: рама с лампами и просевшая рифлёная крышка со стрелкой к решётке
    yl=mat('#e0a020',0,0,'paint',light='#ffe07a',dark='#7a4a08'); dk=mat('#24222c',1,0,'rust',light='#5a5a6a'); irn=mat('#4a4c5a',1,0,'rust',light='#8a90a4'); gn=mat('#3fdc6a',0,1.1,light='#d0ffd8')
    P=F('pl_osn'); P.box((0,0,.06),(2.1,2.1,.12),dk,bev=.03)
    for s in(1,-1): P.box((0,s*.98,.15),(2.12,.18,.14),irn,bev=.025); P.box((s*.98,0,.15),(.18,2.12,.14),irn,bev=.025)
    for s in(1,-1):
        for k in range(7): P.box((-.84+.28*k,s*.98,.223),(.13,.15,.012),yl if k%2==0 else dk,(0,0,35),bev=.003); P.box((s*.98,-.84+.28*k,.223),(.15,.13,.012),yl if k%2==0 else dk,(0,0,35),bev=.003)
    for a in(1,-1):
        for b in(1,-1): P.cyl((a*.98,b*.98,.24),.13,.14,br,seg=18,bev=.02); P.ball((a*.98,b*.98,.34),.085,gn,seg=14)
    P.tube([(-1.05,.6,.12),(-1.5,.7,.06),(-2.1,.9,.05)],[.05]*3,br,seg=9,sub=4); [P.torus((x,y,.07),.07,.018,irn,(0,90,-20),seg=12,s2=5) for x,y in((-1.35,.66),(-1.8,.8))]
    P=F('pl_top'); P.box((0,0,.2),(1.74,1.74,.12),irn,bev=.03); P.box((0,0,.262),(1.58,1.58,.02),dk,bev=.006)
    for i in range(7):
        for j in range(7):
            if abs(i-3)+abs(j-3)>2: P.box((-.66+.22*i,-.66+.22*j,.276),(.13,.04,.018),st,(0,0,45 if (i+j)%2 else -45),bev=.006)
    [P.ball((a*.79,b*.79,.262),.04,br,seg=9) for a in(1,-1) for b in(1,-1)]; P.cyl((0,0,.272),.36,.02,yl,seg=30,bev=.005); [P.plate([(-.1,0),(.1,0),(.1,.13),(.19,.13),(0,.28),(-.19,.13),(-.1,.13)],0,.022,dk,(-.02-.0*k,-.13,.282),(0,0,0),bev=.004) for k in(0,)]; P.torus((0,0,.28),.37,.022,br,seg=30,s2=7)
    THUMB[0]={'sold':['sold'],'snegir':['sn_body','sn_krL','sn_krR']}
    build('pet12',2048,preview=False,ang=46)
main()
