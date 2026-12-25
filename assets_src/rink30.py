# 9.21: круглый каток. Лёд ниже плоскости теней (.03), иначе тени мерцают. Проходы по ±y
from kit27 import *
R_=5.4   # как RINK[2] в src/dvor26.js
def rink():
    m=kit(.3); g=m['gold']; ice=mat('#8fcdee',.12,.12,light='#eefaff',dark='#4a94c8',k=.35); deep=mat('#5aa6d8',.12,.12,light='#a8dcf8',dark='#2a6aa4',k=.35); line=flat('#3f86c8','#5aa2dc'); P=F('katok')
    P.lathe((0,0,-.05),[(0,.06),(R_*.985,.06),(R_,0)],ice,seg=96); P.lathe((0,0,-.048),[(R_*.9,.0),(R_*.9,.06),(R_*.985,.061),(R_*.985,0)],deep,seg=96)
    for r in(1.75,3.4): P.lathe((0,0,.009),[(r-.045,-.01),(r-.045,.006),(r+.045,.006),(r+.045,-.01)],line,seg=80)
    for k in range(6):   # снежинка в середине круга
        a=k*PI/3; u=V((C(a),S(a),0)); P.box(tuple(u*.75)[:2]+(.008,),(1.4,.085,.014),line,(0,0,deg(a)),bev=0)
        for d,l in((.62,.42),(1.02,.34)): [P.box(tuple(u*d+V((C(a+s*.8),S(a+s*.8),0))*l*.5)[:2]+(.0075,),(l,.07,.014),line,(0,0,deg(a+s*.8)),bev=0) for s in(1,-1)]
    for r,o,l in((4.3,.2,1.1),(3.9,2.1,1.3),(4.5,3.6,.9),(2.6,1.0,1.4),(2.4,4.6,1.2),(4.1,5.2,.8)): P.tube([(r*C(o+t*l/10),(r-.25)*S(o+t*l/10),.012) for t in range(11)],.009,m['sn'],seg=4,sub=1,flat=.4)
    N=60; gap=.235; A=[a for a in [2*PI*(i+.5)/N for i in range(N)] if min(abs(a-PI/2),abs(a-3*PI/2))>gap]; L=2*PI*(R_+.09)/N
    for i,a in enumerate(A):   # бортик: ровная дуга, красные и белые доски через одну, деревянный поручень
        c=((R_+.09)*C(a),(R_+.09)*S(a)); t=deg(a)+90; P.box((*c,.33),(L*1.012,.1,.6),(m['r1'],m['wht'])[(i//2)%2],(0,0,t),bev=.012); P.box((*c,.66),(L*1.03,.2,.08),m['cut'],(0,0,t),bev=.02)
    for q in(0,1):   # снежный вал ровной дугой, концы сходят на нет; поручень припорошен
        a0,a1=PI/2+gap+.06+q*PI,3*PI/2-gap-.06+q*PI; n=40; P.tube([((R_+.72)*C(a0+(a1-a0)*k/n),(R_+.72)*S(a0+(a1-a0)*k/n),.02) for k in range(n+1)],[.1+.44*min(1,S(PI*k/n)*4)*(1+.09*S(k*1.7)+.06*S(k*2.9)) for k in range(n+1)],m['sn'],seg=14,sub=2)
        P.tube([((R_+.09)*C(a0+(a1-a0)*k/n),(R_+.09)*S(a0+(a1-a0)*k/n),.71) for k in range(n+1)],[.05+.035*abs(S(k*.9)) for k in range(n+1)],m['sn'],seg=8,sub=1,flat=.6)
    for a in [PI/2-gap,PI/2+gap,3*PI/2-gap,3*PI/2+gap]+[k*PI/4 for k in(0,1,3,4,5,7)]:   # столбики с шарами-лампами
        x,y=(R_+.09)*C(a),(R_+.09)*S(a); P.cyl((x,y,.55),.12,1.1,m['log'],seg=14,bev=.02); P.torus((x,y,1.08),.125,.03,g,seg=18,s2=6); P.ball((x,y,1.27),(.19,.19,.19),m['gls'],seg=16); P.ball((x,y,1.45),(.12,.12,.045),m['sn'],seg=10)
    build('rink30',2048,preview=PRV,ang=46)
if __name__=='__main__': rink()
