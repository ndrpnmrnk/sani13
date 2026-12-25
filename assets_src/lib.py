import bpy, bmesh, math, os, sys, random, time
from mathutils import Vector, Matrix, Euler, noise
OUT=os.environ.get('SANI_OUT') or os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets')   # SANI_OUT: собрать в стороне, не трогая файлы игры
PREV=os.path.join(os.path.dirname(os.path.abspath(__file__)),'preview')
os.makedirs(OUT,exist_ok=True); os.makedirs(PREV,exist_ok=True)
def hexc(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
def lerp(a,b,t): return tuple(a[i]*(1-t)+b[i]*t for i in range(3))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=12
    s.cycles.use_denoising=False; s.cycles.max_bounces=0; s.view_settings.view_transform='Standard'
    s.render.threads_mode='AUTO'; MATS.clear(); random.seed(7)
MATS={}
RC={}
EXTRA={}; TRES=[200]
TEXONLY=[0]
PORT=[None]
THUMB=[None]
Q=[88]
CALM=[1.0]
PACK=[0]   # доля текстуры между островками: нужна моделям с тысячами мелких деталей
HD=[1]   # чистая краска, волокна дерева, плетение ткани, царапины металла
def mat(col,metal=0,emit=0,style='paint',edge=.55,dark=None,light=None,k=1.0):
    if col in RC: col,light=(RC[col],None) if isinstance(RC[col],str) else RC[col]; dark=None
    key=(col,metal,emit,style,edge,dark,light,k)
    if key in MATS: return MATS[key]
    m=bpy.data.materials.new('m%d'%len(MATS)); MATS[key]=m
    if m.node_tree is None: m.use_nodes=True
    nt=m.node_tree; N=nt.nodes; L=nt.links; N.clear()
    base=hexc(col)
    dk=hexc(dark) if dark else lerp(tuple(x*.34 for x in base),(.022,.02,.055),.30)
    lt=hexc(light) if light else lerp(tuple(min(1,x*1.55+.012) for x in base),(1,.86,.62),.10)
    def n(t,**kw):
        o=N.new(t)
        for a,b in kw.items():
            if a=='inp':
                for i,v in b.items(): o.inputs[i].default_value=v
            else: setattr(o,a,b)
        return o
    geo=n('ShaderNodeNewGeometry')
    mp=n('ShaderNodeMapping'); L.new(geo.outputs['Position'],mp.inputs['Vector'])
    st={'paint':(1,1,.55),'fur':(5,5,1.1),'wood':(1.2,9,9),'cloth':(1.4,1.4,.5),'rust':(1.6,1.6,1.6),'flesh':(2.4,2.4,2.4),'cookie':(3,3,3),'snow':(1,1,1),'brick':(1,1,1)}[style]
    mp.inputs['Scale'].default_value=tuple(x*k for x in st)
    ns=n('ShaderNodeTexNoise',inp={'Scale':5.5,'Detail':3.0,'Distortion':1.6}); L.new(mp.outputs[0],ns.inputs['Vector'])
    nf=n('ShaderNodeTexNoise',inp={'Scale':26.,'Detail':2.0,'Distortion':.6}); L.new(mp.outputs[0],nf.inputs['Vector'])
    sep=n('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],sep.inputs[0])
    def math_(op,a,b=None,c=None,clamp=False):
        o=n('ShaderNodeMath',operation=op,use_clamp=clamp)
        for i,v in enumerate((a,b,c)):
            if v is None: continue
            if isinstance(v,(int,float)): o.inputs[i].default_value=v
            else: L.new(v,o.inputs[i])
        return o.outputs[0]
    # shade: upward normals lighter, stepped brush noise
    up=math_('MULTIPLY_ADD',sep.outputs[2],.27,.36)
    amp={'fur':1.1,'rust':1.35 if HD[0] else 1.9,'cookie':1.0,'snow':.55,'flesh':1.8,'wood':1.35}.get(style,.95)
    b1=math_('MULTIPLY',math_('SUBTRACT',ns.outputs[0],.5),amp*(.42 if HD[0] else 1))
    b2=math_('MULTIPLY',math_('SUBTRACT',nf.outputs[0],.5),amp*(.34 if HD[0] else .55)*CALM[0])
    sh=math_('ADD',math_('ADD',up,b1),b2)
    if HD[0]:
        def tex(sc,k_,dist=0,det=2.):
            q=n('ShaderNodeMapping'); q.inputs['Scale'].default_value=sc; L.new(geo.outputs['Position'],q.inputs['Vector']); t=n('ShaderNodeTexNoise',inp={'Scale':k_,'Detail':det,'Distortion':dist}); L.new(q.outputs[0],t.inputs['Vector']); return t.outputs[0]
        if style=='wood':   # волокна вдоль доски и редкие сучки
            wv=n('ShaderNodeTexWave',wave_type='BANDS',bands_direction='Z',inp={'Scale':2.6/ max(k,.4),'Distortion':5.5,'Detail':3.,'Detail Scale':1.6}); q=n('ShaderNodeMapping'); q.inputs['Scale'].default_value=(.35,1.6,1.6); L.new(geo.outputs['Position'],q.inputs['Vector']); L.new(q.outputs[0],wv.inputs['Vector']); sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',wv.outputs[1],.5),.24)); sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',tex((.6,14,14),9.),.5),.42))
        elif style=='cloth': sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',tex((1,1,1),110.,0,1.),.5),.34))
        elif style in('fur','snow'): sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',tex((1,1,1),70. if style=='fur' else 46.,.3),.5),.5 if style=='fur' else .3))
        elif metal: sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',tex((1.2,1.2,16),11.),.5),.38))
        else: sh=math_('ADD',sh,math_('MULTIPLY',math_('SUBTRACT',tex((1,1,1),60.),.5),.16))
    sh=math_('MULTIPLY_ADD',sh,1.,0.,clamp=True)
    ramp=n('ShaderNodeValToRGB'); r=ramp.color_ramp; r.interpolation='EASE'
    r.elements[0].position=.16; r.elements[0].color=(*dk,1)
    r.elements[1].position=.86; r.elements[1].color=(*lt,1)
    e=r.elements.new(.40); e.color=(*lerp(dk,base,.78),1)
    e=r.elements.new(.60); e.color=(*base,1)
    L.new(sh,ramp.inputs[0]); colr=ramp.outputs[0]
    def mix(a,b,f,mode='MIX'):
        o=n('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        if isinstance(f,(int,float)): o.inputs[0].default_value=f
        else: L.new(f,o.inputs[0])
        for i,v in ((6,a),(7,b)):
            if isinstance(v,tuple): o.inputs[i].default_value=(*v,1)
            else: L.new(v,o.inputs[i])
        return o.outputs[2]
    if style=='rust':
        rr=n('ShaderNodeTexNoise',inp={'Scale':3.2,'Detail':5.0}); L.new(geo.outputs['Position'],rr.inputs['Vector'])
        f=math_('MULTIPLY',math_('SUBTRACT',rr.outputs[0],.54),7.,clamp=True)
        colr=mix(colr,hexc('#6b2f16'),math_('MULTIPLY',f,.8))
    if style=='flesh':
        v=n('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',inp={'Scale':9.}); L.new(geo.outputs['Position'],v.inputs['Vector'])
        colr=mix(hexc('#3a0308'),colr,math_('MULTIPLY',v.outputs[0],6.,clamp=True))
    if style=='cookie':
        v=n('ShaderNodeTexVoronoi',inp={'Scale':22.}); L.new(geo.outputs['Position'],v.inputs['Vector'])
        colr=mix(dk,colr,math_('MULTIPLY',v.outputs[0],5.5,clamp=True))
    if style=='brick':
        # bricks in (x+y, z)
        s2=n('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Position'],s2.inputs[0])
        c2=n('ShaderNodeCombineXYZ'); L.new(math_('ADD',s2.outputs[0],s2.outputs[1]),c2.inputs[0]); L.new(s2.outputs[2],c2.inputs[1])
        bt=n('ShaderNodeTexBrick',inp={'Scale':1.0,'Brick Width':.86,'Row Height':.36,'Mortar Size':.03,'Color1':(1,1,1,1),'Color2':(.72,.72,.72,1),'Mortar':(.45,.45,.5,1)}); L.new(c2.outputs[0],bt.inputs['Vector'])
        colr=mix(colr,bt.outputs[0],.85,'MULTIPLY')
    ao=n('ShaderNodeAmbientOcclusion',samples=6,only_local=True,inp={'Distance':.42})
    a=math_('POWER',ao.outputs['AO'],1.5)
    colr=mix(lerp(dk,(.012,.01,.03),.65),colr,math_('MULTIPLY_ADD',a,.9,.1,clamp=True))
    bv=n('ShaderNodeBevel',samples=4,inp={'Radius':.02 if HD[0] else .028}); dp=n('ShaderNodeVectorMath',operation='DOT_PRODUCT')
    L.new(bv.outputs[0],dp.inputs[0]); L.new(geo.outputs['Normal'],dp.inputs[1])
    ed=math_('MULTIPLY',math_('SUBTRACT',1.,dp.outputs['Value']),9.,clamp=True)
    ed=math_('MULTIPLY',math_('MULTIPLY',ed,math_('MULTIPLY_ADD',nf.outputs[0],1.3,.1)),edge*(1.3 if metal else 1),clamp=True)
    ed=math_('MULTIPLY',ed,a)
    hi=lerp(tuple(min(1,x*2.4+.05) for x in base),(1,.9,.7),.25)
    colr=mix(colr,hi,ed)
    if emit: colr=mix(base,lt,math_('MULTIPLY',nf.outputs[0],.7))
    em=n('ShaderNodeEmission'); L.new(colr,em.inputs[0])
    msk=n('ShaderNodeEmission'); msk.inputs[0].default_value=(metal,emit,{'fur':.2,'snow':.5,'flesh':.9}.get(style,.35),1)
    out=n('ShaderNodeOutputMaterial'); L.new(em.outputs[0],out.inputs[0])
    n('ShaderNodeTexImage',name='BK'); m['_em']=em.name; m['_mk']=msk.name; m['_out']=out.name
    return m
PARTS=[]
class Part:
    def __init__(s,name,pivot=(0,0,0),parent=None):
        s.name=name; s.piv=Vector(pivot); s.bm=bmesh.new(); s.mats=[]; s.parent=parent; PARTS.append(s)
    def _mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def _add(s,bm,m,M,jit=0,js=3):
        mi=s._mi(m)
        for f in bm.faces: f.material_index=mi
        bmesh.ops.transform(bm,matrix=M,verts=bm.verts)
        if jit:
            for v in bm.verts:
                q=v.co*js; v.co+=Vector((noise.noise(q),noise.noise(q+Vector((9,3,1))),noise.noise(q+Vector((2,7,5)))))*jit
        me=bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); n0=len(s.bm.faces)
        s.bm.from_mesh(me); s.bm.faces.ensure_lookup_table()
        for f in s.bm.faces[n0:]: f.material_index=mi
        bpy.data.meshes.remove(me); return s
    @staticmethod
    def M(loc,rot=(0,0,0),sc=(1,1,1)):
        return Matrix.LocRotScale(Vector(loc),Euler([math.radians(a) for a in rot]),Vector(sc))
    def ball(s,loc,sc,m,rot=(0,0,0),seg=18,jit=0,js=3):
        if isinstance(sc,(int,float)): sc=(sc,)*3
        bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=seg,v_segments=max(6,int(seg*.62)),radius=1)
        return s._add(bm,m,s.M(loc,rot,sc),jit,js)
    def box(s,loc,size,m,rot=(0,0,0),bev=.03,seg=2,taper=1,jit=0,js=3):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
        for v in bm.verts:
            t=taper if v.co.z>0 else 1
            v.co=Vector((v.co.x*size[0]*t,v.co.y*size[1]*t,v.co.z*size[2]))
        b=min(bev,min(size)*.45)
        if b>0: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=b,segments=seg,affect='EDGES',profile=.6)
        return s._add(bm,m,s.M(loc,rot),jit,js)
    def cyl(s,loc,r,h,m,rot=(0,0,0),r2=None,seg=18,bev=.02,jit=0,js=3):
        r2=r if r2 is None else r2
        b=min(bev,h*.45,max(r,r2)*.45); pr=[(0,-h/2),(r-b if r>b else r,-h/2),(r,-h/2+b),(r2,h/2-b),(max(r2-b,0),h/2),(0,h/2)]
        return s.lathe(loc,pr,m,rot,seg,jit,js)
    def lathe(s,loc,prof,m,rot=(0,0,0),seg=18,jit=0,js=3,sc=(1,1,1)):
        bm=bmesh.new(); rings=[]
        for r,z in prof:
            if r<=1e-5: rings.append([bm.verts.new((0,0,z))])
            else: rings.append([bm.verts.new((r*math.cos(2*math.pi*i/seg),r*math.sin(2*math.pi*i/seg),z)) for i in range(seg)])
        for a,b in zip(rings,rings[1:]):
            for i in range(seg):
                j=(i+1)%seg
                q=[a[i%len(a)],a[j%len(a)],b[j%len(b)],b[i%len(b)]]; u=[]
                for v in q:
                    if v not in u: u.append(v)
                if len(u)>2:
                    try: bm.faces.new(u)
                    except ValueError: pass
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        return s._add(bm,m,s.M(loc,rot,sc),jit,js)
    def torus(s,loc,R,r,m,rot=(0,0,0),seg=22,s2=8,sc=(1,1,1),jit=0,js=3,arc=1):
        bm=bmesh.new(); n=int(seg*arc)+(0 if arc==1 else 1); g=[]
        for i in range(n):
            a=2*math.pi*arc*i/(n if arc==1 else n-1)
            g.append([bm.verts.new(((R+r*math.cos(t))*math.cos(a),(R+r*math.cos(t))*math.sin(a),r*math.sin(t))) for t in [2*math.pi*j/s2 for j in range(s2)]])
        for i in range(n if arc==1 else n-1):
            for j in range(s2): bm.faces.new((g[i][j],g[(i+1)%n][j],g[(i+1)%n][(j+1)%s2],g[i][(j+1)%s2]))
        if arc!=1: bm.faces.new(g[0]); bm.faces.new(g[-1])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        return s._add(bm,m,s.M(loc,rot,sc),jit,js)
    def tube(s,pts,rad,m,seg=9,sub=5,jit=0,js=3,flat=1):
        P=[Vector(p) for p in pts]; R=rad if isinstance(rad,(list,tuple)) else [rad]*len(P)
        C=[];Q=[]
        for i in range(len(P)-1):
            a,b,c,d=P[max(i-1,0)],P[i],P[i+1],P[min(i+2,len(P)-1)]
            for k in range(sub+(1 if i==len(P)-2 else 0)):
                t=k/sub; C.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)); Q.append(R[i]*(1-t)+R[i+1]*t)
        bm=bmesh.new(); rings=[]; up=Vector((0,0,1))
        for i,c in enumerate(C):
            d=(C[min(i+1,len(C)-1)]-C[max(i-1,0)]).normalized()
            x=d.cross(up)
            if x.length<.05: x=d.cross(Vector((0,1,0)))
            x.normalize(); y=x.cross(d).normalized(); up=y if i else up
            rings.append([bm.verts.new(c+(x*math.cos(t)+y*math.sin(t)*flat)*max(Q[i],.002)) for t in [2*math.pi*j/seg for j in range(seg)]])
        for a,b in zip(rings,rings[1:]):
            for j in range(seg): bm.faces.new((a[j],a[(j+1)%seg],b[(j+1)%seg],b[j]))
        bm.faces.new(rings[0]); bm.faces.new(rings[-1])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        return s._add(bm,m,Matrix(),jit,js)
    def plate(s,outline,z,h,m,loc=(0,0,0),rot=(0,0,0),bev=.02):
        bm=bmesh.new(); vs=[bm.verts.new((x,y,z)) for x,y in outline]; f=bm.faces.new(vs)
        r=bmesh.ops.extrude_face_region(bm,geom=[f]); bmesh.ops.translate(bm,vec=(0,0,h),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        if bev: bmesh.ops.bevel(bm,geom=[e for e in bm.edges],offset=bev,segments=2,affect='EDGES')
        bmesh.ops.triangulate(bm,faces=[f for f in bm.faces if len(f.verts)>4])
        return s._add(bm,m,s.M(loc,rot))
    def tufts(s,loc,R,m,n=14,r=.09,sc=(1,1,1),jit=.03,z=.6,rows=1,js=9):   # сплошной пушистый валик с завитками
        for w in range(rows):
            N=max(20,n*4); K=9; bm=bmesh.new(); g=[]; ph=w*1.7
            for i in range(N):
                a=2*math.pi*i/N; q=[]
                for j in range(K):
                    t=2*math.pi*j/K; f=1+.3*math.sin(n*a+1.6*math.sin(t)+ph)+.16*math.sin(n*.5*a-2*t+ph*2); rr=r*.86*f
                    q.append(bm.verts.new(((R+rr*math.cos(t))*math.cos(a),(R+rr*math.cos(t))*math.sin(a),rr*math.sin(t)*max(z,.85)+.12*r*math.sin(n*.5*a+ph))))
                g.append(q)
            for i in range(N):
                for j in range(K): bm.faces.new((g[i][j],g[(i+1)%N][j],g[(i+1)%N][(j+1)%K],g[i][(j+1)%K]))
            bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
            s._add(bm,m,s.M((loc[0],loc[1],loc[2]-w*r*.9),(0,0,0),sc),r*.12,14)
        return s
    def stump(s,loc,r,rot=(0,0,0)):
        s.cyl(loc,r,.05,mat('#b3121d',0,0,'flesh'),rot,bev=.015,seg=14,jit=.012,js=12)
        M=s.M(loc,rot); 
        s.ball(M@Vector((0,0,.035)),r*.38,mat('#efe0bd'),seg=9); return s
def text(P,s,loc,size,m,rot=(90,0,0),h=.04):   # буквы из шрифта, лицом в -y
    c=bpy.data.curves.new('t','FONT'); c.body=s; c.size=size; c.extrude=h/2; c.resolution_u=2; c.align_x='CENTER'; c.align_y='CENTER'; c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',check_existing=True)
    o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bm=bmesh.new(); bm.from_mesh(me); P._add(bm,m,P.M(loc,rot)); bpy.data.objects.remove(o)
PO=bool(os.environ.get('SANI_PORT'))   # SANI_PORT=1: только портреты p_*.webp, без моделей
def build(name,res=512,scale=1.0,preview=True,ang=38,dec=0):
    if PO and not PORT[0]: [q.bm.free() for q in PARTS]; PARTS.clear(); return
    if name.split('__')[0] in EXTRA: EXTRA[name.split('__')[0]]({p.name:p for p in PARTS})
    t0=time.time(); objs=[]; sc=bpy.context.scene
    for p in PARTS:
        me=bpy.data.meshes.new(p.name); p.bm.to_mesh(me); p.bm.free()
        for m in p.mats: me.materials.append(m)
        me.transform(Matrix.Scale(scale,4)@Matrix.Translation(-p.piv))
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.set_sharp_from_angle(angle=math.radians(ang)); me.update()
        o=bpy.data.objects.new(p.name,me); o.location=p.piv*scale; sc.collection.objects.link(o); objs.append(o)
    PARTS.clear()
    if dec:
        for o in objs:
            bpy.context.view_layer.objects.active=o; md=o.modifiers.new('d','DECIMATE'); md.ratio=dec; bpy.ops.object.modifier_apply(modifier='d')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.003,area_weight=0,scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.004,rotate=True) if not PACK[0] else bpy.ops.uv.pack_islands(margin=PACK[0],rotate=True,margin_method='FRACTION')
    bpy.ops.object.mode_set(mode='OBJECT')
    mg=max(6,res//96); sc.render.bake.margin=mg
    for kind,rs,smp in ((('c',max(512,res//2),8),) if PO else (('c',res,12),('m',max(128,res//2),1))):
        img=bpy.data.images.new(name+kind,rs,rs,alpha=bool(PACK[0]))
        if kind=='m': img.colorspace_settings.name='Non-Color'
        for m in MATS.values():
            nt=m.node_tree; b=nt.nodes['BK']; b.image=img; nt.nodes.active=b
            nt.links.new(nt.nodes[m['_em' if kind=='c' else '_mk']].outputs[0],nt.nodes[m['_out']].inputs[0])
        sc.cycles.samples=smp
        bpy.ops.object.bake(type='EMIT',use_clear=True,margin=0 if PACK[0] else mg); PACK[0] and spread(img,rs,mg)
        img.filepath_raw=os.path.join(OUT,f'{name}_{kind}.webp'); img.file_format='WEBP'; 
        sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.quality=90; img.save(quality=Q[0])
        if kind=='c': cimg=img
    if PO: portrait(name,objs,cimg); print(f'[p_{name}] {time.time()-t0:.1f}s',flush=True); [bpy.data.objects.remove(o) for o in objs]; return
    tris=sum(len(p.vertices)-2 for o in objs for p in o.data.polygons)
    if not TEXONLY[0]: bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,name+'.glb'),export_format='GLB',use_selection=True,export_materials='NONE',export_yup=True,export_apply=True,export_animations=False)
    if THUMB[0]: thumbs(objs,cimg)
    if PORT[0]: portrait(name,objs,cimg)
    if preview and not TEXONLY[0]: render(name,objs,cimg)
    print(f'[{name}] parts={len(objs)} tris={tris} {time.time()-t0:.1f}s',flush=True)
def spread(img,n,mg):   # края островков расползаются в пустоту сами: поля одной детали не залезают на другую
    import numpy as np; from scipy import ndimage as nd
    a=np.empty(n*n*4,np.float32); img.pixels.foreach_get(a); a=a.reshape(n,n,4); m=a[...,3]>.5; d,ix=nd.distance_transform_edt(~m,return_indices=True); a[...,:3]=np.where((d<=mg)[...,None],a[ix[0],ix[1],:3],a[...,:3]); a[...,3]=1; img.pixels.foreach_set(a.ravel()); img.update()
def render(name,objs,img):
    sc=bpy.context.scene; m=bpy.data.materials.new('pv')
    if m.node_tree is None: m.use_nodes=True
    N=m.node_tree.nodes; N.clear(); t=N.new('ShaderNodeTexImage'); t.image=img; d=N.new('ShaderNodeBsdfDiffuse'); e=N.new('ShaderNodeEmission'); a=N.new('ShaderNodeAddShader'); o=N.new('ShaderNodeOutputMaterial')
    e.inputs[1].default_value=.35; L=m.node_tree.links
    L.new(t.outputs[0],d.inputs[0]); L.new(t.outputs[0],e.inputs[0]); L.new(d.outputs[0],a.inputs[0]); L.new(e.outputs[0],a.inputs[1]); L.new(a.outputs[0],o.inputs[0])
    lo=Vector((1e9,)*3); hi=-lo
    for ob in objs:
        ob.data.materials.clear(); ob.data.materials.append(m)
        for p in ob.data.polygons: p.material_index=0
        for v in ob.data.vertices:
            w=v.co+ob.location; lo=Vector(map(min,lo,w)); hi=Vector(map(max,hi,w))
    c=(lo+hi)/2; R=max((hi-lo).length*.5,.2)
    w=bpy.data.worlds.new('w'); sc.world=w; 
    if w.node_tree is None: w.use_nodes=True
    bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.10,.12,.2,1)
    lt=bpy.data.lights.new('l','SUN'); lt.energy=4; lt.angle=.1; lo_=bpy.data.objects.new('l',lt); lo_.rotation_euler=(.7,.5,.3); sc.collection.objects.link(lo_)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=R*2.1; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
    sc.render.resolution_x=sc.render.resolution_y=640; sc.cycles.samples=12; sc.render.image_settings.file_format='PNG'
    for i,dr in enumerate((Vector((0,0,1)),Vector((1,-.9,.75)).normalized())):
        co.location=c+dr*R*4; co.rotation_euler=dr.to_track_quat('Z','Y').to_euler() if i else (0,0,0); cam.clip_end=R*20
        sc.render.filepath=os.path.join(PREV,f'{name}_{i}.png'); bpy.ops.render.render(write_still=True)

def portrait(name,objs,img):
    sc=bpy.context.scene; cfg=PORT[0]; m=bpy.data.materials.new('pt')
    if m.node_tree is None: m.use_nodes=True
    N=m.node_tree.nodes; N.clear(); L=m.node_tree.links; t=N.new('ShaderNodeTexImage'); t.image=img; b=N.new('ShaderNodeBsdfPrincipled'); o=N.new('ShaderNodeOutputMaterial'); b.inputs['Roughness'].default_value=.55; L.new(t.outputs[0],b.inputs['Base Color']); L.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.16; L.new(b.outputs[0],o.inputs[0])
    keep=[ob.data.materials[:] for ob in objs]
    for ob in objs:
        ob.data.materials.clear(); ob.data.materials.append(m)
        for p in ob.data.polygons: p.material_index=0
    ex=[]
    def light(loc,e,c,s=2):
        l=bpy.data.lights.new('pl','AREA'); l.energy=e; l.color=c; l.size=s; q=bpy.data.objects.new('pl',l); q.location=loc; q.rotation_euler=(Vector(cfg['at'])-Vector(loc)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(q); ex.append(q)
    S=cfg.get('S',1); at=Vector(cfg['at']); light(at+Vector((3,-2.2,2.4))*S,260*S*S,(1,.78,.52)); light(at+Vector((-2.4,2.6,2.0))*S,330*S*S,cfg['rim']); light(at+Vector((-1.6,-3,.6))*S,160*S*S,cfg['rim'])
    w=bpy.data.worlds.new('pw'); sc.world=w
    if w.node_tree is None: w.use_nodes=True
    bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.10,.12,.24,1); bg.inputs[1].default_value=.7
    cam=bpy.data.cameras.new('pc'); cam.lens=70; co=bpy.data.objects.new('pc',cam); sc.collection.objects.link(co); co.location=cfg['from']; co.rotation_euler=(at-Vector(cfg['from'])).to_track_quat('-Z','Y').to_euler(); sc.camera=co; ex.append(co)
    sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=360; sc.cycles.samples=40; sc.cycles.max_bounces=2; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.quality=88
    sc.render.filepath=os.path.join(OUT,'p_'+name+'.webp'); bpy.ops.render.render(write_still=True)
    for q in ex: bpy.data.objects.remove(q)
    sc.render.film_transparent=False; sc.cycles.max_bounces=0; sc.render.image_settings.color_mode='RGB'

def thumbs(objs,img):   # картинки вещей для меню: сама модель на прозрачном фоне
    sc=bpy.context.scene; m=bpy.data.materials.new('th')
    if m.node_tree is None: m.use_nodes=True
    N=m.node_tree.nodes; N.clear(); L=m.node_tree.links; t=N.new('ShaderNodeTexImage'); t.image=img; b=N.new('ShaderNodeBsdfPrincipled'); o=N.new('ShaderNodeOutputMaterial'); b.inputs['Roughness'].default_value=.5; L.new(t.outputs[0],b.inputs['Base Color']); L.new(t.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.42; L.new(b.outputs[0],o.inputs[0])
    keep=[ob.data.materials[:] for ob in objs]; mi=[[p.material_index for p in ob.data.polygons] for ob in objs]
    for ob in objs:
        ob.data.materials.clear(); ob.data.materials.append(m)
        for p in ob.data.polygons: p.material_index=0
    w=bpy.data.worlds.new('tw'); sc.world=w
    if w.node_tree is None: w.use_nodes=True
    bg=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.35,.38,.55,1); bg.inputs[1].default_value=.8
    ex=[]
    for rot,e,c in(((.8,.1,.6),4.5,(1,.85,.65)),((1.1,0,-2.2),2.2,(.5,.7,1))): l=bpy.data.lights.new('tl','SUN'); l.energy=e; l.color=c; q=bpy.data.objects.new('tl',l); q.rotation_euler=rot; sc.collection.objects.link(q); ex.append(q)
    cam=bpy.data.cameras.new('tc'); cam.type='ORTHO'; co=bpy.data.objects.new('tc',cam); sc.collection.objects.link(co); sc.camera=co; ex.append(co)
    sc.render.resolution_x=sc.render.resolution_y=TRES[0]; sc.cycles.samples=24; sc.render.film_transparent=True; sc.render.image_settings.file_format='WEBP'; sc.render.image_settings.color_mode='RGBA'; sc.render.image_settings.quality=88
    by={ob.name:ob for ob in objs}
    for n,parts in THUMB[0].items():
        P=[by[x] for x in parts if x in by]
        if not P: continue
        for ob in objs: ob.hide_render=ob not in P
        V=[v.co+ob.location for ob in P for v in ob.data.vertices]; dr=Vector((.55,-1,.62)).normalized() if len(n)<9 else Vector((.4,-1,.9)).normalized(); R=dr.to_track_quat('Z','Y').to_matrix(); X=[v.dot(R.col[0]) for v in V]; Y=[v.dot(R.col[1]) for v in V]; cam.ortho_scale=max(max(X)-min(X),max(Y)-min(Y))*1.06
        co.rotation_euler=dr.to_track_quat('Z','Y').to_euler(); c=R.col[0]*(max(X)+min(X))/2+R.col[1]*(max(Y)+min(Y))/2; co.location=c+dr*40; cam.clip_end=100
        sc.render.filepath=os.path.join(OUT,f'i_{n}.webp'); bpy.ops.render.render(write_still=True)
    for ob in objs: ob.hide_render=False
    for q in ex: bpy.data.objects.remove(q)
    sc.render.film_transparent=False; sc.render.image_settings.color_mode='RGB'
    for ob,ms,ix in zip(objs,keep,mi):
        ob.data.materials.clear(); [ob.data.materials.append(x) for x in ms]
        for p,i in zip(ob.data.polygons,ix): p.material_index=i
