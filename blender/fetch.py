# CC0 photographic surfaces, skies and props from Poly Haven
import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
H={'User-Agent':'Mozilla/5.0'}
get=lambda u:urllib.request.urlopen(urllib.request.Request(u,headers=H),timeout=90).read()
TEX="plastered_wall white_rough_plaster grey_plaster_02 red_plaster_weathered yellow_stone_wall rough_block_wall weathered_plank_siding weathered_brown_planks weathered_planks clay_roof_tiles_02 cobblestone_floor_08 cobblestone_05 pavement_02 rough_linen castle_brick_07".split()
SKY="belfast_sunset_puresky industrial_sunset_02_puresky qwantani_dusk_2_puresky evening_road_01_puresky".split()
MOD="wine_barrel_01 wooden_crate_01 wooden_crate_02 street_lamp_01 street_lamp_02 wicker_basket_01 wicker_basket_02 potted_plant_01 potted_plant_02 tree_small_02 shrub_01 shrub_03 bolt_action_rifle_7_62 painted_wooden_bench wooden_bucket_01 wooden_lantern_01 periwinkle_plant planter_pot_clay".split()
jobs=[]
for n in TEX:
    f=json.loads(get('https://api.polyhaven.com/files/'+n))
    for k,o in(('Diffuse','d'),('nor_gl','n'),('arm','a')):
        if k in f:jobs.append((f[k]['1k']['jpg']['url'],f'tex/{n}_{o}.jpg'))
        else:print('no',k,n)
for n in SKY:
    f=json.loads(get('https://api.polyhaven.com/files/'+n));jobs.append((f['hdri']['1k']['hdr']['url'],f'sky/{n}.hdr'))
    if 'tonemapped' in f:jobs.append((f['tonemapped']['url'],f'sky/{n}.jpg'))
for n in MOD:
    f=json.loads(get('https://api.polyhaven.com/files/'+n))['gltf']['1k']['gltf'];jobs.append((f['url'],f'props/{n}/{n}.gltf'))
    for p,q in f['include'].items():jobs.append((q['url'],f'props/{n}/{p}'))
def dl(j):
    u,p=j;os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p):
        try:open(p,'wb').write(get(u))
        except Exception as e:return f'FAIL {p} {e}'
with ThreadPoolExecutor(10) as x:print([r for r in x.map(dl,jobs) if r],len(jobs))
for n in MOD:
    g=json.load(open(f'props/{n}/{n}.gltf'));print(n,sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives']),'tris')
