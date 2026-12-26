"""Run with Python 3 and Unicode 15.1 Unihan text files (plain or bz2)."""
from pathlib import Path
import sys, bz2, json
from collections import defaultdict
root=Path(sys.argv[1] if len(sys.argv)>1 else '/usr/share/unicode')
fields=defaultdict(dict)
for name in ['Readings','IRGSources']:
    path=root/f'Unihan_{name}.txt'
    with (path.open(encoding='utf8') if path.exists() else bz2.open(str(path)+'.bz2','rt',encoding='utf8')) as stream:
        header=''.join(next(stream) for _ in range(5))
        assert '15.1.0' in header
        for line in stream:
            if not line.startswith('U+'): continue
            point,key,value=line.rstrip().split('\t')
            if key in {'kVietnamese','kDefinition','kTotalStrokes','kRSUnicode'}:
                fields[chr(int(point[2:],16))][key]=value
rows=[]
for char,d in sorted(fields.items()):
    if 'kVietnamese' not in d: continue
    rows.append([char,d['kVietnamese'],d.get('kDefinition',''),d.get('kTotalStrokes','').split(' ')[0],d.get('kRSUnicode','').split(' ')[0]])
print(len(rows),sum(len(r[1].split()) for r in rows),len(set(w for r in rows for w in r[1].split())))
target=Path('dist' if Path('dist/index.html').exists() else '.')/'unihan.js'
target.write_text('// Derived from Unihan 15.1 © 2023 Unicode, Inc. See UNICODE-LICENSE.txt\nconst unihan=[\n'+',\n'.join(json.dumps(row,ensure_ascii=False,separators=(',',':')) for row in rows)+'\n]\n',encoding='utf8')
