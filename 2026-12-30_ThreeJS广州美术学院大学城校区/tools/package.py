"""Bundle the published campus folder. Supply --photos to include the full gallery."""
from argparse import ArgumentParser
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from hashlib import sha256
import json

root = Path(__file__).resolve().parents[1]
parser = ArgumentParser(description=__doc__)
parser.add_argument('--photos', type=Path, help='摄影集 directory with index.html, 原图 and 竖图')
parser.add_argument('--output', type=Path, default=root/'GAFA-ThreeJS.zip')
args = parser.parse_args()
entries = {}
patterns = [
    'README.md', '01-初始提示词.md', '02-后续提示词.md', '工程说明.md', 'REFERENCES.md',
    'LICENSE-Three.txt', 'index.html', 'changes.html', 'comparison.html', 'package.json',
    'package-lock.json', 'build.mjs', 'serve.mjs', 'research/sources.tsv',
    'assets/*', 'src/*', 'tools/*.mjs', 'tools/*.cpp', 'tools/package.py',
    'before/*.jpg', 'shots/*.jpg', 'qa/*.mjs', 'qa/*.py', 'qa/white.js',
    'qa/white-*.png', 'qa/split-*.jpg', 'qa/narrow*.jpg', 'qa/*.json', 'qa/flight.log',
    '摄影集/总览.jpg', '摄影集/竖图总览.jpg', '摄影集/机位.json'
]
for pattern in patterns:
    matches = [p for p in root.glob(pattern) if p.is_file() and not p.name.startswith('.')]
    if not matches:
        raise FileNotFoundError(pattern)
    for p in matches:
        if p.is_symlink() or root not in p.resolve().parents:
            raise ValueError(p)
        entries[p.relative_to(root).as_posix()] = p
if args.photos:
    album = args.photos.resolve()
    views = json.loads((root/'摄影集/机位.json').read_text(encoding='utf-8'))['views']
    filenames = ['原图/' + view['file'] for view in views]
    filenames.extend('竖图/' + pair + '.jpg' for pair in
                     '01+20 03+02 06+05 07+17 09+13 10+11 12+14 15+16 19+18'.split())
    for name in ['index.html'] + filenames:
        path = album/name
        if not path.is_file() or album not in path.resolve().parents:
            raise FileNotFoundError(path)
        entries['摄影集/' + name] = path
prefix = 'GAFA ThreeJS/'
with ZipFile(args.output, 'x', compression=ZIP_DEFLATED, compresslevel=6) as z:
    for name, path in sorted(entries.items()):
        z.write(path, prefix + name)
with ZipFile(args.output) as z:
    for name, path in entries.items():
        if z.read(prefix + name) != path.read_bytes():
            raise ValueError(name)
digest = sha256()
with args.output.open('rb') as stream:
    for part in iter(lambda: stream.read(1024 * 1024), b''):
        digest.update(part)
print(len(entries), 'files,', args.output.stat().st_size, 'bytes')
print(digest.hexdigest(), args.output.name)
