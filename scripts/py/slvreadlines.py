"""Usage: python3 -I -B scripts/py/slvreadlines.py
Dictionary entries for each line of every prayer and reading in web/slavonic/slv-*.json (title and text
separately), where the Slavonic has the same number of lines as the Latin. Adds only; never overwrites."""
import json, sys, os, glob
sys.path.insert(0, os.path.dirname(__file__)); import slvbuild as B
W = os.path.join(os.path.dirname(__file__), '../../web/slavonic'); D = W + '/dict.json'
dd = json.load(open(D)); add = 0
for f in sorted(glob.glob(W + '/slv-*.json')):
    for b in json.load(open(f)):
        p = b.get('prayer')
        if not p or p['la'] == p['lat']: continue
        L, S = p['lat'].split('\n'), p['la'].split('\n')
        if len(L) != len(S) or len(L) < 2: continue
        for a, s in zip(L, S):
            a, s = a.strip(), s.strip()
            if len(B.norm(a)) < 12 or not s or s == a: continue
            k = B.key(a)
            if k not in dd: dd[k] = s; add += 1
open(D, 'w').write(json.dumps(dd, ensure_ascii=False, separators=(',', ':')))
print('entries added', add)
