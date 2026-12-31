"""Sarum Matins of the week, from the Psalter of Procter and Wordsworth's Breviarium ad usum Sarum
(fasc. II, 1879, cols. 1-28 (Sunday), 69-99 (Monday) and the other weekdays' Matins).
Writes web/js/rites/sarum-matins.js.  Usage: python3 -I -B scripts/py/sarmat.py
Invitatories, hymns, antiphons, versicles and rubrics are the book's (archive.org scan text,
breviariumadusum02cath); their English is our own. Psalms, the Venite and the Te Deum: Vulgate Latin
and Douay-Rheims English from Divinum Officium (see sarvesp.py). The lessons and their responsories
are not in the Psalter: they come from the season or the feast (fasc. I and III; not yet in this app)."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sarvesp import psalm, plain, GLORIA, ROOT  # noqa: E402

DO = ROOT + '/vendor/divinum-officium/web/www/horas/{}/Psalterium/'


def roman(n):
    out = ''
    for v, s in ((100, 'c'), (90, 'xc'), (50, 'l'), (40, 'xl'), (10, 'x'), (9, 'ix'), (5, 'v'), (4, 'iiij'), (1, 'i')):
        while n >= v: out += s; n -= v
    return out[:-1] + 'j' if out.endswith('i') else out


def clean(t):
    t = re.sub(r'(\w)\s*/:.*?:/(?!:)', r'\1:', t)
    t = re.sub(r'/:.*?:/(?!:)', ' ', t)
    t = re.sub(r'\s[+*=^_~]\s', ' ', ' ' + t + ' ')
    return ' '.join(t.split())


def venite():
    """Psalm 94 with the invitatory: the whole after verses 1, 3, 5 and the Gloria, the second half after 2 and 4 (Divinum Officium's marks)."""
    out = []
    for lang in ('Latin', 'English'):
        seq = []
        for l in open(DO.format(lang) + 'Invitatorium.txt', encoding='utf-8').read().split('\n'):
            l = l.strip()
            if l == '$ant': seq.append('A')
            elif l == '$ant2': seq.append('B')
            elif l == '&Gloria': seq.append('G')
            elif l.startswith('v. '): seq.append(clean(l[3:]))
        out.append(seq)
    return out


def tedeum():
    out = []
    for lang in ('Latin', 'English'):
        src = open(DO.format(lang) + 'Common/Prayers.txt', encoding='utf-8').read()
        body = src.split('[Te Deum]', 1)[1].split('\n[', 1)[0]
        lines, skip = [], False
        for l in body.split('\n'):
            l = l.strip()
            if not l: continue
            if l.startswith('(sed rubrica'): skip = True; continue  # a variant line follows: keep the first
            if skip: skip = False; continue
            l = clean(l[3:] if l.startswith('v. ') else l)
            if l: lines.append(plain(l) if lang == 'Latin' else l)
        out.append('\n'.join(lines))
    return out


class Hour:
    def __init__(s): s.o = []
    def R(s, t): s.o.append({'rubric': {'en': t}})
    def P(s, a, b): s.o.append({'prayer': {'la': a, 'en': b}})
    def H(s, a, b): s.o.append({'h': {'la': a, 'en': b}})

    def psalms(s, nums):
        for n in nums:
            s.H(f'Psalmus {roman(n)}.', f'Psalm {n}')
            s.P(*psalm(n))
            s.P(*GLORIA)

    def opening(s, inv, half, rub=None, monday=False):
        s.R('Matins begin in the night. The Lord’s Prayer and the Hail Mary having been said in silence (check: the Psalter does not print the beginning of Matins):')
        s.P('℣. Domine, labia mea aperies.\n℟. Et os meum annuntiabit laudem tuam.\n℣. Deus, in adjutorium meum intende.\n℟. Domine, ad adjuvandum me festina.',
            '℣. O Lord, you will open my lips.\n℟. And my mouth shall declare your praise.\n℣. O God, come to my assistance.\n℟. O Lord, make haste to help me.')
        s.P(*GLORIA)
        s.P('Alleluya.', 'Alleluia.')
        s.R('Instead of Alleluya, from Septuagesima to Easter: Laus tibi, Domine, Rex æternæ gloriæ (“Praise be to you, O Lord, King of eternal glory”).')
        if rub: s.R(rub)
        s.H('Invitatorium.', 'Invitatory')
        la, en = inv
        s.P(f'Invit. {la}\n{la}', f'Invit. {en}\n{en}')
        s.H('Psalmus xciiij.', 'Psalm 94')
        V = venite()
        out = [[], []]
        for k, (vl, ve) in enumerate(zip(*V)):
            if vl == 'A': out[0].append(f'Invit. {la}'); out[1].append(f'Invit. {en}')
            elif vl == 'B': out[0].append(f'Invit. {half[0]}'); out[1].append(f'Invit. {half[1]}')
            elif vl == 'G': out[0].extend(GLORIA[0].split('\n')); out[1].extend(GLORIA[1].split('\n'))
            else:
                vl = plain(vl)
                if monday and vl.startswith('Venite, exsultemus'):  # the invitatory has taken the psalm's first words
                    vl = vl.replace('Venite, exsultemus Domino, j', 'J'); ve = ve.replace('Come let us praise the Lord with joy: l', 'L')
                out[0].append(plain(vl)); out[1].append(ve)
        s.P('\n'.join(out[0]), '\n'.join(out[1]))

    def hymn(s, la, en, winter, summer=True):
        s.H('Hymnus.', 'Hymn')
        s.R(winter)
        s.P(la, en)
        s.R('Until the Purification the last verse is Gloria tibi, Domine, qui natus es de Virgine (“Glory be to you, O Lord, who were born of the Virgin”); after the Purification, Præsta, Pater piissime (“Grant it, most loving Father”).')
        if summer: s.R('In summer (from the history Deus omnium, after Trinity, to Advent) the hymn is Nocte surgentes, as on Sunday.')


NOCTE = ('Nocte surgentes vigilemus omnes,\nSemper in psalmis meditemur atque\nViribus totis Domino canamus\nDulciter hymnos.\n'
         'Ut pio regi pariter canentes,\nCum suis sanctis mereamur aulam\nIngredi cæli, simul et beatam\nDucere vitam.\n'
         'Præstet hoc nobis Deitas beata\nPatris ac Nati, pariterque Sancti\nSpiritus, cujus reboat in omni\nGloria mundo. Amen.',
         'Rising by night, let us all keep watch,\never meditate on the psalms,\nand with all our strength sing sweetly\nhymns to the Lord;\n'
         'that singing together to the loving King\nwith his saints, we may be worthy to enter\nthe hall of heaven, and with them\nlead the blessed life.\n'
         'May the blessed Godhead grant us this,\nof the Father, of the Son, and likewise of the Holy\nSpirit, whose glory resounds\nthrough all the world. Amen.')

PRIMO = ('Primo dierum omnium,\nQuo mundus extat conditus,\nVel quo resurgens Conditor\nNos morte victa liberat,\n'
         'Pulsis procul torporibus,\nSurgamus omnes ocius,\nEt nocte quæramus pium,\nSicut prophetam novimus,\n'
         'Nostras preces ut audiat,\nSuamque dextram porrigat,\nUt expiatos sordibus\nReddat polorum sedibus.\n'
         'Ut quique sacratissimo\nHujus diei tempore\nHoris quietis psallimus,\nDonis beatis muneret.\n'
         'Jam nunc Paterna claritas,\nTe postulamus affatim,\nAbsit libido sordidans,\nOmnisque actus noxius.\n'
         'Ne fœda sit vel lubrica\nCompago nostri corporis,\nPer quam averni ignibus\nIpsi crememur acrius.\n'
         'Ob hoc, Redemptor, quæsumus,\nUt probra nostra diluas,\nVitæ perennis commoda\nNobis benigne conferas.\n'
         'Quo carnis actu exules,\nEffecti ipsi cælibes,\nUt præstolamur cernui,\nMelos canamus gloriæ.',
         'On the first of all days,\non which the world was made,\nor on which the Creator, rising again,\nset us free, death being overcome,\n'
         'let us drive all sloth far away\nand all rise up quickly,\nand seek the loving God by night,\nas we know the prophet did,\n'
         'that he may hear our prayers\nand stretch out his right hand,\nand, cleansed of our stains,\ngive us back to the seats of heaven;\n'
         'that he may reward with blessed gifts\nall of us who, in the most holy\ntime of this day, sing psalms\nin the quiet hours.\n'
         'Now, O Brightness of the Father,\nwe ask you earnestly:\nlet every defiling desire\nand every harmful deed be far from us,\n'
         'that the frame of our body\nbe not foul or wanton,\nfor which we ourselves would burn\nthe more fiercely in the fires of hell.\n'
         'Therefore, Redeemer, we beseech you\nto wash away our shameful deeds,\nand kindly to bestow on us\nthe good things of everlasting life;\n'
         'that, exiled from the works of the flesh\nand made chaste ourselves,\nas we wait bowed down,\nwe may sing the song of glory.')

# Weekdays: (key, Latin title, English title, invitatory, its second half, hymn Latin, hymn English, groups of two psalms with their antiphons, versicle)
FERIAS = [
    ('feria2', 'Feria secunda ad Matutinas', 'Monday Matins',
     ('Venite exultemus Domino.', 'Come, let us praise the Lord with joy.'), None,
     ('Somno refectis artubus,\nSpreto cubili surgimus:\nNobis, Pater, canentibus\nAdesse te deposcimus.\n'
      'Te lingua primum concinat,\nTe mentis ardor ambiat,\nUt actuum sequentium\nTu, sancte, sis exordium.\n'
      'Cedant tenebræ lumini,\nEt nox diurno sideri,\nUt culpa, quam nox intulit,\nLucis labescat munere.\n'
      'Precamur idem supplices\nNoxas ut omnes amputes,\nEt ore te canentium\nLauderis in perpetuum.',
      'Our limbs refreshed with sleep,\nwe spurn our beds and rise:\nas we sing, O Father,\nwe beg you to be with us.\n'
      'Let our tongue first sing of you,\nlet the ardour of our mind seek you,\nthat of the deeds that follow\nyou, Holy One, may be the beginning.\n'
      'Let darkness yield to the light,\nand night to the star of day,\nthat the guilt which night brought in\nmay melt away by the gift of light.\n'
      'We pray you also, kneeling,\nto cut away all our sins,\nand by the mouths of those who sing you\nto be praised for ever.'),
     [((26, 27), 'Dominus defensor vitæ meæ.', 'The Lord is the protector of my life.'),
      ((28, 29), 'Adorate Dominum in aula sancta ejus.', 'Adore the Lord in his holy court.'),
      ((30, 31), 'In tua justitia libera me, Domine.', 'In your justice deliver me, O Lord.'),
      ((32, 33), 'Rectos decet collaudatio.', 'Praise becomes the upright.'),
      ((34, 35), 'Expugna impugnantes me.', 'Fight against those who fight against me.'),
      ((36, 37), 'Revela Domino viam tuam.', 'Commit your way to the Lord.')],
     ('Domine, in cælo misericordia tua.', 'Et veritas tua usque ad nubes.', 'O Lord, your mercy is in heaven.', 'And your truth reaches to the clouds.'), None),
    ('feria3', 'Feria tertia ad Matutinas', 'Tuesday Matins',
     ('Jubilemus Deo salutari nostro.', 'Let us sing joyfully to God our Saviour.'), None,
     ('Consors paterni luminis,\nLux ipse lucis et dies,\nNoctem canendo rumpimus:\nAssiste postulantibus.\n'
      'Aufer tenebras mentium,\nFuga catervas dæmonum,\nExpelle somnolentiam,\nNe pigritantes obruat.\n'
      'Sic, Christe, nobis omnibus\nIndulgeas credentibus,\nUt prosit exorantibus\nQuod præcinentes psallimus.',
      'Sharer of the Father’s light,\nyourself the light of light and the day,\nwe break the night with singing:\nstand by us as we pray.\n'
      'Take away the darkness of our minds,\nput to flight the hosts of demons,\ndrive out drowsiness,\nlest it overwhelm us in our sloth.\n'
      'So, O Christ, be gracious\nto all of us who believe,\nthat what we sing in psalms\nmay profit us who pray.'),
     [((38, 39), 'Ut non delinquam in lingua mea.', 'That I may not sin with my tongue.'),
      ((40, 41), 'Sana, Domine, animam meam, quia peccavi tibi.', 'Heal my soul, O Lord, for I have sinned against you.'),
      ((43, 44), 'Eructavit cor meum verbum bonum.', 'My heart has uttered a good word.'),
      ((45, 46), 'Adjutor in tribulationibus.', 'A helper in troubles.'),
      ((47, 48), 'Auribus percipite, qui habitatis orbem.', 'Give ear, all you who dwell in the world.'),
      ((49, 51), 'Deus deorum Dominus locutus est.', 'The God of gods, the Lord, has spoken.')],
     ('Immola Deo sacrificium laudis.', 'Et redde Altissimo vota tua.', 'Offer to God the sacrifice of praise.', 'And pay your vows to the Most High.'),
     'Psalm 42 (said at Lauds) and Psalm 50 (said at Lauds every weekday) are not said at the Nocturns.'),
    ('feria4', 'Feria quarta ad Matutinas', 'Wednesday Matins',
     ('In manu tua, Domine, omnes fines terræ.', 'In your hand, O Lord, are all the ends of the earth.'), ('Omnes fines terræ.', 'All the ends of the earth.'),
     ('Rerum Creator optime,\nRectorque noster, aspice:\nNos a quiete noxia\nMersos sopore libera.\n'
      'Te, sancte Christe, poscimus,\nIgnosce tu criminibus:\nAd confitendum surgimus,\nMorasque noctis rumpimus.\n'
      'Mentes manusque tollimus,\nPropheta sicut novimus,\nNobis gerendum præcipit,\nPaulusque gestis censuit.\n'
      'Vides malum quod gessimus,\nOcculta nostra pandimus,\nPreces gementes fundimus:\nDimitte quod peccavimus.',
      'Best Creator of all things,\nand our Ruler, look upon us:\nset us free from harmful rest,\nsunk as we are in sleep.\n'
      'We beg you, holy Christ,\nforgive our sins:\nwe rise to praise you\nand break the long hours of night.\n'
      'We lift up our minds and hands,\nas we know the prophet\ncommands us to do,\nand Paul by his deeds approved.\n'
      'You see the evil we have done;\nwe lay open our hidden things,\nwe pour out our prayers with groaning:\nforgive what we have sinned.'),
     [((52, 54), 'Avertet Dominus captivitatem plebis suæ.', 'The Lord will turn back the captivity of his people.'),
      ((55, 56), 'Quoniam in te confidit anima mea.', 'For my soul trusts in you.'),
      ((57, 58), 'Juste judicate, filii hominum.', 'Judge rightly, you sons of men.'),
      ((59, 60), 'Da nobis, Domine, auxilium de tribulatione.', 'Give us help from trouble, O Lord.'),
      ((61, 63), 'A timore inimici eripe, Domine, animam meam.', 'Deliver my soul, O Lord, from the fear of the enemy.'),
      ((65, 67), 'In ecclesiis benedicite Domino.', 'In the churches bless the Lord.')],
     ('Deus, vitam meam annuntiavi tibi.', 'Posuisti lachrymas meas in conspectu tuo.', 'O God, I have declared my life to you.', 'You have set my tears in your sight.'),
     'Psalm 53 (said at Prime), Psalms 62 and 66 (said at Lauds every day) and Psalm 64 (said at Lauds on Wednesday) are not said at the Nocturns.'),
    ('feria5', 'Feria quinta ad Matutinas', 'Thursday Matins',
     ('Adoremus Dominum, quoniam ipse fecit nos.', 'Let us adore the Lord, for he himself has made us.'), ('Quoniam ipse fecit nos.', 'For he himself has made us.'),
     ('Nox atra rerum contegit\nTerræ colores omnium:\nNos confitentes poscimus\nTe, juste judex cordium,\n'
      'Ut auferas piacula,\nSordesque mentis abluas,\nDonesque, Christe, gratiam,\nUt arceantur crimina.\n'
      'Mens ecce torpet impia,\nQuam culpa mordet noxia:\nObscura gestit tollere,\nEt te, Redemptor, quærere.\n'
      'Repelle tu caliginem\nIntrinsecus quam maxime,\nUt in beato gaudeat\nSe collocari lumine.',
      'Black night covers the colours\nof all things on earth:\nconfessing you, we ask you,\njust judge of hearts,\n'
      'to take away our offences,\nto wash away the stains of the mind,\nand to give us grace, O Christ,\nthat sins may be kept far from us.\n'
      'See, the wicked mind is sluggish,\nbitten by harmful guilt:\nit longs to cast off the darkness\nand to seek you, Redeemer.\n'
      'Drive away the gloom,\nabove all the gloom within,\nthat it may rejoice to be set\nin the blessed light.'),
     [((68, 69), 'Domine Deus, in adjutorium meum intende.', 'O Lord God, come to my assistance.'),
      ((70, 71), 'Esto mihi, Domine, in Deum protectorem.', 'Be to me, O Lord, a God and protector.'),
      ((72, 73), 'Liberasti virgam hereditatis tuæ.', 'You have redeemed the sceptre of your inheritance.'),
      ((74, 75), 'In Israel magnum nomen ejus.', 'His name is great in Israel.'),
      ((76, 77), 'Tu es Deus, qui facis mirabilia.', 'You are the God who does wonders.'),
      ((78, 79), 'Propitius esto peccatis nostris, Domine.', 'Be merciful to our sins, O Lord.')],
     ('Gaudebunt labia mea dum cantavero tibi.', 'Et anima mea quam redemisti.', 'My lips shall rejoice when I sing to you.', 'And my soul, which you have redeemed.'),
     'When the history Domine ne in ira is read, the invitatory is of the history (check).'),
    ('feria6', 'Feria sexta ad Matutinas', 'Friday Matins',
     ('Dominum qui fecit nos, venite adoremus.', 'The Lord who made us, come, let us adore him.'), ('Venite adoremus.', 'Come, let us adore him.'),
     ('Tu Trinitatis Unitas,\nOrbem potenter qui regis,\nAttende laudum cantica,\nQuæ excubantes psallimus.\n'
      'Nam lectulo consurgimus\nNoctis quieto tempore,\nUt flagitemus vulnerum\nA te medelam omnium.\n'
      'Quo fraude quicquid dæmonum\nIn noctibus deliquimus,\nAbstergat illud cælitus\nTuæ potestas gloriæ.\n'
      'Ne corpus assit sordidum,\nNec torpor instet cordium,\nNec criminis contagio\nTepescat ardor spiritus.\n'
      'Ob hoc, Redemptor, quæsumus,\nReple tuo nos lumine,\nPer quod dierum circulis\nNullis ruamus actibus.',
      'O Unity of the Trinity,\nwho rule the world with might,\nattend to the songs of praise\nwhich we sing as we keep watch.\n'
      'For we rise from our beds\nin the quiet time of night\nto beg of you the healing\nof all our wounds,\n'
      'that whatever we have done amiss in the night\nby the deceit of demons\nthe power of your glory\nmay wipe away from heaven.\n'
      'Let no body be unclean,\nno sloth of heart press upon us,\nnor the ardour of the spirit grow cold\nby the infection of sin.\n'
      'Therefore, Redeemer, we beseech you,\nfill us with your light,\nthat through the circling days\nwe may fall into no sinful deeds.'),
     [((80, 81), 'Exultate Deo adjutori nostro.', 'Rejoice to God our helper.'),
      ((82, 83), 'Tu solus Altissimus super omnem terram.', 'You alone are the Most High over all the earth.'),
      ((84, 85), 'Benedixisti, Domine, terram tuam.', 'You have blessed your land, O Lord.'),
      ((86, 87), 'Fundamenta ejus in montibus sanctis.', 'Its foundations are upon the holy mountains.'),
      ((88, 93), 'Benedictus Dominus in æternum.', 'Blessed be the Lord for ever.'),
      ((95, 96), 'Cantate Domino, et benedicite nomini ejus.', 'Sing to the Lord, and bless his name.')],
     ('Intret oratio mea in conspectu tuo, Domine.', 'Inclina aurem tuam ad precem meam.', 'Let my prayer come in before you, O Lord.', 'Incline your ear to my petition.'),
     'Psalms 89, 90, 91, 92 and 94 are not said at the Nocturns (they are said at other Hours, and Psalm 94 at the invitatory).'),
    ('sabbato', 'Sabbato ad Matutinas', 'Saturday Matins',
     ('Dominum Deum nostrum, venite adoremus.', 'The Lord our God, come, let us adore him.'), ('Venite adoremus.', 'Come, let us adore him.'),
     ('Summæ Deus clementiæ,\nMundique factor machinæ,\nUnus potentialiter,\nTrinusque personaliter,\n'
      'Nostros pius cum canticis\nFletus benigne suscipe,\nQuo corde puro sordibus\nTe perfruamur largius.\n'
      'Lumbos jecurque morbidum\nAdure igne congruo,\nAccincti ut sint perpetim,\nLuxu remoto pessimo.\n'
      'Ut quique horas noctium\nNunc concinendo rumpimus,\nDonis beatæ patriæ\nDitemur omnes affatim.',
      'O God of highest mercy,\nmaker of the frame of the world,\none in power\nand three in persons,\n'
      'lovingly and kindly receive\nour weeping with our songs,\nthat with a heart pure of stains\nwe may enjoy you more fully.\n'
      'Burn with fitting fire\nour loins and sickly heart,\nthat they may be girt for ever,\nthe worst excess being taken away;\n'
      'that all of us who now break\nthe hours of the night with singing\nmay be richly endowed\nwith the gifts of the blessed homeland.'),
     [((97, 98), 'Quia mirabilia fecit Dominus.', 'For the Lord has done wonderful things.'),
      ((99, 100), 'Jubilate Deo, omnis terra.', 'Sing joyfully to God, all the earth.'),
      ((101, 102), 'Clamor meus ad te veniat, Deus.', 'Let my cry come to you, O God.'),
      ((103, 104), 'Benedic, anima mea, Domino.', 'Bless the Lord, O my soul.'),
      ((105, 106), 'Visita nos, Domine, in salutari tuo.', 'Visit us, O Lord, with your salvation.'),
      ((107, 108), 'Confitebor Domino nimis in ore meo.', 'I will give great praise to the Lord with my mouth.')],
     ('Domine, exaudi orationem meam.', 'Et clamor meus ad te veniat.', 'O Lord, hear my prayer.', 'And let my cry come to you.'),
     'The book gives this hymn for Saturday only before the first Sunday of Lent, when the Office of that Saturday is of the weekday; on other Saturdays the Office is mostly of Our Lady or of a feast (check).'),
]

WINTER = 'From the history Domine ne in ira (after the octave of the Epiphany) to Lent, when the Office is of the weekday:'

# Sunday: three seasons' antiphons. (psalms, (Advent), (Epiphany to Passiontide), (summer: Trinity to Advent), versicles or None)
SUN = [
    ('In primo Nocturno.', 'First Nocturn', [
        ((1, 2, 3, 6),
         ('Non auferetur sceptrum de Juda, et dux de femore ejus, donec veniat qui mittendus est.', 'The sceptre shall not be taken away from Juda, nor a ruler from his thigh, till he come that is to be sent.'),
         ('Servite Domino in timore, et exultate ei cum tremore.', 'Serve the Lord with fear, and rejoice to him with trembling.'),
         ('Pro fidei meritis vocitatur jure beatus, legem qui Domini meditatur nocte dieque.', 'For the merits of his faith he is rightly called blessed, who meditates on the law of the Lord by night and day.'), None),
        ((7, 8, 9, 10),
         ('Erit ipse expectatio gentium: lavabitque vino stolam suam, et sanguine uvæ pallium suum.', 'He shall be the expectation of nations: he shall wash his robe in wine, and his garment in the blood of the grape.'),
         ('Domine Deus meus, in te speravi.', 'O Lord my God, in you have I hoped.'),
         ('Juste Deus, Judex fortis, patiensque, benigne, in te sperantes muni miserando fideles.', 'Just God, strong Judge, patient and kind, guard in your mercy the faithful who hope in you.'), None),
        ((11, 12, 13, 14),
         ('Pulchriores sunt oculi ejus vino, et dentes ejus lacte candidiores.', 'His eyes are more beautiful than wine, and his teeth whiter than milk.'),
         ('Respice, et exaudi me, Domine Deus meus.', 'Look upon me, and hear me, O Lord my God.'),
         ('Surge, et in æternum serva munimine sacro, custodique tuos, astripotens, famulos.', 'Arise, and keep for ever with holy defence, O Lord of the stars, and guard your servants.'),
         (('Ex Syon species decoris ejus.', 'Deus noster manifeste veniet.', 'Out of Sion the loveliness of his beauty.', 'Our God shall come openly.'),
          ('Memor fui nocte nominis tui, Domine.', 'Et custodivi legem tuam.', 'I have remembered your name in the night, O Lord.', 'And have kept your law.')))]),
    ('In secundo Nocturno.', 'Second Nocturn', [
        ((15,),
         ('Bethleem, non es minima in principibus Juda: ex te enim exiet dux qui regat populum meum Israel; ipse enim salvum faciet populum suum a peccatis eorum.', 'Bethlehem, you are not the least among the princes of Juda: for out of you shall come forth the ruler who shall rule my people Israel; for he shall save his people from their sins.'),
         ('Bonorum meorum non indiges: in te speravi, conserva me, Domine.', 'You have no need of my goods: in you have I hoped; preserve me, O Lord.'),
         ('Naturæ genitor, conserva morte redemptos, facque tuo dignos servitio famulos.', 'Father of nature, preserve those redeemed by death, and make your servants worthy of your service.'), None),
        ((16,),
         ('Ecce virgo concipiet et pariet filium, et vocabitur nomen ejus Emmanuel.', 'Behold, a virgin shall conceive and bear a son, and his name shall be called Emmanuel.'),
         ('Inclina, Domine, aurem tuam mihi, et exaudi verba mea.', 'Incline your ear to me, O Lord, and hear my words.'),
         ('Pectora nostra tibi, tu conditor orbis, adure, igne pio purgans, atque cremando probans.', 'Burn our hearts for yourself, O Maker of the world, cleansing them with loving fire and proving them by burning.'), None),
        ((17,),
         ('Orietur in diebus ejus justitia et abundantia pacis: et adorabunt eum omnes reges, omnes gentes servient ei.', 'In his days shall justice spring up, and abundance of peace: and all kings shall adore him, all nations shall serve him.'),
         ('Dominus firmamentum meum, et refugium meum.', 'The Lord is my firmament and my refuge.'),
         ('Tu populum humilem salvasti a morte, Redemptor, atque superba tuo colla premis jaculo.', 'You have saved the lowly people from death, Redeemer, and with your spear you press down proud necks.'),
         (('Egredietur virga de radice Jesse.', 'Et flos de radice ejus ascendet.', 'There shall come forth a rod out of the root of Jesse.', 'And a flower shall rise up out of his root.'),
          ('Media nocte surgebam ad confitendum tibi.', 'Super judicia justificationis tuæ.', 'I rose at midnight to give praise to you.', 'For the judgments of your justification.')))]),
    ('In tertio Nocturno.', 'Third Nocturn', [
        ((18,),
         ('Nox præcessit, dies autem appropinquavit: abjiciamus ergo opera tenebrarum, et induamur arma lucis.', 'The night is passed, and the day is at hand: let us therefore cast off the works of darkness, and put on the armour of light.'),
         ('Præceptum Domini lucidum, illuminans oculos.', 'The commandment of the Lord is lightsome, enlightening the eyes.'),
         ('Sponsus ut e thalamo processit Christus in orbem, descendens cælo jure salutifero.', 'Like a bridegroom from his chamber Christ came forth into the world, coming down from heaven by a law that brings salvation.'), None),
        ((19,),
         ('Hora est jam nos de somno surgere: et aperti sunt oculi nostri surgere ad Christum, quia lux vera est fulgens in cælis.', 'It is now the hour for us to rise from sleep: and our eyes are opened to rise to Christ, for he is the true light shining in the heavens.'),
         ('Impleat Dominus omnes petitiones tuas.', 'May the Lord fulfil all your petitions.'),
         ('Auxilium nobis, Salvator, mitte salutis, et tribuas vitam tempore perpetuo.', 'Send us the help of salvation, O Saviour, and grant us life for all time.'), None),
        ((20,),
         ('Gaudete in Domino semper: modestia vestra nota sit omnibus hominibus: Dominus prope est. Nihil solliciti sitis, sed in omni oratione petitiones vestræ innotescant apud Deum.', 'Rejoice in the Lord always: let your modesty be known to all men: the Lord is near. Be anxious about nothing, but in every prayer let your petitions be made known to God.'),
         ('Domine, in virtute tua lætabitur rex.', 'In your strength, O Lord, the king shall rejoice.'),
         ('Rex sine fine manens, miseris tu parce ruinis, præmia concedens, et tua cuncta regens.', 'King who abide without end, spare us wretched ones from ruin, granting rewards and ruling all that is yours.'),
         (('Egredietur Dominus de loco sancto suo.', 'Veniet ut salvet populum suum a peccatis eorum.', 'The Lord shall come forth from his holy place.', 'He shall come to save his people from their sins.'),
          ('Exaltare, Domine, in virtute tua.', 'Cantabimus et psallemus virtutes tuas.', 'Be exalted, O Lord, in your strength.', 'We will sing and praise your mighty deeds.')))]),
]

LESSONS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sarmat-lessons.json'), encoding='utf-8'))
ROMAN_N = ['i', 'ii', 'iii', 'iiii', 'v', 'vi', 'vii', 'viii', 'ix']


def readings(h, day, first, last):
    """Lessons first..last (1-based) of the first week after the octave of the Epiphany (fasc. I), each with its responsory."""
    if first == 1:
        h.R('The lessons and responsories below are those of the first week after the octave of the Epiphany (fasc. I, cols. ccccvii–ccccxxxiv), when the Epistle to the Romans is begun. In the following weeks the Epistles of Paul are read on in order; those weeks and the other seasons are not yet in this app. English of the lessons: Douay-Rheims where Divinum Officium has it, otherwise our own; of the responsories: Divinum Officium where the Roman Breviary has the same responsory, otherwise our own.')
    h.R('The Lord’s Prayer; the reader asks the blessing (Jube, domne, benedicere) and receives it before each lesson (the absolution and blessings are not printed here; check).')
    items = LESSONS[day]
    lessons = [x for x in items if 'n' in x]
    for les in lessons[first - 1:last]:
        k = items.index(les)
        h.H(f'Lectio {ROMAN_N[les["n"] - 1]}.', f'Lesson {les["n"]}')
        h.P(les['la'] + '\nTu autem, Domine, miserere nostri.\n℟. Deo gratias.', les['en'] + '\nBut thou, O Lord, have mercy on us.\n℟. Thanks be to God.')
        r = items[k + 1] if k + 1 < len(items) and 'r' in items[k + 1] else None
        if r:
            fe, ve, re_, ge = r['en']
            la = f'℟. {r["r"]}\n℣. {r["v"]}\n℟. {r["rep"]}'
            en = f'℟. {fe}\n℣. {ve}\n℟. {re_}'
            if r['g']:
                la += f'\n℣. Gloria Patri, et Filio, et Spiritui Sancto.\n℟. {r["g"]}'
                en += f'\n℣. Glory be to the Father, and to the Son, and to the Holy Ghost.\n℟. {ge}'
            h.P(la, en)


SEASONS = ('In Advent', 'From the octave of the Epiphany to Passiontide', 'In summer (from Trinity to Advent)')


def sunday():
    h = Hour()
    h.R('Matins of Sunday as the Psalter gives them: three nocturns, with the antiphons of Advent, of the Sundays after the Epiphany, and of the summer Sundays after Trinity, when the Office is of the Sunday. In Eastertide, Lent and on feasts the antiphons and the lessons are proper (not yet in this app).')
    h.opening(('Præoccupemus faciem Domini, et in psalmis jubilemus ei.', 'Let us come before the face of the Lord, and with psalms make a joyful noise to him.'),
              ('Et in psalmis jubilemus ei.', 'And with psalms make a joyful noise to him.'),
              'The invitatory changes with the time of year. Given here: the first Sunday after the octave of the Epiphany to Sexagesima. The others: from the octave of Easter to the Ascension, Alleluya, Surrexit Dominus vere, venite adoremus, alleluya (“Alleluia, the Lord is risen indeed, come, let us adore him, alleluia”); from the history of Kings (after Trinity), Laudemus Jesum Christum, quia ipse est Redemptor omnium seculorum (“Let us praise Jesus Christ, for he is the Redeemer of all ages”); from the first Sunday after 28 August, Laudemus nomen Domini quoniam suavis est (“Let us praise the name of the Lord, for he is sweet”); after 27 September, Adaperiat Dominus cor vestrum in lege sua (“May the Lord open your heart in his law”); after 28 October, Deus rex cælestis, qui sedes in throno, miserere nobis (“God, heavenly King, who sit upon the throne, have mercy on us”).')
    h.hymn(PRIMO[0], PRIMO[1], 'From the history Domine ne in ira (after the octave of the Epiphany) to Lent:', summer=False)
    h.R('From the history Deus omnium (after Trinity) to Advent, on Sundays and weekdays, the hymn is:')
    h.P(*NOCTE)
    for noct, (hla, hen, groups) in enumerate(SUN):
        h.H(hla, hen)
        for ps, adv, win, sumr, vv in groups:
            h.R('The antiphon is begun before the psalms and sung whole after them.')
            h.psalms(ps)
            for lab, a in zip(SEASONS, (adv, win, sumr)):
                h.P(f'Ant. {a[0]}', f'Ant. ({lab}) {a[1]}')
            if vv:
                adv_v, other = vv
                h.P(f'℣. {adv_v[0]}\n℟. {adv_v[1]}', f'℣. (In Advent) {adv_v[2]}\n℟. {adv_v[3]}')
                h.P(f'℣. {other[0]}\n℟. {other[1]}', f'℣. (At other times) {other[2]}\n℟. {other[3]}')
        readings(h, 'dominica', 3 * noct + 1, 3 * noct + 3)
    h.H('Canticum Ambrosii et Augustini.', 'The Song of Ambrose and Augustine (Te Deum)')
    h.R('The Te Deum is said after the last responsory, except in Advent and from Septuagesima to Easter (check).')
    h.P(*tedeum())
    h.R('Before Lauds:')
    h.P('℣. Excelsus super omnes gentes Dominus.\n℟. Et super cælos gloria ejus.', '℣. The Lord is high above all nations.\n℟. And his glory above the heavens.')
    return ['matutinae-dominica', {'la': 'In Dominicis diebus ad Matutinas', 'en': 'Sunday Matins'}, h.o]


def feria(key, la, en, inv, half, hymn, groups, vers, note):
    hla, hen = hymn
    h = Hour()
    h.R('Matins as the Psalter gives them for ordinary weekdays: one nocturn of twelve psalms, two under each antiphon, from the history Domine ne in ira (after the octave of the Epiphany) to Lent, and from Trinity to Advent, when the Office is of the weekday. In Advent the invitatory is Regem venturum Dominum, venite adoremus (“The King who is to come, the Lord, come, let us adore him”); from the octave of Easter to the Ascension, Alleluya, alleluya, alleluya.')
    if half is None: half = inv
    h.opening(inv, half, 'On Monday the invitatory takes the first words of the psalm, which then begins at Jubilemus Deo (“let us sing joyfully to God”).' if key == 'feria2' else None, key == 'feria2')
    h.hymn(hla, hen, WINTER)
    if note: h.R(note)
    for ps, a, e in groups:
        h.P(f'Ant. {" ".join(a.split()[:2]).rstrip(":,.")}…', f'Ant. {" ".join(e.split()[:3]).rstrip(":,.")}…')
        h.psalms(ps)
        h.P(f'Ant. {a}', f'Ant. {e}')
    h.P(f'℣. {vers[0]}\n℟. {vers[1]}', f'℣. {vers[2]}\n℟. {vers[3]}')
    readings(h, key, 1, 3)
    h.R('Before Lauds, on the weekdays from the history Domine ne in ira to Lent and from Deus omnium to Advent:')
    h.P('℣. Fiat misericordia tua, Domine, super nos.\n℟. Quemadmodum speravimus in te.', '℣. Let your mercy, O Lord, be upon us.\n℟. As we have hoped in you.')
    return ['matutinae-' + key, {'la': la, 'en': en}, h.o]


if __name__ == '__main__':
    out = [sunday()] + [feria(*f) for f in FERIAS]
    js = ('// Sarum Matins of the week, from the Psalter of Procter and Wordsworth\'s Breviarium ad usum Sarum (fasc. II, 1879).\n'
          '// Generated by scripts/py/sarmat.py: edit that file, not this one.\n'
          'export const SARUM_MATINS = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
    open(ROOT + '/web/js/rites/sarum-matins.js', 'w', encoding='utf-8').write(js)
    print(len(out), 'Matins,', len(js), 'bytes')
