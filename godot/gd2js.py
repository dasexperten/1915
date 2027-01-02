# The moves, goods, favours and map signs written for the Windows and Mac game, as data for the browser game: python godot/gd2js.py -> build/moves.js
import re,os,json
here=os.path.dirname(os.path.abspath(__file__))
src=lambda f:open(f'{here}/{f}.gd',encoding='utf8').read()
def strip(t):   # comments outside quotes
    o=[]
    for l in t.split('\n'):
        q=0;r=''
        i=0
        while i<len(l):
            c=l[i]
            if c=='\\' and q: r+=l[i:i+2];i+=2;continue
            if c=='"': q^=1
            if c=='#' and not q: break
            r+=c;i+=1
        o.append(r)
    return '\n'.join(o)
def const(f,name):
    t=strip(src(f));m=re.search(r'const '+name+r' :?= ?',t);i=m.end();d=0;q=0;j=i
    while 1:
        c=t[j]
        if c=='\\' and q: j+=2;continue
        if c=='"': q^=1
        elif not q and c in '[{(': d+=1
        elif not q and c in ']})':
            d-=1
            if d==0: break
        j+=1
    s=t[i:j+1]
    parts=re.split(r'("(?:\\.|[^"\\])*")',s)
    for k in range(0,len(parts),2):
        p=parts[k];p=re.sub(r'Vector3\(([^)]*)\)',r'[\1]',p);p=re.sub(r'Color\($','',p);p=re.sub(r'^\)','',p) if k and parts[k-1].startswith('"') and k>=2 and re.search(r'Color\($',orig) else p
        orig=parts[k];p=re.sub(r'(?<![\d\w])\.(\d)',r'0.\1',p);p=re.sub(r',(\s*[\]}])',r'\1',p);parts[k]=p
    return json.loads(re.sub(r',(\s*[\]}])',r'\1',''.join(parts)))
D={'MV':const('melee','MV'),'STAND':const('melee','STAND'),'WAY':const('melee','WAY'),'GOODS':const('goods','ALL'),'SHOP':const('goods','SHOP'),'FAV':const('quests','ALL')}
t=strip(src('citymap'));D['SIGN']=const('citymap','SIGN')
D['PIN']={k:['#'+c,s,n,float(z)] for k,c,s,n,z in re.findall(r'"(\w+)": \[Color\("(\w+)"\), "(\w+)", "([^"]*)", ([\d.]+)\]',t)}
open(here+'/../build/moves.js','w',encoding='utf8',newline='\n').write('// made by godot/gd2js.py out of the Windows and Mac game: do not edit here\n'+''.join(f'export const {k}={json.dumps(v,ensure_ascii=False,separators=(",",":"))};\n' for k,v in D.items()))
print({k:len(v) for k,v in D.items()})
