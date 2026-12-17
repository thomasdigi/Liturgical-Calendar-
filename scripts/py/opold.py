"""The Dominican Office of 1954 and of 1909, from the day-by-day files of dominicanrite.com (Latin), with the
vernacular matched line by line from Divinum Officium (scripts/py/doindex.py). The site's own English and its notes
(rubrics in English) are not used.
    python3 -I scripts/py/opold.py <download dir> [lang ...]      # default: English
Writes sources/dominican-old/<op1954|op1909>/{days.json, la.json, <lang>.json} and prints how many lines matched.
The download dir holds data/office/ (1954) and data/office1909/ (1909) as the site serves them."""
import json, os, re, sys, glob, gzip
sys.path.insert(0, os.path.dirname(__file__))
from doindex import plain, cached, lookup, bible

ROOT = os.path.join(os.path.dirname(__file__), '../..')
HOURS = {'Matutinum': 'matins', 'Laudes': 'lauds', 'Prima': 'prime', 'Tertia': 'terce', 'Sexta': 'sext',
         'Nona': 'none', 'Vespera': 'vespers', 'Completorium': 'compline'}
LANGS = {'en': 'English', 'de': 'Deutsch', 'es': 'Espanol', 'fr': 'Francais', 'it': 'Italiano', 'pl': 'Polski',
         'pt': 'Portugues', 'hu': 'Magyar', 'cs': 'Bohemice', 'nl': 'Nederlands'}
# Headings: Latin -> English (my own, plain).
HEAD_EN = {'Incipit': 'Start', 'Psalmi': 'Psalms', 'Hymnus': 'Hymn', 'Capitulum': 'Chapter', 'Oratio': 'Prayer',
    'Conclusio': 'Conclusion', 'Invitatorium': 'Invitatory', 'Lectio': 'Lesson', 'Responsorium': 'Responsory',
    'Capitulum Responsorium Versus': 'Chapter, Responsory, Verse', 'Capitulum Hymnus Versus': 'Chapter, Hymn, Verse',
    'Psalmi cum lectionibus': 'Psalms with lessons', 'Regula vel Evangelium': 'The Rule or the Gospel',
    'Canticum: Benedictus': 'Canticle: Benedictus', 'Canticum: Magnificat': 'Canticle: Magnificat',
    'Canticum: Nunc dimittis': 'Canticle: Nunc dimittis', 'Ad processionem in fine Completorii': 'Procession at the end of Compline',
    'Preces': 'Preces', 'Suffragium': 'Suffrage', 'Commemoratio': 'Commemoration', 'Te Deum': 'Te Deum',
    'Nocturnus I': 'Nocturn I', 'Nocturnus II': 'Nocturn II', 'Nocturnus III': 'Nocturn III', 'Antiphona': 'Antiphon',
    'Martyrologium': 'Martyrology', 'Lectio brevis': 'Short lesson', 'Versus': 'Verse', 'Benedictio': 'Blessing',
    'Antiphona finalis B.M.V.': 'Final antiphon of Our Lady', 'Absolutio': 'Absolution', 'Symbolum Athanasium': 'Athanasian Creed'}
RUB_EN = [(r'^Psalmus (\d+.*)$', r'Psalm \1'), (r'^Canticum (.*)$', r'Canticle \1'), (r'^Ant\.$', 'Ant.'),
    (r'^Benedictio\.$', 'Blessing.'), (r'^Absolutio\.$', 'Absolution.'), (r'^Lectio (\w+)$', r'Lesson \1'),
    (r'^Hymnus$', 'Hymn'), (r'^Oratio$', 'Prayer'), (r'^Capitulum$', 'Chapter'), (r'^Responsorium$', 'Responsory')]

# Choice marks in the 1909 text: in choir or alone, a priest or not (a line that is only a mark is dropped).
MARK_LA = {'c': 'In choro:', 'a': 'Extra chorum:', 's': 'Sacerdos:', 'l': 'Non sacerdos:'}
MARK_EN = {'c': 'In choir:', 'a': 'Said alone:', 's': 'A priest:', 'l': 'Not a priest:'}
def mark(line):
    m = re.match(r'^⟦(\w+)⟧', line)
    return (m.group(1), line[m.end():]) if m else ('', line)

def html(line):
    """The site's markup -> the app's."""
    line = re.sub(r'<n>(\d+:\d+[a-z]?)</n>\s*', r'<span class="verse">\1</span> ', line)
    line = re.sub(r'<n>.*?</n>\s*', '', line)                  # their English notes: not used
    line = re.sub(r'<h>([A-Z])</h>', r'<span class="initial">\1</span>', line)
    line = re.sub(r'<c>(.)</c>', r'<span class="initial">\1</span>', line)
    line = re.sub(r'<r>(.*?)</r>', r'<span class="rubric">\1</span>', line)
    line = line.replace('✠', '<span class="rubric cross">✠</span>')
    return line.strip()

def split(raw):
    """A block -> [(heading or '', [lines])]."""
    segs, cur = [], ['', []]
    for line in raw.split('\n'):
        if re.fullmatch(r'\s*(⟦\w+⟧\s*)+', line): continue
        m = re.fullmatch(r'<h>(.+?)</h>', line.strip())
        if m and len(m.group(1)) > 1:
            if cur[1] or cur[0]: segs.append(cur)
            cur = [m.group(1), []]
        elif line.strip(): cur[1].append(line)
    if cur[1] or cur[0]: segs.append(cur)
    return segs

LEAD = re.compile(r'^((?:<n>\d+:\d+[a-z]?</n>\s*)?(?:<r>[^<]*</r>\s*)*)(.*)$')
def vern(line, idx, stats):
    """One Latin line -> its vernacular (or the Latin itself, marked, when DO has no match)."""
    m = LEAD.match(line); lead, body = m.group(1), m.group(2)
    lead_h = html(lead)
    for a, b in RUB_EN:
        lead_h = re.sub(r'(<span class="rubric">)' + a[1:-1] + '(</span>)', lambda mm: mm.group(0), lead_h)
    rub = re.fullmatch(r'<r>(.*?)</r>', line.strip())
    if rub:   # a rubric line alone
        t = rub.group(1)
        for a, b in RUB_EN:
            if re.match(a, t): return f'<span class="rubric">{re.sub(a, b, t)}</span>'
        return html(line)
    text = re.sub(r'<[^>]+>', '', body)
    key = plain(text)
    if len(key) < 4: return html(line)
    stats[1] += 1
    v = lookup(idx, text)
    if v is None and re.match(r'\s*\d+ ', text):     # a verse of Scripture: the Bible of the language
        k = plain(re.sub(r'^\s*\d+\s+', '', text)); v = BIBLE.get(k) or (len(k) >= 50 and BIBLE.get('>' + k[:40])) or None
    if v is None and text.strip().startswith('*'):
        v = lookup(idx, text.strip()[1:]); v = v and '* ' + v
    if v is None:
        stats[2].append(text)
        return '\u0001' + html(line)     # no translation: the Latin stands (the app marks the line)
    stats[0] += 1
    first = re.match(r'<c>(.)</c>', body)
    if first and v: v = f'<span class="initial">{v[0]}</span>{v[1:]}'
    return (lead_h + ' ' if lead_h else '') + v

def save(path, obj):
    data = json.dumps(obj, ensure_ascii=False, separators=(',', ':'), sort_keys=True).encode()
    with open(path, 'wb') as f, gzip.GzipFile(fileobj=f, mode='wb', mtime=0) as g: g.write(data)

def main():
    dl = sys.argv[1]; langs = sys.argv[2:] or ['en']
    for ver, base in (('op1954', 'office'), ('op1909', 'office1909')):
        d = os.path.join(dl, 'data', base)
        if not os.path.isdir(d): continue
        common = json.load(open(os.path.join(d, 'common.json'), encoding='utf-8'))
        psal = {}
        for f in glob.glob(os.path.join(d, 'psalter', '*.json')): psal.update(json.load(open(f, encoding='utf-8')))
        blocks, days = {}, {}
        for f in sorted(glob.glob(os.path.join(d, '20*', '*.json'))):
            date = f'{os.path.basename(os.path.dirname(f))}-{os.path.basename(f)[:5]}'
            day = json.load(open(f, encoding='utf-8'))
            store = dict(common); store.update(day.get('b', {}))
            hours = {}
            for h, rows in day['h'].items():
                ids = []
                for la, _en in rows:
                    raw = store.get(la)
                    if raw is None: continue
                    raw = re.sub(r'§(\w+\.\w+)', lambda m: psal.get(m.group(1), ''), raw)
                    blocks[la] = raw; ids.append(la)
                hours[HOURS.get(h, h)] = ids
            t = [x.split(' ~ ') for x in day.get('t', [])]; tv = [x.split(' ~ ') for x in day.get('tv', [])]
            days[date] = {'t': t, 'tv': tv, 'h': hours}
        out = os.path.join(ROOT, 'sources', 'dominican-old', ver); os.makedirs(out, exist_ok=True)
        def la_line(x):
            k, x = mark(x); h = html(x)
            return f'<span class="rubric">{MARK_LA[k]}</span> {h}' if k in MARK_LA else h
        def ve_line(x, idx, stats):
            k, x = mark(x); h = vern(x, idx, stats)
            if k not in MARK_LA: return h
            flag = '\u0001' if h.startswith('\u0001') else ''
            return f'{flag}<span class="rubric">{MARK_EN[k] if flag == "" else MARK_LA[k]}</span> {h.lstrip(chr(1))}'
        la = {k: [[hd, [la_line(x) for x in lines]] for hd, lines in split(v)] for k, v in blocks.items()}
        save(os.path.join(out, 'la.json.gz'), la); save(os.path.join(out, 'days.json.gz'), days)
        for lg in langs:
            idx = cached(LANGS[lg]); stats = [0, 0, []]
            global BIBLE; BIBLE = bible({'en': 'DRC', 'de': 'GerGruenewald', 'fr': 'FreCrampon', 'es': 'SpaPlatense', 'pt': 'PorBLivre'}.get(lg, '-'))
            ve = {k: [[HEAD_EN.get(hd, hd) if lg == 'en' else hd, [ve_line(x, idx, stats) for x in lines]] for hd, lines in split(v)]
                  for k, v in blocks.items()}
            save(os.path.join(out, f'{lg}.json.gz'), ve)
            # weight by use: how many of the lines said over the whole range have a translation
            print(ver, lg, f'distinct lines matched {stats[0]}/{stats[1]} ({stats[0]/max(stats[1],1):.0%})', 'days', len(days))
            json.dump(sorted(set(stats[2])), open(os.path.join(dl, f'unmatched-{ver}-{lg}.json'), 'w'), ensure_ascii=False, indent=0)
main()
