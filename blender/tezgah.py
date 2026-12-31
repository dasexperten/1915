# Market stalls of 1915: fruit, greens, spices, bread, fish, cloth, copper, and a hand cart.   blender -b --python tezgah.py -- out.glb
# Front -Y, 1 unit = 1 m. A stall is 2.6 m wide and 1.4 m deep, its middle at the origin.
import os,bmesh
src2=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hay.py'),encoding='utf8').read()
exec(src2[:src2.index("L=[('ter1',ter1)")])
for n in('fabric','plank','brass','sackc'):
    m=bpy.data.materials.new(n);m.use_nodes=True;MATS[n]=m
random.seed(1311);R1=random.uniform;pk=random.choice;pi=math.pi;mul=lambda c,f:tuple(v*f for v in c)
W1=(1.0,.84,.64);W2=(.98,.76,.54);BR=(.72,.5,.2);WH=(.86,.82,.72)
def rod(k,m,a,b,r,c,n=7,r2=None):
    A,B=Vector(a),Vector(b);d=(B-A).normalized();u=d.cross(Vector((0,0,1)));u=(u if u.length>.01 else Vector((1,0,0))).normalized();v=d.cross(u);r2=r if r2 is None else r2;P=lambda q,i,rr:tuple(q+(u*math.cos(i*2*pi/n)+v*math.sin(i*2*pi/n))*rr)
    for i in range(n):k.poly(m,[P(A,i+1,r),P(A,i,r),P(B,i,r2),P(B,i+1,r2)],c)
    k.poly(m,[P(B,i,r2) for i in range(n)][::-1],c)
def orb(k,x,y,z,r,c,sz=1.0,n=9,m='plain',dip=.18):   # a fruit: a ball with a small hollow at the stalk, lighter on the top
    J=4 if r<.05 else 5 if r<.09 else 9;n=min(n,7) if r<.05 else n;ring=[]   # small fruit needs fewer sides: it is shaded round
    for j in range(J+1):
        t=pi*j/J;rr=math.sin(t);h=math.cos(t);h-=dip*max(0,h)**6;ring.append((max(rr,.02)*r,h*r*sz))
    a0=R1(0,6)
    for j in range(J):
        f=1.18-.16*j
        for i in range(n):
            a,b=a0+2*pi*i/n,a0+2*pi*(i+1)/n;p,q=ring[j],ring[j+1];k.poly(m,[(x+q[0]*math.cos(a),y+q[0]*math.sin(a),z+q[1]),(x+q[0]*math.cos(b),y+q[0]*math.sin(b),z+q[1]),(x+p[0]*math.cos(b),y+p[0]*math.sin(b),z+p[1]),(x+p[0]*math.cos(a),y+p[0]*math.sin(a),z+p[1])],mul(c,f))
def heap(k,x,y,z,w,d,r,cols,sz=1,layers=3,rnd=.012,**o):   # fruit laid in rows, each layer in the hollows of the one below
    for L in range(layers):
        nx=max(1,int((w-2*L*r)/(2*r)));ny=max(1,int((d-2*L*r)/(2*r)))
        for i in range(nx):
            for j in range(ny):
                if L and random.random()<.10:continue
                orb(k,x+(i-(nx-1)/2)*2*r+R1(-rnd,rnd),y+(j-(ny-1)/2)*2*r+R1(-rnd,rnd),z+r*.9+L*r*1.45,r*R1(.9,1.06),mul(pk(cols),R1(.85,1.12)),sz,**o)
def basket(k,x,y,z,w,d,h,c=(.62,.44,.24),tilt=0):   # woven: upright ribs, rows that go in and out, a twisted rim
    n=22;P=[]
    for i in range(n):
        a=2*pi*i/n;e=lambda v:math.copysign(abs(v)**.55,v);P.append((e(math.cos(a)),e(math.sin(a))))
    f=lambda p,t,o=0:(x+p[0]*(w/2*(.82+.18*t)+o),y+p[1]*(d/2*(.82+.18*t)+o),z+h*t+tilt*p[1]*d/2)
    rows=max(4,int(h/.035))
    for j in range(rows):
        t0,t1=j/rows,(j+.92)/rows
        for i in range(n):
            o0=.010 if(i+j)%2 else -.004;o1=.010 if(i+1+j)%2 else -.004;p,q=P[i],P[(i+1)%n];k.poly('plain',[f(p,t0,o0),f(q,t0,o1),f(q,t1,o1),f(p,t1,o0)],mul(c,.78+.34*((i+j)%2)+R1(-.05,.05)))
    for i in range(n):p,q=P[i],P[(i+1)%n];rod(k,'plain',f(p,1,.006),f(q,1,.006),.016,mul(c,.9 if i%2 else 1.2),5)
    k.poly('plain',[f(p,.55,-.02) for p in P],mul(c,.45))
def crate(k,x,y,z,w,d,h,c=W1):   # a slatted box
    for s in(-1,1):
        for q in range(3):a=z+q*h/3+.008;k.box('plank',x-w/2,x+w/2,min(y+s*d/2,y+s*(d/2-.014)),max(y+s*d/2,y+s*(d/2-.014)),a,a+h/3-.018,mul(c,R1(.85,1.1)));k.box('plank',min(x+s*w/2,x+s*(w/2-.014)),max(x+s*w/2,x+s*(w/2-.014)),y-d/2,y+d/2,a,a+h/3-.018,mul(c,R1(.85,1.1)))
        for t in(-1,1):k.box('plank',x+s*(w/2-.03)-.018,x+s*(w/2-.03)+.018,y+t*(d/2-.03)-.018,y+t*(d/2-.03)+.018,z,z+h,mul(c,.8))
    k.box('plank',x-w/2,x+w/2,y-d/2,y+d/2,z,z+.015,mul(c,.7))
def frame_(k,H=2.35,tilt=.22,c=W2,hb=.62,hf=.80):
    # turned legs, a sloping table of boards with a lip, cross-bracing, posts tied with rope
    for x in(-1.24,1.24):
        rod(k,'plank',(x,-.62,0),(x*.985,-.62,H),.042,c,8,.034);rod(k,'plank',(x,.62,0),(x*.985,.62,H+.38),.042,c,8,.034);rod(k,'plank',(x,-.62,.25),(x,.62,.6),.022,mul(c,.9),6)
        for z in(H-.03,H-.07,H-.11):rod(k,'plain',(x*.985-.05,-.62,z),(x*.985+.05,-.62,z+.012),.013,(.62,.52,.34),5)
    n=8
    for i in range(n):
        y0=-.70+i*1.40/n;y1=y0+1.40/n-.012;z=lambda y:hb+.10+(y+.70)/1.4*(hf-hb+.12);b=mul(W1,R1(.8,1.12));e=R1(-.02,.02);k.poly('plank',[(-1.33+e,y0,z(y0)),(1.33+e,y0,z(y0)),(1.33+e,y1,z(y1)),(-1.33+e,y1,z(y1))],b);k.poly('plank',[(-1.33+e,y0,z(y0)-.03),(1.33+e,y0,z(y0)-.03),(1.33+e,y0,z(y0)),(-1.33+e,y0,z(y0))],mul(b,.8))
    k.box('plank',-1.36,1.36,-.735,-.70,hb-.02,hb+.20,mul(W1,.95));k.box('plank',-1.3,1.3,-.60,-.56,.18,.26,mul(c,.9));k.box('plank',-1.3,1.3,.56,.60,hf-.16,hf-.06,mul(c,.9))
    # sacking hung in front in loose folds
    m=40
    for i in range(m):
        u=lambda q:-1.30+2.60*q/m;w=lambda q:.022*math.sin(q*1.35)+.012*math.sin(q*.47+1);a,b=u(i),u(i+1);k.poly('sackc',[(a,-.735+w(i)*1.8-.02,.10+.02*math.sin(i*.6)),(b,-.735+w(i+1)*1.8-.02,.10+.02*math.sin((i+1)*.6)),(b,-.742+w(i+1)*.3,hb+.02),(a,-.742+w(i)*.3,hb+.02)],mul((.74,.62,.44),.86+.2*math.sin(i*1.35)))
    return lambda y:hb+.10+(y+.70)/1.4*(hf-hb+.12)
def awning(k,c,H=2.35,out=.62,seed=0,stripe=10,plain=0):   # canvas: tied at the back high, at the front low, sagging between the poles, a scalloped edge that hangs
    nx,ny=30,12;Y0,Y1=.78,-.72-out;Z0,Z1=H+.50,H-.10;S=random.Random(seed);ph=S.uniform(0,6)
    def P(i,j):
        u,v=i/nx,j/ny;x=-1.48+2.96*u;y=Y0+(Y1-Y0)*v;z=Z0+(Z1-Z0)*v;s=math.sin(pi*((u*2.96-.24)/2.48 if .08<u<.92 else 0)) if .08<u<.92 else 0
        return(x+.012*math.sin(v*9+ph),y,z-.11*s*math.sin(pi*min(1,v*1.15))-.035*math.sin(u*21+ph)*v*(1-v)*1.6+.012*math.sin(u*47+v*5+ph))
    col=lambda i:(mul(c,1) if (i*stripe//nx)%2==0 or plain else WH)
    for i in range(nx):
        for j in range(ny):
            q=[P(i,j),P(i,j+1),P(i+1,j+1),P(i+1,j)];f=.9+.12*math.sin(i*.8+j*.5+ph);k.poly('fabric',q,mul(col(i),f));k.poly('fabric',q[::-1],mul(col(i),f*.62))
        a,b=P(i,ny),P(i+1,ny);t=lambda n:.13+.075*abs(math.sin(pi*n*stripe/nx));w=lambda n:.02*math.sin(n*1.9+ph)
        q=[(a[0],a[1]-w(i),a[2]-t(i)),(b[0],b[1]-w(i+1),b[2]-t(i+1)),b,a];k.poly('fabric',q,mul(col(i),1.02));k.poly('fabric',[(p[0],p[1]+.04,p[2]) for p in q[::-1]],mul(col(i),.6))
        for e,zz in((0,Z0),):
            a,b=P(i,0),P(i+1,0)
    for x in(-1.24,1.24):rod(k,'plank',(x*.985,.62,H+.36),(x*.985,Y1+.10,Z1-.045),.022,W2,6);rod(k,'plain',(x*.985,Y1+.03,Z1),(x*1.02,-.60,H-.42),.007,(.62,.52,.34),4)
    rod(k,'plank',(-1.44,Y1+.06,Z1-.03),(1.44,Y1+.06,Z1-.03),.018,W2,6);rod(k,'plank',(-1.46,Y0-.02,Z0-.02),(1.46,Y0-.02,Z0-.02),.024,W2,6)
def scales(k,x,y,z):   # brass beam scales on a stand with weights
    k.cyl('brass',x,y,z,z+.025,.10,.09,14,BR);k.cyl('brass',x,y,z+.025,z+.42,.012,.009,8,BR);rod(k,'brass',(x-.20,y,z+.40),(x+.20,y,z+.425),.009,BR)
    for s,h in((-1,.40),(1,.425)):
        for a in(.5,2.6,4.7):rod(k,'brass',(x+s*.20,y,z+h),(x+s*.20+.075*math.cos(a),y+.075*math.sin(a),z+h-.24),.002,BR,3)
        k.cyl('brass',x+s*.20,y,z+h-.26,z+h-.235,.05,.088,14,BR)
    [k.cyl('brass',x+.13+i*.055,y-.10,z,z+.055-.012*i,.022-.004*i,.022-.004*i,8,BR) for i in range(3)]
def lantern(k,x,y,z):
    rod(k,'iron',(x,y,z+.42),(x,y,z+.24),.004,(1,1,1),4);k.cyl('iron',x,y,z+.17,z+.25,.10,.025,8);k.cyl('lit',x,y,z,z+.17,.062,.082,8);k.cyl('iron',x,y,z-.03,z,.055,.07,8);[rod(k,'iron',(x+.066*math.cos(a),y+.066*math.sin(a),z),(x+.086*math.cos(a),y+.086*math.sin(a),z+.17),.005,(1,1,1),4) for a in(0,1.57,3.14,4.71)]
def garland(k,x,y,z,n,c,r=.035,leaf=0):   # onions, garlic or peppers on a string
    rod(k,'plain',(x,y,z),(x+.01,y,z-n*r*.55),.004,(.6,.5,.3),4)
    for i in range(n):a=i*2.4;orb(k,x+r*.8*math.cos(a),y+r*.8*math.sin(a),z-.05-i*r*.5,r*R1(.85,1.1),mul(c,R1(.8,1.15)),1.1 if not leaf else 2.1,7,dip=-.5)
def label(k,x,y,z,s=.1):k.box('plain',x-s,x+s,y-.006,y,z,z+s*.85,(.10,.10,.09));[k.box('plain',x-s*.7,x+s*(.2+.5*random.random()),y-.008,y-.006,z+s*(.2+.28*i),z+s*(.27+.28*i),(.8,.78,.7)) for i in range(2)]
def fruit():
    k=K();z=frame_(k);awning(k,(.50,.07,.05),seed=1);O=[(.80,.30,.03),(.85,.36,.05)];A=[(.55,.05,.04),(.62,.12,.05),(.50,.08,.04)];G=[(.46,.55,.10),(.52,.60,.16)];Y=[(.86,.66,.08),(.80,.62,.10)]
    for x,cols,r in((-1.0,O,.042),(-.5,A,.04),(0,Y,.037),(.5,G,.04),(1.0,O,.044)):basket(k,x,-.42,z(-.42)-.02,.46,.44,.17,tilt=.10);heap(k,x,-.42,z(-.42)+.075,.40,.38,r,cols,1 if cols!=Y else 1.25)
    for x,cols in((-.95,A),(-.38,G)):crate(k,x,.12,z(.12),.54,.42,.17);heap(k,x,.12,z(.12)+.09,.48,.36,.043,cols)
    for x in(.28,.72,1.12):   # melons
        orb(k,x,.15,z(.15)+.13,.135,(.20,.32,.10),.95,14);orb(k,x+.04,.46,z(.46)+.12,.13,(.70,.62,.24),1.1,14)
    basket(k,-.75,.50,z(.5),.40,.30,.16);heap(k,-.75,.5,z(.5)+.09,.33,.24,.020,[(.16,.05,.16),(.22,.07,.2)],1.1,4,n=7)
    scales(k,-.2,.50,z(.5));lantern(k,.62,-.55,1.95);garland(k,-1.05,-.72,2.12,14,(.78,.72,.60));garland(k,-.86,-.72,2.12,16,(.55,.07,.04),.026,1);garland(k,1.05,-.72,2.12,12,(.62,.30,.10),.042);[label(k,x,-.745,.66) for x in(-.5,.5)]
    for x,cols in((-.9,O),(0,A),(.9,G)):crate(k,x,-1.02,0,.62,.42,.26);heap(k,x,-1.02,.17,.56,.36,.044,cols,1,2)
    return k
def greens():
    k=K();z=frame_(k);awning(k,(.10,.24,.18),seed=2)
    def cab(x,y,zz,r,c):
        orb(k,x,y,zz+r*.85,r*.86,c,.92,10)
        for i in range(9):a=i*.7+R1(-.2,.2);t=R1(.7,1.05);g=mul(c,R1(.75,1.1));p=lambda q,h,w:(x+math.cos(a+w)*r*q,y+math.sin(a+w)*r*q,zz+r*h);k.poly('plain',[p(.55,.25,-.35),p(1.12*t,.55,-.30),p(1.22*t,.95,0),p(1.12*t,.55,.30),p(.55,.25,.35)],g);k.poly('plain',[p(.55,.25,.35),p(1.12*t,.55,.30),p(1.22*t,.95,0),p(1.12*t,.55,-.30),p(.55,.25,-.35)],mul(g,.7))
    for i in range(6):cab(-1.08+i*.235,-.50+.02*(i%2),z(-.5),.115,(.36,.48,.18))
    for i in range(5):cab(-.97+i*.235,-.27,z(-.27)+.03,.11,(.40,.50,.22))
    crate(k,.75,-.40,z(-.4),.95,.50,.15);heap(k,.52,-.40,z(-.4)+.08,.42,.42,.038,[(.62,.07,.04),(.68,.12,.05)],.9);heap(k,1.0,-.40,z(-.4)+.07,.40,.42,.036,[(.12,.05,.14),(.16,.06,.17)],1.9,2)
    for i in range(22):   # leeks and spring onions in bundles
        b=i//11;x=-1.15+b*.55+(i%11)*.042;rod(k,'plain',(x,-.06,z(-.06)+.05+.03*(i%2)),(x+R1(-.02,.02),.34,z(.34)+.07+.03*(i%2)),.017,(.80,.80,.66),6,.014);rod(k,'plain',(x,.34,z(.34)+.07+.03*(i%2)),(x+R1(-.05,.05),.60,z(.6)+.10),.014,(.20,.36,.12),5,.022)
    for i in range(16):x=.02+(i%8)*.05;rod(k,'plain',(x,-.02+.02*(i//8),z(0)+.04+.04*(i//8)),(x,.24,z(.24)+.05+.04*(i//8)),.021,(.78,.32,.06),7,.006);[rod(k,'plain',(x,-.02,z(0)+.05),(x+R1(-.04,.04),-.15,z(-.15)+R1(.05,.10)),.004,(.16,.34,.08),3) for _ in range(3)]
    basket(k,.80,.22,z(.22),.62,.42,.17);heap(k,.80,.22,z(.22)+.09,.54,.34,.034,[(.56,.42,.24),(.62,.48,.28)],.85,3)
    basket(k,.75,.56,z(.56),.44,.26,.14);[k.blob('leaf',.75+R1(-.18,.18),.56+R1(-.1,.1),z(.56)+R1(.12,.22),R1(.07,.11),(R1(.8,1.2),)*3) for _ in range(14)]
    garland(k,-1.05,-.72,2.12,16,(.80,.74,.62));garland(k,-.88,-.72,2.12,12,(.60,.28,.10),.04);garland(k,1.02,-.72,2.12,18,(.50,.05,.03),.024,1);lantern(k,-.35,-.55,1.95)
    for x,c in((-.85,(.72,.62,.44)),(-.30,(.66,.56,.40))):orb(k,x,-1.0,.24,.26,c,1.0,14,'sackc',.5);heap(k,x,-1.0,.36,.30,.30,.036,[(.50,.36,.2)],.85,2)
    crate(k,.65,-1.02,0,.70,.44,.28);heap(k,.65,-1.02,.18,.62,.36,.05,[(.62,.32,.10),(.55,.26,.08)],.9,2);return k
def spice():
    k=K();z=frame_(k,hf=.92);awning(k,(.52,.34,.08),seed=3,stripe=8);C=[(.58,.14,.03),(.70,.42,.05),(.36,.18,.07),(.56,.46,.24),(.22,.12,.07),(.62,.22,.05),(.28,.30,.12),(.76,.60,.34),(.44,.06,.05),(.52,.40,.12)]
    for i in range(10):   # sacks rolled open, each with a cone of spice and a scoop
        x,y=-1.04+(i%5)*.52,-.42+(i//5)*.46;zz=z(y);c=C[i];n=14;r=.20
        for j,(r0,r1,h0,h1) in enumerate(((.17,.215,0,.10),(.215,.20,.10,.17),(.20,.225,.17,.20),(.225,.19,.20,.215),(.19,.175,.215,.18))):
            for q in range(n):a,b=2*pi*q/n,2*pi*(q+1)/n;w=lambda t:1+.05*math.sin(t*5+i);k.poly('sackc',[(x+r0*w(a)*math.cos(a),y+r0*w(a)*math.sin(a),zz+h0),(x+r0*w(b)*math.cos(b),y+r0*w(b)*math.sin(b),zz+h0),(x+r1*w(b)*math.cos(b),y+r1*w(b)*math.sin(b),zz+h1),(x+r1*w(a)*math.cos(a),y+r1*w(a)*math.sin(a),zz+h1)],mul((.80,.68,.48),R1(.92,1.06)))
        k.cyl('plain',x,y,zz+.17,zz+.33,.185,.012,16,c);k.cyl('brass',x+.07,y-.05,zz+.24,zz+.30,.028,.035,8,BR);rod(k,'brass',(x+.07,y-.05,zz+.29),(x+.13,y-.10,zz+.36),.006,BR,5);label(k,x,y-.225,zz+.02,.055)
    for i in range(11):x=-1.1+i*.22;h=R1(.16,.26);k.cyl('plain',x,.53,z(.53),z(.53)+h,.07,.075,10,pk([(.74,.72,.64),(.14,.22,.32),(.30,.14,.06)]));k.cyl('plain',x,.53,z(.53)+h,z(.53)+h+.03,.05,.055,10,(.42,.28,.12))
    scales(k,.0,-.20,z(-.2)+.2);lantern(k,.75,-.55,1.95)
    for i in range(7):x=-1.1+i*.2;[rod(k,'plain',(x+R1(-.03,.03),-.72,2.12),(x+R1(-.07,.07),-.72+R1(-.03,.03),2.12-R1(.25,.42)),.007,pk([(.24,.30,.12),(.34,.34,.16),(.30,.22,.28)]),4,.018) for _ in range(9)]
    for x,c in((-.85,C[3]),(0,C[7]),(.85,C[1])):orb(k,x,-1.02,.26,.28,(.78,.66,.46),1.0,14,'sackc',.6);k.cyl('plain',x,-1.02,.40,.52,.20,.02,14,c)
    return k
def bread():
    k=K();z=frame_(k);awning(k,(.16,.24,.36),seed=4);CR=[(.58,.30,.09),(.64,.36,.12),(.52,.25,.07)]
    def loaf(x,y,zz,a,l,r):   # a long loaf with cuts
        c=mul(pk(CR),R1(.88,1.1));ca,sa=math.cos(a),math.sin(a);n=9;m=9;f=lambda i,j:(lambda t,q:(x+ca*t*l/2-sa*math.cos(q)*r*w(t),y+sa*t*l/2+ca*math.cos(q)*r*w(t),zz+max(0,.1+math.sin(q))*r*w(t)*.95))(-1+2*i/n,pi*j/m);w=lambda t:max(.12,(1-abs(t)**3)**.5)
        for i in range(n):
            for j in range(m):g=1.25 if i%2 and 3<=j<=5 else 1;k.poly('plain',[f(i,j),f(i,j+1),f(i+1,j+1),f(i+1,j)][::-1],mul(c,g*(.82+.28*math.sin(pi*j/m))))
    def ring(x,y,zz,r,t,c,ti=0):
        n=12;m=6;p=lambda i,j:(x+(r+t*math.cos(2*pi*j/m))*math.cos(2*pi*i/n),y+(r+t*math.cos(2*pi*j/m))*math.sin(2*pi*i/n)*math.cos(ti),zz+t*math.sin(2*pi*j/m)+(r*math.sin(2*pi*i/n))*math.sin(ti))
        for i in range(n):
            for j in range(m):k.poly('plain',[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],mul(c,1.12 if j in(1,2) and (i*7+j)%3 else .88))
    for i in range(7):loaf(-1.05+i*.15,-.42,z(-.42)+.01,pi/2+R1(-.08,.08),.46,.075)
    for i in range(6):loaf(-.98+i*.15,-.40,z(-.4)+.10,pi/2+R1(-.12,.12),.44,.07)
    k.poly('fabric',[(-1.25,-.70,z(-.7)+.008),(1.25,-.70,z(-.7)+.008),(1.25,.62,z(.62)+.008),(-1.25,.62,z(.62)+.008)],WH)
    for j in range(5):
        for i in range(5-j//2):ring(.32+(i%5)*.20,-.45+.03*j,z(-.45)+.03+j*.045,.075,.022,mul((.60,.30,.08),R1(.9,1.1)))
    for i in range(3):   # simit on poles
        k.cyl('plank',.35+i*.35,.36,z(.36),z(.36)+.62,.014,.012,7,W1);[ring(.35+i*.35,.36,z(.36)+.04+j*.047,.078,.022,mul((.62,.32,.09),R1(.88,1.1))) for j in range(12)]
    for i in range(9):n=14;x,y=-1.0+(i%3)*.33,.10+(i//3)*.02;zz=z(.1)+.012+(i//3)*.035;k.cyl('plain',x,y,zz,zz+.034,.155,.135,16,mul((.70,.46,.20),R1(.9,1.1)))
    basket(k,-.65,.48,z(.48),.90,.30,.20);[loaf(-1.0+i*.14,.48,z(.48)+.10+.03*(i%2),pi/2+R1(-.3,.3),.30,.06) for i in range(6)]
    lantern(k,-.55,-.55,1.95);scales(k,.05,.10,z(.1))
    for x in(-.7,.5):basket(k,x,-1.02,0,.66,.50,.36);[loaf(x-.20+i*.10,-1.02,.26+.03*(i%2),pi/2+R1(-.25,.25),.42,.06) for i in range(5)]
    return k
def fishm(k,x,y,z,a,l,c,roll=0):   # one fish on its side: deep body, forked tail, eye, belly pale
    ca,sa=math.cos(a),math.sin(a);n=9;W=[.03,.42,.72,.92,1.0,.95,.80,.58,.34,.14];P=lambda t,w,h:(x+ca*(t-.45)*l-sa*w*l,y+sa*(t-.45)*l+ca*w*l,z+h*l)
    for i in range(n):
        t0,t1=i/n*.82,(i+1)/n*.82;a0,a1=W[i]*.135,W[i+1]*.135;h0,h1=W[i]*.062,W[i+1]*.062;A=[(-a0,0),(-a0*.5,h0),(a0*.35,h0*.95),(a0,0)];B=[(-a1,0),(-a1*.5,h1),(a1*.35,h1*.95),(a1,0)]
        for j,f in((0,(.80,.82,.82)),(1,mul(c,1.25)),(2,mul(c,.8))):k.poly('plain',[P(t0,*A[j]),P(t1,*B[j]),P(t1,*B[j+1]),P(t0,*A[j+1])][::-1],mul(f,R1(.95,1.05)))
    for s in(-1,1):k.poly('plain',[P(.80,0,.012),P(1.0,s*.14,.01),P(.93,0,.01)][::s],mul(c,.75));k.poly('plain',[P(.80,0,.012),P(1.0,s*.14,.01),P(.93,0,.01)][::-s],mul(c,.75))
    e=P(.10,.02,.05);k.cyl('plain',e[0],e[1],e[2],e[2]+.004,l*.018,l*.018,8,(.86,.84,.74));k.cyl('plain',e[0],e[1],e[2]+.004,e[2]+.006,l*.010,l*.010,6,(.02,.02,.02))
def fish():
    k=K();z=frame_(k,hb=.58,hf=.86);awning(k,(.12,.22,.38),seed=5)
    k.poly('plain',[(-1.30,-.69,z(-.69)+.012),(1.30,-.69,z(-.69)+.012),(1.30,.66,z(.66)+.012),(-1.30,.66,z(.66)+.012)],(.42,.48,.50))
    for i in range(260):x,y=R1(-1.26,1.26),R1(-.66,.62);s=R1(.012,.03);k.box('plain',x-s,x+s,y-s,y+s,z(y)+.012,z(y)+.012+s,mul((.78,.86,.90),R1(.85,1.1)))   # crushed ice
    C=[(.16,.24,.32),(.26,.30,.32),(.12,.20,.30)]
    for r_ in range(3):
        for i in range(9):fishm(k,-1.12+i*.125,-.50+r_*.16,z(-.5+r_*.16)+.025,pi/2+R1(-.12,.12),.30,pk(C))
    for i in range(7):fishm(k,.12+i*.16,-.42,z(-.42)+.03,pi/2+R1(-.1,.1),.46,pk([(.34,.16,.14),(.40,.20,.16)]))
    for i in range(5):fishm(k,.20+(i%5)*.23,.08,z(.08)+.03,pi/2+.5+R1(-.1,.1),.40,(.30,.32,.30))
    for i in range(2):fishm(k,-.55,.12+i*.26,z(.12+i*.26)+.04,R1(-.08,.08),1.05,(.16,.20,.26))
    basket(k,.95,.42,z(.42),.46,.34,.13);[fishm(k,.95+R1(-.14,.14),.42+R1(-.08,.08),z(.42)+.09+.02*(i%3),R1(0,6),.17,(.30,.36,.40)) for i in range(16)]
    for i in range(12):x,y=.32+(i%4)*.09,.42+(i//4)*.08;orb(k,x,y,z(y)+.035,.036,(.05,.05,.07),.5,7)   # mussels
    scales(k,.02,.45,z(.45));lantern(k,.0,-.55,1.93);lantern(k,1.0,-.55,1.93);[orb(k,-1.1+i*.09,.52,z(.52)+.035,.034,(.86,.70,.10),1.25,8) for i in range(7)]
    for x in(-.8,.75):   # tubs hooped with iron
        n=14
        for i in range(n):a,b=2*pi*i/n,2*pi*(i+1)/n;k.poly('plank',[(x+.27*math.cos(a),-1.04+.27*math.sin(a),0),(x+.27*math.cos(b),-1.04+.27*math.sin(b),0),(x+.31*math.cos(b),-1.04+.31*math.sin(b),.40),(x+.31*math.cos(a),-1.04+.31*math.sin(a),.40)],mul(W1,R1(.75,1.1)))
        [k.cyl('iron',x,-1.04,h,h+.03,.285+h*.09,.288+h*.09,14) for h in(.08,.30)];k.cyl('plain',x,-1.04,.30,.345,.29,.29,14,(.16,.24,.28));[fishm(k,x+R1(-.13,.13),-1.04+R1(-.13,.13),.35+.015*(i%3),R1(0,6),.26,pk(C)) for i in range(9)]
    return k
def cloth_():
    k=K();z=frame_(k,hf=.72);awning(k,(.30,.10,.22),seed=6,stripe=12);C=[(.45,.07,.06),(.08,.16,.32),(.52,.36,.10),(.10,.26,.20),(.62,.56,.44),(.30,.12,.24),(.16,.16,.18),(.58,.24,.14)]
    for i in range(9):   # bolts lying side by side, the free end turned over the edge
        x=-1.12+i*.28;c=C[i%8];y0,y1=-.55,.30;r=.095
        for q in range(12):a,b=2*pi*q/12,2*pi*(q+1)/12;f=lambda t,y:(x+r*math.cos(t)*(1+.04*math.sin(t*3)),y,z(y)+r+r*.8*math.sin(t));k.poly('fabric',[f(a,y1),f(b,y1),f(b,y0),f(a,y0)],mul(c,.8+.35*max(0,math.sin(a))))
        for y,s in((y0,1),(y1,-1)):P=[(x+r*math.cos(2*pi*q/12),y,z(y)+r+r*.8*math.sin(2*pi*q/12)) for q in range(12)];k.poly('fabric',P if s>0 else P[::-1],mul(c,1.2));k.cyl('plank',x,y,z(y)+r-.02,z(y)+r+.02,.02,.02,6,W1)
        if i%2==0:
            for q in range(5):h0,h1=-q*.09,-(q+1)*.09;w=.012*math.sin(q*1.7+i);p=[(x-.10,-.745-w,z(-.7)+.06+h1),(x+.10,-.745+w,z(-.7)+.06+h1),(x+.10,-.745,z(-.7)+.06+h0),(x-.10,-.745,z(-.7)+.06+h0)];k.poly('fabric',p,mul(c,1.0-.05*q))
    for i in range(5):
        x=-1.0+i*.48
        for j in range(5):k.box('fabric',x-.19+R1(-.01,.01),x+.19,.36,.64,z(.5)+j*.055,z(.5)+j*.055+.048,mul(pk(C),R1(.9,1.1)))
    for i in range(6):   # lengths of cloth hung from the back rail
        x=-1.05+i*.42;c=C[(i*3+1)%8];h=R1(.9,1.25);n=8
        for q in range(n):a=x-.18+.36*q/n;b=a+.36/n;w=lambda v:.03*math.sin(v*26+i);p=[(a,.60+w(a),2.62-h),(b,.60+w(b),2.62-h),(b,.60+w(b)*.4,2.62),(a,.60+w(a)*.4,2.62)];k.poly('fabric',p,mul(c,.85+.3*(q%2)));k.poly('fabric',p[::-1],mul(c,.6))
    lantern(k,.5,-.55,1.95);k.box('brass',.1,.75,-.62,-.59,z(-.6)+.20,z(-.6)+.215,BR);crate(k,-.6,-1.02,0,.9,.46,.30);[k.box('fabric',-1.0+i*.21,-.82+i*.21,-1.2,-.85,.12,.36+.02*(i%2),C[i+2]) for i in range(4)];return k
def copper():
    k=K();z=frame_(k,hf=.84);awning(k,(.42,.18,.08),seed=7,stripe=6);CO=(.72,.32,.14)
    def turn(x,y,zz,prof,c,n=16,m='brass'):   # a vessel from its outline
        for (r0,h0),(r1,h1) in zip(prof,prof[1:]):
            for i in range(n):a,b=2*pi*i/n,2*pi*(i+1)/n;k.poly(m,[(x+r0*math.cos(a),y+r0*math.sin(a),zz+h0),(x+r0*math.cos(b),y+r0*math.sin(b),zz+h0),(x+r1*math.cos(b),y+r1*math.sin(b),zz+h1),(x+r1*math.cos(a),y+r1*math.sin(a),zz+h1)],mul(c,R1(.94,1.06)))
    ew=[(.05,0),(.09,.03),(.115,.10),(.10,.18),(.045,.25),(.035,.32),(.055,.37),(.0,.39)];po=[(.10,0),(.13,.04),(.14,.12),(.12,.16),(.135,.17),(.10,.165)];tr=[(.0,.01),(.24,.012),(.26,.035),(.27,.035),(.25,.0)]
    for i in range(5):
        x=-1.0+i*.5;c=pk([CO,BR]);turn(x,-.42,z(-.42),ew,c);rod(k,'brass',(x+.045,-.42,z(-.42)+.32),(x+.16,-.42,z(-.42)+.24),.010,c,6);rod(k,'brass',(x+.16,-.42,z(-.42)+.24),(x+.11,-.42,z(-.42)+.08),.010,c,6);rod(k,'brass',(x-.10,-.42,z(-.42)+.12),(x-.21,-.42,z(-.42)+.27),.022,c,7,.010)
        turn(x+.24,-.20,z(-.2),po,CO)
    for i in range(4):x=-.85+i*.56;[turn(x,.16,z(.16)+j*.05,[(.17-.012*j,0),(.19-.012*j,.05),(.20-.012*j,.052)],CO) for j in range(5)]
    for i in range(6):x=-1.05+i*.42;n=20;y=.60;[k.poly('brass',[(x,y-.02,z(.6)+.24),(x+.19*math.cos(2*pi*(q+1)/n),y,z(.6)+.24+.19*math.sin(2*pi*(q+1)/n)),(x+.19*math.cos(2*pi*q/n),y,z(.6)+.24+.19*math.sin(2*pi*q/n))][::-1],mul(pk([CO,BR]),.8+.4*(q%2))) for q in range(n)]
    for i in range(7):x=-1.05+i*.35;rod(k,'iron',(x,-.72,2.14),(x,-.72,2.02),.004,(1,1,1),4);turn(x,-.72,1.80,[(.0,.0),(.075,.02),(.085,.09),(.06,.13),(.06,.14)],pk([CO,BR]),12);rod(k,'brass',(x+.08,-.72,1.90),(x+.24,-.72,1.95),.009,BR,5)
    lantern(k,.3,-.50,1.62);[turn(x,-1.02,0,[(.20,0),(.27,.06),(.29,.24),(.25,.34),(.28,.36),(.24,.35)],CO,18) for x in(-.8,.1,.9)];return k
def araba():   # the hand cart: spoked wheels with iron tyres, shafts, a load under a cloth
    k=K();L=2.2;z=.72
    for i in range(7):y=-.62+i*.18;k.box('plank',-L/2,L/2,y,y+.17,z,z+.03,mul(W1,R1(.8,1.1)))
    for s in(-1,1):k.box('plank',-L/2-.05,L/2+.75,s*.55-.035,s*.55+.035,z-.09,z,W2);[k.box('plank',-L/2,L/2,s*.64-.014,s*.64+.014,z+.06+j*.13,z+.16+j*.13,mul(W1,R1(.85,1.05))) for j in range(2)];[k.box('plank',x-.025,x+.025,s*.64-.03,s*.64+.03,z-.08,z+.34,W2) for x in(-1.05,-.35,.35,1.05)];rod(k,'plank',(L/2+.7,s*.55,z-.04),(L/2+1.0,s*.55,z+.02),.026,W1,8,.02)
    for x in(-L/2,L/2):[k.box('plank',x-.014,x+.014,-.64,.64,z+.06+j*.13,z+.16+j*.13,mul(W1,.95)) for j in range(2)]
    rod(k,'iron',(-.15,-.86,.50),(-.15,.86,.50),.028,(1,1,1),8)
    for s in(-1,1):
        n=20;R0=.50;y=s*.78;p=lambda a,r,o:(-.15+r*math.cos(a),y+o,.50+r*math.sin(a))
        for i in range(n):
            a,b=2*pi*i/n,2*pi*(i+1)/n
            for q,m,c in(([p(a,R0,-.03),p(a,R0,.03),p(b,R0,.03),p(b,R0,-.03)],'iron',(1,1,1)),([p(a,R0-.065,.03),p(a,R0-.065,-.03),p(b,R0-.065,-.03),p(b,R0-.065,.03)],'plank',W2),([p(a,R0-.065,-.03),p(a,R0,-.03),p(b,R0,-.03),p(b,R0-.065,-.03)],'plank',W1),([p(a,R0,.03),p(a,R0-.065,.03),p(b,R0-.065,.03),p(b,R0,.03)],'plank',W1)):k.poly(m,q,c);k.poly(m,q[::-1],c)
        [rod(k,'plank',p(a,.05,0),p(a,R0-.06,0),.022,W1,6,.016) for a in[2*pi*i/10 for i in range(10)]];rod(k,'plank',(-.15,y-.08,.50),(-.15,y+.08,.50),.07,W2,10);rod(k,'iron',(-.15,y+s*.05,.50),(-.15,y+s*.09,.50),.05,(1,1,1),8)
    rod(k,'plank',(.95,0,z),(1.02,0,.02),.03,W2,7);basket(k,-.62,-.22,z+.03,.70,.62,.34);heap(k,-.62,-.22,z+.24,.60,.52,.05,[(.60,.30,.08),(.52,.10,.05)],1,2);crate(k,.25,.10,z+.03,.72,.80,.30);heap(k,.25,.10,z+.22,.62,.70,.055,[(.40,.46,.14),(.62,.56,.2)],1,2);orb(k,.82,-.28,z+.24,.23,(.80,.68,.48),1,14,'sackc',.5);orb(k,.80,.30,z+.22,.21,(.74,.62,.44),1,14,'sackc',.5);return k
L=[('st_fruit',fruit),('st_greens',greens),('st_spice',spice),('st_bread',bread),('st_fish',fish),('st_cloth',cloth_),('st_copper',copper),('araba',araba)]
x=0
for n,fn in L:
    k=fn();k.f=lambda v:v;o=commit(n,k,35);o.location.x=x;x+=4
    b=bmesh.new();b.from_mesh(o.data);bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0004);b.to_mesh(o.data);b.free();[setattr(p,'use_smooth',True) for p in o.data.polygons];o.data.set_sharp_from_angle(angle=.8)
    print('TRI',n,sum(len(p[1])-2 for p in k.p))
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
for o in bpy.data.objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
