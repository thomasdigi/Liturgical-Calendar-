"""Read Divinum Officium Mass sections in the app's Slavonic-JSON style (one string per part)."""
import re, os

_REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DO = os.path.join(_REPO, 'vendor/divinum-officium/web/www/')
ROOTS = [os.path.join(_REPO, 'texts/'), DO]
LANGS = {'lat': 'Latin', 'en': 'English', 'de': 'Deutsch', 'fr': 'Francais', 'es': 'Espanol', 'pt': 'Portugues'}
_cache = {}

def sections(path):
    if path in _cache: return _cache[path]
    P, cur = {}, None
    if not os.path.exists(path): _cache[path] = P; return P
    for l in open(path, encoding='utf-8').read().split('\n'):
        if cur is None and l.startswith('@'): P['__inherit'] = [l[1:].strip()]; continue
        m = re.match(r'^\[([^\]]+)\]\s*(\(.*\))?\s*$', l)
        if m:
            name = m.group(1) + (' ' + m.group(2) if m.group(2) else '')
            cur = name; P[cur] = []; continue
        if cur is not None: P[cur].append(l)
    P = {k: (v if k == '__inherit' else '\n'.join(v).strip()) for k, v in P.items()}
    _cache[path] = P
    return P

def prayers(lang):
    out = {}
    for f in ('missa/%s/Ordo/Prayers.txt', 'horas/%s/Psalterium/Common/Prayers.txt'):
        for k, v in sections(DO + f % lang).items(): out.setdefault(k, v)
    if lang != 'Latin':
        for k, v in prayers('Latin').items(): out.setdefault(k, v)
    return out

def resolve(lang, base, file, sec, depth=0):
    """The raw text of a section, following @references, in a language (falling back to Latin)."""
    t = None
    for root in ROOTS:
        for kind in ('missa', 'horas'):
            P = sections(f'{root}{kind}/{lang}/{base}/{file}.txt')
            t = P.get(sec + ' (ad missam)') or P.get(sec)
            if t is None and '__inherit' in P and depth < 6:
                ref = P['__inherit'][0] if isinstance(P['__inherit'], list) else P['__inherit']
                b2, f2 = ref.rsplit('/', 1)
                t = resolve(lang, b2, f2, sec, depth + 1)
                if t is not None: return t
            if t is not None: break
        if t is not None: break
    if t is None:
        return None if lang == 'Latin' else resolve('Latin', base, file, sec, depth)
    m = re.match(r'^@([\w/\-]*?)(?::([^:\n]*))?(?::(.*))?$', t.strip())
    if m and depth < 6:
        ref, s2, subst = m.group(1), m.group(2) or sec, m.group(3) or ''
        b2, f2 = (ref.rsplit('/', 1) if '/' in ref else (base, ref or file))
        got = resolve(lang, b2, f2, s2.strip() or sec, depth + 1)
        if got and subst:
            for a, b in re.findall(r's/((?:[^/\\]|\\.)*)/((?:[^/\\]|\\.)*)/', subst):
                try: got = re.sub(a, b.replace('\\', ''), got, count=1)
                except re.error: pass
        return got
    return t

def render(lang, raw):
    if raw is None: return None
    pr = prayers(lang)
    out = []
    for l in raw.split('\n'):
        l = l.rstrip()
        if not l or l.startswith('!') or l.startswith('#'): continue
        if l.startswith(('$', '&')):
            key = l[1:].strip().rstrip('.')
            t = pr.get(key)
            if t is None: continue
            l = ' '.join(x.strip() for x in t.split('\n') if x.strip() and not x.startswith('!'))
        l = re.sub(r'^v\.\s*', '', l)
        l = re.sub(r'(^|\s)r\.\s*', r'\1', l)
        l = re.sub(r'(^|\s)V\.\s', r'\1℣. ', l)
        l = re.sub(r'(^|\s)R\.\s', r'\1℟. ', l)
        out.append(l)
    return out

def part(lang, base, file, sec):
    """[title, body] for lessons/gospels, else one string."""
    lines = render(LANGS[lang], resolve(LANGS[lang], base, file, sec))
    if not lines: return None
    if sec.startswith(('Lectio', 'Evangelium')) and len(lines) > 1:
        return lines[0] + '\n' + ' '.join(lines[1:])
    return ' '.join(lines)
