import numpy as np,cv2,os
from scipy.spatial import cKDTree
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets')
R=np.random.default_rng(5); N=1024
def tn(freq,oct=4,seed=0):  # tileable fractal noise 0..1
    r=np.random.default_rng(seed); o=np.zeros((N,N),np.float32); a=1;s=0
    for k in range(oct):
        f=freq*2**k; g=r.random((f,f),dtype=np.float32); g=np.pad(g,((2,3),(2,3)),mode='wrap')
        c=N/f; y,x=np.mgrid[0:N,0:N].astype(np.float32); o+=a*cv2.remap(g,x/c+2,y/c+2,cv2.INTER_CUBIC); s+=a;a*=.5
    return np.clip(o/s,0,1)
def hexa(h): return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],np.float32)
def norm(h,k):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*k; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*k
    n=np.dstack([-dx,-dy,np.ones_like(h)]); return n/np.linalg.norm(n,axis=2,keepdims=True)
def save(n,c,h,k,snow):
    cv2.imwrite(f'{OUT}/{n}_c.webp',(np.clip(c[...,::-1],0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88])
    nn=norm(h,k)*.5+.5; m=np.dstack([snow,nn[...,1],nn[...,0]])  # BGR => R=nx G=ny B=snow height
    cv2.imwrite(f'{OUT}/{n}_n.webp',(np.clip(m,0,1)*255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,90])
n1,n2,n3=tn(6,5,1),tn(28,3,2),tn(3,4,3)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
# cobbles: rows of rounded setts in shallow fans
rows,cols=22,15; pts=[]
for r in range(rows):
    for c in range(cols): pts.append(((c+(r%2)*.5+R.uniform(-.13,.13))*N/cols,(r+.5+R.uniform(-.1,.1))*N/rows))
pts=np.array(pts); P=np.vstack([pts+[dx*N,dy*N] for dx in(-1,0,1) for dy in(-1,0,1)]); S=np.array([1,1.35])
q=np.dstack([xx+(n1-.5)*16,yy+(n2-.5)*12]).reshape(-1,2)*S; d,i=cKDTree(P*S).query(q,k=2); e=((d[:,1]-d[:,0])/2).reshape(N,N).astype(np.float32); idn=(i[:,0]%len(pts)).reshape(N,N)
dome=1-np.exp(-e/6.5); rnd=R.random(len(pts)).astype(np.float32)[idn]
base=hexa('2b2c3d')*(1-rnd[...,None])+hexa('4d4a5a')*rnd[...,None]; warm=(R.random(len(pts))>.86)[idn][...,None]; base=np.where(warm,hexa('5a4540'),base)
c=base*(.45+.75*dome[...,None])*(.72+.56*n2[...,None]); c+=(np.clip(n1-.58,0,1)*.6)[...,None]*hexa('8f93b8')
hi=np.clip(1-np.abs(e-7)/5,0,1)*np.clip(n2*1.6-.55,0,1); c+=hi[...,None]*.13*hexa('c8d2ff')
save('cobble',c,dome*(.8+.2*rnd)+n2*.08,9,1-dome)
# slabs
cs=N//4; gx=np.minimum(xx%cs,cs-xx%cs); gy=np.minimum(yy%cs,cs-yy%cs); g=np.minimum(gx+(n2-.5)*5,gy+(n2-.5)*5); ed=np.clip(g/9,0,1)
rs=R.random((4,4)).astype(np.float32)[(yy//cs).astype(int)%4,(xx//cs).astype(int)%4]
crack=np.clip(1-np.abs(n1-.5)*55,0,1)*np.clip(n3*3-1.4,0,1)
c=(hexa('4a4b60')*(.8+.35*rs[...,None]))*(.5+.5*ed[...,None])*(.75+.5*n2[...,None])*(1-.55*crack[...,None])+(np.clip(n1-.55,0,1)*.45)[...,None]*hexa('9a9cc0')
save('slab',c,ed*.7+rs*.15-crack*.3+n2*.1,9,1-ed)
# snow: soft brushy drifts
a=tn(4,5,11); b=tn(40,2,12); brush=tn(9,3,13); h=a*.8+b*.06+brush*.16
nn=norm(h,38); l=np.clip(nn[...,0]*-.5+nn[...,1]*-.5+.55,0,1)
st=np.round(l*5+(b-.5)*1.4)/5
c=hexa('7383b4')*(1-st[...,None])+hexa('e9f0ff')*st[...,None]; c=c*.86+.14*hexa('b7c5e8'); c*=(.93+.14*b[...,None])
spark=(R.random((N,N))>.9988).astype(np.float32); c+=cv2.GaussianBlur(spark,(3,3),0)[...,None]*.7
save('snow',c,h,26,a)
# decals atlas 4x4 cells of 256, single channel shapes -> RGBA:  RGB tint baked, A coverage
A=np.zeros((N,N,4),np.float32); C=256
def cell(i,m,col1,col2,ns): 
    y,x=divmod(i,4); sh=np.clip(ns*1.5-.25,0,1)[...,None]; A[y*C:(y+1)*C,x*C:(x+1)*C,:3]=hexa(col1)*(1-sh)+hexa(col2)*sh; A[y*C:(y+1)*C,x*C:(x+1)*C,3]=np.clip(m,0,1)
py,px=np.mgrid[0:C,0:C].astype(np.float32); px=px/C*2-1; py=py/C*2-1
fade=np.clip((1-np.maximum(abs(px),abs(py)))*14,0,1)
for k in range(8):   # splats: 0-3 radial, 4-7 directional (+x)
    r=np.random.default_rng(40+k); f=np.zeros((C,C),np.float32)
    if k<4:
        for j in range(16): an=r.uniform(0,6.28); q=r.uniform(0,.28); s=r.uniform(.08,.24); f+=np.exp(-((px-q*np.cos(an))**2+(py-q*np.sin(an))**2)/(s*s)*1.6)
        for j in range(70): an=r.uniform(0,6.28); q=.25+r.beta(1.4,2.4)*.66; s=r.uniform(.012,.05)*(1.25-q); ca,sa=np.cos(an),np.sin(an); u=(px*ca+py*sa-q); v=(-px*sa+py*ca); f+=1.5*np.exp(-(u*u/(s*s*r.uniform(3,14))+v*v/(s*s)))
    else:
        for j in range(8): f+=np.exp(-((px+.72+r.uniform(-.1,.12))**2+(py+r.uniform(-.14,.14))**2)/r.uniform(.006,.03))
        for j in range(95): t=r.beta(1.2,1.7); an=r.normal(0,.30); q=t*1.6; s=r.uniform(.01,.045)*(1.35-t); cx=-.75+q*np.cos(an); cy=q*np.sin(an); ca,sa=np.cos(an),np.sin(an); u=(px-cx)*ca+(py-cy)*sa; v=-(px-cx)*sa+(py-cy)*ca; f+=1.6*np.exp(-(u*u/(s*s*r.uniform(5,40))+v*v/(s*s)))
    nz=tn(10,3,60+k)[::4,::4]; f=f+(nz-.5)*.35*np.clip(f*3,0,1)
    cell(k,np.clip((f-.42)*7,0,1)*fade,'4a0209','b00d1c',nz*.6+np.clip(1.2-f,0,1)*.5)
nz=tn(12,3,80)[::4,::4]; rr=np.hypot(px,py); an=np.arctan2(py,px)
cell(8,np.clip(1-((px/.8)**2+(py/.42)**2),0,1)**.5*.9+0*nz,'2b3358','3a4470',nz)                         # footprint
cell(9,np.clip((.8-rr+(nz-.5)*.5)*3,0,1)*.92,'0b090d','2a2024',nz)                                       # scorch
cell(10,np.clip(1-rr,0,1)**1.4,'000000','000000',nz)                                                     # soft blob
cell(11,np.clip(1-np.abs(rr-.84)*22,0,1),'ffffff','ffffff',nz)                                           # ring
ray=np.clip(1-np.abs(((an/6.2832*24)%1)-.5)*7,0,1)*(rr>.62)*(rr<.8); star=np.clip(1-np.abs(rr-.55*np.cos(np.pi/5)/np.cos((an%(2*np.pi/5))-np.pi/5))*26,0,1)
cell(12,np.clip(np.clip(1-np.abs(rr-.93)*40,0,1)+np.clip(1-np.abs(rr-.6)*45,0,1)+ray+star,0,1)*fade,'ffffff','ffffff',nz)   # occult sigil
cell(13,np.clip((.85-rr+(nz-.5)*.8)*2.5,0,1),'bfe6ff','ffffff',nz)                                        # frost
cell(14,np.clip(1-np.abs(py)*3.2,0,1)*np.clip((px+1)*1.2,0,1)*np.clip((1-px)*8,0,1),'ffffff','ffffff',nz)                      # streak
cell(15,np.clip(1-rr,0,1)**2*np.clip(.3+nz*1.2,0,1),'ffffff','ffffff',nz)                                 # smoke puff
cv2.imwrite(f'{OUT}/decals.png',(np.clip(A[...,[2,1,0,3]],0,1)*255).astype(np.uint8))
pv=np.zeros((N,N,3),np.float32)+.6; pv=pv*(1-A[...,3:])+A[...,[2,1,0]]*A[...,3:]
ims=[cv2.imread(f'{OUT}/{n}_c.webp') for n in('cobble','slab','snow')]+[(pv*255).astype(np.uint8)]
cv2.imwrite('/tmp/tex.jpg',cv2.resize(np.hstack(ims),None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA))
