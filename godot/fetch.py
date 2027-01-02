# Free photo-scanned things and materials (Poly Haven, CC0: free for any use, no credit needed) for the Windows and Mac version.
#   python godot/fetch.py        -> godot/ph/<name>/...   (not kept in git, only this list is)
import json,os,sys,urllib.request
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'ph')
MODELS={'2k':['wooden_handle_saber','ornate_medieval_dagger','antique_estoc','bolt_action_rifle_7_62'],
 '1k':['bench_vice_01','vintage_oil_lamp','vintage_cabinet_01','GothicCabinet_01','wooden_display_shelves_01','vintage_grandfather_clock_01','CashRegister_01','ammo_box','old_military_crate','cross_pein_hammer','hand_plane_no4','vintage_hand_drill','screwdrivers_02','small_oil_can_01','WoodenTable_01','wooden_stool_01','book_encyclopedia_set_01','fancy_picture_frame_01','brass_candleholders','bull_head','pocket_watch','ornate_mirror_01','dining_chair_02','Ottoman_01','wooden_crate_01','vintage_telephone_wall_clock']}
TEX={'2k':['cobblestone_floor_04','cobblestone_large_01','plastered_wall_04','plastered_stone_wall','medieval_blocks_02','large_sandstone_blocks','clay_roof_tiles_02','dark_wood','weathered_planks','old_wood_floor','pavement_05'],
 '1k':['dark_paneled_wood','brown_leather','rough_linen','poly_wool_herringbone','herringbone_parquet','fabric_leather_02','floral_jacquard','caban']}
H={'User-Agent':'Mozilla/5.0'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=120).read()
def save(u,p):
    if os.path.exists(p): return 0
    os.makedirs(os.path.dirname(p),exist_ok=True);b=get(u);open(p,'wb').write(b);return len(b)
jobs=[];miss=[]
def plan(a):
    kind,res,n=a
    try: f=json.loads(get('https://api.polyhaven.com/files/'+n))
    except Exception as e: miss.append((n,str(e)));return
    if kind=='m':
        g=f['gltf'][res]['gltf'];jobs.append((g['url'],f'{out}/{n}/{n}.gltf'))
        for k,v in g['include'].items(): jobs.append((v['url'],f'{out}/{n}/{k}'))
    else:
        for want,keys in {'d':['Diffuse','diffuse'],'n':['nor_gl'],'a':['arm','ARM']}.items():
            for k in keys:
                if k in f: jobs.append((f[k][res]['jpg']['url'],f'{out}/tex/{n}_{want}.jpg'));break
            else: miss.append((n,want))
with ThreadPoolExecutor(8) as p: list(p.map(plan,[('m',r,n) for r,L in MODELS.items() for n in L]+[('t',r,n) for r,L in TEX.items() for n in L]))
with ThreadPoolExecutor(8) as p: size=sum(p.map(lambda j:save(*j),jobs))
print(len(jobs),'files',round(size/1e6),'MB new; missing',miss)
