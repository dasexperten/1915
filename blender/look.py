import bpy,sys,math
from mathutils import Vector
A=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.read_factory_settings(use_empty=True)
for i,f in enumerate(A[1:]):
    b=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f);n=[o for o in bpy.data.objects if o not in b]
    for o in n:
        if o.type=='MESH' and o.find_armature() is None and 'ico' in o.name.lower():o.hide_render=True
        if o.type=='ARMATURE' and i==0:print('BONES',[(x.name,x.parent.name if x.parent else None) for x in o.data.bones])
        if o.type=='MESH':print('MESH',o.name,sum(len(p.vertices)-2 for p in o.data.polygons),[round(v,2) for v in o.dimensions],[m.name for m in o.data.materials])
        if o.parent is None:o.location.x+=i*1.25
    for a in bpy.data.actions:print('ACTION',a.name,a.frame_range[:])
for im in bpy.data.images:print('IMG',im.name,im.size[:])
s=bpy.context.scene;c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;n=len(A)-1
c.data.type='ORTHO';w=1.25*n+.1;c.data.ortho_scale=max(w,2);c.location=(1.25*(n-1)/2,-8,.95);c.rotation_euler=(math.pi/2,0,0)
for e,r,col in((3.5,(1.0,0,.7),(1,.85,.7)),(1.2,(1.2,0,-2.2),(.6,.75,1))):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=e;l.data.color=col;l.rotation_euler=r;s.collection.objects.link(l)
s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.38,.45,1)
s.render.engine='CYCLES';s.cycles.samples=12;s.cycles.use_denoising=False;s.render.resolution_x=int(720*w/2) if w>2 else 900;s.render.resolution_y=760 if w>2 else 900
s.render.filepath=A[0];bpy.ops.render.render(write_still=True)
c.data.ortho_scale=.62 if n==1 else 1.25*n;c.location.z=1.55
if n<=2:c.data.ortho_scale=1.75;s.render.resolution_y=420;s.render.resolution_x=1400;s.render.filepath=A[0].replace('.png','_face.png');bpy.ops.render.render(write_still=True)
