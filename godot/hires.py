# The people's clothes in full sharpness: the browser game carries them small, the originals (releases originals-1 and originals-2) have four times as many points.
#   python godot/hires.py <folder with the unpacked originals>   -> godot/assets/ch_<name>_d/_n/_r.jpg
import sys,os,io,json,struct,glob
import numpy as np
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__))
def read(f):
    b=open(f,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);o=28+l
    def im(i):
        v=j['bufferViews'][j['images'][i]['bufferView']];s=o+v.get('byteOffset',0);return Image.open(io.BytesIO(b[s:s+v['byteLength']])).convert('RGB')
    return j,im
src={os.path.basename(f)[:-4]:f for f in sorted(glob.glob(sys.argv[1]+'/**/*.glb',recursive=True),key=os.path.getsize)}
done=0
for g in sorted(glob.glob(here+'/assets/*.glb')):
    n=os.path.basename(g)[:-4]
    if n not in src: continue
    a,ia=read(g);b,ib=read(src[n])
    try: ma=a['materials'][0];mb=b['materials'][0];t=lambda j,x:j['textures'][x['index']]['source'];pb=mb['pbrMetallicRoughness'];d=ib(t(b,pb['baseColorTexture']))
    except Exception as e: print(n,'skipped',repr(e)[:80]);continue
    old=ia(t(a,ma['pbrMetallicRoughness']['baseColorTexture'])).resize((256,256));e=np.abs(np.array(old,float)-np.array(d.resize((256,256)),float)).mean()
    if e>20 or d.size[0]<=1024: print(n,'other layout or not larger',d.size,round(e,1));continue
    S=min(d.size[0],2048)
    for k,im,q in(('d',d,90),('n',ib(t(b,mb['normalTexture'])),88),('r',ib(t(b,pb['metallicRoughnessTexture'])),85) if 'metallicRoughnessTexture' in pb else ('r',None,0)):
        if im: im.resize((S,S) if k!='r' else (1024,1024),Image.LANCZOS).save(f'{here}/assets/ch_{n}_{k}.jpg',quality=q,subsampling=0 if k=='n' else 1)
    done+=1
print('people',done,round(sum(os.path.getsize(f) for f in glob.glob(here+'/assets/ch_*.jpg'))/1e6),'MB')
# the weave of the cloth seen from near: linen and wool of Poly Haven (godot/fetch.py)
for n,o in(('rough_linen','linen'),('poly_wool_herringbone','wool')):
    p=f'{here}/ph/tex/{n}'
    if os.path.exists(p+'_d.jpg') and not os.path.exists(f'{here}/assets/weave_{o}_d.jpg'):
        a=np.array(Image.open(p+'_d.jpg').convert('L'),float);Image.fromarray(np.clip(a/a.mean()*128,0,255).astype('uint8')).save(f'{here}/assets/weave_{o}_d.jpg',quality=90);Image.open(p+'_n.jpg').save(f'{here}/assets/weave_{o}_n.jpg',quality=92)
