"""广附大学城 · 室外体块 v0.1.  Run in Blender background with --factory-startup."""
from pathlib import Path
import json
import sys
from math import sin, cos, pi, hypot, atan2, radians
import random
import bpy
from mathutils import Vector

if not bpy.app.background:
    raise RuntimeError("Use Blender --background --factory-startup in a fresh process.")
out = Path(__file__).resolve().parent
venues = '--venues' in sys.argv
phase3 = venues or '--v03' in sys.argv
walk = phase3 or '--walk' in sys.argv
surfaces = []
volumes, zones, entrances = [], [], []
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.unit_settings.system = 'METRIC'
rng = random.Random(31)


def group(name):
    c = bpy.data.collections.new(name)
    sc.collection.children.link(c)
    return c


def color(name, code):
    rgb = [(int(code[i:i+2], 16)/255)**2.2 for i in (0, 2, 4)]
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.roughness = .82
    shader = mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value = (*rgb, 1)
    shader.inputs['Roughness'].default_value = .82
    return mat


ivory = color('暖白', 'fff8e9')
roof = color('屋顶', 'e9e6da')
red = color('赭红', 'b55641')
gold = color('金色', 'ffd276')
glass = color('窗带', '506877')
concrete = color('基座', 'd6d4c5')
road = color('园路', 'f1e8d6')
asphalt = color('路面', '849096')
grass = color('草地', 'afc995')
darkgrass = color('草坪', '80ad70')
court = color('球场', '399d93')
water = color('水面', '55b8cf')
track = color('跑道', 'ce644c')
leaves = [color('树冠'+str(i), s) for i,s in enumerate(('548768','78a369','93b977','67956f'))]


def link(name, data):
    ob = bpy.data.objects.new(name, data)
    col.objects.link(ob)
    return ob


# Combine only pieces of the same landmark. Keep a local pivot per building.
class Part:
    def __init__(self, name, x=0, y=0, angle=0):
        self.name, self.origin, self.angle = name, (x,y,0), angle
        self.verts, self.faces, self.mats, self.ids = [], [], [], []
        self.solids = []

    def solid(self, pts, z, h, mat, taper=1):
        pts = list(pts)
        n, k = len(pts), len(self.verts)
        if sum(x*v-y*u for (x,y),(u,v) in zip(pts,pts[1:]+pts[:1])) < 0:
            pts.reverse()
        if walk and z < 1.95 and z+h > .001 and not getattr(self, 'manual', False):
            top = z+h
            if mat == water or top > .41 or self.name.startswith('广场雕塑'):
                top = -1
            self.solids.append((pts,top, z+h if mat != water else 99))
        elif venues and 1.95 <= z < 4.6 and h>.14 and not getattr(self, 'manual',False):
            self.solids.append((pts,-2,(z,z+h)))
        cx,cy = (sum(a)/n for a in zip(*pts))
        self.verts.extend((x,y,z) for x,y in pts)
        self.verts.extend((cx+(x-cx)*taper,cy+(y-cy)*taper,z+h) for x,y in pts)
        self.faces.extend([tuple(range(k+n-1,k-1,-1)),tuple(range(k+n,k+2*n))])
        for i in range(n):
            a,b = k+i,k+(i+1)%n
            self.faces.append((a,b,b+n,a+n))
        if mat not in self.mats:
            self.mats.append(mat)
        self.ids.extend([self.mats.index(mat)]*(n+2))

    def box(self,x,y,w,d,z,h,m,a=0):
        c,s = cos(a)/2, sin(a)/2
        self.solid([(x+i*c-j*s,y+i*s+j*c) for i,j in
                    ((-w,-d),(w,-d),(w,d),(-w,d))],z,h,m)

    def disk(self,x,y,r,z,h,m,n=48,taper=1):
        self.solid([(x+r*cos(i*2*pi/n),y+r*sin(i*2*pi/n)) for i in range(n)],z,h,m,taper)

    def path(self,pts,w,z,m,h=.035):
        for (x,y),(u,v) in zip(pts,pts[1:]):
            self.box((x+u)/2,(y+v)/2,hypot(u-x,v-y)+.025,w,z,h,m,atan2(v-y,u-x))

    def finish(self):
        c,s = cos(self.angle),sin(self.angle)
        for pts,top,extent in self.solids:
            poly = [[round(x*c-y*s+self.origin[0],3),round(y*c+x*s+self.origin[1],3)] for x,y in pts]
            if top==-2:
                volumes.append([round(extent[0],3),round(extent[1],3),poly,0])
            elif venues and top==-1:
                surfaces.append([-1,poly,round(extent,3)])
            else:
                surfaces.append([round(top,3),poly])
        data = bpy.data.meshes.new(self.name)
        data.from_pydata(self.verts,[],self.faces)
        for mat in self.mats:
            data.materials.append(mat)
        data.polygons.foreach_set('material_index',self.ids)
        assert not data.validate(), self.name
        data.update()
        obj = link(self.name,data)
        obj.location = self.origin
        obj.rotation_euler.z = self.angle
        return obj


col = group('01  场地与园路')
boundary = [(-282,-73),(177,-73),(236,-55),(207,7),(170,66),(115,122),
            (55,153),(-1,177),(-66,211),(-125,268),(-152,305),(-248,270),
            (-245,186),(-255,110),(-260,10)]
p = Part('校园底板')
p.solid(boundary,-3.5,3.5,grass)
p.box(0,0,4000,4000,-4.1,.5,color('背景','e0e8e6'))
p.path(boundary+[boundary[0]],2,.005,road)
p.box(-51,-80,462,14,-2,2,asphalt)
for x in range(-278,177,10):
    p.box(x,-80,5,.22,0,.02,ivory)
p.finish()
p = Part('主环路与支路')
for w,pts in [
    (7,[(-129,-72),(-129,100),(-123,119),(-90,186),(-73,214)]),
    (6,[(-255,15),(-129,15),(0,15)]),
    (6,[(-129,-10),(-16,-10)]),
    (5,[(-123,119),(-52,113),(10,98),(47,75),(78,28),(73,-11),(20,-11)]),
    (5,[(-47,15),(-47,73),(-23,113),(-11,180)]),
    (5,[(36,82),(55,153)]),(5,[(53,-73),(53,-12)]),
    (5,[(78,28),(95,68),(164,68)]),(5,[(82,5),(202,5)]),
    (5,[(-129,42),(-47,42)]),(5,[(-129,82),(-38,82)])]:
    p.path(pts,w,.02+.00005*len(p.faces),road)
    for x,y in pts[1:-1]:
        p.disk(x,y,w/2,.042,.035,road,16)
p.box(0,-49,29,52,.045,.045,road)
p.disk(0,0,27,.05,.06,road,96)
p.disk(0,0,18,.11,.13,concrete,96)
p.disk(0,0,16.7,.24,.09,darkgrass,96)
for x,y,r in [(52,12,6),(56,20,5),(55,25,6),(50,31,5)]:
    p.disk(x,y,r,.025+.00004*len(p.faces),.04,water)
p.finish()


def block(name,x,y,w,d,floors,angle=0):
    b = Part(name,x,y,radians(angle))
    h = floors*3.7
    b.box(0,0,w,d,0,h,ivory)
    for i in range(floors):
        for side in (-1,1):
            b.box(0,side*d/2,w-2,.12,1+i*3.7,2.05,glass)
    for j in range(1,round(w/5)):
        b.box(w*(j/round(w/5)-.5),0,.32,d+.25,0,h,ivory)
    for side in (-1,1):
        b.box(side*(w/2-.8),0,1.7,d+.32,0,h+.35,red)
    b.box(0,0,w+1,d+1,h,.5,ivory)
    b.box(0,0,w-1,d-1,h+.5,.1,roof)
    b.box(w*.28,0,5,5,h+.6,1.7,concrete)
    return b.finish()


col = group('02  行政楼与图书馆')
p = Part('行政楼 · 弧形正立面')
def arc(r,depth,z,h,mat,limit=.84,n=32):
    for i in range(n):
        t = -limit+(i+.5)*2*limit/n
        p.box(r*sin(t),r*cos(t),2*r*limit/n+.05,depth,z,h,mat,-t)

arc(52,12,0,25.5,ivory)
for i in range(7):
    arc(45.9,.22,i*3.6+.85,2.25,glass)
    arc(45.55,.6,i*3.6+3.25,.28,ivory)
arc(52,13.4,25.5,.6,roof)
arc(45,1.4,29,.65,ivory)
for i in range(-14,15):
    t = i*.059
    r = 45.4
    p.box(r*sin(t),r*cos(t),.42,.84,0,29 if i%2==0 else 25.5,ivory,-t)
    if abs(i)==14:
        p.box(52*sin(t),52*cos(t),3,13.1,0,29.6,red,-t)
for x in (-8,8):
    p.box(x,43.6,1.1,1.65,11,8.7,red)
for z in (11,19):
    p.box(0,43.6,17,1.7,z,1.6,red)
p.finish()
block('图书馆',0,67,78,14,6)
for x in (-19,19):
    block('馆前连廊',x,56,8,13,3,90)

col = group('03  教学区')
for i,(x,y,w) in enumerate([(-80,-45,75),(-80,-16,74),(-86,28,63),(-86,66,63),(-80,102,74)]):
    block('教学区排楼 %02d'%(i+1),x,y,w,12,5)
for x,y,d in [(-81,-31,19),(-77,4,38),(-72,47,29),(-82,84,25)]:
    block('教学连廊',x,y,d,7,4,90)

col = group('04  生活区与文体建筑')
for i,(x,y) in enumerate([(157,-25),(137,37)]):
    if phase3:
        continue  # Built as open courtyards in residences.py
    for s in (-1,1):
        block('学生公寓 %s · 排楼'%('AB'[i]),x,y+s*15,61,11,6)
        block('公寓端楼',x+s*26,y,20,9,5,90)
block('公寓连接楼',179,6 if venues else 4,19.5 if venues else 23,9,4,90)
block('沿街楼',84,-41,45,14,4)
block('综合楼',95,85,81,11,4)
block('综合楼后翼',75,113,45,10,4)
for x in (56,94):
    block('综合楼侧翼',x,99,19,8,4,90)
if not venues:
    block('食堂',-3,138,68,34,3,-5)
    block('礼堂',-66,158,48,56,4,-24)
    block('体育馆',-165,-24,51,60,4)
p = Part('田径场看台',-125,153,radians(66))
for j in range(8):
    p.box(0,5-j*1.4,87,1.39,0,1+j*.56,ivory if j%2 else red)
for j in range(-4,5):
    p.box(j*10,-4.6,.55,.55,4,6,ivory)
p.box(0,-.5,89,12,10,.6,ivory)
p.finish()

col = group('05  运动场地')
p = Part('田径场与足球场',-176,170,radians(-24))
def stadium(r,z,m):
    pts = [(r*cos(i*pi/40), 51+r*sin(i*pi/40)) for i in range(41)]
    p.solid(pts+[(-x,-y) for x,y in pts],z,.016,m)

stadium(40.8,0,track)
for i in range(9):
    r = 40.35-i*1.17
    stadium(r,.017+i*.034,ivory)
    stadium(r-.11,.034+i*.034,track)
stadium(30.7,.325,darkgrass)
for i in range(5):
    p.box(0,-46+i*20.4,58,10.2,.341,.012,grass)
p.path([(-29,-51),(29,-51),(29,51),(-29,51),(-29,-51)],.32,.355,ivory)
p.path([(-29,0),(29,0)],.3,.355,ivory)
p.path([(9*cos(i*pi/24),9*sin(i*pi/24)) for i in range(49)],.3,.355,ivory)
for s in (-1,1):
    for w,d in [(18,15),(9,5)]:
        p.path([(-w,s*51),(-w,s*(51-d)),(w,s*(51-d)),(w,s*51)],.3,.355,ivory)
    p.box(0,s*52,7.3,1.9,.35,2.3,ivory)
p.finish()

p = Part('篮球场组',-192,52)
p.box(0,0,93,64,0,.1,red)
for x in (-36,-18,0,18,36):
    for y in (-15.5,15.5):
        p.box(x,y,17,30,.1,.06,court)
        if venues:
            for end in (-1,1):
                p.box(x,y+end*11.1,4.9,5.8,.16,.009,track)
        p.path([(x+i,y+j) for i,j in [(-7.5,-14),(7.5,-14),(7.5,14),(-7.5,14),(-7.5,-14)]],.19,.16,ivory)
        p.box(x,y,15,.19,.16,.032,ivory)
        for s in (-1,1):
            p.path([(x+6.6*cos(i*pi/20),y+s*(14-6.6*sin(i*pi/20))) for i in range(21)],.19,.16,ivory)
p.finish()
p = Part('游泳池',-212,-24)
p.box(0,0,34,60,0,.13,road)
p.box(0,0,25,50,.13,.04,water)
for i in range(1,10):
    p.box(-12.5+2.5*i,0,.12,49,.17,.04,ivory)
p.finish()

col = group('06  国医西路正门')
p = Part('门楼与门房')
p.box(-25,-69,27,5,0,3.8,red)
for x,h in [(-16,13),(-14,12),(-12,13.8)]:
    p.box(x,-69,2,5.7,0,h,red)
    p.box(x,-69,2.1,5.8,h,.11,roof)
p.box(15,-69,10,6,0,4.4,red)
p.box(15,-69,10.2,6.2,1,2.35,glass)
p.box(15,-69,10.8,6.8,3.4,.16,ivory)
p.box(15,-69,10.4,6.4,4.4,1,red)
for x in (10.5,13.5,16.5,19.5):
    p.box(x,-72.2,.21,.21,0,3.4,red)
p.finish()
p = Part('广场雕塑 · 折扇意象')
p.disk(0,0,4,.31,.8,concrete)
p.disk(0,0,2.6,1.11,.6,red)
p.box(-.85,0,.95,1,1.71,9.2,ivory)
for i in range(7):
    t = .6-i*.21
    pts = [(0,-.55),(.55,-.55),(.55,.55),(0,.55)]
    p.solid(pts,1.71+i*1.16,1.1,ivory)
    for k in range(-4,0):
        x,y,z = p.verts[k]
        p.verts[k] = (x+3.6*cos(t),y+3.6*sin(t),z+1.1+i*.19)
sculpture = p.finish()
sculpture.scale = (1.,1.,.77)
if walk:
    # The new faceted sculpture shares the same solid plinth and blocked footprint.
    bpy.data.objects.remove(sculpture, do_unlink=True)

# Convert to geometry so the .blend can travel without font files.
font_path = Path('C:/Windows/Fonts/simkai.ttf')
if font_path.exists():
    font = bpy.data.fonts.load(str(font_path))
    def lettering(name,body,x,y,z,size,m,spacing=1):
        curve = bpy.data.curves.new(name,'FONT')
        curve.font,curve.body,curve.size = font,body,size
        curve.align_x,curve.align_y = 'CENTER','CENTER'
        curve.space_character,curve.extrude = spacing,.035
        curve.materials.append(m)
        ob = link(name,curve)
        ob.location,ob.rotation_euler = (x,y,z),(pi/2,0,0)
        bpy.context.view_layer.objects.active = ob
        ob.select_set(True)
        bpy.ops.object.convert(target='MESH')
        ob.select_set(False)
    school = '广州大学附属中学'
    lettering('门柱校名','\n'.join(school),-14,-71.93,7.7,1.03,gold)
    for i,ch in enumerate(school):
        t = (i-3.5)*.127
        lettering('楼顶校名',ch,45*sin(t),45*cos(t),31.15,3.3,red)
    lettering('楼前标语上联','托起明天的太阳',0,42.7,19.81,1.32,gold,1.5)
    lettering('校训下联','做最好的自己',0,42.7,11.81,1.32,gold,1.5)
    bpy.data.fonts.remove(font)

col = group('07  绿化示意')
p = Part('行道树 · 示意')
def row(a,b,n,r=3.4):
    for i in range(n):
        t = i/max(1,n-1)
        x,y = [u+(v-u)*t+rng.uniform(-.56,.56) for u,v in zip(a,b)]
        d = r*rng.uniform(.78,1.16)
        m = rng.choice(leaves)
        if venues:
            # Keep the tree row behind A clear of its ground-floor bedrooms.
            if 123<x<192 and -14<y<0:
                if abs(x-157)<4 or x>171:continue
                y+=6.5
            if 102<x<172 and 58<y<62:
                if abs(x-137)<4:continue
                y+=2.8
            if abs(x+165)<5 and y<-58:continue
            if abs(x+82)<5 and 115<y<123:continue
        p.disk(x,y,.27,0,d*1.5,bark if walk else concrete,7)
        p.disk(x,y,d*.61,d,.8*d,m,9,1/.61)
        p.disk(x,y,d,1.8*d,.99*d,m,9,.29)
        if walk and abs(x)<60 and -72<y<44:
            for j in range(6):
                angle = 2*pi*j/6+.4*x
                u,v = x+d*.82*cos(angle),y+d*.82*sin(angle)
                r = d*(.54+.12*cos(j*x))
                z = d*(1.22+.2*cos(y*j))
                shade = leaves[(j+int(x))%4]
                p.disk(u,v,.6*r,z,.62*r,shade,7,1.67)
                p.disk(u,v,r,z+.62*r,1.15*r,shade,7,.38)
if walk:
    bark = color('树干','694636')
for a,b in [((-275,-65),(-146,-65)),((-120,-64),(-25,-64)),
            ((25,-64),(164,-64)),((-250,80),(-247,1)),((-246,139),(-192,265)),
            ((-138,-57),(-138,86)),((45,-55),(45,5)),((-32,-49),(-32,15)),
            ((92,-6),(175,-6)),((95,60),(155,60)),((-96,120),(-48,117)),
            ((-107,226),(-155,280)),((-236,256),(-214,280)),((3,164),(37,151)),
            ((195,-34),(169,44)),((-235,210),(-232,248)),((21,92),(65,54))]:
    row(a,b,max(3,int(hypot(b[0]-a[0],b[1]-a[1])/8)))
for x in (-20,20):
    row((x,-59),(x,-25),5,4.8)
row((67,8),(60,38),5)
row((-60,195),(-40,184),4,2.8)
if walk:
    for side in (-1,1):
        row((23*side,-76),(53*side,-76),4,5)
        row((36*side,-58),(35*side,-23),5,4.5)
p.finish()

if walk:
    # Additional detail uses the same mesh and collision helpers as the base model.
    detail = out/'walk'/'detail.py'
    exec(compile(detail.read_text(encoding='utf-8'),str(detail),'exec'))
    if phase3:
        homes = out/'walk'/'residences.py'
        exec(compile(homes.read_text(encoding='utf-8'),str(homes),'exec'))
    if venues:
        for filename in ('architecture','sports','interiors'):
            module=out/'walk'/(filename+'.py')
            exec(compile(module.read_text(encoding='utf-8'),str(module),'exec'))

col = group('08  视角与日光')
def camera(name, position, target):
    cam = link(name,bpy.data.cameras.new(name))
    cam.location = position
    cam.rotation_euler = (Vector(target)-Vector(position)).to_track_quat('-Z','Y').to_euler()
    cam.data.clip_end = 3000
    return cam

overview = camera('01 · 全校鸟瞰',(87,-568,805),(-29,100,0))
overview.data.type = 'ORTHO'
overview.data.ortho_scale = 602
gate = camera('02 · 正门',(-1,-104,3.2),(0,0,14))
gate.data.lens = 27
plan = camera('03 · 平面',(-23,110,670),(-23,110,0))
plan.data.type = 'ORTHO'
plan.data.ortho_scale = 610
if phase3:
    courtyard = camera('04 · 公寓庭院',(142,-25,2.35),(175,-25,9.7))
    courtyard.data.lens = 24
if venues:
    for n,(b,where,look) in enumerate(views,5):
        shot=camera('%02d · '%n+b.name,b.xyz(*where),b.xyz(*look))
        shot.data.lens=20
        shot.data.clip_start=.035
sc.world = bpy.data.worlds.new('晴空')
sc.world.color = (.69,.82,1)
sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.52,.74,1,1)
sc.world.node_tree.nodes['Background'].inputs[1].default_value = .85
sun = link('日光',bpy.data.lights.new('日光','SUN'))
sun.data.energy = 3.4
sun.data.angle = radians(8)
sun.rotation_euler = Vector((.55,.65,-1)).to_track_quat('-Z','Y').to_euler()
sc.render.engine = 'CYCLES'
sc.cycles.samples = 5
sc.cycles.max_bounces = 2
sc.cycles.use_denoising = True
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.resolution_percentage = 100
sc.render.resolution_x,sc.render.resolution_y = 1440,960
sc.render.image_settings.file_format = 'PNG'
sc.camera = overview
sc.render.filepath = '//campus.png'
sc['版本说明'] = '第一阶段 · 校园外景示意。尺寸、层数、绿化均为估计。'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.clip_end = 3000
            space.shading.color_type = 'MATERIAL'
            space.overlay.show_overlays = False
            rv = space.region_3d
            rv.view_location = (-34,100,0)
            rv.view_rotation = overview.rotation_euler.to_quaternion()
            rv.view_distance = 340
            rv.view_perspective = 'ORTHO'
bpy.context.preferences.filepaths.save_version = 0
if walk:
    sc['版本说明'] = '第二阶段 · 正门与行政楼外景步行样板。建筑尺度和景观为估计。'
    sc.camera = gate
    sc.render.filepath = '//gate_v02.png'
    gate.location = (-1,-98,3.2)
    gate.rotation_euler = (Vector((0,0,12))-gate.location).to_track_quat('-Z','Y').to_euler()
    if phase3:
        sc['版本说明'] = '第三阶段 · 公寓双梯组及院廊、圆广场标志。非实测模型。'
        sc.camera = courtyard
        sc.render.filepath = '//courtyard_v03.png'
    if venues:
        sc['版本说明']='大学城校区 · 室内漫游。室内陈设、通道和部分尺度为视觉近似。'
        sc.camera=overview
        sc.render.filepath='//campus_interiors.png'
    version='interiors' if venues else 'v03' if phase3 else 'v02'
    bpy.ops.wm.save_as_mainfile(filepath=str(out/('GDFZ_'+version+'.blend')), compress=True)
    work = out/'.work'
    work.mkdir(exist_ok=True)
    (work/'layout.json').write_text(json.dumps(dict(boundary=boundary, surfaces=surfaces,
        volumes=volumes,zones=zones,entrances=entrances),separators=(',',':')))
    result = bpy.ops.export_scene.gltf(filepath=str(work/'campus.glb'),export_format='GLB',
        export_cameras=False, export_lights=False, export_animations=False, export_yup=True)
    assert 'FINISHED' in result
else:
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'GDFZ_v01.blend'), compress=True)
for cam,name in ([] if venues else [(courtyard,'courtyard_v03')] if phase3 else
                 [(gate,'gate_v02')] if walk else [(overview,'campus'),(gate,'gate')]):
    if cam == gate:
        # Extend the foreground beyond the diorama just for this street-level view.
        p = Part('校外路面延伸')
        p.box(-51,-98,462,22,-2,2,asphalt)
        p.finish()
    sc.camera = cam
    sc.render.filepath = str(out/(name+'.png'))
    bpy.ops.render.render(write_still=True)
