"""Offline check: Sarum Mass readings (web/sarum/sar-*.json, Latin) against the Clementine Vulgate
(data/bibles/VulgClementine.json). Only wording the two share is compared. A difference is reported only
when the app's word is found nowhere in the Vulgate (a likely scan error) and the Vulgate has a close word
at the same place. Legitimate older readings that are real Latin words are not reported.
Usage: python3 -I -B scripts/sarum-vulgate-diff.py [N]   (prints the first N differences, default 10)"""
import json, re, sys, unicodedata, difflib, glob, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def norm(w):
    w = unicodedata.normalize('NFD', w.lower()).encode('ascii', 'ignore').decode()
    return w.replace('j', 'i').replace('v', 'u')
def toks(t):  # (normalised, original) pairs; æ/œ become ae/oe through NFD-less mapping
    t = t.replace('æ', 'ae').replace('Æ', 'Ae').replace('œ', 'oe').replace('Œ', 'Oe')
    return [(norm(m.group()), m.group()) for m in re.finditer(r"[A-Za-zÀ-ÿ0-9]+", t)]
V = json.load(open(os.path.join(ROOT, 'data/bibles/VulgClementine.json')))['books']
verses, vocab, tri = [], set(), {}
for b in V:
    for c in b['chapters']:
        for v in c['verses']:
            tk = toks(v['text']); i = len(verses); verses.append((b['name'], c['chapter'], v['verse'], tk))
            for n, _ in tk: vocab.add(n)
            ns = [n for n, _ in tk]
            for k in range(len(ns) - 2): tri.setdefault(' '.join(ns[k:k + 3]), set()).add(i)
def spell(w):
    w = w.replace('xs', 'x').replace('ae', 'e').replace('oe', 'e').replace('h', '')
    return re.sub(r'^ier', 'ier', w)
def best_span(ns):
    hits = {}
    for k in range(len(ns) - 2):
        for i in tri.get(' '.join(ns[k:k + 3]), ()): hits[i] = hits.get(i, 0) + 1
    if not hits: return None
    top = max(hits, key=hits.get)
    if hits[top] < 3: return None
    lo = hi = top
    while lo - 1 in hits and verses[lo - 1][0] == verses[top][0]: lo -= 1
    while hi + 1 in hits and verses[hi + 1][0] == verses[top][0]: hi += 1
    lo = max(lo - 1, 0); hi = min(hi + 1, len(verses) - 1)
    return lo, hi, top
out = []
files = sorted(glob.glob(os.path.join(ROOT, 'web/sarum/sar-[0-9]*.json')), key=lambda f: int(re.search(r'sar-(\d+)', f).group(1)))
DUP = {'sar-73', 'sar-81', 'sar-109', 'sar-114'}  # unlinked copies
for f in files:
    sid = os.path.basename(f)[:-5]
    if sid in DUP: continue
    for bi, blk in enumerate(json.load(open(f))):
        la = (blk.get('prayer') or {}).get('la')
        if not la or len(la) < 150: continue
        at = toks(la); ns = [n for n, _ in at]
        sp = best_span(ns)
        if not sp: continue
        vt = [x for i in range(sp[0], sp[1] + 1) for x in verses[i][3]]
        top = verses[sp[2]]
        sm = difflib.SequenceMatcher(None, ns, [n for n, _ in vt], autojunk=False)
        if sm.ratio() < 0.5: continue
        for op, a1, a2, b1, b2 in sm.get_opcodes():
            if op != 'replace' or a2 - a1 > 2 or b2 - b1 > 2: continue
            for k in range(a2 - a1):
                aw = ns[a1 + k]; bw = vt[min(b1 + k, b2 - 1)][0]
                if aw in vocab or len(aw) < 3: continue
                if spell(aw) == spell(bw): continue  # a spelling variant (exspecto/expecto, Hier-/Jer-, coelum/caelum), not an error
                if difflib.SequenceMatcher(None, aw, bw).ratio() < 0.6: continue
                ctx = ' '.join(o for _, o in at[max(0, a1 - 4):a2 + 3])
                vctx = ' '.join(o for _, o in vt[max(0, b1 - 4):b2 + 3])
                out.append((sid, bi, at[a1 + k][1], vt[min(b1 + k, b2 - 1)][1], f'{top[0]} {top[1]}:{top[2]}', ctx, vctx))
N = int(sys.argv[1]) if len(sys.argv) > 1 else 10
for o in out[:N]:
    print(f'{o[0]} block {o[1]}: "{o[2]}" -> Vulgate "{o[3]}" ({o[4]})\n   app: …{o[5]}…\n   Vulg: …{o[6]}…')
print(f'({len(out)} differences found in all; first {min(N, len(out))} shown)')
