import json,glob,re,sys
# (pattern at line start or anywhere, replacement)
FIX = [
 (r'^r>ože', 'Bože'), (r'^r\)že', 'Bože'), (r'^i~> ože\.', 'Bože,'), (r'^ZXože', 'Bože'), (r'^že, jemuže vlašće', 'Bože, jemuže vlašće'),
 (r'^fodaj', 'Podaj'), (r'^Fdaj', 'Podaj'), (r'^podaj nam', 'Podaj nam'), (r'^prodaj nam', 'Podaj nam'), (r'^j, molim te, vsemogi', 'Daj, molim te, vsemogi'),
 (r'^jmilostivi', 'Umilostivi'), (r'^\)rimi', 'Primi'), (r'^pimi', 'Primi'), (r'^rrimi', 'Primi'), (r'^rrijemše', 'Prijemše'),
 (r'^-a pomogut nam, \] Gospodi', 'Da pomogut nam, Gospodi'), (r'^prinesenimi', 'Prinesenimi'),
 (r'^Tsemogi', 'Vsemogi'), (r'^rsemogi věčni Bože, v jegože rucě Y sut', 'Vsemogi věčni Bože, v jegože rucě sut'),
 (r'^\\ Ostani, vskuju spiši, Gospodi\? V vstani', 'Vstani, vskuju spiši, Gospodi? Vstani'),
 (r'^r> liz budi, Gospodi, prošenjem na šim;', 'Bliz budi, Gospodi, prošenjem našim;'),
 (r'^u odatajstvo ni, molim te Gospodi, 1 blaženago 1\.', 'Hodatajstvo ni, molim te Gospodi, blaženago I.'),
 (r'^iv ia svetije oltari', 'Na svetije oltari'), (r'^prošćenje nam', 'Prošćenje nam'), (r'^v rtvi tebe', 'Žrtvi tebe'),
 (r'^iyrasitil jesi', 'Nasitil jesi'), (r'^ispověm se tebe', 'Ispověm se tebe'),
 (r'^umeh naših', 'V umeh naših'), (r'^rzljubjeni:', 'Vzljubjeni:'), (r'^zljubjeni:', 'Vzljubjeni:'),
 (r'^io, 15 oni dni:', 'V oni dni:'), (r'^~it začela', 'Ne bě bezdan, i az že začela'), (r"^f'-v t začela", 'Ne bě bezdan, i az že začela'),
 (r'^o i 1 1 že jako maslina', 'Az že jako maslina'), (r'^Imat[.,]? [\dio]+, \d+(?:-\d+)? ', ''),
 (r'^k Evrěom\. Evr\. IO f 32\.38 ratje:', 'k Evrěom.\nBratje:'),
 (r'^o srede Crkve otvrze usta iego', 'Posrede Crkve otvrze usta jego'), (r'^Ot sta pravednago poučet se pre/ mudrosti', 'Usta pravednago poučet se prěmudrosti'),
 (r'^Vlěkomuju\.? (?:Ps\. m, 1-3 |Malah\. 1, 11 )?', ''), (r'^\. ', ''), (r'^u Pomo', 'Pomo'),
 (r'^4 Ezdr\., 2, 34 i 35 ', ''), (r'^\. 1-2 ', ''), (r'^17-18 i 1-4 ', ''), (r'^lsh\.29, 29-30 ', ''),
 (r'^ne že zělo častni', 'Mně že zělo častni'), (r'^%/! ne že zělo častni biše druzi i l tvoi', 'Mně že zělo častni biše druzi tvoi'),
 (r'^spomeni šćedroti', 'Vspomeni šćedroti'), (r'^-q Hrst bist', 'Hrst bist'),
 (r'^romeni, Gospodi, zavět svoj, i r rci', 'Pomeni, Gospodi, zavět svoj, i rci'),
 (r'^jeizrekomo milosrdje svoje\. Go1 spodi', 'Neizrekomo milosrdje svoje, Gospodi'),
 (r'^ratrji sućii', 'Bratrji sućii'), (r'^ikM olju', 'Molju'), (r'^rpašćitniče naš vid Bože', 'Zašćitniče naš, viđ, Bože'),
 (r'^pvarom otkupjenja našego ukreU pjeni', 'Darom otkupjenja našego ukrěpjeni'),
 (r'^\\\\ iluješi vsěh, Gospodi, i ni čtože 1 T Y vznenavidě', 'Miluješi vsěh, Gospodi, i ni čtože ne vznenavidě'),
 (r'^isliši, molim te', 'Usliši, molim te'), (r'^i isliši ni', 'Usliši ni'), (r'^r>ratje:', 'Bratje:'),
 (r'^“4 A7 ono vrěme:', 'V ono vrěme:'), (r'^sveti, molim te, Gospodi Bože naš', 'Osveti, molim te, Gospodi Bože naš'),
 (r'^je dari, Gospodi', 'Sije dari, Gospodi'),
 (r'Evange#i\|-\? lija', 'Evanǵelija'), (r'Evange■ lija', 'Evanǵelija'), (r'prosveće■- njem', 'prosvećenjem'), (r'vaz\\ešćajet', 'vazvěšćajet'),
 (r'svoih \|\. i I\.', 'svoih I. i I.'), (r'blaD ženije', 'blaženije'), (r'člo vekoljubje', 'člověkoljubje'), (r'IsuHrsta', 'Isu Hrsta'),
 (r'učeni kom', 'učenikom'), (r'-blazni', 'blazni'), (r'ukreU pjeni', 'ukrěpjeni'),
]
def fix(text):
    out=[]
    for line in text.split('\n'):
        for a,b in FIX: line=re.sub(a,b,line)
        out.append(line)
    return '\n'.join(out)
n=0
for f in sorted(glob.glob('web/slavonic/slv-*.json')):
    d=json.load(open(f)); ch=False
    for x in d:
        if 'prayer' in x and 'la' in x['prayer']:
            v=fix(x['prayer']['la'])
            if v!=x['prayer']['la']:
                if v.count('\n')!=x['prayer']['la'].count('\n'):
                    # keep line counts equal to Latin/English: put the split back on one line
                    v=v.replace('k Evrěom.\nBratje:','k Evrěom. Bratje:')
                x['prayer']['la']=v; ch=True; n+=1
    if ch: json.dump(d,open(f,'w'),ensure_ascii=False,separators=(',',':'))
dd=json.load(open('web/slavonic/dict.json')); m=0
for k,v in dd.items():
    w=fix(v).replace('k Evrěom.\nBratje:','k Evrěom. Bratje:')
    if w!=v: dd[k]=w; m+=1
json.dump(dd,open('web/slavonic/dict.json','w'),ensure_ascii=False,separators=(',',':'))
print('mass parts fixed',n,'dict fixed',m)
