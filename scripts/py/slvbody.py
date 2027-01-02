"""Usage: python3 -I -B scripts/py/slvbody.py
Dictionary entries for the body of each prayer in web/slavonic/slv-*.json without its ending ("Per Dominum ...",
in Slavonic "Gospodem našim ..."), because the day page shows the ending on a line of its own. Adds only."""
import json, sys, os, glob, re
sys.path.insert(0, os.path.dirname(__file__)); import slvbuild as B
W = os.path.join(os.path.dirname(__file__), '../../web/slavonic'); D = W + '/dict.json'
LAT = re.compile(r'\s*(?:Per (?:D[óo]minum|e[úu]ndem|Christum)|Qui (?:tecum|vivis|cum Patre)|Qui\s+vivis)\b.*$', re.S)
SLV = re.compile(r'\s*(?:Gospodem|Těmđe|Temđe|Ternđe|Ternže|Temde|Temže|Těmže|Tojeđe|Iže\s+(?:s\s+toboju|živeši|živet|s\s+Otcem)|Iže\s+s\s+tobo)\b.*$', re.S)
dd = json.load(open(D)); add = used = 0
for f in sorted(glob.glob(W + '/slv-*.json')):
    cur = None
    for b in json.load(open(f)):
        if 'h' in b: cur = b['h'].get('lat')
        p = b.get('prayer')
        if not p or p['la'] == p['lat'] or '\n' in p['lat']: continue
        if not LAT.search(p['lat']) or not SLV.search(p['la']): continue
        a = LAT.sub('', p['lat']).strip(); s = SLV.sub('', p['la']).strip().rstrip(':')
        if len(B.norm(a)) < 20 or not 0.6 < len(s) / max(len(a), 1) < 1.65: continue
        used += 1; k = B.key(a)
        if k not in dd: dd[k] = s; add += 1
open(D, 'w').write(json.dumps(dd, ensure_ascii=False, separators=(',', ':')))
print('prayers used', used, 'entries added', add)
