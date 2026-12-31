# Alessandro Conti: buildings of the Armenian quarter (Pera, Galata), as they stood about 1915.
# blender -b --python quarter.py -- out.glb   Front faces -Y, 1 unit = 1 metre.
import bpy, sys, math, random
from mathutils import Vector
from mathutils.bvhtree import BVHTree
random.seed(1915)
OUT=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
MATS={}
for n,c in dict(wall=(.8,.74,.64),boards=(.6,.45,.32),trim=(.85,.79,.68),roof=(.5,.22,.14),timber=(.25,.15,.09),lit=(1,.6,.25),dark=(.05,.07,.11),iron=(.04,.04,.05),leaf=(.13,.25,.08),cloth=(.6,.15,.1),door=(.22,.16,.1),shop=(1,.7,.4),shutter=(.3,.4,.35)).items():
    m=bpy.data.materials.new(n);m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);MATS[n]=m
class K:
    def __init__(s):s.p=[];s.f=lambda v:v
    def poly(s,m,vs,c=(1,1,1)):s.p.append((m,[Vector(s.f(Vector(v))) for v in vs],c))
    def box(s,m,x0,x1,y0,y1,z0,z1,c=(1,1,1)):
        P=lambda i,j,k:((x0,x1)[i],(y0,y1)[j],(z0,z1)[k])
        for q in(((0,0,0),(1,0,0),(1,0,1),(0,0,1)),((1,1,0),(0,1,0),(0,1,1),(1,1,1)),((1,0,0),(1,1,0),(1,1,1),(1,0,1)),((0,1,0),(0,0,0),(0,0,1),(0,1,1)),((0,0,1),(1,0,1),(1,1,1),(0,1,1)),((0,1,0),(1,1,0),(1,0,0),(0,0,0))):s.poly(m,[P(*a) for a in q],c)
    def cyl(s,m,x,y,z0,z1,r0,r1=None,n=10,c=(1,1,1)):
        r1=r0 if r1 is None else r1;a=[(math.cos(i*2*math.pi/n),math.sin(i*2*math.pi/n)) for i in range(n)]
        for i in range(n):
            p,q=a[i],a[(i+1)%n];s.poly(m,[(x+p[0]*r0,y+p[1]*r0,z0),(x+q[0]*r0,y+q[1]*r0,z0),(x+q[0]*r1,y+q[1]*r1,z1),(x+p[0]*r1,y+p[1]*r1,z1)],c)
        if r1>.02:s.poly(m,[(x+p[0]*r1,y+p[1]*r1,z1) for p in a],c)
    def blob(s,m,x,y,z,r,c=(1,1,1),n=6):
        # crossed cards carrying a photograph of a real shrub
        for i in range(3):
            a=random.uniform(0,math.pi);t=random.uniform(-.5,.5);q=r*random.uniform(1.5,2.1);ux,uy=math.cos(a)*q,math.sin(a)*q*.6;tx,ty=-math.sin(a)*q*math.sin(t),math.cos(a)*q*math.sin(t);h=q*math.cos(t)
            v=[(x-ux-tx,y-uy-ty,z-h),(x+ux-tx,y+uy-ty,z-h),(x+ux+tx,y+uy+ty,z+h),(x-ux+tx,y-uy+ty,z+h)];s.p.append((m,[Vector(s.f(Vector(w))) for w in v],c,((0,0),(1,0),(1,1),(0,1))))
    # wall panel with a real recessed opening
    def bay(s,m,x0,x1,z0,z1,y,ow,oh,oz,arch=0,glass=None,frame='timber',deep=.24,sash=1):
        cx=(x0+x1)/2;a,b=cx-ow/2,cx+ow/2;bz=z0+oz;top=bz+oh;rise=ow/2*arch;sp=top-rise;N=8 if arch else 1
        arc=[(b-(b-a)*i/N,sp+rise*math.sin(math.pi*i/N)) for i in range(N+1)]
        s.poly(m,[(x0,y,z0),(a,y,z0),(a,y,z1),(x0,y,z1)]);s.poly(m,[(b,y,z0),(x1,y,z0),(x1,y,z1),(b,y,z1)])
        s.poly(m,[(a,y,z0),(b,y,z0),(b,y,bz),(a,y,bz)])
        for(p,q)in zip(arc,arc[1:]):s.poly(m,[(q[0],y,q[1]),(p[0],y,p[1]),(p[0],y,z1),(q[0],y,z1)])
        ring=[(a,bz),(b,bz)]+arc
        for(p,q)in zip(ring,ring[1:]+ring[:1]):
            if p!=q:s.poly('trim',[(q[0],y,q[1]),(q[0],y+deep,q[1]),(p[0],y+deep,p[1]),(p[0],y,p[1])])
        g=glass or('lit' if random.random()<.34 else 'dark');s.poly(g,[(p[0],y+deep,p[1]) for p in ring])
        if sash:
            t=.045;yy=y+deep-.05
            for(u,v)in((a,a+t),(b-t,b),(cx-t/2,cx+t/2)):s.box(frame,u,v,yy,yy+.05,bz,sp)
            for w in(bz,bz+(sp-bz)*.62,sp-t):s.box(frame,a,b,yy,yy+.05,w,w+t)
        return a,b,bz,top,cx
def rail(k,x0,x1,y,z,h=.95):
    k.box('iron',x0,x1,y-.025,y+.025,z+h-.05,z+h);k.box('iron',x0,x1,y-.02,y+.02,z+.06,z+.1)
    n=int((x1-x0)/.17)
    for i in range(n+1):
        x=x0+(x1-x0)*i/n;k.box('iron',x-.012,x+.012,y-.012,y+.012,z,z+h)
def plants(k,x0,x1,y,z,hang=.6):
    for i in range(int((x1-x0)/.32)):
        x=x0+.16+i*.32
        if random.random()<.8:
            g=random.uniform(.8,1.3);k.blob('leaf',x,y,z+.1,random.uniform(.14,.24),(g,g,g))
            if random.random()<hang:
                for j in range(random.randint(1,4)):k.blob('leaf',x+random.uniform(-.1,.1),y-.05,z-.15-j*.24,random.uniform(.1,.17),(g*.8,g*.8,g*.8))
def hip(k,x0,x1,y0,y1,z,h,over=.6):
    x0-=over;x1+=over;y0-=over;y1+=over;m=min(x1-x0,y1-y0)/2;cy=(y0+y1)/2;cx=(x0+x1)/2
    if x1-x0>y1-y0:A,B=(x0+m,cy,z+h),(x1-m,cy,z+h);F=[[(x0,y0,z),(x1,y0,z),B,A],[(x1,y1,z),(x0,y1,z),A,B],[(x1,y0,z),(x1,y1,z),B],[(x0,y1,z),(x0,y0,z),A]]
    else:A,B=(cx,y0+m,z+h),(cx,y1-m,z+h);F=[[(x0,y0,z),(x1,y0,z),A],[(x1,y1,z),(x0,y1,z),B],[(x1,y0,z),(x1,y1,z),B,A],[(x0,y1,z),(x0,y0,z),A,B]]
    for f in F:k.poly('roof',f)
    k.box('timber',x0,x1,y0,y1,z-.14,z)
    for i in range(int((x1-x0)/.5)):k.box('timber',x0+.2+i*.5,x0+.3+i*.5,y0,y0+over+.1,z-.3,z-.14)
def chimney(k,x,y,z,h=1.6):k.box('wall',x-.32,x+.32,y-.32,y+.32,z,z+h,(.75,.5,.42));k.box('trim',x-.4,x+.4,y-.4,y+.4,z+h,z+h+.14);k.cyl('roof',x,y,z+h+.14,z+h+.5,.13)
def carpet(k,x,y,z):
    c=random.choice([(1,.35,.3),(.35,.5,.8),(1,.8,.5)]);k.box('cloth',x-.5,x+.5,y-.05,y,z-1.3,z,c);k.box('cloth',x-.36,x+.36,y-.056,y-.05,z-1.14,z-.16,(1.3,1.1,.8));k.box('cloth',x-.24,x+.24,y-.062,y-.056,z-1,z-.3,c)
def shutters(k,a,b,bz,t,y):
    w=(b-a)/2;c=(1,1,1);shut=random.random()<.18
    for s in(-1,1):
        u=(a if s<0 else b-w) if shut else (a-.05-w if s<0 else b+.05);yy=y+.06 if shut else y-.02
        for q in((u,u+.06,bz,t),(u+w-.06,u+w,bz,t),(u,u+w,bz,bz+.07),(u,u+w,t-.07,t),(u,u+w,(bz+t)/2-.03,(bz+t)/2+.03)):k.box('shutter',q[0],q[1],yy-.055,yy,q[2],q[3],c)
        n=int((t-bz)/.1)
        for i in range(1,n):
            z=bz+i*(t-bz)/n;k.poly('shutter',[(u+.05,yy-.045,z-.045),(u+w-.05,yy-.045,z-.045),(u+w-.05,yy-.012,z+.045),(u+.05,yy-.012,z+.045)],(.85,.85,.85))
def pipe(k,x,z0,z1,y=-.12):
    k.cyl('iron',x,y,z0,z1,.055,n=8,c=(3.2,3,2.7))
    for q in range(int((z1-z0)/2.2)):k.cyl('iron',x,y,z0+1+q*2.2,z0+1.08+q*2.2,.08,n=8,c=(2.6,2.4,2.2))
    k.box('iron',x-.13,x+.13,y-.1,y+.1,z1-.25,z1,(3,2.8,2.6))
def back(k,m,w,d,z0,z1):
    k.poly(m,[(w/2,0,z0),(w/2,d,z0),(w/2,d,z1),(w/2,0,z1)]);k.poly(m,[(-w/2,d,z0),(-w/2,0,z0),(-w/2,0,z1),(-w/2,d,z1)]);k.poly(m,[(w/2,d,z0),(-w/2,d,z0),(-w/2,d,z1),(w/2,d,z1)])

def stone(w,bays,fl,arch,bow,mansard):
    k=K();d=9;g=4.1;fh=3.5;bw=w/bays;H=g+fl*fh
    k.box('trim',-w/2-.06,w/2+.06,-.08,d,-5,.35,(.75,.73,.7))
    for i in range(bays):
        x0=-w/2+i*bw;door=i==(bays-1 if bow else 0)
        a,b,bz,t,cx=k.bay('trim',x0,x0+bw,.35,g,0,bw*.7,3.05 if door else 2.6,0 if door else .45,.55 if arch else 0,'shop' if not door else 'dark',deep=.42)
        if door:
            k.box('door',a,b,.3,.4,.35,2.75)
            for u in(a+.1,cx+.06):
                for z in(.55,1.65):k.box('door',u,u+bw*.35-.2,.26,.3,z,z+.9,(1.4,1.3,1.2))
            k.box('trim',a-.1,b+.1,-.5,0,0,.18)
        else:k.box('door',a,b,.2,.4,.8,1.25)
        k.box('trim',cx-.14,cx+.14,-.12,0,t-.05,t+.4)
        if random.random()<.45 and not door:
            c=random.choice([(1,.4,.3),(.5,.75,.6),(1.1,.85,.5)]);y=-1.5;zz=3.3
            for q in range(8):
                u=a-.2+q*(b-a+.4)/8;v=u+(b-a+.4)/8;cc=c if q%2 else (1.5,1.4,1.2);k.poly('cloth',[(u,y,zz-.75),(v,y,zz-.75),(v,-.02,zz),(u,-.02,zz)],cc);k.poly('cloth',[(u,-.02,zz-.03),(v,-.02,zz-.03),(v,y,zz-.78),(u,y,zz-.78)],cc);k.poly('cloth',[(u,y,zz-.98),(v,y,zz-.98),(v,y,zz-.75),(u,y,zz-.75)],cc)
    k.box('trim',-w/2-.15,w/2+.15,-.28,d,g-.05,g+.22)
    for f in range(fl):
        z=g+f*fh
        for i in range(bays):
            x0=-w/2+i*bw;isb=bow and i==bays//2 and f<fl-1;y=0
            if isb:
                y=-1.05;k.poly('wall',[(x0,0,z),(x0,y,z),(x0,y,z+fh),(x0,0,z+fh)]);k.poly('wall',[(x0+bw,y,z),(x0+bw,0,z),(x0+bw,0,z+fh),(x0+bw,y,z+fh)])
                if f==0:
                    k.box('trim',x0-.1,x0+bw+.1,y-.1,0,z,z+.25)
                    for u in(x0+.2,x0+bw-.45):
                        for q in range(4):k.box('trim',u,u+.25,y+.05+q*.22,0,z-.24*(q+1),z-.24*q)
                if f==fl-2:k.box('trim',x0-.15,x0+bw+.15,y-.15,0,z+fh-.1,z+fh+.12);rail(k,x0,x0+bw,y,z+fh+.12)
            a,b,bz,t,cx=k.bay('wall',x0,x0+bw,z,z+fh,y,min(1.25,bw*.46),2.15,.7,.5 if arch and f%2==0 else 0)
            k.box('trim',a-.22,b+.22,y-.2,y,bz-.16,bz)
            for u in(a-.16,b+.02):k.box('trim',u,u+.14,y-.07,y,bz,t-.1)
            if f==0:
                k.box('trim',a-.28,b+.28,y-.24,y,t+.1,t+.24);k.poly('trim',[(a-.28,y-.2,t+.24),(b+.28,y-.2,t+.24),(cx,y-.2,t+.68)]);k.poly('trim',[(b+.28,y-.2,t+.24),(b+.28,y,t+.24),(cx,y,t+.68),(cx,y-.2,t+.68)]);k.poly('trim',[(cx,y-.2,t+.68),(cx,y,t+.68),(a-.28,y,t+.24),(a-.28,y-.2,t+.24)])
            else:k.box('trim',cx-.12,cx+.12,y-.14,y,t-.02,t+.34);k.box('trim',a-.2,b+.2,y-.12,y,t+.3,t+.4)
            r=random.random()
            if not isb and r<.34:
                k.box('trim',a-.4,b+.4,-1,0,bz-.3,bz-.14);rail(k,a-.4,b+.4,-.97,bz-.14)
                for u in(a-.2,b-.02):k.box('trim',u,u+.2,-.7,0,bz-.55,bz-.3)
                plants(k,a-.3,b+.3,-.86,bz-.05)
            if not isb and r>=.34 and not(arch and f%2==0) and random.random()<.7:shutters(k,a,b,bz,t,y)
            if isb or r<.34:pass
            elif r<.46:carpet(k,cx,y-.2,bz)
            elif r<.62:plants(k,a,b,y-.14,bz+.02,.4)
        if f:k.box('trim',-w/2-.03,w/2+.03,-.08,0,z-.1,z+.08)
        for u in(-w/2,w/2-.4):
            for q in range(5):k.box('trim',u-.03,u+.43,-.06,0,z+.12+q*.7,z+.6+q*.7)
    back(k,'wall',w,d,g,H);pipe(k,-w/2+.52,.2,H-.1)
    for i in range(bays):  # shop lamps on brackets
        if i%2:x=-w/2+i*bw;k.box('iron',x-.02,x+.02,-.7,-.1,3.32,3.36);k.cyl('iron',x,-.68,3.02,3.3,.13,.05,8);k.cyl('lit',x,-.68,2.86,3.02,.07,.1,8)
    k.box('trim',-w/2-.5,w/2+.5,-.6,d+.2,H+.28,H+.5);k.box('trim',-w/2-.2,w/2+.2,-.25,d,H,H+.28)
    n=int(w/.45)
    for i in range(n):u=-w/2+(i+.25)*w/n;k.box('trim',u,u+.2,-.5,0,H+.06,H+.28)
    if mansard:
        z=H+.5
        for q in((-w/2,.1,w/2,.1),(w/2,.1,w/2,d),(w/2,d,-w/2,d),(-w/2,d,-w/2,.1)):
            s=lambda x,y:(x*(1-1.6/w),y+(1 if y<1 else -1));A=s(q[0],q[1]);B=s(q[2],q[3]);k.poly('roof',[(q[0],q[1],z),(q[2],q[3],z),(*B,z+2.6),(*A,z+2.6)],(.7,.8,1))
        k.box('trim',-w/2+.8,w/2-.8,1.1,d-1,z+2.6,z+2.75)
        for i in range(bays):x=-w/2+bw*(i+.5);k.box('trim',x-.7,x+.7,-.05,1,z,z+1.9);k.poly('lit' if i%2 else 'dark',[(x-.45,-.07,z+.2),(x+.45,-.07,z+.2),(x+.45,-.07,z+1.6),(x-.45,-.07,z+1.6)]);k.box('trim',x-.85,x+.85,-.2,1.1,z+1.9,z+2.05)
        chimney(k,-w/4,d/2,z+2.7)
    else:
        for i in range(int(w/.4)):k.cyl('trim',-w/2+.2+i*.4,-.05,H+.5,H+1.15,.09,.06,6)
        k.box('trim',-w/2-.1,w/2+.1,-.2,.1,H+1.15,H+1.32);k.box('trim',-w/2,w/2,.1,d,H+.4,H+.55,(.7,.66,.6));chimney(k,w/4,d/2,H+.5,2);plants(k,-w/2+.3,0,.35,H+.7,0)
        for x in(-w/2+1,w/2-3):  # drying line on the roof terrace
            k.box('timber',x,x+.08,2,2.08,H+.5,H+2.5)
        for i in range(4):k.box('cloth',-w/2+1.4+i*1.1,-w/2+2.1+i*1.1,2.03,2.05,H+1.4,H+2.4,(1.6,1.5,1.35))
        k.box('iron',-w/2+1,w/2-3,2.03,2.05,H+2.4,H+2.42)
    return k

def wood(w,bays,fl,bayw,double):
    k=K();d=8;g=3.1;fh=3.1;bw=w/bays;H=g+fl*fh
    k.box('trim',-w/2-.04,w/2+.04,-.05,d,-6,.6,(.7,.67,.62))
    for i in range(bays):
        x0=-w/2+i*bw;door=i==0
        a,b,bz,t,cx=k.bay('boards',x0,x0+bw,.6,g,0,1.25 if door else .95,2.1 if door else 1.25,0 if door else .75,0,'dark' if door else None)
        if door:
            k.box('door',a,b,.14,.22,.6,2.55)
            for u in(a+.08,cx+.05):
                for z in(.7,1.3,1.9):k.box('door',u,u+.48,.1,.14,z,z+.5,(1.35,1.25,1.15))
            k.box('trim',a-.2,b+.2,-.6,0,0,.3);k.box('trim',a-.1,b+.1,-.3,0,.3,.6)
        else:
            for q in range(6):k.box('iron',a+.08+q*.155,a+.1+q*.155,-.05,-.03,bz,t)
            k.box('iron',a,b,-.05,-.03,bz+.6,bz+.63)
        for u in(a-.12,b):k.box('timber',u,u+.12,-.06,0,.6 if door else bz-.1,t+.1)
        k.box('timber',a-.16,b+.16,-.1,0,t,t+.13)
    back(k,'boards',w,d,.6,H)
    out=[0]*fl
    for f in range(fl):
        z=g+f*fh;y=-.75-(.35*f if double else 0);n=max(1,round(bayw/1.35));x0=-bayw/2
        # flat wall beside the cumba
        for s,(u,v)in enumerate(((-w/2,-bayw/2),(bayw/2,w/2))):
            if v-u>1.3:
                a,b,bz,t,cx=k.bay('boards',u,v,z,z+fh,0,.8,1.6,.8);k.box('timber',a-.12,b+.12,-.08,0,t,t+.12);k.box('timber',a-.12,b+.12,-.12,0,bz-.1,bz)
                for uu in(a-.42,b+.02):
                    k.box('timber',uu,uu+.4,-.07,-.02,bz,t,(1.6,2,1.7))
                    for q in range(8):k.box('timber',uu+.04,uu+.36,-.09,-.07,bz+.08+q*.19,bz+.17+q*.19,(1.3,1.7,1.4))
            else:k.poly('boards',[(u,0,z),(v,0,z),(v,0,z+fh),(u,0,z+fh)])
        for i in range(n):
            u=x0+i*bayw/n;a,b,bz,t,cx=k.bay('boards',u,u+bayw/n,z,z+fh,y,.84,1.75,.72)
            k.box('timber',a-.14,b+.14,y-.1,y,t,t+.14);k.box('timber',a-.14,b+.14,y-.14,y,bz-.1,bz)
            for uu in(a-.1,b):k.box('timber',uu,uu+.1,y-.05,y,bz,t)
            if random.random()<.7:   # kafes, the lattice screen
                hh=bz+(1.75*.55);m=8
                k.box('timber',a,b,y-.09,y-.05,hh-.05,hh)
                for q in range(-m,m):
                    for s in(1,-1):
                        x1=a+(q/m)*.96;pts=[];L=hh-bz
                        p0=(x1 if s>0 else x1+L,bz);p1=(x1+L if s>0 else x1,hh)
                        def clip(p,r):
                            (xa,za),(xb,zb)=p,r;res=[]
                            for X in(a,b):
                                if(xa-X)*(xb-X)<0:res.append((X,za+(zb-za)*(X-xa)/(xb-xa)))
                            res+= [c for c in(p,r) if a<=c[0]<=b];return res
                        c=clip(p0,p1)
                        if len(c)>1:(xa,za),(xb,zb)=c[0],c[1];k.poly('timber',[(xa-.013,y-.08,za),(xa+.013,y-.08,za),(xb+.013,y-.08,zb),(xb-.013,y-.08,zb)] if zb>za else [(xb-.013,y-.08,zb),(xb+.013,y-.08,zb),(xa+.013,y-.08,za),(xa-.013,y-.08,za)])
            elif random.random()<.4:plants(k,a,b,y-.18,bz,.5)
        for u in(-bayw/2,bayw/2):
            vs=[(u,0,z),(u,y,z),(u,y,z+fh),(u,0,z+fh)];k.poly('boards',vs if u<0 else vs[::-1])
            k.box('timber',u-.09,u+.09,y-.06,y+.1,z,z+fh)
        prev=y+.35 if double and f else 0
        k.poly('timber',[(-bayw/2,prev,z),(bayw/2,prev,z),(bayw/2,y,z),(-bayw/2,y,z)]);k.box('timber',-bayw/2-.1,bayw/2+.1,y-.1,y+.05,z-.06,z+.16)
        if f==0 or double:
            for i in range(n+1):   # curved brackets
                u=-bayw/2+.05+i*(bayw-.24)/n
                for q in range(5):
                    a0=q*math.pi/10;a1=(q+1)*math.pi/10;r=abs(y-prev)
                    k.box('timber',u,u+.13,prev-r*math.sin(a1)-.0,prev-r*math.sin(a0)*.6+.02,z-r*math.cos(a0)*1.1-.02,z-r*math.cos(a1)*1.1)
        k.box('timber',-w/2-.05,w/2+.05,-.09,.02,z-.08,z+.12);k.last=y
    for u in(-w/2,w/2-.16):k.box('timber',u-.03,u+.19,-.07,.02,.6,H)
    hip(k,-w/2,w/2,k.last if bayw>w*.55 else -.3,d,H+.14,2.1,.75);chimney(k,-w/4,d*.6,H+.8,2.3)
    # vine climbing the corner
    x=w/2-.3
    for q in range(26):k.blob('leaf',x+random.uniform(-.5,.4)*(.4+q/20),-.12,.4+q*.24,random.uniform(.16,.34),(1,1.1,.9) if q%3 else (.7,.8,.6))
    return k

def church():
    k=K();w=19;d=16;H=11   # Holy Trinity, 1838: a western, neoclassical front without Armenian drum or cone
    k.box('trim',-w/2-.6,w/2+.6,-3.4,0,-2,.2);k.box('trim',-w/2-.3,w/2+.3,-3,0,.2,.4);k.box('trim',-w/2,w/2,-2.6,0,.4,.6)
    for i in range(5):
        x0=-w/2+i*w/5;c=i==2
        a,b,bz,t,cx=k.bay('wall',x0,x0+w/5,.6,6.6,0,2.2 if c else 1.5,4.3 if c else 3.6,0 if c else 1,1,'dark' if c else 'lit',deep=.5)
        if c:
            k.box('door',a,b,.35,.45,.6,3.8)
            for u in(a+.1,cx+.08):
                for z in(.8,1.8,2.8):k.box('door',u,u+.92,.3,.35,z,z+.8,(1.5,1.35,1.2))
        else:k.box('trim',a-.2,b+.2,-.25,0,bz-.2,bz)
        a,b,bz,t,cx=k.bay('wall',x0,x0+w/5,6.6,H,0,1.4,2.4,.8,1,'lit' if i%2==0 else 'dark',deep=.4);k.box('trim',a-.2,b+.2,-.2,0,bz-.18,bz)
    for i in range(6):
        x=-w/2+.45+i*(w-.9)/5
        k.box('trim',x-.62,x+.62,-2.35,-1.1,.6,1.1);k.cyl('trim',x,-1.72,1.1,9.4,.46,.38,18);k.box('trim',x-.6,x+.6,-2.3,-1.12,9.4,9.65);k.box('trim',x-.7,x+.7,-2.4,-1.02,9.65,9.9);k.box('trim',x-.4,x+.4,-.12,0,.6,9.9)
    k.box('trim',-w/2-.5,w/2+.5,-2.5,0,9.9,10.7);k.box('trim',-w/2-.8,w/2+.8,-2.9,0,10.7,11)
    k.poly('trim',[(-w/2-.8,-2.4,11),(w/2+.8,-2.4,11),(0,-2.4,14.6)]);k.poly('trim',[(-w/2-.8,-2.9,11),(0,-2.9,14.8),(0,-2.4,14.6),(-w/2-.8,-2.4,11)][::-1]);k.poly('trim',[(w/2+.8,-2.9,11),(w/2+.8,-2.4,11),(0,-2.4,14.6),(0,-2.9,14.8)][::-1])
    for s in(-1,1):
        v=[(0,-2.9,14.9),(s*(w/2+.9),-2.9,11.05),(s*(w/2+.9),d,11.05),(0,d,14.9)];k.poly('roof',v if s<0 else v[::-1],(.7,.8,.95))
        for i in range(7):k.box('trim',s*(.9+i*1.35)-.15,s*(.9+i*1.35)+.15,-2.75,-2.4,10.45,10.7)
    back(k,'wall',w,d,0,11)
    k.box('trim',-1.3,1.3,-1.6,1,14,15.6);k.f=lambda v:v
    for ang in range(4):  # open belfry
        c,s=math.cos(ang*math.pi/2),math.sin(ang*math.pi/2);k.f=lambda v,c=c,s=s:(v.x*c-(v.y)*s,v.x*s+v.y*c-.3,v.z);k.bay('trim',-1.1,1.1,15.6,18.4,-1.1,1.1,2.1,.3,1,'dark',deep=.3,sash=0)
    k.f=lambda v:v;k.box('trim',-1.35,1.35,-1.65,1.05,18.4,18.65);k.cyl('roof',0,-.3,18.65,20,1.15,.1,12,(.7,.8,.95))
    k.box('iron',-.06,.06,-.36,-.24,20,21.7,(20,14,5));k.box('iron',-.5,.5,-.36,-.24,21,21.14,(20,14,5));return k

def tower():
    k=K();N=28;R0=8.7;R1=8.1;T=36
    def cylmap(r0,r1,z0,z1):return lambda v:((r0+(r1-r0)*(v.z-z0)/(z1-z0)-v.y)*math.sin(v.x),-(r0+(r1-r0)*(v.z-z0)/(z1-z0)-v.y)*math.cos(v.x),v.z)
    k.f=cylmap(R0,R1,0,T);st=2*math.pi/N
    for j in range(12):
        for i in range(N):
            x=i*st;z=j*3
            if j==11:
                a,b,bz,t,cx=k.bay('wall',x,x+st,z,z+3.2,0,st*.62,2.5,.25,.12*0,'lit' if i%4==0 else 'dark',deep=.7,sash=0)
            elif j in(3,5,7,9) and i%7==(j%7):k.bay('wall',x,x+st,z,z+3,0,st*.3,1.8,.6,0,'dark',deep=.6,sash=0)
            else:
                for q in range(2):k.poly('wall',[(x+q*st/2,0,z),(x+(q+1)*st/2,0,z),(x+(q+1)*st/2,0,z+3),(x+q*st/2,0,z+3)],(1-.12*random.random(),)*3)
    k.f=lambda v:v
    def ring(m,r0,r1,z0,z1,n=56):k.cyl(m,0,0,z0,z1,r0,r1,n)
    for i in range(56):
        a=i*2*math.pi/56;c,s=math.cos(a),math.sin(a);k.f=lambda v,c=c,s=s:(v.x*c-v.y*s,v.x*s+v.y*c,v.z);k.box('trim',-.18,.18,-8.9,-8,35.5,36.2)
    k.f=lambda v:v;ring('trim',8.95,9.05,36.2,36.7);ring('trim',8.3,8.3,31.9,32.5)
    for r,z,h,n in((6.5,36.7,5.6,16),(4.7,42.9,4,12)):  # the two set back fire watch storeys, no cone in 1915
        k.f=cylmap(r,r,z,z+h);st=2*math.pi/n
        for i in range(n):k.bay('wall',i*st,(i+1)*st,z,z+h,0,st*.45,h*.55,h*.22,.05*0,'lit' if i%2 else 'dark',deep=.35,sash=0)
        k.f=lambda v:v;ring('trim',r+.5,r+.6,z+h,z+h+.6)
        for i in range(40):
            a=i*math.pi/20
            if z<40:k.box('iron',8.7*math.cos(a)-.03,8.7*math.cos(a)+.03,8.7*math.sin(a)-.03,8.7*math.sin(a)+.03,36.7,37.7)
    k.cyl('roof',0,0,47.5,48.9,5,.3,36,(.75,.8,.95));k.cyl('iron',0,0,48.8,58,.09,.06,8)
    k.box('trim',-1.9,1.9,-9.4,-8,0,5);k.bay('trim',-1.9,1.9,0,5,-9.42,2,3.6,.3,1,'dark',deep=.5,sash=0);k.box('door',-1,1,-9,-8.9,.3,2.9);k.box('trim',-2.2,2.2,-10,-8,4.9,5.3)
    return k

def fountain():
    k=K()
    for a in range(4):
        c,s=math.cos(a*math.pi/2),math.sin(a*math.pi/2);k.f=lambda v,c=c,s=s:(v.x*c-v.y*s,v.x*s+v.y*c,v.z)
        k.bay('trim',-1.8,1.8,0,3.6,-1.8,2,2.6,.4,1,'dark',deep=.35,sash=0);k.box('wall',-.95,.95,-1.5,-1.44,.5,2.4,(.45,.75,.8));k.box('trim',-.9,.9,-2.4,-1.8,0,.65);k.cyl('iron',0,-1.7,1.05,1.12,.05,.05,6,(20,14,5))
        for u in(-1.8,1.55):k.box('trim',u,u+.25,-1.95,-1.7,0,3.6)
        k.box('trim',-1.95,1.95,-1.95,1.95,3.5,3.75)
    k.f=lambda v:v;hip(k,-1.8,1.8,-1.8,1.8,4,1.1,1.1);k.cyl('trim',0,0,4.9,5.7,.5,.42,10);k.cyl('roof',0,0,5.7,6.5,.6,.05,10,(.7,.8,.95));return k

def holes(k,deep=.78):   # a shop window is open to the room behind it: what stands in the way there is cut out
    S=[p[1] for p in k.p if p[0]=='shop'];o=[]
    R=[(min(v.x for v in p),max(v.x for v in p),min(v.z for v in p),max(v.z for v in p),p[0].y) for p in S if max(v.y for v in p)-min(v.y for v in p)<.01]
    for q in k.p:
        L=[q]
        if q[0]!='shop':
            for x0,x1,z0,z1,y in R:
                N=[]
                for t in L:
                    P=t[1];ys=[v.y for v in P];a,b,c,d=min(v.x for v in P),max(v.x for v in P),min(v.z for v in P),max(v.z for v in P)
                    if max(ys)-min(ys)>.01 or not y+.004<ys[0]<y+deep or min(b,x1)-max(a,x0)<.02 or min(d,z1)-max(c,z0)<.02:N.append(t);continue
                    if len(P)!=4 or len(t)>3 or any(min(abs(v.x-a),abs(v.x-b))+min(abs(v.z-c),abs(v.z-d))>.01 for v in P):
                        if (min(b,x1)-max(a,x0))*(min(d,z1)-max(c,z0))<.6*(b-a)*(d-c):N.append(t)
                        continue
                    fl=(P[1]-P[0]).cross(P[2]-P[0]).y>0;yy=ys[0]
                    for u,v,w,h in((a,min(b,x0),c,d),(max(a,x1),b,c,d),(max(a,x0),min(b,x1),c,min(d,z0)),(max(a,x0),min(b,x1),max(c,z1),d)):
                        if v-u>.004 and h-w>.004:g=[Vector((u,yy,w)),Vector((v,yy,w)),Vector((v,yy,h)),Vector((u,yy,h))];N.append((t[0],g[::-1] if fl else g,t[2]))
                L=N
        o+=L
    k.p=o
def commit(name,k,rays=20,dist=3.2):
    holes(k)
    vs=[];fs=[]
    for m,p,c,*_ in k.p:fs.append(tuple(range(len(vs),len(vs)+len(p))));vs+=[tuple(v) for v in p]
    tree=BVHTree.FromPolygons([Vector(v) for v in vs]+[Vector(q) for q in((-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0))],fs+[tuple(range(len(vs),len(vs)+4))])
    me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);names=[]
    for m,*_ in k.p:
        if m not in names:names.append(m)
    for n in names:me.materials.append(MATS[n])
    uv=me.uv_layers.new(name='UVMap');col=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');cache={}
    dirs=[]
    for i in range(rays):
        z=(i+.5)/rays;a=i*2.39996;r=math.sqrt(1-z*z);dirs.append(Vector((r*math.cos(a),r*math.sin(a),z)))
    for f,(m,p,c,*uu) in zip(me.polygons,k.p):
        f.material_index=names.index(m);n=f.normal.copy();cen=f.center
        rot=n.to_track_quat('Z','Y')
        for li,v,uo in zip(f.loop_indices,p,uu[0] if uu else p):
            u=(v.x if abs(n.y)>=abs(n.x) else v.y,v.z) if abs(n.z)<.75 else(v.x,v.y);uv.data[li].uv=uo if uu else (u[0]/2,u[1]/2)
            if m in('lit','shop'):
                xs=[q.x*(1 if abs(n.y)>=abs(n.x) else 0)+q.y*(0 if abs(n.y)>=abs(n.x) else 1) for q in p];zs=[q.z for q in p];rid=f.index*7919%97%4
                uv.data[li].uv=(rid*2+(u[0]-min(xs))/max(.01,max(xs)-min(xs)),(v.z-min(zs))/max(.01,max(zs)-min(zs)))
            if m in('lit','dark','iron','shop'):ao=1
            elif m=='leaf':ao=.8+.2*random.random()
            else:
                o=v+(cen-v).normalized()*min(.3,(cen-v).length*.35)+n*.02;key=(round(o.x,2),round(o.y,2),round(o.z,2),round(n.x,1),round(n.y,1),round(n.z,1))
                if key not in cache:
                    h=0
                    for q in dirs:
                        r=tree.ray_cast(o,rot@q,dist)
                        if r[0] is not None:h+=1-(r[3]/dist)*.7
                    cache[key]=max(.2,1-h/rays*.95)
                ao=cache[key]
            col.data[li].color=(c[0]*ao,c[1]*ao,c[2]*ao,1)
    me.color_attributes.active_color=col;me.color_attributes.render_color_index=0
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);print('BUILT',name,len(fs),'faces');return o
S=[('stone1',stone(9,3,3,1,1,0)),('stone2',stone(10.5,4,4,0,0,1)),('stone3',stone(9,3,4,1,0,0)),('stone4',stone(11,3,3,0,1,1)),
('wood1',wood(7,3,1,5,0)),('wood2',wood(7.5,3,2,4.2,0)),('wood3',wood(7,2,2,5.6,1)),('wood4',wood(8.4,3,2,3,0)),('church',church()),('tower',tower()),('fountain',fountain())]
x=0
for n,k in S:o=commit(n,k);o.location.x=x;x+=16 if n!='church' else 24
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
for o in bpy.data.objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
