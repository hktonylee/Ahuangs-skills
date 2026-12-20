"""Query the actual DUF catalog. Multiple search terms are combined with AND."""
import argparse
import json
from duf import ROOT, records, catalog

synonyms={'微笑':'smile','笑容':'smile','眉':'brow','眨眼':'blink','眼':'eye','眼睑':'lid',
          '嘴':'mouth','下颌':'jaw','嘴唇':'lip','身体':'body','头部':'head','头围':'propagatinghead',
          '耳':'ear','鼻':'nose','脸颊':'cheek','睫毛':'eyelash','梨形':'pear','肌肉':'bodybuilder',
          '表情':'expression','手':'hand','脚':'foot','手指':'finger','指甲':'nail','缩放':'scl',
          '爱酱':'aican','aichan':'aican','宽度':'width','下巴':'chin','颅骨':'cranium','下颚':'jaw',
          '肩':'shoulder','腰':'waist','腿':'leg','腿长':'legslength','臀':'glute','宽':'width'}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('gen',choices=ROOT)
    p.add_argument('terms',nargs='*')
    p.add_argument('--json',action='store_true')
    p.add_argument('--shape',action='store_true')
    p.add_argument('--all',action='store_true',help='include hidden, accessory and corrective definitions')
    p.add_argument('--mode',choices=['delta','linked','rest','duf','reference'])
    p.add_argument('--status',choices=['moved','review','duf_only','untested'])
    p.add_argument('--exact',action='store_true')
    p.add_argument('--verified',action='store_true',help='historical DAZ raw value readback')
    p.add_argument('--limit',type=int)
    p.add_argument('--count',action='store_true')
    args=p.parse_intermixed_args()
    rows=records(args.gen)
    if args.all: rows=rows+[r for r in catalog() if r['gen']==args.gen and not r['candidate']]
    count=0
    for r in rows:
        if args.shape and r['kind']!='Modifier/Shape': continue
        if args.mode and r['mode']!=args.mode: continue
        if args.status and args.status!=r.get('mesh_status'): continue
        if args.verified and not r.get('readback'): continue
        text=' '.join(str(r.get(k) or '') for k in ('name','id','file','label','group','pack','category','url')).casefold()
        if args.exact:
            if not all(t in (r['name'],r['id'],r['url']) for t in args.terms): continue
        elif not all(t.casefold() in text or synonyms.get(t,'\0') in text for t in args.terms): continue
        count+=1
        if args.count: continue
        key=r['url'] if 'duplicate-name' in r['flags'] else r['name']
        if args.json: print(json.dumps(r,ensure_ascii=False))
        else: print(key,r['label'],[r['min'],r['max']],r['category'],r['mode'],r.get('mesh_status','-'),','.join(r['flags']),sep='\t')
        if args.limit and count>=args.limit: break
    if args.count: print(count)


if __name__=='__main__': main()
