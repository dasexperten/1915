# Buildings of the two outer quarters: wooden mansions and small houses, street fountain, fire tower, covered market, shops with domes,
# vine arbour, telegraph office, police post, garden wall, bread oven.    blender -b --python maha.py -- out.glb   Front -Y, 1 unit = 1 m.
import os
src2=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'hay.py'),encoding='utf8').read()
exec(src2[:src2.index("L=[('ter1',ter1)")])
for n in('plank','brass'):
    q=bpy.data.materials.new(n);q.use_nodes=True;MATS[n]=q
src3=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'tezgah.py'),encoding='utf8').read();R1=random.uniform;pk=random.choice;pi=math.pi;mul=lambda c,f:tuple(v*f for v in c);W1=(1.0,.84,.64);W2=(.98,.76,.54);BR=(.72,.5,.2);WH=(.86,.82,.72)
exec(src3[src3.index("def rod("):src3.index("def fruit()")])   # baskets, crates, fruit and scales as on the market stalls
random.seed(1908)
R1=random.uniform
def arcpts(cx,sp,a,k=1,n=12):return[(cx+a*math.cos(math.pi*i/n),sp+a*k*math.sin(math.pi*i/n)) for i in range(n+1)]
def archwall(k,m,x0,x1,y,z0,z1,cx,a,sp,rise=1,n=12,deep=.4,ring=1):   # a wall with an open arch in it
    A=arcpts(cx,sp,a,rise,n);k.poly(m,[(x0,y,z0),(cx-a,y,z0),(cx-a,y,z1),(x0,y,z1)]);k.poly(m,[(cx+a,y,z0),(x1,y,z0),(x1,y,z1),(cx+a,y,z1)])
    for i,(p,q)in enumerate(zip(A,A[1:])):
        k.poly(m,[(q[0],y,q[1]),(p[0],y,p[1]),(p[0],y,z1),(q[0],y,z1)]);k.poly('trim',[(p[0],y,p[1]),(q[0],y,q[1]),(q[0],y+deep,q[1]),(p[0],y+deep,p[1])],(.85,.8,.74))
        if ring:f=lambda t:(cx+(t[0]-cx)*1.13,sp+(t[1]-sp)*1.13);B,C=f(q),f(p);k.poly('trim',[(q[0],y-.05,q[1]),(p[0],y-.05,p[1]),(C[0],y-.05,C[1]),(B[0],y-.05,B[1])],(.9,.7,.58) if i%2 else (1.1,1.06,1))
    k.poly('trim',[(cx-a,y,z0),(cx-a,y+deep,z0),(cx-a,y+deep,sp),(cx-a,y,sp)]);k.poly('trim',[(cx+a,y+deep,z0),(cx+a,y,z0),(cx+a,y,sp),(cx+a,y+deep,sp)])
def wsash(k,a,b,bz,t,y,kafes=0):
    if kafes:   # the wooden lattice over the lower half
        h=(t-bz)*.55;n=7
        for i in range(n+1):u=a+(b-a)*i/n;k.box('timber',u-.012,u+.012,y-.07,y-.045,bz,bz+h,(1.8,1.6,1.4));w=bz+h*i/n;k.box('timber',a,b,y-.06,y-.035,w-.012,w+.012,(1.8,1.6,1.4))
def wfront(k,x0,x1,z0,z1,y,n,ow=.95,oh=1.75,oz=.72,kf=.4,m='boards'):
    w=(x1-x0)/n
    for i in range(n):a,b,bz,t,cx=k.bay(m,x0+i*w,x0+(i+1)*w,z0,z1,y,min(ow,w-.3),oh,oz,0);frame(k,a,b,bz,t,y,'timber',0);wsash(k,a,b,bz,t,y,random.random()<kf)
def wside(k,s,x,y0,y1,z0,z1,n,m='boards'):
    q=[(x,y0,z0),(x,y1,z0),(x,y1,z1),(x,y0,z1)];k.poly(m,q if s>0 else q[::-1]);w=(y1-y0)/n;e=x+s*.015
    for i in range(n):
        a,b=y0+(i+.5)*w-.45,y0+(i+.5)*w+.45;z=z0+.75;g=[(e,a,z),(e,b,z),(e,b,z+1.65),(e,a,z+1.65)];k.poly('lit' if random.random()<.3 else 'dark',g if s>0 else g[::-1])
        X=lambda d:(min(x,x+s*d),max(x,x+s*d))
        for u in(a-.1,b,(a+b)/2-.02):k.box('timber',*X(.06),u,u+(.1 if u!=(a+b)/2-.02 else .04),z-.05,z+1.72)
        for w2 in(z-.12,z+.85,z+1.65):k.box('timber',*X(.09),a-.14,b+.14,w2,w2+.09)
def corner(k,xs,y,z0,z1):
    for x in xs:k.box('timber',x-.09,x+.09,y-.05,y+.1,z0,z1,(1.7,1.5,1.3))
def eaves(k,x0,x1,y0,y1,z,o=.95):
    k.box('timber',x0-o,x1+o,y0-o,y1+o,z,z+.09,(1.3,1.15,1));k.box('timber',x0-o-.04,x1+o+.04,y0-o-.05,y0-o+.04,z-.02,z+.2,(1.9,1.7,1.5));n=int((x1-x0+2*o)/.55)
    for i in range(n+1):u=x0-o+(x1-x0+2*o)*i/n;k.box('timber',u-.04,u+.04,y0-o,y0,z-.12,z,(1.5,1.3,1.1))
def brackets(k,x0,x1,out,z,n,c=(1.6,1.4,1.2)):
    for i in range(n+1):
        x=x0+.1+(x1-x0-.2)*i/n
        for j in range(5):k.box('timber',x-.06,x+.06,-out*(1-j*.2),0,z-.11*(j+1),z-.11*j,c)
def konak():   # a mansion of boards: stone foot, two floors, a bay in the middle on brackets, broad eaves. 12 by 10 m
    k=K();w=12;d=10;k.box('trim',-w/2,w/2,0,d,-5,1.1,(.78,.75,.7));z1,z2,z3=1.1,4.5,8.0
    wfront(k,-w/2,-1.3,z1,z2,0,3,.95,1.7,.8,.2);a,b,bz,t,cx=k.bay('boards',-1.3,1.3,z1-1.1+.36,z2,0,1.7,2.9,0,0,'dark',deep=.3);door(k,a,b,t,.2);frame(k,a,b,bz,t,0,'timber');wfront(k,1.3,w/2,z1,z2,0,3,.95,1.7,.8,.2)
    for i in range(3):k.box('trim',-1.7+i*.15,1.7-i*.15,-1.5+i*.35,0,-.2+i*.2,.0+i*.2)
    k.box('timber',-w/2-.05,w/2+.05,-.1,0,z2-.1,z2+.08,(1.8,1.6,1.4));wfront(k,-w/2,-2.4,z2,z3,0,3);wfront(k,2.4,w/2,z2,z3,0,3)
    o=1.25;wfront(k,-2.4,2.4,z2,z3,-o,4,.85);k.poly('timber',[(-2.4,0,z2),(2.4,0,z2),(2.4,-o,z2),(-2.4,-o,z2)]);brackets(k,-2.4,2.4,o,z2,5)
    for s in(-1,1):
        q=[(s*2.4,-o,z2),(s*2.4,0,z2),(s*2.4,0,z3),(s*2.4,-o,z3)];k.poly('boards',q if s>0 else q[::-1]);wside(k,s,s*w/2,0,d,z1,z2,3);wside(k,s,s*w/2,0,d,z2,z3,3)
    corner(k,(-w/2,w/2),0,z1,z3);corner(k,(-2.4,2.4),-o,z2,z3);k.poly('boards',[(w/2,d,z1),(-w/2,d,z1),(-w/2,d,z3),(w/2,d,z3)])
    # a small gable over the bay
    k.poly('boards',[(-2.5,-o-.02,z3),(2.5,-o-.02,z3),(0,-o-.02,z3+1.5)]);k.cyl('trim',0,-o-.05,z3+.35,z3+.95,.3,.3,12)
    for s in(-1,1):q=[(s*3.1,-o-.6,z3-.25),(s*3.1,2.5,z3-.25),(0,2.5,z3+1.75),(0,-o-.6,z3+1.75)];k.poly('roof',q if s>0 else q[::-1]);k.box('timber',min(s*3.1,s*2.9),max(s*3.1,s*2.9),-o-.62,-o-.5,z3-.3,z3-.05,(1.9,1.7,1.5))
    eaves(k,-w/2,w/2,0,d,z3);hip(k,-w/2,w/2,0,d,z3+.09,2.3,1.0);chimney(k,3.6,6.5,z3+.7,1.9);chimney(k,-3.9,7,z3+.7,1.6);return k
def ahsap(w,bays,kind):   # narrow wooden houses of three builds
    k=K();d=8.6;z1,z2,z3=.45,3.35,6.4;top=9.2 if kind==1 else z3;k.box('trim',-w/2,w/2,0,d,-5,z1,(.75,.72,.68));dw=1.7
    a,b,bz,t,cx=k.bay('boards',-w/2,-w/2+dw,.36,z2,0,1.1,2.45,0,0,'dark',deep=.28);door(k,a,b,t,.18);frame(k,a,b,bz,t,0,'timber')
    if kind==2:   # a shop: shutters let down for a counter
        x0,x1=-w/2+dw,w/2;k.box('timber',x0,x1,-.04,.1,z1,z1+.5,(1.4,1.2,1));k.poly('shop',[(x0+.1,.5,.95),(x1-.15,.5,.95),(x1-.15,.5,2.7),(x0+.1,.5,2.7)]);k.box('boards',x0,x1,0,.3,2.7,z2);k.box('boards',x1-.15,x1,0,.5,z1,z2);k.box('timber',x0+.05,x1-.1,-.62,0,.9,.97,(1.9,1.7,1.4))
        for i in range(7):   # on the counter: baskets of fruit, a board of loaves, scales
            u=x0+.32+i*(x1-x0-.64)/6
            if i==3:scales(k,u,-.18,.97);continue
            c=[[(.80,.30,.03),(.85,.36,.05)],[(.46,.55,.10),(.52,.60,.16)],[(.55,.05,.04),(.62,.12,.05)],0,[(.50,.36,.20),(.42,.28,.13)],[(.86,.66,.08),(.80,.62,.10)],[(.16,.05,.16),(.22,.07,.2)]][i];r=[.040,.040,.038,0,.020,.036,.022][i];basket(k,u,-.18,.97,.40,.36,.12);heap(k,u,-.18,1.05,.32,.28,r,c,1,3,**(dict(n=7) if r<.03 else {}))
        k.poly('cloth',[(x0,-1.3,2.45),(x1,-1.3,2.45),(x1,0,3.0),(x0,0,3.0)],(1,1.6,1.5));k.poly('cloth',[(x0,0,2.97),(x1,0,2.97),(x1,-1.3,2.42),(x0,-1.3,2.42)],(1,1.6,1.5))
    else:wfront(k,-w/2+dw,w/2,z1,z2,0,max(1,bays-1),.9,1.5,.85,0)
    o=.8;wfront(k,-w/2,w/2,z2,z3,-o,bays,.85,1.7,.7,.55);k.poly('timber',[(-w/2,0,z2),(w/2,0,z2),(w/2,-o,z2),(-w/2,-o,z2)]);brackets(k,-w/2,w/2,o,z2,max(2,int(w/1.5)))
    if kind==1:wfront(k,-w/2,w/2,z3,top,-o,bays,.8,1.6,.65,.3);k.box('timber',-w/2-.04,w/2+.04,-o-.08,-o,z3-.08,z3+.08,(1.8,1.6,1.4))
    for s in(-1,1):wside(k,s,s*w/2,0,d,z1,z2,2);wside(k,s,s*w/2,-o,d,z2,z3,3);(wside(k,s,s*w/2,-o,d,z3,top,3) if kind==1 else None)
    corner(k,(-w/2+.05,w/2-.05),-o,z2,top);k.poly('boards',[(w/2,d,0),(-w/2,d,0),(-w/2,d,top),(w/2,d,top)]);eaves(k,-w/2,w/2,-o,d,top,.7)
    if kind==0:   # gable towards the street
        k.poly('boards',[(-w/2,-o,top),(w/2,-o,top),(0,-o,top+1.9)]);k.box('dark',-.3,.3,-o-.02,-o,top+.45,top+1.05);k.box('timber',-.38,.38,-o-.06,-o,top+.37,top+.45,(1.8,1.6,1.4))
        for s in(-1,1):q=[(s*(w/2+.7),-o-.7,top+.05),(s*(w/2+.7),d+.5,top+.05),(0,d+.5,top+2.3),(0,-o-.7,top+2.3)];k.poly('roof',q if s>0 else q[::-1])
        k.poly('boards',[(w/2,d,top),(-w/2,d,top),(0,d,top+1.9)])
    else:hip(k,-w/2,w/2,-o,d,top+.09,1.9,.75)
    chimney(k,w/2-1.1,d-2.2,top+.3,1.9);k.box('iron',w/2-.12,w/2-.02,-.14,-.04,0,z2-.6);return k
def cesme():   # a street fountain: marble front, pointed niche, brass tap, trough, inscription, broad lead roof
    k=K();w=3.8;d=1.7;C=(1.12,1.08,1);k.box('trim',-w/2-.4,w/2+.4,-1.5,d+.1,-.6,.16,(.75,.72,.68));archwall(k,'trim',-w/2,w/2,0,.16,3.7,0,1.15,1.75,.95,14,.5)
    k.poly('trim',[(-1.15,.5,.16),(1.15,.5,.16),(1.15,.5,3.3),(-1.15,.5,3.3)],C)
    for s in(-1,1):
        q=[(s*w/2,0,.16),(s*w/2,d,.16),(s*w/2,d,3.7),(s*w/2,0,3.7)];k.poly('trim',q if s>0 else q[::-1]);k.cyl('trim',s*(w/2-.12),-.1,.16,3.5,.1,.1,10,C);k.cyl('trim',s*(w/2-.12),-.1,3.35,3.6,.1,.17,10,C);k.box('trim',s*1.75-.35 if s>0 else -1.75-.0,s*1.75 if s>0 else -1.75+.35,-.5,0,.16,.62,C)
        for i in range(4):k.box('trim',s*1.45-.13,s*1.45+.13,-.04,0,.9+i*.55,1.28+i*.55,(1.2,1.12,1))
    k.poly('trim',[(w/2,d,.16),(-w/2,d,.16),(-w/2,d,3.7),(w/2,d,3.7)]);k.box('trim',-1.0,1.0,.42,.5,2.0,2.55,(.55,.62,.5))
    for i in range(3):k.box('plain',-.85,.85,.405,.42,2.08+i*.15,2.13+i*.15,(.55,.40,.12))
    for q in range(8):a=q*math.pi/4;k.cyl('trim',.2*math.cos(a),.47,1.5+.2*math.sin(a),1.6+.2*math.sin(a),.09,.09,8,C)
    k.cyl('trim',0,.46,1.45,1.65,.12,.12,12,C);k.box('iron',-.03,.03,.1,.5,1.08,1.14,(8,6,2.4));k.box('iron',-.03,.03,.1,.16,.98,1.14,(8,6,2.4));k.box('iron',-.09,.09,.3,.34,1.14,1.18,(8,6,2.4))
    k.box('trim',-1.2,1.2,-.75,-.6,.16,.72,C);k.box('trim',-1.2,-1.05,-.75,.4,.16,.72,C);k.box('trim',1.05,1.2,-.75,.4,.16,.72,C);k.poly('dark',[(-1.05,-.6,.58),(1.05,-.6,.58),(1.05,.4,.58),(-1.05,.4,.58)],(2,2.4,2.6))
    k.box('trim',-w/2-.12,w/2+.12,-.14,d+.05,3.7,3.86,C);k.box('timber',-w/2-.95,w/2+.95,-1.1,d+.5,3.86,3.97,(1.7,1.4,1));hip(k,-w/2,w/2,0,d,3.97,1.25,1.1);k.cyl('iron',0,d/2,5.1,5.9,.05,.01,8,(8,6,2.4));return k
def kule():   # the fire watch: a stone foot and a timber tower with a gallery, 19 m
    k=K();k.box('trim',-3,3,0,6,-5,3.4,(.95,.9,.84));a=(-.75,.75,.0,2.6)
    k.box('timber',a[0]-.15,a[1]+.15,-.08,0,0,2.75,(1.5,1.3,1.1));k.box('door',a[0],a[1],-.13,-.08,.05,2.6);[k.box('iron',a[0],a[1],-.16,-.13,z,z+.08) for z in(.5,1.4,2.2)];k.box('trim',-3.15,3.15,-.15,6.15,3.4,3.6)
    cy=3;z=3.6
    for f in range(4):
        r0=2.3-f*.22;r1=r0-.2;h=2.75
        for s,(ux,uy)in enumerate(((0,-1),(1,0),(0,1),(-1,0))):
            tx,ty=-uy,ux;P=lambda u,r,zz:(ux*r+tx*u,cy+uy*r+ty*u,zz);q=[P(-r0,r0,z),P(r0,r0,z),P(r1,r1,z+h),P(-r1,r1,z+h)];k.poly('boards',q);g=[P(-.34,r0+.02,z+.9),P(.34,r0+.02,z+.9),P(.34,r0-.07,z+2.1),P(-.34,r0-.07,z+2.1)];k.poly('lit' if (f+s)%5==0 else 'dark',g)
            for u in(-.42,.34):k.poly('timber',[P(u,r0+.05,z+.8),P(u+.08,r0+.05,z+.8),P(u+.08,r0-.04,z+2.2),P(u,r0-.04,z+2.2)],(1.9,1.7,1.4))
        k.box('timber',-r1-.12,r1+.12,cy-r1-.12,cy+r1+.12,z+h-.06,z+h+.12,(1.7,1.5,1.3));z+=h
    k.box('timber',-2.35,2.35,cy-2.35,cy+2.35,z+.02,z+.16,(1.7,1.5,1.3))
    for s in range(4):
        for i in range(10):
            u=-2.25+i*.5;x,y=((u,cy-2.25),(2.25,cy+u),(u,cy+2.25),(-2.25,cy+u))[s];k.box('timber',x-.03,x+.03,y-.03,y+.03,z+.16,z+1.1,(1.8,1.6,1.4))
        b=((-2.3,2.3,cy-2.3,cy-2.2),(2.2,2.3,cy-2.3,cy+2.3),(-2.3,2.3,cy+2.2,cy+2.3),(-2.3,-2.2,cy-2.3,cy+2.3))[s];k.box('timber',*b,z+1.08,z+1.16,(1.9,1.7,1.5))
    k.cyl('boards',0,cy,z+.16,z+2.5,1.25,1.25,8);[k.cyl('dark',1.2*math.cos(i*math.pi/4),cy+1.2*math.sin(i*math.pi/4),z+1.1,z+2.0,.24,.24,6) for i in range(8)];k.cyl('timber',0,cy,z+2.5,z+2.62,2.2,2.2,12,(1.6,1.4,1.2));k.cyl('roof',0,cy,z+2.62,z+4.2,2.2,.12,12);k.cyl('iron',0,cy,z+4.2,z+6.6,.04,.02,6);[k.cyl('lit',s*2.0,cy-2.0,z+1.5,z+1.85,.12,.15,8) for s in(-1,1)];return k
def bazar():   # one bay of the covered market: a timber roof with a skylight over a lane 5 m wide, 4.2 m long
    k=K();w=5.0;d=4.2;z=5.2
    for y in(.12,d-.12):
        for s in(-1,1):k.box('timber',s*2.38-.09,s*2.38+.09,y-.09,y+.09,0,z,(1.5,1.3,1.1));[k.box('timber',min(s*(2.38-j*.16),s*(2.2-j*.16)),max(s*(2.38-j*.16),s*(2.2-j*.16)),y-.05,y+.05,z-1.0+j*.16,z-.8+j*.16,(1.5,1.3,1.1)) for j in range(6)]
        k.box('timber',-w/2,w/2,y-.08,y+.08,z,z+.2,(1.5,1.3,1.1));k.box('timber',-.06,.06,y-.06,y+.06,z+.2,z+1.65,(1.5,1.3,1.1))
        for s in(-1,1):
            for j in range(7):u=s*(2.4-j*.34);k.box('timber',min(u,u-s*.4),max(u,u-s*.4),y-.05,y+.05,z+.18+j*.2,z+.36+j*.2,(1.5,1.3,1.1))
    for s in(-1,1):
        q=[(s*2.75,0,z+.1),(s*2.75,d,z+.1),(s*.75,d,z+1.38),(s*.75,0,z+1.38)];k.poly('timber',q if s>0 else q[::-1],(1.2,1,.9));k.poly('timber',q[::-1] if s>0 else q,(1.2,1,.9))
        g=[(s*.75,0,z+1.42),(s*.75,d,z+1.42),(0,d,z+1.95),(0,0,z+1.95)];k.poly('lit',g if s>0 else g[::-1]);k.poly('lit',g[::-1] if s>0 else g);[k.box('iron',min(s*.75,0),max(s*.75,0),y-.02,y+.02,z+1.40,z+1.46) for y in(.05,1.4,2.8,4.1)]
        k.box('timber',min(s*2.45,s*2.3),max(s*2.45,s*2.3),0,d,z-.15,z,(1.6,1.4,1.2))
        for j in range(5):   # goods hung from the beam
            y=.5+j*.8;c=random.choice([(.45,.09,.06),(.10,.17,.32),(.52,.38,.12),(.10,.26,.20),(.55,.50,.40)]);h=R1(.7,1.5);k.box('plain',min(s*2.28,s*2.24),max(s*2.28,s*2.24),y,y+R1(.4,.65),z-.15-h,z-.15,c)
    k.cyl('iron',0,d/2,z-.9,z+.2,.012,.012,5);k.cyl('iron',0,d/2,z-.98,z-.9,.2,.05,8);k.cyl('lit',0,d/2,z-1.3,z-.98,.1,.14,8);return k
def dukkan():   # a vaulted shop under a small lead dome, 4 by 4.6 m; the market court is lined with them
    k=K();w=4.0;d=4.6;h=4.3;archwall(k,'trim',-w/2,w/2,0,-4,h,0,1.45,2.2,.8,12,.5);k.poly('wall',[(-w/2,d-.4,0),(w/2,d-.4,0),(w/2,d-.4,h),(-w/2,d-.4,h)],(.8,.72,.6))
    for s in(-1,1):q=[(s*1.6,.4,0),(s*1.6,d-.4,0),(s*1.6,d-.4,h),(s*1.6,.4,h)];k.poly('wall',q[::-1] if s>0 else q,(.8,.72,.6))
    k.poly('trim',[(-1.6,0,.3),(1.6,0,.3),(1.6,d-.4,.3),(-1.6,d-.4,.3)],(.6,.55,.5));k.box('timber',-1.45,1.45,-.05,.25,0,.62,(1.5,1.3,1.1));k.box('timber',-1.45,1.45,-.35,.3,.62,.7,(2,1.8,1.5))
    for z in(1.0,1.6,2.2):
        k.box('timber',-1.55,1.55,d-.85,d-.42,z-.05,z,(1.4,1.2,1))
        for i in range(12):u=-1.42+i*.25;k.cyl('plain',u,d-.62,z,z+R1(.16,.4),R1(.07,.11),R1(.05,.1),8,random.choice([(.45,.24,.08),(.30,.09,.05),(.12,.20,.28),(.55,.47,.3),(.12,.22,.10),(.6,.36,.1)]))
    for x,c in((-1.12,[(.80,.30,.03),(.85,.36,.05)]),(-.62,[(.55,.05,.04),(.62,.12,.05)]),(.62,[(.46,.55,.10),(.52,.60,.16)]),(1.12,[(.86,.66,.08)])):basket(k,x,-.04,.70,.44,.40,.15,tilt=.08);heap(k,x,-.04,.79,.38,.34,.040,c,1,2)
    scales(k,.0,.05,.70);garland(k,-1.25,-.02,2.0,9,(.78,.72,.60));garland(k,1.25,-.02,2.0,10,(.55,.07,.04),.026,1)
    k.cyl('lit',.9,1.2,2.5,2.8,.1,.13,8);k.cyl('iron',.9,1.2,2.8,3.6,.012,.012,5);k.poly('timber',[(-1.6,.4,3.6),(-1.6,d-.4,3.6),(1.6,d-.4,3.6),(1.6,.4,3.6)],(.8,.7,.6))
    k.box('trim',-w/2,w/2,-.14,.1,h-.12,h+.12);k.poly('trim',[(-w/2,0,h+.1),(w/2,0,h+.1),(w/2,d,h+.1),(-w/2,d,h+.1)],(.62,.55,.5));k.poly('wall',[(w/2,d,-4),(-w/2,d,-4),(-w/2,d,h+.1),(w/2,d,h+.1)])
    for s in(-1,1):q=[(s*w/2,0,-4),(s*w/2,d,-4),(s*w/2,d,h+.1),(s*w/2,0,h+.1)];k.poly('wall',q if s>0 else q[::-1])
    n=14;r=1.75;cy=d/2;k.cyl('trim',0,cy,h+.1,h+.5,r+.08,r+.08,n)
    for j in range(5):
        a,b=j*math.pi/10,(j+1)*math.pi/10;r0,r1,z0,z1=r*math.cos(a),max(.02,r*math.cos(b)),h+.5+r*.75*math.sin(a),h+.5+r*.75*math.sin(b)
        for i in range(n):u,v=2*math.pi*i/n,2*math.pi*(i+1)/n;k.poly('trim',[(r0*math.cos(u),cy+r0*math.sin(u),z0),(r0*math.cos(v),cy+r0*math.sin(v),z0),(r1*math.cos(v),cy+r1*math.sin(v),z1),(r1*math.cos(u),cy+r1*math.sin(u),z1)],(.55,.58,.6))
    k.cyl('iron',0,cy,h+1.8,h+2.35,.05,.01,8,(8,6,2.4));return k
def cardak():   # the arbour of a coffee house: posts, laths, vine, two benches and low tables. 5 by 4 m
    k=K();[k.box('timber',x-.07,x+.07,y-.07,y+.07,-.3,2.75,(1.7,1.5,1.3)) for x in(-2.4,0,2.4) for y in(.1,3.9)];[k.box('timber',-2.7,2.7,y-.05,y+.05,2.75,2.88,(1.7,1.5,1.3)) for y in(.1,3.9)]
    for i in range(12):x=-2.6+i*.47;k.box('timber',x-.03,x+.03,-.3,4.3,2.88,2.96,(1.9,1.7,1.5))
    for i in range(46):g=R1(.7,1.3);k.blob('leaf',R1(-2.6,2.6),R1(-.2,4.2),R1(2.9,3.2),R1(.25,.42),(g,g,g))
    for i in range(14):g=R1(.7,1.2);x=random.choice((-2.4,0,2.4));k.blob('leaf',x+R1(-.2,.2),random.choice((.1,3.9)),R1(1.2,2.9),R1(.16,.28),(g,g,g))
    for i in range(12):x,y,z=R1(-2.3,2.3),R1(.2,3.8),R1(2.45,2.7);[k.cyl('plain',x+R1(-.05,.05),y+R1(-.05,.05),z-j*.05,z-j*.05+.05,.03,.03,5,(.10,.05,.12)) for j in range(4)]
    for y in(.55,3.45):k.box('timber',-2.2,2.2,y-.22,y+.22,.4,.47,(1.9,1.7,1.5));[k.box('timber',x-.04,x+.04,y-.18,y+.18,0,.4,(1.5,1.3,1.1)) for x in(-2,0,2)]
    for x in(-1.2,1.1):k.cyl('timber',x,2,0,.42,.05,.05,6);k.cyl('iron',x,2,.42,.46,.36,.36,14,(7,5,2));[k.cyl('plain',x+math.cos(a)*.18,2+math.sin(a)*.18,.46,.53,.03,.04,8,(.7,.68,.62)) for a in(.3,2.4,4.4)]
    return k
def ptt():   # the post and telegraph office: stone, three arches, a clock, poles with insulators on the roof. 10 by 8 m, flat roof at ROOF
    k=K();w=10.0;m='trim'
    k.box('trim',-w/2,w/2,-.12,D,-5,.36,(.8,.77,.72));a,b,bz,t,cx=k.bay(m,-1.7,1.7,.36,4.6,0,1.9,3.4,0,.7,'dark',deep=.4);door(k,a,b,t-.6,.3,(.7,.9,.8))
    for s in(-1,1):
        x0,x1=(-w/2,-1.7) if s<0 else (1.7,w/2);W=(x1-x0)/2
        for i in(0,1):a,b,bz,t,cx=k.bay(m,x0+i*W,x0+(i+1)*W,.36,4.6,0,1.1,2.6,.9,.8,'lit' if i else None);frame(k,a,b,bz,t);grille(k,a,b,bz,bz+.9)
    k.box('trim',-w/2-.1,w/2+.1,-.2,0,4.5,4.75);
    for i in range(5):a,b,bz,t,cx=k.bay(m,-w/2+i*2,-w/2+i*2+2,4.75,ROOF,0,1.05,2.3,.75,.6);frame(k,a,b,bz,t);[k.cyl('trim',x,-.06,4.75,ROOF-.3,.09,.09,8) for x in(-w/2+i*2,)]
    k.box('trim',-2.2,2.2,-.12,.2,ROOF+.6,ROOF+1.9);k.cyl('trim',0,-.0,ROOF+1.9,ROOF+2.3,1.1,.3,10)
    n=20;c=(0,ROOF+1.25);k.poly('lit',[(c[0]+.5*math.cos(2*math.pi*i/n),-.15,c[1]+.5*math.sin(2*math.pi*i/n)) for i in range(n)]);k.box('iron',-.02,.02,-.18,-.155,c[1],c[1]+.38);k.box('iron',0,.26,-.18,-.155,c[1]-.02,c[1]+.02)
    for i in range(12):A=2*math.pi*i/12;k.box('iron',c[0]+.43*math.cos(A)-.02,c[0]+.43*math.cos(A)+.02,-.17,-.155,c[1]+.43*math.sin(A)-.02,c[1]+.43*math.sin(A)+.02)
    body(k,'wall',w);roofdeck(k,w,'trim')
    for x in(-3.6,3.6):
        k.box('timber',x-.07,x+.07,4.0,4.14,ROOF,ROOF+3.6,(1.6,1.4,1.2))
        for z in(2.6,3.1):k.box('timber',x-.7,x+.7,4.02,4.1,ROOF+z,ROOF+z+.09,(1.6,1.4,1.2));[k.cyl('plain',x+u,4.06,ROOF+z+.09,ROOF+z+.24,.04,.03,8,(.6,.62,.58)) for u in(-.6,-.25,.25,.6)]
    for z in(2.84,3.34):[k.box('iron',-3.6+u,3.6+u,4.05,4.06,ROOF+z,ROOF+z+.012) for u in(-.25,.25)]
    chimney(k,4,6.4,ROOF,1.5);return k
def karakol():   # the police post: white plaster, a porch on four columns, a barred room, a flag pole. 9 by 8 m
    k=K();w=9.0;C=(1.15,1.12,1.05);k.box('trim',-w/2,w/2,-.05,D,-5,.5,(.8,.77,.72));z2=4.3
    a,b,bz,t,cx=k.bay('wall',-1.3,1.3,.5,z2,0,1.5,2.8,0,0,'dark',deep=.35);door(k,a,b,t,.24,(.55,.6,.7));frame(k,a,b,bz,t)
    for s in(-1,1):
        x0,x1=(-w/2,-1.3) if s<0 else (1.3,w/2);a,b,bz,t,cx=k.bay('wall',x0,x1,.5,z2,0,1.3,1.8,1,0,'lit' if s<0 else 'dark');frame(k,a,b,bz,t);grille(k,a,b,bz,t);k.box('trim',x0,x1,-.08,0,z2-.1,z2+.1)
    k.box('trim',-2.6,2.6,-2.2,0,-.6,.5,(.85,.82,.77));[k.box('trim',-2.2,2.2,-2.2-.32*(3-i),-2.2,-.6,.125*(i+1)) for i in range(3)]
    for x in(-2.35,-.95,.95,2.35):k.cyl('trim',x,-1.95,.5,3.9,.16,.13,12,C);k.box('trim',x-.22,x+.22,-2.17,-1.73,.5,.64,C);k.box('trim',x-.2,x+.2,-2.15,-1.75,3.9,4.05,C)
    k.box('trim',-2.7,2.7,-2.25,.0,4.05,4.35,C);k.box('trim',-2.85,2.85,-2.4,.0,4.35,4.5,C);k.poly('wall',[(-2.7,-2.25,4.5),(2.7,-2.25,4.5),(0,-2.25,5.7)]);k.cyl('iron',0,-2.3,4.85,5.2,.17,.17,12,(8,6,2.4))
    for s in(-1,1):q=[(s*2.95,-2.5,4.45),(s*2.95,0,4.45),(0,0,5.8),(0,-2.5,5.8)];k.poly('roof',q if s>0 else q[::-1])
    for i in range(5):a,b,bz,t,cx=k.bay('wall',-w/2+i*1.8,-w/2+(i+1)*1.8,z2,ROOF,0,.95,1.8,1.7,0);frame(k,a,b,bz,t);shutters(k,a,b,bz,t,0)
    body(k,'wall',w);roofdeck(k,w,'wall');k.cyl('timber',-3.4,1,ROOF,ROOF+5,.06,.04,8,(2,2,2));k.poly('plain',[(-3.36,1,ROOF+3.7),(-1.6,1.1,ROOF+3.6),(-1.6,1.1,ROOF+4.8),(-3.36,1,ROOF+4.9)],(.42,.03,.03));k.poly('plain',[(-3.36,1,ROOF+4.9),(-1.6,1.1,ROOF+4.8),(-1.6,1.1,ROOF+3.6),(-3.36,1,ROOF+3.7)],(.42,.03,.03));return k
def bahce():   # a garden wall 6 m long, 2.5 m high, with a gate, tiles on top and a creeper hanging over
    k=K();w=6.0;d=.45
    for y,s in((0,1),(d,-1)):o=lambda q:q if s>0 else q[::-1];k.poly('wall',o([(-w/2,y,-3),(-.75,y,-3),(-.75,y,2.5),(-w/2,y,2.5)]));k.poly('wall',o([(.75,y,-3),(w/2,y,-3),(w/2,y,2.5),(.75,y,2.5)]));k.poly('wall',o([(-.75,y,2.2),(.75,y,2.2),(.75,y,2.5),(-.75,y,2.5)]))
    k.box('door',-.75,.75,.12,.2,.02,2.2,(.8,1.1,1.2));[k.box('timber',x,x+.04,.08,.12,.05,2.15) for x in(-.72,-.38,-.02,.34,.68)];k.box('trim',-.92,-.75,-.08,d+.08,0,2.35);k.box('trim',.75,.92,-.08,d+.08,0,2.35);k.box('trim',-1.0,1.0,-.12,d+.12,2.35,2.52);k.box('trim',-.9,.9,-.45,0,-.3,.12)
    for s in(-1,1):q=[(-w/2,-.25,2.5),(w/2,-.25,2.5),(w/2,d/2,2.85),(-w/2,d/2,2.85)] if s>0 else [(w/2,d+.25,2.5),(-w/2,d+.25,2.5),(-w/2,d/2,2.85),(w/2,d/2,2.85)];k.poly('roof',q)
    for i in range(16):g=R1(.7,1.25);k.blob('leaf',random.choice((R1(-2.9,-1),R1(1,2.9))),R1(-.2,.3),R1(1.7,3.0),R1(.2,.36),(g,g,g))
    for s in(-1,1):q=[(s*w/2,0,-3),(s*w/2,d,-3),(s*w/2,d,2.6),(s*w/2,0,2.6)];k.poly('wall',q if s>0 else q[::-1])
    return k
def firin():   # a bread oven in the yard: a dome of brick, fire in its mouth, a chimney, loaves on a board
    k=K();n=14;r=1.5;k.box('trim',-1.7,1.7,-.2,3.2,-.5,.9,(.85,.6,.5));cy=1.5
    for j in range(5):
        a,b=j*math.pi/10,(j+1)*math.pi/10;r0,r1,z0,z1=r*math.cos(a),max(.02,r*math.cos(b)),.9+r*.8*math.sin(a),.9+r*.8*math.sin(b)
        for i in range(n):u,v=2*math.pi*i/n,2*math.pi*(i+1)/n;k.poly('wall',[(r0*math.cos(u),cy+r0*math.sin(u),z0),(r0*math.cos(v),cy+r0*math.sin(v),z0),(r1*math.cos(v),cy+r1*math.sin(v),z1),(r1*math.cos(u),cy+r1*math.sin(u),z1)],(.8,.6,.48))
    k.box('trim',-.65,.65,-.1,.6,.9,1.85,(.8,.55,.45));k.poly('lit',[(-.42,-.12,1.0),(.42,-.12,1.0),(.42,-.12,1.5),(.25,-.12,1.65),(-.25,-.12,1.65),(-.42,-.12,1.5)]);chimney(k,0,.5,1.8,1.6)
    k.box('timber',1.9,2.6,-.2,2.2,.75,.82,(1.9,1.7,1.5));[k.box('timber',x,x+.07,y,y+.07,0,.75,(1.5,1.3,1.1)) for x in(1.95,2.48) for y in(-.1,2.0)];[k.cyl('plain',2.08+(i%2)*.32,.05+(i//2)*.36,.82,.93,.15,.1,9,(.5,.27,.09)) for i in range(12)];return k
L=[('konak',konak),('ahsap1',lambda:ahsap(5.4,3,0)),('ahsap2',lambda:ahsap(6.6,4,1)),('ahsap3',lambda:ahsap(6.0,3,2)),('cesme',cesme),('kule',kule),('bazar',bazar),('dukkan',dukkan),('cardak',cardak),('ptt',ptt),('karakol',karakol),('bahce',bahce),('firin',firin)]
x=0
for n,fn in L:
    k=fn();k.f=lambda v:v;o=commit(n,k,20);o.location.x=x;x+=16
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
for o in bpy.data.objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
