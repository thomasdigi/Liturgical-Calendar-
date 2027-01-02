"""Re-match the own prayers (Oratio, Secreta, Postcommunio) of a batch: usage slvmatch.py cut.json map.json asg.json
Rewrites asg.json's prayer parts by the best global match (word likeness + saint's name), in the book's order."""
import sys, json, re, unicodedata, os
sys.path.insert(0, '/home/user/Liturgical-Calendar-/scripts/py')
import slvassign as A
cut, mp, asg, am = [json.load(open(f)) for f in sys.argv[1:5]]
AI = {r[3]: r[0] for r in am}
def plain(s): return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))
COMMON = set('deus domine domini christi christum jesu jesum spiritus sancti per dominum qui quaesumus omnipotens sempiterne ecclesiam ecclesiae apostoli apostolo apostolorum martyris martyrum martyre martyribus virginis virgine virginum confessoris confessorum pontificis episcopi doctoris abbatis sanctorum sanctis sanctum beati beatae beatorum presbyteri papae regis ecclesia fili filii filium unigeniti'.split())
GEN = 'apostol apostola mučenik mučenika mučeniku mučenice mučenika děva děvi deve devi ispovědnik ispovednika ispovědnika arhijerej arhijereja episkup episkupa avat avata naučitelj naučitelja svetih svetago svetu sveti gospod gospodi bože hrst duh sin otac crkav tvojego tvojeje tvojeju svojego svojemu'.split()
def nrm(w):
    w = plain(w).lower().replace('æ', 'e').replace('œ', 'e')
    for x, y in (('ph', 'f'), ('th', 't'), ('au', 'av'), ('y', 'i'), ('j', 'i'), ('x', 'ks'), ('qu', 'kv'), ('c', 'k'), ('h', '')):
        w = w.replace(x, y)
    return w[:3]
def names(lat):
    return {nrm(w) for w in re.findall(r'(?<=[a-zæœáéíóú,] )[A-ZÆ][a-zæœáéíóú]+', lat) if plain(w).lower() not in COMMON and len(w) > 3}
def snames(slv):
    out = set()
    for m in re.finditer(r'(?:blažen\w*|svet[aeiouy]\w*|Sv\.)((?:\s+[A-ZČŠŽĆĐa-zčšžćđě]+){1,3})', slv):
        for w in m.group(1).split():
            if w[0].isupper() and plain(w).lower() not in {plain(g) for g in GEN}: out.add(nrm(w))
    return out
pool, prev = [], None
for i, c in enumerate(cut):
    for k in c['order']:
        p = c['parts'].get(k)
        if not p: continue
        r = A.role(k, p, prev); prev = (r, i)
        if r in ('Oratio', 'Secreta', 'Postcommunio'): pool.append((len(pool), r, p))
# latin of each target
targets = []
for ri, row in enumerate(mp):
    S = A.sections(row[1], row[2])
    for kind in ('Oratio', 'Secreta', 'Postcommunio'):
        sec = S.get(kind)
        if not sec: continue
        lat = next((l for l in sec.split('\n') if l and not l.startswith(('!', '$', '&', '@', '_', '(', '['))), '')
        lat = re.sub(r'^v\. ', '', lat)
        targets.append((ri, kind, lat))
pairs = []
for ti, (ri, kind, lat) in enumerate(targets):
    N = {n.replace('j','i') for n in names(lat)}
    for pi, r, p in pool:
        if r != kind: continue
        s = A.likeness(lat, p['text'])
        if s < 0.3: continue
        nm = N & snames(p['text'])
        other = snames(p['text']) - N
        s += 0.4 * len(nm)
        if other: s -= 0.5 * len(other)   # names another saint
        lr = A.letters(p['text']) / max(A.letters(lat), 1)
        if lr < 0.6 or lr > 1.8: s -= 0.3
        pairs.append((s, ti, pi))
pairs.sort(reverse=True)
tu, pu, choice = set(), set(), {}
for s, ti, pi in pairs:
    if ti in tu or pi in pu or s < 0.35: continue
    tu.add(ti); pu.add(pi); choice[ti] = (pi, s)
n_ok = 0
for ti, (ri, kind, lat) in enumerate(targets):
    row = mp[ri]
    if ti in choice:
        pi, s = choice[ti]; p = pool[pi][2]
        print(f"{row[3]:12} {kind[:4]} {s:.2f} | {p['text'][:70]} || {lat[:45]}")
        if row[3] in AI: asg[AI[row[3]]]['parts'][kind] = p; n_ok += 1
    else:
        print(f"{row[3]:12} {kind[:4]} ---- no match || {lat[:45]}")
        if row[3] in AI: asg[AI[row[3]]]['parts'].pop(kind, None)
json.dump(asg, open(sys.argv[3], 'w'), ensure_ascii=False)
print('set', n_ok)

if os.environ.get('TOP'):
    best = {}
    for s_, ti, pi in pairs: best.setdefault(ti, []).append((s_, pi))
    for ti, (ri, kind, lat) in enumerate(targets):
        if mp[ri][3].startswith('-'): continue
        print(f"\n## T{ti} {mp[ri][3]} {kind} :: {lat[:110]}")
        for s_, pi in sorted(best.get(ti, []), reverse=True)[:3]:
            print(f"   P{pi} {s_:.2f} {pool[pi][2]['text'][:120]}")
