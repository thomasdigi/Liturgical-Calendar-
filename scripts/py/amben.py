"""English for Ambrosian Latin texts, found automatically: Divinum Officium (MIT) and Douay-Rheims, as in lobvm.py.

    python3 -I scripts/py/amben.py file.txt   # reads Latin lines, prints "Latin | English" (English empty = to translate)
    python3 -I scripts/py/amben.py --test     # how many texts already translated by hand in scripts/ambvesp/ it finds
"""
import re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
import lobvm
from doindex import cached, bible


def setup():
    lobvm.IDX, lobvm.BIB = cached('English'), bible('DRC')


def english(la):
    return lobvm.english(la.replace('*', '').strip())


OWN = None


def fill_own(o):
    """Our own English (scripts/py/amben-own.json, Latin → English) for texts the sources left without English (nt)."""
    global OWN
    if OWN is None:
        import json
        OWN = json.load(open(os.path.join(os.path.dirname(__file__), 'amben-own.json'), encoding='utf-8'))
    if isinstance(o, dict):
        if o.get('nt') and o.get('la') in OWN:
            del o['nt']
            o['en'] = OWN[o['la']]
        for v in o.values():
            fill_own(v)
    elif isinstance(o, list):
        for v in o:
            fill_own(v)
    return o


def test():
    """Texts translated by hand in scripts/ambvesp/: antiphons ("A Latin | English") and prayers ("[x] Latin" with
    the English after "--"). Counts how many DO or Douay-Rheims would have given."""
    n = hit = 0
    for f in sorted(os.listdir('scripts/ambvesp')):
        lines = open(f'scripts/ambvesp/{f}', encoding='utf-8').read().split('\n')
        for i, l in enumerate(lines):
            la = None
            if l.startswith('A ') and ' | ' in l:
                la = l[2:].split(' | ')[0]
            elif re.match(r'^\[\w+\] ', l):
                la = re.sub(r'^\[\w+\] ', '', l)
            if not la or len(la.split()) < 4:
                continue
            n += 1
            if english(la):
                hit += 1
    print(f'{n} texts translated by hand; DO or Douay-Rheims has {hit} ({hit * 100 // max(n, 1)}%)')


if __name__ == '__main__':
    setup()
    if sys.argv[1:] == ['--test']:
        test()
    else:
        for l in open(sys.argv[1], encoding='utf-8').read().split('\n'):
            if l.strip():
                print(l, '|', english(l) or '')
