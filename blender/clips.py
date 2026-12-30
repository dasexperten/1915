# Pull the motion clips out of the downloaded figures: bone rotations at 20 per second plus hip height
import json,struct,glob,math,os
A='C:/Users/user/red-sunday-1915/src-assets/chars/a_';out={}
def acc(g,b,i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    f=struct.unpack_from('<%df'%(a['count']*n),b,o);return [f[k*n:k*n+n] for k in range(a['count'])]
rest=None
for p in sorted(glob.glob(A+'*.glb')):
    d=open(p,'rb').read();L=struct.unpack('<I',d[12:16])[0];g=json.loads(d[20:20+L]);b=d[28+L:];n=os.path.basename(p)[2:-4]
    an=max(g['animations'],key=lambda a:len(a['channels']));T=0;tr={}
    if rest is None:rest={x['name']:x.get('rotation',[0,0,0,1]) for x in g['nodes'] if 'name' in x and not 'mesh' in x}
    S=[acc(g,b,s['input']) for s in an['samplers']];T=max(s[-1][0] for s in S);N=int(T*20)+1
    def samp(s,t,q):
        k=S[s];v=V[s];i=0
        while i<len(k)-2 and k[i+1][0]<t:i+=1
        if len(k)==1:return list(v[0])
        u=min(1,max(0,(t-k[i][0])/((k[i+1][0]-k[i][0]) or 1)));a,c=v[i],v[i+1]
        if q and sum(x*y for x,y in zip(a,c))<0:c=[-x for x in c]
        r=[x+(y-x)*u for x,y in zip(a,c)]
        if q:m=math.sqrt(sum(x*x for x in r));r=[x/m for x in r]
        return r
    V=[acc(g,b,s['output']) for s in an['samplers']];q={};h=None
    for c in an['channels']:
        nm=g['nodes'][c['target']['node']]['name'];pa=c['target']['path']
        if pa=='rotation':q[nm]=[round(x,4) for i in range(N) for x in samp(c['sampler'],i/20,1)]
        if pa=='translation' and nm=='Hips':h=[round(x,3) for i in range(N) for x in samp(c['sampler'],i/20,0)]
    out[n]=dict(d=round(T,3),n=N,q=q,h=h);print(n,round(T,2),'s',N,'frames',len(q),'bones hips y',h and (min(h[1::3]),max(h[1::3])),'travel',h and round(h[-1]-h[2],2),len(g['animations']))
# what the game needs of them: parts of long takes, loops that close, falls that stay near the spot
def cut(n,a,b):
    c=out[n];i,j=int(a*20),min(c['n'],int(b*20)+1);c['q']={k:v[i*4:j*4] for k,v in c['q'].items()};c['h']=c['h'][i*3:j*3];c['n']=j-i;c['d']=round((j-i-1)/20,3)
def loop(n,m=10):
    c=out[n];N=c['n']
    for v,w in[(v,4) for v in c['q'].values()]+[(c['h'],3)]:
        for i in range(m):
            t=(i+1)/m;k=N-m+i;x=v[k*w:k*w+w];y=v[:w];s=-1 if w==4 and sum(a*b for a,b in zip(x,y))<0 else 1;r=[a*(1-t)+s*b*t for a,b in zip(x,y)]
            if w==4:q=math.sqrt(sum(a*a for a in r));r=[a/q for a in r]
            v[k*w:k*w+w]=[round(a,4) for a in r]
def still(n,f=0):   # f: how much of the way over the ground is kept
    h=out[n]['h'];x,z=h[0],h[2]
    for i in range(out[n]['n']):h[i*3]=round(x+(h[i*3]-x)*f,3);h[i*3+2]=round(z+(h[i*3+2]-z)*f,3)
out.pop('hitg',0);out.pop('walko',0)   # the old man's shuffle slides at any speed the game needs
for n,a,b in(('dieb',.85,3.5),('shotb',.5,4.65),('angry',1,8),('listen',0,6),('talk2',0,8),('sitf',0,6),('bow',0,4)):n in out and cut(n,a,b)
for n in('angry','listen','talk1','talk2','sitf','drink'):n in out and loop(n)
'blown' in out and still('blown',.42);'roll' in out and still('roll',0)
json.dump(out,open('C:/Users/user/red-sunday-1915/build/clips.json','w'),separators=(',',':'));print(os.path.getsize('C:/Users/user/red-sunday-1915/build/clips.json')//1024,'KB',list(rest.items())[:4])
