"""Basket supports, court markings, sports hall and indoor areas."""
col=group('14  篮球架与球场')
board=color('篮板','f6f7ef')
rim_red=color('篮圈','ec482a')
linewhite=color('场地白线','fffff7')
woodfloor=color('枫木场地','dfb680')
bluecourt=color('篮球禁区','5187a7')
rubber=color('深蓝地垫','194e84')
netmat=color('球网','bdced0')
plank=color('拼板','c39766')

def make_hoop():
    # Origin on the baseline. The rim centre faces inward along local +Y.
    p=Detail('篮球架')
    p.box(0,-.87,.56,1.0,0,.24,metal)
    p.box(0,-.88,.39,.43,.22,1.94,poolblue)
    p.box(0,-.88,.245,.24,2.13,1.01,poolblue)
    p.rod((0,-.88,3.05),(0,-.43,3.41),.128,poolblue,8)
    p.box(0,.34,.21,1.58,3.29,.22,poolblue)
    for s in (-1,1):
        p.rod((0,-.79,2.51),(s*.42,1.12,3.05),.05,poolblue)
        p.rod((0,-.47,3.42),(s*.64,1.08,3.84),.039,silver)
    p.box(0,1.165,1.8,.07,2.9,1.05,daylight)
    for w,z,h,m in [(1.8,2.9,1.05,poolblue),(.59,3.05,.45,rim_red)]:
        for side in (-1,1):p.box(w/2*side,1.207,.05,.06,z,h,m)
        for y in (z,z+h):p.box(0,1.207,w,.06,y,.05,m)
    p.box(0,1.27,.18,.21,3.01,.055,rim_red)
    def ring(r,z,n=16,angle=0):
        return [(r*cos(tau*i/n+angle),1.575+r*sin(tau*i/n+angle),z) for i in range(n)]
    p.loop(ring(.233,3.04,24),.017,rim_red,8)
    high=ring(.225,3.031,12)
    mid=ring(.155,2.79,12,.24)
    low=ring(.134,2.62,12)
    for i in range(12):
        for j in (i,i-1):
            p.rod(high[i],mid[j],.0075,linewhite,4)
            p.rod(mid[j],low[i],.0075,linewhite,4)
    p.loop(low,.0085,linewhite,4)
    return finish_asset(p)

hoop=make_hoop()

def basketball(b,cx,cy,z,sideways):
    p=b.p
    def xy(x,y):
        return (cx+y,cy-x) if sideways else (cx+x,cy+y)
    def strip(x,y,w,d,mat,h):
        p.box(*xy(x,y),d if sideways else w,w if sideways else d,z+h,.004,mat)
    def arc(x,y,r,t0,t1,h=.021):
        points=[xy(x+r*cos(t0+(t1-t0)*i/30),y+r*sin(t0+(t1-t0)*i/30)) for i in range(31)]
        p.path(points,.074,z+h,linewhite,.004)
    if sideways:
        for s in (-1,1):
            strip(0,14*s,15,.095,linewhite,.013)
            strip(7.5*s,0,.095,28,linewhite,.013)
            strip(0,s*11.1,4.9,5.8,bluecourt,.006)
            arc(0,14*s,6.58,0,-s*pi)
        strip(0,0,15,.078,linewhite,.014)
    arc(0,0,1.8,0,tau)
    for s in (-1,1):
        angle=(pi if s==1 else 0) - (pi/2 if sideways else 0)
        b.place(hoop,*xy(0,s*14),z,angle)
        b.collider(*xy(0,s*14.88),.52,.88,z,3.4,0,angle)
        b.collider(*xy(0,s*12.84),1.84,.12,z+2.85,1.13,0,angle)
        b.collider(*xy(0,s*12.425),.5,.5,z+2.62,.44)
        for t in (-1,1):
            strip(t*2.45,11.1*s,.078,5.8,linewhite,.017)
        strip(0,8.2*s,4.92,.073,linewhite,.018)
        arc(0,s*8.2,1.8,0,tau)

outdoor=Building('室外篮球场',-192,52,0,93,64,[.16],'outdoor')
for x in (-36,-18,0,18,36):
    for y in (-15.5,15.5):
        basketball(outdoor,x,y,.16,False)
outdoor.p.finish()


def badminton():
    p=Detail('羽毛球网与场线')
    for x in (-3.05,-2.59,0,2.59,3.05):
        p.box(x,0,.052,13.4,0,.007,linewhite)
    for s in (-1,1):
        for y in (1.98,5.94,6.7):
            p.box(0,y*s,6.09,.058,0,.009,linewhite)
        p.box(s*3.13,0,.37,.47,0,.16,poolblue)
        p.disk(s*3.13,0,.054,.16,1.4,amber,8)
    for j in range(9):p.box(0,0,6.24,.012,.79+.093*j,.012,ink)
    for j in range(-26,27):p.box(j*.12,0,.012,.012,.79,.76,ink)
    p.box(0,0,6.34,.046,1.5,.055,ivory)
    return finish_asset(p)

def pingpong():
    p=Detail('乒乓球台')
    for s in (-1,1):
        for t in (-1,1):
            p.box(s*.54,t*1.11,.089,.087,0,.71,ink)
            p.disk(s*.54,t*1.11,.085,0,.09,metal,8)
        p.box(0,s*.87,1.23,.08,.28,.08,metal)
        p.box(s*.54,0,.081,2.3,.27,.08,poolblue)
    p.box(0,0,1.525,2.74,.69,.07,poolblue)
    p.box(0,0,.018,2.74,.76,.005,ivory)
    for s in (-1,1):
        p.box(.75*s,0,.025,2.74,.76,.005,ivory)
        p.box(0,1.35*s,1.525,.027,.76,.005,ivory)
    p.box(0,0,1.83,.022,.76,.15,ink)
    p.box(0,0,1.84,.024,.9,.017,ivory)
    p.disk(.33,.81,.09,.764,.016,rim_red,16)
    p.box(.33,.92,.036,.16,.762,.02,oak)
    return finish_asset(p)

col=group('15  体育馆 · 三层')
bad,tabletennis=badminton(),pingpong()
gym=Building('体育馆',-165,-24,0,51,60,[.14,7.96,12.86],'gym')
gym.shell(22.7,[teal,track,woodfloor],poolblue,7)
gym.stop('体育馆',0,-36,z=0,indoor=False)
gym.stop('羽毛球馆',-1,-23,z=.14)
gym.stop('乒乓球室',-1,21,180,7.96)
gym.stop('篮球馆',-5,-3.6,77,12.86,pitch=.015)
views.append((gym,(-12,0,14.8),(11,0,15.42)))
p=gym.section('一楼 · 羽毛球与训练区')
for x in (-19,-10,-1,8):
    for y in (-17,0,17):
        gym.place(bad,x,y,.14)
        gym.collider(x,y,6.52,.16,.14,1.6)
p.box(-25.3,0,.22,12,2.6,1.47,poolblue)
gym.label('羽 毛 球 馆',-25.16,0,3.33,.84,chalk,pi/2)
p=gym.section('二楼 · 乒乓球与训练垫')
for x in (-19,-13,-7,-1,5,11):
    for y in (-11,-3,5,13):
        gym.place(tabletennis,x,y,7.96)
        gym.collider(x,y,1.55,2.77,7.96,.77,2)
        gym.collider(x,y,1.78,.024,8.73,.155)
for j in range(12):
    for k in range(4):
        p.box(-20+j*1.45,-25+k*1.45,1.42,1.42,7.96,.045,bluecourt if 0<j<11 and 0<k<3 else poolblue)
p.box(0,29.58,12,.3,9.52,1.25,ruby)
gym.label('乒 乓 球 室',0,29.4,10.13,.75)
p=gym.section('三楼 · 木地板篮球馆')
for j in range(-60,61):
    p.box(0,j*.484,50.5,.016,12.861,.002,plank)
    for k in range(-3,3):
        p.box(8*k+(j%4)*1.9,j*.484,.016,.483,12.861,.002,plank)
for y in (-18,0,18):
    basketball(gym,-1.7,y,12.86,True)
for j in range(4):
    gym.solid(-24.37+.77*j,0,.76,46,12.86,.29*(4-j),poolblue if j%2 else amber)
p.box(-1.7,29.65,19,.47,16.6,2.55,ruby)
gym.label('无 体 育  ·  不 广 附',-1.7,29.38,17.9,1.42)
for y in (-18,0,18):
    p.box(-25.2,y,.33,5,16.3,2.1,ink)
    gym.label('00    :    00',-24.98,y,17.4,1.05,goldlight,pi/2)
for k,height in enumerate([7.96,12.86,22.7]):
    for y in range(-27,29,6):
        p.box(0,y,50.8,.35,height-.94,.47,metal if k==2 else ivory)
        if k==2:
            p.box(0,y,50.8,.14,height-1.61,.15,ink)
            for x in range(-25,24,2):
                p.rod((x,y,height-.85),(x+1,y,height-1.6),.061,silver)
                p.rod((x+1,y,height-1.6),(x+2,y,height-.85),.061,silver)
        for x in range(-20,22,8):
            p.box(x,y,2.7,.42,height-(1.77 if k==2 else 1.04),.08,chalk)
    for x in (-13,5):
        for y in (-18,0,18):gym.fill(x,y,height-2,2200,13)
gym.p.finish()
