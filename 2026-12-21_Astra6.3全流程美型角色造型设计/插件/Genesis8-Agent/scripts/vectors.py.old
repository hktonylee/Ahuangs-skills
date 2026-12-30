"""Resolve static DUF changes to base-resolution, DAZ-coordinate vertex deltas."""
from collections import defaultdict
from functools import lru_cache
from urllib.parse import unquote
from duf import catalog, records, require, value_of, figure, check
from sources import asset, COUNT


@lru_cache(maxsize=None)
def lookup(gen):
    index={r['url']:r for r in catalog() if r['gen']==gen and not r['attachment'] and not r['projection']}
    index.update({r['url']:r for r in records(gen)})
    canonical={unquote(u).casefold():u for u in index}
    byid=defaultdict(list)
    reverse=defaultdict(list)
    for u,r in index.items():
        if r['candidate']: byid[r['id']].append(u)
        for dst,mult in r.get('drives',[]):
            if dst in index: reverse[dst].append((u,mult))
    return index,canonical,byid,reverse


def state(doc,gen):
    parents=figure(doc,gen)
    index,canonical,byid,_=lookup(gen)
    embedded={unquote(m['id']):m for m in doc.get('modifier_library',[]) if m.get('morph')}
    vals,local,unknown={},{},{}
    for m in doc['scene'].get('modifiers',[]):
        if unquote(m.get('parent','')) not in parents: continue
        ref=unquote(m.get('url',''))
        key=canonical.get(ref.casefold())
        ch=m.get('channel',{})
        if ref.startswith('#') and ref[1:] in embedded:
            d=embedded[ref[1:]]
            matches=[u for u in byid[ref[1:]] if index[u]['name']==d['name']]
            require(len(matches)==1,'Unknown or ambiguous embedded morph: '+ref)
            key=matches[0]
            local[key]=d
            ch=ch or d['channel']
        if key is None:
            if ch: unknown[ref]=value_of(ch)
            continue
        require(key not in vals,'Duplicate modifier: '+ref)
        vals[key]=value_of(ch,index[key]['default'])
    return vals,local,unknown


def delta(row,gen,embedded=None):
    require('bad-deltas' not in row['flags'] and 'vertex-count-mismatch' not in row['flags'],
            'Incompatible displacement: '+row['name'])
    m=embedded or asset(row)
    data=m.get('morph',{})
    pts=data.get('deltas',{}).get('values',[])
    n=COUNT[gen]
    require(pts and data.get('vertex_count') in (-1,n) and len(pts)==data['deltas']['count']
            and all(0<=p[0]<n for p in pts),'Bad geometry: '+row['name'])
    return pts


def changes(before,after,gen):
    """Compare with the neutral DUF or an explicit reference, never assume all controls start at zero."""
    a,local0,unknown0=state(before,gen)
    b,local1,unknown1=state(after,gen)
    require(unknown0==unknown1,'Unindexed modifier changed')
    require(before['scene'].get('animations',[])==after['scene'].get('animations',[]),'Animation change')
    index,_,_,reverse=lookup(gen)
    def raw(values,key):
        return values.get(key,index[key]['default'] or 0)
    roots={k for k in set(a)|set(b) if raw(a,k)!=raw(b,k)}
    active=set()
    def visit(u,stack):
        require(u not in stack,'ERC cycle: '+u)
        if u in active: return
        active.add(u)
        for dst,_ in index[u].get('drives',[]):
            if dst in index: visit(dst,stack|{u})
    for k in roots:
        r=index[k]
        require(r['candidate'] and r['mode'] in ('delta','linked','rest'),
                'DUF only, no supported static geometry: '+r['name'])
        check(r,raw(b,k))
        visit(k,set())

    def effective(values):
        out={}
        def visit(u,stack):
            if u in out: return out[u]
            require(u not in stack,'ERC cycle: '+u)
            r=index[u]
            v=raw(values,u)+sum(visit(src,stack|{u})*w for src,w in reverse[u])
            for parent,factor in r.get('gates',[]):
                if parent in index: v*=visit(parent,stack|{u})*factor
            if r.get('clamped') and r['min'] is not None and r['max'] is not None:
                v=min(r['max'],max(r['min'],v))
            out[u]=v
            return v
        return {u:visit(u,set()) for u in active}
    old,new=effective(a),effective(b)
    layers=[]
    for u in sorted(active):
        r=index[u]
        if not r['deltas'] or abs(new[u]-old[u])<1e-12: continue
        d=local1.get(u,local0.get(u))
        if u in local0 and u in local1:
            require(local0[u]['morph']==local1[u]['morph'],'Embedded geometry changed')
        layers.append(dict(name=r['name'],url=u,weight=new[u]-old[u],points=delta(r,gen,d),
                           flags=r['flags'],minimum=r['min'],maximum=r['max']))
    controls=[(index[u],new[u]-old[u]) for u in sorted(active)
              if index[u]['mode']=='rest' and 'scale' in index[u]['outputs'] and new[u]!=old[u]]
    if any('scale' in n or 'translation' in n for n in after['scene']['nodes']):
        from rest import authored
        extra=authored(gen,after)
        if extra and extra!=authored(gen,before):
            controls.append((dict(authored=extra,name='DUF bone transforms',url='scene:rest',
                                  flags=['rig'],min=0,max=1),1))
    if controls:
        from rest import scaled_points
        from sources import neutral
        require(a==state(neutral(gen),gen)[0],
                'Rest scaling requires the neutral DUF as reference')
        layers.extend(scaled_points(gen,controls,layers,index))
    require(not roots or layers,'No static mesh effect at this value')
    return layers
