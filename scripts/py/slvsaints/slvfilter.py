"""Keep in asgz.json only parts whose Slavonic fits the Latin of Divinum Officium (word likeness, length, Bible ref)."""
import sys, json, re
sys.argv = [sys.argv[0]]; sys.path.insert(0, '/home/user/Liturgical-Calendar-/scripts/py')
import slvassign as A
S_ = '/tmp/claude-0/s/315328322623/scratchpad/slv'
asg = json.load(open(f'{S_}/asgz.json')); mp = json.load(open(f'{S_}/asgz.map.json'))
def body(sec):
    return ' '.join(l for l in sec.split('\n') if l and not l.startswith(('!', '$', '&', '@', '_', '(', '[')))
keep = drop = 0
for row in mp:
    S = A.sections('Sancti', row[2]); parts = asg[row[0]]['parts']
    for k in list(parts):
        lat = body(S.get(k, ''))
        if not lat: continue
        t = parts[k]['text']
        lk = A.likeness(lat[:400], t[:500])
        thr = 0.3 if k in ('Oratio', 'Secreta', 'Postcommunio') else 0.33
        if lk < thr and (row[2], k) not in {('02-11', 'Communio'), ('03-10', 'Graduale'), ('05-31', 'Offertorium')}:
            drop += 1; print(row[2], k, f'{lk:.2f}', '|', t[:60], '||', lat[:40]); parts.pop(k)
        else: keep += 1
    asg[row[0]]['order'] = [k for k in asg[row[0]]['order'] if k in parts]
json.dump(asg, open(f'{S_}/asgz.json', 'w'), ensure_ascii=False)
print('keep', keep, 'drop', drop)
