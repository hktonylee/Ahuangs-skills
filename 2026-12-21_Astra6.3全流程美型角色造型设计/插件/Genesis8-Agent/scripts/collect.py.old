"""Run on the DAZ workstation. Stream one ZIP to stdout, without opening Studio."""
import hashlib
import json
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

# The Mac caller supplies the hashes of already verified installation archives.
shared = set(())  # LOCAL_HASHES
figures = ('Female','Male','Female 8_1','Male 8_1')


def libraries():
    import winreg
    with winreg.OpenKey(winreg.HKEY_CURRENT_USER,r'Software\DAZ\Studio4') as k:
        for i in range(winreg.QueryValueEx(k,'NumContentDirs')[0]):
            yield Path(winreg.QueryValueEx(k,'ContentDir'+str(i))[0])


def files(root):
    base=root/'data/DAZ 3D/Genesis 8'
    for p in sorted(base.rglob('*.dsf')):
        rel=p.relative_to(base).parts
        if len(rel)>2 and rel[1].lower() in ('morphs','projection morphs'):
            yield p
        elif rel[0] in figures and (len(rel)==2 or rel[1].lower()=='uv sets'):
            yield p
    for sex in ('Male','Female'):
        for gen in ('8','8.1'):
            path=root/f'People/Genesis 8 {sex}/Genesis {gen} Basic {sex}.duf'
            if path.is_file(): yield path


def collect():
    roots=list(libraries())
    out={}
    with ZipFile(sys.stdout.buffer,'w',compression=ZIP_DEFLATED,compresslevel=4) as z:
        for i,root in enumerate(roots):
            for p in files(root):
                name=p.relative_to(root).as_posix()
                b=p.read_bytes()
                h=hashlib.sha256(b).hexdigest()
                key=name.casefold()
                if key in out:
                    if h!=out[key]['sha256']:
                        raise ValueError('Conflicting DSFs: '+name)
                    out[key]['roots'].append(i)
                    continue
                out[key]=dict(file=name,sha256=h,roots=[i],shared=h in shared)
                if h not in shared: z.writestr(name,b)
        z.writestr('library.json',json.dumps(dict(roots=[p.as_posix() for p in roots],
                   files=list(out.values())),ensure_ascii=False,separators=(',',':')).encode())


if __name__=='__main__':
    collect()
