import bpy,math
from mathutils import Vector
A='C:/Users/user/red-sunday-1915/src-assets/props/'
bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=A+'periwinkle_plant/periwinkle_plant.gltf');bpy.ops.import_scene.gltf(filepath=A+'shrub_01/shrub_01.gltf')
M=[o for o in bpy.data.objects if o.type=='MESH']
S=sorted([o for o in M if 'shrub' in o.name],key=lambda o:-len(o.data.polygons));P=sorted([o for o in M if 'peri' in o.name],key=lambda o:-len(o.data.polygons))
s=bpy.context.scene;c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c;c.data.type='ORTHO'
for e,r in((4,(.7,0,.6)),(2,(1.2,0,-.9))):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=e;l.rotation_euler=r;s.collection.objects.link(l)
s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[1].default_value=1.2
s.render.engine='CYCLES';s.cycles.samples=24;s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=512;s.view_settings.view_transform='Standard'
for n,o in(('leaf',S[0]),('flower',P[0])):
    for q in M:q.hide_render=q!=o
    b=[o.matrix_world@Vector(v) for v in o.bound_box];mn=[min(v[i] for v in b) for i in range(3)];mx=[max(v[i] for v in b) for i in range(3)]
    c.location=((mn[0]+mx[0])/2,mn[1]-5,(mn[2]+mx[2])/2);c.rotation_euler=(math.pi/2,0,0);c.data.ortho_scale=max(mx[0]-mn[0],mx[2]-mn[2])*.98
    s.render.filepath=f'C:/Users/user/red-sunday-1915/build/tex/{n}.png';bpy.ops.render.render(write_still=True);print('LEAF',n,o.name)
