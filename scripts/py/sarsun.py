"""Sarum Sunday antiphons on the Magnificat and the Benedictus, from the Proper of the Season of
Procter and Wordsworth's Breviarium ad usum Sarum, fasc. I (1882; archive.org scan text breviariumadusum01cath).
Writes web/js/rites/sarum-sundays.js.  Usage: python3 -I -B scripts/py/sarsun.py
Latin as the book prints it (its spellings kept: michi, Hierusalem, Alleluya), with the scan's misreadings put right
by hand; the English is our own, close to the Douay-Rheims wording of the Gospels."""
import json, os

ROOT = os.path.join(os.path.dirname(__file__), '../..')
V1, B, V2 = 'v1', 'b', 'v2'
NOTE_V1_HIST = 'v1-historia'

# (key, Latin title, English title, {v1/b/v2: (la, en)} or a note)
SUNDAYS = [
    ('adv1', 'Dominica prima Adventus', 'First Sunday of Advent', {
        V1: ('Ecce nomen Domini venit de longinquo: et claritas ejus replet orbem terrarum.', 'Behold, the name of the Lord comes from afar: and his brightness fills the whole world.'),
        B: ('Spiritus Sanctus in te descendet, Maria: ne timeas, habens in utero Filium Dei. Alleluya.', 'The Holy Spirit shall come down upon you, Mary: fear not, for you shall bear in your womb the Son of God. Alleluia.'),
        V2: ('Ne timeas, Maria, invenisti gratiam apud Dominum: ecce concipies et paries filium. Alleluya.', 'Fear not, Mary, you have found grace with the Lord: behold, you shall conceive and bear a son. Alleluia.')}),
    ('adv2', 'Dominica secunda Adventus', 'Second Sunday of Advent', {
        V1: ('Orietur sicut sol Salvator mundi: et descendet in uterum Virginis sicut imber super gramen. Alleluya.', 'The Saviour of the world shall rise like the sun: and shall come down into the Virgin’s womb like rain upon the grass. Alleluia.'),
        B: ('Super solium David, et super regnum ejus sedebit in æternum. Alleluya.', 'Upon the throne of David and upon his kingdom he shall sit for ever. Alleluia.'),
        V2: ('Beata es, Maria, quæ credidisti: quoniam perficientur in te quæ dicta sunt tibi a Domino. Alleluya.', 'Blessed are you, Mary, who believed: for the things that were told you by the Lord shall be fulfilled in you. Alleluia.')}),
    ('adv3', 'Dominica tertia Adventus', 'Third Sunday of Advent', {
        V1: ('Ante me non est formatus Deus, et post me non erit: quia michi curvabitur omne genu, et confitebitur omnis lingua.', 'Before me there was no God formed, and after me there shall be none: for every knee shall bow to me, and every tongue shall confess.'),
        B: None,
        V2: ('Ite, dicite Johanni: Cæci vident, surdi audiunt, claudi ambulant, leprosi mundantur.', 'Go and tell John: the blind see, the deaf hear, the lame walk, the lepers are made clean.')}),
    ('adv4', 'Dominica quarta Adventus', 'Fourth Sunday of Advent', {
        V1: 'O',
        B: ('Ego vox clamantis in deserto: dirigite viam Domini, sicut dixit Esaias propheta.', 'I am the voice of one crying in the wilderness: make straight the way of the Lord, as said the prophet Isaias.'),
        V2: 'O'}),
    ('ep1', 'Dominica prima post octavas Epyphaniæ', 'First Sunday after the Octave of the Epiphany', {
        V1: NOTE_V1_HIST,
        B: ('Fili, quid fecisti nobis sic? ego et pater tuus dolentes quærebamus te. Quid est quod me quærebatis? nesciebatis quia in his quæ Patris mei sunt oportet me esse?', 'Son, why have you done so to us? your father and I have sought you sorrowing. How is it that you sought me? did you not know that I must be about my Father’s business?'),
        V2: ('Puer Jesus proficiebat ætate et sapientia coram Deo et hominibus.', 'The child Jesus advanced in age and wisdom before God and men.')}),
    ('ep2', 'Dominica secunda post octavas Epyphaniæ', 'Second Sunday after the Octave of the Epiphany', {
        V1: NOTE_V1_HIST,
        B: ('Nuptiæ factæ sunt in Chana Galileæ, et erat ibi Jesus cum Maria matre ejus.', 'There was a marriage in Cana of Galilee, and Jesus was there with Mary his mother.'),
        V2: ('Deficiente vino jussit Jesus impleri ydrias aqua, quæ in vinum conversa est. Alleluya.', 'When the wine failed, Jesus bade the water-pots be filled with water, which was turned into wine. Alleluia.')}),
    ('ep3', 'Dominica tertia post octavas Epyphaniæ', 'Third Sunday after the Octave of the Epiphany', {
        V1: NOTE_V1_HIST,
        B: ('Cum autem descendisset Jesus de monte, ecce leprosus veniens adorabat eum dicens: Domine, si vis, potes me mundare. Et extendens manum tetigit eum dicens: Volo, mundare.', 'When Jesus had come down from the mountain, behold, a leper came and adored him, saying: Lord, if you will, you can make me clean. And stretching forth his hand he touched him, saying: I will; be made clean.'),
        V2: ('Domine, puer meus jacet paraliticus in domo, et male torquetur. Amen dico tibi, ego veniam et curabo eum.', 'Lord, my servant lies at home sick of the palsy, and is grievously tormented. Amen I say to you, I will come and heal him.')}),
    ('ep4', 'Dominica quarta post octavas Epyphaniæ', 'Fourth Sunday after the Octave of the Epiphany', {
        V1: NOTE_V1_HIST,
        B: ('Ascendente Jesu in naviculam, ecce motus magnus factus est in mari: et suscitaverunt eum discipuli ejus dicentes: Domine, salva nos, perimus.', 'When Jesus went up into the boat, behold, a great tempest arose in the sea: and his disciples woke him, saying: Lord, save us, we perish.'),
        V2: ('Surgens Jesus imperavit ventis et mari: et facta est tranquillitas magna.', 'Jesus arose and commanded the winds and the sea: and there came a great calm.')}),
    ('ep5', 'Dominica quinta post octavas Epyphaniæ', 'Fifth Sunday after the Octave of the Epiphany', {
        V1: NOTE_V1_HIST,
        B: ('Domine, nonne bonum semen seminasti in agro tuo? unde habet zizania? Et ait: Hoc fecit inimicus homo.', 'Lord, did you not sow good seed in your field? whence then has it cockle? And he said: An enemy has done this.'),
        V2: ('Colligite primum zizania, et alligate ea in fasciculos ad comburendum: triticum autem congregate in horreum meum.', 'Gather up first the cockle, and bind it into bundles to burn: but gather the wheat into my barn.')}),
    ('lxx', 'Dominica in Septuagesima', 'Septuagesima Sunday', {
        V1: ('Plantaverat Dominus Deus paradisum voluptatis a principio: in quo posuit hominem quem formaverat.', 'The Lord God had planted a paradise of pleasure from the beginning: wherein he placed the man whom he had formed.'),
        B: ('Simile est regnum cælorum homini patrifamilias, qui exiit primo mane conducere operarios in vineam suam, dicit Dominus.', 'The kingdom of heaven is like to a householder who went out early in the morning to hire labourers into his vineyard, says the Lord.'),
        V2: ('Cum autem sero factum esset, dixit Dominus vineæ procuratori suo: Voca operarios, et redde illis mercedem.', 'And when evening was come, the lord of the vineyard said to his steward: Call the labourers, and pay them their hire.')}),
    ('lx', 'Dominica in Sexagesima', 'Sexagesima Sunday', {
        V1: ('Loquens Dominus ad Noe ait: Ponam arcum meum in nubibus cæli: et erit signum fœderis inter me et inter terram.', 'The Lord, speaking to Noe, said: I will set my bow in the clouds of heaven: and it shall be the sign of a covenant between me and the earth.'),
        B: ('Cum turba plurima convenirent ad Jesum, et de civitatibus properarent ad eum, dixit per similitudinem: Exiit qui seminat seminare semen suum.', 'When a very great multitude was gathered together to Jesus and hastened to him out of the cities, he spoke by a similitude: The sower went out to sow his seed.'),
        V2: ('Qui verbum Dei retinent corde bono et optimo, fructum afferunt in patientia.', 'They who keep the word of God in a good and very good heart bring forth fruit in patience.')}),
    ('l', 'Dominica in Quinquagesima', 'Quinquagesima Sunday', {
        V1: ('Dum staret Abraham ad radicem Mambre, vidit tres pueros descendentes per viam: tres vidit, et unum adoravit.', 'As Abraham stood by the oak of Mambre, he saw three young men coming down the way: he saw three, and adored one.'),
        B: ('Ecce ascendimus Hierosolimam, et consummabuntur omnia quæ scripta sunt per prophetas de Filio hominis.', 'Behold, we go up to Jerusalem, and all things shall be accomplished which were written by the prophets concerning the Son of man.'),
        V2: ('Stans autem Jesus jussit cæcum adduci ad se, et ait illi: Quid vis faciam tibi? Domine, ut videam. Et Jesus ait illi: Respice, fides tua te salvum fecit. Et confestim vidit, et sequebatur illum magnificans Deum.', 'And Jesus, standing, commanded the blind man to be brought to him, and said to him: What will you that I do for you? Lord, that I may see. And Jesus said to him: Receive your sight, your faith has made you whole. And immediately he saw, and followed him, glorifying God.')}),
    ('q1', 'Dominica prima Quadragesimæ', 'First Sunday of Lent', {
        V1: ('Ecce nunc tempus acceptabile, ecce nunc dies salutis: in his ergo diebus exhibeamus nos sicut Dei ministros, in multa patientia, in vigiliis, in jejuniis, et in charitate non ficta.', 'Behold, now is the acceptable time, behold, now is the day of salvation: in these days therefore let us show ourselves as the ministers of God, in much patience, in watchings, in fastings, and in charity unfeigned.'),
        B: ('Ductus est Jesus in desertum a Spiritu ut tentaretur a dyabolo: et cum jejunasset quadraginta diebus et quadraginta noctibus, postea esuriit.', 'Jesus was led by the Spirit into the desert to be tempted by the devil: and when he had fasted forty days and forty nights, afterwards he was hungry.'),
        V2: ('Reliquit eum tentator, et accesserunt angeli et ministrabant ei.', 'The tempter left him, and angels came and ministered to him.')}),
    ('q2', 'Dominica secunda Quadragesimæ', 'Second Sunday of Lent', {
        V1: ('Domine, bonum est nos hic esse: si vis, faciamus hic tria tabernacula, tibi unum, Moysi unum, et Helyæ unum.', 'Lord, it is good for us to be here: if you will, let us make here three tabernacles, one for you, one for Moses, and one for Elias.'),
        B: ('Egressus Jesus secessit in partes Tyri et Sydonis: et ecce mulier Chananea a finibus illis egressa clamabat dicens: Miserere mei, Domine, fili David.', 'Jesus went forth and retired into the parts of Tyre and Sidon: and behold, a woman of Canaan, who came out of those parts, cried out, saying: Have mercy on me, O Lord, son of David.'),
        V2: ('Dixit Dominus mulieri Chananeæ: Non est bonum sumere panem filiorum, et mittere canibus ad manducandum. Utique, Domine: nam et catelli edunt de micis quæ cadunt de mensa dominorum suorum. Ait illi Jesus: Mulier, magna est fides tua: fiat tibi sicut petisti.', 'The Lord said to the woman of Canaan: It is not good to take the bread of the children and to cast it to the dogs to eat. Yea, Lord: for the whelps also eat of the crumbs that fall from the table of their masters. Jesus said to her: O woman, great is your faith: be it done to you as you have asked.')}),
    ('q3', 'Dominica tertia Quadragesimæ', 'Third Sunday of Lent', {
        V1: ('Dedit pater pœnitenti filio stolam primam pariter et anulum: nam et calciamenta illi tribuens celebravit magnum convivium: habemus stolam primam in lavacro, et anulum fidei signaculum.', 'The father gave his repentant son the first robe and a ring as well: and giving him shoes too, he made a great feast. We have the first robe in the washing of baptism, and the ring as the seal of faith.'),
        B: ('Jesus autem cum ejecisset dæmonium, locutus est mutus: et admiratæ sunt turbæ.', 'When Jesus had cast out the devil, the dumb man spoke: and the multitudes wondered.'),
        V2: ('Extollens quædam mulier vocem de turba dixit: Beatus venter qui te portavit, et ubera quæ suxisti. At Jesus dixit: Quinimmo beati qui audiunt verbum Dei, et custodiunt illud.', 'A certain woman of the crowd, lifting up her voice, said: Blessed is the womb that bore you, and the breasts that you sucked. But Jesus said: Yea rather, blessed are they who hear the word of God and keep it.')}),
    ('q4', 'Dominica quarta Quadragesimæ', 'Fourth Sunday of Lent', {
        V1: ('Nemo te condemnavit, mulier? Nemo, Domine. Nec ego te condemnabo: jam amplius noli peccare.', 'Has no one condemned you, woman? No one, Lord. Neither will I condemn you: now sin no more.'),
        B: ('Abiit Jesus trans mare Galileæ, et sequebatur eum multitudo magna, quia videbant signa quæ faciebat: erat autem proximum Pascha, dies festus Judeorum.', 'Jesus went over the sea of Galilee, and a great multitude followed him, because they saw the miracles he did: now the Pasch, the festival day of the Jews, was near at hand.'),
        V2: ('Illi homines cum signum vidissent quod factum fuerat, glorificabant Deum, et dicebant: Quia hic est Salvator mundi.', 'When those men had seen the miracle that had been done, they glorified God and said: This is the Saviour of the world.')}),
    ('q5', 'Dominica in Passione', 'Passion Sunday', {
        V1: ('Ego sum qui testimonium perhibeo de meipso: et testimonium perhibet de me qui misit me Pater.', 'I am one who gives testimony of myself: and the Father who sent me gives testimony of me.'),
        B: ('Quis ex vobis arguet me de peccato? Si veritatem dico, quare vos non creditis michi? Qui est ex Deo verba Dei audit: propterea vos non auditis, quia ex Deo non estis.', 'Which of you shall convince me of sin? If I say the truth, why do you not believe me? He who is of God hears the words of God: therefore you hear them not, because you are not of God.'),
        V2: ('Amen, amen dico vobis, antequam Abraham fieret, ego sum. Sustulerunt lapides Judei ut jacerent in Jesum: Jesus autem abscondit se, et exivit de templo.', 'Amen, amen I say to you, before Abraham was made, I am. The Jews took up stones to cast at Jesus: but Jesus hid himself and went out of the temple.')}),
    ('palm', 'Dominica in Ramis Palmarum', 'Palm Sunday', {
        V1: ('Clarifica me, Pater, apud temetipsum claritate quam habui priusquam mundus fieret.', 'Glorify me, O Father, with yourself, with the glory which I had before the world was.'),
        B: ('Turba multa quæ convenerat ad diem festum clamabat Domino: Benedictus qui venit in nomine Domini: Osanna in excelsis.', 'A great multitude that had come together for the festival day cried out to the Lord: Blessed is he who comes in the name of the Lord: Hosanna in the highest.'),
        V2: ('Occurrunt turbæ cum floribus et palmis Redemptori obviam: et victori triumphanti digna dant obsequia: Filium Dei ore gentes prædicant: et in laudem Christi voces tonant per nubila: Osanna.', 'The crowds run out with flowers and palms to meet the Redeemer, and give fitting homage to the triumphant victor: the nations proclaim the Son of God with their mouths, and their voices thunder through the clouds in praise of Christ: Hosanna.')}),
    ('pasc1', 'Dominica in octavis Paschæ', 'Low Sunday (the Octave of Easter)', {
        V1: ('Surgens Jesus mane prima sabbati, apparuit primo Mariæ Magdalenæ, de qua ejecerat septem dæmonia. Alleluya.', 'Jesus, rising early on the first day of the week, appeared first to Mary Magdalen, out of whom he had cast seven devils. Alleluia.'),
        B: ('Cum esset sero die illo una sabbatorum, et fores essent clausæ ubi erant discipuli congregati, stetit Jesus in medio et dixit eis: Pax vobis. Alleluya.', 'When it was late that same day, the first of the week, and the doors were shut where the disciples were gathered, Jesus stood in the midst and said to them: Peace be to you. Alleluia.'),
        V2: ('Post dies octo, januis clausis, ingressus est Dominus et dixit eis: Pax vobis. Alleluya, Alleluya.', 'After eight days, the doors being shut, the Lord came in and said to them: Peace be to you. Alleluia, alleluia.')}),
    ('pasc2', 'Dominica secunda post Pascha', 'Second Sunday after Easter', {
        V1: ('Dignus es, Domine Deus noster, accipere gloriam et honorem et virtutem: quia tu creasti omnia, et propter voluntatem tuam erant et creata sunt: salus Deo nostro qui sedet super thronum, et Agno. Alleluya.', 'You are worthy, O Lord our God, to receive glory and honour and power: for you have created all things, and for your will they were and have been created: salvation to our God who sits upon the throne, and to the Lamb. Alleluia.'),
        B: ('Ego sum pastor bonus, qui pasco oves meas, et pro ovibus meis pono animam meam. Alleluya.', 'I am the good shepherd, who feed my sheep, and for my sheep I lay down my life. Alleluia.'),
        V2: ('Ego sum pastor ovium: ego sum via et veritas: ego sum pastor bonus, et cognosco meas, et cognoscunt me meæ. Alleluya, Alleluya.', 'I am the shepherd of the sheep: I am the way and the truth: I am the good shepherd, and I know mine, and mine know me. Alleluia, alleluia.')}),
    ('pasc3', 'Dominica tertia post Pascha', 'Third Sunday after Easter', {
        V1: ('Ego sum Alpha et O, primus et novissimus, stella matutina: ego clavis David. Alleluya.', 'I am Alpha and Omega, the first and the last, the morning star: I am the key of David. Alleluia.'),
        B: ('Modicum, et non videbitis me, dicit Dominus: iterum modicum, et videbitis me, quia vado ad Patrem. Alleluya, Alleluya.', 'A little while, and you shall not see me, says the Lord: and again a little while, and you shall see me, because I go to the Father. Alleluia, alleluia.'),
        V2: ('Quid est hoc quod dicit: Modicum? Alleluya: nescimus quid loquitur. Alleluya.', 'What is this that he says: A little while? Alleluia: we know not what he speaks of. Alleluia.')}),
    ('pasc4', 'Dominica quarta post Pascha', 'Fourth Sunday after Easter', {
        V1: ('Magna et mirabilia opera tua, Domine Deus omnipotens: justæ et veræ viæ tuæ, Rex seculorum: quis non timebit te, Domine, et magnificabit nomen tuum? quia tu solus pius: quoniam omnes gentes venient et adorabunt in conspectu tuo, quoniam judicia tua justa sunt. Alleluya.', 'Great and wonderful are your works, O Lord God almighty: just and true are your ways, O King of ages: who shall not fear you, O Lord, and magnify your name? for you alone are holy: for all nations shall come and adore in your sight, because your judgments are just. Alleluia.'),
        B: ('Vado ad eum qui misit me: sed quia hæc locutus sum vobis, tristicia implevit cor vestrum. Alleluya.', 'I go to him who sent me: but because I have spoken these things to you, sorrow has filled your heart. Alleluia.'),
        V2: ('Ego veritatem dico: expedit vobis ut ego vadam: nisi ego abiero, Paraclytus non veniet. Alleluya.', 'I tell you the truth: it is expedient for you that I go: for if I go not, the Paraclete will not come. Alleluia.')}),
    ('pasc5', 'Dominica quinta post Pascha', 'Fifth Sunday after Easter', {
        V1: 'magna',
        B: ('Usque modo non petistis quicquam: petite et accipietis. Alleluya.', 'Until now you have not asked anything: ask, and you shall receive. Alleluia.'),
        V2: ('Petite et accipietis, ut gaudium vestrum plenum sit: ipse enim Pater amat vos, quia vos me amastis et credidistis. Alleluya.', 'Ask, and you shall receive, that your joy may be full: for the Father himself loves you, because you have loved me and have believed. Alleluia.')}),
    ('asc', 'Dominica infra octavas Ascensionis', 'Sunday within the Octave of the Ascension', {
        V1: ('Dominus quidem Jesus postquam locutus est eis, ascendit in cælum, et sedet a dextris Dei. Alleluya.', 'And the Lord Jesus, after he had spoken to them, was taken up into heaven, and sits on the right hand of God. Alleluia.'),
        B: ('Cum venerit Paraclytus, quem ego mittam vobis, Spiritum veritatis qui a Patre procedit, ille testimonium perhibebit de me. Alleluya.', 'When the Paraclete comes, whom I will send you, the Spirit of truth who proceeds from the Father, he shall give testimony of me. Alleluia.'),
        V2: ('Hæc locutus sum vobis, ut cum venerit hora eorum, reminiscamini quia ego dixi vobis. Alleluya.', 'These things I have told you, that when their hour shall come, you may remember that I told you. Alleluia.')}),
]
TRIN = [
    (('Pater Abraham, miserere mei: et mitte Lazarum ut intingat extremum digiti sui in aquam, ut refrigeret linguam meam.', 'Father Abraham, have mercy on me: and send Lazarus, that he may dip the tip of his finger in water, to cool my tongue.'),
     ('Fili, recordare quia recepisti bona in vita tua: et Lazarus similiter mala.', 'Son, remember that you received good things in your lifetime: and likewise Lazarus evil things.')),
    (('Homo quidam fecit cenam magnam, et vocavit multos: et misit servum suum hora cenæ dicere invitatis ut venirent, quia omnia parata sunt. Alleluya.', 'A certain man made a great supper and invited many: and he sent his servant at the hour of supper to say to those invited that they should come, for now all things are ready. Alleluia.'),
     ('Exi cito in plateas et vicos civitatis: et pauperes ac debiles, cæcos et claudos compelle intrare, ut impleatur domus mea. Alleluya.', 'Go out quickly into the streets and lanes of the city: and compel the poor and the feeble, the blind and the lame to come in, that my house may be filled. Alleluia.')),
    (('Quis ex vobis homo qui habet centum oves, et si perdiderit unam ex illis, nonne dimittit nonagintanovem in deserto, et vadit ad illam quæ perierat, donec inveniat illam? Alleluya.', 'What man of you that has a hundred sheep, and if he lose one of them, does not leave the ninety-nine in the desert and go after that which was lost, until he find it? Alleluia.'),
     ('Quæ mulier habens dragmas decem, et si perdiderit dragmam unam, nonne accendit lucernam, et evertit domum, et quærit diligenter donec inveniat?', 'What woman having ten groats, if she lose one groat, does not light a candle and sweep the house and seek diligently until she find it?')),
    (('Estote ergo misericordes, quia et Pater vester misericors est, dicit Dominus.', 'Be merciful, therefore, as your Father also is merciful, says the Lord.'),
     ('Nolite judicare, ut non judicemini: in quo enim judicio judicaveritis, judicabimini, dicit Dominus.', 'Judge not, that you may not be judged: for with what judgment you judge, you shall be judged, says the Lord.')),
    (('Ascendens Jesus in navim, et sedens docebat turbas. Alleluya.', 'Jesus, going up into the ship and sitting, taught the multitudes. Alleluia.'),
     ('Præceptor, per totam noctem laborantes nichil cepimus: in verbo autem tuo laxabo rhete.', 'Master, we have laboured all the night and have taken nothing: but at your word I will let down the net.')),
    (('Audistis quia dictum est antiquis: Non occides: qui autem occiderit, reus erit judicio.', 'You have heard that it was said to them of old: You shall not kill: and whoever shall kill shall be in danger of the judgment.'),
     ('Si offers munus tuum ante altare, et recordatus fueris quia frater tuus habet aliquid adversum te, relinque ibi munus tuum ante altare, et vade prius reconciliari fratri tuo: et tunc veniens offeres munus tuum. Alleluya.', 'If you offer your gift at the altar, and there remember that your brother has anything against you, leave there your gift before the altar, and go first to be reconciled to your brother: and then coming you shall offer your gift. Alleluia.')),
    (('Misereor super turbam, quia ecce jam triduo sustinent me, nec habent quod manducent: et si dimisero eos jejunos, deficient in via. Alleluya.', 'I have compassion on the multitude, for behold, they have now been with me three days and have nothing to eat: and if I send them away fasting, they will faint in the way. Alleluia.'),
     ('Et accipiens Jesus septem panes, gratias agens fregit, et dedit discipulis suis ut apponerent: et apposuerunt turbæ. Alleluya.', 'And Jesus, taking the seven loaves and giving thanks, broke them and gave them to his disciples to set before the people: and they set them before the multitude. Alleluia.')),
    (('Attendite a falsis prophetis, qui veniunt ad vos in vestimentis ovium, intrinsecus autem sunt lupi rapaces: a fructibus eorum cognoscetis eos.', 'Beware of false prophets, who come to you in the clothing of sheep, but inwardly they are ravening wolves: by their fruits you shall know them.'),
     ('Non omnis qui dicit michi, Domine, Domine, intrabit in regnum cælorum: sed qui facit voluntatem Patris mei qui in cælis est, ipse intrabit in regnum cælorum. Alleluya.', 'Not every one who says to me, Lord, Lord, shall enter into the kingdom of heaven: but he who does the will of my Father who is in heaven, he shall enter into the kingdom of heaven. Alleluia.')),
    (('Dixit dominus villico: Quid hoc audio de te? redde rationem villicationis tuæ. Alleluya.', 'The lord said to the steward: What is this I hear of you? give an account of your stewardship. Alleluia.'),
     ('Quid faciam, quia dominus meus aufert a me villicationem? fodere non valeo, mendicare erubesco: scio quid faciam, ut cum amotus fuero a villicatione, recipiant me in domos suas.', 'What shall I do, since my lord takes away the stewardship from me? To dig I am not able, to beg I am ashamed: I know what I will do, that when I am removed from the stewardship, they may receive me into their houses.')),
    (('Cum appropinquaret Dominus Hierusalem, videns civitatem flevit super illam, et dixit: Quia si cognovisses et tu: quia venient dies in te, et circundabunt te, et coangustabunt te undique, et ad terram prosternent te: eo quod non cognoveris tempus visitationis tuæ. Alleluya.', 'When the Lord drew near to Jerusalem, seeing the city he wept over it, and said: If you also had known: for the days shall come upon you, and they shall compass you round and straiten you on every side, and beat you flat to the ground: because you have not known the time of your visitation. Alleluia.'),
     ('Scriptum est enim quia domus mea domus orationis est cunctis gentibus: vos autem fecistis illam speluncam latronum: et erat quotidie docens in templo.', 'For it is written that my house is a house of prayer for all nations: but you have made it a den of thieves: and he was teaching daily in the temple.')),
    (('Duo homines ascenderunt in templum ut orarent, unus Phariseus et alter publicanus: descendit hic justificatus in domum suam ab illo. Alleluya.', 'Two men went up into the temple to pray, the one a Pharisee and the other a publican: this one went down to his house justified rather than the other. Alleluia.'),
     ('Stans a longe publicanus nolebat oculos ad cælum levare, sed percutiebat pectus suum dicens: Deus, propicius esto michi peccatori.', 'The publican, standing afar off, would not so much as lift up his eyes towards heaven, but struck his breast, saying: O God, be merciful to me a sinner.')),
    (('Exiens Jesus de finibus Tyri, venit per Sydonem ad mare Galileæ, inter medios fines Decapoleos. Alleluya.', 'Jesus, going out of the coasts of Tyre, came by Sidon to the sea of Galilee, through the midst of the coasts of Decapolis. Alleluia.'),
     ('Bene omnia fecit: et surdos fecit audire, et mutos loqui.', 'He has done all things well: he has made both the deaf to hear and the dumb to speak.')),
    (('Homo quidam descendebat ab Hierusalem in Hierico, et incidit in latrones, qui etiam despoliaverunt eum, et plagis impositis abierunt semivivo relicto.', 'A certain man went down from Jerusalem to Jericho, and fell among robbers, who also stripped him, and having wounded him went away, leaving him half dead.'),
     ('Quis tibi videtur proximus fuisse illi qui incidit in latrones? Et ait ille: Qui fecit misericordiam in illum. Vade, et tu fac similiter. Alleluya.', 'Which of these seems to you to have been neighbour to him who fell among the robbers? And he said: He who showed mercy to him. Go, and do you in like manner. Alleluia.')),
    (('Dum ingrederetur Jesus quoddam castellum, occurrerunt ei decem viri leprosi, qui steterunt a longe, et levaverunt vocem dicentes: Jesu præceptor, miserere nobis.', 'As Jesus entered into a certain town, there met him ten men who were lepers, who stood afar off and lifted up their voice, saying: Jesus, master, have mercy on us.'),
     ('Nonne decem mundati sunt? et novem ubi sunt? Non est inventus qui rediret et daret gloriam Deo, nisi hic alienigena. Vade, quia fides tua te salvum fecit. Alleluya.', 'Were not ten made clean? and where are the nine? There is no one found to return and give glory to God but this stranger. Go, for your faith has made you whole. Alleluia.')),
    (('Nolite solliciti esse dicentes: Quid manducabimus, aut quid bibemus? scit enim Pater vester cælestis quid vobis necesse sit. Alleluya.', 'Be not solicitous, saying: What shall we eat, or what shall we drink? for your heavenly Father knows what you need. Alleluia.'),
     ('Quærite ergo primum regnum Dei et justiciam ejus: et hæc omnia adjicientur vobis. Alleluya.', 'Seek therefore first the kingdom of God and his justice: and all these things shall be added to you. Alleluia.')),
    (('Ibat Jesus in civitatem quæ vocatur Naym: et ecce defunctus efferebatur filius unicus matris suæ.', 'Jesus went into a city called Naim: and behold, a dead man was carried out, the only son of his mother.'),
     ('Accepit autem omnes timor, et magnificabant Deum dicentes: Quia propheta magnus surrexit in nobis, et quia Deus visitavit plebem suam.', 'And fear came upon them all, and they glorified God, saying: A great prophet has risen up among us, and God has visited his people.')),
    (('Dixit Jesus ad legisperitos et Phariseos: Si licet sabbato curare? At illi tacuerunt: ipse vero apprehendens ydropicum sanavit eum ac dimisit.', 'Jesus said to the lawyers and Pharisees: Is it lawful to heal on the sabbath day? But they held their peace: and he, taking the man with the dropsy, healed him and sent him away.'),
     ('Cum vocatus fueris ad nuptias, recumbe in novissimo loco: ut dicat tibi qui te invitavit: Amice, ascende superius: tunc erit tibi gloria coram simul discumbentibus. Alleluya.', 'When you are invited to a wedding, sit down in the lowest place: that he who invited you may say to you: Friend, go up higher: then you shall have glory before those who sit at table with you. Alleluia.')),
    (('Magister, quod est mandatum magnum in lege? Ait illi Jesus: Diliges Dominum Deum tuum ex toto corde tuo. Alleluya.', 'Master, which is the great commandment in the law? Jesus said to him: You shall love the Lord your God with your whole heart. Alleluia.'),
     ('Quid vobis videtur de Christo? cujus filius est? Dicunt ei omnes: David. Dicit eis Jesus: Quomodo David in spiritu vocat eum Dominum, dicens: Dixit Dominus Domino meo, sede a dextris meis?', 'What do you think of Christ? whose son is he? They all say to him: David’s. Jesus says to them: How then does David in spirit call him Lord, saying: The Lord said to my Lord, sit at my right hand?')),
    (('Dixit Dominus paralitico: Confide, fili, remittuntur tibi peccata tua. Alleluya.', 'The Lord said to the man sick of the palsy: Be of good heart, son, your sins are forgiven you. Alleluia.'),
     ('Videntes autem turbæ timuerunt, et glorificaverunt Deum qui dedit potestatem talem hominibus.', 'And the multitude seeing it feared, and glorified God who had given such power to men.')),
    (('Dicite invitatis: Ecce prandium meum paravi: venite ad nuptias. Alleluya.', 'Tell those who are invited: Behold, I have prepared my dinner: come to the marriage. Alleluia.'),
     ('Nuptiæ quidem paratæ sunt, sed qui invitati erant non fuerunt digni: ite ergo ad exitus viarum, et quoscunque inveneritis vocate ad nuptias. Alleluya.', 'The marriage indeed is ready, but they who were invited were not worthy: go therefore into the highways, and as many as you shall find, call to the marriage. Alleluia.')),
    (('Erat quidam regulus cujus filius infirmabatur Capharnaum: hic cum audisset quia Jesus adveniret in Galileam, rogabat eum ut sanaret filium ejus.', 'There was a certain ruler whose son was sick at Capharnaum: when he had heard that Jesus was coming into Galilee, he begged him to heal his son.'),
     ('Cognovit autem pater quia illa hora erat in qua dixit Jesus: Filius tuus vivit: et credidit ipse et domus ejus tota.', 'The father knew that it was at the same hour that Jesus said: Your son lives: and he himself believed, and his whole house.')),
    (('Dixit autem dominus servo: Redde quod debes. Procidens autem servus ille rogabat eum dicens: Patientiam habe in me, et omnia reddam tibi.', 'The lord said to the servant: Pay what you owe. But that servant, falling down, besought him, saying: Have patience with me, and I will pay you all.'),
     ('Serve nequam, omne debitum dimisi tibi, quoniam rogasti me: nonne ergo oportuit et te misereri conservi tui, sicut et ego tui misertus sum? Alleluya.', 'You wicked servant, I forgave you all the debt, because you besought me: should not you then have had compassion on your fellow servant, even as I had compassion on you? Alleluia.')),
    (('Magister, scimus quia verax es, et viam Dei in veritate doces. Alleluya.', 'Master, we know that you are a true speaker, and teach the way of God in truth. Alleluia.'),
     ('Reddite ergo quæ sunt Cæsaris Cæsari: et quæ sunt Dei Deo. Alleluya.', 'Render therefore to Caesar the things that are Caesar’s: and to God the things that are God’s. Alleluia.')),
    (('Loquente Jesu ad turbas, ecce princeps unus accessit, et adoravit eum dicens: Domine, filia mea modo defuncta est: sed veni, impone manum tuam super eam, et vivet. Alleluya.', 'As Jesus was speaking to the multitudes, behold, a certain ruler came up and adored him, saying: Lord, my daughter is even now dead: but come, lay your hand upon her, and she shall live. Alleluia.'),
     ('Confide, filia: fides tua te salvam fecit: et salvata est mulier ex illa hora. Alleluya.', 'Be of good heart, daughter: your faith has made you whole: and the woman was made whole from that hour. Alleluia.')),
    (('Cum sublevasset oculos Jesus, et vidisset maximam multitudinem venientem ad se, dixit ad Philippum: Unde ememus panes ut manducent hi? Hoc autem dicebat tentans eum: ipse enim sciebat quid esset facturus.', 'When Jesus had lifted up his eyes and seen that a very great multitude was coming to him, he said to Philip: Whence shall we buy bread that these may eat? And this he said to try him: for he himself knew what he would do.'),
     ('Illi homines cum signum vidissent quod factum fuerat, glorificabant Deum, et dicebant: Quia hic est Salvator mundi.', 'When those men had seen the miracle that had been done, they glorified God and said: This is the Saviour of the world.')),
]
ORD = ['prima', 'secunda', 'tertia', 'quarta', 'quinta', 'sexta', 'septima', 'octava', 'nona', 'decima', 'undecima', 'duodecima', 'decimatertia',
       'decimaquarta', 'decimaquinta', 'decimasexta', 'decimaseptima', 'decimaoctava', 'decimanona', 'vicesima', 'vicesima prima', 'vicesima secunda',
       'vicesima tertia', 'vicesima quarta', 'vicesima quinta']
EN_ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth',
          'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth', 'Twentieth', 'Twenty-first', 'Twenty-second', 'Twenty-third', 'Twenty-fourth', 'Twenty-fifth']
for i, (b, v2) in enumerate(TRIN):
    SUNDAYS.append((f'tr{i + 1}', f'Dominica {ORD[i]} post festum Sanctæ Trinitatis', f'{EN_ORD[i]} Sunday after Trinity', {V1: NOTE_V1_HIST, B: b, V2: v2}))

LABEL = {V1: ('Ad primas Vesperas (Sabbato), super Magnificat', 'At first Vespers (Saturday evening), on the Magnificat'),
         B: ('In Laudibus, super Benedictus', 'At Lauds, on the Benedictus'),
         V2: ('Ad secundas Vesperas, super Magnificat', 'At second Vespers, on the Magnificat')}


def build():
    o = []
    R = lambda t: o.append({'rubric': {'en': t}})
    P = lambda a, b: o.append({'prayer': {'la': a, 'en': b}})
    H = lambda a, b: o.append({'h': {'la': a, 'en': b}})
    R('The antiphons the Proper of the Season gives each Sunday for the canticles of the Hours: on the Magnificat at first Vespers (on the Saturday evening), on the Benedictus at Lauds, and on the Magnificat at second Vespers. Each antiphon is begun before the canticle and said whole after it. Use them with Sunday Lauds, Saturday Vespers and Sunday Vespers in this menu. Sundays that are feasts (Easter, Pentecost, Trinity, and the Sundays of Christmastide) have their whole Office from the Proper and are not given here.')
    for key, la, en, d in SUNDAYS:
        H(la, en)
        for part in (V1, B, V2):
            x = d[part]
            if x is None:
                R(f'{LABEL[part][1]}: the book prints no antiphon here (check).')
            elif x == NOTE_V1_HIST:
                R(f'{LABEL[part][1]}: the antiphon is taken from the series of readings (historia) then begun at Matins, or from the weekday (not yet in this app).')
            elif x == 'O':
                R(f'{LABEL[part][1]}: from 16 December the “O” antiphon of the day: see “The O antiphons of Advent” in this menu.')
            elif x == 'magna':
                R(f'{LABEL[part][1]}: Magna et mirabilia, as on the Fourth Sunday after Easter (the book).')
            else:
                H(*LABEL[part])
                P('Ant. ' + x[0], 'Ant. ' + x[1])
    return ['antiphonae-dominicales', {'la': 'Antiphonæ dominicales super Benedictus et Magnificat', 'en': 'Sunday antiphons on the Benedictus and the Magnificat'}, o]


O_ANTS = [
    ('O Sapientia, quæ ex ore Altissimi prodiisti, attingens a fine usque ad finem, fortiter suaviterque disponens omnia: veni ad docendum nos viam prudentiæ.',
     'O Wisdom, who came forth from the mouth of the Most High, reaching from end to end, ordering all things mightily and sweetly: come and teach us the way of prudence.'),
    ('O Adonay, et dux domus Israel, qui Moysi in igne flammæ rubi apparuisti, et in Syna legem dedisti: veni ad redimendum nos in brachio extento.',
     'O Adonai, and leader of the house of Israel, who appeared to Moses in the fire of the burning bush, and gave him the law on Sinai: come and redeem us with an outstretched arm.'),
    ('O radix Jesse, qui stas in signum populorum, super quem continebunt reges os suum, quem gentes deprecabuntur: veni ad liberandum nos, jam noli tardare.',
     'O root of Jesse, who stand as a sign for the peoples, before whom kings shall keep silent, to whom the nations shall pray: come and set us free, delay no longer.'),
    ('O clavis David, et sceptrum domus Israel, qui aperis et nemo claudit, claudis et nemo aperit: veni, et educ vinctum de domo carceris, sedentem in tenebris et umbra mortis.',
     'O key of David, and sceptre of the house of Israel, who open and no one shuts, who shut and no one opens: come, and lead the captive out of the prison house, who sits in darkness and in the shadow of death.'),
    ('O oriens, splendor lucis æternæ, et sol justitiæ: veni, et illumina sedentem in tenebris et umbra mortis.',
     'O dawn from on high, brightness of the eternal light, and sun of justice: come, and give light to him who sits in darkness and in the shadow of death.'),
    ('O rex gentium, et desideratus earum, lapisque angularis, qui facis utraque unum: veni, salva hominem quem de limo formasti.',
     'O king of the nations, and their desire, and the corner-stone who make both one: come, save man, whom you formed from the clay.'),
    ('O Emmanuel, rex et legifer noster, expectatio gentium et salvator earum: veni ad salvandum nos, Domine Deus noster.',
     'O Emmanuel, our king and lawgiver, the hope of the nations and their saviour: come and save us, O Lord our God.'),
    ('O virgo virginum, quomodo fiet istud? quia nec primam similem visa es, nec habere sequentem. Filiæ Hierusalem, quid me admiramini? divinum est mysterium hoc quod cernitis.',
     'O virgin of virgins, how shall this be? for you were seen to have none like you before, nor shall you have any after. Daughters of Jerusalem, why do you wonder at me? what you behold is a divine mystery.'),
]
O_THOMA = ('O Thoma Didime, per Christum quem meruisti tangere, te precibus rogamus altisonis: succurre nobis miseris, ne damnemur cum impiis in adventu judicis.',
           'O Thomas Didymus, by Christ whom you were found worthy to touch, we ask you with loud prayers: help us in our misery, that we be not condemned with the wicked at the coming of the judge.')


def build_o():
    o = []
    R = lambda t: o.append({'rubric': {'en': t}})
    P = lambda a, b: o.append({'prayer': {'la': a, 'en': b}})
    H = lambda a, b: o.append({'h': {'la': a, 'en': b}})
    R('The antiphons on the Magnificat at Vespers from 16 December (the seventeenth day before the Kalends of January) to the Vigil of Christmas, when the Office is of Advent. The first, O Sapientia, is always begun on 16 December; the others follow, one at each Vespers, begun by the senior persons in choir in turn, as the cantor wills (the book gives no fixed day for each: check). Each is begun before the Magnificat and said whole after it.')
    R('Before the antiphon, the responsory Festina is said by a clerk of the second form (on a Saturday, the responsory of the Sunday’s historia, Qui venturus, instead). Then the hymn Conditor alme siderum and the versicle Rorate, as at Vespers of Advent.')
    H('Responsorium', 'Responsory')
    P('℟. Festina, ne tardaveris, Domine: * Et libera populum tuum.\n℣. Veni, Domine, et noli tardare: relaxa facinora plebi tuæ. * Et libera.\nGloria Patri, et Filio, et Spiritui Sancto.\n℟. Festina, ne tardaveris, Domine: et libera populum tuum.',
      '℟. Make haste, delay not, O Lord: * And set free your people.\n℣. Come, O Lord, and do not delay: forgive the misdeeds of your people. * And set free.\nGlory be to the Father, and to the Son, and to the Holy Ghost.\n℟. Make haste, delay not, O Lord: and set free your people.')
    for i, (la, en) in enumerate(O_ANTS):
        H(f'Antiphona {i + 1}', f'Antiphon {i + 1}')
        P('Ant. ' + la, 'Ant. ' + en)
    H('In festo S. Thomæ Apostoli (21 Dec.)', 'On the feast of St Thomas the Apostle (21 December)')
    R('This antiphon alone is said on the Magnificat at both Vespers of St Thomas, with a memorial of Advent.')
    P('Ant. ' + O_THOMA[0], 'Ant. ' + O_THOMA[1])
    R('From the first O onwards there are no prayers with prostrations at Vespers (they are still said at Compline and the other Hours). At the first O the memorial of Our Lady has the antiphon Ave Maria, and there is no memorial of All Saints; at the other Vespers of Advent the memorial of Our Lady has Ne timeas (Beata es, Maria, if the first O falls on the Sunday), with the memorials of Our Lady and of All Saints as on other weekdays.')
    return ['antiphonae-o', {'la': 'Antiphonæ O in Adventu', 'en': 'The O antiphons of Advent'}, o]


if __name__ == '__main__':
    item = build()
    js = ('// Sarum Sunday antiphons on the Benedictus and the Magnificat, from the Proper of the Season of Procter and Wordsworth\'s Breviarium ad usum Sarum (fasc. I, 1882).\n'
          '// Generated by scripts/py/sarsun.py: edit that file, not this one.\n'
          'export const SARUM_SUNDAYS = ' + json.dumps(item, ensure_ascii=False, indent=0) + ';\n'
          'export const SARUM_O = ' + json.dumps(build_o(), ensure_ascii=False, indent=0) + ';\n')
    open(ROOT + '/web/js/rites/sarum-sundays.js', 'w', encoding='utf-8').write(js)
    print(len(SUNDAYS), 'Sundays,', sum(1 for b in item[2] if 'prayer' in b), 'antiphons,', len(js), 'bytes')
