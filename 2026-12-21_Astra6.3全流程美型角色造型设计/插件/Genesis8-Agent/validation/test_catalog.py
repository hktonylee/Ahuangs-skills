"""Independent checks for installed products, DUF editing and vector extraction."""
import copy
import json
import sys
import unittest
from pathlib import Path
from urllib.parse import unquote

BASE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BASE / 'scripts'))
import duf

PROJECT = BASE.parents[1] / '美型角色'
H11 = PROJECT / '03-H11/Revision/H11.duf'


def figure(root='Genesis8Female'):
    node = dict(id='Figure 1', url=f'/data/{root}.dsf#{root}',
                geometries=[dict(id='Geo 1',url=f'/data/{root}.dsf#geometry')])
    return dict(asset_info={'type':'character'}, scene=dict(nodes=[node]))


class Catalog(unittest.TestCase):
    def test_installed_sources_and_all_observed_sliders(self):
        data = PROJECT/'G8安装记录'
        installed = [json.loads(line) for line in (data/'installed.jsonl').read_text().splitlines()]
        want = {(f.lower(),h) for _,f,h,_ in installed if '/genesis 8/' in f.lower()
                and f.lower().endswith('.dsf') and 'morphs/' in f.lower()}
        got = {(r['file'].lower(),r['sha256']) for r in duf.catalog()}
        self.assertEqual(len(want-got),0)
        products = json.loads((data/'samples.json').read_text())
        for pid,channels in products.items():
            for n,label,sex in channels:
                g = '8' if sex=='Female' else '8M'
                r = duf.resolve(g,n)
                self.assertTrue(r['pack'].startswith(pid))
                self.assertEqual(r['label'],label)
                self.assertGreater(r['deltas'],0)

    def test_mapped_sources(self):
        # A scan of only the ZIPs misses the official G8M base and shape definitions.
        sources = [r for r in duf.catalog() if r['gen']=='8M' and r['name']=='FBMEmaciated']
        self.assertTrue(sources,'male base library was not indexed')
        from sources import asset, neutral
        for gen,name in [('8','Genesis8Female'),('8M','Genesis8Male'),
                         ('8.1','Genesis8_1Female'),('8.1M','Genesis8_1Male')]:
            doc=neutral(gen)
            self.assertEqual(doc['scene']['nodes'][0]['id'],name)
        self.assertGreater(asset(sources[0])['morph']['deltas']['count'],0)

    def test_existing_geometry_and_embedded(self):
        raw,gz = duf.read(H11)
        modified = duf.edit(copy.deepcopy(raw),'8',{'PHMChinWidth':-.25,'Aican Head':.5})
        self.assertEqual(len(modified['scene']['modifiers']),len(raw['scene']['modifiers']))
        m = next(r for r in modified['scene']['modifiers'] if r['id']=='PHMChinWidth')
        self.assertEqual((m['parent'],m['channel']['current_value']),('#geometry',-.25))
        self.assertEqual(modified['modifier_library'][0]['channel']['current_value'],.5)
        self.assertEqual(modified['modifier_library'][0]['morph'],raw['modifier_library'][0]['morph'])
        self.assertEqual(modified['material_library'],raw['material_library'])

    def test_parent_url_and_scope(self):
        o = duf.edit(figure(),'8',{'Cranium Height':-.2,'CTRLFitness':.21})
        m,c = o['scene']['modifiers']
        self.assertEqual(m['parent'],'#Geo%201')
        self.assertTrue(unquote(m['url']).endswith('/Cranium Height.dsf#Cranium Hieght'))
        self.assertEqual(c['parent'],'#Figure%201')
        o = duf.edit(o,'8',{'Cranium Height':0})
        self.assertEqual(len(o['scene']['modifiers']),2)
        m = duf.edit(figure('Genesis8Male'),'8M',{'PHMChinWidth':.15})
        self.assertIn('/Male/',m['scene']['modifiers'][0]['url'])
        with self.assertRaises(ValueError):
            duf.edit(figure(),'8M',{'PHMChinWidth':.15})
        with self.assertRaises(ValueError):
            duf.edit(figure(),'8',{'SCLArmsLength':.25})
        with self.assertRaises(ValueError):
            duf.edit(figure(),'8',{'PHMChinWidth':1.2})

    def test_duplicate_and_animation(self):
        o = duf.edit(figure(),'8',{'PHMChinWidth':.15})
        o['scene']['animations']=[dict(url='name://@selection#PHMChinWidth:?value/value',keys=[[0,.5]])]
        with self.assertRaises(ValueError):
            duf.edit(o,'8',{'PHMChinWidth':.3})
        del o['scene']['animations']
        o['scene']['modifiers'].append(dict(o['scene']['modifiers'][0],parent='#Figure%201'))
        with self.assertRaises(ValueError):
            duf.edit(o,'8',{'PHMChinWidth':.4})

    def test_zip_path_case(self):
        from sources import asset
        row=next(r for r in duf.catalog() if r['gen']=='8M' and r['file'].endswith('SFHD Pelvis & Abdo L Twist Left.dsf'))
        self.assertEqual(asset(row)['id'],row['id'])

    def test_neutral_does_not_trigger_pose_correctives(self):
        from vectors import changes
        from sources import neutral
        before=neutral('8')
        after=duf.edit(copy.deepcopy(before),'8',{'FBMEmaciated':.18})
        affected=changes(before,after,'8')
        self.assertFalse(any(x['name'].startswith('Smoother Emaciated') for x in affected))

    def test_link_defined_on_child(self):
        r = duf.resolve('8','CTRLEyesIrisSize')
        self.assertEqual(len(r.get('drives',[])),2)
        from vectors import changes
        before=figure()
        after=duf.edit(copy.deepcopy(before),'8',{'CTRLEyesIrisSize':-.2})
        diff=changes(before,after,'8')
        self.assertEqual([x['name'] for x in diff],['PHMEyesIrisSize_neg'])
        self.assertAlmostEqual(diff[0]['weight'],.2)

    def test_real_displacement_and_controller(self):
        self.assertTrue((BASE/'scripts/vectors.py').is_file(), 'DUF to DSF displacement reader missing')
        from vectors import changes
        raw,_ = duf.read(H11)
        new = duf.edit(copy.deepcopy(raw),'8',{'PHMChinWidth':-.25,'CTRLFitness':.1})
        changed = {v['name']:v for v in changes(raw,new,'8')}
        self.assertEqual(set(changed),{'PHMChinWidth','FBMFitnessDetails','FBMFitnessSize'})
        self.assertAlmostEqual(changed['PHMChinWidth']['weight'],.35)
        self.assertEqual(len(changed['PHMChinWidth']['points']),213)
        self.assertAlmostEqual(changed['FBMFitnessSize']['weight'],.1)
        self.assertEqual(changes(raw,raw,'8'),[])
        with self.assertRaises(ValueError):
            changes(raw,duf.edit(copy.deepcopy(raw),'8',{'SCLPropagatingHead':.21}),'8')


if __name__ == '__main__':
    unittest.main()
