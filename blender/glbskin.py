# Reading and changing the skin of a figure inside a .glb or a c_*.js (the same file as text)
import json,struct,base64,re,os
import numpy as np
T={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
class Glb:
    def __init__(s,f):
        s.f=f;b=open(f,'rb').read();s.js=f.endswith('.js')
        if s.js:
            t=b.decode();m=re.search(r'"([^"]+)"',t);s.pre,s.post=t[:m.start(1)],t[m.end(1):];b=base64.b64decode(m.group(1))
        l=struct.unpack('<I',b[12:16])[0];s.j=json.loads(b[20:20+l]);s.b=bytearray(b[28+l:28+l+struct.unpack('<I',b[20+l:24+l])[0]])
    def raw(s,i):
        a=s.j['accessors'][i];v=s.j['bufferViews'][a['bufferView']];t=T[a['componentType']];n=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0) or n*t().itemsize
        return a,t,n,o,st
    def get(s,i):
        a,t,n,o,st=s.raw(i);z=t().itemsize;r=np.ndarray((a['count'],n),t,bytes(s.b),o,(st,z)).copy()
        if a.get('normalized'): r=np.maximum(r.astype(float)/np.iinfo(t).max,-1)
        return r
    def put(s,i,x):
        a,t,n,o,st=s.raw(i);z=t().itemsize
        if a.get('normalized'): x=np.round(np.asarray(x)*np.iinfo(t).max)
        r=np.ndarray((a['count'],n),t,s.b,o,(st,z));r[:]=np.asarray(x).astype(t)
    def add(s,x,typ='MAT4'):
        while len(s.b)%4: s.b.append(0)
        x=np.asarray(x,np.float32);s.j['bufferViews'].append({'buffer':0,'byteOffset':len(s.b),'byteLength':x.nbytes});s.b+=x.tobytes();s.j['accessors'].append({'bufferView':len(s.j['bufferViews'])-1,'componentType':5126,'count':len(x),'type':typ});return len(s.j['accessors'])-1
    def save(s,f=None):
        while len(s.b)%4: s.b.append(0)
        s.j['buffers'][0]['byteLength']=len(s.b);j=json.dumps(s.j,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*(-len(j)%4);o=struct.pack('<III',0x46546C67,2,28+len(j)+len(s.b))+struct.pack('<II',len(j),0x4E4F534A)+j+struct.pack('<II',len(s.b),0x004E4942)+bytes(s.b)
        open(f or s.f,'wb').write((s.pre+base64.b64encode(o).decode()+s.post).encode() if s.js else o)
    def skin(s):
        m=next(n for n in s.j['nodes'] if 'skin' in n);p=s.j['meshes'][m['mesh']]['primitives'][0];k=s.j['skins'][m['skin']];A=p['attributes'];N=[s.j['nodes'][i]['name'] for i in k['joints']]
        return dict(pr=p,sk=k,names=N,P=s.get(A['POSITION']).astype(float),J=s.get(A['JOINTS_0']),W=s.get(A['WEIGHTS_0']).astype(float),ibm=s.get(k['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1),A=A,node=m)
