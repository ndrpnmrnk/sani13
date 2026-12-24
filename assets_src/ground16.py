# 9.2: покрытия земли для каждого края и новый снег. python3 assets_src/ground16.py
# *_c — цвет, *_n — нормаль (R, G) и где копится снег (B)
import numpy as np,cv2,os
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets'); N=1024
def tn(freq,oct=4,seed=0):
    r=np.random.default_rng(seed); o=np.zeros((N,N),np.float32); a=1;s=0
    for k in range(oct):
        f=freq*2**k; g=r.random((f,f),dtype=np.float32); g=np.pad(g,((2,3),(2,3)),mode='wrap'); c=N/f; y,x=np.mgrid[0:N,0:N].astype(np.float32); o+=a*cv2.remap(g,x/c+2,y/c+2,cv2.INTER_CUBIC); s+=a;a*=.5
    o/=s; return np.clip((o-o.min())/(o.max()-o.min()),0,1)
hx=lambda h: np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def blur(a,s):   # размытие без шва
    k=int(s*3)|1; p=k; return cv2.GaussianBlur(cv2.copyMakeBorder(a,p,p,p,p,cv2.BORDER_WRAP),(k,k),s)[p:-p,p:-p]
def norm(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k; n=np.dstack([-dx,-dy,np.ones_like(h)]); return n/np.linalg.norm(n,axis=2,keepdims=True)
def save(n,c,h,k,snow):
    cv2.imwrite(f'{OUT}/{n}_c.webp',(np.clip(c[...,::-1],0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90]); nn=norm(h,k)*.5+.5
    cv2.imwrite(f'{OUT}/{n}_n.webp',(np.clip(np.dstack([snow,nn[...,1],nn[...,0]]),0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
yy,xx=np.mgrid[0:N,0:N].astype(np.float32); n1,n2,n3,n4=tn(6,5,1),tn(28,3,2),tn(3,4,3),tn(90,2,4); X=lambda a:a[...,None]
def cells(pts,sx=1.,sy=1.,p=4,warp=7):   # камни вокруг точек: номер, расстояние до края
    P=np.vstack([pts+[dx*N,dy*N] for dx in(-1,0,1) for dy in(-1,0,1)]); S=np.array([sx,sy]); q=np.dstack([xx+(n1-.5)*warp,yy+(n2-.5)*warp]).reshape(-1,2)*S; d,i=cKDTree(P*S).query(q,k=2,p=p); return (i[:,0]%len(pts)).reshape(N,N),((d[:,1]-d[:,0])/2).reshape(N,N).astype(np.float32)
def pave(cols,idn,e,seed,edge=5.5,acc=None,pa=.1,wear='c8d2ff'):
    r=np.random.default_rng(seed); m=idn.max()+1; pal=np.array([hx(c) for c in cols]); k=r.integers(0,len(cols),m); c=pal[k]*(1+r.uniform(-.2,.24,(m,1))).astype(np.float32)
    if acc is not None: w=r.random(m)<pa; c[w]=hx(acc)*(1+r.uniform(-.2,.2,(w.sum(),1)))
    tilt=r.uniform(-1,1,(m,2)).astype(np.float32); lift=r.random(m).astype(np.float32); dome=1-np.exp(-(np.maximum(e,0)/edge)**1.5); C=c[idn]*X(.34+.78*dome)*X(.78+.42*n2)*X(.9+.2*n4)
    C+=X(np.clip(1-np.abs(e-edge*1.25)/edge,0,1)*np.clip(n2*1.7-.6,0,1)*.12)*hx(wear); C=C*X(1-np.clip(n1-.62,0,1)*1.1)+X(np.clip(.4-n1,0,1)*.28)*hx('8f93b8')
    h=dome*(.72+.28*lift[idn])+(tilt[idn][...,0]*((xx%64)/64-.5)+tilt[idn][...,1]*((yy%64)/64-.5))*.1*dome+n2*.07+n4*.03; return C,h,1-dome
# ---------- город: брусчатка веером ----------
r=np.random.default_rng(7); pts=[]; F=4; lam=N/F; rows=26; st=N/rows
for j in range(rows):
    for f in range(F):
        for a in np.linspace(-1,1,8)[:-1]+(j%2)/7.: u=a if a<1 else a-2; x=(f+.5+u/2)*lam; y=(j+.5)*st-34*(1-u*u); pts.append((x+r.uniform(-2,2),y+r.uniform(-2,2)))
pts=np.array(pts)%N; idn,e=cells(pts,1,1.02); save('cobble',*(lambda C,h,s:(C,h,8.5,s))(*pave(['343648','40404f','2c2e40','4a4856','3a3c52'],idn,e,3,5.2,'5c463e',.09)))
# ---------- город: плиты вразбежку, с выщербленными краями ----------
r=np.random.default_rng(8); rh=[N//6]*6; idn=np.zeros((N,N),np.int32); e=np.zeros((N,N),np.float32); k=0; y0=0; rh=[172,170,171,170,171,170]
for j,h_ in enumerate(rh):
    cuts=np.sort((np.array([0,.27,.52,.78])+r.uniform(-.04,.04,4)+j*.13)%1)*N; yr=slice(y0,y0+h_); dy=np.minimum(yy[yr]-y0,y0+h_-1-yy[yr])
    for q in range(4): a,b=cuts[q],cuts[(q+1)%4]; w=(b-a)%N; rx=(xx[yr]-a)%N; m=rx<w; idn[yr][m]=k; e[yr][m]=np.minimum(np.minimum(rx,w-rx),dy)[m]; k+=1
    y0+=h_
e=e+(n2-.5)*5; crack=np.clip(1-np.abs(n1-.5)*70,0,1)*np.clip(n3*3-1.5,0,1); C,h,s=pave(['4c4d62','565870','444658','5e5c70'],idn,e,5,7); C*=X(1-.6*crack); save('slab',C,h*.8-crack*.25,8,s*.9)
# ---------- лес: мёрзлая земля, хвоя, листья, камешки, корни ----------
r=np.random.default_rng(9); C=hx('2e241c')*X(.55+.9*n1)+hx('3c4a30')*X(np.clip(n3*1.8-.8,0,1)*.55*(.5+n2)); h=n1*.8+n2*.25+n4*.08
def strokes(n,L,wd,cols,dh,curve=.15):
    global C,h
    lay=np.zeros((N,N,3),np.float32); al=np.zeros((N,N),np.float32)
    for _ in range(n):
        x,y=r.uniform(0,N,2); a=r.uniform(0,6.283); l=r.uniform(*L); c=hx(cols[r.integers(len(cols))])*r.uniform(.7,1.3); b=a+r.normal(0,curve); P=np.array([[x,y],[x+np.cos(a)*l/2,y+np.sin(a)*l/2],[x+np.cos(a)*l/2+np.cos(b)*l/2,y+np.sin(a)*l/2+np.sin(b)*l/2]])
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                Q=P+[ox,oy]
                if Q.max(0).min()<-9 or Q.min(0).max()>N+9: continue
                q=(Q*16).astype(np.int32).reshape(-1,1,2); cv2.polylines(lay,[q],False,c.tolist(),wd,cv2.LINE_AA,4); cv2.polylines(al,[q],False,1.,wd,cv2.LINE_AA,4)
    sh=np.roll(al,(3,3),(0,1)); C=C*X(1-.45*np.clip(sh-al,0,1)); C=C*X(1-al)+lay; h=h+al*dh
strokes(26,(260,520),9,['2a1c14','33241a'],.34,.5); strokes(5200,(16,34),2,['5a3c1e','6e4a24','3a4a26','4a5a30','7a5a30'],.09)
def blobs(n,R_,cols,dh,sq=.6):
    global C,h
    for _ in range(n):
        x,y=r.uniform(0,N,2); a=r.uniform(R_[0],R_[1]); b=a*r.uniform(sq,1); t=r.uniform(0,180); c=hx(cols[r.integers(len(cols))])*r.uniform(.75,1.25)
        for ox in(-N,0,N):
            for oy in(-N,0,N):
                X0,Y0=x+ox,y+oy
                if not(-50<X0<N+50 and -50<Y0<N+50): continue
                m=np.zeros((N,N),np.float32); x0,x1,y0,y1=[int(np.clip(v,0,N)) for v in(X0-a*2,X0+a*2,Y0-a*2,Y0+a*2)]
                if x1<=x0 or y1<=y0: continue
                u=(xx[y0:y1,x0:x1]-X0); v=(yy[y0:y1,x0:x1]-Y0); ct,s_=np.cos(np.radians(t)),np.sin(np.radians(t)); d=np.hypot((u*ct+v*s_)/a,(-u*s_+v*ct)/b)+(n2[y0:y1,x0:x1]-.5)*.3; k=np.clip((1-d)*5,0,1); dm=np.sqrt(np.clip(1-d*d,0,1)); C[y0:y1,x0:x1]=C[y0:y1,x0:x1]*X(1-k)*X(1-.4*np.clip(1.35-d,0,1)*(1-k))+c*X(k*(.5+.7*dm)); h[y0:y1,x0:x1]+=k*dm*dh
blobs(150,(7,20),['4a4a56','5a5862','3a3a46'],.5); blobs(120,(7,13),['7a3a1a','8a5a20','5a2a18'],.08,.45)
save('earth',C*1.12,h,7,np.clip(1.1-h*.8,0,1))
# ---------- ледник: глубокий лёд ----------
def web(n,seed,w,p=2):
    q=np.random.default_rng(seed).uniform(0,N,(n,2)); P=np.vstack([q+[dx*N,dy*N] for dx in(-1,0,1) for dy in(-1,0,1)]); d,_=cKDTree(P).query(np.dstack([xx+(n1-.5)*70,yy+(n3-.5)*60]).reshape(-1,2),k=2,p=p); e=((d[:,1]-d[:,0])/2).reshape(N,N).astype(np.float32); return np.exp(-(e/w)**1.2),e,_[:,0].reshape(N,N)%n
A,eA,iA=web(16,3,2.1); B_,eB,iB=web(70,4,1.1); D_,_,_=web(240,5,.8); far=np.roll(blur(A,7),(16,10),(0,1)); mask=np.clip(n3*2.4-.8,0,1)
C=hx('0d2f47')*X(.6+.9*n1)+hx('1f6a86')*X(np.clip(n3*1.5-.45,0,1)*.75)+hx('3a9ab4')*X(far*.35); C+=hx('d8f4ff')*X(A*.55*(.4+n2)+B_*.3*mask+D_*.12*(1-mask)); r=np.random.default_rng(12); tone=r.uniform(.8,1.22,16).astype(np.float32)[iA]; C*=X(tone)
for _ in range(420):
    x,y=r.uniform(20,N-20,2); a=r.uniform(1.2,4.5)
    if n2[int(y),int(x)]>.45: cv2.circle(C,(int(x*16),int(y*16)),int(a*16),(np.array([.42,.66,.76])*r.uniform(.6,1.1)).tolist(),1,cv2.LINE_AA,4)
save('icefl',C,1-A*.6-B_*.3*mask+n1*.12+tone*.12,5,np.clip(A*.8+(n1-.35)*.9,0,1))
# ---------- фабрика: клинкер ёлочкой, на тротуаре рифлёная сталь ----------
u=N//16; gx=(xx//u).astype(int); gy=(yy//u).astype(int); k=(gx-gy)%4; hor=k<2; ox=np.where(hor,gx-k,gx); oy=np.where(hor,gy,gy-(3-k)); lx=xx-ox*u; ly=yy-oy*u; w=np.where(hor,2*u,u); H=np.where(hor,u,2*u); e=np.minimum(np.minimum(lx,w-1-lx),np.minimum(ly,H-1-ly)).astype(np.float32)+(n2-.5)*5; idn=((ox%16)*16+(oy%16)); C,h,s=pave(['5a2c24','6a3628','4a2620','70402e'],idn,e,11,5,'2c2830',.13,'ffb890'); soot=np.clip(n3*2-.95,0,1); C=C*X(1-.55*soot); save('clink',C,h,8,s)
P_=N//2; px,py=xx%P_,yy%P_; ed=np.minimum(np.minimum(px,P_-1-px),np.minimum(py,P_-1-py)); g=64; a_=((xx//g+yy//g)%2)<1; cx,cy=xx%g-g/2,yy%g-g/2; t=np.where(a_,(cx+cy)/1.414,(cx-cy)/1.414); v=np.where(a_,(cx-cy)/1.414,(cx+cy)/1.414); d=np.hypot(t/23,v/6.2); br=np.clip((1-d)*4,0,1)*(ed>30); seam=np.exp(-(ed/3.2)**2); rim=np.clip(1-np.abs(ed-17)/3,0,1)*0
riv=np.zeros((N,N),np.float32); 
for bx in(0,P_):
    for by in(0,P_):
        for q in np.linspace(26,P_-26,7):
            for (x,y) in((bx+q,by+16),(bx+q,by+P_-16),(bx+16,by+q),(bx+P_-16,by+q)): cv2.circle(riv,(int(x),int(y)),7,1.,-1,cv2.LINE_AA)
riv=blur(riv,1.6); rust=np.clip(n1*2.6-1.55,0,1)*np.clip(n2*2-.4,0,1); C=hx('3a4052')*X(.62+.55*n1)*X(.85+.3*n4)+hx('9aa6c4')*X(br*.3*(.4+n2))+hx('aab4cc')*X(riv*.25); C=C*X(1-.8*seam)*X(1-.75*rust)+hx('7a3a1a')*X(rust*.7); hz=((xx+yy)//43%2<1)&(ed>24)&(ed<46)&((xx<P_)^(yy<P_)); paint=hz*np.clip(n2*2.4-.45,0,1); C=C*X(1-paint*.8)+hx('c88a1c')*X(paint*.62); save('plate',C,br*.55+riv*.8-seam*.9+n2*.06,7,np.clip(seam+.25*(1-br),0,1))
# ---------- парк: мозаика со звёздами, на тротуаре крашеный настил ----------
g=N//32; cx=(xx//g).astype(int); cy=(yy//g).astype(int); r=np.random.default_rng(15); lx,ly=xx%g,yy%g; e=np.minimum(np.minimum(lx,g-1-lx),np.minimum(ly,g-1-ly)).astype(np.float32)+(n2-.5)*4; idn=cy*32+cx; zx,zy=(cx%16)-7.5,(cy%16)-7.5; ang=np.arctan2(zy,zx); rad=np.hypot(zx,zy); star=rad<(2.6+3.4*np.abs(((ang/6.2832*8)%1)*2-1)); ring=np.abs(rad-7.2)<.55; corner=(np.abs(zx)>6.6)&(np.abs(zy)>6.6)
C,h,s=pave(['4a4668','544e74','403e5e'],idn,e,16,3.6); mul=np.clip(C/ (hx('4a4668')*1.0),0,2); C=np.where(X(star),mul*hx('9a7434'),C); C=np.where(X(star&(rad<2.4)),mul*hx('a8a0b0')*.9,C); C=np.where(X(ring),mul*hx('7a2c48'),C); C=np.where(X(corner),mul*hx('2c6a6e'),C); save('mosaic',C,h,7,s*.2)
r=np.random.default_rng(17); pw=N//10; idn=(xx//pw).astype(int); lx=xx-idn*pw; off=r.uniform(0,N,16)[idn]; L_=N/2; ly=(yy+off)%L_; kb=idn*4+((yy+off)//L_).astype(int)%2; e=np.minimum(np.minimum(lx,pw-1-lx),np.minimum(ly,L_-1-ly)).astype(np.float32); gr=tn(8,3,21); grain=.5+.5*np.sin((lx+ (blur(n3,6)-.5)*150+gr*24+kb*31)*.42); C,h,s=pave(['6a4630','74503a','5c3c2a'],kb,e,18,3); C*=X(.78+.34*grain); pt=np.isin(kb%8,(1,4))*np.clip(n2*2.8-.7,0,1)*np.clip(n1*2.2-.4,0,1); C=C*X(1-pt*.75)+np.where(X(kb%8==1),hx('a83048'),hx('2f7f86'))*X(pt*.6)
for i in range(10):
    for q in range(2):
        y=(q*L_-off[0,min(i*pw+5,N-1)])%N
        for dy in(14,L_-14):
            for dx in(16,pw-16): cv2.circle(C,(int(i*pw+dx),int((y+dy)%N)),4,(.12,.1,.12),-1,cv2.LINE_AA)
save('boards',C,h*.8+grain*.07,7,s*.5)
# ---------- снег: наст с ветровой рябью, без пятен ----------
a=tn(3,5,11); b=tn(12,4,12); w=blur(tn(5,3,13),5); rip=np.sin((yy*.9+xx*.42)*2*np.pi*11/N*1.0+ (w-.5)*15+(a-.5)*9)   # целое число волн по обеим осям
rip=np.sin(2*np.pi*(12*yy+5*xx)/N+(w-.5)*15+(a-.5)*9); rip=np.sign(rip)*np.abs(rip)**.8; f=blur(tn(150,2,14),.8); h=a*1.5+b*.4+rip*.055*np.clip(b*2-.5,0,1)+f*.045; nn=norm(h,20); l=np.clip(.62+nn[...,0]*-.34+nn[...,1]*-.34,0,1); C=hx('8fa0cc')*X(1-l)+hx('eef3ff')*X(l); C=C*.72+hx('c3cfec')*.28; C*=X(.95+.09*f); r=np.random.default_rng(19); sp=(r.random((N,N))>.9992).astype(np.float32); C+=X(blur(sp,.7)*1.6); save('snow',C,h,17,a)
names=['cobble','slab','earth','icefl','clink','plate','mosaic','boards','snow']; ims=[cv2.resize(cv2.imread(f'{OUT}/{n}_c.webp'),(420,420),interpolation=cv2.INTER_AREA) for n in names]; cv2.imwrite('/tmp/tex2.jpg',np.vstack([np.hstack(ims[i:i+3]) for i in(0,3,6)]))
print([(n,os.path.getsize(f'{OUT}/{n}_c.webp')//1024,os.path.getsize(f'{OUT}/{n}_n.webp')//1024) for n in names])
