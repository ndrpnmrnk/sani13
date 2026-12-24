import sys,os; sys.path.insert(0,''+__import__('os').path.dirname(__file__)+'')
import lib; lib.OUT='/tmp/prt'
import enemies,enemies2,foes11,miss8,new8c,deco4
# имя: модуль, высота центра, x центра, размер кадра
_p=lib.portrait
def pt(n,o,i):
    if n=='pauk':
        b=[q for q in o if q.name.startswith('body')]
        for q in o:
            if q not in b: q.hide_render=True
        o=b
    _p(n,o,i)
lib.portrait=pt
Q={'elf':(enemies,1.35,.05,1.25),'snowman':(enemies,1.75,.1,1.5),'ginger':(enemies,2.1,.05,1.7),'mimic':(enemies,.65,.1,1.9),'deer':(enemies,1.75,1.0,1.9),'wolf':(deco4,1.35,1.0,1.7),'jack':(enemies2,2.15,.0,1.8),'treem':(enemies2,2.3,.0,2.7),'frost':(enemies2,1.9,.1,1.7),'fuse':(miss8,1.6,.0,1.5),'mishka':(new8c,2.1,.1,1.9),'fokus':(new8c,2.45,.05,2.0),'kolya':(foes11,1.8,.05,1.9),'pauk':(foes11,.05,.0,1.5)}
for k in (sys.argv[1:] or Q):
    m,z,x,s=Q[k]; f=getattr(m,k,None)
    if not f:
        for mm in (enemies,enemies2,miss8,new8c,deco4,foes11):
            for nm in dir(mm):
                g=getattr(mm,nm)
                if callable(g) and getattr(g,'__code__',None) and any(k==c for c in g.__code__.co_consts): f=g
    lib.THUMB[0]=None; d=2.05*s
    lib.PORT[0]=dict(at=(x,0,z),**{'from':(x+d*.86,d*(.5 if k=='kolya' else -.46),z+d*.16)},rim=(.45,.6,1.0),S=max(1,s/1.6)); f(); print('OK',k,flush=True)
