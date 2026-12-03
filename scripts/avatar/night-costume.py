"""Model the pleated cape and forearm guards. The fitted cowl and lenses are built in Three.js."""
from math import sin, cos, pi, exp

def finish(name, verts, faces, mat, joint, smooth=True):
 mesh=bpy.data.meshes.new(name)
 mesh.from_pydata(verts,[],faces)
 mesh.update()
 ob=bpy.data.objects.new(name,mesh)
 collection.objects.link(ob)
 mesh.materials.append(mat)
 for p in mesh.polygons:p.use_smooth=smooth
 group=ob.vertex_groups.new(name=joint)
 group.add(list(range(len(verts))),1,'REPLACE')
 ob.parent=rig
 mod=ob.modifiers.new('Costume rig','ARMATURE')
 mod.object=rig
 exported.append(ob)
 return ob

def surface(name, rows, mat, joint, wrap=False, smooth=True):
 width=len(rows[0]);faces=[]
 for i in range(len(rows)-1):
  for j in range(width if wrap else width-1):
   k=(j+1)%width
   faces.append((i*width+j,i*width+k,(i+1)*width+k,(i+1)*width+j))
 return finish(name,[p for row in rows for p in row],faces,mat,joint,smooth)

def shellmat(name,color,rough,metal):
 m=material(name,color,None,rough)
 m.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=metal
 m.use_backface_culling=False
 return m

cloth=shellmat('Cape - midnight twill',(.014,.017,.028),.74,.06)
plates=shellmat('Armor - ballistic graphite',(.029,.035,.048),.52,.36)
angles=[-pi+2*pi*i/96 for i in range(96)]

# High neck guard and fluted shoulder mantle. The cape opens in front of the torso.
rows=[]
for z,rx,front,cy in [(1.366,.152,.145,.00),(1.403,.136,.129,-.006),(1.445,.113,.113,-.018),(1.486,.105,.104,-.023),(1.504,.103,.101,-.024)]:
 rows.append([(rx*sin(t),cy-front*cos(t),z+.009*(1-cos(t))) for t in angles])
surface('Flexible gorget',rows,cloth,'Chest',True)
cape=[]
for level,(rx,ry,z) in enumerate([(.095,.092,1.46),(.154,.143,1.422),(.238,.164,1.38),(.275,.18,1.31),(.295,.176,1.19),(.324,.183,1.01),(.358,.206,.77),(.378,.226,.59)]):
 row=[]
 for i in range(81):
  u=i/80
  # Fabric sweeps backwards below the shoulder so it clears the seated arms.
  start=.34+level*.24
  t=start+(2*pi-2*start)*u
  pleat=1+(.008+.009*level)*cos(16*pi*u)
  row.append((rx*sin(t)*pleat,-ry*cos(t)*pleat+.016+max(0,level-3)*.039,z+(.033*abs(cos(8*pi*u)) if level==7 else 0)))
 cape.append(row)
surface('Pleated split mantle',cape,cloth,'Chest')

for s in [-1,1]:
 side='L' if s==1 else 'R'
 # Arm armor follows the forearm independently of the chest and cape.
 rows=[]
 for x,ry,rz in [(.461,.054,.056),(.468,.057,.058),(.485,.057,.060),(.612,.042,.044),(.644,.041,.043),(.649,.038,.040)]:
  rows.append([(s*x,.012+ry*cos(t),1.334+rz*sin(t)) for t in angles[::4]])
 surface('Vambrace '+side,rows,plates,'Forearm'+side,True)
