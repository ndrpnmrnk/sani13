# Питомцы поезда: заводной солдатик с мебельной базы и снегирь. Солдатик по частям смотрит в +x, целиком — в -y, как прочая мебель
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
C,S,PI=math.cos,math.sin,math.pi
def main():
    reset(); CALM[0]=.5
    rd=mat('#c0202e',0,0,'paint',light='#ff7a62',dark='#5e0812'); wh=mat('#f2e8d4',0,0,'paint',light='#ffffff',dark='#a89880'); bk=mat('#17161f',0,0,'paint',light='#4a4c66'); fur=mat('#1c1a26',0,0,'cloth',light='#55557a'); br=mat('#d8a23a',1,light='#ffeaa8',dark='#7a4e10'); st=mat('#aab4c6',1,light='#ffffff',dark='#4c5668'); wd=mat('#7a4022',0,0,'wood',light='#c07a44',dark='#3a1a0c'); sk=mat('#eab890',0,0,'cloth',light='#ffe0c0'); ch=mat('#e2604a',0,.05,'cloth',light='#ff9a80'); bl=mat('#24407a',0,0,'paint',light='#6a94e0'); pl=mat('#e8e4f4',0,0,'cloth',light='#ffffff'); dk_=mat('#0e0d14'); lt_=mat('#6a3a22',0,0,'wood',light='#a8683e'); gr_=mat('#7a8496',0,0,'cloth',light='#c0cada'); yb=mat('#f0a02a',0,.05,'paint',light='#ffd880'); hr=mat('#d0202e',0,0,'cloth',light='#ff7a62',dark='#6a0a14'); gem=mat('#ff4a3a',0,1.1,light='#ffc8b8'); eye=mat('#0a0a10',0,0,'paint',light='#20202c'); gl=mat('#ffffff',0,1.2)
    # мультяшный солдатик: большая голова, высокий кивер, короткие ноги. Всё смотрит в +x, подвижные части от своего сустава
    def rot(f,d):   # целиком на барабане для лавки: лицом в -y
        return lambda x,y,z:f(x*C(math.radians(d))-y*S(math.radians(d)),x*S(math.radians(d))+y*C(math.radians(d)),z)
    def base(P):
        P.cyl((0,0,.05),.34,.1,br,seg=30,bev=.025); P.cyl((0,0,.15),.3,.14,rd,seg=30,bev=.01); P.cyl((0,0,.24),.34,.07,br,seg=30,bev=.025); P.cyl((0,0,.28),.29,.02,wh,seg=28)
        for k in range(12): a,b=k*PI/6,(k+1)*PI/6; h=(.1,.2)[k%2]; g=(.2,.1)[k%2]; P.tube([(.305*C(a),.305*S(a),h),(.305*C(b),.305*S(b),g)],.011,wh,seg=6,sub=2)
    def mv(d,o): return (lambda x,y,z:(o[0]+x*C(math.radians(d))-y*S(math.radians(d)),o[1]+x*S(math.radians(d))+y*C(math.radians(d)),o[2]+z))
    def leg(P,f,d): P.cyl(f(0,0,-.07),.062,.16,wh,seg=16,bev=.02); P.cyl(f(0,0,-.17),.07,.12,bk,seg=16,bev=.02); P.ball(f(.035,0,-.215),(.105,.07,.042),bk,(0,0,d),seg=16)
    def body(P,f,d):
        P.lathe(f(0,0,.24),[(.11,0),(.165,.03),(.17,.1),(.155,.2),(.12,.3),(.06,.33),(0,.33)],rd,seg=26); P.torus(f(0,0,.33),.165,.02,wh,seg=26,s2=8); P.box(f(.17,0,.33),(.025,.07,.055),br,(0,0,d),bev=.01)
        for s in(1,-1): P.tube([f(.06,s*.12,.53),f(.145,s*.05,.45),f(.165,-s*.05,.37)],[.022]*3,wh,seg=8,sub=4,flat=.45); P.ball(f(0,s*.15,.525),(.06,.055,.035),br,(0,0,d),seg=16)
        P.ball(f(0,0,.7),(.185,.18,.165),sk,(0,0,d),seg=26); [P.ball(f(.158,s*.068,.715),(.022,.028,.042),eye,(0,0,d),seg=14) for s in(1,-1)]; [P.ball(f(.178,s*.062,.731),.0105,gl,seg=8) for s in(1,-1)]; [P.ball(f(.14,s*.105,.662),(.022,.034,.026),ch,(0,0,d),seg=12) for s in(1,-1)]; P.ball(f(.185,0,.682),.024,ch,seg=12)
        [P.tube([f(.18,s*.008,.648),f(.172,s*.05,.636),f(.148,s*.088,.662)],[.02,.018,.005],bk,seg=9,sub=5) for s in(1,-1)]
        P.lathe(f(-.01,0,.775),[(.168,0),(.178,.03),(.172,.16),(.19,.3),(.17,.325),(0,.33)],bk,seg=28); P.torus(f(-.01,0,.8),.174,.018,br,seg=28,s2=8); P.torus(f(-.01,0,1.075),.187,.016,br,seg=28,s2=8); P.ball(f(.13,0,.79),(.1,.13,.018),bk,(0,14,d),seg=18); P.ball(f(.163,0,.94),(.025,.058,.062),br,(0,0,d),seg=16); P.ball(f(.185,0,.94),.022,gem,seg=10)
        P.ball(f(.08,0,1.15),(.05,.05,.075),rd,seg=16); P.ball(f(.08,0,1.105),.03,br,seg=12); [P.tube([f(.05,s*.172,.79),f(.06,s*.165,.68),f(.07,s*.09,.575)],.011,br,seg=6,sub=4) for s in(1,-1)]
    def arm(P,f,d): P.tube([f(0,0,0),f(.01,.02,-.08),f(.03,.01,-.17)],[.052,.047,.04],rd,seg=12,sub=4); P.torus(f(.032,.01,-.17),.042,.012,wh,(0,-12,d),seg=14,s2=6); P.ball(f(.036,.01,-.205),.046,wh,seg=14)
    def gun(P,f,d): P.tube([f(0,0,0),f(.06,-.02,-.05),f(.14,.01,-.04)],[.052,.045,.038],rd,seg=12,sub=4); P.ball(f(.18,.015,-.03),.046,wh,seg=14); P.box(f(.09,.03,-.005),(.2,.04,.075),wd,(0,8,d),bev=.018); P.box(f(.27,.03,.012),(.26,.038,.045),wd,(0,0,d),bev=.014); P.cyl(f(.36,.03,.035),.02,.4,st,(0,90,d),seg=14,bev=.004); P.cyl(f(.57,.03,.035),.03,.05,br,(0,90,d),seg=14,bev=.008); [P.torus(f(x,.03,.02),.032,.009,br,(0,90,d),seg=14,s2=6) for x in(.26,.38)]
    def x2(P,f,d): P.torus(f(-.01,0,.99),.183,.016,gem,seg=28,s2=7); P.ball(f(.165,-.06,.455),(.014,.028,.028),br,(0,0,d),seg=12); P.ball(f(.178,-.06,.455),.012,gem,seg=8); [P.tube([f(.05,.15,.51),f(.13,.11,.44-.02*k),f(.165,.03,.47)],.009,br,seg=6,sub=5) for k in range(2)]
    def x3(P,f,d): P.cyl(f(.36,.03,.078),.02,.4,br,(0,90,d),seg=14,bev=.004); P.cyl(f(.57,.03,.078),.03,.05,br,(0,90,d),seg=14,bev=.008)
    def key(P,o): P.cyl((o-.05,0,0),.017,.12,br,(0,90,0),seg=10); [P.torus((o-.12,q*.06,0),.045,.016,br,(0,90,0),seg=18,s2=7) for q in(1,-1)]; P.ball((o-.12,0,0),.024,br,seg=9)
    F=lambda n:Part(n,(0,0,0)); O=(0,0,.29)
    P=F('sold'); base(P); f=mv(-90,O); body(P,f,-90); [leg(P,mv(-90,(s*.085,0,O[2]+.25)),-90) for s in(1,-1)]; arm(P,mv(-90,(.175,0,O[2]+.5)),-90); gun(P,mv(-90,(-.175,0,O[2]+.5)),-90)
    P=F('sold2'); x2(P,mv(-90,O),-90); P=F('sold3'); x3(P,mv(-90,(-.175,0,O[2]+.5)),-90)
    I=lambda x,y,z:(x,y,z); P=F('sl_base'); base(P); P=F('ts_body'); body(P,I,0); P=F('ts_leg'); leg(P,I,0)
    P=F('ts_arm'); arm(P,lambda x,y,z:(x,-y,z),0); P=F('ts_gun'); gun(P,I,0); P=F('ts_x2'); x2(P,I,0); P=F('ts_x3'); x3(P,I,0); P=F('ts_key'); key(P,0)
    # снегирь-шарик: круглый, большие глаза, гладкие крылышки, новогодний колпак
    bs=mat('#5f78a4',0,0,'cloth',light='#a8c0e8',dark='#34436a'); cap=mat('#1a1926',0,0,'cloth',light='#4a4a70'); brs=mat('#ee4a34',0,.1,'cloth',light='#ff9a70',dark='#a01c14'); wt=mat('#f4f0e8',0,0,'cloth',light='#ffffff'); bk2=mat('#4a4456',0,0,'paint',light='#8a849a')
    P=F('sn_body'); P.ball((0,0,0),(.25,.225,.23),bs,seg=30); P.ball((.055,0,-.025),(.22,.21,.205),brs,seg=30); P.ball((-.17,0,-.05),(.13,.13,.1),wt,seg=18); P.ball((.1,0,.17),(.185,.18,.165),cap,seg=30); [P.ball((.15,s*.085,.085),(.105,.09,.075),brs,seg=18) for s in(1,-1)]
    [P.ball((.235,s*.088,.2),(.036,.045,.055),wt,(0,0,s*22),seg=18) for s in(1,-1)]; [P.ball((.256,s*.09,.2),(.026,.032,.042),eye,(0,0,s*22),seg=16) for s in(1,-1)]; [P.ball((.277,s*.084,.22),.012,gl,seg=8) for s in(1,-1)]; P.lathe((.262,0,.142),[(.04,0),(.034,.03),(.014,.075),(0,.085)],yb,(0,96,0),seg=16)
    P.ball((-.3,0,.02),(.16,.085,.026),cap,(0,12,0),seg=18); [P.ball((-.3,s*.05,.01),(.15,.045,.022),cap,(0,12,-s*14),seg=14) for s in(1,-1)]
    P.torus((.06,0,.295),.115,.034,wt,(0,-14,0),seg=26,s2=10,jit=.004,js=3); P.tube([(.055,0,.3),(.02,0,.4),(-.06,0,.45),(-.14,0,.42)],[.108,.075,.045,.022],hr,seg=16,sub=6); P.ball((-.155,0,.41),.04,wt,seg=14,jit=.004)
    [P.tube([(-.02,s*.07,-.2),(-.02,s*.075,-.255)],.014,yb,seg=7,sub=2) for s in(1,-1)]; [P.ball((.01,s*.078,-.262),(.045,.028,.012),yb,seg=12) for s in(1,-1)]
    for n,s in(('sn_krL',-1),('sn_krR',1)):
        P=F(n); P.ball((-.03,s*.13,0),(.105,.17,.03),bs,(0,0,s*14),seg=22); P.ball((-.065,s*.215,-.006),(.08,.115,.026),cap,(0,0,s*24),seg=20); P.ball((-.045,s*.165,.02),(.07,.026,.014),wt,(0,0,s*18),seg=14)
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
    THUMB[0]={'sold':['sold']}
    build('pet12',2048,preview=False,ang=46)
main()
