# Lisa: story pictures, rooms behind the windows, shop windows and wall posters. Drawn with Codex image generation.
import subprocess,sys,glob,os,shutil,re
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
HOME=Path(os.environ.get('CODEX_HOME',Path.home()/'.codex'));OUT=Path(__file__).parent/'scenes';OUT.mkdir(exist_ok=True)
FILM="Photorealistic cinematic film still, 35 mm, natural light, rich deep shadows, real materials and period accurate detail, nobody resembles a real or famous person, no text, no watermark. Landscape 16:9. "
LEVON="Levon, a lean young Armenian man of 19 with dark wavy hair under a dark grey flat cap, off white collarless shirt with rolled sleeves, brown wool waistcoat, leather satchel strap across the chest"
FLAT="Photographed perfectly straight on, orthographic front view, the picture fills the frame edge to edge, no window frame, no people, no readable text, no watermark. "
C={
's_press':FILM+"Constantinople, April 1915, dusk. Inside a small Armenian printing house: wooden type cases, an iron hand press, sheets hung to dry, one oil lamp. "+LEVON+", stands frozen beside the press and looks at the door; blue evening light and the shadow of men in fezzes fall through the frosted glass.",
's_church':FILM+"Constantinople, April 1915, golden evening. The quiet stone courtyard of an Armenian church with tall columns and plane trees; an old Armenian priest in black with a pointed hood hands a stack of large leather bound registers to "+LEVON+". Long warm light, dust in the air.",
's_tower':FILM+"Constantinople, April 1915, late sunset. The Galata Tower, a massive round medieval stone tower with NO conical roof, a flat top with low lantern storeys and a flagpole, above a cobbled square. Ottoman policemen in dark navy tunics and red fezzes with lanterns spread across the square; in the near foreground, from behind, "+LEVON+" hides against a wall.",
's_stairs':FILM+"Constantinople, April 1915, blue dusk. A steep stepped lane between dark timber Ottoman houses with overhanging bay windows, warm lamplight in the lattices, laundry across the lane, the Golden Horn and minarets far below. "+LEVON+" runs down the steps away from the camera with a bundle of books.",
's_quay':FILM+"Constantinople, April 1915, night. The Galata quay on the Golden Horn: moored rowing boats, crates and barrels, a gas lamp, wet stones, the silhouettes of great mosques across the water under a gibbous moon. An old boatman with a white short beard waits in a long wooden rowing boat with a small lantern.",
's_end':FILM+"Dawn over the Bosphorus, 1915. A small wooden rowing boat far out on calm silver water with an old boatman and "+LEVON+" sitting with books in his lap, looking back at the misty skyline of Constantinople. Quiet, mournful, much empty sky.",
's_menu':FILM+"Constantinople, April 1915, golden hour, looking down a long cobbled street in Pera with grand stone apartment houses, iron balconies, red awnings, gas lamps and a red electric tram, the Galata Tower without a conical roof at the end in the haze. "+LEVON+" stands at the RIGHT third of the picture, three quarter view from behind, looking over his shoulder. The left half of the picture is calm and darker.",
'room1':FLAT+"Square. A lamplit Armenian merchant's living room of 1915 seen from outside through a window: oil lamp on a table, patterned wallpaper, a framed picture, lace, a carpet on the wall, warm amber light, dark corners.",
'room2':FLAT+"Square. A lamplit study of 1915 seen from outside through a window: bookshelves, a green shaded lamp, a wall clock, papers, warm amber light, dark corners.",
'room3':FLAT+"Square. A lamplit Ottoman wooden house room of 1915: low divan with cushions, copper tray, brass hanging lamp, wooden ceiling, warm amber light, dark corners.",
'room4':FLAT+"Square. A lamplit kitchen of 1915 in Constantinople: copper pans on the wall, a stove with a glow, shelves with blue and white plates, strings of peppers, warm amber light, dark corners.",
'shop1':FLAT+"Landscape 3:2. The lit display of a pharmacy shop window in 1915: rows of glass apothecary jars, two tall coloured carboys in green and red, brass scales, dark wood shelves.",
'shop2':FLAT+"Landscape 3:2. The lit display of a patisserie shop window in 1915: cakes on glass stands, pyramids of baklava, sugared almonds in jars, white lace paper, brass rail.",
'shop3':FLAT+"Landscape 3:2. The lit display of a bookshop window in 1915: stacked old leather and cloth bound books, a globe, prints on a string, dark wood shelves.",
'shop4':FLAT+"Landscape 3:2. The lit display of a tailor's window in 1915: two headless dress forms, one with a dark frock coat and one with a cream lady's suit, rolls of cloth, a row of red fezzes.",
'shop5':FLAT+"Landscape 3:2. The lit interior of a Constantinople coffee house in 1915 seen through its window: small marble tables, bentwood chairs, brass samovar, water pipes, mirrors, hanging lamps, empty of people.",
'shop6':FLAT+"Landscape 3:2. The lit display of a grocer's window in 1915: sacks of coffee and spices, hanging sausages and garlic, olive barrels, stacked tins without lettering, oranges.",
'posters':"A flat scan of six different aged paper street posters of about 1914 laid out in an exact grid, three columns and two rows, every cell the same size, thin black gaps, edge to edge: a steamship on the Bosphorus, a circus horse, an opera singer in a red gown, a cigarette maker's tobacco leaf ornament, an electric tram, a bicycle. Art nouveau colour lithographs, stained, torn corners and wrinkles. Illustrations and ornament only, absolutely no letters or numbers. Landscape 3:2.",
}
def one(n):
    if (OUT/(n+'.png')).exists():return n+' kept'
    w=OUT/('w_'+n);w.mkdir(exist_ok=True)
    t="Generate exactly one image with your built-in image generation tool ($imagegen), highest quality. Do not write code to draw it and do not edit other files. Prompt: "+C[n]
    r=subprocess.run([shutil.which('codex'),'exec','--json','--skip-git-repo-check','-s','workspace-write','-C',str(w),'--',t],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,stdin=subprocess.DEVNULL,timeout=560,text=True,encoding='utf8',errors='replace')
    m=re.search(r'"thread_id"\s*:\s*"([^"]+)"',r.stdout);f=sorted(glob.glob(str(HOME/'generated_images'/(m[1] if m else 'none')/'*.png')),key=os.path.getmtime)
    shutil.rmtree(w,ignore_errors=True)
    if not f:return n+' FAILED '+r.stdout[-400:]
    shutil.copy(f[-1],OUT/(n+'.png'));return n+' ok'
if __name__=='__main__':
    with ThreadPoolExecutor(5) as ex:
        for r in ex.map(one,sys.argv[1:] or list(C)):print(r,flush=True)
