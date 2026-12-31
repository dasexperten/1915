# Shop windows of 1915 as real things, not pictures: pharmacy, pastry, books, tailor, coffee house, grocer.
#   blender -b --python vitrin.py -- out.glb     Front -Y at y=0, 1.6 m wide, 2.0 m high, 0.7 m deep. The light of the lamp is baked into the colours.
import os,sys
here=os.path.dirname(os.path.abspath(__file__))
src2=open(os.path.join(here,'hay.py'),encoding='utf8').read();exec(src2[:src2.index("L=[('ter1',ter1)")])
R1=random.uniform;pk=random.choice;pi=math.pi;mul=lambda c,f:tuple(v*f for v in c);W1=(1.0,.84,.64);W2=(.98,.76,.54);BR=(.72,.5,.2);WH=(.86,.82,.72)
src3=open(os.path.join(here,'tezgah.py'),encoding='utf8').read();exec(src3[src3.index("def rod("):src3.index("def fruit()")])
_rod=rod
def rod(k,*a,**o):   # its sides look outward, whichever way it is drawn
    n=len(k.p);_rod(k,*a,**o)
    for i in range(n,len(k.p)):q=list(k.p[i]);q[1]=q[1][::-1];k.p[i]=tuple(q)
random.seed(1915);W,H,D=1.6,2.0,.70;WD=(.17,.085,.042);WD2=(.24,.125,.062);GOLD=(.62,.42,.13);MARB=(.66,.63,.58)
def lathe(k,x,y,z,pr,c,n=14,sx=1,sy=1,wave=0,wn=9):   # a turned thing: [(radius, height[, colour]), ...] from below
    P=lambda i,q:(x+sx*q[0]*(1+wave*math.sin(wn*2*pi*i/n))*math.cos(2*pi*i/n),y+sy*q[0]*(1+wave*math.sin(wn*2*pi*i/n))*math.sin(2*pi*i/n),z+q[1])
    for a,b in zip(pr,pr[1:]):
        col=b[2] if len(b)>2 else c
        for i in range(n):k.poly('plain',[P(i,a),P(i+1,a),P(i+1,b),P(i,b)],col)
    if pr[-1][0]>.004:k.poly('plain',[P(i,pr[-1]) for i in range(n)],pr[-1][2] if len(pr[-1])>2 else c)
def bx(k,x,y,z,w,d,h,c):k.box('plain',x-w/2,x+w/2,y-d/2,y+d/2,z,z+h,c)
def case(back=WD,floor=WD2,zf=.0,lamps=((-.42,),(.42,))):   # the box behind the glass: panelled back, sides, floor, ceiling, lamps
    k=K();n=8;m=6
    for i in range(n):
        for j in range(m):
            a,b=-W/2+i*W/n,-W/2+(i+1)*W/n;u,v=H*j/m,H*(j+1)/m;f=R1(.85,1.12);k.poly('plain',[(a+.004,D,u),(b-.004,D,u),(b-.004,D,v),(a+.004,D,v)],mul(back,f))
    k.poly('plain',[(-W/2,D+.004,0),(W/2,D+.004,0),(W/2,D+.004,H),(-W/2,D+.004,H)],mul(back,.4))
    for s in(-1,1):
        for i in range(3):
            for j in range(m):
                a,b=D*i/3,D*(i+1)/3;u,v=H*j/m,H*(j+1)/m;q=[(s*W/2,a,u),(s*W/2,b,u),(s*W/2,b,v),(s*W/2,a,v)];k.poly('plain',q[::-1] if s>0 else q,mul(back,.95))
    for i in range(n):
        for j in range(4):
            a,b=-W/2+i*W/n,-W/2+(i+1)*W/n;u,v=D*j/4,D*(j+1)/4;k.poly('plain',[(a,u,zf),(b,u,zf),(b,v,zf),(a,v,zf)],mul(floor,1 if j%2 else .9));k.poly('plain',[(a,v,H),(b,v,H),(b,u,H),(a,u,H)],mul(back,.8))
    k.lamps=[]
    for (x,) in lamps:
        rod(k,'plain',(x,.24,H),(x,.24,H-.13),.006,BR,5);lathe(k,x,.24,H-.27,[(.02,0),(.062,.03),(.075,.07),(.062,.11),(.03,.135),(.034,.15)],(1,.80,.50),12);k.p[-61:]=[('glow',)+tuple(q[1:]) for q in k.p[-61:]];k.lamps.append((x,.24,H-.20))
    return k
def shelf(k,z,y0=.40,y1=D,c=WD2,lace=0):
    k.box('plain',-W/2,W/2,y0,y1,z-.025,z,c)
    if lace:
        for i in range(32):a=-W/2+i*W/32;b=a+W/32;e=.045+.02*(i%2);k.poly('plain',[(a,y0-.004,z-e),(b,y0-.004,z-.045-.02*((i+1)%2)),(b,y0-.004,z+.002),(a,y0-.004,z+.002)],(.80,.77,.70))
        k.poly('plain',[(-W/2,y0,z+.003),(W/2,y0,z+.003),(W/2,y1,z+.003),(-W/2,y1,z+.003)],(.72,.69,.62))
def jar(k,x,y,z,r,h,c,lid=(.60,.58,.52),n=10):   # glass with something in it: pale glass above, a bright line where the light catches it
    gl=(.34,.36,.35);lathe(k,x,y,z,[(r*.92,0),(r,.01,c),(r,h*.62,c),(r,h*.66,mul(c,1.25)),(r,h*.80,gl),(r*.55,h*.90,gl),(r*.55,h*.93,(.6,.6,.56)),(r*.62,h*.95,lid),(r*.62,h*.97,lid),(r*.2,h*.99,lid)],c,n);orb(k,x,y,z+h*1.02,r*.28,lid,1,7,dip=0)
    a=-1.9;k.poly('plain',[(x+r*1.03*math.cos(a),y+r*1.03*math.sin(a),z+h*.08),(x+r*1.03*math.cos(a+.22),y+r*1.03*math.sin(a+.22),z+h*.08),(x+r*1.03*math.cos(a+.22),y+r*1.03*math.sin(a+.22),z+h*.74),(x+r*1.03*math.cos(a),y+r*1.03*math.sin(a),z+h*.74)],(.95,.92,.82))
def carboy(k,x,y,z,s,c):lathe(k,x,y,z,[(.10*s,0),(.125*s,.02*s),(.135*s,.10*s,mul(c,1.5)),(.13*s,.20*s),(.09*s,.27*s,mul(c,1.3)),(.035*s,.31*s),(.032*s,.38*s,mul(c,.7)),(.045*s,.39*s,(.5,.5,.45)),(.045*s,.41*s,(.6,.6,.55)),(.02*s,.42*s)],c,18);orb(k,x,y,z+.45*s,.036*s,mul(c,1.2),1,9,dip=0)
def book(k,x,y,z,w,d,h,c):
    k.box('plain',x,x+w,y,y+d,z,z+h,c);e=.0015
    for q in(.12,.20,.80,.88):k.box('plain',x-e,x+w+e,y-e*2,y+.01,z+h*q,z+h*q+.006,GOLD)
BK=[(.30,.05,.04),(.10,.16,.09),(.08,.12,.22),(.36,.20,.08),(.24,.10,.05),(.42,.34,.20),(.16,.05,.10),(.12,.10,.08)]
def books(k,z,x0,x1,y=.42,hh=.27):
    x=x0;c=pk(BK);run=0
    while x<x1-.02:
        if run<=0:c=pk(BK);run=random.randint(1,6);h=R1(.72,1)*hh;w=R1(.026,.05)
        run-=1;w2=min(w*R1(.96,1.04),x1-x);book(k,x,y+R1(0,.012),z,w2-.002,.18,h*R1(.985,1.0),mul(c,R1(.85,1.15)));x+=w2
def lying(k,x,y,z,n,w=.26,d=.19):
    for i in range(n):h=R1(.03,.055);o=R1(-.015,.015);c=mul(pk(BK),R1(.8,1.2));k.box('plain',x-w/2+o,x+w/2+o,y,y+d,z,z+h,c);k.box('plain',x-w/2+o+.008,x+w/2+o+.003,y+.004,y+d+.001,z+.005,z+h-.005,(.62,.54,.38));[k.box('plain',x-w/2+o+w*q,x-w/2+o+w*q+.006,y-.002,y+.01,z,z+h+.001,GOLD) for q in(.12,.2,.8,.88)];z+=h
    return z
def pharmacy():
    k=case()
    for i in range(6):
        for j in range(3):x=-W/2+.02+i*.262;z=.03+j*.17;k.box('plain',x+.006,x+.25,.38,.44,z+.005,z+.16,mul(WD2,R1(1.0,1.35)));k.box('plain',x+.07,x+.19,.374,.381,z+.09,z+.13,(.70,.66,.54));orb(k,x+.128,.37,z+.055,.013,BR,1,7,dip=0)
    k.box('plain',-W/2,W/2,.36,D,.545,.57,mul(WD2,1.3))
    C=[(.62,.44,.10),(.44,.09,.05),(.62,.60,.54),(.16,.26,.09),(.50,.28,.09),(.66,.52,.24),(.24,.10,.18),(.12,.22,.26),(.36,.18,.08)]
    for z,n,r,h in((.57,9,.062,.24),(.90,11,.05,.20),(1.19,11,.05,.20),(1.47,13,.04,.16)):
        if z>.6:shelf(k,z,.46,c=mul(WD2,1.2))
        for i in range(n):jar(k,-W/2+W*(i+.5)/n,.575,z,r*R1(.94,1.04),h*R1(.92,1.05),mul(C[(i*5+int(z*10))%9],R1(.85,1.2)),pk([(.60,.58,.52),(.18,.09,.04)]))
    carboy(k,-.38,.17,.0,1.25,(.02,.26,.07));carboy(k,.36,.17,.0,1.25,(.42,.02,.02));scales(k,0,.18,.0)
    lathe(k,-.66,.17,0,[(.05,0),(.045,.02),(.075,.06),(.09,.12),(.095,.13),(.08,.125),(.06,.07)],MARB,14);rod(k,'plain',(-.66,.17,.08),(-.60,.13,.21),.014,MARB,7)
    for i in range(5):bx(k,.58+(i%3)*.085,.10+(i//3)*.10,0,.06,.05,.09+.03*(i%2),pk([(.62,.55,.38),(.10,.20,.26),(.40,.08,.05)]))
    return k
def cake(k,x,y,z,r,c,top):   # on a glass stand
    lathe(k,x,y,z,[(.06,0),(.055,.012),(.014,.03),(.014,.07),(r+.03,.09),(r+.035,.098)],(.52,.54,.52),18);z+=.098;lathe(k,x,y,z,[(r,0),(r,.05),(r*1.005,.052,WH),(r*1.005,.062,WH),(r,.064),(r,.11),(r*.97,.12,top),(.0,.121,top)],c,20)
    for i in range(12):a=2*pi*i/12;orb(k,x+r*.84*math.cos(a),y+r*.84*math.sin(a),z+.128,.017,WH,.9,7,dip=-.6);(orb(k,x+r*.55*math.cos(a),y+r*.55*math.sin(a),z+.13,.013,(.55,.03,.03),1,7) if i%2 else 0)
def pastry():
    k=case((.20,.11,.06));shelf(k,.52,.34,lace=1);shelf(k,.98,.40,lace=1);shelf(k,1.38,.46,lace=1)
    cake(k,-.52,.56,.98,.13,(.40,.20,.08),(.16,.07,.03));cake(k,0,.55,.98,.15,(.78,.72,.60),(.82,.76,.66));cake(k,.52,.56,.98,.13,(.62,.40,.16),(.70,.34,.32))
    for x,c in((-.62,(.70,.34,.36)),(-.31,(.78,.74,.66)),(0,(.62,.44,.16)),(.31,(.70,.34,.36)),(.62,(.52,.62,.34))):jar(k,x,.58,1.38,.085,.27,c)
    for x,c in((-.53,[(.64,.38,.10),(.70,.44,.14)]),(0,[(.74,.40,.40),(.80,.70,.58)]),(.53,[(.56,.32,.08),(.64,.38,.12)])):   # pyramids of baklava and lokum on brass trays
        lathe(k,x,.50,.525,[(.20,0),(.215,.012),(.205,.014)],BR,20)
        for L in range(5):
            m=5-L
            for i in range(m):
                for j in range(m if m<4 else 4):s=.064;bx(k,x+(i-(m-1)/2)*.068,.50+(j-(min(m,4)-1)/2)*.062,.54+L*.046,s,.056,.042,mul(pk(c),R1(.82,1.15)))
    for x,y in((-.56,.17),(.02,.15),(.56,.17)):   # large round trays in front, cut in lozenges
        lathe(k,x,y,.0,[(.235,0),(.25,.035),(.24,.036),(.225,.015)],BR,24)
        for i in range(-6,7):
            for j in range(-6,7):
                u,v=x+(i+j)*.030,y+(i-j)*.021
                if ((u-x)**2+(v-y)**2)**.5<.205:c=mul((.66,.40,.11),R1(.82,1.18));k.poly('plain',[(u-.027,v,.042),(u,v-.019,.042),(u+.027,v,.042),(u,v+.019,.042)],c);k.poly('plain',[(u-.027,v,.018),(u,v-.019,.018),(u,v-.019,.042),(u-.027,v,.042)],mul(c,.6));k.poly('plain',[(u,v-.019,.018),(u+.027,v,.018),(u+.027,v,.042),(u,v-.019,.042)],mul(c,.7));k.poly('plain',[(u-.008,v,.0435),(u,v-.006,.0435),(u+.008,v,.0435),(u,v+.006,.0435)],(.20,.34,.07))
    rod(k,'plain',(-W/2,.045,.16),(W/2,.045,.16),.010,BR,7);[rod(k,'plain',(x,.045,0),(x,.045,.17),.012,BR,7) for x in(-.76,-.26,.26,.76)];return k
def bookshop():
    k=case();[shelf(k,z,.40) for z in(.42,.78,1.12,1.46)]
    for z in(.0,.42,.78,1.12):books(k,z,-W/2+.01,W/2-.01)
    books(k,1.46,-W/2+.01,W/2-.01,hh=.22)
    for x,n in((-.60,6),(-.27,4),(.62,6)):lying(k,x,.10,0,n)
    lathe(k,.06,.19,0,[(.075,0),(.07,.015),(.015,.035),(.012,.10)],BR,14);J=9;N=16   # a globe
    for j in range(J):
        for i in range(N):
            p=lambda i,j:(.06+.115*math.sin(pi*j/J)*math.cos(2*pi*i/N),.19+.115*math.sin(pi*j/J)*math.sin(2*pi*i/N),.225-.115*math.cos(pi*j/J));land=math.sin(i*1.3+j*.9)+math.sin(i*.6-j*1.7)>.35;k.poly('plain',[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],(.46,.34,.14) if land else (.10,.24,.27))
    rod(k,'plain',(.06,.19,.345),(.06,.19,.37),.008,BR,6)
    for s in(-1,1):   # an open book on a rest
        for q in range(5):a,b=q/5,(q+1)/5;f=lambda t:.012+.022*math.sin(pi*min(1,t*1.1));k.poly('plain',[(.33+s*a*.13,.05,.04+f(a)),(.33+s*b*.13,.05,.04+f(b)),(.33+s*b*.13,.19,.13+f(b)),(.33+s*a*.13,.19,.13+f(a))][::s],(.74,.67,.50))
        for l in range(8):k.poly('plain',[(.33+s*.022,.058+l*.015,.066+l*.0096),(.33+s*(.11-.02*(l%3==2)),.058+l*.015,.066+l*.0096),(.33+s*(.11-.02*(l%3==2)),.063+l*.015,.0692+l*.0096),(.33+s*.022,.063+l*.015,.0692+l*.0096)][::s],(.16,.12,.08))
    k.box('plain',.18,.48,.045,.20,.0,.045,WD2)
    rod(k,'plain',(-W/2,.33,1.72),(W/2,.33,1.72),.004,(.5,.42,.28),4)   # prints on a string
    for i in range(5):
        x=-.62+i*.31;k.poly('plain',[(x-.12,.328,1.53),(x+.12,.328,1.53),(x+.12,.328,1.71),(x-.12,.328,1.71)],(.74,.68,.54));sk=pk([(.50,.48,.42),(.56,.46,.34),(.42,.46,.46)])
        for q in range(6):a,b=x-.10+q*.0333,x-.10+(q+1)*.0333;h=lambda t:1.59+.025*math.sin(t*37+i)+.015*math.sin(t*81+i*2);k.poly('plain',[(a,.326,1.55),(b,.326,1.55),(b,.326,h(b)),(a,.326,h(a))],mul((.24,.24,.15),R1(.8,1.2)));k.poly('plain',[(a,.326,h(a)),(b,.326,h(b)),(b,.326,1.69),(a,.326,1.69)],sk)
        k.box('plain',x-.006,x+.006,.318,.334,1.69,1.735,W1)
    return k
def bolt(k,x,y,z,h,r,c,lean=0):   # cloth on a roll, standing
    lathe(k,x,y,z,[(r*.97,0),(r,.01),(r,h-.01),(r*.97,h,mul(c,.8)),(r*.7,h,mul(c,1.2)),(r*.68,h-.004,mul(c,.7)),(r*.4,h-.004,mul(c,1.1)),(r*.36,h-.01,(.3,.2,.1))],c,14)
    if random.random()<.6:c2=mul(c,1.7);[k.poly('plain',[(x+(r+.002)*math.cos(a),y+(r+.002)*math.sin(a),z+.02),(x+(r+.002)*math.cos(a+.10),y+(r+.002)*math.sin(a+.10),z+.02),(x+(r+.002)*math.cos(a+.10),y+(r+.002)*math.sin(a+.10),z+h-.02),(x+(r+.002)*math.cos(a),y+(r+.002)*math.sin(a),z+h-.02)],c2) for a in[i*pi/8 for i in range(16)]]
def fez(k,x,y,z,s=1):
    lathe(k,x,y,z,[(.088*s,0),(.086*s,.02*s),(.070*s,.115*s),(.066*s,.12*s,(.46,.05,.05)),(.0,.121*s,(.42,.04,.04))],(.40,.035,.035),18);rod(k,'plain',(x,y,z+.122*s),(x+.066*s,y-.03*s,z+.118*s),.004,(.03,.03,.05),5);[rod(k,'plain',(x+.066*s,y-.03*s,z+.118*s),(x+.092*s+i*.004,y-.046*s+i*.003,z+.03*s),.0035,(.03,.03,.05),4) for i in range(4)]
def stand(k,x,y,z,h):lathe(k,x,y,z,[(.12,0),(.11,.02),(.03,.045),(.018,.08),(.018,h)],WD2,12)
def tailor():
    k=case((.11,.06,.04));shelf(k,1.12,.46);C=[(.10,.11,.14),(.16,.13,.10),(.24,.18,.12),(.34,.08,.08),(.12,.18,.16),(.36,.30,.20),(.20,.20,.22)]
    for i in range(7):
        for j in range(2):c=C[(i*3+j)%7];x=-.70+i*.232;z=1.12+j*.075;k.box('plain',x-.105,x+.105,.48,.68,z,z+.07,mul(c,1.3));k.box('plain',x-.1055,x+.1055,.476,.482,z+.03,z+.04,mul(c,.6))
    for x,c in((-.74,C[0]),(-.62,C[5]),(.62,C[3]),(.74,C[4]),(.50,C[2]),(-.50,C[6])):bolt(k,x,.60 if abs(x)>.55 else .63,0,R1(.85,1.05),.052,mul(c,1.4))
    # a coat with waistcoat, shirt and tie on a stand
    x,y=-.27,.36;CO=(.055,.055,.065);stand(k,x,y,0,.60);lathe(k,x,y,.50,[(.175,0),(.18,.06),(.165,.22),(.142,.38),(.150,.50),(.178,.66),(.182,.74),(.15,.82),(.075,.865),(.052,.88),(.05,.90)],CO,20,1.12,.66)
    f=y-.118;k.poly('plain',[(x-.052,f-.012,1.31),(x,f-.022,1.08),(x+.052,f-.012,1.31),(x+.035,f+.035,1.385),(x-.035,f+.035,1.385)],(.80,.78,.72))
    k.poly('plain',[(x-.014,f-.026,1.33),(x-.008,f-.028,1.18),(x+.008,f-.028,1.18),(x+.014,f-.026,1.33)],(.30,.05,.06));k.poly('plain',[(x-.016,f-.027,1.345),(x+.016,f-.027,1.345),(x+.012,f-.03,1.318),(x-.012,f-.03,1.318)],(.40,.07,.08))
    for s in(-1,1):
        q=[(x+s*.052,f-.018,1.325),(x+s*.108,f+.004,1.27),(x+s*.09,f-.004,1.22),(x+s*.012,f-.030,1.06)];k.poly('plain',q if s<0 else q[::-1],mul(CO,2.3))
        rod(k,'plain',(x+s*.185,y,1.27),(x+s*.225,y-.01,.98),.052,CO,10,.044);rod(k,'plain',(x+s*.225,y-.01,.98),(x+s*.215,y-.05,.72),.044,CO,10,.036);lathe(k,x+s*.215,y-.05,.70,[(.034,0),(.036,.02)],(.75,.73,.66),10)
        [orb(k,x+.018,f-.030-.002*i,1.02-i*.085,.009,(.02,.02,.02),1,6,dip=0) for i in range(4)] if s>0 else 0;k.box('plain',x+s*.10-.04,x+s*.10+.04,f-.006,f+.01,.80,.815,mul(CO,2.2))
    orb(k,x,y,1.42,.035,WD2,1,10,dip=0)
    # a walking dress: jacket with puffed sleeves, long skirt in folds
    x,y=.25,.36;DR=(.68,.58,.42);lathe(k,x,y,.03,[(.275,0),(.265,.05),(.225,.35),(.185,.62),(.150,.78),(.112,.86)],DR,44,1,.72,.045,11);lathe(k,x,y,.80,[(.172,0),(.155,.05),(.105,.13),(.120,.24),(.150,.36),(.152,.42),(.118,.50),(.055,.545),(.046,.56),(.046,.60)],mul(DR,1.08),20,1,.72)
    for s in(-1,1):orb(k,x+s*.165,y,1.22,.072,mul(DR,1.05),1.15,12,dip=0);rod(k,'plain',(x+s*.175,y,1.18),(x+s*.215,y-.03,.95),.048,DR,10,.036);rod(k,'plain',(x+s*.215,y-.03,.95),(x+s*.17,y-.10,.78),.036,DR,10,.028)
    f=y-.095;[orb(k,x,f-.012-.02*math.sin(i*.8),.98+i*.062,.010,(.30,.20,.10),1,6,dip=0) for i in range(5)];lathe(k,x,y,.915,[(.112,0),(.114,.03)],(.34,.10,.08),20,1,.72);k.poly('plain',[(x-.05,f-.004,1.30),(x,f-.022,1.20),(x+.05,f-.004,1.30),(x,f+.03,1.36)],(.84,.80,.72));orb(k,x,y,1.43,.033,WD2,1,10,dip=0)
    [fez(k,-.66+i*.22,.12,0) for i in range(7)]
    for s in(-1,1):   # curtains drawn aside
        for i in range(6):a=s*(W/2-.012*i-.004);b=s*(W/2-.012*(i+1)-.004);t=.035*(i%2);u=.035*((i+1)%2);q=[(a*1.0,.03+t,.0),(b,.03+u,.0),(b-s*.05*(i+1)/2,.03+u,1.75),(a-s*.05*i/2,.03+t,1.75)];k.poly('plain',q if s<0 else q[::-1],mul((.30,.04,.05),1.2 if i%2 else .75))
    for i in range(16):a=-W/2+i*.1;k.poly('plain',[(a,.03,1.86-.03*(i%2)),(a+.1,.03,1.86-.03*((i+1)%2)),(a+.1,.03,2),(a,.03,2)],mul((.32,.05,.05),.85+.3*(i%2)))
    return k
def cup(k,x,y,z):lathe(k,x,y,z,[(.036,0),(.044,.006),(.040,.007)],(.76,.74,.68),12);lathe(k,x,y,z+.006,[(.016,0),(.026,.02),(.028,.042),(.024,.043),(.022,.036,(.10,.04,.02)),(.0,.036,(.10,.04,.02))],(.78,.76,.70),12)
def cezve(k,x,y,z,s=1):lathe(k,x,y,z,[(.045*s,0),(.047*s,.02*s),(.032*s,.055*s),(.04*s,.075*s),(.036*s,.074*s)],(.56,.24,.10),14);rod(k,'plain',(x+.034*s,y,z+.065*s),(x+.17*s,y-.02,z+.10*s),.006*s,(.42,.28,.10),6)
def nargile(k,x,y,z,c):
    lathe(k,x,y,z,[(.06,0),(.075,.03,mul(c,1.4)),(.06,.10),(.028,.16),(.026,.19,GOLD),(.034,.20,GOLD),(.016,.23,GOLD),(.024,.29,GOLD),(.012,.33,GOLD),(.016,.42,GOLD),(.05,.43,GOLD),(.052,.436,GOLD),(.018,.44,(.36,.12,.05)),(.034,.48,(.42,.15,.06)),(.03,.485,(.05,.04,.04))],c,14);P=[(x+.03,y,z+.21),(x+.12,y-.05,z+.25),(x+.17,y-.09,z+.12),(x+.12,y-.13,z+.03),(x+.02,y-.14,z+.02),(x-.05,y-.12,z+.06)];[rod(k,'plain',a,b,.009,(.32,.05,.05),7) for a,b in zip(P,P[1:])]
def cafe():
    k=case((.26,.17,.10));T=[(.08,.22,.30),(.60,.56,.46),(.30,.08,.05)]
    for i in range(20):   # a dado of Iznik tiles
        for j in range(4):x=-.8+i*.08;z=.50+j*.08;k.poly('plain',[(x+.002,D-.004,z+.002),(x+.078,D-.004,z+.002),(x+.078,D-.004,z+.078),(x+.002,D-.004,z+.078)],T[1]);c=T[0] if(i+j)%2 else T[2];k.poly('plain',[(x+.04,D-.006,z+.01),(x+.07,D-.006,z+.04),(x+.04,D-.006,z+.07),(x+.01,D-.006,z+.04)],c)
    k.box('plain',-.34,.34,D-.03,D-.008,.92,1.62,GOLD);k.poly('plain',[(-.30,D-.032,.96),(.30,D-.032,.96),(.30,D-.032,1.58),(-.30,D-.032,1.58)],(.20,.17,.13));[k.poly('plain',[(a,D-.034,.96),(a+.07,D-.034,.96),(a+.20,D-.034,1.58),(a+.13,D-.034,1.58)],(.32,.27,.20)) for a in(-.26,-.06)]
    for s in(-1,1):
        for z in(.98,1.22,1.46):k.box('plain',s*.58-.18,s*.58+.18,.54,D,z-.02,z,WD2);[cup(k,s*.58-.13+i*.088,.62,z) for i in range(4)]
        rod(k,'plain',(s*.58-.18,.56,1.72),(s*.58+.18,.56,1.72),.008,BR,6);[cezve(k,s*.58-.14+i*.12,.56,1.60,.9) for i in range(3)]
    k.box('plain',-W/2,W/2,.44,D,.0,.46,WD2);k.box('plain',-W/2,W/2,.42,D,.46,.49,MARB)   # the counter, with a samovar
    lathe(k,0,.55,.49,[(.075,0),(.08,.02),(.04,.05),(.045,.07),(.105,.13),(.125,.24),(.12,.33),(.085,.37),(.05,.38),(.045,.42),(.06,.43),(.02,.45)],BR,18);rod(k,'plain',(0,.44,.60),(0,.39,.59),.010,BR,6);orb(k,0,.39,.605,.014,WD2,1,7,dip=0);[rod(k,'plain',(s*.12,.55,.76),(s*.165,.55,.80),.009,BR,6) for s in(-1,1)];lathe(k,0,.55,.94,[(.03,0),(.05,.02),(.052,.05),(.03,.075),(.012,.085)],(.74,.72,.66),12)
    nargile(k,-.46,.56,.49,(.05,.16,.30));nargile(k,.48,.56,.49,(.34,.05,.05))
    for x in(-.42,.42):   # a marble table, a tray with cups and lokum
        lathe(k,x,.21,0,[(.11,0),(.10,.02),(.02,.05),(.016,.25),(.05,.285)],(.05,.05,.055),12);lathe(k,x,.21,.285,[(.205,0),(.21,.012),(.205,.024)],MARB,24);lathe(k,x,.21,.309,[(.13,0),(.14,.010),(.132,.009)],BR,20);cup(k,x-.06,.17,.318);cup(k,x+.06,.18,.318);cezve(k,x+.0,.26,.318,.95);[bx(k,x-.02+.03*i,.135+.0*i,.318,.022,.022,.018,pk([(.74,.40,.42),(.80,.74,.62)])) for i in range(3)]
    return k
def sack(k,x,y,z,r,h,c):
    S=(.56,.45,.29);lathe(k,x,y,z,[(r*.9,0),(r*1.04,h*.25),(r*1.02,h*.6),(r*.92,h*.8),(r*1.03,h*.86,mul(S,1.15)),(r*1.05,h*.95,mul(S,1.15)),(r*.94,h,mul(S,1.1)),(r*.86,h*.93,mul(S,.6))],S,18,1,1,.018,7);lathe(k,x,y,z+h*.90,[(r*.88,0),(r*.62,h*.14),(r*.3,h*.26),(.0,h*.31)],c,18)
    for i in range(12):a,t=R1(0,6.28),R1(.1,.8);q=r*.88*t;orb(k,x+q*math.cos(a),y+q*math.sin(a),z+h*(.90+.31*(1-t)),.012,mul(c,R1(.7,1.4)),1,5,dip=0)
def grocer():
    k=case((.15,.09,.05));[shelf(k,z,.46) for z in(.62,.96,1.28)]
    for i in range(9):x=-.70+i*.175;c=pk([(.62,.46,.12),(.10,.24,.28),(.46,.08,.05),(.56,.52,.44)]);k.cyl('plain',x,.58,.62,.80,.064,.064,14,c);k.cyl('plain',x,.58,.66,.75,.066,.066,14,(.72,.64,.46));k.cyl('plain',x,.58,.80,.81,.067,.06,14,(.6,.58,.5))
    for i in range(8):x=-.68+i*.194;(lathe(k,x,.58,.96,[(.06,0),(.055,.04),(.03,.17),(.004,.22)],(.10,.16,.32) if i%2 else (.80,.78,.72),14) if i%3 else jar(k,x,.58,.96,.06,.22,pk([(.44,.09,.05),(.62,.42,.08),(.18,.26,.08)])))
    for L in range(3):
        for i in range(8-L):bx(k,-.68+(i+L/2)*.194,.58,1.28+L*.085,.15,.13,.08,pk([(.62,.44,.10),(.46,.09,.06),(.56,.54,.48),(.10,.26,.20)]));bx(k,-.68+(i+L/2)*.194,.513,1.30+L*.085,.09,.002,.045,(.76,.70,.54))
    C=[(.09,.045,.02),(.56,.15,.03),(.66,.42,.07),(.36,.38,.14)]
    for i,c in enumerate(C):sack(k,-.63+i*.30,.33+.02*(i%2),0,.145,.40,c)
    for i,c in enumerate([(.50,.05,.03),(.70,.58,.34),(.22,.26,.10)]):sack(k,-.50+i*.32,.125,0,.118,.25,c)
    k.cyl('plain',.62,.36,0,.44,.12,.135,16,(.36,.20,.09));[k.cyl('plain',.62,.36,z,z+.022,.139,.139,16,(.12,.11,.10)) for z in(.08,.34)];heap(k,.62,.36,.41,.20,.20,.019,[(.10,.12,.04),(.16,.17,.05)],1.2,2,n=6)
    basket(k,.63,.13,0,.30,.22,.15);heap(k,.63,.13,.10,.25,.17,.036,[(.80,.30,.03),(.85,.36,.05)],1,3)
    rod(k,'plain',(-W/2,.16,1.72),(W/2,.16,1.72),.010,WD2,6)
    for x,n,c,r,l in((-.72,16,(.78,.72,.60),.030,0),(-.58,20,(.52,.05,.03),.020,1),(.02,14,(.78,.72,.60),.032,0),(.62,20,(.52,.05,.03),.020,1),(.74,13,(.60,.28,.10),.034,0)):garland(k,x,.16,1.70,n,c,r,l)
    for x in(-.24,-.15,.22,.31):rod(k,'plain',(x,.16,1.72),(x,.16,1.66),.003,(.6,.5,.3),4);[orb(k,x+R1(-.004,.004),.16,1.62-j*.10,.025,(.30,.07,.05),2.1,8,dip=0) for j in range(3)]
    return k
def bake(name,k):   # every corner gets the light of the lamps, the shade of what stands round it, and a little of the evening from the street
    vs=[];fs=[]
    for m,p,c,*_ in k.p:n=len(vs);vs+=p;fs.append(tuple(range(n,n+len(p))))
    tr=BVHTree.FromPolygons(vs,fs);me=bpy.data.meshes.new(name);me.from_pydata(vs,[],fs);me.update();me.materials.append(MATS['plain']);me.uv_layers.new(name='UVMap');col=me.color_attributes.new('Col','FLOAT_COLOR','CORNER');G=[];N=22;near={}
    for f in me.polygons:
        for vi in f.vertices:near.setdefault(tuple(round(q,3) for q in vs[vi]),[]).append(f.normal.copy())
    for i in range(N):z=(i+.5)/N;a=i*2.39996;r=math.sqrt(1-z*z);G.append(Vector((r*math.cos(a),r*math.sin(a),z)))
    cache={}
    for f,(m,p,c,*_) in zip(me.polygons,k.p):
        fn=f.normal.copy()
        for li,v in zip(f.loop_indices,p):
            n=Vector((0,0,0))   # round things are shaded round
            for q in near[tuple(round(q,3) for q in v)]:
                if q.dot(fn)>.62:n+=q
            n=n.normalized() if n.length>.01 else fn;rot=n.to_track_quat('Z','Y')
            if m=='glow':col.data[li].color=(1,.86,.60,1);continue
            o=v+(f.center-v)*.15+n*.004;key=tuple(round(q,3) for q in(*o,*n))
            if key not in cache:
                occ=0;sky=0
                for q in G:
                    w=rot@q;h=tr.ray_cast(o,w,.30)
                    if h[0] is not None:occ+=1-h[3]/.30
                    if w.y<-.15:sky+=1 if tr.ray_cast(o,w,1.2)[0] is None else 0
                ao=1-occ/N;L=0
                for x,y,z in k.lamps:
                    d=Vector((x,y,z))-o;l=d.length;d/=l;nl=max(0,n.dot(d))*.85+.15*max(0,n.dot(d)*.5+.5);h=tr.ray_cast(o,d,l-.085);L+=nl*(1 if h[0] is None else .22)/(.30+l*l)
                cache[key]=(ao,sky/N,L)
            ao,sk,L=cache[key];col.data[li].color=tuple(min(1,c[i]*(ao*(.20,.17,.15)[i]+sk*(.75,.68,.70)[i]+L*(1.15,.86,.56)[i]*(.5+.5*ao))) for i in range(3))+(1,)
    me.color_attributes.active_color=col;me.color_attributes.render_color_index=0;o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);print('BUILT',name,sum(len(q)-2 for q in fs),'tris')
if __name__=='__main__':
    for n,f in(('vt0',pharmacy),('vt1',pastry),('vt2',bookshop),('vt3',tailor),('vt4',cafe),('vt5',grocer)):bake(n,f())
    bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_vertex_color='ACTIVE',export_yup=True,export_animations=False)
    # a picture of all six, as they will be seen
    M=bpy.data.materials.new('see');M.use_nodes=True;t=M.node_tree;e=t.nodes.new('ShaderNodeEmission');a=t.nodes.new('ShaderNodeVertexColor');a.layer_name='Col';t.links.new(a.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],t.nodes['Material Output'].inputs[0])
    for i in range(6):o=bpy.data.objects['vt%d'%i];o.location=((i%3)*1.7,0,-(i//3)*2.1);o.data.materials[0]=M
    s=bpy.context.scene;s.render.engine='BLENDER_EEVEE';ca=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',ca);s.collection.objects.link(co);s.camera=co;co.location=(1.9,-6.2,.1);co.rotation_euler=(pi/2,0,.03);ca.lens=40;s.render.resolution_x=1650;s.render.resolution_y=1350;s.view_settings.view_transform='Standard';s.render.filepath=OUT.replace('.glb','.png');bpy.ops.render.render(write_still=True)
