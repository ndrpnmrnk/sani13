# GLB -> компактный .bin: позиции int16, нормали int8, развёртка uint16
import json,struct,glob,os,numpy as np
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public','assets')
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
for f in glob.glob(D+'/*.glb'):
    b=open(f,'rb').read()
    if b'"generator":"sani13"' in b[:400]: continue   # уже упакована
    n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bb=b[28+n:]
    def acc(i): a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); return np.frombuffer(bb,CT[a['componentType']],a['count']*NC[a['type']],o).reshape(a['count'],-1)
    H=[];B=b''
    def put(x):
        global B
        o=len(B); B+=x.tobytes(); B+=b'\0'*(-len(B)%4); return o
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        P=[];N=[];U=[];I=[];c=0
        for p in j['meshes'][nd['mesh']]['primitives']:
            a=p['attributes']; P.append(acc(a['POSITION'])); N.append(acc(a['NORMAL'])); U.append(acc(a['TEXCOORD_0'])); I.append(acc(p['indices']).ravel().astype(np.uint32)+c); c+=len(P[-1])
        P,N,U,I=map(np.concatenate,(P,N,U,I)); lo,hi=P.min(0),P.max(0); sc=np.maximum((hi-lo)/65534,1e-9); w=4 if len(P)>65535 else 2
        H.append(dict(n=nd['name'],t=nd.get('translation',[0,0,0]),v=len(P),i=len(I),w=w,lo=lo.tolist(),sc=sc.tolist(),p=put(np.round((P-lo)/sc-32767).astype(np.int16)),m=put(np.clip(np.round(N*127),-127,127).astype(np.int8)),u=put(np.clip(np.round(U*65535),0,65535).astype(np.uint16)),x=put(I.astype(np.uint32 if w==4 else np.uint16))))
    h=json.dumps(H,separators=(',',':')).encode(); h+=b' '*(-(4+len(h))%4); open(f[:-4]+'.bin','wb').write(struct.pack('<I',len(h))+h+B); os.remove(f)
print(sum(os.path.getsize(x) for x in glob.glob(D+'/*.bin'))//1024,'КБ')
import glob as _g, re as _r, os as _o   # раскраски используют модель и маску оригинала, их копии не нужны
for f in _g.glob(_o.path.join(_o.path.dirname(_o.path.abspath(__file__)), '../public/assets/*')):
    if _r.search(r'(_[123]\.bin|_[123]_m\.webp)$', f): _o.remove(f)
import subprocess; subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'lod.mjs')],check=True)
