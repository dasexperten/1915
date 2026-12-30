# The side streets: passage houses, a school, a market arcade, a bath house, a small mosque, more houses, garden walls,
# side walls with windows, and plain houses for the rows behind.   blender -b --python side.py -- out.glb   Front faces -Y.
import os,sys,math,random
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'quarter.py'),encoding='utf8').read()
exec(src[:src.index("S=[('stone1'")])
random.seed(424)

def vault(k,ow,d,sp,m='wall',N=10,y0=0):
    # the inside of a vaulted passage, open at both ends, with two ribs and a lamp hook
    a=ow/2;arc=[(a*math.cos(math.pi*i/N),sp+a*.72*math.sin(math.pi*i/N)) for i in range(N+1)]
    for s in(-1,1):
        n=5
        for i in range(n):
            u,v=y0+(d-y0)*i/n,y0+(d-y0)*(i+1)/n;q=[(s*a,u,-.3),(s*a,v,-.3),(s*a,v,sp),(s*a,u,sp)];k.poly(m,q if s<0 else q[::-1])
        k.box('trim',min(s*a,s*(a-.07)),max(s*a,s*(a-.07)),y0,d,-.3,.75,(.8,.77,.72));k.box('trim',min(s*a,s*(a-.1)),max(s*a,s*(a-.1)),y0,d,sp-.1,sp+.06)
    for(p,q)in zip(arc,arc[1:]):
        for i in range(5):
            u,v=y0+(d-y0)*i/5,y0+(d-y0)*(i+1)/5;k.poly(m,[(p[0],u,p[1]),(p[0],v,p[1]),(q[0],v,q[1]),(q[0],u,q[1])][::-1],(.9,.88,.84))
    for y in(d*.33,d*.67):
        for(p,q)in zip(arc,arc[1:]):
            r=.9;P=[(p[0]*r,p[1]-(p[1]-sp)*.08-.02),(q[0]*r,q[1]-(q[1]-sp)*.08-.02)]
            for yy,o in((y-.2,1),(y+.2,0)):
                f=[(p[0],yy,p[1]),(q[0],yy,q[1]),(P[1][0],yy,P[1][1]),(P[0][0],yy,P[0][1])];k.poly('trim',f if o else f[::-1])
            k.poly('trim',[(P[0][0],y-.2,P[0][1]),(P[1][0],y-.2,P[1][1]),(P[1][0],y+.2,P[1][1]),(P[0][0],y+.2,P[0][1])])
def archface(k,m,x0,x1,z1,ow,sp,y,flip=0,N=10):
    # a wall with a wide round opening that starts at the ground
    a=ow/2;arc=[(a*math.cos(math.pi*i/N),sp+a*.72*math.sin(math.pi*i/N)) for i in range(N+1)];F=[[(x0,y,-.4),(-a,y,-.4),(-a,y,z1),(x0,y,z1)],[(a,y,-.4),(x1,y,-.4),(x1,y,z1),(a,y,z1)]]
    for(p,q)in zip(arc,arc[1:]):F.append([(q[0],y,q[1]),(p[0],y,p[1]),(p[0],y,z1),(q[0],y,z1)])
    for f in F:k.poly(m,f[::-1] if flip else f)
    if not flip:
        for i,(p,q)in enumerate(zip(arc,arc[1:])):   # voussoirs
            o=1.13 if i%2 else 1.2;w=lambda t,e:(t[0]*e,sp+(t[1]-sp)*e+(0 if e==1 else 0))
            A,B,C,D=p,q,w(q,o),w(p,o);yy=y-.1;k.poly('trim',[(B[0],yy,B[1]),(A[0],yy,A[1]),(D[0],yy,D[1]),(C[0],yy,C[1])]);k.poly('trim',[(C[0],yy,C[1]),(D[0],yy,D[1]),(D[0],y,D[1]),(C[0],y,C[1])]);k.poly('trim',[(A[0],yy,A[1]),(B[0],yy,B[1]),(B[0],y+.1,B[1]),(A[0],y+.1,A[1])])
        for s in(-1,1):k.box('trim',s*a-.0 if s>0 else s*a-.34,s*a+.34 if s>0 else s*a,y-.1,y,-.4,sp,(.95,.93,.9));k.box('trim',s*a-.05 if s>0 else s*a-.42,s*a+.42 if s>0 else s*a+.05,y-.16,y,sp-.14,sp+.06)
        k.box('trim',-.22,.22,y-.2,y,sp+a*.72-.05,sp+a*.72+.62)
def uppers(k,w,bays,fl,g,fh,arch,y=0,m='wall',balc=.3):
    bw=w/bays
    for f in range(fl):
        z=g+f*fh
        for i in range(bays):
            x0=-w/2+i*bw;a,b,bz,t,cx=k.bay(m,x0,x0+bw,z,z+fh,y,min(1.2,bw*.48),2.1,.7,arch if f%2==0 else 0)
            k.box('trim',a-.2,b+.2,y-.18,y,bz-.15,bz)
            for u in(a-.15,b+.02):k.box('trim',u,u+.13,y-.06,y,bz,t-.1)
            k.box('trim',a-.22,b+.22,y-.16,y,t+.12,t+.24);k.box('trim',cx-.11,cx+.11,y-.13,y,t-.02,t+.3)
            r=random.random()
            if r<balc:
                k.box('trim',a-.35,b+.35,y-.9,y,bz-.3,bz-.15);rail(k,a-.35,b+.35,y-.87,bz-.15);plants(k,a-.25,b+.25,y-.78,bz-.06)
                for u in(a-.15,b-.05):k.box('trim',u,u+.18,y-.6,y,bz-.55,bz-.3)
            elif r<.75 and not(arch and f%2==0):shutters(k,a,b,bz,t,y)
            elif r<.86:carpet(k,cx,y-.18,bz)
            else:plants(k,a,b,y-.12,bz+.02,.4)
        if f:k.box('trim',-w/2-.03,w/2+.03,y-.07,y,z-.1,z+.08)
        for u in(-w/2,w/2-.38):
            for q in range(5):k.box('trim',u-.03,u+.41,y-.05,y,z+.12+q*.68,z+.58+q*.68)
def cornice(k,w,d,H,y=0):
    k.box('trim',-w/2-.2,w/2+.2,y-.25,d+.1,H,H+.28);k.box('trim',-w/2-.45,w/2+.45,y-.55,d+.15,H+.28,H+.48);n=int(w/.5)
    for i in range(n):u=-w/2+(i+.25)*w/n;k.box('trim',u,u+.2,y-.46,y,H+.06,H+.28)
def rear(k,m,w,d,z0,z1,fl,bays):
    # the back is seen from the next street, so it has windows too
    k.poly(m,[(w/2,0,z0),(w/2,d,z0),(w/2,d,z1),(w/2,0,z1)]);k.poly(m,[(-w/2,d,z0),(-w/2,0,z0),(-w/2,0,z1),(-w/2,d,z1)])
    f0=k.f;k.f=lambda v:f0(Vector((-v.x,d-v.y,v.z)));h=(z1-z0)/fl
    for f in range(fl):
        for i in range(bays):
            x0=-w/2+i*w/bays;a,b,bz,t,cx=k.bay(m,x0,x0+w/bays,z0+f*h,z0+(f+1)*h,0,.9,1.6,.9,0);k.box('trim',a-.14,b+.14,-.12,0,bz-.12,bz);k.box('trim',a-.14,b+.14,-.08,0,t,t+.12)
    k.f=f0
def pass1():
    k=K();w=10;d=9;g=5.2;fh=3.5;fl=3;H=g+fl*fh;ow=4.2;sp=3.0
    archface(k,'trim',-w/2,w/2,g,ow,sp,0);archface(k,'wall',-w/2,w/2,g,ow,sp,d,1);vault(k,ow,d,sp)
    for s in(-1,1):   # a narrow shop window either side
        x=s*3.75;k.box('door',x-.8,x+.8,-.06,.0,.3,.95);k.poly('shop',[(x-.72,-.03,.95),(x+.72,-.03,.95),(x+.72,-.03,3.0),(x-.72,-.03,3.0)])
        for u in(-.8,-.03,.74):k.box('door',x+u,x+u+.06,-.1,0,.95,3.05)
        k.box('door',x-.86,x+.86,-.16,0,3.0,3.25);k.box('trim',x-1,x+1,-.1,0,-.3,.3,(.8,.77,.72))
    k.box('trim',-w/2-.12,w/2+.12,-.25,0,g-.05,g+.2);uppers(k,w,4,fl,g,fh,.5);rear(k,'wall',w,d,g,H,3,4)
    for s in(-1,1):
        q=[(s*w/2,0,-.4),(s*w/2,d,-.4),(s*w/2,d,g),(s*w/2,0,g)];k.poly('wall',q if s>0 else q[::-1])
    cornice(k,w,d,H);pipe(k,-w/2+.45,.2,H-.1);k.box('trim',-w/2,w/2,.1,d,H+.4,H+.55,(.7,.66,.6));k.box('trim',-w/2-.1,w/2+.1,-.2,.1,H+.48,H+1.1);chimney(k,w/4,d/2,H+.5,2);chimney(k,-w/3,d*.7,H+.5,1.4)
    return k
def passw():
    k=K();w=7;d=8;g=3.9;fh=3.0;fl=2;H=g+fl*fh;ow=3.3;sp=2.45
    archface(k,'trim',-w/2,w/2,g,ow,sp,0);archface(k,'trim',-w/2,w/2,g,ow,sp,d,1);vault(k,ow,d,sp,'trim')
    for s in(-1,1):
        q=[(s*w/2,0,-4),(s*w/2,d,-4),(s*w/2,d,g),(s*w/2,0,g)];k.poly('trim',q if s>0 else q[::-1])
        x=s*2.6;k.box('timber',x-.42,x+.42,-.05,0,1.2,2.2);k.poly('lit' if s>0 else 'dark',[(x-.34,-.06,1.28),(x+.34,-.06,1.28),(x+.34,-.06,2.12),(x-.34,-.06,2.12)])
        for u in range(4):k.box('iron',x-.26+u*.17,x-.24+u*.17,-.12,-.1,1.2,2.2)
    y=-.7;n=4;bw=w/n
    for f in range(fl):
        z=g+f*fh
        for i in range(n):
            u=-w/2+i*bw;a,b,bz,t,cx=k.bay('boards',u,u+bw,z,z+fh,y,.86,1.7,.7);k.box('timber',a-.14,b+.14,y-.1,y,t,t+.13);k.box('timber',a-.14,b+.14,y-.13,y,bz-.1,bz)
            for uu in(a-.1,b):k.box('timber',uu,uu+.1,y-.05,y,bz,t)
            if random.random()<.6:
                for q in range(9):k.box('timber',a+q*.1,a+.02+q*.1,y-.08,y-.06,bz,bz+.9);
                for q in range(9):k.box('timber',a,b,y-.09,y-.07,bz+q*.1,bz+.02+q*.1)
            else:plants(k,a,b,y-.16,bz,.6)
        for u in(-w/2,0,w/2):k.box('timber',u-.09,u+.09,y-.06,y+.1,z,z+fh)
        k.box('timber',-w/2-.08,w/2+.08,y-.1,y+.05,z-.08,z+.14)
        for s in(-1,1):
            q=[(s*w/2,y,z),(s*w/2,0,z),(s*w/2,0,z+fh),(s*w/2,y,z+fh)];k.poly('boards',q if s>0 else q[::-1])
    k.poly('timber',[(-w/2,0,g),(w/2,0,g),(w/2,y,g),(-w/2,y,g)])
    for i in range(6):
        u=-w/2+.1+i*(w-.35)/5
        for q in range(4):a0=q*math.pi/8;a1=(q+1)*math.pi/8;k.box('timber',u,u+.14,-.7*math.sin(a1),-.7*math.sin(a0)*.6+.02,g-.75*math.cos(a0)-.02,g-.75*math.cos(a1))
    rear(k,'boards',w,d,g,H,2,3);hip(k,-w/2,w/2,y,d,H+.12,2.0,.7);chimney(k,w/4,d*.6,H+.8,2);return k
def stone5():
    k=K();w=7.5;d=9;g=4;fh=3.5;fl=3;H=g+fl*fh;bays=3;bw=w/bays
    k.box('trim',-w/2-.05,w/2+.05,-.06,d,-5,.35,(.75,.73,.7))
    for i in range(bays):
        dr=i==1;a,b,bz,t,cx=k.bay('trim',-w/2+i*bw,-w/2+(i+1)*bw,.35,g,0,1.5 if dr else 1.25,3.0 if dr else 2.0,0 if dr else .8,1,'dark' if dr else None,deep=.35)
        if dr:
            k.box('door',a,b,.24,.33,.35,2.65);k.box('trim',a-.2,b+.2,-.8,0,0,.17);k.box('trim',a-.1,b+.1,-.4,0,.17,.35)
            for u in(a+.1,cx+.05):
                for z in(.55,1.6):k.box('door',u,u+.6,.2,.24,z,z+.85,(1.4,1.3,1.2))
            for s in(-1,1):k.cyl('trim',cx+s*.98,-.35,.35,3.1,.13,.11,12);k.box('trim',cx+s*.98-.18,cx+s*.98+.18,-.53,-.17,3.1,3.25)
            k.box('trim',cx-1.3,cx+1.3,-.95,0,3.25,3.5);rail(k,cx-1.25,cx+1.25,-.9,3.5)
        else:
            for q in range(7):k.box('iron',a+.08+q*.18,a+.1+q*.18,-.05,-.03,bz,t)
    k.box('trim',-w/2-.1,w/2+.1,-.2,0,g-.05,g+.16);uppers(k,w,bays,fl,g,fh,1,balc=.4);rear(k,'wall',w,d,g,H,3,3);k.poly('wall',[(w/2,d,.3),(-w/2,d,.3),(-w/2,d,g),(w/2,d,g)])
    for s in(-1,1):q=[(s*w/2,0,.3),(s*w/2,d,.3),(s*w/2,d,g),(s*w/2,0,g)];k.poly('wall',q if s>0 else q[::-1])
    cornice(k,w,d,H);k.poly('trim',[(-w/2-.4,-.5,H+.48),(w/2+.4,-.5,H+.48),(0,-.5,H+2.1)]);k.poly('roof',[(w/2+.45,-.55,H+.48),(w/2+.45,d,H+.48),(0,d,H+2.15),(0,-.55,H+2.15)]);k.poly('roof',[(-w/2-.45,d,H+.48),(-w/2-.45,-.55,H+.48),(0,-.55,H+2.15),(0,d,H+2.15)]);k.poly('wall',[(w/2,d,H+.4),(-w/2,d,H+.4),(0,d,H+2.1)]);chimney(k,-w/4,d*.6,H+1,1.8);pipe(k,w/2-.3,.2,H);return k
def stone6():   # a Galata warehouse: iron shutters, wide loading doors, a hoist
    k=K();w=9.5;d=9;g=4.6;fh=3.3;fl=2;H=g+fl*fh
    k.box('trim',-w/2-.05,w/2+.05,-.05,d,-5,.3,(.7,.68,.64))
    for i in range(3):
        x0=-w/2+i*w/3;a,b,bz,t,cx=k.bay('trim',x0,x0+w/3,.3,g,0,2.3,3.5,0,1,'dark',deep=.4,sash=0)
        if i!=1:
            k.box('door',a,b,.28,.36,.3,2.5);[k.box('iron',a,b,.24,.28,z,z+.07) for z in(.7,1.5,2.2)]
            for u in range(8):k.box('door',a+u*.29,a+.02+u*.29,.25,.28,.3,2.5,(.5,.5,.5))
        else:
            k.box('door',a-.0,a+.5,-.9,.2,.3,2.6);k.poly('shop',[(a,.36,.3),(b,.36,.3),(b,.36,3.7),(a,.36,3.7)])
    k.box('trim',-w/2-.1,w/2+.1,-.18,0,g-.05,g+.18)
    for f in range(fl):
        z=g+f*fh
        for i in range(4):
            x0=-w/2+i*w/4;a,b,bz,t,cx=k.bay('wall',x0,x0+w/4,z,z+fh,0,1.05,1.9,.65,.6);k.box('trim',a-.18,b+.18,-.16,0,bz-.15,bz)
            for s in(-1,1):   # iron shutters
                u=a-.56 if s<0 else b+.03;k.box('iron',u,u+.53,-.07,-.02,bz,t-.1,(4,4.6,3.8));k.box('iron',u,u+.53,-.09,-.07,bz+.5,bz+.56,(5,5.4,4.6));k.box('iron',u,u+.53,-.09,-.07,t-.6,t-.54,(5,5.4,4.6))
        k.box('trim',-w/2-.02,w/2+.02,-.06,0,z+fh-.08,z+fh+.06)
    k.box('timber',-.09,.09,-1.7,.2,H-.4,H-.2);k.cyl('iron',0,-1.55,H-.95,H-.4,.02,.02,6);k.cyl('iron',0,-1.55,H-1.1,H-.93,.08,.08,8)
    rear(k,'wall',w,d,.3,H,3,3);cornice(k,w,d,H);hip(k,-w/2,w/2,0,d,H+.5,1.9,.3);chimney(k,w/3,d/2,H+1,1.4);pipe(k,-w/2+.3,.2,H);return k
def wood5():   # timber house with a gable and a full balcony
    k=K();w=7.5;d=8;g=3.1;fh=3.0;H=g+2*fh
    k.box('trim',-w/2-.04,w/2+.04,-.05,d,-6,.6,(.7,.67,.62))
    for i in range(3):
        dr=i==2;x0=-w/2+i*2.5;a,b,bz,t,cx=k.bay('boards',x0,x0+2.5,.6,g,0,1.2 if dr else 1.0,2.1 if dr else 1.35,0 if dr else .65,0,'dark' if dr else None)
        for u in(a-.12,b):k.box('timber',u,u+.12,-.06,0,.6 if dr else bz-.1,t+.1)
        k.box('timber',a-.16,b+.16,-.1,0,t,t+.13)
        if dr:
            k.box('door',a,b,.14,.22,.6,2.6);k.box('trim',a-.2,b+.2,-.6,0,0,.3);k.box('trim',a-.1,b+.1,-.3,0,.3,.6)
            for u in(a+.08,cx+.05):
                for z in(.75,1.4,2.0):k.box('door',u,u+.46,.1,.14,z,z+.5,(1.35,1.25,1.15))
        else:shutters(k,a,b,bz,t,0)
    for f in range(2):
        z=g+f*fh;y=0
        for i in range(3):
            x0=-w/2+i*2.5;a,b,bz,t,cx=k.bay('boards',x0,x0+2.5,z,z+fh,y,1.0,2.1 if f==0 else 1.6,.15 if f==0 else .7);k.box('timber',a-.14,b+.14,-.1,0,t,t+.13)
            for u in(a-.1,b):k.box('timber',u,u+.1,-.05,0,bz,t)
            if f:shutters(k,a,b,bz,t,0);k.box('timber',a-.14,b+.14,-.13,0,bz-.1,bz)
        k.box('timber',-w/2-.05,w/2+.05,-.09,.02,z-.08,z+.12)
    k.box('timber',-w/2,w/2,-1.25,0,g-.05,g+.1);n=5   # the balcony with turned posts
    for i in range(n+1):
        x=-w/2+.08+i*(w-.16)/n;k.cyl('timber',x,-1.15,g+.1,g+2.6,.06,.05,8);k.box('timber',x-.05,x+.05,-1.2,-.0,g-.35,g-.05)
        if i<n:
            for q in range(8):u=x+(q+.5)*(w-.16)/n/8;k.cyl('timber',u,-1.15,g+.15,g+.95,.025,.025,5,(1.6,1.5,1.4))
            for q in range(4):u=x+q*(w-.16)/n/4;k.poly('timber',[(u,-1.17,g+2.6),(u+(w-.16)/n/4,-1.17,g+2.6),(u+(w-.16)/n/8,-1.17,g+2.32)],(1.5,1.4,1.3))
    k.box('timber',-w/2,w/2,-1.2,-1.1,g+.95,g+1.03);k.box('timber',-w/2-.1,w/2+.1,-1.4,0,g+2.6,g+2.72);plants(k,-w/2+.2,w/2-.2,-1.1,g+.2,.3)
    rear(k,'boards',w,d,.6,H,3,3);o=.55;R=2.6
    for s in(-1,1):q=[(s*(w/2+o),-o,H),(s*(w/2+o),d,H),(0,d,H+R),(0,-o,H+R)];k.poly('roof',q if s>0 else q[::-1]);k.poly('timber',[(v[0],v[1],v[2]-.12) for v in(q[::-1] if s>0 else q)])
    k.poly('boards',[(-w/2,0,H),(w/2,0,H),(0,0,H+R*.94)]);k.poly('boards',[(w/2,d-.02,H),(-w/2,d-.02,H),(0,d-.02,H+R*.94)]);k.cyl('timber',0,-.04,H+.5,H+1.5,.0,.0,4);k.box('timber',-.5,.5,-.06,0,H+.5,H+1.5);k.poly('lit',[(-.38,-.07,H+.6),(.38,-.07,H+.6),(.38,-.07,H+1.4),(-.38,-.07,H+1.4)])
    for s in(-1,1):
        for q in range(9):
            t=q/9;x=s*(w/2+o)*(1-t);z=H+R*t;k.poly('timber',[(x-.2,-o-.02,z-.05),(x+.2,-o-.02,z-.05),(x,-o-.02,z-.36)] ,(1.6,1.5,1.4))
    chimney(k,w/4,d*.6,H+1,2.2);return k
def wood6():   # a market house: the shop front folds away, one storey hangs over it
    k=K();w=6.5;d=8;g=3.3;fh=2.9;H=g+fh;y=-.9
    k.box('trim',-w/2-.04,w/2+.04,-.05,d,-6,.25,(.7,.67,.62))
    a,b=-w/2+.3,w/2-.3;k.poly('shop',[(a,1.3,.25),(b,1.3,.25),(b,1.3,g-.3),(a,1.3,g-.3)]);k.poly('timber',[(a,0,.27),(b,0,.27),(b,1.3,.27),(a,1.3,.27)],(1.6,1.5,1.3));k.poly('timber',[(a,1.3,g-.3),(b,1.3,g-.3),(b,0,g-.3),(a,0,g-.3)])
    for s in(-1,1):
        k.box('timber',min(s*w/2,s*(w/2-.3)),max(s*w/2,s*(w/2-.3)),-.03,1.3,.25,g);k.box('timber',s*.0-.07,s*.0+.07,-.02,.12,.25,g-.3)
    k.box('timber',-w/2,w/2,-.05,1.3,g-.3,g,(1.2,1.2,1.2));k.box('timber',a,b,-.75,.1,.62,.74,(1.7,1.55,1.3))
    for u in(a+.1,-.05,b-.2):k.box('timber',u,u+.1,-.7,-.6,.0,.62)
    for q in range(9):   # shallow baskets heaped with fruit, nuts and greens
        x=a+.32+q*(b-a-.64)/8;c=random.choice([(.62,.30,.05),(.45,.06,.05),(.30,.36,.09),(.42,.28,.13),(.55,.45,.20),(.22,.10,.16)]);yy=-.34-.09*(q%2);k.cyl('timber',x,yy,.74,.86,.15,.2,12,(2.2,1.7,1.1));k.cyl('timber',x,yy,.84,.87,.21,.21,12,(1.7,1.3,.85))
        for h in range(13):
            r=.145*math.sqrt(h/13);t=h*2.4;z=.875+.075*(1-h/13);f=random.uniform(.75,1.25);X,Y=x+r*math.cos(t),yy+r*math.sin(t);R=.042;k.cyl('trim',X,Y,z-R*.6,z,R*.75,R,7,(c[0]*f,c[1]*f,c[2]*f));k.cyl('trim',X,Y,z,z+R*.75,R,R*.45,7,(c[0]*f*1.15,c[1]*f*1.15,c[2]*f*1.15))
    for q in range(6):   # shutter boards raised as an awning
        u=a+q*(b-a)/6;k.poly('timber',[(u+.02,-1.5,2.55),(u+(b-a)/6-.02,-1.5,2.55),(u+(b-a)/6-.02,-.04,3.05),(u+.02,-.04,3.05)],(1.8,1.9,1.5));k.poly('timber',[(u+.02,-.04,3.03),(u+(b-a)/6-.02,-.04,3.03),(u+(b-a)/6-.02,-1.5,2.53),(u+.02,-1.5,2.53)],(1.2,1.2,1))
    n=4
    for i in range(n):
        u=-w/2+i*w/n;a1,b1,bz,t,cx=k.bay('boards',u,u+w/n,g,H,y,.85,1.6,.7);k.box('timber',a1-.14,b1+.14,y-.1,y,t,t+.13);k.box('timber',a1-.14,b1+.14,y-.13,y,bz-.1,bz)
        for uu in(a1-.1,b1):k.box('timber',uu,uu+.1,y-.05,y,bz,t)
        if i%2:plants(k,a1,b1,y-.15,bz,.5)
        else:
            for q in range(9):k.box('timber',a1+q*.1,a1+.02+q*.1,y-.08,y-.06,bz,bz+.85);k.box('timber',a1,b1,y-.09,y-.07,bz+q*.1,bz+.02+q*.1)
    for s in(-1,1):q=[(s*w/2,y,g),(s*w/2,0,g),(s*w/2,0,H),(s*w/2,y,H)];k.poly('boards',q if s>0 else q[::-1])
    k.poly('timber',[(-w/2,0,g),(w/2,0,g),(w/2,y,g),(-w/2,y,g)]);k.box('timber',-w/2-.08,w/2+.08,y-.1,y+.05,g-.08,g+.14);rear(k,'boards',w,d,.25,H,2,3);hip(k,-w/2,w/2,y,d,H+.12,1.9,.65);chimney(k,-w/4,d*.6,H+.7,1.8);return k
def school():
    k=K();w=17;d=10;H=10.6;g=.9
    k.box('trim',-w/2-.2,w/2+.2,-.15,d,-3,g,(.8,.78,.74))
    for i in range(4):k.box('trim',-2.6-i*.35,2.6+i*.35,-1.1-i*.36,0,0,g-i*.225)
    B=[-w/2+i*w/7 for i in range(8)]
    for f in range(2):
        z=g+f*4.7
        for i in range(7):
            c=i==3;dr=c and f==0;a,b,bz,t,cx=k.bay('wall',B[i],B[i+1],z,z+4.7+(.3 if f else 0),0,1.7 if c else 1.35,3.6 if dr else 2.9,0 if dr else .9,1 if f==0 else .35,'dark' if dr else ('lit' if (i*3+f)%4==0 else None),deep=.4)
            if dr:
                k.box('door',a,b,.28,.38,z,z+2.75)
                for u in(a+.1,cx+.06):
                    for q in(.2,1.45):k.box('door',u,u+.66,.24,.28,z+q,z+q+1.05,(1.4,1.3,1.2))
            else:k.box('trim',a-.22,b+.22,-.22,0,bz-.18,bz)
            k.box('trim',a-.18,b+.18,-.12,0,t+.18,t+.32)
    for i,x in enumerate(B):
        if i in(3,4):
            k.cyl('trim',x,-.75,g,g+4.3,.3,.25,16);k.box('trim',x-.38,x+.38,-1.13,-.37,g+4.3,g+4.55);k.box('trim',x-.36,x+.36,-1.1,-.4,g-.0,g+.22)
        k.box('trim',x-.26,x+.26,-.1,0,g,H)
    k.box('trim',B[3]-.6,B[4]+.6,-1.3,0,g+4.55,g+4.9);rail(k,B[3]-.5,B[4]+.5,-1.22,g+4.9)
    k.box('trim',-w/2-.1,w/2+.1,-.16,0,g+4.6,g+4.8);cornice(k,w,d,H)
    k.poly('trim',[(-3.6,-.55,H+.48),(3.6,-.55,H+.48),(0,-.55,H+2.3)]);k.poly('roof',[(3.7,-.6,H+.48),(3.7,4,H+.48),(0,4,H+2.4),(0,-.6,H+2.4)]);k.poly('roof',[(-3.7,4,H+.48),(-3.7,-.6,H+.48),(0,-.6,H+2.4),(0,4,H+2.4)])
    hip(k,-w/2,w/2,0,d,H+.5,2.6,.35);k.box('trim',-.75,.75,1,2.5,H+1.6,H+3.0)   # bell cote with a bell and cross
    for sx in(-.65,.45):
        for sy in(1.05,2.25):k.box('trim',sx,sx+.2,sy,sy+.2,H+3,H+4.5)
    k.box('trim',-.9,.9,.85,2.65,H+4.5,H+4.7);k.cyl('roof',0,1.75,H+4.7,H+5.8,1.05,.05,8,(.7,.8,.95));k.cyl('iron',0,1.75,H+3.5,H+4.1,.34,.16,12,(20,14,5));k.box('iron',-.04,.04,1.71,1.79,H+5.7,H+6.8,(20,14,5));k.box('iron',-.32,.32,1.71,1.79,H+6.3,H+6.4,(20,14,5))
    rear(k,'wall',w,d,g,H,2,6);chimney(k,-w/3,d*.6,H+1.4,1.8);return k
def han():   # the market arcade: seven arches below, a glazed gallery above
    k=K();w=19;d=8;n=7;bw=w/n;g=4.6;H=8.4;dp=3
    k.box('trim',-w/2-.1,w/2+.1,-.05,d,-3,.12,(.75,.72,.68))
    for i in range(n):
        cx=-w/2+(i+.5)*bw;f0=k.f;k.f=lambda v,c=cx:Vector((v.x+c,v.y,v.z));archface(k,'trim',-bw/2,bw/2,g,bw-.62,2.7,0,N=8);k.f=f0
        a=bw/2-.31;arc=[(a*math.cos(math.pi*q/8),2.7+a*.72*math.sin(math.pi*q/8)) for q in range(9)]
        for(p,q)in zip(arc,arc[1:]):k.poly('trim',[(cx+p[0],0,p[1]),(cx+p[0],.5,p[1]),(cx+q[0],.5,q[1]),(cx+q[0],0,q[1])])
        for s in(-1,1):
            q=[(cx+s*a,0,.1),(cx+s*a,.5,.1),(cx+s*a,.5,2.7),(cx+s*a,0,2.7)];k.poly('trim',q if s<0 else q[::-1])
        k.poly('shop' if i%3!=1 else 'dark',[(cx-1.05,dp-.02,.5),(cx+1.05,dp-.02,.5),(cx+1.05,dp-.02,2.8),(cx-1.05,dp-.02,2.8)]);k.box('door',cx-1.15,cx+1.15,dp-.1,dp,.12,.5);k.box('door',cx-1.2,cx+1.2,dp-.14,dp,2.8,3.0)
        for u in(-1.15,-.04,1.07):k.box('door',cx+u,cx+u+.08,dp-.1,dp,.5,2.8)
        k.cyl('iron',cx,1.6,3.25,4.2,.012,.012,5);k.cyl('lit',cx,1.6,2.95,3.25,.1,.13,8);k.cyl('iron',cx,1.6,3.25,3.36,.17,.03,8)
        if i%2==0:
            c=[(1,.4,.3),(.5,.75,.6),(1.1,.85,.5)][i%3]
            for q in range(6):
                u=cx-1.1+q*2.2/6;v=u+2.2/6;cc=c if q%2 else(1.5,1.4,1.2);k.poly('cloth',[(u,-1.3,2.35),(v,-1.3,2.35),(v,-.05,2.95),(u,-.05,2.95)],cc);k.poly('cloth',[(u,-.05,2.93),(v,-.05,2.93),(v,-1.3,2.33),(u,-1.3,2.33)],cc)
        for q in range(2):   # gallery windows
            u=cx-bw/2+q*bw/2;a1,b1,bz,t,c1=k.bay('boards',u,u+bw/2,g+.2,H,-.25,.86,2.2,.75);k.box('timber',a1-.1,b1+.1,-.33,-.25,t,t+.12);k.box('timber',a1-.12,b1+.12,-.37,-.25,bz-.1,bz)
    k.poly('trim',[(-w/2,.12-.0,.13),(w/2,.12,.13),(w/2,dp,.13),(-w/2,dp,.13)],(.8,.76,.7));k.poly('wall',[(-w/2,dp,.1),(w/2,dp,.1),(w/2,dp,g),(-w/2,dp,g)]);k.poly('timber',[(-w/2,dp,g-.1),(w/2,dp,g-.1),(w/2,.4,g-.1),(-w/2,.4,g-.1)],(1.5,1.4,1.3))
    k.box('timber',-w/2-.05,w/2+.05,-.36,.1,g-.05,g+.2);rear(k,'wall',w,d,.1,H,2,6)
    for s in(-1,1):
        q=[(s*w/2,-.25,g),(s*w/2,0,g),(s*w/2,0,H),(s*w/2,-.25,H)];k.poly('boards',q if s>0 else q[::-1])
    hip(k,-w/2,w/2,-.25,d,H+.1,2.3,.6);chimney(k,w/3,d*.6,H+.9,1.6);return k
def dome(k,x,y,z,r,sy=.8,n=20,m=6,studs=1,c=(5.2,5.9,7.0)):
    for j in range(m):
        a0=j*math.pi/2/m;a1=(j+1)*math.pi/2/m;k.cyl('iron',x,y,z+r*sy*math.sin(a0),z+r*sy*math.sin(a1),r*math.cos(a0),max(.021,r*math.cos(a1)),n,c)
    if studs:   # the glass knobs that light a bath
        for j,q in((1,10),(2,8),(3,6),(4,4)):
            a=j*math.pi/2/m+.12
            for i in range(q):
                t=i*2*math.pi/q+j*.3;k.cyl('lit',x+r*math.cos(a)*math.cos(t),y+r*math.cos(a)*math.sin(t),z+r*sy*math.sin(a)-.05,z+r*sy*math.sin(a)+.12,.13,.09,8)
    k.cyl('iron',x,y,z+r*sy-.05,z+r*sy+.8,.06,.03,8,(20,14,5));k.cyl('iron',x,y,z+r*sy+.35,z+r*sy+.5,.13,.13,10,(20,14,5))
def hamam():
    k=K();w=15;d=13;H=5.6
    k.box('trim',-w/2-.15,w/2+.15,-.12,d,-3,.5,(.75,.73,.7))
    for i in range(5):
        x0=-w/2+i*w/5
        if i==2:continue
        a,b,bz,t,cx=k.bay('trim',x0,x0+3,.5,H,0,.9,1.3,2.6,1,'lit' if i==1 else 'dark',deep=.45,sash=0);k.box('trim',a-.16,b+.16,-.12,0,bz-.14,bz)
        for q in range(5):k.box('iron',a+.1+q*.17,a+.12+q*.17,-.04,-.02,bz,t)
    archface_x=lambda:None;f0=k.f;archface(k,'trim',-1.5,1.5,H,1.7,2.4,0)
    k.box('trim',-1.9,-1.5,-.5,0,0,H+.9);k.box('trim',1.5,1.9,-.5,0,0,H+.9);k.box('trim',-1.9,1.9,-.5,0,H-.6,H+.9);k.box('trim',-2.1,2.1,-.62,0,H+.9,H+1.1)   # the tall marble portal
    k.poly('dark',[(-.85,.35,-.2),(.85,.35,-.2),(.85,.35,3.2),(-.85,.35,3.2)]);k.box('door',-.85,.85,.2,.3,0,2.2);k.box('wall',-1.2,1.2,-.54,-.5,H-.4,H+.35,(.35,.6,.75));k.box('trim',-1.3,1.3,-.95,0,-.1,.16)
    for s in(-1,1):q=[(s*w/2,0,.4),(s*w/2,d,.4),(s*w/2,d,H),(s*w/2,0,H)];k.poly('trim',q if s>0 else q[::-1])
    k.poly('trim',[(w/2,d,.4),(-w/2,d,.4),(-w/2,d,H),(w/2,d,H)]);k.box('trim',-w/2-.25,w/2+.25,-.3,d+.2,H,H+.3);k.poly('trim',[(-w/2,0,H+.31),(w/2,0,H+.31),(w/2,d,H+.31),(-w/2,d,H+.31)],(.6,.6,.62))
    k.cyl('trim',-3.2,4.2,H+.3,H+1.7,3.7,3.6,8);dome(k,-3.2,4.2,H+1.7,3.6,.78);k.cyl('trim',3.9,3.4,H+.3,H+1,2.5,2.45,8);dome(k,3.9,3.4,H+1,2.45,.78)
    for x,y,r in((-4.6,10,1.9),(0,10,1.9),(4.6,9.6,1.9)):k.cyl('trim',x,y,H+.3,H+.7,r+.1,r+.05,8);dome(k,x,y,H+.7,r,.75,16,5)
    k.box('trim',w/2-1.6,w/2-.7,d-1.7,d-.8,H,H+6);k.box('trim',w/2-1.75,w/2-.55,d-1.85,d-.65,H+6,H+6.25);return k
def masjid():
    k=K();w=10;d=10;H=6.4
    k.box('trim',-w/2-.1,w/2+.1,-.1,d,-6,.6,(.75,.73,.7))
    for i in range(4):
        x0=-w/2+i*2.5;dr=i==1;a,b,bz,t,cx=k.bay('trim',x0,x0+2.5,.6,3.5,0,1.35 if dr else 1.05,2.3 if dr else 1.7,0 if dr else .7,.9,'dark' if dr else 'lit',deep=.35)
        if dr:k.box('door',a,b,.22,.3,.6,2.5);k.box('trim',a-.3,b+.3,-.9,0,0,.3);k.box('trim',a-.15,b+.15,-.45,0,.3,.6)
        else:
            for q in range(6):k.box('iron',a+.08+q*.17,a+.1+q*.17,-.04,-.02,bz,t)
        a,b,bz,t,cx=k.bay('trim',x0,x0+2.5,3.5,H,0,.95,1.5,.6,1,'lit' if i%2 else 'dark',deep=.3);k.box('trim',a-.14,b+.14,-.1,0,bz-.12,bz)
    k.box('trim',-w/2-.05,w/2+.05,-.1,0,3.4,3.6);rear(k,'trim',w,d,.6,H,2,3);hip(k,-w/2,w/2,0,d,H+.12,2.9,.95);k.cyl('iron',0,d/2,H+2.8,H+3.9,.05,.03,8,(20,14,5))
    x,y=w/2-.9,1.0   # a short minaret with one balcony
    k.box('trim',x-.85,x+.85,y-.85,y+.85,-3,H+1);k.cyl('trim',x,y,H+1,H+1.9,.95,.7,12);k.cyl('trim',x,y,H+1.9,H+8,.66,.6,14);k.cyl('trim',x,y,H+7.2,H+8,.62,1.15,14);k.cyl('trim',x,y,H+8,H+8.15,1.2,1.2,14)
    for i in range(14):
        a=i*2*math.pi/14;k.box('iron',x+1.1*math.cos(a)-.025,x+1.1*math.cos(a)+.025,y+1.1*math.sin(a)-.025,y+1.1*math.sin(a)+.025,H+8.15,H+8.95,(4,4,4))
    k.cyl('iron',x,y,H+8.92,H+8.98,1.14,1.14,14,(4,4,4));k.cyl('trim',x,y,H+8.1,H+10.4,.5,.48,14);k.cyl('roof',x,y,H+10.4,H+13.2,.66,.03,14,(.65,.75,.95));k.cyl('iron',x,y,H+13.1,H+14.1,.04,.02,6,(20,14,5));return k
def gwall():   # a garden wall with a tiled coping, a small gate and something green leaning over
    k=K();w=6;H=2.9
    k.poly('wall',[(-3,0,-3),(-1.05,0,-3),(-1.05,0,H),(-3,0,H)]);k.poly('wall',[(.05,0,-3),(3,0,-3),(3,0,H),(.05,0,H)]);k.poly('wall',[(-1.05,0,2.3),(.05,0,2.3),(.05,0,H),(-1.05,0,H)]);k.poly('wall',[(3,.4,-3),(-3,.4,-3),(-3,.4,H),(3,.4,H)])
    k.box('door',-1.05,.05,.1,.2,-3,2.3)
    for q in range(4):k.box('door',-1.0+q*.27,-.78+q*.27,.06,.1,.1,2.2,(1.4,1.3,1.2))
    for u in(-1.2,.05):k.box('trim',u,u+.15,-.07,.1,-.3,2.45)
    k.box('trim',-1.3,.3,-.12,.1,2.45,2.65);k.box('trim',-1.3,.3,-.35,0,-.2,.12)
    for s in(-1,1):q=[(-3,.2+s*.45,H-.05),(3,.2+s*.45,H-.05),(3,.2,H+.3),(-3,.2,H+.3)];k.poly('roof',q if s<0 else q[::-1])
    for q in range(34):
        x=random.uniform(.6,2.9);g=random.uniform(.8,1.2);k.blob('leaf',x,random.uniform(-.25,.5),H+random.uniform(-.75,.75),random.uniform(.22,.4),(g,g*1.05,g*.9))
    return k
def flank(m,w,fl,g,fh,H):   # windows for a side wall, set a finger's breadth in front of the plain one
    k=K();k.box('trim',-w/2,w/2,-.06,0,-3,.5,(.75,.73,.7))
    for f in range(fl):
        z=.5 if f==0 else g+(f-1)*fh;t1=g if f==0 else z+fh
        for i in range(3):
            x0=-w/2+i*w/3
            if random.random()<(.45 if f else .3):k.poly(m,[(x0,0,z),(x0+w/3,0,z),(x0+w/3,0,t1),(x0,0,t1)]);continue
            a,b,bz,t,cx=k.bay(m,x0,x0+w/3,z,t1,0,.9,1.55,1.1 if f==0 else .8,deep=.12);fr='trim' if m=='wall' else 'timber';k.box(fr,a-.14,b+.14,-.12,0,bz-.12,bz);k.box(fr,a-.14,b+.14,-.08,0,t,t+.12)
            if f==0:
                for q in range(5):k.box('iron',a+.08+q*.17,a+.1+q*.17,-.05,-.03,bz,t)
            elif random.random()<.6:shutters(k,a,b,bz,t,0)
            else:plants(k,a,b,-.14,bz,.5)
        if f:k.box('trim' if m=='wall' else 'timber',-w/2,w/2,-.05,0,z-.07,z+.07)
    for u in(-w/2,w/2-.03):k.poly(m,[(u,0,-1),(u+.03,0,-1),(u+.03,0,H),(u,0,H)])
    pipe(k,w/2-.4,.2,H-.4,-.1)
    for q in range(20):k.blob('leaf',-w/2+.5+random.uniform(-.4,.5)*(1+q/14),-.08,.2+q*.22,random.uniform(.16,.32),(.85,.95,.7))
    return k
def bg(m,w,d,g,fh,fl,n,h):   # plain houses for the rows behind: true roofs and windows, few faces
    k=K();H=g+fh*fl
    for a in range(4):
        W,D=(w,d) if a%2==0 else(d,w);c,s=round(math.cos(a*math.pi/2)),round(math.sin(a*math.pi/2));k.f=lambda v,c=c,s=s:Vector((v.x*c-v.y*s,v.x*s+v.y*c+d/2,v.z));nb=n if a%2==0 else max(2,n-1);y=-D/2
        k.poly(m,[(-W/2,y,-6),(W/2,y,-6),(W/2,y,H),(-W/2,y,H)])
        for f in range(fl+1):
            z=(g-2.2 if f==0 else g+(f-1)*fh+.8)
            for i in range(nb):
                x=-W/2+(i+.5)*W/nb;q='lit' if random.random()<.3 else 'dark';k.box('trim' if m=='wall' else 'timber',x-.58,x+.58,y-.05,y,z-.12,z+1.72);k.poly(q,[(x-.45,y-.06,z),(x+.45,y-.06,z),(x+.45,y-.06,z+1.6),(x-.45,y-.06,z+1.6)])
    k.f=lambda v:v;x0,x1,y0,y1=-w/2-.5,w/2+.5,-.5,d+.5;mm=min(x1-x0,y1-y0)/2;cx=0;cy=d/2;z=H
    if w>=d:A,B=(x0+mm,cy,z+h),(x1-mm,cy,z+h);F=[[(x0,y0,z),(x1,y0,z),B,A],[(x1,y1,z),(x0,y1,z),A,B],[(x1,y0,z),(x1,y1,z),B],[(x0,y1,z),(x0,y0,z),A]]
    else:A,B=(cx,y0+mm,z+h),(cx,y1-mm,z+h);F=[[(x0,y0,z),(x1,y0,z),A],[(x1,y1,z),(x0,y1,z),B],[(x1,y0,z),(x1,y1,z),B,A],[(x0,y1,z),(x0,y0,z),A,B]]
    for f in F:k.poly('roof',f)
    k.box('timber' if m!='wall' else 'trim',x0,x1,y0,y1,z-.16,z);k.box('wall',w*.2,w*.2+.6,d*.4,d*.4+.6,z+.4,z+h+1.2,(.75,.5,.42));return k
def arcade():   # one bay of a covered passage in the Paris manner: shop front below, tall window above, half of the glass roof on iron ribs
    k=K();w=5.5;H=7.4
    k.poly('wall',[(-w/2,.25,0),(w/2,.25,0),(w/2,.25,H),(-w/2,.25,H)]);k.box('trim',-w/2,w/2,.0,.25,0,.3,(.8,.77,.72))
    for s in(-1,1):
        x=s*(w/2-.22);k.box('trim',x-.2,x+.2,-.08,.25,.0,.5);k.box('trim',x-.15,x+.15,-.03,.25,.5,3.7);k.box('trim',x-.21,x+.21,-.1,.25,3.7,3.95)
    k.box('door',-w/2+.45,w/2-.45,.06,.2,.3,.85);k.poly('shop',[(-w/2+.5,.12,.85),(w/2-.5,.12,.85),(w/2-.5,.12,3.0),(-w/2+.5,.12,3.0)])
    for u in(-w/2+.45,-.75,.68,w/2-.52):k.box('door',u,u+.07,.04,.16,.85,3.05)
    k.box('door',-w/2+.45,w/2-.45,.0,.2,3.0,3.5);k.box('trim',-w/2,w/2,-.14,.25,3.95,4.2)
    for x in(-1.25,1.25):
        a,b=x-.6,x+.6;N=8;k.poly('lit' if x<0 else 'dark',[(a,.2,4.7),(b,.2,4.7)]+[(x+.6*math.cos(math.pi*i/N),.2,6.0+.5*math.sin(math.pi*i/N)) for i in range(N+1)])
        k.box('trim',a-.12,b+.12,.08,.25,4.55,4.7);k.box('trim',x-.03,x+.03,.12,.2,4.7,6.45);k.box('trim',a,b,.12,.2,5.55,5.62)
        for u in(a-.12,b):k.box('trim',u,u+.12,.1,.25,4.7,6.0)
    k.box('trim',-w/2,w/2,-.2,.25,H-.25,H)
    R=2.25   # the roof: a quarter circle up to the middle of the passage
    for j in range(6):
        a0=j*math.pi/12;a1=(j+1)*math.pi/12;p0=(-R+R*math.cos(a0),H+R*.62*math.sin(a0));p1=(-R+R*math.cos(a1),H+R*.62*math.sin(a1))
        for i in range(6):
            x=-w/2+i*w/5
            if i<5:k.poly('lit',[(x+.03,p0[0],p0[1]),(x+w/5-.03,p0[0],p0[1]),(x+w/5-.03,p1[0],p1[1]),(x+.03,p1[0],p1[1])][::-1],(.35,.4,.55)) if False else None
            k.poly('iron',[(x-.03,p0[0],p0[1]),(x+.03,p0[0],p0[1]),(x+.03,p1[0],p1[1]),(x-.03,p1[0],p1[1])],(3,3.4,3.2));k.poly('iron',[(x-.03,p0[0],p0[1]),(x-.03,p1[0],p1[1]),(x+.03,p1[0],p1[1]),(x+.03,p0[0],p0[1])],(3,3.4,3.2))
        k.box('iron',-w/2,w/2,p1[0]-.02,p1[0]+.02,p1[1]-.02,p1[1]+.02,(3,3.4,3.2))
    k.cyl('iron',0,-R+.05,H-1.3,H+R*.6,.012,.012,5);k.cyl('lit',0,-R+.05,H-1.7,H-1.35,.16,.2,8);k.cyl('iron',0,-R+.05,H-1.35,H-1.2,.24,.04,8);return k
L=[('arcade',arcade),('pass1',pass1),('passw',passw),('stone5',stone5),('stone6',stone6),('wood5',wood5),('wood6',wood6),('school',school),('han',han),('hamam',hamam),('masjid',masjid),('gwall',gwall),
('flanks',lambda:flank('wall',8.7,4,4.1,3.3,14)),('flankw',lambda:flank('boards',7.8,2,3.1,2.9,6)),('bgs1',lambda:bg('wall',10,9,4,3.4,3,3,2.2)),('bgs2',lambda:bg('wall',8.5,9.5,4,3.4,2,3,2.4)),('bgw1',lambda:bg('boards',8,8.5,3.1,3,2,3,2.4)),('bgw2',lambda:bg('boards',7,8,3.1,3,1,2,2.1))]
x=0
for n,fn in L:
    k=fn();k.f=lambda v:v;o=commit(n,k,20 if n[:2]!='bg' else 10);o.location.x=x;x+=20
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
for o in bpy.data.objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
