"""Fix the misread big first letters (and stray letters they leave) in asgz.json part texts."""
import json, re
P = '/tmp/claude-0/s/315328322623/scratchpad/slv/asgz.json'
FIX = [  # (start pattern, replacement) at the start of a part or of a line
 (r'viojenja', 'Molenja'), (r'%/lene ždaše', 'Mene ždaše'), (r'zsemogi', 'Vsemogi'), (r'ispovem se tebe', 'Ispověm se tebe'),
 (r'rasitivše', 'Nasitivše'), (r'Jiolim te', 'Molim te'), (r"'em, komu", 'Vem, komu'), (r'pože, iže', 'Bože, iže'),
 (r'~rkav', 'Crkav'), (r'/~rkav', 'Crkav'), (r'mzzljubjeni:', 'Vzljubjeni:'), (r'mzzljubleni:', 'Vzljubjeni:'), (r'r>ože', 'Bože'), (r'>ože', 'Bože'),
 (r'i 0 tvrze se', 'I otvrze se'), (r'rinstvenimi', 'Tainstvenimi'), (r'Pvodaj', 'Podaj'), (r'Favednik', 'Pravednik'), (r'Pavednik', 'Pravednik'),
 (r'\\t umeh', 'V umeh'), (r'Im/iilost', 'Milost'), (r'i dari umilenih', 'Dari umilenih'), (r'poze, iže', 'Bože, iže'),
 (r'zljubjeni:', 'Vzljubjeni:'), (r'rzljubjeni:', 'Vzljubjeni:'), (r'rzljubjenii:', 'Vzljubjenii:'), (r'Im rzljubjenii:', 'Vzljubjenii:'),
 (r'friležno', 'Priležno'), (r'Ad°e, b£e blaženago', 'Bože, iže blaženago'), (r'Da/iojenja', 'Molenja'), (r'ečnost da podast', 'Věčnost da podast'),
 (r'pj, molim te', 'Daj, molim te'), (r'Dlažen muž', 'Blažen muž'), (r'gospodi Isuse', 'Gospodi Isuse'), (r'oože', 'Bože'), (r'Oože', 'Bože'),
 (r'Radnim se', 'Raduim se'), (r"'aduim se", 'Raduim se'), (r'Poste jnejša ja', 'Dostojnejšaja'), (r'Isp\. Slovo moje', 'Slovo moje'), (r'pyij nam', 'Daj nam'),
 (r"Pit' trapezě", 'Pitje trapezě'), (r'irebesnim', 'Nebesnim'), (r'iyra mojenje', 'Na molenje'), (r'semilostivi Bože', 'Vsemilostivi Bože'),
 (r'rvože', 'Bože'), (r'Ktože, iže', 'Bože, iže'), (r'9g\| jaduim se vsi 0 Gospodě \|I\|g\|i prazdnik', 'Raduim se vsi o Gospodě, prazdnik'),
 (r'Ot"olše seje', 'Bolšeje'), (r'3 Usta pravednago', 'Usta pravednago'), (r'#yrtva', 'Žrtva'), (r'nprtvam', 'Žrtvam'), (r'ijebeskimi', 'Nebeskimi'),
 (r'Wzdast Bog', 'Vzdast Bog'), (r'lsh\. 15, 1 1 Slavan', 'Slavan'), (r'r\)odaj', 'Podaj'), (r'svetih Nazarija', 'Svetih Nazarija'), (r'Tsta pravednago', 'Usta pravednago'),
 (r'ryže', 'Bože'), (r'pvari tebe', 'Dari tebe'), (r'Prodaj, molim', 'Podaj, molim'), (r'r>ratje:', 'Bratje:'), (r'Drijetno', 'Prijetno'), (r'Oratje:', 'Bratje:'),
 (r'oratje:', 'Bratje:'), (r'V& vsěh', 'V vsěh'), (r'Luk\. io, 42 Blaguju', 'Blaguju'), (r'\. ože, iže', 'Bože, iže'), (r'o srede Crkve', 'Po srede Crkve'),
 (r'HJlagolah', 'Glagolah'), (r'p\|an, ježe', 'Dar, ježe'), (r'Olagih', 'Blagih'), (r'rvari,tebe', 'Dari tebe'), (r'> 32-35 Gospod', 'Gospod'),
 (r'gospodi Bože naš', 'Gospodi Bože naš'), (r'i isliši ni', 'Usliši ni'), (r'i>ože', 'Bože'), (r'■ praviti izvoli', 'Napraviti izvoli'),
 (r'pari našimi', 'Dari našimi'), (r'ryijemše', 'Prijemše'), (r'Mitar tvoj', 'Oltar tvoj'), (r'splnše', 'Ispolnše'), (r'rsemogi', 'Vsemogi'),
 (r'3° ostavi', 'Postavi'), (r'> 3-20 e jerěj', 'Se jerěj'), (r'raj, milosrdi', 'Daj, milosrdi'), (r'podaj, molim te, Gospodi Bože naš', 'Podaj, molim te, Gospodi Bože naš'),
 (r'semogi vekovečni', 'Vsemogi vekovečni'), (r'mrsemilostivi', 'Vsemilostivi'), (r'ii/iolim te', 'Molim te'), (r'jvjasićenim', 'Nasićenim'),
 (r'lvjasitivše', 'Nasitivše'), (r'ivjasitivše', 'Nasitivše'), (r'lVTasitivše', 'Nasitivše'), (r'jyiolitvami', 'Molitvami'), (r'uvali tebe', 'Hvali tebe'),
 (r'ya sje žrtvi', 'Na sje žrtvi'), (r'frijehom', 'Prijehom'), (r'Upva', 'Da'), (r'/\|svećeni', 'Osvećeni'), (r'/rkve', 'Crkve'), (r'y oni dni', 'V oni dni'),
 (r'\\7 ono vrěme', 'V ono vrěme'), (r'vz ono vrěme', 'V ono vrěme'), (r'Im r ono vrěme', 'V ono vrěme'), (r'Asitil jesi', 'Nasitil jesi'), (r'lasitivše', 'Nasitivše'),
 (r'Bože, iže ni obhodnim', 'Bože, iže ni obhodnim'),
 (r'I5ist srdce', 'Bist srdce'), (r'jastojeći prinos', 'Nastojeći prinos'), (r'akože slavu', 'Jakože slavu'), (r'rvaj nam', 'Daj nam'),
 (r'Dlaženago', 'Blaženago'), (r'Olaženuju', 'Blaženuju'), (r'jiolim te', 'Molim te'), (r'Dei sut muži', 'Sei sut muži'), (r'pabom svoim', 'Rabom svoim'),
 (r'jospod steža', 'Gospod steža'), (r'ledinočedago', 'Jedinočedago'), (r'ejad tvoju', 'Čejad tvoju'), (r'ne že ne budi', 'Mně že ne budi'),
 (r'SvetagoTomi', 'Svetago Tomi'), (r'npvoim', 'Tvoim'), (r'prijemše, Gospodi', 'Prijemše, Gospodi'), (r'iari tebe', 'Dari tebe'), (r'jodaj nam', 'Podaj nam'),
 (r'pvari nebesnimi', 'Dari nebesnimi'), (r'srede Crkve', 'Po srede Crkve'), (r'P stavi jemu', 'Postavi jemu'), (r'Dratje:', 'Bratje:'), (r'sveti, molim te, Gospodi Bože', 'Osveti, molim te, Gospodi Bože'),
 (r'\[\)o srede Crkve', 'Po srede Crkve'),
]
INNER = [(r'taje U po srede', 'taje po srede'), (r'nasićeni: 1 prosim', 'nasićeni: prosim'), (r'Čubrijana i 1 Ijustini', 'Čubrijana i Justini'), (r'Krstite ja', 'Krstitelja'), (r'Bože,šćedritelju', 'Bože, šćedritelju'), (r'v ra1 bě', 'v rabě'), (r'Bibiane sa c', 'Bibiane s c'), (r'jego: mT i naplni', 'jego: i naplni'), (r'privedut se\. - c', 'privedut se c'), (r'blaO ženago', 'blaženago'), (r'blaO ženuju', 'blaženuju'), (r'dadet U spasenje', 'dadet spasenje'), (r'seraC> timskim', 'serafimskim'),
 (r'izredLJ nemu', 'izrednemu'), (r'ktožene imat, LJ da', 'ktože ne imat, da'), (r'Go4 spoda', 'Gospoda'), (r'narečenije U osveti', 'narečenije osveti'),
 (r'izvolel jesi D prosvětiti', 'izvolel jesi prosvětiti'), (r'prinosim U za muku', 'prinosim za muku'), (r'prazdnik ” svetago', 'prazdnik svetago'),
 (r'blaženago D Vincenca', 'blaženago Vincenca'), (r'svetih Muti čenik', 'svetih Mučenik'), (r'boM gati', 'bogati'), (r'neO prestanno', 'neprestanno'),
 (r'Crkvi Z utežanji', 'utežanji'), (r'Gospodi, Z utežanji', 'Gospodi, utežanji'), (r'Apo1 stolu', 'Apostolu'), (r'blaže1 nije', 'blaženije'), (r'napite1 hom', 'napitehom'),
 (r'Marije Děvi \) črěva', 'Marije Děvi črěva'), (r'krv pro', 'krv pro'), (r'i ukrasiti izvole', 'i ukrasiti izvole')]
a = json.load(open(P)); n = 0
for m in a:
    for k, p in m['parts'].items():
        t = p['text']; o = t
        for pat, rep in FIX:
            t = re.sub(r'(^|\n)\s*' + pat, lambda mm: mm.group(1) + rep, t)
        for pat, rep in INNER:
            t = re.sub(pat, rep, t)
        if t != o: n += 1; p['text'] = t
json.dump(a, open(P, 'w'), ensure_ascii=False)
print('changed parts', n)
