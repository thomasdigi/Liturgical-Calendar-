import json, sys
root = sys.argv[1]
v0 = json.load(open(f'{root}/web/ambrosian/vesp-0.json'))
def find(pred):
    for x in v0:
        if pred(x): return x
    raise SystemExit('missing')
DV = find(lambda x: 'prayer' in x and x['prayer']['la'].startswith('℣. Dominus vobiscum'))
KY = find(lambda x: 'prayer' in x and x['prayer']['la'].startswith('Kyrie eleison'))
GP = find(lambda x: 'prayer' in x and x['prayer']['la'].startswith('Gloria Patri'))
MAG = find(lambda x: 'prayer' in x and x['prayer']['la'].startswith('Magnificat anima'))
MAGH = find(lambda x: 'h' in x and x['h']['la'].startswith('Canticum'))
i = v0.index(find(lambda x: 'h' in x and x['h']['la'] == 'Conclusio'))
TAIL = v0[i:]
OPEN = v0[:2]
PDN = ('\nPer eumdem Dominum nostrum Jesum Christum Filium tuum, qui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
       '\nThrough the same Jesus Christ, Your Son, our Lord, who lives and reigns with You in the unity of the Holy Spirit, God, for ever and ever.\n℟. Amen.')
QT = ('\nQui tecum vivit et regnat in unitate Spiritus sancti Deus, per omnia sæcula sæculorum.\n℟. Amen.',
      '\nWho lives and reigns with You in the unity of the Holy Spirit, God, for ever and ever.\n℟. Amen.')
def h(la, en): return {'h': {'la': la, 'en': en}}
def r(en): return {'rubric': {'en': en}}
def p(la, en): 
    assert la.count('\n') == en.count('\n'), la[:40]
    return {'prayer': {'la': la, 'en': en}}
def orat(n, la, en, end):
    return [DV, h(f'Oratio {n}', f'Prayer {n}'), p(la + end[0], en + end[1])]

HYMN_LA = """Intende, qui regis Israel,
Super Cherubim qui sedes,
Appare Ephrem coram, excita
Potentiam tuam, et veni.
Veni, Redemptor gentium,
Ostende partum Virginis:
Miretur omne sæculum:
Talis decet partus Deum.
Non ex virili semine,
Sed mystico spiramine
Verbum Dei factum est caro,
Fructusque ventris floruit.
Alvus tumescit Virginis,
Claustrum pudoris permanet:
Vexilla virtutum micant,
Versatur in templo Deus.
Procedit e thalamo suo,
Pudoris aula regia,
Geminæ gigas substantiæ,
Alacris ut currat viam.
Egressus ejus a Patre,
Regressus ejus ad Patrem,
Excursus usque ad inferos,
Recursus ad sedem Dei.
Æqualis æterno Patri,
Carnis tropæo cingere:
Infirma nostri corporis
Virtute firmans perpeti.
Præsepe jam fulget tuum,
Lumenque nox spirat novum,
Quod nulla nox interpolet,
Fideque jugi luceat.
Jesu, tibi sit gloria,
Qui natus es de Virgine,
Cum Patre et almo Spiritu
In sempiterna sæcula.
Amen."""
HYMN_EN = """Give ear, You who rule Israel,
You who sit above the Cherubim,
Appear before Ephraim, stir up
Your might, and come.
Come, Redeemer of the nations,
Show forth the Virgin's child-bearing:
Let every age marvel:
Such a birth befits God.
Not of the seed of man,
But by the hidden breath of the Spirit
The Word of God was made flesh,
And the fruit of the womb has flowered.
The Virgin's womb grows great,
The bar of her chastity remains:
The banners of the virtues shine,
God dwells in His temple.
He goes forth from His bridal chamber,
The royal hall of chastity,
A giant of twofold nature,
Eager to run His course.
His going forth is from the Father,
His return is to the Father,
His going out reaches down to hell,
His coming back to the throne of God.
Equal to the eternal Father,
Gird Yourself with the trophy of the flesh:
Strengthening the weakness of our body
With power that never fails.
Your manger now shines bright,
And the night breathes a new light,
Which no night may break,
And which may shine with lasting faith.
Jesus, glory be to You,
Who were born of the Virgin,
With the Father and the loving Spirit,
For everlasting ages.
Amen."""

HYMN = [DV, h('Hymnus', 'The Hymn'), p(HYMN_LA, HYMN_EN),
        r('This hymn is said until the Epiphany, unless the Office is of a saint. The first stanza, “Intende, qui regis Israel”, is sung to its own melody; “Amen” is sung at the end.')]

PS84A_LA = """Benedixisti, Domine, terram tuam: * avertisti captivitatem ab Jacob.
Remisisti iniquitatem plebis tuæ: * operuisti omnia peccata eorum.
Mitigasti omnem iram tuam: * avertisti ab ira indignationis tuæ.
Converte nos, Deus salutaris noster, * et averte iracundiam tuam a nobis.
Ne in æternum irascaris nobis, * aut extendas iram tuam a generatione et progenie.
Deus, tu convertens vivificabis nos; * et plebs tua lætabitur in te."""
PS84A_EN = """Lord, You have blessed Your land: * You have turned away the captivity of Jacob.
You have forgiven the iniquity of Your people: * You have covered all their sins.
You have softened all Your anger: * You have turned away from the wrath of Your indignation.
Turn us, O God our Saviour, * and turn away Your anger from us.
Be not angry with us for ever, * nor stretch out Your wrath from generation to generation.
O God, You will turn and bring us to life; * and Your people shall rejoice in You."""
PS133_LA = """Ecce nunc benedicite Dominum, * omnes servi Domini.
Qui statis in domo Domini, * in atriis domus Dei nostri.
In noctibus extollite manus vestras in sancta, * et benedicite Dominum.
Benedicat te Dominus ex Sion, * qui fecit cælum et terram."""
PS133_EN = """Behold, now bless the Lord, * all you servants of the Lord.
You who stand in the house of the Lord, * in the courts of the house of our God.
In the nights lift up your hands to the holy places, * and bless the Lord.
May the Lord bless you out of Sion, * He who made heaven and earth."""
PS116_LA = """Laudate Dominum, omnes gentes, * et collaudate eum, omnes populi.
Quoniam confirmata est super nos misericordia ejus, * et veritas Domini manet in æternum."""
PS116_EN = """Praise the Lord, all you nations, * and praise Him together, all you peoples.
For His mercy is made firm upon us, * and the truth of the Lord remains for ever."""
PS84B_LA = """Ostende nobis, Domine, misericordiam tuam; * et salutare tuum da nobis.
Audiam quid loquatur in me Dominus Deus; quoniam loquetur pacem in plebem suam, * et super sanctos suos, et in eos qui convertuntur coram ipso.
Verumtamen prope timentes eum salutare ipsius, * ut inhabitet gloria in terra nostra.
Misericordia et veritas obviaverunt sibi; * justitia et pax complexæ sunt se.
Veritas de terra orta est, * et justitia de cælo prospexit.
Etenim Dominus dabit benignitatem; * et terra nostra dabit fructum suum.
Justitia ante eum ambulabit, * et ponet in via gressus suos."""
PS84B_EN = """Show us, O Lord, Your mercy; * and grant us Your salvation.
I will hear what the Lord God speaks in me; for He will speak peace to His people, * and to His saints, and to those who turn before Him.
Surely His salvation is near to those who fear Him, * that glory may dwell in our land.
Mercy and truth have met each other; * justice and peace have embraced.
Truth has sprung out of the earth, * and justice has looked down from heaven.
For the Lord will give goodness; * and our earth shall yield its fruit.
Justice shall walk before Him, * and shall set His steps in the way."""

COMPL_A = p('Completorium I. Regnum tuum, Domine, alleluja, et dominatio tua in omni generatione et progenie. Alleluja, alleluja.\nCompletorium II. Benedictus es, Domine Deus patrum nostrorum, et laudabilis et gloriosus in sæcula.\nKyrie eleison. Kyrie eleison. Kyrie eleison.',
            'Completorium I. Your kingdom, O Lord, alleluia, and Your dominion is in every generation and offspring. Alleluia, alleluia.\nCompletorium II. Blessed are You, O Lord, God of our fathers, and worthy to be praised and glorified for ever.\nLord, have mercy. Lord, have mercy. Lord, have mercy.')
COMPL_B = p('Completorium I. Quoniam tu illuminas lucernam meam, Domine: Deus meus, illumina tenebras meas.\nCompletorium II. Benedictus es, Domine Deus patrum nostrorum, et laudabilis et gloriosus in sæcula.\nKyrie eleison. Kyrie eleison. Kyrie eleison.',
            'Completorium I. For You light my lamp, O Lord: my God, enlighten my darkness.\nCompletorium II. Blessed are You, O Lord, God of our fathers, and worthy to be praised and glorified for ever.\nLord, have mercy. Lord, have mercy. Lord, have mercy.')
# Use vesp-0's own wording of the Completoria if present.
for x in v0:
    if 'prayer' in x and x['prayer']['la'].startswith('Completorium I. Regnum'): COMPL_A = x
    if 'prayer' in x and x['prayer']['la'].startswith('Completorium I. Quoniam'): COMPL_B = x

def mag(ant_la, ant_en, double=False):
    out = [DV, MAGH, p('Ant. ' + ant_la, 'Ant. ' + ant_en)]
    if double: out.append(r('A double antiphon (“duplex”): it is said whole at the beginning and again at the end. If these Vespers fall on a Sunday, it is not said double, but like the other antiphons.'))
    return out + [MAG, GP, p('Ant. ' + ant_la, 'Ant. ' + ant_en), KY]

V1 = OPEN + [
  h('Lucernarium', 'Lucernarium'),
  p('℟. Paravi lucernam Christo meo: inimicos ejus induam confusione. * Super ipsum autem florebit sanctificatio mea.\n℣. Memento, Domine, David, et omnis mansuetudinis ejus. * Super ipsum autem florebit sanctificatio mea.\n℟. Paravi lucernam Christo meo: inimicos ejus induam confusione. * Super ipsum autem florebit sanctificatio mea.',
    '℟. I have prepared a lamp for my Christ: His enemies I will clothe with confusion. * But upon Him shall my sanctification flourish.\n℣. O Lord, remember David, and all his meekness. * But upon Him shall my sanctification flourish.\n℟. I have prepared a lamp for my Christ: His enemies I will clothe with confusion. * But upon Him shall my sanctification flourish.'),
  r('If the Vigil falls on a Sunday, the antiphon in choir “Jerusalem surge” (p. 80) is said.'),
] + HYMN + [
  DV, h('Responsorium in choro', 'Responsory in choir'),
  r('Begun by the archdeacon.'),
  p('℟. Præsepe jam fulget tuum, lumenque nox spirat novum: * Veni, Redemptor gentium, ostende partum Virginis.\n℣. Non ex virili semine, sed divino spiramine. * Veni, Redemptor gentium, ostende partum Virginis.',
    '℟. Your manger now shines bright, and the night breathes a new light: * Come, Redeemer of the nations, show forth the Virgin\'s child-bearing.\n℣. Not of the seed of man, but by the breath of God. * Come, Redeemer of the nations, show forth the Virgin\'s child-bearing.'),
  h('Psalmi', 'Psalms'),
  p('Ant. Veniet ex Sion, * qui eripiat et avertat impietatem ab Jacob.', 'Ant. He shall come out of Sion, * who shall deliver, and turn away ungodliness from Jacob.'),
  h('Ex Psalmo 84.', 'From Psalm 84'), p(PS84A_LA, PS84A_EN),
  h('Psalmus 133.', 'Psalm 133'), p(PS133_LA, PS133_EN),
  h('Psalmus 116.', 'Psalm 116'), p(PS116_LA, PS116_EN), GP,
  p('Ant. Veniet ex Sion, qui eripiat et avertat impietatem ab Jacob.', 'Ant. He shall come out of Sion, who shall deliver, and turn away ungodliness from Jacob.'),
  r('The book does not print the repeat of the antiphon after the psalms (check).'),
  KY,
] + orat('I', 'Tribue nobis, quæsumus, omnipotens Deus: ut qui Unigenitum tuum, manentem in tua gloria Deum, in carne nostri corporis natum per sacrosanctam Mariam Virginem confitentur, nulla possint adversa schismaticorum opinione perverti.',
         'Grant us, we pray, almighty God: that we who confess that Your Only-begotten, abiding as God in Your glory, was born in the flesh of our body of the most holy Virgin Mary, may not be led astray by any opposing opinion of schismatics.', PDN) + [
  p('Ant. Veni, Redemptor gentium, * ostende partum Virginis.', 'Ant. Come, Redeemer of the nations, * show forth the Virgin\'s child-bearing.'),
  h('Ex Psalmo 84.', 'From Psalm 84'), p(PS84B_LA, PS84B_EN), GP,
  p('Ant. Veni, Redemptor gentium, ostende partum Virginis.', 'Ant. Come, Redeemer of the nations, show forth the Virgin\'s child-bearing.'),
  KY,
] + orat('II', 'Da, quæsumus, Domine, populo tuo inviolabilis fidei firmitatem: ut qui Unigenitum tuum, in tua gloria tecum sempiternum, in veritate nostri corporis natum de Matre Virgine confitentur, et a præsentibus liberentur adversis, et mansuris gaudiis inserantur.',
         'Grant, we pray, O Lord, to Your people the strength of an unbroken faith: that those who confess that Your Only-begotten, everlasting with You in Your glory, was born in the truth of our body of the Virgin Mother, may be freed from present troubles and brought into joys that last.', PDN) + \
  mag('Hodie scietis, * quia veniet Dominus; et mane videbitis gloriam Dei.', 'Today you shall know * that the Lord will come; and in the morning you shall see the glory of God.', True) + \
  orat('III', 'Deus, qui nos redemptionis nostræ annua expectatione lætificas: præsta; ut Unigenitum tuum, quem Redemptorem læti suscipimus, venientem quoque Judicem securi videamus.',
        'O God, who gladden us by the yearly awaiting of our redemption: grant that we, who joyfully receive Your Only-begotten as our Redeemer, may also behold Him without fear when He comes as our Judge.', QT) + [
  DV,
  h('Psallenda I', 'Psallenda I'),
  r('If these Vespers fall on a Sunday, two Psallendae and Completoria are said, without the Responsory at the Baptistery, from the Sixth Sunday of Advent, as follows. The book does not say what is done on other days (check).'),
  p('Veniet ex Sion Salvator omnium, qui eripiat et avertat impietatem ab Jacob.\nGloria Patri. Sicut erat.\nVeniet ex Sion Salvator omnium, qui eripiat et avertat impietatem ab Jacob.',
    'The Saviour of all shall come out of Sion, to deliver, and to turn away ungodliness from Jacob.\nGlory be to the Father. As it was.\nThe Saviour of all shall come out of Sion, to deliver, and to turn away ungodliness from Jacob.'),
  COMPL_A,
] + orat('IV', 'Deus, qui hunc diem sacratissimum per Incarnationem Verbi tui, et partum Mariæ Virginis consecrasti: da populis tuis in hac celebritate consortium: ut qui tua gratia sunt redempti, tua sint protectione securi.',
         'O God, who have hallowed this most holy day by the Incarnation of Your Word and the child-bearing of the Virgin Mary: grant Your peoples fellowship in this feast: that those who are redeemed by Your grace may be safe under Your protection.', PDN) + [
  DV,
  h('Psallenda II', 'Psallenda II'),
  p('Veni, Domine, et noli tardare, miserere nobis positis in sæculi finem.\nGloria Patri. Sicut erat.\nVeni, Domine, et noli tardare, miserere nobis positis in sæculi finem.',
    'Come, O Lord, and do not delay, have mercy on us who are placed at the end of the age.\nGlory be to the Father. As it was.\nCome, O Lord, and do not delay, have mercy on us who are placed at the end of the age.'),
  COMPL_B,
] + orat('V', 'Deus, qui humanæ substantiæ dignitatem mirabiliter condidisti, et mirabilius reformasti: da nobis Jesu Christi Filii tui divinitatis esse consortes, qui humanitatis nostræ fieri dignatus est particeps.',
         'O God, who wonderfully created the dignity of human nature, and still more wonderfully restored it: grant us to share in the divinity of Jesus Christ Your Son, who deigned to become a partaker of our humanity.', QT) + [DV] + TAIL

V2 = OPEN + [
  h('Lucernarium', 'Lucernarium'),
  find(lambda x: 'prayer' in x and x['prayer']['la'].startswith('℟. Quoniam tu illuminas')),
  h('Antiphona in choro', 'Antiphon in choir'),
  p('Lætamini, cæli, * simul cum eo; et adorent eum omnes Angeli Dei.', 'Rejoice, O heavens, * together with Him; and let all the Angels of God adore Him.'),
] + HYMN[:3] + [
  DV, h('Responsorium in choro', 'Responsory in choir'),
  r('Begun by the subdeacon.'),
  p('℟. Hodie nobis Dominus advenit: * Venite, populi, collaudemus Filium Dei.\n℣. Illuxit nobis lux veritatis, parens in mundo Unigeniti. * Venite, populi, collaudemus Filium Dei.',
    '℟. Today the Lord has come to us: * Come, you peoples, let us praise together the Son of God.\n℣. The light of truth has shone upon us, the Only-begotten appearing in the world. * Come, you peoples, let us praise together the Son of God.'),
  r('The book gives no psalms here: after the responsory it goes straight to the Magnificat (check). “parens” is read as “appearing” (from pareo); check.'),
] + mag('Beata es, * quæ credidisti.', 'Blessed are you, * who believed.') + \
  orat('I', 'Natum nobis, Domine, hodie Filium tuum annua festivitate celebrantes: præsta, quæsumus: ut cujus in terris gaudemus adventu, in sempiterna ejus gloria exsultemus.',
       'As we celebrate with yearly feast Your Son, O Lord, born for us today: grant, we pray, that we who rejoice at His coming on earth may exult in His everlasting glory.', QT) + [
  DV, h('Psallenda', 'Psallenda'),
  p('Joseph conturbatus est * de utero Virginis: Verbum caro factum est, et habitavit in nobis.\nGloria Patri. Sicut erat.\nJoseph conturbatus est de utero Virginis: Verbum caro factum est, et habitavit in nobis.',
    'Joseph was troubled * about the Virgin\'s womb: the Word was made flesh, and dwelt among us.\nGlory be to the Father. As it was.\nJoseph was troubled about the Virgin\'s womb: the Word was made flesh, and dwelt among us.'),
  COMPL_B,
] + orat('II', 'Concede, quæsumus, omnipotens Deus: ut Salutare tuum, nova cælorum luce mirabile, quod ad salutem mundi hodierna festivitate processit, nostris semper innovandis cordibus oriatur.',
         'Grant, we pray, almighty God: that Your Salvation, wonderful in the new light of the heavens, which on this day\'s feast came forth for the salvation of the world, may ever rise in our hearts, which need to be made new.', QT) + [
  DV, r('After these Vespers, Vespers of St Stephen the Protomartyr are also said.')] + TAIL

for name, d in (('vesp-nat1', V1), ('vesp-nat2', V2)):
    json.dump(d, open(f'{root}/web/ambrosian/{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(d))
