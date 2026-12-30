# ElevenLabs recordings -> trimmed, levelled, packed into build/sfx.js.   python sfx.py fetch <status.json...> | python sfx.py pack
import sys,json,os,subprocess,base64,urllib.request,numpy as np
S='C:/Users/user/red-sunday-1915/src-assets/sfx/';B='C:/Users/user/red-sunday-1915/build/sfx.js'
K={'Busy old market':'L_crowd','Small harbor':'L_sea','Quiet narrow':'L_night','Rowing a wooden':'L_row','Single footstep':'step','Man running':'run','Single old revolver':'pistol','Single bolt-action':'rifle','Single bullet hitting':'stone','Single bullet whizzing':'whiz','Reloading an old':'reload','Bolt-action rifle reload':'bolt','Empty revolver':'dry','Old metal police':'whistle','Three urgent':'knock','Heavy old wooden street':'door','Single deep church':'bell','Young man short':'hurt','Grown man':'die','Heavy body':'fall','Cavalry sabre':'sabre','Street crowd panicking':'panic','Small flock':'wings','Pigeons cooing':'coo','Few seagulls':'gull','Antique tram':'tram','Horse and wooden':'cart','Picking up a stack':'books','Old steam ferry':'horn','Small stone street':'L_spring','Small wood fire':'L_fire','Antique electric tram':'L_tram','Old hand-cranked':'L_organ','Horse snorting':'snort','Single horse hoof':'hoof','Small brass':'brass','Heavy rifle with':'drop','Startled street':'cat','Quick body':'cloth','Bullet hitting a':'sign','Small fish':'splash','Short electric':'spark','Woman short cry':'cryw','Wounded woman':'moanw','Wounded man':'moanm'}
def dec(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').copy()
def env(a,n=441):m=len(a)//n;return np.sqrt((a[:m*n].reshape(m,n)**2).mean(1))
if sys.argv[1]=='fetch':
    man=json.load(open(S+'manifest.json')) if os.path.exists(S+'manifest.json') else {};c={}
    for p in sys.argv[2:]:
        for g in json.load(open(p,encoding='utf8'))['generations']:
            assert g['status']=='completed',g['id']
            if g['id'] in man.values():continue
            k=next(v for q,v in K.items() if g['prompt'].startswith(q));c[k]=c.get(k,0)+1;n=f'{k}{c[k]}';man[n]=g['id'];open(S+n+'.mp3','wb').write(urllib.request.urlopen(g['content_url']).read())
    json.dump(man,open(S+'manifest.json','w'),indent=1);print(len(man),c)
elif sys.argv[1]=='look':
    for n in sorted(json.load(open(S+'manifest.json'))):
        a=dec(S+n+'.mp3');e=env(a);p=np.abs(a).max();pk=int(e.argmax());on=int((e>e.max()*.08).argmax());f=np.abs(np.fft.rfft(a));fr=np.fft.rfftfreq(len(a),1/44100);cen=(f*fr).sum()/f.sum()
        r=e>e.max()*.35;att=int(((r[1:]&~r[:-1])).sum());print(f'{n:9s} {len(a)/44100:5.2f}s peak {p:.2f} rms {20*np.log10(e.mean()+1e-6):4.0f} onset {on*10:4d}ms loudest {pk*10:5d}ms hits {att} centre {cen:5.0f}Hz tail {20*np.log10(e[-5:].mean()/e.max()+1e-6):4.0f}')
elif sys.argv[1]=='pack':
    import tempfile;SR=44100;out={};info=[]
    def st(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True,check=True).stdout,'<f4').reshape(-1,2).copy()
    def enc(a,br):
        ch=1 if a.ndim==1 else 2;return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ac',str(ch),'-ar','44100','-i','-','-b:a',br,'-f','mp3','-'],input=np.clip(a,-1,1).astype('<f4').tobytes(),capture_output=True,check=True).stdout
    def put(k,a,lv,fo=.03,keep=None):
        e=env(a);on=max(0,int((e>e.max()*.06).argmax())*441-int(.004*SR));a=a[on:];e=env(a);m=np.nonzero(e>e.max()*.006)[0];a=a[:min(len(a),(m[-1]+3)*441)]
        if keep:a=a[:int(keep*SR)]
        a=a-a.mean();a=a*lv/np.abs(a).max();n=min(len(a)//2,int(fo*SR));a[-n:]*=np.linspace(1,0,n)**1.5;a[:44]*=np.linspace(0,1,44)
        out.setdefault(k,[]).append(base64.b64encode(enc(a,'96k')).decode());info.append((k,round(len(a)/SR,2)))
    for n in('pistol2','pistol3','pistol4','pistol1'):put('pistol',dec(S+n+'.mp3'),.95,.3)
    for n in('rifle1','rifle2','rifle3'):put('rifle',dec(S+n+'.mp3'),.95,.4)
    LV=dict(stone=.8,whiz=.7,reload=.6,bolt=.7,whistle=.6,knock=.9,door=.7,bell=.8,hurt=.8,die=.7,fall=.8,sabre=.7,panic=.8,wings=.7,coo=.5,gull=.6,tram=.7,cart=.7,books=.7,horn=.7,snort=.7,hoof=.8,brass=.4,drop=.7,cat=.6,cloth=.5,sign=.7,splash=.6,spark=.45,cryw=.75,moanw=.5,moanm=.5)
    for k,v in LV.items():
        i=1
        while os.path.exists(f'{S}{k}{i}.mp3'):
            if f'{k}{i}' in('cloth3','moanm2','moanw1'):break   # mostly hiss
            put(k,dec(f'{S}{k}{i}.mp3'),v,.12);i+=1
    # single steps: four recorded alone, the rest cut from the running takes
    for i in(1,2,4):put('step',dec(f'{S}step{i}.mp3'),.8,.05,.3)
    for r in('run1','run2'):
        a=dec(S+r+'.mp3');e=env(a);last=-99
        for i in range(2,len(e)-20):
            if e[i]>e.max()*.3 and e[i]==e[max(0,i-9):i+10].max() and i-last>18:
                last=i;put('run',a[max(0,i-3)*441:(i+17)*441],.8,.05)
    a=dec(S+'bolt1.mp3');e=env(a);p=int(e.argmax());put('dry',a[max(0,p-3)*441:(p+9)*441],.45,.04)
    # loops: tail folded into the head, then a little of the head again, so the loop points sit inside the file
    for k,f in dict(L_crowd='L_crowd2',L_night='L_night2',L_sea='L_sea1',L_row='L_row1',L_spring='L_spring1',L_fire='L_fire1',L_tram='L_tram1',L_organ=os.environ.get('ORGAN','L_organ1')).items():
        a=st(S+f+'.mp3');x=SR;h=a[:x].copy();t=a[-x:];w=np.linspace(0,1,x)[:,None];a=a[:-x].copy();a[:x]=h*np.sqrt(w)+t*np.sqrt(1-w);a*=.11/np.sqrt((a**2).mean()) if k not in('L_row','L_fire') else .6/np.abs(a).max();a=np.tanh(a*1.0);a=np.concatenate([a,a[:SR//2]])
        out[k]=[base64.b64encode(enc(a,'112k')).decode()];info.append((k,len(a)/SR))
    open(B,'w',newline='\n').write('export default '+json.dumps(out)+'\n');import collections;c=collections.Counter(k for k,_ in info);print(dict(c),round(os.path.getsize(B)/1e6,2),'MB');print(info)
