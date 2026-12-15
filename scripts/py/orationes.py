# The Orationes diversae of the 1962 Missal (pp. [104]-[115]) as one page of the Votive Masses menu.
# sources/orationes-diversae/la.txt: the Latin, read from archive.org's text of the 1962 Missal (missale_romanum-1962),
#   corrected by hand, with Divinum Officium's accents (hand-accented where DO lacks the word).
# sources/orationes-diversae/en.txt: the English; nine prayers from Divinum Officium (Ordo/Suffragium.txt), the rest my own.
# Lines: "# n | title", "! rubric", "= Oratio|Secreta|Postcommunio", then the prayer. Both files have the same lines.
# Run: python3 -I scripts/py/orationes.py  ->  web/votive/orationes-diversae.json
import json, html, os
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
def read(lang): return open(os.path.join(R, 'sources/orationes-diversae', lang + '.txt'), encoding='utf-8').read().strip().split('\n')
la, en = read('la'), read('en')
assert len(la) == len(en), 'la.txt and en.txt must have the same lines'
rub = lambda s: f'<span class="rubric">{html.escape(s)}</span>'
sections, cur = [], None
for a, b in zip(la, en):
    assert a[:2] == b[:2] or not (a.startswith(('#', '!', '=')) or b.startswith(('#', '!', '='))), (a, b)
    if a.startswith('# '):
        n, ta = a[2:].split(' | '); tb = b[2:].split(' | ')[1]
        cur = {'heading': {'latin': f'{n}. {ta}', 'vernacular': f'{n}. {tb}'}, 'la': [], 'en': []}; sections.append(cur)
    elif a.startswith(('! ', '= ')):
        cur['la'].append(rub(a[2:])); cur['en'].append(rub(b[2:]))
    elif a.strip():
        cur['la'].append(html.escape(a, quote=False)); cur['en'].append(html.escape(b, quote=False))
out = {'id': 'orationes', 'title': 'Orationes diversae',
       'header': {'title': 'Orationes diversae', 'rank': '', 'color': '', 'commemorations': []},
       'sections': [{'heading': s['heading'], 'latin': '<br>\n'.join(s['la']), 'vernacular': '<br>\n'.join(s['en'])} for s in sections]}
json.dump(out, open(os.path.join(R, 'web/votive/orationes-diversae.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(len(sections), 'sets,', sum(1 for l in la if l.startswith('= ')), 'prayers')
