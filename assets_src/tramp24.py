# 9.13: ледяной трамплин Песца. Въезд с -x, срез к +x, по бокам снег, сверху флажки
import sys; import deco4; from deco4 import *; import lib; from mathutils import Vector
C,S,pi=math.cos,math.sin,math.pi
def tramp():
    reset(); CALM[0]=.4; ice=mat('#2f7cc0',.1,.0,light='#8cd0f4',dark='#143a7c'); ic2=mat('#6cb4e0',.05,.06,light='#c4ecff',dark='#2c68a8'); sn=mat('#a4b8dc',0,0,'snow',light='#d8e4f8',dark='#5c78b4'); red=mat('#d8323c',0,0,'cloth',light='#ff9a8a',dark='#6a0a14'); wd=mat('#6c3e22',0,0,'wood',light='#c08a58',dark='#28120a')
    P=Part('tramp',(0,0,0)); N=12; H=lambda t:.03+1.02*t**1.75; prof=[(-1.1+2.1*i/N,H(i/N)) for i in range(N+1)]; W=.72
    bm=bmesh.new(); L=[[bm.verts.new((x,y,z)) for x,z in prof]+[bm.verts.new((x*.96 if x>0 else x,y,0)) for x,z in prof] for y in(-W,W)]
    for i in range(N): bm.faces.new((L[0][i],L[0][i+1],L[1][i+1],L[1][i])); [bm.faces.new((q[i],q[N+1+i],q[N+2+i],q[i+1])) for q in L]
    bm.faces.new((L[0][N],L[0][2*N+1],L[1][2*N+1],L[1][N])); bmesh.ops.recalc_face_normals(bm,faces=bm.faces); P._add(bm,ice,Matrix())
    for y in(-.42,-.14,.14,.42): P.tube([(x,y,z+.012) for x,z in prof[2:]],.018,ic2,seg=7,sub=2)
    for s in(1,-1):
        for i in range(8): t=i/7; x=-1.1+2.1*t; P.ball((x,(W+.06)*s,H(t)*.42),(.2,.16,.1+H(t)*.5),sn,seg=16,jit=.03,js=5)
        P.tube([(.86,.7*s,.9),(.9,.74*s,1.72)],.028,wd,seg=8,sub=2); P.tube([(.9,.74*s,1.66),(.68,.78*s,1.62),(.42,.82*s,1.52)],[.13,.1,.01],red,seg=10,sub=5,flat=.14); P.ball((.905,.745*s,1.75),.045,mat('#dca22e',1),seg=10)
        for i in range(4): P.lathe((.98-.05*i,(.2+.17*i)*s-.1*s,.06),[(.09,0),(.07,.4+.12*(i%2)),(0,.72+.16*(i%2))],ic2,(0,14,0),seg=7)
    P.ball((-1.15,0,.02),(.3,.7,.07),sn,seg=20,jit=.02)
    build('tramp24',1024,preview=0,ang=46)
PORT[0]=None; THUMB[0]=None; tramp()
