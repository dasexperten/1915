# Warp each large portrait onto its 3D head (478 matching points), match the skin tone, and write the face texture and measurements
import json,sys,glob,os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image,ImageDraw,ImageFilter
ROOT='C:/Users/user/red-sunday-1915/';T=ROOT+'test/tmp/';N=512;os.makedirs(ROOT+'build/tex/f',exist_ok=True)
OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]
U=lambda r2:r2*np.log(r2+1e-12)*.5
def tps(src,dst,lam):
    n=len(src);d=((src[:,None]-src[None])**2).sum(-1);K=U(d)+np.eye(n)*lam;P=np.c_[np.ones(n),src];A=np.zeros((n+3,n+3));A[:n,:n]=K;A[:n,n:]=P;A[n:,:n]=P.T
    return np.linalg.solve(A,np.r_[dst,np.zeros((3,2))])
def blur(a,s):
    k=np.exp(-.5*(np.arange(-3*s,3*s+1)/s)**2);k/=k.sum();a=a.astype(np.float32)
    for ax in(0,1):a=np.apply_along_axis(lambda v:np.convolve(np.pad(v,3*s,'edge'),k,'valid'),ax,a)
    return a
def one(f):
    out={};o=json.load(open(f));n=o['n'];L=np.array(o['L'])[:,:2];S=o['S'];X=lambda p:[round(o['cx']+(p[0]-.5)*S,5),round(o['cy']-(p[1]-.5)*S,5)]
    a=lambda i:L[i]
    def eye(o1,i1,t,b):
        c=(a(o1)+a(i1))/2;w=abs(a(o1)[0]-a(i1)[0])/2;top=a(t)[1];bot=a(b)[1];return X([c[0],(top+bot)/2])+[round(w*S,5),round((bot-top)/2*S,5)]
    lip=(a(13)+a(14))/2;out[n]=dict(c=[round(o['cx'],5),round(o['cy'],5),round(S,5)],z=round(min(z for z in o['zs'][7:] if z is not None)+.012,4),e=[eye(33,133,159,145),eye(263,362,386,374)],m=X(lip)+[round(abs(a(61)[0]-a(291)[0])/2*S,5),round(((a(61)[1]+a(291)[1])/2-lip[1])*-S,5)],j=[X(a(152))[1],round(abs(a(172)[0]-a(397)[0])/2*S,5)],b=round(o['cy']-(min(a(105)[1],a(334)[1])-.5)*S,5),f=0)
    if not(o.get('photo') and o['photo']['L']):return out
    ph=Image.open(ROOT+'art/faces/'+n+'.png').convert('RGB');Q=np.array(o['photo']['L'])[:,:2]*[ph.width,ph.height]
    # a few outer anchors keep the warp calm beyond the oval
    A=np.c_[L,np.ones(len(L))];M,*_=np.linalg.lstsq(A,Q,rcond=None);c=L.mean(0);an=np.array([[c[0]+.34*np.cos(t),c[1]+.4*np.sin(t)] for t in np.linspace(0,2*np.pi,16,endpoint=False)]);s=np.r_[L,an];d=np.r_[Q,np.c_[an,np.ones(16)]@M]
    W=tps(s,d,2e-4);g=(np.stack(np.meshgrid(np.arange(N),np.arange(N)),-1).reshape(-1,2)+.5)/N;r=np.concatenate([np.c_[U(((q[:,None]-s[None])**2).sum(-1)),np.ones(len(q)),q]@W for q in np.array_split(g,24)])
    P=np.asarray(ph).astype(np.float32);x=np.clip(r[:,0]-.5,0,ph.width-1.01);y=np.clip(r[:,1]-.5,0,ph.height-1.01);i=x.astype(int);k=y.astype(int);u=(x-i)[:,None];v=(y-k)[:,None]
    im=((P[k,i]*(1-u)+P[k,i+1]*u)*(1-v)+(P[k+1,i]*(1-u)+P[k+1,i+1]*u)*v).reshape(N,N,3)
    m=Image.new('L',(N,N));pts=(np.array([a(q) for q in OVAL])-c)*[.95,.965]+c;ImageDraw.Draw(m).polygon([tuple(p*N) for p in pts],fill=255);hard=np.asarray(m)/255.
    # low frequencies come from the model so the edge disappears; the fine detail from the portrait
    mod=np.asarray(Image.open(T+n+'.png').convert('RGB').resize((N,N),Image.LANCZOS)).astype(np.float32);h=hard[...,None];s1=26
    w=blur(h,s1)+1e-4;lm=blur(mod*h,s1)/w;lp=blur(im*h,s1)/w;fin=np.clip(im*np.clip(lm/np.maximum(lp,6),.45,2.2),0,255)
    al=np.asarray(m.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(9)))
    Image.merge('RGBA',[*Image.fromarray(fin.astype(np.uint8)).split(),Image.fromarray(al)]).save(ROOT+f'build/tex/f/{n}.webp',quality=88,method=6,exact=True)
    out[n]['f']=1;Image.composite(Image.fromarray(fin.astype(np.uint8)),Image.fromarray(mod.astype(np.uint8)),Image.fromarray(al)).save(T+n+'_fit.jpg')
    return out
# ---- the crowd: 400 more faces from the sheets in art/crowd, each warped on to one of the heads.   python facefit.py crowd
MIX=['m_tram','m_printer','c_julian','m_grocer','polis','m_tram','m_hamal','polis3','c_julian','m_poet']
def crowd(a):
    sheet,k,Lp,body,num=a;M2=384;o=json.load(open(T+body+'.json'));L=np.array(o['L'])[:,:2];im=Image.open(ROOT+f'art/crowd/sheet_{sheet}.webp').convert('RGB');W,H=im.width/5,im.height/2
    ph=im.crop((int((k%5)*W),int((k//5)*H),int((k%5)*W)+int(W),int((k//5)*H)+int(H)));Q=np.array(Lp)[:,:2]*[ph.width,ph.height];c=L.mean(0)
    A=np.c_[L,np.ones(len(L))];M,*_=np.linalg.lstsq(A,Q,rcond=None);an=np.array([[c[0]+.34*np.cos(t),c[1]+.4*np.sin(t)] for t in np.linspace(0,2*np.pi,16,endpoint=False)]);s=np.r_[L,an];d=np.r_[Q,np.c_[an,np.ones(16)]@M];w0=tps(s,d,2e-4)
    g=(np.stack(np.meshgrid(np.arange(M2),np.arange(M2)),-1).reshape(-1,2)+.5)/M2;near=(np.abs(g-c)<[.27,.33]).all(1);r=np.zeros((len(g),2));gi=g[near];r[near]=np.concatenate([np.c_[U(((q[:,None]-s[None])**2).sum(-1)),np.ones(len(q)),q]@w0 for q in np.array_split(gi,12)])
    P=np.asarray(ph).astype(np.float32);x=np.clip(r[:,0]-.5,0,ph.width-1.01);y=np.clip(r[:,1]-.5,0,ph.height-1.01);i=x.astype(int);j=y.astype(int);u=(x-i)[:,None];v=(y-j)[:,None];f=((P[j,i]*(1-u)+P[j,i+1]*u)*(1-v)+(P[j+1,i]*(1-u)+P[j+1,i+1]*u)*v).reshape(M2,M2,3)
    m=Image.new('L',(M2,M2));ImageDraw.Draw(m).polygon([tuple(p*M2) for p in (L[OVAL]-c)*[.95,.965]+c],fill=255);h=(np.asarray(m)/255.)[...,None]
    mod=np.asarray(Image.open(T+body+'.png').convert('RGB').resize((M2,M2),Image.LANCZOS)).astype(np.float32);q=blur(h,20)+1e-4;lm=blur(mod*h,20)/q;lp=blur(f*h,20)/q
    # the edge must melt into the neck, but a face keeps some of its own complexion in the middle
    mid=np.clip(blur(h,14)*1.25-.45,0,1)*(.38 if np.ptp(f[M2//2-30:M2//2+30,M2//2-40:M2//2+40],-1).mean()>18 else 0);fin=np.clip(f*np.clip(lm/np.maximum(lp,6),.45,2.2)**(1-mid),0,255);al=np.asarray(m.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(7)))
    Image.merge('RGBA',[*Image.fromarray(fin.astype(np.uint8)).split(),Image.fromarray(al)]).save(ROOT+f'build/tex/f/{body}_{num}.webp',quality=84,method=6)
    Image.composite(Image.fromarray(fin.astype(np.uint8)),Image.fromarray(mod.astype(np.uint8)),Image.fromarray(al)).crop((74,60,310,320)).save(T+f'cr_{body}_{num}.jpg');return body
if __name__=='__main__' and sys.argv[1:]==['crowd']:
    D=json.load(open(T+'crowd.pts'));cnt={};job=[]
    for sh in sorted(D,key=lambda q:(q[-1]=='2',q=='mixed',q)):
        for k,L in enumerate(D[sh]):
            b=MIX[k] if sh=='mixed' else {'w_seamstress2':'w_seamstress','w_matron2':'w_matron'}.get(sh,sh);cnt[b]=cnt.get(b,0)+1;job.append((sh,k,L,b,cnt[b]))
    only=os.environ.get('ONLY','').split(',') if os.environ.get('ONLY') else None   # ONLY=polis,polis2 does just those heads again
    with ProcessPoolExecutor(6) as x:list(x.map(crowd,[q for q in job if not only or q[3] in only],chunksize=2))
    json.dump(cnt,open(ROOT+'build/crowd.json','w'),separators=(',',':'));print(sum(cnt.values()),'faces on',len(cnt),'heads');sys.exit()
if __name__=='__main__':
    out={}
    with ProcessPoolExecutor(5) as x:
        for r in x.map(one,sorted(glob.glob(T+'*.json'))):out.update(r)
    json.dump(out,open(ROOT+'build/faces.json','w'),separators=(',',':'));print(len(out),'heads,',sum(v['f'] for v in out.values()),'with a portrait')
