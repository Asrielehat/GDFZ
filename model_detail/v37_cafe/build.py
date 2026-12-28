import bpy,json,random,math
from pathlib import Path
from math import pi,cos,sin
root=Path(__file__).parent
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(431)
geo={}; solids=[]; seats=[]
cream='f6e3bd'; oat='e2be8f'; oak='ba7746'; honey='dd9d60'; dark='54312b'; ink='283935'; brass='d9ac61'; light='ffebb3'; green='40695b'; jade='72a28a'; terra='b45838'; white='fff9e6'; glass='74909c'
def prism(mat,pts,z,h,scale=1):
 v,f=geo.setdefault(mat,([],[]));i=len(v);n=len(pts)
 cx=sum(x for x,y in pts)/n;cy=sum(y for x,y in pts)/n
 for a,b in [(1,0),(scale,h)]:
  v.extend((cx+(x-cx)*a-70,cy+(y-cy)*a+26.35,z+b+.14) for x,y in pts)
 f.extend([tuple(range(i+n-1,i-1,-1)),tuple(range(i+n,i+2*n))])
 for j in range(n):
  k=(j+1)%n;f.append((i+j,i+k,i+n+k,i+n+j))
def box(m,x,y,z,w,d,h,r=0):
 if r:
  pts=[(x+sx*(w/2-r)+r*cos(a+j*pi/6),y+sy*(d/2-r)+r*sin(a+j*pi/6)) for sx,sy,a in [(1,1,0),(-1,1,pi/2),(-1,-1,pi),(1,-1,3*pi/2)] for j in range(4)]
 else:pts=[(x-w/2,y-d/2),(x+w/2,y-d/2),(x+w/2,y+d/2),(x-w/2,y+d/2)]
 prism(m,pts,z,h)
def cyl(m,x,y,z,r,h,s=1,n=16):
 prism(m,[(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n)) for i in range(n)],z,h,s)
def block(x,y,w,d,h):
 solids.append([.14,.14+h,[[round(x-70+u*w/2,4),round(y+26.35+v*d/2,4)] for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]],0])
def plant(x,y,z,k):
 cyl(terra,x,y,z,.16*k,.37*k,1.38)
 cyl(oat,x,y,z+.31*k,.233*k,.052*k)
 for i in range(9):
  a=i*2.4
  cyl([jade,green,'648347'][i%3],x+.16*k*cos(a),y+.16*k*sin(a),z+.33*k,.119*k,k*(.58+.22*sin(i)),.06,6)
def cup(x,y,z):
 cyl(white,x,y,z,.077,.012);cyl(white,x,y,z+.012,.043,.084,1.23)
 cyl(dark,x,y,z+.097,.046,.003);cyl(oat,x+.012,y,z+.10,.022,.002)
 box(white,x+.057,y,z+.04,.034,.018,.034)
# Two classrooms, one uninterrupted porcelain floor
box('b6a388',0,0,.001,23.12,9.22,.006)
for i in range(30):
 for j in range(12):
  x=(i-14.5)*.77;y=(j-5.5)*.77
  box(random.choice(['eadbc3','e5d5bd','ecdec8']),x,y,.007,.761,.761,.006)
for s in [-1,1]:
 box(cream,11.51*s,0,0,.13,9.26,3.68)
 box(dark,11.42*s,0,0,.06,9,.13)
# Full-height glazing. The fixed panels and navigation hulls share the same breaks.
pane='b4dbe2';metal='37443f';hinges={}
def glazing(y,center,width,top,count):
 global geo
 left,right=center-width/2,center+width/2
 for a,b in [(-11.46,left),(right,11.46)]:
  w=b-a
  n=max(1,round(w/1.93))
  block((a+b)/2,y,w,.095,top)
  box(pane,(a+b)/2,y,.045,w,.014,top-.045)
  for z in [.019,top-.05]:box(metal,(a+b)/2,y,z,w,.077,.051)
  for j in range(n+1):box(metal,a+j*w/n,y,.02,.043,.076,top)
  for z in [1.04,1.09]:box(cream,(a+b)/2,y,z,w,.018,.009)
 box(metal,center,y,2.45,width,.09,.072)
 if top>2.53:box(pane,center,y,2.522,width,.018,top-2.522)
 for i in range(count):
  sign=1 if i==0 else -1
  hx=left if i==0 else right
  tag=('Front' if y>0 else 'Rear')+str(i)
  hinges[tag]=(hx-70,y+26.35,.14)
  base=geo;geo={}
  w=width/count-.042;x=hx+sign*(w/2+.027)
  box(pane,x,y,.049,w,.02,2.385)
  for z in [.04,2.388]:box(metal,x,y,z,w,.075,.055)
  for dx in [-1,1]:box(metal,x+dx*(w/2-.015),y,.04,.031,.059,2.39)
  for dy in [-1,1]:
   handle=x+sign*(w/2-.137)
   cyl(brass,handle,y+dy*.086,.855,.02,.64)
   for z in [.918,1.43]:box(brass,handle,y+dy*.045,z,.031,.086,.032)
  for z in [.22,2.15]:box(brass,hx,y,z,.082,.09,.154)
  base.update({tag+'_'+k:v for k,v in geo.items()});geo=base
glazing(4.55,9.85,2.36,2.65,2)
glazing(-4.54,-1.32,1.29,3.40,1)
box(cream,0,-4.54,3.40,23.16,.19,.30)
box(cream,0,4.55,2.65,23.16,.18,1.03)
box(dark,0,4.717,2.66,23.17,.22,.68)
for i in range(6):box(oak,0,4.835,2.68+i*.108,23.12,.03,.086)
box(green,5.79,4.89,2.57,5.5,.14,.90)
for z in [2.59,3.43]:box(brass,5.79,4.97,z,5.52,.05,.038)
for x in [-5.79,5.79]:
 for i in range(28):box(green if i%2 else cream,x+(i-13.5)*.253,4.86,2.48,.253,.69,.16)
for x in [-10,-6,-2,2,6,10]:
 box(dark,x,0,3.39,.145,9.04,.14)
 for y in [-2.16,2.16]:
  cyl(ink,x,y,2.83,.018,.58)
  cyl(terra,x,y,2.61,.335,.24,.3,24)
  cyl(light,x,y,2.59,.31,.025)
# Slatted coffee counter and service wall
for i in range(56):box(oak if i%3 else honey,11.417,(i-27.5)*.16,.04,.08,.149,3.43)
box(dark,11.33,0,1.31,.13,5.54,1.98)
box(ink,11.247,0,1.39,.05,5.37,1.82)
box(oak,10.94,0,.02,.84,6,.89)
box(cream,10.9,0,.91,.92,6.06,.065)
box(dark,8.14,0,.02,.89,5.88,.95,.08)
block(8.14,0,.96,6,1.04);block(10.94,0,.95,6,1.12)
for j in range(-24,25):box(honey,7.665,j*.118,.11,.079,.085,.83)
box(brass,7.59,0,.89,.025,5.84,.038)
box(oat,8.14,0,.972,1.12,6.02,.09,.09)
box(ink,8.12,-1.36,1.062,.66,1.21,.54,.06)
box('a5aaa2',7.77,-1.36,1.22,.06,1.18,.36)
for j in range(5):
 y=-1.8+j*.22
 cyl(white,8.04,y,1.605,.065,.113,1.1);box(brass,7.73,y,1.43,.04,.07,.054)
for j in range(9):
 y=-2.2+j*.54
 cyl([terra,green,dark][j%3],10.78,y,.976,.092,.21,1.05)
 cyl(oat,10.78,y,1.04,.10,.09)
 cyl(brass,10.78,y,1.186,.058,.08)
box(ink,8.17,1.72,1.07,.17,.39,.29,.035)
box(glass,8.26,1.72,1.12,.02,.34,.20)
for j in range(3):cup(7.89,.15+j*.31,1.063)
plant(8.1,2.59,1.064,.52)
for y in [-3.73,3.73]:plant(10.94,y,.014,1.15);block(10.94,y,.53,.53,.95)
# Books, loose seats and reading lounge
def shelf(x,y):
 rows=2 if y>0 else 5
 height=rows*.4+.16
 box(dark,x,y,.02,2.5,.4,height);block(x,y,2.5,.51,height+.02)
 e=-1 if y>0 else 1
 for i in range(rows):
  z=.12+i*.4
  box(honey,x,y+e*.1,z,2.54,.39,.044)
  u=-1.18
  while u<1.1:
   w=random.uniform(.054,.132)
   box(random.choice([terra,cream,green,ink,jade,oak,brass,'526382']),x+u+w/2,y+e*.233,z+.044,w-.006,.095,random.uniform(.22,.34))
   if random.random()<.45:box(oat,x+u+w/2,y+e*.233,z+.114,w-.004,.10,.017)
   u+=w
 for s in [-1,1]:box(oak,x+s*1.23,y+e*.18,.02,.08,.29,height)
 box(honey,x,y,height+.02,2.54,.47,.046)
 plant(x+.77,y,height+.068,.45)
for y in [4.205,-4.18]:
 for x in [-7.56,-4.84,4.41]:shelf(x,y)
def seat(x,y,a):
 seats.append([round(x-70,4),round(26.35+y,4),round(a,5)])
def chair(x,y,s):
 for u in [-.218,.218]:
  for v in [-.207,.207]:cyl(dark,x+u,y+v,.012,.034,.39)
 box(oak,x,y,.372,.54,.52,.066,.04)
 box(green,x,y,.438,.51,.47,.045,.055)
 box(oak,x,y+s*.243,.425,.53,.06,.468,.025)
 box(honey,x,y+s*.243,.876,.55,.08,.055,.03)
 block(x,y,.54,.56,.93);seat(x,y,pi if s>0 else 0)
for x in [-2.6,.1,3.18,5.545]:
 for s in [-1,1]:
  y=s*1.94
  cyl(ink,x,y,.014,.305,.055);cyl(dark,x,y,.06,.064,.672)
  cyl(honey,x,y,.732,.465,.06,1,28);block(x,y,.89,.89,.79)
  cup(x+.19,y,.793)
  box(green,x-.145,y,.794,.24,.32,.028)
  box(cream,x-.145,y,.822,.214,.305,.026)
  chair(x,y+s*.89,s)
# Lounge has a clear central aisle, plus one open approach beside each sofa.
for s in [-1,1]:
 y=s*1.96
 box('c28557',-8.175,y,.014,4.58,2.92,.011,.15)
 box(oat,-8.175,y,.026,4.35,2.72,.009,.14)
 for j in [-1,1]:box(terra,-8.175,y+j*1.26,.036,4.23,.037,.006)
 for x,d in [(-9.68,1),(-6.66,-1)]:
  block(x,y,.89,2.41,.98)
  box(dark,x,y,.085,.794,2.32,.22,.066)
  box(green,x-d*.37,y,.22,.21,2.36,.794,.095)
  for a in [-1,0,1]:
   box(jade,x+d*.054,y+a*.707,.29,.717,.694,.192,.09)
   box(green,x-d*.219,y+a*.707,.48,.199,.691,.456,.082)
   seat(x+d*.10,y+a*.707,d*pi/2)
  for i in [-1,1]:
   box(green,x,y+i*1.146,.255,.894,.17,.446,.072)
 box(oak,-8.17,y,.42,.872,1.65,.062,.117)
 for u in [-.321,.321]:
  for v in [-.67,.67]:box(dark,-8.17+u,y+v,.033,.065,.065,.391)
 block(-8.17,y,.872,1.65,.49)
 plant(-8.17,y,.484,.41);cup(-8.19,y+.56,.484)
 for i,m in enumerate([green,cream,terra]):box(m,-8.17,y-.474,.483+i*.036,.235,.31,.035)
 plant(-10.86,y,.02,1.52);block(-10.86,y,.58,.58,1.2)
for y in [-3.48,-1.74,0,1.74,3.48]:
 box(oak,-11.35,y,1.25,.096,1.17,1.57)
 box(cream,-11.29,y,1.32,.056,1.04,1.43)
 for j,col in enumerate([honey,green,terra]):
  box(col,-11.25+j*.009,y+(j-1)*.15,1.44,.012,.29,.57+.195*j)
parents={}
for name,pivot in hinges.items():
 parent=bpy.data.objects.new(name,None);parent.location=pivot
 bpy.context.collection.objects.link(parent);parents[name]=parent
for key,(verts,faces) in geo.items():
 tag,_,color=key.rpartition('_')
 if tag:
  px,py,pz=hinges[tag]
  verts=[(x-px,y-py,z-pz) for x,y,z in verts]
 mesh=bpy.data.meshes.new(color);mesh.from_pydata(verts,[],faces);mesh.update()
 mat=bpy.data.materials.new('Cafe_'+color)
 mat.diffuse_color=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
 mat.use_nodes=True
 shader=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
 shader.inputs['Base Color'].default_value=mat.diffuse_color
 if color==pane:
  mat.diffuse_color=(*mat.diffuse_color[:3],.18)
  shader.inputs['Alpha'].default_value=.18
  mat.surface_render_method='BLENDED'
 mesh.materials.append(mat)
 obj=bpy.data.objects.new('Cafe_'+color,mesh);bpy.context.collection.objects.link(obj)
 if tag:obj.parent=parents[tag]
(root/'layout-cafe.json').write_text(json.dumps(dict(seats=seats,solids=solids)),encoding='utf8')
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'FuTime.blend'))
bpy.ops.export_scene.gltf(filepath=str(root/'cafe.glb'),export_format='GLB',export_yup=True)
