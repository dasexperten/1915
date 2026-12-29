import bpy,sys,math
A=sys.argv[sys.argv.index('--')+1:];bpy.ops.wm.open_mainfile(filepath=A[0])
C=dict(wall=(.8,.7,.55),boards=(.5,.33,.2),trim=(.85,.77,.63),roof=(.45,.17,.1),timber=(.22,.12,.07),dark=(.04,.06,.1),iron=(.03,.03,.04),leaf=(.12,.25,.06),cloth=(.6,.15,.1),door=(.2,.13,.08))
for m in bpy.data.materials:
    nt=m.node_tree;b=nt.nodes['Principled BSDF']
    if m.name=='lit':b.inputs['Emission Color'].default_value=(1,.5,.15,1);b.inputs['Emission Strength'].default_value=2;continue
    v=nt.nodes.new('ShaderNodeVertexColor');v.layer_name='Col';x=nt.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;x.inputs[6].default_value=(*C.get(m.name,(1,1,1)),1);nt.links.new(v.outputs[0],x.inputs[7]);nt.links.new(x.outputs[2],b.inputs['Base Color'])
s=bpy.context.scene;c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));s.collection.objects.link(c);s.camera=c
l=bpy.data.objects.new('l',bpy.data.lights.new('l','SUN'));l.data.energy=4;l.data.color=(1,.75,.5);l.rotation_euler=(1.05,0,-.8);s.collection.objects.link(l);s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.35,.45,.7,1)
s.render.engine='CYCLES';s.cycles.samples=10;s.cycles.use_denoising=False;s.render.resolution_x=1800;s.render.resolution_y=620
c.data.type='ORTHO';c.data.ortho_scale=66 if A[1]=='a' else 80;c.location=(27,-60,24) if A[1]=='a' else (96,-60,32);c.rotation_euler=(math.radians(75),0,0) if A[1]=='a' else (math.radians(80),0,0)
if A[1]=='b':s.render.resolution_y=1400
s.render.filepath=A[2];bpy.ops.render.render(write_still=True)
