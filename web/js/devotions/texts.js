// The devotions' texts: Via Petri, Angelus (and Regina Caeli), the Chaplet of Divine Mercy.
// A devotion is a list of blocks, drawn by web/js/devotions.js:
//   { h: text }               a heading (Latin beside the translation)
//   { rubric: text }          an instruction, in the language of the app only
//   { prayer: text }          a prayer (Latin beside the translation); ℣. ℟. and new lines kept
//   { reading: 'vp1' }        a passage of Scripture (web/js/devotions/readings.js)
//   { prayers: ['pater', …] } the full common prayers, folded (for those who don't know them by heart)
// A text is { la, en, de, fr, es, pt }. Names the reader asked to keep in Latin (Via Petri,
// Angelus, Regina Caeli) are the same in every language.
import { AVE, CREDO, GLORIA, NAMES, PATER, SIGNUM } from './prayers.js';

const same = (s) => ({ la: s, en: s, de: s, fr: s, es: s, pt: s });

/* ---------------- Via Petri ---------------- */

const STATIONS = [
  ['vp1', { la: 'Iesus occurrit Petro', en: 'Jesus meets Peter', de: 'Jesus begegnet Petrus', fr: 'Jésus rencontre Pierre', es: 'Jesús se encuentra con Pedro', pt: 'Jesus encontra Pedro' }],
  ['vp2', { la: 'Petrus dubitat et timet', en: 'Peter doubts and fears', de: 'Petrus zweifelt und fürchtet sich', fr: 'Pierre doute et a peur', es: 'Pedro duda y teme', pt: 'Pedro duvida e tem medo' }],
  ['vp3', { la: 'Petrus fidem suam profitetur', en: 'Peter professes his faith', de: 'Petrus bekennt seinen Glauben', fr: 'Pierre professe sa foi', es: 'Pedro profesa su fe', pt: 'Pedro professa a sua fé' }],
  ['vp4', { la: 'Petrus se diligi sinit usque in finem', en: 'Peter allows himself to be loved unto the end', de: 'Petrus lässt sich lieben bis zur Vollendung', fr: 'Pierre se laisse aimer jusqu’au bout', es: 'Pedro se deja amar hasta el extremo', pt: 'Pedro deixa-se amar até o fim' }],
  ['vp5', { la: 'Petrus Christum negat et flet', en: 'Peter denies Christ and weeps', de: 'Petrus verleugnet Christus und weint', fr: 'Pierre renie le Christ et pleure', es: 'Pedro niega a Cristo y llora', pt: 'Pedro nega Cristo e chora' }],
  ['vp6', { la: 'Petrus et discipulus dilectus ad monumentum veniunt', en: 'Peter and the beloved disciple visit the tomb', de: 'Petrus und der Lieblingsjünger gehen zum Grab', fr: 'Pierre et le disciple bien-aimé vont au tombeau', es: 'Pedro y el discípulo amado visitan el sepulcro', pt: 'Pedro e o discípulo amado visitam o sepulcro' }],
  ['vp7', { la: 'Petrus Christo resurgenti occurrit', en: 'Peter encounters the risen Christ', de: 'Petrus begegnet dem auferstandenen Christus', fr: 'Pierre rencontre le Christ ressuscité', es: 'Pedro se encuentra con Cristo resucitado', pt: 'Pedro encontra Cristo ressuscitado' }],
  ['vp8', { la: 'Petrus claudum sanat ad Portam Speciosam templi', en: 'Peter heals the lame man at the Beautiful Gate of the Temple', de: 'Petrus heilt den Gelähmten an der Schönen Pforte des Tempels', fr: 'Pierre guérit le boiteux à la Belle-Porte du Temple', es: 'Pedro cura al cojo en la Puerta Hermosa del Templo', pt: 'Pedro cura o coxo na Porta Formosa do Templo' }],
  ['vp9', { la: 'Petrus Spiritum Sanctum super gentes descendere videt', en: 'Peter witnesses the descent of the Holy Ghost upon the Gentiles', de: 'Petrus sieht den Heiligen Geist auf die Heiden herabkommen', fr: 'Pierre voit l’Esprit-Saint descendre sur les païens', es: 'Pedro presencia la venida del Espíritu Santo sobre los gentiles', pt: 'Pedro vê o Espírito Santo descer sobre os gentios' }],
  ['vp10', { la: 'Petrus e carcere et de manu Herodis liberatur', en: 'Peter is delivered from prison and from Herod', de: 'Petrus wird aus dem Kerker und aus der Hand des Herodes befreit', fr: 'Pierre est délivré de la prison et d’Hérode', es: 'Pedro es librado de la cárcel y de Herodes', pt: 'Pedro é libertado da prisão e de Herodes' }],
  ['vp11', { la: 'Petrus crucifigitur', en: 'Peter is crucified', de: 'Petrus wird gekreuzigt', fr: 'Pierre est crucifié', es: 'Pedro es crucificado', pt: 'Pedro é crucificado' }],
  ['vp12', { la: 'Petrus in colle Vaticano sepelitur', en: 'Peter is buried upon the Vatican Hill', de: 'Petrus wird auf dem Vatikanischen Hügel begraben', fr: 'Pierre est enseveli sur la colline du Vatican', es: 'Pedro es sepultado en la colina Vaticana', pt: 'Pedro é sepultado na colina do Vaticano' }],
];

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const numbered = (n, text) => Object.fromEntries(Object.entries(text).map(([l, s]) => [l, `${ROMAN[n]}. ${s}`]));

const TU_ES_PETRUS = {
  la: '℣. Tu es Petrus,\n℟. Et super hanc petram aedificabo Ecclesiam meam.',
  en: '℣. Thou art Peter,\n℟. And upon this rock I will build my Church.',
  de: '℣. Du bist Petrus,\n℟. und auf diesen Felsen will ich meine Kirche bauen.',
  fr: '℣. Tu es Pierre,\n℟. et sur cette pierre je bâtirai mon Église.',
  es: '℣. Tú eres Pedro,\n℟. y sobre esta piedra edificaré mi Iglesia.',
  pt: '℣. Tu és Pedro,\n℟. e sobre esta pedra edificarei a minha Igreja.',
};

const AT_EACH = {
  la: 'Pater noster. Ave Maria. Gloria Patri.\n℣. Ora pro nobis, sancte Petre.\n℟. Ut digni efficiamur promissionibus Christi.',
  en: 'Our Father. Hail Mary. Glory be.\n℣. Pray for us, St Peter.\n℟. That we may be made worthy of the promises of Christ.',
  de: 'Vater unser. Gegrüßet seist du, Maria. Ehre sei dem Vater.\n℣. Bitte für uns, heiliger Petrus.\n℟. Auf dass wir würdig werden der Verheißungen Christi.',
  fr: 'Notre Père. Je vous salue, Marie. Gloire au Père.\n℣. Priez pour nous, saint Pierre.\n℟. Afin que nous devenions dignes des promesses du Christ.',
  es: 'Padre nuestro. Ave María. Gloria.\n℣. Ruega por nosotros, san Pedro.\n℟. Para que seamos dignos de alcanzar las promesas de Cristo.',
  pt: 'Pai nosso. Ave Maria. Glória ao Pai.\n℣. Rogai por nós, São Pedro.\n℟. Para que sejamos dignos das promessas de Cristo.',
};

// The Collect of St Peter's Chair (Roman Missal).
const DEUS_QUI_PETRO = {
  la: 'Deus, qui beato Petro Apostolo tuo, collatis clavibus regni caelestis, ligandi atque solvendi pontificium tradidisti: concede; ut, intercessionis eius auxilio, a peccatorum nostrorum nexibus liberemur. Qui vivis et regnas cum Deo Patre in unitate Spiritus Sancti Deus, per omnia saecula saeculorum.\n℟. Amen.',
  en: 'O God, who, by delivering to thy blessed Apostle Peter the keys of the kingdom of heaven, didst confer on him the power of binding and loosing: grant that, by the help of his intercession, we may be set free from the bonds of our sins. Who livest and reignest with God the Father in the unity of the Holy Ghost, God, world without end.\n℟. Amen.',
  de: 'Gott, du hast deinem heiligen Apostel Petrus die Schlüssel des Himmelreiches übergeben und ihm die Gewalt verliehen, zu binden und zu lösen: gewähre, dass wir durch die Hilfe seiner Fürbitte von den Fesseln unserer Sünden befreit werden. Der du lebst und herrschest mit Gott dem Vater in der Einheit des Heiligen Geistes, Gott, von Ewigkeit zu Ewigkeit.\n℟. Amen.',
  fr: 'Ô Dieu, qui, en remettant à votre bienheureux Apôtre Pierre les clefs du royaume céleste, lui avez conféré le pouvoir de lier et de délier : accordez-nous d’être délivrés, par le secours de son intercession, des liens de nos péchés. Vous qui vivez et régnez avec Dieu le Père, en l’unité du Saint-Esprit, Dieu, dans les siècles des siècles.\n℟. Amen.',
  es: 'Oh Dios, que, al entregar a tu bienaventurado Apóstol Pedro las llaves del reino de los cielos, le confiaste el poder de atar y desatar: concédenos que, por el auxilio de su intercesión, seamos librados de las ataduras de nuestros pecados. Tú que vives y reinas con Dios Padre en la unidad del Espíritu Santo, Dios, por los siglos de los siglos.\n℟. Amén.',
  pt: 'Ó Deus, que, entregando ao vosso bem-aventurado Apóstolo Pedro as chaves do reino dos céus, lhe conferistes o poder de ligar e desligar: concedei-nos que, pelo auxílio da sua intercessão, sejamos livres dos laços dos nossos pecados. Vós que viveis e reinais com Deus Pai, na unidade do Espírito Santo, Deus, por todos os séculos dos séculos.\n℟. Amém.',
};

const H = {
  opening: { la: 'Initium', en: 'Opening', de: 'Eröffnung', fr: 'Ouverture', es: 'Inicio', pt: 'Abertura' },
  closing: { la: 'Conclusio', en: 'Closing prayer', de: 'Schlussgebet', fr: 'Prière finale', es: 'Oración final', pt: 'Oração final' },
  prayers: { la: 'Orationes', en: 'The prayers', de: 'Die Gebete', fr: 'Les prières', es: 'Las oraciones', pt: 'As orações' },
};

export const VIA_PETRI = [
  { rubric: {
    la: 'Duodecim stationes de vita sancti Petri, a vocatione eius ad lacum Genesareth usque ad sepulcrum eius in colle Vaticano, ad modum Viae Crucis. In unaquaque statione legitur locus Scripturae, fit breve silentium, deinde dicuntur Pater noster, Ave Maria et Gloria Patri.',
    en: 'Twelve stations on the life of St Peter, from his call by the Lake of Gennesaret to his tomb on the Vatican Hill, after the manner of the Stations of the Cross. At each station, read the passage of Scripture, pause for a moment in silence, then pray an Our Father, a Hail Mary and a Glory be.',
    de: 'Zwölf Stationen aus dem Leben des heiligen Petrus, von seiner Berufung am See Genezareth bis zu seinem Grab auf dem Vatikanischen Hügel, nach dem Vorbild des Kreuzwegs. Bei jeder Station die Schriftstelle lesen, einen Augenblick in Stille verweilen, dann ein Vater unser, ein Gegrüßet seist du, Maria und ein Ehre sei dem Vater beten.',
    fr: 'Douze stations sur la vie de saint Pierre, de son appel au bord du lac de Génésareth jusqu’à son tombeau sur la colline du Vatican, à la manière du chemin de croix. À chaque station, lire le passage de l’Écriture, faire un moment de silence, puis dire un Notre Père, un Je vous salue Marie et un Gloire au Père.',
    es: 'Doce estaciones de la vida de san Pedro, desde su llamada a orillas del lago de Genesaret hasta su sepulcro en la colina Vaticana, a la manera del Vía Crucis. En cada estación, leer el pasaje de la Escritura, guardar un momento de silencio y rezar un Padre nuestro, un Ave María y un Gloria.',
    pt: 'Doze estações da vida de São Pedro, desde o seu chamado junto ao lago de Genesaré até o seu sepulcro na colina do Vaticano, à maneira da Via-Sacra. Em cada estação, ler a passagem da Escritura, fazer um momento de silêncio e rezar um Pai-nosso, uma Ave-Maria e um Glória.',
  } },
  { h: H.opening },
  { prayer: SIGNUM },
  { prayer: TU_ES_PETRUS },
  ...STATIONS.flatMap(([id, title], n) => [{ h: numbered(n, title), station: true }, { reading: id }, { prayer: AT_EACH }]),
  { h: H.closing },
  { prayer: { ...NAMES.oremus } },
  { prayer: DEUS_QUI_PETRO },
  { prayer: SIGNUM },
  { h: H.prayers },
  { prayers: ['pater', 'ave', 'gloria'] },
  { sources: true },
];

/* ---------------- Angelus and Regina Caeli ---------------- */

const vr = (o) => o; // (a ℣./℟. pair: kept as written)

export const ANGELUS = [
  { prayer: vr({
    la: '℣. Angelus Domini nuntiavit Mariae.\n℟. Et concepit de Spiritu Sancto.',
    en: '℣. The Angel of the Lord declared unto Mary.\n℟. And she conceived of the Holy Ghost.',
    de: '℣. Der Engel des Herrn brachte Maria die Botschaft,\n℟. und sie empfing vom Heiligen Geist.',
    fr: '℣. L’Ange du Seigneur annonça à Marie,\n℟. Et elle conçut du Saint-Esprit.',
    es: '℣. El Ángel del Señor anunció a María.\n℟. Y concibió por obra del Espíritu Santo.',
    pt: '℣. O Anjo do Senhor anunciou a Maria.\n℟. E ela concebeu do Espírito Santo.',
  }) },
  { prayer: AVE },
  { prayer: vr({
    la: '℣. Ecce ancilla Domini.\n℟. Fiat mihi secundum verbum tuum.',
    en: '℣. Behold the handmaid of the Lord.\n℟. Be it done unto me according to thy word.',
    de: '℣. Maria sprach: Siehe, ich bin die Magd des Herrn,\n℟. mir geschehe nach deinem Wort.',
    fr: '℣. Voici la servante du Seigneur,\n℟. Qu’il me soit fait selon votre parole.',
    es: '℣. He aquí la esclava del Señor.\n℟. Hágase en mí según tu palabra.',
    pt: '℣. Eis aqui a serva do Senhor.\n℟. Faça-se em mim segundo a vossa palavra.',
  }) },
  { prayer: AVE },
  { prayer: vr({
    la: '℣. Et Verbum caro factum est.\n℟. Et habitavit in nobis.',
    en: '℣. And the Word was made flesh.\n℟. And dwelt among us.',
    de: '℣. Und das Wort ist Fleisch geworden\n℟. und hat unter uns gewohnt.',
    fr: '℣. Et le Verbe s’est fait chair,\n℟. Et il a habité parmi nous.',
    es: '℣. Y el Verbo se hizo carne.\n℟. Y habitó entre nosotros.',
    pt: '℣. E o Verbo se fez carne.\n℟. E habitou entre nós.',
  }) },
  { prayer: AVE },
  { prayer: vr({
    la: '℣. Ora pro nobis, sancta Dei Genetrix.\n℟. Ut digni efficiamur promissionibus Christi.',
    en: '℣. Pray for us, O holy Mother of God.\n℟. That we may be made worthy of the promises of Christ.',
    de: '℣. Bitte für uns, heilige Gottesmutter,\n℟. auf dass wir würdig werden der Verheißungen Christi.',
    fr: '℣. Priez pour nous, sainte Mère de Dieu,\n℟. Afin que nous devenions dignes des promesses du Christ.',
    es: '℣. Ruega por nosotros, santa Madre de Dios.\n℟. Para que seamos dignos de alcanzar las promesas de Cristo.',
    pt: '℣. Rogai por nós, santa Mãe de Deus.\n℟. Para que sejamos dignos das promessas de Cristo.',
  }) },
  { prayer: { ...NAMES.oremus } },
  { prayer: {
    la: 'Gratiam tuam, quaesumus, Domine, mentibus nostris infunde: ut qui, Angelo nuntiante, Christi Filii tui incarnationem cognovimus, per passionem eius et crucem ad resurrectionis gloriam perducamur. Per eundem Christum Dominum nostrum.\n℟. Amen.',
    en: 'Pour forth, we beseech thee, O Lord, thy grace into our hearts; that we, to whom the Incarnation of Christ thy Son was made known by the message of an Angel, may by his Passion and Cross be brought to the glory of his Resurrection. Through the same Christ our Lord.\n℟. Amen.',
    de: 'Allmächtiger Gott, gieße deine Gnade in unsere Herzen ein. Durch die Botschaft des Engels haben wir die Menschwerdung Christi, deines Sohnes, erkannt. Lass uns durch sein Leiden und Kreuz zur Herrlichkeit der Auferstehung gelangen. Durch denselben Christus, unsern Herrn.\n℟. Amen.',
    fr: 'Daignez, Seigneur, répandre votre grâce dans nos âmes, afin qu’ayant connu, par le message de l’Ange, l’Incarnation de Jésus-Christ votre Fils, nous parvenions, par sa Passion et par sa Croix, à la gloire de sa Résurrection. Par le même Jésus-Christ notre Seigneur.\n℟. Amen.',
    es: 'Infunde, Señor, tu gracia en nuestras almas, para que, los que hemos conocido, por el anuncio del Ángel, la encarnación de tu Hijo Jesucristo, lleguemos por su pasión y su cruz a la gloria de la resurrección. Por el mismo Cristo nuestro Señor.\n℟. Amén.',
    pt: 'Infundi, Senhor, como vos pedimos, a vossa graça em nossas almas, para que nós, que pela anunciação do Anjo viemos ao conhecimento da encarnação de Jesus Cristo, vosso Filho, pela sua paixão e cruz sejamos conduzidos à glória da ressurreição. Pelo mesmo Cristo, Senhor nosso.\n℟. Amém.',
  } },
];

export const REGINA_CAELI = [
  { prayer: {
    la: 'Regina caeli, laetare, alleluia.\nQuia quem meruisti portare, alleluia.\nResurrexit, sicut dixit, alleluia.\nOra pro nobis Deum, alleluia.\n℣. Gaude et laetare, Virgo Maria, alleluia.\n℟. Quia surrexit Dominus vere, alleluia.',
    en: 'Queen of heaven, rejoice, alleluia.\nFor he whom thou didst merit to bear, alleluia,\nhath risen, as he said, alleluia.\nPray for us to God, alleluia.\n℣. Rejoice and be glad, O Virgin Mary, alleluia.\n℟. For the Lord hath risen indeed, alleluia.',
    de: 'Freu dich, du Himmelskönigin, Halleluja.\nDenn der, den du zu tragen würdig warst, Halleluja,\nist auferstanden, wie er gesagt hat, Halleluja.\nBitt Gott für uns, Halleluja.\n℣. Freu dich und frohlocke, Jungfrau Maria, Halleluja,\n℟. denn der Herr ist wahrhaft auferstanden, Halleluja.',
    fr: 'Reine du ciel, réjouissez-vous, alléluia.\nCar celui que vous avez mérité de porter, alléluia,\nest ressuscité comme il l’avait dit, alléluia.\nPriez Dieu pour nous, alléluia.\n℣. Soyez dans la joie et l’allégresse, Vierge Marie, alléluia.\n℟. Car le Seigneur est vraiment ressuscité, alléluia.',
    es: 'Reina del cielo, alégrate, aleluya.\nPorque el que mereciste llevar en tu seno, aleluya,\nha resucitado, según predijo, aleluya.\nRuega por nosotros a Dios, aleluya.\n℣. Gózate y alégrate, Virgen María, aleluya.\n℟. Porque verdaderamente ha resucitado el Señor, aleluya.',
    pt: 'Rainha do céu, alegrai-vos, aleluia.\nPorque aquele que merecestes trazer em vosso seio, aleluia,\nressuscitou como disse, aleluia.\nRogai a Deus por nós, aleluia.\n℣. Exultai e alegrai-vos, ó Virgem Maria, aleluia.\n℟. Porque o Senhor ressuscitou verdadeiramente, aleluia.',
  } },
  { prayer: { ...NAMES.oremus } },
  { prayer: {
    la: 'Deus, qui per resurrectionem Filii tui, Domini nostri Iesu Christi, mundum laetificare dignatus es: praesta, quaesumus; ut per eius Genetricem Virginem Mariam, perpetuae capiamus gaudia vitae. Per eundem Christum Dominum nostrum.\n℟. Amen.',
    en: 'O God, who by the resurrection of thy Son, our Lord Jesus Christ, didst vouchsafe to give joy to the world: grant, we beseech thee, that through his Mother, the Virgin Mary, we may obtain the joys of everlasting life. Through the same Christ our Lord.\n℟. Amen.',
    de: 'Gott, du hast durch die Auferstehung deines Sohnes, unseres Herrn Jesus Christus, die Welt mit Freude erfüllt. Lass uns durch seine jungfräuliche Mutter Maria zur unvergänglichen Freude des ewigen Lebens gelangen. Durch denselben Christus, unsern Herrn.\n℟. Amen.',
    fr: 'Ô Dieu, qui avez daigné réjouir le monde par la résurrection de votre Fils, notre Seigneur Jésus-Christ, faites, nous vous en prions, que par la Vierge Marie, sa Mère, nous parvenions aux joies de la vie éternelle. Par le même Jésus-Christ notre Seigneur.\n℟. Amen.',
    es: 'Oh Dios, que por la resurrección de tu Hijo, nuestro Señor Jesucristo, te has dignado alegrar al mundo, concédenos que por su Madre, la Virgen María, alcancemos los gozos de la vida eterna. Por el mismo Cristo nuestro Señor.\n℟. Amén.',
    pt: 'Ó Deus, que vos dignastes alegrar o mundo com a ressurreição do vosso Filho, Nosso Senhor Jesus Cristo, concedei-nos, vos pedimos, que, por sua Mãe, a Virgem Maria, alcancemos as alegrias da vida eterna. Pelo mesmo Cristo, Senhor nosso.\n℟. Amém.',
  } },
];

export const ANGELUS_RUBRIC = {
  la: 'Angelus dicitur mane, meridie et vesperi, cum campana pulsatur. A Paschate usque ad Sabbatum post Pentecosten dicitur, stando, Regina Caeli.',
  en: 'The Angelus is prayed in the morning, at noon and in the evening, when the bell rings. From Easter to the Saturday after Pentecost, the Regina Caeli is said instead, standing.',
  de: 'Der Angelus wird am Morgen, am Mittag und am Abend gebetet, wenn die Glocke läutet. Von Ostern bis zum Samstag nach Pfingsten betet man stattdessen stehend das Regina Caeli.',
  fr: 'L’Angelus se récite le matin, à midi et le soir, au son de la cloche. De Pâques au samedi après la Pentecôte, on dit à sa place, debout, le Regina Caeli.',
  es: 'El Angelus se reza por la mañana, al mediodía y por la tarde, al toque de la campana. Desde Pascua hasta el sábado después de Pentecostés, se reza en su lugar, de pie, el Regina Caeli.',
  pt: 'O Angelus reza-se de manhã, ao meio-dia e à tarde, ao toque do sino. Da Páscoa até o sábado depois de Pentecostes, reza-se em seu lugar, de pé, o Regina Caeli.',
};

export const EASTERTIDE_NOW = {
  la: 'Nunc est tempus paschale: dicitur Regina Caeli.',
  en: 'It is now Eastertide: the Regina Caeli is said.',
  de: 'Jetzt ist Osterzeit: man betet das Regina Caeli.',
  fr: 'C’est maintenant le temps pascal : on dit le Regina Caeli.',
  es: 'Ahora es tiempo pascual: se reza el Regina Caeli.',
  pt: 'Agora é tempo pascal: reza-se o Regina Caeli.',
};

export const ANGELUS_NAMES = { angelus: same('Angelus'), regina: same('Regina Caeli') };

/* ---------------- The Chaplet of Divine Mercy ---------------- */

export const MERCY = {
  eternal: {
    la: 'Pater aeterne, offero tibi Corpus et Sanguinem, Animam et Divinitatem dilectissimi Filii tui, Domini nostri Iesu Christi, in propitiationem pro peccatis nostris et totius mundi.',
    en: 'Eternal Father, I offer thee the Body and Blood, Soul and Divinity of thy dearly beloved Son, our Lord Jesus Christ, in atonement for our sins and for those of the whole world.',
    de: 'Ewiger Vater, ich opfere dir auf den Leib und das Blut, die Seele und die Gottheit deines über alles geliebten Sohnes, unseres Herrn Jesus Christus, zur Sühne für unsere Sünden und die der ganzen Welt.',
    fr: 'Père éternel, je vous offre le Corps et le Sang, l’Âme et la Divinité de votre Fils bien-aimé, notre Seigneur Jésus-Christ, en réparation de nos péchés et de ceux du monde entier.',
    es: 'Padre Eterno, te ofrezco el Cuerpo y la Sangre, el Alma y la Divinidad de tu amadísimo Hijo, nuestro Señor Jesucristo, como propiciación por nuestros pecados y los del mundo entero.',
    pt: 'Eterno Pai, eu vos ofereço o Corpo e o Sangue, a Alma e a Divindade de vosso diletíssimo Filho, Nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro.',
  },
  passion: {
    la: 'Pro dolorosa eius passione, miserere nobis et totius mundi.',
    en: 'For the sake of his sorrowful Passion, have mercy on us and on the whole world.',
    de: 'Durch sein schmerzhaftes Leiden hab Erbarmen mit uns und mit der ganzen Welt.',
    fr: 'Par sa douloureuse Passion, soyez miséricordieux pour nous et pour le monde entier.',
    es: 'Por su dolorosa Pasión, ten misericordia de nosotros y del mundo entero.',
    pt: 'Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro.',
  },
  sanctus: {
    la: 'Sanctus Deus, Sanctus fortis, Sanctus immortalis, miserere nobis et totius mundi.',
    en: 'Holy God, Holy Mighty One, Holy Immortal One, have mercy on us and on the whole world.',
    de: 'Heiliger Gott, heiliger starker Gott, heiliger unsterblicher Gott, hab Erbarmen mit uns und mit der ganzen Welt.',
    fr: 'Dieu saint, Dieu fort, Dieu immortel, ayez pitié de nous et du monde entier.',
    es: 'Santo Dios, Santo Fuerte, Santo Inmortal, ten piedad de nosotros y del mundo entero.',
    pt: 'Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.',
  },
};

/** Where in the Chaplet each step is (the language of the app; {n} and {k} filled in). */
export const MERCY_LABELS = {
  intro: {
    la: 'Corona Divinae Misericordiae in corona Rosarii dicitur, praesertim hora tertia post meridiem, hora mortis Domini. Tange «Sequens» (vel globulos) ut ab oratione ad orationem procedas.',
    en: 'The Chaplet of Divine Mercy is prayed on ordinary rosary beads, especially at three o’clock in the afternoon, the hour of Our Lord’s death. Tap “Next” (or the beads) to go from prayer to prayer.',
    de: 'Der Barmherzigkeitsrosenkranz wird an einem gewöhnlichen Rosenkranz gebetet, besonders um drei Uhr nachmittags, der Todesstunde unseres Herrn. Tippen Sie auf „Weiter“ (oder auf die Perlen), um von Gebet zu Gebet zu gehen.',
    fr: 'Le chapelet de la Divine Miséricorde se dit sur un chapelet ordinaire, surtout à trois heures de l’après-midi, l’heure de la mort de Notre-Seigneur. Touchez « Suivant » (ou les grains) pour passer d’une prière à l’autre.',
    es: 'La Coronilla de la Divina Misericordia se reza con un rosario ordinario, sobre todo a las tres de la tarde, la hora de la muerte de Nuestro Señor. Toque «Siguiente» (o las cuentas) para pasar de una oración a otra.',
    pt: 'O Terço da Divina Misericórdia reza-se num terço comum, sobretudo às três horas da tarde, a hora da morte de Nosso Senhor. Toque em «Seguinte» (ou nas contas) para passar de uma oração a outra.',
  },
  opening: { la: 'Initium', en: 'Opening', de: 'Eröffnung', fr: 'Ouverture', es: 'Inicio', pt: 'Abertura' },
  large: { la: 'Decas {n} · globulus maior', en: 'Decade {n} · the large bead', de: 'Gesätz {n} · die große Perle', fr: 'Dizaine {n} · le gros grain', es: 'Decena {n} · la cuenta grande', pt: 'Dezena {n} · a conta grande' },
  small: { la: 'Decas {n} · globuli minores', en: 'Decade {n} · the small beads', de: 'Gesätz {n} · die kleinen Perlen', fr: 'Dizaine {n} · les petits grains', es: 'Decena {n} · las cuentas pequeñas', pt: 'Dezena {n} · as contas pequenas' },
  closing: { la: 'Conclusio', en: 'Closing', de: 'Abschluss', fr: 'Conclusion', es: 'Conclusión', pt: 'Conclusão' },
  end: { la: 'Finis', en: 'The end', de: 'Ende', fr: 'Fin', es: 'Fin', pt: 'Fim' },
};

export const MERCY_NAMES = {
  eternal: { la: 'Pater aeterne', en: 'Eternal Father', de: 'Ewiger Vater', fr: 'Père éternel', es: 'Padre Eterno', pt: 'Eterno Pai' },
  passion: { la: 'Pro dolorosa eius passione', en: 'For the sake of his sorrowful Passion', de: 'Durch sein schmerzhaftes Leiden', fr: 'Par sa douloureuse Passion', es: 'Por su dolorosa Pasión', pt: 'Pela sua dolorosa Paixão' },
  sanctus: { la: 'Sanctus Deus', en: 'Holy God', de: 'Heiliger Gott', fr: 'Dieu saint', es: 'Santo Dios', pt: 'Deus Santo' },
};

/** "Pray it 10 times": for a prayer said several times in a row (one step, its beads together). */
export const TIMES = { la: 'Dicitur {count} vicibus.', en: 'Pray it {count} times.', de: '{count}-mal beten.', fr: 'À dire {count} fois.', es: 'Rezar {count} veces.', pt: 'Rezar {count} vezes.' };

const many = (type, n) => Array.from({ length: n }, () => type);

/**
 * The Chaplet, step by step: { name, text, label, beads, count }. A prayer said several times in a
 * row is one step (`count`), with all its beads. `beads`: 'cross' | 'large' | 'small' (none: on the chain).
 */
export function mercySteps() {
  const L = MERCY_LABELS;
  const steps = [
    { name: NAMES.signum, text: SIGNUM, label: [L.opening], beads: ['cross'] },
    { name: NAMES.pater, text: PATER, label: [L.opening], beads: ['large'] },
    { name: NAMES.ave, text: AVE, label: [L.opening], beads: ['small'] },
    { name: NAMES.credo, text: CREDO, label: [L.opening], beads: ['small'] },
  ];
  for (let n = 1; n <= 5; n++) {
    steps.push({ name: MERCY_NAMES.eternal, text: MERCY.eternal, label: [L.large, { n }], beads: ['large'], decade: n });
    steps.push({ name: MERCY_NAMES.passion, text: MERCY.passion, label: [L.small, { n }], beads: many('small', 10), count: 10, decade: n });
  }
  steps.push({ name: MERCY_NAMES.sanctus, text: MERCY.sanctus, label: [L.closing], beads: [], count: 3, closing: true });
  steps.push({ name: NAMES.signum, text: SIGNUM, label: [L.end], beads: ['cross'], closing: true });
  return steps;
}

/* ---------------- The Rosary ---------------- */

const O_MI_IESU = {
  la: 'O mi Iesu, dimitte nobis debita nostra, libera nos ab igne inferni, conduc in caelum omnes animas, praesertim illas quae maxime indigent misericordia tua.',
  en: 'O my Jesus, forgive us our sins, save us from the fires of hell; lead all souls to heaven, especially those most in need of thy mercy.',
  de: 'O mein Jesus, verzeih uns unsere Sünden, bewahre uns vor dem Feuer der Hölle, führe alle Seelen in den Himmel, besonders jene, die deiner Barmherzigkeit am meisten bedürfen.',
  fr: 'Ô mon Jésus, pardonnez-nous nos péchés, préservez-nous du feu de l’enfer, conduisez au ciel toutes les âmes, surtout celles qui ont le plus besoin de votre miséricorde.',
  es: 'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia.',
  pt: 'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem.',
};

const SALVE_REGINA = {
  la: 'Salve, Regina, Mater misericordiae, vita, dulcedo, et spes nostra, salve. Ad te clamamus, exsules filii Hevae. Ad te suspiramus, gementes et flentes in hac lacrimarum valle. Eia ergo, advocata nostra, illos tuos misericordes oculos ad nos converte. Et Iesum, benedictum fructum ventris tui, nobis post hoc exsilium ostende. O clemens, O pia, O dulcis Virgo Maria.\n℣. Ora pro nobis, sancta Dei Genetrix.\n℟. Ut digni efficiamur promissionibus Christi.',
  en: 'Hail, holy Queen, Mother of mercy, our life, our sweetness and our hope. To thee do we cry, poor banished children of Eve. To thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious advocate, thine eyes of mercy toward us; and after this our exile show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n℣. Pray for us, O holy Mother of God.\n℟. That we may be made worthy of the promises of Christ.',
  de: 'Sei gegrüßt, o Königin, Mutter der Barmherzigkeit, unser Leben, unsre Wonne und unsere Hoffnung, sei gegrüßt! Zu dir rufen wir verbannte Kinder Evas; zu dir seufzen wir trauernd und weinend in diesem Tal der Tränen. Wohlan denn, unsre Fürsprecherin, wende deine barmherzigen Augen uns zu, und nach diesem Elend zeige uns Jesus, die gebenedeite Frucht deines Leibes. O gütige, o milde, o süße Jungfrau Maria.\n℣. Bitte für uns, heilige Gottesmutter,\n℟. auf dass wir würdig werden der Verheißungen Christi.',
  fr: 'Salut, ô Reine, Mère de miséricorde, notre vie, notre douceur et notre espérance, salut ! Enfants d’Ève exilés, nous crions vers vous ; vers vous nous soupirons, gémissant et pleurant dans cette vallée de larmes. Ô vous, notre avocate, tournez vers nous vos regards miséricordieux. Et, après cet exil, montrez-nous Jésus, le fruit béni de vos entrailles. Ô clémente, ô miséricordieuse, ô douce Vierge Marie.\n℣. Priez pour nous, sainte Mère de Dieu,\n℟. Afin que nous devenions dignes des promesses du Christ.',
  es: 'Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María!\n℣. Ruega por nosotros, santa Madre de Dios.\n℟. Para que seamos dignos de alcanzar las promesas de Cristo.',
  pt: 'Salve, Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e depois deste desterro mostrai-nos Jesus, bendito fruto do vosso ventre. Ó clemente, ó piedosa, ó doce sempre Virgem Maria.\n℣. Rogai por nós, santa Mãe de Deus.\n℟. Para que sejamos dignos das promessas de Cristo.',
};

const DEUS_CUIUS = {
  la: 'Oremus. Deus, cuius Unigenitus per vitam, mortem et resurrectionem suam nobis salutis aeternae praemia comparavit: concede, quaesumus; ut haec mysteria sacratissimo beatae Mariae Virginis Rosario recolentes, et imitemur quod continent, et quod promittunt assequamur. Per eundem Christum Dominum nostrum.\n℟. Amen.',
  en: 'Let us pray. O God, whose only-begotten Son, by his life, death and resurrection, hath purchased for us the rewards of eternal life: grant, we beseech thee, that, meditating upon these mysteries in the most holy Rosary of the Blessed Virgin Mary, we may both imitate what they contain and obtain what they promise. Through the same Christ our Lord.\n℟. Amen.',
  de: 'Lasset uns beten. Gott, dein eingeborener Sohn hat uns durch sein Leben, seinen Tod und seine Auferstehung den Lohn des ewigen Heiles erworben: gib, so bitten wir, dass wir diese Geheimnisse im heiligsten Rosenkranz der seligen Jungfrau Maria betrachten, nachahmen, was sie enthalten, und erlangen, was sie verheißen. Durch denselben Christus, unsern Herrn.\n℟. Amen.',
  fr: 'Prions. Ô Dieu, dont le Fils unique, par sa vie, sa mort et sa résurrection, nous a acquis les récompenses du salut éternel, accordez-nous, nous vous en prions, qu’en méditant ces mystères dans le très saint Rosaire de la bienheureuse Vierge Marie, nous imitions ce qu’ils contiennent et obtenions ce qu’ils promettent. Par le même Jésus-Christ notre Seigneur.\n℟. Amen.',
  es: 'Oremos. Oh Dios, cuyo Unigénito, con su vida, muerte y resurrección, nos alcanzó el premio de la salvación eterna: concédenos, te rogamos, que, meditando estos misterios en el santísimo Rosario de la bienaventurada Virgen María, imitemos lo que contienen y alcancemos lo que prometen. Por el mismo Cristo nuestro Señor.\n℟. Amén.',
  pt: 'Oremos. Ó Deus, cujo Filho Unigênito, por sua vida, morte e ressurreição, nos alcançou o prêmio da salvação eterna: concedei-nos, vos pedimos, que, meditando estes mistérios no sacratíssimo Rosário da bem-aventurada Virgem Maria, imitemos o que contêm e alcancemos o que prometem. Pelo mesmo Cristo, Senhor nosso.\n℟. Amém.',
};

const m = (la, en, de, fr, es, pt) => ({ la, en, de, fr, es, pt });

/** The three sets of mysteries (the traditional fifteen). */
export const MYSTERIES = {
  joyful: {
    name: m('Mysteria gaudiosa', 'The Joyful Mysteries', 'Die freudenreichen Geheimnisse', 'Les mystères joyeux', 'Los misterios gozosos', 'Os mistérios gozosos'),
    list: [
      m('Annuntiatio', 'The Annunciation', 'Die Verkündigung', 'L’Annonciation', 'La Anunciación', 'A Anunciação'),
      m('Visitatio', 'The Visitation', 'Die Heimsuchung', 'La Visitation', 'La Visitación', 'A Visitação'),
      m('Nativitas Domini', 'The Nativity', 'Die Geburt Jesu', 'La Nativité', 'El Nacimiento de Jesús', 'O Nascimento de Jesus'),
      m('Praesentatio in Templo', 'The Presentation in the Temple', 'Die Darstellung im Tempel', 'La Présentation au Temple', 'La Presentación en el Templo', 'A Apresentação no Templo'),
      m('Inventio in Templo', 'The Finding in the Temple', 'Die Wiederfindung im Tempel', 'Le Recouvrement au Temple', 'El Niño perdido y hallado en el Templo', 'O Encontro no Templo'),
    ],
  },
  sorrowful: {
    name: m('Mysteria dolorosa', 'The Sorrowful Mysteries', 'Die schmerzhaften Geheimnisse', 'Les mystères douloureux', 'Los misterios dolorosos', 'Os mistérios dolorosos'),
    list: [
      m('Agonia in horto', 'The Agony in the Garden', 'Die Todesangst am Ölberg', 'L’Agonie au jardin', 'La Oración en el huerto', 'A Agonia no horto'),
      m('Flagellatio', 'The Scourging at the Pillar', 'Die Geißelung', 'La Flagellation', 'La Flagelación', 'A Flagelação'),
      m('Coronatio spinis', 'The Crowning with Thorns', 'Die Dornenkrönung', 'Le Couronnement d’épines', 'La Coronación de espinas', 'A Coroação de espinhos'),
      m('Baiulatio Crucis', 'The Carrying of the Cross', 'Die Kreuztragung', 'Le Portement de la Croix', 'Jesús con la Cruz a cuestas', 'Jesus carrega a Cruz'),
      m('Crucifixio', 'The Crucifixion', 'Die Kreuzigung', 'La Crucifixion', 'La Crucifixión', 'A Crucifixão'),
    ],
  },
  glorious: {
    name: m('Mysteria gloriosa', 'The Glorious Mysteries', 'Die glorreichen Geheimnisse', 'Les mystères glorieux', 'Los misterios gloriosos', 'Os mistérios gloriosos'),
    list: [
      m('Resurrectio', 'The Resurrection', 'Die Auferstehung', 'La Résurrection', 'La Resurrección', 'A Ressurreição'),
      m('Ascensio', 'The Ascension', 'Die Himmelfahrt', 'L’Ascension', 'La Ascensión', 'A Ascensão'),
      m('Descensus Spiritus Sancti', 'The Descent of the Holy Ghost', 'Die Sendung des Heiligen Geistes', 'La Descente du Saint-Esprit', 'La Venida del Espíritu Santo', 'A Vinda do Espírito Santo'),
      m('Assumptio', 'The Assumption', 'Die Aufnahme Mariens in den Himmel', 'L’Assomption', 'La Asunción', 'A Assunção'),
      m('Coronatio Beatae Mariae Virginis', 'The Coronation of Our Lady', 'Die Krönung Mariens', 'Le Couronnement de la Vierge', 'La Coronación de la Virgen', 'A Coroação de Nossa Senhora'),
    ],
  },
};

/** The fruit asked for in each mystery: the traditional list (as in St Louis de Montfort's methods;
 * old manuals word them a little differently). */
const FR = (...rows) => rows.map((r) => m(...r));
export const FRUITS = {
  joyful: FR(
    ['Humilitas', 'Humility', 'Demut', 'L’humilité', 'La humildad', 'A humildade'],
    ['Caritas erga proximum', 'Love of neighbour', 'Nächstenliebe', 'La charité envers le prochain', 'La caridad con el prójimo', 'A caridade para com o próximo'],
    ['Paupertas spiritus', 'The spirit of poverty', 'Der Geist der Armut', 'L’esprit de pauvreté', 'El espíritu de pobreza', 'O espírito de pobreza'],
    ['Puritas cordis et corporis', 'Purity of heart and body', 'Reinheit des Herzens und des Leibes', 'La pureté du cœur et du corps', 'La pureza de corazón y de cuerpo', 'A pureza de coração e de corpo'],
    ['Vera conversio', 'True conversion', 'Wahre Bekehrung', 'La vraie conversion', 'La verdadera conversión', 'A verdadeira conversão']),
  sorrowful: FR(
    ['Contritio peccatorum', 'Contrition for sin', 'Reue über die Sünden', 'La contrition des péchés', 'La contrición de los pecados', 'A contrição dos pecados'],
    ['Mortificatio sensuum', 'Mortification of the senses', 'Abtötung der Sinne', 'La mortification des sens', 'La mortificación de los sentidos', 'A mortificação dos sentidos'],
    ['Contemptus mundi', 'Contempt of the world', 'Verachtung der Welt', 'Le mépris du monde', 'El desprecio del mundo', 'O desprezo do mundo'],
    ['Patientia in cruce ferenda', 'Patience in carrying our cross', 'Geduld im Kreuztragen', 'La patience dans les croix', 'La paciencia en las cruces', 'A paciência nas cruzes'],
    ['Conversio peccatorum et perseverantia finalis', 'The conversion of sinners and final perseverance', 'Die Bekehrung der Sünder und die Beharrlichkeit bis ans Ende', 'La conversion des pécheurs et la persévérance finale', 'La conversión de los pecadores y la perseverancia final', 'A conversão dos pecadores e a perseverança final']),
  glorious: FR(
    ['Fides', 'Faith', 'Glaube', 'La foi', 'La fe', 'A fé'],
    ['Spes et desiderium caeli', 'Hope and the desire of heaven', 'Hoffnung und Sehnsucht nach dem Himmel', 'L’espérance et le désir du ciel', 'La esperanza y el deseo del cielo', 'A esperança e o desejo do céu'],
    ['Dona Spiritus Sancti', 'The gifts of the Holy Ghost', 'Die Gaben des Heiligen Geistes', 'Les dons du Saint-Esprit', 'Los dones del Espíritu Santo', 'Os dons do Espírito Santo'],
    ['Devotio erga Beatam Mariam Virginem', 'Devotion to Our Lady', 'Die Andacht zur Gottesmutter', 'La dévotion à la Sainte Vierge', 'La devoción a la Santísima Virgen', 'A devoção à Santíssima Virgem'],
    ['Perseverantia in virtute usque ad mortem', 'Perseverance in virtue until death', 'Beharrlichkeit in der Tugend bis zum Tod', 'La persévérance dans la vertu jusqu’à la mort', 'La perseverancia en la virtud hasta la muerte', 'A perseverança na virtude até à morte']),
};

export const ROSARY_LABELS = {
  intro: m(
    'Rosarium dicitur meditando mysteria vitae Christi et Mariae. Tange «Sequens» (vel globulos) ut ab oratione ad orationem procedas.',
    'The Rosary is prayed while meditating on the mysteries of the life of Our Lord and Our Lady. Tap “Next” (or the beads) to go from prayer to prayer.',
    'Der Rosenkranz wird gebetet, während man die Geheimnisse aus dem Leben Jesu und Mariens betrachtet. Tippen Sie auf „Weiter“ (oder auf die Perlen), um von Gebet zu Gebet zu gehen.',
    'Le Rosaire se prie en méditant les mystères de la vie de Notre-Seigneur et de Notre-Dame. Touchez « Suivant » (ou les grains) pour passer d’une prière à l’autre.',
    'El Rosario se reza meditando los misterios de la vida de Nuestro Señor y de Nuestra Señora. Toque «Siguiente» (o las cuentas) para pasar de una oración a otra.',
    'O Rosário reza-se meditando os mistérios da vida de Nosso Senhor e de Nossa Senhora. Toque em «Seguinte» (ou nas contas) para passar de uma oração a outra.'),
  opening: MERCY_LABELS.opening,
  virtues: m('Pro augmento fidei, spei et caritatis', 'For an increase of faith, hope and charity', 'Um Vermehrung des Glaubens, der Hoffnung und der Liebe', 'Pour l’accroissement de la foi, de l’espérance et de la charité', 'Por el aumento de la fe, la esperanza y la caridad', 'Pelo aumento da fé, da esperança e da caridade'),
  mystery: m('Mysterium {n}', 'Mystery {n}', 'Geheimnis {n}', 'Mystère {n}', 'Misterio {n}', 'Mistério {n}'),
  closing: m('Conclusio', 'Closing', 'Abschluss', 'Conclusion', 'Conclusión', 'Conclusão'),
  end: MERCY_LABELS.end,
  fruit: m('Fructus mysterii', 'Fruit of the mystery', 'Frucht des Geheimnisses', 'Fruit du mystère', 'Fruto del misterio', 'Fruto do mistério'),
  gloria: m('Gloria Patri · O mi Iesu', 'Glory be · O my Jesus', 'Ehre sei dem Vater · O mein Jesus', 'Gloire au Père · Ô mon Jésus', 'Gloria · Oh Jesús mío', 'Glória · Ó meu Jesus'),
};

const SALVE_NAME = m('Salve Regina', 'Salve Regina', 'Salve Regina', 'Salve Regina', 'Salve Regina', 'Salve Regina');
const join = (a, b) => Object.fromEntries(Object.keys(a).map((l) => [l, `${a[l]}\n${b[l]}`]));

/** The traditional days: Joyful on Monday and Thursday, Sorrowful on Tuesday and Friday, Glorious
 * on Wednesday, Saturday and Sunday; but on the Sundays of Advent to Septuagesima the Joyful, and on
 * the Sundays of Septuagesima to Easter the Sorrowful. `season`: the wheel's season name. */
export function mysteriesFor(weekday, season = '') {
  if (weekday === 0) {
    if (/Advent|Christmas|Epiphany/.test(season)) return 'joyful';
    if (/Septuagesima|Lent|Passion|Holy Week/.test(season)) return 'sorrowful';
    return 'glorious';
  }
  return ['glorious', 'joyful', 'sorrowful', 'glorious', 'joyful', 'sorrowful', 'glorious'][weekday];
}

export function rosarySteps(set = 'joyful') {
  const L = ROSARY_LABELS;
  const S = MYSTERIES[set];
  const steps = [
    { name: NAMES.signum, text: SIGNUM, label: [L.opening], beads: ['cross'] },
    { name: NAMES.credo, text: CREDO, label: [L.opening], beads: [] },
    { name: NAMES.pater, text: PATER, label: [L.opening], beads: ['large'] },
    { name: NAMES.ave, text: AVE, label: [L.opening], beads: many('small', 3), count: 3, note: L.virtues },
    { name: NAMES.gloria, text: GLORIA, label: [L.opening], beads: [] },
  ];
  S.list.forEach((mystery, i) => {
    const n = i + 1;
    steps.push({ name: mystery, text: PATER, label: [L.mystery, { n }], beads: ['large'], decade: n, note: NAMES.pater, fruit: FRUITS[set][i], reading: `r${set[0]}${n}` });
    steps.push({ name: NAMES.ave, text: AVE, label: [L.mystery, { n }], beads: many('small', 10), count: 10, decade: n, note: mystery });
    steps.push({ name: L.gloria, text: join(GLORIA, O_MI_IESU), label: [L.mystery, { n }], beads: [], decade: n });
  });
  steps.push({ name: SALVE_NAME, text: SALVE_REGINA, label: [L.closing], beads: ['cross'], closing: true });
  steps.push({ name: NAMES.oremus, text: DEUS_CUIUS, label: [L.closing], beads: [], closing: true });
  steps.push({ name: NAMES.signum, text: SIGNUM, label: [L.end], beads: [], closing: true });
  return steps;
}

export const COMMON = { pater: [NAMES.pater, PATER], ave: [NAMES.ave, AVE], gloria: [NAMES.gloria, GLORIA], credo: [NAMES.credo, CREDO] };

/* ---------------- The Stations of the Cross ---------------- */

const SC = [
  [m('Iesus morti damnatur', 'Jesus is condemned to death', 'Jesus wird zum Tode verurteilt', 'Jésus est condamné à mort', 'Jesús es condenado a muerte', 'Jesus é condenado à morte'),
    m('Pilatus, timens populum, innocentem tradidit ut crucifigeretur.', 'Pilate, fearing the people, delivers the innocent One to be crucified.', 'Pilatus fürchtet das Volk und übergibt den Unschuldigen zur Kreuzigung.', 'Pilate, craignant le peuple, livre l’Innocent pour être crucifié.', 'Pilato, temiendo al pueblo, entrega al Inocente para ser crucificado.', 'Pilatos, temendo o povo, entrega o Inocente para ser crucificado.')],
  [m('Iesus crucem baiulat', 'Jesus carries his cross', 'Jesus nimmt das Kreuz auf seine Schultern', 'Jésus est chargé de sa croix', 'Jesús carga con la cruz', 'Jesus carrega a cruz'),
    m('Iesus crucem libenter suscipit pro peccatis nostris.', 'Jesus willingly takes up the cross for our sins.', 'Jesus nimmt das Kreuz bereitwillig auf sich für unsere Sünden.', 'Jésus accepte volontiers la croix pour nos péchés.', 'Jesús acepta de buen grado la cruz por nuestros pecados.', 'Jesus aceita de bom grado a cruz pelos nossos pecados.')],
  [m('Iesus primo cadit', 'Jesus falls the first time', 'Jesus fällt zum ersten Mal unter dem Kreuz', 'Jésus tombe pour la première fois', 'Jesús cae por primera vez', 'Jesus cai pela primeira vez'),
    m('Sub onere crucis Dominus cadit, et iterum surgit.', 'Under the weight of the cross the Lord falls, and rises again.', 'Unter der Last des Kreuzes fällt der Herr und steht wieder auf.', 'Sous le poids de la croix, le Seigneur tombe et se relève.', 'Bajo el peso de la cruz el Señor cae y se levanta de nuevo.', 'Sob o peso da cruz o Senhor cai e torna a levantar-se.')],
  [m('Iesus Matri suae occurrit', 'Jesus meets his Mother', 'Jesus begegnet seiner Mutter', 'Jésus rencontre sa Mère', 'Jesús encuentra a su Madre', 'Jesus encontra sua Mãe'),
    m('Mater dolorosa Filio suo in via occurrit.', 'The sorrowful Mother meets her Son on the way.', 'Die schmerzhafte Mutter begegnet ihrem Sohn auf dem Weg.', 'La Mère des douleurs rencontre son Fils sur le chemin.', 'La Madre dolorosa encuentra a su Hijo en el camino.', 'A Mãe dolorosa encontra o seu Filho no caminho.')],
  [m('Simon Cyrenaeus Iesum adiuvat', 'Simon of Cyrene helps Jesus to carry the cross', 'Simon von Cyrene hilft Jesus das Kreuz tragen', 'Simon de Cyrène aide Jésus à porter sa croix', 'El Cireneo ayuda a Jesús a llevar la cruz', 'Simão Cireneu ajuda Jesus a carregar a cruz'),
    m('Simon cogitur crucem tollere post Iesum.', 'Simon is compelled to carry the cross behind Jesus.', 'Simon wird gezwungen, das Kreuz hinter Jesus herzutragen.', 'Simon est contraint de porter la croix derrière Jésus.', 'Simón es obligado a llevar la cruz detrás de Jesús.', 'Simão é obrigado a levar a cruz atrás de Jesus.')],
  [m('Veronica faciem Iesu abstergit', 'Veronica wipes the face of Jesus', 'Veronika reicht Jesus das Schweißtuch', 'Véronique essuie la face de Jésus', 'La Verónica enjuga el rostro de Jesús', 'Verônica enxuga o rosto de Jesus'),
    m('Pia mulier faciem Domini linteo abstergit.', 'A devout woman wipes the face of the Lord with a cloth.', 'Eine fromme Frau trocknet mit einem Tuch das Antlitz des Herrn.', 'Une pieuse femme essuie avec un linge la face du Seigneur.', 'Una piadosa mujer enjuga con un lienzo el rostro del Señor.', 'Uma piedosa mulher enxuga com um pano o rosto do Senhor.')],
  [m('Iesus iterum cadit', 'Jesus falls the second time', 'Jesus fällt zum zweiten Mal unter dem Kreuz', 'Jésus tombe pour la deuxième fois', 'Jesús cae por segunda vez', 'Jesus cai pela segunda vez'),
    m('Iesus, viribus exhaustus, iterum cadit.', 'Jesus, his strength exhausted, falls again.', 'Jesus, von Kräften erschöpft, fällt abermals.', 'Jésus, à bout de forces, tombe de nouveau.', 'Jesús, agotadas sus fuerzas, cae de nuevo.', 'Jesus, sem forças, cai de novo.')],
  [m('Iesus mulieres Ierusalem consolatur', 'Jesus consoles the women of Jerusalem', 'Jesus begegnet den weinenden Frauen', 'Jésus console les filles de Jérusalem', 'Jesús consuela a las mujeres de Jerusalén', 'Jesus consola as mulheres de Jerusalém'),
    m('«Filiae Ierusalem, nolite flere super me, sed super vos ipsas flete.»', '“Daughters of Jerusalem, weep not over me, but weep for yourselves.”', '„Töchter Jerusalems, weint nicht über mich, weint über euch selbst.“', '« Filles de Jérusalem, ne pleurez pas sur moi, mais pleurez sur vous-mêmes. »', '«Hijas de Jerusalén, no lloréis por mí; llorad más bien por vosotras.»', '«Filhas de Jerusalém, não choreis por mim, chorai antes por vós mesmas.»')],
  [m('Iesus tertio cadit', 'Jesus falls the third time', 'Jesus fällt zum dritten Mal unter dem Kreuz', 'Jésus tombe pour la troisième fois', 'Jesús cae por tercera vez', 'Jesus cai pela terceira vez'),
    m('Prope Calvariae montem Iesus tertio cadit.', 'Near the hill of Calvary Jesus falls the third time.', 'Nahe dem Kalvarienberg fällt Jesus zum dritten Mal.', 'Près du Calvaire, Jésus tombe pour la troisième fois.', 'Cerca del Calvario Jesús cae por tercera vez.', 'Perto do Calvário Jesus cai pela terceira vez.')],
  [m('Iesus vestibus spoliatur', 'Jesus is stripped of his garments', 'Jesus wird seiner Kleider beraubt', 'Jésus est dépouillé de ses vêtements', 'Jesús es despojado de sus vestiduras', 'Jesus é despojado de suas vestes'),
    m('Milites vestimenta eius diviserunt, et super vestem eius miserunt sortem.', 'The soldiers divided his garments, and upon his vesture they cast lots.', 'Die Soldaten teilten seine Kleider und warfen das Los über sein Gewand.', 'Les soldats se partagèrent ses vêtements et tirèrent au sort sa tunique.', 'Los soldados se repartieron sus vestidos y echaron suertes sobre su túnica.', 'Os soldados repartiram as suas vestes e lançaram sortes sobre a sua túnica.')],
  [m('Iesus cruci affigitur', 'Jesus is nailed to the cross', 'Jesus wird an das Kreuz genagelt', 'Jésus est cloué sur la croix', 'Jesús es clavado en la cruz', 'Jesus é pregado na cruz'),
    m('«Pater, dimitte illis: non enim sciunt quid faciunt.»', '“Father, forgive them, for they know not what they do.”', '„Vater, vergib ihnen, denn sie wissen nicht, was sie tun.“', '« Père, pardonnez-leur, car ils ne savent ce qu’ils font. »', '«Padre, perdónalos, porque no saben lo que hacen.»', '«Pai, perdoai-lhes, porque não sabem o que fazem.»')],
  [m('Iesus in cruce moritur', 'Jesus dies on the cross', 'Jesus stirbt am Kreuz', 'Jésus meurt sur la croix', 'Jesús muere en la cruz', 'Jesus morre na cruz'),
    m('«Pater, in manus tuas commendo spiritum meum.» Et inclinato capite tradidit spiritum.', '“Father, into thy hands I commend my spirit.” And bowing his head, he gave up the ghost.', '„Vater, in deine Hände empfehle ich meinen Geist.“ Und er neigte das Haupt und gab den Geist auf.', '« Père, je remets mon esprit entre vos mains. » Et, inclinant la tête, il rendit l’esprit.', '«Padre, en tus manos encomiendo mi espíritu.» E inclinando la cabeza, entregó el espíritu.', '«Pai, em vossas mãos entrego o meu espírito.» E, inclinando a cabeça, entregou o espírito.')],
  [m('Iesus de cruce deponitur', 'Jesus is taken down from the cross', 'Jesus wird vom Kreuz abgenommen', 'Jésus est descendu de la croix', 'Jesús es bajado de la cruz', 'Jesus é descido da cruz'),
    m('Corpus Iesu de cruce depositum in sinu Matris collocatur.', 'The body of Jesus, taken down from the cross, is laid in the arms of his Mother.', 'Der Leib Jesu wird vom Kreuz abgenommen und in den Schoß seiner Mutter gelegt.', 'Le corps de Jésus, descendu de la croix, est déposé dans les bras de sa Mère.', 'El cuerpo de Jesús, bajado de la cruz, es puesto en los brazos de su Madre.', 'O corpo de Jesus, descido da cruz, é colocado nos braços de sua Mãe.')],
  [m('Iesus in sepulcro ponitur', 'Jesus is laid in the tomb', 'Jesus wird ins Grab gelegt', 'Jésus est mis au tombeau', 'Jesús es sepultado', 'Jesus é sepultado'),
    m('Ioseph et Nicodemus corpus Domini in sepulcro novo ponunt.', 'Joseph and Nicodemus lay the body of the Lord in a new tomb.', 'Josef und Nikodemus legen den Leib des Herrn in ein neues Grab.', 'Joseph et Nicodème déposent le corps du Seigneur dans un tombeau neuf.', 'José y Nicodemo ponen el cuerpo del Señor en un sepulcro nuevo.', 'José e Nicodemos depositam o corpo do Senhor num sepulcro novo.')],
];

const ADORAMUS = m(
  '℣. Adoramus te, Christe, et benedicimus tibi.\n℟. Quia per sanctam crucem tuam redemisti mundum.',
  '℣. We adore thee, O Christ, and we bless thee.\n℟. Because by thy holy cross thou hast redeemed the world.',
  '℣. Wir beten dich an, Herr Jesus Christus, und preisen dich.\n℟. Denn durch dein heiliges Kreuz hast du die Welt erlöst.',
  '℣. Nous vous adorons, ô Christ, et nous vous bénissons.\n℟. Parce que vous avez racheté le monde par votre sainte croix.',
  '℣. Te adoramos, oh Cristo, y te bendecimos.\n℟. Que por tu santa cruz redimiste al mundo.',
  '℣. Nós vos adoramos, Senhor Jesus Cristo, e vos bendizemos.\n℟. Porque pela vossa santa cruz remistes o mundo.');

const SC_AFTER = m(
  'Pater noster. Ave Maria. Gloria Patri.\n℣. Miserere nostri, Domine.\n℟. Miserere nostri.',
  'Our Father. Hail Mary. Glory be.\n℣. Have mercy on us, O Lord.\n℟. Have mercy on us.',
  'Vater unser. Gegrüßet seist du, Maria. Ehre sei dem Vater.\n℣. Erbarme dich unser, o Herr.\n℟. Erbarme dich unser.',
  'Notre Père. Je vous salue, Marie. Gloire au Père.\n℣. Ayez pitié de nous, Seigneur.\n℟. Ayez pitié de nous.',
  'Padre nuestro. Ave María. Gloria.\n℣. Ten piedad de nosotros, Señor.\n℟. Ten piedad de nosotros.',
  'Pai nosso. Ave Maria. Glória ao Pai.\n℣. Tende piedade de nós, Senhor.\n℟. Tende piedade de nós.');

export const STATIONS_OF_THE_CROSS = [
  { rubric: m(
    'Quattuordecim stationes Viae Crucis, Dominum sequentes a iudicio Pilati usque ad sepulcrum. In unaquaque statione Christus adoratur versiculo, breviter in silentio consideratur, deinde dicuntur Pater noster, Ave Maria et Gloria Patri.',
    'The fourteen Stations of the Cross, following Our Lord from the judgement of Pilate to the tomb. At each station, adore Christ with the versicle, consider the scene for a moment in silence, then pray an Our Father, a Hail Mary and a Glory be.',
    'Die vierzehn Stationen des Kreuzwegs, die dem Herrn vom Urteil des Pilatus bis zum Grab folgen. Bei jeder Station Christus mit dem Versikel anbeten, einen Augenblick in Stille betrachten, dann ein Vater unser, ein Gegrüßet seist du, Maria und ein Ehre sei dem Vater beten.',
    'Les quatorze stations du chemin de croix, suivant Notre-Seigneur du jugement de Pilate jusqu’au tombeau. À chaque station, adorer le Christ par le verset, méditer un moment en silence, puis dire un Notre Père, un Je vous salue Marie et un Gloire au Père.',
    'Las catorce estaciones del Vía Crucis, siguiendo a Nuestro Señor desde el juicio de Pilato hasta el sepulcro. En cada estación, adorar a Cristo con el versículo, meditar un momento en silencio y rezar un Padre nuestro, un Ave María y un Gloria.',
    'As catorze estações da Via-Sacra, seguindo Nosso Senhor desde o julgamento de Pilatos até o sepulcro. Em cada estação, adorar Cristo com o versículo, meditar um momento em silêncio e rezar um Pai-nosso, uma Ave-Maria e um Glória.') },
  { h: H.opening },
  { prayer: SIGNUM },
  ...SC.flatMap(([title, scene], n) => [
    { h: Object.fromEntries(Object.entries(title).map(([l, s]) => [l, `${['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV'][n]}. ${s}`])), station: true },
    { prayer: ADORAMUS },
    { prayer: scene },
    { prayer: SC_AFTER },
  ]),
  { h: H.closing },
  { rubric: m(
    'Pro intentione Summi Pontificis: Pater noster, Ave Maria, Gloria Patri.',
    'For the intentions of the Holy Father: an Our Father, a Hail Mary and a Glory be.',
    'Nach Meinung des Heiligen Vaters: ein Vater unser, ein Gegrüßet seist du, Maria und ein Ehre sei dem Vater.',
    'Aux intentions du Souverain Pontife : un Notre Père, un Je vous salue Marie et un Gloire au Père.',
    'Por las intenciones del Sumo Pontífice: un Padre nuestro, un Ave María y un Gloria.',
    'Nas intenções do Sumo Pontífice: um Pai-nosso, uma Ave-Maria e um Glória.') },
  { prayer: SIGNUM },
  { h: H.prayers },
  { prayers: ['pater', 'ave', 'gloria'] },
];

/* ---------------- The Breviary appendix (texts: web/js/devotions/appendix/, scripts/appendix.ts) ---------------- */

export const APPENDIX = [
  ['ante-officium', m('Ante Divinum Officium', 'Before the Divine Office', 'Vor dem Stundengebet', 'Avant l’Office divin', 'Antes del Oficio divino', 'Antes do Ofício divino')],
  ['post-officium', m('Post Divinum Officium', 'After the Divine Office', 'Nach dem Stundengebet', 'Après l’Office divin', 'Después del Oficio divino', 'Depois do Ofício divino')],
  ['praeparatio', m('Praeparatio ad Missam', 'Preparation for Mass', 'Vorbereitung auf die Messe', 'Préparation à la Messe', 'Preparación para la Misa', 'Preparação para a Missa')],
  ['gratiarum-actio', m('Gratiarum actio post Missam', 'Thanksgiving after Mass', 'Danksagung nach der Messe', 'Action de grâces après la Messe', 'Acción de gracias después de la Misa', 'Ação de graças depois da Missa')],
  ['poenitentiales', m('Septem Psalmi Poenitentiales', 'The Seven Penitential Psalms', 'Die sieben Bußpsalmen', 'Les sept Psaumes de la pénitence', 'Los siete Salmos penitenciales', 'Os sete Salmos penitenciais')],
  ['graduales', m('Psalmi Graduales', 'The Gradual Psalms', 'Die Stufenpsalmen', 'Les Psaumes graduels', 'Los Salmos graduales', 'Os Salmos graduais')],
  ['litaniae', m('Litaniæ Sanctorum', 'The Litany of the Saints', 'Allerheiligenlitanei', 'Litanie des Saints', 'Letanía de los Santos', 'Ladainha de Todos os Santos')],
  ['hymni', m('Veni Creator · Te Deum · Anima Christi', 'Veni Creator · Te Deum · Anima Christi', 'Veni Creator · Te Deum · Anima Christi', 'Veni Creator · Te Deum · Anima Christi', 'Veni Creator · Te Deum · Anima Christi', 'Veni Creator · Te Deum · Anima Christi')],
  ['antiphonae', m('Antiphonæ finales B. Mariæ Virginis', 'The Antiphons of Our Lady', 'Die Marianischen Antiphonen', 'Les Antiennes à la Vierge', 'Las Antífonas de la Virgen', 'As Antífonas de Nossa Senhora')],
  ['benedictio-mensae', m('Benedictio mensæ', 'Blessing at table', 'Tischsegen', 'Bénédicité et grâces', 'Bendición de la mesa', 'Bênção da mesa')],
  ['itinerarium', m('Itinerarium Clericorum', 'Prayers before a journey', 'Reisegebet', 'Prière avant un voyage', 'Oración antes de un viaje', 'Oração antes de uma viagem')],
  ['commendatio', m('Ordo Commendationis Animæ', 'Commendation of a departing soul', 'Empfehlung der Seele des Sterbenden', 'Recommandation de l’âme', 'Recomendación del alma', 'Encomendação da alma')],
];
