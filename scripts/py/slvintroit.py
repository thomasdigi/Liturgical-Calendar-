"""Dictionary entries for the Introit antiphon and its psalm verse alone (the page shows them as separate lines)."""
import json,sys,glob,re
sys.path.insert(0,__import__('os').path.dirname(__file__)); import slvbuild as B
W=__import__('os').path.join(__import__('os').path.dirname(__file__),'../../web/slavonic'); D=W+'/dict.json'; dd=json.load(open(D))
GL=re.compile(r'\s*℣\.\s*Gl[oó]ria Patri.*?Amen\.\s*'); GS=re.compile(r'\s*℣\.\s*Slava Otcu.*?Amen\.\s*')
add=used=bad=0
for f in sorted(glob.glob(W+'/slv-*.json')):
  cur=None
  for b in json.load(open(f)):
    if 'h' in b: cur=b['h'].get('lat')
    p=b.get('prayer')
    if not p or cur!='Introitus' or p['la']==p['lat']: continue
    L=GL.split(p['lat']); S=GS.split(p['la'])
    if len(L)!=2 or len(S)!=2: bad+=1; continue
    la,sa=L[0].strip(),S[0].strip()   # antiphon + verse
    ra,rs=L[1].strip(),S[1].strip()   # the antiphon repeated
    if not la.startswith(ra[:25]) or not sa.startswith(rs[:20]): bad+=1; continue
    lv,sv=la[len(ra):].strip(),sa[len(rs):].strip()
    if not lv or not sv: bad+=1; continue
    r=len(sv)/len(lv)
    if not 0.6<r<1.65: bad+=1; continue
    used+=1
    for a,s in ((ra,rs),(lv,sv)):
      k=B.key(a)
      if k not in dd: dd[k]=s; add+=1
open(D,'w').write(json.dumps(dd,ensure_ascii=False,separators=(',',':')))
print('introits used',used,'not split',bad,'entries added',add)
