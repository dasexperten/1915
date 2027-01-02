# Gestures of people who talk, out of the CMU motion capture library (mocap.cs.cmu.edu, free for any use; BVH by cgspeed), as directions of upper arm, forearm,
# hand and palm seen from the chest (right, up, forward), 15 a second: they fit every figure.   python gestures.py <folder with the bvh files> [pick]   -> ../build/gestures.json
import sys,os,glob,json
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
def load(f,fps=15):
    L=open(f).read().split('\n');J=[];st=[];i=0;ch=0
    while not L[i].startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT','End'): J.append(dict(n=w[1] if w[0]!='End' else 'END',p=st[-1] if st else -1,o=None,c=[],s=0))
        elif w and w[0]=='{': st.append(len(J)-1)
        elif w and w[0]=='}': st.pop()
        elif w and w[0]=='OFFSET': J[st[-1]]['o']=np.array([float(x) for x in w[1:4]])
        elif w and w[0]=='CHANNELS': J[st[-1]]['c']=w[2:];J[st[-1]]['s']=ch;ch+=int(w[1])
        i+=1
    dt=float(L[i+2].split()[-1]);D=np.array([[float(x) for x in l.split()] for l in L[i+4:] if l.strip()]);k=max(1,round(1/dt/fps));return J,D[::k]
def rot(ax,d):
    a=np.radians(d);c,s=np.cos(a),np.sin(a);o=np.ones_like(c);z=np.zeros_like(c);M={'X':[[o,z,z],[z,c,-s],[z,s,c]],'Y':[[c,z,s],[z,o,z],[-s,z,c]],'Z':[[c,-s,z],[s,c,z],[z,z,o]]}[ax];return np.stack([np.stack(r,-1) for r in M],-2)
def world(J,D):
    n=len(D);W=[];P=[]
    for j in J:
        R=np.broadcast_to(np.eye(3),(n,3,3));t=np.broadcast_to(j['o'],(n,3)).copy()
        for k,c in enumerate(j['c']):
            if c.endswith('rotation'): R=R@rot(c[0],D[:,j['s']+k])
            elif j['p']<0: t[:,'XYZ'.index(c[0])]=D[:,j['s']+k]
        p=j['p'];W.append(R if p<0 else W[p]@R);P.append(t if p<0 else P[p]+np.einsum('nij,nj->ni',W[p],t))
    return {j['n']:W[i] for i,j in enumerate(J)},{j['n']:P[i] for i,j in enumerate(J)}
un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def dirs(f):
    W,P=world(*load(f));R=un((P['RightArm']-P['LeftArm'])*[1,0,1]);U=np.broadcast_to([0,1.,0],R.shape);F=np.cross(U,R);to=lambda v:np.stack([(v*R).sum(1),(v*U).sum(1),(v*F).sum(1)],1);o=[]
    for s,x in(('Left',1),('Right',-1)): o+=[to(un(P[s+'ForeArm']-P[s+'Arm'])),to(un(P[s+'Hand']-P[s+'ForeArm'])),to(W[s+'Hand']@np.array([x,0,0.])),to(W[s+'Hand']@np.array([0,-1.,0]))]
    h=un((P['RightUpLeg']-P['LeftUpLeg'])*[1,0,1]);tw=np.arctan2((np.cross(h,R))[:,1],(h*R).sum(1));return np.stack(o,1),tw
def smooth(a,n=3):
    k=np.hanning(n+2)[1:-1];k/=k.sum();p=np.pad(a,[(n//2,n//2)]+[(0,0)]*(a.ndim-1),'edge');return sum(p[i:len(p)-n+1+i]*k[i] for i in range(n))
def phrases(f):
    d,tw=dirs(f);d=un(smooth(d));up=np.maximum(d[:,1,1],d[:,5,1]);on=up>-.52;o=[];i=0
    while i<len(on):
        if not on[i]: i+=1;continue
        j=i
        while j<len(on) and (on[j] or on[j:j+4].any()): j+=1
        a=max(0,i-6);b=min(len(on),j+6)
        if 16<=j-i<=90 and d[a:b,[0,4],1].max()<.15: o.append((a,b,d[a:b],tw[a:b]))
        elif j-i>90:
            for q in range(i,j-45,60): o.append((q,min(j,q+66),d[q:min(j,q+66)],tw[q:min(j,q+66)]))
        i=j
    return o
if __name__=='__main__':
    from PIL import Image,ImageDraw
    A=[]
    for f in sorted(glob.glob(sys.argv[1]+'/*.bvh')):
        for a,b,d,tw in phrases(f): A.append((os.path.basename(f)[:-4],a,b,d,tw))
    PICK={'calm':[8,9,10,17,32,34,39,47,56,15],'open':[2,6,22,29,36,41,42,43,46,55,37],'angry':[53,45,7,54]};O={}
    for k,L in PICK.items():
        O[k]=[]
        for i in L:
            n,a,b,d,tw=A[i];d=d.copy()
            for o in(0,4):                                # the wrist follows a moment later; an open hand shows more of its palm; nobody waves over his head while he talks
                sx=-1 if o==0 else 1;ua,fa=d[:,o],d[:,o+1]
                if k!='angry': ua[:,1]=np.minimum(ua[:,1],-.30);ua[:]=un(ua+np.array([0,-.28,0]));fa[:,1]=np.where(fa[:,1]>.15,.15+(fa[:,1]-.15)*.45,fa[:,1]);fa[:]=un(fa)
                v=np.gradient(fa,axis=0)*15;up=np.clip((fa[:,1]+.75)/.6,0,1)[:,None];d[:,o+2]=un(fa-smooth(v,5)*.055+np.array([0,-.13,0])*up)
                if k=='open': d[:,o+3]=un(d[:,o+3]+np.array([-.25*sx,.95,-.15])*up*.95)
            tw=tw-tw.mean();O[k].append({'n':f'{n}:{a}','f':[[int(round(x*100)) for x in q.ravel()]+[int(round(np.clip(t,-.4,.4)*100))] for q,t in zip(d,tw)]})
    open(os.path.dirname(os.path.abspath(__file__))+'/../build/gestures.json','w').write(json.dumps(O,separators=(',',':')));print({k:len(v) for k,v in O.items()})
    print(len(A));cell=92;o=Image.new('RGB',(cell*12+120,cell*len(A)),'white');D=ImageDraw.Draw(o)
    for r,(n,a,b,d,tw) in enumerate(A):
        D.text((4,r*cell+30),f'{r} {n}\n{a}-{b} {(b-a)/15:.1f}s',fill='black')
        for c in range(12):
            q=d[int((len(d)-1)*c/11)];x0=120+c*cell+cell//2;y0=r*cell+26
            D.line([(x0,y0-4),(x0,y0+40)],fill='#bbb',width=3);D.ellipse([x0-6,y0-20,x0+6,y0-6],outline='#999')
            for s,sg,col in((0,1,'#c33'),(4,-1,'#26c')):
                p=np.array([-sg*9.,0,0]);pr=lambda v:(x0-v[0]*1-v[2]*.45,y0-v[1]+v[2]*.12)   # seen from in front, a little from the side
                e=p*[1,1,1]+q[s]*22;h=e+q[s+1]*20;t=h+q[s+2]*12;D.line([pr(p),pr(e),pr(h)],fill=col,width=2);D.line([pr(h),pr(t)],fill='black',width=2)
    o.save(sys.argv[1]+'/sheet.png');print(o.size)
