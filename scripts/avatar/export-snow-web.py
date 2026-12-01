"""Adapt Snow v3 (Blender Foundation, CC-BY 4.0) to a compact web rig.
Run with Blender --background --disable-autoexec snow_v03.blend --python this.py.
The source's embedded scripts are never executed.
"""
import bpy,math,os,json,re,bmesh
from mathutils import Vector
ROOT=os.path.dirname(__file__)
OUT=os.path.abspath(os.path.join(ROOT,'..','..','public','avatar'))
os.makedirs(OUT,exist_ok=True)
MAPS=os.path.join(os.path.dirname(bpy.data.filepath),'maps','bake')
rig_source=bpy.data.objects['RIG-Snow']
rig_source.animation_data_clear()
def preset(name):
 action=bpy.data.actions.get(name)
 if not action:return
 curves=[]
 for layer in action.layers:
  for strip in layer.strips:
   for bag in strip.channelbags:curves.extend(bag.fcurves)
 for fc in curves:
  match=re.match(r'pose.bones\["(.+)"\]\.(location|rotation_euler|rotation_quaternion|scale)$',fc.data_path)
  if match:
   bone=rig_source.pose.bones.get(match.group(1))
   if bone:getattr(bone,match.group(2))[fc.array_index]=fc.evaluate(action.frame_range[0])
preset('Snow_eyemask_relaxed')
bpy.context.view_layer.update()
sources=[o for o in bpy.data.objects if o.type=='MESH' and o.name.startswith('GEO-snow_') and not o.hide_render and not any(s in o.name for s in ['helper','deformer','eye_dots','eye_corneas','eye_anim'])]
# Include the textured render eyes even when their viewport collection is hidden.
if bpy.data.objects['GEO-snow_eyes'] not in sources:sources.append(bpy.data.objects['GEO-snow_eyes'])
for o in sources:
 for mod in o.modifiers:
  if mod.type=='SUBSURF':mod.levels=1 if any(s in o.name for s in ['head','hair','body','shirt','pants','eyes']) else 0;mod.render_levels=mod.levels
bpy.context.view_layer.update()
collection=bpy.data.collections.new('Canary_Snow_CC_BY');bpy.context.scene.collection.children.link(collection)
arm=bpy.data.armatures.new('CanaryRig');rig=bpy.data.objects.new('CanaryRig',arm);collection.objects.link(rig)
bpy.context.view_layer.objects.active=rig;rig.select_set(True);bpy.ops.object.mode_set(mode='EDIT')
spec={
 'Root':((0,0,.89),(0,0,1.01),None),
 'Spine':((0,-.034,1.006),(0,-.045,1.154),'Root'),
 'Chest':((0,-.045,1.154),(0,.002,1.400),'Spine'),
 'Neck':((0,.002,1.400),(0,-.011,1.533),'Chest'),
 'Head':((0,-.011,1.533),(0,-.019,1.814),'Neck'),
}
for side,s in [('L',1),('R',-1)]:
 spec['UpperArm'+side]=((s*.1879,.0042,1.3608),(s*.4422,.0270,1.3374),'Chest')
 spec['Forearm'+side]=((s*.4422,.0270,1.3374),(s*.6703,.0089,1.3290),'UpperArm'+side)
 spec['Hand'+side]=((s*.6703,.0089,1.3290),(s*.84,.005,1.325),'Forearm'+side)
 spec['Thigh'+side]=((s*.0815,-.0057,.8425),(s*.0819,-.0067,.4896),'Root')
 spec['Shin'+side]=((s*.0819,-.0067,.4896),(s*.0828,.0186,.0806),'Thigh'+side)
 spec['Foot'+side]=((s*.0828,.0186,.0806),(s*.0818,-.1251,.0283),'Shin'+side)
for name,(h,t,parent) in spec.items():
 b=arm.edit_bones.new(name);b.head=h;b.tail=t
 if parent:b.parent=arm.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
image_cache={}
def image(name,size=1024,linear=False):
 key=(name,size,linear)
 if key in image_cache:return image_cache[key]
 path=os.path.join(MAPS,name)
 if not os.path.exists(path):return None
 im=bpy.data.images.load(path,check_existing=False)
 im.colorspace_settings.name='Non-Color' if linear else 'sRGB'
 im.scale(size,size)
 image_cache[key]=im
 return im
materials={}
def material(name,color,texture=None,rough=.5,normal=None,size=1024):
 if name in materials:return materials[name]
 m=bpy.data.materials.new(name);m.use_nodes=True
 tree=m.node_tree;tree.nodes.clear();out=tree.nodes.new('ShaderNodeOutputMaterial');p=tree.nodes.new('ShaderNodeBsdfPrincipled');tree.links.new(p.outputs['BSDF'],out.inputs['Surface'])
 p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough
 if texture:
  im=image(texture,size)
  if im:
   node=tree.nodes.new('ShaderNodeTexImage');node.image=im;tree.links.new(node.outputs['Color'],p.inputs['Base Color'])
 if normal:
  im=image(normal,1024,True)
  if im:
   n=tree.nodes.new('ShaderNodeTexImage');n.image=im;nm=tree.nodes.new('ShaderNodeNormalMap');nm.inputs['Strength'].default_value=.5;tree.links.new(n.outputs['Color'],nm.inputs['Color']);tree.links.new(nm.outputs['Normal'],p.inputs['Normal'])
 materials[name]=m;return m
skin=material('Snow_Skin',(.39,.20,.13),'skin_diffuse.1001.png',.48,size=2048)
body_skin=material('Snow_BodySkin',(.39,.20,.13),None,.5)
skin_dark=material('Snow_SkinDark',(.20,.07,.045),None,.55)
lip=material('Snow_Lips',(.24,.075,.05),None,.47)
eyes=material('Snow_Eyes',(.9,.9,.9),'eyes_diffuse.png',.22,size=1024)
hair=material('Snow_Hair',(.025,.018,.014),'hair_diffuse.png',.45,size=1024)
shirt=material('Snow_Shirt',(.022,.026,.037),'shirt_diffuse.png',.85,'shirt_normal.png')
pants=material('Snow_Pants',(.035,.045,.065),'pants_diffuse.png',.85,'pants_normal.png')
shoe=material('Snow_Shoes',(.025,.03,.04),'shoes_diffuse.png',.62,'shoes_normal.png')
teeth=material('Snow_Teeth',(.82,.78,.68),None,.25)
gum=material('Snow_Gums',(.24,.04,.05),None,.6)
def remap(name):
 if not name.startswith('DEF-'):return None
 side='L' if name.endswith('.L') else 'R'
 if 'UpperArm' in name:return 'UpperArm'+side
 if 'Forearm' in name:return 'Forearm'+side
 if any(t in name for t in ['Finger','Wrist']):return 'Hand'+side
 if 'Thigh' in name:return 'Thigh'+side
 if 'Knee' in name:return 'Shin'+side
 if any(t in name for t in ['Foot','Toes']):return 'Foot'+side
 if any(t in name for t in ['Hip','Spine']):return 'Root'
 if 'RibCage' in name:return 'Spine'
 if any(t in name for t in ['Chest','Shoulder']):return 'Chest'
 if 'Neck' in name:return 'Neck'
 return 'Head'
exported=[]
deps=bpy.context.evaluated_depsgraph_get()
for src in sources:
 if any(t in src.name for t in ['hair','eyebrows','eyes']):continue
 ev=src.evaluated_get(deps);me=bpy.data.meshes.new_from_object(ev,preserve_all_data_layers=True,depsgraph=deps)
 if src.name=='GEO-snow_body':
  bm=bmesh.new();bm.from_mesh(me)
  covered=[]
  for face in bm.faces:
   c=src.matrix_world@face.calc_center_median()
   if .11<abs(c.x)<.32 and .98<c.z<1.4:covered.append(face)
  bmesh.ops.delete(bm,geom=covered,context='FACES_ONLY');bm.to_mesh(me);bm.free()
 if src.name=='GEO-snow_head':
  bm=bmesh.new();bm.from_mesh(me)
  covered=[f for f in bm.faces if (src.matrix_world@f.calc_center_median()).z>1.604 or (abs((src.matrix_world@f.calc_center_median()).x)>.102 and (src.matrix_world@f.calc_center_median()).z>1.54)]
  bmesh.ops.delete(bm,geom=covered,context='FACES_ONLY');bm.to_mesh(me);bm.free()
 if src.name=='GEO-snow_shirt':
  for vertex in me.vertices:vertex.co+=vertex.normal*.004
 original_groups=[g.name for g in src.vertex_groups]
 weights=[]
 is_head=any(t in src.name for t in ['head','eyes','eyebrows','hair','teeth','gums','tongue'])
 for v in me.vertices:
  values={}
  if is_head:values={'Head':1.0}
  else:
   for g in v.groups:
    dest=remap(original_groups[g.group]) if g.group<len(original_groups) else None
    if dest:values[dest]=values.get(dest,0)+g.weight
   if not values:values={'Chest':1.0}
  total=sum(values.values());weights.append({k:w/total for k,w in values.items() if w/total>.001})
 ob=bpy.data.objects.new(src.name.replace('GEO-snow_','Snow_'),me);collection.objects.link(ob);ob.matrix_world=src.matrix_world.copy()
 ob.vertex_groups.clear()
 for name in spec:ob.vertex_groups.new(name=name)
 for i,values in enumerate(weights):
  for name,w in values.items():ob.vertex_groups[name].add([i],w,'REPLACE')
 me.materials.clear()
 if 'head' in src.name:
  for m in [skin,skin_dark,lip,lip]:me.materials.append(m)
 elif 'body' in src.name:me.materials.append(body_skin)
 elif 'eyes' in src.name:me.materials.append(eyes)
 elif any(t in src.name for t in ['hair','eyebrows']):me.materials.append(hair)
 elif 'shirt' in src.name:me.materials.append(shirt)
 elif 'pants' in src.name:me.materials.append(pants)
 elif 'shoes' in src.name:me.materials.append(shoe)
 elif 'teeth' in src.name:me.materials.append(teeth)
 else:me.materials.append(gum)
 for p in me.polygons:p.use_smooth=True;p.material_index=min(p.material_index,len(me.materials)-1)
 mod=ob.modifiers.new('CanaryWebRig','ARMATURE');mod.object=rig;ob.parent=rig
 if any(t in ob.name for t in ['head','hair','shirt','body','pants']):
  sub=ob.modifiers.new('WebSurface','SUBSURF');sub.levels=1;sub.render_levels=1
 exported.append(ob)
exec(compile(open(os.path.join(ROOT,'night-costume.py'),encoding='utf-8').read(),'night-costume.py','exec'))
rig['copyright']='Snow Rig © Blender Foundation | studio.blender.org'
rig['license']='https://creativecommons.org/licenses/by/4.0/'
rig['source']='https://studio.blender.org/characters/snow/v3/'
bpy.ops.object.select_all(action='DESELECT')
for o in exported+[rig]:o.select_set(True)
bpy.context.view_layer.objects.active=rig
bpy.ops.export_scene.gltf(filepath=os.path.join(OUT,'snow-web.glb'),export_format='GLB',use_selection=True,export_skins=True,export_animations=False,export_morph=False,export_apply=True,export_extras=True,export_image_format='JPEG',export_jpeg_quality=85,export_yup=True,export_draco_mesh_compression_enable=True,export_draco_mesh_compression_level=6)
print('EXPORTED_SNOW',[(o.name,len(o.data.vertices)) for o in exported])
