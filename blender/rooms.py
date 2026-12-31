# Rooms behind the shop doors, furnished as they were about 1915.   blender -b --python rooms.py -- rooms.glb ../build/rooms.js
# A room is a box: the street door is in the middle of the wall at y=0, the room lies behind it (+y). Things face -y unless turned.
import os,sys,math,random,json
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'quarter.py'),encoding='utf8').read()
exec(src[:src.index("S=[('stone1'")])
OUTJ=sys.argv[sys.argv.index('--')+2]
for n in('plain','glow','kilim','plank','brass','pics'):
    m=bpy.data.materials.new(n);m.use_nodes=True;MATS[n]=m
random.seed(88);rr=random.uniform;pk=random.choice;pi=math.pi
WD=(1.5,1.25,1.05);DK=(.8,.62,.5);BR=(.72,.5,.2);BK=(.05,.05,.06);CR=(.85,.79,.66);WH=(.9,.88,.83);RED=(.42,.08,.07);GRN=(.10,.24,.17);BLU=(.13,.2,.36)
mul=lambda c,f:(c[0]*f,c[1]*f,c[2]*f)
class Room(K):
    def __init__(s,w,d,h,wall=(1,1,1),floor='wood',dado=None,ceil=CR):
        super().__init__();s.w,s.d,s.h=w,d,h;s.sol=[];s.lamps=[];s.keep=None;s.X=(0,0,0)
        W=w/2
        # walls face inwards; the door opening is dark and has a leaf of its own
        for q in([(-W,d,0),(W,d,0),(W,d,h),(-W,d,h)],[(-W,0,0),(-W,d,0),(-W,d,h),(-W,0,h)],[(W,d,0),(W,0,0),(W,0,h),(W,d,h)],[(-.65,0,0),(-W,0,0),(-W,0,h),(-.65,0,h)],[(W,0,0),(.65,0,0),(.65,0,h),(W,0,h)],[(.65,0,2.35),(-.65,0,2.35),(-.65,0,h),(.65,0,h)]):s.poly('wall',q,wall)
        s.poly('plain',[(-W,0,h),(-W,d,h),(W,d,h),(W,0,h)],ceil)
        if floor=='wood':
            n=int(w/.24)
            for i in range(n):x=-W+i*w/n;f=rr(.8,1.15);s.poly('timber',[(x,0,0),(x+w/n-.008,0,0),(x+w/n-.008,d,0),(x,d,0)],(1.9*f,1.6*f,1.25*f))
            s.poly('plain',[(-W,0,-.01),(W,0,-.01),(W,d,-.01),(-W,d,-.01)],BK)
        else:
            a,b=floor;q=.4;nx,ny=int(w/q),int(d/q)
            for i in range(nx):
                for j in range(ny):x,y=-W+i*w/nx,j*d/ny;f=rr(.9,1.06);s.poly('plain',[(x,y,0),(x+w/nx,y,0),(x+w/nx,y+d/ny,0),(x,y+d/ny,0)],mul(a if(i+j)%2 else b,f))
        if dado:
            for x0,x1,y0,y1 in((-W,W,d-.04,d),(-W,-W+.04,0,d),(W-.04,W,0,d),(-W,-.8,0,.04),(.8,W,0,.04)):
                s.box('timber',x0,x1,y0,y1,.0,1.05,dado);s.box('timber',x0-.0,x1,y0-(.02 if y0>1 else 0),y1+(.02 if y1<1 else 0),1.05,1.12,mul(dado,1.25))
        for x0,x1,y0,y1 in((-W,W,d-.1,d),(-W,-W+.1,0,d),(W-.1,W,0,d),(-W,W,0,.1)):s.box('plain',x0,x1,y0,y1,h-.14,h,mul(ceil,.92));s.box('timber',x0,x1,y0,y1,0,.12,WD) if not dado else 0
        # the street door, shut behind him
        s.box('door',-.65,.65,-.06,.0,0,2.3);[s.box('door',a,a+.5,-.0,.03,z,z+h2,(1.5,1.35,1.2)) for a in(-.57,.07) for z,h2 in((.15,.75),(1.05,.1))];[s.poly('glow',[(a+.5,.02,1.25),(a,.02,1.25),(a,.02,2.15),(a+.5,.02,2.15)],(.30,.26,.32)) for a in(-.57,.07)]
        for a,b in((-.8,-.65),(.65,.8)):s.box('timber',a,b,0,.08,0,2.5,WD)
        s.box('timber',-.85,.85,0,.1,2.35,2.55,WD);s.cyl('brass',.5,.07,1.0,1.06,.03,.03,8,BR)
    def at(s,x=0,y=0,a=0):   # a in quarter turns, counter-clockwise from above
        c,z=round(math.cos(a*pi/2)),round(math.sin(a*pi/2));s.X=(x,y,a);s.f=lambda v:Vector((x+v.x*c-v.y*z,y+v.x*z+v.y*c,v.z));return s
    def solid(s,x0,x1,y0,y1,h):
        P=[s.f(Vector((a,b,0))) for a in(x0,x1) for b in(y0,y1)];s.sol.append([round(q,2) for q in(min(p.x for p in P),max(p.x for p in P),min(p.y for p in P),max(p.y for p in P),h)])
    def light(s,x,y,z):p=s.f(Vector((x,y,z)));s.lamps.append([round(p.x,2),round(p.y,2),round(p.z,2)])
def rod(k,m,a,b,r,c,n=6):   # a thin bar between two points
    A,B=Vector(a),Vector(b);d=(B-A).normalized();u=d.cross(Vector((0,0,1)));u=(u if u.length>.01 else Vector((1,0,0))).normalized();v=d.cross(u);P=lambda q,i:tuple(q+(u*math.cos(i*2*pi/n)+v*math.sin(i*2*pi/n))*r)
    for i in range(n):k.poly(m,[P(A,i+1),P(A,i),P(B,i),P(B,i+1)],c)
def books(k,x0,x1,y,z,h=.27,dp=.18,full=.93):
    x=x0
    while x<x1-.02:
        if random.random()>full:x+=rr(.03,.12);continue
        t=rr(.02,.055);q=h*rr(.68,.97);c=pk([(.35,.10,.07),(.12,.2,.14),(.1,.14,.26),(.33,.22,.11),(.2,.1,.07),(.55,.45,.3),(.09,.09,.1),(.42,.28,.12)]);c=mul(c,rr(.7,1.3));t=min(t,x1-x);yy=y+rr(0,.03);u=x+t-.003;k.poly('plain',[(x,yy,z),(u,yy,z),(u,yy,z+q),(x,yy,z+q)],c);k.poly('plain',[(x,yy,z+q),(u,yy,z+q),(u,yy+dp,z+q),(x,yy+dp,z+q)],(.62,.56,.44))
        if random.random()<.6:k.poly('plain',[(x+.002,yy-.002,z+q*.72),(u-.001,yy-.002,z+q*.72),(u-.001,yy-.002,z+q*.8),(x+.002,yy-.002,z+q*.8)],(.65,.5,.22))
        x+=t
def jars(k,x0,x1,y,z,h=.26,kind='jar'):
    n=int((x1-x0)/.15)
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n;r=rr(.042,.062);q=h*rr(.62,.92)
        if kind=='jar':c=pk([(.75,.74,.68),(.78,.77,.72),(.18,.26,.4),(.36,.2,.08)]);k.cyl('plain',x,y+.1,z,z+q*.8,r,r,8,c);k.cyl('plain',x,y+.1,z+q*.8,z+q,r*.72,r*.6,8,mul(c,.8) if c[0]<.5 else(.45,.3,.13));k.box('plain',x-r*.7,x+r*.7,y+.1-r-.004,y+.1-r*.8,z+q*.25,z+q*.6,(.8,.72,.5))
        elif kind=='tin':c=pk([(.5,.12,.08),(.12,.3,.22),(.6,.45,.16),(.14,.2,.38)]);k.box('plain',x-r,x+r,y+.05,y+.05+r*2,z,z+q*.9,c);k.box('plain',x-r*.8,x+r*.8,y+.045,y+.05,z+q*.3,z+q*.65,(.82,.74,.52))
        elif kind=='bottle':c=pk([(.05,.14,.07),(.16,.07,.03),(.5,.5,.44),(.3,.16,.05)]);k.cyl('plain',x,y+.1,z,z+q*.62,r*.8,r*.8,8,c);k.cyl('plain',x,y+.1,z+q*.62,z+q*.78,r*.8,r*.28,8,c);k.cyl('plain',x,y+.1,z+q*.78,z+q*1.05,r*.28,r*.28,8,c)
def bolts(k,x0,x1,y,z,h=.3):
    n=max(1,int((x1-x0)/.13))
    for i in range(n):
        for j in range(2):
            c=pk([(.33,.1,.09),(.12,.16,.26),(.2,.2,.2),(.35,.27,.17),(.12,.22,.17),(.5,.45,.36)]);x=x0+(i+.5)*(x1-x0)/n;yy=y+.1;zz=z+.065+j*.12
            for q in range(8):a,b=q*pi/4,(q+1)*pi/4;k.poly('plain',[(x+.06*math.cos(a),yy-.1,zz+.055*math.sin(a)),(x+.06*math.cos(b),yy-.1,zz+.055*math.sin(b)),(x+.06*math.cos(b),yy+.12,zz+.055*math.sin(b)),(x+.06*math.cos(a),yy+.12,zz+.055*math.sin(a))][::-1],mul(c,rr(.85,1.1)))
            k.poly('plain',[(x+.06*math.cos(q*pi/4),yy-.1,zz+.055*math.sin(q*pi/4)) for q in range(8)],mul(c,1.25))
def shelf(k,w,h,kind='book',d=.34,base=.0,c=WD,step=.37):
    W=w/2;k.solid(-W,W,-d,0,h)
    k.box('timber',-W,W,-.03,0,base,h,mul(c,.8));[k.box('timber',x-.02,x+.02,-d,0,base,h,c) for x in(-W+.02,W-.02)];n=max(1,round(w/1.1))
    for i in range(1,n):x=-W+i*w/n;k.box('timber',x-.015,x+.015,-d,0,base,h,c)
    k.box('timber',-W-.05,W+.05,-d-.05,0,h,h+.08,mul(c,1.2));k.box('timber',-W-.02,W+.02,-d-.02,0,base,base+.12,c);z=base+.12
    while z<h-.2:
        k.box('timber',-W,W,-d,0,z-.0,z+.025,mul(c,1.1));top=min(step,h-z)
        for i in range(n):
            a,b=-W+i*w/n+.04,-W+(i+1)*w/n-.04;q=kind if isinstance(kind,str) else pk(kind)
            if q=='book':books(k,a,b,-d+.06,z+.025,top*.86)
            elif q=='cloth':bolts(k,a,b,-d+.12,z+.03)
            elif q=='drawer':
                m=max(2,int((b-a)/.24))
                for j in range(m):u=a+j*(b-a)/m;k.box('timber',u+.01,u+(b-a)/m-.01,-d-.012,-.1,z+.03,z+top-.02,mul(c,rr(1.05,1.35)));k.cyl('brass',u+(b-a)/m/2,-d-.02,z+top*.45,z+top*.45+.03,.014,.014,6,BR);k.box('plain',u+.05,u+(b-a)/m-.05,-d-.014,-d-.012,z+top*.62,z+top*.82,(.8,.74,.58))
            elif q=='bread':
                for j in range(int((b-a)/.2)):u=a+.1+j*.2;f=rr(.8,1.15);k.cyl('plain',u,-d+.17,z+.025,z+.07,.08,.085,9,(.5*f,.27*f,.1*f));k.cyl('plain',u,-d+.17,z+.07,z+.12,.085,.03,9,(.58*f,.33*f,.13*f))
            elif q=='box':
                u=a
                while u<b-.12:t=rr(.14,.3);t=min(t,b-u);k.box('plain',u,u+t-.01,-d+.05,-.06,z+.025,z+top*rr(.4,.85),mul(pk([(.45,.33,.2),(.6,.52,.38),(.3,.34,.3),(.42,.2,.14)]),rr(.8,1.2)));u+=t
            else:jars(k,a,b,-d+.06,z+.025,top*.82,q)
        z+=step
def counter(k,w,top='wood',h=.98,d=.62,c=WD):
    W=w/2;k.solid(-W,W,0,d,h);k.box('timber',-W,W,.05,d,.08,h-.05,mul(c,.85));k.box('timber',-W+.03,W-.03,.08,d-.03,0,.08,DK);n=max(2,round(w/.7))
    for i in range(n):a,b=-W+i*w/n+.06,-W+(i+1)*w/n-.06;k.box('timber',a,b,.03,.05,.18,h-.16,mul(c,1.2));k.box('timber',a+.07,b-.07,.018,.03,.25,h-.23,c)
    k.box('timber' if top!='marble' else 'plain',-W-.04,W+.04,0,d+.02,h-.05,h,mul(c,1.3) if top!='marble' else WH)
def case(k,w,fill,h=1.12,d=.6):   # a glazed show case: brass corners, goods on two shelves
    W=w/2;k.solid(-W,W,0,d,h);k.box('timber',-W,W,0,d,0,.42,WD);k.box('timber',-W,W,0,d,.42,.45,mul(WD,1.3))
    for x in(-W,W-.03):
        for y in(0,d-.03):k.box('brass',x,x+.03,y,y+.03,.45,h,BR)
    for y in(0,d-.03):k.box('brass',-W,W,y,y+.03,h-.03,h,BR)
    for x in(-W,W-.03):k.box('brass',x,x+.03,0,d,h-.03,h,BR)
    k.box('plain',-W+.03,W-.03,d-.05,d-.03,.45,h,(.3,.24,.16));k.box('plain',-W+.03,W-.03,.05,d-.05,.77,.785,(.6,.66,.64));fill(k,-W+.1,W-.1,.1,.46);fill(k,-W+.1,W-.1,.12,.79)
def sweets(k,x0,x1,y,z):
    n=int((x1-x0)/.3)
    for i in range(n):
        x=x0+(i+.5)*(x1-x0)/n;k.cyl('plain',x,y+.17,z,z+.05,.03,.03,8,WH);k.cyl('plain',x,y+.17,z+.05,z+.062,.13,.135,14,WH);t=i%4
        if t==0:k.cyl('plain',x,y+.17,z+.062,z+.15,.105,.1,14,(.75,.66,.52));k.cyl('plain',x,y+.17,z+.15,z+.165,.105,.1,14,(.45,.1,.12));[k.cyl('plain',x+.07*math.cos(a),y+.17+.07*math.sin(a),z+.165,z+.19,.014,.01,6,(.6,.08,.1)) for a in(0,1.26,2.5,3.77,5)]
        elif t==1:[k.cyl('plain',x+q[0],y+.17+q[1],z+.062+q[2],z+.1+q[2],.035,.025,7,(.62,.36,.12)) for q in((-.06,-.05,0),(.05,-.06,0),(0,.06,0),(-.07,.05,0),(.07,.04,0),(0,0,.035),(-.03,-.02,.035),(.04,.02,.07))]
        elif t==2:[k.box('plain',x-.09+a*.062,x-.04+a*.062,y+.09+b*.06,y+.14+b*.06,z+.062,z+.1+.03*((a+b)%2),pk([(.75,.3,.36),(.8,.72,.5),(.42,.58,.36),(.8,.77,.7)])) for a in range(3) for b in range(3)]
        else:k.cyl('plain',x,y+.17,z+.062,z+.12,.11,.07,12,(.3,.15,.07));k.cyl('plain',x,y+.17,z+.12,z+.15,.05,.01,8,WH)
def smalls(k,x0,x1,y,z):
    x=x0
    while x<x1-.1:t=rr(.08,.18);c=pk([(.3,.1,.08),(.12,.18,.28),(.5,.42,.28),(.2,.24,.17)]);k.box('plain',x,x+t,y+.03,y+rr(.18,.32),z,z+rr(.03,.12),c);x+=t+rr(.03,.08)
def chair(k,x,y,a=0,c=(.27,.13,.07)):   # bentwood
    f0=k.f;co,si=math.cos(a),math.sin(a);k.f=lambda v:f0(Vector((x+v.x*co-v.y*si,y+v.x*si+v.y*co,v.z)));k.cyl('plain',0,0,.44,.47,.2,.2,14,mul(c,1.5))
    for u,v in((.14,.13),(-.14,.13),(.15,-.14),(-.15,-.14)):rod(k,'plain',(u*1.15,v*1.15,0),(u,v,.45),.013,c)
    P=[(.18*math.cos(t),.17+.05*math.sin(t),.46+.46*math.sin(t)**.6 if 0<t<pi else .46) for t in[i*pi/10 for i in range(11)]]
    for p,q in zip(P,P[1:]):rod(k,'plain',p,q,.013,c)
    P=[(.11*math.cos(t),.17+.03*math.sin(t),.46+.33*math.sin(t)**.6 if 0<t<pi else .46) for t in[i*pi/8 for i in range(9)]]
    for p,q in zip(P,P[1:]):rod(k,'plain',p,q,.01,c)
    k.f=f0
def rtable(k,x,y,r=.36,seats=2,set_=1):
    k.solid(x-r-.1,x+r+.1,y-r-.1,y+r+.1,.76);k.cyl('plain',x,y,.72,.75,r,r,20,WH);k.cyl('iron',x,y,0,.72,.045,.03,8,(1,1,1));k.cyl('iron',x,y,0,.05,.22,.1,10,(1,1,1))
    for i in range(seats):a=i*2*pi/seats+.4;chair(k,x+math.sin(a)*(r+.28),y+math.cos(a)*(r+.28),-a)
    if set_:
        for i in range(2):a=i*pi+.4;k.cyl('plain',x+math.sin(a)*.18,y+math.cos(a)*.18,.75,.756,.06,.065,12,WH);k.cyl('plain',x+math.sin(a)*.18,y+math.cos(a)*.18,.756,.8,.02,.03,10,pk([BLU,RED,WH]))
        k.cyl('brass',x+.05,y-.04,.75,.8,.04,.05,10,BR);rod(k,'plain',(x+.09,y-.04,.8),(x+.22,y-.08,.84),.007,DK)
def table(k,x,y,w,d,h=.76,cloth=None,c=WD):
    k.solid(x-w/2,x+w/2,y-d/2,y+d/2,h);k.box('timber',x-w/2,x+w/2,y-d/2,y+d/2,h-.05,h,mul(c,1.2));k.box('timber',x-w/2+.05,x+w/2-.05,y-d/2+.05,y+d/2-.05,h-.14,h-.05,c)
    for u in(-1,1):
        for v in(-1,1):k.cyl('timber',x+u*(w/2-.08),y+v*(d/2-.08),0,h-.1,.028,.04,8,c)
    if cloth:
        k.box('plain',x-w/2-.03,x+w/2+.03,y-d/2-.03,y+d/2+.03,h,h+.012,cloth)
        for x0,x1,y0,y1 in((x-w/2-.035,x+w/2+.035,y-d/2-.035,y-d/2-.025),(x-w/2-.035,x+w/2+.035,y+d/2+.025,y+d/2+.035),(x-w/2-.035,x-w/2-.025,y-d/2,y+d/2),(x+w/2+.025,x+w/2+.035,y-d/2,y+d/2)):k.box('plain',x0,x1,y0,y1,h-.26,h+.012,mul(cloth,.92))
def rug(k,x,y,w,d,i=0,z=.012):
    u0=(i%3)/3+.003;u1=u0+.327;k.p.append(('kilim',[Vector(k.f(Vector(v))) for v in((x-w/2,y-d/2,z),(x+w/2,y-d/2,z),(x+w/2,y+d/2,z),(x-w/2,y+d/2,z))],(1,1,1),((u0,0),(u1,0),(u1,1),(u0,1))))
def pend(k,x,y,z=None,drop=.75,c=(1.9,1.35,.62),shade=GRN):   # hanging lamp with a shade
    z=z or k.h;b=z-drop;rod(k,'brass',(x,y,b+.24),(x,y,z),.008,BR);k.cyl('plain',x,y,b+.02,b+.2,.24,.05,16,shade);k.cyl('plain',x,y,b+.012,b+.02,.235,.24,16,(.8,.75,.6));k.cyl('glow',x,y,b-.05,b+.05,.045,.06,10,c);k.cyl('brass',x,y,b+.2,b+.26,.04,.03,8,BR);k.light(x,y,b-.12)
def lampt(k,x,y,z):   # oil lamp on a table
    k.cyl('brass',x,y,z,z+.03,.06,.05,10,BR);k.cyl('brass',x,y,z+.03,z+.13,.02,.06,10,BR);k.cyl('glow',x,y,z+.14,z+.24,.03,.035,8,(2,1.4,.6));k.cyl('plain',x,y,z+.2,z+.33,.12,.055,12,(.86,.8,.62));k.light(x,y,z+.35)
PN=[0]
def pic(k,x,z,w,h,c=None,y=-.02,oval=0):   # framed: a photograph of somebody (oval) or a view of the city, from tex/pics.jpg
    k.box('brass',x-w/2,x+w/2,y-.03,y,z-h/2,z+h/2,mul(BR,.75));m=.09*min(w,h)+.02;PN[0]+=1;n=PN[0]
    if oval:q=n%8;u0,v1=(q%4)*.25+.006,1-(q//4)*.3125-.006;u1,v0=u0+.238,v1-.30
    else:q=n%4;u0,v1=(q%2)*.5+.006,1-.625-(q//2)*.1875-.006;u1,v0=u0+.488,v1-.176
    a=(w-2*m)/(h-2*m);b=(248/312 if oval else 504/184)
    if a<b:d=(u1-u0)*(1-a/b)/2;u0+=d;u1-=d
    else:d=(v1-v0)*(1-b/a)/2;v0+=d;v1-=d
    k.p.append(('pics',[Vector(k.f(Vector(v))) for v in((x-w/2+m,y-.034,z-h/2+m),(x+w/2-m,y-.034,z-h/2+m),(x+w/2-m,y-.034,z+h/2-m),(x-w/2+m,y-.034,z+h/2-m))],(1,1,1),((u0,1-v0),(u1,1-v0),(u1,1-v1),(u0,1-v1))))   # the exporter turns v over once more
def mirror(k,x0,x1,z0,z1,y=-.045):   # old glass: the dim room in it, lighter towards the lamps
    n=14
    for i in range(n):
        t=i/(n-1);c=(.13+.33*t**1.6,.10+.27*t**1.6,.075+.19*t**1.6);k.poly('plain',[(x0,y,z0+(z1-z0)*i/n),(x1,y,z0+(z1-z0)*i/n),(x1,y,z0+(z1-z0)*(i+1)/n),(x0,y,z0+(z1-z0)*(i+1)/n)],c)
    for q in(.2,.27,.62):k.poly('plain',[(x0+(x1-x0)*q,y-.002,z0),(x0+(x1-x0)*(q+.05),y-.002,z0),(x0+(x1-x0)*min(1,q+.28),y-.002,z1),(x0+(x1-x0)*min(1,q+.23),y-.002,z1)],(.40,.33,.25))
def win(k,x,w=1.15,z0=.95,z1=2.6,cur=RED,y=-.01):   # a window to the darkening street, with curtains and a pelmet
    k.box('timber',x-w/2-.1,x+w/2+.1,y-.06,y,z0-.1,z1+.1,mul(WD,1.2));k.poly('glow',[(x-w/2,y-.065,z0),(x+w/2,y-.065,z0),(x+w/2,y-.065,z1),(x-w/2,y-.065,z1)],(.24,.23,.34))
    for q in(x-.025,):k.box('timber',q,q+.05,y-.085,y-.06,z0,z1,WD)
    for q in(.36,.7):k.box('timber',x-w/2,x+w/2,y-.085,y-.06,z0+(z1-z0)*q,z0+(z1-z0)*q+.045,WD)
    k.box('timber',x-w/2-.18,x+w/2+.18,y-.16,y,z0-.14,z0-.08,WD);k.box('timber',x-w/2-.3,x+w/2+.3,y-.2,y,z1+.1,z1+.28,WD)
    if cur:
        for s in(-1,1):
            for j in range(6):u=x+s*(w/2+.2-j*.075);t=.035*(j%2);k.box('plain',min(u,u-s*.08),max(u,u-s*.08),y-.15-t,y-.11-t,.12,z1+.12,mul(cur,.85+.3*(j%2)))
def stove(k,x,y):
    k.solid(x-.3,x+.3,y-.3,y+.3,1.3);k.box('plain',x-.42,x+.42,y-.42,y+.42,0,.03,(.3,.3,.32))
    for u in(-.16,.16):
        for v in(-.16,.16):k.cyl('iron',x+u,y+v,.03,.2,.02,.03,6)
    k.cyl('iron',x,y,.2,.95,.24,.22,14);k.cyl('iron',x,y,.95,1.0,.28,.28,14);k.cyl('iron',x,y,1.0,1.2,.17,.08,12);k.cyl('iron',x,y,1.2,k.h,.07,.07,10);k.box('glow',x-.09,x+.09,y-.25,y-.225,.38,.52,(1.6,.55,.12));k.cyl('brass',x+.1,y+.05,1.0,1.12,.07,.05,10,BR);k.light(x,y-.5,.6)
def clock(k,x,z,y=-.02):k.box('timber',x-.17,x+.17,y-.13,y,z-.45,z+.3,mul(WD,1.1));k.box('plain',x-.12,x+.12,y-.135,y-.13,z-.0,z+.24,WH);rod(k,'plain',(x,y-.14,z+.12),(x,y-.14,z+.21),.006,BK);rod(k,'plain',(x,y-.14,z+.12),(x+.06,y-.14,z+.15),.006,BK);k.box('plain',x-.1,x+.1,y-.134,y-.13,z-.38,z-.06,BK);k.cyl('brass',x,y-.137,z-.3,z-.24,.035,.035,10,BR)
def bench(k,w,d=.5,c=RED,back=1):
    W=w/2;k.solid(-W,W,-d,0,.5);k.box('timber',-W,W,-d,0,0,.36,WD);k.box('plain',-W+.02,W-.02,-d-.02,-.06,.36,.47,c)
    if back:k.box('plain',-W+.02,W-.02,-.14,0,.47,1.05,c);k.box('timber',-W,W,-.16,0,1.05,1.12,mul(WD,1.2));[k.cyl('brass',-W+.2+i*.3,-.145,.72,.75,.012,.012,6,BR) for i in range(int((w-.3)/.3)+1)]
def sofa(k,w,i=0,d=.85):   # a low divan with rugs and bolsters
    W=w/2;k.solid(-W,W,-d,0,.42);k.box('timber',-W,W,-d,0,0,.28,WD);k.box('plain',-W,W,-d,0,.28,.4,(.45,.33,.22));rug(k,0,-d/2,w-.04,d-.02,i,.405);u=((i%3)/3+.003,)
    for j in range(max(2,int(w/.7))):x=-W+(j+.5)*w/max(2,int(w/.7));c=pk([RED,BLU,(.45,.3,.12),GRN]);k.box('plain',x-.3,x+.3,-.18,0,.42,.82,c);k.box('plain',x-.2,x+.2,-.186,-.18,.5,.74,mul(c,1.7))
def pot(k,x,y,z=0,h=.35):
    k.cyl('plain',x,y,z,z+h,h*.32,h*.48,12,(.45,.22,.13));k.cyl('plain',x,y,z+h-.02,z+h,h*.5,h*.5,12,(.5,.26,.16))
    for i in range(12):g=rr(.8,1.2);k.blob('leaf',x+rr(-.16,.16),y+rr(-.16,.16),z+h+rr(.05,.55),rr(.13,.22),(g,g,g))
def sackg(k,x,y,c,r=.24,h=.5):
    k.cyl('plain',x,y,0,h*.7,r*.92,r,12,(.5,.42,.29));k.cyl('plain',x,y,h*.7,h,r,r*.94,12,(.55,.46,.32));k.cyl('plain',x,y,h,h+.02,r*.98,r*.98,12,(.6,.52,.36));k.cyl('plain',x,y,h+.015,h+.11,r*.86,.03,12,c)
def barrelg(k,x,y,c=None,h=.8):
    k.solid(x-.3,x+.3,y-.3,y+.3,h);k.cyl('timber',x,y,0,h/2,.26,.32,14,WD);k.cyl('timber',x,y,h/2,h,.32,.26,14,WD);[k.cyl('iron',x,y,z,z+.05,.31,.31,14) for z in(h*.2,h*.74)];c and k.cyl('plain',x,y,h-.0,h+.04,.24,.18,14,c)
def garm(k,x,y,z,c,w=.44,l=1.0):
    k.poly('plain',[(x-w/2,y,z-.12),(x+w/2,y,z-.12),(x+w*.45,y,z-l),(x-w*.45,y,z-l)],c);k.poly('plain',[(x-w/2,y,z-.12),(x-.05,y,z),(x+.05,y,z),(x+w/2,y,z-.12)],c);k.box('plain',x-w/2,x+w/2,y+.002,y+.1,z-l,z-.1,mul(c,.8));[k.box('plain',x+s*w*.5-.05,x+s*w*.5+.05,y-.02,y+.07,z-.72,z-.12,mul(c,.9)) for s in(-1,1)];k.box('plain',x-.006,x+.006,y-.006,y,z-l+.05,z-.15,mul(c,.5));k.box('plain',x-.05,x+.05,y-.006,y,z-.2,z-.02,WH)

def press():
    k=Room(8,8.5,3.7,(.92,.9,.84),dado=mul(WD,.9))
    k.at(1.7,5.1);k.solid(-.95,.95,-1.1,1.1,1.6)   # an iron hand press with its bed on rails and a flywheel
    for s in(-.55,.55):k.box('iron',s-.1,s+.1,-.2,.2,0,1.95);k.box('iron',s-.16,s+.16,-.5,.5,0,.12)
    k.box('iron',-.75,.75,-.24,.24,1.75,2.1);k.cyl('brass',0,0,2.1,2.3,.12,.05,12,BR);k.cyl('iron',0,0,1.15,1.75,.09,.09,10);k.box('iron',-.5,.5,-.4,.4,1.02,1.16);k.box('iron',-.42,.42,-1.1,1.1,.78,.86);[k.box('iron',s-.03,s+.03,-1.1,1.1,0,.78) for s in(-.36,.36)];k.box('timber',-.44,.44,-.95,-.1,.86,.93,WD);k.box('plain',-.36,.36,-.88,-.2,.93,.94,(.85,.8,.66));rod(k,'iron',(.5,-.1,1.35),(1.0,-.75,1.25),.025,(1,1,1));k.box('timber',.93,1.07,-.85,-.68,1.2,1.3,WD)
    for i in range(16):a=i*pi/8;b=a+pi/8;rod(k,'iron',(-.86,.5*math.cos(a),1.1+.5*math.sin(a)),(-.86,.5*math.cos(b),1.1+.5*math.sin(b)),.03,(1,1,1));i%4 or rod(k,'iron',(-.86,0,1.1),(-.86,.5*math.cos(a),1.1+.5*math.sin(a)),.02,(1,1,1))
    for y,a in((2.6,1),(4.6,1)):   # slanted cases of lead type along the wall
        k.at(-3.35,y,a);k.solid(-.85,.85,-.45,.55,1.3);k.box('timber',-.8,.8,-.1,.5,0,.95,WD)
        for j in range(5):k.box('timber',-.76,.76,-.13,-.1,.12+j*.16,.25+j*.16,mul(WD,1.25));k.cyl('brass',0,-.15,.17+j*.16,.2+j*.16,.02,.02,6,BR)
        k.poly('timber',[(-.8,-.35,.98),(.8,-.35,.98),(.8,.5,1.42),(-.8,.5,1.42)],WD)
        for i in range(12):
            for j in range(6):u=-.76+i*.127;v=-.31+j*.135;z=1.0+(v+.35)*.518;k.poly('plain',[(u,v,z+.012),(u+.11,v,z+.012),(u+.11,v+.118,z+.073),(u,v+.118,z+.073)],mul((.2,.2,.23),rr(.6,1.5)))
    k.at(0,8.5);shelf(k,3.4,2.5,'box');k.at(3.98,2.4,3);shelf(k,2.6,2.3,'box')
    k.at();table(k,-.9,3.1,1.3,.8);[k.box('plain',-1.4+i*.34,-1.12+i*.34,2.85,3.25,.76,.76+rr(.05,.3),(.82,.77,.63)) for i in range(3)];lampt(k,-.4,3.3,.76)
    for i in range(3):   # sheets drying on lines
        y=6.0+i*.7;rod(k,'plain',(-3.9,y,2.95),(.4,y,2.95),.006,DK)
        for j in range(7):x=-3.6+j*.55;k.box('plain',x,x+.4,y-.004,y+.004,2.4,2.94,(.84,.79,.65));[k.box('plain',x+.04,x+.36-rr(0,.12),y-.007,y-.004,2.82-q*.045,2.835-q*.045,(.2,.18,.16)) for q in range(8)]
    k.at(-2.6,8.5);win(k,0,1.1,1.0,2.6,None);k.at();pend(k,1.6,4.3);pend(k,-1.5,3.6);clock(k.at(2.7,8.5),0,2.4);k.keep=[.2,6.2,0];return k
def book():
    k=Room(7.6,8,3.8,(.62,.74,.62),dado=WD);k.at(0,8);shelf(k,7.2,3.1,'book')
    for y in(2.6,5.4):k.at(-3.78,y,1);shelf(k,2.6,3.1,'book');k.at(3.78,y,3);shelf(k,2.6,3.1,'book')
    k.at(-1.5,3.0);k.solid(-1.1,1.1,-.45,.45,.95);table(k,0,0,2.2,.9)
    for i in range(9):
        x=-.95+i*.23
        for j in range(random.randint(1,5)):a=rr(-.02,.02);k.box('plain',x+a,x+.17+a,-.3+a,-.05+a,.76+j*.035,.79+j*.035,mul(pk([(.35,.1,.07),(.12,.2,.14),(.1,.14,.26),(.33,.22,.11)]),rr(.8,1.3)))
        k.box('plain',x,x+.17,.08,.33,.76,.76+rr(.03,.12),mul((.4,.3,.18),rr(.6,1.4)))
    k.at(1.5,5.6);counter(k,2.0);k.box('plain',-.5,-.2,.2,.42,.98,1.0,CR);k.cyl('brass',.5,.3,.98,1.04,.08,.08,10,BR);lampt(k,.75,.3,.98)
    k.at();[rod(k,'timber',(2.75+s*.2,4.55-.5,0),(2.75+s*.2,4.95,2.9),.025,WD) for s in(-1,1)];[rod(k,'timber',(2.55,4.05+i*.105,.35+i*.33),(2.95,4.05+i*.105,.35+i*.33),.018,WD) for i in range(8)]
    rug(k,0,4.2,2.4,3.6,1);k.solid(-2.6,-1.9,5.2,5.9,.5);k.box('plain',-2.6,-1.9,5.2,5.9,.18,.44,GRN);k.box('plain',-2.6,-1.9,5.78,5.95,.44,1.15,GRN);[k.box('plain',x,x+.12,5.2,5.9,.44,.66,GRN) for x in(-2.62,-2.0)]
    pend(k,0,2.8);pend(k,.4,5.8);k.keep=[1.5,6.9,0];return k
def farm():
    k=Room(7.2,7,3.7,(.8,.84,.8),floor=((.75,.73,.68),(.12,.14,.16)),dado=mul(WD,1.1));k.at(0,7);shelf(k,6.8,1.15,'drawer',.4);k.at(0,7);shelf(k,6.8,3.05,'jar',.3,1.2,step=.33)
    k.at(-3.58,4.6,1);shelf(k,3,2.7,('jar','bottle'),.3);k.at(.4,4.7);counter(k,3.6,'marble')
    x=-1.2;k.cyl('brass',x,.3,.98,1.02,.1,.12,12,BR);k.cyl('brass',x,.3,1.02,1.42,.014,.014,8,BR);k.box('brass',x-.24,x+.24,.292,.308,1.39,1.41,BR);[(k.cyl('brass',x+s*.23,.3,1.12,1.15,.05,.1,12,BR),rod(k,'brass',(x+s*.23,.3,1.4),(x+s*.3,.3,1.15),.004,BR),rod(k,'brass',(x+s*.23,.3,1.4),(x+s*.16,.3,1.15),.004,BR)) for s in(-1,1)]
    k.cyl('plain',-.3,.3,.98,1.1,.06,.09,12,WH);rod(k,'plain',(-.3,.3,1.05),(-.2,.24,1.24),.018,WH);k.cyl('plain',.6,.3,.98,1.5,.1,.13,14,(.1,.42,.2));k.cyl('plain',.6,.3,1.5,1.75,.13,.02,14,(.1,.42,.2));k.cyl('plain',1.2,.3,.98,1.5,.1,.13,14,(.5,.1,.08));k.cyl('plain',1.2,.3,1.5,1.75,.13,.02,14,(.5,.1,.08))
    k.at(3.58,3.0,3);bench(k,2.4,.5,GRN);pic(k,0,2.1,.9,1.1,(.25,.32,.3),oval=1);k.at(-3.58,1.6,1);bench(k,1.4,.45,GRN,0);pic(k,0,1.9,.6,.8,oval=1)
    k.at(-2,0,2);win(k,0,1.2,.9,2.7,None);k.at(2,0,2);win(k,0,1.2,.9,2.7,None);k.at();pend(k,0,3.2,shade=WH);pend(k,-1.8,5.4,shade=WH);pend(k,1.9,5.4,shade=WH);pot(k,3.1,.6);clock(k.at(3.58,5.4,3),0,2.3);k.keep=[.6,5.9,0];return k
def cafe():
    k=Room(9,9,3.8,(.88,.66,.5),floor=((.62,.56,.46),(.32,.14,.1)),dado=mul(WD,.9))
    for y in(2.4,5.2):k.at(-4.48,y,1);bench(k,2.5,.5,RED);k.box('brass',-.8,.8,-.03,0,1.45,2.75,BR);mirror(k,-.72,.72,1.53,2.67,-.036)
    k.at()
    for x,y in((-3.3,1.9),(-3.3,3.2),(-3.3,4.7),(-3.3,6),(-.6,3),(-.8,5.2),(1.8,2.2),(1.7,4.2)):rtable(k,x,y,.34,1 if x<-3 else 3)
    k.at(2.3,6.9);counter(k,3.6,'marble',1.08);k.at(2.3,9);shelf(k,3.8,2.8,('bottle','tin'),.32,1.0);k.box('brass',-1.9,1.9,-.35,-.0,.95,1.0,BR)
    k.at(2.3,6.9);k.cyl('brass',-1.2,.32,1.08,1.14,.13,.13,14,BR);k.cyl('brass',-1.2,.32,1.14,1.5,.14,.17,14,BR);k.cyl('brass',-1.2,.32,1.5,1.62,.17,.06,14,BR);k.cyl('brass',-1.2,.32,1.62,1.72,.06,.07,10,BR);[k.cyl('plain',.0+i*.13,.3,1.08,1.17,.03,.035,10,(.7,.72,.7)) for i in range(8)];[k.cyl('brass',-.6+i*.16,.4,1.08,1.16,.05,.06,10,BR) for i in range(3)]
    k.at(-1.6,9);stove(k.at(),-1.7,8.3);k.at(-3.3,9);pic(k,0,2.1,1.2,.9);clock(k.at(-.4,9),0,2.4)
    k.at(4.48,2.4,3);win(k,0,1.3,.9,2.8);k.at(4.48,4.9,3);win(k,0,1.3,.9,2.8);k.at();[pend(k,x,y,shade=WH) for x,y in((-2.4,2.6),(-2.4,5.4),(1.6,3.4),(2.3,7.1))];k.solid(-.1,.1,1.0,1.2,1.8);k.cyl('timber',0,1.1,0,1.8,.035,.03,8,WD);[rod(k,'timber',(0,1.1,1.75),(.2*math.cos(a),1.1+.2*math.sin(a),1.85),.012,WD) for a in(0,1.57,3.14,4.71)];k.keep=[2.0,8.2,0];return k
def tail():
    k=Room(7,7.6,3.6,(.78,.72,.62),dado=WD);k.at(0,7.6);shelf(k,6.6,2.9,'cloth',.4,step=.34);k.at(-1.3,4.6);table(k,0,0,2.6,1.1,.88)
    for i in range(3):c=pk([(.12,.16,.26),(.2,.2,.2),(.33,.1,.09)]);k.box('plain',-1.1+i*.75,-.6+i*.75,-.35,.35,.88,.93+i*.02,c)
    rod(k,'iron',(.8,.2,.9),(1.05,-.05,.9),.012,(2,2,2));rod(k,'iron',(.82,.0,.9),(1.05,.2,.9),.012,(2,2,2));k.box('plain',-.2,1.0,-.45,-.42,.88,.883,(.7,.6,.25))
    k.at(2.3,3.1,3);k.solid(-.55,.55,-.3,.3,1.1);k.box('timber',-.55,.55,-.25,.25,.74,.78,mul(WD,1.2));[k.box('iron',s-.02,s+.02,-.2,.2,0,.74) for s in(-.45,.45)];k.box('iron',-.3,.3,-.16,.16,.1,.13);k.box('iron',-.28,.3,-.05,.05,.78,.84);k.box('iron',.18,.28,-.05,.05,.84,1.08);k.box('iron',-.26,.28,-.045,.045,1.0,1.08);k.box('iron',-.27,-.2,-.03,.03,.84,1.06);[rod(k,'brass',(.32,.1*math.cos(i*pi/6),.98+.1*math.sin(i*pi/6)),(.32,.1*math.cos((i+1)*pi/6),.98+.1*math.sin((i+1)*pi/6)),.01,BR) for i in range(12)];chair(k,0,-.6,pi)   # the sewing machine
    k.at()
    for x,y,c in((2.6,5.4,(.12,.13,.16)),(1.5,5.9,(.3,.24,.17))):k.solid(x-.25,x+.25,y-.25,y+.25,1.5);k.cyl('timber',x,y,0,.06,.2,.16,10,WD);k.cyl('timber',x,y,.06,.85,.02,.02,8,WD);k.cyl('plain',x,y,.8,1.05,.17,.13,14,c);k.cyl('plain',x,y,1.05,1.4,.13,.19,14,c);k.cyl('plain',x,y,1.4,1.5,.19,.07,14,c);k.cyl('timber',x,y,1.5,1.6,.05,.03,10,WD)
    k.at(-3.48,3.2,1);rod(k,'brass',(-1.6,-.25,2.0),(1.6,-.25,2.0),.015,BR);[garm(k,-1.4+i*.4,-.3,1.98,pk([(.12,.13,.17),(.22,.17,.12),(.28,.28,.28),(.3,.1,.09)])) for i in range(8)];k.solid(-1.7,1.7,-.45,0,1.9)
    k.at(3.48,6.3,3);k.box('timber',-.5,.5,-.07,0,.15,2.3,mul(WD,1.2));mirror(k,-.42,.42,.25,2.2,-.078);k.at(1.9,0,2);win(k,0,1.2);k.at(-2,0,2);win(k,0,1.2);k.at();rug(k,.6,2.4,2.0,2.6,0);pend(k,-1.2,4.4);pend(k,2,3.6);k.keep=[-1.2,6.2,0];return k
def cake():
    k=Room(7.4,7,3.7,(.92,.76,.72),floor=((.8,.77,.7),(.5,.22,.2)));k.at(0,7);shelf(k,6.8,2.7,('bread','tin','jar'),.4,.0,(1.7,1.6,1.45))
    k.at(-1.6,4.5);case(k,2.8,sweets);k.at(1.6,4.5);case(k,2.8,sweets);k.at(.0,4.6);k.cyl('brass',0,.3,1.0,1.02,.1,.1,10,BR);k.solid(-.2,.2,0,.6,1)
    k.at(3.0,4.55);k.box('brass',-.0,.4,.05,.5,1.12,1.5,BR);k.box('plain',.04,.36,.03,.05,1.3,1.46,WH);[k.cyl('plain',.08+i*.08,.0,1.16+.04*(i%2),1.18+.04*(i%2),.018,.018,6,WH) for i in range(4)]
    k.at();rtable(k,-2.6,1.8,.36,2);rtable(k,2.6,1.8,.36,2);[k.cyl('plain',x,1.8,.75,.8,.1,.11,12,WH) for x in(-2.6,2.6)];[k.cyl('plain',x,1.8,.8,.86,.08,.05,10,(.6,.35,.2)) for x in(-2.6,2.6)]
    k.at(-3.68,3.2,1);pic(k,0,2,1.1,.8,(.5,.3,.3));k.at(3.68,3.2,3);k.box('brass',-.6,.6,-.03,0,1.2,2.7,BR);mirror(k,-.53,.53,1.27,2.63,-.036);k.at(-2.2,0,2);win(k,0,1.3,.8,2.7,(.6,.35,.35));k.at(2.2,0,2);win(k,0,1.3,.8,2.7,(.6,.35,.35));k.at();pend(k,-1.7,3.6,shade=WH);pend(k,1.7,3.6,shade=WH);pend(k,0,5.8,shade=WH);k.keep=[.0,5.8,0];return k
def foto():
    k=Room(7.6,8.6,4,(.55,.5,.5),dado=WD);k.at(0,8.6)
    # a painted cloth with a view of the city, a little out of focus as they always were, on a roller
    n=10
    for i in range(n):
        x0,x1=-2+4*i/n,-2+4*(i+1)/n;d0,d1=.03*math.sin(i*1.9),.03*math.sin((i+1)*1.9);u=lambda x:.006+.488*(.255+(x+2)/4*.485);v0,v1=.8125+.006,1-.006
        k.p.append(('pics',[Vector(k.f(Vector(v))) for v in((x0,-.14+d0,.04),(x1,-.14+d1,.04),(x1,-.14,3.05),(x0,-.14,3.05))],(1.25,1.2,1.1),((u(x0),v1),(u(x1),v1),(u(x1),v0),(u(x0),v0))))
    for q in range(8):a,b=q*pi/4,(q+1)*pi/4;k.poly('timber',[(-2.15,-.14+.05*math.cos(a),3.08+.05*math.sin(a)),(2.15,-.14+.05*math.cos(a),3.08+.05*math.sin(a)),(2.15,-.14+.05*math.cos(b),3.08+.05*math.sin(b)),(-2.15,-.14+.05*math.cos(b),3.08+.05*math.sin(b))],WD)
    for s in(-1,1):k.cyl('plain',s*1.05,-.6,0,.12,.2,.17,12,(.7,.67,.6));k.cyl('plain',s*1.05,-.6,.12,.85,.13,.1,12,(.72,.69,.62));k.cyl('plain',s*1.05,-.6,.85,.95,.12,.2,12,(.7,.67,.6));k.solid(s*1.05-.2,s*1.05+.2,-.8,-.4,1)
    pot(k,1.05,-.6,.95,.25);k.at(0,7.2);k.solid(-.35,.35,-.3,.35,.5);chair(k,0,0,0,(.3,.12,.08));k.at();rug(k,0,7.3,3,2,2)
    k.at(.4,4.3);k.solid(-.4,.4,-.4,.4,1.5);[rod(k,'timber',(.08*math.cos(a),.08*math.sin(a),1.2),(.42*math.cos(a),.42*math.sin(a),0),.022,WD) for a in(.5,2.6,4.7)];k.box('timber',-.2,.2,-.18,.14,1.2,1.58,mul(WD,1.2))   # the big camera and its cloth
    for j in range(6):s=.16-.012*j;k.box('plain',-s,s,.14+j*.045,.18+j*.045,1.39-s,1.39+s,(.09,.05,.05) if j%2 else(.16,.08,.07))
    [rod(k,'brass',(0,.4,1.39),(0,.52,1.39),r,BR,12) for r in(.07,)];k.box('plain',-.24,.24,-.5,-.1,1.42,1.63,(.05,.05,.06));k.box('plain',-.24,.24,-.52,-.48,.75,1.6,(.05,.05,.06))
    k.at(-3.78,4.2,1);[pic(k,-1.8+(i%5)*.75,2.75-(i//5)*.75,rr(.42,.6),rr(.5,.62),oval=1) for i in range(15)];k.at(-2.9,4.4,1);case(k,2.4,smalls,1.0,.55)
    k.at(3.78,3.4,3);shelf(k,2.2,2.4,('bottle','box'));k.at(3.78,6.3,3);win(k,0,1.7,.9,3.2,(.3,.3,.32));k.at();[k.cyl('iron',x,y,0,2.4,.025,.02,8) for x,y in((-2.2,6),(2.5,5.6))];[(k.cyl('plain',x,y,2.3,2.5,.28,.1,14,WH),k.cyl('glow',x,y,2.24,2.32,.06,.06,10,(2.2,1.7,1)),k.light(x,y,2.1),k.solid(x-.15,x+.15,y-.15,y+.15,2)) for x,y in((-2.2,6),(2.5,5.6))];pend(k,0,2.2);k.keep=[1.6,3.4,3];return k
def hotel():
    k=Room(9.4,8.6,4.2,(.7,.42,.36),floor=((.72,.68,.6),(.16,.2,.2)),dado=mul(WD,1.1));k.at(-1.6,7.0);counter(k,3.4,'marble',1.1);k.at(-1.6,8.6);k.box('timber',-1.5,1.5,-.12,0,1.2,2.7,WD)
    for i in range(10):
        for j in range(4):x=-1.35+i*.3;z=1.32+j*.33;k.box('plain',x-.12,x+.12,-.125,-.12,z,z+.28,(.12,.08,.06));k.cyl('brass',x,-.15,z+.05,z+.16,.012,.012,6,BR) if random.random()<.8 else 0;random.random()<.4 and k.box('plain',x-.07,x+.07,-.16,-.13,z+.02,z+.12,CR)
    k.at(-1.6,7.0);k.box('plain',-.5,.1,.12,.5,1.1,1.14,(.75,.7,.58));k.cyl('brass',.6,.3,1.1,1.13,.06,.06,10,BR);k.cyl('brass',.6,.3,1.13,1.18,.055,.01,12,BR);lampt(k,1.2,.32,1.1)
    k.at(3.4,8.6);n=11   # the staircase
    for i in range(n):k.box('timber',-1.0,1.0,-3.4+i*.3,-3.1+i*.3,0,.18*(i+1),mul(WD,1.1));k.box('plain',-.6,.6,-3.41+i*.3,-3.1+i*.3,.18*(i+1),.18*(i+1)+.012,RED);k.cyl('timber',-1.0,-3.25+i*.3,.18*(i+1),.18*(i+1)+.9,.025,.02,8,WD)
    rod(k,'timber',(-1.0,-3.4,1.08),(-1.0,-.1,3.05),.04,mul(WD,1.2));k.solid(-1.05,1.1,-3.45,0,3);k.box('timber',-1.12,-.9,-3.5,-3.3,0,1.3,WD);k.cyl('plain',-1.01,-3.4,1.3,1.5,.1,.1,10,(.8,.7,.45))
    k.at(-4.68,3.4,1);sofa(k,2.6,1);k.at(-3.0,3.4);rtable(k,0,0,.38,0,1);k.at();rug(k,-2.6,3.4,3.6,3,1);[pot(k,x,y,0,.45) for x,y in((-4.2,.7),(4.2,.7),(1.4,8.1))];k.at(4.68,2.6,3);k.box('brass',-.8,.8,-.04,0,1.0,3.0,BR);mirror(k,-.72,.72,1.08,2.92,-.046);bench(k,1.8,.45,RED,0);clock(k.at(1.0,8.6),0,2.6)
    k.at();[k.box('plain',1.2+i*.6,1.65+i*.6,1.6,1.95,0,.4+.15*i,mul((.35,.2,.1),1+.3*i)) for i in range(2)];k.solid(1.2,2.3,1.6,1.95,.6);pend(k,-2.4,3.4,drop=1.0,shade=WH);pend(k,-1.6,6.4,drop=1,shade=WH);pend(k,1.6,4,drop=1,shade=WH);k.keep=[-1.8,8.0,0];k.stair=[3.4,4.75];return k
def groc():
    k=Room(6.8,7.4,3.4,(.8,.72,.56),dado=None);k.at(0,7.4);shelf(k,6.4,2.7,('tin','jar','box','bottle'));k.at(-3.38,4.6,1);shelf(k,3.2,2.4,('jar','tin'));k.at(.5,5.2);counter(k,3.4);x=-.9;k.cyl('brass',x,.3,.98,1.02,.1,.12,12,BR);k.cyl('brass',x,.3,1.02,1.42,.014,.014,8,BR);k.box('brass',x-.24,x+.24,.292,.308,1.39,1.41,BR);[k.cyl('brass',x+s*.23,.3,1.12,1.15,.05,.12,12,BR) for s in(-1,1)];[k.cyl('plain',.3+i*.24,.3,.98,1.0+.22,.09,.1,12,(.6,.64,.6)) for i in range(4)];[k.cyl('plain',.3+i*.24,.3,.99,1.12,.085,.085,10,pk([(.6,.12,.1),(.7,.55,.2),(.2,.4,.2)])) for i in range(4)]
    k.at();k.solid(-3.2,-2.4,1.0,2.9,.5)
    for i in range(4):sackg(k,-2.95,1.2+i*.52,[(.62,.42,.14),(.72,.68,.55),(.45,.14,.06),(.3,.17,.08)][i])
    for i in range(3):sackg(k,-2.42,1.35+i*.55,[(.75,.6,.25),(.35,.3,.13),(.8,.77,.7)][i],.22,.42)
    barrelg(k,2.9,1.2,(.12,.13,.06));barrelg(k,2.9,1.95,(.16,.2,.07));barrelg(k,2.9,2.7,(.7,.68,.6));k.solid(2.2,3.3,3.4,4.4,.6);[k.box('timber',2.3+(i%2)*.5,2.75+(i%2)*.5,3.45+(i//2)*.5,3.9+(i//2)*.5,0,.32,WD) for i in range(4)];[k.cyl('plain',2.36+(i%7)*.13,3.52+(i//7)*.13,.32,.43,.05,.035,8,pk([(.75,.38,.06),(.5,.06,.05),(.35,.42,.1)])) for i in range(49)]
    for i in range(9):   # strings of sausage, garlic and peppers under the ceiling
        x=-2.6+i*.65;rod(k,'plain',(x,4.6,3.4),(x,4.6,2.75),.005,DK);[k.cyl('plain',x+.03*math.cos(j*2.4),4.6+.03*math.sin(j*2.4),2.72-j*.07,2.78-j*.07,.035,.025,7,[(.45,.1,.06),(.8,.75,.62),(.5,.05,.03)][i%3]) for j in range(8)]
    k.at(1.9,0,2);win(k,0,1.2,.9,2.5,None);k.at(-1.9,0,2);win(k,0,1.2,.9,2.5,None);k.at();pend(k,-.6,3.2,drop=.6);pend(k,.8,5.9,drop=.55);k.keep=[.6,6.3,0];return k
def home():
    k=Room(7.6,7.6,3.6,(.7,.62,.72),dado=mul(WD,.95));rug(k.at(),0,4.2,3.6,3,2);table(k,0,4.3,1.7,1.05,.76,(.75,.7,.6));[chair(k,x,y,a) for x,y,a in((-1.15,4.3,pi/2),(1.15,4.3,-pi/2),(0,5.15,0),(0,3.45,pi))];lampt(k,0,4.3,.775);[k.cyl('plain',x,y,.775,.785,.11,.12,14,WH) for x,y in((-.5,4.3),(.5,4.3),(0,4.62),(0,3.98))];k.cyl('plain',.35,4.55,.775,.85,.09,.1,10,(.5,.27,.1))
    k.at(-3.78,4.4,1);k.solid(-.8,.8,-.65,0,1.25);k.box('timber',-.78,.78,-.6,0,0,1.2,DK);k.box('timber',-.82,.82,-.64,0,1.2,1.26,mul(DK,1.3));k.box('timber',-.78,.78,-.78,-.55,.68,.74,DK);[k.box('plain',-.7+i*.047,-.7+i*.047+.043,-.78,-.62,.74,.765,WH) for i in range(30)];[k.box('plain',-.68+i*.047,-.68+i*.047+.024,-.72,-.62,.765,.785,BK) for i in range(30) if i%7 not in(2,6)];[k.cyl('brass',s*.55,-.66,1.0,1.08,.015,.02,6,BR) for s in(-1,1)];k.box('plain',-.2,.2,-.62,-.6,.95,1.18,CR);pic(k,0,1.95,.8,.9,oval=1);[pic(k,s*.95,1.9,.42,.55,oval=1) for s in(-1,1)]   # the piano
    k.at(3.78,4.6,3);sofa(k,2.6,0);pic(k,0,1.9,1.1,.8);k.at(-2.3,7.6);shelf(k,1.7,2.3,('jar','book'));k.at(1.4,7.6);win(k,0,1.3,.8,2.7,(.42,.12,.12));stove(k.at(),-.5,7.0);clock(k.at(2.9,7.6),0,2.2);k.at(-2.2,0,2);win(k,0,1.1);pot(k.at(),3.2,.7);k.at(3.78,1.7,3);k.box('plain',-.3,.3,-.03,0,1.6,2.1,(.55,.42,.2));k.box('plain',-.02,.02,-.036,-.03,1.68,2.02,(.4,.1,.08));k.box('plain',-.11,.11,-.036,-.03,1.86,1.9,(.4,.1,.08));k.cyl('glow',0,-.12,1.45,1.5,.02,.01,6,(2,1.2,.4));k.at();pend(k,0,4.3,drop=.8,shade=(.5,.16,.12));k.keep=[1.9,6.2,0];return k
def sofar():
    k=Room(8,7.2,3.2,(.72,.78,.7));k.at(0,7.2);sofa(k,7.6,0);k.at(-3.98,3.7,1);sofa(k,5,1);k.at(3.98,3.9,3);sofa(k,4.4,2);k.at();rug(k,0,3.7,3.2,4.6,1);rug(k,-2.3,2,1.8,2.6,2);rug(k,2.4,2,1.8,2.6,0)
    k.solid(-.45,.45,3.2,4.1,.4);k.cyl('timber',0,3.65,0,.3,.3,.22,8,WD);k.cyl('brass',0,3.65,.3,.33,.5,.52,24,BR);k.cyl('brass',0,3.65,.33,.45,.05,.07,10,BR);k.cyl('brass',0,3.65,.45,.55,.07,.02,10,BR);[k.cyl('plain',.3*math.cos(a),3.65+.3*math.sin(a),.33,.38,.025,.032,8,pk([WH,BLU])) for a in(.3,1.5,2.7,3.9,5.1)]
    k.solid(1.2,1.7,4.6,5.1,.5);k.cyl('brass',1.45,4.85,0,.06,.28,.3,16,BR);k.cyl('brass',1.45,4.85,.06,.3,.05,.05,10,BR);k.cyl('brass',1.45,4.85,.3,.42,.2,.32,16,BR);[k.cyl('glow' if i%3==0 else'plain',1.45+rr(-.16,.16),4.85+rr(-.16,.16),.4,.46,.04,.03,6,(1.4,.4,.08) if i%3==0 else(.12,.1,.09)) for i in range(16)];k.light(1.45,4.6,.7)
    k.at(-2.5,7.2);win(k,0,1.0,1.1,2.5,None);k.at(0,7.2);win(k,0,1.0,1.1,2.5,None);k.at(2.5,7.2);win(k,0,1.0,1.1,2.5,None);k.at(-3.98,1.0,1);k.box('timber',-.5,.5,-.03,0,.4,2.4,WD);[jars(k,-.45,.45,-.24,z,.25) for z in(.62,1.05,1.5,1.95)];[k.box('timber',-.5,.5,-.26,0,z-.03,z,WD) for z in(.62,1.05,1.5,1.95,2.4)];k.solid(-.5,.5,-.3,0,2.4)
    for i in range(7):   # carved wooden ceiling
        x=-3.6+i*1.2;k.box('timber',x-.04,x+.04,0,7.2,3.1,3.18,WD)
    for i in range(6):y=.6+i*1.2;k.box('timber',-4,4,y-.04,y+.04,3.1,3.18,WD)
    k.at();pend(k,0,3.6,drop=.7,shade=(.5,.35,.1));k.keep=[-1.6,5.2,1];return k
def schoolr():
    k=Room(9,9.6,4.2,(.82,.84,.72),dado=(.6,.75,.7));k.at(0,9.6);k.box('timber',-2.2,2.2,-.08,0,1.0,2.6,WD);k.box('plain',-2.1,2.1,-.09,-.08,1.1,2.5,(.05,.09,.07));k.box('timber',-2.2,2.2,-.2,-.08,.96,1.0,WD)
    for r_ in range(4):   # chalk: rows of letters
        x=-1.9
        while x<1.7-(r_%2)*.6:h=rr(.1,.16);[rod(k,'plain',(x+a,-.094,2.25-r_*.3+b),(x+c,-.094,2.25-r_*.3+d),.006,(.7,.7,.64),4) for a,b,c,d in pk([((0,0,0,h),(0,h,.07,h),(.07,h,.07,.02)),((0,h,0,0),(0,0,.08,0),(.08,0,.08,h)),((0,0,.0,h),(0,h*.5,.08,h*.5)),((0,h,.08,h),(.04,h,.04,0),(.04,0,.09,0))])];x+=.15
    k.box('timber',-2.8,2.8,-2.2,0,0,.18,WD);k.solid(-2.8,2.8,-2.2,-2.1,.0);k.at(1.4,8.1);table(k,0,0,1.4,.7,.94);k.box('plain',-.4,-.1,-.15,.1,.94,1.0,RED);k.cyl('plain',.4,0,.94,1.0,.03,.05,10,BR);k.cyl('plain',.4,0,1.0,1.22,.11,.11,14,(.2,.33,.4));lampt(k,-.55,.1,.94);k.at()
    for i in range(4):
        for j in range(2):
            x=-2.1+j*4.2;y=2.0+i*1.25;k.solid(x-1.2,x+1.2,y-.35,y+.55,.75);k.poly('timber',[(x-1.2,y-.35,.7),(x+1.2,y-.35,.7),(x+1.2,y+.1,.78),(x-1.2,y+.1,.78)][::1],mul(WD,1.3));k.box('timber',x-1.2,x+1.2,y-.33,y+.1,.6,.7,WD);k.box('timber',x-1.2,x+1.2,y-.75,y-.45,.4,.44,mul(WD,1.2));[k.box('timber',x+s-.03,x+s+.03,y-.7,y+.1,0,.62 if s else .4,WD) for s in(-1.1,1.1)]
            for q in(-.7,.1,.8):k.box('plain',x+q-.12,x+q+.12,y-.28,y-.1,.735,.75,pk([CR,(.3,.1,.08),BLU]));k.cyl('plain',x+q+.22,y+.04,.77,.81,.025,.025,8,BK)
    k.at(-4.48,4.2,1);k.box('plain',-1.2,1.2,-.02,0,1.5,3.1,(.75,.68,.5));[k.box('plain',a,b,-.026,-.02,c,d,e) for a,b,c,d,e in((-1.0,-.2,2.0,2.8,(.5,.56,.36)),(-.3,.5,1.8,2.5,(.62,.5,.32)),(.3,1.0,2.2,2.9,(.6,.4,.32)),(-.8,.7,1.62,1.85,(.35,.47,.56)))]
    for y in(2.4,4.8,7.2):k.at(4.48,y,3);win(k,0,1.2,1.1,3.2,None)
    k.at();pend(k,-2.1,4,drop=1.1,shade=WH);pend(k,2.1,4,drop=1.1,shade=WH);pend(k,0,7.6,drop=1.1,shade=WH);stove(k,-3.9,8.6);k.keep=[-.9,8.0,0];return k
def bath():
    M=(.78,.77,.73);k=Room(9.6,9.6,5.2,(1.05,1.03,.98),floor=((.7,.69,.66),(.62,.61,.58)),ceil=(.6,.58,.54));k.at();k.solid(-1.5,1.5,3.6,6.6,.5);k.cyl('plain',0,5.1,0,.42,1.65,1.6,8,M);k.cyl('plain',0,5.1,.42,.5,1.75,1.75,8,mul(M,1.08));[k.box('plain',x,x+.5,5.3,5.8,.5,.56,c) for x,c in((-.9,(.6,.12,.1)),(.2,(.15,.3,.45)))]
    for x,y,a in((-4.78,3,1),(-4.78,6.6,1),(4.78,3,3),(4.78,6.6,3),(-2.6,9.58,0),(2.6,9.58,0)):   # marble basins with brass taps under pointed niches
        k.at(x,y,a);k.solid(-.45,.45,-.6,0,.7);k.box('plain',-1.0,1.0,-.1,0,0,2.4,mul(M,.94));k.box('plain',-.42,.42,-.56,-.1,0,.5,mul(M,1.02));k.box('plain',-.48,.48,-.62,-.1,.5,.64,mul(M,1.1));k.box('plain',-.34,.34,-.5,-.16,.63,.645,(.25,.36,.38));[k.box('brass',s*.14-.02,s*.14+.02,-.22,-.1,.98,1.02,BR) for s in(-1,1)];k.box('plain',-.7,.7,-.12,-.1,1.0,2.0,(.22,.42,.5));[k.box('plain',-.6+i*.31,-.4+i*.31,-.13,-.12,1.1+j*.3,1.3+j*.3,pk([(.75,.72,.62),(.5,.14,.1),(.14,.24,.44)])) for i in range(4) for j in range(3)];k.cyl('brass',.3,-.35,.65,.7,.09,.12,12,BR)
    for x in(-2.9,2.9):
        for y in(2.6,7.4):k.at(x,y);k.solid(-.3,.3,-.3,.3,5);k.cyl('plain',0,0,0,.25,.34,.3,12,M);k.cyl('plain',0,0,.25,3.4,.22,.2,14,mul(M,1.04));k.cyl('plain',0,0,3.4,3.8,.2,.38,12,M);k.box('plain',-.4,.4,-.4,.4,3.8,5.2,mul(M,.95))
    k.at();[k.cyl('glow',(1+.9*(i%3))*math.cos(i*.7),5.1+(1+.9*(i%3))*math.sin(i*.7),5.12,5.19,.1,.1,8,(.95,.75,.5)) for i in range(18)];k.light(0,5.1,3.6);[ (k.cyl('brass',x,y,2.0,2.05,.05,.12,10,BR),k.cyl('glow',x,y,2.05,2.14,.03,.02,8,(2,1.3,.5)),k.light(x,y,2.4)) for x,y in((-2.55,2.6),(2.55,7.4))];k.at(-3.4,.02,2);bench(k,1.6,.45,(.5,.4,.3),0);k.keep=[2.0,3.0,0];return k
def masj():
    k=Room(9.4,9.4,5,(1.02,1.0,.94),ceil=(.4,.27,.16));k.at()
    for i in range(3):
        for j in range(3):rug(k,-3.05+i*3.05,1.7+j*3,3,2.95,i+j)
    k.at(0,9.4);k.box('plain',-1.1,1.1,-.12,0,0,3.4,(.72,.7,.64));N=8   # the niche that shows the direction of prayer, tiled
    k.box('plain',-1.0,1.0,-.14,-.12,.1,3.3,(.16,.36,.46));k.box('plain',-.62,.62,-.16,-.14,.0,2.2,(.76,.73,.66));k.poly('plain',[(-.5,-.17,.0),(.5,-.17,.0),(.5,-.17,1.7),(0,-.17,2.3),(-.5,-.17,1.7)],(.2,.28,.33));[k.box('plain',-.95+i*.24,-.79+i*.24,-.15,-.14,z,z+.16,pk([(.78,.75,.66),(.5,.14,.1)])) for i in range(8) for z in(2.5,2.8,3.08)];[k.cyl('brass',s*.85,-.45,0,1.0,.09,.05,12,BR) for s in(-1,1)];[k.cyl('plain',s*.85,-.45,1.0,1.5,.05,.05,10,CR) for s in(-1,1)];[k.cyl('glow',s*.85,-.45,1.5,1.56,.02,.01,6,(2,1.2,.4)) for s in(-1,1)];[k.solid(s*.85-.12,s*.85+.12,-.6,-.3,1.5) for s in(-1,1)]
    k.at(2.9,9.4);k.solid(-.5,.5,-3,0,2.4)   # the pulpit stair
    for i in range(8):k.box('timber',-.45,.45,-2.9+i*.27,-2.63+i*.27,0,.22*(i+1),WD)
    [k.box('timber',s*.47-.03,s*.47+.03,-2.9+i*.27,-2.63+i*.27,0,.22*(i+1)+.7,mul(WD,1.2)) for i in range(8) for s in(-1,1)];k.box('timber',-.5,.5,-.72,0,1.76,1.86,WD);[k.cyl('timber',s*.42,y,1.86,3.4,.04,.04,8,WD) for s in(-1,1) for y in(-.68,-.06)];k.cyl('timber',0,-.37,3.4,4.3,.62,.02,8,WD)
    for y in(2.6,5.0,7.4):k.at(-4.68,y,1);win(k,0,.9,.9,2.7,None);k.at(4.68,y,3);win(k,0,.9,.9,2.7,None) if y<7 else 0
    k.at();[rod(k,'iron',(x,y,5),(x,y,2.9),.008,(1,1,1)) for x,y in((0,4.7),)]
    for i in range(16):a=i*pi/8;b=a+pi/8;r=1.5;rod(k,'iron',(r*math.cos(a),4.7+r*math.sin(a),2.7),(r*math.cos(b),4.7+r*math.sin(b),2.7),.015,(1,1,1));rod(k,'iron',(r*math.cos(a),4.7+r*math.sin(a),2.7),(0,4.7,3.6),.005,(1,1,1)) if i%4==0 else 0;x,y=r*math.cos(a),4.7+r*math.sin(a);k.cyl('plain',x,y,2.6,2.72,.04,.07,8,(.7,.72,.68));k.cyl('glow',x,y,2.66,2.74,.025,.015,6,(2,1.3,.5))
    k.light(0,4.7,2.3);k.light(-2.4,7.5,2.6);k.at(-4.4,.0,2);k.at();[k.box('plain',-3+i*.32,-2.76+i*.32,.3,.55,0,.09,(.2,.12,.07)) for i in range(6)];k.keep=[-1.7,7.4,0];return k
# ---- more houses, and upper floors. k.stair: where the stairs begin; k.roof: where a ladder goes up to the flat roof
def stairs(k,x,y,w=1.0,n=11,a=0):   # a flight against the back wall, seen from the room; its foot is n*.3 in front of the wall
    k.at(x,y,a);W=w/2
    for i in range(n):k.box('timber',-W,W,-3.4+i*.3,-3.1+i*.3,.18*i,.18*(i+1),mul(WD,1.15));k.box('timber',-W-.02,W+.02,-3.43+i*.3,-3.1+i*.3,.18*(i+1)-.03,.18*(i+1),mul(WD,1.5));k.cyl('timber',-W,-3.25+i*.3,.18*(i+1),.18*(i+1)+.9,.022,.02,7,WD)
    rod(k,'timber',(-W,-3.4,1.08),(-W,-.1,3.05),.035,mul(WD,1.3));k.solid(-W-.05,W+.08,-3.4,0,3);k.box('timber',-W-.08,-W+.08,-3.52,-3.36,0,1.25,WD);k.cyl('timber',-W,-3.44,1.25,1.4,.08,.05,10,mul(WD,1.4))
    k.poly('boards',[(-W,-3.1,0),(-W,0,0),(-W,0,1.9)][::-1],(1,.9,.8));p=k.f(Vector((0,-3.9,0)));k.stair=[round(p.x,2),round(p.y,2)];k.at()
def hearth(k,x,y,a=0):   # an open fire under a plastered hood, copper on the shelf
    k.at(x,y,a);k.solid(-1.0,1.0,-.75,0,1.4);P=(.82,.76,.66)
    for s in(-1,1):k.box('plain',min(s*1.0,s*.72),max(s*1.0,s*.72),-.7,0,0,1.25,P)
    k.box('plain',-1.05,1.05,-.8,0,1.25,1.4,mul(P,1.08));k.poly('plain',[(-.95,-.7,1.4),(.95,-.7,1.4),(.45,-.25,k.h),(-.45,-.25,k.h)],P);[k.poly('plain',[(s*.95,-.7,1.4),(s*.95,0,1.4),(s*.45,0,k.h),(s*.45,-.25,k.h)][::1 if s>0 else -1],mul(P,.9)) for s in(-1,1)]
    k.poly('plain',[(-.72,-.02,0),(.72,-.02,0),(.72,-.02,1.25),(-.72,-.02,1.25)],(.05,.04,.035));k.box('plain',-.72,.72,-.75,0,0,.08,(.3,.28,.26))
    for i in range(4):rod(k,'timber',(-.35+i*.12,-.45,.12),(.2+i*.08,-.28,.2+.05*(i%2)),.045,DK)
    [k.cyl('glow',rr(-.28,.28),rr(-.45,-.25),.14,rr(.3,.62),.07,.01,6,(2.2,rr(.7,1.1),.15)) for _ in range(9)];rod(k,'iron',(0,-.36,1.25),(0,-.36,.95),.012,(1,1,1));k.cyl('iron',0,-.36,.62,.92,.17,.2,14)
    for i in range(6):k.cyl('brass',-.8+i*.32,-.62,1.4,1.4+rr(.12,.3),.09,.07,12,mul(BR,rr(.8,1.2)))
    k.light(0,-.9,.8);k.at()
def bed(k,x,y,w=1.5,c=RED,a=0,brass=1):   # head to the wall
    k.at(x,y,a);W=w/2;k.solid(-W,W,-2.05,0,.6);m,cc=('brass',BR) if brass else('timber',mul(WD,1.2));k.box('timber',-W,W,-2.0,-.05,.22,.34,WD);k.box('plain',-W+.03,W-.03,-1.98,-.08,.34,.55,(.78,.74,.64));k.box('plain',-W-.02,W+.02,-2.0,-.62,.5,.62,c)
    for i in range(6):
        for j in range(5):q=pk([mul(c,1.5),mul(c,.6),CR,BLU,(.5,.35,.12)]);k.box('plain',-W+.04+i*w/6.2,-W+.04+(i+.82)*w/6.2,-1.95+j*.26,-1.74+j*.26,.62,.626,q)
    [k.box('plain',s*W*.5-.3,s*W*.5+.3,-.52,-.12,.55,.72,WH) for s in(-1,1)]
    for yy,h in((-.04,1.35),(-2.03,.95)):
        [k.cyl(m,u,yy,0,h,.028,.028,8,cc) for u in(-W,W)];[k.cyl(m,-W+i*w/7,yy,.4,h-.06,.012,.012,6,cc) for i in range(1,7)];rod(k,m,(-W,yy,h-.05),(W,yy,h-.05),.02,cc);rod(k,m,(-W,yy,.42),(W,yy,.42),.016,cc);[k.cyl(m,u,yy,h,h+.09,.045,.02,10,cc) for u in(-W,W)]
    k.at()
def chest(k,x,y,w=1.0,a=0,c=(.30,.13,.07)):
    k.at(x,y,a);W=w/2;k.solid(-W,W,-.55,0,.6);k.box('timber',-W,W,-.52,0,.06,.46,WD);k.box('plain',-W+.03,W-.03,-.525,-.52,.1,.42,c);k.box('timber',-W-.02,W+.02,-.54,.0,.46,.58,mul(WD,1.2));[k.box('brass',u-.03,u+.03,-.53,-.0,.06,.585,BR) for u in(-W*.7,W*.7)];k.box('brass',-.05,.05,-.545,-.52,.38,.5,BR);k.at()
def wardrobe(k,x,y,a=0):
    k.at(x,y,a);k.solid(-.7,.7,-.6,0,2.2);k.box('timber',-.7,.7,-.55,0,0,2.1,mul(WD,.9));k.box('timber',-.78,.78,-.62,0,2.1,2.24,mul(WD,1.3))
    for s in(-1,1):k.box('timber',s*.35-.3,s*.35+.3,-.58,-.55,.12,2.0,mul(WD,1.15));k.box('timber',s*.35-.22,s*.35+.22,-.6,-.58,.3,1.0,mul(WD,.8));k.box('timber',s*.35-.22,s*.35+.22,-.6,-.58,1.1,1.85,mul(WD,.8));k.cyl('brass',s*.07,-.61,1.05,1.12,.018,.018,6,BR)
    k.at()
def cradle(k,x,y):
    k.at(x,y);k.solid(-.32,.32,-.5,.5,.6);k.box('timber',-.28,.28,-.46,.46,.22,.27,WD);[k.box('timber',s*.28-.02,s*.28+.02,-.46,.46,.22,.52,mul(WD,1.2)) for s in(-1,1)];[k.box('timber',-.28,.28,t-.02,t+.02,.22,.72 if t>0 else .5,mul(WD,1.3)) for t in(-.46,.46)];k.box('plain',-.24,.24,-.4,.2,.27,.42,(.6,.62,.72));k.box('plain',-.16,.16,.2,.4,.27,.44,WH)
    for t in(-.4,.4):
        for i in range(6):u=-.36+i*.14;k.box('timber',u-.07,u+.07,t-.02,t+.02,.03+.22*(u*1.1)**2*2,.09+.22*(u*1.1)**2*2,WD)
    k.at()
def home2():   # the kitchen of a big family: hearth, long table, loom, stairs
    k=Room(8.4,8.2,3.5,(.86,.74,.56),floor=((.56,.36,.27),(.50,.31,.23)));hearth(k,-1.2,8.2);stairs(k,3.3,8.2);table(k.at(),-1.6,4.4,2.4,1.0,.76,None);[chair(k,x,y,a) for x,y,a in((-2.4,3.6,pi),(-1.6,3.6,pi),(-.8,3.6,pi),(-2.2,5.25,0),(-1.0,5.25,0))];lampt(k,-1.6,4.4,.77);[k.cyl('plain',-2.5+i*.45,4.2+.35*(i%2),.77,.80,.12,.13,14,WH) for i in range(5)];k.cyl('plain',-.75,4.6,.77,.90,.13,.16,12,(.55,.28,.1))
    k.at(-4.18,6.4,1);shelf(k,2.2,2.3,('jar','tin','bottle'));k.at(-4.18,2.4,1);win(k,0,1.2,.95,2.4,(.55,.45,.25));k.at(2.2,0,2);win(k,0,1.2,.95,2.4,(.55,.45,.25));k.at()
    k.solid(1.4,3.2,1.4,2.9,1.6);[k.box('timber',x-.05,x+.05,y-.05,y+.05,0,1.75,WD) for x in(1.45,3.15) for y in(1.5,2.8)];[k.box('timber',1.4,3.2,y-.05,y+.05,z,z+.1,mul(WD,1.2)) for y in(1.5,2.8) for z in(.5,1.65)]   # the loom with a half-made rug
    [rod(k,'plain',(1.55+i*.05,1.52,1.7),(1.55+i*.05,2.75,.62),.003,CR,4) for i in range(31)];rug(k,2.3,2.4,1.5,.7,1,.68);k.box('timber',1.5,3.1,1.0,1.25,.4,.46,WD)
    [sackg(k,-3.7,.7+i*.55,[(.7,.62,.45),(.5,.35,.15)][i%2]) for i in range(2)];[k.cyl('plain',-3.0+i*.3,8.0,1.9-.03*(i%2),2.3,.02,.05,6,pk([(.5,.08,.05),(.8,.76,.65),(.2,.3,.1)])) for i in range(4)];pend(k,-1.6,4.4,drop=.7);k.keep=[.6,6.6,0];return k
def home3():   # a cobbler lives where he works: bench, lasts, boots, a bed in the corner, stairs
    k=Room(7.4,7.8,3.2,(.62,.68,.66),dado=mul(WD,.8));stairs(k,-2.75,7.8);table(k.at(),1.5,4.6,1.8,.8,.7);[k.box('plain',.8+i*.32,.98+i*.32,4.4,4.68,.7,.78+.05*(i%3),pk([DK,(.12,.08,.05),(.35,.2,.1)])) for i in range(5)];rod(k,'iron',(1.9,4.85,.72),(2.2,4.7,.76),.012,(1,1,1));k.cyl('timber',1.5,5.6,0,.42,.2,.17,10,WD);lampt(k,2.2,4.75,.71)
    k.at(3.68,4.6,3);shelf(k,2.6,2.2,('box','tin'));k.at(0,7.8);k.box('timber',-.6,1.8,-.3,0,1.5,1.54,WD);[ (k.box('plain',-.5+i*.38,-.38+i*.38,-.27,-.03,1.54,1.6,BK),k.cyl('plain',-.44+i*.38,-.08,1.6,1.82,.05,.06,8,pk([BK,(.25,.12,.06)]))) for i in range(6)]
    bed(k,2.75,2.3,1.1,BLU,3,0);k.at(-3.68,2.6,1);win(k,0,1.0,.9,2.2,None);k.at(1.7,0,2);win(k,0,1.1,.9,2.3,(.25,.3,.2));k.at();rug(k,-.6,3.4,2.2,3.2,0);pic(k.at(1.0,7.8),0,2.3,.5,.6,oval=1);k.at();pot(k,-3.2,.8);pend(k,.8,4.2,drop=.6);k.keep=[.4,6.2,0];return k
def sofa2():   # the lower room of a wooden house: blue boards, low seats round a brazier, stairs with a carpet
    k=Room(8.2,7.8,3.3,(.52,.66,.76));stairs(k,-3.2,7.8);k.at(1.2,7.8);sofa(k,4.6,1);k.at(4.08,3.6,3);sofa(k,4.6,0);k.at();rug(k,1.2,4.2,3.4,3.6,2);rug(k,-1.6,2.0,2.2,3.0,1)
    k.solid(.8,1.6,3.8,4.6,.4);k.cyl('brass',1.2,4.2,0,.05,.42,.44,20,BR);k.cyl('brass',1.2,4.2,.05,.3,.07,.07,10,BR);k.cyl('brass',1.2,4.2,.3,.42,.26,.42,20,BR);[k.cyl('glow' if i%3==0 else 'plain',1.2+rr(-.22,.22),4.2+rr(-.22,.22),.4,.47,.05,.03,6,(1.5,.45,.08) if i%3==0 else(.14,.12,.1)) for i in range(20)];k.light(1.2,4.0,.8)
    for x in(-.2,1.2,2.6):k.at(x,7.8);win(k,0,.95,1.1,2.5,None)
    k.at(-4.08,2.2,1);k.box('timber',-1.1,1.1,-.35,0,0,2.5,mul(WD,.95));[k.box('timber',-1.0+i*.7,-.4+i*.7,-.38,-.35,.1,1.0,mul(WD,1.3)) for i in range(3)];[jars(k,-1.0,1.0,-.36,z,.26) for z in(1.12,1.6,2.05)];k.solid(-1.1,1.1,-.4,0,2.5);k.at()
    [k.box('timber',-4.1,4.1,y-.05,y+.05,3.16,3.28,WD) for y in(.8,2.2,3.6,5.0,6.4)];pend(k,1.2,4.2,drop=.75,shade=(.12,.3,.36));k.keep=[-.4,5.6,0];return k
def post():   # the telegraph room: a counter with a brass grille, two keys, tape, a wall of pigeon-holes, batteries
    k=Room(9.4,8.4,4.2,(.74,.72,.58),floor=((.68,.64,.56),(.26,.30,.28)),dado=mul(WD,1.0));k.at(0,4.4);k.solid(-4.7,2.6,0,.7,1.1);k.box('timber',-4.7,2.6,0,.7,0,1.05,WD);k.box('timber',-4.7,2.65,-.08,.75,1.05,1.12,mul(WD,1.4));[k.box('timber',-4.5+i*1.0,-3.7+i*1.0,-.03,0,.15,.9,mul(WD,1.25)) for i in range(7)]
    [k.cyl('brass',-4.6+i*.12,.1,1.12,1.95,.009,.009,6,BR) for i in range(60) if i%20 not in(9,10,11)];[rod(k,'brass',(-4.7,.1,z),(2.6,.1,z),.018,BR) for z in(1.95,1.55)]
    k.at(0,8.4);k.box('timber',-3.4,1.0,-.3,0,.9,3.3,WD)
    for i in range(14):
        for j in range(8):x=-3.3+i*.305;z=.98+j*.285;k.box('plain',x,x+.26,-.305,-.3,z,z+.24,(.09,.07,.05));random.random()<.7 and k.box('plain',x+.03,x+.22,-.32,-.29,z+.01,z+rr(.05,.2),pk([CR,WH,(.62,.55,.4)]))
    for x in(-2.6,-.4):
        table(k.at(),x,6.2,1.4,.8,.76);k.box('timber',x-.3,x+.1,6.05,6.3,.76,.8,mul(WD,1.4));k.cyl('brass',x-.2,6.17,.8,.86,.04,.04,10,BR);rod(k,'brass',(x-.22,6.17,.87),(x+.06,6.17,.85),.012,BR);k.cyl('plain',x+.09,6.17,.84,.89,.03,.03,10,BK);k.cyl('brass',x+.42,6.2,.76,.94,.12,.12,16,BR);k.box('plain',x+.2,x+.65,6.0,6.02,.765,.77,WH);chair(k,x,6.95,0);lampt(k,x-.52,6.35,.76)
    k.at(3.7,8.4);k.solid(-.9,.9,-.6,0,1.8);[k.box('timber',-.9,.9,-.55,0,z,z+.05,WD) for z in(.3,.9,1.5)];[k.cyl('plain',-.75+i*.3,-.28,z+.05,z+.35,.1,.1,10,(.34,.48,.46)) for i in range(6) for z in(.3,.9,1.5)]   # wet batteries in glass
    k.at(4.68,3.0,3);k.box('plain',-1.2,1.2,-.03,0,1.3,2.9,(.72,.66,.5));[k.box('plain',a,b,-.036,-.03,c,d,e) for a,b,c,d,e in((-1.0,-.1,2.0,2.7,(.55,.58,.4)),(-.1,1.0,1.6,2.4,(.6,.5,.34)),(-.9,.2,1.45,1.8,(.4,.5,.56)))];[rod(k,'plain',(rr(-1,1),-.04,rr(1.5,2.7)),(rr(-1,1),-.04,rr(1.5,2.7)),.005,(.4,.05,.04)) for _ in range(12)]
    k.at(-4.68,2.2,1);bench(k,2.4,.45,GRN);k.at(2.9,0,2);win(k,0,1.2,1.0,2.9,None);k.at(-2.9,0,2);win(k,0,1.2,1.0,2.9,None);clock(k.at(2.0,8.4),0,2.9);k.at();pend(k,-1.4,2.4,drop=1.1,shade=WH);pend(k,-1.5,6.0,drop=1.1,shade=GRN);k.keep=[-1.5,7.6,0];return k
def karak():   # the police post: desk, ledgers, a rack of rifles, a cell with bars
    k=Room(8.8,8.4,3.7,(.66,.70,.60),dado=(.42,.5,.42));table(k.at(),-1.4,5.6,2.2,1.0,.78,(.10,.2,.14));chair(k,-1.4,6.5,0);lampt(k,-.6,5.7,.79);k.box('plain',-1.9,-1.2,5.3,5.75,.79,.84,(.36,.08,.06));k.box('plain',-1.85,-1.25,5.33,5.72,.84,.855,CR);k.cyl('plain',-2.2,5.8,.79,.87,.04,.04,8,BK);[k.box('plain',-.35+i*.02,-.05+i*.02,5.35,5.55,.79+i*.03,.815+i*.03,pk([CR,WH])) for i in range(4)]
    k.at(-1.4,8.4);k.box('plain',-.9,.9,-.03,0,1.2,2.6,(.72,.66,.5));[k.box('plain',a,b,-.036,-.03,c,d,e) for a,b,c,d,e in((-.8,0,1.8,2.5,(.55,.58,.4)),(0,.8,1.4,2.2,(.6,.5,.34)),(-.7,.3,1.3,1.6,(.4,.5,.56)))];k.at(-4.38,5.2,1);shelf(k,2.6,2.4,'book')
    k.at(-4.38,2.0,1);k.solid(-.9,.9,-.3,0,1.6);k.box('timber',-.9,.9,-.3,0,.0,.25,WD);k.box('timber',-.9,.9,-.16,0,1.0,1.1,WD)
    for i in range(6):x=-.72+i*.29;rod(k,'timber',(x,-.22,.26),(x,-.12,.95),.03,mul(WD,1.2));rod(k,'iron',(x,-.12,.95),(x,-.08,1.55),.014,(1,1,1))
    k.at();k.solid(1.7,1.8,4.6,8.4,3.7);k.solid(1.8,4.4,4.55,4.65,3.7);[k.cyl('iron',1.75,4.7+i*.16,0,3.7,.018,.018,7) for i in range(23)];[k.cyl('iron',1.85+i*.16,4.6,0,3.7,.018,.018,7) for i in range(16)];[rod(k,'iron',(1.75,4.6,z),(1.75,8.4,z),.022,(1,1,1)) for z in(.9,2.1)];[rod(k,'iron',(1.75,4.6,z),(4.4,4.6,z),.022,(1,1,1)) for z in(.9,2.1)]
    k.box('timber',2.1,4.3,7.7,8.3,.4,.46,WD);k.box('plain',2.4,3.4,7.8,8.2,.46,.52,(.4,.36,.3));k.cyl('timber',4.0,5.2,0,.35,.16,.18,10,WD);k.at(3.1,8.4);k.box('plain',-.3,.3,-.02,0,2.5,3.0,(.12,.13,.2));[k.cyl('iron',-.24+i*.12,-.03,2.5,3.0,.012,.012,6) for i in range(5)]
    k.at(2.6,0,2);win(k,0,1.2,1.0,2.6,None);stove(k.at(),3.7,1.2);clock(k.at(.9,8.4),0,2.3);k.at();pend(k,-1.2,3.6,drop=.9,shade=WH);k.keep=[-2.6,7.2,0];return k
def kule_():   # the room at the top of the fire watch: eight sides made of four, windows all round, bell, baskets and lanterns
    k=Room(5.2,5.2,3.0,(.62,.5,.4),dado=None);
    for x,y,a in((-1.2,5.2,0),(1.2,5.2,0),(-2.58,1.6,1),(-2.58,3.7,1),(2.58,1.6,3),(2.58,3.7,3)):k.at(x,y,a);win(k,0,1.3,.95,2.4,None)
    k.at();k.solid(-.25,.25,2.5,3.0,1.2);k.cyl('timber',0,2.75,0,.08,.4,.4,12,WD);k.cyl('brass',0,2.75,.08,1.05,.04,.04,10,BR);rod(k,'brass',(-.3,2.6,1.05),(.55,3.1,1.22),.05,BR,10);rod(k,'brass',(.55,3.1,1.22),(.75,3.2,1.26),.065,BR,10)   # the long glass
    rod(k,'iron',(1.7,4.4,3.0),(1.7,4.4,2.3),.012,(1,1,1));k.cyl('brass',1.7,4.4,1.95,2.3,.26,.10,16,BR);k.cyl('iron',1.7,4.4,1.85,2.0,.03,.03,8)
    for i in range(3):k.cyl('iron',-2.2,1.0+i*.5,0,.04,.13,.13,10);k.cyl('glow',-2.2,1.0+i*.5,.05,.28,.09,.1,10,(1.8,1.1,.4) if i==1 else(.5,.4,.3));k.cyl('iron',-2.2,1.0+i*.5,.28,.38,.13,.03,10)
    k.light(-2.0,1.5,.7);k.at(-1.6,.0,2);k.at();[k.cyl('timber',2.1,.8+i*.4,0,.3,.16,.18,10,WD) for i in range(2)];rug(k,0,2.6,2.4,3.0,0);pend(k,0,2.0,drop=.55);k.keep=[-1.2,4.2,0];return k
def up1():   # upstairs, a bedroom: brass bed, cradle, wardrobe, washstand
    k=Room(6.8,6.6,3.0,(.80,.66,.62),dado=None);bed(k,-1.6,6.6,1.6,RED);wardrobe(k,1.7,6.6);cradle(k,.2,4.6);rug(k.at(),-.4,3.0,2.6,3.0,1);chest(k,-3.38,2.6,1.1,1)
    k.at(3.38,4.0,3);k.solid(-.5,.5,-.5,0,.9);k.box('timber',-.5,.5,-.5,0,.0,.78,WD);k.box('plain',-.54,.54,-.54,0,.78,.82,WH);k.cyl('plain',0,-.27,.82,.94,.12,.22,16,WH);k.cyl('plain',.32,-.2,.82,1.1,.08,.06,12,WH);k.box('brass',-.3,.3,-.05,-.02,1.2,1.9,BR);mirror(k,-.25,.25,1.25,1.85,-.052)
    k.at(3.38,1.8,3);win(k,0,1.0,.85,2.2,(.7,.66,.55));k.at(-3.38,4.6,1);win(k,0,1.0,.85,2.2,(.7,.66,.55));[pic(k.at(-1.6+x,6.6),0,2.1,.4,.5,oval=1) for x in(-.4,.4)];table(k.at(),-2.85,5.9,.5,.5,.6);lampt(k,-2.85,5.9,.6);pend(k,.2,3.0,drop=.5,shade=(.6,.42,.36));k.keep=[1.0,5.2,0];return k
def up2():   # upstairs in a wooden house: seats along the bay window, bedding folded in the niche, a low table
    k=Room(7.4,6.8,3.0,(.66,.58,.42));k.at(0,6.8);sofa(k,7.0,2);[(k.at(x,6.8),win(k,0,.9,.95,2.3,None)) for x in(-2.7,-1.35,0,1.35,2.7)];k.at(3.68,3.6,3);sofa(k,3.4,1);rug(k.at(),0,3.8,3.4,3.4,0)
    k.at(-3.68,3.4,1);k.solid(-1.2,1.2,-.6,0,1.6);k.box('timber',-1.25,1.25,-.62,0,0,.12,WD);[k.box('timber',s*1.22-.04,s*1.22+.04,-.62,0,0,2.4,WD) for s in(-1,1)];k.box('timber',-1.26,1.26,-.62,0,2.4,2.55,mul(WD,1.2));[k.box('plain',-1.1,1.1,-.56,-.04,.14+i*.17,.29+i*.17,pk([RED,BLU,CR,(.5,.36,.12),GRN,(.62,.55,.44)])) for i in range(8)]
    k.at();k.solid(-.5,.5,3.4,4.2,.35);k.cyl('timber',0,3.8,0,.3,.34,.3,10,WD);k.cyl('brass',0,3.8,.3,.33,.52,.54,24,BR);lampt(k,0,3.8,.33);[k.cyl('plain',.34*math.cos(a),3.8+.34*math.sin(a),.33,.38,.03,.036,8,WH) for a in(.4,2.2,4.0)];chest(k,2.4,.62,1.0,2);[k.box('timber',-3.7,3.7,y-.05,y+.05,2.86,2.98,WD) for y in(1.2,2.6,4.0,5.4)];pend(k,0,3.8,drop=.6,shade=(.4,.16,.1));k.keep=[-1.4,5.0,0];return k
def up3():   # upstairs under the flat roof: a writing table, books, trunks, washing on a line, and the ladder to the terrace
    k=Room(7.0,7.0,2.9,(.70,.70,.62));k.at(-1.6,7.0);shelf(k,3.2,2.3,'book');table(k.at(),-1.2,4.6,1.6,.8,.76);chair(k,-1.2,5.35,0);lampt(k,-1.75,4.7,.77);k.box('plain',-1.4,-1.0,4.4,4.72,.77,.79,CR);k.box('plain',-.8,-.55,4.45,4.75,.77,.86,(.3,.1,.08));k.cyl('plain',-.65,4.35,.77,.83,.03,.03,8,BK)
    chest(k,-3.48,2.4,1.2,1);chest(k,-3.48,4.0,1.0,1,(.12,.2,.16));bed(k,2.6,3.0,1.0,GRN,3,0);k.at(3.48,5.2,3);win(k,0,1.0,.9,2.2,None);k.at(-2.0,0,2);win(k,0,1.0,.9,2.2,(.3,.36,.42));k.at()
    [rod(k,'timber',(2.0+s*.24,5.4,0),(2.0+s*.24,6.5,2.9),.035,mul(WD,1.4)) for s in(-1,1)];[rod(k,'timber',(1.76,5.4+i*.122+.1,.29+i*.32),(2.24,5.4+i*.122+.1,.29+i*.32),.022,mul(WD,1.6)) for i in range(8)];k.box('glow',1.5,2.5,6.0,6.95,2.885,2.9,(.5,.46,.6));[k.box('timber',a,b,c,d,2.78,2.9,WD) for a,b,c,d in((1.4,1.5,5.9,7),(2.5,2.6,5.9,7),(1.4,2.6,5.9,6.0))];k.solid(1.7,2.3,5.9,7.0,2.9);k.roof=[2.0,5.0]
    rug(k,.2,3.4,2.0,2.8,2);pend(k,-1.0,3.6,drop=.45);k.keep=[.4,5.8,0];return k
L=[('press',press),('book',book),('farm',farm),('cafe',cafe),('tail',tail),('cake',cake),('foto',foto),('hotel',hotel),('groc',groc),('home',home),('sofa',sofar),('school',schoolr),('bath',bath),('masj',masj),('home2',home2),('home3',home3),('sofa2',sofa2),('post',post),('karak',karak),('kule',kule_),('up1',up1),('up2',up2),('up3',up3)]
J={}
for n,fn in L:
    k=fn();k.f=lambda v:v;commit('r_'+n,k,12,1.6);J[n]=dict(w=k.w,d=k.d,h=k.h,s=k.sol,keep=k.keep,lamps=k.lamps,**({'stair':k.stair} if getattr(k,'stair',None) else {}),**({'roof':k.roof} if getattr(k,'roof',None) else {}))
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'));bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
open(OUTJ,'w').write('// made by blender/rooms.py: size of every room, what stands in it [x0,x1,y0,y1,height], where the keeper stands, the lamps\nexport default '+json.dumps(J,separators=(',',':'))+';\n')
