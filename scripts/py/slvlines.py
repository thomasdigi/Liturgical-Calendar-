"""Usage: python3 -I -B scripts/py/slvlines.py
Dictionary entries for each line of the Graduals, Tracts and Sequences in web/slavonic/slv-*.json: the page matches
line by line, the files hold the whole chant. Pieces are cut at the verse marks (℣.) and at 'Alleluja, alleluja.';
only chants whose Latin and Slavonic give the same number of pieces are used. Adds, never overwrites."""
import json,glob,re,sys
sys.path.insert(0,__import__('os').path.dirname(__file__)); import slvbuild as B
W=__import__('os').path.join(__import__('os').path.dirname(__file__),'../../web/slavonic')
AL_L=re.compile(r'(Allel[uú][ij]a,\s*allel[uú][ij]a)[.,]?',re.I); AL_S=re.compile(r'(Alleluja,\s*alleluja)[.,]?',re.I)
REFJ=re.compile(r'\s(?:tuđe|tađe|tađ\.|tamže|[A-Z][a-z]{0,4}\.)?\s*\d+\s*(?:,\s*\d+(?:\s*(?:i|-)\s*\d+)*)?\s+(?=[A-ZČŠŽĆĐ])')
def pieces(t,al,slv=False):
  if slv: t=REFJ.sub(' ℣. ',' '+t)
  t=al.sub(r'℣. \1. ℣. ',t)
  t=re.sub(r'(Allel[uú][ij]a)\.?\s+(?=[A-ZÁÉÍÓÚČŠŽ])',r'\1. ℣. ',t)
  return [x.strip() for x in t.split('℣.') if re.sub(r'\W','',x)]
BR=re.compile(r'(?<=[.:;?!])\s+(?=[A-ZČŠŽĆĐ])')
def L_(x): return len(re.sub(r'\W','',x))
def fit(A,Bs):
  # A has one piece more than Bs: split the Bs piece (at a sentence break) that gives the best length match.
  best=None
  for i,b in enumerate(Bs):
    for m in BR.finditer(b):
      C=Bs[:i]+[b[:m.start()].strip(),b[m.end():].strip()]+Bs[i+1:]
      e=sum(abs(L_(x)/max(L_(y),1)-1) for x,y in zip(C,A))
      if best is None or e<best[0]: best=(e,C)
  return best[1] if best and best[0]<0.6*len(A) else None
def align(L,S):
  if len(L)==len(S): return L,S
  if len(L)==len(S)+1: S2=fit(L,S); return (L,S2) if S2 else (None,None)
  if len(S)==len(L)+1: L2=fit(S,L); return (L2,S) if L2 else (None,None)
  return None,None
dd=json.load(open(f'{W}/dict.json')); add=0; used=0; skip=[]
for f in sorted(glob.glob(f'{W}/slv-*.json')):
  cur=None
  for b in json.load(open(f)):
    if 'h' in b: cur=b['h'].get('lat')
    p=b.get('prayer')
    if not p or cur not in ('Graduale','Tractus','Sequentia') or p.get('la')==p.get('lat'): continue
    L,S=align(pieces(p['lat'],AL_L),pieces(p['la'],AL_S,True))
    if not L or len(L)<2: skip.append(f.split('/')[-1][:-5]+' '+cur); continue
    ok=all(0.6<=L_(s)/max(L_(l),1)<=1.65 for l,s in zip(L,S) if L_(l)>20) and all(('llel' in l.lower())==('llel' in s.lower()) for l,s in zip(L,S))
    if not ok: skip.append(f.split('/')[-1][:-5]+' '+cur+' (length)'); continue
    used+=1
    for l,s in zip(L,S):
      k=B.key(l)
      if len(k.split(':')[1])<6: continue
      s=re.sub(r"^(?:[JjY]'?|[jJ]?K)\.\s*",'',s); s=re.sub(r'\s+(?:Tađe|Tađ\.|Tamže)\s*$','',s); s=re.sub(r'\.\s*\d+\s*\w?\s*$','.',s); s=re.sub(r'\.\.$','.',s)
      if k not in dd: dd[k]=s; add+=1
open(f'{W}/dict.json','w').write(json.dumps(dd,ensure_ascii=False,separators=(',',':')))
print('chants used',used,'entries added',add,'skipped',len(skip)); print(' '.join(skip[:60]))
