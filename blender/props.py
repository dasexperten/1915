# Photo scanned CC0 props from Poly Haven, thinned out and packed for the game
import bpy,sys,os,glob
A='C:/Users/user/red-sunday-1915/src-assets/props/';OUT='C:/Users/user/red-sunday-1915/build/props.glb';os.makedirs(os.path.dirname(OUT),exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
L=dict(wine_barrel_01=2600,wooden_crate_01=1400,wooden_crate_02=1400,street_lamp_01=5000,wicker_basket_01=4500,wicker_basket_02=4500,potted_plant_02=9000,shrub_03=8300,bolt_action_rifle_7_62=5000,painted_wooden_bench=700,wooden_bucket_01=1800,wooden_lantern_01=2500,periwinkle_plant=9000)
for n,t in L.items():
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=A+n+'/'+n+'.gltf');new=[o for o in bpy.data.objects if o not in b];ms=[o for o in new if o.type=='MESH']
    if n in('shrub_03','periwinkle_plant'):ms=sorted(ms,key=lambda o:-len(o.data.polygons))[:1]
    bpy.ops.object.select_all(action='DESELECT')
    for o in ms:
        w=o.matrix_world.copy();o.parent=None;o.matrix_world=w;o.select_set(True)
    bpy.context.view_layer.objects.active=ms[0]
    if len(ms)>1:bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    for q in new:
        try:
            if q!=o:bpy.data.objects.remove(q)
        except ReferenceError:pass
    k=sum(len(p.vertices)-2 for p in o.data.polygons)
    if k>t*1.1 and 'plant' not in n and 'shrub' not in n:
        m=o.modifiers.new('d','DECIMATE');m.ratio=t/k;bpy.ops.object.modifier_apply(modifier='d')
    c=[o.matrix_world@__import__('mathutils').Vector(v) for v in o.bound_box];cx=(min(v.x for v in c)+max(v.x for v in c))/2;cy=(min(v.y for v in c)+max(v.y for v in c))/2;z=min(v.z for v in c)
    for v in o.data.vertices:v.co.x-=cx;v.co.y-=cy;v.co.z-=z
    o.name=n;print('PROP',n,k,'->',sum(len(p.vertices)-2 for p in o.data.polygons),[round(d,2) for d in o.dimensions])
for i in bpy.data.images:
    if i.size[0]>512:i.scale(512,512)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_image_format='WEBP',export_image_quality=82,export_animations=False)
