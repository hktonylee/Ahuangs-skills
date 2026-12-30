"""Build a neutral G8 mesh directly from DSF and sync static DUF shape weights."""
import argparse
import os
from pathlib import Path
import sys
import tempfile

import bpy
import numpy as np

sys.path.insert(0,str(Path(__file__).resolve().parent))
from duf import read,require
from sources import ROOT,COUNT,geometry,neutral,digest
from vectors import changes


def xyz(points):
    return np.asarray(points,dtype=np.float64)[:,[0,2,1]]*[.01,-.01,.01]


def create(gen):
    require(bpy.app.background,'Use the background command to create a new scene')
    geo,uv=geometry(gen)
    faces=geo['polylist']['values']
    initial=xyz(geo['vertices']['values'])
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh=bpy.data.meshes.new(ROOT[gen])
    mesh.from_pydata(initial.tolist(),[],[f[2:] for f in faces])
    mesh.update()
    obj=bpy.data.objects.new(ROOT[gen],mesh)
    scene=bpy.context.scene
    scene.collection.objects.link(obj)
    scene.unit_settings.system='METRIC'
    scene.unit_settings.scale_length=1
    obj['Genesis8-Agent generation']=gen
    for name in geo['polygon_material_groups']['values']:
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=(.54,.56,.6,1)
        mesh.materials.append(mat)
    mesh.polygons.foreach_set('material_index',np.array([f[1] for f in faces],dtype=np.int32))
    mesh.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    seam={(f,v):i for f,v,i in uv['polygon_vertex_indices']}
    uv_values=uv['uvs']['values']
    coords=[uv_values[seam.get((fi,v),v)] for fi,face in enumerate(faces) for v in face[2:]]
    layer=mesh.uv_layers.new(name=uv['name'])
    layer.data.foreach_set('uv',np.asarray(coords,dtype='f').ravel())
    mesh.update()
    obj.shape_key_add(name='Basis',from_mix=False)
    obj['Genesis8-Agent basis']=digest(np.asarray(initial,dtype='f').tobytes())
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    obj.modifiers.new('Surface','SUBSURF').levels=1
    obj.modifiers['Surface'].show_viewport=False
    from mathutils import Quaternion
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type!='VIEW_3D': continue
            space=area.spaces.active
            space.overlay.show_overlays=False
            space.shading.type='SOLID'
            space.shading.color_type='SINGLE'
            space.shading.single_color=(.68,.7,.74)
            rv=space.region_3d
            rv.view_rotation=Quaternion((.70710678,.70710678,0,0))
            rv.view_location=(0,0,float(initial[:,2].max())-.13)
            rv.view_distance=.63
            rv.view_perspective='ORTHO'
    return obj


def basis(obj):
    gen=obj.get('Genesis8-Agent generation')
    require(gen in ROOT and len(obj.data.vertices)==COUNT[gen],'Not the generated G8 base mesh')
    data=np.empty(COUNT[gen]*3,dtype='f')
    obj.data.shape_keys.key_blocks[0].data.foreach_get('co',data)
    require(digest(data.tobytes())==obj.get('Genesis8-Agent basis'),'Basis changed, reimport into a clean scene')
    return data.reshape(-1,3)


def displaced(start,layer):
    data=np.asarray(layer['points'],dtype=np.float64)
    v=start.copy()
    v[data[:,0].astype(int)]+=xyz(data[:,1:])
    return v


def apply(obj,layers):
    """Only edit owned keys. Reapplying the same recipe replaces values, never adds twice."""
    start=basis(obj)
    ks=obj.data.shape_keys.key_blocks
    prev=dict(obj.get('Genesis8-Agent keys',{}))
    fresh={}
    plan=[]
    for x in layers:
        name=x['name']
        if len(name.encode())>60 or name in fresh:
            name=name.encode()[:45].decode('utf8','ignore')+'_'+digest(x['url'].encode())[:10]
        require(name not in ks or prev.get(name)==x['url'],'Shape key name conflict: '+name)
        data=displaced(start,x)
        require(np.isfinite(data).all() and np.max(abs(data-start))>0,'Invalid displacement: '+name)
        fresh[name]=x['url']
        plan.append((name,x,data))
    for name in prev:
        if name not in fresh and name in ks: ks[name].value=0.
    for name,x,data in plan:
        key=ks.get(name)
        if key is None: key=obj.shape_key_add(name=name,from_mix=False)
        key.data.foreach_set('co',data.ravel())
        key.slider_min=min(x['minimum'] or 0,0,x['weight'])
        key.slider_max=max(x['maximum'] or 0,1,x['weight'])
        key.value=x['weight']
        require(abs(key.value-x['weight'])<1e-5,'Weight clipped: '+name)
    obj['Genesis8-Agent keys']={**prev,**fresh}
    obj.data.update()
    bpy.context.view_layer.update()


def refresh(obj,path):
    gen=obj['Genesis8-Agent generation']
    doc=read(path)[0]
    layers=changes(neutral(gen),doc,gen)
    node=next(n for n in doc['scene']['nodes'] if n.get('url','').endswith('#'+ROOT[gen]))
    channel=node.get('general_scale',{})
    scale=channel.get('current_value',channel.get('value',1))
    require(isinstance(scale,(int,float)) and np.isfinite(scale) and scale>0,'Invalid scale')
    apply(obj,layers)
    obj.scale=(scale,)*3
    obj['Genesis8-Agent DUF hash']=digest(Path(path).read_bytes())
    return layers


def export(gen,path,out):
    require(out.suffix.lower()=='.blend' and not out.exists(),'Use a new .blend destination')
    obj=create(gen)
    layers=refresh(obj,path)
    obj['Genesis8-Agent DUF']=os.path.relpath(Path(path).resolve(),out.parent.resolve())
    tool=Path(__file__).resolve()
    text=bpy.data.texts.new('同步DUF.py')
    text.write(f"""# 在此工程中手动运行。刷新形态键，保留其他对象，不自动保存。
import bpy, runpy
from pathlib import Path
obj=bpy.data.objects[{ROOT[gen]!r}]
path=Path(bpy.data.filepath).parent / obj['Genesis8-Agent DUF']
tool=Path({str(tool)!r})
if not tool.exists():
    raise FileNotFoundError('请更新本脚本中的 Genesis8-Agent 路径')
refresh=runpy.run_path(str(tool))['refresh']
layers=refresh(obj,path)
print('Updated',len(layers),'keys from',path)
""")
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='TEXT_EDITOR': area.spaces.active.text=text
    with tempfile.TemporaryDirectory(dir=out.parent) as td:
        temp=Path(td)/out.name
        result=bpy.ops.wm.save_as_mainfile(filepath=str(temp),compress=True,copy=True)
        require('FINISHED' in result,'Blender save failed')
        os.link(temp,out)
    print('Static base mesh',ROOT[gen],len(layers),'shape keys.',out)
    print('Base-resolution only. Rig, HD subdivision and attachment effects are excluded.')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('gen',choices=ROOT)
    parser.add_argument('duf',type=Path)
    parser.add_argument('output',type=Path)
    args=parser.parse_args(sys.argv[sys.argv.index('--')+1:])
    export(args.gen,args.duf,args.output)
