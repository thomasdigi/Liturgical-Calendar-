"""The Matins lessons and responsories of the Sarum Temporale (Advent to the Dedication), from Procter and
Wordsworth's Breviarium ad usum Sarum, fasc. I (1882; archive.org scan text, not proofread).
Reads scripts/py/sartempo-data.json (made once from the scan: lessons found by their numbers, responsories
after them). English: scripture lessons from Douay-Rheims (the Vulgate verses that match the Latin), homilies
and responsories from Divinum Officium where its Latin is the same text; the rest is Latin only for now.
Writes web/sarum/sar-mat-<season>.json (loaded when opened) and web/js/rites/sarum-tempo.js (the menu).
Usage: python3 -I -B scripts/py/sartempo.py"""
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NOTE = {'rubric': {'en': 'The lessons and responsories of Matins in the Proper of the Season, from the scan of the 1531 Breviary '
                   '(Procter and Wordsworth, fasc. I, 1882), not yet proofread: check numbers, names and gaps against the book. '
                   'Where an office shows only some lessons, the others were not found in the scan. English: Douay-Rheims for '
                   'the scripture lessons (the matching verses: check where a lesson starts or ends inside a verse), Divinum '
                   'Officium for homilies and responsories with the same Latin; the grey texts are Latin only. '
                   'The psalms and the rest of Matins: see “In Dominicis diebus ad Matutinas” and the weekdays in this menu.'}}

def main():
    data = json.load(open(f'{ROOT}/scripts/py/sartempo-data.json', encoding='utf-8'))
    menu = []
    for s in data:
        body = [NOTE]
        for o in s['offices']:
            body.append({'h': {'la': o['la'], 'en': o['en']}})
            body.extend(o['blocks'])
        pid = f"sar-mat-{s['key']}"
        with open(f'{ROOT}/web/sarum/{pid}.json', 'w', encoding='utf-8') as f:
            json.dump(body, f, ensure_ascii=False, separators=(',', ':'))
        menu.append(f"  ['{pid}', {json.dumps({'la': s['la'], 'en': s['en']}, ensure_ascii=False)}, L('{pid}')],")
    js = ('// The Matins lessons and responsories of the Sarum Proper of the Season: see scripts/py/sartempo.py.\n'
          '// Each season is in web/sarum/<id>.json and is loaded when it is opened. Generated file: do not edit by hand.\n'
          "const L = (id) => () => fetch(`sarum/${id}.json`).then((r) => r.json());\n"
          'export const SARUM_TEMPO = [\n' + '\n'.join(menu) + '\n];\n')
    open(f'{ROOT}/web/js/rites/sarum-tempo.js', 'w', encoding='utf-8').write(js)
    print(len(menu), 'seasons', sum(len(s['offices']) for s in data), 'offices')

if __name__ == '__main__':
    main()
