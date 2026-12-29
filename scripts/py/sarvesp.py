"""Sarum Vespers of the week (Breviarium ad usum Sarum, ed. Procter and Wordsworth, fasc. II, 1879, pp. 191-221).
Writes web/js/rites/sarum-vespers.js.  Usage: python3 -I -B scripts/py/sarvesp.py
The antiphons, chapters, hymns, versicles and rubrics are the book's (read from the archive.org scan text,
breviariumadusum02cath); the English of these is our own. The psalms and the Magnificat: the Vulgate from
Divinum Officium's Latin psalter (accents taken off, as the book prints them), and the Douay-Rheims English
from Divinum Officium's English psalter."""
import json, os, re, unicodedata

ROOT = os.path.join(os.path.dirname(__file__), '../..')
PS = ROOT + '/vendor/divinum-officium/web/www/horas/{}/Psalterium/Psalmorum/Psalm{}.txt'


def plain(s):
    return unicodedata.normalize('NFC', ''.join(c for c in unicodedata.normalize('NFD', s) if c != '\u0301'))


def psalm(n, a=None, b=None):
    """Psalm (or DO canticle file) n, Latin and English; a-b: only those verses (Psalm 118)."""
    out = []
    for lang in ('Latin', 'English'):
        lines = []
        for l in open(PS.format(lang, n), encoding='utf-8').read().split('\n'):
            l = l.strip()
            m = re.match(r'^\d+:(\d+)[a-z]?\s+(.*)$', l)
            if m:
                v, t = int(m.group(1)), m.group(2)
                if a and not (a <= v <= b): continue
            elif l and not l.startswith('(') and not l.startswith('!') and '*' in l:
                t = l  # the Quicumque has no verse numbers
            else:
                continue
            t = re.sub(r'^\([^)]*\)\s*', '', t)  # (Aleph), (Fit reverentia:)
            t = re.sub(r'\s*[‡†]\s*', ' ', t)
            t = re.sub(r'([:;,.!?])?\s*\*\s*', lambda m: (m.group(1) or (':' if lang == 'Latin' else '')) + ' ', t).strip()
            t = re.sub(r'\(\d+[a-z]?\)\s*', '', t).replace(' + ', ' ')
            if lang == 'Latin': t = plain(t)
            lines.append(t)
        out.append('\n'.join(lines))
    return out


ROMAN = {109: 'cix', 110: 'cx', 111: 'cxj', 112: 'cxij', 113: 'cxiij', 114: 'cxiiij', 115: 'cxv', 116: 'cxvj', 119: 'cxix', 120: 'cxx',
         121: 'cxxj', 122: 'cxxij', 123: 'cxxiij', 124: 'cxxiiij', 125: 'cxxv', 126: 'cxxvj', 127: 'cxxvij', 128: 'cxxviij', 129: 'cxxix',
         130: 'cxxx', 131: 'cxxxj', 132: 'cxxxij', 134: 'cxxxiiij', 135: 'cxxxv', 136: 'cxxxvj', 137: 'cxxxvij', 138: 'cxxxviij',
         139: 'cxxxix', 140: 'cxl', 141: 'cxlj', 143: 'cxliij', 144: 'cxliiij', 145: 'cxlv', 146: 'cxlvj', 147: 'cxlvij'}

# The days: psalms with their antiphons (Latin, English), the hymn, and the Magnificat antiphon.
DAYS = [
    ('dominica', 'In Dominicis diebus ad Vesperas', 'Sunday Vespers', [
        (109, 'Sede a dextris meis dixit Dominus Domino meo.', 'Sit at my right hand, said the Lord to my Lord.'),
        (110, 'Fidelia omnia mandata ejus: confirmata in seculum seculi.', 'All his commandments are faithful: confirmed for ever and ever.'),
        (111, 'In mandatis ejus volet nimis.', 'He shall delight exceedingly in his commandments.'),
        (112, 'Sit nomen Domini benedictum in secula.', 'Blessed be the name of the Lord for ever.'),
        (113, 'Nos qui vivimus, benedicimus Domino.', 'We that live bless the Lord.')], 'lucis', None),
    ('feria2', 'Feria secunda ad Vesperas', 'Monday Vespers', [
        (114, 'Inclinavit Dominus aurem suam mihi.', 'The Lord has inclined his ear to me.'),
        (115, 'Credidi, propter quod locutus sum.', 'I have believed, therefore have I spoken.'),
        (116, 'Laudate Dominum omnes gentes.', 'O praise the Lord, all ye nations.'),
        (119, 'Clamavit et exaudivit me.', 'I cried, and he heard me.'),
        (120, 'Auxilium meum a Domino.', 'My help is from the Lord.')], 'immense',
     ('Magnificet te semper anima mea Deus meus.', 'May my soul magnify you always, O my God.')),
    ('feria3', 'Feria tertia ad Vesperas', 'Tuesday Vespers', [
        (121, 'In domum Domini letantes ibimus.', 'We shall go rejoicing into the house of the Lord.'),
        (122, 'Qui habitas in caelis miserere nobis.', 'You who dwell in heaven, have mercy on us.'),
        (123, 'Adjutorium nostrum in nomine Domini.', 'Our help is in the name of the Lord.'),
        (124, 'Benefac Domine bonis et rectis corde.', 'Do good, O Lord, to the good and to the upright of heart.'),
        (125, 'Facti sumus sicut consolati.', 'We became like men comforted.')], 'telluris',
     ('Exultavit spiritus meus in Domino Deo salutari meo.', 'My spirit has rejoiced in the Lord, God my Saviour.')),
    ('feria4', 'Feria quarta ad Vesperas', 'Wednesday Vespers', [
        (126, 'Beatus vir qui implevit desiderium suum.', 'Blessed is the man who has filled his desire.'),
        (127, 'Beati omnes qui timent Dominum.', 'Blessed are all they that fear the Lord.'),
        (128, 'Benediximus vobis in nomine Domini.', 'We have blessed you in the name of the Lord.'),
        (129, 'De profundis clamavi ad te Domine.', 'Out of the depths I have cried to you, O Lord.'),
        (130, 'Speret Israel in Domino.', 'Let Israel hope in the Lord.')], 'caeli',
     ('Respexisti humilitatem meam Domine Deus meus.', 'You have regarded my lowliness, O Lord my God.')),
    ('feria5', 'Feria quinta ad Vesperas', 'Thursday Vespers', [
        (131, 'Et omnis mansuetudinis ejus.', 'And all his meekness.'),
        (132, 'Ecce quam bonum et quam jocundum.', 'Behold how good and how pleasant.'),
        (134, 'Omnia quaecunque voluit Dominus fecit.', 'Whatsoever the Lord pleased, he has done.'),
        (135, 'Quoniam in aeternum misericordia ejus.', 'For his mercy endures for ever.'),
        (136, 'Hymnum cantate nobis de canticis Syon.', 'Sing us a hymn of the songs of Sion.')], 'magnae',
     ('Deposuit potentes sanctos persequentes et exaltavit humiles Christum confitentes.',
      'He has put down the mighty who persecuted the saints, and has exalted the humble who confess Christ.')),
    ('feria6', 'Feria sexta ad Vesperas', 'Friday Vespers', [
        (137, 'In conspectu angelorum psallam tibi Deus meus.', 'In the sight of the angels I will sing to you, my God.'),
        (138, 'Domine probasti me et cognovisti me.', 'Lord, you have proved me and known me.'),
        (139, 'A viro iniquo libera me Domine.', 'Deliver me, O Lord, from the wicked man.'),
        (140, 'Domine clamavi ad te: et exaudi me.', 'O Lord, I have cried to you: and hear me.'),
        (141, 'Portio mea Domine sit in terra viventium.', 'My portion, O Lord, be in the land of the living.')], 'plasmator',
     ('Suscepit Deus Israel puerum suum sicut locutus est Abraham et semini ejus: et exaltavit humiles usque in seculum.',
      'God has received Israel his servant, as he spoke to Abraham and to his seed: and has exalted the humble for ever.')),
    ('sabbato', 'Sabbato ad Vesperas', 'Saturday Vespers (the first Vespers of Sunday)', [
        (143, 'Benedictus Dominus Deus meus.', 'Blessed be the Lord my God.'),
        (144, 'In aeternum et in seculum seculi.', 'For ever and for ages of ages.'),
        (145, 'Laudabo Deum meum in vita mea.', 'I will praise my God in my life.'),
        (146, 'Deo nostro jocunda sit laudatio.', 'To our God be joyful praise.'),
        (147, 'Lauda Hierusalem Dominum.', 'Praise the Lord, O Jerusalem.')], 'deus', None),
]

PRAESTA = ('Praesta Pater piissime,\nPatrique compar Unice,\nCum Spiritu Paraclito\nRegnans per omne seculum. Amen.',
           'Grant this, most loving Father,\nand you, only Son, equal to the Father,\nwith the Spirit, the Comforter,\nreigning through every age. Amen.')
HYMNS = {
    'lucis': ('Lucis Creator optime,\nLucem dierum proferens,\nPrimordiis lucis novae\nMundi parans originem;\n'
              'Qui mane junctum vesperi\nDiem vocari praecipis:\nTetrum chaos illabitur,\nAudi preces cum fletibus.\n'
              'Ne mens gravata crimine\nVitae sit exul munere,\nDum nil perenne cogitat,\nSeseque culpis illigat.\n'
              'Caelorum pulset intimum,\nVitale tollat praemium:\nVitemus omne noxium,\nPurgemus omne pessimum.',
              'O best Creator of the light,\nwho bring forth the light of the days,\nwith the first beginnings of new light\npreparing the origin of the world;\n'
              'you who bid the morning joined to the evening\nto be called day:\nfoul darkness falls upon us;\nhear our prayers with weeping.\n'
              'Lest the mind, weighed down by sin,\nbe an exile from the gift of life,\nwhile it thinks of nothing everlasting\nand binds itself in faults,\n'
              'let it knock at the inmost heaven,\nlet it carry off the prize of life:\nlet us shun all that harms,\nlet us cleanse away all that is worst.'),
    'immense': ('Immense caeli Conditor,\nQui mixta ne confunderent,\nAquae fluenta dividens,\nCaelum dedisti limitem;\n'
                'Firmans locum caelestibus,\nSimulque terrae rivulis,\nUt unda flammas temperet,\nTerrae solum ne dissipent:\n'
                'Infunde nunc, piissime,\nDonum perennis gratiae,\nFraudis novae ne casibus\nNos error atterat vetus.\n'
                'Lucem Fides inveniat,\nSic luminis jubar ferat:\nHaec vana cuncta terreat,\nHanc falsa nulla comprimant.',
                'O Maker of the boundless heaven,\nwho, lest the mingled waters be confounded,\ndividing the flowing waters,\ngave the sky as their boundary;\n'
                'setting a place for the waters above\nand likewise for the streams of the earth,\nthat the wave might temper the flames\nlest they scatter the soil of the earth:\n'
                'pour forth now, most loving One,\nthe gift of everlasting grace,\nthat by the falls of new deceit\nthe old error may not wear us down.\n'
                'Let faith find the light,\nand so bear the radiance of light;\nlet it put all vain things to flight,\nand let no falsehood bear it down.'),
    'telluris': ('Telluris ingens Conditor,\nMundi solum qui eruens,\nPulsis aquae molestiis,\nTerram dedisti immobilem;\n'
                 'Ut germen aptum proferens,\nFulvis decora floribus,\nFecunda fructu sisteret,\nPastumque gratum redderet:\n'
                 'Mentis perustae vulnera\nMunda viroris gratia,\nUt facta fletu diluat,\nMotusque pravos atterat.\n'
                 'Jussis tuis obtemperet,\nNullis malis approximet,\nBonis repleri gaudeat,\nEt mortis actum nesciat.',
                 'Mighty Maker of the earth,\nwho, raising up the ground of the world\nand driving off the troubling waters,\ngave the land that is not moved;\n'
                 'that, bringing forth fitting seed,\nadorned with golden flowers,\nit might stand fruitful with produce\nand give pleasing food:\n'
                 'the wounds of the scorched mind\ncleanse with the grace of green life,\nthat it may wash away its deeds with weeping\nand wear down its wicked impulses.\n'
                 'Let it obey your commands,\nlet it come near to no evil,\nlet it rejoice to be filled with good things,\nand not know the work of death.'),
    'caeli': ('Caeli Deus sanctissime,\nQui lucidum centrum poli\nCandore pingis igneo,\nAugens decoro lumine;\n'
              'Quarto die qui flammeam\nSolis rotam constituens,\nLunae ministrans ordini\nVagos recursus siderum,\n'
              'Ut noctibus vel lumini\nDireptionis terminum,\nPrimordiis et mensium\nSignum dares notissimum:\n'
              'Illumina cor hominum,\nAbsterge sordes mentium,\nResolve culpae vinculum,\nEverte moles criminum.',
              'Most holy God of heaven,\nwho paint the bright centre of the sky\nwith fiery whiteness,\nadding comely light;\n'
              'who on the fourth day, setting\nthe flaming wheel of the sun\nand ordering for the course of the moon\nthe wandering returns of the stars,\n'
              'gave to the nights and to the light\na boundary to divide them,\nand to the beginnings of the months\na sign well known:\n'
              'enlighten the hearts of men,\nwipe away the stains of minds,\nloose the bond of guilt,\noverthrow the weight of sins.'),
    'magnae': ('Magnae Deus potentiae,\nQui ex aquis ortum genus\nPartim remittis gurgiti,\nPartim levas in aera;\n'
               'Demersa lymphis imprimens,\nSubvecta caelis irrigans,\nUt stirpe una prodita\nDiversa rapiant loca:\n'
               'Largire cunctis servulis,\nQuos mundat unda sanguinis,\nNescire lapsus criminum,\nNec ferre mortis taedium:\n'
               'Ut culpa nullum deprimat,\nNullum levet jactantia,\nElisa mens ne concidat,\nElata mens ne corruat.',
               'O God of great power,\nwho, of the kind sprung from the waters,\nsend part back to the deep\nand raise part into the air;\n'
               'pressing down some into the waters,\nspreading others through the heavens,\nthat, brought forth from one stock,\nthey might take to different places:\n'
               'grant to all your servants,\nwhom the stream of blood makes clean,\nnot to know the falls of sin\nnor to bear the weariness of death;\n'
               'that guilt may press none down,\nand boasting lift none up;\nthat the mind cast down may not give way,\nnor the mind lifted up fall.'),
    'plasmator': ('Plasmator hominis Deus,\nQui cuncta solus ordinans,\nHumum jubes producere\nReptantis et ferae genus;\n'
                  'Qui magna rerum corpora,\nDictu jubentis vivida,\nUt serviant per ordinem\nSubdens dedisti homini:\n'
                  'Repelle a servis tuis\nQuicquid per immunditiam\nAut moribus se suggerit,\nAut actibus se interserit.\n'
                  'Da gaudiorum praemia,\nDa gratiarum munera,\nDissolve litis vincula,\nAstringe pacis foedera.',
                  'O God, Maker of man,\nwho alone setting all things in order\nbid the ground bring forth\nthe kind of creeping thing and of beast;\n'
                  'who the great bodies of things,\nalive at the word of your command,\nmade subject and gave to man,\nthat they might serve him in order:\n'
                  'drive away from your servants\nwhatever, through uncleanness,\nsteals into their ways\nor thrusts itself into their deeds.\n'
                  'Give the rewards of joys,\ngive the gifts of graces,\nloose the bonds of strife,\nbind fast the covenants of peace.'),
    'deus': ('Deus Creator omnium,\nPolique Rector, vestiens\nDiem decoro lumine,\nNoctem soporis gratia;\n'
             'Artus solutos ut quies\nReddat laboris usui,\nMentesque fessas allevet,\nLuctusque solvat anxios:\n'
             'Grates peracto jam die,\nEt noctis exortu preces,\nVotis reos ut adjuves,\nHymnum canentes solvimus.\n'
             'Te cordis ima concinant,\nTe vox canora concrepet,\nTe diligat castus amor,\nTe mens adoret sobria:\n'
             'Ut cum profunda clauserit\nDiem caligo noctium,\nFides tenebras nesciat,\nEt nox fide reluceat.\n'
             'Dormire mentem ne sinas,\nDormire culpa noverit;\nCastos fides refrigerans\nSomni vaporem temperet.\n'
             'Exuta sensu lubrico\nTe cordis alta somnient,\nNec hostis invidi dolo\nPavor quietos suscitet.\n'
             'Christum rogemus et Patrem,\nChristi Patrisque Spiritum:\nUnum potens per omnia\nFove precantes, Trinitas. Amen.',
             'O God, Creator of all things\nand Ruler of the heavens, who clothe\nthe day with comely light,\nthe night with the grace of sleep;\n'
             'that rest may give back loosened limbs\nto the use of labour,\nlift up wearied minds,\nand loose anxious griefs:\n'
             'giving thanks, now the day is done,\nand prayers as the night begins,\nwe pay you our hymn in song,\nthat you may help us, guilty, in our vows.\n'
             'Let the depths of the heart sing of you,\nlet the ringing voice sound you,\nlet chaste love cling to you,\nlet the sober mind adore you:\n'
             'that when the deep darkness of the nights\nhas closed in the day,\nfaith may not know darkness,\nand night may shine with faith.\n'
             'Do not let the mind sleep;\nlet sin learn to sleep;\nmay faith, refreshing the chaste,\ntemper the heat of sleep.\n'
             'Freed from slippery sense,\nlet the depths of the heart dream of you,\nand let not fear, by the guile of the envious foe,\nwake those at rest.\n'
             'Let us ask Christ and the Father,\nand the Spirit of Christ and of the Father:\nO Trinity, one and mighty over all,\ncherish those who pray. Amen.'),
    'olux': ('O Lux beata Trinitas,\nEt principalis Unitas,\nJam sol recedit igneus,\nInfunde lumen cordibus.\n'
             'Te mane laudum carmine,\nTe deprecemur vesperi,\nTe nostra supplex gloria\nPer cuncta laudet secula.\n'
             'Deo Patri sit gloria,\nEjusque soli Filio,\nCum Spiritu Paraclito,\nEt nunc et in perpetuum. Amen.',
             'O Light, blessed Trinity\nand first Unity,\nnow the fiery sun goes down:\npour light into our hearts.\n'
             'You in the morning with a song of praise,\nyou let us entreat at evening;\nmay our lowly glory\npraise you through all ages.\n'
             'To God the Father be glory,\nand to his only Son,\nwith the Spirit, the Comforter,\nboth now and for ever. Amen.'),
}
WINTER = {  # the book's rubric over each weekday hymn
    'immense': 'From the day after the octave of the Epiphany (Domine ne in ira) to Lent, when the Office is of the weekday, this hymn is said at Vespers on Monday. In summer (from Trinity to Advent) the hymn is Lucis Creator, as on Sunday.',
    'telluris': 'From the day after the octave of the Epiphany to Lent, on Tuesday; in summer the hymn is Lucis Creator, as on Sunday.',
    'caeli': 'From the day after the octave of the Epiphany to Lent, on Wednesday; in summer the hymn is Lucis Creator, as on Sunday.',
    'magnae': 'From the day after the octave of the Epiphany to Lent, on Thursday; in summer the hymn is Lucis Creator, as on Sunday.',
    'plasmator': 'The book: this hymn is said only at Vespers on the Friday before the first Sunday of Lent, when the Office of that Friday is of the weekday (check: the other Fridays of this time seem to keep it too); in summer the hymn is Lucis Creator, as on Sunday.',
}
GLORIA = ('Gloria Patri, et Filio, et Spiritui Sancto.\nSicut erat in principio, et nunc, et semper, et in secula seculorum. Amen.',
          'Glory be to the Father, and to the Son, and to the Holy Ghost.\nAs it was in the beginning, is now, and ever shall be, world without end. Amen.')
MAGNIFICAT = ('Magnificat: anima mea Dominum.\nEt exultavit spiritus meus: in Deo salutari meo.\nQuia respexit humilitatem ancillae suae: ecce enim ex hoc beatam me dicent omnes generationes.\n'
              'Quia fecit mihi magna qui potens est: et sanctum nomen ejus.\nEt misericordia ejus a progenie in progenies: timentibus eum.\nFecit potentiam in brachio suo: dispersit superbos mente cordis sui.\n'
              'Deposuit potentes de sede: et exaltavit humiles.\nEsurientes implevit bonis: et divites dimisit inanes.\nSuscepit Israel puerum suum: recordatus misericordiae suae.\n'
              'Sicut locutus est ad patres nostros: Abraham et semini ejus in secula.',
              'My soul doth magnify the Lord.\nAnd my spirit hath rejoiced in God my Saviour.\nBecause he hath regarded the humility of his handmaid; for behold from henceforth all generations shall call me blessed.\n'
              'Because he that is mighty hath done great things to me; and holy is his name.\nAnd his mercy is from generation unto generations, to them that fear him.\nHe hath shewed might in his arm: he hath scattered the proud in the conceit of their heart.\n'
              'He hath put down the mighty from their seat, and hath exalted the humble.\nHe hath filled the hungry with good things; and the rich he hath sent empty away.\nHe hath received Israel his servant, being mindful of his mercy.\n'
              'As he spoke to our fathers, to Abraham and to his seed for ever.')


def day(key, la, en, psalms, hymn, mag):
    o = []
    R = lambda t: o.append({'rubric': {'en': t}})
    P = lambda a, b: o.append({'prayer': {'la': a, 'en': b}})
    H = lambda a, b: o.append({'h': {'la': a, 'en': b}})
    R('Vespers as the Psalter gives them for ordinary days: when the Office is of the season, from the day after the octave of the Epiphany to Lent, and from the day after Trinity Sunday to Advent. Feasts, octaves and the other seasons have their own antiphons, chapter, hymn and prayer in the Proper (not yet in this app).')
    R('The Lord’s Prayer and the Hail Mary having been said, the Office begins (check: the opening is not printed with Vespers in this part of the book; it is given as at Compline):')
    P('℣. Deus, in adjutorium meum intende.\n℟. Domine, ad adjuvandum me festina.', '℣. O God, come to my assistance.\n℟. O Lord, make haste to help me.')
    P(*GLORIA)
    P('Alleluya.', 'Alleluia.')
    R('Instead of Alleluya, from Septuagesima to Easter: Laus tibi, Domine, Rex æternæ gloriæ (“Praise be to you, O Lord, King of eternal glory”).')
    R('Each antiphon is begun before its psalm and said whole after it.')
    for n, a, b in psalms:
        P('Ant. ' + ' '.join(a.split()[:2]).rstrip(':,.') + '…', 'Ant. ' + ' '.join(b.split()[:4]).rstrip(':,.') + '…')
        H(f'Psalmus {ROMAN[n]}.', f'Psalm {n}')
        P(*psalm(n))
        P(*GLORIA)
        P('Ant. ' + a, 'Ant. ' + b)
    if key == 'sabbato':
        H('Capitulum. ij. ad Cor. j.', 'The Chapter (2 Corinthians 1)')
        P('Benedictus Deus et Pater Domini nostri Jesu Christi, Pater misericordiarum et Deus totius consolationis: qui consolatur nos in omni tribulatione nostra.\n℟. Deo gratias.',
          'Blessed be the God and Father of our Lord Jesus Christ, the Father of mercies, and the God of all comfort, who comforteth us in all our tribulation.\n℟. Thanks be to God.')
        R('This chapter is said at Vespers on Saturdays from the day after the octave of the Epiphany to Septuagesima, and from the day after Trinity to Advent, when the Office is of the Sunday.')
    else:
        H('Capitulum. ij. Thessa. iij.', 'The Chapter (2 Thessalonians 3)')
        P('Dominus autem dirigat corda et corpora nostra: in charitate Dei et patientia Christi.\n℟. Deo gratias.',
          'May the Lord direct our hearts and bodies in the charity of God and the patience of Christ.\n℟. Thanks be to God.')
        R('This chapter is said at Vespers on all Sundays and weekdays from the day after the octave of the Epiphany to Septuagesima, and from the day after Trinity to Advent, when the Office is of the season; and on the weekdays from Septuagesima to Lent, when the Office is of the weekday.')
    H('Hymnus', 'The Hymn')
    if key == 'sabbato':
        R('From the day after the octave of the Epiphany to Lent, when the Office is of the Sunday:')
        P(*HYMNS['deus'])
        R('From the day after Trinity Sunday to Advent, when the Office is of the Sunday:')
        P(*HYMNS['olux'])
        P('℣. Vespertina oratio ascendat ad te, Domine.\n℟. Et descendat super nos misericordia tua.',
          '℣. Let our evening prayer rise up to you, O Lord.\n℟. And let your mercy come down upon us.')
    else:
        if key == 'dominica':
            R('This hymn is said at Vespers on all Sundays from the day after the octave of the Epiphany to Lent, and from the day after Trinity to Advent; and on the weekdays when the Office is of the season.')
        else:
            R(WINTER[hymn])
        P(HYMNS[hymn][0] + '\n' + PRAESTA[0], HYMNS[hymn][1] + '\n' + PRAESTA[1])
        R('Until the Purification the last verse of the hymn is: Gloria tibi, Domine, qui natus es de Virgine, cum Patre et Sancto Spiritu, in sempiterna secula. Amen (“Glory be to you, O Lord, who were born of the Virgin, with the Father and the Holy Spirit, for everlasting ages. Amen”).')
        P('℣. Dirigatur, Domine, ad te oratio mea.\n℟. Sicut incensum in conspectu tuo.', '℣. Let my prayer be directed to you, O Lord.\n℟. As incense in your sight.')
    H('Canticum. Luce j.', 'The Canticle of Mary (Luke 1)')
    if mag:
        P('Ant. ' + ' '.join(mag[0].split()[:2]).rstrip(':,.') + '…', 'Ant. ' + ' '.join(mag[1].split()[:4]).rstrip(':,.') + '…')
    else:
        R('The antiphon on the Magnificat is the Sunday’s own, from the Proper of the Season: '+('for first Vespers' if key == 'sabbato' else 'for second Vespers')+' see “Sunday antiphons on the Benedictus and the Magnificat” in this menu.')
    P(*MAGNIFICAT)
    P(*GLORIA)
    if mag: P('Ant. ' + mag[0], 'Ant. ' + mag[1])
    if key == 'dominica' or key == 'sabbato':
        R('Then the prayer of the Sunday, as in the Mass (Rite → Sarum → Mass: the collect), and the memorials of the season.')
    else:
        R('Then the Preces, as at Lauds on Monday (fasc. II, p. 89; not given here), and the prayer of the day: on a weekday the collect of the Sunday before, as in the Mass (Rite → Sarum → Mass). '
          + ('Then the memorials of Our Lady and the others, as at Lauds on Monday.' if key in ('feria2', 'feria5') else ''))
    return [key, {'la': la, 'en': en}, o]


if __name__ == '__main__':
    out = [day(*d) for d in DAYS]
    js = ('// Sarum Vespers of the week, from the Psalter of Procter and Wordsworth\'s Breviarium ad usum Sarum (fasc. II, 1879, pp. 191-221).\n'
          '// Generated by scripts/py/sarvesp.py: edit that file, not this one.\n'
          'export const SARUM_VESPERS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    open(ROOT + '/web/js/rites/sarum-vespers.js', 'w', encoding='utf-8').write(js)
    print(len(out), 'days,', len(js), 'bytes')
