"""Enterable canteen, auditorium and ground-floor residential samples."""
col=group('16  知味楼 · 三层食堂')
tile=color('方砖','dbe0dc')
mintwall=color('浅绿墙面','c2ddd0')
citrus=color('果绿','90ad4e')
carrot=color('食材橘','eb733e')
lacquer=color('漆红','b52a26')
cloth=color('桌垫','e8dbbb')
bronze=color('古铜','af7047')


def dining_set(seat):
    p=Detail('餐桌与四人座')
    p.box(0,0,1.67,.81,.733,.066,enamel)
    p.box(0,0,1.59,.756,.651,.082,oak)
    for s in (-1,1):
        p.box(s*.61,0,.12,.12,.05,.62,metal)
        p.box(s*.61,0,.25,.65,0,.05,ink)
        for t in (-1,1):
            x,y=s*.435,t*.692
            p.box(x,y,.446,.438,.435,.071,seat)
            p.box(x,y+.214*t,.446,.058,.49,.364,seat)
            for j in (-1,1):
                p.box(x+.169*j,y,.047,.322,0,.047,metal)
                p.box(x+.169*j,y+.1*t,.043,.049,.038,.407,metal)
    p.box(0,0,.215,.125,.8,.104,timber)
    p.box(0,0,.154,.018,.9,.045,ivory)
    return finish_asset(p)


def food_trays():
    p=Detail('保温餐盘与菜品')
    for j,m in enumerate((amber,citrus,carrot,timber,green,ruby,cream)):
        x=j*.589-1.77
        p.box(x,0,.56,.71,0,.114,silver)
        p.box(x,0,.485,.637,.114,.031,m)
        for k in range(9):
            p.disk(x+.144*(k%3-1),.169*(k//3-1),.077,.144,.069,m if k%4 else cream,7,.65)
        p.rod((x+.09,-.17,.16),(x+.09,-.44,.268),.014,ivory)
    return finish_asset(p)


dining=[dining_set(colour) for colour in (timber,turq,amber)]
trays=food_trays()
food=Building('知味楼',-3,138,-5,68,34,[.145,5.55,10.41],'food')
food.shell(15.33,[tile,cream,mintwall],turq,8)
food.stop('知味楼',0,-23,z=0,indoor=False)
food.stop('一楼餐厅',0,-10,z=.145)
food.stop('二楼档口',0,3,z=5.55)
food.stop('三楼餐厅',0,-10,z=10.41)
views.append((food,(-3,-9,1.87),(-6,13,2.06)))
menus=[['蒸点','风味早餐','岭南小炒','广式烧味','家常菜','汤粥','蔬果'],
       ['广式蒸笼','烧腊','铁板厨房','特色粉面','煲仔饭','西式面点','鲜果'],
       ['时令蔬菜','炖汤','南北风味','知味小厨','健康轻食','烘焙','饮品']]
for k,z in enumerate(food.levels):
    p=food.section(str(k+1)+'F · 取餐与就餐区')
    h=[5.55,10.41,15.33][k]-z
    colour=[turq,red,poolblue][k]
    for i in range(-15,16):
        p.box(i*2,0,.018,33.6,z+.001,.004,grout)
    for j in range(-8,9):
        p.box(0,j*2,67.6,.018,z+.001,.003,grout)
    for i,title in enumerate(menus[k]):
        x=-26+7.4*i
        y=12.54
        food.solid(x,y,7.36,1.33,z,1.01,timber)
        p.box(x,y-.69,7.32,.09,z+.22,.58,colour)
        p.box(x,y,7.39,1.65,z+.969,.113,enamel)
        p.box(x,y-.77,7.31,.19,z+1.079,.028,silver)
        p.box(x,y-.48,7.29,.031,z+1.29,.637,daylight)
        p.box(x,y-.48,7.3,.089,z+1.91,.063,silver)
        p.box(x,y,7.36,1.81,z+2.41,.965,colour)
        p.box(x,y-.928,7.26,.07,z+2.432,.058,chalk)
        p.box(x,15.92,7.34,.51,z,2.84,lightgrey)
        food.label(title,x,y-.96,z+2.93,.59,chalk)
        food.place(trays,x,y,z+1.089)
        p.box(x+3.6,y-.42,.145,.189,z+1.06,1.51,silver)
        p.box(x+2.85,y-.45,.138,.22,z+1.055,.52,ink)
        p.box(x+2.85,y-.51,.37,.13,z+1.45,.306,metal)
        p.box(x+2.85,y-.588,.29,.021,z+1.52,.178,mint)
    food.solid(-31.92,-2,1.95,12.6,z,1.06,colour)
    p.box(-31.93,-2,2.14,12.9,z+1.06,.12,ivory)
    p.box(-32.88,-2,.39,13,z+1.14,1.88,shade)
    food.label('餐 具 回 收',-32.67,-2,z+2.5,.67,metal,pi/2)
    for i in (-8,-5,-2,1,4):
        p.box(-31.78,i,.9,1.86,z+1.18,.03,metal)
    for x in (-28,-24,-20,-16,-11,-7,-3.8,3.8,7,11,16,20):
        for j,y in enumerate((-12.2,-8.74,-5.28,-1.82,1.64,5.1)):
            if abs(x)<5 and (j in (0,5)):continue
            food.place(dining[(j+k)%3],x,y,z+.008)
            # A table top and two benches, each with a usable landing surface.
            food.collider(x,y,1.67,.812,z,.811,2)
            for s in (-1,1):food.collider(x,y+s*.715,1.37,.47,z,.86,2)
    for x in (-13.5,13.5):
        for y in (-7,5):
            food.solid(x,y,.77,.77,z,h,cream)
            p.box(x,y,.815,.815,z,1.5,timber)
            p.box(x,y,.844,.844,z+1.5,.112,colour)
            p.box(x,y,.889,.889,z+2.56,.7,colour)
    for x in range(-28,24,4):
        p.box(x,0,.109,33,z+h-.48,.23,metal)
    for x in (-24,-12,0,12,22):
        for y in (-10,-1,8):
            p.box(x,y,4.1,1.25,z+h-.626,.135,metal)
            p.box(x,y,3.99,1.14,z+h-.662,.078,chalk)
            food.fill(x,y,z+h-.77,480,6)
    p.box(22.72,-9,4.5,.28,z+2.49,.86,colour)
    food.label('楼梯  →',22.72,-9.17,z+2.92,.53,chalk)
food.p.finish()

col=group('17  礼堂 · 前厅与阶梯观众席')
seat_red=color('礼堂红','aa2639')
carpet=color('酒红地毯','813047')
upholstery=color('软包','c73842')
stagewood=color('舞台地板','ce8352')
screen_red=color('屏幕','82182b')
hall=Building('大礼堂',-66,158,-24,39,55,[.14],'hall')
hall.stop('大礼堂',0,-39,z=0,pitch=.11,indoor=False)
hall.stop('礼堂观众席',0,-13,z=3.75,pitch=-.08)
views.append((hall,(0,-14,5.65),(0,16,4.74)))
# The rear entry is raised. Use broad steps to connect it to the campus path.
entry=3.94
hall.front(-27.5,entry,39,8.4,16,cream,red)
h=hall.p
hall.solid(0,-27.5,39,.38,0,entry,red,1)
for i in range(23):
    y=-35.35+(i+.5)*.34
    z=(i+1)*entry/23
    hall.solid(0,y,12,.34,0,z,concrete,1)
    h.box(0,y-.12,11.92,.046,z,.012,brick)
for s in (-1,1):
    for x in (5.94*s,3.48*s):
        h.rod((x,-35.4,1.02),(x,-27.54,entry+1.02),.06,silver)
        hall.collider(x,-31.44,.11,7.88,0,5.01)
        for j in range(8):
            h.box(x,-35.19+j*1.08,.08,.08,.11+.54*j,1.01,silver)
    for q in range(3):
        h.box(s*(7.6+q*4.1),-27.8,3.17,.24,entry+1.32,2.42,glass)
        h.box(s*(7.6+q*4.1),-27.95,.12,.11,entry+1.32,2.42,ivory)
    hall.solid(19.5*s,0,.33,55,0,19.93,ivory)
    h.box(19.3*s,0,.23,55,0,6.72,cedar)
    for j in range(-12,13):
        h.box(19.18*s,j*2,.37,.18,0,15,timber)
        if j%2==0:
            h.box(19*s,j*2,.16,.31,6.21,2.6,goldlight)
            h.box(19.78*s,j*2,.4,1.67,4.9,9.72,glass)
hall.solid(0,27.5,39,.45,0,19.98,red)
hall.solid(0,0,40,56,19.94,.43,roof)
hall.solid(0,0,39,55,0,.14,lightgrey,1)
hall.solid(0,-21.53,38.9,12.02,0,entry,tile,1)
for s in (-1,1):
    hall.solid(s*11.7,-17.45,15.72,.32,entry,10.4,cedar)
    h.box(s*11.7,-17.66,6.29,.22,entry+1.23,2.1,ruby)
    h.box(s*11.7,-17.8,5.96,.072,entry+1.39,1.82,cream)
    hall.label('礼 堂',s*11.7,-17.86,entry+2.3,.84,red)
    hall.solid(s*12,-24,8,.82,entry,.53,oak,2)
    h.box(s*12,-24,8.13,.93,entry+.46,.124,timber)
hall.solid(0,-17.45,8,.32,entry+3.41,7,cedar)
hall.label('观 众 席',0,-17.66,entry+4.2,.86,ivory)
hall.label('出口',0,-17.25,entry+3.95,.64,chalk,pi)

def auditorium_chair():
    p=Detail('可折叠座椅')
    p.box(0,0,.53,.18,0,.096,ink)
    p.box(0,0,.1,.14,.096,.34,metal)
    p.box(0,0,.6,.49,.374,.12,seat_red)
    p.box(0,-.248,.62,.123,.42,.578,seat_red)
    p.box(0,-.26,.627,.139,.897,.116,upholstery)
    for s in (-1,1):
        p.box(.339*s,0,.049,.373,.09,.513,oak)
        p.box(.339*s,.02,.074,.47,.592,.052,ink)
    return finish_asset(p)

chair=auditorium_chair()
h=hall.section('观众席 · 前后区与两翼')
front=8.66
for i in range(20):
    gap=2 if i==13 else 0
    y=front-i*1.11-(2 if i>=13 else 0)
    z=.14+(i+1)*.19
    if gap:hall.solid(0,y+.555+gap/2,38.8,gap,0,z-.19,carpet,1)
    hall.solid(0,y,38.8,1.111,0,z,carpet,1)
    h.box(0,y+.522,38.8,.046,z,.006,oak)
    for s in (-1,1):
        for start,count in [(1.53,6),(8.65,10)]:
            for j in range(count):
                x=s*(start+j*.812)
                hall.place(chair,x,y,z,s*.18 if start>7 else 0)
            hall.collider(s*(start+.406*(count-1)+.16),y,.812*count-.32,.44,z,1.04)
        for x in (s*6.92,s*17.72):
            h.box(x,y+.423,.38,.048,z,.015,goldlight)
hall.solid(0,-15.1,38.85,1.2,0,entry,carpet,1)
h=hall.section('木舞台 · 帷幕与灯桥')
hall.solid(0,19.76,30,15.04,0,1.04,stagewood,1)
for j in range(33):
    h.box(0,12.4+j*.423,29.93,.018,1.04,.005,cedar)
for s in (-1,1):
    for j in range(5):
        hall.solid(11.94*s,10.63+j*.36,3.72,.36,.14,(j+1)*.18,stagewood,1)
    hall.solid(s*15.89,19.7,2.16,15.3,0,13.56,oak)
    for j in range(11):
        h.disk((12.44+j*.289)*s,13.47+.17*(j%2),.245,1.04,11.8,ruby if j%2 else seat_red,12)
    hall.collider(13.85*s,13.55,3.31,.62,1.04,11.8)
    for j in range(6):h.box(14.98*s,12,.7,.62,7.6+j*.5,.461,black)
    hall.solid(12.28*s,18,2.05,6.2,1.04,9.18,amber)
hall.solid(0,21.8,24.49,.56,1.04,10.13,black)
h.box(0,21.48,24.1,.1,1.41,9.43,screen_red)
h.box(0,21.411,15,.06,5.02,.054,amber)
hall.label('广州大学附属中学',0,21.33,7.08,1.85)
hall.label('做 最 好 的 自 己',0,21.33,3.83,.87,ivory)
h.box(0,13.2,30.19,1,11.8,2,ruby)
h.box(0,12.61,30,.28,12.07,1.48,black)
hall.label('托 起 明 天 的 太 阳',0,12.43,12.79,.86,goldlight)
for j in range(15):
    h.disk(-11.9+j*1.7,13.2,.19,11.72,.21,chalk)
hall.solid(-9.6,14.42,1.33,1,1.04,1.18,red)
h.box(-9.6,14.42,1.55,1.1,2.16,.16,oak)
for y in range(-22,26,6):
    h.box(0,y,39,4.6,14.31,.32,cream)
    h.box(0,y+2.23,39,.14,14.2,.12,chalk)
    for x in range(-16,17,4):
        h.disk(x,y,.25,14.19,.14,metal,12)
        h.disk(x,y,.208,14.17,.03,chalk,12)
    if y>-18:
        hall.fill(0,y,13.7,1500,10)
hall.fill(0,16,11,2000,14)
hall.fill(0,-22,12,1600,9)
h.finish()

col=group('18  学生公寓 · 一楼')
pillow=color('枕套','eef6ff')
bedding=color('床品','86a8c1')
blanket=color('叠被','577965')
mirror=color('镜面','aec6d1')


def twin_bed():
    p=Detail('黑框木纹双层床')
    for sx in (-1,1):
        for sy in (-1,1):p.disk(.51*sx,sy*1.033,.04,0,2.064,ink,8)
    for z in (.32,1.61):
        p.box(0,0,1.06,2.05,z,.083,ink)
        p.box(0,0,1,2.027,z+.08,.082,timber)
        p.box(0,0,.985,1.987,z+.162,.059,bedding)
        p.box(0,.717,.719,.404,z+.22,.118,pillow)
        p.box(0,-.647,.79,.54,z+.221,.176,blanket)
        p.box(0,-.654,.796,.55,z+.294,.015,green)
        for t in (-1,1):p.box(0,t*1.03,.99,.042,z+.294,.037,ink)
    for z in (1.87,2.05):
        p.box(.51,.302,.045,1.46,z,.04,ink)
    for u in (-.41,0,.53):p.box(.51,u,.04,.04,1.65,.39,ink)
    for u in (-.91,-.413):p.box(.553,u,.054,.042,0,1.878,ink)
    for j in range(5):p.box(.56,-.666,.06,.51,.26+j*.308,.044,ink)
    return finish_asset(p)

def wardrobe():
    p=Detail('木色双门衣柜')
    p.box(0,0,1.04,1.33,0,2.54,timber)
    p.box(.52,0,.041,.021,.04,2.49,cedar)
    p.box(.528,0,.038,1.305,1.996,.021,cedar)
    for y in (-.08,.08):p.box(.547,y,.034,.027,.88,.27,metal)
    for j in range(3):p.box(.528,0,.022,.83,.27+.065*j,.013,oak)
    return finish_asset(p)

def washing_station():
    p=Detail('一楼盥洗台')
    p.box(0,0,3.84,.67,.02,.83,timber)
    p.box(0,0,3.96,.762,.85,.089,enamel)
    for x in (-1.35,-.45,.45,1.35):
        p.box(x,0,.605,.423,.933,.027,lightgrey)
        p.box(x,0,.54,.36,.959,.008,shade)
        p.box(x,.25,.044,.044,.93,.193,silver)
        p.box(x,.17,.058,.2,1.1,.06,silver)
        for dx in (-.286,.286):p.box(x+dx,.35,.033,.125,1.476,.617,ink)
        p.box(x,.35,.56,.105,1.476,.617,mirror)
        for z in (1.476,2.093):
            for r,m,y in [(.303,ink,.35),(.27,mirror,.344)]:
                p.rod((x,y-.055,z),(x,y+.05,z),r,m,20)
        p.box(x-.37,.28,.114,.16,1.51,.26,cream)
    return finish_asset(p)

bunk,locker,washbasin=twin_bed(),wardrobe(),washing_station()
for letter,cx,cy in [('A',157,-25),('B',137,37)]:
    for wing in (1,-1):
        home=Building('公寓 '+letter+' · 一楼',cx,cy+wing*16.2,0 if wing==1 else 180,61,8.8,[.105],'dorm')
        if wing==1:
            home.stop('宿舍 '+letter+' 一楼',9.9,-6.55,z=.077,indoor=False)
            home.stop('公寓 '+letter+' 八人间',9.9,-3.25,z=.105)
            if letter=='A':views.append((home,(9.9,-3.63,1.63),(9.9,4.1,1.38)))
        p=home.p
        home.solid(0,0,61,8.81,.068,.037,tile,1)
        home.solid(0,0,61,8.81,3.41,.14,enamel)
        home.collider(0,-6.04,59,3,3.55,.225)
        p.box(0,-4.6,5,.22,2.57,.692,terracotta)
        home.label('学生公寓  '+letter+'  栋',0,-4.74,2.926,.464,chalk)
        for side in (-1,1):
            home.solid(side*26,0,9.18,8.8,.105,3.31,cream)
            home.solid(side*12.2,4.33,18.4,.16,.105,3.31,shade)
            for i in range(5):
                home.solid(side*(3+4.6*i),0,.139,8.8,.104,3.308,cream)
            for j in range(4):
                x=side*(5.3+j*4.6)
                for t in (-1,1):
                    home.solid(x+t*1.53,-4.32,1.54,.164,.103,3.312,enamel)
                    p.box(x+t*.778,-4.33,.078,.243,.09,2.46,ink)
                    p.box(x+t*1.499,-4.418,.965,.062,1.363,.77,glass)
                    p.box(x+t*1.43,4.329,1.39,.29,1,1.518,glass)
                    p.box(x+t*1.43,4.15,.06,.06,1,1.518,ivory)
                    p.box(x+t*1.43,4.51,.09,.07,1,1.518,ivory)
                home.solid(x,-4.32,1.529,.172,2.54,.882,enamel)
                p.box(x,-4.34,1.57,.237,2.46,.088,ink)
                p.box(x,-4.45,1.22,.087,2.68,.415,turq if j==0 else poolblue)
                home.label('盥洗室' if j==0 else '寝 室',x,-4.51,2.886,.278,chalk)
                p.box(x,4.186,1.21,.159,.12,2.44,ink)
                p.box(x,4.075,.942,.056,1.18,1.222,mirror)
                p.box(x,4.032,1.166,.38,2.622,.41,ivory)
                p.box(x,3.832,1.025,.038,2.681,.08,metal)
                p.box(x,0,.204,4.6,3.34,.062,chalk)
                p.box(x,-5.92,2.08,.205,3.47,.076,chalk)
                home.fill(x,-.5,3.165,126,3.4)
                if j==0:
                    for s in (-1,1):
                        home.place(washbasin,x+s*1.765,-.64,.105,-s*pi/2)
                        home.collider(x+s*1.765,-.64,.8,3.96,.105,1.06)
                        home.solid(x+s*1.38,3,.99,1.12,.108,1.118,enamel)
                        p.rod((x+s*1.38,2.41,.648),(x+s*1.38,2.46,.648),.388,ink,16)
                        p.rod((x+s*1.38,2.38,.648),(x+s*1.38,2.41,.648),.307,pane,16)
                    continue
                for s in (-1,1):
                    u=x+1.522*s
                    for row_y in (-2.475,1.687):
                        home.place(bunk,u,row_y,.105,0 if s<0 else pi)
                        home.collider(u,row_y,1.18,2.126,.105,2.079)
                    home.place(locker,u,-.397,.105,0 if s<0 else pi)
                    home.collider(u,-.397,1.1,1.34,.105,2.55)
        p.finish()
bpy.data.fonts.remove(label_font)
