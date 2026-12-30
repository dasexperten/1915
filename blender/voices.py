# Even out the recorded lines and pack them for the browser: the story in voice.js, shouts and street talk in talk.js
import base64,glob,os,subprocess,tempfile
os.chdir('C:/Users/user/red-sunday-1915');V={};d=tempfile.mkdtemp()
for f in sorted(glob.glob('art/voice/*.mp3')):
    n=os.path.basename(f)[:-4];o=f'{d}/{n}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-17:TP=-1.5','-ac','1','-ar','44100','-b:a','64k',o],check=True);V[n]=base64.b64encode(open(o,'rb').read()).decode();os.remove(o)
os.rmdir(d);import re
isT=lambda k:k.startswith('k_') or re.fullmatch(r'(s\d|h[wm]|L|[xy][mf]|i[mf]|t_\w+?)_\d+',k)
for f,W in(('voice',{k:v for k,v in V.items() if not isT(k)}),('talk',{k:v for k,v in V.items() if isT(k)})):
    open(f'build/{f}.js','w').write('export default {'+','.join(f'"{k}":"{v}"' for k,v in W.items())+'};\n');print(f,len(W),'lines',os.path.getsize(f'build/{f}.js')>>10,'KB')
