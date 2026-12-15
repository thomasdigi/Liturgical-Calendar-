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
 1: dict(pages='pp. 52–55',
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
  ps4=('104', 'Confitemini Domino, * et invocate nomen ejus.\nAnnuntiate inter gentes opera ejus, cantate illi et psallite ei; * narrate omnia mirabilia ejus.\nLaudamini in nomine sancto ejus; * lætetur cor quærentium Dominum.\nQuærite Dominum, et confirmamini; * quærite faciem ejus semper.',
       'Give glory to the Lord, * and call upon His name.\nDeclare His deeds among the Gentiles, sing to Him, yea sing praises to Him: * relate all His wondrous works.\nGlory ye in His holy name: * let the heart of them rejoice that seek the Lord.\nSeek ye the Lord, and be strengthened: * seek His face evermore.'),
  or4=('Adjuva, quæsumus, Domine, plebem tuam: et ad Nativitatem unigeniti Filii tui tribue nos pariter pervenire gaudentes.',
       'Help Your people, we pray, O Lord: and grant that we may come together rejoicing to the Birth of Your only-begotten Son.', 'qt'),
  ps2=('Sicut fulgur * venit ab Oriente, et paret in Occidentem: sic erit adventus Filii hominis. Vigilate omnes, et orate: nescitis diem, neque horam, quando Dominus noster sæculi finem ponat.',
       'As lightning * comes out of the east, and appears even into the west: so shall the coming of the Son of man be. Watch, all of you, and pray: you know not the day nor the hour when our Lord will put an end to the world.'),
  or5=('Redemptor noster, aspice, Deus, et veni ad liberandum nos de profundo iniquitatis: et dona Ecclesiæ tuæ perpetuam tranquillitatem et pacem.',
       'Look upon us, O God our Redeemer, and come to deliver us from the depth of iniquity: and grant to Your Church lasting quiet and peace.', 'qv'),
 ),
}
ROMAN = {1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI'}
def orat(n, t): return [DV, h(f'Oratio {n}', f'Prayer {n}'), prayer(*t)]
def ps4_blocks(s):
    a1, a2 = ant(*s['ant4'])
    num, la, en = s['ps4']
    return [h('Psalmi versus quatuor', 'Four verses of a psalm'), a1, h(f'Psalmus {num}.', f'Psalm {num} (first 4 verses)'), p(la, en), GP, a2]

def sunday(n):
    s = SUN[n]
    m1, m2 = ant(*s['magn'])
    return OPEN + [r(f'Dominica {ROMAN[n]} Adventus: Liber Vesperalis (Milan, 1939), {s["pages"]}.')] + LUC + [
        h('Antiphona in choro', 'Antiphon in choir'), p('Ant. ' + s['ant_choro'][0].replace(' *', ''), 'Ant. ' + s['ant_choro'][1].replace(' *', '')),
        h('Hymnus', 'The Hymn'), HYMN, HYMN_NOTE, DV,
        h('Responsorium in choro', 'Responsory in choir'), s['resp_choro'],
    ] + PSALMS_SUN + [h('Oratio I', 'Prayer I'), prayer(*s['or1']),
        DV, MAGH, m1, MAG, GP, m2, KY,
    ] + orat('II', s['or2']) + [
        DV, h('Psallenda I', 'Psallenda I'), psallenda(*s['ps1']),
        h('Responsorium in Baptisterio', 'Responsory at the Baptistery'),
        r('The book marks it “a Not.” (check: probably sung by the notaries).'), s['bapt'],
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
    d.insert(2, r(f'In feriis hebdomadæ {ROMAN[n]} Adventus: the weekday Vespers, with the Hymn, the Responsory in choir, the prayers, the antiphon at the Magnificat, the Responsory at the Baptistery, and the four psalm verses with their antiphon and Prayer V, from the Vespers of the Sunday before (Liber Vesperalis, 1939, p. 56).'))
    if wd == 6:  # Saturday: also the antiphon in choir of the Sunday (p. 56)
        at = heads(d)['Hymnus']
        while 'prayer' in d[at - 1] and common(d[at - 1]): at -= 1
        d[at:at] = [h('Antiphona in choro', 'Antiphon in choir'), p('Ant. ' + s['ant_choro'][0].replace(' *', ''), 'Ant. ' + s['ant_choro'][1].replace(' *', ''))]
    set_main(d, 'Hymnus', [HYMN, HYMN_NOTE])
    set_main(d, 'Responsorium in choro', [s['resp_choro']])
    for k, o in (('Oratio I', 'or1'), ('Oratio II', 'or2'), ('Oratio III', 'or3'), ('Oratio IV', 'or5')):
        set_main(d, k, [prayer(*s[o])])
    set_main(d, 'Psallenda (Responsorium in Baptisterio)', [s['bapt']])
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
    for wd in range(1, 7): save(f'vesp-adv{n}-f{wd}', feria(n, wd))
print('built', 1 + 7 * len(SUN))
