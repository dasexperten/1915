# Make an exported kit small for the browser: normals and colours as bytes, base64 module.   python slim.py side.glb ../build/side-model.js
import sys,json,struct,base64,numpy as np
b=open(sys.argv[1],'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
T={5123:np.uint16,5125:np.uint32,5126:np.float32,5121:np.uint8};C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def get(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c=C[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(B,T[a['componentType']],a['count']*c,o).reshape(-1,c)
out=bytearray();views=[];acc=[]
def put(x,ct,ty,norm=False,target=34962,mm=None):
    while len(out)%4:out.append(0)
    y=x
    if ty=='VEC3' and ct==5120 or ty=='VEC3' and ct==5122:pad=np.zeros((len(x),4),x.dtype);pad[:,:3]=x;y=pad
    v={'buffer':0,'byteOffset':len(out),'byteLength':y.nbytes,'target':target}
    if y is not x:v['byteStride']=y.shape[1]*y.itemsize
    out.extend(y.tobytes());views.append(v);a={'bufferView':len(views)-1,'componentType':ct,'count':len(x),'type':ty}
    if norm:a['normalized']=True
    if mm is not None:a['min'],a['max']=mm
    acc.append(a);return len(acc)-1
for m in j['meshes']:
    for p in m['primitives']:
        A=p['attributes'];P=get(A['POSITION']);N=get(A['NORMAL']);U=get(A['TEXCOORD_0']);K=get(A['COLOR_0']).astype(np.float32)/65535
        p['attributes']={'POSITION':put(P.astype(np.float32),5126,'VEC3',mm=(P.min(0).tolist(),P.max(0).tolist())),'NORMAL':put(np.round(N*32767).astype(np.int16),5122,'VEC3',True),'COLOR_0':put(np.round(np.clip(K,0,1)*255).astype(np.uint8),5121,'VEC4',True)}
        if j['materials'][p['material']]['name'] not in('plain','glow','brass'):p['attributes']['TEXCOORD_0']=put(U.astype(np.float32),5126,'VEC2')   # one plain colour needs no picture coordinates
        I=get(p['indices']);p['indices']=put(I,j['accessors'][p['indices']]['componentType'],'SCALAR',target=34963)
j['accessors']=acc;j['bufferViews']=views;j['buffers']=[{'byteLength':len(out)}]
t=json.dumps(j,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
while len(out)%4:out.append(0)
g=b'glTF'+struct.pack('<II',2,20+len(t)+8+len(out))+struct.pack('<I',len(t))+b'JSON'+t+struct.pack('<I',len(out))+b'BIN\0'+out
open(sys.argv[2],'w').write('export default "'+base64.b64encode(g).decode()+'";\n');print(len(b),'->',len(g))
