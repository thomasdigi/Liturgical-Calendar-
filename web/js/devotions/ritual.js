// Blessings from the Roman Ritual (menu → Blessings from the Ritual). The Latin is that of the
// Priest's Ritual of 1962 (from the Vatican typical edition of the Rituale Romanum); a few misprints of
// that printing are corrected (tyo → tuo, magnum → magnam, Esto elli → Esto ei, and the like). The
// English is this site's own translation; the psalms are Douay-Rheims. The instructions are written
// for this site from the Ritual's rubrics. A ✠ marks where the priest makes the sign of the cross.
// Blocks as in texts.js: { h }, { rubric }, { prayer } (a text is { la, en }).

const ADJ = {
  la: '℣. Adiutórium nostrum in nómine Dómini.\n℟. Qui fecit cælum et terram.',
  en: '℣. Our help is in the name of the Lord.\n℟. Who made heaven and earth.',
};
const DV = { la: '℣. Dóminus vobíscum.\n℟. Et cum spíritu tuo.', en: '℣. The Lord be with you.\n℟. And with your spirit.' };
const EXAUDI = {
  la: '℣. Dómine, exáudi oratiónem meam.\n℟. Et clamor meus ad te véniat.',
  en: '℣. O Lord, hear my prayer.\n℟. And let my cry come to You.',
};
const join = (...parts) => ({ la: parts.map((p) => p.la).join('\n'), en: parts.map((p) => p.en).join('\n') });
const START = { prayer: join(ADJ, DV) };
const KYRIE = {
  la: 'Kýrie, eléison. Christe, eléison. Kýrie, eléison.\nPater noster (secreto).\n℣. Et ne nos indúcas in tentatiónem.\n℟. Sed líbera nos a malo.',
  en: 'Lord, have mercy. Christ, have mercy. Lord, have mercy.\nOur Father (silently).\n℣. And lead us not into temptation.\n℟. But deliver us from evil.',
};
const sprinkle = (en) => ({ rubric: { en } });
const STOLE_DAY = { rubric: { en: 'Stole of the colour of the day.' } };

/** The list: [id, name, blocks]. */
export const RITUAL = [
  ['aqua', { la: 'Benedictio aquæ', en: 'Blessing of water (holy water)' }, [
    { rubric: { en: 'Usually done on Sunday before the principal Mass, and at other times when it is needed. Salt and clean water are made ready in the church or the sacristy; salt already exorcised and blessed may be kept for later blessings. Violet stole. (For blessings in general, the priest wears a surplice and a stole of the colour of the day, unless another colour is given, and stands bareheaded.)' } },
    { prayer: ADJ },
    { h: { la: 'Exorcismus salis', en: 'Exorcism of the salt' } },
    { prayer: {
      la: 'Exorcízo te, creatúra salis, per Deum ✠ vivum, per Deum ✠ verum, per Deum ✠ sanctum, per Deum, qui te per Eliséum Prophétam in aquam mitti iussit, ut sanarétur sterílitas aquæ: ut efficiáris sal exorcizátum in salútem credéntium; et sis ómnibus suméntibus te sánitas ánimæ et córporis; et effúgiat, atque discédat a loco, in quo aspérsum fúeris, omnis phantásia, et nequítia, vel versútia diabólicæ fraudis, omnísque spíritus immúndus, adiurátus per eum, qui ventúrus est iudicáre vivos et mórtuos, et sǽculum per ignem.\n℟. Amen.',
      en: 'I exorcise you, creature of salt, by ✠ the living God, by ✠ the true God, by ✠ the holy God, by the God who commanded you to be cast into the water by the prophet Eliseus, that its barrenness might be healed: that you may become salt exorcised for the salvation of believers; that you may be health of soul and body to all who take you; and that from the place where you are sprinkled every illusion and wickedness and cunning of the devil’s deceit may flee and depart, and every unclean spirit, adjured by Him who is to come to judge the living and the dead and the world by fire.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nImménsam cleméntiam tuam, omnípotens ætérne Deus, humíliter implorámus, ut hanc creatúram salis, quam in usum géneris humáni tribuísti, bene✠dícere tua pietáte dignéris: ut sit ómnibus suméntibus salus mentis et córporis; et quidquid ex eo tactum vel respérsum fúerit, cáreat omni immundítia, omníque impugnatióne spiritális nequítiæ. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nWe humbly implore Your boundless mercy, almighty, eternal God, that in Your goodness You would deign to bl✠ess this creature of salt, which You have given for the use of mankind: that it may be health of mind and body to all who take it; and that whatever it touches or is sprinkled with may be free from all uncleanness and from every assault of spiritual wickedness. Through Christ our Lord.\n℟. Amen.',
    } },
    { h: { la: 'Exorcismus aquæ', en: 'Exorcism of the water' } },
    { prayer: {
      la: 'Exorcízo te, creatúra aquæ, in nómine Dei ✠ Patris omnipoténtis, et in nómine Iesu ✠ Christi Fílii eius Dómini nostri, et in virtúte Spíritus ✠ Sancti: ut fias aqua exorcizáta ad effugándam omnem potestátem inimíci, et ipsum inimícum eradicáre et explantáre váleas cum ángelis suis apostáticis, per virtútem eiúsdem Dómini nostri Iesu Christi: qui ventúrus est iudicáre vivos et mórtuos, et sǽculum per ignem.\n℟. Amen.',
      en: 'I exorcise you, creature of water, in the name of God ✠ the Father almighty, and in the name of Jesus ✠ Christ His Son, our Lord, and in the power of the Holy ✠ Ghost: that you may become water exorcised to put to flight all the power of the enemy, and that you may be able to root out and cast out the enemy himself with his apostate angels, by the power of the same Jesus Christ our Lord, who is to come to judge the living and the dead and the world by fire.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDeus, qui ad salútem humáni géneris, máxima quæque sacraménta in aquárum substántia condidísti: adésto propítius invocatiónibus nostris, et eleménto huic multímodis purificatiónibus præparáto, virtútem tuæ benedictiónis infúnde: ut creatúra tua, mystériis tuis sérviens, ad abigéndos dǽmones, morbósque pelléndos, divínæ grátiæ sumat efféctum; ut quidquid in domibus, vel in locis fidélium, hæc unda respérserit, cáreat omni immundítia, liberétur a noxa: non illic resídeat spíritus péstilens, non aura corrúmpens: discédant omnes insídiæ laténtis inimíci; et si quid est, quod aut incolumitáti habitántium ínvidet, aut quiéti, aspersióne huius aquæ effúgiat: ut salúbritas, per invocatiónem sancti tui nóminis expetíta, ab ómnibus sit impugnatiónibus defénsa. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, who for the salvation of mankind have founded the greatest of Your sacraments upon the substance of water: graciously hear our prayers, and pour the power of Your blessing into this element, made ready by many purifications: that this creature of Yours, serving Your mysteries, may receive the effect of divine grace to drive out devils and to put sickness to flight; that whatever this water sprinkles in the houses or places of the faithful may be free from all uncleanness and delivered from harm. Let no pestilent spirit, no corrupting air remain there; let every snare of the hidden enemy depart; and if there is anything that threatens the safety or the peace of those who live there, let it flee at the sprinkling of this water: that the health they seek by calling on Your holy name may be defended from every attack. Through Christ our Lord.\n℟. Amen.',
    } },
    { rubric: { en: 'He puts the salt into the water in the form of a cross, saying:' } },
    { prayer: {
      la: 'Commíxtio salis et aquæ páriter fiat, in nómine Patris, et Fílii, ✠ et Spíritus Sancti.\n℟. Amen.',
      en: 'May salt and water be mixed together, in the name of the Father, and of the Son, ✠ and of the Holy Ghost.\n℟. Amen.',
    } },
    { prayer: DV },
    { prayer: {
      la: 'Orémus.\nDeus, invíctæ virtútis auctor, et insuperábilis impérii Rex, ac semper magníficus triumphátor: qui advérsæ dominatiónis vires réprimis: qui inimíci rugiéntis sævítiam súperas: qui hostíles nequítias poténter expúgnas; te, Dómine, treméntes et súpplices deprecámur, ac pétimus: ut hanc creatúram salis et aquæ dignánter aspícias, benígnus illústres, pietátis tuæ rore sanctífices; ut, ubicúmque fúerit aspérsa, per invocatiónem sancti nóminis tui, omnis infestátio immúndi spíritus abigátur: terrórque venenósi serpéntis procul pellátur: et præséntia Sancti Spíritus nobis, misericórdiam tuam poscéntibus, ubíque adésse dignétur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, author of unconquered might, King of an empire that cannot be overthrown, and ever glorious in triumph: who hold back the forces of hostile dominion, who overcome the fury of the roaring enemy, who mightily defeat the wickedness of the foe: trembling and humble we beseech You, O Lord, and ask that You would look with favour on this creature of salt and water, kindly make it shine, and sanctify it with the dew of Your goodness: that wherever it is sprinkled, through the calling on Your holy name, every attack of the unclean spirit may be driven away, the fear of the venomous serpent be cast far off, and the presence of the Holy Ghost be with us everywhere, as we ask for Your mercy. Through Christ our Lord.\n℟. Amen.',
    } },
  ]],

  ['omnia', { la: 'Benedictio ad omnia', en: 'Blessing for all things' }, [
    { rubric: { en: 'Any priest may use this form for things that have no blessing of their own in the Roman Ritual. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nDeus, cuius verbo sanctificántur ómnia, benedictiónem ✠ tuam effúnde super creatúram istam (creatúras istas): et præsta, ut, quisquis ea (eis) secúndum legem et voluntátem tuam cum gratiárum actióne usus fúerit, per invocatiónem sanctíssimi nóminis tui, córporis sanitátem et ánimæ tutélam, te auctóre, percípiat. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, by whose word all things are made holy, pour out Your ✠ blessing on this creature (these creatures); and grant that whoever uses it (them) with thanksgiving, according to Your law and will, may by calling on Your most holy name receive, by Your gift, health of body and protection of soul. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it (them) with holy water.'),
  ]],

  ['domus', { la: 'Benedictio domorum', en: 'Blessing of houses' }, [
    { h: { la: 'Tempore paschali', en: 'In Eastertide' } },
    { rubric: { en: 'The parish priest, or another priest with his leave, in surplice and white stole, visits the houses of the parish with a server carrying Easter water (taken from the font when it was blessed, before the holy oils were poured in), and sprinkles them. Entering the house, he says:' } },
    { prayer: { la: '℣. Pax huic dómui.\n℟. Et ómnibus habitántibus in ea.', en: '℣. Peace be to this house.\n℟. And to all who live in it.' } },
    { rubric: { en: 'Sprinkling the chief rooms of the house and those who live there, he says:' } },
    { prayer: {
      la: 'Ant. Vidi aquam egrediéntem de templo, a látere dextro, allelúia: et omnes, ad quos pervénit aqua ista, salvi facti sunt, et dicent: allelúia, allelúia.\nPs. 117, 1. Confitémini Dómino, quóniam bonus: quóniam in sǽculum misericórdia eius.\n℣. Glória Patri.',
      en: 'Ant. I saw water flowing out of the temple, from the right side, alleluia: and all to whom that water came were saved, and they shall say: alleluia, alleluia.\nPs. 117:1. Give praise to the Lord, for he is good: for his mercy endureth for ever.\n℣. Glory be to the Father.',
    } },
    { rubric: { en: 'The antiphon Vidi aquam is said again. Then:' } },
    { prayer: join(
      { la: '℣. Osténde nobis, Dómine, misericórdiam tuam, allelúia.\n℟. Et salutáre tuum da nobis, allelúia.', en: '℣. Show us, O Lord, Your mercy, alleluia.\n℟. And grant us Your salvation, alleluia.' },
      EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nExáudi nos, Dómine, sancte Pater, omnípotens ætérne Deus: et sicut domos Hebræórum in éxitu de Ægýpto, agni sánguine linítas (quod pascha nostrum, in quo immolátus est Christus, figurábat), ab Angelo percutiénte custodísti; ita míttere dignéris sanctum Angelum tuum de cælis, qui custódiat, fóveat, prótegat, vísitet, atque deféndat omnes habitántes in hoc habitáculo. Per eúndem Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nHear us, O Lord, holy Father, almighty, eternal God: and as at their going out of Egypt You guarded from the destroying Angel the houses of the Hebrews marked with the blood of the lamb (which foreshadowed our Pasch, in which Christ was sacrificed), so deign to send Your holy Angel from heaven to guard, cherish, protect, visit and defend all who live in this dwelling. Through the same Christ our Lord.\n℟. Amen.',
    } },
    { h: { la: 'Extra tempus paschale', en: 'Outside Eastertide' } },
    { rubric: { en: 'Stole of the colour of the day. Entering the house, he says:' } },
    { prayer: { la: '℣. Pax huic dómui.\n℟. Et ómnibus habitántibus in ea.', en: '℣. Peace be to this house.\n℟. And to all who live in it.' } },
    { rubric: { en: 'Sprinkling the chief rooms of the house (or houses) with holy water, he says:' } },
    { prayer: {
      la: 'Ant. Aspérges me, Dómine, hyssópo, et mundábor: lavábis me, et super nivem dealbábor.\nPs. Miserére mei, Deus, secúndum magnam misericórdiam tuam.\n℣. Glória Patri.',
      en: 'Ant. Thou shalt sprinkle me with hyssop, O Lord, and I shall be cleansed: thou shalt wash me, and I shall be made whiter than snow.\nPs. Have mercy on me, O God, according to thy great mercy.\n℣. Glory be to the Father.',
    } },
    { rubric: { en: 'The antiphon Asperges me is said again. Then:' } },
    { prayer: join(EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nExáudi nos, Dómine sancte, Pater omnípotens, ætérne Deus: et míttere dignéris sanctum Angelum tuum de cælis, qui custódiat, fóveat, prótegat, vísitet, atque deféndat omnes habitántes in hoc habitáculo. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nHear us, O holy Lord, Father almighty, eternal God: and deign to send Your holy Angel from heaven to guard, cherish, protect, visit and defend all who live in this dwelling. Through Christ our Lord.\n℟. Amen.',
    } },
  ]],

  ['locus', { la: 'Benedictio loci vel domus', en: 'Blessing of any place or house' }, [
    STOLE_DAY,
    START,
    { prayer: {
      la: 'Orémus.\nBénedic, Dómine, Deus omnípotens, locum istum (vel domum istam): ut sit in eo (ea) sánitas, cástitas, victória, virtus, humílitas, bónitas, et mansuetúdo, plenitúdo legis, et gratiárum áctio Deo Patri, et Fílio, et Spirítui Sancto; et hæc benedíctio máneat super hunc locum (vel super hanc domum) et super habitántes in eo (ea), nunc et in ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nBless, O Lord God almighty, this place (or this house): that in it there may be health, chastity, victory, strength, humility, goodness and meekness, the fullness of the law, and thanksgiving to God the Father, and the Son, and the Holy Ghost; and may this blessing remain on this place (or this house) and on those who live in it, now and for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the place (or house) with holy water.'),
  ]],

  ['domus-nova', { la: 'Benedictio novæ domus', en: 'Blessing of a new house' }, [
    STOLE_DAY,
    START,
    { prayer: {
      la: 'Orémus.\nTe Deum Patrem omnipoténtem supplíciter exorámus pro hac domo, et habitatóribus eius, ac rebus: ut eam bene✠dícere, et sanctificáre, ac bonis ómnibus ampliáre dignéris: tríbue eis, Dómine, de rore cæli abundántiam, et de pinguédine terræ vitæ substántiam, et desidéria voti eórum ad efféctum tuæ miseratiónis perdúcas. Ad intróitum ergo nostrum bene✠dícere, et sancti✠ficáre dignéris hanc domum, sicut benedícere dignátus es domum Abraham, Isaac, et Iacob: et intra paríetes domus istíus Angeli tuæ lucis inhábitent, eámque, et eius habitatóres custódiant. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nWe humbly entreat You, God the Father almighty, for this house, for those who live in it, and for their goods: that You would deign to bl✠ess and sanctify it, and to increase it with all good things. Grant them, O Lord, plenty from the dew of heaven and the substance of life from the fatness of the earth, and in Your mercy bring the desires of their prayers to fulfilment. At our coming in, then, deign to bl✠ess and sanc✠tify this house, as You deigned to bless the house of Abraham, Isaac and Jacob; and within the walls of this house may the Angels of Your light dwell, and guard it and those who live in it. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the house with holy water.'),
  ]],

  ['schola', { la: 'Benedictio novæ scholæ', en: 'Blessing of a new school' }, [
    { rubric: { en: 'Stole of the colour of the day. Entering the school, he sprinkles the rooms with holy water and says:' } },
    { prayer: join({ la: '℣. Pax huic dómui.\n℟. Et ómnibus habitántibus in ea.', en: '℣. Peace be to this house.\n℟. And to all who live in it.' }, ADJ, DV) },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, qui Apóstolis tuis præcepísti, ut, in quamcúmque domum intrárent, pacem illi adprecaréntur, sanctífica, quǽsumus, per ministérium nostrum hanc domum púeris (vel puéllis) educándis destinátam; effúnde super eam tuæ benedictiónis et pacis abundántiam, fiat eis salus, sicut dómui Zachæi, te intránte, facta est; manda Angelis tuis, ut eam custódiant, et ab ea omnem inimíci repéllant potestátem; reple docéntes in ea spíritu sciéntiæ, sapiéntiæ et timóris tui; discéntes cælésti grátia fove, ut, quæ salutáriter edocéntur, intelléctu cápiant, corde retíneant, ópere exsequántur; atque omnes habitatóres eius virtútum ómnium opéribus tibi pláceant, ut in ætérnam domum in cælis aliquándo récipi mereántur. Per te, Iesu Christe, Salvátor mundi, qui vivis et regnas Deus in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, who commanded Your Apostles to wish peace on whatever house they entered: sanctify, we beseech You, through our ministry, this house set apart for the teaching of boys (or girls). Pour on it the abundance of Your blessing and peace; may salvation come to them, as it came to the house of Zacchaeus when You entered; command Your Angels to guard it and to drive from it all the power of the enemy. Fill those who teach here with the spirit of knowledge, of wisdom and of Your fear; sustain with heavenly grace those who learn here, that what they are taught for their salvation they may grasp with the mind, keep in the heart and carry out in deed; and may all who live here please You by works of every virtue, so that one day they may be worthy to be received into the eternal house in heaven. Through You, Jesus Christ, Saviour of the world, who live and reign, God, for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'A more solemn blessing of a school is in the Roman Ritual (Tit. IX, ch. VI, n. 7).' } },
  ]],

  ['bibliotheca', { la: 'Benedictio bibliothecæ', en: 'Blessing of a library' }, [
    START,
    { prayer: {
      la: 'Orémus.\nDeus, scientiárum Dóminus, benedictiónem tuam super hanc bibliothécam benígnus infúnde; ut ipsa ab incéndiis aliísque perículis tuta consístat, et in dies congruénter augeátur, et omnes qui vel offícii vel studiórum ratióne huc convéniunt, in divinárum humanarúmque rerum sciéntia tuíque páriter dilectióne profíciant. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, Lord of all knowledge, kindly pour Your blessing on this library; that it may be kept safe from fire and other dangers, and grow day by day as is fitting; and that all who come here, whether for their work or for study, may advance in the knowledge of things divine and human, and in the love of You as well. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the library with holy water.'),
  ]],

  ['oratorium', { la: 'Benedictio oratorii privati', en: 'Blessing of a private chapel' }, [
    STOLE_DAY,
    START,
    { prayer: {
      la: 'Orémus.\nDeus, qui loca nómini tuo dicánda sanctíficas, effúnde super hanc oratiónis domum grátiam tuam: ut ab ómnibus hic nomen tuum invocántibus auxílium tuæ misericórdiæ sentiátur. Per Dóminum.\n℟. Amen.',
      en: 'Let us pray.\nO God, who sanctify the places to be dedicated to Your name, pour Your grace on this house of prayer: that all who call on Your name here may feel the help of Your mercy. Through our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the chapel with holy water.'),
  ]],

  ['cibus', { la: 'Benedictio cuiuscumque cibi', en: 'Blessing of any kind of food' }, [
    { rubric: { en: 'Stole of the colour of the day. At N. the food is named.' } },
    START,
    { prayer: {
      la: 'Orémus.\nBénedic, Dómine, creatúram istam N., ut sit remédium salutáre géneri humáno: et præsta per invocatiónem sancti nóminis tui; ut, quicúmque ex ea súmpserint, córporis sanitátem et ánimæ tutélam percípiant. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nBless, O Lord, this creature N., that it may be a saving help to mankind; and grant, through the calling on Your holy name, that all who eat of it may receive health of body and protection of soul. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it with holy water.'),
  ]],

  ['candelae', { la: 'Benedictio candelarum', en: 'Blessing of candles' }, [
    { rubric: { en: 'Outside 2 February, candles are blessed with this form. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, Fili Dei vivi, bénedic candélas istas supplicatiónibus nostris: infúnde eis, Dómine, per virtútem sanctæ Crucis, benedictiónem cæléstem, qui eas ad repelléndas ténebras humáno géneri tribuísti; talémque benedictiónem signáculo sanctæ Crucis accípiant, ut quibuscúmque locis accénsæ, sive pósitæ fúerint, discédant príncipes tenebrárum, et contremíscant, et fúgiant pávidi cum ómnibus minístris suis ab habitatiónibus illis, nec præsúmant ámplius inquietáre, aut molestáre serviéntes tibi omnipoténti Deo: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, Son of the living God, bless these candles at our prayer: pour into them, O Lord, by the power of the holy Cross, a heavenly blessing, You who gave them to mankind to drive away the darkness; and let them receive such a blessing by the sign of the holy Cross, that in whatever places they are lit or set, the princes of darkness may depart and tremble, and flee in fear with all their servants from those dwellings, and no longer dare to disturb or trouble those who serve You, almighty God: who live and reign for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the candles with holy water.'),
  ]],

  ['blasius', { la: 'Benedictio candelarum et gutturis in festo S. Blasii', en: 'Blessing of candles and of throats (St Blaise)' }, [
    { rubric: { en: 'On the feast of St Blaise, Bishop and Martyr (3 February); it may be given at any time or place. Red stole, or, after Mass, the stole worn at Mass.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens et mitíssime Deus, qui ómnium mundi rerum diversitátes solo verbo creásti, et ad hóminum reformatiónem illud idem Verbum, per quod facta sunt ómnia, incarnári voluísti: qui magnus es et imménsus, terríbilis atque laudábilis, ac fáciens mirabília: pro cuius fídei confessióne gloriósus Martyr et Póntifex Blásius, diversórum tormentórum génera non pavéscens, martýrii palmam felíciter est adéptus: quique eídem, inter céteras grátias, hanc prærogatívam contulísti, ut quoscúmque gútturis morbos tua virtúte curáret; maiestátem tuam supplíciter exorámus, ut non inspéctu reátus nostri, sed eius placátus méritis et précibus, hanc ceræ creatúram bene✠dícere ac sancti✠ficáre tua venerábili pietáte dignéris, tuam grátiam infundéndo; ut omnes, quorum colla per eam ex bona fide tacta fúerint, a quocúmque gútturis morbo, ipsíus passiónis méritis, liberéntur, et in Ecclésia sancta tua sani et hílares tibi gratiárum réferant actiónes, laudéntque nomen tuum gloriósum, quod est benedíctum in sǽcula sæculórum. Per Dóminum nostrum Iesum Christum Fílium tuum: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty and most gentle God, who by Your word alone created all the variety of things in the world, and willed that the same Word, by whom all things were made, should take flesh for the remaking of man: who are great and boundless, awesome and worthy of praise, and work wonders: for the confession of whose faith the glorious Martyr and Bishop Blaise, not fearing torments of every kind, happily won the palm of martyrdom; and to whom, among other graces, You gave this privilege, that by Your power he should cure every disease of the throat: we humbly beseech Your majesty that, not looking on our guilt but appeased by his merits and prayers, You would deign in Your adorable goodness to bl✠ess and sanc✠tify this creature of wax, pouring in Your grace; that all whose necks are touched by it in good faith may be delivered from every disease of the throat by the merits of his passion, and, healthy and glad in Your holy Church, may give You thanks and praise Your glorious name, which is blessed for ever and ever. Through our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles the candles with holy water. Then the faithful kneel before the altar, and he holds two candles, crossed, under the chin of each, close to the throat (the candles need not be lit), saying:' } },
    { prayer: {
      la: 'Per intercessiónem sancti Blásii, Epíscopi et Mártyris, líberet te Deus a malo gútturis, et a quólibet álio malo. In nómine Patris, et Fílii, ✠ et Spíritus Sancti.\n℟. Amen.',
      en: 'Through the intercession of Saint Blaise, Bishop and Martyr, may God deliver you from evil of the throat and from every other evil. In the name of the Father, and of the Son, ✠ and of the Holy Ghost.\n℟. Amen.',
    } },
  ]],

  ['rosaria', { la: 'Benedictio rosariorum (forma brevis)', en: 'Blessing of rosaries (short form)' }, [
    { rubric: { en: 'Proper to the Order of Preachers. White stole; with this short form, the stole and holy water are not required.' } },
    { prayer: {
      la: 'Ad laudem et glóriam Deíparæ Vírginis Maríæ, in memóriam mysteriórum vitæ, mortis et resurrectiónis eiúsdem Dómini nostri Iesu Christi, benedicátur et sanctificétur hæc sacratíssimi Rosárii coróna: in nómine Patris, et Fílii, ✠ et Spíritus Sancti.\n℟. Amen.',
      en: 'To the praise and glory of the Virgin Mary, Mother of God, in memory of the mysteries of the life, death and resurrection of our Lord Jesus Christ, may this crown of the most holy Rosary be blessed and sanctified: in the name of the Father, and of the Son, ✠ and of the Holy Ghost.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the rosaries with holy water.'),
  ]],

  ['crux', { la: 'Benedictio sollemnis crucis', en: 'Solemn blessing of a cross or crucifix' }, [
    { rubric: { en: 'Crosses set up for public veneration should be blessed with this solemn form, which is reserved to the Ordinary; he may give the faculty to any priest. Privately, any priest may give it without his leave. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nRogámus te, Dómine sancte, Pater omnípotens, ætérne Deus: ut dignéris benedícere hoc signum Crucis, ut sit remédium salutáre géneri humáno; sit solíditas fídei, proféctus bonórum óperum, redémptio animárum; sit solámen, et protéctio, ac tutéla contra sæva iácula inimicórum. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nWe ask You, O holy Lord, Father almighty, eternal God, to deign to bless this sign of the Cross, that it may be a saving remedy for mankind; may it be the firmness of faith, the growth of good works, the redemption of souls; may it be a comfort, a protection and a shield against the cruel darts of the enemy. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nBénedic, Dómine Iesu Christe, hanc Crucem, per quam eripuísti mundum a potestáte dǽmonum, et superásti passióne tua suggestórem peccáti, qui gaudébat in prævaricatióne primi hóminis per ligni vétiti sumptiónem.',
      en: 'Let us pray.\nBless, Lord Jesus Christ, this Cross, by which You rescued the world from the power of the demons, and by Your passion overcame the tempter to sin, who rejoiced in the fall of the first man through his eating of the forbidden tree.',
    } },
    { rubric: { en: 'Here he sprinkles the cross with holy water.' } },
    { prayer: {
      la: 'Sanctificétur hoc signum Crucis in nómine Patris, et Fílii, et Spíritus ✠ Sancti; ut orántes, inclinantésque se propter Dóminum ante istam Crucem, invéniant córporis et ánimæ sanitátem. Per eúndem Christum Dóminum nostrum.\n℟. Amen.',
      en: 'May this sign of the Cross be sanctified in the name of the Father, and of the Son, and of the Holy ✠ Ghost; that those who pray and bow before this Cross for the Lord’s sake may find health of body and soul. Through the same Christ our Lord.\n℟. Amen.',
    } },
    { rubric: { en: 'Then he genuflects before the cross, venerates it and kisses it devoutly; those present may do the same.' } },
  ]],

  ['imagines', { la: 'Benedictio sollemnis imaginum', en: 'Solemn blessing of images or statues' }, [
    { rubric: { en: 'Of our Lord Jesus Christ, of the Blessed Virgin Mary, or of the Saints. Images set up for public veneration should be blessed with this solemn form, which is reserved to the Ordinary; he may give the faculty to any priest. Privately, any priest may give it without his leave. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, qui Sanctórum tuórum imágines (sive effígies) sculpi, aut pingi non réprobas, ut quóties illas óculis córporis intuémur, tóties eórum actus et sanctitátem ad imitándum memóriæ óculis meditémur: hanc, quǽsumus, imáginem (seu sculptúram) in honórem et memóriam unigéniti Fílii tui Dómini nostri Iesu Christi (vel beatíssimæ Vírginis Maríæ, matris Dómini nostri Iesu Christi, vel beáti N. Apóstoli tui, vel Mártyris, vel Pontíficis, vel Confessóris, vel beátæ N. Vírginis, vel Mártyris) adaptátam bene✠dícere, et sanctificáre dignéris: et præsta; ut quicúmque coram illa unigénitum Fílium tuum (vel beatíssimam Vírginem, vel gloriósum Apóstolum, vel Mártyrem, vel Pontíficem, vel Confessórem, vel gloriósam Vírginem, vel Mártyrem) supplíciter cólere et honoráre studúerit, illíus méritis et obténtu a te grátiam in præsénti, et ætérnam glóriam obtíneat in futúrum. Per (eúndem) Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, who do not forbid the carving or painting of images (or likenesses) of Your Saints, so that as often as we look at them with the eyes of the body, we may ponder with the eyes of memory their deeds and holiness, to follow them: deign, we beseech You, to bl✠ess and sanctify this image (or statue), made in honour and memory of Your only-begotten Son, our Lord Jesus Christ (or of the most blessed Virgin Mary, Mother of our Lord Jesus Christ, or of blessed N., Your Apostle, or Martyr, or Bishop, or Confessor, or of blessed N., Virgin, or Martyr); and grant that whoever humbly strives to worship and honour before it Your only-begotten Son (or the most blessed Virgin, or the glorious Apostle, or Martyr, or Bishop, or Confessor, or the glorious Virgin, or Martyr) may by his (her) merits and prayers obtain from You grace in this life and eternal glory in the life to come. Through (the same) Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it (them) with holy water.'),
  ]],

  ['currus', { la: 'Benedictio currus seu autocineti', en: 'Blessing of a car' }, [
    STOLE_DAY,
    START,
    { prayer: {
      la: 'Orémus.\nPropitiáre, Dómine Deus, supplicatiónibus nostris, et bénedic currum istum déxtera tua sancta: adiúnge ad ipsum sanctos Angelos tuos, ut omnes, qui in eo vehéntur, líberent et custódiant semper a perículis univérsis: et quemádmodum viro Æthíopi super currum suum sedénti et sacra elóquia legénti, per Levítam tuum Philíppum fidem et grátiam contulísti; ita fámulis tuis viam salútis osténde, qui tua grátia adiúti bonísque opéribus iúgiter inténti, post omnes viæ et vitæ huius varietátes, ætérna gáudia cónsequi mereántur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nBe favourable, O Lord God, to our prayers, and bless this car with Your holy right hand: join to it Your holy Angels, to deliver and guard always from every danger all who ride in it; and as through Your deacon Philip You gave faith and grace to the man of Ethiopia, seated in his chariot and reading the holy word, so show the way of salvation to Your servants, that, helped by Your grace and always intent on good works, they may be worthy, after all the changes of the road and of this life, to reach eternal joys. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the car with holy water.'),
  ]],

  ['aeroplanum', { la: 'Benedictio machinæ itineri aereo deputatæ', en: 'Blessing of an aeroplane' }, [
    STOLE_DAY,
    { prayer: join(ADJ,
      { la: '℣. Bénedic, ánima mea, Dómino.\n℟. Dómine, Deus meus, magnificátus es veheménter.\n℣. Qui ponis nubem ascénsum tuum.\n℟. Qui ámbulas super pennas ventórum.', en: '℣. Bless the Lord, O my soul.\n℟. O Lord my God, thou art exceedingly great.\n℣. Who makest the clouds thy chariot.\n℟. Who walkest upon the wings of the winds.' },
      EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDeus, qui ómnia propter temetípsum operátus es, cuncta mundi huius eleménta in usum humáni géneris destinásti: bénedic, quǽsumus, hanc máchinam (has máchinas) itíneri ǽreo deputátam (-as); ut ad laudem et glóriam nóminis tui látius propagándam, et ad res humánas prómptius expediéndas, damno quovis et perículo remóto, desérviat (-ant), et in ómnium fidélium, eándem máchinam (eásdem máchinas) adhibéntium, ánimis cæléstia fóveat (-ant) desidéria. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, who made all things for Yourself, and appointed all the elements of this world for the use of mankind: bless, we beseech You, this machine (these machines) intended for travel by air; that it may serve to spread more widely the praise and glory of Your name, and to carry on human affairs more quickly, with all harm and danger kept away; and that it may foster heavenly desires in the souls of all the faithful who use it. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDeus, qui beátæ Maríæ Vírginis domum per Incarnáti Verbi mystérium misericórditer consecrásti, eámque in sinu Ecclésiæ tuæ mirabíliter collocásti: effúnde, quǽsumus, benedictiónem tuam super hanc máchinam (has máchinas); ut, qui per eam (eas) itíneri ǽreo sub tutéla eiúsdem beátæ Vírginis se commíserint, eo quo tendunt próspere pervéniant, et incólumes ad própria revertántur. Per eúndem Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, who in Your mercy consecrated the house of the Blessed Virgin Mary by the mystery of the Word made flesh, and wonderfully placed it in the bosom of Your Church: pour out, we beseech You, Your blessing on this machine (these machines); that those who entrust themselves to it for a journey by air, under the protection of the same Blessed Virgin, may happily reach the place they are going to, and return home safe. Through the same Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDeus, in te sperántium salus, fámulis tuis iter ǽreum peragéntibus ac tuam opem invocántibus, Angelum bonum de cælis cómitem benígnus adiúnge: ut ab eo custodiántur in ómnibus viis, et ad propósitam sibi metam felíciter deducántur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, the salvation of those who hope in You, kindly give a good Angel from heaven as companion to Your servants who travel by air and call on Your help: that they may be guarded by him in all their ways, and be led happily to the end they have set before them. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it (them) with holy water.'),
  ]],

  ['infans', { la: 'Benedictio infantis', en: 'Blessing of a child' }, [
    { rubric: { en: 'Also called the dedication of a child. White stole.' } },
    { prayer: join(ADJ,
      { la: '℣. Deus noster miserétur.\n℟. Custódiens párvulos Dóminus.', en: '℣. Our God sheweth mercy.\n℟. The Lord is the keeper of little ones.' },
      EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, Fili Dei vivi, qui, ante ómnia sǽcula génitus, in témpore tamen infans esse voluísti, et huius ætátis díligis innocéntiam; qui párvulos tibi oblátos amánter compléxus es, iísque benedixísti: infántem istum (infántes istos) prǽveni in benedictiónibus dulcédinis, et præsta, ne malítia mutet intelléctum eius (eórum): eíque (eísque) concéde, ut profíciens (proficiéntes) ætáte, sapiéntia et grátia, tibi semper placére váleat (váleant): Qui vivis et regnas cum Deo Patre in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, Son of the living God, begotten before all ages, who yet willed to be an infant in time, and who love the innocence of this age; who lovingly embraced the little ones brought to You, and blessed them: go before this child (these children) with blessings of sweetness, and grant that malice may not change his (their) understanding; and grant him (them), growing in age, wisdom and grace, always to be pleasing to You: who live and reign with God the Father in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles the child (or children) with holy water, saying:' } },
    { prayer: {
      la: 'Pax et benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te (vos), et máneat semper.\n℟. Amen.',
      en: 'May the peace and blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
  ]],

  ['ante-partum', { la: 'Benedictio mulieris in periculis partus', en: 'Blessing of a mother before childbirth' }, [
    STOLE_DAY,
    { prayer: join(ADJ, {
      la: '℣. Salvam fac ancíllam tuam.\n℟. Deus meus, sperántem in te.\n℣. Esto ei, Dómine, turris fortitúdinis.\n℟. A fácie inimíci.\n℣. Nihil profíciat inimícus in ea.\n℟. Et fílius iniquitátis non appónat nocére ei.\n℣. Mitte ei, Dómine, auxílium de sancto.\n℟. Et de Sion tuére eam.',
      en: '℣. Save Your handmaid.\n℟. Who hopes in You, my God.\n℣. Be to her, O Lord, a tower of strength.\n℟. Against the face of the enemy.\n℣. Let the enemy have no power over her.\n℟. Nor the son of iniquity be able to hurt her.\n℣. Send her help, O Lord, from the sanctuary.\n℟. And defend her out of Sion.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, qui dedísti fámulis tuis in confessióne veræ fídei ætérnæ Trinitátis glóriam agnóscere, et in poténtia maiestátis adoráre unitátem: quǽsumus; ut eiúsdem fídei firmitáte hæc fámula tua N. ab ómnibus semper muniátur advérsis. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, who have granted Your servants, in the confession of the true faith, to acknowledge the glory of the eternal Trinity, and to adore the Unity in the power of Your majesty: we beseech You that, by the firmness of this same faith, this Your handmaid N. may always be defended from all adversity. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDómine Deus, ómnium Creátor, fortis et terríbilis, iustus et miséricors, qui solus bonus et pius es; qui de omni malo liberásti Israël, fáciens tibi patres nostros diléctos, et sanctificásti eos manu Spíritus tui; qui gloriósæ Vírginis Maríæ corpus et ánimam, ut dignum Fílii tui habitáculum éffici mererétur, Spíritu Sancto cooperánte, præparásti; qui Ioánnem Baptístam Spíritu Sancto replésti et in útero matris exsultáre fecísti; áccipe sacrifícium cordis contríti, ac fervens desidérium fámulæ tuæ N. humíliter supplicántis pro conservatióne prolis, quam ei dedísti concípere: custódi partem tuam, et ab omni dolo et iniúria duri hostis defénde; ut, obstetricánte manu misericórdiæ tuæ, fetus eius ad lucem próspere véniat, ac sanctæ generatióni servétur, tibíque in ómnibus iúgiter desérviat, et vitam cónsequi mereátur ætérnam. Per eúndem Dóminum nostrum Iesum Christum Fílium tuum, qui tecum vivit et regnat in unitáte eiúsdem Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nO Lord God, Creator of all things, mighty and awesome, just and merciful, who alone are good and kind; who delivered Israel from every evil, made our fathers Your beloved, and sanctified them by the hand of Your Spirit; who by the working of the Holy Ghost prepared the body and soul of the glorious Virgin Mary to become a worthy dwelling for Your Son; who filled John the Baptist with the Holy Ghost and made him leap in his mother’s womb: accept the sacrifice of a contrite heart and the fervent desire of Your handmaid N., who humbly prays to You for the safe keeping of the child You have given her to conceive. Guard what is Yours, and defend it from every deceit and harm of the cruel enemy; that, with the hand of Your mercy to help at its birth, her child may come happily to the light, be kept for holy rebirth, serve You always in all things, and be worthy to attain eternal life. Through the same Jesus Christ our Lord, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles her with holy water, and continues:' } },
    { h: { la: 'Psalmus 66', en: 'Psalm 66' } },
    { prayer: {
      la: 'Deus misereátur nostri, et benedícat nobis: * illúminet vultum suum super nos, et misereátur nostri.\nUt cognoscámus in terra viam tuam: * in ómnibus géntibus salutáre tuum.\nConfiteántur tibi pópuli, Deus: * confiteántur tibi pópuli omnes.\nLæténtur et exsúltent gentes: † quóniam iúdicas pópulos in æquitáte, * et gentes in terra dírigis.\nConfiteántur tibi pópuli, Deus, † confiteántur tibi pópuli omnes: * terra dedit fructum suum.\nBenedícat nos Deus, Deus noster, benedícat nos Deus: * et métuant eum omnes fines terræ.\nGlória Patri.',
      en: 'May God have mercy on us, and bless us: may he cause the light of his countenance to shine upon us, and may he have mercy on us.\nThat we may know thy way upon earth: thy salvation in all nations.\nLet people confess to thee, O God: let all people give praise to thee.\nLet the nations be glad and rejoice: for thou judgest the people with justice, and directest the nations upon earth.\nLet the people, O God, confess to thee: let all the people give praise to thee: the earth hath yielded her fruit.\nMay God, our God bless us, may God bless us: and all the ends of the earth fear him.\nGlory be to the Father.',
    } },
    { prayer: join({
      la: '℣. Benedicámus Patrem, et Fílium, cum Sancto Spíritu.\n℟. Laudémus et superexaltémus eum in sǽcula.\n℣. Angelis suis Deus mandávit de te.\n℟. Ut custódiant te in ómnibus viis tuis.',
      en: '℣. Let us bless the Father and the Son, with the Holy Ghost.\n℟. Let us praise and exalt Him above all for ever.\n℣. God has given His Angels charge over you.\n℟. To keep you in all your ways.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nVísita, quǽsumus, Dómine, habitatiónem istam, et omnes insídias inimíci ab ea, et a præsénti fámula tua N. longe repélle: Angeli tui sancti hábitent in ea, qui eam et eius prolem in pace custódiant, et benedíctio tua sit super eam semper. Salva eos, omnípotens Deus, et lucem eis tuam concéde perpétuam. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nVisit, we beseech You, O Lord, this dwelling, and drive far from it, and from this Your handmaid N., all the snares of the enemy: may Your holy Angels dwell in it, to keep her and her child in peace; and may Your blessing be always upon her. Save them, almighty God, and grant them Your everlasting light. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te, et prolem tuam, et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you and your child, and remain for ever.\n℟. Amen.',
    } },
  ]],

  ['post-partum', { la: 'Benedictio mulieris post partum', en: 'Blessing of a mother after childbirth (churching)' }, [
    { rubric: { en: 'When a mother, after giving birth, wishes by a pious and praiseworthy custom to come to church to thank God for her safe delivery and to ask the priest’s blessing, the priest, in surplice and white stole, with a server carrying holy water, goes to the door of the church, where she kneels on the threshold holding a lighted candle. He sprinkles her with holy water and says:' } },
    { prayer: ADJ },
    { prayer: {
      la: 'Ant. Hæc accípiet benedictiónem a Dómino, et misericórdiam a Deo salutári suo: quia hæc est generátio quæréntium Dóminum.',
      en: 'Ant. She shall receive a blessing from the Lord, and mercy from God her Saviour: for this is the generation of them that seek the Lord.',
    } },
    { h: { la: 'Psalmus 23', en: 'Psalm 23' } },
    { prayer: {
      la: 'Dómini est terra, et plenitúdo eius: * orbis terrárum, et univérsi, qui hábitant in eo.\nQuia ipse super mária fundávit eum: * et super flúmina præparávit eum.\nQuis ascéndet in montem Dómini? * aut quis stabit in loco sancto eius?\nÍnnocens mánibus et mundo corde, † qui non accépit in vano ánimam suam, * nec iurávit in dolo próximo suo.\nHic accípiet benedictiónem a Dómino: * et misericórdiam a Deo, salutári suo.\nHæc est generátio quæréntium eum, * quæréntium fáciem Dei Iacob.\nAttóllite portas, príncipes, vestras, † et elevámini, portæ æternáles: * et introíbit Rex glóriæ.\nQuis est iste Rex glóriæ? † Dóminus fortis et potens: * Dóminus potens in prǽlio.\nAttóllite portas, príncipes, vestras, † et elevámini, portæ æternáles: * et introíbit Rex glóriæ.\nQuis est iste Rex glóriæ? * Dóminus virtútum ipse est Rex glóriæ.\nGlória Patri.',
      en: 'The earth is the Lord’s and the fulness thereof: the world, and all they that dwell therein.\nFor he hath founded it upon the seas; and hath prepared it upon the rivers.\nWho shall ascend into the mountain of the Lord: or who shall stand in his holy place?\nThe innocent in hands, and clean of heart, who hath not taken his soul in vain, nor sworn deceitfully to his neighbour.\nHe shall receive a blessing from the Lord, and mercy from God his Saviour.\nThis is the generation of them that seek him, of them that seek the face of the God of Jacob.\nLift up your gates, O ye princes, and be ye lifted up, O eternal gates: and the King of Glory shall enter in.\nWho is this King of Glory? the Lord who is strong and mighty: the Lord mighty in battle.\nLift up your gates, O ye princes, and be ye lifted up, O eternal gates: and the King of Glory shall enter in.\nWho is this King of Glory? the Lord of hosts, he is the King of Glory.\nGlory be to the Father.',
    } },
    { prayer: {
      la: 'Ant. Hæc accípiet benedictiónem a Dómino, et misericórdiam a Deo salutári suo: quia hæc est generátio quæréntium Dóminum.',
      en: 'Ant. She shall receive a blessing from the Lord, and mercy from God her Saviour: for this is the generation of them that seek the Lord.',
    } },
    { rubric: { en: 'He puts the left end of the stole in her hand and leads her into the church, saying:' } },
    { prayer: {
      la: 'Ingrédere in templum Dei, adóra Fílium beátæ Maríæ Vírginis, qui tibi fecunditátem tríbuit prolis.',
      en: 'Enter into the temple of God; adore the Son of the Blessed Virgin Mary, who has granted you to bear a child.',
    } },
    { rubric: { en: 'She goes in, kneels before the altar, and prays, thanking God for His gifts. Then the priest says:' } },
    { prayer: join(KYRIE, {
      la: '℣. Salvam fac ancíllam tuam, Dómine.\n℟. Deus meus, sperántem in te.\n℣. Mitte ei, Dómine, auxílium de sancto.\n℟. Et de Sion tuére eam.\n℣. Nihil profíciat inimícus in ea.\n℟. Et fílius iniquitátis non appónat nocére ei.',
      en: '℣. Save Your handmaid, O Lord.\n℟. Who hopes in You, my God.\n℣. Send her help, O Lord, from the sanctuary.\n℟. And defend her out of Sion.\n℣. Let the enemy have no power over her.\n℟. Nor the son of iniquity be able to hurt her.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, qui per beátæ Maríæ Vírginis partum fidélium pariéntium dolóres in gáudium vertísti: réspice propítius super hanc fámulam tuam, ad templum sanctum tuum pro gratiárum actióne lætam accedéntem, et præsta; ut post hanc vitam, eiúsdem beátæ Maríæ méritis et intercessióne, ad ætérnæ beatitúdinis gáudia cum prole sua perveníre mereátur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, who through the childbearing of the Blessed Virgin Mary have turned into joy the pains of faithful mothers in childbirth: look kindly on this Your handmaid, who comes gladly to Your holy temple to give thanks; and grant that after this life, by the merits and intercession of the same Blessed Mary, she may be worthy to come with her child to the joys of everlasting happiness. Through Christ our Lord.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles her again with holy water, in the form of a cross, saying:' } },
    { prayer: {
      la: 'Pax et benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te, et máneat semper.\n℟. Amen.',
      en: 'May the peace and blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
  ]],

  ['infirmi', { la: 'Benedictio adulti ægrotantis', en: 'Blessing of the sick (adults)' }, [
    { rubric: { en: 'Stole of the colour of the day. For several sick people, the prayers are said in the plural. Entering the sick room, the priest says:' } },
    { prayer: { la: '℣. Pax huic dómui.\n℟. Et ómnibus habitántibus in ea.', en: '℣. Peace be to this house.\n℟. And to all who live in it.' } },
    { rubric: { en: 'Going to the sick person (or persons), he says:' } },
    { prayer: join(ADJ, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nIntróëat, Dómine Iesu Christe, domum hanc ad nostræ humilitátis ingréssum pax et misericórdia tua; effúgiat ex hoc loco omnis nequítia dǽmonum, adsint Angeli pacis, domúmque hanc déserat omnis malígna discórdia. Magnífica, Dómine, super nos nomen sanctum tuum: et béne✠dic nostræ conversatióni: Qui sanctus et pius es, et pérmanes cum Patre et Spíritu Sancto in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAt our lowly coming, Lord Jesus Christ, let Your peace and mercy enter this house; let all the wickedness of the demons flee from this place; let the Angels of peace be here, and all evil discord leave this house. Magnify Your holy name upon us, O Lord, and bl✠ess what we do: You who are holy and kind, and abide with the Father and the Holy Ghost for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nRéspice, Dómine, fámulum tuum (fámulam tuam) in infirmitáte córporis laborántem, et ánimam réfove quam creásti: ut, castigatiónibus emendátus (-a), contínuo se séntiat tua miseratióne salvátum (-am). Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nLook, O Lord, on Your servant (handmaid), who labours in sickness of body, and refresh the soul You created: that, made better by chastisement, he (she) may soon find himself (herself) saved by Your mercy. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nMiséricors, Dómine, fidélium consolátor, quǽsumus imménsam pietátem tuam, ut ad intróitum humilitátis nostræ hunc fámulum tuum (hanc fámulam tuam), super lectum dolóris sui iacéntem, visitáre dignéris, sicut socrum Simónis visitásti: propítius adésto ei, Dómine, quátenus prístina sanitáte recépta, gratiárum tibi in Ecclésia tua réferat actiónes: Qui vivis et regnas Deus in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nO merciful Lord, comforter of the faithful, we beseech Your boundless goodness that at our lowly coming You would deign to visit this Your servant (handmaid), lying on a bed of pain, as You visited Simon’s mother-in-law: be kindly near him (her), O Lord, that, with former health restored, he (she) may give You thanks in Your Church: who live and reign, God, for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He stretches out his right hand towards the sick person (or persons) and says:' } },
    { prayer: {
      la: 'Dóminus Iesus Christus apud te sit, ut te deféndat: intra te sit, ut te consérvet: ante te sit, ut te ducat: post te sit, ut te custódiat: super te sit, ut te benedícat: Qui cum Patre et Spíritu Sancto vivit et regnat in sǽcula sæculórum.\n℟. Amen.',
      en: 'May the Lord Jesus Christ be with you to defend you, within you to keep you, before you to lead you, behind you to guard you, above you to bless you: who with the Father and the Holy Ghost lives and reigns for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te (vos), et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
    sprinkle('Last, he sprinkles the sick person (or persons) with holy water.'),
  ]],

  ['infirmi-pueri', { la: 'Benedictio puerorum ægrotantium', en: 'Blessing of sick children' }, [
    { rubric: { en: 'For little children who have not yet reached the age of reason; a sick child who has may receive Extreme Unction and is helped with the prayers for the sick. For several children, the prayers are said in the plural. White stole. Entering the room, the priest says:' } },
    { prayer: { la: '℣. Pax huic dómui.\n℟. Et ómnibus habitántibus in ea.', en: '℣. Peace be to this house.\n℟. And to all who live in it.' } },
    { rubric: { en: 'He sprinkles the child (or children), the bed and the room with holy water. Then he says:' } },
    { h: { la: 'Psalmus 112', en: 'Psalm 112' } },
    { prayer: {
      la: 'Laudáte, púeri, Dóminum: * laudáte nomen Dómini.\nSit nomen Dómini benedíctum, * ex hoc nunc, et usque in sǽculum.\nA solis ortu usque ad occásum, * laudábile nomen Dómini.\nExcélsus super omnes gentes Dóminus, * et super cælos glória eius.\nQuis sicut Dóminus Deus noster, qui in altis hábitat, * et humília réspicit in cælo et in terra?\nSúscitans a terra ínopem, * et de stércore érigens páuperem:\nUt cóllocet eum cum princípibus, * cum princípibus pópuli sui.\nQui habitáre facit stérilem in domo, * matrem filiórum lætántem.\nGlória Patri.',
      en: 'Praise the Lord, ye children: praise ye the name of the Lord.\nBlessed be the name of the Lord, from henceforth now and for ever.\nFrom the rising of the sun unto the going down of the same, the name of the Lord is worthy of praise.\nThe Lord is high above all nations; and his glory above the heavens.\nWho is as the Lord our God, who dwelleth on high: and looketh down on the low things in heaven and in earth?\nRaising up the needy from the earth, and lifting up the poor out of the dunghill:\nThat he may place him with princes, with the princes of his people.\nWho maketh a barren woman to dwell in a house, the joyful mother of children.\nGlory be to the Father.',
    } },
    { prayer: join(KYRIE, {
      la: '℣. Deus noster miserétur.\n℟. Custódiens párvulos Dóminus.\n℣. Sínite párvulos veníre ad me.\n℟. Tálium est enim regnum cælórum.',
      en: '℣. Our God sheweth mercy.\n℟. The Lord is the keeper of little ones.\n℣. Suffer the little children to come to me.\n℟. For the kingdom of heaven is for such.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDeus, cui cuncta adoléscunt, et per quem adúlta firmántur: exténde déxteram tuam super hunc fámulum tuum (hanc fámulam tuam), in ténera ætáte languéntem: quátenus, vigóre sanitátis recépto, ad annórum pervéniat plenitúdinem, et tibi fidéle gratúmque obséquium indesinénter præstet ómnibus diébus vitæ suæ. Per Dóminum nostrum Iesum Christum, Fílium tuum: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nO God, by whom all things grow, and by whom what has grown is made strong: stretch out Your right hand over this Your servant (handmaid), sick at a tender age; that, with the strength of health restored, he (she) may reach the fullness of years, and serve You faithfully and thankfully all the days of his (her) life. Through our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nPater misericordiárum et Deus totíus consolatiónis, qui creatúræ tuæ multíplici pietáte cónsulens, non solum ánimæ, sed ipsi córpori curatiónis grátiam benígnus infúndis: hunc párvulum infírmum (hanc párvulam infírmam) a lecto ægritúdinis erígere, et Ecclésiæ tuæ sanctæ, suísque paréntibus incólumem restitúere dignéris; ut, cunctis prolongátæ sibi vitæ diébus, grátia et sapiéntia coram te et homínibus profíciens, in iustítia et sanctitáte tibi sérviat, et débitas misericórdiæ tuæ réferat gratiárum actiónes. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nFather of mercies and God of all comfort, who in Your manifold goodness care for Your creatures, and kindly pour the grace of healing not only on the soul but on the body also: deign to raise this little child from the bed of sickness, and to give him (her) back safe to Your holy Church and to his (her) parents; that, growing in grace and wisdom before You and men through all the days of a lengthened life, he (she) may serve You in justice and holiness, and give the thanks that are due to Your mercy. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDeus, qui miro órdine Angelórum ministéria hominúmque dispénsas: concéde propítius; ut, a quibus tibi ministrántibus in cælo semper assístitur, ab his in terra vita huius púeri (puéllæ) muniátur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, who in wonderful order appoint the services of Angels and of men: grant in Your kindness that the life of this boy (girl) may be guarded on earth by those who always stand before You, ministering in heaven. Through Christ our Lord.\n℟. Amen.',
    } },
    { rubric: { en: 'He lays his right hand on the head of the child (or of each child) and says:' } },
    { prayer: {
      la: 'Super ægros manus impónent, et bene habébunt. Iesus, Maríæ Fílius, mundi salus et Dóminus, méritis et intercessióne sanctórum Apostolórum suórum Petri et Pauli, et ómnium Sanctórum, sit tibi (vobis) clemens et propítius. Amen.',
      en: 'They shall lay their hands upon the sick, and they shall recover. May Jesus, the Son of Mary, the salvation and Lord of the world, through the merits and intercession of His holy Apostles Peter and Paul and of all the Saints, be kind and gracious to you. Amen.',
    } },
    { rubric: { en: 'If there is time and the parents wish it, the beginning of the Gospel of St John may be said. At “In the beginning” the priest signs himself, and the child too if he cannot do it himself.' } },
    { prayer: {
      la: '℣. Dóminus vobíscum.\n℟. Et cum spíritu tuo.\n℣. Inítium sancti Evangélii secúndum Ioánnem.\n℟. Glória tibi, Dómine.',
      en: '℣. The Lord be with you.\n℟. And with your spirit.\n℣. The beginning of the holy Gospel according to John.\n℟. Glory be to You, O Lord.',
    } },
    { prayer: {
      la: 'In princípio erat Verbum, et Verbum erat apud Deum, et Deus erat Verbum. Hoc erat in princípio apud Deum. Ómnia per ipsum facta sunt: et sine ipso factum est nihil, quod factum est: in ipso vita erat, et vita erat lux hóminum: et lux in ténebris lucet, et ténebræ eam non comprehendérunt. Fuit homo missus a Deo, cui nomen erat Ioánnes. Hic venit in testimónium, ut testimónium perhibéret de lúmine, ut omnes créderent per illum. Non erat ille lux, sed ut testimónium perhibéret de lúmine. Erat lux vera, quæ illúminat omnem hóminem veniéntem in hunc mundum. In mundo erat, et mundus per ipsum factus est, et mundus eum non cognóvit. In própria venit, et sui eum non recepérunt. Quotquot autem recepérunt eum, dedit eis potestátem fílios Dei fíeri, his, qui credunt in nómine eius: qui non ex sanguínibus, neque ex voluntáte carnis, neque ex voluntáte viri, sed ex Deo nati sunt. (Hic genuflectitur.) Et Verbum caro factum est, et habitávit in nobis: et vídimus glóriam eius, glóriam quasi Unigéniti a Patre, plenum grátiæ et veritátis.\n℟. Deo grátias.',
      en: 'In the beginning was the Word, and the Word was with God, and the Word was God. The same was in the beginning with God. All things were made by him: and without him was made nothing that was made. In him was life, and the life was the light of men. And the light shineth in darkness, and the darkness did not comprehend it. There was a man sent from God, whose name was John. This man came for a witness, to give testimony of the light, that all men might believe through him. He was not the light, but was to give testimony of the light. That was the true light, which enlighteneth every man that cometh into this world. He was in the world, and the world was made by him, and the world knew him not. He came unto his own, and his own received him not. But as many as received him, he gave them power to be made the sons of God, to them that believe in his name. Who are born, not of blood, nor of the will of the flesh, nor of the will of man, but of God. (Here all genuflect.) And the Word was made flesh, and dwelt among us, (and we saw his glory, the glory as it were of the only begotten of the Father,) full of grace and truth.\n℟. Thanks be to God.',
    } },
    { rubric: { en: 'He blesses the child (or children), saying:' } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te (vos), et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
    sprinkle('Last, he sprinkles the child (or children) with holy water.'),
  ]],

  ['maurus', { la: 'Benedictio infirmorum cum ligno Crucis seu signo S. Mauri', en: 'Blessing of the sick with a relic of the True Cross (St Maurus)' }, [
    { rubric: { en: 'Proper to the Order of St Benedict. Red stole. A relic of the True Cross is set out between at least two lighted candles. The sick person is urged to make an act of contrition and to trust that, by the merits and prayers of St Benedict and St Maurus, he may be made well, if it is God’s will. The Our Father, Hail Mary and Glory be are said three times, in honour of the Holy Trinity. The priest, in surplice and red stole, takes the relic in his right hand and, raising it before the sick person, says:' } },
    { prayer: {
      la: '℣. Benedíctio et cláritas et sapiéntia et gratiárum áctio, honor, virtus et fortitúdo Deo nostro in sǽcula sæculórum.\n℟. Amen.\n℣. Pes meus stetit in dirécto.\n℟. In ecclésiis benedícam te, Dómine.',
      en: '℣. Benediction, and glory, and wisdom, and thanksgiving, honour, and power, and strength to our God for ever and ever.\n℟. Amen.\n℣. My foot hath stood in the direct way.\n℟. In the churches I will bless thee, O Lord.',
    } },
    { h: { la: 'Invocatio', en: 'Invocation' } },
    { prayer: {
      la: 'Per sanctíssimum nomen Dómini invocátum, optátam tibi donet sanitátem illa fides, qua sanctus Maurus per sequéntia verba ægrótos sanávit, et in qua ego, licet indígnus peccátor, eásdem preces super te humíliter prófero:\nIn nómine sanctíssimæ et indivíduæ Trinitátis, adiútus méritis sanctíssimi Patris Benedícti, sta sanus (-a), o N., et incólumis super pedes tuos rectus (-a). In nómine Patris, et Fílii, ✠ et Spíritus Sancti.\n℟. Amen.',
      en: 'Through the most holy name of the Lord, called upon, may the health you long for be given you by that faith by which St Maurus healed the sick with the following words, and in which I, though an unworthy sinner, humbly say the same prayer over you:\nIn the name of the most holy and undivided Trinity, helped by the merits of our most holy Father Benedict, stand up healed, N., and sound, upright on your feet. In the name of the Father, and of the Son, ✠ and of the Holy Ghost.\n℟. Amen.',
    } },
    { prayer: join({
      la: 'Ant. Vere languóres nostros ipse tulit, et dolóres nostros ipse portávit, cuius livóre sanáti sumus.\n℣. Qui propitiátur iniquitátibus hóminum.\n℟. Ipse sanet infirmitátes tuas.',
      en: 'Ant. Surely he hath borne our infirmities and carried our sorrows: by his bruises we are healed.\n℣. He who forgives the iniquities of men.\n℟. May He heal your infirmities.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDeus, ómnium cónditor creaturárum, qui ad restauratiónem humáni géneris únicum Fílium tuum, cooperánte Spíritu Sancto, ex María Vírgine incarnári constituísti, et per sacrosánctum ac gloriósum vivíficæ Crucis lignum vulnéribus et languóribus animárum nostrárum, nos rediméndo, subveníre dignátus es: ipse hunc fámulum tuum N. (hanc fámulam tuam N.) per vitális huius signi virtútem ad prístinam redúcere dignéris sanitátem. Per eúndem Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, Maker of all creatures, who for the restoring of mankind ordained that Your only Son, by the working of the Holy Ghost, should take flesh of the Virgin Mary, and who by the most holy and glorious wood of the life-giving Cross deigned to heal the wounds and weaknesses of our souls in redeeming us: deign by the power of this life-giving sign to bring back this Your servant N. (handmaid N.) to former health. Through the same Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, qui magístro meo beáto Benedícto dedísti potestátem apud te impetráre, quod in nómine tuo péteret: tu per ipsíus intercessiónem cunctos ab hoc fámulo tuo (ab hac fámula tua) languóres repéllere dignáre; ut sanitáte percépta, gratiárum actiónem réferat nómini sancto tuo: Qui cum Patre et Spíritu Sancto vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, who gave my master, blessed Benedict, the power to obtain from You whatever he asked in Your name: through his intercession deign to drive away every sickness from this Your servant (handmaid); that, with health received, he (she) may give thanks to Your holy name: who with the Father and the Holy Ghost live and reign for ever and ever.\n℟. Amen.',
    } },
    { h: { la: 'Signum', en: 'The sign' } },
    { prayer: {
      la: 'Per invocatiónem immaculátæ Dei Matris et semper Vírginis Maríæ, et per intercessiónem sanctórum Benedícti et Mauri, Poténtia ✠ Dei Patris, Sapiéntia ✠ Dei Fílii, Virtus ✠ Spíritus Sancti líberet te ab ista infirmitáte. Amen.\nSicut fúerit beneplácitum eius, sic fiat, et fiat tibi, sicut petis et desíderas ad laudem et honórem sanctíssimæ Crucis Dómini nostri Iesu Christi.',
      en: 'Through the invocation of the immaculate Mother of God and ever Virgin Mary, and through the intercession of Saints Benedict and Maurus, may the Power ✠ of God the Father, the Wisdom ✠ of God the Son, the Strength ✠ of the Holy Ghost free you from this sickness. Amen.\nAs it shall please Him, so be it done; and be it done to you as you ask and desire, to the praise and honour of the most holy Cross of our Lord Jesus Christ.',
    } },
    { rubric: { en: 'Last, he blesses the sick person with the relic, saying:' } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super te, et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He gives the relic to the sick person to kiss. If need be, the sign is given three times, on different days or the same day. Three votive Masses are also offered (of the Passion, of St Maurus, and for the dead), or instead the sick person says, or has others say, the three parts of the Rosary for this intention.' } },
  ]],

  ['numisma-miraculosum', { la: 'Benedictio et impositio Numismatis Miraculosi', en: 'Blessing and giving of the Miraculous Medal' }, [
    { rubric: { en: 'Proper to the Congregation of the Mission. White stole.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens et miséricors Deus, qui per multíplices immaculátæ Maríæ Vírginis apparitiónes in terris mirabília iúgiter pro animárum salúte operári dignátus es: super hoc numísmatis signum, tuam benedictiónem benígnus infúnde; ut pie hoc recoléntes ac devóte gestántes et illíus patrocínium séntiant et tuam misericórdiam consequántur. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty and merciful God, who through the many apparitions of the immaculate Virgin Mary on earth have been pleased to work wonders again and again for the salvation of souls: kindly pour Your blessing on this medal; that those who devoutly remember what it means and wear it with devotion may feel her protection and obtain Your mercy. Through Christ our Lord.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles the medal (or medals) with holy water and puts it on the person, saying (for several, in the plural):' } },
    { prayer: {
      la: 'Áccipe sanctum Numísma, gesta fidéliter, et digna veneratióne prosequere: ut piíssima et immaculáta cælórum Dómina te prótegat atque deféndat; et pietátis suæ prodígia rénovans, quæ a Deo supplíciter postuláveris, tibi misericórditer ímpetret, ut vivens ac móriens in matérno eius ampléxu felíciter requiéscas. Amen.',
      en: 'Receive this holy Medal; wear it faithfully and honour it worthily: that the most loving and immaculate Queen of heaven may protect and defend you; and, renewing the wonders of her goodness, may in mercy obtain for you from God whatever you humbly ask, so that, living and dying, you may rest happily in her motherly embrace. Amen.',
    } },
    { prayer: join(KYRIE, {
      la: '℣. Regína sine labe origináli concépta.\n℟. Ora pro nobis.',
      en: '℣. Queen conceived without original sin.\n℟. Pray for us.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, qui beatíssimam Vírginem Maríam matrem tuam ab orígine immaculátam innúmeris miráculis claréscere voluísti: concéde; ut eiúsdem patrocínium semper implorántes, gáudia consequámur ætérna: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, who willed that the most blessed Virgin Mary, Your Mother, immaculate from her beginning, should shine with countless miracles: grant that, always asking her protection, we may attain eternal joys: who live and reign for ever and ever.\n℟. Amen.',
    } },
  ]],

  ['numisma-benedicti', { la: 'Benedictio numismatum S. Benedicti', en: 'Blessing of St Benedict medals' }, [
    { rubric: { en: 'Proper to the Order of St Benedict. White stole. For one medal, the singular is used. (A shorter form, approved in 1922, says the exorcism and then only the first prayer below.)' } },
    { prayer: ADJ },
    { prayer: {
      la: 'Exorcízo vos, numísmata, per Deum Patrem omnipoténtem, qui fecit cælum et terram, mare et ómnia, quæ in eis sunt. Omnis virtus adversárii, omnis exércitus diáboli, et omnis incúrsus, omne phantásma sátanæ, eradicáre et effugáre ab his numismátibus: ut fiant ómnibus qui eis usúri sunt, salus mentis et córporis: in nómine Patris omnipoténtis, et Iesu ✠ Christi Fílii eius, Dómini nostri, et Spíritus ✠ Sancti Parácliti, et in caritáte eiúsdem Dómini nostri Iesu Christi, qui ventúrus est iudicáre vivos et mórtuos, et sǽculum per ignem.\n℟. Amen.',
      en: 'I exorcise you, medals, by God the Father almighty, who made heaven and earth, the sea and all that is in them. May every power of the adversary, all the host of the devil, every attack and every phantom of Satan be rooted out and put to flight from these medals: that they may be health of mind and body to all who will use them: in the name of the Father almighty, and of Jesus ✠ Christ His Son, our Lord, and of the Holy ✠ Ghost the Paraclete, and in the love of the same Lord Jesus Christ, who will come to judge the living and the dead and the world by fire.\n℟. Amen.',
    } },
    { prayer: join(KYRIE, {
      la: '℣. Salvos fac servos tuos.\n℟. Deus meus, sperántes in te.\n℣. Esto nobis, Dómine, turris fortitúdinis.\n℟. A fácie inimíci.\n℣. Dóminus virtútem pópulo suo dabit.\n℟. Dóminus benedícet pópulum suum in pace.\n℣. Mitte nobis, Dómine, auxílium de sancto.\n℟. Et de Sion tuére nos.',
      en: '℣. Save Your servants.\n℟. Who hope in You, my God.\n℣. Be to us, O Lord, a tower of strength.\n℟. Against the face of the enemy.\n℣. The Lord will give strength to His people.\n℟. The Lord will bless His people with peace.\n℣. Send us help, O Lord, from the sanctuary.\n℟. And defend us out of Sion.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDeus omnípotens, bonórum ómnium largítor, súpplices te rogámus, ut per intercessiónem sancti Benedícti, his sacris numismátibus, lítteris ac charactéribus a te designátis, tuam bene✠dictiónem infúndas: ut omnes, qui ea gestáverint ac bonis opéribus inténti fúerint, sanitátem mentis et córporis, et grátiam sanctificatiónis, atque indulgéntias (nobis) concéssas cónsequi mereántur; omnésque diáboli insídias et fraudes, per auxílium misericórdiæ tuæ, effúgere váleant, et in conspéctu tuo sancti et immaculáti appáreant. Per Dóminum.\n℟. Amen.',
      en: 'Let us pray.\nO God almighty, giver of all good things, we humbly ask You that, through the intercession of St Benedict, You would pour Your bl✠essing on these holy medals, marked with letters and signs of Your choosing: that all who wear them and are intent on good works may be worthy to obtain health of mind and body, the grace of sanctification, and the indulgences granted (to us); and that by the help of Your mercy they may escape all the snares and deceits of the devil, and appear holy and spotless in Your sight. Through our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, qui voluísti pro totíus mundi redemptióne de Vírgine nasci, circumcídi, a Iudǽis reprobári, Iudæ ósculo tradi, vínculis alligári, spinis coronári, clavis perforári, inter latrónes crucifígi, láncea vulnerári, et tandem in Cruce mori: per hanc tuam sanctíssimam passiónem humíliter exóro; ut omnes diabólicas insídias et fraudes expéllas ab eo, qui nomen sanctum tuum, his lítteris ac charactéribus a te designátis, devóte invocáverit, et eum ad salútis portum perdúcere dignéris: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, who willed for the redemption of the whole world to be born of a Virgin, circumcised, rejected by the Jews, betrayed by the kiss of Judas, bound with chains, crowned with thorns, pierced with nails, crucified between thieves, wounded with a lance, and at last to die on the Cross: through this Your most holy passion I humbly pray You to drive away all the snares and deceits of the devil from anyone who devoutly calls on Your holy name with these letters and signs of Your choosing, and deign to lead him to the harbour of salvation: who live and reign for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super hæc numísmata, ac ea gestántes, et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon these medals and on those who wear them, and remain for ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the medals with holy water.'),
  ]],

  ['scapulare-carmeli', { la: 'Benedictio et impositio scapularis B. M. V. de Monte Carmelo', en: 'Blessing and giving of the Brown Scapular' }, [
    { rubric: { en: 'Of Our Lady of Mount Carmel; shorter form. White stole. Said over those who kneel to receive it; for several, in the plural.' } },
    { prayer: join(
      { la: '℣. Osténde nobis, Dómine, misericórdiam tuam.\n℟. Et salutáre tuum da nobis.', en: '℣. Show us, O Lord, Your mercy.\n℟. And grant us Your salvation.' },
      EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, humáni géneris Salvátor, hunc hábitum, quem propter tuum tuǽque Genetrícis Vírginis Maríæ de Monte Carmélo amórem servus tuus (ancílla tua) devóte est delatúrus (-a), déxtera tua sancti✠fica, ut, eádem Genetríce tua intercedénte, ab hoste malígno defénsus (-a), in tua grátia usque ad mortem persevéret: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, Saviour of mankind, sanc✠tify with Your right hand this habit, which Your servant (handmaid) will devoutly wear for love of You and of Your Mother, the Virgin Mary of Mount Carmel; that, by the intercession of the same Mother of Yours, he (she) may be defended from the evil enemy and persevere in Your grace until death: who live and reign for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles the scapular with holy water and puts it on each one, saying:' } },
    { prayer: {
      la: 'Áccipe (Accípite) hunc hábitum benedíctum, precans (precántes) sanctíssimam Vírginem, ut eius méritis illum pérferas (perferátis) sine mácula, et te (vos) ab omni adversitáte deféndat, atque ad vitam perdúcat ætérnam.\n℟. Amen.',
      en: 'Receive this blessed habit, asking the most holy Virgin that by her merits you may wear it without stain, and that she may defend you from all adversity and lead you to eternal life.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Ego, ex potestáte mihi concéssa, recípio te (vos) ad participatiónem ómnium bonórum spirituálium, quæ, cooperánte misericórdia Iesu Christi, a Religiósis de Monte Carmélo peragúntur. In nómine Patris, et Fílii, ✠ et Spíritus Sancti.\n℟. Amen.',
      en: 'By the power granted to me, I receive you into a share of all the spiritual goods that are done, with the help of the mercy of Jesus Christ, by the Religious of Mount Carmel. In the name of the Father, and of the Son, ✠ and of the Holy Ghost.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Benedícat te (vos) Cónditor cæli et terræ, Deus omnípotens, qui te (vos) cooptáre dignátus est in Confraternitátem beátæ Maríæ Vírginis de Monte Carmélo: quam exorámus, ut in hora óbitus tui (vestri) cónterat caput serpéntis antíqui, atque palmam et corónam sempitérnæ hereditátis tandem consequáris (consequámini). Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'May almighty God, Maker of heaven and earth, bless you, who has deigned to receive you into the Confraternity of the Blessed Virgin Mary of Mount Carmel; and we pray her that at the hour of your death she may crush the head of the ancient serpent, so that you may at last win the palm and the crown of the everlasting inheritance. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the person (or persons) with holy water.'),
  ]],

  ['scapularia-quinque', { la: 'Benedictio et impositio quinque scapularium', en: 'Blessing and giving of the Five Scapulars' }, [
    { rubric: { en: 'Shorter form. White stole. Said over those who kneel to receive them; for one, in the singular.' } },
    START,
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, ómnium caput fidélium, et humáni géneris Salvátor, qui tégumen nostræ mortalitátis indúere dignátus es: obsecrámus imménsam largitátis tuæ abundántiam, ut induménta hæc, in obséquium sanctíssimæ Trinitátis institúta, nec non in honórem et memóriam doloríssimæ passiónis tuæ, in honórem beatíssimæ Vírginis Matris tuæ sub título Immaculátæ Conceptiónis, Septem Dolórum et Montis Carméli, ita bene✠dícere et sancti✠ficáre dignéris; ut qui (quæ) ea assúmpserint, eádem Genetríce tua intercedénte, te quoque salutáre nostrum, córpore et ánima indúere mereántur: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, head of all the faithful and Saviour of mankind, who deigned to put on the covering of our mortality: we beseech the boundless abundance of Your generosity that You would deign so to bl✠ess and sanc✠tify these garments, instituted in honour of the most holy Trinity, in honour and memory of Your most sorrowful passion, and in honour of the most blessed Virgin, Your Mother, under the titles of the Immaculate Conception, of the Seven Sorrows and of Mount Carmel; that those who take them may, by the intercession of the same Mother of Yours, be worthy to put You on also, our salvation, in body and soul: who live and reign for ever and ever.\n℟. Amen.',
    } },
    { rubric: { en: 'He sprinkles the scapulars with holy water and puts them on each one; then he says, once for all:' } },
    { prayer: {
      la: 'I. Accípite hábitum Ordinis sanctíssimæ Trinitátis in fídei, spei, et caritátis augméntum, ut induátis novum hóminem, qui secúndum Deum creátus est in iustítia et sanctitáte.\nII. Accípite scapuláre Passiónis Dómini nostri Iesu Christi, ut véterem hóminem exúti novúmque indúti, ipsum digne perferátis, et ad vitam perveniátis sempitérnam.\nIII. Accípite scapuláre devotórum beatíssimæ Maríæ Vírginis sine labe concéptæ, ut eius intercessióne ab omni inquinaménto mundáti, ad vitam perveniátis ætérnam.\nIV. Accípite hábitum Servórum beatíssimæ Maríæ Vírginis Septem Dolóres eius devóte recoléntium, ut dolóres ipsos assídue recogitántes, Passiónem Dómini nostri Iesu Christi in corde et córpore vestro impréssam iúgiter teneátis.\nV. Accípite hábitum Societátis et Confraternitátis beátæ Maríæ Vírginis de Monte Carmélo, precántes eándem sanctíssimam Vírginem, ut eius méritis illum perferátis sine mácula et vos ab omni adversitáte deféndat atque ad vitam perdúcat ætérnam.',
      en: 'I. Receive the habit of the Order of the most holy Trinity, for an increase of faith, hope and charity, that you may put on the new man, who according to God is created in justice and holiness.\nII. Receive the scapular of the Passion of our Lord Jesus Christ, that, having put off the old man and put on the new, you may wear it worthily and come to life everlasting.\nIII. Receive the scapular of the devoted children of the most blessed Virgin Mary conceived without stain, that, cleansed by her intercession from every defilement, you may come to eternal life.\nIV. Receive the habit of the Servants of the most blessed Virgin Mary, who devoutly keep the memory of her Seven Sorrows, that, ever thinking on those sorrows, you may always bear the Passion of our Lord Jesus Christ imprinted in your heart and body.\nV. Receive the habit of the Society and Confraternity of the Blessed Virgin Mary of Mount Carmel, asking the same most holy Virgin that by her merits you may wear it without stain, and that she may defend you from all adversity and lead you to eternal life.',
    } },
    { prayer: {
      la: 'Ego, ex facultáte Apostólica mihi delegáta, recípio vos in participatiónem bonórum spirituálium horum Ordinum seu Congregatiónum et indulgentiárum, quæ per Sanctæ Sedis privilégia prædíctis scapuláribus concéssæ sunt. In nómine Patris, et Fílii, et Spíritus ✠ Sancti.\n℟. Amen.',
      en: 'By the Apostolic faculty delegated to me, I receive you into a share of the spiritual goods of these Orders or Congregations, and of the indulgences granted to these scapulars by privilege of the Holy See. In the name of the Father, and of the Son, and of the Holy ✠ Ghost.\n℟. Amen.',
    } },
    { prayer: join({
      la: '℣. Salvos fac servos tuos.\n℟. Deus meus, sperántes in te.\n℣. Mitte eis, Dómine, auxílium de sancto.\n℟. Et de Sion tuére eos.\n℣. Esto eis, Dómine, turris fortitúdinis.\n℟. A fácie inimíci.\n℣. Nihil profíciat inimícus in eis.\n℟. Et fílius iniquitátis non appónat nocére eis.',
      en: '℣. Save Your servants.\n℟. Who hope in You, my God.\n℣. Send them help, O Lord, from the sanctuary.\n℟. And defend them out of Sion.\n℣. Be to them, O Lord, a tower of strength.\n℟. Against the face of the enemy.\n℣. Let the enemy have no power over them.\n℟. Nor the son of iniquity be able to hurt them.',
    }, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nAdésto, Dómine, supplicatiónibus nostris, et quibus in tuo nómine sacros hábitus imposúimus, ita bene✠dícere dignéris, ut, tuæ grátiæ cooperántes, vitam cónsequi mereántur ætérnam. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nBe near, O Lord, to our prayers, and deign so to bl✠ess those on whom we have put the holy habits in Your name, that, working with Your grace, they may be worthy to attain eternal life. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Benedíctio Dei omnipoténtis, Patris, et Fílii, ✠ et Spíritus Sancti, descéndat super vos, et máneat semper.\n℟. Amen.',
      en: 'May the blessing of almighty God, the Father, and the Son, ✠ and the Holy Ghost, come down upon you, and remain for ever.\n℟. Amen.',
    } },
  ]],

  ['rosaria-longa', { la: 'Benedictio rosariorum (forma longior)', en: 'Blessing of rosaries (longer form)' }, [
    { rubric: { en: 'Proper to the Order of Preachers. White stole.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens et miséricors Deus, qui propter exímiam caritátem tuam, qua dilexísti nos, Fílium tuum unigénitum, Dóminum nostrum Iesum Christum, de cælis in terram descéndere, et de beatíssimæ Vírginis Maríæ Dóminæ nostræ útero sacratíssimo, Angelo nuntiánte, carnem suscípere, crucémque ac mortem subíre, et tértia die glorióse a mórtuis resúrgere voluísti, ut nos eríperes de potestáte diáboli: obsecrámus imménsam cleméntiam tuam; ut hæc signa Rosárii, in honórem et laudem eiúsdem Genetrícis Fílii tui ab Ecclésia tua fidéli dicáta, benedícas, et sanctífices, eísque tantam infúndas virtútem Spíritus ✠ Sancti, ut, quicúmque horum quódlibet secum portáverit, atque in domo sua reverénter tenúerit, et in eis ad te, secúndum huius sanctæ Societátis institúta, divína contemplándo mystéria devóte oráverit, salúbri et perseveránti devotióne abúndet, sitque consors et párticeps ómnium gratiárum, privilegiórum, et indulgentiárum, quæ eídem Societáti per sanctam Sedem Apostólicam concéssa fuérunt, ab omni hoste visíbili et invisíbili semper et ubíque in hoc sǽculo liberétur, et in éxitu suo ab ipsa beatíssima Vírgine María Dei Genetríce tibi plenus bonis opéribus præsentári mereátur. Per eúndem Dóminum nostrum Iesum Christum Fílium tuum, qui tecum vivit et regnat in unitáte eiúsdem Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty and merciful God, who for the exceeding love with which You loved us willed that Your only-begotten Son, our Lord Jesus Christ, should come down from heaven to earth, take flesh in the most sacred womb of the most blessed Virgin Mary, our Lady, at the message of the Angel, undergo the cross and death, and rise gloriously from the dead on the third day, to rescue us from the power of the devil: we beseech Your boundless mercy that You would bless and sanctify these signs of the Rosary, dedicated by Your faithful Church to the honour and praise of the same Mother of Your Son, and pour into them such power of the Holy ✠ Ghost, that whoever carries one of them, keeps it reverently in his house, and prays devoutly to You with it, contemplating the divine mysteries according to the rules of this holy Society, may abound in a wholesome and lasting devotion; may share in all the graces, privileges and indulgences granted to this Society by the holy Apostolic See; may always and everywhere in this world be delivered from every enemy, visible and invisible; and at his departure may be worthy to be presented to You, full of good works, by the most blessed Virgin Mary, Mother of God, herself. Through the same Jesus Christ our Lord, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the rosaries with holy water.'),
  ]],

  ['rosae', { la: 'Benedictio rosarum in honorem S. Teresiæ a Iesu Infante', en: 'Blessing of roses (St Thérèse, the Little Flower)' }, [
    { rubric: { en: 'Proper to the Carmelite Order. White stole.' } },
    { prayer: join(ADJ, EXAUDI, DV) },
    { prayer: {
      la: 'Orémus.\nDómine Iesu Christe, réspice propítius super has rosas, quas in honórem sanctæ Terésiæ Vírginis, Sponsæ tuæ, benedícimus: et præsta, ut omnes, eárum fragrántiam gustántes, in odórem unguentórum tuórum currant, et, eádem Sponsa tua intercedénte, tam ánimæ quam córporis sanitátem percípere mereántur: Qui vivis et regnas in sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nLord Jesus Christ, look kindly on these roses, which we bless in honour of St Teresa, virgin, Your bride; and grant that all who enjoy their fragrance may run after the odour of Your ointments, and, by the intercession of the same bride of Yours, be worthy to receive health of soul and body alike: who live and reign for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the roses with holy water.'),
  ]],

  ['vestes', { la: 'Benedictio vestium sacerdotalium', en: 'Blessing of priestly vestments' }, [
    { rubric: { en: 'Given by a bishop, or by a priest who has the faculty. Stole of the colour of the day. The amice, alb, cincture, maniple, stole and chasuble must be blessed; the dalmatic, tunicle, cope, humeral veil, surplice, burse and chalice veil may be. For one vestment, the singular is used.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens, sempitérne Deus, qui per Móysen fámulum tuum pontificália, et sacerdotália, seu levítica vestiménta, ad expléndum in conspéctu tuo ministérium eórum, ad honórem et decórem nóminis tui fíeri decrevísti: adésto propítius invocatiónibus nostris: ut hæc induménta sacerdotália (hoc induméntum sacerdotále), désuper irrigánte grátia tua, ingénti benedictióne per nostræ humilitátis servítium purificáre, benedícere, et consecráre dignéris: ut divínis cúltibus et sacris mystériis apta et benedícta exsístant (aptum et benedíctum exsístat): his quoque sacris véstibus (hac quoque sacra veste) Pontífices, et Sacerdótes, seu Levítæ tui indúti, ab ómnibus impulsiónibus, seu tentatiónibus malignórum spirítuum muníti et defénsi esse mereántur: tuísque mystériis apte et condígne servíre et inhærére, atque in his tibi plácite et devóte perseveráre tríbue. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, who through Moses Your servant ordained that vestments should be made for the high priests, the priests and the Levites, for the fulfilling of their ministry in Your sight, to the honour and beauty of Your name: graciously hear our prayers, and, with Your grace flowing down from above, deign through the service of our lowliness to purify, bless and consecrate with a great blessing these priestly vestments (this priestly vestment): that they may be fit and blessed for divine worship and the sacred mysteries; and that Your bishops, priests and Levites, clothed in these sacred vestments, may be worthy to be guarded and defended from every assault or temptation of evil spirits; and grant them to serve and cleave to Your mysteries fittingly and worthily, and to persevere in them, pleasing and devoted to You. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDeus, invíctæ virtútis triumphátor, et ómnium rerum creátor ac sanctificátor: inténde propítius preces nostras; et hæc induménta (hoc induméntum) levíticæ, sacerdotális, et pontificális glóriæ, minístris tuis fruénda (-éndum), tuo ore próprio benedícere, sanctificáre, et consecráre dignéris: omnésque eis (eo) uténtes, tuis mystériis aptos, et tibi in eis devóte ac laudabíliter serviéntes, gratos effícere dignéris. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nO God, triumphant in unconquered might, Creator and sanctifier of all things: graciously attend to our prayers, and deign with Your own mouth to bless, sanctify and consecrate these vestments (this vestment) of levitical, priestly and pontifical glory, for the use of Your ministers; and make all who use them fit for Your mysteries, and pleasing to You as they serve You in them devoutly and worthily. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDómine Deus omnípotens, qui vestiménta Pontifícibus, Sacerdótibus, et Levítis in usum tabernáculi fœderis necessária, Móysen fámulum tuum ágere iussísti, eúmque spíritu sapiéntiæ ad id peragéndum replevísti: hæc vestiménta (hoc vestiméntum) in usum et cultum mystérii tui bene✠dícere, sanctificáre, et consecráre dignéris: atque minístros altáris tui, qui ea (id) indúerint, septifórmis Spíritus grátia dignánter repléri, atque castitátis stola, beáta fácias cum bonórum fructu óperum ministérii congruéntis immortalitáte vestíri. Per Dóminum nostrum Iesum Christum Fílium tuum, qui tecum vivit et regnat in unitáte eiúsdem Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nO Lord God almighty, who commanded Moses Your servant to make the vestments needed by the high priests, priests and Levites for the use of the tabernacle of the covenant, and filled him with the spirit of wisdom to do it: deign to bl✠ess, sanctify and consecrate these vestments (this vestment) for the use and worship of Your mystery; and kindly fill the ministers of Your altar who put them on with the grace of the sevenfold Spirit, and make them blessed, clothed with the stole of chastity, with the fruit of good works, and with the immortality that befits their ministry. Through our Lord Jesus Christ, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the vestments with holy water.'),
  ]],

  ['linteamina', { la: 'Benedictio linteaminum altaris', en: 'Blessing of altar cloths' }, [
    { rubric: { en: 'Given by a bishop, or by a priest who has the faculty. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nExáudi, Dómine, preces nostras: et hæc linteámina (hoc linteámen), sacri altáris úsui præparáta (-um), benedícere, et sanctificáre dignéris. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nHear our prayers, O Lord, and deign to bless and sanctify these cloths (this cloth), made ready for the use of the holy altar. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nDómine Deus omnípotens, qui Móysen fámulum tuum ornaménta et linteámina fácere per quadragínta dies docuísti, quæ étiam María téxuit, et fecit in usum ministérii tabernáculi fœderis; benedícere, sanctificáre, et consecráre dignéris hæc linteámina (hoc linteámen) ad tegéndum involvendúmque altáre gloriosíssimi Fílii tui Dómini nostri Iesu Christi: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nO Lord God almighty, who for forty days taught Moses Your servant to make the ornaments and the linen cloths, which Mary also wove and made for the service of the tabernacle of the covenant: deign to bless, sanctify and consecrate these cloths (this cloth) for covering and wrapping the altar of Your most glorious Son, our Lord Jesus Christ: who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles the cloths with holy water.'),
  ]],

  ['corporalia', { la: 'Benedictio corporalium et pallarum', en: 'Blessing of corporals and palls' }, [
    { rubric: { en: 'Given by a bishop, or by a priest who has the faculty. Stole of the colour of the day. Corporals and palls must be blessed; for purificators no blessing is prescribed. The prayers are said as they stand, even for several corporals or palls: “linteamen” names the kind of cloth, not one piece.' } },
    START,
    { prayer: {
      la: 'Orémus.\nCleméntissime Dómine, cuius inenarrábilis est virtus, cuius mystéria arcánis mirabílibus celebrántur: tríbue, quǽsumus; ut hoc linteámen tuæ propitiatiónis benedictióne sanctificétur ad consecrándum super illud Corpus et Sánguinem Dei et Dómini nostri Iesu Christi Fílii tui: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nMost merciful Lord, whose power is beyond words, whose mysteries are celebrated with hidden wonders: grant, we beseech You, that this linen may be sanctified by the blessing of Your favour, for the consecrating upon it of the Body and Blood of our God and Lord Jesus Christ, Your Son: who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, benedícere, sanctificáre, et consecráre dignéris linteámen istud ad tegéndum involvendúmque Corpus et Sánguinem Dómini nostri Iesu Christi Fílii tui: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, deign to bless, sanctify and consecrate this linen for covering and wrapping the Body and Blood of our Lord Jesus Christ, Your Son: who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nOmnípotens Deus, mánibus nostris opem tuæ benedictiónis infúnde: ut per nostram benedictiónem hoc linteámen sanctificétur, et Córporis ac Sánguinis Redemptóris nostri novum sudárium, Spíritus Sancti grátia, efficiátur. Per eúndem Dóminum nostrum Iesum Christum Fílium tuum: Qui tecum vivit et regnat in unitáte eiúsdem Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty God, pour the help of Your blessing into our hands: that by our blessing this linen may be sanctified, and become, by the grace of the Holy Ghost, a new shroud for the Body and Blood of our Redeemer. Through the same Jesus Christ our Lord, Your Son, who lives and reigns with You in the unity of the same Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles them with holy water.'),
  ]],

  ['tabernaculum', { la: 'Benedictio tabernaculi seu vasculi pro Ss. Eucharistia', en: 'Blessing of a tabernacle or of a vessel for the Blessed Sacrament' }, [
    { rubric: { en: 'Given by a bishop, or by a priest who has the faculty. Stole of the colour of the day. Used for the tabernacle, the ciborium, the lunette that holds the large Host for the monstrance, the pyx in which the lunette is kept, and the pyx in which Communion is taken to the sick. The monstrance need not be blessed, but it is praiseworthy to bless it, with this form or the next.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, maiestátem tuam súpplices deprecámur: ut tabernáculum (seu vásculum) hoc pro Córpore Fílii tui Dómini nostri Iesu Christi in eo condéndo fabricátum, benedictiónis tuæ grátia dicáre dignéris. Per eúndem Dóminum nostrum Iesum Christum Fílium tuum: Qui tecum vivit et regnat in unitáte Spíritus Sancti Deus, per ómnia sǽcula sæculórum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, we humbly entreat Your majesty to deign to dedicate by the grace of Your blessing this tabernacle (or vessel), made to hold the Body of Your Son, our Lord Jesus Christ. Through the same Jesus Christ our Lord, Your Son, who lives and reigns with You in the unity of the Holy Ghost, God, for ever and ever.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it with holy water.'),
  ]],

  ['ostensorium', { la: 'Benedictio ostensorii', en: 'Blessing of a monstrance' }, [
    { rubric: { en: 'Given by the bishop or by his delegate. Stole of the colour of the day. The monstrance may be blessed with this form or with the one before it.' } },
    START,
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, vásculum istud, pro Fílii tui Dómini nostri Iesu Christi Córpore fidélium veneratióni exponéndo fabrefáctum, benedícere, et sanctificáre dignáre: ut omnes, qui eúndem Unigénitum in hoc sǽculo pio afféctu venerántur, et in futúro perpétuam pietátis suæ mercédem accípiant. Per eúndem Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, deign to bless and sanctify this vessel, made for setting out the Body of Your Son, our Lord Jesus Christ, for the veneration of the faithful: that all who in this world venerate the same Only-begotten with loving devotion may also receive in the world to come the everlasting reward of their devotion. Through the same Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles it with holy water.'),
  ]],

  ['vasa-oleorum', { la: 'Benedictio vasculorum pro oleis sacris', en: 'Blessing of oil-stocks' }, [
    { rubric: { en: 'Given by the bishop or by his delegate. Stole of the colour of the day.' } },
    START,
    { prayer: {
      la: 'Orémus.\nExáudi, Dómine, Pater clementíssime, preces nostras: et hæc purificánda vasa, Ecclésiæ tuæ sacri ministérii usui præparáta, benedícere, et sanctificáre dignéris. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nHear our prayers, O Lord, most merciful Father, and deign to bless and sanctify these vessels, to be purified and made ready for the use of the sacred ministry of Your Church. Through Christ our Lord.\n℟. Amen.',
    } },
    { prayer: {
      la: 'Orémus.\nOmnípotens sempitérne Deus, a quo ómnia immúnda purgántur, et in quo ómnia purgáta claréscunt: súpplices omnipoténtiam tuam invocámus; ut ab his vasis, quæ tibi ófferunt fámuli tui, omnis spíritus immúndus confúsus longe discédat, et per tuam benedictiónem ad usum et ministérium Ecclésiæ tuæ sanctificáta permáneant. Per Christum Dóminum nostrum.\n℟. Amen.',
      en: 'Let us pray.\nAlmighty, everlasting God, by whom all unclean things are cleansed and in whom all cleansed things shine: we humbly call on Your almighty power, that every unclean spirit may depart far off in confusion from these vessels, which Your servants offer You, and that by Your blessing they may remain sanctified for the use and ministry of Your Church. Through Christ our Lord.\n℟. Amen.',
    } },
    sprinkle('He sprinkles them with holy water.'),
  ]],
];
