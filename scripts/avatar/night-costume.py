"""Model a pointed cowl, articulated breastplate and a pleated cape in rest space."""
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

graphite=shellmat('Cowl - graphite ceramic',(.018,.021,.029),.58,.18)
trim=shellmat('Canary antique gold',(.42,.29,.12),.44,.46)
cloth=shellmat('Cape - midnight twill',(.014,.017,.028),.74,.06)
plates=shellmat('Armor - ballistic graphite',(.029,.035,.048),.52,.36)
inset=shellmat('Visor gasket',(.005,.007,.012),.60,.05)
visor=shellmat('Smoked silver lenses',(.19,.24,.31),.32,.24)
optic=visor.node_tree.nodes.get('Principled BSDF')
optic.inputs['Emission Color'].default_value=(.035,.045,.065,1)
optic.inputs['Emission Strength'].default_value=.04

# The changing lower edge exposes the jaw while covering the bridge and temples.
def interp(t,points):
 for (a,x),(b,y) in zip(points,points[1:]):
  if t<=b:return x+(y-x)*max(0,(t-a)/(b-a))
 return points[-1][1]

angles=[-pi+2*pi*i/96 for i in range(96)]
rows=[]
for band in range(11):
 row=[]
 for t in angles:
  a=abs(t)
  lip=interp(a,[(0,1.582),(.20,1.586),(.32,1.587),(.69,1.559),(.88,1.515),(1.2,1.49),(1.8,1.492),(pi,1.498)])
  z=[lip,lip+.007,lip+.38*(1.638-lip),1.635+.012*min(a,.9),1.659+.016*min(a,.9),1.694,1.729,1.756,1.775,1.785,1.787][band]
  rx=[.101,.104,.125,.141,.145,.143,.132,.115,.084,.045,.001][band]
  front=[.164,.164,.160,.154,.150,.147,.141,.125,.095,.051,.001][band]
  back=[.132,.133,.137,.14,.142,.144,.139,.129,.100,.055,.001][band]
  nose=exp(-(a/.34)**2)*[.060,.064,.048,.022,.005,0,0,0,0,0,0][band]
  row.append((rx*sin(t),-.036-(front if cos(t)>0 else back)*cos(t)-nose,z))
 rows.append(row)
surface('Sculpted cowl',rows,graphite,'Head',True)

# Each eye has a recessed dark seal, a pearl lens and a separate overhanging brow.
for s in [-1,1]:
 def front(x):return -.036-.159*math.sqrt(max(.05,1-(x/.147)**2))
 def patch(name,outline,mat,depth,bulge):
  cx=sum(x for x,z in outline)/len(outline);cz=sum(z for x,z in outline)/len(outline)
  loops=[]
  for scale,relief in [(1,0),(.88,bulge*.72),(.015,bulge)]:
   loop=[]
   for x,z in outline:
    u=cx+(x-cx)*scale;v=cz+(z-cz)*scale
    loop.append((s*u,front(u)-depth-relief,v))
   loops.append(loop)
  surface(name+str(s),loops,mat,'Head',True)
 outline=[(.010,1.629),(.035,1.636),(.073,1.651),(.104,1.652),(.092,1.635),(.066,1.620),(.039,1.615),(.018,1.619)]
 patch('Socket',outline,inset,.006,.003)
 cx=.057;cz=1.633
 patch('Lens',[(cx+(x-cx)*.82,cz+(z-cz)*.62) for x,z in outline],visor,.011,.002)
 patch('Brow',[(.004,1.635),(.027,1.650),(.078,1.669),(.118,1.671),(.103,1.655),(.073,1.653),(.033,1.638),(.011,1.630)],graphite,.013,.007)
 # Swept ears share the contour and finish of the crown.
 ears=[]
 for z,cx,cy,rx,ry in [(1.698,.11,-.014,.030,.050),(1.725,.116,-.008,.033,.052),(1.752,.125,.003,.026,.041),(1.780,.134,.016,.018,.028),(1.813,.143,.034,.008,.012),(1.832,.147,.045,.0007,.001)]:
  ears.append([(s*(cx+rx*cos(t)),cy+ry*sin(t),z) for t in angles[::6]])
 surface('Swept ear '+str(s),ears,graphite,'Head',True)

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

def armor(name, outline, ridge, mat, joint):
 # Concentric bevel loops catch the grazing studio lights.
 cx,cy,cz=ridge
 rows=[]
 for scale,depth in [(1,.004),(.96,-.001),(.78,-.006),(.02,0)]:
  rows.append([(cx+(x-cx)*scale,cy+(y-cy)*scale+depth,cz+(z-cz)*scale) for x,y,z in outline])
 surface(name,rows,mat,joint,True,False)
for s in [-1,1]:
 def panel(name,pts,ridge,mat=plates):
  armor(name+str(s),[(s*x,y,z) for x,y,z in pts],(s*ridge[0],ridge[1],ridge[2]),mat,'Chest')
 side='L' if s==1 else 'R'
 # Arm armor follows the forearm independently of the chest and cape.
 rows=[]
 for x,ry,rz in [(.461,.054,.056),(.468,.057,.058),(.485,.057,.060),(.612,.042,.044),(.644,.041,.043),(.649,.038,.040)]:
  rows.append([(s*x,.012+ry*cos(t),1.334+rz*sin(t)) for t in angles[::4]])
 surface('Vambrace '+side,rows,plates,'Forearm'+side,True)
# A muted brass oval makes the small, original bat silhouette legible at distance.
badge=shellmat('Canary insignia brass',(.44,.33,.15),.62,.28)
ink=shellmat('Canary insignia graphite',(.012,.014,.020),.64,.18)
oval=[(.125*cos(2*pi*i/48),-.165,1.338+.036*sin(2*pi*i/48)) for i in range(48)]
base=finish('Canary chest badge',oval,[tuple(range(48))],badge,'Chest',False)
bm=bmesh.new();bm.from_mesh(base.data);bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(base.data);bm.free()
bat=[(0,.34),(-.08,.18),(-.15,.42),(-.22,.24),(-.49,.37),(-.38,.13),(-.50,-.02),(-.29,-.08),(-.22,-.28),(-.10,-.18),(-.04,-.35),(0,-.17),(.04,-.35),(.10,-.18),(.22,-.28),(.29,-.08),(.50,-.02),(.38,.13),(.49,.37),(.22,.24),(.15,.42),(.08,.18)]
mark_points=[(x*.180,-.168,1.338+z*.070) for x,z in bat]
mark=finish('Canary bat insignia',mark_points,[tuple(range(len(mark_points)))],ink,'Chest',False)
bm=bmesh.new();bm.from_mesh(mark.data);bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(mark.data);bm.free()
