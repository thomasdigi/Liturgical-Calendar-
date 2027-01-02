"""Cut each saint's day of the 1927 Slavonic Missal on its own (from its 'V dan' line to the next) with slvcut.py.
Usage: slvday.py days.json misal.txt OUT.json  -> {"MM-DD[t]": {"line": n, "title": ..., "parts": [[kind, text], ...]}}"""
import sys, json, subprocess, os, tempfile
days = json.load(open(sys.argv[1])); out = {}
days = [d for d in days if d[0] < 96000]
for i, (ln, m, d, t) in enumerate(days):
    end = days[i + 1][0] - 1 if i + 1 < len(days) else ln + 400
    key = f'{m:02d}-{d:02d}' + ('t' if t else '')
    while key in out: key += '+'
    tmp = tempfile.mktemp(suffix='.json', dir='/tmp/claude-0/s/315328322623/scratchpad/slv')
    subprocess.run(['python3', '-I', '-B', '/home/user/Liturgical-Calendar-/scripts/py/slvcut.py', sys.argv[2], str(ln), str(end), tmp],
                   env={**os.environ, 'SLV_WORK': '/tmp/claude-0/s/315328322623/scratchpad/slv'}, capture_output=True)
    parts = []
    try:
        for c in json.load(open(tmp)):
            for k in c['order']:
                p = c['parts'].get(k)
                if p: parts.append([k, p['text'], p.get('ref', '')])
        os.remove(tmp)
    except Exception as e:
        parts = [['ERR', str(e), '']]
    out[key] = {'line': ln, 'end': end, 'parts': parts}
json.dump(out, open(sys.argv[3], 'w'), ensure_ascii=False)
print(len(out))
