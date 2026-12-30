"""Refresh the offline snapshot through the user's existing SSH host definition."""
import argparse
import json
import os
import subprocess
import tempfile
from pathlib import Path
from zipfile import ZipFile
from sources import ARCHIVES, BASE, RECORDS, archive, digest


def fetch(host, address):
    verified=set()
    for line in (RECORDS/'installed.jsonl').read_text(encoding='utf8').splitlines():
        pack,rel,h,_=json.loads(line)
        if '/genesis 8/' in rel.lower() and rel.lower().endswith('.dsf') and (ARCHIVES/pack).is_file():
            if digest(archive(ARCHIVES/pack).read('Content/'+rel))!=h:
                raise ValueError('Bad local archive member '+rel)
            verified.add(h)
    code=Path(__file__).with_name('collect.py').read_text(encoding='utf8')
    code=code.replace('set(())  # LOCAL_HASHES','set('+repr(sorted(verified))+')')
    cmd=['ssh','-oBatchMode=yes','-oStrictHostKeyChecking=yes','-oConnectTimeout=12']
    if address: cmd+=['-oHostName='+address,'-oProxyCommand=none']
    dest=BASE/'assets/Genesis8.zip'
    dest.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=dest.parent) as tmp:
        target=Path(tmp)/dest.name
        with target.open('wb') as f:
            subprocess.run(cmd+[host,'python -B -'],input=code.encode(),stdout=f,check=True)
        with ZipFile(target) as z:
            info=json.loads(z.read('library.json'))
            for row in info['files']:
                if row['shared']:
                    if row['sha256'] not in verified: raise ValueError(row['file'])
                elif digest(z.read(row['file']))!=row['sha256']: raise ValueError(row['file'])
            paths={r['file'].casefold() for r in info['files']}
            if not all(r['file'].casefold() in paths for r in map(json.loads,(BASE/'index/channels.jsonl').read_text(encoding='utf8').splitlines())):
                raise ValueError('Mapped libraries incomplete, retained previous snapshot')
        os.replace(target,dest)
    print(len(info['roots']),'mapped libraries,',len(paths),'distinct files,',sum(r['shared'] for r in info['files']),'shared files')


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--host',default='your-windows-host')
    parser.add_argument('--address')
    args=parser.parse_args()
    fetch(args.host,args.address)
