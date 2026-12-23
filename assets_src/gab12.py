# Габаритная балка: висит под каждым мостом, деревом и аркой. Полосатая с красными фонарями — значит, на крыше заденет
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def main():
    reset(); CALM[0]=.5
    rd=mat('#d0202e',0,.12,'paint',light='#ff7a62',dark='#6a0a14'); wh=mat('#f6eedc',0,.12,'paint',light='#ffffff',dark='#a89880'); ir=mat('#33343f',1,0,'rust',light='#747a8c'); br=mat('#d09a34',1,light='#ffe6a0',dark='#70460c'); lm=mat('#ff3420',0,1.6,light='#ffb0a0'); sn=mat('#dfe8f6',0,0,'cloth',light='#ffffff')
    P=Part('gabar',(0,0,0)); n=14; L=5.6
    for k in range(n): P.box((0,-L/2+L*(k+.5)/n,0),(.56,L/n-.006,.34),rd if k%2 else wh,bev=.018)
    for s in(1,-1): P.box((0,s*(L/2+.03),0),(.62,.1,.4),br,bev=.025); P.box((s*.29,0,0),(.05,L,.3),ir,bev=.012)
    for y in(-1.95,0,1.95): P.cyl((0,y,-.235),.05,.09,br,seg=14,bev=.01); P.cyl((0,y,-.3),.13,.05,br,seg=20,bev=.015); P.ball((0,y,-.42),(.125,.125,.14),lm,seg=20); [P.torus((0,y,-.42),.135,.012,ir,(90,0,a),seg=20,s2=5) for a in(0,90)]; P.cyl((0,y,-.565),.05,.03,br,seg=12,bev=.008)
    for y in(-2.3,-.98,.98,2.3):
        P.torus((0,y,.25),.06,.018,ir,(90,0,0),seg=14,s2=6)
        for k in range(7): P.torus((0,y,.36+.105*k),.052,.017,ir,(90,0,90*(k%2)),seg=12,s2=6,sc=(.72,1,1.15) if 0 else (1,1,1))
    build('gab12',1024,preview=False,ang=44)
main()
