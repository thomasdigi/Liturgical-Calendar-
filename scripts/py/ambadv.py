# Ambrosian Vespers of Advent, from the Liber Vesperalis (Milan, 1939), pp. 49 ff., read from the page images.
# Builds web/ambrosian/vesp-adv*.json:
#   vesp-adv1-sab   Saturday before the first Sunday (pp. 49-51): Saturday Vespers with the Advent parts;
#   vesp-advN-dom   the Sunday (its whole Vespers, in the order of the book);
#   vesp-advN-fD    the weekdays of week N (D = 1 Monday ... 6 Saturday): the weekday Vespers with the
#                   Sunday's Hymn, Responsory in choir, prayers, Magnificat antiphon, Responsory at the
#                   Baptistery and the four psalm verses with their antiphon and Prayer V (p. 56).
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

save('vesp-adv1-sab', sabbato1())
for n in SUN:
    save(f'vesp-adv{n}-dom', sunday(n))
    for wd in range(1, 7 if 'sat' in SUN[n] else 6): save(f'vesp-adv{n}-f{wd}', feria(n, wd))
print('built', 1 + 7 * len(SUN) - sum('sat' not in x for x in SUN.values()))
