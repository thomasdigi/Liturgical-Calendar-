"""Our own English for the lines of the Little Offices (web/js/rites/parvum-*.js) that lobvm.py could not match.

Usage: python3 -I -B scripts/py/parvumen.py
Reads scripts/py/parvum-en.tsv (Latin line, tab, English; '#' starts a comment) and, in every Office, puts the
English in place of each English line that is still the Latin one. The Latin is matched loosely (accents,
æ/ae, j/i, u/v, punctuation and ℣/℟ do not count). lobvm.py runs this at its end, so a new build keeps them.
"""
import json, os, re, unicodedata

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
TSV = os.path.join(os.path.dirname(__file__), 'parvum-en.tsv')
KEEP = re.compile(r'^(℟\. Amen\.|Amen\.?|Alleluia\.?|Alleluja\.?|Kyrie eleison\.?|Christe eleison\.?)$', re.I)


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = s.replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i').replace('v', 'u')
    s = re.sub(r'red\([^)]*\)', '', s)
    s = ' '.join(re.sub(r'[^a-z ]+', ' ', s).split())
    s = re.sub(r'\bsecul', 'saecul', s)
    return s.replace('genetri', 'genitri').replace('eumdem', 'eundem').replace('pre quam', 'per quam')


# The endings of prayers: a prayer is in the table once, without its ending, and its ending is put in here.
_ENDINGS = [
    ('per dominum nostrum iesum christum filium tuum qui tecum uiuit et regnat in unitate spiritus sancti deus per omnia saecula saeculorum',
     'Through our Lord Jesus Christ, thy Son, who liveth and reigneth with thee in the unity of the Holy Ghost, God, world without end.'),
    ('per eundem dominum nostrum iesum christum filium tuum qui tecum uiuit et regnat in unitate spiritus sancti deus per omnia saecula saeculorum',
     'Through the same our Lord Jesus Christ, thy Son, who liveth and reigneth with thee in the unity of the Holy Ghost, God, world without end.'),
    ('qui tecum uiuit et regnat in unitate spiritus sancti deus per omnia saecula saeculorum',
     'Who liveth and reigneth with thee in the unity of the Holy Ghost, God, world without end.'),
    ('qui uiuis et regnas cum deo patre in unitate spiritus sancti deus per omnia saecula saeculorum',
     'Who livest and reignest with God the Father in the unity of the Holy Ghost, God, world without end.'),
    ('qui uiuis et regnas in saecula saeculorum', 'Who livest and reignest world without end.'),
    ('per eundem christum dominum nostrum', 'Through the same Christ our Lord.'),
    ('per christum dominum nostrum', 'Through Christ our Lord.'),
    ('per dominum nostrum', 'Through our Lord.'),
    ('per eundem dominum', 'Through the same Lord.'),
    ('per eundem', 'Through the same.'),
    ('per christum', 'Through Christ.'),
    ('per dominum', 'Through our Lord.'),
]
ENDINGS = sorted(_ENDINGS, key=lambda e: -len(e[0]))


def lookup(t, n, raw=''):
    if n in t:
        return t[n]
    # a trailing Alleluia (in brackets, for Paschaltide, or not): the line without it, then the Alleluia
    for tail, en in ((' alleluia alleluia', ' Alleluia, alleluia.'), (' alleluia', ' Alleluia.')):
        if n.endswith(tail) and len(n) > len(tail) + 8:
            e = lookup(t, n[:-len(tail)])
            if e:
                return e + (' (Alleluia.)' if '(Allel' in raw else en)
    amen = n.endswith(' amen')
    m = n[:-5] if amen else n
    for la, en in ENDINGS:
        if m.endswith(' ' + la) and m[:-len(la) - 1] in t:
            return f"{t[m[:-len(la) - 1]].rstrip()} {en}{' Amen.' if amen else ''}"
    return None


def table():
    t = {}
    for line in open(TSV, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line or line.startswith('#'):
            continue
        la, en = line.split('\t')
        t[norm(la)] = en
    return t


def mark(la, en):
    """Keep the ℣./℟./Ant. mark of the Latin line in front of the English."""
    m = re.match(r'^((?:℣|℟)\.?\s*(?:br\.\s*)?|Ant\.\s*)', la)
    return (m.group(1) + en) if m and not en.startswith(('℣', '℟', 'Ant.')) else en


def main():
    t = table()
    for f in sorted(os.listdir(os.path.join(ROOT, 'web/js/rites'))):
        if not f.startswith('parvum-'):
            continue
        p = os.path.join(ROOT, 'web/js/rites', f)
        src = open(p, encoding='utf-8').read()
        head, body = src.split('export const PARVUM = ', 1)
        parts = json.loads(body.rstrip().rstrip(';'))
        n = left = 0

        def walk(o):
            nonlocal n, left
            if isinstance(o, list):
                for x in o:
                    walk(x)
            elif isinstance(o, dict):
                if isinstance(o.get('la'), str) and isinstance(o.get('en'), str):
                    la, en = o['la'].split('\n'), o['en'].split('\n')
                    if len(la) == len(en):
                        for i, l in enumerate(la):
                            if en[i] == l and l.strip() and not KEEP.match(l.strip()) and re.search('[a-z]{3}', l):
                                e = lookup(t, norm(l), l)
                                if e:
                                    en[i] = mark(l.strip(), e); n += 1
                                else:
                                    left += 1
                        # a doubled mark in the source's English
                        en = [re.sub(r'^Ant\. Ant\. ', 'Ant. ', e) for e in en]
                        o['en'] = '\n'.join(en)
                for v in o.values():
                    walk(v)
        walk(parts)
        head = head.replace('English from Divinum Officium (MIT) and Douay-Rheims; do not edit.',
                            'English from Divinum Officium (MIT) and Douay-Rheims, and our own\n// (scripts/py/parvum-en.tsv, put in by scripts/py/parvumen.py); do not edit.')
        open(p, 'w', encoding='utf-8').write(f'{head}export const PARVUM = {json.dumps(parts, ensure_ascii=False, indent=0)};\n')
        print(f'{f}: {n} lines translated, {left} left in Latin')


if __name__ == '__main__':
    main()
