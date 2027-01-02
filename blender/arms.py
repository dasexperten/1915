# The gunsmith's room and the three scanned blades for the browser game, placed as in godot/goods.gd; scans and materials of Poly Haven (CC0, godot/fetch.py).
#   blender -b --python arms.py        -> ../build/arms.glb, ../build/blades.glb
import bpy,os,math,bmesh
from mathutils import Matrix,Vector,Euler
here=os.path.dirname(os.path.abspath(__file__));G=(here+'/../godot/').replace('\\','/');PH=G+'ph/';O=(here+'/../build/').replace('\\','/')
bpy.ops.wm.read_factory_settings(use_empty=True)
C=Matrix.Rotation(math.pi/2,4,'X')            # from the game's axes (y up, the room lies towards -z) to Blender's
def mat(n,k,c):
    m=bpy.data.materials.new(n+str(k)+str(c));m.use_nodes=True;t=m.node_tree;b=next(q for q in t.nodes if q.type=='BSDF_PRINCIPLED')
    import numpy as np
    def im(f,tint=None):
        i=bpy.data.images.load(f'{PH}tex/{n}_{f}.jpg',check_existing=False);i.scale(512,512)
        if tint:
            a=np.empty(512*512*4,np.float32);i.pixels.foreach_get(a);a=a.reshape(-1,4);g=np.array([x**(1/2.2) for x in tint],np.float32);a[:,:3]=np.clip(a[:,:3]*g,0,1);i.pixels.foreach_set(a.ravel())
        i.pack();x=t.nodes.new('ShaderNodeTexImage');x.image=i
        if not tint: i.colorspace_settings.name='Non-Color'
        return x
    t.links.new(im('d',c).outputs[0],b.inputs['Base Color']);q=t.nodes.new('ShaderNodeNormalMap');t.links.new(im('n').outputs[0],q.inputs['Color']);t.links.new(q.outputs[0],b.inputs['Normal']);b.inputs['Roughness'].default_value=.78;b.inputs['Metallic'].default_value=0;m['k']=k;return m
wood=mat('dark_wood',1.6,(.24,.27,.28));panel=mat('dark_paneled_wood',2.4,(.40,.52,.55));wall=mat('plastered_wall_04',2.2,(.17,.33,.28));top=mat('plastered_wall_04',2.6,(.34,.36,.36));flo=mat('herringbone_parquet',1.7,(.36,.40,.40));cloth=mat('poly_wool_herringbone',.5,(.20,.05,.05))
parts=[]
def box(x,y,z,w,h,d,m):
    bm=bmesh.new();bmesh.ops.create_cube(bm,size=1);uv=bm.loops.layers.uv.new();k=m['k'];T=Matrix.Translation((x,y,-z))@Matrix.Diagonal((w,h,d,1));bm.transform(T);bm.normal_update()
    for f in bm.faces:
        a=max(range(3),key=lambda i:abs(f.normal[i]));u,v=((2,1),(0,2),(0,1))[a]
        for l in f.loops:l[uv].uv=(l.vert.co[u]/k,l.vert.co[v]/k)
    me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free();me.materials.append(m);o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o);o.matrix_world=C;parts.append(o)
W,D,H=7.0,7.4,3.4
box(0,-.05,D/2,W,.1,D,flo);box(0,H+.05,D/2,W,.1,D,top)
for s in(-1,1):box(s*(W/2+.05),H/2,D/2,.1,H,D,wall);box(s*(W/2-.02),.62,D/2,.04,1.24,D,panel);box(s*(W/2-.035),1.27,D/2,.07,.06,D,wood);box(s*(W/2-.03),.07,D/2,.06,.14,D,wood)
box(0,H/2,D+.05,W,H,.1,wall);box(0,H/2,-.05,W,H,.1,wall);box(0,.62,.02,W,1.24,.04,panel);box(0,1.27,.03,W,.06,.07,wood)
for i in range(4):box(0,H-.09,.9+i*1.9,W,.18,.16,wood)
box(0,1.1,.05,1.05,2.2,.06,wood);box(0,1.95,D-.03,4.3,1.9,.06,wood);box(0,1.95,D-.065,4.05,1.65,.02,cloth)
def bring(f,M,px=256):
    had=set(bpy.data.objects);hi=set(bpy.data.images);bpy.ops.import_scene.gltf(filepath=f);new=[o for o in bpy.data.objects if o not in had]
    for i in bpy.data.images:
        if i not in hi and i.size[0]>px:i.scale(px,px)
    for o in new:
        if o.type=='MESH' and len(o.data.vertices):
            W0=o.matrix_world.copy();o.data=o.data.copy();o.parent=None;o.matrix_world=C@M@C.inverted()@W0
            for s in o.material_slots:
                b=next((q for q in s.material.node_tree.nodes if q.type=='BSDF_PRINCIPLED'),None)
                if b:
                    for l in list(s.material.node_tree.links):
                        if l.to_node==b and l.to_socket.name in('Metallic','Alpha'):s.material.node_tree.links.remove(l)
                    b.inputs['Metallic'].default_value=.25 if 'assets' in f else 0
            parts.append(o)
def put(n,x,y,z,ry=0,k=1,px=256):bring(f'{PH}{n}/{n}.gltf',Matrix.Translation((x,y,-z))@Matrix.Rotation(ry,4,'Y')@Matrix.Scale(k,4),px)
def hang(n,x,y,a):bring(f'{G}assets/{n}.glb',Matrix.Translation((x,y,-(D-.12)))@Matrix.Rotation(a,4,'Z')@Matrix.Rotation(math.pi/2,4,'Y'),512)
hang('ph_rifle',-.35,2.52,0);hang('ph_rifle',-.35,2.28,0);hang('ph_sabre',-1.5,1.62,.55);hang('ph_sabre',-.72,1.62,2.59);hang('ph_estoc',.25,1.95,0);hang('sabre',.25,1.68,.06);hang('ph_dagger',.4,1.38,0);hang('ph_dagger',.95,1.38,0);hang('knife',1.5,1.38,0)
box(0,.48,4.95,3.7,.96,.7,panel);box(0,.985,4.95,3.86,.05,.84,wood);box(0,1.014,4.9,1.5,.012,.5,cloth)
put('CashRegister_01',-1.35,1.01,5,.15,.72,512);put('vintage_oil_lamp',1.55,1.01,5.05,0,.62);put('ammo_box',1.05,1.01,5.05,.5,.7)
for i,n in enumerate(('revolver','ph_dagger')):bring(f'{G}assets/{n}.glb',Matrix.Translation((-.3+i*.5,1.045,-4.85))@Matrix.Rotation(1.1+i*.6,4,'Y')@Matrix.Rotation(math.pi/2,4,'Z'))
box(-3.05,.82,3,.85,.07,2.7,wood)
for s in(1.75,4.25):box(-3.05,.4,s,.7,.8,.1,wood)
P=math.pi/2
for a in(('bench_vice_01',-2.85,.855,2.1,P),('hand_plane_no4',-3.1,.855,2.7,1.2),('cross_pein_hammer',-2.9,.86,3.2,.4),('vintage_hand_drill',-3.1,.86,3.6,1),('small_oil_can_01',-3.2,.855,2.35,0),('vintage_oil_lamp',-3.2,.855,4.05,0,.6),('screwdrivers_02',-2.9,.86,3.75,.2),('vintage_cabinet_01',3.12,0,2.15,-P,.92,512),('vintage_grandfather_clock_01',3.15,0,3.85,-P,.95,512),('old_military_crate',2.5,0,6.3,.2),('wooden_stool_01',-2.1,0,2.4,.5),('bull_head',0,2.72,.12,0),('fancy_picture_frame_01',-2.2,1.9,.07,0)):put(*a)
# the same material once, and no more points than one sees from two steps away
seen={}
for o in parts:
    n=len(o.data.polygons)
    if n>1300:
        d=o.modifiers.new('d','DECIMATE');d.ratio=max(.08,1300/n);bpy.context.view_layer.objects.active=o
        for q in bpy.data.objects:q.select_set(q==o)
        bpy.ops.object.modifier_apply(modifier='d')
    for s in o.material_slots:
        k=s.material.name.split('.')[0] if 'k' not in s.material else s.material.name
        s.material=seen.setdefault(k,s.material)
for o in bpy.data.objects:o.select_set(o in parts)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join();r=bpy.context.view_layer.objects.active;r.name='r_arms'
tris=lambda o:sum(len(p.vertices)-2 for p in o.data.polygons)
t0=tris(r);print('## triangles',t0,'materials',len(r.data.materials))
bpy.ops.export_scene.gltf(filepath=O+'arms.glb',use_selection=True,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=72,export_animations=False)
# the blades he holds, and the stool his knife lies on
bpy.ops.wm.read_factory_settings(use_empty=True);L=[]
for n,f in(('ph_sabre',G+'assets/ph_sabre.glb'),('ph_dagger',G+'assets/ph_dagger.glb'),('ph_estoc',G+'assets/ph_estoc.glb'),('stool',PH+'wooden_stool_01/wooden_stool_01.gltf')):
    had=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);o=[q for q in bpy.data.objects if q not in had and q.type=='MESH'][0];o.name=n;L.append(o)
for i in bpy.data.images:
    if i.size[0]>512:i.scale(512,512)
for o in bpy.data.objects:o.select_set(o in L)
bpy.ops.export_scene.gltf(filepath=O+'blades.glb',use_selection=True,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=85,export_animations=False)
print('##',[(n,os.path.getsize(O+n)//1024) for n in('arms.glb','blades.glb')])
