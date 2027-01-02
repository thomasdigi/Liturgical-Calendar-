"""Install a built batch: slvinstall.py OUTDIR  (copies slv-*.json to web/slavonic, merges _dict.json into dict.json
without overwriting, adds menu entries to the Saints part of slavonic-proper.js in date order)."""
import sys, json, re, os, glob, shutil
R = '/home/user/Liturgical-Calendar-'; S = '/tmp/claude-0/s/315328322623/scratchpad/slv'
out = sys.argv[1]
days = json.load(open(f'{S}/days.json')); L = open(f'{S}/misal.txt').read().split('\n')
head = {}
for ln, m, d, t in days:
    if t: continue
    for x in L[ln:ln + 4]:
        x = re.sub(r'\s+', ' ', x).strip()
        if re.fullmatch(r"(O )?SV[\w.,ĐČŠŽĆ' ()-]+|[A-ZĐČŠŽĆĚ][A-ZĐČŠŽĆĚ.,' -]{6,}", x):
            head.setdefault(f'{m:02d}-{d:02d}', x); break
SMALL = {'I', 'V', 'OT', 'NA', 'S'}
def tc(x):
    x = re.sub(r'^O ', '', x)
    w = [p.capitalize() if p not in ('I',) else 'i' for p in x.split()]
    return ' '.join(w).replace('Sv.', 'Sv.').replace('Sv ', 'Sv. ')
def do_title(lang, key):
    f = f'{R}/vendor/divinum-officium/web/www/missa/{lang}/Sancti/{key}.txt'
    if not os.path.exists(f): return None
    s = open(f).read(); m = re.search(r'^\[Officium\]\n(.+)', s, re.M)
    return m.group(1).strip() if m else None
menu = []
for f in sorted(glob.glob(f'{out}/slv-*.json')):
    i = os.path.basename(f)[:-5]; key = i[4:]
    assert not os.path.exists(f'{R}/web/slavonic/{i}.json'), i
    t = {'la': tc(head.get(key, '')) or key}
    for k, lang in (('en', 'English'), ('de', 'Deutsch'), ('fr', 'Francais'), ('es', 'Espanol')):
        v = do_title(lang, key)
        if v: t[k] = v
    if 'en' not in t: t['en'] = do_title('Latin', key)
    menu.append([i, t]) if False else None; shutil.copy(f, f'{R}/web/slavonic/{i}.json')
D = json.load(open(f'{R}/web/slavonic/dict.json')); N = json.load(open(f'{out}/_dict.json')); n0 = len(D)
for k, v in N.items(): D.setdefault(k, v)
txt = open(f'{R}/web/slavonic/dict.json').read()
json.dump(D, open(f'{R}/web/slavonic/dict.json', 'w'), ensure_ascii=False, separators=(',', ':'))
p = f'{R}/web/js/rites/slavonic-proper.js'; src = open(p).read()
pre, arr = src.split('export const SLAVONIC_PROPER = ', 1)
arr = arr.rstrip().rstrip(';'); A = json.loads(arr)
a = next(j for j, r in enumerate(A) if r[0] == '§' and r[1]['en'] == 'Saints'); b = next(j for j, r in enumerate(A) if r[0] == '§' and r[1]['en'] == 'Commons of Saints')
sec = sorted(A[a + 1:b] + menu, key=lambda r: r[0][4:])
A = A[:a + 1] + sec + A[b:]
open(p, 'w').write(pre + 'export const SLAVONIC_PROPER = ' + json.dumps(A, ensure_ascii=False).replace('], [', '], [') + ';\n')
print(len(menu), 'installed; dict', n0, '->', len(D))
for r in menu[:12]: print(r)
