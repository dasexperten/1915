# Levon's back was drawn too round between the shoulder blades: flatter there, in the browser figure and in the Windows and Mac one.   python blender/back.py build/c_levon.js godot/assets/levon.glb
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from glbskin import *
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
for f in sys.argv[1:]:
    g=Glb(f)
    if g.j['asset'].get('extras',{}).get('back'): print(f,'done before');continue
    k=g.skin();N=k['names'];P=k['P'];M=np.linalg.inv(k['ibm']);y=lambda b:M[N.index(b)][1,3];z0=M[N.index('Spine01')][2,3]-.045;arm=(k['W']*np.isin(k['J'],[i for i,n in enumerate(N) if re.search('Arm|Hand',n)])).sum(1)
    w=ss(y('Spine02')-.10,y('Spine01')+.02,P[:,1])*(1-ss(y('neck')+.01,y('neck')+.10,P[:,1]))*(1-ss(.35,.8,arm));d=np.minimum(0,P[:,2]-z0);n=P.copy();n[:,2]-=d*w*.30;a=k['A'];print(f,'flatter by up to',round(float((n-P)[:,2].max()),3));g.put(a['POSITION'],n);g.j['asset'].setdefault('extras',{})['back']=1;g.save()
