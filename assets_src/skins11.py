# Скины поезда версии 8.6: у каждого свои материалы (узоры прямо в краске) и своя лепнина на паровозе и вагонах
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *; import lib, train2 as t2
C,S,PI=math.cos,math.sin,math.pi; V=Vector
NAMES=['','Пряничный экспресс','Снежная королева','Золотой век','Красный дракон','Щелкунчик','Поезд Крампуса']
def pat(m,kind,c2,sc=1,w=.12,em=None,al=1):   # узор поверх готового материала: полосы, чешуя, трещины, ромбы, лучи, снежинки
    if '_pt' in m: return m
    m['_pt']=1; nt=m.node_tree; N=nt.nodes; L=nt.links; e=N[m['_em']]; src=e.inputs[0].links[0].from_socket
    def n(t,**k):
        o=N.new(t)
        for a,b in k.items(): setattr(o,a,b)
        return o
    def M(op,a,b=None,c=None):
        o=n('ShaderNodeMath',operation=op)
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): o.inputs[i].default_value=v
            else: L.new(v,o.inputs[i])
        return o.outputs[0]
    g=n('ShaderNodeNewGeometry'); s=n('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'],s.inputs[0]); x,y,z=s.outputs; u=M('MULTIPLY',x,sc); wv=M('MULTIPLY',M('ADD',z,M('ABSOLUTE',y)),sc)
    if kind=='stripe': f=M('LESS_THAN',M('FRACT',M('ADD',u,wv)),w)
    elif kind=='ring': f=M('LESS_THAN',M('FRACT',u),w)
    elif kind=='scale':
        row=M('FLOOR',wv); fx=M('SUBTRACT',M('FRACT',M('ADD',u,M('MULTIPLY',row,.5))),.5); fy=M('FRACT',wv); d=M('SQRT',M('ADD',M('MULTIPLY',fx,fx),M('MULTIPLY',M('SUBTRACT',fy,1.),M('SUBTRACT',fy,1.)))); f=M('GREATER_THAN',M('ABSOLUTE',M('SUBTRACT',d,.62)),w); f=M('SUBTRACT',1.,f)
    elif kind=='diam': f=M('LESS_THAN',M('ADD',M('ABSOLUTE',M('SUBTRACT',M('FRACT',u),.5)),M('ABSOLUTE',M('SUBTRACT',M('FRACT',wv),.5))),w)
    elif kind=='line': f=M('LESS_THAN',M('ABSOLUTE',M('SUBTRACT',M('ADD',M('ABSOLUTE',M('SUBTRACT',M('FRACT',u),.5)),M('ABSOLUTE',M('SUBTRACT',M('FRACT',wv),.5))),.42)),w)
    elif kind=='ray':
        a=M('ARCTAN2',M('SUBTRACT',M('FRACT',wv),.02),M('SUBTRACT',M('FRACT',u),.5)); f=M('LESS_THAN',M('FRACT',M('MULTIPLY',a,3.6)),w)
    else:
        v=n('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=sc; mp=n('ShaderNodeTexNoise'); mp.inputs['Scale'].default_value=2.2; L.new(g.outputs['Position'],mp.inputs['Vector']); ad=n('ShaderNodeVectorMath',operation='MULTIPLY_ADD'); L.new(mp.outputs[1],ad.inputs[0]); ad.inputs[1].default_value=(.35,.35,.35); L.new(g.outputs['Position'],ad.inputs[2]); L.new(ad.outputs[0],v.inputs['Vector']); f=M('LESS_THAN',v.outputs[0],w)
    f=M('MULTIPLY',f,al); mx=n('ShaderNodeMix',data_type='RGBA'); L.new(f,mx.inputs[0]); L.new(src,mx.inputs[6]); c=hexc(c2); lum=n('ShaderNodeRGBToBW'); L.new(src,lum.inputs[0]); sh=M('ADD',M('MULTIPLY',lum.outputs[0],1.4),.55 if not em else .9); vc=n('ShaderNodeVectorMath',operation='SCALE'); vc.inputs[0].default_value=c; L.new(sh,vc.inputs['Scale']); L.new(vc.outputs[0],mx.inputs[7]); L.new(mx.outputs[2],e.inputs[0])
    if em is not None:
        q=N[m['_mk']]; b=tuple(q.inputs[0].default_value); m2=n('ShaderNodeMix',data_type='RGBA'); L.new(f,m2.inputs[0]); m2.inputs[6].default_value=b; m2.inputs[7].default_value=(0,em,.3,1); L.new(m2.outputs[2],q.inputs[0])
    return m
def ms(v):   # палитра поезда
    d=dict(brd=mat('#6d4a1c',1,0,'rust'),ir=mat('#3b3a44',1,0,'rust',k=.5),irl=mat('#6b6b78',1),wd=mat('#6b4022',0,0,'wood',k=.45,light='#b07a45'),wdd=mat('#40261a',0,0,'wood',k=.45),blk=mat('#19171e'),gl=mat('#ff7a1f',0,1,light='#ffd977'),wn=mat('#ffd27a',0,1),cu=mat('#9a4a24',1),fl=mat('#6a4128',0,0,'paint',edge=.3,k=.5,light='#8c5a3a'),fl2=mat('#583420',0,0,'paint',edge=.3,k=.5,light='#784a2e'),lin=mat('#8a7a62',0,0,'wood',k=.4))
    if v==1: d.update(rd=pat(mat('#a8602a',0,0,'cookie',light='#e2a05c',dark='#5e2c10',k=.8),'line','#fff2e2',.55,.03),red=pat(mat('#f3e9e2',0,0,'cloth',light='#ffffff',dark='#b98a90'),'stripe','#d02438',.62,.5),br=mat('#fff3e4',0,0,'snow',light='#ffffff',dark='#c9a0a4'),brd=mat('#e86a94',0,0,'paint',light='#ffc0d6'),ir=mat('#4a2818',0,0,'paint',light='#8a5434'),irl=mat('#7a4628',0,0,'paint',light='#b8784a'),cu=mat('#46b48a',0,.05,light='#b8ffe0'),fl=mat('#8a5228',0,0,'cookie',light='#c08a50'),fl2=mat('#744220',0,0,'cookie',light='#a87440'),wd=mat('#7a3e22',0,0,'wood',light='#c07a48'))
    if v==2: d.update(rd=pat(mat('#2f6ea8',0,.04,'paint',light='#a0e0ff',dark='#12305c'),'crack','#dff6ff',2.6,.022),red=pat(mat('#1c4a86',.3,.04,'paint',light='#7ac0f0',dark='#0c2450'),'crack','#a8e4ff',1.5,.014),br=mat('#c8d8ea',1,light='#ffffff',dark='#5a7698'),brd=mat('#7a94b4',1),ir=mat('#2c3e5c',1,0,'paint',light='#6a88b0'),irl=mat('#5a7698',1,light='#c0d8f0'),cu=mat('#7fd0ff',.3,.25,light='#ffffff'),wn=mat('#c4f0ff',0,.9,light='#ffffff'),gl=mat('#5ad0ff',0,1,light='#e0fbff'),wd=mat('#3a5470',0,0,'wood',light='#8ab0cc'),wdd=mat('#24384e',0,0,'wood',light='#54748e'),fl=mat('#4a6480',0,0,'paint',light='#7a9ab4',edge=.3),fl2=mat('#3a526c',0,0,'paint',light='#6484a0',edge=.3),lin=mat('#8aa8c0',0,0,'wood'))
    if v==3: d.update(rd=pat(mat('#17151f',.2,0,'paint',light='#4a4660',dark='#07060c'),'ray','#e0ac48',.5,.16),red=pat(mat('#12232a',.3,0,'paint',light='#3a6a70',dark='#050c10'),'ring','#e8b850',.5,.05),br=mat('#e0a83c',1,light='#fff0a8',dark='#7a4a10'),brd=mat('#a87424',1),ir=mat('#201e28',1,0,'paint',light='#5a566a'),irl=mat('#4a4656',1),cu=mat('#d88a5a',1,light='#ffd8b0'),wd=mat('#3a1c14',0,0,'wood',light='#7a3a28'),wdd=mat('#24120e',0,0,'wood',light='#5a2c20'),fl=mat('#2e2a34',0,0,'paint',light='#5a5464',edge=.3),fl2=mat('#5a4a3a',0,0,'paint',light='#8a765c',edge=.3,k=.5),lin=mat('#0f4a44',0,0,'cloth',light='#3a9a8a'))
    if v==4: d.update(red=pat(mat('#b01822',0,.02,'paint',light='#ff5a4a',dark='#58060e'),'scale','#ffc448',1.7,.045),rd=pat(mat('#0f6a44',.1,.02,'paint',light='#4ad094',dark='#043820'),'scale','#e8c050',1.55,.05),br=mat('#e8a828',1,light='#fff0a0',dark='#8a4a08'),brd=mat('#a86a18',1),ir=mat('#4a1218',1,0,'paint',light='#9a3a40'),irl=mat('#8a5a2a',1),cu=mat('#e06a20',1,.05,light='#ffc080'),wd=mat('#7a1e18',0,0,'wood',light='#c8503a'),wdd=mat('#4a100e',0,0,'wood',light='#8a3024'),fl=mat('#7a2a1c',0,0,'paint',light='#b05a3a',edge=.3),fl2=mat('#64201a',0,0,'paint',light='#964a34',edge=.3))
    if v==5: d.update(rd=pat(mat('#1c3c8c',0,0,'paint',light='#5a8af0',dark='#0a1a48'),'diam','#23489e',.9,.3),red=pat(mat('#f0e8dc',0,0,'paint',light='#ffffff',dark='#a08c94'),'ring','#c8202e',.72,.5),br=mat('#e0a838',1,light='#fff0b0',dark='#80500f'),brd=mat('#a87424',1),ir=mat('#1c1a26',1,0,'paint',light='#54506a'),irl=mat('#c8202e',0,0,'paint',light='#ff7a70'),cu=mat('#d8a040',1,light='#ffe8a8'),wd=mat('#a83a28',0,0,'wood',light='#e07a58'),wdd=mat('#6a2018',0,0,'wood',light='#a84a38'),fl=mat('#8a5a34',0,0,'paint',light='#c08a58',edge=.3),fl2=mat('#744826',0,0,'paint',light='#a87448',edge=.3),lin=mat('#e8dcc4',0,0,'cloth'))
    if v==6: d.update(rd=pat(mat('#3a2a30',.1,0,'rust',light='#7a5e64',dark='#120a0c'),'crack','#ff5a18',1.9,.018,em=1.0),red=pat(mat('#2e2028',.2,0,'rust',light='#6a505a',dark='#0e080a'),'crack','#ff7a20',1.35,.02,em=1.1),br=mat('#7a4a34',1,0,'rust',light='#d89a70',dark='#2a1410'),brd=mat('#4a2c22',1,0,'rust'),ir=mat('#17131a',1,0,'rust',light='#4a4250'),irl=mat('#3a343e',1,0,'rust'),cu=mat('#a03818',1,.05,light='#ff8a50'),wn=mat('#ff7a30',0,1.1,light='#ffd090'),gl=mat('#ff4a10',0,1.2,light='#ffc060'),wd=mat('#2e1c18',0,0,'wood',light='#6a4438'),wdd=mat('#1c1010',0,0,'wood',light='#46302a'),fl=mat('#34262a',0,0,'paint',light='#5e464a',edge=.3),fl2=mat('#281c20',0,0,'paint',light='#4e383c',edge=.3),lin=mat('#4a1a1a',0,0,'cloth',light='#8a3a30'))
    return d
ALT={1:'#f6c8d4',2:'#8cc4e8',3:'#0f5248',4:'#8a141a',5:'#c8202e',6:'#3a1216'}
def paint(v):
    base=t2.mats; t2.mats=ms; lib.RC.clear(); lib.RC.update({'#35323f':ALT[v],'#f0e4c4':'#f0e4c4','#c21f2f':{1:'#e8508a',2:'#7fd8ff',3:'#e0a83c',4:'#ffc448',5:'#e0a838',6:'#ff5a18'}[v],'#8f1f2a':{1:'#e86a94',2:'#a8dcf4',3:'#0f5248',4:'#e8a828',5:'#f0e8dc',6:'#5a1016'}[v]}); lib.TEXONLY[0]=1; t2.wagon(v,f'wagon_{v}'); t2.loco(v,f'loco_{v}'); lib.TEXONLY[0]=0; lib.RC.clear(); t2.mats=base
# ---------- лепнина ----------
def star(P,c,r,k,n,rot,m,h=.04): P.plate([((r if i%2==0 else r*k)*S(PI*i/n),(r if i%2==0 else r*k)*C(PI*i/n)) for i in range(2*n)],-h/2,h,m,c,rot,.006)
def garland(P,x0,x1,y,z,m,k,r=.05,sag=.16): [P.tube([(x0+(x1-x0)*(i+q/6)/k,y,z-sag*S(PI*q/6)) for q in range(7)],[r]*7,m,seg=8,sub=2) for i in range(k)]
def chain(P,pts,m,r=.045,w=.02):   # звенья цепи вдоль ломаной
    q=[V(p) for p in pts]; i=0
    for a,b in zip(q,q[1:]):
        n=max(1,int((b-a).length/(r*1.55))); d=(b-a).normalized(); e=[math.degrees(t) for t in d.to_track_quat('X','Z').to_euler()]
        for j in range(n): P.torus(tuple(a+(b-a)*((j+.5)/n)),r,w,m,(e[0]+(90 if i%2 else 0),e[1],e[2]),sc=(1.45,1,1),seg=12,s2=6); i+=1
def F(n): return Part(n,(0,0,0))
def cane(P,x,y,z0,z1,r,hk,rd,wh,dr=1): P.tube([(x,y,z0),(x,y,z1-hk),(x+.05*dr,y,z1),(x+.32*dr,y,z1+.02),(x+.36*dr,y,z1-hk*.8)],[r]*5,wh,seg=14,sub=5); n=int((z1-hk-z0)/.2); [P.torus((x,y,z0+.1+.2*k),r*.92,r*.32,rd,(24,18,0),seg=18,s2=7) for k in range(n)]; [P.torus((x+.2*dr*(1-C(a))*.95,y,z1-hk+.02+hk*S(a)),r*.92,r*.32,rd,(0,90-math.degrees(a)*dr+20,0),seg=18,s2=7) for a in(.5,1.3,2.1,2.8)]
def s1():   # пряник, глазурь, леденцы
    ck=mat('#b46a30',0,0,'cookie',light='#eab070',dark='#6a3414'); ic=mat('#fff6ec',0,0,'snow',light='#ffffff',dark='#d0a8b0'); rd=mat('#d02438',0,.05,light='#ff9a94'); wh=mat('#fffaf4',0,0,'cloth',light='#ffffff'); G=[mat(c,0,.12,light=l) for c,l in(('#e83a4a','#ffc0b8'),('#3ab86a','#c8ffd4'),('#f0b428','#fff4b0'),('#8a50d8','#e4ccff'),('#38a8e8','#d0f0ff'))]; pk=mat('#f07aa4',0,.05,light='#ffd8e6'); ch=mat('#3a2014',0,0,light='#8a5434')
    B=F('loco')
    for s in(1,-1):   # леденцы вдоль котла, мармелад по ободам
        for k,x in enumerate((.6,1.65,2.75,3.85,4.9)): B.lathe((x,.98*s,3.02),[(.15,0),(.145,.07),(.1,.15),(0,.19)],G[k%5],(-43*s,0,0),seg=18); B.torus((x,.96*s,2.995),.15,.03,ic,(-43*s,0,0),seg=18,s2=7,jit=.008)
        [B.tube([(-.1+.42*k+.07*q,1.345*S(a),2.15+1.345*C(a)) for q,a in enumerate((s*.95,s*1.15,s*1.35,s*1.15,s*.95))],[.05]*5,ic,seg=8,sub=3) for k in range(14)]
        x=6.35; B.tube([(5.95,1.55*s,1.3),(6.0,1.6*s,2.4)],[.04,.04],wh,seg=10,sub=1); B.cyl((6.0,1.6*s,2.75),.42,.1,wh,(0,90,0),seg=30,bev=.04); B.tube([(6.06,1.6*s+.38*q/22*C(q*.62),2.75+.38*q/22*S(q*.62)) for q in range(23)],[.035]*23,rd if s>0 else G[1],seg=8,sub=2); B.torus((6.0,1.6*s,2.75),.42,.035,pk,(0,90,0),seg=30,s2=7); cane(B,-.35,2.72*s,1.0,3.3,.085,.35,rd,wh,1)
    B.torus((4.6,0,4.95),.58,.13,ic,seg=26,s2=9,jit=.03); [B.tube([(4.6+.6*C(a),.6*S(a),4.95),(4.6+.66*C(a),.66*S(a),4.75),(4.6+.6*C(a),.6*S(a),4.75-.12-.16*(k%3))],[.09,.075,.03],ic,seg=9,sub=3) for k,a in enumerate([j*PI/6 for j in range(12)])]; B.ball((4.6,.0,5.0),(.5,.5,.1),ch,seg=20)
    for x,z in((2.9,4.28),(1.35,4.14)): B.lathe((x,0,z-.28),[(.46,0),(.42,.12),(.26,.26),(0,.3)],ic,seg=22,jit=.012); B.ball((x,0,z+.12),(.13,)*3,G[0],seg=16)
    # пряничный человек на носу
    q=6.72; B.ball((q,0,2.72),(.13,.42,.4),ck,seg=26); B.tube([(q,0,2.35),(q,0,1.75),(q,0,1.35)],[.34,.38,.3],ck,seg=20,sub=4,flat=.42); [B.tube([(q,.25*s,2.15),(q+.05,.62*s,2.28),(q+.06,.92*s,2.52)],[.19,.17,.17],ck,seg=14,sub=4,flat=.6) for s in(1,-1)]; [B.tube([(q,.18*s,1.45),(q+.02,.3*s,1.1),(q+.02,.4*s,.82)],[.21,.19,.18],ck,seg=14,sub=4,flat=.6) for s in(1,-1)]
    e=q+.14; [B.ball((e-.01,.15*s,2.82),(.05,.06,.07),ch,seg=12) for s in(1,-1)]; B.tube([(e-.02,-.2,2.62),(e+.01,0,2.53),(e-.02,.2,2.62)],[.03,.035,.03],ic,seg=8,sub=4); [B.ball((e-.02,.27*s,2.65),(.03,.07,.06),pk,seg=10) for s in(1,-1)]; [B.ball((e+.06-.02*k,0,2.12-.27*k),(.07,.085,.085),G[k],seg=14) for k in range(3)]
    [B.tube([(e-.02,.92*s+.05*S(t),2.4+.05*t) for t in range(6)],[.03]*6,ic,seg=7,sub=2) for s in(1,-1)]; [B.tube([(e-.06,(.26+.045*t)*s,.92+.05*(t%2)) for t in range(7)],[.028]*7,ic,seg=7,sub=2) for s in(1,-1)]; B.tube([(q-.02,-.36,3.0),(q+.02,-.2,3.13),(q,0,3.09),(q+.02,.2,3.13),(q-.02,.36,3.0)],[.06]*5,ic,seg=9,sub=4); [B.plate([(0,0),(.2*s,.12),(.2*s,-.12)][::s],-.03,.07,rd,(e-.02,0,2.36),(90,0,90),.02) for s in(1,-1)]; B.ball((e+.02,0,2.36),(.05,.06,.06),rd,seg=10)
    def roof(P,x0,x1,sg=1):   # волнистая глазурь по карнизу, мармелад и мятные шайбы
        n=int((x1-x0)/.5)
        for s in(1,-1):
            P.tube([(x0,2.66*s,3.68),(x1,2.66*s,3.68)],[.12,.12],ic,seg=10,sub=8,jit=.02)
            for k in range(n): x=x0+(x1-x0)*(k+.5)/n; h=.14+.16*((k*7)%4)/3; P.tube([(x,2.76*s,3.72),(x,2.84*s,3.6),(x,2.83*s,3.56-h)],[.14,.12,.05],ic,seg=10,sub=4)
            for k in range(n//2): x=x0+(x1-x0)*(k+.5)/(n//2); P.lathe((x,2.42*s,3.74),[(.13,0),(.13,.08),(.08,.19),(0,.22)],G[(k+(s>0))%5],(-6*s,0,0),seg=16)
    P=F('cab'); roof(P,-6.05,.05); P=F('wag'); roof(P,-5.0,5.0); [P.cyl((x,0,4.06),.4,.14,wh,seg=28,bev=.035) for x in(-1.75,1.75)] ; [[P.box((x+.23*C(a),.23*S(a),4.15),(.26,.085,.04),rd,(0,0,math.degrees(a)+24),bev=.012) for a in [j*PI/3 for j in range(6)]] for x in(-1.75,1.75)]
    P=F('side')
    for s in(1,-1):
        for k in range(20): x=-4.75+.5*k; h=.1+.16*((k*5)%4)/3; P.tube([(x,2.7*s,1.06),(x,2.78*s,.96),(x,2.76*s,.9-h)],[.13,.115,.045],ic,seg=9,sub=4)
        [P.ball((-4.5+1.0*k,2.8*s,1.02),(.085,.05,.085),G[k%5],seg=14) for k in range(10)]; [cane(P,4.92*d,2.74*s,1.0,3.35,.085,.34,rd,wh,-d) for d in(1,-1)]
def cryst(P,c,h,r,m,rot=(0,0,0)): P.lathe(c,[(0,0),(r*.7,0),(r,h*.22),(r*.86,h*.62),(0,h)],m,rot,seg=6)
def flake(P,c,r,m,ax,t=.035):   # крупная снежинка: ax — две оси плоскости
    a,b=V(ax[0]),V(ax[1]); c=V(c); at=lambda p,q:tuple(c+a*p+b*q)
    for k in range(6):
        t_=k*PI/3; d=(C(t_),S(t_)); P.tube([at(0,0),at(r*d[0],r*d[1])],[t,t*.6],m,seg=8,sub=1)
        for q,l in((.42,.3),(.68,.22)): [P.tube([at(q*r*d[0],q*r*d[1]),at(q*r*d[0]+l*r*C(t_+s*PI/3.2),q*r*d[1]+l*r*S(t_+s*PI/3.2))],[t*.75,t*.35],m,seg=6,sub=1) for s in(1,-1)]
        P.ball(at(r*d[0],r*d[1]),(t*1.5,)*3,m,seg=8)
def s2():   # лёд, иней, хрустальная корона
    ic=mat('#8fd8ff',.1,.35,light='#ffffff',dark='#2f78b8',edge=.9); ic2=mat('#c8f0ff',.1,.45,light='#ffffff',dark='#5aa8d8'); sv=mat('#c8d8ea',1,light='#ffffff'); sn=mat('#e4ecf8',0,0,'snow',light='#ffffff',dark='#8aa0c8'); lm=mat('#a8ecff',0,1.1,light='#ffffff'); R=random.Random(5)
    B=F('loco'); flake(B,(6.34,0,2.15),1.12,ic2,((0,1,0),(0,0,1)),.05); B.ball((6.4,0,2.15),(.12,.2,.2),lm,seg=18)
    for k in range(-4,5): cryst(B,(6.3+.55*(1-abs(k)/5.),.36*k,.75),1.15-.13*abs(k),.17,ic if k%2 else ic2,(-9*k,46,0))   # таран из кристаллов
    for s in(1,-1):
        for x in(.55,1.6,2.75,3.85,4.9):
            for a,h in((.62,.42),(.95,.6),(1.25,.4)): cryst(B,(x+R.uniform(-.12,.12),1.28*S(a)*s,2.15+1.28*C(a)),h,.1+.04*R.random(),(ic,ic2)[R.random()<.4],(-math.degrees(a)*s,R.uniform(-14,14),0))
        for k in range(12): x=.1+.5*k; B.lathe((x,1.9*s,1.2),[(.055,0),(.03,.16),(0,.26+.2*((k*5)%3)/2)],ic2,(180,0,0),seg=8)
        [cryst(B,(-.25+.1*k,(2.7+.05*k)*s,.95),2.5-.7*k,.13-.02*k,(ic,ic2,ic)[k],(6*s*k,8*k,0)) for k in range(3)]
    for k in range(9): a=k*2*PI/9; cryst(B,(4.6+.56*C(a),.56*S(a),4.72),.62 if k%2 else .42,.12,ic if k%2 else ic2,(0,14,math.degrees(a)))   # корона трубы
    B.torus((4.6,0,4.74),.6,.06,sv,seg=30,s2=8); [B.ball((4.6+.63*C(a),.63*S(a),4.74),(.05,)*3,lm,seg=10) for a in [j*PI/5 for j in range(10)]]
    for x,r in((2.9,.5),(1.35,.42)): B.lathe((x,0,3.98),[(r,0),(r*.9,.14),(r*.5,.28),(0,.31)],sn,seg=22,jit=.015); cryst(B,(x,0,4.2),.5,.1,ic2)
    def roof(P,x0,x1):
        n=int((x1-x0)/.28)
        for s in(1,-1):
            P.tube([(x0,2.62*s,3.7),(x1,2.62*s,3.7)],[.15,.15],sn,seg=10,sub=9,jit=.03); [P.lathe((x0+(x1-x0)*(k+.5)/n,2.76*s,3.66),[(.075,0),(.04,.2),(0,.28+.42*R.random()**2)],ic2 if k%3 else ic,(180,0,0),seg=8) for k in range(n)]
            [cryst(P,(x+q*.16,2.5*s,3.66),.62-.2*abs(q),.11,ic if q else ic2,(-8*s,16*q,0)) for x in(x0+.25,(x0+x1)/2,x1-.25) for q in(-1,0,1)]
    P=F('cab'); roof(P,-6.05,.05); flake(P,(-3,0,4.12),.6,sv,((1,0,0),(0,1,0)),.035); P=F('wag'); roof(P,-5,5); [flake(P,(x,0,4.13),.6,sv,((1,0,0),(0,1,0)),.035) for x in(-1.75,1.75)]
    P=F('side')
    for s in(1,-1):
        [P.lathe((-4.8+.24*k,2.72*s,.98),[(.06,0),(.034,.14),(0,.2+.3*R.random()**2)],ic2 if k%3 else ic,(180,0,0),seg=8) for k in range(41)]; P.tube([(-5,2.72*s,1.02),(5,2.72*s,1.02)],[.05,.05],sv,seg=10,sub=1); [flake(P,(-3.75+2.5*k,2.8*s,.98),.24,ic2,((1,0,0),(0,0,1)),.022) for k in range(4)]
        for d in(1,-1): [cryst(P,(4.92*d-.08*d*k,(2.72+.03*k)*s,1.0),2.35-.75*k,.12-.02*k,(ic,ic2,ic)[k],(5*s*k,-7*d*k,0)) for k in range(3)]; P.ball((4.92*d,2.72*s,3.42),(.12,)*3,lm,seg=14)
def s3():   # ар-деко: крылатая фигура, веера, меандр
    gd=mat('#e0a83c',1,light='#fff2b0',dark='#7a4a10'); gd2=mat('#b07a28',1,light='#ffd880'); bk=mat('#14121a',.3,0,light='#4a4660'); em=mat('#128a70',.1,.3,light='#9affe0'); lm=mat('#ffd88a',0,1.1,light='#fffbe0'); iv=mat('#f0e4cc',0,0,light='#ffffff')
    B=F('loco')
    for k in range(-6,7): a=k*PI/13; B.plate([(-.035,.55),(.035,.55),(.085,1.42-.09*(abs(k)%2)),(0,1.55-.09*(abs(k)%2)),(-.085,1.42-.09*(abs(k)%2))],-.03,.06,gd if k%2==0 else gd2,(6.2-.02*abs(k),1.02*0,2.15),(90-0,0,90),.01) if 0 else None; d=V((0,S(a),C(a))); p=V((6.22,0,2.15)); B.tube([tuple(p+d*.5),tuple(p+d*1.1),tuple(p+d*(1.62-.1*(abs(k)%2)))],[.03,.06,.012],gd if k%2==0 else gd2,seg=8,sub=2)
    B.torus((6.2,0,2.15),.52,.05,gd,(0,90,0),seg=34,s2=8); B.cyl((6.24,0,2.15),.42,.08,em,(0,90,0),seg=30,bev=.03); star(B,(6.3,0,2.15),.34,.4,8,(90,0,90),gd,.05)
    # крылатая фигура над фонарём, крылья летят назад
    q=6.2; B.tube([(q-.25,0,4.02),(q-.05,0,4.3),(q+.1,0,4.68),(q+.16,0,4.98)],[.2,.13,.115,.07],gd,seg=16,sub=5); B.ball((q+.22,0,5.12),(.105,.09,.12),gd,seg=18); [B.tube([(q+.2,.03*s,5.2),(q+.05,.05*s,5.2),(q-.22,.08*s,5.12)],[.06,.06,.01],gd2,seg=9,sub=4) for s in(1,-1)]; [B.tube([(q+.12,.1*s,4.88),(q+.4,.12*s,4.8),(q+.62,.05*s,4.95)],[.05,.04,.03],gd,seg=10,sub=4) for s in(1,-1)]; B.ball((q+.66,0,4.99),(.09,)*3,lm,seg=16)
    for s in(1,-1):
        for k in range(8): B.tube([(q+.02,.08*s,4.86-.05*k),(q-.45-.06*k,(.32+.05*k)*s,5.12-.1*k),(q-1.25-.13*(7-k)*.9,(.62+.07*k)*s,5.22-.17*k)],[.045,.075,.012],gd if k%2==0 else gd2,seg=8,sub=5,flat=.38)
        for k,z in enumerate((2.62,2.4,2.18)): B.tube([(5.6,1.3*s,z),(3.2,1.4*s,z-.02),(.4+.55*k,1.41*s,z-.02),(.1+.55*k,1.4*s,z-.02)],[.02,.045,.045,.005],gd,seg=8,sub=4)   # линии скорости
        [B.ball((x,1.02*s,3.05),(.085,)*3,lm,seg=14) for x in(.55,1.65,2.75,3.85,4.95)]; [B.torus((x,1.0*s,3.02),.085,.028,gd,(-45*s,0,0),seg=18,s2=7) for x in(.55,1.65,2.75,3.85,4.95)]
        for k in range(5): B.box((-.3,(2.7+.02*k)*s,1.15+.5*k),(.34-.05*k,.1,.5),gd if k%2 else bk,bev=.02)
    for k in range(3): B.torus((4.6,0,4.3+.24*k),.42+.1*k,.045,gd,seg=30,s2=8)
    [B.tube([(4.6+.45*C(a),.45*S(a),4.35),(4.6+.66*C(a),.66*S(a),4.95),(4.6+.6*C(a),.6*S(a),5.22)],[.03,.05,.008],gd,seg=8,sub=3) for a in [j*PI/6 for j in range(12)]]
    def roof(P,x0,x1):
        for s in(1,-1):
            for k,(y,z,w) in enumerate(((2.74,3.72,.1),(2.62,3.82,.09),(2.5,3.9,.08))): P.box(((x0+x1)/2,y*s,z),(x1-x0-.1*k,w,.1),gd if k%2==0 else bk,bev=.02)
            n=round((x1-x0)/1.25)
            for i in range(n):
                x=x0+(x1-x0)*(i+.5)/n; [P.tube([(x,2.8*s,3.7),(x+.34*S(a),2.82*s,3.7+.34*C(a))],[.018,.04],gd if j%2 else gd2,seg=7,sub=2) for j,a in enumerate([(-1.2+.4*t) for t in range(7)])]; P.ball((x,2.83*s,3.7),(.06,.05,.06),lm if i%2 else em,seg=12)
            for x in(x0+.12,x1-.12): P.lathe((x,2.62*s,3.88),[(.14,0),(.14,.08),(.09,.1),(.09,.26),(.12,.28),(.05,.42),(0,.72)],gd,seg=12); P.ball((x,2.62*s,4.2),(.1,)*3,lm,seg=12)
    P=F('cab'); roof(P,-6.05,.05); star(P,(-3,0,4.1),.62,.35,8,(0,0,0),gd,.06); P=F('wag'); roof(P,-5,5)
    for x in(-1.75,1.75): P.cyl((x,0,4.05),.3,.12,bk,seg=26,bev=.02); star(P,(x,0,4.13),.62,.34,8,(0,0,0),gd,.06); P.cyl((x,0,4.18),.18,.08,em,seg=24,bev=.025); P.torus((x,0,4.19),.185,.022,gd,seg=24,s2=7)
    P=F('side')
    for s in(1,-1):
        P.box((0,2.74*s,1.08),(10,.06,.05),gd,bev=.01); P.box((0,2.74*s,.62),(10,.06,.05),gd,bev=.01)
        for k in range(16): x=-4.68+.624*k; P.tube([(x-.26,2.77*s,.66),(x-.26,2.77*s,1.02),(x+.14,2.77*s,1.02),(x+.14,2.77*s,.76),(x-.06,2.77*s,.76),(x-.06,2.77*s,.9)],[.026]*6,gd if k%2 else gd2,seg=6,sub=1)   # меандр
        for d in(1,-1):
            for k in range(5): P.box((4.92*d,(2.7+.02*k)*s,1.2+.48*k),(.34-.05*k,.1,.48),gd if k%2 else bk,bev=.02)
            P.ball((4.92*d,2.78*s,3.5),(.12,)*3,lm,seg=14)
def s4():   # дракон
    rd=pat(mat('#c01c26',0,.05,'paint',light='#ff7a5a',dark='#5a060e'),'scale','#ffc848',3.4,.06); rd2=mat('#c01c26',0,.05,light='#ff7a5a'); gr=mat('#148a56',0,.05,light='#7af0b0',dark='#044a28'); gd=mat('#e8a828',1,light='#fff2a8',dark='#8a4a08'); iv=mat('#f8ecd0',0,0,light='#ffffff'); ey=mat('#ffe04a',0,1.2,light='#ffffff'); bk=mat('#17131a'); tg=mat('#e8405a',0,.1,light='#ffb0b0'); fr=mat('#ff8a1a',0,.45,light='#ffe08a',dark='#c03008'); lt=mat('#e02a20',0,.75,light='#ffb070')
    B=F('loco'); x=6.35   # голова: морда вперёд, пасть раскрыта, рога, усы, огненная грива
    B.tube([(5.6,0,2.4),(6.2,0,2.6),(6.75,0,2.62)],[1.15,.95,.74],rd,seg=26,sub=5); B.tube([(6.6,0,2.78),(7.25,0,2.72),(7.85,0,2.66),(8.05,0,2.62)],[.72,.6,.5,.34],rd,seg=22,sub=5); B.tube([(6.5,0,2.0),(7.1,0,1.62),(7.65,0,1.55),(7.85,0,1.62)],[.6,.46,.36,.2],rd,seg=20,sub=5); B.tube([(6.7,0,2.2),(7.3,0,1.98),(7.7,0,1.9)],[.44,.32,.14],tg,seg=14,sub=4,flat=.5)
    for s in(1,-1):
        B.ball((7.1,.42*s,3.08),(.26,.2,.22),ey,seg=20); B.ball((7.24,.52*s,3.1),(.09,.07,.17),bk,seg=12); B.tube([(6.7,.4*s,3.3),(7.1,.52*s,3.4),(7.45,.4*s,3.18)],[.1,.17,.05],gd,seg=10,sub=4); B.ball((7.95,.24*s,2.92),(.17,.14,.13),rd2,seg=14); B.ball((8.06,.26*s,2.93),(.06,.06,.05),bk,seg=8)
        B.tube([(6.55,.45*s,3.35),(6.1,.75*s,3.95),(5.75,.85*s,4.3),(5.2,.95*s,4.35),(5.0,1.1*s,4.62)],[.17,.14,.11,.08,.01],gd,seg=12,sub=5); B.tube([(5.75,.85*s,4.28),(5.6,1.15*s,4.5),(5.35,1.3*s,4.55)],[.09,.07,.01],gd,seg=9,sub=4)
        B.tube([(7.85,.42*s,2.7),(8.3,.85*s,2.95),(8.25,1.35*s,2.5),(7.8,1.7*s,2.35),(7.4,1.95*s,2.6)],[.07,.06,.045,.03,.005],gd,seg=9,sub=6)
        [B.lathe((7.95-.24*k,(.36+.035*k)*s,2.36+.02*k),[(.07,0),(.045,.14),(0,.34 if k==0 else .2)],iv,(180,0,0),seg=10) for k in range(5)]; [B.lathe((7.72-.23*k,(.25+.035*k)*s,1.74+.05*k),[(.06,0),(.04,.1),(0,.27 if k==0 else .16)],iv,seg=10) for k in range(4)]
        for k in range(7): a=.5+.42*k; B.tube([(6.35-.05*k,.95*S(a)*s,2.5+.95*C(a)),(5.85,1.42*S(a)*s,2.5+1.36*C(a)),(5.15-.1*(k%2),1.7*S(a+.14)*s,2.5+1.62*C(a+.14))],[.17,.17,.01],fr if k%2 else gr,seg=9,sub=5,flat=.45)
        B.tube([(6.4,.62*s,1.6),(6.5,.75*s,1.05),(6.9,.8*s,.8)],[.2,.16,.12],rd,seg=12,sub=4); [B.tube([(6.95,(.8+.13*k)*s,.82),(7.2,(.8+.16*k)*s,.86),(7.35,(.8+.17*k)*s,.66)],[.075,.06,.008],gd,seg=8,sub=3) for k in(-1,0,1)]
    B.tube([(7.5,0,3.05),(7.0,0,3.5),(6.4,0,3.72)],[.05,.16,.02],gd,seg=9,sub=4,flat=.4); B.tube([(7.6,0,1.4),(7.3,0,1.0),(7.55,0,.7)],[.16,.13,.01],fr,seg=9,sub=4)
    for k in range(8): z=3.46; X=.1+.68*k; B.plate([(-.26,0),(.2,0),(-.24,.4 if X<3.3 else .34)],-.035,.07,gr if k%2 else gd,(X,0,z),(90,0,0),.015) if abs(X-4.6)>.6 and abs(X-2.9)>.5 and abs(X-1.35)>.42 else None
    for s in(1,-1): [B.plate([(-.3,0),(.22,0),(-.3,.42)],-.03,.06,(gr,gd)[k%2],(.2+.72*k,1.08*s,2.95),(90-42*s,0,0) if s>0 else (90+42,0,0),.015) for k in range(8)]
    def lantern(P,x,y,z): P.tube([(x,y,z+.3),(x,y,z)],[.014]*2,gd,seg=6,sub=1); P.lathe((x,y,z-.42),[(0,0),(.12,.0),(.2,.1),(.22,.21),(.2,.32),(.12,.42),(0,.42)],lt,seg=18); [P.cyl((x,y,z-.42+q),.125,.045,gd,seg=16) for q in(0,.42)]; [P.tube([(x+.02*C(a),y+.02*S(a),z-.44),(x+.035*C(a),y+.035*S(a),z-.68)],[.018,.01],gd,seg=5,sub=1) for a in(0,2.1,4.2)]
    def roof(P,x0,x1):   # тело дракона вьётся по карнизу, плавники и фонарики
        n=int((x1-x0)/.42)
        for s in(1,-1):
            pt=[(x0+(x1-x0)*k/n,(2.58+.13*S(k*1.05))*s,3.78+.1*C(k*1.05)) for k in range(n+1)]; P.tube(pt,[.19]*(n+1),rd,seg=14,sub=3); [P.plate([(-.15,0),(.14,0),(-.16,.27)],-.025,.05,gd if k%2 else gr,(pt[k][0],pt[k][1],pt[k][2]+.15),(90,0,0),.01) for k in range(1,n)]; P.tube([(p[0],p[1]+.15*s,p[2]-.06) for p in pt],[.06]*(n+1),gd,seg=8,sub=3)
            for x in(x0+.2,x1-.2): P.tube([(x,2.6*s,3.95),(x,2.95*s,4.05),(x,3.08*s,3.78)],[.05,.045,.03],gd,seg=8,sub=4); lantern(P,x,3.08*s,3.56)
    P=F('cab'); roof(P,-6.05,.05); P=F('wag'); roof(P,-5,5)
    P=F('side')
    for s in(1,-1):   # облака и волны по раме, когти на углах
        for k in range(14): X=-4.62+.71*k; P.tube([(X-.34,2.75*s,.72),(X-.1,2.77*s,.92),(X+.14,2.77*s,.94),(X+.2,2.77*s,.78),(X+.08,2.77*s,.72),(X+.02,2.77*s,.82)],[.03,.05,.05,.045,.035,.02],gd if k%2 else fr,seg=8,sub=4)
        for d in(1,-1):
            P.tube([(4.92*d,2.72*s,3.4),(4.95*d,2.8*s,2.4),(4.92*d,2.72*s,1.3)],[.17,.13,.15],rd,seg=12,sub=5); [P.tube([(4.92*d+.11*k,2.8*s,1.32),(4.92*d+.15*k,2.95*s,1.16),(4.92*d+.15*k,2.9*s,.92)],[.075,.06,.008],gd,seg=8,sub=4) for k in(-1,0,1)]; P.torus((4.92*d,2.74*s,1.62),.17,.04,gd,seg=16,s2=7)
def s5():   # игрушечная армия
    sk=mat('#e8b088',0,0,light='#ffdcc0'); rd=mat('#c8202e',0,.03,light='#ff7a70',dark='#5a0810'); bl=mat('#1c3c8c',0,.02,light='#6a9aff',dark='#0a1a48'); gd=mat('#e0a838',1,light='#fff2b4',dark='#80500f'); wh=mat('#f8f2ea',0,0,'cloth',light='#ffffff'); fur=mat('#f4efe8',0,0,'fur',light='#ffffff'); bk=mat('#17131c',0,0,light='#4a4660'); hr=mat('#17131c',0,0,'fur',light='#5a5674'); th=mat('#fff8e8',light='#ffffff'); ck=mat('#e88a7a',0,0); st=mat('#8b93a3',1,light='#e8eefc')
    B=F('loco'); q=6.3   # лицо Щелкунчика на всю дымовую камеру: челюсть, усы, кивер с кокардой
    B.cyl((q,0,2.2),1.12,.3,sk,(0,90,0),seg=36,bev=.09); B.box((q+.2,0,1.38),(.36,1.1,.5),sk,bev=.12,seg=3); B.box((q+.3,0,1.74),(.16,1.02,.24),bk,bev=.03); [B.box((q+.38,-.42+.14*k,1.8),(.08,.125,.16),th,bev=.015) for k in range(7)]; [B.box((q+.38,-.35+.14*k,1.66),(.08,.125,.1),th,bev=.015) for k in range(6)]
    for s in(1,-1):
        B.ball((q+.14,.42*s,2.62),(.09,.19,.21),th,seg=20); B.ball((q+.21,.4*s,2.6),(.05,.1,.12),bl,seg=16); B.ball((q+.25,.4*s,2.6),(.03,.05,.06),bk,seg=10); B.tube([(q+.17,.18*s,2.9),(q+.2,.45*s,3.02),(q+.12,.74*s,2.9)],[.05,.08,.03],hr,seg=9,sub=4); B.ball((q+.14,.68*s,2.2),(.06,.2,.17),ck,seg=16)
        B.tube([(q+.28,.05*s,2.1),(q+.34,.36*s,1.98),(q+.24,.78*s,2.12),(q+.12,1.06*s,2.42),(q+.1,.98*s,2.6)],[.09,.13,.1,.06,.012],hr,seg=11,sub=6); [B.tube([(q-.05,(.98-.03*k)*s,2.5-.3*k),(q-.05,(1.24-.03*k)*s,2.4-.3*k),(q-.0,(1.1-.05*k)*s,2.2-.3*k)],[.16,.17,.05],hr,seg=10,sub=4) for k in range(4)]
    B.ball((q+.27,0,2.32),(.16,.13,.15),sk,seg=16); B.tufts((q+.12,0,.98),.3,fur,12,.13,(.5,1.5,1)); 
    B.cyl((q-.05,0,3.62),.92,1.15,bl,seg=36,r2=1.02,bev=.03); B.torus((q-.05,0,3.12),.95,.09,gd,seg=36,s2=9); B.torus((q-.05,0,4.2),1.02,.07,gd,seg=36,s2=9); B.box((q+.72,0,3.12),(.42,1.3,.07),bk,(0,14,0),bev=.03); star(B,(q+.94,0,3.68),.34,.42,8,(90,0,90),gd,.06); B.ball((q+1.0,0,3.68),(.05,.12,.12),rd,seg=14); [B.tube([(q+.7,.45*s,4.12),(q+.98,.2*s,3.98),(q+1.0,0,3.96)],[.03]*3,gd,seg=8,sub=4) for s in(1,-1)]; B.tube([(q+.6,0,4.2),(q+.68,0,4.7),(q+.5,0,5.1)],[.1,.2,.05],rd,seg=12,sub=4,jit=.02); B.tufts((q-.05,0,4.24),.6,fur,14,.12)
    for s in(1,-1):   # барабаны, шнуры и эполеты кабины
        for X in(1.0,3.2): B.cyl((X,1.78*s,1.62),.46,.5,rd if X<2 else bl,(90,0,0),seg=28); [B.torus((X,(1.78+.25*d)*s,1.62),.47,.045,gd,(90,0,0),seg=28,s2=8) for d in(1,-1)]; B.cyl((X,2.04*s,1.62),.43,.03,wh,(90,0,0),seg=28); [B.tube([(X+.48*C(a),1.56*s,1.62+.48*S(a)),(X+.48*C(a+.39),2.0*s,1.62+.48*S(a+.39))],[.018]*2,wh,seg=6,sub=1) for a in [j*PI/4 for j in range(8)]]
        [B.tube([(.1+1.12*k,1.2*S(.75)*s,2.15+1.36*C(.75)),(.66+1.12*k,1.42*S(1.15)*s,2.15+1.42*C(1.15)),(1.22+1.12*k,1.2*S(.75)*s,2.15+1.36*C(.75))],[.03,.034,.03],gd,seg=8,sub=5) for k in range(5)]; B.ball((-.35,2.72*s,3.42),(.36,.2,.12),gd,seg=20); [B.tube([(-.62+.09*k,2.86*s,3.4),(-.62+.09*k,2.92*s,3.08)],[.03,.022],gd,seg=6,sub=1) for k in range(7)]
    K=F('key'); K.cyl((0,0,.3),.09,.6,gd,seg=14); K.torus((-.34,0,.78),.27,.075,gd,(90,0,0),seg=24,s2=9); K.torus((.34,0,.78),.27,.075,gd,(90,0,0),seg=24,s2=9); K.ball((0,0,.66),(.14,.1,.14),gd,seg=16); K.torus((0,0,.04),.16,.05,rd,seg=20,s2=8)
    def soldier(P,x,y,z,s):   # солдатик на углу
        P.cyl((x,y,z+.04),.2,.08,gd,seg=18); [P.cyl((x,y+.055*d,z+.26),.05,.36,wh,seg=10) for d in(1,-1)]; P.cyl((x,y,z+.6),.125,.36,rd,seg=16,r2=.14,bev=.02); [P.tube([(x,y+.15*d,z+.74),(x,y+.18*d,z+.5)],[.05,.04],rd,seg=8,sub=1) for d in(1,-1)]; [P.ball((x,y+.15*d,z+.77),(.07,.06,.035),gd,seg=10) for d in(1,-1)]; P.ball((x,y,z+.9),(.09,.09,.1),sk,seg=14); P.cyl((x,y,z+1.09),.1,.26,bk,seg=16,r2=.115); P.torus((x,y,z+.98),.1,.02,gd,seg=16,s2=6); P.ball((x,y,z+1.25),(.05,)*3,rd,seg=10); [P.tube([(x+.128*C(a),y+.128*S(a),z+.46),(x-.128*C(a),y-.128*S(a),z+.74)],[.014]*2,wh,seg=5,sub=1) for a in(.6,2.5)]
    def roof(P,x0,x1):   # полосатый навес фестонами, флажки
        n=int((x1-x0)/.4)
        for s in(1,-1):
            for k in range(n): x=x0+(x1-x0)*(k+.5)/n; w=(x1-x0)/n; P.box((x,2.68*s,3.72),(w*.98,.34,.05),rd if k%2 else wh,(-26*s,0,0),bev=.01); P.cyl((x,2.84*s,3.58),w*.49,.05,rd if k%2 else wh,(90,0,0),seg=18,bev=.01)
            P.tube([(x0,2.82*s,3.66),(x1,2.82*s,3.66)],[.035]*2,gd,seg=8,sub=1); [P.ball((x0+(x1-x0)*k/n,2.87*s,3.52),(.035,)*3,gd,seg=8) for k in range(1,n)]; [soldier(P,x,2.32*s,3.76,s) for x in(x0+.35,x1-.35)]
    P=F('cab'); roof(P,-6.05,.05); P=F('wag'); roof(P,-5,5); [(P.cyl((x,0,4.05),.3,.12,bl,seg=26,bev=.02),star(P,(x,0,4.14),.58,.42,5,(0,0,18),gd,.07)) for x in(-1.75,1.75)]
    P=F('side')
    for s in(1,-1):
        [P.tube([(-5+.5*k,2.75*s,1.06),(-4.75+.5*k,2.77*s,.66),(-4.5+.5*k,2.75*s,1.06)],[.024]*3,wh,seg=7,sub=1) for k in range(20)]; [P.ball((-5+.5*k,2.77*s,1.08),(.05,)*3,gd,seg=10) for k in range(21)]; [P.ball((-4.75+.5*k,2.78*s,.65),(.04,)*3,rd if k%2 else gd,seg=9) for k in range(20)]; P.tube([(-5,2.75*s,.6),(5,2.75*s,.6)],[.04]*2,gd,seg=8,sub=1)
        for d in(1,-1): P.cyl((4.92*d,2.72*s,2.2),.13,2.3,wh,seg=18); [P.torus((4.92*d,2.72*s,1.2+.29*k),.128,.045,rd,(22,14*d,0),seg=20,s2=7) for k in range(8)]; P.ball((4.92*d,2.72*s,3.44),(.17,)*3,gd,seg=16)
def s6():   # козлиный череп, цепи, жаровни
    bn=mat('#d8c8a8',0,0,'flesh',light='#fff4dc',dark='#5a4630'); bn=mat('#d8c8a8',0,0,'paint',light='#fff4dc',dark='#5a4630',k=1.6); hn=mat('#2a2026',0,0,'wood',light='#8a7070',dark='#0c080a'); ir=mat('#2c2830',1,0,'rust',light='#7a7484'); ir2=mat('#4a444e',1,light='#b0a8b8'); fi=mat('#ff5a14',0,1.3,light='#ffd080'); fu=mat('#2a1a18',0,0,'fur',light='#7a5648'); rd=mat('#8a1420',0,0,'cloth',light='#e04a4a'); co=mat('#26201f',0,0,'rust',light='#6a5a54'); wd=mat('#4a3024',0,0,'wood',light='#9a7050')
    B=F('loco'); q=6.4
    B.tube([(q-.2,0,3.0),(q+.35,0,2.7),(q+.85,0,2.05),(q+1.15,0,1.5),(q+1.2,0,1.3)],[.74,.68,.44,.34,.2],bn,seg=26,sub=6); B.ball((q-.05,0,2.95),(.55,.72,.55),bn,seg=26)
    for s in(1,-1):
        B.ball((q+.34,.52*s,2.82),(.2,.17,.2),hn,seg=18); B.ball((q+.42,.55*s,2.82),(.13,.1,.13),fi,seg=16); B.tube([(q+.1,.42*s,3.12),(q+.5,.62*s,3.12),(q+.62,.6*s,2.8)],[.1,.14,.05],bn,seg=12,sub=4); B.ball((q+1.16,.14*s,1.66),(.1,.07,.17),hn,seg=12); [B.box((q+1.02-.13*k,(.2+.035*k)*s,1.36+.075*k),(.1,.06,.15),bn,(0,-36,0),bev=.02) for k in range(5)]
        h=[(q-.1,.42*s,3.35),(q-.25,.85*s,3.95),(q-.75,1.3*s,4.3),(q-1.35,1.62*s,4.1),(q-1.5,1.85*s,3.55),(q-1.1,2.05*s,3.2)]; B.tube(h,[.3,.27,.22,.17,.11,.02],hn,seg=16,sub=7)
        for k in range(16): t=k/16*4.2; i=int(t); f_=t-i; p=V(h[i]).lerp(V(h[min(5,i+1)]),f_); B.ball(tuple(p),(.3-.045*t,.3-.045*t,.06),hn,rot=(0,20*k,0),seg=12) if 0 else None
        B.tube([(q+.2,.7*s,2.4),(q-.1,.95*s,1.7),(q+.1,.9*s,1.0)],[.2,.24,.03],fu,seg=12,sub=5,jit=.03,js=8); chain(B,[(5.9,1.05*s,3.0),(4.7,1.42*s,2.3),(3.4,1.46*s,2.6),(2.2,1.44*s,2.0),(1.0,1.46*s,2.45),(.1,1.42*s,2.0)],ir2,.085,.026)
        [B.lathe((x,1.0*s,3.0),[(.1,0),(.05,.26),(0,.5)],ir2,(-46*s,0,0),seg=10) for x in(.55,1.65,2.75,3.85,4.9)]
        P_=B; P_.lathe((-.3,2.75*s,2.35),[(.06,0),(.08,.7),(.3,.95),(.34,1.15),(.28,1.12),(0,1.02)],ir,seg=16); [P_.box((-.3+.12*C(a),2.75*s+.12*S(a),3.42),(.16,.13,.13),co if k%2 else fi,(20*k,30*k,40),bev=.03) for k,a in enumerate([j*PI/3 for j in range(6)])]
    B.lathe((q+.3,0,3.32),[(0,0)]*2,bn) if 0 else None; B.tube([(q+.05,0,3.4),(q+.0,0,3.75),(q-.35,0,3.95)],[.2,.16,.02],fu,seg=12,sub=4,jit=.03,js=9)
    [B.lathe((4.6+.6*C(a),.6*S(a),4.78),[(.09,0),(.05,.3),(0,.62)],ir2,(-24*S(a),24*C(a),0),seg=9) for a in [j*PI/4 for j in range(8)]]; chain(B,[(4.6+.42*C(a),.42*S(a),4.2+.1*S(3*a)) for a in [j*PI/8 for j in range(17)]],ir2,.075,.024)
    for x,r in((2.9,.5),(1.35,.42)): B.ball((x,0,4.32),(.24,.22,.24),bn,seg=18); [B.ball((x+.19,.08*s,4.34),(.06,.055,.06),fi,seg=10) for s in(1,-1)]; B.box((x+.14,0,4.12),(.2,.22,.12),bn,bev=.03); [B.tube([(x-.02,.16*s,4.48),(x-.12,.34*s,4.68),(x-.02,.42*s,4.86)],[.06,.05,.008],hn,seg=8,sub=4) for s in(1,-1)]
    def braz(P,x,y,z): P.lathe((x,y,z),[(.09,0),(.06,.1),(.06,.2),(.2,.34),(.24,.5),(.19,.48),(0,.42)],ir,seg=14); [P.box((x+.09*C(a),y+.09*S(a),z+.48),(.12,.1,.1),co if k%2 else fi,(25*k,30*k,40),bev=.025) for k,a in enumerate([j*PI/3 for j in range(6)])]
    def roof(P,x0,x1):
        n=int((x1-x0)/.42)
        for s in(1,-1):
            P.box(((x0+x1)/2,2.68*s,3.7),(x1-x0,.16,.16),ir,bev=.03); [P.lathe((x0+(x1-x0)*(k+.5)/n,2.74*s,3.74),[(.085,0),(.04,.24),(0,.44 if k%2 else .3)],ir2,(-58*s,0,0),seg=9) for k in range(n)]; garland_=[(x0+(x1-x0)*k/6,2.84*s,3.62-(.2 if k%2 else 0)) for k in range(7)]; chain(P,garland_,ir2,.075,.023); [braz(P,x,2.42*s,3.76) for x in(x0+.3,x1-.3)]
    P=F('cab'); roof(P,-6.05,.05); P=F('wag'); roof(P,-5,5)
    for x in(-1.75,1.75): P.ball((x,0,4.14),(.26,.24,.2),bn,seg=18); [P.ball((x+.15,.1*s,4.24),(.07,.06,.05),fi,seg=10) for s in(1,-1)]; P.box((x+.24,0,4.04),(.2,.24,.12),bn,bev=.03); [P.tube([(x-.05,.18*s,4.2),(x-.2,.42*s,4.28),(x-.05,.6*s,4.2)],[.07,.055,.008],hn,seg=9,sub=4) for s in(1,-1)]
    P=F('side')
    for s in(1,-1):
        P.tube([(-5,2.74*s,1.06),(5,2.74*s,1.06)],[.045]*2,ir2,seg=8,sub=1); chain(P,[(-5+1.0*k,2.8*s,1.0-(.3 if k%2 else 0)) for k in range(11)],ir2,.08,.025); [P.lathe((-4.5+1.0*k,2.72*s,.86),[(.08,0),(.04,.18),(0,.34)],ir2,(-100*s,0,0),seg=9) for k in range(10)]
        for d in(1,-1):
            P.tube([(4.92*d,2.72*s,1.1),(4.96*d,2.76*s,2.2),(4.92*d,2.74*s,3.4)],[.11,.09,.1],ir,seg=12,sub=4); [P.lathe((4.92*d,2.76*s,1.4+.4*k),[(.07,0),(.03,.16),(0,.3)],ir2,(-80*s,20*d*(k%2*2-1),0),seg=8) for k in range(5)]; P.tube([(4.92*d,2.78*s,3.2),(4.92*d,2.86*s,2.75),(4.92*d,2.82*s,2.4)],[.02,.1,.015],rd,seg=10,sub=4,flat=.4)
            [P.tube([(4.92*d+.03*j,2.84*s,2.0),(4.92*d+.05*j,2.88*s,1.5),(4.92*d+.09*j,2.86*s,1.15)],[.016,.014,.004],wd,seg=5,sub=3) for j in range(-3,4)]; P.torus((4.92*d,2.85*s,1.72),.09,.03,rd,seg=14,s2=6)
DEC=[None,s1,s2,s3,s4,s5,s6]
if __name__=='__main__':
    for a in (sys.argv[1:] or [f'd{i}' for i in range(1,7)]+[f'p{i}' for i in range(1,7)]):
        i=int(a[1])
        if a[0]=='d': reset(); CALM[0]=.55; DEC[i](); build(f'tr{i}',2048,preview=False,ang=48)
        else: paint(i)
