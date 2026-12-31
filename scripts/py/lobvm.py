"""The Little Offices of Our Lady from "A Big Book of Little Offices" (lobvm.com, the .tex file), in the app's format.

Usage: python3 -I scripts/py/lobvm.py BigBookOfLittleOffices.tex
Writes web/js/rites/parvum-<id>.js, one per Office: export const PARVUM = [[hour id, {la, en}, blocks], ...].

Only the Latin is taken from the book (its texts are from old printed books: the Dominican Libellus Precum of 1952,
the Ambrosian Breviary of 1957, the Cistercian Breviary of 1771, a Sarum book of the 15th century). The book's own
English (translations and rubrics) is not used. The English is matched line by line from Divinum Officium
(MIT licence) and the Douay-Rheims Bible (scripts/py/doindex.py); where nothing matches, the Latin stands in the
English column. The headings and instructions are translated here (RUBRICS below, my own wording).
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from doindex import cached, lookup, bible, plain

# id, title, first and last line of the Office in the .tex (1-based, inclusive), the hours' order
OFFICES = [
    ('op', 'Dominican (Libellus Precum, 1952)', 15847, 16851),
    ('amb', 'Ambrosian (Breviarium Ambrosianum, 1957)', 9408, 10661),
    ('cist', 'Cistercian (Breviarium Cisterciense, 1771)', 13937, 14996),
    ('sarum', 'Sarum (15th century)', 19515, 20376),
    ('carm', 'Carmelite (1939)', 10667, 12186),
    ('cart', 'Carthusian', 12187, 13927),
    ('lyon', 'Lyon (Breviarium Lugdunense, 1775)', 15000, 15829),
    ('mon', 'Monastic (Breviarium Monasticum, 1930)', 18007, 19514),
    ('praem', 'Premonstratensian (Breviarium Praemonstratense, 1710)', 20377, 21537),
]
HOURS = [
    ('matins', 'Ad Matutinum', 'Matins', ('Ad Matutinum', 'Ad Vigilias', 'Matins', 'At Matins', 'Ad Officium Noc.', 'Ad Nocturnum')),
    ('lauds', 'Ad Laudes', 'Lauds', ('Ad Laudes', 'Lauds')),
    ('prime', 'Ad Primam', 'Prime', ('Ad Primam', 'Prime')),
    ('terce', 'Ad Tertiam', 'Terce', ('Ad Tertiam', 'Terce', 'Ad Teriam')),
    ('sext', 'Ad Sextam', 'Sext', ('Ad Sextam', 'Sext')),
    ('none', 'Ad Nonam', 'None', ('Ad Nonam', 'None')),
    ('vespers', 'Ad Vesperas', 'Vespers', ('Ad Vesperas', 'Vespers')),
    ('compline', 'Ad Completorium', 'Compline', ('Ad Completorium', 'Compline')),
]

# Headings and instructions: Latin (or the book's English label) -> [Latin shown, English]. My own wording.
LABELS = [
    (r'Antiphona:?|Ant\.', 'Ant.', 'Ant.'),
    (r'Hymnus\.?|Hymn\.?|Hymn', 'Hymnus', 'Hymn'),
    (r'Hymnus Ambrosianus', 'Hymnus Ambrosianus', 'Ambrosian Hymn'),
    (r'Hymnus Te Deum|Te Deum', 'Hymnus Te Deum', 'Hymn Te Deum'),
    (r'Hymn\. S\. Ambrosii et S\. Augustini\.', 'Hymnus SS. Ambrosii et Augustini', 'Hymn of St Ambrose and St Augustine'),
    (r'Psalmus (\d+)(.*)|Psalm (\d+)(.*)', None, None),
    (r'Oratio\.?', 'Oratio', 'Prayer'),
    (r'Oratio (I+)', 'Oratio \\1', 'Prayer \\1'),
    (r'Oratio Secreta', 'Oratio secreta', 'Secret prayer'),
    (r'Capitulum\.?', 'Capitulum', 'Chapter'),
    (r'Capitulum \(Eccli\. 24\)|Capitulum - Eccli\. 24\.|Little Chapter - Eccli\. 24', 'Capitulum (Eccli. 24)', 'Chapter (Ecclus. 24)'),
    (r'Epistolella\.? (.*)', 'Epistolella \\1', 'Little Epistle (\\1)'),
    (r'Responsorium breve:?', 'Responsorium breve', 'Short Responsory'),
    (r'Responsorium\.?|Responsum', 'Responsorium', 'Responsory'),
    (r'Responsorium post hymnum:', 'Responsorium post hymnum', 'Responsory after the hymn'),
    (r'Responsorium in Choro:', 'Responsorium in choro', 'Responsory in choir'),
    (r'Versus', 'Versus', 'Versicle'),
    (r'Invitatorium|Invitatory', 'Invitatorium', 'Invitatory'),
    (r'Lectio ([IVXivx]+)(.*)', 'Lectio \\1\\2', 'Lesson \\1\\2'),
    (r'Lectiones', 'Lectiones', 'Lessons'),
    (r'Lectio Brevis - (.*)', 'Lectio brevis (\\1)', 'Short Lesson (\\1)'),
    (r'Benedictio\.?', 'Benedictio', 'Blessing'),
    (r'Benedictiones et lectiones, ut infra\.', 'Benedictiones et lectiones, ut infra.', 'The blessings and lessons, as below.'),
    (r'Canticum', 'Canticum', 'Canticle'),
    (r'Canticum Zachariae.*', 'Canticum Zachariae (Luc. 1)', 'Canticle of Zachary (Luke 1)'),
    (r'Canticum \(Lc 1:68--79\).*', 'Canticum Zachariae (Luc. 1)', 'Canticle of Zachary (Luke 1)'),
    (r'Canticum B\. Mariae \(Luc\. 1\)', 'Canticum B. Mariae (Luc. 1)', 'Canticle of Our Lady (Luke 1)'),
    (r'Canticum Simeonis \(Luc\. 2\)', 'Canticum Simeonis (Luc. 2)', 'Canticle of Simeon (Luke 2)'),
    (r'Canticum trium Puerorum \(Dan\. 3\)|Canticum Danielis', 'Canticum trium Puerorum (Dan. 3)', 'Canticle of the Three Children (Dan. 3)'),
    (r'Ex eodem Cantico', 'Ex eodem Cantico', 'From the same Canticle'),
    (r'Ad Magnif\. Ant\.', 'Ad Magnif. Ant.', 'Ant. at the Magnificat'),
    (r'Ad Bened\. Ant\.', 'Ad Bened. Ant.', 'Ant. at the Benedictus'),
    (r'Psall\.', 'Psallenda', 'Psallenda'),
    (r'Compl\.', 'Completorium', 'Completorium'),
    (r'Lucernarium', 'Lucernarium', 'Lucernarium'),
    (r'Psalmus Directus', 'Psalmus directus', 'Direct Psalm'),
    (r'Psalmi Laudativi', 'Psalmi laudativi', 'Psalms of praise'),
    (r'\(vel:\)', '(vel:)', '(or:)'),
    (r'duodecies\.', 'duodecies.', 'twelve times.'),
    (r'dicuntur Psalmi sequentes', 'dicuntur Psalmi sequentes', 'the following Psalms are said'),
    (r'dicuntur Cantica sequentia', 'dicuntur Cantica sequentia', 'the following Canticles are said'),
    (r'In diebus officii solemni', 'In diebus officii solemni', 'On days of solemn office'),
    (r'In diebus officii non solemni et feriali', 'In diebus officii non solemni et feriali', 'On days of non-solemn and ferial office'),
    (r'Diebus Dominicis', 'Diebus Dominicis', 'On Sundays'),
    (r'Feria (I+V?|IV) et (.*)', 'Feria \\1 et \\2', None),
    (r'In Quadragesima \(omittitur Feria VI in Parasceve\)', 'In Quadragesima (omittitur Feria VI in Parasceve)', 'In Lent (left out on Good Friday)'),
    (r'In Nativitate BVM usque ad Nativ Domini exclusive', 'A Nativitate B. M. V. usque ad Nativitatem Domini exclusive', 'From the Nativity of Our Lady until Christmas, not including it'),
    (r'Hic autem hymnus dicitur Domin\. Diebus, et cujusumque Sancti Festis\.', 'Hic autem hymnus dicitur Dominicis diebus, et cujuscumque Sancti festis.', 'This hymn is said on Sundays and on the feasts of any Saint.'),
    (r'Laudes, si non separantur a Matutino.*', None, 'If Lauds are not separated from Matins, they begin at the antiphon of the Benedictus; otherwise at the verse Deus in adjutorium.'),
    (r'Introduction', 'Initium', 'Beginning'),
    (r'As at Lauds', 'Ut in Laudibus', 'As at Lauds'),
    (r'The Hail Mary is prayed silently\.', 'Ave Maria secreto', 'The Ave Maria in silence.'),
    (r'All trace the sign of the cross on their lips\.', 'Signum crucis super os', 'The sign of the cross on the lips.'),
    (r'\(outside lent:\)', '(extra Quadragesimam:)', '(outside Lent:)'),
    (r'\(from Septuagesima to Holy Saturday:\)', '(a Septuagesima usque ad Sabbatum sanctum:)', '(from Septuagesima to Holy Saturday:)'),
    (r'In the first \\Vbar, the sign of the cross.*', 'In primo ℣. signum crucis fit pollice super cor.', 'At the first ℣. the sign of the cross is made with the thumb over the heart.'),
    (r'Feria (?:vero )?secunda, quarta et sexta,? dicuntur sequentes(?: Psalm\.)?', None, 'On Monday, Wednesday and Friday the following are said'),
    (r'Feria tertia, quinta et Sabbato, dicuntur sequentes', None, 'On Tuesday, Thursday and Saturday the following are said'),
    (r'Diebus Dominicis dicuntur sequentes', None, 'On Sundays the following are said'),
    (r'Diebus Dominicis, Feria tertia, quinta et Sabbato, dicuntur tres sequentes Psalmi\.', None, 'On Sundays, Tuesdays, Thursdays and Saturdays the three following Psalms are said.'),
    (r'Sic finiuntur omnes Horae Officii parvi beatae Mariae\.', None, 'So end all the Hours of the Little Office of Our Lady.'),
    (r'Immediate fit commemoratio sequens.*', None, 'The following commemoration is made at once; it is left out only on All Saints and through its octave.'),
    (r'Et postea fit commemoratio de Sanctis, et ut in Laudibus\.', None, 'And afterwards the commemoration of the Saints is made, as at Lauds.'),
    (r'Tempore Paschali:?', 'Tempore Paschali:', 'In Eastertide:'),
    (r'Per totum Adventum:', 'Per totum Adventum:', 'Through all of Advent:'),
    (r'A? ?Nativitate Domini usque ad Purificationem inclusive:', 'A Nativitate Domini usque ad Purificationem inclusive:', 'From Christmas to the Purification, inclusive:'),
    (r'Memoria de Pace|De Pace', None, 'Commemoration for peace'),
    (r'Memoria SS\. Ordinis', None, 'Commemoration of the Saints of the Order'),
    (r'Memoria Omnium Sanctorum|De Omnibus Sanctis', None, 'Commemoration of All Saints'),
    (r'Memoria B\. P\. N\. Dominici', None, 'Commemoration of our Blessed Father Dominic'),
    (r'Haec Oratio dicitur ad Tertiam, et ad Vesperas eo tempore\.', None, 'This prayer is said at Terce, and at Vespers in that season.'),
    (r'Salve Regina', None, 'Salve Regina'),
    (r'O Lumen', None, 'O Lumen'),
    (r'Pater et Credo\.', None, 'Pater noster and Credo.'),
    (r'Fine', 'Finis', 'End'),
    (r'Ante Laudes', None, 'Before Lauds'),
    (r'Hymnus Te Deum, dicitur semper.*', None, 'The hymn Te Deum is said whenever it is said at the other Matins; otherwise the last responsory is repeated, up to the ℣., when it is repeated at the other Matins.'),
    (r'Hic non dicitur Gloria Patri neque Amen\.', None, 'Here Gloria Patri and Amen are not said.'),
    (r'A Septuagesima vero usque ad Pascha dicitur:(.*)', None, 'From Septuagesima to Easter is said instead:\\1'),
    (r'Suffragia', None, 'Suffrages'),
    (r'A Dominica I post Pentecosten usque ad Nativitatem B\.M\.V\. exclusive\.', None, 'From the first Sunday after Pentecost until the Nativity of Our Lady, not including it.'),
    (r'A Nativitate Domini usque ad Quadragesimam exclus\.', None, 'From Christmas until Lent, not including it.'),
    (r'A Pascha Resurr\. usque ad Pentecost\. inclusive\.', None, 'From Easter to Pentecost, inclusive.'),
    (r'Canticum \(Lc 1:68–79\) Benedictus', 'Canticum Zachariae (Luc. 1)', 'Canticle of Zachary (Luke 1)'),
    (r'Antiphona: (.*)', 'Ant. \\1', None),
    (r'Antiphona in Choro:', 'Antiphona in choro', 'Antiphon in choir'),
    (r'Antiphonae Finales B\. V\. M\.', 'Antiphonae finales B. V. M.', 'The final antiphons of Our Lady'),
    (r'Canticum:? Dan\. 3\.?|Canticum [Tt]rium [Pp]uerorum\.?( Dan\. 3\.)?', 'Canticum trium Puerorum (Dan. 3)', 'Canticle of the Three Children (Dan. 3)'),
    (r'Canticum Annae 1 Reg\. 2', 'Canticum Annae (1 Reg. 2)', 'Canticle of Anna (1 Kings 2)'),
    (r'Canticum B\. Mariae Virg\. Luc\. 1|Canticle of the Blessed Virgin Mary - Lk 1', 'Canticum B. Mariae (Luc. 1)', 'Canticle of Our Lady (Luke 1)'),
    (r'Canticle of the Zachary - Lk 1', 'Canticum Zachariae (Luc. 1)', 'Canticle of Zachary (Luke 1)'),
    (r'Benedictiones et lectiones, ut infra', 'Benedictiones et lectiones, ut infra.', 'The blessings and lessons, as below.'),
    (r'Absoluto Matutino, si non dicuntur statim Laudes, ita concludendum erit:', None, 'When Matins are finished, if Lauds are not said at once, they end thus:'),
    (r'\(℣\. Alta voce\)', '(℣. alta voce)', '(℣. aloud)'),
    (r'Compl\. II', 'Completorium II', 'Completorium II'),
    (r'\(genuflectitur\)', '(genuflectitur)', '(all kneel)'),
    (r'The Blessing', 'Benedictio', 'Blessing'),
    (r'\(Outside Lent:\)', '(extra Quadragesimam:)', '(outside Lent:)'),
    (r'Capitulum - Eccli\. 24', 'Capitulum (Eccli. 24)', 'Chapter (Ecclus. 24)'),
    (r'Collect', 'Oratio', 'Prayer'),
    (r'Commemoration of the Saints', 'Commemoratio de Sanctis', 'Commemoration of the Saints'),
    (r'Diebus Dominicis dicuntur sequentes\.', None, 'On Sundays the following are said.'),
    (r'In the first ℣, the sign of the cross.*', 'In primo ℣. signum crucis fit pollice super cor.', 'At the first ℣. the sign of the cross is made with the thumb over the heart.'),
    (r'Incipit officium beate Marie virginis.*', None, 'Here begins the Office of Blessed Mary the Virgin, after the use and custom of Sarum.'),
    (r'De Sanct[oa] (.*)', None, 'Of St \\1'),
    (r'De Sanctis Martyribus', None, 'Of the holy Martyrs'),
    (r'De Sancta Trinitate', None, 'Of the Holy Trinity'),
    (r'De Sancta Cruce', None, 'Of the Holy Cross'),
    (r'De Sancto Spiritu', None, 'Of the Holy Ghost'),
    (r'De Omnibus (\w+)', None, 'Of all \\1'),
]
# The seasons of the Carmelite Little Office: heading -> (prefix of the Hours' ids, Latin, English, rule when the season has no Hours).
SEASONS = {
    'I - Per Annum': ('', 'Per Annum', 'Through the year', None),
    'II - In Adventu': ('adv-', 'In Adventu', 'In Advent', None),
    'III - Post Nativitatem': ('nat-', 'Post Nativitatem', 'After Christmas', None),
    'IV - Temporare Paschali': ('pasc-', 'Tempore Paschali', 'In Eastertide',
        ('Omnia dicuntur ut supra Per Annum, et quae pro Tempore Paschali notantur.', 'All is said as through the year, with what is marked for Eastertide.')),
}
WORDS = {'Apostolis': 'Apostles', 'Virginibus': 'Virgins', 'Confessoribus': 'Confessors', 'II': 'Tuesday', 'III': 'Tuesday',
         'IV': 'Wednesday', 'V': 'Thursday', 'Sabbato': 'Saturday'}
UNKNOWN = []


def label(t):
    """A red heading or instruction: (Latin, English)."""
    t = t.strip()
    m = re.fullmatch(r'Psalmus (\d+)(.*)|Psalm (\d+)(.*)', t)
    if m:
        n, rest = m.group(1) or m.group(3), (m.group(2) or m.group(4) or '').strip()
        return f'Psalmus {n} {rest}'.strip(), f'Psalm {n} {rest}'.strip()
    for pat, la, en in sorted(LABELS, key=lambda x: -len(x[0])):
        m = re.fullmatch(pat, t)
        if not m or pat.startswith('Psalmus (\\d'):
            continue
        if pat.startswith('Feria (I'):
            return t, 'On ' + ' and '.join(WORDS.get(x, x) + ('s' if x != 'Sabbato' else 's') for x in [m.group(1), m.group(2)])
        la2 = m.expand(la) if la else t
        en2 = m.expand(en) if en else t
        if pat.startswith('De Omnibus'):
            en2 = 'Of all ' + WORDS.get(m.group(1), m.group(1))
        return la2, en2
    UNKNOWN.append(t)
    return t, t


# The labels of the Offices added later, from scripts/py/lobvm-labels.tsv (exact text).
EXTRA = {}
for _l in open(os.path.join(os.path.dirname(__file__), 'lobvm-labels.tsv'), encoding='utf-8'):
    if _l.startswith('#') or not _l.strip():
        continue
    _t, _la, _en = _l.rstrip('\n').split('\t')
    EXTRA[_t] = (_la or _t, _en)
_label = label
def label(t):
    t = t.strip()
    return EXTRA[t] if t in EXTRA else _label(t)


def tex(s):
    """LaTeX inline markup -> plain text (℣ ℟ ✠ kept)."""
    s = s.replace('{\\symbolfont {\\symbolfont ✠}}', '✠').replace('{\\symbolfont ✠}', '✠')
    s = s.replace('\\Vbar', '℣').replace('\\Rbar', '℟').replace('--', '–').replace('~', ' ')
    s = re.sub(r'\\textcolor\{red\}\{\\textit\{([^{}]*)\}\}', lambda m: '\u0002' + m.group(1) + '\u0003', s)
    s = re.sub(r'\\textit\{\\textcolor\{red\}\{([^{}]*)\}\}', lambda m: '\u0002' + m.group(1) + '\u0003', s)
    s = re.sub(r'\\textcolor\{red\}\{([^{}]*)\}', lambda m: m.group(1), s)
    for _ in range(3):
        s = re.sub(r'\\(?:textit|textbf|emph|textsc|small)\{([^{}]*)\}', r'\1', s)
    s = re.sub(r'\\\\\s*$', '', s.strip())
    s = s.replace('\\\\', ' ').replace('\\&', '&').replace('\\ ', ' ')
    s = re.sub(r'\\[a-zA-Z]+\*?(\[[^\]]*\])?', '', s).replace('{', '').replace('}', '')
    return re.sub(r'\s+', ' ', s).strip()


SKIP = re.compile(r'^\\(begin|end|markright|fancyhead|setlength|colseprulecolor|newpage|columnbreak|vspace|addcontentsline|section|thispagestyle|clearpage|noindent|hfill|centering)')
IDX = BIB = None


# Short formulas, my own English (the usual wording of the Douay-Rheims era).
SHORT = {'gloriapatri': 'Glory be to the Father.', 'sicuterat': 'As it was.', 'amen': 'Amen.', 'etnenos': 'And lead us not.',
         'iubedomnebenedicere': 'Pray, sir, a blessing.', 'iubedominebenedicere': 'Pray, Lord, a blessing.',
         'tuautemdominemisererenostri': 'But thou, O Lord, have mercy on us.', 'alleluia': 'Alleluia.',
         'kirieeleison': 'Lord, have mercy.', 'christeeleison': 'Christ, have mercy.', 'paternoster': 'Our Father.',
         'avemaria': 'Hail Mary.', 'credo': 'I believe.', 'benedicamusdomino': 'Let us bless the Lord.',
         'deogratias': 'Thanks be to God.', 'oremus': 'Let us pray.', 'dominusvobiscum': 'The Lord be with you.',
         'etcumspiritutuo': 'And with thy spirit.', 'benedictusesdeus': 'Blessed art thou, O God.'}
FUZ = None


def fuzzy(k):
    """A key of the index close to k: the same beginning and end, about the same length (old spellings, u for v)."""
    global FUZ
    if FUZ is None:
        FUZ = {}
        for key in IDX:
            if not key.startswith('>') and len(key) >= 16:
                FUZ.setdefault(key.replace('v', 'u')[:12], []).append(key)
    best = None
    for key in FUZ.get(k.replace('v', 'u')[:12], []):
        if abs(len(key) - len(k)) <= max(3, len(k) // 8) and key.replace('v', 'u')[-6:] == k.replace('v', 'u')[-6:]:
            if best is None or abs(len(key) - len(k)) < abs(len(best) - len(k)):
                best = key
    return IDX[best] if best else None


def find(txt):
    v = lookup(IDX, txt)
    k = plain(txt)
    if v is None:
        v = BIB.get(k) or (len(k) >= 50 and BIB.get('>' + k[:40])) or None
    if v is None:
        v = SHORT.get(k.rstrip('.'))
    if v is None and len(k) >= 16:
        v = fuzzy(k)
    return v


def english(la):
    """A Latin line's English: Divinum Officium, then Douay-Rheims; None when nothing matches."""
    mlead = re.match(r'(℣\.|℟\. br\.|℟\.|Ant\.)\s*', la)
    lead = mlead.group(1) if mlead else ''   # (taken before the ✠ is removed, so its length does not cut a letter)
    body = re.sub(r'\s+', ' ', la[mlead.end() if mlead else 0:].replace('✠', '')).strip()
    tail = ''
    m = re.match(r'(.*?)\s*(\((?:vel|extra|a Septuag|Outside|Tempore)[^)]*\).*)$', body)
    if m:   # "... Amen. (vel:) Laus tibi ...": the first part only, the choice after it in Latin
        body, tail = m.group(1), ' ' + m.group(2)
    cands = [body, body.rstrip('*').strip()]
    al = re.sub(r'[,.]?\s*Alleluia\.?$', '', body)
    if al != body:
        cands.append(al)
    for txt in cands:
        v = find(txt)
        if v:
            v = re.sub(r'^[VR]\.\s*', '', v)
            if txt is al and txt != body and 'alleluia' not in v.lower():
                v = v.rstrip('.') + ', alleluia.'
            return (lead + ' ' if lead else '') + v + tail
    return None


def convert(lines):
    parts, cur, para, stats = [], None, [], [0, 0, []]
    prefix = ''

    def flush():
        nonlocal para
        if para and cur is not None:
            para = [re.sub(r'\s*\\+$', '', l).replace('cae1o', 'caelo') for l in para]   # TeX line ends; a scan slip
            la, en = [], []
            got = [english(l) for l in para]
            for i in range(len(para) - 1):
                if got[i] is None and got[i + 1] is None:
                    v = find(para[i] + ' ' + para[i + 1])
                    if v:   # the verse in two lines: its English at the first, the second line left blank
                        got[i], got[i + 1] = v, ''
            for l, v in zip(para, got):
                stats[1] += 1
                if v is None:
                    stats[2].append(l); v = l
                else:
                    stats[0] += 1
                la.append(l); en.append(v)
            if all(v is None for v in got):   # nothing matched: the Latin alone, shown in grey as untranslated
                cur[2].append({'prayer': {'la': '\n'.join(la), 'nt': True}})
            else:
                cur[2].append({'prayer': {'la': '\n'.join(la), 'en': '\n'.join(en)}})
        para = []

    for raw in lines:
        s = raw.strip()
        if not s or s == '\\\\':
            flush(); continue
        if SKIP.match(s) or s.startswith('%'):
            m = re.search(r'\\textbf\{([^}\\]*)\}', s)
            if not m:
                continue
        m = re.fullmatch(r'\\textbf\{([^}\\]*)\}(\\\\)?', s)
        if m:   # an Hour begins
            name = m.group(1).strip()
            season = SEASONS.get(name)
            if season:   # the Carmelite book gives the Office for each season: a group in the Part menu
                flush()
                prefix = season[0]
                parts.append(['§', {'la': season[1], 'en': season[2]}])
                if season[3]:   # a season with no Hours of its own: only its rule
                    cur = None
                    parts.append([prefix + 'rule', {'la': season[1], 'en': season[2]}, [{'rubric': {'la': season[3][0], 'en': season[3][1]}}]])
                continue
            hour = next((h for h in HOURS if name in h[3]), None)
            if hour:
                flush()
                if parts and parts[-1][0] == prefix + hour[0]:   # the Ambrosian book heads None "Ad Sextam" a second time
                    hour = HOURS[[h[0] for h in HOURS].index(hour[0]) + 1]
                cur = [prefix + hour[0], {'la': hour[1], 'en': hour[2]}, []]
                parts.append(cur)
            continue
        if cur is None:
            continue
        t = tex(s)
        if not t:
            continue
        whole = re.fullmatch('\u0002([^\u0002\u0003]*)\u0003', t)
        if whole:   # a red line alone: a heading (short) or an instruction
            flush()
            la, en = label(whole.group(1))
            if la.startswith('Ant. '):   # "Antiphona: ..." in red: the antiphon itself
                para.append(la); continue
            if len(la) <= 40 and not la.endswith(('.', ':')) or la in ('Ant.',):
                if la == 'Ant.':
                    para.append('Ant.')   # the antiphon follows on the next line
                    continue
                cur[2].append({'h': {'la': la, 'en': en}})
            else:
                cur[2].append({'rubric': {'la': la, 'en': en}})
            continue
        # inline red words: translated where known, kept as they are otherwise
        t = re.sub('\u0002([^\u0002\u0003]*)\u0003', lambda m: label(m.group(1))[0], t)
        if para and para[-1] == 'Ant.':
            para[-1] = 'Ant. ' + t
        else:
            para.append(t)
    flush()
    return parts, stats


def main():
    global IDX, BIB
    src = open(sys.argv[1], encoding='utf-8').read().split('\n')
    IDX, BIB = cached('English'), bible('DRC')
    for oid, title, a, b in OFFICES:
        UNKNOWN.clear()
        parts, st = convert(src[a - 1:b])
        out = (f'// Generated by scripts/py/lobvm.py from "A Big Book of Little Offices" (lobvm.com): the Little Office of\n'
               f'// Our Lady, {title}. Latin from the book; English from Divinum Officium (MIT) and Douay-Rheims; do not edit.\n'
               f'export const PARVUM = {json.dumps(parts, ensure_ascii=False, indent=0)};\n')
        open(f'web/js/rites/parvum-{oid}.js', 'w', encoding='utf-8').write(out)
        print(f'{oid}: hours {[p[0] for p in parts]}; English {st[0]}/{st[1]} lines ({100 * st[0] // max(st[1], 1)}%); '
              f'unknown labels {len(UNKNOWN)}: {UNKNOWN[:12]}')


if __name__ == '__main__':
    main()
    import parvumen  # our own English for the lines still in Latin
    parvumen.main()
