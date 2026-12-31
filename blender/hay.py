# The Armenian quarter behind Holy Trinity: row houses with bay windows and flat roof terraces one can walk on (all at the same height),
# an open workshop, a khan with a gallery, an arch with a room over the lane, a chapel, a cross stone, a well, a drying deck, a ladder.
#   blender -b --python hay.py -- out.glb   Front faces -Y, 1 unit = 1 metre. Roof terraces lie at ROOF above the street.
import os,sys,math,random
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'quarter.py'),encoding='utf8').read()
exec(src[:src.index("S=[('stone1'")])
random.seed(1886)
m=bpy.data.materials.new('plain');m.use_nodes=True;MATS['plain']=m
ROOF=8.9;G=3.4;FH=2.75;D=8
def door(k,a,b,t,y=.2,c=(1,1,1),z=.36):
    cx=(a+b)/2;h=t-.55   # two leaves with panels, a fanlight with iron rays, a brass hand for a knocker, worn steps
    k.box('door',a,b,y,y+.08,z,h,c);k.box('timber',a,b,y-.03,y+.08,h,h+.09);k.poly('lit',[(a,y+.05,h+.09),(b,y+.05,h+.09),(b,y+.05,t),(a,y+.05,t)])
    for i in range(5):u=a+(b-a)*(i+.5)/5;k.box('iron',u-.012,u+.012,y,y+.03,h+.09,t)
    k.box('door',cx-.025,cx+.025,y-.03,y,z,h,(.7,.65,.6))
    for u in(a+.07,cx+.06):
        w=(b-a)/2-.13
        for q,(z0,z1)in enumerate(((z+.12,z+.62),(z+.72,z+1.22),(z+1.32,h-.1))):k.box('door',u,u+w,y-.045,y,z0,z1,(1.35*c[0],1.3*c[1],1.25*c[2]));k.box('door',u+.06,u+w-.06,y-.06,y-.045,z0+.06,z1-.06,(.8*c[0],.8*c[1],.8*c[2]))
    k.cyl('iron',cx-.12,y-.08,z+1.18,z+1.32,.03,.02,8,(9,6.5,2.6));k.box('trim',a-.25,b+.25,-.75,0,0,.18);k.box('trim',a-.14,b+.14,-.42,.02,.18,.36)
def frame(k,a,b,bz,t,y=0,m='trim',key=1):
    k.box(m,a-.13,a,y-.06,y,bz-.02,t+.12);k.box(m,b,b+.13,y-.06,y,bz-.02,t+.12);k.box(m,a-.18,b+.18,y-.1,y,t,t+.15);k.box(m,a-.2,b+.2,y-.15,y,bz-.13,bz)
    if key:cx=(a+b)/2;k.box(m,cx-.09,cx+.09,y-.14,y,t-.03,t+.24)
def grille(k,a,b,bz,t,y=-.08):
    n=max(3,int((b-a)/.16))
    for i in range(n+1):u=a+(b-a)*i/n;k.box('iron',u-.01,u+.01,y-.01,y+.01,bz,t)
    for q in(.2,.5,.8):k.box('iron',a,b,y-.014,y+.006,bz+(t-bz)*q-.012,bz+(t-bz)*q+.012)
def roofdeck(k,w,m,stuff=1):
    # the terrace: a floor of lead and tiles, a low parapet in front and behind, open to the neighbours on both sides
    k.poly('trim',[(-w/2,0,ROOF),(w/2,0,ROOF),(w/2,D,ROOF),(-w/2,D,ROOF)],(.62,.55,.5))
    for q in range(1,int(D/1.0)):k.box('trim',-w/2,w/2,q-.012,q+.012,ROOF,ROOF+.012,(.45,.4,.37))
    for y0,y1 in((-.12,.16),(D-.16,D+.06)):k.box(m,-w/2,w/2,y0,y1,ROOF-.2,ROOF+.52);k.box('trim',-w/2,w/2,y0-.05,y1+.05,ROOF+.52,ROOF+.62)
    k.box('trim',-w/2-.02,w/2+.02,-.42,.0,ROOF-.24,ROOF-.1);k.box('trim',-w/2-.02,w/2+.02,-.28,.0,ROOF-.38,ROOF-.24)
    n=int(w/.42)
    for i in range(n):u=-w/2+(i+.25)*w/n;k.box('trim',u,u+.17,-.36,0,ROOF-.52,ROOF-.38)
def body(k,m,w):   # sides and back
    k.poly(m,[(w/2,0,-5),(w/2,D,-5),(w/2,D,ROOF),(w/2,0,ROOF)]);k.poly(m,[(-w/2,D,-5),(-w/2,0,-5),(-w/2,0,ROOF),(-w/2,D,ROOF)]);k.poly(m,[(w/2,D,-5),(-w/2,D,-5),(-w/2,D,ROOF),(w/2,D,ROOF)])
    for f in range(3):
        for i in range(2):
            x=-w/4+i*w/2;z=1.1+f*FH+(.4 if f else 0);k.poly('lit' if random.random()<.3 else 'dark',[(x+.42,D+.02,z),(x-.42,D+.02,z),(x-.42,D+.02,z+1.3),(x+.42,D+.02,z+1.3)]);k.box('trim' if m=='wall' else 'timber',x-.55,x+.55,D,D+.08,z-.12,z)
def cumba(k,m,x0,x1,z0,z1,out,n,tr='trim'):
    # the closed bay that hangs over the street, on carved brackets, with windows on three sides
    k.box(m,x0,x1,-out,0,z0,z0+.75);w=(x1-x0)/n
    for i in range(n):
        a,b,bz,t,cx=k.bay(m,x0+i*w,x0+(i+1)*w,z0+.75,z1,-out,w-.5,1.42,.05,0,None,'timber',.12);frame(k,a,b,bz,t,-out,tr,0)
        for q in range(3):k.box(tr,a+.02+q*(b-a-.04)/3,a-.02+(q+1)*(b-a-.04)/3,-out-.03,-out,z0+.16,z0+.58,(1.05,1.02,.98))
    for s,x in((-1,x0),(1,x1)):
        q=[(x,0,z0+.75),(x,-out,z0+.75),(x,-out,z1),(x,0,z1)];k.poly(m,q if s<0 else q[::-1]);y0,y1=-out+.14,-.12;g=[(x+s*.012,y1,z0+.95),(x+s*.012,y0,z0+.95),(x+s*.012,y0,z1-.5),(x+s*.012,y1,z1-.5)];k.poly('lit' if random.random()<.45 else 'dark',g if s<0 else g[::-1])
        ym=(y0+y1)/2;k.box(tr,min(x,x+s*.035),max(x,x+s*.035),ym-.02,ym+.02,z0+.95,z1-.5)
        for zq in(.42,.74):zz=z0+.95+(z1-z0-1.45)*zq;k.box(tr,min(x,x+s*.03),max(x,x+s*.03),y0,y1,zz-.02,zz+.02)
        for a,b in((y0-.07,y0),(y1,y1+.07)):k.box(tr,min(x,x+s*.05),max(x,x+s*.05),a,b,z0+.85,z1-.42)
        k.box(tr,min(x,x+s*.05),max(x,x+s*.05),y0-.07,y1+.07,z1-.5,z1-.4)
    k.box(tr,x0-.08,x1+.08,-out-.08,0,z1-.1,z1+.06);k.box(tr,x0-.05,x1+.05,-out-.05,0,z0-.08,z0+.05)
    c=max(2,int((x1-x0)/1.0))
    for i in range(c+1):
        x=x0+.12+(x1-x0-.24)*i/c
        for j in range(4):k.box(tr,x-.07,x+.07,-out*(1-j*.24),0,z0-.08-.13*(j+1),z0-.08-.13*j)
def line(k,x0,x1,y,z,n):   # washing on the roof
    for x in(x0,x1):k.box('timber',x-.04,x+.04,y-.04,y+.04,ROOF,z+.06)
    k.box('iron',x0,x1,y-.006,y+.006,z,z+.012)
    for i in range(n):
        u=x0+.2+(x1-x0-.4)*i/n;w=random.uniform(.35,.62);h=random.uniform(.55,1.05);k.box('plain',u,u+w,y-.008,y+.008,z-h,z,random.choice([(.62,.57,.47),(.70,.66,.57),(.48,.52,.56),(.17,.23,.36),(.45,.27,.18),(.58,.47,.28),(.30,.10,.08)]))
def ter1():   # plaster, a bay over the door side, green shutters
    k=K();w=6.0;c=random.choice([(1,1,1)])
    k.box('trim',-w/2,w/2,-.05,D,-5,.36,(.78,.75,.7))
    a,b,bz,t,cx=k.bay('wall',-w/2,-w/2+2.3,.36,G,0,1.15,2.55,0,0,'dark',deep=.32);door(k,a,b,t,.22);frame(k,a,b,bz,t)
    for i in(0,1):x0=-w/2+2.3+i*1.85;a,b,bz,t,cx=k.bay('wall',x0,x0+1.85,.36,G,0,.95,1.5,.95,0);frame(k,a,b,bz,t);grille(k,a,b,bz,t)
    k.box('trim',-w/2,w/2,-.12,0,G-.08,G+.1)
    for f in range(2):
        z=G+f*FH
        for i,(x0,x1)in enumerate(((-w/2,-w/2+1.5),(w/2-1.5,w/2))):
            a,b,bz,t,cx=k.bay('wall',x0,x1,z,z+FH,0,.85,1.6,.62,0);frame(k,a,b,bz,t);shutters(k,a,b,bz,t,0)
            if random.random()<.6:plants(k,a,b,-.14,bz+.02,.5)
        k.poly('wall',[(-w/2+1.5,0,z),(w/2-1.5,0,z),(w/2-1.5,0,z+FH),(-w/2+1.5,0,z+FH)])
    cumba(k,'wall',-w/2+1.5,w/2-1.5,G+.12,ROOF-.62,.8,2);body(k,'wall',w);roofdeck(k,w,'wall');chimney(k,w/2-.9,D-1.2,ROOF,1.5);line(k,-w/2+.7,w/2-1.8,5.2,ROOF+1.9,4)
    for i in range(3):k.cyl('roof',-w/2+.6+i*.55,D-.65,ROOF,ROOF+.34,.13,.19,10);k.blob('leaf',-w/2+.6+i*.55,D-.65,ROOF+.55,.26)
    pipe(k,w/2-.2,.2,ROOF-.5);return k
def ter2():   # boards, narrow, the whole upper front leans out over the lane
    k=K();w=5.2;k.box('trim',-w/2,w/2,-.05,D,-5,.42,(.72,.69,.64))
    a,b,bz,t,cx=k.bay('boards',-w/2+0,-w/2+2.0,.42,G,0,1.1,2.4,0,0,'dark',deep=.3);door(k,a,b,t,.2,(1.1,.8,.62),.42)
    for u in(a-.13,b):k.box('timber',u,u+.13,-.07,0,.42,t+.12)
    k.box('timber',a-.18,b+.18,-.12,0,t,t+.14)
    for i in(0,1):
        x0=-w/2+2.0+i*1.6;a,b,bz,t,cx=k.bay('boards',x0,x0+1.6,.42,G,0,.9,1.45,.85,0);frame(k,a,b,bz,t,0,'timber',0);grille(k,a,b,bz,t)
    for f in range(2):
        z=G+.12+f*FH;out=.62+f*.2;k.box('boards',-w/2,w/2,-out,0,z-.06,z+.7);n=4;q=w/n
        for i in range(n):a,b,bz,t,cx=k.bay('boards',-w/2+i*q,-w/2+(i+1)*q,z+.7,z+FH-.06,-out,.78,1.42,.08,0,None,'timber',.12);frame(k,a,b,bz,t,-out,'timber',0)
        if f==0:   # lattices behind which the women look down
            for i in(1,2):
                x=-w/2+(i+.5)*q
                for j in range(7):k.box('timber',x-.38+j*.125,x-.36+j*.125,-out-.05,-out-.03,z+.8,z+1.6);k.box('timber',x-.38,x+.38,-out-.05,-out-.03,z+.8+j*.13,z+.82+j*.13)
        for s in(-1,1):r=[(s*w/2,0,z-.06),(s*w/2,-out,z-.06),(s*w/2,-out,z+FH-.06),(s*w/2,0,z+FH-.06)];k.poly('boards',r if s<0 else r[::-1])
        k.box('timber',-w/2-.04,w/2+.04,-out-.06,0,z-.12,z+.02);k.box('timber',-w/2-.03,w/2+.03,-out-.05,0,z+FH-.14,z+FH-.0)
        for i in range(5):x=-w/2+.15+(w-.3)*i/4;p=0 if f==0 else .62;[k.box('timber',x-.06,x+.06,-out+(out-p)*j*.3,-p,z-.12-.12*(j+1),z-.12-.12*j) for j in range(3)]
    k.poly('boards',[(-w/2,-.82,ROOF-.05),(w/2,-.82,ROOF-.05),(w/2,0,ROOF),(-w/2,0,ROOF)]);body(k,'boards',w);roofdeck(k,w,'boards')
    chimney(k,-w/2+.9,D-1.3,ROOF,1.7);line(k,-w/2+1.6,w/2-.5,3.4,ROOF+1.85,4);return k
def ter3():   # an open workshop below: hearth, anvil, bench, tools on the wall
    k=K();w=6.6;k.box('trim',-w/2,w/2,-.05,.3,-5,.1,(.7,.67,.62));a,b=-w/2+.5,w/2-2.0;top=3.0
    k.box('wall',-w/2,a,0,.3,.1,G);k.box('wall',b,b+.4,0,.3,.1,G);k.box('wall',a,b,0,.3,top,G);k.box('timber',a-.1,b+.1,-.08,.34,top-.22,top)
    y1=3.4;S=(.62,.52,.44)   # the room, open to the street
    k.poly('wall',[(a,y1,0),(b,y1,0),(b,y1,top),(a,y1,top)],S);k.poly('wall',[(a,.3,0),(a,y1,0),(a,y1,top),(a,.3,top)],S);k.poly('wall',[(b,y1,0),(b,.3,0),(b,.3,top),(b,y1,top)],S);k.poly('trim',[(a,0,.02),(b,0,.02),(b,y1,.02),(a,y1,.02)],(.5,.45,.4));k.poly('timber',[(a,.3,top),(a,y1,top),(b,y1,top),(b,.3,top)],(.8,.75,.7))
    for q in range(5):k.box('timber',a,b,.5+q*.62,.62+q*.62,top-.16,top)
    x=a+.95;k.box('wall',x-.75,x+.75,y1-1.0,y1,0,.8,(.55,.4,.34));k.box('lit',x-.5,x+.5,y1-.82,y1-.2,.8,.92,(1.6,.7,.3));k.poly('wall',[(x-.8,y1-1.05,1.75),(x+.8,y1-1.05,1.75),(x+.3,y1-.45,top),(x-.3,y1-.45,top)],(.5,.38,.33));k.box('wall',x-.8,x+.8,y1-1.05,y1,1.62,1.75,(.6,.45,.38))
    k.cyl('timber',x+1.55,1.5,.0,.55,.26,.24,12);k.box('iron',x+1.27,x+1.83,1.38,1.62,.72,.84,(2,2,2));k.box('iron',x+1.4,x+1.7,1.42,1.58,.55,.72,(2,2,2));k.box('iron',x+1.83,x+2.05,1.45,1.55,.75,.83,(2,2,2))
    k.box('timber',b-.75,b-.06,.7,3.1,.78,.86);[k.box('timber',u,u+.07,v,v+.07,0,.78) for u in(b-.72,b-.15) for v in(.75,2.95)]
    for i in range(9):k.box('iron',b-.06,b-.03,.75+i*.26,.79+i*.26,1.5,1.5+random.uniform(.2,.5),(2.2,2,1.8));k.cyl('iron',b-.45+random.uniform(-.2,.15),.85+i*.25,.86,.86+random.uniform(.06,.2),.05,.04,8,random.choice([(9,6,2.4),(6,5.6,5.2),(9,5,2.8)]))
    k.box('timber',b-.09,b-.05,.7,3.2,2.1,2.16)
    a2,b2,bz,t,cx=k.bay('wall',b+.4,w/2,.1,G,0,1.0,2.6,0,0,'dark',deep=.3);door(k,a2,b2,t,.2,(.6,.95,.8),.1);frame(k,a2,b2,bz,t);k.box('trim',-w/2,w/2,-.12,0,G-.08,G+.1)
    for f in range(2):
        z=G+f*FH;q=w/3
        for i in range(3):
            a,b,bz,t,cx=k.bay('wall',-w/2+i*q,-w/2+(i+1)*q,z,z+FH,0,.95,1.65,.58,.5 if f else 0);frame(k,a,b,bz,t)
            if f==0 and i==1:k.box('trim',a-.5,b+.5,-.8,0,z+.42,z+.56);rail(k,a-.45,b+.45,-.76,z+.56,.85);[k.box('trim',u,u+.14,-.6,0,z+.2,z+.42) for u in(a-.3,b+.16)];plants(k,a-.4,b+.4,-.7,z+.64,.6)
            elif random.random()<.6:shutters(k,a,b,bz,t,0)
    body(k,'wall',w);roofdeck(k,w,'wall');chimney(k,-w/2+1.4,D-3.9,ROOF,2.2);k.cyl('trim',w/2-1.2,D-1.4,ROOF,ROOF+1.0,.55,.55,14,(.9,.86,.8));k.cyl('timber',w/2-1.2,D-1.4,ROOF+1.0,ROOF+1.06,.6,.6,14);pipe(k,-w/2+.2,.2,ROOF-.5);return k
def ter4():   # dressed stone, round-headed windows, a date stone with a cross over the door
    k=K();w=5.6;k.box('trim',-w/2,w/2,-.06,D,-5,.36,(.8,.77,.72))
    a,b,bz,t,cx=k.bay('trim',-.95,.95,.36,G,0,1.2,2.6,0,.55,'dark',deep=.36);door(k,a,b,t-.3,.26,(.55,.62,.95));N=9
    for i in range(N):u=math.pi*(i+.5)/N;x,z=cx+.78*math.cos(u),t-.33+.5*math.sin(u);k.box('trim',x-.11,x+.11,-.08,0,z-.12,z+.12,(.95,.92,.86))
    k.box('trim',cx-.24,cx+.24,-.07,0,G-.42,G+.04,(1.1,1.06,1));k.box('trim',cx-.02,cx+.02,-.09,-.07,G-.38,G-.02,(.6,.55,.5));k.box('trim',cx-.11,cx+.11,-.09,-.07,G-.17,G-.13,(.6,.55,.5))
    for s in(-1,1):x0=-w/2 if s<0 else .95;a,b,bz,t,cx=k.bay('trim',x0,x0+w/2-.95,.36,G,0,.95,1.55,.9,.5);frame(k,a,b,bz,t-.2,0,'trim',0);grille(k,a,b,bz,t)
    k.box('trim',-w/2,w/2,-.14,0,G-.06,G+.12)
    for f in range(2):
        z=G+f*FH;q=w/3
        for i in range(3):
            a,b,bz,t,cx=k.bay('wall',-w/2+i*q,-w/2+(i+1)*q,z,z+FH,0,.88,1.72,.56,.55);frame(k,a,b,bz,t-.22,0,'trim',0)
            if f and i==1:k.box('trim',a-.4,b+.4,-.72,0,z+.4,z+.54);rail(k,a-.36,b+.36,-.68,z+.54,.85);[k.box('trim',u,u+.13,-.55,0,z+.2,z+.4) for u in(a-.2,b+.07)]
            elif random.random()<.45:plants(k,a,b,-.14,bz+.02,.5)
        for u in(-w/2,w/2-.34):
            for j in range(4):k.box('trim',u,u+.34-(j%2)*.09,-.05,0,z+.12+j*.66,z+.7+j*.66)
    body(k,'wall',w);roofdeck(k,w,'wall');chimney(k,w/2-1,D-1.1,ROOF,1.4);line(k,-w/2+.5,w/2-.5,2.6,ROOF+1.9,5);return k
def khanb():   # one bay of the khan: an arch below with a merchant's vault behind it, an open gallery above. 4 m wide, 3.2 m deep
    k=K();w=4.0;d=3.2;z1=3.9;N=10;a=1.45;arc=[(a*math.cos(math.pi*i/N),2.35+a*.8*math.sin(math.pi*i/N)) for i in range(N+1)]
    for fz,sp in((0,2.35),(4.2,6.35)):
        A=[(p[0],p[1]-2.35+sp) for p in arc];top=fz+z1 if fz==0 else ROOF-.3
        for s in(-1,1):x0,x1=(-w/2,-a) if s<0 else (a,w/2);k.poly('trim',[(x0,0,fz-(4 if fz==0 else 0)),(x1,0,fz-(4 if fz==0 else 0)),(x1,0,top),(x0,0,top)]);k.poly('trim',[(-a,0,fz),(-a,.5,fz),(-a,.5,sp),(-a,0,sp)] if s<0 else [(a,.5,fz),(a,0,fz),(a,0,sp),(a,.5,sp)]);k.box('trim',s*a-.1 if s<0 else a-.05,s*a+.05 if s<0 else a+.1,-.07,.5,sp-.12,sp+.04)
        for i,(p,q)in enumerate(zip(A,A[1:])):
            k.poly('trim',[(q[0],0,q[1]),(p[0],0,p[1]),(p[0],0,top),(q[0],0,top)]);k.poly('trim',[(p[0],0,p[1]),(q[0],0,q[1]),(q[0],.5,q[1]),(p[0],.5,p[1])]);o=1.16 if i%2 else 1.1;f=lambda t:(t[0]*o,sp+(t[1]-sp)*o);B,C=f(q),f(p);k.poly('trim',[(q[0],-.06,q[1]),(p[0],-.06,p[1]),(C[0],-.06,C[1]),(B[0],-.06,B[1])],(.92,.72,.6) if i%2 else (1.08,1.05,1))
        k.poly('trim',[(-w/2,0,fz+.01),(w/2,0,fz+.01),(w/2,d,fz+.01),(-w/2,d,fz+.01)],(.6,.56,.5));k.poly('wall',[(-w/2,d,fz),(w/2,d,fz),(w/2,d,top),(-w/2,d,top)],(.85,.8,.72));k.poly('timber',[(-w/2,0,top),(-w/2,d,top),(w/2,d,top),(w/2,0,top)],(.9,.85,.8))
        for q in range(4):k.box('timber',-w/2,w/2,.6+q*.65,.7+q*.65,top-.14,top)
        k.box('door',-1.35,-.35,d-.1,d-.02,fz,fz+2.1,(1.1,.9,.75) if fz else (.7,.95,.9));k.box('timber',-1.47,-.23,d-.13,d-.02,fz+2.1,fz+2.22)
        if fz==0:k.poly('shop',[(.1,d-.04,.8),(1.55,d-.04,.8),(1.55,d-.04,2.3),(.1,d-.04,2.3)]);k.box('timber',.0,1.65,d-.2,d-.02,.68,.8)
        else:rail(k,-a,a,.18,fz,.9);k.poly('lit' if random.random()<.5 else 'dark',[(.3,d-.03,fz+.9),(1.2,d-.03,fz+.9),(1.2,d-.03,fz+2.1),(.3,d-.03,fz+2.1)]);k.box('timber',.2,1.3,d-.1,d-.02,fz+.78,fz+.9)
    k.box('trim',-w/2,w/2,-.12,0,3.86,4.24);k.poly('wall',[(w/2,d+.25,-4),(-w/2,d+.25,-4),(-w/2,d+.25,ROOF),(w/2,d+.25,ROOF)])
    for z in(1.4,5.6):k.box('trim',-.5,.5,d+.25,d+.33,z-.12,z);k.poly('dark',[(.4,d+.27,z),(-.4,d+.27,z),(-.4,d+.27,z+1.1),(.4,d+.27,z+1.1)]);[k.box('iron',u,u+.02,d+.3,d+.33,z,z+1.1) for u in(-.3,-.1,.1,.3)]
    k.poly('trim',[(-w/2,-.1,ROOF),(w/2,-.1,ROOF),(w/2,d+.25,ROOF),(-w/2,d+.25,ROOF)],(.62,.55,.5));k.box('trim',-w/2,w/2,-.2,.1,ROOF-.3,ROOF+.5);k.box('trim',-w/2,w/2,-.26,.14,ROOF+.5,ROOF+.6);return k
def khang():   # the gate of the khan: a passage 4 m wide through 3.45 m, an iron-bound door standing open
    k=K();w=4.0;d=3.45;a=1.5;sp=2.5;N=12;arc=[(a*math.cos(math.pi*i/N),sp+a*.8*math.sin(math.pi*i/N)) for i in range(N+1)]
    for y,s in((0,1),(d,-1)):
        o=lambda q:q if s>0 else q[::-1]
        k.poly('trim',o([(-w/2,y,-4),(-a,y,-4),(-a,y,ROOF),(-w/2,y,ROOF)]));k.poly('trim',o([(a,y,-4),(w/2,y,-4),(w/2,y,ROOF),(a,y,ROOF)]))
        for p,q in zip(arc,arc[1:]):k.poly('trim',o([(q[0],y,q[1]),(p[0],y,p[1]),(p[0],y,ROOF),(q[0],y,ROOF)]))
        for i,(p,q)in enumerate(zip(arc,arc[1:])):f=lambda t:(t[0]*1.2,sp+(t[1]-sp)*1.2);B,C=f(q),f(p);yy=y-s*.07;k.poly('trim',o([(q[0],yy,q[1]),(p[0],yy,p[1]),(C[0],yy,C[1]),(B[0],yy,B[1])]),(.9,.7,.58) if i%2 else (1.1,1.06,1))
        yy=y-s*.02;k.poly('lit',o([(-.5,yy,5.6),(.5,yy,5.6),(.5,yy,7.2),(-.5,yy,7.2)]));[k.box('trim',u,u+.14,min(yy,yy-s*.1),max(yy,yy-s*.1),5.5,7.3) for u in(-.64,.5)];k.box('trim',-.8,.8,min(yy,yy-s*.16),max(yy,yy-s*.16),7.3,7.46);k.box('trim',-.75,.75,min(yy,yy-s*.14),max(yy,yy-s*.14),5.38,5.5)
    for s in(-1,1):q=[(s*a,0,-.2),(s*a,d,-.2),(s*a,d,sp),(s*a,0,sp)];k.poly('trim',q if s<0 else q[::-1],(.85,.8,.74));k.box('door',s*a-.12 if s>0 else -a,s*a if s>0 else -a+.12,.5,1.9,.02,sp+.5,(.9,.8,.7));[k.box('iron',s*a-.15 if s>0 else -a+.12,s*a-.12 if s>0 else -a+.15,.5,1.9,z,z+.09) for z in(.4,1.3,2.2)]
    for p,q in zip(arc,arc[1:]):k.poly('trim',[(p[0],0,p[1]),(q[0],0,q[1]),(q[0],d,q[1]),(p[0],d,p[1])],(.85,.8,.74))
    k.poly('trim',[(-w/2,0,ROOF),(w/2,0,ROOF),(w/2,d,ROOF),(-w/2,d,ROOF)],(.62,.55,.5));k.box('trim',-w/2,w/2,-.12,.12,ROOF-.25,ROOF+.55);k.box('trim',-w/2,w/2,-.18,.16,ROOF+.55,ROOF+.65);k.cyl('iron',0,d/2,sp+.4,sp+1.15,.012,.012,5);k.cyl('lit',0,d/2,sp+.12,sp+.4,.1,.13,8);return k
def kemer():   # a room over the lane: 5 m from wall to wall, 4.2 m along the lane; its flat top joins the roofs of both sides
    k=K();w=5.0;d=4.2;sp=3.0;a=2.42;N=12;arc=[(a*math.cos(math.pi*i/N),sp+a*.42*math.sin(math.pi*i/N)) for i in range(N+1)]
    for y,s in((0,1),(d,-1)):
        o=lambda q:q if s>0 else q[::-1]
        for t in(-1,1):x0,x1=(-w/2,-a) if t<0 else (a,w/2);k.poly('trim',o([(x0,y,-1),(x1,y,-1),(x1,y,4.4),(x0,y,4.4)]))
        for i,(p,q)in enumerate(zip(arc,arc[1:])):k.poly('trim',o([(q[0],y,q[1]),(p[0],y,p[1]),(p[0],y,4.4),(q[0],y,4.4)]));f=lambda t:(t[0]*1.04,sp+(t[1]-sp)*1.2+.12);B,C=f(q),f(p);yy=y-s*.05;k.poly('trim',o([(q[0],yy,q[1]),(p[0],yy,p[1]),(C[0],yy,C[1]),(B[0],yy,B[1])]),(.92,.74,.62) if i%2 else (1.08,1.04,1))
        ys=(y-.5,y) if s>0 else (y,y+.5);k.box('timber',-w/2,w/2,ys[0]-.04,ys[1]+.04,4.4,4.56);k.box('boards',-w/2,w/2,ys[0],ys[1],4.56,5.3)
        yy=ys[0] if s>0 else ys[1]
        for i in range(5):
            x0=-w/2+i;g=[(x0+.14,yy+s*.1,5.3),(x0+.86,yy+s*.1,5.3),(x0+.86,yy+s*.1,7.0),(x0+.14,yy+s*.1,7.0)];k.poly('lit' if random.random()<.5 else 'dark',o(g))
            for u in(x0-.0,x0+.86):k.box('boards',u,u+.14,min(yy,yy+s*.5),max(yy,yy+s*.5),5.3,7.0)
            k.box('timber',x0+.48,x0+.52,min(yy+s*.04,yy+s*.09),max(yy+s*.04,yy+s*.09),5.3,7.0);k.box('timber',x0+.14,x0+.86,min(yy+s*.04,yy+s*.09),max(yy+s*.04,yy+s*.09),6.4,6.45);k.box('timber',x0+.06,x0+.94,min(yy-s*.05,yy),max(yy-s*.05,yy),5.22,5.32)
        k.box('boards',-w/2,w/2,ys[0],ys[1],7.0,ROOF);k.box('timber',-w/2,w/2,min(yy-s*.3,yy),max(yy-s*.3,yy),ROOF-.32,ROOF-.12);[k.box('timber',-w/2+.2+q*.5,-w/2+.3+q*.5,min(yy-s*.26,yy),max(yy-s*.26,yy),ROOF-.5,ROOF-.32) for q in range(10)]
        k.box('boards',-w/2,w/2,min(yy,yy+s*.2),max(yy,yy+s*.2),ROOF,ROOF+.5);k.box('timber',-w/2,w/2,min(yy-s*.04,yy+s*.24),max(yy-s*.04,yy+s*.24),ROOF+.5,ROOF+.6)
    for p,q in zip(arc,arc[1:]):k.poly('trim',[(p[0],0,p[1]),(q[0],0,q[1]),(q[0],d,q[1]),(p[0],d,p[1])],(.8,.75,.7))
    k.poly('trim',[(-w/2,-.5,ROOF),(w/2,-.5,ROOF),(w/2,d+.5,ROOF),(-w/2,d+.5,ROOF)],(.6,.54,.48));k.cyl('iron',0,d/2,3.2,4.0,.012,.012,5);k.cyl('iron',0,d/2,3.12,3.22,.17,.04,8);k.cyl('lit',0,d/2,2.86,3.12,.09,.12,8);return k
def chapel():   # a small chapel in the Armenian manner: one nave, blind arches, a twelve-sided drum under a pointed dome. Front -Y, 7 by 9.5 m
    k=K();w=7.0;d=9.5;H=5.6;rz=8.3
    k.box('trim',-w/2-.5,w/2+.5,-.7,d+.5,-4,.18,(.75,.72,.67));k.box('trim',-w/2-.25,w/2+.25,-.35,d+.25,.18,.36,(.8,.77,.72))
    a,b,bz,t,cx=k.bay('trim',-1.4,1.4,.36,4.6,0,1.5,3.1,0,.6,'dark',deep=.45);door(k,a,b,t-.45,.34,(.8,.7,.55))
    for j,r in enumerate((1.0,1.18,1.36)):   # a portal of three stepped arches
        for i in range(12):u,v=math.pi*i/12,math.pi*(i+1)/12;z=t-.45;P=[(r*math.cos(v),z+r*.62*math.sin(v)),(r*math.cos(u),z+r*.62*math.sin(u))];o=r+.16;Q=[(o*math.cos(u),z+o*.62*math.sin(u)),(o*math.cos(v),z+o*.62*math.sin(v))];yy=-.05-j*.05;k.poly('trim',[(P[0][0],yy,P[0][1]),(P[1][0],yy,P[1][1]),(Q[0][0],yy,Q[0][1]),(Q[1][0],yy,Q[1][1])],(1.05-.1*(j%2),)*3)
        for s in(-1,1):k.cyl('trim',s*(r+.06),-.08-j*.05,.36,t-.45,.07,.07,8)
    for x0,x1 in((-w/2,-1.4),(1.4,w/2)):k.poly('trim',[(x0,0,.36),(x1,0,.36),(x1,0,H),(x0,0,H)])
    k.poly('trim',[(-1.4,0,4.6),(1.4,0,4.6),(1.4,0,H),(-1.4,0,H)]);k.poly('trim',[(-w/2,0,H),(w/2,0,H),(0,0,rz)]);k.poly('trim',[(w/2,d,.36),(-w/2,d,.36),(-w/2,d,H),(w/2,d,H)]);k.poly('trim',[(w/2,d,H),(-w/2,d,H),(0,d,rz)])
    k.box('trim',-.07,.07,-.1,0,5.6,7.2,(.8,.7,.6));k.box('trim',-.45,.45,-.1,0,6.5,6.66,(.8,.7,.6));[k.box('trim',x-.12,x+.12,-.11,0,z-.12,z+.12,(.8,.7,.6)) for x,z in((-.45,6.58),(.45,6.58),(0,7.2),(0,5.62))]
    for s in(-1,1):
        q=[(s*w/2,0,.36),(s*w/2,d,.36),(s*w/2,d,H),(s*w/2,0,H)];k.poly('trim',q if s>0 else q[::-1]);x=s*w/2
        for i in range(4):   # blind arcade
            y=.9+i*2.3;[k.cyl('trim',x+s*.08,v,.36,3.8,.08,.08,8) for v in(y-.1,y+1.65)]
            for j in range(8):
                u,v=math.pi*j/8,math.pi*(j+1)/8;c0=y+.775;r=.875;y0,y1=c0+r*math.cos(u),c0+r*math.cos(v);z0,z1=3.8+r*.8*math.sin(u),3.8+r*.8*math.sin(v);k.box('trim',min(x,x+s*.14),max(x,x+s*.14),min(y0,y1),max(y0,y1),min(z0,z1)-.04,max(z0,z1)+.1)
            if i in(1,2):g=[(x+s*.012,y+.55,1.9),(x+s*.012,y+1.0,1.9),(x+s*.012,y+1.0,3.7),(x+s*.012,y+.55,3.7)];k.poly('lit',g if s>0 else g[::-1])
        q=[(s*(w/2+.3),-.3,H-.02),(s*(w/2+.3),d+.3,H-.02),(0,d+.3,rz+.08),(0,-.3,rz+.08)];k.poly('trim',q if s>0 else q[::-1],(.74,.66,.6));k.box('trim',min(x,x+s*.32),max(x,x+s*.32),-.3,d+.3,H-.22,H)
    cy=d*.55;n=12;R=1.75;z0,z1=6.4,10.3
    for i in range(n):
        u,v=2*math.pi*i/n,2*math.pi*(i+1)/n;P=[(R*math.cos(u),cy+R*math.sin(u)),(R*math.cos(v),cy+R*math.sin(v))];k.poly('trim',[(*P[0],z0),(*P[1],z0),(*P[1],z1),(*P[0],z1)]);m=((P[0][0]+P[1][0])/2,(P[0][1]+P[1][1])/2-cy);f=1.012
        if i%2==0:q=lambda t:(P[0][0]*(1-t)+P[1][0]*t,(P[0][1]-cy)*(1-t)+(P[1][1]-cy)*t);A,B=q(.33),q(.67);k.poly('dark',[(A[0]*f,cy+A[1]*f,8.2),(B[0]*f,cy+B[1]*f,8.2),(B[0]*f,cy+B[1]*f,9.6),(A[0]*f,cy+A[1]*f,9.6)])
        k.cyl('trim',P[0][0]*1.03,cy+(P[0][1]-cy)*1.03,7.6,z1,.09,.09,6);r2=R+.28;Q=[(r2*math.cos(u),cy+r2*math.sin(u)),(r2*math.cos(v),cy+r2*math.sin(v))];k.poly('trim',[(*P[0],z1-.15),(*P[1],z1-.15),(*Q[1],z1+.1),(*Q[0],z1+.1)]);k.poly('trim',[(*Q[0],z1+.1),(*Q[1],z1+.1),(0,cy,z1+3.5)],(.72,.64,.58))
    k.box('plain' if 'plain' in MATS else 'iron',-.03,.03,cy-.03,cy+.03,z1+3.4,z1+4.4,(9,6.5,2.6));k.box('iron',-.26,.26,cy-.03,cy+.03,z1+3.98,z1+4.06,(9,6.5,2.6));return k
def khach():   # a cross stone
    k=K();k.box('trim',-.75,.75,-.45,.45,-.3,.28,(.8,.76,.7));k.box('trim',-.6,.6,-.3,.3,.28,.5,(.85,.81,.75));C=(.86,.64,.52);k.box('trim',-.48,.48,-.13,.13,.5,2.45,C);k.box('trim',-.56,.56,-.26,.14,2.45,2.62,C)
    f=-.13;L=(1.12,.86,.7);k.box('trim',-.055,.055,f-.045,f,.95,2.2,L);k.box('trim',-.32,.32,f-.045,f,1.66,1.77,L)
    for x,z in((-.32,1.8),(-.32,1.63),(.32,1.8),(.32,1.63),(-.08,2.24),(.08,2.24),(-.08,.95),(.08,.95)):k.cyl('trim',x,f-.02,z-.05,z+.05,.055,.055,6,L)
    k.cyl('trim',0,f-.02,.62,.9,.17,.17,12,L)
    for s in(-1,1):
        k.box('trim',s*.44-.04,s*.44+.04,f-.03,f,.55,2.4,L)
        for q in range(9):k.box('trim',s*.44-.055,s*.44+.055,f-.04,f,.6+q*.2,.68+q*.2,(1.25,.97,.8))
        for j in range(5):u=.35+j*.32;k.box('trim',min(s*(.1+.05*j),s*(.16+.05*j)),max(s*(.1+.05*j),s*(.16+.05*j)),f-.03,f,.95+j*.09,1.06+j*.09,L)
    for i in range(6):k.cyl('lit',-.5+i*.2,-.38,.28,.28+.1,.018,.014,6)
    return k
def well():
    k=K();n=12;R=.95;r=.7
    for i in range(n):
        u,v=2*math.pi*i/n,2*math.pi*(i+1)/n;p=lambda q,a:(q*math.cos(a),q*math.sin(a));A,B,C_,E_=p(R,u),p(R,v),p(r,u),p(r,v);k.poly('trim',[(*A,-.4),(*B,-.4),(*B,.85),(*A,.85)]);k.poly('trim',[(*E_,-.1),(*C_,-.1),(*C_,.85),(*E_,.85)],(.5,.48,.45));k.poly('trim',[(*A,.85),(*B,.85),(*E_,.85),(*C_,.85)],(1.08,1.04,1));q=p(r*.99,u),p(r*.99,v);k.poly('dark',[(*q[0],.1),(*q[1],.1),(0,0,.1)])
    for s in(-1,1):k.box('iron',s*.82-.03,s*.82+.03,-.03,.03,.85,2.5)
    for i in range(10):u,v=math.pi*i/10,math.pi*(i+1)/10;x0,x1=.82*math.cos(v),.82*math.cos(u);z0,z1=2.5+.45*math.sin(v),2.5+.45*math.sin(u);k.box('iron',min(x0,x1),max(x0,x1),-.03,.03,min(z0,z1)-.03,max(z0,z1)+.03)
    k.cyl('timber',0,0,2.5,2.62,.16,.16,12);k.box('iron',-.012,.012,-.012,.012,1.0,2.95);k.cyl('timber',0,0,.86,1.12,.13,.16,12);k.box('trim',-1.5,1.5,-1.5,1.5,-.4,.05,(.72,.69,.64));return k
def deck():   # tahtabos: a drying deck of boards with posts, lines and a bench. 5 by 3.4 m, lies on a roof
    k=K();[k.box('timber',-2.5+i*.25,-2.27+i*.25,0,3.4,.02,.07,(random.uniform(1.8,2.6),)*3) for i in range(20)]
    for x in(-2.4,0,2.4):
        for y in(.1,3.3):k.box('timber',x-.05,x+.05,y-.05,y+.05,.07,2.3)
        k.box('timber',x-.04,x+.04,0,3.4,2.3,2.38)
    for y in(.1,1.7,3.3):
        k.box('iron',-2.4,2.4,y-.006,y+.006,2.24,2.255)
        for i in range(6):u=-2.2+i*.76;w=random.uniform(.4,.66);h=random.uniform(.6,1.3);k.box('plain',u,u+w,y-.008,y+.008,2.24-h,2.24,random.choice([(.62,.57,.47),(.70,.66,.57),(.48,.52,.56),(.17,.23,.36),(.45,.27,.18),(.58,.47,.28),(.30,.10,.08)]))
    k.box('timber',-2.3,-.4,2.75,3.15,.42,.48,(2,2,2));[k.box('timber',x,x+.08,2.8,3.1,.07,.42) for x in(-2.2,-.6)];return k
def ladder():   # reaches from the street over the parapet
    k=K();[k.box('timber',s*.26-.035,s*.26+.035,-.16,-.08,0,ROOF+1.0,(2,1.9,1.8)) for s in(-1,1)];[k.cyl('timber',0,0,0,0,.01,.01,4)];[k.box('timber',-.26,.26,-.145,-.1,.3+q*.31,.34+q*.31,(2.4,2.3,2.1)) for q in range(30)];[k.box('iron',s*.26-.05,s*.26+.05,-.1,.02,z,z+.05) for s in(-1,1) for z in(2.2,5.2,8.2)];return k
def plank():   # two boards and a rope between two roofs, 5.6 m
    k=K();[k.box('timber',-2.8,2.8,-.42+i*.29,-.15+i*.29,.0,.055,(random.uniform(1.9,2.5),)*3) for i in range(3)];[k.box('timber',x,x+.08,-.44,.46,-.05,.0) for x in(-2.4,-.9,.8,2.3)];[k.box('timber',x-.03,x+.03,.44,.5,.0,1.0) for x in(-2.75,2.75)];k.box('cloth',-2.75,2.75,.46,.48,.93,.955,(1.3,2.2,2.6));return k
L=[('ter1',ter1),('ter2',ter2),('ter3',ter3),('ter4',ter4),('khanb',khanb),('khang',khang),('kemer',kemer),('chapel',chapel),('khach',khach),('well',well),('deck',deck),('ladder',ladder),('plank',plank)]
x=0
for n,fn in L:
    k=fn();k.f=lambda v:v;o=commit(n,k,20);o.location.x=x;x+=16
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.glb','.blend'))
for o in bpy.data.objects:o.location=(0,0,0)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
