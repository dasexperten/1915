# Joints for the fingers of every figure: index, the other three together, thumb; two joints each, one for the thumb. Needs no Blender.
#   python blender/fingers.py build/c_*.js godot/assets/<figures>.glb        (a file that has them already is left alone)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbskin import *
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def comps(ids,nb):
    left=set(ids);o=[]
    while left:
        q=[left.pop()];c=list(q)
        while q:
            for k in nb[q.pop()]:
                if k in left: left.remove(k);q.append(k);c.append(k)
        o.append(c)
    return o
def work(f):
    g=Glb(f);k=g.skin();N=k['names']
    if 'RightHand' not in N or 'RightHandIndex1' in N: return None
    P,J,W=k['P'],k['J'].astype(int),k['W'];I=g.get(k['pr']['indices']).ravel();_,inv=np.unique(np.round(P,4),axis=0,return_inverse=True);inv=inv.ravel();n=inv.max()+1;V=np.zeros((n,3));V[inv]=P
    nb=[set() for _ in range(n)]
    for a,b,c in inv[I].reshape(-1,3): nb[a]|={b,c};nb[b]|={a,c};nb[c]|={a,b}
    rest=np.linalg.inv(k['ibm']);new=[];node={x:i for x,i in zip(N,k['sk']['joints'])};WW=[{} for _ in range(len(P))]
    for i in range(len(P)):
        for q,w in zip(J[i],W[i]):
            if w>0: WW[i][q]=WW[i].get(q,0)+w
    info=[]
    for side,sg in(('Right',-1),('Left',1)):
        ih=N.index(side+'Hand');ie=N.index(side+'Hand_End');h=rest[ih][:3,3];hw=(W*np.isin(J,[ih,ie])).sum(1);mine=np.zeros(n);np.maximum.at(mine,inv,hw);H=np.where(mine>.5)[0]
        d=rest[ie][:3,3]-h;d/=np.linalg.norm(d);far=(V[H]-h)@d;d=V[H][far>np.quantile(far,.8)].mean(0)-h;d/=np.linalg.norm(d);z=np.array([0,0,1.]);palm=np.cross(d,z)*sg;palm/=np.linalg.norm(palm);t=z-d*(z@d);t/=np.linalg.norm(t)
        S=(V-h)@d;L=S[H].max();Tt=(V-h)@t;Pp=(V-h)@palm
        # the cut across the fingers where they come apart best
        best=None
        for c in np.arange(.55,.86,.03):
            G=[x for x in comps([i for i in H if S[i]>c*L],nb) if len(x)>=4];F=[x for x in G if S[x].max()>.80*L]
            if best is None or len(F)>len(best[1]): best=(c,F)
        c,F=best;th=None
        for c2 in np.arange(.40,.66,.03):
            for x in comps([i for i in H if S[i]>c2*L],nb):
                if S[x].max()<.80*L and len(x)>=6 and (th is None or len(x)>len(th)) and Pp[x].mean()>np.median(Pp[H]): th=x
        F.sort(key=lambda x:-Tt[x].mean());kn=.53*L
        lab=np.full(n,-1);lab_s=np.full(n,9.)
        for q,x in enumerate(F): lab[x]=0 if q==0 and len(F)>=3 else 1
        if len(F)<3:                                     # grown together: the quarter next to the thumb is the index
            for i in H:
                if S[i]>c*L: lab[i]=0 if Tt[i]>np.quantile(Tt[[q for q in H if abs(S[q]-S[i])<.012]],.74) else 1
        if th is not None: lab[th]=2
        for _ in range(14):                              # and from there down to the knuckles
            for i in H[np.argsort(-S[H])]:
                if lab[i]<0 and S[i]>.22*L:
                    q=[lab[j] for j in nb[i] if lab[j]>=0]
                    if q:
                        m=max(set(q),key=q.count)
                        if m==2 and S[i]>.25*L or m<2 and S[i]>kn*.86: lab[i]=m
        tip=lambda m:np.where(lab==m)[0]
        thd=None
        if th is not None:
            x=tip(2);a=V[x][S[x]<np.quantile(S[x],.25)].mean(0);b=V[x][S[x]>np.quantile(S[x],.85)].mean(0);thd=(b-a)/np.linalg.norm(b-a);thb=a;thL=((V[x]-a)@thd).max()
        names=[(side+'HandIndex1',0,kn),(side+'HandIndex2',0,kn+.42*(L-kn)),(side+'HandFinger1',1,kn),(side+'HandFinger2',1,kn+.42*(L-kn)),(side+'HandThumb1',2,0)];ids={}
        for nm,m,s in names:
            x=tip(m)
            if m<2: y=x[np.abs(S[x]-s)<.016];pos=V[y].mean(0) if len(y) else h+d*s;pos=pos+d*(s-(pos-h)@d)-palm*.003
            else: pos=thb if thd is not None else h+d*.35*L
            M=rest[ih].copy();M[:3,3]=pos;ids[nm]=len(N)+len(new);new.append((nm,M,ih if nm[-1]=='1' else ids[nm[:-1]+'1']))
        a1,a2,b1,b2,t1=[ids[x[0]] for x in names];w1=.012
        for i in range(len(P)):
            v=inv[i];m=lab[v];q=WW[i].pop(ih,0)+WW[i].pop(ie,0)
            if q<=0: continue
            if m<0: WW[i][ih]=q;continue
            if m<2:
                u=ss(kn-w1,kn+w1,S[v]);k2=kn+.42*(L-kn);r=ss(k2-w1*.8,k2+w1*.8,S[v]);A,B=(a1,a2) if m==0 else (b1,b2);parts=((ih,q*(1-u)),(A,q*u*(1-r)),(B,q*u*r))
            else: u=ss(-.01,.016,(V[v]-thb)@thd);parts=((ih,q*(1-u)),(t1,q*u))
            for x,y in parts:
                if y>1e-4: WW[i][x]=WW[i].get(x,0)+y
        info.append((len(F),th is not None,round(L,3)))
    for i,w in enumerate(WW):
        q=sorted(w.items(),key=lambda x:-x[1])[:4];s=sum(x[1] for x in q) or 1;q+=[(0,0)]*(4-len(q));J[i]=[x[0] for x in q];W[i]=[x[1]/s for x in q]
    g.put(k['A']['JOINTS_0'],J);g.put(k['A']['WEIGHTS_0'],W);allr=list(rest)+[m for _,m,_ in new];nodes=list(k['sk']['joints'])
    for nm,M,par in new:
        m=np.linalg.inv(allr[par])@M;s=np.linalg.norm(m[:3,:3],axis=0).mean();g.j['nodes'].append({'name':nm,'translation':[float(x) for x in m[:3,3]]});i=len(g.j['nodes'])-1;g.j['nodes'][nodes[par]].setdefault('children',[]).append(i);nodes.append(i)
    k['sk']['joints']=nodes;k['sk']['inverseBindMatrices']=g.add(np.stack([np.linalg.inv(m) for m in allr]).transpose(0,2,1).reshape(-1,16));g.save();return info
if __name__=='__main__':
    for f in sys.argv[1:]:
        try: r=work(f);print(os.path.basename(f),r if r else 'nothing to do')
        except Exception as e: print('!!',f,repr(e))
