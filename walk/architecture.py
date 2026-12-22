"""Shared room, structural and prop geometry. Executed from campus.py --venues.
Coordinates here are local metres in each building, with the front at negative Y.
The walker's collision volumes and map destinations use the exact same transforms.
"""
from mathutils import Matrix

timber=color('橡木','dba76d')
oak=color('深木色','995636')
cedar=color('木饰面','bb754c')
cream=color('墙面','fff5dc')
enamel=color('白瓷','f3f6f4')
ink=color('钢架','253542')
black=color('舞台黑','15202a')
ruby=color('幕布','9b2031')
poolblue=color('体育蓝','184d89')
turq=color('青绿','287b78')
teal=color('地胶','488c82')
amber=color('暖橙','e9a347')
lightgrey=color('石材','d0d5d4')
linen=color('窗帘','678990')
chalk=color('灯管','fff7df')
goldlight=color('导光字','fff1b5')
daylight=color('透光窗','8abbd1')
daylight.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.26
for luminous in (goldlight,chalk):
    shader=luminous.node_tree.nodes['Principled BSDF']
    shader.inputs['Emission Color'].default_value=luminous.diffuse_color
    shader.inputs['Emission Strength'].default_value=1.7
views=[]
label_font=bpy.data.fonts.load(str(Path('C:/Windows/Fonts/msyhbd.ttc') if Path('C:/Windows/Fonts/msyhbd.ttc').exists() else font_path))
label_cache={}


class Detail(Part):
    manual=True   # Decorative geometry is separate from simple solid volumes.

    def rod(self,a,b,r,m,sides=7):
        a,b=Vector(a),Vector(b)
        axis=(b-a).normalized()
        u=axis.orthogonal().normalized()*r
        v=axis.cross(u)
        offset=len(self.verts)
        ring=[u*cos(i*tau/sides)+v*sin(i*tau/sides) for i in range(sides)]
        self.verts.extend(tuple(p+q) for p in (a,b) for q in ring)
        self.faces.extend([tuple(range(offset+sides-1,offset-1,-1)),tuple(range(offset+sides,offset+2*sides))])
        for i in range(sides):
            j,k=offset+i,offset+(i+1)%sides
            self.faces.append((j,k,k+sides,j+sides))
        if m not in self.mats:self.mats.append(m)
        self.ids.extend([self.mats.index(m)]*(sides+2))

    def loop(self,pts,r,m,sides=6):
        for a,b in zip(pts,pts[1:]+pts[:1]):self.rod(a,b,r,m,sides)


tau=2*pi
class Building:
    def __init__(self,name,x,y,angle,w,d,levels,kind):
        self.name,self.x,self.y,self.a=name,x,y,radians(angle)
        self.w,self.d,self.levels=w,d,levels
        self.c,self.s=cos(self.a),sin(self.a)
        if kind:
            zones.append(dict(name=name,x=x,y=y,a=self.a,w=w,d=d,levels=levels,kind=kind))
        self.p=self.part('外墙')

    def xyz(self,x,y,z=0):
        return (self.x+self.c*x-self.s*y,self.y+self.s*x+self.c*y,z)

    def part(self,name):
        return Detail(self.name+' · '+name,self.x,self.y,self.a)

    def section(self,name):
        self.p.finish()
        self.p=self.part(name)
        return self.p

    def stop(self,label,x,y,heading=0,z=.15,pitch=.03,indoor=True):
        a,b,_=self.xyz(x,y)
        entrances.append([label,round(a,4),round(b,4),round(radians(heading)-self.a,6),z,pitch,indoor])

    def collider(self,x,y,w,d,z,h,floor=0,a=0):
        s,c=sin(a)*.5,cos(a)*.5
        pts=[]
        for i,j in ((-w,-d),(w,-d),(w,d),(-w,d)):
            u,v,_=self.xyz(x+c*i-s*j,y+s*i+c*j)
            pts.append([round(u,4),round(v,4)])
        volumes.append([round(z,4),round(z+h,4),pts,floor])

    def solid(self,x,y,w,d,z,h,m,floor=0,a=0):
        self.p.box(x,y,w,d,z,h,m,a)
        self.collider(x,y,w,d,z,h,floor,a)

    def place(self,proto,x,y,z=0,a=0):
        ob=link(proto.name.split('.')[0],proto.data)
        ob.location=self.xyz(x,y,z)
        ob.rotation_euler.z=self.a+a
        return ob

    def label(self,text,x,y,z,size,m=goldlight,a=0):
        key=(text,m.name)
        if key not in label_cache:
            data=bpy.data.curves.new(text,'FONT')
            data.body,data.font,data.size=text,label_font,1
            data.align_x=data.align_y='CENTER'
            data.resolution_u=2
            data.extrude=.009
            data.materials.append(m)
            temp=link(text,data)
            dep=bpy.context.evaluated_depsgraph_get()
            target=bpy.data.meshes.new_from_object(temp.evaluated_get(dep))
            label_cache[key]=target
            bpy.data.objects.remove(temp,do_unlink=True)
            bpy.data.curves.remove(data)
        o=link('标志 · '+text,label_cache[key])
        o.location=self.xyz(x,y,z)
        o.rotation_euler=(pi/2,0,self.a+a)
        o.scale=(size,size,size)

    def fill(self,x,y,z,power=450,size=8):
        # Native Blender fill lights. The web scene uses its own ambient lighting.
        light=bpy.data.lights.new(self.name+' · 室内照明','AREA')
        light.energy=power
        light.size=size
        light.color=(1,.92,.81)
        link(self.name+' · 室内照明',light).location=self.xyz(x,y,z)

    def front(self,y,z,width,door,height,wall,trim):
        # A genuinely open portal with no hidden wall or trigger.
        for side in (-1,1):
            self.solid(side*(width+door)/4,y,(width-door)/2,.34,z,height,wall)
            self.p.box(side*door/2,y,.13,.53,z,3.41,trim)
        self.solid(0,y,door,.38,z+3.37,height-3.37,wall)
        self.p.box(0,y,door+.5,.54,z+3.27,.2,trim)
        self.p.box(0,y-.86,door+3,2.1,z+3.5,.23,trim)
        self.p.box(0,y-1.93,door+3,.093,z+3.51,.06,chalk)
        self.p.box(0,y-.27,door+2,.24,z+3.83,1.31,trim)
        self.label(self.name,0,y-.41,z+4.47,.91)

    def stairs(self,index,run,height):
        # Alternating straight flights in parallel shafts at the right side.
        z=self.levels[index]
        x=self.w/2-2.75-4.32*index
        sign=1 if index==0 else -1
        count=round(height/.166)
        tread=run/count
        for j in range(count):
            y=sign*((j+.5)*tread-run/2)
            h=height*(j+1)/count
            self.solid(x,y,3.6,tread+.003,z,h,concrete,1)
            self.p.box(x,y-sign*(tread*.5-.034),3.58,.052,z+h,.009,amber if j in (0,count-1) else grout)
        for s in (-1,1):
            u=x+1.78*s
            # Cover the hole from either side. Only the landings are open.
            self.collider(u,0,.16,run,z,height+1.12)
            for j in range(count+1):
                y=sign*(j*tread-run/2)
                if j%2==0:
                    self.p.box(u,y,.055,.055,z+j*height/count,1.09,ink)
            self.p.rod((u,-sign*run/2,z+1.1),(u,sign*run/2,z+height+1.1),.052,oak)
            self.p.rod((u,-sign*run/2,z+.5),(u,sign*run/2,z+height+.5),.035,silver)
            self.p.rod((u,-sign*run/2,z+height+1.08),(u,sign*run/2,z+height+1.08),.05,ink)
            for j in range(9):
                self.p.box(u,(j/8-.5)*run,.057,.057,z+height,1.08,silver)
        y=-sign*run/2
        self.solid(x,y,3.74,.13,z+height,1.1,ink)
        self.p.box(x,y,3.8,.26,z+2.42,.72,poolblue)
        self.label('上楼   '+str(index+2)+'F',x,y-sign*.15,z+2.78,.46,chalk,0 if sign==1 else pi)
        self.collider(x,y,3.8,.26,z+2.42,.72)
        # Make the previous flight legible from the upper landing.
        self.p.box(x,-y,3.78,.15,z+height+2.64,.65,ink)
        self.label('下楼   '+str(index+1)+'F',x,-y+sign*.091,z+height+2.965,.435,chalk,pi if sign==1 else 0)
        for side in (-1,1):
            self.p.box(x+side*1.76,-y,.048,.048,z+height+1.09,1.57,ink)
        self.collider(x,-y,3.78,.15,z+height+2.64,.65)

    def slab(self,index,runs,material):
        w,d,z=self.w,self.d,self.levels[index]
        if not index:
            self.solid(0,0,w,d,-.08,z+.08,material,1)
            return
        # Leave an opening for the previous flight, including head clearance.
        x=w/2-2.75-4.32*(index-1)
        run=runs[index-1]
        for s in (-1,1):
            self.solid(0,s*(d+run)/4,w,(d-run)/2,z-.22,.22,material,1)
            edge=x+s*1.8
            self.solid((edge+s*w/2)/2,0,w/2-s*edge,run,z-.22,.22,material,1)

    def shell(self,top,mats,trim,door):
        w,d=self.w,self.d
        runs=[(b-a)*2.1 for a,b in zip(self.levels,self.levels[1:])]
        self.front(-d/2,0,w,door,top,cream,trim)
        self.solid(0,d/2,w,.34,0,top,cream)
        self.solid(0,0,w+1,d+1,top,.44,ivory)
        for k,z in enumerate(self.levels):
            up=self.levels[k+1] if k+1<len(self.levels) else top
            h=up-z
            self.slab(k,runs,mats[k])
            if k<len(runs):self.stairs(k,runs[k],h)
            for s in (-1,1):
                # Tall ribbon windows with daylight coming through both flanks.
                self.solid(w/2*s,0,.27,d,z-.15,1.15,cream)
                self.solid(w/2*s,0,.095,d,z+1,h-1.73,daylight)
                self.solid(w/2*s,0,.31,d,z+h-.73,.73,ivory)
                self.p.box(w/2*s,0,.48,d,z+1,.095,trim)
                for j in range(1,int(d/2)):
                    self.p.box(w/2*s,-d/2+2*j,.31,.12,z,h,metal)
                self.p.box(0,d/2*s,w+1,.87,up-.32,.4,trim)
                for j in range(int(w/4)):
                    x=4*j-w/2+2
                    if k==0 and s<0 and abs(x)<door/2+3:continue
                    self.p.box(x,d/2*s,3.46,.42,z+1.06,min(2.51,h-1.85),glass)
                    self.p.box(x,d/2*s,.11,.46,z+1.06,min(2.51,h-1.85),ivory)
                for end in (-1,1):
                    self.p.box(s*(w/2-1),end*d/2,2.31,.81,z,h,red)
            self.p.box(0,-d/2+.32,3,.12,z+2.9 if k else z+3.67,.6,trim)
            self.label('出口' if k==0 else str(k+1)+'F',0,-d/2+.41,z+(.0 if k else .77)+3.2,.46,chalk,pi)
            if k==0:
                # Suspended direction sign on the right of the entrance.
                x,y=door*.5+.72,-d/2+3.5
                self.solid(x,y,6.1,.14,z+3.02,.88,trim)
                self.label('2F / 3F   楼梯  →',x,y-.089,z+3.46,.51,chalk)
                for side in (-1,1):
                    self.p.box(x+side*2.44,y,.042,.042,z+3.9,h-4.1,metal)
        self.p.box(0,-d/2-3,door+1,6,0,.07,road)


def finish_asset(p):
    # Prototypes are kept only as shared mesh data, never as stray objects at (0,0).
    ob=p.finish()
    for col_ in tuple(ob.users_collection):col_.objects.unlink(ob)
    return ob
