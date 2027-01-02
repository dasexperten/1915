# The map on Tab: the real city of the game photographed from above in 35 pieces (godot/tiles.json), laid together, toned like old parchment, with the names of the quarters.
#   SHOTS=<folder> SIZE=1920x1080 LIMIT=250 ./play.sh shots=tiles.json ; python citymap.py <folder>     -> godot/map.jpg
import sys,os,json,math
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
here=os.path.dirname(os.path.abspath(__file__));src=sys.argv[1]
P=6;X0,X1,Z0,Z1=-203,300,-470,2
W=(X1-X0)*P;H=(Z1-Z0)*P
o=Image.new('RGB',(W,H),(60,50,45))
for iz in range(7):
    for ix in range(5):
        m=Image.open(f'{src}/tile_{iz}_{ix}.png').convert('RGB');m=m.resize((round(76*m.width/m.height*P),76*P),Image.LANCZOS);cx=-144+ix*118;cz=-34-iz*72;w,h=59*P+3,36*P+3
        o.paste(m.crop((m.width//2-w,m.height//2-h,m.width//2+w,m.height//2+h)),(round((cx-X0)*P)-w,round((cz-Z0)*P)-h))
px=lambda x:(x-X0)*P
pz=lambda z:(z-Z0)*P
a=np.asarray(o,float)/255;L=a@np.array([.35,.5,.15])
blur=lambda b,r:np.asarray(Image.fromarray((np.clip(b,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r)),float)/255
L=L/(blur(L,170)+.10)*.52                       # the light of the evening changes from piece to piece: level it
L=np.clip((L-.5)*1.25+.56,0,1);L=np.clip(L+(L-blur(L,2.2))*.9,0,1)
d=json.load(open(here+'/assets/game.json'))
M=Image.new('L',(W,H),0);D=ImageDraw.Draw(M)
for l in d['lanes']:
    if l['x0']<400: D.rectangle([px(l['x0']),pz(l['z0']),px(l['x1']),pz(l['z1'])],fill=150 if l.get('low') else 255)
road=np.asarray(M.filter(ImageFilter.GaussianBlur(3)),float)/255
ink=np.array([.17,.115,.07]);pap=np.array([.97,.86,.68]);L=L[...,None]
c=ink*(1-L)+pap*L
c=c*(1-.50*road[...,None])+np.array([.20,.15,.11])*.50*road[...,None]
rng=np.random.default_rng(4);n=sum(np.asarray(Image.fromarray((rng.random((max(2,H//s),max(2,W//s)))*255).astype('uint8')).resize((W,H),Image.BICUBIC),float)/255*k for s,k in((400,.5),(120,.3),(30,.14),(3,.06)))[...,None]
c*=.90+.34*n
sea=pz(-397);Y,X=np.mgrid[0:H,0:W]
wave=7*np.sin(X/61)+4*np.sin(X/23+1)
b=a[...,2]-a[...,0];wet=(Y<sea+2)&(b>.10)
wet=np.asarray(Image.fromarray((wet*255).astype('uint8')).filter(ImageFilter.MedianFilter(7)).filter(ImageFilter.GaussianBlur(1.6)),float)/255
deep=np.clip((sea-Y)/420,0,1)[...,None];teal=np.array([.155,.235,.225])*(1-deep)+np.array([.075,.135,.145])*deep;teal=teal*(.86+.3*n)
c=c*(1-wet[...,None])+teal*wet[...,None]
shore=np.clip(1-np.abs(Y-sea-3)/5,0,1)[...,None];c=c*(1-.75*shore)+np.array([.12,.09,.06])*.75*shore
e=np.minimum(np.minimum(X,W-X),np.minimum(Y,H-Y))+wave+28*(n[...,0]-.5);edge=np.clip((e-8)/150,0,1)[...,None]**.8   # the sheet fades at its edges
c=c*edge+np.array([.115,.085,.06])*(1-edge)
im=Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).convert('RGBA')
T=Image.new('RGBA',(W,H),(0,0,0,0))
def word(t,x,z,size,bend=0.,turn=0.,font='Federo-Regular',gap=.30,col=(24,16,10,205)):
    f=ImageFont.truetype(f'{here}/fonts/{font}.ttf',size);ws=[f.getlength(q)+size*gap for q in t];tot=sum(ws);s=-tot/2
    for q,w in zip(t,ws):
        u=(s+w/2)/tot;s+=w;ax=u*tot;ay=-bend*size*(1-4*u*u);ang=math.degrees(math.atan(bend*size*8*u/tot));r=math.radians(turn)
        g=Image.new('RGBA',(size*3,size*3),(0,0,0,0));G=ImageDraw.Draw(g);G.text((size*1.5,size*1.5),q,font=f,fill=col,anchor='mm',stroke_width=max(1,size//28),stroke_fill=(226,200,158,120))
        g=g.rotate(-ang-turn,Image.BICUBIC);T.alpha_composite(g,(max(0,int(px(x)+ax*math.cos(r)-ay*math.sin(r)-size*1.5)),max(0,int(pz(z)+ax*math.sin(r)+ay*math.cos(r)-size*1.5))))
A='NotoSerifArmenian'
for t,h,x,z,s,b,r in (('Pera','Բերա',8,-52,150,.5,0),('Galata','Ղալաթիա',-112,-292,170,.6,-6),('Kasimpasha','Գասըմփաշա',178,-292,150,.6,5),('Cihangir','Ճիհանգիր',-118,-118,135,.6,0),('Tepebashi','Թեփեբաշի',196,-102,140,.6,0),('Golden Horn','Ոսկեղջյուր',170,-438,120,.35,0)):
    col=(214,206,176,215) if z<-400 else (24,16,10,210)
    if z<-400: word(t,x,z,s,b,r,col=col);word(h,x,z+17,s//2-6,b,r,A,.12,col)
    else: word(t,x,z,s,b,r);word(h,x,z+19,s//2-6,b,r,A,.12)
im.alpha_composite(T);im.convert('RGB').save(here+'/map.jpg',quality=88);print(W,H,os.path.getsize(here+'/map.jpg')//1024,'KB')
