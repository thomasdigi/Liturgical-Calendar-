"""Give each Mass of map.json its own parts, when slvcut.py put some under the neighbouring Mass
(the scan text reads columns and pages out of order).
Usage: python3 -I slvassign.py cut.json map.json OUT.json   (OUT has one entry per map row, in map order;
the map rows' index column is rewritten to point at it. A row whose id starts with '-' is a Mass
already made: it takes its own parts, so that they are not given to its neighbours, and is not written.)

Parts with a Bible reference (Introit, lesson, gradual, gospel, offertory, communion) go to the Mass whose
Divinum Officium file has the same chapter and first verse; the prayers go by the book's own end lines
("Tajnije jako gorě" ends a secret, "Nad ljudmi" a postcommunion, and the prayer after a postcommunion is
the prayer over the people), each kind in the book's order (the first one after the previous Mass's, in the
Mass's own cut or the two next to it, of a length near the Latin)."""
import sys, re, json, os

DO = os.path.join(os.path.dirname(__file__), '../../vendor/divinum-officium/web/www/missa/Latin')
REFD = ('Introitus', 'Lectio', 'Graduale', 'Evangelium', 'Offertorium', 'Communio')


sys.path.insert(0, os.path.dirname(__file__))
import dotext as D


def sections(base, file):
    t = open(f'{DO}/{base}/{file}.txt', encoding='utf-8').read()
    S = {m.group(1): m.group(2) for m in re.finditer(r'^\[([^\]]+)\]\n([\s\S]*?)(?=^\[|\Z)', t, re.M)}
    # Follow DO's references (@Tempora/... lines) to the text itself.
    return {k: (D.resolve(D.LANGS['lat'], base, file, k) or v) for k, v in S.items()}


def do_ref(sec):
    m = re.search(r'^!(?:[1-4] ?)?[A-Za-z]+\.? (\d+):(\d+)', sec, re.M)
    return (int(m.group(1)), int(m.group(2))) if m else None


def slv_ref(p):
    s = ' '.join([p.get('ref', ''), p.get('head', ''), p.get('raw', '')[:80] if isinstance(p.get('raw'), str) else ''])
    s = re.sub(r'(?<=\d) (?=\d)', '', s)
    m = re.search(r'\b[A-ZČŠŽ][a-zčšžě]{0,6}\.,? ?(\d+), ?(\d+)', s)
    return (int(m.group(1)), int(m.group(2))) if m else None


def letters(s): return len(re.sub(r'\W', '', s))


# A rough Latin-Slavonic word list learned from the Masses already made (web/slavonic/slv-*.json):
# words are cut to their first 4 letters; two words go together when they are often in the same prayer.
def stems(s):
    import unicodedata
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if not unicodedata.combining(c))
    return {w[:4] for w in re.findall(r'[a-zđ]+', s.replace('æ', 'ae').replace('œ', 'oe')) if len(w) > 2}


def lexicon():
    import glob, collections
    pair, cl, cs = collections.Counter(), collections.Counter(), collections.Counter()
    for f in glob.glob(os.path.join(os.path.dirname(__file__), '../../web/slavonic/slv-*.json')):
        for b in json.load(open(f)):
            p = b.get('prayer')
            if not p or p.get('la') == p.get('lat'): continue
            L, S = stems(p['lat']), stems(p['la'])
            cl.update(L); cs.update(S); pair.update((x, y) for x in L for y in S)
    return {k: 2 * v / (cl[k[0]] + cs[k[1]]) for k, v in pair.items() if v >= 2}


LEX = None


def likeness(lat, slv):
    global LEX
    LEX = LEX if LEX is not None else lexicon()
    S = stems(slv)
    L = stems(lat)
    return sum(max((LEX.get((x, y), 0) for y in S), default=0) for x in L) / max(len(L), 1)


def lat_len(sec):
    lines = [l for l in sec.split('\n') if l and not l.startswith(('!', '$', '&', '@', '_'))]
    return letters(re.sub(r'^v\. ', '', lines[-1])) if lines else 0


def role(k, p, prev):
    t = p['text']
    if k.startswith('Secreta') or re.search(r'Tajnije jako gor', t): return 'Secreta'
    if k.startswith('Postcommunio') or re.search(r'Nad [lI]judmi', t): return 'Postcommunio'
    if k.startswith('Oratio'):
        if prev and prev[0] == 'Postcommunio': return 'Super populum'
        return 'Oratio'
    return re.sub(r'\d+$', '', k)


def main(cutf, mapf, outf):
    cut = json.load(open(cutf)); mp = json.load(open(mapf))
    pool, prev = [], None
    for i, c in enumerate(cut):
        for k in c['order']:
            p = c['parts'].get(k)
            if not p: continue
            r = role(k, p, prev); prev = (r, i)
            pool.append({'cut': i, 'role': r, 'p': p, 'used': False, 'pos': len(pool)})
    out, rows = [], []
    claimed = {k: {do_ref(sections(r[1], r[2]).get(k, '')) for r in mp} - {None} for k in REFD}
    last = {}  # prayers are taken in the book's order: the position of the last one of each kind taken
    for row in mp:
        idx, base, file = row[0], row[1], row[2]
        S = sections(base, file)
        got = {}
        for kind, sec in S.items():
            if kind not in REFD + ('Oratio', 'Secreta', 'Postcommunio', 'Super populum'): continue
            cands = [x for x in pool if not x['used'] and x['role'] == kind and abs(x['cut'] - idx) <= 1]
            if not cands: continue
            if kind in REFD and do_ref(sec):
                exact = [x for x in cands if slv_ref(x['p']) == do_ref(sec)]
                if exact: cands = exact
                else:  # never a part whose reference is another Mass's
                    cands = [x for x in cands if slv_ref(x['p']) not in claimed[kind]]
                    cands = [x for x in cands if x['cut'] == idx and slv_ref(x['p']) is None] or [x for x in cands if x['cut'] == idx]
            L = lat_len(sec)
            score = lambda x: (x['cut'] != idx, abs(letters(x['p']['text']) / max(L, 1) - 1.1)) if kind not in REFD else (x['cut'] != idx, 0)
            if kind in ('Oratio', 'Secreta', 'Postcommunio', 'Super populum'):
                cands = [x for x in cands if 0.6 <= letters(re.split(r'Gospodem|Pročeje|Tajnije|Nad [lI]judmi', x['p']['text'])[0]) / max(L, 1) <= 1.8] or []
                # the one most like the Latin, among the next few in the book's order
                cands = sorted([x for x in cands if x['pos'] > last.get(kind, -1)], key=lambda x: x['pos'])[:3]
                score = lambda x: -likeness(sec, x['p']['text'])
            if not cands: continue
            best = min(cands, key=score); best['used'] = True
            if kind in ('Oratio', 'Secreta', 'Postcommunio', 'Super populum'): last[kind] = best['pos']
            got[kind] = best['p']
        if 'Graduale' in got and '!Tractus' in S.get('Graduale', ''):
            tc = [x for x in pool if not x['used'] and x['role'] == 'Tractus' and abs(x['cut'] - idx) <= 1]
            if tc:
                trl = S['Graduale'].split('!Tractus', 1)[1]
                best = min(tc, key=lambda x: (-round(likeness(trl, x['p']['text']), 2), abs(x['cut'] - idx))); best['used'] = True
                g = dict(got['Graduale']); g['text'] = (g['text'] + ' ' + best['p']['text']).strip(); g['raw'] = g['text']
                got['Graduale'] = g
        if row[3].startswith('-'): continue  # a Mass done before: it only takes back its own parts
        rows.append([len(out)] + row[1:])
        out.append({'title': cut[idx]['title'], 'parts': got, 'order': list(got)})
    json.dump(out, open(outf, 'w'), ensure_ascii=False)
    json.dump([[x['cut'], x['role'], x['p']['text']] for x in pool if not x['used']], open(re.sub(r'\.json$', '', outf) + '.unused.json', 'w'), ensure_ascii=False)
    json.dump(rows, open(re.sub(r'\.json$', '', outf) + '.map.json', 'w'), ensure_ascii=False)


if __name__ == '__main__':
    main(*sys.argv[1:4])
