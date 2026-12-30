"""Background Blender mesh and reopen tests. No DAZ process or addon required."""
import bpy
import copy
import json
import sys
import tempfile
from pathlib import Path
import numpy as np
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'scripts'))
from duf import read,save,edit,records
from sources import geometry,neutral,asset,ROOT,COUNT
from vectors import changes


def coords(ob):
    bpy.context.view_layer.update()
    mesh=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    x=np.empty(len(mesh.vertices)*3,dtype='f')
    mesh.vertices.foreach_get('co',x)
    return x.reshape(-1,3)


def verify():
    assert (BASE/'scripts/blender.py').is_file(), 'No Blender DUF importer'
    from blender import create,apply,export
    for g in ROOT:
        obj=create(g)
        mesh,uv=geometry(g)
        assert len(obj.data.polygons)==mesh['polylist']['count']
        assert len(obj.data.uv_layers.active.data)==len(obj.data.loops)
        assert len(obj.data.vertices)==COUNT[g]
        assert not obj.data.validate(verbose=False)
        v=coords(obj)
        assert 1.4<np.ptp(v[:,2])<2.1
        for fi,vi,ti in uv['polygon_vertex_indices'][::70]:
            poly=obj.data.polygons[fi]
            assert vi in poly.vertices[:]
            loop=poly.loop_start+poly.vertices[:].index(vi)
            assert np.allclose(obj.data.uv_layers.active.data[loop].uv[:],uv['uvs']['values'][ti])
        print('Base OK',g,len(v),len(obj.data.polygons),flush=True)
    # Compare an actual DAZ rest export with its original DUF, including authored bone scales.
    from blender import refresh
    source=BASE.parents[1]/'美型角色/03-H11/Revision'
    obj=create('8')
    refresh(obj,source/'H11.duf')
    reference=np.asarray(read(source/'H11.dbz')[0]['figures'][0]['vertices'])
    reference=reference[:,[0,2,1]]*[.01,-.01,.01]
    dist=np.linalg.norm(coords(obj)*np.array(obj.scale)-reference,axis=1)*1000
    print('H11 median / p95 / max mm',np.percentile(dist,[50,95,100]),flush=True)
    assert np.median(dist)<1.0 and np.percentile(dist,95)<3.0
    base=neutral('8')
    # Only uniform head scaling can produce this ratio across two independent face points.
    scaled=edit(copy.deepcopy(base),'8',{'SCLPropagatingHead':.1})
    obj=create('8')
    v=coords(obj)
    apply(obj,changes(base,scaled,'8'))
    w=coords(obj)
    assert np.max(abs(w[v[:,2]<1.3]-v[v[:,2]<1.3]))<1e-6
    forehead=v[:,2]>1.69
    ratio=np.ptp(w[forehead,0])/np.ptp(v[forehead,0])
    assert abs(ratio-1.1)<.005,ratio
    print('Head scale ratio',ratio)
    recipe={'PHMChinWidth':-.25,'PBMWaistWidth':.17,'Aican Head':.21,'CTRLFitness':.2}
    with tempfile.TemporaryDirectory(dir=BASE/'validation') as tmp:
        doc=Path(tmp)/'check.duf'
        out=Path(tmp)/'check.blend'
        save(doc,edit(copy.deepcopy(base),'8',recipe),True)
        export('8',doc,out)
        bpy.ops.wm.open_mainfile(filepath=str(out),load_ui=False,use_scripts=False)
        o=bpy.data.objects['Genesis8Female']
        assert '同步DUF.py' in bpy.data.texts
        sync_code=bpy.data.texts['同步DUF.py'].as_string()
        changed=edit(read(doc)[0],'8',{'PHMChinWidth':0})
        save(doc,changed,True,replace=True)
        exec(sync_code,{'__name__':'__main__'})
        assert o.data.shape_keys.key_blocks['PHMChinWidth'].value==0
        save(doc,edit(copy.deepcopy(base),'8',recipe),True,replace=True)
        exec(sync_code,{'__name__':'__main__'})
        expected=np.array(geometry('8')[0]['vertices']['values'],dtype=float)
        from duf import resolve
        targets={'PHMChinWidth':-.25,'PBMWaistWidth':.17,'Aican Head':.21,'FBMFitnessSize':.2,'FBMFitnessDetails':.2}
        for n,w in targets.items():
            k=o.data.shape_keys.key_blocks[n]
            assert abs(k.value-w)<1e-6
            for j,x,y,z in asset(resolve('8',n))['morph']['deltas']['values']:
                expected[j]+=np.array([x,y,z])*w
        expected=expected[:,[0,2,1]]*[.01,-.01,.01]
        err=np.max(np.abs(coords(o)-expected))
        assert err<1e-6,err
        original=coords(o)
        apply(o,changes(base,read(doc)[0],'8'))
        assert np.max(abs(coords(o)-original))<1e-7
        apply(o,[])
        restored=coords(o)
        assert np.max(abs(restored-np.array([v.co[:] for v in o.data.vertices])))<1e-7
        print('Reopen OK. Mixed max error (m)',err,'moved',int(np.sum(np.linalg.norm(original-restored,axis=1)>1e-7)),flush=True)


if __name__=='__main__': verify()
