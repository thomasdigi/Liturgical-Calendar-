"""Latin -> vernacular index built from Divinum Officium's Office files (MIT licence).

For every file that exists in Latin and in a language, the sections with the same name are paired: line by line
when they have the same number of lines, and as whole sections. Keys are the Latin made plain (no accents, no
punctuation, j = i), so a text found in any DO version (Roman, Dominican, Monastic, Cistercian, every year) gives
its translation wherever the Latin is the same.
    python3 -I scripts/py/doindex.py Deutsch      # prints how many keys
"""
import os, re, sys, unicodedata

HORAS = os.path.join(os.path.dirname(__file__), '../../vendor/divinum-officium/web/www/horas')
MISSA = os.path.join(os.path.dirname(__file__), '../../vendor/divinum-officium/web/www/missa')

def plain(s):
    s = re.sub(r'<[^>]+>', ' ', s)
    s = s.replace('æ', 'ae').replace('ǽ', 'ae').replace('Æ', 'ae').replace('œ', 'oe').replace('Œ', 'oe')
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c)[0] == 'L' or c == ' ')
    s = s.replace('j', 'i')
    s = re.sub(r'^(?:ant|v|r|vr) ', '', s.strip())
    return re.sub(r'\s+', '', s)

def clean_do_line(s):
    s = re.sub(r'\{:[^}]*:\}', '', s)                   # DO's anchors {:H-MatDom1:}
    s = re.sub(r'^\d+:\d+[a-z]?\s*', '', s)          # psalm verse numbers
    s = re.sub(r';;.*$', '', s)                        # antiphon ;;psalm refs
    s = re.sub(r'^[vrVR]\.\s*', '', s)
    s = re.sub(r'^\$\S+.*$', '', s)                    # $Per Dominum etc.
    s = re.sub(r'^[&@!#].*$', '', s)                   # references, rubrics, headings
    s = s.replace('_', '').replace('~', '').strip()
    return s

def stanzas(lines):
    out, cur = [], []
    for l in lines:
        if l.strip() == '_':
            if cur: out.append(cur); cur = []
        else:
            c = clean_do_line(l)
            if c: cur.append(c)
    if cur: out.append(cur)
    return out

def sections(path):
    out, key, buf = {}, None, []
    try: text = open(path, encoding='utf-8').read()
    except UnicodeDecodeError: text = open(path, encoding='latin-1').read()
    for line in text.split('\n'):
        m = re.match(r'^\[([^\]]+)\]', line)
        if m:
            if key: out[key] = buf
            key, buf = m.group(1), []
        elif key is not None: buf.append(line.rstrip())
    if key: out[key] = buf
    if not out and text.strip(): out['_'] = text.split('\n')   # psalm files have no sections
    return out

def build(lang, roots=(HORAS, MISSA)):
    idx = {}
    def put1(la, ve):
        k = plain(la)
        if len(k) >= 6 and ve.strip() and k not in idx: idx[k] = ve.strip()
        if len(k) >= 60: idx.setdefault('>' + k[:50], (len(k), ve.strip()))   # long texts: by their beginning
    def put(la, ve):
        put1(la, ve)
        # responsories and antiphons: each half around * also stands alone (the repeat "* Et ...")
        if la.count('*') == 1 and ve.count('*') == 1:
            (a1, a2), (b1, b2) = la.split('*'), ve.split('*')
            put1(a1, b1); put1(a2, b2)
    for root in roots:
        L, V = os.path.join(root, 'Latin'), os.path.join(root, lang)
        if not os.path.isdir(V): continue
        for dp, _, fs in os.walk(L):
            for f in fs:
                if not f.endswith('.txt'): continue
                lp = os.path.join(dp, f); vp = os.path.join(V, os.path.relpath(lp, L))
                if not os.path.exists(vp): continue
                ls, vs = sections(lp), sections(vp)
                for key, lines in ls.items():
                    if key not in vs: continue
                    a = [clean_do_line(x) for x in lines]; b = [clean_do_line(x) for x in vs[key]]
                    a2 = [x for x in a if x]; b2 = [x for x in b if x]
                    if len(a2) == len(b2):
                        for x, y in zip(a2, b2): put(x, y)
                    else:   # hymns: pair stanza by stanza (stanzas are parted by "_"), then line by line within
                        sa, sb = stanzas(lines), stanzas(vs[key])
                        if len(sa) == len(sb) > 1:
                            for x, y in zip(sa, sb):
                                if len(x) == len(y):
                                    for p, q in zip(x, y): put(p, q)
                    put(' '.join(a2), ' '.join(b2))
                    # antiphon "A * B" alone, and the part before *
    return idx

def lookup(idx, text):
    """The vernacular of a Latin text, or None."""
    k = plain(re.sub(r'^\s*\d+\s+', '', text))
    if len(k) < 4: return None
    v = idx.get(k)
    if isinstance(v, str): return v
    if '*' in text:
        for part in text.split('*'):
            pass
    if len(k) >= 60:
        hit = idx.get('>' + k[:50])
        if hit and abs(hit[0] - len(k)) <= 0.2 * len(k): return hit[1]
    return None

def cached(lang, _c={}):
    if lang not in _c: _c[lang] = build(lang)
    return _c[lang]

if __name__ == '__main__':
    print(sys.argv[1], len(cached(sys.argv[1])))

def bible(lang_file='DRC'):
    """Vulgate verse (made plain) -> the verse in a vernacular Bible (data/bibles/, see scripts/scripture.ts)."""
    import json
    B = os.path.join(os.path.dirname(__file__), '../../data/bibles')
    try:
        la = json.load(open(os.path.join(B, 'VulgClementine.json')))['books']
        ve = json.load(open(os.path.join(B, f'{lang_file}.json')))['books']
    except FileNotFoundError:
        return {}
    out = {}
    for bl, bv in zip(la, ve):
        vmap = {(c['chapter'], v['verse']): v['text'] for c in bv['chapters'] for v in c['verses']}
        for c in bl['chapters']:
            for v in c['verses']:
                t = vmap.get((c['chapter'], v['verse']))
                k = plain(v['text'])
                if t and len(k) >= 12:
                    out.setdefault(k, t)
                    if len(k) >= 50: out.setdefault('>' + k[:40], t)
    return out
