"""Cut the Masses of a region of the 1927 Slavonic Missal OCR (djvu text) into parts.
Usage: python3 -I slvcut.py misal.txt START END out.json
Each Mass: {title, parts: {Introitus, Oratio, Lectio, Graduale, Evangelium, Offertorium, Secreta, Communio, Postcommunio}}
each part: {ref, text, raw}. Text is cleaned (hyphens joined, page headers dropped, scan errors fixed by word list)."""
import sys, re, json, collections, os

# The working folder with vocab.json: a count of the words of web/slavonic/*.json (Slavonic, "la" fields).
S = os.environ.get('SLV_WORK', '.') + '/'
V = collections.Counter(json.load(open(S + 'vocab.json')))
RAW = collections.Counter(re.findall(r'[^\W\d_]+', open(sys.argv[1]).read().lower()))

lines = open(sys.argv[1]).read().split('\n')[int(sys.argv[2]) - 1:int(sys.argv[3])]

# Page furniture: running heads ("Obćeje jedinogo Mučenika ... [3]"), page numbers, scan specks.
def furniture(l):
    s = l.strip()
    if not s: return True
    if re.search(r'\[\s*[0-9ijl]{1,3}\s*\]?\s*$', s) and len(s) < 90 and re.match(r'^(\[?\d+\]?\s+)?(Obć|Misi|Mis[ae]|Prazd|Za )', s): return True
    if re.match(r'^\[?\s*[0-9ijl]{1,3}\s*\]?$', s): return True
    if re.match(r'^\d+\)?$', s) or re.match(r'^[\W\d_]{1,4}$', s): return True
    if re.match(r'^\d{2,3}\s+[A-ZČĆŠŽ]', s) and len(s) < 40: return True
    if re.match(r'^(\[?\d+\]?\s+)?Obćeje\s', s) and len(s) < 80: return True
    return False

HEADS = [
    ('Introitus', r'P ?ristup'), ('Oratio', r'M ?olitva'), ('Lectio', r'[ČC]tenje(?= +(?:kn|kr|kh|Ep|[A-ZlI]))'), ('Graduale', r'Stepennaja'),
    ('Tractus', r'Tegnenje|Potez|Vl[eě]komaja'), ('Evangelium', r'Pos[lIj]?[eě]dovanje\s+sv(?:etago|\.)|\S{0,3}[sS][lI][eě]dovanje\s+sv(?:etago|\.)|Muka\s+Gospoda\s+našego'),
    ('Offertorium', r'P ?rinos'), ('Secreta', r'Taj\s?na\s?ja'), ('Communio', r'Pri[čć]e[šs][ćc]enje'),
    ('Postcommunio', r'Popri[čć]e[šs][ćc]enje|Po\s+pričešćenji'),
]
HEAD_RE = re.compile(r'^\s*(' + '|'.join(f'(?P<{k}>{p})' for k, p in HEADS) + r')(?:\b|(?<=\.))(.*)$')

# Join the region into one stream of (kind, text) with hyphenation repaired.
text = []
for l in lines:
    if furniture(l): continue
    text.append(re.sub(r'\s+', ' ', l).strip())
joined = []
text2 = []
for l in text:
    m = re.search(r'\s(Pos[lľIj]?[eě]dovanje\s+sv(?:etago|\.)|\S{0,3}[sS][lI][eě]dovanje\s+sv(?:etago|\.)|Muka\s+Gospoda\s+našego|Vl[eě]komaja\s+Ps\.|Popri[čć]e[šs][ćc]enje\s)', l)
    if m and m.start() > 0 and not HEAD_RE.match(l):
        text2 += [l[:m.start()], l[m.start():].strip()]
    else: text2.append(l)
text = text2
for l in text:
    if joined and re.search(r'[-¬]$', joined[-1]) and not HEAD_RE.match(l):
        joined[-1] = joined[-1][:-1] + l
    else:
        joined.append(l)

REF = r'((?:[1-4]\s*)?[A-ZČĆŠŽ][a-zčćšžě]{0,6}\.?\s*\d[\d\s,;\-–i]*(?:\s*i\s*\d+)?)'

def known(w):
    return V[w.lower()] >= 1 or RAW[w.lower()] >= 6

SUBS = [('ri', 'ń'), ('rii', 'nji'), ('ria', 'nja'), ('rie', 'nje'), ('riu', 'nju'), ('ri', 'nj'), ('ri', 'n'), ('rn', 'm'), ('I', 'l'),
        ('l', 'i'), ('č', 'ě'), ('š', 'ě'), ('e', 'ě'), ('ii', 'n'), ('tađ', 'tađe'), ('ć', 'ć'), ('j', 'i'), ('c', 'e'), ('o', 'e')]

def fixword(w):
    lw = w.lower()
    cap = w[:1].isupper()
    def case(x): return x[:1].upper() + x[1:] if cap else x
    # ě: prefer the proofread spelling.
    cands = []
    if V[lw] >= 1: return w
    for a, b in SUBS:
        if a in lw:
            for i in [m.start() for m in re.finditer(re.escape(a), lw)]:
                y = lw[:i] + b + lw[i + len(a):]
                if V[y] >= 2: cands.append((V[y], y))
    # two ě at once
    if not cands and 'e' in lw:
        y = lw
        for m in re.finditer('e', lw):
            z = lw[:m.start()] + 'ě' + lw[m.end():]
            if V[z] >= 2: cands.append((V[z], z))
    if cands:
        return case(max(cands)[1])
    return w

def fixtext(t):
    return re.sub(r'[^\W\d_]+', lambda m: fixword(m.group(0)), t)

def dropcap(t):
    """The first word of a block often lost its big initial (one or two letters)."""
    m = re.match(r'^\s*([^\W\d_]+)', t)
    if not m: return t
    w = m.group(1)
    lw = w.lower()
    best = None
    for pre in ['', *'abcčdegiklmnoprsštuvzž', 'bl', 'gl', 'vz', 'sv', 'pr', 'gr', 'kr', 'sl', 'bž']:
        y = pre + lw
        if pre and len(lw) <= 1 and V[y] < 20: continue
        sc = V[y] * 3 + RAW[y] / 10
        if pre == '': sc *= 1.5
        if best is None or sc > best[0]: best = (sc, y, pre)
    if best and best[2] and best[0] > 0:
        y = best[1]
        return y[:1].upper() + y[1:] + t[m.end():]
    return t

def clean(t):
    t = re.sub(r'\s+', ' ', t).strip()
    t = re.sub(r'\s+([,.:;?!])', r'\1', t)
    t = re.sub(r'[✓•*«»^]|\s-\s*$', '', t)
    return fixtext(t).strip()

masses = []
cur = None
part = None
pending_title = []
for l in joined:
    m = HEAD_RE.match(l)
    if m:
        kind = next(k for k, _ in HEADS if m.group(k))
        rest = m.group(len(HEADS) + 2) or ''
        if kind == 'Introitus' or cur is None:
            cur = {'title': ' / '.join(pending_title[-4:]), 'parts': {}, 'order': []}
            masses.append(cur)
            pending_title = []
        # Several Lectio/Gradual parts (Ember days) get numbered keys.
        key = kind
        n = 2
        while key in cur['parts']:
            key = f'{kind}{n}'; n += 1
        rm = re.match(r'^\s*(?:kn[ji]i?g\w*|kriig\w*|Epistolije|Daniela|[A-Za-zčćšžě.\s]*?)?\s*' + REF + r'\s*(.*)$', rest) if kind in ('Introitus', 'Graduale', 'Offertorium', 'Communio', 'Tractus') else None
        part = {'head': l.strip(), 'ref': '', 'raw': []}
        if rm:
            part['ref'] = rm.group(1).strip(); part['raw'].append(rm.group(2))
        else:
            part['raw'].append(rest)
        cur['parts'][key] = part
        cur['order'].append(key)
        continue
    if part is None:
        pending_title.append(l); continue
    # Capitals = new title (next Mass); keep for the title.
    if re.match(r'^[A-ZČĆŠŽĐ\s.,]{6,}$', l):
        pending_title.append(l); continue
    part['raw'].append(l)
    pending_title.append(l)

# Lesson and Gospel: the heading line ("Čtenje knig Premudrosti.") is followed by the reference.
for M in masses:
    for k, p in M['parts'].items():
        raw = p['raw']
        if k.startswith(('Lectio', 'Evangelium')):
            title = p['head']
            body = raw[1:]
            if not p['ref']:
                r = re.search(r'([1-4]?\s*[A-Z][a-zčćšž]{0,5}\.\s*\d+,\s*[\d\-–i ;,]+)\s*$', title)
                if r: p['ref'] = r.group(1).strip()
            # the reference is the first line that looks like "Ekli. 44, 25-27"
            for i, x in enumerate(body[:3] if not p['ref'] else []):
                r = re.match(r'^\s*' + REF + r'\s*$', x)
                if r:
                    p['ref'] = r.group(1).strip(); title = ' '.join([title] + body[:i]); body = body[i + 1:]; break
                r = re.search(r'([A-Z][a-zčćšž]{0,5}\.\s*\d+,\s*[\d\-–i ;,]+)\s*$', x)
                if r:
                    p['ref'] = r.group(1).strip(); title = ' '.join([title] + body[:i] + [x[:r.start()]]); body = body[i + 1:]; break
            p['title'] = clean(re.sub(r'\s*' + re.escape(p['ref']) + r'\s*$', '', title))
            p['text'] = dropcap(clean(' '.join(body)))
        else:
            p['text'] = dropcap(clean(' '.join(raw)))
        p['raw'] = ' '.join(raw)

json.dump(masses, open(sys.argv[4], 'w'), ensure_ascii=False, indent=1)
for i, M in enumerate(masses):
    print(i, M['title'][-80:], '|', ' '.join(f"{k}:{M['parts'][k]['ref']}" for k in M['order']))
