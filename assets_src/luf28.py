# 9.19: вещи Лучезара: призма в латунном обруче, дезинтегратор, кольца лучей, сердцевина и спираль толстого луча. python3 luf28.py [-p]
import sys; import heroes4 as h4; from heroes4 import *; import lib; from mathutils import Vector as V, Matrix; import kit27
pi=math.pi; C=math.cos; S=math.sin; PRV='-p' in sys.argv; kit27.PRV=PRV; X0=[0]
def F(n): X0[0]+=0; return Part(n,(0,0,0))
def go():
    reset(); CALM[0]=.3; q=lambda c,l,d,k='paint',me=0,em=0: mat(c,me,em,k,light=l,dark=d)
    br=mat('#b87a34',1,light='#ffd894',dark='#4a2a0a'); gd=mat('#e0b050',1,light='#fff0b8',dark='#6a4410'); cu=mat('#c06a34',1,light='#ffc498',dark='#481a08'); chm=mat('#9fb2bc',1,light='#ffffff',dark='#34444e'); st=mat('#2a2c38',.7,light='#8e94ae',dark='#0a0b12'); lt=mat('#5a3620',.05,light='#a87048',dark='#200f06')
    gas=q('#1fb8ac','#a8fff0','#0a5c5c','paint',.25,.5); ne=q('#2ce0c4','#b8fff2','#0a8a7c','paint',0,.95); wh=q('#a8fff0','#ffffff','#4ad8c4','paint',0,1.15)
    fc=[q(c,l,d,'paint',.15,.3) for c,l,d in(('#5ad8ff','#e0f8ff','#1a78b0'),('#8a7cff','#e2dcff','#3a2cb0'),('#ff7cc8','#ffe0f2','#b02a78'),('#ffc85a','#fff2cc','#b0701a'),('#6affb8','#e0ffee','#1aa068'),('#b8f0ff','#ffffff','#4aa0c0'))]
    # призма: вытянутый огранённый кристалл, каждая грань своего цвета
    P=F('prizma'); n=6
    def ring(r,z,o=0): return [(r*C(2*pi*(i+o)/n),r*S(2*pi*(i+o)/n),z) for i in range(n)]
    A,B,D=ring(.2,.1),ring(.24,-.02,.5),ring(.13,-.26,0); T_=(0,0,.4); K_=(0,0,-.42)
    def face(vs,m,sh=.94):
        c=sum((V(v) for v in vs),V())/len(vs); bm=bmesh.new(); f=bm.faces.new([bm.verts.new(c+(V(v)-c)*sh) for v in vs]); f.normal_update()
        if f.normal.dot(c)<0: f.normal_flip()
        P._add(bm,m,Matrix())
    for i in range(n):
        j=(i+1)%n; face([T_,A[i],A[j]],fc[i%6]); face([A[i],B[i],A[j]],fc[(i+2)%6]); face([A[j],B[i],B[j]],fc[(i+4)%6]); face([B[i],D[j],B[j]],fc[(i+1)%6]); face([B[i],D[i],D[j]],fc[(i+3)%6]); face([K_,D[j],D[i]],fc[(i+5)%6])
        for a,b in((T_,A[i]),(A[i],A[j]),(A[i],B[i]),(B[i],A[j]),(B[i],B[j]),(B[i],D[j]),(B[i],D[i]),(D[i],D[j]),(D[i],K_)): P.tube([a,b],.0085,wh,seg=6,sub=1)
    P.ball((0,0,.02),.085,wh,seg=14)
    P=F('obruch'); P.torus((0,0,0),.36,.02,br,seg=56,s2=8); P.torus((0,0,0),.36,.008,gd,seg=56,s2=6,sc=(1.06,1.06,1)); [P.ball((.36*C(a),.36*S(a),0),.036,gd,seg=14) for a in[k*pi/2 for k in range(4)]]; [P.cyl((.31*C(a),.31*S(a),0),.012,.1,cu,(0,90,math.degrees(a)),seg=10,bev=.003) for a in(0,pi)]
    # дезинтегратор: три колбы вокруг ствола, катушка, большая тарелка-излучатель, две рукояти. Ствол вдоль +x
    P=F('dezi'); R=(0,90,0); L=lambda x,pr,m,sg=36: P.lathe((x,0,0),pr,m,R,seg=sg)
    L(-.42,[(0,0),(.07,0),(.105,.03),(.115,.08),(.1,.12),(0,.12)],br); P.ball((-.42,0,0),.05,ne,seg=16); L(-.31,[(0,0),(.1,0),(.112,.02),(.112,.1),(.1,.12),(0,.12)],st)
    for a in(pi/2,pi/2+2*pi/3,pi/2+4*pi/3):
        y,z=.13*C(a),.13*S(a); J=lambda x,pr,m: P.lathe((x,y,z),pr,m,R,seg=24); J(-.24,[(0,0),(.052,0),(.062,.014),(.056,.04),(0,.04)],br); J(-.2,[(.05,0),(.068,.03),(.074,.12),(.068,.21),(.05,.24)],gas); J(.03,[(0,0),(.056,0),(.062,.026),(.05,.04),(0,.04)],br); P.tube([(.06,y,z),(.13,y*.9,z*.9),(.2,y*.5,z*.5)],.017,cu,seg=9,sub=5)
        for b in range(4): c=b*pi/2+.4; P.tube([(-.2,y+.053*C(c),z+.053*S(c)),(-.09,y+.079*C(c),z+.079*S(c)),(.04,y+.053*C(c),z+.053*S(c))],.0065,chm,seg=6,sub=5)
    L(-.2,[(0,0),(.062,0),(.062,.5),(0,.5)],st); [P.torus((.16+.03*i,0,0),.078-.001*i,.0135,cu,R,seg=30,s2=7) for i in range(7)]; L(.36,[(0,0),(.075,.0),(.085,.02),(.06,.045),(.05,.06),(.05,.1),(0,.1)],br)
    L(.44,[(.05,0),(.07,.02),(.13,.06),(.19,.13),(.215,.21),(.222,.216),(.214,.224),(.2,.2),(.16,.13),(.1,.075),(.03,.05),(0,.05)],chm,48); [P.torus((.485+.043*i,0,0),r,.008,gd,R,seg=44,s2=6) for i,r in enumerate((.105,.155,.193,.214))]
    P.tube([(.48,0,0),(.66,0,0)],[.026,.014],cu,seg=12,sub=2); [P.torus((.54+.04*i,0,0),.034-.004*i,.008,ne,R,seg=20,s2=6) for i in range(3)]; P.ball((.69,0,0),.042,wh,seg=18)
    for g in(1,-1): P.tube([(-.1,.12*g,-.1),(-.1,.24*g,-.12),(-.09,.31*g,-.08)],[.022,.02,.022],st,seg=10,sub=4); P.tube([(-.13,.315*g,-.15),(-.1,.315*g,-.02)],[.034,.032],lt,seg=14,sub=2)
    P.tube([(-.3,0,.12),(-.22,0,.24),(.02,0,.24),(.1,0,.1)],.015,br,seg=9,sub=5); P.cyl((-.1,0,.245),.045,.03,st,seg=22,bev=.006); P.torus((-.1,0,.262),.044,.007,gd,seg=24,s2=6); P.tube([(-.1,0,.266),(-.078,.02,.266)],.004,ne,seg=5,sub=1)
    # кольцо луча и толстый луч: длина 1 вдоль +x, радиус 1
    P=F('krug'); P.torus((0,0,0),1,.075,ne,R,seg=48,s2=7); P.torus((0,0,0),.8,.03,wh,R,seg=44,s2=5)
    P=F('serd'); P.lathe((0,0,0),[(0,0),(.55,.004),(.8,.02),(.92,.06),(1,.14),(1,.86),(.92,.94),(.8,.98),(.55,.996),(0,1)],wh,R,seg=22)
    P=F('spir'); [P.tube([(k/9,C(k/90*pi*10+a),S(k/90*pi*10+a)) for k in range(91)],[.12*min(1,.15+k/8,.15+(90-k)/8) for k in range(91)],ne,seg=6,sub=1) for a in(0,pi)]   # длина 10
    build('lu28',1024,preview=0,ang=34); kit27.look('lu28',[((2.4,-6.4,3.0),(2.4,0,.0))],sp=[0,0,1.6,3.4,4.6,6])
if __name__=='__main__': go()
