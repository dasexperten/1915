# Soundtrack from Google Drive > SOUNDTRACKS, chosen by the Owner on 30 December 2026. Cut, levelled to -18 LUFS, packed one file a track: build/m_*.js
import subprocess,base64,glob,re,os
S='C:/Users/user/red-sunday-1915/src-assets/music/';B='C:/Users/user/red-sunday-1915/build/'
T={'menu':('giqor.mp3',0,82),'street':('1930s nostalgic mood.mp3',0,127),'fight':('Bamboo and Harpsichord.mp3',18,168),'stairs':('Ashura Sands*',0,121),'quay':('El Qara*',0,135),'end':('Crown of the Sun*',0,97)}
for k,(f,a,b) in T.items():
    p=glob.glob(S+f)[0];i=float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-ss',str(a),'-to',str(b),'-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True,encoding='utf8').stderr)[-1])
    d=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-to',str(b),'-i',p,'-map','0:a','-map_metadata','-1','-af',f'volume={-18-i}dB,afade=t=in:d=0.05,afade=t=out:st={b-a-1.5}:d=1.5','-ac','2','-ar','44100','-b:a','96k','-f','mp3','-'],capture_output=True,check=True).stdout
    open(B+f'm_{k}.js','w',newline='\n').write('export default "'+base64.b64encode(d).decode()+'"\n');print(k,os.path.basename(p)[:28],f'{i} LUFS',b-a,'s',round(len(d)*4/3/1e6,2),'MB')
