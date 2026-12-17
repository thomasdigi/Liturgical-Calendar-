"""Clean the Ambrosian Vesperal's page text (archive.org hOCR search text) into readable Latin.

Usage: python3 -I scripts/py/ambtext.py <searchtext.gz> <pageindex.gz> <page_numbers.json> <first page> <last page>
Prints each page as plain text: chant syllables joined ("invo- cá- bit" -> "invocábit"), music garbage dropped,
and words not found in the word list marked with ⟨ ⟩ (to be checked on the page image).
"""
import gzip, json, re, sys, os, unicodedata

def bare(w):
    w = w.replace('æ', 'ae').replace('Æ', 'Ae').replace('œ', 'oe').replace('ǽ', 'ae')
    return unicodedata.normalize('NFD', w).encode('ascii', 'ignore').decode().lower().replace('j', 'i')

def words():
    """Latin word list: every word of Divinum Officium's Latin and of the Ambrosian texts already done."""
    out = set()
    roots = ['vendor/divinum-officium/web/www/horas/Latin', 'vendor/divinum-officium/web/www/missa/Latin', 'scripts/ambvesp']
    for r in roots:
        for d, _, fs in os.walk(r):
            for f in fs:
                if f.endswith('.txt'):
                    out.update(bare(w) for w in re.findall(r'[^\W\d_]+', open(os.path.join(d, f), encoding='utf-8').read()))
    return out

GARBAGE = re.compile(r'[0-9|!\[\]{}=_~<>#@$%^&\\]|^[A-Z]{2,}$|—|–')

def clean(text, vocab):
    out = []
    for line in text.split('\n'):
        toks = line.split()
        # drop music garbage: tokens with digits or symbols, or ALL-CAPS runs of 2+ letters in a line that is not a heading
        heading = line.isupper() and len(toks) < 9
        keep = [t for t in toks if heading or not GARBAGE.search(t)]
        s = ' '.join(keep)
        # join chant syllables: "invo- cá- bit" -> "invocábit"; "e-jus" -> "ejus"
        s = re.sub(r'(\w)-\s*(?=\w)', r'\1', s)
        s = re.sub(r'\s+([,.:;?!])', r'\1', s)
        if not s.strip():
            continue
        if not heading:
            s = ' '.join(t if not re.search(r'\w', t) or bare(re.sub(r'[^\w]', '', t)) in vocab or len(re.sub(r'\W', '', t)) < 2 else f'⟨{t}⟩' for t in s.split())
        out.append(s)
    return '\n'.join(out)

if __name__ == '__main__':
    st, pi, pn, a, b = sys.argv[1:6]
    text = gzip.open(st, 'rt', encoding='utf-8').read()
    ix = json.load(gzip.open(pi, 'rt'))
    leaves = {p['pageNumber']: p['leafNum'] for p in json.load(open(pn))['pages'] if p['pageNumber']}
    vocab = words()
    for page in range(int(a), int(b) + 1):
        leaf = leaves.get(str(page))
        if leaf is None:
            continue
        print(f'=== p. {page}')
        print(clean(text[ix[leaf][0]:ix[leaf][1]], vocab))
