from pathlib import Path
import sys,json
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from duf import *
out=Path(sys.argv[1])
batches=[]
for gen in ('8','8.1'):
    src=out/('People/Genesis 8 Female/Genesis '+gen+' Basic Female.duf')
    names=sorted(n for g,n in passed() if g==gen)
    for i in range(0,len(names),48):
        file=gen+'batch'+str(i)+'.duf'
        settings={r['url']:.125 for r in records(gen) if r['name'] in names[i:i+48] and r.get('readback')}
        j,gz=read(src)
        save(out/file,edit(j,gen,settings),gz)
        batches.append([file,list(settings)])
dsa=Path(__file__).with_name('batch.dsa').read_text()
(out/'batch.dsa').write_text(dsa.replace('/*CASES*/[]',json.dumps(batches)))
