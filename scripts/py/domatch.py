"""Match Slavonic Masses (slvcut.py output) to Divinum Officium Mass files by the Bible references.
Usage: python3 -I domatch.py cut.json DIR[,DIR...]  -> prints best file per Mass."""
import sys, re, json, glob, os

def do_parts(path):
    P, cur = {}, None
    for l in open(path, encoding='utf-8').read().split('\n'):
        m = re.match(r'^\[([^\]]+)\]\s*$', l)
        if m: cur = m.group(1); P[cur] = []; continue
        if cur: P[cur].append(l)
    return {k: '\n'.join(v).strip() for k, v in P.items()}

def nums(ref):
    """(chapter, first verse) pairs in a reference."""
    ref = re.sub(r'(?<=\d)\s+(?=\d)', '', ref)  # "1 18" -> "118"
    out = set()
    for m in re.finditer(r'(\d+)\s*[,:]\s*(\d+)', ref): out.add((int(m.group(1)), int(m.group(2))))
    return out

KEYS = ['Introitus', 'Lectio', 'Graduale', 'Evangelium', 'Offertorium', 'Communio']

def load(dirs):
    files = {}
    for d in dirs:
        for f in glob.glob(os.path.join(d, '*.txt')):
            P = do_parts(f)
            if 'Introitus' not in P: continue
            refs = {}
            for k in KEYS:
                if k in P:
                    refs[k] = set().union(*[nums(x) for x in re.findall(r'^!(.*)$', P[k], re.M)] or [set()])
            files[f] = (P, refs)
    return files

if __name__ == '__main__':
    masses = json.load(open(sys.argv[1]))
    files = load(sys.argv[2].split(','))
    res = []
    for i, M in enumerate(masses):
        sc = []
        for f, (P, refs) in files.items():
            s = 0
            for k in KEYS:
                for kk, p in M['parts'].items():
                    if kk.rstrip('0123456789') == k and p['ref'] and refs.get(k) and nums(p['ref']) & refs[k]: s += 1; break
            sc.append((s, os.path.basename(f)[:-4]))
        sc.sort(reverse=True)
        res.append([i, sc[:3]])
        print(i, M['title'].split(' / ')[-1][:40], sc[:4])
