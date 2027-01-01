"""Sarum Lauds of the week and the Little Hours (Prime, Terce, Sext, None), from the Psalter of
Procter and Wordsworth's Breviarium ad usum Sarum (fasc. II, 1879, pp. 29-38, 84-191 passim; Hours pp. 37-69).
Writes web/js/rites/sarum-hours.js.  Usage: python3 -I -B scripts/py/sarhours.py
Antiphons, chapters, hymns, versicles, responsories, prayers and rubrics are the book's (archive.org scan
text, breviariumadusum02cath); their English is our own. Psalms and canticles: Vulgate Latin and
Douay-Rheims English from Divinum Officium's psalter (see sarvesp.py)."""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sarvesp import psalm, GLORIA, PRAESTA, ROOT  # noqa: E402

ROM = {5: 'v', 21: 'xxj', 22: 'xxij', 23: 'xxiij', 24: 'xxiiij', 25: 'xxv', 42: 'xlij', 50: 'l', 53: 'liij', 62: 'lxij', 64: 'lxiiij',
       66: 'lxvj', 89: 'lxxxix', 91: 'xcj', 92: 'xcij', 99: 'xcix', 117: 'cxvij', 118: 'cxviij', 122: 'cxxij', 142: 'cxlij',
       148: 'cxlviij', 149: 'cxlix', 150: 'cl'}
CANT = {210: ('Canticum trium puerorum. Daniel iij.', 'The Song of the Three Children (Daniel 3)'),
        221: ('Canticum Esaie xij.', 'The Canticle of Isaias (Isaias 12)'),
        222: ('Canticum Ezechie. Esaie xxxviij.', 'The Canticle of Ezechias (Isaias 38)'),
        223: ('Canticum Anne. j. Regum ij.', 'The Canticle of Anna (1 Kings 2)'),
        224: ('Canticum Moysi. Exodi xv.', 'The Canticle of Moses (Exodus 15)'),
        225: ('Canticum Abacuc iij.', 'The Canticle of Habacuc (Habacuc 3)'),
        226: ('Canticum Moysi. Deuteronomii xxxij.', 'The Canticle of Moses (Deuteronomy 32)'),
        231: ('Canticum Zacharie. Luce j.', 'The Canticle of Zachary (Luke 1)'),
        234: ('Symbolum Athanasii.', 'The Creed of St Athanasius')}


def head(n, a=None, b=None):
    if n in CANT: return CANT[n]
    if a: return f'Psalmus {ROM[n]}. ({a}–{b})', f'Psalm {n} (verses {a}–{b})'
    return f'Psalmus {ROM[n]}.', f'Psalm {n}'


class Hour:
    def __init__(s): s.o = []
    def R(s, t): s.o.append({'rubric': {'en': t}})
    def P(s, a, b): s.o.append({'prayer': {'la': a, 'en': b}})
    def H(s, a, b): s.o.append({'h': {'la': a, 'en': b}})

    def group(s, refs, ant, gloria_each=False, gloria=True):
        """One antiphon over one or more psalms: incipit, psalms, Gloria, antiphon whole."""
        if ant: s.P('Ant. ' + ' '.join(ant[0].split()[:2]).rstrip(':,.') + '…', 'Ant. ' + ' '.join(ant[1].split()[:4]).rstrip(':,.') + '…')
        for i, r in enumerate(refs):
            r = r if isinstance(r, tuple) else (r,)
            s.H(*head(*r))
            s.P(*psalm(*r))
            if gloria and (gloria_each or i == len(refs) - 1): s.P(*GLORIA)
        if ant: s.P('Ant. ' + ant[0], 'Ant. ' + ant[1])

    def opening(s, what):
        s.R(f'The Lord’s Prayer and the Hail Mary having been said{what}, the Office begins:')
        s.P('℣. Deus, in adjutorium meum intende.\n℟. Domine, ad adjuvandum me festina.', '℣. O God, come to my assistance.\n℟. O Lord, make haste to help me.')
        s.P(*GLORIA)
        s.P('Alleluya.', 'Alleluia.')
        s.R('Instead of Alleluya, from Septuagesima to Easter: Laus tibi, Domine, Rex æternæ gloriæ (“Praise be to you, O Lord, King of eternal glory”).')


DEO_PATRI = ('Deo Patri sit gloria,\nEjusque soli Filio,\nCum Spiritu Paraclito,\nEt nunc et in perpetuum. Amen.',
             'To God the Father be glory,\nand to his only Son,\nwith the Spirit, the Comforter,\nboth now and for ever. Amen.')
NATUS = 'Until the Purification the last verse of the hymn is: Gloria tibi, Domine, qui natus es de Virgine, cum Patre et Sancto Spiritu, in sempiterna secula. Amen (“Glory be to you, O Lord, who were born of the Virgin, with the Father and the Holy Spirit, for everlasting ages. Amen”).'

HY = {
    'aeterne': ('Æterne rerum Conditor,\nNoctem diemque qui regis,\nEt temporum das tempora,\nUt alleves fastidium.\n'
                'Præco diei jam sonat,\nNoctis profundæ pervigil,\nNocturna lux viantibus,\nA nocte noctem segregans.\n'
                'Hoc excitatus lucifer\nSolvit polum caligine;\nHoc omnis errorum chorus\nViam nocendi deserit.\n'
                'Hoc nauta vires colligit,\nPontique mitescunt freta;\nHoc ipsa petra Ecclesiæ\nCanente culpam diluit.\n'
                'Surgamus ergo strenue:\nGallus jacentes excitat,\nEt somnolentos increpat,\nGallus negantes arguit.\n'
                'Gallo canente spes redit,\nÆgris salus refunditur,\nMucro latronis conditur,\nLapsis fides revertitur.\n'
                'Jesu, labentes respice,\nEt nos videndo corrige:\nSi respicis, lapsi stabunt,\nFletuque culpa solvitur.\n'
                'Tu lux refulge sensibus,\nMentisque somnum discute;\nTe nostra vox primum sonet,\nEt vota solvamus tibi.',
                'Eternal Maker of all things,\nwho rule the night and the day,\nand give the times their turns\nto lighten our weariness.\n'
                'The herald of the day now sounds,\nwatchful through the deep night,\na light by night for travellers,\nparting night from night.\n'
                'Roused by him, the morning star\nfrees the sky from darkness;\nat him the whole band of wanderers\nleaves its path of harm.\n'
                'At him the sailor gathers strength,\nthe waves of the sea grow calm;\nat his crowing the very Rock of the Church\nwashed away his fault.\n'
                'Let us rise then with a will:\nthe cock stirs those who lie abed,\nand scolds the sleepy,\nthe cock rebukes those who deny.\n'
                'When the cock crows hope returns,\nhealth flows back to the sick,\nthe robber’s sword is sheathed,\nfaith comes back to the fallen.\n'
                'Jesus, look on us who waver,\nand by your look correct us:\nif you look on us, the fallen stand,\nand guilt is loosed by weeping.\n'
                'Shine, O Light, upon our senses,\nand drive away the sleep of the mind;\nlet our voice sound you first,\nand let us pay our vows to you.'),
    'ecce': ('Ecce jam noctis tenuatur umbra,\nLucis aurora rutilans coruscat:\nNisibus totis rogitemus omnes\nCunctipotentem.\n'
             'Ut Deus noster miseratus omnem\nPellat languorem, tribuat salutem,\nDonet et nobis pietate Patris\nRegna polorum.\n'
             'Præstet hoc nobis Deitas beata\nPatris ac Nati pariterque Sancti\nSpiritus, cujus reboat in omni\nGloria mundo. Amen.',
             'See, the shadow of the night now thins;\nthe red dawn of the light flashes:\nlet us all, with all our strength, beseech\nthe Almighty,\n'
             'that our God, in pity, may drive away\nall sickness, give us health,\nand by the Father’s love give us too\nthe kingdom of heaven.\n'
             'May the blessed Godhead grant us this,\nof the Father and the Son and likewise the Holy\nSpirit, whose glory resounds\nin all the world. Amen.'),
    'splendor': ('Splendor paternæ gloriæ,\nDe luce lucem proferens,\nLux lucis et fons luminis,\nDies diem illuminans,\n'
                 'Verusque Sol, illabere\nMicans nitore perpeti,\nJubarque Sancti Spiritus\nInfunde nostris sensibus.\n'
                 'Votis vocemus et Patrem,\nPatrem perennis gloriæ,\nPatrem potentis gratiæ:\nCulpam releget lubricam;\n'
                 'Informet actus strenuos,\nDentem retundat invidi,\nCasus secundet asperos,\nDonet gerendi gratiam.\n'
                 'Mentem gubernet et regat\nCasto fideli corpore;\nFides calore ferveat,\nFraudis venena nesciat.\n'
                 'Christusque nobis sit cibus,\nPotusque noster sit fides:\nLæti bibamus sobriam\nEbrietatem Spiritus.\n'
                 'Lætus dies hic transeat,\nPudor sit ut diluculum,\nFides velut meridies,\nCrepusculum mens nesciat.\n'
                 'Aurora cursus provehit;\nAurora totus prodeat,\nIn Patre totus Filius,\nEt totus in Verbo Pater.',
                 'Splendour of the Father’s glory,\nbringing forth light from light,\nLight of light and spring of brightness,\nDay that lights the day,\n'
                 'and true Sun, glide down to us,\nshining with unfailing brightness,\nand pour the radiance of the Holy Spirit\ninto our senses.\n'
                 'In our prayers let us call on the Father too,\nthe Father of everlasting glory,\nthe Father of mighty grace:\nmay he banish slippery sin;\n'
                 'may he shape our deeds to vigour,\nblunt the tooth of the envious one,\nturn hard happenings to good,\nand give the grace to act.\n'
                 'May he guide and rule the mind\nin a chaste and faithful body;\nmay faith glow with warmth\nand not know the poison of deceit.\n'
                 'May Christ be our food,\nand faith our drink:\njoyful let us drink the sober\ninebriation of the Spirit.\n'
                 'Joyful may this day go by;\nlet our modesty be like the dawn,\nour faith like midday,\nand let the mind know no twilight.\n'
                 'The dawn brings on its course;\nlet him come forth, the Dawn entire:\nthe Son wholly in the Father,\nand the Father wholly in the Word.'),
    'ales': ('Ales diei nuntius\nLucem propinquam præcinit:\nNos excitator mentium\nJam Christus ad vitam vocat.\n'
             'Auferte, clamat, lectulos,\nÆgros, soporos, desides;\nCastique, recti ac sobrii,\nVigilate: jam sum proximus.\n'
             'Jesum ciamus vocibus,\nFlentes, precantes, sobrii:\nIntenta supplicatio\nDormire cor mundum vetat.\n'
             'Tu, Christe, somnum discute,\nTu rumpe noctis vincula,\nTu solve peccatum vetus,\nNovumque lumen ingere.',
             'The winged herald of the day\nsings that the light is near:\nnow Christ, who rouses minds,\ncalls us to life.\n'
             '“Take away your beds,” he cries,\n“you sick, you drowsy, you idle;\nand, chaste, upright and sober,\nkeep watch: I am now near.”\n'
             'Let us call on Jesus with our voices,\nweeping, praying, sober:\nearnest prayer\nforbids the pure heart to sleep.\n'
             'You, O Christ, shake off our sleep,\nyou break the chains of night,\nyou loose the old sin,\nand pour in new light.'),
    'nox': ('Nox et tenebræ et nubila,\nConfusa mundi et turbida,\nLux intrat, albescit polus:\nChristus venit; discedite.\n'
            'Caligo terræ scinditur\nPercussa solis spiculo,\nRebusque jam color redit\nVultu nitentis sideris.\n'
            'Te, Christe, solum novimus;\nTe mente pura et simplici\nFlendo et canendo quæsumus,\nIntende nostris sensibus.\n'
            'Sunt multa fucis illita\nQuæ luce purgentur tua:\nTu, lux Eoi sideris,\nVultu sereno illumina.',
            'Night and darkness and clouds,\nconfused and troubled things of the world:\nthe light comes in, the sky grows white;\nChrist comes: depart.\n'
            'The gloom of earth is torn,\nstruck by the dart of the sun,\nand colour now comes back to things\nat the face of the shining star.\n'
            'You alone, O Christ, we know;\nyou, with a pure and simple mind,\nweeping and singing, we beseech:\nattend to our senses.\n'
            'There is much smeared with false colours\nthat must be cleansed by your light:\nyou, Light of the morning star,\nshine on us with your calm face.'),
    'lux': ('Lux ecce surgit aurea,\nPallens fatiscat cæcitas,\nQuæ nosmet in præceps diu\nErrore traxit devio.\n'
            'Hæc lux serenum conferat,\nPurosque nos præstet sibi:\nNihil loquamur subdolum,\nVolvamus obscurum nihil.\n'
            'Sic tota decurrat dies,\nNe lingua mendax, ne manus\nOculive peccent lubrici,\nNe noxa corpus inquinet.\n'
            'Speculator astat desuper,\nQui nos diebus omnibus\nActusque nostros prospicit\nA luce prima in vesperum.',
            'See, the golden light rises;\nlet pale blindness fade away,\nwhich long has dragged us headlong\nby a straying path.\n'
            'May this light bring us calm\nand make us pure for itself:\nlet us speak nothing deceitful,\nturn over nothing dark.\n'
            'So may the whole day run its course,\nthat neither lying tongue nor hand\nnor wandering eyes may sin,\nnor any harm defile the body.\n'
            'A Watcher stands above,\nwho on all our days\nlooks on us and our deeds\nfrom first light until evening.'),
    'aeterna': ('Æterna cæli gloria,\nBeata spes mortalium,\nCelsi Tonantis Unice\nCastæque proles Virginis,\n'
                'Da dexteram surgentibus,\nExsurgat et mens sobria,\nFlagransque in laudem Dei\nGrates rependat debitas.\n'
                'Ortus refulget lucifer,\nSparsamque lucem nuntiat:\nCadit caligo noctium,\nLux sancta nos illuminet.\n'
                'Manensque nostris sensibus\nNoctem repellat seculi,\nOmnique fine diei\nPurgata servet pectora.\n'
                'Quæsita jam primum Fides\nRadicet altis sensibus;\nSecunda Spes congaudeat,\nQuo major extat Charitas.',
                'Eternal glory of heaven,\nblessed hope of mortals,\nonly Son of the Thunderer on high\nand offspring of the chaste Virgin,\n'
                'give your right hand to us as we rise;\nlet the sober mind rise too,\nand, burning in the praise of God,\npay back the thanks it owes.\n'
                'The morning star has risen and shines,\nand tells of the light spread abroad;\nthe darkness of the nights falls away;\nmay the holy light enlighten us,\n'
                'and, abiding in our senses,\ndrive back the night of the world,\nand until the end of the day\nkeep our hearts cleansed.\n'
                'Let faith, sought first,\nnow take root deep in our minds;\nlet hope rejoice with it, second,\nand charity, which stands the greater.'),
    'aurora': ('Aurora jam spargit polum,\nTerris dies illabitur,\nLucis resultat spiculum:\nDiscedat omne lubricum.\n'
               'Fantasma noctis decidat,\nMentis reatus subruat,\nQuicquid tenebris horridum\nNox attulit culpæ cadat.\n'
               'Ut mane illud ultimum,\nQuod præstolamur cernui,\nIn lucem nobis effluat,\nDum hoc canore concrepat.',
               'The dawn now sprinkles the sky,\nthe day glides down upon the lands,\nthe dart of light leaps back:\nlet every slippery thing depart.\n'
               'Let the phantom of the night fall away,\nlet the guilt of the mind be overthrown;\nwhatever dreadful thing of sin\nthe night has brought with its darkness, let it fall;\n'
               'that the last morning,\nwhich we await bowed down,\nmay stream into light for us,\nwhile it rings with this song.'),
    'jam': ('Jam lucis orto sidere\nDeum precemur supplices,\nUt in diurnis actibus\nNos servet a nocentibus.\n'
            'Linguam refrenans temperet,\nNe litis horror insonet;\nVisum fovendo contegat,\nNe vanitates hauriat.\n'
            'Sint pura cordis intima,\nAbsistat et vecordia;\nCarnis terat superbiam\nPotus cibique parcitas.\n'
            'Ut cum dies abscesserit,\nNoctemque sors reduxerit,\nMundi per abstinentiam\nIpsi canamus gloriam.',
            'Now that the star of light has risen,\nlet us humbly pray to God\nthat in the doings of the day\nhe keep us from all that harms.\n'
            'May he curb and govern the tongue,\nthat no harsh sound of strife be heard;\nmay he shelter and cover the sight,\nthat it drink in no vanities.\n'
            'May the depths of the heart be pure,\nand folly keep away;\nmay sparing use of drink and food\nwear down the pride of the flesh;\n'
            'that when the day has gone\nand its turn has brought back the night,\nclean through restraint from the world\nwe may sing his glory.'),
    'nunc': ('Nunc Sancte nobis Spiritus,\nUnus Patri cum Filio,\nDignare promptus ingeri\nNostro refusus pectori.\n'
             'Os, lingua, mens, sensus, vigor\nConfessionem personent;\nFlammescat igne charitas,\nAccendat ardor proximos.',
             'Now, Holy Spirit,\none with the Father and the Son,\nvouchsafe to come to us readily,\npoured forth into our hearts.\n'
             'Let mouth, tongue, mind, sense and strength\nsound out your praise;\nlet charity flame with fire,\nand its heat kindle our neighbours.'),
    'rector': ('Rector potens, verax Deus,\nQui temperas rerum vices,\nSplendore mane instruis\nEt ignibus meridiem:\n'
               'Extingue flammas litium,\nAufer calorem noxium,\nConfer salutem corporum\nVeramque pacem cordium.',
               'Mighty Ruler, truthful God,\nwho order the changes of things,\nwho furnish the morning with brightness\nand the midday with fire:\n'
               'quench the flames of strife,\ntake away harmful heat,\ngive health to our bodies\nand true peace to our hearts.'),
    'rerum': ('Rerum Deus tenax vigor,\nImmotus in te permanens,\nLucis diurnæ tempora\nSuccessibus determinans:\n'
              'Largire clarum vespere,\nQuo vita nusquam decidat,\nSed præmium mortis sacræ\nPerennis instet gloria.',
              'O God, the strength that holds all things,\nabiding unmoved in yourself,\nwho mark out the hours of daylight\nin their due order:\n'
              'grant us light at evening,\nso that life may nowhere fail,\nbut that everlasting glory,\nthe reward of a holy death, may be at hand.'),
}

PRECES_FERIALES = (
    'Kyrie eleyson. Christe eleyson. Kyrie eleyson.\nPater noster (secretly).\n℣. Et ne nos inducas in tentationem.\n℟. Sed libera nos a malo.\n'
    '℣. Ego dixi, Domine, miserere mei.\n℟. Sana animam meam, quia peccavi tibi.\n℣. Convertere, Domine, usquequo.\n℟. Et deprecabilis esto super servos tuos.\n'
    '℣. Fiat misericordia tua, Domine, super nos.\n℟. Quemadmodum speravimus in te.\n℣. Sacerdotes tui induantur justitiam.\n℟. Et sancti tui exultent.\n'
    '℣. Domine, salvum fac regem.\n℟. Et exaudi nos in die qua invocaverimus te.\n℣. Salvos fac servos tuos et ancillas tuas.\n℟. Deus meus, sperantes in te.\n'
    '℣. Salvum fac populum tuum, Domine, et benedic hereditati tuæ.\n℟. Et rege eos, et extolle illos usque in æternum.\n℣. Domine, fiat pax in virtute tua.\n℟. Et abundantia in turribus tuis.\n'
    '℣. Oremus pro fidelibus defunctis. Requiem æternam dona eis, Domine.\n℟. Et lux perpetua luceat eis.\n℣. Exaudi, Domine, vocem meam qua clamavi ad te.\n℟. Miserere mei, et exaudi me.',
    'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nOur Father (secretly).\n℣. And lead us not into temptation.\n℟. But deliver us from evil.\n'
    '℣. I said: O Lord, have mercy on me.\n℟. Heal my soul, for I have sinned against you.\n℣. Return, O Lord, how long?\n℟. And be entreated in favour of your servants.\n'
    '℣. Let your mercy, O Lord, be upon us.\n℟. As we have hoped in you.\n℣. Let your priests be clothed with justice.\n℟. And let your saints rejoice.\n'
    '℣. O Lord, save the king.\n℟. And hear us in the day that we shall call upon you.\n℣. Save your servants and your handmaids.\n℟. Who hope in you, my God.\n'
    '℣. Save your people, O Lord, and bless your inheritance.\n℟. And rule them, and exalt them for ever.\n℣. Let peace be in your strength, O Lord.\n℟. And abundance in your towers.\n'
    '℣. Let us pray for the faithful departed. Eternal rest give to them, O Lord.\n℟. And let perpetual light shine upon them.\n℣. Hear, O Lord, my voice with which I have cried to you.\n℟. Have mercy on me, and hear me.')
PRECES_END = ('℣. Exurge, Domine, adjuva nos.\n℟. Et libera nos propter nomen tuum.\n℣. Domine Deus virtutum, converte nos.\n℟. Et ostende faciem tuam, et salvi erimus.\n'
              '℣. Domine, exaudi orationem meam.\n℟. Et clamor meus ad te veniat.\n℣. Dominus vobiscum.\n℟. Et cum spiritu tuo.\nOremus.',
              '℣. Arise, O Lord, help us.\n℟. And deliver us for your name’s sake.\n℣. O Lord God of hosts, convert us.\n℟. And show us your face, and we shall be saved.\n'
              '℣. O Lord, hear my prayer.\n℟. And let my cry come to you.\n℣. The Lord be with you.\n℟. And with your spirit.\nLet us pray.')

V_LAUDS_FERIA = ('℣. In matutinis, Domine, meditabor in te.\n℟. Quia fuisti adjutor meus.', '℣. In the morning, O Lord, I will meditate on you.\n℟. For you have been my helper.')
WINTER = 'From the day after the octave of the Epiphany to Lent, when the Office is of the weekday'
SUMMER = 'From the day after Trinity Sunday to Advent the hymn is Ecce jam noctis, as on Sunday (in summer).'

# The weekdays: (key, la, en, Miserere ant, (day psalm, ant), Deus Deus meus ant, (canticle, ant), Laudate ant, hymn, Benedictus ant)
FERIAS = [
    ('feria2', 'Feria secunda ad Laudes', 'Monday Lauds', ('Miserere mei Deus.', 'Have mercy on me, O God.'),
     (5, ('Intellige clamorem meum Domine.', 'Understand my cry, O Lord.')), ('Deus Deus meus, ad te de luce vigilo.', 'O God, my God, to you do I watch at break of day.'),
     (221, ('Conversus est furor tuus Domine, et consolatus es me.', 'Your wrath is turned away, O Lord, and you have comforted me.')),
     ('Laudate Dominum de caelis.', 'Praise the Lord from the heavens.'), 'splendor', ('Benedictus Dominus Deus Israel.', 'Blessed be the Lord God of Israel.')),
    ('feria3', 'Feria tertia ad Laudes', 'Tuesday Lauds', ('Secundum magnam misericordiam tuam miserere mei Deus.', 'According to your great mercy, have mercy on me, O God.'),
     (42, ('Salutare vultus mei et Deus meus.', 'The salvation of my countenance, and my God.')), ('Ad te de luce vigilo Deus.', 'To you, O God, do I watch at break of day.'),
     (222, ('Cunctis diebus vitae nostrae salvos nos fac Domine.', 'All the days of our life, save us, O Lord.')),
     ('In excelsis laudate Deum.', 'Praise God in the high places.'), 'ales', ('Erexit Dominus nobis cornu salutis in domo David pueri sui.', 'The Lord has raised up a horn of salvation for us in the house of David his servant.')),
    ('feria4', 'Feria quarta ad Laudes', 'Wednesday Lauds', ('Amplius lava me Deus ab injustitia mea.', 'Wash me yet more, O God, from my injustice.'),
     (64, ('Te decet hymnus Deus in Syon.', 'A hymn, O God, becomes you in Sion.')), ('Labia mea laudabunt te in vita mea Deus meus.', 'My lips shall praise you in my life, O my God.'),
     (223, ('Dominus judicabit fines terrae.', 'The Lord shall judge the ends of the earth.')),
     ('Caeli caelorum laudate Deum.', 'Heavens of heavens, praise God.'), 'nox', ('Salutem ex inimicis nostris et de manu omnium qui nos oderunt libera nos Domine.', 'Salvation from our enemies, and from the hand of all that hate us: deliver us, O Lord.')),
    ('feria5', 'Feria quinta ad Laudes', 'Thursday Lauds', ('Tibi soli peccavi Domine, miserere mei.', 'To you only have I sinned, O Lord: have mercy on me.'),
     (89, ('Domine refugium factus es nobis.', 'Lord, you have been our refuge.')), ('In matutinis Domine meditabor in te.', 'In the morning, O Lord, I will meditate on you.'),
     (224, ('In aeternum Dominus regnabit et ultra.', 'The Lord shall reign for ever and ever.')),
     ('In sanctis ejus laudate Deum.', 'Praise God in his holy places.'), 'lux', ('In sanctitate serviamus Domino, et liberabit nos ab inimicis nostris.', 'Let us serve the Lord in holiness, and he will deliver us from our enemies.')),
    ('feria6', 'Feria sexta ad Laudes', 'Friday Lauds', ('Spiritu principali confirma cor meum Deus.', 'Strengthen my heart, O God, with a perfect spirit.'),
     (142, ('In veritate tua exaudi me Domine.', 'In your truth hear me, O Lord.')), ('Illumina Domine vultum tuum super nos.', 'Make your face to shine upon us, O Lord.'),
     (225, ('Domine audivi auditum tuum et timui.', 'O Lord, I have heard your hearing, and was afraid.')),
     ('In tympano et choro, in chordis et organo laudate Deum.', 'With timbrel and choir, with strings and organ, praise God.'), 'aeterna',
     ('Per viscera misericordiae Dei nostri, in quibus visitavit nos Oriens ex alto.', 'Through the tender mercy of our God, in which the Orient from on high has visited us.')),
    ('sabbato', 'Sabbato ad Laudes', 'Saturday Lauds', ('Benigne fac in bona voluntate tua Domine.', 'Deal favourably, O Lord, in your good will.'),
     (91, ('Bonum est confiteri Domino.', 'It is good to give praise to the Lord.')), ('Metuant Dominum omnes terrae.', 'Let all the ends of the earth fear the Lord.'),
     (226, ('Et in servis suis Dominus miserebitur.', 'And the Lord will have mercy on his servants.')),
     ('In cymbalis benesonantibus laudate Dominum.', 'Praise the Lord on high-sounding cymbals.'), 'aurora', ('In viam pacis dirige nos Domine.', 'Direct us, O Lord, into the way of peace.')),
]
HYMN_RUBRIC = {
    'splendor': f'{WINTER}, this hymn is said at Lauds on Monday. {SUMMER}',
    'ales': f'{WINTER}, on Tuesday. {SUMMER}', 'nox': f'{WINTER}, on Wednesday. {SUMMER}',
    'lux': f'{WINTER}, on Thursday. {SUMMER}', 'aeterna': f'{WINTER}, on Friday. {SUMMER}',
    'aurora': 'The book: this hymn is said only at Lauds on the Saturday before the first Sunday of Lent, when the Office of that Saturday is of the weekday (check: as with the Friday hymn at Vespers). ' + SUMMER,
}


def lauds_sunday():
    h = Hour()
    h.R('Lauds of Sunday as the Psalter gives them: from the day after the octave of the Epiphany to Lent, and from the day after Trinity Sunday to Advent, when the Office is of the Sunday. The Sunday’s own antiphon on the Benedictus is in “Sunday antiphons on the Benedictus and the Magnificat” in this menu.')
    h.R('Lauds follow Matins at once. Before Lauds:')
    h.P('℣. Excelsus super omnes gentes Dominus.\n℟. Et super caelos gloria ejus.', '℣. The Lord is high above all nations.\n℟. And his glory above the heavens.')
    h.opening('')
    h.R('These antiphons are said on Sundays when a new series of Matins readings (historia) begins with the full Office, and on the last Sunday before Septuagesima and before Advent. On the Sundays in between, the one antiphon Regnavit is said over all the psalms (check how the book means this).')
    h.group([92], ('Regnavit Dominus, praecinctus fortitudine cum decore virtutum: cujus sedes est in aeternum.', 'The Lord has reigned, girded with strength, with the beauty of power: whose throne is for ever.'))
    h.group([99], ('Sciamus omnes quia Dominus ipse est Deus: cui jubilemus, et exaltemus et laudemus nomen ejus in aeternum.', 'Let us all know that the Lord he is God: to him let us sing for joy, and exalt and praise his name for ever.'))
    h.group([62, 66], ('Benedicam te Domine in vita mea, ut videam virtutem tuam et gloriam tuam.', 'I will bless you, O Lord, in my life, that I may see your power and your glory.'))
    h.group([210], ('Omnis creatura caeli et terrae benedicat Dominum: hymnum dicat, et superexaltet eum in secula.', 'Let every creature of heaven and earth bless the Lord: let it sing a hymn, and exalt him above all for ever.'), gloria=False)
    h.R('The canticle has no Gloria Patri: it ends with its own doxology (Benedicamus Patrem).')
    h.group([148, 149, 150], ('Spiritus omnis laudet Dominum: quia ipse dixit et facta sunt, mandavit et creata sunt universa.', 'Let every spirit praise the Lord: for he spoke and they were made, he commanded and all things were created.'))
    h.H('Capitulum. Apoc. vij.', 'The Chapter (Apocalypse 7)')
    h.P('Benedictio et claritas et sapientia et gratiarum actio, honor et virtus et fortitudo Deo nostro in secula seculorum. Amen.\n℟. Deo gratias.',
        'Benediction and glory and wisdom and thanksgiving, honour and power and strength to our God for ever and ever. Amen.\n℟. Thanks be to God.')
    h.R('This chapter is said at Lauds on all Sundays from the day after the octave of the Epiphany to Septuagesima, and from the day after Trinity to Advent, when the Office is of the Sunday.')
    h.H('Hymnus', 'The Hymn')
    h.R('On all Sundays from the day after the octave of the Epiphany to Lent, when the Office is of the Sunday:')
    h.P(HY['aeterne'][0] + '\n' + DEO_PATRI[0], HY['aeterne'][1] + '\n' + DEO_PATRI[1])
    h.R(NATUS)
    h.P('℣. Dominus regnavit.\n℟. Decorem induit. Alleluya.', '℣. The Lord has reigned.\n℟. He is clothed with beauty. Alleluia.')
    h.R('This versicle, with the chapter above, is said at Lauds on all Sundays until Septuagesima and from the day after Trinity to Advent, when the Office is of the Sunday. From Septuagesima to Lent the versicle is: ℣. Domine, refugium factus es nobis. ℟. A generatione et progenie (“Lord, you have been our refuge. ℟. From generation to generation”).')
    h.R('In summer, from the day after Trinity Sunday to Advent, on Sundays and weekdays when the Office is of the Sunday or of the weekday, the hymn is:')
    h.P(*HY['ecce'])
    h.H(*CANT[231])
    h.R('The antiphon on the Benedictus is the Sunday’s own, from the Proper of the Season: see “Sunday antiphons on the Benedictus and the Magnificat” in this menu.')
    h.P(*psalm(231))
    h.P(*GLORIA)
    h.R('Then the prayer of the Sunday, as in the Mass (Rite → Sarum → Mass: the collect), and the memorials. The book then prints the psalm for peace, with its prayers (check when it is said):')
    h.H(*head(122))
    h.P(*psalm(122))
    h.P(*GLORIA)
    h.P('Kyrie eleyson. Christe eleyson. Kyrie eleyson.\nPater noster.\n℣. Et ne nos inducas in tentationem.\n℟. Sed libera nos a malo.\n' + PRECES_END[0],
        'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nOur Father.\n℣. And lead us not into temptation.\n℟. But deliver us from evil.\n' + PRECES_END[1])
    h.P('Ecclesiæ tuæ, quæsumus, Domine, preces placatus admitte: ut destructis adversitatibus et erroribus universis, secura tibi serviat libertate: et pacem tuam nostris concede temporibus. Per Christum Dominum nostrum.\n℟. Amen.',
        'Graciously receive, we ask you, O Lord, the prayers of your Church: that, all adversities and errors being destroyed, she may serve you in safe freedom; and grant your peace in our times. Through Christ our Lord.\n℟. Amen.')
    return ['laudes-dominica', {'la': 'In Dominicis diebus ad Laudes', 'en': 'Sunday Lauds'}, h.o]


def lauds_feria(key, la, en, mis, dayps, deus, cant, laud, hymn, ben):
    h = Hour()
    h.R('Lauds as the Psalter gives them for ordinary weekdays: from the day after the octave of the Epiphany to Lent, and from the day after Trinity Sunday to Advent, when the Office is of the weekday. Feasts and the other seasons have their own parts in the Proper (not yet in this app).')
    h.R('Lauds follow Matins at once. Before Lauds:')
    h.P('℣. Fiat misericordia tua, Domine, super nos.\n℟. Quemadmodum speravimus in te.', '℣. Let your mercy, O Lord, be upon us.\n℟. As we have hoped in you.')
    h.opening('')
    h.group([50], mis)
    h.group([dayps[0]], dayps[1])
    h.group([62, 66], deus)
    h.group([cant[0]], cant[1])
    h.group([148, 149, 150], laud)
    h.H('Capitulum. j. Corin. xvj.', 'The Chapter (1 Corinthians 16)')
    h.P('Vigilate et orate: state in fide: viriliter agite et confortamini: et omnia vestra in charitate fiant.\n℟. Deo gratias.',
        'Watch and pray: stand fast in the faith: do manfully and be strengthened: and let all your things be done in charity.\n℟. Thanks be to God.')
    h.R('This chapter is said at Lauds on all weekdays from the day after the octave of the Epiphany to Ash Wednesday, and from the day after Trinity to Advent, when the Office is of the weekday.')
    h.H('Hymnus', 'The Hymn')
    h.R(HYMN_RUBRIC[hymn])
    h.P(HY[hymn][0] + '\n' + DEO_PATRI[0], HY[hymn][1] + '\n' + DEO_PATRI[1])
    h.P(*V_LAUDS_FERIA)
    h.group([231], ben)
    h.H('Preces feriales', 'The weekday Preces')
    h.R('Then the weekday Preces are said, kneeling (check):')
    h.P(*PRECES_FERIALES)
    h.R('Then Psalm 50, Miserere mei Deus, is said whole, without chant, with Gloria Patri and Sicut erat. When the psalm is finished the priest alone rises and goes to the step of the choir, and says these versicles:')
    h.P(*PRECES_END)
    h.R('Then the prayer of the day: on a weekday the collect of the Sunday before, as in the Mass (Rite → Sarum → Mass). Then the memorials: of the Cross, of Our Lady and of All Saints (from the day after Trinity to Advent; from the octave of the Epiphany to the Purification and after it, of Our Lady and All Saints). The book gives these memorials after Monday Lauds (fasc. II, pp. 89–95: see “The common memorials” in this menu).')
    return ['laudes-' + key, {'la': la, 'en': en}, h.o]


def prime(sunday):
    h = Hour()
    h.R('Prime as the Psalter gives it for ' + ('Sundays' if sunday else 'weekdays') + ' from the day after the octave of the Epiphany to Lent and from the day after Trinity Sunday to Advent, when the Office is of the ' + ('Sunday' if sunday else 'weekday') + '.')
    h.opening(' (and the Creed: check)')
    h.H('Hymnus', 'The Hymn')
    h.P(HY['jam'][0] + '\n' + DEO_PATRI[0], HY['jam'][1] + '\n' + DEO_PATRI[1])
    if sunday:
        h.R('On Sundays the book gives first Psalms 21 to 25. The rubric over the Quicumque speaks of “all Sundays whenever Deus, Deus meus, respice is said with the other psalms at Prime”: so these five psalms are said on some Sundays only (check which).')
        ant = ('Dominus regit me, et nihil mihi deerit: in loco pascuae ibi me collocavit.', 'The Lord rules me, and I shall want nothing: he has set me in a place of pasture.')
        refs = [21, 22, 23, 24, 25, 53, 117, (118, 1, 16), (118, 17, 32)]
    else:
        ant = ('Deus exaudi orationem meam: auribus percipe verba oris mei.', 'O God, hear my prayer: give ear to the words of my mouth.')
        refs = [53, (118, 1, 16), (118, 17, 32)]
    h.P('Ant. ' + ' '.join(ant[0].split()[:2]).rstrip(':,.') + '…', 'Ant. ' + ' '.join(ant[1].split()[:4]).rstrip(':,.') + '…')
    for r in refs:
        r = r if isinstance(r, tuple) else (r,)
        h.H(*head(*r))
        h.P(*psalm(*r))
        h.P(*GLORIA)
        if sunday and r == (117,):
            h.R('From Septuagesima to Easter, on Sundays, Psalm 92, Dominus regnavit, is said instead of Psalm 117.')
    h.R('The antiphon on these psalms ' + ('on Sundays' if sunday else 'on weekdays') + ' from the day after the octave of the Epiphany to Septuagesima and from the day after Trinity to Advent' + ('' if sunday else '; in Advent it is Veni et libera nos, Deus noster (“Come and deliver us, O our God”)') + ':')
    h.P('Ant. ' + ant[0], 'Ant. ' + ant[1])
    h.H(*CANT[234])
    if sunday:
        qa = ('Te jure laudant, te adorant, te glorificant omnes creaturae tuae, o beata Trinitas.', 'Rightly do all your creatures praise you, adore you, glorify you, O blessed Trinity.')
        h.R('On the simple Sundays of the year the antiphon is Te jure laudant. On the Sundays when Psalms 21–25 are said it is: Te Deum Patrem ingenitum, te Filium unigenitum, te Spiritum Sanctum Paraclitum, sanctam et individuam Trinitatem, toto corde et ore confitemur, laudamus atque benedicimus: tibi gloria in secula (“You, God the Father unbegotten, you the only-begotten Son, you the Holy Spirit the Comforter, holy and undivided Trinity, we confess with all our heart and mouth, we praise and bless: to you be glory for ever”).')
    else:
        qa = ('Gloria tibi Trinitas aequalis, una Deitas, et ante omnia secula, et nunc et in perpetuum.', 'Glory to you, equal Trinity, one Godhead, both before all ages, and now and for ever.')
    h.group([234], qa)
    h.R('In Eastertide Alleluya is added to the antiphon.')
    if sunday:
        h.H('Capitulum. j. Tymoth. j.', 'The Chapter (1 Timothy 1)')
        h.P('Regi seculorum immortali, invisibili, soli Deo honor et gloria in secula seculorum. Amen.\n℟. Deo gratias.',
            'To the King of ages, immortal, invisible, the only God, be honour and glory for ever and ever. Amen.\n℟. Thanks be to God.')
    else:
        h.H('Capitulum. Zacharie viij.', 'The Chapter (Zacharias 8)')
        h.P('Pacem et veritatem diligite, ait Dominus omnipotens.\n℟. Deo gratias.', 'Love peace and truth, says the Lord almighty.\n℟. Thanks be to God.')
        h.R('This chapter is said on the weekdays of Advent, from the day after the octave of the Epiphany to Maundy Thursday, and from the day after Trinity to Advent, when the Office is of the weekday; whenever it is said at Prime, the Preces are said with prostrations at all the Hours. On other weekdays (from the octave of Easter to Pentecost, and some vigils) the chapter is Domine, miserere nostri (Isaias 33).')
    h.P('℟. Jesu Christe, Fili Dei vivi, miserere nobis.\n℣. Qui sedes ad dexteram Patris.\n℟. Miserere nobis.\n℣. Gloria Patri, et Filio, et Spiritui Sancto.\n℟. Jesu Christe, Fili Dei vivi, miserere nobis.',
        '℟. Jesus Christ, Son of the living God, have mercy on us.\n℣. You who sit at the right hand of the Father.\n℟. Have mercy on us.\n℣. Glory be to the Father, and to the Son, and to the Holy Ghost.\n℟. Jesus Christ, Son of the living God, have mercy on us.')
    h.R('This is the form for these seasons. At Christmas, in Eastertide and on some feasts Alleluya is added and other verses are said (the book, fasc. II, pp. 47–49).')
    h.P('℣. Exurge, Domine, adjuva nos.\n℟. Et libera nos propter nomen tuum.', '℣. Arise, O Lord, help us.\n℟. And deliver us for your name’s sake.')
    h.H('Preces', 'The Preces')
    h.P('Kyrie eleyson. Christe eleyson. Kyrie eleyson.\nPater noster.\n℣. Et ne nos inducas in tentationem.\n℟. Sed libera nos a malo.\n'
        '℣. Vivet anima mea, et laudabit te.\n℟. Et judicia tua adjuvabunt me.\n℣. Erravi sicut ovis quæ periit.\n℟. Quære servum tuum, Domine, quia mandata tua non sum oblitus.\n'
        'Credo in Deum (secretly) … ℣. Carnis resurrectionem.\n℟. Et vitam æternam. Amen.\n℣. Repleatur os meum laude.\n℟. Ut cantem gloriam tuam, tota die magnitudinem tuam.\n'
        '℣. Domine, averte faciem tuam a peccatis meis.\n℟. Et omnes iniquitates meas dele.\n℣. Cor mundum crea in me, Deus.\n℟. Et spiritum rectum innova in visceribus meis.\n'
        '℣. Ne projicias me a facie tua.\n℟. Et Spiritum Sanctum tuum ne auferas a me.\n℣. Redde mihi lætitiam salutaris tui.\n℟. Et spiritu principali confirma me.\n'
        '℣. Eripe me, Domine, ab homine malo.\n℟. A viro iniquo eripe me.\n℣. Eripe me de inimicis meis, Deus meus.\n℟. Et ab insurgentibus in me libera me.\n'
        '℣. Eripe me de operantibus iniquitatem.\n℟. Et de viris sanguinum salva me.\n℣. Sic psalmum dicam nomini tuo in seculum seculi.\n℟. Ut reddam vota mea de die in diem.\n'
        '℣. Exaudi nos, Deus salutaris noster.\n℟. Spes omnium finium terræ, et in mari longe.\n℣. Deus, in adjutorium meum intende.\n℟. Domine, ad adjuvandum me festina.\n'
        '℣. Sanctus Deus, sanctus fortis, sanctus et immortalis.\n℟. Agnus Dei, qui tollis peccata mundi, miserere nobis.\n'
        '℣. Benedic, anima mea, Domino.\n℟. Et omnia quæ intra me sunt nomini sancto ejus.\n℣. Benedic, anima mea, Domino.\n℟. Et noli oblivisci omnes retributiones ejus.\n'
        '℣. Qui propitiatur omnibus iniquitatibus tuis.\n℟. Qui sanat omnes infirmitates tuas.\n℣. Qui redimit de interitu vitam tuam.\n℟. Qui coronat te in misericordia et miserationibus.\n'
        '℣. Qui replet in bonis desiderium tuum.\n℟. Renovabitur ut aquilæ juventus tua.',
        'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nOur Father.\n℣. And lead us not into temptation.\n℟. But deliver us from evil.\n'
        '℣. My soul shall live and shall praise you.\n℟. And your judgments shall help me.\n℣. I have gone astray like a sheep that is lost.\n℟. Seek your servant, O Lord, for I have not forgotten your commandments.\n'
        'I believe in God (secretly) … ℣. The resurrection of the body.\n℟. And life everlasting. Amen.\n℣. Let my mouth be filled with praise.\n℟. That I may sing your glory, your greatness all the day long.\n'
        '℣. O Lord, turn away your face from my sins.\n℟. And blot out all my iniquities.\n℣. Create a clean heart in me, O God.\n℟. And renew a right spirit within me.\n'
        '℣. Cast me not away from your face.\n℟. And take not your Holy Spirit from me.\n℣. Restore to me the joy of your salvation.\n℟. And strengthen me with a perfect spirit.\n'
        '℣. Deliver me, O Lord, from the evil man.\n℟. Rescue me from the unjust man.\n℣. Deliver me from my enemies, O my God.\n℟. And defend me from them that rise up against me.\n'
        '℣. Deliver me from them that work iniquity.\n℟. And save me from bloody men.\n℣. So will I sing a psalm to your name for ever and ever.\n℟. That I may pay my vows from day to day.\n'
        '℣. Hear us, O God our Saviour.\n℟. The hope of all the ends of the earth, and in the sea afar off.\n℣. O God, come to my assistance.\n℟. O Lord, make haste to help me.\n'
        '℣. Holy God, holy and strong, holy and immortal.\n℟. Lamb of God, who take away the sins of the world, have mercy on us.\n'
        '℣. Bless the Lord, O my soul.\n℟. And let all that is within me bless his holy name.\n℣. Bless the Lord, O my soul.\n℟. And never forget all he has done for you.\n'
        '℣. Who forgives all your iniquities.\n℟. Who heals all your diseases.\n℣. Who redeems your life from destruction.\n℟. Who crowns you with mercy and compassion.\n'
        '℣. Who satisfies your desire with good things.\n℟. Your youth shall be renewed like the eagle’s.')
    h.R('Then the Confiteor, Misereatur and the absolution, as at Compline (Rite → Sarum → Office → Compline). Then:')
    p = ('℣. Deus, tu conversus vivificabis nos.\n℟. Et plebs tua lætabitur in te.\n℣. Ostende nobis, Domine, misericordiam tuam.\n℟. Et salutare tuum da nobis.\n'
         '℣. Dignare, Domine, die isto.\n℟. Sine peccato nos custodire.\n℣. Miserere nostri, Domine.\n℟. Miserere nostri.\n'
         '℣. Fiat misericordia tua, Domine, super nos.\n℟. Quemadmodum speravimus in te.\n',
         '℣. O God, you will turn and bring us to life.\n℟. And your people shall rejoice in you.\n℣. Show us, O Lord, your mercy.\n℟. And grant us your salvation.\n'
         '℣. Vouchsafe, O Lord, this day.\n℟. To keep us without sin.\n℣. Have mercy on us, O Lord.\n℟. Have mercy on us.\n'
         '℣. Let your mercy, O Lord, be upon us.\n℟. As we have hoped in you.\n')
    if not sunday:
        h.R('On weekdays, after Fiat misericordia, the versicle Exaudi, Domine, vocem meam follows, and the rest as at Compline (check).')
        p = (p[0] + '℣. Exaudi, Domine, vocem meam qua clamavi ad te.\n℟. Miserere mei, et exaudi me.\n', p[1] + '℣. Hear, O Lord, my voice with which I have cried to you.\n℟. Have mercy on me, and hear me.\n')
    h.P(p[0] + '℣. Domine Deus virtutum, converte nos.\n℟. Et ostende faciem tuam, et salvi erimus.\n℣. Domine, exaudi orationem meam.\n℟. Et clamor meus ad te veniat.\n℣. Dominus vobiscum.\n℟. Et cum spiritu tuo.\nOremus.',
        p[1] + '℣. O Lord God of hosts, convert us.\n℟. And show us your face, and we shall be saved.\n℣. O Lord, hear my prayer.\n℟. And let my cry come to you.\n℣. The Lord be with you.\n℟. And with your spirit.\nLet us pray.')
    h.R('On all Sundays, on saints’ days that are not doubles, and on weekdays outside Easter week, this prayer:')
    h.P('Domine Sancte, Pater omnipotens, æterne Deus, qui nos ad principium hujus diei pervenire fecisti: tua nos hodie salva virtute, et concede, ut in hac die ad nullum declinemus peccatum, nec ullum incurramus periculum: sed semper ad tuam justitiam faciendam omnis nostra actio tuo moderamine dirigatur. Per Dominum.\n℟. Amen.\n℣. Dominus vobiscum.\n℟. Et cum spiritu tuo.\n℣. Benedicamus Domino.\n℟. Deo gratias.',
        'O Lord, holy Father, almighty, eternal God, who have brought us to the beginning of this day: save us today by your power, and grant that on this day we may turn aside to no sin and run into no danger, but that all our doing may always be directed by your governance to do what is just in your sight. Through our Lord.\n℟. Amen.\n℣. The Lord be with you.\n℟. And with your spirit.\n℣. Let us bless the Lord.\n℟. Thanks be to God.')
    h.R('(On double feasts the prayer is In hac hora hujus diei, “In this hour of this day fill us, O Lord, with your mercy”.) Then, in choir, the reading of the martyrology (check: not printed here); then the priest says:')
    h.P('℣. Pretiosa in conspectu Domini.\n℟. Mors sanctorum ejus.', '℣. Precious in the sight of the Lord.\n℟. Is the death of his saints.')
    h.R('Then the priest says, without Dominus vobiscum and without Oremus:')
    h.P('Sancta Maria, Mater Domini Dei nostri Jesu Christi, atque omnes sancti justi et electi Dei intercedant et orent pro nobis peccatoribus ad Dominum Deum nostrum: ut nos mereamur ab eo adjuvari et salvari: qui in Trinitate perfecta vivit et regnat Deus, per omnia secula seculorum. Amen.',
        'May holy Mary, Mother of our Lord God Jesus Christ, and all the saints, the just and the chosen of God, intercede and pray for us sinners to the Lord our God, that we may be found worthy to be helped and saved by him, who lives and reigns God in perfect Trinity, for ever and ever. Amen.')
    h.R('The priest says Deus in adjutorium meum intende, ℟. Domine ad adjuvandum me festina, and this is said three times; then:')
    h.P('Gloria Patri. Sicut erat.\nKyrie eleyson. Christe eleyson. Kyrie eleyson.\nPater noster.\n℣. Et ne nos inducas in tentationem.\n℟. Sed libera nos a malo.\n'
        '℣. Et veniat super nos misericordia tua, Domine.\n℟. Salutare tuum secundum eloquium tuum.\n℣. Et respice in servos tuos et in opera tua.\n℟. Et dirige filios eorum.\n'
        '℣. Et sit splendor Domini Dei nostri super nos, et opera manuum nostrarum dirige super nos.\n℟. Et opus manuum nostrarum dirige.\nOremus.',
        'Glory be to the Father. As it was.\nLord, have mercy. Christ, have mercy. Lord, have mercy.\nOur Father.\n℣. And lead us not into temptation.\n℟. But deliver us from evil.\n'
        '℣. And let your mercy come upon us, O Lord.\n℟. Your salvation according to your word.\n℣. And look upon your servants and upon your works.\n℟. And direct their children.\n'
        '℣. And let the brightness of the Lord our God be upon us, and direct the works of our hands over us.\n℟. Yea, the work of our hands do you direct.\nLet us pray.')
    h.R('On all feasts and days except doubles (and whenever the choir is not ruled), this prayer, without Dominus vobiscum, with Oremus only:')
    h.P('Dirigere et sanctificare et regere dignare, Domine Deus, quæsumus, corda et corpora nostra in lege tua, et in operibus mandatorum tuorum: ut hic et in æternum, te auxiliante, sani et salvi esse mereamur. Per Dominum.\n℟. Amen.\n℣. Dominus vobiscum.\n℟. Et cum spiritu tuo.\n℣. Benedicamus Domino.\n℟. Deo gratias.',
        'Vouchsafe, we ask you, O Lord God, to direct, sanctify and rule our hearts and bodies in your law and in the works of your commandments: that here and for ever, with your help, we may be found worthy to be safe and sound. Through our Lord.\n℟. Amen.\n℣. The Lord be with you.\n℟. And with your spirit.\n℣. Let us bless the Lord.\n℟. Thanks be to God.')
    k = 'dominica' if sunday else 'feria'
    return ['prima-' + k, {'la': 'Ad Primam' + (' in Dominicis' if sunday else ' in feriis'), 'en': 'Prime' + (' on Sundays' if sunday else ' on weekdays')}, h.o]


# Terce, Sext, None: (key, la, en, hymn, Psalm 118 verses, Sunday (ant, chapter, resp, versicle), weekday (ant, chapter, resp, versicle))
HOURS = [
    ('tertia', 'Ad Tertiam', 'Terce', 'nunc', [(33, 48), (49, 64), (65, 80)],
     (('Laus et perennis gloria Deo Patri et Filio, Sancto simul Paraclito, in secula seculorum.', 'Praise and everlasting glory to God the Father and the Son, and likewise to the Holy Comforter, for ever and ever.'),
      ('Capitulum. ij. Corin. ultimo.', 'The Chapter (2 Corinthians 13)', 'Gratia Domini nostri Jesu Christi, et charitas Dei, et communicatio Sancti Spiritus sit semper cum omnibus nobis.', 'The grace of our Lord Jesus Christ, and the charity of God, and the communication of the Holy Ghost be always with us all.'),
      ('Inclina cor meum, Deus,', 'In testimonia tua.', 'Averte oculos meos ne videant vanitatem: in via tua vivifica me.', 'Incline my heart, O God,', 'to your testimonies.', 'Turn away my eyes that they may not behold vanity: quicken me in your way.'),
      ('Ego dixi, Domine, miserere mei.', 'Sana animam meam, quia peccavi tibi.', 'I said: O Lord, have mercy on me.', 'Heal my soul, for I have sinned against you.')),
     (('Veniant mihi miserationes tuae, et vivam.', 'Let your tender mercies come to me, and I shall live.'),
      ('Capitulum. Hieremie xvij.', 'The Chapter (Jeremias 17)', 'Sana me, Domine, et sanabor: salvum me fac, et salvus ero: quoniam laus mea tu es.', 'Heal me, O Lord, and I shall be healed: save me, and I shall be saved: for you are my praise.'),
      ('Sana animam meam,', 'Quia peccavi tibi.', 'Ego dixi, Domine, miserere mei.', 'Heal my soul,', 'for I have sinned against you.', 'I said: O Lord, have mercy on me.'),
      ('Adjutor meus esto, Domine.', 'Ne derelinquas me, neque despicias me, Deus salutaris meus.', 'Be my helper, O Lord.', 'Forsake me not, nor despise me, O God my Saviour.')),
     ('Tuam, Domine, excita potentiam, et veni ad salvandum nos.', 'Stir up your might, O Lord, and come to save us.')),
    ('sexta', 'Ad Sextam', 'Sext', 'rector', [(81, 96), (97, 112), (113, 128)],
     (('Gloria laudis resonet in ore omnium Patri genitaeque Proli: Spiritui Sancto pariter resultet laude perenni.', 'Let glory of praise sound in the mouth of all to the Father and the begotten Son: let it ring out likewise to the Holy Spirit in everlasting praise.'),
      ('Capitulum. j. Johannis v.', 'The Chapter (1 John 5)', 'Tres sunt qui testimonium dant in caelo: Pater, Verbum, et Spiritus Sanctus: et hi tres unum sunt.', 'There are three who give testimony in heaven: the Father, the Word, and the Holy Ghost: and these three are one.'),
      ('In æternum, Domine,', 'Permanet verbum tuum.', 'In caelo et in seculum seculi veritas tua.', 'For ever, O Lord,', 'your word stands firm.', 'In heaven, and for ever and ever, is your truth.'),
      ('Dominus regit me, et nihil mihi deerit.', 'In loco pascuae ibi me collocavit.', 'The Lord rules me, and I shall want nothing.', 'He has set me in a place of pasture.')),
     (('Non confundas me, Domine, ab expectatione mea.', 'Do not put me to shame, O Lord, in my expectation.'),
      ('Capitulum. j. Thessalonicenses v.', 'The Chapter (1 Thessalonians 5)', 'Omnia probate: quod bonum est tenete: ab omni specie mala abstinete vos.', 'Prove all things: hold fast that which is good: from all appearance of evil refrain yourselves.'),
      ('Benedicam Dominum', 'In omni tempore.', 'Semper laus ejus in ore meo.', 'I will bless the Lord', 'at all times.', 'His praise shall be always in my mouth.'),
      ('Dominus regit me, et nihil mihi deerit.', 'In loco pascuae ibi me collocavit.', 'The Lord rules me, and I shall want nothing.', 'He has set me in a place of pasture.')),
     ('In tuo adventu erue nos, Domine.', 'At your coming deliver us, O Lord.')),
    ('nona', 'Ad Nonam', 'None', 'rerum', [(129, 144), (145, 160), (161, 176)],
     (('Ex quo omnia, per quem omnia, in quo omnia: ipsi gloria in secula.', 'From whom are all things, through whom are all things, in whom are all things: to him be glory for ever.'),
      ('Capitulum. Ad Ephesios v.', 'The Chapter (Ephesians 4)', 'Unus Dominus, una fides, unum baptisma: unus Deus et Pater omnium, qui est super omnes, et per omnia, et in omnibus nobis: qui est benedictus in secula.', 'One Lord, one faith, one baptism: one God and Father of all, who is above all, and through all, and in us all: who is blessed for ever.'),
      ('Clamavi in toto corde:', 'Exaudi me, Domine.', 'Justificationes tuas requiram.', 'I have cried with my whole heart:', 'hear me, O Lord.', 'I will seek your justifications.'),
      ('Ab occultis meis munda me, Domine.', 'Et ab alienis parce servo tuo.', 'From my secret sins cleanse me, O Lord.', 'And from those of others spare your servant.')),
     (('Juxta eloquium tuum da mihi intellectum, Domine.', 'Give me understanding, O Lord, according to your word.'),
      ('Capitulum. Ad Galathas vj.', 'The Chapter (Galatians 6)', 'Alter alterius onera portate: et sic adimplebitis legem Christi.', 'Bear one another’s burdens: and so you shall fulfil the law of Christ.'),
      ('Redime me, Domine,', 'Et miserere mei.', 'Pes enim meus stetit in via recta: in ecclesiis benedicam te, Domine.', 'Redeem me, O Lord,', 'and have mercy on me.', 'For my foot has stood in the right way: in the churches I will bless you, O Lord.'),
      ('Ab occultis meis munda me, Domine.', 'Et ab alienis parce servo tuo.', 'From my secret sins cleanse me, O Lord.', 'And from those of others spare your servant.')),
     ('Veni, Domine, et noli tardare: relaxa facinora plebis tuae Israel.', 'Come, O Lord, and do not delay: forgive the misdeeds of your people Israel.')),
]


def little(key, la, en, hymn, parts, sun, fer, adv):
    h = Hour()
    h.R(f'{en} as the Psalter gives it for Sundays and weekdays from the day after the octave of the Epiphany to Lent and from the day after Trinity Sunday to Advent. The psalms are the same every day; the antiphon, chapter and responsory differ on Sundays and on weekdays.')
    h.opening('')
    h.H('Hymnus', 'The Hymn')
    h.P(HY[hymn][0] + '\n' + PRAESTA[0], HY[hymn][1] + '\n' + PRAESTA[1])
    h.R('On Sundays the antiphon is ' + sun[0][0].split()[0] + ' …; on weekdays ' + fer[0][0].split()[0] + ' … (both are given in full after the psalms).')
    for a, b in parts:
        h.H(*head(118, a, b))
        h.P(*psalm(118, a, b))
        h.P(*GLORIA)
    for lab, (ant, cap, resp, vers) in (('On Sundays', sun), ('On weekdays', fer)):
        h.H(lab + ' (Latin: ' + ('In Dominicis' if lab == 'On Sundays' else 'In feriis') + ')', lab)
        h.P('Ant. ' + ant[0], 'Ant. ' + ant[1])
        h.H(cap[0], cap[1])
        h.P(cap[2] + '\n℟. Deo gratias.', cap[3] + '\n℟. Thanks be to God.')
        h.P(f'℟. {resp[0]} {resp[1]}\n{resp[0]} {resp[1]}\n℣. {resp[2]}\n℟. {resp[1]}\n℣. Gloria Patri, et Filio, et Spiritui Sancto.\n℟. {resp[0]} {resp[1]}',
            f'℟. {resp[3]} {resp[4]}\n{resp[3]} {resp[4]}\n℣. {resp[5]}\n℟. {resp[4]}\n℣. Glory be to the Father, and to the Son, and to the Holy Ghost.\n℟. {resp[3]} {resp[4]}')
        h.P(f'℣. {vers[0]}\n℟. {vers[1]}', f'℣. {vers[2]}\n℟. {vers[3]}')
    h.R(f'On the weekdays of Advent the antiphon is {adv[0]} (“{adv[1]}”), with the Advent chapter and responsory (fasc. II, p. 59 ff.; not yet in this app).')
    h.R('Then (check: the end of the Hour is not printed here): Dominus vobiscum, Oremus, the prayer of the day (on a weekday the collect of the Sunday before, as in the Mass), Dominus vobiscum, Benedicamus Domino. On the weekdays when the chapter Pacem et veritatem is said at Prime, the Preces are said before the prayer, with prostrations.')
    return [key, {'la': la, 'en': en}, h.o]

def M(h, ant, v, ors):
    """One memorial: antiphon, versicle, prayer(s); each a (la, en) pair; ors: list of prayers (the first, or one of the others)."""
    h.P('Ant. ' + ant[0], 'Ant. ' + ant[1])
    h.P(v[0], v[1])
    for k, o in enumerate(ors):
        if k: h.R('Or this prayer:')
        h.P('Oremus.\n' + o[0], 'Let us pray.\n' + o[1])


V_JESSE = ('℣. Egredietur virga de radice Jesse.\n℟. Et flos de radice ejus ascendet.', '℣. There shall come forth a rod out of the root of Jesse.\n℟. And a flower shall rise up out of his root.')
V_POST = ('℣. Post partum, Virgo, inviolata permansisti.\n℟. Dei Genitrix, intercede pro nobis.', '℣. After childbirth, O Virgin, you remained inviolate.\n℟. Mother of God, intercede for us.')
V_MIRAB = ('℣. Mirabilis Deus in sanctis suis.\n℟. Et gloriosus in majestate sua.', '℣. God is wonderful in his saints.\n℟. And glorious in his majesty.')
V_LAET = ('℣. Lætamini in Domino et exultate, justi.\n℟. Et gloriamini, omnes recti corde.', '℣. Be glad in the Lord and rejoice, you just.\n℟. And glory, all you right of heart.')
V_CRUX = ('℣. Omnis terra adoret te, Deus, et psallat tibi.\n℟. Psalmum dicat nomini tuo.', '℣. Let all the earth adore you, O God, and sing to you.\n℟. Let it sing a psalm to your name.')
O_ADV = ('Deus, qui de beatæ Mariæ Virginis utero Verbum tuum, Angelo nuntiante, carnem suscipere voluisti: præsta supplicibus tuis, ut qui vere eam Dei Genitricem credimus, ejus apud te intercessionibus adjuvemur. Per eundem Christum Dominum nostrum.\n℟. Amen.',
         'O God, who willed that your Word should take flesh in the womb of the blessed Virgin Mary at the message of an Angel: grant to us your suppliants that we, who truly believe her to be the Mother of God, may be helped by her intercession with you. Through the same Christ our Lord.\n℟. Amen.')
O_CONSC = ('Conscientias nostras, quæsumus, Domine, visitando purifica: ut veniens Jesus Christus Filius tuus cum omnibus sanctis, paratam sibi in nobis inveniat mansionem. Qui tecum vivit et regnat.\n℟. Amen.',
           'Cleanse our consciences, O Lord, we beseech you, by your visitation: that Jesus Christ your Son, when he comes with all the saints, may find in us a dwelling prepared for himself. Who lives and reigns with you.\n℟. Amen.')
O_SALUTIS = ('Deus, qui salutis æternæ, beatæ Mariæ virginitate fecunda, humano generi præmia præstitisti: tribue, quæsumus, ut ipsam pro nobis intercedere sentiamus, per quam meruimus auctorem vitæ suscipere, Dominum nostrum Jesum Christum Filium tuum.\n℟. Amen.',
             'O God, who by the fruitful virginity of blessed Mary have bestowed on mankind the rewards of eternal salvation: grant, we beseech you, that we may feel her intercession for us, through whom we were found worthy to receive the author of life, our Lord Jesus Christ your Son.\n℟. Amen.')
O_FAMUL = ('Famulorum tuorum, quæsumus, Domine, delictis ignosce: ut qui tibi placere de actibus nostris non valemus, Genitricis Filii tui Domini Dei nostri intercessione salvemur. Per eundem Dominum nostrum.\n℟. Amen.',
           'Pardon, O Lord, we beseech you, the sins of your servants: that we, who cannot please you by our own deeds, may be saved by the intercession of the Mother of your Son, our Lord God. Through the same our Lord.\n℟. Amen.')
O_OMNIP = ('Omnipotens sempiterne Deus, nos famulos tuos dextera tuæ potentiæ a cunctis protege periculis: et gloriosa beatæ Mariæ semper virginis intercessione, fac nos præsenti gaudere prosperitate et futura. Per Christum Dominum nostrum.\n℟. Amen.',
           'Almighty, everlasting God, protect us your servants from all dangers with the right hand of your power: and by the glorious intercession of blessed Mary ever virgin, make us rejoice in prosperity now and in the life to come. Through Christ our Lord.\n℟. Amen.')
O_SANCTI = [('Infirmitatem nostram, quæsumus, Domine, propitius respice: et mala omnia quæ juste meremur, omnium sanctorum tuorum intercessione averte. Per Christum Dominum nostrum.\n℟. Amen.',
             'Look mercifully, O Lord, we beseech you, on our weakness: and by the intercession of all your saints turn away from us all the evils that we justly deserve. Through Christ our Lord.\n℟. Amen.'),
            ('Omnium sanctorum tuorum, quæsumus, Domine, intercessione placatus, et veniam nobis delictorum tribue, et remedia sempiterna concede. Per Christum Dominum nostrum.\n℟. Amen.',
             'Appeased, O Lord, we beseech you, by the intercession of all your saints, grant us pardon of our sins and give us everlasting remedies. Through Christ our Lord.\n℟. Amen.'),
            ('Vide, Domine, infirmitates nostras: et, intercedentibus omnibus sanctis tuis, celeri nobis pietate succurre. Per Dominum nostrum.\n℟. Amen.',
             'See, O Lord, our weaknesses: and, all your saints interceding, come quickly to our help in your loving kindness. Through our Lord.\n℟. Amen.'),
            ('Tribue, quæsumus, Domine, omnes sanctos tuos jugiter orare pro nobis: et eos semper clementer audire digneris. Per Dominum nostrum.\n℟. Amen.',
             'Grant, we beseech you, O Lord, that all your saints may pray for us without ceasing: and that you may always mercifully hear them. Through our Lord.\n℟. Amen.')]
O_CRUX = [('Deus, qui sanctam crucem ascendisti, et mundi tenebras illuminasti: tu corda et corpora nostra illuminare digneris, Salvator mundi. Qui cum Deo Patre.\n℟. Amen.',
           'O God, who ascended the holy cross and enlightened the darkness of the world: deign to enlighten our hearts and bodies, Saviour of the world. Who with God the Father.\n℟. Amen.'),
          ('Perpetua, quæsumus, Domine, pace custodi quos per lignum sanctæ crucis redimere dignatus es, Salvator mundi. Qui cum Deo Patre.\n℟. Amen.',
           'Keep in lasting peace, O Lord, we beseech you, those whom you deigned to redeem by the wood of the holy cross, Saviour of the world. Who with God the Father.\n℟. Amen.'),
          ('Adesto nobis, Domine Deus noster: et quos sanctæ crucis lætari facis honore, ejus quoque perpetuis defende subsidiis. Per Christum Dominum nostrum.\n℟. Amen.',
           'Be with us, O Lord our God: and defend with its lasting help those whom you make to rejoice in the honour of the holy cross. Through Christ our Lord.\n℟. Amen.')]


def memorials():
    h = Hour()
    h.R('The common memorials said after the prayer at Lauds (the book: “ad Matutinas”) and at Vespers, as the Psalter gives them after Monday Lauds (fasc. II, pp. 89–95). Which are said depends on the season; on feasts and Sundays fewer or none (check the rubrics of the day). Our own English.')
    h.H('In Adventu', 'In Advent')
    h.R('In Advent, when the Office is of the weekday. At Lauds, of Our Lady:')
    M(h, ('Spiritus Sanctus in te descendet, Maria: ne timeas, habens in utero Filium Dei, alleluya.', 'The Holy Spirit shall come down upon you, Mary: do not fear, for you have in your womb the Son of God, alleluia.'), V_JESSE, [O_ADV])
    h.R('Of All Saints:')
    M(h, ('Ecce Dominus veniet, et omnes sancti ejus cum eo: et erit in die illa lux magna, alleluya.', 'Behold, the Lord shall come, and all his saints with him: and in that day there shall be a great light, alleluia.'),
      ('℣. Ecce apparebit Dominus super nubem candidam.\n℟. Et cum eo sanctorum millia.', '℣. Behold, the Lord shall appear upon a white cloud.\n℟. And with him thousands of saints.'), [O_CONSC])
    h.R('At Vespers, of Our Lady (the versicle and prayer as at Lauds; then the memorial of All Saints as at Lauds):')
    h.P('Ant. Ne timeas, Maria: invenisti gratiam apud Dominum: ecce concipies et paries filium, alleluya.', 'Ant. Do not fear, Mary: you have found grace with the Lord: behold, you shall conceive and bear a son, alleluia.')
    h.H('A Nativitate usque ad Purificationem', 'From Christmas to the Purification')
    h.R('From the octave of St Stephen to the Purification the memorial of Our Lady is made every day, whatever the Office, at Vespers and at Lauds, except on the Vigil and the Day of the Epiphany. On feasts of nine lessons, within octaves and on octave days when the choir is ruled, and on Sundays at both Vespers, the antiphon at Vespers is:')
    h.P('Ant. Quando natus es ineffabiliter ex Virgine, tunc impletæ sunt Scripturæ: sicut pluvia in vellus descendisti, ut salvum faceres genus humanum: te laudamus, Deus noster.', 'Ant. When you were born in a wondrous way of the Virgin, then the Scriptures were fulfilled: like rain upon the fleece you came down, to save mankind: we praise you, our God.')
    h.R('And at Lauds:')
    h.P('Ant. Ecce Maria genuit nobis Salvatorem, quem Johannes videns exclamavit, dicens: Ecce Agnus Dei, ecce qui tollit peccata mundi, alleluya.', 'Ant. Behold, Mary has borne us the Saviour, whom John seeing cried out, saying: Behold the Lamb of God, behold him who takes away the sins of the world, alleluia.')
    h.R('On weekdays, and on feasts of three lessons when the choir is not ruled, the antiphon at Vespers is:')
    h.P('Ant. Rubum quem viderat Moyses incombustum, conservatam agnovimus tuam laudabilem virginitatem: Dei Genitrix, intercede pro nobis.', 'Ant. In the bush that Moses saw unburnt we know your praiseworthy virginity preserved: Mother of God, intercede for us.')
    h.R('And at Lauds:')
    h.P('Ant. Germinavit radix Jesse, orta est stella ex Jacob, Virgo peperit Salvatorem: te laudamus, Deus noster.', 'Ant. The root of Jesse has budded, a star has risen out of Jacob, the Virgin has borne the Saviour: we praise you, our God.')
    h.R('At Lauds the versicle is always:')
    h.P(*V_POST)
    h.R('At Vespers the versicle is (nothing more is said; the response is from the psalm, check):')
    h.P('℣. Speciosus forma præ filiis hominum.\n℟. Diffusa est gratia in labiis tuis.', '℣. You are beautiful above the sons of men.\n℟. Grace is poured out upon your lips.')
    h.P('Oremus.\n' + O_SALUTIS[0], 'Let us pray.\n' + O_SALUTIS[1])
    h.R('Then the memorial of All Saints on weekdays and on feasts when the choir is not ruled, at Vespers and at Lauds (as below).')
    h.H('A Purificatione usque ad Quadragesimam', 'From the Purification to Lent')
    h.R('After the Purification, at Lauds, of Our Lady (the prayer Concede, quæsumus, misericors Deus is not said at this memorial, only at the procession):')
    M(h, ('Beata Mater et innupta Virgo, gloriosa Regina mundi, intercede pro nobis ad Dominum.', 'Blessed Mother and unwedded Virgin, glorious Queen of the world, intercede for us with the Lord.'), V_POST, [O_FAMUL, O_OMNIP])
    h.R('Of All Saints at Lauds as below. At Vespers the antiphons of Our Lady and of All Saints are those after the history Deus omnium (below), until Ash Wednesday.')
    h.H('A Deus omnium usque ad Adventum', 'From Trinity (Deus omnium) to Advent')
    h.R('From the Monday after the history Deus omnium to Advent, on weekdays, on feasts of three lessons when the choir is not ruled, and within octaves when the choir is not ruled, three memorials are said: of the Cross, of Our Lady and of All Saints. On a feast of three lessons the memorial of that saint comes first; within the octave of the Relics, the memorial of the Relics comes first, then that of the Cross.')
    h.R('At Lauds, of the Cross:')
    M(h, ('Nos autem gloriari oportet in cruce Domini nostri Jesu Christi.', 'But it befits us to glory in the cross of our Lord Jesus Christ.'), V_CRUX, O_CRUX)
    h.R('Of Our Lady:')
    M(h, ('Beata Mater et innupta Virgo, gloriosa Regina mundi, intercede pro nobis ad Dominum.', 'Blessed Mother and unwedded Virgin, glorious Queen of the world, intercede for us with the Lord.'), V_POST, [O_FAMUL, O_OMNIP])
    h.R('Of All Saints:')
    M(h, ('Exultabunt sancti in gloria: lætabuntur in cubilibus suis.', 'The saints shall rejoice in glory: they shall be joyful in their beds.'), V_MIRAB, O_SANCTI)
    h.R('At Vespers, of the Cross (or one of the other antiphons; the versicle and prayer as at Lauds):')
    for la, en in (('Salva nos, Christe Salvator, per virtutem sanctæ crucis: qui salvasti Petrum in mari, miserere nobis.', 'Save us, O Christ our Saviour, by the power of the holy cross: you who saved Peter on the sea, have mercy on us.'),
                   ('Per signum crucis de inimicis nostris libera nos, Deus noster.', 'By the sign of the cross deliver us from our enemies, O our God.'),
                   ('Adoramus te, Christe, et benedicimus tibi: quia per crucem tuam redemisti mundum.', 'We adore you, O Christ, and we bless you: because by your cross you have redeemed the world.')):
        h.P('Ant. ' + la, 'Ant. ' + en)
    h.R('Of Our Lady (one of these antiphons, each with its versicle; the prayer as at Lauds):')
    h.P('Ant. Sancta Maria Virgo, intercede pro toto mundo, quia genuisti regem orbis.\n℣. Sancta Dei Genitrix, Virgo semper Maria.\n℟. Intercede pro nobis ad Dominum Deum nostrum.',
        'Ant. Holy Virgin Mary, intercede for the whole world, for you have borne the king of the world.\n℣. Holy Mother of God, Mary ever Virgin.\n℟. Intercede for us with the Lord our God.')
    h.P('Ant. Sancta Dei Genitrix, Virgo semper Maria, intercede pro nobis ad Dominum Deum nostrum.\n' + V_POST[0], 'Ant. Holy Mother of God, Mary ever Virgin, intercede for us with the Lord our God.\n' + V_POST[1])
    h.P('Ant. In prole mater, in partu virgo: gaude et lætare, pia Mater Domini.\n℣. Sancta Dei Genitrix, Virgo semper Maria.\n℟. Intercede pro nobis ad Dominum Deum nostrum.',
        'Ant. A mother in your child, a virgin in childbirth: rejoice and be glad, loving Mother of the Lord.\n℣. Holy Mother of God, Mary ever Virgin.\n℟. Intercede for us with the Lord our God.')
    h.R('Of All Saints (one of these antiphons; the prayer as at Lauds):')
    for la, en in (('Sancti Dei omnes, qui estis consortes supernorum civium, intercedite pro nobis.', 'All you saints of God, who share the life of the citizens on high, intercede for us.'),
                   ('Omnes electi Dei nostri, memoramini ante Deum: ut vestris precibus adjuti mereamur vobis adjungi.', 'All you chosen of our God, remember us before God: that, helped by your prayers, we may be worthy to be joined to you.'),
                   ('Sanctorum precibus cunctorum redde salutem corporis ac animæ, Christe, tuis famulis.', 'At the prayers of all the saints, O Christ, give back health of body and soul to your servants.'),
                   ('O quam gloriosum est regnum, in quo cum Christo gaudent omnes sancti: amicti stolis albis sequuntur Agnum quocumque ierit.', 'O how glorious is the kingdom in which all the saints rejoice with Christ: clothed in white robes they follow the Lamb wherever he goes.')):
        h.P('Ant. ' + la, 'Ant. ' + en)
    h.P(*V_LAET)
    h.R('Or the versicle Exultent justi in conspectu Dei. ℟. Et delectentur in lætitia (“Let the just rejoice before God. ℟. And be delighted with gladness”): it is said when Lætamini was the versicle at first Vespers. Likewise at Lauds, when Mirabilis Deus is the versicle after the hymn, the memorial of All Saints has ℣. Justorum animæ in manu Dei sunt. ℟. Et non tanget illos tormentum malitiæ (“The souls of the just are in the hand of God. ℟. And the torment of malice shall not touch them”). So through the whole year, except in Advent and in Eastertide.')
    return ['memoriae', {'la': 'Memoriæ communes', 'en': 'The common memorials (after Lauds and Vespers)'}, h.o]


if __name__ == '__main__':
    out = [lauds_sunday()] + [lauds_feria(*f) for f in FERIAS] + [prime(True), prime(False)] + [little(*x) for x in HOURS] + [memorials()]
    js = ('// Sarum Lauds of the week and the Little Hours, from the Psalter of Procter and Wordsworth\'s Breviarium ad usum Sarum (fasc. II, 1879).\n'
          '// Generated by scripts/py/sarhours.py: edit that file, not this one.\n'
          'export const SARUM_HOURS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    open(ROOT + '/web/js/rites/sarum-hours.js', 'w', encoding='utf-8').write(js)
    print(len(out), 'hours,', len(js), 'bytes')
