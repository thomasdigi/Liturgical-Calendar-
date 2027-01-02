"""clean.py FILE... : tidy scan marks in the Slavonic ('la' of slv-*.json, values of a dict json). Prints the count changed."""
import json,re,sys
FIX=[('1/r>ratje','Bratje'),('AUeluja','Alleluja'),('AHeluja','Alleluja'),(', > misiju',', i misiju'),('PJridete','Pridete'),('LJridete','Pridete'),
('/\\doletelnicu','Odoletelnicu'),('\\doletelnicu','Odoletelnicu'),('na \\S nebesi','na nebesi'),('izbavite} moj. jk','izbavitej moj.'),('izbavite}','izbavitej'),('izbavite)','izbavitej'),
('Jakova}','Jakovaj'),('w>ože','Bože'),('učiele>','učitele'),('lv. 15, 26-27; 16, 1 -i % j ono','V ono'),('16, 1 -i % j ono','V ono'),('i 5 Radujte','Radujte'),('V/lilosti','Milosti'),
('Neem. ili 2 Ezdr. 8, i-io /oni dni','V oni dni'),('8, i-io /oni dni','V oni dni'),('Evan<1 gelija','Evanǵelija'),('ry>daj','Podaj'),('IMolim','Molim'),('\\semogi','Vsemogi'),('Dejan. 1 o, 42-48 \\7 oni','V oni'),
('i/iilostivo','Milostivo'),('r\\a očistit','Da očistit'),('1 < 5 Duh','Duh'),('pohvali \\J tvojeje','pohvali tvojeje'),('naših, 1 alleluja','naših, alleluja'),
('p|a prospějet','da prospějet'),('Bog v|nas','Bog v nas'),('¥3 ist Gospod','Bist Gospod'),('da i \\J tečenje','da i tečenje'),('uznik o Go 1 spode','uznik o Gospode'),
('jako 1 sam se','jako sam se'),('sebe.?. ','sebe. ℣. '),('Im rzljublenii','Vzljublenii'),('alleluja Gospodi, Bože moj','alleluja. ℣. Gospodi, Bože moj'),('Kriigi','Knigi')]
REG=[(r'℣\. Nedeja \w+ po Pasce ','℣. '),(r'alleluja\.\.Ps\. i io, 9 ','alleluja. ℣. '),(r'(Alleluja\.) t$',r'\1'),(r'sta Isus po srede učenik','sta Isus posrědě učenik'),(r'([.:;?!]) 1 (?=[a-zčšžćđ])',r'\1 I '),(r'^\\[7r] (?=on)','V ',),(r'\s+#\s*$',''),(r' % ℣\.',' ℣.'),(r' % (?=[A-ZČŠŽ])',' ℣. '),(r'(?<=\n)\\[7r] ','V ')]
def fx(s):
  for a,b in FIX: s=s.replace(a,b)
  for a,b in REG: s=re.sub(a,b,s,flags=re.M)
  return s
n=0
for f in sys.argv[1:]:
  d=json.load(open(f)); raw=open(f).read()
  if isinstance(d,dict):
    e={k:fx(v) for k,v in d.items()}; n+=sum(e[k]!=d[k] for k in d)
    out=json.dumps(e,ensure_ascii=False,separators=(',',':')) if not raw.startswith('{\n') else json.dumps(e,ensure_ascii=False,indent=0)
  else:
    for b in d:
      p=b.get('prayer')
      if p and p.get('la')!=p.get('lat'):
        v=fx(p['la']); n+=v!=p['la']; p['la']=v
    out=json.dumps(d,ensure_ascii=False,indent=0)
  open(f,'w').write(out)
print('changed',n)
