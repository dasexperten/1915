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
if __name__=='__main__':
    out={}
    with ProcessPoolExecutor(5) as x:
        for r in x.map(one,sorted(glob.glob(T+'*.json'))):out.update(r)
    json.dump(out,open(ROOT+'build/faces.json','w'),separators=(',',':'));print(len(out),'heads,',sum(v['f'] for v in out.values()),'with a portrait')
