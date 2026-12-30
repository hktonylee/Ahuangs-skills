"""Static, first-order rest-pose approximation for scale-only controllers."""
from functools import lru_cache
from urllib.parse import unquote
import numpy as np
from sources import FOLDERS, ROOT, content, decode, asset


def rotation(angles):
    result=np.eye(3)
    for i,degrees in enumerate(angles):
        if degrees:
            a=np.deg2rad(degrees)
            c,s=np.cos(a),np.sin(a)
            m=np.eye(3)
            j,k=(i+1)%3,(i+2)%3
            m[j,j]=m[k,k]=c
            m[j,k],m[k,j]=-s,s
            result=m@result
    return result


@lru_cache(maxsize=4)
def skeleton(gen):
    folder=next(k for k,v in FOLDERS.items() if v==gen)
    doc=decode(content(f'data/DAZ 3D/Genesis 8/{folder}/{ROOT[gen]}.dsf'))
    points=np.array(doc['geometry_library'][0]['vertices']['values'],dtype=float)
    bones={}
    for n in doc['node_library']:
        center=np.array([x['value'] for x in n['center_point']],dtype=float)
        ori=rotation([x['value'] for x in n['orientation']])
        bones[n['id']]=(n.get('parent','#')[1:],center,ori)
    weights={}
    for joint in doc['modifier_library'][0]['skin']['joints']:
        w=np.array(joint['node_weights']['values'])
        if w.size: weights[joint['node'][1:]]=(w[:,0].astype(int),w[:,1,None])
    return points,bones,weights


def authored(gen,doc):
    """Only transforms belonging to bones of this figure, ignoring cameras and accessories."""
    bones=skeleton(gen)[1]
    out=[]
    for node in doc['scene'].get('nodes',[]):
        ref=unquote(node.get('url',''))
        if '/'+ROOT[gen]+'.dsf#' not in ref: continue
        bone=ref.split('#')[-1]
        if bone not in bones or bone==ROOT[gen]: continue
        for kind,base in [('scale',1),('translation',0)]:
            for c in node.get(kind,[]):
                delta=c.get('current_value',c.get('value',base))-base
                if delta: out.append((bone,kind,c['id'],delta))
    return out


def constants(r):
    if 'authored' in r:
        yield from r['authored']
        return
    for f in asset(r).get('formulas',[]):
        ops=f.get('operations',[])
        if len(ops)!=3 or ops[2]['op']!='mult' or 'val' not in ops[1]: continue
        if unquote(ops[0].get('url','')).split('#')[-1]!=r['id']+'?value': continue
        bone,_,key=unquote(f['output']).split('#')[-1].partition('?')
        mode,_,axis=key.partition('/')
        if mode in ('scale','translation','center_point') and axis in ('x','y','z','general'):
            yield bone,mode,axis,ops[1]['val']


def scaled_points(gen,controls,layers,index):
    points,bones,weights=skeleton(gen)
    pts=points.copy()
    centers={k:b[1].copy() for k,b in bones.items()}
    for layer in layers:
        data=np.asarray(layer['points'])
        pts[data[:,0].astype(int)]+=data[:,1:]*layer['weight']
        if 'rig' not in layer['flags']: continue
        for bone,mode,axis,k in constants(index[layer['url']]):
            if mode=='center_point' and bone in centers and axis!='general':
                centers[bone]['xyz'.index(axis)]+=k*layer['weight']
    for r,w in controls:
        shifts={k:np.zeros(3) for k in bones}
        scales={k:np.zeros(3) for k in bones}
        for bone,mode,axis,k in constants(r):
            if mode=='scale':
                if axis=='general': scales[bone]+=k
                else: scales[bone]['xyz'.index(axis)]+=k
            if mode=='translation': shifts[bone]['xyz'.index(axis)]+=k
        # A child inherits its joint position even when it compensates parent scale.
        cache={}
        def transforms(b):
            if b in cache: return cache[b]
            parent,_,rot=bones[b]
            center=centers[b]
            pivot=shifts[b].copy()
            if parent:
                move,matrix=transforms(parent)
                pivot+=move+matrix@(center-centers[parent])
            matrix=rot@np.diag(scales[b])@rot.T
            cache[b]=(pivot,matrix)
            return cache[b]
        disp=np.zeros_like(pts)
        for b,(ids,weight) in weights.items():
            move,matrix=transforms(b)
            disp[ids]+=((pts[ids]-centers[b])@matrix.T+move)*weight
        ids=np.where(np.linalg.norm(disp,axis=1)>1e-10)[0]
        if not len(ids): raise ValueError('No rest effect: '+r['name'])
        yield dict(name=r['name'],url=r['url'],weight=w,points=np.column_stack((ids,disp[ids])),
                   flags=r['flags']+['rest'],minimum=r['min'],maximum=r['max'])
