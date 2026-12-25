# 9.18: брусчатка площади с медальонами и лесная тропинка из плоских камней. python3 assets_src/ground27.py
import os; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'ground16.py')).read(); exec(src[:src.index('# ---------- город: брусчатка веером')])
r=np.random.default_rng(31); pts=[]; st=37
for k in range(1,14):
    R_=k*st; n=int(2*np.pi*R_/st); [pts.append((N/2+R_*np.cos(a+k*.4)+r.uniform(-1.5,1.5),N/2+R_*np.sin(a+k*.4)+r.uniform(-1.5,1.5))) for a in np.arange(n)*2*np.pi/n]
pts.append((N/2,N/2))
for k in range(1,7):   # четверть-круги по углам: на стыке плиток складываются во второй медальон
    R_=k*st; n=int(2*np.pi*R_/st); [pts.append(((R_*np.cos(a+k*.7))%N,(R_*np.sin(a+k*.7))%N)) for a in np.arange(n)*2*np.pi/n]
pts.append((0,0)); P0=np.array([p for p in pts if 0<=p[0]<N and 0<=p[1]<N])
g=np.arange(0,N,st*.97)+st/2; q=np.array([(x+r.uniform(-4,4),y+r.uniform(-4,4)) for y in g for x in g if x<N and y<N]); d=np.hypot(q[:,0]-N/2,q[:,1]-N/2); e0=np.hypot(np.minimum(q[:,0],N-q[:,0]),np.minimum(q[:,1],N-q[:,1])); keep=(d>13.6*st)&(e0>6.7*st); P0=np.vstack([P0,q[keep]]); keep=[]; t=cKDTree(P0)
used=np.zeros(len(P0),bool)
for i in range(len(P0)):
    if used[i]: continue
    keep.append(i); used[t.query_ball_point(P0[i],st*.62)]=True
pts=P0[keep]; idn,e=cells(pts,1,1,3,5); c=pts; dx,dy=c[:,0]-N/2,c[:,1]-N/2; rd=np.hypot(dx,dy)/st; an=np.arctan2(dy,dx); cx=np.minimum(c[:,0],N-c[:,0]); cy=np.minimum(c[:,1],N-c[:,1]); rc=np.hypot(cx,cy)/st; ac=np.arctan2(cy,cx)
rays=np.abs((an/(2*np.pi)*8)%1-.5)*2; star=rd<(3.0+6.2*rays**1.5); pal=np.array([hx(v) for v in('666780','70718c','5c5d76','7a7890')]); C0=pal[r.integers(0,4,len(c))]*(1+r.uniform(-.14,.16,(len(c),1)))
def put(m,h): C0[m]=hx(h)*(1+r.uniform(-.14,.16,(m.sum(),1)))
put((rd>11.6)&(rd<12.7),'7a5a62'); put((rd>9.6)&(rd<10.6),'918a80'); put(star&(rd>.6),'8c867e'); put(star&(rd>.6)&(rd<2.6),'7a5a62'); put(rd<.6,'a8a296')
C0=C0.astype(np.float32); C,h,s=pave(['ffffff'],idn,e,5,5.0,None); base=C/np.maximum(C0[idn]*0+C,1e-4); shade=C/ (np.ones(3,np.float32)); C=C0[idn]*np.clip(C,0,1.6)*1.15; save('bruk',C,h,8,s*.85)
# ---------- тропинка: плоские камни в утоптанном снегу с хвоей и щепками ----------
r=np.random.default_rng(33); G=6; pts=np.array([((i+.5+r.uniform(-.27,.27)+.5*(j%2))*N/G%N,(j+.5+r.uniform(-.25,.25))*N/G) for j in range(G) for i in range(G)]); idn,e=cells(pts,1,1.12,3,16); e=e-15+(n2-.5)*12; stn=np.clip(e/7,0,1); C,h,s=pave(['565468','625e70','4c4a5e','6a6474'],idn,e,9,9,'74604e',.14); gr=hx('9aa6c4')*X(.62+.55*n1)*X(.86+.3*n4); dirt=np.clip(n3*2.3-1.0,0,1)*np.clip(n2*2-.5,0,1); gr=gr*X(1-dirt*.55)+hx('4a382a')*X(dirt*.55); C=C*X(stn)*1.1+gr*X(1-stn); h=h*stn*.9+(1-stn)*(.34+n1*.2+n4*.05)
for _ in range(900):   # хвоинки и щепки
    x,y=r.uniform(0,N,2); a=r.uniform(0,6.283); l=r.uniform(8,22); c=hx(['3a5a34','6a4a28','8a6236','2c4a2c'][r.integers(4)])*r.uniform(.7,1.2); wd=int(r.integers(1,3))
    for ox in(-N,0,N):
        for oy in(-N,0,N): cv2.line(C,(int((x+ox)*16),int((y+oy)*16)),(int((x+ox+np.cos(a)*l)*16),int((y+oy+np.sin(a)*l)*16)),c.tolist(),wd,cv2.LINE_AA,4)
save('trop',C,h,7,np.clip(1.05-stn*.75,0,1)); cv2.imwrite('/tmp/gr27.jpg',np.hstack([cv2.resize(cv2.imread(f'{OUT}/{n}_c.webp'),(900,900),interpolation=cv2.INTER_AREA) for n in('bruk','trop')]))
