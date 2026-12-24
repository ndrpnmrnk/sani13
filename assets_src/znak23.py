# 9.12: метки-прицелы на земле. Корона с пиками для стражи Принца, козлиный череп с крюками для мешка Крампуса. Лежат плашмя, верх к -z игры
import sys; import deco4; from deco4 import *; import lib; from mathutils import Vector
C,S,pi=math.cos,math.sin,math.pi; deg=math.degrees
def znak():
    reset(); CALM[0]=.3; gold=mat('#e09a18',.25,.12,light='#ffd860',dark='#8a4a08'); red=mat('#d0203a',0,.2,light='#ffa0a0'); ice=mat('#58b8f0',0,.3,light='#ffffff'); dk=mat('#1a1424',light='#5a4a78'); pur=mat('#8a30e0',0,.35,light='#c070ff',dark='#2a0c50'); bone=mat('#e8d8b4',0,.05,light='#ffffff',dark='#a08a78'); eye=mat('#d060ff',0,1.8,light='#ffffff'); ir=mat('#5a2c98',.3,.12,light='#a868f0',dark='#1a1428')
    # ---- Принц: кольцо с четырьмя наконечниками внутрь, как у арбалетного прицела
    R=Part('pr_r',(0,0,0)); R.torus((0,0,0),.82,.05,gold,seg=64,s2=9); R.torus((0,0,.0),.69,.02,gold,seg=64,s2=7)
    for k in range(4):
        a=k*90; R.plate([(-.055,.86),(-.1,.72),(0,.46),(.1,.72),(.055,.86)],-.03,.06,gold,(0,0,0),(0,0,a),.012); R.plate([(-.03,.71),(0,.55),(.03,.71)],.03,.014,ice,(0,0,0),(0,0,a),.003); q=math.radians(a+45); R.ball((.765*C(q),.765*S(q),.01),.05,red,seg=14)
    P=Part('pr_c',(0,0,0)); P.plate([(-.27,-.2),(.27,-.2),(.34,.17),(.15,.0),(0,.25),(-.15,.0),(-.34,.17)],-.035,.07,gold,(0,0,0),(0,0,0),.022); P.box((0,-.17,.02),(.56,.085,.09),gold,bev=.02); [P.ball((x,y,.02),r,m,seg=14) for x,y,r,m in((-.34,.19,.05,red),(0,.28,.06,ice),(.34,.19,.05,red))]; [P.ball((x,-.17,.065),.03,ice if x==0 else red,seg=10) for x in(-.18,0,.18)]
    # ---- Крампус: три крюка внутрь и череп
    K=Part('kr_r',(0,0,0)); 
    for k in range(3):
        a0=pi/2+k*2*pi/3; K.tube([(.82*C(a0+.42+j*.21),.82*S(a0+.42+j*.21),0) for j in range(6)]+[(.74*C(a0+1.72),.74*S(a0+1.72),0),(.56*C(a0+1.66),.56*S(a0+1.66),.0),(.47*C(a0+1.5),.47*S(a0+1.5),0)],[.03,.045,.05,.052,.055,.06,.062,.05,.008],ir,seg=11,sub=5); K.ball((.82*C(a0+.4),.82*S(a0+.4),0),.065,pur,seg=14); K.tube([(.9*C(a0+.75+j*.18),.9*S(a0+.75+j*.18),.0) for j in range(4)],[.006,.02,.02,.006],pur,seg=8,sub=4)
    H=Part('kr_c',(0,0,0)); H.ball((0,.1,0),(.185,.165,.09),bone,seg=28); H.tube([(0,.05,0),(0,-.12,.01),(0,-.3,0)],[.14,.115,.075],bone,seg=18,sub=5,flat=.55)
    for s in(1,-1):
        H.ball((.088*s,.07,.07),(.055,.05,.03),dk,rot=(0,0,20*s),seg=14); H.ball((.088*s,.068,.088),(.03,.026,.018),eye,seg=10); H.ball((.028*s,-.27,.045),(.014,.026,.014),dk,seg=8); H.tube([(.11*s,.19,0),(.3*s,.31,0),(.43*s,.19,0),(.39*s,.0,0),(.28*s,-.06,0)],[.07,.075,.06,.04,.006],ir,seg=13,sub=7); [H.torus(((.2+.075*j)*s,.265+.02*j-.035*j*j,0),.07-.004*j,.011,pur,(90,0,(35-42*j)*s),seg=12,s2=5) for j in range(3)]
    build('znak23',1024,preview=int(sys.argv[1]) if len(sys.argv)>1 else 0,ang=46)
PORT[0]=None; THUMB[0]=None; znak()
