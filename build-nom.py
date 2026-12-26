"""python3 build-nom.py path/to/nom_viet.dict.yaml (Nôm Na Việt, MIT)."""
import re,sys,unicodedata as ud
from pathlib import Path
from functools import lru_cache
out=Path('dist' if Path('dist/index.html').exists() else '.')
tones=dict(zip('sfrxj','\u0301\u0300\u0309\u0303\u0323'))
@lru_cache(None)
def decode(w):
    if not re.fullmatch('[a-z]+',w):return ''
    for a,b in zip('dd aa aw ee oo ow uw'.split(),'đâăêôơư'):w=w.replace(a,b)
    w=w.replace('uơ','ươ') if not w.startswith('qu') else w
    m=re.search(r'(?<=[aăâeêioôơuưy])[sfrxj]',w)
    if m:
        i=m.start()
        w=ud.normalize('NFC',w[:i]+tones[w[i]]+w[i+1:])
    if re.search('[wzfj]',w):return ''
    return w
data={}
for row in Path(sys.argv[1]).read_text(encoding='utf8').splitlines():
    cols=row.split('\t')
    if len(cols)<3 or not cols[2].isdigit():continue
    chars,code,weight=cols[:3]
    sounds=[decode(w) for w in code.split()]
    if not sounds or not all(sounds) or len(sounds)>10:continue
    if not all(ud.category(c) in ('Lo','Mn','Mc') or 0x20000<=ord(c)<=0x3347f for c in chars):continue
    if not any(0x3400<=ord(c)<=0x9fff or 0x20000<=ord(c)<=0x3347f for c in chars):continue
    key=(' '.join(sounds),chars)
    data[key]=max(int(weight),data.get(key,0))
rows=[f'{s}|{c}|{w}' for (s,c),w in sorted(data.items(),key=lambda x:-x[1])]
print(len(rows),sum(' ' in s for s,c in data))
for i in range(0,len(rows),16000):
    (out/('nom-%02d.js'%(i//16000))).write_text('// Nôm Na Việt · MIT · NOM-LICENSE.txt\nnomData.push(`'+'\n'.join(rows[i:i+16000])+'`)\n',encoding='utf8')
