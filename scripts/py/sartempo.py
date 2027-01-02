"""The Matins lessons and responsories of the Sarum Temporale (Advent to the Dedication), from Procter and
Wordsworth's Breviarium ad usum Sarum, fasc. I (1882; archive.org scan text, not proofread).
Reads scripts/py/sartempo-data.json (made once from the scan: lessons found by their numbers, responsories
after them). English: scripture lessons from Douay-Rheims (the Vulgate verses that match the Latin), homilies
and responsories from Divinum Officium where its Latin is the same text; the rest is our own translation.
Also reads scripts/py/sarlv-data.json: the proper antiphons, chapters, hymns, versicles and collects of Lauds and
Vespers, from the same scan (sections found by their headings, office names from the page heads). English: Divinum
Officium where its Latin is the same text, Douay-Rheims wording for scripture, our own translation for the rest.
And scripts/py/sarsanct-data.json and sarsanct-lessons.json: the collects and the Matins lessons (Latin) of the Proper of the Saints (fasc. III, 1886), in the book's order
(St Andrew to St Saturninus), each under the saint it names; English as above.
Writes web/sarum/sar-mat-<season>.json, sar-lv-<season>.json, sar-sanct-lessons.json and sar-sanct-collects.json (loaded when opened) and web/js/rites/sarum-tempo.js (the menu).
Usage: python3 -I -B scripts/py/sartempo.py"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NOTE = {'rubric': {'en': 'The lessons and responsories of Matins in the Proper of the Season, from the scan of the 1531 Breviary '
                   '(Procter and Wordsworth, fasc. I, 1882), not yet proofread: check numbers, names and gaps against the book. '
                   'Where an office shows only some lessons, the others were not found in the scan. English: Douay-Rheims for '
                   'the scripture lessons (the matching verses: check where a lesson starts or ends inside a verse), Divinum '
                   'Officium for homilies and responsories with the same Latin, our own translation for the rest. Where the scan '
                   'was garbled, the Latin was mended from the Vulgate or the Father\'s own text: check against the page images. '
                   'The psalms and the rest of Matins: see “In Dominicis diebus ad Matutinas” and the weekdays in this menu.'}}

LVNOTE = {'rubric': {'en': 'The proper antiphons, chapters, hymns, versicles and collects of Lauds and Vespers in the Proper of '
                     'the Season, from the scan of the 1531 Breviary (Procter and Wordsworth, fasc. I, 1882), not yet proofread. '
                     'The office names come from the page heads of the book, so a heading can name the page rather than the day: '
                     'check against the page images. Psalms, and texts the book gives by first words only, are listed in English '
                     'notes: see the Psalter (“Ad Vesperas” and “Ad Laudes” in this menu) or the place named. Latin rubrics are left '
                     'out. English: Divinum Officium where its Latin is the same text, Douay-Rheims for most chapters, our own '
                     'translation for the rest (hymns in plain prose).'}}
SLNOTE = {'rubric': {'en': 'The Matins lessons of the Proper of the Saints, in the order of the book (St Andrew to St Saturninus), '
                     'from the scan of the 1531 Breviary (Procter and Wordsworth, fasc. III, 1886) (mostly the legends of the saints, '
                     'which the Roman books do not have). The same lessons, with their responsories, are in each month’s Office of the '
                     'saints (Part menu); where a lesson there matched one here, its proofread Latin and its English are used here too. '
                     'A lesson still in grey was divided differently there (joined to the next lesson): its English is in that month’s '
                     'Office of the saints. The saint over each set of '
                     'lessons was read from the lessons themselves; where it says “check the name”, it is a guess from the order '
                     'of the book. Lessons the book gives by first words only, and the responsories, are not shown. Check numbers, '
                     'names and gaps against the page images.'}}
SCNOTE = {'rubric': {'en': 'The collects of the Proper of the Saints, in the order of the book (from St Andrew, 30 November, to '
                     'St Saturninus, 29 November), from the scan of the 1531 Breviary (Procter and Wordsworth, fasc. III, 1886), not '
                     'yet proofread. The saint named under each collect was read from the collect itself: check against the page '
                     'images. Feasts whose collect the book takes from the Common, or gives by first words only, are not listed. '
                     'English: Divinum Officium where its Latin is the same prayer, our own translation for the rest.'}}
SONOTE = {'rubric': {'en': 'The full Office of the saints for this month (antiphons, responsories, chapters, hymns, versicles, prayers and '
                     'lessons, hour by hour), from the scan of the 1531 Breviary (Procter and Wordsworth, fasc. III, 1886), not yet '
                     'fully proofread. The saints are in the order of the book. Latin rubrics are left out; texts given by first words only '
                     'are listed in English notes. English: Divinum Officium where its Latin is the same text; the rest is Latin only '
                     'for now. Checked against the Latin Sanctorale of the Sarum Rite project (W. Renwick, 2022): the texts not found '
                     'there are listed in reports/sarum/saints-office-check.csv and need checking against the page images. Scan errors mended from that edition are listed in '
                     'reports/sarum/saints-office-mended.csv.'}}
SOMON = [(12, 'December', 'December'), (1, 'Januarius', 'January'), (2, 'Februarius', 'February'), (3, 'Martius', 'March'),
         (4, 'Aprilis', 'April'), (5, 'Maius', 'May'), (6, 'Junius', 'June'), (7, 'Julius', 'July'), (8, 'Augustus', 'August'),
         (9, 'September', 'September'), (10, 'October', 'October'), (11, 'November', 'November')]

COMM = [
    ('completoria', 'Ordo Completorii per annum', 'Compline through the year (the twenty-two forms)'),
    ('letania', 'Septem Psalmi Pœnitentiales et Letania', 'The seven penitential psalms and the Litany'),
    ('commune', 'Commune Sanctorum', 'The Common of the Saints'),
    ('mortuorum', 'Officium Mortuorum', 'The Office of the Dead'),
    ('servitium','Servitium beatæ Mariæ','The service of Our Lady through the year'),
    ('addita','Officia addita','Added Offices: St Thomas, St Chad, the Image of the Saviour, the Presentation'),
    ('tabula','Tabula de festorum divisione','The rules for ranking feasts (Table of the division of feasts)'),
    ('benedictiones', 'Benedictiones ad Matutinas', 'The blessings before the Matins lessons'),
    ('adventus1', 'Dominica prima Adventus: totum Officium', 'The first Sunday of Advent: the whole Office in order'),
    ('adventus1f2', 'Feria ii. hebdomadæ i. Adventus: totum Officium', 'Monday of the first week of Advent: the whole Office in order'),
    ('adventus1f3', 'Feria iii. hebdomadæ i. Adventus: totum Officium', 'Tuesday of the first week of Advent: the whole Office in order'),
    ('adventus1f4', 'Feria iv. hebdomadæ i. Adventus: totum Officium', 'Wednesday of the first week of Advent: the whole Office in order'),
    ('adventus1f5', 'Feria v. hebdomadæ i. Adventus: totum Officium', 'Thursday of the first week of Advent: the whole Office in order'),
    ('adventus1f6', 'Feria vi. hebdomadæ i. Adventus: totum Officium', 'Friday of the first week of Advent: the whole Office in order'),
    ('adventus2', 'Dominica secunda Adventus: totum Officium', 'The second Sunday of Advent: the whole Office in order'),
    ('adventus2f2', 'Feria ii. hebdomadæ ii. Adventus: totum Officium', 'Monday of the second week of Advent: the whole Office in order'),
    ('adventus2f3', 'Feria iii. hebdomadæ ii. Adventus: totum Officium', 'Tuesday of the second week of Advent: the whole Office in order'),
    ('adventus2f4', 'Feria iv. hebdomadæ ii. Adventus: totum Officium', 'Wednesday of the second week of Advent: the whole Office in order'),
    ('adventus2f5', 'Feria v. hebdomadæ ii. Adventus: totum Officium', 'Thursday of the second week of Advent: the whole Office in order'),
    ('adventus2f6', 'Feria vi. hebdomadæ ii. Adventus: totum Officium', 'Friday of the second week of Advent: the whole Office in order'),
]

def dsl(path):
    """A service written line by line: H la || en (heading); P la || en (text; no English = not yet translated);
    U English rubric; C a text given by its first words (joined into one rubric); S a psalm; T a passage of another part."""
    out = []
    for L in open(path, encoding='utf-8'):
        L = L.rstrip('\n')
        if not L.strip() or L.startswith('#'): continue
        k, t = L[0], L[2:].replace('\\n', '\n')
        if k in 'HP':
            la, en = t.split(' || ')
            if k == 'H': out.append({'h': {'la': la, 'en': en}}); continue
            assert la.count('\n') == en.count('\n') or not en, la[:60]
            out.append({'prayer': {'la': la, 'en': en} if en.strip() else {'la': la, 'nt': True}})
        elif k == 'U': out.append({'rubric': {'en': t}})
        elif k == 'S':  # a psalm in full (Vulgate, Douay-Rheims): S 6 [title la || title en] ; 'S- 6' without Gloria Patri
            from sarvesp import psalm, GLORIA
            n, _, tt = t.lstrip('- ').partition(' ')
            la, en = tt.split(' || ') if tt else (f'Psalmus {n}.', f'Psalm {n}')
            out.append({'h': {'la': la, 'en': en}}); out.append({'prayer': dict(zip(('la', 'en'), psalm(int(n))))})
            if not L.startswith('S-'): out.append({'prayer': dict(zip(('la', 'en'), GLORIA))})
        elif k == 'T':  # a passage taken from another part when the page opens: T id | from | to (first words; to: not included, empty = to the end)
            pid, fr, to = [x.strip() for x in t.split('|')]
            out.append({'take': {'id': pid, 'from': fr, 'to': to}})
        elif k == 'C':
            if out and 'rubric' in out[-1] and out[-1]['rubric']['en'].startswith('Given by first words'): out[-1]['rubric']['en'] += ' ' + t
            else: out.append({'rubric': {'en': 'Given by first words only (see the Psalter): ' + t}})
        else: raise SystemExit(f'{path}: bad line: {L[:60]}')
    return out

def main():
    data = json.load(open(f'{ROOT}/scripts/py/sartempo-data.json', encoding='utf-8'))
    menu = []
    for s in data:
        body = [NOTE]
        for o in s['offices']:
            body.append({'h': {'la': o['la'], 'en': o['en']}})
            body.extend(o['blocks'])
        pid = f"sar-mat-{s['key']}"
        with open(f'{ROOT}/web/sarum/{pid}.json', 'w', encoding='utf-8') as f:
            json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
        menu.append(f"  ['{pid}', {json.dumps({'la': s['la'], 'en': s['en']}, ensure_ascii=False)}, L('{pid}')],")
    lv = json.load(open(f'{ROOT}/scripts/py/sarlv-data.json', encoding='utf-8'))
    for s in lv:
        body = [LVNOTE]
        for o in s['sections']:
            body.append({'h': {'la': o['la'], 'en': o['en']}})
            body.extend(o['blocks'])
        pid = f"sar-lv-{s['key']}"
        with open(f'{ROOT}/web/sarum/{pid}.json', 'w', encoding='utf-8') as f:
            json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
        menu.append(f"  ['{pid}', {json.dumps({'la': s['la'], 'en': s['en']}, ensure_ascii=False)}, L('{pid}')],")
    sc = json.load(open(f'{ROOT}/scripts/py/sarsanct-data.json', encoding='utf-8'))
    body = [SCNOTE]
    for o in sc:
        body.append({'h': {'la': o['la_h'], 'en': o['en_h']}})
        body.append({'prayer': {'la': 'Oratio. ' + o['la'], 'en': 'Collect. ' + o['en']}})
    with open(f'{ROOT}/web/sarum/sar-sanct-collects.json', 'w', encoding='utf-8') as f:
        json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
    sl = json.load(open(f'{ROOT}/scripts/py/sarsanct-lessons.json', encoding='utf-8'))
    body = [SLNOTE]
    R = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix']
    for o in sl:
        body.append({'h': {'la': o['la_h'], 'en': o['en_h']}})
        for x in o['les']:
            body.append({'h': {'la': f"Lectio {R[x['n']]}.", 'en': f"Lesson {x['n']}"}})
            body.append({'prayer': {'la': x['la'], 'en': x['en']} if x['en'] else {'la': x['la'], 'nt': True}})
    with open(f'{ROOT}/web/sarum/sar-sanct-lessons.json', 'w', encoding='utf-8') as f:
        json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
    so = json.load(open(f'{ROOT}/scripts/py/sarso-data.json', encoding='utf-8'))
    somenu = []
    for m, la, en in SOMON:
        pid = f'sar-so-{m:02d}'
        with open(f'{ROOT}/web/sarum/{pid}.json', 'w', encoding='utf-8') as f:
            json.dump([SONOTE] + so[str(m)], f, ensure_ascii=False, separators=(',', ':'))
        somenu.append(f"  ['{pid}', {json.dumps({'la': 'Officium Sanctorum: ' + la, 'en': 'Office of the saints: ' + en}, ensure_ascii=False)}, L('{pid}')],")
    sanct = '\n'.join(somenu) + '\n'
    sanct += "  ['sar-sanct-lessons', {la: 'Lectiones Sanctorum ad Matutinas', en: 'Matins lessons of the saints'}, L('sar-sanct-lessons')],\n"
    sanct += "  ['sar-sanct-collects', {la: 'Orationes Sanctorum', en: 'Collects of the saints'}, L('sar-sanct-collects')],"
    # Other services of the Breviary (fasc. II): one file each, written as a short text (scripts/py/sarcomm/<id>.dsl).
    comm = []
    for cid, la, en in COMM:
        body = dsl(f'{ROOT}/scripts/py/sarcomm/{cid}.dsl')
        with open(f'{ROOT}/web/sarum/sar-c-{cid}.json', 'w', encoding='utf-8') as f:
            json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
        comm.append(f"  ['sar-c-{cid}', {json.dumps({'la': la, 'en': en}, ensure_ascii=False)}, L('sar-c-{cid}')],")
    js = ('// The Matins lessons and responsories, and the Lauds and Vespers propers, of the Sarum Proper of the Season: see scripts/py/sartempo.py.\n'
          '// Each season is in web/sarum/<id>.json and is loaded when it is opened. Generated file: do not edit by hand.\n'
          "const L = (id) => () => fetch(`sarum/${id}.json`).then((r) => r.json());\n"
          'export const SARUM_TEMPO = [\n' + '\n'.join(menu) + '\n];\n'
          'export const SARUM_SANCT = [\n' + sanct + '\n];\n'
          'export const SARUM_COMM = [\n' + '\n'.join(comm) + '\n];\n')
    open(f'{ROOT}/web/js/rites/sarum-tempo.js', 'w', encoding='utf-8').write(js)
    print(len(data), 'seasons', sum(len(s['offices']) for s in data), 'offices;', sum(len(s['sections']) for s in lv), 'Lauds and Vespers sections')

if __name__ == '__main__':
    main()
