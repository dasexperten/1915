# Police shouts and cries of the wounded: each voice was recorded in one go, cut here at the pauses. python shouts.py <status.json>  then blender/voices.py
import sys,json,subprocess,urllib.request,os,numpy as np
D='src-assets/shouts/';os.makedirs(D,exist_ok=True);R=44100
# the first words of a take -> the name of its pieces
WHO={'Gâvur! [':'s0','Pis gâvur':'s1','Gâvur köpek':'s2','Seni gidi':'s3','Օգնեցե՛ք։ [long pause] Աստ':'hw','Օգնեցե՛ք։ [long pause] Վիր':'hm','Բարև ձեզ։ [long pause] Ոստ':'L','Selâmün aleyküm! [':'xm','Aleyküm selâm! [':'ym','Selâmün aleyküm, komşum':'xf','Aleyküm selâm, canım':'yf','Ermeni! Burada Ermeni var! [long pause] Polis! Erm':'im','Ermeni! Burada Ermeni var! [long pause] Polis! Bur':'if',
 'Բարև, զավակս':'t_w_grandmother','Աստված քեզ հետ':'t_w_widow','Լևոն, դո՞ւ':'t_w_student','Բարև, Լևոն։ [long pause] Հենց':'t_w_seamstress','Բարև, տղաս':'t_w_matron','Բարև, երիտ':'t_m_poet','Բարև, Լևոն։ [long pause] Դպր':'t_anahit','Լևո՛ն, ո՞ղջ':'t_m_printer','Բարև, եղբայր':'t_m_simit','Բարով եկար':'t_m_coffee','Բարև, պարոն':'t_m_tram','Բարև, տղա։':'t_m_fisher','Բարև։ Վիրա':'t_w_nurse','Բարև, սիրուն':'t_w_flowers','Բարև ձեզ, պարոն':'t_m_waiter','Բարև, բարեկամս':'t_c_jurgen','Բարի երեկո':'t_c_alfred',
 'Selam, delikanlı':'t_w_greek','Selam, evladım':'t_w_sephardic','İyi akşamlar. [long pause] Otel':'t_m_levantine','İyi akşamlar. [long pause] Adam':'t_w_lady','Aleyküm selâm, evladım':'t_w_carsaf','Aleyküm selâm, kardeş':'t_m_hamal','Aleyküm selâm, buyur':'t_m_grocer','Selam. [long pause] Sen':'t_m_clerk','Selam, selam! [long pause] Kara':'t_m_sailor','Aleyküm selâm, can.':'t_m_dervish'}
def cut(a,n):
    m=len(a)//441;e=np.sqrt((a[:m*441].reshape(m,441)**2).mean(1));on=e>max(e.max()*.03,.004);seg=[];s=None;gap=0
    for i,v in enumerate(on):
        if v:
            if s is None:s=i
            gap=0;last=i
        elif s is not None:
            gap+=1
            if gap>12:seg.append([s,last]);s=None
    if s is not None:seg.append([s,last])
    J=0
    while len(seg)>n:                                   # join across the shortest pauses until one piece a line is left
        g=[seg[i+1][0]-seg[i][1] for i in range(len(seg)-1)];i=int(np.argmin(g));J=max(J,g[i]);seg[i:i+2]=[[seg[i][0],seg[i+1][1]]]
    return seg,J
if __name__=='__main__':
    for g in json.load(open(sys.argv[1],encoding='utf8'))['generations']:
        import re
        p=re.sub(r'^(\[(?!long)[^\]]*\] )+','',g['prompt']);k=next((v for q,v in WHO.items() if p.startswith(q)),None)
        if not k:continue
        n={'L':9,'xm':8,'ym':8,'s0':14,'s1':14,'s2':14,'s3':14}.get(k,p.count('[long pause]')+1);k=(k,n)   # long texts come back shortened
        assert g['status']=='completed',p[:50]
        open(D+k[0]+'.mp3','wb').write(urllib.request.urlopen(g['content_url']).read())
        a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',D+k[0]+'.mp3','-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout,'<f4');seg,J=cut(a,n);gaps=[round((seg[i+1][0]-seg[i][1])/100,2) for i in range(len(seg)-1)]
        print(k[0].ljust(16),len(seg),'of',n,'shortest pause',min(gaps),'longest joined',J/100,'' if len(seg)==n and min(gaps)>J/100+.1 else '  <-- LOOK',[round((b-s)/100,1) for s,b in seg])
        for i,(s,b) in enumerate(seg):
            x=a[max(0,s-4)*441:(b+8)*441];subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-b:a','128k',f'art/voice/{k[0]}_{i}.mp3'],input=x.tobytes(),check=True)
