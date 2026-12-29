import sys,glob
from PIL import Image
f=sorted(glob.glob('test/tmp/*_fit.jpg'));f=f[int(sys.argv[1]):int(sys.argv[1])+8];W=Image.new('RGB',(2000,1000))
for i,p in enumerate(f):
    n=p[:-8];q=lambda x:Image.open(x).convert('RGB').resize((500,500)).crop((125,60,375,440)).resize((250,380))
    W.paste(q(n+'.png'),(i%4*500,i//4*500));W.paste(q(p),(i%4*500+250,i//4*500))
W.save('test/tmp/_f.jpg')
