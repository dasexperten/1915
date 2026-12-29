# Lisa: company characters recast for 1915. The face comes from the character's own portrait.
import subprocess,glob,os,shutil,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
src=open('draw.py',encoding='utf8').read();BASE=re.search(r'BASE=\((.*?)\)\nC=',src,re.S)[1];BASE=eval('('+BASE+')').replace("An original invented face that does not resemble any real or famous person. ","Keep exactly the face, hair colour, beard, skin and age of the man in the attached reference image; take ONLY his identity from it, not his modern clothes or background. ")
R='C:/Users/user/AppData/Local/Temp/claude/s/797690590158/scratchpad/men/';HOME=Path(os.environ.get('CODEX_HOME',Path.home()/'.codex'))
C={'c_julian':('JulianFarah.png',"An Armenian physician in Constantinople in 1915. Dark brown wool three piece suit slightly worn, white shirt with a stiff turn down collar, dark green silk tie, watch chain, stethoscope cord showing from a pocket, black leather shoes, bare head."),
'c_jurgen':('JurgenWitt.png',"A German railway engineer working in Constantinople in 1915. Sand coloured heavy cotton Norfolk jacket with belt and pockets, white shirt and brown knitted tie, matching breeches, laced knee high brown leather boots, bare head."),
'c_alfred':('Alfred.png',"A lawyer of the American embassy in Constantinople in 1915. Charcoal morning coat, grey waistcoat, white shirt with a wing collar, burgundy silk tie with a pearl pin, striped grey trousers, polished black shoes, bare head.")}
def one(n):
    f,d=C[n];w=Path('w_'+n).resolve();w.mkdir(exist_ok=True)
    t="Generate exactly one image with your built-in image generation tool ($imagegen), aspect ratio 2:3 portrait, highest quality, using the attached image as the identity reference. Do not write code to draw it and do not edit other files. Prompt: "+BASE.format(d)
    r=subprocess.run([shutil.which('codex'),'exec','--json','--skip-git-repo-check','-s','workspace-write','-C',str(w),'-i',R+f,'--',t],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,timeout=560,text=True,encoding='utf8',errors='replace')
    m=re.search(r'"thread_id"\s*:\s*"([^"]+)"',r.stdout);g=sorted(glob.glob(str(HOME/'generated_images'/(m[1] if m else 'none')/'*.png')),key=os.path.getmtime)
    if not g:return n+' FAILED '+r.stdout[-500:]
    shutil.copy(g[-1],n+'.png');shutil.rmtree(w,ignore_errors=True);return n+' ok'
with ThreadPoolExecutor(3) as ex:
    for r in ex.map(one,C):print(r,flush=True)
