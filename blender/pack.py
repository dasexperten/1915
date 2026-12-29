# Thin each figure and shrink its textures for the browser; clips are saved once and shared
import bpy,sys,os
A='C:/Users/user/red-sunday-1915/src-assets/chars/';O='C:/Users/user/red-sunday-1915/build/';args=sys.argv[sys.argv.index('--')+1:]
def load(f):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=A+f+'.glb')
    for o in list(bpy.data.objects):
        if o.type=='MESH' and o.name.startswith('Icosphere'):bpy.data.objects.remove(o)
if args[0]=='clips':
    import json
    from mathutils import Quaternion
    out={}
    for n in args[1:]:
        load('a_'+n);a=next(o for o in bpy.data.objects if o.type=='ARMATURE');act=a.animation_data.action or bpy.data.actions[0]
        f0,f1=act.frame_range;fps=bpy.context.scene.render.fps;N=max(2,int((f1-f0)/fps*20)+1);tr={b.name:[] for b in a.pose.bones};hp=[]
        for i in range(N):
            bpy.context.scene.frame_set(int(f0+(f1-f0)*i/(N-1)),subframe=((f0+(f1-f0)*i/(N-1))%1))
            for b in a.pose.bones:
                # rotation local to the parent in glTF axes: rest * pose
                r=(b.parent.bone.matrix_local.inverted()@b.bone.matrix_local if b.parent else b.bone.matrix_local);m=r@b.matrix_basis;q=m.to_quaternion();tr[b.name]+=[round(v,4) for v in(q.x,q.y,q.z,q.w)]
                if not b.parent:t=m.to_translation();hp+=[round(v,4) for v in t]
        out[n]=dict(d=round((f1-f0)/fps,3),n=N,q=tr,h=hp);print('CLIP',n,out[n]['d'],'s',N)
    json.dump(out,open(O+'clips_raw.json','w'));sys.exit()
for n in args:
    load(n);m=next(o for o in bpy.data.objects if o.type=='MESH');LEAD=n in('levon','polis','polis2','polis3','polis4','jandarma','jandarma2','jandarma3','komiser','hafiye');T=34000 if n=='levon' else 21000 if LEAD else 18000;k=len(m.data.polygons);bpy.context.view_layer.objects.active=m
    d=m.modifiers.new('d','DECIMATE');d.ratio=T/k;bpy.ops.object.modifier_move_to_index(modifier='d',index=0);bpy.ops.object.modifier_apply(modifier='d')
    R=2048 if n=='levon' else 1024
    for i in bpy.data.images:
        q=R if 'normal' not in i.name else R//2
        if i.size[0]>q:i.scale(q,q)
    m.name=n;bpy.ops.export_scene.gltf(filepath=O+'c_'+n+'.glb',export_format='GLB',export_image_format='WEBP',export_image_quality=96,export_animations=False,export_yup=True);print('PACK',n,k,'->',len(m.data.polygons),os.path.getsize(O+'c_'+n+'.glb')//1024,'KB')
