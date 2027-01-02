# After fetch.py, hires.py and blender/ph_weapons.py: what the gunsmith's room does not use stays out of the game files.
import re,os
os.chdir(os.path.dirname(os.path.abspath(__file__)));g=open('goods.gd',encoding='utf8').read()
used=set(re.findall(r'put\.call\("([^"]+)"',g))|{'wooden_stool_01'};tex=set(re.findall(r'_tex\("([^"]+)"',g))
if os.path.exists('ph/.gdignore'): os.remove('ph/.gdignore')
for d in os.listdir('ph'):
    if d!='tex' and d not in used: open(f'ph/{d}/.gdignore','w').close()
for f in os.listdir('ph/tex'):
    if not any(f.startswith(t+'_') for t in tex): os.remove('ph/tex/'+f)
