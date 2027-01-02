"""Usage: python3 -I -B scripts/py/slvfill.py
Fills a part of web/slavonic/slv-*.json that is still in Latin when the same Latin (each line) is already in
web/slavonic/dict.json from another Mass, and takes away its "not yet read" note."""
import json, sys, os, glob
sys.path.insert(0, os.path.dirname(__file__)); import slvbuild as B
W = os.path.join(os.path.dirname(__file__), '../../web/slavonic')
dd = json.load(open(W + '/dict.json')); filled = 0
def look(line):
    if len(B.norm(line)) < 3: return line
    return dd.get(B.key(line))
for f in sorted(glob.glob(W + '/slv-*.json')):
    d = json.load(open(f)); out = []; ch = False
    for i, b in enumerate(d):
        p = b.get('prayer')
        if p and p['la'] == p['lat']:
            got = [look(l) for l in p['lat'].split('\n')]
            if all(got) and got != p['lat'].split('\n'):
                p['la'] = '\n'.join(got); filled += 1; ch = True
                if out and 'rubric' in out[-1] and 'not yet read' in out[-1]['rubric'].get('en', ''): out.pop()
        out.append(b)
    if ch: open(f, 'w').write(json.dumps(out, ensure_ascii=False, indent=0))
print('parts filled', filled)
