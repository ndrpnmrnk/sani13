# 9.19: лица людей. Голова вылепливается из мягких форм и сплавляется в одну поверхность: скулы, нос, губы и веки — одно целое. Губы, румянец и тени написаны прямо на коже.
# Глаза лежат в прорезанных веках. Часть 'veki' — моргающие веки: стоят поднятыми, rig.js опускает их поворотом вокруг оси глаз
import bpy,bmesh,math; import lib; from lib import mat,Part,PARTS,lerp,hexc; from mathutils import Vector as V, Matrix; from mathutils.bvhtree import BVHTree
pi=math.pi; C=math.cos; S=math.sin; _n=[0]
def skin(col,light,dark,masks,scl=1.,emit=0,style='paint'):   # кожа с пятнами: masks — (центр, полуоси, цвет, сила, мягкость)
    _n[0]+=1; m=mat(col,0,emit,style,light=light,dark=dark,edge=.12,k=.3+_n[0]*1e-4); N=m.node_tree.nodes; L=m.node_tree.links; em=N[m['_em']]; col_=em.inputs[0].links[0].from_socket; geo=N.new('ShaderNodeNewGeometry')
    for c,r,cl,f,sf in masks:
        a=N.new('ShaderNodeVectorMath'); a.operation='SUBTRACT'; a.inputs[1].default_value=tuple(x*scl for x in c); b=N.new('ShaderNodeVectorMath'); b.operation='DIVIDE'; b.inputs[1].default_value=tuple(max(1e-4,x*scl) for x in r); l=N.new('ShaderNodeVectorMath'); l.operation='LENGTH'
        L.new(geo.outputs['Position'],a.inputs[0]); L.new(a.outputs[0],b.inputs[0]); L.new(b.outputs[0],l.inputs[0]); q=N.new('ShaderNodeMapRange'); q.interpolation_type='SMOOTHSTEP'; q.inputs['From Min'].default_value=1; q.inputs['From Max'].default_value=1-sf; q.inputs['To Min'].default_value=0; q.inputs['To Max'].default_value=f; L.new(l.outputs['Value'],q.inputs['Value'])
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(q.outputs[0],x.inputs[0]); L.new(col_,x.inputs[6]); x.inputs[7].default_value=(*hexc(cl),1); col_=x.outputs[2]
    L.new(col_,em.inputs[0]); return m
def lips_(H,on,zm,f,sk,w=.04,hu=.0105,hl=.0135,bow=.4,smile=.006,open_=0.,skew=0.,col='#c2384a',light='#ee8a90',dark='#7a1a2c',fu=.0036,fl=.0058,teeth=1):
    """Губы лежат вплотную на лице: край сходит на нет, середина выпуклая. Верхняя с ложбинкой, нижняя полнее; open_ — приоткрытый рот с зубами, skew — ухмылка на один бок"""
    w,hu,hl,g0=w*f,hu*f,hl*f,open_*f; e=lambda t,p,q: max(0.,1-abs(t)**p)**q; ln=lambda t: zm+smile*f*(abs(t)**1.7)*2.+skew*f*t; gp=lambda t: g0*e(t,2.2,.7); up=lambda t: ln(t)+.25*gp(t); lo=lambda t: ln(t)-.75*gp(t)
    top=lambda t: up(t)+hu*e(t,1.9,.85)*(1-bow*math.exp(-(t/.15)**2))*(1+.16*math.exp(-((abs(t)-.32)/.17)**2)); bot=lambda t: lo(t)-hl*e(t,2.3,.72)
    def patch(a,b,bu,m,n=26,k=8,o0=.0004,T=1.):
        bm=bmesh.new(); G=[]
        for i in range(n+1):
            t=-T+2*T*i/n; za,zb=a(t),b(t); G.append([bm.verts.new(on(w*t,za+(zb-za)*j/k,f*(o0+bu*(S(pi*j/k)**.75)*e(t,2.,.6)))) for j in range(k+1)])
        for i in range(n):
            for j in range(k): fc=bm.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1])); fc.smooth=True; fc.normal_update(); fc.normal.x<0 and fc.normal_flip()
        H._add(bm,m,Matrix())
    mu=mat(col,0,.02,'paint',light=light,dark=dark,edge=.1,k=.31); ml=mat(col,0,.04,'paint',light=light,dark=dark,edge=.16,k=.29)
    if g0:
        patch(up,lo,0,mat('#4a141c',light='#7a2a30',dark='#24080c'),o0=.0002); patch(lambda t: lo(t)+.42*gp(t),lo,.0006,mat('#b8484e',light='#e07a78',dark='#7a2a30'),k=4,o0=.0005,T=.78)
        if teeth: patch(up,lambda t: up(t)-.5*gp(t),.0007,mat('#f6f1e6',0,.12,light='#ffffff',dark='#d8ccb8'),k=4,o0=.0008,T=.84)
    patch(top,up,fu,mu); patch(lo,bot,fl,ml)
    if not g0: H.tube([on(w*t,ln(t),.0012*f) for t in(-1.03,-.7,-.35,0,.35,.7,1.03)],[.0008*f,.0016*f,.0018*f,.0016*f,.0018*f,.0016*f,.0008*f],mat(dark,light=dark,dark='#1e060a'),seg=6,sub=4)
    for g in(1,-1): H.tube([on(w*1.0*g,ln(g),.0006*f),on(w*1.1*g,ln(g)+.0035*f+smile*f*.35,.0002*f)],[.0016*f,.0005*f],mat(sk[2],light=sk[0],dark=sk[2]),seg=6,sub=2)
def face(H,c,r,sk,ez=None,ey=None,f=None,eye=1.,open_=.62,iris='#3f7ad0',nose='straight',ns=1.,nz=0.,jaw=1.,chin=1.,cheek=0.,lips='#b8604e',lw=1.,lf=1.,smile=.006,mouth=1,mz=0.,brow=None,bt=1.,bz=0.,bl=0.,blush='#e08a72',bk=.4,red=None,fem=0,age=0,ears=1,scl=1.,look=0.,neck=None,vox=None,hood=0.,emit=0,squint=0.,tris=5200,wh='#fbf6ec',lash='#1c1216',style='paint',painted=0,slim=0.,stub=None,shade=1.,lip=None,slant=0.,arch=0.,freck=None,extra=(),fold=1,shc=None,girl=0):
    """H — часть головы; c=(x,z) середина черепа, r — полуоси; sk=(цвет, свет, тень); ez, ey — высота и разнос глаз; f — размер черт (1 — взрослый стройный); остальное — характер лица; slim — узкие щёки и челюсть, выше скулы; stub=(цвет, сила) — тень щетины; lip — губы отдельной формы (см. lips_), slant — наклон глаз, arch — изгиб брови, freck — цвет веснушек, girl — мягкое женское лицо: круглые щёки, маленький подбородок, короткий низ лица; extra — свои пятна на коже (y, z от середины лица, ry, rz, цвет, сила)"""
    x0,z0=c; rx,ry,rz=r; f=f or (rx/.17+ry/.15+rz/.176)/3; ez=ez if ez is not None else z0-.028*f; ey=ey or .061*f; O=ez+.028*f   # O — высота середины черт: черты держатся за глаза
    col,li,dk=sk; dk='#%02x%02x%02x'%tuple(int(round(int(col[i:i+2],16)*.62+int(dk[i:i+2],16)*.38)) for i in(1,3,5)); P=lambda x,y,z:(x*f,y*f,O+z*f)
    bl_=[((x0,0,z0),(rx,ry,rz)),((x0+rx*.3,0,O-.085*f),(rx*.72,ry*(.8-.17*slim)*jaw,(.1+.006*slim)*f)),((x0+rx*.46,0,O-.14*f),(rx*.52,ry*(.6-.12*slim)*jaw,.064*f))]
    if girl: bl_=[bl_[0],((x0+rx*.26,0,O-.07*f),(rx*.76,ry*.8*jaw,.092*f)),((x0+rx*.4,0,O-.108*f*chin),(rx*.55,ry*.6*jaw,.057*f)),((x0+rx*.52,0,O-.128*f*chin),(rx*.42,ry*.42*jaw,.039*f))]+[((x0+rx*.5,ry*.42*g,O-.064*f),(rx*.37,ry*(.3+.08*cheek),(.036+.008*cheek)*f)) for g in(1,-1)]
    if slim: bl_+=[((x0+rx*.22,0,O-.052*f),(rx*.82,ry*.9,.082*f))]   # ровный переход от виска к челюсти, без отдельных скул
    if cheek and not girl: bl_+=[((x0+rx*.52,ry*.47*g,O-.078*f),(rx*.4,ry*(.36+.1*cheek),(.044+.016*cheek)*f)) for g in(1,-1)]
    def sx(y,z,bb=None): return max([a[0]+b[0]*math.sqrt(1-((y-a[1])/b[1])**2-((z-a[2])/b[2])**2) for a,b in(bb or bl_) if ((y-a[1])/b[1])**2+((z-a[2])/b[2])**2<1] or [x0+rx*.4])
    re=.0315*f*eye; ex=sx(ey,ez)-re*((.52 if not girl else .66) if not painted else .2); rl=re*(1.19 if not girl else 1.15); zm=O-(.1275 if not girl else .1035)*f+mz*f; zn=O-(.076 if not girl else .06)*f+nz*f; xn=sx(0,zn); xm=sx(0,zm); w=.045*f*lw; za=O-(.172 if not girl else .157)*f*chin
    lb=lambda t: (sx(w*t,zm)-xm*0, w*t, zm+smile*f*(t*t)*2.2-.0*f)
    Q=Part('tmp',(0,0,0)); PARTS.remove(Q); s0=mat('#808080'); B=lambda a,b,sg=26: Q.ball(a,b,s0,seg=sg); T=lambda p,q,sg=14,sb=5: Q.tube(p,q,s0,seg=sg,sub=sb)
    for a,b in bl_: B(a,b,38 if a[1]==0 else 24)
    xc=sx(0,za+.012*f); B((xc-.026*f,0,za+.008*f),(.04*f,(.05 if not fem else .036)*f*jaw,.032*f),20) if not girl else B((xc-.025*f,0,za+.006*f),(.036*f,.04*f*jaw,.026*f),20)
    for g in(1,-1):
        if not fem: T([(x0-rx*.1,ry*(.8-.1*slim)*jaw*g,O-.05*f),(x0+.0*f,ry*(.8-.16*slim)*jaw*g,O-.108*f),(x0+rx*.34,ry*(.6-.09*slim)*jaw*g,O-.152*f),(x0+rx*.66,ry*.24*g,za+.004*f)],[.03*f,(.034 if not fem else .026)*f*(1-.24*slim),(.032 if not fem else .025)*f*(1-.2*slim),.026*f])   # линия челюсти
        if ears: B((x0-rx*.05,ry*1.0*g,ez-.004*f),(.03*f,.018*f,.044*f),16)
        B((ex,ey*g,ez),(rl,rl,rl),26); T([(sx(.02*f*g,ez+.05*f)-.004*f,.018*f*g,ez+.05*f),(sx(ey*g,ez+.052*f)-.004*f,ey*g,ez+.055*f),(sx(ey*1.6*g,ez+.044*f)-.006*f,ey*1.6*g,ez+.044*f)],[.012*f,(.015 if not fem else .011)*f,.009*f],10,4)   # веко и надбровье
    if neck: T(*neck,20,2)
    if nose=='straight': T([(sx(0,O+.03*f)-.004*f,0,O+.03*f),(sx(0,O-.012*f)+.004*f,0,O-.012*f),(xn+.02*f*ns,0,zn+.022*f),(xn+.034*f*ns,0,zn),(xn+.006*f,0,zn-.016*f)],[.013*f,.0155*f,.018*f*ns,.0215*f*ns,.013*f])
    if nose=='button': T([(sx(0,O-.01*f)-.004*f,0,O-.01*f),(xn+.004*f,0,zn+.026*f),(xn+.018*f*ns,0,zn)],[.01*f,.012*f,.0165*f*ns]); B((xn+.018*f*ns,0,zn),(.0175*f*ns,.0185*f*ns,.0165*f*ns),16)
    if nose=='big': T([(sx(0,O+.02*f)-.004*f,0,O+.02*f),(xn+.012*f,0,zn+.03*f),(xn+.026*f*ns,0,zn+.004*f)],[.014*f,.02*f,.03*f*ns]); B((xn+.03*f*ns,0,zn),(.034*f*ns,.037*f*ns,.031*f*ns),20)
    if nose=='hook': T([(sx(0,O+.03*f)-.002*f,0,O+.03*f),(sx(0,O-.012*f)+.02*f,0,O-.012*f),(xn+.044*f*ns,0,zn+.018*f),(xn+.046*f*ns,0,zn-.006*f),(xn+.012*f,0,zn-.02*f)],[.013*f,.0165*f,.018*f*ns,.0175*f*ns,.011*f])
    if nose!='button': [B((xn+.012*f*ns,(.022 if nose!='big' else .033)*f*g*ns,zn-.004*f),((.021 if nose!='big' else .026)*f*ns,(.0145 if nose!='big' else .02)*f*ns,.0135*f*ns),14) for g in(1,-1)]
    if mouth and not painted and not lip:
        up=[lb(t) for t in(-1,-.5,-.12,.12,.5,1)]; T([(x-.0035*f,y,z+(.0055+.0025*(abs(y)<w*.6))*f*lf) for x,y,z in up],[.004*f,.0085*f*lf,.0088*f*lf,.0088*f*lf,.0085*f*lf,.004*f],10,4); T([(x-.002*f,y,z-.0085*f*lf) for x,y,z in(lb(-.8),lb(-.35),lb(.35),lb(.8))],[.004*f,.0105*f*lf,.0105*f*lf,.004*f],10,4)
    me=bpy.data.meshes.new('t'); Q.bm.to_mesh(me); Q.bm.free(); ob=bpy.data.objects.new('t',me); sc=bpy.context.scene.collection.objects; sc.link(ob); v=vox or .0054*f; a=ob.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=v; b=ob.modifiers.new('s','SMOOTH'); b.iterations=(5 if not fem else 11) if not girl else 16; b.factor=.5
    ev=lambda o: bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); m1=ev(ob); k=min(1,tris/max(1,sum(len(p.vertices)-2 for p in m1.polygons))); d=ob.modifiers.new('d','DECIMATE'); d.ratio=k
    if not painted:   # прорезь глаз: миндалина, наружный угол чуть выше
        ct=Part('tmp2',(0,0,0)); PARTS.remove(ct)
        for g in(1,-1): ct.ball((ex+re*1.0,ey*g,ez+re*.02),(re*1.05,re*1.04,re*open_),s0,rot=(g*(4+4*fem+slant),0,0),seg=30)
        mc=bpy.data.meshes.new('c'); ct.bm.to_mesh(mc); ct.bm.free(); oc=bpy.data.objects.new('c',mc); sc.link(oc); bo=ob.modifiers.new('b','BOOLEAN'); bo.operation='DIFFERENCE'; bo.object=oc; bo.solver='EXACT'
    m2=ev(ob); bm=bmesh.new(); bm.from_mesh(m1); bv=BVHTree.FromBMesh(bm); bm.free()
    def on(y,z,o=0.):
        h=bv.ray_cast(V((x0+rx*3,y,z)),V((-1,0,0))); return ((h[0].x if h[0] else sx(y,z))+o,y,z)
    lpc=[on(*lb(t)[1:]) for t in(-.55,.55)]; M=[]
    if bk: M+=[(on(ry*(.56 if not girl else .53)*g,O-(.082 if not girl else .068)*f),(.05*f,(.046 if not girl else .04)*f,(.034 if not girl else .03)*f),blush,bk,.95) for g in(1,-1)]
    if red: M+=[(on(0,zn),(.06*f,.05*f*ns,.045*f*ns),red,.75,.8)]
    M+=[((ex+re*.6,ey*g,ez),(re*1.6,re*1.7,re*1.35),'#%02x%02x%02x'%tuple(int(int(dk[i:i+2],16)*(.82 if not fem else .9)) for i in(1,3,5)) if not shc else shc,.55*shade,.8) for g in(1,-1)]; M+=[((on(y*f,O+z*f)[0],y*f,O+z*f),(.05*f,a*f,b_*f),cc,fo,.8) for y,z,a,b_,cc,fo in extra]
    if stub: M+=[((x0+rx*.4,0,O-.172*f),(rx*1.05,ry*1.1,.056*f),stub[0],stub[1],.6)]+[((x0+rx*.12,ry*.8*g,O-.1*f),(.06*f,.04*f,.078*f),stub[0],stub[1]*.85,.7) for g in(1,-1)]+[((xm+.004*f,0,O-.106*f),(.03*f,.05*f,.0145*f),stub[0],stub[1]*.9,.6)]
    if mouth and not painted and not lip: M+=[((q[0]-.002*f,q[1],q[2]+.0065*f*lf),(.02*f,w*.62,.0092*f*lf),lips,.92 if fem else .7,.45) for q in lpc]+[((on(0,zm)[0],0,zm-.0095*f*lf),(.022*f,w*.74,.0112*f*lf),lips,.92 if fem else .7,.45)]
    if age: M+=[((on(ey*g,ez-.036*f)[0],ey*g,ez-.036*f),(.02*f,.034*f,.006*f),dk,.8,.9) for g in(1,-1)]
    bm=bmesh.new(); bm.from_mesh(m2); [setattr(fc,'smooth',True) for fc in bm.faces]; H._add(bm,skin(col,li,dk,M,scl,emit,style),Matrix())
    for o in(ob,)+(() if painted else(oc,)): bpy.data.objects.remove(o)
    W=mat(wh,0,.1,light='#ffffff',dark='#b8aa98'); I=mat(iris,0,.08); PU=mat('#0d0a10',.1,light='#3a3444',dark='#050308'); GL=mat('#ffffff',0,.7); LS=mat(lash,0,0,light='#4a3840',dark='#080406'); dl=mat(dk,light=col,dark=dk)
    cap=lambda e,a,m,o,dy,dz: H.lathe(e,[(re*o*S(a*i/7),re*o*C(a*i/7)) for i in range(7,-1,-1)],m,(0,90-dz,dy),seg=26)
    for g in(1,-1):
        e=(ex,ey*g,ez); dy=math.degrees(-.06*g+look)
        if painted: H.ball(e,(re*.5,re*.8,re*1.1),PU,seg=20); H.ball((e[0]+re*.42,e[1]+re*.2,e[2]+re*.42),(re*.14,re*.22,re*.24),GL,seg=9)
        else:
            H.ball(e,re,W,seg=26); cap(e,(.62 if not fem else .68) if not girl else .84,I,1.012,dy,-1); cap(e,(.33 if not fem else .37) if not girl else .46,PU,1.022,dy,-1); H.lathe(e,[(re*1.03*S((.15+.05*girl)*i/4),re*1.03*C((.15+.05*girl)*i/4)) for i in range(4,-1,-1)],GL,(0,90-24,dy+15),seg=12)
        # ресницы по верхнему краю прорези, тонкая складка по нижнему
        if not painted:
            R_=lambda y,z,o=1.0: ex+math.sqrt(max(0,(rl*o)**2-y*y-z*z)); tl=S(math.radians(4+4*fem+slant)); ar=lambda t,s,o,k=1.: (R_(re*1.0*t,re*(open_*s*math.sqrt(max(0,1-t*t))+tl*t),o),ey*g+re*1.0*t*g,ez+re*(open_*s*k*math.sqrt(max(0,1-t*t))+tl*t+.02)); T_=[-1,-.82,-.5,0,.5,.82,1]
            H.tube([ar(t,1,1.005) for t in T_]+([(ex+re*.62,(ey+re*1.26)*g,ez+re*.34)] if fem else []),[re*q*(1.35 if fem else 1) for q in(.02,.06,.09,.1,.09,.07,.035)]+([re*.02] if fem else []),LS,seg=8,sub=4); fold and H.tube([ar(t,-1,1.0) for t in T_],[re*q for q in(.02,.035,.045,.05,.045,.035,.02)],dl,seg=6,sub=3)
            if fem: [H.tube([(R_(re*t,re*open_*.5,1.0),(ey+re*t)*g,ez+re*(open_*math.sqrt(1-t*t)+tl*t)),(R_(re*t,re*open_*.5,1.0)+re*.1,(ey+re*(t+.22))*g,ez+re*(open_*math.sqrt(1-t*t)+tl*t+.26))],[re*.05,re*.008],LS,seg=5,sub=2) for t in(.45,.68,.86)]
        if brow:
            bm_=brow if not isinstance(brow,str) else mat(brow,0,0,'fur'); zb=ez+(.052+.012*bz)*f; y1,y2,y3,y4=.02*f+.0*f,ey*.95,ey*1.45,ey*1.85; tk=(.0095 if not fem else .0055)*f*bt; H.tube([on(y1*g,zb-.008*f*bl-.002*f,-.001*f),on(y2*g,zb+(.009+.006*arch)*f,-.001*f),on(y3*g,zb+(.0095+.011*arch)*f+.004*f*bl,-.001*f),on(min(y4,ry*.86)*g,zb-.004*f+.004*f*bl,-.003*f)],[tk*.8,tk*1.2,tk*1.0,tk*.3],bm_,seg=9,sub=5,jit=.0012*f,js=24)
    if lip and mouth: lips_(H,on,zm,f,(col,li,dk),**lip)
    if freck:   # веснушки мельче точки текстуры, поэтому цвет берут с образца, спрятанного внутри головы (soft29.mjs)
        m_=mat(freck,light=freck,dark=freck); bm=bmesh.new(); q=.011*f; bm.faces.new([bm.verts.new((x0,a*q,z0+b_*q)) for a,b_ in((-1,-1),(1,-1),(1,1),(-1,1))]); H._add(bm,m_,Matrix())
        for g in(1,-1):
            for i in range(13):
                a=i*2.399+g; q=math.sqrt((i+.6)/13); y=g*ey*.98+C(a)*q*.034*f; z=O-(.066 if not girl else .058)*f+S(a)*q*.015*f; r_=(.0017+.0011*((i*7)%5)/4)*f; bm=bmesh.new(); vs=[bm.verts.new(on(y+C(j*pi/3.5)*r_,z+S(j*pi/3.5)*r_*.85,.0005*f)) for j in range(7)]; fc=bm.faces.new(vs); fc.normal_update(); fc.normal.x<0 and fc.normal_flip(); H._add(bm,m_,Matrix())
    if mouth and not painted and not lip: q=[lb(t) for t in(-1.04,-.6,0,.6,1.04)]; H.tube([on(y,z+.0004*f,.0002*f) for x,y,z in q],[.0012*f,.0021*f,.0024*f,.0021*f,.0012*f],mat('#6a2f28' if fem else '#5a2c24',light='#8a4a3e',dark='#2c100c'),seg=6,sub=5)
    if not painted:   # моргающие веки: сомкнуты при нуле, здесь подняты
        K=Part('veki',(ex,0,ez)); up=math.radians(96)
        for g in(1,-1):
            bm=bmesh.new(); G=[]; q=re*1.085
            for i in range(9):
                el=math.radians(-40+13.75*i)+up; row=[]
                for j in range(13): az=math.radians(-82+164*j/12); d=V((C(az),S(az),0)); p=V((d.x*q,d.y*q,0)); p=V((p.x*C(el),p.y,p.x*S(el))); row.append(bm.verts.new((ex+p.x,ey*g+p.y,ez+p.z)))
                G.append(row)
            for i in range(8):
                for j in range(12): bm.faces.new((G[i][j],G[i][j+1],G[i+1][j+1],G[i+1][j]))
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces); c_=sum((fc.normal.dot(fc.calc_center_median()-V((ex,ey*g,ez))) for fc in bm.faces)); c_<0 and bmesh.ops.reverse_faces(bm,faces=bm.faces); K._add(bm,mat(col,light=li,dark=dk,edge=.1,k=.31),Matrix()); e0=math.radians(-40)+up; K.tube([(ex+q*1.01*C(math.radians(a))*C(e0),ey*g+q*1.01*S(math.radians(a)),ez+q*1.01*C(math.radians(a))*S(e0)) for a in range(-80,81,20)],re*.07,LS,seg=6,sub=2)
    return on
