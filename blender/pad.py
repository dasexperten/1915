# Fill the empty parts of each figure's texture with the nearest cloth colour, so no pale seams show
import sys,json,struct,io,os
import numpy as np
from PIL import Image,ImageDraw
from concurrent.futures import ProcessPoolExecutor
O='C:/Users/user/red-sunday-1915/build/'
def fill(im,mask):
    a=np.asarray(im).astype(np.float32);m=mask.astype(np.float32);lv=[(a*m[...,None],m)]
    while lv[-1][1].shape[0]>1:
        c,w=lv[-1];s=lambda x:x[0::2,0::2]+x[1::2,0::2]+x[0::2,1::2]+x[1::2,1::2];lv.append((s(c),s(w)))
    out=lv[-1][0]/np.maximum(lv[-1][1],1e-6)[...,None]
    for c,w in lv[-2::-1]:
        up=out.repeat(2,0).repeat(2,1);k=w[...,None];out=np.where(k>0,c/np.maximum(k,1e-6),up)
    # exact nearest colour for the first pixels round each island
    r=np.where(m[...,None]>0,a,0);g=m>0
    for _ in range(6):
        n=np.zeros_like(r);q=np.zeros(g.shape,np.float32)
        for d in((0,1),(0,-1),(1,0),(-1,0)):n+=np.roll(r*g[...,None],d,(0,1));q+=np.roll(g,d,(0,1))
        t=(~g)&(q>0);r[t]=n[t]/q[t][:,None];g=g|t
    return Image.fromarray(np.clip(np.where(g[...,None],r,out),0,255).astype(np.uint8))
def one(n):
    f=O+'c_'+n+'.glb';b=open(f,'rb').read();L=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+L]);B=b[28+L:];bv=j['bufferViews']
    p=j['meshes'][0]['primitives'][0];A=j['accessors']
    def acc(i,t,k):
        a=A[i];v=bv[a['bufferView']];return np.frombuffer(B,t,a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
    uv=acc(p['attributes']['TEXCOORD_0'],np.float32,2);ix=acc(p['indices'],{5123:np.uint16,5125:np.uint32}[A[p['indices']]['componentType']],1).ravel().astype(int);D=[bytes(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]) for v in bv]
    for im in j['images']:
        i=Image.open(io.BytesIO(D[im['bufferView']])).convert('RGB');S=i.size[0];K=2;M=Image.new('L',(S*K,S*K));d=ImageDraw.Draw(M);T=(uv[ix]*S*K-.5).reshape(-1,6)
        for t in T:d.polygon(t.tolist(),fill=255)
        c=(np.asarray(M).reshape(S,K,S,K).min((1,3))>0);e=c.copy()
        for ax in((0,1),(0,-1),(1,0),(-1,0)):e&=np.roll(c,ax,(0,1))
        o=io.BytesIO();fill(i,e).save(o,'WEBP',quality=86,method=6);D[im['bufferView']]=o.getvalue();im['mimeType']='image/webp'
    out=b''
    for v,d in zip(bv,D):out+=b'\0'*(-len(out)%4);v['byteOffset']=len(out);v['byteLength']=len(d);out+=d
    out+=b'\0'*(-len(out)%4);j['buffers'][0]['byteLength']=len(out);J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    open(f,'wb').write(struct.pack('<III',0x46546C67,2,28+len(J)+len(out))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(out),0x004E4942)+out);return n,round(float(e.mean()),2)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as x:
        for r in x.map(one,sys.argv[1:]):print(*r)
