"""From bydays.json make asg.json + asg.map.json for slvbuild.py: one Mass per saint's day that has prayers of its own
in Divinum Officium and no Slavonic file yet; each prayer kept only if it fits the Latin (words and the saint's name)."""
import sys, json, re, os, glob, unicodedata
sys.argv = [sys.argv[0]]
sys.path.insert(0, '/home/user/Liturgical-Calendar-/scripts/py')
import slvassign as A
src = open('/tmp/claude-0/s/315328322623/scratchpad/slvmatch.py').read()
exec(src[src.index('def plain'):src.index('pool, prev')])
DO = '/home/user/Liturgical-Calendar-/vendor/divinum-officium/web/www/missa/Latin/Sancti'
have = {os.path.basename(f)[4:-5] for f in glob.glob('/home/user/Liturgical-Calendar-/web/slavonic/slv-*.json')}
by = json.load(open('/tmp/claude-0/s/315328322623/scratchpad/slv/bydays.json'))
EQ = {'ioa': 'iva', 'gre': 'grg', 'kir': 'kur', 'kri': 'zla', 'ign': 'ign', 'ieo': 'ier', 'ier': 'ier', 'lau': 'lav', 'ber': 'ber', 'kle': 'kli', 'ste': 'stj', 'ant': 'ant', 'bla': 'vla', 'bas': 'vas', 'bar': 'var', 'bon': 'bon', 'ven': 'ven'}
LATGEN = ('apost', 'mart', 'virg', 'confess', 'pontif', 'episc', 'doct', 'abb', 'sanct', 'beat', 'presb', 'pap', 'reg', 'eccl', 'fil', 'unig', 'christ', 'jes', 'dom', 'spirit', 'genit', 'mat', 'ang', 'deus', 'dei', 'patr', 'trin', 'sacr', 'vid', 'pœn', 'poen', 'evang')
def names2(lat):
    return {EQ.get(nrm(w), nrm(w)) for w in re.findall(r'(?<=[a-zæœáéíóú,] )[A-ZÆ][a-zæœáéíóú]+', lat) if not plain(w).lower().startswith(LATGEN) and len(w) > 3}
def snames2(slv):
    m = re.search(r'Gospodem našim|Iže s toboju|Iže živeši|Iže živet|Hrstom Gospodem', slv)
    slv = slv[:m.start()] if m else slv
    return {x for x in snames(slv) if len(x) == 3 and x not in ('pap', 'apo', 'arh', 'isp', 'muk', 'dev', 'ava', 'epi', 'nau', 'tai', 'pop', 'vsp', 'kes', 'kra')}
def first_line(sec):
    return next((l for l in sec.split('\n') if l and not l.startswith(('!', '$', '&', '@', '_', '(', '['))), '')
asg, mp, log = [], [], []
for key, v in sorted(by.items()):
    if not re.fullmatch(r'\d\d-\d\d', key) or key in have: continue
    f = f'{DO}/{key}.txt'
    if not os.path.exists(f): continue
    raw = open(f).read()
    own = [k for k in ('Oratio', 'Secreta', 'Postcommunio') if re.search(rf'^\[{k}\]', raw, re.M)]
    if not own: continue
    S = A.sections('Sancti', key)
    parts, seen = {}, set()
    for k, text, ref in v['parts']:
        b = re.sub(r'\d+$', '', k)
        if b in seen: continue
        seen.add(b); parts[b] = {'head': '', 'ref': ref, 'raw': text, 'text': text}
    ok = True; notes = []
    for k in ('Oratio', 'Secreta', 'Postcommunio'):
        if k not in parts: continue
        lat = first_line(S.get(k, ''))
        if not lat: continue
        lk = A.likeness(lat, parts[k]['text']); N = names2(lat); SN = {EQ.get(x, x) for x in snames2(parts[k]['text'])}
        lr = A.letters(parts[k]['text']) / max(A.letters(lat), 1)
        hit = any(a[:2] == b[:2] or a == b for a in N for b in SN)
        bad = lk < 0.3 or (N and SN and not hit) or not (0.6 < lr < 1.8)
        notes.append(f'{k[:4]} {lk:.2f} {sorted(N)} {sorted(SN)} {"DROP" if bad else "ok"}')
        if bad:
            parts.pop(k)
            if k == 'Oratio': ok = False
    if 'Oratio' not in parts: ok = False
    log.append(f'{key} {"USE " if ok else "skip"} ' + ' ; '.join(notes))
    if not ok: continue
    title = S.get('Officium', '').strip().split('\n')[0]
    asg.append({'title': key, 'parts': parts, 'order': list(parts)})
    mp.append([len(asg) - 1, 'Sancti', key, f'slv-{key}', '', title])
json.dump(asg, open('/tmp/claude-0/s/315328322623/scratchpad/slv/asgz.json', 'w'), ensure_ascii=False)
json.dump(mp, open('/tmp/claude-0/s/315328322623/scratchpad/slv/asgz.map.json', 'w'), ensure_ascii=False)
open('/tmp/claude-0/s/315328322623/scratchpad/slv/asgz.log', 'w').write('\n'.join(log))
print(len(asg), 'of', len(log))
