"""The Commons' own parts of Terce, Sext and None (Diurnum Ambrosianum, 1882): the short reading (Epistolella), the
short responsory and the chapter. Source: scripts/ambvesp/horae-communia.src; writes web/ambrosian/hor-comm.json.

    python3 -I -B scripts/py/ambhorc.py

It also builds the season's own parts (scripts/ambvesp/horae-tempore.src -> web/ambrosian/hor-temp.json), where
    = key < base | pages | name       copies the hours of an earlier set and replaces only the lines given
    = key < base:litania | …           copies only the parts named (tertia, sexta, nona, litania, pr)
    F first half | second half | verse  the short responsory of the ferias (without Hallelúja); N the same without
                                        the Gloria Patri, D a chapter without "Laus tibi" and Kyrie (Good Friday)
    P -                                 no prayer of its own at this hour (where the base has one)
    @litania, then X text [|| English] / Y rubric   the Litanies after Terce (Fridays of Lent)
    P prayer, or its first words [|| English]  the hour's own prayer (English from the site's Vespers or Mass, else
                                        the English given, else grey)
A chapter that already ends in "Hallelúja." is taken as it stands; one ending "Laus tibi, Dómine." (Holy Week) has no Hallelúja.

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
    import re
    if given:
        return given
    if la.startswith('Fratres: '):
        e = amben.english(la[9:])
        e = e and 'Brethren: ' + e
    else:
        e = amben.english(la)
    return e and re.sub(r'(^|(?<=[\s:;,.]))\d+ (?=[A-Za-z])', '', e)


def norm(x):
    import unicodedata
    x = unicodedata.normalize('NFD', x.lower().replace('æ', 'ae').replace('œ', 'oe'))
    return ''.join(c for c in x if c.isalpha())


PR = None


def prayer(text, n=40):
    """The hour's own prayer: found by its opening in the site's Ambrosian texts, else the text given (grey)."""
    global PR
    if PR is None:
        import glob
        PR = []
        for f in sorted(glob.glob('web/ambrosian/*.json')):
            def walk(o):
                if isinstance(o, dict):
                    if isinstance(o.get('la'), str) and len(o['la']) > 60 and not o['la'].startswith(('℟', '℣')):
                        PR.append(o)
                    for v in o.values():
                        walk(v)
                elif isinstance(o, list):
                    for v in o:
                        walk(v)
            walk(json.load(open(f, encoding='utf-8')))
    key = norm(text)[:n]
    for o in PR:
        if norm(o['la']).startswith(key) and o.get('en'):
            return {'la': o['la'], 'en': o['en']}
    for o in PR:
        if norm(o['la']).startswith(key):
            return {'la': o['la'], 'nt': True}
    if len(text) < 60:
        raise ValueError('prayer not found: ' + text)
    return {'la': text, 'nt': True}


def build(src):
    out, cur, hour = {}, None, None
    for raw in open(src, encoding='utf-8'):
        l = raw.rstrip('\n')
        if not l.strip() or l.startswith('//'):
            continue
        if l.startswith('= '):
            k, p, t = [x.strip() for x in l[2:].split('|')]
            k, _, base = [x.strip() for x in k.partition('<')]
            cur = out[k] = {'p': p, 't': t}
            base, _, only = base.partition(':')  # "< base:litania" copies only the parts named
            keep = only.split(',') if only else ('tertia', 'sexta', 'nona', 'litania', 'pr')
            if base:
                for h in ('tertia', 'sexta', 'nona', 'litania'):
                    if h in out[base] and h in keep:
                        cur[h] = [dict(b) for b in out[base][h]]
                if 'pr' in out[base] and 'pr' in keep:
                    cur['pr'] = dict(out[base]['pr'])
            continue
        if l.startswith('@'):
            hn = l[1:].strip()
            if hn == 'litania':
                cur[hn] = []  # a set's own Litanies replace those of its base
            hour = cur.setdefault(hn, [])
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
        elif kind in 'FN':  # N: as F, without the Gloria Patri (Good Friday and Holy Saturday)
            a, r2, v = [x.strip() for x in body.split(' | ')]
            gl, egl = (f'{GL}\n', '℣. Glory be to the Father, and to the Son, and to the Holy Ghost.\n') if kind == 'F' else ('', '')
            b = {'la': f'℟. br. {a} * {r2}\n℟. {a} * {r2}\n℣. {v}\n℟. {r2}\n{gl}℟. {a} * {r2}'}
            if kind == 'F':
                b['rub'] = 'On the ferias'
            ea, er2, ev = (g + [None] * 3)[:3] if g else (en(a), en(r2), en(v))
            if ea and er2 and ev:
                b['en'] = f'℟. {ea} * {er2}\n℟. {ea} * {er2}\n℣. {ev}\n℟. {er2}\n{egl}℟. {ea} * {er2}'
            kind = 'F'
        elif kind == 'D':  # a chapter with no "Laus tibi" and no Kyrie (Good Friday and Holy Saturday)
            e = en(body, g[0] if g else None)
            b = {'la': f'Cap. {body}'}
            if e:
                b['en'] = f'Chapter. {e}'
            kind = 'C'
        elif kind == 'C':
            end, eend = (' Laus tibi, Dómine.', ' Praise be to thee, O Lord.') if body.endswith(' Laus tibi, Dómine.') \
                else (' Hallelúja.', ' Hallelujah.')
            core = body[:-len(end)] if body.endswith(end) else body
            e = en(core, g[0] if g else None)
            b = {'la': f'Cap. {core}{end}\n{KY}'}
            if e:
                b['en'] = f'Chapter. {e}{eend}\nLord, have mercy. Lord, have mercy. Lord, have mercy.'
        elif kind in 'XY':  # the Litanies: X a text (" / " for a new line) [|| English], Y a rubric (English)
            if kind == 'Y':
                hour.insert(0, {'kind': 'Y', 'rubric': body.strip()}) if hn != 'litania' else hour.append({'kind': 'Y', 'rubric': body.strip()})
            else:
                la, e = body.strip().replace(' / ', '\n'), g and ' | '.join(g).replace(' / ', '\n')
                hour.append({'kind': 'X', 'prayer': {'la': la, 'en': e} if e else {'la': la, 'nt': True}})
            continue
        elif kind == 'P' and body.strip() == '-':  # no prayer of its own at this hour (one copied from the base)
            cur.get('pr', {}).pop(hn, None)
            continue
        elif kind == 'P':
            pr = prayer(body.strip(), 80 if g else 40)  # with English given, match more of the text
            if pr.get('nt') and g:  # English given in the source: my own translation
                pr = {'la': pr['la'], 'en': g[0]}
            cur.setdefault('pr', {})[hn] = pr
            continue
        else:
            raise ValueError(l)
        if 'en' not in b:
            b['nt'] = True
        rub = b.pop('rub', None)
        new = {'kind': kind, 'prayer': b}
        if rub:
            new['rub'] = rub
        for i, x in enumerate(hour):
            if x['kind'] == kind:
                hour[i] = new
                break
        else:
            hour.append(new)
    for v in out.values():
        if 'litania' in v:
            v['litania'] = [{'rubric': {'en': x['rubric']}} if x['kind'] == 'Y' else {'prayer': x['prayer']} for x in v['litania']]
        for h in ('tertia', 'sexta', 'nona'):
            if h in v and not v[h]:
                del v[h]  # an hour with only its own prayer
            if h in v:
                blocks = []
                for x in v[h]:
                    if x['kind'] == 'Y':
                        blocks.append({'rubric': {'en': x['rubric']}})
                        continue
                    if x.get('rub') and any(y['kind'] == 'R' for y in v[h]):
                        blocks.append({'rubric': {'en': x['rub'] + ':'}})
                    blocks.append({'prayer': x['prayer']})
                v[h] = blocks
    return out


if __name__ == '__main__':
    amben.setup()
    for src, dst in (('communia', 'comm'), ('tempore', 'temp')):
      data = build(f'scripts/ambvesp/horae-{src}.src')
      json.dump(amben.fill_own(data), open(f'web/ambrosian/hor-{dst}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
      for k, v in data.items():
        nt = sum(b.get('prayer', {}).get('nt', False) for h in ('tertia', 'sexta', 'nona', 'litania') for b in v.get(h, []))
        print(dst, k, 'untranslated:', nt)
