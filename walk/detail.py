"""Phase 2 landmarks, evaluated in campus.py when --walk is selected."""
col = group('09  正门细部与铺地')
metal = color('深灰金属','394859')
silver = color('铝框','bac7cb')
grout = color('石缝','abacaa')
blue = color('门牌蓝','1d5188')
clay = color('红石','8f4035')
green = color('冬青','477b4e')
flower = color('簕杜鹃','de5280')
warm = color('路灯罩','fff7ce')
p = Part('红石门楼分格与铭牌')
for x in (-17,-15,-13,-11):
    p.box(x,-71.88,.042,.05,0,12,silver)
for j in range(1,10):
    p.box(-14,-71.88,6,.04,j*1.31,.031,silver)
    p.box(-10.98,-69,.045,5.68,j*1.31,.031,silver)
for j in range(6):
    for k in range(3):
        p.box(-17.9-j*1.56,-71.55,1.43,.08,.7+k*.76,.64,metal)
        for dz in (.07,-.07):
            p.box(-17.9-j*1.56,-71.62,.94,.03,.7+k*.76+dz,.037,gold)
p.box(15,-72.43,10.6,.26,4.27,.86,clay)
for j in range(8):
    p.box(10.65+j*1.24,-72.3,.04,.1,1,2.38,silver)
for x in (10,20):
    p.box(x,-69,.35,6.4,0,4.5,red)
p.box(18,-72.45,.9,.09,2.58,.63,blue)
for x in (-9,8):
    for j in range(5):
        p.box(x+.28*j,-69,.11,.94,0,1.18,silver)
        p.box(x+.28*j,-69,.14,.98,1.18,.12,metal)
    for z in (.18,1):
        p.box(x+.56,-69,1.32,.78,z,.1,metal)
for side in (-1,1):
    for j in range(7):
        x = side*(5.7+.65*j)
        p.disk(x,-73.65,.16,0,.74,metal,10,.8)
        p.disk(x,-73.65,.15,.55,.07,gold,10)
    for x in range(21 if side==1 else 39,110):
        p.box(side*x,-70,.06,.08,0,1.87,metal)
    for z in (.2,1.73):
        p.box(side*65,-70,90,.15,z,.13,metal)
p.finish()
if font_path.exists():
    font = bpy.data.fonts.load(str(font_path))
    lettering('国医西路门牌','31',18,-72.51,2.58,.44,ivory)
    bpy.data.fonts.remove(font)

p = Part('步道石板与铺装')
p.box(0,-78,25.8,7.58,0,.063,asphalt)
for i in range(-9,10):
    p.box(i*1.3,-78,.61,6.9,.063,.012,ivory)
for x in (-13.4,-12.8,12.8,13.4):
    p.box(x,-48,.27,50,.09,.024,clay)
for y in range(-72,-26,2):
    p.box(0,y,25.4,.027,.091,.005,grout)
for x in range(-12,13,2):
    p.box(x,-50,.021,46,.091,.004,grout)
p.box(0,34,23,22,.015,.08,road)
for j in range(3):
    p.box(0,39.5+j,21,1.03,.095,.09*(j+1),concrete)
p.box(0,43.4,21,3,.095,.27,concrete)
for i in range(96):
    a = 2*pi*i/96
    for r in (19.1,25.6):
        p.box(r*sin(a),r*cos(a),r*.067,.21,.111,.01,clay,-a)
    p.box(22.2*sin(a),22.2*cos(a),.046,6.3,.111,.009,grout,-a)
p.finish()

col = group('10  主楼入口与立面')
p = Part('行政楼雨棚、腰线与窗框')
for j in range(-13,14):
    t = (j+.5)*.059
    p.box(45.57*sin(t),45.57*cos(t),.095,.17,.6,24.6,silver,-t)
    if j%2:
        p.box(47.6*sin(t),47.6*cos(t),.26,5.6,28.65,.37,ivory,-t)
for i in range(7):
    arc(45.7,.12,2.37+i*3.6,.1,silver)
for i in (0,1):
    arc(45.1,.54,.4+3.6*i,.53,clay)
p.box(0,41.8,20,5.1,4.1,.44,ivory)
p.box(0,39.23,20.3,.19,4.1,.4,red)
p.box(0,44,14,.36,.36,3.78,glass)
for i in range(-5,6):
    p.box(i*1.39,43.8,.09,.12,.37,3.76,silver)
for i in (-9,-6,6,9):
    p.box(i,40.2,.53,.56,.27,3.87,red)
    p.box(i,40.2,.62,.65,.24,.49,metal)
p.finish()

col = group('11  灯具、座椅与花池')
p = Part('广场雕塑 · 翼与书页')
p.disk(0,0,4,.31,.8,concrete)
p.disk(0,0,2.6,1.11,.6,red)
def facet(points,front,shade):
    # Vertical panels of folded metal, with the ridge offset toward the entrance.
    start = len(p.verts)
    for offset in (0,.42):
        p.verts.extend((x,y+offset,z) for (x,z),y in zip(points,front))
    if shade not in p.mats:
        p.mats.append(shade)
    for face in ((0,1,2),(5,4,3),(0,3,4,1),(1,4,5,2),(2,5,3,0)):
        p.faces.append(tuple(start+i for i in face))
        p.ids.append(p.mats.index(shade))

facet([(-.42,1.65),(-.42,9.55),(-2.84,10.21)],[-.35]*3,ivory)
facet([(-.67,1.68),(-.42,1.68),(-1.59,4.41)],[-.39]*3,ivory)
for j in range(3):
    p.disk(0,0,.68,6.61+j*.28,.14,metal,24)
edge=[(.26,1.65),(1.68,1.8),(2.86,2.86),(2.55,4.26),(2.92,5.16),
      (2.35,6.16),(2.42,7.12),(1.82,7.59),(1.56,9.14),(.26,9.8)]
for i,(a,b) in enumerate(zip(edge,edge[1:])):
    facet([(.24,4.28),a,b],[-.62,(-.86 if i%2 else .25),(.25 if i%2 else -.86)],ivory if i%2==0 else silver)
p.finish()

p = Part('广场景观设施')
def lightpost(x,y):
    p.disk(x,y,.22,0,.56,metal,10)
    p.disk(x,y,.088,.56,3.9,metal,10,.76)
    p.disk(x,y,.18,4.46,.64,warm,8,1.63)
    p.disk(x,y,.36,5.1,.15,metal,8,.36)

for s in (-1,1):
    for y in (-62,-48,-34):
        lightpost(14*s,y)
        p.box(s*16.9,y+3,3.7,12.8,0,.46,concrete)
        p.box(s*16.9,y+3,3.4,12.4,.46,.65,green)
        for j in range(20):
            p.disk(s*rng.uniform(15.5,17.8),rng.uniform(y-2.6,y+8.6),
                   rng.uniform(.24,.54),1,.27,flower if j%3==0 else leaves[2],7,.62)
    for y in (-14,0,14):
        x = (27.8 if not y else 24.6)*s
        lightpost(x,y+3)
        for v in (-1.2,1.2):
            p.box(x,y+v,.69,.13,0,.48,metal)
        for j in range(4):
            p.box(x+s*(.18*j-.25),y,.15,3,.48,.09,clay)
        p.box(x+.4*s,y,.12,3,.56,.48,clay)
for j in range(48):
    a = j*pi/24
    p.disk(5.3*sin(a),5.3*cos(a),.56,.33,.5,flower if j%3 else leaves[1],8,.7)
p.finish()
