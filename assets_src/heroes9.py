# Михалыч: крепкий пузатый мужик в заляпанной майке, рыжая борода с седыми прядями, густые брови, новогодний колпак и разбитая бутылка
import heroes4 as h4; from heroes4 import *
pi=math.pi; O=h4.O; RIM.update(mihal=(.75,1,.35)); C=math.cos; S=math.sin
def bare(s,sk,hair,c,ax,r,cuffm=None,nail=None,claw=0):   # голая накачанная рука. c — центр кулака, ax — ось того, что в нём зажато, r — толщина хвата
    y=.5*s; z=1.37; P=Part('armL' if s>0 else 'armR',(0,y,z)); el=Vector((.13,.665*s,1.05)); c=Vector(c); a=Vector(ax).normalized(); fd=(c-el).normalized(); f=(fd-a*fd.dot(a)).normalized(); o=a.cross(f)*1.0
    if o.y*s<0: o=-o                       # o смотрит наружу от тела, f вперёд по предплечью
    wr=c-f*(r+.075)+o*.02; mid=el.lerp(wr,.38)+Vector((0,.012*s,.0))
    P.ball((0,y*.98,z+.01),(.18,.172,.175),sk,seg=20); P.ball((.0,y*1.09,z-.05),(.135,.12,.16),sk,rot=(14*s,0,0),seg=16)   # дельта
    P.tube([(0,y*.98,z),(.03,y*1.17,z-.13),tuple(el)],[.142,.15,.108],sk,seg=16,sub=6); P.ball((.062,y*1.155,z-.15),(.105,.118,.135),sk,rot=(0,18,0),seg=18)   # плечо и бицепс
    P.ball(tuple(el),(.108,.106,.108),sk,seg=16); P.tube([tuple(el),tuple(mid),tuple(el.lerp(wr,.78)),tuple(wr),tuple(c-f*(r+.0)+o*.035)],[.105,.12,.088,.068,.06],sk,seg=18,sub=5)   # предплечье сужается к запястью
    d=(wr-el).normalized()
    if cuffm: e_=d.to_track_quat('Z','Y').to_euler(); P.torus(tuple(wr-d*.03),.074,.019,cuffm,[math.degrees(q) for q in e_],seg=22,s2=8)
    # ладонь лежит на внешней стороне рукояти, пальцы обхватывают её спереди и возвращаются к ладони, большой палец сверху навстречу
    at=lambda t,h,k=1.: c+a*h+(o*C(t)+f*S(t))*(r+.037)*k
    M_=Matrix((f,o,a)).transposed(); e_=[math.degrees(q) for q in M_.to_euler()]; P.ball(tuple(c+o*(r+.036)-f*(r*.55+.01)),(.112,.052,.118),sk,rot=e_,seg=20); P.ball(tuple(c-f*(r+.03)+o*.03),(.066,.058,.1),sk,rot=e_,seg=16)
    if claw:   # свободная рука: пальцы полусогнуты граблями, подушечки смотрят на пузо
        for k in range(4):
            h=(1.5-k)*.054; sp=(1.5-k)*.007; w=(.033,.035,.034,.029)[k]; l=(.93,1.02,1.,.86)[k]; T_=[c+a*(h+sp*q)+o*x*1.+f*y*l for q,(x,y) in enumerate(((.05,.0),(.062,.05),(.05,.105),(.012,.142),(-.035,.15)))]; P.tube([tuple(t) for t in T_],[w*1.12,w*1.12,w*1.04,w*.98,w*.88],sk,seg=10,sub=4); P.ball(tuple(T_[1]+o*.004),(w*1.2,)*3,sk,seg=10); P.ball(tuple(T_[-1]),(w*.86,)*3,sk,seg=10)
        P.ball(tuple(c+a*.115+f*.105-o*.045),(.031,)*3,sk,seg=10); P.tube([tuple(c-f*(r+.03)+o*.02+a*.06),tuple(c+a*.115+f*.01+o*.01),tuple(c+a*.13+f*.065-o*.02),tuple(c+a*.115+f*.105-o*.045)],[.047,.041,.035,.023],sk,seg=11,sub=4); P.stump((0,y*.84,z),.13,(90*s,0,0)); return P,c,a
    for k in range(4):
        h=(1.5-k)*.053; w=(.0335,.035,.034,.03)[k]; L=(3.75,3.95,3.85,3.55)[k]; T_=[.35+(L-.35)*q/6 for q in range(7)]; P.tube([tuple(at(t,h,1+.06*S(t*2))) for t in T_],[w*1.12,w*1.1,w,w*1.06,w*.95,w*.95,w*.72],sk,seg=10,sub=3); P.ball(tuple(at(.62,h)+(o*C(.62)+f*S(.62))*.007),(w*1.18,)*3,sk,seg=10); P.ball(tuple(at(1.85,h)+(o*C(1.85)+f*S(1.85))*.004),(w*1.12,)*3,sk,seg=10)
    P.tube([tuple(c-f*(r+.03)+o*.03+a*.055),tuple(at(-1.35,.105,1.12)),tuple(at(-2.3,.122,1.02)),tuple(at(-3.15,.105,1.0))],[.046,.041,.036,.026],sk,seg=11,sub=4); P.ball(tuple(at(-2.95,.112,1.0)+(o*C(-2.95)+f*S(-2.95))*.02),(.017,.017,.014),nail,seg=8)
    P.stump((0,y*.84,z),.13,(90*s,0,0)); return P,c,a
def splat(P,x,y,z,r,m):   # плоская клякса на майке: ложится на поверхность пуза
    c=Vector((.205,0,1.05)); R_=Vector((.452,.488,.325)); d=Vector((x,y,z))-c; k=1/math.sqrt(sum((d[i]/R_[i])**2 for i in range(3)))
    if z>1.25: c=Vector((.2,.165*(1 if y>0 else -1),1.31)); R_=Vector((.17,.21,.15)); d=Vector((x,y,z))-c; k=1/math.sqrt(sum((d[i]/R_[i])**2 for i in range(3)))
    d=d*k; n=Vector([d[i]/R_[i]**2 for i in range(3)]).normalized(); e=n.to_track_quat('Z','Y'); an=[math.degrees(q) for q in e.to_euler()]
    P.plate([(r*(1+.28*S(j*3+x*40)+.16*C(j*5))*C(2*pi*j/18),r*(1+.28*S(j*3+x*40)+.16*C(j*5))*S(2*pi*j/18)) for j in range(18)],-.02,.026,m,tuple(c+d),an,.003)
    for j in range(3): a=j*2.1+x*9; q=e@Vector((C(a)*r*1.7,S(a)*r*1.7,0)); w=d+q; w=w*(1/math.sqrt(sum((w[i]/R_[i])**2 for i in range(3)))); P.ball(tuple(c+w),(r*.2,)*3,m,seg=7)
def link(P,a,b,r,m,tie):   # одна сосиска между двумя точками
    a,b=Vector(a),Vector(b); c=(a+b)/2; d=(b-a); u=d.normalized(); n=Vector((0,0,1)) if abs(u.z)<.8 else Vector((1,0,0)); P.tube([a+u*.012,a+u*d.length*.22+n*r*.12,c+n*r*.3,b-u*d.length*.22+n*r*.12,b-u*.012],[r*.35,r*.95,r,r*.95,r*.35],m,seg=11,sub=3); P.ball(a,r*.3,tie,seg=6)
def mihal():
    reset(); o=O[0]
    sk=mat('#d29a78',0,0,'paint',dark='#8a4a3a',light='#ffd2b0',edge=.35,k=.6); red_=mat('#c8584a',0,0,'paint',light='#ff9a80'); hair=mat('#7a4526',0,0,'fur'); gin=mat('#c0501c',0,0,'fur',dark='#6a240c',light='#ff9a4a',edge=.4); gry=mat('#c4c2c8',0,0,'fur',dark='#6a6874',light='#ffffff',edge=.4); blk=mat('#1c181e'); br=mat(BR,1); st=mat('#9aa2b2',1,light='#f0f4ff')
    shirt=pick(mat('#a89d80',0,0,'cloth',dark='#5a4c34',light='#d8cda8',edge=.3),mat('#bdb6a8',0,0,'cloth',dark='#77705f',light='#ece6d8',edge=.3),mat('#cfc8b2',0,0,'cloth',dark='#7d6f52',light='#f6f0dc')); shd=pick(mat('#9c9478',0,0,'cloth'),mat('#a8a294',0,0,'cloth'),mat('#e9dcc0',0,0,'cloth')); hat=pick(mat('#b01e28',0,0,'cloth',dark='#5a0a14',light='#ff6a5a'),mat('#f2efe8',0,0,'cloth',dark='#a09a90',light='#ffffff'),mat('#cbb894',0,0,'fur',dark='#8a7450',light='#f4e6c6')); fur=mat('#efe8dc',0,0,'fur',dark='#8f8898',light='#ffffff',edge=.25)
    pant=pick(mat('#26345c',0,0,'cloth',light='#6a80c8'),mat('#3a3a44',0,0,'cloth',light='#84849a'),mat('#f0ead8',0,0,'cloth',dark='#a89a7c',light='#ffffff')); saus=mat('#c4502e',0,0,'paint',dark='#6e1f12',light='#ffa27a',edge=.5,k=.5); tie=mat('#8a5a34'); grn=mat('#2f8f45',0,.12,'paint',dark='#0c3a1c',light='#a8ffb0',edge=.6); grl=mat('#7fe08a',0,.45,light='#e4ffe0'); tin=[mat(c,0,.25,light=l) for c,l in(('#e0a820','#ffe27a'),('#c41c30','#ff6a78'),('#1f9a4a','#7af0a0'))]
    # ноги: треники с лампасами, шерстяные носки и тапки (у повара сапоги, у банщика полотенце и сланцы)
    for s in(1,-1):
        y=.2*s; P=Part('legL' if s>0 else 'legR',(0,y,.82))
        if o==2: P.tube([(0,y,.84),(.03,y,.52),(0,y,.2),(0,y,.1)],[.17,.13,.105,.085],sk,seg=14)
        else: P.tube([(0,y,.85),(.035,y,.52),(.0,y,.23)],[.2,.175,.145],pant,seg=14); P.torus((.0,y,.21),.13,.035,pant,seg=16,s2=7)
        if o==0: [P.tube([(-.01,y+(.198+.0)*s+dy*s,.83),(.03+dy,y+(.176)*s,.52),(-.0+dy,y+.148*s,.24)],.011,fur,seg=5) for dy in(-.018,.018)]; P.tube([(0,y,.23),(0,y,.1)],[.115,.1],mat('#8f8a94',0,0,'cloth'),seg=12); [P.torus((0,y,.15+.035*k),.112,.008,mat('#b03a3a',0,0,'cloth'),seg=16,s2=5) for k in(0,1)]
        if o==1: P.tube([(0,y,.36),(0,y,.12)],[.17,.145],blk,seg=12); P.ball((.1,y,.1),(.27,.145,.12),blk,seg=14)
        else: P.ball((.09,y,.085),(.24,.125,.085),mat('#8f8a94',0,0,'cloth') if o==0 else sk,seg=14); P.box((.09,y,.022),(.52,.28,.045),mat('#5a2f22') if o==0 else mat('#3a5aa8'),bev=.02); P.tube([(.1,y+.135*s,.03),(.14,y+.1*s,.13),(.16,y,.165),(.14,y-.1*s,.13),(.1,y-.135*s,.03)],[.05]*5,mat('#7a3a28',0,0,'cloth') if o==0 else mat('#4a70c8'),seg=8,flat=.4)
        P.box((.1,y,.022),(.5,.29,.044),mat('#2a1a18'),bev=.02) if o==1 else None; P.stump((0,y,.86),.14)
    # корпус: широкая грудь, плечи и большое пузо, которое вылезает из-под майки
    T=Part('torso',(0,0,.85)); T.lathe((0,0,.6),[(0,0),(.4,0),(.46,.06),(.47,.2),(.45,.4),(.44,.6),(.41,.78),(.3,.9),(.14,.98),(0,.99)],sk if o==2 else shirt,sc=(.86,1.12,1),seg=34); T.ball((.2,0,.985),(.44,.475,.34),sk,seg=32)
    [T.ball((.2,.165*s,1.31),(.17,.21,.15),sk if o==2 else shirt,rot=(0,24,0),seg=20) for s in(1,-1)]; [T.ball((-.05,.3*s,1.44),(.2,.19,.11),sk,rot=(-16*s,0,0),seg=16) for s in(1,-1)]
    if o<2:
        T.ball((.205,0,1.05),(.452,.488,.325),shirt,seg=36); T.torus((.185,0,.862),.42,.02,shd,(0,-9,0),sc=(.97,1.08,1),seg=40,s2=6)   # майка натянута на пузо, снизу полоска голого живота
        T.lathe((0,0,1.4),[(.36,-.02),(.3,.08),(.19,.135),(.13,.17),(0,.18)],sk,sc=(.88,1.1,1),seg=26); [T.tube([(.31,.13*s,1.36),(.2,.2*s,1.51),(-.02,.235*s,1.565),(-.24,.17*s,1.43)],[.05,.047,.045,.05],shirt,seg=9,flat=.4) for s in(1,-1)]; T.tube([(.31,.17,1.36),(.385,.0,1.3),(.31,-.17,1.36)],.017,shd,seg=7)
    if o==0:
        for x,y,z,r,c in((.585,.12,1.1,.075,'#7a3a1c'),(.6,-.07,1.02,.05,'#a02a1c'),(.52,-.24,1.14,.085,'#8a6a2c'),(.5,.27,1.0,.06,'#a02a1c'),(.43,.1,1.32,.05,'#6a4a22'),(.45,-.12,1.29,.036,'#a02a1c')): splat(T,x,y,z,r,mat(c,0,0,'cloth',edge=.1))
    if o==1:   # белый китель нараспашку, фартук с карманом, пятна соуса, половник на поясе
        cw=mat('#d8d4cc',0,0,'cloth',dark='#8a857a',light='#ffffff',edge=.25); T.lathe((-.05,0,.62),[(.44,0),(.475,.1),(.47,.4),(.455,.62),(.42,.8),(.3,.9)],cw,sc=(.84,1.13,1),seg=30); [T.tube([(.26,.3*s,1.45),(.42,.33*s,1.2),(.4,.4*s,.9),(.3,.43*s,.64)],[.06,.075,.075,.05],cw,seg=9,flat=.4) for s in(1,-1)]; [T.ball((.455-.03*k,.31+.03*k,1.24-.13*k),.026,br,seg=9) for k in range(4)]
        T.torus((0,0,1.5),.2,.06,mat('#b01e28',0,0,'cloth'),sc=(1.1,1.15,1),seg=24); T.tube([(.2,.04,1.47),(.3,.08,1.38),(.36,.12,1.26)],[.05,.05,.02],mat('#b01e28',0,0,'cloth'),seg=8,flat=.5)
        for x,y,z,r,c in((.585,.1,1.1,.07,'#b0241a'),(.6,-.09,1.03,.05,'#b0241a'),(.5,-.25,1.12,.07,'#c08a2a')): splat(T,x,y,z,r,mat(c,0,0,'cloth',edge=.1))
    if o==2:   # банщик: полотенце на бёдрах, мишура вместо шарфа, листья от веника на пузе
        tw=mat('#c2303a',0,0,'cloth',light='#ff8a7a'); T.lathe((.02,0,.56),[(.0,0),(.47,0),(.5,.08),(.49,.24),(.46,.28),(0,.28)],fur,sc=(.95,1.1,1),seg=32); [T.torus((.02,0,.6+.05*k),.49,.014,tw,sc=(.96,1.11,1),seg=32,s2=5) for k in(0,1)]; T.tube([(.4,-.24,.84),(.5,-.28,.7),(.46,-.3,.52)],[.05,.07,.03],fur,seg=8,flat=.5)
        for k in range(26): a=k*2*pi/26; T.ball((.02+.27*C(a)+.05*C(k*3),.31*S(a),1.47-.06*max(0,C(a))+.02*S(k*5)),(.05,.05,.05),tin[k%3],seg=7,jit=.02,js=9)
        lf=mat('#3f8f3a',0,0,'cloth',light='#a8e07a'); [T.plate([(0,-.045),(.028,-.01),(.022,.03),(0,.055),(-.022,.03),(-.028,-.01)],0,.006,lf,c,(20,68,r),.002) for c,r in(((.585,.12,1.06),20),((.55,-.2,1.13),70),((.44,.05,1.33),-30))]; T.ball((.585,0,.95),(.02,.03,.032),mat('#8a4a3a'),seg=9)
    if o<2: T.torus((.03,0,.77),.445,.042,pant if o==0 else blk,sc=(.95,1.06,1.3),seg=34); T.ball((.555,0,.845),(.02,.03,.03),mat('#8a4a3a'),seg=9)
    if o==0: T.tube([(.45,.03,.77),(.5,.05,.69),(.48,.06,.6)],[.013,.012,.012],fur,seg=5); T.tube([(.45,-.03,.77),(.51,-.05,.7),(.49,-.07,.63)],[.013,.012,.012],fur,seg=5)
    # голова: широкая шея, красный нос, насупленные брови
    H=Part('head',(0,0,1.5)); H.tube([(-.02,0,1.46),(0,0,1.6)],[.175,.17],sk,seg=16); H.ball((.03,0,1.7),(.23,.215,.235),sk,seg=26); H.ball((.08,0,1.6),(.19,.205,.13),sk,seg=20); H.ball((.268,0,1.692),(.075,.07,.062),red_,seg=14); [H.ball((.25,.05*s,1.68),(.045,.035,.036),red_,seg=10) for s in(1,-1)]; [H.ball((.19,.125*s,1.665),(.07,.065,.055),red_,seg=12) for s in(1,-1)]; [H.ball((.0,.222*s,1.7),(.055,.035,.075),sk,seg=12) for s in(1,-1)]
    eyes(H,.205,.086,1.752,.046); [H.ball((.222,.088*s,1.783),(.05,.062,.022),sk,rot=(14*s,12,0),seg=12) for s in(1,-1)]
    for s in(1,-1):   # брови-кусты, сведены к переносице
        H.tube([(.262,.018*s,1.785),(.282,.075*s,1.822),(.24,.15*s,1.848),(.18,.195*s,1.835)],[.03,.044,.036,.008],gin,seg=9,jit=.012,js=12); [H.tube([(.262-.008*k,(.012+.026*k)*s,1.80+.009*k),(.312-.018*k,(.014+.029*k)*s,1.822+.006*k+.008*S(k*4)),(.31-.02*k,(.03+.03*k)*s,1.85+.002*k)],[.025,.02,.003],gry if k%3==1 else gin,seg=6,sub=3,jit=.006,js=16) for k in range(7)]
    # борода: рыжие и седые пряди через одну, усы щёткой
    H.ball((.13,0,1.545),(.155,.19,.1),gin,seg=22,jit=.02,js=14)
    for r,(z0,l,n,rad) in enumerate(((1.6,.15,11,.05),(1.545,.115,9,.046))):   # два ряда прядей, у каждой острый кончик
        for k in range(n):
            a=(k/(n-1)-.5)*(170 if r==0 else 130); m=gry if (k+r)%3==1 else gin; ca,sa=C(math.radians(a)),S(math.radians(a)); q=l*(1-.0022*abs(a))+.02*S(k*7+r); b=.03*S(k*5+r*2); H.tube([(.07+.11*ca,.185*sa,z0+.03),(.1+.175*ca,.205*sa+b*.4,z0-.05),(.105+.17*ca,.19*sa+b,z0-.06-q)],[rad*.9,rad,.003],m,seg=7,sub=4,jit=.01,js=16)
    for s in(1,-1):   # пышные усы
        for k in range(4): H.tube([(.29-.01*k,(.01+.01*k)*s,1.655-.008*k),(.325-.018*k,(.06+.028*k)*s,1.632-.012*k),(.285-.02*k,(.125+.03*k)*s,1.575-.004*k)],[.026,.033,.003],gry if k==1 else gin,seg=7,sub=4,jit=.006,js=16)
    H.tube([(.275,-.04,1.592),(.29,0,1.588),(.275,.04,1.592)],.012,blk,seg=5)
    if o==0:   # колпак набекрень, с помпоном и гирляндой
        H.tufts((-.01,0,1.865),.225,fur,18,.066,(1.06,1.02,1),z=.9); H.tube([(-.01,0,1.86),(-.03,-.02,2.0),(-.1,-.1,2.13),(-.2,-.24,2.13),(-.25,-.34,2.0)],[.225,.19,.13,.08,.035],hat,seg=18,sub=5,jit=.008); H.ball((-.255,-.355,1.95),(.072,.072,.072),fur,seg=12,jit=.02,js=10); [H.ball((.2*C(a)-.03,.2*S(a),1.965+.03*S(a*2)),.026,mat(c,0,1),seg=8) for a,c in((-1.2,'#ff4a3a'),(-.6,'#ffd23a'),(0,'#4aff7a'),(.6,'#4ab0ff'),(1.2,'#ff4a3a'))]; H.tube([(.2*C(a)-.03,.2*S(a),1.98+.03*S(a*2)) for a in(-1.4,-.7,0,.7,1.4)],.007,blk,seg=4)
    if o==1:   # поварской колпак с мишурой
        H.cyl((-.01,0,1.93),.222,.17,hat,seg=26,bev=.02); [H.ball((-.01+.13*C(a),.13*S(a),2.1+.02*S(a*3)),(.125,.125,.12),hat,seg=14) for a in [k*pi/3 for k in range(6)]]; H.ball((-.01,0,2.16),(.16,.16,.12),hat,seg=14)
        for k in range(22): a=k*2*pi/22; H.ball((-.01+.228*C(a),.228*S(a),1.875+.012*S(k*5)),(.034,.034,.034),tin[k%3],seg=6,jit=.012,js=12)
        H.ball((.225,0,1.95),(.02,.05,.05),tin[1],seg=8)
    if o==2:   # банная шапка из войлока со звездой
        H.lathe((-.01,0,1.8),[(.315,-.02),(.3,.02),(.24,.07),(.215,.16),(.15,.28),(.05,.36),(0,.365)],hat,(0,-5,0),seg=26,jit=.01); H.torus((-.01,0,1.795),.305,.018,mat('#b01e28',0,0,'cloth'),(0,-5,0),seg=30,s2=6); H.plate([((.075 if k%2==0 else .032)*S(pi*k/5),(.075 if k%2==0 else .032)*C(pi*k/5)) for k in range(10)],-.012,.024,mat('#ff3a2a',0,.5),(.215,0,1.96),(90,0,75),.004); H.ball((-.03,0,2.18),(.05,.05,.05),tin[0],seg=10)
    H.stump((0,0,1.5),.13,(180,0,0))
    cu=pick(None,mat('#f0ece4',0,0,'cloth',light='#ffffff'),None); nl=mat('#f0c0a0',0,0,light='#ffe8d8'); bare(1,sk,hair,(.5,.5,1.0),(.25,-.06,1),.018,cu if o==1 else (br if o==0 else None),nl,1); ha=(.5,-.56,1.03); A,q,ax=bare(-1,sk,hair,ha,(.66,.03,.75),.04,cu,nl)   # хват ровный: ладонь снаружи, пальцы спереди, большой сверху
    # оружие: бутылка зажата за горлышко, донышка нет, рваный край смотрит вперёд
    W=Part('weapon',ha); e_=[math.degrees(k) for k in ax.to_track_quat('Z','Y').to_euler()]; gl2=pick(grn,mat('#5a2a14',0,.12,'paint',dark='#241008',light='#ffb070',edge=.6),mat('#3a78a8',0,.12,'paint',dark='#12304a',light='#c0ecff',edge=.6)); gll=pick(grl,mat('#ffb060',0,.4,light='#fff0d0'),mat('#a0e0ff',0,.45,light='#ffffff')); lab=pick(mat('#e8d8a8',0,0,'cloth'),mat('#c02a2a',0,0,'cloth'),mat('#f0f4fa',0,0,'cloth')); q0=q-ax*.15
    W.lathe(tuple(q0),[(0,0),(.04,0),(.044,.012),(.044,.034),(.036,.042),(.036,.2),(.046,.26),(.084,.33),(.098,.38),(.1,.56),(.092,.56),(.09,.4),(.03,.3),(0,.29)],gl2,e_,seg=26); W.lathe(tuple(q0),[(.1005,.4),(.103,.404),(.103,.505),(.1005,.51)],lab,e_,seg=26); W.lathe(tuple(q0),[(.0375,.225),(.0395,.228),(.044,.248),(.041,.252)],lab,e_,seg=20)
    u=ax.cross(Vector((0,0,1))).normalized(); v=u.cross(ax)
    for k in range(10):   # осколки разной высоты, плоские и острые
        a=k*2*pi/10; L=(.17,.06,.21,.1,.14,.05,.19,.08,.12,.07)[k]; rd=u*C(a)+v*S(a); tg=-u*S(a)+v*C(a); b=q0+ax*.545+rd*.095; w=.034; W.tube([tuple(b-tg*w*.0),tuple(b+ax*L*.45+rd*.003+tg*.006),tuple(b+ax*L+rd*.01+tg*.014*S(k*3))],[w,w*.62,.001],gll if k%2 else gl2,seg=6,sub=2,flat=.32)
    n='mihal'+(f'_o{o}' if o else ''); PORT[0]={'at':(.06,0,1.66),'from':(3.4,-1.8,2.15),'rim':RIM['mihal']}; build(n,1536,1.03,ang=62)
if __name__=='__main__':
    for k in (sys.argv[1:] or ['0','1','2']): O[0]=int(k); PORT[0]=None; mihal()
