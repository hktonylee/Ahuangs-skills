"""Read-only checks for the manual, task declarations and optional frame inventories."""
from pathlib import Path
from collections import Counter
import argparse
import csv
import json
import sys

ROOT = Path(__file__).resolve().parent
STATUS = {'pending', 'running', 'blocked', 'review', 'accepted', 'stale'}


def require(test, msg):
    if not test:
        raise ValueError(msg)


def load(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))


def table(name):
    with (ROOT / 'data' / name).open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))


def check_package():
    flow = load(ROOT / 'workflow.json')
    rows = flow['stages']
    require(flow['schema_version'] == 1, 'unknown workflow schema')
    ids = [v['id'] for v in rows]
    require(ids == [f'S{i:02}' for i in range(1, 49)], 'stage ID set')
    seen = set()
    events = load(ROOT / 'data/decisions.json')
    require([e['id'] for e in events] == [f'D{i:03}' for i in range(1, 223)], 'decision IDs')
    require(Counter(e['status'] for e in events) ==
            {'常规结束': 208, '中断': 10, '巡检': 3, '缺末答': 1}, 'decision states')
    require([e['group'] for e in events] == [
        x for x, n in enumerate([51, 23, 52, 29, 57, 10], 1) for _ in range(n)
    ], 'decision groups')
    require(all(e['stage'] in ids and e['condition'] and e['result'] for e in events), 'decision content')
    for row in rows:
        sid = row['id']
        deps = row['depends_on']
        require(len(set(deps)) == len(deps) and set(deps) <= seen, sid + ' dependencies')
        require(all(row[k] for k in ('inputs', 'actions', 'outputs', 'acceptance', 'recovery')), sid + ' fields')
        require(row['decision_ids'] == [e['id'] for e in events if e['stage'] == sid], sid + ' decisions')
        seen.add(sid)
    mapping = table('frame-map.csv')
    require(len(mapping) == 288, 'master count')
    hits = []
    for m, row in enumerate(mapping, 1):
        require(int(row['master_frame']) == m and
                abs(float(row['master_seconds']) - (m - 1) / 24) < 0.000001, f'M{m} time')
        require(row['main_frame'] == (str(m - 96) if m > 96 else ''), f'M{m} source')
        require(row['mode'] == ('gray' if m <= 96 else 'blend' if m <= 116 else 'color'), f'M{m} mode')
        frames = list(map(int, row['nearest_delivery_frames'].split()))
        require(len(frames) in (2, 3) and all(abs((v-1)*24/60 - (m-1)) <= 1.000001 for v in frames),
                f'M{m} approximate match')
        hits.extend(frames)
    require(sorted(hits) == list(range(1, 721)), 'delivery frame coverage')
    parts = table('exr.csv')
    require(len(parts) == len({r['part'] for r in parts}) == 26, 'EXR parts')
    require(Counter(r['compression'] for r in parts) == {'DWAA': 16, 'ZIP': 10}, 'EXR compression')
    require(sum(int(r['channel_count']) for r in parts) == 77, 'EXR channels')
    for r in parts:
        require(int(r['channel_count']) == len(r['channels'].split()) and
                (r['width'], r['height'], r['matching_frames']) == ('1152','2048','192'), 'EXR header')
    specs = table('formats.csv')
    require([r['stage'] for r in specs] == ids[-6:], 'delivery stages')
    for r in specs:
        require(int(r['fps']) * int(r['seconds']) == int(r['frames']), 'duration')
    return rows


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def check_state(state, rows):
    ids = {v['id'] for v in rows}
    entries = state['stages']
    target = state['target']
    require(state['schema_version'] == 1 and target in ids and set(entries) == ids, 'task schema')
    for key in ('scope', 'locked'):
        require(isinstance(state[key], list) and all(map(nonempty, state[key])), key)
    ready = []
    for row in rows:
        sid = row['id']
        item = entries[sid]
        status = item['status']
        require(status in STATUS, sid + ' status')
        require(isinstance(item['upstream'], dict) and isinstance(item['version'], str), sid + ' versions')
        for key in ('artifacts', 'checks', 'risks'):
            require(isinstance(item[key], list) and all(map(nonempty, item[key])), sid + ' ' + key)
        deps = row['depends_on']
        available = all(entries[d]['status'] == 'accepted' for d in deps)
        if available and status in ('pending', 'stale'):
            ready.append(sid)
        if status in ('running', 'review', 'accepted'):
            require(available, sid + ' unmet dependency')
            require(item['upstream'] == {d: entries[d]['version'] for d in deps}, sid + ' stale version')
            require(nonempty(item['version']) and state['scope'], sid + ' version/scope')
        if status in ('review', 'accepted'):
            require(item['artifacts'] and item['checks'], sid + ' missing artifact/check')
        if status == 'blocked':
            require(item['risks'], sid + ' missing blocker')
    return {'target': target, 'status': entries[target]['status'], 'dependencies_ready': ready}


def check_inventory(path, expected):
    require(expected > 0, 'frame count must be positive')
    with path.open(encoding='utf-8-sig', newline='') as f:
        records = list(csv.DictReader(f))
    c = Counter(int(r['frame']) for r in records)
    bad = [int(r['frame']) for r in records if any(r[k] != '1' for k in ('png_ok', 'exr_ok', 'received_ok'))]
    needed = set(range(1, expected + 1))
    require(set(c) == needed and not bad and len(records) == expected,
            'inventory ' + json.dumps(dict(missing=sorted(needed-set(c)), extra=sorted(set(c)-needed),
                                           duplicate=sorted(i for i in c if c[i] > 1), failed=sorted(set(bad)))))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--state', type=Path)
    parser.add_argument('--inventory', type=Path)
    parser.add_argument('--frames', type=int)
    args = parser.parse_args()
    if (args.inventory is None) != (args.frames is None):
        parser.error('--inventory and --frames must be used together')
    rows = check_package()
    template = load(ROOT / 'state.template.json')
    check_state(template, rows)
    require(all(v['status'] == 'pending' for v in template['stages'].values()), 'template status')
    result = {'package': 'ok', 'stages': len(rows), 'decisions': 222}
    if args.state:
        result['state'] = check_state(load(args.state), rows)
    if args.inventory:
        check_inventory(args.inventory, args.frames)
        result['inventory_count'] = args.frames
    print(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, TypeError, KeyError, OSError, AttributeError, csv.Error) as exc:
        print(json.dumps({'error': str(exc)}, ensure_ascii=False), file=sys.stderr)
        sys.exit(1)
