"""Exterior approximations from the dormitory lift plan and campus photographs."""
col = group('12  学生公寓 · 内院与电梯')
terracotta = color('公寓红砖','c46e54')
shade = color('廊下墙面','e5e5df')
pane = color('井道玻璃','7393a0')
deep = color('井道阴影','354852')
mint = color('庭院球场','70b8aa')
brick = color('庭院边线','cc9f79')

def residence(letter, cx, cy):
    # Two six-storey dormitory wings. The open ground passage, roof details,
    # exact bay spacing and landscape are inferred, not surveyed.
    name = '学生公寓 '+letter
    level = 3.55
    p = Part(name+' · 内院铺地',cx,cy)
    p.box(0,0,62,42,0,.077,concrete)
    p.box(0,0,41,18,.077,.014,mint)
    for s in (-1,1):
        p.box(0,7.9*s,31,.105,.091,.006,ivory)
        p.box(15.5*s,0,.105,15.9,.091,.006,ivory)
        p.box(0,24*s,4.8,7,0,.086,road)
        p.box(0,19*s,5.8,.2,.077,.06,brick)
    p.box(0,0,.11,15.8,.091,.006,ivory)
    p.finish()
    for s in (-1,1):
        p = Part(name+' · 排楼',cx,cy)
        if not venues:
            for side in (-1,1):
                p.box(side*16.75,s*16.2,27.5,8.8,.077,3.52,ivory)
        p.box(0,s*16.2,61,8.8,level,5*level,shade)
        p.box(0,s*15,62,12,6*level,.35,ivory)
        p.box(0,s*20.68,61,.28,6*level,.98,terracotta)
        for side in (-1,1):
            p.box(side*29.65,s*16.2,1.8,9.25,0,21.72,terracotta)
        for k in range(6):
            if k==0 and venues:
                continue
            z=k*level
            for bay in range(-6,7):
                if k==0 and bay==0: continue
                x=bay*4.43
                p.box(x,s*20.68,3.82,.18,z+.84,1.86,glass)
                p.box(x,s*20.81,.075,.14,z+.84,1.86,silver)
                p.box(x-1.08,s*11.76,1.03,.12,z+.08,2.45,metal)
                p.box(x+.68,s*11.76,1.86,.12,z+1.26,1.13,glass)
            if k:
                p.box(0,s*10.37,59,2.95,z,.21,ivory)
                p.box(0,s*9.16,58,.32,z+.2,1.04,terracotta)
                p.box(0,s*9.16,58,.4,z+1.24,.085,ivory)
        for j in (-3,-2,-1,1,2,3):
            p.box(j*7.1,s*9.35,.33,.42,0,21.35,ivory)
        p.finish()
        p = Part(name+' · 端部连廊',cx,cy)
        p.box(26*s,0,8.8,24,0,21.3,shade)
        p.box(26*s,0,10,24,21.3,.36,ivory)
        for k in range(6):
            z=k*level
            p.box(30.45*s,0,.16,21,z+.95,1.69,glass)
            p.box(21.5*s,0,.23,21,z+1.3,1.19,glass)
            if k:
                p.box(20.58*s,0,2.2,19,z,.21,ivory)
                p.box(19.7*s,0,.32,18.6,z+.2,1.04,terracotta)
                p.box(19.7*s,0,.41,18.6,z+1.24,.09,ivory)
        p.finish()

        # 2023 permit drawing gives a 3.00 × 8.20 m pair, H=22.05 m.
        p = Part(name+' · 双梯组 '+('1' if s<0 else '2'),cx+18*s,cy)
        p.box(0,0,3,8.2,0,21.84,pane)
        p.box(0,0,3.31,8.51,21.84,.21,ivory)
        for j in range(-4,5):
            p.box(-1.52*s,j*1.009,.095,.085,0,21.84,silver)
        for side in (-1,1):
            p.box(-1.57*s,side*1.08,.12,1.98,0,21.45,deep)
            p.box(-1.66*s,side*1.08,.09,1.68,.08,2.54,silver)
            p.box(-1.72*s,side*1.08,.04,.04,.08,2.54,metal)
            p.box(-1.69*s,side*1.08,.05,.48,2.73,.19,metal)
            p.box(-1.68*s,side*2.12,.12,.14,.08,21.58,ivory)
            p.box(0,side*4.1,.11,.08,0,21.84,silver)
        for j in range(1,13):
            p.box(0,0,3.13,8.29,j*level/2,.085,silver)
            if j%2==0:
                p.box(-1.68*s,0,.13,4.24,j*level/2,.35,silver)
        obj=p.finish()
        obj['电梯台数']=2
        obj['尺寸依据']='穗规划资源建证〔2023〕3476号附图，B 栋按配套示意。'

residence('A',157,-25)
residence('B',137,37)

col = group('13  圆广场 · 校园标志')
p = Part('广场字台与绿篱')
p.box(0,-6.35,5.42,.8,.33,.58,clay)
p.box(0,-6.35,5.66,.91,.91,.08,ivory)
p.box(0,-5.7,8.42,.53,.33,1.34,green)
p.finish()
if font_path.exists():
    font = bpy.data.fonts.load(str(font_path))
    lettering('广场 I','I',-1.85,-6.44,1.65,1.82,ivory)
    lettering('广场 GF','GF',1.08,-6.44,1.65,1.82,ivory,1.08)
    bpy.data.fonts.remove(font)
p = Part('广场红心')
heart = color('中国红','c61d30')
outline = []
for i in range(48):
    t=2*pi*i/48
    outline.append((.69*sin(t)**3,.043*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t))))
p.solid(outline,0,.17,heart)
# The vertical sign is supported by the plinth, which already carries its collision.
p.solids.clear()
obj=p.finish()
obj.location=(-.69,-6.37,1.72)
obj.rotation_euler.x=pi/2
