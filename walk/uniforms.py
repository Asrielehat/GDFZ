"""Create a native .blend wardrobe from the live character creator meshes."""
import bpy
import json
from math import radians, sin, cos, tau
from mathutils import Matrix, Vector
from pathlib import Path

if not bpy.app.background:
    raise RuntimeError('Use --background --factory-startup in a fresh Blender process.')
root=Path(__file__).resolve().parent.parent
figures=json.loads((root/'.work'/'uniforms.json').read_text(encoding='utf-8'))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
materials={}
basis=Matrix(((-1,0,0,0),(0,0,1,0),(0,1,0,0),(0,0,0,1)))

def collection(name):
    col=bpy.data.collections.new(name)
    scene.collection.children.link(col)
    return col

def material(rgb):
    rgba=(*rgb,1)
    if rgba not in materials:
        name='#'+''.join(f'{round(min(1,v)**(1/2.2)*255):02X}' for v in rgb)
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=rgba
        bsdf=mat.node_tree.nodes['Principled BSDF']
        bsdf.inputs['Base Color'].default_value=rgba
        bsdf.inputs['Roughness'].default_value=.8
        bsdf.inputs['Specular IOR Level'].default_value=.18
        materials[rgba]=mat
    return materials[rgba]

def make(col,name,content=None):
    obj=bpy.data.objects.new(name,content)
    col.objects.link(obj)
    return obj

def geometry(name,node):
    # Weld coincident vertices while preserving the per-corner normals.
    raw=node['vertices']
    pts=[(-x,z,y) for x,y,z in zip(*[iter(raw)]*3)]
    normals=[(-x,z,y) for x,y,z in zip(*[iter(node['normals'])]*3)]
    mapping={}
    faces=[]
    loops=[]
    for tri in zip(*[iter(node.get('indices',range(len(pts))))]*3):
        face=tuple(mapping.setdefault(pts[i],len(mapping)) for i in tri)
        if len(set(face))<3:continue
        faces.append(face)
        loops.extend(normals[i] for i in tri)
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(list(mapping),[],faces)
    mesh.update()
    assert not mesh.validate(),name
    mesh.polygons.foreach_set('use_smooth',[True]*len(mesh.polygons))
    mesh.normals_split_custom_set(loops)
    mesh.materials.append(material(node['rgb']))
    return mesh

def assemble(col,node,name,parent=None):
    mesh=geometry(name,node) if 'vertices' in node else None
    obj=make(col,name,mesh)
    obj.parent=parent
    m=node['matrix']
    obj.matrix_local=basis@Matrix([m[i:i+4] for i in range(0,16,4)]).transposed()@basis
    if not mesh:
        obj.empty_display_type='PLAIN_AXES'
        obj.empty_display_size=.039
        child_names=iter(['上身','左腿','左臂','右腿','右臂'] if parent is None else
                         ['头部'] if name=='上身' else ['膝部'] if '腿' in name else ['手肘'])
        for child in node['children']:
            part=name+' · 部件' if 'vertices' in child else next(child_names,'关节')
            assemble(col,child,part,obj)
    return obj

studio=collection('00 · 展示台与灯光')
def platform(x,r,z,h,rgb,name):
    verts=[(r*cos(i*tau/96),r*sin(i*tau/96),dz) for dz in (0,h) for i in range(96)]
    faces=[(i,(i+1)%96,96+(i+1)%96,96+i) for i in range(96)]
    faces.extend([tuple(reversed(range(96))),tuple(range(96,192))])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    mesh.materials.append(material(rgb))
    obj=make(studio,name,mesh)
    obj.location=(x,0,z)
    return obj

platform(0,60,-.15,.08,(.57,.74,.88),'地面')
for i,fig in enumerate(figures):
    name=f'{i+1:02} · '+fig['name']
    person=assemble(collection(name),fig['geometry'],name)
    x=(i-2)*1.035
    person.location.x=x
    person.rotation_euler.z=radians((2-i)*5.8)
    platform(x,.473,-.07,.068,(.95,.976,1),'白色台面')
    platform(x,.474,-.056,.018,(.11,.32,.67) if i<3 else (.48,.068,.12),'饰线')

scene.world=bpy.data.worlds.new('日光')
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.83,.9,1,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.77
def aimed(obj,xyz,at):
    obj.location=xyz
    obj.rotation_euler=(Vector(at)-Vector(xyz)).to_track_quat('-Z','Y').to_euler()

for i,(location,energy,size) in enumerate([((-3,-4,6),500,4.2),((3,2,4.3),330,3.1)]):
    lamp=make(studio,'柔光灯',bpy.data.lights.new('柔光','AREA'))
    lamp.data.energy=energy
    lamp.data.shape='DISK'
    lamp.data.size=size
    aimed(lamp,location,(0,0,.9))
cam=make(studio,'校服合影',bpy.data.cameras.new('校服合影'))
aimed(cam,(0,-10,2.1),(0,0,.95))
cam.data.type='ORTHO'
cam.data.ortho_scale=5.56
scene.camera=cam
scene.render.engine='CYCLES'
scene.cycles.samples=10
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_x,scene.render.resolution_y=1550,706
scene.render.resolution_percentage=100
scene.render.filepath='//uniforms_v03.png'
scene['说明']='依据公开照片制作，五套服装从角色编辑器同步生成。按角色和关节组织，未绑定骨骼。'
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active
            s.shading.color_type='MATERIAL'
            s.overlay.show_overlays=False
            s.region_3d.view_location=(0,0,.98)
            s.region_3d.view_rotation=cam.rotation_euler.to_quaternion()
            s.region_3d.view_distance=3.58
            s.region_3d.view_perspective='ORTHO'
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'GDFZ_uniforms_v03.blend'),compress=True)
bpy.ops.render.render(write_still=True)
