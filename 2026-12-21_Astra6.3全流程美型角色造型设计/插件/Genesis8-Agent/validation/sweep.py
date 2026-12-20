"""Apply each catalogued target independently. Record real Blender base-mesh effects."""
import bpy
import copy
import json
import os
import sys
import tempfile
from pathlib import Path
import numpy as np
BASE=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(BASE/'scripts'))
from duf import edit,records,figure,locate
from sources import neutral,ROOT
from vectors import changes
from blender import create,apply
from collections import Counter


def vertices(obj):
    bpy.context.view_layer.update()
    out=obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    v=np.empty(len(obj.data.vertices)*3,dtype=np.float32)
    out.vertices.foreach_get('co',v)
    return v.reshape(-1,3)


def trial(obj,origin,gen,src,r):
    result=dict(target=gen,url=r['url'],sha256=r['sha256'],mode=r['mode'])
    for value in (.125,-.125,.5,-.5,1,-1):
        if value<r['min'] or value>r['max']: continue
        trial=dict(src,scene=dict(src['scene'],modifiers=copy.deepcopy(src['scene']['modifiers'])))
        edit(trial,gen,{r['url']:value})
        entry=locate(trial,figure(trial,gen),r)
        assert entry['current_value']==entry['value']==value
        result.update(value=value,status='duf_only')
        if r['mode']=='duf': return result
        try:
            layers=changes(src,trial,gen)
        except ValueError as exc:
            if 'No static mesh effect' in str(exc): continue
            return dict(result,status='review',error=str(exc))
        if not layers: continue
        try:
            apply(obj,layers)
            points=vertices(obj)
            dist=np.linalg.norm(points-origin,axis=1)
            assert np.isfinite(dist).all()
            # Independent reconstruction in DAZ centimeters, including overlapping keys.
            control=origin.astype('d')
            for layer in layers:
                x=np.asarray(layer['points'])
                control[x[:,0].astype(int)]+=x[:,[1,3,2]]*np.array([.01,-.01,.01])*layer['weight']
            err=float(np.max(abs(control-points)))
            assert err<1e-6,(r['name'],err)
            moved=int((dist>1e-7).sum())
            if moved:
                return dict(result,status='moved',keys=len(layers),moved=moved,
                            max_mm=round(float(dist.max())*1000,7),error_m=err)
        except ValueError as exc:
            return dict(result,status='review',error=str(exc))
        finally:
            apply(obj,[])
            assert np.max(abs(vertices(obj)-origin))<1e-7
            for k in list(obj.data.shape_keys.key_blocks)[1:]: obj.shape_key_remove(k)
            obj['Genesis8-Agent keys']={}
    return dict(result,status='review',error='no measurable displacement at trial weights')


def main():
    report=BASE/'validation/mesh.jsonl'
    with tempfile.TemporaryDirectory(dir=report.parent) as td:
        p=Path(td)/report.name
        with p.open('w',encoding='utf8') as f:
            for g in ROOT:
                obj=create(g)
                src=neutral(g)
                orig=vertices(obj)
                counts=Counter()
                for i,r in enumerate(records(g)):
                    row=trial(obj,orig,g,src,r)
                    counts[row['status']]+=1
                    if row['status']=='review': print(g,r['name'],row.get('error'),flush=True)
                    print(json.dumps(row,ensure_ascii=False,separators=(',',':')),file=f)
                    if (i+1)%500==0: print(g,i+1,counts,flush=True)
                print(g,counts,flush=True)
        os.replace(p,report)


if __name__=='__main__': main()
