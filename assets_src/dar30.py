# 9.21: шатёр подарков в хабе. dar30: osn — круглый помост с колоннами, krysha — полосатый навес кольцом с лампочками, середина открыта, gorka — крутится посередине: ярусы с подарками, видно сверху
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
    for a,r,w,h,t,i in ((-.35,2.45,.5,.42,-15,2),(-.75,2.5,.4,.52,20,4),(PI+.35,2.45,.5,.5,15,3),(PI+.75,2.5,.42,.36,-22,0)): gift(P,(r*C(a),r*S(a),.35),w,h,t,*PR[i],m)
    P.box((0,-3.15,.1),(1.5,.5,.18),m['sto'],bev=.03); P.box((0,-2.95,.24),(1.3,.4,.14),v1,bev=.03)   # ступени к перрону (в -y)
    P=F('krysha',(0,0,0)); n=16; R0,R1,z0=3.25,2.12,2.72
    for k in range(n):
        a=2*PI*k/n; d=2*PI/n; bm=bmesh.new(); prof=[(R0,z0),(2.85,2.96),(2.45,3.13),(R1,3.22)]; L=[]
        for r,z in prof: L.append([bm.verts.new((r*(1+.028*S(PI*u))*C(a+d*u),r*(1+.028*S(PI*u))*S(a+d*u),z+.05*S(PI*u)*(r/R0))) for u in(0,.25,.5,.75,1)])
        for A,B in zip(L,L[1:]): [bm.faces.new((A[i],A[i+1],B[i+1],B[i])) for i in range(4)]
        bot=[bm.verts.new((v.co.x*.985,v.co.y*.985,v.co.z-.07)) for v in L[0]]; [bm.faces.new((bot[i],bot[i+1],L[0][i+1],L[0][i])) for i in range(4)]
        inn=[bm.verts.new((v.co.x,v.co.y,v.co.z-.09)) for v in L[-1]]; [bm.faces.new((L[-1][i],L[-1][i+1],inn[i+1],inn[i])) for i in range(4)]; [bm.faces.new((bot[i+1],bot[i],inn[i],inn[i+1])) for i in range(4)]
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,wt if k%2 else v2,Matrix.Identity(4))
        h=a+d/2; q=[(R0*S(d/2)*.98*C(PI*i/8),-.34*S(PI*i/8)) for i in range(9)]; P.plate(q,-.02,.04,v2 if k%2 else wt,((R0-.01)*C(h),(R0-.01)*S(h),z0+.02),(90,0,deg(h)+90),.01)   # фестоны
        P.tube([(R0*C(a),R0*S(a),z0+.03),(2.6*C(a),2.6*S(a),3.1),(R1*C(a),R1*S(a),3.24)],.028,g,seg=6,sub=4); P.ball(((R0+.04)*C(a),(R0+.04)*S(a),z0+.05),(.085,.085,.085),m['BL'][k%4],seg=9)
    P.torus((0,0,z0+.03),R0,.045,g,seg=64,s2=6); P.torus((0,0,3.2),R1,.06,g,seg=56,s2=7); [P.ball((R1*C(a),R1*S(a),3.29),(.065,.065,.065),m['BL'][k%4],seg=8) for k,a in enumerate([k*2*PI/20 for k in range(20)])]
    P=F('gorka')
    for r,z,mm in((1.62,.42,v2),(1.08,1.12,v1),(.6,1.78,v2)): P.cyl((0,0,z),r,.12,mm,seg=44,bev=.03); P.torus((0,0,z+.06),r-.02,.036,g,seg=48,s2=6)
    P.cyl((0,0,1.1),.2,1.3,g,seg=18)
    [gift(P,(1.27*C(a),1.27*S(a),.48),.48,.36+.08*(k%2),deg(a),*PR[k%6],m) for k,a in enumerate([k*2*PI/8 for k in range(8)])]; [gift(P,(.8*C(a),.8*S(a),1.18),.4,.34,deg(a)+20,*PR[(k*2+1)%6],m) for k,a in enumerate([k*2*PI/6 for k in range(6)])]
    gift(P,(0,0,1.84),1.02,.82,30,rd,g,m); [P.tube([(0,0,2.66),(.42*C(a),.42*S(a),3.12),(.62*C(a),.62*S(a),2.86),(.3*C(a),.3*S(a),2.68)],.085,g,seg=8,sub=4,flat=.5) for a in(.5,2.07,3.64,5.21)]; P.ball((0,0,2.76),(.13,.13,.11),g,seg=12)
    build('dar30',2048,preview=PRV,ang=46)
if __name__=='__main__': dar()
