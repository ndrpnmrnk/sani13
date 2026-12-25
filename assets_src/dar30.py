# 9.21: шатёр подарков в хабе. dar30: osn — круглый помост с колоннами и горами подарков, krysha — полосатый купол с лампочками и коробкой, gorka — крутится посередине: ярусы с подарками
from kit27 import *
def gift(P,c,w,h,a,m1,m2,m,bow=1):   # коробка с лентой крест-накрест и бантом
    x,y,z=c; P.box((x,y,z+h/2),(w,w,h),m1,(0,0,a),bev=.025); P.box((x,y,z+h-.03),(w+.05,w+.05,.09),m1,(0,0,a),bev=.02)
    for r in(0,90): P.box((x,y,z+h/2+.012),(w+.062,w*.17,h+.03),m2,(0,0,a+r),bev=.01)
    if bow:
        for s in(1,-1): d=V((C(rad(a+25)),S(rad(a+25)),0))*s; P.tube([(x,y,z+h+.02),(x+d.x*w*.26,y+d.y*w*.26,z+h+w*.27),(x+d.x*w*.48,y+d.y*w*.48,z+h+w*.16),(x+d.x*w*.3,y+d.y*w*.3,z+h+.03),(x,y,z+h+.03)],w*.075,m2,seg=8,sub=4,flat=.55)
        P.ball((x,y,z+h+w*.07),(w*.1,w*.1,w*.085),m2,seg=10)
def dar():
    m=kit(.34); v1,v2,wt,g,rd,bl,gr=m['pur'],mat('#7a3ab8',0,0,'cloth',light='#d8a8ff',dark='#2c0e4c'),m['cre2'],m['gold'],m['redc'],m['blu'],m['grc']; PR=[(rd,wt),(bl,g),(gr,rd),(v2,g),(wt,rd),(m['t2'],wt)]
    P=F('osn'); P.lathe((0,0,0),[(0,0),(3.35,0),(3.35,.12),(3.2,.17),(0,.17)],m['sto'],seg=56); P.lathe((0,0,.15),[(0,0),(2.95,0),(2.95,.13),(2.82,.19),(0,.19)],v1,seg=56); P.torus((0,0,.3),2.9,.05,g,seg=60,s2=6); P.cyl((0,0,.33),2.7,.05,m['cut'],seg=48); P.torus((0,0,.355),1.75,.035,g,seg=48,s2=5)
    N_=8
    for k in range(N_):   # витые колонны-леденцы
        a=(k+.5)*2*PI/N_; x,y=2.5*C(a),2.5*S(a); P.cyl((x,y,1.5),.085,2.4,m['wht'],seg=14); P.tube([(x+.075*C(t*.75),y+.075*S(t*.75),.42+t*.055) for t in range(41)],.036,v2,seg=6,sub=1); P.lathe((x,y,.34),[(.17,0),(.17,.07),(.11,.14),(.09,.2)],g,seg=14); P.lathe((x,y,2.55),[(.09,0),(.15,.08),(.17,.16),(0,.16)],g,seg=14)
    for a,r,w,h,t,i in ((2.75,2.2,.62,.5,12,0),(3.35,2.25,.5,.62,40,1),(2.95,1.75,.42,.36,-20,4),(.4,2.25,.6,.46,25,3),(-.15,2.2,.44,.56,-15,2),(1.57,2.2,.66,.6,5,5),(2.1,2.25,.42,.42,30,1),(1.0,2.25,.46,.4,-25,4)): gift(P,(r*C(a),r*S(a),.35),w,h,t,*PR[i],m)
    P.box((0,-3.15,.1),(1.5,.5,.18),m['sto'],bev=.03); P.box((0,-2.95,.24),(1.3,.4,.14),v1,bev=.03)   # ступени к перрону (в -y)
    P=F('krysha',(0,0,0)); n=16; R0,z0,z1=3.25,2.72,4.35
    for k in range(n):
        a=2*PI*k/n; d=2*PI/n; bm=bmesh.new(); prof=[(R0,z0),(2.55,3.02),(1.7,3.4),(.95,3.85),(.42,z1)]; L=[]
        for r,z in prof: L.append([bm.verts.new((r*(1+.028*S(PI*u))*C(a+d*u),r*(1+.028*S(PI*u))*S(a+d*u),z+.05*S(PI*u)*(r/R0))) for u in(0,.25,.5,.75,1)])
        for A,B in zip(L,L[1:]): [bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(4)]
        bot=[bm.verts.new((v.co.x*.985,v.co.y*.985,v.co.z-.07)) for v in L[0]]; [bm.faces.new((bot[i],bot[i+1],L[0][i+1],L[0][i])) for i in range(4)]
        c_=bm.verts.new((0,0,z0+.1)); [bm.faces.new((bot[i+1],bot[i],c_)) for i in range(4)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,wt if k%2 else v2,Matrix.Identity(4))
        h=a+d/2; q=[(R0*S(d/2)*.98*C(PI*i/8),-.34*S(PI*i/8)) for i in range(9)]; P.plate(q,-.02,.04,v2 if k%2 else wt,((R0-.01)*C(h),(R0-.01)*S(h),z0+.02),(90,0,deg(h)+90),.01)   # фестоны
        P.tube([(R0*C(a),R0*S(a),z0+.03),(1.7*C(a),1.7*S(a),3.43),(.42*C(a),.42*S(a),z1+.01)],.028,g,seg=6,sub=5); P.ball(((R0+.04)*C(a),(R0+.04)*S(a),z0+.05),(.085,.085,.085),m['BL'][k%4],seg=9)
    P.torus((0,0,z0+.03),R0,.045,g,seg=64,s2=6); P.lathe((0,0,z1-.06),[(.46,0),(.52,.1),(.4,.16),(.34,.3),(0,.32)],g,seg=24)
    for a,r,sx,sy in((.7,2.3,.75,.5),(2.6,2.2,.8,.55),(4.3,1.5,.5,.4),(5.4,2.5,.6,.42)): P.ball((r*C(a),r*S(a),z0+(R0-r)*.46+.16),(sx,sy,.12),m['sn'],(0,24,deg(a)),seg=16,jit=.03,js=4)   # снег на куполе
    gift(P,(0,0,z1+.2),.95,.72,18,rd,g,m); [P.tube([(.3*s,.05,z1+.95),(.5*s,.1,z1+1.3),(.72*s,.12,z1+1.12),(.44*s,.08,z1+.95)],.07,g,seg=8,sub=4,flat=.5) for s in(1,-1)]
    P=F('gorka'); P.cyl((0,0,.42),1.15,.12,v2,seg=40,bev=.03); P.torus((0,0,.48),1.13,.035,g,seg=44,s2=6); P.cyl((0,0,.95),.16,1.1,g,seg=16); P.cyl((0,0,1.18),.74,.09,v1,seg=34,bev=.025); P.torus((0,0,1.22),.73,.03,g,seg=36,s2=6); P.cyl((0,0,1.6),.1,.8,g,seg=14); P.cyl((0,0,1.86),.42,.08,v2,seg=28,bev=.02); P.torus((0,0,1.9),.41,.026,g,seg=30,s2=6)
    [gift(P,(.82*C(a),.82*S(a),.48),.4,.34+.07*(k%2),deg(a),*PR[k%6],m) for k,a in enumerate([k*2*PI/7 for k in range(7)])]; [gift(P,(.5*C(a),.5*S(a),1.23),.3,.27,deg(a)+20,*PR[(k*2+1)%6],m) for k,a in enumerate([k*2*PI/5 for k in range(5)])]; gift(P,(0,0,1.9),.46,.4,30,rd,g,m)
    build('dar30',2048,preview=PRV,ang=46)
if __name__=='__main__': dar()
