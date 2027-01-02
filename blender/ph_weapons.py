# The scanned weapons of Poly Haven (CC0, godot/fetch.py) turned to lie in the hand like the other weapons of the game -> godot/assets/ph_*.glb
import bpy,math
from mathutils import Matrix,Vector
import os
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','godot').replace(chr(92),'/')
R=G+'/ph/';O=G+'/assets/'
RX=Matrix.Rotation(math.radians(90),4,'X')
J={'ph_sabre':('wooden_handle_saber',RX,Vector((0,0,0)),''),'ph_dagger':('ornate_medieval_dagger',RX,Vector((0,0,0)),'scabbard'),'ph_estoc':('antique_estoc',RX,Vector((0,0,.07)),''),'ph_rifle':('bolt_action_rifle_7_62',Matrix.Rotation(math.radians(-90),4,'Z'),Vector((.27,0,.01)),'')}
for k,(n,M,T,skip) in J.items():
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=R+n+'/'+n+'.gltf')
    for o in list(bpy.data.objects):
        if o.type=='MESH' and skip and skip in o.name: bpy.data.objects.remove(o);continue
    L=[o for o in bpy.data.objects if o.type=='MESH' and len(o.data.vertices)]
    for o in L: o.data=o.data.copy();o.data.transform(M@Matrix.Translation(T)@o.matrix_world);o.parent=None;o.matrix_world=Matrix.Identity(4)
    for o in bpy.data.objects: o.select_set(o in L)
    bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active;o.name=k
    for im in bpy.data.images:
        if im.size[0]>1024 and k!='ph_x': im.scale(1024,1024)
    bpy.ops.export_scene.gltf(filepath=O+k+'.glb',use_selection=True,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=92,export_yup=True,export_animations=False)
    print('##',k,len(o.data.vertices),[round(x,2) for x in o.dimensions],len(o.data.materials))
