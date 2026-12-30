"""Edit a static figure's actual DUF channels. Never change an input file implicitly."""
import argparse
import gzip
import json
import math
import os
import tempfile
import shutil
import subprocess
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote, unquote

from sources import BASE, INDEX, ROOT, decode, neutral

TARGET = {'8':'G8','8.1':'G81','8M':'G8M','8.1M':'G81M'}


def require(ok,msg):
    if not ok: raise ValueError(msg)


@lru_cache(maxsize=1)
def catalog():
    return list(map(json.loads,(INDEX/'channels.jsonl').read_text(encoding='utf8').splitlines()))


@lru_cache(maxsize=None)
def records(gen):
    return list(map(json.loads,(INDEX/(TARGET[gen]+'.jsonl')).read_text(encoding='utf8').splitlines()))


def read(path):
    b=Path(path).read_bytes()
    return decode(b),b.startswith(b'\x1f\x8b')


@lru_cache(maxsize=1)
def passed():
    return {(g,r['name']) for g in ROOT for r in records(g)
            if r.get('readback') and r['readback'][0]==.125 and not any(r['readback'][2:])}


@lru_cache(maxsize=None)
def keys(gen):
    result={}
    for r in records(gen):
        for k in {r['name'],r['url']}:
            result.setdefault(k,[]).append(r)
    return result


def resolve(gen,name):
    choices=keys(gen).get(name,[])
    require(choices,'Unknown or non-editable channel: '+name)
    require(len(choices)==1,'Ambiguous name, select a full URL: '+str([r['url'] for r in choices]))
    return choices[0]


def figure(doc,gen):
    require(doc['asset_info']['type'] in ('character','scene','scene_subset'),'not a static figure DUF')
    roots=[n for n in doc['scene'].get('nodes',[]) if unquote(n.get('url','')).split('#')[-1] in ROOT.values()]
    require(len(roots)==1 and unquote(roots[0]['url']).endswith('/'+ROOT[gen]+'.dsf#'+ROOT[gen]),
            'wrong generation or multiple Genesis figures')
    node=roots[0]
    parents=['#'+unquote(node['id'])]
    for geom in node.get('geometries',[]):
        if unquote(geom.get('url','')).split('#')[-1] in ('geometry','Genesis81FemaleGeom','Genesis81MaleGeom'):
            parents.append('#'+unquote(geom['id']))
    require(len(parents)<=2,'multiple figure geometries')
    return parents


def value_of(c,default=0):
    return c.get('current_value',c.get('value',default))


def check(r,v):
    require(type(v) in (float,int) and math.isfinite(v) and r['min']<=v<=r['max'],
            f"{r['name']} outside [{r['min']}, {r['max']}]: {v!r}")


def locate(doc,parents,r,create=False):
    scene=doc['scene']
    mods=scene.get('modifiers',[])
    names={r['id'],r['name']}
    embedded=[d for d in doc.get('modifier_library',[]) if unquote(d.get('id','')) in names or d.get('name') in names]
    require(len(embedded)<=1,'multiple embedded definitions')
    if embedded:
        definition=embedded[0]
        require(unquote(definition['id'])==r['id'] and definition.get('name')==r['name'],
                'different embedded modifier with same name')
        url='#'+r['id']
    else:
        url=unquote(r['url'])
    selected=[m for m in mods if unquote(m.get('parent','')) in parents]
    matches=[m for m in selected if unquote(m.get('url','')).casefold()==url.casefold()]
    require(len(matches)<=1,'duplicate target '+r['name'])
    if matches: names.add(unquote(matches[0]['id']))
    for a in scene.get('animations',[]):
        token=unquote(a.get('url','')).split('#')[-1].split('?')[0].rstrip(':')
        require(token not in names,'animation conflict: '+r['name'])
    for m in selected:
        if matches and m is matches[0]: continue
        require(unquote(m['id']) not in names and unquote(m.get('url','')).split('#')[-1] not in names,
                'modifier collision: '+r['name'])
    if embedded:
        require(matches and not matches[0].get('channel'),'ambiguous embedded reference')
        ch=definition['channel']
    elif matches:
        ch=matches[0].get('channel',{})
    elif create:
        require(all(unquote(m['id']) not in names for m in mods),'id already used by another figure')
        ch=dict(id=r['channel'],type='float',name='Value')
        is_geo=r['parent'] in ('geometry','Genesis81FemaleGeom','Genesis81MaleGeom')
        if is_geo and len(parents)==1:
            require(r.get('readback'),'missing figure geometry')
        parent=parents[-1] if is_geo else parents[0]
        scene.setdefault('modifiers',[]).append(dict(id=quote(r['name'],safe=''),url=r['url'],
                                                   parent='#'+quote(parent[1:],safe=''),channel=ch))
    else:
        return None
    require(ch.get('id')==r['channel'] and ch.get('type')=='float' and not ch.get('locked'),
            'locked or incompatible channel: '+r['name'])
    return ch


def edit(doc,gen,values):
    require(isinstance(values,dict) and values,'expected nonempty JSON object')
    s=doc['scene']
    preset=doc['asset_info']['type']=='preset_shape'
    if preset: require(not s.get('nodes') and not s.get('modifiers'),'mixed preset')
    else: parents=figure(doc,gen)
    seen=set()
    for name,v in values.items():
        r=resolve(gen,name)
        check(r,v)
        require(r['id'] not in seen,'duplicate channel in recipe')
        seen.add(r['id'])
        if preset:
            require(r['kind']=='Modifier/Shape' and 'duplicate-name' not in r['flags'],'unique shape only')
            url='name://@selection#'+r['name']+':?value/value'
            matches=[a for a in s.get('animations',[]) if unquote(a['url'])==url]
            require(len(matches)==1,'expected existing selection channel')
            frames=matches[0]['keys']
            require(len(frames)==1 and len(frames[0])==2 and frames[0][0]==0,'animated preset')
            frames[0][1]=v
        else:
            ch=locate(doc,parents,r,True)
            require(ch.get('min',r['min'])<=v<=ch.get('max',r['max']),'outside embedded bounds')
            ch.update(value=v,current_value=v)
    return doc


def save(path,j,gz,replace=False):
    path=Path(path)
    raw=json.dumps(j,ensure_ascii=False,allow_nan=False,indent=2).encode()
    if gz: raw=gzip.compress(raw,mtime=0)
    with tempfile.TemporaryDirectory(dir=path.parent) as td:
        tmp=Path(td)/path.name
        tmp.write_bytes(raw)
        require(read(tmp)==(j,gz),'readback failed')
        if replace: os.replace(tmp,path)
        else: os.link(tmp,path)


def unique(pairs):
    d=dict(pairs)
    require(len(d)==len(pairs),'duplicate JSON key')
    return d


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('gen',choices=ROOT)
    p.add_argument('input',help='base or an existing static DUF')
    p.add_argument('output',type=Path)
    p.add_argument('values',help='JSON object or JSON recipe path')
    p.add_argument('--blend',type=Path,help='also import the output with background Blender')
    p.add_argument('--in-place',action='store_true',help='explicitly update the same input DUF')
    args=p.parse_args()
    j,gz=(neutral(args.gen),True) if args.input=='base' else read(args.input)
    v=json.loads(args.values if args.values.strip().startswith('{') else Path(args.values).read_text(encoding='utf-8-sig'),
                 object_pairs_hook=unique)
    require(args.output.suffix.lower()=='.duf','output must be a DUF')
    if args.in_place:
        require(args.input!='base' and Path(args.input).resolve()==args.output.resolve()
                and not args.output.is_symlink(),'in-place needs the same real path')
    if args.blend:
        require(args.blend.suffix.lower()=='.blend' and not args.blend.exists(),'Use a new .blend path')
        binary=os.environ.get('BLENDER') or shutil.which('blender') or '/Applications/Blender.app/Contents/MacOS/Blender'
        require(Path(binary).is_file(),'Set BLENDER to the executable')
        from vectors import changes
        edit(j,args.gen,v)
        changes(neutral(args.gen),j,args.gen)
    else: edit(j,args.gen,v)
    save(args.output,j,gz,args.in_place)
    if args.blend:
        subprocess.run([binary,'--background','--factory-startup','--disable-autoexec','--python-exit-code','1',
                        '-P',str(BASE/'scripts/blender.py'),'--',args.gen,str(args.output.resolve()),
                        str(args.blend.resolve())],check=True)
    print(args.output,'DUF readback OK:',len(v),'channels')
