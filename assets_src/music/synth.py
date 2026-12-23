# Партитура -> звук: сэмплы GeneralUser GS, свинг, живая неточность, реверберация, бесшовная петля
import numpy as np, random, os, subprocess, re
from tinysoundfont import Synth
from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter, LowpassFilter, HighShelfFilter, LowShelfFilter, Limiter, Distortion, Delay, Chorus, Gain
SR=44100; SF=os.environ.get('SF2','/home/claude/sf/gu/GeneralUser-GS.sf2'); PRE=.25
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def P(s):
    if isinstance(s,(int,float)) or s.isdigit(): return int(s)
    m=re.match(r'([A-G])([#b]*)(-?\d)$',s); return 12*(int(m[3])+1)+N[m[1]]+m[2].count('#')-m[2].count('b')
PC=lambda s:(N[s[0]]+s.count('#')-s[1:].count('b'))%12
Q={'':(0,4,7),'m':(0,3,7),'7':(0,4,7,10),'m7':(0,3,7,10),'m6':(0,3,7,9),'maj7':(0,4,7,11),'o':(0,3,6,9),'6':(0,4,7,9),'m9':(0,3,7,14),'sus':(0,5,7),'5':(0,7,12),'+':(0,4,8)}
def CH(c):
    b=None
    if '/' in c: c,b=c.split('/'); 
    m=re.match(r'([A-G][#b]?)(.*)$',c); r=PC(m[1]); return r,[(r+i) for i in Q[m[2]]],PC(b) if b else r
class Song:
    def __init__(s,name,bpm,bars,beats=4,swing=0,seed=1,wet=.2,vinyl=0,gain=1,bright=0): s.name,s.bpm,s.bars,s.bb,s.sw,s.wet,s.vinyl,s.gain,s.bright=name,bpm,bars,beats,swing,wet,vinyl,gain,bright; s.R=random.Random(seed); s.L=bars*beats; s.ev={'a':{},'b':{}}; s.inst={}
    def I(s,k,prog,bank=0,g=1,pan=0,wet=1,fx=None,hum=.008): s.inst[k]=dict(prog=prog,bank=bank,g=g,pan=pan,wet=wet,fx=fx,hum=hum); return k
    def n(s,k,b,d,p,v=.7,l='a'): s.ev[l].setdefault(k,[]).append((b%s.L,d,P(p),v))
    def mel(s,k,b,t,v=.7,l='a',tr=0,leg=.92,acc=None):   # "G4:1 A4:.5 r:1 | ..." ; + аккорд
        for w in t.replace('|',' ').split():
            q,d=(w.split(':')+['1'])[:2]; d=eval(d); 
            if q!='r':
                x=1.12 if (b%s.bb)<.01 else 1
                for z in q.split('+'): s.n(k,b,d*leg,P(z)+tr,min(1,v*x*s.R.uniform(.92,1.06)),l)
            b+=d
        return b
    def bars_(s,ch): return [c for c in ch.replace('|',' ').split()]
    def walk(s,k,b,ch,lo=28,v=.75,l='a',beats=None):
        c=s.bars_(ch); B=beats or s.bb
        for i,x in enumerate(c):
            r,no,bs=CH(x); nx=CH(c[(i+1)%len(c)])[2]; q=lo+(bs-lo)%12; t=lo+(nx-lo)%12; 
            tones=[lo+(z%12-lo)%12 for z in no]; line=[q]; 
            for j in range(1,B-1): line.append(s.R.choice([z for z in tones if z!=line[-1]]))
            line.append(t+s.R.choice((-1,1,1,-1,5 if t<lo+7 else -5)))
            for j,p in enumerate(line): s.n(k,b+i*B+j,.94,p,v*(1.05 if j==0 else .92),l)
            if s.R.random()<.25 and s.sw: s.n(k,b+i*B+B-1+.5,.3,line[-1],v*.6,l)
    def comp(s,k,b,ch,rh,lo=55,v=.5,l='a',d=.3,top=None,strum=0):   # rh: список долей такта
        prev=None
        for i,x in enumerate(s.bars_(ch)):
            r,no,_=CH(x); V=[lo+(z-lo)%12 for z in no]; V=sorted(set(V)); 
            for q in rh:
                q,dd,vv=(q+(d,1))[:3] if isinstance(q,tuple) and len(q)==1 else (q if isinstance(q,tuple) else (q,d,1)); 
                for j,z in enumerate(V): s.n(k,b+i*s.bb+q+j*strum,dd,z,v*vv*s.R.uniform(.9,1.08),l)
    def arp(s,k,b,ch,pat,step=.5,lo=60,v=.5,l='a',d=None):
        for i,x in enumerate(s.bars_(ch)):
            r,no,_=CH(x); V=sorted(lo+(z-lo)%12 for z in no); V+= [z+12 for z in V]
            for j in range(int(s.bb/step)): p=pat[j%len(pat)]; 
            for j in range(int(s.bb/step)):
                p=pat[j%len(pat)]
                if p is not None: s.n(k,b+i*s.bb+j*step,d or step*.95,V[p%len(V)],v*(1.15 if j%int(1/step)==0 else .88),l)
    def dr(s,k,b,bars,pat,l='a',v=1):    # pat: {нота: "x...o..."} строка на такт, доля = len/bb
        for i in range(bars):
            for p,t in pat.items():
                t=t.replace(' ',''); st=s.bb/len(t)
                for j,c in enumerate(t):
                    if c!='.': s.n(k,b+i*s.bb+j*st,.2,p,v*{'x':.85,'X':1,'o':.5,'-':.28}[c]*s.R.uniform(.88,1.08),l)
    def fill(s,k,b,toms=(50,48,47,45,43,41),n=8,l='b',v=.8,step=.25):
        for j in range(n): s.n(k,b+j*step,.2,toms[min(len(toms)-1,j*len(toms)//n)],v*(.7+.4*j/n),l)
    def t(s,b):
        if s.sw: f=b%1; w=int(b); f=f*2*s.sw if f<.5 else s.sw+(f-.5)*2*(1-s.sw); b=w+f
        return b*60/s.bpm
    def stem(s,k,E):
        I=s.inst[k]; y=Synth(samplerate=SR); i=y.sfload(SF,gain=-6,max_voices=180); y.program_select(0,i,I['bank'],I['prog'],I['bank']==128); L=s.t(s.L); q=[]
        E=[(b,d,p,v,s.R.gauss(0,I['hum']*.5)+.02) for b,d,p,v in E]
        for rep in range(2):
            for b,d,p,v,j in E:
                a=s.t(b)+rep*L+j; q.append((max(0,a),1,p,int(max(8,min(127,v*118))))); q.append((max(0,a)+max(.03,s.t(b+d)-s.t(b)),0,p,0))
        q.sort(key=lambda z:(z[0],z[1])); out=[]; pos=0
        for a,on,p,v in q:
            m=int(a*SR)
            if m>pos: out.append(np.frombuffer(y.generate(m-pos),np.float32).copy()); pos=m
            y.noteon(0,p,v) if on else y.noteoff(0,p)
        e=int((2*L+PRE+.5)*SR); out.append(np.frombuffer(y.generate(max(1,e-pos)),np.float32).copy()); x=np.concatenate(out).reshape(-1,2).T
        if I['fx']: x=Pedalboard(I['fx'])(x,SR)
        ROLE=dict(bass=.62,tba=.6,dr=.5,br=.42,sn=.4,kit=.95,tai=.95,orc=.8,tom=.7,tim=.55,tri=.3,org=.35,pad=.35,trm=.4,str=.55,pno=.42,ban=.42,g1=.6,g2=.3,gtr=.42,gt2=.42,dg=.5,dg2=.5,hrp=.42,hps=.42,piz=.7,bell=.4,gls=.45,gl=.35,tub=.42,cho=.7,xyl=.4,v2=.55,comp=.4)
        z=Pedalboard([HighpassFilter(110),HighpassFilter(110)])(x.mean(0)[None],SR)[0]; z=z[:len(z)//2205*2205].reshape(-1,2205); r=np.sqrt((z**2).mean(1)); r=r[r>r.max()*.08]; x=x*(.1*ROLE.get(k,1)/max(1e-6,np.sqrt((r**2).mean())))
        c=np.cos((I['pan']+1)*np.pi/4)*1.3; d=np.sin((I['pan']+1)*np.pi/4)*1.3; m=x.mean(0); w=.45; return np.stack([(x[0]*w+m*(1-w))*c,(x[1]*w+m*(1-w))*d])*min(1.25,I['g'])**.5
    def layer(s,l):
        E=s.ev[l]; L=s.t(s.L); n=int((2*L+PRE+.5)*SR); dry=np.zeros((2,n),np.float32); wet=dry.copy()
        for k,e in E.items():
            x=s.stem(k,e)[:,:n]; dry[:,:x.shape[1]]+=x; wet[:,:x.shape[1]]+=x*s.inst[k]['wet']
        r=Pedalboard([HighpassFilter(220),Reverb(room_size=.62,damping=.55,wet_level=1,dry_level=0,width=1),LowpassFilter(7500)])(wet,SR); x=master(dry+r*s.wet,s); a=round(L*SR); q=x[:,a:2*a].copy(); f=int(.03*SR); w=np.linspace(0,1,f); q[:,-f:]=q[:,-f:]*(1-w)+x[:,a-f:a]*w; return q
def master(x,s):
    x=Pedalboard([HighpassFilter(32),HighShelfFilter(4200,2.5+s.bright),Compressor(-17,2.2,18,160)])(x.astype(np.float32),SR); return x
def render(s,out):
    A=s.layer('a'); B=s.layer('b') if s.ev['b'] else None; full=A+(B if B is not None else 0); rms=np.sqrt((full**2).mean()); g=.16/rms*s.gain; res={}
    for k,x in (('a',A),('b',B)):
        if x is None: continue
        x=np.tanh(x*g*1.05)/1.02
        if s.vinyl and k=="a":
            r=np.random.default_rng(3); n=x.shape[1]; L=n; h=r.normal(0,1,L).astype(np.float32); c=np.where(r.random(L)<.00009,r.normal(0,1,L),0).astype(np.float32); h=Pedalboard([HighpassFilter(900),LowpassFilter(5200)])(h[None],SR)[0]*.0035+Pedalboard([HighpassFilter(1500),LowpassFilter(6500)])(c[None]*3,SR)[0]*.16; x=x+h*s.vinyl
        p=int(PRE*SR); x=np.concatenate([x[:,-p:],x,x[:,:p]],1); x=Pedalboard([Limiter(-1.2,80)])(x.astype(np.float32),SR); f=f'{out}/m_{s.name}{"" if k=="a" else "_b"}'; raw=(np.clip(x,-1,1).T*32767).astype('<i2').tobytes()
        subprocess.run(['ffmpeg','-y','-loglevel','error','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-joint_stereo','1',f+'.mp3'],input=raw,check=True); res[k]=x
    return s.t(s.L),res
