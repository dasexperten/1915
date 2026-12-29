# Even out the recorded lines and pack them for the browser
import base64,glob,os,subprocess,tempfile
os.chdir('C:/Users/user/red-sunday-1915');V={};d=tempfile.mkdtemp()
for f in sorted(glob.glob('art/voice/*.mp3')):
    n=os.path.basename(f)[:-4];o=f'{d}/{n}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-i',f,'-af','silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-17:TP=-1.5','-ac','1','-ar','44100','-b:a','64k',o],check=True);V[n]=base64.b64encode(open(o,'rb').read()).decode();os.remove(o)
os.rmdir(d);open('build/voice.js','w').write('export default {'+','.join(f'{k}:"{v}"' for k,v in V.items())+'};\n');print(len(V),'lines',os.path.getsize('build/voice.js')>>10,'KB')
