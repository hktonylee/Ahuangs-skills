"""Read immutable DAZ assets from content roots or original installer archives."""
import gzip
import hashlib
import json
import os
from functools import lru_cache
from pathlib import Path
from zipfile import ZipFile

BASE = Path(__file__).resolve().parents[1]
INDEX = BASE/'index'
RECORDS = BASE.parents[1]/'美型角色/G8安装记录'
ARCHIVES = Path(os.environ.get('G8_PACKS', Path.home()/'Downloads/中文汉化（需解压）/Genesis8'))
ROOT = {'8':'Genesis8Female','8.1':'Genesis8_1Female','8M':'Genesis8Male','8.1M':'Genesis8_1Male'}
FOLDERS = {'Female':'8','Female 8_1':'8.1','Male':'8M','Male 8_1':'8.1M'}
COUNT = {'8':16556,'8.1':16556,'8M':16384,'8.1M':16384}
DEFAULT = ('G:/DAZ3D/MyInstall','G:/DAZXD/ContentXD','G:/DAZ3D/MyLibrary',
           'C:/Users/Public/Documents/My DAZ 3D Library') if os.name=='nt' else ()
LIBRARIES = [Path(x) for x in os.environ.get('G8_LIBRARIES',os.pathsep.join(DEFAULT)).split(os.pathsep) if x]


def decode(data):
    if data.startswith(b'\x1f\x8b'):
        data = gzip.decompress(data)
    return json.loads(data.decode('utf-8-sig'))


def digest(data):
    return hashlib.sha256(data).hexdigest()


@lru_cache(maxsize=32)
def archive(path):
    return ZipFile(path)


SNAPSHOT = BASE/'assets/Genesis8.zip'


@lru_cache(maxsize=1)
def inventory():
    if not SNAPSHOT.is_file():
        return [], {}
    data=json.loads(archive(SNAPSHOT).read('library.json'))
    return data['roots'],{r['file'].casefold():r for r in data['files']}


def content(rel,sha=None,pack=None):
    record = inventory()[1].get(rel.casefold())
    if record and not sha: sha=record['sha256']
    for root in LIBRARIES:
        path=root/rel
        if path.is_file():
            b=path.read_bytes()
            break
    else:
        if record and not record['shared']:
            b=archive(SNAPSHOT).read(record['file'])
        elif pack and (ARCHIVES/pack).is_file():
            z=archive(ARCHIVES/pack)
            key='Content/'+rel
            if key not in z.NameToInfo:
                matches=[p for p in z.namelist() if p.casefold()==key.casefold()]
                if len(matches)!=1: raise ValueError('Missing or ambiguous ZIP path: '+key)
                key=matches[0]
            b=z.read(key)
        else:
            raise FileNotFoundError(f'Missing {rel}. Set G8_LIBRARIES or G8_PACKS.')
    if sha and digest(b)!=sha: raise ValueError('Asset changed, refresh index: '+rel)
    return b


def neutral(gen):
    sex='Male' if gen.endswith('M') else 'Female'
    version=gen.rstrip('M')
    return decode(content(f'People/Genesis 8 {sex}/Genesis {version} Basic {sex}.duf'))


def geometry(gen):
    from urllib.parse import unquote
    folder=next(k for k,v in FOLDERS.items() if v==gen)
    mesh=decode(content(f'data/DAZ 3D/Genesis 8/{folder}/{ROOT[gen]}.dsf'))['geometry_library'][0]
    uv=decode(content(unquote(mesh['default_uv_set'].split('#')[0]).lstrip('/')))['uv_set_library'][0]
    if mesh['vertices']['count']!=COUNT[gen] or uv['vertex_count']!=COUNT[gen]:
        raise ValueError('Wrong figure or UV')
    return mesh,uv


def asset(row):
    rel=row['file']
    b=content(rel,row['sha256'],row.get('pack'))
    matches = [m for m in decode(b).get('modifier_library',[]) if m['id']==row['id']]
    if len(matches)!=1 or matches[0]['name']!=row['name']:
        raise ValueError('Wrong modifier: '+rel)
    return matches[0]
