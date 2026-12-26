import sys, os; os.environ['SF2']='/tmp/sf/gu/GeneralUser-GS.sf2'; sys.path.insert(0,'/home/claude/sani13/assets_src/music'); sys.path.insert(0,'/tmp/f2')
import synth, numpy as np, random; from synth import *; from tempo import T, END, LG, LEN, STAR
SR=synth.SR
class Tr(Song):
    def t(s,b): return T(b) if b<200 else LG+(b-200)*60/152      # доли от 200: заставка, свой темп
    def n(s,k,b,d,p,v=.7,l='a'): s.ev[l].setdefault(k,[]).append((b,d,P(p),v))
    def stem(s,k,E):
        I=s.inst[k]; y=Synth(samplerate=SR); i=y.sfload(SF,gain=-6,max_voices=220); y.program_select(0,i,I['bank'],I['prog'],I['bank']==128); q=[]
        for b,d,p,v in E: a=max(0,s.t(b)+s.R.gauss(0,I['hum']*.4)+.004); q+= [(a,1,p,int(max(8,min(127,v*118)))),(a+max(.03,s.t(b+d)-s.t(b)),0,p,0)]
        q.sort(key=lambda z:(z[0],z[1])); out=[]; pos=0; e=int((LEN+1)*SR)
        for a,on,p,v in q:
            m=int(a*SR)
            if m>pos: out.append(np.frombuffer(y.generate(m-pos),np.float32).copy()); pos=m
            y.noteon(0,p,v) if on else y.noteoff(0,p)
        out.append(np.frombuffer(y.generate(max(1,e-pos)),np.float32).copy()); x=np.concatenate(out).reshape(-1,2).T[:,:e]
        if I['fx']: x=Pedalboard(I['fx'])(x,SR)
        z=Pedalboard([HighpassFilter(110),HighpassFilter(110)])(x.mean(0)[None],SR)[0]; z=z[:len(z)//2205*2205].reshape(-1,2205); r=np.sqrt((z**2).mean(1)); r=r[r>r.max()*.08]; x=x*(.1*I.get('role',1)/max(1e-6,np.sqrt((r**2).mean())))
        c=np.cos((I['pan']+1)*np.pi/4)*1.3; d=np.sin((I['pan']+1)*np.pi/4)*1.3; m=x.mean(0); w=.55; return np.stack([(x[0]*w+m*(1-w))*c,(x[1]*w+m*(1-w))*d])*I['g']
s=Tr('trailer',150,64,4,seed=9,wet=.34)
def I(k,p,bank=0,g=1,pan=0,wet=1,fx=None,hum=.006): s.I(k,p,bank,g,pan,wet,fx,hum)
I('piz',45,g=1.15,pan=-.12); I('bsn',70,g=.8,pan=-.3); I('cb',43,g=.75,wet=.3); I('bass',32,g=.7,wet=.2); I('cl',71,g=.55,pan=.32); I('cel',8,g=.42,pan=.35,wet=1.6); I('vln',48,g=.75,pan=-.35); I('trem',44,g=.6,pan=.2)
I('sn',0,128,g=.42,wet=.4); I('kit',16,128,g=1.15,wet=.35); I('tbn',57,g=1.0,pan=-.15); I('tpt',56,g=.72,pan=.2); I('brs',61,g=.95,pan=.1); I('dg',30,g=.3,pan=-.45,wet=.25,fx=[LowpassFilter(3900)]); I('dg2',30,g=.27,pan=.45,wet=.25,fx=[LowpassFilter(3600)])
I('tim',47,g=1.0); I('xyl',13,g=.32,pan=.4); I('cho',52,g=.8,pan=0,wet=1.4); I('orc',48,128,g=1.2,wet=.8); I('tub',14,g=.55,pan=-.1,wet=1.6); I('gl',9,g=.42,pan=.25,wet=1.5); I('pad',49,g=.6,wet=1.2); I('low',58,g=.8,pan=-.05); I('pno',0,g=.5,wet=1)
a='B2:.5 C#3:.5 D3:.5 E3:.5 F#3:.5 D3:.5 F#3:1 | F3:.5 C#3:.5 F3:1 E3:.5 C3:.5 E3:1 | B2:.5 C#3:.5 D3:.5 E3:.5 F#3:.5 D3:.5 F#3:.5 B3:.5 | A3:.5 F#3:.5 D3:.5 F#3:.5 A3:2 |'
b='F#3:.5 G#3:.5 A#3:.5 B3:.5 C#4:.5 A#3:.5 C#4:1 | D4:.5 A#3:.5 D4:1 C#4:.5 A#3:.5 C#4:1 | F#3:.5 G#3:.5 A#3:.5 B3:.5 C#4:.5 A#3:.5 C#4:1 | D4:.5 A#3:.5 D4:1 C#4:2 |'
FA='Bm Fo Bm D '; FB='F# F# F# F# '; F=FA*2+FB*2+FA*2+FB*2; ch=F.split()
def bassline(k,b0,b1,v,pat=((0,0),(1,7),(2,0),(3,7)),lo=28,d=.6):
    for i in range(b0//4,b1//4):
        x=ch[i]; q=lo+(CH(x)[2]-lo)%12
        for o,j in pat: s.n(k,i*4+o,d,q+(6 if x=='Fo' and j==7 else j),v)
# 1. крадёмся
s.mel('piz',0,a+a,.62,leg=.6); s.mel('bsn',0,a+a,.5,leg=.55); s.mel('cl',16,a,.42,tr=12,leg=.55); bassline('cb',0,32,.5,((0,0),(2,7)),d=.5)
for i,(q,p) in enumerate([(3.5,'F#6'),(7.5,'E6'),(11.5,'B6'),(15,'A6'),(15.5,'F#6'),(19.5,'F#6'),(23.5,'E6'),(27.5,'B6'),(30,'D6'),(30.5,'F#6'),(31,'A6'),(31.5,'D7')]): s.n('cel',q,.5,p,.5)
s.dr('sn',16,4,{42:'..-...-...-...o.',37:'....-.......o...'},v=.5); [s.n('orc',16+k*4,.3,41,.32+.03*k) for k in range(4)]; s.n('trem',24,7.8,'B4',.3); s.n('trem',24,7.8,'F#4',.3)
for j in range(8): s.n('tim',30+j*.25,.2,'B2',.25+.07*j)
# 2. шаг твёрже
s.mel('piz',32,b+b,.78,leg=.6); s.mel('bsn',32,b+b,.7,leg=.6); s.mel('cl',32,b+b,.55,tr=12,leg=.6); s.mel('vln',48,b,.55,tr=12,leg=.5); s.mel('xyl',48,b,.45,tr=24,leg=.4); bassline('bass',32,64,.75); s.comp('brs',48,FB,[(1,.12,.8),(3,.12,.9)],lo=58,v=.55)
s.dr('sn',32,4,{38:'....-.....o.-.o.',42:'x.-.x.-.x.-.x.-.'},v=.6); s.dr('sn',48,3,{38:'....x..o....x.oo',42:'x.o.x.o.x.o.x.o.'},v=.75); s.dr('kit',32,4,{36:'X.......X.......'},v=.6); s.dr('kit',48,4,{36:'X...X...X...X...'},v=.8)
for i in range(8): s.n('orc',32+i*4,.4,41 if i%2 else 43,.5+.04*i)
for j in range(16): s.n('sn',60+j*.25,.2,38,.3+.045*j); s.n('tim',60+j*.25,.2,'F#2',.35+.04*j)
s.n('trem',56,7.7,'C#5',.42); s.n('trem',56,7.7,'A#4',.42); s.n('kit',32,3,49,.4)
# 3. понеслись
s.mel('tbn',64,a+a,.85,leg=.6); s.mel('low',64,a+a,.8,tr=-12,leg=.5); s.mel('tpt',64,a+a,.72,tr=12,leg=.5); s.mel('vln',64,a+a,.72,tr=24,leg=.55); s.mel('xyl',64,a+a,.5,tr=24,leg=.4); s.mel('piz',64,a+a,.7,tr=12,leg=.6)
def power(k,b0,b1,v,step=.5):
    for i in range(b0//4,b1//4):
        x=ch[i]; q=40+(CH(x)[2]-40)%12
        for j in range(int(4/step)): [s.n(k,i*4+j*step,step*.45,q+z,v*(1 if j%2==0 else .72)) for z in ((0,6) if x=='Fo' else (0,7,12))]
power('dg',64,96,.75); power('dg2',80,96,.75); bassline('bass',64,96,.9,tuple((k*.5,0 if k%4<2 else 7) for k in range(8)),d=.4)
s.dr('kit',64,8,{36:'X..xX...X..xX...',38:'....X.......X..o',42:'x.x.x.x.x.x.x.x.'},v=.9); s.comp('brs',64,FA*2,[(1,.15,1),(3,.15,1.1),(3.5,.15,.8)],lo=58,v=.8); [s.n('kit',k,1,49,.9) for k in (64,72,80,88)]; s.dr('tim',64,8,{47:'x.......',42:'....x...'},v=.8)
[s.fill('kit',k,n=8,l='a') for k in (78,94)]
# 4. вниз с горы
s.mel('tbn',96,b+b,.92,leg=.6); s.mel('low',96,b+b,.9,tr=-12,leg=.5); s.mel('tpt',96,b+b,.85,tr=12,leg=.5); s.mel('vln',96,b+b,.85,tr=24,leg=.55); s.mel('xyl',96,b+b,.6,tr=24,leg=.4)
power('dg',96,128,.85); power('dg2',96,128,.85); bassline('bass',96,128,.95,tuple((k*.5,0 if k%4<2 else 7) for k in range(8)),d=.4)
s.dr('kit',96,8,{36:'X.x.X.x.X.x.X.xx',38:'....X.......X...',42:'xxxxxxxxxxxxxxxx'},v=.95); s.comp('brs',96,FB*2,[(1,.15,1),(2.5,.15,.8),(3,.15,1.1),(3.5,.15,.9)],lo=60,v=.9); [s.n('kit',k,1,49 if k%8==0 else 57,.95) for k in range(96,128,4)]
for i in range(8):
    for z in ('F#4','A#4','C#5','F#5'): s.n('cho',96+i*4,3.8,z,.62+.03*i)
s.dr('tim',96,8,{42:'x...x...x...x.xx'},v=.9)
for j in range(16): s.n('kit',124+j*.25,.2,38,.5+.03*j); s.n('tim',124+j*.25,.2,'F#2',.6+.025*j)
[s.fill('kit',k,n=8,l='a') for k in (110,)]
# 5. кода: удары и тишина
ST=[128,132,136,138,140,141,142,143]
def stab(q,v=1,d=.35,C=('B2','F#3','B3','D4','F#4')):
    for z in C: s.n('brs',q,d,P(z)+12,v); s.n('tbn',q,d,P(z),v); s.n('cho',q,d*1.4,P(z)+12,v*.9)
    s.n('low',q,d,'B1',v); s.n('bass',q,d,'B1',v); s.n('tim',q,.4,'B2',v); s.n('kit',q,.5,49,v); s.n('kit',q,.3,36,v); s.n('orc',q,.4,41,v); [s.n('dg',q,d,40+(11-40)%12+z,v) for z in (0,7,12)]; [s.n('dg2',q,d,40+(11-40)%12+z,v) for z in (0,7,12)]
for q in ST: stab(q,.92 if q<140 else .97)
for q0 in (128,132):
    run=['B4','C#5','D5','E5','F#5','D5','F#5','B5','F#5','D5','B4','F#4'] if q0==128 else ['F#5','E5','D5','C#5','B4','D5','F#4','B4','D5','F#5','A#5','C#6']
    for j,z in enumerate(run): s.n('vln',q0+1+j*.25,.22,P(z)+12,.7); s.n('xyl',q0+1+j*.25,.2,P(z)+12,.5); s.n('piz',q0+1+j*.25,.2,z,.7)
for j in range(16): s.n('sn',140+j*.25,.2,38,.4+.03*j)
stab(144,1,1.6); [s.n('cho',144,3.4,z,.8) for z in ('B3','F#4','B4','D5')]
# тишина, звезда
import math
bt=lambda x: 144+x*170/60
for i,z in enumerate(['B5','D6','F#6','A6','B6','D7','F#7']): s.n('cel',bt(1.15+i*.13),.6,z,.38+.05*i)
s.n('pad',bt(.9),4.6,'B3',.35); s.n('pad',bt(.9),4.6,'F#4',.35)
# 6. заставка: «Щедрик» колокольцами
L=200; bar=3
for q,v in ((0,1),): [s.n('tim',q+L,2,'B2',1)]; s.n('orc',L,1,41,1); s.n('kit',L,2,49,.95); s.n('kit',L,.5,36,1); [s.n('cho',L,8.6,z,.75) for z in ('B3','D4','F#4','B4')]; [s.n('brs',L,2.6,z,.8) for z in ('B3','D4','F#4','B4')]; [s.n('tbn',L,2.6,z,.8) for z in ('B2','F#3')]; s.n('low',L,2.6,'B1',.9)
for i in range(6):
    v=.72-.05*i
    for k,tr in (('gl',12),('tub',0),('cel',12)): s.n(k,L+i*3,1,P('D5')+tr,v); s.n(k,L+i*3+1,.5,P('C#5')+tr,v*.8); s.n(k,L+i*3+1.5,.5,P('D5')+tr,v*.8); s.n(k,L+i*3+2,1,P('B4')+tr,v*.85)
for i,z in enumerate(['B2','A2','G2','F#2','G2','B2']): s.n('cb',L+i*3,2.8,z,.6); s.n('pad',L+i*3,3,P(z)+24,.45); s.n('pad',L+i*3,3,'D4',.4); s.n('pad',L+i*3,3,'F#4',.4)
def main():
    n=int((LEN+1)*SR); dry=np.zeros((2,n),np.float32); wet=dry.copy()
    for k,e in s.ev['a'].items(): x=s.stem(k,e)[:,:n]; dry[:,:x.shape[1]]+=x; wet[:,:x.shape[1]]+=x*s.inst[k]['wet']; print(k,len(e),end=' ',flush=True)
    r=Pedalboard([HighpassFilter(220),Reverb(room_size=.72,damping=.5,wet_level=1,dry_level=0,width=1),LowpassFilter(7500)])(wet,SR); x=dry+r*s.wet; x=Pedalboard([HighpassFilter(30),HighShelfFilter(4200,2.5),Compressor(-15,2,25,180)])(x.astype(np.float32),SR)
    tt=np.arange(n)/SR; sec=lambda b0,b1:(tt>=T(b0))&(tt<T(b1)); R=lambda m:20*np.log10(np.sqrt((x[:,m]**2).mean())+1e-9); print(); print('громкость частей',[round(R(sec(p,q)),1) for p,q in ((0,16),(16,32),(32,48),(48,64),(64,96),(96,128),(128,144))],'звезда',round(R((tt>END+1)&(tt<LG)),1),'заставка',round(R(tt>LG),1))
    g=.2/np.sqrt((x[:,sec(96,128)]**2).mean()); x=np.tanh(x*g); np.save('/tmp/f2/au/mus.npy',x.T.astype(np.float32)); import subprocess; subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','/tmp/f2/au/mus.wav'],input=x.T.astype('<f4').tobytes(),check=True)
if __name__=='__main__': main()
