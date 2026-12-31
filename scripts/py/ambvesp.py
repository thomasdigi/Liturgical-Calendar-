# Ambrosian Vespers of the year, from the Liber Vesperalis (Milan, 1939), read from the page images.
# Builds web/ambrosian/vesp-*.json from the hand-made sources in scripts/ambvesp/*.txt.
#
# The source format, one line at a time:
#   = id | Latin title | English title | pages | when   starts an Office (the file web/ambrosian/<id>.json);
#                                                  when = eve (said the evening before the day) or day (the default)
#   # Latin heading | English heading              a heading
#   ! text                                         a rubric (English)
#   A Latin antiphon | English antiphon            an antiphon ("Ant." is put before; the * is dropped)
#   a prayer: Latin lines, a line "--", English lines (as many), ended by a blank line (or a line that
#     starts with @ # ! or an antiphon line). A block given by @use needs a blank line before it. A first Latin line
#     that starts "[pe] ", "[pd] ", "[qv] ", "[qt] ", "[pde] ", "[pee] ", "[qve] " or "[qte] " gets that ending after the last line.
#   @open @dv @ky @ky12 @gp @mag @tail             common pieces (from the weekday Vespers)
#   @luc N                                         the Lucernarium of vesp-N (heading and text)
#   @ps N  /  @ps N:4  /  @ps N:153-160            Psalm N (Vulgate, with Douay-Rheims): whole, its first 4 verses, or verses 153-160
#   @compl A / @compl B / @compl ben               Completorium I. Regnum (II. Benedictus) / I. Quoniam (II. Benedictus) / Benedictus es
#   § Latin | English                             a section heading in the Part menu (before the Offices it heads)
#   @base FILE [own], @replace HEADING [TO] … @end   an Office made from another, with some sections replaced
#                                                  (own: without the base's opening rubrics)
#   @hall FROM TO                                  (with @base) add Hallelujah to the repeated antiphons between two headings
#   @copy FILE FROM [TO]                           blocks of web/ambrosian/FILE.json from heading FROM up to heading TO (-N: leave out the last N; +N: only the last N)
#   @def NAME ... @enddef, @use NAME               a named group of lines, used anywhere (in any source file)
#   ~ as the English (of a prayer, after "--", or of an antiphon, after "|"): no English yet (the middle way,
#     AMBROSIAN-PLAN.md): English only where Divinum Officium or Douay-Rheims give it; else the Latin, marked
# English: Douay-Rheims for Scripture (adjusted where the Latin differs), the rest my own; texts marked ~ get our own
# English from scripts/py/amben-own.json (amben.fill_own) when it has them.
# Run: python3 -I scripts/py/ambvesp.py .
import glob, json, os, re, sys, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import amben

root = sys.argv[1]
AMB = f'{root}/web/ambrosian'
DO = f'{root}/vendor/divinum-officium/web/www/horas'
def load(n): return json.load(open(f'{AMB}/{n}.json'))
V = {i: load(f'vesp-{i}') for i in range(7)}
v0 = V[0]
def p(la, en): return {'prayer': {'la': la, 'en': en}} if en is not None else {'prayer': {'la': la, 'nt': True}}  # nt: no English yet
def h(la, en): return {'h': {'la': la, 'en': en}}
def r(en): return {'rubric': {'en': en}}
def first(lst, pred):
    for x in lst:
        if pred(x): return x
    raise SystemExit('missing')
def starts(s): return lambda x: 'prayer' in x and x['prayer']['la'].startswith(s)
def head(d, la): return next(i for i, x in enumerate(d) if 'h' in x and x['h']['la'] == la)

DV = first(v0, starts('℣. Dominus vobiscum'))
KY = first(v0, starts('Kyrie eleison'))
GP = first(v0, starts('Gloria Patri'))
MAG = first(v0, starts('Magnificat anima'))
MAGH = first(v0, lambda x: 'h' in x and x['h']['la'].startswith('Canticum'))
COMPL = {'A': first(v0, starts('Completorium I. Regnum')), 'B': first(v0, starts('Completorium I. Quoniam')),
         'ben': first(V[1], starts('Completorium. Benedictus'))}
KY12 = p(' '.join(['Kyrie eleison.'] * 12), ' '.join(['Lord, have mercy.'] * 12))
TAIL = v0[head(v0, 'Conclusio'):]
END = {
  'pe': ('Per eumdem Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         'Through the same Jesus Christ, Your Son, our Lord, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'pd': ('Per Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         'Through our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qv': ('Qui vivis et regnas cum Deo Patre in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         'Who live and reign with God the Father in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qt': ('Qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         'Who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qdt': ('Quod tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
          'Which lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'pde': ('Per Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate ejusdem Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
          'Through our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'pee': ('Per eumdem Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate ejusdem Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
          'Through the same Jesus Christ our Lord, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qve': ('Qui vivis et regnas cum Deo Patre in unitate ejusdem Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
          'Who live and reign with God the Father in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qte': ('Qui tecum vivit et regnat in unitate ejusdem Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
          'Who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.'),
}

# ---------- the psalms (Divinum Officium's Vulgate and Douay-Rheims) ----------
def plain(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return unicodedata.normalize('NFC', s)
def psalm_lines(lang, n, rng=None):
    out = []
    for line in open(f'{DO}/{lang}/Psalterium/Psalmorum/Psalm{n}.txt', encoding='utf-8'):
        m = re.match(r'\s*\d+:(\d+)[a-z]?\s+(.*)', line)
        if not m: continue
        if rng and not rng[0] <= int(m.group(1)) <= rng[1]: continue
        m = re.match(r'\s*\d+:\d+[a-z]?\s+(.*)', line)
        t = re.sub(r'^\([A-Za-z]+\)\s*', '', re.sub(r'\(\d+[a-z]?\)\s*', '', m.group(1))).replace('‡', '*').strip()
        out.append(plain(t) if lang == 'Latin' else t)
    return out
def psalm(n, count=None, rng=None):
    la, en = psalm_lines('Latin', n, rng), psalm_lines('English', n, rng)
    assert len(la) == len(en) and la, n
    if count: la, en = la[:count], en[:count]
    title = (f'Psalmus {n}.', f'Psalm {n}' + (f' (first {count} verses)' if count else f' (verses {rng[0]}–{rng[1]})' if rng else ''))
    return [h(*title), p('\n'.join(la), '\n'.join(en))]

# ---------- the sources ----------
DEFS, OFFICES = {}, {}
ORDER = []  # the Part menu: ('§', la, en) section headings and (id,) Offices, in source order

def read_sources():
    for f in sorted(glob.glob(f'{root}/scripts/ambvesp/*.txt')):
        lines = open(f, encoding='utf-8').read().split('\n')
        cur, i = None, 0
        while i < len(lines):
            s = lines[i].rstrip()
            if s.startswith('@def '):
                name, body = s[5:].strip(), []
                i += 1
                while lines[i].strip() != '@enddef': body.append(lines[i]); i += 1
                DEFS[name] = body
            elif s.startswith('§ '):
                ORDER.append(('§',) + tuple(x.strip() for x in s[2:].split('|'))); cur = None
            elif s.startswith('= '):
                cur = [s]; OFFICES[s[2:].split('|')[0].strip()] = (cur, f); ORDER.append((s[2:].split('|')[0].strip(),))
            elif cur is not None:
                cur.append(lines[i])
            i += 1

def expand(lines, depth=0):
    out = []
    for s in lines:
        if s.strip().startswith('@use '):
            assert depth < 9
            out += expand(DEFS[s.strip()[5:].strip()], depth + 1)
        else: out.append(s)
    return out

def build(lines, where):
    d, i = [], 0
    lines = expand(lines) + ['']
    while i < len(lines):
        s = lines[i].rstrip()
        i += 1
        if not s.strip() or s.startswith('//'): continue
        if s.startswith('= '): continue
        if s.startswith('# '):
            la, en = [x.strip() for x in s[2:].split('|')]; d.append(h(la, en)); continue
        if s.startswith('! '): d.append(r(s[2:].strip())); continue
        if s.startswith('A ') and ' | ' in s:
            la, en = [x.strip().replace(' *', '') for x in s[2:].split('|')]
            d.append(p('Ant. ' + la, None if en == '~' else 'Ant. ' + en)); continue
        if s.startswith('@'):
            w = s[1:].split()
            k = w[0]
            if k == 'open': d += v0[:2]
            elif k == 'dv': d.append(DV)
            elif k == 'ky': d.append(KY)
            elif k == 'ky12': d.append(KY12)
            elif k == 'gp': d.append(GP)
            elif k == 'mag': d.append(MAG)
            elif k == 'maghead': d.append(MAGH)
            elif k == 'tail': d += TAIL
            elif k == 'luc':
                src = V[int(w[1])]; a = head(src, 'Lucernarium'); b = head(src, 'Hymnus')
                blk = src[a:b]
                while blk and blk[-1] == DV: blk = blk[:-1]
                d += blk
            elif k == 'ps':
                n, _, c = w[1].partition(':')
                if '-' in c: a, b = map(int, c.split('-')); d += psalm(int(n), rng=(a, b))
                else: d += psalm(int(n), int(c) if c else None)
            elif k == 'compl': d.append(COMPL[w[1]])
            elif k == 'copy':
                drop = int(w.pop()[1:]) if w[-1].startswith('-') else 0
                keep = int(w.pop()[1:]) if w[-1].startswith('+') else 0
                src = load(w[1]); a = head(src, w[2].replace('_', ' ')); b = head(src, w[3].replace('_', ' ')) if len(w) > 3 else len(src)
                d += src[a:b - drop][-keep:] if keep else src[a:b - drop]
            else: raise SystemExit(f'{where}: unknown @{k}')
            continue
        # a prayer block
        la = [s]
        while lines[i].strip() != '--':
            assert lines[i].strip(), f'{where}: no "--" after {la[0][:40]}'
            la.append(lines[i].rstrip()); i += 1
        i += 1
        en = []
        def stop(t): return not t.strip() or t[:1] in '@#!' or t.startswith('= ') or t.startswith('//') or (t.startswith('A ') and ' | ' in t)
        while i < len(lines) and not stop(lines[i]): en.append(lines[i].rstrip()); i += 1
        end = None
        m = re.match(r'\[(pe|pd|qv|qt|pde|pee|qdt|qve|qte)\] ', la[0])
        if m: end = m.group(1); la[0] = la[0][m.end():]
        if en == ['~']:  # the middle way: no English yet, the Latin is shown again, marked
            if end: la.append(END[end][0])
            d.append(p('\n'.join(la), None)); continue
        assert len(la) == len(en), f'{where}: {len(la)} Latin lines, {len(en)} English: {la[0][:50]}'
        if end: la.append(END[end][0]); en.append(END[end][1])
        d.append(p('\n'.join(la), '\n'.join(en)))
    return d

def build_based(lines, where):
    """An Office made from another: @base FILE, then @replace HEADING [TO] … @end blocks that take the place of
    that section (from the heading up to the next heading, or up to heading TO). Lines outside the blocks
    (rubrics) come first, after the opening."""
    lines = expand(lines)
    base, pre, reps, i = None, [], [], 0
    while i < len(lines):
        s = lines[i].rstrip(); i += 1
        if s.startswith('@base '):
            base = [b for k, b in enumerate(load(s.split()[1])) if not (k < 4 and 'rubric' in b and 'Liber Vesperalis' in b['rubric']['en'])]
            if s.split()[2:] == ['own']:   # the base's own opening rubrics (about the Common) are left out
                f = next(j for j, b in enumerate(base) if 'h' in b); base = base[:2] + [b for b in base[2:f] if 'rubric' not in b] + base[f:]
        elif s.startswith('@replace '):
            w = s.split()[1:]; body = []
            while lines[i].strip() != '@end': body.append(lines[i]); i += 1
            i += 1; reps.append((w, build(body, where)))
        elif s.startswith('@hall '): pass   # applied after the build, see hall()
        else: pre.append(s)
    assert base, where
    for w, blocks in reps:
        a = head(base, w[0].replace('_', ' '))
        if len(w) > 1: b = head(base, w[1].replace('_', ' '))
        else: b = next((j for j in range(a + 1, len(base)) if 'h' in base[j]), len(base))
        base = base[:a] + blocks + base[b:]
    return base[:2] + build(pre, where) + base[2:]

def hall(d, lines):
    """@hall FROM TO: Easter time. Hallelujah is added at the end of each repeated (full) antiphon between the two
    headings; the Sunday antiphon of Psalm 109 (Dixit Dominus) becomes Hallelujah four times (p. 3)."""
    H4 = 'Ant. Hallelujah, hallelujah, hallelujah, hallelujah.'
    for w in [x.split()[1:] for x in lines if x.startswith('@hall ')]:
        a = head(d, w[0].replace('_', ' ')); b = next(j for j in range(a + 1, len(d)) if d[j].get('h', {}).get('la') == w[1].replace('_', ' '))
        for j in range(a + 1, b):
            p = d[j].get('prayer')
            if not p or not p['la'].startswith('Ant.'): continue
            if p['la'].startswith('Ant. Dixit Dominus'): d[j] = {'prayer': {'la': H4, 'en': H4}}
            elif 'Gloria Patri' in d[j - 1].get('prayer', {}).get('la', ''):
                d[j] = {'prayer': {'la': p['la'] + ' Hallelujah.', 'en': p['en'] + ' Hallelujah.'}}
    return d

# The saint's name in place of the Common's "N." in a saint's own Office (scripts/ambvesp/nomina.src). The case is
# guessed from the word before: "beato N." ablative; "Virgo N.", "Apostolus (tuus) N." nominative; "tuam N." accusative;
# ", N.," vocative; else genitive. "N. et N." takes the list of several saints.
NOMINA = {}
def nomina():
    for l in open(f'{root}/scripts/ambvesp/nomina.src', encoding='utf-8'):
        if l.strip() and not l.startswith('//'):
            f = [x.strip() for x in l.split('|')]; NOMINA[f[0]] = f[1:]
NB = r'(?<![A-Za-z])N\.(?= |,|:|;|$)'
def name_la(t, n):
    if n[0] == '*': return re.sub(NB + ' et ' + NB, n[1], t)
    def case(m):
        b = t[:m.start()]
        if re.search(r'\bbeato $', b): return n[3]
        if re.search(r'\b(Virgo|tuus|Apostolus) $', b): return n[0]
        if re.search(r'\btuam $', b): return n[2]
        if b.endswith(', ') and t[m.end():m.end() + 1] == ',': return n[4]
        return n[1]
    return re.sub(NB, case, t)
def name_en(t, n):
    return re.sub(NB + ' and ' + NB, n[-1], t) if n[0] == '*' else re.sub(NB, n[-1], t)
def fill_names(oid, d):
    m = re.match(r'^vesp-s(\d{4})', oid); n = m and NOMINA.get(m.group(1))
    if not n: return d
    for x in d:
        q = x.get('prayer')
        if not q or 'D. N.' in q['la']: continue
        q['la'] = name_la(q['la'], n)
        if q.get('en'): q['en'] = name_en(q['en'], n)
    return d

if __name__ == '__main__':
    read_sources(); nomina()
    for oid, (lines, f) in OFFICES.items():
        f5 = [x.strip() for x in lines[0][2:].split('|')] + ['day']
        if len(f5) < 5: raise SystemExit(f"{f}: bad header {lines[0]!r}")
        _, la, en, pages, when = f5[:5]
        based = any(x.strip().startswith('@base ') for x in lines)
        d = fill_names(oid, hall((build_based if based else build)([x for x in lines[1:] if not x.startswith('@hall ')], f'{f}: {oid}'), lines))
        d.insert(2 if d[:2] == v0[:2] else 0, r(f'{la}: Liber Vesperalis (Milan, 1939), {pages}.'))
        open(f'{AMB}/{oid}.json', 'w').write(json.dumps(amben.fill_own(d), ensure_ascii=False, separators=(',', ':')))
    def meta(v):
        f = [x.strip() for x in v[0][0][2:].split('|')] + ['day']
        return [f[1], f[2], f[4]]
    json.dump({k: meta(v) for k, v in OFFICES.items()}, open(f'{AMB}/vesp-index.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    # The Part menu entries, written into web/js/rites/ambrosian.js between the two marker lines.
    js = f'{root}/web/js/rites/ambrosian.js'; src = open(js, encoding='utf-8').read()
    a, b = '  // <vesp-year> (written by scripts/py/ambvesp.py)\n', '  // </vesp-year>\n'
    q = lambda t: "'" + t.replace('\\', '\\\\').replace("'", "\\'") + "'"
    rows = []
    for o in ORDER:
        if o[0] == '§': rows.append(f"  ['§', {{ la: {q(o[1])}, en: {q(o[2])} }}],\n")
        else:
            la, en, _ = meta(OFFICES[o[0]])
            rows.append(f"  [{q(o[0])}, {{ la: {q(la)}, en: {q(en)} }}, LV({q(o[0])})],\n")
    i, j = src.index(a) + len(a), src.index(b)
    open(js, 'w', encoding='utf-8').write(src[:i] + ''.join(rows) + src[j:])
    # The saints' own prayers (scripts/ambvesp/orationes.src), put in place of the Common's on their day (bookrite.js).
    orat, cur = {}, None
    for n, l in enumerate(open(f'{root}/scripts/ambvesp/orationes.src', encoding='utf-8').read().split('\n'), 1):
        l = l.strip()
        if not l or l.startswith('//'): continue
        if l.startswith('& '):
            key, pages, title = [x.strip() for x in l[2:].split('|')]
            cur = orat.setdefault(key, {'p': pages, 't': title}); continue
        m = re.match(r'^(I|II|III|IV) (?:\[(\w+)\] )?(.+?) \| (.+)$', l)
        if not m or cur is None: raise SystemExit(f'orationes.src:{n}: bad line')
        num, end, la, en = m.groups()
        if end: la, en = la + '\n' + END[end][0], (en + '\n' + END[end][1] if en != '~' else en)
        cur[num] = {'la': la, 'en': en} if en != '~' else {'la': la, 'nt': True}
    json.dump(amben.fill_own(orat), open(f'{AMB}/vesp-orat.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print('built', len(OFFICES), 'and the prayers of', len(orat), 'saints')
