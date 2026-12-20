"""Run with an optional library directory containing People/Genesis 8 Female."""
import sys,tempfile,copy
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from duf import *
def rejected(fn):
    try:fn()
    except (ValueError,FileExistsError):return
    raise AssertionError('accepted invalid operation')
def rows(f):
    return list(map(json.loads,(BASE/'validation'/f).read_text().splitlines()))
from sources import neutral, inventory
from collections import Counter
assert len(passed())==406
assert sum(1 for r in catalog() if r['candidate'])>=384
snap=inventory()[1]
if snap:
    expected={k for k in snap if '/morphs/' in k or '/projection morphs/' in k}
    indexed={r['file'].casefold() for r in catalog()}
    empty={f.casefold() for f in json.loads((BASE/'index/summary.json').read_text())['no_modifier_library']}
    assert expected==indexed|empty and not indexed & empty
    assert all(snap[r['file'].casefold()]['sha256']==r['sha256'] for r in catalog())
    print('catalog',len(indexed),'empty',len(empty))
for gen in ROOT:
    source=neutral(gen)
    for r in records(gen):
        # Each trial has its own list of modifiers, preserving the actual default channels.
        clean=dict(source,scene=dict(source['scene'],modifiers=copy.deepcopy(source['scene']['modifiers'])))
        v=min(r['max'],max(r['min'],.125))
        result=edit(clean,gen,{r['url']:v})
        parent=figure(result,gen)
        ch=locate(result,parent,r)
        assert ch['value']==ch['current_value']==v
        assert not (r['projection'] or r['attachment'] or r['locked'] or not r['visible'])
    print(gen,'DUF edits',len(records(gen)),dict(Counter(r['mode'] for r in records(gen))))
for gen in ("8","8.1"):
    root=ROOT[gen]
    vals=json.loads((BASE/'examples'/('G8.json' if gen=='8' else 'G81.json')).read_text())
    source=neutral(gen)
    if len(sys.argv)>1:
        source=read(Path(sys.argv[1])/'People/Genesis 8 Female'/('Genesis '+gen+' Basic Female.duf'))[0]
    def apply(d):return edit(copy.deepcopy(source),gen,d)
    a=apply(vals)
    assert edit(copy.deepcopy(a),gen,vals)==a
    for k,v in vals.items():
        ch=next(m['channel'] for m in a['scene']['modifiers'] if m['url']==resolve(gen,k)['url'])
        assert ch['current_value']==ch['value']==v
    for r in records(gen):
        if r.get('readback'):
            probe=dict(source,scene=dict(source['scene'],modifiers=copy.deepcopy(source['scene']['modifiers'])))
            edit(probe,gen,{r['url']:.125})
    for x in (-1,1.01,True,float('nan')):rejected(lambda:apply({'Aican Head':x}))
    rejected(lambda:apply({'NotReal':.5}))
    rejected(lambda:edit(copy.deepcopy(source),'8' if gen=='8.1' else '8.1',vals))
    for t in [True,False]:
        with tempfile.TemporaryDirectory() as tmp:
            path=Path(tmp)/'test.duf';save(path,a,t)
            assert read(path)==(a,t)
            rejected(lambda:save(path,a,t))
    a['scene']['animations']=[{'url':'name://@selection#Aican%20Head:?value/value','keys':[[0,0],[1,1]]}]
    rejected(lambda:edit(a,gen,vals))
    obs=[r for r in rows('probe.jsonl') if r['root']==root]
    assert len(obs)==3 and obs[1]['moved']>0 and obs[2]['max_cm']==0
    for k,v in vals.items():
        assert all(abs(y-v)<1e-6 for y in obs[1]['values'][k])
        assert obs[2]['values'][k]==[0,0]
    preset=[r for r in rows('preset.jsonl') if r['root']==root][-1]
    assert abs(preset['values']['Aican Head'][0]-.55)<1e-6 and preset['moved']>0
    print(gen,len([k for g,k in passed() if g==gen]),'passed')
p={'asset_info':{'type':'preset_shape'},'scene':{'animations':[{'url':'name://@selection#Aican%20Head:?value/value','keys':[[0,1]]}]}}
edit(p,'8',{'Aican Head':.55})
assert p['scene']['animations'][0]['keys']==[[0,.55]]
p['scene']['animations'][0]['keys'].append([1,1])
rejected(lambda:edit(p,'8',{'Aican Head':.1}))
print('PASS')
