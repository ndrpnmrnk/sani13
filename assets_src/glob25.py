# 9.16: Господин Шар: фрак, трость и вместо головы стеклянный снежный шар на латунном цоколе. Внутри город и поезд № 13.
# Стекло здесь не печётся: его рисует свой шейдер (src/glass25.js), поэтому шар, купол и осколки лежат отдельным набором glo25
import sys; import heroes4 as h4; from heroes4 import *; import lib; from mathutils import Vector
pi=math.pi; O=h4.O; C=math.cos; S=math.sin; deg=math.degrees; RIM.update(glob=(.5,.8,1.3))
GZ,GR=1.9,.4   # середина и радиус шара
def star(R,r=.42,n=5): return [((R if i%2==0 else R*r)*S(pi*i/n),(R if i%2==0 else R*r)*C(pi*i/n)) for i in range(2*n)]
def glob():
    reset(); o=O[0]; CALM[0]=.35; m=lambda a,b,c: mat(*pick(a,b,c)[0],**pick(a,b,c)[1]); q=lambda col,l,d,k='cloth',me=0,em=0:((col,me,em,k),dict(light=l,dark=d))
    coat=m(q('#1c2c5e','#5c78c8','#080f26'),q('#6a1a26','#cc5a5e','#24060c'),q('#1b1826','#5a5488','#07060d')); coa2=m(q('#131e44','#3f58a0','#060a1a'),q('#48101a','#963a42','#180408'),q('#110f1a','#403c66','#050409')); lap=m(q('#0f1730','#4a68b0','#050812'),q('#d09a3a','#ffe0a0','#5a3810'),q('#5a48a8','#b0a0ff','#1c1440'))
    vest=m(q('#efe6d0','#ffffff','#a08c68'),q('#3a4a34','#8aa880','#121a10'),q('#c8cfe2','#ffffff','#6a7290')); shirt=mat('#fbf6ea',0,0,'cloth',light='#ffffff',dark='#b0a48c'); pant=m(q('#3a3f52','#8088a4','#14161f'),q('#4a3626','#98785a','#1a110a'),q('#22222f','#5c5c7c','#0a0a10')); strp=m(q('#8f97b4','#d0d6ea','#50566c'),q('#a0805a','#e0c090','#5a4428'),q('#6c66a0','#a8a0e0','#35305a'))
    br=mat(pick('#c8923a','#b8683a','#b8c4d8'),1,light=pick('#fff0b8','#ffc898','#ffffff'),dark=pick('#54340f','#481c0a','#3c4660')); brd=mat(pick('#8f6424','#7c4022','#7c88a4'),1,light=pick('#dcae58','#d88a5a','#ccd8f0'),dark=pick('#38220a','#2c1006','#262e42')); tie=m(q('#c8283a','#ff9088','#5a0a14'),q('#e0a83a','#fff0b0','#6a4410'),q('#48c8d8','#c0fbff','#145058'))
    blk=mat('#12111a',.25,light='#6a6a88',dark='#050508'); spat=m(q('#ece4d2','#ffffff','#9a8c74'),q('#d8b888','#fff0d0','#806040'),q('#b8c0d8','#ffffff','#606888')); glv=mat('#fbfaf6',0,0,'cloth',light='#ffffff',dark='#a8a498'); sole=mat('#0e0c12',light='#3a3644'); gem=mat(pick('#8fe4ff','#ffb04a','#a88aff'),.1,.9,light='#ffffff',dark='#2a6a9a')
    # ---- длинные ноги: брюки в полоску, гетры, лаковые туфли
    for s in(1,-1):
        P=Part('legL' if s>0 else 'legR',(0,.115*s,.88)); L=[(0,.105*s,.95),(.03,.125*s,.68),(.015,.135*s,.44),(.0,.14*s,.2)]; R=[.135,.112,.092,.1]; P.tube(L,R,pant,seg=22,sub=7)
        for k in range(10): a=2*pi*k/10+.15; P.tube([(x+(r+.001)*C(a),y+(r+.001)*S(a),z) for (x,y,z),r in zip(L,R)],.0055,strp,seg=5,sub=6)
        P.lathe((.012,.14*s,.07),[(.0,.0),(.09,.0),(.115,.03),(.105,.1),(.092,.16),(.098,.18),(0,.185)],spat,seg=24,sc=(1.05,.92,1)); [P.ball((.0+.028*k,.14*s+.1*s,.1+.045*k),.014,br,seg=8) for k in range(3)]; P.tube([(.02,.14*s-.1,.085),(.05,.14*s,.05),(.02,.14*s+.1,.085)],.011,lap,seg=6,sub=5)
        P.ball((.12,.142*s,.065),(.19,.088,.072),blk,seg=26); P.ball((.215,.142*s,.062),(.1,.082,.062),blk,seg=20); P.tube([(.06,.142*s-.07,.115),(.15,.142*s,.143),(.06,.142*s+.07,.115)],.01,br,seg=6,sub=5); P.box((.12,.142*s,.012),(.37,.165,.03),sole,bev=.014,seg=3); P.box((-.045,.142*s,.03),(.1,.14,.05),sole,bev=.012); P.stump((0,.105*s,.93),.1)
    # ---- корпус: фрак с фалдами, жилет, манишка, бабочка, цепочка часов, гнездо под шар
    T=Part('torso',(0,0,.92)); T.lathe((0,0,.84),[(0,.02),(.2,.0),(.222,.05),(.205,.2),(.222,.36),(.25,.47),(.225,.56),(.14,.62),(0,.63)],coat,sc=(.84,1.1,1),seg=44)
    T.lathe((.022,0,.845),[(0,0),(.185,0),(.206,.05),(.192,.2),(.206,.36),(.215,.44),(.12,.6),(0,.61)],vest,sc=(.86,.72,1),seg=36)
    for s in(1,-1):
        T.tube([(.19,.012*s,.84),(.205,.03*s,.98),(.2,.055*s,1.15),(.175,.085*s,1.32),(.11,.1*s,1.44)],[.012,.012,.012,.012,.008],coa2,seg=7,sub=6)
        T.plate([(-.0,-.2),(.045,-.16),(.082,.0),(.1,.13),(.05,.12),(.048,.17),(.0,.19)] if s>0 else [(0,-.2),(0,.19),(-.048,.17),(-.05,.12),(-.1,.13),(-.082,0),(-.045,-.16)],0,.02,lap,(.196,.052*s,1.265),(80,0,90),.006)
        T.tube([(.18,.13*s,1.02),(.21,.075*s,.93),(.19,.045*s,.845)],[.03,.036,.012],coat,seg=10,sub=5,flat=.5)
        # фалды: два длинных хвоста фрака, расходятся и загибаются
        T.tube([(-.13,.075*s,.98),(-.2,.095*s,.8),(-.235,.115*s,.6),(-.265,.13*s,.42),(-.31,.142*s,.3)],[.09,.115,.112,.09,.008],coat,seg=16,sub=7,flat=.32); T.tube([(-.155,.075*s,.96),(-.226,.095*s,.8),(-.262,.115*s,.6),(-.29,.13*s,.43),(-.318,.14*s,.31)],[.05,.07,.066,.05,.004],lap,seg=12,sub=6,flat=.18)
        T.ball((-.182,.07*s,.965),(.018,.026,.026),br,seg=12); [T.ball((.196-.012*k,.105*s,1.0+.085*k),(.016,.021,.021),br,seg=11) for k in range(3)]
        T.box((.118,.2*s,1.035),(.09,.02,.028),coa2,(0,0,-38*s),bev=.008)
    T.torus((0,0,.885),.21,.022,coa2,sc=(.86,1.1,1),seg=40,s2=8)
    [T.ball((.204-.004*k,0,.92+.075*k),(.012,.015,.015),br,seg=10) for k in range(4)]; T.tube([(.2,-.085,1.03),(.222,-.045,.985),(.216,0,.995)],.0075,br,seg=6,sub=7); T.cyl((.2,-.09,1.035),.028,.014,br,(0,90,0),seg=16,bev=.004)
    T.box((.165,0,1.36),(.06,.13,.17),shirt,(0,-22,0),bev=.02); [T.tube([(.196-.02*k*0,-.05+.02*k,1.28),(.168,-.05+.02*k,1.42)],.005,shirt,seg=5,sub=2) for k in range(6)]
    for s in(1,-1): T.tube([(.17,.018*s,1.435),(.185,.07*s,1.462),(.17,.122*s,1.46)],[.022,.05,.06],tie,seg=14,sub=6,flat=.42); T.tube([(.17,.018*s,1.432),(.186,.066*s,1.412),(.17,.112*s,1.402)],[.018,.04,.048],tie,seg=14,sub=6,flat=.42)
    T.ball((.195,0,1.44),(.024,.03,.034),tie,seg=14); T.plate([(-.04,-.03),(.04,-.03),(.045,.02),(.018,.045),(.0,.025),(-.022,.05),(-.045,.018)],0,.012,tie,(.196,.142,1.3),(84,0,96),.004)
    for s in(1,-1): T.plate([(-.075,0),(.0,-.005),(.012,.05),(-.02,.085),(-.075,.07)] if s>0 else [(.075,0),(.075,.07),(.02,.085),(-.012,.05),(0,-.005)],0,.012,shirt,(.14,.055*s,1.42),(80,0,90+18*s),.004)
    T.lathe((0,0,1.4),[(0,0),(.15,0),(.172,.02),(.168,.05),(.15,.06),(.142,.085),(.1,.09),(0,.075)],br,seg=36); [T.ball((.162*C(a),.162*S(a),1.435),.012,brd,seg=8) for a in[2*pi*k/12 for k in range(12)]]; T.stump((0,0,.86),.18,(180,0,0))
    # ---- голова: цоколь, снежный холм, город, лес. Стекло и поезд отдельно
    H=Part('head',(0,0,1.47)); H.lathe((0,0,1.46),[(0,0),(.13,0),(.15,.018),(.135,.04),(.17,.06),(.26,.085),(.3,.105),(.31,.135),(.29,.15),(.3,.17),(.292,.2),(.27,.205),(.0,.19)],br,seg=52); H.torus((0,0,1.578),.306,.018,brd,seg=52,s2=8); H.torus((0,0,1.655),.29,.016,br,seg=52,s2=8)
    [H.ball((.286*C(a),.286*S(a),1.545),(.02,.02,.016),brd,seg=8) for a in[2*pi*(k+.5)/22 for k in range(22)]]
    for a in(pi/2,-pi/2,pi): H.plate(star(.045),0,.012,br,(.292*C(a),.292*S(a),1.612),(90,0,90+deg(a)),.003)
    H.box((.296,0,1.592),(.024,.17,.088),blk,(0,0,0),bev=.012); H.box((.294,0,1.592),(.02,.186,.102),brd,(0,0,0),bev=.012); text(H,'13',(.312,0,1.592),.088,mat(pick('#fff0c0','#ffe0b0','#ffffff'),.2,.9),(90,0,90),.01)
    gnd=mat(pick('#7f9ad2','#b8702a','#4f94c4'),0,0,'paint',light=pick('#bccdf4','#e8a850','#9cd8f0'),dark=pick('#40589c','#5a2a0c','#1c4c80')); wht=mat('#b9cbee',0,0,'paint',light='#e6eeff',dark='#6c84bc'); win=mat(pick('#ffc84a','#ffb840','#8affea'),0,1.9,light='#fff6c8',dark='#e07a1a' if o<2 else '#2ab0c0'); capm=wht if o!=1 else mat('#e0702a',0,0,'paint',light='#ffc060',dark='#7a2c08')
    H.lathe((0,0,1.64),[(.29,.0),(.282,.03),(.22,.052),(.14,.066),(.0,.072)],gnd,seg=48,jit=.006,js=16); rail=mat('#4a4f66',.8,light='#c0cce8',dark='#1c2030'); [H.torus((0,0,1.688),r,.0045,rail,seg=60,s2=5) for r in(.232,.254)]; [H.box((.243*C(a),.243*S(a),1.684),(.036,.01,.006),mat('#5a3a24'),(0,0,deg(a)),bev=.002) for a in[2*pi*k/40 for k in range(40)]]
    hc=[pick(a,b,c) for a,b,c in(('#c8443a','#b86a34','#4a6cae'),('#e0b060','#e8c888','#7a5cb8'),('#4a86b8','#7a8a4a','#3a94a8'),('#d87a48','#a84a3a','#5a58a8'),('#7a9a64','#d8a048','#6a80c8'))]
    def house(x,y,w,h,col,a,roof=None):
        c=mat(col,0,0,'paint'); z=1.705-.05*(x*x+y*y)/.06*.35; H.box((x,y,z+h/2),(w,w*.9,h),c,(0,0,a),bev=.004); rf=roof or mat(pick('#b8323a','#7a4a2c','#4a50a8'),0,0,'paint',light=pick('#ff8a80','#d89a60','#a0a8ff'),dark=pick('#4a0e14','#2c180c','#141838')); ca,sa=C(math.radians(a)),S(math.radians(a))
        for k in(1,-1): H.box((x-sa*w*.25*k,y+ca*w*.25*k,z+h+w*.2),(w*1.1,w*.3,.014),capm,(-40*k,0,a),bev=.004); H.box((x-sa*w*.24*k,y+ca*w*.24*k,z+h+w*.17),(w*1.2,w*.7,.014),rf,(-40*k,0,a),bev=.003)
        H.box((x+ca*w*.1,y+sa*w*.1,z+h+w*.32),(w*.18,w*.18,w*.4),mat('#6a3a30'),(0,0,a),bev=.003)
        for f in(0,90,180,270):
            cf,sf=C(math.radians(a+f)),S(math.radians(a+f)); r=w*.5+.001 if f%180==0 else w*.45+.001
            for u in(-.24,.24): H.box((x+cf*r-sf*w*u,y+sf*r+cf*w*u,z+h*.55),(.006,w*.22,h*.34),win,(0,0,a+f),bev=.002)
    for x,y,w,h,k,a in((.03,.15,.075,.07,0,70),(-.09,.125,.07,.08,1,130),(-.165,.01,.075,.065,2,180),(-.08,-.12,.07,.085,3,-125),(.04,-.155,.075,.07,4,-75),(-.075,.015,.07,.11,1,170)): house(x,y,w,h,hc[k],a)
    z0=1.705
    if o==0:   # ратуша: два круглых окна и арка двери складываются в доброе лицо
        c=mat('#e8c890',0,0,'paint',light='#fff4d0',dark='#8a5a2c'); rf=mat('#1f7a8c',0,0,'paint',light='#7ae0ea',dark='#0a2c3a'); H.box((.045,0,z0+.075),(.11,.17,.15),c,bev=.008); [H.box((.045,.052*s,z0+.172),(.13,.125,.014),rf,(-34*s,0,0),bev=.004) for s in(1,-1)]; [H.box((.045,.028*s,z0+.2),(.12,.05,.014),wht,(-34*s,0,0),bev=.004) for s in(1,-1)]; [H.lathe((x,y,z0-.012),[(0,.006),(r_,.004),(r_*1.05,0),(0,0)],mat('#ffb040',0,1.1,light='#ffe8a0',dark='#c06a20'),seg=16) for x,y,r_ in((.145,0,.04),(.03,.2,.026),(.045,-.2,.026),(-.2,.05,.026))]
        [H.cyl((.101,.043*s,z0+.1),.024,.008,win,(0,90,0),seg=16,bev=.002) for s in(1,-1)]; [H.torus((.102,.043*s,z0+.1),.025,.005,br,(0,90,0),seg=18,s2=6) for s in(1,-1)]; H.cyl((.101,0,z0+.036),.022,.008,win,(0,90,0),seg=14,bev=.002); H.box((.101,0,z0+.018),(.008,.042,.036),win,bev=.002)
        H.box((.02,0,z0+.24),(.07,.07,.14),c,bev=.006); H.lathe((.02,0,z0+.31),[(.058,0),(.05,.012),(.036,.03),(.012,.085),(0,.115)],rf,seg=4 if 0 else 14); H.lathe((.02,0,z0+.335),[(.038,0),(.012,.062),(0,.086)],wht,seg=14); H.ball((.02,0,z0+.435),.012,br,seg=8)
        for f in(0,90,180,270): cf,sf=C(math.radians(f)),S(math.radians(f)); H.cyl((.02+.036*cf,.036*sf,z0+.265),.022,.006,win,(0,90,f),seg=14,bev=.002); H.torus((.02+.037*cf,.037*sf,z0+.265),.023,.004,br,(0,90,f),seg=16,s2=5)
    if o==1:   # ветряная мельница среди осеннего леса
        c=mat('#e4d0a8',0,0,'paint',light='#fff4d8',dark='#8a6a3c'); H.lathe((.03,0,z0-.01),[(.0,0),(.085,0),(.08,.03),(.055,.24),(0,.25)],c,seg=20); H.torus((.03,0,z0+.075),.08,.008,brd,seg=22,s2=6); H.lathe((.03,0,z0+.235),[(.066,0),(.06,.03),(.03,.075),(0,.09)],mat('#8a3420',0,0,'paint',light='#f08050'),seg=18)
        [H.cyl((.098,.028*s,z0+.13),.017,.012,win,(0,82,0),seg=12,bev=.002) for s in(1,-1)]; H.box((.112,0,z0+.03),(.008,.036,.06),win,bev=.004)
        for k in range(4): a=k*pi/2+.5; d=Vector((0,C(a),S(a))); e=Vector((0,-S(a),C(a))); p=Vector((.112,0,z0+.245)); H.tube([p,p+d*.17],.006,mat('#5a3420'),seg=6,sub=1); H.box(p+d*.105+e*.022,(.005,.044,.12) if 0 else (.005,.12,.044),mat('#fff0d0',0,0,'cloth'),(deg(a),0,0),bev=.002)
        H.ball((.115,0,z0+.245),.014,br,seg=9)
    if o==2:   # ледяной замок с маяком
        c=mat('#8ab8e8',.1,.15,light='#f0ffff',dark='#2c4a94'); [H.lathe((x,y,z0-.01),[(0,0),(r,0),(r*.85,h*.55),(r*1.05,h*.6),(r*1.0,h*.66),(r*.3,h*.95),(0,h*1.05)],c,seg=8) for x,y,r,h in((.04,0,.062,.36),(.06,.072,.04,.21),(.06,-.072,.04,.21),(-.02,.05,.034,.27),(-.02,-.05,.034,.27))]; H.box((.09,0,z0+.04),(.04,.15,.1),c,bev=.008); [H.cyl((.112,.036*s,z0+.065),.019,.008,win,(0,90,0),seg=12,bev=.002) for s in(1,-1)]; H.box((.112,0,z0+.025),(.008,.032,.05),win,bev=.004); H.ball((.04,0,z0+.375),.024,win,seg=12)
    tr=mat(pick('#2c6a4a','#e07a24','#3a6aa8'),0,0,'paint',light=pick('#7ac090','#ffc860','#a0e0ff'),dark=pick('#0c2a1c','#7a2a08','#122a58'))
    for k,(x,y,h) in enumerate(((.13,.1,.12),(.135,-.105,.13),(-.02,.2,.1),(-.14,.09,.13),(-.15,-.08,.12),(-.0,-.075,.1),(-.13,.165,.09),(-.06,-.195,.1),(.105,.165,.085),(.1,-.175,.09))):
        z=z0-.012
        if o==1: H.tube([(x,y,z),(x,y,z+h*.5)],.007,mat('#5a3420'),seg=6,sub=1); [H.ball((x+.016*C(j*2.1+k),y+.016*S(j*2.1+k),z+h*(.6+.12*j)),h*.24,tr if (k+j)%3 else capm,seg=9,jit=.004,js=30) for j in range(3)]
        else: [(H.lathe((x,y,z+h*(.12+.27*j)),[(h*(.36-.09*j),0),(h*(.2-.05*j),h*.16),(0,h*.42)],tr,seg=11,jit=.003,js=40),H.lathe((x,y,z+h*(.2+.27*j)),[(h*(.27-.075*j),0),(h*(.14-.04*j),h*.14),(0,h*.35)],wht,seg=11)) for j in range(3)]
    for a in(.5,-.5,1.9,-1.9,2.9): x,y=.2*C(a),.2*S(a); H.tube([(x,y,1.69),(x,y,1.752)],.0045,rail,seg=5,sub=1); H.ball((x,y,1.758),.0115,win,seg=8)
    H.stump((0,0,1.47),.08,(180,0,0))
    # поезд № 13: паровоз и три вагона по кругу
    Q=Part('poezd',(0,0,1.69)); red=mat('#c42a2e',0,0,'paint',light='#ff9080',dark='#5a0a10'); gr=mat('#1f5a48',0,0,'paint',light='#70c0a0',dark='#08201a'); ch=mat('#1c1c26',.6,light='#7a80a0'); R=.243
    def at(a,dx=0,dz=0,dy=0): return (( R+dy)*C(a)-dx*S(a),(R+dy)*S(a)+dx*C(a),1.692+dz)
    a=0; f=lambda a:(0,0,deg(a)+90); Q.box(at(a,0,.012),(.085,.034,.014),red,f(a),bev=.003); Q.cyl(at(a,.012,.034),.018,.06,ch,(0,90,deg(a)+90),seg=14,bev=.004); Q.box(at(a,-.028,.04),(.032,.04,.046),red,f(a),bev=.004); Q.box(at(a,-.028,.066),(.042,.048,.007),br,f(a),bev=.002); Q.cyl(at(a,.034,.058),.007,.026,br,r2=.011,seg=10,bev=.002); Q.ball(at(a,.044,.035),.0085,win,seg=8); [Q.box(at(a,-.028,.045,d),(.016,.003,.018),win,f(a),bev=.001) for d in(.021,-.021)]
    for k in range(1,4):
        a=-.36*k-.02; Q.box(at(a,0,.033),(.074,.038,.04),gr if k%2 else red,f(a),bev=.005); Q.box(at(a,0,.057),(.08,.043,.008),wht,f(a),bev=.003); Q.box(at(a,0,.011),(.076,.03,.01),ch,f(a),bev=.002); [Q.box(at(a,dx,.036,d),(.014,.003,.015),win,f(a),bev=.001) for dx in(-.022,0,.022) for d in(.02,-.02)]
    # ---- руки: узкие рукава, белые перчатки
    for s in(1,-1):
        A=Part('armL' if s>0 else 'armR',(0,.255*s,1.36)); A.ball((0,.25*s,1.355),(.098,.092,.096),coat,seg=20); A.tube([(0,.26*s,1.355),(.02,.37*s,1.2),(.1,.435*s,1.06),(.22,.43*s,1.0)],[.092,.08,.07,.074],coat,seg=20,sub=7); A.lathe((.232,.43*s,.995),[(.078,-.03),(.086,-.02),(.086,.02),(.074,.028),(0,.03)],coa2,(0,97,-4*s),seg=22); A.lathe((.262,.43*s,.99),[(.064,-.02),(.066,.012),(0,.016)],shirt,(0,97,-4*s),seg=20); A.ball((.232,.43*s+.086*s,.995),(.013,.009,.013),br,seg=8)
        A.ball((.325,.428*s,.988),(.072,.05,.06),glv,seg=20); [A.tube([(.365,(.428+.03*(k-1.5))*s,1.0),(.415,(.428+.034*(k-1.5))*s,.99),(.42,(.428+.03*(k-1.5))*s,.942),(.385,(.428+.028*(k-1.5))*s,.93)],[.019,.02,.019,.013],glv,seg=9,sub=4) for k in range(4)]; A.tube([(.31,.375*s,1.005),(.365,.36*s,1.015),(.405,.378*s,.998)],[.021,.02,.013],glv,seg=9,sub=4); [A.tube([(.3,(.428+.022*k)*s,1.046),(.345,(.428+.024*k)*s,1.044)],.004,coa2,seg=5,sub=1) for k in(-1,0,1)]; A.stump((0,.21*s,1.355),.075,(90*s,0,0))
    # ---- трость: чёрный лак, набалдашник с льдинкой внутри латунной короны
    W=Part('weapon',(.4,-.428,.965)); p0=Vector((.34,-.428,1.22)); p1=Vector((.52,-.43,.0)); L=lambda t: tuple(p0+(p1-p0)*t); W.tube([L(.05),L(.5),L(.94)],[.0185,.017,.0145],blk,seg=12,sub=3); W.tube([L(.9),L(.96),L(1.0)],[.018,.018,.008],br,seg=12,sub=2); rt=(0,-8.4,0); W.torus(L(.09),.021,.007,br,rt,seg=18,s2=6); W.torus(L(.3),.02,.005,br,rt,seg=18,s2=6); W.lathe(L(.06),[(.018,-.01),(.03,.0),(.036,.02),(.03,.035),(0,.04)],br,rt,seg=20); W.ball(L(-.012),.042,gem,seg=20); [W.tube([tuple(Vector(L(.035))+Vector((.033*C(a),.033*S(a),0))),tuple(Vector(L(-.012))+Vector((.045*C(a),.045*S(a),0))),tuple(Vector(L(-.05))+Vector((.012*C(a),.012*S(a),0)))],[.006,.006,.003],br,seg=6,sub=5) for a in[2*pi*k/5 for k in range(5)]]; W.ball(L(-.052),.011,br,seg=8)
    n='glob'+(f'_o{o}' if o else ''); k=1.04; at_=(.02,0,1.8*k); PORT[0]=dict(at=at_,**{'from':(3.0,-1.35,1.8*k+.72)},rim=RIM['glob']); build(n,1536,k,preview=0,ang=56)
# портрет: шар накрываем стеклом и бросаем внутрь снег
_p=lib.portrait
def pt(n,objs,img):
    sc=bpy.context.scene; k=1.04; ex=[]
    def add(bm,m,loc): me=bpy.data.meshes.new('g'); bm.to_mesh(me); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.materials.append(m); ob=bpy.data.objects.new('g',me); ob.location=loc; sc.collection.objects.link(ob); ex.append(ob)
    g=bpy.data.materials.new('gl')
    if g.node_tree is None: g.use_nodes=True
    N=g.node_tree.nodes; K=g.node_tree.links; N.clear(); o=N.new('ShaderNodeOutputMaterial'); lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.32; pw=N.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=1.5; t=N.new('ShaderNodeBsdfTransparent'); e=N.new('ShaderNodeEmission'); e.inputs[0].default_value=(.55,.85,1.25,1); e.inputs[1].default_value=.9; mx=N.new('ShaderNodeMixShader'); gs=N.new('ShaderNodeBsdfGlossy'); gs.inputs['Roughness'].default_value=.07; ad=N.new('ShaderNodeMixShader'); ad.inputs[0].default_value=.12; K.new(lw.outputs[1],pw.inputs[0]); K.new(pw.outputs[0],mx.inputs[0]); K.new(t.outputs[0],mx.inputs[1]); K.new(e.outputs[0],mx.inputs[2]); K.new(mx.outputs[0],ad.inputs[1]); K.new(gs.outputs[0],ad.inputs[2]); K.new(ad.outputs[0],o.inputs[0])
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=64,v_segments=40,radius=GR*k); add(bm,g,(0,0,GZ*k)); w=bpy.data.materials.new('fl')
    if w.node_tree is None: w.use_nodes=True
    b=w.node_tree.nodes.get('Principled BSDF'); fc={'glob':(1,1,1,1),'glob_o1':(1,.5,.12,1),'glob_o2':(.6,.9,1.3,1)}[n]
    if b: b.inputs['Base Color'].default_value=fc; b.inputs['Emission Color'].default_value=fc; b.inputs['Emission Strength'].default_value=.6
    import random; random.seed(4)
    for i in range(46):
        v=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*GR*k*.93*random.random()**.4
        if v.z<-.12: continue
        bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=random.uniform(.005,.012)); add(bm,w,(v.x,v.y,GZ*k+v.z))
    _p(n,objs,img)
    for ob in ex: bpy.data.objects.remove(ob)
lib.portrait=pt
# ---------- стекло и лёд: шар, купол, крыша вагона, осколки, латунные кольца, град и сосульки ----------
def glo25():
    reset(); PORT[0]=None; CALM[0]=.4; w=mat('#dff2ff',light='#ffffff',dark='#a0c8e8'); br=mat('#c8923a',1,light='#fff0b8',dark='#54340f'); brd=mat('#8f6424',1,0,'rust',light='#dcae58',dark='#38220a'); ice=mat('#9ad8f4',.1,.3,light='#ffffff',dark='#3a86c0'); ic2=mat('#d8f4ff',.1,.35,light='#ffffff',dark='#78b8e0'); wh=mat('#f4f9ff',0,0,'paint',light='#ffffff',dark='#a0b8dc')
    P=Part('steklo',(0,0,0)); P.ball((0,0,0),1,w,seg=48)
    P=Part('kupol',(0,0,0)); P.lathe((0,0,0),[(C(k*pi/2/18),S(k*pi/2/18)) for k in range(18)]+[(0,1)],w,seg=72)
    P=Part('krysha',(0,0,0)); g=[[(x,2.62*S(a),.0+.62*C(a)) for a in[-pi/2+pi*k/14 for k in range(15)]] for x in(-4.9,-2.45,0,2.45,4.9)]; bm=bmesh.new(); V=[[bm.verts.new(p) for p in r] for r in g]; [bm.faces.new((a[i],a[i+1],b[i+1],b[i])) for a,b in zip(V,V[1:]) for i in range(14)]; bmesh.ops.recalc_face_normals(bm,faces=bm.faces); [f.normal_flip() for f in bm.faces if f.normal.z<0]; P._add(bm,w,Matrix())
    for n,ol in(('osk1',[(-.5,-.3),(.1,-.5),(.55,.05),(.0,.55),(-.35,.3)]),('osk2',[(-.2,-.6),(.3,-.2),(.12,.7)]),('osk3',[(-.45,-.15),(.2,-.4),(.5,.2),(-.1,.3)])):
        P=Part(n,(0,0,0)); P.plate(ol,-.03,.06,w,bev=.012)
    # латунное кольцо купола: радиус 1, в игре тянется; клёпки и звёзды
    P=Part('koltso',(0,0,0)); P.lathe((0,0,0),[(1.03,-.02),(1.035,.012),(1.02,.03),(1.0,.034),(.985,.03),(.975,.01),(.98,-.02)],br,seg=120); [P.ball((1.022*C(a),1.022*S(a),.022),(.009,.009,.007),brd,seg=7) for a in[2*pi*k/60 for k in range(60)]]; [P.plate(star(.03),0,.01,br,(1.03*C(a),1.03*S(a),.012),(68,0,90+deg(a)),.002) for a in[2*pi*k/12 for k in range(12)]]
    # цоколь малого шара: ступенчатый, с табличкой
    P=Part('tsokol',(0,0,0)); P.lathe((0,0,0),[(1.0,-.02),(1.0,.05),(.95,.08),(.93,.13),(.88,.15),(.84,.13),(.84,-.02)],br,seg=72); P.torus((0,0,.07),.975,.022,brd,seg=72,s2=8); [P.ball((.96*C(a),.96*S(a),.11),.022,brd,seg=8) for a in[2*pi*k/28 for k in range(28)]]; [P.plate(star(.05),0,.02,br,(1.0*C(a),1.0*S(a),.02),(80,0,90+deg(a)),.004) for a in[2*pi*(k+.5)/8 for k in range(8)]]
    P=Part('grad',(0,0,0)); P.ball((0,0,0),(.16,.15,.15),ic2,seg=16,jit=.05,js=9); [P.ball((.1*C(a),.1*S(a),.05*(-1)**k),.07,ice,seg=9,jit=.02,js=12) for k,a in enumerate([2*pi*j/5 for j in range(5)])]
    P=Part('sosul',(0,0,0)); P.tube([(0,0,.0),(.01,0,.3),(-.012,.01,.75),(.0,0,1.15)],[.004,.062,.115,.15],ice,seg=9,sub=5,jit=.012,js=7); P.tube([(.09,.03,.45),(.11,.03,.8),(.09,.02,1.12)],[.004,.05,.075],ic2,seg=8,sub=4); P.tube([(-.08,-.06,.62),(-.1,-.07,.9),(-.07,-.05,1.12)],[.004,.04,.065],ic2,seg=8,sub=4); P.ball((0,0,1.14),(.19,.18,.08),wh,seg=14,jit=.02,js=9); [P.torus((0,0,.3+.2*k),.066+.024*k,.009,ic2,seg=16,s2=5,jit=.008,js=12) for k in range(4)]
    build('glo25',1024,preview=0,ang=46)
if __name__=='__main__':
    for k in (sys.argv[1:] or ['0','1','2','p']):
        if k=='p': glo25()
        else: O[0]=int(k); glob()
