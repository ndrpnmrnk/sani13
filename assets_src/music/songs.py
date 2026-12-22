# Аранжировки. Все темы в общественном достоянии: Леонтович «Щедрик», Григ, Чайковский, Вивальди, старинные колядки.
import sys,json,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from synth import *
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','assets')
def rep(s,n): return ' '.join([s]*n)
OST='Bb4:1 A4:.5 Bb4:.5 G4:1'
def depot():   # «Щедрик» как ночной джаз-вальс
    s=Song('depot',112,40,3,swing=.6,seed=4,wet=.34,vinyl=1,gain=.8)
    s.I('vib',11,g=1.0,pan=-.25,wet=1.3); s.I('bass',32,g=1.5,wet=.2); s.I('dr',40,128,g=.75,pan=.15,wet=.5); s.I('sax',66,g=.95,pan=.18,wet=1.2,fx=[LowpassFilter(3600)]); s.I('tpt',59,g=.8,pan=-.1,wet=1.4); s.I('pno',0,g=.6,pan=.35,wet=.9); s.I('cl',71,g=.75,pan=-.35,wet=1.2); s.I('bell',9,g=.22,pan=.5,wet=2)
    A='Gm7 F6 Ebmaj7 D7 '; B='Eb6 Gm7 Cm7 D7 '; C='Cm6 Gm6 A7 D7 '; F=A*2+A+B+B+C+A*2+B+A; s.walk('bass',0,F,lo=31,v=.72); s.comp('pno',0,F,[(1,.35,.9),(2,.3,.7)],lo=57,v=.34)
    s.dr('dr',0,40,{40:'o.....',38:'..o.-o',44:'..x.x.'},v=.7); [s.n('dr',b*3,.5,51,.25) for b in range(0,40,4)]
    for i in list(range(0,12))+list(range(28,32))+[36,37,38,39]: s.mel('vib',i*3,OST,.5 if i<8 else .4)
    s.mel('sax',12*3,'G4:1 G4:.5 G4:.5 F4:.5 Eb4:.5 | D4:1.5 D4:.5 C4:.5 Bb3:.5 | C4:1 C4:.5 D4:.5 C4:1 | A3:3 | G4:1.5 G4:.5 F4:.5 Eb4:.5 | D4:1 D4:.5 D4:.5 C4:.5 Bb3:.5 | C4:1 Eb4:.5 D4:.5 C4:.5 A3:.5 | D4:3',.72,leg=1)
    s.mel('tpt',20*3,'r:.5 Eb5:.5 D5:.5 C5:.5 A4:1 | Bb4:2 r:1 | r:.5 C#5:.5 E5:.5 G5:.5 F5:.5 E5:.5 | F#5:1.5 D5:1.5 | Bb4:1 A4:.5 Bb4:.5 G4:1 | F4:2.5 r:.5 | G4:1 Bb4:.5 D5:.5 F5:1 | D5:3',.55,leg=1)
    s.mel('cl',28*3,'D5:3 | C5:3 | Bb4:2 G4:1 | F#4:3 | G4:1 G4:.5 G4:.5 F4:.5 Eb4:.5 | D4:1 D4:.5 D4:.5 C4:.5 Bb3:.5 | C4:1 C4:.5 D4:.5 C4:1 | D4:3',.55,leg=1); s.mel('sax',36*3,'G3:3 F3:3 Eb3:3 D3:3',.45,leg=1); s.mel('bell',32*3,rep('Bb5:1 A5:.5 Bb5:.5 G5:1',4),.4)
    for i in (11,19,27): s.mel('pno',i*3+1.5,'D6:.5 C6:.5 A5:.5',.35)
    return s
GOD='E4:1 B4:1 B4:1 A4:1 | G4:1 F#4:1 E4:1 D4:1 | E4:1 F#4:1 G4:1 A4:1 | B4:3 E4:1 |'; GODB='B4:1 | C5:1 A4:1 B4:1 C5:1 | D5:1 E5:1 B4:1 A4:1 | G4:1 E4:1 F#4:1 G4:1 | A4:2 G4:1 A4:1 | B4:2 C5:1 B4:1 | B4:1 A4:1 G4:1 F#4:1 | E4:2 G4:.5 F#4:.5 E4:1 | A4:2 G4:1 A4:1 | B4:1 C5:1 D5:1 E5:1 | B4:1 A4:1 G4:1 F#4:1 | E4:3 r:1'
def city():    # God Rest Ye Merry: погоня в духе биг-бенда
    s=Song('city',184,40,4,swing=.63,seed=2,wet=.2,vinyl=.35,bright=1)
    s.I('bass',32,g=1.6,wet=.15); s.I('dr',32,128,g=.8,wet=.4); s.I('br',40,128,g=.7,pan=-.2,wet=.3); s.I('tpt',59,g=1.0,pan=.2); s.I('cl',71,g=.85,pan=-.3); s.I('pno',0,g=.6,pan=-.4,wet=.6); s.I('ban',26,g=.6,pan=.4,wet=.5)
    s.I('brs',61,g=.85,pan=.12,wet=1); s.I('tbn',57,g=.95,pan=-.18,wet=.9); s.I('kit',16,128,g=.95,wet=.35); s.I('bari',67,g=.7,pan=.3,wet=.5,fx=[Distortion(8),LowpassFilter(3500)])
    A='Em7 C7 Am7 B7 '; B='Am7 Em7 Em7 D7 G C7 Em Am7 G7 B7 Em B7 '; F=A*2+B+A+'Em7 A7 C7 B7 '+B; F=F+' '; assert len(F.split())==40
    s.walk('bass',0,F,lo=28,v=.8); s.comp('ban',0,F,[(0,.2,.7),(1,.12,1),(2,.2,.7),(3,.12,1)],lo=52,v=.36); s.dr('br',0,40,{38:'-ooo-ooo-ooo-ooo'.replace('-','x').replace('xo','xo'),36:'x...x...x...x...'},v=.42); s.dr('dr',0,40,{51:'x.xx.x',44:'..x..x'.replace('..x..x','.x.x')} if 0 else {51:'x..x.xx..x.x',44:'...x.....x..'},v=.42)
    s.mel('tpt',0,GOD+GOD,.7,tr=0,leg=.75); s.mel('tpt',31,GODB,.72,leg=.8); 
    s.mel('cl',20*4,'r:.5 E5:.5 G5:.5 B5:.5 A5:.5 G5:.5 F#5:.5 E5:.5 | G5:.5 E5:.5 C5:.5 Bb4:.5 B4:1 r:1 | C5:.5 E5:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 E5:.5 | D#5:.5 F#5:.5 A5:.5 C6:.5 B5:1.5 r:.5 | E5:1 r:.5 E5:.5 G5:.5 F#5:.5 E5:1 | C#5:.5 E5:.5 G5:.5 A5:.5 Bb5:.5 A5:.5 G5:1 | E5:.5 G5:.5 Bb5:.5 C6:.5 E6:1 D6:.5 C6:.5 | B5:2 A5:.5 F#5:.5 D#5:1',.68,leg=.85); s.mel('cl',28*4-1,GODB,.6,tr=12,leg=.8); s.mel('tpt',28*4-1,GODB,.45,leg=.7)
    s.comp('pno',0,F,[(1.5,.2,1),(3.5,.25,.8)],lo=60,v=.42)
    s.dr('kit',0,40,{36:'X...x...X...x...',38:'....X.......X..o',42:'x.o.x.o.x.o.x.o.'},l='b',v=.8); [s.fill('kit',b*4+2,n=8,l='b') for b in (7,19,27,39)]; [s.n('kit',b*4,1,49,.8,'b') for b in (0,8,20,28)]
    s.comp('brs',0,F,[(0,.18,1.1),(1.5,.22,1),(2.5,.18,.8)],lo=58,v=.72,l='b'); s.comp('tbn',0,F,[(0,.9,1),(2,.45,.8),(3.5,.35,1.1)],lo=40,v=.7,l='b')
    for i,x in enumerate(F.split()): r=28+(CH(x)[2]-28)%12+12; s.mel('bari',i*4,f'{r}:.5 {r}:.5 {r+3}:.5 {r}:.5 {r+5}:.5 {r+3}:.5 {r}:1'.replace(str(r),str(r)),.62,'b',leg=.7) if i%2==0 else s.mel('bari',i*4,f'{r}:1.5 {r+7}:.5 {r+6}:.5 {r+5}:.5 {r+3}:1',.62,'b',leg=.8)
    return s
def forest():  # Танец феи Драже: крадёмся через лес
    s=Song('forest',118,32,4,seed=5,wet=.36,gain=.95)
    s.I('cel',8,g=1.15,pan=.2,wet=1.3); s.I('piz',45,g=.95,pan=-.2,wet=.9); s.I('bsn',70,g=1.0,pan=-.3); s.I('bcl',71,g=.85,pan=.3); s.I('trm',44,g=.35,wet=1.4); s.I('tim',47,g=.7,wet=1.2); s.I('tri',48,128,g=.4,pan=.4); s.I('bass',32,g=1.0,wet=.4)
    s.I('orc',48,128,g=1.2,wet=.9); s.I('kit',16,128,g=.85,wet=.4); s.I('tbn',57,g=.9,pan=-.2); s.I('hrn',60,g=.95,pan=.2); s.I('cho',52,g=.55,wet=1.6); s.I('tub',14,g=.5,wet=1.8); s.I('gtr',30,g=.28,pan=.35,wet=.5,fx=[LowpassFilter(3800)])
    f1='G6:.25 E6:.25 G6:.5 F#6:.5 D#6:.5 E6:.5 D6:.25 D6:.25 D6:.5 C#6:.25 C#6:.25 | C#6:.5 C6:.25 C6:.25 C6:.5 B5:.25 E6:.25 C6:.25 E6:.25 B5:.5 r:1 |'; f2='B5:.25 G5:.25 B5:.5 A5:.5 F#5:.5 G5:.5 C6:.25 C6:.25 C6:.5 B5:.25 B5:.25 | B5:.5 F#6:.25 F#6:.25 F#6:.5 E6:.25 G6:.25 F#6:.25 D#6:.25 E6:.5 r:1 |'
    A='Em Em Em B7 '; B='Em C7 F#7 B7 '; F=A+B+A+'Am6 C7 F#o B7 '+A+B+'Am6 Em C7 B7 '+A
    for b in (0,2,8,10,16,18,28,30): s.mel('cel',b*4,(f1 if b%4==0 else f2),.72 if b<16 else .8)
    s.mel('cel',12*4,'E6:.25 C6:.25 E6:.25 A6:.25 G6:.25 F#6:.25 E6:.25 C6:.25 A5:1 r:1 | E6:.25 C6:.25 E6:.25 Bb6:.25 A6:.25 G6:.25 E6:.25 C6:.25 Bb5:1 r:1 | F#6:.5 C6:.5 A5:.5 F#5:.5 D#5:1 r:1 | B5:.25 D#6:.25 F#6:.25 A6:.25 B6:1 r:2',.66)
    s.comp('piz',0,F,[(.5,.2,.8),(1.5,.2,.8),(2.5,.2,.8),(3.5,.2,.8)],lo=60,v=.55); s.comp('piz',0,F,[(0,.2,1),(2,.2,.9)],lo=43,v=.45); 
    for i in range(32): 
        r=CH(F.split()[i])[2]; q=28+(r-28)%12; s.mel('bass',i*4,f'{q}:.8 r:.2 {q+7}:.8 r:.2 {q}:.8 r:.2 {q+(6 if i%2 else 7)}:.8',.7)
    slide='B2:.5 A2:.5 G2:.5 F#2:.5 E2:1.5'; [s.mel('bsn',b*4,slide,.75,leg=1) for b in (1.625*0+1.65,3.65,9.65,11.65,17.65,19.65,29.65)]
    s.mel('bcl',4*4,'E4:1 G4:.5 E4:.5 B4:1.5 A#4:.5 | A4:1 G4:.5 E4:.5 G4:2 | F#4:1 A#4:.5 C#5:.5 E5:1.5 D#5:.5 | C5:.5 B4:.5 A4:.5 G4:.5 F#4:2',.62,leg=1); s.mel('bcl',20*4,'E5:1 G5:.5 E5:.5 B4:1.5 A#4:.5 | A4:1 G4:.5 E4:.5 G4:2 | F#4:1 A#4:.5 C#5:.5 E5:1.5 D#5:.5 | C5:.5 B4:.5 A4:.5 G4:.5 F#4:2',.66,leg=1); s.mel('bcl',24*4,'A4:3 C5:1 | B4:3 G4:1 | Bb4:2 G4:1 E4:1 | D#4:4',.6,leg=1)
    s.comp('trm',0,F,[(0,3.95,1)],lo=52,v=.4); s.dr('tri',0,32,{54:'..o...o.',69:'o-o-o-o-'},v=.45); s.dr('tim',0,32,{40:'x.......',47:'....o...'},v=.55)
    s.dr('orc',0,32,{36:'X..x..x.X..x..x.',38:'..o...o...o.o.oo'},l='b',v=.85); s.dr('kit',0,32,{36:'X.....x.X.......',38:'....X.......X...',45:'..x...x...x...x.',41:'...x.......x....'},l='b',v=.75); [s.fill('kit',b*4+2,n=8) for b in (7,15,23,31)]; [s.n('kit',b*4,1,49,.7,'b') for b in (0,8,16,24)]
    s.comp('tbn',0,F,[(0,.35,1.1),(1.5,.3,.9),(2,.35,1)],lo=40,v=.75,l='b'); s.comp('gtr',0,F.replace('m6','m').replace('7','').replace('o','m'),[(0,.35,1),(.5,.2,.7),(1.5,.4,1),(2.5,.2,.7),(3,.7,1)],lo=40,v=.7,l='b'); s.comp('cho',0,F,[(0,3.9,1)],lo=57,v=.6,l='b')
    for b in (0,8,16,28): s.mel('hrn',b*4,'E3:1.5 G3:.5 B3:2 | A#3:1.5 G3:.5 E3:2 | E3:1.5 G3:.5 C4:2 | B3:3 r:1',.85,'b',leg=1)
    for b in range(0,32,4): s.n('tub',b*4,4,'E4',.6,'b')
    return s
def ice():     # «Щедрик» на полном ходу
    s=Song('ice',208,64,3,seed=7,wet=.3,bright=1)
    s.I('vln',48,g=1.0,pan=-.3); s.I('hrp',46,g=.8,pan=.35); s.I('gls',9,g=.35,pan=.45,wet=1.6); s.I('vc',42,g=1.05,pan=.1); s.I('piz',45,g=.8,pan=-.1); s.I('bass',33,g=1.1,wet=.2); s.I('pad',49,g=.45,wet=1.5); s.I('br',40,128,g=.55,wet=.3)
    s.I('kit',16,128,g=1.05,wet=.3); s.I('tai',48,128,g=1.1,wet=.7); s.I('hrn',60,g=1.05,pan=.2,wet=1.1); s.I('gtr',30,g=.36,pan=-.35,wet=.3,fx=[LowpassFilter(4200)]); s.I('gt2',30,g=.36,pan=.4,wet=.3,fx=[LowpassFilter(4000)]); s.I('cho',52,g=.6,wet=1.6); s.I('tub',14,g=.5,wet=1.6)
    A='Gm F Eb D '; B='Eb Gm Cm D '; F=A*4+B*4+A*4+'Cm Gm A7 D '+'Cm Gm A7 D '+A*2; o='Bb4:1 A4:.5 Bb4:.5 G4:1 |'
    s.mel('vln',0,rep(o,64),.62,tr=12); s.mel('piz',0,rep(o,16),.6); s.arp('hrp',0,F,[0,1,2,3,2,1],.5,lo=55,v=.5); 
    b2='G5:1 G5:.5 G5:.5 F5:.5 Eb5:.5 | D5:1 D5:.5 D5:.5 C5:.5 Bb4:.5 | C5:1 C5:.5 D5:.5 C5:1 | G4:3 |'
    s.mel('vc',16*3,rep(b2,4),.75,tr=-12,leg=1); s.mel('gls',32*3,rep(o,16),.5,tr=12); s.mel('gls',48*3,'C6:1.5 D6:1.5 | Bb5:3 | C#6:1.5 E6:1.5 | D6:3 | C6:1 D6:1 Eb6:1 | D6:3 | E6:1.5 C#6:1.5 | F#6:3',.5)
    s.mel('vc',48*3,'C3:1 D3:.5 Eb3:.5 F3:1 | G3:3 | A3:1 G3:.5 F3:.5 E3:1 | D3:3 | C3:1 D3:.5 Eb3:.5 F3:1 | G3:3 | A3:1 B3:.5 C#4:.5 E4:1 | D4:3',.8,leg=1)
    for i,x in enumerate(F.split()): q=28+(CH(x)[2]-28)%12; s.mel('bass',i*3,f'{q}:.5 {q}:.5 {q}:.5 {q}:.5 {q+7}:.5 {q}:.5',.68,leg=.8)
    s.comp('pad',0,F,[(0,2.95,1)],lo=55,v=.45); s.dr('br',0,64,{38:'xooxoo',36:'x..x..'},v=.45)
    s.dr('kit',0,64,{36:'X...X.x...x.',38:'......X.....',42:'x.x.x.x.x.x.'},l='b',v=.85); s.dr('tai',0,64,{36:'X..x..',41:'..x..x'},l='b',v=.8); [s.fill('kit',b*3+1,n=8,l='b') for b in (7,15,23,31,39,47,55,63)]; [s.n('kit',b*3,1,49,.85,'b') for b in (0,8,16,24,32,40,48,56)]
    P5=' '.join(x.replace('m','').replace('7','')+'5' for x in F.split()); s.comp('gtr',0,P5,[(0,.4,1),(.5,.2,.7),(1,.2,.7),(1.5,.4,1),(2,.2,.7),(2.5,.3,.8)],lo=40,v=.75,l='b'); s.comp('gt2',0,P5,[(0,1.4,1),(1.5,1.4,.9)],lo=40,v=.6,l='b')
    s.mel('hrn',0,rep('G3:3 | F3:3 | Eb3:3 | D3:2 F#3:1 |',4),.8,'b',leg=1); s.mel('hrn',16*3,rep(b2,4),.9,'b',tr=-12,leg=1); s.mel('hrn',32*3,rep('Bb3:2 G3:1 | A3:2 F3:1 | G3:2 Eb3:1 | F#3:3 |',4),.85,'b',leg=1); s.comp('cho',0,F,[(0,2.95,1)],lo=60,v=.62,l='b'); [s.n('tub',b*3,3,p,.6,'b') for b in range(0,64,4) for p in ('G4',)]
    return s
MK=['B {0} C#{0} D{0} E{0}'] and None
def king():    # В пещере горного короля: вылазка
    s=Song('stop',138,32,4,seed=9,wet=.26)
    s.I('piz',45,g=1.1,pan=-.15); s.I('bsn',70,g=1.1,pan=-.3); s.I('bass',32,g=1.3,wet=.2); s.I('cl',71,g=.8,pan=.3); s.I('vln',48,g=.8,pan=-.35); s.I('sn',40,128,g=.6,wet=.3); s.I('xyl',13,g=.4,pan=.4); s.I('gtr',26,g=.55,pan=.35,wet=.4)
    s.I('kit',16,128,g=1.05,wet=.35); s.I('tbn',57,g=1.0,pan=-.15); s.I('tpt',56,g=.75,pan=.2); s.I('brs',61,g=.8,pan=.1); s.I('dg',30,g=.33,pan=-.4,wet=.3,fx=[LowpassFilter(3900)]); s.I('tim',47,g=.9)
    a='B2:.5 C#3:.5 D3:.5 E3:.5 F#3:.5 D3:.5 F#3:1 | F3:.5 C#3:.5 F3:1 E3:.5 C3:.5 E3:1 | B2:.5 C#3:.5 D3:.5 E3:.5 F#3:.5 D3:.5 F#3:.5 B3:.5 | A3:.5 F#3:.5 D3:.5 F#3:.5 A3:2 |'; b='F#3:.5 G#3:.5 A#3:.5 B3:.5 C#4:.5 A#3:.5 C#4:1 | D4:.5 A#3:.5 D4:1 C#4:.5 A#3:.5 C#4:1 | F#3:.5 G#3:.5 A#3:.5 B3:.5 C#4:.5 A#3:.5 C#4:1 | D4:.5 A#3:.5 D4:1 C#4:2 |'
    F=('Bm Fo Bm D '*2+'F# F# F# F# '*2)*2
    s.mel('piz',0,a+a+b+b,.72,leg=.6); s.mel('bsn',0,a+a,.72,leg=.6); s.mel('bsn',8*4,b+b,.7,leg=.6); s.mel('cl',16*4,a+a+b+b,.7,tr=12,leg=.65); s.mel('vln',16*4,a+a+b+b,.6,tr=24,leg=.55); s.mel('xyl',16*4,a+a+b+b,.55,tr=24,leg=.4); s.mel('piz',16*4,a+a+b+b,.6,leg=.6)
    s.comp('gtr',0,F,[(1,.12,1),(3,.12,1)],lo=52,v=.5)
    for i,x in enumerate(F.split()): q=28+(CH(x)[2]-28)%12; s.mel('bass',i*4,f'{q}:1 {q+7}:1 {q}:1 {q+(6 if x=="Fo" else 7)}:1',.75,leg=.6)
    s.dr('sn',0,32,{38:'..o...o...o...oo',37:'....x.......x...'},v=.6)
    s.dr('kit',0,32,{36:'X...X...X...X...',38:'....X..o....X..o',42:'x.x.x.x.x.x.x.x.'},l='b',v=.85); [s.fill('kit',k*4+2,n=8,l='b') for k in (7,15,23,31)]; [s.n('kit',k*4,1,49,.85,'b') for k in (0,8,16,24)]
    s.mel('tbn',0,a+a,.82,'b',leg=.6); s.mel('tbn',8*4,b+b,.82,'b',leg=.6); s.mel('tbn',16*4,a+a+b+b,.85,'b',leg=.6); s.mel('tpt',16*4,a+a+b+b,.72,'b',tr=24,leg=.5); s.comp('brs',0,F,[(1,.15,1),(3,.15,1.1),(3.5,.15,.8)],lo=58,v=.8,l='b'); s.comp('dg',0,' '.join(x.replace('m','').replace('o','')+'5' for x in F.split()),[(k*.5,.2,1 if k%2==0 else .7) for k in range(8)],lo=40,v=.72,l='b'); s.dr('tim',0,32,{47:'x.......',42:'....x...'},l='b',v=.7)
    return s
def station():  # Jingle Bells у вокзального буфета: аккордеон и джаз-мануш
    s=Song('station',152,32,4,swing=.6,seed=11,wet=.24,vinyl=.7,gain=.85)
    s.I('acc',21,g=.8,pan=.1); s.I('g1',24,g=.95,pan=-.4,wet=.5); s.I('g2',26,g=.7,pan=.45,wet=.5); s.I('bass',32,g=1.5,wet=.2); s.I('fid',110,g=.62,pan=-.15); s.I('cl',71,g=.75,pan=.3); s.I('br',40,128,g=.5,wet=.3); s.I('gl',9,g=.2,pan=.5,wet=1.8)
    A='Cm6 Cm6 Cm6 C7 Fm6 Cm6 D7 G7 Cm6 Cm6 Cm6 C7 Fm6 Cm6 G7 Cm6 '; F=A*2; s.comp('g1',0,F,[(0,.3,.7),(1,.12,1.1),(2,.3,.7),(3,.12,1.1),(3.5,.1,.5)],lo=52,v=.6,strum=.012); s.walk('bass',0,F,lo=31,v=.7) if 0 else [s.mel('bass',i*4,f'{(q:=31+(CH(x)[2]-31)%12)}:1.6 r:.4 {q-5 if q>35 else q+7}:1.6 r:.4',.75) for i,x in enumerate(F.split())]
    J='Eb5:1 Eb5:1 Eb5:2 | Eb5:1 Eb5:1 Eb5:2 | Eb5:1 G5:1 C5:1.5 D5:.5 | Eb5:3 r:1 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 Eb5:1 Eb5:1 Eb5:.5 Eb5:.5 | Eb5:1 D5:1 D5:1 Eb5:1 | D5:2 G5:2 | Eb5:1 Eb5:1 Eb5:2 | Eb5:1 Eb5:1 Eb5:2 | Eb5:1 G5:1 C5:1.5 D5:.5 | Eb5:3 r:1 | F5:1 F5:1 F5:1.5 F5:.5 | F5:1 Eb5:1 Eb5:1 Eb5:.5 Eb5:.5 | G5:1 G5:1 F5:1 D5:1 | C5:3 r:1'
    s.mel('acc',0,J,.66,leg=.85); s.mel('acc',0,J,.42,tr=-12,leg=.85); s.mel('fid',16*4,'r:.5 G5:.5 Eb5:.5 C5:.5 A4:1 C5:1 | Eb5:.5 F#5:.5 G5:.5 A5:.5 G5:1 Eb5:1 | r:.5 C6:.5 B5:.5 C6:.5 G5:1 Eb5:1 | E5:.5 G5:.5 Bb5:.5 Db6:.5 C6:2 | Ab5:.5 C6:.5 D6:.5 C6:.5 Ab5:1 F5:1 | G5:.5 Eb5:.5 C5:.5 Eb5:.5 G5:2 | F#5:.5 A5:.5 C6:.5 D6:.5 C6:1 A5:1 | B5:.5 G5:.5 F5:.5 D5:.5 B4:1 r:1',.66,leg=.9); s.mel('cl',24*4,J.split('| Eb5:1 D5:1')[0],.62,leg=.85); s.mel('cl',30*4,'G5:1 G5:1 F5:1 D5:1 | C5:3 r:1',.62); s.mel('acc',24*4,'C5+Eb5+A5:4 | C5+Eb5+A5:4 | C5+Eb5+G5:4 | Bb4+E5+G5:4 | C5+F5+Ab5:4 | C5+Eb5+G5:4 | B4+F5+G5:4 | C5+Eb5+G5:3 r:1',.4,leg=1)
    s.dr('br',0,32,{38:'o.xoo.xo',36:'x...x...'},v=.55); s.comp('g2',0,F,[(1,.1,1),(3,.1,1)],lo=57,v=.45); [s.mel('gl',b*4,'C6:.5 G5:.5 Eb5:1',.5) for b in (3,11,19,27)]
    return s
DI='D4:1 C#4:1 D4:1 B3:1 | C4:1 A3:1 B3:2'
def boss1():   # Dies irae: Дон Сугроб и его оркестр
    s=Song('boss1',160,32,4,swing=.6,seed=13,wet=.26,bright=1)
    s.I('tba',58,g=1.2,wet=.5); s.I('bass',33,g=1.0,wet=.2); s.I('tbn',57,g=1.15,pan=-.2); s.I('tpt',56,g=.8,pan=.2); s.I('brs',61,g=.85,pan=.1); s.I('kit',16,128,g=1.1,wet=.35); s.I('org',19,g=.35,wet=1.2); s.I('ts',66,g=.8,pan=.35,fx=[Distortion(7),LowpassFilter(3800)]); s.I('tub',14,g=.5,wet=1.7); s.I('cho',52,g=.8,wet=1.5); s.I('dg',30,g=.4,pan=-.35,wet=.3,fx=[LowpassFilter(4000)])
    F='Dm Dm Bb A7 Dm Dm Gm A7 '+'Gm Dm E7 A7 Bb Gm Eb A7 '; F=F*2; d='D3:2 C#3:2 | D3:2 B2:2 | C3:2 A2:2 | B2:4 |'.replace('B2','Bb2') ; d='F3:2 E3:2 | F3:2 D3:2 | E3:2 C3:2 | D3:4 | F3:1 F3:1 G3:1 F3:1 | E3:1 D3:1 C3:1 E3:1 | F3:1 E3:1 D3:1 C3:1 | D3:3 r:1 |'
    s.mel('tbn',0,d,.88,leg=.95); s.mel('tbn',16*4,d,.9,leg=.95); s.mel('tpt',16*4,d,.72,tr=24,leg=.9); s.mel('tba',0,d,.7,tr=-12)
    s.mel('ts',8*4,'r:.5 G4:.5 Bb4:.5 D5:.5 F5:1 D5:1 | E5:.5 F5:.5 D5:.5 A4:.5 F4:2 | r:.5 G#4:.5 B4:.5 D5:.5 F5:.5 E5:.5 D5:.5 B4:.5 | C#5:1.5 A4:.5 G4:.5 E4:.5 C#4:1 | D5:.5 F5:.5 Bb5:.5 F5:.5 D5:1 Bb4:1 | G4:.5 Bb4:.5 D5:.5 G5:.5 F5:2 | Eb5:.5 G5:.5 Bb5:.5 A5:.5 G5:.5 Eb5:.5 C5:1 | C#5:1 E5:1 G5:1 A5:1',.8,leg=.85); s.mel('ts',24*4,'G5:2 F5:1 D5:1 | F5:2 E5:1 D5:1 | E5:1 D5:.5 B4:.5 G#4:2 | A4:1 C#5:1 E5:1 G5:1 | F5:2 D5:2 | Bb4:1 D5:1 G5:2 | G5:.5 F#5:.5 G5:.5 Bb5:.5 A5:2 | E5:.5 F5:.5 E5:.5 C#5:.5 A4:2',.8,leg=.9)
    for i,x in enumerate(F.split()): q=28+(CH(x)[2]-28)%12; s.mel('bass',i*4,f'{q}:1 {q}:.5 {q+3}:.5 {q+5}:1 {q+6}:.5 {q+7}:.5',.8,leg=.8)
    s.comp('brs',0,F,[(1.5,.18,1),(3,.15,1.1),(3.5,.2,.8)],lo=58,v=.82); s.comp('org',0,F,[(0,3.9,1)],lo=50,v=.55); s.dr('kit',0,32,{36:'X..x..X.....',38:'...X.....X.o',51:'x..x.xx..x.x',41:'......x..x..'},v=.85); [s.fill('kit',k*4+2,n=6,v=.9,l='a',step=1/3) for k in (3,7,15,19,23,31)]; [s.n('kit',k*4,1,49,.9) for k in (0,8,16,24)]; [s.n('tub',b*4,4,p,.7) for b,p in ((0,'D4'),(4,'D4'),(8,'G4'),(16,'D4'),(20,'D4'),(24,'G4'))]
    s.comp('cho',0,F,[(0,1.9,1),(2,1.9,.9)],lo=57,v=.8,l='b'); s.dr('kit',0,32,{36:'x.xx.xx.xx.x',49:'x...........'},l='b',v=.7); s.comp('dg',0,' '.join(x.replace('m','').replace('7','')+'5' for x in F.split()),[(0,.6,1),(1,.3,.8),(1.5,.4,1),(2.5,.2,.7),(3,.7,1)],lo=38,v=.8,l='b')
    return s
def boss2():   # Coventry Carol: Хозяин леса
    s=Song('boss2',150,64,3,seed=17,wet=.44)
    s.I('cho',52,g=.95,wet=1.5); s.I('hrn',60,g=1.1,pan=.2,wet=1.2); s.I('vc',42,g=1.0,pan=-.2); s.I('trm',44,g=.6,wet=1.2); s.I('pan',75,g=.8,pan=.35,wet=1.8); s.I('tai',48,128,g=1.35,wet=.8); s.I('tom',16,128,g=1.0,wet=.5); s.I('bass',43,g=1.0,wet=.4); s.I('hrp',46,g=.55,pan=-.4,wet=1); s.I('tbn',57,g=1.05,pan=-.2); s.I('dg',30,g=.36,pan=.35,wet=.4,fx=[LowpassFilter(3600)]); s.I('kit',16,128,g=.9,wet=.4); s.I('tub',14,g=.5,wet=1.7)
    c='G4:1 G4:1 F#4:1 | G4:2 Bb4:1 | A4:2 G4:1 | F#4:3 | G4:1 A4:1 Bb4:1 | C5:2 A4:1 | G4:3 | G4:3 | D5:1 C5:1 Bb4:1 | A4:2 Bb4:1 | A4:2 G4:1 | F#4:3 | G4:1 F#4:1 G4:1 | C5:1 A4:2 | B4:3 | B4:3 |'
    F='Gm Gm D D Gm Cm Gm Gm Gm Dm Cm D Gm Cm G G '*4
    s.mel('pan',0,c,.7,tr=12,leg=1); s.mel('cho',16*3,c,.8,leg=1); s.mel('cho',16*3,c,.6,tr=-12,leg=1); s.mel('hrn',32*3,c,.95,tr=-12,leg=1); s.mel('cho',48*3,c,.85,leg=1); s.mel('hrn',48*3,c,.8,tr=-12,leg=1); s.mel('vc',0,rep('G2:1 G2:.5 A2:.5 Bb2:1 | G2:1 G2:.5 F2:.5 D2:1 |',32),.78,leg=.8); s.comp('trm',0,F,[(0,2.95,1)],lo=55,v=.55); s.arp('hrp',0,F,[0,2,1,3,2,4],.5,lo=55,v=.45)
    for i,x in enumerate(F.split()): q=31+(CH(x)[2]-31)%12-(0); s.mel('bass',i*3,f'{q}:2 {q}:1',.7)
    s.dr('tai',0,64,{36:'X..x.x',41:'..x...',38:'....o.'},v=.95); s.dr('tom',0,64,{41:'X.....x..x..',43:'....x......x',45:'..x.........'},v=.75)
    s.mel('tbn',0,rep('G2:2.5 D3:.5 | Eb3:2 D3:1 | C3:2 Bb2:1 | D3:3 | G2:2.5 Bb2:.5 | C3:2 Eb3:1 | D3:1.5 C3:1.5 | G2:3 |',8),.85,'b',leg=.95); s.dr('kit',0,64,{36:'X..X.x',38:'....X.',49:'x.....'},l='b',v=.8); s.comp('dg',0,' '.join(x.replace('m','')+'5' for x in F.split()),[(0,.8,1),(1,.4,.8),(1.5,.4,.7),(2,.8,1)],lo=38,v=.8,l='b'); [s.n('tub',b*3,3,'G4',.7,'b') for b in range(0,64,4)]
    return s
def boss3():   # Вивальди, «Зима»: Экспресс №12
    s=Song('boss3',156,32,4,seed=19,wet=.24,bright=1.5)
    s.I('v1',48,g=1.0,pan=-.35); s.I('v2',48,g=.75,pan=.3); s.I('hps',6,g=.6,pan=.2,wet=.7); s.I('vc',42,g=1.0); s.I('bass',33,g=1.0,wet=.2); s.I('kit',16,128,g=1.15,wet=.28); s.I('dg',30,g=.4,pan=-.4,wet=.25,fx=[LowpassFilter(4300)]); s.I('dg2',30,g=.4,pan=.42,wet=.25,fx=[LowpassFilter(4100)]); s.I('cho',52,g=.75,wet=1.5); s.I('brs',61,g=.85); s.I('fid',40,g=.8,pan=.1,wet=1.1); s.I('org',19,g=.35,wet=1.2)
    F='Fm Fm Bbm Bbm C7 C7 Fm Fm '+'Fm Bbm Eb Ab Db Go C7 C7 '+'Fm Fm Bbm Bbm C7 C7 Fm Fm '+'Fm Bbm Eb Ab Db Go C7 C7 '
    s.arp('v1',0,F,[2,2,2,2,1,1,1,1],.25,lo=65,v=.68); s.arp('v2',0,F,[0,1,2,1],.25,lo=60,v=.55); s.arp('hps',0,F,[0,1,2,3,4,3,2,1],.25,lo=65,v=.55)
    s.mel('fid',0,'F5:.5 F5:.5 F5:.5 F5:.5 G5:.25 F5:.25 E5:.25 F5:.25 C5:1 | Ab5:.5 Ab5:.5 Ab5:.5 Ab5:.5 Bb5:.25 Ab5:.25 G5:.25 Ab5:.25 F5:1 | Db6:.25 C6:.25 Bb5:.25 Ab5:.25 G5:.25 F5:.25 E5:.25 F5:.25 Bb5:1 F5:1 | Db6:1 Bb5:1 F5:1 Db5:1 | E5:.25 G5:.25 Bb5:.25 C6:.25 E6:1 C6:.5 Bb5:.5 G5:1 | E5:.25 G5:.25 Bb5:.25 C6:.25 E6:1 G6:1 E6:1 | F6:1 C6:1 Ab5:1 F5:1 | F5:4',.8,leg=.9)
    L='Ab5:.5 G5:.25 F5:.25 C6:1 Ab5:1 F5:1 | F5:.5 Eb5:.25 Db5:.25 Bb5:1 F5:1 Db5:1 | G5:.5 F5:.25 Eb5:.25 Bb5:1 G5:1 Eb5:1 | Eb5:.5 Db5:.25 C5:.25 Ab5:1 Eb5:1 C5:1 | F5:.5 Eb5:.25 Db5:.25 Ab5:1 F5:1 Db5:1 | Db5:.5 C5:.25 Bb4:.25 G5:1 Db5:1 Bb4:1 | E5:1 G5:1 Bb5:1 C6:1 | E6:2 C6:2'; s.mel('fid',8*4,L,.8,leg=.95); s.mel('fid',24*4,L,.85,leg=.95); s.mel('brs',8*4,L,.5,tr=-12,leg=.8); s.mel('brs',24*4,L,.65,tr=-12,leg=.8); s.mel('fid',16*4,'C6:4 | F6:2 C6:2 | Db6:4 | Bb5:2 F6:2 | E6:4 | G6:2 E6:2 | F6:2 Ab6:2 | F6:4',.8,leg=1)
    for i,x in enumerate(F.split()): q=28+(CH(x)[2]-28)%12; s.mel('bass',i*4,rep(f'{q}:.5',8),.78,leg=.8); s.mel('vc',i*4,rep(f'{q+12}:.25 {q+12}:.25 {q+12}:.5',4),.72,leg=.7)
    P5=' '.join(re.sub('m|7|o','',x)+'5' for x in F.split()); rh=[(0,.4,1),(.5,.15,.8),(.75,.15,.8),(1,.4,1),(1.5,.15,.8),(1.75,.15,.8),(2,.4,1),(2.5,.15,.8),(2.75,.15,.8),(3,.4,1),(3.5,.3,.9)]; s.comp('dg',0,P5,rh,lo=40,v=.75); s.comp('dg2',0,P5,rh,lo=40,v=.72)
    s.dr('kit',0,32,{36:'X.xxX.xxX.xxX.xx',38:'....X.......X...',42:'x...x...x...x...'},v=.9); [s.fill('kit',k*4+2,n=8,v=.9,l='a') for k in (7,15,23,31)]; [s.n('kit',k*4,1,49,.95) for k in (0,4,8,12,16,20,24,28)]
    s.comp('cho',0,F,[(0,1.9,1),(2,1.9,1)],lo=60,v=.85,l='b'); s.comp('org',0,F,[(0,3.9,1)],lo=48,v=.8,l='b'); s.dr('kit',0,32,{36:'xxxxxxxxxxxxxxxx',49:'x.......x.......',38:'..o...o...o..ooo'},l='b',v=.62)
    return s
def win():     # Joy to the World: рассвет
    s=Song('win',100,20,4,seed=23,wet=.4,gain=.85); s.I('gl',9,g=.4,pan=.4,wet=1.5); s.I('str',49,g=.9,wet=1.2); s.I('acc',21,g=.55,pan=-.2); s.I('hrn',60,g=.8,pan=.2,wet=1.2); s.I('bass',32,g=1.2,wet=.3); s.I('hrp',46,g=.8,pan=-.35); s.I('br',40,128,g=.5); s.I('vib',11,g=.8,pan=.2)
    m='D5:2 C#5:1.5 B4:.5 | A4:3 G4:1 | F#4:2 E4:2 | D4:3 A4:1 | B4:3 B4:1 | C#5:3 C#5:1 | D5:4 | r:2 D5:1 D5:.5 C#5:.5 | B4:1 A4:1 A4:1.5 G4:.5 | F#4:1 D5:1 D5:.5 C#5:.5 B4:1 | A4:1 A4:1.5 G4:.5 F#4:1 | F#4:1 F#4:1 F#4:.5 F#4:.5 F#4:.5 G4:.5 | A4:3 G4:.5 F#4:.5 | E4:1 E4:1 E4:.5 F#4:.5 G4:1 | F#4:.5 E4:.5 D4:.5 D5:2 B4:.5 | A4:1.5 G4:.5 F#4:1 G4:1 | F#4:2 E4:2 | D4:4 | r:4 | r:4'
    F='D D A7 D G A7 D D G D A7 D D A7 D D A7 D Bm7 A7'; s.mel('acc',0,m,.6,leg=.95); s.mel('vib',0,m,.55,tr=12); s.arp('hrp',0,F,[0,1,2,3,4,3,2,1],.5,lo=57,v=.5); s.comp('str',0,F,[(0,3.95,1)],lo=54,v=.5); [s.mel('bass',i*4,f'{(q:=31+(CH(x)[2]-31)%12)}:2 {q+7 if q<36 else q-5}:2',.65) for i,x in enumerate(F.split())]; s.dr('br',0,20,{38:'..o...o.',36:'x...x...'},v=.45); s.mel('hrn',12*4,'D4:4 C#4:4 D4:4 D4:4 C#4:4 D4:4',.55,leg=1); [s.mel('gl',b*4,'D6:.5 F#6:.5 A6:1',.6) for b in (3,6,11,17,18)]
    return s
def lose():    # поезд встал
    s=Song('lose',66,8,4,swing=.58,seed=29,wet=.42,vinyl=1.4,gain=.7); s.I('tbn',57,g=1.0,fx=[LowpassFilter(2400)]); s.I('pno',0,g=.9,pan=.2); s.I('bass',32,g=1.4,wet=.3); s.I('br',40,128,g=.5); s.I('tpt',59,g=.6,pan=-.25,wet=1.6)
    s.mel('tbn',0,'F3:1 E3:1 F3:1 D3:1 | E3:1 C3:1 D3:2 | F3:1 F3:.5 G3:.5 F3:1 E3:1 | D3:1 C3:1 D3:2 | r:4 | r:4 | F3:2 E3:2 | D3:4',.72,leg=1); s.mel('tpt',4*4,'r:1 A4:.5 D5:.5 F5:1.5 E5:.5 | D5:1 Bb4:.5 G4:.5 A4:2',.55,leg=1); F='Dm7 Am7 Bbmaj7 A7 Gm7 Gm6 Bbmaj7 Dm6'; s.comp('pno',0,F,[(0,1.8,1),(2.5,1.2,.7)],lo=53,v=.45); s.walk('bass',0,F,lo=28,v=.6); s.dr('br',0,8,{40:'o...o...',38:'..o...o.'},v=.6); return s
ALL=dict(depot=depot,city=city,forest=forest,ice=ice,stop=king,station=station,boss1=boss1,boss2=boss2,boss3=boss3,win=win,lose=lose)
if __name__=='__main__':
    import time; J=os.path.join(OUT,'music.json'); M=json.load(open(J)) if os.path.exists(J) else {}
    for k in (sys.argv[1:] or ALL):
        t=time.time(); s=ALL[k](); L,r=render(s,OUT); M[s.name]=dict(len=round(L,5),pre=PRE,bpm=s.bpm,bar=s.bb,b=1 if 'b' in r else 0); print(k,round(L,1),'с',{q:round(float(np.sqrt((x**2).mean())),3) for q,x in r.items()},'пик',round(float(max(abs(x).max() for x in r.values())),2),round(time.time()-t,1)); json.dump(M,open(J,'w'))
