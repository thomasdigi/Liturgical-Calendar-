"""Step B, 1: the fixed calendar of the Dominican Office of 1909, read from the 14 months of dominicanrite.com
(sources/dominican-old/op1909/days.json.gz) and filled from the 1939 Missal calendar already in the app
(web/js/devotions/kalendar-op.js) where the site's day is of the season.

Usage: python3 -I scripts/py/opcal.py [prior_djvu.txt]
The optional file is the scan text of the 1909 Breviary, first volume (archive.org,
BrevariumIuxtaRitumSacriOrdinisPraedicatorum); its "Index alphabeticus festorum" gives the date of each feast, and is
used to check the calendar: its feasts found on another date, or on none, are listed (scan text, so some of
those are reading errors; each is to be checked on the Breviary's page).
Writes sources/dominican-old/calendar-op1909.json and prints a short report.

Each date MMDD gets a list of feasts [title, rank, source]:
  source "site"         the site's 1909 Office kept this feast on this date (one of the 14 months);
  source "1939, check"  the site had a Sunday, a season day or a feast moved here, so the feast comes from the
                        1939 Missal calendar and its 1909 rank must be checked in the 1909 Breviary.
Feasts kept by the site on another date (marked "translatum") are listed under "moved", and feasts that move
every year under "movable", each with the date the site gave it, for the rules (step B, 2).
"""
import gzip, json, re, sys, unicodedata, datetime

ROOT = 'sources/dominican-old/'

# Feasts kept on a day reckoned from Easter, Christmas or a weekday, not on a fixed date (rule: "check" where
# the rule is only inferred from one year).
MOVABLE = [
    ('Dominica infra Octavam Epiphaniæ. In Inventione', 'Sunday within the octave of the Epiphany'),
    ('Oratio D. N. J. C. in Monte Oliveti', 'Tuesday after Septuagesima (check)'),
    ('Commemoratio Passionis D. N. J. C.', 'Tuesday after Sexagesima (check)'),
    ('Pretiosissimi Sanguinis D. N. J. C.', 'Friday after the 4th Sunday of Lent (check)'),
    ('Compassio B. Mariæ', 'Friday after Passion Sunday'),
    ('Patrocinium S. Joseph', '3rd Sunday after Easter'),
    ('Festum SS. Cordis Jesu', 'Friday after the octave of Corpus Christi'),
    ('Purissimi Cordis B. Mariæ V.', 'Sunday after the octave of Corpus Christi (check)'),
    ('Festivitas SS. Rosarii', '1st Sunday of October'),
    ('Officium B. Mariæ Virginis in Sabbato', 'free Saturdays'),
    ('Officium de Córpore Christi (in Feriis quintis)', 'free Thursdays'),
]
# The own date of a moved feast where the 1939 calendar does not give one date (check in the 1909 Breviary).
OWN = {'Annuntiátio B. M. Virg.': ['0325'], 'Impréssio sacrórum Stigmatum S. Catharínæ Senen. Virg. O.P.': ['0403'],
       'Translátio S. Petri Mart. O.P.': ['0604'],   # 0604: from the 1909 Breviary's index
       'S. Thomæ Aquinátis Conf. et Eccl. Doct. O.P.': ['0307'], 'S. Gregórii Magni Papæ, Conf. et Eccl. Doct.': ['0312'],
       'B. Nicolái Páleæ Conf. O.P.': ['0214'],
       # from the 1909 Breviary (vol. 1, calendar, index and the Offices' headings):
       'B. Aimónis Taparélli Conf. O.P.': ['0221'], 'B. Ambrósii Sansedónii Conf. O.P.': ['0322'],
       'BB. Petri Sanz Ep. et Sociórum MM. O.P.': ['0527']}   # 0604: from the 1909 Breviary's index
SEASON = ('Dominica', 'Feria', 'Sabbato', 'Tempus', 'In Vigilia', 'Die infra Oct. Nativit', 'Prima die',
          'Secunda die', 'Tertia die', 'Per Octavam Epiph', 'In Octava Epiph', 'In Nativitate', 'In Circumcisione',
          'In Epiphania', 'In die sancto Paschæ', 'In Ascensione', 'In Festo SS. Trinitatis', 'In Festo Corporis',
          'Ab Ascensione')


def plain(s):
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower().replace('j', 'i').replace('æ', 'ae').replace('œ', 'oe')
    s = s.replace('ae', 'e').replace('oe', 'e').replace('th', 't').replace('y', 'i')
    s = re.sub(r'(?<=[a-z])z(e|\b)', 'e', s)            # scan text: Mariæ read as Marize or Mariz
    s = re.sub(r'ti(?=[aeiou])', 'ci', s)                # Patritii / Patricii
    return re.sub(r'[^a-z ]', ' ', s)


STOP = set('s ss b bb n p et virg v mart conf ep eccl doct o in festum festivitas sanctae sancti beatae b m de ad the '
           'mm vid pap papae apost op translatum'.split())


def words(s):
    return {w for w in plain(s).split() if w not in STOP and len(w) > 2}


def alike(a, b, strict=False):
    wa, wb = words(a), words(b)
    if not (wa and wb):
        return False
    common = len(wa & wb) + sum(1 for x in wa - wb for y in wb - wa if len(x) > 5 and x[:6] == y[:6])   # spelling: Patritii/Patricii
    return common / (max if strict else min)(len(wa), len(wb)) >= (0.6 if strict else 0.5)


MONTHS = {'Jan': 1, 'Febr': 2, 'Mart': 3, 'Apr': 4, 'Maii': 5, 'Jun': 6, 'Jul': 7, 'Aug': 8, 'Sept': 9, 'Oct': 10,
          'Nov': 11, 'Dec': 12}


def index1909(path):
    """The alphabetical index of feasts of the 1909 Breviary: [[name, MMDD], ...] (scan text, so "check")."""
    lines = open(path, encoding='utf-8', errors='replace').read().split('\n')
    start = next(i for i, l in enumerate(lines) if l.startswith('INDEX ALPHABETICUS'))
    out = []
    for l in lines[start:start + 900]:
        m = re.match(r'^[|\s]*([A-Z][^|]*?)[.,]?\s+(\d{1,2})\b[^A-Za-z]*?(?:\([^)]*\)\s*)?(' + '|'.join(MONTHS) + r')', l)
        if m and 1 <= int(m.group(2)) <= 31:
            out.append([m.group(1).strip(), '%02d%02d' % (MONTHS[m.group(3)], int(m.group(2)))])
    return out


def kalendar1939():
    s = open('web/js/devotions/kalendar-op.js', encoding='utf-8').read()
    s = s[s.index('{', s.index('KALENDAR_OP_1954')):s.index('\n};') + 2]
    return json.loads(re.sub(r',\s*}', '}', s))


def main():
    days = json.load(gzip.open(ROOT + 'op1909/days.json.gz'))
    k39 = kalendar1939()
    cal, moved, movable, seen = {}, [], {}, {}
    for date, day in sorted(days.items()):
        title, rank = (day['t'][0] + [''])[:2]
        md = date[5:7] + date[8:10]
        mv = next((r for p, r in MOVABLE if title.startswith(p)), None)
        if mv:
            movable.setdefault(title, {'rule': mv, 'rank': rank, 'dates': []})['dates'].append(date)
            continue
        if title.startswith(SEASON) or rank.startswith(('Psalterium', 'Proprium', 'Officium celebratur')):
            continue
        if '(translatum)' in title:
            moved.append([title, rank, date])
            continue
        if md in seen and seen[md] != title:
            moved.append([title, rank, date + ' (the other year had ' + seen[md] + ')'])
            continue
        seen[md] = title
        cal[md] = [[title, rank, 'site']]
    # Every date of the year: fill from 1939 where the site gave nothing, and note where 1909 and 1939 differ.
    differ, filled = [], 0
    d = datetime.date(2028, 1, 1)
    while d.year == 2028:
        md = d.strftime('%m%d')
        old = k39.get(md, [])
        if md in cal:
            if old and not alike(cal[md][0][0], old[0][0]):
                differ.append([md, cal[md][0][0], old[0][0]])
            for t, r, *_ in old:          # the 1939 memoriæ of the day (the site's 1909 day lists none): check
                if not alike(t, cal[md][0][0]):
                    cal[md].append([t, r, '1939, check'])
        elif old:
            # not a feast the site keeps on another date (the calendar changed between 1909 and 1939)
            elsewhere_site = lambda t: any(f[2] == 'site' and alike(t, f[0], True) for fs in cal.values() for f in fs)
            rows = [[t, r, '1939, check'] for t, r, *_ in old if not elsewhere_site(t)]
            if rows:
                cal[md] = rows
            filled += 1
        d += datetime.timedelta(days=1)
    INDEX = index1909(sys.argv[1]) if len(sys.argv) > 1 else []
    for m in moved:   # a feast moved by the site: its own date
        name = m[0].replace(' (translatum)', '')
        # 1. the site keeps it on its own day in the other year: that date; 2. the 1909 Breviary's index;
        # 3. the 1939 calendar
        own = sorted({md for md, fs in cal.items() for t, r, src in fs if src == 'site' and alike(name, t, True)})
        idx = sorted({md for n, md in INDEX if alike(name, n, True)})
        k39d = sorted({md for md, fs in k39.items() for t, *_ in fs if alike(name, t, True)})
        home, how = (own, 'site') if own else (idx, 'index 1909') if len(idx) == 1 else (k39d, '1939')
        if m[0].split(' (')[0] in OWN:
            home, how = OWN[m[0].split(' (')[0]], 'known'
        m.append(f'own date ({how}): ' + (', '.join(home) or 'not found, check'))
        if len(home) == 1 and how != 'site' and not any(f[2] == 'site' and alike(f[0], name, True) and not f[0].startswith('Transl') for f in cal.get(home[0], [])):
            cal[home[0]] = [f for f in cal.get(home[0], []) if not (f[2] == '1939, check' and alike(f[0], m[0]))]
            # the feast's own date, hidden in the 14 months by a Sunday or a greater feast: put it first there,
            # unless the site kept another feast on that date (then the sources differ: last, to check)
            fs, row = cal.setdefault(home[0], []), [name, m[1], f'site, moved; date from {how}, check']
            fs.insert(len(fs) if fs and fs[0][2] == 'site' else 0, row)
    found, missing, elsewhere = 0, [], []
    for name, md in INDEX:
        if any(alike(name, t) for t, *_ in cal.get(md, [])):
            found += 1
            continue
        other = [d for d, fs in cal.items() for t, *_ in fs if alike(name, t, True)]
        (elsewhere if other else missing).append([name, md] + other)
    cal = dict(sorted(cal.items()))
    out = {'about': __doc__.strip().split('\n\n')[0], 'fixed': dict(sorted(cal.items())), 'movable': movable,
           'moved': moved, 'differ_1939': differ, 'index_elsewhere': elsewhere, 'index_added': missing,
           'empty': [md for md in (datetime.date(2028, 1, 1) + datetime.timedelta(days=i) for i in range(366))
                     for md in [md.strftime('%m%d')] if md not in cal]}
    with open(ROOT + 'calendar-op1909.json', 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=1, sort_keys=False)
    site = sum(1 for fs in cal.values() if fs[0][2] == 'site')
    empty = ', '.join(out['empty'])
    print(f'dates with a feast: {len(cal)} (from the site {site}, from 1939 {filled}); dates with none: {empty}')
    print(f'movable feasts: {len(movable)}; moved by the site: {len(moved)}; 1909 and 1939 differ: {len(differ)}')
    print(f'1909 index: {found} found on their date; {len(elsewhere)} found on another date; {len(missing)} not found')
    for x in elsewhere:
        print('  elsewhere', *x)
    for x in differ:
        print('  differ', *x)
    for x in moved:
        print('  moved', *x)


main()
