"""Index installed libraries or reproduce the local installation from its manifest."""
import argparse
import json
import math
import os
from collections import Counter, defaultdict
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import quote, unquote
from sources import (ARCHIVES, BASE, COUNT, FOLDERS, INDEX, RECORDS, ROOT,
                     archive, decode, digest, inventory, SNAPSHOT)

GROUPS = {
    '眉骨与眉形':'眉 brow',
    '眼睛与眼睑':'眼 睫 虹膜 瞳 泪腺 eye iris lid canth lash pupil cornea',
    '鼻子':'鼻 nose nostril nasal',
    '嘴唇与口腔':'嘴 唇 口腔 牙 舌 lip mouth philtrum teeth tongue',
    '下颌与脸颊':'酒窝 下巴 颏 下颌 颧 颊 面颊 腮 jaw cheek chin jowl',
    '耳朵':'耳 ears earshape earlobe',
    '颅骨与脸型':'颅 额 太阳穴 头 脸 面部 cranium skull forehead head temple face facial',
    '颈部':'颈 脖 neck throat',
    '手与指甲':'手 指甲 hand nail finger thumb',
    '手臂与肩':'臂 肩 肘 锁骨 shoulder forearm arms arm_ elbow collar clavicle',
    '胸部':'胸 乳 breast pectoral nipple areola chest cleavage',
    '腰腹与背':'人鱼线 怀孕 腰 腹 背 肚 肋 脐 waist abdomen belly ribs navel stomach torso dorsal',
    '髋臀':'臀 髋 胯 hip pelvis glute butt',
    '腿部':'腿 膝 踝 thigh leg calf calves knee shin ankle',
    '脚部':'足 脚 趾 foot feet toe',
    '身体与整体比例':'身高 体型 体重 身材 body height weight figure fitness proportion',
}


def classify(r):
    if r.get('attachment'): return '附件'
    if r.get('projection'): return '投射'
    if not r['candidate']: return '隐藏与辅助'
    for text in (r['label'] or '',r['name'],r['group'] or ''):
        for k,words in GROUPS.items():
            if any(w in text.lower() for w in words.split()): return k
    return '表情与姿态' if r['kind']=='Modifier/Pose' else '其他塑形'


def scope(rel):
    parts=rel.split('/')
    if len(parts)<6 or [s.lower() for s in parts[:3]]!=['data','daz 3d','genesis 8']:
        return None
    if parts[4].lower() not in ('morphs','projection morphs') or not rel.lower().endswith('.dsf'):
        return None
    figure=parts[3].casefold()
    if figure.startswith('genesis 8_1 '): return '8.1M' if ' male ' in figure else '8.1'
    return next((g for f,g in reversed(list(FOLDERS.items())) if figure==f.casefold() or
                figure.startswith(f.casefold()+' ')),None)


def bind_links(rows):
    """Resolve additive linear ERC edges on either side, including hidden children."""
    lookup={unquote(r['url']).casefold():r for r in rows}
    by_id=defaultdict(list)
    for r in rows:
        by_id[r['gen'],r['id']].append(r)
    def endpoint(ref,r):
        path=unquote(ref.split('?')[0].split(':',1)[-1])
        if not path.startswith('#'): return lookup.get(path.casefold())
        if path[1:]==r['id']: return r
        matches=by_id[r['gen'],path[1:]]
        return matches[0] if len(matches)==1 else None
    for r in rows:
        for f in r.pop('_links'):
            ops=f.get('operations',[])
            if f.get('stage','sum') not in ('sum','mult') or not ops: continue
            src=ops[0].get('url','')
            if not src.endswith('?value') or ops[0]['op']!='push': continue
            a,b=endpoint(src,r),endpoint(f['output'],r)
            if not a or not b or a['gen']!=b['gen'] or a.get('attachment') or b.get('attachment'): continue
            if a.get('projection') or b.get('projection'): continue
            if len(ops)==1: factor=1
            elif len(ops)==3 and ops[1]['op']=='push' and ops[2]['op']=='mult' and isinstance(ops[1].get('val'),(float,int)):
                factor=ops[1]['val']
            else: continue
            if f.get('stage')=='mult':
                gate=[a['url'],factor]
                if gate not in b.setdefault('gates',[]): b['gates'].append(gate)
                continue
            link=[b['url'],factor]
            if link not in a.setdefault('drives',[]): a['drives'].append(link)
    def reaches(r,stack):
        if r['url'] in stack: return False
        if r['deltas']:
            return not {'bad-deltas','vertex-count-mismatch'}.intersection(r['flags'])
        return any(reaches(lookup[unquote(u).casefold()],stack|{r['url']}) for u,_ in r.get('drives',[]))
    def scale_control(r,stack):
        if r['url'] in stack or r['deltas']: return False
        if 'scale' in r['outputs'] and set(r['outputs'])<={'translation','scale'}: return True
        return bool(r.get('drives')) and all(scale_control(lookup[unquote(u).casefold()],stack|{r['url']}) for u,_ in r['drives'])
    for r in rows:
        if not r['candidate']: r['mode']='reference' 
        elif r['deltas'] and reaches(r,set()): r['mode']='delta'
        elif not r['deltas'] and reaches(r,set()): r['mode']='linked'
        elif scale_control(r,set()): r['mode']='rest'
        else: r['mode']='duf'
        if r['candidate'] and len([v for v in by_id[r['gen'],r['id']] if v['candidate']])>1:
            r['flags'].append('duplicate-id')


def definitions(rel, data, library, pack=None):
    gen = scope(rel)
    attachment=rel.split('/')[3].lower() not in {f.lower() for f in FOLDERS}
    projection = rel.split('/')[4].lower()=='projection morphs'
    for m in decode(data).get('modifier_library',[]):
        c = m.get('channel',{})
        kind = m.get('presentation',{}).get('type','')
        sh = m.get('morph',{})
        pts = sh.get('deltas',{}).get('values',[])
        n = sh.get('vertex_count')
        formulas = m.get('formulas',[])
        outputs = sorted({f['output'].split('?')[-1].split('/')[0] for f in formulas})
        visible,locked = c.get('visible',True),c.get('locked',False)
        valid = (not projection and not attachment and visible and not locked and c.get('type')=='float'
                 and kind in ('Modifier/Shape','Modifier/Pose') and c.get('id')=='value'
                 and all(isinstance(c.get(key),(int,float)) and math.isfinite(c[key]) for key in ('min','max')))
        flags = []
        if sh.get('hd_url'): flags.append('HD')
        if pts and n not in (-1,COUNT[gen]): flags.append('vertex-count-mismatch')
        if pts and n==-1: flags.append('unspecified-count')
        if pts and (len(pts)!=sh['deltas'].get('count') or len(set(p[0] for p in pts))!=len(pts)
                    or any(len(p)!=4 or not 0<=p[0]<COUNT[gen] or not all(map(math.isfinite,p)) for p in pts)):
            flags.append('bad-deltas')
        if 'value' in outputs: flags.append('linked')
        if set(outputs)-{'value'}: flags.append('rig')
        if attachment: flags.append('attachment')
        if projection: flags.append('projection')
        if not visible: flags.append('hidden')
        if locked: flags.append('locked')
        if not pts: flags.append('no-deltas')
        yield dict(_links=[f for f in formulas if f['output'].endswith('?value')],gen=gen,name=m.get('name',m['id']),label=c.get('label'),id=m['id'],
                   url='/'+quote(rel)+'#'+quote(m['id'],safe=''),file=rel,library=library,
                   group=m.get('group'),kind=kind,channel=c.get('id'),type=c.get('type'),
                   default=c.get('value'),min=c.get('min'),max=c.get('max'),step=c.get('step_size'),
                   candidate=valid,deltas=len(pts),formulas=len(formulas),sha256=digest(data),
                   parent=unquote(m.get('parent','')).split('#')[-1],pack=pack,
                   visible=visible,locked=locked,clamped=c.get('clamped'),percent=c.get('display_as_percent'),
                   vertex_count=n,flags=flags,projection=projection,attachment=attachment,outputs=outputs,
                   linked_to=sorted({unquote(f['output'].split('#')[-1].split('?')[0]) for f in formulas
                                     if f['output'].endswith('?value')}))


def manifest():
    if not (RECORDS/'installed.jsonl').exists(): return {}
    files = {}
    for line in (RECORDS/'installed.jsonl').read_text(encoding='utf8').splitlines():
        pack,rel,h,_ = json.loads(line)
        if scope(rel): files[rel.casefold()] = (pack,rel,h)
    return files


def collect(roots,packs):
    previous = [json.loads(l) for l in (INDEX/'channels.jsonl').read_text(encoding='utf8').splitlines()]
    installed = manifest()
    rows, skipped, seen = [],[],{}
    def add(rel,data,lib,pack):
        key = rel.casefold()
        if key in seen:
            if digest(data)!=seen[key]: raise ValueError('Conflicting libraries: '+rel)
            return
        seen[key]=digest(data)
        new = list(definitions(rel,data,lib,pack))
        if not new: skipped.append(rel)
        rows.extend(new)

    if roots:
        for root in roots:
            folder = root/'data/DAZ 3D/Genesis 8'
            if not folder.is_dir(): raise FileNotFoundError(folder)
            for file in sorted(folder.rglob('*')):
                rel=file.relative_to(root).as_posix()
                if not scope(rel) or not file.is_file(): continue
                b=file.read_bytes()
                src=installed.get(rel.casefold())
                add(rel,b,root.name,src[0] if src and src[2]==digest(b) else None)
        missing = set(installed)-seen.keys()
        if missing: raise ValueError(f'{len(missing)} previously installed DSFs missing. Include all library roots.')
        if {r['file'].casefold() for r in previous} - seen.keys():
            raise ValueError('Incomplete library scan would remove existing definitions')
    else:
        mapped,files=inventory()
        if not files: raise ValueError('Missing snapshot, run fetch.py or use library roots.')
        for key,item in files.items():
            rel=item['file']
            if not scope(rel): continue
            src=installed.get(key)
            pack=src[0] if src and src[2]==item['sha256'] else None
            if item['shared']:
                if not pack: raise ValueError('Unresolved shared file '+rel)
                data=archive(packs/pack).read('Content/'+src[1])
            else:
                data=archive(SNAPSHOT).read(rel)
            if digest(data)!=item['sha256']: raise ValueError('Wrong file hash '+rel)
            add(rel,data,Path(mapped[item['roots'][0]]).name,pack)
        if {r['file'].casefold() for r in previous}-seen.keys():
            raise ValueError('Incomplete snapshot')
    return rows,skipped


def summarize(rows):
    return dict(definitions=len(rows),modes=dict(Counter(r["mode"] for r in rows)), candidates=sum(r['candidate'] for r in rows),
                shapes=sum(r['candidate'] and r['kind']=='Modifier/Shape' for r in rows),
                poses=sum(r['candidate'] and r['kind']=='Modifier/Pose' for r in rows),
                with_deltas=sum(r['candidate'] and bool(r['deltas']) for r in rows),
                projection=sum(bool(r.get('projection')) for r in rows),
                attachments=sum(bool(r.get('attachment')) for r in rows),
                categories=dict(sorted(Counter(r['category'] for r in rows if r['candidate']).items())))


def build(roots,packs):
    rows,skipped = collect(roots,packs)
    rows.sort(key=lambda r:(r['gen'],r['file'].casefold(),r['id']))
    bind_links(rows)
    report=BASE/'validation/mesh.jsonl'
    trials={}
    if report.exists():
        for t in map(json.loads,report.read_text(encoding='utf8').splitlines()):
            trials[t['target'],t['url'],t['sha256'],t['mode']]=t
    historical={}
    for file in ('G8','G81'):
        for line in (INDEX/(file+'.jsonl')).read_text(encoding='utf8').splitlines():
            r = json.loads(line)
            if r.get('readback') is not None:
                historical[r['target'],r['url'].casefold(),r['sha256']]=r['readback']
    names = Counter((r['gen'],r['name']) for r in rows if r['candidate'])
    products = defaultdict(list)
    for r in rows:
        if names[r['gen'],r['name']]>1 and 'duplicate-name' not in r['flags']:
            r['flags'].append('duplicate-name')
        r['category']=classify(r)
        if r['pack']: products[r['pack']].append(r)
    info = dict(source='libraries' if roots else 'mapped DAZ libraries, SHA-256 verified',no_modifier_library=skipped,
                sources={g:summarize([r for r in rows if r['gen']==g]) for g in ROOT},
                products={k:summarize(v) for k,v in sorted(products.items())},targets={})
    with TemporaryDirectory(dir=INDEX) as tmp:
        def write(name,data):
            with (Path(tmp)/name).open('w',encoding='utf8') as f:
                for r in data: print(json.dumps(r,ensure_ascii=False,separators=(',',':')),file=f)
        write('channels.jsonl',rows)
        browser={}
        for gen,file in zip(ROOT,['G8','G81','G8M','G81M']):
            target=[]
            for r in rows:
                if not r['candidate']: continue
                obs = historical.get((gen,r['url'].casefold(),r['sha256']))
                if r['gen']==gen or (obs and gen=='8.1' and r['gen']=='8'):
                    check=trials.get((gen,r['url'],r['sha256'],r['mode']),{})
                    target.append(dict(target=gen,readback=obs,mesh_status=check.get('status','untested'),
                                       max_mm=check.get('max_mm'),**r))
            if not target: continue
            write(file+'.jsonl',target)
            fields='name label id file pack library category flags min max default kind mesh_status mode max_mm'.split()
            browser[gen]=[{k:r[k] for k in fields}|({'key':r['url']} if 'duplicate-name' in r['flags'] else {})
                          for r in target]
            info['targets'][gen]=dict(summarize(target),historical_readbacks=sum(bool(r['readback']) for r in target),
                                      distinct_names=len({r['name'] for r in target}),
                                      mesh_status=dict(Counter(r['mesh_status'] for r in target)),
                                      shape_status=dict(Counter(r['mesh_status'] for r in target if r['kind']=='Modifier/Shape')))
        if sum(v['historical_readbacks'] for v in info['targets'].values())!=len(historical):
            raise ValueError('Historical source changed. Review before replacing verified records.')
        template=(BASE/'scripts/catalog.html').read_text(encoding='utf8')
        inline=json.dumps(browser,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
        (Path(tmp)/'参数表.html').write_text(template.replace('__ROWS__',inline),encoding='utf8')
        (Path(tmp)/'summary.json').write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
        for path in Path(tmp).iterdir(): os.replace(path,INDEX/path.name)
    print(len(rows),'definitions;',len(products),'packs;',len(skipped),'DSFs without modifier_library')
    for g,s in info['targets'].items(): print(g,{k:v for k,v in s.items() if k!='categories'})


if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('roots',nargs='*',type=Path,help='all extracted content libraries')
    cli.add_argument('--packs',type=Path,default=ARCHIVES)
    args=cli.parse_args()
    build(args.roots,args.packs)
