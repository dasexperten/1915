# Lisa: a large, evenly lit front portrait of every character, from the head of their own full figure drawing
import subprocess,sys,glob,os,shutil,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageChops
HOME=Path(os.environ.get('CODEX_HOME',Path.home()/'.codex'));HERE=Path(__file__).parent;OUT=HERE/'faces';OUT.mkdir(exist_ok=True)
P=("Generate exactly one image with your built-in image generation tool ($imagegen), square, highest quality, using the attached image as the identity reference. Do not write code to draw it and do not edit other files. Prompt: "
"The SAME person as in the attached reference: exactly the same face, age, skin, hair, facial hair, headwear and collar. Strict frontal passport style head portrait, perfectly level and symmetrical, face centred and filling most of the frame from the top of the headwear to the collar. Neutral expression, eyes open and looking straight into the lens, mouth CLOSED, lips together, no teeth. Photorealistic skin with pores, fine lines and individual hairs. Completely flat even shadowless light, no highlights, plain light grey background. No text.")
def one(n):
    if (OUT/(n+'.png')).exists():return n+' kept'
    i=Image.open(HERE/(n+'.png')).convert('RGB');d=ImageChops.difference(i,Image.new('RGB',i.size,i.getpixel((8,8)))).convert('L').point(lambda v:255 if v>38 else 0)
    b=d.crop((int(i.width*.3),0,int(i.width*.7),i.height)).getbbox();h=int((b[3]-b[1])*.21);c=i.width//2;y=max(0,b[1]-int(h*.06));w=OUT/('w_'+n);w.mkdir(exist_ok=True);r0=w/'ref.png';i.crop((c-h//2,y,c+h//2,y+h)).resize((1024,1024),Image.LANCZOS).save(r0)
    r=subprocess.run([shutil.which('codex'),'exec','--json','--skip-git-repo-check','-s','workspace-write','-C',str(w),'-i',str(r0),'--',P],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,timeout=560,text=True,encoding='utf8',errors='replace')
    m=re.search(r'"thread_id"\s*:\s*"([^"]+)"',r.stdout);f=sorted(glob.glob(str(HOME/'generated_images'/(m[1] if m else 'none')/'*.png')),key=os.path.getmtime);shutil.rmtree(w,ignore_errors=True)
    if not f:return n+' FAILED '+r.stdout[-300:]
    shutil.copy(f[-1],OUT/(n+'.png'));return n+' ok'
if __name__=='__main__':
    names=sys.argv[1:] or 'w_matron c_julian anahit w_seamstress m_poet m_priest yusuf levon polis polis2 polis3 polis4 jandarma jandarma2 jandarma3 komiser hafiye c_jurgen c_alfred w_student m_printer w_grandmother m_dervish m_coffee w_flowers m_simit m_fisher w_nurse w_lady w_widow w_greek w_carsaf w_sephardic m_waiter m_grocer m_hamal m_tram m_clerk m_levantine m_sailor'.split()
    with ThreadPoolExecutor(6) as ex:
        for r in ex.map(one,names):print(r,flush=True)
