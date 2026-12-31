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
    k = ' kyrie eleison kyrie eleison kyrie eleison'
    if n.endswith(k) and len(n) > len(k) + 8:
        e = lookup(t, n[:-len(k)], raw)
        if e:
            return e + ' Lord, have mercy. Lord, have mercy. Lord, have mercy.'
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


# Misprints in the book's Latin (each checked by eye against its context), per Office: (office, wrong, right).
LATIN_FIX = [
    ('amb', 'esurienties', 'esurientes'), ('amb', 'lactantentium', 'lactentium'), ('amb', 'costituisti', 'constituisti'),
    ('amb', 'plenitudi ', 'plenitudo '), ('amb', 'Chriustus', 'Christus'), ('amb', 'afferntur', 'afferentur'),
    ('amb', 'Aethiophum', 'Aethiopum'), ('amb', 'Deominum', 'Dominum'), ('amb', 'virtutus', 'virtutis'),
    ('amb', 'perducate nos ad Dominus ad', 'perducat nos Dominus ad'), ('amb', 'Epelle', 'Expelle'), ('amb', 'Irsael', 'Israel'),
    ('amb', 'miscericordiae', 'misericordiae'), ('amb', 'camino ignius', 'camino ignis'), ('amb', 'Letetur', 'Laetetur'),
    ('amb', 'fliiae', 'filiae'), ('amb', 'sideris incidium', 'sideris indicium'), ('amb', 'rneum', 'meum'), ('amb', 'rnea', 'mea'),
    ('amb', 'hoc nune', 'hoc nunc'), ('amb', 'cinnamonum', 'cinnamomum'), ('amb', 'mulleres', 'mulieres'),
    ('amb', 'Magnificavit Dominu facere', 'Magnificavit Dominus facere'), ('amb', 'pulchridine', 'pulchritudine'),
    ('amb', 'salvet eet', 'salvet et'), ('amb', 'ssemper', 'semper'), ('amb', 'succerre', 'succurre'),
    ('amb', 'misricodriae', 'misericordiae'), ('amb', 'hostes tups', 'hostes tuos'), ('amb', 'dignum ilii tui', 'dignum Filii tui'),
    ('amb', 'instantibus periculus', 'instantibus periculis'), ('amb', 'pepetuae', 'perpetuae'),
    ('amb', 'a saeculo et in saeculorum super', 'a saeculo et in saeculum super'), ('amb', 'eleison,.', 'eleison.'),
    ('amb', 'saeculorum.Amen', 'saeculorum. Amen'), ('amb', 'nostrum. R. Amen', 'nostrum. ℟. Amen'), ('amb', 'super chorus Angelorum', 'super choros Angelorum'),
    ('amb', 'Ave, Reginam caelorum', 'Ave, Regina caelorum'), ('amb', 'Valde, valde decora', 'Vale, o valde decora'),
    ('amb', 'Surgere, qui curat populo', 'Surgere qui curat, populo'), ('amb', 'Sumens illus Ave', 'Sumens illud Ave'),
    ('op', 'tenterunt', 'tentaverunt'), ('op', 'pia memorae', 'pie memorare'),
    ('cist', 'mulieribue', 'mulieribus'), ('cist', 'Sacntis', 'Sanctis'), ('cist', 'Famulatorum tuorum', 'Famulorum tuorum'),
    ('sarum', 'Unitaten', 'Unitatem'), ('sarum', 'piaintercessione', 'pia intercessione'), ('sarum', 'elementissime', 'clementissime'),
    ('carm', 'Genusisti', 'Genuisti'), ('carm', 'In ordorem', 'In odorem'), ('carm', 'curiumus', 'currimus'),
    ('carm', 'defensione muniamus', 'defensione munitos'), ('carm', 'Jerusaelem', 'Jerusalem'), ('carm', 'Amulorum', 'Famulorum'),
    ('carm', 'Vitram', 'Vitam'), ('carm', 'praesentii', 'praesenti'), ('carm', 'Issus est', 'Missus est'),
    ('carm', 'auxilatrix', 'auxiliatrix'), ('carm', 'praedicerunt', 'praedixerunt'), ('carm', 'oriatum', 'oriatur'),
    ('carm', 'tunc implcts', 'tunc impletae'), ('carm', 'quern', 'quem'), ('carm', 'nostris vellemus', 'nostris non valemus'),
    ('carm', 'sequenta', 'sequentia'),
    ('cart', 'trandentur', 'tradentur'), ('cart', 'genetes', 'gentes'), ('cart', 'diliqui', 'deliqui'), ('cart', 'utero anti', 'utero ante'),
    ('cart', 'humiltatem', 'humilitatem'), ('cart', 'adorabut', 'adorabunt'), ('cart', 'quiAngelo', 'qui Angelo'),
    ('lyon', 'Famulatorum, tuorum', 'Famulorum tuorum'),
    ('mon', 'Eleision', 'Eleison'), ('mon', 'in Adventu piritus', 'in Adventu Spiritus'),
    ('praem', 'ut refuat', 'ut sciat'), ('praem', 'quasi cyprus', 'quasi cypressus'), ('praem', 'permanstit', 'permansit'),
    ('praem', 'praecornia', 'praeconia'), ('praem', 'intercedentiae', 'intercedente'), ('praem', 'intercedet pro', 'intercede pro'),
    ('praem', 'sola Virgo lactabitur de', 'sola Virgo lactabat ubere de'), ('praem', 'Nescientes mater', 'Nesciens mater'),
    ('praem', 'praemii praestiti', 'praemia praestitisti'), ('praem', 'sentiamos', 'sentiamus'),
    ('praem', 'Rectos delect colludatio', 'Rectos decet collaudatio'), ('praem', 'docutrins', 'docuisti'),
    ('praem', 'descender Maria', 'descendet Maria'), ('praem', 'nuntiainte', 'nuntiante'), ('praem', 'FFamulorum', 'Famulorum'),
    ('praem', 'Dñi', 'Domini'), ('praem', 'odore delicii suavitatis', 'odorem dedisti suavitatis'), ('praem', 'Segnuntur', 'Sequuntur'),
    ('praem', 'Responsoriies', 'Responsoriis'), ('praem', 'est gracia', 'est gratia'), ('praem', 'Benedictat', 'Benedicat'),
    ('praem', 'cEcce', 'Ecce'), ('praem', 'salutation.', 'salutatio.'), ('praem', 'in eternum', 'in aeternum'),
    ('praem', 'hereditarie', 'hereditare'), ('praem', 'Excellsa', 'Excelsa'), ('praem', 'Intente astra serbiles', 'Intrent ut astra flebiles'),
    ('praem', 'plauisit', 'placuisti'), ('praem', 'Santa Dei', 'Sancta Dei'), ('praem', 'Sicut lactantium', 'Sicut laetantium'),
    ('praem', 'et frequente nobis dicitlica', 'frequentate nobis dulcia'), ('praem', 'Ajuvant', 'Adjuvent'),
    ('praem', 'omittur', 'omittitur'), ('praem', 'tempore comuni', 'tempore communi'),
]


def fix_latin(office, s):
    for o, a, b in LATIN_FIX:
        if o == office:
            s = s.replace(a, b)
    if office == 'amb':
        s = re.sub(r'(^|\n)(Psallenda|Iter|Completorium(?: I{1,2})?|Antiphona in choro|Responsorium in choro|Responsorium post hymnum)(?= [A-Z])', r'\1\2.', s)
    s = re.sub(r'(?:textcolor)?red(?=[A-Z℟℣(])', '', s)  # the .tex file's colour codes
    # a capital set apart from its word (a drop capital in the book): "B enedictus", "M agnificat", "N unc"
    s = re.sub(r'(^|\n|Ant\. )([BCDFGLMNPQSTV]) (?=[a-z]{2,})', r'\1\2', s)
    return s


def clean_en(la, en):
    """The psalm marks of Divinum Officium's English (* + † ‡ and verse numbers like (5), (4a)) where the Latin has none."""
    en = en.replace('++', '✠')  # Divinum Officium's sign of the cross
    en = en.replace('/:(genuflect):/', '(Here all kneel.)')  # and its other marks
    en = re.sub(r' [\^=] ', ' ', en)
    if re.search(r'[*†‡]', la):
        return en
    en = re.sub(r'^\* ', '', en)
    en = re.sub(r'\s*[‡†]\s*\(\d+[a-z]?\)\s*', ' ', en)
    en = re.sub(r'\s*\(\d+[a-z]?\)\s*', ' ', en)
    en = re.sub(r'\s+[*+†‡](?=\s)', '', en)
    return re.sub(r'  +', ' ', en).strip() if en.strip() else en


FORCE = {}  # Latin line -> English, put in even over a wrong match from Divinum Officium


def table():
    t = {}
    for line in open(TSV, encoding='utf-8'):
        line = line.rstrip('\n')
        if not line or line.startswith('#'):
            continue
        la, en = line.split('\t')
        if la.startswith('='):
            FORCE[norm(la[1:])] = en
        t[norm(la.lstrip('='))] = en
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
        office = f[len('parvum-'):-3]
        n = left = 0

        def walk(o):
            nonlocal n, left
            if isinstance(o, list):
                # the book's two heading lines can name the same thing: one heading
                o[:] = [x for i, x in enumerate(o) if not (i and isinstance(x, dict) and 'h' in x and isinstance(o[i - 1], dict) and o[i - 1].get('h') == x['h'])]
                for x in o:
                    walk(x)
            elif isinstance(o, dict):
                if isinstance(o.get('la'), str):
                    o['la'] = fix_latin(office, o['la'])
                if isinstance(o.get('la'), str) and o.get('nt') and not isinstance(o.get('en'), str):
                    o['en'] = o['la']  # no English yet: the Latin, line by line, to be translated below
                if isinstance(o.get('la'), str) and isinstance(o.get('en'), str):
                    o['en'] = fix_latin(office, o['en'])
                    la, en = o['la'].split('\n'), o['en'].split('\n')
                    if len(la) == len(en):
                        for i, l in enumerate(la):
                            f = FORCE.get(norm(l))
                            if f and l.strip():
                                en[i] = mark(l.strip(), f); continue
                            en[i] = clean_en(l, en[i])
                            if en[i] == l and l.strip() and not KEEP.match(l.strip()) and re.search('[a-z]{3}', l):
                                e = lookup(t, norm(l), l)
                                if e:
                                    en[i] = mark(l.strip(), e); n += 1
                                else:
                                    left += 1
                        # a doubled mark in the source's English
                        en = [re.sub(r'^Ant\. Ant\. ', 'Ant. ', e) for e in en]
                        o['en'] = '\n'.join(en)
                        if o.get('nt') and all(e != l or not re.search('[a-z]{3}', l) or KEEP.match(l.strip()) for l, e in zip(la, en)):
                            del o['nt']  # every line has its English now
                for v in o.values():
                    walk(v)
        walk(parts)
        head = head.replace('English from Divinum Officium (MIT) and Douay-Rheims; do not edit.',
                            'English from Divinum Officium (MIT) and Douay-Rheims, and our own\n// (scripts/py/parvum-en.tsv, put in by scripts/py/parvumen.py); do not edit.')
        open(p, 'w', encoding='utf-8').write(f'{head}export const PARVUM = {json.dumps(parts, ensure_ascii=False, indent=0)};\n')
        print(f'{f}: {n} lines translated, {left} left in Latin')


if __name__ == '__main__':
    main()
