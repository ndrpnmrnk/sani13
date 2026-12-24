# 9.13: застава — будка, шлагбаум с тремя засовами, ворот, мачта с лампой трёх цветов, рычаги на поезд
import sys; import deco4; from deco4 import *; import lib; from mathutils import Vector
C,S,pi=math.cos,math.sin,math.pi; deg=math.degrees
def star(R,r=.45,n=5): return [((R if i%2==0 else R*r)*S(pi*i/n),(R if i%2==0 else R*r)*C(pi*i/n)) for i in range(2*n)]
FIR=[(0,.5),(.24,.2),(.13,.2),(.33,-.1),(.18,-.1),(.4,-.42),(.08,-.42),(.08,-.55),(-.08,-.55),(-.08,-.42),(-.4,-.42),(-.18,-.1),(-.33,-.1),(-.13,.2),(-.24,.2)]
MOON=[(.46*C(a),.46*S(a)) for a in [math.radians(58+i*244/14) for i in range(15)]]+[(.2+.36*C(a),.36*S(a)) for a in [math.radians(285-i*210/12) for i in range(13)]]
def zast():
    reset(); CALM[0]=.38; red=mat('#b02432',0,0,'wood',light='#ff8478',dark='#4a0a14'); cre=mat('#efe2c6',0,0,'wood',light='#ffffff',dark='#a08c78'); wd=mat('#6c3e22',0,0,'wood',light='#c08a58',dark='#28120a'); wdd=mat('#45281a',0,0,'wood',light='#8a5a3a',dark='#180a06'); ir=mat('#323a50',1,light='#a0b0d4',dark='#10141e'); gold=mat('#dca22e',1,light='#fff0b0',dark='#6a4412'); snow=mat('#dfe9f8',0,0,'snow',light='#ffffff',dark='#8aa4d8'); wn=mat('#ffc85a',0,1.4,light='#fff6d0'); st=mat('#8d8a9a',light='#d8d6e4',dark='#3c3a4a',edge=.4); G=[mat('#c8141c',0,.42,light='#ff5a48',dark='#7a0810'),mat('#0f9a3c',0,.36,light='#48e070',dark='#085a20'),mat('#1c58d0',0,.42,light='#5a9cff',dark='#0c2c80')]; P3=[mat('#d02838',0,.1,light='#ff9a8a',dark='#5a0a14'),mat('#22a04a',0,.1,light='#a0ffb0',dark='#0a4420'),mat('#2a62d8',0,.12,light='#a0c8ff',dark='#0c2260')]; blk=mat('#15131d',light='#5c5a74')
    SH=[star(.5),FIR,MOON]
    # ---- будка
    B=Part('z_budka',(0,0,0)); B.box((0,0,.14),(2.7,2.4,.28),st,bev=.06,seg=2)
    for i in range(9): B.box((-1.04+.26*i,0,1.42),(.245,1.98,2.3),red if i%2 else cre,bev=.02)
    for a in(1,-1):
        for b in(1,-1): B.box((1.16*a,.99*b,1.42),(.16,.16,2.4),wdd,bev=.03)
    B.box((0,-1.02,1.72),(.94,.09,.86),wdd,bev=.03); B.box((0,-1.05,1.72),(.76,.05,.68),wn,bev=.01); B.box((0,-1.08,1.72),(.05,.04,.7),wdd,bev=.006); B.box((0,-1.08,1.74),(.78,.04,.05),wdd,bev=.006); B.box((0,-1.14,1.24),(1.1,.26,.08),wd,bev=.02); B.ball((0,-1.14,1.3),(.5,.12,.06),snow,seg=16,jit=.02)
    for s in(1,-1): B.box((.62*s,-1.05,1.72),(.27,.06,.84),wd,bev=.02); B.plate(star(.09),0,.02,cre,(.62*s,-1.085,1.72),(90,0,0),.003)
    B.box((1.19,0,1.24),(.08,.86,1.86),wd,bev=.03); [B.box((1.235,0,z),(.03,.84,.07),ir,bev=.01) for z in(.7,1.8)]; B.ball((1.26,.28,1.25),.05,gold,seg=12)
    for s in(1,-1): B.box((0,.68*s,2.86),(3.0,1.62,.1),wdd,(-26*s,0,0),bev=.03); B.box((0,.68*s,2.95),(2.9,1.56,.13),snow,(-26*s,0,0),bev=.06,seg=3)
    B.ball((0,0,3.24),(1.45,.3,.13),snow,seg=22,jit=.03); B.box((-.7,.5,3.2),(.34,.34,.9),st,bev=.04); B.box((-.7,.5,3.68),(.44,.44,.1),st,bev=.03); B.ball((-.7,.5,3.75),(.24,.24,.09),snow,seg=14); B.tube([(1.0,-1.04,2.5),(1.0,-1.35,2.6),(1.0,-1.5,2.45)],.025,ir,seg=8,sub=4); B.lathe((1.0,-1.5,2.1),[(.05,0),(.13,.05),(.15,.24),(.08,.34),(0,.36)],wn,seg=16)
    # ---- шлагбаум: шарнир на южной стороне пути, балка ложится поперёк
    Q=Part('z_stoika',(0,0,0)); Q.box((0,-4.7,.18),(1.2,1.1,.36),st,bev=.06); [Q.box((.24*s,-4.7,1.08),(.12,.5,1.7),ir,bev=.03) for s in(1,-1)]; Q.cyl((0,-4.7,1.7),.16,.74,gold,(0,90,0),seg=24); Q.box((0,4.75,.14),(.9,.9,.28),st,bev=.05); [Q.box((.24*s,4.75,.95),(.12,.36,1.5),ir,bev=.03) for s in(1,-1)]; Q.ball((0,-4.7,.4),(.6,.5,.08),snow,seg=14)
    A=Part('z_balka',(0,-4.7,1.7)); N=11
    for i in range(N): A.box((0,-4.3+.86*i,1.7),(.2,.85,.34),red if i%2 else cre,bev=.03)
    A.box((0,-5.5,1.7),(.62,.8,.72),ir,bev=.08,seg=3); A.box((0,-5.5,2.08),(.5,.66,.08),snow,bev=.03); [A.box((.12*s,.2,1.7),(.03,9.4,.07),gold,bev=.008) for s in(1,-1)]; [A.ball((0,-3.6+1.72*i,1.9),(.13,.36,.05),snow,seg=12,jit=.02) for i in range(5)]
    A.plate(star(.36),-.04,.08,gold,(-.13,.0,1.7),(90,0,90),.012)
    for i in range(3): Z=Part('z_zas%d'%(i+1),(0,-1.9+1.9*i,1.7)); y=-1.9+1.9*i; Z.box((0,y,1.7),(.5,.46,.5),ir,bev=.05,seg=3); Z.plate([(q[0]*.36,q[1]*.36) for q in SH[i%3]] if 0 else star(.13,.6,8),0,.03,gold,(-.25,y,1.62),(90,0,-90),.004); Z.torus((0,y,2.02),.17,.045,gold,(0,0,0) if 0 else (90,0,0),seg=22,s2=9); Z.cyl((0,y,1.2),.05,.9,ir,seg=12); Z.box((0,y,.72),(.34,.34,.12),st,bev=.03)
    # ---- ворот
    V=Part('z_vorot',(0,0,0)); V.box((0,0,.12),(1.1,.9,.24),wdd,bev=.04); [V.box((.34*s,0,.62),(.12,.42,.9),wd,bev=.03) for s in(1,-1)]; V.cyl((0,0,.95),.2,.56,wdd,(0,90,0),seg=24); [V.torus((-.2+.1*k,0,.95),.215,.026,ir,(0,90,0),seg=24,s2=7) for k in range(5)]; V.tube([(0,.18,.9),(0,.9,.35),(0,1.5,.18)],.03,ir,seg=7,sub=4)
    K=Part('z_kol',(.5,0,.95)); K.torus((.5,0,.95),.46,.05,wd,(0,90,0),seg=36,s2=10); K.cyl((.46,0,.95),.1,.18,gold,(0,90,0),seg=18); [K.tube([(.5,0,.95),(.5,.6*C(a),.95+.6*S(a))],[.04,.034],wd,seg=10,sub=2) for a in[k*pi/3 for k in range(6)]]; [K.ball((.5,.64*C(a),.95+.64*S(a)),.055,gold,seg=10) for a in[k*pi/3 for k in range(6)]]
    # ---- мачта с большой лампой
    M_=Part('z_mach',(0,0,0)); M_.cyl((0,0,.12),.42,.24,st,seg=28,bev=.05); M_.lathe((0,0,.2),[(.2,0),(.13,.2),(.09,.5),(.075,2.9),(.12,3.0),(.12,3.1)],ir,seg=22); [M_.torus((0,0,z),.1,.022,gold,seg=20,s2=7) for z in(1.0,1.9,2.8)]; TL=(40,0,0); NN=Vector((0,-.643,.766)); c0=Vector((0,0,3.9)); M_.torus(c0,.92,.11,ir,TL,seg=48,s2=12); M_.torus(c0+NN*.03,.79,.03,gold,TL,seg=48,s2=7); M_.cyl(c0-NN*.1,.84,.12,blk,TL,seg=44); M_.lathe((0,.2,4.55),[(.3,0),(.18,.1),(.06,.24),(0,.3)],gold,seg=22); M_.ball((0,.3,4.5),(.5,.28,.12),snow,seg=18,jit=.02)
    for i in range(3): L=Part('z_l%d'%(i+1),(0,0,3.9)); L.cyl(c0+NN*.03,.8,.1,G[i],TL,seg=44,bev=.04); L.plate([(q[0]*1.15,q[1]*1.15) for q in SH[i]],.08,.05,mat('#fff4d0',0,.75,light='#ffffff'),c0,TL,.01)
    # ---- рычаги
    for i in range(3):
        R=Part('r_osn%d'%(i+1),(0,0,0)); R.box((0,0,.1),(.62,.56,.2),ir,bev=.04); R.box((0,0,.38),(.4,.34,.42),P3[i],bev=.05,seg=3); R.torus((0,0,.6),.13,.03,gold,seg=20,s2=7); R.box((0,.32,.85),(.06,.06,1.4),ir,bev=.01); d0=Vector((0,.3,1.6)); R.cyl(d0,.5,.07,cre,TL,seg=36,bev=.02); R.torus(d0+NN*.02,.5,.045,gold,TL,seg=36,s2=8); R.plate([(q[0]*.8,q[1]*.8) for q in SH[i]],.035,.05,P3[i],d0,TL,.01)
        H=Part('r_ruk%d'%(i+1),(0,0,.6)); H.tube([(0,0,.6),(0,0,1.1)],[.045,.035],ir,seg=12,sub=2); H.ball((0,0,1.2),.15,P3[i],seg=22); H.torus((0,0,1.08),.055,.02,gold,seg=14,s2=6)
    build('zast24',2048,preview=int(sys.argv[1]) if len(sys.argv)>1 else 0,ang=48)
PORT[0]=None; THUMB[0]=None; zast()
