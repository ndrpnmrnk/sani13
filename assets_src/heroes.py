import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
SUF=['']
BR='#b9822f'; BRD='#7d5420'; SK='#c98f6c'
def leg(side,cl,boot,sole='#1c1518',cuff=None,w=.17):
    y=.2*side; P=Part('legL' if side>0 else 'legR',(0,y,.82))
    P.tube([(0,y,.84),(.03,y,.5),(0,y,.2)],[w*1.05,w*.95,w*.72],cl,seg=10)
    P.tube([(0,y,.36),(0,y,.14)],[w*.98,w*.85],boot,seg=10); P.ball((.1,y,.1),(.27,w*.86,.12),boot,seg=12); P.box((.09,y,.025),(.5,w*1.7,.05),sole,bev=.02)
    if cuff: P.torus((0,y,.37),w*.92,.055,cuff,seg=12,s2=6,jit=.02,js=9)
    P.stump((0,y,.86),w*.8); return P
def arm(side,sl,hand,r=.15,cuff=None,sh=.5,z=1.34,hx=.62,hy=.2,hz=1.08,glove=True):
    y=sh*side; P=Part('armL' if side>0 else 'armR',(0,y,z))
    el=(.2,y*1.22,z-.22); h=(hx,hy*side,hz); m=tuple(el[i]*.35+h[i]*.65 for i in range(3))
    P.tube([(0,y*.96,z),el,m],[r*1.15,r*1.02,r*.86],sl,seg=11); P.ball((0,y,z+.01),(r*1.25,r*1.2,r*1.15),sl,seg=12)
    P.tube([m,h],[r*.6,r*.55],hand,seg=9); P.ball(h,(r*.82,r*.72,r*.62),hand,seg=10)
    for i in range(3): P.ball((h[0]+.07,h[1]+(i-1)*.055,h[2]-.02),(.06,.034,.05),hand,seg=7)
    if cuff: P.ball(m,(r*1.05,r*1.05,r*.95),cuff,seg=10,jit=.03,js=10)
    P.stump((0,y*.86,z),r*.9,(90*side,0,0)); return P,h,el,m
def klaus():
    reset(); coat=mat('#7a1420',0,0,'cloth'); cd=mat('#4a0c16',0,0,'cloth'); fur=mat('#e6dccb',0,0,'fur',edge=.2,dark='#7d7488'); beard=mat('#d9d2c6',0,0,'fur',edge=.3,dark='#6b6478',light='#fffaf0')
    blk=mat('#221a20'); br=mat(BR,1); brd=mat(BRD,1,0,'rust'); sk=mat(SK); gun=mat('#5a5f6b',1)
    leg(1,mat('#2b2230',0,0,'cloth'),blk,blk,fur); leg(-1,mat('#2b2230',0,0,'cloth'),blk,blk,fur)
    T=Part('torso',(0,0,.85))
    T.lathe((0,0,.6),[(.0,0),(.46,0),(.5,.06),(.42,.36),(.47,.62),(.4,.82),(.2,.93),(0,.95)],coat,sc=(.88,1.12,1),seg=26,jit=.02)
    T.tufts((0,0,.64),.47,fur,20,.095,(.9,1.13,1)); T.torus((0,0,.94),.43,.05,blk,sc=(.9,1.13,1.4)); T.box((.4,0,.94),(.07,.2,.15),br)
    for s in (1,-1): T.box((.3,.15*s,1.28),(.09,.2,.42),cd,(0,-18,14*s),bev=.03)   # lapels
    T.box((.36,0,1.2),(.08,.1,.4),mat('#e8dcc0',0,0,'cloth'),(0,-18,0)); T.box((.4,0,1.2),(.05,.07,.34),mat('#1c1a26'),(0,-18,0))
    T.tufts((-.02,0,1.47),.31,fur,15,.12,(.95,1.25,1),rows=2)
    for i in range(3): T.ball((.385,-.17,1.02+i*.11),.026,br,seg=7)
    T.tube([(-.3,.35,1.5),(.05,.1,1.42),(.38,-.25,1.0)],[.04,.04,.04],brd,seg=6)
    H=Part('head',(0,0,1.5)); H.ball((.03,0,1.68),(.235,.22,.24),sk); H.ball((.25,0,1.68),(.07,.06,.06),mat('#b5604c'),seg=9)
    for a,l,z in ((0,.33,1.56),(26,.29,1.57),(-26,.29,1.57),(52,.23,1.6),(-52,.23,1.6)):
        ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a)); H.tube([(.12*ca,.12*sa,z+.04),(.27*ca,.24*sa,z-.03),((.12+l)*ca,(.1+l*.75)*sa,z-.17)],[.115,.12,.03],beard,seg=8,jit=.02,js=12)
    for s in (1,-1): H.tube([(.25,.03*s,1.63),(.32,.13*s,1.62),(.27,.23*s,1.68)],[.05,.05,.012],beard,seg=7)
    # fedora : wide brim dipped + pinched crown + fur band
    H.lathe((0,0,1.79),[(.2,.0),(.4,-.015),(.45,.015),(.41,.035),(.24,.045),(.2,.05)],coat,(0,6,0),seg=30,sc=(1.12,1,1),jit=.015)
    H.tufts((0,0,1.845),.235,fur,17,.058,(1.1,1,1),z=.8); H.box((.0,0,1.96),(.42,.36,.24),coat,(0,4,0),bev=.1,seg=3,taper=.8); H.tube([(-.16,0,2.09),(.17,0,2.07)],[.05,.035],cd,seg=8,flat=.5)
    H.ball((-.1,-.25,1.88),(.1,.03,.1),br,seg=9); H.stump((0,0,1.49),.13,(180,0,0))
    arm(1,coat,mat('#1f1a1f'),.165,fur)
    # brass mechanical right arm
    A=Part('armR',(0,-.5,1.34)); A.ball((0,-.5,1.36),(.24,.22,.2),br,seg=16); A.torus((0,-.5,1.4),.15,.028,brd); A.cyl((0,-.5,1.54),.07,.1,brd,seg=8)
    A.tube([(0,-.52,1.33),(.2,-.62,1.12)],[.1,.09],gun,seg=9); A.ball((.2,-.62,1.12),.135,br,seg=12); A.cyl((.2,-.62,1.12),.07,.32,brd,(90,0,0),seg=8)
    A.tube([(.2,-.62,1.12),(.42,-.42,1.1),(.6,-.24,1.08)],[.11,.15,.12],br,seg=12); A.torus((.4,-.43,1.1),.15,.022,brd,(0,75,42))
    A.tube([(.05,-.66,1.32),(.25,-.74,1.24),(.42,-.52,1.2)],.026,mat('#8f3a1e',1),seg=6)
    A.ball((.64,-.2,1.08),(.12,.11,.09),gun,seg=10)
    for i in range(3): A.box((.72,-.25+i*.06,1.07),(.1,.045,.07),br,bev=.012)
    A.stump((0,-.42,1.34),.13,(-90,0,0))
    W=Part('weapon',(.62,-.2,1.08)); wd=mat('#5b3520',0,0,'wood')
    W.tube([(.35,-.5,1.06),(.62,-.2,1.08),(1.0,.22,1.1),(1.18,.42,1.1)],[.04,.036,.036,.042],wd,seg=8)
    ax=[(-.1,-.09),(.1,-.09),(.16,-.3),(.34,-.44),(.0,-.5),(-.34,-.44),(-.16,-.3)]
    st=mat('#8b93a3',1,light='#e8eefc'); W.plate([(x,-y) for x,y in ax],-.025,.05,st,(1.12,.34,1.1),(90,0,48),.012) if 0 else None
    W.plate([(x,y) for x,y in ax],-.03,.06,st,(1.12,.36,1.1),(0,0,48),.014); W.plate([(-.07,.05),(.07,.05),(.03,.24),(-.03,.24)],-.03,.06,st,(1.12,.36,1.1),(0,0,48),.01)
    W.box((1.12,.36,1.1),(.17,.2,.13),br,(0,0,48)); W.torus((.75,-.05,1.09),.045,.016,brd,(0,90,48),seg=10,s2=6)
    build('klaus'+SUF[0],1536)
def sneg():
    reset(); ice=mat('#7fb4cf',0,0,'cloth',light='#d9f4ff'); icd=mat('#2f5f86',0,0,'cloth'); fur=mat('#eef2f6',0,0,'fur',edge=.2,dark='#8496b8'); hair=mat('#e8d9a6',0,0,'fur',dark='#8c6a44',light='#fff6cf',k=.7)
    silv=mat('#b9c6d6',1,light='#ffffff'); gl=mat('#8fe9ff',0,1); blk=mat('#1d2030'); sk=mat('#e2b9a2'); red=mat('#a3172b'); wd=mat('#6b3a1f',0,0,'wood'); gun=mat('#3d4250',1)
    leg(1,icd,mat('#e4e9f0'),blk,fur,.14); leg(-1,icd,mat('#e4e9f0'),blk,fur,.14)
    T=Part('torso',(0,0,.85)); T.lathe((0,0,.5),[(0,0),(.5,0),(.53,.05),(.36,.42),(.28,.6),(.34,.82),(.28,.95),(.14,1.0),(0,1.0)],ice,sc=(.9,1,1),seg=28,jit=.015)
    for i in range(12): 
        a=i*30; ca,sa=math.cos(math.radians(a)),math.sin(math.radians(a)); T.tube([(.3*ca,.33*sa,1.02),(.43*ca,.47*sa,.72),(.49*ca,.54*sa,.54)],[.012,.022,.03],silv,seg=5,sub=3)
    T.tufts((0,0,.55),.5,fur,22,.075,(.9,1,1)); T.torus((0,0,1.08),.29,.035,silv,sc=(.92,1,1))
    # cape with fur trim
    T.lathe((-.03,0,1.2),[(.14,.34),(.36,.26),(.52,.1),(.57,-.06),(.54,-.08),(.4,.05)],icd,sc=(.86,1.05,1),seg=28,jit=.02); T.tufts((-.03,0,1.14),.55,fur,24,.075,(.86,1.05,1)); T.tufts((-.02,0,1.5),.2,fur,11,.095,(1,1.15,1))
    T.ball((.27,0,1.42),(.05,.075,.075),gl,seg=10); T.torus((.27,0,1.42),.075,.016,silv,(0,80,0),seg=12)
    H=Part('head',(0,0,1.5)); H.ball((.03,0,1.69),(.2,.185,.225),sk); H.ball((-.04,0,1.76),(.25,.235,.2),hair,jit=.02,js=8); H.ball((.2,0,1.6),(.035,.05,.022),red,seg=8)
    for s in (1,-1): H.tube([(.12,.14*s,1.86),(.17,.21*s,1.7),(.06,.2*s,1.55)],[.05,.065,.03],hair,seg=7)
    # braid down back
    pts=[(-.2,.02,1.7),(-.36,.05,1.52),(-.48,.1,1.28),(-.52,.17,1.0)]
    for i in range(9):
        t=i/8*(len(pts)-1); k=min(int(t),len(pts)-2); f=t-k; p=[pts[k][j]*(1-f)+pts[k+1][j]*f for j in range(3)]; H.ball((p[0],p[1]+(.03 if i%2 else -.03),p[2]),(.095-.004*i,.08-.004*i,.085),hair,rot=(0,40,20 if i%2 else -20),seg=9,jit=.012,js=14)
    H.ball((-.53,.18,.93),(.05,.05,.1),mat('#3aa0d8'),seg=8)
    # sunburst kokoshnik (art-deco), tilted back so it reads from above
    for i in range(11):
        a=math.radians(-75+15*i); L_=.40 if i%2==0 else .31; b=(.0+.02,0,1.86); d=(-.62,math.sin(a),math.cos(a)*.78)
        dv=Vector((-.55*math.cos(a)-.12,math.sin(a),.62*math.cos(a)+.12)).normalized(); p0=Vector(b)+dv*.12; p1=Vector(b)+dv*(.12+L_)
        H.tube([p0,(p0+p1)/2,p1],[.045,.058,.016],silv if i%2==0 else ice,seg=6,sub=3); 
        if i%2==0: H.ball(p1,.034,gl,seg=8)
    H.torus((0,0,1.85),.215,.034,silv,(0,-8,0),sc=(1.05,1,1)); H.ball((.215,0,1.9),(.04,.05,.06),gl,seg=9); H.stump((0,0,1.5),.1,(180,0,0))
    arm(1,ice,mat('#e8edf4'),.12,fur,sh=.4,z=1.32,hx=.78,hy=.02,hz=1.12); arm(-1,ice,mat('#e8edf4'),.12,fur,sh=.4,z=1.32,hx=.42,hy=.22,hz=1.08)
    W=Part('weapon',(.42,-.22,1.08)); W.box((.55,-.14,1.13),(.5,.1,.13),gun,(0,0,14)); W.cyl((.98,-.03,1.14),.034,.52,gun,(0,90,14),seg=10)
    for i in range(6): W.torus((.84+i*.055,-.068+i*.0137,1.14),.046,.012,silv,(0,90,14),seg=9,s2=5)
    W.cyl((1.26,.04,1.14),.05,.1,silv,(0,90,14),seg=10); W.cyl((.62,-.12,1.0),.17,.1,gun,(90,0,14),seg=18); W.cyl((.62,-.12,1.0),.12,.12,silv,(90,0,14),seg=14); W.cyl((.62,-.12,1.0),.05,.14,gl,(90,0,14),seg=9)
    W.box((.13,-.25,1.1),(.42,.08,.13),wd,(0,8,14),bev=.03); W.box((.84,-.07,1.07),(.18,.07,.09),wd,(0,0,14)); W.box((.6,-.128,1.21),(.3,.03,.03),silv,(0,0,14),bev=.008)
    build('sneg'+SUF[0],1536)
def nut():
    reset(); teal=mat('#1f5a5c',0,0,'rust',k=.7); gold=mat('#c08a34',1); goldd=mat('#80581f',1,0,'rust'); iron=mat('#5c5a5e',1,0,'rust'); red=mat('#9c2a22',0,0,'rust'); wh=mat('#ddd0b4'); blk=mat('#1b1a20'); gl=mat('#ffb347',0,1); pl=mat('#d8cdbb',0,0,'fur',dark='#7a6f7e')
    for s in (1,-1):
        y=.24*s; P=Part('legL' if s>0 else 'legR',(0,y,.8)); P.cyl((0,y,.62),.16,.3,wh,seg=14); P.ball((0,y,.46),.13,gold,seg=12); P.cyl((0,y,.28),.17,.32,blk,r2=.15,seg=14); P.box((.1,y,.08),(.5,.3,.15),blk,bev=.05); P.box((.31,y,.09),(.1,.31,.1),gold,bev=.03); P.cyl((0,y,.46),.05,.36,goldd,(90,0,0),seg=8); P.stump((0,y,.8),.14)
    T=Part('torso',(0,0,.85)); T.box((0,0,1.12),(.64,.86,.72),teal,bev=.14,seg=3,taper=1.12); T.box((.32,0,1.16),(.08,.5,.56),red,bev=.03)
    for i in range(4):
        for s in (1,-1): T.ball((.37,.18*s,.96+i*.13),.035,gold,seg=8)
        T.box((.37,0,.96+i*.13),(.03,.34,.035),gold,bev=.01)
    T.box((0,0,.83),(.68,.9,.12),blk,bev=.04); T.box((.35,0,.83),(.06,.2,.15),gold)
    for s in (1,-1):   # epaulettes with fringe
        T.lathe((0,.5*s,1.5),[(0,.05),(.2,.045),(.255,0),(.24,-.05),(0,-.05)],gold,seg=20)
        for i in range(12): a=2*math.pi*i/12; T.tube([(.22*math.cos(a),.5*s+.22*math.sin(a),1.48),(.27*math.cos(a),.5*s+.27*math.sin(a),1.36)],[.03,.022],goldd,seg=5,sub=2)
        T.torus((0,.5*s,1.54),.12,.018,red,seg=16,s2=6)
    # wind-up key on back
    T.cyl((-.46,0,1.2),.06,.34,goldd,(0,90,0),seg=10)
    for s in (1,-1): T.torus((-.68,.19*s,1.2),.15,.045,gold,(0,0,0),seg=18,s2=8)
    T.ball((-.65,0,1.2),(.08,.09,.08),gold,seg=10); T.cyl((-.3,.24,1.46),.05,.3,iron,(0,-18,0),seg=10); T.cyl((-.35,.24,1.61),.065,.05,gold,(0,-18,0),seg=10)
    T.box((-.36,0,1.2),(.07,.5,.4),iron,bev=.03)
    H=Part('head',(0,0,1.52)); H.box((.02,0,1.7),(.4,.4,.38),mat('#c79b72',0,0,'wood'),bev=.09,seg=3); H.box((.21,0,1.56),(.15,.26,.14),mat('#ab7c56',0,0,'wood'),bev=.03)
    for i in range(6): H.box((.262,-.085+i*.034,1.635),(.045,.028,.06),wh,bev=.006)
    for s in (1,-1): H.ball((.215,.095*s,1.77),(.03,.045,.045),gl,seg=9); H.tube([(.22,.02*s,1.68),(.29,.12*s,1.67),(.24,.24*s,1.75)],[.038,.036,.01],blk,seg=6); H.tufts((-.06,.18*s,1.62),.05,pl,6,.07)
    # tall shako
    H.lathe((0,0,1.86),[(0,0),(.27,0),(.28,.03),(.25,.07),(.27,.4),(.31,.46),(.31,.5),(.27,.52),(0,.5)],teal,seg=24); H.torus((0,0,1.93),.265,.028,gold); H.torus((0,0,2.33),.3,.028,gold)
    H.lathe((0,0,2.36),[(.0,.02),(.12,.03),(.15,0)],gold,seg=16)
    for i in range(8): a=math.pi*2*i/8; H.box((.2*math.cos(a),.2*math.sin(a),2.38),(.13,.028,.02),goldd,(0,0,math.degrees(a)),bev=.006)
    H.box((.29,0,2.13),(.05,.2,.2),gold,(0,0,0),bev=.02); H.ball((.32,0,2.13),.055,gl,seg=9); H.plate([(-.0,-.24),(.2,-.16),(.24,0),(.2,.16),(0,.24)],0,.03,blk,(.17,0,1.87),(0,12,0),.008)
    H.tube([(.24,0,2.36),(.3,.02,2.56),(.2,.03,2.7),(.05,.04,2.72)],[.05,.095,.1,.04],mat('#c8372c',0,0,'fur'),seg=9,jit=.03,js=11); H.stump((0,0,1.5),.13,(180,0,0))
    for s in (1,-1):   # piston fists
        y=.58*s; A=Part('armL' if s>0 else 'armR',(0,y*.9,1.34)); A.ball((0,y,1.32),.17,teal,seg=12); A.cyl((.12,y*1.06,1.2),.12,.3,teal,(0,125,0),seg=12); A.ball((.24,y*1.08,1.12),.13,gold,seg=12)
        A.cyl((.44,y*.98,1.1),.075,.42,iron,(0,90,-6*s),seg=10); A.cyl((.36,y*1.0,1.1),.12,.2,gold,(0,90,-6*s),seg=14); A.tube([(.2,y*1.25,1.2),(.4,y*1.24,1.24),(.58,y*1.05,1.18)],.026,mat('#9a4a24',1),seg=6)
        A.box((.74,y*.88,1.1),(.3,.32,.28),iron,(0,0,-6*s),bev=.07,seg=3); 
        for i in range(4): A.box((.91,y*.88+(-.115+i*.077),1.11),(.1,.068,.2),gold,bev=.018)
        A.cyl((.72,y*.88,1.26),.07,.06,gold,seg=10); A.stump((0,y*.8,1.32),.12,(90*s,0,0))
    build('nut'+SUF[0],1536)
def kramp():
    reset(); fur=mat('#2b2230',0,0,'fur',light='#6d5a7d',edge=.3); coat=mat('#4a2468',0,0,'cloth',light='#9a5cc4'); cd=mat('#2a1540',0,0,'cloth'); horn=mat('#a08a68',0,0,'wood',dark='#3a2a24',light='#e6d6ae',k=.6); br=mat(BR,1); iron=mat('#55525c',1,0,'rust'); sk=mat('#7a3d3a',0,0,'fur'); gl=mat('#c65cff',0,1); gr=mat('#8dff5c',0,1); wick=mat('#7a5630',0,0,'wood'); blk=mat('#17131a')
    for s in (1,-1):
        y=.21*s; P=Part('legL' if s>0 else 'legR',(0,y,.82)); P.tube([(0,y,.86),(.1,y,.58),(-.08,y,.32),(.0,y,.12)],[.19,.16,.1,.085],fur,seg=10,jit=.03,js=9); P.box((.06,y+.045,.06),(.24,.075,.12),blk,(0,0,8),bev=.03); P.box((.06,y-.045,.06),(.24,.075,.12),blk,(0,0,-8),bev=.03); P.tufts((-.02,y,.18),.09,fur,8,.055); P.stump((0,y,.88),.14)
    T=Part('torso',(0,0,.85)); T.lathe((0,0,.52),[(0,0),(.44,0),(.47,.05),(.37,.4),(.43,.72),(.38,.92),(.2,1.02),(0,1.04)],coat,sc=(.85,1.12,1),seg=26,jit=.03)
    for i in range(16): a=2*math.pi*i/16; T.tube([(.36*math.cos(a),.48*math.sin(a),.66),(.42*math.cos(a),.56*math.sin(a),.4+.08*(i%3))],[.07,.012],cd,seg=6,sub=2)
    T.tufts((-.03,0,1.5),.32,fur,16,.135,(.9,1.3,1),jit=.05,rows=2); T.torus((0,0,.98),.4,.045,blk,sc=(.86,1.12,1.3)); T.ball((.35,0,.98),(.05,.1,.1),br,seg=10); T.ball((.39,0,.98),.04,gl,seg=8)
    for i in range(9): a=math.radians(-80+20*i); T.torus((.37*math.cos(a)*.95,.5*math.sin(a),1.24-.12*math.cos(a)),.045,.014,iron,(90 if i%2 else 0,0,math.degrees(a)+90),seg=9,s2=5,sc=(1.4,1,1))
    # wicker basket with glowing souls on the back
    T.lathe((-.46,0,.92),[(0,0),(.2,0),(.27,.5),(.29,.52),(.25,.52),(.22,.42),(0,.4)],wick,seg=16,sc=(.9,1.1,1)); 
    for z in (.08,.2,.32,.44): T.torus((-.46,0,.92+z),.215+.13*z,.022,wick,sc=(.9,1.1,1),seg=16,s2=5)
    for p in ((-.5,.1),(-.4,-.08),(-.55,-.1),(-.38,.13)): T.ball((p[0],p[1],1.38),.085,gr,seg=9,jit=.02,js=8)
    H=Part('head',(0,0,1.5)); H.ball((.0,0,1.68),(.23,.21,.22),fur,jit=.03,js=8); H.tube([(.08,0,1.7),(.24,0,1.65),(.36,0,1.58)],[.16,.13,.075],sk,seg=10); H.ball((.4,0,1.6),(.04,.06,.04),blk,seg=8)
    for s in (1,-1):
        H.ball((.2,.1*s,1.76),(.045,.038,.032),gl,seg=8); H.tube([(-.02,.18*s,1.72),(-.08,.34*s,1.72),(-.12,.44*s,1.66)],[.05,.05,.01],sk,seg=7,flat=.5)
        H.tube([(.06,.1*s,1.84),(.0,.24*s,2.02),(-.16,.42*s,2.06),(-.36,.44*s,1.98),(-.44,.3*s,1.92),(-.33,.22*s,1.94)],[.085,.085,.075,.058,.036,.012],horn,seg=10,sub=5)
        for i,(p,r) in enumerate((((.01,.21*s,1.98),.09),((-.1,.36*s,2.06),.084),((-.27,.45*s,2.03),.07))): H.torus(p,r*.86,.014,br if i==1 else horn,(35,30*s,40*s),seg=12,s2=5)
    H.tube([(.32,0,1.53),(.42,0,1.42),(.4,.02,1.28)],[.045,.04,.015],mat('#c0263a'),seg=7); H.tube([(.2,0,1.52),(.24,0,1.36),(.2,0,1.26)],[.09,.06,.01],fur,seg=7); H.stump((0,0,1.5),.13,(180,0,0))
    arm(1,coat,fur,.145,fur,sh=.48); _,h,_,_=arm(-1,coat,fur,.145,fur,sh=.48)
    W=Part('weapon',(.62,-.2,1.08)); W.tube([(.5,-.32,1.08),(.72,-.1,1.08)],.045,wick,seg=8); W.ball((.5,-.32,1.08),.06,br,seg=8)
    for i in range(7):
        x=.76+i*.075; W.torus((x,-.08+.035*math.sin(i*1.1),1.08),.052,.018,iron,(90 if i%2 else 0,0,12),seg=9,s2=5,sc=(1.35,1,1))
    W.tube([(1.28,-.06,1.08),(1.42,0,1.08),(1.46,.13,1.08),(1.36,.2,1.08)],[.035,.038,.03,.005],iron,seg=7)
    build('kramp'+SUF[0],1536)

EY=lambda: mat('#f4efe2',0,.12); PU=lambda: mat('#15121a')
def eyes(H,x,y,z,r=.05,look=.028,brow=None,tilt=1):
    for s in(1,-1):
        H.ball((x,y*s,z),(r*.6,r,r),EY(),seg=10); H.ball((x+r*.45,(y-look*.15)*s,z),(r*.35,r*.48,r*.52),PU(),seg=8)
        if brow: H.tube([(x+.02,(y-.055)*s,z+r*1.25-.025*tilt),(x+.035,y*s,z+r*1.55),(x-.01,(y+.07)*s,z+r*1.3+.02*tilt)],[.018,.027,.01],brow,seg=6)
def ex_klaus(P):
    T,H=P['torso'],P['head']; br=mat(BR,1); blk=mat('#221a20'); coat=mat('#4a0c16',0,0,'cloth'); le=mat('#5b3520',0,0,'wood')
    eyes(H,.215,.085,1.735,.05,brow=mat('#d9d2c6',0,0,'fur',edge=.3,dark='#6b6478',light='#fffaf0')); H.torus((.245,-.085,1.735),.066,.011,br,(0,90,0),seg=16,s2=6); H.tube([(.24,-.15,1.73),(.16,-.2,1.6),(.2,-.14,1.45)],.007,br,seg=4); H.cyl((.36,.09,1.6),.022,.2,mat('#5a3420',0,0,'wood'),(0,86,24),seg=8); H.ball((.46,.13,1.6),.03,mat('#ff7a1f',0,1),seg=8)
    for s in(1,-1): T.box((.26,.33*s,.8),(.24,.05,.17),coat,(0,0,-38*s),bev=.02); T.ball((.31,.35*s,.8),.022,br,seg=6); T.box((.02,.52*s,1.0),(.16,.12,.17),le,(0,0,6*s),bev=.03); T.box((.02,.585*s,1.03),(.05,.02,.05),br,bev=.008)
    for i in range(6): T.cyl((-.3+i*.0,-.36+i*.13,1.2),.028,.1,mat('#a3172b'),seg=7); T.cyl((-.3,-.36+i*.13,1.26),.03,.03,br,seg=7)
    T.box((-.4,0,.62),(.05,.06,.5),blk,(0,8,0),bev=.01); [T.box((-.41,.2*s,.95),(.05,.13,.09),br,bev=.015) for s in(1,-1)]
def ex_sneg(P):
    T,H=P['torso'],P['head']; silv=mat('#b9c6d6',1,light='#ffffff'); gl=mat('#8fe9ff',0,1); icd=mat('#2f5f86',0,0,'cloth')
    eyes(H,.185,.075,1.725,.046,brow=mat('#8c6a44',0,0,'fur'),tilt=-.5); [H.tube([(.2,.075*s-.04,1.768),(.215,.075*s,1.776),(.19,.075*s+.045,1.765)],[.006,.012,.004],PU(),seg=5) for s in(1,-1)]; [H.ball((.18,.115*s,1.64),(.02,.035,.025),mat('#e58a8a'),seg=8) for s in(1,-1)]; H.ball((.215,0,1.67),(.03,.024,.028),mat('#e2b9a2'),seg=8)
    for s in(1,-1): H.ball((.04,.215*s,1.58),(.028,.028,.05),gl,seg=8); H.torus((.04,.215*s,1.64),.018,.006,silv,(90,0,0),seg=8,s2=4)
    for i in range(6):
        a=i*math.pi/3; T.tube([(.44,0,1.19),(.45,.09*math.cos(a),1.19+.09*math.sin(a))],[.012,.007],silv,seg=5,sub=1)
    for i in range(10): a=2*math.pi*i/10; ca,sa=math.cos(a),math.sin(a); [T.tube([(.445*ca,.49*sa,.68),(.445*ca+.045*math.cos(b)*-sa,.49*sa+.045*math.cos(b)*ca,.68+.045*math.sin(b))],[.01,.005],silv,seg=4,sub=1) for b in(0,1.05,2.1,3.14,4.19,5.24)]
    T.tube([(-.42,.0,1.02),(-.52,.14,1.08),(-.44,.03,1.0),(-.52,-.14,1.08),(-.42,0,1.02)],[.03,.055,.03,.055,.03],icd,seg=7,flat=.5)
def ex_nut(P):
    T,H=P['torso'],P['head']; br=mat('#c08a34',1); red=mat('#9c2a22',0,0,'rust'); ir=mat('#5c5a5e',1,0,'rust')
    [H.cyl((.205,.13*s,1.665),.045,.03,mat('#c2453a'),(0,90,0),seg=12) for s in(1,-1)]; H.box((.24,0,1.74),(.09,.06,.1),mat('#ab7c56',0,0,'wood'),bev=.02); [H.cyl((0,.21*s,1.55),.05,.05,br,(90,0,0),seg=10) for s in(1,-1)]; [H.tube([(.19,.03*s,1.85),(.225,.1*s,1.86),(.2,.17*s,1.825)],[.014,.024,.01],PU(),seg=6) for s in(1,-1)]
    for i,c in enumerate(('#c8a03a','#8b93a3','#a3172b')): T.box((.39,.3-.0*i,1.36-i*.085),(.02,.1,.05),red if i!=1 else mat('#1f4a7a'),bev=.005); T.cyl((.395,.3-.0,1.31-i*.085),.03,.015,mat(c,1),(0,90,0),seg=10)
    [T.ball((a*.31,b*.43,z),.022,br,seg=6) for a in(1,-1) for b in(1,-1) for z in(.92,1.12,1.32,1.46)]; T.tube([(.34,-.38,1.44),(.4,-.1,1.12),(.36,.36,.88)],.035,mat('#e8dcc0'),seg=7,flat=.5)
    for n in('armL','armR'):
        s=1 if n=='armL' else -1; [P[n].ball((.62+.0*k,.58*.88*s+s*(.16 if k%2 else -.16),1.2-.1*(k//2)),.022,br,seg=6) for k in range(4)]
def ex_kramp(P):
    T,H=P['torso'],P['head']; br=mat(BR,1); bone=mat('#e2d4b0'); iron=mat('#55525c',1,0,'rust'); fur=mat('#2b2230',0,0,'fur',light='#6d5a7d',edge=.3)
    [H.lathe((.34+.0*k,.05*s*(1+k*.7),1.535),[(.016,0),(0,-.07-.03*(k==1))],bone,seg=6) for s in(1,-1) for k in(0,1)]; [H.tube([(.17,.04*s,1.8),(.235,.1*s,1.815),(.17,.18*s,1.85)],[.03,.045,.012],fur,seg=6) for s in(1,-1)]; H.torus((.38,0,1.565),.045,.01,br,(70,90,0),seg=12,s2=5)
    for i in range(7): a=math.radians(-75+25*i); T.lathe((.36*math.cos(a),.48*math.sin(a),.86),[(.045,0),(.03,.05),(0,.08)],br,seg=9); T.ball((.36*math.cos(a),.48*math.sin(a),.86),.018,iron,seg=6)
    T.box((.3,.26,1.2),(.05,.2,.2),mat('#5b3a6e',0,0,'cloth'),(0,-10,32),bev=.01); [T.tube([(.36,.18+.05*k,1.28),(.36,.2+.05*k,1.33)],.008,bone,seg=4,sub=1) for k in range(4)]; [T.lathe((-.02+.0,.5*s,1.5),[(.07,0),(.03,.16),(0,.26)],bone,(-24*s,0,0),seg=8) for s in(1,-1)]
    for n in('armL','armR'): s=1 if n=='armL' else -1; [P[n].lathe((.72,(.2+(k-1)*.05)*s,1.06),[(.02,0),(0,.09)],bone,(0,100,0),seg=5) for k in range(3)]
EXTRA.update(klaus=ex_klaus,sneg=ex_sneg,nut=ex_nut,kramp=ex_kramp)
def samo():
    reset(); coat=mat('#2c5a45',0,0,'cloth',light='#5fa07f'); le=mat('#6b4028',0,0,'wood',k=.5,light='#a5704a'); fur=mat('#7a5a44',0,0,'fur',light='#c9a27c',edge=.3); br=mat('#c08a34',1); cu=mat('#b0582a',1,light='#ffb27a'); ir=mat('#4a4852',1,0,'rust'); sk=mat(SK); blk=mat('#1d1a20'); gl=mat('#ff7a1f',0,1,light='#ffd977'); wh=mat('#e8dcc4',0,0,'cloth')
    for s in(1,-1): leg(s,mat('#3a3448',0,0,'cloth'),mat('#4a3a30',0,0,'fur'),blk,fur,.18)
    T=Part('torso',(0,0,.85)); T.lathe((0,0,.58),[(0,0),(.46,0),(.5,.06),(.52,.34),(.5,.62),(.4,.84),(.2,.95),(0,.97)],coat,sc=(.95,1.08,1),seg=26,jit=.02); T.tufts((0,0,.62),.49,fur,20,.085,(.95,1.08,1)); T.lathe((.06,0,.66),[(.5,0),(.52,.3),(.46,.62),(.3,.72),(0,.72)],le,sc=(.92,.86,1),seg=24); T.torus((0,0,.95),.5,.045,blk,sc=(.95,1.08,1.3)); T.box((.5,0,.95),(.06,.2,.15),br)
    [T.tube([(.36,.22*s,1.3),(.1,.3*s,1.55),(-.2,.26*s,1.5)],.035,le,seg=6,flat=.5) for s in(1,-1)]; [T.tube([(.42+.03*k,-.32+k*.12,.98),(.45+.03*k,-.32+k*.12,1.16)],[.03,.018],(ir,br,le)[k%3],seg=6,sub=1) for k in range(3)]; T.box((.46,.24,.82),(.06,.24,.18),le,bev=.02); T.tufts((0,0,1.48),.28,fur,14,.11,(.95,1.2,1))
    # самовар на спине
    T.lathe((-.62,0,.72),[(0,0),(.2,0),(.22,.06),(.16,.12),(.34,.26),(.38,.62),(.3,.86),(.16,.94),(.17,1.02),(.22,1.05),(.12,1.12),(.1,1.22),(0,1.24)],br,seg=26); [T.torus((-.62,0,.72+z),r,.022,cu,seg=26,s2=6) for z,r in((.3,.355),(.62,.385),(.86,.31))]; [T.torus((-.62,.4*s,1.3),.1,.026,cu,(90,0,0),seg=14) for s in(1,-1)]; T.cyl((-.62,0,1.98),.075,.16,ir,seg=10); T.box((-.99,0,1.05),(.05,.2,.16),gl,bev=.02); T.lathe((-.62,0,1.94),[(.1,0),(.15,.06),(.12,.2),(.04,.26),(0,.26)],wh,seg=14); T.tube([(-.4,-.3,1.0),(-.1,-.56,.95),(.25,-.56,1.0),(.42,-.36,1.04)],.042,cu,seg=8)
    H=Part('head',(0,0,1.5)); H.ball((.03,0,1.68),(.24,.225,.23),sk); H.ball((.26,0,1.66),(.07,.075,.06),mat('#c26a52'),seg=10); eyes(H,.215,.09,1.74,.048,brow=mat('#5a3a28',0,0,'fur'),tilt=-.4)
    for s in(1,-1): H.tube([(.25,.02*s,1.6),(.33,.13*s,1.6),(.3,.26*s,1.66),(.24,.33*s,1.74)],[.055,.06,.04,.01],mat('#8a4a2a',0,0,'fur',light='#d08a5a'),seg=8); H.ball((.0,.235*s,1.66),(.13,.06,.19),fur,seg=10,jit=.03,js=9); H.tube([(.0,.25*s,1.52),(.03,.27*s,1.36)],[.02,.008],blk,seg=5)
    H.tube([(.12,.14,1.52),(.2,0,1.48),(.12,-.14,1.52)],[.07,.09,.07],mat('#8a4a2a',0,0,'fur',light='#d08a5a'),seg=8,jit=.02,js=9); H.lathe((0,0,1.8),[(0,0),(.27,0),(.29,.08),(.26,.22),(.14,.31),(0,.33)],mat('#3a4a3a',0,0,'cloth'),seg=22,jit=.02); H.tufts((0,0,1.86),.265,fur,18,.085,(1.03,1,1),z=.9); H.box((.27,0,1.92),(.07,.3,.17),fur,(0,-10,0),bev=.05,jit=.02,js=9)
    [H.torus((.29,.085*s,1.98),.065,.022,br,(0,72,0),seg=16) for s in(1,-1)]; [H.cyl((.29,.085*s,1.98),.055,.02,mat('#8fe0c0',0,.6),(0,72,0),seg=14) for s in(1,-1)]; H.stump((0,0,1.5),.13,(180,0,0))
    arm(1,coat,le,.165,fur,sh=.47,hx=.74,hy=.06,hz=1.1); arm(-1,coat,le,.165,fur,sh=.47,hx=.44,hy=.26,hz=1.06)
    W=Part('weapon',(.44,-.26,1.06)); W.cyl((.62,-.14,1.1),.12,.52,cu,(0,90,16),seg=18,bev=.04); [W.torus((.44+i*.16,-.19+i*.046,1.1),.125,.02,br,(0,90,16),seg=18,s2=6) for i in range(3)]; W.lathe((.88,-.065,1.1),[(.07,0),(.075,.2),(.15,.44),(.13,.44),(0,.2)],br,(0,90,16),seg=18); W.cyl((1.18,.02,1.1),.07,.04,gl,(0,90,16),seg=12); W.tube([(.3,-.24,1.06),(.34,-.24,.9)],.04,le,seg=7); W.torus((.62,-.14,1.27),.075,.018,mat('#a3172b'),seg=14); W.cyl((.62,-.14,1.23),.02,.1,br,seg=6)
    build('samo'+SUF[0],1536)
def matr():
    reset(); red=mat('#a81f3f',0,0,'paint',light='#ff7a9c'); yl=mat('#d89a2f',0,0,'paint',light='#ffd98a'); bl=mat('#2f4f86',0,0,'paint',light='#7fa8e0'); wh=mat('#efe4cc',0,0,'paint'); gr=mat('#3f7a4a'); br=mat('#c08a34',1); sk=mat('#efcfae'); st=mat('#8b93a3',1,light='#e8eefc'); wd=mat('#6b4028',0,0,'wood'); blk=mat('#1d1a20'); pk=mat('#ff8fb0')
    for s in(1,-1): P=Part('legL' if s>0 else 'legR',(0,.2*s,.35)); P.tube([(0,.2*s,.38),(.02,.2*s,.16)],[.12,.1],wd,seg=9); P.ball((.1,.2*s,.09),(.25,.14,.1),red,seg=12); P.stump((0,.2*s,.38),.09)
    T=Part('torso',(0,0,.85)); T.lathe((0,0,.24),[(0,0),(.4,0),(.5,.1),(.6,.4),(.58,.68)],red,seg=34); T.torus((0,0,.92),.585,.035,br,seg=34); T.lathe((0,0,.92),[(.58,0),(.54,.24),(.42,.5),(.32,.62),(0,.66)],bl,seg=34); T.lathe((.13,0,.3),[(.40,0),(.505,.4),(.485,.62),(.42,.9),(.27,1.12),(0,1.14)],wh,sc=(1,.72,1),seg=30)
    def flower(x,y,z,r,c,n=6):
        v=Vector((x,y,0)).normalized(); a=math.degrees(math.atan2(v.y,v.x)); [T.ball((x+.0*v.x-v.y*r*.7*math.cos(t),y+v.x*r*.7*math.cos(t),z+r*.7*math.sin(t)),(r*.22,r*.5,r*.5),c,rot=(0,0,a),seg=8) for t in [2*math.pi*k/n for k in range(n)]]; T.ball((x+v.x*.012,y+v.y*.012,z),(r*.3,r*.4,r*.4),yl,rot=(0,0,a),seg=8)
    flower(.64,0,.72,.17,red); flower(.595,.2,1.0,.1,pk); flower(.595,-.2,1.0,.1,pk); flower(.55,.24,.52,.1,bl); flower(.55,-.24,.52,.1,bl)
    for k in range(5): a=math.pi*(.55+.225*k); flower(.595*math.cos(a),.595*math.sin(a),.62,.13,yl); flower(.52*math.cos(a+.3),.52*math.sin(a+.3),1.14,.09,wh)
    [T.ball((.62*math.cos(a),.5*math.sin(a),.72+.12*math.sin(a*3)),(.03,.07,.035),gr,rot=(0,0,math.degrees(a)),seg=7) for a in(.42,-.42,.62,-.62)]
    H=Part('head',(0,0,1.5)); H.ball((0,0,1.72),(.35,.36,.34),red,seg=26); H.ball((.135,0,1.71),(.225,.27,.265),sk,seg=24); H.torus((.19,0,1.71),.262,.036,yl,(0,86,0),seg=26); H.tube([(.24,-.18,1.88),(.31,-.08,1.93),(.33,0,1.88),(.31,.08,1.93),(.24,.18,1.88)],[.05,.07,.045,.07,.05],mat('#3a2018',0,0,'fur'),seg=8)
    eyes(H,.335,.1,1.755,.055,brow=mat('#3a2018',0,0,'fur'),tilt=-.6); [H.tube([(.355,.1*s+q*.045,1.81),(.37,.1*s+q*.075,1.845)],[.009,.003],PU(),seg=4,sub=1) for s in(1,-1) for q in(-1,0,1)]; [H.ball((.335,.165*s,1.67),(.02,.045,.04),pk,seg=9) for s in(1,-1)]; H.ball((.36,0,1.635),(.02,.045,.024),mat('#c21f3f'),seg=9); H.ball((.37,0,1.69),(.02,.02,.022),sk,seg=7)
    [H.ball((.30*math.cos(a)*-.8,.33*math.sin(a),1.9),(.05,.05,.05),yl,seg=8) for a in(-.8,0,.8)]; H.tube([(.2,.05,1.42),(.32,.1,1.36),(.24,.18,1.3)],[.05,.075,.02],red,seg=7); H.tube([(.2,-.05,1.42),(.32,-.1,1.36),(.24,-.18,1.3)],[.05,.075,.02],red,seg=7); H.ball((.24,0,1.42),.065,yl,seg=9); H.stump((0,0,1.44),.16,(180,0,0))
    for s in(1,-1):
        A=Part('armL' if s>0 else 'armR',(0,.5*s,1.22)); A.ball((0,.52*s,1.22),(.15,.14,.14),yl,seg=12); A.tube([(0,.54*s,1.22),(.26,.62*s,1.06),(.52,.44*s,1.02)],[.12,.11,.09],bl,seg=11); A.torus((.45,.49*s,1.03),.095,.025,br,(0,80,-36*s),seg=14); A.ball((.6,.38*s,1.02),(.09,.085,.08),sk,seg=10); A.stump((0,.46*s,1.22),.1,(90*s,0,0))
        W=A if s>0 else Part('weapon',(.6,-.38,1.02)); W.tube([(.5,.46*s,1.02),(.98,.2*s,1.06)],[.032,.036],wd,seg=8); d=-28*s; W.plate([(-.06,-.07),(.06,-.07),(.2,-.36),(-.2,-.36)] if s>0 else [(-.06,.07),(.06,.07),(.2,.36),(-.2,.36)],-.02,.045,st,(.94,.22*s,1.06),(0,0,d),.012); W.ball((.94,.22*s,1.06),.055,br,seg=8)
    build('matr'+SUF[0],1536)
SK2=dict(  # костюмы: замена цветов ткани и металла
 klaus=[{'#7a1420':'#1f2a44','#4a0c16':'#121a2e','#e6dccb':'#8a93a8'},{'#7a1420':('#c9b98a','#fff2cc'),'#4a0c16':'#7a5a2a','#b9822f':'#a8b2c4','#7d5420':'#6b7484','#2b2230':'#5b4630'}],
 sneg=[{'#7fb4cf':('#a8324a','#ff9aa8'),'#2f5f86':'#5a1428','#e8d9a6':'#2a1a22','#8fe9ff':'#ffcf6a','#b9c6d6':'#d8a840'},{'#7fb4cf':('#3a3458','#8f86c4'),'#2f5f86':'#1a1630','#eef2f6':'#b9a8e0','#e8d9a6':('#c9cfe8','#ffffff'),'#8fe9ff':'#c77dff'}],
 nut=[{'#1f5a5c':('#8f1f2a','#d85a5a'),'#9c2a22':'#1c1a24','#c08a34':'#c9ced8','#80581f':'#7a8290'},{'#1f5a5c':('#d9ccb0','#fff4d8'),'#9c2a22':'#23595c','#1b1a20':'#5b3a26','#c8372c':'#3f9a8a'}],
 kramp=[{'#4a2468':('#8f1f2a','#d8505a'),'#2a1540':'#3a0c14','#2b2230':'#4a3430','#c65cff':'#ff7a2e'},{'#4a2468':('#2c5a45','#5fa07f'),'#2a1540':'#14302a','#2b2230':('#c9cdd8','#ffffff'),'#a08a68':'#3a3448','#c65cff':'#8dff5c','#7a3d3a':'#6a6a80'}],
 samo=[{'#2c5a45':('#3a4a7a','#7f96d0'),'#6b4028':'#3a2a30','#c08a34':'#c9ced8','#b0582a':'#5f86a8'},{'#2c5a45':('#8f3a1f','#e08a5a'),'#7a5a44':('#e6dccb','#ffffff'),'#8a4a2a':('#d9d2c6','#ffffff')}],
 matr=[{'#a81f3f':('#1f6a5c','#6fd0b8'),'#2f4f86':'#8f3a1f','#d89a2f':'#e8dcc0','#ff8fb0':'#ffb45a'},{'#a81f3f':('#23212e','#6b6880'),'#2f4f86':'#5a1428','#d89a2f':'#c8c0e0','#efe4cc':'#8a7fae','#ff8fb0':'#c77dff'}])
RIM=dict(klaus=(1,.25,.2),sneg=(.35,.75,1),nut=(1,.6,.2),kramp=(.7,.3,1),samo=(.3,1,.65),matr=(1,.4,.65))
F=dict(klaus=klaus,sneg=sneg,nut=nut,kramp=kramp,samo=samo,matr=matr)
if __name__=='__main__':
    for k in (sys.argv[1:] or F):
        z=1.62 if k!='nut' else 1.72; PORT[0]=dict(at=(.05,0,z),**{'from':(3.5,-1.9,z+.55)},rim=RIM[k])
        RC.clear(); SUF[0]=''; TEXONLY[0]=0; F[k]()
        for i,m in enumerate(SK2[k]): RC.clear(); RC.update(m); SUF[0]='__%d'%(i+1); TEXONLY[0]=1; F[k]()
