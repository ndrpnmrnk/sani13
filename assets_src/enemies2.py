import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
from heroes import leg,arm
import enemies,train2
def wolf():
    reset(); ir=mat('#5c5a66',1,0,'rust',k=.7); dk=mat('#2a2830',1); br=mat('#b9822f',1); fr=mat('#3a3440',0,0,'fur',light='#7f7690'); gl=mat('#5ad8ff',0,1); st=mat('#c9d2e2',1); fl=mat('#a81220',0,0,'flesh')
    T=Part('torso',(0,0,.75)); T.ball((.35,0,.85),(.5,.34,.36),ir,seg=18); T.ball((-.35,0,.8),(.42,.27,.28),fr,seg=16,jit=.03,js=6); [T.torus((x,0,.83),.335-.05*abs(x),.03,br,(0,90,0),seg=20,s2=6) for x in(.5,.2,-.1)]
    for i in range(9): x=.75-i*.17; T.lathe((x,0,1.1-.05*abs(i-3)),[(.07,0),(.03,.12),(0,.24)],fr,(0,-34,0),seg=6)
    T.tube([(-.7,0,.88),(-1.0,0,1.05),(-1.25,0,.95),(-1.4,0,1.1)],[.07,.06,.045,.01],dk,seg=8); [T.ball((x,.27*s,.95),.03,br,seg=6) for x in(.6,.35,.1) for s in(1,-1)]; T.cyl((.1,0,1.15),.1,.14,br,seg=12); T.stump((.78,0,.95),.17,(0,70,0))
    H=Part('head',(.8,0,1.0)); H.tube([(.7,0,.98),(.95,0,1.12)],[.2,.2],fr,seg=12,jit=.02); H.ball((1.05,0,1.16),(.25,.2,.19),ir,seg=16); H.box((1.36,0,1.14),(.42,.2,.13),ir,bev=.04); H.box((1.32,0,1.0),(.36,.17,.07),dk,(0,12,0),bev=.02); [H.lathe((1.2+i*.08,.085*s,1.085),[(.02,0),(0,-.09)],st,seg=5) for i in range(5) for s in(1,-1)]; [H.ball((1.2,.13*s,1.24),.045,gl,seg=9) for s in(1,-1)]; [H.lathe((.95,.13*s,1.28),[(.08,0),(.05,.14),(0,.28)],dk,(-14*s,-14,0),seg=6) for s in(1,-1)]; H.ball((1.58,0,1.17),.05,dk,seg=8); H.stump((.72,0,.98),.14,(0,-110,0))
    for n,x in(('legF',.5),('legB',-.5)):
        for s in(1,-1): P=Part(n+('L' if s>0 else 'R'),(x,.24*s,.72)); P.ball((x,.25*s,.7),(.15,.1,.2),ir,seg=10); P.cyl((x+.05,.26*s,.42),.045,.4,dk,(0,-14,0),seg=8); P.ball((x+.1,.26*s,.27),.065,br,seg=8); P.cyl((x+.04,.26*s,.14),.04,.28,ir,(0,16,0),seg=8); P.ball((x+.05,.26*s,.05),(.1,.07,.05),dk,seg=8); P.stump((x,.22*s,.74),.09,(90*s,0,0))
    build('wolf',512,1.15,dec=.6)
def sled():
    reset(); red=mat('#8f1f2a',0,0,'rust',k=.6); br=mat('#c08a34',1); ir=mat('#3b3a44',1,0,'rust'); st=mat('#8b93a3',1); gl=mat('#ff7a1f',0,1,light='#ffd977'); wd=mat('#5b3520',0,0,'wood'); wn=mat('#ffd98a',0,1); blk=mat('#17151a')
    T=Part('torso',(0,0,.4)); 
    for s in(1,-1): T.tube([(-1.5,.55*s,.2),(-1,.55*s,.08),(1.0,.55*s,.08),(1.6,.55*s,.3),(1.75,.55*s,.75),(1.45,.55*s,.85)],[.05,.07,.07,.06,.05,.02],br,seg=8,sub=5); [T.tube([(x,.4*s,.5),(x+.05,.54*s,.12)],.04,ir,seg=6,sub=1) for x in(-.9,0,.9)]
    T.box((0,0,.52),(2.6,.95,.22),red,bev=.08); T.lathe((1.1,0,.6),[(.0,-.12),(.45,-.1),(.5,.1),(.3,.36),(0,.42)],red,seg=18,sc=(1.4,.9,1)); T.box((-.25,0,.75),(1.0,.55,.22),wd,bev=.08); T.box((.55,0,.95),(.1,.7,.4),br,(0,-20,0),bev=.03); T.tube([(.5,.35,1.1),(.42,0,1.18),(.5,-.35,1.1)],.035,ir,seg=6)
    T.cyl((-1.15,0,.95),.32,1.1,ir,(0,90,0),seg=20,bev=.05); [T.torus((x,0,.95),.33,.035,br,(0,90,0),seg=20) for x in(-1.55,-1.15,-.75)]; T.lathe((-1.7,0,.95),[(.24,0),(.36,-.32),(.32,-.32),(0,-.05)],ir,(0,90,0),seg=18); T.cyl((-1.74,0,.95),.22,.06,gl,(0,90,0),seg=16); [T.cyl((1.72,.22*s,.72),.12,.1,wn,(0,90,0),seg=14) for s in(1,-1)]; T.lathe((1.75,0,.5),[(.12,0),(.05,.3),(0,.5)],st,(0,90,0),seg=8)
    build('sled',512,1.1,dec=.7)
def jack():
    reset(); bx=mat('#23595c',0,0,'rust',k=.7,light='#5fa8a6'); br=mat('#c9963a',1); red=mat('#a3172b',0,0,'cloth'); yl=mat('#d8a840',0,0,'cloth'); sk=mat('#e8dcc8'); gl=mat('#ff5a2a',0,1); blk=mat('#17151a'); st=mat('#8b93a3',1); fl=mat('#a81220',0,0,'flesh')
    B=Part('base',(0,0,0)); B.box((0,0,.42),(.95,.95,.8),bx,bev=.05); [B.box((.44*a,.44*b,.42),(.14,.14,.88),br,bev=.03) for a in(1,-1) for b in(1,-1)]; [B.box((0,0,z),(1.02,1.02,.1),br,bev=.03) for z in(.06,.8)]; B.box((-.05,0,.84),(.7,.7,.05),blk,bev=.01); [B.box((.49,0,.42),(.03,.34,.34),br,(45,0,0),bev=.01)]; B.tube([(0,.5,.45),(0,.68,.45),(.18,.7,.45)],.035,st,seg=6); B.ball((.22,.7,.45),.06,red,seg=8); B.box((-.58,0,.95),(.7,.9,.07),bx,(0,-58,0),bev=.02)
    T=Part('torso',(0,0,.8)); [T.torus((0,0,.9+i*.13),.2-.008*i,.035,st,(6*(-1)**i,0,0),seg=16,s2=6) for i in range(6)]; T.lathe((0,0,1.6),[(0,0),(.3,.02),(.36,.2),(.24,.46),(0,.5)],red,seg=18); [T.lathe((.34*math.cos(a),.34*math.sin(a),1.72),[(.1,.1),(.05,-.05),(0,-.18)],yl if k%2 else red,seg=6) for k,a in enumerate([i*math.pi/4 for i in range(8)])]; T.stump((0,0,2.08),.12)
    H=Part('head',(0,0,2.08)); H.ball((.02,0,2.34),(.29,.27,.28),sk,seg=18); H.ball((.31,0,2.32),.075,red,seg=10); [H.ball((.24,.11*s,2.42),.055,gl,seg=9) for s in(1,-1)]; H.tube([(.2,-.17,2.24),(.29,0,2.16),(.2,.17,2.24)],[.02,.05,.02],blk,seg=6); [H.lathe((.275,-.09+i*.036,2.2),[(.016,0),(0,-.06)],sk,seg=5) for i in range(6)]
    for s,c in((1,red),(-1,yl)): H.tube([(0,.1*s,2.55),(-.06,.34*s,2.76),(-.02,.6*s,2.62),(0,.68*s,2.42)],[.16,.13,.075,.02],c,seg=9); H.ball((0,.69*s,2.38),.055,br,seg=8)
    H.tube([(-.05,0,2.58),(-.22,0,2.8),(-.44,0,2.74)],[.14,.1,.02],bx,seg=8); H.ball((-.47,0,2.72),.055,br,seg=8); H.stump((0,0,2.08),.11,(180,0,0))
    for s in(1,-1): A=Part('armL' if s>0 else 'armR',(0,.3*s,1.85)); A.tube([(0,.28*s,1.85),(.2,.5*s,1.8),(.52,.42*s,1.66)],[.1,.09,.07],red if s>0 else yl,seg=9); A.ball((.56,.4*s,1.64),(.1,.09,.08),sk,seg=9); [A.tube([(.6,(.4+k*.05)*s,1.64),(.74,(.38+k*.07)*s,1.58)],[.028,.004],st,seg=5,sub=2) for k in(-1,0,1)]; A.stump((0,.26*s,1.85),.08,(90*s,0,0))
    build('jack',512,.95,dec=.6)
def treem():
    reset(); g1=mat('#1c3f30',0,0,'fur',light='#5f9a62'); wd=mat('#3a2a24',0,0,'wood'); fl=mat('#a81220',0,0,'flesh'); th=mat('#e8dcb8'); gl=mat('#ffd83d',0,1); sn=mat('#c9d6e8',0,0,'snow',light='#ffffff'); red=mat('#c21f2f',0,.5); br=mat('#d8a840',.4,.3)
    T=Part('torso',(0,0,.5))
    for k,(z,r,n) in enumerate(((.7,.95,13),(1.2,.8,11),(1.7,.6,9),(2.2,.4,7),(2.6,.22,5))):
        T.lathe((0,0,z),[(0,.6),(r*.35,.34),(r*.8,0),(0,.02)],g1,seg=n*2,jit=.04)
        for i in range(n): a=2*math.pi*(i+.5*(k%2))/n; ca,sa=math.cos(a),math.sin(a); T.tube([(.2*r*ca,.2*r*sa,z+.32),(.7*r*ca,.7*r*sa,z+.1),(1.1*r*ca,1.1*r*sa,z-.12)],[.13*r+.05,.14*r+.04,.01],g1,seg=6,sub=2); (i%3==0) and T.ball((.9*r*ca,.9*r*sa,z-.02),.07,red if k%2 else br,seg=8); (i%3==1) and T.ball((.75*r*ca,.75*r*sa,z+.13),(.15,.1,.05),sn,seg=7)
    T.ball((.62,0,1.15),(.28,.42,.32),fl,seg=14,jit=.03); [T.lathe((.8,-.3+i*.1,1.38-.05*abs(i-3)),[(.05,0),(.02,-.12),(0,-.22)],th,seg=6) for i in range(7)]; [T.lathe((.82,-.25+i*.1,.92),[(.05,0),(.02,.1),(0,.18)],th,seg=6) for i in range(6)]; [T.ball((.55,.22*s,1.78),(.08,.11,.09),gl,seg=10) for s in(1,-1)]
    for s in(1,-1):
        P=Part('legL' if s>0 else 'legR',(0,.25*s,.6)); P.tube([(0,.22*s,.7),(.15,.35*s,.4),(.05,.42*s,.08)],[.17,.13,.1],wd,seg=8,jit=.02,js=8); [P.tube([(.05,.42*s,.1),(.05+.35*math.cos(a),.42*s+.35*math.sin(a),.03)],[.08,.012],wd,seg=6,sub=2) for a in(0,1.2,-1.2,2.6)]
        A=Part('armL' if s>0 else 'armR',(0,.6*s,1.4)); A.tube([(0,.55*s,1.4),(.35,.95*s,1.35),(.85,.7*s,1.2)],[.12,.1,.07],wd,seg=8,jit=.02,js=8); [A.tube([(.83,.7*s,1.2),(1.1+.05*k,(.6+k*.16)*s,1.18),(1.3,(.5+k*.2)*s,1.05)],[.05,.035,.005],wd,seg=6,sub=2) for k in(-1,0,1)]; [A.tube([(.3+.2*k,.9*s,1.35),(.3+.2*k,1.2*s,1.15)],[.12,.015],g1,seg=5,sub=2) for k in range(3)]; A.stump((0,.5*s,1.4),.1,(90*s,0,0))
    H=Part('head',(0,0,2.75)); [H.tube([(0,0,3.05),(0,(.3 if i%2==0 else .16)*math.cos(i*math.pi/4),3.05+(.3 if i%2==0 else .16)*math.sin(i*math.pi/4))],[.06,.006],br,seg=5,sub=1) for i in range(8)]; H.tube([(0,0,2.75),(0,0,3.05)],.05,wd,seg=6)
    build('treem',512,1.0,dec=.45)
def frost():
    reset(); ice=mat('#6fb6d8',.1,.12,light='#e8faff',dark='#2a5a86'); ir=mat('#4a5068',1,0,'rust'); br=mat('#a8b2c4',1); gl=mat('#7fe8ff',0,1); blk=mat('#1a1c26'); fr=mat('#c9d2e2',0,0,'fur')
    for s in(1,-1): leg(s,ir,blk,blk,fr,.17)
    T=Part('torso',(0,0,.85)); T.box((0,0,1.18),(.62,.95,.75),ir,bev=.12,seg=3,taper=1.12); T.box((.3,0,1.22),(.16,.7,.55),ice,(0,-6,0),bev=.05,jit=.02); T.cyl((.36,0,1.2),.13,.08,gl,(0,90,0),seg=14); T.torus((.36,0,1.2),.16,.03,br,(0,90,0)); T.tufts((0,0,1.55),.36,fr,14,.12,(.9,1.3,1))
    for s in(1,-1): [T.lathe((-.05+.12*k,.58*s,1.5),[(.12,0),(.05,.22),(0,.42-.08*k)],ice,(-26*s,(k-1)*16,0),seg=6) for k in range(3)]
    H=Part('head',(0,0,1.6)); H.box((.02,0,1.8),(.4,.4,.38),ir,bev=.1,seg=3); H.box((.2,0,1.83),(.08,.34,.08),gl,bev=.02); [H.lathe((-.04,(k-2)*.09,1.96),[(.06,0),(.03,.16),(0,.34-.06*abs(k-2))],ice,(( k-2)*-9,-10,0),seg=6) for k in range(5)]; H.tufts((.16,0,1.65),.1,fr,7,.08); H.stump((0,0,1.6),.12,(180,0,0))
    arm(1,ir,blk,.16,fr,sh=.56); arm(-1,ir,blk,.16,fr,sh=.56)
    W=Part('weapon',(.62,-.2,1.08)); W.tube([(.3,-.5,1.05),(.62,-.2,1.08),(1.15,.32,1.12)],.04,mat('#5b3f2c',0,0,'wood'),seg=8); W.tube([(1.45,-.05,1.0),(1.25,.2,1.16),(1.08,.45,1.12),(.88,.72,.98)],[.01,.075,.075,.01],ice,seg=7)
    S=Part('shield',(.75,.25,1.1)); S.plate([(-.6,-.55),(.6,-.55),(.72,0),(.5,.62),(0,.85),(-.5,.62),(-.72,0)],-.05,.12,ice,(.86,.2,1.1),(90,0,90),.04); S.torus((.94,.2,1.1),.26,.035,br,(0,90,0)); S.ball((.96,.2,1.1),.09,gl,seg=9)
    build('frost',512,1.1,dec=.5)
def stag():
    RC.update({'#4b3326':('#2f3f38','#7f9a86'),'#8f1f2a':'#23404a','#5d5450':'#4a4e48','#ff3b1f':'#8dff5c'})
    def ex(P):
        H,T=P['head'],P['torso']; bn=mat('#a08a68',0,0,'wood',light='#e6d6ae'); gl=mat('#8dff5c',0,1); g=mat('#1c4030',0,0,'fur',light='#5f9a62')
        for s in(1,-1):
            pts=[(1.1,.12*s,2.0),(.8,.6*s,2.5),(.9,1.1*s,2.9),(1.4,1.4*s,3.1)]; H.tube(pts,[.09,.085,.07,.015],bn,seg=8); [H.tube([p,tuple((p[i]+e[i])/2 for i in range(3)),e],[.065,.05,.008],bn,seg=6,sub=3) for p,e in((pts[1],(1.3,.7*s,2.9)),(pts[1],(.4,.8*s,2.9)),(pts[2],(1.35,.95*s,3.35)),(pts[2],(.5,1.5*s,3.2)))]; [H.ball((x,y*s,z),.07,gl,seg=8) for x,y,z in((1.3,.7,2.8),(.45,.82,2.82),(.6,1.4,3.05))]; [H.tube([(.85+.1*k,(.7+.15*k)*s,2.6+.1*k),(.8+.1*k,(.75+.15*k)*s,2.2)],[.05,.01],g,seg=5,sub=2) for k in range(4)]
        T.tufts((.2,0,1.5),.4,g,14,.16,(1.6,.9,1),rows=2); [T.lathe((x,0,1.5),[(.1,0),(.04,.3),(0,.5)],bn,seg=7) for x in(-.7,-.4,.55)]
    EXTRA['stag']=ex; o=enemies.build
    def b(n,r,s,dec=0): o('stag',1024,2.3,dec=.85)
    enemies.build=b; enemies.deer(); enemies.build=o; RC.clear()
def rival():
    reset(); CALM[0]=.5; keep=train2.pal; train2.pal=lambda v:('#16161f','#4a4a60','#6f8f7a'); o=train2.build
    def ex(P):
        B=P['body']; bn=mat('#d9d2b8',light='#fffbe6'); gl=mat('#8dff5c',0,1); ir=mat('#2a2830',1,0,'rust'); st=mat('#6b7080',1)
        B.ball((6.6,0,2.45),(1.1,1.15,1.15),bn,seg=26,jit=.05,js=2); B.box((7.2,0,1.5),(1.0,1.2,.55),bn,bev=.16,seg=3); [B.ball((7.45,.45*s,2.55),(.25,.3,.32),mat('#0c0a12'),seg=12) for s in(1,-1)]; [B.ball((7.55,.45*s,2.55),.17,gl,seg=10) for s in(1,-1)]; [B.box((7.72,-.45+i*.18,1.75),(.1,.13,.3),bn,bev=.03) for i in range(6)]; [B.box((7.74,-.45+i*.18,1.4),(.1,.13,.26),bn,bev=.03) for i in range(6)]; [B.tube([(6.3,.7*s,3.3),(5.9,1.6*s,4.2),(6.6,2.3*s,4.6),(7.3,2.2*s,4.3)],[.26,.22,.14,.02],mat('#a08a68',0,0,'wood'),seg=9) for s in(1,-1)]; [B.torus((x,0,2.15),1.4,.05,gl,(0,90,0),seg=30) for x in(1.6,3.8)]
    EXTRA['rival']=ex
    def b(n,r,preview=True): o('rival',1536,preview=True)
    train2.build=b; train2.loco(0,'rival'); train2.build=o; train2.pal=keep
def rpod():
    reset(); ir=mat('#2a2830',1,0,'rust'); st=mat('#6b7080',1); gl=mat('#8dff5c',0,1); br=mat('#6f8f7a',1); bn=mat('#d9d2b8')
    B=Part('base',(0,0,0)); B.cyl((0,0,.3),.9,.6,ir,seg=24,bev=.08); B.torus((0,0,.6),.8,.07,br,seg=26); [B.ball((.8*math.cos(a),.8*math.sin(a),.35),.07,br,seg=7) for a in [k*math.pi/4 for k in range(8)]]
    T=Part('torso',(0,0,.7)); T.ball((0,0,.95),(.72,.72,.55),ir,seg=22); T.torus((0,0,.95),.72,.05,br,seg=26); [T.cyl((1.0,.22*s,1.0),.11,1.5,st,(0,90,0),seg=12) for s in(1,-1)]; [T.torus((1.7,.22*s,1.0),.13,.035,br,(0,90,0),seg=12) for s in(1,-1)]; T.ball((.45,0,1.3),(.28,.3,.26),bn,seg=14); [T.ball((.66,.1*s,1.34),.07,gl,seg=8) for s in(1,-1)]
    build('rpod',512,1.15,dec=.8)
def gore2():
    reset(); red=mat('#a81f3f',0,0,'paint',light='#ff7a9c'); bl=mat('#2f4f86',0,0,'paint',light='#7fa8e0'); wd=mat('#c79b6a',0,0,'wood'); br=mat('#c08a34',1); lw=mat('#6b4022',0,0,'wood',light='#b07a45')
    P=Part('shellB',(0,0,0)); P.lathe((0,0,-.3),[(0,0),(.4,0),(.55,.12),(.64,.42),(.62,.66),(.54,.62),(.52,.4),(.36,.12),(0,.1)],red,seg=26); P.torus((0,0,.35),.6,.035,br,seg=26); P.lathe((0,0,-.3),[(.5,.55),(.3,.2),(0,.18)],wd,seg=20)
    P=Part('shellT',(0,0,0)); P.lathe((0,0,-.3),[(.62,0),(.56,.26),(.42,.55),(.34,.75),(.36,1.0),(.2,1.22),(0,1.28)],bl,seg=26); P.lathe((0,0,-.28),[(.55,0),(.3,.5),(0,.6)],wd,seg=20)
    P=Part('plank',(0,0,0)); P.box((0,0,0),(1.0,.2,.07),lw,bev=.015); P=Part('plank2',(0,0,0)); P.box((0,0,0),(.55,.16,.06),lw,(0,0,8),bev=.015); P.tube([(.24,0,0),(.42,.05,.02)],[.06,.005],lw,seg=5,sub=1)
    c=mat('#26232c',0,0,'rust'); g=mat('#ff7a1f',0,1); P=Part('coal',(0,0,0)); [P.box((x,y,z),(q*1.2,q,q),c,(x*300,y*200,z*300),bev=.05) for x,y,z,q in((0,0,.12,.26),(.17,.08,.1,.2),(-.16,.05,.1,.2),(.02,-.17,.1,.2),(.03,.04,.27,.18))]; P.ball((.06,-.05,.22),.07,g,seg=7)
    P=Part('nut',(0,0,0)); P.cyl((0,0,0),.2,.1,br,seg=6,bev=.02); P.cyl((0,0,0),.1,.11,mat('#1a1418'),seg=12)
    build('gore2',512,dec=.8)
F=dict(wolf=wolf,sled=sled,jack=jack,treem=treem,frost=frost,stag=stag,rival=rival,rpod=rpod,gore2=gore2)
if __name__=='__main__':
    for k in (sys.argv[1:] or F): F[k]()
