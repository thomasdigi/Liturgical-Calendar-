# Ambrosian Vespers of Advent, from the Liber Vesperalis (Milan, 1939), pp. 49 ff., read from the page images.
# Builds web/ambrosian/vesp-adv*.json:
#   vesp-adv1-sab   Saturday before the first Sunday (pp. 49-51): Saturday Vespers with the Advent parts;
#   vesp-advN-dom   the Sunday (its whole Vespers, in the order of the book);
#   vesp-advN-fD    the weekdays of week N (D = 1 Monday ... 6 Saturday): the weekday Vespers with the
#                   Sunday's Hymn, Responsory in choir, prayers, Magnificat antiphon, Responsory at the
#                   Baptistery and the four psalm verses with their antiphon and Prayer V (p. 56);
#   vesp-adv5-f6    Saturday of week V, the solemn Office de Incarnatione (pp. 77-80);
#   vesp-adv6-dom   Sunday VI, de Incarnatione (pp. 80-85);
#   vesp-exc-*      the ferias de Exceptato, f1-f5 and sab (pp. 85-89), and f1b, the Monday after
#                   Sunday VI when Christmas falls on the Wednesday (p. 89).
# English: Douay-Rheims for Scripture (adjusted where the Latin differs), the rest my own.
# Run: python3 -I scripts/py/ambadv.py .
import copy, json, sys

root = sys.argv[1]
def load(n): return json.load(open(f'{root}/web/ambrosian/{n}.json'))
def save(n, d): open(f'{root}/web/ambrosian/{n}.json', 'w').write(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
V = {i: load(f'vesp-{i}') for i in range(7)}
v0 = V[0]
def find(lst, pred):
    for x in lst:
        if pred(x): return x
    raise SystemExit('missing')
def starts(s): return lambda x: 'prayer' in x and x['prayer']['la'].startswith(s)
DV = find(v0, starts('℣. Dominus vobiscum'))
KY = find(v0, starts('Kyrie eleison'))
GP = find(v0, starts('Gloria Patri'))
MAG = find(v0, starts('Magnificat anima'))
MAGH = find(v0, lambda x: 'h' in x and x['h']['la'].startswith('Canticum'))
COMPL_A = find(v0, starts('Completorium I. Regnum'))
COMPL_B = find(v0, starts('Completorium I. Quoniam'))
OPEN = v0[:2]
i = v0.index(find(v0, lambda x: 'h' in x and x['h']['la'] == 'Conclusio'))
TAIL = v0[i:]
LUC = v0[v0.index(find(v0, lambda x: 'h' in x and x['h']['la'] == 'Lucernarium')):v0.index(find(v0, lambda x: 'h' in x and x['h']['la'] == 'Hymnus'))]
j = v0.index(find(v0, lambda x: 'h' in x and x['h']['la'] == 'Psalmi'))
k = next(n for n in range(j, len(v0)) if 'h' in v0[n] and v0[n]['h']['la'].startswith('Oratio'))
PSALMS_SUN = v0[j:k]  # the Sunday psalms with their antiphons, up to the first prayer

def h(la, en): return {'h': {'la': la, 'en': en}}
def r(en): return {'rubric': {'en': en}}
def p(la, en):
    assert la.count('\n') == en.count('\n'), la[:50]
    return {'prayer': {'la': la, 'en': en}}

END = {
  'pe': ('\nPer eumdem Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         '\nThrough the same Jesus Christ, Your Son, our Lord, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'pd': ('\nPer Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         '\nThrough our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qv': ('\nQui vivis et regnas cum Deo Patre in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         '\nWho live and reign with God the Father in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
  'qt': ('\nQui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
         '\nWho lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.'),
}
def prayer(la, en, end): return p(la + END[end][0], en + END[end][1])
def ant(la, en):
    """An antiphon: (the incipit, up to the star; the whole)."""
    cut = la.split(' *')[0].rstrip(',;:') + '.', en.split(' *')[0].rstrip(',;:') + '.'
    return p('Ant. ' + cut[0], 'Ant. ' + cut[1]), p('Ant. ' + la.replace(' *', ''), 'Ant. ' + en.replace(' *', ''))
def resp(r_la, r_en, v_la, v_en, rep_la, rep_en):
    return p(f'℟. {r_la} * {rep_la}\n℣. {v_la} * {rep_la}', f'℟. {r_en} * {rep_en}\n℣. {v_en} * {rep_en}')
def psallenda(la, en):
    full_la, full_en = la.replace(' *', ''), en.replace(' *', '')
    return p(f'{la}\nGloria Patri. Sicut erat.\n{full_la}', f'{en}\nGlory be to the Father. As it was.\n{full_en}')

HYMN = p("""Conditor alme siderum,
Æterna lux credentium,
Christe, Redemptor omnium,
Exaudi preces supplicum.
Qui condolens interitu
Mortis perire sæculum,
Salvasti mundum languidum,
Donans reis remedium.
Vergente mundi vespere,
Uti sponsus de thalamo,
Egressus honestissima
Virginis Matris clausula.
Cujus forti potentiæ
Genu curvantur omnia,
Cælestia, terrestria
Nutu fatentur subdita.
Te deprecamur, Agie,
Venture Judex sæculi:
Conserva nos in tempore
Hostis a telo perfidi.
Laus, honor, virtus, gloria
Deo Patri cum Filio,
Sancto simul Paraclito
In sæculorum sæcula.
Amen.""", """Kind Maker of the stars,
Everlasting light of believers,
O Christ, Redeemer of all,
Hear the prayers of those who beseech You.
You who, grieving that the world
Should perish by the death it had earned,
Saved the world in its weakness,
Giving the guilty their remedy.
As the evening of the world drew on,
Like a bridegroom from his chamber
You came forth from the most pure
Enclosure of the Virgin Mother.
Before whose mighty power
Every knee is bent,
And things of heaven and of earth
Confess themselves subject at Your nod.
We pray You, O Holy One,
Judge of the world who are to come:
Keep us in the time
Of the treacherous enemy's dart.
Praise, honour, power and glory
To God the Father with the Son,
And with the Holy Paraclete,
For ever and ever.
Amen.""")
HYMN_NOTE = r('This hymn is always said at Vespers in Advent, unless the Office is of a saint.')

# ---------- the Sundays ----------
SUN = {
 1: dict(fpage='p. 56', pages='pp. 52–55', bapt_by='a Not.', feria_or4='or5',
  sat=dict(page='p. 56', ant_choro='sun', take='all', or4='or5'),
  ant_choro=('Laudate Dominum, * quoniam bonus est psalmus. Hallelujah, hallelujah.',
             'Praise ye the Lord, * because psalm is good. Alleluia, alleluia.'),
  resp_choro=resp('In quacumque die invocavero te,', 'In what day soever I shall call upon You,',
                  'Ne avertas faciem tuam a puero tuo, quoniam tribulor.', 'Turn not away Your face from Your servant, for I am in trouble.',
                  'Velociter exaudi me, Domine.', 'Hear me speedily, O Lord.'),
  or1=('Deus, qui in Unigenito tuo novam creaturam nos tibi esse fecisti: respice propitius in opera misericordiæ tuæ: et in ejus Adventu ab omnibus nos maculis vetustatis emunda.',
       'O God, who in Your Only-begotten have made us a new creature for Yourself: look graciously upon the works of Your mercy: and at His coming cleanse us from every stain of our old life.', 'pe'),
  magn=('Anima mea, * magnifica Deum, quia respexit humilitatem meam.', 'My soul, * magnify God, for He has regarded my lowliness.'),
  or2=('Excita potentiam tuam, Deus, et veni: ut hi qui in tua pietate confidunt, ab omni inimici adversitate liberentur.',
       'Stir up Your might, O God, and come: that those who trust in Your loving kindness may be set free from all the hostility of the enemy.', 'qv'),
  ps1=('Qui emittit * eloquium suum terræ, velociter currit sermo ejus.', 'He who sends forth * His speech to the earth, His word runs swiftly.'),
  bapt=resp('Pacem tuam', 'Give us Your peace,', 'Domine Deus noster, pacem tuam da nobis: omnia enim reddidisti nobis.',
            'O Lord our God, give us Your peace: for You have rendered all things to us.', 'da nobis, et posside nos, Domine: Quia præter te alium nescimus.',
            'and possess us, O Lord: For we know no other but You.'),
  or3=('Festina, quæsumus, Domine, ne tardaveris: ut et peccata nostra deleas, et quæ nobis sunt adversa depellas.',
       'Make haste, we pray, O Lord, and do not delay: that You may both blot out our sins and drive away what is against us.', 'qv'),
  ant4=('Lætetur cor * quærentium Dominum.', 'Let the heart of them rejoice * that seek the Lord.'),
  ps4=('104', 'Confitemini Domino, * et invocate nomen ejus.\nAnnunciate inter gentes opera ejus, cantate illi et psallite ei; * narrate omnia mirabilia ejus.\nLaudamini in nomine sancto ejus; * lætetur cor quærentium Dominum.\nQuærite Dominum, et confirmamini; * quærite faciem ejus semper.',
       'Give glory to the Lord, * and call upon His name.\nDeclare His deeds among the Gentiles, sing to Him, yea sing praises to Him: * relate all His wondrous works.\nGlory ye in His holy name: * let the heart of them rejoice that seek the Lord.\nSeek ye the Lord, and be strengthened: * seek His face evermore.'),
  or4=('Adjuva, quæsumus, Domine, plebem tuam: et ad Nativitatem unigeniti Filii tui tribue nos pariter pervenire gaudentes.',
       'Help Your people, we pray, O Lord: and grant that we may come together rejoicing to the Birth of Your only-begotten Son.', 'qt'),
  ps2=('Sicut fulgur * venit ab Oriente, et paret in Occidentem: sic erit adventus Filii hominis. Vigilate omnes, et orate: nescitis diem, neque horam, quando Dominus noster sæculi finem ponat.',
       'As lightning * comes out of the east, and appears even into the west: so shall the coming of the Son of man be. Watch, all of you, and pray: you know not the day nor the hour when our Lord will put an end to the world.'),
  or5=('Redemptor noster, aspice, Deus, et veni ad liberandum nos de profundo iniquitatis: et dona Ecclesiæ tuæ perpetuam tranquillitatem et pacem.',
       'Look upon us, O God our Redeemer, and come to deliver us from the depth of iniquity: and grant to Your Church lasting quiet and peace.', 'qv'),
 ), 2: dict(fpage='p. 60', pages='pp. 56–60', choro_by='a subd.',
  sat=dict(page='pp. 61–62', ant_choro=('Israel, * adventum Christi suscipe; quoniam ipse veniet, et salvos nos faciet.',
                                         'O Israel, * receive the coming of Christ; for He shall come, and shall save us.'),
           resp_choro=resp('Quoniam Rex omnis terræ Deus veniet;', 'For God the King of all the earth shall come;',
                           'Omnes gentes, plaudite manibus, jubilate Deo in voce exultationis.', 'O clap your hands, all you nations: shout unto God with the voice of joy.',
                           'Psallite sapienter.', 'Sing ye wisely.'),
           take=('magn', 'ps4', 'or4'), or4='or4'),
  ant_choro=('Annunciabitur * Domino generatio ventura, et annunciabunt justitiam ejus populo, qui nascetur, quem fecit Dominus.',
             'There shall be declared * to the Lord a generation to come, and they shall show forth His justice to a people that shall be born, which the Lord has made.'),
  resp_choro=resp('Mitte, Domine, manum tuam de alto:', 'Put forth Your hand, O Lord, from on high:',
                  'Qui das salutem regibus, qui liberas David servum tuum de gladio maligno.', 'You who give salvation to kings, who deliver David Your servant from the malicious sword.',
                  'Et libera nos de manu filiorum alienorum.', 'And deliver us from the hand of strange children.'),
  or1=('Dona, quæsumus, omnipotens Deus, cunctæ familiæ tuæ hanc voluntatem Christo, Filio tuo, Domino nostro venienti in operibus justis apte occurrere: ut, ejus dexteræ sociati, regnum mereamur possidere cæleste.',
       'Grant, we pray, almighty God, to all Your household this will: to go out fittingly with just works to meet Christ Your Son, our Lord, as He comes: that, joined to His right hand, we may be found worthy to possess the heavenly kingdom.', 'pe'),
  magn=('Justitia * ante eum ambulabit, et ponet in via gressus ejus.', 'Justice * shall walk before Him, and shall set His steps in the way.'),
  or2=('Tribue, quæsumus, Domine, sperantibus fidei et caritatis augmentum: ut, quod veritatis tuæ dono promittitur, tua gratia compleatur.',
       'Grant, we pray, O Lord, to those who hope an increase of faith and charity: that what is promised by the gift of Your truth may be fulfilled by Your grace.', 'pd'),
  ps1=('Domine, * Deus virtutum, Deus Israel, intende ad visitandas omnes gentes.', 'O Lord, * God of hosts, God of Israel, attend to visit all the nations.'),
  bapt=resp('Audite verbum Domini, gentes, et annunciate illud in finibus terræ;', 'Hear the word of the Lord, O you nations, and declare it in the ends of the earth;',
            'Vox clamantis in deserto: Parate viam Domini; rectas facite semitas Dei nostri.', 'The voice of one crying in the desert: Prepare the way of the Lord; make straight the paths of our God.',
            'Et in insulis, quæ longe sunt, dicite: Salvator noster adveniet.', 'And in the islands that are afar off, say: Our Saviour shall come.'),
  or3=('Excita potentiam tuam, Deus, et veni: et, quod Ecclesiæ tuæ usque in finem sæculi promisisti, benignus operare.',
       'Stir up Your might, O God, and come: and in Your kindness accomplish what You have promised to Your Church until the end of the world.', 'qv'),
  ant4=('Nam qui expectant Dominum, * ipsi hæreditabunt terram.', 'For they that wait upon the Lord, * they shall inherit the land.'),
  ps4=('36', 'Noli æmulari inter malignantes, * neque æmulatus fueris facientes iniquitatem.\nQuoniam tamquam fœnum velociter arescent, * et sicut olera herbarum cito decident.\nSpera in Domino, et fac bonitatem; * et inhabita terram, et pasceris in divitiis ejus.\nDelectare in Domino; * et dabit tibi petitiones cordis tui.',
       'Be not emulous of evildoers; * nor envy them that work iniquity.\nFor they shall shortly wither away as grass, * and as the green herbs shall quickly fall.\nTrust in the Lord, and do good, * and dwell in the land, and you shall be fed with its riches.\nDelight in the Lord, * and He will give you the requests of your heart.'),
  or4=('Verbi tui nos, quæsumus, Domine, Adventus illuminet: et a sordibus peccatorum clementer emundet.',
       'May the Coming of Your Word, we pray, O Lord, enlighten us: and mercifully cleanse us from the stains of sin.', 'pe'),
  ps2=('Lætare, cælum, * et exultet terra: erumpant montes jucunditatem, et colles justitiam; quia Dominus venit salvare populum suum.',
       'Rejoice, O heaven, * and let the earth be glad: let the mountains break forth into joy, and the hills into justice; for the Lord comes to save His people.'),
  or5=('Festina, quæsumus, Domine, ne tardaveris: ut et peccata nostra deleas, et quæ nobis sunt adversa depellas.',
       'Make haste, we pray, O Lord, and do not delay: that You may both blot out our sins and drive away what is against us.', 'qv'),
 ),
 3: dict(fpage='p. 66', pages='pp. 62–66', bapt_by='a Not.',
  sat=dict(page='p. 66', ant_choro=('Elevate * signum in gentes, dicite filiabus Sion: Ecce vobis Salvator adveniet.',
                                     'Lift up * a standard to the nations, say to the daughters of Sion: Behold, your Saviour shall come.'),
           take='all', or4='or5'),
  ant_choro=('Quis est iste, * qui venit ex Edom? Dominus fortis et potens: ipse est Rex gloriæ.',
             'Who is this * that comes from Edom? The Lord strong and mighty: He is the King of glory.'),
  resp_choro=resp('Exiet virga de radice Jesse.', 'There shall come forth a rod out of the root of Jesse.',
                  'Et qui exurget regere gentes, in eo gentes sperabunt; et flos de radice ejus ascendet.', 'And He who shall rise up to rule the nations, in Him the nations shall hope; and a flower shall rise up out of His root.',
                  'Et implebit terram majestas Domini.', 'And the majesty of the Lord shall fill the earth.'),
  or1=('Omnipotens Christe, Fili Dei, in die Nativitatis tuæ propitius ad salvandum in te populum veni: ut benignitate solita ab omni dubietate et metu temporis nos jubeas liberari.',
       'Almighty Christ, Son of God, on the day of Your Nativity come graciously to save the people who are in You: that in Your wonted kindness You may bid us be set free from all doubt and fear of the times.', 'qv'),
  magn=('Excita * potentiam tuam, et veni, Domine, ut nos salvos facias.', 'Stir up * Your might, and come, O Lord, to save us.'),
  or2=('Domine sancte, Pater omnipotens, æterne Deus, creator humanæ substantiæ, qui Verbum tuum in Virginis uterum venire voluisti: supplicantium tibi preces benignus intende.',
       'O holy Lord, Father almighty, everlasting God, Creator of human nature, who willed that Your Word should come into the womb of the Virgin: graciously attend to the prayers of those who beseech You.', 'pe'),
  ps1=('Intende, * qui regis Israel, super Cherubim qui sedes, appare.', 'Give ear, * You who rule Israel, You who sit upon the Cherubim, appear.'),
  bapt=resp('Protector noster, veni, et libera nos de manibus eorum, qui te non noverunt.', 'Our Protector, come, and deliver us from the hands of those who have not known You.',
            'Redde vicinis nostris septuplum in sinu eorum improperium ipsorum.', 'Render to our neighbours sevenfold in their bosom their reproach.',
            'Ne forte dicant: Ubi est Deus eorum?', 'Lest they should say: Where is their God?'),
  or3=('Adjuva, quæsumus, Domine, plebem tuam: et ad Nativitatem unigeniti Filii tui tribue nos pariter pervenire gaudentes.',
       'Help Your people, we pray, O Lord: and grant that we may come together rejoicing to the Birth of Your only-begotten Son.', 'qt'),
  ant4=('Mitte * verbum tuum, et sana nos, Domine.', 'Send * Your word, and heal us, O Lord.'),
  ps4=('106', 'Confitemini Domino quoniam bonus; * quoniam in sæculum misericordia ejus.\nDicant qui redempti sunt a Domino, * quos redemit de manu inimicorum, et de regionibus congregavit eos.\nA solis ortu et occasu, * ab aquilone et mari.\nErraverunt in solitudine, in siccitate; * viam civitatis habitaculi non invenerunt.',
       'Give glory to the Lord, for He is good: * for His mercy endures for ever.\nLet them say so that have been redeemed by the Lord, * whom He has redeemed from the hand of the enemies, and gathered out of the countries.\nFrom the rising and from the setting of the sun, * from the north and from the sea.\nThey wandered in a wilderness, in a place without water: * they found not the way of a city for their habitation.'),
  or4=('Excita potentiam tuam, Deus, et veni, et magna nobis virtute succurre: ut per auxilium gratiæ tuæ, quod peccata nostra præpediunt, indulgentia tuæ propitiationis acceleret.',
       'Stir up Your might, O God, and come, and help us with great power: that by the help of Your grace the forgiveness of Your mercy may hasten what our sins hold back.', 'qv'),
  ps2=('Lætare, * Jerusalem, propter quod ecce ego venio, et commorabor in medio tui: dicit Dominus.',
       'Rejoice, * O Jerusalem, for behold I come, and I will dwell in the midst of you: says the Lord.'),
  or5=('Præsta, quæsumus, omnipotens Deus: ut redemptionis nostræ ventura solemnitas et præsentis vitæ nobis subsidia conferat et æternæ beatitudinis præmia largiatur.',
       'Grant, we pray, almighty God: that the coming feast of our redemption may bring us help in this present life, and bestow on us the rewards of everlasting happiness.', 'pd'),
 ),
 4: dict(fpage='p. 71', pages='pp. 67–71', choro_by='a subd.', bapt_by='a Not.',
  sat=dict(page='pp. 71–72', ant_choro=('Qui sedes * super Cherubim, appare: excita potentiam tuam, et veni, ut liberes nos.',
                                         'You who sit * upon the Cherubim, appear: stir up Your might, and come to deliver us.'),
           take='all', or4='or4'),
  ant_choro=('Clama * in fortitudine, qui annuncias pacem in Jerusalem; dic civitatibus Juda, et habitatoribus Sion: Ecce Deus noster manifeste veniet.',
             'Cry out * with strength, you who bring tidings of peace to Jerusalem; say to the cities of Juda, and to the dwellers in Sion: Behold, our God shall come manifestly.'),
  resp_choro=resp('Non auferetur sceptrum de Juda, nec dux de femoribus ejus, donec veniat qui mittendus est.', 'The sceptre shall not be taken away from Juda, nor a ruler from his thigh, till He come that is to be sent.',
                  'Ecce adveniet vobis Rex mansuetus, sedens super pullum novellum subjugalis.', 'Behold, your King shall come to you, meek, sitting upon a young colt used to the yoke.',
                  'Ipse erit expectatio gentium.', 'And He shall be the expectation of nations.'),
  or1=('Præsta, quæsumus, omnipotens Deus: ut Adventus gloriosissimus Filii tui et peccata nostra abluat, et populo tuo pacem conferat et salutem.',
       'Grant, we pray, almighty God: that the most glorious Coming of Your Son may both wash away our sins and bring peace and salvation to Your people.', 'qt'),
  magn=('Omnes gentes, * plaudite manibus; quia Deus noster manifeste veniet.', 'All you nations, * clap your hands; for our God shall come manifestly.'),
  or2=('Omnipotens, sempiterne Deus, qui per Adventum unigeniti Filii tui Domini nostri Jesu Christi nova luce radiare dignatus es: concede nobis: ut, sicut eum per Virginis partum in forma nostri corporis meruimus habere participem, ita et in regno gratiæ ejus mereamur esse consortes.',
       'Almighty, everlasting God, who by the Coming of Your only-begotten Son our Lord Jesus Christ have deigned to shine with a new light: grant us that, as through the Virgin\'s child-bearing we have been given to have Him as a sharer of our bodily form, so we may be found worthy to be partakers in the kingdom of His grace.', 'qt'),
  ps1=('Bethleem, * terra Juda, ex te egredietur Dux, qui regat populum meum Israel.', 'Bethlehem, * land of Juda, out of you shall come forth the Captain that shall rule my people Israel.'),
  bapt=resp('Ecce Dominus veniet de Sion,', 'Behold, the Lord shall come from Sion,',
            'Orietur stella ab Jacob, et exurget homo ex Israel.', 'A star shall rise out of Jacob, and a man shall spring up from Israel.',
            'Et salvabit populum suum.', 'And He shall save His people.'),
  or3=('Præveniat nos, quæsumus, omnipotens Deus, tua semper gratia et subsequatur: ut per Adventum unigeniti Filii tui, quem summo cordis desiderio sustinemus, et præsentis vitæ subsidia et futuræ consequi mereamur.',
       'May Your grace, we pray, almighty God, always go before us and follow us: that through the Coming of Your only-begotten Son, for whom we wait with the highest longing of heart, we may be found worthy to obtain the helps of the present life and of the life to come.', 'pe'),
  ant4=('Mitte * manum tuam de alto, et libera nos, Domine.', 'Put forth * Your hand from on high, and deliver us, O Lord.'),
  ps4=('143', 'Benedictus Dominus Deus meus, qui docet manus meas ad prælium, * et digitos meos ad bellum.\nMisericordia mea, et refugium meum; * susceptor meus et liberator meus.\nProtector meus, et in ipso speravi; * qui subdit populum meum sub me.\nDomine, quid est homo, quod innotuisti ei? * aut filius hominis, quoniam cogitas eum?',
       'Blessed be the Lord my God, who teaches my hands to fight, * and my fingers to war.\nMy mercy, and my refuge: * my support, and my deliverer.\nMy protector, and I have hoped in Him: * who subdues my people under me.\nLord, what is man, that You are made known to him? * or the son of man, that You make account of him?'),
  or4=('Respice in nos, misericors Deus: et mentibus clementer humanis, nascente Christo, summæ veritatis lumen ostende.',
       'Look upon us, merciful God: and, as Christ is born, mercifully show to the minds of men the light of the highest truth.', 'pe'),
  ps2=('Exaltare, * Jerusalem, ne timeas. Dic civitatibus Juda: Ecce Deus noster, ecce Dominus cum virtute adveniet.',
       'Lift up your voice, * O Jerusalem, fear not. Say to the cities of Juda: Behold our God, behold the Lord shall come with strength.'),
  or5=('Indignos nos, quæsumus, Domine, famulos tuos, quos actionis propriæ culpa contristat, unigeniti Filii tui Adventu lætifica.',
       'Gladden by the Coming of Your only-begotten Son, we pray, O Lord, us Your unworthy servants, whom the guilt of our own deeds makes sorrowful.', 'qt'),
 ),
 5: dict(fpage='p. 76', pages='pp. 72–76', bapt_by='a Not.',
  note='If Christmas falls on the Tuesday or Wednesday of the following week, the proper Office called “de Exceptato” is said in this fifth week, as arranged for the sixth week (p. 76).',
  ant_choro=('Pleni sunt cæli * et terra gloria majestatis tuæ, Domine. Benedictus qui venit in nomine Domini, Rex Israel, ut hymnum dicamus nomini tuo, Domine.',
             'Heaven and earth * are full of the glory of Your majesty, O Lord. Blessed is He who comes in the name of the Lord, the King of Israel, that we may sing a hymn to Your name, O Lord.'),
  resp_choro=resp('Ecce apparebit Dominus super nubem candidam, et cum eo sanctorum millia.', 'Behold, the Lord shall appear upon a white cloud, and with Him thousands of saints.',
                  'Dominus cum virtute veniet, et brachium ejus cum dominatione.', 'The Lord shall come with strength, and His arm shall rule.',
                  'Et habens in vestimento, et in femore suo scriptum: Rex regum, et Dominus dominantium.', 'And having written on His garment and on His thigh: King of kings, and Lord of lords.'),
  or1=('Preces populi tui, quæsumus, Domine, clementer exaudi: ut, qui de Adventu unigeniti Filii tui secundum carnem lætantur, in secundo, cum venerit in majestate sua, præmium vitæ æternæ percipiant.',
       'Mercifully hear, we pray, O Lord, the prayers of Your people: that those who rejoice in the Coming of Your only-begotten Son according to the flesh may receive the reward of eternal life at His second coming, when He comes in His majesty.', 'pe'),
  magn=('Qui regis Israel, * intende, et veni, Domine, ut nos salvos facias.', 'You who rule Israel, * give ear, and come, O Lord, to save us.'),
  or2=('Deus, qui hominem delapsum in mortem conspiciens, Unigeniti tui Adventu redimere voluisti: præsta, quæsumus: ut, qui ejus gloriosam Incarnationem fatentur, ipsius etiam Redemptoris consortia mereantur.',
       'O God, who, seeing man fallen into death, willed to redeem him by the Coming of Your Only-begotten: grant, we pray, that those who confess His glorious Incarnation may also be found worthy of fellowship with the Redeemer Himself.', 'qt'),
  ps1=('Portam hanc quam videtis, * solus Dominus veniet, et egredietur per eam, et erit semper clausa.',
       'This gate which you see, * the Lord alone shall come, and shall go out by it, and it shall be shut for ever.'),
  bapt=resp('Gaudete, filiæ Sion: ecce Rex adveniet vobis;', 'Rejoice, O daughters of Sion: behold, your King shall come to you;',
            'Rorate, cæli, desuper, et nubes pluant Justum: aperiatur terra, et germinet Salvatorem.', 'Drop down dew, you heavens, from above, and let the clouds rain the Just One: let the earth be opened, and bud forth a Saviour.',
            'Et ipse auferet jugum captivitatis vestræ.', 'And He shall take away the yoke of your captivity.'),
  or3=('Largire, quæsumus, Domine, famulis tuis fidei et securitatis augmentum: ut qui de Nativitate Filii tui Domini nostri gloriantur, et adversa mundi, te gubernante, non sentiant; et quæ temporaliter celebrare desiderant, sine fine percipiant.',
       'Bestow, we pray, O Lord, on Your servants an increase of faith and of safety: that those who glory in the Nativity of Your Son our Lord may, under Your guidance, not feel the adversities of the world; and may receive without end what they long to celebrate in time.', 'pe'),
  ant4=('Intende, Domine, * prospera et regna.', 'Attend, O Lord, * proceed prosperously, and reign.'),
  ps4=('44', 'Eructavit cor meum verbum bonum: * dico ego opera mea Regi.\nLingua mea calamus scribæ * velociter scribentis.\nSpeciosus forma præ filiis hominum: diffusa est gratia in labiis tuis; * propterea benedixit te Deus in æternum.\nAccingere gladium tuum circa femur tuum, Potentissime; * specie tua et pulchritudine tua intende, prospera et regna.',
       'My heart has uttered a good word: * I speak my works to the King.\nMy tongue is the pen of a scrivener * that writes swiftly.\nYou are beautiful above the sons of men: grace is poured abroad in Your lips; * therefore has God blessed You for ever.\nGird Your sword upon Your thigh, O most mighty; * with Your comeliness and Your beauty set out, proceed prosperously, and reign.'),
  or4=('Concede, quæsumus, omnipotens Deus: ut qui sub peccati jugo ex vetusta servitute deprimimur, expectata unigeniti Filii tui nova Nativitate liberemur.',
       'Grant, we pray, almighty God: that we who are weighed down by the old bondage under the yoke of sin may be set free by the awaited new Nativity of Your only-begotten Son.', 'qt'),
  ps2=('Montes et colles * cantabunt coram Deo laudem, et omnia ligna silvarum plaudent manibus; quoniam veniet Dominus dominator in signum æternum: quoniam ipse est Deus.',
       'The mountains and the hills * shall sing praise before God, and all the trees of the woods shall clap their hands; for the Lord the Ruler shall come for an everlasting sign: for He is God.'),
  or5=('Mentes nostras, quæsumus, Domine, lumine tuæ visitationis illustra: ut esse, te largiente, mereamur et inter prospera humiles et inter adversa securi.',
       'Enlighten our minds, we pray, O Lord, with the light of Your visitation: that by Your gift we may be found worthy to be humble in prosperity and untroubled in adversity.', 'qv'),
 ),
}
ROMAN = {1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI'}
def orat(n, t): return [DV, h(f'Oratio {n}', f'Prayer {n}'), prayer(*t)]
def ps4_blocks(s):
    a1, a2 = ant(*s['ant4'])
    num, la, en = s['ps4']
    return [h('Psalmi versus quatuor', 'Four verses of a psalm'), a1, h(f'Psalmus {num}.', f'Psalm {num} (first 4 verses)'), p(la, en), GP, a2]

BY = {'a subd.': 'The book marks it “a subd.” (check: probably sung by the subdeacons).',
      'a Not.': 'The book marks it “a Not.” (check: probably sung by the notaries).'}
def by(k): return [r(BY[k])] if k else []

def sunday(n):
    s = SUN[n]
    m1, m2 = ant(*s['magn'])
    head = [r(f'Dominica {ROMAN[n]} Adventus: Liber Vesperalis (Milan, 1939), {s["pages"]}.')] + ([r(s['note'])] if 'note' in s else [])
    return OPEN + head + LUC + [
        h('Antiphona in choro', 'Antiphon in choir'), p('Ant. ' + s['ant_choro'][0].replace(' *', ''), 'Ant. ' + s['ant_choro'][1].replace(' *', '')),
        h('Hymnus', 'The Hymn'), HYMN, HYMN_NOTE, DV,
        h('Responsorium in choro', 'Responsory in choir')] + by(s.get('choro_by')) + [s['resp_choro'],
    ] + PSALMS_SUN + [h('Oratio I', 'Prayer I'), prayer(*s['or1']),
        DV, MAGH, m1, MAG, GP, m2, KY,
    ] + orat('II', s['or2']) + [
        DV, h('Psallenda I', 'Psallenda I'), psallenda(*s['ps1']),
        h('Responsorium in Baptisterio', 'Responsory at the Baptistery'),
        ] + by(s.get('bapt_by')) + [s['bapt'],
    ] + orat('III', s['or3']) + ps4_blocks(s) + [COMPL_A] + orat('IV', s['or4']) + [
        DV, h('Psallenda II', 'Psallenda II'), psallenda(*s['ps2']), COMPL_B,
    ] + orat('V', s['or5']) + [DV, KY] + TAIL

# ---------- the weekdays: the weekday Vespers with the Sunday's parts ----------
def heads(d): return {x['h']['la']: n for n, x in enumerate(d) if 'h' in x}
def common(x): return x in (DV, KY, GP) or ('prayer' in x and x['prayer']['la'] in (DV['prayer']['la'], KY['prayer']['la'], GP['prayer']['la']))
def set_main(d, head, new):
    """Put new in place of the section's own text (not ℣. Dominus vobiscum, Kyrie, Gloria Patri)."""
    n = heads(d)[head]
    e = next((m for m in range(n + 1, len(d)) if 'h' in d[m]), len(d))
    own = [m for m in range(n + 1, e) if not common(d[m])]
    at = own[0] if own else n + 1
    for m in reversed(own): del d[m]
    d[at:at] = new

def feria(n, wd):
    s, d = SUN[n], copy.deepcopy(V[wd])
    or4 = s.get('feria_or4', 'or4')
    sat = s['sat'] if wd == 6 else None
    take = 'all' if sat is None or sat['take'] == 'all' else sat['take']
    if sat: or4 = sat['or4']
    if take == 'all':
        what = ('the Hymn, the Responsory in choir, the prayers, the antiphon at the Magnificat, the Responsory at the Baptistery, '
                'and the four psalm verses with their antiphon, from the Vespers of the Sunday before')
        where = s['fpage']
    else:
        what = ('its own antiphon and Responsory in choir; the antiphon at the Magnificat, the four psalm verses with their antiphon, '
                'and the fourth prayer from the Vespers of the Sunday before; the rest as on Saturdays. Check: the book does not say which Hymn; the Advent Hymn is given')
        where = sat['page']
    if sat: where = sat['page']
    day = 'Sabbato' if wd == 6 else 'In feriis'
    d.insert(2, r(f'{day} hebdomadæ {ROMAN[n]} Adventus: the weekday Vespers, with {what} (Liber Vesperalis, 1939, {where}).'))
    if sat:  # Saturday: an antiphon in choir before the Hymn
        a = s['ant_choro'] if sat['ant_choro'] == 'sun' else sat['ant_choro']
        at = heads(d)['Hymnus']
        while 'prayer' in d[at - 1] and common(d[at - 1]): at -= 1
        d[at:at] = [h('Antiphona in choro', 'Antiphon in choir'), p('Ant. ' + a[0].replace(' *', ''), 'Ant. ' + a[1].replace(' *', ''))]
    set_main(d, 'Hymnus', [HYMN, HYMN_NOTE])
    set_main(d, 'Responsorium in choro', [sat['resp_choro'] if sat and 'resp_choro' in sat else s['resp_choro']])
    if take == 'all':
        for k, o in (('Oratio I', 'or1'), ('Oratio II', 'or2'), ('Oratio III', 'or3')):
            set_main(d, k, [prayer(*s[o])])
        set_main(d, 'Psallenda (Responsorium in Baptisterio)', [s['bapt']])
    set_main(d, 'Oratio IV', [prayer(*s[or4])])
    # The Magnificat antiphon, before and after.
    m1, m2 = ant(*s['magn'])
    c = heads(d)['Canticum B. M. V. (Luc. 1)']
    e = next(m for m in range(c + 1, len(d)) if 'h' in d[m])
    a = [m for m in range(c + 1, e) if 'prayer' in d[m] and d[m]['prayer']['la'].startswith('Ant.')]
    assert len(a) == 2, (n, wd, a)
    d[a[0]], d[a[1]] = m1, m2
    # The four psalm verses: antiphon, psalm, antiphon.
    q = heads(d)['Psalmi versus quatuor']
    a1, a2 = ant(*s['ant4'])
    num, la, en = s['ps4']
    assert d[q + 1]['prayer']['la'].startswith('Ant.') and 'h' in d[q + 2]
    d[q + 1] = a1
    d[q + 2] = h(f'Psalmus {num}.', f'Psalm {num} (first 4 verses)')
    d[q + 3] = p(la, en)
    assert d[q + 4] is GP or common(d[q + 4]), d[q + 4]
    assert d[q + 5]['prayer']['la'].startswith('Ant.')
    d[q + 5] = a2
    return d

# ---------- the Saturday before the first Sunday (pp. 49-51) ----------
def sabbato1():
    d = copy.deepcopy(V[6])
    d.insert(2, r('Sabbato I Adventus: the Saturday Vespers, with the Hymn, the Responsory in choir, the antiphon of Psalm 146 and the antiphon at the Magnificat proper to this day (Liber Vesperalis, 1939, pp. 49–51).'))
    set_main(d, 'Hymnus', [HYMN, HYMN_NOTE])
    set_main(d, 'Responsorium in choro', [resp('Revela oculos meos: et considerabo mirabilia', 'Open my eyes: and I will consider the wondrous things',
        'Beati qui scrutantur testimonia ejus; in toto corde exquirunt eum.', 'Blessed are they that search His testimonies: that seek Him with their whole heart.',
        'De lege tua, Domine.', 'Of Your law, O Lord.')])
    i1, i2 = ant('Incipite Domino * in confessione, psallite Deo nostro in cithara; quia Deus noster manifeste veniet.',
                 'Begin to the Lord * with praise, sing to our God upon the harp; for our God shall come manifestly.')
    for m, x in enumerate(d):
        if 'prayer' in x and x['prayer']['la'] == 'Ant. Deo nostro.': d[m] = i1
        if 'prayer' in x and x['prayer']['la'].startswith('Ant. Deo nostro jucunda'): d[m] = i2
    m1, m2 = ant('Suscepit Israel * puerum suum: recordatus Dominus misericordiæ suæ.', 'He has received Israel * His servant: the Lord being mindful of His mercy.')
    for m, x in enumerate(d):
        if 'prayer' in x and x['prayer']['la'] == 'Ant. Sanctum nomen.': d[m] = m1
        if 'prayer' in x and x['prayer']['la'].startswith('Ant. Sanctum nomen Domini'): d[m] = m2
    assert sum(1 for x in d if x in (i1, i2, m1, m2)) == 4
    return d

# ---------- the Saturday of week V, Sunday VI, and the ferias "de Exceptato" (pp. 77-89) ----------
def blk(d, la): return next(x for x in d if 'h' in x and x['h']['la'] == la)
def after(d, la): i = d.index(blk(d, la)); return d[i + 1]
PS113 = v0[35:38]  # Psalmus 113 with its Gloria (vesp-0)
assert PS113[0]['h']['la'] == 'Psalmus 113.'
V1 = V[1]; NAT1 = load('vesp-nat1')
PS114 = [h('Psalmus 114.', 'Psalm 114'), after(V1, 'Psalmus 114.')]
PS133 = [blk(NAT1, 'Psalmus 133.'), after(NAT1, 'Psalmus 133.')]
PS116 = [blk(NAT1, 'Psalmus 116.'), after(NAT1, 'Psalmus 116.')]
KY12 = p(' '.join(['Kyrie eleison.'] * 12), ' '.join(['Lord, have mercy.'] * 12))
MYST = p("""Mysterium Ecclesiæ,
Hymnum Christo referimus,
Quem genuit Puerpera,
Verbum Patris in Filio.
Sola in sexu fœmina
Electa es in sæculo,
Quæ meruisti Dominum
Sanctum portare in utero.
Vates antiqui temporis
Prædixerat quod factum est,
Quia Virgo conciperet
Et pareret Emmanuel.
Mysterium hoc magnum est,
Mariæ quod concessum est,
Ut Deum, per quem omnia,
Ex se videret progredi.
Vere gratia plena es,
Et gloriosa permanes;
Quia ex te natus est Christus,
Per quem facta sunt omnia.
Pastores, qui audierant
Cantari Deo gloriam,
Cucurrerunt in Bethlehem,
Natum videre Dominum.
Sic Magi ab ortu solis,
Per sideris indicium,
Portantes typum gentium,
Primi obtulerunt munera.
Rogemus ergo, populi,
Dei Matrem et Virginem,
Ut ipsa nobis impetret
Pacem et indulgentiam.
Jesu, tibi sit gloria,
Qui natus es de Virgine,
Cum Patre et almo Spiritu
In sempiterna sæcula.
Amen.""", """The mystery of the Church:
We sing a hymn to Christ,
Whom the Virgin Mother bore,
The Word of the Father in the Son.
Alone of all women
You were chosen in the world,
Who were found worthy to carry
The holy Lord in your womb.
The prophet of olden time
Foretold what has come to pass:
That a Virgin should conceive
And bring forth Emmanuel.
Great is this mystery,
Which was granted to Mary:
That she should see God, by whom are all things,
Come forth from herself.
Truly you are full of grace,
And you remain in glory;
For of you was Christ born,
By whom all things were made.
The shepherds, who had heard
Glory sung to God,
Ran to Bethlehem
To see the new-born Lord.
So the Magi from the rising of the sun,
Led by the sign of the star,
Bearing the figure of the nations,
Were the first to offer gifts.
Let us then, O peoples, pray
To the Mother of God and Virgin,
That she may obtain for us
Peace and pardon.
Glory be to You, O Jesus,
Who were born of the Virgin,
With the Father and the loving Spirit,
For everlasting ages.
Amen.""")
MYST_NOTE = r('The hymn of the Office “de Incarnatione” (p. 77).')
def ant_in_choro(a): return [h('Antiphona in choro', 'Antiphon in choir'), p('Ant. ' + a[0].replace(' *', ''), 'Ant. ' + a[1].replace(' *', ''))]

# Sunday VI (pp. 80-85), and the parts the ferias take from it.
S6 = dict(
  ant_choro=('Jerusalem, * surge, et sta in alto, et vide jucunditatem, quæ veniet tibi a Deo tuo.',
             'Jerusalem, * arise, and stand on high, and behold the joy that shall come to you from your God.'),
  resp_choro=resp('Per Gabrielis Angeli os nunciatum est Virgini Mariæ, et Verbum concepit e cælo:', 'By the mouth of the Angel Gabriel it was announced to the Virgin Mary, and she conceived the Word from heaven:',
                  'Spiritus Sanctus in te ingreditur, et virtus Altissimi obumbrabit tibi.', 'The Holy Spirit comes upon you, and the power of the Most High shall overshadow you.',
                  'Et illum suscepit modicus uterus, cui parvus fuerat mundus.', 'And a little womb received Him for whom the world had been too small.'),
  ant_ps=('Ecce Dominus sedet * super nubem levem, et venit in Ægyptum.', 'Behold, the Lord sits * upon a swift cloud, and comes into Egypt.'),
  or1=('Preces populi tui, quæsumus, Domine, clementer exaudi et concede propitius: ut gloriosum Unigeniti tui Adventum, per intercessionem beatæ et gloriosæ semper Virginis Mariæ, cum omni pace et gaudio celebremus.',
       'Mercifully hear, we pray, O Lord, the prayers of Your people, and graciously grant that, by the intercession of the blessed and glorious ever-Virgin Mary, we may celebrate the glorious Coming of Your Only-begotten with all peace and joy.', 'pe'),
  magn=('Beata es, Maria, * quæ credidisti; perficientur in te, quæ dicta sunt a Domino.', 'Blessed are you, Mary, * who have believed; those things shall be accomplished in you that were spoken by the Lord.'),
  or2=('Deus, qui de beatæ Mariæ Virginis utero Verbum tuum, Angelo nunciante, carnem suscipere voluisti: præsta supplicibus tuis: ut, qui vere eam Dei Genitricem credimus, ejus apud te intercessionibus adjuvemur.',
       'O God, who willed that Your Word, at the message of the Angel, should take flesh in the womb of the blessed Virgin Mary: grant to us Your suppliants that we who believe her to be truly the Mother of God may be helped by her intercession with You.', 'pe'),
  ps1=('Veniet ex Sion * Salvator omnium, qui eripiat, et avertat impietatem ab Jacob.', 'There shall come out of Sion * the Saviour of all, to deliver, and to turn away ungodliness from Jacob.'),
  bapt=resp('Ecce veniet Dominus, protector noster, sanctus Israel,', 'Behold, the Lord shall come, our protector, the Holy One of Israel,',
            'Ex Sion species decoris ejus, Deus noster manifeste veniet.', 'Out of Sion the loveliness of His beauty: our God shall come manifestly.',
            'Coronam regni habens in capite suo.', 'Having the crown of the kingdom on His head.'),
  or3=SUN[4]['or5'],
  ant4=('Universi, Domine, * qui te expectant, non confundentur.', 'None, O Lord, * that wait on You shall be confounded.'),
  ps4=('24', 'Ad te, Domine, levavi animam meam: * Deus meus, in te confido, non erubescam.\nNeque irrideant me inimici mei: * etenim universi qui te exspectant, non confundentur.\nConfundantur iniqua gerentes supervacue; vias tuas, Domine, notas fac mihi, * et semitas tuas edoce me.\nDirige me in veritate tua, et doce me; * quia tu es Deus salutaris meus, et te sustinui tota die.',
       'To You, O Lord, have I lifted up my soul: * in You, O my God, I put my trust; let me not be ashamed.\nNeither let my enemies laugh at me: * for none of them that wait on You shall be confounded.\nLet all them be confounded that act unjust things without cause; show, O Lord, Your ways to me, * and teach me Your paths.\nDirect me in Your truth, and teach me; * for You are God my Saviour, and on You have I waited all the day long.'),
  or4=('Excita, Domine, quæsumus, corda nostra ad præparandas Unigeniti tui vias: ut per ejus Adventum purificatis tibi mentibus servire mereamur.',
       'Stir up our hearts, we pray, O Lord, to prepare the ways of Your Only-begotten: that through His Coming we may be found worthy to serve You with purified minds.', 'qt'),
  ps2=('Veni, Domine, * et noli tardare, miserere nobis positis in sæculi finem.', 'Come, O Lord, * and do not delay; have mercy on us who are set at the end of the ages.'),
  or5=('Prope esto, Domine, omnibus expectantibus te in veritate: ut in Adventu Filii tui Domini nostri placitis tibi actibus præsentemur.',
       'Be near, O Lord, to all who wait for You in truth: that at the Coming of Your Son our Lord we may be presented to You with deeds pleasing to You.', 'qt'),
)
EXC_RULE = ('The proper Office of Advent called “de Exceptato” is always said in this sixth week of Advent, unless Christmas falls on a Tuesday or a Wednesday: '
            'then it is said in the fifth week (p. 85).')

def sunday6():
    s = S6
    a1, a2 = ant(*s['ant_ps']); m1, m2 = ant(*s['magn'])
    return OPEN + [r('Dominica VI Adventus: the solemn Office “de Incarnatione D. N. J. C.” (Liber Vesperalis, 1939, pp. 80–85).')] + LUC + ant_in_choro(s['ant_choro']) + [DV,
        h('Hymnus', 'The Hymn'), MYST, MYST_NOTE, DV,
        h('Responsorium in choro', 'Responsory in choir'), s['resp_choro'],
        h('Psalmi', 'The Psalms'), a1] + PS113 + [a2, KY, DV,
        h('Oratio I', 'Prayer I'), prayer(*s['or1']),
        DV, MAGH, m1, MAG, GP, m2, KY,
    ] + orat('II', s['or2']) + [
        DV, h('Psallenda I', 'Psallenda I'), psallenda(*s['ps1']),
        h('Responsorium in Baptisterio', 'Responsory at the Baptistery')] + by('a Not.') + [s['bapt'],
    ] + orat('III', s['or3']) + ps4_blocks(s) + [COMPL_A] + orat('IV', s['or4']) + [
        DV, h('Psallenda II', 'Psallenda II'), psallenda(*s['ps2']), COMPL_B,
    ] + orat('V', s['or5']) + [DV, r(EXC_RULE), KY] + TAIL

def sabbato5():
    """Saturday of week V: the solemn Office de Incarnatione (pp. 77-80)."""
    a1, a2 = ant('Ave, * Virgo Maria, gratia plena: Dominus tecum.', 'Hail, * Virgin Mary, full of grace: the Lord is with you.')
    m1, m2 = ant('Ecce * ancilla Domini, fiat mihi secundum verbum tuum.', 'Behold * the handmaid of the Lord; be it done to me according to your word.')
    return OPEN + [r('Sabbato hebdomadæ V Adventus: the solemn Office “de Incarnatione D. N. J. C.” (Liber Vesperalis, 1939, pp. 77–80). '
                     'When the Office de Exceptato is said in the fifth week (Christmas on a Tuesday or Wednesday), this Saturday has instead the Saturday de Exceptato (p. 89).')] + LUC + ant_in_choro(
        ('Ex Sion * species decoris ejus: Deus manifeste veniet, Deus noster, et non tardabit.', 'Out of Sion * the loveliness of His beauty: God shall come manifestly, our God, and shall not delay.')) + [DV,
        h('Hymnus', 'The Hymn'), MYST, MYST_NOTE, DV,
        h('Responsorium in choro', 'Responsory in choir')] + by('a subd.') + [
        resp('Sicut cedrus exaltata sum in Libano, et sicut cypressus in monte Sion: quasi myrrha electa dedi', 'I was exalted like a cedar in Libanus, and as a cypress tree on mount Sion: like the choicest myrrh I yielded',
             'Myrrha, gutta et casia a vestimentis tuis, a gradibus eburneis, ex quibus te delectaverunt:', 'Myrrh and stacte and cassia perfume your garments, from the ivory houses, out of which they have made you glad:',
             'Suavitatis odorem.', 'A sweet odour.'),
        h('Psalmi', 'The Psalms'), a1] + PS114 + PS133 + PS116 + [GP, a2,
        r('The three psalms are said under one Gloria Patri (“cum unico Gloria”).'), KY, DV,
        h('Oratio I', 'Prayer I'), prayer('Aspice de cælo, Deus, et veni et multiplica fidem populi tui: ut per te sequatur augmentum, per quem sumpsit initium.',
                                          'Look down from heaven, O God, and come, and increase the faith of Your people: that it may grow through You, through whom it had its beginning.', 'qv'),
        DV, MAGH, m1, MAG, GP, m2, KY,
    ] + orat('II', ('Conscientias nostras, quæsumus, omnipotens Deus, quotidie visitando purifica: ut veniens Filius tuus Dominus noster paratam sibi in nobis inveniat mansionem.',
                    'Cleanse our consciences, we pray, almighty God, by visiting them day by day: that Your Son our Lord, when He comes, may find in us a dwelling prepared for Himself.', 'qt')) + [
        DV, h('Psallenda', 'Psallenda'), psallenda('Spiritus Sanctus * in te descendit, Maria; ne timeas: habes in utero Filium Dei.',
                                                   'The Holy Spirit * has come down upon you, Mary; fear not: you have in your womb the Son of God.'), COMPL_B,
    ] + orat('III', ('Protege, quæsumus, Domine, famulos tuos subsidiis pacis: et beatæ Mariæ patrociniis confidentes, a cunctis hostibus nos redde securos.',
                     'Protect Your servants, we pray, O Lord, with the helps of peace: and make us, who trust in the patronage of blessed Mary, safe from all enemies.', 'pd')) + [DV, KY] + TAIL

FERIA = {1: 'Feria II', 2: 'Feria III', 3: 'Feria IV', 4: 'Feria V', 5: 'Feria VI', 6: 'Sabbato'}
def exceptato(wd, c):
    """A feria de Exceptato: the weekday Vespers of the psalter with the parts the book names (pp. 85-89)."""
    d = copy.deepcopy(V[wd])
    d.insert(2, r(f'{c["name"]}: {c["rule"]} (Liber Vesperalis, 1939, {c["page"]}).'))
    if 'ant_choro' in c:
        at = heads(d)['Hymnus']
        while 'prayer' in d[at - 1] and common(d[at - 1]): at -= 1
        d[at:at] = ant_in_choro(c['ant_choro'])
    set_main(d, 'Hymnus', [HYMN, HYMN_NOTE])
    set_main(d, 'Responsorium in choro', [c['resp_choro']])
    for k, (la, en) in c.get('psant', {}).items():  # proper antiphons of some psalms
        q = heads(d)[f'Psalmus {k}.']
        a1, a2 = ant(la, en)
        assert d[q - 1]['prayer']['la'].startswith('Ant.') and d[q + 3]['prayer']['la'].startswith('Ant.'), k
        d[q - 1], d[q + 3] = a1, a2
    set_main(d, 'Oratio I', [prayer(*c['or1'])])
    m1, m2 = ant(*c['magn'])
    q = heads(d)['Canticum B. M. V. (Luc. 1)']
    e = next(m for m in range(q + 1, len(d)) if 'h' in d[m])
    a = [m for m in range(q + 1, e) if 'prayer' in d[m] and d[m]['prayer']['la'].startswith('Ant.')]
    assert len(a) == 2, (wd, a)
    d[a[0]], d[a[1]] = m1, m2
    set_main(d, 'Oratio II', [prayer(*c['or2'])])
    if 'bapt' not in c:  # the short form: after the second prayer, ℣. Dominus vobiscum, Kyrie and the end
        q = heads(d)['Oratio II']
        return d[:q + 2] + [DV, c.get('kyrie', KY)] + TAIL
    set_main(d, 'Psallenda (Responsorium in Baptisterio)', [c['bapt']])
    set_main(d, 'Oratio III', [prayer(*c['or3'])])
    q = heads(d)['Psalmi versus quatuor']
    e = next(m for m in range(q + 1, len(d)) if 'prayer' in d[m] and d[m]['prayer']['la'].startswith('Completorium'))
    d[q:e] = ps4_blocks(c)
    set_main(d, 'Oratio IV', [prayer(*c['or4'])])
    return d

EXC = {
 'f1': (1, dict(name='Feria II de Exceptato', page='p. 85', kyrie=KY12,
   rule='Lucernarium of the weekday, Hymn Conditor alme, the Responsory in choir “Quoniam Rex” (p. 61), the antiphons and psalms of Monday, the prayers and Magnificat antiphon proper; after the second prayer, Kyrie twelve times and the end',
   resp_choro=SUN[2]['sat']['resp_choro'],
   or1=('Excita, quæsumus, Domine, potentiam tuam, et veni: ut ab imminentibus peccatorum nostrorum periculis, te mereamur protegente eripi, et te liberante salvari.',
        'Stir up Your might, we pray, O Lord, and come: that under Your protection we may be found worthy to be rescued from the threatening dangers of our sins, and by Your deliverance to be saved.', 'qv'),
   magn=SUN[2]['magn'], or2=SUN[2]['or5'])),
 'f2': (2, dict(name='Feria III de Exceptato', page='p. 85', kyrie=KY12,
   rule='Lucernarium of the weekday, Hymn Conditor alme, the Responsory in choir “Exiet virga” (p. 62), the antiphons and psalms of Tuesday, the prayers and Magnificat antiphon proper; after the second prayer, Kyrie twelve times and the end',
   resp_choro=SUN[3]['resp_choro'],
   or1=('Concede, quæsumus, omnipotens Deus: ut, qui sub peccati jugo ex vetusta servitute deprimimur, expectata unigeniti Filii tui nova Nativitate liberemur.',
        SUN[5]['or4'][1], 'qt'),
   magn=SUN[3]['magn'], or2=SUN[4]['or3'])),
 'f3': (3, dict(name='Feria IV de Exceptato', page='p. 86',
   rule='Lucernarium of the weekday, Hymn Conditor alme, the Responsory in choir “Non auferetur” (p. 67), the antiphons and psalms of Wednesday, the prayers and Magnificat antiphon proper; after the second prayer, Kyrie and the end',
   resp_choro=SUN[4]['resp_choro'], or1=SUN[3]['or4'], magn=SUN[4]['magn'], or2=SUN[4]['or5'])),
 'f4': (4, dict(name='Feria V de Exceptato', page='pp. 86–88',
   rule='the Vespers of Thursday, with Hymn Conditor alme, the Responsory in choir “Ecce apparebit” (p. 72), its own first and fifth antiphons, and the rest proper',
   resp_choro=SUN[5]['resp_choro'],
   psant={131: ('Non demus somnum oculis, * aut requiem temporibus, donec inveniamus locum Domino.', 'Let us not give sleep to our eyes, * nor rest to our temples, until we find a place for the Lord.'),
          136: ('Quomodo * cantabimus canticum Domini in terra aliena?', 'How * shall we sing the song of the Lord in a strange land?')},
   or1=('Preces populi tui, quæsumus, Domine, clementer exaudi: ut, qui pro peccatis nostris juste affligimur, pietatis tuæ visitatione consolemur.',
        'Mercifully hear, we pray, O Lord, the prayers of Your people: that we who are justly afflicted for our sins may be comforted by the visitation of Your goodness.', 'qv'),
   magn=SUN[5]['magn'], or2=(S6['or5'][0], S6['or5'][1], 'pe'), bapt=SUN[5]['bapt'], or3=SUN[5]['or5'],
   ant4=SUN[5]['ant4'], ps4=SUN[5]['ps4'],
   or4=('Præsta, quæsumus, omnipotens Deus: ut Filii tui ventura solemnitas et præsentis nobis vitæ remedia conferat, et præmia concedat æterna.',
        'Grant, we pray, almighty God: that the coming feast of Your Son may bring us remedies for this present life, and bestow on us everlasting rewards.', 'pe'))),
 'f5': (5, dict(name='Feria VI de Exceptato', page='p. 88',
   rule='the Vespers of Friday, with Hymn Conditor alme, the Responsory in choir “Per Gabrielis Angeli” (p. 81), and the rest proper',
   resp_choro=S6['resp_choro'],
   or1=('Concede, quæsumus, omnipotens Deus: ut magnæ festivitatis ventura solemnia prospero celebremus effectu, pariterque reddamur et intenti cælestibus disciplinis, et de nostris temporibus lætiores.',
        'Grant, we pray, almighty God, that we may celebrate with happy outcome the coming solemnity of the great feast, and be made both attentive to heavenly teaching and more joyful in our own times.', 'pd'),
   magn=S6['magn'],
   or2=('Largire famulis tuis, quæsumus, Domine, fidei et securitatis augmentum: ut, qui de Nativitate Domini nostri gloriantur, et adversa mundi, te gubernante, non sentiant, et quæ temporaliter celebrare desiderant, sine fine percipiant.',
        'Bestow, we pray, O Lord, on Your servants an increase of faith and of safety: that those who glory in the Nativity of our Lord may, under Your guidance, not feel the adversities of the world; and may receive without end what they long to celebrate in time.', 'pe'),
   bapt=SUN[4]['bapt'], or3=SUN[3]['or5'], ant4=SUN[4]['ant4'], ps4=SUN[4]['ps4'],
   or4=('Concede, quæsumus, omnipotens Deus: ut, qui sub peccati jugo ex vetusta servitute deprimimur, expectata Unigeniti tui nova Nativitate liberemur.',
        'Grant, we pray, almighty God: that we who are weighed down by the old bondage under the yoke of sin may be set free by the awaited new Nativity of Your Only-begotten.', 'pe'))),
 'sab': (6, dict(name='Sabbato de Exceptato', page='p. 89',
   rule='the Vespers of Saturday, with the antiphon in choir “Ex Sion” (p. 77), Hymn Conditor alme, the Responsory in choir “Per Gabrielis Angeli” (p. 81), and the rest from the Saturday of week V and from Sunday VI. '
        'When the Office de Exceptato is said in the fifth week, this is the Office of the Saturday of that week',
   ant_choro=('Ex Sion * species decoris ejus: Deus manifeste veniet, Deus noster, et non tardabit.', 'Out of Sion * the loveliness of His beauty: God shall come manifestly, our God, and shall not delay.'),
   resp_choro=S6['resp_choro'],
   or1=('Aspice de cælo, Deus, et veni et multiplica fidem populi tui: ut per te sequatur augmentum, per quem sumpsit initium.',
        'Look down from heaven, O God, and come, and increase the faith of Your people: that it may grow through You, through whom it had its beginning.', 'qv'),
   magn=S6['magn'], or2=S6['or4'], bapt=S6['bapt'],
   or3=('Conscientias nostras, quæsumus, omnipotens Deus, quotidie visitando purifica: ut veniens Filius tuus Dominus noster paratam sibi in nobis inveniat mansionem.',
        'Cleanse our consciences, we pray, almighty God, by visiting them day by day: that Your Son our Lord, when He comes, may find in us a dwelling prepared for Himself.', 'qt'),
   ant4=S6['ant4'], ps4=S6['ps4'], or4=S6['or5'])),
}
# Monday after Sunday VI when Christmas falls on the Wednesday (p. 89).
EXC['f1b'] = (1, dict(EXC['f1'][1], name='Feria II post Dominicam VI', page='p. 89', kyrie=None,
   rule='when Christmas falls on the Wednesday after Sunday VI (the Office de Exceptato having been said in week V): as on Feria II de Exceptato as far as the second prayer, then the rest from Sunday VI',
   bapt=S6['bapt'], or3=SUN[4]['or5'], ant4=S6['ant4'], ps4=S6['ps4'], or4=S6['or5']))

save('vesp-adv1-sab', sabbato1())
for n in SUN:
    save(f'vesp-adv{n}-dom', sunday(n))
    for wd in range(1, 7 if 'sat' in SUN[n] else 6): save(f'vesp-adv{n}-f{wd}', feria(n, wd))
save('vesp-adv5-f6', sabbato5())
save('vesp-adv6-dom', sunday6())
for k, (wd, c) in EXC.items(): save(f'vesp-exc-{k}', exceptato(wd, c))
print('built', 1 + 7 * len(SUN) - sum('sat' not in x for x in SUN.values()))
