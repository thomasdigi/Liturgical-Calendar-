"""Build Slavonic Mass JSON files from slvcut.py output and a mapping to Divinum Officium files.
Usage: python3 -I slvbuild.py cut.json map.json OUTDIR   (writes OUTDIR/<id>.json, OUTDIR/_dict.json, OUTDIR/_report.txt)
map.json: [[index, base, file, id, slavonic title, english title], ...]"""
import sys, re, json, os
sys.path.insert(0, os.path.dirname(__file__))
import dotext as D

H = json.load(open(os.path.join(os.path.dirname(__file__), 'heads.json')))
RUBRIC = H.pop('_rubric')
ORDER = ['Introitus', 'Oratio', 'Lectio', 'Graduale', 'Tractus', 'Sequentia', 'Evangelium', 'Offertorium', 'Secreta', 'Communio', 'Postcommunio', 'Super populum']
BOOKS = r'(?:Bit|Ps|Ekli|Mudr|Iv|Mat|Luk|Mk|Mar|Is|Jer|Dan|Pritč|Ish|Kor|Evr|Tim|Jak|Ap|Apok|Rim|Gal|Ef|Flp|Fil|Kol|Sol|Pet|Paralip|Prem|Pesn|Job|Tob|Jud|Est|Mal|Os|Joil|Zah|Sir|Dej|Djan|Otkr|Mih|Bar|Sof|Ezek|Jez|Abd|Nah|Hab|Ag|Zah|Car|Kralj|Mojs|Lev|Br|Čis|Zak|Jos|Sud|Rut|Ezd|Neh|Mak)'
REF = r'(?:\b[1-4]\s*)?' + BOOKS + r'\.?\s*\d[\d\s]*(?:[,:]\s*\d+)?(?:[\d\s,;\-–]|\bi\b)*'
GLORIA = '℣. Slava Otcu, i Sinu, i Duhu Svetomu. ℟. Jakože bě iskoni, i nině, i vsegda, i va věki věkov. Amen.'
CONCL = r'(Gospodem našim\.|Iže živeši\.?|Iže s toboju\.?|Těmđe Gospodem\.?|Tem(?:đ|d)e Gospodem\.?|Iže živet\.?|Hrstom Gospodem našim\.)'
RUBRICS = r'(Po Sedmodesetn\w*|Va? ?vreme ?Pashovn\w*|V Vreme Pashovn\w*|Ašće že|Ne rci|Ne glagolj|Drug[aiy] (?:Molitv|Tajn|Popričešć)\w*|Po tom,? po Črv|Na Misah|Vně šamije|[\^¶] )'

def marks(t):
    t = re.sub(r'(?:(?<=\s)|^)(?:5\^\.?|5-|jL\.?|JL\.?|j L\.?|y\.|Y\.|ỳ\.?|\^\.|Vr\.|W\.|yr\.|V\.)(?=\s|$)', '℣.', t)
    t = re.sub(r'℣\.\s*℣\.', '℣.', t)
    return t

def tidy(t):
    t = re.sub(r'\b(?:[Pp]s\.\s*)?(?:tađe|tađ|tad|tuđ|tamže)\.?\s*\d+(?:\s*[,\-–]\s*\d+)*(?:\s+i\s+\d+)*', ' ', t)
    t = re.sub(r'\b(?:Jr|Ỳ|jr)\.\s*(?=Ps|ps)', '℣. ', t)
    t = re.sub(r'\bps\.\s*\d+[\d\s,\-–]*', ' ', t)
    t = t.replace('ali el uja', 'alleluja').replace('Ali el uja', 'Alleluja')
    t = re.sub(REF, ' ', t)
    t = re.sub(r'\b(?:tađe?|tamže)\.?\s*[\d][\d\s,\-–]*(?:\bi\b\s*\d+)*', ' ', t)
    t = re.sub(r'(?<=\s)5\.(?=\s)', '℣.', t)
    t = re.sub(r'\b1\.,', 'I.,', t)
    t = re.sub(r'(?<=\s)0(?=\s+[a-zčćšž])', 'o', t)
    t = re.sub(r'\s*▼\s*', ' ', t)
    t = marks(t)
    t = re.sub(r'\bbi\.', 'bl.', t)
    t = re.sub(r'\bi\s+(?=[,.:;])', '', t)
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'\s+([,.:;?!])', r'\1', t)
    t = re.sub(r'(℣\.\s*)+$', '', t).strip()
    return t

def until_concl(t):
    m = re.search(CONCL, t)
    return t[:m.end()] if m else t

def until_rubric(t, reading=False):
    # In a lesson or gospel "Ašće že" ("but if") is ordinary text, not the start of a rubric.
    m = re.search(RUBRICS.replace('Ašće že|', '') if reading else RUBRICS, t)
    return t[:m.start()].strip() if m and m.start() > 10 else t

FIX = json.load(open(os.path.join(os.path.dirname(__file__), 'fixes.json')))
BOOKS2 = None

def fixstart(t):
    out = []
    for seg in t.split('\n'):
        s = seg.lstrip(' |]/')
        for a, b in FIX['start'].items():
            if seg.startswith(a) or s.startswith(a.lstrip(' |]/')):
                s = b + (seg if seg.startswith(a) else s)[len(a) if seg.startswith(a) else len(a.lstrip(' |]/')):]
                break
        out.append(s if s != seg.lstrip(' |]/') or seg != s else seg)
    t = '\n'.join(out)
    for a, b in FIX['any'].items(): t = t.replace(a, b)
    return t

def slv_part(kind, p, lat):
    r = slv_part0(kind, p, lat)
    if not r: return r
    whole, pieces = r
    return fixstart(whole), [fixstart(x) for x in pieces]

def slv_part0(kind, p, lat):
    if p is None: return None
    t = p['text']
    t = re.sub(r'^\s*Obćeje.*?Vl[eě]komuju\s*', '', t) if kind != 'Tractus' else t
    t = re.sub(r'^\s*' + REF + r'\s*', '', t)
    if kind == 'Introitus':
        t = until_rubric(t)
        m = re.search(r'\bPs\.', t)
        if not m: return None
        ant = tidy(t[:m.start()])
        verse = tidy(re.sub(r'\s*Slava Otcu.*$', '', t[m.start():]))
        verse = re.sub(r'^(?:tađe|tađ\.|tamže)\s*\d*\s*', '', verse).strip()
        return f'{ant} {verse} {GLORIA} {ant}', [ant, verse]
    if kind == 'Super populum':
        t = re.sub(r'^.*?Bogu\.\s*', '', t) if 'Bogu.' in t[:60] else t
        t = tidy(until_concl(t))
        body = re.sub(CONCL + r'\s*$', '', t).strip()
        return f'Pomolim se. Smerite glavi vaše Bogu. {t}', [body]
    if kind in ('Oratio', 'Secreta', 'Postcommunio'):
        t = tidy(until_concl(t))
        body = re.sub(CONCL + r'\s*$', '', t).strip()
        return t, [body]
    if kind in ('Lectio', 'Evangelium'):
        title = tidy(p.get('title', ''))
        title = re.sub(r'^Čtenje\s+kr?i[ri]g', 'Čtenje knig', title)
        title = re.sub(r'^Posledovanje', 'Poslědovanje', title)
        title = re.sub(r'Evangelija', 'Evanǵelija', title)
        body = tidy(until_rubric(t, True))
        body = re.sub(r'^\W*\w{0,3}\s*\d?\s*ono vr[eě]me', 'V ono vrěme', body)
        body = re.sub(r'^\W*\w{0,3}\s*\d?\s*oni dni', 'V oni dni', body)
        return f'{title}\n{body}', [title, body]
    if kind == 'Graduale':
        g = tidy(until_rubric(t))
        pieces = [x.strip() for x in re.split(r'℣\.', g) if x.strip()]
        return g, [g] + pieces
    if kind == 'Tractus':
        m = re.search(r'(Po Sedmodesetn\w*.*?rci:)', t)
        if not m: return None
        tr = t[m.end():]
        tr = re.sub(r'^\s*\S*\s*\S*\s*(?=' + REF + ')', '', tr)
        tr = tidy(until_rubric(tr))
        grad = tidy(until_rubric(t))
        grad = re.split(r'\s*Alleluja', grad)[0].strip()
        L = lambda x: len(re.sub(r'[^\w]', '', x))
        lt = L(lat)
        whole = f'{grad} {tr}' if abs(L(grad + tr) - lt) < abs(L(tr) - lt) else tr
        whole = re.sub(r'^[\s.,;:]+', '', whole)
        pieces = [x.strip() for x in re.split(r'℣\.', whole) if x.strip()]
        return whole, [whole] + pieces
    # Offertory, Communion
    g = tidy(until_rubric(t))
    return g, [g]

def norm(s):
    import unicodedata
    s = re.sub(r'<[^>]+>|\([^)]*\)|&[a-z]+;', ' ', s)
    s = unicodedata.normalize('NFD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    s = s.replace('æ', 'ae').replace('œ', 'oe').replace('j', 'i')
    return re.sub(r'[^a-z]', '', s)

def key(s):
    n = norm(s); return f'{len(n)}:{n[:40]}'

CONC_LAT = r'\s*(Per (?:Dóminum|eúndem)|Qui (?:tecum|vivis)|Per Christum).*$'

def lat_units(kind, lat):
    """The Latin pieces that match the Slavonic pieces of slv_part()."""
    if kind == 'Introitus':
        m = re.search(r'\s*℣\. Glória Patri', lat)
        head = lat[:m.start()] if m else lat
        # antiphon = up to the psalm verse: the Introit's first sentence group before the verse.
        return head
    return lat

SP_LAT = lambda lat: re.sub(r'^.*?Deo\.\s*', '', lat)

def build(cut, mp, out):
    os.makedirs(out, exist_ok=True)
    dic, report, menu = {}, [], []
    for idx, base, file, mid, slt, ent in mp:
        M = cut[idx]
        doc = []
        for kind in ORDER:
            lat = D.part('lat', base, file, kind)
            if lat is None: continue
            tr = {l: D.part(l, base, file, kind) for l in ('en', 'de', 'fr', 'es', 'pt')}
            if kind == 'Tractus':
                p = M['parts'].get('Graduale')
            else:
                p = M['parts'].get(kind)
            got = None
            try: got = slv_part(kind, p, lat)
            except Exception as e: report.append(f'{mid} {kind}: error {e}')
            h = dict(H[kind]); doc.append({'h': h, 'small': True})
            pr = {'la': got[0] if got else lat, 'lat': lat}
            for l, v in tr.items():
                if v and not (l != 'en' and v[:30] == lat[:30]): pr[l] = v
            if got and f'{mid} {kind}' in FIX['notread']: got = None
            if got:
                a = len(re.sub(r'[^\w]', '', got[0])); b = len(re.sub(r'[^\w]', '', re.sub(CONC_LAT, '', lat)))
                if kind == 'Super populum': b = len(re.sub(r'[^\w]', '', re.sub(CONC_LAT, '', SP_LAT(lat))))
                if kind in ('Oratio', 'Secreta', 'Postcommunio', 'Super populum'): a = len(re.sub(r'[^\w]', '', got[1][0]))
                r = a / max(b, 1)
                if not 0.6 <= r <= 1.65:
                    report.append(f'{mid} {kind}: length ratio {r:.2f}, dropped: {got[0][:60]}'); got = None
            if not got or len(got[0]) < 12:
                doc.append({'rubric': RUBRIC})
                report.append(f'{mid} {kind}: not read')
            else:
                # dict: the whole part, and its pieces matched to the Latin pieces.
                body_lat = re.sub(CONC_LAT, '', SP_LAT(lat) if kind == 'Super populum' else lat.split('\n')[-1]) if kind in ('Oratio', 'Secreta', 'Postcommunio', 'Super populum') else None
                if kind == 'Super populum': dic[key('Humiliáte cápita vestra Deo.')] = 'Smerite glavi vaše Bogu.'
                if kind in ('Oratio', 'Secreta', 'Postcommunio', 'Super populum'):
                    dic[key(body_lat)] = got[1][0]
                elif kind in ('Lectio', 'Evangelium'):
                    lt = lat.split('\n', 1)
                    if len(lt) == 2:
                        dic[key(lt[0])] = got[1][0]; dic[key(lt[1])] = got[1][1]
                elif kind == 'Introitus':
                    lt = re.split(r'\s*℣\. Glória Patri', lat)[0]
                    # antiphon / verse: the Latin verse starts after the antiphon's last sentence that precedes the psalm.
                    sl = re.split(r'(?<=[.?!])\s+(?=\(?[A-ZÁÉÍÓÚ])', lt)
                    if len(sl) >= 2:
                        dic[key(' '.join(sl[:-1]))] = got[1][0]; dic[key(sl[-1])] = got[1][1]
                    dic[key(lt)] = f'{got[1][0]} {got[1][1]}'
                    dic[key(lat)] = got[0]
                else:
                    dic[key(lat)] = got[0]
                    lp = [x.strip() for x in re.split(r'℣\.', lat) if x.strip()]
                    if len(lp) == len(got[1]) - 1:
                        for a, b in zip(lp, got[1][1:]): dic[key(a)] = b
                dic.setdefault(key(lat), got[0])
            doc.append({'prayer': pr})
        json.dump(doc, open(os.path.join(out, mid + '.json'), 'w'), ensure_ascii=False, indent=0)
        menu.append([mid, {'la': slt, 'en': ent}])
    json.dump(dic, open(os.path.join(out, '_dict.json'), 'w'), ensure_ascii=False, indent=0)
    json.dump(menu, open(os.path.join(out, '_menu.json'), 'w'), ensure_ascii=False)
    open(os.path.join(out, '_report.txt'), 'w').write('\n'.join(report))
    print(len(menu), 'masses;', len(dic), 'dict entries;', len(report), 'parts not read')

if __name__ == '__main__':
    build(json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3])
