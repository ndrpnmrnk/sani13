# Мелочи для эффектов версии 7: ноты, ракеты, петарды, валик шарманки
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from hub6 import *
def fx():
    m=start(.2); br,red,cr,navy,wn,ir,wd=m['br'],m['red'],m['cr'],m['navy'],m['wn'],m['ir'],m['wd']; gold=mat('#f0a824',0,.35,light='#ffd877'); aq=mat('#1fc9a4',0,.35,light='#7ff0d8'); rs=mat('#f0557f',0,.35,light='#ffa0bc'); yl=mat('#f0b83a',0,0,'paint',light='#ffe08a'); bl=mat('#2f6fc0',0,0,'paint',light='#8fc0ff'); gn=mat('#3f9a5a',0,0,'paint',light='#9ae0a0')
    # ноты лежат в плоскости xy: сверху читаются сразу; рост около 1
    for n,c in(('note1',gold),('note3',aq)): P=F(n); P.ball((-.12,-.3,0),(.2,.14,.07),c,(0,0,24),seg=16); P.tube([(.05,-.25,0),(.05,.42,0)],.032,c,seg=8,sub=1); P.tube([(.05,.42,0),(.18,.26,0),(.3,.12,0),(.24,-.06,0)],[.05,.07,.05,.008],c,seg=8,flat=.6)
    for n,c in(('note2',aq),('note4',rs)): P=F(n); [P.ball((x-.13,-.3+.06*(x>0),0),(.17,.12,.065),c,(0,0,24),seg=16) for x in(-.18,.3)]; [P.tube([(x+.01,-.26+.06*(x>0),0),(x+.01,.32+.06*(x>0),0)],.03,c,seg=8,sub=1) for x in(-.18,.3)]; P.plate([(-.2,.25),(.34,.31),(.34,.43),(-.2,.37)],-.03,.06,c,bev=.01)
    # ракета: бумажная гильза носом по +x, палочка назад
    for n,c,c2 in(('rk0',red,yl),('rk1',bl,cr),('rk2',gn,yl)): P=F(n); P.cyl((0,0,0),.1,.46,c,(0,90,0),seg=18,bev=.015); [P.torus((x,0,0),.102,.016,c2,(0,90,0),seg=18,s2=6) for x in(-.16,0,.16)]; P.lathe((.23,0,0),[(.125,0),(.06,.12),(0,.24)],c2,(0,90,0),seg=18); P.tube([(-.05,.1,0),(-.8,.1,0)],[.018,.012],wd,seg=6,sub=1); P.cyl((-.24,0,0),.06,.04,wn,(0,90,0),seg=12)
    P=F('pet'); P.cyl((0,0,0),.075,.34,red,(0,90,0),seg=16,bev=.012); [P.torus((x,0,0),.077,.014,yl,(0,90,0),seg=16,s2=6) for x in(-.12,.12)]; P.tube([(.17,0,0),(.26,.03,.04),(.3,-.02,.1)],[.014,.012,.01],cr,seg=6); P.ball((.31,-.02,.11),.035,wn,seg=8)
    P=F('shell'); P.ball((0,0,0),.17,navy,seg=18); P.torus((0,0,0),.172,.02,yl,seg=22); P.torus((0,0,0),.172,.02,yl,(90,0,0),seg=22); P.ball((0,0,.18),.04,wn,seg=8)
    # валик музыкальной шкатулки с фигурками: стоит в центре вальса
    P=F('drum'); P.cyl((0,0,.09),.62,.14,wd,seg=36,bev=.02); P.torus((0,0,.16),.6,.03,br,seg=38); [P.ball((.6*math.cos(a),.6*math.sin(a),.17),.035,gold if k%2 else aq,seg=8) for k,a in enumerate([j*math.pi/8 for j in range(16)])]
    P=F('danc'); P.lathe((0,0,0),[(.2,0),(.19,.03),(.11,.2),(.06,.32),(.075,.42),(.03,.5),(0,.5)],cr,seg=18); P.ball((0,0,.57),.07,mat('#f0cfae'),seg=12); P.ball((0,0,.62),(.075,.075,.05),red,seg=12); P.tube([(.05,0,.44),(.17,.03,.5),(.2,.1,.62)],[.025,.02,.012],mat('#f0cfae'),seg=6); P.torus((0,0,.03),.195,.02,gold,seg=20)
    build('fx7',1024,preview=False,ang=48)
if __name__=='__main__': fx()
