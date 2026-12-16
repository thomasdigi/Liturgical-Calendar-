"""The Commons' own parts of Terce, Sext and None (Diurnum Ambrosianum, 1882): the short reading (Epistolella), the
short responsory and the chapter. Source: scripts/ambvesp/horae-communia.src; writes web/ambrosian/hor-comm.json.

    python3 -I -B scripts/py/ambhorc.py

Source lines:  = key | pages | name   then  @tertia / @sexta / @nona, then
    E reference | Latin [|| English]        the short reading
    R responsory | verse [|| English R | English V]
    C chapter [|| English]                  (a * where the book has it)
English where none is given: Divinum Officium or Douay-Rheims (amben.py), else the Latin in grey.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
import amben

H = 'Hallelúja, hallelúja.'
KY = 'Kýrie, eléison. Kýrie, eléison. Kýrie, eléison.'
GL = '℣. Glória Patri, et Fílio, et Spirítui Sancto.'


def en(la, given=None):
    if given:
        return given
    if la.startswith('Fratres: '):
        e = amben.english(la[9:])
        return e and 'Brethren: ' + e
    return amben.english(la)


def build(src):
    out, cur, hour = {}, None, None
    for raw in open(src, encoding='utf-8'):
        l = raw.rstrip('\n')
        if not l.strip() or l.startswith('//'):
            continue
        if l.startswith('= '):
            k, p, t = [x.strip() for x in l[2:].split('|')]
            cur = out[k] = {'p': p, 't': t}
            continue
        if l.startswith('@'):
            hour = cur[l[1:].strip()] = []
            continue
        kind, body = l[0], l[2:]
        body, _, given = body.partition(' || ')
        g = [x.strip() for x in given.split(' | ')] if given else []
        if kind == 'E':
            ref, la = [x.strip() for x in body.split(' | ')]
            e = en(la, g[0] if g else None)
            b = {'la': f'{ref}\n{la}\n℟. Deo grátias.'}
            if e:
                b['en'] = f'{ref.replace(". ", " ")}\n{e}\n℟. Thanks be to God.'
        elif kind == 'R':
            r, v = [x.strip() for x in body.split(' | ')]
            er, ev = (g + [None, None])[:2] if g else (en(r), en(v))
            b = {'la': f'℟. br. {r} * {H}\n℣. {v}\n℟. {H}\n{GL}\n℟. {r} * {H}'}
            if er and ev:
                b['en'] = (f'℟. {er} * Hallelujah, hallelujah.\n℣. {ev}\n℟. Hallelujah, hallelujah.\n'
                           f'℣. Glory be to the Father, and to the Son, and to the Holy Ghost.\n℟. {er} * Hallelujah, hallelujah.')
        elif kind == 'C':
            e = en(body, g[0] if g else None)
            b = {'la': f'Cap. {body} Hallelúja.\n{KY}'}
            if e:
                b['en'] = f'Chapter. {e} Hallelujah.\nLord, have mercy. Lord, have mercy. Lord, have mercy.'
        else:
            raise ValueError(l)
        if 'en' not in b:
            b['nt'] = True
        hour.append({'prayer': b})
    return out


if __name__ == '__main__':
    amben.setup()
    data = build('scripts/ambvesp/horae-communia.src')
    json.dump(data, open('web/ambrosian/hor-comm.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for k, v in data.items():
        nt = sum(b['prayer'].get('nt', False) for h in ('tertia', 'sexta', 'nona') for b in v.get(h, []))
        print(k, 'untranslated:', nt)
